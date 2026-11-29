import test from 'node:test';
import assert from 'node:assert/strict';

// localStorage mock installed BEFORE the module import: the journal loads
// persisted state at import time, exactly like the browser path.
const seed = [
  { at: 1700000000000, source: 'seed-a', message: 'first', context: null },
  { at: 1700000001000, source: 'seed-b', message: 'second', context: { k: 1 } }
];
const backing = new Map([[ 'smriti:v4:error-journal', JSON.stringify(seed) ]]);
globalThis.localStorage = {
  getItem: (k) => (backing.has(k) ? backing.get(k) : null),
  setItem: (k, v) => { backing.set(k, String(v)); },
  removeItem: (k) => { backing.delete(k); }
};

const journal = await import('../www/services/error-journal.js');
const { logError, getErrors, clearErrors, exportJournal, reloadErrorJournal } = journal;

test('loads persisted entries at import with {at, source, message, context} shape', () => {
  const errors = getErrors();
  assert.equal(errors.length, 2);
  assert.deepEqual(Object.keys(errors[0]).sort(), ['at', 'context', 'message', 'source']);
  assert.equal(errors[0].source, 'seed-a');
  assert.equal(errors[0].message, 'first');
  assert.equal(errors[0].context, null);
  assert.deepEqual(errors[1].context, { k: 1 });
});

test('logError appends and persists (round-trip through the localStorage mock)', () => {
  const entry = logError('tts', new Error('synth failed'), { lang: 'as' });
  assert.equal(typeof entry.at, 'number');
  assert.equal(entry.source, 'tts');
  assert.equal(entry.message, 'synth failed');
  assert.deepEqual(entry.context, { lang: 'as' });
  const persisted = JSON.parse(backing.get('smriti:v4:error-journal'));
  assert.deepEqual(persisted, getErrors());
  assert.ok(persisted.some((e) => e.source === 'tts' && e.message === 'synth failed'));
});

test('logError tolerates odd inputs and never throws', () => {
  const e1 = logError(null, undefined);
  assert.equal(e1.source, 'unknown');
  assert.equal(typeof e1.message, 'string');
  const e2 = logError('voice', 'plain string failure');
  assert.equal(e2.message, 'plain string failure');
  assert.equal(e2.context, null);
  const e3 = logError('audio', { message: 'object without Error' }, 42);
  assert.equal(e3.message, 'object without Error');
  assert.equal(e3.context, 42);
});

test('ring buffer caps at 100 entries, dropping the oldest', () => {
  clearErrors();
  assert.deepEqual(getErrors(), []);
  for (let i = 0; i < 120; i++) logError('cap', new Error(`err-${i}`));
  const errors = getErrors();
  assert.equal(errors.length, 100);
  assert.equal(errors[0].message, 'err-20');
  assert.equal(errors[99].message, 'err-119');
  const persisted = JSON.parse(backing.get('smriti:v4:error-journal'));
  assert.equal(persisted.length, 100);
});

test('clearErrors empties memory and persistence', () => {
  clearErrors();
  assert.deepEqual(getErrors(), []);
  assert.equal(backing.get('smriti:v4:error-journal'), '[]');
});

test('reloadErrorJournal recovers from corrupt storage without throwing', () => {
  backing.set('smriti:v4:error-journal', '{not-json');
  assert.deepEqual(reloadErrorJournal(), []);
  logError('after-corrupt', new Error('fresh'));
  assert.equal(getErrors().length, 1);
});

test('exportJournal is a no-op in node', () => {
  assert.equal(typeof document, 'undefined');
  assert.equal(exportJournal(), null);
  assert.equal(exportJournal(), null); // repeatable, still no-op
});
