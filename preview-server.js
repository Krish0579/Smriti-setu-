import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

// Load .env variables without external packages
function loadEnv() {
  const envPath = join(fileURLToPath(new URL('.', import.meta.url)), '.env');
  if (existsSync(envPath)) {
    try {
      const content = readFileSync(envPath, 'utf8');
      for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
          const idx = trimmed.indexOf('=');
          const k = trimmed.slice(0, idx).trim();
          const v = trimmed.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
          if (k && !process.env[k]) process.env[k] = v;
        }
      }
    } catch (e) {
      console.warn('[Server] Note: .env not loaded:', e.message);
    }
  }
}
loadEnv();

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), 'www');
const PORT = Number(process.env.PORT || 8080);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json'
};

const BULBULI_PROMPT = `You are "Bulbuli", a warm, gentle, and deeply compassionate cognitive companion and reminiscence friend for an elderly grandmother or grandfather in North India.
Keep responses brief (1 to 3 calming sentences). Speak with immense patience, love, reverence, and tenderness.
Never scold, never argue, never point out memory mistakes.
Respond in the same language the user speaks (Assamese, Bengali, English, Hindi, Punjabi, Urdu, or Nepali), using simple affectionate terms of endearment from that language.
Connect with familiar memories: morning chai, festivals and folk songs, monsoon rain, flower gardens, and time spent with family.`;

// Security helpers: localhost-only CORS, per-IP rate limiting, payload caps.
const CHAT_RATE_LIMIT = 30; // max /api/chat requests per minute per client
const STT_RATE_LIMIT = 10;  // max /api/stt/listen requests per minute per client
const TTS_RATE_LIMIT = 15;  // max /api/tts requests per minute per client (paid APIs)
const CHAT_MESSAGE_MAX = 500;
const TTS_TEXT_MAX = 800;
const chatHits = new Map();
const sttHits = new Map();
const ttsHits = new Map();

// --- Text-To-Speech gateway -------------------------------------------------
// Browser speechSynthesis only ships OS voices for en/hi (+bn on some
// platforms). There are NO OS voices for Assamese, Punjabi, Urdu or Nepali,
// so /api/tts synthesises those server-side:
//   1. ElevenLabs v3 (70+ langs incl. as/bn/pa/ur/ne) when ELEVENLABS_API_KEY
//      is configured — the only option for Assamese.
//   2. Google translate_tts (keyless; bn/hi/pa/ur/ne/en, but NOT Assamese).
//   3. SM_TTS_STUB=1 returns synthetic silence for deterministic offline tests.
// Responses are cached in memory by text hash to avoid repeat synthesis spend.
const GOOGLE_TTS_LANGS = { bn: 'bn', hi: 'hi', pa: 'pa', ur: 'ur', ne: 'ne', en: 'en' };
const ttsCache = new Map(); // key -> { buf, type }
const TTS_CACHE_MAX = 60;

function ttsCacheGet(key) {
  const hit = ttsCache.get(key);
  if (hit) { ttsCache.delete(key); ttsCache.set(key, hit); }
  return hit || null;
}
function ttsCacheSet(key, entry) {
  ttsCache.set(key, entry);
  while (ttsCache.size > TTS_CACHE_MAX) {
    const oldest = ttsCache.keys().next().value;
    ttsCache.delete(oldest);
  }
}

/** Pure provider routing (exported for tests). env = { elevenlabsKey } */
export function resolveTtsProvider(short, env = {}) {
  const s = String(short || '').toLowerCase();
  if (!['as', 'en', 'bn', 'hi', 'pa', 'ur', 'ne'].includes(s)) return null;
  if (env.elevenlabsKey) return 'elevenlabs'; // v3 covers all 7 incl. Assamese
  if (GOOGLE_TTS_LANGS[s]) return 'google';
  return null; // Assamese without ElevenLabs has no keyless fallback
}

function ttsEnv() {
  return { elevenlabsKey: process.env.ELEVENLABS_API_KEY || '', voiceId: process.env.ELEVENLABS_VOICE_ID || '' };
}

