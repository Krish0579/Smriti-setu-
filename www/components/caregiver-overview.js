import { patientFor, tasksFor, memoriesFor, buildSupportInsight } from '../services/care-records.js';
import { normLang, pick } from '../services/language.js';

const escape = v => String(v ?? '').replace(/[&<>'"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;' })[c]);

const icon = name => ({
  heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  photo: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  spark: '<path d="M12 2l2.4 7.2H22l-6.2 4.5 2.4 7.2L12 16.5 5.8 20.9l2.4-7.2L2 9.2h7.6z"/>'
}[name]||'');

const svg = (name, size=18) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon(name)}</svg>`;

const DATE_LOCALE = { en: 'en-IN', as: 'as-IN', bn: 'bn-IN', hi: 'hi-IN', pa: 'pa-IN', ur: 'ur-PK', ne: 'ne-NP' };
function formatDate(lang='en'){
  try{
    return new Intl.DateTimeFormat(DATE_LOCALE[normLang(lang)] || 'en-IN',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
  }catch{ return new Date().toLocaleDateString(); }
}

export function renderCaregiverOverview(state){
  const lang = normLang(state.preferences?.language || 'en');
  const pk = (m) => pick(lang, m);
  const records = state.careRecords;
  const patientId = state.selectedPatientId || records?.patients?.[0]?.id || 'elder_001';
  const patient = patientFor(records, patientId) || records?.patients?.[0];
  if(!patient) return `<section class="empty-state"><h1>${pk({ en: 'No patient selected', as: 'কোনো ৰোগী নিৰ্বাচিত হোৱা নাই', bn: 'কোনো রোগী নির্বাচিত হয়নি', hi: 'कोई रोगी चयनित नहीं', pa: 'ਕੋਈ ਮਰੀਜ਼ ਚੁਣਿਆ ਨਹੀਂ', ur: 'کوئی مریض منتخب نہیں', ne: 'कुनै बिरामी छानिएको छैन' })}</h1><p>${pk({ en: 'Add a patient to view the care overview.', as: 'যত্ন সাৰাংশ চাবলৈ ৰোগী যোগ কৰক।', bn: 'যত্ন সারাংশ দেখতে রোগী যোগ করুন।', hi: 'देखभाल सारांश देखने के लिए रोगी जोड़ें।', pa: 'ਦੇਖਭਾਲ ਸਾਰ ਦੇਖਣ ਲਈ ਮਰੀਜ਼ ਸ਼ਾਮਲ ਕਰੋ।', ur: 'نگہداشت خلاصہ دیکھنے کے لیے مریض شامل کریں۔', ne: 'हेरचाह सारांश हेर्न बिरामी थप्नुहोस्।' })}</p><button class="primary-button" data-action="open-patient-form">${pk({ en: 'Add patient', as: 'ৰোগী যোগ কৰক', bn: 'রোগী যোগ করুন', hi: 'रोगी जोड़ें', pa: 'ਮਰੀਜ਼ ਸ਼ਾਮਲ ਕਰੋ', ur: 'مریض شامل کریں', ne: 'बिरामी थप्नुहोस्' })}</button></section>`;

  const tasks = tasksFor(records, patientId);
  const memories = memoriesFor(records, patientId);
  const insight = buildSupportInsight(records, patientId, lang);
  const done = tasks.filter(t=>t.status==='done').length;
  const total = tasks.length;
  const pct = total ? Math.round((done/total)*100) : 0;
  const activities = (records.activities||[]).filter(a=>a.patientId===patientId).slice(0,6);
  const todayMoments = activities.length;
  const notes = (records.notes||[]).filter(n=>!n.patientId || n.patientId===patientId);
  const caregiverName = patient.caregiverName || 'Family';
  const dateStr = formatDate(lang);

  // Tone-based wellness label
  const toneMap = {
    steady: { label: pk({ en: 'Calm & steady', as: 'শান্ত আৰু স্থিৰ', bn: 'শান্ত ও স্থির', hi: 'शांत और स्थिर', pa: 'ਸ਼ਾਂਤ ਅਤੇ ਸਥਿਰ', ur: 'پرسکون اور مستحکم', ne: 'शान्त र स्थिर' }), color:'#0b6b44', bg:'#f0fdf4', dot:'#22c55e' },
    quiet: { label: pk({ en: 'Gentle start', as: 'মৃদু আৰম্ভণি', bn: 'মৃদু শুরু', hi: 'मृदु शुरुआत', pa: 'ਕੋਮਲ ਸ਼ੁਰੂਆਤ', ur: 'نرم آغاز', ne: 'कोमल सुरुवात' }), color:'#6b7280', bg:'#f8fafc', dot:'#94a3b8' }
  };
  const tone = toneMap[insight.tone] || toneMap.quiet;

  // Sort tasks by due time for timeline
  const sorted = [...tasks].sort((a,b)=>{
    const pa = (a.due||'99:99'); const pb=(b.due||'99:99');
    return pa.localeCompare(pb);
  });

  // Wellness pulse suggestion - non-diagnostic
  const nextSuggestion = done===total
    ? pk({ en: 'All listed items are acknowledged — a quiet photo or a favourite song together can be a lovely next moment.', as: 'তালিকাৰ সকলো স্বীকৃত — এখন শান্ত ফটো বা প্ৰিয় গান একেলগে সুন্দৰ পৰৱৰ্তী মুহূৰ্ত হ’ব পাৰে।', bn: 'তালিকার সব স্বীকৃত — একটি শান্ত ছবি বা প্রিয় গান একসঙ্গে সুন্দর পরবর্তী মুহূর্ত হতে পারে।', hi: 'सूची की सभी स्वीकृत — एक शांत फोटो या पसंदीदा गाना साथ में सुंदर अगला पल हो सकता है।', pa: 'ਸੂਚੀ ਦੀਆਂ ਸਾਰੀਆਂ ਸਵੀਕਾਰ — ਇੱਕ ਸ਼ਾਂਤ ਫੋਟੋ ਜਾਂ ਪਸੰਦੀਦਾ ਗੀਤ ਇਕੱਠੇ ਸੁੰਦਰ ਅਗਲਾ ਪਲ ਹੋ ਸਕਦਾ ਹੈ।', ur: 'فہرست کی تمام تسلیم شدہ — ایک پرسکون تصویر یا پسندیدہ گیت ساتھ میں خوبصورت اگلا لمحہ ہو سکتا ہے۔', ne: 'सूचीका सबै स्वीकृत — एउटा शान्त फोटो वा मनपर्ने गीत सँगै सुन्दर अर्को क्षण हुन सक्छ।' })
    : done===0
    ? pk({ en: 'Start with one small, familiar moment — a glass of water or a cherished photo — at your own pace.', as: 'এটা সৰু চিনাকি মুহূৰ্তৰে আৰম্ভ কৰক — এগিলাচ পানী বা মৰমৰ ফটো — নিজৰ গতিত।', bn: 'একটি ছোট চেনা মুহূর্ত দিয়ে শুরু করুন — এক গ্লাস জল বা প্রিয় ছবি — নিজের গতিতে।', hi: 'एक छोटे जाने-पहचाने पल से शुरू करें — एक गिलास पानी या प्यारी फोटो — अपनी गति से।', pa: 'ਇੱਕ ਛੋਟੇ ਜਾਣੇ ਪਲ ਨਾਲ ਸ਼ੁਰੂ ਕਰੋ — ਇੱਕ ਗਿਲਾਸ ਪਾਣੀ ਜਾਂ ਪਿਆਰੀ ਫੋਟੋ — ਆਪਣੀ ਗਤੀ ਨਾਲ।', ur: 'ایک چھوٹے جانے پہچانے لمحے سے شروع کریں — ایک گلاس پانی یا پیاری تصویر — اپنی رفتار سے۔', ne: 'एउटा सानो चिनेको क्षणबाट सुरु गर्नुहोस् — एक गिलास पानी वा मायालु फोटो — आफ्नै गतिमा।' })
    : pk({ en: 'One item at a time, gently. A familiar memory in between can bring comfort.', as: 'এটা এটাকৈ, মৃদুভাৱে। মাজতে চিনাকি স্মৃতি এখনে আৰাম দিব পাৰে।', bn: 'একটি করে, মৃদুভাবে। মাঝে একটি চেনা স্মৃতি আরাম দিতে পারে।', hi: 'एक समय में एक, मृदुता से। बीच में कोई जानी-पहचानी याद आराम दे सकती है।', pa: 'ਇੱਕ ਵਾਰ ਵਿੱਚ ਇੱਕ, ਕੋਮਲਤਾ ਨਾਲ। ਵਿਚਕਾਰ ਕੋਈ ਜਾਣੀ ਯਾਦ ਆਰਾਮ ਦੇ ਸਕਦੀ ਹੈ।', ur: 'ایک وقت میں ایک، نرمی سے۔ درمیان میں کوئی جانی پہچانی یاد آرام دے سکتی ہے۔', ne: 'एक पटकमा एउटा, बिस्तारै। बीचमा चिनेको सम्झनाले आराम दिन सक्छ।' });

  const safeName = escape(patient.name);
  const safePref = escape(patient.preferredName || patient.name);
  const initial = escape((patient.preferredName||patient.name).slice(0,1));

  return `
  <section class="caregiver-overview animate-fade" aria-labelledby="cg-overview-title" style="display:flex;flex-direction:column;gap:18px;">

    <!-- Hero: Wellness at a glance (distinct from Activities header) -->
    <div class="cg-overview-hero" style="background:linear-gradient(135deg,#fff7ed 0%,#ffedd5 45%,#fffbeb 100%);border:1.5px solid #fed7aa;border-radius:22px;padding:20px 18px;position:relative;overflow:hidden;">
      <div style="position:absolute;right:-24px;top:-24px;width:120px;height:120px;background:radial-gradient(circle at 30% 30%,rgba(251,146,60,0.18),transparent 70%);pointer-events:none;"></div>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;position:relative;">
        <div style="flex:1;min-width:260px;">
          <div style="display:inline-flex;align-items:center;gap:6px;background:#ffffff;border:1px solid #fed7aa;color:#9a3412;font-size:0.72rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;padding:4px 10px;border-radius:999px;">${svg('shield',14)} ${pk({ en: 'Care Overview • Wellness at a Glance', as: 'যত্ন সাৰাংশ • সুস্থতা এক নজৰত', bn: 'যত্ন সারাংশ • সুস্থতা এক নজরে', hi: 'देखभाल सारांश • एक नज़र में कल्याण', pa: 'ਦੇਖਭਾਲ ਸਾਰ • ਇੱਕ ਨਜ਼ਰ ਵਿੱਚ ਤੰਦਰੁਸਤੀ', ur: 'نگہداشت خلاصہ • ایک نظر میں بہبود', ne: 'हेरचाह सारांश • एक झलकमा कल्याण' })}</div>
          <h1 id="cg-overview-title" style="margin:10px 0 4px;font-size:1.55rem;font-weight:900;color:#7c2d12;line-height:1.15;">${pk({ en: `Good day, caregiver — ${safePref} is calm today`, as: `শুভ দিন, যত্নকৰ্তা — ${safePref} আজি শান্ত হৈ আছে`, bn: `শুভ দিন, সেবাদানকারী — ${safePref} আজ শান্ত আছে`, hi: `शुभ दिन, देखभालकर्ता — ${safePref} आज शांत है`, pa: `ਸ਼ੁਭ ਦਿਨ, ਦੇਖਭਾਲਕਰਤਾ — ${safePref} ਅੱਜ ਸ਼ਾਂਤ ਹੈ`, ur: `خوش دن، نگہداشت کار — ${safePref} آج پرسکون ہے`, ne: `शुभ दिन, हेरचाहकर्ता — ${safePref} आज शान्त हुनुहुन्छ` })}</h1>
          <p style="margin:0;color:#9a3412;font-size:0.92rem;line-height:1.4;">${pk({ en: 'Supporting', as: 'সহায় কৰি আছে', bn: 'সহায়তা করছেন', hi: 'सहायता कर रहे हैं', pa: 'ਸਹਾਇਤਾ ਕਰ ਰਹੇ ਹੋ', ur: 'معاونت کر رہے ہیں', ne: 'सहयोग गर्दै' })} <strong>${safeName}</strong> &middot; ${pk({ en: 'Caregiver', as: 'যত্নকৰ্তা', bn: 'সেবাদানকারী', hi: 'देखभालकर्ता', pa: 'ਦੇਖਭਾਲਕਰਤਾ', ur: 'نگہداشت کار', ne: 'हेरचाहकर्ता' })}: ${escape(caregiverName)} &middot; ${escape(dateStr)}</p>
          <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
            <span style="display:inline-flex;align-items:center;gap:6px;background:${tone.bg};border:1px solid ${tone.color}22;color:${tone.color};font-weight:800;font-size:0.8rem;padding:5px 10px;border-radius:999px;"><span style="width:8px;height:8px;border-radius:50%;background:${tone.dot};display:inline-block;"></span>${escape(tone.label)}</span>
            <span style="display:inline-flex;align-items:center;gap:6px;background:#ffffff;border:1px solid #e7e5e4;color:#57534e;font-weight:700;font-size:0.8rem;padding:5px 10px;border-radius:999px;">${svg('clock',14)} ${done} / ${total} ${pk({ en: 'routine steps', as: 'টা নিয়ম', bn: 'টি রুটিন', hi: 'दिनचर्या', pa: 'ਰੁਟੀਨ', ur: 'معمول', ne: 'दिनचर्या' })} &middot; ${pct}%</span>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:12px;background:#ffffff;border:1px solid #fed7aa;border-radius:16px;padding:10px 14px;box-shadow:0 4px 14px rgba(124,45,18,0.06);">
          <div style="width:44px;height:44px;border-radius:50%;background:#083727;color:#fff;display:grid;place-items:center;font-weight:900;font-size:1.1rem;">${initial}</div>
          <div>
            <div style="font-weight:800;color:#1c1917;font-size:0.95rem;">${safePref}</div>
            <div style="font-size:0.78rem;color:#78716c;">${escape(patient.language||'as')} &middot; ${escape(patient.status||'active')}</div>
          </div>
          <div style="width:1px;height:36px;background:#f5f5f4;"></div>
          <div style="text-align:center;min-width:54px;">
            <div style="font-size:0.68rem;font-weight:800;letter-spacing:0.06em;color:#a8a29e;text-transform:uppercase;">${pk({ en: 'Notes', as: 'টোকা', bn: 'নোট', hi: 'नोट', pa: 'ਨੋਟ', ur: 'نوٹ', ne: 'टिपोट' })}</div>
            <div style="font-weight:900;color:#083727;font-size:1.05rem;">${notes.length}</div>
          </div>
        </div>
      </div>
      <div style="margin-top:14px;background:rgba(255,255,255,0.85);border:1px dashed #fdba74;border-radius:12px;padding:10px 12px;display:flex;align-items:center;gap:10px;font-size:0.84rem;color:#7c2d12;">
        <span style="font-size:1.1rem;">🌿</span>
        <span><strong>${pk({ en: 'Local-first & private', as: 'স্থানীয় আৰু ব্যক্তিগত', bn: 'স্থানীয় ও ব্যক্তিগত', hi: 'स्थानीय और निजी', pa: 'ਸਥਾਨਕ ਅਤੇ ਨਿੱਜੀ', ur: 'مقامی اور نجی', ne: 'स्थानीय र निजी' })}</strong> — ${pk({ en: 'all wellness signals stay on this device. This overview is a supportive summary, not a clinical assessment.', as: 'সকলো সুস্থতা সংকেত এই ডিভাইচতে থাকে। এই সাৰাংশ সহায়ক বাৰ্তা, চিকিৎসা মূল্যায়ন নহয়।', bn: 'সমস্ত সুস্থতা সংকেত এই ডিভাইসেই থাকে। এই সারাংশ সহায়ক বার্তা, চিকিৎসা মূল্যায়ন নয়।', hi: 'सभी कल्याण संकेत इसी डिवाइस पर रहते हैं। यह सारांश सहायक संदेश है, चिकित्सा मूल्यांकन नहीं।', pa: 'ਸਾਰੇ ਤੰਦਰੁਸਤੀ ਸੰਕੇਤ ਇਸੇ ਡਿਵਾਈਸ ਉੱਤੇ ਰਹਿੰਦੇ ਹਨ। ਇਹ ਸਾਰ ਸਹਾਇਕ ਸੁਨੇਹਾ ਹੈ, ਡਾਕਟਰੀ ਮੁਲਾਂਕਣ ਨਹੀਂ।', ur: 'تمام بہبود اشارے اسی ڈیوائس پر رہتے ہیں۔ یہ خلاصہ امدادی پیغام ہے، طبی جائزہ نہیں۔', ne: 'सबै कल्याण सङ्केत यही डिभाइसमा रहन्छ। यो सारांश सहयोगी सन्देश हो, चिकित्सा मूल्याङ्कन होइन।' })}</span>
      </div>
    </div>

    <!-- KPI Pulse: 4 distinct cards (NOT the routine list) -->
    <div class="cg-kpi-pulse" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;">
      <div style="background:#ffffff;border:1px solid #e7e5e4;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px;box-shadow:0 2px 10px rgba(0,0,0,0.03);">
        <div style="width:36px;height:36px;border-radius:10px;background:#f0fdf4;color:#0b6b44;display:grid;place-items:center;">${svg('check',18)}</div>
        <div style="font-size:0.72rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#78716c;">${pk({ en: 'Daily Adherence', as: 'দৈনিক পালন', bn: 'দৈনিক পালন', hi: 'दैनिक अनुपालन', pa: 'ਰੋਜ਼ਾਨਾ ਪਾਲਣਾ', ur: 'روزانہ پابندی', ne: 'दैनिक पालना' })}</div>
        <div style="display:flex;align-items:baseline;gap:6px;"><span style="font-size:1.55rem;font-weight:900;color:#083727;">${pct}%</span><span style="font-size:0.82rem;color:#57534e;font-weight:700;">${done}/${total} ${pk({ en: 'done', as: 'সম্পূৰ্ণ', bn: 'সম্পন্ন', hi: 'पूर्ण', pa: 'ਪੂਰਾ', ur: 'مکمل', ne: 'पूरा' })}</span></div>
        <div style="height:6px;background:#f5f5f4;border-radius:999px;overflow:hidden;"><div style="height:100%;width:${pct}%;background:#0b6b44;border-radius:999px;transition:width 0.4s;"></div></div>
      </div>
      <div style="background:#ffffff;border:1px solid #e7e5e4;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px;box-shadow:0 2px 10px rgba(0,0,0,0.03);">
        <div style="width:36px;height:36px;border-radius:10px;background:#fef3c7;color:#b45309;display:grid;place-items:center;">${svg('photo',18)}</div>
        <div style="font-size:0.72rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#78716c;">${pk({ en: 'Memories Cherished', as: 'মৰমৰ স্মৃতি', bn: 'প্রিয় স্মৃতি', hi: 'सहेजी यादें', pa: 'ਸੰਭਾਲੀਆਂ ਯਾਦਾਂ', ur: 'پیاری یادیں', ne: 'मायाका सम्झना' })}</div>
        <div style="display:flex;align-items:baseline;gap:6px;"><span style="font-size:1.55rem;font-weight:900;color:#083727;">${memories.length}</span><span style="font-size:0.82rem;color:#57534e;font-weight:700;">${pk({ en: 'kept for comfort', as: 'আৰামৰ বাবে ৰখা', bn: 'আরামের জন্য রাখা', hi: 'आराम के लिए रखी', pa: 'ਆਰਾਮ ਲਈ ਰੱਖੀਆਂ', ur: 'آرام کے لیے رکھی', ne: 'आरामका लागि राखिएको' })}</span></div>
        <div style="font-size:0.78rem;color:#a8a29e;">${memories.slice(0,1).map(m=>escape(m.title)).join('') || pk({ en: 'Add a familiar photo', as: 'চিনাকি ফটো যোগ কৰক', bn: 'চেনা ছবি যোগ করুন', hi: 'जानी-पहचानी फोटो जोड़ें', pa: 'ਜਾਣੀ-ਪਛਾਣੀ ਫੋਟੋ ਸ਼ਾਮਲ ਕਰੋ', ur: 'جانی پہچانی تصویر شامل کریں', ne: 'चिनेजानेको फोटो थप्नुहोस्' })}</div>
      </div>
      <div style="background:#ffffff;border:1px solid #e7e5e4;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px;box-shadow:0 2px 10px rgba(0,0,0,0.03);">
        <div style="width:36px;height:36px;border-radius:10px;background:#e0f2fe;color:#0369a1;display:grid;place-items:center;">${svg('activity',18)}</div>
        <div style="font-size:0.72rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#78716c;">${pk({ en: 'Gentle Moments Today', as: 'আজিৰ মৃদু মুহূৰ্ত', bn: 'আজকের মৃদু মুহূর্ত', hi: 'आज के मृदु पल', pa: 'ਅੱਜ ਦੇ ਕੋਮਲ ਪਲ', ur: 'آج کے نرم لمحے', ne: 'आजका कोमल क्षण' })}</div>
        <div style="display:flex;align-items:baseline;gap:6px;"><span style="font-size:1.55rem;font-weight:900;color:#083727;">${todayMoments}</span><span style="font-size:0.82rem;color:#57534e;font-weight:700;">${pk({ en: 'recorded', as: 'ৰেকৰ্ড', bn: 'রেকর্ড', hi: 'दर्ज', pa: 'ਦਰਜ', ur: 'درج', ne: 'रेकर्ड' })}</span></div>
        <div style="font-size:0.78rem;color:#a8a29e;">${todayMoments ? pk({ en: 'Calm engagement logged', as: 'শান্ত অংশগ্ৰহণ ৰেকৰ্ড', bn: 'শান্ত অংশগ্রহণ রেকর্ড', hi: 'शांत जुड़ाव दर्ज', pa: 'ਸ਼ਾਂਤ ਜੁੜਾਅ ਦਰਜ', ur: 'پرسکون شمولیت درج', ne: 'शान्त सहभागिता दर्ता' }) : pk({ en: 'No moments yet — start gently', as: 'এতিয়ালৈকে নাই — মৃদুভাৱে আৰম্ভ কৰক', bn: 'এখনও হয়নি — মৃদুভাবে শুরু করুন', hi: 'अभी तक नहीं — मृदुता से शुरू करें', pa: 'ਅਜੇ ਤੱਕ ਨਹੀਂ — ਕੋਮਲਤਾ ਨਾਲ ਸ਼ੁਰੂ ਕਰੋ', ur: 'ابھی تک نہیں — نرمی سے شروع کریں', ne: 'अहिलेसम्म छैन — बिस्तारै सुरु गर्नुहोस्' })}</div>
      </div>
      <div style="background:#ffffff;border:1px solid #e7e5e4;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px;box-shadow:0 2px 10px rgba(0,0,0,0.03);">
        <div style="width:36px;height:36px;border-radius:10px;background:#fce7f3;color:#be185d;display:grid;place-items:center;">${svg('heart',18)}</div>
        <div style="font-size:0.72rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#78716c;">${pk({ en: 'Comfort Tone', as: 'আৰামৰ সুৰ', bn: 'আরামের সুর', hi: 'आराम का स्वर', pa: 'ਆਰਾਮ ਦਾ ਸੁਰ', ur: 'آرام کا لہجہ', ne: 'आरामको स्वर' })}</div>
        <div style="font-size:1.05rem;font-weight:900;color:${tone.color};">${escape(insight.title)}</div>
        <div style="font-size:0.78rem;color:#78716c;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${escape(insight.body)}</div>
      </div>
    </div>

    <!-- Middle: Wellness Pulse + Daily Rhythm (2-col, distinct from Activities columns) -->
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;">
      <!-- Wellness pulse: visual timeline, not a simple list -->
      <section aria-labelledby="rhythm-title" style="background:#ffffff;border:1px solid #e7e5e4;border-radius:16px;padding:16px;box-shadow:0 2px 10px rgba(0,0,0,0.03);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h2 id="rhythm-title" style="margin:0;font-size:1.05rem;font-weight:900;color:#1c1917;display:flex;align-items:center;gap:8px;">${svg('sun',18)} ${pk({ en: "Today's Gentle Rhythm", as: 'আজিৰ মৃদু ছন্দ', bn: 'আজকের মৃদু ছন্দ', hi: 'आज की मृदु लय', pa: 'ਅੱਜ ਦੀ ਕੋਮਲ ਤਾਲ', ur: 'آج کی نرم آہنگ', ne: 'आजको कोमल लय' })}</h2>
          <span style="font-size:0.72rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;background:#f5f5f4;border:1px solid #e7e5e4;color:#57534e;padding:4px 8px;border-radius:999px;">${sorted.length} ${pk({ en: 'steps', as: 'টা খোজ', bn: 'টি ধাপ', hi: 'चरण', pa: 'ਕਦਮ', ur: 'اقدام', ne: 'पाइला' })}</span>
        </div>
        <div class="cg-timeline">
          ${sorted.length ? sorted.map((t, idx)=>{
            const isDone = t.status==='done';
            const time = escape(t.due || pk({ en: 'Any time', as: 'যিকোনো সময়', bn: 'যেকোনো সময়', hi: 'कभी भी', pa: 'ਕਦੇ ਵੀ', ur: 'کبھی بھی', ne: 'जुनसुकै बेला' }));
            const isNext = !isDone && (idx === 0 || sorted[idx-1]?.status === 'done');
            const stepIcon = t.title.toLowerCase().includes('tea') ? '🫖' : (t.title.toLowerCase().includes('water') ? '💧' : (t.title.toLowerCase().includes('walk') ? '🚶' : '🌿'));
            return `
            <div class="cg-timeline-step">
              <div class="cg-timeline-node ${isDone ? 'cg-timeline-node--active' : ''}" style="${isDone ? 'background:#059669;color:#fff;border-color:#059669;' : (isNext ? 'border-color:#f59e0b;background:#fffbeb;color:#b45309;' : 'border-color:#cbd5e1;background:#fff;color:#94a3b8;')}">
                ${isDone ? '✓' : (isNext ? '▶' : '○')}
              </div>
              <div class="cg-timeline-content" style="${isDone ? 'background:#f0fdf4;border-color:#86efac;' : (isNext ? 'background:#ffffff;border-color:#f59e0b;box-shadow:0 3px 12px rgba(245,158,11,0.1);' : 'background:#f8fafc;border-color:#e2e8f0;')}">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <div style="display:flex;align-items:center;gap:8px;">
                    <span style="font-size:1.15rem;">${stepIcon}</span>
                    <div>
                      <strong style="color:#0f172a;font-size:0.92rem;display:block;">${escape(t.title)}</strong>
                      <span style="font-size:0.78rem;color:#64748b;">${escape(t.detail||pk({ en: 'Gentle part of today', as: 'আজিৰ মৃদু অংশ', bn: 'আজকের মৃদু অংশ', hi: 'आज का मृदु भाग', pa: 'ਅੱਜ ਦਾ ਕੋਮਲ ਹਿੱਸਾ', ur: 'آج کا نرم حصہ', ne: 'आजको कोमल अंश' }))}</span>
                    </div>
                  </div>
                  <div style="text-align:right;flex-shrink:0;">
                    <span style="font-size:0.75rem;font-weight:800;color:${isDone?'#059669':'#64748b'};background:#ffffff;border:1px solid ${isDone?'#86efac':'#cbd5e1'};padding:2px 8px;border-radius:999px;">${time}</span>
                    <div style="font-size:0.7rem;font-weight:700;color:${isDone?'#059669':(isNext?'#d97706':'#94a3b8')};margin-top:3px;">
                      ${isDone ? pk({ en: 'Acknowledged', as: 'স্বীকৃত', bn: 'স্বীকৃত', hi: 'स्वीकृत', pa: 'ਸਵੀਕਾਰ', ur: 'تسلیم شدہ', ne: 'स्वीकृत' }) : (isNext ? pk({ en: 'Next gentle step', as: 'পৰৱৰ্তী খোজ', bn: 'পরবর্তী ধাপ', hi: 'अगला कदम', pa: 'ਅਗਲਾ ਕਦਮ', ur: 'اگلا قدم', ne: 'अर्को पाइला' }) : pk({ en: 'Awaiting', as: 'অপেক্ষাত', bn: 'অপেক্ষায়', hi: 'प्रतीक्षारत', pa: 'ਉਡੀਕ ਵਿੱਚ', ur: 'منتظر', ne: 'प्रतीक्षामा' }))}
                    </div>
                  </div>
                </div>
              </div>
            </div>`;
          }).join('') : `<p style="margin:8px 0;color:#78716c;font-size:0.88rem;">${pk({ en: 'No routine steps yet. Add a gentle, familiar activity in Activities.', as: 'এতিয়ালৈকে কোনো নিয়ম নাই। Activities ত মৃদু চিনাকি কাম যোগ কৰক।', bn: 'এখনও কোনো রুটিন নেই। Activities-এ মৃদু চেনা কাজ যোগ করুন।', hi: 'अभी तक कोई दिनचर्या नहीं। Activities में मृदु जाना-पहचाना काम जोड़ें।', pa: 'ਅਜੇ ਤੱਕ ਕੋਈ ਰੁਟੀਨ ਨਹੀਂ। Activities ਵਿੱਚ ਕੋਮਲ ਜਾਣਿਆ ਕੰਮ ਸ਼ਾਮਲ ਕਰੋ।', ur: 'ابھی تک کوئی معمول نہیں۔ Activities میں نرم جانا پہچانا کام شامل کریں۔', ne: 'अहिलेसम्म कुनै दिनचर्या छैन। Activities मा कोमल चिनेको काम थप्नुहोस्।' })}</p>`}
        </div>
        <div style="margin-top:12px;display:flex;gap:8px;">
          <button class="text-action" data-route="care" style="flex:1;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;font-weight:800;padding:8px 10px;border-radius:10px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;">${svg('clock',14)} ${pk({ en: 'Manage routine in Activities →', as: 'Activities ত নিয়ম পৰিচালনা →', bn: 'Activities-এ রুটিন পরিচালনা →', hi: 'Activities में दिनचर्या प्रबंधित करें →', pa: 'Activities ਵਿੱਚ ਰੁਟੀਨ ਦਾ ਪ੍ਰਬੰਧਨ →', ur: 'Activities میں معمول کا انتظام →', ne: 'Activities मा दिनचर्या व्यवस्थापन →' })}</button>
        </div>
      </section>

      <!-- Wellness pulse & next step (different from Supportive update card) -->
      <section aria-labelledby="pulse-title" style="background:#ffffff;border:1px solid #e7e5e4;border-radius:16px;padding:16px;box-shadow:0 2px 10px rgba(0,0,0,0.03);display:flex;flex-direction:column;gap:12px;">
        <h2 id="pulse-title" style="margin:0;font-size:1.05rem;font-weight:900;color:#1c1917;display:flex;align-items:center;gap:8px;">${svg('spark',18)} ${pk({ en: 'Wellness Pulse & Next Gentle Step', as: 'সুস্থতা স্পন্দন আৰু পৰৱৰ্তী মৃদু খোজ', bn: 'সুস্থতা স্পন্দন ও পরবর্তী মৃদু পদক্ষেপ', hi: 'कल्याण स्पंदन और अगला मृदु कदम', pa: 'ਤੰਦਰੁਸਤੀ ਧੜਕਣ ਅਤੇ ਅਗਲਾ ਕੋਮਲ ਕਦਮ', ur: 'بہبود نبض اور اگلا نرم قدم', ne: 'कल्याण स्पन्दन र अर्को कोमल पाइला' })}</h2>
        <div style="background:${tone.bg};border:1px solid ${tone.color}22;border-radius:14px;padding:12px 14px;">
          <div style="font-weight:900;color:${tone.color};font-size:0.92rem;display:flex;align-items:center;gap:8px;"><span style="width:8px;height:8px;border-radius:50%;background:${tone.dot};display:inline-block;"></span>${escape(insight.title)}</div>
          <p style="margin:6px 0 0;color:#44403c;font-size:0.88rem;line-height:1.5;">${escape(insight.body)}</p>
        </div>
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:14px;padding:12px 14px;">
          <div style="font-size:0.75rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#92400e;display:flex;align-items:center;gap:6px;">${svg('heart',14)} ${pk({ en: 'Suggested next moment', as: 'পৰামৰ্শিত পৰৱৰ্তী মুহূৰ্ত', bn: 'প্রস্তাবিত পরবর্তী মুহূর্ত', hi: 'सुझाया अगला पल', pa: 'ਸੁਝਾਇਆ ਅਗਲਾ ਪਲ', ur: 'تجویز کردہ اگلا لمحہ', ne: 'सुझाव गरिएको अर्को क्षण' })}</div>
          <p style="margin:6px 0 0;color:#78350f;font-size:0.88rem;line-height:1.5;">${escape(nextSuggestion)}</p>
          <p style="margin:8px 0 0;color:#a16207;font-size:0.75rem;font-style:italic;">${pk({ en: 'Wellness adaptation only — not a clinical assessment. Celebrate small moments.', as: 'কেৱল সুস্থতা অভিযোজন — চিকিৎসা মূল্যায়ন নহয়। সৰু মুহূৰ্তবোৰ উদযাপন কৰক।', bn: 'শুধু সুস্থতা অভিযোজন — চিকিৎসা মূল্যায়ন নয়। ছোট মুহূর্তগুলো উদযাপন করুন।', hi: 'केवल कल्याण अनुकूलन — चिकित्सा मूल्यांकन नहीं। छोटे पलों का जश्न मनाएँ।', pa: 'ਕੇਵਲ ਤੰਦਰੁਸਤੀ ਅਨੁਕੂਲਨ — ਡਾਕਟਰੀ ਮੁਲਾਂਕਣ ਨਹੀਂ। ਛੋਟੇ ਪਲਾਂ ਦਾ ਜਸ਼ਨ ਮਨਾਓ।', ur: 'صرف بہبود موافقت — طبی جائزہ نہیں۔ چھوٹے لمحوں کا جشن منائیں۔', ne: 'केवल कल्याण अनुकूलन — चिकित्सा मूल्याङ्कन होइन। साना क्षणहरू मनाउनुहोस्।' })}</p>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button data-route="companion" style="background:#f0fdf4;border:1px solid #bbf7d0;color:#065f46;font-weight:800;padding:10px;border-radius:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">${svg('photo',14)} ${pk({ en: 'Open Memories', as: 'স্মৃতি খোলক', bn: 'স্মৃতি খুলুন', hi: 'यादें खोलें', pa: 'ਯਾਦਾਂ ਖੋਲ੍ਹੋ', ur: 'یادیں کھولیں', ne: 'सम्झना खोल्नुहोस्' })}</button>
          <button data-route="progress" style="background:#ffffff;border:1px solid #e7e5e4;color:#44403c;font-weight:800;padding:10px;border-radius:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">${svg('activity',14)} ${pk({ en: 'View Progress', as: 'অগ্ৰগতি চাওক', bn: 'অগ্রগতি দেখুন', hi: 'प्रगति देखें', pa: 'ਤਰੱਕੀ ਦੇਖੋ', ur: 'ترقی دیکھیں', ne: 'प्रगति हेर्नुहोस्' })}</button>
        </div>
        ${memories.length? `
        <div>
          <div style="font-size:0.75rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#78716c;margin-bottom:6px;">${pk({ en: 'Cherished glimpse', as: 'মৰমৰ আভাস', bn: 'প্রিয় ঝলক', hi: 'प्यारी झलक', pa: 'ਪਿਆਰੀ ਝਲਕ', ur: 'پیاری جھلک', ne: 'मायालु झलक' })}</div>
          <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:2px;">
            ${memories.slice(0,3).map(m=>`
              <button data-action="open-memory" data-memory-id="${escape(m.id)}" style="flex:0 0 96px;background:#fafaf9;border:1px solid #e7e5e4;border-radius:12px;overflow:hidden;padding:0;cursor:pointer;text-align:left;">
                <img src="${escape(m.image)}" alt="${escape(m.title)}" style="width:100%;height:64px;object-fit:cover;display:block;" loading="lazy" decoding="async" onerror="this.style.display='none'">
                <div style="padding:6px 8px;font-size:0.75rem;font-weight:700;color:#1c1917;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escape(m.title)}</div>
              </button>
            `).join('')}
          </div>
        </div>` : ''}
      </section>
    </div>

    <!-- Bottom: Family Care Circle (different from Recent activity) -->
    <section aria-labelledby="circle-title" style="background:#ffffff;border:1px solid #e7e5e4;border-radius:16px;padding:16px;box-shadow:0 2px 10px rgba(0,0,0,0.03);">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
        <h2 id="circle-title" style="margin:0;font-size:1.05rem;font-weight:900;color:#1c1917;display:flex;align-items:center;gap:8px;">${svg('users',18)} ${pk({ en: 'Family Care Circle', as: 'পৰিয়াল যত্ন চক্ৰ', bn: 'পারিবারিক যত্ন চক্র', hi: 'पारिवारिक देखभाल चक्र', pa: 'ਪਰਿਵਾਰਕ ਦੇਖਭਾਲ ਘੇਰਾ', ur: 'خاندانی نگہداشت حلقہ', ne: 'पारिवारिक हेरचाह चक्र' })}</h2>
        <span style="font-size:0.72rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;background:#f0fdf4;border:1px solid #bbf7d0;color:#166534;padding:4px 8px;border-radius:999px;">${pk({ en: 'Private & on-device', as: 'ব্যক্তিগত আৰু ডিভাইচত', bn: 'ব্যক্তিগত ও ডিভাইসে', hi: 'निजी और डिवाइस पर', pa: 'ਨਿੱਜੀ ਅਤੇ ਡਿਵਾਈਸ ਉੱਤੇ', ur: 'نجی اور ڈیوائس پر', ne: 'निजी र डिभाइसमा' })}</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">
        <div style="background:#fafaf9;border:1px solid #e7e5e4;border-radius:14px;padding:14px;">
          <div style="font-size:0.82rem;font-weight:800;color:#1c1917;display:flex;align-items:center;gap:6px;">${svg('message',14)} ${pk({ en: 'Care Notes', as: 'যত্ন টোকা', bn: 'যত্ন নোট', hi: 'देखभाल नोट', pa: 'ਦੇਖਭਾਲ ਨੋਟ', ur: 'نگہداشت نوٹ', ne: 'हेरचाह टिपोट' })}</div>
          <p style="margin:6px 0 10px;color:#57534e;font-size:0.84rem;line-height:1.4;">${notes.length ? escape(notes[0].text || notes[0].body || pk({ en: 'A note is saved for today.', as: 'আজিৰ বাবে টোকা ৰখা হৈছে।', bn: 'আজকের জন্য নোট রাখা হয়েছে।', hi: 'आज के लिए नोट रखा गया है।', pa: 'ਅੱਜ ਲਈ ਨੋਟ ਰੱਖਿਆ ਗਿਆ ਹੈ।', ur: 'آج کے لیے نوٹ رکھا گیا ہے۔', ne: 'आजका लागि टिपोट राखिएको छ।' })) : pk({ en: 'No notes yet — jot a gentle observation for the family.', as: 'এতিয়ালৈকে টোকা নাই — পৰিয়ালৰ বাবে মৃদু পৰ্যবেক্ষণ লিখক।', bn: 'এখনও নোট নেই — পরিবারের জন্য মৃদু পর্যবেক্ষণ লিখুন।', hi: 'अभी तक कोई नोट नहीं — परिवार के लिए मृदु अवलोकन लिखें।', pa: 'ਅਜੇ ਤੱਕ ਕੋਈ ਨੋਟ ਨਹੀਂ — ਪਰਿਵਾਰ ਲਈ ਕੋਮਲ ਨਿਰੀਖਣ ਲਿਖੋ।', ur: 'ابھی تک کوئی نوٹ نہیں — خاندان کے لیے نرم مشاہدہ لکھیں۔', ne: 'अहिलेसम्म टिपोट छैन — परिवारका लागि कोमल अवलोकन लेख्नुहोस्।' })}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <span style="font-size:0.75rem;background:#ffffff;border:1px solid #e7e5e4;padding:4px 8px;border-radius:999px;color:#57534e;">${notes.length} ${pk({ en: 'saved', as: 'সংৰক্ষিত', bn: 'সংরক্ষিত', hi: 'सहेजा गया', pa: 'ਸੰਭਾਲਿਆ', ur: 'محفوظ', ne: 'सुरक्षित' })}</span>
            <span style="font-size:0.75rem;background:#ffffff;border:1px solid #e7e5e4;padding:4px 8px;border-radius:999px;color:#57534e;">${escape(patient.preferences?.notes ? pk({ en: 'Has routine notes', as: 'নিয়মৰ টোকা আছে', bn: 'রুটিন নোট আছে', hi: 'दिनचर्या नोट हैं', pa: 'ਰੁਟੀਨ ਨੋਟ ਹਨ', ur: 'معمول نوٹ ہیں', ne: 'दिनचर्या टिपोट छ' }) : pk({ en: 'No routine notes', as: 'নিয়মৰ টোকা নাই', bn: 'রুটিন নোট নেই', hi: 'कोई दिनचर्या नोट नहीं', pa: 'ਕੋਈ ਰੁਟੀਨ ਨੋਟ ਨਹੀਂ', ur: 'کوئی معمول نوٹ نہیں', ne: 'कुनै दिनचर्या टिपोट छैन' }))}</span>
          </div>
        </div>
        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px;">
          <div style="font-size:0.82rem;font-weight:800;color:#065f46;display:flex;align-items:center;gap:6px;">${svg('heart',14)} ${pk({ en: 'Hydration & Comfort', as: 'পানী আৰু আৰাম', bn: 'জল ও আরাম', hi: 'जल एवं आराम', pa: 'ਪਾਣੀ ਅਤੇ ਆਰਾਮ', ur: 'پانی اور آرام', ne: 'पानी र आराम' })}</div>
          <div style="display:flex;gap:8px;">
            <div style="flex:1;background:#ffffff;border:1px solid #bbf7d0;border-radius:10px;padding:10px;text-align:center;">
              <div style="font-size:0.68rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#6b7280;">${pk({ en: 'Water', as: 'পানী', bn: 'জল', hi: 'पानी', pa: 'ਪਾਣੀ', ur: 'پانی', ne: 'पानी' })}</div>
              <div style="font-weight:900;color:#065f46;margin-top:2px;">${tasks.some(t=>t.title.toLowerCase().includes('water') && t.status==='done') ? pk({ en: '✓ Taken', as: '✓ লোৱা হ’ল', bn: '✓ নেওয়া হয়েছে', hi: '✓ लिया गया', pa: '✓ ਲਿਆ ਗਿਆ', ur: '✓ لیا گیا', ne: '✓ लिइयो' }) : pk({ en: 'Gentle nudge', as: 'মৃদু সোঁৱৰণি', bn: 'মৃদু স্মরণ', hi: 'मृदु याद', pa: 'ਕੋਮਲ ਯਾਦ', ur: 'نرم یاد', ne: 'कोमल सम्झना' })}</div>
            </div>
            <div style="flex:1;background:#ffffff;border:1px solid #bbf7d0;border-radius:10px;padding:10px;text-align:center;">
              <div style="font-size:0.68rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#6b7280;">${pk({ en: 'Medicine', as: 'ঔষধ', bn: 'ওষুধ', hi: 'दवा', pa: 'ਦਵਾਈ', ur: 'دوا', ne: 'औषधि' })}</div>
              <div style="font-weight:900;color:#065f46;margin-top:2px;">${tasks.some(t=>t.title.toLowerCase().includes('medicine') && t.status==='done') ? pk({ en: '✓ Done', as: '✓ হ’ল', bn: '✓ হয়েছে', hi: '✓ हो गई', pa: '✓ ਹੋ ਗਈ', ur: '✓ ہو گئی', ne: '✓ भयो' }) : pk({ en: 'As arranged', as: 'ব্যৱস্থা মতে', bn: 'ব্যবস্থা মতো', hi: 'व्यवस्था अनुसार', pa: 'ਪ੍ਰਬੰਧ ਅਨੁਸਾਰ', ur: 'انتظام کے مطابق', ne: 'व्यवस्था अनुसार' })}</div>
            </div>
          </div>
          <div style="font-size:0.75rem;color:#065f46;background:#ffffff;border:1px dashed #86efac;padding:6px 8px;border-radius:8px;text-align:center;">🌿 ${pk({ en: 'All signals stay on this device', as: 'সকলো সংকেত এই ডিভাইচতে থাকে', bn: 'সমস্ত সংকেত এই ডিভাইসেই থাকে', hi: 'सभी संकेत इसी डिवाइस पर रहते हैं', pa: 'ਸਾਰੇ ਸੰਕੇਤ ਇਸੇ ਡਿਵਾਈਸ ਉੱਤੇ ਰਹਿੰਦੇ ਹਨ', ur: 'تمام اشارے اسی ڈیوائس پر رہتے ہیں', ne: 'सबै सङ्केत यही डिभाइसमा रहन्छ' })}</div>
        </div>
        <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px;">
          <div style="font-size:0.82rem;font-weight:800;color:#9a3412;">${pk({ en: 'Quick family actions', as: 'দ্ৰুত পাৰিবাৰিক কাৰ্য', bn: 'দ্রুত পারিবারিক কাজ', hi: 'त्वरित पारिवारिक कार्य', pa: 'ਤੁਰੰਤ ਪਰਿਵਾਰਕ ਕਾਰਵਾਈਆਂ', ur: 'فوری خاندانی اقدامات', ne: 'द्रुत पारिवारिक कार्य' })}</div>
          <button data-action="share-digest" style="background:#25d366;border:1px solid #16a34a;color:#ffffff;font-weight:800;padding:10px;border-radius:10px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">${svg('message',14)} ${pk({ en: 'Share WhatsApp Digest', as: 'ৱাটছএপ সাৰাংশ পঠাওক', bn: 'হোয়াটসঅ্যাপ সারাংশ পাঠান', hi: 'व्हाट्सएप सारांश भेजें', pa: 'ਵਟਸਐਪ ਸਾਰ ਭੇਜੋ', ur: 'واٹس ایپ خلاصہ بھیجیں', ne: 'ह्वाट्सएप सारांश पठाउनुहोस्' })}</button>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button data-action="open-task-form" style="background:#ffffff;border:1px solid #fed7aa;color:#9a3412;font-weight:700;padding:8px;border-radius:10px;cursor:pointer;">+ ${pk({ en: 'Routine', as: 'নিয়ম', bn: 'রুটিন', hi: 'दिनचर्या', pa: 'ਰੁਟੀਨ', ur: 'معمول', ne: 'दिनचर्या' })}</button>
            <button data-action="open-memory-form" style="background:#ffffff;border:1px solid #fed7aa;color:#9a3412;font-weight:700;padding:8px;border-radius:10px;cursor:pointer;">+ ${pk({ en: 'Memory', as: 'স্মৃতি', bn: 'স্মৃতি', hi: 'याद', pa: 'ਯਾਦ', ur: 'یاد', ne: 'सम्झना' })}</button>
          </div>
          <button data-route="care-multi" style="background:#ffffff;border:1px solid #fed7aa;color:#9a3412;font-weight:700;padding:8px;border-radius:10px;cursor:pointer;">👥 ${pk({ en: 'All patients', as: 'সকলো ৰোগী', bn: 'সব রোগী', hi: 'सभी रोगी', pa: 'ਸਾਰੇ ਮਰੀਜ਼', ur: 'تمام مریض', ne: 'सबै बिरामी' })}</button>
        </div>
      </div>
      <div style="margin-top:12px;background:#fafaf9;border:1px solid #f5f5f4;border-radius:10px;padding:8px 12px;font-size:0.74rem;color:#78716c;display:flex;gap:8px;align-items:center;">
        <span style="font-weight:800;color:#57534e;white-space:nowrap;">${pk({ en: 'Also in Activities:', as: 'Activities তো আছে:', bn: 'Activities-তেও আছে:', hi: 'Activities में भी:', pa: 'Activities ਵਿੱਚ ਵੀ:', ur: 'Activities میں بھی:', ne: 'Activities मा पनि:' })}</span>
        <span>${pk({ en: 'Full routine list, memory library & recent activity feed — open', as: 'সম্পূৰ্ণ নিয়ম তালিকা, স্মৃতি ভঁৰাল আৰু শেহতীয়া কাৰ্যকলাপ — খোলক', bn: 'সম্পূর্ণ রুটিন তালিকা, স্মৃতি ভাণ্ডার ও সাম্প্রতিক কার্যকলাপ — খুলুন', hi: 'पूरी दिनचर्या सूची, स्मृति लाइब्रेरी और हाल की गतिविधि — खोलें', pa: 'ਪੂਰੀ ਰੁਟੀਨ ਸੂਚੀ, ਯਾਦ ਲਾਇਬ੍ਰੇਰੀ ਅਤੇ ਹਾਲ ਦੀ ਗਤੀਵਿਧੀ — ਖੋਲ੍ਹੋ', ur: 'مکمل معمول فہرست، یاد لائبریری اور حالیہ سرگرمی — کھولیں', ne: 'पूरा दिनचर्या सूची, स्मृति पुस्तकालय र भर्खरको क्रियाकलाप — खोल्नुहोस्' })} <button data-route="care" style="background:none;border:none;color:#0b6b44;font-weight:800;cursor:pointer;padding:0;text-decoration:underline;">${pk({ en: 'Activities', as: 'কাৰ্যকলাপ', bn: 'কার্যক্রম', hi: 'गतिविधियां', pa: 'ਗਤੀਵਿਧੀਆਂ', ur: 'سرگرمیاں', ne: 'क्रियाकलाप' })}</button> ${pk({ en: 'to manage them.', as: 'পৰিচালনা কৰিবলৈ।', bn: 'পরিচালনা করতে।', hi: 'प्रबंधित करने के लिए।', pa: 'ਦਾ ਪ੍ਰਬੰਧਨ ਕਰਨ ਲਈ।', ur: 'کا انتظام کرنے کے لیے۔', ne: 'व्यवस्थापन गर्न।' })}</span>
      </div>
    </section>

  </section>
  `;
}
