import { buildSupportInsight, patientFor, tasksFor, memoriesFor } from '../services/care-records.js';
import { normLang, pick } from '../services/language.js';

const escape = value => String(value ?? '').replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]);

const ashaIcon = name => ({
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
  clipboard: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
  heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  report: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>'
}[name] || '');
const ashaSvg = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;">${ashaIcon(name)}</svg>`;

function ashaKpis(records) {
  const active = records.patients.filter(p => p.status === 'active');
  const totalTasks = records.tasks.length;
  const doneTasks = records.tasks.filter(t => t.status === 'done').length;
  const attention = active.map(p => ({ patient: p, open: tasksFor(records, p.id).filter(t => t.status !== 'done').length }))
    .filter(a => a.open > 0).sort((a, b) => b.open - a.open).slice(0, 5);
  const completionPct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
  return { active, totalTasks, doneTasks, attention, completionPct, alerts: records.alerts.length };
}

export function renderCarePortal(state) {
  const role = state.profile?.role || 'caregiver';
  const records = state.careRecords;
  const patientId = state.selectedPatientId || records.patients[0]?.id;
  const patient = patientFor(records, patientId);
  const lang = normLang(state.preferences?.language || 'en');
  if (!patient) return `<section class="empty-state"><h1>${pick(lang, { en: 'No patients yet', as: 'এতিয়ালৈকে কোনো ৰোগী নাই', bn: 'এখনও কোনো রোগী নেই', hi: 'अभी कोई रोगी नहीं', pa: 'ਅਜੇ ਕੋਈ ਮਰੀਜ਼ ਨਹੀਂ', ur: 'ابھی کوئی مریض نہیں', ne: 'अहिलेसम्म कुनै बिरामी छैन' })}</h1><p>${pick(lang, { en: 'Add a patient to begin building a support plan.', as: 'সহায় পৰিকল্পনা আৰম্ভ কৰিবলৈ ৰোগী যোগ কৰক।', bn: 'সহায়তা পরিকল্পনা শুরু করতে রোগী যোগ করুন।', hi: 'सहायता योजना शुरू करने के लिए रोगी जोड़ें।', pa: 'ਸਹਾਇਤਾ ਯੋਜਨਾ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਮਰੀਜ਼ ਸ਼ਾਮਲ ਕਰੋ।', ur: 'امدادی منصوبہ شروع کرنے کے لیے مریض شامل کریں۔', ne: 'सहयोग योजना सुरु गर्न बिरामी थप्नुहोस्।' })}</p><button class="primary-button" data-action="open-patient-form">${pick(lang, { en: 'Add patient', as: 'ৰোগী যোগ কৰক', bn: 'রোগী যোগ করুন', hi: 'रोगी जोड़ें', pa: 'ਮਰੀਜ਼ ਸ਼ਾਮਲ ਕਰੋ', ur: 'مریض شامل کریں', ne: 'बिरामी थप्नुहोस्' })}</button></section>`;
  if (role === 'asha') return renderAshaDashboard(state, records, patient, lang);
  return renderCaregiverPortal(state, records, patient, lang);
}

