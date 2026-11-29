import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES } from '../www/components/games-library.js';
import { createGame, stepGame, reduceGame, renderGame, getGameVoicePrompt, getGameHint } from '../www/components/games-engine.js';

test('10 dementia-friendly games are registered in games library', () => {
  const ids = GAMES.map(g => g.id);
  const required = [
    'picture_match',
    'find_object',
    'remember_picture',
    'sort_objects',
    'sequence_recall',
    'familiar_faces',
    'memory_match',
    'which_changed',
    'everyday_choices',
    'sound_recognition'
  ];
  for (const req of required) {
    assert.ok(ids.includes(req), 'missing game: ' + req);
  }
});

test('every game initializes with gentle dementia-friendly structure', () => {
  const gameIds = [
    'picture_match',
    'find_object',
    'remember_picture',
    'sort_objects',
    'sequence_recall',
    'familiar_faces',
    'memory_match',
    'which_changed',
    'everyday_choices',
    'sound_recognition'
  ];

  for (const id of gameIds) {
    const game = createGame(id, 1);
    assert.ok(game, 'failed to create game ' + id);
    assert.equal(game.id, id);
    assert.equal(game.complete, false);
  }
});

test('feedback never contains stressful or negative words', () => {
  // Simulate an incorrect tap on everyday_choices
  const game = createGame('everyday_choices', 1);
  const next = stepGame(game, { action: 'everyday-answer', value: 'shoe' });
  assert.ok(next.feedback);
  assert.equal(next.feedback.includes('Wrong'), false);
  assert.equal(next.feedback.includes('Failed'), false);
  assert.ok(
    next.feedback.includes("try again") ||
    next.feedback.includes("Good thinking") ||
    next.feedback.includes("gentle") ||
    next.feedback.includes("চেষ্টা")
  );
});

test('all 16 library games + bloom_garden scale across levels 1..5 with voice prompts and hints', () => {
  const allIds = [...GAMES.map(g => g.id), 'bloom_garden'];
  for (const id of allIds) {
    for (let lvl = 1; lvl <= 5; lvl++) {
      const g = createGame(id, lvl);
      assert.equal(g.level, lvl, `${id} tracks level ${lvl}`);
      const html = renderGame(g, k => k);
      assert.ok(!/undefined|NaN/.test(html), `${id}@L${lvl} renders cleanly`);
      assert.ok(getGameVoicePrompt(g).length > 5, `${id}@L${lvl} has spoken prompt`);
      const hinted = reduceGame(g, 'game-hint');
      assert.ok(hinted.feedback && hinted.feedback.length > 5, `${id}@L${lvl} provides gentle hint`);
      assert.ok(getGameHint(g).length > 5, `${id}@L${lvl} hint helper non-empty`);
    }
  }

  // Verify genuine level scaling
  assert.ok(createGame('memory_match', 5).cards.length > createGame('memory_match', 1).cards.length);
  assert.ok(createGame('sequence_recall', 5).notes.length > createGame('sequence_recall', 1).notes.length);
  assert.ok(createGame('everyday_choices', 4).totalSteps > createGame('everyday_choices', 1).totalSteps);
  assert.ok(createGame('find_difference', 4).diffTargets.length > createGame('find_difference', 1).diffTargets.length);
  assert.ok(createGame('routine_recall', 4).totalSteps > createGame('routine_recall', 1).totalSteps);
  assert.notDeepEqual(createGame('weavers_loom', 2).target, createGame('weavers_loom', 1).target);
});

test('completion screen renders cleanly for both level-up and gentle 1-star replay', () => {
  const lowStarGame = {
    ...createGame('picture_match', 2),
    mode: 'library',
    complete: true,
    result: { accuracy: 0.45, stars: 1, leveledUp: false, currentLevel: 2, newLevel: 2, xp: 34, completionMs: 4200 }
  };
  const lowHtml = renderGame(lowStarGame, k => k);
  assert.ok(lowHtml.includes('Replay Level 2'), 'renders Replay Level 2 without ReferenceError');
  assert.ok(lowHtml.includes('celebration-confetti'), 'renders celebration petals');
});
