/**
 * Shared local care record store.
 *
 * SmritiSetu runs offline first, so the patient app and Care Portal read the
 * same small, versioned record. This is deliberately separate from UI state:
 * every task, memory, activity and supportive alert has a persisted source.
 */

const RECORD_KEY = 'careRecords';

const now = () => new Date().toISOString();
const id = prefix => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

export const createStarterRecords = () => ({
  version: 1,
  patients: [{
    id: 'elder_001',
    name: 'Sushma Devi',
    preferredName: 'Grandma',
    language: 'en',
    caregiverId: 'caregiver_001',
    caregiverName: 'Rakesh Sharma',
    createdAt: now(),
    status: 'active',
    preferences: { sound: true, textSize: 'normal', notes: 'Prefers calm, short instructions.' }
  }],
  tasks: [
    { id: 'task_water', patientId: 'elder_001', title: 'Drink a glass of water', detail: 'A gentle pause for a sip of water.', due: '09:00', repeat: 'daily', status: 'open', createdAt: now() },
    { id: 'task_medicine', patientId: 'elder_001', title: 'Morning medicine', detail: 'Take only as your family or clinician has arranged.', due: '09:30', repeat: 'daily', status: 'open', createdAt: now() },
    { id: 'task_call', patientId: 'elder_001', title: 'Call Pranab', detail: 'A familiar voice can make the afternoon brighter.', due: '17:00', repeat: 'daily', status: 'open', createdAt: now() }
  ],
  memories: [
    { id: 'memory_home', patientId: 'elder_001', title: 'Childhood Home in Tezpur', person: 'Parents & Grandparents', relationship: 'Family home', place: 'Tezpur veranda', period: '1962', story: 'The cool veranda where we sat together on woven shitolpati mats in gentle morning light.', image: 'assets/shitolpati.jpg', category: 'Family memories', published: true, createdAt: now() },
    { id: 'memory_tea', patientId: 'elder_001', title: 'Morning Red Tea Ritual', person: 'Our family', relationship: 'Home ritual', place: 'Home veranda', period: 'Every morning', story: 'Warm cup of ginger red tea brewed fresh at sunrise beside dewy garden leaves.', image: 'assets/tea-cup.jpg', category: 'Everyday moments', published: true, createdAt: now() },
    { id: 'memory_japi', patientId: 'elder_001', title: 'The Japi by the River', person: 'Family', relationship: 'Celebration', place: 'Brahmaputra bank', period: 'Bohag', story: 'Our handwoven Japi resting gently on the boat as golden evening sunbeams glowed over the river.', image: 'assets/japi.jpg', category: 'Celebrations', published: true, createdAt: now() },
    { id: 'memory_xorai', patientId: 'elder_001', title: 'Serving on the Xorai', person: 'Grandmother', relationship: 'Family tradition', place: 'Courtyard', period: 'Festivals', story: 'A gleaming brass Xorai adorned with fresh betel leaves and jasmine blossoms offered in warmth and grace.', image: 'assets/xorai.jpg', category: 'Festivals', published: true, createdAt: now() },
    { id: 'memory_gamosa', patientId: 'elder_001', title: 'The Handwoven Gamosa', person: 'Aunt', relationship: 'Handwoven gift', place: 'Home loom', period: 'Weaving season', story: 'Soft white cotton woven on the family loom with crimson phool patterns, crafted with care and love.', image: 'assets/gamosa.jpg', category: 'Handcrafts', published: true, createdAt: now() },
    { id: 'memory_dhol', patientId: 'elder_001', title: 'Bihu Dhol & Orchids', person: 'Uncle', relationship: 'Festival drummer', place: 'Village courtyard', period: 'Spring', story: 'The joyful beat of the wooden Bihu dhol beside fragrant purple Kopou orchids in golden spring light.', image: 'assets/dhol.jpg', category: 'Music & dance', published: true, createdAt: now() }
  ],
  activities: [],
  alerts: [],
  notes: []
});

function isToday(isoStr) {
  if (!isoStr) return false;
  try {
    const d = new Date(isoStr);
    const today = new Date();
    return d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate();
  } catch (_) {
    return false;
  }
}

