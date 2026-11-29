import test from 'node:test';
import assert from 'node:assert/strict';
import { encryptBackup, decryptBackup, looksLikeBackup } from '../www/services/backup.js';

const SAMPLE = JSON.stringify({ notice: 'Wellness data; not a diagnosis.', exportedAt: '2026-09-22', profile: { name: 'Aita' } });

test('backup encrypt/decrypt round-trips', async () => {
  const payload = await encryptBackup(SAMPLE, 'mango-river-42');
  assert.ok(payload.startsWith('SSB1.'), 'versioned envelope');
  assert.equal(await decryptBackup(payload, 'mango-river-42'), SAMPLE);
});

test('wrong passphrase and damaged payloads fail closed', async () => {
  const payload = await encryptBackup(SAMPLE, 'correct-horse');
  await assert.rejects(decryptBackup(payload, 'wrong-horse'), /Wrong passphrase/);
  await assert.rejects(decryptBackup('hello', 'correct-horse'), /Not a SmritiSetu/);
  await assert.rejects(decryptBackup('SSB1.AAAA', 'correct-horse'), /damaged/);
  await assert.rejects(encryptBackup(SAMPLE, 'abc'), /4\+ characters/);
});

test('two encryptions differ (random salt/iv)', async () => {
  const a = await encryptBackup(SAMPLE, 'same-pass');
  const b = await encryptBackup(SAMPLE, 'same-pass');
  assert.notEqual(a, b);
});

test('looksLikeBackup validates shape', () => {
  assert.equal(looksLikeBackup(JSON.parse(SAMPLE)), true);
  assert.equal(looksLikeBackup(null), false);
  assert.equal(looksLikeBackup([]), false);
  assert.equal(looksLikeBackup('x'), false);
});
