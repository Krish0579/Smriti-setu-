import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

// Real-browser sweep: switch the app language through the actual UI 7 times
// and verify html lang/dir, translated chrome, persistence and zero errors.
// Run: SM_R_BASE=http://127.0.0.1:4174 node --test tests/test_language_sweep.js
const BASE = process.env.SM_R_BASE || 'http://127.0.0.1:4174';

const EXPECT = {
  as: { tab: 'আজি', dir: 'ltr', welcome: 'পৰিচিত ঠাই' },
  en: { tab: 'Today', dir: 'ltr', welcome: 'A familiar place' },
  bn: { tab: 'আজ', dir: 'ltr', welcome: 'চেনা জায়গা' },
  hi: { tab: 'आज', dir: 'ltr', welcome: 'जानी-पहचानी जगह' },
  pa: { tab: 'ਅੱਜ', dir: 'ltr', welcome: 'ਜਾਣੀ-ਪਛਾਣੀ ਥਾਂ' },
  ur: { tab: 'آج', dir: 'rtl', welcome: 'جانی پہچانی جگہ' },
  ne: { tab: 'आज', dir: 'ltr', welcome: 'चिनेजानेको ठाउँ' }
};
const ORDER = ['as', 'en', 'bn', 'hi', 'pa', 'ur', 'ne'];