function normalise(records) {
  // First run only: seed a gentle starter set so the very first open is not empty.
  if (!records || typeof records !== 'object') return createStarterRecords();
  
  // Daily routine reset: daily tasks not completed today should be open
  const rawTasks = Array.isArray(records.tasks) ? records.tasks : [];
  const tasks = rawTasks.map(t => {
    if (t.repeat === 'daily' && t.status === 'done' && !isToday(t.completedAt)) {
      return { ...t, status: 'open', completedAt: null };
    }
    return t;
  });

  // Filter out stale mock/test activities from prior days (like 17 Sep)
  const rawActivities = Array.isArray(records.activities) ? records.activities : [];
  const activities = rawActivities.filter(a => isToday(a.at));

  return {
    version: 1,
    patients: Array.isArray(records.patients) ? records.patients : [],
    tasks,
    memories: Array.isArray(records.memories) ? records.memories : [],
    activities,
    alerts: Array.isArray(records.alerts) ? records.alerts : [],
    notes: Array.isArray(records.notes) ? records.notes : []
  };
}

export function loadCareRecords(store) {
  const norm = normalise(store.get(RECORD_KEY, null));
  store.set(RECORD_KEY, norm);
  return norm;
}

export function saveCareRecords(store, records) {
  const value = normalise(records);
  store.set(RECORD_KEY, value);
  return value;
}

export function localizeTask(task, lang = 'en') {
  if (!task || typeof task !== 'object') return task;
  const short = String(lang || 'en').trim().toLowerCase().split('-')[0];
  const pickT = (m) => (m && m[short] !== undefined ? m[short] : m.en);
  const STARTERS = {
    task_water: {
      title: { en: 'Drink a glass of water', as: 'এগিলাচ পানী খাওক', bn: 'এক গ্লাস জল খান', hi: 'एक गिलास पानी पिएँ', pa: 'ਇੱਕ ਗਿਲਾਸ ਪਾਣੀ ਪੀਓ', ur: 'ایک گلاس پانی پئیں', ne: 'एक गिलास पानी पिउनुहोस्' },
      detail: { en: 'A gentle pause for a sip of water.', as: 'পানী খোৱাৰ বাবে অলপ বিৰতি।', bn: 'জল খাওয়ার জন্য একটু বিরতি।', hi: 'पानी पीने के लिए थोड़ा विराम।', pa: 'ਪਾਣੀ ਪੀਣ ਲਈ ਥੋੜ੍ਹਾ ਰੁਕੋ।', ur: 'پانی پینے کے لیے تھوڑا توقف۔', ne: 'पानी पिउनका लागि एकछिन विश्राम।' }
    },
    task_medicine: {
      title: { en: 'Morning medicine', as: 'পুৱাৰ দৰব', bn: 'সকালের ওষুধ', hi: 'सुबह की दवा', pa: 'ਸਵੇਰ ਦੀ ਦਵਾਈ', ur: 'صبح کی دوا', ne: 'बिहानको औषधि' },
      detail: { en: 'Take only as your family or clinician has arranged.', as: 'চিকিৎসক বা পৰিয়ালৰ নিৰ্দেশ মতেই লওক।', bn: 'পরিবার বা চিকিৎসকের পরামর্শ অনুযায়ী নিন।', hi: 'परिवार या चिकित्सक के बताए अनुसार ही लें।', pa: 'ਪਰਿਵਾਰ ਜਾਂ ਡਾਕਟਰ ਦੀ ਸਲਾਹ ਅਨੁਸਾਰ ਲਓ।', ur: 'خاندان یا معالج کی ہدایت کے مطابق لیں۔', ne: 'परिवार वा चिकित्सकको सल्लाह अनुसार लिनुहोस्।' }
    },
    task_call: {
      title: { en: 'Call family', as: 'পৰিয়ালক ফোন কৰক', bn: 'পরিবারকে ফোন করুন', hi: 'परिवार को कॉल करें', pa: 'ਪਰਿਵਾਰ ਨੂੰ ਕਾਲ ਕਰੋ', ur: 'خاندان کو کال کریں', ne: 'परिवारलाई फोन गर्नुहोस्' },
      detail: { en: 'A familiar voice can make the afternoon brighter.', as: 'আপোনজনৰ মাতে বিয়লিটো উজ্জ্বল কৰি তোলে।', bn: 'প্রিয়জনের কণ্ঠ বিকেলটা সুন্দর করে তোলে।', hi: 'अपनों की आवाज़ दोपहर को खुशनुमा बना देती है।', pa: 'ਅਜ਼ੀਜ਼ਾਂ ਦੀ ਆਵਾਜ਼ ਦੁਪਹਿਰ ਨੂੰ ਖੁਸ਼ਨੁਮਾ ਬਣਾਉਂਦੀ ਹੈ।', ur: 'پیاروں کی آواز دوپہر کو روشن کر دیتی ہے۔', ne: 'आफन्तको आवाजले दिउँसो रमाइलो बनाउँछ।' }
    }
  };
  const spec = STARTERS[task.id];
  if (!spec) return task;
  return { ...task, title: pickT(spec.title), detail: pickT(spec.detail) };
}

