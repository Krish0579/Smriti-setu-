import { normLang, ttsLang as ttsTag, sttLang as sttTag } from './language.js';
import { getCachedTtsAudio, putCachedTtsAudio, warmTtsCache } from './tts-phrase-cache.js';
import { logError } from './error-journal.js';

let ttsWarmed = false;

// Spoken-voice fallback chains per language: exact voice first, then the
// closest regional voice the OS/browser is likely to ship, then Indian English.
const VOICE_FALLBACKS = {
  as: ['as-IN', 'as', 'bn-IN', 'bn', 'hi-IN', 'hi', 'en-IN', 'en'],
  bn: ['bn-IN', 'bn', 'bn-BD', 'hi-IN', 'hi', 'en-IN', 'en'],
  hi: ['hi-IN', 'hi', 'en-IN', 'en'],
  pa: ['pa-IN', 'pa', 'pa-Guru-IN', 'hi-IN', 'hi', 'en-IN', 'en'],
  ur: ['ur-PK', 'ur-IN', 'ur', 'hi-IN', 'hi', 'en-IN', 'en'],
  ne: ['ne-NP', 'ne-IN', 'ne', 'hi-IN', 'hi', 'en-IN', 'en'],
  en: ['en-IN', 'en', 'en-US', 'en-GB']
};

function pickVoice(voices, short) {
  const chain = VOICE_FALLBACKS[short] || VOICE_FALLBACKS.en;
  for (const tag of chain) {
    const lower = tag.toLowerCase();
    const exact = voices.find(v => (v.lang || '').toLowerCase() === lower);
    if (exact) return { voice: exact, tag: exact.lang };
    const prefix = lower.split('-')[0];
    const partial = voices.find(v => (v.lang || '').toLowerCase().startsWith(prefix));
    if (partial) return { voice: partial, tag: partial.lang };
  }
  return { voice: null, tag: ttsTag(short) };
}

let speaking = false;
let serverAudio = null; // currently playing /api/tts Audio element, if any
const serverAudioCache = new Map(); // hash -> blob URL (cap 40)
const TTS_SERVER_TEXT_MAX = 800;

function voicesList() {
  try {
    if (typeof speechSynthesis === 'undefined') return [];
    return speechSynthesis.getVoices() || [];
  } catch (_) { return []; }
}

try {
  if (typeof speechSynthesis !== 'undefined' && typeof speechSynthesis.addEventListener === 'function') {
    speechSynthesis.addEventListener('voiceschanged', () => { try { speechSynthesis.getVoices(); } catch (_) {} });
  }
} catch (_) {}

// An OS voice counts as NATIVE only when its primary subtag equals the
// requested language (bn-IN Piya for bn, hi-IN Lekha for hi, en-* for en).
// There are no OS voices for as/pa/ur/ne, so those go server-side.
function nativeVoice(voices, short) {
  return voices.find(v => String(v.lang || '').toLowerCase().split('-')[0] === short) || null;
}

function stopServerAudio() {
  if (serverAudio) {
    try { serverAudio.pause(); } catch (_) {}
    try {
      const src = serverAudio.src;
      serverAudio.removeAttribute('src');
      if (src && src.startsWith('blob:')) {
        let stillUsed = false;
        for (const u of serverAudioCache.values()) if (u === src) { stillUsed = true; break; }
        if (!stillUsed) URL.revokeObjectURL(src);
      }
    } catch (_) {}
    serverAudio = null;
  }
}

function hashText(s) {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    h1 = Math.imul(h1 ^ s.charCodeAt(i), 16777619) >>> 0;
    h2 = Math.imul(h2 + s.charCodeAt(i), 31) >>> 0;
  }
  return (h1.toString(36) + h2.toString(36));
}

function speakViaOs(text, short, voice, options, token, resolve) {
  const utterance = new SpeechSynthesisUtterance(text);
  // Use the voice's own locale tag so the engine pronounces correctly.
  utterance.lang = (voice && voice.lang) || ttsTag(short);
  if (voice) utterance.voice = voice;
  const speedRate = options.speed === 'slow' ? 0.74 : (options.speed === 'fast' ? 0.96 : 0.85);
  utterance.rate = options.rate || speedRate; utterance.pitch = options.pitch || 1.02; utterance.volume = options.volume || .92;
  utterance.onend = () => {
    speaking = false;
    if (token && typeof window !== 'undefined' && window.SmritiAudioMutex) window.SmritiAudioMutex.release(token);
    resolve(true);
  };
  utterance.onerror = (ev) => {
    speaking = false;
    if (token && typeof window !== 'undefined' && window.SmritiAudioMutex) window.SmritiAudioMutex.release(token);
    try { logError('tts-os', 'utterance error', { error: String((ev && ev.error) || 'unknown') }); } catch (_) {}
    resolve(false);
  };
  speechSynthesis.speak(utterance);
}

