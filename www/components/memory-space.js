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

const FLAT_TO_WATERCOLOR = {
  'assets/placeholder.jpg': 'assets/tea-cup.jpg'
};

const CATEGORY_L10N = {
  'Family memories': { en: 'Family memories', as: 'পৰিয়ালৰ স্মৃতি', bn: 'পারিবারিক স্মৃতি', hi: 'पारिवारिक यादें', pa: 'ਪਰਿਵਾਰਕ ਯਾਦਾਂ', ur: 'خاندانی یادیں', ne: 'पारिवारिक सम्झनाहरू' },
  'Everyday moments': { en: 'Everyday moments', as: 'দৈনন্দিন মুহূৰ্ত', bn: 'দৈনন্দিন মুহূর্ত', hi: 'रोज़मर्रा के पल', pa: 'ਰੋਜ਼ਾਨਾ ਪਲ', ur: 'روزمرہ لمحات', ne: 'दैनिक पलहरू' },
  'Celebrations': { en: 'Celebrations', as: 'উৎসৱ-পাৰ্বণ', bn: 'উৎসব ও আনন্দ', hi: 'उत्सव और जश्न', pa: 'ਜਸ਼ਨ ਅਤੇ ਤਿਉਹਾਰ', ur: 'تقریبات و جشن', ne: 'उत्सव र खुसियाली' },
  'Festivals': { en: 'Festivals', as: 'বিহু আৰু উৎসৱ', bn: 'উৎসব', hi: 'त्योहार', pa: 'ਤਿਉਹਾਰ', ur: 'تہوار', ne: 'चाडपर्व' },
  'Rituals': { en: 'Rituals', as: 'পৰম্পৰা', bn: 'ঐতিহ্য ও আচার', hi: 'परंपरा और रीति', pa: 'ਰਸਮਾਂ ਤੇ ਰੀਤਾਂ', ur: 'رسومات و روایات', ne: 'परम्परा र संस्कार' },
  'Traditions': { en: 'Traditions', as: 'পৰম্পৰা', bn: 'ঐতিহ্য', hi: 'परंपराएं', pa: 'ਪਰੰਪਰਾਵਾਂ', ur: 'روایات', ne: 'परम्पराहरू' },
  'Handcrafts': { en: 'Handcrafts', as: 'হস্তশিল্প', bn: 'হস্তশিল্প', hi: 'हस्तशिल्प', pa: 'ਦਸਤਕਾਰੀ', ur: 'دستکاری', ne: 'हस्तकला' },
  'Music & dance': { en: 'Music & dance', as: 'গীত-নৃত্য', bn: 'গান ও নাচ', hi: 'संगीत और नृत्य', pa: 'ਸੰਗੀਤ ਤੇ ਨਾਚ', ur: 'موسیقی و رقص', ne: 'संगीत र नृत्य' }
};

