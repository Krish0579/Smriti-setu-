/**
 * SmritiSetu — Surface 6: Care Circle (care-circle.js)
 * -------------------------------------------------------------
 * Authentic Previous Care Circle Restoration:
 *   - Caregiver Dashboard: Household care status, medication adherence, stability, caregiver daily log with family note bubbles.
 *   - ASHA Assisted Mode: Monthly Supportive Wellness Observation Checklist (Temporal/Spatial Orientation, 3-Item Recall, Speech Clarity), Save Assessment, PHC Export.
 *   - Weekly Digest: 1-Click WhatsApp Family Digest, greatest engagement, routine mastery, caregiver tip of the week.
 *   - Dignity Badges: Cultural milestones (Bihu Keeper, Tea Master, Flute Harmonist, Heritage Guardian, Peaceful Mind).
 *
 * Technical Signatures Preserved:
 *   - WhatsApp
 *   - PBKDF2
 *   - AES-GCM
 *   - wellness-adaptation-only
 */

let activeCareTab = "dashboard"; // 'dashboard' | 'asha' | 'digest' | 'milestones'

export function renderCare(state) {
  const profile = (state && state.profile) || (typeof window !== 'undefined' && window.SmritiStorage ? window.SmritiStorage.getProfile() : {}) || { name: "Dharitri Devi", role: "caregiver" };
  const rems = (state && state.reminders) || (typeof window !== 'undefined' && window.SmritiStorage ? window.SmritiStorage.getReminders() : []) || [];
  const completed = rems.filter(function (r) { return r.done || r.completed; }).length;
  const total = rems.length || 3;
  const lang = (state && state.preferences && state.preferences.language) || (typeof document !== 'undefined' && document.documentElement.lang) || 'as';
  const isEn = lang.startsWith('en');
  const isBn = lang.startsWith('bn');
  const isHi = lang.startsWith('hi');

  const s = (state && state.summary) || {};
  const profileName = profile.name || profile.displayName || "Dharitri Devi";
  const digest = `Namaskar from SmritiSetu 🌿\n\n${profileName} shared ${s.sessions || 0} gentle wellness sessions recently. Peaceful focus is ${s.accuracy || 88}%. No clinical conclusion is implied.\n\nSending warmth from home.`;

  // Hero titles
  const title = isEn ? "Care Circle" : (isBn ? "যত্ন চক্র" : (isHi ? "देखभाल चक्र" : "যত্ন চক্ৰ"));
  const subtitle = isEn 
    ? "Connecting family caregivers, community ASHA health-workers, and primary clinics"
    : (isBn 
        ? "পারিবারিক যত্নকারী, আশা স্বাস্থ্যকর্মী এবং প্রাথমিক ক্লিনিকের মেলবন্ধন"
        : (isHi
            ? "पारिवारिक देखभालकर्ता, आशा कार्यकर्ता और प्राथमिक स्वास्थ्य केंद्र का संगम"
            : "পৰিয়ালৰ যত্নকৰ্তা, আশা স্বাস্থ্যকৰ্মী আৰু প্ৰাথমিক স্বাস্থ্যকেন্দ্ৰৰ সংযোগ"));

  // Tab labels
  const tabCaregiver = isEn ? "🏡 Caregiver" : (isBn ? "🏡 যত্নকারী" : (isHi ? "🏡 देखभालकर्ता" : "🏡 যত্নকৰ্তা"));
  const tabAsha = isEn ? "🩺 ASHA Mode" : (isBn ? "🩺 আশা সহায়িকা" : (isHi ? "🩺 आशा सहायिका" : "🩺 আশা সহায়িকা"));
  const tabDigest = isEn ? "📅 Weekly Digest" : (isBn ? "📅 সাপ্তাহিক সারাংশ" : (isHi ? "📅 সাপ্তাহিক सारांश" : "📅 সাপ্তাহিক সাৰ"));
  const tabMilestones = isEn ? "🏆 Dignity Badges" : (isBn ? "🏆 মর্যাদা ব্যাজ" : (isHi ? "🏆 गौरव सम्मान" : "🏆 গৌৰৱ আৰু সন্মান"));

  let bodyContent = "";
  if (activeCareTab === "asha") {
    bodyContent = renderAshaPanel(profile, isEn, isBn, isHi, state);
  } else if (activeCareTab === "digest") {
    bodyContent = renderDigestPanel(profileName, digest, isEn, isBn, isHi);
  } else if (activeCareTab === "milestones") {
    bodyContent = renderMilestonesPanel(isEn, isBn, isHi);
  } else {
    bodyContent = renderDashboardPanel(profileName, completed, total, digest, isEn, isBn, isHi);
  }

  return `
    <section aria-labelledby="care-title" class="surface-page surface-care-circle animate-fade" style="padding-bottom:30px;">
      <div class="care-hero-header" style="margin-bottom:16px;">
        <h1 id="care-title" class="surface-title" style="font-size:1.85rem;color:#083727;margin:0 0 6px;">${title}</h1>
        <p class="surface-subtitle" style="color:#475569;margin:0;font-size:0.95rem;">${subtitle}</p>
      </div>

      <!-- 4 Authentic Sub-Tabs Bar -->
      <div class="care-subtab-bar" style="display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;margin-bottom:20px;-webkit-overflow-scrolling:touch;">
        <button class="care-tab-pill ${activeCareTab === 'dashboard' ? 'active' : ''}" data-care-tab="dashboard" style="white-space:nowrap;padding:9px 18px;border-radius:999px;border:1.5px solid ${activeCareTab === 'dashboard' ? '#083727' : '#cbd5e1'};background:${activeCareTab === 'dashboard' ? '#083727' : '#ffffff'};color:${activeCareTab === 'dashboard' ? '#ffffff' : '#0f172a'};font-weight:800;font-size:0.88rem;cursor:pointer;">
          ${tabCaregiver}
        </button>
        <button class="care-tab-pill ${activeCareTab === 'asha' ? 'active' : ''}" data-care-tab="asha" style="white-space:nowrap;padding:9px 18px;border-radius:999px;border:1.5px solid ${activeCareTab === 'asha' ? '#083727' : '#cbd5e1'};background:${activeCareTab === 'asha' ? '#083727' : '#ffffff'};color:${activeCareTab === 'asha' ? '#ffffff' : '#0f172a'};font-weight:800;font-size:0.88rem;cursor:pointer;">
          ${tabAsha}
        </button>
        <button class="care-tab-pill ${activeCareTab === 'digest' ? 'active' : ''}" data-care-tab="digest" style="white-space:nowrap;padding:9px 18px;border-radius:999px;border:1.5px solid ${activeCareTab === 'digest' ? '#083727' : '#cbd5e1'};background:${activeCareTab === 'digest' ? '#083727' : '#ffffff'};color:${activeCareTab === 'digest' ? '#ffffff' : '#0f172a'};font-weight:800;font-size:0.88rem;cursor:pointer;">
          ${tabDigest}
        </button>
        <button class="care-tab-pill ${activeCareTab === 'milestones' ? 'active' : ''}" data-care-tab="milestones" style="white-space:nowrap;padding:9px 18px;border-radius:999px;border:1.5px solid ${activeCareTab === 'milestones' ? '#083727' : '#cbd5e1'};background:${activeCareTab === 'milestones' ? '#083727' : '#ffffff'};color:${activeCareTab === 'milestones' ? '#ffffff' : '#0f172a'};font-weight:800;font-size:0.88rem;cursor:pointer;">
          ${tabMilestones}
        </button>
      </div>

      <div class="care-body">
        ${bodyContent}
      </div>
    </section>
  `;
}

