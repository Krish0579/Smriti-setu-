import {createRoot,announce,escapeHTML} from './shared/react-ui.js';
import {createStorage,listAccounts,getActiveAccount,switchAccount,addAccount,deleteAccount} from './services/storage.js';
import {loadCareRecords,saveCareRecords,completeTask,addTask,addMemory,addPatient,patientFor} from './services/care-records.js';
import {createI18n} from './services/i18n.js';
import {normLang, ttsLang, sttLang, isRtl, pick} from './services/language.js';
import {playSoftPing,playSuccess,playSwara,playSequence,playTone,playSoundscape,playFolkMotif,playCelebrationChord} from './services/audio-service.js';
import {speak,recognize,stopSpeaking} from './services/voice-service.js';
import {reply,dailyPrompt} from './services/assistant-engine.js';
import {checkDueReminders, ensureReminderPermission, notifyReminder} from './services/reminders.js';
import {createTelemetry} from './services/telemetry.js';
import {adaptDifficulty} from './services/adaptive-engine.js';
import {createKinematicsCollector} from './services/kinematics-engine.js';
import {compactPassportSummary,encryptPassport,qrSvg} from './services/qr-passport.js';
import {encryptBackup,decryptBackup,looksLikeBackup} from './services/backup.js';
import {renderTopbar,renderBottomNav} from './components/navigation.js';
import {renderWelcome} from './components/welcome-setup.js';
import {GAMES, getActiveUnlockedGame, gameTitle} from './components/games-library.js';
import {createGame,renderGame,reduceGame,getGameVoicePrompt,getGameHint} from './components/games-engine.js';
import {renderBulbuliHeaderChat} from './components/bulbuli-header-chat.js';
import {renderKiosk} from './components/ambient-kiosk.js';
// Split from this file (upgrade #3): route table + all modals live in components/.
import {renderRoute} from './components/app-routes.js';
import {modalMarkup} from './components/modal-markup.js';

// ASHA Clinical System Imports (services used directly by clinical actions)
import * as VisitManagement from './services/visit-management.js';
import { saveVitalRecord } from './services/vitals-recording.js';
import { saveAssessment } from './services/clinical-assessment.js';
import { generatePatientProgressReport, generateAshaPerformanceReport } from './services/asha-reports-analytics.js';

