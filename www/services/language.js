/**
 * SmritiSetu — Central Language Service (language.js)
 * -------------------------------------------------------------
 * Single source of truth for every language-dependent behaviour:
 *   1. The 7 offered UI languages (short codes stored in preferences).
 *   2. BCP-47 tags for speech synthesis (TTS) and recognition (STT).
 *   3. RTL flag (Urdu) so layout direction follows the language.
 *   4. A `pick()` helper so components render the active language with an
 *      explicit English fallback (never a wrong-language fallback).
 *
 * Short codes are what the app stores (`state.preferences.language`):
 *   as = Assamese, en = English, bn = Bengali, hi = Hindi,
 *   pa = Punjabi, ur = Urdu, ne = Nepali.
 */

export const LANGUAGES = [
  { code: 'as', native: 'অসমীয়া', region: 'Assam', flag: '🦏', bcp47: 'as-IN', stt: 'bn-IN', note: 'STT falls back to Bengali — Chrome has no Assamese recogniser' },
  { code: 'en', native: 'English', region: 'North India & International', flag: '🌍', bcp47: 'en-IN', stt: 'en-IN' },
  { code: 'bn', native: 'বাংলা', region: 'West Bengal & Assam', flag: '🪷', bcp47: 'bn-IN', stt: 'bn-IN' },
  { code: 'hi', native: 'हिन्दी', region: 'North India', flag: '🪔', bcp47: 'hi-IN', stt: 'hi-IN' },
  { code: 'pa', native: 'ਪੰਜਾਬੀ', region: 'Punjab', flag: '🌾', bcp47: 'pa-IN', stt: 'pa-IN' },
  { code: 'ur', native: 'اردو', region: 'North India', flag: '🌙', bcp47: 'ur-PK', stt: 'ur-PK', rtl: true },
  { code: 'ne', native: 'नेपाली', region: 'Nepal & North-East hills', flag: '⛰️', bcp47: 'ne-NP', stt: 'ne-NP' }
];

export const LANG_CODES = LANGUAGES.map(l => l.code);

const ALIASES = {
  'as-in': 'as', 'assamese': 'as', 'অসমীয়া': 'as',
  'en-in': 'en', 'en-us': 'en', 'en-gb': 'en', 'english': 'en',
  'bn-in': 'bn', 'bengali': 'bn', 'বাংলা': 'bn',
  'hi-in': 'hi', 'hindi': 'hi', 'हिन्दी': 'hi', 'हिंदी': 'hi',
  'pa-in': 'pa', 'punjabi': 'pa', 'ਪੰਜਾਬੀ': 'pa',
  'ur-in': 'ur', 'ur-pk': 'ur', 'urdu': 'ur', 'اردو': 'ur',
  'ne-in': 'ne', 'ne-np': 'ne', 'nepali': 'ne', 'नेपाली': 'ne'
};

/** Normalise any stored / incoming language value to a short code. Unknown -> 'en'. */
export function normLang(value) {
  const key = String(value || 'en').trim().toLowerCase();
  if (LANG_CODES.includes(key)) return key;
  if (ALIASES[key]) return ALIASES[key];
  const prefix = key.split('-')[0];
  if (LANG_CODES.includes(prefix)) return prefix;
  return 'en';
}

export function langMeta(code) {
  const short = normLang(code);
  return LANGUAGES.find(l => l.code === short) || LANGUAGES[1];
}

/** BCP-47 tag for speech synthesis. Every offered language maps to its own voice. */
export function ttsLang(code) {
  return langMeta(code).bcp47;
}

/** BCP-47 tag for speech recognition (Chrome-supported; Assamese falls back to Bengali). */
export function sttLang(code) {
  return langMeta(code).stt;
}

/** True when the language is written right-to-left (Urdu). */
export function isRtl(code) {
  return !!langMeta(code).rtl;
}

/**
 * Pick the active-language string from a 7-language map.
 * Falls back to English (never to another regional language).
 *   pick(lang, { en:'Today', as:'আজি', ... })
 */
export function pick(lang, map) {
  const short = normLang(lang);
  if (map && map[short] !== undefined) return map[short];
  if (map && map.en !== undefined) return map.en;
  const first = map ? Object.values(map)[0] : undefined;
  return first !== undefined ? first : '';
}

/** Boolean flag set ({ isEn, isAs, isBn, isHi, isPa, isUr, isNe }) for template chains. */
export function langFlags(lang) {
  const short = normLang(lang);
  return {
    isEn: short === 'en',
    isAs: short === 'as',
    isBn: short === 'bn',
    isHi: short === 'hi',
    isPa: short === 'pa',
    isUr: short === 'ur',
    isNe: short === 'ne',
    short
  };
}
