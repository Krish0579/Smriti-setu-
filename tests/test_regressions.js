import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = rel => readFile(join(ROOT, rel), 'utf8');

// --- P0-1: every service-worker precache entry must exist on disk (offline can never silently die) ---
test('SW precache list references only files that exist', async () => {
  const sw = await read('www/sw.js');
  const coreBlock = sw.slice(sw.indexOf('const CORE='), sw.indexOf('];') + 2);
  const entries = [...coreBlock.matchAll(/'(\.\/[^']+)'/g)].map(m => m[1]);
  assert.ok(entries.length > 10, 'expected a CORE precache list');
  for (const entry of entries) {
    const rel = 'www/' + entry.replace(/^\.\//, '').replace(/\/$/, '/index.html');
    await read(rel).catch(() => assert.fail(`precached asset missing on disk: ${entry}`));
  }
  assert.ok(!sw.includes('./app/modals.js'), 'dead ./app/* entries must be gone');
});

// --- P0-2: the documented test entry point must reference a real backend test file ---
test('test runner backend path resolves to a real file', async () => {
  const runner = await read('tests/test_backend_endpoints.py');
  const m = runner.match(/'backend', '([^']+)'/);
  assert.ok(m, 'runner must reference a backend test file');
  await read('backend/' + m[1]); // throws if missing
});

// --- P0-3: ASHA clinical routes must use the selected patient, not patients[0] ---
// Route table lives in components/app-routes.js since the app.js split (upgrade #3).
test('ASHA assessments/vitals use selectedPatientId, not the first roster entry', async () => {
  const app = await read('www/components/app-routes.js').catch(() => read('www/app.js'));
  assert.ok(app.includes('state.selectedPatientId'), 'app must track a selected patient');
  const clinical = app.slice(app.indexOf('// ASHA Clinical Routes'), app.indexOf('return role==='));
  assert.ok(!clinical.includes('careRecords?.patients?.[0]||{}'), 'clinical routes must not default to patients[0]');
});

// --- P0-4: no diagnostic labels anywhere in app-facing code ---
test('no dementia/MCI diagnostic labels are emitted', async () => {
  const files = ['www/services/clinical-assessment.js', 'www/components/clinical-assessment-ui.js', 'www/services/asha-reports-analytics.js'];
  for (const f of files) {
    const text = await read(f);
    assert.ok(!/Mild Cognitive Impairment|\bMCI\b|Mild dementia|Moderate dementia|Severe dementia/.test(text), `${f} must not emit diagnostic labels`);
  }
});

// --- P0-5: every offered language has a real dictionary; unknown langs never fall back to Assamese keys ---
test('every supported language has a dictionary and fallback is English', async () => {
  const i18n = await read('www/services/i18n.js');
  const supported = [...i18n.matchAll(/code:\s*'([a-z]{2})'/g)].map(m => m[1]);
  const dicts = [...i18n.matchAll(/TRANSLATIONS\["([a-z]{2,3}(?:-IN)?)"\]\s*=\s*TRANSLATIONS/g)].map(m => m[1]);
  // languages offered in the picker must be resolvable (own dict or an -IN variant)
  for (const code of supported) {
    assert.ok(dicts.includes(code) || i18n.includes(`"${code}-IN"`), `offered language ${code} has no dictionary`);
  }
  assert.ok(!/TRANSLATIONS\[lang\]\s*\|\|\s*TRANSLATIONS\["as-IN"\]/.test(i18n), 'unknown language must fall back to English, not Assamese');
});

// --- P0-6: no unearned ABDM/NDHM certification claims in shipped UI ---
test('no ABDM/NDHM compliance claims in shipped files', async () => {
  const files = ['www/showcase.html', 'www/components/settings-governance.js'];
  for (const f of files) {
    const text = await read(f);
    assert.ok(!/ABDM|NDHM|National Health Authority/i.test(text), `${f} must not claim ABDM/NDHM compliance`);
  }
});

// --- P0-7: returning users never get demo memories re-injected ---
test('care-records normalise never merges starter memories into existing data', async () => {
  const cr = await read('www/services/care-records.js');
  assert.ok(!cr.includes('mergedMemories'), 'demo-memory merge must be removed');
  assert.ok(cr.includes("if (!records || typeof records !== 'object') return createStarterRecords();"), 'first-run seeding must remain');
});

// --- P1-9: health passport QR must require an explicit PIN ---
test('passport encryption requires an explicit PIN (no default)', async () => {
  const qr = await read('www/services/qr-passport.js');
  assert.ok(!qr.includes("pin='2468'"), 'default PIN must be removed');
  assert.ok(/if\(!pin/.test(qr), 'encrypt/decrypt must require a PIN');
});

// --- P1-16: no orphaned components (every component must be imported by the live shell) ---
test('no orphaned components remain', async () => {
  const all = (await readdir(join(ROOT, 'www/components'))).filter(f => f.endsWith('.js'));
  const allText = await Promise.all(
    ['www/app.js', ...all.map(f => 'www/components/' + f)].map(read)
  ).then(parts => parts.join('\n'));
  // Some components are intentionally mounted by script-tag flows, not ESM imports.
  // care-circle.js is legacy (route `care` uses renderCarePortal); kept because
  // architecture/enhancement tests pin its on-disk signatures.
  const allowed = new Set(['pranayama-sanctuary.js', 'bulbuli-mascot.js', 'memories-companion.js', 'home-today.js', 'care-circle.js']);
  const orphans = all.filter(f =>
    !allowed.has(f) &&
    !allText.includes(`'./components/${f}'`) &&
    !allText.includes(`'../components/${f}'`) &&
    !allText.includes(`'./${f}'`)
  );
  assert.deepEqual(orphans, [], `orphan components: ${orphans.join(', ')}`);
});
