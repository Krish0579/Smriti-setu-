const CACHE='smritisetu-v4.9.0';
const CORE=['./','./index.html','./showcase.html','./app.css','./app.js','./manifest.webmanifest',
'./styles/smritisetu-new.css','./styles/header-enhancements.css','./styles/bulbuli-header-chat.css','./styles/language-modal.css','./styles/portals-games.css','./styles/games-memory.css','./styles/asha-clinical.css','./styles/ui-overhaul.css',
'./shared/react-ui.js','./shared/animation-engine.js',
'./services/storage.js','./services/i18n.js','./services/language.js','./services/game-strings.js','./services/tts-phrase-cache.js','./services/error-journal.js','./services/backup.js','./services/reminders.js','./services/audio-service.js','./services/audio-mutex.js','./services/voice-service.js','./services/assistant-engine.js','./services/telemetry.js','./services/cognitive-baseline.js','./services/predictive-engine.js','./services/adaptive-engine.js','./services/kinematics-engine.js','./services/sync-service.js','./services/qr-passport.js','./services/model_weights.json','./services/care-records.js','./services/activity-tracker.js','./services/clinical-assessment.js','./services/vitals-recording.js','./services/visit-management.js','./services/asha-reports-analytics.js',
'./components/navigation.js','./components/welcome-setup.js','./components/patient-home.js','./components/sos-card.js','./components/modal-markup.js','./components/asha-registration.js','./components/app-routes.js','./components/home-today.js','./components/memory-space.js','./components/care-portal.js','./components/caregiver-overview.js','./components/care-multi-patient.js','./components/asha-activities.js','./components/games-library.js','./components/games-engine.js','./components/progress-insights.js','./components/memories-companion.js','./components/care-circle.js','./components/settings-governance.js','./components/bulbuli-mascot.js','./components/bulbuli-header-chat.js','./components/pranayama-sanctuary.js','./components/ambient-kiosk.js','./components/clinical-assessment-ui.js','./components/vitals-recording-ui.js','./components/visit-management-ui.js','./components/asha-reports-ui.js',
'./assets/app-icon.svg','./assets/bulbuli-icon.svg','./assets/app-icon-192.png','./assets/app-icon-512.png','./assets/app-icon.jpg','./assets/xorai.svg','./assets/gamosa.svg','./assets/japi.svg','./assets/dhol.svg','./assets/shitolpati.svg','./assets/shankha.svg','./assets/khuang.svg','./assets/knup.svg','./assets/flute.svg','./assets/tea-cup.svg','./assets/tea-cup.jpg','./assets/shitolpati.jpg','./assets/japi.jpg','./assets/xorai.jpg','./assets/gamosa.jpg','./assets/dhol.jpg','./assets/flute.jpg','./assets/shankha.jpg','./assets/khuang.jpg','./assets/knup.jpg','./assets/placeholder.jpg'];
async function seedCaches() {
  const cache = await caches.open(CACHE);
  // Pre-cache only entries that actually exist so one missing asset can never
  // abort the entire install (which previously left the app with no offline copy).
  const results = await Promise.allSettled(CORE.map(url => cache.add(url)));
  const failed = results.filter(r => r.status === 'rejected');
  if (failed.length) {
    // Log for diagnostics, but do NOT let the install fail on a non-essential miss.
    try { console.warn('[SW] skipped', failed.length, 'unreachable cache entries'); } catch (_) {}
  }
}
self.addEventListener('install',event=>{event.waitUntil(seedCaches().then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{const request=event.request;if(request.method!=='GET'||new URL(request.url).origin!==location.origin)return;event.respondWith(fetch(request).then(response=>{if(response.ok){const clone=response.clone();caches.open(CACHE).then(cache=>cache.put(request,clone));}return response;}).catch(()=>caches.match(request,{ignoreSearch:true}).then(hit=>hit||caches.match('./index.html'))));});
