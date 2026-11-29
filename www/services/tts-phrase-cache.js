/**
 * SmritiSetu — TTS Phrase Warm Cache (tts-phrase-cache.js)
 * ---------------------------------------------------------
 * Upgrade #6 (warm cache) + #16 (IndexedDB use).
 *
 * Self-contained service module: keeps server-synthesised (/api/tts) audio
 * for the most-spoken app strings so repeat plays are instant and offline.
 *
 * Layering:
 *   - Fast path: in-memory Map (works everywhere, incl. node tests and
 *     private-browsing mode where IndexedDB is unavailable).
 *   - Persistent path: write-through to IndexedDB via the global SmritiIDB
 *     (www/services/idb-store.js, store "app_state", id prefix "tts-phrase:").
 *     Persistence is best-effort and never throws; the Map is authoritative
 *     for reads so every function stays synchronous and node-safe.
 *
 * Key format mirrors voice-service.js: `<short-lang>:<hash(text)>` where the
 * short code comes from normLang() (unknown -> 'en', 'as-IN' -> 'as').
 *
 * All exported functions are safe to call in node (every browser global is
 * guarded with typeof checks) and never throw.
 */

import { normLang, pick } from './language.js';

export const TTS_CACHE_MAX = 80;
export const TTS_TEXT_MAX = 800;
export const WARM_MAX_PHRASES = 42;
export const TTS_ENDPOINT = '/api/tts';
export const TTS_IDB_STORE = 'app_state';
export const TTS_IDB_PREFIX = 'tts-phrase:';

/**
 * Most-spoken app strings per language (~8 each, kept short for TTS).
 * Wording reuses exact project strings where they exist:
 *   [0] select-language greeting      (www/app.js select-language handler)
 *   [1] narrate-today sentence        (www/app.js narrate-today handler;
 *                                      generic name — runtime texts embed the
 *                                      user's first name, so this warms the
 *                                      pipeline for guests / "friend")
 *   [2] Bulbuli companion greeting    (www/app.js companion modal)
 *   [3] routine confirmation          (www/app.js toggle-task; en exact,
 *                                      other languages are short equivalents)
 *   [4] routine reopen confirmation   (www/app.js toggle-task; en exact)
 *   [5] reminders title               (www/app.js reminders modal)
 *   [6] reminders empty state         (www/app.js reminders modal)
 *   [7] "Listen" button label         (www/app.js memory-details modal)
 */
