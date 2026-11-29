import { normLang, pick } from '../services/language.js';

export const GAMES = [
  // Unit 1: Sensory Awakening & Familiar Objects
  { id: 'memory_match', title: 'Memory Pair', native: 'স্মৃতি জোৰা খেল', bn: 'স্মৃতি জোড়া খেলা', hi: 'मेमोरी जोड़ी खेल', pa: 'ਮੈਮਰੀ ਜੋੜਾ', ur: 'میموری جوڑا', ne: 'मेमोरी जोडा', domain: 'Visual Memory', icon: '🗂️', desc: 'Flip and match emblems.', asset: 'xorai.svg', unit: 1 },
  { id: 'smriti_path', title: 'Smriti Path', native: 'স্মৃতি যাত্ৰা', bn: 'স্মৃতি পথ', hi: 'स्मृति पथ', pa: 'ਸਮ੍ਰਿਤੀ ਮਾਰਗ', ur: 'سمرتی مارگ', ne: 'स्मृति मार्ग', domain: 'Learning Path & Guided Recall', icon: '🛤️', desc: 'Step-by-step gentle lessons and guided recall.', asset: 'xorai.svg', unit: 1 },
  { id: 'picture_match', title: 'Picture Match', native: 'ছবি মিলোৱা', bn: 'ছবি মেলানো', hi: 'चित्र मिलान', pa: 'ਤਸਵੀਰ ਮਿਲਾਨ', ur: 'تصویر ملان', ne: 'तस्बिर मिलान', domain: 'Visual Recognition', icon: '🖼️', desc: 'Match identical pictures.', asset: 'xorai.svg', unit: 1 },
  { id: 'find_object', title: 'Find Object', native: 'চিনাকি সামগ্ৰী বিচাৰক', bn: 'পরিচিত বস্তু খুঁজুন', hi: 'परिचित वस्तु ढूंढें', pa: 'ਜਾਣੀ ਵਸਤੂ ਲੱਭੋ', ur: 'جانی چیز ڈھونڈیں', ne: 'चिनेका वस्तु खोज्नुहोस्', domain: 'Focus', icon: '🔍', desc: 'Find everyday items.', asset: 'tea-cup.svg', unit: 1 },
  { id: 'remember_picture', title: 'Remember Picture', native: 'ছবি মনত ৰখা', bn: 'ছবি মনে রাখা', hi: 'चित्र याद रखें', pa: 'ਤਸਵੀਰ ਯਾਦ ਰੱਖੋ', ur: 'تصویر یاد رکھیں', ne: 'तस्बिर सम्झनुहोस्', domain: 'Short-Term Recall', icon: '💡', desc: 'Remember what you saw.', asset: 'japi.svg', unit: 1 },

  // Unit 2: Daily Routines, Family & Melody
  { id: 'routine_recall', title: 'Daily Routine Order', native: 'দৈনিক নিয়ম সজোৱা', bn: 'দৈনিক নিয়ম সাজানো', hi: 'दैनिक दिनचर्या क्रम', pa: 'ਰੋਜ਼ਾਨਾ ਰੁਟੀਨ ਕ੍ਰਮ', ur: 'روزانہ معمول ترتیب', ne: 'दैनिक तालिका क्रम', domain: 'Executive Function', icon: '📑', desc: 'Arrange steps in sequence.', asset: 'tea-cup.svg', unit: 2 },
  { id: 'sequence_recall', title: 'Sequence Recall', native: 'ক্ৰম সম্পূৰ্ণ কৰা', bn: 'ক্রম সম্পূর্ণ করা', hi: 'अनुक्रम पूरा करें', pa: 'ਕ੍ਰਮ ਯਾਦ ਕਰੋ', ur: 'ترتیب یاد کریں', ne: 'क्रम सम्झनुहोस्', domain: 'Working Memory', icon: '🍎', desc: 'Choose what comes next.', asset: 'flute.svg', unit: 2 },
  { id: 'familiar_faces', title: 'Familiar Faces', native: 'চিনাকি মুখ', bn: 'পরিচিত মুখ', hi: 'परिचित चेहरे', pa: 'ਜਾਣੇ-ਪਛਾਣੇ ਚਿਹਰੇ', ur: 'جانے پہچانے چہرے', ne: 'चिनेजानेका अनुहार', domain: 'Facial Recognition', icon: '👵', desc: 'Connect names with faces.', asset: 'xorai.svg', unit: 2 },
  { id: 'sound_recognition', title: 'Sound Recognition', native: 'শব্দ চিনাকি', bn: 'শব্দ পরিচিতি', hi: 'ध्वनि पहचान', pa: 'ਆਵਾਜ਼ ਪਛਾਣ', ur: 'آواز پہچان', ne: 'आवाज चिन्नुहोस्', domain: 'Auditory Familiarity', icon: '🔔', desc: 'Listen and identify sounds.', asset: 'dhol.svg', unit: 2 },
  { id: 'sort_objects', title: 'Sort Objects', native: 'সামগ্ৰী পৃথকীকৰণ', bn: 'বস্তু সাজানো', hi: 'वस्तुओं का वर्गीकरण', pa: 'ਚੀਜ਼ਾਂ ਵੱਖ ਕਰੋ', ur: 'اشیاء الگ کریں', ne: 'वस्तु छुट्याउनुहोस्', domain: 'Semantic Categorization', icon: '🧺', desc: 'Group items into categories.', asset: 'gamosa.svg', unit: 2 },

  // Unit 3: Homeland Heritage & Folk Traditions
  { id: 'which_changed', title: 'Which Changed?', native: 'কি সলনি হ’ল?', bn: 'কোনটি পরিবর্তিত হলো?', hi: 'क्या बदला?', pa: 'ਕੀ ਬਦਲਿਆ?', ur: 'کیا بدلا؟', ne: 'के बदलियो?', domain: 'Observation', icon: '✨', desc: 'Notice which object transformed.', asset: 'tea-cup.svg', unit: 3 },
  { id: 'everyday_choices', title: 'Everyday Choices', native: 'দৈনন্দিন পছন্দ', bn: 'দৈনন্দিন পছন্দ', hi: 'दैनिक विकल्प', pa: 'ਰੋਜ਼ਾਨਾ ਚੋਣਾਂ', ur: 'روزانہ انتخاب', ne: 'दैनिक छनौट', domain: 'Functional Reasoning', icon: '☕', desc: 'Practical life choices.', asset: 'tea-cup.svg', unit: 3 },
  { id: 'object_naming', title: 'Cultural Object', native: 'সামগ্ৰী চিনাকি', bn: 'সামগ্রী পরিচিতি', hi: 'सामग्री पहचान', pa: 'ਸੱਭਿਆਚਾਰਕ ਵਸਤੂ', ur: 'ثقافتی شے', ne: 'सांस्कृतिक वस्तु', domain: 'Language Recall', icon: '🗣️', desc: 'Identify cultural items.', asset: 'japi.svg', unit: 3 },
  { id: 'music_memory', title: 'Folk Song Memory', native: 'লৌকিক গীত স্মৰণ', bn: 'লোকগীতি স্মরণ', hi: 'लोकगीत स्मरण', pa: 'ਲੋਕ ਗੀਤ ਯਾਦ', ur: 'لوک گیت یاد', ne: 'लोकगीत सम्झना', domain: 'Long-Term Cultural Memory', icon: '👂', desc: 'Match the festive song.', asset: 'dhol.svg', unit: 3 },
  { id: 'find_difference', title: 'Spot the Orchid', native: 'ফুল বিচাৰক', bn: 'ফুল খুঁজুন', hi: 'फूल पहचानें', pa: 'ਆਰਕਿਡ ਲੱਭੋ', ur: 'آرکڈ تلاش کریں', ne: 'अर्किड खोज्नुहोस्', domain: 'Visual Attention', icon: '🌸', desc: 'Look gently for the Kopou orchid flower.', asset: 'tea-cup.svg', unit: 3 },
  { id: 'weavers_loom', title: "Weaver's Loom Pattern", native: 'তাঁত শালৰ নক্সা', bn: 'তাঁতের নকশা', hi: 'हथकरघा बुनाई पैटर्न', pa: 'ਜੁਲਾਹੇ ਦੀ ਖੱਡੀ', ur: 'بنکر کی کھڈی', ne: 'बुनकरको तान', domain: 'Pattern Planning', icon: '🧶', desc: 'Follow traditional motifs.', asset: 'gamosa.svg', unit: 3 }
];