function renderAshaDashboard(state, records, patient, lang) {
  const d = ashaKpis(records);
  const search = (state.patientSearch || '').toLowerCase();
  const roster = search ? records.patients.filter(p => (p.name || '').toLowerCase().includes(search) || (p.preferredName || '').toLowerCase().includes(search)) : records.patients;
  const hour = new Date().getHours();
  const daypart = hour < 12 ? pick(lang, { en: 'morning', as: 'পুৱা', bn: 'সকাল', hi: 'सुबह', pa: 'ਸਵੇਰ', ur: 'صبح', ne: 'बिहान' }) : hour < 17 ? pick(lang, { en: 'afternoon', as: 'আবেলি', bn: 'দুপুর', hi: 'दोपहर', pa: 'ਦੁਪਹਿਰ', ur: 'دوپہر', ne: 'दिउँसो' }) : pick(lang, { en: 'evening', as: 'গধূলি', bn: 'সন্ধ্যা', hi: 'शाम', pa: 'ਸ਼ਾਮ', ur: 'شام', ne: 'साँझ' });
  const S = {
    eyebrow: { en: 'ASHA · Care Coordination', as: 'আশা · যত্ন সমন্বয়', bn: 'আশা · যত্ন সমন্বয়', hi: 'आशा · देखभाल समन्वय', pa: 'ਆਸ਼ਾ · ਦੇਖਭਾਲ ਤਾਲਮੇਲ', ur: 'آشا · نگہداشت رابطہ', ne: 'आशा · हेरचाह समन्वय' },
    underCare: { en: 'assigned people under your care today.', as: 'জন আজি আপোনাৰ যত্নত আছে।', bn: 'জন আজ আপনার যত্নে আছে।', hi: 'लोग आज आपकी देखभाल में हैं।', pa: 'ਲੋਕ ਅੱਜ ਤੁਹਾਡੀ ਦੇਖਭਾਲ ਵਿੱਚ ਹਨ।', ur: 'افراد آج آپ کی نگہداشت میں ہیں۔', ne: 'जना आज तपाईंको हेरचाहमा हुनुहुन्छ।' },
    addPatient: { en: 'Add patient', as: 'ৰোগী যোগ কৰক', bn: 'রোগী যোগ করুন', hi: 'रोगी जोड़ें', pa: 'ਮਰੀਜ਼ ਸ਼ਾਮਲ ਕਰੋ', ur: 'مریض شامل کریں', ne: 'बिरामी थप्नुहोस्' },
    glance: { en: 'Today at a glance', as: 'আজি এক নজৰত', bn: 'আজ এক নজরে', hi: 'आज एक नज़र में', pa: 'ਅੱਜ ਇੱਕ ਨਜ਼ਰ ਵਿੱਚ', ur: 'آج ایک نظر میں', ne: 'आज एक झलकमा' },
    activePatients: { en: 'Active patients', as: 'সক্ৰিয় ৰোগী', bn: 'সক্রিয় রোগী', hi: 'सक्रिय रोगी', pa: 'ਸਰਗਰਮ ਮਰੀਜ਼', ur: 'فعال مریض', ne: 'सक्रिय बिरामी' },
    routineAck: { en: 'Routine acknowledged', as: 'নিয়ম স্বীকৃত', bn: 'রুটিন স্বীকৃত', hi: 'दिनचर्या स्वीकृत', pa: 'ਰੁਟੀਨ ਸਵੀਕਾਰ', ur: 'معمول تسلیم شدہ', ne: 'दिनचर्या स्वीकृत' },
    openNotes: { en: 'Open notes', as: 'খোলা টোকা', bn: 'খোলা নোট', hi: 'खुले नोट', pa: 'ਖੁੱਲ੍ਹੇ ਨੋਟ', ur: 'کھلے نوٹ', ne: 'खुला टिपोट' },
    engagement: { en: 'Engagement today', as: 'আজিৰ অংশগ্ৰহণ', bn: 'আজকের অংশগ্রহণ', hi: 'आज की भागीदारी', pa: 'ਅੱਜ ਦੀ ਭਾਗੀਦਾਰੀ', ur: 'آج کی شمولیت', ne: 'आजको सहभागिता' }
  };
  const pk = (m) => pick(lang, m);
  return `
    <section class="care-portal asha-dash animate-fade" aria-labelledby="care-title">
      <header class="asha-dash__header">
        <div>
          <p class="asha-dash__eyebrow">${pk(S.eyebrow)}</p>
          <h1 id="care-title">${pick(lang, { en: 'Good', as: 'শুভ', bn: 'শুভ', hi: 'शुभ', pa: 'ਸ਼ੁਭ', ur: 'خوش', ne: 'शुभ' })} ${daypart}, ${escape((state.profile?.name || 'there').split(' ')[0])}</h1>
          <p class="asha-dash__sub">${d.active.length} ${pk(S.underCare)}</p>
        </div>
        <button class="primary-button asha-dash__new" data-action="open-patient-form">${ashaSvg('users')} ${pk(S.addPatient)}</button>
      </header>

      <section class="asha-kpi-grid" aria-label="${pk(S.glance)}">
        <div class="asha-kpi"><span class="asha-kpi__icon" style="background:#e8f5ed;color:#0b6b44;">${ashaSvg('users')}</span><div><strong>${d.active.length}</strong><span>${pk(S.activePatients)}</span></div></div>
        <div class="asha-kpi"><span class="asha-kpi__icon" style="background:#e8effc;color:#1e40af;">${ashaSvg('check')}</span><div><strong>${d.doneTasks}/${d.totalTasks}</strong><span>${pk(S.routineAck)}</span></div></div>
        <div class="asha-kpi"><span class="asha-kpi__icon" style="background:#fff2e8;color:#c2410c;">${ashaSvg('alert')}</span><div><strong>${d.alerts}</strong><span>${pk(S.openNotes)}</span></div></div>
        <div class="asha-kpi"><span class="asha-kpi__icon" style="background:#f3e8ff;color:#7c3aed;">${ashaSvg('activity')}</span><div><strong>${d.completionPct}%</strong><span>${pk(S.engagement)}</span></div></div>
      </section>

      <nav class="asha-clinical-nav" aria-label="${pick(lang, { en: 'Clinical tools', as: 'ক্লিনিক সঁজুলি', bn: 'ক্লিনিক্যাল সরঞ্জাম', hi: 'क्लिनिकल उपकरण', pa: 'ਕਲੀਨਿਕਲ ਔਜ਼ਾਰ', ur: 'طبی اوزار', ne: 'क्लिनिकल उपकरण' })}">
        <button class="btn-nav is-active" data-route="care">${ashaSvg('users')} ${pick(lang, { en: 'Overview', as: 'সামগ্ৰিক', bn: 'সারসংক্ষেপ', hi: 'अवलोकन', pa: 'ਸੰਖੇਪ', ur: 'جائزہ', ne: 'समग्र' })}</button>
        <button class="btn-nav" data-route="assessments">${ashaSvg('clipboard')} ${pick(lang, { en: 'Assessments', as: 'মূল্যায়ন', bn: 'মূল্যায়ন', hi: 'मूल्यांकन', pa: 'ਮੁਲਾਂਕਣ', ur: 'جائزے', ne: 'मूल्याङ्कन' })}</button>
        <button class="btn-nav" data-route="vitals">${ashaSvg('heart')} ${pick(lang, { en: 'Vitals', as: 'ভাইটেল', bn: 'ভাইটাল', hi: 'वाइटल', pa: 'ਵਾਇਟਲ', ur: 'وائٹل', ne: 'भाइटल' })}</button>
        <button class="btn-nav" data-route="visits">${ashaSvg('calendar')} ${pick(lang, { en: 'Visits', as: 'পৰিদৰ্শন', bn: 'পরিদর্শন', hi: 'विज़िट', pa: 'ਮੁਲਾਕਾਤਾਂ', ur: 'وزٹ', ne: 'भ्रमण' })}</button>
        <button class="btn-nav" data-route="reports">${ashaSvg('report')} ${pick(lang, { en: 'Reports', as: 'প্ৰতিবেদন', bn: 'প্রতিবেদন', hi: 'रिपोर्ट', pa: 'ਰਿਪੋਰਟਾਂ', ur: 'رپورٹیں', ne: 'प्रतिवेदन' })}</button>
      </nav>

      <div class="asha-dash__columns">
        <div class="asha-dash__main">
          ${d.attention.length ? `
          <section class="asha-panel asha-attention" aria-labelledby="attention-title">
            <div class="asha-panel__title"><h2 id="attention-title">${ashaSvg('clock')} ${pick(lang, { en: 'Needs attention', as: 'মনোযোগ প্ৰয়োজন', bn: 'মনোযোগ প্রয়োজন', hi: 'ध्यान आवश्यक', pa: 'ਧਿਆਨ ਦੀ ਲੋੜ', ur: 'توجہ درکار', ne: 'ध्यान आवश्यक' })}</h2><p>${pick(lang, { en: 'Active patients with routine items still open today.', as: 'আজি খোলা নিয়ম থকা সক্ৰিয় ৰোগী।', bn: 'আজ খোলা রুটিন থাকা সক্রিয় রোগী।', hi: 'आज खुले रूटीन वाले सक्रिय रोगी।', pa: 'ਅੱਜ ਖੁੱਲ੍ਹੀ ਰੁਟੀਨ ਵਾਲੇ ਸਰਗਰਮ ਮਰੀਜ਼।', ur: 'آج کھلے معمول والے فعال مریض۔', ne: 'आज खुला दिनचर्या भएका सक्रिय बिरामी।' })}</p></div>
            <div class="asha-attention__list">
              ${d.attention.map(a => `
                <button class="asha-attention__item" data-action="select-patient" data-patient-id="${escape(a.patient.id)}">
                  <span class="asha-attention__initial">${escape((a.patient.preferredName || a.patient.name).slice(0,1))}</span>
                  <span class="asha-attention__info"><strong>${escape(a.patient.name)}</strong><small>${a.open} ${pick(lang, { en: a.open === 1 ? 'routine item open' : 'routine items open', as: 'টা নিয়ম খোলা', bn: 'টি রুটিন খোলা', hi: 'रूटीन खुला', pa: 'ਰੁਟੀਨ ਖੁੱਲ੍ਹਾ', ur: 'معمول کھلا', ne: 'दिनचर्या खुला' })}</small></span>
                  <span class="asha-attention__go">${pick(lang, { en: 'Open →', as: 'খোলক →', bn: 'খুলুন →', hi: 'खोलें →', pa: 'ਖੋਲ੍ਹੋ →', ur: 'کھولیں →', ne: 'खोल्नुहोस् →' })}</span>
                </button>`).join('')}
            </div>
          </section>` : ''}

          <section class="asha-panel" aria-labelledby="roster-title">
            <div class="asha-panel__title"><h2 id="roster-title">${pick(lang, { en: 'Patient roster', as: 'ৰোগী তালিকা', bn: 'রোগী তালিকা', hi: 'रोगी सूची', pa: 'ਮਰੀਜ਼ ਸੂਚੀ', ur: 'مریضوں کی فہرست', ne: 'बिरामी सूची' })}</h2>
              <div class="asha-search">${ashaSvg('search')}<input type="search" data-input="patient-search" placeholder="${pick(lang, { en: 'Search patients…', as: 'ৰোগী বিচাৰক…', bn: 'রোগী খুঁজুন…', hi: 'रोगी खोजें…', pa: 'ਮਰੀਜ਼ ਲੱਭੋ…', ur: 'مریض تلاش کریں…', ne: 'बिरामी खोज्नुहोस्…' })}" value="${escape(state.patientSearch || '')}" aria-label="${pick(lang, { en: 'Search patients', as: 'ৰোগী বিচাৰক', bn: 'রোগী খুঁজুন', hi: 'रोगी खोजें', pa: 'ਮਰੀਜ਼ ਲੱਭੋ', ur: 'مریض تلاش کریں', ne: 'बिरामी खोज्नुहोस्' })}"></div>
            </div>
            <div class="care-roster__list">
              ${roster.length ? roster.map(item => {
                const openCount = tasksFor(records, item.id).filter(t => t.status !== 'done').length;
                return `
                <button class="care-roster__item ${item.id === patient.id ? 'is-selected' : ''}" data-action="select-patient" data-patient-id="${escape(item.id)}" aria-pressed="${item.id === patient.id}">
                  <span class="care-roster__initial">${escape((item.preferredName || item.name).slice(0, 1))}</span>
                  <span class="care-roster__meta"><strong>${escape(item.name)}</strong><small>${escape(item.caregiverName || pick(lang, { en: 'No caregiver assigned', as: 'কোনো যত্নকৰ্তা নাই', bn: 'কোনো সেবাদানকারী নেই', hi: 'कोई देखभालकर्ता नहीं', pa: 'ਕੋਈ ਦੇਖਭਾਲਕਰਤਾ ਨਹੀਂ', ur: 'کوئی نگہداشت کار نہیں', ne: 'कुनै हेरचाहकर्ता छैन' }))}</small></span>
                  <span class="care-roster__right">${openCount ? `<span class="asha-open-badge">${openCount} ${pick(lang, { en: 'open', as: 'খোলা', bn: 'খোলা', hi: 'खुला', pa: 'ਖੁੱਲ੍ਹਾ', ur: 'کھلا', ne: 'खुला' })}</span>` : `<span class="asha-clear-badge">✓</span>`}<span class="care-roster__status">${item.status === 'active' ? pick(lang, { en: 'Active', as: 'সক্ৰিয়', bn: 'সক্রিয়', hi: 'सक्रिय', pa: 'ਸਰਗਰਮ', ur: 'فعال', ne: 'सक्रिय' }) : pick(lang, { en: 'Paused', as: 'বিৰত', bn: 'বিরত', hi: 'विराम', pa: 'ਵਿਰਾਮ', ur: 'موقوف', ne: 'रोकिएको' })}</span></span>
                </button>`;
              }).join('') : `<p class="care-empty">${pick(lang, { en: 'No patients match', as: 'কোনো ৰোগী মিলা নাই', bn: 'কোনো রোগী মেলেনি', hi: 'कोई रोगी नहीं मिला', pa: 'ਕੋਈ ਮਰੀਜ਼ ਨਹੀਂ ਮਿਲਿਆ', ur: 'کوئی مریض نہیں ملا', ne: 'कुनै बिरामी भेटिएन' })} “${escape(state.patientSearch || '')}”.</p>`}
            </div>
          </section>
        </div>

        <aside class="asha-dash__side">
          <section class="asha-panel" aria-labelledby="asha-actions-title">
            <div class="asha-panel__title"><h2 id="asha-actions-title">${pick(lang, { en: 'Quick actions', as: 'দ্ৰুত কাৰ্য', bn: 'দ্রুত কাজ', hi: 'त्वरित कार्य', pa: 'ਤੁਰੰਤ ਕਾਰਵਾਈਆਂ', ur: 'فوری اقدامات', ne: 'द्रुत कार्य' })}</h2></div>
            <div class="asha-actions">
              <button class="asha-action" data-route="vitals">${ashaSvg('heart')}<span>${pick(lang, { en: 'Record vitals', as: 'ভাইটেল লিখক', bn: 'ভাইটাল লিখুন', hi: 'वाइटल दर्ज करें', pa: 'ਵਾਇਟਲ ਦਰਜ ਕਰੋ', ur: 'وائٹل درج کریں', ne: 'भाइटल दर्ता गर्नुहोस्' })}</span></button>
              <button class="asha-action" data-route="assessments">${ashaSvg('clipboard')}<span>${pick(lang, { en: 'New assessment', as: 'নতুন মূল্যায়ন', bn: 'নতুন মূল্যায়ন', hi: 'नया मूल्यांकन', pa: 'ਨਵਾਂ ਮੁਲਾਂਕਣ', ur: 'نیا جائزہ', ne: 'नयाँ मूल्याङ्कन' })}</span></button>
              <button class="asha-action" data-route="visits">${ashaSvg('calendar')}<span>${pick(lang, { en: 'Plan a visit', as: 'পৰিদৰ্শন পৰিকল্পনা', bn: 'পরিদর্শনের পরিকল্পনা', hi: 'विज़िट की योजना', pa: 'ਮੁਲਾਕਾਤ ਦੀ ਯੋਜਨਾ', ur: 'وزٹ کی منصوبہ بندی', ne: 'भ्रमण योजना' })}</span></button>
              <button class="asha-action" data-route="reports">${ashaSvg('report')}<span>${pick(lang, { en: 'View reports', as: 'প্ৰতিবেদন চাওক', bn: 'প্রতিবেদন দেখুন', hi: 'रिपोर्ट देखें', pa: 'ਰਿਪੋਰਟਾਂ ਦੇਖੋ', ur: 'رپورٹیں دیکھیں', ne: 'प्रतिवेदन हेर्नुहोस्' })}</span></button>
            </div>
          </section>
          <section class="asha-panel" aria-labelledby="asha-patient-title">
            <div class="asha-panel__title"><h2 id="asha-patient-title">${pick(lang, { en: 'Selected patient', as: 'নিৰ্বাচিত ৰোগী', bn: 'নির্বাচিত রোগী', hi: 'चयनित रोगी', pa: 'ਚੁਣਿਆ ਮਰੀਜ਼', ur: 'منتخب مریض', ne: 'छानिएको बिरामी' })}</h2></div>
            <div class="asha-selected">
              <div class="asha-selected__id"><span class="care-person__initial">${escape((patient.preferredName || patient.name).slice(0,1))}</span><div><h3>${escape(patient.name)}</h3><p>${escape(patient.caregiverName || pick(lang, { en: 'No caregiver', as: 'যত্নকৰ্তা নাই', bn: 'সেবাদানকারী নেই', hi: 'कोई देखभालकर्ता नहीं', pa: 'ਕੋਈ ਦੇਖਭਾਲਕਰਤਾ ਨਹੀਂ', ur: 'کوئی نگہداشت کار نہیں', ne: 'कुनै हेरचाहकर्ता छैन' }))}</p></div></div>
              <p class="asha-selected__note">${escape(patient.preferences?.notes || pick(lang, { en: 'No notes yet.', as: 'এতিয়ালৈকে কোনো টোকা নাই।', bn: 'এখনও কোনো নোট নেই।', hi: 'अभी तक कोई नोट नहीं।', pa: 'ਅਜੇ ਤੱਕ ਕੋਈ ਨੋਟ ਨਹੀਂ।', ur: 'ابھی تک کوئی نوٹ نہیں۔', ne: 'अहिलेसम्म कुनै टिपोट छैन।' }))}</p>
              <button class="asha-btn-secondary" data-action="generate-patient-report" data-patient-id="${escape(patient.id)}">${ashaSvg('report')} ${pick(lang, { en: 'Open progress report', as: 'অগ্ৰগতি প্ৰতিবেদন খোলক', bn: 'অগ্রগতি প্রতিবেদন খুলুন', hi: 'प्रगति रिपोर्ट खोलें', pa: 'ਤਰੱਕੀ ਰਿਪੋਰਟ ਖੋਲ੍ਹੋ', ur: 'ترقی رپورٹ کھولیں', ne: 'प्रगति प्रतिवेदन खोल्नुहोस्' })}</button>
            </div>
          </section>
        </aside>
      </div>
    </section>
  `;
}