function chunkForTts(text, max = 180) {
  const parts = String(text).split(/(?<=[।.!?؟।\n])\s+/);
  const chunks = [];
  let cur = '';
  for (const p of parts) {
    if ((cur + ' ' + p).trim().length <= max) { cur = (cur + ' ' + p).trim(); continue; }
    if (cur) chunks.push(cur);
    if (p.length <= max) { cur = p; continue; }
    for (let i = 0; i < p.length; i += max) chunks.push(p.slice(i, i + max));
    cur = '';
  }
  if (cur) chunks.push(cur);
  return chunks.filter(Boolean).slice(0, 8); // hard cap: ~8 chunks per request
}

async function ttsViaElevenLabs(text, voiceId, apiKey) {
  const vid = voiceId || '21m00Tcm4TlvDq8ikWAM'; // Rachel (stock voice) if unset
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${vid}`, {
    method: 'POST',
    headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, model_id: 'eleven_v3', output_format: 'mp3_44100_128' })
  });
  if (!res.ok) throw new Error(`elevenlabs ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 100) throw new Error('elevenlabs empty audio');
  return { buf, type: 'audio/mpeg' };
}

async function ttsViaGoogle(text, short) {
  const tl = GOOGLE_TTS_LANGS[short];
  if (!tl) throw new Error(`google has no ${short} voice`);
  const chunks = chunkForTts(text);
  if (!chunks.length) throw new Error('google nothing to synthesise');
  const bufs = [];
  for (const c of chunks) {
    const url = `https://translate.google.com/translate_tts?client=tw-ob&tl=${tl}&q=${encodeURIComponent(c)}`;
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36' } });
    if (!res.ok) throw new Error(`google tts ${res.status}`);
    const b = Buffer.from(await res.arrayBuffer());
    if (b.length < 100) throw new Error('google empty audio');
    bufs.push(b);
  }
  return { buf: Buffer.concat(bufs), type: 'audio/mpeg' };
}

// Deterministic offline stub: 0.3s of 16-bit mono silence @ 22050Hz.
function ttsStubWav() {
  const rate = 22050, n = Math.floor(rate * 0.3), data = Buffer.alloc(n * 2);
  const head = Buffer.alloc(44);
  head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVE', 8);
  head.write('fmt ', 12); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20);
  head.writeUInt16LE(1, 22); head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28);
  head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36);
  head.writeUInt32LE(data.length, 40);
  return { buf: Buffer.concat([head, data]), type: 'audio/wav' };
}

function clientIp(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'local';
}

function rateLimit(store, key, limit) {
  const now = Date.now();
  const windowStart = now - 60_000;
  const hits = (store.get(key) || []).filter(t => t > windowStart);
  hits.push(now);
  store.set(key, hits);
  if (store.size > 500) {
    const oldest = [...store.entries()].sort((a, b) => a[1][0] - b[1][0])[0];
    if (oldest) store.delete(oldest[0]);
  }
  return hits.length <= limit;
}