const STARTER_MEMORY_L10N = {
  home: {
    image: 'assets/shitolpati.jpg',
    title: { en: 'Childhood Home in Tezpur', as: 'তেজপুৰৰ পুৰণি ঘৰ', bn: 'তেজপুরের পুরনো বাড়ি', hi: 'तेज़पुर में बचपन का घर', pa: 'ਤੇਜ਼ਪੁਰ ਵਿੱਚ ਬਚਪਨ ਦਾ ਘਰ', ur: 'تیزپور میں بچپن کا گھر', ne: 'तेजपुरमा बाल्यकालको घर' },
    person: { en: 'Parents & Grandparents', as: 'আইতা আৰু দেউতা', bn: 'বাবা-মা ও দাদু-দিদা', hi: 'माता-पिता और दादा-दादी', pa: 'ਮਾਪੇ ਅਤੇ ਦਾਦਾ-ਦਾਦੀ', ur: 'والدین اور دادا دادی', ne: 'बुबाआमा र हजुरबुबाआमा' },
    category: 'Family memories',
    period: '1962',
    story: { en: 'The cool veranda where we sat on woven shitolpati mats sharing childhood tales.', as: 'শীতলপাটীত বহি আইতাৰ সাধু শুনা সেই মৰমৰ চোতালখন।', bn: 'শীতলপাটিতে বসে গল্প শোনা সেই সুন্দর বিকেলগুলো।', hi: 'शीतलपाटी की चटाई पर बैठकर बचपन की कहानियाँ सुनने के वे सुंदर दिन।', pa: 'ਸ਼ੀਤਲਪਾਟੀ ਦੀਆਂ ਚਟਾਈਆਂ ਉੱਤੇ ਬੈਠ ਕੇ ਬਚਪਨ ਦੀਆਂ ਕਹਾਣੀਆਂ ਸੁਣਨ ਦੇ ਉਹ ਸੁੰਦਰ ਦਿਨ।', ur: 'شیتل پاٹی کی چٹائیوں پر بیٹھ کر بچپن کی کہانیاں سننے کے وہ خوبصورت دن۔', ne: 'शितलपाटीका चटाईमा बसेर बाल्यकालका कथा सुनेका ती सुन्दर दिनहरू।' }
  },
  tea: {
    image: 'assets/tea-cup.jpg',
    title: { en: 'Morning Red Tea Ritual', as: 'ৰাতিপুৱাৰ লাল চাহ', bn: 'সকালের লাল চা', hi: 'सुबह की लाल चाय', pa: 'ਸਵੇਰ ਦੀ ਲਾਲ ਚਾਹ', ur: 'صبح کی لال چائے', ne: 'बिहानको रातो चिया' },
    person: { en: 'Our family', as: 'আমাৰ পৰিয়াল', bn: 'আমাদের পরিবার', hi: 'हमारा परिवार', pa: 'ਸਾਡਾ ਪਰਿਵਾਰ', ur: 'ہمارا خاندان', ne: 'हाम्रो परिवार' },
    category: 'Everyday moments',
    period: { en: 'Every morning', as: 'প্ৰতিপুৱা', bn: 'প্রতিদিন সকালে', hi: 'हर सुबह', pa: 'ਹਰ ਸਵੇਰ', ur: 'ہر صبح', ne: 'हरेक बिहान' },
    story: { en: 'A warm cup of ginger red tea brewed fresh at sunrise on the porch.', as: 'ৰাতিপুৱাৰ আদা দিয়া গৰম ৰঙা চাহৰ সুবাস আৰু ঘৰুৱা আড্ডা।', bn: 'ভোরে তাজা আদা দেওয়া গরম লাল চায়ের সুবাস আর বাড়ির গল্প।', hi: 'सूर्योदय पर ताज़ा अदरक वाली गर्म लाल चाय की खुशबू और सुकून।', pa: 'ਸੂਰਜ ਚੜ੍ਹਦੇ ਤਾਜ਼ਾ ਅਦਰਕ ਵਾਲੀ ਗਰਮ ਲਾਲ ਚਾਹ ਦੀ ਖੁਸ਼ਬੂ।', ur: 'طلوع آفتاب پر تازہ ادرک والی گرم لال چائے کی خوشبو۔', ne: 'सूर्योदयमा ताजा अदुवा हालेको तातो रातो चियाको बास्ना।' }
  },
  japi: {
    image: 'assets/japi.jpg',
    title: { en: 'The Decorated Japi', as: 'বিহুৰ সোণালী জাপি', bn: 'বিহুর সোনালি জাপি', hi: 'सजी हुई जापी', pa: 'ਸਜੀ ਹੋਈ ਜਾਪੀ', ur: 'سجی ہوئی جاپی', ne: 'सिँगारिएको जापी' },
    person: { en: 'Elder Brother', as: 'ককাইদেউ', bn: 'বড় ভাই', hi: 'बड़े भाई', pa: 'ਵੱਡਾ ਭਰਾ', ur: 'بڑا بھائی', ne: 'दाजु' },
    category: 'Festivals',
    period: { en: 'Spring', as: 'বসন্ত', bn: 'বসন্ত', hi: 'वसंत', pa: 'ਬਸੰਤ', ur: 'بہار', ne: 'वसन्त' },
    story: { en: 'Handcrafted cane and palm leaves welcoming spring blessings and warm sun.', as: 'প্ৰেম আৰু শ্ৰদ্ধাৰে সজোৱা অসমৰ চেনেহৰ জাপি আৰু বসন্তৰ আদৰণি।', bn: 'ভালোবাসা ও শ্রদ্ধায় সাজানো আসামের প্রিয় জাপি ও বসন্তের বরণ।', hi: 'प्रेम और श्रद्धा से सजाई असम की प्यारी जापी और वसंत का स्वागत।', pa: 'ਪਿਆਰ ਅਤੇ ਸ਼ਰਧਾ ਨਾਲ ਸਜਾਈ ਅਸਾਮ ਦੀ ਪਿਆਰੀ ਜਾਪੀ ਅਤੇ ਬਸੰਤ ਦਾ ਸੁਆਗਤ।', ur: 'محبت اور عقیدت سے سجائی آسام کی پیاری جاپی اور بہار کا استقبال۔', ne: 'माया र श्रद्धाले सिँगारिएको असमको प्यारो जापी र वसन्तको स्वागत।' }
  },
  xorai: {
    image: 'assets/xorai.jpg',
    title: { en: 'The Shining Brass Xorai', as: 'পিতলৰ উজ্জ্বল শৰাই', bn: 'পেতলের উজ্জ্বল শরাই', hi: 'चमकती पीतल की शराई', pa: 'ਚਮਕਦੀ ਪਿੱਤਲ ਦੀ ਸ਼ਰਾਈ', ur: 'چمکتی پیتل کی شرائی', ne: 'टिलपिलाउने पित्तलको शराइ' },
    person: { en: 'Mother', as: 'মা', bn: 'মা', hi: 'माँ', pa: 'ਮਾਂ', ur: 'ماں', ne: 'आमा' },
    category: 'Rituals',
    period: { en: 'Festivals', as: 'উৎসৱ', bn: 'উৎসব', hi: 'त्योहार', pa: 'ਤਿਉਹਾਰ', ur: 'تہوار', ne: 'चाडपर्व' },
    story: { en: 'Offered with betel nut and woven gamosa with quiet evening devotion.', as: 'ভক্তি আৰু আদৰেৰে তামোল-পাণ আৰু গামোচাৰে সজোৱা পবিত্ৰ শৰাই।', bn: 'ভক্তি ও আদরে পান-সুপারি ও গামছা দিয়ে সাজানো পবিত্র শরাই।', hi: 'भक्ति और आदर से पान-सुपारी और गमोसा के साथ अर्पित पवित्र शराई।', pa: 'ਸ਼ਰਧਾ ਅਤੇ ਸਤਿਕਾਰ ਨਾਲ ਪਾਨ-ਸੁਪਾਰੀ ਤੇ ਗਮੋਸਾ ਸਮੇਤ ਭੇਟ ਕੀਤੀ ਪਵਿੱਤਰ ਸ਼ਰਾਈ।', ur: 'عقیدت اور احترام سے پان سپاری اور گموسا کے ساتھ پیش کی گئی مقدس شرائی۔', ne: 'भक्ति र आदरले पान-सुपारी र गमोसासहित चढाइएको पवित्र शराइ।' }
  },
  gamosa: {
    image: 'assets/gamosa.jpg',
    title: { en: 'Handwoven Gamosa Gift', as: 'হাতত বোৱা গামোচা', bn: 'হাতে বোনা গামছা উপহার', hi: 'हाथ से बुना गमोसा उपहार', pa: 'ਹੱਥ ਨਾਲ ਬੁਣਿਆ ਗਮੋਸਾ ਤੋਹਫ਼ਾ', ur: 'ہاتھ سے بُنا گموسا تحفہ', ne: 'हातले बुनेको गमोसा उपहार' },
    person: { en: 'Aunties & Neighbours', as: 'আইতা-পেহীহঁত', bn: 'পিসি ও প্রতিবেশীরা', hi: 'बुआ और पड़ोसी', pa: 'ਭੂਆ ਅਤੇ ਗੁਆਂਢੀ', ur: 'پھوپھی اور پڑوسی', ne: 'फुपू र छिमेकीहरू' },
    category: 'Handcrafts',
    period: { en: 'Bihu mornings', as: 'বিহুৰ পুৱা', bn: 'বিহুর সকাল', hi: 'बिहू की सुबह', pa: 'ਬਿਹੂ ਦੀ ਸਵੇਰ', ur: 'بیہو کی صبح', ne: 'बिहुको बिहान' },
    story: { en: 'White cotton woven on the family loom with bright red floral borders for loved ones.', as: 'তাঁতশালত ৰঙা ফুলেৰে বৈ উলিওৱা মৰমৰ বিহুৱান গামোচা।', bn: 'তাঁতে লাল ফুলের নকশায় বোনা ভালোবাসার বিহুয়ান গামছা।', hi: 'घर के करघे पर लाल फूलों की किनारी से बुना अपनापन भरा गमोसा।', pa: 'ਘਰ ਦੀ ਖੱਡੀ ਉੱਤੇ ਲਾਲ ਫੁੱਲਾਂ ਦੀ ਕਿਨਾਰੀ ਨਾਲ ਬੁਣਿਆ ਪਿਆਰ ਭਰਿਆ ਗਮੋਸਾ।', ur: 'گھر کے کھڈی پر سرخ پھولوں کے حاشیہ سے بُنا محبت بھرا گموسا۔', ne: 'घरको तानमा रातो फूलको बुट्टा हालेर बुनेको मायाको गमोसा।' }
  },
  dhol: {
    image: 'assets/dhol.jpg',
    title: { en: 'Bihu Drum & Spring Dance', as: 'ব’হাগ বিহুৰ আনন্দ', bn: 'বোহাগ বিহুর আনন্দ', hi: 'बिहू ढोल और वसंत नृत्य', pa: 'ਬਿਹੂ ਢੋਲ ਅਤੇ ਬਸੰਤ ਨਾਚ', ur: 'بیہو ڈھول اور بہار کا رقص', ne: 'बिहु ढोल र वसन्त नृत्य' },
    person: { en: 'Village circle', as: 'গাঁৱৰ বিহুৱা দল', bn: 'গ্রামের বিহু দল', hi: 'गाँव की बिहू मंडली', pa: 'ਪਿੰਡ ਦੀ ਬਿਹੂ ਮੰਡਲੀ', ur: 'گاؤں کی بیہو منڈلی', ne: 'गाउँको बिहु टोली' },
    category: 'Music & dance',
    period: { en: 'Bohag Bihu', as: 'ব’হাগ বিহু', bn: 'বোহাগ বিহু', hi: 'बोहाग বিহू', pa: 'ਬੋਹਾਗ ਬਿਹੂ', ur: 'بوہاگ بیہو', ne: 'बोहाग बिहु' },
    story: { en: 'The joyful beat of the dhol and the sweet scent of blooming kopou orchids.', as: 'ঢোলৰ মাত আৰু গছত ফুলি থকা কপৌ ফুলৰ মিঠা সুবাস।', bn: 'ঢোলের ছন্দ আর ডালে ফোটা কপৌ ফুলের মিষ্টি সুবাস।', hi: 'ढोल की आनंदमयी थाप और खिले कोपोउ फूलों की मीठी खुशबू।', pa: 'ਢੋਲ ਦੀ ਖੁਸ਼ੀ ਭਰੀ ਥਾਪ ਅਤੇ ਖਿੜੇ ਕੋਪੋਉ ਫੁੱਲਾਂ ਦੀ ਮਿੱਠੀ ਖੁਸ਼ਬੂ।', ur: 'ڈھول کی خوشی بھری تھاپ اور کھلے کوپو پھولوں کی میٹھی خوشبو۔', ne: 'ढोलको रमाइलो ताल र फुलेको कोपोउ फूलको मीठो बास्ना।' }
  },
  flute: {
    image: 'assets/flute.jpg',
    title: { en: 'Bamboo Flute by the River', as: 'ব্ৰহ্মপুত্ৰ পাৰৰ বাঁহী', bn: 'নদীর ধারে বাঁশির সুর', hi: 'नदी किनारे बाँसुरी की धुन', pa: 'ਦਰਿਆ ਕੰਢੇ ਬੰਸਰੀ ਦੀ ਧੁਨ', ur: 'ندی کنارے بانسری کی دھن', ne: 'नदी किनारको बाँसुरी धुन' },
    person: { en: 'Childhood friend', as: 'সৰুকালৰ বন্ধু', bn: 'ছোটবেলার বন্ধু', hi: 'बचपन का मित्र', pa: 'ਬਚਪਨ ਦਾ ਮਿੱਤਰ', ur: 'بچپن کا دوست', ne: 'बाल्यकालको साथी' },
    category: 'Music & dance',
    period: { en: 'Quiet evenings', as: 'গধূলি সময়ত', bn: 'শান্ত সন্ধ্যায়', hi: 'शांत शाम को', pa: 'ਸ਼ਾਂਤ ਸ਼ਾਮ ਨੂੰ', ur: 'پرسکون شام کو', ne: 'शान्त साँझमा' },
    story: { en: 'Soft bamboo flute melodies drifting gently across pink lotus ponds at twilight.', as: 'পদুম পুখুৰীৰ পাৰেদি ভাঁহি অহা বাঁহীৰ মৃদু আৰু শান্ত সুৰ।', bn: 'পদ্মপুকুরের ওপর দিয়ে ভেসে আসা বাঁশির মৃদু শান্ত সুর।', hi: 'कमल सरोवर के ऊपर से बहती बाँसुरी की मीठी और शांत तान।', pa: 'ਕਮਲ ਤਲਾਅ ਦੇ ਉੱਪਰੋਂ ਵਹਿੰਦੀ ਬੰਸਰੀ ਦੀ ਮਿੱਠੀ ਅਤੇ ਸ਼ਾਂਤ ਧੁਨ।', ur: 'کنول کے تالاب پر تیرتی بانسری کی میٹھی اور پرسکون دھن۔', ne: 'कमल पोखरीमाथि बग्ने बाँसुरीको मीठो र शान्त धुन।' }
  },
  shankha: {
    image: 'assets/shankha.jpg',
    title: { en: 'The Morning Conch & Diya', as: 'পুৱাৰ শংখ আৰু চাকি', bn: 'প্রভাতের শঙ্খ ও প্রদীপ', hi: 'सुबह का शंख और दीया', pa: 'ਸਵੇਰ ਦਾ ਸ਼ੰਖ ਅਤੇ ਦੀਵਾ', ur: 'صبح کا شنکھ اور دیا', ne: 'बिहानको शङ्ख र दियो' },
    person: { en: 'Mother', as: 'মা', bn: 'মা', hi: 'माँ', pa: 'ਮਾਂ', ur: 'ماں', ne: 'आमा' },
    category: 'Rituals',
    period: { en: 'Every dawn', as: 'প্ৰতি পুৱা', bn: 'প্রতি ভোরে', hi: 'हर भोर', pa: 'ਹਰ ਸਵੇਰ', ur: 'ہر صبح', ne: 'हरेक बिहान' },
    story: { en: 'Fresh marigolds and a warm earthen diya welcoming calm blessings at sunrise.', as: 'নাৰ্জী ফুল আৰু মাটিৰ চাকিৰ পোহৰত আৰম্ভ হোৱা পবিত্ৰ পুৱা।', bn: 'গাঁদা ফুল ও মাটির প্রদীপের আলোয় শুরু হওয়া পবিত্র সকাল।', hi: 'गेंदे के फूलों और मिट्टी के दीये की रोशनी में भोर का पावन स्वागत।', pa: 'ਗੈਂਦੇ ਦੇ ਫੁੱਲਾਂ ਅਤੇ ਮਿੱਟੀ ਦੇ ਦੀਵੇ ਦੀ ਰੌਸ਼ਨੀ ਵਿੱਚ ਸਵੇਰ ਦਾ ਪਵਿੱਤਰ ਸੁਆਗਤ।', ur: 'گیندے کے پھولوں اور مٹی کے دیے کی روشنی میں صبح کا پاکیزہ آغاز۔', ne: 'सयपत्री फूल र माटोको दियोको उज्यालोमा सुरु हुने पवित्र बिहानी।' }
  }
};

