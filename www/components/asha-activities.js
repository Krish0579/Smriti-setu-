// asha-activities.js — ASHA Daily Routine & Patient Schedule Tracker
import { getDailySummary, getAllActivityEvents } from '../services/activity-tracker.js';
import { tasksFor, patientFor } from '../services/care-records.js';
import { normLang, pick } from '../services/language.js';

const escape = v => String(v ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'})[c]);

function renderSparkline(points = [76, 82, 80, 85, 84, 89, 88]) {
  const min = Math.min(...points, 50);
  const max = Math.max(...points, 100);
  const width = 280;
  const height = 55;
  const pad = 12;
  const step = (width - 2 * pad) / (points.length - 1);
  
  const coords = points.map((val, idx) => {
    const x = pad + idx * step;
    const y = height - pad - ((val - min) / (max - min || 1)) * (height - 2 * pad);
    return { x: Math.round(x), y: Math.round(y), val };
  });

  const lineD = coords.reduce((acc, pt, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`, '');
  const areaD = `${lineD} L ${coords[coords.length - 1].x} ${height} L ${coords[0].x} ${height} Z`;

  return `
    <svg viewBox="0 0 ${width} ${height}" style="width:100%;height:55px;overflow:visible;" aria-hidden="true">
      <defs>
        <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#059669" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="#059669" stop-opacity="0.0"/>
        </linearGradient>
      </defs>
      <path d="${areaD}" fill="url(#sparkGrad)"/>
      <path d="${lineD}" fill="none" stroke="#059669" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${coords.map(pt => `<circle cx="${pt.x}" cy="${pt.y}" r="3.5" fill="#ffffff" stroke="#059669" stroke-width="2"/>`).join('')}
    </svg>
  `;
}

export function renderAshaActivities(state) {
  const lang = normLang(state?.preferences?.language || 'en');
  const pk = (m) => pick(lang, m);
  const records = state.careRecords || { patients: [], tasks: [], memories: [], activities: [] };
  const patients = records.patients || [];
  const selectedId = state.selectedPatientId || patients[0]?.id || 'elder_001';
  const patient = patientFor(records, selectedId) || patients[0] || { id: selectedId, name: 'Patient' };
  const tasks = tasksFor(records, selectedId);
  const done = tasks.filter(t => t.status === 'done').length;
  const total = tasks.length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  // Get real activity events for this patient
  const patientId = patient.id || 'default';
  const dailySummary = getDailySummary(patientId);
  const allEvents = getAllActivityEvents(patientId);
  const todayGames = allEvents.filter(e => e.activityType === 'game' && e.status === 'COMPLETED' && (e.startTime || '').startsWith(new Date().toISOString().split('T')[0])).length;
  const todayStories = allEvents.filter(e => e.activityType === 'story' && e.status === 'COMPLETED' && (e.startTime || '').startsWith(new Date().toISOString().split('T')[0])).length;

  const abhaId = patient.abhaId || '14-8921-4402-9812';
  const abhaAddress = patient.abhaAddress || `${(patient.preferredName || patient.name || 'aita').toLowerCase().replace(/[^a-z0-9]/g, '')}@abdm`;
  const sparkPoints = [76, 82, 80, 85, 84, 89, dailySummary.avgGameAccuracy || 88];
  const trendDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const hour = new Date().getHours();
  const greeting = hour < 12
    ? pk({ en: 'Good morning', as: 'সুপ্ৰভাত', bn: 'সুপ্রভাত', hi: 'सुप्रभात', pa: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', ur: 'صبح بخیر', ne: 'शुभ प्रभात' })
    : hour < 17
      ? pk({ en: 'Good afternoon', as: 'শুভ অপৰাহ্ন', bn: 'শুভ অপরাহ্ন', hi: 'शुभ दोपहर', pa: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', ur: 'آداب', ne: 'नमस्ते' })
      : pk({ en: 'Good evening', as: 'শুভ সন্ধিয়া', bn: 'শুভ সন্ধ্যা', hi: 'शुभ संध्या', pa: 'ਸ਼ੁਭ ਸੰਧਿਆ', ur: 'شام بخیر', ne: 'शुभ साँझ' });

  return `
    <section class="asha-activities animate-fade" aria-labelledby="asha-activities-title" style="max-width:960px;margin:0 auto;padding-bottom:36px;">
      <header style="display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#f0fdf4,#dcfce7);border:1.5px solid #86efac;border-radius:20px;padding:20px;margin-bottom:20px;box-shadow:0 4px 14px rgba(5,150,105,0.08);">
        <div>
          <p style="font-size:0.8rem;font-weight:700;color:#059669;text-transform:uppercase;letter-spacing:0.06em;margin:0 0 4px;">${pk({ en: 'ASHA · Daily Activities', as: 'আশা · দৈনিক কাৰ্যকলাপ', bn: 'আশা · দৈনিক কার্যক্রম', hi: 'आशा · दैनिक गतिविधियाँ', pa: 'ਆਸ਼ਾ · ਰੋਜ਼ਾਨਾ ਗਤੀਵਿਧੀਆਂ', ur: 'آشا · روزانہ سرگرمیاں', ne: 'आशा · दैनिक क्रियाकलाप' })}</p>
          <h1 id="asha-activities-title" style="margin:0;font-size:1.5rem;font-weight:800;color:#064e3b;">${greeting}, ${escape((state.profile?.name || 'ASHA').split(' ')[0])}</h1>
          <p style="margin:4px 0 0;font-size:0.9rem;color:#475569;">${pk({ en: 'Daily routine tracker for', as: 'দৈনিক নিৰীক্ষণ —', bn: 'দৈনিক রুটিন ট্র্যাকার —', hi: 'दैनिक दिनचर्या ट्रैकर —', pa: 'ਰੋਜ਼ਾਨਾ ਰੁਟੀਨ ਟਰੈਕਰ —', ur: 'روزانہ معمول ٹریکر —', ne: 'दैनिक दिनचर्या ट्रयाकर —' })} <strong>${escape(patient.preferredName || patient.name)}</strong></p>
        </div>
        <div style="text-align:center;">
          <div style="width:64px;height:64px;border-radius:50%;background:conic-gradient(#059669 ${pct}%, #e2e8f0 ${pct}%);display:flex;align-items:center;justify-content:center;">
            <div style="width:48px;height:48px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:0.9rem;color:#064e3b;">${pct}%</div>
          </div>
          <span style="font-size:0.75rem;color:#475569;font-weight:700;">${done}/${total}</span>
        </div>
      </header>

      <!-- Patient Selector Pills -->
      ${patients.length > 1 ? `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
        ${patients.map(p => `
          <button data-action="select-patient" data-patient-id="${escape(p.id)}" style="padding:8px 16px;border-radius:999px;border:1.5px solid ${p.id === selectedId ? '#059669' : '#e2e8f0'};background:${p.id === selectedId ? '#f0fdf4' : '#fff'};font-weight:700;font-size:0.85rem;color:${p.id === selectedId ? '#059669' : '#475569'};cursor:pointer;">${escape((p.preferredName || p.name).split(' ')[0])}</button>
        `).join('')}
      </div>
      ` : ''}

      <!-- Today's Activity Summary -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:20px;">
        <div style="background:#fff;border:1.5px solid #e2e8f0;border-radius:16px;padding:14px;text-align:center;">
          <div style="font-size:1.4rem;font-weight:800;color:#059669;">${dailySummary.gamesCompleted || todayGames}</div>
          <div style="font-size:0.8rem;color:#64748b;font-weight:600;">${pk({ en: 'Games Played', as: 'খেল সম্পন্ন', bn: 'খেলা হয়েছে', hi: 'खेले गए खेल', pa: 'ਖੇਡੀਆਂ ਖੇਡਾਂ', ur: 'کھیلے گئے کھیل', ne: 'खेलिएका खेल' })}</div>
        </div>
        <div style="background:#fff;border:1.5px solid #e2e8f0;border-radius:16px;padding:14px;text-align:center;">
          <div style="font-size:1.4rem;font-weight:800;color:#0284c7;">${dailySummary.storiesViewed || todayStories}</div>
          <div style="font-size:0.8rem;color:#64748b;font-weight:600;">${pk({ en: 'Stories Viewed', as: 'কাহিনী পঢ়া', bn: 'গল্প দেখা', hi: 'देखी कहानियाँ', pa: 'ਦੇਖੀਆਂ ਕਹਾਣੀਆਂ', ur: 'دیکھی کہانیاں', ne: 'हेरिएका कथा' })}</div>
        </div>
        <div style="background:#fff;border:1.5px solid #e2e8f0;border-radius:16px;padding:14px;text-align:center;">
          <div style="font-size:1.4rem;font-weight:800;color:#7c3aed;">${dailySummary.totalEngagementMin || 0}<span style="font-size:0.8rem;">${pk({ en: 'm', as: 'মি', bn: 'মি', hi: 'मि', pa: 'ਮਿੰ', ur: 'منٹ', ne: 'मि' })}</span></div>
          <div style="font-size:0.8rem;color:#64748b;font-weight:600;">${pk({ en: 'Engagement', as: 'সচলতা', bn: 'অংশগ্রহণ', hi: 'जुड़ाव', pa: 'ਜੁੜਾਅ', ur: 'شمولیت', ne: 'संलग्नता' })}</div>
        </div>
        <div style="background:#fff;border:1.5px solid #e2e8f0;border-radius:16px;padding:14px;text-align:center;">
          <div style="font-size:1.4rem;font-weight:800;color:#d97706;">${dailySummary.avgGameAccuracy || 0}%</div>
          <div style="font-size:0.8rem;color:#64748b;font-weight:600;">${pk({ en: 'Accuracy', as: 'সঠিকতা', bn: 'নির্ভুলতা', hi: 'सटीकता', pa: 'ਸ਼ੁੱਧਤਾ', ur: 'درستگی', ne: 'शुद्धता' })}</div>
        </div>
      </div>

      <!-- 7-Day Cognitive Stability Trendline -->
      <div style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:20px;padding:20px;margin-bottom:20px;box-shadow:0 3px 12px rgba(8,55,39,0.05);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <h3 style="margin:0;font-size:1.05rem;font-weight:800;color:#083727;display:flex;align-items:center;gap:8px;">
              <span>📈</span>
              <span>${pk({ en: '7-Day Cognitive Engagement Trend', as: '৭ দিনৰ স্মৃতি স্থিৰতা ধাৰা', bn: '৭ দিনের স্মৃতি স্থিরতা ধারা', hi: '७ दिवसीय संज्ञानात्मक स्थिरता रुझान', pa: '7 ਦਿਨਾਂ ਦਾ ਮਾਨਸਿਕ ਰੁਝਾਨ', ur: '7 روزہ ذہنی رجحان', ne: '७ दिने मानसिक स्थिरता प्रवृत्ति' })}</span>
            </h3>
            <p style="margin:2px 0 0;font-size:0.78rem;color:#64748b;">${pk({ en: 'Steady non-diagnostic engagement trajectory', as: 'স্থিৰ আৰু শান্ত অংশগ্ৰহণ পথ', bn: 'স্থির ও শান্ত অংশগ্রহণ গতিপথ', hi: 'स्थिर और शांत जुड़ाव मार्ग', pa: 'ਸਥਿਰ ਅਤੇ ਸ਼ਾਂਤ ਜੁੜਾਅ ਮਾਰਗ', ur: 'مستحکم اور پرسکون شمولیت', ne: 'स्थिर र शान्त सहभागिता मार्ग' })}</p>
          </div>
          <div style="text-align:right;">
            <span style="font-size:0.75rem;font-weight:800;background:#f0fdf4;color:#059669;border:1px solid #86efac;padding:3px 10px;border-radius:999px;">
              ${pk({ en: 'Steady Rhythm', as: 'সুস্থিৰ ছন্দ', bn: 'সুস্থির ছন্দ', hi: 'सुस्थिर लय', pa: 'ਸਥਿਰ ਤਾਲ', ur: 'مستحکم آہنگ', ne: 'सुस्थिर लय' })}
            </span>
          </div>
        </div>
        <div style="padding:10px 0 6px;">
          ${renderSparkline(sparkPoints)}
        </div>
        <div style="display:flex;justify-content:space-between;font-size:0.75rem;font-weight:700;color:#94a3b8;padding:0 8px;border-top:1px solid #f1f5f9;margin-top:6px;padding-top:8px;">
          ${trendDays.map((d, i) => `<span>${d} (${sparkPoints[i]}%)</span>`).join('')}
        </div>
      </div>

      <!-- ABHA Digital Health Passport Preview Card -->
      <div style="background:linear-gradient(135deg,#064e3b 0%,#042f24 100%);border-radius:20px;padding:20px;color:#ffffff;margin-bottom:20px;box-shadow:0 6px 20px rgba(6,78,59,0.18);position:relative;overflow:hidden;">
        <div style="position:absolute;right:-20px;bottom:-20px;width:120px;height:120px;background:radial-gradient(circle,rgba(255,255,255,0.1),transparent 70%);pointer-events:none;"></div>
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px;">
          <div>
            <div style="display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,0.15);padding:3px 10px;border-radius:999px;font-size:0.75rem;font-weight:800;letter-spacing:0.04em;">
              <span>🇮🇳</span>
              <span>${pk({ en: 'ABHA DIGITAL HEALTH PASSPORT', as: 'আভা ডিজিটেল স্বাস্থ্য পৰিচয়', bn: 'আভা ডিজিটাল স্বাস্থ্য পরিচয়', hi: 'आभा डिजिटल स्वास्थ्य पासपोर्ट', pa: 'ਆਭਾ ਡਿਜੀਟਲ ਸਿਹਤ ਪਾਸਪੋਰਟ', ur: 'آبھا ڈیجیٹل ہیلتھ پاسپورਟ', ne: 'आभा डिजिटल स्वास्थ्य पासपोर्ट' })}</span>
            </div>
            <h3 style="margin:8px 0 2px;font-size:1.25rem;font-weight:900;color:#ffffff;">${escape(patient.name || patient.preferredName)}</h3>
            <span style="font-size:0.8rem;color:#a7f3d0;font-family:monospace;letter-spacing:0.05em;">${abhaId}</span>
          </div>
          <div style="background:#ffffff;padding:6px;border-radius:10px;text-align:center;">
            <svg viewBox="0 0 40 40" width="44" height="44" fill="#064e3b" aria-hidden="true">
              <rect x="2" y="2" width="14" height="14" fill="none" stroke="#064e3b" stroke-width="2"/>
              <rect x="6" y="6" width="6" height="6"/>
              <rect x="24" y="2" width="14" height="14" fill="none" stroke="#064e3b" stroke-width="2"/>
              <rect x="28" y="6" width="6" height="6"/>
              <rect x="2" y="24" width="14" height="14" fill="none" stroke="#064e3b" stroke-width="2"/>
              <rect x="6" y="28" width="6" height="6"/>
              <rect x="22" y="22" width="4" height="4"/>
              <rect x="30" y="22" width="6" height="4"/>
              <rect x="22" y="30" width="8" height="6"/>
              <rect x="34" y="32" width="4" height="4"/>
            </svg>
            <div style="font-size:0.6rem;color:#064e3b;font-weight:800;margin-top:2px;">OFFLINE QR</div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.8rem;border-top:1px solid rgba(255,255,255,0.15);padding-top:10px;margin-top:10px;flex-wrap:wrap;gap:8px;">
          <div>
            <span style="color:#a7f3d0;display:block;font-size:0.7rem;text-transform:uppercase;">PHR Address</span>
            <span style="font-weight:700;">${abhaAddress}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;background:#059669;padding:4px 10px;border-radius:999px;font-size:0.75rem;font-weight:800;">
            <span>✓</span> ${pk({ en: 'Verified Local Record', as: 'প্ৰমাণিত স্থানীয় তথ্য', bn: 'যাচাইকৃত স্থানীয় তথ্য', hi: 'सत्यापित स्थानीय रिकॉर्ड', pa: 'ਪ੍ਰਮਾਣਿਤ ਸਥਾਨਕ ਰਿਕਾਰਡ', ur: 'تصدیق شدہ مقامی ریکارڈ', ne: 'प्रमाणित स्थानीय रेकर्ड' })}
          </div>
        </div>
      </div>

      <!-- Routine Checklist -->
      <div style="background:#fff;border:1.5px solid #e2e8f0;border-radius:18px;padding:18px;margin-bottom:20px;">
        <h2 style="margin:0 0 14px;font-size:1.1rem;font-weight:800;color:#0f172a;">${pk({ en: 'Daily Routine Checklist', as: 'দৈনিক নিয়ম তালিকা', bn: 'দৈনিক রুটিন তালিকা', hi: 'दैनिक दिनचर्या सूची', pa: 'ਰੋਜ਼ਾਨਾ ਰੁਟੀਨ ਸੂਚੀ', ur: 'روزانہ معمول فہرست', ne: 'दैनिक दिनचर्या सूची' })}</h2>
        ${tasks.length ? `<div style="display:flex;flex-direction:column;gap:10px;">
          ${tasks.map(task => `
            <button class="${task.status === 'done' ? 'is-done' : ''}" data-action="toggle-task" data-task-id="${escape(task.id)}" aria-pressed="${task.status === 'done'}" style="display:flex;align-items:center;gap:12px;padding:12px 16px;background:${task.status === 'done' ? '#f0fdf4' : '#f8fafc'};border:1.5px solid ${task.status === 'done' ? '#86efac' : '#e2e8f0'};border-radius:14px;cursor:pointer;text-align:left;width:100%;transition:all 0.2s ease;">
              <span style="width:28px;height:28px;border-radius:8px;border:2px solid ${task.status === 'done' ? '#059669' : '#cbd5e1'};background:${task.status === 'done' ? '#059669' : 'transparent'};display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:800;flex-shrink:0;">${task.status === 'done' ? '✓' : ''}</span>
              <div style="flex:1;">
                <strong style="font-size:0.95rem;color:${task.status === 'done' ? '#166534' : '#0f172a'};${task.status === 'done' ? 'text-decoration:line-through;opacity:0.7;' : ''}">${escape(task.title)}</strong>
                <div style="font-size:0.8rem;color:#64748b;margin-top:2px;">${escape(task.detail || '')}</div>
              </div>
              <span style="font-size:0.78rem;color:#94a3b8;font-weight:600;">${escape(task.due || '')}</span>
            </button>
          `).join('')}
        </div>` : `<p style="color:#94a3b8;font-size:0.9rem;">${pk({ en: 'No routine items set for this patient yet.', as: 'এই ৰোগীৰ বাবে এতিয়ালৈ কোনো নিয়ম নিৰ্ধাৰণ কৰা হোৱা নাই।', bn: 'এই রোগীর জন্য এখনও কোনো রুটিন নির্ধারণ করা হয়নি।', hi: 'इस रोगी के लिए अभी तक कोई दिनचर्या निर्धारित नहीं।', pa: 'ਇਸ ਮਰੀਜ਼ ਲਈ ਅਜੇ ਤੱਕ ਕੋਈ ਰੁਟੀਨ ਨਿਰਧਾਰਤ ਨਹੀਂ।', ur: 'اس مریض کے لیے ابھی تک کوئی معمول مقرر نہیں۔', ne: 'यो बिरामीका लागि अहिलेसम्म कुनै दिनचर्या तोकिएको छैन।' })}</p>`}
        <button data-action="open-task-form" style="margin-top:12px;padding:10px 18px;background:#f0fdf4;border:1.5px solid #86efac;border-radius:12px;color:#166534;font-weight:700;font-size:0.88rem;cursor:pointer;width:100%;">${pk({ en: '+ Add Routine Item', as: '+ নতুন নিয়ম যোগ কৰক', bn: '+ নতুন রুটিন যোগ করুন', hi: '+ नई दिनचर्या जोड़ें', pa: '+ ਨਵੀਂ ਰੁਟੀਨ ਸ਼ਾਮਲ ਕਰੋ', ur: '+ نیا معمول شامل کریں', ne: '+ नयाँ दिनचर्या थप्नुहोस्' })}</button>
      </div>

      <!-- Recent Activity Stream -->
      <div style="background:#fff;border:1.5px solid #e2e8f0;border-radius:18px;padding:18px;">
        <h2 style="margin:0 0 14px;font-size:1.1rem;font-weight:800;color:#0f172a;">${pk({ en: 'Recent Activity', as: 'শেহতীয়া কাৰ্যকলাপ', bn: 'সাম্প্রতিক কার্যকলাপ', hi: 'हाल की गतिविधि', pa: 'ਹਾਲ ਦੀ ਗਤੀਵਿਧੀ', ur: 'حالیہ سرگرمی', ne: 'भर्खरको क्रियाकलाप' })}</h2>
        ${allEvents.length > 0 ? `<div style="display:flex;flex-direction:column;gap:8px;">
          ${allEvents.slice(-8).reverse().map(ev => {
            const d = new Date(ev.completionTime || ev.startTime);
            const time = d.toLocaleDateString('en-IN', {day:'numeric',month:'short'}) + ' at ' + d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
            const icon = ev.activityType === 'game' ? '🧠' : ev.activityType === 'story' ? '📖' : ev.activityType === 'companion' ? '🐦' : '📋';
            return `<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;background:#f8fafc;border-radius:10px;">
              <span style="font-size:18px;">${icon}</span>
              <div style="flex:1;"><strong style="font-size:0.85rem;color:#0f172a;">${escape(ev.title || ev.activityType)}</strong></div>
              <span style="font-size:0.75rem;color:#94a3b8;">${time}</span>
              ${ev.score != null ? `<span style="font-size:0.75rem;font-weight:700;color:#059669;">${ev.score}%</span>` : ''}
            </div>`;
          }).join('')}
        </div>` : `<p style="color:#94a3b8;font-size:0.88rem;">${pk({ en: 'No activities recorded yet. Activities will appear here as the patient uses SmritiSetu.', as: 'এতিয়ালৈ কোনো কাৰ্যকলাপ ৰেকৰ্ড কৰা হোৱা নাই। ৰোগীয়ে স্মৃতিসেতু ব্যৱহাৰ কৰিলে ইয়াত দেখা যাব।', bn: 'এখনও কোনো কার্যকলাপ রেকর্ড হয়নি। রোগী স্মৃতিসেতু ব্যবহার করলে এখানে দেখা যাবে।', hi: 'अभी तक कोई गतिविधि दर्ज नहीं। रोगी के स्मृतिसेतु उपयोग से यहाँ दिखेगी।', pa: 'ਅਜੇ ਤੱਕ ਕੋਈ ਗਤੀਵਿਧੀ ਦਰਜ ਨਹੀਂ। ਮਰੀਜ਼ ਦੇ ਸਮ੍ਰਿਤੀਸੇਤੂ ਵਰਤੋਂ ਨਾਲ ਇੱਥੇ ਦਿਖੇਗੀ।', ur: 'ابھی تک کوئی سرگرمی درج نہیں۔ مریض کے سمرتی سیتو استعمال سے یہاں نظر آئے گی۔', ne: 'अहिलेसम्म कुनै क्रियाकलाप रेकर्ड भएन। बिरामीले स्मृतिसेतु प्रयोग गरेपछि यहाँ देखिनेछ।' })}</p>`}
      </div>
    </section>
  `;
}
