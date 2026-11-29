import {GAMES, gameTitle} from './games-library.js';
import { normLang, pick } from '../services/language.js';
import { gstr } from '../services/game-strings.js';

// Active UI language for game chrome (completion screen, buttons, metrics).
// Single source of truth: <html lang> is set on every app render.
function gameLang(g) {
  if (g && g.lang) return normLang(g.lang);
  try {
    if (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) {
      return normLang(document.documentElement.lang);
    }
  } catch (_) {}
  return 'en';
}

// Localised cognitive-domain labels for the completion screen.
const DOMAIN_T = {
  'Visual Memory': { as: 'দৃশ্য স্মৃতি', bn: 'দৃশ্য স্মৃতি', hi: 'दृश्य स्मृति', pa: 'ਦ੍ਰਿਸ਼ ਯਾਦ', ur: 'بصری یاد', ne: 'दृश्य सम्झना' },
  'Learning Path & Guided Recall': { as: 'শিকন পথ', bn: 'শেখার পথ', hi: 'सीखने का मार्ग', pa: 'ਸਿੱਖਣ ਮਾਰਗ', ur: 'سیکھنے کی راہ', ne: 'सिकाइ मार्ग' },
  'Visual Recognition': { as: 'দৃশ্য চিনাকি', bn: 'দৃশ্য পরিচিতি', hi: 'दृश्य पहचान', pa: 'ਦ੍ਰਿਸ਼ ਪਛਾਣ', ur: 'بصری پہچان', ne: 'दृश्य पहिचान' },
  'Focus': { as: 'মনোযোগ', bn: 'মনোযোগ', hi: 'ध्यान', pa: 'ਧਿਆਨ', ur: 'توجہ', ne: 'ध्यान' },
  'Short-Term Recall': { as: 'সাময়িক স্মৃতি', bn: 'স্বল্পমেয়াদি স্মৃতি', hi: 'अल्पकालिक स्मृति', pa: 'ਥੋੜ੍ਹ-ਚਿਰੀ ਯਾਦ', ur: 'قلیل مدتی یاد', ne: 'अल्पकालीन सम्झना' },
  'Executive Function': { as: 'কাৰ্য পৰিচালনা', bn: 'কার্য পরিচালনা', hi: 'कार्यकारी क्षमता', pa: 'ਕਾਰਜਕਾਰੀ ਸਮਰੱਥਾ', ur: 'انتظامی صلاحیت', ne: 'कार्यकारी क्षमता' },
  'Working Memory': { as: 'কৰ্ম স্মৃতি', bn: 'কর্ম স্মৃতি', hi: 'कार्यशील स्मृति', pa: 'ਕਾਰਜਸ਼ੀਲ ਯਾਦ', ur: 'عملی یاد', ne: 'कार्यशील सम्झना' },
  'Facial Recognition': { as: 'মুখ চিনাকি', bn: 'মুখ পরিচিতি', hi: 'चेहरा पहचान', pa: 'ਚਿਹਰਾ ਪਛਾਣ', ur: 'چہرہ پہچان', ne: 'अनुहार पहिचान' },
  'Auditory Familiarity': { as: 'শ্ৰৱণ পৰিচিতি', bn: 'শ্রবণ পরিচিতি', hi: 'श्रवण परिचय', pa: 'ਸਰਵਣ ਜਾਣ-ਪਛਾਣ', ur: 'سماعی آشنائی', ne: 'श्रवण परिचय' },
  'Semantic Categorization': { as: 'শ্ৰেণী বিভাজন', bn: 'শ্রেণি বিভাজন', hi: 'श्रेणी वर्गीकरण', pa: 'ਸ਼੍ਰੇਣੀ ਵਰਗੀਕਰਨ', ur: 'زمرہ بندی', ne: 'श्रेणी वर्गीकरण' },
  'Observation': { as: 'নিৰীক্ষণ', bn: 'পর্যবেক্ষণ', hi: 'अवलोकन', pa: 'ਨਿਰੀਖਣ', ur: 'مشاہدہ', ne: 'अवलोकन' },
  'Functional Reasoning': { as: 'ব্যৱহাৰিক চিন্তা', bn: 'ব্যবহারিক চিন্তা', hi: 'व्यावहारिक तर्क', pa: 'ਵਿਹਾਰਕ ਤਰਕ', ur: 'عملی استدلال', ne: 'व्यावहारिक तर्क' },
  'Language Recall': { as: 'ভাষা স্মৃতি', bn: 'ভাষা স্মৃতি', hi: 'भाषा स्मृति', pa: 'ਭਾਸ਼ਾ ਯਾਦ', ur: 'زبان یاد', ne: 'भाषा सम्झना' },
  'Long-Term Cultural Memory': { as: 'দীৰ্ঘ সাংস্কৃতিক স্মৃতি', bn: 'দীর্ঘ সাংস্কৃতিক স্মৃতি', hi: 'दीर्घकालिक सांस्कृतिक स्मृति', pa: 'ਦੀਘ-ਕਾਲੀ ਸੱਭਿਆਚਾਰਕ ਯਾਦ', ur: 'طویل ثقافتی یاد', ne: 'दीर्घकालीन सांस्कृतिक सम्झना' },
  'Visual Attention': { as: 'দৃশ্য মনোযোগ', bn: 'দৃশ্য মনোযোগ', hi: 'दृश्य ध्यान', pa: 'ਦ੍ਰਿਸ਼ ਧਿਆਨ', ur: 'بصری توجہ', ne: 'दृश्य ध्यान' },
  'Pattern Planning': { as: 'নক্সা পৰিকল্পনা', bn: 'নকশা পরিকল্পনা', hi: 'पैटर्न योजना', pa: 'ਨਮੂਨਾ ਯੋਜਨਾ', ur: 'نمونہ منصوبہ', ne: 'नमुना योजना' },
  'Language Recall & Semantic Memory': { as: 'ভাষা আৰু অৰ্থ স্মৃতি', bn: 'ভাষা ও অর্থ স্মৃতি', hi: 'भाषा और अर्थ स्मृति', pa: 'ਭਾਸ਼ਾ ਅਤੇ ਅਰਥ ਯਾਦ', ur: 'زبان اور معنی یاد', ne: 'भाषा र अर्थ सम्झना' }
};
function domainT(domain, lang) {
  const m = DOMAIN_T[domain];
  if (!m) return domain;
  return pick(lang, { en: domain, ...m });
}
const OBJECTS=[
  ['xorai','Xorai','Sacred brass offering tray'],
  ['japi','Japi','Woven cane sunhat'],
  ['gamosa','Gamosa','Handwoven cloth of respect'],
  ['dhol','Dhol','Bihu double-ended drum'],
  ['khuang','Khuang','Traditional Mizo drum'],
  ['knup','Knup','Khasi rain shield'],
  ['flute','Flute','Bamboo flute of peaceful river melodies'],
  ['shankha','Shankha','Sacred auspicious prayer conch shell']
];
const SWARAS=[['sa','সা'],['re','ৰে'],['ga','গা'],['ma','মা'],['pa','পা'],['dha','ধা'],['ni','নি']];
const ROUTINE=['Boil clean water','Add fresh Assam tea leaves','Pour fresh milk, if desired','Stir gently and serve'];
const LOOM_TARGET=[1,0,1,0,1,0,1,1,1,0,1,1,0,1,1,0,1,1,1,0,1,0,1,0,1];
const LOOM_PATTERNS={
  1:LOOM_TARGET,
  2:[0,0,1,0,0,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0,0,1,0,0],
  3:[0,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,0],
  4:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1],
  5:[1,1,1,1,1,1,0,1,0,1,0,1,1,1,0,1,0,1,0,1,1,1,1,1,1]
};
const shuffle=(items)=>{const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};

function buildPictureMatchRound(roundIdx, level, glang) {
  const pool = [
    { id: 'tea_cup', icon: '☕', svg: 'tea-cup.svg', nameKey: 'pm_n_tea', promptKey: 'pm_prompt' },
    { id: 'japi', icon: '👒', svg: 'japi.svg', nameKey: 'pm_n_japi', promptKey: 'pm_prompt_generic' },
    { id: 'lamp', icon: '🪔', svg: '', nameKey: 'pm_n_lamp', promptKey: 'pm_prompt_generic' },
    { id: 'flute', icon: '🪈', svg: 'flute.svg', nameKey: 'pm_n_flute', promptKey: 'pm_prompt_generic' },
    { id: 'lotus', icon: '🪷', svg: '', nameKey: 'pm_n_lotus', promptKey: 'pm_prompt_generic' }
  ];
  const distractorPool = [
    { id: 'clay_pot', icon: '🏺', nameKey: 'pm_n_pot' },
    { id: 'bamboo_fan', icon: '🪭', nameKey: 'pm_n_fan' },
    { id: 'spindle', icon: '🧵', nameKey: 'pm_n_spindle' },
    { id: 'bell', icon: '🔔', nameKey: 'pm_n_bell' },
    ...pool
  ];
  const rawTarget = pool[roundIdx % pool.length];
  const target = { id: rawTarget.id, icon: rawTarget.icon, svg: rawTarget.svg || '', name: gstr(glang, rawTarget.nameKey) };
  const distCount = Math.min(4, Math.max(1, level));
  const distractors = shuffle(distractorPool.filter(d => d.id !== target.id))
    .slice(0, distCount)
    .map(d => ({ id: d.id, icon: d.icon, name: gstr(glang, d.nameKey) }));
  return {
    target,
    choices: shuffle([target, ...distractors]),
    prompt: gstr(glang, rawTarget.promptKey)
  };
}

function buildFindObjectRound(roundIdx, level, glang) {
  const pool = [
    { id: 'marigold', icon: '🌼', nameKey: 'fo_n_marigold', promptKey: 'fo_prompt' },
    { id: 'lamp', icon: '🪔', nameKey: 'fo_n_lamp', promptKey: 'fo_prompt_lamp' },
    { id: 'spoon', icon: '🥄', nameKey: 'fo_n_spoon', promptKey: 'fo_prompt_spoon' },
    { id: 'bowl', icon: '🥣', nameKey: 'fo_n_bowl', promptKey: 'fo_prompt_bowl' },
    { id: 'leaf', icon: '🍃', nameKey: 'fo_n_leaf', promptKey: 'fo_prompt_leaf' }
  ];
  const extraPool = [
    { id: 'pebble', icon: '🪨', nameKey: 'fo_n_pebble' },
    ...pool
  ];
  const raw = pool[roundIdx % pool.length];
  const target = { id: raw.id, icon: raw.icon, name: gstr(glang, raw.nameKey) };
  const distCount = Math.min(5, Math.max(2, level + 1));
  const distractors = shuffle(extraPool.filter(o => o.id !== target.id))
    .slice(0, distCount)
    .map(o => ({ id: o.id, icon: o.icon, name: gstr(glang, o.nameKey) }));
  return {
    target,
    options: shuffle([target, ...distractors]),
    prompt: gstr(glang, raw.promptKey)
  };
}

function buildRememberRound(roundIdx, level, glang) {
  const pool = [
    { id: 'feather', icon: '🪶', nameKey: 'rp_n_feather' },
    { id: 'lotus', icon: '🪷', nameKey: 'rp_n_lotus' },
    { id: 'flute', icon: '🪈', nameKey: 'rp_n_flute' },
    { id: 'kettle', icon: '🫖', nameKey: 'rp_n_kettle' },
    { id: 'mango', icon: '🥭', nameKey: 'rp_n_mango' }
  ];
  const extraPool = [
    { id: 'lamp', icon: '🪔', nameKey: 'rp_n_lamp' },
    { id: 'bell', icon: '🔔', nameKey: 'rp_n_bell' },
    { id: 'silk', icon: '🧶', nameKey: 'rp_n_silk' },
    ...pool
  ];
  const raw = pool[roundIdx % pool.length];
  const target = { id: raw.id, icon: raw.icon, name: gstr(glang, raw.nameKey) };
  const distCount = Math.min(4, Math.max(1, level));
  const distractors = shuffle(extraPool.filter(o => o.id !== target.id))
    .slice(0, distCount)
    .map(o => ({ id: o.id, icon: o.icon, name: gstr(glang, o.nameKey) }));
  return {
    target,
    choices: shuffle([target, ...distractors]),
    prompt: gstr(glang, 'rp_prompt'),
    phase: 'study'
  };
}

function buildSortRound(roundIdx, level, glang) {
  const categories = [
    {
      category: 'kitchen',
      icon: '🧺',
      promptKey: 'so_prompt',
      goodKey: 'so_good',
      retryKey: 'so_retry',
      targets: [
        { id: 'banana', icon: '🍌', nameKey: 'so_n_banana', category: 'kitchen' },
        { id: 'guava', icon: '🍈', nameKey: 'so_n_guava', category: 'kitchen' },
        { id: 'kettle', icon: '🫖', nameKey: 'so_n_kettle', category: 'kitchen' }
      ],
      distractors: [
        { id: 'shawl', icon: '🧣', nameKey: 'so_n_shawl', category: 'wardrobe' },
        { id: 'kurta', icon: '👕', nameKey: 'so_n_kurta', category: 'wardrobe' },
        { id: 'marigold', icon: '🌼', nameKey: 'so_n_marigold', category: 'garden' }
      ]
    },
    {
      category: 'garden',
      icon: '🌿',
      promptKey: 'so_prompt_garden',
      goodKey: 'so_good_garden',
      retryKey: 'so_retry_garden',
      targets: [
        { id: 'marigold', icon: '🌼', nameKey: 'so_n_marigold', category: 'garden' },
        { id: 'tulsi', icon: '🌿', nameKey: 'so_n_tulsi', category: 'garden' },
        { id: 'diya', icon: '🪔', nameKey: 'so_n_diya', category: 'garden' }
      ],
      distractors: [
        { id: 'shawl', icon: '🧣', nameKey: 'so_n_shawl', category: 'wardrobe' },
        { id: 'banana', icon: '🍌', nameKey: 'so_n_banana', category: 'kitchen' },
        { id: 'kurta', icon: '👕', nameKey: 'so_n_kurta', category: 'wardrobe' }
      ]
    },
    {
      category: 'wardrobe',
      icon: '🧣',
      promptKey: 'so_prompt_wardrobe',
      goodKey: 'so_good_wardrobe',
      retryKey: 'so_retry_wardrobe',
      targets: [
        { id: 'shawl', icon: '🧣', nameKey: 'so_n_shawl', category: 'wardrobe' },
        { id: 'gamosa', icon: '🌸', nameKey: 'so_n_gamosa', category: 'wardrobe' },
        { id: 'kurta', icon: '👕', nameKey: 'so_n_kurta', category: 'wardrobe' }
      ],
      distractors: [
        { id: 'banana', icon: '🍌', nameKey: 'so_n_banana', category: 'kitchen' },
        { id: 'kettle', icon: '🫖', nameKey: 'so_n_kettle', category: 'kitchen' },
        { id: 'tulsi', icon: '🌿', nameKey: 'so_n_tulsi', category: 'garden' }
      ]
    }
  ];
  const cfg = categories[roundIdx % categories.length];
  const neededCount = level >= 3 ? 3 : 2;
  const distCount = Math.min(3, Math.max(1, level));
  const chosenTargets = cfg.targets.slice(0, neededCount).map(i => ({ ...i, name: gstr(glang, i.nameKey) }));
  const chosenDist = cfg.distractors.slice(0, distCount).map(i => ({ ...i, name: gstr(glang, i.nameKey) }));
  return {
    targetCategory: cfg.category,
    basketIcon: cfg.icon,
    prompt: gstr(glang, cfg.promptKey),
    goodKey: cfg.goodKey,
    retryKey: cfg.retryKey,
    neededCount,
    items: shuffle([...chosenTargets, ...chosenDist]),
    selected: []
  };
}

function buildFacesRound(roundIdx, level, glang) {
  const people = [
    { id: 'priya', icon: '👧', nameKey: 'ff_n_priya', relKey: 'ff_r_granddaughter', promptKey: 'ff_prompt', retryKey: 'ff_retry' },
    { id: 'arjun', icon: '👦', nameKey: 'ff_n_arjun', relKey: 'ff_r_grandson', promptKey: 'ff_prompt_arjun', retryKey: 'ff_retry_arjun' },
    { id: 'meera', icon: '👩', nameKey: 'ff_n_meera', relKey: 'ff_r_daughter', promptKey: 'ff_prompt_meera', retryKey: 'ff_retry_meera' },
    { id: 'doctor', icon: '👨‍⚕️', nameKey: 'ff_n_doctor', relKey: 'ff_r_doctor', promptKey: 'ff_prompt_doctor', retryKey: 'ff_retry_doctor' }
  ];
  const extra = [
    { id: 'neighbor', icon: '👨', nameKey: 'ff_n_neighbor', relKey: 'ff_r_neighbor' },
    { id: 'postman', icon: '📮', nameKey: 'ff_n_postman', relKey: 'ff_r_postman' },
    ...people
  ];
  const raw = people[roundIdx % people.length];
  const target = { id: raw.id, icon: raw.icon, name: gstr(glang, raw.nameKey), relation: gstr(glang, raw.relKey) };
  const distCount = Math.min(3, Math.max(1, level));
  const distractors = shuffle(extra.filter(p => p.id !== target.id))
    .slice(0, distCount)
    .map(p => ({ id: p.id, icon: p.icon, name: gstr(glang, p.nameKey), relation: gstr(glang, p.relKey) }));
  return {
    target,
    choices: shuffle([target, ...distractors]),
    prompt: gstr(glang, raw.promptKey),
    retryKey: raw.retryKey
  };
}

