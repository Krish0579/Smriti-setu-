import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES, renderGames } from '../www/components/games-library.js';
import { createGame, reduceGame, renderGame } from '../www/components/games-engine.js';

test("Weaver's loom renders pattern guide at top and has 0-scroll compact layout", () => {
  const g = createGame('weavers_loom', 1);
  const html = renderGame(g, (k) => k);

  // Pattern guide panel must be at top
  assert.ok(html.includes('loom-header-panel'), 'must include loom-header-panel');
  assert.ok(html.includes('Pattern Guide'), 'must include Pattern Guide in header');
  assert.ok(html.includes('/25 matched'), 'must show initial match count');
  assert.ok(html.includes('loom-grid'), 'must render loom-grid');
  assert.ok(html.includes('loom-reset'), 'must provide reset button');
  assert.ok(html.includes('loom-check'), 'must provide complete button');

  // Verify pattern guide appears BEFORE the loom grid in HTML flow (top-positioned)
  const guidePos = html.indexOf('loom-header-panel');
  const gridPos = html.indexOf('loom-grid');
  assert.ok(guidePos < gridPos, 'pattern guide must appear before the loom grid to avoid scrolling');
});

test("Weaver's loom toggle, match count update, reset and completion", () => {
  let g = createGame('weavers_loom', 1);
  assert.equal(g.cells.every(c => c === 0), true, 'cells start empty');

  // Toggle cell 0
  g = reduceGame(g, 'loom-toggle', 0);
  assert.equal(g.cells[0], 1, 'cell 0 toggled to 1');

  // Reset
  g = reduceGame(g, 'loom-reset');
  assert.equal(g.cells.every(c => c === 0), true, 'reset clears all cells');

  // Incomplete check returns gentle feedback
  g = reduceGame(g, 'loom-check');
  assert.equal(g.complete, false, 'incomplete pattern does not finish');
  assert.ok(g.feedback.includes('threads matched'), 'gives matched threads count in feedback');

  // Complete pattern exactly as target with fresh game
  let solveGame = createGame('weavers_loom', 1);
  solveGame.cells = [...solveGame.target];
  solveGame = reduceGame(solveGame, 'loom-check');
  assert.equal(solveGame.complete, true, 'matching target finishes game');
  assert.ok(solveGame.result.accuracy >= 0.8, 'accuracy recorded properly');
});

test('Duolingo journey sequential level locking for fresh user', () => {
  const freshState = {
    xp: 0,
    streak: 0,
    blossoms: 5,
    gameStats: {},
    journeyProgress: { completedNodes: [], openedChests: [] },
    preferences: { language: 'en' },
    gamesView: 'journey'
  };

  const html = renderGames(freshState, (k) => k);
  const journeyHtml = html.slice(html.indexOf('id="duo-journey-view"'), html.indexOf('id="duo-library-view"'));

  // First game (memory_match) must be active
  assert.ok(journeyHtml.includes('data-game="memory_match"'), 'first game must have data-game to launch');
  assert.ok(journeyHtml.includes('active-pulsing'), 'first game must pulse as active');
  assert.ok(journeyHtml.includes('START'), 'first game must display START badge');

  // Second game (smriti_path) must be LOCKED in journey
  assert.ok(!journeyHtml.includes('data-game="smriti_path"'), 'locked game in journey must not have data-game');
  assert.ok(journeyHtml.includes('data-action="locked-node" data-prev="Memory Pair"'), 'locked game must point to previous game');

  // Unit 1 chest must be LOCKED
  assert.ok(journeyHtml.includes('chest-node locked'), 'unit chest must be locked for fresh user');
  assert.ok(journeyHtml.includes('data-action="locked-chest" data-unit="1"'), 'chest action must be locked-chest');
});

test('Duolingo journey unlocks next level upon completing previous level', () => {
  const progressingState = {
    xp: 30,
    streak: 1,
    blossoms: 5,
    gameStats: { memory_match: { sessions: 1, level: 1 } },
    journeyProgress: { completedNodes: ['memory_match'], openedChests: [] },
    preferences: { language: 'en' },
    gamesView: 'journey'
  };

  const html = renderGames(progressingState, (k) => k);
  const journeyHtml = html.slice(html.indexOf('id="duo-journey-view"'), html.indexOf('id="duo-library-view"'));

  // memory_match must be completed (star)
  assert.ok(journeyHtml.includes('⭐'), 'completed game shows star');

  // smriti_path must now be UNLOCKED and ACTIVE in journey
  assert.ok(journeyHtml.includes('data-game="smriti_path"'), 'smriti_path is now unlocked with data-game in journey');
  assert.ok(journeyHtml.includes('START'), 'smriti_path is now the active level with START badge');

  // Third game (picture_match) must remain locked until smriti_path is finished
  assert.ok(!journeyHtml.includes('data-game="picture_match"'), 'picture_match must remain locked in journey');
});

test('Milestone chest becomes claimable only after all unit games are completed', () => {
  const unit1Games = GAMES.filter(g => g.unit === 1);
  const almostCompleteState = {
    xp: 120,
    streak: 2,
    blossoms: 5,
    journeyProgress: { completedNodes: unit1Games.slice(0, -1).map(g => g.id), openedChests: [] },
    preferences: { language: 'en' },
    gamesView: 'journey'
  };

  let html = renderGames(almostCompleteState, (k) => k);
  const journeyAlmost = html.slice(html.indexOf('id="duo-journey-view"'), html.indexOf('id="duo-library-view"'));
  assert.ok(journeyAlmost.includes('chest-node locked'), 'chest remains locked if even 1 level is missing');

  // Now complete ALL games in Unit 1
  const allUnit1CompleteState = {
    ...almostCompleteState,
    journeyProgress: { completedNodes: unit1Games.map(g => g.id), openedChests: [] }
  };

  html = renderGames(allUnit1CompleteState, (k) => k);
  const journeyComplete = html.slice(html.indexOf('id="duo-journey-view"'), html.indexOf('id="duo-library-view"'));
  assert.ok(journeyComplete.includes('chest-node claimable'), 'chest becomes claimable when unit is complete');
  assert.ok(journeyComplete.includes('data-action="open-chest" data-unit="1"'), 'chest triggers open-chest action');
  assert.ok(journeyComplete.includes('OPEN CHEST (+50 XP)'), 'shows open chest label');

  // Once claimed
  const claimedState = {
    ...allUnit1CompleteState,
    journeyProgress: { completedNodes: unit1Games.map(g => g.id), openedChests: ['chest_unit_1'] }
  };

  html = renderGames(claimedState, (k) => k);
  const journeyClaimed = html.slice(html.indexOf('id="duo-journey-view"'), html.indexOf('id="duo-library-view"'));
  assert.ok(journeyClaimed.includes('chest-node claimed'), 'chest renders claimed once claimed');
  assert.ok(journeyClaimed.includes('✨ Claimed (+50 XP)'), 'shows claimed badge');
});
