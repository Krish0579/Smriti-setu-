import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES } from '../www/components/games-library.js';
import { createGame, stepGame } from '../www/components/games-engine.js';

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
