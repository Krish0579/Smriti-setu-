/**
 * Care Multi-Patient roster overview (upgrade #10).
 *
 * Pure render module — no side effects, no new action names.
 * Patient switching reuses the existing `data-action="select-patient"`
 * + `data-patient-id="..."` convention handled by the app shell.
 *
 * Data sources:
 *   - active/open routine counts via `tasksFor` from care-records.js
 *   - adherence %, last-activity date and alert counts via
 *     `getMultiPatientOverview` from care-records-enhanced.js
 *     (falls back to locally computed values when the overview
 *     entry is unavailable, e.g. minimal state shapes in tests)
 *
 * INTEGRATOR WIRING (suggested — do not apply here):
 *   app.js: import { renderMultiPatient } from './components/care-multi-patient.js';
 *   app.js renderRoute(): add BEFORE the generic `care` line, e.g.
 *     if (state.route === 'care-multi') return renderMultiPatient(state);
 *   Suggested order in renderRoute: home → games → progress → companion
 *     → care-multi (new) → care → settings → ASHA clinical routes.
 */

import { tasksFor } from '../services/care-records.js';
import { getMultiPatientOverview } from '../services/care-records-enhanced.js';
import { normLang, pick } from '../services/language.js';

const escape = value => String(value ?? '').replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]);

function safeRecords(state) {
  const raw = (state && state.careRecords) || {};
  return {
    patients: Array.isArray(raw.patients) ? raw.patients : [],
    tasks: Array.isArray(raw.tasks) ? raw.tasks : [],
    memories: Array.isArray(raw.memories) ? raw.memories : [],
    activities: Array.isArray(raw.activities) ? raw.activities : [],
    alerts: Array.isArray(raw.alerts) ? raw.alerts : [],
    notes: Array.isArray(raw.notes) ? raw.notes : []
  };
}

function overviewById(records) {
  try {
    const list = getMultiPatientOverview(records);
    const map = {};
    if (Array.isArray(list)) {
      for (const entry of list) {
        if (entry && entry.patient && entry.patient.id) map[entry.patient.id] = entry;
      }
    }
    return map;
  } catch (_) {
    return {};
  }
}

function lastActivityFor(records, patientId, overviewEntry) {
  const fromOverview = overviewEntry && overviewEntry.stats && overviewEntry.stats.lastActivityDate;
  const candidates = Array.isArray(records.activities)
    ? records.activities.filter(a => a && a.patientId === patientId && a.at)
    : [];
  const at = fromOverview || (candidates[0] && candidates[0].at) || '';
  if (!at) return '';
  try {
    const d = new Date(at);
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(d);
  } catch (_) {
    return '';
  }
}

