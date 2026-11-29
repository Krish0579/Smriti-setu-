import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WARM_PHRASES,
  TTS_CACHE_MAX,
  ttsCacheKey,
  phrasesFor,
  putCachedTtsAudio,
  getCachedTtsAudio,
  clearTtsCache,
  ttsCacheSize,
  warmTtsCache
} from '../www/services/tts-phrase-cache.js';

const wav = (s) => new Blob([s], { type: 'audio/wav' });

// Response-like stub for warmTtsCache(fetchFn): no network involved.
const okStub = (calls, body = 'audio-bytes') => async (url, init) => {
  calls.push({ url, init });
  return {
    ok: true,
    headers: { get: (name) => (String(name).toLowerCase() === 'content-type' ? 'audio/wav' : null) },
    blob: async () => wav(body)
  };
};

test('WARM_PHRASES covers all 7 languages with 6-10 short strings each', () => {
  assert.deepEqual(Object.keys(WARM_PHRASES).sort(), ['as', 'bn', 'en', 'hi', 'ne', 'pa', 'ur']);
  for (const [lang, list] of Object.entries(WARM_PHRASES)) {
    assert.ok(Array.isArray(list), `${lang} is a list`);
    assert.ok(list.length >= 6 && list.length <= 10, `${lang} has ${list.length} phrases`);
    for (const s of list) {
      assert.equal(typeof s, 'string', `${lang} phrase is a string`);
      assert.ok(s.length > 0 && s.length <= 800, `${lang} phrase length sane`);
    }
  }
});

test('WARM_PHRASES reuses exact project wording', () => {
  assert.ok(WARM_PHRASES.en.includes('Welcome to SmritiSetu.'));
  assert.ok(WARM_PHRASES.as.includes('স্মৃতিসেতুত আপোনাক স্বাগতম।'));
  assert.ok(WARM_PHRASES.en.includes('Beautifully done.'));
  assert.ok(WARM_PHRASES.en.includes('This routine item is ready whenever you are.'));
  assert.ok(WARM_PHRASES.en.includes('Today’s gentle reminders'));
  assert.ok(WARM_PHRASES.en.includes('No reminders are set for today.'));
  assert.ok(WARM_PHRASES.en.includes('Listen'));
});

test('ttsCacheKey normalises languages (normLang behaviour) and is stable', () => {
  const t = 'Welcome to SmritiSetu.';
  assert.equal(ttsCacheKey('as-IN', t), ttsCacheKey('as', t));
  assert.equal(ttsCacheKey('EN', t), ttsCacheKey('en', t));
  assert.equal(ttsCacheKey('xx-unknown', t), ttsCacheKey('en', t));
  assert.equal(ttsCacheKey('en', t), ttsCacheKey('en', t));
  assert.notEqual(ttsCacheKey('en', t), ttsCacheKey('en', t + '!'));
  assert.notEqual(ttsCacheKey('en', t), ttsCacheKey('hi', t));
  assert.match(ttsCacheKey('bn', t), /^bn:[0-9a-z]+$/);
});

test('phrasesFor falls back to English, never a wrong language (pick behaviour)', () => {
  assert.deepEqual(phrasesFor('xx-unknown'), WARM_PHRASES.en);
  assert.deepEqual(phrasesFor(''), WARM_PHRASES.en);
  assert.deepEqual(phrasesFor('bn-IN'), WARM_PHRASES.bn);
  assert.deepEqual(phrasesFor('HI'), WARM_PHRASES.hi);
});

test('put/get round-trips Blobs; misses and invalid input give null/false', () => {
  clearTtsCache();
  const blob = wav('hello');
  assert.equal(putCachedTtsAudio('en', 'Welcome to SmritiSetu.', blob), true);
  const hit = getCachedTtsAudio('en', 'Welcome to SmritiSetu.');
  assert.ok(hit instanceof Blob);
  assert.equal(hit.size, blob.size);
  // normalisation applies on read too
  assert.equal(getCachedTtsAudio('en-IN', 'Welcome to SmritiSetu.').size, blob.size);
  assert.equal(getCachedTtsAudio('en', 'never cached'), null);
  assert.equal(getCachedTtsAudio('en', null), null);
  assert.equal(getCachedTtsAudio('en', undefined), null);
  assert.equal(putCachedTtsAudio('en', 'x', null), false);
  assert.equal(putCachedTtsAudio('en', 'x', new Blob([])), false);
  assert.equal(putCachedTtsAudio('en', '', wav('x')), false);
});