function buildWhichChangedRound(roundIdx, level, glang) {
  const scenarios = [
    {
      before: level >= 3 ? ['🫖', '☕', '🌸', '🥟'] : ['🫖', '☕', '🌸'],
      after: level >= 3 ? ['🫖', '🍵', '🌸', '🥟'] : ['🫖', '🍵', '🌸'],
      changedIdx: 1,
      correctId: 'cup_changed',
      choices: [
        { id: 'cup_changed', nameKey: 'wc_c_cup', correct: true },
        { id: 'flower_changed', nameKey: 'wc_c_flower', correct: false },
        { id: 'kettle_same', nameKey: 'wc_c_kettle_same', correct: false }
      ]
    },
    {
      before: level >= 3 ? ['🪔', '🌼', '🪈', '🧣'] : ['🪔', '🌼', '🪈'],
      after: level >= 3 ? ['🪔', '🪷', '🪈', '🧣'] : ['🪔', '🪷', '🪈'],
      changedIdx: 1,
      correctId: 'lotus_changed',
      choices: [
        { id: 'lotus_changed', nameKey: 'wc_c_lotus', correct: true },
        { id: 'bell_same', nameKey: 'wc_c_bell_same', correct: false },
        { id: 'flower_changed', nameKey: 'wc_c_flower', correct: false }
      ]
    },
    {
      before: level >= 3 ? ['🥣', '🍌', '🧣', '🔔'] : ['🥣', '🍌', '🧣'],
      after: level >= 3 ? ['🪔', '🍌', '🧣', '🔔'] : ['🪔', '🍌', '🧣'],
      changedIdx: 0,
      correctId: 'lamp_changed',
      choices: [
        { id: 'lamp_changed', nameKey: 'wc_c_lamp_lit', correct: true },
        { id: 'banana_same', nameKey: 'wc_c_banana_same', correct: false },
        { id: 'kettle_same', nameKey: 'wc_c_kettle_same', correct: false }
      ]
    },
    {
      before: level >= 3 ? ['🫖', '🍈', '🔔', '🌸'] : ['🫖', '🍈', '🔔'],
      after: level >= 3 ? ['🫖', '🥭', '🔔', '🌸'] : ['🫖', '🥭', '🔔'],
      changedIdx: 1,
      correctId: 'mango_changed',
      choices: [
        { id: 'mango_changed', nameKey: 'wc_c_mango', correct: true },
        { id: 'banana_same', nameKey: 'wc_c_banana_same', correct: false },
        { id: 'flower_changed', nameKey: 'wc_c_flower', correct: false }
      ]
    }
  ];
  const sc = scenarios[roundIdx % scenarios.length];
  const choiceCount = level >= 2 ? 3 : 2;
  const picked = sc.choices.slice(0, choiceCount).map(c => ({ id: c.id, name: gstr(glang, c.nameKey), correct: c.correct }));
  return {
    before: sc.before,
    after: sc.after,
    changedIdx: sc.changedIdx,
    correctId: sc.correctId,
    choices: roundIdx === 0 && level === 1 ? picked : shuffle(picked),
    prompt: gstr(glang, 'wc_prompt')
  };
}

function buildEverydayRound(roundIdx, level, glang) {
  const scenarios = [
    {
      promptKey: 'ec_prompt',
      retryKey: 'ec_retry',
      correctId: 'cup',
      options: [
        { id: 'cup', icon: '☕', nameKey: 'ec_c_cup', correct: true },
        { id: 'shoe', icon: '👞', nameKey: 'ec_c_shoe', correct: false },
        { id: 'stone', icon: '🪨', nameKey: 'ec_c_stone', correct: false }
      ]
    },
    {
      promptKey: 'ec_p_rain',
      retryKey: 'ec_retry_rain',
      correctId: 'umbrella',
      options: [
        { id: 'umbrella', icon: '☂️', nameKey: 'ec_c_umbrella', correct: true },
        { id: 'book', icon: '📖', nameKey: 'ec_c_book', correct: false },
        { id: 'spoon', icon: '🥄', nameKey: 'ec_c_spoon', correct: false }
      ]
    },
    {
      promptKey: 'ec_p_evening',
      retryKey: 'ec_retry_evening',
      correctId: 'lamp',
      options: [
        { id: 'lamp', icon: '🪔', nameKey: 'ec_c_lamp', correct: true },
        { id: 'comb', icon: '🪮', nameKey: 'ec_c_comb', correct: false },
        { id: 'leaf', icon: '🍂', nameKey: 'ec_c_leaf', correct: false }
      ]
    },
    {
      promptKey: 'ec_p_guest',
      retryKey: 'ec_retry_guest',
      correctId: 'gamosa',
      options: [
        { id: 'gamosa', icon: '🌸', nameKey: 'ec_c_gamosa', correct: true },
        { id: 'broom', icon: '🧹', nameKey: 'ec_c_broom', correct: false },
        { id: 'shoe', icon: '👞', nameKey: 'ec_c_shoe', correct: false }
      ]
    },
    {
      promptKey: 'ec_p_warm',
      retryKey: 'ec_retry_warm',
      correctId: 'fan',
      options: [
        { id: 'fan', icon: '🪭', nameKey: 'ec_c_fan', correct: true },
        { id: 'coat', icon: '🧥', nameKey: 'ec_c_coat', correct: false },
        { id: 'stone', icon: '🪨', nameKey: 'ec_c_stone', correct: false }
      ]
    }
  ];
  const sc = scenarios[roundIdx % scenarios.length];
  const count = level >= 2 ? 3 : 2;
  const opts = sc.options.slice(0, count).map(o => ({ id: o.id, icon: o.icon, name: gstr(glang, o.nameKey), correct: o.correct }));
  return {
    prompt: gstr(glang, sc.promptKey),
    retryKey: sc.retryKey,
    correctId: sc.correctId,
    choices: roundIdx === 0 && level === 1 ? opts : shuffle(opts)
  };
}

function buildSoundRound(roundIdx, level, glang) {
  const sounds = [
    { id: 'rain', icon: '🌧️', nameKey: 'sr_name_rain', choiceKey: 'sr_c_rain', goodKey: 'sr_good', retryKey: 'sr_retry' },
    { id: 'cuckoo', icon: '🐦', nameKey: 'sr_name_cuckoo', choiceKey: 'sr_c_cuckoo', goodKey: 'sr_good_cuckoo', retryKey: 'sr_retry_cuckoo' },
    { id: 'dhol', icon: '🥁', nameKey: 'sr_name_dhol', choiceKey: 'sr_c_dhol', goodKey: 'sr_good_dhol', retryKey: 'sr_retry_dhol' },
    { id: 'bell', icon: '🔔', nameKey: 'sr_name_bell', choiceKey: 'sr_c_bell', goodKey: 'sr_good_bell', retryKey: 'sr_retry_bell' }
  ];
  const noisePool = [
    { id: 'horn', icon: '🚗', choiceKey: 'sr_c_horn' },
    { id: 'whistle', icon: '📢', choiceKey: 'sr_c_whistle' },
    { id: 'train', icon: '🚂', choiceKey: 'sr_c_train' },
    ...sounds
  ];
  const s = sounds[roundIdx % sounds.length];
  const distCount = Math.min(3, Math.max(1, level));
  const distractors = shuffle(noisePool.filter(d => d.id !== s.id))
    .slice(0, distCount)
    .map(d => ({ id: d.id, icon: d.icon, name: gstr(glang, d.choiceKey), correct: false }));
  return {
    soundId: s.id,
    soundName: gstr(glang, s.nameKey),
    soundIcon: s.icon,
    goodKey: s.goodKey,
    retryKey: s.retryKey,
    prompt: gstr(glang, 'sr_prompt'),
    choices: shuffle([
      { id: s.id, icon: s.icon, name: gstr(glang, s.choiceKey), correct: true },
      ...distractors
    ])
  };
}

function buildMusicRound(roundIdx, level, glang) {
  const rounds = [
    { motifId: 'bihu', icon: '🪘', targetKey: 'mu_o_bihu', instrKey: 'mu_instr', hintKey: 'mu_hint' },
    { motifId: 'lullaby', icon: '🪈', targetKey: 'mu_o_lullaby', instrKey: 'mu_instr_lullaby', hintKey: 'mu_hint_lullaby' },
    { motifId: 'evening', icon: '🪔', targetKey: 'mu_o_evening', instrKey: 'mu_instr_evening', hintKey: 'mu_hint_evening' }
  ];
  const allKeys = ['mu_o_bihu', 'mu_o_evening', 'mu_o_harvest', 'mu_o_lullaby'];
  const r = rounds[roundIdx % rounds.length];
  const optCount = Math.min(4, Math.max(2, level + 1));
  const targetVal = gstr(glang, r.targetKey);
  const others = shuffle(allKeys.filter(k => k !== r.targetKey)).slice(0, optCount - 1).map(k => gstr(glang, k));
  return {
    motifId: r.motifId,
    musicIcon: r.icon,
    target: targetVal,
    prompt: gstr(glang, r.instrKey),
    hintKey: r.hintKey,
    options: shuffle([targetVal, ...others])
  };
}

export function createGame(id,level=1){
  const safeLevel=Math.max(1,Math.min(5,Number(level)||1));
  const base={id,level:safeLevel,startAt:performance.now(),attempts:0,correct:0,errorStreak:0,turnLatencies:[],turnStart:performance.now(),feedback:'',complete:false};
  const glang = gameLang();
  if(id==='smriti_path'){
    const lessons=Math.min(5,2+safeLevel);
    const steps=[
      {kind:'learn',icon:'☕',asset:'tea-cup',title:gstr(glang,'sp_title_tea'),text:gstr(glang,'sp_text_tea'),assamese:gstr(glang,'sp_word_tea')},
      {kind:'quiz',icon:'☕',asset:'tea-cup',question:gstr(glang,'sp_q_tea'),options:shuffle([{name:gstr(glang,'sp_n_teacup'),icon:'☕',ok:true},{name:gstr(glang,'sp_n_claypot'),icon:'🏺',ok:false},{name:gstr(glang,'sp_n_sandal'),icon:'🩴',ok:false}])},
      {kind:'learn',icon:'🌸',asset:'gamosa',title:gstr(glang,'sp_title_gamosa'),text:gstr(glang,'sp_text_gamosa'),assamese:gstr(glang,'sp_word_gamosa')},
      {kind:'quiz',icon:'🌸',asset:'gamosa',question:gstr(glang,'sp_q_gamosa'),options:shuffle([{name:gstr(glang,'sp_n_gamosa'),icon:'🌸',ok:true},{name:gstr(glang,'sp_n_waterpot'),icon:'🍶',ok:false},{name:gstr(glang,'sp_n_lamp'),icon:'🪔',ok:false}])},
      {kind:'learn',icon:'🎶',asset:'dhol',title:gstr(glang,'sp_title_dhol'),text:gstr(glang,'sp_text_dhol'),assamese:gstr(glang,'sp_word_dhol')},
      {kind:'quiz',icon:'🎶',asset:'dhol',question:gstr(glang,'sp_q_dhol'),options:shuffle([{name:gstr(glang,'sp_n_dhol'),icon:'🎶',ok:true},{name:gstr(glang,'sp_n_basket'),icon:'🧺',ok:false},{name:gstr(glang,'sp_n_book'),icon:'📖',ok:false}])},
      {kind:'learn',icon:'🪷',asset:'xorai',title:gstr(glang,'sp_title_xorai'),text:gstr(glang,'sp_text_xorai'),assamese:gstr(glang,'sp_word_xorai')},
      {kind:'quiz',icon:'🪷',asset:'xorai',question:gstr(glang,'sp_q_xorai'),options:shuffle([{name:gstr(glang,'sp_n_xorai'),icon:'🪷',ok:true},{name:gstr(glang,'sp_n_basket'),icon:'🧺',ok:false},{name:gstr(glang,'sp_n_sandal'),icon:'🩴',ok:false}])},
      {kind:'learn',icon:'👒',asset:'japi',title:gstr(glang,'sp_title_japi'),text:gstr(glang,'sp_text_japi'),assamese:gstr(glang,'sp_word_japi')},
      {kind:'quiz',icon:'👒',asset:'japi',question:gstr(glang,'sp_q_japi'),options:shuffle([{name:gstr(glang,'sp_n_japi'),icon:'👒',ok:true},{name:gstr(glang,'sp_n_claypot'),icon:'🏺',ok:false},{name:gstr(glang,'sp_n_book'),icon:'📖',ok:false}])}
    ].slice(0,lessons*2);
    return{...base,pathSteps:steps,pathIndex:0,hearts:3,totalLessons:steps.filter(s=>s.kind==='quiz').length,stars:0,step:1,totalSteps:steps.length};
  }
  if(id==='memory_match'){
    const pairs=Math.min(6,Math.max(2,safeLevel+1));
    const allAssets=['xorai','gamosa','japi','dhol','khuang','knup'];
    const assets=allAssets.slice(0,pairs);
    return{...base,cards:shuffle(assets.flatMap((asset,i)=>[{id:`${i}a`,asset},{id:`${i}b`,asset}])),open:[],matched:[],pending:false,step:1,totalSteps:pairs};
  }
  if(id==='sequence_recall'){
    const length=Math.min(6,Math.max(2,safeLevel+1));
    const notes=Array.from({length},()=>SWARAS[Math.floor(Math.random()*SWARAS.length)][0]);
    return{...base,notes,input:[],playing:false,step:1,totalSteps:length};
  }
  if(id==='object_naming'){
    const totalRounds=Math.min(4,1+Math.ceil(safeLevel/1.5));
    const queue=shuffle(OBJECTS).slice(0,totalRounds);
    const target=queue[0];
    const distCount=Math.min(OBJECTS.length-1,Math.max(1,safeLevel+1));
    const options=shuffle([target,...shuffle(OBJECTS.filter(o=>o[0]!==target[0])).slice(0,distCount)]);
    return{...base,roundIdx:0,step:1,totalSteps:totalRounds,queue,target,options};
  }
  if(id==='routine_recall'){
    const hasStep4=safeLevel>=3;
    const totalSteps=hasStep4?4:3;
    const slots=[
      {id:1,title:gstr(glang,'rt_slot_1'),text:gstr(glang,'rt_slot_empty'),filled:false},
      {id:2,title:gstr(glang,'rt_slot_2'),text:gstr(glang,'rt_slot_empty'),filled:false},
      {id:3,title:gstr(glang,'rt_slot_3'),text:gstr(glang,'rt_slot_empty'),filled:false},
      ...(hasStep4?[{id:4,title:gstr(glang,'rt_slot_4'),text:gstr(glang,'rt_slot_empty'),filled:false}]:[])
    ];
    const choices=safeLevel>=2
      ? shuffle([
          {id:'tea_leaves',icon:'🍃',text:gstr(glang,'rt_c_tealeaves'),order:2},
          {id:'boil_water',icon:'🫖',text:gstr(glang,'rt_c_boil'),order:1},
          {id:'milk_sugar',icon:'🥛',text:gstr(glang,'rt_c_milk'),order:3}
        ])
      : [
          {id:'tea_leaves',icon:'🍃',text:gstr(glang,'rt_c_tealeaves'),order:2},
          {id:'boil_water',icon:'🫖',text:gstr(glang,'rt_c_boil'),order:1}
        ];
    return{
      ...base,
      step:1,
      totalSteps,
      hasStep4,
      targetPrompt:gstr(glang,'rt_target_1'),
      slots,
      choices,
      order:shuffle(ROUTINE)
    };
  }
  if(id==='picture_match'){
    const totalSteps=Math.min(4,1+Math.ceil(safeLevel/1.5));
    const round=buildPictureMatchRound(0,safeLevel,glang);
    return{...base,roundIdx:0,step:1,totalSteps,...round};
  }
  if(id==='find_object'){
    const totalSteps=Math.min(4,1+Math.ceil(safeLevel/1.5));
    const round=buildFindObjectRound(0,safeLevel,glang);
    return{...base,roundIdx:0,step:1,totalSteps,...round};
  }
  if(id==='remember_picture'){
    const totalSteps=Math.min(4,1+Math.ceil(safeLevel/1.5));
    const round=buildRememberRound(0,safeLevel,glang);
    return{...base,roundIdx:0,step:1,totalSteps,...round};
  }
  if(id==='sort_objects'){
    const totalSteps=safeLevel>=4?3:(safeLevel>=2?2:1);
    const round=buildSortRound(0,safeLevel,glang);
    return{...base,roundIdx:0,step:1,totalSteps,...round};
  }
  if(id==='familiar_faces'){
    const totalSteps=Math.min(4,1+Math.ceil(safeLevel/1.5));
    const round=buildFacesRound(0,safeLevel,glang);
    return{...base,roundIdx:0,step:1,totalSteps,...round};
  }
  if(id==='which_changed'){
    const totalSteps=Math.min(4,1+Math.ceil(safeLevel/1.5));
    const round=buildWhichChangedRound(0,safeLevel,glang);
    return{...base,roundIdx:0,step:1,totalSteps,...round};
  }
  if(id==='everyday_choices'){
    const totalSteps=Math.min(5,2+safeLevel);
    const round=buildEverydayRound(0,safeLevel,glang);
    return{...base,roundIdx:0,step:1,totalSteps,...round};
  }
  if(id==='sound_recognition'){
    const totalSteps=Math.min(4,1+Math.ceil(safeLevel/1.5));
    const round=buildSoundRound(0,safeLevel,glang);
    return{...base,roundIdx:0,step:1,totalSteps,...round};
  }
  if(id==='music_memory'){
    const totalSteps=safeLevel>=3?3:2;
    const round=buildMusicRound(0,safeLevel,glang);
    return{...base,roundIdx:0,step:1,totalSteps,...round};
  }
  if(id==='weavers_loom'){
    const target=LOOM_PATTERNS[safeLevel]||LOOM_TARGET;
    return{...base,cells:Array(25).fill(0),target,hintCells:[],step:1,totalSteps:1};
  }
  if(id==='find_difference'){
    const diffTargets=safeLevel>=4?['flower','lamp','mango']:(safeLevel>=2?['flower','lamp']:['flower']);
    const targetPrompt=diffTargets.length>1?gstr(glang,'fd_instr_multi').replace('{count}',diffTargets.length):gstr(glang,'fd_target');
    return{...base,differencesFound:[],diffTargets,targetPrompt,step:1,totalSteps:diffTargets.length};
  }
  if(id==='bloom_garden'){
    return{...base,blossoms:[],targetPrompt:gstr(glang,'bg_target'),step:1,totalSteps:5};
  }
  return base;
}

export function getGameVoicePrompt(g){
  if(!g)return '';
  const glang=gameLang(g);
  if(g.id==='smriti_path'){
    const s=(g.pathSteps||[])[g.pathIndex];
    return s?(s.kind==='learn'?`${s.title}. ${s.text}`:s.question):'';
  }
  if(g.id==='memory_match')return gstr(glang,'mm_instr');
  if(g.id==='sequence_recall')return gstr(glang,'sq_instr');
  if(g.id==='object_naming')return gstr(glang,'ob_instr');
  if(g.id==='weavers_loom')return gstr(glang,'wm_instr');
  if(g.id==='remember_picture'&&g.phase==='study')return gstr(glang,'rp_study_prompt');
  return g.targetPrompt||g.prompt||gstr(glang,'hint_generic');
}

export function getGameHint(g){
  if(!g)return '';
  const glang=gameLang(g);
  if(g.id==='memory_match')return gstr(glang,'mm_hint');
  if(g.id==='object_naming'){
    const descKey='ob_desc_'+(g.target?.[0]||'xorai');
    return gstr(glang,descKey)||gstr(glang,'ob_hint');
  }
  if(g.id==='routine_recall')return g.targetPrompt||gstr(glang,'rt_fb_almost');
  if(g.id==='music_memory')return gstr(glang,g.hintKey||'mu_hint');
  if(g.id==='find_difference')return gstr(glang,'df_hint');
  if(g.id==='weavers_loom')return gstr(glang,'wm_hint_peek');
  if(g.id==='familiar_faces')return gstr(glang,g.retryKey||'ff_retry');
  if(g.id==='everyday_choices')return gstr(glang,g.retryKey||'ec_retry');
  if(g.id==='sound_recognition')return gstr(glang,g.retryKey||'sr_retry');
  return gstr(glang,'hint_generic');
}

