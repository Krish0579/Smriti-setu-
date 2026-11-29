import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDueTime, checkDueReminders, resetReminderNotified, reminderPermission } from '../www/services/reminders.js';

test('parseDueTime handles 12h, 24h and non-times', () => {
  assert.deepEqual(parseDueTime('9:00 AM'), { h: 9, m: 0 });
  assert.deepEqual(parseDueTime('12:30 PM'), { h: 12, m: 30 });
  assert.deepEqual(parseDueTime('12:00 AM'), { h: 0, m: 0 });
  assert.deepEqual(parseDueTime('04:30 PM'), { h: 16, m: 30 });
  assert.deepEqual(parseDueTime('14:30'), { h: 14, m: 30 });
  assert.equal(parseDueTime('Any time'), null);
  assert.equal(parseDueTime('Routine'), null);
  assert.equal(parseDueTime(''), null);
  assert.equal(parseDueTime(null), null);
  assert.equal(parseDueTime('25:00'), null);
});

test('checkDueReminders fires once per item per day, skips done/future', () => {
  resetReminderNotified();
  const at = (h, m) => new Date(2026, 8, 21, h, m, 0);
  const items = [
    { id: 'water', title: 'Water', time: '9:00 AM', done: false },
    { id: 'med', title: 'Medicine', time: '5:00 PM', done: false },
    { id: 'walk', title: 'Walk', time: '8:00 AM', done: true },
    { id: 'tea', title: 'Tea', time: 'Any time', done: false }
  ];
  assert.deepEqual(checkDueReminders(items, at(10, 0)).map(r => r.id), ['water']);
  assert.deepEqual(checkDueReminders(items, at(10, 5)).map(r => r.id), [], 'no repeat fire');
  assert.deepEqual(checkDueReminders(items, at(18, 0)).map(r => r.id), ['med']);
  // Next day resets (med at 5PM still future at 10AM).
  assert.deepEqual(checkDueReminders(items, new Date(2026, 8, 22, 10, 0)).map(r => r.id), ['water']);
  assert.deepEqual(checkDueReminders(items, new Date(2026, 8, 22, 18, 0)).map(r => r.id), ['med']);
  resetReminderNotified();
});

test('reminder permission helpers are node-safe', () => {
  assert.equal(reminderPermission(), 'unsupported');
});