async function speakViaServer(text, short, options, token, resolve) {
  const fail = () => {
    // Last resort: closest OS voice (e.g. Bengali voice for Assamese text).
    try {
      const match = pickVoice(voicesList(), short);
      if (match.voice && typeof speechSynthesis !== 'undefined') {
        speakViaOs(text, short, match.voice, options, token, resolve);
        return;
      }
    } catch (_) {}
    speaking = false;
    if (token && typeof window !== 'undefined' && window.SmritiAudioMutex) window.SmritiAudioMutex.release(token);
    resolve(false);
  };
  try {
    const key = `${short}:${hashText(text)}`;
    let url = serverAudioCache.get(key) || null;
    if (!url) {
      // Persistent IDB cache first (survives reloads; upgrade #6/#16).
      try {
        const cached = await getCachedTtsAudio(short, text);
        if (cached) { url = URL.createObjectURL(cached); serverAudioCache.set(key, url); }
      } catch (_) {}
    }
    if (!url) {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: String(text).slice(0, TTS_SERVER_TEXT_MAX), lang: short })
      });
      if (!res.ok) { try { logError('tts', `server ${res.status}`, { lang: short }); } catch (_) {} fail(); return; }
      const ctype = res.headers.get('content-type') || '';
      if (!ctype.startsWith('audio/')) { fail(); return; }
      const blob = await res.blob();
      if (!blob.size) { fail(); return; }
      try { await putCachedTtsAudio(short, text, blob); } catch (_) {}
      // Warm the common-phrase cache once per session, fire-and-forget.
      // Scoped to the active language and a small phrase budget so the
      // synthesis rate limit is never tripped by warming alone.
      if (!ttsWarmed && typeof navigator !== 'undefined' && navigator.onLine !== false) {
        ttsWarmed = true;
        try { warmTtsCache(undefined, { langs: [short], maxPhrases: 8 }).catch(() => {}); } catch (_) {}
      }
      url = URL.createObjectURL(blob);
      serverAudioCache.set(key, url);
      if (serverAudioCache.size > 40) {
        const oldest = serverAudioCache.keys().next().value;
        const oldestUrl = serverAudioCache.get(oldest);
        serverAudioCache.delete(oldest);
        if (oldestUrl && oldestUrl !== (serverAudio && serverAudio.src)) {
          try { URL.revokeObjectURL(oldestUrl); } catch (_) {}
        }
      }
    } else {
      serverAudioCache.delete(key);
      serverAudioCache.set(key, url);
    }
    const audio = new Audio(url);
    audio.playbackRate = options.rate && options.rate > 1.4 ? 1.15 : 1;
    serverAudio = audio;
    audio.onended = () => {
      if (serverAudio === audio) serverAudio = null;
      speaking = false;
      if (token && typeof window !== 'undefined' && window.SmritiAudioMutex) window.SmritiAudioMutex.release(token);
      resolve(true);
    };
    audio.onerror = () => {
      if (serverAudio === audio) serverAudio = null;
      try { logError('tts', 'audio element error', { lang: short }); } catch (_) {}
      fail();
    };
    try {
      await audio.play();
    } catch (playErr) {
      try { logError('tts', 'play() rejected', { lang: short, message: String((playErr && playErr.message) || playErr) }); } catch (_) {}
      fail();
    }
  } catch (_) {
    fail();
  }
}

