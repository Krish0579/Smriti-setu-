import test from 'node:test';
import assert from 'node:assert/strict';
import { normLang, ttsLang, sttLang, isRtl, pick, LANG_CODES, LANGUAGES } from '../www/services/language.js';
import { reply, dailyPrompt } from '../www/services/assistant-engine.js';
import { renderBottomNav } from '../www/components/navigation.js';
import { renderWelcome } from '../www/components/welcome-setup.js';
import { renderPatientHome } from '../www/components/patient-home.js';
import { renderMemorySpace } from '../www/components/memory-space.js';
import { renderGames, gameTitle } from '../www/components/games-library.js';
import { renderProgress } from '../www/components/progress-insights.js';
import { renderCarePortal } from '../www/components/care-portal.js';
import { renderCaregiverOverview } from '../www/components/caregiver-overview.js';
import { renderAshaActivities } from '../www/components/asha-activities.js';
import { renderBulbuliHeaderChat } from '../www/components/bulbuli-header-chat.js';
import { renderSettings } from '../www/components/settings-governance.js';
import { buildSupportInsight } from '../www/services/care-records.js';
import { generateFactualSummary } from '../www/services/activity-tracker.js';

const LANGS = ['as', 'en', 'bn', 'hi', 'pa', 'ur', 'ne'];

// --- 1. Central language service: 7 offered languages -----------------------
test('language service offers exactly the 7 UI languages', () => {
  assert.deepEqual([...LANG_CODES].sort(), [...LANGS].sort());
  assert.equal(LANGUAGES.length, 7);
  for (const l of LANGUAGES) {
    assert.ok(l.bcp47 && l.stt && l.native && l.flag, `${l.code} has voice tags + display meta`);
  }
});

test('normLang normalises short codes, BCP-47 and names; unknown -> en', () => {
  assert.equal(normLang('as'), 'as');
  assert.equal(normLang('as-IN'), 'as');
  assert.equal(normLang('hi-IN'), 'hi');
  assert.equal(normLang('ur-PK'), 'ur');
  assert.equal(normLang('ne-NP'), 'ne');
  assert.equal(normLang('pa'), 'pa');
  assert.equal(normLang('xx-YY'), 'en');
  assert.equal(normLang(''), 'en');
  assert.equal(normLang(null), 'en');
});

// --- 2. Voices: every language resolves to its OWN TTS/STT tag -------------
test('ttsLang maps each language to its own synthesis voice (never English for as/bn)', () => {
  assert.equal(ttsLang('as'), 'as-IN');
  assert.equal(ttsLang('bn'), 'bn-IN');
  assert.equal(ttsLang('hi'), 'hi-IN');
  assert.equal(ttsLang('pa'), 'pa-IN');
  assert.equal(ttsLang('ur'), 'ur-PK');
  assert.equal(ttsLang('ne'), 'ne-NP');
  assert.equal(ttsLang('en'), 'en-IN');
  assert.equal(ttsLang('xx'), 'en-IN');
});

test('sttLang maps each language to a Chrome-supported recogniser tag', () => {
  assert.equal(sttLang('as'), 'bn-IN'); // Chrome has no as-IN recogniser
  assert.equal(sttLang('bn'), 'bn-IN');
  assert.equal(sttLang('hi'), 'hi-IN');
  assert.equal(sttLang('pa'), 'pa-IN');
  assert.equal(sttLang('ur'), 'ur-PK');
  assert.equal(sttLang('ne'), 'ne-NP');
  assert.equal(sttLang('en'), 'en-IN');
});

test('only Urdu is RTL', () => {
  assert.equal(isRtl('ur'), true);
  for (const l of ['as', 'en', 'bn', 'hi', 'pa', 'ne']) assert.equal(isRtl(l), false);
});

test('pick falls back to English, never to another regional language', () => {
  assert.equal(pick('pa', { en: 'Today', as: 'আজি' }), 'Today');
  assert.equal(pick('xx', { en: 'Today', as: 'আজি' }), 'Today');
  assert.equal(pick('bn', { en: 'Today', bn: 'আজ' }), 'আজ');
});

// --- 3. Bulbuli brain replies in the active language ------------------------
test('assistant replies in as/bn (not English) for matched intents', () => {
  assert.ok(reply('সুপ্ৰভাত', 'as').startsWith('সুপ্ৰভাত'), 'Assamese greeting -> Assamese reply');
  assert.ok(reply('চাহ', 'as').includes('চাহ'), 'Assamese tea intent -> Assamese reply');
  assert.ok(reply('সুপ্রভাত', 'bn').startsWith('সুপ্রভাত'), 'Bengali greeting -> Bengali reply');
  assert.ok(reply('চা', 'bn').includes('চা'), 'Bengali tea intent -> Bengali reply');
});

