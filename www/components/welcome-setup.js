/**
 * SmritiSetu — Surface 1: Welcome & Setup (welcome-setup.js)
 * -------------------------------------------------------------
 * Patient-first welcome with role choices (elder / caregiver / ASHA).
 * Provides the ESM export renderWelcome for the app shell and Playwright tests.
 * The chosen role is carried through the onboarding draft into app.js.
 * Every string renders in the draft language (all 7 offered languages).
 */

import { LANGUAGES, normLang, pick } from '../services/language.js';

const ROLE_CHOICES = [
  {
    value: 'elder',
    title: { en: 'I am the elder', as: 'মই জ্যেষ্ঠ সদস্য', bn: 'আমি প্রবীণ সদস্য', hi: 'मैं बुज़ुर्ग सदस्य हूँ', pa: 'ਮੈਂ ਬਜ਼ੁਰਗ ਮੈਂਬਰ ਹਾਂ', ur: 'میں بزرگ رکن ہوں', ne: 'म ज्येष्ठ सदस्य हुँ' },
    sub: { en: 'Simple, calm, made for everyday use', as: 'সহজ, শান্ত, প্ৰতিদিন ব্যৱহাৰৰ বাবে', bn: 'সহজ, শান্ত, প্রতিদিনের ব্যবহারের জন্য', hi: 'सरल, शांत, रोज़ के उपयोग के लिए', pa: 'ਸਰਲ, ਸ਼ਾਂਤ, ਰੋਜ਼ਾਨਾ ਵਰਤੋਂ ਲਈ', ur: 'آسان، پرسکون، روزانہ استعمال کے لیے', ne: 'सरल, शान्त, दैनिक प्रयोगका लागि' },
    icon: '👵🏽',
    ariaChecked: 'true'
  },
  {
    value: 'caregiver',
    title: { en: 'I care for an elder', as: 'মই এজন জ্যেষ্ঠৰ যত্ন লওঁ', bn: 'আমি একজন প্রবীণের যত্ন নিই', hi: 'मैं एक बुज़ुर्ग की देखभाल करता हूँ', pa: 'ਮੈਂ ਇੱਕ ਬਜ਼ੁਰਗ ਦੀ ਦੇਖਭਾਲ ਕਰਦਾ ਹਾਂ', ur: 'میں ایک بزرگ کی دیکھ بھال کرتا ہوں', ne: 'म एक ज्येष्ठको हेरचाह गर्छु' },
    sub: { en: 'Family caregiver space', as: 'পৰিয়ালৰ যত্নকৰ্তা', bn: 'পারিবারিক সেবাদানকারী', hi: 'पारिवारिक देखभालकर्ता', pa: 'ਪਰਿਵਾਰਕ ਦੇਖਭਾਲਕਰਤਾ', ur: 'خاندانی نگہداشت کار', ne: 'पारिवारिक हेरचाहकर्ता' },
    icon: '👨‍👩‍👧'
  },
  {
    value: 'asha',
    title: { en: 'I am an ASHA worker', as: 'মই আশা স্বাস্থ্যকৰ্মী', bn: 'আমি আশা কর্মী', hi: 'मैं आशा कार्यकर्ता हूँ', pa: 'ਮੈਂ ਆਸ਼ਾ ਵਰਕਰ ਹਾਂ', ur: 'میں آشا کارکن ہوں', ne: 'म आशा कार्यकर्ता हुँ' },
    sub: { en: 'Clinical field tools', as: 'ক্লিনিক কাৰ্য সঁজুলি', bn: 'ক্লিনিক্যাল মাঠের সরঞ্জাম', hi: 'क्लिनिकल फील्ड उपकरण', pa: 'ਕਲੀਨਿਕਲ ਫੀਲਡ ਔਜ਼ਾਰ', ur: 'طبی فیلڈ اوزار', ne: 'क्लिनिकल फिल्ड उपकरण' },
    icon: '🩺'
  }
];