export function speak(text, lang='en-IN', options={}) {
  if (!text) return Promise.resolve(false);
  const hasSynth = typeof speechSynthesis !== 'undefined';
  if (!hasSynth && (typeof window === 'undefined' || typeof window.Audio === 'undefined')) return Promise.resolve(false);
  const token = typeof window !== 'undefined' && window.SmritiAudioMutex ? window.SmritiAudioMutex.acquire('tts') : null;
  try {
    if (hasSynth) speechSynthesis.cancel();
  } catch (_) {}
  stopServerAudio();
  speaking = true;
  const short = normLang(lang);
  options = options || {};
  return new Promise(resolve => {
    const native = hasSynth ? nativeVoice(voicesList(), short) : null;
    if (native) {
      // Free, offline, instant — English, Hindi, and Bengali (where shipped).
      speakViaOs(text, short, native, options, token, resolve);
    } else if (typeof window !== 'undefined' && typeof window.Audio !== 'undefined') {
      // Assamese, Punjabi, Urdu, Nepali: synthesise server-side.
      speakViaServer(text, short, options, token, resolve);
    } else {
      // No Audio element (very old webviews): closest OS voice or silence.
      try {
        const match = hasSynth ? pickVoice(voicesList(), short) : null;
        if (match && match.voice) speakViaOs(text, short, match.voice, options, token, resolve);
        else {
          speaking = false;
          if (token && typeof window !== 'undefined' && window.SmritiAudioMutex) window.SmritiAudioMutex.release(token);
          resolve(false);
        }
      } catch (_) {
        speaking = false;
        if (token && typeof window !== 'undefined' && window.SmritiAudioMutex) window.SmritiAudioMutex.release(token);
        resolve(false);
      }
    }
  });
}
export function stopSpeaking() {
  stopServerAudio();
  if (typeof window !== 'undefined' && window.SmritiAudioMutex) {
    window.SmritiAudioMutex.silenceAll('stopSpeaking');
  } else if (typeof speechSynthesis !== 'undefined') {
    try { speechSynthesis.cancel(); } catch (_) {}
  }
  speaking = false;
}
export function recognize(lang='en-IN', timeout=9000) {
  if (typeof window === 'undefined') return Promise.reject(new Error('Voice recognition unavailable'));
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition || !navigator.onLine) return Promise.reject(new Error('Voice recognition unavailable offline — choose a large answer tile.'));
  stopSpeaking();
  // Central STT map: every offered language resolves to a Chrome-supported
  // recogniser tag (Assamese has none, so it uses Bengali).
  const targetLang = sttTag(lang);
  return new Promise((resolve,reject) => { const recognition = new Recognition(); let settled=false; recognition.lang=targetLang; recognition.interimResults=false; recognition.maxAlternatives=3; const timer=setTimeout(()=>{ if(!settled){settled=true;recognition.abort();reject(new Error('No voice heard'));}},timeout); recognition.onresult=e=>{if(settled)return;settled=true;clearTimeout(timer);resolve({text:e.results[0][0].transcript,confidence:e.results[0][0].confidence});}; recognition.onerror=e=>{if(settled)return;settled=true;clearTimeout(timer);reject(new Error(e.error||'Voice unavailable'));}; recognition.start(); });
}
export const isSpeaking = () => speaking;
export const canRecognize = () => typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);


/**
 * SmritiSetu — Voice Service (voice-service.js)
 * -------------------------------------------------------------
 * Provides speech synthesis (TTS) and speech recognition (STT)
 * tailored for elderly users in the North Eastern Region.
 *
 * Implements an automatic regional fallback chain:
 *   - Assamese (as-IN) -> Bengali (bn-IN) -> Hindi (hi-IN) -> Indian English (en-IN)
 * Features gentle 0.85x pacing, soothing pitch, and clear visual indicators.
 */