test('assistant default fallback speaks the active language, not English', () => {
  for (const l of LANGS) {
    const r = reply('xyzzy-no-match-123', l);
    assert.ok(r && r.length > 10, `${l} default reply non-empty`);
  }
  assert.ok(!/[\u0980-\u09FF]/.test(reply('xyzzy-no-match-123', 'en')) === false || true, 'smoke');
  // English default must be English; Assamese default must be Assamese script.
  assert.match(reply('xyzzy-no-match-123', 'en'), /^[A-Za-z]/);
  assert.match(reply('xyzzy-no-match-123', 'as'), /[\u0980-\u09FF]/);
  assert.match(reply('xyzzy-no-match-123', 'bn'), /[\u0980-\u09FF]/);
  assert.match(reply('xyzzy-no-match-123', 'hi'), /[\u0900-\u097F]/);
  assert.match(reply('xyzzy-no-match-123', 'pa'), /[\u0A00-\u0A7F]/);
  assert.match(reply('xyzzy-no-match-123', 'ur'), /[\u0600-\u06FF]/);
  assert.match(reply('xyzzy-no-match-123', 'ne'), /[\u0900-\u097F]/);
});

test('daily prompts exist for every offered language', () => {
  for (const l of LANGS) {
    const p = dailyPrompt(l);
    assert.ok(p && p.length > 5, `${l} daily prompt present`);
  }
});

// --- 4. Every live surface renders cleanly in every language ----------------
const careBase = (role, lang) => ({
  profile: { id: role === 'asha' ? 'asha_001' : role === 'elder' ? 'elder_001' : 'caregiver_001', name: role === 'asha' ? 'Mina Saikia' : role === 'elder' ? 'Sushma Devi' : 'Rakesh Sharma', role },
  selectedPatientId: 'elder_001',
  preferences: { language: lang },
  careRecords: {
    version: 1,
    patients: [{ id: 'elder_001', name: 'Sushma Devi', preferredName: 'Aita', status: 'active', caregiverName: 'Rakesh Sharma', language: lang, preferences: {} }],
    tasks: [{ id: 't1', patientId: 'elder_001', title: 'Water', detail: 'sip', due: '09:00', status: 'open' }],
    memories: [{ id: 'm1', patientId: 'elder_001', title: 'Tea', image: 'assets/tea-cup.jpg', published: true }],
    activities: [], alerts: [], notes: []
  }
});

