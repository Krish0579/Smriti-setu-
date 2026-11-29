import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, reduceGame, renderGame } from '../www/components/games-engine.js';
import { GAMES } from '../www/components/games-library.js';
import { renderCarePortal } from '../www/components/care-portal.js';

// --- Smriti Path: Duolingo-style gentle lesson game ---
test('smriti_path is registered in the games library', () => {
  const g = GAMES.find(x => x.id === 'smriti_path');
  assert.ok(g, 'smriti_path must exist in GAMES');
  assert.equal(g.domain.includes('Learning Path') || g.domain.includes('learning'), true);
});

test('smriti_path builds a learn+quiz path with hearts and no negative pressure', () => {
  const g = createGame('smriti_path', 1);
  assert.ok(Array.isArray(g.pathSteps) && g.pathSteps.length >= 2, 'should have path steps');
  assert.equal(g.hearts, 3);
  const kinds = g.pathSteps.map(s => s.kind);
  assert.ok(kinds.includes('learn') && kinds.includes('quiz'));
});

test('smriti_path quiz advances on correct answer and never drops hearts below 1', () => {
  let g = createGame('smriti_path', 1);
  // step 0 is a 'learn' step -> continue
  g = reduceGame(g, 'path-continue');
  // step 1 is a quiz; answer wrong twice — hearts must floor at 1, game never ends
  const quiz = g.pathSteps[g.pathIndex];
  const wrong = quiz.options.find(o => !o.ok).name;
  g = reduceGame(g, 'path-answer', wrong);
  g = reduceGame(g, 'path-answer', wrong);
  assert.equal(g.hearts, 1, 'hearts floor at 1 (no punitive game-over)');
  assert.equal(g.complete, false, 'a wrong answer never ends the session');
  // now answer right -> advances
  const right = quiz.options.find(o => o.ok).name;
  g = reduceGame(g, 'path-answer', right);
  assert.equal(g.stars, 1);
});

test('smriti_path renders non-diagnostic, warm copy', () => {
  const g = createGame('smriti_path', 1);
  const html = renderGame(g, (k) => k);
  assert.ok(html.includes('path-progress'), 'renders a progress bar');
  assert.ok(!/dementia|\bMCI\b/i.test(html), 'no diagnostic labels');
  assert.ok(!/you scored|your score|failed|wrong!/i.test(html), 'no punitive scoring language');
});

// --- ASHA dashboard upgrade ---
const baseState = {
  profile: { role: 'asha', name: 'Runu Saikia' },
  selectedPatientId: 'elder_001',
  patientSearch: '',
  careRecords: {
    version: 1,
    patients: [
      { id: 'elder_001', name: 'Dharitri Devi', preferredName: 'Aita', status: 'active', caregiverName: 'Pranab Barua', preferences: { notes: 'Prefers calm.' } },
      { id: 'elder_002', name: 'Biren Das', preferredName: 'Biren', status: 'active', caregiverName: 'Mina Das' }
    ],
    tasks: [
      { id: 't1', patientId: 'elder_001', title: 'Water', status: 'open' },
      { id: 't2', patientId: 'elder_001', title: 'Medicine', status: 'done' },
      { id: 't3', patientId: 'elder_002', title: 'Walk', status: 'open' }
    ],
    memories: [], activities: [], alerts: [], notes: []
  }
};

test('ASHA dashboard renders KPIs, attention list, roster search and quick actions', () => {
  const html = renderCarePortal(baseState);
  assert.ok(html.includes('asha-kpi-grid'), 'KPI strip present');
  assert.ok(html.includes('asha-attention'), 'attention list present (open tasks exist)');
  assert.ok(html.includes('data-input="patient-search"'), 'roster search present');
  assert.ok(html.includes('data-route="vitals"') && html.includes('data-route="assessments"'), 'quick actions present');
  assert.ok(html.includes('Quick actions'), 'quick actions panel present');
  assert.ok(html.includes('Open progress report'), 'per-patient report action present');
});

test('ASHA roster search filters by name', () => {
  const filtered = renderCarePortal({ ...baseState, patientSearch: 'biren' });
  assert.ok(filtered.includes('Biren Das'), 'matching patient shown');
  // Scope to the roster list block only (the selected-patient panel may still show another name).
  const start = filtered.indexOf('care-roster__list');
  const rosterCards = filtered.slice(start, filtered.indexOf('</section>', start));
  assert.ok(!rosterCards.includes('Dharitri Devi'), 'non-matching patient removed from roster list');
  assert.ok(rosterCards.includes('elder_002'), 'matching patient card present in roster');
});

test('caregiver portal unchanged and non-ASHA roles get the family view', () => {
  const html = renderCarePortal({ ...baseState, profile: { role: 'caregiver', name: 'Pranab' } });
  assert.ok(html.includes('Support for your family member'), 'caregiver sees family portal, not ASHA dashboard');
  assert.ok(!html.includes('asha-kpi-grid'), 'no ASHA KPI strip for caregivers');
});
