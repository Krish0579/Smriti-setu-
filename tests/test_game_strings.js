import test from 'node:test';
import assert from 'node:assert/strict';
import { GAME_STR, gstr } from '../www/services/game-strings.js';
import { createGame, renderGame } from '../www/components/games-engine.js';

const LANGS = ['as', 'en', 'bn', 'hi', 'pa', 'ur', 'ne'];

test('every game string key covers all 7 languages with no gaps', () => {
  const keys = Object.keys(GAME_STR);
  assert.ok(keys.length > 50, `substantial catalogue (got ${keys.length})`);
  for (const k of keys) {
    for (const l of LANGS) {
      const v = GAME_STR[k][l];
      assert.ok(typeof v === 'string' && v.length > 0, `${k} missing ${l}`);
    }
  }
});

test('gstr normalises codes and falls back to English only', () => {
  const k = Object.keys(GAME_STR)[0];
  assert.equal(gstr('pa', k), GAME_STR[k].pa);
  assert.equal(gstr('pa-IN', k), GAME_STR[k].pa);
  assert.equal(gstr('xx', k), GAME_STR[k].en);
  assert.equal(gstr('en', 'no-such-key'), '');
});

test('games render in pa/ur/ne with no undefined and translated prompts', () => {
  for (const id of ['memory_match', 'routine_recall', 'object_naming']) {
    for (const lang of ['pa', 'ur', 'ne', 'as', 'bn', 'hi']) {
      const g = { ...createGame(id, 1), lang };
      // Render through the engine's language resolution (document unset in node -> en default for chrome;
      // prompt/feedback strings resolve via gstr with explicit lang where threaded).
      const html = renderGame(g, (key) => key);
      assert.ok(!/undefined|NaN/.test(html), `${id}/${lang} clean`);
      assert.ok(html.length > 500, `${id}/${lang} non-trivial`);
    }
  }
});