function renderCaregiverPortal(state, records, patient, lang) {
  const patientId = patient.id;
  const tasks = tasksFor(records, patientId);
  const memories = memoriesFor(records, patientId);
  const insight = buildSupportInsight(records, patientId, lang);
  const activity = records.activities.filter(item => item.patientId === patientId).slice(0, 6);
  const done = tasks.filter(task => task.status === 'done').length;
  const pk = (m) => pick(lang, m);
  const statusLabel = task => task.status === 'done'
    ? pk({ en: 'Acknowledged', as: 'স্বীকৃত', bn: 'স্বীকৃত', hi: 'स्वीकृत', pa: 'ਸਵੀਕਾਰ', ur: 'تسلیم شدہ', ne: 'स्वीकृत' })
    : task.due ? `${pk({ en: 'Due', as: 'সময়', bn: 'নির্ধারিত', hi: 'नियत', pa: 'ਮਿੱਥੀ', ur: 'مقررہ', ne: 'तोकिएको' })} ${task.due}` : pk({ en: 'Scheduled', as: 'নিৰ্ধাৰিত', bn: 'নির্ধারিত', hi: 'निर्धारित', pa: 'ਨਿਰਧਾਰਤ', ur: 'طے شدہ', ne: 'निर्धारित' });
  return `
    <section class="care-portal animate-fade" aria-labelledby="care-title">
      <header class="care-portal__header" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
        <div><h1 id="care-title">${pk({ en: 'Support for your family member', as: 'আপোনাৰ পৰিয়ালৰ সদস্যৰ বাবে সহায়', bn: 'আপনার পরিবারের সদস্যের জন্য সহায়তা', hi: 'आपके परिवार के सदस्य के लिए सहायता', pa: 'ਤੁਹਾਡੇ ਪਰਿਵਾਰਕ ਮੈਂਬਰ ਲਈ ਸਹਾਇਤਾ', ur: 'آپ کے خاندانی رکن کے لیے معاونت', ne: 'तपाईंको पारिवारिक सदस्यका लागि सहयोग' })}</h1><p>${pk({ en: 'Everything here is separate from the patient’s calm, simple app.', as: 'ইয়াৰ সকলো ৰোগীৰ শান্ত সৰল এপৰ পৰা পৃথক।', bn: 'এখানকার সবকিছু রোগীর শান্ত সরল অ্যাপ থেকে আলাদা।', hi: 'यहाँ सब कुछ रोगी के शांत सरल ऐप से अलग है।', pa: 'ਇੱਥੇ ਸਭ ਕੁਝ ਮਰੀਜ਼ ਦੀ ਸ਼ਾਂਤ ਸਰਲ ਐਪ ਤੋਂ ਵੱਖਰਾ ਹੈ।', ur: 'یہاں سب کچھ مریض کی پرسکون سادہ ایپ سے الگ ہے۔', ne: 'यहाँ सबै कुरा बिरामीको शान्त सरल एपभन्दा छुट्टै छ।' })}</p></div>
        <button class="secondary-button" data-route="care-multi" style="white-space:nowrap;">👥 ${pk({ en: 'All patients', as: 'সকলো ৰোগী', bn: 'সব রোগী', hi: 'सभी रोगी', pa: 'ਸਾਰੇ ਮਰੀਜ਼', ur: 'تمام مریض', ne: 'सबै बिरामी' })}</button>
      </header>
      <section class="care-person">
        <div class="care-person__identity"><span class="care-person__initial">${escape((patient.preferredName || patient.name).slice(0, 1))}</span><div><h2>${escape(patient.name)}</h2><p>${pk({ en: 'Preferred name', as: 'মৰমৰ নাম', bn: 'প্রিয় নাম', hi: 'प्यारा नाम', pa: 'ਪਿਆਰਾ ਨਾਂ', ur: 'پیارا نام', ne: 'मायाको नाम' })}: ${escape(patient.preferredName || patient.name)} · ${pk({ en: 'Caregiver', as: 'যত্নকৰ্তা', bn: 'সেবাদানকারী', hi: 'देखभालकर्ता', pa: 'ਦੇਖਭਾਲਕਰਤਾ', ur: 'نگہداشت کار', ne: 'हेरचाहकर्ता' })}: ${escape(patient.caregiverName || pk({ en: 'Not assigned', as: 'নিৰ্ধাৰিত হোৱা নাই', bn: 'নির্ধারিত নয়', hi: 'निर्धारित नहीं', pa: 'ਨਿਰਧਾਰਤ ਨਹੀਂ', ur: 'متعین نہیں', ne: 'तोकिएको छैन' }))}</p></div></div>
        <div class="care-person__summary"><strong>${done} ${pk({ en: 'of', as: 'ৰ', bn: 'এর', hi: 'में से', pa: 'ਵਿੱਚੋਂ', ur: 'میں سے', ne: 'मध्ये' })} ${tasks.length}</strong><span>${pk({ en: 'routine items acknowledged today', as: 'টা নিয়ম আজি স্বীকৃত', bn: 'টি রুটিন আজ স্বীকৃত', hi: 'दिनचर्या आज स्वीकृत', pa: 'ਰੁਟੀਨ ਅੱਜ ਸਵੀਕਾਰ', ur: 'معمول آج تسلیم شدہ', ne: 'दिनचर्या आज स्वीकृत' })}</span></div>
      </section>
      <section class="support-insight support-insight--${escape(insight.tone)}" aria-labelledby="support-insight-title"><div><h2 id="support-insight-title">${escape(insight.title)}</h2><p>${escape(insight.body)}</p></div><span>${pk({ en: 'Supportive update', as: 'সহায়ক বাৰ্তা', bn: 'সহায়ক বার্তা', hi: 'सहायक अद्यतन', pa: 'ਸਹਾਇਕ ਅੱਪਡੇਟ', ur: 'امدادی اپ ڈیٹ', ne: 'सहयोगी अद्यावधिक' })}</span></section>
      <div class="care-portal__columns">
        <section class="care-panel" aria-labelledby="tasks-title"><div class="care-panel__title"><div><h2 id="tasks-title">${pk({ en: 'Routine & reminders', as: 'নিয়ম আৰু সোঁৱৰণি', bn: 'রুটিন ও অনুস্মারক', hi: 'दिनचर्या और अनुस्मारक', pa: 'ਰੁਟੀਨ ਅਤੇ ਯਾਦ-ਦਹਾਨੀ', ur: 'معمول اور یاد دہانی', ne: 'दिनचर्या र सम्झना' })}</h2><p>${pk({ en: 'These appear in the patient app.', as: 'এইবোৰ ৰোগীৰ এপত দেখা যায়।', bn: 'এগুলো রোগীর অ্যাপে দেখা যায়।', hi: 'ये रोगी के ऐप में दिखते हैं।', pa: 'ਇਹ ਮਰੀਜ਼ ਦੀ ਐਪ ਵਿੱਚ ਦਿਖਦੇ ਹਨ।', ur: 'یہ مریض کی ایپ میں نظر آتے ہیں۔', ne: 'यी बिरामीको एपमा देखिन्छ।' })}</p></div><button class="text-action" data-action="open-task-form">${pk({ en: 'Add item', as: 'যোগ কৰক', bn: 'যোগ করুন', hi: 'जोड़ें', pa: 'ਸ਼ਾਮਲ ਕਰੋ', ur: 'شامل کریں', ne: 'थप्नुहोस्' })}</button></div>
          <div class="care-list">${tasks.length ? tasks.map(task => `<div class="care-list__row"><span class="care-list__state ${task.status === 'done' ? 'is-done' : ''}">${task.status === 'done' ? '✓' : '○'}</span><span><strong>${escape(task.title)}</strong><small>${escape(task.detail)}</small></span><time>${escape(statusLabel(task))}</time></div>`).join('') : `<p class="care-empty">${pk({ en: 'No routine items are set up yet.', as: 'এতিয়ালৈকে কোনো নিয়ম দিয়া হোৱা নাই।', bn: 'এখনও কোনো রুটিন তৈরি হয়নি।', hi: 'अभी तक कोई दिनचर्या नहीं बनी।', pa: 'ਅਜੇ ਤੱਕ ਕੋਈ ਰੁਟੀਨ ਨਹੀਂ ਬਣਿਆ।', ur: 'ابھی تک کوئی معمول نہیں بنا۔', ne: 'अहिलेसम्म कुनै दिनचर्या बनेको छैन।' })}</p>`}</div>
        </section>
        <section class="care-panel" aria-labelledby="memory-title"><div class="care-panel__title"><div><h2 id="memory-title">${pk({ en: 'Meaningful memories', as: 'অৰ্থপূৰ্ণ স্মৃতি', bn: 'অর্থপূর্ণ স্মৃতি', hi: 'सार्थक यादें', pa: 'ਸਾਰਥਕ ਯਾਦਾਂ', ur: 'بامعنی یادیں', ne: 'सार्थक सम्झना' })}</h2><p>${memories.length} ${pk({ en: 'available to the patient.', as: 'টা ৰোগীৰ বাবে উপলব্ধ।', bn: 'টি রোগীর জন্য উপলব্ধ।', hi: 'रोगी के लिए उपलब्ध।', pa: 'ਮਰੀਜ਼ ਲਈ ਉਪਲਬਧ।', ur: 'مریض کے لیے دستیاب۔', ne: 'बिरामीका लागि उपलब्ध।' })}</p></div><div style="display:flex;gap:10px;flex-wrap:wrap;"><button class="text-action" data-action="open-memory-form">${pk({ en: 'Add memory', as: 'স্মৃতি যোগ কৰক', bn: 'স্মৃতি যোগ করুন', hi: 'याद जोड़ें', pa: 'ਯਾਦ ਸ਼ਾਮਲ ਕਰੋ', ur: 'یاد شامل کریں', ne: 'सम्झना थप्नुहोस्' })}</button><button class="text-action" data-route="companion">${pk({ en: 'Manage', as: 'পৰিচালনা', bn: 'পরিচালনা', hi: 'प्रबंधन', pa: 'ਪ੍ਰਬੰਧਨ', ur: 'انتظام', ne: 'व्यवस्थापन' })}</button></div></div>
          <div class="care-memory-strip">${memories.length ? memories.slice(0, 3).map(memory => `<button data-action="open-memory" data-memory-id="${escape(memory.id)}"><img src="${escape(memory.image)}" alt="${escape(memory.title)}"><span>${escape(memory.title)}</span></button>`).join('') : `<p class="care-empty">${pk({ en: 'Add a familiar photo and a short story.', as: 'চিনাকি ফটো আৰু চুটি গল্প যোগ কৰক।', bn: 'একটি চেনা ছবি ও ছোট গল্প যোগ করুন।', hi: 'एक जानी-पहचानी फोटो और छोटी कहानी जोड़ें।', pa: 'ਇੱਕ ਜਾਣੀ-ਪਛਾਣੀ ਫੋਟੋ ਅਤੇ ਛੋਟੀ ਕਹਾਣੀ ਸ਼ਾਮਲ ਕਰੋ।', ur: 'ایک جانی پہچانی تصویر اور مختصر کہانی شامل کریں۔', ne: 'एउटा चिनेजानेको फोटो र छोटो कथा थप्नुहोस्।' })}</p>`}</div>
        </section>
      </div>
      <section class="care-panel care-activity" aria-labelledby="activity-title"><div class="care-panel__title"><div><h2 id="activity-title">${pk({ en: 'Recent activity', as: 'শেহতীয়া কাৰ্যকলাপ', bn: 'সাম্প্রতিক কার্যকলাপ', hi: 'हाल की गतिविधि', pa: 'ਹਾਲ ਦੀ ਗਤੀਵਿਧੀ', ur: 'حالیہ سرگرمی', ne: 'भर्खरको क्रियाकलाप' })}</h2><p>${pk({ en: 'Only events recorded in SmritiSetu appear here.', as: 'কেৱল স্মৃতিসেতুত ৰেকৰ্ড হোৱা ঘটনাহে ইয়াত দেখা যায়।', bn: 'শুধু স্মৃতিসেতুতে রেকর্ড হওয়া ঘটনাই এখানে দেখা যায়।', hi: 'केवल स्मृतिसेतु में दर्ज घटनाएँ यहाँ दिखती हैं।', pa: 'ਕੇਵਲ ਸਮ੍ਰਿਤੀਸੇਤੂ ਵਿੱਚ ਦਰਜ ਘਟਨਾਵਾਂ ਇੱਥੇ ਦਿਖਦੀਆਂ ਹਨ।', ur: 'صرف سمرتی سیتو میں درج واقعات یہاں نظر آتے ہیں۔', ne: 'स्मृतिसेतुमा रेकर्ड भएका घटना मात्र यहाँ देखिन्छ।' })}</p></div></div>
        ${activity.length ? `<ol class="activity-feed">${activity.map(item => `<li><strong>${escape(item.label || item.type)}</strong><span>${new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(item.at))}</span></li>`).join('')}</ol>` : `<p class="care-empty">${pk({ en: 'No activity has been recorded for this person yet.', as: 'এইজনৰ বাবে এতিয়ালৈকে কোনো কাৰ্যকলাপ ৰেকৰ্ড হোৱা নাই।', bn: 'এই ব্যক্তির জন্য এখনও কোনো কার্যকলাপ রেকর্ড হয়নি।', hi: 'इस व्यक्ति के लिए अभी तक कोई गतिविधि दर्ज नहीं हुई।', pa: 'ਇਸ ਵਿਅਕਤੀ ਲਈ ਅਜੇ ਤੱਕ ਕੋਈ ਗਤੀਵਿਧੀ ਦਰਜ ਨਹੀਂ ਹੋਈ।', ur: 'اس شخص کے لیے ابھی تک کوئی سرگرمی درج نہیں ہوئی۔', ne: 'यो व्यक्तिका लागि अहिलेसम्म कुनै क्रियाकलाप रेकर्ड भएको छैन।' })}</p>`}
      </section>
    </section>
  `;
}