export function renderGame(game,t){
  const meta=GAMES.find(g=>g.id===game.id)||GAMES[0];
  if(game.complete)return renderComplete(game,meta,t);
  const glang = gameLang(game);
  const step=game.step||1;
  const totalSteps=game.totalSteps||1;
  const pct=Math.min(100,Math.max(8,Math.round(((step-1)/Math.max(1,totalSteps))*100)+(game.matched?.length?Math.round((game.matched.length/Math.max(2,game.cards?.length||4))*100):0)));
  const titleText=gameTitle(meta,glang);
  const lvlBadge=gstr(glang,'chrome_level_badge').replace('{level}',game.level||1);
  return `
    <section class="game-shell surface-page animate-fade" aria-labelledby="game-title">
      <div class="game-sub-nav" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:nowrap;">
        <button class="btn-subnav btn-subnav-home" data-action="leave-game" aria-label="${gstr(glang,'chrome_home_aria')}" style="white-space:nowrap;">${gstr(glang,'chrome_home')}</button>
        <div class="subnav-step-indicator" style="white-space:nowrap;font-size:0.84rem;">${gstr(glang,'chrome_round').replace('{step}',Math.min(step,totalSteps)).replace('{total}',totalSteps)} • ${lvlBadge}</div>
        <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
          <button class="btn-subnav btn-subnav-hint" data-game-action="game-hint" aria-label="${gstr(glang,'chrome_hint_aria')}" style="background:#fffbeb;border:1.5px solid #fde68a;color:#92400e;white-space:nowrap;">${gstr(glang,'chrome_hint')}</button>
          <button class="btn-subnav btn-subnav-listen" data-game-action="voice-prompt" aria-label="${gstr(glang,'chrome_listen_aria')}" style="white-space:nowrap;">${gstr(glang,'chrome_listen')}</button>
        </div>
      </div>
      <div style="text-align:center;margin:6px 0 4px;">
        <span class="game-lvl-pill" style="display:inline-flex;align-items:center;gap:6px;padding:4px 14px;border-radius:999px;background:#ecfdf5;border:1.5px solid #a7f3d0;color:#065f46;font-size:0.82rem;font-weight:800;">
          <span>${meta.icon||'🌿'}</span>
          <span id="game-title">${titleText}</span>
        </span>
      </div>
      ${game.id!=='smriti_path'?`
        <div class="game-progress-rail" aria-hidden="true" style="max-width:680px;width:100%;margin:4px auto 8px;height:8px;background:#e2e8f0;border-radius:999px;overflow:hidden;">
          <div class="game-progress-rail__fill" style="height:100%;width:${Math.min(100,Math.max(12,pct))}%;background:linear-gradient(90deg,#10b981,#059669);border-radius:999px;transition:width 0.35s ease;"></div>
        </div>
      `:''}
      <div class="game-stage">
        ${renderStage(game)}
        ${game.feedback?`<div class="feedback ${game.feedbackType==='good'?'feedback--good':game.feedbackType==='rest'?'feedback--rest':''}" role="status">${game.feedback}</div>`:''}
      </div>
      <p class="onboarding__note" style="text-align:center;margin-top:8px;margin-bottom:6px;color:var(--muted);font-size:0.82rem;">${gstr(glang,'chrome_note')}</p>
    </section>
  `;
}