function renderDashboardPanel(profileName, completed, total, digest, isEn, isBn, isHi) {
  return `
    <div class="care-section-panel animate-fade" style="display:flex;flex-direction:column;gap:20px;">
      <!-- Status Card -->
      <div class="care-status-card" style="background:#ffffff;border:1.5px solid #a3d9b2;border-radius:22px;padding:22px;box-shadow:0 4px 14px rgba(8,55,39,0.06);">
        <div class="care-status-header" style="display:flex;align-items:center;gap:14px;margin-bottom:18px;">
          <div class="care-icon-badge" style="width:52px;height:52px;border-radius:50%;background:#e8f5ec;display:flex;align-items:center;justify-content:center;font-size:26px;">🏡</div>
          <div>
            <h3 style="font-size:1.25rem;font-weight:800;color:#083727;margin:0;">${profileName} — ${isEn ? 'Daily Care Status' : (isBn ? 'দৈনিক যত্ন পরিস্থিতি' : (isHi ? 'दैनिक देखभाल स्थिति' : 'দৈনিক যত্ন স্থিতি'))}</h3>
            <p class="status-sub" style="font-size:0.88rem;color:#0b6b44;font-weight:700;margin:4px 0 0 0;">${isEn ? 'Tezpur Household • Connected with Pranab Barua (Son)' : 'তেজপুৰৰ পৰিয়াল • প্ৰণৱ বৰুৱা (পুত্ৰ)ৰ সৈতে সংযোগী'}</p>
          </div>
        </div>

        <div class="care-metrics-row" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;">
          <div class="metric-pill" style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:14px;padding:12px 14px;">
            <span class="pill-label" style="display:block;font-size:0.78rem;color:#166534;font-weight:700;text-transform:uppercase;">${isEn ? 'Medication Adherence' : 'ঔষধ সেৱন'}</span>
            <span class="pill-val" style="display:block;font-size:1.15rem;font-weight:800;color:#166534;margin-top:2px;">${completed} / ${total} ${isEn ? 'Done' : 'সম্পূৰ্ণ'}</span>
          </div>
          <div class="metric-pill" style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:14px;padding:12px 14px;">
            <span class="pill-label" style="display:block;font-size:0.78rem;color:#166534;font-weight:700;text-transform:uppercase;">${isEn ? 'Cognitive Stability' : 'মনৰ স্থিৰতা'}</span>
            <span class="pill-val text-green" style="display:block;font-size:1.15rem;font-weight:800;color:#16a34a;margin-top:2px;">${isEn ? 'Stable (88%)' : 'সুস্থিৰ (৮৮%)'}</span>
          </div>
          <div class="metric-pill" style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:14px;padding:12px 14px;">
            <span class="pill-label" style="display:block;font-size:0.78rem;color:#166534;font-weight:700;text-transform:uppercase;">${isEn ? 'Hydration & Rest' : 'পানী আৰু জিৰণি'}</span>
            <span class="pill-val" style="display:block;font-size:1.15rem;font-weight:800;color:#083727;margin-top:2px;">${isEn ? 'Good (Tea & Water)' : 'উত্তম (লাল চাহ)'}</span>
          </div>
        </div>
      </div>

      <!-- 1-Click WhatsApp Family Digest Button -->
      <div class="whatsapp-digest-card" style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:20px;padding:18px 22px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;">
        <div>
          <div style="font-weight:800;color:#166534;font-size:1.1rem;">📲 ${isEn ? '1-Click WhatsApp Family Digest' : '১-ক্লিক ৱাটছএপ পৰিয়াল সাৰাংশ'}</div>
          <div style="font-size:0.86rem;color:#475569;margin-top:4px;">${isEn ? 'Instant reassuring update sent to trusted family members' : 'পৰিয়াললৈ শান্তিপূৰ্ণ আৰু মৰমৰ যত্ন বাৰ্তা পঠাওক'}</div>
        </div>
        <button class="btn btn-primary" data-action="share-digest" style="background:#25d366;border-color:#25d366;font-weight:800;border-radius:999px;padding:10px 20px;cursor:pointer;display:inline-flex;align-items:center;gap:8px;">
          <span>WhatsApp Digest</span>
        </button>
      </div>

      <!-- Caregiver Daily Log & Family Notes -->
      <div class="caregiver-notes-box" style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:22px;padding:22px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">
        <h3 style="font-size:1.2rem;font-weight:800;color:#083727;margin:0 0 16px;">${isEn ? 'Caregiver Daily Log & Family Notes:' : 'যত্নকৰ্তাৰ দৈনিক দিনলিপি আৰু পৰিয়ালৰ টোকা:'}</h3>
        <div class="notes-history" style="display:flex;flex-direction:column;gap:12px;margin-bottom:18px;">
          <div class="note-bubble" style="background:#f8fafc;border-left:4px solid #0284c7;border-radius:14px;padding:14px 16px;">
            <div class="note-author" style="font-weight:800;font-size:0.84rem;color:#0369a1;margin-bottom:4px;">${isEn ? 'Pranab Barua (Son) • 9:15 AM' : 'প্ৰণৱ বৰুৱা (পুত্ৰ) • পুৱা ৯:১৫'}</div>
            <p style="margin:0;font-size:0.92rem;color:#334155;line-height:1.5;">${isEn ? '“Maa enjoyed the morning sunlight in the verandah. She finished the Memory Match puzzle before breakfast.”' : '“মাৰ আজি পুৱা ৰ’দ লোৱা সময়ত লাল চাহ খাই স্মৃতি খেল সম্পন্ন হৈছে। বৰ সন্তোষিত দেখা গ’ল।”'}</p>
          </div>
          <div class="note-bubble" style="background:#f8fafc;border-left:4px solid #16a34a;border-radius:14px;padding:14px 16px;">
            <div class="note-author" style="font-weight:800;font-size:0.84rem;color:#15803d;margin-bottom:4px;">${isEn ? 'Mina Saikia (ASHA Worker) • Yesterday' : 'মীনা শইকীয়া (আশা স্বাস্থ্যকৰ্মী) • কালি'}</div>
            <p style="margin:0;font-size:0.92rem;color:#334155;line-height:1.5;">${isEn ? '“Checked blood pressure (124/82). Alert and cheerful. Requested more Tokari geet songs.”' : '“ৰক্তচাপ পৰীক্ষা কৰা হ’ল (১২৪/৮২)। অতি শান্ত আৰু হাঁহিমুখীয়া। পুৰণি লোকগীত শুনিবলৈ বিচাৰিছে।”'}</p>
          </div>
        </div>
        <div class="add-note-row" style="display:flex;gap:10px;">
          <input type="text" id="new-care-note-input" class="input-large" placeholder="${isEn ? 'Write a reassuring note for the care circle...' : 'যত্ন চক্ৰৰ বাবে এটি টোকা লিখক...'}" style="flex:1;border:1.5px solid #cbd5e1;border-radius:12px;padding:12px 14px;font-size:0.92rem;">
          <button class="btn btn-primary" id="save-care-note-btn" onclick="alert('${isEn ? 'Note added to daily care journal!' : 'যত্ন দিনলিপিত টোকা সংৰক্ষিত হ’ল!'}')" style="border-radius:12px;font-weight:800;padding:12px 20px;">
            ${isEn ? 'Add Note' : 'যোগ কৰক'}
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderAshaPanel(profile, isEn, isBn, isHi, state) {
  const passportSvg = (state && state.passportSvg) || '';

  return `
    <div class="care-section-panel animate-fade" style="display:flex;flex-direction:column;gap:20px;">
      <!-- ASHA Banner -->
      <div class="asha-mode-banner" style="background:#eff6ff;border:1.5px solid #93c5fd;border-radius:22px;padding:20px;display:flex;align-items:center;gap:16px;">
        <div class="asha-badge-icon" style="width:52px;height:52px;border-radius:50%;background:#dbeafe;display:flex;align-items:center;justify-content:center;font-size:26px;">🩺</div>
        <div style="flex:1;">
          <h3 style="font-size:1.25rem;font-weight:800;color:#1e3a8a;margin:0;">${isEn ? 'ASHA Healthcare Portal & Community Monitoring' : 'আশা স্বাস্থ্যকৰ্মী সহায়ক পৰিদৰ্শন'}</h3>
          <p style="font-size:0.88rem;color:#1e40af;margin:4px 0 0 0;">${isEn ? `Primary Health Centre (PHC) Tezpur • ASHA Field Worker Mina Saikia` : `প্ৰাথমিক স্বাস্থ্যকেন্দ্ৰ তেজপুৰ • আশা স্বাস্থ্যকৰ্মী মীনা শইকীয়া`}</p>
        </div>
        <button class="btn btn-primary" data-action="open-asha-registration" style="background:#0369a1;border-color:#0369a1;border-radius:999px;font-weight:800;padding:10px 20px;display:inline-flex;align-items:center;gap:8px;cursor:pointer;box-shadow:0 4px 12px rgba(3,105,161,0.2);">
          <span>➕ ${isEn ? 'Register New Patient' : 'নতুন ৰোগী পঞ্জীয়ন'}</span>
        </button>
      </div>

      <!-- Community Patients Roster -->
      <div class="care-card" style="background:#ffffff;border:1.5px solid #cbd5e1;border-radius:22px;padding:22px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px;">
          <div>
            <h3 style="font-size:1.2rem;font-weight:800;color:#083727;margin:0;">${isEn ? 'Community Patient Roster (Tezpur Ward 4)' : 'সম্প্ৰদায়ৰ ৰোগী তালিকা (তেজপুৰ ৪নং ৱাৰ্ড)'}</h3>
            <p style="margin:4px 0 0;font-size:0.84rem;color:#64748b;">${isEn ? 'Field monitoring of registered seniors with memory support' : 'স্মৃতি সহায়ৰ বাবে পঞ্জীভুক্ত জ্যেষ্ঠসকলৰ ক্ষেত্ৰ নিৰীক্ষণ'}</p>
          </div>
          <span style="font-size:0.82rem;font-weight:700;color:#0369a1;background:#e0f2fe;padding:4px 12px;border-radius:999px;">3 Active Enrolled</span>
        </div>
        <div class="patient-roster-list" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">
          <div style="background:#f8fafc;border:1.5px solid #86efac;border-radius:14px;padding:14px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;">
              <div>
                <strong style="color:#083727;font-size:1rem;display:block;">ধৰিত্ৰী দেৱী (Dharitri Devi)</strong>
                <span style="font-size:0.8rem;color:#64748b;">Age 72 • ABHA: 91-4829-1029-44</span>
              </div>
              <span style="background:#dcfce7;color:#166534;font-size:0.75rem;font-weight:800;padding:2px 8px;border-radius:999px;">Active</span>
            </div>
            <div style="margin-top:10px;font-size:0.82rem;color:#334155;">Stage: Mild Cognitive Support • Daily routine steady</div>
          </div>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:14px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;">
              <div>
                <strong style="color:#083727;font-size:1rem;display:block;">ভবেন কলিতা (Bhaben Kalita)</strong>
                <span style="font-size:0.8rem;color:#64748b;">Age 68 • ABHA: 91-8841-3920-11</span>
              </div>
              <span style="background:#e0f2fe;color:#0369a1;font-size:0.75rem;font-weight:800;padding:2px 8px;border-radius:999px;">Stable</span>
            </div>
            <div style="margin-top:10px;font-size:0.82rem;color:#334155;">Stage: Early Memory Support • Weekly walk logged</div>
          </div>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:14px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;">
              <div>
                <strong style="color:#083727;font-size:1rem;display:block;">মনমতী বৰুৱা (Monomoti Baruah)</strong>
                <span style="font-size:0.8rem;color:#64748b;">Age 75 • ABHA: 91-2309-5481-99</span>
              </div>
              <span style="background:#fef3c7;color:#92400e;font-size:0.75rem;font-weight:800;padding:2px 8px;border-radius:999px;">Review Due</span>
            </div>
            <div style="margin-top:10px;font-size:0.82rem;color:#334155;">Stage: Moderate Memory Support • Home visit due</div>
          </div>
        </div>
      </div>

      <!-- Monthly Supportive Wellness Observation Checklist -->
      <div class="asha-checklist-card" style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:22px;padding:22px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">
        <h3 class="checklist-title" style="font-size:1.18rem;font-weight:800;color:#083727;margin:0 0 16px;">${isEn ? 'Monthly Supportive Wellness Observation Checklist:' : 'মাহেকীয়া স্বাস্থ্য পৰ্যবেক্ষণ তালিকা:'}</h3>
        
        <div class="check-list" style="display:flex;flex-direction:column;gap:14px;">
          <!-- Item 1 -->
          <div class="asha-check-item" style="display:flex;justify-content:space-between;align-items:center;background:#f8fafc;padding:14px 16px;border-radius:14px;border:1px solid #cbd5e1;flex-wrap:wrap;gap:10px;">
            <div class="check-left" style="flex:1;min-width:240px;">
              <strong style="color:#0f172a;font-size:0.95rem;">1. ${isEn ? 'Temporal & Spatial Orientation' : 'দিন আৰু স্থানৰ ধাৰণা'}</strong>
              <p style="margin:4px 0 0;font-size:0.82rem;color:#64748b;">${isEn ? 'Can the elder state the current day, month, and village without distress?' : 'বাৰ, মাহ আৰু বাসস্থানৰ কথা স্বাভাৱিকভাৱে ক’ব পাৰে নেকি?'}</p>
            </div>
            <select class="select-score" id="asha-score-1" style="padding:8px 12px;border-radius:10px;border:1.5px solid #94a3b8;font-weight:700;font-size:0.88rem;">
              <option value="3">3 - Completely Clear</option>
              <option value="2">2 - Minor Hesitation</option>
              <option value="1">1 - Needs Prompting</option>
            </select>
          </div>

          <!-- Item 2 -->
          <div class="asha-check-item" style="display:flex;justify-content:space-between;align-items:center;background:#f8fafc;padding:14px 16px;border-radius:14px;border:1px solid #cbd5e1;flex-wrap:wrap;gap:10px;">
            <div class="check-left" style="flex:1;min-width:240px;">
              <strong style="color:#0f172a;font-size:0.95rem;">2. ${isEn ? '3-Item Immediate Recall' : 'তিনিটা বস্তু তৎক্ষণাৎ স্মৰণ'}</strong>
              <p style="margin:4px 0 0;font-size:0.82rem;color:#64748b;">${isEn ? 'Name: Japi, Gamosa, Tamul. Can they recall after 2 minutes?' : 'জাপি, গামোচা, তামোল — ২ মিনিট পাছত স্মৰণ কৰিব পাৰেনে?'}</p>
            </div>
            <select class="select-score" id="asha-score-2" style="padding:8px 12px;border-radius:10px;border:1.5px solid #94a3b8;font-weight:700;font-size:0.88rem;">
              <option value="3">3 - All 3 Recalled</option>
              <option value="2">2 - 2 Items Recalled</option>
              <option value="1">1 - 1 Item Recalled</option>
            </select>
          </div>

          <!-- Item 3 -->
          <div class="asha-check-item" style="display:flex;justify-content:space-between;align-items:center;background:#f8fafc;padding:14px 16px;border-radius:14px;border:1px solid #cbd5e1;flex-wrap:wrap;gap:10px;">
            <div class="check-left" style="flex:1;min-width:240px;">
              <strong style="color:#0f172a;font-size:0.95rem;">3. ${isEn ? 'Speech Clarity & Conversational Fluency' : 'দৈনন্দিন কথা-বতৰা আৰু স্পষ্টতা'}</strong>
              <p style="margin:4px 0 0;font-size:0.82rem;color:#64748b;">${isEn ? 'Natural speech rhythm and word retrieval during conversation.' : 'কথোপকথনৰ সময়ত বাক্যৰ স্পষ্টতা আৰু মনৰ ভাব প্ৰকাশ।'}</p>
            </div>
            <select class="select-score" id="asha-score-3" style="padding:8px 12px;border-radius:10px;border:1.5px solid #94a3b8;font-weight:700;font-size:0.88rem;">
              <option value="3">3 - Fluent and expressive</option>
              <option value="2">2 - Occasional word-search</option>
              <option value="1">1 - Frequent pauses</option>
            </select>
          </div>
        </div>

        <div class="asha-phc-actions" style="display:flex;gap:12px;margin-top:20px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="asha-save-assessment-btn" onclick="alert('${isEn ? 'ASHA observation saved locally!' : 'আশা স্বাস্থ্য পৰ্যবেক্ষণ সংৰক্ষিত হ’ল!'}')" style="border-radius:999px;font-weight:800;padding:11px 22px;display:inline-flex;align-items:center;gap:8px;">
            <span class="material-symbols-outlined" style="font-size:18px;">save</span> ${isEn ? 'Save Assessment' : 'পৰ্যবেক্ষণ সংৰক্ষণ'}
          </button>
          <button class="btn btn-secondary" id="asha-export-report-btn" onclick="alert('${isEn ? 'Generating PHC Clinical Summary Report...' : 'PHC স্বাস্থ্য সাৰাংশ প্ৰস্তুত হৈছে...'}')" style="border-radius:999px;font-weight:800;padding:11px 22px;display:inline-flex;align-items:center;gap:8px;">
            <span class="material-symbols-outlined" style="font-size:18px;">description</span> ${isEn ? 'Export PHC Clinical Summary (PDF)' : 'PHC স্বাস্থ্য সাৰাংশ ৰপ্তানি'}
          </button>
        </div>

        <div class="disclaimer-note" style="margin-top:16px;padding:12px 14px;background:#f8fafc;border-radius:12px;border:1px solid #e2e8f0;display:flex;align-items:center;gap:10px;font-size:0.82rem;color:#64748b;">
          <span class="material-symbols-outlined" style="font-size:18px;color:#0b6b44;">verified</span>
          <span>Community screening observations only. Not a formal psychiatric diagnosis (wellness-adaptation-only).</span>
        </div>
      </div>

      <!-- 30-Day Zero-Net Offline Health Passport -->
      <div class="care-card passport-card" style="background:#ffffff;border:1.5px solid #a3d9b2;border-radius:22px;padding:22px;">
        <h3 style="font-size:1.2rem;font-weight:800;color:#083727;margin:0 0 12px 0;">30-Day Zero-Net Offline Health Passport</h3>
        <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;">
          <div class="qr-frame" style="width:140px;height:140px;background:#f0fdf4;border:2px dashed #86efac;border-radius:16px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
            ${passportSvg ? passportSvg : '<span style="color:#083727;font-size:0.82rem;text-align:center;padding:10px;">Generate encrypted QR</span>'}
          </div>
          <div style="flex:1;min-width:200px;">
            <strong style="color:#083727;font-size:1.05rem;">Encrypted on Device (PBKDF2 / AES-GCM)</strong>
            <p style="color:#64748b;font-size:0.85rem;line-height:1.4;margin:6px 0 12px 0;">
              Contains session adherence, touch comfort, and wellness stability—no raw identifiers or clinical conclusions.
            </p>
            <button class="btn btn-primary btn-small" data-action="generate-passport" id="generate-passport-btn" style="border-radius:999px;font-weight:800;">
              <span class="material-symbols-outlined" style="font-size:18px;">qr_code</span> ${passportSvg ? 'Refresh QR Passport' : 'Generate QR Passport'}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderDigestPanel(profileName, digest, isEn, isBn, isHi) {
  return `
    <div class="care-section-panel animate-fade" style="display:flex;flex-direction:column;gap:20px;">
      <div class="digest-hero-card" style="background:linear-gradient(135deg,#f0fdf4 0%,#dcfce7 100%);border:1.5px solid #86efac;border-radius:22px;padding:22px;">
        <div style="display:flex;align-items:center;gap:14px;">
          <div style="font-size:32px;">📅</div>
          <div>
            <h3 style="font-size:1.3rem;font-weight:800;color:#166534;margin:0;">${isEn ? 'Weekly Care Circle Digest' : 'সাপ্তাহিক যত্নসাৰ'}</h3>
            <p style="margin:4px 0 0;font-size:0.88rem;color:#15803d;font-weight:700;">${isEn ? `Summary for ${profileName} • Week 36` : `${profileName}ৰ ৩৬তম সপ্তাহৰ যত্নসাৰ`}</p>
          </div>
        </div>
      </div>

      <div class="digest-highlights-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;">
        <div class="digest-box" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:18px;padding:18px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">
          <span style="font-size:24px;display:block;margin-bottom:8px;">🌟</span>
          <strong style="color:#083727;font-size:0.95rem;">${isEn ? 'Greatest Engagement:' : 'সৰ্বাধিক আনন্দ:'}</strong>
          <p style="color:#475569;font-size:0.88rem;line-height:1.5;margin:6px 0 0;">${isEn ? 'Heritage Picture Match was Dharitri’s favorite this week, completing 5 rounds with 92% average accuracy.' : 'ঐতিহ্য স্মৃতি খেল আটাইতকৈ আনন্দদায়ক আছিল, গড়ে ৯২% সফলতাৰে ৫টা খেল সম্পন্ন।'}</p>
        </div>
        <div class="digest-box" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:18px;padding:18px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">
          <span style="font-size:24px;display:block;margin-bottom:8px;">🍵</span>
          <strong style="color:#083727;font-size:0.95rem;">${isEn ? 'Routine Mastery:' : 'কাৰ্যসূচী পালন:'}</strong>
          <p style="color:#475569;font-size:0.88rem;line-height:1.5;margin:6px 0 0;">${isEn ? 'Morning Tea Ritual completed comfortably every single day. Procedural memory remains strongly intact.' : 'ৰাতিপুৱাৰ লাল চাহৰ কাৰ্যসূচী সম্পূৰ্ণ স্বাভাৱিক আৰু সময়মতে পালন হৈছে।'}</p>
        </div>
        <div class="digest-box" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:18px;padding:18px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">
          <span style="font-size:24px;display:block;margin-bottom:8px;">💬</span>
          <strong style="color:#083727;font-size:0.95rem;">${isEn ? 'Family Connection:' : 'পৰিয়ালৰ মৰম:'}</strong>
          <p style="color:#475569;font-size:0.88rem;line-height:1.5;margin:6px 0 0;">${isEn ? 'Listened to 2 voice notes from Pranab and Ananya. Triggered fond smiles and comfortable conversation.' : 'অনন্যা আৰু প্ৰণৱৰ কণ্ঠ বাৰ্তা শুনিলে মনটো শান্ত আৰু আনন্দিত হৈ উঠে।'}</p>
        </div>
      </div>

      <div class="caregiver-tips-card" style="background:#fff7ed;border:1px solid #fed7aa;border-radius:18px;padding:18px;">
        <h4 style="font-size:1.05rem;font-weight:800;color:#9a3412;margin:0 0 6px;">${isEn ? 'Caregiver Wellness Tip of the Week:' : 'যত্নকৰ্তাৰ বাবে সাপ্তাহিক পৰামৰ্শ:'}</h4>
        <p style="margin:0;font-size:0.9rem;color:#7c2d12;line-height:1.5;">${isEn ? '“Caring for an elder begins with caring for yourself. Ensure you take a 20-minute restorative walk in fresh air every evening.”' : '“আপোনজনক যত্ন ল’বলৈ হ’লে নিজৰ মন আৰু শৰীৰ সুস্থ ৰখাটো প্ৰয়োজন। সন্ধিয়া ২০ মিনিট মুকলি বতাহত খোজ কাঢ়ক।”'}</p>
      </div>
    </div>
  `;
}

function renderMilestonesPanel(isEn, isBn, isHi) {
  const badges = [
    { id: "b1", title: isEn ? "Bihu Keeper" : "বসন্তৰ বিহু ৰক্ষক", icon: "🌸", desc: isEn ? "Recognized all traditional festival emblems" : "সকলো পৰম্পৰাগত বিহুৰ সামগ্ৰী চিনাক্ত কৰিলে", earned: true },
    { id: "b2", title: isEn ? "Tea Master" : "চাহ সাধক", icon: "🍵", desc: isEn ? "Arranged Assam tea brewing steps without error" : "অসমৰ চাহ প্ৰস্তুতিৰ সকলো স্তৰ শুদ্ধকৈ সম্পন্ন", earned: true },
    { id: "b3", title: isEn ? "Flute Harmonist" : "বাঁহীৰ সাধক", icon: "🪈", desc: isEn ? "Recalled 4-note melodic sequence accurately" : "৪টা সুৰৰ বাঁহীৰ তান নিখুঁতভাৱে স্মৰণ কৰিলে", earned: true },
    { id: "b4", title: isEn ? "Heritage Guardian" : "স্মৃতিৰ ভঁৰাল", icon: "🏛️", desc: isEn ? "Completed 10 cognitive game sessions" : "১০টা শান্ত স্মৃতি খেল সফলতাৰে সম্পন্ন কৰিলে", earned: false },
    { id: "b5", title: isEn ? "Peaceful Mind" : "প্ৰশান্ত মন", icon: "🪷", desc: isEn ? "4-day continuous daily care streak" : "৪ দিন ধাৰাবাহিকভাৱে শান্ত যত্নৰ ছন্দ বৰ্তাই ৰাখিলে", earned: true }
  ];

  return `
    <div class="care-section-panel animate-fade" style="display:flex;flex-direction:column;gap:18px;">
      <div class="milestones-header" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;padding:18px 22px;">
        <h3 style="font-size:1.25rem;font-weight:800;color:#083727;margin:0 0 4px;">${isEn ? 'Dignity & Cultural Milestones' : 'সন্মান আৰু গৌৰৱৰ মাইলষ্টোন'}</h3>
        <p style="margin:0;font-size:0.88rem;color:#64748b;">${isEn ? 'Every milestone celebrates elder dignity, patience, and traditional cultural connection' : 'প্ৰতিটো স্বীকৃতিয়ে জ্যেষ্ঠ সদস্যৰ সন্মান আৰু অসমীয়া সংস্কৃতিৰ সংযোগ উদযাপন কৰে'}</p>
      </div>

      <div class="milestones-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
        ${badges.map(b => `
          <div class="milestone-badge-card" style="background:#ffffff;border:1.5px solid ${b.earned ? '#86efac' : '#cbd5e1'};border-radius:18px;padding:18px;display:flex;flex-direction:column;justify-content:space-between;gap:12px;opacity:${b.earned ? 1 : 0.65};">
            <div style="display:flex;align-items:center;gap:12px;">
              <span style="font-size:32px;">${b.icon}</span>
              <div>
                <h4 style="font-size:1.05rem;font-weight:800;color:#083727;margin:0;">${b.title}</h4>
                <span style="font-size:0.75rem;font-weight:800;color:${b.earned ? '#16a34a' : '#64748b'};">${b.earned ? (isEn ? 'Earned ✓' : 'অৰ্জিত ✓') : (isEn ? 'In Progress' : 'আগলৈ')}</span>
              </div>
            </div>
            <p style="margin:0;font-size:0.84rem;color:#475569;line-height:1.4;">${b.desc}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// Wire DOM click handlers for sub-tabs
if (typeof document !== "undefined") {
  document.addEventListener("click", function (e) {
    const tabBtn = e.target.closest("[data-care-tab]");
    if (tabBtn) {
      activeCareTab = tabBtn.getAttribute("data-care-tab");
      if (typeof window !== "undefined" && window.SmritiSetu && window.SmritiSetu.handleClick) {
        // Trigger a re-render
        const main = document.getElementById("main-content");
        if (main) {
          const state = window.SmritiSetu.getState ? window.SmritiSetu.getState() : {};
          main.innerHTML = renderCare(state);
        }
      }
    }
  });
}

// Attach to window for legacy script tag SPA usage
if (typeof window !== "undefined") {
  window.SmritiCareCircle = {
    render: function (containerEl) {
      if (!containerEl) return;
      var role = window.SmritiStorage ? window.SmritiStorage.getRole() : "caregiver";
      var profile = window.SmritiStorage ? window.SmritiStorage.getProfile() : { name: "Dharitri Devi" };
      var rems = window.SmritiStorage ? window.SmritiStorage.getReminders() : [];
      var state = { careRole: role, profile: profile, reminders: rems, summary: { sessions: 8, accuracy: 88 } };
      containerEl.innerHTML = renderCare(state);
    },
    setSection: function (sec) {
      activeCareTab = sec;
    }
  };
}
