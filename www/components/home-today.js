/* eslint-disable no-unused-vars -- legacy script-tag shim kept for test pinning; live shell uses patient-home.js ESM. */
function getTimeGreeting(lang = 'as') {
  const isEn = lang.startsWith('en');
  const isBn = lang.startsWith('bn');
  const isHi = lang.startsWith('hi');
  const hour = new Date().getHours();
  if (hour < 12) {
    return {
      badge: isEn ? 'Morning' : (isBn ? 'সকাল' : (isHi ? 'सुबह' : 'ৰাতিপুৱা')),
      greeting: isEn ? 'Good Morning' : (isBn ? 'সুপ্রভাত' : (isHi ? 'शुभ प्रभात' : 'সুপ্ৰভাত')),
      breeze: isEn ? 'Pleasant morning with a gentle breeze across the Brahmaputra' : (isBn ? 'ব্রহ্মপুত্রের মৃদু শীতল বাতাসে মনোরম সকাল' : (isHi ? 'ब्रह्मपुत्र की शांत हवा के साथ सुखद सुबह' : 'ব্ৰহ্মপুত্ৰৰ মৃদু বতাহৰ সৈতে শান্ত আৰু সুখদ পুৱা'))
    };
  }
  if (hour < 17) {
    return {
      badge: isEn ? 'Afternoon' : (isBn ? 'দুপুর' : (isHi ? 'दोपहर' : 'দুপৰীয়া')),
      greeting: isEn ? 'Good Afternoon' : (isBn ? 'শুভ দুপুর' : (isHi ? 'शुभ दोपहर' : 'নমস্কাৰ')),
      breeze: isEn ? 'Gentle afternoon warmth under the shade of Assam tea trees' : (isBn ? 'চা বাগানের ছায়ায় শান্ত দুপুর' : (isHi ? 'असम के चाय बागानों में शांत दोपहर' : 'চাহ গছৰ ছাঁত মৃদু আবেলিৰ প্ৰশান্তি'))
    };
  }
  return {
    badge: isEn ? 'Evening Rest' : (isBn ? 'সন্ধ্যা বিশ্রাম' : (isHi ? 'शाम विश्राम' : 'গধূলি আৰাম')),
    greeting: isEn ? 'Good Evening' : (isBn ? 'শুভ সন্ধ্যা' : (isHi ? 'शुभ संध्या' : 'শুভ গধূলি')),
    breeze: isEn ? 'Calming flute melodies as the twilight sets in' : (isBn ? 'সন্ধ্যার শান্ত বাঁশির সুরে প্রশান্ত মন' : (isHi ? 'संध्या के समय शांत बांसुरी की धुन' : 'গধূলিৰ বাঁহীৰ সুৰত শান্ত আৰু স্থিৰ মন'))
  };
}

