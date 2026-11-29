/**
 * SmritiSetu — Modals (modal-markup.js, split from app.js)
 * -------------------------------------------------------------
 * All overlay dialogs: system modals, care forms, companion chat,
 * milestone/locked states and the language + account switchers.
 * Pure render of `state` — all actions are handled in app.js.
 */
import { escapeHTML } from '../shared/react-ui.js';
import { patientFor } from '../services/care-records.js';
import { listAccounts, getActiveAccountId } from '../services/storage.js';
import { GAMES, gameTitle } from './games-library.js';
import { LANGUAGES, normLang, pick } from '../services/language.js';
import { localizeMemory } from './memory-space.js';
import { renderAshaRegistrationModal } from './asha-registration.js';
import { renderAssessmentFlow } from './clinical-assessment-ui.js';
import { renderVitalsRecorder } from './vitals-recording-ui.js';
import { renderScheduleVisitForm, renderVisitDocumentation } from './visit-management-ui.js';

export function modalMarkup(state){
  const mlang=normLang(state.preferences?.language||'en');
  const mpk=(m)=>pick(mlang,m);
  const closeLabel = mpk({ en: 'Close', as: 'বন্ধ কৰক', bn: 'বন্ধ করুন', hi: 'बंद करें', pa: 'ਬੰਦ ਕਰੋ', ur: 'بند کریں', ne: 'बन्द गर्नुहोस्' });
  if(state.modal==='licenses-modal'){
    return `<div class="modal-backdrop" data-action="close-modal"><div class="modal animate-scale" role="dialog" aria-modal="true" data-modal-panel style="max-width:560px;max-height:85vh;overflow-y:auto;padding:24px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;"><h2 style="margin:0;font-size:1.3rem;font-weight:800;color:#083727;">📜 ${mpk({ en: 'Open Source Licenses', as: 'মুক্ত উৎস অনুজ্ঞাপত্ৰ', bn: 'ওপেন সোর্স লাইসেন্স', hi: 'ओपन सोर्स लाइसेंस', pa: 'ਓਪਨ ਸੋਰਸ ਲਾਇਸੰਸ', ur: 'اوپن سورس لائسنس', ne: 'ओपन सोर्स इजाजतपत्र' })}</h2><button data-action="close-modal" aria-label="${closeLabel}" style="background:none;border:none;font-size:1.2rem;cursor:pointer;">✕</button></div>
      <div style="font-size:0.9rem;color:#334155;line-height:1.6;">
        <p style="margin-bottom:12px;">${mpk({ en: 'SmritiSetu is built with open-source standards and respects every contributor license.', as: 'স্মৃতিসেতু মুক্ত-উৎস মানদণ্ডেৰে নিৰ্মিত।', bn: 'স্মৃতিসেতু ওপেন-সোর্স মানদণ্ডে নির্মিত।', hi: 'स्मृतिसेतु ओपन-सोर्स मानकों पर निर्मित है।', pa: 'ਸਮ੍ਰਿਤੀਸੇਤੂ ਓਪਨ-ਸੋਰਸ ਮਾਪਦੰਡਾਂ ਤੇ ਬਣਿਆ ਹੈ।', ur: 'سمرتی سیتو اوپن سورس معیارات پر بنایا گیا ہے۔', ne: 'स्मृतिसेतु ओपन-सोर्स मापदण्डमा निर्मित छ।' })}</p>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:10px;"><strong>Core Platform</strong><br>HTML5 / CSS3 / ES2022 Modules — W3C / ECMA open standards</div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:10px;"><strong>Fonts</strong><br>Atkinson Hyperlegible / Figtree (SIL OFL 1.1) · Noto Sans Bengali (Apache 2.0)</div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:10px;"><strong>Speech</strong><br>Web Speech API (W3C) · Multi-language Voice Gateway</div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;"><strong>Audio</strong><br>Web Audio API (W3C) · Custom 392Hz swara synthesis (MIT)</div>
      </div>
      <button class="primary-button" data-action="close-modal" style="margin-top:16px;width:100%;border-radius:12px;">${closeLabel}</button>
    </div></div>`;
  }
  if(state.modal==='privacy-modal'){
    return `<div class="modal-backdrop" data-action="close-modal"><div class="modal animate-scale" role="dialog" aria-modal="true" data-modal-panel style="max-width:560px;max-height:85vh;overflow-y:auto;padding:24px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;"><h2 style="margin:0;font-size:1.3rem;font-weight:800;color:#083727;">🔒 ${mpk({ en: 'Privacy & Local Sovereignty', as: 'গোপনীয়তা আৰু স্থানীয় সুৰক্ষা', bn: 'গোপনীয়তা ও স্থানীয় সুরক্ষা', hi: 'गोपनीयता और स्थानीय सुरक्षा', pa: 'ਗੋਪਨੀਯਤਾ ਅਤੇ ਸਥਾਨਕ ਸੁਰੱਖਿਆ', ur: 'رازداری اور مقامی تحفظ', ne: 'गोपनीयता र स्थानीय सुरक्षा' })}</h2><button data-action="close-modal" aria-label="${closeLabel}" style="background:none;border:none;font-size:1.2rem;cursor:pointer;">✕</button></div>
      <div style="font-size:0.9rem;color:#334155;line-height:1.6;">
        <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:12px;padding:14px;margin-bottom:14px;"><strong style="color:#166534;">🌿 ${mpk({ en: 'Local-First Promise', as: 'স্থানীয়-প্ৰথম প্ৰতিশ্ৰুতি', bn: 'স্থানীয়-প্রথম প্রতিশ্রুতি', hi: 'स्थानीय-प्रथम वादा', pa: 'ਸਥਾਨਕ-ਪਹਿਲ ਵਾਅਦਾ', ur: 'مقامی اولین وعدہ', ne: 'स्थानीय-प्रथम प्रतिज्ञा' })}</strong><p style="margin:6px 0 0;">${mpk({ en: 'All data stays on this device. No cloud surveillance, no advertising telemetry.', as: 'সকলো তথ্য এই ডিভাইচতে সুৰক্ষিত থাকে। কোনো বিজ্ঞাপন বা ক্লাউড নিৰীক্ষণ নাই।', bn: 'সব তথ্য এই ডিভাইসেই থাকে। কোনো বিজ্ঞাপন বা ক্লাউড নজরদারি নেই।', hi: 'सभी डेटा इसी डिवाइस पर रहता है। कोई क्लाउड निगरानी या विज्ञापन नहीं।', pa: 'ਸਾਰਾ ਡਾਟਾ ਇਸੇ ਡਿਵਾਈਸ ਤੇ ਰਹਿੰਦਾ ਹੈ। ਕੋਈ ਕਲਾਊਡ ਨਿਗਰਾਨੀ ਨਹੀਂ।', ur: 'تمام ڈیٹا اسی ڈیوائس پر رہتا ہے۔ کوئی کلاؤڈ نگرانی نہیں۔', ne: 'सबै डेटा यही डिभाइसमा रहन्छ। कुनै क्लाउड निगरानी छैन।' })}</p></div>
        <h3 style="font-size:1rem;font-weight:700;margin:14px 0 8px;">${mpk({ en: 'Stored privately on device:', as: 'ডিভাইচত গোপনীয়ভাৱে সংৰক্ষিত:', bn: 'ডিভাইসে ব্যক্তিগতভাবে সংরক্ষিত:', hi: 'डिवाइस पर निजी रूप से संग्रहीत:', pa: 'ਡਿਵਾਈਸ ਤੇ ਨਿੱਜੀ ਤੌਰ ਤੇ ਸੰਭਾਲਿਆ:', ur: 'ڈیوائس پر نجی طور پر محفوظ:', ne: 'डिभाइसमा निजी रूपमा सुरक्षित:' })}</h3>
        <ul style="padding-left:18px;margin-bottom:14px;"><li>${mpk({ en: 'Profile names and language preferences', as: 'প্ৰফাইলৰ নাম আৰু ভাষা পছন্দ', bn: 'প্রোফাইল নাম ও ভাষার পছন্দ', hi: 'प्रोफ़ाइल नाम और भाषा की पसंद', pa: 'ਪ੍ਰੋਫਾਈਲ ਨਾਂ ਅਤੇ ਭਾਸ਼ਾ ਪਸੰਦ', ur: 'پروفائل نام اور زبان کی ترجیحات', ne: 'प्रोफाइल नाम र भाषा छनौट' })}</li><li>${mpk({ en: 'Game sessions, memories and gentle routine steps', as: 'খেল, স্মৃতি আৰু দৈনিক নিয়ম', bn: 'খেলা, স্মৃতি ও দৈনন্দিন রুটিন', hi: 'खेल, यादें और दैनिक दिनचर्या', pa: 'ਖੇਡਾਂ, ਯਾਦਾਂ ਅਤੇ ਰੋਜ਼ਾਨਾ ਰੁਟੀਨ', ur: 'کھیل، یادیں اور روزانہ معمولات', ne: 'खेल, सम्झना र दैनिक दिनचर्या' })}</li></ul>
      </div>
      <button class="primary-button" data-action="close-modal" style="margin-top:16px;width:100%;border-radius:12px;">${closeLabel}</button>
    </div></div>`;
  }
  if(state.modal==='credits-modal'){
    return `<div class="modal-backdrop" data-action="close-modal"><div class="modal animate-scale" role="dialog" aria-modal="true" data-modal-panel style="max-width:560px;max-height:85vh;overflow-y:auto;padding:24px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;"><h2 style="margin:0;font-size:1.3rem;font-weight:800;color:#083727;">🙏 ${mpk({ en: 'Credits & Acknowledgments', as: 'কৃতজ্ঞতা আৰু পৰিচয়', bn: 'কৃতজ্ঞতা ও স্বীকৃতি', hi: 'श्रेय और आभार', pa: 'ਧੰਨਵਾਦ ਅਤੇ ਮਾਨਤਾ', ur: 'کریڈٹ اور تشکر', ne: 'कृतज्ञता र आभार' })}</h2><button data-action="close-modal" aria-label="${closeLabel}" style="background:none;border:none;font-size:1.2rem;cursor:pointer;">✕</button></div>
      <div style="font-size:0.9rem;color:#334155;line-height:1.6;">
        <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:12px;padding:14px;margin-bottom:14px;text-align:center;"><span style="font-size:28px;">🌿</span><p style="margin:8px 0 0;font-weight:800;color:#064e3b;">SmritiSetu — Memory Bridge</p><p style="margin:4px 0 0;font-size:0.85rem;color:#059669;">${mpk({ en: 'Built with love for elders, families, and ASHA caregivers.', as: 'জ্যেষ্ঠসকল, পৰিয়াল আৰু আশা কৰ্মীসকলৰ বাবে মৰমেৰে নিৰ্মিত।', bn: 'প্রবীণ, পরিবার ও আশা কর্মীদের জন্য ভালোবাসায় নির্মিত।', hi: 'बुज़ुर्गों, परिवारों और आशा कार्यकर्ताओं के लिए स्नेह से निर्मित।', pa: 'ਬਜ਼ੁਰਗਾਂ, ਪਰਿਵਾਰਾਂ ਅਤੇ ਆਸ਼ਾ ਵਰਕਰਾਂ ਲਈ ਪਿਆਰ ਨਾਲ ਬਣਿਆ।', ur: 'بزرگوں، خاندانوں اور آشا کارکنوں کے لیے محبت سے تیار۔', ne: 'ज्येष्ठ नागरिक, परिवार र आशा कार्यकर्ताहरूका लागि मायाले निर्मित।' })}</p></div>
        <p style="color:#64748b;font-style:italic;">${mpk({ en: 'SmritiSetu is a supportive companion and record-keeping aid — not a diagnostic or screening tool.', as: 'স্মৃতিসেতু এটা সহায়ক সংগী — কোনো ৰোগ নিৰ্ণায়ক আহিলা নহয়।', bn: 'স্মৃতিসেতু একটি সহায়ক সঙ্গী — কোনো রোগ নির্ণয়ের হাতিয়ার নয়।', hi: 'स्मृतिसेतु एक सहायक साथी है — कोई नैदानिक जांच उपकरण नहीं।', pa: 'ਸਮ੍ਰਿਤੀਸੇਤੂ ਇੱਕ ਸਹਾਇਕ ਸਾਥੀ ਹੈ — ਕੋਈ ਜਾਂਚ ਸੰਦ نہیں।', ur: 'سمرتی سیتو ایک مددگار ساتھی ہے — تشخیصی آلہ نہیں۔', ne: 'स्मृतिसेतु एक सहयोगी साथी हो — कुनै रोग निदान उपकरण होइन।' })}</p>
      </div>
      <button class="primary-button" data-action="close-modal" style="margin-top:16px;width:100%;border-radius:12px;">${closeLabel}</button>
    </div></div>`;
  }
  if(state.modal==='chest-celebration'){
    const u=state.celebratedUnit||1;
    return `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal chest-modal animate-scale" role="dialog" aria-modal="true" aria-labelledby="chest-modal-title" data-modal-panel style="max-width:440px;text-align:center;padding:28px 20px;border-radius:24px;border:2.5px solid #f59e0b;background:#ffffff;box-shadow:0 12px 36px rgba(245,158,11,0.25);">
          <div style="font-size:4.5rem;margin-bottom:8px;animation:chestGlow 2s infinite ease-in-out;">🎁✨</div>
          <p style="color:#b45309;font-weight:800;font-size:0.85rem;text-transform:uppercase;letter-spacing:0.06em;margin:0 0 6px 0;">
            ${mpk({ en: 'Milestone Celebration', as: 'মাইলষ্টোন আনন্দ উদযাপন', bn: 'মাইলস্টোন আনন্দ উদযাপন', hi: 'माइलस्टोन आनंद उत्सव', pa: 'ਮੀਲ ਪੱਥਰ ਖੁਸ਼ੀ ਉਤਸਵ', ur: 'سنگ میل خوشی جشن', ne: 'माइलस्टोन खुसी उत्सव' })}
          </p>
          <h2 id="chest-modal-title" style="margin:0 0 10px 0;font-size:1.6rem;font-weight:900;color:#083727;">
            ${mpk({ en: `Unit ${u} Mastered!`, as: `খণ্ড ${u} সম্পূৰ্ণ হ’ল!`, bn: `ইউনিট ${u} সম্পূর্ণ!`, hi: `इकाई ${u} पूर्ण!`, pa: `ਇਕਾਈ ${u} ਪੂਰੀ!`, ur: `اکائی ${u} مکمل!`, ne: `एकाइ ${u} पूरा!` })}
          </h2>
          <p style="color:#475569;font-size:0.95rem;line-height:1.4;margin:0 0 20px 0;">
            ${mpk({ en: 'You took every gentle step with calmness and care. Here is your well-earned milestone gift:', as: 'আপুনি অতি ধৈৰ্য্য আৰু শান্তভাৱে প্ৰতিটো স্তৰ অতিক্ৰম কৰিলে। এইয়া আপোনাৰ পুৰস্কাৰ:', bn: 'আপনি অত্যন্ত ধৈর্য ও শান্তভাবে প্রতিটি স্তর অতিক্রম করেছেন। এটি আপনার পুরস্কার:', hi: 'आपने अत्यंत धैर्य और शांति से हर स्तर पार किया। यह आपका पुरस्कार है:', pa: 'ਤੁਸੀਂ ਬਹੁਤ ਧੀਰਜ ਅਤੇ ਸ਼ਾਂਤੀ ਨਾਲ ਹਰ ਪੱਧਰ ਪਾਰ ਕੀਤਾ। ਇਹ ਤੁਹਾਡਾ ਇਨਾਮ ਹੈ:', ur: 'آپ نے انتہائی صبر اور سکون سے ہر درجہ عبور کیا۔ یہ آپ کا انعام ہے:', ne: 'तपाईंले अत्यन्त धैर्य र शान्तिसँग हरेक तह पार गर्नुभयो। यो तपाईंको पुरस्कार हो:' })}
          </p>
          <div style="display:flex;justify-content:center;gap:14px;margin-bottom:24px;">
            <div style="background:#fef3c7;border:1.5px solid #f59e0b;border-radius:16px;padding:12px 20px;flex:1;">
              <div style="font-size:1.8rem;">💎</div>
              <strong style="color:#b45309;font-size:1.1rem;display:block;margin-top:4px;">+50 XP</strong>
              <small style="color:#78350f;font-weight:700;">${mpk({ en: 'Joy Points', as: 'আনন্দ পইণ্ট', bn: 'আনন্দ পয়েন্ট', hi: 'आनंद पॉइंट', pa: 'ਖੁਸ਼ੀ ਪੁਆਇੰਟ', ur: 'خوشی پوائنٹ', ne: 'खुसी पोइन्ट' })}</small>
            </div>
            <div style="background:#dcfce7;border:1.5px solid #22c55e;border-radius:16px;padding:12px 20px;flex:1;">
              <div style="font-size:1.8rem;">🌺</div>
              <strong style="color:#15803d;font-size:1.1rem;display:block;margin-top:4px;">5 / 5</strong>
              <small style="color:#14532d;font-weight:700;">${mpk({ en: 'Peace Blossoms', as: 'শান্তি ফুল', bn: 'শান্তি ফুল', hi: 'शांति फूल', pa: 'ਸ਼ਾਂਤੀ ਫੁੱਲ', ur: 'سکون پھول', ne: 'शान्ति फूल' })}</small>
            </div>
          </div>
          <button class="primary-button" data-action="close-modal" style="background:#16a34a;border-color:#16a34a;border-radius:14px;padding:14px;font-size:1.05rem;font-weight:800;width:100%;cursor:pointer;box-shadow:0 4px 14px rgba(22,163,74,0.3);">
            ${mpk({ en: 'Continue Journey ➔', as: 'যাত্ৰা অব্যাহত ৰাখক ➔', bn: 'যাত্রা অব্যাহত রাখুন ➔', hi: 'यात्रा जारी रखें ➔', pa: 'ਯਾਤਰਾ ਜਾਰੀ ਰੱਖੋ ➔', ur: 'سفر جاری رکھیں ➔', ne: 'यात्रा जारी राख्नुहोस् ➔' })}
          </button>
        </div>
      </div>
    `;
  }
  if(state.modal==='locked-level-modal'){
    const d=state.lockedModalData||{};
    const active=d.activeGame||GAMES[0];
    const activeTitle=gameTitle(active,mlang);
    const targetTitle=d.targetTitle||mpk({ en: 'this stage', as: 'এই স্তৰ', bn: 'এই স্তর', hi: 'यह स्तर', pa: 'ਇਹ ਪੱਧਰ', ur: 'یہ درجہ', ne: 'यो तह' });
    const prevTitle=d.prevTitle||mpk({ en: 'the previous level', as: 'পূৰ্বৱৰ্তী খেল', bn: 'পূর্ববর্তী খেলা', hi: 'पिछला स्तर', pa: 'ਪਿਛਲਾ ਪੱਧਰ', ur: 'پچھلا درجہ', ne: 'अघिल्लो तह' });

    return `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal locked-level-modal animate-scale" role="dialog" aria-modal="true" aria-labelledby="locked-modal-title" data-modal-panel style="max-width:440px;text-align:center;padding:28px 22px;border-radius:24px;border:2px solid #cbd5e1;background:#ffffff;box-shadow:0 12px 36px rgba(0,0,0,0.15);">
          <div style="width:72px;height:72px;border-radius:50%;background:#fef3c7;border:2px solid #f59e0b;display:flex;align-items:center;justify-content:center;font-size:36px;margin:0 auto 16px auto;">
            🔒
          </div>
          <p style="color:#b45309;font-weight:800;font-size:0.82rem;text-transform:uppercase;letter-spacing:0.06em;margin:0 0 6px 0;">
            ${mpk({ en: 'Journey Path Progression', as: 'স্মৃতি যাত্ৰা স্তৰ', bn: 'স্মৃতি যাত্রা স্তর', hi: 'स्मृति यात्रा स्तर', pa: 'ਯਾਦ ਯਾਤਰਾ ਪੱਧਰ', ur: 'یاد سفر درجہ', ne: 'स्मृति यात्रा तह' })}
          </p>
          <h2 id="locked-modal-title" style="margin:0 0 10px 0;font-size:1.45rem;font-weight:900;color:#083727;">
            ${mpk({ en: 'Stage Locked', as: 'স্তৰ বন্ধ আছে', bn: 'স্তর বন্ধ আছে', hi: 'स्तर बंद है', pa: 'ਪੱਧਰ ਬੰਦ ਹੈ', ur: 'درجہ بند ہے', ne: 'तह बन्द छ' })}
          </h2>
          <p style="color:#475569;font-size:0.92rem;line-height:1.5;margin:0 0 20px 0;">
            ${mpk({ en: `To unlock <strong>"${escapeHTML(targetTitle)}"</strong>, please complete <strong>"${escapeHTML(prevTitle)}"</strong> first. Step-by-step progression keeps your focus calm and rewarding.`, as: `<strong>"${escapeHTML(targetTitle)}"</strong> খেলিবলৈ অনুগ্ৰহ কৰি প্ৰথমে <strong>"${escapeHTML(prevTitle)}"</strong> সম্পূৰ্ণ কৰক। শান্তভাৱে আগবাঢ়ক।`, bn: `<strong>"${escapeHTML(targetTitle)}"</strong> খেলতে অনুগ্রহ করে প্রথমে <strong>"${escapeHTML(prevTitle)}"</strong> সম্পূর্ণ করুন। শান্তভাবে এগোন।`, hi: `<strong>"${escapeHTML(targetTitle)}"</strong> खेलने के लिए कृपया पहले <strong>"${escapeHTML(prevTitle)}"</strong> पूरा करें। शांति से आगे बढ़ें।`, pa: `<strong>"${escapeHTML(targetTitle)}"</strong> ਖੇਡਣ ਲਈ ਕਿਰਪਾ ਕਰਕੇ ਪਹਿਲਾਂ <strong>"${escapeHTML(prevTitle)}"</strong> ਪੂਰਾ ਕਰੋ। ਸ਼ਾਂਤੀ ਨਾਲ ਅੱਗੇ ਵਧੋ।`, ur: `<strong>"${escapeHTML(targetTitle)}"</strong> کھیلنے کے لیے براہ کرم پہلے <strong>"${escapeHTML(prevTitle)}"</strong> مکمل کریں۔ سکون سے آگے بڑھیں۔`, ne: `<strong>"${escapeHTML(targetTitle)}"</strong> खेल्न कृपया पहिले <strong>"${escapeHTML(prevTitle)}"</strong> पूरा गर्नुहोस्। शान्तिसँग अघि बढ्नुहोस्।` })}
          </p>
          <div style="background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:16px;padding:14px;margin-bottom:20px;text-align:left;display:flex;align-items:center;gap:12px;">
            <span style="font-size:30px;">${active.icon}</span>
            <div style="flex:1;">
              <div style="font-size:0.75rem;font-weight:800;color:#059669;text-transform:uppercase;">${mpk({ en: 'Current Active Stage', as: 'বৰ্তমান উপলব্ধ খেল', bn: 'বর্তমান উপলব্ধ খেলা', hi: 'वर्तमान उपलब्ध स्तर', pa: 'ਮੌਜੂਦਾ ਉਪਲਬਧ ਪੱਧਰ', ur: 'موجودہ دستیاب درجہ', ne: 'हाल उपलब्ध तह' })}</div>
              <strong style="color:#083727;font-size:1rem;">${escapeHTML(activeTitle)}</strong>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <button class="primary-button" data-game="${active.id}" style="width:100%;padding:14px;border-radius:14px;font-weight:800;font-size:1rem;background:#16a34a;border:none;color:#ffffff;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 4px 12px rgba(22,163,74,0.25);">
              <span>▶</span> ${mpk({ en: `Play "${activeTitle}"`, as: `"${activeTitle}" খেলক`, bn: `"${activeTitle}" খেলুন`, hi: `"${activeTitle}" खेलें`, pa: `"${activeTitle}" ਖੇਡੋ`, ur: `"${activeTitle}" کھیلیں`, ne: `"${activeTitle}" खेल्नुहोस्` })}
            </button>
            <button class="secondary-button" data-action="close-modal" style="width:100%;padding:12px;border-radius:14px;font-weight:700;font-size:0.92rem;background:#f1f5f9;border:1.5px solid #cbd5e1;color:#475569;cursor:pointer;">
              ${mpk({ en: 'Got It', as: 'বুজি পালোঁ', bn: 'বুঝেছি', hi: 'समझ गया', pa: 'ਸਮਝ ਗਿਆ', ur: 'سمجھ گیا', ne: 'बुझें' })}
            </button>
          </div>
        </div>
      </div>
    `;
  }
  if(state.modal==='reminders'){
    const patientId=state.profile?.id||state.selectedPatientId||'elder_001';
    const tasks=state.careRecords?.tasks?.filter(task=>task.patientId===patientId)||[];
    return `<div class="modal-backdrop" data-action="close-modal"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="reminders-title" data-modal-panel><h2 id="reminders-title">${mpk({ en: 'Today’s gentle reminders', as: 'আজিৰ মৃদু সোঁৱৰণি', bn: 'আজকের মৃদু স্মরণ', hi: 'आज की मृदु याद', pa: 'ਅੱਜ ਦੀ ਕੋਮਲ ਯਾਦ', ur: 'آج کی نرم یاد', ne: 'आजको कोमल सम्झना' })}</h2><p class="modal-intro">${mpk({ en: 'Choose an item when it is complete. You can always come back to it later.', as: 'সম্পূৰ্ণ হ’লে বাছক। পিছত পুনৰ আহিব পাৰে।', bn: 'সম্পূর্ণ হলে বেছে নিন। পরে আবার আসতে পারেন।', hi: 'पूरा होने पर चुनें। बाद में वापस आ सकते हैं।', pa: 'ਪੂਰਾ ਹੋਣ ਤੇ ਚੁਣੋ। ਬਾਅਦ ਵਿੱਚ ਵਾਪਸ ਆ ਸਕਦੇ ਹੋ।', ur: 'مکمل ہونے پر منتخب کریں۔ بعد میں واپس آ سکتے ہیں۔', ne: 'पूरा भएपछि छान्नुहोस्। पछि फेरि आउन सक्नुहुन्छ।' })}</p><div class="care-list" style="margin-top:18px">${tasks.length?tasks.map(task=>`<button class="patient-routine__item ${task.status==='done'?'is-done':''}" data-action="toggle-task" data-task-id="${escapeHTML(task.id)}" aria-pressed="${task.status==='done'}"><span class="patient-routine__mark">${task.status==='done'?'✓':''}</span><span><strong>${escapeHTML(task.title)}</strong><small>${escapeHTML(task.detail)}</small></span><time>${escapeHTML(task.due||mpk({ en: 'Any time', as: 'যিকোনো সময়', bn: 'যেকোনো সময়', hi: 'कभी भी', pa: 'ਕਦੇ ਵੀ', ur: 'کبھی بھی', ne: 'जुनसुकै बेला' }))}</time></button>`).join(''):`<p class="care-empty">${mpk({ en: 'No reminders are set for today.', as: 'আজিৰ বাবে কোনো সোঁৱৰণি নাই।', bn: 'আজকের জন্য কোনো স্মরণ নেই।', hi: 'आज के लिए कोई याद नहीं।', pa: 'ਅੱਜ ਲਈ ਕੋਈ ਯਾਦ ਨਹੀਂ।', ur: 'آج کے لیے کوئی یاد نہیں۔', ne: 'आजका लागि कुनै सम्झना छैन।' })}</p>`}</div><button class="secondary-button" data-action="close-modal" style="margin-top:18px">${mpk({ en: 'Close', as: 'বন্ধ কৰক', bn: 'বন্ধ করুন', hi: 'बंद करें', pa: 'ਬੰਦ ਕਰੋ', ur: 'بند کریں', ne: 'बन्द गर्नुहोस्' })}</button></div></div>`;
  }
  if(state.modal==='memory-details'){
    const lang=normLang(state.preferences?.language||'en');
    const rawMemory=(state.careRecords?.memories||[]).find(item=>item.id===state.selectedMemoryId)||(String(state.selectedMemoryId||'').startsWith('mem_')?{id:state.selectedMemoryId}:null);
    if(!rawMemory)return '';
    const memory=localizeMemory(rawMemory, lang);
    return `<div class="modal-backdrop" data-action="close-modal"><article class="modal memory-detail-modal" role="dialog" aria-modal="true" aria-labelledby="memory-detail-title" data-modal-panel><img src="${escapeHTML(memory.image)}" alt="${escapeHTML(memory.title)}"><div class="memory-detail-modal__body"><p>${escapeHTML(memory.category||mpk({ en: 'Memory', as: 'স্মৃতি', bn: 'স্মৃতি', hi: 'याद', pa: 'ਯਾਦ', ur: 'یاد', ne: 'सम्झना' }))}</p><h2 id="memory-detail-title">${escapeHTML(memory.title)}</h2><dl>${memory.person?`<div><dt>${mpk({ en: 'With', as: 'সৈতে', bn: 'সাথে', hi: 'साथ', pa: 'ਨਾਲ', ur: 'ساتھ', ne: 'सँग' })}</dt><dd>${escapeHTML(memory.person)}${memory.relationship?` · ${escapeHTML(memory.relationship)}`:''}</dd></div>`:''}${memory.place?`<div><dt>${mpk({ en: 'Place', as: 'ঠাই', bn: 'জায়গা', hi: 'जगह', pa: 'ਥਾਂ', ur: 'جگہ', ne: 'ठाउँ' })}</dt><dd>${escapeHTML(memory.place)}</dd></div>`:''}${memory.period?`<div><dt>${mpk({ en: 'When', as: 'কেতিয়া', bn: 'কখন', hi: 'कब', pa: 'ਕਦੋਂ', ur: 'کب', ne: 'कहिले' })}</dt><dd>${escapeHTML(memory.period)}</dd></div>`:''}</dl><p class="memory-detail-modal__story">${escapeHTML(memory.story||mpk({ en: 'A familiar moment to return to.', as: 'ঘূৰি চাবলৈ চিনাকি মুহূৰ্ত।', bn: 'ফিরে দেখার চেনা মুহূর্ত।', hi: 'लौटकर देखने का जाना-पहचाना पल।', pa: 'ਮੁੜ ਦੇਖਣ ਦਾ ਜਾਣਿਆ ਪਲ।', ur: 'لوٹ کر دیکھنے کا جانا پہچانا لمحہ۔', ne: 'फर्केर हेर्ने चिनेको क्षण।' }))}</p><div class="button-row"><button class="secondary-button" data-action="speak-msg" data-text="${escapeHTML(`${memory.title}. ${memory.story||''}`)}">${mpk({ en: 'Listen', as: 'শুনক', bn: 'শুনুন', hi: 'सुनें', pa: 'ਸੁਣੋ', ur: 'سنیں', ne: 'सुन्नुहोस्' })}</button><button class="primary-button" data-action="close-modal">${mpk({ en: 'Done', as: 'হ’ল', bn: 'হয়েছে', hi: 'हो गया', pa: 'ਹੋ ਗਿਆ', ur: 'ہو گیا', ne: 'भयो' })}</button></div></div></article></div>`;
  }
  if(state.modal==='memory-form'){
    const patient=patientFor(state.careRecords,state.selectedPatientId)||state.careRecords?.patients?.[0];
    return `<div class="modal-backdrop" data-action="close-modal"><form class="modal care-form-modal" data-form="memory-form" role="dialog" aria-modal="true" aria-labelledby="memory-form-title" data-modal-panel><div class="modal-heading"><div><h2 id="memory-form-title">${mpk({ en: 'Add a meaningful memory', as: 'অৰ্থপূৰ্ণ স্মৃতি যোগ কৰক', bn: 'অর্থপূর্ণ স্মৃতি যোগ করুন', hi: 'सार्थक याद जोड़ें', pa: 'ਸਾਰਥਕ ਯਾਦ ਸ਼ਾਮਲ ਕਰੋ', ur: 'بامعنی یاد شامل کریں', ne: 'सार्थक सम्झना थप्नुहोस्' })}</h2><p>${mpk({ en: `This will appear in ${escapeHTML(patient?.preferredName||patient?.name||'the patient')}’s memory library after you save it.`, as: `সংৰক্ষণৰ পিছত ${escapeHTML(patient?.preferredName||patient?.name||'ৰোগী')}ৰ স্মৃতি ভঁৰালত দেখা যাব।`, bn: `সংরক্ষণের পর ${escapeHTML(patient?.preferredName||patient?.name||'রোগী')}র স্মৃতি ভাণ্ডারে দেখা যাবে।`, hi: `सहेजने के बाद ${escapeHTML(patient?.preferredName||patient?.name||'रोगी')} की स्मृति लाइब्रेरी में दिखेगा।`, pa: `ਸੰਭਾਲਣ ਤੋਂ ਬਾਅਦ ${escapeHTML(patient?.preferredName||patient?.name||'ਮਰੀਜ਼')} ਦੀ ਯਾਦ ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚ ਦਿਖੇਗਾ।`, ur: `محفوظ کرنے کے بعد ${escapeHTML(patient?.preferredName||patient?.name||'مریض')} کی یاد لائبریری میں نظر آئے گا۔`, ne: `सुरक्षित गरेपछि ${escapeHTML(patient?.preferredName||patient?.name||'बिरामी')}को स्मृति पुस्तकालयमा देखिनेछ।` })}</p></div><button type="button" class="icon-button" data-action="close-modal" aria-label="${mpk({ en: 'Close', as: 'বন্ধ কৰক', bn: 'বন্ধ করুন', hi: 'बंद करें', pa: 'ਬੰਦ ਕਰੋ', ur: 'بند کریں', ne: 'बन्द गर्नुहोस्' })}">×</button></div><label>${mpk({ en: 'Memory title', as: 'স্মৃতিৰ শিৰোনাম', bn: 'স্মৃতির শিরোনাম', hi: 'याद का शीर्षक', pa: 'ਯਾਦ ਦਾ ਸਿਰਲੇਖ', ur: 'یاد کا عنوان', ne: 'सम्झनाको शीर्षक' })}<input name="title" required maxlength="80" placeholder="${mpk({ en: 'e.g. Bihu at our old home', as: 'যেনে: পুৰণি ঘৰত বিহু', bn: 'যেমন: পুরনো বাড়িতে বিহু', hi: 'जैसे: पुराने घर में बिहू', pa: 'ਜਿਵੇਂ: ਪੁਰਾਣੇ ਘਰ ਵਿੱਚ ਬਿਹੂ', ur: 'مثلاً: پرانے گھر میں بیہو', ne: 'जस्तै: पुरानो घरमा बिहु' })}"></label><div class="form-two"><label>${mpk({ en: 'Person or people', as: 'ব্যক্তি', bn: 'ব্যক্তি', hi: 'व्यक्ति', pa: 'ਵਿਅਕਤੀ', ur: 'شخص', ne: 'व्यक्ति' })}<input name="person" maxlength="80" placeholder="${mpk({ en: 'e.g. Ananya and Pranab', as: 'যেনে: অনন্যা আৰু প্ৰণৱ', bn: 'যেমন: অনন্যা ও প্রণব', hi: 'जैसे: अनन्या और प्रणव', pa: 'ਜਿਵੇਂ: ਅਨੰਨਿਆ ਅਤੇ ਪ੍ਰਣਵ', ur: 'مثلاً: اننیا اور پرنب', ne: 'जस्तै: अनन्या र प्रणव' })}"></label><label>${mpk({ en: 'Relationship', as: 'সম্পৰ্ক', bn: 'সম্পর্ক', hi: 'संबंध', pa: 'ਰਿਸ਼ਤਾ', ur: 'رشتہ', ne: 'सम्बन्ध' })}<input name="relationship" maxlength="60" placeholder="${mpk({ en: 'e.g. Grandchildren', as: 'যেনে: নাতি-নাতিনী', bn: 'যেমন: নাতি-নাতনি', hi: 'जैसे: पोते-पोती', pa: 'ਜਿਵੇਂ: ਪੋਤੇ-ਪੋਤੀਆਂ', ur: 'مثلاً: پوتے پوتیاں', ne: 'जस्तै: नातिनातिना' })}"></label></div><div class="form-two"><label>${mpk({ en: 'Place', as: 'ঠাই', bn: 'জায়গা', hi: 'जगह', pa: 'ਥਾਂ', ur: 'جگہ', ne: 'ठाउँ' })}<input name="place" maxlength="80" placeholder="${mpk({ en: 'e.g. Tezpur home', as: 'যেনে: তেজপুৰৰ ঘৰ', bn: 'যেমন: তেজপুরের বাড়ি', hi: 'जैसे: तेज़पुर का घर', pa: 'ਜਿਵੇਂ: ਤੇਜ਼ਪੁਰ ਦਾ ਘਰ', ur: 'مثلاً: تیزپور کا گھر', ne: 'जस्तै: तेजपुरको घर' })}"></label><label>${mpk({ en: 'When', as: 'কেতিয়া', bn: 'কখন', hi: 'कब', pa: 'ਕਦੋਂ', ur: 'کب', ne: 'कहिले' })}<input name="period" maxlength="60" placeholder="${mpk({ en: 'e.g. Around 1985', as: 'যেনে: ১৯৮৫ মানত', bn: 'যেমন: ১৯৮৫ সালের দিকে', hi: 'जैसे: 1985 के आसपास', pa: 'ਜਿਵੇਂ: 1985 ਦੇ ਆਸ-ਪਾਸ', ur: 'مثلاً: 1985 کے آس پاس', ne: 'जस्तै: १९८५ तिर' })}"></label></div><label>${mpk({ en: 'Short story', as: 'চুটি গল্প', bn: 'ছোট গল্প', hi: 'छोटी कहानी', pa: 'ਛੋਟੀ ਕਹਾਣੀ', ur: 'مختصر کہانی', ne: 'छोटो कथा' })}<textarea name="story" rows="4" maxlength="500" placeholder="${mpk({ en: 'What makes this moment familiar or special?', as: 'এই মুহূৰ্তক চিনাকি বা বিশেষ কৰা কি?', bn: 'এই মুহূর্তকে চেনা বা বিশেষ করে কী?', hi: 'इस पल को जाना-पहचाना या खास क्या बनाता है?', pa: 'ਇਸ ਪਲ ਨੂੰ ਜਾਣਿਆ ਜਾਂ ਖਾਸ ਕੀ ਬਣਾਉਂਦਾ ਹੈ?', ur: 'اس لمحے کو جانا پہچانا یا خاص کیا بناتا ہے؟', ne: 'यो क्षणलाई चिनेजानेको वा विशेष के बनाउँछ?' })}"></textarea></label><div class="form-two"><label>${mpk({ en: 'Category', as: 'শ্ৰেণী', bn: 'বিভাগ', hi: 'श्रेणी', pa: 'ਸ਼੍ਰੇਣੀ', ur: 'زمرہ', ne: 'श्रेणी' })}<input name="category" maxlength="50" value="${mpk({ en: 'Family memories', as: 'পাৰিবাৰিক স্মৃতি', bn: 'পারিবারিক স্মৃতি', hi: 'पारिवारिक यादें', pa: 'ਪਰਿਵਾਰਕ ਯਾਦਾਂ', ur: 'خاندانی یادیں', ne: 'पारिवारिक सम्झना' })}"></label><label>${mpk({ en: 'Picture', as: 'ছবি', bn: 'ছবি', hi: 'तस्वीर', pa: 'ਤਸਵੀਰ', ur: 'تصویر', ne: 'तस्बिर' })}<select name="image"><option value="assets/shitolpati.jpg">${mpk({ en: 'Verandah Shitolpati', as: 'চোতালৰ শীতলপাটী', bn: 'বারান্দার শীতলপাটি', hi: 'बरामदे की शीतलपाटी', pa: 'ਵਰਾਂਡੇ ਦੀ ਸ਼ੀਤਲਪਾਟੀ', ur: 'برآمدے کی شیتل پاٹی', ne: 'बरन्डाको शितलपाटी' })}</option><option value="assets/tea-cup.jpg">${mpk({ en: 'Morning Tea Cup', as: 'পুৱাৰ চাহ কাপ', bn: 'সকালের চা', hi: 'सुबह की चाय', pa: 'ਸਵੇਰ ਦੀ ਚਾਹ', ur: 'صبح کی چائے', ne: 'बिहानको चिया' })}</option><option value="assets/japi.jpg">${mpk({ en: 'Decorated Japi', as: 'সজোৱা জাপি', bn: 'সাজানো জাপি', hi: 'सजी हुई जापी', pa: 'ਸਜੀ ਹੋਈ ਜਾਪੀ', ur: 'سجی ہوئی جاپی', ne: 'सिँगारिएको जापी' })}</option><option value="assets/xorai.jpg">${mpk({ en: 'Brass Xorai', as: 'পিতলৰ শৰাই', bn: 'পেতলের শরাই', hi: 'पीतल की शराई', pa: 'ਪਿੱਤਲ ਦੀ ਸ਼ਰਾਈ', ur: 'پیتل کی شرائی', ne: 'पित्तलको शराइ' })}</option><option value="assets/gamosa.jpg">${mpk({ en: 'Handwoven Gamosa', as: 'হাতত বোৱা গামোচা', bn: 'হাতে বোনা গামছা', hi: 'हाथ से बुना गमोसा', pa: 'ਹੱਥ ਨਾਲ ਬੁਣਿਆ ਗਮੋਸਾ', ur: 'ہاتھ سے بُنا گموسا', ne: 'हातले बुनेको गमोसा' })}</option><option value="assets/dhol.jpg">${mpk({ en: 'Bihu Dhol & Orchids', as: 'বিহু ঢোল আৰু কপৌ ফুল', bn: 'বিহু ঢোল ও কপৌ ফুল', hi: 'बिहू ढोल और फूल', pa: 'ਬਿਹੂ ਢੋਲ ਅਤੇ ਫੁੱਲ', ur: 'بیہو ڈھول اور پھول', ne: 'बिहु ढोल र फूल' })}</option><option value="assets/flute.jpg">${mpk({ en: 'Bamboo Flute & Lotus', as: 'বাঁহী আৰু পদুম', bn: 'বাঁশি ও পদ্ম', hi: 'बाँसुरी और कमल', pa: 'ਬੰਸਰੀ ਅਤੇ ਕਮਲ', ur: 'بانسری اور کنول', ne: 'बाँसुरी र कमल' })}</option><option value="assets/shankha.jpg">${mpk({ en: 'Dawn Shankha & Diya', as: 'পুৱাৰ শংখ আৰু চাকি', bn: 'ভোরের শঙ্খ ও প্রদীপ', hi: 'भोर का शंख और दीया', pa: 'ਸਵੇਰ ਦਾ ਸ਼ੰਖ ਅਤੇ ਦੀਵਾ', ur: 'صبح کا شنکھ اور دیا', ne: 'बिहानको शङ्ख र दियो' })}</option><option value="assets/khuang.jpg">${mpk({ en: 'Hillside Folk Drum', as: 'পাহাৰীয়া ঢোল', bn: 'পাহাড়ি ঢোল', hi: 'पहाड़ी लोक ढोल', pa: 'ਪਹਾੜੀ ਲੋਕ ਢੋਲ', ur: 'پہاڑی لوک ڈھول', ne: 'पहाडी लोक ढोल' })}</option><option value="assets/knup.jpg">${mpk({ en: 'Woven Bamboo Knup', as: 'বাঁহৰ ক্নুপ', bn: 'বাঁশের ক্নুপ', hi: 'बाँस की क्नुप', pa: 'ਬਾਂਸ ਦੀ ਕਨੁਪ', ur: 'بانس کی کنپ', ne: 'बाँसको क्नुप' })}</option></select></label></div><button class="primary-button" type="submit">${mpk({ en: 'Preview & save memory', as: 'চাওক আৰু স্মৃতি ৰাখক', bn: 'দেখুন ও স্মৃতি রাখুন', hi: 'देखें और याद सहेजें', pa: 'ਦੇਖੋ ਅਤੇ ਯਾਦ ਸੰਭਾਲੋ', ur: 'دیکھیں اور یاد محفوظ کریں', ne: 'हेर्नुहोस् र सम्झना सुरक्षित गर्नुहोस्' })}</button></form></div>`;
  }
  if(state.modal==='task-form'){
    const patient=patientFor(state.careRecords,state.selectedPatientId)||state.careRecords?.patients?.[0];
    return `<div class="modal-backdrop" data-action="close-modal"><form class="modal care-form-modal" data-form="task-form" role="dialog" aria-modal="true" aria-labelledby="task-form-title" data-modal-panel><div class="modal-heading"><div><h2 id="task-form-title">${mpk({ en: 'Add a routine item', as: 'নিয়ম যোগ কৰক', bn: 'রুটিন যোগ করুন', hi: 'दिनचर्या जोड़ें', pa: 'ਰੁਟੀਨ ਸ਼ਾਮਲ ਕਰੋ', ur: 'معمول شامل کریں', ne: 'दिनचर्या थप्नुहोस्' })}</h2><p>${mpk({ en: `It will be shown gently in ${escapeHTML(patient?.preferredName||patient?.name||'the patient')}’s app.`, as: `${escapeHTML(patient?.preferredName||patient?.name||'ৰোগী')}ৰ এপত মৃদুভাৱে দেখা যাব।`, bn: `${escapeHTML(patient?.preferredName||patient?.name||'রোগী')}র অ্যাপে মৃদুভাবে দেখা যাবে।`, hi: `${escapeHTML(patient?.preferredName||patient?.name||'रोगी')} के ऐप में मृदुता से दिखेगा।`, pa: `${escapeHTML(patient?.preferredName||patient?.name||'ਮਰੀਜ਼')} ਦੀ ਐਪ ਵਿੱਚ ਨਰਮੀ ਨਾਲ ਦਿਖੇਗਾ।`, ur: `${escapeHTML(patient?.preferredName||patient?.name||'مریض')} کی ایپ میں نرمی سے نظر آئے گا۔`, ne: `${escapeHTML(patient?.preferredName||patient?.name||'बिरामी')}को एपमा बिस्तारै देखिनेछ।` })}</p></div><button type="button" class="icon-button" data-action="close-modal" aria-label="${mpk({ en: 'Close', as: 'বন্ধ কৰক', bn: 'বন্ধ করুন', hi: 'बंद करें', pa: 'ਬੰਦ ਕਰੋ', ur: 'بند کریں', ne: 'बन्द गर्नुहोस्' })}">×</button></div><label>${mpk({ en: 'What is the activity?', as: 'কামটো কি?', bn: 'কাজটি কী?', hi: 'गतिविधि क्या है?', pa: 'ਗਤੀਵਿਧੀ ਕੀ ਹੈ?', ur: 'سرگرمی کیا ہے؟', ne: 'क्रियाकलाप के हो?' })}<input name="title" required maxlength="80" placeholder="${mpk({ en: 'e.g. Afternoon tea', as: 'যেনে: আবেলিৰ চাহ', bn: 'যেমন: বিকেলের চা', hi: 'जैसे: दोपहर की चाय', pa: 'ਜਿਵੇਂ: ਦੁਪਹਿਰ ਦੀ ਚਾਹ', ur: 'مثلاً: سہ پہر کی چائے', ne: 'जस्तै: दिउँसोको चिया' })}"></label><label>${mpk({ en: 'Helpful wording', as: 'সহায়ক ভাষা', bn: 'সহায়ক ভাষা', hi: 'सहायक शब्द', pa: 'ਸਹਾਇਕ ਸ਼ਬਦ', ur: 'مددگار الفاظ', ne: 'सहयोगी शब्द' })}<textarea name="detail" rows="3" maxlength="240" placeholder="${mpk({ en: 'Keep this short, clear, and encouraging.', as: 'চুটি, স্পষ্ট আৰু উৎসাহজনককৈ ৰাখক।', bn: 'ছোট, স্পষ্ট ও উৎসাহব্যঞ্জক রাখুন।', hi: 'इसे छोटा, स्पष्ट और प्रोत्साहित करने वाला रखें।', pa: 'ਇਸਨੂੰ ਛੋਟਾ, ਸਪੱਸ਼ਟ ਅਤੇ ਹੌਸਲਾ ਦੇਣ ਵਾਲਾ ਰੱਖੋ।', ur: 'اسے مختصر، واضح اور حوصلہ افزا رکھیں۔', ne: 'यसलाई छोटो, स्पष्ट र हौसला दिने राख्नुहोस्।' })}"></textarea></label><div class="form-two"><label>${mpk({ en: 'Time', as: 'সময়', bn: 'সময়', hi: 'समय', pa: 'ਸਮਾਂ', ur: 'وقت', ne: 'समय' })}<input name="due" type="time"></label><label>${mpk({ en: 'Repeat', as: 'পুনৰাবৃত্তি', bn: 'পুনরাবৃত্তি', hi: 'दोहराव', pa: 'ਦੁਹਰਾਓ', ur: 'تکرار', ne: 'दोहोरिने' })}<select name="repeat"><option value="daily">${mpk({ en: 'Every day', as: 'প্ৰতিদিন', bn: 'প্রতিদিন', hi: 'हर दिन', pa: 'ਹਰ ਦਿਨ', ur: 'ہر دن', ne: 'हरेक दिन' })}</option><option value="weekly">${mpk({ en: 'Every week', as: 'প্ৰতি সপ্তাহ', bn: 'প্রতি সপ্তাহ', hi: 'हर सप्ताह', pa: 'ਹਰ ਹਫ਼ਤੇ', ur: 'ہر ہفتے', ne: 'हरेक हप्ता' })}</option><option value="once">${mpk({ en: 'Once', as: 'এবাৰ', bn: 'একবার', hi: 'एक बार', pa: 'ਇੱਕ ਵਾਰ', ur: 'ایک بار', ne: 'एक पटक' })}</option></select></label></div><button class="primary-button" type="submit">${mpk({ en: 'Save routine item', as: 'নিয়ম সাঁচক', bn: 'রুটিন সংরক্ষণ', hi: 'दिनचर्या सहेजें', pa: 'ਰੁਟੀਨ ਸੰਭਾਲੋ', ur: 'معمول محفوظ کریں', ne: 'दिनचर्या सुरक्षित गर्नुहोस्' })}</button></form></div>`;
  }
  if(state.modal==='patient-form')return `<div class="modal-backdrop" data-action="close-modal"><form class="modal care-form-modal" data-form="patient-form" role="dialog" aria-modal="true" aria-labelledby="patient-form-title" data-modal-panel><div class="modal-heading"><div><h2 id="patient-form-title">${mpk({ en: 'Add a patient', as: 'ৰোগী যোগ কৰক', bn: 'রোগী যোগ করুন', hi: 'रोगी जोड़ें', pa: 'ਮਰੀਜ਼ ਸ਼ਾਮਲ ਕਰੋ', ur: 'مریض شامل کریں', ne: 'बिरामी थप्नुहोस्' })}</h2><p>${mpk({ en: 'Start with the information needed to set up a safe, simple support space. You can add details later.', as: 'নিৰাপদ সৰল সহায় স্থানৰ বাবে প্ৰয়োজনীয় তথ্যৰে আৰম্ভ কৰক। পিছত বিৱৰণ যোগ কৰিব পাৰে।', bn: 'নিরাপদ সরল সহায়তার জন্য প্রয়োজনীয় তথ্য দিয়ে শুরু করুন। পরে বিবরণ যোগ করতে পারেন।', hi: 'सुरक्षित सरल सहायता स्थान के लिए आवश्यक जानकारी से शुरू करें। बाद में विवरण जोड़ सकते हैं।', pa: 'ਸੁਰੱਖਿਅਤ ਸਰਲ ਸਹਾਇਤਾ ਥਾਂ ਲਈ ਲੋੜੀਂਦੀ ਜਾਣਕਾਰੀ ਨਾਲ ਸ਼ੁਰੂ ਕਰੋ। ਬਾਅਦ ਵਿੱਚ ਵੇਰਵੇ ਸ਼ਾਮਲ ਕਰ ਸਕਦੇ ਹੋ।', ur: 'محفوظ سادہ امدادی جگہ کے لیے ضروری معلومات سے شروع کریں۔ بعد میں تفصیل شامل کر سکتے ہیں۔', ne: 'सुरक्षित सरल सहयोग ठाउँका लागि आवश्यक जानकारीबाट सुरु गर्नुहोस्। पछि विवरण थप्न सक्नुहुन्छ।' })}</p></div><button type="button" class="icon-button" data-action="close-modal" aria-label="${mpk({ en: 'Close', as: 'বন্ধ কৰক', bn: 'বন্ধ করুন', hi: 'बंद करें', pa: 'ਬੰਦ ਕਰੋ', ur: 'بند کریں', ne: 'बन्द गर्नुहोस्' })}">×</button></div><label>${mpk({ en: 'Full name', as: 'সম্পূৰ্ণ নাম', bn: 'পুরো নাম', hi: 'पूरा नाम', pa: 'ਪੂਰਾ ਨਾਂ', ur: 'پورا نام', ne: 'पूरा नाम' })}<input name="name" required maxlength="100" autocomplete="name"></label><div class="form-two"><label>${mpk({ en: 'Preferred name', as: 'মৰমৰ নাম', bn: 'প্রিয় নাম', hi: 'प्यारा नाम', pa: 'ਪਿਆਰਾ ਨਾਂ', ur: 'پیارا نام', ne: 'मायाको नाम' })}<input name="preferredName" maxlength="60" placeholder="${mpk({ en: 'e.g. Grandma', as: 'যেনে: আইতা', bn: 'যেমন: দিদা', hi: 'जैसे: दादी', pa: 'ਜਿਵੇਂ: ਦਾਦੀ', ur: 'مثلاً: دادی', ne: 'जस्तै: हजुरआमा' })}"></label><label>${mpk({ en: 'Language', as: 'ভাষা', bn: 'ভাষা', hi: 'भाषा', pa: 'ਭਾਸ਼ਾ', ur: 'زبان', ne: 'भाषा' })}<select name="language">${LANGUAGES.map(l=>`<option value="${l.code}">${l.native}</option>`).join('')}</select></label></div><div class="form-two"><label>${mpk({ en: 'Caregiver name', as: 'যত্নকৰ্তাৰ নাম', bn: 'সেবাদানকারীর নাম', hi: 'देखभालकर्ता का नाम', pa: 'ਦੇਖਭਾਲਕਰਤਾ ਦਾ ਨਾਂ', ur: 'نگہداشت کار کا نام', ne: 'हेरचाहकर्ताको नाम' })}<input name="caregiverName" maxlength="100" placeholder="${mpk({ en: 'e.g. Pranab Barua', as: 'যেনে: প্ৰণৱ বৰুৱা', bn: 'যেমন: প্রণব বড়ুয়া', hi: 'जैसे: प्रणव बरुआ', pa: 'ਜਿਵੇਂ: ਪ੍ਰਣਵ ਬਰੂਆ', ur: 'مثلاً: پرنب بروا', ne: 'जस्तै: प्रणव बरुवा' })}"></label><label>${mpk({ en: 'Caregiver contact', as: 'যত্নকৰ্তাৰ যোগাযোগ', bn: 'সেবাদানকারীর যোগাযোগ', hi: 'देखभालकर्ता का संपर्क', pa: 'ਦੇਖਭਾਲਕਰਤਾ ਦਾ ਸੰਪਰਕ', ur: 'نگہداشت کار کا رابطہ', ne: 'हेरचाहकर्ताको सम्पर्क' })}<input name="caregiverContact" inputmode="tel" maxlength="30" placeholder="${mpk({ en: 'Optional', as: 'ঐচ্ছিক', bn: 'ঐচ্ছিক', hi: 'वैकल्पिक', pa: 'ਵਿਕਲਪਿਕ', ur: 'اختیاری', ne: 'वैकल्पिक' })}"></label></div><label>${mpk({ en: 'Routine and accessibility notes', as: 'নিয়ম আৰু সুবিধা টোকা', bn: 'রুটিন ও সুবিধার নোট', hi: 'दिनचर्या और सुविधा नोट', pa: 'ਰੁਟੀਨ ਅਤੇ ਸਹੂਲਤ ਨੋਟ', ur: 'معمول اور سہولت نوٹ', ne: 'दिनचर्या र सुविधा टिपोट' })}<textarea name="notes" rows="4" maxlength="500" placeholder="${mpk({ en: 'Familiar routines, communication preferences, accessibility considerations…', as: 'চিনাকি নিয়ম, কথা-বতৰাৰ পছন্দ, সুবিধা…', bn: 'চেনা রুটিন, কথা বলার পছন্দ, সুবিধা…', hi: 'जानी-पहचानी दिनचर्या, बातचीत की पसंद, सुविधा…', pa: 'ਜਾਣੀਆਂ ਰੁਟੀਨਾਂ, ਗੱਲਬਾਤ ਦੀ ਪਸੰਦ, ਸਹੂਲਤ…', ur: 'جانی پہچانی معمولات، بات چیت کی پسند، سہولت…', ne: 'चिनेका दिनचर्या, कुराकानीको रोजाइ, सुविधा…' })}"></textarea></label><p class="form-note">${mpk({ en: 'This creates an offline record on this device. It is not a clinical assessment or diagnosis.', as: 'ই ডিভাইচত অফলাইন ৰেকৰ্ড সৃষ্টি কৰে। এয়া চিকিৎসা মূল্যায়ন নহয়।', bn: 'এটি ডিভাইসে অফলাইন রেকর্ড তৈরি করে। এটি চিকিৎসা মূল্যায়ন নয়।', hi: 'यह डिवाइस पर ऑफ़लाइन रिकॉर्ड बनाता है। यह चिकित्सा मूल्यांकन नहीं है।', pa: 'ਇਹ ਡਿਵਾਈਸ ਉੱਤੇ ਔਫਲਾਈਨ ਰਿਕਾਰਡ ਬਣਾਉਂਦਾ ਹੈ। ਇਹ ਡਾਕਟਰੀ ਮੁਲਾਂਕਣ ਨਹੀਂ ਹੈ।', ur: 'یہ ڈیوائس پر آف لائن ریکارڈ بناتا ہے۔ یہ طبی جائزہ نہیں ہے۔', ne: 'यसले डिभाइसमा अफलाइन रेकर्ड बनाउँछ। यो चिकित्सा मूल्याङ्कन होइन।' })}</p><button class="primary-button" type="submit">${mpk({ en: 'Create patient space', as: 'ৰোগীৰ স্থান সৃষ্টি কৰক', bn: 'রোগীর স্থান তৈরি করুন', hi: 'रोगी का स्थान बनाएँ', pa: 'ਮਰੀਜ਼ ਦੀ ਥਾਂ ਬਣਾਓ', ur: 'مریض کی جگہ بنائیں', ne: 'बिरामीको ठाउँ बनाउनुहोस्' })}</button></form></div>`;
  if(state.modal==='companion'){
    const title=mpk({ en: "Bulbuli Companion", as: "বুলবুলি সংগী", bn: "বুলবুলি সঙ্গী", hi: "बुलबुली साथी", pa: "ਬੁਲਬੁਲੀ ਸਾਥੀ", ur: "بلبل ساتھی", ne: "बुलबुली साथी" });
    const promptChips=[
      {label:mpk({ en: "🌸 Childhood Bihu", as: "🌸 সৰুকালৰ বিহু", bn: "🌸 ছোটবেলার বিহু", hi: "🌸 बचपन का बिहू", pa: "🌸 ਬਚਪਨ ਦਾ ਬਿਹੂ", ur: "🌸 بچپن کا بیہو", ne: "🌸 बाल्यकालको बिहु" }),prompt:mpk({ en: "Tell me about childhood Bihu.", as: "মোক সৰুকালৰ ব’হাগ বিহুৰ কথা কওক।", bn: "ছোটবেলার বোহাগ বিহুর কথা বলুন।", hi: "बचपन के बोहाग बिहू के बारे में बताइए।", pa: "ਬਚਪਨ ਦੇ ਬੋਹਾਗ ਬਿਹੂ ਬਾਰੇ ਦੱਸੋ।", ur: "بچپن کے بوہاگ بیہو کے بارے میں بتائیں۔", ne: "बाल्यकालको बोहाग बिहुबारे भन्नुहोस्।" })},
      {label:mpk({ en: "☕ Morning Red Tea", as: "☕ পুৱাৰ ৰঙা চাহ", bn: "☕ সকালের লাল চা", hi: "☕ सुबह की लाल चाय", pa: "☕ ਸਵੇਰ ਦੀ ਲਾਲ ਚਾਹ", ur: "☕ صبح کی لال چائے", ne: "☕ बिहानको रातो चिया" }),prompt:mpk({ en: "Tell me about fresh morning tea.", as: "পুৱাৰ ৰঙা চাহৰ সুগন্ধিৰ কথা কওক।", bn: "সকালের লাল চায়ের সুবাসের কথা বলুন।", hi: "ताज़ा सुबह की चाय की खुशबू के बारे में बताइए।", pa: "ਤਾਜ਼ਾ ਸਵੇਰ ਦੀ ਚਾਹ ਦੀ ਖੁਸ਼ਬੂ ਬਾਰੇ ਦੱਸੋ।", ur: "تازہ صبح کی چائے کی خوشبو کے بارے میں بتائیں۔", ne: "ताजा बिहानको चियाको बास्नाबारे भन्नुहोस्।" })},
      {label:mpk({ en: "📖 Gentle Story", as: "📖 শান্ত সাধু", bn: "📖 শান্ত গল্প", hi: "📖 मृदु कहानी", pa: "📖 ਕੋਮਲ ਕਹਾਣੀ", ur: "📖 نرم کہانی", ne: "📖 कोमल कथा" }),prompt:mpk({ en: "Tell me a gentle story.", as: "মোক এটি শান্ত সাধু কওক।", bn: "আমাকে একটি শান্ত গল্প বলুন।", hi: "मुझे एक मृदु कहानी सुनाइए।", pa: "ਮੈਨੂੰ ਇੱਕ ਕੋਮਲ ਕਹਾਣੀ ਸੁਣਾਓ।", ur: "مجھے ایک نرم کہانی سنائیں۔", ne: "मलाई एउटा कोमल कथा सुनाउनुहोस्।" })},
      {label:mpk({ en: "🌧️ River Breeze", as: "🌧️ ব্ৰহ্মপুত্ৰৰ বতাহ", bn: "🌧️ ব্রহ্মপুত্রের বাতাস", hi: "🌧️ ब्रह्मपुत्र की हवा", pa: "🌧️ ਬ੍ਰਹਮਪੁੱਤਰ ਦੀ ਹਵਾ", ur: "🌧️ برہم پتر کی ہوا", ne: "🌧️ ब्रह्मपुत्रको हावा" }),prompt:mpk({ en: "How is the river breeze?", as: "ব্ৰহ্মপুত্ৰৰ বতাহৰ কথা পাতো আহক।", bn: "ব্রহ্মপুত্রের বাতাসের কথা বলি চলুন।", hi: "ब्रह्मपुत्र की हवा की बात करें।", pa: "ਬ੍ਰਹਮਪੁੱਤਰ ਦੀ ਹਵਾ ਦੀ ਗੱਲ ਕਰੀਏ।", ur: "برہم پتر کی ہوا کی بات کریں۔", ne: "ब्रह्मपुत्रको हावाको कुरा गरौं।" })}
    ];
    const chat=state.chat||[];
    return `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal companion-dialog-modal animate-scale" role="dialog" aria-modal="true" aria-labelledby="companion-modal-title" data-modal-panel style="max-width:560px;max-height:90vh;display:flex;flex-direction:column;padding:22px;border-radius:24px;border:2px solid #a3d9b2;background:#ffffff;box-shadow:0 12px 36px rgba(8,55,39,0.18);">
          <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1.5px solid #e2e8f0;margin-bottom:14px;">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#ecfdf5,#fef3c7);display:flex;align-items:center;justify-content:center;border:1.5px solid #86efac;overflow:hidden;"><img class="bulbuli-avatar-img" src="assets/bulbuli-icon.svg" alt="" width="36" height="36" aria-hidden="true"></div>
              <div>
                <h3 id="companion-modal-title" style="margin:0;font-size:1.25rem;font-weight:800;color:#083727;">${title}</h3>
                <span style="font-size:0.78rem;color:#166534;font-weight:700;">● ${mpk({ en: 'Calm Listening Friend', as: 'শান্ত শ্ৰৱণ সংগী', bn: 'শান্ত শ্রবণ সঙ্গী', hi: 'शांत श्रवण साथी', pa: 'ਸ਼ਾਂਤ ਸਰਵਣ ਸਾਥੀ', ur: 'پرسکون سماعت ساتھی', ne: 'शान्त श्रवण साथी' })}</span>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <button class="btn btn-secondary" data-action="new-chat" style="padding:6px 12px;border-radius:999px;font-size:0.8rem;font-weight:700;background:#f0fdf4;border:1px solid #86efac;color:#166534;cursor:pointer;">
                ${mpk({ en: '+ New Chat', as: '+ নতুন কথা', bn: '+ নতুন কথা', hi: '+ नई बात', pa: '+ ਨਵੀਂ ਗੱਲ', ur: '+ نئی بات', ne: '+ नयाँ कुरा' })}
              </button>
              <button class="btn-subnav" data-action="close-modal" aria-label="Close" style="padding:6px 12px;font-size:1.1rem;background:none;border:none;cursor:pointer;">✕</button>
            </div>
          </div>
          <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:10px;">
            ${promptChips.map(c=>`
              <button class="btn-prompt-chip" data-action="prompt-chip" data-prompt="${c.prompt}" style="white-space:nowrap;padding:6px 12px;border-radius:999px;border:1px solid #a3d9b2;background:#f0fdf4;color:#083727;font-size:0.82rem;font-weight:700;cursor:pointer;flex-shrink:0;">
                ${c.label}
              </button>
            `).join('')}
          </div>
          <div class="chat-thread" style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:12px;margin-bottom:14px;padding:8px 4px;min-height:200px;max-height:42vh;">
            ${chat.length?chat.map(m=>`
              <div style="display:flex;justify-content:${m.from==='you'?'flex-end':'flex-start'};">
                <div style="padding:12px 16px;border-radius:${m.from==='you'?'18px 18px 4px 18px':'18px 18px 18px 4px'};background:${m.from==='bulbuli'?'#e8f5ed':'#ffffff'};border:1.5px solid ${m.from==='bulbuli'?'#a3d9b2':'#cbd5e1'};max-width:85%;">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;gap:8px;">
                    <strong style="color:${m.from==='bulbuli'?'#083727':'#1e3a8a'};font-size:0.85rem;">${m.from==='bulbuli'?title:mpk({ en: 'You', as: 'আপুনি', bn: 'আপনি', hi: 'आप', pa: 'ਤੁਸੀਂ', ur: 'آپ', ne: 'तपाईं' })}</strong>
                    ${m.time?`<span style="font-size:0.72rem;color:#64748b;">${m.time}</span>`:''}
                  </div>
                  <p style="margin:0;font-size:0.95rem;line-height:1.45;color:#131c26;">${m.text}</p>
                  ${m.from==='bulbuli'?`
                    <div style="margin-top:6px;text-align:right;">
                      <button type="button" data-action="speak-msg" data-text="${m.text.replace(/["“”]/g,'')}" style="background:transparent;border:none;cursor:pointer;color:#0b6b44;font-size:0.78rem;font-weight:700;">
                        🔊 ${mpk({ en: 'Listen', as: 'শুনক', bn: 'শুনুন', hi: 'सुनें', pa: 'ਸੁਣੋ', ur: 'سنیں', ne: 'सुन्नुहोस्' })}
                      </button>
                    </div>
                  `:''}
                </div>
              </div>
            `).join(''):`
              <div style="display:flex;justify-content:flex-start;">
                <div style="padding:14px 18px;border-radius:18px 18px 18px 4px;background:#e8f5ed;border:1.5px solid #a3d9b2;max-width:88%;">
                  <strong style="color:#083727;font-size:0.92rem;">${title}</strong>
                  <p style="margin:6px 0 0;font-size:0.95rem;line-height:1.45;color:#131c26;">
                    ${mpk({ en: `Good day! I am Bulbuli, your gentle listening friend. What pleasant memory or moment would you like to share?`, as: `নমস্কাৰ! মই বুলবুলি, আপোনাৰ শান্ত সংগী। আজি কিহৰ কথা মনত পৰিছে? মোক কওক, মই শুনি আছোঁ।`, bn: `নমস্কার! আমি বুলবুলি, আপনার শান্ত সঙ্গী। আজ কীসের কথা মনে পড়ছে? আমাকে বলুন, আমি শুনছি।`, hi: `नमस्ते! मैं बुलबुली हूँ, आपकी शांत साथी। आज किस बात की याद आ रही है? मुझे बताइए, मैं सुन रही हूँ।`, pa: `ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਬੁਲਬੁਲੀ ਹਾਂ, ਤੁਹਾਡੀ ਸ਼ਾਂਤ ਸਾਥੀ। ਅੱਜ ਕਿਸ ਗੱਲ ਦੀ ਯਾਦ ਆ ਰਹੀ ਹੈ? ਮੈਨੂੰ ਦੱਸੋ, ਮੈਂ ਸੁਣ ਰਹੀ ਹਾਂ।`, ur: `آداب! میں بلبل ہوں، آپ کی پرسکون ساتھی۔ آج کس بات کی یاد آ رہی ہے؟ مجھے بتائیں، میں سن رہی ہوں۔`, ne: `नमस्ते! म बुलबुली हुँ, तपाईंको शान्त साथी। आज के कुरा सम्झना भइरहेको छ? मलाई भन्नुहोस्, म सुनिरहेको छु।` })}
                  </p>
                </div>
              </div>
            `}
          </div>
          <form data-form="chat" style="display:flex;gap:8px;align-items:center;padding-top:8px;border-top:1px solid #e2e8f0;">
            <input name="message" type="text" autocomplete="off" placeholder="${mpk({ en: 'Say or type something gentle...', as: 'মনৰ কথা ইয়াত লিখক...', bn: 'মনের কথা এখানে লিখুন...', hi: 'मन की बात यहाँ लिखें...', pa: 'ਮਨ ਦੀ ਗੱਲ ਇੱਥੇ ਲਿਖੋ...', ur: 'دل کی بات یہاں لکھیں...', ne: 'मनको कुरा यहाँ लेख्नुहोस्...' })}" style="flex:1;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;outline:none;">
            <button type="button" data-action="start-voice-chat" style="width:42px;height:42px;border-radius:50%;background:#e8f5ed;color:#083727;border:1px solid #a3d9b2;cursor:pointer;font-size:18px;display:flex;align-items:center;justify-content:center;">🎙️</button>
            <button type="submit" class="primary-button" style="padding:10px 18px;border-radius:12px;font-size:0.9rem;font-weight:700;">${mpk({ en: 'Send', as: 'পঠাওক', bn: 'পাঠান', hi: 'भेजें', pa: 'ਭੇਜੋ', ur: 'بھیجیں', ne: 'पठाउनुहोस्' })}</button>
          </form>
        </div>
      </div>
    `;
  }
  if(state.modal==='story'&&state.activeStory){
    const s=state.activeStory;
    return `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal story-multimodal-modal animate-scale" role="dialog" aria-modal="true" aria-labelledby="story-modal-title" data-modal-panel style="max-width:620px;padding:22px;border-radius:24px;border:2px solid #a3d9b2;background:#ffffff;box-shadow:0 12px 36px rgba(8,55,39,0.18);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <h3 id="story-modal-title" style="margin:0;font-size:1.35rem;font-weight:800;color:#083727;">📖 ${s.title}</h3>
            <button class="btn-subnav" data-action="close-modal" aria-label="Close" style="background:none;border:none;font-size:1.2rem;cursor:pointer;">✕</button>
          </div>
          <div style="border-radius:16px;overflow:hidden;height:240px;margin-bottom:16px;background:#e2e8f0;">
            <img src="${s.image}" alt="${s.title}" style="width:100%;height:100%;object-fit:cover;" onerror="this.src='assets/placeholder.jpg'">
          </div>
          <p style="font-size:1.05rem;line-height:1.55;color:#131c26;margin:0 0 16px;">${s.description}</p>
          <div style="background:#f4fbf6;border:1px solid #a3d9b2;border-radius:14px;padding:14px;margin-bottom:18px;">
            <div style="font-size:0.8rem;text-transform:uppercase;font-weight:800;color:#0b6b44;margin-bottom:4px;">${mpk({ en: 'Narration & Memory', as: 'বৰ্ণনা আৰু স্মৃতি', bn: 'বর্ণনা ও স্মৃতি', hi: 'वर्णन और स्मृति', pa: 'ਵਰਣਨ ਅਤੇ ਯਾਦ', ur: 'بیان اور یاد', ne: 'वर्णन र सम्झना' })}</div>
            <p style="margin:0;font-size:0.95rem;color:#334155;line-height:1.5;">${s.narration||s.description}</p>
          </div>
          <div style="display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;">
            <button class="btn btn-secondary" data-action="speak-msg" data-text="${s.title}. ${s.description}. ${s.narration||''}" style="border-radius:12px;padding:10px 18px;font-weight:800;background:#f0fdf4;border:1.5px solid #86efac;color:#166534;cursor:pointer;">
              🔊 ${mpk({ en: 'Listen Aloud', as: 'ডাঙৰকৈ শুনক', bn: 'জোরে শুনুন', hi: 'ज़ोर से सुनें', pa: 'ਉੱਚੀ ਸੁਣੋ', ur: 'اونچا سنیں', ne: 'ठूलो स्वरमा सुन्नुहोस्' })}
            </button>
            <button class="primary-button" data-action="finish-story" style="border-radius:12px;padding:10px 20px;font-weight:800;">
              ✓ ${mpk({ en: 'Finish & Remember', as: 'সমাপ্ত আৰু মনত ৰাখক', bn: 'শেষ ও মনে রাখুন', hi: 'समाप्त और याद रखें', pa: 'ਸਮਾਪਤ ਅਤੇ ਯਾਦ ਰੱਖੋ', ur: 'ختم اور یاد رکھیں', ne: 'समाप्त र सम्झनुहोस्' })}
            </button>
          </div>
        </div>
      </div>
    `;
  }
  if(state.modal==='accounts'){
    const accounts=listAccounts();
    const activeId=getActiveAccountId();
    const alang=mlang;
    const apk=(m)=>pick(alang,m);
    const accountsTitle = apk({ en: "Accounts & Profiles", as: "একাউণ্ট আৰু প্ৰফাইল", bn: "অ্যাকাউন্ট ও প্রোফাইল", hi: "खाता और प्रोफाइल", pa: "ਖਾਤੇ ਅਤੇ ਪ੍ਰੋਫਾਈਲ", ur: "اکاؤنٹ اور پروفائل", ne: "खाता र प्रोफाइल" });
    const accountsSub = apk({ en: "Select active profile or add a new member", as: "একাউণ্ট নিৰ্বাচন আৰু ব্যৱস্থাপনা", bn: "প্রোফাইল পরিবর্তন বা নতুন সদস্য যোগ করুন", hi: "प्रोफाइल बदलें या नया सदस्य जोड़ें", pa: "ਸਰਗਰਮ ਪ੍ਰੋਫਾਈਲ ਚੁਣੋ ਜਾਂ ਨਵਾਂ ਮੈਂਬਰ ਸ਼ਾਮਲ ਕਰੋ", ur: "فعال پروفائل منتخب کریں یا نیا رکن شامل کریں", ne: "सक्रिय प्रोफाइल छान्नुहोस् वा नयाँ सदस्य थप्नुहोस्" });

    return `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal account-modal animate-scale" role="dialog" aria-modal="true" aria-labelledby="accounts-title" data-modal-panel style="max-width:520px;max-height:88vh;overflow-y:auto;padding:22px;">
          <div class="modal-header-row" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <div>
              <h2 id="accounts-title" style="margin:0;font-size:1.3rem;color:var(--primary,#083727);">${accountsTitle}</h2>
              <p style="margin:4px 0 0;font-size:0.85rem;color:var(--muted,#666);">${accountsSub}</p>
            </div>
            <button class="btn-subnav" data-action="close-modal" aria-label="Close" style="padding:6px 12px;font-size:1rem;">✕</button>
          </div>

          <div class="current-profile-banner" style="background:#f0f9f4;border:1.5px solid #234e3d;border-radius:14px;padding:14px;margin-bottom:20px;display:flex;align-items:center;gap:14px;">
            <div style="font-size:2rem;background:#e8f5ed;width:50px;height:50px;border-radius:50%;display:grid;place-items:center;">
              ${state.profile?.role==='asha'?'🩺':(state.profile?.role==='caregiver'||state.profile?.role==='family')?'👨':'👵'}
            </div>
            <div style="flex:1;">
              <div style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.5px;color:#083727;font-weight:800;">${apk({ en: 'Active Now', as: 'বৰ্তমান সক্ৰিয়', bn: 'বর্তমানে সক্রিয়', hi: 'वर्तमान में सक्रिय', pa: 'ਵਰਤਮਾਨ ਵਿੱਚ ਸਰਗਰਮ', ur: 'اس وقت فعال', ne: 'हाल सक्रिय' })}</div>
              <div style="font-size:1.05rem;font-weight:800;color:#131c26;">${escapeHTML(state.profile?.name||'User')}</div>
              <div style="font-size:0.8rem;color:#475569;">${state.profile?.role==='elder'?apk({ en: 'Senior Elder (Calm 3-Tab Sanctuary)', as: 'জ্যেষ্ঠ সদস্য (শান্ত ৩-টেব অনুভৱ)', bn: 'প্রবীণ সদস্য (শান্ত ৩-ট্যাব)', hi: 'वरिष्ठ सदस्य (शांत ३-टैब)', pa: 'ਸੀਨੀਅਰ ਬਜ਼ੁਰਗ (ਸ਼ਾਂਤ 3-ਟੈਬ)', ur: 'سینئر بزرگ (پرسکون 3-ٹیب)', ne: 'ज्येष्ठ सदस्य (शान्त ३-ट्याब)' }):(state.profile?.role==='asha'?apk({ en: 'ASHA Healthcare Worker', as: 'আশা স্বাস্থ্যকৰ্মী', bn: 'আশা স্বাস্থ্যকর্মী', hi: 'आशा स्वास्थ्य कार्यकर्ता', pa: 'ਆਸ਼ਾ ਸਿਹਤ ਵਰਕਰ', ur: 'آشا صحت کارکن', ne: 'आशा स्वास्थ्यकर्मी' }):apk({ en: 'Family Caregiver', as: 'যত্নকৰ্তা / পৰিয়াল', bn: 'পারিবারিক সেবাদানকারী', hi: 'पारिवारिक देखभालकर्ता', pa: 'ਪਰਿਵਾਰਕ ਦੇਖਭਾਲਕਰਤਾ', ur: 'خاندانی نگہداشت کار', ne: 'पारिवारिक हेरचाहकर्ता' }))}</div>
            </div>
          </div>
          <h3 style="font-size:0.95rem;margin:0 0 10px;color:var(--text,#131c26);font-weight:700;">${apk({ en: 'Switch to Profile', as: 'প্ৰফাইল সলনি কৰক', bn: 'প্রোফাইল পরিবর্তন করুন', hi: 'प्रोफाइल बदलें', pa: 'ਪ੍ਰੋਫਾਈਲ ਬਦਲੋ', ur: 'پروفائل بدلیں', ne: 'प्रोफाइल परिवर्तन गर्नुहोस्' })}</h3>
          <div class="accounts-grid" style="display:flex;flex-direction:column;gap:8px;margin-bottom:22px;">
            ${accounts.map(acc => {
              const isActive = acc.id === activeId || acc.name === state.profile?.name;
              const roleLabel = acc.role === 'elder' ? apk({ en: 'Senior Elder', as: 'জ্যেষ্ঠ সদস্য', bn: 'প্রবীণ সদস্য', hi: 'वरिष्ठ सदस्य', pa: 'ਸੀਨੀਅਰ ਬਜ਼ੁਰਗ', ur: 'سینئر بزرگ', ne: 'ज्येष्ठ सदस्य' }) : (acc.role === 'asha' ? apk({ en: 'ASHA Worker', as: 'আশা স্বাস্থ্যকৰ্মী', bn: 'আশা কর্মী', hi: 'आशा कार्यकर्ता', pa: 'ਆਸ਼ਾ ਵਰਕਰ', ur: 'آشا کارکن', ne: 'आशा कार्यकर्ता' }) : apk({ en: 'Caregiver', as: 'যত্নকৰ্তা', bn: 'সেবাদানকারী', hi: 'देखभालकर्ता', pa: 'ਦੇਖਭਾਲਕਰਤਾ', ur: 'نگہداشت کار', ne: 'हेरचाहकर्ता' }));
              const avatar = acc.avatar || (acc.role === 'asha' ? '🩺' : (acc.role === 'elder' ? '👵' : '👨'));
              return `
                <div class="account-item-card ${isActive ? 'is-active' : ''}" style="display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:12px;border:1.5px solid ${isActive ? '#083727' : '#e2e8f0'};background:${isActive ? '#f0f9f4' : '#fff'};">
                  <div style="font-size:1.6rem;width:40px;height:40px;border-radius:50%;background:#fafafa;display:grid;place-items:center;border:1px solid #ddd;">${avatar}</div>
                  <div style="flex:1;">
                    <div style="font-weight:700;font-size:0.92rem;color:#131c26;">${escapeHTML(acc.name)}</div>
                    <div style="font-size:0.78rem;color:#64748b;">${roleLabel}</div>
                  </div>
                  ${isActive ? `
                    <span class="active-badge" style="background:#083727;color:#fff;font-size:0.75rem;padding:4px 10px;border-radius:20px;font-weight:700;">${apk({ en: 'Active ✓', as: 'সক্ৰিয় ✓', bn: 'সক্রিয় ✓', hi: 'सक्रिय ✓', pa: 'ਸਰਗਰਮ ✓', ur: 'فعال ✓', ne: 'सक्रिय ✓' })}</span>
                  ` : `
                    <button class="secondary-button" data-action="switch-account" data-value="${acc.id}" style="padding:6px 14px;font-size:0.82rem;">${apk({ en: 'Switch', as: 'নিৰ্বাচন', bn: 'বাছুন', hi: 'बदलें', pa: 'ਬਦਲੋ', ur: 'بدلیں', ne: 'परिवर्तन' })}</button>
                  `}
                  ${(!isActive && accounts.length > 1 && !acc.id.startsWith('elder_001') && !acc.id.startsWith('caregiver_001') && !acc.id.startsWith('asha_001')) ? `
                    <button class="btn-subnav" data-action="delete-account" data-value="${acc.id}" title="${apk({ en: 'Delete profile', as: 'প্ৰফাইল মচক', bn: 'প্রোফাইল মুছুন', hi: 'प्रोफाइल हटाएँ', pa: 'ਪ੍ਰੋਫਾਈਲ ਮਿਟਾਓ', ur: 'پروفائل حذف کریں', ne: 'प्रोफाइल मेट्नुहोस्' })}" style="padding:4px 8px;color:#c00;">🗑️</button>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
          ${state.profile?.role === 'asha' ? `
          <div class="add-account-section" style="border-top:1.5px dashed #cbd5e1;padding-top:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <h3 style="font-size:0.95rem;margin:0;color:var(--text,#131c26);font-weight:700;">${apk({ en: '+ Register Patient Profile (ASHA)', as: '+ নতুন ৰোগী পঞ্জীয়ন কৰক (আশা)', bn: '+ নতুন রোগী নথিভুক্ত করুন (আশা)', hi: '+ नया रोगी पंजीकृत करें (आशा)', pa: '+ ਨਵਾਂ ਮਰੀਜ਼ ਦਰਜ ਕਰੋ (ਆਸ਼ਾ)', ur: '+ نیا مریض درج کریں (آشا)', ne: '+ नयाँ बिरामी दर्ता गर्नुहोस् (आशा)' })}</h3>
              <button class="primary-button" data-action="open-asha-registration" style="padding:6px 14px;font-size:0.8rem;border-radius:8px;">${apk({ en: '6-Step Registration Flow', as: '৬-পদক্ষেপ পঞ্জীয়ন', bn: '৬-ধাপ নিবন্ধন', hi: '6-चरण पंजीकरण', pa: '6-ਪੜਾਅ ਰਜਿਸਟ੍ਰੇਸ਼ਨ', ur: '6 مرحلہ اندراج', ne: '६-चरण दर्ता' })}</button>
            </div>
            <form data-form="add-account" class="add-account-form" style="display:flex;flex-direction:column;gap:12px;">
              <div>
                <label style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:4px;" for="new-acc-name">${apk({ en: 'Full Name', as: 'সম্পূৰ্ণ নাম', bn: 'সম্পূর্ণ নাম', hi: 'पूरा नाम', pa: 'ਪੂਰਾ ਨਾਂ', ur: 'پورا نام', ne: 'पूरा नाम' })}</label>
                <input type="text" id="new-acc-name" name="name" class="form-input" required placeholder="e.g. Biren Kakati" style="width:100%;padding:9px 12px;border:1.5px solid #cbd5e1;border-radius:10px;font-size:0.9rem;">
              </div>
              <div>
                <label style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:6px;">${apk({ en: 'Role', as: 'ভূমিকা', bn: 'ভূমিকা', hi: 'भूमिका', pa: 'ਭੂਮਿਕਾ', ur: 'کردار', ne: 'भूमिका' })}</label>
                <div class="role-selection-row" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
                  <label class="role-radio-card" style="border:1.5px solid #cbd5e1;border-radius:10px;padding:8px 4px;text-align:center;cursor:pointer;display:block;">
                    <input type="radio" name="role" value="elder" checked style="margin-bottom:2px;">
                    <div style="font-size:1.3rem;">👵</div>
                    <div style="font-size:0.75rem;font-weight:700;">${apk({ en: 'Patient', as: 'ৰোগী', bn: 'রোগী', hi: 'रोगी', pa: 'ਮਰੀਜ਼', ur: 'مریض', ne: 'बिरामी' })}</div>
                  </label>
                  <label class="role-radio-card" style="border:1.5px solid #cbd5e1;border-radius:10px;padding:8px 4px;text-align:center;cursor:pointer;display:block;">
                    <input type="radio" name="role" value="caregiver" style="margin-bottom:2px;">
                    <div style="font-size:1.3rem;">👨</div>
                    <div style="font-size:0.75rem;font-weight:700;">${apk({ en: 'Caregiver', as: 'যত্নকৰ্তা', bn: 'যত্নকারী', hi: 'देखभालकर्ता', pa: 'ਦੇਖਭਾਲਕਰਤਾ', ur: 'نگہداشت کار', ne: 'हेरचाहकर्ता' })}</div>
                  </label>
                  <label class="role-radio-card" style="border:1.5px solid #cbd5e1;border-radius:10px;padding:8px 4px;text-align:center;cursor:pointer;display:block;">
                    <input type="radio" name="role" value="asha" style="margin-bottom:2px;">
                    <div style="font-size:1.3rem;">🩺</div>
                    <div style="font-size:0.75rem;font-weight:700;">ASHA</div>
                  </label>
                </div>
              </div>
              <div>
                <label style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:4px;" for="new-acc-lang">${apk({ en: 'Preferred Language', as: 'প্ৰিয় ভাষা', bn: 'পছন্দের ভাষা', hi: 'पसंदीदा भाषा', pa: 'ਪਸੰਦੀਦਾ ਭਾਸ਼ਾ', ur: 'پسندیدہ زبان', ne: 'मनपर्ने भाषा' })}</label>
                <select id="new-acc-lang" name="language" style="width:100%;padding:9px 12px;border:1.5px solid #cbd5e1;border-radius:10px;font-size:0.9rem;">
                  ${LANGUAGES.map(l=>`<option value="${l.code}">${l.native}</option>`).join('')}
                </select>
              </div>
              <button type="submit" class="primary-button" style="width:100%;padding:11px;font-size:0.92rem;margin-top:4px;">${apk({ en: 'Create & Switch Profile', as: 'সৃষ্টি আৰু সলনি কৰক', bn: 'প্রোফাইল তৈরি ও পরিবর্তন করুন', hi: 'प्रोफाइल बनाएं और बदलें', pa: 'ਪ੍ਰੋਫਾਈਲ ਬਣਾਓ ਅਤੇ ਬਦਲੋ', ur: 'پروفائل بنائیں اور بدلیں', ne: 'प्रोफाइल बनाउनुहोस् र परिवर्तन गर्नुहोस्' })}</button>
            </form>
          </div>
          ` : ''}
        </div>
      </div>
    `;
  }
  if(state.modal==='languages'){
    const curLang=normLang(state.preferences?.language||'en');
    const modalTitle=pick(curLang,{
      en:'Choose your language',as:'ভাষা বাছক',bn:'ভাষা বেছে নিন',hi:'अपनी भाषा चुनें',pa:'ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ',ur:'اپنی زبان منتخب کریں',ne:'आफ्नो भाषा छान्नुहोस्'
    });
    const modalSub=pick(curLang,{
      en:'Interface, Bulbuli replies and voice prompts in your preferred language',
      as:'প্ৰিয় ভাষাত এপ, বুলবুলিৰ উত্তৰ আৰু কণ্ঠ নিৰ্দেশনা',
      bn:'প্রিয় ভাষায় অ্যাপ, বুলবুলির উত্তর ও কণ্ঠ নির্দেশনা',
      hi:'आपकी भाषा में ऐप, बुलबुली के उत्तर और वाणी निर्देश',
      pa:'ਤੁਹਾਡੀ ਭਾਸ਼ਾ ਵਿੱਚ ਐਪ, ਬੁਲਬੁਲੀ ਦੇ ਜਵਾਬ ਅਤੇ ਆਵਾਜ਼ ਨਿਰਦੇਸ਼',
      ur:'آپ کی زبان میں ایپ، بلبل کے جواب اور صوتی ہدایات',
      ne:'तपाईंको भाषामा एप, बुलबुलीका उत्तर र स्वर निर्देशन'
    });

    const langs=LANGUAGES.map(l=>({id:l.code,title:l.native,subtitle:l.region,flag:l.flag}));
    return `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal lang-modal animate-scale" role="dialog" aria-modal="true" aria-labelledby="lang-modal-title" data-modal-panel>
          <div class="modal-header-row" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <div>
              <h2 id="lang-modal-title" style="margin:0;font-size:1.3rem;font-weight:800;color:var(--primary, #083727);">${modalTitle}</h2>
              <p style="margin:2px 0 0;font-size:0.8rem;color:var(--muted, #64748b);">${modalSub}</p>
            </div>
            <button class="btn-subnav" data-action="close-modal" aria-label="Close" style="width:34px;height:34px;min-height:34px;border-radius:50%;background:#f1f5f9;border:1px solid #cbd5e1;display:flex;align-items:center;justify-content:center;font-size:0.95rem;cursor:pointer;color:#475569;">✕</button>
          </div>
          <div class="lang-grid">
            ${langs.map(l => {
              const isSelected = curLang === l.id || curLang.startsWith(l.id);
              return `
                <button class="lang-card ${isSelected ? 'is-selected' : ''}" data-action="select-language" data-value="${l.id}">
                  <span class="lang-flag">${l.flag}</span>
                  <div class="lang-info">
                    <strong class="lang-title">${l.title}</strong>
                    <span class="lang-sub">${l.subtitle}</span>
                  </div>
                  <span class="lang-status">${isSelected ? '✓' : ''}</span>
                </button>
              `;
            }).join('')}
          </div>
          <p style="margin:6px 0 0;font-size:0.75rem;color:#94a3b8;text-align:center;">${pick(normLang(state.preferences?.language||'en'),{en:'Bulbuli replies & spoken prompts use this language.',as:'বুলবুলিৰ উত্তৰ আৰু মাত এই ভাষাতে চলিব।',bn:'বুলবুলির উত্তর ও কণ্ঠস্বর এই ভাষায় চলবে।',hi:'बुलबुली के उत्तर और आवाज़ इसी भाषा में होंगे।',pa:'ਬੁਲਬੁਲੀ ਦੇ ਜਵਾਬ ਅਤੇ ਆਵਾਜ਼ ਇਸੇ ਭਾਸ਼ਾ ਵਿੱਚ ਹੋਣਗੇ।',ur:'بلبلی کے جوابات اور آواز اسی زبان میں ہوں گے۔',ne:'बुलबुलीका उत्तर र आवाज यसै भाषामा हुनेछन्।'})}</p>
        </div>
      </div>
    `;
  }
  if(state.modal==='clinical-assessment'){
    const patient=(state.assessmentPatientId?patientFor(state.careRecords,state.assessmentPatientId):null)||patientFor(state.careRecords,state.selectedPatientId)||(state.careRecords?.patients||[])[0]||{id:'elder_001',name:'Patient'};
    const type=state.assessmentType||'moca';
    return `<div class="modal-backdrop" data-action="cancel-assessment"><div class="modal animate-scale" role="dialog" aria-modal="true" data-modal-panel style="max-width:760px;max-height:90vh;overflow-y:auto;padding:24px;background:#ffffff;border-radius:24px;box-shadow:0 20px 50px rgba(0,0,0,0.2);">
      ${renderAssessmentFlow(patient,type,state)}
    </div></div>`;
  }
  if(state.modal==='vitals-recorder'){
    const patient=(state.selectedPatientId?patientFor(state.careRecords,state.selectedPatientId):null)||(state.careRecords?.patients||[])[0]||{id:'elder_001',name:'Patient'};
    return `<div class="modal-backdrop" data-action="cancel-vitals-recording"><div class="modal animate-scale" role="dialog" aria-modal="true" data-modal-panel style="max-width:680px;max-height:90vh;overflow-y:auto;padding:24px;background:#ffffff;border-radius:24px;box-shadow:0 20px 50px rgba(0,0,0,0.2);">
      ${renderVitalsRecorder(patient,state)}
    </div></div>`;
  }
  if(state.modal==='schedule-visit'){
    const patients=state.careRecords?.patients||[];
    return `<div class="modal-backdrop" data-action="close-schedule-form"><div class="modal animate-scale" role="dialog" aria-modal="true" data-modal-panel style="max-width:540px;max-height:90vh;overflow-y:auto;padding:24px;background:#ffffff;border-radius:24px;box-shadow:0 20px 50px rgba(0,0,0,0.2);">
      ${renderScheduleVisitForm(patients,state)}
    </div></div>`;
  }
  if(state.modal==='visit-documentation'){
    const visit=state.currentVisit||state.activeVisit||{};
    const patient=(visit.patientId?patientFor(state.careRecords,visit.patientId):null)||(state.selectedPatientId?patientFor(state.careRecords,state.selectedPatientId):null)||(state.careRecords?.patients||[])[0]||{id:'elder_001',name:'Patient'};
    const safeVisit={
      checklist:[],
      visitTypeName:'Routine Follow-up',
      ...visit
    };
    return `<div class="modal-backdrop" data-action="save-draft"><div class="modal animate-scale" role="dialog" aria-modal="true" data-modal-panel style="max-width:720px;max-height:90vh;overflow-y:auto;padding:24px;background:#ffffff;border-radius:24px;box-shadow:0 20px 50px rgba(0,0,0,0.2);">
      ${renderVisitDocumentation(safeVisit,patient,state)}
    </div></div>`;
  }
  if(state.modal==='select-patient-for-report'){
    const lang=normLang(state.preferences?.language||'en');
    const patients=state.careRecords?.patients||[];
    return `<div class="modal-backdrop" data-action="close-modal"><div class="modal animate-scale" role="dialog" aria-modal="true" data-modal-panel style="max-width:480px;padding:22px;background:#fff;border-radius:20px;box-shadow:0 14px 40px rgba(0,0,0,0.18);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <h3 style="margin:0;color:#064e3b;font-size:1.2rem;font-weight:800;">${pick(lang,{en:'Select Patient for Progress Report',as:'প্ৰগতি প্ৰতিবেদনৰ বাবে ৰোগী বাছনি কৰক',bn:'অগ্রগতি প্রতিবেদনের জন্য রোগী বাছুন',hi:'प्रगति रिपोर्ट के लिए रोगी चुनें',pa:'ਪ੍ਰਗਤੀ ਰਿਪੋਰਟ ਲਈ ਮਰੀਜ਼ ਚੁਣੋ',ur:'پیشرفت رپورٹ کے لیے مریض منتخب کریں',ne:'प्रगति प्रतिवेदनका लागि बिरामी छान्नुहोस्'})}</h3>
        <button data-action="close-modal" style="background:none;border:none;font-size:1.2rem;cursor:pointer;">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${patients.map(p=>`
          <button class="btn-nav" data-action="open-patient-report" data-patient-id="${escapeHTML(p.id)}" style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border:1.5px solid #e2e8f0;border-radius:12px;background:#f8fafc;cursor:pointer;text-align:left;width:100%;">
            <div>
              <strong style="color:#0f172a;font-size:0.95rem;">${escapeHTML(p.name)}</strong>
              <div style="font-size:0.8rem;color:#64748b;">${escapeHTML(p.preferredName||'')}</div>
            </div>
            <span style="color:#059669;font-weight:800;font-size:0.9rem;">${pick(lang,{en:'View Report',as:'প্ৰতিবেদন চাওক',bn:'প্রতিবেদন দেখুন',hi:'रिपोर्ट देखें',pa:'ਰਿਪੋਰਟ ਦੇਖੋ',ur:'رپورٹ دیکھیں',ne:'प्रतिवेदन हेर्नुहोस्'})} →</span>
          </button>
        `).join('')}
      </div>
      <button class="btn-secondary" data-action="close-modal" style="margin-top:14px;width:100%;padding:10px;border-radius:10px;border:1px solid #cbd5e1;cursor:pointer;font-weight:700;">${pick(lang,{en:'Cancel',as:'বাতিল কৰক',bn:'বাতিল',hi:'रद्द करें',pa:'ਰੱਦ ਕਰੋ',ur:'منسوخ کریں',ne:'रद्द गर्नुहोस्'})}</button>
    </div></div>`;
  }
  if(state.modal==='asha-registration'){
    return renderAshaRegistrationModal(state);
  }
  return'';
}
