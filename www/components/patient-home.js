import { patientFor, tasksFor, localizeTask } from '../services/care-records.js';
import { normLang, pick } from '../services/language.js';
import { renderSosCard } from './sos-card.js';
import { GAMES, gameTitle, gameDesc, getActiveUnlockedGame } from './games-library.js';

function pickDailyRecommendedGame(state, circadian) {
  const stats = state?.gameStats || {};
  const preferredUnit = circadian === 'morning' ? 1 : (circadian === 'afternoon' ? 2 : 3);
  const unitPool = GAMES.filter(g => g.unit === preferredUnit);
  const leastPlayed = [...unitPool].sort((a, b) => (stats[a.id]?.sessions || 0) - (stats[b.id]?.sessions || 0))[0];
  return leastPlayed || getActiveUnlockedGame(state) || GAMES[0];
}

const escape = value => String(value ?? '').replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);

const DATE_LOCALE = { en: 'en-IN', as: 'as-IN', bn: 'bn-IN', hi: 'hi-IN', pa: 'pa-IN', ur: 'ur-PK', ne: 'ne-NP' };

function getTimeGreeting(lang = 'as') {
  const short = normLang(lang);
  const hour = new Date().getHours();
  if (hour < 12) {
    return {
      badge: pick(short, { en: 'Morning', as: 'ৰাতিপুৱা', bn: 'সকাল', hi: 'सुबह', pa: 'ਸਵੇਰ', ur: 'صبح', ne: 'बिहान' }),
      greeting: pick(short, { en: 'Good Morning', as: 'সুপ্ৰভাত', bn: 'সুপ্রভাত', hi: 'शुभ प्रभात', pa: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', ur: 'صبح بخیر', ne: 'शुभ प्रभात' }),
      breeze: pick(short, {
        en: 'Pleasant morning with a gentle breeze across the Brahmaputra',
        as: 'ব্ৰহ্মপুত্ৰৰ মৃদু বতাহৰ সৈতে শান্ত আৰু সুখদ পুৱা',
        bn: 'ব্রহ্মপুত্রের মৃদু শীতল বাতাসে মনোরম সকাল',
        hi: 'ब्रह्मपुत्र की शांत हवा के साथ सुखद सुबह',
        pa: 'ਬ੍ਰਹਮਪੁੱਤਰ ਦੀ ਸ਼ਾਂਤ ਹਵਾ ਨਾਲ ਸੁਹਾਵਣੀ ਸਵੇਰ',
        ur: 'برہم پتر کی ٹھنڈی ہوا کے ساتھ خوشگوار صبح',
        ne: 'ब्रह्मपुत्रको शीतल हावासहित रमाइलो बिहान'
      })
    };
  }
  if (hour < 17) {
    return {
      badge: pick(short, { en: 'Afternoon', as: 'দুপৰীয়া', bn: 'দুপুর', hi: 'दोपहर', pa: 'ਦੁਪਹਿਰ', ur: 'دوپہر', ne: 'दिउँसो' }),
      greeting: pick(short, { en: 'Good Afternoon', as: 'নমস্কাৰ', bn: 'শুভ দুপুর', hi: 'शुभ दोपहर', pa: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', ur: 'آداب', ne: 'नमस्ते' }),
      breeze: pick(short, {
        en: 'Gentle afternoon warmth under the shade of Assam tea trees',
        as: 'চাহ গছৰ ছাঁত মৃদু আবেলিৰ প্ৰশান্তি',
        bn: 'চা বাগানের ছায়ায় শান্ত দুপুর',
        hi: 'असम के चाय बागानों में शांत दोपहर',
        pa: 'ਅਸਾਮ ਦੇ ਚਾਹ ਬਾਗਾਂ ਵਿੱਚ ਸ਼ਾਂਤ ਦੁਪਹਿਰ',
        ur: 'آسام کے چائے باغات میں پرسکون دوپہر',
        ne: 'असमका चिया बगैंचामा शान्त दिउँसो'
      })
    };
  }
  return {
    badge: pick(short, { en: 'Evening Rest', as: 'গধূলি আৰাম', bn: 'সন্ধ্যা বিশ্রাম', hi: 'शाम विश्राम', pa: 'ਸ਼ਾਮ ਆਰਾਮ', ur: 'شام آرام', ne: 'साँझ विश्राम' }),
    greeting: pick(short, { en: 'Good Evening', as: 'শুভ গধূলি', bn: 'শুভ সন্ধ্যা', hi: 'शुभ संध्या', pa: 'ਸ਼ੁਭ ਸੰਧਿਆ', ur: 'شام بخیر', ne: 'शुभ साँझ' }),
    breeze: pick(short, {
      en: 'Calming flute melodies as the twilight sets in',
      as: 'গধূলিৰ বাঁহীৰ সুৰত শান্ত আৰু স্থিৰ মন',
      bn: 'সন্ধ্যার শান্ত বাঁশির সুরে প্রশান্ত মন',
      hi: 'संध्या के समय शांत बांसुरी की धुन',
      pa: 'ਸ਼ਾਮ ਵੇਲੇ ਸ਼ਾਂਤ ਬੰਸਰੀ ਦੀ ਧੁਨ',
      ur: 'شام کے وقت پرسکون بانسری کی دھن',
      ne: 'साँझपख शान्त बाँसुरीको धुन'
    })
  };
}

export function renderPatientHome(state) {
  const lang = normLang(state?.preferences?.language || 'en');
  const greeting = getTimeGreeting(lang);

  const patientId = state.profile?.id || state.selectedPatientId || 'elder_001';
  const patient = patientFor(state.careRecords, patientId) || { id: patientId, name: state.profile?.name || 'Aita', preferredName: state.profile?.name || 'Aita' };
  const rawTasks = tasksFor(state.careRecords, patientId).map(t => localizeTask(t, lang));
  const tasks = rawTasks.length ? rawTasks : [
    { id: 'task_tea', title: pick(lang, { en: 'Morning Assam Red Tea', as: 'ৰাতিপুৱাৰ লাল চাহ', bn: 'সকালের লাল চা', hi: 'सुबह की लाल चाय', pa: 'ਸਵੇਰ ਦੀ ਲਾਲ ਚਾਹ', ur: 'صبح کی لال چائے', ne: 'बिहानको रातो चिया' }), detail: pick(lang, { en: 'Warm comforting cup', as: 'গৰম ৰঙা চাহ', bn: 'গরম লাল চা', hi: 'गर्म सुकून भरा कप', pa: 'ਗਰਮ ਸਕੂਨ ਭਰਿਆ ਕੱਪ', ur: 'گرم سکون بخش پیالہ', ne: 'तातो सान्त्वनादायी कप' }), due: '08:30 AM', status: 'open' },
    { id: 'task_water', title: pick(lang, { en: 'Clean Water & Morning Dose', as: 'এচামচ পানী আৰু পুৱাৰ ঔষধি', bn: 'পরিষ্কার জল ও সকালের ওষুধ', hi: 'स्वच्छ पानी और सुबह की दवा', pa: 'ਸਾਫ਼ ਪਾਣੀ ਅਤੇ ਸਵੇਰ ਦੀ ਦਵਾਈ', ur: 'صاف پانی اور صبح کی دوا', ne: 'सफा पानी र बिहानको औषधि' }), detail: pick(lang, { en: 'Hydration & comfort', as: 'কুহুমীয়া পানী', bn: 'পর্যাপ্ত জল', hi: 'जल और आराम', pa: 'ਪਾਣੀ ਅਤੇ ਆਰਾਮ', ur: 'پانی اور آرام', ne: 'पानी र आराम' }), due: '09:00 AM', status: 'open' },
    { id: 'task_walk', title: pick(lang, { en: 'Verandah Gentle Stroll', as: 'চোতালত মৃদু খোজকাঢ়া', bn: 'বারান্দায় ধীরে হাঁটা', hi: 'बरामदे में धीमी सैर', pa: 'ਵਰਾਂਡੇ ਵਿੱਚ ਹੌਲੀ ਸੈਰ', ur: 'برآمدے میں ہلکی سیر', ne: 'आँगनमा बिस्तारै हिँडाइ' }), detail: pick(lang, { en: 'Gentle fresh air', as: 'মুকলি বতাহ', bn: 'খোলা বাতাস', hi: 'ताज़ी खुली हवा', pa: 'ਤਾਜ਼ੀ ਖੁੱਲ੍ਹੀ ਹਵਾ', ur: 'تازہ کھلی ہوا', ne: 'ताजा खुला हावा' }), due: '04:30 PM', status: 'open' }
  ];
  const done = tasks.filter(task => task.status === 'done').length;
  const bloomedCount = Math.min(5, Math.max(1, done + (state.summary?.sessions || 0)));
  const elderName = (state.profile?.name || patient?.preferredName || patient?.name || 'Aita').trim();
  const firstName = elderName.split(' ')[0];
  const formattedDate = new Intl.DateTimeFormat(DATE_LOCALE[lang] || 'en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const listenLabel = pick(lang, { en: 'Listen to screen aloud', as: 'পৃষ্ঠা শুনক', bn: 'পর্দা শুনুন', hi: 'स्क्रीन सुनें', pa: 'ਸਕਰੀਨ ਸੁਣੋ', ur: 'اسکرین سنیں', ne: 'स्क्रिन सुन्नुहोस्' });
  const todayIs = pick(lang, { en: 'Today is', as: 'আজি', bn: 'আজ', hi: 'आज', pa: 'ਅੱਜ', ur: 'آਜ', ne: 'आज' });

  const currentHour = new Date().getHours();
  const currentCircadian = currentHour < 12 ? 'morning' : (currentHour < 17 ? 'afternoon' : 'evening');

  const morningTasks = tasks.filter(t => {
    const due = (t.due || '').toUpperCase();
    if (due.includes('AM')) return true;
    const hourNum = parseInt(due, 10);
    return !isNaN(hourNum) && hourNum >= 5 && hourNum < 12;
  });

  const afternoonTasks = tasks.filter(t => {
    const due = (t.due || '').toUpperCase();
    if (due.includes('PM')) {
      const hourNum = parseInt(due, 10);
      return hourNum === 12 || (hourNum >= 1 && hourNum < 5);
    }
    const hourNum = parseInt(due, 10);
    return !isNaN(hourNum) && hourNum >= 12 && hourNum < 17;
  });

  const eveningTasks = tasks.filter(t => !morningTasks.includes(t) && !afternoonTasks.includes(t));

  const circadianBlocks = [
    {
      id: 'morning',
      icon: '🌅',
      title: pick(lang, { en: 'Morning Awakening', as: 'পুৱাৰ সতেজতা', bn: 'সকালের সতেজতা', hi: 'सुबह की ताजगी', pa: 'ਸਵੇਰ ਦੀ ਤਾਜ਼ਗੀ', ur: 'صبح کی تازگی', ne: 'बिहानको ताजगी' }),
      tasks: morningTasks
    },
    {
      id: 'afternoon',
      icon: '☀️',
      title: pick(lang, { en: 'Afternoon Calm', as: 'দুপৰীয়াৰ প্ৰশান্তি', bn: 'দুপুরের প্রশান্তি', hi: 'दोपहर की शांति', pa: 'ਦੁਪਹਿਰ ਦੀ ਸ਼ਾਂਤੀ', ur: 'دوپہر کا سکون', ne: 'दिउँसोको शान्ति' }),
      tasks: afternoonTasks
    },
    {
      id: 'evening',
      icon: '🌙',
      title: pick(lang, { en: 'Evening Serenity', as: 'গধূলিৰ স্থিৰতা', bn: 'সন্ধ্যার স্থিরতা', hi: 'संध्या की शांति', pa: 'ਸ਼ਾਮ ਦੀ ਸ਼ਾਂਤੀ', ur: 'شام کا سکون', ne: 'साँझको शान्ति' }),
      tasks: eveningTasks
    }
  ];

  return `
    <section class="patient-today animate-fade" aria-labelledby="today-title" style="max-width:960px;margin:0 auto;padding-bottom:36px;">
      <!-- 1. Elder Hero Greeting -->
      <div class="elder-hero-card" style="background:linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);border:1.5px solid #86efac;border-radius:24px;padding:24px;margin-bottom:20px;box-shadow:0 4px 16px rgba(5,150,105,0.08);">
        <div class="hero-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <div class="greeting-badge" style="display:inline-flex;align-items:center;gap:8px;background:#ffffff;padding:6px 16px;border-radius:999px;border:1px solid #86efac;font-weight:800;font-size:0.88rem;color:#166534;">
            <span style="color:#d97706;font-size:18px;">☀️</span>
            <span>${greeting.badge}</span>
          </div>
          <button class="hero-speech-btn" data-action="narrate-today" title="${listenLabel}" aria-label="${listenLabel}" style="width:48px;height:48px;border-radius:50%;background:#ffffff;color:#065f46;border:1.5px solid #86efac;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:22px;box-shadow:0 2px 8px rgba(0,0,0,0.06);transition:transform 0.2s ease;">
            🔊
          </button>
        </div>
        <div>
          <h1 id="today-title" class="hero-welcome-title" style="font-size:1.85rem;font-weight:800;color:#064e3b;margin:0 0 6px;line-height:1.25;">
            ${greeting.greeting}, ${escape(firstName)} 🌿
          </h1>
          <p class="hero-welcome-sub" style="font-size:1rem;color:#166534;margin:0 0 10px;font-weight:600;">
            ${todayIs} ${formattedDate}
          </p>
          <div class="hero-breeze-note" style="display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,0.75);padding:6px 14px;border-radius:999px;font-size:0.88rem;color:#1e3a2f;">
            <span>☀️</span>
            <span>${greeting.breeze}</span>
          </div>
        </div>
      </div>

      <!-- 2. Bulbuli Gentle Voice Companion Card -->
      <div class="smriti-companion-card" style="background:#ffffff;border:1.5px solid #a7f3d0;border-radius:22px;padding:20px;margin-bottom:24px;box-shadow:0 3px 12px rgba(8,55,39,0.05);">
        <div style="display:flex;align-items:flex-start;gap:14px;margin-bottom:16px;">
          <div class="bulbuli-avatar-badge" style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#ecfdf5 0%,#fef3c7 100%);display:flex;align-items:center;justify-content:center;flex-shrink:0;border:2px solid #86efac;box-shadow:0 4px 12px rgba(5,150,105,0.14);">
            <img class="bulbuli-avatar-img bulbuli-avatar-img--lg" src="assets/bulbuli-icon.svg" alt="" width="44" height="44" aria-hidden="true">
          </div>
          <div style="flex:1;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
              <span style="font-weight:800;font-size:0.82rem;letter-spacing:0.06em;color:#059669;text-transform:uppercase;">
                ${pick(lang, { en: 'Bulbuli Voice Companion', as: 'বুলবুলি সংগী', bn: 'বুলবুলি সঙ্গী', hi: 'बुलबुली साथी', pa: 'ਬੁਲਬੁਲੀ ਸਾਥੀ', ur: 'بلبل ساتھی', ne: 'बुलबुली साथी' })}
              </span>
              <span class="bulbuli-soundwave-bars" aria-hidden="true" title="${pick(lang, { en: 'Voice active', as: 'কণ্ঠ সক্ৰিয়', bn: 'কণ্ঠ সক্রিয়', hi: 'वाणी सक्रिय', pa: 'ਆਵਾਜ਼ ਸਰਗਰਮ', ur: 'آواز فعال', ne: 'आवाज सक्रिय' })}" style="color:#059669;">
                <span class="soundwave-bar"></span>
                <span class="soundwave-bar"></span>
                <span class="soundwave-bar"></span>
                <span class="soundwave-bar"></span>
                <span class="soundwave-bar"></span>
              </span>
            </div>
            <p style="margin:0;font-size:1.05rem;color:#1e293b;line-height:1.45;font-style:italic;">
              ${pick(lang, {
                en: `“${greeting.greeting}, ${escape(firstName)}! The breeze is peaceful. Would you like to chat with me or enjoy a gentle memory game?”`,
                as: `“${greeting.greeting} ${escape(firstName)}! বেলিৰ বতাহজাক বৰ শান্ত। আজি মোৰ সৈতে কথা পাতিব নে এটা শান্ত খেল খেলিব?”`,
                bn: `“${greeting.greeting} ${escape(firstName)}! বাতাস আজ শান্ত। আমার সঙ্গে কথা বলবেন নাকি একটি শান্ত খেলা খেলবেন?”`,
                hi: `“${greeting.greeting} ${escape(firstName)}! हवा आज शांत है। क्या मुझसे बात करेंगे या कोई शांत खेल खेलेंगे?”`,
                pa: `“${greeting.greeting} ${escape(firstName)}! ਹਵਾ ਅੱਜ ਸ਼ਾਂਤ ਹੈ। ਕੀ ਮੇਰੇ ਨਾਲ ਗੱਲ ਕਰੋਗੇ ਜਾਂ ਕੋਈ ਸ਼ਾਂਤ ਖੇਡ ਖੇਡੋਗੇ?”`,
                ur: `“${greeting.greeting} ${escape(firstName)}! ہوا آج پرسکون ہے۔ کیا مجھ سے بات کریں گے یا کوئی پرسکون کھیل کھیلیں گے؟”`,
                ne: `“${greeting.greeting} ${escape(firstName)}! हावा आज शान्त छ। के मसँग कुरा गर्नुहुन्छ वा कुनै शान्त खेल खेल्नुहुन्छ?”`
              })}
            </p>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <button class="btn btn-secondary btn-tactile" data-action="narrate-today" type="button" style="min-height:50px;border-radius:14px;background:#f0fdf4;border:1.5px solid #86efac;color:#166534;font-weight:800;font-size:0.92rem;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;">
            <span>▶</span> ${pick(lang, { en: 'Listen Aloud', as: 'বাৰ্তা শুনক', bn: 'শুনুন', hi: 'सुनें', pa: 'ਸੁਣੋ', ur: 'سنیں', ne: 'सुन्नुहोस्' })}
          </button>
          <button class="btn btn-primary btn-tactile btn-tactile-primary" data-action="open-bulbuli-chat" type="button" style="min-height:50px;border-radius:14px;background:#059669;border:1.5px solid #059669;color:#ffffff;font-weight:800;font-size:0.92rem;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;box-shadow:0 3px 10px rgba(5,150,105,0.25);">
            <span>💬</span> ${pick(lang, { en: 'Talk to Bulbuli', as: 'বুলবুলিৰ সৈতে কথা পাতক', bn: 'বুলবুলির সঙ্গে কথা বলুন', hi: 'बुलबुली से बात करें', pa: 'ਬੁਲਬੁਲੀ ਨਾਲ ਗੱਲ ਕਰੋ', ur: 'بلبل سے بات کریں', ne: 'बुलबुलीसँग कुरा गर्नुहोस्' })}
          </button>
        </div>
      </div>

      <!-- 2.5 Kopou Peace Blossom Bloom Tracker -->
      <div class="kopou-bloom-tracker" role="status" aria-label="${pick(lang, { en: 'Kopou Peace Blossoms', as: 'কপৌ শান্তি পুষ্প', bn: 'কপৌ শান্তি পুষ্প', hi: 'कोपोउ शांति पुष्प', pa: 'ਕੋਪੋਉ ਸ਼ਾਂਤੀ ਫੁੱਲ', ur: 'کوپو امن پھول', ne: 'कोपोउ शान्ति पुष्प' })}">
        <div class="kopou-bloom-info">
          <span style="font-size:26px;">🌺</span>
          <div>
            <div class="kopou-bloom-title">${pick(lang, { en: 'Kopou Peace Blossoms', as: 'কপৌ শান্তি পুষ্প', bn: 'কপৌ শান্তি পুষ্প', hi: 'कोपोउ शांति पुष्प', pa: 'ਕੋਪੋਉ ਸ਼ਾਂਤੀ ਫੁੱਲ', ur: 'کوپو امن پھول', ne: 'कोपोउ शान्ति पुष्प' })}</div>
            <div class="kopou-bloom-sub">${bloomedCount} / 5 ${pick(lang, { en: 'peaceful moments bloomed today', as: 'শান্তিপূৰ্ণ মুহূৰ্ত বিকশিত হৈছে', bn: 'শান্তিপূর্ণ মুহূর্ত প্রস্ফুটিত হয়েছে', hi: 'शांतिपूर्ण पल खिले हैं', pa: 'ਸ਼ਾਂਤੀਪੂਰਨ ਪਲ ਖਿੜੇ ਹਨ', ur: 'پرسکون لمحے کھل چکے ہیں', ne: 'शान्तिपूर्ण पलहरू फुलेका छन्' })}</div>
          </div>
        </div>
        <div class="kopou-petals-row" aria-hidden="true">
          ${[1, 2, 3, 4, 5].map(i => `<div class="kopou-petal ${i <= bloomedCount ? 'kopou-petal--bloomed' : ''}" title="${i <= bloomedCount ? pick(lang, { en: 'Bloomed', as: 'বিকশিত', bn: 'প্রস্ফুটিত', hi: 'खिला हुआ', pa: 'ਖਿੜਿਆ', ur: 'کھلا ہوا', ne: 'फुलेको' }) : pick(lang, { en: 'Resting', as: 'বিশ্ৰামত', bn: 'বিশ্রামে', hi: 'विश्राम में', pa: 'ਆਰਾਮ ਵਿੱਚ', ur: 'آرام میں', ne: 'विश्राममा' })}">${i <= bloomedCount ? '🌸' : '🌱'}</div>`).join('')}
        </div>
      </div>

      <!-- 2.8 Today's Recommended Activity Spotlight -->
      ${(() => {
        const rec = pickDailyRecommendedGame(state, currentCircadian);
        const recLevel = state?.gameStats?.[rec.id]?.level || 1;
        const recTitle = gameTitle(rec, lang);
        const recDesc = gameDesc(rec, lang);
        const stats = state?.gameStats || {};
        const pillars = [
          { icon: '🖼️', active: !!(stats.memory_match?.sessions || stats.picture_match?.sessions || stats.remember_picture?.sessions), label: pick(lang, { en: 'Visual', as: 'দৃশ্য', bn: 'দৃশ্য', hi: 'दृश्य', pa: 'ਦ੍ਰਿਸ਼', ur: 'بصری', ne: 'दृश्य' }) },
          { icon: '🫖', active: !!(stats.routine_recall?.sessions || stats.everyday_choices?.sessions || stats.sort_objects?.sessions), label: pick(lang, { en: 'Routine', as: 'দৈনন্দিন', bn: 'দৈনন্দিন', hi: 'दिनचर्या', pa: 'ਰੁਟੀਨ', ur: 'معمول', ne: 'दैनिकी' }) },
          { icon: '🪈', active: !!(stats.sequence_recall?.sessions || stats.sound_recognition?.sessions || stats.music_memory?.sessions), label: pick(lang, { en: 'Melody', as: 'সুৰ', bn: 'সুর', hi: 'धुन', pa: 'ਧੁਨ', ur: 'دھن', ne: 'धुन' }) },
          { icon: '🌸', active: !!(stats.object_naming?.sessions || stats.weavers_loom?.sessions || stats.smriti_path?.sessions), label: pick(lang, { en: 'Heritage', as: 'ঐতিহ্য', bn: 'ঐতিহ্য', hi: 'विरासत', pa: 'ਵਿਰਾਸਤ', ur: 'ورثہ', ne: 'सम्पदा' }) }
        ];
        return `
          <div class="daily-recommended-card" style="background:linear-gradient(135deg,#fffcf5 0%,#fef3c7 100%);border:1.5px solid #fde68a;border-radius:22px;padding:18px 20px;margin:18px 0 24px;box-shadow:0 4px 16px rgba(180,83,9,0.08);">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:14px;flex:1;min-width:220px;">
                <div style="width:60px;height:60px;border-radius:18px;background:#ffffff;border:1.5px solid #fde68a;display:grid;place-items:center;padding:8px;flex-shrink:0;box-shadow:0 2px 8px rgba(0,0,0,0.05);">
                  <img src="assets/${rec.asset || 'xorai.svg'}" alt="" width="44" height="44" style="object-fit:contain;">
                </div>
                <div>
                  <div style="display:inline-flex;align-items:center;gap:6px;font-size:0.74rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#b45309;margin-bottom:3px;">
                    <span>✨ ${pick(lang, { en: "Today's Gentle Spotlight", as: 'আজিৰ বিশেষ মৃদু খেল', bn: 'আজকের বিশেষ মৃদু খেলা', hi: 'आज की विशेष शांत गतिविधि', pa: 'ਅੱਜ ਦੀ ਵਿਸ਼ੇਸ਼ ਕੋਮਲ ਖੇਡ', ur: 'آج کا خاص پرسکون کھیل', ne: 'आजको विशेष कोमल खेल' })}</span>
                    <span>•</span>
                    <span>${pick(lang, { en: `Level ${recLevel}`, as: `স্তৰ ${recLevel}`, bn: `স্তর ${recLevel}`, hi: `स्तर ${recLevel}`, pa: `ਪੱਧਰ ${recLevel}`, ur: `درجہ ${recLevel}`, ne: `तह ${recLevel}` })}</span>
                  </div>
                  <h3 style="margin:0 0 3px;font-size:1.18rem;font-weight:800;color:#083727;">${rec.icon} ${recTitle}</h3>
                  <p style="margin:0;font-size:0.86rem;color:#78350f;">${escape(recDesc)}</p>
                </div>
              </div>
              <button class="btn btn-primary btn-tactile" data-game="${rec.id}" data-level="${recLevel}" style="min-height:50px;padding:12px 20px;border-radius:14px;background:#083727;border:1.5px solid #083727;color:#ffffff;font-weight:800;font-size:0.94rem;cursor:pointer;white-space:nowrap;box-shadow:0 4px 12px rgba(8,55,39,0.2);">
                ▶ ${pick(lang, { en: 'Play Today’s Pick', as: 'এতিয়া খেলক', bn: 'এখন খেলুন', hi: 'अभी खेलें', pa: 'ਹੁਣੇ ਖੇਡੋ', ur: 'ابھی کھیلیں', ne: 'अहिले खेल्नुहोस्' })} ➔
              </button>
            </div>
            <div style="margin-top:14px;padding-top:12px;border-top:1px dashed #fcd34d;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span style="font-size:0.78rem;font-weight:800;color:#92400e;">🌿 ${pick(lang, { en: 'Mindful Harmony:', as: 'মনৰ সুষমা:', bn: 'মনের সুষমা:', hi: 'मन का संतुलन:', pa: 'ਮਨ ਦਾ ਸੰਤੁਲਨ:', ur: 'ذہنی توازن:', ne: 'मनको सन्तुलन:' })}</span>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${pillars.map(p => `<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:999px;font-size:0.76rem;font-weight:800;background:${p.active ? '#dcfce7' : 'rgba(255,255,255,0.75)'};color:${p.active ? '#166534' : '#78716c'};border:1px solid ${p.active ? '#86efac' : '#e7e5e4'};">${p.icon} ${p.label}${p.active ? ' ✓' : ''}</span>`).join('')}
              </div>
            </div>
          </div>
        `;
      })()}

      <!-- 3. Today's Meaningful Peaceful Choices (4 Accessible, Rounded Cards) -->
      <div class="daily-activities-section" style="margin-bottom:24px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;padding:0 4px;">
          <h2 style="margin:0;font-size:1.3rem;font-weight:800;color:#083727;">
            ${pick(lang, { en: 'What would you like to do? • Peaceful Choices', as: 'আজিৰ শান্তিপূৰ্ণ পছন্দসমূহ', bn: 'আজকের শান্তিপূর্ণ পছন্দসমূহ', hi: 'आज के शांतिपूर्ण विकल्प', pa: 'ਅੱਜ ਦੀਆਂ ਸ਼ਾਂਤੀਪੂਰਨ ਚੋਣਾਂ', ur: 'آج کے پرسکون انتخاب', ne: 'आजका शान्तिपूर्ण छनौटहरू' })}
          </h2>
          <span style="font-size:0.84rem;color:#64748b;font-weight:700;">
            ${pick(lang, { en: 'Gentle & no-pressure', as: 'চাপহীন আৰু শান্ত', bn: 'চাপহীন ও শান্ত', hi: 'मृदु और दबावरहित', pa: 'ਕੋਮਲ ਅਤੇ ਬਿਨਾਂ ਦਬਾਅ', ur: 'نرم اور بے دباؤ', ne: 'कोमल र दबाबरहित' })}
          </span>
        </div>

        <div class="peaceful-choices-grid">
          <!-- Card 1: Kopou Blossom Sensory Recall -->
          <div class="activity-choice-card" style="display:flex;flex-direction:column;justify-content:space-between;padding:20px;border-radius:20px;border:1.5px solid #a3d9b2;background:#ffffff;box-shadow:0 3px 12px rgba(8,55,39,0.06);transition:transform 0.2s ease;height:100%;">
            <div>
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
                <div style="font-size:2rem;width:48px;height:48px;border-radius:14px;background:#e8f5ed;display:flex;align-items:center;justify-content:center;">🌸</div>
                <div>
                  <h3 style="font-size:1.1rem;font-weight:800;color:#083727;margin:0;">${pick(lang, { en: 'Kopou Blossom Recall', as: 'কপৌ ফুল আৰু সুবাস', bn: 'কপৌ ফুল ও সুবাস', hi: 'कोपोउ फूल स्मरण', pa: 'ਕੋਪੋਉ ਫੁੱਲ ਯਾਦ', ur: 'کوپو پھول یاد', ne: 'कोपोउ फूल सम्झना' })}</h3>
                  <div style="font-size:0.8rem;color:#059669;font-weight:700;">${pick(lang, { en: 'Sensory Calm', as: 'সুগন্ধি স্মৃতি', bn: 'সুগন্ধি স্মৃতি', hi: 'इंद्रिय शांति', pa: 'ਸੰਵੇਦੀ ਸ਼ਾਂਤੀ', ur: 'حسی سکون', ne: 'इन्द्रिय शान्ति' })}</div>
                </div>
              </div>
              <p style="font-size:0.88rem;color:#475569;line-height:1.45;margin:0 0 14px;">${pick(lang, { en: 'Gently revisit the sweet fragrance of orchids and cool morning courtyard breeze.', as: 'চোতালৰ সুগন্ধি ফুল আৰু শীতল পুৱাৰ বতাহৰ স্মৃতি উপভোগ কৰক।', bn: 'উঠোনের সুগন্ধি ফুল ও শীতল সকালের বাতাসের স্মৃতি উপভোগ করুন।', hi: 'आँगन के सुगंधित फूलों और ठंडी सुबह की हवा की यादों का आनंद लें।', pa: 'ਵੇਹੜੇ ਦੇ ਸੁਗੰਧਿਤ ਫੁੱਲਾਂ ਅਤੇ ਠੰਢੀ ਸਵੇਰ ਦੀ ਹਵਾ ਦੀਆਂ ਯਾਦਾਂ ਦਾ ਆਨੰਦ ਮਾਣੋ।', ur: 'صحن کے خوشبودار پھولوں اور ٹھنڈی صبح کی ہوا کی یادوں سے لطف اٹھائیں۔', ne: 'आँगनका सुगन्धित फूल र शीतल बिहानको हावाको सम्झनाको आनन्द लिनुहोस्।' })}</p>
            </div>
            <button class="btn btn-primary btn-full btn-tactile btn-tactile-primary" data-game="remember_picture" style="margin-top:auto;width:100%;min-height:48px;padding:12px;font-weight:800;border-radius:14px;background:#059669;border-color:#059669;color:#fff;cursor:pointer;">
              🌸 ${pick(lang, { en: 'Start Sensory Calm', as: 'শান্ত স্মৃতি চাওক', bn: 'শান্ত স্মৃতি দেখুন', hi: 'इंद्रिय शांति शुरू करें', pa: 'ਸੰਵੇਦੀ ਸ਼ਾਂਤੀ ਸ਼ੁਰੂ ਕਰੋ', ur: 'حسی سکون شروع کریں', ne: 'इन्द्रिय शान्ति सुरु गर्नुहोस्' })} ➔
            </button>
          </div>

          <!-- Card 2: Morning Assam Tea Routine -->
          <div class="activity-choice-card" style="display:flex;flex-direction:column;justify-content:space-between;padding:20px;border-radius:20px;border:1.5px solid #fed7aa;background:#ffffff;box-shadow:0 3px 12px rgba(8,55,39,0.06);transition:transform 0.2s ease;height:100%;">
            <div>
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
                <div style="font-size:2rem;width:48px;height:48px;border-radius:14px;background:#fff7ed;display:flex;align-items:center;justify-content:center;">🫖</div>
                <div>
                  <h3 style="font-size:1.1rem;font-weight:800;color:#083727;margin:0;">${pick(lang, { en: 'Morning Tea Ritual', as: 'পুৱাৰ লাল চাহৰ নিয়ম', bn: 'সকালের লাল চায়ের নিয়ম', hi: 'सुबह की चाय की रस्म', pa: 'ਸਵੇਰ ਦੀ ਚਾਹ ਦੀ ਰਸਮ', ur: 'صبح کی چائے کی رسم', ne: 'बिहानको चिया संस्कार' })}</h3>
                  <div style="font-size:0.8rem;color:#ea580c;font-weight:700;">${pick(lang, { en: 'Procedural Sequencing', as: 'দৈনন্দিন ক্ৰম', bn: 'দৈনন্দিন ক্রম', hi: 'दैनिक क्रम', pa: 'ਰੋਜ਼ਾਨਾ ਕ੍ਰਮ', ur: 'روزانہ ترتیب', ne: 'दैनिक क्रम' })}</div>
                </div>
              </div>
              <p style="font-size:0.88rem;color:#475569;line-height:1.45;margin:0 0 14px;">${pick(lang, { en: 'Step through the familiar ritual of boiling water, ginger, and pouring warm tea.', as: 'পানী উতলোৱা, আদা দিয়া আৰু গৰম চাহ ঢলাৰ পৰম্পৰাগত ক্ৰমটো চাওক।', bn: 'জল ফোটানো, আদা দেওয়া ও গরম চা ঢালার ঐতিহ্যবাহী ক্রমটি দেখুন।', hi: 'पानी उबालने, अदरक डालने और गर्म चाय डालने की जानी-पहचानी रस्म निभाएँ।', pa: 'ਪਾਣੀ ਉਬਾਲਣ, ਅਦਰਕ ਪਾਉਣ ਅਤੇ ਗਰਮ ਚਾਹ ਪਾਉਣ ਦੀ ਜਾਣੀ-ਪਛਾਣੀ ਰਸਮ ਨਿਭਾਓ।', ur: 'پانی ابالنے، ادرک ڈالنے اور گرم چائے ڈالنے کی جانی پہچانی رسم نبھائیں۔', ne: 'पानी उमाल्ने, अदुवा हाल्ने र तातो चिया खन्याउने चिनेजानेको संस्कार पूरा गर्नुहोस्।' })}</p>
            </div>
            <button class="btn btn-secondary btn-full btn-tactile btn-tactile-accent" data-game="routine_recall" style="margin-top:auto;width:100%;min-height:48px;padding:12px;font-weight:800;border-radius:14px;background:#fff7ed;border:1.5px solid #fed7aa;color:#9a3412;cursor:pointer;">
              🫖 ${pick(lang, { en: 'Step into Tea Ritual', as: 'চাহৰ ক্ৰম কৰক', bn: 'চায়ের ক্রম করুন', hi: 'चाय की रस्म निभाएँ', pa: 'ਚਾਹ ਦੀ ਰਸਮ ਨਿਭਾਓ', ur: 'چائے کی رسم نبھائیں', ne: 'चियाको क्रम पूरा गर्नुहोस्' })} ➔
            </button>
          </div>

          <!-- Card 3: Bamboo Flute & Swaras -->
          <div class="activity-choice-card" style="display:flex;flex-direction:column;justify-content:space-between;padding:20px;border-radius:20px;border:1.5px solid #fde68a;background:#ffffff;box-shadow:0 3px 12px rgba(8,55,39,0.06);transition:transform 0.2s ease;height:100%;">
            <div>
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
                <div style="font-size:2rem;width:48px;height:48px;border-radius:14px;background:#fef3c7;display:flex;align-items:center;justify-content:center;">🎵</div>
                <div>
                  <h3 style="font-size:1.1rem;font-weight:800;color:#083727;margin:0;">${pick(lang, { en: 'Bamboo Flute Swaras', as: 'বাঁহীৰ সপ্ত স্বৰ', bn: 'বাঁশির সপ্ত স্বর', hi: 'बाँसुरी के सप्त स्वर', pa: 'ਬੰਸਰੀ ਦੇ ਸੱਤ ਸੁਰ', ur: 'بانسری کے ست سر', ne: 'बाँसुरीका सप्त स्वर' })}</h3>
                  <div style="font-size:0.8rem;color:#d97706;font-weight:700;">${pick(lang, { en: 'Acoustic Calming', as: 'শ্রৱণ প্ৰশান্তি', bn: 'শ্রবণ প্রশান্তি', hi: 'श्रवण शांति', pa: 'ਸਰਵਣ ਸ਼ਾਂਤੀ', ur: 'سماعی سکون', ne: 'श्रवण शान्ति' })}</div>
                </div>
              </div>
              <p style="font-size:0.88rem;color:#475569;line-height:1.45;margin:0 0 14px;">${pick(lang, { en: 'Listen to the 7 sacred swaras (Sa Re Ga Ma Pa Dha Ni) and gentle folk lullabies.', as: 'বাঁহীৰ শান্ত সুৰত সপ্ত স্বৰ শুনক আৰু লুইতৰ পাৰৰ গীতত মন স্থিৰ ৰাখক।', bn: 'বাঁশির শান্ত সুরে সপ্ত স্বর শুনুন ও মন স্থির রাখুন।', hi: 'बाँसुरी की शांत धुन में सप्त स्वर सुनें और मन स्थिर रखें।', pa: 'ਬੰਸਰੀ ਦੀ ਸ਼ਾਂਤ ਧੁਨ ਵਿੱਚ ਸੱਤ ਸੁਰ ਸੁਣੋ ਅਤੇ ਮਨ ਸਥਿਰ ਰੱਖੋ।', ur: 'بانسری کی پرسکون دھن میں ست سر سنیں اور دل کو قرار دیں۔', ne: 'बाँसुरीको शान्त धुनमा सप्त स्वर सुन्नुहोस् र मन स्थिर राख्नुहोस्।' })}</p>
            </div>
            <button class="btn btn-secondary btn-full btn-tactile btn-tactile-gold" data-game="sequence_recall" style="margin-top:auto;width:100%;min-height:48px;padding:12px;font-weight:800;border-radius:14px;background:#fefce8;border:1.5px solid #fde68a;color:#b45309;cursor:pointer;">
              🎵 ${pick(lang, { en: 'Listen to Swaras', as: 'বাঁহীৰ সুৰ শুনক', bn: 'বাঁশির সুর শুনুন', hi: 'स्वर सुनें', pa: 'ਸੁਰ ਸੁਣੋ', ur: 'سر سنیں', ne: 'स्वर सुन्नुहोस्' })} ➔
            </button>
          </div>

          <!-- Card 4: Cherished Family Stories -->
          <div class="activity-choice-card" style="display:flex;flex-direction:column;justify-content:space-between;padding:20px;border-radius:20px;border:1.5px solid #c4b5fd;background:#ffffff;box-shadow:0 3px 12px rgba(8,55,39,0.06);transition:transform 0.2s ease;height:100%;">
            <div>
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
                <div style="font-size:2rem;width:48px;height:48px;border-radius:14px;background:#faf5ff;display:flex;align-items:center;justify-content:center;">📖</div>
                <div>
                  <h3 style="font-size:1.1rem;font-weight:800;color:#083727;margin:0;">${pick(lang, { en: 'Cherished Stories', as: 'সোণালী স্মৃতিৰ সাধু', bn: 'সোনালি স্মৃতির গল্প', hi: 'सुनहरी यादों की कहानियाँ', pa: 'ਸੁਨਹਿਰੀ ਯਾਦਾਂ ਦੀਆਂ ਕਹਾਣੀਆਂ', ur: 'سنہری یادوں کی کہانیاں', ne: 'सुनौला सम्झनाका कथाहरू' })}</h3>
                  <div style="font-size:0.8rem;color:#7c3aed;font-weight:700;">${pick(lang, { en: 'Reminiscence Lore', as: 'জীৱন কাহিনী', bn: 'জীবন কাহিনী', hi: 'जीवन कहानी', pa: 'ਜੀਵਨ ਕਹਾਣੀ', ur: 'جیون کہانی', ne: 'जीवन कथा' })}</div>
                </div>
              </div>
              <p style="font-size:0.88rem;color:#475569;line-height:1.45;margin:0 0 14px;">${pick(lang, { en: 'Enjoy memories of ancestral Tezpur, Bihu feasts, and warm voices of family.', as: 'তেজপুৰৰ চোতাল, বিহু উৎসৱ আৰু সন্তানৰ মৰমৰ পুৰণি স্মৃতিবোৰ চাওক।', bn: 'তেজপুরের উঠোন, বিহু উৎসব ও সন্তানদের ভালোবাসার পুরনো স্মৃতি দেখুন।', hi: 'पैतृक तेज़पुर, बिहू उत्सव और परिवार की स्नेह भरी पुरानी यादों का आनंद लें।', pa: 'ਜੱਦੀ ਤੇਜ਼ਪੁਰ, ਬਿਹੂ ਤਿਉਹਾਰ ਅਤੇ ਪਰਿਵਾਰ ਦੀਆਂ ਪਿਆਰ ਭਰੀਆਂ ਪੁਰਾਣੀਆਂ ਯਾਦਾਂ ਦਾ ਆਨੰਦ ਮਾਣੋ।', ur: 'آبائی تیزپور، بیہو تہوار اور خاندان کی محبت بھری پرانی یادوں سے لطف اٹھائیں۔', ne: 'पैतृक तेजपुर, बिहु चाडपर्व र परिवारका मायालु पुराना सम्झनाको आनन्द लिनुहोस्।' })}</p>
            </div>
            <button class="btn btn-primary btn-full btn-tactile btn-tactile-orchid" data-route="companion" style="margin-top:auto;width:100%;min-height:48px;padding:12px;font-weight:800;border-radius:14px;background:#7c3aed;border:1.5px solid #7c3aed;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">
              📖 ${pick(lang, { en: 'Open Memories', as: 'স্মৃতি ভঁৰাল চাওক', bn: 'স্মৃতি ভাণ্ডার দেখুন', hi: 'यादें खोलें', pa: 'ਯਾਦਾਂ ਖੋਲ੍ਹੋ', ur: 'یادیں کھولیں', ne: 'सम्झना खोल्नुहोस्' })} ➔
            </button>
          </div>
        </div>
      </div>

      <!-- 4. Today's Gentle Routine Checklist (Circadian Grouping) -->
      <div class="patient-routine" style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:22px;padding:22px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <div>
            <h3 style="margin:0;font-size:1.2rem;font-weight:800;color:#083727;">
              📋 ${pick(lang, { en: "Today's Gentle Routine", as: 'আজিৰ দৈনিক যত্ন তালিকা', bn: 'আজকের দৈনিক যত্ন তালিকা', hi: 'आज की मृदु दिनचर्या', pa: 'ਅੱਜ ਦੀ ਕੋਮਲ ਰੁਟੀਨ', ur: 'آج کا نرم معمول', ne: 'आजको कोमल दैनिकी' })}
            </h3>
            <span style="font-size:0.82rem;color:#64748b;">${pick(lang, { en: 'Take your time, one gentle step at a time', as: 'লাহে লাহে আগবাঢ়ক, কোনো খৰখেদা নাই', bn: 'ধীরে ধীরে এগোন, কোনো তাড়া নেই', hi: 'आराम से, एक समय में एक मृदु कदम', pa: 'ਆਰਾਮ ਨਾਲ, ਇੱਕ ਵਾਰ ਵਿੱਚ ਇੱਕ ਕੋਮਲ ਕਦਮ', ur: 'آرام سے، ایک وقت میں ایک نرم قدم', ne: 'बिस्तारै, एक पटकमा एक कोमल पाइला' })}</span>
          </div>
          <span style="display:flex;align-items:center;gap:8px;">
            <button data-action="open-reminders" title="${pick(lang, { en: 'Reminders', as: 'সোঁৱৰণি', bn: 'স্মরণ', hi: 'यादें', pa: 'ਯਾਦਾਂ', ur: 'یادیں', ne: 'सम्झना' })}" aria-label="${pick(lang, { en: 'Open reminders', as: 'সোঁৱৰণি খোলক', bn: 'স্মরণ খুলুন', hi: 'यादें खोलें', pa: 'ਯਾਦਾਂ ਖੋਲ੍ਹੋ', ur: 'یادیں کھولیں', ne: 'सम्झना खोल्नुहोस्' })}" style="width:38px;height:38px;border-radius:50%;background:#ffffff;color:#065f46;border:1.5px solid #86efac;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:18px;">🔔</button>
            <span style="background:${done > 0 ? '#dcfce7' : '#f1f5f9'};color:${done > 0 ? '#166534' : '#475569'};font-weight:800;font-size:0.82rem;padding:4px 12px;border-radius:999px;">
              ${done} / ${tasks.length} ${pick(lang, { en: 'Completed', as: 'সম্পূৰ্ণ', bn: 'সম্পন্ন', hi: 'पूर्ण', pa: 'ਪੂਰਾ', ur: 'مکمل', ne: 'पूरा' })}
            </span>
          </span>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;">
          ${circadianBlocks.map(block => `
            <div class="circadian-block ${block.id === currentCircadian ? 'circadian-block--active' : ''}" style="margin-bottom:0;">
              <div class="circadian-header">
                <div class="circadian-title">
                  <span style="font-size:1.3rem;">${block.icon}</span>
                  <span>${block.title}</span>
                </div>
                ${block.id === currentCircadian ? `<span class="circadian-tag">${pick(lang, { en: 'Current Time', as: 'বৰ্তমান সময়', bn: 'বর্তমান সময়', hi: 'वर्तमान समय', pa: 'ਮੌਜੂਦਾ ਸਮਾਂ', ur: 'موجودہ وقت', ne: 'हालको समय' })}</span>` : ''}
              </div>
              ${block.tasks.length ? `
                <div style="display:flex;flex-direction:column;gap:8px;">
                  ${block.tasks.map(task => `
                    <button class="patient-routine__item ${task.status === 'done' ? 'is-done' : ''}" data-action="toggle-task" data-task-id="${escape(task.id)}" aria-pressed="${task.status === 'done'}" style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:${task.status === 'done' ? '#f0fdf4' : '#ffffff'};border:1.5px solid ${task.status === 'done' ? '#86efac' : '#e2e8f0'};border-radius:14px;cursor:pointer;text-align:left;width:100%;transition:all 0.2s ease;box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                      <div style="display:flex;align-items:center;gap:12px;">
                        <span style="width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${task.status === 'done' ? '#16a34a' : '#ffffff'};border:1.5px solid ${task.status === 'done' ? '#16a34a' : '#cbd5e1'};color:#ffffff;font-size:14px;font-weight:800;">
                          ${task.status === 'done' ? '✓' : ''}
                        </span>
                        <div>
                          <strong style="color:${task.status === 'done' ? '#166534' : '#0f172a'};font-size:0.95rem;display:block;">${escape(task.title)}</strong>
                          <small style="color:#64748b;font-size:0.8rem;">${escape(task.detail || '')}</small>
                        </div>
                      </div>
                      <time style="font-size:0.8rem;font-weight:700;color:${task.status === 'done' ? '#16a34a' : '#64748b'};">${escape(task.due || '')}</time>
                    </button>
                  `).join('')}
                </div>
              ` : `
                <div style="padding:10px 14px;background:#f8fafc;border-radius:12px;font-size:0.84rem;color:#64748b;font-style:italic;">
                  ${pick(lang, { en: 'A peaceful pause for quiet reflection and rest.', as: 'শান্ত বিশ্ৰাম আৰু মন স্থিৰ ৰখাৰ সময়।', bn: 'শান্ত বিশ্রাম ও মন স্থির রাখার সময়।', hi: 'शांत विश्राम और विश्राम का समय।', pa: 'ਸ਼ਾਂਤ ਆਰਾਮ ਅਤੇ ਮਨ ਸਥਿਰ ਰੱਖਣ ਦਾ ਸਮਾਂ।', ur: 'پرسکون آرام کا وقت۔', ne: 'शान्त विश्राम र आराम गर्ने समय।' })}
                </div>
              `}
            </div>
          `).join('')}
        </div>
      </div>

      <!-- 5. Emergency SOS & Family Reach Card -->
      <div style="margin-top:20px;">
        ${renderSosCard(state)}
      </div>

      <!-- 6. Calming Reassurance Note -->
      <div style="margin-top:20px;text-align:center;padding:14px;background:#f8fafc;border-radius:16px;border:1px solid #e2e8f0;">
        <p style="margin:0;font-size:0.86rem;color:#64748b;">
          🌿 ${pick(lang, { en: 'No score to chase. Every small peaceful moment is celebrated.', as: 'কোনো দৌৰৰ প্ৰয়োজন নাই। প্ৰতিটো শান্ত মুহূৰ্ত অমূল্য।', bn: 'কোনো দৌড়ের প্রয়োজন নেই। প্রতিটি শান্ত মুহূর্ত অমূল্য।', hi: 'कोई अंक पाने की होड़ नहीं। हर छोटा शांत पल मनाया जाता है।', pa: 'ਕੋਈ ਅੰਕ ਹਾਸਲ ਕਰਨ ਦੀ ਦੌੜ ਨਹੀਂ। ਹਰ ਛੋਟਾ ਸ਼ਾਂਤ ਪਲ ਮਨਾਇਆ ਜਾਂਦਾ ਹੈ।', ur: 'کوئی نمبر حاصل کرنے کی دوڑ نہیں۔ ہر چھوٹا پرسکون لمحہ منایا جاتا ہے۔', ne: 'कुनै अङ्क पाउने होड छैन। हरेक सानो शान्त क्षण मनाइन्छ।' })}
        </p>
      </div>
    </section>
  `;
}
