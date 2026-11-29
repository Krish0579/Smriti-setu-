/**
 * SmritiSetu — Error Journal (error-journal.js)
 * ---------------------------------------------
 * Upgrade #20. Privacy-first local error log: zero network, the journal
 * never leaves the device except through an explicit user-initiated JSON
 * download (exportJournal).
 *
 * Storage: ring buffer (cap 100) persisted to localStorage under
 * `smriti:v4:error-journal`. Every localStorage touch is guarded so the
 * module works in node, private mode, and quota-exceeded states.
 *
 * Entry shape: { at, source, message, context }
 *   at      — Date.now() timestamp
 *   source  — short caller tag, e.g. 'tts', 'voice', 'audio-mutex'
 *   message — err.message when available, else String(err)
 *   context — optional caller payload (must be JSON-serialisable to persist)
 */

export const ERROR_JOURNAL_KEY = 'smriti:v4:error-journal';
export const ERROR_JOURNAL_MAX = 100;

let entries = loadJournal();

function loadJournal() {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(ERROR_JOURNAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((e) => e && typeof e === 'object')
      .map((e) => ({
        at: typeof e.at === 'number' ? e.at : Date.now(),
        source: String(e.source || 'unknown'),
        message: String(e.message !== undefined ? e.message : ''),
        context: e.context === undefined ? null : e.context
      }))
      .slice(-ERROR_JOURNAL_MAX);
  } catch (_) {
    return [];
  }
}

function persistJournal() {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(ERROR_JOURNAL_KEY, JSON.stringify(entries));
  } catch (_) {
    // private mode / quota exceeded — keep the in-memory buffer only
  }
}

/**
 * Re-read the persisted journal into memory (multi-tab refresh / tests).
 * Never throws.
 */
export function reloadErrorJournal() {
  try {
    entries = loadJournal();
  } catch (_) {
    entries = [];
  }
  return getErrors();
}

/**
 * Append an error entry. Ring buffer: keeps the newest 100.
 * Returns a copy of the stored entry (or null if logging itself failed).
 * Never throws.
 */
export function logError(source, err, context) {
  try {
    let message = '';
    try {
      message = err && err.message !== undefined && err.message !== null
        ? String(err.message)
        : String(err);
    } catch (_) {
      message = 'unknown error';
    }
    const entry = {
      at: Date.now(),
      source: String(source || 'unknown'),
      message,
      context: context === undefined ? null : context
    };
    entries.push(entry);
    if (entries.length > ERROR_JOURNAL_MAX) {
      entries.splice(0, entries.length - ERROR_JOURNAL_MAX);
    }
    persistJournal();
    return { ...entry };
  } catch (_) {
    return null;
  }
}

/** Shallow copies of buffered entries, oldest first. Never throws. */
export function getErrors() {
  try {
    return entries.map((e) => ({ ...e }));
  } catch (_) {
    return [];
  }
}

/** Drop all entries (memory + persisted). Never throws. */
export function clearErrors() {
  try {
    entries = [];
    persistJournal();
  } catch (_) {
    try {
      entries = [];
    } catch (_) {}
  }
}

/**
 * User-initiated JSON download of the journal in the browser.
 * No-op in node (returns null). Returns true when the download was
 * triggered, false when the browser export failed. Zero network involved.
 */
export function exportJournal() {
  if (typeof document === 'undefined') return null;
  try {
    const payload = JSON.stringify(
      { exportedAt: new Date().toISOString(), count: entries.length, errors: entries },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'smriti-error-journal.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => {
      try {
        URL.revokeObjectURL(url);
      } catch (_) {}
    }, 4000);
    return true;
  } catch (_) {
    return false;
  }
}