export const UNITS = [
  { id: 1, title: 'Unit 1: Sensory Awakening & Familiar Objects', titleNative: '১ম খণ্ড: প্ৰাথমিক চিনাকি স্মৃতি আৰু দৃশ্য চৰ্চা', titleBn: '১ম খণ্ড: প্রাথমিক চেনা স্মৃতি ও দৃশ্য চর্চা', titleHi: 'इकाई 1: इंद्रिय जागरण और जानी-पहचानी वस्तुएँ', titlePa: 'ਇਕਾਈ 1: ਸੰਵੇਦੀ ਜਾਗ੍ਰਿਤੀ ਅਤੇ ਜਾਣੀਆਂ ਵਸਤੂਆਂ', titleUr: 'اکائی 1: حسی بیداری اور جانی چیزیں', titleNe: 'एकाइ 1: इन्द्रिय जागरण र चिनेका वस्तु', desc: 'Gentle visual recall, familiar everyday items & picture pairs' },
  { id: 2, title: 'Unit 2: Daily Routines, Family & Melody', titleNative: '২য় খণ্ড: দৈনিক জীৱন, পৰিয়াল আৰু শান্ত সুৰ', titleBn: '২য় খণ্ড: দৈনন্দিন জীবন, পরিবার ও শান্ত সুর', titleHi: 'इकाई 2: दैनिक जीवन, परिवार और शांत धुन', titlePa: 'ਇਕਾਈ 2: ਰੋਜ਼ਾਨਾ ਜੀਵਨ, ਪਰਿਵਾਰ ਅਤੇ ਸ਼ਾਂਤ ਧੁਨ', titleUr: 'اکائی 2: روزانہ زندگی، خاندان اور پرسکون دھن', titleNe: 'एकाइ 2: दैनिक जीवन, परिवार र शान्त धुन', desc: 'Tea brewing routine, familiar family faces & acoustic melodies' },
  { id: 3, title: 'Unit 3: Homeland Heritage & Folk Traditions', titleNative: '৩য় খণ্ড: ঐতিহ্যমণ্ডিত স্মৃতি আৰু তাঁত শালৰ নক্সা', titleBn: '৩য় খণ্ড: ঐতিহ্যবাহী স্মৃতি ও তাঁতের নকশা', titleHi: 'इकाई 3: विरासत स्मृतियाँ और लोक परंपराएँ', titlePa: 'ਇਕਾਈ 3: ਵਿਰਾਸਤੀ ਯਾਦਾਂ ਅਤੇ ਲੋਕ ਪਰੰਪਰਾਵਾਂ', titleUr: 'اکائی 3: ورثاتی یادیں اور لوک روایات', titleNe: 'एकाइ 3: सम्पदा सम्झना र लोक परम्परा', desc: 'Cultural memory pairs, Assam loom patterns & festive folklore' }
];

/** Localised game title with English fallback (never a wrong-language fallback). */
export function gameTitle(g, lang) {
  const short = normLang(lang);
  const map = { en: g.title, as: g.native, bn: g.bn || g.title, hi: g.hi || g.title, pa: g.pa || g.title, ur: g.ur || g.title, ne: g.ne || g.title };
  return map[short] || g.title;
}