function renderStage(g){
  const glang = gameLang(g);
  if(g.id==='smriti_path'){
    const step=g.pathSteps[g.pathIndex];
    const progress=Math.round(((g.pathIndex)/g.pathSteps.length)*100);
    const hearts='❤️'.repeat(g.hearts)+'🤍'.repeat(Math.max(0,3-g.hearts));
    if(step.kind==='learn'){
      return `
        <div class="path-progress" role="progressbar" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100" aria-label="${gstr(glang,'sp_progress_aria')}"><div class="path-progress__fill" style="width:${progress}%"></div></div>
        <div class="path-hearts" aria-label="${gstr(glang,'sp_hearts').replace('{hearts}',g.hearts)}">${hearts}</div>
        <div class="path-learn-card" style="background:linear-gradient(180deg,#ffffff 0%,#f7fdf9 100%);border:2px solid #a7f3d0;border-radius:24px;padding:24px;max-width:480px;margin:0 auto 14px;text-align:center;box-shadow:0 8px 24px rgba(8,55,39,0.07);">
          <img class="hero-art" src="assets/${step.asset}.svg" alt="${step.title}" style="max-height:148px;width:auto;background:#fffcf5;border-color:#e2e8f0;">
          <h2 class="path-learn-title" style="margin:14px 0 6px;color:#083727;font-size:1.4rem;">${step.title}</h2>
          <div class="path-learn-assamese" style="display:inline-block;padding:4px 14px;border-radius:999px;background:#ecfdf5;color:#065f46;font-weight:800;font-size:1.05rem;margin-bottom:10px;">${step.assamese}</div>
          <p class="path-learn-text" style="margin:0;color:#334155;font-size:1rem;line-height:1.55;">${step.text}</p>
        </div>
        <button class="primary-button btn-tactile" data-game-action="path-continue" style="margin:0 auto;display:flex;align-items:center;gap:8px;padding:14px 28px;border-radius:16px;font-size:1rem;font-weight:800;">${gstr(glang,'sp_continue')}</button>
      `;
    }
    return `
      <div class="path-progress" role="progressbar" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100" aria-label="${gstr(glang,'sp_progress_aria')}"><div class="path-progress__fill" style="width:${progress}%"></div></div>
      <div class="path-hearts" aria-label="${gstr(glang,'sp_hearts').replace('{hearts}',g.hearts)}">${hearts}</div>
      <p class="game-instruction" style="text-align:center;margin-bottom:16px;font-weight:800;font-size:1.15rem;color:#083727;">${step.question}</p>
      <div class="answer-grid" style="max-width:520px;margin:0 auto;">${step.options.map(o=>`<button class="answer-button path-quiz-option game-choice-tile" data-game-action="path-answer" data-value="${o.name}" style="display:flex;align-items:center;gap:12px;justify-content:center;min-height:82px;border-radius:18px;"><span style="font-size:2rem;">${o.icon}</span><span>${o.name}</span></button>`).join('')}</div>
    `;
  }
  if(g.id==='memory_match'){
    const CULTURAL_NAMES={
      xorai:gstr(glang,'mm_name_xorai'),
      gamosa:gstr(glang,'mm_name_gamosa'),
      japi:gstr(glang,'mm_name_japi'),
      dhol:gstr(glang,'mm_name_dhol'),
      khuang:gstr(glang,'mm_name_khuang'),
      knup:gstr(glang,'mm_name_knup')
    };
    const totalPairs = Math.floor(g.cards.length / 2);
    const donePairs = Math.floor(g.matched.length / 2);
    return `
      <div style="text-align:center;margin-bottom:12px;">
        <p class="game-instruction" style="font-weight:800;font-size:1.08rem;color:#083727;margin-bottom:8px;">${gstr(glang,'mm_instr')}</p>
        <span style="display:inline-flex;align-items:center;gap:6px;padding:4px 14px;border-radius:999px;background:#f0fdf4;border:1px solid #86efac;color:#166534;font-size:0.82rem;font-weight:800;">
          ✨ ${gstr(glang,'mm_pairs_progress').replace('{done}',donePairs).replace('{total}',totalPairs)}
        </span>
      </div>
      <div class="memory-grid" data-count="${g.cards.length}">${g.cards.map((c, idx)=>{
        const shown=g.open.includes(c.id)||g.matched.includes(c.id);
        const obj=OBJECTS.find(o=>o[0]===c.asset);
        const displayName=CULTURAL_NAMES[c.asset]||(obj?obj[1]:c.asset);
        return`<button class="memory-card match-card ${g.matched.includes(c.id)?'is-matched':''}" data-game-action="memory-flip" data-value="${c.id}" aria-pressed="${shown}" ${g.pending||g.matched.includes(c.id)?'disabled':''} aria-label="${gstr(glang,'mm_card').replace('{n}',idx+1)}: ${shown?displayName:gstr(glang,'mm_hidden')}"><span class="memory-card__inner"><span class="memory-face memory-face--back"><span class="memory-card-num">${idx+1}</span><span class="memory-card-icon">🌿</span><span class="memory-card-hint">${gstr(glang,'mm_card').replace('{n}',idx+1)}</span></span><span class="memory-face memory-face--front"><img src="assets/${c.asset}.svg" alt="${displayName}"><span class="memory-card-name">${displayName}</span></span></span></button>`;
      }).join('')}</div>
    `;
  }
  if(g.id==='sequence_recall'){
    const orbs = g.notes.map((_, idx) => {
      const done = idx < g.input.length;
      return `<span class="swara-orb ${done ? 'is-filled' : ''}" style="width:28px;height:28px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:0.78rem;font-weight:800;background:${done ? '#059669' : '#f1f5f9'};color:${done ? '#ffffff' : '#64748b'};border:2px solid ${done ? '#059669' : '#cbd5e1'};transition:transform 0.2s ease;">${done ? '♪' : idx + 1}</span>`;
    }).join('');
    return `
      <div style="max-width:560px;margin:0 auto;text-align:center;">
        <p class="game-instruction" style="margin-bottom:14px;font-weight:800;font-size:1.1rem;color:#083727;">${gstr(glang,'sq_instr')}</p>
        <div style="display:flex;justify-content:center;gap:8px;margin-bottom:16px;" aria-hidden="true">${orbs}</div>
        <button class="primary-button btn-tactile" data-game-action="play-sequence" ${g.playing?'disabled':''} style="margin:0 auto 20px;display:inline-flex;align-items:center;gap:8px;padding:12px 24px;border-radius:999px;font-weight:800;">
          <span>🪈</span> <span>${g.playing?gstr(glang,'sq_listening'):gstr(glang,'sq_play')}</span>
        </button>
        <div class="note-grid">${SWARAS.map(([id,label])=>`<button class="note-button game-choice-tile" data-note="${id}" data-game-action="sequence-tap" data-value="${id}" ${g.playing?'disabled':''}><strong style="font-size:1.35rem;">${label}</strong><br><small style="opacity:0.8;letter-spacing:0.04em;">${id.toUpperCase()}</small></button>`).join('')}</div>
        <p class="game-instruction" style="text-align:center;margin-top:14px;font-weight:700;color:#065f46;">${gstr(glang,'sq_progress').replace('{done}',g.input.length).replace('{total}',g.notes.length)}</p>
      </div>
    `;
  }
  if(g.id==='object_naming'){
    return `
      <div style="max-width:540px;margin:0 auto;text-align:center;">
        <p class="game-instruction" style="margin-bottom:16px;font-weight:800;font-size:1.12rem;color:#083727;">${gstr(glang,'ob_instr')}</p>
        <div class="heritage-showcase-frame" style="background:linear-gradient(145deg,#fffcf5,#fef3c7);border:2px solid #fde68a;border-radius:24px;padding:20px;display:inline-flex;flex-direction:column;align-items:center;gap:10px;margin-bottom:18px;box-shadow:0 6px 18px rgba(180,83,9,0.08);">
          <img class="hero-art" src="assets/${g.target[0]}.svg" alt="${gstr(glang,'ob_alt')}" style="max-height:150px;width:auto;margin:0;background:#ffffff;border-radius:18px;">
        </div>
        <div class="answer-grid">${g.options.map(o=>{
          const desc=gstr(glang,'ob_desc_'+o[0])||o[2];
          return `<button class="answer-button game-choice-tile" data-game-action="object-answer" data-value="${o[0]}" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:80px;border-radius:18px;"><span style="font-size:1.1rem;font-weight:800;">${o[1]}</span><small style="font-size:0.74rem;font-weight:600;color:var(--muted);">${desc}</small></button>`;
        }).join('')}</div>
      </div>
    `;
  }
  if(g.id==='routine_recall'){
    const step=g.step||1;
    const slots=g.slots||[
      {id:1,title:gstr(glang,'rt_slot_1'),text:gstr(glang,'rt_slot_empty'),filled:false},
      {id:2,title:gstr(glang,'rt_slot_2'),text:gstr(glang,'rt_slot_empty'),filled:false},
      {id:3,title:gstr(glang,'rt_slot_3'),text:gstr(glang,'rt_slot_empty'),filled:false}
    ];
    const choices=g.choices||[
      {id:'tea_leaves',icon:'🍃',text:gstr(glang,'rt_c_tealeaves')},
      {id:'boil_water',icon:'🫖',text:gstr(glang,'rt_c_boil')}
    ];
    return `
      <div style="max-width:640px;margin:0 auto;width:100%;">
        <div class="routine-target-box" style="background:linear-gradient(135deg,#fff7ed,#ffedd5);border:2px solid #fed7aa;border-radius:20px;padding:16px 20px;margin-bottom:16px;text-align:center;">
          <h3 style="margin:0;color:#7c2d12;font-size:1.08rem;">🫖 ${g.targetPrompt||gstr(glang,'rt_target_1')}</h3>
        </div>
        <div class="routine-slots-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:18px;">
          ${slots.map((s,i)=>`
            <div class="routine-slot ${step===(i+1)?'active':''} ${s.filled?'filled':'inactive'}" style="padding:12px;border-radius:16px;border:2px solid ${s.filled?'#22c55e':(step===(i+1)?'#f59e0b':'#e2e8f0')};background:${s.filled?'#f0fdf4':(step===(i+1)?'#fffbeb':'#f8fafc')};text-align:center;">
              <div class="slot-title" style="font-size:0.76rem;font-weight:800;text-transform:uppercase;color:${s.filled?'#166534':'#64748b'};margin-bottom:4px;">${s.filled?'✓ ':''}${s.title}</div>
              <div class="slot-status" style="font-size:0.88rem;font-weight:700;color:#0f172a;">${s.text}</div>
            </div>
          `).join('')}
        </div>
        <h3 class="choose-step-heading" style="text-align:center;font-size:0.95rem;color:var(--muted);margin:0 0 12px;">${gstr(glang,'rt_choose')}</h3>
        <div class="routine-choices-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;">
          ${choices.map(c=>`
            <button class="routine-choice-card game-choice-tile" data-game-action="routine-choose" data-value="${c.id}" style="min-height:90px;padding:16px;border-radius:18px;border:2px solid #cbd5e1;background:#ffffff;display:flex;align-items:center;gap:12px;cursor:pointer;font-weight:800;color:#083727;text-align:left;">
              <span class="choice-icon-wrap" style="font-size:2.2rem;flex-shrink:0;">${c.icon}</span>
              <span class="choice-text" style="font-size:0.98rem;line-height:1.3;">${c.text}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }
  if(g.id==='music_memory'){
    return `
      <div style="max-width:540px;margin:0 auto;text-align:center;">
        <p class="game-instruction" style="margin-bottom:16px;font-weight:800;font-size:1.1rem;color:#083727;">${g.prompt||gstr(glang,'mu_instr')}</p>
        <div class="music-stage-disc" style="width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,#fef3c7 0%,#fde68a 70%,#f59e0b 100%);border:4px solid #ffffff;box-shadow:0 8px 24px rgba(245,158,11,0.25);display:grid;place-items:center;font-size:3.6rem;margin:0 auto 16px;">${g.musicIcon||'🪘'}</div>
        <button class="primary-button btn-tactile" data-game-action="play-music" data-motif="${g.motifId||'bihu'}" style="margin:0 auto 20px;display:inline-flex;align-items:center;gap:8px;padding:12px 26px;border-radius:999px;font-weight:800;">${gstr(glang,'mu_play')}</button>
        <div class="answer-grid">${g.options.map(o=>`<button class="answer-button game-choice-tile" data-game-action="music-answer" data-value="${o}" style="min-height:74px;border-radius:18px;">🎵 ${o}</button>`).join('')}</div>
      </div>
    `;
  }
  if(g.id==='weavers_loom'){
    const matched = g.cells.reduce((acc, v, i) => acc + (v === g.target[i] ? 1 : 0), 0);
    const isCompleteMatch = matched === 25;
    const motifLabel = gstr(glang, 'wm_pattern_' + (g.level || 1));
    const hints = g.hintCells || [];
    return `
      <div class="loom-game-container" style="max-width:440px;margin:0 auto;display:flex;flex-direction:column;gap:10px;">
        <!-- Top Pattern Guide Panel -->
        <div class="loom-header-panel" style="background:#fffcf5;border:2px solid #deb887;border-radius:16px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="display:grid;grid-template-columns:repeat(5,13px);grid-template-rows:repeat(5,13px);gap:2.5px;background:#8c5d3d;padding:4px;border-radius:6px;box-shadow:0 2px 6px rgba(0,0,0,0.12);" aria-label="${gstr(glang,'wm_guide_aria')}">
              ${g.target.map(v => `<span style="width:13px;height:13px;border-radius:2px;background:${v ? '#b7362f' : '#fff8e8'};display:block;${v ? 'box-shadow:inset 0 0 0 1px #efbf63;' : ''}"></span>`).join('')}
            </div>
            <div>
              <div style="font-size:0.88rem;font-weight:800;color:#083727;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span>${gstr(glang,'wm_guide')}</span>
                ${motifLabel ? `<span style="font-size:0.7rem;padding:1px 7px;border-radius:999px;background:#fef3c7;color:#92400e;border:1px solid #fde68a;">${motifLabel}</span>` : ''}
              </div>
              <p style="margin:2px 0 0 0;font-size:0.75rem;color:#64748b;line-height:1.2;">
                ${gstr(glang,'wm_hint')}
              </p>
            </div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:0.78rem;font-weight:800;color:${isCompleteMatch ? '#166534' : '#b45309'};background:${isCompleteMatch ? '#dcfce7' : '#fef3c7'};padding:3px 8px;border-radius:999px;border:1px solid ${isCompleteMatch ? '#86efac' : '#fde68a'};display:inline-block;white-space:nowrap;">
              ${gstr(glang,'wm_matched').replace('{matched}',matched)}
            </div>
          </div>
        </div>

        <p class="game-instruction" style="text-align:center;margin:2px 0 4px 0;font-weight:700;font-size:0.88rem;color:#083727;">
          ${gstr(glang,'wm_instr')}
        </p>

        <!-- Compact Loom Grid -->
        <div class="loom-grid" aria-label="${gstr(glang,'wm_grid_aria')}">
          ${g.cells.map((v,i)=>`
            <button class="loom-cell ${hints.includes(i)?'loom-cell--hint':''}" data-game-action="loom-toggle" data-value="${i}" aria-pressed="${!!v}" aria-label="${gstr(glang,'wm_cell').replace('{r}',Math.floor(i/5)+1).replace('{c}',(i%5)+1)}" style="${hints.includes(i)?'box-shadow:0 0 0 3px #f59e0b;border-color:#d97706;':''}">
              ${v ? '<span class="loom-thread-sparkle">✦</span>' : ''}
            </button>
          `).join('')}
        </div>

        <!-- Controls Row -->
        <div style="display:flex;gap:10px;justify-content:center;margin-top:6px;">
          <button class="secondary-button" data-game-action="loom-reset" style="padding:10px 16px;border-radius:12px;font-size:0.85rem;font-weight:700;cursor:pointer;">
            ${gstr(glang,'wm_reset')}
          </button>
          <button class="primary-button" data-game-action="loom-check" style="flex:1;max-width:240px;padding:10px 18px;border-radius:12px;font-size:0.92rem;font-weight:800;cursor:pointer;background:#16a34a;border-color:#16a34a;">
            ${gstr(glang,'wm_complete')}
          </button>
        </div>
      </div>
    `;
  }
  if(g.id==='find_difference'){
    const found = g.differencesFound || [];
    const targets = g.diffTargets || ['flower'];
    const useSix = targets.length > 1;
    const trayAItems = [
      { id: 'kettle', icon: '🫖', label: gstr(glang, 'fd_kettle') },
      { id: 'tea', icon: '☕', label: gstr(glang, 'fd_tea') },
      { id: 'pitha', icon: '🥟', label: gstr(glang, 'fd_pitha') },
      { id: 'gamosa', icon: '🧣', label: gstr(glang, 'fd_gamosa') },
      ...(useSix ? [
        { id: 'bell', icon: '🔔', label: gstr(glang, 'fd_bell') },
        { id: 'banana', icon: '🍌', label: gstr(glang, 'fd_banana') }
      ] : [])
    ];
    const trayBItems = [
      targets.includes('lamp')
        ? { id: 'lamp', icon: '🪔', label: gstr(glang, 'fd_lamp'), isDiff: true }
        : { id: 'kettle', icon: '🫖', label: gstr(glang, 'fd_kettle'), isDiff: false },
      { id: 'flower', icon: '🌸', label: gstr(glang, 'fd_flower'), isDiff: true },
      targets.includes('mango')
        ? { id: 'mango', icon: '🥭', label: gstr(glang, 'fd_mango'), isDiff: true }
        : { id: 'pitha', icon: '🥟', label: gstr(glang, 'fd_pitha'), isDiff: false },
      { id: 'gamosa', icon: '🧣', label: gstr(glang, 'fd_gamosa'), isDiff: false },
      ...(useSix ? [
        { id: 'bell', icon: '🔔', label: gstr(glang, 'fd_bell'), isDiff: false },
        { id: 'banana', icon: '🍌', label: gstr(glang, 'fd_banana'), isDiff: false }
      ] : [])
    ];
    const instrText = targets.length > 1
      ? gstr(glang, 'fd_instr_multi').replace('{count}', targets.length)
      : gstr(glang, 'fd_instr');
    return `
      <div style="text-align:center;margin-bottom:14px;">
        <p class="game-instruction" style="font-weight:800;font-size:1.05rem;color:#083727;margin-bottom:8px;">${instrText}</p>
        <span style="display:inline-flex;align-items:center;gap:6px;padding:4px 14px;border-radius:999px;background:#fdf2f8;border:1px solid #fbcfe8;color:#be185d;font-size:0.82rem;font-weight:800;">
          🌸 ${gstr(glang, 'fd_progress').replace('{done}', found.length).replace('{total}', targets.length)}
        </span>
      </div>
      <div class="difference-split-view" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:18px;max-width:760px;margin:0 auto 12px;">
        <div class="tray-card" style="background:#fcfbf7;border:2px solid #deb887;border-radius:18px;padding:18px;text-align:center;box-shadow:0 4px 12px rgba(0,0,0,0.05);">
          <div style="font-size:0.82rem;font-weight:800;color:#8b4513;margin-bottom:10px;text-transform:uppercase;letter-spacing:0.5px;">${gstr(glang,'fd_tray_a')}</div>
          <div class="tray-items-grid" style="display:grid;grid-template-columns:repeat(${useSix ? 3 : 2},1fr);gap:10px;padding:6px;">
            ${trayAItems.map(it => `
              <button class="tray-item-btn" data-game-action="difference-tap" data-value="${it.id}" style="background:#fff;border:1.5px solid #ecd5b8;border-radius:14px;padding:12px 8px;cursor:pointer;">
                <span style="font-size:2.5rem;display:block;">${it.icon}</span>
                <span style="font-size:0.76rem;font-weight:700;color:#555;display:block;margin-top:4px;">${it.label}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="tray-card" style="background:#fcfbf7;border:2px solid #deb887;border-radius:18px;padding:18px;text-align:center;box-shadow:0 4px 12px rgba(0,0,0,0.05);position:relative;">
          <div style="font-size:0.82rem;font-weight:800;color:#8b4513;margin-bottom:10px;text-transform:uppercase;letter-spacing:0.5px;">${gstr(glang,'fd_tray_b')}</div>
          <div class="tray-items-grid" style="display:grid;grid-template-columns:repeat(${useSix ? 3 : 2},1fr);gap:10px;padding:6px;">
            ${trayBItems.map(it => {
              const isFound = it.isDiff && found.includes(it.id);
              return `
                <button class="tray-item-btn ${isFound ? 'is-found-target' : ''}" data-game-action="difference-tap" data-value="${it.id}" style="background:${isFound ? '#fdf2f4' : '#fff'};border:2px solid ${isFound ? '#e91e63' : '#ecd5b8'};border-radius:14px;padding:12px 8px;cursor:pointer;position:relative;">
                  <span style="font-size:2.5rem;display:block;">${it.icon}</span>
                  <span style="font-size:0.76rem;font-weight:800;color:${isFound ? '#c2185b' : '#333'};display:block;margin-top:4px;">${it.label}</span>
                  ${isFound ? `<span style="position:absolute;top:6px;right:6px;background:#e91e63;color:#fff;border-radius:50%;width:22px;height:22px;font-size:12px;display:grid;place-items:center;font-weight:bold;">✓</span>` : ''}
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }
  if(g.id==='bloom_garden'){
    const count = g.blossoms ? g.blossoms.length : 0;
    return `
      <p class="game-instruction" style="text-align:center;margin-bottom:12px;font-weight:700;">
        ${gstr(glang,'bg_instr')}
      </p>
      <div class="garden-interactive-canvas" style="position:relative;background:linear-gradient(180deg, #dcfce7 0%, #bbf7d0 50%, #86efac 100%);border:2.5px solid #22c55e;border-radius:24px;min-height:300px;padding:20px;overflow:hidden;box-shadow:0 8px 24px rgba(34,197,94,0.15);display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;" data-game-action="bloom-touch" data-value="Morning Garden">
        <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(255,255,255,0.88);backdrop-filter:blur(6px);padding:8px 16px;border-radius:16px;">
          <div style="font-size:0.95rem;font-weight:800;color:#166534;">${gstr(glang,'bg_title')}</div>
          <div style="font-size:0.9rem;font-weight:700;color:#15803d;">${gstr(glang,'bg_count').replace('{count}',count)}</div>
        </div>
        <div class="garden-pads-row" style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:24px 0;z-index:2;">
          <button class="garden-pad-btn" data-game-action="bloom-touch" data-value="Tea Bush" style="background:rgba(255,255,255,0.92);border:2px solid #86efac;border-radius:16px;padding:14px 8px;text-align:center;cursor:pointer;">
            <div style="font-size:2.2rem;">🍃</div>
            <div style="font-size:0.75rem;font-weight:700;color:#166534;margin-top:4px;">${gstr(glang,'bg_pad_tea')}</div>
          </button>
          <button class="garden-pad-btn" data-game-action="bloom-touch" data-value="Morning Dew" style="background:rgba(255,255,255,0.92);border:2px solid #86efac;border-radius:16px;padding:14px 8px;text-align:center;cursor:pointer;">
            <div style="font-size:2.2rem;">💧</div>
            <div style="font-size:0.75rem;font-weight:700;color:#166534;margin-top:4px;">${gstr(glang,'bg_pad_dew')}</div>
          </button>
          <button class="garden-pad-btn" data-game-action="bloom-touch" data-value="Lotus Pond" style="background:rgba(255,255,255,0.92);border:2px solid #86efac;border-radius:16px;padding:14px 8px;text-align:center;cursor:pointer;">
            <div style="font-size:2.2rem;">🪷</div>
            <div style="font-size:0.75rem;font-weight:700;color:#166534;margin-top:4px;">${gstr(glang,'bg_pad_lotus')}</div>
          </button>
          <button class="garden-pad-btn" data-game-action="bloom-touch" data-value="Kopou Branch" style="background:rgba(255,255,255,0.92);border:2px solid #86efac;border-radius:16px;padding:14px 8px;text-align:center;cursor:pointer;">
            <div style="font-size:2.2rem;">🌸</div>
            <div style="font-size:0.75rem;font-weight:700;color:#166534;margin-top:4px;">${gstr(glang,'bg_pad_orchid')}</div>
          </button>
        </div>
        <div class="garden-blossoms-display" style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;background:rgba(255,255,255,0.8);border-radius:16px;padding:12px;min-height:60px;">
          ${(g.blossoms && g.blossoms.length > 0) ? g.blossoms.map((b) => `
            <div class="bloomed-item" style="display:inline-flex;align-items:center;gap:6px;background:#fff;border:1.5px solid #22c55e;padding:6px 12px;border-radius:20px;box-shadow:0 2px 6px rgba(0,0,0,0.08);">
              <span style="font-size:1.4rem;">${b.flower}</span>
              <span style="font-size:0.8rem;font-weight:800;color:#166534;">${b.swara.toUpperCase()} • ${b.label}</span>
            </div>
          `).join('') : `<span style="font-size:0.88rem;color:#166534;font-style:italic;">${gstr(glang,'bg_empty')}</span>`}
        </div>
        ${count >= 3 ? `
          <div style="text-align:center;margin-top:16px;z-index:2;">
            <button class="primary-button" data-game-action="bloom-complete" style="background:#166534;padding:12px 28px;font-size:0.95rem;border-radius:14px;">
              ${gstr(glang,'bg_complete')}
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }
  if(g.id==='picture_match'){
    return `
      <div style="text-align:center;max-width:560px;margin:0 auto;">
        <p class="game-instruction" style="font-size:1.12rem;font-weight:800;color:#083727;margin-bottom:16px;">${g.prompt}</p>
        <div class="target-card" style="background:linear-gradient(145deg,#ffffff,#f0fdf4);border:3px solid #22c55e;border-radius:22px;padding:22px 32px;display:inline-block;box-shadow:0 6px 18px rgba(34,197,94,0.12);margin-bottom:20px;">
          <div style="font-size:4.2rem;line-height:1;">${g.target.icon}</div>
          <div style="font-weight:800;color:#083727;margin-top:8px;font-size:1.12rem;">${g.target.name}</div>
        </div>
        <p style="font-size:0.92rem;color:var(--muted);font-weight:700;margin-bottom:12px;">${gstr(glang,'pm_below')}</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:14px;">
          ${g.choices.map(c=>`
            <button class="answer-button game-choice-tile" data-game-action="picture-answer" data-value="${c.id}" style="min-height:96px;padding:16px;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;cursor:pointer;font-size:1rem;font-weight:800;">
              <span style="font-size:2.6rem;line-height:1;">${c.icon}</span>
              <span>${c.name}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }
  if(g.id==='find_object'){
    return `
      <div style="text-align:center;max-width:560px;margin:0 auto;">
        <p class="game-instruction" style="font-size:1.15rem;font-weight:800;color:#083727;margin-bottom:18px;">${g.prompt}</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px;margin-top:14px;">
          ${g.options.map(o=>`
            <button class="answer-button game-choice-tile" data-game-action="find-object-answer" data-value="${o.id}" style="min-height:104px;padding:18px;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;cursor:pointer;font-size:1rem;font-weight:800;">
              <span style="font-size:3rem;line-height:1;">${o.icon}</span>
              <span>${o.name}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }
  if(g.id==='remember_picture'){
    if(g.phase==='study'){
      return `
        <div style="text-align:center;max-width:520px;margin:0 auto;">
          <p class="game-instruction" style="font-size:1.12rem;font-weight:800;color:#083727;margin-bottom:18px;">${gstr(glang,'rp_study_prompt')}</p>
          <div class="memory-study-frame" style="background:linear-gradient(145deg,#f0fdf4,#dcfce7);border:3px solid #22c55e;border-radius:26px;padding:28px 36px;margin-bottom:22px;display:inline-block;box-shadow:0 10px 26px rgba(22,163,74,0.14);">
            <div style="font-size:4.8rem;line-height:1;margin-bottom:10px;">${g.target.icon}</div>
            <strong style="color:#083727;font-size:1.25rem;display:block;">${g.target.name}</strong>
          </div>
          <div>
            <button class="primary-button btn-tactile" data-game-action="remember-ready" style="padding:14px 28px;border-radius:16px;font-size:1.02rem;font-weight:800;background:#059669;border-color:#059669;">
              ${gstr(glang,'rp_ready_btn')}
            </button>
          </div>
        </div>
      `;
    }
    return `
      <div style="text-align:center;max-width:560px;margin:0 auto;">
        <p class="game-instruction" style="font-size:1.15rem;font-weight:800;color:#083727;margin-bottom:10px;">${g.prompt}</p>
        <p style="font-size:0.94rem;color:var(--muted);font-weight:700;margin-bottom:16px;">${gstr(glang,'rp_select')}</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:14px;margin-bottom:16px;">
          ${g.choices.map(c=>`
            <button class="answer-button game-choice-tile" data-game-action="remember-answer" data-value="${c.id}" style="min-height:96px;padding:16px;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;cursor:pointer;font-size:1rem;font-weight:800;">
              <span style="font-size:2.6rem;line-height:1;">${c.icon}</span>
              <span>${c.name}</span>
            </button>
          `).join('')}
        </div>
        <button class="secondary-button" data-game-action="remember-peek" style="padding:8px 18px;border-radius:999px;font-size:0.86rem;font-weight:700;">
          ${gstr(glang,'rp_peek_btn')}
        </button>
      </div>
    `;
  }
  if(g.id==='sort_objects'){
    const sel=g.selected||[];
    const needed=g.neededCount||2;
    return `
      <div style="text-align:center;max-width:580px;margin:0 auto;">
        <p class="game-instruction" style="font-size:1.12rem;font-weight:800;color:#083727;margin-bottom:10px;">${g.prompt}</p>
        <div style="display:inline-flex;align-items:center;gap:8px;padding:6px 16px;border-radius:999px;background:#fefce8;border:1.5px solid #fde68a;color:#92400e;font-size:0.84rem;font-weight:800;margin-bottom:16px;">
          <span>${g.basketIcon||'🧺'}</span>
          <span>${gstr(glang,'so_progress').replace('{done}',sel.length).replace('{total}',needed)}</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;">
          ${g.items.map(item=>{
            const picked=sel.includes(item.id);
            return `
              <button class="answer-button game-choice-tile ${picked?'is-correct':''}" data-game-action="sort-select" data-value="${item.id}" ${picked?'disabled':''} style="min-height:98px;padding:16px;border-radius:18px;border:2px solid ${picked?'#22c55e':'#cbd5e1'};background:${picked?'#f0fdf4':'#fff'};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;cursor:pointer;font-size:1rem;font-weight:800;position:relative;">
                ${picked?'<span style="position:absolute;top:8px;right:8px;background:#16a34a;color:#fff;width:22px;height:22px;border-radius:50%;font-size:12px;display:grid;place-items:center;">✓</span>':''}
                <span style="font-size:2.8rem;line-height:1;">${item.icon}</span>
                <span>${item.name}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }
  if(g.id==='familiar_faces'){
    return `
      <div style="text-align:center;max-width:540px;margin:0 auto;">
        <p class="game-instruction" style="font-size:1.12rem;font-weight:800;color:#083727;margin-bottom:16px;">${g.prompt}</p>
        <div style="background:linear-gradient(145deg,#ffffff,#fffbeb);border:3px solid #f59e0b;border-radius:24px;padding:22px 32px;display:inline-block;box-shadow:0 8px 20px rgba(245,158,11,0.14);margin-bottom:20px;">
          <div style="font-size:4.6rem;line-height:1;">${g.target.icon}</div>
          <div style="font-weight:800;color:#92400e;font-size:0.85rem;margin-top:10px;padding:3px 12px;border-radius:999px;background:#fef3c7;display:inline-block;">📸 ${gstr(glang,'ff_album')} • ${g.target.relation||''}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;">
          ${g.choices.map(c=>`
            <button class="answer-button game-choice-tile" data-game-action="face-answer" data-value="${c.id}" style="min-height:80px;padding:14px;border-radius:18px;display:flex;align-items:center;justify-content:center;gap:10px;font-size:1rem;font-weight:800;">
              <span style="font-size:1.7rem;">${c.icon||'🙂'}</span>
              <span>${c.name}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }
  if(g.id==='which_changed'){
    return `
      <div style="text-align:center;max-width:580px;margin:0 auto;">
        <p class="game-instruction" style="font-size:1.12rem;font-weight:800;color:#083727;margin-bottom:16px;">${g.prompt}</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-bottom:20px;">
          <div style="background:#f8fafc;border:2px solid #cbd5e1;border-radius:20px;padding:16px;">
            <div style="font-size:0.8rem;font-weight:800;color:#64748b;margin-bottom:10px;letter-spacing:0.06em;">${gstr(glang,'wc_before')}</div>
            <div style="font-size:2.4rem;display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">${g.before.map(i=>`<span style="background:#fff;padding:6px 10px;border-radius:12px;border:1px solid #e2e8f0;">${i}</span>`).join('')}</div>
          </div>
          <div style="background:#f0fdf4;border:2px solid #86efac;border-radius:20px;padding:16px;">
            <div style="font-size:0.8rem;font-weight:800;color:#166534;margin-bottom:10px;letter-spacing:0.06em;">${gstr(glang,'wc_now')}</div>
            <div style="font-size:2.4rem;display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">${g.after.map((i,idx)=>`<span style="background:#fff;padding:6px 10px;border-radius:12px;border:1.5px solid ${idx===g.changedIdx?'#86efac':'#e2e8f0'};">${i}</span>`).join('')}</div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${g.choices.map(c=>`
            <button class="answer-button game-choice-tile" data-game-action="which-changed-answer" data-value="${c.id}" style="min-height:60px;padding:14px 20px;border-radius:16px;font-size:1.02rem;font-weight:800;text-align:left;display:flex;align-items:center;gap:10px;">
              <span>👉</span> <span>${c.name}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }
  if(g.id==='everyday_choices'){
    return `
      <div style="text-align:center;max-width:580px;margin:0 auto;">
        <p class="game-instruction" style="font-size:1.2rem;font-weight:800;color:#083727;margin-bottom:22px;line-height:1.4;">${g.prompt}</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:16px;">
          ${g.choices.map(c=>`
            <button class="answer-button game-choice-tile" data-game-action="everyday-answer" data-value="${c.id}" style="min-height:122px;padding:20px;border-radius:22px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;cursor:pointer;font-size:1.05rem;font-weight:800;">
              <span style="font-size:3.4rem;line-height:1;">${c.icon}</span>
              <span>${c.name}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }
  if(g.id==='sound_recognition'){
    return `
      <div style="text-align:center;max-width:540px;margin:0 auto;">
        <p class="game-instruction" style="font-size:1.12rem;font-weight:800;color:#083727;margin-bottom:16px;">${g.prompt}</p>
        <div class="sound-beacon-card" style="background:linear-gradient(145deg,#eff6ff,#dbeafe);border:2px solid #93c5fd;border-radius:24px;padding:22px 32px;display:inline-flex;flex-direction:column;align-items:center;gap:10px;margin-bottom:20px;box-shadow:0 8px 20px rgba(59,130,246,0.12);">
          <div style="font-size:4rem;line-height:1;">${g.soundIcon}</div>
          <button class="primary-button btn-tactile" data-game-action="play-sound-again" data-sound="${g.soundId||'rain'}" style="padding:10px 22px;border-radius:999px;font-size:0.95rem;font-weight:800;">${gstr(glang,'sr_listen')}</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${g.choices.map(c=>`
            <button class="answer-button game-choice-tile" data-game-action="sound-answer" data-value="${c.id}" style="min-height:60px;padding:14px 20px;border-radius:16px;font-size:1.04rem;font-weight:800;display:flex;align-items:center;gap:14px;">
              <span style="font-size:1.85rem;">${c.icon}</span>
              <span>${c.name}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }
  return '';
}

function renderComplete(g,meta,t){
  const currIdx = GAMES.findIndex(item => item.id === g.id);
  const nextGame = currIdx !== -1 && currIdx + 1 < GAMES.length ? GAMES[currIdx + 1] : null;
  const stars = g.result?.stars || Math.max(1, Math.min(3, Math.round((g.result?.accuracy || 0.85) * 3)));
  const starDisplay = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  const currentLevel = g.result?.currentLevel || g.level || 1;
  const newLevel = g.result?.newLevel || Math.min(5, currentLevel + (stars >= 2 ? 1 : 0));
  const isLevelUp = g.result?.leveledUp !== undefined ? g.result.leveledUp : (stars >= 2 && newLevel > currentLevel);
  const lang = gameLang(g);
  const domainLabel = domainT(meta.domain, lang);
  const leadText = pick(lang, {
    en: `You gave ${domainLabel.toLowerCase()} a gentle stretch. That is enough for today.`,
    as: `আপুনি ${domainLabel}ক মৃদু ব্যায়াম কৰালে। আজিৰ বাবে এয়াই যথেষ্ট।`,
    bn: `আপনি ${domainLabel}কে মৃদু ব্যায়াম করালেন। আজকের জন্য এটাই যথেষ্ট।`,
    hi: `आपने ${domainLabel} को मृदु व्यायाम कराया। आज के लिए इतना ही पर्याप्त है।`,
    pa: `ਤੁਸੀਂ ${domainLabel} ਨੂੰ ਕੋਮਲ ਕਸਰਤ ਕਰਵਾਈ। ਅੱਜ ਲਈ ਇੰਨਾ ਹੀ ਕਾਫ਼ੀ ਹੈ।`,
    ur: `آپ نے ${domainLabel} کو نرم ورزش کرائی۔ آج کے لیے اتنا ہی کافی ہے۔`,
    ne: `तपाईंले ${domainLabel}लाई कोमल व्यायाम गराउनुभयो। आजका लागि यति नै पर्याप्त छ।`
  });

  const petals = ['🌸','✨','🪷','🍃','🌼','✨','🌸','🍃'];
  const confettiHtml = `<div class="celebration-confetti" aria-hidden="true">${petals.map((p, i) => `<span class="confetti-petal confetti-petal--${i + 1}">${p}</span>`).join('')}</div>`;

  return `
    <section class="game-shell surface-page animate-fade">
      <div class="game-stage celebration-stage" style="text-align:center;padding:30px 16px;position:relative;overflow:hidden;">
        ${confettiHtml}
        <div class="celebration-hero" style="font-size:3.8rem;margin-bottom:6px;">🌸</div>
        <div class="star-rating-banner" style="font-size:2.3rem;letter-spacing:6px;margin:0 0 8px 0;" aria-label="${stars} out of 3 stars earned">
          ${starDisplay}
        </div>
        <p class="eyebrow" style="color:#c2410c;font-weight:800;">${pick(lang, { en: 'A joyful moment completed', as: 'আনন্দৰ মুহূৰ্ত সম্পূৰ্ণ', bn: 'আনন্দের মুহূর্ত সম্পূর্ণ', hi: 'आनंद का क्षण पूर्ण', pa: 'ਖੁਸ਼ੀ ਦਾ ਪਲ ਪੂਰਾ', ur: 'خوشی کا لمحہ مکمل', ne: 'खुसीको क्षण पूरा' })}</p>
        <h1 class="display-title" style="font-size:1.85rem;color:#083727;margin:6px 0;">${t && t('wellDone') && t('wellDone') !== 'wellDone' ? t('wellDone') : pick(lang, { en: 'Well done', as: 'বঢ়িয়া হৈছে', bn: 'খুব ভালো হয়েছে', hi: 'बहुत बढ़िया', pa: 'ਬਹੁਤ ਵਧੀਆ', ur: 'بہت خوب', ne: 'धेरै राम्रो' })}.</h1>
        <div style="display:inline-flex;align-items:center;gap:6px;padding:4px 14px;border-radius:999px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;font-size:0.8rem;font-weight:800;margin:4px auto 10px;">
          <span>${meta.icon || '🌿'}</span> <span>${domainLabel}</span>
        </div>
        <p class="lead" style="color:var(--muted);margin:0 auto 18px;max-width:460px;">${leadText}</p>

        ${g.mode === 'journey' ? `
          <div class="journey-stage-complete-card" style="background:linear-gradient(135deg,#ecfdf5 0%,#d1fae5 100%);border:2px solid #10b981;border-radius:18px;padding:14px 20px;margin:0 auto 20px auto;max-width:360px;box-shadow:0 6px 18px rgba(16,185,129,0.18);text-align:center;">
            <div style="font-size:1.1rem;font-weight:900;color:#065f46;display:flex;align-items:center;justify-content:center;gap:8px;">
              <span>🗺️</span> <span>${pick(lang, { en: 'Journey Stage Completed!', as: 'স্মৃতি যাত্ৰাৰ স্তৰ সম্পূৰ্ণ!', bn: 'স্মৃতি পথের স্তর সম্পূর্ণ!', hi: 'स्मृति यात्रा चरण पूर्ण!', pa: 'ਯਾਦ ਮਾਰਗ ਦਾ ਪੜਾਅ ਪੂਰਾ!', ur: 'یاد کے سفر کا مرحلہ مکمل!', ne: 'स्मृति यात्रा चरण पूरा भयो!' })}</span>
            </div>
            <div style="font-size:0.84rem;color:#047857;font-weight:700;margin-top:4px;">
              ${pick(lang, { en: `${stars} Stars Earned • Next step unlocked on roadmap!`, as: `${stars}টা তৰা লাভ • পৰৱৰ্তী স্তৰ মুকলি হ’ল!`, bn: `${stars}টি তারা অর্জিত • পরবর্তী স্তর আনলক হয়েছে!`, hi: `${stars} स्टार अर्जित • अगला चरण अनलॉक हुआ!`, pa: `${stars} ਸਿਤਾਰੇ ਹਾਸਲ • ਅਗਲਾ ਪੜਾਅ ਖੁੱਲ੍ਹ ਗਿਆ!`, ur: `${stars} ستارے حاصل • اگلا مرحلہ ان لاک ہوا!`, ne: `${stars} तारा प्राप्त • अर्को चरण अनलक भयो!` })}
            </div>
          </div>
        ` : (isLevelUp ? `
          <div class="level-up-card" style="background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);border:2px solid #f59e0b;border-radius:18px;padding:14px 20px;margin:0 auto 20px auto;max-width:360px;box-shadow:0 6px 18px rgba(245,158,11,0.22);text-align:center;">
            <div style="font-size:1.12rem;font-weight:900;color:#92400e;display:flex;align-items:center;justify-content:center;gap:8px;">
              <span>🎉</span> <span>${pick(lang, { en: `LEVEL UP! Advanced to Level ${newLevel}`, as: `স্তৰ বৃদ্ধি! ${newLevel} স্তৰলৈ উন্নীত`, bn: `লেভেল আপ! ${newLevel} স্তরে উন্নীত`, hi: `लेवल अप! स्तर ${newLevel} पर पहुँचे`, pa: `ਲੈਵਲ ਅੱਪ! ਪੱਧਰ ${newLevel} ਤੇ ਪਹੁੰਚੇ`, ur: `لیول اپ! درجہ ${newLevel} پر پہنچے`, ne: `लेभल अप! तह ${newLevel} मा पुग्नुभयो` })}</span>
            </div>
            <div style="font-size:0.84rem;color:#b45309;font-weight:700;margin-top:4px;">
              ${pick(lang, { en: `${stars} Stars Earned • Next session difficulty calibrated!`, as: `${stars}টা তৰা লাভ • পৰৱৰ্তী খেলৰ কাঠিন্য নিৰ্ধাৰিত!`, bn: `${stars}টি তারা অর্জিত • পরের খেলার কাঠিন্য নির্ধারিত!`, hi: `${stars} स्टार अर्जित • अगले खेल की कठिनाई तय!`, pa: `${stars} ਸਿਤਾਰੇ ਹਾਸਲ • ਅਗਲੀ ਖੇਡ ਦੀ ਮੁਸ਼ਕਲ ਤੈਅ!`, ur: `${stars} ستارے حاصل • اگلے کھیل کی مشکل طے!`, ne: `${stars} तारा प्राप्त • अर्को खेलको कठिनाइ तय!` })}
            </div>
          </div>
        ` : `
          <div style="margin-bottom:16px;font-size:0.84rem;color:var(--muted);font-weight:600;">
            ${pick(lang, { en: `Current: Level ${currentLevel} • Enjoy at your own gentle pace.`, as: `বৰ্তমান: স্তৰ ${currentLevel} • নিজৰ আৰামদায়ক গতিত খেলক।`, bn: `বর্তমান: স্তর ${currentLevel} • নিজের আরামদায়ক গতিতে খেলুন।`, hi: `वर्तमान: स्तर ${currentLevel} • अपनी शांत गति से आनंद लें।`, pa: `ਮੌਜੂਦਾ: ਪੱਧਰ ${currentLevel} • ਆਪਣੀ ਸ਼ਾਂਤ ਗਤੀ ਨਾਲ ਖੇਡੋ।`, ur: `موجودہ: درجہ ${currentLevel} • اپنی پرسکون رفتار سے لطف اٹھائیں۔`, ne: `वर्तमान: तह ${currentLevel} • आफ्नै शान्त গতিमा खेल्नुहोस्।` })}
          </div>
        `)}

        <div class="metric-strip" style="display:flex;justify-content:center;gap:14px;margin-bottom:24px;flex-wrap:wrap;">
          <div class="metric" style="background:#e8f5ed;padding:12px 18px;border-radius:14px;min-width:105px;"><strong>${Math.round(g.result.accuracy*100)}%</strong><span>${pick(lang, { en: 'Peaceful focus', as: 'শান্ত মনোযোগ', bn: 'শান্ত মনোযোগ', hi: 'शांत ध्यान', pa: 'ਸ਼ਾਂਤ ਧਿਆਨ', ur: 'پرسکون توجہ', ne: 'शान्त ध्यान' })}</span></div>
          <div class="metric" style="background:#fff2e8;padding:12px 18px;border-radius:14px;min-width:105px;"><strong>+${g.result.xp}</strong><span>${pick(lang, { en: 'Joy points', as: 'আনন্দ পইণ্ট', bn: 'আনন্দ পয়েন্ট', hi: 'आनंद पॉइंट', pa: 'ਖੁਸ਼ੀ ਪੁਆਇੰਟ', ur: 'خوشی پوائنٹ', ne: 'खुसी पोइन्ट' })}</span></div>
          <div class="metric" style="background:#e8effc;padding:12px 18px;border-radius:14px;min-width:105px;"><strong>${Math.round(g.result.completionMs/1000)}s</strong><span>${pick(lang, { en: 'Your pace', as: 'আপোনাৰ গতি', bn: 'আপনার গতি', hi: 'आपकी गति', pa: 'ਤੁਹਾਡੀ ਗਤੀ', ur: 'آپ کی رفتار', ne: 'तपाईंको गति' })}</span></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;max-width:320px;margin:0 auto;">
          ${g.mode === 'journey' ? `
            ${nextGame ? `
              <button class="primary-button btn-game-play" data-action="next-journey-level" data-game="${nextGame.id}" style="width:100%;background:#059669;border-color:#059669;color:#ffffff;font-size:1.02rem;font-weight:800;padding:14px;box-shadow:0 4px 14px rgba(5,150,105,0.3);cursor:pointer;border-radius:14px;">
                <span>🗺️ ${pick(lang, { en: 'Next Stage', as: 'পৰৱৰ্তী স্তৰ', bn: 'পরবর্তী স্তর', hi: 'अगला चरण', pa: 'ਅਗਲਾ ਪੜਾਅ', ur: 'اگلا مرحلہ', ne: 'अर्को चरण' })}: ${gameTitle(nextGame, lang)} ➔</span>
              </button>
            ` : ''}
            <button class="secondary-button" data-action="finish-game" style="width:100%;border-radius:14px;padding:12px;font-weight:700;cursor:pointer;">
              ${pick(lang, { en: 'Return to Journey Path', as: 'স্মৃতি যাত্ৰালৈ ঘূৰক', bn: 'স্মৃতি পথে ফিরুন', hi: 'स्मृति पथ पर लौटें', pa: 'ਯਾਦ ਮਾਰਗ ਤੇ ਵਾਪਸ ਜਾਓ', ur: 'یاد مارگ پر واپس جائیں', ne: 'स्मृति मार्गमा फर्कनुहोस्' })}
            </button>
          ` : `
            ${isLevelUp ? `
              <button class="primary-button btn-game-play" data-game="${g.id}" data-level="${newLevel}" style="width:100%;background:#059669;border-color:#059669;font-size:1.02rem;font-weight:800;padding:14px;box-shadow:0 4px 14px rgba(5,150,105,0.3);cursor:pointer;border-radius:14px;">
                <span>▶ ${pick(lang, { en: `Play Level ${newLevel} Now`, as: `এতিয়া ${newLevel} স্তৰ খেলক`, bn: `এখন ${newLevel} স্তর খেলুন`, hi: `अभी स्तर ${newLevel} खेलें`, pa: `ਹੁਣੇ ਪੱਧਰ ${newLevel} ਖੇਡੋ`, ur: `ابھی درجہ ${newLevel} کھیلیں`, ne: `अहिले तह ${newLevel} खेल्नुहोस्` })} ➔</span>
              </button>
            ` : `
              <button class="primary-button btn-game-play" data-game="${g.id}" data-level="${currentLevel}" style="width:100%;background:#059669;border-color:#059669;font-size:1.02rem;font-weight:800;padding:14px;cursor:pointer;border-radius:14px;">
                <span>▶ ${pick(lang, { en: `Replay Level ${currentLevel}`, as: `পুনৰ খেলক (স্তৰ ${currentLevel})`, bn: `আবার খেলুন (স্তর ${currentLevel})`, hi: `फिर से खेलें (स्तर ${currentLevel})`, pa: `ਦੁਬਾਰਾ ਖੇਡੋ (ਪੱਧਰ ${currentLevel})`, ur: `دوبارہ کھیلیں (درجہ ${currentLevel})`, ne: `फेरि खेल्नुहोस् (तह ${currentLevel})` })}</span>
              </button>
            `}
            <button class="secondary-button" data-action="finish-game" style="width:100%;border-radius:14px;padding:12px;font-weight:700;cursor:pointer;">
              ${pick(lang, { en: 'Return to Games Library', as: 'সকলো খেলৰ ভঁৰাললৈ ঘূৰক', bn: 'সব খেলার লাইব্রেরিতে ফিরুন', hi: 'सभी खेल लाइब्रेरी पर लौटें', pa: 'ਖੇਡ ਲਾਇਬ੍ਰੇਰੀ ਤੇ ਵਾਪਸ ਜਾਓ', ur: 'کھیل لائبریری پر واپس جائیں', ne: 'खेल पुस्तकालयमा फर्कनुहोस्' })}
            </button>
          `}
        </div>
      </div>
    </section>
  `;
}

function finish(g,success=true){
  const completionMs=Math.max(1000,performance.now()-g.startAt);
  const rawAcc=(g.correct+(success?1:0))/Math.max(1,g.attempts+1);
  // Memory Match exploration turns are natural discovery, never harshly penalized
  const accuracy=g.id==='memory_match'
    ? Math.max(0.85,Math.min(1,rawAcc+0.35))
    : Math.max(.35,Math.min(1,rawAcc));
  return{...g,complete:true,correct:g.correct+(success?1:0),attempts:g.attempts+1,result:{accuracy,completionMs,xp:Math.round(20+accuracy*30)}};
}

export function reduceGame(g,action,value){
  const now=performance.now(),latency=now-g.turnStart,base={...g,turnStart:now,turnLatencies:[...g.turnLatencies,latency]};
  const glang = gameLang(g);
  const safeLevel = g.level || 1;

  if(action==='game-hint'){
    if(g.id==='weavers_loom'){
      const needed=[];
      g.target.forEach((tVal,idx)=>{if(g.cells[idx]!==tVal&&needed.length<2)needed.push(idx);});
      return{...base,hintCells:needed,feedback:getGameHint(g),feedbackType:'rest'};
    }
    return{...base,feedback:getGameHint(g),feedbackType:'rest'};
  }

  if(g.id==='smriti_path'){
    const steps=g.pathSteps||[];
    if(action==='path-continue'){
      const idx=g.pathIndex+1;
      if(idx>=steps.length)return finish(base,true);
      return{...base,pathIndex:idx,step:idx+1,feedback:'',correct:g.correct+1,attempts:g.attempts+1};
    }
    if(action==='path-answer'){
      const step=steps[g.pathIndex];
      const chosen=(step.options||[]).find(o=>o.name===value);
      if(chosen&&chosen.ok){
        const idx=g.pathIndex+1;
        const gained=g.stars+1;
        const next={...base,pathIndex:idx,step:idx+1,stars:gained,correct:g.correct+1,attempts:g.attempts+1,errorStreak:0,feedback:gstr(glang,'sp_correct'),feedbackType:'good'};
        if(idx>=steps.length)return finish(next,true);
        return next;
      }
      const hearts=Math.max(1,g.hearts-1);
      return{...base,hearts,attempts:g.attempts+1,errorStreak:g.errorStreak+1,feedback:gstr(glang,'sp_hint'),feedbackType:'rest'};
    }
    return g;
  }

  if(action==='memory-flip'){
    if(g.pending||g.open.includes(value)||g.matched.includes(value))return g;
    const open=[...g.open,value];
    if(open.length<2)return{...base,open};
    const [a,b]=open.map(id=>g.cards.find(c=>c.id===id));
    if(a.asset===b.asset){
      const matched=[...g.matched,a.id,b.id];
      const step=Math.min(g.totalSteps||2,Math.floor(matched.length/2)+1);
      const next={...base,open:[],matched,step,attempts:g.attempts+1,correct:g.correct+1,errorStreak:0,feedback:gstr(glang,'mm_pair'),feedbackType:'good'};
      return matched.length===g.cards.length?finish(next,true):next;
    }
    return{...base,open,pending:true,attempts:g.attempts+1,errorStreak:g.errorStreak+1,feedback:gstr(glang,'mm_mismatch'),feedbackType:'rest'};
  }
  if(action==='memory-resolve')return{...g,open:[],pending:false,feedback:''};

  if(action==='sequence-tap'){
    const input=[...g.input,value],expected=g.notes[input.length-1];
    if(value!==expected)return{...base,input:[],step:1,attempts:g.attempts+1,errorStreak:g.errorStreak+1,feedback:gstr(glang,'sq_replay'),feedbackType:'rest'};
    if(input.length===g.notes.length)return finish({...base,input,step:g.notes.length,correct:g.correct+1,attempts:g.attempts+1},true);
    return{...base,input,step:input.length+1,feedback:gstr(glang,'sq_right'),feedbackType:'good'};
  }

  if(action==='object-answer'){
    const ok=value===g.target[0];
    const descKey='ob_desc_'+g.target[0];
    const desc=gstr(glang,descKey)||g.target[2];
    if(!ok){
      return{...base,attempts:g.attempts+1,errorStreak:g.errorStreak+1,feedback:gstr(glang,'ob_hint'),feedbackType:'rest'};
    }
    const nextIdx=(g.roundIdx||0)+1;
    const total=g.totalSteps||1;
    if(nextIdx>=total||!g.queue||!g.queue[nextIdx]){
      return finish({...base,correct:g.correct+1,attempts:g.attempts+1,feedback:desc,feedbackType:'good'},true);
    }
    const nextTarget=g.queue[nextIdx];
    const distCount=Math.min(OBJECTS.length-1,Math.max(1,safeLevel+1));
    const options=shuffle([nextTarget,...shuffle(OBJECTS.filter(o=>o[0]!==nextTarget[0])).slice(0,distCount)]);
    return{
      ...base,
      roundIdx:nextIdx,
      step:nextIdx+1,
      target:nextTarget,
      options,
      correct:g.correct+1,
      attempts:g.attempts+1,
      errorStreak:0,
      feedback:gstr(glang,'ob_round_good'),
      feedbackType:'good'
    };
  }

  if(action==='routine-choose'){
    const hasStep4=!!g.hasStep4;
    if(g.step===1){
      if(value==='boil_water'){
        const nextSlots=g.slots.map(s=>s.id===1?{...s,text:gstr(glang,'rt_slot_boil_done'),filled:true}:s);
        const choices=safeLevel>=2
          ? shuffle([
              {id:'milk_sugar',icon:'🥛',text:gstr(glang,'rt_c_milk'),order:3},
              {id:'tea_leaves',icon:'🍃',text:gstr(glang,'rt_c_tealeaves'),order:2},
              {id:'cold_ice',icon:'🧊',text:gstr(glang,'rt_c_cold'),order:9}
            ])
          : [
              {id:'milk_sugar',icon:'🥛',text:gstr(glang,'rt_c_milk'),order:3},
              {id:'tea_leaves',icon:'🍃',text:gstr(glang,'rt_c_tealeaves'),order:2}
            ];
        return{...base,step:2,targetPrompt:gstr(glang,'rt_target_2'),slots:nextSlots,choices,feedback:gstr(glang,'rt_fb_boil'),feedbackType:'good',correct:g.correct+1,attempts:g.attempts+1};
      }
      return{...base,attempts:g.attempts+1,feedback:gstr(glang,'rt_fb_waterfirst'),feedbackType:'rest'};
    }
    if(g.step===2){
      if(value==='tea_leaves'){
        const nextSlots=g.slots.map(s=>s.id===2?{...s,text:gstr(glang,'rt_slot_leaves_done'),filled:true}:s);
        const choices=hasStep4
          ? shuffle([
              {id:'strain_cup',icon:'☕',text:gstr(glang,'rt_c_strain'),order:3},
              {id:'cold_ice',icon:'🧊',text:gstr(glang,'rt_c_cold'),order:9}
            ])
          : [
              {id:'strain_cup',icon:'☕',text:gstr(glang,'rt_c_strain'),order:4},
              {id:'milk_sugar',icon:'🥛',text:gstr(glang,'rt_c_milk'),order:3}
            ];
        return{...base,step:3,targetPrompt:gstr(glang,'rt_target_3'),slots:nextSlots,choices,feedback:gstr(glang,'rt_fb_leaves'),feedbackType:'good',correct:g.correct+1,attempts:g.attempts+1};
      }
      return{...base,attempts:g.attempts+1,feedback:gstr(glang,'rt_fb_leavesfirst'),feedbackType:'rest'};
    }
    if(g.step===3){
      if(value==='milk_sugar'||value==='strain_cup'){
        const nextSlots=g.slots.map(s=>s.id===3?{...s,text:gstr(glang,'rt_slot_serve_done'),filled:true}:s);
        if(hasStep4){
          return{
            ...base,
            step:4,
            targetPrompt:gstr(glang,'rt_target_4'),
            slots:nextSlots,
            choices:shuffle([
              {id:'serve_pitha',icon:'🥟',text:gstr(glang,'rt_c_pitha'),order:4},
              {id:'cold_ice',icon:'🧊',text:gstr(glang,'rt_c_cold'),order:9}
            ]),
            feedback:gstr(glang,'rt_fb_leaves'),
            feedbackType:'good',
            correct:g.correct+1,
            attempts:g.attempts+1
          };
        }
        return finish({...base,step:3,targetPrompt:gstr(glang,'rt_target_done'),slots:nextSlots,feedback:gstr(glang,'rt_target_done'),feedbackType:'good'},true);
      }
      return{...base,attempts:g.attempts+1,feedback:gstr(glang,'rt_fb_almost'),feedbackType:'rest'};
    }
    if(g.step===4){
      if(value==='serve_pitha'){
        const nextSlots=g.slots.map(s=>s.id===4?{...s,text:gstr(glang,'rt_slot_pitha_done'),filled:true}:s);
        return finish({...base,step:4,targetPrompt:gstr(glang,'rt_target_done'),slots:nextSlots,feedback:gstr(glang,'rt_target_done'),feedbackType:'good'},true);
      }
      return{...base,attempts:g.attempts+1,feedback:gstr(glang,'rt_fb_almost'),feedbackType:'rest'};
    }
  }
  if(action==='routine-move'){
    const [idx,delta]=value.split(':').map(Number),order=[...g.order],to=idx+delta;
    if(to<0||to>=order.length)return g;
    [order[idx],order[to]]=[order[to],order[idx]];
    return{...g,order};
  }
  if(action==='routine-check'){
    const ok=g.order.every((x,i)=>x===ROUTINE[i]);
    return ok?finish(base,true):{...base,attempts:g.attempts+1,errorStreak:g.errorStreak+1,feedback:gstr(glang,'rt_fb_almost'),feedbackType:'rest'};
  }

  if(action==='music-answer'){
    if(value!==g.target){
      return{...base,attempts:g.attempts+1,errorStreak:g.errorStreak+1,feedback:gstr(glang,g.hintKey||'mu_hint'),feedbackType:'rest'};
    }
    const nextIdx=(g.roundIdx||0)+1;
    const total=g.totalSteps||1;
    if(nextIdx>=total)return finish({...base,correct:g.correct+1,attempts:g.attempts+1},true);
    const nextRound=buildMusicRound(nextIdx,safeLevel,glang);
    return{...base,...nextRound,roundIdx:nextIdx,step:nextIdx+1,correct:g.correct+1,attempts:g.attempts+1,errorStreak:0,feedback:gstr(glang,'mu_round_good'),feedbackType:'good'};
  }

  if(action==='loom-toggle'){
    const cells=[...g.cells],i=Number(value);
    cells[i]=cells[i]?0:1;
    const hintCells=(g.hintCells||[]).filter(h=>h!==i);
    return{...g,cells,hintCells,feedback:''};
  }
  if(action==='loom-reset'){
    return{...g,cells:Array(25).fill(0),hintCells:[],feedback:''};
  }
  if(action==='loom-check'){
    const ok=g.cells.every((v,i)=>v===g.target[i]);
    if(ok){
      return finish({...base,feedback:gstr(glang,'wm_done'),feedbackType:'good'},true);
    }
    const matched=g.cells.reduce((acc,v,i)=>acc+(v===g.target[i]?1:0),0);
    const diff=25-matched;
    return{
      ...base,
      attempts:g.attempts+1,
      errorStreak:g.errorStreak+1,
      feedback:gstr(glang,'wm_growing').replace('{matched}',matched).replace('{diff}',diff),
      feedbackType:'rest'
    };
  }

  if(action==='difference-tap'){
    const targets=g.diffTargets||['flower'];
    const found=g.differencesFound||[];
    if(targets.includes(value)){
      if(found.includes(value))return g;
      const nextFound=[...found,value];
      if(nextFound.length>=targets.length){
        return finish({...base,differencesFound:nextFound,step:targets.length,correct:g.correct+1,attempts:g.attempts+1,feedback:gstr(glang,'df_found'),feedbackType:'good'},true);
      }
      return{
        ...base,
        differencesFound:nextFound,
        step:nextFound.length+1,
        correct:g.correct+1,
        attempts:g.attempts+1,
        errorStreak:0,
        feedback:gstr(glang,'df_step_good'),
        feedbackType:'good'
      };
    }
    return{
      ...base,
      attempts:g.attempts+1,
      feedback:gstr(glang,'df_hint'),
      feedbackType:'rest'
    };
  }

  if(action==='bloom-touch'){
    const swaras=['sa','re','ga','ma','pa','dha','ni'];
    const flowers=['🌸','🌺','🪷','🌼','🌷'];
    const idx=(g.blossoms?.length||0);
    const flower=flowers[idx%flowers.length];
    const swara=swaras[idx%swaras.length];
    const PAD_NAME_KEY={'Tea Bush':'bg_name_tea','Morning Dew':'bg_name_dew','Lotus Pond':'bg_name_lotus','Kopou Branch':'bg_name_orchid'};
    const padKey=PAD_NAME_KEY[value];
    const padLabel=padKey?gstr(glang,padKey):(value||gstr(glang,'bg_name_default'));
    const blossoms=[...(g.blossoms||[]),{id:Date.now()+idx,flower,swara,label:padLabel}];
    const next={
      ...base,
      blossoms,
      step:Math.min(5,blossoms.length),
      correct:g.correct+1,
      feedback:gstr(glang,'bg_bloom').replace('{swara}',swara.toUpperCase()),
      feedbackType:'good'
    };
    if(blossoms.length>=6){
      return finish(next,true);
    }
    return next;
  }
  if(action==='bloom-complete'){
    return finish(base,true);
  }

  if(action==='everyday-answer'){
    const expectedId=g.correctId||'cup';
    if(value===expectedId){
      const nextIdx=(g.roundIdx||0)+1;
      const total=g.totalSteps||1;
      if(nextIdx>=total){
        return finish({...base,correct:g.correct+1,attempts:g.attempts+1,feedback:gstr(glang,'ec_good'),feedbackType:'good'},true);
      }
      const nextRound=buildEverydayRound(nextIdx,safeLevel,glang);
      return{...base,...nextRound,roundIdx:nextIdx,step:nextIdx+1,correct:g.correct+1,attempts:g.attempts+1,errorStreak:0,feedback:gstr(glang,'ec_round_good'),feedbackType:'good'};
    }
    return{...base,attempts:g.attempts+1,feedback:gstr(glang,g.retryKey||'ec_retry'),feedbackType:'rest'};
  }

  if(action==='picture-answer'){
    if(value===g.target?.id){
      const nextIdx=(g.roundIdx||0)+1;
      const total=g.totalSteps||1;
      if(nextIdx>=total){
        return finish({...base,correct:g.correct+1,attempts:g.attempts+1,feedback:gstr(glang,'pm_good'),feedbackType:'good'},true);
      }
      const nextRound=buildPictureMatchRound(nextIdx,safeLevel,glang);
      return{...base,...nextRound,roundIdx:nextIdx,step:nextIdx+1,correct:g.correct+1,attempts:g.attempts+1,errorStreak:0,feedback:gstr(glang,'pm_round_good'),feedbackType:'good'};
    }
    return{...base,attempts:g.attempts+1,feedback:gstr(glang,'pm_retry'),feedbackType:'rest'};
  }

  if(action==='find-object-answer'){
    if(value===g.target?.id){
      const nextIdx=(g.roundIdx||0)+1;
      const total=g.totalSteps||1;
      if(nextIdx>=total){
        return finish({...base,correct:g.correct+1,attempts:g.attempts+1,feedback:gstr(glang,'fo_good'),feedbackType:'good'},true);
      }
      const nextRound=buildFindObjectRound(nextIdx,safeLevel,glang);
      return{...base,...nextRound,roundIdx:nextIdx,step:nextIdx+1,correct:g.correct+1,attempts:g.attempts+1,errorStreak:0,feedback:gstr(glang,'fo_round_good'),feedbackType:'good'};
    }
    return{...base,attempts:g.attempts+1,feedback:gstr(glang,'fo_retry'),feedbackType:'rest'};
  }

  if(action==='remember-ready'){
    return{...base,phase:'recall',feedback:''};
  }
  if(action==='remember-peek'){
    return{...base,phase:'study',feedback:''};
  }
  if(action==='remember-answer'){
    if(value===g.target?.id){
      const nextIdx=(g.roundIdx||0)+1;
      const total=g.totalSteps||1;
      if(nextIdx>=total){
        return finish({...base,correct:g.correct+1,attempts:g.attempts+1,feedback:gstr(glang,'rp_good'),feedbackType:'good'},true);
      }
      const nextRound=buildRememberRound(nextIdx,safeLevel,glang);
      return{...base,...nextRound,roundIdx:nextIdx,step:nextIdx+1,correct:g.correct+1,attempts:g.attempts+1,errorStreak:0,feedback:gstr(glang,'rp_round_good'),feedbackType:'good'};
    }
    return{...base,attempts:g.attempts+1,feedback:gstr(glang,'rp_retry'),feedbackType:'rest'};
  }

  if(action==='sort-select'){
    const targetCat=g.targetCategory||'kitchen';
    const needed=g.neededCount||2;
    const item=g.items?.find(i=>i.id===value);
    if(item?.category===targetCat){
      if((g.selected||[]).includes(value))return g;
      const selected=[...(g.selected||[]),value];
      if(selected.length>=needed){
        const nextIdx=(g.roundIdx||0)+1;
        const total=g.totalSteps||1;
        if(nextIdx>=total){
          return finish({...base,selected,correct:g.correct+1,attempts:g.attempts+1,feedback:gstr(glang,'so_win'),feedbackType:'good'},true);
        }
        const nextRound=buildSortRound(nextIdx,safeLevel,glang);
        return{...base,...nextRound,roundIdx:nextIdx,step:nextIdx+1,correct:g.correct+1,attempts:g.attempts+1,errorStreak:0,feedback:gstr(glang,'so_round_good'),feedbackType:'good'};
      }
      return{...base,selected,correct:g.correct+1,attempts:g.attempts+1,feedback:gstr(glang,g.goodKey||'so_good'),feedbackType:'good'};
    }
    return{...base,attempts:g.attempts+1,feedback:gstr(glang,g.retryKey||'so_retry'),feedbackType:'rest'};
  }

  if(action==='face-answer'){
    if(value===g.target?.id){
      const nextIdx=(g.roundIdx||0)+1;
      const total=g.totalSteps||1;
      if(nextIdx>=total){
        return finish({...base,correct:g.correct+1,attempts:g.attempts+1,feedback:gstr(glang,'ff_good'),feedbackType:'good'},true);
      }
      const nextRound=buildFacesRound(nextIdx,safeLevel,glang);
      return{...base,...nextRound,roundIdx:nextIdx,step:nextIdx+1,correct:g.correct+1,attempts:g.attempts+1,errorStreak:0,feedback:gstr(glang,'ff_round_good'),feedbackType:'good'};
    }
    return{...base,attempts:g.attempts+1,feedback:gstr(glang,g.retryKey||'ff_retry'),feedbackType:'rest'};
  }

  if(action==='which-changed-answer'){
    const expected=g.correctId||'cup_changed';
    if(value===expected){
      const nextIdx=(g.roundIdx||0)+1;
      const total=g.totalSteps||1;
      if(nextIdx>=total){
        return finish({...base,correct:g.correct+1,attempts:g.attempts+1,feedback:gstr(glang,'wc_good'),feedbackType:'good'},true);
      }
      const nextRound=buildWhichChangedRound(nextIdx,safeLevel,glang);
      return{...base,...nextRound,roundIdx:nextIdx,step:nextIdx+1,correct:g.correct+1,attempts:g.attempts+1,errorStreak:0,feedback:gstr(glang,'wc_round_good'),feedbackType:'good'};
    }
    return{...base,attempts:g.attempts+1,feedback:gstr(glang,'wc_retry'),feedbackType:'rest'};
  }

  if(action==='sound-answer'){
    const expected=g.soundId||'rain';
    if(value===expected){
      const nextIdx=(g.roundIdx||0)+1;
      const total=g.totalSteps||1;
      if(nextIdx>=total){
        return finish({...base,correct:g.correct+1,attempts:g.attempts+1,feedback:gstr(glang,g.goodKey||'sr_good'),feedbackType:'good'},true);
      }
      const nextRound=buildSoundRound(nextIdx,safeLevel,glang);
      return{...base,...nextRound,roundIdx:nextIdx,step:nextIdx+1,correct:g.correct+1,attempts:g.attempts+1,errorStreak:0,feedback:gstr(glang,'sr_round_good'),feedbackType:'good'};
    }
    return{...base,attempts:g.attempts+1,feedback:gstr(glang,g.retryKey||'sr_retry'),feedbackType:'rest'};
  }

  return g;
}

export function stepGame(g, { action, value }) {
  return reduceGame(g, action, value);
}


/**
 * SmritiSetu — Surface 3: Cognitive Games & 5 Playable Engines (games-engine.js)
 * ----------------------------------------------------------------------------
 * Unifies:
 *   - Legacy Module 06: Game Library Grid
 *   - Legacy Module 07: Memory Match Engine (North-East cultural emblems)
 *   - Legacy Module 08: Sequence Recall Engine (Traditional swara notes on bamboo flute)
 *   - Legacy Module 09: Object Naming Engine (Speech recognition / touch recognition)
 *   - Legacy Module 10: Routine Recall Engine (Ordering ritual steps: Tea preparation)
 *   - Legacy Module 15: Music Memory Engine (Recognizing folk melodies)
 *   - Legacy Module 11: Session Result Celebration Modal (Flute gift, positive reinforcement)
 *   - Legacy Module 12: Adaptive Difficulty Calibration Drawer (3-session stabilization rule)
 *
 * Integrated with SmritiTelemetry (v1.2.0), SmritiBaseline, and SmritiInsightsEngine.
 */
(function (global) {
  "use strict";

  var activeGameId = null; // null = library grid view
  var activeTracker = null;
  var currentLevel = 1;
  var roundStartTime = 0;

  var GAMES_METADATA = [
    {
      id: "memory_match",
      title: "চিত্ৰ জোৰা মিলন • Memory Match",
      icon: "style",
      category: "Visual Memory & Association",
      description: "Flip and match familiar Assamese and North-East cultural emblems.",
      color: "#083727"
    },
    {
      id: "sequence_recall",
      title: "সুৰৰ ক্ৰম ধাৰণ • Sequence Recall",
      icon: "music_note",
      category: "Working Memory & Auditory Attention",
      description: "Listen to the Indian classical swaras and repeat the pattern on the bamboo flute.",
      color: "#fe8c58"
    },
    {
      id: "object_naming",
      title: "সামগ্ৰী চিনাকি • Object Naming",
      icon: "record_voice_over",
      category: "Language Recall & Semantic Memory",
      description: "Identify authentic household and cultural items by voice or touch.",
      color: "#234e3d"
    },
    {
      id: "routine_recall",
      title: "দৈনিক নিয়ম সজোৱা • Routine Recall",
      icon: "playlist_add_check",
      category: "Executive Function & Procedural Memory",
      description: "Arrange the traditional steps for brewing aromatic Assam tea in correct sequence.",
      color: "#8b4513"
    },
    {
      id: "music_memory",
      title: "লৌকিক গীত স্মৰণ • Music Memory",
      icon: "hearing",
      category: "Long-Term Cultural Memory & Mood Elevation",
      description: "Listen to famous folk phrases (Bihu, Tokari, Baul) and match the festive song.",
      color: "#1a4699"
    },
    {
      id: "find_difference",
      title: "পাৰ্থক্য বিচাৰক • Spot the Difference",
      icon: "search",
      category: "Visual Focus & Calm Observation",
      description: "Observe two traditional Assam tea sets and gently touch the peaceful difference.",
      color: "#c2185b"
    },
    {
      id: "bloom_garden",
      title: "প্ৰশান্তি ফুলনি • Calm Bloom Garden",
      icon: "nature",
      category: "Sensory Relaxation & Swara Chimes",
      description: "Touch the Brahmaputra morning canvas to blossom Kopou orchids with soft classical swaras.",
      color: "#166534"
    }
  ];

  function renderGameLibrary() {
    var cardsHtml = GAMES_METADATA.map(function (game) {
      var level = global.SmritiAdaptiveEngine ? global.SmritiAdaptiveEngine.getLevel(game.id) : 1;
      return (
        '<div class="game-select-card" data-launch-game="' + game.id + '">' +
        '  <div class="game-card-header">' +
        '    <span class="material-symbols-outlined game-icon" style="color:' + game.color + ';">' + game.icon + '</span>' +
        '    <span class="game-level-chip">স্তৰ ' + level + ' • Level ' + level + '</span>' +
        '  </div>' +
        '  <h3 class="game-title">' + game.title + '</h3>' +
        '  <div class="game-category">' + game.category + '</div>' +
        '  <p class="game-desc">' + game.description + '</p>' +
        '  <div class="game-action-footer">' +
        '    <button class="btn btn-primary btn-game-play">' +
        '      <span class="material-symbols-outlined">play_arrow</span> খেল আৰম্ভ কৰক • Play' +
        '    </button>' +
        '    <button class="btn-info-drawer" data-drawer-game="' + game.id + '" aria-label="View Adaptive Level Info">' +
        '      <span class="material-symbols-outlined">analytics</span>' +
        '    </button>' +
        '  </div>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="games-library-view">' +
      '  <div class="library-hero">' +
      '    <h2 class="library-title">স্মৃতি আৰু মনোযোগ খেল • Cognitive Games</h2>' +
      '    <p class="library-sub">Cultural stimulation exercises designed to preserve cognitive agility and daily independence</p>' +
      '  </div>' +
      '  <div class="games-grid">' + cardsHtml + '</div>' +
      '</div>'
    );
  }

  // =========================================================================
  // 1. ENGINE: MEMORY MATCH
  // =========================================================================
  var memoryMatchCards = [];
  var flippedCards = [];
  var matchedCount = 0;

  function initMemoryMatch(container) {
    currentLevel = global.SmritiAdaptiveEngine ? global.SmritiAdaptiveEngine.getLevel("memory_match") : 1;
    activeTracker = global.SmritiTelemetry ? global.SmritiTelemetry.createSession("memory_match", currentLevel) : null;

    var baseCards = [
      { id: "japi", name: "জাপি (Japi)", icon: "👒" },
      { id: "gamosa", name: "গামোচা (Gamosa)", icon: "🧣" },
      { id: "xorai", name: "শৰাই (Xorai)", icon: "🏆" },
      { id: "dhol", name: "ঢোল (Dhol)", icon: "🥁" },
      { id: "kopou", name: "কপৌ ফুল (Kopou)", icon: "🌸" },
      { id: "tamul", name: "তামোল (Tamul)", icon: "🍃" }
    ];

    var pairCount = currentLevel >= 3 ? 6 : (currentLevel >= 2 ? 4 : 3);
    var selected = baseCards.slice(0, pairCount);
    var deck = [];

    selected.forEach(function (c, idx) {
      deck.push({ cardId: c.id, name: c.name, icon: c.icon, uid: "a_" + idx });
      deck.push({ cardId: c.id, name: c.name, icon: c.icon, uid: "b_" + idx });
    });

    // Shuffle deck
    deck.sort(function () { return 0.5 - Math.random(); });
    memoryMatchCards = deck;
    flippedCards = [];
    matchedCount = 0;
    roundStartTime = Date.now();

    renderMemoryMatchUI(container);
  }

  function renderMemoryMatchUI(container) {
    var totalPairs = memoryMatchCards.length / 2;

    var gridHtml = memoryMatchCards.map(function (c, index) {
      return (
        '<div class="match-card" data-card-idx="' + index + '" role="button" tabindex="0" aria-label="Card ' + (index + 1) + '">' +
        '  <div class="match-card-inner">' +
        '    <div class="match-card-front">🌿</div>' +
        '    <div class="match-card-back">' +
        '      <span class="match-card-emoji">' + c.icon + '</span>' +
        '      <span class="match-card-title">' + c.name + '</span>' +
        '    </div>' +
        '  </div>' +
        '</div>'
      );
    }).join("");

    var uiHtml =
      '<div class="active-game-container animate-fade">' +
      '  <div class="game-top-bar">' +
      '    <button class="btn btn-secondary btn-small" id="game-exit-btn">&larr; ওলাই যাওক • Exit</button>' +
      '    <div class="game-heading-wrap">' +
      '      <h3>চিত্ৰ জোৰা মিলন • Memory Match</h3>' +
      '      <span class="game-badge">জোৰা বাকী: <span id="pairs-left">' + (totalPairs - matchedCount) + '</span> / ' + totalPairs + '</span>' +
      '    </div>' +
      '    <button class="btn btn-secondary btn-small" id="game-hint-btn">' +
      '      <span class="material-symbols-outlined">lightbulb</span> ইংগিত' +
      '    </button>' +
      '  </div>' +
      '  <div class="match-cards-grid grid-' + (memoryMatchCards.length <= 8 ? '4' : '4') + '">' + gridHtml + '</div>' +
      '</div>';

    container.innerHTML = uiHtml;

    container.querySelector("#game-exit-btn").addEventListener("click", function () {
      if (activeTracker) activeTracker.markAbandoned();
      activeGameId = null;
      SmritiGamesEngine.render(container);
    });

    container.querySelector("#game-hint-btn").addEventListener("click", function () {
      if (activeTracker) activeTracker.recordHint();
      if (global.SmritiVoice) {
        global.SmritiVoice.speak("Take your time. Notice the colors and familiar cultural shapes.");
      }
    });

    var cardElements = container.querySelectorAll(".match-card");
    cardElements.forEach(function (el) {
      el.addEventListener("click", function () {
        var idx = parseInt(el.getAttribute("data-card-idx"), 10);
        handleMemoryCardClick(idx, el, container);
      });
    });
  }

  function handleMemoryCardClick(idx, el, container) {
    if (flippedCards.length >= 2 || el.classList.contains("flipped") || el.classList.contains("matched")) return;

    var reactionMs = Date.now() - roundStartTime;
    if (activeTracker) activeTracker.recordFirstInteraction();

    if (global.SmritiAudio && global.SmritiAudio.playNote) {
      global.SmritiAudio.playNote("Sa", "bell", 0.4);
    }

    el.classList.add("flipped");
    flippedCards.push({ idx: idx, card: memoryMatchCards[idx], el: el });

    if (flippedCards.length === 2) {
      var c1 = flippedCards[0];
      var c2 = flippedCards[1];

      if (c1.card.cardId === c2.card.cardId) {
        // MATCH!
        setTimeout(function () {
          c1.el.classList.add("matched");
          c2.el.classList.add("matched");
          if (global.SmritiAudio && global.SmritiAudio.playNote) {
            global.SmritiAudio.playNote("Pa", "flute", 0.8);
          }
          if (activeTracker) activeTracker.recordTrial(reactionMs, true, 0, false);
          matchedCount++;
          var pairsLeftEl = container.querySelector("#pairs-left");
          if (pairsLeftEl) pairsLeftEl.innerText = (memoryMatchCards.length / 2 - matchedCount);

          flippedCards = [];
          roundStartTime = Date.now();

          if (matchedCount >= memoryMatchCards.length / 2) {
            // Completed!
            finishGameSession(container, "Memory Match");
          }
        }, 600);
      } else {
        // NO MATCH
        if (activeTracker) activeTracker.recordTrial(reactionMs, false, 0, false);
        setTimeout(function () {
          c1.el.classList.remove("flipped");
          c2.el.classList.remove("flipped");
          flippedCards = [];
          roundStartTime = Date.now();
        }, 1200);
      }
    }
  }

  // =========================================================================
  // 2. ENGINE: SEQUENCE RECALL (Bamboo Flute Swaras)
  // =========================================================================
  var sequenceNotes = [];
  var playerSequence = [];
  var availableSwaras = ["Sa", "Re", "Ga", "Pa", "Dha"];

  function initSequenceRecall(container) {
    currentLevel = global.SmritiAdaptiveEngine ? global.SmritiAdaptiveEngine.getLevel("sequence_recall") : 1;
    activeTracker = global.SmritiTelemetry ? global.SmritiTelemetry.createSession("sequence_recall", currentLevel) : null;

    var seqLength = currentLevel + 2; // Level 1: 3 notes, Level 2: 4 notes, etc.
    sequenceNotes = [];
    for (var i = 0; i < seqLength; i++) {
      var rIdx = Math.floor(Math.random() * (Math.min(3 + currentLevel, availableSwaras.length)));
      sequenceNotes.push(availableSwaras[rIdx]);
    }
    playerSequence = [];

    renderSequenceRecallUI(container);
    setTimeout(function () {
      playSequenceToUser(container);
    }, 800);
  }

  function renderSequenceRecallUI(container) {
    var keysHtml = availableSwaras.map(function (note) {
      return (
        '<button class="swara-key" data-swara="' + note + '">' +
        '  <span class="swara-name">' + note + '</span>' +
        '  <span class="swara-inst">🪈 Flute</span>' +
        '</button>'
      );
    }).join("");

    var uiHtml =
      '<div class="active-game-container animate-fade">' +
      '  <div class="game-top-bar">' +
      '    <button class="btn btn-secondary btn-small" id="game-exit-btn">&larr; ওলাই যাওক • Exit</button>' +
      '    <div class="game-heading-wrap">' +
      '      <h3>সুৰৰ ক্ৰম ধাৰণ • Sequence Recall</h3>' +
      '      <span class="game-badge" id="sequence-status">সুৰটো শুনি আছোঁ... • Listening</span>' +
      '    </div>' +
      '    <button class="btn btn-secondary btn-small" id="replay-seq-btn">' +
      '      <span class="material-symbols-outlined">replay</span> পুনৰ শুনক' +
      '    </button>' +
      '  </div>' +
      '  <div class="sequence-display-area">' +
      '    <div class="flute-hero-icon">🪈</div>' +
      '    <div class="sequence-dots" id="seq-dots"></div>' +
      '    <p class="sequence-instruction" id="seq-instruction">প্ৰথমে বাঁহীৰ সুৰৰ ক্ৰমটো মন দি শুনক</p>' +
      '  </div>' +
      '  <div class="swara-keyboard">' + keysHtml + '</div>' +
      '</div>';

    container.innerHTML = uiHtml;

    container.querySelector("#game-exit-btn").addEventListener("click", function () {
      if (activeTracker) activeTracker.markAbandoned();
      activeGameId = null;
      SmritiGamesEngine.render(container);
    });

    container.querySelector("#replay-seq-btn").addEventListener("click", function () {
      if (activeTracker) activeTracker.recordHint();
      playSequenceToUser(container);
    });

    container.querySelectorAll(".swara-key").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var note = btn.getAttribute("data-swara");
        handleSwaraPress(note, container);
      });
    });
  }

  function playSequenceToUser(container) {
    var instr = container.querySelector("#seq-instruction");
    var statusEl = container.querySelector("#sequence-status");
    if (instr) instr.innerText = "সুৰ শুনি আছে... • Listen to the flute...";
    if (statusEl) statusEl.innerText = "সুৰ বাজি আছে...";

    var dotsEl = container.querySelector("#seq-dots");
    if (dotsEl) {
      dotsEl.innerHTML = sequenceNotes.map(function () { return '<span class="seq-dot"></span>'; }).join("");
    }

    if (global.SmritiAudio && global.SmritiAudio.playMelody) {
      global.SmritiAudio.playMelody(sequenceNotes, "flute", 600, function (note, idx) {
        if (dotsEl && dotsEl.children[idx]) {
          dotsEl.children[idx].classList.add("active");
        }
      }, function () {
        if (instr) instr.innerText = "এতিয়া আপুনি সেই একেই ক্ৰমত টিপক • Now repeat the notes";
        if (statusEl) statusEl.innerText = "আপোনাৰ পাল • Your turn";
        roundStartTime = Date.now();
      });
    }
  }

  function handleSwaraPress(note, container) {
    if (global.SmritiAudio && global.SmritiAudio.playNote) {
      global.SmritiAudio.playNote(note, "flute", 0.7);
    }

    var reactionMs = Date.now() - roundStartTime;
    playerSequence.push(note);
    var curIdx = playerSequence.length - 1;

    if (note === sequenceNotes[curIdx]) {
      // Correct step
      var dotsEl = container.querySelector("#seq-dots");
      if (dotsEl && dotsEl.children[curIdx]) {
        dotsEl.children[curIdx].classList.add("correct");
      }

      if (playerSequence.length === sequenceNotes.length) {
        // Complete sequence correct!
        if (activeTracker) activeTracker.recordTrial(reactionMs, true, 0, false);
        setTimeout(function () {
          finishGameSession(container, "Sequence Recall");
        }, 700);
      }
    } else {
      // Missed note
      if (activeTracker) activeTracker.recordTrial(reactionMs, false, 0, true);
      var statusEl = container.querySelector("#sequence-status");
      if (statusEl) statusEl.innerText = "পুনৰ চেষ্টা কৰোঁ আহক • Let's try again";
      playerSequence = [];
      setTimeout(function () {
        playSequenceToUser(container);
      }, 900);
    }
  }

  // =========================================================================
  // 3. ENGINE: OBJECT NAMING
  // =========================================================================
  var objectItems = [];
  var currentObjIndex = 0;

  function initObjectNaming(container) {
    currentLevel = global.SmritiAdaptiveEngine ? global.SmritiAdaptiveEngine.getLevel("object_naming") : 1;
    activeTracker = global.SmritiTelemetry ? global.SmritiTelemetry.createSession("object_naming", currentLevel) : null;

    objectItems = [
      {
        id: "xorai",
        name: "শৰাই (Xorai)",
        icon: "🏆",
        hint: "পিতল বা কাঁহেৰে নিৰ্মিত সন্মানৰ শৰাই",
        options: ["শৰাই (Xorai)", "ঘটি (Pitcher)", "কাঁহী (Plate)"]
      },
      {
        id: "gamosa",
        name: "গামোচা (Gamosa)",
        icon: "🧣",
        hint: "ৰঙা ফুল কটা বগা কপাহী কাপোৰ",
        options: ["গামোচা (Gamosa)", "চাদৰ (Chador)", "চেলেং (Seleng)"]
      },
      {
        id: "japi",
        name: "জাপি (Japi)",
        icon: "👒",
        hint: "বাঁহ-বেতেৰে তৈয়াৰী অসমৰ মূৰত পিন্ধা টুপি",
        options: ["জাপি (Japi)", "পাগুৰি (Turban)", "মুকুতা (Crown)"]
      },
      {
        id: "dhol",
        name: "ঢোল (Dhol)",
        icon: "🥁",
        hint: "বিহুৰ বাদ্যযন্ত্ৰ কাঠ আৰু চামৰাৰ",
        options: ["ঢোল (Dhol)", "খোল (Khol)", "মৃদংগ (Mridanga)"]
      }
    ];

    currentObjIndex = 0;
    roundStartTime = Date.now();
    renderObjectNamingRound(container);
  }

  function renderObjectNamingRound(container) {
    var item = objectItems[currentObjIndex];

    var optionsHtml = item.options.map(function (opt) {
      return (
        '<button class="btn btn-large btn-outline naming-opt-btn" data-choice="' + opt + '">' +
        '  ' + opt +
        '</button>'
      );
    }).join("");

    var uiHtml =
      '<div class="active-game-container animate-fade">' +
      '  <div class="game-top-bar">' +
      '    <button class="btn btn-secondary btn-small" id="game-exit-btn">&larr; Exit</button>' +
      '    <div class="game-heading-wrap">' +
      '      <h3>সামগ্ৰী চিনাকি • Object Naming</h3>' +
      '      <span class="game-badge">সামগ্ৰী ' + (currentObjIndex + 1) + ' / ' + objectItems.length + '</span>' +
      '    </div>' +
      '    <button class="btn btn-secondary btn-small" id="game-hint-btn">' +
      '      <span class="material-symbols-outlined">lightbulb</span> ইংগিত' +
      '    </button>' +
      '  </div>' +
      '  <div class="naming-display-card">' +
      '    <div class="object-icon-hero">' + item.icon + '</div>' +
      '    <p class="naming-prompt">এই চিনাকি বস্তুটোৰ নাম কি? তলত সঠিক বিকল্প বাছক:</p>' +
      '  </div>' +
      '  <div class="naming-options-grid">' + optionsHtml + '</div>' +
      '</div>';

    container.innerHTML = uiHtml;

    container.querySelector("#game-exit-btn").addEventListener("click", function () {
      if (activeTracker) activeTracker.markAbandoned();
      activeGameId = null;
      SmritiGamesEngine.render(container);
    });

    container.querySelector("#game-hint-btn").addEventListener("click", function () {
      if (activeTracker) activeTracker.recordHint();
      if (global.SmritiVoice) global.SmritiVoice.speak(item.hint);
    });

    // Touch choice buttons
    container.querySelectorAll(".naming-opt-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var choice = btn.getAttribute("data-choice");
        var reactionMs = Date.now() - roundStartTime;
        var isCorrect = choice === item.options[0]; // First option is correct answer

        if (isCorrect) {
          btn.classList.add("correct-btn");
          if (global.SmritiAudio && global.SmritiAudio.playNote) {
            global.SmritiAudio.playNote("Sa2", "bell", 0.8);
          }
          if (activeTracker) activeTracker.recordTrial(reactionMs, true, 0, false);
          setTimeout(function () {
            advanceObjectNaming(container);
          }, 600);
        } else {
          btn.classList.add("wrong-btn");
          if (activeTracker) activeTracker.recordTrial(reactionMs, false, 0, false);
          setTimeout(function () {
            btn.classList.remove("wrong-btn");
          }, 800);
        }
      });
    });
  }

  function advanceObjectNaming(container) {
    currentObjIndex++;
    if (currentObjIndex < objectItems.length) {
      roundStartTime = Date.now();
      renderObjectNamingRound(container);
    } else {
      finishGameSession(container, "Object Naming");
    }
  }

  // =========================================================================
  // 4. ENGINE: ROUTINE RECALL (Assam Tea Brewing)
  // =========================================================================
  var routineSteps = [];
  var currentStepTarget = 1;

  function initRoutineRecall(container) {
    currentLevel = global.SmritiAdaptiveEngine ? global.SmritiAdaptiveEngine.getLevel("routine_recall") : 1;
    activeTracker = global.SmritiTelemetry ? global.SmritiTelemetry.createSession("routine_recall", currentLevel) : null;

    routineSteps = [
      { order: 1, text: "১. পাত্ৰত পানী লৈ উতলাবলৈ দিয়ক (Boil clean water)", icon: "🫖" },
      { order: 2, text: "২. চাহপাত আৰু সৰুকৈ আদা দিয়ক (Add Assam CTC tea & ginger)", icon: "🌿" },
      { order: 3, text: "৩. গৰম গাখীৰ আৰু সামান্য চেনি দিয়ক (Add warm milk & sugar)", icon: "🥛" },
      { order: 4, text: "৪. সুন্দৰ ৰং নোলোৱালৈকে ফুটাই লওক (Simmer to rich golden color)", icon: "🔥" },
      { order: 5, text: "৫. ছাঁকনিৰে ছাকি কাঁহৰ বাটিত পৰিৱেশন কৰক (Strain into cup)", icon: "☕" }
    ];

    // Shuffle for presentation
    var shuffled = routineSteps.slice().sort(function () { return 0.5 - Math.random(); });
    currentStepTarget = 1;
    roundStartTime = Date.now();

    renderRoutineRecallUI(container, shuffled);
  }

  function renderRoutineRecallUI(container, steps) {
    var cardsHtml = steps.map(function (s) {
      return (
        '<button class="routine-step-btn" data-step-order="' + s.order + '">' +
        '  <span class="routine-step-icon">' + s.icon + '</span>' +
        '  <span class="routine-step-text">' + s.text + '</span>' +
        '</button>'
      );
    }).join("");

    var uiHtml =
      '<div class="active-game-container animate-fade">' +
      '  <div class="game-top-bar">' +
      '    <button class="btn btn-secondary btn-small" id="game-exit-btn">&larr; Exit</button>' +
      '    <div class="game-heading-wrap">' +
      '      <h3>দৈনিক নিয়ম সজোৱা • Routine Recall</h3>' +
      '      <span class="game-badge">খোজ লক্ষ্য: খোজ নম্বৰ ' + currentStepTarget + '</span>' +
      '    </div>' +
      '    <button class="btn btn-secondary btn-small" id="game-hint-btn">' +
      '      <span class="material-symbols-outlined">lightbulb</span> ইংগিত' +
      '    </button>' +
      '  </div>' +
      '  <div class="routine-header-card">' +
      '    <div class="routine-icon-badge">🫖</div>' +
      '    <h4>পুৱাৰ চাহ বনোৱাৰ প্ৰথম খোজৰ পৰা ক্ৰমে টিপক:</h4>' +
      '    <p>Tap the steps in the natural order of making morning Assam tea</p>' +
      '  </div>' +
      '  <div class="routine-steps-list">' + cardsHtml + '</div>' +
      '</div>';

    container.innerHTML = uiHtml;

    container.querySelector("#game-exit-btn").addEventListener("click", function () {
      if (activeTracker) activeTracker.markAbandoned();
      activeGameId = null;
      SmritiGamesEngine.render(container);
    });

    container.querySelector("#game-hint-btn").addEventListener("click", function () {
      if (activeTracker) activeTracker.recordHint();
      var hintMsg = "First step is to boil clean water in the kettle.";
      if (global.SmritiVoice) global.SmritiVoice.speak(hintMsg);
    });

    container.querySelectorAll(".routine-step-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var order = parseInt(btn.getAttribute("data-step-order"), 10);
        var reactionMs = Date.now() - roundStartTime;

        if (order === currentStepTarget) {
          btn.classList.add("completed-step");
          btn.disabled = true;
          if (global.SmritiAudio && global.SmritiAudio.playNote) {
            global.SmritiAudio.playNote("Pa", "bell", 0.5);
          }
          if (activeTracker) activeTracker.recordTrial(reactionMs, true, 0, false);

          currentStepTarget++;
          roundStartTime = Date.now();

          if (currentStepTarget > routineSteps.length) {
            setTimeout(function () {
              finishGameSession(container, "Routine Recall");
            }, 600);
          }
        } else {
          if (activeTracker) activeTracker.recordTrial(reactionMs, false, 0, true);
          btn.classList.add("shake-btn");
          setTimeout(function () { btn.classList.remove("shake-btn"); }, 500);
        }
      });
    });
  }

  // =========================================================================
  // 5. ENGINE: MUSIC MEMORY
  // =========================================================================
  function initMusicMemory(container) {
    currentLevel = global.SmritiAdaptiveEngine ? global.SmritiAdaptiveEngine.getLevel("music_memory") : 1;
    activeTracker = global.SmritiTelemetry ? global.SmritiTelemetry.createSession("music_memory", currentLevel) : null;

    var songs = [
      {
        id: "bihu",
        title: "বসন্তৰ বিহু সুৰ (Spring Bihu Melody)",
        genre: "লোকগীত (Folk)",
        motif: ["Sa", "Re", "Ga", "Pa", "Ga", "Re", "Sa", "Pa", "Dha", "Sa2"],
        instrument: "flute"
      },
      {
        id: "tokari",
        title: "টোকোৰী গীতৰ ধ্যান (Tokari Geet)",
        genre: "আধ্যাত্মিক (Meditative)",
        motif: ["Pa", "Dha", "Pa", "Ga", "Re", "Sa", "Re", "Ga", "Re", "Sa"],
        instrument: "harmonium"
      }
    ];

    var targetSong = songs[0];
    roundStartTime = Date.now();

    var uiHtml =
      '<div class="active-game-container animate-fade">' +
      '  <div class="game-top-bar">' +
      '    <button class="btn btn-secondary btn-small" id="game-exit-btn">&larr; Exit</button>' +
      '    <div class="game-heading-wrap">' +
      '      <h3>লৌকিক গীত স্মৰণ • Music Memory</h3>' +
      '      <span class="game-badge">লোকগীত চিনাকি</span>' +
      '    </div>' +
      '  </div>' +
      '  <div class="music-player-card">' +
      '    <div class="music-wave-disc">🎶</div>' +
      '    <h4>সুৰটো শুনক আৰু গানটো চিনক</h4>' +
      '    <p>Listen to the acoustic flute motif and identify the celebration:</p>' +
      '    <button class="btn btn-primary btn-large" id="play-motif-btn">' +
      '      <span class="material-symbols-outlined">play_arrow</span> সুৰ শুনাওক • Play Folk Motif' +
      '    </button>' +
      '  </div>' +
      '  <div class="music-options-list">' +
      '    <button class="btn btn-outline btn-large music-choice-btn" data-correct="true">' +
      '      🌾 বসন্তৰ ব’হাগ বিহু সুৰ (Bohag Bihu Spring Folk)' +
      '    </button>' +
      '    <button class="btn btn-outline btn-large music-choice-btn" data-correct="false">' +
      '      🪔 দেৱালীৰ আৰতি সুৰ (Diwali Evening Song)' +
      '    </button>' +
      '    <button class="btn btn-outline btn-large music-choice-btn" data-correct="false">' +
      '      🏔️ পাহাৰীয়া মেলাৰ গীত (Winter Fair Theme)' +
      '    </button>' +
      '  </div>' +
      '</div>';

    container.innerHTML = uiHtml;

    container.querySelector("#game-exit-btn").addEventListener("click", function () {
      if (activeTracker) activeTracker.markAbandoned();
      activeGameId = null;
      SmritiGamesEngine.render(container);
    });

    container.querySelector("#play-motif-btn").addEventListener("click", function () {
      if (global.SmritiAudio && global.SmritiAudio.playMelody) {
        global.SmritiAudio.playMelody(targetSong.motif, targetSong.instrument, 500);
      }
    });

    container.querySelectorAll(".music-choice-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var isCorrect = btn.getAttribute("data-correct") === "true";
        var reactionMs = Date.now() - roundStartTime;

        if (isCorrect) {
          btn.classList.add("correct-btn");
          if (activeTracker) activeTracker.recordTrial(reactionMs, true, 0, false);
          setTimeout(function () {
            finishGameSession(container, "Music Memory");
          }, 600);
        } else {
          if (activeTracker) activeTracker.recordTrial(reactionMs, false, 0, false);
          btn.classList.add("wrong-btn");
          setTimeout(function () { btn.classList.remove("wrong-btn"); }, 800);
        }
      });
    });
  }

  // =========================================================================
  // FINISH SESSION: CELEBRATION MODAL & INSIGHTS TRIGGER
  // =========================================================================
  function finishGameSession(container, gameTitle) {
    var result = null;
    if (activeTracker) {
      result = activeTracker.finalize();
    }

    if (global.SmritiAudio && global.SmritiAudio.playCelebration) {
      global.SmritiAudio.playCelebration();
    }

    var record = result ? result.record : { accuracy: 1.0, reaction_time_mean_ms: 2200 };
    var insights = result ? result.insights : null;
    var elderPraise = (insights && insights.roleInsights && insights.roleInsights.elder)
      ? insights.roleInsights.elder.description
      : "বৰ ধুনীয়া! আপুনি অতি নিষ্ঠাৰে খেলি মনটো সতেজ কৰি তুলিলে।";

    var celebrationModal = document.createElement("div");
    celebrationModal.className = "smriti-modal-backdrop";
    celebrationModal.id = "session-celebration-modal";

    celebrationModal.innerHTML =
      '<div class="smriti-modal-sheet celebration-sheet animate-pop">' +
      '  <div class="celebration-hero">🎉</div>' +
      '  <h2 class="celebration-title">অতি উত্তম প্ৰচেষ্টা! • Splendid Work!</h2>' +
      '  <p class="celebration-game-name">' + gameTitle + ' সম্পূৰ্ণ হ’ল</p>' +
      '  <div class="celebration-elder-card">' +
      '    <div class="celebration-elder-icon">🪷</div>' +
      '    <p class="celebration-elder-text">' + elderPraise + '</p>' +
      '  </div>' +
      '  <div class="celebration-stats-pill">' +
      '    <span>মনোযোগ: ' + Math.round(record.accuracy * 100) + '%</span>' +
      '    <span>•</span>' +
      '    <span>সময়: ' + (Math.round(record.total_duration_ms / 1000)) + ' ছেকেণ্ড</span>' +
      '  </div>' +
      '  <div class="celebration-gift-box">' +
      '    <span class="material-symbols-outlined">redeem</span>' +
      '    <span>বাঁহীৰ সুৰৰ উপহাৰ উপভোগ কৰক • Listen to Flute Gift</span>' +
      '  </div>' +
      '  <div class="celebration-actions">' +
      '    <button class="btn btn-primary btn-large btn-full" id="finish-continue-btn">' +
      '      ঘৰলৈ উভতি যাওক • Continue to Home' +
      '    </button>' +
      '  </div>' +
      '</div>';

    document.body.appendChild(celebrationModal);

    celebrationModal.querySelector("#finish-continue-btn").addEventListener("click", function () {
      celebrationModal.remove();
      activeGameId = null;
      if (global.SmritiRouter) global.SmritiRouter.navigate("home");
    });
  }

  // =========================================================================
  // ADAPTIVE CALIBRATION DRAWER
  // =========================================================================
  function renderAdaptiveDrawer(gameId) {
    var state = global.SmritiAdaptiveEngine ? global.SmritiAdaptiveEngine.getState(gameId) : { currentLevel: 1, consecutiveHighScores: 0 };
    var gameMeta = GAMES_METADATA.find(function (g) { return g.id === gameId; }) || GAMES_METADATA[0];

    var drawer = document.createElement("div");
    drawer.className = "smriti-modal-backdrop";
    drawer.id = "adaptive-drawer";

    drawer.innerHTML =
      '<div class="smriti-modal-sheet" role="dialog">' +
      '  <div class="modal-header">' +
      '    <h3>অভিযোজন ক্ষমতা • Adaptive Level Calibration</h3>' +
      '    <button class="modal-close" id="adaptive-drawer-close">&times;</button>' +
      '  </div>' +
      '  <div class="adaptive-game-info">' +
      '    <h4>' + gameMeta.title + '</h4>' +
      '    <div class="current-level-badge">বৰ্তমান স্তৰ: Level ' + state.currentLevel + ' of 5</div>' +
      '  </div>' +
      '  <div class="adaptive-rule-box">' +
      '    <h5>৩-অধিবেশন স্থায়িত্ব নীতি • 3-Session Stabilization Rule:</h5>' +
      '    <p>To ensure frustration-free adaptation, difficulty does not change on a single session. An elder advances to the next level only after maintaining <strong>&ge; 85% accuracy across 3 consecutive sessions</strong>.</p>' +
      '    <div class="progress-streak-dots">' +
      '      <span class="streak-dot ' + (state.consecutiveHighScores >= 1 ? 'filled' : '') + '">Session 1</span>' +
      '      <span class="streak-dot ' + (state.consecutiveHighScores >= 2 ? 'filled' : '') + '">Session 2</span>' +
      '      <span class="streak-dot ' + (state.consecutiveHighScores >= 3 ? 'filled' : '') + '">Session 3 (Promotion)</span>' +
      '    </div>' +
      '  </div>' +
      '  <button class="btn btn-secondary btn-full" id="close-adaptive-btn">Close</button>' +
      '</div>';

    document.body.appendChild(drawer);

    var close = function () { drawer.remove(); };
    drawer.querySelector("#adaptive-drawer-close").addEventListener("click", close);
    drawer.querySelector("#close-adaptive-btn").addEventListener("click", close);
  }

  // =========================================================================
  // MAIN DISPATCHER
  // =========================================================================
  var SmritiGamesEngine = {
    render: function (containerEl) {
      if (!activeGameId) {
        containerEl.innerHTML = renderGameLibrary();
        // Wire launch buttons
        containerEl.querySelectorAll("[data-launch-game]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var gId = btn.getAttribute("data-launch-game");
            SmritiGamesEngine.launchGame(gId, containerEl);
          });
        });
        // Wire adaptive drawer buttons
        containerEl.querySelectorAll("[data-drawer-game]").forEach(function (btn) {
          btn.addEventListener("click", function (e) {
            e.stopPropagation();
            var gId = btn.getAttribute("data-drawer-game");
            renderAdaptiveDrawer(gId);
          });
        });
      } else {
        SmritiGamesEngine.launchGame(activeGameId, containerEl);
      }
    },

    launchGame: function (gameId, containerEl) {
      activeGameId = gameId;
      var container = containerEl || document.getElementById("smriti-surface-container");
      if (!container) return;

      if (gameId === "memory_match") initMemoryMatch(container);
      else if (gameId === "sequence_recall") initSequenceRecall(container);
      else if (gameId === "object_naming") initObjectNaming(container);
      else if (gameId === "routine_recall") initRoutineRecall(container);
      else if (gameId === "music_memory") initMusicMemory(container);
      else initMemoryMatch(container);
    }
  };

  global.SmritiGamesEngine = SmritiGamesEngine;
})(typeof window !== "undefined" ? window : globalThis);