const STR = {
  title: { en: 'A familiar place for every day.', as: 'পৰিচিত ঠাই এটা প্ৰতিদিনৰ বাবে।', bn: 'প্রতিদিনের জন্য একটি চেনা জায়গা।', hi: 'हर दिन के लिए एक जानी-पहचानी जगह।', pa: 'ਹਰ ਦਿਨ ਲਈ ਇੱਕ ਜਾਣੀ-ਪਛਾਣੀ ਥਾਂ।', ur: 'ہر دن کے لیے ایک جانی پہچانی جگہ۔', ne: 'हरेक दिनका लागि एउटा चिनेजानेको ठाउँ।' },
  sub: { en: 'SmritiSetu helps you enjoy meaningful memories, follow a gentle routine, and stay close to the people who care about you.', as: 'স্মৃতিসেতুৱে আপোনাক চেনেহৰ স্মৃতি, মৃদু নিত্যকৰ্ম আৰু যত্ন লোৱা মানুহবোৰৰ ওচৰত ৰাখে।', bn: 'স্মৃতিসেতু আপনাকে অর্থপূর্ণ স্মৃতি, মৃদু রুটিন ও যত্নশীল মানুষদের কাছে রাখে।', hi: 'स्मृतिसेतु आपको सार्थक यादों, मृदु दिनचर्या और अपनों के करीब रखता है।', pa: 'ਸਮ੍ਰਿਤੀਸੇਤੂ ਤੁਹਾਨੂੰ ਸਾਰਥਕ ਯਾਦਾਂ, ਕੋਮਲ ਰੁਟੀਨ ਅਤੇ ਅਜ਼ੀਜ਼ਾਂ ਦੇ ਨੇੜੇ ਰੱਖਦਾ ਹੈ।', ur: 'سمرتی سیتو آپ کو بامعنی یادوں، نرم معمول اور پیاروں کے قریب رکھتا ہے۔', ne: 'स्मृतिसेतुले तपाईंलाई सार्थक सम्झना, कोमल दिनचर्या र आफन्तजनको नजिक राख्छ।' },
  nameLabel: { en: 'What should we call you?', as: 'আমি আপোনাক কি নামেৰে মাতিম?', bn: 'আমরা আপনাকে কী নামে ডাকব?', hi: 'हम आपको किस नाम से पुकारें?', pa: 'ਅਸੀਂ ਤੁਹਾਨੂੰ ਕਿਸ ਨਾਂ ਨਾਲ ਬੁਲਾਈਏ?', ur: 'ہم آپ کو کس نام سے پکاریں؟', ne: 'हामी तपाईंलाई के नामले बोलाऔं?' },
  namePh: { en: 'Your name', as: 'আপোনাৰ নাম', bn: 'আপনার নাম', hi: 'आपका नाम', pa: 'ਤੁਹਾਡਾ ਨਾਂ', ur: 'آپ کا نام', ne: 'तपाईंको नाम' },
  whoLabel: { en: 'Who will use this space?', as: 'কোনে এই স্থান ব্যৱহাৰ কৰিব?', bn: 'এই জায়গাটি কে ব্যবহার করবে?', hi: 'इस जगह का उपयोग कौन करेगा?', pa: 'ਇਸ ਥਾਂ ਦੀ ਵਰਤੋਂ ਕੌਣ ਕਰੇगा?', ur: 'یہ جگہ کون استعمال کرے گا؟', ne: 'यो ठाउँ कसले प्रयोग गर्नेछ?' },
  langLabel: { en: 'Choose a language', as: 'ভাষা নিৰ্বাচন কৰক', bn: 'ভাষা বেছে নিন', hi: 'भाषा चुनें', pa: 'ਭਾਸ਼ਾ ਚੁਣੋ', ur: 'زبان منتخب کریں', ne: 'भाषा छान्नुहोस्' },
  begin: { en: 'Begin gently', as: 'শান্তভাৱে আৰম্ভ কৰক', bn: 'শান্তভাবে শুরু করুন', hi: 'शांतिपूर्वक शुरू करें', pa: 'ਸ਼ਾਂਤੀ ਨਾਲ ਸ਼ੁਰੂ ਕਰੋ', ur: 'نرمی سے شروع کریں', ne: 'शान्तिपूर्वक सुरु गर्नुहोस्' },
  privacy: { en: 'Your information stays on this device unless an authorised care service is connected.', as: 'আপোনাৰ তথ্য এই ডিভাইচতেই থাকে, আন কোনো সংযুক্ত সেৱা নাথাকিলে।', bn: 'আপনার তথ্য এই ডিভাইসেই থাকে, যদি না কোনো অনুমোদিত সেবা যুক্ত থাকে।', hi: 'आपकी जानकारी इसी डिवाइस पर रहती है, जब तक कोई अधिकृत सेवा जुड़ी न हो।', pa: 'ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਇਸੇ ਡਿਵਾਈਸ ਉੱਤੇ ਰਹਿੰਦੀ ਹੈ, ਜਦੋਂ ਤੱਕ ਕੋਈ ਅਧਿਕਾਰਤ ਸੇਵਾ ਨਾ ਜੁੜੇ।', ur: 'آپ کی معلومات اسی ڈیوائس پر رہتی ہے جب تک کوئی مجاز خدمت منسلک نہ ہو۔', ne: 'तपाईंको जानकारी यही डिभाइसमा रहन्छ जबसम्म कुनै अधिकृत सेवा जोडिएको हुँदैन।' }
};