const GAME_DESC_L10N = {
  memory_match: { en: 'Flip and match emblems.', as: 'চিনাকি প্ৰতীকৰ জোৰা মিলাওক।', bn: 'চেনা প্রতীকের জোড়া মেলান।', hi: 'जाने-पहचाने प्रतीकों की जोड़ी मिलाएँ।', pa: 'ਜਾਣੇ ਚਿੰਨ੍ਹਾਂ ਦੇ ਜੋੜੇ ਮਿਲਾਓ।', ur: 'جانی پہچانی علامتوں کے جوڑے ملائیں۔', ne: 'चिनेका प्रतीकका जोडा मिलाउनुहोस्।' },
  smriti_path: { en: 'Step-by-step gentle lessons and guided recall.', as: 'প্ৰতিটো খোজত সহজ পাঠ আৰু মৃদু স্মৃতি অনুশীলন।', bn: 'ধাপে ধাপে সহজ পাঠ ও মৃদু স্মৃতিচর্চা।', hi: 'कदम-दर-कदम सरल पाठ और मृदु स्मृति अभ्यास।', pa: 'ਕਦਮ-ਦਰ-ਕਦਮ ਆਸਾਨ ਪਾਠ ਅਤੇ ਯਾਦ ਅਭਿਆਸ।', ur: 'قدم بہ قدم آسان اسباق اور نرم یادداشت کی مشق۔', ne: 'पाइला-पाइलामा सरल पाठ र कोमल स्मृति अभ्यास।' },
  picture_match: { en: 'Match identical pictures.', as: 'একে ধৰণৰ চিনাকি ছবি বাছি উলিৱাওক।', bn: 'একই রকমের ছবি মিলিয়ে নিন।', hi: 'एक जैसी तस्वीरें मिलाएँ।', pa: 'ਇੱਕੋ ਜਿਹੀਆਂ ਤਸਵੀਰਾਂ ਮਿਲਾਓ।', ur: 'ایک جیسی تصویریں ملائیں۔', ne: 'उस्तै तस्बिरहरू मिलाउनुहोस्।' },
  find_object: { en: 'Find everyday items.', as: 'দৈনন্দিন ব্যৱহাৰৰ চিনাকি বস্তু বিচাৰক।', bn: 'দৈনন্দিন ব্যবহারের চেনা জিনিস খুঁজুন।', hi: 'रोज़मर्रा की जानी-पहचानी वस्तुएँ ढूँढें।', pa: 'ਰੋਜ਼ਾਨਾ ਵਰਤੋਂ ਦੀਆਂ ਜਾਣੀਆਂ ਚੀਜ਼ਾਂ ਲੱਭੋ।', ur: 'روزمرہ استعمال کی جانی چیزیں ڈھونڈیں۔', ne: 'दैनिक प्रयोगका चिनेका सामान खोज्नुहोस्।' },
  remember_picture: { en: 'Remember what you saw.', as: 'আগতে দেখা ছবিখন মনত পেলাওক।', bn: 'আগে দেখা ছবিটি মনে করুন।', hi: 'पहले देखी तस्वीर याद करें।', pa: 'ਪਹਿਲਾਂ ਦੇਖੀ ਤਸਵੀਰ ਯਾਦ ਕਰੋ।', ur: 'پہلے دیکھی تصویر یاد کریں۔', ne: 'पहिले देखेको तस्बिर सम्झनुहोस्।' },
  routine_recall: { en: 'Arrange steps in sequence.', as: 'কামৰ ক্ৰমবোৰ সঠিককৈ সজাওক।', bn: 'কাজের ধাপগুলো সুন্দরভাবে সাজান।', hi: 'दैनिक क्रम के चरण सजाएँ।', pa: 'ਕੰਮ ਦੇ ਕਦਮ ਤਰਤੀਬ ਵਿੱਚ ਲਗਾਓ।', ur: 'کام کے مراحل کو ترتیب سے لگائیں۔', ne: 'दैनिक कामका चरण क्रमबद्ध मिलाउनुहोस्।' },
  sequence_recall: { en: 'Choose what comes next.', as: 'পৰৱৰ্তী সুৰ বা ক্ৰম বাছি লওক।', bn: 'পরবর্তী সুর বা ধাপ বেছে নিন।', hi: 'चुनें कि आगे क्या आता है।', pa: 'ਚੁਣੋ ਕਿ ਅੱਗੇ ਕੀ ਆਉਂਦਾ ਹੈ।', ur: 'منتخب کریں کہ آگے کیا آتا ہے۔', ne: 'अब के आउँछ छान्नुहोस्।' },
  familiar_faces: { en: 'Connect names with faces.', as: 'আপোনজনৰ নাম আৰু মুখ চিনি উলিৱাওক।', bn: 'প্রিয়জনের নাম ও মুখ চিনে নিন।', hi: 'अपनों के नाम और चेहरे मिलाएँ।', pa: 'ਅਜ਼ੀਜ਼ਾਂ ਦੇ ਨਾਂ ਅਤੇ ਚਿਹਰੇ ਮਿਲਾਓ।', ur: 'پیاروں کے نام اور چہرے ملائیں۔', ne: 'आफन्तका नाम र अनुहार मिलाउनुहोस्।' },
  sound_recognition: { en: 'Listen and identify sounds.', as: 'শব্দ শুনি কোনটো হয় চিনি উলিৱাওক।', bn: 'শব্দ শুনে চিনে নিন।', hi: 'ध्वनि सुनकर पहचानें।', pa: 'ਆਵਾਜ਼ ਸੁਣ ਕੇ ਪਛਾਣੋ।', ur: 'آواز سن کر پہچانیں۔', ne: 'आवाज सुनेर चिन्नुहोस्।' },
  sort_objects: { en: 'Group items into categories.', as: 'একে শ্ৰেণীৰ বস্তুবোৰ একেলগে সজাওক।', bn: 'একই ধরনের জিনিসগুলো আলাদা করুন।', hi: 'वस्तुओं को सही समूह में रखें।', pa: 'ਚੀਜ਼ਾਂ ਨੂੰ ਸਹੀ ਸਮੂਹ ਵਿੱਚ ਰੱਖੋ।', ur: 'اشیاء کو صحیح گروہ میں رکھیں۔', ne: 'वस्तुहरूलाई सही समूहमा राख्नुहोस्।' },
  which_changed: { en: 'Notice which object transformed.', as: 'কোনটো বস্তু সলনি হ’ল লক্ষ্য কৰক।', bn: 'কোন জিনিসটি বদলে গেছে দেখুন।', hi: 'पहचानें कि कौन सी चीज़ बदली है।', pa: 'ਪਛਾਣੋ ਕਿ ਕਿਹੜੀ ਚੀਜ਼ ਬਦਲੀ ਹੈ।', ur: 'پہچانیں کہ کون سی چیز بدلی ہے۔', ne: 'कुन वस्तु बदलियो ध्यान दिनुहोस्।' },
  everyday_choices: { en: 'Practical life choices.', as: 'দৈনন্দিন জীৱনৰ সহজ আৰু উপযোগী পছন্দ।', bn: 'দৈনন্দিন জীবনের সহজ পছন্দ।', hi: 'दैनिक जीवन के सरल विकल्प।', pa: 'ਰੋਜ਼ਾਨਾ ਜੀਵਨ ਦੀਆਂ ਆਸਾਨ ਚੋਣਾਂ।', ur: 'روزمرہ زندگی کے آسان انتخاب۔', ne: 'दैनिक जीवनका सजिला छनौटहरू।' },
  object_naming: { en: 'Identify cultural items.', as: 'আমাৰ চিনাকি ঐতিহ্য সামগ্ৰীৰ নাম কওক।', bn: 'আমাদের চেনা ঐতিহ্যবাহী জিনিস চিনুন।', hi: 'पारंपरिक वस्तुओं को पहचानें।', pa: 'ਸੱਭਿਆਚਾਰਕ ਚੀਜ਼ਾਂ ਦੀ ਪਛਾਣ ਕਰੋ।', ur: 'ثقافتی اشیاء کی شناخت کریں۔', ne: 'सांस्कृतिक वस्तुहरू चिन्नुहोस्।' },
  music_memory: { en: 'Match the festive song.', as: 'চিনাকি লোকগীত আৰু সুৰ মিলাওক।', bn: 'চেনা লোকগীতি ও সুর মেলান।', hi: 'जाने-पहचाने लोकगीत की धुन मिलाएँ।', pa: 'ਜਾਣੇ ਲੋਕ-ਗੀਤ ਦੀ ਧੁਨ ਮਿਲਾਓ।', ur: 'جانے پہچانے لوک گیت کی دھن ملائیں۔', ne: 'चिनेको लोकगीतको धुन मिलाउनुहोस्।' },
  find_difference: { en: 'Look gently for the Kopou orchid flower.', as: 'পৰ্দাত কপৌ ফুলপাহ লাহে লাহে বিচাৰক।', bn: 'শান্ত মনে কপৌ ফুলটি খুঁজে বের করুন।', hi: 'प्यारे कोपोउ फूल को धीरे से ढूँढें।', pa: 'ਕੋਪੋਉ ਫੁੱਲ ਨੂੰ ਪਿਆਰ ਨਾਲ ਲੱਭੋ।', ur: 'کوپو پھول کو آرام سے تلاش کریں۔', ne: 'कोपोउ फूललाई बिस्तारै खोज्नुहोस्।' },
  weavers_loom: { en: 'Follow traditional motifs.', as: 'তাঁতশালৰ মৰমৰ ফুলৰ নক্সা অনুসৰণ কৰক।', bn: 'তাঁতের চেনা ফুলের নকশা অনুসরণ করুন।', hi: 'पारंपरिक बुनाई का पैटर्न बनाएँ।', pa: 'ਰਵਾਇਤੀ ਖੱਡੀ ਦਾ ਨਮੂਨਾ ਬਣਾਓ।', ur: 'روایتی کھڈی کا نمونہ بنائیں۔', ne: 'परम्परागत तानको बुट्टा बनाउनुहोस्।' }
};