export const WARM_PHRASES = {
  as: [
    'স্মৃতিসেতুত আপোনাক স্বাগতম।',
    'সুপ্ৰভাত বন্ধু। আজি এটা শান্তিপূৰ্ণ দিন। আপোনাৰ দৈনিক কাৰ্যসূচী মই পঢ়ি শুনাওঁ। আপুনি অতি ভাল কৰি আছে।',
    'নমস্কাৰ! মই বুলবুলি, আপোনাৰ শান্ত সংগী। আজি কিহৰ কথা মনত পৰিছে? মোক কওক, মই শুনি আছোঁ।',
    'বৰ সুন্দৰকৈ হ’ল।',
    'এই নিয়মটো আপুনি বিচৰা সময়ত সাজু।',
    'আজিৰ মৃদু সোঁৱৰণি',
    'আজিৰ বাবে কোনো সোঁৱৰণি নাই।',
    'শুনক'
  ],
  en: [
    'Welcome to SmritiSetu.',
    'Good day friend. Today is a peaceful day. Let me read your gentle tasks and activities for you. You are doing wonderfully.',
    'Good day! I am Bulbuli, your gentle listening friend. What pleasant memory or moment would you like to share?',
    'Beautifully done.',
    'This routine item is ready whenever you are.',
    'Today’s gentle reminders',
    'No reminders are set for today.',
    'Listen'
  ],
  bn: [
    'স্মৃতিসেতুতে আপনাকে স্বাগতম।',
    'সুপ্রভাত বন্ধু। আজ একটি শান্তিপূর্ণ দিন। আপনার দৈনিক তালিকা আমি পড়ে শোনাচ্ছি। আপনি খুব ভালো করছেন।',
    'নমস্কার! আমি বুলবুলি, আপনার শান্ত সঙ্গী। আজ কীসের কথা মনে পড়ছে? আমাকে বলুন, আমি শুনছি।',
    'খুব সুন্দর হয়েছে।',
    'এই রুটিনটি আপনি চাইলে প্রস্তুত।',
    'আজকের মৃদু স্মরণ',
    'আজকের জন্য কোনো স্মরণ নেই।',
    'শুনুন'
  ],
  hi: [
    'नमस्ते, स्मृतिसेतु में आपका स्वागत है।',
    'नमस्ते दोस्त। आज एक शांतिपूर्ण दिन है। मैं आपकी दिनचर्या पढ़कर सुनाता हूँ। आप बहुत अच्छा कर रहे हैं।',
    'नमस्ते! मैं बुलबुली हूँ, आपकी शांत साथी। आज किस बात की याद आ रही है? मुझे बताइए, मैं सुन रही हूँ।',
    'बहुत सुंदर हुआ।',
    'यह दिनचर्या जब आप चाहें तैयार है।',
    'आज की मृदु याद',
    'आज के लिए कोई याद नहीं।',
    'सुनें'
  ],
  pa: [
    'ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਸ੍ਮ੍ਰਿਤੀਸੇਤੂ ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ।',
    'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਦੋਸਤ। ਅੱਜ ਇੱਕ ਸ਼ਾਂਤੀਪੂਰਨ ਦਿਨ ਹੈ। ਮੈਂ ਤੁਹਾਡੀ ਰੋਜ਼ਾਨਾ ਸੂਚੀ ਪੜ੍ਹ ਕੇ ਸੁਣਾਉਂਦਾ ਹਾਂ। ਤੁਸੀਂ ਬਹੁਤ ਵਧੀਆ ਕਰ ਰਹੇ ਹੋ।',
    'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਬੁਲਬੁਲੀ ਹਾਂ, ਤੁਹਾਡੀ ਸ਼ਾਂਤ ਸਾਥੀ। ਅੱਜ ਕਿਸ ਗੱਲ ਦੀ ਯਾਦ ਆ ਰਹੀ ਹੈ? ਮੈਨੂੰ ਦੱਸੋ, ਮੈਂ ਸੁਣ ਰਹੀ ਹਾਂ।',
    'ਬਹੁਤ ਸੋਹਣਾ ਹੋਇਆ।',
    'ਇਹ ਰੁਟੀਨ ਜਦੋਂ ਤੁਸੀਂ ਚਾਹੋ ਤਿਆਰ ਹੈ।',
    'ਅੱਜ ਦੀ ਕੋਮਲ ਯਾਦ',
    'ਅੱਜ ਲਈ ਕੋਈ ਯਾਦ ਨਹੀਂ।',
    'ਸੁਣੋ'
  ],
  ur: [
    'خوش آمدید، سمرتستیو میں آپ کا استقبال ہے۔',
    'آداب دوست۔ آج ایک پرسکون دن ہے۔ میں آپ کا روز کا معمول پڑھ کر سناتا ہوں۔ آپ بہت اچھا کر رہے ہیں۔',
    'آداب! میں بلبل ہوں، آپ کی پرسکون ساتھی۔ آج کس بات کی یاد آ رہی ہے؟ مجھے بتائیں، میں سن رہی ہوں۔',
    'بہت خوب ہوا۔',
    'یہ معمول جب آپ چاہیں تیار ہے۔',
    'آج کی نرم یاد',
    'آج کے لیے کوئی یاد نہیں۔',
    'سنیں'
  ],
  ne: [
    'नमस्ते, स्मृतिसेतुमा तपाईंलाई स्वागत छ।',
    'नमस्ते साथी। आज एउटा शान्तिपूर्ण दिन हो। म तपाईंको दैनिक तालिका पढेर सुनाउँछु। तपाईंले धेरै राम्रो गर्दै हुनुहुन्छ।',
    'नमस्ते! म बुलबुली हुँ, तपाईंको शान्त साथी। आज के कुरा सम्झना भइरहेको छ? मलाई भन्नुहोस्, म सुनिरहेको छु।',
    'धेरै राम्रो भयो।',
    'यो दिनचर्या तपाईंले चाहेको बेला तयार छ।',
    'आजको कोमल सम्झना',
    'आजका लागि कुनै सम्झना छैन।',
    'सुन्नुहोस्'
  ]
};