export function renderMultiPatient(state) {
  const s = state || {};
  const lang = normLang((s.preferences && s.preferences.language) || 'en');
  const pk = m => pick(lang, m);
  const records = safeRecords(s);
  const patients = records.patients;
  const selectedId = s.selectedPatientId || (patients[0] && patients[0].id) || '';
  const overview = overviewById(records);

  const STR = {
    eyebrow: { en: 'Caregiver · Roster', as: 'যত্নকৰ্তা · তালিকা', bn: 'সেবাদানকারী · তালিকা', hi: 'देखभालकर्ता · सूची', pa: 'ਦੇਖਭਾਲਕਰਤਾ · ਸੂਚੀ', ur: 'نگہداشت کار · فہرست', ne: 'हेरचाहकर्ता · सूची' },
    title: { en: 'Everyone you care for', as: 'আপুনি যত্ন লোৱা সকলো', bn: 'যাদের যত্ন নেন', hi: 'जिनकी आप देखभाल करते हैं', pa: 'ਜਿਨ੍ਹਾਂ ਦੀ ਤੁਸੀਂ ਦੇਖਭਾਲ ਕਰਦੇ ਹੋ', ur: 'جن کی آپ دیکھ بھال کرتے ہیں', ne: 'तपाईंले हेरचाह गर्नुभएका सबै' },
    routines: { en: 'routines', as: 'নিয়ম', bn: 'রুটিন', hi: 'दिनचर्या', pa: 'ਰੁਟੀਨ', ur: 'معمول', ne: 'दिनचर्या' },
    open: { en: 'open', as: 'খোলা', bn: 'খোলা', hi: 'खुला', pa: 'ਖੁੱਲ੍ਹਾ', ur: 'کھلا', ne: 'खुला' },
    done: { en: 'routine done', as: 'নিয়ম সম্পূৰ্ণ', bn: 'রুটিন সম্পন্ন', hi: 'दिनचर्या पूर्ण', pa: 'ਰੁਟੀਨ ਪੂਰੀ', ur: 'معمول مکمل', ne: 'दिनचर्या पूरा' },
    attention: { en: 'Needs attention', as: 'মনোযোগ প্ৰয়োজন', bn: 'মনোযোগ প্রয়োজন', hi: 'ध्यान आवश्यक', pa: 'ਧਿਆਨ ਦੀ ਲੋੜ', ur: 'توجہ درکار', ne: 'ध्यान आवश्यक' },
    allDone: { en: 'All done', as: 'সকলো সম্পূৰ্ণ', bn: 'সব সম্পন্ন', hi: 'सब पूर्ण', pa: 'ਸਭ ਪੂਰਾ', ur: 'سب مکمل', ne: 'सबै पूरा' },
    lastActivity: { en: 'Last activity', as: 'শেহতীয়া কাৰ্যকলাপ', bn: 'সাম্প্রতিক কার্যকলাপ', hi: 'हाल की गतिविधि', pa: 'ਹਾਲ ਦੀ ਗਤੀਵਿਧੀ', ur: 'حالیہ سرگرمی', ne: 'भर्खरको क्रियाकलाप' },
    noActivity: { en: 'No activity yet', as: 'এতিয়ালৈকে কোনো কাৰ্যকলাপ নাই', bn: 'এখনও কোনো কার্যকলাপ নেই', hi: 'अभी तक कोई गतिविधि नहीं', pa: 'ਅਜੇ ਤੱਕ ਕੋਈ ਗਤੀਵਿਧੀ ਨਹੀਂ', ur: 'ابھی تک کوئی سرگرمی نہیں', ne: 'अहिलेसम्म कुनै क्रियाकलाप छैन' },
    openBtn: { en: 'Open →', as: 'খোলক →', bn: 'খুলুন →', hi: 'खोलें →', pa: 'ਖੋਲ੍ਹੋ →', ur: 'کھولیں →', ne: 'खोल्नुहोस् →' },
    unnamed: { en: 'Unnamed', as: 'নামহীন', bn: 'নামহীন', hi: 'बेनाम', pa: 'ਬੇਨਾਮ', ur: 'بے نام', ne: 'नाम नभएको' },
    noCaregiver: { en: 'No caregiver assigned', as: 'কোনো যত্নকৰ্তা নাই', bn: 'কোনো সেবাদানকারী নেই', hi: 'कोई देखभालकर्ता नहीं', pa: 'ਕੋਈ ਦੇਖਭਾਲਕਰਤਾ ਨਹੀਂ', ur: 'کوئی نگہداشت کار نہیں', ne: 'कुनै हेरचाहकर्ता छैन' },
    emptyTitle: { en: 'No patients yet', as: 'এতিয়ালৈকে কোনো ৰোগী নাই', bn: 'এখনও কোনো রোগী নেই', hi: 'अभी कोई रोगी नहीं', pa: 'ਅਜੇ ਕੋਈ ਮਰੀਜ਼ ਨਹੀਂ', ur: 'ابھی کوئی مریض نہیں', ne: 'अहिलेसम्म कुनै बिरामी छैन' },
    emptyBody: { en: 'Add a patient to begin building a support plan.', as: 'সহায় পৰিকল্পনা আৰম্ভ কৰিবলৈ ৰোগী যোগ কৰক।', bn: 'সহায়তা পরিকল্পনা শুরু করতে রোগী যোগ করুন।', hi: 'सहायता योजना शुरू करने के लिए रोगी जोड़ें।', pa: 'ਸਹਾਇਤਾ ਯੋਜਨਾ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਮਰੀਜ਼ ਸ਼ਾਮਲ ਕਰੋ।', ur: 'امدادی منصوبہ شروع کرنے کے لیے مریض شامل کریں۔', ne: 'सहयोग योजना सुरु गर्न बिरामी थप्नुहोस्।' },
    addPatient: { en: 'Add patient', as: 'ৰোগী যোগ কৰক', bn: 'রোগী যোগ করুন', hi: 'रोगी जोड़ें', pa: 'ਮਰੀਜ਼ ਸ਼ਾਮਲ ਕਰੋ', ur: 'مریض شامل کریں', ne: 'बिरामी थप्नुहोस्' }
  };

  if (!patients.length) {
    return `<section class="empty-state multi-patient__empty"><p class="multi-patient__eyebrow">${pk(STR.eyebrow)}</p><h1>${pk(STR.emptyTitle)}</h1><p>${pk(STR.emptyBody)}</p><button class="primary-button" data-action="open-patient-form">${pk(STR.addPatient)}</button></section>`;
  }

  const countLine = lang === 'en'
    ? (patients.length === 1 ? '1 person under your care' : `${patients.length} people under your care`)
    : pick(lang, {
      as: `${patients.length} জন আপোনাৰ যত্নত আছে।`,
      bn: `${patients.length} জন আপনার যত্নে আছে।`,
      hi: `${patients.length} लोग आपकी देखभाल में हैं।`,
      pa: `${patients.length} ਲੋਕ ਤੁਹਾਡੀ ਦੇਖਭਾਲ ਵਿੱਚ ਹਨ।`,
      ur: `${patients.length} افراد آپ کی نگہداشت میں ہیں۔`,
      ne: `${patients.length} जना तपाईंको हेरचाहमा हुनुहुन्छ।`,
      en: `${patients.length} people under your care`
    });

  const cards = patients.map(patient => {
    const p = patient || {};
    const id = p.id || '';
    let list = [];
    try {
      list = tasksFor(records, id) || [];
    } catch (_) {
      list = [];
    }
    const total = list.length;
    const openCount = list.filter(t => t && t.status !== 'done').length;
    const doneCount = total - openCount;
    const entry = overview[id] || null;
    const adherence = entry && entry.stats && typeof entry.stats.taskCompletionRate === 'number'
      ? entry.stats.taskCompletionRate
      : (total ? Math.round((doneCount / total) * 100) : 0);
    const lastHint = lastActivityFor(records, id, entry);
    const displayName = p.preferredName || p.name || pk(STR.unnamed);
    const initial = String(displayName).slice(0, 1) || '•';
    const isSelected = id !== '' && id === selectedId;
    const attention = openCount > 0;

    return `
      <article class="multi-patient__card${isSelected ? ' is-selected' : ''}" aria-label="${escape(displayName)}">
        <div class="multi-patient__id">
          <span class="multi-patient__initial">${escape(initial)}</span>
          <div class="multi-patient__meta">
            <h3>${escape(displayName)}</h3>
            <p>${escape(p.caregiverName || pk(STR.noCaregiver))}</p>
          </div>
          ${attention
            ? `<span class="multi-patient__badge multi-patient__badge--attention">● ${openCount} ${pk(STR.open)} · ${pk(STR.attention)}</span>`
            : `<span class="multi-patient__badge multi-patient__badge--clear">✓ ${pk(STR.allDone)}</span>`}
        </div>
        <div class="multi-patient__stats">
          <span><strong>${total}</strong> ${pk(STR.routines)}</span>
          <span><strong>${openCount}</strong> ${pk(STR.open)}</span>
          <span><strong>${adherence}%</strong> ${pk(STR.done)}</span>
        </div>
        <p class="multi-patient__activity">${pk(STR.lastActivity)}: ${lastHint ? escape(lastHint) : escape(pk(STR.noActivity))}</p>
        <button class="multi-patient__open" data-action="select-patient" data-patient-id="${escape(id)}" aria-pressed="${isSelected}">${pk(STR.openBtn)}</button>
      </article>`;
  }).join('');

  return `
    <section class="multi-patient animate-fade" aria-labelledby="multi-patient-title">
      <header class="multi-patient__header">
        <p class="multi-patient__eyebrow">${pk(STR.eyebrow)}</p>
        <h1 id="multi-patient-title">${pk(STR.title)}</h1>
        <p class="multi-patient__sub">${escape(countLine)}</p>
      </header>
      <div class="multi-patient__grid">${cards}</div>
    </section>`;
}