test('FIFO eviction drops the oldest entries once capped', () => {
  clearTtsCache();
  const total = TTS_CACHE_MAX + 5;
  for (let i = 0; i < total; i++) putCachedTtsAudio('en', `phrase-${i}`, wav(`b${i}`));
  assert.equal(ttsCacheSize(), TTS_CACHE_MAX);
  for (let i = 0; i < 5; i++) assert.equal(getCachedTtsAudio('en', `phrase-${i}`), null, `phrase-${i} evicted`);
  assert.ok(getCachedTtsAudio('en', 'phrase-5') instanceof Blob);
  assert.ok(getCachedTtsAudio('en', `phrase-${total - 1}`) instanceof Blob);
});

test('FIFO (not LRU): reads do not protect entries from eviction', () => {
  clearTtsCache();
  for (let i = 0; i < TTS_CACHE_MAX; i++) putCachedTtsAudio('en', `k-${i}`, wav(`b${i}`));
  getCachedTtsAudio('en', 'k-0'); // read must not refresh position
  putCachedTtsAudio('en', 'k-new', wav('new'));
  assert.equal(ttsCacheSize(), TTS_CACHE_MAX);
  assert.equal(getCachedTtsAudio('en', 'k-0'), null);
  assert.ok(getCachedTtsAudio('en', 'k-new') instanceof Blob);
});

test('warmTtsCache fetches sequentially via injected stub and caches audio', async () => {
  clearTtsCache();
  const calls = [];
  const summary = await warmTtsCache(okStub(calls), { langs: ['en', 'as'], maxPhrases: 6 });
  assert.equal(summary.attempted, 6);
  assert.equal(summary.warmed, 6);
  assert.equal(summary.failed, 0);
  assert.equal(calls.length, 6);
  // round-robin: both languages covered even with a small cap
  assert.deepEqual([...new Set(calls.map((c) => JSON.parse(c.init.body).lang))].sort(), ['as', 'en']);
  assert.equal(calls[0].init && JSON.parse(calls[0].init.body).lang, 'en'); // en listed first
  for (const c of calls) {
    assert.equal(c.url, '/api/tts');
    assert.equal(c.init.method, 'POST');
    const body = JSON.parse(c.init.body);
    assert.ok(typeof body.text === 'string' && body.text.length > 0);
    assert.ok(['en', 'as'].includes(body.lang));
  }
  const hit = getCachedTtsAudio('en', WARM_PHRASES.en[0]);
  assert.ok(hit instanceof Blob && hit.size > 0);
});

test('warmTtsCache skips already-cached phrases without refetching', async () => {
  const calls = [];
  const summary = await warmTtsCache(okStub(calls), { langs: ['en', 'as'], maxPhrases: 6 });
  assert.equal(summary.attempted, 0);
  assert.equal(summary.skippedCached, 6);
  assert.equal(calls.length, 0);
});

test('warmTtsCache skips failures silently and never throws', async () => {
  clearTtsCache();
  const failStub = async () => ({ ok: false, headers: { get: () => 'audio/wav' }, blob: async () => wav('x') });
  const s1 = await warmTtsCache(failStub, { langs: ['en'], maxPhrases: 3 });
  assert.equal(s1.warmed, 0);
  assert.equal(s1.failed, 3);
  assert.equal(ttsCacheSize(), 0);

  const throwStub = async () => { throw new Error('offline'); };
  const s2 = await warmTtsCache(throwStub, { langs: ['hi'], maxPhrases: 2 });
  assert.equal(s2.warmed, 0);
  assert.equal(s2.failed, 2);

  const wrongType = async () => ({ ok: true, headers: { get: () => 'application/json' }, blob: async () => wav('x') });
  const s3 = await warmTtsCache(wrongType, { langs: ['bn'], maxPhrases: 2 });
  assert.equal(s3.warmed, 0);
  assert.equal(s3.failed, 2);
});

test('warmTtsCache honours the maxPhrases cap', async () => {
  clearTtsCache();
  const calls = [];
  const summary = await warmTtsCache(okStub(calls), { maxPhrases: 3 });
  assert.equal(calls.length, 3);
  assert.equal(summary.warmed, 3);
  const none = await warmTtsCache(okStub([]), { maxPhrases: 0 });
  assert.deepEqual(none, { attempted: 0, warmed: 0, skippedCached: 0, failed: 0 });
});

test('IDB-absent fallback: everything works with memory only (node/private mode)', async () => {
  assert.ok(!globalThis.SmritiIDB, 'no SmritiIDB global in node');
  clearTtsCache(); // must not throw without IDB
  assert.equal(putCachedTtsAudio('ne', 'नमस्ते', wav('n')), true);
  assert.ok(getCachedTtsAudio('ne', 'नमस्ते') instanceof Blob);
  const calls = [];
  const summary = await warmTtsCache(okStub(calls), { langs: ['ur'], maxPhrases: 2 });
  assert.equal(summary.warmed, 2);
  clearTtsCache();
  assert.equal(ttsCacheSize(), 0);
  assert.equal(getCachedTtsAudio('ur', WARM_PHRASES.ur[0]), null);
});