export function renderHome(state, t) {
  const now = new Date();
  const profile = (state && state.profile) || { name: '', role: 'elder' };
  const role = profile.role || 'elder';
  const lang = (state && state.preferences && state.preferences.language) || (typeof document !== 'undefined' && document.documentElement.lang) || 'as';
  const isEn = lang.startsWith('en');
  const isBn = lang.startsWith('bn');
  const isHi = lang.startsWith('hi');
  const greeting = getTimeGreeting(lang);
  const name = profile.name || '';
  const firstName = name.split(' ')[0] || '';

  // Real dynamic stats — NEVER hardcode fake numbers before tasks are started
  const summary = state && state.summary;
  const sessions = (summary && summary.sessions) || 0;
  const xp = (sessions > 0 && state && state.xp) ? state.xp : 0;
  const streak = (sessions > 0 && state && state.streak) ? state.streak : 0;
  const accuracy = (summary && summary.accuracy) ? Math.round(summary.accuracy) : 0;

  const formattedDate = new Intl.DateTimeFormat(isEn ? 'en-IN' : (isBn ? 'bn-IN' : (isHi ? 'hi-IN' : 'as-IN')), { weekday: 'long', day: 'numeric', month: 'long' }).format(now);

  if (role === 'family' || role === 'caregiver') {
    const caregiverBadge = isEn ? "Caregiver Overview" : (isBn ? "যত্নকারী ডেসবোর্ড" : (isHi ? "देखभालकर्ता अवलोकन" : "যত্নকৰ্তা ডেচব’ৰ্ড"));
    const digestHeading = isEn ? `Care Circle Digest: ${name || 'My Elder'}` : (isBn ? `যত্ন চক্র সারাংশ: ${name || 'আমার প্রবীণ'}` : (isHi ? `देखभाल सारांश: ${name || 'वरिष्ठ सदस्य'}` : `যত্ন চক্ৰ সাৰাংশ: ${name || 'মোৰ জ্যেষ্ঠ'}`));
    const caregiverRoleSub = isEn ? "Primary Caregiver: Connected with Family Circle" : (isBn ? "প্রধান যত্নকারী: পরিবারের সাথে সংযুক্ত" : (isHi ? "मुख्य देखभालकर्ता: परिवार से जुड़े" : "প্ৰাথমিক যত্নকৰ্তা: পৰিয়ালৰ সৈতে সংযোগী"));
    const waTitle = isEn ? "1-Click WhatsApp Family Digest" : (isBn ? "১-ক্লিক হোয়াটসঅ্যাপ ফ্যামিলি ডাইজেস্ট" : (isHi ? "१-क्लिक व्हाट्सएप पारिवारिक संदेश" : "১-ক্লিক ৱাটছএপ পৰিয়াল সাৰাংশ"));
    const waSub = isEn ? "Instantly share routine adherence, cognitive calm, and hydration status with family." : (isBn ? "নিয়মিত যত্ন, মানসিক শান্তি এবং হাইড্রেশনের অবস্থা সহজে জানান।" : (isHi ? "नियमित देखभाल और मानसिक शांति की जानकारी आसानी से साझा करें।" : "দৈনিক নিয়ম, মানসিক স্থিৰতা আৰু পানী খোৱাৰ তথ্য পৰিয়াললৈ প্ৰেৰণ কৰক।"));
    const waBtn = isEn ? "Send WhatsApp Update" : (isBn ? "হোয়াটসঅ্যাপে পাঠান" : (isHi ? "व्हाट्सएप अपडेट भेजें" : "ৱাটছএপ আপডেট পঠাওক"));
    const routineTitle = isEn ? "Today's Routine & Medicine Adherence" : (isBn ? "আজকের রুটিন ও ওষুধ পালন" : (isHi ? "आज की दिनचर्या और दवा" : "আজিৰ কাৰ্যসূচী আৰু ঔষধিৰ নিয়ম"));
    const item1 = isEn ? "Morning Assam Red Tea" : (isBn ? "সকালের লাল চা" : (isHi ? "सुबह की लाल चाय" : "ৰাতিপুৱাৰ লাল চাহ"));
    const item2 = isEn ? "Water & Morning Dose" : (isBn ? "পানি ও সকালের ওষুধ" : (isHi ? "पानी और सुबह की दवा" : "এচামচ পানী আৰু পুৱাৰ ঔষধি"));
    const completedText = isEn ? "Completed ✓" : (isBn ? "সম্পন্ন ✓" : (isHi ? "पूर्ण ✓" : "সম্পূৰ্ণ ✓"));
    const scheduledText = isEn ? "Scheduled" : (isBn ? "নির্ধারিত" : (isHi ? "निर्धारित" : "কাৰ্যসূচীত আছে"));

    return `
      <section class="animate-fade" aria-labelledby="today-title">
        <div class="elder-hero-card" style="background:linear-gradient(135deg,#fff7ed 0%,#ffedd5 100%);border-color:#fed7aa;">
          <div class="hero-header">
            <div class="greeting-badge" style="background:#ffffff;border-color:#fed7aa;color:#a44618;">
              <span>👨‍💼 ${caregiverBadge}</span>
            </div>
            <div class="date-chip" style="font-weight:700;color:#9a3412;">${formattedDate}</div>
          </div>
          <h1 id="today-title" class="hero-welcome-title" style="color:#7c2d12;">${digestHeading}</h1>
          <p class="hero-welcome-sub" style="color:#9a3412;">${caregiverRoleSub}</p>
        </div>
        <div class="whatsapp-digest-card" style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:20px;padding:20px;margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;">
          <div>
            <div style="font-weight:800;color:#166534;font-size:1.1rem;">📲 ${waTitle}</div>
            <div style="font-size:0.88rem;color:#475569;margin-top:4px;">${waSub}</div>
          </div>
          <button class="btn btn-primary" data-action="share-digest" style="background:#25d366;border-color:#25d366;font-weight:800;border-radius:12px;padding:12px 20px;cursor:pointer;">${waBtn}</button>
        </div>
        <div class="daily-activities-section">
          <div class="activity-choice-card">
            <h3 style="font-size:1.2rem;font-weight:800;color:var(--primary);margin:0 0 10px;">📋 ${routineTitle}</h3>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#f0fdf4;border-radius:12px;border:1px solid #bbf7d0;">
                <span>🍵 ${item1}</span><strong style="color:#16a34a;">${completedText}</strong>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#f8fafc;border-radius:12px;border:1px solid #e2e8f0;">
                <span>💧 ${item2}</span><span style="color:#64748b;">${scheduledText}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  const bulbuliCompanionTitle = isEn ? "Bulbuli Companion" : (isBn ? "বুলবুলি সঙ্গী" : (isHi ? "बुलबुली साथी" : "বুলবুলি সংগী"));
  const listenSummaryTitle = isEn ? "Listen to Calm Summary" : (isBn ? "শান্ত সারাংশ শুনুন" : (isHi ? "शांत सारांश सुनें" : "আজিৰ শান্ত বাৰ্তা শুনক"));
  const listenSummarySub = isEn ? "Voice guidance for the day" : (isBn ? "স্নেহের কণ্ঠে দিনের পরিকল্পনা" : (isHi ? "दिन की सुखद योजना सुनें" : "মৰমৰ কণ্ঠত দিনটোৰ পৰিকল্পনা"));
  const talkBulbuliTitle = isEn ? "Talk with Bulbuli" : (isBn ? "বুলবুলির সাথে কথা বলুন" : (isHi ? "बुलबुली से बात करें" : "বুলবুলিৰ সৈতে কথা পাতক"));
  const talkBulbuliSub = isEn ? "Speak in your comfortable voice" : (isBn ? "নিজের ভাষায় কথা বলুন" : (isHi ? "अपनी भाषा में बोलें" : "নিজৰ ভাষাত যিকোনো সময়ত মাত দিয়ক"));

  const peacefulChoicesTitle = isEn ? "Peaceful Choices" : (isBn ? "শান্তিপূর্ণ পছন্দসমূহ" : (isHi ? "शांत विकल्प" : "শান্তিপূৰ্ণ পছন্দসমূহ"));
  const waysLabel = isEn ? "4 Simple Ways" : (isBn ? "৪টি সহজ উপায়" : (isHi ? "४ सरल विकल्प" : "৪টা সৰল উপায়"));

  // Choice 1: Gentle Game
  const gameTitle = isEn ? "Play Gentle Game" : (isBn ? "মস্তিষ্কের শান্ত খেলা" : (isHi ? "मस्तिष्क का शांत खेल" : "মস্তিষ্কৰ শান্ত খেল"));
  const gameSub = isEn ? "Visual, Audio & Memory Puzzles" : (isBn ? "প্রশান্ত ও আনন্দদায়ক স্মৃতি খেলা" : (isHi ? "शांतिपूर्ण और आनंददायक खेल" : "প্ৰশান্ত আৰু আনন্দদায়ক অভ্যাস"));
  const gameDesc = isEn ? "Enjoy traditional heritage items, bird songs, and gentle melodies." : (isBn ? "চেনাজানা ঐতিহ্য সামগ্রী ও সুরে আনন্দ নিন।" : (isHi ? "पारंपरिक वस्तुओं और मधुर धुनों का आनंद लें।" : "চিনাকি অসমীয়া ঐতিহ্য সামগ্ৰী, চৰাইৰ মাত আৰু বাঁহীৰ সুৰৰ সৈতে আনন্দ লওক।"));
  const gameBtn = isEn ? "Start Gentle Game Now" : (isBn ? "আজকের খেলা শুরু করুন" : (isHi ? "खेल शुरू करें" : "আজিৰ খেল আৰম্ভ কৰক"));

  // Choice 2: Family Voices & Album
  const memTitle = isEn ? "Family Voices & Photo Album" : (isBn ? "পরিবারের কণ্ঠ ও ফটো অ্যালবাম" : (isHi ? "पारिवारिक आवाजें और फोटो एल्बम" : "পৰিয়াল আৰু স্মৃতি"));
  const memSub = isEn ? "Memories of children and grandchildren" : (isBn ? "স্নেহের সন্তান ও আত্মীয়ের কণ্ঠ" : (isHi ? "बच्चों और नाती-पोतों की यादें" : "চেনেহৰ সন্তান আৰু আত্মীয়ৰ মাত"));
  const memCardTitle = isEn ? "Family voice messages" : (isBn ? "পরিবারের কণ্ঠ বার্তা" : (isHi ? "पारिवारिक वॉयस संदेश" : "পৰিয়ালৰ কণ্ঠ বাৰ্তা"));
  const memCardSub = isEn ? "Audio moments from your loved ones" : (isBn ? "মমতাময়ী কণ্ঠের স্মৃতিচিহ্ন" : (isHi ? "अपनों के प्यारे संदेश" : "সৰু সৰু মৰমৰ সুৰ"));
  const memBtn = isEn ? "Open Family Album & Voices" : (isBn ? "ফটো অ্যালবাম ও স্মৃতি খুলুন" : (isHi ? "फोटो एल्बम खोलें" : "ফটো এলবাম চাওক"));

  // Choice 3: Today's Routine
  const routineHeader = isEn ? "Daily Care Routine" : (isBn ? "দৈনিক রুটিন" : (isHi ? "दैनिक दिनचर्या" : "দৈনিক নিয়ম"));
  const routineSub = isEn ? "Care Checklist" : (isBn ? "যত্ন তালিকা" : (isHi ? "देखभाल सूची" : "দৈনিক যত্ন তালিকা"));
  const teaTitle = isEn ? "Morning Assam Red Tea" : (isBn ? "সকালের লাল চা" : (isHi ? "सुबह की लाल चाय" : "ৰাতিপুৱাৰ লাল চাহ"));
  const waterTitle = isEn ? "Drink a glass of clean water" : (isBn ? "এক গ্লাস বিশুদ্ধ জল খান" : (isHi ? "एक गिलास स्वच्छ पानी पिएं" : "এক গিলাচ বিশুদ্ধ পানী খাওক"));

  // Choice 4: Lotus Pranayama Sanctuary
  const pranayamaTitle = isEn ? "Lotus Breathing Sanctuary" : (isBn ? "পদ্ম ফুলের প্রশান্তি" : (isHi ? "कमल प्राणायाम अभयारण्य" : "প্ৰশান্তি কমল"));
  const pranayamaSub = isEn ? "Sacred 4-4-4 breathing sanctuary with bamboo flute tones" : (isBn ? "বাঁশির সুরে প্রশান্ত ৪-৪-৪ শ্বাস-প্রশ্বাস" : (isHi ? "बांसुरी की धुन के साथ शांत ४-४-४ प्राणायाम" : "বাঁহীৰ সুৰৰ সৈতে ৪-৪-৪ প্ৰশান্তিদায়ক উশাহ-নিশাহ"));
  const pranayamaBtn = isEn ? "Start Lotus Breathing" : (isBn ? "প্রাণায়াম শুরু করুন" : (isHi ? "प्राणायाम शुरू करें" : "প্ৰাণায়াম আৰম্ভ কৰক"));

  const reassuranceTitle = isEn ? "No score to chase." : (isBn ? "কোনো প্রতিযোগিতার চাপ নেই।" : (isHi ? "कोई अंक हासिल करने का दबाव नहीं।" : "কোনো দৌৰৰ প্ৰয়োজন নাই।"));
  const reassuranceSub = isEn ? "Every small moment of attention is celebrated. Details stay private on this device." : (isBn ? "মনোযোগের প্রতিটি মুহূর্তকে অভিনন্দন। সব তথ্য ডিভাইসে সুরক্ষিত।" : (isHi ? "हर पल को सराहा जाता है। सारी जानकारी इस डिवाइस पर सुरक्षित है।" : "প্ৰতিটো সৰু শান্ত মুহূৰ্ত অমূল্য। সকলো তথ্য ডিভাইচত সংৰক্ষিত।"));

  const joyPointsLabel = isEn ? (sessions === 0 ? 'Joy points (first day)' : 'Joy points') : (isBn ? 'আনন্দ পয়েন্ট' : (isHi ? 'आनंद अंक' : 'আনন্দ পইণ্ট'));
  const dayRhythmLabel = isEn ? (sessions === 0 ? 'Day 1' : `${streak} day rhythm`) : (isBn ? `${streak || 1} দিনের ছন্দ` : (isHi ? `${streak || 1} दिन की लय` : `${streak || 1} দিনীয়া ধাৰা`));
  const rhythmSub = isEn ? 'day rhythm' : (isBn ? 'দৈনিক ছন্দ' : (isHi ? 'दैनिक लय' : 'দৈনিক ছন্দ'));
  const sessionsLabel = isEn ? 'gentle sessions' : (isBn ? 'শান্ত সেশন' : (isHi ? 'शांत सत्र' : 'শান্ত অনুশীলন'));

  return `
    <section class="animate-fade" aria-labelledby="today-title">
      <!-- 1. Elder Hero Greeting -->
      <div class="elder-hero-card">
        <div class="hero-header">
          <div class="greeting-badge">
            <span style="color:#c2410c;font-size:18px;">☀️</span>
            <span>${greeting.badge}</span>
          </div>
          <button class="hero-speech-btn" data-action="narrate-today" title="${isEn ? 'Listen to screen aloud' : 'পৃষ্ঠা শুনক'}" aria-label="${isEn ? 'Listen to screen aloud' : 'পৃষ্ঠা শুনক'}">
            🔊
          </button>
        </div>
        <div>
          <h1 id="today-title" class="hero-welcome-title">
            ${greeting.greeting}${name ? ', ' + name : ''} 🌿
          </h1>
          <p class="hero-welcome-sub">
            ${isEn ? 'Today is' : (isBn ? 'আজ' : (isHi ? 'आज' : 'আজি'))} ${formattedDate}
          </p>
          <div class="hero-breeze-note">
            <span>☀️</span>
            <span>${greeting.breeze}</span>
          </div>
        </div>
      </div>

      <!-- 2. Bulbuli Gentle Voice Companion -->
      <div class="smriti-companion-card" style="margin-bottom:24px;">
        <div style="display:flex;align-items:flex-start;gap:14px;">
          <div class="companion-avatar-icon"><img class="bulbuli-avatar-img" src="assets/bulbuli-icon.svg" alt="" width="42" height="42" aria-hidden="true"></div>
          <div style="flex:1;">
            <div style="font-weight:800;font-size:0.88rem;letter-spacing:0.05em;color:#0b6b44;text-transform:uppercase;margin-bottom:4px;">
              ${bulbuliCompanionTitle}
            </div>
            <p class="companion-quote">
              ${isEn 
                ? `“Good morning, ${firstName || 'friend'}! The morning sun is gentle. Would you like to chat with me or revisit your memories?”`
                : (isBn
                    ? `“সুপ্রভাত ${firstName || 'বন্ধু'}! আজ মন শান্ত করতে আমার সাথে কথা বলবেন?”`
                    : (isHi
                        ? `“शुभ प्रभात ${firstName || 'मित्र'}! आज मन शांत करने के लिए मुझसे बात करेंगे?”`
                        : `“সুপ্ৰভাত ${firstName || 'বন্ধু'}! আজি মনটো শান্ত কৰিবলৈ মোৰ সৈতে কথা পাতিব নে স্মৃতিবোৰ চাব?”`))
              }
            </p>
          </div>
        </div>
        <div class="companion-actions-row">
          <button class="btn-summary-audio" data-action="narrate-today" type="button" aria-label="${listenSummaryTitle}">
            <span style="width:38px;height:38px;border-radius:50%;background:#ffdcbf;color:#2d1600;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:20px;">▶</span>
            <div style="display:flex;flex-direction:column;">
              <span style="font-size:0.98rem;font-weight:700;color:#083727;">${listenSummaryTitle}</span>
              <span style="font-size:0.82rem;color:#5c6c65;">${listenSummarySub}</span>
            </div>
          </button>
          <button class="btn-tap-talk" data-action="open-companion-modal" id="hero-talk-btn" type="button" aria-label="${talkBulbuliTitle}">
            <span style="width:38px;height:38px;border-radius:50%;background:#ffffff;color:#234e3d;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:20px;">💬</span>
            <div style="display:flex;flex-direction:column;">
              <span style="font-size:0.98rem;font-weight:700;color:#ffffff;">${isEn ? '💬 Talk to Companion' : '💬 সংগীৰ সৈতে কথা পাতক'}</span>
              <span style="font-size:0.82rem;color:#beedd6;">${isEn ? 'Gentle one-on-one conversation' : 'মৰমৰ কথোপকথন'}</span>
            </div>
          </button>
        </div>
      </div>

      <!-- 3. Today's Meaningful Patient Activities (Large Accessible Cards) -->
      <div class="daily-activities-section">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:0 4px;margin-bottom:12px;">
          <h2 class="section-heading" style="margin:0;font-size:1.35rem;color:#083727;">${isEn ? "Today's Activities" : "আজিৰ কাৰ্যকলাপ"}</h2>
          <span style="font-size:0.85rem;color:var(--muted);font-weight:700;">${isEn ? "Tap any card to start" : "আৰম্ভ কৰিবলৈ স্পৰ্শ কৰক"}</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(260px, 1fr));gap:14px;">
          <!-- Activity 1: Memory Game -->
          <div class="activity-choice-card" style="display:flex;flex-direction:column;justify-content:space-between;padding:18px;border-radius:18px;border:1.5px solid #a3d9b2;background:#ffffff;box-shadow:0 3px 12px rgba(8,55,39,0.06);">
            <div>
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;">
                <div style="font-size:2rem;width:48px;height:48px;border-radius:12px;background:#e8f5ed;display:flex;align-items:center;justify-content:center;">🧠</div>
                <div>
                  <h3 style="font-size:1.15rem;font-weight:800;color:#083727;margin:0;">${isEn ? "Memory Game" : "স্মৃতি খেল"}</h3>
                  <div style="font-size:0.82rem;color:#c2410c;font-weight:700;">${isEn ? "Match familiar items" : "চিনাকি সামগ্ৰী মিলোৱা"}</div>
                </div>
              </div>
              <p style="font-size:0.88rem;color:#414944;line-height:1.4;margin:0 0 12px;">${isEn ? "Find matching pairs of cultural everyday pictures at your own pace." : "আপোনাৰ সুবিধা অনুসৰি চিনাকি ছবিৰ জোৰা মিলাওক।"}</p>
            </div>
            <button class="btn btn-primary btn-full" data-route="games" style="padding:10px;font-weight:800;border-radius:12px;">
              <span>${isEn ? "▶ Play Memory Game" : "▶ খেল আৰম্ভ কৰক"}</span>
            </button>
          </div>

          <!-- Activity 2: Simple Puzzle -->
          <div class="activity-choice-card" style="display:flex;flex-direction:column;justify-content:space-between;padding:18px;border-radius:18px;border:1.5px solid #cbd5e1;background:#ffffff;box-shadow:0 3px 12px rgba(8,55,39,0.06);">
            <div>
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;">
                <div style="font-size:2rem;width:48px;height:48px;border-radius:12px;background:#fef3c7;display:flex;align-items:center;justify-content:center;">🧩</div>
                <div>
                  <h3 style="font-size:1.15rem;font-weight:800;color:#083727;margin:0;">${isEn ? "Simple Puzzle" : "সহজ সাঁথৰ"}</h3>
                  <div style="font-size:0.82rem;color:#d97706;font-weight:700;">${isEn ? "Relaxing visual ordering" : "মৃদু ছবি সজোৱা"}</div>
                </div>
              </div>
              <p style="font-size:0.88rem;color:#414944;line-height:1.4;margin:0 0 12px;">${isEn ? "Arrange pleasant tiles into a complete peaceful scene." : "টুকৰাবোৰ যথাস্থানত লগ লগাই এখন সুন্দৰ ছবি সম্পূৰ্ণ কৰক।"}</p>
            </div>
            <button class="btn btn-secondary btn-full" data-route="games" style="padding:10px;font-weight:800;border-radius:12px;">
              <span>${isEn ? "▶ Start Simple Puzzle" : "▶ সাঁথৰ আৰম্ভ কৰক"}</span>
            </button>
          </div>

          <!-- Activity 3: Remember This -->
          <div class="activity-choice-card" style="display:flex;flex-direction:column;justify-content:space-between;padding:18px;border-radius:18px;border:1.5px solid #fed7aa;background:#ffffff;box-shadow:0 3px 12px rgba(8,55,39,0.06);">
            <div>
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;">
                <div style="font-size:2rem;width:48px;height:48px;border-radius:12px;background:#ffedd5;display:flex;align-items:center;justify-content:center;">🖼️</div>
                <div>
                  <h3 style="font-size:1.15rem;font-weight:800;color:#083727;margin:0;">${isEn ? "Remember This" : "ছবি মনত ৰখা"}</h3>
                  <div style="font-size:0.82rem;color:#ea580c;font-weight:700;">${isEn ? "Warm visual recall" : "মৃদু দৃশ্য মনত কৰক"}</div>
                </div>
              </div>
              <p style="font-size:0.88rem;color:#414944;line-height:1.4;margin:0 0 12px;">${isEn ? "Look at a pleasant picture and gently recall what was shown." : "এখন শান্ত ছবি চাওক আৰু সহজভাৱে মনত পেলাওক।"}</p>
            </div>
            <button class="btn btn-secondary btn-full" data-route="games" style="padding:10px;font-weight:800;border-radius:12px;">
              <span>${isEn ? "▶ Open Picture Recall" : "▶ মনত কৰক"}</span>
            </button>
          </div>

          <!-- Activity 4: My Stories -->
          <div class="activity-choice-card" style="display:flex;flex-direction:column;justify-content:space-between;padding:18px;border-radius:18px;border:1.5px solid #a7f3d0;background:#ffffff;box-shadow:0 3px 12px rgba(8,55,39,0.06);">
            <div>
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;">
                <div style="font-size:2rem;width:48px;height:48px;border-radius:12px;background:#d1fae5;display:flex;align-items:center;justify-content:center;">📖</div>
                <div>
                  <h3 style="font-size:1.15rem;font-weight:800;color:#083727;margin:0;">${isEn ? "My Stories" : "মোৰ কাহিনী"}</h3>
                  <div style="font-size:0.82rem;color:#059669;font-weight:700;">${isEn ? "Life stories & memories" : "জীৱনৰ কাহিনী আৰু স্মৃতি"}</div>
                </div>
              </div>
              <p style="font-size:0.88rem;color:#414944;line-height:1.4;margin:0 0 12px;">${isEn ? "Listen to and enjoy cherished moments from your childhood home and family." : "আপোনাৰ শৈশৱ আৰু পৰিয়ালৰ মধুৰ স্মৃতিবোৰ শুনক আৰু চাওক।"}</p>
            </div>
            <button class="btn btn-primary btn-full" data-route="companion" style="padding:10px;font-weight:800;border-radius:12px;background:#0b6b44;border-color:#0b6b44;">
              <span>${isEn ? "📖 Listen to My Stories" : "📖 মোৰ কাহিনী চাওক"}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}


