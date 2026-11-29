// SmritiSetu Real Activity State Engine & Dynamic Calculations
// Zero fabricated data: every completion, duration, and score comes from recorded events.

export const ACTIVITY_STATUS = Object.freeze({
  NOT_STARTED: 'NOT_STARTED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  SKIPPED: 'SKIPPED'
});

const STORAGE_KEY_PREFIX = 'smriti_activity_events_';
const inMemoryStore = new Map();

function getStorage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return {
    getItem(key) {
      return inMemoryStore.get(key) || null;
    },
    setItem(key, value) {
      inMemoryStore.set(key, String(value));
    },
    removeItem(key) {
      inMemoryStore.delete(key);
    }
  };
}

export function getAllActivityEvents(patientId = 'default') {
  try {
    const raw = getStorage().getItem(STORAGE_KEY_PREFIX + patientId);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to read activity events:', err);
    return [];
  }
}

function saveActivityEvents(patientId, events) {
  try {
    getStorage().setItem(STORAGE_KEY_PREFIX + patientId, JSON.stringify(events));
  } catch (err) {
    console.error('Failed to save activity events:', err);
  }
}

export function clearActivityEvents(patientId = 'default') {
  try {
    getStorage().removeItem(STORAGE_KEY_PREFIX + patientId);
  } catch (err) {
    console.error('Failed to clear activity events:', err);
  }
}

export function startActivity({ patientId = 'default', activityType = 'activity', title = '', metadata = {} }) {
  const events = getAllActivityEvents(patientId);
  const event = {
    id: 'act_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    patientId,
    activityType,
    title,
    metadata,
    startTime: new Date().toISOString(),
    completionTime: null,
    durationSec: 0,
    status: ACTIVITY_STATUS.IN_PROGRESS,
    score: null,
    attempts: 1,
    sessionId: 'sess_' + Date.now()
  };
  events.push(event);
  saveActivityEvents(patientId, events);
  return event;
}

export function completeActivity(eventIdOrOptions, result = {}) {
  if (typeof eventIdOrOptions === 'object' && eventIdOrOptions !== null) {
    const opts = eventIdOrOptions;
    const ev = startActivity({
      patientId: opts.patientId || 'default',
      activityType: opts.activityType || 'activity',
      title: opts.title || '',
      metadata: opts.metadata || {}
    });
    return completeActivity(ev.id, {
      patientId: opts.patientId || 'default',
      durationSec: opts.durationSec,
      score: opts.score,
      metadata: opts.metadata
    });
  }
  const eventId = eventIdOrOptions;
  // Locate event across stored profiles if needed, or by patientId
  // Search in localStorage keys
  let targetPatientId = result.patientId || null;

  if (!targetPatientId) {
    // If not given, search memory or storage keys
    if (typeof window !== 'undefined' && window.localStorage) {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(STORAGE_KEY_PREFIX)) {
          const events = JSON.parse(localStorage.getItem(k) || '[]');
          const idx = events.findIndex(e => e.id === eventId);
          if (idx !== -1) {
            targetPatientId = k.replace(STORAGE_KEY_PREFIX, '');
            break;
          }
        }
      }
    } else {
      for (const [k, v] of inMemoryStore.entries()) {
        if (k.startsWith(STORAGE_KEY_PREFIX)) {
          const events = JSON.parse(v || '[]');
          const idx = events.findIndex(e => e.id === eventId);
          if (idx !== -1) {
            targetPatientId = k.replace(STORAGE_KEY_PREFIX, '');
            break;
          }
        }
      }
    }
  }

  targetPatientId = targetPatientId || 'default';
  const events = getAllActivityEvents(targetPatientId);
  const idx = events.findIndex(e => e.id === eventId);
  if (idx === -1) return null;

  const ev = events[idx];
  ev.status = ACTIVITY_STATUS.COMPLETED;
  ev.completionTime = new Date().toISOString();
  ev.durationSec = Number(result.durationSec) || Math.max(1, Math.round((new Date(ev.completionTime) - new Date(ev.startTime)) / 1000));
  if (result.score !== undefined && result.score !== null) {
    ev.score = Number(result.score);
  }
  if (result.metadata) {
    ev.metadata = { ...ev.metadata, ...result.metadata };
  }
  events[idx] = ev;
  saveActivityEvents(targetPatientId, events);
  return ev;
}