// Same stable hash as voice-service.js (FNV-flavoured, base-36 pair).
function hashText(s) {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    h1 = Math.imul(h1 ^ s.charCodeAt(i), 16777619) >>> 0;
    h2 = Math.imul(h2 + s.charCodeAt(i), 31) >>> 0;
  }
  return (h1.toString(36) + h2.toString(36));
}

/** Stable cache key for a (lang, text) pair. Unknown langs fall back to 'en'. */
export function ttsCacheKey(lang, text) {
  const short = normLang(lang);
  return `${short}:${hashText(String(text == null ? '' : text))}`;
}

/**
 * Warm-phrase list for a language, with explicit English fallback
 * (never a wrong-language fallback) via pick().
 */
export function phrasesFor(lang) {
  const list = pick(lang, WARM_PHRASES);
  return Array.isArray(list) ? list : [];
}

// --- Storage: in-memory Map (authoritative) + IDB write-through ---------

const audioMem = new Map(); // ttsCacheKey -> Blob, insertion-ordered (FIFO)
let rehydrateScheduled = false;

function idbApi() {
  try {
    const g = typeof globalThis !== 'undefined' ? globalThis : null;
    const api = g && g.SmritiIDB ? g.SmritiIDB : null;
    if (!api || typeof api.isSupported !== 'function') return null;
    return api.isSupported() ? api : null;
  } catch (_) {
    return null;
  }
}

function idbPut(key, blob) {
  try {
    const api = idbApi();
    if (!api || typeof api.set !== 'function') return;
    api.set(TTS_IDB_STORE, TTS_IDB_PREFIX + key, blob);
  } catch (_) { /* persistence is best-effort */ }
}

function idbDel(key) {
  try {
    const api = idbApi();
    if (!api || typeof api.del !== 'function') return;
    api.del(TTS_IDB_STORE, TTS_IDB_PREFIX + key);
  } catch (_) { /* best-effort */ }
}

// One-shot, fire-and-forget rehydrate of the memory map from IDB rows
// written by earlier sessions. Browser-only; silent on any failure.
function scheduleRehydrate() {
  if (rehydrateScheduled) return;
  rehydrateScheduled = true;
  try {
    if (typeof window === 'undefined') return;
    const api = idbApi();
    if (!api || typeof api.getAll !== 'function') return;
    api.getAll(TTS_IDB_STORE, (err, rows) => {
      try {
        if (err || !Array.isArray(rows)) return;
        for (const row of rows) {
          if (!row || typeof row.id !== 'string') continue;
          if (!row.id.startsWith(TTS_IDB_PREFIX)) continue;
          const key = row.id.slice(TTS_IDB_PREFIX.length);
          const blob = row.data;
          if (!blob || typeof blob.size !== 'number' || !(blob.size > 0)) continue;
          if (!audioMem.has(key) && audioMem.size < TTS_CACHE_MAX) audioMem.set(key, blob);
        }
      } catch (_) { /* ignore */ }
    });
  } catch (_) { /* ignore */ }
}

/**
 * Store a synthesised blob. Returns true on success, false for invalid
 * input. FIFO-evicts the oldest entry once the cap is reached.
 */
export function putCachedTtsAudio(lang, text, blob) {
  try {
    if (!blob || typeof blob.size !== 'number' || !(blob.size > 0)) return false;
    if (text === undefined || text === null || String(text).length === 0) return false;
    const key = ttsCacheKey(lang, text);
    if (!audioMem.has(key) && audioMem.size >= TTS_CACHE_MAX) {
      const oldest = audioMem.keys().next().value;
      audioMem.delete(oldest);
      idbDel(oldest);
    }
    audioMem.set(key, blob);
    idbPut(key, blob);
    return true;
  } catch (_) {
    return false;
  }
}