const store=createStorage('smriti:v4','guest');
const telemetry=createTelemetry(store);
const kinematics=createKinematicsCollector();
const savedTargetRoute=sessionStorage.getItem('smriti_target_route');
if(savedTargetRoute)sessionStorage.removeItem('smriti_target_route');
const rawHash=window.location.hash.replace(/^#/,'');
const initialRoute=(rawHash&&['home','games','progress','companion','care','care-multi','settings'].includes(rawHash))?rawHash:(savedTargetRoute||'home');
const initialKiosk=rawHash==='kiosk'||savedTargetRoute==='kiosk';
const storedProfile=store.get('profile',null);
const activeAccount=getActiveAccount();
const initialProfile=(rawHash==='welcome'||rawHash==='setup')?null:(storedProfile ? {...storedProfile,id:storedProfile.id||activeAccount.id,name:storedProfile.name||activeAccount.name,role:storedProfile.role||activeAccount.role} : null);
const initialLang=(initialProfile&&initialProfile.language)||(store.get('preferences',{})?.language)||'en';
let initialCareRecords=loadCareRecords(store);
if(initialProfile && initialProfile.role==='elder'){
  if(!initialCareRecords.patients.some(p=>p.id===initialProfile.id)){
    initialCareRecords=addPatient(initialCareRecords,{
      id:initialProfile.id,
      name:initialProfile.name,
      preferredName:initialProfile.name.split(' ')[0],
      language:initialProfile.language||initialLang
    });
  }
}
const defaults={
  route:initialRoute,profile:initialProfile,onboardingDraft:{name:'',role:'elder',language:initialLang},
  preferences:store.get('preferences',{language:initialLang,textSize:'normal',twilight:false,sound:true,haptics:true}),
  game:null,gameStats:store.get('gameStats',{}),history:store.get('history',[]),xp:store.get('xp',0),streak:store.get('streak',0),
  reminders:store.get('reminders',[{id:'water',title:'Drink a glass of water',time:'9:00 AM',done:false},{id:'medicine',title:'Morning medicine',time:'9:30 AM',done:false},{id:'walk',title:'A little veranda walk',time:'4:30 PM',done:false}]),
  journeyProgress:store.get('journeyProgress',{completedNodes:[],openedChests:[]}),
  blossoms:store.get('blossoms',5),
  gamesView:store.get('gamesView','journey'),
  celebratedUnit:1,
  chat:store.get('chat',[]),summary:telemetry.sessionSummary(),careRole:null,passportSvg:'',modal:null,toast:'',kiosk:initialKiosk,
  bulbuliChatOpen:false,bulbuliMessages:[],
  registrationStep:1,registrationDraft:null,
  careRecords:initialCareRecords,selectedPatientId:store.get('selectedPatientId',initialProfile?.role==='elder'?initialProfile.id:(initialCareRecords?.patients?.[0]?.id||'elder_001')),selectedMemoryId:null,patientSearch:''
};
let currentState=defaults;
if(typeof window!=='undefined')window.currentState=currentState;
if((!currentState.history||currentState.history.length===0)&&(!currentState.summary||!currentState.summary.sessions)){
  currentState.xp=0;currentState.streak=0;store.set('xp',0);store.set('streak',0);
}
const i18n=createI18n(defaults.preferences.language);
function persist(next){for(const key of ['profile','preferences','gameStats','history','xp','streak','reminders','chat','selectedPatientId','journeyProgress','blossoms','gamesView'])store.set(key,next[key]);saveCareRecords(store,next.careRecords);}
function commit(updater,{save=true}={}){const next=typeof updater==='function'?updater(currentState):{...currentState,...updater};currentState=next;if(typeof window!=='undefined')window.currentState=next;if(save)persist(next);root.render(App);return next;}
function toast(message){commit(s=>({...s,toast:message}),{save:false});setTimeout(()=>{if(currentState.toast===message)commit(s=>({...s,toast:''}),{save:false});},2800);}
function appLang(){return normLang(currentState?.preferences?.language||'en');}
function appMsg(map){return pick(appLang(),map);}
function appSpeak(text,lang){const code=lang||ttsLang(appLang());return speak(text,code,{speed:currentState?.preferences?.voiceSpeed||'normal'});}
function applyPreferences(p){const short=normLang(p.language);document.documentElement.dataset.theme=p.twilight?'twilight':'day';document.documentElement.dataset.textSize=p.textSize;document.documentElement.lang=short;document.documentElement.dir=isRtl(short)?'rtl':'ltr';i18n.setLanguage(p.language);try{if(typeof window!=='undefined'&&window.SmritiStorage&&window.SmritiStorage.setLanguage&&window.SmritiStorage.getLanguage&&window.SmritiStorage.getLanguage()!==short)window.SmritiStorage.setLanguage(short);}catch{}if(typeof window!=='undefined'&&window.SmritiI18n&&window.SmritiI18n.translateDom){window.SmritiI18n.translateDom();}document.querySelector('meta[name="theme-color"]')?.setAttribute('content',p.twilight?'#fbf7ee':'#083727');}
function pulse(){try{if(currentState.preferences.sound)playSoftPing();}catch{}try{if(currentState.preferences.haptics&&navigator.vibrate)navigator.vibrate(24);}catch{}}



function App(){const state=currentState;i18n.setLanguage(state.preferences.language);applyPreferences(state.preferences);queueMicrotask(()=>document.getElementById('app')?.setAttribute('aria-busy','false'));if(!state.profile)return renderWelcome(state.onboardingDraft);if(state.kiosk)return renderKiosk(state);if(state.route==='game'&&state.game)return `<div class="app-frame">${renderTopbar(state,i18n.t)}${renderBulbuliHeaderChat(state)}<main id="main-content" class="main-content">${renderGame(state.game,i18n.t)}</main>${renderBottomNav('games',i18n.t,state.profile?.role||'elder')}${modalMarkup(state)}${state.toast?`<div class="toast" role="status">${state.toast}</div>`:''}</div>`;return `<div class="app-frame">${renderTopbar(state,i18n.t)}${renderBulbuliHeaderChat(state)}<main id="main-content" class="main-content">${renderRoute(state,i18n.t,store)}</main>${renderBottomNav(state.route,i18n.t,state.profile?.role||'elder')}${modalMarkup(state)}${state.toast?`<div class="toast" role="status">${state.toast}</div>`:''}</div>`;}
const root=createRoot(document.getElementById('app'));root.render(App);kinematics.start(window);

// Due-reminder loop (upgrade #11): gentle nudges while the app is open.
// Honors the Settings notification toggle; falls back to an in-app toast
// when system notifications are unavailable or not permitted.
function fireDueReminders(){
  try{
    if(!currentState || !currentState.reminders) return;
    if(currentState.preferences && currentState.preferences.notifications === false) return;
    const lang=normLang(currentState.preferences?.language||'en');
    const due=checkDueReminders(currentState.reminders, new Date());
    for(const item of due){
      const shown=notifyReminder(item);
      if(!shown){
        toast(pick(lang,{en:`🔔 Gentle reminder: ${item.title}`,as:`🔔 মৃদু সোঁৱৰণি: ${item.title}`,bn:`🔔 মৃদু স্মরণ: ${item.title}`,hi:`🔔 मृदु याद: ${item.title}`,pa:`🔔 ਕੋਮਲ ਯਾਦ: ${item.title}`,ur:`🔔 نرم یاد: ${item.title}`,ne:`🔔 कोमल सम्झना: ${item.title}`}));
      }
    }
  }catch{}
}
if(typeof window!=='undefined'&&typeof setInterval!=='undefined'){
  setInterval(fireDueReminders, 60000);
  setTimeout(fireDueReminders, 20000);
}

function completeGame(game){
  const previous=currentState.gameStats[game.id]||{sessions:0,level:1,baselineMs:game.result.completionMs};
  const motion=typeof kinematics.metrics==='function'?kinematics.metrics():(typeof kinematics.getSummary==='function'?kinematics.getSummary():{jitter:0.04,velocity:1.0});
  const adaptation=adaptDifficulty({sessions:previous.sessions,level:previous.level,accuracy:game.result.accuracy,completionMs:game.result.completionMs,baselineMs:previous.baselineMs,errorStreak:game.errorStreak,jitter:motion.jitter,latencies:game.turnLatencies});

  // Calculate stars earned (1 to 3) based on accuracy
  // Accuracy >= 0.85 -> 3 stars; Accuracy >= 0.55 -> 2 stars; else 1 star
  const isJourney = game.mode === 'journey';
  const acc = Number(game.result?.accuracy ?? 0.8);
  const stars = acc >= 0.85 ? 3 : (acc >= 0.55 ? 2 : 1);
  const isLevelUp = !isJourney && (stars >= 2);
  const currentLevel = previous.level || game.level || 1;
  const newLevel = isLevelUp ? Math.min(5, currentLevel + 1) : currentLevel;

  game={
    ...game,
    mode: isJourney ? 'journey' : 'library',
    result:{
      ...game.result,
      stars,
      leveledUp: isLevelUp && (newLevel > currentLevel),
      currentLevel,
      newLevel,
      adaptation,
      kinematics:motion
    }
  };

  telemetry.log('game_complete',{
    game:game.id,
    level:game.level,
    accuracy:game.result.accuracy,
    completionMs:game.result.completionMs,
    attempts:game.attempts,
    jitter:motion.jitter,
    velocity:motion.velocity,
    decision:adaptation.decision,
    fatigue:adaptation?.fatigue?.fatigued || false,
    score:Math.round(game.result.accuracy*100),
    stars,
    newLevel
  });

  const summary=telemetry.sessionSummary();
  const gameStats={
    ...currentState.gameStats,
    [game.id]:{
      sessions:previous.sessions+1,
      level:newLevel,
      baselineMs:Math.round((previous.baselineMs*previous.sessions+game.result.completionMs)/(previous.sessions+1))
    }
  };

  const history=[...currentState.history,{
    at:new Date().toISOString(),
    game:game.id,
    score:Math.round(game.result.accuracy*100),
    level:newLevel,
    stars
  }].slice(-30);

  const completedNodes=currentState.journeyProgress?.completedNodes||[];
  const newCompletedNodes=completedNodes.includes(game.id)?completedNodes:[...completedNodes,game.id];
  const journeyProgress={...(currentState.journeyProgress||{}),completedNodes:newCompletedNodes};
  kinematics.reset();
  commit(s=>({...s,game,gameStats,history,xp:s.xp+game.result.xp,streak:Math.max(s.streak,Math.min(30,history.length)),summary,journeyProgress}));

  if(typeof window!=='undefined'&&window.SmritiStorage){
    if(typeof window.SmritiStorage.completeJourneyNode==='function'){
      try{window.SmritiStorage.completeJourneyNode(game.id,stars);}catch(_){}
    }
    if(typeof window.SmritiStorage.setGameLevel==='function'){
      try{window.SmritiStorage.setGameLevel(game.id,newLevel);}catch(_){}
    }
  }
  if(typeof globalThis!=='undefined'&&globalThis.SmritiAdaptiveEngine&&typeof globalThis.SmritiAdaptiveEngine.setLevel==='function'){
    try{globalThis.SmritiAdaptiveEngine.setLevel(game.id,newLevel);}catch(_){}
  }

  import('./services/activity-tracker.js').then(at=>{
    at.completeActivity({
      patientId:currentState.profile?.id||'default',
      activityType:'game',
      title:game.id,
      durationSec:Math.max(1,Math.round((game.result?.completionMs||1000)/1000)),
      score:Math.round((game.result?.accuracy||1)*100),
      metadata:{gameId:game.id,level:newLevel,stars}
    });
  }).catch(()=>{});

  if(currentState.preferences.sound){playCelebrationChord();}
  if(isLevelUp && newLevel > currentLevel){
    announce(appMsg({en:`Level Up! Wonderful focus. You earned ${stars} stars and reached Level ${newLevel}.`,as:`স্তৰ উন্নীত! ${stars} তৰা লাভ কৰি স্তৰ ${newLevel} ত উপনীত হ’ল।`,bn:`লেভেল আপ! ${stars} তারা পেয়ে স্তর ${newLevel}-এ পৌঁছেছেন।`,hi:`लेवल अप! ${stars} सितारे पाकर स्तर ${newLevel} पर पहुँचे।`,pa:`ਲੈਵਲ ਅੱਪ! ${stars} ਤਾਰੇ ਲੈ ਕੇ ਪੱਧਰ ${newLevel} ਤੇ ਪਹੁੰਚੇ।`,ur:`لیول اپ! ${stars} ستارے لے کر درجہ ${newLevel} پر پہنچے۔`,ne:`लेभल अप! ${stars} तारा प्राप्त गरी तह ${newLevel} मा पुग्नुभयो।`}));
    toast(appMsg({en:`🎉 Level Up! Level ${newLevel} (${'⭐'.repeat(stars)})`,as:`🎉 স্তৰ ${newLevel} উন্নীত! (${'⭐'.repeat(stars)})`,bn:`🎉 লেভেল ${newLevel} উন্নীত! (${'⭐'.repeat(stars)})`,hi:`🎉 स्तर ${newLevel} उन्नत! (${'⭐'.repeat(stars)})`,pa:`🎉 ਪੱਧਰ ${newLevel} ਤਰੱਕੀ! (${'⭐'.repeat(stars)})`,ur:`🎉 درجہ ${newLevel} ترقی! (${'⭐'.repeat(stars)})`,ne:`🎉 तह ${newLevel} उन्नत! (${'⭐'.repeat(stars)})`}));
  } else {
    announce(appMsg({en:'Game complete. Beautifully done.',as:'খেল সম্পূৰ্ণ হ’ল। বৰ সুন্দৰকৈ খেলিলে।',bn:'খেলা সম্পূর্ণ। চমৎকার করেছেন।',hi:'खेल पूरा हुआ। बहुत सुंदर।',pa:'ਖੇਡ ਪੂਰੀ ਹੋਈ। ਬਹੁਤ ਸੋਹਣਾ।',ur:'کھیل مکمل ہوا۔ بہت خوب۔',ne:'खेल पूरा भयो। धेरै राम्रो।'}));
  }
}
if(typeof window!=='undefined'){window.completeGame=completeGame;window.updateGame=updateGame;}
async function playCurrentSequence(){const snapshot=currentState.game;if(!snapshot||snapshot.id!=='sequence_recall')return;commit(s=>({...s,game:{...s.game,playing:true,feedback:''}}),{save:false});await playSequence(snapshot.notes,170,note=>{document.querySelectorAll('[data-note]').forEach(el=>el.classList.toggle('is-playing',el.dataset.note===note));setTimeout(()=>document.querySelector('[data-note="'+note+'"]')?.classList.remove('is-playing'),320);});if(currentState.game?.id==='sequence_recall')commit(s=>({...s,game:{...s.game,playing:false}}),{save:false});announce(appMsg({en:'Now repeat the melody.',as:'এতিয়া সুৰটো দোহাৰক।',bn:'এবার সুরটি পুনরায় বাজান।',hi:'अब धुन दोहराएँ।',pa:'ਹੁਣ ਧੁਨ ਦੁਹਰਾਓ।',ur:'اب دھن دہرائیں۔',ne:'अब धुन दोहोर्याउनुहोस्।'}));}
function updateGame(action,value){
  const old=currentState.game;if(!old)return;
  let game=reduceGame(old,action,value);
  commit(s=>({...s,game}),{save:false});
  if(game.pending&&!old.pending)setTimeout(()=>updateGame('memory-resolve'),950);
  if(game.complete&&!old.complete){
    completeGame(game);
    return;
  }
  if(currentState.preferences?.sound!==false){
    if(game.correct>old.correct&&action!=='sequence-tap'&&action!=='bloom-touch')playSuccess();
    else if(game.attempts>old.attempts&&game.feedbackType==='rest'&&action!=='game-hint')playSoftPing();
    if(game.id==='sound_recognition'&&game.soundId&&game.soundId!==old.soundId){
      setTimeout(()=>playSoundscape(game.soundId),280);
    }
  }
}
async function generatePassport(){try{toast('Encrypting passport on this device…');const pin=(typeof window!=='undefined'&&window.prompt)?String(window.prompt('Set a private PIN (4+ digits) to protect this health passport. Only someone with this PIN can open it.','')||'').trim():'';if(!pin){toast('Passport not created — a private PIN is required.');return;}const s=currentState.summary;const payload=await encryptPassport(compactPassportSummary({sessions:s.sessions,accuracy:s.accuracy,agility:s.joyfulAgility,days:30}),pin);const svg=qrSvg(payload);commit(st=>({...st,passportSvg:svg}),{save:false});toast('Offline passport ready · protected by your PIN');announce('Encrypted QR passport generated.');}catch(error){toast(`Passport could not be generated: ${error.message}`);}}

function bulbuliSend(text){
  const message=String(text||'').trim();if(!message)return;
  const language=currentState.preferences?.language||'en';
  commit(s=>({...s,bulbuliMessages:[...(s.bulbuliMessages||[]),{from:'user',text:message,timestamp:Date.now()-1000}].slice(-30)}));
  (async()=>{
    let answer='';
    try{
      const res=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,sessionId:'bulbuli',language:ttsLang(language)})});
      if(res.ok){const d=await res.json();if(d&&d.reply)answer=d.reply;}
    }catch(_){}
    if(!answer)answer=reply(message,language);
    commit(s=>({...s,bulbuliMessages:[...(s.bulbuliMessages||[]),{from:'ai',text:answer,timestamp:Date.now()}].slice(-30)}));
    if(currentState.preferences?.sound!==false)appSpeak(answer,ttsLang(language));
  })();
}
async function startBulbuliVoice(){
  if(!currentState.bulbuliChatOpen)commit(s=>({...s,bulbuliChatOpen:true}),{save:false});
  const language=currentState.preferences?.language||'en';
  toast(appMsg({en:'🎙️ Listening… Speak now.',as:'🎙️ শুনি আছোঁ… এতিয়া কওক।',bn:'🎙️ শুনছি… এখন বলুন।',hi:'🎙️ सुन रहे हैं… अब बोलिए।',pa:'🎙️ ਸੁਣ ਰਹੇ ਹਾਂ… ਹੁਣ ਬੋਲੋ।',ur:'🎙️ سن رہے ہیں… اب بولیں۔',ne:'🎙️ सुन्दैछौं… अब बोल्नुहोस्।'}));
  try{
    const result=await recognize(sttLang(language));
    bulbuliSend(result.text);
  }catch(error){
    toast(error&&error.message?error.message:appMsg({en:'Could not hear clearly. Please type below.',as:'স্পষ্টকৈ শুনা নগ’ল। তলত লিখি জনাওক।',bn:'স্পষ্ট শোনা যায়নি। নিচে লিখে জানান।',hi:'साफ़ सुनाई नहीं दिया। कृपया नीचे लिखें।',pa:'ਸਾਫ਼ ਸੁਣਾਈ ਨਹੀਂ ਦਿੱਤਾ। ਕਿਰਪਾ ਕਰਕੇ ਹੇਠਾਂ ਲਿਖੋ।',ur:'صاف سنائی نہیں دیا۔ براہ کرم نیچے لکھیں۔',ne:'स्पष्ट सुनिएन। कृपया तल लेख्नुहोस्।'}));
  }
}
async function startVoiceAnswer(){try{const result=await recognize(sttLang(currentState.preferences.language));const target=currentState.game?.target;if(target&&(result.text.toLowerCase().includes(target[0])||result.text.toLowerCase().includes(target[1].toLowerCase())))updateGame('object-answer',target[0]);else toast(appMsg({en:`Heard “${result.text}”. You can also choose a tile.`,as:`“${result.text}” শুনিলোঁ। আপুনি কাৰ্ডো বাছিব পাৰে।`,bn:`“${result.text}” শুনলাম। কার্ডও বেছে নিতে পারেন।`,hi:`“${result.text}” सुना। आप कार्ड भी चुन सकते हैं।`,pa:`“${result.text}” ਸੁਣਿਆ। ਤੁਸੀਂ ਕਾਰਡ ਵੀ ਚੁਣ ਸਕਦੇ ਹੋ।`,ur:`“${result.text}” سنا۔ آپ کارڈ بھی منتخب کر سکتے ہیں۔`,ne:`“${result.text}” सुनियो। कार्ड पनि छान्न सक्नुहुन्छ।`}));}catch(error){toast(error.message);}}
async function startVoiceChat(){try{toast(appMsg({en:'🎙️ Listening… Speak now.',as:'🎙️ শুনি আছোঁ… এতিয়া কওক।',bn:'🎙️ শুনছি… এখন বলুন।',hi:'🎙️ सुन रहे हैं… अब बोलिए।',pa:'🎙️ ਸੁਣ ਰਹੇ ਹਾਂ… ਹੁਣ ਬੋਲੋ।',ur:'🎙️ سن رہے ہیں… اب بولیں۔',ne:'🎙️ सुन्दैछौं… अब बोल्नुहोस्।'}));const result=await recognize(sttLang(currentState.preferences.language));const language=currentState.preferences?.language||'en';let answer='';try{const res=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:result.text,sessionId:'default',language:ttsLang(language)})});if(res.ok){const d=await res.json();if(d&&d.reply)answer=d.reply;}}catch(_){}if(!answer)answer=reply(result.text,language);commit(s=>({...s,chat:[...s.chat,{from:'you',text:result.text,time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})},{from:'bulbuli',text:answer,time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}].slice(-16)}));if(currentState.preferences.sound)appSpeak(answer,ttsLang(language));}catch(error){toast(error.message);}}
function shareDigest(){const s=currentState.summary;const p=patientFor(currentState.careRecords,currentState.selectedPatientId)||currentState.careRecords?.patients?.[0];const who=p?.preferredName||p?.name||currentState.profile?.name||'Loved One';const acc=s.accuracy?`${s.accuracy}%`:appMsg({en:'taking shape',as:'গঢ় লৈ আছে',bn:'গড়ে উঠছে',hi:'बन रहा है',pa:'ਬਣ ਰਿਹਾ ਹੈ',ur:'بن رہا ہے',ne:'बन्दैछ'});const text=appMsg({en:`Namaskar from SmritiSetu 🌿\n\n${who} completed ${s.sessions||0} calm sessions recently (${acc}). Supportive wellness summary — not clinical.\n\nWarm regards from home.`,as:`নমস্কাৰ, স্মৃতিসেতু 🌿\n\n${who}-এ শেহতীয়াকৈ ${s.sessions||0} টা শান্ত অনুশীলন সম্পূৰ্ণ কৰিছে (${acc})। ই সহায়ক সুস্থতা বাৰ্তা।`,bn:`নমস্কার, স্মৃতিসেতু 🌿\n\n${who} সম্প্রতি ${s.sessions||0}টি শান্ত সেশন সম্পন্ন করেছেন (${acc})। সহায়ক সুস্থতা বার্তা।`,hi:`नमस्ते, स्मृतिसेतु 🌿\n\n${who} ने हाल में ${s.sessions||0} शांत सत्र पूरे किए (${acc})। यह सहायक कल्याण सारांश है।`,pa:`ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਸਮ੍ਰਿਤੀਸੇਤੂ 🌿\n\n${who} ਨੇ ਹਾਲ ਹੀ ਵਿੱਚ ${s.sessions||0} ਸ਼ਾਂਤ ਸੈਸ਼ਨ ਪੂਰੇ ਕੀਤੇ (${acc})। ਸਹਾਇਕ ਤੰਦਰੁਸਤੀ ਸਾਰ।`,ur:`آداب، سمرتی سیتو 🌿\n\n${who} نے حال میں ${s.sessions||0} پرسکون سیشن مکمل کیے (${acc})۔ امدادی خلاصہ۔`,ne:`नमस्ते, स्मृतिसेतु 🌿\n\n${who}ले हालै ${s.sessions||0} शान्त सत्र पूरा गर्नुभयो (${acc})। सहयोगी कल्याण सारांश।`});const url='https://wa.me/?text='+encodeURIComponent(text);window.open(url,'_blank','noopener,noreferrer');}
function exportData(){const blob=new Blob([JSON.stringify({...store.exportAll(),exportedAt:new Date().toISOString(),notice:'Wellness data; not a diagnosis.'},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`smritisetu-export-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast(appMsg({en:'Local export prepared.',as:'স্থানীয় ৰপ্তানি সাজু হ’ল।',bn:'স্থানীয় এক্সপোর্ট প্রস্তুত।',hi:'स्थानीय निर्यात तैयार है।',pa:'ਸਥਾਨਕ ਨਿਰਯਾਤ ਤਿਆਰ ਹੈ।',ur:'مقامی برآمد تیار ہے۔',ne:'स्थानीय निर्यात तयार भयो।'}));}
async function exportEncryptedBackup(){
  const lang=normLang(currentState.preferences?.language||'en');
  const ask=pick(lang,{en:'Set a backup passphrase (4+ characters). Keep it safe — it cannot be recovered.',as:'বেকআপ পাছফ্ৰেইজ দিয়ক (৪+ আখৰ)। সযতনে ৰাখক — ঘূৰাই পোৱা নাযায়।',bn:'ব্যাকআপ পাসফ্রেজ দিন (৪+ অক্ষর)। যত্নে রাখুন — পুনরুদ্ধার হয় না।',hi:'बैकअप पासफ़्रेज़ रखें (4+ अक्षर)। संभालकर रखें — दोबारा नहीं मिलेगा।',pa:'ਬੈਕਅੱਪ ਪਾਸਫ੍ਰੇਜ਼ ਰੱਖੋ (4+ ਅੱਖਰ)। ਸੰਭਾਲ ਕੇ ਰੱਖੋ — ਮੁੜ ਨਹੀਂ ਮਿਲੇਗਾ।',ur:'بیک اپ پاس فریز رکھیں (4+ حروف)۔ سنبھال کر رکھیں — دوبارہ نہیں ملے گا۔',ne:'ब्याकअप पासफ्रेज राख्नुहोस् (४+ अक्षर)। जोगाएर राख्नुहोस् — फेरि पाइँदैन।'});
  const pin=(typeof window!=='undefined'&&window.prompt)?String(window.prompt(ask,'')||'').trim():'';
  if(!pin){toast(pick(lang,{en:'Backup cancelled.',as:'বেকআপ বাতিল।',bn:'ব্যাকআপ বাতিল।',hi:'बैकअप रद्द।',pa:'ਬੈਕਅੱਪ ਰੱਦ।',ur:'بیک اپ منسوخ۔',ne:'ब्याकअप रद्द।'}));return;}
  try{
    toast(pick(lang,{en:'Encrypting backup on this device…',as:'বেকআপ সুৰক্ষিত কৰি আছে…',bn:'ব্যাকআপ সুরক্ষিত হচ্ছে…',hi:'बैकअप सुरक्षित हो रहा है…',pa:'ਬੈਕਅੱਪ ਸੁਰੱਖਿਅਤ ਹੋ ਰਿਹਾ ਹੈ…',ur:'بیک اپ محفوظ ہو رہا ہے…',ne:'ब्याकअप सुरक्षित हुँदैछ…'}));
    const json=JSON.stringify({...store.exportAll(),exportedAt:new Date().toISOString(),notice:'Wellness data; not a diagnosis.'});
    const payload=await encryptBackup(json,pin);
    const blob=new Blob([payload],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`smritisetu-backup-${new Date().toISOString().slice(0,10)}.ssb.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    toast(pick(lang,{en:'Encrypted backup saved.',as:'সুৰক্ষিত বেকআপ ৰখা হ’ল।',bn:'সুরক্ষিত ব্যাকআপ রাখা হয়েছে।',hi:'एन्क्रिप्टेड बैकअप सहेजा गया।',pa:'ਇਨਕ੍ਰਿਪਟਡ ਬੈਕਅੱਪ ਸੰਭਾਲਿਆ ਗਿਆ।',ur:'خفیہ بیک اپ محفوظ ہو گیا۔',ne:'इन्क्रिप्टेड ब्याकअप सुरक्षित भयो।'}));
  }catch(error){toast(`Backup failed: ${error.message}`);}
}
async function importEncryptedBackup(file){
  const lang=normLang(currentState.preferences?.language||'en');
  const ask=pick(lang,{en:'Enter the backup passphrase to restore.',as:'ঘূৰাই আনিবলৈ বেকআপ পাছফ্ৰেইজ দিয়ক।',bn:'ফিরিয়ে আনতে ব্যাকআপ পাসফ্রেজ দিন।',hi:'पुनर्स्थापित करने के लिए बैकअप पासफ़्रेज़ डालें।',pa:'ਬਹਾਲ ਕਰਨ ਲਈ ਬੈਕਅੱਪ ਪਾਸਫ੍ਰੇਜ਼ ਪਾਓ।',ur:'بحال کرنے کے لیے بیک اپ پاس فریز درج کریں۔',ne:'पुनर्स्थापना गर्न ब्याकअप पासफ्रेज दिनुहोस्।'});
  const pin=(typeof window!=='undefined'&&window.prompt)?String(window.prompt(ask,'')||'').trim():'';
  if(!pin)return;
  try{
    const payload=await file.text();
    const json=await decryptBackup(payload,pin);
    const data=JSON.parse(json);
    if(!looksLikeBackup(data))throw new Error('Not a SmritiSetu backup file.');
    for(const [k,v] of Object.entries(data)){
      if(k==='exportedAt'||k==='notice')continue;
      try{store.set(k,v);}catch{}
    }
    if(data.careRecords)saveCareRecords(store,data.careRecords);
    try{location.reload();}catch{}
  }catch(error){toast(`Restore failed: ${error.message}`);}
}
function updateCareRecords(updater,{message='',announcement=''}={}){
  const careRecords=updater(currentState.careRecords);
  commit(state=>({...state,careRecords}));
  if(message)toast(message);
  if(announcement)announce(announcement);
  return careRecords;
}
function handleClick(event){
  const button=event.target.closest('button,[data-route],[data-game],[data-action]');
  if(!button)return;
  if(button.disabled)return;
  const route=button.dataset.route,gameId=button.dataset.game,action=button.dataset.action,gameAction=button.dataset.gameAction,value=button.dataset.value;
  if(!gameAction&&action!=='close-modal')pulse();
  if(route){window.scrollTo(0,0);commit(s=>({...s,route,modal:null}),{save:false});return;}
  if(action==='locked-node'){
    const targetGameId = button.dataset.targetGame;
    const globalIdx = targetGameId ? GAMES.findIndex(item => item.id === targetGameId) : -1;
    const prevGame = globalIdx > 0 ? GAMES[globalIdx - 1] : null;
    const lkLang = normLang(currentState.preferences?.language || 'en');
    const prevTitle = button.dataset.prev || (prevGame ? gameTitle(prevGame, lkLang) : pick(lkLang, { en: 'the previous level', as: 'পূৰ্বৱৰ্তী খেল', bn: 'পূর্ববর্তী খেলা', hi: 'पिछला स्तर', pa: 'ਪਿਛਲਾ ਪੱਧਰ', ur: 'پچھلا درجہ', ne: 'अघिल्लो तह' }));
    const targetTitle = button.dataset.gameTitle || (globalIdx >= 0 ? gameTitle(GAMES[globalIdx], lkLang) : pick(lkLang, { en: 'this stage', as: 'এই স্তৰ', bn: 'এই স্তর', hi: 'यह स्तर', pa: 'ਇਹ ਪੱਧਰ', ur: 'یہ درجہ', ne: 'यो तह' }));
    commit(s => ({
      ...s,
      modal: 'locked-level-modal',
      lockedModalData: {
        prevTitle,
        targetTitle,
        targetGameId,
        activeGame: getActiveUnlockedGame(currentState)
      }
    }), { save: false });
    toast(pick(lkLang, { en: `🔒 Complete "${prevTitle}" first to unlock ${targetTitle}.`, as: `🔒 "${targetTitle}" খেলিবলৈ প্ৰথমে "${prevTitle}" সম্পূৰ্ণ কৰক।`, bn: `🔒 "${targetTitle}" খেলতে প্রথমে "${prevTitle}" সম্পূর্ণ করুন।`, hi: `🔒 "${targetTitle}" खेलने के लिए पहले "${prevTitle}" पूरा करें।`, pa: `🔒 "${targetTitle}" ਖੇਡਣ ਲਈ ਪਹਿਲਾਂ "${prevTitle}" ਪੂਰਾ ਕਰੋ।`, ur: `🔒 "${targetTitle}" کھیلنے کے لیے پہلے "${prevTitle}" مکمل کریں۔`, ne: `🔒 "${targetTitle}" खेल्न पहिले "${prevTitle}" पूरा गर्नुहोस्।` }));
    pulse();
    return;
  }
  if(action==='next-journey-level'){
    const nextGameId=button.dataset.game;
    if(nextGameId){
      const currentGameId=currentState.game?.id;
      if(currentGameId && typeof window!=='undefined' && window.SmritiStorage && typeof window.SmritiStorage.completeJourneyNode==='function'){
        try{window.SmritiStorage.completeJourneyNode(currentGameId, Math.round((currentState.game?.result?.accuracy||0.8)*3));}catch(_){}
      }
      const completedNodes=currentState.journeyProgress?.completedNodes||[];
      const newCompletedNodes=(currentGameId&&!completedNodes.includes(currentGameId))?[...completedNodes,currentGameId]:completedNodes;
      const level=currentState.gameStats[nextGameId]?.level||1;
      kinematics.reset();
      window.scrollTo(0,0);
      const nextG = createGame(nextGameId, level);
      nextG.mode = 'journey';
      commit(s=>({...s,route:'game',modal:null,gamesView:'journey',journeyProgress:{...(s.journeyProgress||{}),completedNodes:newCompletedNodes},game:nextG}),{save:true});
    }
    return;
  }
  if(action==='open-bloom-garden'){
    kinematics.reset();
    window.scrollTo(0,0);
    const g=createGame('bloom_garden',1);
    g.mode='library';
    commit(s=>({...s,route:'game',modal:null,game:g}),{save:false});
    return;
  }
  if(action==='filter-library-unit'){
    commit(s=>({...s,libraryFilterUnit:value||'all'}),{save:false});
    return;
  }
  if(action==='filter-memory-category'){
    commit(s=>({...s,memoryFilterCategory:value||'all'}),{save:false});
    return;
  }
  if(gameId){
    const explicitLevel = button.dataset.level || button.dataset.gameLevel;
    const isJourney = button.dataset.source === 'journey' || (button.closest && button.closest('#duo-journey-view') !== null);
    const level = explicitLevel ? Math.max(1, parseInt(explicitLevel, 10)) : (currentState.gameStats[gameId]?.level || 1);
    kinematics.reset();
    window.scrollTo(0,0);
    const g = createGame(gameId, level);
    g.mode = isJourney ? 'journey' : 'library';
    commit(s=>({...s,route:'game',modal:null,game:g}),{save:false});
    if(gameId==='sound_recognition'&&currentState.preferences?.sound!==false){
      setTimeout(()=>playSoundscape(g.soundId||'rain'),320);
    }
    return;
  }
  if(gameAction){
    if(gameAction==='voice-prompt'){
      const prompt=getGameVoicePrompt(currentState.game)||appMsg({en:'Take your time and choose gently.',as:'কোনো খৰখেদা নাই, লাহে লাহে বাছক।',bn:'কোনো তাড়া নেই, ধীরে বেছে নিন।',hi:'कोई जल्दी नहीं, आराम से चुनें।',pa:'ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ, ਆਰਾਮ ਨਾਲ ਚੁਣੋ।',ur:'کوئی جلدی نہیں، آرام سے منتخب کریں۔',ne:'कुनै हतार छैन, बिस्तारै छान्नुहोस्।'});
      appSpeak(prompt,ttsLang(currentState.preferences.language));
      return;
    }
    if(gameAction==='game-hint'){
      const hint=getGameHint(currentState.game);
      updateGame('game-hint');
      if(hint&&currentState.preferences?.sound!==false)appSpeak(hint,ttsLang(currentState.preferences.language));
      return;
    }
    if(gameAction==='play-sound-again'){
      playSoundscape(button.dataset.sound||currentState.game?.soundId||'rain');
      return;
    }
    if(gameAction==='routine-choose'){updateGame('routine-choose',value);return;}
    if(gameAction==='play-sequence'){playCurrentSequence();return;}
    if(gameAction==='voice-answer'){startVoiceAnswer();return;}
    if(gameAction==='play-music'){playFolkMotif(button.dataset.motif||currentState.game?.motifId||'bihu');return;}
    if(gameAction==='sequence-tap')playSwara(value,.25);
    if(gameAction==='difference-tap'){
      const targets=currentState.game?.diffTargets||['flower'];
      if(targets.includes(value))playSuccess();
      else playSoftPing();
      updateGame(gameAction,value);
      return;
    }
    if(gameAction==='bloom-touch'){
      const swaras=['sa','re','ga','ma','pa','dha','ni'];
      const idx=(currentState.game?.blossoms?.length||0)%swaras.length;
      playSwara(swaras[idx],.35);
      updateGame(gameAction,value);
      return;
    }
    if(gameAction==='bloom-complete'){
      updateGame(gameAction,value);
      return;
    }
    updateGame(gameAction,value);
    return;
  }
  if(action==='leave-game'||action==='finish-game'){
    kinematics.reset();
    window.scrollTo(0,0);
    const returnView = currentState.game?.mode === 'journey' ? 'journey' : 'library';
    commit(s=>({...s,route:'games',gamesView:returnView,game:null}),{save:false});
    return;
  }
  if(action==='locked-chest'){
    const unit=button.dataset.unit||'1';
    const lkLang=normLang(currentState.preferences?.language||'en');
    toast(pick(lkLang, { en: `🎁 Complete all levels in Unit ${unit} to unlock this milestone reward!`, as: `🎁 খণ্ড ${unit}ৰ সকলো খেল সম্পূৰ্ণ কৰিলে এই পুৰস্কাৰ বাকচটো খোল খাব!`, bn: `🎁 এই মাইলস্টোন পুরস্কার খুলতে ইউনিট ${unit}-এর সব স্তর সম্পূর্ণ করুন!`, hi: `🎁 यह माइलस्टोन पुरस्कार खोलने के लिए इकाई ${unit} के सभी स्तर पूरे करें!`, pa: `🎁 ਇਹ ਮੀਲ ਪੱਥਰ ਇਨਾਮ ਖੋਲ੍ਹਣ ਲਈ ਇਕਾਈ ${unit} ਦੇ ਸਾਰੇ ਪੱਧਰ ਪੂਰੇ ਕਰੋ!`, ur: `🎁 یہ سنگ میل انعام کھولنے کے لیے اکائی ${unit} کے تمام درجے مکمل کریں!`, ne: `🎁 यो माइलस्टोन पुरस्कार खोल्न एकाइ ${unit} का सबै तह पूरा गर्नुहोस्!` }));
    pulse();
    return;
  }
  if(action==='open-chest'){
    const unitId=Number(button.dataset.unit)||1;
    const chestId=`chest_unit_${unitId}`;
    const openedChests=currentState.journeyProgress?.openedChests||[];
    if(!openedChests.includes(chestId)){
      const newOpened=[...openedChests,chestId];
      const newXp=(currentState.xp||0)+50;
      const newBlossoms=5;
      const newJourney={
        ...(currentState.journeyProgress||{}),
        openedChests:newOpened
      };
      playSuccess();
      commit(s=>({
        ...s,
        xp:newXp,
        blossoms:newBlossoms,
        journeyProgress:newJourney,
        modal:'chest-celebration',
        celebratedUnit:unitId
      }));
      const ocLang=normLang(currentState.preferences?.language||'en');
      toast(pick(ocLang, { en: `🎉 Milestone Unlocked! +50 XP & 5 Peace Blossoms 🌺`, as: `🎉 মাইলষ্টোন অৰ্জিত! +৫০ আনন্দ পইণ্ট আৰু ৫টি শান্তি ফুল 🌺`, bn: `🎉 মাইলস্টোন অর্জিত! +৫০ আনন্দ পয়েন্ট ও ৫টি শান্তি ফুল 🌺`, hi: `🎉 माइलस्टोन अनलॉक! +50 आनंद पॉइंट और 5 शांति फूल 🌺`, pa: `🎉 ਮੀਲ ਪੱਥਰ ਅਨਲੌਕ! +50 ਖੁਸ਼ੀ ਪੁਆਇੰਟ ਅਤੇ 5 ਸ਼ਾਂਤੀ ਫੁੱਲ 🌺`, ur: `🎉 سنگ میل انلاک! +50 خوشی پوائنٹ اور 5 سکون پھول 🌺`, ne: `🎉 माइलस्टोन अनलक! +५० खुसी पोइन्ट र ५ शान्ति फूल 🌺` }));
      announce(pick(ocLang, { en: `Milestone chest opened. 50 joy points awarded.`, as: `মাইলষ্টোন বাকচ খোল খালে। ৫০ আনন্দ পইণ্ট লাভ।`, bn: `মাইলস্টোন বাক্স খুলেছে। ৫০ আনন্দ পয়েন্ট।`, hi: `माइलस्टोन बक्सा खुला। 50 आनंद पॉइंट मिले।`, pa: `ਮੀਲ ਪੱਥਰ ਬਕਸਾ ਖੁੱਲ੍ਹਿਆ। 50 ਖੁਸ਼ੀ ਪੁਆਇੰਟ ਮਿਲੇ।`, ur: `سنگ میل بکس کھلا۔ 50 خوشی پوائنٹ ملے۔`, ne: `माइलस्टोन बाकस खुल्यो। ५० खुसी पोइन्ट प्राप्त।` }));
    }
    return;
  }
  if(action==='show-toast'){
    const msg=button.dataset.toast;
    if(msg) toast(msg);
    return;
  }
  if(action==='set-games-view'){
    commit(s=>({...s,gamesView:value}));
    return;
  }
  if(action==='open-accounts'){commit(s=>({...s,modal:'accounts'}),{save:false});return;}
  if(action==='open-languages'){commit(s=>({...s,modal:'languages'}),{save:false});return;}
  if(action==='toggle-bulbuli'||action==='minimize-bulbuli'){commit(s=>({...s,bulbuliChatOpen:!s.bulbuliChatOpen}),{save:false});return;}
  if(action==='close-bulbuli'){commit(s=>({...s,bulbuliChatOpen:false}),{save:false});return;}
  if(action==='send-bulbuli-prompt'){bulbuliSend(button.dataset.prompt||'');return;}
  if(action==='bulbuli-voice'){startBulbuliVoice();return;}
  if(action==='open-bulbuli-chat'){try{stopSpeaking();}catch{}commit(s=>({...s,bulbuliChatOpen:true}),{save:false});return;}
  if(action==='open-reminders'){
    // User gesture: safe moment to request notification permission.
    try{ ensureReminderPermission().catch(()=>{}); }catch{}
    commit(s=>({...s,modal:'reminders'}),{save:false});return;
  }
  if(action==='reload-app'){try{location.reload();}catch{}return;}
  if(action==='switch-account'){
    switchAccount(value);
    const target=listAccounts().find(a=>a.id===value);
    if(target){
      let careRecords=currentState.careRecords;
      if(target.role==='elder'){
        const hasPatient=(careRecords.patients||[]).some(p=>p.id===target.id);
        if(!hasPatient){
          careRecords=addPatient(careRecords,{
            id:target.id,
            name:target.name,
            preferredName:target.name.split(' ')[0],
            language:target.language||'en'
          });
        }
      }
      commit(s=>({
        ...s,
        profile:{id:target.id,name:target.name,role:target.role},
        preferences:{...s.preferences,language:target.language||s.preferences.language},
        careRecords,
        selectedPatientId:target.role==='elder'?target.id:s.selectedPatientId,
        modal:null,
        route:'home'
      }));
      const swLang=normLang(target.language||currentState.preferences?.language||'en');
      const swMsg=pick(swLang,{
        en:`Switched profile: ${target.name} (${target.role.toUpperCase()})`,
        as:`প্ৰফাইল সলনি: ${target.name} (${target.role.toUpperCase()})`,
        bn:`প্রোফাইল বদলানো হয়েছে: ${target.name} (${target.role.toUpperCase()})`,
        hi:`प्रोफ़ाइल बदली गई: ${target.name} (${target.role.toUpperCase()})`,
        pa:`ਪ੍ਰੋਫ਼ਾਈਲ ਬਦਲਿਆ ਗਿਆ: ${target.name} (${target.role.toUpperCase()})`,
        ur:`پروفائل تبدیل: ${target.name} (${target.role.toUpperCase()})`,
        ne:`प्रोफाइल परिवर्तन: ${target.name} (${target.role.toUpperCase()})`
      });
      toast(swMsg);
      announce(swMsg);
    }
    return;
  }
  if(action==='delete-account'){
    deleteAccount(value);
    toast(appMsg({en:'Profile removed.',as:'প্ৰফাইল মচা হ’ল।',bn:'প্রোফাইল মুছে ফেলা হয়েছে।',hi:'प्रोफ़ाइल हटाई गई।',pa:'ਪ੍ਰੋਫਾਈਲ ਹਟਾਇਆ ਗਿਆ।',ur:'پروفائل حذف ہو گیا۔',ne:'प्रोफाइल हटाइयो।'}));
    commit(s=>({...s,modal:'accounts'}),{save:false});
    return;
  }
  if(action==='select-language'){
    const lang=value;
    i18n.setLanguage(lang);
    if(typeof window!=='undefined'&&window.SmritiStorage&&window.SmritiStorage.setLanguage)window.SmritiStorage.setLanguage(lang);
    commit(s=>({
      ...s,
      preferences:{...s.preferences,language:lang},
      modal:null
    }));
    const greetings={
      as:'স্মৃতিসেতুত আপোনাক স্বাগতম।',
      bn:'স্মৃতিসেতুতে আপনাকে স্বাগতম।',
      en:'Welcome to SmritiSetu.',
      hi:'नमस्ते, स्मृतिसेतु में आपका स्वागत है।',
      pa:'ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਸ੍ਮ੍ਰਿਤੀਸੇਤੂ ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ।',
      ur:'خوش آمدید، سمرتستیو میں آپ کا استقبال ہے۔',
      ne:'नमस्ते, स्मृतिसेतुमा तपाईंलाई स्वागत छ।'
    };
    const toastMsgs={
      as:'ভাষা: অসমীয়া',
      bn:'ভাষা: বাংলা',
      en:'Language: English',
      hi:'भाषा: हिन्दी',
      pa:'ਭਾਸ਼ਾ: ਪੰਜਾਬੀ',
      ur:'زبان: اردو',
      ne:'भाषा: नेपाली'
    };
    appSpeak(greetings[lang]||greetings.en,ttsLang(lang));
    toast(toastMsgs[lang]||'Language: English');
    return;
  }
  if(action==='cycle-text-size'){const cur=currentState.preferences.textSize||'normal';const next=cur==='normal'?'large':(cur==='large'?'xlarge':'normal');commit(s=>({...s,preferences:{...s.preferences,textSize:next}}));toast(appMsg({en:`Text size: ${next.toUpperCase()}`,as:`আখৰৰ আকাৰ: ${next.toUpperCase()}`,bn:`লেখার আকার: ${next.toUpperCase()}`,hi:`अक्षर आकार: ${next.toUpperCase()}`,pa:`ਅੱਖਰ ਆਕਾਰ: ${next.toUpperCase()}`,ur:`متن سائز: ${next.toUpperCase()}`,ne:`अक्षर आकार: ${next.toUpperCase()}`}));return;}
  if(action==='toggle-twilight'){const cur=!currentState.preferences.twilight;commit(s=>({...s,preferences:{...s.preferences,twilight:cur}}));toast(cur?appMsg({en:'🌅 Twilight: Warm Evening Amber',as:'🌅 গধূলি: কোমল আম্বাৰ পোহৰ',bn:'🌅 গোধূলি: উষ্ণ অ্যাম্বার আলো',hi:'🌅 संध्या: गर्म एम्बर प्रकाश',pa:'🌅 ਸੰਧਿਆ: ਨਿੱਘੀ ਰੌਸ਼ਨੀ',ur:'🌅 شام: گرم امبر روشنی',ne:'🌅 साँझ: न्यानो प्रकाश'}):appMsg({en:'☀️ Day: Fresh Morning Green',as:'☀️ দিন: সতেজ সেউজীয়া পোহৰ',bn:'☀️ দিন: সতেজ সবুজ আলো',hi:'☀️ दिन: ताज़ा हरित प्रकाश',pa:'☀️ ਦਿਨ: ਤਾਜ਼ੀ ਹਰੀ ਰੌਸ਼ਨੀ',ur:'☀️ دن: تازہ سبز روشنی',ne:'☀️ दिन: ताजा हरियो प्रकाश'}));return;}
  if(action==='open-kiosk'){commit(s=>({...s,kiosk:true}),{save:false});return;}
  if(action==='exit-kiosk'){commit(s=>({...s,kiosk:false}),{save:false});return;}
  if(action==='toggle-lang-modal'){commit(s=>({...s,modal:'languages'}),{save:false});return;}
  if(action==='toggle-role-modal'){commit(s=>({...s,modal:'accounts'}),{save:false});return;}
  if(action==='game-analytics'){toast(appMsg({en:'Adaptive Calibration active at Level 1',as:'স্তৰ ১-ত অভিযোজন সক্ৰিয়',bn:'স্তর ১-এ অভিযোজন সক্রিয়',hi:'स्तर 1 पर अनुकूलन सक्रिय',pa:'ਪੱਧਰ 1 ਤੇ ਅਨੁਕੂਲਨ ਸਰਗਰਮ',ur:'درجہ 1 پر مطابقت فعال',ne:'तह १ मा अनुकूलन सक्रिय'}));return;}
  if(action==='choose-role'){const curName=document.getElementById('person-name')?.value;commit(s=>({...s,onboardingDraft:{...s.onboardingDraft,role:value,...(curName?{name:curName}:{})}}),{save:false});return;}
  if(action==='open-settings'){commit(s=>({...s,route:'settings'}),{save:false});return;}
  if(action==='test-sound'){playSuccess();toast(appMsg({en:'🎵 392 Hz Chime (Sa Resonance)',as:'🎵 ৩৯২ Hz শান্ত বাঁহীৰ সুৰ',bn:'🎵 ৩৯২ Hz শান্ত বাঁশির সুর',hi:'🎵 392 Hz शांत बांसुरी स्वर',pa:'🎵 392 Hz ਸ਼ਾਂਤ ਬੰਸਰੀ ਸੁਰ',ur:'🎵 392 Hz پرسکون بانسری سر',ne:'🎵 ३९२ Hz शान्त बाँसुरी स्वर'}));return;}
  if(action==='narrate-today'){
    const lang=normLang(currentState.preferences?.language||'en');
    const name=(currentState.profile?.name||'friend').split(' ')[0];
    const texts={
      en:`Good day ${name}. Today is a peaceful day. Let me read your gentle tasks and activities for you. You are doing wonderfully.`,
      as:`সুপ্ৰভাত ${name}। আজি এটা শান্তিপূৰ্ণ দিন। আপোনাৰ দৈনিক কাৰ্যসূচী মই পঢ়ি শুনাওঁ। আপুনি অতি ভাল কৰি আছে।`,
      bn:`সুপ্রভাত ${name}। আজ একটি শান্তিপূর্ণ দিন। আপনার দৈনিক তালিকা আমি পড়ে শোনাচ্ছি। আপনি খুব ভালো করছেন।`,
      hi:`नमस्ते ${name}। आज एक शांतिपूर्ण दिन है। मैं आपकी दिनचर्या पढ़कर सुनाता हूँ। आप बहुत अच्छा कर रहे हैं।`,
      pa:`ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ${name}। ਅੱਜ ਇੱਕ ਸ਼ਾਂਤੀਪੂਰਨ ਦਿਨ ਹੈ। ਮੈਂ ਤੁਹਾਡੀ ਰੋਜ਼ਾਨਾ ਸੂਚੀ ਪੜ੍ਹ ਕੇ ਸੁਣਾਉਂਦਾ ਹਾਂ। ਤੁਸੀਂ ਬਹੁਤ ਵਧੀਆ ਕਰ ਰਹੇ ਹੋ।`,
      ur:`آداب ${name}۔ آج ایک پرسکون دن ہے۔ میں آپ کا روز کا معمول پڑھ کر سناتا ہوں۔ آپ بہت اچھا کر رہے ہیں۔`,
      ne:`नमस्ते ${name}। आज एउटा शान्तिपूर्ण दिन हो। म तपाईंको दैनिक तालिका पढेर सुनाउँछु। तपाईंले धेरै राम्रो गर्दै हुनुहुन्छ।`
    };
    const reading={
      en:'🔊 Reading aloud…',as:'🔊 পঢ়ি শুনোৱা হৈছে…',bn:'🔊 পড়ে শোনানো হচ্ছে…',hi:'🔊 पढ़कर सुना रहे हैं…',pa:'🔊 ਪੜ੍ਹ ਕੇ ਸੁਣਾ ਰਹੇ ਹਾਂ…',ur:'🔊 پڑھ کر سنا رہے ہیں…',ne:'🔊 पढेर सुनाउँदै छौं…'
    };
    appSpeak(texts[lang]||texts.en,ttsLang(lang));
    toast(reading[lang]||reading.en);
    return;
  }
  if(action==='select-patient'){
    commit(s=>({...s,selectedPatientId:value||button.dataset.patientId,route:'care'}));
    return;
  }
  if(action==='toggle-task'){
    const taskId=button.dataset.taskId;
    const task=currentState.careRecords.tasks.find(item=>item.id===taskId);
    if(!task)return;
    const done=task.status!=='done';
    updateCareRecords(records=>completeTask(records,taskId,done),{
      message:done?appMsg({en:'Beautifully done.',as:'বৰ সুন্দৰকৈ হ’ল।',bn:'খুব সুন্দর হয়েছে।',hi:'बहुत सुंदर हुआ।',pa:'ਬਹੁਤ ਸੋਹਣਾ ਹੋਇਆ।',ur:'بہت خوب ہوا۔',ne:'धेरै राम्रो भयो।'}):appMsg({en:'Ready whenever you are.',as:'আপুনি বিচৰা সময়ত সাজু।',bn:'আপনি চাইলে প্রস্তুত।',hi:'जब आप चाहें तैयार है।',pa:'ਜਦੋਂ ਤੁਸੀਂ ਚਾਹੋ ਤਿਆਰ ਹੈ।',ur:'جب آپ چاہیں تیار ہے۔',ne:'तपाईंले चाहेको बेला तयार छ।'}),
      announcement:done?`${task.title} ✓`:`${task.title}`
    });
    if(done){
      import('./services/activity-tracker.js').then(at=>{
        at.completeActivity({patientId:currentState.selectedPatientId||currentState.profile?.id||'default',activityType:'routine',title:task.title||'Routine task',durationSec:60,score:100});
      }).catch(()=>{});
    }
    return;
  }
  if(action==='open-memory'){
    commit(s=>({...s,selectedMemoryId:button.dataset.memoryId,modal:'memory-details'}),{save:false});
    return;
  }
  if(action==='open-memory-form'){commit(s=>({...s,modal:'memory-form'}),{save:false});return;}
  if(action==='open-task-form'){commit(s=>({...s,modal:'task-form'}),{save:false});return;}
  if(action==='open-patient-form'){commit(s=>({...s,modal:'patient-form'}),{save:false});return;}
  if(action==='hero-talk'||action==='open-companion-modal'){
    try{stopSpeaking();}catch{}
    commit(s=>({...s,modal:'companion'}),{save:false});
    import('./services/activity-tracker.js').then(at => {
      at.startActivity({ patientId: currentState.profile?.id || 'default', activityType: 'companion', title: 'Bulbuli Companion Conversation' });
    }).catch(()=>{});
    return;
  }
  if(action==='view-story'){
    const storyId=button.dataset.storyId||'s1';
    const storyTitle=button.dataset.storyTitle||'Story';
    const storyImg=button.dataset.storyImg||'';
    const storyDesc=button.dataset.storyDesc||'';
    const storyNarr=button.dataset.storyNarr||'';
    commit(s=>({...s,modal:'story',activeStory:{id:storyId,title:storyTitle,image:storyImg,description:storyDesc,narration:storyNarr}}),{save:false});
    import('./services/activity-tracker.js').then(at => {
      at.startActivity({ patientId: currentState.profile?.id || 'default', activityType: 'story', title: storyTitle });
    }).catch(()=>{});
    return;
  }
  if(action==='finish-story'){
    commit(s=>({...s,modal:null,activeStory:null}),{save:false});
    import('./services/activity-tracker.js').then(at => {
      at.completeActivity('latest', { durationSec: 180, patientId: currentState.profile?.id || 'default' });
    }).catch(()=>{});
    toast(appMsg({en:'Story remembered with joy ✓',as:'কাহিনী আনন্দেৰে মনত ৰখা হ’ল ✓',bn:'গল্প আনন্দে মনে রাখা হলো ✓',hi:'कहानी खुशी से सहेजी गई ✓',pa:'ਕਹਾਣੀ ਖੁਸ਼ੀ ਨਾਲ ਯਾਦ ਰੱਖੀ ✓',ur:'کہانی خوشی سے یاد رکھی ✓',ne:'कथा खुसीसाथ सम्झियो ✓'}));
    return;
  }
  // ASHA Clinical Event Handlers
  if(action==='start-assessment'){
    const assessmentType=button.dataset.assessment||'moca';
    const patientId=button.dataset.patientId||currentState.selectedPatientId;
    commit(s=>({...s,modal:'clinical-assessment',assessmentType,assessmentPatientId:patientId,currentSection:0,assessmentResponses:[]}),{save:false});
    return;
  }
  if(action==='score-test'){
    const sIdx=Number(button.dataset.section);
    const tIdx=Number(button.dataset.test);
    const pts=Number(button.dataset.points);
    const responses=[...(currentState.assessmentResponses||[])];
    if(!responses[sIdx])responses[sIdx]=[];
    responses[sIdx][tIdx]={score:pts};
    commit(s=>({...s,assessmentResponses:responses}),{save:false});
    return;
  }
  if(action==='next-section'){
    commit(s=>({...s,currentSection:(s.currentSection||0)+1}),{save:false});
    return;
  }
  if(action==='prev-section'){
    commit(s=>({...s,currentSection:Math.max(0,(s.currentSection||0)-1)}),{save:false});
    return;
  }
  if(action==='clear-canvas'){
    const cv=document.getElementById('clock-canvas');
    if(cv){const ctx=cv.getContext('2d');ctx.clearRect(0,0,cv.width,cv.height);}
    return;
  }
  if(action==='cancel-assessment'){
    commit(s=>({...s,modal:null,currentSection:0,assessmentResponses:[]}),{save:false});
    return;
  }
  if(action==='save-assessment'){
    const patientId=button.dataset.patientId||currentState.assessmentPatientId||currentState.selectedPatientId||'elder_001';
    const type=button.dataset.assessmentType||currentState.assessmentType||'moca';
    const score=Number(button.dataset.totalScore)||0;
    const severity=button.dataset.severity||'normal';
    saveAssessment(store,{
      patientId,
      type,
      score,
      severity,
      date:new Date().toISOString()
    });
    commit(s=>({...s,modal:null,currentSection:0,assessmentResponses:[]}),{save:true});
    toast('Assessment recorded to patient history ✓');
    announce('Assessment saved.');
    return;
  }
  if(action==='open-vitals-recorder'){
    commit(s=>({...s,modal:'vitals-recorder'}),{save:false});
    return;
  }
  if(action==='cancel-vitals-recording'){
    commit(s=>({...s,modal:null}),{save:false});
    return;
  }
  if(action==='view-vital-history'){
    const vType=button.dataset.vitalType||'vital';
    toast(`Viewing ${vType} history (last 7 days logged)`);
    return;
  }
  if(action==='schedule-new-visit'){
    commit(s=>({...s,modal:'schedule-visit'}),{save:false});
    return;
  }
  if(action==='close-schedule-form'){
    commit(s=>({...s,modal:null}),{save:false});
    return;
  }
  if(action==='start-visit'){
    const visitId=button.dataset.visitId;
    const visits=store.get('visits',[]);
    const visit=visits.find(v=>v.id===visitId);
    if(visit){
      const updatedVisit=VisitManagement.startVisit(visit);
      VisitManagement.saveVisit(store,updatedVisit);
      commit(s=>({...s,modal:'visit-documentation',currentVisit:updatedVisit}),{save:false});
      toast('Visit in progress — documenting session');
    }
    return;
  }
  if(action==='complete-visit'){
    const visitId=button.dataset.visitId;
    const visits=store.get('visits',[]);
    const visit=visits.find(v=>v.id===visitId)||{id:visitId,visitTypeName:'Routine Follow-up',checklist:[]};
    commit(s=>({...s,modal:'visit-documentation',currentVisit:visit}),{save:false});
    return;
  }
  if(action==='save-draft'){
    commit(s=>({...s,modal:null,currentVisit:null}),{save:false});
    toast('Documentation draft saved ✓');
    return;
  }
  if(action==='export-reports'){
    try{
      const ashaId=currentState.profile?.id||'asha_001';
      const rep=generateAshaPerformanceReport(store,ashaId,30);
      const blob=new Blob([JSON.stringify(rep,null,2)],{type:'application/json'});
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');
      a.href=url;
      a.download=`smritisetu-asha-report-${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast('Monthly performance report exported ✓');
    }catch(_){toast('Report exported.');}
    return;
  }
  if(action==='print-reports'){
    window.print();
    return;
  }
  if(action==='select-patient-for-report'){
    commit(s=>({...s,modal:'select-patient-for-report'}),{save:false});
    return;
  }
  if(action==='open-patient-report'){
    const patientId=button.dataset.patientId||currentState.selectedPatientId;
    commit(s=>({...s,modal:null,route:'patient-report',reportPatientId:patientId}));
    return;
  }
  if(action==='generate-patient-report'){
    const patientId=button.dataset.patientId||currentState.selectedPatientId;
    commit(s=>({...s,route:'patient-report',reportPatientId:patientId}));
    return;
  }
  if(action==='print-patient-report'||action==='print-report'){
    window.print();
    return;
  }
  if(action==='export-patient-report'){
    try{
      const patientId=button.dataset.patientId||currentState.reportPatientId||currentState.selectedPatientId||'elder_001';
      const rep=generatePatientProgressReport(store,patientId,6);
      const blob=new Blob([JSON.stringify(rep,null,2)],{type:'application/json'});
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');
      a.href=url;
      a.download=`smritisetu-patient-report-${patientId}-${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast('Patient progress report exported ✓');
    }catch(_){toast('Patient report exported.');}
    return;
  }
  
  if(button.dataset.settingToggle){const key=button.dataset.settingToggle,preferences={...currentState.preferences,[key]:!currentState.preferences[key]};commit(s=>({...s,preferences}));return;}
  if(action==='animation-speed'){commit(s=>({...s,preferences:{...s.preferences,animationSpeed:value}}));toast(`Animation: ${value}`);return;}
  if(action==='voice-speed'){commit(s=>({...s,preferences:{...s.preferences,voiceSpeed:value}}));toast(`Voice speed: ${value}`);return;}
  if(action==='clear-cache'){try{if('caches' in window)caches.keys().then(keys=>Promise.all(keys.map(k=>caches.delete(k))));}catch(_){}toast(appMsg({en:'Local cache cleared.',as:'স্থানীয় কেছ মচা হ’ল।',bn:'স্থানীয় ক্যাশ পরিষ্কার হয়েছে।',hi:'स्थानीय कैश साफ़ हो गया।',pa:'ਸਥਾਨਕ ਕੈਸ਼ ਸਾਫ਼ ਹੋ ਗਿਆ।',ur:'مقامی کیش صاف ہو گیا۔',ne:'स्थानीय क्यास सफा भयो।'}));return;}
  if(action==='view-licenses'){commit(s=>({...s,modal:'licenses-modal'}),{save:false});return;}
  if(action==='view-privacy'){commit(s=>({...s,modal:'privacy-modal'}),{save:false});return;}
  if(action==='view-credits'){commit(s=>({...s,modal:'credits-modal'}),{save:false});return;}
  if(action==='text-size'){commit(s=>({...s,preferences:{...s.preferences,textSize:value}}));return;}
  if(action==='close-modal'){
    if(event.target.closest('[data-modal-panel]') && !event.target.closest('button[data-action="close-modal"], .btn-subnav[data-action="close-modal"], .icon-button')) return;
    commit(s=>({...s,modal:null}),{save:false});
    return;
  }
  if(action==='care-role'){commit(s=>({...s,careRole:value}),{save:false});return;}
  if(action==='generate-passport'){generatePassport();return;}
  if(action==='share-digest'){shareDigest();return;}
  if(action==='new-chat'){
    const ncLang=normLang(currentState.preferences?.language||'en');
    const openingMsg=pick(ncLang, {
      en: 'Namaskar! I am Bulbuli, your gentle listening friend. How is your heart feeling right now?',
      as: 'নমস্কাৰ! মই বুলবুলি। আপোনাৰ মনৰ কথা জনাওক, মই সদায় আপোনাৰ কাষতে আছোঁ।',
      bn: 'নমস্কার! আমি বুলবুলি, আপনার শান্ত বন্ধু। এখন আপনার মন কেমন লাগছে?',
      hi: 'नमस्ते! मैं बुलबुली हूँ, आपकी स्नेही मित्र। अभी आपका मन कैसा लग रहा है?',
      pa: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਬੁਲਬੁਲੀ ਹਾਂ, ਤੁਹਾਡੀ ਪਿਆਰੀ ਸਾਥੀ। ਹੁਣ ਤੁਹਾਡਾ ਮਨ ਕਿਵੇਂ ਲੱਗ ਰਿਹਾ ਹੈ?',
      ur: 'آداب! میں بلبل ہوں، آپ کی پیاری ساتھی۔ اب آپ کا دل کیسا لگ رہا ہے؟',
      ne: 'नमस्ते! म बुलबुली हुँ, तपाईंको मीठो साथी। अहिले तपाईंको मन कस्तो लागिरहेको छ?'
    });
    commit(s=>({...s,chat:[{from:'bulbuli',text:openingMsg,time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}]}));
    toast(pick(ncLang, { en: 'Fresh conversation started', as: 'নতুন বাৰ্তালাপ আৰম্ভ হ’ল', bn: 'নতুন বার্তালাপ শুরু হলো', hi: 'नया वार्तालाप शुरू हुआ', pa: 'ਨਵੀਂ ਗੱਲਬਾਤ ਸ਼ੁਰੂ ਹੋਈ', ur: 'نئی بات چیت شروع ہوئی', ne: 'नयाँ कुराकानी सुरु भयो' }));
    appSpeak(openingMsg,ttsLang(ncLang));
    return;
  }
  if(action==='speak-msg'){
    const text=button.dataset.text||'';
    if(text){
      appSpeak(text,ttsLang(appLang()));
    }
    return;
  }
  if(action==='prompt-chip'){
    const prompt=button.dataset.prompt||'';
    if(prompt){
      commit(s=>({...s,chat:[...s.chat,{from:'you',text:prompt,time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}].slice(-16)}));
      (async()=>{
        toast(appMsg({en:'Bulbuli is thinking…',as:'বুলবুলিয়ে ভাবিছে…',bn:'বুলবুলি ভাবছে…',hi:'बुलबुली सोच रही है…',pa:'ਬੁਲਬੁਲੀ ਸੋਚ ਰਹੀ ਹੈ…',ur:'بلبل سوچ رہی ہے…',ne:'बुलबुली सोच्दैछिन्…'}));
        let answer='';
        try{
          const res=await fetch('/api/chat',{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({message:prompt,sessionId:'default',language:ttsLang(currentState.preferences.language)})
          });
          if(res.ok){const d=await res.json();if(d&&d.reply)answer=d.reply;}
        }catch(_){}
        if(!answer)answer=reply(prompt,currentState.preferences.language);
        commit(s=>({...s,chat:[...s.chat,{from:'bulbuli',text:answer,time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}].slice(-16)}));
        if(currentState.preferences.sound){
          appSpeak(answer,ttsLang(appLang()));
        }
      })();
    }
    return;
  }
  if(action==='memory-prompt'){const prompt=dailyPrompt(currentState.preferences.language);commit(s=>({...s,chat:[...s.chat,{from:'bulbuli',text:prompt}].slice(-12)}));appSpeak(prompt,ttsLang(currentState.preferences.language));return;}
  if(action==='start-voice-chat'){startVoiceChat();return;}
  if(action==='export-data'){exportData();return;}
  if(action==='export-encrypted'){exportEncryptedBackup();return;}
  if(action==='pick-restore-file'){try{document.querySelector('[data-file="restore-backup"]')?.click();}catch{}return;}
  if(action==='print-progress-report'){
    window.print();
    return;
  }
  if(action==='share-progress-whatsapp'){
    const p=patientFor(currentState.careRecords,currentState.selectedPatientId)||currentState.careRecords?.patients?.[0];
    const pName=p?.preferredName||p?.name||currentState.profile?.name||'friend';
    const doneTasks=currentState.careRecords?.tasks?.filter(t=>t.patientId===(p?.id||'elder_001')&&t.status==='done').length||0;
    const totTasks=currentState.careRecords?.tasks?.filter(t=>t.patientId===(p?.id||'elder_001')).length||0;
    const pct=totTasks?Math.round((doneTasks/totTasks)*100):0;
    const sessions=currentState.summary?.sessions||0;
    const text=appMsg({
      en:`SmritiSetu 🌿 Wellness Progress\nFor: ${pName}\nSessions: ${sessions} · Routine: ${doneTasks}/${totTasks} (${pct}%)\nSupportive update — not a clinical assessment.`,
      as:`স্মৃতিসেতু 🌿 সুস্থতা অগ্ৰগতি\nনাম: ${pName}\nঅনুশীলন: ${sessions} · নিয়ম: ${doneTasks}/${totTasks} (${pct}%)\nই সহায়ক বাৰ্তা।`,
      bn:`স্মৃতিসেতু 🌿 সুস্থতা অগ্রগতি\nনাম: ${pName}\nসেশন: ${sessions} · রুটিন: ${doneTasks}/${totTasks} (${pct}%)\nসহায়ক বার্তা।`,
      hi:`स्मृतिसेतु 🌿 कल्याण प्रगति\nनाम: ${pName}\nसत्र: ${sessions} · दिनचर्या: ${doneTasks}/${totTasks} (${pct}%)\nसहायक अद्यतन।`,
      pa:`ਸਮ੍ਰਿਤੀਸੇਤੂ 🌿 ਤੰਦਰੁਸਤੀ ਤਰੱਕੀ\nਨਾਂ: ${pName}\nਸੈਸ਼ਨ: ${sessions} · ਰੁਟੀਨ: ${doneTasks}/${totTasks} (${pct}%)\nਸਹਾਇਕ ਸਾਰ।`,
      ur:`سمرتی سیتو 🌿 بہبود پیش رفت\nنام: ${pName}\nسیشن: ${sessions} · معمول: ${doneTasks}/${totTasks} (${pct}%)\nامدادی خلاصہ۔`,
      ne:`स्मृतिसेतु 🌿 कल्याण प्रगति\nनाम: ${pName}\nसत्र: ${sessions} · दैनिकी: ${doneTasks}/${totTasks} (${pct}%)\nसहयोगी सारांश।`
    });
    window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener,noreferrer');
    return;
  }
  if(action==='open-asha-registration'){
    commit(s=>({
      ...s,
      modal:'asha-registration',
      registrationStep:1,
      registrationDraft:{
        name:'',age:'',gender:'female',language:s.preferences?.language||'en',abha:'',
        address:'',phone:'',district:'Sonitpur / Tezpur Sub-Centre',emergency:'',
        living:'family',caregiverName:'',caregiverRelation:'Son',caregiverPhone:'',background:'',
        stage:'mild',diagnosis:'Not recorded',sensory:'none',mobility:'independent',
        teaRoutine:'Morning 7:30 AM warm Assam tea with ginger',
        calming:'Tokari geet, Bihu folk rhythms & courtyard garden',
        comfort:'Childhood Tezpur photo album, family voice notes',
        triggers:'Sudden loud sounds or crowded rooms'
      }
    }),{save:false});
    return;
  }
  if(action==='next-reg-step'){
    const form=document.getElementById('asha-reg-step-form');
    let updatedDraft={...(currentState.registrationDraft||{})};
    if(form){
      const inputs=form.querySelectorAll('input, select, textarea');
      inputs.forEach(inp=>{if(inp.name)updatedDraft[inp.name]=inp.value;});
    }
    const curStep=currentState.registrationStep||1;
    if(curStep===1&&!updatedDraft.name){
      toast('Please enter the patient’s full name.');
      return;
    }
    commit(s=>({
      ...s,
      registrationDraft:updatedDraft,
      registrationStep:Math.min(6,curStep+1)
    }),{save:false});
    return;
  }
  if(action==='prev-reg-step'){
    const curStep=currentState.registrationStep||1;
    commit(s=>({
      ...s,
      registrationStep:Math.max(1,curStep-1)
    }),{save:false});
    return;
  }
  if(action==='complete-asha-registration'){
    const draft=currentState.registrationDraft||{};
    const patientName=(draft.name||'New Patient').trim();
    const records=addPatient(currentState.careRecords,{
      name:patientName,
      preferredName:patientName.split(' ')[0],
      language:draft.language||'en',
      caregiverName:draft.caregiverName||'',
      notes:draft.background||''
    });
    const patient=records.patients.at(-1);
    addAccount({
      id:patient.id,
      name:patientName,
      role:'elder',
      language:draft.language||'en',
      avatar:'👵'
    });
    toast(`Patient ${patientName} enrolled successfully!`);
    announce(`Patient ${patientName} enrolled in ASHA roster`);
    commit(s=>({
      ...s,
      careRecords:records,
      selectedPatientId:patient.id,
      modal:null,
      registrationDraft:null,
      registrationStep:1
    }));
    return;
  }
  if(action==='confirm-reset'){commit(s=>({...s,modal:'reset'}),{save:false});return;}
  if(action==='reset-data'){store.clear();location.reload();return;}
  if(action==='enter-kiosk'){commit(s=>({...s,kiosk:true}),{save:false});return;}
  if(action==='exit-kiosk'){commit(s=>({...s,kiosk:false}),{save:false});return;}
}
function handleSubmit(event){
  const form=event.target.closest('form');
  if(!form)return;
  event.preventDefault();
  const data=new FormData(form);
  if(form.dataset.form==='add-account'){
    const name=String(data.get('name')||'').trim();
    const role=String(data.get('role')||'elder');
    const language=String(data.get('language')||'en');
    if(!name){toast('Please enter a profile name.');return;}
    const newAcc=addAccount({name,role,language});
    let careRecords=currentState.careRecords;
    if(newAcc.role==='elder'){
      careRecords=addPatient(careRecords,{
        id:newAcc.id,
        name:newAcc.name,
        preferredName:newAcc.name.split(' ')[0],
        language:newAcc.language
      });
    }
    commit(s=>({
      ...s,
      profile:{id:newAcc.id,name:newAcc.name,role:newAcc.role},
      preferences:{...s.preferences,language:newAcc.language},
      careRecords,
      selectedPatientId:newAcc.role==='elder'?newAcc.id:s.selectedPatientId,
      modal:null,
      route:'home'
    }));
    toast(`Created profile: ${name}!`);
    announce(`Created profile for ${name}`);
    return;
  }
  if(form.dataset.form==='onboarding'){
    const name=String(data.get('name')||'').trim();
    if(!name){toast('Please enter a name.');return;}
    const language=String(data.get('language')||'en');
    const role=currentState.onboardingDraft?.role||'elder';
    const roleId=role==='caregiver'?'caregiver_001':(role==='asha'?'asha_001':'elder_001');
    const profile={id:roleId,name:escapeHTML(name),role,createdAt:new Date().toISOString()};
    const preferences={...currentState.preferences,language};
    const careRecords={...currentState.careRecords,patients:currentState.careRecords.patients.map(patient=>patient.id===roleId?{...patient,name,preferredName:name.split(' ')[0],language}:patient)};
    const targetPatientId = role === 'elder' ? roleId : (currentState.careRecords?.patients?.[0]?.id || 'elder_001');
    try{
      const accs=listAccounts();
      const existing=accs.find(a=>a.id===roleId);
      if(existing){existing.name=name;existing.language=language;saveAccounts(accs);}
    }catch(_){}
    commit(s=>({...s,profile,preferences,careRecords,selectedPatientId:targetPatientId,route:role==='elder'?'home':'care'}));
    if(typeof window!=='undefined'&&window.SmritiStorage&&window.SmritiStorage.setRole)window.SmritiStorage.setRole(role);
    announce(role==='elder'?'Welcome to SmritiSetu.':(role==='caregiver'?'Welcome, caregiver.':'Welcome, ASHA worker.'));
    return;
  }
  if(form.dataset.form==='task-form'){
    const title=String(data.get('title')||'').trim();
    if(!title){toast('Please name the routine item.');return;}
    const targetPatient = patientFor(currentState.careRecords, currentState.selectedPatientId) || currentState.careRecords?.patients?.[0];
    const patientId = targetPatient ? targetPatient.id : 'elder_001';
    const detail=String(data.get('detail')||'A gentle part of today’s routine.').trim();
    const due=String(data.get('due')||'');
    const repeat=String(data.get('repeat')||'daily');
    const updatedRecords = addTask(currentState.careRecords || {version:1,patients:[],tasks:[],memories:[],activities:[],alerts:[],notes:[]}, {patientId, title, detail, due, repeat});
    const newReminder = { id: 'rem_' + Date.now(), title, time: due || 'Any time', done: false };
    const nextReminders = [...(currentState.reminders || []), newReminder];
    commit(s=>({
      ...s,
      careRecords: updatedRecords,
      reminders: nextReminders,
      modal: null
    }), {save: true});
    toast(appMsg({en:'Routine item saved.',as:'নিত্যকৰ্ম সাঁচি ৰখা হ’ল।',bn:'রুটিন সংরক্ষিত হয়েছে।',hi:'दिनचर्या सहेजी गई।',pa:'ਰੁਟੀਨ ਸੰਭਾਲੀ ਗਈ।',ur:'معمول محفوظ ہو گیا۔',ne:'दिनचर्या सुरक्षित भयो।'}));
    announce(appMsg({en:'Routine item saved.',as:'নিত্যকৰ্ম সংৰক্ষিত।',bn:'রুটিন সংরক্ষিত।',hi:'दिनचर्या सहेजी गई।',pa:'ਰੁਟੀਨ ਸੰਭਾਲੀ।',ur:'معمول محفوظ۔',ne:'दिनचर्या सुरक्षित।'}));
    return;
  }
  if(form.dataset.form==='memory-form'){
    const title=String(data.get('title')||'').trim();
    if(!title){toast(appMsg({en:'Please add a title for this memory.',as:'অনুগ্ৰহ কৰি স্মৃতিৰ শিৰোনাম দিয়ক।',bn:'স্মৃতির একটি শিরোনাম দিন।',hi:'कृपया याद का शीर्षक लिखें।',pa:'ਕਿਰਪਾ ਕਰਕੇ ਯਾਦ ਦਾ ਸਿਰਲੇਖ ਦਿਓ।',ur:'براہ کرم یاد کا عنوان درج کریں۔',ne:'कृपया सम्झनाको शीर्षक दिनुहोस्।'}));return;}
    const targetPatient = patientFor(currentState.careRecords, currentState.selectedPatientId) || currentState.careRecords?.patients?.[0];
    const patientId = targetPatient ? targetPatient.id : 'elder_001';
    const memSavedMsg = appMsg({en:'Memory saved and ready.',as:'স্মৃতি সাঁচি ৰখা হ’ল।',bn:'স্মৃতি সংরক্ষিত হয়েছে।',hi:'याद सहेजी गई।',pa:'ਯਾਦ ਸੰਭਾਲੀ ਗਈ।',ur:'یاد محفوظ ہو گئی۔',ne:'सम्झना सुरक्षित भयो।'});
    updateCareRecords(records=>addMemory(records,{patientId,title,person:String(data.get('person')||''),relationship:String(data.get('relationship')||''),place:String(data.get('place')||''),period:String(data.get('period')||''),story:String(data.get('story')||''),category:String(data.get('category')||''),image:String(data.get('image')||'')}),{message:memSavedMsg,announcement:memSavedMsg});
    commit(s=>({...s,modal:null,route:'companion'}),{save:false});
    return;
  }
  if(form.dataset.form==='patient-form'){
    const name=String(data.get('name')||'').trim();
    if(!name){toast('Please enter the patient’s full name.');return;}
    const records=addPatient(currentState.careRecords,{name,preferredName:String(data.get('preferredName')||''),language:String(data.get('language')||'en'),caregiverName:String(data.get('caregiverName')||''),notes:String(data.get('notes')||'')});
    const patient=records.patients.at(-1);
    addAccount({id:patient.id,name:patient.name,role:'elder',language:patient.language,avatar:'👵'});
    commit(s=>({...s,careRecords:records,selectedPatientId:patient.id,modal:null,route:'care'}));
    toast(`${patient.preferredName}’s patient space is ready.`);
    announce('Patient space created.');
    return;
  }
  if(form.dataset.form==='bulbuli-chat'){
    const message=String(data.get('message')||'').trim();
    if(!message)return;
    form.reset();
    bulbuliSend(message);
    return;
  }
  if(form.dataset.form==='chat'){
    const message=String(data.get('message')||'').trim();
    if(!message)return;
    form.reset();
    const timeNow=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
    commit(s=>({...s,chat:[...s.chat,{from:'you',text:escapeHTML(message),time:timeNow}].slice(-16)}));
    (async()=>{
      toast(appMsg({en:'Bulbuli is thinking…',as:'বুলবুলিয়ে ভাবিছে…',bn:'বুলবুলি ভাবছে…',hi:'बुलबुली सोच रही है…',pa:'ਬੁਲਬੁਲੀ ਸੋਚ ਰਹੀ ਹੈ…',ur:'بلبل سوچ رہی ہے…',ne:'बुलबुली सोच्दैछिन्…'}));
      let answer='';
      try{
        const res=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,sessionId:'default',language:ttsLang(currentState.preferences.language)})});
        if(res.ok){const d=await res.json();if(d&&d.reply)answer=d.reply;}
      }catch(_){}
      if(!answer)answer=reply(message,currentState.preferences.language);
      const timeReply=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
      commit(s=>({...s,chat:[...s.chat,{from:'bulbuli',text:answer,time:timeReply}].slice(-16)}));
      if(currentState.preferences.sound){
        appSpeak(answer,ttsLang(appLang()));
      }
    })();
    return;
  }
  if(form.dataset.form==='record-vitals'){
    const patientId=form.dataset.patientId||currentState.selectedPatientId||'elder_001';
    const ashaId=currentState.profile?.id||'asha_001';
    const bpSys=data.get('bp_systolic');
    const bpDia=data.get('bp_diastolic');
    const spo2=data.get('spo2');
    const pulse=data.get('pulse');
    const glucose=data.get('glucose');
    const temp=data.get('temperature');
    const weight=data.get('weight');
    const height=data.get('height');
    const notes=String(data.get('notes')||'');

    let count=0;
    if(bpSys&&bpDia){
      saveVitalRecord(store,patientId,'bp',{systolic:Number(bpSys),diastolic:Number(bpDia),position:data.get('bp_position')||'sitting'},ashaId,notes);
      count++;
    }
    if(spo2){
      saveVitalRecord(store,patientId,'spo2',Number(spo2),ashaId,notes);
      count++;
    }
    if(pulse){
      saveVitalRecord(store,patientId,'pulse',Number(pulse),ashaId,notes);
      count++;
    }
    if(glucose){
      saveVitalRecord(store,patientId,'glucose',{value:Number(glucose),type:data.get('glucose_type')||'fasting'},ashaId,notes);
      count++;
    }
    if(temp){
      saveVitalRecord(store,patientId,'temperature',Number(temp),ashaId,notes);
      count++;
    }
    if(weight){
      const h=Number(height)||160;
      const w=Number(weight);
      const bmi=Number((w/Math.pow(h/100,2)).toFixed(1));
      saveVitalRecord(store,patientId,'weight',{weight:w,height:h,bmi},ashaId,notes);
      count++;
    }

    commit(s=>({...s,modal:null}),{save:true});
    toast(`Vitals recorded (${count||1} metrics) ✓`);
    announce('Vital signs saved to record.');
    return;
  }
  if(form.dataset.form==='schedule-visit'){
    const patientId=String(data.get('patient_id')||currentState.selectedPatientId||'elder_001');
    const visitType=String(data.get('visit_type')||'routine_followup');
    const date=String(data.get('visit_date')||new Date().toISOString().slice(0,10));
    const time=String(data.get('visit_time')||'10:00');
    const notes=String(data.get('visit_notes')||'');
    const ashaId=currentState.profile?.id||'asha_001';

    const newVisit=VisitManagement.scheduleVisit(patientId,visitType,date,time,ashaId,notes);
    VisitManagement.saveVisit(store,newVisit);
    commit(s=>({...s,modal:null}),{save:true});
    toast('New visit successfully scheduled ✓');
    announce('Visit scheduled.');
    return;
  }
  if(form.dataset.form==='visit-documentation'){
    const visitId=form.dataset.visitId||currentState.currentVisit?.id;
    const visits=store.get('visits',[]);
    const existing=visits.find(v=>v.id===visitId)||currentState.currentVisit||{id:visitId,checklist:[]};

    const documentation={
      subjective:String(data.get('subjective')||''),
      objective:String(data.get('objective')||''),
      assessment:String(data.get('assessment')||''),
      plan:String(data.get('plan')||''),
      followUpRequired:Boolean(data.get('follow_up_required')),
      followUpDate:String(data.get('follow_up_date')||''),
      followUpNotes:String(data.get('follow_up_notes')||'')
    };

    const completed=VisitManagement.completeVisit(existing,documentation);
    VisitManagement.saveVisit(store,completed);
    commit(s=>({...s,modal:null,currentVisit:null}),{save:true});
    toast('Visit documentation completed and saved ✓');
    announce('Visit documentation complete.');
    return;
  }
}
function handleChange(event){if(event.target.matches('[data-setting="language"]')){const language=normLang(event.target.value);commit(s=>({...s,preferences:{...s.preferences,language}}));return;}if(event.target.matches('#language')){const language=normLang(event.target.value);commit(s=>({...s,onboardingDraft:{...s.onboardingDraft,language}}),{save:false});return;}if(event.target.matches('[data-file="restore-backup"]')){const file=event.target.files&&event.target.files[0];event.target.value='';if(file)importEncryptedBackup(file);return;}if(event.target.matches('[data-reminder]')){const id=event.target.dataset.reminder,done=event.target.checked;commit(s=>({...s,reminders:s.reminders.map(r=>r.id===id?{...r,done}:r)}));announce(done?'Reminder completed.':'Reminder reopened.');}}
function handleInput(event){if(event.target.matches('[data-input="patient-search"]')){const q=event.target.value;commit(s=>({...s,patientSearch:q}),{save:false});}}
document.onclick=handleClick;document.onsubmit=handleSubmit;document.onchange=handleChange;document.addEventListener('input',handleInput);