export function skipActivity(eventId, patientId = null) {
  let targetPatientId = patientId;
  if (!targetPatientId) {
    if (typeof window !== 'undefined' && window.localStorage) {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(STORAGE_KEY_PREFIX)) {
          const events = JSON.parse(localStorage.getItem(k) || '[]');
          if (events.some(e => e.id === eventId)) {
            targetPatientId = k.replace(STORAGE_KEY_PREFIX, '');
            break;
          }
        }
      }
    } else {
      for (const [k, v] of inMemoryStore.entries()) {
        if (k.startsWith(STORAGE_KEY_PREFIX)) {
          const events = JSON.parse(v || '[]');
          if (events.some(e => e.id === eventId)) {
            targetPatientId = k.replace(STORAGE_KEY_PREFIX, '');
            break;
          }
        }
      }
    }
  }
  targetPatientId = targetPatientId || 'default';
  const events = getAllActivityEvents(targetPatientId);
  const idx = events.findIndex(e => e.id === eventId);
  if (idx === -1) return null;

  events[idx].status = ACTIVITY_STATUS.SKIPPED;
  events[idx].completionTime = new Date().toISOString();
  saveActivityEvents(targetPatientId, events);
  return events[idx];
}

export function getDailySummary(patientId = 'default', dateStr = null) {
  const targetDate = dateStr || new Date().toISOString().split('T')[0];
  const events = getAllActivityEvents(patientId).filter(e => {
    const d = (e.startTime || '').split('T')[0];
    return d === targetDate;
  });

  if (!events || events.length === 0) {
    return {
      hasData: false,
      date: targetDate,
      planned: 0,
      completed: 0,
      inProgress: 0,
      skipped: 0,
      completionRate: 0,
      totalEngagementMin: 0,
      gamesCompleted: 0,
      storiesViewed: 0,
      companionSessions: 0,
      avgGameAccuracy: 0,
      message: 'No activities completed yet today.'
    };
  }

  const planned = events.length;
  const completedEvents = events.filter(e => e.status === ACTIVITY_STATUS.COMPLETED);
  const completed = completedEvents.length;
  const inProgress = events.filter(e => e.status === ACTIVITY_STATUS.IN_PROGRESS).length;
  const skipped = events.filter(e => e.status === ACTIVITY_STATUS.SKIPPED).length;

  const completionRate = planned > 0 ? Math.round((completed / planned) * 100) : 0;
  const totalDurationSec = completedEvents.reduce((sum, e) => sum + (e.durationSec || 0), 0);
  const totalEngagementMin = Math.round(totalDurationSec / 60);

  const gameEvents = completedEvents.filter(e => e.activityType === 'game');
  const gamesCompleted = gameEvents.length;

  let totalAccuracy = 0;
  let accuracyCount = 0;
  for (const g of gameEvents) {
    if (typeof g.score === 'number' && !isNaN(g.score)) {
      totalAccuracy += g.score;
      accuracyCount++;
    }
  }
  const avgGameAccuracy = accuracyCount > 0 ? Math.round(totalAccuracy / accuracyCount) : 0;

  const storiesViewed = completedEvents.filter(e => e.activityType === 'story').length;
  const companionSessions = completedEvents.filter(e => e.activityType === 'companion').length;

  return {
    hasData: completed > 0 || inProgress > 0 || skipped > 0,
    date: targetDate,
    planned,
    completed,
    inProgress,
    skipped,
    completionRate,
    totalEngagementMin,
    gamesCompleted,
    storiesViewed,
    companionSessions,
    avgGameAccuracy,
    message: completed === 0 ? 'No activities completed yet today.' : null
  };
}

const CHART_LOCALE = { en: 'en-IN', as: 'as-IN', bn: 'bn-IN', hi: 'hi-IN', pa: 'pa-IN', ur: 'ur-PK', ne: 'ne-NP' };

export function getLongitudinalData(patientId = 'default', days = 7, metric = 'engagement', lang = 'en') {
  const events = getAllActivityEvents(patientId);
  const result = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayEvents = events.filter(e => (e.startTime || '').split('T')[0] === dateStr);
    const completed = dayEvents.filter(e => e.status === ACTIVITY_STATUS.COMPLETED);

    let value = 0;
    if (metric === 'engagement') {
      const sec = completed.reduce((sum, e) => sum + (e.durationSec || 0), 0);
      value = Math.round(sec / 60);
    } else if (metric === 'completion') {
      value = dayEvents.length > 0 ? Math.round((completed.length / dayEvents.length) * 100) : 0;
    } else if (metric === 'games') {
      const g = completed.filter(e => e.activityType === 'game');
      const withScore = g.filter(e => typeof e.score === 'number');
      value = withScore.length > 0 ? Math.round(withScore.reduce((s, e) => s + e.score, 0) / withScore.length) : 0;
    } else if (metric === 'stories') {
      value = completed.filter(e => e.activityType === 'story').length;
    }

    let label = dateStr;
    try {
      const short = String(lang || 'en').toLowerCase().split('-')[0];
      label = d.toLocaleDateString(CHART_LOCALE[short] || 'en-IN', { weekday: 'short', day: 'numeric' });
    } catch (_) {}
    result.push({ date: dateStr, label, value });
  }

  return result;
}