/** Synchronous memory lookup. Returns the cached Blob or null. */
export function getCachedTtsAudio(lang, text) {
  try {
    if (text === undefined || text === null) return null;
    scheduleRehydrate();
    const hit = audioMem.get(ttsCacheKey(lang, text));
    return hit || null;
  } catch (_) {
    return null;
  }
}

/** Number of entries currently held in memory (FIFO order). */
export function ttsCacheSize() {
  try {
    return audioMem.size;
  } catch (_) {
    return 0;
  }
}

/**
 * Drop every cached entry (memory immediately, IDB rows best-effort).
 * Never throws.
 */
export function clearTtsCache() {
  try {
    audioMem.clear();
    try {
      const api = idbApi();
      if (api && typeof api.getAll === 'function' && typeof api.del === 'function') {
        api.getAll(TTS_IDB_STORE, (err, rows) => {
          try {
            if (err || !Array.isArray(rows)) return;
            for (const row of rows) {
              if (row && typeof row.id === 'string' && row.id.startsWith(TTS_IDB_PREFIX)) {
                try { api.del(TTS_IDB_STORE, row.id); } catch (_) {}
              }
            }
          } catch (_) {}
        });
      }
    } catch (_) {}
  } catch (_) {}
}

/**
 * Fetch warm phrases from /api/tts sequentially and cache the audio.
 *
 * @param {function} [fetchFn] fetch-compatible (url, init) -> Response-like.
 *   Defaults to the global fetch when available.
 * @param {object} [options] { langs?: string[], maxPhrases?: number }
 *   Phrases are interleaved round-robin across languages so a small cap
 *   still covers every language.
 * @returns {Promise<{attempted, warmed, skippedCached, failed}>}
 *   Always resolves — failures are skipped silently, this never throws.
 */
export async function warmTtsCache(fetchFn, options) {
  const summary = { attempted: 0, warmed: 0, skippedCached: 0, failed: 0 };
  try {
    const opts = options || {};
    const langs = Array.isArray(opts.langs) && opts.langs.length
      ? opts.langs.map((l) => normLang(l))
      : Object.keys(WARM_PHRASES);
    const max = opts.maxPhrases === undefined
      ? WARM_MAX_PHRASES
      : Math.max(0, Number(opts.maxPhrases) || 0);
    let impl = fetchFn;
    if (typeof impl !== 'function') {
      try {
        impl = (typeof fetch !== 'undefined') ? fetch.bind(typeof globalThis !== 'undefined' ? globalThis : undefined) : null;
      } catch (_) {
        impl = null;
      }
    }
    if (!impl || max === 0) return summary;

    const lists = langs.map((l) => ({ lang: normLang(l), phrases: phrasesFor(l) }));
    const depth = lists.reduce((n, e) => Math.max(n, e.phrases.length), 0);
    const queue = [];
    for (let i = 0; i < depth && queue.length < max; i++) {
      for (const e of lists) {
        if (queue.length >= max) break;
        if (e.phrases[i] !== undefined) queue.push({ lang: e.lang, text: e.phrases[i] });
      }
    }

    for (const item of queue) {
      let key = null;
      try {
        key = ttsCacheKey(item.lang, item.text);
      } catch (_) {
        summary.failed++;
        continue;
      }
      if (audioMem.has(key)) {
        summary.skippedCached++;
        continue;
      }
      summary.attempted++;
      try {
        const res = await impl(TTS_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: String(item.text).slice(0, TTS_TEXT_MAX), lang: item.lang })
        });
        if (!res || !res.ok) {
          summary.failed++;
          continue;
        }
        let ctype = '';
        try {
          ctype = (res.headers && typeof res.headers.get === 'function')
            ? String(res.headers.get('content-type') || '')
            : '';
        } catch (_) {
          ctype = '';
        }
        if (ctype && !ctype.startsWith('audio/')) {
          summary.failed++;
          continue;
        }
        const blob = await res.blob();
        if (!blob || !(blob.size > 0)) {
          summary.failed++;
          continue;
        }
        if (putCachedTtsAudio(item.lang, item.text, blob)) summary.warmed++;
        else summary.failed++;
      } catch (_) {
        summary.failed++;
      }
    }
  } catch (_) {
    // never throws — partial summary is returned
  }
  return summary;
}