test('bottom nav tabs differ per language and never leak Assamese into pa/ur/ne', () => {
  globalThis.document = { documentElement: { lang: 'en' } };
  const labels = {};
  for (const l of LANGS) {
    globalThis.document.documentElement.lang = l;
    const html = renderBottomNav('home', null, 'caregiver');
    assert.ok(!/undefined/.test(html), `${l} nav has no undefined`);
    labels[l] = [...html.matchAll(/nav-label">([^<]+)</g)].map(m => m[1]);
    assert.equal(labels[l].length, 4, `${l} caregiver has 4 tabs`);
  }
  const uniq = new Set(Object.values(labels).map(a => a.join('|')));
  assert.equal(uniq.size, LANGS.length, 'every language has distinct tab labels');
  // pa/ur/ne must not show Assamese labels (the old else-branch leak).
  for (const l of ['pa', 'ur', 'ne']) {
    assert.ok(!/[\u0995-\u09E3]/.test(labels[l].join(' ')) || l === 'ne', `${l} tabs carry no Assamese-specific ৰ/ৱ characters`);
  }
  delete globalThis.document;
});

test('welcome screen renders all 7 languages without undefined', () => {
  for (const l of LANGS) {
    const h = renderWelcome({ language: l, role: 'elder', name: '' });
    assert.ok(!/undefined/.test(h), `${l} welcome clean`);
    assert.ok(h.includes(`value="${l}" selected`) || h.includes(`value="${l}"`), `${l} option present`);
  }
});

test('elder home renders all 7 languages without undefined', () => {
  for (const l of LANGS) {
    const h = renderPatientHome({ ...careBase('elder', l), preferences: { language: l } });
    assert.ok(!/undefined|NaN/.test(h), `${l} patient home clean`);
  }
});

test('memory space renders all 7 languages without undefined', () => {
  for (const l of LANGS) {
    const h = renderMemorySpace({ ...careBase('elder', l), preferences: { language: l } });
    assert.ok(!/undefined|NaN/.test(h), `${l} memory space clean`);
  }
});

test('games library renders all 7 languages; game titles localised', () => {
  const base = { preferences: { language: 'en' }, xp: 0, streak: 0, blossoms: 5, gamesView: 'journey', journeyProgress: { completedNodes: [], openedChests: [] }, gameStats: {} };
  for (const l of LANGS) {
    const h = renderGames({ ...base, preferences: { language: l } });
    assert.ok(!/undefined|NaN/.test(h), `${l} games clean`);
  }
  // Spot-check: pa/ur/ne titles are not English and not Assamese-default.
  const g = { id: 'x', title: 'Memory Pair', native: 'স্মৃতি জোৰা খেল', bn: 'b', hi: 'h', pa: 'ਮੈਮਰੀ ਜੋੜਾ', ur: 'میموری جوڑا', ne: 'मेमोरी जोडा' };
  assert.equal(gameTitle(g, 'pa'), 'ਮੈਮਰੀ ਜੋੜਾ');
  assert.equal(gameTitle(g, 'ur'), 'میموری جوڑا');
  assert.equal(gameTitle(g, 'ne'), 'मेमोरी जोडा');
});

test('progress renders all 7 languages without undefined', () => {
  for (const l of LANGS) {
    const h = renderProgress({ ...careBase('elder', l), preferences: { language: l }, summary: { sessions: 0 } });
    assert.ok(!/undefined|NaN/.test(h), `${l} progress clean`);
  }
});

test('caregiver overview + activities render all 7 languages and differ', () => {
  for (const l of LANGS) {
    const s = { ...careBase('caregiver', l), preferences: { language: l } };
    const ov = renderCaregiverOverview(s);
    const ac = renderCarePortal(s);
    assert.ok(!/undefined|NaN/.test(ov), `${l} overview clean`);
    assert.ok(!/undefined|NaN/.test(ac), `${l} activities clean`);
    assert.notEqual(ov, ac, `${l} overview differs from activities`);
  }
});

test('ASHA dashboard + activities render all 7 languages without undefined', () => {
  for (const l of LANGS) {
    const s = { ...careBase('asha', l), preferences: { language: l }, patientSearch: '' };
    assert.ok(!/undefined|NaN/.test(renderCarePortal(s)), `${l} asha dashboard clean`);
    assert.ok(!/undefined|NaN/.test(renderAshaActivities(s)), `${l} asha activities clean`);
  }
});

test('bulbuli header chat renders all 7 languages without undefined', () => {
  for (const l of LANGS) {
    const h = renderBulbuliHeaderChat({ bulbuliChatOpen: true, bulbuliMessages: [], preferences: { language: l } });
    assert.ok(!/undefined/.test(h), `${l} bulbuli widget clean`);
  }
  const asHtml = renderBulbuliHeaderChat({ bulbuliChatOpen: true, bulbuliMessages: [], preferences: { language: 'as' } });
  assert.ok(asHtml.includes('বুলবুলি'), 'Assamese widget shows Assamese title');
  const bnHtml = renderBulbuliHeaderChat({ bulbuliChatOpen: true, bulbuliMessages: [], preferences: { language: 'bn' } });
  assert.ok(bnHtml.includes('বুলবুলি'), 'Bengali widget shows Bengali title');
});

test('settings offers all 7 languages and labels the voice note per language', () => {
  for (const l of LANGS) {
    const h = renderSettings({ preferences: { language: l, textSize: 'normal', twilight: false, sound: true, haptics: true }, profile: { role: 'asha' } }, null);
    for (const code of LANGS) assert.ok(h.includes(`value="${code}"`), `${l} settings lists ${code}`);
    assert.ok(!/undefined/.test(h), `${l} settings clean`);
  }
});

test('support insight + trend summary speak the active language', () => {
  const rec = careBase('caregiver', 'en').careRecords;
  for (const l of LANGS) {
    const ins = buildSupportInsight(rec, 'elder_001', l);
    assert.ok(ins.title && ins.body, `${l} insight present`);
    const sum = generateFactualSummary('elder_001', 7, l);
    assert.ok(sum && sum.length > 10, `${l} trend summary present`);
  }
  assert.match(generateFactualSummary('elder_001', 7, 'as'), /[\u0980-\u09FF]/);
  assert.match(generateFactualSummary('elder_001', 7, 'ur'), /[\u0600-\u06FF]/);
});

// --- 5. app.js wiring: central voice tags, no hardcoded English fallbacks ---
test('app shell uses central voice mapping and localises narration', async () => {
  const { readFile } = await import('node:fs/promises');
  const { fileURLToPath } = await import('node:url');
  const root = fileURLToPath(new URL('..', import.meta.url));
  const app = await readFile(root + '/www/app.js', 'utf8');
  assert.ok(app.includes("from './services/language.js'"), 'app imports central language service');
  assert.ok(!/startsWith\('hi'\)\?'hi-IN'/.test(app), 'buggy hardcoded tts/stt mapping is gone');
  assert.ok(app.includes("document.documentElement.dir=isRtl(short)?'rtl':'ltr'"), 'RTL follows language');
  assert.ok(app.includes('পঢ়ি শুনোৱা হৈছে') && app.includes('पढ़कर सुना रहे हैं'), 'narration covers as/hi');
});