function starterMemoryKey(id) {
  const s = String(id || '').toLowerCase();
  if (s === 'memory_home' || s === 'mem_home') return 'home';
  if (s === 'memory_tea' || s === 'mem_tea') return 'tea';
  if (s === 'memory_japi' || s === 'mem_japi') return 'japi';
  if (s === 'memory_xorai' || s === 'mem_xorai') return 'xorai';
  if (s === 'memory_gamosa' || s === 'mem_gamosa') return 'gamosa';
  if (s === 'memory_dhol' || s === 'mem_dhol' || s === 'mem_bihu') return 'dhol';
  if (s === 'mem_flute' || s === 'memory_flute') return 'flute';
  if (s === 'mem_shankha' || s === 'memory_shankha') return 'shankha';
  return null;
}

export function localizeMemory(memory, lang) {
  if (!memory || typeof memory !== 'object') return memory;
  const code = normLang(lang || 'en');
  const key = starterMemoryKey(memory.id);
  const spec = key ? STARTER_MEMORY_L10N[key] : null;
  const rawImg = memory.image || memory.photoUrl || 'assets/tea-cup.jpg';
  const cleanImage = spec ? spec.image : (FLAT_TO_WATERCOLOR[rawImg] || rawImg);
  const rawCat = memory.category || 'Family memories';
  const catText = CATEGORY_L10N[rawCat] ? pick(code, CATEGORY_L10N[rawCat]) : rawCat;
  if (!spec) {
    return {
      ...memory,
      image: cleanImage,
      rawCategory: rawCat,
      category: catText,
      period: memory.period || pick(code, { en: 'Family album', as: 'পৰিয়ালৰ এলবাম', bn: 'পারিবারিক অ্যালবাম', hi: 'पारिवारिक एल्बम', pa: 'ਪਰਿਵਾਰਕ ਐਲਬਮ', ur: 'خاندانی البم', ne: 'पारिवारिक एल्बम' })
    };
  }
  const periodText = typeof spec.period === 'string' ? spec.period : pick(code, spec.period);
  return {
    ...memory,
    image: cleanImage,
    rawCategory: spec.category,
    title: pick(code, spec.title),
    person: pick(code, spec.person),
    category: pick(code, CATEGORY_L10N[spec.category] || { en: spec.category }),
    period: periodText,
    story: pick(code, spec.story)
  };
}