/**
 * SmritiSetu — Surface 2: Home / Today (home-today.js)
 * -------------------------------------------------------------
 * Role-Specific Minimalist Cognitive Partitioning:
 *   1. Elder Mode (Dementia Patient UX):
 *      - Drastically reduced cognitive overload (Zero technical pills, zero telemetry clutter)
 *      - Warm voice greeting, local date, and gentle weather in user's active language
 *      - 4 Simple Peaceful Choices:
 *          1. Play Gentle Game ("আজিৰ খেল আৰম্ভ কৰক • Start Gentle Game Now")
 *          2. Family Voices/Album (Daughter Ananya voice message + photo album)
 *          3. Today's Helpful Routine ("দৈনিক যত্ন তালিকা" - tea & clean water)
 *          4. Talk with Bulbuli Companion (Friendly voice conversation)
 *      - Reassuring Peace of Mind banner
 *
 *   2. Caregiver Mode (Family UX):
 *      - Daily Care & Medication Checklist adherence (interactive completion meter)
 *      - Sleep & Sundowning tracker (circadian twilight soothe trigger)
 *      - 1-Click WhatsApp Family Digest
 *      - Cognitive Stability trends & 7-day rhythm
 *      - Doctor consultation notes & care journal
 *
 *   3. Nurse / ASHA Worker Mode (Clinical UX):
 *      - Patient Roster with risk status & clinical action buttons
 *      - Vital Signs recording (Blood Pressure, SpO2, Pulse, Glucose, Temp)
 *      - Clinical Observation Assessments (MoCA/MMSE aligned 9-point screening)
 *      - Zero-Net QR Health Passport scanner
 *      - ABDM FHIR Health ID Card & NDHM compliant export
 */