const GAME_DOMAIN_L10N = {
  'Visual Memory': { en: 'Visual Memory', as: 'দৃশ্য স্মৃতি', bn: 'দৃশ্য স্মৃতি', hi: 'दृश्य स्मृति', pa: 'ਦ੍ਰਿਸ਼ ਯਾਦ', ur: 'بصری یادداشت', ne: 'दृश्य स्मृति' },
  'Learning Path & Guided Recall': { en: 'Learning Path', as: 'স্মৃতি পথ', bn: 'স্মৃতি পথ', hi: 'स्मृति पथ', pa: 'ਯਾਦ ਮਾਰਗ', ur: 'یاد مارگ', ne: 'स्मृति मार्ग' },
  'Visual Recognition': { en: 'Visual Recognition', as: 'দৃশ্য চিনাক্তকৰণ', bn: 'দৃশ্য পরিচিতি', hi: 'दृश्य पहचान', pa: 'ਦ੍ਰਿਸ਼ ਪਛਾਣ', ur: 'بصری شناخت', ne: 'दृश्य पहिचान' },
  'Focus': { en: 'Focus', as: 'মনোযোগ', bn: 'মনোযোগ', hi: 'ध्यान', pa: 'ਧਿਆਨ', ur: 'توجہ', ne: 'ध्यान' },
  'Short-Term Recall': { en: 'Short-Term Recall', as: 'ক্ষণিক স্মৰণ', bn: 'স্বল্পমেয়াদি স্মৃতি', hi: 'तत्काल स्मरण', pa: 'ਤੁਰੰਤ ਯਾਦ', ur: 'فوری یاد', ne: 'तत्काल सम्झना' },
  'Executive Function': { en: 'Daily Sequencing', as: 'দৈনিক ক্ৰম', bn: 'দৈনন্দিন ক্রম', hi: 'दैनिक क्रम', pa: 'ਰੋਜ਼ਾਨਾ ਕ੍ਰਮ', ur: 'روزمرہ ترتیب', ne: 'दैनिक क्रम' },
  'Working Memory': { en: 'Musical Sequence', as: 'সুৰ-ক্ৰম স্মৃতি', bn: 'সুর-ক্রম স্মৃতি', hi: 'ध्वनि-क्रम स्मृति', pa: 'ਧੁਨ-ਕ੍ਰਮ ਯਾਦ', ur: 'دھن ترتیب یاد', ne: 'धुन-क्रम स्मृति' },
  'Facial Recognition': { en: 'Familiar Faces', as: 'মুখ চিনাকি', bn: 'পরিচিত মুখ', hi: 'चेहरा पहचान', pa: 'ਚਿਹਰਾ ਪਛਾਣ', ur: 'چہرہ شناخت', ne: 'अनुहार पहिचान' },
  'Auditory Familiarity': { en: 'Auditory Memory', as: 'শ্ৰৱণ স্মৃতি', bn: 'শ্রবণ স্মৃতি', hi: 'श्रवण स्मृति', pa: 'ਸਰਵਣ ਯਾਦ', ur: 'سماعی یاد', ne: 'श्रवण स्मृति' },
  'Semantic Categorization': { en: 'Gentle Sorting', as: 'বস্তু সজোৱা', bn: 'বস্তু সাজানো', hi: 'वस्तु चयन', pa: 'ਵਸਤੂ ਵਰਗੀਕਰਨ', ur: 'اشیاء ترتیب', ne: 'वस्तु वर्गीकरण' },
  'Observation': { en: 'Observation', as: 'পৰ্যবেক্ষণ', bn: 'পর্যবেক্ষণ', hi: 'अवलोकन', pa: 'ਨਿਰੀਖਣ', ur: 'مشاہدہ', ne: 'अवलोकन' },
  'Functional Reasoning': { en: 'Everyday Reasoning', as: 'ব্যৱহাৰিক চিন্তা', bn: 'ব্যবহারিক চিন্তা', hi: 'दैनिक तर्क', pa: 'ਰੋਜ਼ਾਨਾ ਤਰਕ', ur: 'عملی استدلال', ne: 'व्यावहारिक तर्क' },
  'Language Recall': { en: 'Heritage Naming', as: 'ঐতিহ্য নামকৰণ', bn: 'ঐতিহ্য নামকরণ', hi: 'विरासत पहचान', pa: 'ਵਿਰਾਸਤ ਪਛਾਣ', ur: 'ثقافتی نام', ne: 'सम्पदा पहिचान' },
  'Long-Term Cultural Memory': { en: 'Folk Melody Recall', as: 'লোকগীত স্মৰণ', bn: 'লোকগীতি স্মরণ', hi: 'लोकगीत स्मरण', pa: 'ਲੋਕ-ਗੀਤ ਯਾਦ', ur: 'لوک گیت یاد', ne: 'लोकगीत सम्झना' },
  'Visual Attention': { en: 'Visual Attention', as: 'দৃশ্য মনোযোগ', bn: 'দৃশ্য মনোযোগ', hi: 'दृश्य ध्यान', pa: 'ਦ੍ਰਿਸ਼ ਧਿਆਨ', ur: 'بصری توجہ', ne: 'दृश्य ध्यान' },
  'Pattern Planning': { en: 'Loom Patterns', as: 'নক্সা পৰিকল্পনা', bn: 'নকশা পরিকল্পনা', hi: 'बुनाई पैटर्न', pa: 'ਨਮੂਨਾ ਯੋਜਨਾ', ur: 'نمونہ ترتیب', ne: 'बुट्टा योजना' }
};

const UNIT_DESC_L10N = {
  1: { en: 'Gentle visual recall, familiar everyday items & picture pairs', as: 'মৃদু দৃশ্য স্মৃতি, দৈনন্দিন চিনাকি সামগ্ৰী আৰু ছবি জোৰা', bn: 'মৃদু দৃশ্য স্মৃতি, চেনা জিনিস ও ছবির জোড়া', hi: 'मृदु दृश्य स्मृति, जानी-पहचानी वस्तुएँ और चित्र जोड़ी', pa: 'ਕੋਮਲ ਦ੍ਰਿਸ਼ ਯਾਦ, ਜਾਣੀਆਂ ਚੀਜ਼ਾਂ ਅਤੇ ਤਸਵੀਰ ਜੋੜੇ', ur: 'نرم بصری یاد، جانی پہچانی چیزیں اور تصویر کے جوڑے', ne: 'कोमल दृश्य स्मृति, चिनेका वस्तु र तस्बिर जोडा' },
  2: { en: 'Tea brewing routine, familiar family faces & acoustic melodies', as: 'চাহ বনোৱা নিয়ম, পৰিয়ালৰ মুখ আৰু শান্ত বাঁহীৰ সুৰ', bn: 'চা তৈরির নিয়ম, প্রিয়জনের মুখ ও শান্ত সুর', hi: 'चाय की दिनचर्या, अपनों के चेहरे और मधुर धुन', pa: 'ਚਾਹ ਦੀ ਰੁਟੀਨ, ਅਜ਼ੀਜ਼ਾਂ ਦੇ ਚਿਹਰੇ ਅਤੇ ਮਧੁਰ ਧੁਨ', ur: 'چائے کا معمول، پیاروں کے چہرے اور مدہم دھن', ne: 'चिया दिनचर्या, आफन्तका अनुहार र मधुर धुन' },
  3: { en: 'Cultural memory pairs, Assam loom patterns & festive folklore', as: 'ঐতিহ্য স্মৃতি, তাঁতশালৰ নক্সা আৰু লোকগীতৰ আনন্দ', bn: 'ঐতিহ্য স্মৃতি, তাঁতের নকশা ও লোকগানের আনন্দ', hi: 'सांस्कृतिक यादें, करघे के पैटर्न और लोकगीत आनंद', pa: 'ਸੱਭਿਆਚਾਰਕ ਯਾਦਾਂ, ਖੱਡੀ ਨਮੂਨੇ ਅਤੇ ਲੋਕ-ਗੀਤ', ur: 'ثقافتی یادیں، کھڈی کے نمونے اور لوک گیت', ne: 'सांस्कृतिक सम्झना, तानको बुट्टा र लोकगीत' }
};

export function gameDesc(g, lang) {
  const m = GAME_DESC_L10N[g?.id];
  return m ? pick(normLang(lang), m) : (g?.desc || '');
}

export function gameDomain(g, lang) {
  const m = GAME_DOMAIN_L10N[g?.domain];
  return m ? pick(normLang(lang), m) : (g?.domain || '');
}

export function unitDesc(u, lang) {
  const m = UNIT_DESC_L10N[u?.id];
  return m ? pick(normLang(lang), m) : (u?.desc || '');
}