export function renderMemorySpace(state) {
  const role = state.profile?.role || 'elder';
  const lang = normLang(state?.preferences?.language || 'en');
  const patientId = state.selectedPatientId || state.profile?.id || 'elder_001';
  const patient = patientFor(state.careRecords, patientId);
  const rawMemories = memoriesFor(state.careRecords, patientId);

  const DEFAULT_FALLBACK_MEMORIES = ['home', 'tea', 'japi', 'xorai', 'gamosa', 'dhol', 'flute', 'shankha'].map((k) => ({
    id: `mem_${k}`,
    ...localizeMemory({ id: `mem_${k}` }, lang)
  }));

  const memories = (rawMemories.length ? rawMemories : DEFAULT_FALLBACK_MEMORIES).map((m) => localizeMemory(m, lang));
  const activeFilter = state.memoryFilterCategory || 'all';
  const uniqueCats = [...new Set(memories.map((m) => m.rawCategory || 'Family memories'))];
  const filteredMemories = activeFilter === 'all' ? memories : memories.filter((m) => (m.rawCategory || 'Family memories') === activeFilter);
  const isCare = role === 'caregiver' || role === 'family' || role === 'asha';
  const allLabel = pick(lang, { en: 'All Stories', as: 'সকলো কাহিনী', bn: 'সব গল্প', hi: 'सभी कहानियाँ', pa: 'ਸਾਰੀਆਂ ਕਹਾਣੀਆਂ', ur: 'تمام کہانیاں', ne: 'सबै कथाहरू' });
  const withLabel = pick(lang, { en: 'With', as: 'সৈতে', bn: 'সাথে', hi: 'साथ', pa: 'ਨਾਲ', ur: 'ساتھ', ne: 'सँग' });

  return `
    <style>
      .memory-filter-bar {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        margin: 0 0 22px;
      }
      .memory-filter-pill {
        min-height: 40px;
        padding: 7px 15px;
        border-radius: 999px;
        border: 1.5px solid var(--line, #cad9d0);
        background: var(--surface-solid, #ffffff);
        color: var(--ink, #12251e);
        font-size: 0.84rem;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.2s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .memory-filter-pill:hover {
        border-color: var(--primary, #083727);
        transform: translateY(-1px);
      }
      .memory-filter-pill.is-active {
        background: var(--primary, #083727);
        border-color: var(--primary, #083727);
        color: #ffffff;
        box-shadow: 0 4px 12px rgba(8, 55, 39, 0.18);
      }
      .memory-animated-card {
        background: var(--surface-solid, #ffffff);
        border: 1.5px solid var(--line, #d5e2da);
        border-radius: 24px;
        overflow: hidden;
        box-shadow: 0 4px 18px rgba(8, 55, 39, 0.06);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        cursor: pointer;
        transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease, border-color 0.28s ease;
      }
      .memory-animated-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 18px 34px rgba(8, 55, 39, 0.13);
        border-color: #10b981;
      }
      .memory-art-frame {
        position: relative;
        aspect-ratio: 16 / 10;
        overflow: hidden;
        background: #f3ede2;
      }
      .memory-art-frame::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, transparent 58%, rgba(8, 34, 24, 0.34) 100%);
        pointer-events: none;
      }
      .memory-animated-card img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .memory-animated-card:hover img {
        transform: scale(1.045);
      }
      .memory-animated-card .memory-hover-icon {
        display: inline-block;
        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .memory-animated-card:hover .memory-hover-icon {
        transform: scale(1.22) rotate(-6deg);
      }
      .memory-period-chip {
        position: absolute;
        bottom: 12px;
        left: 12px;
        z-index: 2;
        background: rgba(255, 253, 249, 0.94);
        backdrop-filter: blur(8px);
        color: #083727;
        padding: 5px 12px;
        border-radius: 999px;
        font-size: 0.78rem;
        font-weight: 800;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
      }
      .memory-cat-tag {
        position: absolute;
        top: 12px;
        right: 12px;
        z-index: 2;
        background: rgba(8, 55, 39, 0.84);
        backdrop-filter: blur(8px);
        color: #ecfdf5;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 700;
      }
      html[data-theme="twilight"] .memory-animated-card {
        background: #fefdfa !important;
        border-color: #eedbc2 !important;
        box-shadow: 0 6px 18px rgba(120, 53, 15, 0.09) !important;
      }
      html[data-theme="twilight"] .memory-animated-card:hover {
        border-color: #b45309 !important;
        box-shadow: 0 18px 34px rgba(120, 53, 15, 0.18) !important;
      }
      html[data-theme="twilight"] .memory-space__heading {
        background: linear-gradient(135deg, #fefbf3 0%, #faedd6 100%) !important;
        border-color: #eedbc2 !important;
        box-shadow: 0 4px 16px rgba(120, 53, 15, 0.09) !important;
      }
      html[data-theme="twilight"] .memory-space__heading h1,
      html[data-theme="twilight"] .memory-card-title {
        color: #78350f !important;
      }
      html[data-theme="twilight"] .memory-card-desc,
      html[data-theme="twilight"] .memory-space__heading p {
        color: #785a3c !important;
      }
      html[data-theme="twilight"] .memory-period-chip {
        color: #78350f !important;
      }
      html[data-theme="twilight"] .memory-cat-tag {
        background: rgba(120, 53, 15, 0.88) !important;
        color: #fef3c7 !important;
      }
      html[data-theme="twilight"] .memory-filter-pill.is-active {
        background: #78350f !important;
        border-color: #78350f !important;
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

    <section class="memory-space surface-page animate-fade" aria-labelledby="memories-title" style="max-width:980px;margin:0 auto;padding-bottom:44px;">
      <div class="memory-space__heading" style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;background:linear-gradient(135deg, #f3faf5 0%, #e5f3ea 100%);border:1.5px solid #b6dec3;border-radius:26px;padding:24px;margin-bottom:20px;box-shadow:0 6px 20px rgba(8,55,39,0.06);">
        <div style="display:flex;align-items:center;gap:16px;">
          <div style="width:56px;height:56px;border-radius:18px;background:var(--primary, #083727);color:#ffffff;display:flex;align-items:center;justify-content:center;font-size:28px;box-shadow:0 4px 12px rgba(8,55,39,0.2);flex-shrink:0;">
            📖
          </div>
          <div>
            <h1 id="memories-title" style="margin:0;font-size:1.65rem;font-weight:800;color:var(--primary, #083727);font-family:var(--font-warm);">
              ${isCare ? pick(lang, { en: `Memory Studio for ${escape(patient?.preferredName || patient?.name || 'Loved One')}`, as: `${escape(patient?.preferredName || patient?.name || 'মৰমৰ জন')}ৰ স্মৃতি ষ্টুডিঅ’`, bn: `${escape(patient?.preferredName || patient?.name || 'প্রিয়জন')}এর স্মৃতি স্টুডিও`, hi: `${escape(patient?.preferredName || patient?.name || 'प्रियजन')} का स्मृति स्टूडियो`, pa: `${escape(patient?.preferredName || patient?.name || 'ਪਿਆਰੇ')} ਦਾ ਯਾਦ ਸਟੂਡੀਓ`, ur: `${escape(patient?.preferredName || patient?.name || 'پیارے')} کا یاد اسٹوڈیو`, ne: `${escape(patient?.preferredName || patient?.name || 'मायालु')}को स्मृति स्टुडियो` }) : pick(lang, { en: 'My Stories & Cherished Memories', as: 'মোৰ কাহিনী আৰু সোণালী স্মৃতি', bn: 'আমার গল্প ও সোনালি স্মৃতি', hi: 'मेरी कहानियाँ और सहेजी यादें', pa: 'ਮੇਰੀਆਂ ਕਹਾਣੀਆਂ ਅਤੇ ਸੰਭਾਲੀਆਂ ਯਾਦਾਂ', ur: 'میری کہانیاں اور سنہری یادیں', ne: 'मेरा कथा र सुनौला सम्झनाहरू' })}
            </h1>
            <p style="margin:4px 0 0;font-size:0.94rem;color:var(--muted, #475569);">
              ${isCare ? pick(lang, { en: 'Curate watercolor storybooks and warm family voice prompts.', as: 'পৰিয়ালৰ কাহিনী আৰু চিনাকি স্মৃতি ইয়াত সজাই ৰাখক।', bn: 'পরিবারের গল্প ও চেনা স্মৃতি এখানে সাজিয়ে রাখুন।', hi: 'पारिवारिक कहानियाँ और जानी-पहचानी यादें यहाँ संजोकर रखें।', pa: 'ਪਰਿਵਾਰ ਦੀਆਂ ਕਹਾਣੀਆਂ ਅਤੇ ਜਾਣੀਆਂ ਯਾਦਾਂ ਇੱਥੇ ਸੰਭਾਲੋ।', ur: 'خاندانی کہانیاں اور جانی پہچانی یادیں یہاں سنبھال کر رکھیں۔', ne: 'परिवारका कथा र चिनेका सम्झनाहरू यहाँ सजाएर राख्नुहोस्।' }) : pick(lang, { en: 'Tap any storybook painting to read gently or listen aloud.', as: 'যিকোনো চিত্ৰ স্পৰ্শ কৰি গল্প পঢ়ক বা মিঠাকৈ শুনক।', bn: 'যেকোনো ছবি ছুঁয়ে গল্প পড়ুন বা শান্ত কণ্ঠে শুনুন।', hi: 'कोई भी कहानी पढ़ने या सुनने के लिए चित्र पर टैप करें।', pa: 'ਕੋਈ ਵੀ ਕਹਾਣੀ ਪੜ੍ਹਨ ਜਾਂ ਸੁਣਨ ਲਈ ਤਸਵੀਰ ਛੂਹੋ।', ur: 'کوئی بھی کہانی پڑھنے یا سننے کے لیے تصویر کو چھوئیں۔', ne: 'कुनै पनि कथा पढ्न वा सुन्न चित्रमा छुनुहोस्।' })}
            </p>
          </div>
        </div>
        ${isCare ? `<button class="primary-button" data-action="open-memory-form" style="padding:11px 20px;border-radius:14px;font-weight:800;cursor:pointer;">+ ${pick(lang, { en: 'Add Memory', as: 'স্মৃতি যোগ কৰক', bn: 'স্মৃতি যোগ করুন', hi: 'याद जोड़ें', pa: 'ਯਾਦ ਸ਼ਾਮਲ ਕਰੋ', ur: 'یاد شامل کریں', ne: 'सम्झना थप्नुहोस्' })}</button>` : ''}
      </div>

      ${uniqueCats.length > 1 ? `
      <div class="memory-filter-bar" role="group" aria-label="${allLabel}">
        <button class="memory-filter-pill ${activeFilter === 'all' ? 'is-active' : ''}" data-action="filter-memory-category" data-value="all">${allLabel}</button>
        ${uniqueCats.map((rawCat) => `
          <button class="memory-filter-pill ${activeFilter === rawCat ? 'is-active' : ''}" data-action="filter-memory-category" data-value="${escape(rawCat)}">
            ${escape(CATEGORY_L10N[rawCat] ? pick(lang, CATEGORY_L10N[rawCat]) : rawCat)}
          </button>
        `).join('')}
      </div>
      ` : ''}

      <div class="memory-space__grid" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:22px;">
        ${filteredMemories.map(memory => {
          const badgeIcon = getMemoryBadgeIcon(memory);
          const narrationText = escape(memory.title + '. ' + (memory.story || memory.description || ''));
          return `
            <article class="memory-animated-card" aria-label="${escape(memory.title)}">
              <div>
                <div class="memory-art-frame">
                  <img src="${escape(memory.image)}" alt="${escape(memory.title)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='assets/shitolpati.jpg';">
                  <span class="memory-cat-tag">${escape(memory.category || '')}</span>
                  <div class="memory-period-chip">
                    <span class="memory-hover-icon">${badgeIcon}</span>
                    <span>${escape(memory.period || memory.category || '')}</span>
                  </div>
                </div>
                <div style="padding:18px 20px 10px;">
                  <h3 class="memory-card-title" style="margin:0 0 6px;font-size:1.2rem;font-weight:800;color:var(--ink, #083727);font-family:var(--font-warm);">${escape(memory.title)}</h3>
                  ${memory.person ? `<div style="font-size:0.78rem;font-weight:700;color:#059669;margin-bottom:8px;">${withLabel}: ${escape(memory.person)}</div>` : ''}
                  <p class="memory-card-desc" style="margin:0;font-size:0.9rem;color:var(--muted, #475569);line-height:1.5;">${escape(memory.story || memory.description || '')}</p>
                </div>
              </div>
              <div style="padding:12px 20px 20px;display:flex;gap:10px;">
                <button class="btn btn-secondary btn-listen" data-action="speak-msg" data-text="${narrationText}" style="flex:1;min-height:48px;border-radius:14px;font-weight:800;padding:10px 12px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-size:0.88rem;background:#f0fdf4;border:1.5px solid #86efac;color:#166534;cursor:pointer;">
                  <span>🔊</span> ${pick(lang, { en: 'Listen', as: 'শুনক', bn: 'শুনুন', hi: 'सुनें', pa: 'ਸੁਣੋ', ur: 'سنیں', ne: 'सुन्नुहोस्' })}
                </button>
                <button class="btn btn-primary btn-view" data-action="open-memory" data-memory-id="${escape(memory.id)}" style="flex:1;min-height:48px;border-radius:14px;font-weight:800;padding:10px 12px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-size:0.88rem;background:#083727;color:#ffffff;border:none;cursor:pointer;">
                  <span>📖</span> ${pick(lang, { en: 'Read Story', as: 'পঢ়ক', bn: 'পড়ুন', hi: 'पढ़ें', pa: 'ਪੜ੍ਹੋ', ur: 'پڑھیں', ne: 'पढ्नुहोस्' })}
                </button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </section>
  `;
}
