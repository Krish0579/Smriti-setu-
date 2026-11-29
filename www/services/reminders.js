/**
 * SmritiSetu — Due-reminder engine (reminders.js, upgrade #11)
 * -------------------------------------------------------------
 * Time-based routine nudges while the app is open. Pure time logic
 * (node-testable) + a thin Notification wrapper (browser-only).
 * Never prompts for permission outside an explicit user gesture —
 * the app requests it when the reminders panel is opened.
 */

const notifiedToday = new Set(); // `${dateStr}:${id}` — in-memory, per session
let lastDateStr = '';

/** Parse "9:00 AM", "09:00", "14:30" -> {h, m} or null. */
export function parseDueTime(raw) {
  if (raw === undefined || raw === null) return null;
  const s = String(raw).trim();
  if (!s || /^any time$/i.test(s) || s === 'Routine') return null;
  let m = s.match(/^(\d{1,2}):(\d{2})\s*([AaPp])\.?\s*[Mm]\.?$/);
  if (m) {
    let h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    const ap = m[3].toUpperCase();
    if (h < 1 || h > 12 || min > 59) return null;
    if (ap === 'P' && h !== 12) h += 12;
    if (ap === 'A' && h === 12) h = 0;
    return { h, m: min };
  }
  m = s.match(/^(\d{1,2}):(\d{2})$/);
  if (m) {
    const h = parseInt(m[1], 10), min = parseInt(m[2], 10);
    if (h > 23 || min > 59) return null;
    return { h, m: min };
  }
  return null;
}

export function dateStrOf(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Items due right now: parsed time <= now, not done, not already notified
 * today. Resets the notified set on date rollover.
 */
export function checkDueReminders(reminders, now = new Date()) {
  const today = dateStrOf(now);
  if (today !== lastDateStr) { notifiedToday.clear(); lastDateStr = today; }
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const due = [];
  for (const r of reminders || []) {
    if (!r || r.done) continue;
    const t = parseDueTime(r.time || r.due);
    if (!t) continue;
    if (t.h * 60 + t.m > nowMin) continue;
    const key = `${today}:${r.id || r.title}`;
    if (notifiedToday.has(key)) continue;
    notifiedToday.add(key);
    due.push(r);
  }
  return due;
}

export function resetReminderNotified() {
  notifiedToday.clear();
  lastDateStr = '';
}

/** Browser-only: current Notification permission ('granted'|'denied'|'default'|'unsupported'). */
export function reminderPermission() {
  try {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  } catch (_) {
    return 'unsupported';
  }
}

/**
 * Must be called from a user gesture (e.g. opening the reminders panel).
 * Returns true when notifications may be shown.
 */
export async function ensureReminderPermission() {
  try {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') return false;
    return (await Notification.requestPermission()) === 'granted';
  } catch (_) {
    return false;
  }
}

/** Show a routine nudge; falls back to false so the caller can toast instead. */
export function notifyReminder(item) {
  try {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    if (Notification.permission !== 'granted') return false;
    const n = new Notification(item.title || 'Gentle reminder', {
      body: item.detail || item.time || '',
      tag: `smriti-reminder-${item.id || item.title}`,
      renotify: false
    });
    if (n && n.close && typeof setTimeout !== 'undefined') {
      setTimeout(() => { try { n.close(); } catch (_) {} }, 20000);
    }
    return true;
  } catch (_) {
    return false;
  }
}