export function renderWelcome(draft = { language: 'en' }) {
  const lang = normLang(draft.language || 'en');
  const chosenRole = draft.role || 'elder';
  const sel = code => normLang(draft.language || 'en') === code ? 'selected' : '';

  return `
    <section class="welcome-space animate-fade" aria-labelledby="welcome-title">
      <div class="welcome-space__art" aria-hidden="true"><img src="assets/app-icon.svg" width="96" height="96" alt=""></div>
      <div class="welcome-space__copy">
        <h1 id="welcome-title">${pick(lang, STR.title)}</h1>
        <p>${pick(lang, STR.sub)}</p>
      </div>
      <form data-form="onboarding" class="welcome-space__form" novalidate>
        <label for="person-name">${pick(lang, STR.nameLabel)}
          <input id="person-name" name="name" type="text" autocomplete="name" maxlength="60" placeholder="${pick(lang, STR.namePh)}" value="${String(draft.name || '').replace(/"/g, '&quot;')}" required>
        </label>

        <fieldset class="welcome-space__roles">
          <legend>${pick(lang, STR.whoLabel)}</legend>
          ${ROLE_CHOICES.map(choice => {
            const selected = choice.value === chosenRole;
            return `
              <button type="button" class="welcome-space__patient-choice ${selected ? 'is-selected' : ''}" data-action="choose-role" data-value="${choice.value}" aria-pressed="${selected}">
                <span class="welcome-space__choice-mark" aria-hidden="true">${selected ? '✓' : ''}</span>
                <span class="welcome-space__choice-icon" aria-hidden="true">${choice.icon}</span>
                <span><strong>${pick(lang, choice.title)}</strong><small>${pick(lang, choice.sub)}</small></span>
              </button>
            `;
          }).join('')}
        </fieldset>

        <label for="language">${pick(lang, STR.langLabel)}
          <select id="language" name="language">
            ${LANGUAGES.map(l => `<option value="${l.code}" ${sel(l.code)}>${l.native} (${l.region.split(' ')[0]})</option>`).join('')}
          </select>
        </label>

        <button type="submit" class="primary-button">${pick(lang, STR.begin)}</button>
      </form>
      <p class="welcome-space__privacy">${pick(lang, STR.privacy)}</p>
    </section>
  `;
}

if (typeof window !== 'undefined') window.SmritiWelcomeSetup = { render: container => { if (container) container.innerHTML = renderWelcome(); } };
