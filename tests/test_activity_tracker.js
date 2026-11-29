import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVITY_STATUS,
  startActivity,
  completeActivity,
  skipActivity,
  getDailySummary,
  getLongitudinalData,
  generateFactualSummary,
  clearActivityEvents
} from '../www/services/activity-tracker.js';

test('activity tracker constants and lifecycle states', () => {
  assert.equal(ACTIVITY_STATUS.NOT_STARTED, 'NOT_STARTED');
  assert.equal(ACTIVITY_STATUS.IN_PROGRESS, 'IN_PROGRESS');
  assert.equal(ACTIVITY_STATUS.COMPLETED, 'COMPLETED');
  assert.equal(ACTIVITY_STATUS.SKIPPED, 'SKIPPED');
});

test('empty state returns zero metrics and correct empty message', () => {
  clearActivityEvents('patient-empty-test');
  const summary = getDailySummary('patient-empty-test', '2026-09-16');
  assert.equal(summary.hasData, false);
  assert.equal(summary.completed, 0);
  assert.equal(summary.completionRate, 0);
  assert.equal(summary.totalEngagementMin, 0);
  assert.equal(summary.message, 'No activities completed yet today.');
});

test('recording activities transitions states and calculates accurate real metrics', () => {
  const patientId = 'test-krishna-1';
  clearActivityEvents(patientId);

  // 1. Start a game activity
  const event1 = startActivity({
    patientId,
    activityType: 'game',
    title: 'Picture Match'
  });
  assert.equal(event1.status, 'IN_PROGRESS');
  assert.ok(event1.id);

  // Complete game with 80% score and 120s duration
  const completed1 = completeActivity(event1.id, {
    durationSec: 120,
    score: 80
  });
  assert.equal(completed1.status, 'COMPLETED');
  assert.equal(completed1.score, 80);

  // 2. Start a story activity and complete it
  const event2 = startActivity({
    patientId,
    activityType: 'story',
    title: 'Childhood Home'
  });
  completeActivity(event2.id, {
    durationSec: 300
  });

  // 3. Start a companion activity and complete it
  const event3 = startActivity({
    patientId,
    activityType: 'companion',
    title: 'Morning Conversation'
  });
  completeActivity(event3.id, {
    durationSec: 180
  });

  // 4. Start an activity and skip it
  const event4 = startActivity({
    patientId,
    activityType: 'puzzle',
    title: 'Simple Puzzle'
  });
  skipActivity(event4.id);

  const todayStr = new Date().toISOString().split('T')[0];
  const summary = getDailySummary(patientId, todayStr);

  assert.equal(summary.hasData, true);
  assert.equal(summary.planned, 4);
  assert.equal(summary.completed, 3);
  assert.equal(summary.skipped, 1);
  assert.equal(summary.completionRate, 75); // 3 of 4 = 75%
  assert.equal(summary.totalEngagementMin, 10); // (120 + 300 + 180) / 60 = 10 min
  assert.equal(summary.gamesCompleted, 1);
  assert.equal(summary.storiesViewed, 1);
  assert.equal(summary.companionSessions, 1);
  assert.equal(summary.avgGameAccuracy, 80);
});

test('longitudinal data returns correct length and accurate factual summary', () => {
  const patientId = 'test-krishna-1';
  const data7 = getLongitudinalData(patientId, 7, 'engagement');
  assert.equal(data7.length, 7);
  assert.equal(data7[data7.length - 1].value, 10);

  const summary = generateFactualSummary(patientId, 7);
  assert.ok(typeof summary === 'string');
  assert.ok(summary.length > 10);
});