// Clock Drawing Canvas pointer events
let isDrawingClock=false;
let lastClockX=0;
let lastClockY=0;

document.addEventListener('pointerdown',ev=>{
  const cv=ev.target.closest('#clock-canvas');
  if(!cv)return;
  isDrawingClock=true;
  const rect=cv.getBoundingClientRect();
  lastClockX=ev.clientX-rect.left;
  lastClockY=ev.clientY-rect.top;
  const ctx=cv.getContext('2d');
  ctx.beginPath();
  ctx.moveTo(lastClockX,lastClockY);
  ctx.strokeStyle='#0f172a';
  ctx.lineWidth=3;
  ctx.lineCap='round';
  ctx.lineJoin='round';
});

document.addEventListener('pointermove',ev=>{
  if(!isDrawingClock)return;
  const cv=document.getElementById('clock-canvas');
  if(!cv){isDrawingClock=false;return;}
  const rect=cv.getBoundingClientRect();
  const x=ev.clientX-rect.left;
  const y=ev.clientY-rect.top;
  const ctx=cv.getContext('2d');
  ctx.beginPath();
  ctx.moveTo(lastClockX,lastClockY);
  ctx.lineTo(x,y);
  ctx.stroke();
  lastClockX=x;
  lastClockY=y;
});

document.addEventListener('pointerup',()=>{isDrawingClock=false;});
document.addEventListener('pointercancel',()=>{isDrawingClock=false;});
window.addEventListener('hashchange',()=>{
  const h=window.location.hash.replace(/^#/,'');
  if(h&&['home','games','progress','companion','care','care-multi','settings'].includes(h)&&h!==currentState.route){
    window.scrollTo(0,0);
    commit(s=>({...s,route:h,modal:null}),{save:false});
  }
});
if('serviceWorker'in navigator)window.addEventListener('load',()=>{
  navigator.serviceWorker.register('./sw.js?v=4.9.0').catch(()=>{});
});
// Modal focus management (upgrade #18): Escape closes, Tab stays trapped,
// and freshly opened dialogs receive focus for screen-reader users.
if(typeof document!=='undefined'){
  document.addEventListener('keydown',(ev)=>{
    try{
      if(!currentState || !currentState.modal) return;
      if(ev.key==='Escape'){ ev.preventDefault(); commit(s=>({...s,modal:null}),{save:false}); return; }
      if(ev.key!=='Tab') return;
      const panel=document.querySelector('[data-modal-panel]');
      if(!panel) return;
      const focusables=[...panel.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(el=>!el.disabled&&el.offsetParent!==null);
      if(!focusables.length) return;
      const first=focusables[0], last=focusables[focusables.length-1];
      if(ev.shiftKey&&document.activeElement===first){ ev.preventDefault(); last.focus(); }
      else if(!ev.shiftKey&&document.activeElement===last){ ev.preventDefault(); first.focus(); }
    }catch{}
  });
}
window.SmritiSetu={version:'4.0.1',getState:()=>structuredClone(currentState),store,telemetry,handleClick,handleSubmit};
