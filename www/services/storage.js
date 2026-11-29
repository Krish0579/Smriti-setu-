const memories = new Map();

function memoryBucket(prefix) {
  if (!memories.has(prefix)) memories.set(prefix, new Map());
  return memories.get(prefix);
}

export function createStorage(namespace = 'smriti:v4', accountId = 'guest', adapter = globalThis.localStorage) {
  const prefix = `${namespace}:${accountId}:`;
  const memory = memoryBucket(prefix);
  let persistent = !!adapter;
  const fullKey = key => `${prefix}${key}`;
  const parse = raw => { try { return JSON.parse(raw); } catch { return null; } };
  const touch = (key, envelope) => {
    envelope.atime = Date.now();
    if (persistent) { try { adapter.setItem(fullKey(key), JSON.stringify(envelope)); } catch { /* read remains valid */ } }
    memory.set(key, envelope);
  };
  const entries = () => {
    const out = [];
    if (persistent) {
      try {
        for (let i = 0; i < adapter.length; i += 1) {
          const k = adapter.key(i);
          if (k?.startsWith(prefix)) {
            const envelope = parse(adapter.getItem(k));
            if (envelope) out.push([k, envelope]);
          }
        }
      } catch { persistent = false; }
    }
    return out;
  };
  const evict = (protectKey, targetBytes = 0) => {
    let reclaimed = 0;
    for (const [k, envelope] of entries().filter(([k]) => k !== fullKey(protectKey)).sort((a,b) => (a[1].atime || 0) - (b[1].atime || 0))) {
      try { adapter.removeItem(k); } catch { /* ignored */ }
      memory.delete(k.slice(prefix.length));
      reclaimed += envelope.bytes || JSON.stringify(envelope).length * 2;
      if (reclaimed >= targetBytes) break;
    }
    return reclaimed;
  };
  const set = (key, value) => {
    const payload = JSON.stringify(value);
    const envelope = { value, atime: Date.now(), bytes: payload.length * 2 };
    memory.set(key, envelope);
    if (!persistent) return { persistent: false, evicted: false };
    try {
      adapter.setItem(fullKey(key), JSON.stringify(envelope));
      return { persistent: true, evicted: false };
    } catch (error) {
      const quota = error?.name === 'QuotaExceededError' || error?.code === 22 || error?.code === 1014;
      if (!quota) { persistent = false; return { persistent: false, evicted: false }; }
      evict(key, Math.max(envelope.bytes * 1.4, 32_768));
      try { adapter.setItem(fullKey(key), JSON.stringify(envelope)); return { persistent: true, evicted: true }; }
      catch { persistent = false; return { persistent: false, evicted: true }; }
    }
  };
  const get = (key, fallback = null) => {
    let envelope = memory.get(key);
    if (persistent) {
      try { envelope = parse(adapter.getItem(fullKey(key))) || envelope; }
      catch { persistent = false; }
    }
    if (!envelope) return fallback;
    touch(key, envelope);
    return envelope.value;
  };
  const remove = key => { memory.delete(key); if (persistent) try { adapter.removeItem(fullKey(key)); } catch { persistent = false; } };
  const clear = () => { for (const [k] of entries()) try { adapter.removeItem(k); } catch {} memory.clear(); };
  const exportAll = () => Object.fromEntries(entries().map(([k,e]) => [k.slice(prefix.length), e.value]).concat([...memory].map(([k,e]) => [k,e.value])));
  return { set, get, remove, clear, exportAll, evict, isPersistent: () => persistent, prefix };
}

export const storage = createStorage();

export const DEFAULT_ACCOUNTS = [
  { id: 'elder_001', name: 'Sushma Devi', role: 'elder', language: 'en', avatar: '👵' },
  { id: 'caregiver_001', name: 'Rakesh Sharma', role: 'caregiver', language: 'en', avatar: '👨' },
  { id: 'asha_001', name: 'Dr. Kavita Singh', role: 'asha', language: 'en', avatar: '🩺' }
];

export function listAccounts() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('smriti_accounts_list') : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (_) {}
  return DEFAULT_ACCOUNTS;
}

export function saveAccounts(accounts) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem('smriti_accounts_list', JSON.stringify(accounts));
  } catch (_) {}
}

export function getActiveAccountId() {
  try {
    return (typeof localStorage !== 'undefined' ? localStorage.getItem('smriti_active_account_id') : null) || 'elder_001';
  } catch (_) {
    return 'elder_001';
  }
}

export function getActiveAccount() {
  const accounts = listAccounts();
  const activeId = getActiveAccountId();
  return accounts.find(a => a.id === activeId) || accounts[0] || DEFAULT_ACCOUNTS[0];
}

export function switchAccount(accountId) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('smriti_active_account_id', accountId);
      const acc = listAccounts().find(a => a.id === accountId);
      if (acc) {
        localStorage.setItem('smriti_active_role', acc.role);
        localStorage.setItem('ss_role', acc.role);
      }
    }
  } catch (_) {}
}

