import { memoriesFor, patientFor } from '../services/care-records.js';
import { normLang, pick } from '../services/language.js';

const escape = value => String(value ?? '').replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);

const CATEGORY_ICONS = {
  'Everyday moments': '☕',
  'Celebrations': '👒',
  'Festivals': '🪷',
  'Handcrafts': '🧣',
  'Music & dance': '🪘',
  'Rituals': '🐚',
  'Family memories': '🏡',
  'default': '📖'
};

const SPECIFIC_MEMORY_ICONS = {
  'memory_tea': '☕',
  'mem_tea': '☕',
  'memory_japi': '👒',
  'mem_japi': '👒',
  'memory_xorai': '🪷',
  'mem_xorai': '🪷',
  'memory_gamosa': '🧣',
  'mem_gamosa': '🧣',
  'memory_dhol': '🪘',
  'mem_bihu': '🪘',
  'memory_flute': '🎶',
  'mem_flute': '🎶',
  'memory_shankha': '🐚',
  'mem_shankha': '🐚',
  'mem_home': '🏡'
};

function getMemoryBadgeIcon(memory) {
  if (memory.id && SPECIFIC_MEMORY_ICONS[memory.id]) {
    return SPECIFIC_MEMORY_ICONS[memory.id];
  }
  return CATEGORY_ICONS[memory.category] || CATEGORY_ICONS['default'];
}