export function patientFor(records, patientId) {
  if (!records || !Array.isArray(records.patients) || records.patients.length === 0) return null;
  if (patientId) {
    return records.patients.find(patient => patient.id === patientId) || null;
  }
  return records.patients[0] || null;
}

export function tasksFor(records, patientId) {
  const patient = patientFor(records, patientId);
  const pid = patient ? patient.id : (patientId || 'elder_001');
  return records.tasks.filter(task => task.patientId === pid);
}

export function memoriesFor(records, patientId) {
  const patient = patientFor(records, patientId);
  const pid = patient ? patient.id : (patientId || 'elder_001');
  return records.memories.filter(memory => memory.patientId === pid && memory.published !== false);
}

export function recordActivity(records, event) {
  return {
    ...records,
    activities: [{ id: id('activity'), at: now(), ...event }, ...records.activities].slice(0, 150)
  };
}

export function completeTask(records, taskId, completed = true) {
  const task = records.tasks.find(item => item.id === taskId);
  if (!task) return records;
  const status = completed ? 'done' : 'open';
  const next = {
    ...records,
    tasks: records.tasks.map(item => item.id === taskId ? { ...item, status, completedAt: completed ? now() : null } : item)
  };
  return recordActivity(next, { patientId: task.patientId, type: completed ? 'task_completed' : 'task_reopened', label: task.title });
}

export function addTask(records, values) {
  const patient = patientFor(records, values.patientId);
  const patientId = patient ? patient.id : (records.patients?.[0]?.id || 'elder_001');
  const task = {
    id: id('task'),
    patientId,
    title: values.title.trim(),
    detail: values.detail?.trim() || 'A gentle part of today’s routine.',
    due: values.due || '',
    repeat: values.repeat || 'daily',
    status: 'open',
    createdAt: now()
  };
  return recordActivity({ ...records, tasks: [...records.tasks, task] }, { patientId, type: 'task_created', label: task.title });
}

export function addMemory(records, values) {
  const patient = patientFor(records, values.patientId);
  const patientId = patient ? patient.id : (records.patients?.[0]?.id || 'elder_001');
  const memory = {
    id: id('memory'),
    patientId,
    title: values.title.trim(),
    person: values.person?.trim() || 'Family',
    relationship: values.relationship?.trim() || '',
    place: values.place?.trim() || '',
    period: values.period?.trim() || '',
    story: values.story?.trim() || '',
    image: values.image?.trim() || 'assets/shitolpati.jpg',
    category: values.category?.trim() || 'Family memories',
    published: true,
    createdAt: now()
  };
  return recordActivity({ ...records, memories: [...records.memories, memory] }, { patientId: memory.patientId, type: 'memory_published', label: memory.title });
}

export function addPatient(records, values) {
  const targetId = values.id || id('patient');
  const existingIndex = (records.patients || []).findIndex(p => p.id === targetId);
  const patient = {
    id: targetId,
    name: values.name.trim(),
    preferredName: values.preferredName?.trim() || values.name.trim().split(' ')[0],
    language: values.language || 'en',
    caregiverId: values.caregiverId || '',
    caregiverName: values.caregiverName?.trim() || 'Not assigned',
    createdAt: existingIndex >= 0 ? records.patients[existingIndex].createdAt : now(),
    status: 'active',
    preferences: { sound: true, textSize: 'normal', notes: values.notes?.trim() || '' }
  };
  const patients = existingIndex >= 0
    ? records.patients.map((p, idx) => idx === existingIndex ? patient : p)
    : [...(records.patients || []), patient];
  return { ...records, patients };
}

