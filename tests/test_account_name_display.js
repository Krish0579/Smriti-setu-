import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE = process.env.SM_R_BASE || 'http://127.0.0.1:4173';

test('creating a new elder account immediately displays their name on the front hero card and Bulbuli card', async () => {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || (process.platform === 'linux' ? '/usr/local/bin/chromium' : undefined);
  const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}), args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));

    const appUrl = BASE.includes('index.html') ? BASE : `${BASE.replace(/\/$/, '')}/index.html`;
    await page.goto(appUrl, { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });

    // Complete initial onboarding as default user
    await page.fill('#person-name', 'InitialUser');
    await page.click('[data-action="choose-role"][data-value="elder"]');
    await page.selectOption('#language', 'en');
    await page.click('[data-form="onboarding"] button[type="submit"]');
    await page.waitForSelector('#today-title');

    // 1. Verify initial greeting shows InitialUser
    const initialGreeting = await page.textContent('#today-title');
    assert.match(initialGreeting, /InitialUser/, 'Initial greeting should display InitialUser');

    // 2. Open Accounts modal
    await page.click('[data-action="open-accounts"]');
    await page.waitForSelector('.account-modal');

    // If Add Account form is not directly visible, click to open it or switch to ASHA if restricted
    // Note: in accounts modal, let's check if add-account form is present
    const addAccountForm = await page.locator('[data-form="add-account"]');
    if (await addAccountForm.count() === 0) {
      // Switch to ASHA first to access Add Account, or check add-account form
      await page.click('[data-action="switch-account"][data-value="asha_001"]');
      await page.waitForTimeout(100);
      await page.click('[data-action="open-accounts"]');
      await page.waitForSelector('.account-modal');
    }

    // Now fill and submit add-account with 'Sushma'
    await page.fill('#new-acc-name', 'Sushma');
    await page.check('[data-form="add-account"] input[value="elder"]');
    await page.click('[data-form="add-account"] button[type="submit"]');

    // Wait for modal to close and route to home
    await page.waitForTimeout(300);
    await page.waitForSelector('#today-title');

    // 3. Verify topbar header
    const topbarText = await page.textContent('#role-switcher-btn');
    assert.match(topbarText, /Sushma/, 'Header badge must display Sushma');

    // 4. Verify main hero card on front page
    const heroTitle = await page.textContent('#today-title');
    assert.match(heroTitle, /Sushma/, `Hero greeting on front page must display Sushma, got: ${heroTitle}`);
    assert.doesNotMatch(heroTitle, /\bhi\b/i, 'Hero greeting must not display stale or corrupt name');

    // 5. Verify Bulbuli Voice Companion card
    const bulbuliText = await page.textContent('.smriti-companion-card');
    assert.match(bulbuliText, /Sushma/, `Bulbuli voice companion card must address Sushma, got: ${bulbuliText}`);
    assert.doesNotMatch(bulbuliText, /Good morning, hi!/i, 'Bulbuli card must not say "Good morning, hi!"');

    // 6. Test creating another account: 'Biren Kakati'
    await page.click('[data-action="open-accounts"]');
    await page.waitForSelector('.account-modal');
    // If needed switch to ASHA to add profile
    if (await page.locator('[data-form="add-account"]').count() === 0) {
      await page.click('[data-action="switch-account"][data-value="asha_001"]');
      await page.waitForTimeout(100);
      await page.click('[data-action="open-accounts"]');
      await page.waitForSelector('.account-modal');
    }
    await page.fill('#new-acc-name', 'Biren Kakati');
    await page.check('[data-form="add-account"] input[value="elder"]');
    await page.click('[data-form="add-account"] button[type="submit"]');

    await page.waitForTimeout(300);
    await page.waitForSelector('#today-title');

    const heroTitleBiren = await page.textContent('#today-title');
    assert.match(heroTitleBiren, /Biren/, `Hero greeting must display Biren, got: ${heroTitleBiren}`);
    const bulbuliTextBiren = await page.textContent('.smriti-companion-card');
    assert.match(bulbuliTextBiren, /Biren/, `Bulbuli card must display Biren, got: ${bulbuliTextBiren}`);

    // 7. Switch back to Sushma and verify it immediately displays Sushma again
    await page.click('[data-action="open-accounts"]');
    await page.waitForSelector('.account-modal');
    // Find account card containing 'Sushma' and click Switch
    const sushmaCard = page.locator('.account-item-card', { hasText: 'Sushma' });
    await sushmaCard.locator('button[data-action="switch-account"]').click();

    await page.waitForTimeout(300);
    await page.waitForSelector('#today-title');

    const heroTitleSushmaAgain = await page.textContent('#today-title');
    assert.match(heroTitleSushmaAgain, /Sushma/, `Hero greeting after switch must display Sushma, got: ${heroTitleSushmaAgain}`);

    assert.equal(errors.length, 0, 'No console errors expected');
  } finally {
    await browser.close();
  }
});
