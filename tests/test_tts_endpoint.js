import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { server, resolveTtsProvider } from '../preview-server.js';

const PORT = 4175;
const BASE = `http://127.0.0.1:${PORT}`;

// Deterministic offline mode: the server returns synthetic silence.
process.env.SM_TTS_STUB = '1';

await new Promise((resolve) => server.listen(PORT, '127.0.0.1', resolve));
after(() => new Promise((resolve) => server.close(resolve)));

const post = (body) => fetch(`${BASE}/api/tts`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: typeof body === 'string' ? body : JSON.stringify(body)
});

// --- Provider routing (pure function) ---
test('tts provider routing covers all 7 languages', () => {
  assert.equal(resolveTtsProvider('as', { elevenlabsKey: 'k' }), 'elevenlabs');
  assert.equal(resolveTtsProvider('as', {}), null); // Assamese has no keyless voice
  for (const l of ['bn', 'hi', 'pa', 'ur', 'ne', 'en']) {
    assert.equal(resolveTtsProvider(l, {}), 'google');
    assert.equal(resolveTtsProvider(l, { elevenlabsKey: 'k' }), 'elevenlabs');
  }
  assert.equal(resolveTtsProvider('xx', {}), null);
  assert.equal(resolveTtsProvider('', {}), null);
});

// --- Request validation ---
test('tts rejects missing text with 400', async () => {
  const res = await post({ text: '', lang: 'as' });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.ok(body.error.includes('Missing'));
});

test('tts rejects oversize text with 400', async () => {
  const res = await post({ text: 'x'.repeat(801), lang: 'hi' });
  assert.equal(res.status, 400);
});

test('tts rejects unknown language with 400', async () => {
  const res = await post({ text: 'hello', lang: 'xx' });
  assert.equal(res.status, 400);
});

test('tts rejects malformed JSON with 400', async () => {
  const res = await post('{not json');
  assert.equal(res.status, 400);
});

test('tts GET falls through to the JSON 404 guard', async () => {
  const res = await fetch(`${BASE}/api/tts`);
  assert.equal(res.status, 404);
  assert.equal((await res.json()).error, 'not_found');
});

// --- Stub synthesis (deterministic, offline) ---
test('tts stub returns decodable WAV audio for every language', async () => {
  for (const lang of ['as', 'en', 'bn', 'hi', 'pa', 'ur', 'ne']) {
    const res = await post({ text: 'hello test', lang });
    assert.equal(res.status, 200, `${lang} synthesises`);
    assert.match(res.headers.get('content-type'), /audio\/wav/);
    assert.equal(res.headers.get('x-tts-provider'), 'stub');
    const buf = Buffer.from(await res.arrayBuffer());
    assert.equal(buf.subarray(0, 4).toString(), 'RIFF', `${lang} body is WAV`);
    assert.ok(buf.length > 1000, `${lang} body non-trivial`);
  }
});

test('tts stub caches repeat requests', async () => {
  await post({ text: 'cache me please', lang: 'pa' });
  const res = await post({ text: 'cache me please', lang: 'pa' });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-tts-cache'), 'hit');
  assert.match(res.headers.get('cache-control'), /private/);
});