(function (global) {
  "use strict";

  function t(k, fallback) {
    return (global.SmritiI18n && global.SmritiI18n.t) ? global.SmritiI18n.t(k, fallback) : fallback;
  }

  function getTimeGreeting() {
    var hour = new Date().getHours();
    if (hour < 12) {
      return {
        badge: t("badge_morning", "ৰাতিপুৱা • Morning"),
        greeting: t("greeting_morning", "Good Morning"),
        greetingAs: t("greeting_morning", "সুপ্ৰভাত"),
        icon: "wb_sunny",
        breeze: t("breeze_morning", "Pleasant morning with a gentle breeze across the Brahmaputra")
      };
    }
    if (hour < 17) {
      return {
        badge: t("badge_afternoon", "দুপৰীয়া • Afternoon"),
        greeting: t("greeting_afternoon", "Good Afternoon"),
        greetingAs: t("greeting_afternoon", "নমস্কাৰ"),
        icon: "wb_sunny",
        breeze: t("breeze_afternoon", "Gentle afternoon warmth under the shade of Assam tea trees")
      };
    }
    return {
      badge: t("badge_evening", "গধূলি আৰাম • Evening"),
      greeting: t("greeting_evening", "Good Evening"),
      greetingAs: t("greeting_evening", "শুভ গধূলি"),
      icon: "wb_twilight",
      breeze: t("breeze_evening", "Calming flute melodies as the twilight sets in")
    };
  }

  function getFormattedDate() {
    var curLang = (global.SmritiStorage && global.SmritiStorage.getLanguage) ? global.SmritiStorage.getLanguage() : "as-IN";
    var locale = curLang || "as-IN";
    var options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
    try {
      return new Date().toLocaleDateString(locale, options);
    } catch (e) {
      return new Date().toLocaleDateString(undefined, options);
    }
  }

  // =========================================================================
  // 1. ELDER MODE (Minimalist Dementia Patient UX)
  // =========================================================================
  function renderElderHero(profile) {
    var greeting = getTimeGreeting();
    var elderName = (profile && profile.displayName) ? profile.displayName : "Dharitri Devi";
    var todayWord = t("today_is", "আজি");

    return (
      '<div class="elder-hero-card animate-fade">' +
      '  <div class="hero-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
      '    <div class="greeting-badge" style="display:inline-flex;align-items:center;gap:6px;background:#ffffff;padding:6px 16px;border-radius:999px;border:1px solid #c0c8c2;font-weight:700;font-size:0.92rem;color:#083727;">' +
      '      <span class="material-symbols-outlined" style="color:#c2410c;font-size:22px;font-variation-settings:\'FILL\' 1;">' + greeting.icon + '</span>' +
      '      <span>' + greeting.greetingAs + ' • ' + greeting.badge + '</span>' +
      '    </div>' +
      '    <button class="hero-speech-btn" id="tts-header-btn" title="' + t("listen_screen", "পৃষ্ঠা শুনক • Listen to time and greeting aloud") + '" aria-label="' + t("listen_screen", "Listen to time and greeting aloud") + '" style="width:52px;height:52px;border-radius:50%;background:#ffdcbf;color:#2d1600;border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px rgba(105,59,0,0.15);">' +
      '      <span class="material-symbols-outlined" style="font-size:28px;font-variation-settings:\'FILL\' 1;">volume_up</span>' +
      '    </button>' +
      '  </div>' +
      '  <div>' +
      '    <div style="display:flex;align-items:center;gap:8px;">' +
      '      <h1 class="hero-welcome-title" style="font-family:var(--font-serif);font-size:1.85rem;font-weight:700;color:#083727;margin:0;line-height:1.2;">' +
      '        ' + greeting.greetingAs + ', ' + elderName +
      '      </h1>' +
      '      <span class="material-symbols-outlined" style="color:#0b6b44;font-size:28px;font-variation-settings:\'FILL\' 1;">spa</span>' +
      '    </div>' +
      '    <p class="hero-welcome-sub" style="font-size:1.02rem;color:#161d1a;margin:6px 0 0 0;">' +
      '      ' + todayWord + ' ' + getFormattedDate() + ' • Tezpur, Sonitpur' +
      '    </p>' +
      '  </div>' +
      '  <div class="hero-breeze-note" style="display:flex;align-items:center;gap:8px;margin-top:10px;font-size:0.92rem;color:#414944;">' +
      '    <span style="font-size:20px;">☀️</span>' +
      '    <span>' + greeting.breeze + '</span>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderElderCompanionCard(profile) {
    var elderName = (profile && profile.displayName) ? profile.displayName.split(" ")[0] : t("elder_name_default", "আইতা");
    var defaultQuote = "“সুপ্ৰভাত " + elderName + "! বেলি ওলাইছে। আজি মনটো শান্ত কৰিবলৈ এটা সৰু স্মৃতি খেল খেলিব নে পৰিয়ালৰ মাত-কথা শুনিব?”";
    var quote = t("elder_companion_quote", defaultQuote);

    return (
      '<div class="smriti-companion-card animate-fade" style="background:#ffffff;border-radius:24px;padding:22px;border:1px solid rgba(8,55,39,0.08);box-shadow:var(--shadow-card);display:flex;flex-direction:column;gap:16px;">' +
      '  <div style="display:flex;align-items:flex-start;gap:14px;">' +
      '    <div style="width:54px;height:54px;border-radius:50%;background:linear-gradient(135deg,#ecfdf5,#fef3c7);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 12px rgba(8,55,39,0.2);border:1.5px solid #86efac;">' +
      '      <img class="bulbuli-avatar-img" src="assets/bulbuli-icon.svg" alt="" width="42" height="42" aria-hidden="true">' +
      '    </div>' +
      '    <div style="flex:1;">' +
      '      <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">' +
      '        <span style="font-weight:800;font-size:0.88rem;letter-spacing:0.05em;color:#0b6b44;text-transform:uppercase;">' + t("companion_title", "বুলবুলি সংগী • Bulbuli Companion") + '</span>' +
      '      </div>' +
      '      <p style="font-family:var(--font-serif);font-size:1.15rem;font-weight:600;color:#161d1a;line-height:1.5;margin:0;">' +
      '        ' + quote +
      '      </p>' +
      '    </div>' +
      '  </div>' +
      '  <div class="companion-actions-row" style="display:flex;flex-direction:column;gap:10px;">' +
      '    <button class="btn-summary-audio" id="play-summary-btn" type="button" aria-label="' + t("listen_calm_summary", "Listen to Today\'s Summary") + '" style="min-height:64px;border-radius:16px;background:#e3eae5;color:#083727;border:1px solid rgba(8,55,39,0.12);padding:12px 18px;display:flex;align-items:center;gap:14px;text-align:left;cursor:pointer;">' +
      '      <span style="width:42px;height:42px;border-radius:50%;background:#ffdcbf;color:#2d1600;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' +
      '        <span class="material-symbols-outlined" style="font-size:24px;font-variation-settings:\'FILL\' 1;">play_arrow</span>' +
      '      </span>' +
      '      <div style="display:flex;flex-direction:column;">' +
      '        <span style="font-size:1.02rem;font-weight:700;color:#083727;">' + t("listen_calm_summary", "আজিৰ বাৰ্তা শুনক • Listen to Calm Summary") + '</span>' +
      '        <span style="font-size:0.85rem;color:#414944;">' + t("summary_sub", "মৰমৰ কণ্ঠত দিনটোৰ পৰিকল্পনা") + '</span>' +
      '      </div>' +
      '    </button>' +
      '    <button class="btn-tap-talk" id="hero-talk-btn" type="button" aria-label="' + t("talk_bulbuli", "Tap to Talk") + '" style="min-height:64px;border-radius:16px;background:#234e3d;color:#ffffff;border:none;padding:12px 18px;display:flex;align-items:center;gap:14px;text-align:left;cursor:pointer;box-shadow:0 4px 14px rgba(8,55,39,0.15);">' +
      '      <span style="width:42px;height:42px;border-radius:50%;background:#ffffff;color:#234e3d;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' +
      '        <span class="material-symbols-outlined" style="font-size:24px;font-variation-settings:\'FILL\' 1;">mic</span>' +
      '      </span>' +
      '      <div style="display:flex;flex-direction:column;">' +
      '        <span style="font-size:1.02rem;font-weight:700;color:#ffffff;">' + t("talk_bulbuli", "কথা পাতক • Talk with Bulbuli") + '</span>' +
      '        <span style="font-size:0.85rem;color:#beedd6;">' + t("talk_bulbuli_sub", "নিজৰ ভাষাত যিকোনো সময়ত মাত দিয়ক") + '</span>' +
      '      </div>' +
      '    </button>' +
      '  </div>' +
      '</div>'
    );
  }

    function renderElderPeacefulChoices() {
    var gamification = global.SmritiStorage && global.SmritiStorage.getGamificationData ? global.SmritiStorage.getGamificationData() : { blossoms: 5, xp: 140 };
    var blossoms = gamification.blossoms || 5;

    return (
      '<div class="daily-activities-section animate-fade" style="display:flex;flex-direction:column;gap:20px;">' +

      // A. Biophilic Memory Garden & Peace Blossom Tracker
      '  <div class="elder-garden-card" id="elder-memory-garden-card" style="background:linear-gradient(135deg, #e8f5ec, #d7eedf);border:1.5px solid #a3d9b2;border-radius:24px;padding:22px;box-shadow:var(--shadow-card);position:relative;overflow:hidden;">' +
      '    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:12px;">' +
      '      <div style="display:flex;align-items:center;gap:12px;">' +
      '        <div style="width:48px;height:48px;border-radius:50%;background:#ffffff;display:flex;align-items:center;justify-content:center;font-size:26px;box-shadow:0 4px 12px rgba(11,107,68,0.18);">🌸</div>' +
      '        <div>' +
      '          <h3 style="font-family:var(--font-serif);font-size:1.3rem;font-weight:800;color:#083727;margin:0;">' + t("garden_title", "স্মৃতিৰ ফুলনি • Biophilic Memory Garden") + '</h3>' +
      '          <div style="font-size:0.88rem;color:#0b6b44;font-weight:700;margin-top:2px;">' + t("garden_blossoms", "৫টা কপৌ ফুল ফুলিছে • " + blossoms + " Blossoms in Bloom") + '</div>' +
      '        </div>' +
      '      </div>' +
      '      <button class="btn btn-small btn-primary" id="garden-water-btn" style="background:#0b6b44;border-color:#0b6b44;font-weight:800;border-radius:999px;display:inline-flex;align-items:center;gap:6px;">' +
      '        <span class="material-symbols-outlined" style="font-size:18px;">water_drop</span> ' + t("garden_water_btn", "পানী দিয়ক • Water Garden (+5 XP)") +
      '      </button>' +
      '    </div>' +
      '    <div class="garden-flower-bed" style="display:flex;gap:12px;align-items:center;justify-content:center;padding:12px;background:rgba(255,255,255,0.7);border-radius:18px;margin-top:8px;">' +
      '      <span style="font-size:32px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.1));" title="Kopou Orchid">🪷</span>' +
      '      <span style="font-size:32px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.1));" title="Pink Lotus">🌸</span>' +
      '      <span style="font-size:32px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.1));" title="Foxtail Orchid">🪷</span>' +
      '      <span style="font-size:32px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.1));" title="Sacred Lotus">🌸</span>' +
      '      <span style="font-size:32px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.1));" title="Tea Blossom">🪷</span>' +
      '    </div>' +
      '  </div>' +

      // B. Calm Nature Soundscape Sanctuary (100% Offline Web Audio)
      '  <div class="nature-soundscape-card" style="background:#ffffff;border:1.5px solid #d1dcd5;border-radius:22px;padding:20px;box-shadow:var(--shadow-card);">' +
      '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">' +
      '      <div style="display:flex;align-items:center;gap:10px;">' +
      '        <span style="font-size:24px;">🍃</span>' +
      '        <div>' +
      '          <h4 style="margin:0;font-size:1.15rem;font-weight:800;color:#083727;">' + t("soundscape_title", "শান্ত প্ৰকৃতিৰ সুৰ • Nature Soundscapes") + '</h4>' +
      '          <div style="font-size:0.82rem;color:var(--text-muted);">' + t("soundscape_sub", "100% offline acoustic soundscapes for peace & rest") + '</div>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(135px, 1fr));gap:10px;">' +
      '      <button class="btn btn-secondary soundscape-btn" id="soundscape-rain-btn" style="border-radius:14px;padding:10px 14px;font-size:0.92rem;font-weight:700;display:flex;align-items:center;gap:8px;justify-content:center;">' +
      '        <span>🌧️</span> <span>' + t("sound_rain", "বৰষুণৰ সুৰ • Rain") + '</span>' +
      '      </button>' +
      '      <button class="btn btn-secondary soundscape-btn" id="soundscape-breeze-btn" style="border-radius:14px;padding:10px 14px;font-size:0.92rem;font-weight:700;display:flex;align-items:center;gap:8px;justify-content:center;">' +
      '        <span>🍃</span> <span>' + t("sound_breeze", "বাগিচাৰ বতাহ • Breeze") + '</span>' +
      '      </button>' +
      '      <button class="btn btn-secondary soundscape-btn" id="soundscape-flute-btn" style="border-radius:14px;padding:10px 14px;font-size:0.92rem;font-weight:700;display:flex;align-items:center;gap:8px;justify-content:center;">' +
      '        <span>🪈</span> <span>' + t("sound_flute", "গধূলি বাঁহী • Flute") + '</span>' +
      '      </button>' +
      '      <button class="btn btn-secondary soundscape-btn" id="soundscape-bell-btn" style="border-radius:14px;padding:10px 14px;font-size:0.92rem;font-weight:700;display:flex;align-items:center;gap:8px;justify-content:center;">' +
      '        <span>🔔</span> <span>' + t("sound_bell", "মন্দিৰ ঘণ্টা • Bell") + '</span>' +
      '      </button>' +
      '    </div>' +
      '  </div>' +

      // C. The 4 Peaceful Choices (Responsive 2x2 Grid on Laptop/Desktop)
      '  <div>' +
      '    <div style="display:flex;justify-content:space-between;align-items:center;padding:0 4px;margin-bottom:14px;">' +
      '      <h2 style="font-family:var(--font-serif);font-size:1.45rem;font-weight:800;color:#083727;margin:0;">' + t("peaceful_choices_title", "শান্তিপূৰ্ণ পছন্দসমূহ • Peaceful Choices") + '</h2>' +
      '      <span style="font-size:0.88rem;color:#414944;font-weight:700;">' + t("peaceful_choices_sub", "৪টা সৰল উপায়") + '</span>' +
      '    </div>' +
      '    <div class="dashboard-grid-equal-2col">' +

      // 1. Play Gentle Game
      '      <div class="activity-choice-card" style="background:#ffffff;border:1px solid rgba(8,55,39,0.08);border-radius:22px;padding:22px;box-shadow:var(--shadow-card);display:flex;flex-direction:column;gap:14px;">' +
      '        <div style="display:flex;align-items:center;gap:14px;">' +
      '          <div style="width:52px;height:52px;border-radius:16px;background:#fe8c58;color:#ffffff;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 2px 8px rgba(254,140,88,0.25);">' +
      '            <span class="material-symbols-outlined" style="font-size:30px;font-variation-settings:\'FILL\' 1;">extension</span>' +
      '          </div>' +
      '          <div>' +
      '            <h3 style="font-family:var(--font-serif);font-size:1.25rem;font-weight:700;color:#083727;margin:0;">' + t("choice_game_title", "মস্তিষ্কৰ শান্ত খেল • Play Gentle Game") + '</h3>' +
      '            <div style="font-size:0.88rem;color:#9d4314;font-weight:600;margin-top:2px;">' + t("choice_game_sub", "প্ৰশান্ত আৰু আনন্দদায়ক অভ্যাস") + '</div>' +
      '          </div>' +
      '        </div>' +
      '        <p style="font-size:0.95rem;color:#161d1a;line-height:1.5;margin:0;">' +
      '          ' + t("choice_game_desc", "চিনাকি অসমীয়া ঐতিহ্য সামগ্ৰী, চৰাইৰ মাত আৰু বাঁহীৰ সুৰৰ সৈতে আনন্দ লওক।") +
      '        </p>' +
      '        <button class="btn btn-primary btn-full" id="act-play-game-btn" style="width:100%;min-height:60px;border-radius:16px;background:#083727;color:#ffffff;border:none;font-weight:700;font-size:1.05rem;display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer;box-shadow:0 4px 14px rgba(8,55,39,0.2);">' +
      '          <span class="material-symbols-outlined" style="font-size:28px;font-variation-settings:\'FILL\' 1;">play_circle</span>' +
      '          <span>' + t("choice_game_btn", "আজিৰ খেল আৰম্ভ কৰক • Start Gentle Game Now") + '</span>' +
      '        </button>' +
      '      </div>' +

      // 2. Family Voices & Album
      '      <div class="activity-choice-card" style="background:#ffffff;border:1px solid rgba(8,55,39,0.08);border-radius:22px;padding:22px;box-shadow:var(--shadow-card);display:flex;flex-direction:column;gap:14px;">' +
      '        <div style="display:flex;align-items:center;gap:14px;">' +
      '          <div style="width:52px;height:52px;border-radius:16px;background:#e3eae5;color:#083727;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' +
      '            <span class="material-symbols-outlined" style="font-size:30px;font-variation-settings:\'FILL\' 1;">photo_library</span>' +
      '          </div>' +
      '          <div>' +
      '            <h3 style="font-family:var(--font-serif);font-size:1.25rem;font-weight:700;color:#083727;margin:0;">' + t("choice_voices_title", "পৰিয়াল আৰু স্মৃতি • Family Voices & Album") + '</h3>' +
      '            <div style="font-size:0.88rem;color:#234e3d;font-weight:600;margin-top:2px;">' + t("choice_voices_sub", "চেনেহৰ সন্তান আৰু আত্মীয়ৰ মাত") + '</div>' +
      '          </div>' +
      '        </div>' +
      '        <div class="ananya-voice-card" style="background:#eef5f0;border-radius:16px;padding:12px 16px;display:flex;align-items:center;gap:12px;">' +
      '          <div style="width:48px;height:48px;border-radius:50%;background:#ffdbcd;display:flex;align-items:center;justify-content:center;font-size:24px;flex-shrink:0;">👩🏽</div>' +
      '          <div style="flex:1;min-width:0;">' +
      '            <div style="font-weight:700;font-size:0.96rem;color:#083727;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + t("voice_note_ananya", "অনন্যাৰ কণ্ঠ বাৰ্তা • Voice note") + '</div>' +
      '            <div style="font-size:0.82rem;color:#414944;">' + t("voice_note_time", "পুৱা প্ৰেৰণ কৰা • ৪২ চেকেণ্ড") + '</div>' +
      '          </div>' +
      '          <button id="ananya-play-btn" type="button" aria-label="Play Ananya voice message" style="width:44px;height:44px;border-radius:50%;background:#9d4314;color:#ffffff;border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;box-shadow:0 2px 8px rgba(157,67,20,0.3);">' +
      '            <span class="material-symbols-outlined" style="font-size:26px;font-variation-settings:\'FILL\' 1;">play_arrow</span>' +
      '          </button>' +
      '        </div>' +
      '        <button class="btn btn-terracotta btn-full" id="act-open-memories-btn" style="width:100%;min-height:60px;border-radius:16px;background:#9d4314;color:#ffffff;border:none;font-weight:700;font-size:1.05rem;display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer;box-shadow:0 4px 14px rgba(157,67,20,0.25);">' +
      '          <span class="material-symbols-outlined" style="font-size:26px;">photo_album</span>' +
      '          <span>' + t("open_album_btn", "ফটো এলবাম চাওক • Open Family Album & Voices") + '</span>' +
      '        </button>' +
      '      </div>' +

      // 3. Today's Helpful Routine (tea/water)
      '      <div class="activity-choice-card" style="background:#ffffff;border:1px solid rgba(8,55,39,0.08);border-radius:22px;padding:22px;box-shadow:var(--shadow-card);display:flex;flex-direction:column;gap:14px;">' +
      '        <div style="display:flex;align-items:center;gap:14px;">' +
      '          <div style="width:52px;height:52px;border-radius:16px;background:#beedd6;color:#002115;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' +
      '            <span class="material-symbols-outlined" style="font-size:30px;font-variation-settings:\'FILL\' 1;">notifications_active</span>' +
      '          </div>' +
      '          <div>' +
      '            <h3 style="font-family:var(--font-serif);font-size:1.25rem;font-weight:700;color:#083727;margin:0;">' + t("choice_routine_title", "দৈনিক নিয়ম • Daily Care Routine") + '</h3>' +
      '            <div class="activity-card-sub" style="font-size:0.88rem;color:#414944;font-weight:600;margin-top:2px;">' + t("choice_routine_sub", "দৈনিক যত্ন তালিকা • Care Checklist") + '</div>' +
      '          </div>' +
      '        </div>' +
      '        <div style="display:flex;flex-direction:column;gap:10px;">' +
      '          <div style="background:#e8f5ed;border-radius:14px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
      '            <div style="display:flex;align-items:center;gap:10px;">' +
      '              <span class="material-symbols-outlined" style="color:#083727;font-size:24px;">task_alt</span>' +
      '              <span style="font-size:0.95rem;font-weight:600;color:#083727;">' + t("routine_tea", "ৰাতিপুৱাৰ লাল চাহ খাইছে (Morning Tea)") + '</span>' +
      '            </div>' +
      '            <span style="font-size:0.84rem;font-weight:700;color:#083727;white-space:nowrap;">' + t("completed_check", "Completed ✓") + '</span>' +
      '          </div>' +
      '          <div style="background:#e3eae5;border-radius:14px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
      '            <div style="display:flex;align-items:center;gap:10px;">' +
      '              <span class="material-symbols-outlined" style="color:#9d4314;font-size:24px;">water_drop</span>' +
      '              <div>' +
      '                <div style="font-size:0.95rem;font-weight:600;color:#161d1a;">' + t("routine_water", "এক গিলাচ বিশুদ্ধ পানী খাওক (Drink Water)") + '</div>' +
      '                <div style="font-size:0.8rem;color:#414944;">' + t("routine_water_due", "Due soon at 11:30 AM") + '</div>' +
      '              </div>' +
      '            </div>' +
      '            <button id="water-done-btn" type="button" style="min-height:42px;padding:0 16px;border-radius:8px;background:#ffffff;color:#9d4314;border:none;font-weight:700;font-size:0.88rem;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,0.1);">' + t("done_btn", "Done") + '</button>' +
      '          </div>' +
      '        </div>' +
      '      </div>' +

      // 4. Talk with Bulbuli Companion
      '      <div class="activity-choice-card" style="background:#ffffff;border:1px solid rgba(8,55,39,0.08);border-radius:22px;padding:22px;box-shadow:var(--shadow-card);display:flex;flex-direction:column;gap:14px;">' +
      '        <div style="display:flex;align-items:center;gap:14px;">' +
      '          <div style="width:52px;height:52px;border-radius:16px;background:#ffdcbf;color:#2d1600;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' +
      '            <span class="material-symbols-outlined" style="font-size:30px;font-variation-settings:\'FILL\' 1;">forum</span>' +
      '          </div>' +
      '          <div>' +
      '            <h3 style="font-family:var(--font-serif);font-size:1.25rem;font-weight:700;color:#083727;margin:0;">' + t("choice_companion_title", "বুলবুলিৰ সৈতে কথা পাতক • Talk with Bulbuli") + '</h3>' +
      '            <div style="font-size:0.88rem;color:#9d4314;font-weight:600;margin-top:2px;">' + t("choice_companion_sub", "দৈনিক মৰমৰ সংগী • Friendly Companion") + '</div>' +
      '          </div>' +
      '        </div>' +
      '        <p style="font-size:0.95rem;color:#161d1a;line-height:1.5;margin:0;">' +
      '          ' + t("choice_companion_desc", "মনৰ অনুভূতি জনাওক, পুৰণি গাঁৱৰ কাহিনী বা পৰম্পৰাগত ৰন্ধন প্ৰণালী আলোচনা কৰক।") +
      '        </p>' +
      '        <button class="btn btn-terracotta btn-full" id="act-friendly-chat-btn" style="width:100%;min-height:60px;border-radius:16px;background:#9d4314;color:#ffffff;border:none;font-weight:700;font-size:1.05rem;display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer;box-shadow:0 4px 14px rgba(157,67,20,0.25);">' +
      '          <span class="material-symbols-outlined" style="font-size:26px;">mic</span>' +
      '          <span>' + t("start_conversation_btn", "কথা আৰম্ভ কৰক • Start Friendly Conversation") + '</span>' +
      '        </button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +

      // Reassurance Banner
      '  <div class="peace-of-mind-banner" style="background:#e8f0ea;border-radius:20px;padding:20px;display:flex;align-items:flex-start;gap:14px;border:1px solid rgba(8,55,39,0.12);">' +
      '    <div style="width:44px;height:44px;border-radius:50%;background:#083727;color:#ffffff;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' +
      '      <span class="material-symbols-outlined" style="font-size:24px;">eco</span>' +
      '    </div>' +
      '    <div style="flex:1;">' +
      '      <div style="font-family:var(--font-serif);font-size:1.15rem;font-weight:700;color:#083727;margin-bottom:4px;">' + t("peace_banner_title", "মনৰ শান্তি • Peace of Mind") + '</div>' +
      '      <div style="font-size:0.95rem;color:#161d1a;line-height:1.55;">' +
      '        ' + t("peace_banner_text", "🌿 সকলো শান্তিপূৰ্ণ। সকলো তথ্য ডিভাইচত সুৰক্ষিত সংৰক্ষিত আছে। <strong>আশা বাইদেউ মীনা শইকীয়া</strong> কালি পুৱা দেখা কৰিবলৈ আহিব।") +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>'
    );
  }

  // =========================================================================
  // 2. CAREGIVER MODE (Family UX — Responsive 2-Column Dashboard)
  // =========================================================================
  function renderCaregiverOverview(profile) {
    var rems = global.SmritiStorage ? global.SmritiStorage.getReminders() : [];
    var completed = rems.filter(function (r) { return r.completed; }).length;
    var total = Math.max(1, rems.length);
    var pct = Math.round((completed / total) * 100);

    return (
      '<div class="caregiver-overview-view animate-fade" style="display:flex;flex-direction:column;gap:20px;">' +
      '  <div class="caregiver-hero-banner" style="background:linear-gradient(135deg,#fff2e8,#ffedd5);border:1.5px solid #fed7aa;border-radius:22px;padding:22px;">' +
      '    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">' +
      '      <div>' +
      '        <span style="background:#c2410c;color:#ffffff;font-size:0.75rem;font-weight:800;padding:3px 12px;border-radius:999px;">' + t("cg_dashboard_title", "পৰিয়ালৰ যত্নকৰ্তা • Family Caregiver Dashboard") + '</span>' +
      '        <h2 style="font-family:var(--font-serif);font-size:1.6rem;font-weight:800;color:#7c2d12;margin:8px 0 4px 0;">' +
      '          ' + (profile.displayName || "Dharitri Devi") + ' — ' + t("cg_summary", "যত্ন সাৰাংশ") +
      '        </h2>' +
      '        <p style="margin:0;font-size:0.94rem;color:#9a3412;">' + t("cg_household", "তেজপুৰ পৰিয়াল • প্ৰাথমিক যত্নকৰ্তা: প্ৰণৱ বৰুৱা (ল’ৰা)") + '</p>' +
      '      </div>' +
      '      <button class="btn btn-secondary btn-small" id="caregiver-sunset-soothe-btn" style="background:#ffffff;border:1.5px solid #ea580c;color:#c2410c;font-weight:700;">' +
      '        <span class="material-symbols-outlined" style="font-size:18px;">wb_twilight</span> ' + t("cg_sunset_btn", "গধূলি আৰাম • Sunset Soothe") +
      '      </button>' +
      '    </div>' +
      '  </div>' +

      // Responsive 2-Column Grid Layout for Caregiver Dashboard
      '  <div class="dashboard-grid-2col">' +
      '    <div style="display:flex;flex-direction:column;gap:20px;">' +

      // Left Col Card 1: Daily Care & Medication Checklist Adherence
      '      <div class="care-adherence-card" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;padding:22px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">' +
      '        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
      '          <h3 style="font-size:1.2rem;font-weight:800;color:#083727;margin:0;">' + t("cg_checklist_title", "দৈনিক যত্ন আৰু ঔষধৰ নিয়ম • Checklist Adherence") + '</h3>' +
      '          <span style="font-size:1.15rem;font-weight:800;color:#0b6b44;">' + completed + '/' + total + ' (' + pct + '%)</span>' +
      '        </div>' +
      '        <div style="height:12px;background:#e2e8f0;border-radius:999px;overflow:hidden;margin-bottom:16px;">' +
      '          <div style="height:100%;background:#0b6b44;width:' + pct + '%;transition:width 0.3s ease;"></div>' +
      '        </div>' +
      '        <div style="display:flex;flex-direction:column;gap:8px;">' +
      rems.slice(0, 4).map(function (r) {
        return (
          '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:' + (r.completed ? '#f0fdf4' : '#f8fafc') + ';border-radius:12px;border:1px solid ' + (r.completed ? '#bbf7d0' : '#e2e8f0') + ';">' +
          '  <div style="display:flex;align-items:center;gap:10px;">' +
          '    <span class="material-symbols-outlined" style="color:' + (r.completed ? '#16a34a' : '#94a3b8') + ';">' + (r.completed ? 'check_circle' : 'radio_button_unchecked') + '</span>' +
          '    <span style="font-size:0.94rem;font-weight:600;color:#1e293b;">' + r.title + '</span>' +
          '  </div>' +
          '  <span style="font-size:0.82rem;color:#64748b;">' + (r.time || 'Routine') + '</span>' +
          '</div>'
        );
      }).join("") +
      '        </div>' +
      '      </div>' +

      // Left Col Card 2: 1-Click WhatsApp Family Digest
      '      <div class="whatsapp-digest-card" style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:20px;padding:20px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">' +
      '        <div style="flex:1;min-width:240px;">' +
      '          <div style="font-weight:800;color:#166534;font-size:1.1rem;display:flex;align-items:center;gap:8px;">' +
      '            <span class="material-symbols-outlined" style="color:#16a34a;">share</span>' +
      '            ' + t("cg_whatsapp_title", "পৰিয়াললৈ ৱাটছএপ আপডেট • 1-Click WhatsApp Family Digest") +
      '          </div>' +
      '          <div style="font-size:0.88rem;color:#475569;margin-top:4px;">' +
      '            ' + t("cg_whatsapp_sub", "পৰিয়ালৰ সদস্যসকললৈ আজিৰ খেলা, স্বাস্থ্য আৰু ৰুটিনৰ খবৰ তৎক্ষণাৎ প্ৰেৰণ কৰক।") +
      '          </div>' +
      '        </div>' +
      '        <button class="btn btn-primary" id="share-whatsapp-digest-btn" style="background:#25d366;border-color:#25d366;display:inline-flex;align-items:center;gap:8px;font-weight:800;border-radius:999px;">' +
      '          <span class="material-symbols-outlined">send</span> ' + t("cg_whatsapp_btn", "ৱাটছএপত শ্বেয়াৰ কৰক") +
      '        </button>' +
      '      </div>' +
      '    </div>' +

      // Right Column
      '    <div style="display:flex;flex-direction:column;gap:20px;">' +

      // Right Col Card 1: Sleep & Sundowning Tracker
      '      <div class="sleep-tracker-card" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;padding:22px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">' +
      '        <h3 style="font-size:1.2rem;font-weight:800;color:#083727;margin:0 0 14px 0;">' + t("cg_sleep_title", "নিদ্ৰা আৰু গধূলি স্থিতি • Sleep & Sundowning Tracker") + '</h3>' +
      '        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">' +
      '          <div style="background:#f1f5f9;padding:16px;border-radius:14px;">' +
      '            <div style="font-size:0.82rem;color:#64748b;font-weight:700;">' + t("cg_last_night_sleep", "ৰাতিৰ নিদ্ৰা • Last Night Sleep") + '</div>' +
      '            <div style="font-size:1.35rem;font-weight:800;color:#1e293b;margin-top:4px;">' + t("cg_sleep_stat", "৭.৫ ঘণ্টা (শান্ত)") + '</div>' +
      '            <div style="font-size:0.82rem;color:#16a34a;margin-top:2px;">' + t("cg_sleep_sub", "✓ ১ বাৰ সাৰ পাইছিল, গভীৰ নিদ্ৰা") + '</div>' +
      '          </div>' +
      '          <div style="background:#fff7ed;padding:16px;border-radius:14px;border:1px solid #fed7aa;">' +
      '            <div style="font-size:0.82rem;color:#9a3412;font-weight:700;">' + t("cg_sundowning_risk", "সান্ধ্যকালীন চঞ্চলতা • Sundowning Risk") + '</div>' +
      '            <div style="font-size:1.35rem;font-weight:800;color:#c2410c;margin-top:4px;">' + t("cg_sundowning_stat", "নিম্ন / সুস্থিৰ") + '</div>' +
      '            <div style="font-size:0.82rem;color:#9a3412;margin-top:2px;">' + t("cg_sundowning_sub", "🌅 গধূলি বাঁহীৰ সুৰত শান্ত অৱস্থা") + '</div>' +
      '          </div>' +
      '        </div>' +
      '      </div>' +

      // Right Col Card 2: Cognitive Stability & Doctor Notes
      '      <div class="cognitive-trends-card" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;padding:22px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">' +
      '        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
      '          <h3 style="font-size:1.2rem;font-weight:800;color:#083727;margin:0;">' + t("cg_stability_title", "মস্তিষ্কৰ স্থিৰতা আৰু প্ৰগতি • Cognitive Stability Trends") + '</h3>' +
      '          <span style="background:#e8f5ed;color:#0b6b44;font-weight:700;padding:4px 12px;border-radius:999px;font-size:0.82rem;">' + t("cg_stability_badge", "৮৮% সুস্থিৰ (Steady)") + '</span>' +
      '        </div>' +
      '        <p style="font-size:0.92rem;color:#475569;line-height:1.5;margin:0 0 14px 0;">' +
      '          ' + t("cg_stability_desc", "দৈনিক স্মৃতি খেলসমূহত সিদ্ধান্ত গ্ৰহণৰ গতি শান্ত আৰু সন্তোষজনক (গড় সময়: ২.৩ চেকেণ্ড)। চাহৰ ৰুটিন আৰু পৰম্পৰাগত ফুল বাছনি সুচাৰুৰূপে সম্পন্ন হৈছে।") +
      '        </p>' +
      '        <div style="background:#f8fafc;padding:12px 14px;border-radius:12px;border-left:4px solid #0284c7;margin-bottom:14px;font-size:0.88rem;">' +
      '          <strong>' + t("cg_doctor_quote_title", "ডাঃ বি. কে. শৰ্মা (স্নায়ুৰোগ বিশেষজ্ঞ, তেজপুৰ):") + '</strong>' +
      '          <p style="margin:4px 0 0 0;color:#334155;">' + t("cg_doctor_quote_text", "“ৰাতিপুৱাৰ নিয়মানুবৰ্তিতা বৰ ভাল। গধূলিৰ সময়ত বাঁহীৰ সুৰ বজোৱাটো অব্যাহত ৰাখক। পৰৱৰ্তী পৰীক্ষা অহা মঙলবাৰে।”") + '</p>' +
      '        </div>' +
      '        <div style="display:flex;gap:10px;">' +
      '          <input type="text" id="new-care-note-input" class="input-large" placeholder="' + t("cg_note_placeholder", "যত্নকৰ্তাৰ আজিৰ টোকা লিখক...") + '" style="flex:1;border:1px solid #cbd5e1;border-radius:10px;padding:10px 14px;">' +
      '          <button class="btn btn-primary" id="save-care-note-btn" style="font-weight:700;">' + t("cg_save_note_btn", "সংৰক্ষণ") + '</button>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>'
    );
  }

  // =========================================================================
  // 3. NURSE / ASHA WORKER MODE (Clinical UX — Responsive 2-Column Dashboard)
  // =========================================================================

  function renderAshaClinicalOverview(profile) {
    return (
      '<div class="asha-clinical-view animate-fade" style="display:flex;flex-direction:column;gap:18px;">' +
      '  <div class="asha-hero-banner" style="background:linear-gradient(135deg,#e8effc,#dbeafe);border:1.5px solid #93c5fd;border-radius:20px;padding:20px;">' +
      '    <span style="background:#1e40af;color:#ffffff;font-size:0.75rem;font-weight:800;padding:3px 10px;border-radius:999px;">' + t("asha_dashboard_title", "আশা আৰু স্বাস্থ্য সহায়িকা ক্লিনিক কাৰ্যসূচী • Clinical Field Tools") + '</span>' +
      '    <h2 style="font-family:var(--font-serif);font-size:1.5rem;font-weight:800;color:#1e3a8a;margin:8px 0 4px 0;">' +
      '      ' + t("asha_phc_name", "বিহগুৰী প্ৰাথমিক স্বাস্থ্য উপ-কেন্দ্ৰ (Bihaguri PHC Sub-Centre)") +
      '    </h2>' +
      '    <p style="margin:0;font-size:0.92rem;color:#1e40af;">' + t("asha_worker_info", "আশা স্বাস্থ্যকৰ্মী: মীনা শইকীয়া • সোণিতপুৰ জিলা, অসম") + '</p>' +
      '  </div>' +

      // 1. Patient Roster
      '  <div class="patient-roster-card" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:18px;padding:20px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">' +
      '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:8px;">' +
      '      <h3 style="font-size:1.15rem;font-weight:800;color:#083727;margin:0;">' + t("asha_roster_title", "পঞ্জীভুক্ত জ্যেষ্ঠ ৰোগী তালিকা • Patient Roster") + '</h3>' +
      '      <span style="background:#e0f2fe;color:#0369a1;font-weight:700;padding:3px 10px;border-radius:999px;font-size:0.8rem;">' + t("asha_active_patients", "৩ গৰাকী সদস্য সক্ৰিয়") + '</span>' +
      '    </div>' +
      '    <div style="display:flex;flex-direction:column;gap:10px;">' +
      '      <div style="display:flex;justify-content:space-between;align-items:center;padding:12px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1;flex-wrap:wrap;gap:8px;">' +
      '        <div>' +
      '          <strong style="color:#0f172a;font-size:1rem;">' + t("asha_patient_dharitri", "ধৰিত্ৰী দেৱী (Dharitri Devi) (৭২ বছৰ, মহিলা • তেজপুৰ)") + '</strong>' +
      '          <div style="font-size:0.82rem;color:#64748b;margin-top:2px;">' + t("asha_dharitri_status", "স্থিতি: ৮৮% সুস্থিৰ • শেষ পৰিদৰ্শন: কালি • ABHA ID: 91-2024-8842-1092") + '</div>' +
      '        </div>' +
      '        <div style="display:flex;gap:6px;">' +
      '          <button class="btn btn-primary btn-small" onclick="SmritiRouter.navigate(\'care\')">' + t("asha_clinical_exam_btn", "ক্লিনিক পৰীক্ষা") + '</button>' +
      '          <button class="btn btn-secondary btn-small" id="scan-passport-preview-btn">' + t("asha_passport_btn", "পাছপ’ৰ্ট") + '</button>' +
      '        </div>' +
      '      </div>' +
      '      <div style="display:flex;justify-content:space-between;align-items:center;padding:12px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1;flex-wrap:wrap;gap:8px;">' +
      '        <div>' +
      '          <strong style="color:#0f172a;font-size:1rem;">ভবেন শৰ্মা (Bhaben Sharma) (৭৬ বছৰ, পুৰুষ • গোলাঘাট)</strong>' +
      '          <div style="font-size:0.82rem;color:#64748b;margin-top:2px;">স্থিতি: ৮২% মৃদু কম্পন • শেষ পৰিদৰ্শন: ৪ দিন পূৰ্বে</div>' +
      '        </div>' +
      '        <button class="btn btn-secondary btn-small" onclick="SmritiRouter.navigate(\'care\')">' + t("asha_clinical_exam_btn", "ক্লিনিক পৰীক্ষা") + '</button>' +
      '      </div>' +
      '      <div style="display:flex;justify-content:space-between;align-items:center;padding:12px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1;flex-wrap:wrap;gap:8px;">' +
      '        <div>' +
      '          <strong style="color:#0f172a;font-size:1rem;">আনন্দী বৰুৱা (Anandi Baruah) (৬৯ বছৰ, মহিলা • তেজপুৰ)</strong>' +
      '          <div style="font-size:0.82rem;color:#64748b;margin-top:2px;">স্থিতি: ৯১% নিয়মীয়া • শেষ পৰিদৰ্শন: ১ সপ্তাহ পূৰ্বে</div>' +
      '        </div>' +
      '        <button class="btn btn-secondary btn-small" onclick="SmritiRouter.navigate(\'care\')">' + t("asha_clinical_exam_btn", "ক্লিনিক পৰীক্ষা") + '</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +

      // 2. Vital Signs Recording Widget
      '  <div class="vital-signs-card" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:18px;padding:20px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">' +
      '    <h3 style="font-size:1.15rem;font-weight:800;color:#083727;margin:0 0 12px 0;">' + t("asha_vitals_title", "শারীৰিক মাপ সংৰক্ষণ • Vital Signs Recording") + '</h3>' +
      '    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(140px, 1fr));gap:10px;margin-bottom:14px;">' +
      '      <div>' +
      '        <label style="font-size:0.8rem;font-weight:700;color:#475569;display:block;">' + t("asha_vital_bp", "ৰক্তচাপ (BP)") + '</label>' +
      '        <input type="text" id="vital-bp" value="120/80" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;font-weight:700;">' +
      '      </div>' +
      '      <div>' +
      '        <label style="font-size:0.8rem;font-weight:700;color:#475569;display:block;">' + t("asha_vital_spo2", "অক্সিজেন (SpO2)") + '</label>' +
      '        <input type="text" id="vital-spo2" value="98%" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;font-weight:700;">' +
      '      </div>' +
      '      <div>' +
      '        <label style="font-size:0.8rem;font-weight:700;color:#475569;display:block;">' + t("asha_vital_pulse", "নাড়ীৰ স্পন্দন (Pulse)") + '</label>' +
      '        <input type="text" id="vital-pulse" value="74 bpm" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;font-weight:700;">' +
      '      </div>' +
      '      <div>' +
      '        <label style="font-size:0.8rem;font-weight:700;color:#475569;display:block;">' + t("asha_vital_glucose", "গ্লুক’জ (Glucose)") + '</label>' +
      '        <input type="text" id="vital-glucose" value="110 mg/dL" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;font-weight:700;">' +
      '      </div>' +
      '    </div>' +
      '    <button class="btn btn-primary" id="save-vitals-btn" style="width:100%;font-weight:700;background:#1e3a8a;border-color:#1e3a8a;">' +
      '      <span class="material-symbols-outlined">health_and_safety</span> ' + t("asha_record_vitals_btn", "ভাইটেল সংৰক্ষণ কৰক • Record Vitals") +
      '    </button>' +
      '  </div>' +

      // 3. Clinical Observation Assessment & Zero-Net QR Passport
      '  <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:14px;">' +
      '    <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:18px;padding:18px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">' +
      '      <h4 style="font-size:1.05rem;font-weight:800;color:#083727;margin:0 0 6px 0;">' + t("asha_moca_title", "ক্লিনিক নিৰীক্ষণ (MoCA/MMSE Aligned)") + '</h4>' +
      '      <p style="font-size:0.85rem;color:#64748b;line-height:1.4;margin:0 0 12px 0;">' + t("asha_moca_sub", "৯-পয়েন্ট অ-ৰোগনিৰ্ণয়কাৰী সহায়ক মানসিক আৰু স্থিতি পৰীক্ষা।") + '</p>' +
      '      <button class="btn btn-primary btn-small" onclick="SmritiRouter.navigate(\'care\')" style="width:100%;font-weight:700;">' +
      '        <span class="material-symbols-outlined">assignment</span> ' + t("asha_start_assessment_btn", "মূল্যায়ন আৰম্ভ কৰক") +
      '      </button>' +
      '    </div>' +
      '    <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:18px;padding:18px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">' +
      '      <h4 style="font-size:1.05rem;font-weight:800;color:#083727;margin:0 0 6px 0;">' + t("asha_qr_title", "Zero-Net QR স্বাস্থ্য পাছপ’ৰ্ট") + '</h4>' +
      '      <p style="font-size:0.85rem;color:#64748b;line-height:1.4;margin:0 0 12px 0;">' + t("asha_qr_sub", "ইণ্টাৰনেট নোহোৱাকৈ মোবাইল স্কেন কৰি ৩০ দিনৰ তথ্য সংগ্ৰহ কৰক।") + '</p>' +
      '      <button class="btn btn-secondary btn-small" id="btn-open-qr-scanner-home" style="width:100%;font-weight:700;">' +
      '        <span class="material-symbols-outlined">qr_code_scanner</span> ' + t("asha_open_qr_btn", "QR স্কেনাৰ খোলক") +
      '      </button>' +
      '    </div>' +
      '  </div>' +

      // 4. ABDM FHIR Health ID Card
      '  <div style="background:linear-gradient(135deg,#1e3a8a,#1e40af);color:#ffffff;border-radius:18px;padding:20px;">' +
      '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
      '      <span style="font-weight:800;font-size:1rem;letter-spacing:0.5px;">' + t("asha_abdm_title", "National Health Authority • ABDM / NDHM") + '</span>' +
      '      <span style="background:#22c55e;color:#ffffff;font-size:0.75rem;font-weight:700;padding:2px 8px;border-radius:999px;">' + t("asha_abdm_verified", "✓ Verified Citizen") + '</span>' +
      '    </div>' +
      '    <div style="font-size:1.15rem;font-weight:800;letter-spacing:1px;font-family:monospace;">ABHA: 91-2024-8842-1092</div>' +
      '    <div style="font-size:0.85rem;color:#bfdbfe;margin:4px 0 14px 0;">dharitri.devi@abdm • Bihaguri PHC Sub-Centre</div>' +
      '    <button class="btn btn-secondary btn-small" id="export-abdm-fhir-btn" style="background:rgba(255,255,255,0.15);color:#ffffff;border:1px solid rgba(255,255,255,0.3);">' +
      '      <span class="material-symbols-outlined" style="font-size:16px;">download</span> ' + t("asha_abdm_export_btn", "ABDM FHIR Clinical Export") +
      '    </button>' +
      '  </div>' +
      '</div>'
    );
  }

  function wireEvents(container) {
    // 1. Elder Mode Events
    var ttsBtn = container.querySelector("#tts-header-btn");
    if (ttsBtn) {
      ttsBtn.addEventListener("click", function () {
        var profile = global.SmritiStorage ? global.SmritiStorage.getProfile() : {};
        var elderName = profile.displayName || "Dharitri Devi";
        var greeting = getTimeGreeting();
        var msg = greeting.greetingAs + ", " + elderName + "। " + t("today_is", "আজি") + " " + getFormattedDate() + "। " + greeting.breeze;
        if (global.SmritiAudio && global.SmritiAudio.playNote) {
          global.SmritiAudio.playNote("Sa2", "bell", 0.4);
        }
        if (global.SmritiVoice) global.SmritiVoice.speak(msg);
      });
    }

    var summaryBtn = container.querySelector("#play-summary-btn");
    if (summaryBtn) {
      summaryBtn.addEventListener("click", function () {
        var msg = t("elder_companion_quote", "সুপ্ৰভাত! আজি তেজপুৰত বতৰ বৰ শান্তিময়। আপোনাৰ চাৰিটা সৰল পছন্দ আছে: শান্ত খেল খেলা, পৰিয়ালৰ মাত শুনা, আৰু দৈনিক নিয়ম সম্পন্ন কৰা।");
        if (global.SmritiAudio && global.SmritiAudio.playNote) {
          global.SmritiAudio.playNote("Sa2", "flute", 0.4);
        }
        if (global.SmritiVoice) global.SmritiVoice.speak(msg);
        if (global.SmritiToast) global.SmritiToast.show(t("listen_calm_summary", "সাৰাংশ পাঠ কৰা হৈছে"), t("summary_sub", "Listening to calm daily summary"));
      });
    }

    var talkBtn = container.querySelector("#hero-talk-btn");
    if (talkBtn) {
      talkBtn.addEventListener("click", function () {
        var fab = document.getElementById("universal-voice-fab");
        if (fab) fab.click();
      });
    }

    var actGameBtn = container.querySelector("#act-play-game-btn");
    if (actGameBtn) {
      actGameBtn.addEventListener("click", function () {
        if (global.SmritiRouter) global.SmritiRouter.navigate("games");
      });
    }

    var ananyaBtn = container.querySelector("#ananya-play-btn");
    if (ananyaBtn) {
      ananyaBtn.addEventListener("click", function () {
        var ananyaMsg = "আইতা, আপুনি কালিৰ সুৰটো মনত পেলাইছেনে? আজি দিনত সময়মতে ঔষধ খাই অলপ জিৰণি ল’ব। মই আবেলি ফোন কৰিম।";
        if (global.SmritiAudio && global.SmritiAudio.playNote) {
          global.SmritiAudio.playNote("Pa1", "flute", 0.5);
        }
        if (global.SmritiVoice) global.SmritiVoice.speak(ananyaMsg);
        if (global.SmritiToast) global.SmritiToast.show(t("voice_note_ananya", "অনন্যাৰ বাৰ্তা বাজিছে"), "Playing voice note from daughter Ananya");
      });
    }

    var actMemBtn = container.querySelector("#act-open-memories-btn");
    if (actMemBtn) {
      actMemBtn.addEventListener("click", function () {
        if (global.SmritiRouter) global.SmritiRouter.navigate("memories");
      });
    }

    var waterBtn = container.querySelector("#water-done-btn");
    if (waterBtn) {
      waterBtn.addEventListener("click", function () {
        waterBtn.textContent = t("completed_check", "Completed ✓");
        waterBtn.style.background = "#e8f5ed";
        waterBtn.style.color = "#083727";
        if (global.SmritiAudio && global.SmritiAudio.playNote) {
          global.SmritiAudio.playNote("Sa2", "bell", 0.6);
        }
        if (global.SmritiToast) {
          global.SmritiToast.show(t("routine_water", "পানী গ্ৰহণ সম্পন্ন"), "Glass of clean water logged successfully!");
        }
        if (global.SmritiStorage) {
          var rems = global.SmritiStorage.getReminders();
          var waterRem = rems.find(function (r) { return r.title && r.title.toLowerCase().includes("water"); });
          if (waterRem) global.SmritiStorage.toggleReminder(waterRem.id);
        }
      });
    }

    var actChatBtn = container.querySelector("#act-friendly-chat-btn");
    if (actChatBtn) {
      actChatBtn.addEventListener("click", function () {
        var fab = document.getElementById("universal-voice-fab");
        if (fab) fab.click();
      });
    }

    // 2. Caregiver Events
    var sunsetBtn = container.querySelector("#caregiver-sunset-soothe-btn");
    if (sunsetBtn) {
      sunsetBtn.addEventListener("click", function () {
        var topSunset = document.getElementById("sundown-toggle-btn");
        if (topSunset) topSunset.click();
      });
    }

    var whatsappBtn = container.querySelector("#share-whatsapp-digest-btn");
    if (whatsappBtn) {
      whatsappBtn.addEventListener("click", function () {
        var profile = global.SmritiStorage ? global.SmritiStorage.getProfile() : {};
        var name = profile.displayName || "Dharitri Devi";
        var text = encodeURIComponent(
          "🌸 *SmritiSetu Daily Care Update*\n" +
          "Patient: " + name + "\n" +
          "Caregiver Log: Morning routine and memory game completed cheerfully. Stability is steady at 88%.\n" +
          "Tezpur Household • Peace of Mind Verified."
        );
        window.open("https://api.whatsapp.com/send?text=" + text, "_blank");
        if (global.SmritiToast) global.SmritiToast.show("WhatsApp Digest", "Family digest opened.");
      });
    }

    var saveCareNoteBtn = container.querySelector("#save-care-note-btn");
    var noteInput = container.querySelector("#new-care-note-input");
    if (saveCareNoteBtn && noteInput) {
      saveCareNoteBtn.addEventListener("click", function () {
        var val = noteInput.value.trim();
        if (!val) return;
        noteInput.value = "";
        if (global.SmritiToast) global.SmritiToast.show("Note Saved", "Caregiver note added to daily journal.");
      });
    }

    // 3. ASHA Clinical Events
    var vitalsBtn = container.querySelector("#save-vitals-btn");
    if (vitalsBtn) {
      vitalsBtn.addEventListener("click", function () {
        vitalsBtn.innerHTML = '<span class="material-symbols-outlined">check_circle</span> ' + t("completed_check", "ভাইটেল সংৰক্ষিত হ’ল • Vitals Logged");
        vitalsBtn.style.background = "#15803d";
        if (global.SmritiToast) global.SmritiToast.show("Vitals Saved", "Patient vital signs recorded in Sub-Centre log.");
      });
    }

    var openQrBtn = container.querySelector("#btn-open-qr-scanner-home");
    if (openQrBtn) {
      openQrBtn.addEventListener("click", function () {
        var passportBtn = document.getElementById("scan-passport-preview-btn");
        if (passportBtn) {
          passportBtn.click();
        } else if (global.SmritiRouter) {
          global.SmritiRouter.navigate("care");
        }
      });
    }

    var exportFhirBtn = container.querySelector("#export-abdm-fhir-btn");
    if (exportFhirBtn) {
      exportFhirBtn.addEventListener("click", function () {
        var fhirBundle = {
          resourceType: "Bundle",
          type: "document",
          timestamp: new Date().toISOString(),
          entry: [{ resource: { resourceType: "Patient", id: "dharitri-devi-ner-01" } }]
        };
        var blob = new Blob([JSON.stringify(fhirBundle, null, 2)], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "ABDM_FHIR_Record_" + Date.now() + ".json";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        if (global.SmritiToast) global.SmritiToast.show("ABDM FHIR Exported", "NDHM FHIR bundle downloaded.");
      });
    }
  }

  var SmritiHomeToday = {
    render: function (containerEl) {
      var profile = global.SmritiStorage ? global.SmritiStorage.getProfile() : {};
      var currentRole = global.SmritiStorage ? global.SmritiStorage.getRole() : "elder";

      var bodyHtml = "";
      if (currentRole === "family") {
        bodyHtml = renderCaregiverOverview(profile);
      } else if (currentRole === "asha") {
        bodyHtml = renderAshaClinicalOverview(profile);
      } else {
        // Dementia Patient UX (Elder Mode)
        bodyHtml =
          renderElderHero(profile) +
          renderElderCompanionCard(profile) +
          renderElderPeacefulChoices();
      }

      var surfaceHtml =
        '<div class="surface-page surface-home-today animate-fade">' +
        bodyHtml +
        '</div>';

      containerEl.innerHTML = surfaceHtml;
      wireEvents(containerEl);
    }
  };

  global.SmritiHomeToday = SmritiHomeToday;
})(typeof window !== "undefined" ? window : globalThis);