export function generateFactualSummary(patientId = 'default', days = 7, lang = 'en') {
  const short = String(lang || 'en').toLowerCase().split('-')[0];
  const data = getLongitudinalData(patientId, days, 'engagement', short);
  const values = data.map(d => d.value);
  const totalEngage = values.reduce((a, b) => a + b, 0);

  const T = {
    en: {
      empty: 'No activity recorded yet across this period. Daily engagement data will update automatically as sessions occur.',
      steady: 'remained steady', up: 'increased', varied: 'varied',
      tpl: (trend, days, avg, active) => `Engagement has ${trend} across the selected ${days}-day window, averaging ${avg} minutes per day with ${active} active day(s).`
    },
    as: {
      empty: 'এই সময়ছোৱাত এতিয়ালৈকে কোনো কাৰ্যকলাপ ৰেকৰ্ড হোৱা নাই। খেল আৰম্ভ হ’লে দৈনিক তথ্য নিজে নিজে আহিব।',
      steady: 'স্থিৰ হৈ আছে', up: 'বাঢ়িছে', varied: 'সলনি হৈছে',
      tpl: (trend, days, avg, active) => `বিগত ${days} দিনত অংশগ্ৰহণ ${trend}, গড়ে দিনে ${avg} মিনিট, ${active} দিন সক্ৰিয়।`
    },
    bn: {
      empty: 'এই সময়ে এখনও কোনো কার্যকলাপ রেকর্ড হয়নি। খেলা শুরু হলে দৈনিক তথ্য নিজে নিজে আসবে।',
      steady: 'স্থির রয়েছে', up: 'বেড়েছে', varied: 'বদলেছে',
      tpl: (trend, days, avg, active) => `গত ${days} দিনে অংশগ্রহণ ${trend}, গড়ে দিনে ${avg} মিনিট, ${active} দিন সক্রিয়।`
    },
    hi: {
      empty: 'इस अवधि में अभी तक कोई गतिविधि दर्ज नहीं हुई। खेल शुरू होते ही दैनिक डेटा स्वतः आएगा।',
      steady: 'स्थिर रही', up: 'बढ़ी', varied: 'बदली',
      tpl: (trend, days, avg, active) => `पिछले ${days} दिनों में जुड़ाव ${trend}, औसत रोज़ ${avg} मिनट, ${active} दिन सक्रिय।`
    },
    pa: {
      empty: 'ਇਸ ਸਮੇਂ ਦੌਰਾਨ ਅਜੇ ਤੱਕ ਕੋਈ ਗਤੀਵਿਧੀ ਦਰਜ ਨਹੀਂ ਹੋਈ। ਖੇਡ ਸ਼ੁਰੂ ਹੁੰਦੇ ਹੀ ਰੋਜ਼ਾਨਾ ਡਾਟਾ ਆਪਣੇ ਆਪ ਆਵੇਗਾ।',
      steady: 'ਸਥਿਰ ਰਹੀ', up: 'ਵਧੀ', varied: 'ਬਦਲੀ',
      tpl: (trend, days, avg, active) => `ਪਿਛਲੇ ${days} ਦਿਨਾਂ ਵਿੱਚ ਜੁੜਾਅ ${trend}, ਔਸਤ ਰੋਜ਼ ${avg} ਮਿੰਟ, ${active} ਦਿਨ ਸਰਗਰਮ।`
    },
    ur: {
      empty: 'اس مدت میں ابھی تک کوئی سرگرمی درج نہیں ہوئی۔ کھیل شروع ہوتے ہی روزانہ ڈیٹا خود آئے گا۔',
      steady: 'مستحکم رہی', up: 'بڑھی', varied: 'بدلی',
      tpl: (trend, days, avg, active) => `پچھلے ${days} دنوں میں شمولیت ${trend}، اوسط روز ${avg} منٹ، ${active} دن فعال۔`
    },
    ne: {
      empty: 'यो अवधिमा अहिलेसम्म कुनै क्रियाकलाप रेकर्ड भएको छैन। खेल सुरु हुनासाथ दैनिक डाटा आफैं आउनेछ।',
      steady: 'स्थिर रह्यो', up: 'बढ्यो', varied: 'बदलियो',
      tpl: (trend, days, avg, active) => `पछिल्ला ${days} दिनमा सहभागिता ${trend}, औसत दैनिक ${avg} मिनेट, ${active} दिन सक्रिय।`
    }
  };
  const t = T[short] || T.en;

  if (totalEngage === 0) return t.empty;

  const activeDays = values.filter(v => v > 0).length;
  const avg = Math.round(totalEngage / days);
  const firstHalf = values.slice(0, Math.floor(days / 2));
  const secondHalf = values.slice(Math.floor(days / 2));
  const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / (firstHalf.length || 1);
  const avgSecond = secondHalf.reduce((a, b) => a + b, 0) / (secondHalf.length || 1);

  let trend = t.steady;
  if (avgSecond > avgFirst + 2) trend = t.up;
  else if (avgFirst > avgSecond + 2) trend = t.varied;
  return t.tpl(trend, days, avg, activeDays);
}

export const generateTrendSummary = generateFactualSummary;