export function addAccount({ id: requestedId, name, role = 'elder', language = 'as', avatar = '' }) {
  const accounts = listAccounts();
  const id = requestedId || 'acc_' + Date.now();
  const existing = accounts.find(account => account.id === id);
  if (existing) return existing;
  const defaultAvatars = { elder: '👵', caregiver: '👨', asha: '🩺' };
  const newAcc = {
    id,
    name: (name || 'New Profile').trim(),
    role,
    language,
    avatar: avatar || defaultAvatars[role] || '👤'
  };
  accounts.push(newAcc);
  saveAccounts(accounts);
  switchAccount(id);
  return newAcc;
}

export function deleteAccount(accountId) {
  let accounts = listAccounts();
  if (accounts.length <= 1) return false;
  accounts = accounts.filter(a => a.id !== accountId);
  saveAccounts(accounts);
  if (getActiveAccountId() === accountId) {
    switchAccount(accounts[0].id);
  }
  return true;
}


/**
 * SmritiSetu — Storage Service (storage.js)
 * -------------------------------------------------------------
 * Safe, fault-tolerant LocalStorage & memory cache manager.
 * Stores telemetry history, personal baselines, daily checklists,
 * language preferences, family memories, and privacy consent tiers.
 */
(function (global) {
  "use strict";

  var PREFIX = "smriti_";

  var DEFAULT_PROFILE = {
    patientId: "",
    displayName: "",
    age: 72,
    gender: "",
    primaryLanguage: "as-IN",
    dialect: "",
    villageOrTown: "",
    ashaWorkerName: "",
    ashaContact: "",
    primaryCaregiverName: "",
    primaryCaregiverPhone: "",
    onboardedAt: new Date().toISOString(),
    consentTier: "tier1_local" // tier1_local | tier2_caregiver | tier3_asha_phc
  };

  var DEFAULT_SETTINGS = {
    textSize: "normal", // 'normal' | 'large' | 'xlarge'
    highContrast: false,
    audioPacing: 0.85,
    autoSpeakPrompts: true,
    hapticFeedback: true,
    offlineAutoSync: true
  };

  function safeGet(key, fallback) {
    try {
      var val = localStorage.getItem(PREFIX + key);
      return val ? JSON.parse(val) : fallback;
    } catch (e) {
      console.warn("[SmritiStorage] Read failed for " + key, e);
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(val));
      return true;
    } catch (e) {
      console.error("[SmritiStorage] Write failed for " + key, e);
      return false;
    }
  }

  var SmritiStorage = {
    // 1. Patient Profile
    getProfile: function () {
      return safeGet("profile", DEFAULT_PROFILE);
    },
    saveProfile: function (profile) {
      var merged = Object.assign({}, SmritiStorage.getProfile(), profile);
      safeSet("profile", merged);
      return merged;
    },

    // 2. Active Role ('elder' | 'family' | 'asha')
    getRole: function () {
      try {
        return localStorage.getItem(PREFIX + "active_role") || "elder";
      } catch (e) {
        return "elder";
      }
    },
    setRole: function (role) {
      try {
        localStorage.setItem(PREFIX + "active_role", role);
      } catch (e) {}
    },

    // 3. Language Selection
    getLanguage: function () {
      try {
        return localStorage.getItem(PREFIX + "active_lang") || "as-IN";
      } catch (e) {
        return "as-IN";
      }
    },
    setLanguage: function (langId) {
      try {
        localStorage.setItem(PREFIX + "active_lang", langId);
      } catch (e) {}
    },

    // 4. Accessibility Settings
    getSettings: function () {
      return safeGet("settings", DEFAULT_SETTINGS);
    },
    saveSettings: function (settings) {
      var merged = Object.assign({}, SmritiStorage.getSettings(), settings);
      safeSet("settings", merged);
      return merged;
    },

    // 5. Telemetry Sessions History
    getTelemetryHistory: function () {
      return safeGet("telemetry_history", []);
    },
    appendTelemetryRecord: function (record) {
      var history = SmritiStorage.getTelemetryHistory();
      history.push(record);
      // Keep last 100 on device to conserve storage
      if (history.length > 100) {
        history = history.slice(history.length - 100);
      }
      safeSet("telemetry_history", history);
      SmritiStorage.enqueueSync(record);
      return history;
    },

    // 6. Offline Sync Queue
    getSyncQueue: function () {
      return safeGet("sync_queue", []);
    },
    enqueueSync: function (item) {
      var q = SmritiStorage.getSyncQueue();
      q.push({
        id: "sync_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5),
        payload: item,
        queuedAt: new Date().toISOString(),
        attempts: 0
      });
      safeSet("sync_queue", q);
    },
    clearSyncQueue: function () {
      safeSet("sync_queue", []);
    },
    removeFromSyncQueue: function (itemIds) {
      var idMap = {};
      (itemIds || []).forEach(function (id) { idMap[id] = true; });
      var q = SmritiStorage.getSyncQueue().filter(function (item) {
        return !idMap[item.id];
      });
      safeSet("sync_queue", q);
    },

    // 7. Personal Baseline Metrics
    getBaseline: function () {
      return safeGet("personal_baseline", {
        patientId: "",
        updatedAt: new Date().toISOString(),
        totalSessionsCount: 0,
        rolling7Day: {
          meanAccuracy: 0,
          stdAccuracy: 0,
          meanReactionTimeMs: 0,
          stdReactionTimeMs: 0,
          volatility: 0
        },
        rolling30Day: {
          meanAccuracy: 0,
          stdAccuracy: 0,
          meanReactionTimeMs: 0,
          stdReactionTimeMs: 0,
          volatility: 0
        }
      });
    },
    saveBaseline: function (baseline) {
      safeSet("personal_baseline", baseline);
    },

    // 8. Daily Reminders & Care Tasks
    getReminders: function () {
      var defaults = [
        { id: "rem_1", time: "08:00 AM", title: "Morning BP Medicine & Warm Water", completed: true, category: "medicine" },
        { id: "rem_2", time: "10:30 AM", title: "10-Min Smriti Memory Match", completed: false, category: "cognitive" },
        { id: "rem_3", time: "01:00 PM", title: "Nutritious Lunch & Rest", completed: false, category: "nutrition" },
        { id: "rem_4", time: "04:30 PM", title: "Garden Walk & Listen to Bihu Songs", completed: false, category: "recreation" },
        { id: "rem_5", time: "08:30 PM", title: "Night Medicine & Family Call", completed: false, category: "medicine" }
      ];
      return safeGet("daily_reminders", defaults);
    },
    saveReminders: function (reminders) {
      safeSet("daily_reminders", reminders);
    },
    toggleReminder: function (id) {
      var rems = SmritiStorage.getReminders();
      rems.forEach(function (r) {
        if (r.id === id) r.completed = !r.completed;
      });
      SmritiStorage.saveReminders(rems);
      return rems;
    },

    // 9. Family Memories & Album
    getFamilyMemories: function () {
      var defaultMemories = [
        {
          id: "mem_1",
          title: "Bohag Bihu at ancestral home",
          date: "April 1984",
          location: "Tezpur, Assam",
          image: "https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=800&auto=format&fit=crop&q=80",
          caption: "Holding little Pranab under the golden Kopou orchids during springtime feast.",
          recordedVoice: null
        },
        {
          id: "mem_2",
          title: "First harvest at paddy fields",
          date: "November 1992",
          location: "Brahmaputra bank",
          image: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80",
          caption: "A golden sunset over the rippling river, sharing warm tea from the brass kettle.",
          recordedVoice: null
        },
        {
          id: "mem_3",
          title: "Traditional handloom weaving",
          date: "January 2003",
          location: "Sualkuchi village",
          image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=800&auto=format&fit=crop&q=80",
          caption: "Grandmother's beloved Muga silk loom with floral red gamosa patterns.",
          recordedVoice: null
        }
      ];
      return safeGet("family_memories", defaultMemories);
    },
    saveFamilyMemories: function (memories) {
      safeSet("family_memories", memories);
    },

    // 10. Voice Messages Mailbox
    getVoiceMessages: function () {
      var defaults = [
        {
          id: "vm_1",
          from: "Pranab Barua (Son, Guwahati)",
          timestamp: "Today, 8:15 AM",
          text: "Deuta, please don't skip your morning walk. I sent fresh organic honey from Kaziranga.",
          durationSec: 18,
          read: true
        },
        {
          id: "vm_2",
          from: "Rimi Barua (Daughter-in-law)",
          timestamp: "Yesterday, 5:30 PM",
          text: "Maa, Ankur won the inter-school recitation! He wants to recite the poem to you tonight.",
          durationSec: 24,
          read: false
        }
      ];
      return safeGet("family_voice_notes", defaults);
    },
    saveVoiceMessages: function (notes) {
      safeSet("family_voice_notes", notes);
    },

    // 11. Privacy & Purge
    purgeAllData: function () {
      try {
        var keys = Object.keys(localStorage);
        keys.forEach(function (k) {
          if (k.indexOf(PREFIX) === 0) {
            localStorage.removeItem(k);
          }
        });
        return true;
      } catch (e) {
        return false;
      }
    },
    getGameLevel: function (gameId) {
      var levels = safeGet("game_levels", {});
      return levels[gameId] || 1;
    },
    setGameLevel: function (gameId, level) {
      var levels = safeGet("game_levels", {});
      levels[gameId] = Math.max(1, Math.min(5, Math.floor(Number(level) || 1)));
      safeSet("game_levels", levels);
      return levels[gameId];
    },
    listAccounts: listAccounts,
    getActiveAccount: getActiveAccount,
    getActiveAccountId: getActiveAccountId,
    switchAccount: switchAccount,
    addAccount: addAccount,
    deleteAccount: deleteAccount
  };

  global.SmritiStorage = SmritiStorage;
})(typeof window !== "undefined" ? window : globalThis);