test('whole-app language switching works end-to-end in a real browser', async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
    mkdirSync('/tmp/lang-sweep', { recursive: true });

    await page.goto(`${BASE.replace(/\/$/, '')}/index.html`, { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('#person-name');

    // 1. Welcome screen itself follows the draft language (change handler).
    await page.selectOption('#language', 'pa');
    await page.waitForTimeout(150);
    assert.match(await page.textContent('body'), /ਜਾਣੀ-ਪਛਾਣੀ ਥਾਂ/, 'welcome re-renders in Punjabi');
    await page.selectOption('#language', 'en');
    await page.waitForTimeout(150);

    // 2. Onboard as elder in English.
    await page.fill('#person-name', 'Aita');
    await page.click('[data-action="choose-role"][data-value="elder"]');
    await page.click('[data-form="onboarding"] button[type="submit"]');
    await page.waitForSelector('#today-title');
    // SOS emergency card is present on the elder home with a 108 link.
    assert.ok((await page.locator('a[href="tel:108"]').count()) > 0, 'SOS 108 link on elder home');

    // 3. Switch through all 7 languages via the real header modal.
    for (const code of ORDER) {
      await page.click('#lang-switcher-btn');
      await page.waitForSelector('.lang-modal');
      await page.click(`.lang-card[data-value="${code}"]`);
      await page.waitForTimeout(200);
      const htmlLang = await page.getAttribute('html', 'lang');
      const dir = await page.getAttribute('html', 'dir');
      assert.equal(htmlLang, code, `html lang == ${code}`);
      assert.equal(dir, EXPECT[code].dir, `dir == ${EXPECT[code].dir} for ${code}`);
      const firstTab = await page.locator('.smriti-bottom-nav .nav-tab .nav-label').first().innerText();
      assert.equal(firstTab.trim(), EXPECT[code].tab, `elder home tab == ${EXPECT[code].tab}`);
      const hero = await page.locator('#today-title').innerText();
      assert.ok(hero.length > 3, `${code} hero greeting present`);
      // Screenshots are diagnostic artifacts only (assertions carry the test);
      // capture just the most visually distinct languages to spare the renderer.
      if (code === 'as' || code === 'pa' || code === 'ur') {
        await page.screenshot({ path: `/tmp/lang-sweep/elder-${code}.png` });
      }
    }

    // 4. Persistence across a fresh navigation (equivalent to reload for the
    // localStorage-backed language). Retried once: low-memory CI/dev machines
    // intermittently starve the renderer here; assertions are unchanged.
    let navigated = false;
    for (let attempt = 1; attempt <= 2 && !navigated; attempt++) {
      try {
        await page.goto(`${BASE.replace(/\/$/, '')}/index.html`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        navigated = true;
      } catch (e) {
        if (attempt === 2) throw e;
      }
    }
    await page.waitForSelector('#today-title', { timeout: 30000 });
    assert.equal(await page.getAttribute('html', 'lang'), 'ne', 'last language (ne) persists after reload');

    // 4b. TTS server path: Punjabi has no OS voice, so narration must POST
    // /api/tts with lang pa and receive audio (stub server in this sweep).
    await page.click('#lang-switcher-btn');
    await page.waitForSelector('.lang-modal');
    await page.click('.lang-card[data-value="pa"]');
    await page.waitForTimeout(200);
    const ttsWait = page.waitForResponse(
      (r) => r.url().includes('/api/tts') && r.request().method() === 'POST',
      { timeout: 25000 }
    );
    await page.click('.hero-speech-btn');
    const ttsRes = await ttsWait;
    assert.equal(ttsRes.status(), 200, 'tts endpoint answers');
    assert.match(ttsRes.headers()['content-type'] || '', /audio\//, 'tts returns audio');
    assert.ok((ttsRes.request().postData() || '').includes('"lang":"pa"'), 'tts request carries pa');

    // 4c. TTS OS path: Bengali ships an OS voice (Piya), so narration must
    // use speechSynthesis with a bn voice and NOT call the server.
    await page.evaluate(() => {
      window.__spoken = [];
      const s = window.speechSynthesis;
      const orig = s.speak.bind(s);
      s.speak = (u) => {
        window.__spoken.push({ lang: u.lang, voice: u.voice ? u.voice.name : null });
        try { return orig(u); } catch (e) { return undefined; }
      };
      window.__ttsCalls = 0;
    });
    let sawServerTts = false;
    page.on('response', (r) => {
      if (r.url().includes('/api/tts')) sawServerTts = true;
    });
    await page.click('#lang-switcher-btn');
    await page.waitForSelector('.lang-modal');
    await page.click('.lang-card[data-value="bn"]');
    await page.waitForTimeout(200);
    await page.click('.hero-speech-btn');
    await page.waitForTimeout(2500);
    const spoken = await page.evaluate(() => window.__spoken || []);
    assert.ok(spoken.length > 0, 'bn narration spoke via speechSynthesis');
    assert.match(spoken[spoken.length - 1].lang || '', /^bn/i, 'bn narration uses a Bengali voice');
    assert.equal(sawServerTts, false, 'bn narration needs no server synthesis');

    // 5. Caregiver Overview vs Activities in Hindi: distinct + translated.
    await page.click('[data-action="open-accounts"]');
    await page.waitForSelector('.account-modal');
    await page.click('[data-action="switch-account"][data-value="caregiver_001"]');
    await page.waitForTimeout(150);
    await page.click('#lang-switcher-btn');
    await page.waitForSelector('.lang-modal');
    await page.click('.lang-card[data-value="hi"]');
    await page.waitForTimeout(200);
    const overview = await page.locator('#main-content').innerText();
    assert.match(overview, /देखभाल सारांश|कल्याण/, 'caregiver overview shows Hindi wellness dashboard');
    await page.click('.smriti-bottom-nav [data-route="care"]');
    await page.waitForTimeout(150);
    const activities = await page.locator('#main-content').innerText();
    assert.match(activities, /दिनचर्या/, 'caregiver activities shows Hindi routine manager');
    assert.notEqual(overview.slice(0, 200), activities.slice(0, 200), 'overview and activities differ');

    // 6. Urdu RTL in browser.
    await page.click('#lang-switcher-btn');
    await page.waitForSelector('.lang-modal');
    await page.click('.lang-card[data-value="ur"]');
    await page.waitForTimeout(200);
    assert.equal(await page.getAttribute('html', 'dir'), 'rtl', 'urdu sets rtl');

    assert.equal(errors.length, 0, 'zero runtime errors:\n' + errors.join('\n'));
  } finally {
    await browser.close();
  }
});