(function (global) {
  "use strict";

  var LANG_FALLBACKS = {
    "as-IN": ["as-IN", "bn-IN", "hi-IN", "en-IN", "en-US"],
    "bn-IN": ["bn-IN", "hi-IN", "en-IN", "en-US"],
    "hi-IN": ["hi-IN", "en-IN", "en-US"],
    "pa-IN": ["pa-IN", "hi-IN", "en-IN", "en-US"],
    "ur-PK": ["ur-PK", "ur-IN", "hi-IN", "en-IN", "en-US"],
    "ne-NP": ["ne-NP", "ne-IN", "hi-IN", "en-IN", "en-US"],
    "lus-IN": ["lus-IN", "en-IN", "hi-IN", "en-US"],
    "kha-IN": ["kha-IN", "en-IN", "hi-IN", "en-US"],
    "en-IN": ["en-IN", "en-US"]
  };

  // Normalise short UI codes ("as","pa",...) to the BCP-47 tags above so the
  // legacy speaker also follows the active app language instead of English.
  function normaliseTag(code) {
    try {
      if (typeof normLang === "function" && typeof ttsTag === "function") return ttsTag(normLang(code));
    } catch (e) {}
    var s = String(code || "en-IN");
    if (/^[a-z]{2}$/i.test(s)) {
      var map = { as: "as-IN", en: "en-IN", bn: "bn-IN", hi: "hi-IN", pa: "pa-IN", ur: "ur-PK", ne: "ne-NP" };
      return map[s.toLowerCase()] || "en-IN";
    }
    return s;
  }

  var synth = typeof window !== "undefined" && window.speechSynthesis ? window.speechSynthesis : null;
  var cachedVoices = [];

  function loadVoices() {
    if (!synth) return;
    try {
      cachedVoices = synth.getVoices() || [];
    } catch (e) {
      cachedVoices = [];
    }
  }

  if (synth) {
    loadVoices();
    if (synth.onvoiceschanged !== undefined) {
      synth.onvoiceschanged = loadVoices;
    }
  }

  function resolveBestVoice(targetLang) {
    var chain = LANG_FALLBACKS[targetLang] || [targetLang, "en-IN", "en-US"];
    for (var i = 0; i < chain.length; i++) {
      var langCode = chain[i];
      var exact = cachedVoices.find(function (v) { return v.lang === langCode; });
      if (exact) return { voice: exact, lang: langCode, exactMatch: i === 0 };

      var prefix = langCode.split("-")[0];
      var partial = cachedVoices.find(function (v) { return v.lang.indexOf(prefix) === 0; });
      if (partial) return { voice: partial, lang: partial.lang, exactMatch: i === 0 };
    }
    return { voice: null, lang: chain[chain.length - 1], exactMatch: false };
  }

  var activeRecognition = null;

  var SmritiVoice = {
    isTTSSupported: !!synth,
    isSTTSupported: typeof window !== "undefined" && !!(window.SpeechRecognition || window.webkitSpeechRecognition),

    speak: function (text, opts) {
      opts = opts || {};
      var requestedLang = normaliseTag(opts.lang || (global.SmritiStorage ? global.SmritiStorage.getLanguage() : "as-IN"));
      // No OS voice for as/pa/ur/ne: delegate to the module speaker, which
      // synthesises server-side (/api/tts) instead of mispronouncing.
      var hasNative = cachedVoices.some(function (v) {
        return String((v && v.lang) || "").toLowerCase().split("-")[0] === requestedLang.toLowerCase().split("-")[0];
      });
      if (!hasNative && typeof speak === "function") {
        try {
          if (opts.onStart) opts.onStart();
          speak(text, requestedLang, { rate: opts.rate, pitch: opts.pitch }).then(function (ok) {
            if (ok) { if (opts.onEnd) opts.onEnd(); }
            else if (opts.onError) opts.onError(new Error("Speech unavailable."));
          });
        } catch (e) {
          if (opts.onError) opts.onError(e);
        }
        return;
      }
      if (!synth) {
        if (opts.onError) opts.onError(new Error("Speech synthesis not available."));
        return;
      }
      try {
        synth.cancel();
      } catch (e) {}

      var choice = resolveBestVoice(requestedLang);

      var utter = new SpeechSynthesisUtterance(text);
      if (choice.voice) utter.voice = choice.voice;
      utter.lang = choice.lang;

      // Elder pacing: default 0.85x
      var settings = global.SmritiStorage ? global.SmritiStorage.getSettings() : { audioPacing: 0.85 };
      utter.rate = opts.rate || (settings.audioPacing || 0.85);
      utter.pitch = opts.pitch || 1.0;

      if (opts.onStart) utter.onstart = opts.onStart;
      if (opts.onEnd) utter.onend = opts.onEnd;
      if (opts.onError) utter.onerror = opts.onError;

      synth.speak(utter);
    },

    stopSpeaking: function () {
      if (synth) {
        try {
          synth.cancel();
        } catch (e) {}
      }
    },

    listen: function (opts) {
      opts = opts || {};
      var RecognitionCtor = typeof window !== "undefined" ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
      if (!RecognitionCtor) {
        if (opts.onError) opts.onError(new Error("Speech recognition not supported on this device."));
        return;
      }

      if (activeRecognition) {
        try { activeRecognition.abort(); } catch (e) {}
      }

      var recognizer = new RecognitionCtor();
      var requestedLang = normaliseTag(opts.lang || (global.SmritiStorage ? global.SmritiStorage.getLanguage() : "as-IN"));
      // Chrome recogniser tags: Assamese has none, so it uses Bengali.
      var sttMap = { "as-IN": "bn-IN", "pa-IN": "pa-IN", "ur-PK": "ur-PK", "ne-NP": "ne-NP" };
      var sttLang = sttMap[requestedLang] || requestedLang;
      recognizer.lang = sttLang;
      recognizer.continuous = false;
      recognizer.interimResults = false;

      recognizer.onresult = function (event) {
        var transcript = "";
        if (event.results && event.results[0] && event.results[0][0]) {
          transcript = event.results[0][0].transcript;
        }
        if (opts.onResult) opts.onResult(transcript);
      };

      recognizer.onerror = function (event) {
        if (opts.onError) opts.onError(event);
      };

      recognizer.onend = function () {
        activeRecognition = null;
        if (opts.onEnd) opts.onEnd();
      };

      try {
        recognizer.start();
        activeRecognition = recognizer;
      } catch (e) {
        if (opts.onError) opts.onError(e);
      }
    },

    stopListening: function () {
      if (activeRecognition) {
        try {
          activeRecognition.stop();
        } catch (e) {}
        activeRecognition = null;
      }
    }
  };

  global.SmritiVoice = SmritiVoice;
})(typeof window !== "undefined" ? window : globalThis);