/** Localised unit title with English fallback. */
export function unitTitle(u, lang) {
  const short = normLang(lang);
  const map = { en: u.title, as: u.titleNative, bn: u.titleBn || u.title, hi: u.titleHi || u.title, pa: u.titlePa || u.title, ur: u.titleUr || u.title, ne: u.titleNe || u.title };
  return map[short] || u.title;
}

export function isNodeCompleted(gameId, state) {
  const completedNodes = state?.journeyProgress?.completedNodes || [];
  return completedNodes.includes(gameId) || ((state?.gameStats?.[gameId]?.sessions || 0) > 0);
}

export function isGameUnlocked(gameId, state) {
  const globalIdx = GAMES.findIndex(item => item.id === gameId);
  if (globalIdx <= 0) return true; // First level (memory_match) is always unlocked
  const prevGame = GAMES[globalIdx - 1];
  return isNodeCompleted(prevGame.id, state);
}

export function getActiveUnlockedGame(state) {
  for (let i = 0; i < GAMES.length; i++) {
    if (!isNodeCompleted(GAMES[i].id, state)) {
      return GAMES[i];
    }
  }
  return GAMES[0];
}

export function renderGames(state, t) {
  const lang = normLang(state?.preferences?.language || 'as');

  const xp = state?.xp || 0;
  const streak = state?.streak || 0;
  const blossoms = state?.blossoms || 5;
  const view = state?.gamesView || 'journey';
  const filterUnit = state?.libraryFilterUnit || 'all';
  const completedTotal = GAMES.filter(g => isNodeCompleted(g.id, state)).length;
  const journeyPct = Math.round((completedTotal / GAMES.length) * 100);

  const duolingoBar = `
    <div class="duolingo-topbar" style="max-width:520px;margin:0 auto 14px auto;padding:14px 16px;background:#ffffff;border-radius:20px;border:1.5px solid #e2e8f0;box-shadow:0 4px 14px rgba(8,55,39,0.05);">
      <div style="display:flex;justify-content:space-around;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div class="duo-stat" style="color: #c2410c;font-weight:800;font-size:0.92rem;display:flex;align-items:center;gap:6px;"><span class="icon">🔥</span> ${streak} ${pick(lang, { en: 'Day Streak', as: 'দিনীয়া ধাৰা', bn: 'দিনের ধারাবাহিকতা', hi: 'लगातार दिन', pa: 'ਲਗਾਤਾਰ ਦਿਨ', ur: 'مسلسل دن', ne: 'निरन्तर दिन' })}</div>
        <div class="duo-stat" style="color: #0284c7;font-weight:800;font-size:0.92rem;display:flex;align-items:center;gap:6px;"><span class="icon">💎</span> ${xp} ${pick(lang, { en: 'Joy XP', as: 'পইণ্ট', bn: 'পয়েন্ট', hi: 'पॉइंट', pa: 'ਪੁਆਇੰਟ', ur: 'پوائنٹ', ne: 'पोइन्ट' })}</div>
        <div class="duo-stat" style="color: #059669;font-weight:800;font-size:0.92rem;display:flex;align-items:center;gap:6px;"><span class="icon">🌺</span> ${blossoms}/5 ${pick(lang, { en: 'Peace', as: 'শান্তি', bn: 'শান্তি', hi: 'शांति', pa: 'ਸ਼ਾਂਤੀ', ur: 'سکون', ne: 'शान्ति' })}</div>
      </div>
      <div style="background:#f1f5f9;border-radius:999px;height:8px;overflow:hidden;position:relative;">
        <div style="height:100%;width:${Math.max(4, journeyPct)}%;background:linear-gradient(90deg,#10b981,#059669);border-radius:999px;transition:width 0.35s ease;"></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:0.75rem;font-weight:700;color:#64748b;">
        <span>🌱 ${pick(lang, { en: 'Wellness Journey', as: 'স্মৃতি যাত্ৰা অগ্ৰগতি', bn: 'স্মৃতি যাত্রা অগ্রগতি', hi: 'स्मृति यात्रा प्रगति', pa: 'ਯਾਦ ਮਾਰਗ ਤਰੱਕੀ', ur: 'یاد سفر پیش رفت', ne: 'स्मृति यात्रा प्रगति' })}</span>
        <span style="color:#065f46;font-weight:800;">${completedTotal} / ${GAMES.length} ${pick(lang, { en: 'explored', as: 'সম্পূৰ্ণ', bn: 'সম্পন্ন', hi: 'पूर्ण', pa: 'ਪੂਰੇ', ur: 'مکمل', ne: 'पूरा' })}</span>
      </div>
    </div>
    <div class="duo-view-toggles" style="display:flex; justify-content:center; gap: 10px; margin: 0 auto 20px auto; max-width: 520px;">
      <button class="btn duo-toggle-btn ${view === 'library' ? 'active' : ''}" data-action="set-games-view" data-value="library" style="flex:1;min-height: 48px;border-radius:999px;font-weight:800;font-size:0.92rem;border:1.5px solid ${view === 'library' ? '#083727' : '#cbd5e1'};background:${view === 'library' ? '#083727' : '#ffffff'};color:${view === 'library' ? '#ffffff' : '#0f172a'};cursor:pointer;box-shadow:${view === 'library' ? '0 4px 12px rgba(8,55,39,0.18)' : 'none'};">
        🗂️ ${pick(lang, { en: 'All Games (Level Up)', as: 'সকলো খেল (স্তৰ বৃদ্ধি)', bn: 'সব খেলা (লেভেল আপ)', hi: 'सभी खेल (लेवल अप)', pa: 'ਸਾਰੀਆਂ ਖੇਡਾਂ (ਲੈਵਲ ਅੱਪ)', ur: 'تمام کھیل (لیول اپ)', ne: 'सबै खेल (लेभल अप)' })}
      </button>
      <button class="btn duo-toggle-btn ${view === 'journey' ? 'active' : ''}" data-action="set-games-view" data-value="journey" style="flex:1;min-height: 48px;border-radius:999px;font-weight:800;font-size:0.92rem;border:1.5px solid ${view === 'journey' ? '#083727' : '#cbd5e1'};background:${view === 'journey' ? '#083727' : '#ffffff'};color:${view === 'journey' ? '#ffffff' : '#0f172a'};cursor:pointer;box-shadow:${view === 'journey' ? '0 4px 12px rgba(8,55,39,0.18)' : 'none'};">
        🗺️ ${pick(lang, { en: 'Journey Path', as: 'স্মৃতি যাত্ৰা', bn: 'স্মৃতি পথ', hi: 'स्मृति पथ', pa: 'ਯਾਦ ਮਾਰਗ', ur: 'یاد مارگ', ne: 'स्मृति मार्ग' })}
      </button>
    </div>
  `;

  const openedChests = state?.journeyProgress?.openedChests || [];

  let activeIndexFound = false;
  const offsets = [0, -42, 42, -32, 32, 0, -42, 42, -32, 32, 0, -42, 42, 0];

  // Render Units and Nodes
  const unitsHtml = UNITS.map(u => {
    const unitGames = GAMES.filter(g => g.unit === u.id);
    const uTitle = unitTitle(u, lang);

    const nodesHtml = unitGames.map((g) => {
      const globalIdx = GAMES.findIndex(item => item.id === g.id);
      const isCompleted = isNodeCompleted(g.id, state);
      const prevGame = globalIdx > 0 ? GAMES[globalIdx - 1] : null;
      const isPrevCompleted = globalIdx === 0 || (prevGame && isNodeCompleted(prevGame.id, state));
      const prevTitle = prevGame ? gameTitle(prevGame, lang) : '';

      let status = 'locked';
      if (isCompleted) {
        status = 'completed';
      } else if (isPrevCompleted && !activeIndexFound) {
        status = 'active';
        activeIndexFound = true;
      } else if (isPrevCompleted) {
        status = 'unlocked';
      } else {
        status = 'locked';
      }

      let nodeContent = '';
      let nodeClass = `duo-node ${status}`;
      let buttonAttrs = '';

      const displayTitle = gameTitle(g, lang);

      if (status === 'completed') {
        nodeContent = '⭐';
        buttonAttrs = `data-source="journey" data-game="${g.id}" aria-label="${displayTitle} (Completed - Tap to replay)"`;
      } else if (status === 'active') {
        nodeContent = `👑<div class="duo-start-tag" style="position:absolute;top:-10px;background:#16a34a;color:#fff;font-size:10px;font-weight:900;padding:2px 6px;border-radius:999px;letter-spacing:0.04em;">${pick(lang, { en: 'START', as: 'খেলক', bn: 'খেলুন', hi: 'खेलें', pa: 'ਖੇਡੋ', ur: 'کھیلیں', ne: 'खेल्नुहोस्' })}</div>`;
        nodeClass += ' active-pulsing';
        buttonAttrs = `data-source="journey" data-game="${g.id}" aria-label="${displayTitle} (Current Level - Tap to play)"`;
      } else if (status === 'unlocked') {
        nodeContent = `${g.icon}`;
        buttonAttrs = `data-source="journey" data-game="${g.id}" aria-label="${displayTitle} (Unlocked - Tap to play)"`;
      } else {
        nodeContent = '🔒';
        buttonAttrs = `data-action="locked-node" data-prev="${prevTitle}" data-game-title="${displayTitle}" data-target-game="${g.id}" aria-label="${displayTitle} (Locked)"`;
      }

      const offsetX = offsets[globalIdx % offsets.length] || 0;
      const bg = status === 'completed' ? '#fef3c7' : (status === 'active' ? '#dcfce7' : (status === 'unlocked' ? '#f0fdf4' : '#f1f5f9'));
      const border = status === 'completed' ? '#f59e0b' : (status === 'active' ? '#16a34a' : (status === 'unlocked' ? '#22c55e' : '#cbd5e1'));

      return `
        <div class="duo-node-wrapper" style="display:flex;flex-direction:column;align-items:center;margin:8px 0;transform:translateX(${offsetX}px);position:relative;z-index:2;">
          <button class="${nodeClass}" ${buttonAttrs} style="min-width: 64px; min-height: 64px; width:64px; height:64px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:24px; cursor:pointer; background:${bg}; border:3px solid ${border}; box-shadow:0 4px 12px rgba(0,0,0,0.08); transition:transform 0.2s ease;">
            ${nodeContent}
          </button>
          <span class="duo-node-label" style="margin-top:6px;font-size:0.76rem;font-weight:700;color:${status === 'locked' ? '#64748b' : '#1e293b'};background:rgba(255,255,255,0.94);padding:2px 8px;border-radius:999px;border:1px solid ${status === 'locked' ? '#e2e8f0' : '#cbd5e1'};white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
            ${g.icon} ${displayTitle}
          </span>
        </div>
      `;
    }).join('');

    // Milestone Chest at end of unit
    const unitAllComplete = unitGames.every(g => isNodeCompleted(g.id, state));
    const chestId = `chest_unit_${u.id}`;
    const isChestClaimed = openedChests.includes(chestId);

    let chestContent = '🎁';
    let chestClass = 'duo-node chest-node';
    let chestActionAttrs = '';
    let chestLabel = '';

    if (isChestClaimed) {
      chestClass += ' claimed';
      chestContent = '✨';
      chestActionAttrs = `data-action="show-toast" data-toast="${pick(lang, { en: 'Milestone reward already claimed! (+50 XP)', as: 'মাইলষ্টোন পুৰস্কাৰ ইতিমধ্যে লাভ কৰা হৈছে!', bn: 'মাইলস্টোন পুরস্কার ইতিমধ্যে নেওয়া হয়েছে!', hi: 'माइलस्टोन पुरस्कार पहले ही लिया जा चुका है!', pa: 'ਮੀਲ ਪੱਥਰ ਇਨਾਮ ਪਹਿਲਾਂ ਹੀ ਲਿਆ ਜਾ ਚੁੱਕਾ ਹੈ!', ur: 'سنگ میل انعام پہلے ہی لیا جا چکا ہے!', ne: 'माइलस्टोन पुरस्कार पहिले नै लिइसकिएको छ!' })}"`;
      chestLabel = pick(lang, { en: '✨ Claimed (+50 XP)', as: '✨ লাভ কৰা হ’ল', bn: '✨ নেওয়া হয়েছে', hi: '✨ लिया गया', pa: '✨ ਲਿਆ ਗਿਆ', ur: '✨ لیا گیا', ne: '✨ लिइयो' });
    } else if (unitAllComplete) {
      chestClass += ' claimable active-pulsing';
      chestContent = '🎁';
      chestActionAttrs = `data-action="open-chest" data-unit="${u.id}"`;
      chestLabel = pick(lang, { en: '🎁 OPEN CHEST (+50 XP)', as: '🎁 পুৰস্কাৰ খোলক (+50 XP)', bn: '🎁 পুরস্কার খুলুন (+50 XP)', hi: '🎁 पुरस्कार खोलें (+50 XP)', pa: '🎁 ਇਨਾਮ ਖੋਲ੍ਹੋ (+50 XP)', ur: '🎁 انعام کھولیں (+50 XP)', ne: '🎁 पुरस्कार खोल्नुहोस् (+50 XP)' });
    } else {
      chestClass += ' locked';
      chestContent = '🔒🎁';
      chestActionAttrs = `data-action="locked-chest" data-unit="${u.id}"`;
      chestLabel = pick(lang, { en: '🔒 Locked Reward', as: '🔒 বন্ধ পুৰস্কাৰ', bn: '🔒 বন্ধ পুরস্কার', hi: '🔒 बंद पुरस्कार', pa: '🔒 ਬੰਦ ਇਨਾਮ', ur: '🔒 بند انعام', ne: '🔒 बन्द पुरस्कार' });
    }

    const chestHtml = `
      <div class="duo-node-wrapper" style="display:flex;flex-direction:column;align-items:center;margin:14px 0;position:relative;z-index:2;">
        <button class="${chestClass}" ${chestActionAttrs} aria-label="Milestone Chest Unit ${u.id}" style="min-width: 62px; min-height: 62px; width:62px; height:62px; border-radius:20px; font-size:26px; display:flex; align-items:center; justify-content:center; cursor:pointer;">
          ${chestContent}
        </button>
        <span class="duo-node-label" style="margin-top:6px;font-size:0.75rem;font-weight:800;color:${unitAllComplete && !isChestClaimed ? '#b45309' : (isChestClaimed ? '#059669' : '#64748b')};background:${unitAllComplete && !isChestClaimed ? '#fef3c7' : '#ffffff'};padding:3px 10px;border-radius:999px;border:1px solid ${unitAllComplete && !isChestClaimed ? '#f59e0b' : '#e2e8f0'};box-shadow:0 2px 6px rgba(0,0,0,0.06);">
          ${chestLabel}
        </span>
      </div>
    `;

    const doneInUnit = unitGames.filter(g => isNodeCompleted(g.id, state)).length;
    return `
      <div class="duo-unit-section" style="width:100%;max-width:440px;margin-bottom:28px;">
        <div class="duo-unit-card" style="background:linear-gradient(135deg, #083727 0%, #064e3b 100%);color:#ffffff;border-radius:20px;padding:16px 20px;margin-bottom:20px;box-shadow:0 4px 14px rgba(8,55,39,0.15);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-size:0.75rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#86efac;">${pick(lang, { en: 'Learning Path', as: 'স্মৃতি বিকাশ পথ', bn: 'স্মৃতি বিকাশ পথ', hi: 'स्मृति विकास पथ', pa: 'ਯਾਦ ਵਿਕਾਸ ਮਾਰਗ', ur: 'یاد ترقی مارگ', ne: 'स्मृति विकास मार्ग' })}</span>
            <span style="font-size:0.74rem;font-weight:800;padding:2px 10px;border-radius:999px;background:rgba(255,255,255,0.16);color:#ecfdf5;">${doneInUnit}/${unitGames.length} ✓</span>
          </div>
          <h3 style="margin:0 0 4px 0;font-size:1.1rem;font-weight:800;color:#ffffff;">${uTitle}</h3>
          <p style="margin:0;font-size:0.82rem;color:#d1fae5;opacity:0.9;">${unitDesc(u, lang)}</p>
        </div>
        <div class="duo-unit-nodes-flow" style="display:flex;flex-direction:column;align-items:center;gap:18px;position:relative;">
          <!-- Central stepping track line -->
          <div class="duo-track-line" style="position:absolute;top:10px;bottom:10px;left:50%;width:4px;transform:translateX(-50%);background:repeating-linear-gradient(to bottom, #cbd5e1, #cbd5e1 6px, transparent 6px, transparent 12px);z-index:1;"></div>
          ${nodesHtml}
          ${chestHtml}
        </div>
      </div>
    `;
  }).join('');

  const journeyView = `
    <div id="duo-journey-view" class="duo-journey-container" style="display: ${view === 'journey' ? 'flex' : 'none'}; flex-direction:column; align-items:center; width:100%; max-width:520px; margin:0 auto; padding: 22px 12px; background:#f8fafc; border-radius:24px; border:1.5px solid #e2e8f0;">
      ${unitsHtml}
    </div>
  `;

  const filteredGames = filterUnit === 'all' ? GAMES : GAMES.filter(g => String(g.unit) === String(filterUnit));
  const filterTabs = [
    { id: 'all', label: pick(lang, { en: 'All 16', as: 'সকলো ১৬', bn: 'সব ১৬', hi: 'सभी 16', pa: 'ਸਾਰੇ 16', ur: 'تمام 16', ne: 'सबै १६' }) },
    { id: '1', label: pick(lang, { en: 'Unit 1 • Sensory', as: '১ম খণ্ড', bn: '১ম খণ্ড', hi: 'इकाई 1', pa: 'ਇਕਾਈ 1', ur: 'اکائی 1', ne: 'एकाइ 1' }) },
    { id: '2', label: pick(lang, { en: 'Unit 2 • Daily Life', as: '২য় খণ্ড', bn: '২য় খণ্ড', hi: 'इकाई 2', pa: 'ਇਕਾਈ 2', ur: 'اکائی 2', ne: 'एकाइ 2' }) },
    { id: '3', label: pick(lang, { en: 'Unit 3 • Heritage', as: '৩য় খণ্ড', bn: '৩য় খণ্ড', hi: 'इकाई 3', pa: 'ਇਕਾਈ 3', ur: 'اکائی 3', ne: 'एकाइ 3' }) }
  ];

  const libraryView = `
    <div id="duo-library-view" style="display: ${view === 'library' ? 'block' : 'none'}; max-width:920px; margin:0 auto;">
      <div class="library-unit-filters" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:18px;">
        ${filterTabs.map(ft => {
          const active = String(filterUnit) === ft.id;
          return `<button class="btn-unit-filter" data-action="filter-library-unit" data-value="${ft.id}" style="min-height:40px;padding:6px 14px;border-radius:999px;font-size:0.82rem;font-weight:800;cursor:pointer;border:1.5px solid ${active ? '#059669' : '#cbd5e1'};background:${active ? '#ecfdf5' : '#ffffff'};color:${active ? '#065f46' : '#475569'};">${ft.label}</button>`;
        }).join('')}
      </div>
      <div class="games-grid">
      ${filteredGames.map((g) => {
        const stats = state?.gameStats?.[g.id] || {};
        const level = stats.level || 1;
        const sessions = stats.sessions || 0;
        const displayTitle = gameTitle(g, lang);
        const completed = isNodeCompleted(g.id, state);
        const levelChip = pick(lang, { en: `Level ${level}`, as: `স্তৰ ${level}`, bn: `স্তর ${level}`, hi: `स्तर ${level}`, pa: `ਪੱਧਰ ${level}`, ur: `درجہ ${level}`, ne: `तह ${level}` });
        const playLabel = pick(lang, { en: (completed ? 'Play Level ' + level : 'Play Level 1'), as: (completed ? 'খেলক (স্তৰ ' + level + ')' : '১ম স্তৰ খেলক'), bn: (completed ? 'খেলুন (স্তর ' + level + ')' : '১ম স্তর খেলুন'), hi: (completed ? 'स्तर ' + level + ' खेलें' : 'स्तर 1 खेलें'), pa: (completed ? 'ਪੱਧਰ ' + level + ' ਖੇਡੋ' : 'ਪੱਧਰ 1 ਖੇਡੋ'), ur: (completed ? 'درجہ ' + level + ' کھیلیں' : 'درجہ 1 کھیلیں'), ne: (completed ? 'तह ' + level + ' खेल्नुहोस्' : 'तह 1 खेल्नुहोस्') });

        const levelPills = [1, 2, 3, 4, 5].map(lvlNum => {
          const isUnlocked = lvlNum <= level;
          const isCurrent = lvlNum === level;
          const lvlShort = pick(lang, { en: 'Lvl', as: 'স্তৰ', bn: 'স্তর', hi: 'स्तर', pa: 'ਪੱਧਰ', ur: 'درجہ', ne: 'तह' });
          if (isUnlocked) {
            return `<button class="lvl-chip ${isCurrent ? 'lvl-current' : 'lvl-unlocked'}" data-game="${g.id}" data-level="${lvlNum}" title="${lvlShort} ${lvlNum}" style="padding:4px 8px;border-radius:8px;font-size:0.75rem;font-weight:800;border:1.5px solid ${isCurrent ? '#059669' : '#cbd5e1'};background:${isCurrent ? '#ecfdf5' : '#ffffff'};color:${isCurrent ? '#065f46' : '#475569'};cursor:pointer;">${lvlShort} ${lvlNum}${lvlNum < level ? ' ✓' : (isCurrent ? ' 🎯' : '')}</button>`;
          } else {
            return `<span class="lvl-chip-locked" title="${lvlShort} ${lvlNum}" style="padding:4px 8px;border-radius:8px;font-size:0.75rem;font-weight:700;border:1px dashed #cbd5e1;background:#f8fafc;color:#94a3b8;display:inline-flex;align-items:center;gap:2px;">${lvlShort} ${lvlNum} 🔒</span>`;
          }
        }).join('');

        return `
          <div class="game-select-card game-card" data-game="${g.id}" data-level="${level}" tabindex="0" role="button" aria-label="${displayTitle}" style="background:#ffffff;border:1.5px solid #cbd5e1;border-radius:20px;padding:18px;box-shadow:0 4px 12px rgba(8,55,39,0.05);cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;transition:transform 0.2s ease,box-shadow 0.2s ease,border-color 0.2s ease;">
            <div>
              <div class="game-card-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <span class="game-icon" style="width:46px;height:46px;border-radius:14px;background:#f0fdf4;border:1px solid #bbf7d0;display:inline-flex;align-items:center;justify-content:center;font-size:1.75rem;">${g.icon}</span>
                <div style="display:flex;align-items:center;gap:6px;">
                  ${sessions > 0 ? `<span style="font-size:0.72rem;font-weight:700;color:#64748b;background:#f1f5f9;padding:3px 8px;border-radius:999px;">${sessions}x</span>` : ''}
                  <span class="game-level-chip" style="background:${completed ? '#fef3c7' : '#ecfdf5'};color:${completed ? '#b45309' : '#047857'};padding:3px 10px;border-radius:999px;font-size:0.75rem;font-weight:800;border:1px solid ${completed ? '#fde68a' : '#a7f3d0'};">${completed ? '⭐ ' : ''}${levelChip}</span>
                </div>
              </div>
              <h2 class="game-title" style="color: #083727;font-size:1.1rem;font-weight:800;margin:0 0 4px;">${displayTitle}</h2>
              <div class="game-category" style="font-size:0.78rem;color:#059669;font-weight:700;margin-bottom:6px;">${gameDomain(g, lang)}</div>
              <p class="game-desc" style="color: #475569;font-size:0.85rem;margin:0 0 10px;line-height:1.4;">${gameDesc(g, lang)}</p>

              <!-- Level Up Progression Selector -->
              <div class="level-progression-row" style="margin:8px 0 12px;padding:8px 10px;background:#f8fafc;border-radius:12px;border:1px solid #e2e8f0;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span style="font-size:0.75rem;font-weight:800;color:#0f172a;text-transform:uppercase;letter-spacing:0.04em;">${pick(lang, { en: 'Select Level', as: 'স্তৰ নিৰ্বাচন', bn: 'স্তর নির্বাচন', hi: 'स्तर चुनें', pa: 'ਪੱਧਰ ਚੁਣੋ', ur: 'درجہ منتخب کریں', ne: 'तह छान्नुहोस्' })}</span>
                  <span style="font-size:0.74rem;color:${level > 1 ? '#059669' : '#64748b'};font-weight:700;">${level > 1 ? `🎉 ${level}/5` : `${level}/5`}</span>
                </div>
                <div style="display:flex;gap:4px;flex-wrap:wrap;">
                  ${levelPills}
                </div>
              </div>
            </div>
            <div class="game-action-footer" style="margin-top:auto;">
              <button class="btn-game-play" data-game="${g.id}" data-level="${level}" style="width:100%;padding:11px;border-radius:12px;background:#059669;color:#fff;border:none;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">
                <span>▶</span> <span>${playLabel}</span>
              </button>
            </div>
          </div>
        `;
      }).join('')}
      </div>
    </div>
  `;

  const bloomSanctuaryBanner = `
    <div class="bloom-sanctuary-card" style="max-width:520px;margin:24px auto 0;background:linear-gradient(135deg,#ecfdf5 0%,#dcfce7 100%);border:1.5px solid #86efac;border-radius:22px;padding:18px 20px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;box-shadow:0 4px 16px rgba(16,185,129,0.1);">
      <div style="display:flex;align-items:center;gap:12px;flex:1;min-width:210px;">
        <div style="width:50px;height:50px;border-radius:16px;background:#ffffff;border:1.5px solid #86efac;display:grid;place-items:center;font-size:1.9rem;flex-shrink:0;">🪷</div>
        <div>
          <div style="font-size:0.72rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#059669;">${pick(lang, { en: 'Free Sensory Sanctuary', as: 'মুক্ত ইন্দ্ৰিয় শান্তি', bn: 'মুক্ত সংবেদী প্রশান্তি', hi: 'मुक्त इंद्रिय शांति', pa: 'ਮੁਕਤ ਸੰਵੇਦੀ ਸ਼ਾਂਤੀ', ur: 'آزاد حسی سکون', ne: 'मुक्त इन्द्रिय शान्ति' })}</div>
          <div style="font-size:1.05rem;font-weight:800;color:#083727;">${pick(lang, { en: 'Calm Bloom Musical Garden', as: 'প্ৰশান্তি সংগীত ফুলনি', bn: 'প্রশান্তি সংগীত বাগান', hi: 'शांत संगीत बगीचा', pa: 'ਸ਼ਾਂਤ ਸੰਗੀਤ ਬਗੀਚਾ', ur: 'پرسکون সংگیت باغ', ne: 'शान्त सङ्गीत बगैंचा' })}</div>
          <div style="font-size:0.82rem;color:#166534;">${pick(lang, { en: 'Touch morning leaves & lotus pads to play peaceful classical swaras.', as: 'শান্ত স্বৰ বজাবলৈ পদুম আৰু চাহপাত স্পৰ্শ কৰক।', bn: 'শান্ত স্বর বাজাতে পদ্ম ও চা পাতা স্পর্শ করুন।', hi: 'शांत स्वर बजाने के लिए कमल और पत्तियाँ छुएँ।', pa: 'ਸ਼ਾਂਤ ਸੁਰ ਵਜਾਉਣ ਲਈ ਕਮਲ ਅਤੇ ਪੱਤੀਆਂ ਛੂਹੋ।', ur: 'پرسکون سر بجانے کے لیے کنول اور پتے چھوئیں।', ne: 'शान्त स्वर बजाउन कमल र पात छुनुहोस्।' })}</div>
        </div>
      </div>
      <button class="btn-game-play" data-action="open-bloom-garden" style="padding:10px 18px;border-radius:14px;background:#083727;color:#ffffff;border:none;font-weight:800;font-size:0.88rem;cursor:pointer;white-space:nowrap;">
        🌸 ${pick(lang, { en: 'Enter Garden ➔', as: 'ফুলনিলৈ যাওক ➔', bn: 'বাগানে যান ➔', hi: 'बगीचे में जाएँ ➔', pa: 'ਬਗੀਚੇ ਵਿੱਚ ਜਾਓ ➔', ur: 'باغ میں جائیں ➔', ne: 'बगैंचामा जानुहोस् ➔' })}
      </button>
    </div>
  `;

  return `
    <style>
      html[data-theme="twilight"] .duolingo-topbar {
        background: #fefdfa !important;
        border-color: #eedbc2 !important;
      }
      html[data-theme="twilight"] .duo-journey-container {
        background: #fbf7ee !important;
        border-color: #eedbc2 !important;
      }
      html[data-theme="twilight"] .duo-toggle-btn {
        background: #fefdfa;
        border-color: #eedbc2;
        color: #3f2715;
      }
      html[data-theme="twilight"] .duo-toggle-btn.active {
        background: #78350f !important;
        border-color: #78350f !important;
        color: #ffffff !important;
      }
      html[data-theme="twilight"] .duo-unit-card {
        background: linear-gradient(135deg, #78350f 0%, #92400e 100%) !important;
      }
      html[data-theme="twilight"] .game-select-card {
        background: #fefdfa !important;
        border-color: #eedbc2 !important;
      }
      html[data-theme="twilight"] .game-select-card.game-card-locked {
        background: #f6eedc !important;
        border-color: #eedbc2 !important;
      }
      html[data-theme="twilight"] .game-title {
        color: #78350f !important;
      }
      html[data-theme="twilight"] .game-desc {
        color: #785a3c !important;
      }
      html[data-theme="twilight"] .btn-game-play {
        background: #78350f !important;
        color: #ffffff !important;
      }
      html[data-theme="twilight"] .btn-game-locked {
        background: #eedbc2 !important;
        color: #785a3c !important;
        border-color: #eedbc2 !important;
      }
    </style>
    <section class="surface-page animate-fade" aria-labelledby="games-title" style="padding-bottom:36px;">
      ${duolingoBar}
      ${journeyView}
      ${libraryView}
      ${bloomSanctuaryBanner}
    </section>
  `;
}