export function renderMemorySpace(state) {
  const role = state.profile?.role || 'elder';
  const lang = normLang(state?.preferences?.language || 'en');
  const patientId = state.selectedPatientId || state.profile?.id || 'elder_001';
  const patient = patientFor(state.careRecords, patientId);
  const rawMemories = memoriesFor(state.careRecords, patientId);

  const DEFAULT_FALLBACK_MEMORIES = [
    { id: 'mem_home', title: pick(lang, { en: 'Childhood Home in Tezpur', as: 'তেজপুৰৰ পুৰণি ঘৰ', bn: 'তেজপুরের পুরনো বাড়ি', hi: 'तेज़पुर में बचपन का घर', pa: 'ਤੇਜ਼ਪੁਰ ਵਿੱਚ ਬਚਪਨ ਦਾ ਘਰ', ur: 'تیزپور میں بچپن کا گھر', ne: 'तेजपुरमा बाल्यकालको घर' }), person: pick(lang, { en: 'Parents & Grandparents', as: 'আইতা আৰু দেউতা', bn: 'বাবা-মা ও দাদু-দিদা', hi: 'माता-पिता और दादा-दादी', pa: 'ਮਾਪੇ ਅਤੇ ਦਾਦਾ-ਦਾਦੀ', ur: 'والدین اور دادا دادی', ne: 'बुबाआमा र हजुरबुबाआमा' }), category: 'Family memories', period: '1962', image: 'assets/shitolpati.jpg', story: pick(lang, { en: 'The cool veranda where we sat on woven shitolpati mats.', as: 'শীতলপাটীত বহি সাধু শুনা সেই সুন্দৰ দিনবোৰ।', bn: 'শীতলপাটিতে বসে গল্প শোনা সেই সুন্দর দিনগুলো।', hi: 'शीतलपाटी की चटाई पर बैठकर कहानियाँ सुनने के वे सुंदर दिन।', pa: 'ਸ਼ੀਤਲਪਾਟੀ ਦੀਆਂ ਚਟਾਈਆਂ ਉੱਤੇ ਬੈਠ ਕੇ ਕਹਾਣੀਆਂ ਸੁਣਨ ਦੇ ਉਹ ਸੁੰਦਰ ਦਿਨ।', ur: 'شیتل پاٹی کی چٹائیوں پر بیٹھ کر کہانیاں سننے کے وہ خوبصورت دن۔', ne: 'शितलपाटीका चटाईमा बसेर कथा सुनेका ती सुन्दर दिनहरू।' }) },
    { id: 'mem_tea', title: pick(lang, { en: 'Morning Red Tea Ritual', as: 'ৰাতিপুৱাৰ লাল চাহ', bn: 'সকালের লাল চা', hi: 'सुबह की लाल चाय', pa: 'ਸਵੇਰ ਦੀ ਲਾਲ ਚਾਹ', ur: 'صبح کی لال چائے', ne: 'बिहानको रातो चिया' }), person: pick(lang, { en: 'Our family', as: 'পৰিয়াল', bn: 'পরিবার', hi: 'हमारा परिवार', pa: 'ਸਾਡਾ ਪਰਿਵਾਰ', ur: 'ہمارا خاندان', ne: 'हाम्रो परिवार' }), category: 'Everyday moments', period: pick(lang, { en: 'Every morning', as: 'প্ৰতিপুৱা', bn: 'প্রতিদিন সকালে', hi: 'हर सुबह', pa: 'ਹਰ ਸਵੇਰ', ur: 'ہر صبح', ne: 'हरेक बिहान' }), image: 'assets/tea-cup.jpg', story: pick(lang, { en: 'Warm cup of ginger red tea brewed fresh at sunrise.', as: 'ৰাতিপুৱাৰ আদা দিয়া গৰম ৰঙা চাহৰ সুবাস।', bn: 'ভোরে তাজা আদা দেওয়া গরম লাল চায়ের সুবাস।', hi: 'सूर्योदय पर ताज़ा अदरक वाली गर्म लाल चाय की खुशबू।', pa: 'ਸੂਰਜ ਚੜ੍ਹਦੇ ਤਾਜ਼ਾ ਅਦਰਕ ਵਾਲੀ ਗਰਮ ਲਾਲ ਚਾਹ ਦੀ ਖੁਸ਼ਬੂ।', ur: 'طلوع آفتاب پر تازہ ادرک والی گرم لال چائے کی خوشبو۔', ne: 'सूर्योदयमा ताजा अदुवा हालेको तातो रातो चियाको बास्ना।' }) },
    { id: 'mem_bihu', title: pick(lang, { en: 'Bihu Drum & Spring Dance', as: 'ব’হাগ বিহুৰ আনন্দ', bn: 'বোহাগ বিহুর আনন্দ', hi: 'बिहू ढोल और वसंत नृत्य', pa: 'ਬਿਹੂ ਢੋਲ ਅਤੇ ਬਸੰਤ ਨਾਚ', ur: 'بیہو ڈھول اور بہار کا رقص', ne: 'बिहु ढोल र वसन्त नृत्य' }), person: pick(lang, { en: 'Village circle', as: 'গাঁৱৰ বিহুৱা দল', bn: 'গ্রামের বিহু দল', hi: 'गाँव की बिहू मंडली', pa: 'ਪਿੰਡ ਦੀ ਬਿਹੂ ਮੰਡਲੀ', ur: 'گاؤں کی بیہو منڈلی', ne: 'गाउँको बिहु टोली' }), category: 'Celebrations', period: 'Bohag', image: 'assets/dhol.jpg', story: pick(lang, { en: 'The joyful beat of the dhol and sweet smell of kopou orchids.', as: 'ঢোলৰ মাত আৰু ফুলি থকা কপৌ ফুলৰ সুবাস।', bn: 'ঢোলের ছন্দ আর ফোটা কপৌ ফুলের সুবাস।', hi: 'ढोल की आनंदमयी थाप और कोपोउ फूलों की मीठी खुशबू।', pa: 'ਢੋਲ ਦੀ ਖੁਸ਼ੀ ਭਰੀ ਥਾਪ ਅਤੇ ਕੋਪੋਉ ਫੁੱਲਾਂ ਦੀ ਮਿੱਠੀ ਖੁਸ਼ਬੂ।', ur: 'ڈھول کی خوشی بھری تھاپ اور کوپو پھولوں کی میٹھی خوشبو۔', ne: 'ढोलको रमाइलो ताल र कोपोउ फूलको मीठो बास्ना।' }) },
    { id: 'mem_japi', title: pick(lang, { en: 'The Decorated Japi', as: 'বিহুৰ সোণালী জাপি', bn: 'বিহুর সোনালি জাপি', hi: 'सजी हुई जापी', pa: 'ਸਜੀ ਹੋਈ ਜਾਪੀ', ur: 'سجی ہوئی جاپی', ne: 'सिँगारिएको जापी' }), person: pick(lang, { en: 'Elder Brother', as: 'ককাইদেউ', bn: 'বড় ভাই', hi: 'बड़े भाई', pa: 'ਵੱਡਾ ਭਰਾ', ur: 'بڑا بھائی', ne: 'दाजु' }), category: 'Festivals', period: pick(lang, { en: 'Spring', as: 'বসন্ত', bn: 'বসন্ত', hi: 'वसंत', pa: 'ਬਸੰਤ', ur: 'بہار', ne: 'वसन्त' }), image: 'assets/japi.jpg', story: pick(lang, { en: 'Crafted with cane and palm leaves for festive blessings.', as: 'প্ৰেম আৰু শ্ৰদ্ধাৰে সজোৱা অসমৰ চেনেহৰ জাপি।', bn: 'ভালোবাসা ও শ্রদ্ধায় সাজানো আসামের প্রিয় জাপি।', hi: 'प्रेम और श्रद्धा से सजाई असम की प्यारी जापी।', pa: 'ਪਿਆਰ ਅਤੇ ਸ਼ਰਧਾ ਨਾਲ ਸਜਾਈ ਅਸਾਮ ਦੀ ਪਿਆਰੀ ਜਾਪੀ।', ur: 'محبت اور عقیدت سے سجائی آسام کی پیاری جاپی۔', ne: 'माया र श्रद्धाले सिँगारिएको असमको प्यारो जापी।' }) },
    { id: 'mem_xorai', title: pick(lang, { en: 'The Shining Brass Xorai', as: 'পিতলৰ উজ্জ্বল শৰাই', bn: 'পেতলের উজ্জ্বল শরাই', hi: 'चमकती पीतल की शराई', pa: 'ਚਮਕਦੀ ਪਿੱਤਲ ਦੀ ਸ਼ਰਾਈ', ur: 'چمکتی پیتل کی شرائی', ne: 'टिलपिलाउने पित्तलको शराइ' }), person: pick(lang, { en: 'Mother', as: 'মা', bn: 'মা', hi: 'माँ', pa: 'ਮਾਂ', ur: 'ماں', ne: 'आमा' }), category: 'Rituals', period: pick(lang, { en: 'Festivals', as: 'উৎসৱ', bn: 'উৎসব', hi: 'त्योहार', pa: 'ਤਿਉਹਾਰ', ur: 'تہوار', ne: 'चाडपर्व' }), image: 'assets/xorai.jpg', story: pick(lang, { en: 'Offered with betel nut and gamosa with gentle devotion.', as: 'ভক্তি আৰু আদৰেৰে আগবঢ়োৱা পবিত্ৰ শৰাই।', bn: 'ভক্তি ও আদরে এগিয়ে দেওয়া পবিত্র শরাই।', hi: 'भक्ति और आदर से अर्पित पवित्र शराई।', pa: 'ਸ਼ਰਧਾ ਅਤੇ ਸਤਿਕਾਰ ਨਾਲ ਭੇਟ ਕੀਤੀ ਪਵਿੱਤਰ ਸ਼ਰਾਈ।', ur: 'عقیدت اور احترام سے پیش کی گئی مقدس شرائی۔', ne: 'भक्ति र आदरले चढाइएको पवित्र शराइ।' }) },
    { id: 'mem_flute', title: pick(lang, { en: 'Bamboo Flute by the River', as: 'লুইতৰ পাৰৰ বাঁহীৰ সুৰ', bn: 'নদীর পাড়ে বাঁশির সুর', hi: 'नदी किनारे बाँसुरी की धुन', pa: 'ਦਰਿਆ ਕੰਢੇ ਬੰਸਰੀ ਦੀ ਧੁਨ', ur: 'دریا کنارے بانسری کی دھن', ne: 'नदी किनारमा बाँसुरीको धुन' }), person: pick(lang, { en: 'Old friend', as: 'পুৰণি সংগী', bn: 'পুরনো বন্ধু', hi: 'पुराना मित्र', pa: 'ਪੁਰਾਣਾ ਮਿੱਤਰ', ur: 'پرانا دوست', ne: 'पुरानो साथी' }), category: 'Music & dance', period: pick(lang, { en: 'Evenings', as: 'গধূলি', bn: 'সন্ধ্যা', hi: 'शाम', pa: 'ਸ਼ਾਮ', ur: 'شام', ne: 'साँझ' }), image: 'assets/flute.jpg', story: pick(lang, { en: 'Gentle evening breeze carrying peaceful folk melodies.', as: 'ব্ৰহ্মপুত্ৰৰ শীতল বতাহত ভাহি অহা বাঁহীৰ শান্ত সুৰ।', bn: 'ব্রহ্মপুত্রের শীতল বাতাসে ভেসে আসা বাঁশির শান্ত সুর।', hi: 'ब्रह्मपुत्र की ठंडी हवा में तैरती बाँसुरी की शांत धुन।', pa: 'ਬ੍ਰਹਮਪੁੱਤਰ ਦੀ ਠੰਢੀ ਹਵਾ ਵਿੱਚ ਤੈਰਦੀ ਬੰਸਰੀ ਦੀ ਸ਼ਾਂਤ ਧੁਨ।', ur: 'برہم پتر کی ٹھنڈی ہوا میں تیرتی بانسری کی پرسکون دھن۔', ne: 'ब्रह्मपुत्रको शीतल हावामा तैरने बाँसुरीको शान्त धुन।' }) }
  ];

  const memories = rawMemories.length ? rawMemories : DEFAULT_FALLBACK_MEMORIES;
  const isCare = role === 'caregiver' || role === 'family' || role === 'asha';

  return `
    <style>
      .memory-animated-card {
        background: #ffffff;
        border: 1.5px solid #e2e8f0;
        border-radius: 22px;
        overflow: hidden;
        box-shadow: 0 4px 14px rgba(0,0,0,0.05);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        cursor: pointer;
        transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.28s ease, border-color 0.28s ease;
      }
      .memory-animated-card:hover {
        transform: translateY(-6px) scale(1.02);
        box-shadow: 0 16px 32px rgba(8, 55, 39, 0.14);
        border-color: #10b981;
      }
      .memory-animated-card .memory-hover-icon {
        display: inline-block;
        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .memory-animated-card:hover .memory-hover-icon {
        transform: scale(1.25) rotate(-6deg);
      }
      .memory-animated-card img {
        transition: transform 0.4s ease;
      }
      .memory-animated-card:hover img {
        transform: scale(1.04);
      }
      html[data-theme="twilight"] .memory-animated-card {
        background: #fefdfa !important;
        border-color: #eedbc2 !important;
        box-shadow: 0 4px 14px rgba(120, 53, 15, 0.08) !important;
      }
      html[data-theme="twilight"] .memory-animated-card:hover {
        border-color: #b45309 !important;
        box-shadow: 0 16px 32px rgba(120, 53, 15, 0.16) !important;
      }
      html[data-theme="twilight"] .memory-space__heading {
        background: linear-gradient(135deg, #fefbf3 0%, #faedd6 100%) !important;
        border-color: #eedbc2 !important;
        box-shadow: 0 4px 14px rgba(120, 53, 15, 0.08) !important;
      }
      html[data-theme="twilight"] .memory-space__heading h1,
      html[data-theme="twilight"] .memory-card-title {
        color: #78350f !important;
      }
      html[data-theme="twilight"] .memory-card-desc,
      html[data-theme="twilight"] .memory-space__heading p {
        color: #785a3c !important;
      }
      html[data-theme="twilight"] .memory-animated-card .btn-listen {
        background: #fef3c7 !important;
        border-color: #fde68a !important;
        color: #78350f !important;
      }
      html[data-theme="twilight"] .memory-animated-card .btn-view {
        background: #78350f !important;
        color: #ffffff !important;
      }
    </style>

    <section class="memory-space surface-page animate-fade" aria-labelledby="memories-title" style="max-width:960px;margin:0 auto;padding-bottom:36px;">
      <div class="memory-space__heading" style="display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg, #f4fbf6 0%, #e8f5ed 100%);border:1.5px solid #a3d9b2;border-radius:24px;padding:22px;margin-bottom:24px;box-shadow:0 4px 14px rgba(8,55,39,0.06);">
        <div style="display:flex;align-items:center;gap:14px;">
          <div style="width:54px;height:54px;border-radius:16px;background:var(--primary, #083727);color:#ffffff;display:flex;align-items:center;justify-content:center;font-size:26px;">
            📚
          </div>
          <div>
            <h1 id="memories-title" style="margin:0;font-size:1.6rem;font-weight:800;color:var(--primary, #083727);">
              ${isCare ? pick(lang, { en: `Memory Library for ${escape(patient?.preferredName || patient?.name || 'Loved One')}`, as: `${escape(patient?.preferredName || patient?.name || 'মৰমৰ জন')}ৰ স্মৃতি ভঁৰাল`, bn: `${escape(patient?.preferredName || patient?.name || 'প্রিয়জন')}এর স্মৃতি ভাণ্ডার`, hi: `${escape(patient?.preferredName || patient?.name || 'प्रियजन')} की स्मृति लाइब्रेरी`, pa: `${escape(patient?.preferredName || patient?.name || 'ਪਿਆਰੇ')} ਦੀ ਯਾਦ ਲਾਇਬ੍ਰੇਰੀ`, ur: `${escape(patient?.preferredName || patient?.name || 'پیارے')} کی یاد لائبریری`, ne: `${escape(patient?.preferredName || patient?.name || 'मायालु')}को स्मृति पुस्तकालय` }) : pick(lang, { en: 'Cherished Memories', as: 'সোণালী স্মৃতিৰ ভঁৰাল', bn: 'সোনালি স্মৃতির ভাণ্ডার', hi: 'सहेजी हुई यादें', pa: 'ਸੰਭਾਲੀਆਂ ਯਾਦਾਂ', ur: 'سنہری یادیں', ne: 'सुनौला सम्झनाहरू' })}
            </h1>
            <p style="margin:4px 0 0;font-size:0.92rem;color:var(--muted, #475569);">
              ${isCare ? pick(lang, { en: 'Preview what the patient sees. Preserved life stories and familiar family moments.', as: 'ৰোগীয়ে কি দেখে চাওক। সংৰক্ষিত জীৱন কাহিনী আৰু চিনাকি পাৰিবাৰিক মুহূৰ্ত।', bn: 'রোগী কী দেখে তা দেখুন। সংরক্ষিত জীবনকাহিনী ও চেনা পারিবারিক মুহূর্ত।', hi: 'रोगी क्या देखता है, देखें। संरक्षित जीवनकहानियाँ और जाने-पहचाने पारिवारिक पल।', pa: 'ਮਰੀਜ਼ ਕੀ ਦੇਖਦਾ ਹੈ, ਦੇਖੋ। ਸੰਭਾਲੀਆਂ ਜੀਵਨ-ਕਹਾਣੀਆਂ ਅਤੇ ਜਾਣੇ-ਪਛਾਣੇ ਪਰਿਵਾਰਕ ਪਲ।', ur: 'مریض کیا دیکھتا ہے، دیکھیں۔ محفوظ زندگی کی کہانیاں اور جانے پہچانے خاندانی لمحے۔', ne: 'बिरामीले के देख्छ हेर्नुहोस्। संरक्षित जीवनकथा र चिनेजानेका पारिवारिक क्षणहरू।' }) : pick(lang, { en: 'Tap any card to view and listen to your life stories.', as: 'যিকোনো স্মৃতি স্পৰ্শ কৰক আৰু পুৰণি কাহিনী শুনক।', bn: 'যেকোনো কার্ড ছুঁয়ে জীবনের গল্প দেখুন ও শুনুন।', hi: 'जीवन की कहानियाँ देखने और सुनने के लिए कोई भी कार्ड छुएँ।', pa: 'ਜੀਵਨ ਦੀਆਂ ਕਹਾਣੀਆਂ ਦੇਖਣ ਅਤੇ ਸੁਣਨ ਲਈ ਕੋਈ ਵੀ ਕਾਰਡ ਛੂਹੋ।', ur: 'زندگی کی کہانیاں دیکھنے اور سننے کے لیے کوئی بھی کارڈ چھوئیں۔', ne: 'जीवनका कथा हेर्न र सुन्न कुनै पनि कार्ड छुनुहोस्।' })}
            </p>
          </div>
        </div>
        ${isCare ? `<button class="primary-button" data-action="open-memory-form" style="padding:10px 18px;border-radius:12px;font-weight:800;background:#059669;border-color:#059669;cursor:pointer;">+ ${pick(lang, { en: 'Add Memory', as: 'স্মৃতি যোগ কৰক', bn: 'স্মৃতি যোগ করুন', hi: 'याद जोड़ें', pa: 'ਯਾਦ ਸ਼ਾਮਲ ਕਰੋ', ur: 'یاد شامل کریں', ne: 'सम्झना थप्नुहोस्' })}</button>` : ''}
      </div>

      <div class="memory-space__grid" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:20px;">
        ${memories.map(memory => {
          const badgeIcon = getMemoryBadgeIcon(memory);
          const narrationText = escape(memory.title + '. ' + (memory.story || memory.description || ''));
          return `
            <div class="memory-animated-card" tabindex="0" role="button" aria-label="${escape(memory.title)}">
              <div>
                <div style="height:190px;position:relative;overflow:hidden;background:#e2e8f0;border-top-left-radius:20px;border-top-right-radius:20px;">
                  <img src="${escape(memory.image)}" alt="${escape(memory.title)}" style="width:100%;height:100%;object-fit:cover;" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='assets/shitolpati.jpg';">
                  <div style="position:absolute;bottom:10px;left:12px;background:rgba(8,55,39,0.92);color:#ffffff;padding:5px 12px;border-radius:999px;font-size:0.8rem;font-weight:700;display:flex;align-items:center;gap:6px;box-shadow:0 2px 6px rgba(0,0,0,0.2);">
                    <span class="memory-hover-icon">${badgeIcon}</span>
                    <span>${escape(memory.period || memory.category || 'Cherished')}</span>
                  </div>
                </div>
                <div style="padding:18px;">
                  <div style="margin-bottom:6px;">
                    <h3 class="memory-card-title" style="margin:0;font-size:1.18rem;font-weight:800;color:var(--ink, #083727);">${escape(memory.title)}</h3>
                  </div>
                  <p class="memory-card-desc" style="margin:0 0 12px;font-size:0.88rem;color:var(--muted, #475569);line-height:1.45;">${escape(memory.story || memory.description || 'A cherished family memory.')}</p>
                </div>
              </div>
              <div style="padding:0 18px 18px;display:flex;gap:10px;">
                <button class="btn btn-secondary btn-listen" data-action="speak-msg" data-text="${narrationText}" style="flex:1;border-radius:12px;font-weight:800;padding:10px 12px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-size:0.86rem;background:#f0fdf4;border:1.5px solid #86efac;color:#166534;cursor:pointer;">
                  <span>▶</span> ${pick(lang, { en: 'Listen', as: 'শুনক', bn: 'শুনুন', hi: 'सुनें', pa: 'ਸੁਣੋ', ur: 'سنیں', ne: 'सुन्नुहोस्' })}
                </button>
                <button class="btn btn-primary btn-view" data-action="open-memory" data-memory-id="${escape(memory.id)}" style="flex:1;border-radius:12px;font-weight:800;padding:10px 12px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-size:0.86rem;background:#083727;color:#ffffff;border:none;cursor:pointer;">
                  <span>📖</span> ${pick(lang, { en: 'View', as: 'চাওক', bn: 'দেখুন', hi: 'देखें', pa: 'ਦੇਖੋ', ur: 'دیکھیں', ne: 'हेर्नुहोस्' })}
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </section>
  `;
}