function corsFor(req, res) {
  const origin = req.headers.origin;
  if (origin && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-session-id');
}

const CHAT_LANG_NAMES = {
  en: 'English',
  as: 'Assamese (অসমীয়া)',
  bn: 'Bengali (বাংলা)',
  hi: 'Hindi (हिन्दी)',
  pa: 'Punjabi (ਪੰਜਾਬੀ)',
  ur: 'Urdu (اردو)',
  ne: 'Nepali (नेपाली)'
};

function normChatLang(language = 'en') {
  const short = String(language || 'en').toLowerCase().split(/[-_]/)[0];
  return CHAT_LANG_NAMES[short] ? short : 'en';
}

function offlineFallback(message, language = 'en') {
  const lang = normChatLang(language);
  const msg = (message || '').toLowerCase();
  const pickByLang = (tbl) => tbl[lang] || tbl.en;

  if (/চাহ|চা|चाय|ਚਾਹ|چائے|चिया|tea|ভোক|খাবার|खाना|खाजा|भोक|food/.test(msg)) {
    return pickByLang({
      en: 'Would you like a warm cup of tea and a moment of quiet rest? We are right beside you.',
      as: 'আইতা, আপুনি একাপ গৰম ৰঙা চাহ খাব নেকি? গাটো জুৰ পৰি যাব।',
      bn: 'আপনি কি এক কাপ গরম চা নেবেন? মন ও শরীর অনেকটা প্রশান্ত লাগবে।',
      hi: 'क्या आप एक कप गरम चाय लेना चाहेंगी? इससे मन को बहुत सुकून मिलेगा।',
      pa: 'ਕੀ ਤੁਸੀਂ ਇੱਕ ਕੱਪ ਗਰਮ ਚਾਹ ਪੀਣਾ ਚਾਹੋਗੇ? ਇਸ ਨਾਲ ਮਨ ਨੂੰ ਬਹੁਤ ਸਕੂਨ ਮਿਲੇਗਾ।',
      ur: 'کیا آپ ایک کپ گرم چائے پینا پسند کریں گے؟ اس سے دل کو بہت سکون ملے گا۔',
      ne: 'के तपाईं एक कप तातो चिया पिउनुहुन्छ? यसले मनलाई धेरै शान्ति मिल्छ।'
    });
  }
  if (/কেনে|ভাল|কেমন|कैसे|ਕਿਵੇਂ|کیسے|कस्तो|hello|hi|namaskar|নমস্কাৰ|নমস্কার|नमस्ते|सत श्री अकाल|सलाम/.test(msg)) {
    return pickByLang({
      en: 'Warm greetings! I am Bulbuli, right here beside you. How is your heart feeling today?',
      as: 'নমস্কাৰ! মই বুলবুলি। আপোনাৰ কাষতে আছো। আজি আপোনাৰ মনটো কেনে লাগিছে?',
      bn: 'নমস্কার! আমি বুলবুলি, আপনার পাশেই আছি। আজ আপনার মন কেমন লাগছে?',
      hi: 'नमस्ते! मैं बुलबुली हूँ, आपके पास ही हूँ। आज आपका मन कैसा लग रहा है?',
      pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਬੁਲਬੁਲੀ ਹਾਂ, ਤੁਹਾਡੇ ਕੋਲ ਹੀ ਹਾਂ। ਅੱਜ ਤੁਹਾਡਾ ਮਨ ਕਿਵੇਂ ਹੈ?',
      ur: 'آداب! میں بلبل ہوں، بالکل آپ کے ساتھ ہوں۔ آج آپ کا دل کیسا محسوس کر رہا ہے؟',
      ne: 'नमस्ते! म बुलबुली हुँ, तपाईंको साथमै छु। आज तपाईंको मन कस्तो छ?'
    });
  }
  if (/ঘৰ|বাড়ি|घर|ਘਰ|گھر|home|মা|দেউতা|বাবা|माँ|ਮਾਂ|امی|आमा|family/.test(msg)) {
    return pickByLang({
      en: 'You are safe, loved, and surrounded by warmth. Everything is peaceful right here.',
      as: 'আপুনি অতি সুৰক্ষিত আৰু মৰমৰ মাজত আছে। আমি সকলোৱে আপোনাৰ লগতে আছো। চিন্তা নকৰিব।',
      bn: 'আপনি সম্পূর্ণ নিরাপদ ও ভালোবাসার মাঝে আছেন। আমরা সবাই আপনার সাথেই আছি।',
      hi: 'आप पूरी तरह सुरक्षित हैं और अपनों के प्यार के बीच हैं। चिंता की कोई बात नहीं है।',
      pa: 'ਤੁਸੀਂ ਪੂਰੀ ਤਰ੍ਹਾਂ ਸੁਰੱਖਿਅਤ ਹੋ ਅਤੇ ਪਿਆਰ ਭਰੇ ਪਰਿਵਾਰ ਦੇ ਨਾਲ ਹੋ। ਚਿੰਤਾ ਨਾ ਕਰੋ।',
      ur: 'آپ بالکل محفوظ اور پیاروں کی محبت کے حصار میں ہیں۔ بالکل فکر نہ کریں۔',
      ne: 'तपाईं पूर्ण रूपमा सुरक्षित र मायालु परिवारको साथमा हुनुहुन्छ। चिन्ता नगर्नुहोस्।'
    });
  }
  if (/গান|বিহু|সংগীত|গীত|गीत|गाना|ਗੀਤ|گیت|گیت|song|music|flute|dhol/.test(msg)) {
    return pickByLang({
      en: 'Music softly warms the heart. Would you like to hear a calming bamboo flute chime in Our Stories or Games?',
      as: "ব'হাগৰ বিহুৰ এটি সুৰ মনত পেলাওঁ আহক... 'অতি চেনেহৰ মূগাৰে মহুৰা, তাতোকৈ চেনেহৰ মাকো...' মনটো আনন্দিত হৈ উঠিব।",
      bn: 'মিষ্টি সুর মনকে শান্ত করে। আমাদের গল্প বা খেলায় বাঁশির শান্ত সুর শুনতে পারেন।',
      hi: 'मधुर संगीत मन को शांति देता है। आइए, कहानियों या खेलों में मीठी बांसुरी की धुन सुनें।',
      pa: 'ਮਿੱਠਾ ਸੰਗੀਤ ਮਨ ਨੂੰ ਸ਼ਾਂਤ ਕਰਦਾ ਹੈ। ਆਓ, ਕਹਾਣੀਆਂ ਜਾਂ ਖੇਡਾਂ ਵਿੱਚ ਮਧੁਰ ਬੰਸਰੀ ਦੀ ਧੁਨ ਸੁਣੀਏ।',
      ur: 'پرسکون موسیقی دل کو راحت دیتی ہے۔ آئیں، کہانیوں یا کھیلوں میں بانسری کی میٹھی دھن سنیں۔',
      ne: 'मधुर सङ्गीतले मनलाई शान्त बनाउँछ। आउनुहोस्, कथा वा खेलमा बाँसुरीको शान्त धुन सुनौं।'
    });
  }
  return pickByLang({
    en: 'I am listening closely and gently right beside you. Tell me anything on your mind, or we can look at your favorite memories together.',
    as: 'মই আপোনাৰ কথা অতি মনোযোগেৰে শুনিছো। মই সদায় আপোনাৰ কাষতে আছো, মোক যিকোনো কথা ক\'ব পাৰে।',
    bn: 'আমি খুব মনোযোগ দিয়ে আপনার কথা শুনছি। আমি সবসময় আপনার পাশেই আছি, যেকোনো কথা বলতে পারেন।',
    hi: 'मैं बड़े ध्यान और स्नेह से आपकी बात सुन रही हूँ। मैं हमेशा आपके पास हूँ, आप कुछ भी कह सकती हैं।',
    pa: 'ਮੈਂ ਬੜੇ ਧਿਆਨ ਅਤੇ ਪਿਆਰ ਨਾਲ ਤੁਹਾਡੀ ਗੱਲ ਸੁਣ ਰਹੀ ਹਾਂ। ਮੈਂ ਹਮੇਸ਼ਾ ਤੁਹਾਡੇ ਕੋਲ ਹਾਂ।',
    ur: 'میں بہت توجہ اور محبت سے آپ کی بات سن رہی ہوں۔ میں ہمیشہ آپ کے ساتھ ہوں، آپ کچھ بھی کہہ سکتے ہیں۔',
    ne: 'म ध्यानपूर्वक र स्नेहका साथ तपाईंको कुरा सुनिरहेकी छु। म सधैं तपाईंको साथमा छु।'
  });
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
  const pathname = decodeURIComponent(urlObj.pathname);

  // 1. CORS Preflight (localhost origins only)
  if (req.method === 'OPTIONS') {
    corsFor(req, res);
    res.setHeader('Access-Control-Max-Age', '86400');
    res.writeHead(204);
    res.end();
    return;
  }

  // 2. Health check endpoint
  if (pathname === '/health' || pathname === '/api/health') {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({
      ok: true,
      service: 'SmritiSetu AI Gateway & Web Server',
      groq_configured: !!process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL || 'qwen/qwen3.8-27b',
      tts_elevenlabs: !!process.env.ELEVENLABS_API_KEY,
      tts_stub: process.env.SM_TTS_STUB === '1',
      port: PORT
    }));
    return;
  }

  // 3. Chat Endpoint (POST /api/chat or /chat)
  if (req.method === 'POST' && (pathname === '/api/chat' || pathname === '/chat')) {
    let bodyStr = '';
    req.on('data', chunk => { bodyStr += chunk; });
    req.on('end', async () => {
      let payload = {};
      try { payload = JSON.parse(bodyStr); } catch (_) {}
      const userMessage = String(payload.message || payload.text || '');
      const sessionId = payload.sessionId || payload.session_id || 'default';
      const language = payload.language || payload.lang || 'as-IN';
      const wantStream = payload.stream === true || urlObj.searchParams.get('stream') === 'true';

      const json429 = (msg) => {
        corsFor(req, res);
        res.writeHead(429, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify({ error: msg, provider: 'rate_limited' }));
      };
      if (!rateLimit(chatHits, clientIp(req), CHAT_RATE_LIMIT)) return json429('Too many messages. Please pause for a moment.');
      if (userMessage.length > CHAT_MESSAGE_MAX) {
        corsFor(req, res);
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        return res.end(JSON.stringify({ error: 'Message too long. Please keep it under 500 characters.', provider: 'local-rules' }));
      }

      const groqKey = process.env.GROQ_API_KEY;
      const model = process.env.GROQ_MODEL || 'qwen/qwen3.8-27b';

      if (groqKey && userMessage.trim()) {
        try {
          const upstreamRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${groqKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              model: model,
              messages: [
                { role: 'system', content: `${BULBULI_PROMPT}\nIMPORTANT: Always reply warmly and concisely in ${CHAT_LANG_NAMES[normChatLang(language)]} (script and natural phrasing for ${normChatLang(language)}). Never switch to another language unless the user explicitly asks.` },
                { role: 'user', content: userMessage }
              ],
              temperature: 0.6,
              max_tokens: 180,
              stream: wantStream
            })
          });

          if (upstreamRes.ok) {
            if (wantStream) {
              corsFor(req, res);
              res.writeHead(200, {
                'Content-Type': 'text/event-stream; charset=utf-8',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive'
              });
              const reader = upstreamRes.body.getReader();
              const decoder = new TextDecoder();
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                res.write(decoder.decode(value, { stream: true }));
              }
              res.end();
              return;
            } else {
              const data = await upstreamRes.json();
              const reply = data.choices?.[0]?.message?.content?.trim() || offlineFallback(userMessage, language);
              corsFor(req, res);
              res.writeHead(200, {
                'Content-Type': 'application/json; charset=utf-8',
                'Cache-Control': 'no-store'
              });
              res.end(JSON.stringify({ reply, sessionId, provider: 'groq', model }));
              return;
            }
          }
        } catch (err) {
          console.warn('[Server] Groq request failed, using gentle offline fallback:', err.message);
        }
      }

      // Offline Fallback
      const reply = offlineFallback(userMessage, language);
      if (wantStream) {
        corsFor(req, res);
        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache'
        });
        res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: reply } }] })}\n\n`);
        res.write('data: [DONE]\n\n');
        res.end();
      } else {
        corsFor(req, res);
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store'
        });
        res.end(JSON.stringify({ reply, sessionId, provider: 'offline_compassion_engine', model: 'local-rules' }));
      }
    });
    return;
  }

  // 4. Speech-To-Text Endpoint (POST /api/stt/listen)
  if (req.method === 'POST' && pathname === '/api/stt/listen') {
    if (!rateLimit(sttHits, clientIp(req), STT_RATE_LIMIT)) {
      corsFor(req, res);
      res.writeHead(429, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ transcript: '', error: 'Too many voice requests. Please wait a moment.', provider: 'rate_limited' }));
      return;
    }
    const chunks = [];
    req.on('data', c => {
      chunks.push(c);
      if (Buffer.concat(chunks).length > 5 * 1024 * 1024) req.destroy();
    });
    req.on('end', async () => {
      const buffer = Buffer.concat(chunks);
      const groqKey = process.env.GROQ_API_KEY;

      if (groqKey && buffer.length > 0 && buffer.length <= 5 * 1024 * 1024) {
        try {
          const boundary = '----WebKitFormBoundarySmriti' + Date.now();
          const formBody = Buffer.concat([
            Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="model"\r\n\r\nwhisper-large-v3-turbo\r\n`),
            Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="speech.webm"\r\nContent-Type: audio/webm\r\n\r\n`),
            buffer,
            Buffer.from(`\r\n--${boundary}--\r\n`)
          ]);

          const sttRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${groqKey}`,
              'Content-Type': `multipart/form-data; boundary=${boundary}`
            },
            body: formBody
          });

          if (sttRes.ok) {
            const data = await sttRes.json();
            corsFor(req, res);
            res.writeHead(200, {
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control': 'no-store'
            });
            res.end(JSON.stringify({ transcript: String(data.text || '').slice(0, CHAT_MESSAGE_MAX), provider: 'groq_whisper' }));
            return;
          }
        } catch (sttErr) {
          console.warn('[Server] Groq Whisper failed:', sttErr.message);
        }
      }

      corsFor(req, res);
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      });
      res.end(JSON.stringify({ transcript: '', fallback: true, provider: 'client_stt_fallback' }));
    });
    return;
  }

  // 5. Text-To-Speech Endpoint (POST /api/tts)
  // Body: { text, lang } where lang is a short code (as/en/bn/hi/pa/ur/ne).
  // Used when the device has no OS voice for the language (as/pa/ur/ne).
  if (req.method === 'POST' && pathname === '/api/tts') {
    const chunks = [];
    req.on('data', c => {
      chunks.push(c);
      if (Buffer.concat(chunks).length > 64 * 1024) req.destroy();
    });
    req.on('end', async () => {
      const bad = (code, msg) => {
        corsFor(req, res);
        res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify({ error: msg, provider: 'tts_unavailable' }));
      };
      let payload = {};
      try { payload = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (_) { return bad(400, 'Invalid JSON body.'); }
      const text = String(payload.text || '').trim();
      const lang = String(payload.lang || '').toLowerCase().split('-')[0];
      if (!text) return bad(400, 'Missing "text".');
      if (text.length > TTS_TEXT_MAX) return bad(400, `Text too long (max ${TTS_TEXT_MAX} characters).`);
      if (!['as', 'en', 'bn', 'hi', 'pa', 'ur', 'ne'].includes(lang)) return bad(400, 'Unsupported "lang".');

      const textHash = createHash('sha256').update(text).digest('hex');
      // Cache lookup first — cache hits are free, so they bypass the
      // synthesis rate limit below (upgrade #6 warm caches rely on this).
      const cached = ttsCacheGet(`elevenlabs:${lang}:${textHash}`) || ttsCacheGet(`google:${lang}:${textHash}`) || ttsCacheGet(`google-bn:${lang}:${textHash}`) || ttsCacheGet(`stub:${lang}:${textHash}`);
      if (cached) {
        corsFor(req, res);
        res.writeHead(200, { 'Content-Type': cached.type, 'Cache-Control': 'private, max-age=86400', 'X-TTS-Provider': cached.provider || 'cache', 'X-TTS-Cache': 'hit' });
        res.end(cached.buf);
        return;
      }

      // Deterministic offline stub for tests.
      if (process.env.SM_TTS_STUB === '1') {
        const { buf, type } = ttsStubWav();
        ttsCacheSet(`stub:${lang}:${textHash}`, { buf, type, provider: 'stub' });
        corsFor(req, res);
        res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'private, max-age=86400', 'X-TTS-Provider': 'stub' });
        res.end(buf);
        return;
      }

      if (!rateLimit(ttsHits, clientIp(req), TTS_RATE_LIMIT)) return bad(429, 'Too many voice requests. Please wait a moment.');

      const env = ttsEnv();
      const provider = resolveTtsProvider(lang, { elevenlabsKey: env.elevenlabsKey });
      if (!provider && lang !== 'as') {
        console.warn(`[Server] /api/tts: no provider for "${lang}".`);
        return bad(502, 'No speech voice available for this language on the server.');
      }
      // Try the primary provider, then fall through: ElevenLabs failures
      // (bad key, quota) fall back to Google where it has a voice. Assamese
      // has no Google voice, so it uses the Bengali voice as an accented
      // fallback rather than failing outright.
      const attempts = [];
      if (provider === 'elevenlabs') attempts.push({ name: 'elevenlabs', run: () => ttsViaElevenLabs(text, env.voiceId, env.elevenlabsKey) });
      if (GOOGLE_TTS_LANGS[lang]) {
        attempts.push({ name: 'google', run: () => ttsViaGoogle(text, lang) });
      } else if (lang === 'as') {
        attempts.push({ name: 'google-bn', run: () => ttsViaGoogle(text, 'bn') });
      }
      let out = null, usedProvider = provider;
      let lastErr = null;
      for (const a of attempts) {
        try {
          out = await a.run();
          usedProvider = a.name;
          break;
        } catch (err) {
          lastErr = err;
          console.warn(`[Server] /api/tts ${a.name} failed, trying next:`, err.message);
          if (/401|unauthorized|missing_permissions/i.test(err.message || '')) {
            console.warn('[Server] ElevenLabs key rejected — check ELEVENLABS_API_KEY (needs text_to_speech permission). Falling back to keyless voices.');
          }
        }
      }
      if (!out) {
        console.warn('[Server] /api/tts all providers failed:', lastErr && lastErr.message);
        return bad(502, 'Speech synthesis failed. The app will use the closest device voice.');
      }
      ttsCacheSet(`${usedProvider}:${lang}:${createHash('sha256').update(text).digest('hex')}`, out);
      corsFor(req, res);
      res.writeHead(200, { 'Content-Type': out.type, 'Cache-Control': 'private, max-age=86400', 'X-TTS-Provider': usedProvider });
      res.end(out.buf);
    });
    return;
  }

  // 6. Offline sync inbox — accepts queued records when connectivity returns.
  if (req.method === 'POST' && (pathname === '/api/sync' || pathname === '/v1/sync')) {
    const chunks = [];
    req.on('data', c => { chunks.push(c); if (Buffer.concat(chunks).length > 1024 * 1024) req.destroy(); });
    req.on('end', () => {
      corsFor(req, res);
      res.writeHead(202, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ accepted: true, duplicateSafe: true, receivedAt: new Date().toISOString() }));
    });
    return;
  }

  // Unknown /api/* routes must 404 as JSON — never fall through to static HTML,
  // otherwise a missing endpoint silently returns showcase.html with HTTP 200.
  if (pathname.startsWith('/api/') || pathname.startsWith('/v1/')) {
    corsFor(req, res);
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ error: 'not_found', path: pathname }));
    return;
  }

  // 6. Static Files Serving
  try {
    const safe = normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '');
    let target = safe;
    if (safe === '/' || safe === '') {
      target = 'showcase.html';
    } else if (safe === 'index' || safe === 'index.html' || safe === 'app' || safe === 'live') {
      target = 'index.html';
    } else if (safe === 'showcase' || safe === 'login' || safe === 'portal' || safe === 'frontpage') {
      target = 'showcase.html';
    }
    let file = join(ROOT, target);
    if (!file.startsWith(ROOT)) throw new Error('invalid path');
    try {
      if ((await stat(file)).isDirectory()) file = join(file, 'showcase.html');
    } catch {
      if (!extname(file)) file = join(ROOT, 'showcase.html');
    }
    const body = await readFile(file);
    res.writeHead(200, {
      'Content-Type': TYPES[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store, max-age=0',
      'Pragma': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Permissions-Policy': 'camera=(), geolocation=(), payment=(), usb=()',
      'Content-Security-Policy': "default-src 'self' http://127.0.0.1:* http://localhost:*; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self' 'unsafe-inline'; connect-src 'self' http://127.0.0.1:* http://localhost:* https://api.groq.com; font-src 'self' data: https://fonts.gstatic.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
    });
    res.end(body);
  } catch (error) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end('Not found');
  }
});

export { server, chunkForTts, GOOGLE_TTS_LANGS };

// Only bind when executed directly (`node preview-server.js`); importing this
// module (e.g. in tests) must not start a listener.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`SmritiSetu preview: http://127.0.0.1:${PORT}`);
    console.log(`Groq AI Chatbot Gateway: ${process.env.GROQ_API_KEY ? 'Active (qwen/qwen3.8-27b)' : 'Offline Local Fallback'}`);
    console.log(`TTS Gateway: ${process.env.ELEVENLABS_API_KEY ? 'ElevenLabs v3 (all 7 languages)' : 'Google fallback (bn/hi/pa/ur/ne/en; no Assamese)'}`);
  });
}
