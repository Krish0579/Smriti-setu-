/**
 * SmritiSetu — Surface 7: Settings & Governance (settings-governance.js)
 * --------------------------------------------------------------------
 * Modernized Settings Dashboard for Dementia Care, Accessibility & Governance.
 * Comprehensive controls for Dementia Elders, Family Caregivers, and ASHA Health Workers.
 * Boundary: wellness-adaptation-only
 */

import {LANGUAGES, normLang, pick} from '../services/language.js';

// ESM Export for app.js and Playwright tests
export function renderSettings(state, t) {
  const p = (state && state.preferences) || {};
  const prof = (state && state.profile) || { name: 'Family Member', role: 'elder' };
  const lang = normLang(p.language || 'en');
  const role = prof.role || 'elder';

  const roleLabels = {
    elder: { en: 'Dementia Elder Mode', as: 'জ্যেষ্ঠ সদস্য মোড', bn: 'জ্যেষ্ঠ সদস্য মোড', hi: 'वरिष्ठ नागरिक मोड', pa: 'ਬਜ਼ੁਰਗ ਮੋਡ', ur: 'بزرگ موڈ', ne: 'ज्येष्ठ नागरिक मोड' },
    caregiver: { en: 'Family Caregiver Mode', as: 'পৰিয়ালৰ যত্নকৰ্তা মোড', bn: 'পরিবারের যত্নশীল মোড', hi: 'परिवार देखभालकर्ता मोड', pa: 'ਪਰਿਵਾਰ ਸੰਭਾਲ ਕਰਤਾ', ur: 'نگہداشت کنندہ موڈ', ne: 'हेरचाहकर्ता मोड' },
    asha: { en: 'ASHA Health Worker Mode', as: 'আশা স্বাস্থ্যকৰ্মী মোড', bn: 'আশা স্বাস্থ্যকর্মী মোড', hi: 'आशा स्वास्थ्य कार्यकर्ता', pa: 'ਆਸ਼ਾ ਵਰਕਰ ਮੋਡ', ur: 'آشا ہیلتھ ورکر موڈ', ne: 'आशा स्वास्थ्य कार्यकर्ता' }
  };

  const S = {
    title: { en: 'Settings & Comfort', as: 'ব্যৱস্থাপনা আৰু আৰাম', bn: 'সেটিংস ও আরাম', hi: 'सेटिंग्स और आराम', pa: 'ਸੈਟਿੰਗਾਂ ਅਤੇ ਆਰਾਮ', ur: 'ترتیبات اور آرام', ne: 'सेटिङहरू र आराम' },
    sub: { en: 'Comfort, sensory calm & data privacy', as: 'আৰাম, সংবেদনশীল শান্তি আৰু তথ্য সুৰক্ষা', bn: 'আরাম, শান্তিময় অনুভূতি ও তথ্য সুরক্ষা', hi: 'आराम, संवेदी शांति और डेटा सुरक्षा', pa: 'ਆਰਾਮ, ਸੰਵੇਦੀ ਸ਼ਾਂਤੀ ਅਤੇ ਡਾਟਾ ਸੁਰੱਖਿਆ', ur: 'آرام، حسی سکون اور ڈیٹا پرائیویسی', ne: 'आराम, संवेदी शान्ति र डेटा सुरक्षा' },
    profileSection: { en: 'Active Profile', as: 'সক্ৰিয় প্ৰফাইল', bn: 'সক্রিয় প্রোফাইল', hi: 'सक्रिय प्रोफ़ाइल', pa: 'ਸਰਗਰਮ ਪ੍ਰੋਫਾਈਲ', ur: 'فعال پروفائل', ne: 'सक्रिय प्रोफाइल' },
    switchProfile: { en: 'Switch Profile', as: 'প্ৰফাইল সলনি কৰক', bn: 'প্রোফাইল পরিবর্তন করুন', hi: 'प्रोफ़ाइल बदलें', pa: 'ਪ੍ਰੋਫਾਈਲ ਬਦਲੋ', ur: 'پروفائل تبدیل کریں', ne: 'प्रोफाइल बदल्नुहोस्' },
    display: { en: 'Display & Visual Comfort', as: 'প্ৰদৰ্শন আৰু দৃষ্টি সুখ', bn: 'ডিসপ্লে ও ভিজ্যুয়াল আরাম', hi: 'डिस्प्ले और विज़ुअल आराम', pa: 'ਡਿਸਪਲੇਅ ਅਤੇ ਵਿਜ਼ੂਅਲ ਆਰਾਮ', ur: 'ڈسپلے اور بصری آرام', ne: 'डिस्प्ले र दृश्य आराम' },
    language: { en: 'Language & Dialect', as: 'ভাষা আৰু উপভাষা', bn: 'ভাষা ও উপভাষা', hi: 'भाषा और बोली', pa: 'ਭਾਸ਼ਾ ਅਤੇ ਉਪਭਾਸ਼ਾ', ur: 'زبان اور بولی', ne: 'भाषा र उपभाषा' },
    voiceNote: { en: 'Bulbuli replies & spoken prompts use this language.', as: 'বুলবুলিৰ উত্তৰ আৰু কণ্ঠ নিৰ্দেশনা এই ভাষাতে হ’ব।', bn: 'বুলবুলির উত্তর ও কণ্ঠ নির্দেশনা এই ভাষাতেই হবে।', hi: 'बुलबुली के उत्तर और वाणी निर्देश इसी भाषा में होंगे।', pa: 'ਬੁਲਬੁਲੀ ਦੇ ਜਵਾਬ ਅਤੇ ਆਵਾਜ਼ ਨਿਰਦੇਸ਼ ਇਸੇ ਭਾਸ਼ਾ ਵਿੱਚ ਹੋਣਗੇ।', ur: 'بلبل کے جواب اور صوتی ہدایات اسی زبان میں ہوں گی۔', ne: 'बुलबुलीका उत्तर र स्वर निर्देशन यही भाषामा हुनेछ।' },
    textSize: { en: 'Text Size', as: 'আখৰৰ আকাৰ', bn: 'লেখার আকার', hi: 'अक्षर का आकार', pa: 'ਅੱਖਰ ਦਾ ਆਕਾਰ', ur: 'متن کا سائز', ne: 'अक्षरको आकार' },
    previewText: { en: 'Peaceful minds bloom with gentle care.', as: 'শান্তিপূৰ্ণ মন আৰু মৰমিয়াল পৰিচৰ্যা।', bn: 'শান্তিময় মন ও ভালোবাসার সেবা।', hi: 'शांत मन और स्नेहपूर्ण देखभाल।', pa: 'ਸ਼ਾਂਤ ਮਨ ਅਤੇ ਪਿਆਰ ਭਰੀ ਦੇਖਭਾਲ।', ur: 'پرسکون ذہن اور محبت بھری دیکھ بھال۔', ne: 'शान्त मन र मायालु हेरचाह।' },
    twilight: { en: 'Twilight Mode', as: 'সন্ধ্যাকালীন আম্বাৰ মোড', bn: 'গোধূলি অ্যাম্বার মোড', hi: 'संध्याकालीन एम्बर मोड', pa: 'ਸੰਧਿਆ ਅੰਬਰ ਮੋਡ', ur: 'شام کا امبر موڈ', ne: 'साँझको एम्बर मोड' },
    twilightDesc: { en: 'Warm 1900K evening palette to soothe sundowning agitation', as: 'সন্ধ্যাৰ অস্বস্তি দূৰ কৰিবলৈ উষ্ম ১৯০০K পোহৰ', bn: 'সন্ধ্যার অস্থিরতা কমাতে উষ্ণ ১৯০০K আলো', hi: 'शाम की बेचैनी कम करने के लिए गर्म 1900K प्रकाश', pa: 'ਸ਼ਾਮ ਦੀ ਬੇਚੈਨੀ ਘਟਾਉਣ ਲਈ ਨਿੱਘੀ 1900K ਰੋਸ਼ਨੀ', ur: 'شام کی بے چینی کم کرنے کے لیے گرم 1900K روشنی', ne: 'साँझको अशान्ति कम गर्न न्यानो 1900K प्रकाश' },
    sound: { en: 'Sound Cues & Flute Tone', as: 'শান্ত বংশী ধ্বনি (392Hz)', bn: 'শান্ত বাঁশির সুর (392Hz)', hi: 'शांत बांसुरी स्वर (392Hz)', pa: 'ਸ਼ਾਂਤ ਬੰਸਰੀ ਦੀ ਧੁਨ (392Hz)', ur: 'بانسری کا سر (392Hz)', ne: 'शान्त बाँसुरीको धुन (392Hz)' },
    soundDesc: { en: 'Gentle 392 Hz bamboo flute resonance for calm transitions', as: 'অস্থিৰতা নিবাৰণৰ বাবে শান্ত বাঁহীৰ সুৰ', bn: 'অস্থিরতা কমাতে শান্ত বাঁশির সুর', hi: 'बेचैनी शांत करने के लिए मधुर बांसुरी की ध्वनि', pa: 'ਬੇਚੈਨੀ ਸ਼ਾਂਤ ਕਰਨ ਲਈ ਮਧੁਰ ਬੰਸਰੀ ਧੁਨ', ur: 'بے چینی دور کرنے کے لیے بانسری کی مدہم دھن', ne: 'अशान्ति शान्त पार्न बाँसुरीको मधुर धुन' },
    comfort: { en: 'Comfort & Accessibility', as: 'সুলভতা আৰু বিশেষ সুবিধা', bn: 'সহজলভ্যতা ও বিশেষ সুবিধা', hi: 'सुलभता और विशेष सुविधा', pa: 'ਪਹੁੰਚਯੋਗਤਾ ਅਤੇ ਵਿਸ਼ੇਸ਼ ਸੁਵਿਧਾ', ur: 'رسائی اور خصوصی سہولت', ne: 'पहुँचयोग्यता र विशेष सुविधा' },
    haptics: { en: 'Gentle Haptics', as: 'স্পৰ্শ কম্পন (Haptics)', bn: 'স্পর্শ কম্পন (Haptics)', hi: 'स्पर्श कंपन (Haptics)', pa: 'ਕੋਮਲ ਵਾਈਬ੍ਰੇਸ਼ਨ', ur: 'ہلکا سا وائبریشن', ne: 'स्पर्श कम्पन' },
    hapticsDesc: { en: 'Subtle vibration confirming touch and button taps', as: 'বুটাম স্পর্শ কৰিলে অনুভৱ হোৱা মৃদু কম্পন', bn: 'বোতাম স্পর্শের মৃদু স্পর্শ সংকেত', hi: 'बटन छूने पर हल्का कंपन फीडबैक', pa: 'ਬਟਨ ਛੂਹਣ ਤੇ ਹਲਕਾ ਕੰਪਨ', ur: 'بٹن دبانے پر ہلکا احساس', ne: 'बटन थिच्दा हल्का कम्पन' },
    reducedMotion: { en: 'Reduced Motion', as: 'স্থিৰ প্ৰদৰ্শন (Reduced Motion)', bn: 'স্থির মোশন (Reduced Motion)', hi: 'कम गति (Reduced Motion)', pa: 'ਘੱਟ ਗਤੀ (Reduced Motion)', ur: 'کم حرکت', ne: 'घटेको गति' },
    reducedMotionDesc: { en: 'Minimizes fast animations to prevent disorientation', as: 'ঘূৰণী বা অস্থিৰতা ৰোধ কৰিবলৈ শান্ত এনিমেশন', bn: 'মাথা ঘোরা রোধে শান্ত রূপান্তর', hi: 'चक्कर आने से रोकने के लिए शांत एनिमेशन', pa: 'ਚੱਕਰ ਆਉਣ ਤੋਂ ਰੋਕਣ ਲਈ ਸ਼ਾਂਤ ਐਨੀਮੇਸ਼ਨ', ur: 'چکر سے بچاؤ کے لیے پرسکون اینیمیشن', ne: 'चक्कर आउनबाट रोक्न शान्त एनिमेसन' },
    highContrast: { en: 'High Contrast Mode', as: 'উচ্চ স্পষ্টতা (High Contrast)', bn: 'উচ্চ স্পষ্টতা (High Contrast)', hi: 'उच्च कंट्रास्ट (High Contrast)', pa: 'ਉੱਚ ਕੰਟ੍ਰਾਸਟ', ur: 'زیادہ کنٹراسٹ', ne: 'उच्च कन्ट्रास्ट' },
    highContrastDesc: { en: 'Enhanced dark borders & bold text for low vision clarity', as: 'কম দৃষ্টিশক্তিৰ বাবে স্পষ্ট সীমা আৰু ডাঠ আখৰ', bn: 'স্বল্প দৃষ্টির জন্য স্পষ্ট বর্ডার ও বোল্ড অক্ষর', hi: 'कम दृष्टि के लिए स्पष्ट बॉर्डर और गहरे अक्षर', pa: 'ਘੱਟ ਨਜ਼ਰ ਲਈ ਸਪਸ਼ਟ ਬਾਰਡਰ ਅਤੇ ਗੂੜ੍ਹੇ ਅੱਖਰ', ur: 'کم نظر کے لیے واضح بارڈرز', ne: 'कम दृष्टिका लागि स्पष्ट बोर्डर र गाढा अक्षर' },
    reminders: { en: 'Routine & Reminders', as: 'দৈনিক নিয়ম আৰু সংকেত', bn: 'দৈনিক নিয়ম ও সংকেত', hi: 'दैनिक दिनचर्या और संकेत', pa: 'ਰੋਜ਼ਾਨਾ ਨਿਯਮ ਅਤੇ ਸੰਕੇਤ', ur: 'روزانہ کے معمولات', ne: 'दैनिक नियम र संकेत' },
    remindersDesc: { en: 'Gentle prompts for morning routine, tea time, and rest', as: 'ৰাতিপুৱাৰ নিয়ম, চাহৰ সময় আৰু জিৰণিৰ সংকেত', bn: 'সকালের নিয়ম, চা খাওয়ার সময় ও বিশ্রামের সংকেত', hi: 'सुबह की दिनचर्या, चाय का समय और विश्राम के संकेत', pa: 'ਸਵੇਰ ਦੇ ਨਿਯਮ, ਚਾਹ ਦਾ ਸਮਾਂ ਅਤੇ ਆਰਾਮ ਦੇ ਸੰਕੇਤ', ur: 'صبح کے معمولات، چائے کے وقت اور آرام کے اشارے', ne: 'बिहानी नियम, चियाको समय र विश्रामको संकेत' },
    privacySection: { en: 'Offline Storage & Local Sovereignty', as: 'অফলাইন সংৰক্ষণ আৰু তথ্য সুৰক্ষা', bn: 'অফলাইন স্টোরেজ ও ডেটা গোপনীয়তা', hi: 'ऑफ़लाइन स्टोरेज और डेटा संप्रभुता', pa: 'ਆਫਲਾਈਨ ਸਟੋਰੇਜ ਅਤੇ ਡਾਟਾ ਪ੍ਰਾਈਵੇਸੀ', ur: 'آف لائن اسٹوریج اور پرائیویسی', ne: 'अफलाइन भण्डारण र डेटा संप्रभुता' },
    privacyDesc: { en: '100% Local-First. Zero cloud surveillance, zero advertising telemetry. Your health logs, voice recordings, and family memories stay strictly on this device.', as: '১০০% স্থানীয় সংৰক্ষণ। কোনো ক্লাউড ছাৰ্ভাৰ বা বাহিৰা বিজ্ঞাপন নাই। আপোনাৰ সকলো স্বাস্থ্য আৰু স্মৃতি এই যন্ত্ৰতে সংৰক্ষিত।', bn: '১০০% স্থানীয় সঞ্চয়। কোনো ক্লাউড নজরদারি নেই। আপনার স্বাস্থ্য ও স্মৃতিচিহ্ন এই ডিভাইসেই থাকে।', hi: '100% स्थानीय स्टोरेज। कोई क्लाउड ट्रैकिंग या विज्ञापन नहीं। आपका स्वास्थ्य डेटा इसी डिवाइस पर सुरक्षित है।', pa: '100% ਸਥਾਨਕ। ਸਾਰਾ ਡਾਟਾ ਇਸੇ ਡਿਵਾਈਸ ਤੇ ਪੂਰੀ ਤਰ੍ਹਾਂ ਸੁਰੱਖਿਅਤ ਰਹਿੰਦਾ ਹੈ।', ur: '100% مقامی۔ تمام ڈیٹا اسی ڈیوائس پر مکمل محفوظ رہتا ہے۔', ne: '१००% स्थानीय। सबै डेटा यसै उपकरणमा सुरक्षित रहन्छ।' },
    aboutSection: { en: 'About SmritiSetu', as: 'স্মৃতিসেতু পৰিচিতি', bn: 'স্মৃতিসেতু পরিচিতি', hi: 'स्मृतिसेतु परिचय', pa: 'ਸਮ੍ਰਿਤੀਸੇਤੂ ਬਾਰੇ', ur: 'سمرتی سیتو کے بارے میں', ne: 'स्मृतिसेतु परिचय' },
    disclaimer: { en: 'SmritiSetu is a supportive companion and record-keeping aid — not a diagnostic or clinical tool (wellness-adaptation-only).', as: 'স্মৃতিসেতু এটা সহায়ক সংগী আৰু পৰিচৰ্যা সহায়ক — কোনো নিদানিক বা চিকিৎসা আহিলা নহয় (wellness-adaptation-only)।', bn: 'স্মৃতিসেতু একটি সহায়ক সঙ্গী — কোনো চিকিৎসা বা রোগ নির্ণয়ের হাতিয়ার নয় (wellness-adaptation-only)।', hi: 'स्मृतिसेतु एक सहायक साथी है — कोई नैदानिक या चिकित्सीय उपकरण नहीं (wellness-adaptation-only)।', pa: 'ਸਮ੍ਰਿਤੀਸੇਤੂ ਇੱਕ ਸਹਾਇਕ ਸਾਥੀ ਹੈ — ਕੋਈ ਡਾਕਟਰੀ ਜਾਂਚ ਸੰਦ ਨਹੀਂ (wellness-adaptation-only)।', ur: 'سمرتی سیتو ایک مددگار ساتھی ہے — تشخیصی آلہ نہیں (wellness-adaptation-only)۔', ne: 'स्मृतिसेतु एक सहयोगी साथी हो — कुनै चिकित्सा जाँच उपकरण होइन (wellness-adaptation-only)।' }
  };

  const activeRoleLabel = pick(lang, roleLabels[role] || roleLabels.elder);
  const avatarLetter = (prof.name || 'S').trim().charAt(0).toUpperCase();

  return `
    <section aria-labelledby="settings-title" class="surface-page animate-fade" style="max-width:680px;margin:0 auto;padding-top:20px;padding-bottom:60px;">
      
      <!-- Top Title Banner -->
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:20px;">
        <div style="width:52px;height:52px;border-radius:16px;background:#f0fdf4;display:flex;align-items:center;justify-content:center;font-size:26px;border:1.5px solid #86efac;box-shadow:0 2px 8px rgba(16,185,129,0.12);">⚙️</div>
        <div>
          <h1 id="settings-title" style="margin:0;font-size:1.45rem;font-weight:800;color:#083727;letter-spacing:-0.02em;">${pick(lang, S.title)}</h1>
          <p style="margin:3px 0 0;font-size:0.88rem;color:#64748b;">${pick(lang, S.sub)}</p>
        </div>
      </div>

      <!-- 1. Active Profile & Role Card -->
      <div style="background:#ffffff;border:1.5px solid #bbf7d0;border-radius:20px;padding:18px 20px;margin-bottom:20px;box-shadow:0 4px 16px rgba(16,185,129,0.06);">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
          <div style="display:flex;align-items:center;gap:14px;">
            <div style="width:50px;height:50px;border-radius:50%;background:#059669;color:#ffffff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.3rem;box-shadow:0 2px 8px rgba(5,150,105,0.3);">
              ${avatarLetter}
            </div>
            <div>
              <div style="display:flex;align-items:center;gap:8px;">
                <strong style="font-size:1.1rem;color:#0f172a;">${prof.name || 'Sushma Gogoi'}</strong>
                <span style="font-size:0.75rem;font-weight:700;background:#dcfce7;color:#166534;padding:2px 8px;border-radius:999px;border:1px solid #86efac;">${pick(lang, { en: 'Active', as: 'সক্ৰিয়', bn: 'সক্রিয়', hi: 'सक्रिय', pa: 'ਸਰਗਰਮ', ur: 'فعال', ne: 'सक्रिय' })}</span>
              </div>
              <p style="margin:3px 0 0;font-size:0.85rem;color:#059669;font-weight:600;">${activeRoleLabel}</p>
            </div>
          </div>
          <button class="btn btn-secondary btn-small" data-action="open-accounts" style="border-radius:999px;padding:8px 16px;font-size:0.85rem;font-weight:700;border:1.5px solid #059669;color:#059669;background:#f0fdf4;cursor:pointer;">
            🔄 ${pick(lang, S.switchProfile)}
          </button>
        </div>
      </div>

      <!-- 2. Display & Visual Comfort -->
      <div style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:20px;padding:20px;margin-bottom:20px;box-shadow:0 2px 8px rgba(0,0,0,0.03);">
        <h2 style="margin:0 0 16px;font-size:1.05rem;font-weight:800;color:#0f172a;display:flex;align-items:center;gap:8px;">
          <span>🎨</span> ${pick(lang, S.display)}
        </h2>

        <!-- Language Selector -->
        <div style="margin-bottom:18px;padding-bottom:16px;border-bottom:1px solid #f1f5f9;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:8px;">
            <div>
              <strong style="font-size:0.95rem;color:#0f172a;display:block;">${pick(lang, S.language)}</strong>
              <small style="display:block;font-weight:400;color:#64748b;font-size:0.82rem;margin-top:2px;">${pick(lang, S.voiceNote)}</small>
            </div>
            <select data-setting="language" aria-label="${pick(lang, S.language)}" style="padding:8px 14px;border-radius:12px;border:1.5px solid #cbd5e1;font-size:0.9rem;font-weight:700;color:#0f172a;background:#f8fafc;cursor:pointer;">
              ${LANGUAGES.map(l => '<option value="' + l.code + '" ' + (normLang(p.language) === l.code ? 'selected' : '') + '>' + l.native + (l.region ? ' — ' + l.region : '') + '</option>').join('')}
            </select>
          </div>
        </div>

        <!-- Text Size Controls & Live Preview -->
        <div style="margin-bottom:18px;padding-bottom:16px;border-bottom:1px solid #f1f5f9;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <strong style="font-size:0.95rem;color:#0f172a;">${pick(lang, S.textSize)}</strong>
            <span style="font-size:0.82rem;color:#64748b;font-weight:600;">${p.textSize === 'xlarge' ? '20px' : p.textSize === 'large' ? '18px' : '16px'}</span>
          </div>
          <div class="segmented" style="display:flex;border:1.5px solid #cbd5e1;border-radius:14px;overflow:hidden;background:#f8fafc;">
            ${[
              ['normal', pick(lang, { en: 'Normal (16px)', as: 'সাধাৰণ (16px)', bn: 'সাধারণ (16px)', hi: 'सामान्य (16px)', pa: 'ਆਮ (16px)', ur: 'عام (16px)', ne: 'सामान्य (16px)' })],
              ['large', pick(lang, { en: 'Large (18px)', as: 'ডাঙৰ (18px)', bn: 'বড় (18px)', hi: 'बड़ा (18px)', pa: 'ਵੱਡਾ (18px)', ur: 'بڑا (18px)', ne: 'ठूलो (18px)' })],
              ['xlarge', pick(lang, { en: 'Extra Large (20px)', as: 'অতি ডাঙৰ (20px)', bn: 'অতিরিক্ত বড় (20px)', hi: 'बहुत बड़ा (20px)', pa: 'ਬਹੁਤ ਵੱਡਾ (20px)', ur: 'بہت بڑا (20px)', ne: 'अति ठूलो (20px)' })]
            ].map(([id,label]) => '<button data-action="text-size" data-value="' + id + '" aria-pressed="' + (p.textSize === id) + '" style="flex:1;padding:10px 8px;font-size:0.85rem;font-weight:700;border:none;cursor:pointer;background:' + (p.textSize === id ? '#083727' : 'transparent') + ';color:' + (p.textSize === id ? '#ffffff' : '#475569') + ';">' + label + '</button>').join('')}
          </div>
          <div style="margin-top:12px;padding:12px 16px;background:#f8fafc;border-radius:14px;border:1px dashed #cbd5e1;font-size:${p.textSize === 'xlarge' ? '1.25rem' : p.textSize === 'large' ? '1.1rem' : '0.95rem'};color:#334155;line-height:1.5;">
            <span style="font-size:0.75rem;font-weight:800;text-transform:uppercase;color:#94a3b8;display:block;margin-bottom:2px;">${pick(lang, { en: 'Live Preview', as: 'প্ৰত্যক্ষ পৰ্যালোচনা', bn: 'লাইভ প্রিভিউ', hi: 'लाइव पूर्वावलोकन', pa: 'ਲਾਈਵ ਪ੍ਰੀਵਿਊ', ur: 'لائیو پیش نظارہ', ne: 'लाइभ पूर्वावलोकन' })}</span>
            ${pick(lang, S.previewText)}
          </div>
        </div>

        <!-- Twilight Mode Toggle -->
        <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #f1f5f9;">
          <div style="padding-right:12px;">
            <strong style="font-size:0.95rem;color:#0f172a;display:block;">${pick(lang, S.twilight)}</strong>
            <span style="font-size:0.82rem;color:#64748b;display:block;margin-top:2px;">${pick(lang, S.twilightDesc)}</span>
          </div>
          <button class="switch" role="switch" data-setting-toggle="twilight" aria-checked="${!!p.twilight}" aria-label="${pick(lang, S.twilight)}"></button>
        </div>

        <!-- High Contrast Mode Toggle -->
        <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #f1f5f9;">
          <div style="padding-right:12px;">
            <strong style="font-size:0.95rem;color:#0f172a;display:block;">${pick(lang, S.highContrast)}</strong>
            <span style="font-size:0.82rem;color:#64748b;display:block;margin-top:2px;">${pick(lang, S.highContrastDesc)}</span>
          </div>
          <button class="switch" role="switch" data-setting-toggle="highContrast" aria-checked="${!!p.highContrast}" aria-label="${pick(lang, S.highContrast)}"></button>
        </div>

        <!-- Reduced Motion Toggle -->
        <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;">
          <div style="padding-right:12px;">
            <strong style="font-size:0.95rem;color:#0f172a;display:block;">${pick(lang, S.reducedMotion)}</strong>
            <span style="font-size:0.82rem;color:#64748b;display:block;margin-top:2px;">${pick(lang, S.reducedMotionDesc)}</span>
          </div>
          <button class="switch" role="switch" data-setting-toggle="reducedMotion" aria-checked="${!!p.reducedMotion}" aria-label="${pick(lang, S.reducedMotion)}"></button>
        </div>
      </div>

      <!-- 3. Sound, Flute & Sensory Calming -->
      <div style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:20px;padding:20px;margin-bottom:20px;box-shadow:0 2px 8px rgba(0,0,0,0.03);">
        <h2 style="margin:0 0 16px;font-size:1.05rem;font-weight:800;color:#0f172a;display:flex;align-items:center;gap:8px;">
          <span>🎶</span> ${pick(lang, S.sound)}
        </h2>

        <!-- Sound Cues Toggle with Test Button -->
        <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:14px;border-bottom:1px solid #f1f5f9;">
          <div style="padding-right:12px;">
            <strong style="font-size:0.95rem;color:#0f172a;display:block;">${pick(lang, S.sound)}</strong>
            <span style="font-size:0.82rem;color:#64748b;display:block;margin-top:2px;">${pick(lang, S.soundDesc)}</span>
            <button class="btn btn-secondary btn-small" data-action="test-sound" style="margin-top:8px;border-radius:999px;padding:4px 12px;font-size:0.78rem;font-weight:700;border:1px solid #cbd5e1;background:#f8fafc;cursor:pointer;">
              🎵 ${pick(lang, { en: 'Play Sample Chime', as: 'নমুনা সুৰ বজাওক', bn: 'নমুনা সুর শুনুন', hi: 'नमूना धुन सुनें', pa: 'ਨਮੂਨਾ ਧੁਨ ਸੁਣੋ', ur: 'نمونہ دھن سنیں', ne: 'नमूना धुन सुन्नुहोस्' })}
            </button>
          </div>
          <button class="switch" role="switch" data-setting-toggle="sound" aria-checked="${p.sound !== false}" aria-label="${pick(lang, S.sound)}"></button>
        </div>

        <!-- Gentle Haptics Toggle -->
        <div style="display:flex;align-items:center;justify-content:space-between;padding-top:14px;">
          <div style="padding-right:12px;">
            <strong style="font-size:0.95rem;color:#0f172a;display:block;">${pick(lang, S.haptics)}</strong>
            <span style="font-size:0.82rem;color:#64748b;display:block;margin-top:2px;">${pick(lang, S.hapticsDesc)}</span>
          </div>
          <button class="switch" role="switch" data-setting-toggle="haptics" aria-checked="${p.haptics !== false}" aria-label="${pick(lang, S.haptics)}"></button>
        </div>
      </div>

      <!-- 4. Routine & Reminders -->
      <div style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:20px;padding:20px;margin-bottom:20px;box-shadow:0 2px 8px rgba(0,0,0,0.03);">
        <h2 style="margin:0 0 16px;font-size:1.05rem;font-weight:800;color:#0f172a;display:flex;align-items:center;gap:8px;">
          <span>⏰</span> ${pick(lang, S.reminders)}
        </h2>
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div style="padding-right:12px;">
            <strong style="font-size:0.95rem;color:#0f172a;display:block;">${pick(lang, S.reminders)}</strong>
            <span style="font-size:0.82rem;color:#64748b;display:block;margin-top:2px;">${pick(lang, S.remindersDesc)}</span>
          </div>
          <button class="switch" role="switch" data-setting-toggle="notifications" aria-checked="${p.notifications !== false}" aria-label="${pick(lang, S.reminders)}"></button>
        </div>
      </div>

      <!-- 5. Offline Storage & Local Sovereignty -->
      <div style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:20px;padding:20px;margin-bottom:20px;box-shadow:0 2px 8px rgba(0,0,0,0.03);">
        <h2 style="margin:0 0 14px;font-size:1.05rem;font-weight:800;color:#0f172a;display:flex;align-items:center;gap:8px;">
          <span>🔒</span> ${pick(lang, S.privacySection)}
        </h2>
        <p style="font-size:0.88rem;color:#475569;margin-bottom:14px;line-height:1.55;">
          ${pick(lang, S.privacyDesc)}
        </p>

        <!-- Storage Status Badge -->
        <div style="background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:14px;padding:12px 16px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-size:20px;">💾</span>
            <div>
              <strong style="font-size:0.88rem;color:#0f172a;display:block;">${pick(lang, { en: 'Encrypted Local Storage', as: 'সুৰক্ষিত স্থানীয় সংৰক্ষণ', bn: 'সুরক্ষিত স্থানীয় স্টোরেজ', hi: 'सुरक्षित स्थानीय स्टोरेज', pa: 'ਸੁਰੱਖਿਅਤ ਸਥਾਨਕ ਸਟੋਰੇਜ', ur: 'محفوظ مقامی اسٹوریج', ne: 'सुरक्षित स्थानीय भण्डारण' })}</strong>
              <span style="font-size:0.78rem;color:#64748b;">${pick(lang, { en: 'IndexedDB records & Service Worker offline cache', as: 'IndexedDB ৰেকৰ্ড আৰু অফলাইন কেছ', bn: 'IndexedDB রেকর্ড ও অফলাইন ক্যাশ', hi: 'IndexedDB रिकॉर्ड और ऑफ़लाइन कैश', pa: 'IndexedDB ਰਿਕਾਰਡ ਅਤੇ ਔਫਲਾਈਨ ਕੈਸ਼', ur: 'IndexedDB ریکارڈ اور آف لائن کیش', ne: 'IndexedDB रेकर्ड र अफलाइन क्यास' })}</span>
            </div>
          </div>
          <span style="font-size:0.75rem;font-weight:800;color:#059669;background:#ecfdf5;border:1px solid #86efac;padding:3px 10px;border-radius:999px;">✓ ${pick(lang, { en: '100% Offline Ready', as: '১০০% অফলাইন সাজু', bn: '১০০% অফলাইন প্রস্তুত', hi: '100% ऑफ़लाइन तैयार', pa: '100% ਔਫਲਾਈਨ ਤਿਆਰ', ur: '100% آف لائن تیار', ne: '१००% अफलाइन तयार' })}</span>
        </div>

        <!-- Data Action Buttons -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;">
          <button class="secondary-button" data-action="export-data" style="font-size:0.85rem;padding:10px 12px;border-radius:12px;font-weight:700;">
            📤 ${pick(lang, { en: 'Export Data', as: 'তথ্য ৰপ্তানি', bn: 'ডেটা রপ্তানি', hi: 'डेटा निर्यात', pa: 'ਡਾਟਾ ਨਿਰਯਾਤ', ur: 'ڈیٹا برآمد', ne: 'डेटा निर्यात' })}
          </button>
          <button class="secondary-button" data-action="export-encrypted" style="font-size:0.85rem;padding:10px 12px;border-radius:12px;font-weight:700;">
            ${pick(lang, { en: '🔐 Encrypted backup', as: '🔐 সুৰক্ষিত বেকআপ', bn: '🔐 এনক্রিপ্টেড ব্যাকআপ', hi: '🔐 एन्क्रिप्टेड बैकअप', pa: '🔐 ਇਨਕ੍ਰਿਪਟਡ ਬੈਕਅੱਪ', ur: '🔐 خفیہ بیک اپ', ne: '🔐 इन्क्रिप्टेड ब्याकअप' })}
          </button>
          <button class="secondary-button" data-action="pick-restore-file" style="font-size:0.85rem;padding:10px 12px;border-radius:12px;font-weight:700;">
            ${pick(lang, { en: '📥 Restore backup', as: '📥 বেকআপ ঘূৰাই আনক', bn: '📥 ব্যাকআপ ফিরিয়ে আনুন', hi: '📥 बैकअप पुनर्स्थापित करें', pa: '📥 ਬੈਕਅੱਪ ਬਹਾਲ ਕਰੋ', ur: '📥 بیک اپ بحال کریں', ne: '📥 ब्याकअप पुनर्स्थापना' })}
          </button>
          <input type="file" data-file="restore-backup" accept="application/json,.json" style="display:none" aria-hidden="true" tabindex="-1">
          <button class="secondary-button" data-action="clear-cache" style="font-size:0.85rem;padding:10px 12px;border-radius:12px;font-weight:700;color:#dc2626;border-color:#fca5a5;">
            🧹 ${pick(lang, { en: 'Clear Cache', as: 'কেছ পৰিষ্কাৰ', bn: 'ক্যাশ মুছুন', hi: 'कैश साफ़ करें', pa: 'ਕੈਸ਼ ਸਾਫ਼ ਕਰੋ', ur: 'کیش صاف کریں', ne: 'क्यास सफा गर्नुहोस्' })}
          </button>
        </div>
      </div>


      <!-- Supportive Boundary Disclaimer -->
      <p class="onboarding__note" style="margin-top:14px;font-size:0.82rem;color:#94a3b8;line-height:1.5;text-align:center;">
        ${pick(lang, S.disclaimer)}
      </p>
    </section>
  `;
}

// Attach to window for script tag SPA usage — Universal access for all roles
if (typeof window !== "undefined") {
  window.SmritiSettingsGovernance = {
    render: function (containerEl) {
      if (!containerEl) return;
      var preferences = (window.SmritiStorage && window.SmritiStorage.getSettings) ? window.SmritiStorage.getSettings() : {};
      var profile = (window.SmritiStorage && window.SmritiStorage.getActiveProfile) ? window.SmritiStorage.getActiveProfile() : null;
      containerEl.innerHTML = renderSettings({ preferences: preferences, profile: profile }, (k) => k);
    }
  };
}