export function buildSupportInsight(records, patientId, lang = 'en') {
  const short = String(lang || 'en').toLowerCase().split('-')[0];
  const T = {
    en: {
      start: ['A gentle start', 'No routine items have been added yet. A caregiver can add one familiar activity when ready.'],
      complete: ['Today’s routine is complete', 'All of today’s listed routine items have been acknowledged. This is a support update, not a clinical assessment.'],
      quiet: ['No activity recorded yet today', 'A familiar memory or a short check-in may be a gentle next step.'],
      progress: (d, t) => [`${d} of ${t} routine items acknowledged`, 'The remaining items are still available. There is no penalty for taking things slowly.']
    },
    as: {
      start: ['এটি মৃদু আৰম্ভণি', 'এতিয়ালৈকে কোনো নিয়ম যোগ কৰা হোৱা নাই। সাজু হ’লে যত্নকৰ্তাই চিনাকি কাম এটা যোগ কৰিব পাৰে।'],
      complete: ['আজিৰ নিয়ম সম্পূৰ্ণ', 'আজিৰ তালিকাৰ সকলো নিয়ম স্বীকৃত হৈছে। এয়া সহায়ক বাৰ্তা, চিকিৎসা মূল্যায়ন নহয়।'],
      quiet: ['আজি এতিয়ালৈকে কোনো কাৰ্যকলাপ ৰেকৰ্ড হোৱা নাই', 'চিনাকি স্মৃতি এখন বা চুটি খবৰ এটা পৰৱৰ্তী মৃদু পদক্ষেপ হ’ব পাৰে।'],
      progress: (d, t) => [`${d} / ${t} টা নিয়ম স্বীকৃত`, 'বাকীখিনি এতিয়াও উপলব্ধ। লাহে লাহে কৰাত কোনো ক্ষতি নাই।']
    },
    bn: {
      start: ['একটি মৃদু শুরু', 'এখনও কোনো রুটিন যোগ করা হয়নি। প্রস্তুত হলে সেবাদানকারী একটি চেনা কাজ যোগ করতে পারেন।'],
      complete: ['আজকের রুটিন সম্পূর্ণ', 'আজকের তালিকার সব রুটিন স্বীকৃত হয়েছে। এটি সহায়ক বার্তা, চিকিৎসা মূল্যায়ন নয়।'],
      quiet: ['আজ এখনও কোনো কার্যকলাপ রেকর্ড হয়নি', 'একটি চেনা স্মৃতি বা ছোট খোঁজ পরবর্তী মৃদু পদক্ষেপ হতে পারে।'],
      progress: (d, t) => [`${d} / ${t}টি রুটিন স্বীকৃত`, 'বাকিগুলো এখনও রয়েছে। ধীরে করায় কোনো ক্ষতি নেই।']
    },
    hi: {
      start: ['एक मृदु शुरुआत', 'अभी तक कोई दिनचर्या नहीं जोड़ी गई। तैयार होने पर देखभालकर्ता कोई जाना-पहचाना काम जोड़ सकता है।'],
      complete: ['आज की दिनचर्या पूर्ण', 'आज की सूची की सभी दिनचर्या स्वीकृत हो गई। यह सहायक संदेश है, चिकित्सा मूल्यांकन नहीं।'],
      quiet: ['आज अभी तक कोई गतिविधि दर्ज नहीं', 'कोई जानी-पहचानी याद या छोटी खोज अगला मृदु कदम हो सकता है।'],
      progress: (d, t) => [`${d} / ${t} दिनचर्या स्वीकृत`, 'शेष अभी भी उपलब्ध हैं। धीरे करने में कोई हर्ज नहीं।']
    },
    pa: {
      start: ['ਇੱਕ ਕੋਮਲ ਸ਼ੁਰੂਆਤ', 'ਅਜੇ ਤੱਕ ਕੋਈ ਰੁਟੀਨ ਸ਼ਾਮਲ ਨਹੀਂ ਕੀਤਾ ਗਿਆ। ਤਿਆਰ ਹੋਣ ਤੇ ਦੇਖਭਾਲਕਰਤਾ ਕੋਈ ਜਾਣਿਆ ਕੰਮ ਸ਼ਾਮਲ ਕਰ ਸਕਦਾ ਹੈ।'],
      complete: ['ਅੱਜ ਦੀ ਰੁਟੀਨ ਪੂਰੀ', 'ਅੱਜ ਦੀ ਸੂਚੀ ਦੀਆਂ ਸਾਰੀਆਂ ਰੁਟੀਨਾਂ ਸਵੀਕਾਰ ਹੋ ਗਈਆਂ। ਇਹ ਸਹਾਇਕ ਸੁਨੇਹਾ ਹੈ, ਡਾਕਟਰੀ ਮੁਲਾਂਕਣ ਨਹੀਂ।'],
      quiet: ['ਅੱਜ ਅਜੇ ਤੱਕ ਕੋਈ ਗਤੀਵਿਧੀ ਦਰਜ ਨਹੀਂ', 'ਕੋਈ ਜਾਣੀ ਯਾਦ ਜਾਂ ਛੋਟੀ ਖੋਜ ਅਗਲਾ ਕੋਮਲ ਕਦਮ ਹੋ ਸਕਦਾ ਹੈ।'],
      progress: (d, t) => [`${d} / ${t} ਰੁਟੀਨਾਂ ਸਵੀਕਾਰ`, 'ਬਾਕੀ ਅਜੇ ਵੀ ਉਪਲਬਧ ਹਨ। ਹੌਲੀ ਕਰਨ ਵਿੱਚ ਕੋਈ ਨੁਕਸਾਨ ਨਹੀਂ।']
    },
    ur: {
      start: ['ایک نرم آغاز', 'ابھی تک کوئی معمول شامل نہیں کیا گیا۔ تیار ہونے پر نگہداشت کار کوئی جانا پہچانا کام شامل کر سکتا ہے۔'],
      complete: ['آج کا معمول مکمل', 'آج کی فہرست کے تمام معمولات تسلیم ہو گئے۔ یہ امدادی پیغام ہے، طبی جائزہ نہیں۔'],
      quiet: ['آج ابھی تک کوئی سرگرمی درج نہیں', 'کوئی جانی پہچانی یاد یا مختصر خبر اگلا نرم قدم ہو سکتا ہے۔'],
      progress: (d, t) => [`${d} / ${t} معمولات تسلیم شدہ`, 'باقی اب بھی دستیاب ہیں۔ آہستہ کرنے میں کوئی حرج نہیں۔']
    },
    ne: {
      start: ['एउटा कोमल सुरुवात', 'अहिलेसम्म कुनै दिनचर्या थपिएको छैन। तयार भएपछि हेरचाहकर्ताले चिनेको काम थप्न सक्नुहुन्छ।'],
      complete: ['आजको दिनचर्या पूरा', 'आजको सूचीका सबै दिनचर्या स्वीकृत भए। यो सहयोगी सन्देश हो, चिकित्सा मूल्याङ्कन होइन।'],
      quiet: ['आज अहिलेसम्म कुनै क्रियाकलाप रेकर्ड भएन', 'चिनेको सम्झना वा छोटो खबर अर्को कोमल पाइला हुन सक्छ।'],
      progress: (d, t) => [`${d} / ${t} दिनचर्या स्वीकृत`, 'बाँकी अझै उपलब्ध छन्। बिस्तारै गर्दा कुनै हानि छैन।']
    }
  };
  const t = T[short] || T.en;
  const tasks = tasksFor(records, patientId);
  const done = tasks.filter(task => task.status === 'done').length;
  const recent = records.activities.filter(activity => activity.patientId === patientId).slice(0, 8);
  if (!tasks.length) { const [title, body] = t.start; return { tone: 'quiet', title, body }; }
  if (done === tasks.length) { const [title, body] = t.complete; return { tone: 'steady', title, body }; }
  if (recent.length === 0) { const [title, body] = t.quiet; return { tone: 'quiet', title, body }; }
  const [title, body] = t.progress(done, tasks.length);
  return { tone: 'steady', title, body };
}
