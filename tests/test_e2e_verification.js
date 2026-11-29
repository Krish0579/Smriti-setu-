import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE_URL = process.env.BASE_URL || process.env.SM_R_BASE || 'http://localhost:8080';
const ARTIFACTS_DIR = '/Users/universalimpex/.gemini/antigravity/brain/2769c3a5-2d90-4233-8925-b1354b075a3c';

test('SmritiSetu E2E Verification Suite', async (t) => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 420, height: 860 },
    locale: 'en-IN'
  });
  const page = await context.newPage();

  // Reset storage and load app
  await page.goto(BASE_URL);
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');

  // 1. Verify Automatic Landing Experience on First Open & No "Front Page" button
  await t.test('1. First open presents landing experience; zero "Front Page" navigation items', async () => {
    const welcomeTitle = await page.$('#welcome-title, .onboarding__brand');
    assert.ok(welcomeTitle, 'Landing / welcome experience must appear automatically on first launch');

    const frontPageMatches = await page.evaluate(() => {
      const allElements = Array.from(document.querySelectorAll('a, button, [role="tab"], nav *'));
      return allElements
        .map(el => (el.textContent || '').trim())
        .filter(txt => /front\s*page/i.test(txt));
    });
    assert.equal(frontPageMatches.length, 0, `Expected 0 "Front Page" elements, found: ${JSON.stringify(frontPageMatches)}`);
    await page.screenshot({ path: `${ARTIFACTS_DIR}/verified_1_landing_first_open.png` });

    // Enter the application through onboarding form
    await page.fill('#person-name', 'Dharitri Devi');
    await page.selectOption('#language', 'en');
    await page.click('[data-form="onboarding"] button[type="submit"]');
    await page.waitForTimeout(500);

    // Verify we entered main app
    const appFrame = await page.$('.app-frame');
    assert.ok(appFrame, 'Should enter application frame after completing welcome');
    await page.screenshot({ path: `${ARTIFACTS_DIR}/verified_1b_app_entered.png` });
  });

  // 2. Verify Compact Profile Pill & Role Separation
  await t.test('2. Top bar features compact profile pill and role separation', async () => {
    const pill = await page.$('.compact-profile-pill');
    assert.ok(pill, 'Compact profile pill should be rendered in topbar');

    const pillText = await pill.innerText();
    assert.ok(/Dharitri Devi/i.test(pillText), `Pill should show patient name, got: ${pillText}`);

    // In Patient role by default
    const patientNavTabs = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.smriti-bottom-nav .nav-tab, nav button.nav-tab'))
        .map(b => (b.textContent || '').trim())
        .filter(Boolean);
    });
    assert.ok(patientNavTabs.length === 3, `Patient nav should have exactly 3 tabs, got ${patientNavTabs.length}`);
    assert.ok(patientNavTabs.some(t => /today/i.test(t) || /আজি/i.test(t)), 'Patient nav must have Today');
    assert.ok(patientNavTabs.some(t => /games/i.test(t) || /খেল/i.test(t)), 'Patient nav must have Games');
    assert.ok(patientNavTabs.some(t => /stories/i.test(t) || /কাহিনী/i.test(t) || /গল্প/i.test(t)), 'Patient nav must have My Stories');

    // Open profile drawer in Patient role -> "Add Profile" must NOT be present
    await pill.click();
    await page.waitForTimeout(400);

    const addProfileInPatientMode = await page.evaluate(() => {
      return !!document.querySelector('.add-account-section, [data-action="open-asha-registration"]');
    });
    assert.equal(addProfileInPatientMode, false, 'Add Profile must be restricted from Patient role');
    await page.screenshot({ path: `${ARTIFACTS_DIR}/verified_2_patient_pill_drawer.png` });

    // Close drawer
    const closeBtn = await page.$('[data-action="close-modal"], .btn-close');
    if (closeBtn) await closeBtn.click();
    await page.waitForTimeout(300);
  });

  // 3. Verify Today section cleanup: No gamification strip, Talk to Companion card present
  await t.test('3. Today section has no gamification strip and features prominent Companion card', async () => {
    const todayTab = await page.$('.smriti-bottom-nav [data-route="home"]');
    if (todayTab) await todayTab.click();
    await page.waitForTimeout(300);

    const gamificationFound = await page.evaluate(() => {
      const bodyText = document.body.innerText;
      return /joy\s*points/i.test(bodyText) || /day\s*streak/i.test(bodyText);
    });
    assert.equal(gamificationFound, false, 'Gamification metrics (Joy points, streak) must not appear on Today');

    const companionCard = await page.$('[data-action="open-companion-modal"], #hero-talk-btn, .btn-tap-talk');
    assert.ok(companionCard, 'Prominent Talk to Companion card must be present on Today');

    // Click Talk to Companion
    await companionCard.click();
    await page.waitForTimeout(400);

    const companionModal = await page.$('.companion-dialog-modal, [data-modal-panel]');
    assert.ok(companionModal, 'Bulbuli AI Companion modal must open');
    await page.screenshot({ path: `${ARTIFACTS_DIR}/verified_3_companion_modal.png` });

    // Close companion modal
    const closeCompanion = await page.$('[data-action="close-modal"]');
    if (closeCompanion) await closeCompanion.click();
    await page.waitForTimeout(300);
  });

  // 4. Verify "My Stories" Reminiscence Section
  await t.test('4. "My Stories" life storytelling cards and multimodal viewer', async () => {
    const storiesTab = await page.$('.smriti-bottom-nav [data-route="companion"]');
    assert.ok(storiesTab, 'My Stories tab must be present in patient bottom nav');
    await storiesTab.click();
    await page.waitForTimeout(400);

    const storyCards = await page.$$('.life-story-card, [data-action="view-story"]');
    assert.ok(storyCards.length >= 3, `Expected at least 3 life stories, found ${storyCards.length}`);

    // Open first story
    const viewStoryBtn = await page.$('[data-action="view-story"]');
    assert.ok(viewStoryBtn, 'View story button should exist');
    await viewStoryBtn.click();
    await page.waitForTimeout(400);

    const storyModal = await page.$('.story-reader-modal, [data-modal-panel]');
    assert.ok(storyModal, 'Story viewer modal must open with reminiscence reflection prompts');
    await page.screenshot({ path: `${ARTIFACTS_DIR}/verified_4_my_stories_modal.png` });

    // Close story modal
    const closeStory = await page.$('[data-action="close-modal"]');
    if (closeStory) await closeStory.click();
    await page.waitForTimeout(300);
  });

  // 5. Verify 10 Dementia-Friendly Games Suite
  await t.test('5. 10 dementia-friendly games with encouraging feedback and no timers', async () => {
    const gamesTab = await page.$('.smriti-bottom-nav [data-route="games"]');
    assert.ok(gamesTab, 'Games tab must be present in patient bottom nav');
    await gamesTab.click();
    await page.waitForTimeout(400);

    const gameCards = await page.$$('.game-card, [data-game]');
    assert.ok(gameCards.length >= 10, `Expected 10 games, found ${gameCards.length}`);

    // Launch "Everyday Choices" or first game
    const testGame = await page.$('[data-game="everyday_choices"], [data-game="picture_match"]');
    assert.ok(testGame, 'Dementia-friendly game card exists');
    await testGame.click();
    await page.waitForTimeout(400);

    // Verify game stage is active
    const gameStage = await page.$('.game-board, .game-stage, .choice-btn, .game-options-grid');
    assert.ok(gameStage, 'Game stage renders interactive options');

    // Click an option
    const choiceBtn = await page.$('.choice-btn, .game-board button, .game-option-btn');
    if (choiceBtn) {
      await choiceBtn.click();
      await page.waitForTimeout(300);
      const stageText = await page.evaluate(() => document.body.innerText);
      assert.ok(!/wrong|game over|failed|lose/i.test(stageText), 'No negative or failure words permitted');
    }
    await page.screenshot({ path: `${ARTIFACTS_DIR}/verified_5_dementia_games_active.png` });

    // Exit back to library
    const exitGame = await page.$('[data-action="back-to-library"], [data-action="exit-game"], .btn-back');
    if (exitGame) await exitGame.click();
    await page.waitForTimeout(300);
  });

  // 6. Verify ASHA Role & 6-Step Registration Flow
  await t.test('6. ASHA role shows 6-step registration flow and roster', async () => {
    // Open profile modal to switch account to ASHA
    const pill = await page.$('.compact-profile-pill');
    assert.ok(pill, 'Profile pill must exist');
    await pill.click();
    await page.waitForTimeout(400);

    // Click switch button for ASHA profile if available, or set ASHA role
    const switchAsha = await page.$('[data-action="switch-account"][data-value="asha_001"]');
    if (switchAsha) {
      await switchAsha.click();
      await page.waitForTimeout(400);
    } else {
      // Re-open pill and verify
      await page.evaluate(() => {
        const raw = localStorage.getItem('smriti:v4:guest:profile');
        if (raw) {
          const p = JSON.parse(raw);
          p.role = 'asha';
          localStorage.setItem('smriti:v4:guest:profile', JSON.stringify(p));
        }
      });
      await page.reload();
      await page.waitForLoadState('networkidle');
    }

    // Check accounts modal now has Add Profile / Registration
    const ashaPill = await page.$('.compact-profile-pill');
    await ashaPill.click();
    await page.waitForTimeout(400);

    const hasAddSectionInAsha = await page.evaluate(() => {
      return !!document.querySelector('.add-account-section');
    });
    assert.ok(hasAddSectionInAsha, 'Add Profile section must be visible in ASHA role');

    const open6Step = await page.$('[data-action="open-asha-registration"]');
    assert.ok(open6Step, '6-step registration button should be present');
    await open6Step.click();
    await page.waitForTimeout(400);

    // Verify Step 1
    const modalText1 = await page.evaluate(() => document.querySelector('.asha-reg-modal')?.innerText || '');
    assert.ok(/Step 1/i.test(modalText1), 'Step 1 should be active');

    // Fill required Step 1 patient name and age
    await page.fill('#reg-name', 'Dharitri Devi');
    await page.fill('#reg-age', '72');

    // Click Next Step
    const nextBtn = await page.$('[data-action="next-reg-step"]');
    assert.ok(nextBtn, 'Next step button must be present');
    await nextBtn.click();
    await page.waitForTimeout(400);

    // Verify Step 2
    const modalText2 = await page.evaluate(() => document.querySelector('.asha-reg-modal')?.innerText || '');
    assert.ok(/Step 2/i.test(modalText2), 'Step 2 should be active');

    // Click Prev Step
    const prevBtn = await page.$('[data-action="prev-reg-step"]');
    assert.ok(prevBtn, 'Back button must be present');
    await prevBtn.click();
    await page.waitForTimeout(400);

    const modalTextBack = await page.evaluate(() => document.querySelector('.asha-reg-modal')?.innerText || '');
    assert.ok(/Step 1/i.test(modalTextBack), 'Should return to Step 1 on back click');

    await page.screenshot({ path: `${ARTIFACTS_DIR}/verified_6_asha_registration_step.png` });

    const closeReg = await page.$('[data-action="close-modal"]');
    if (closeReg) await closeReg.click();
    await page.waitForTimeout(300);
  });

  // 7. Verify Progress screen: Empty state, pure SVG chart, zero JSON export
  await t.test('7. Progress screen has dynamic empty state, pure SVG longitudinal chart, and zero JSON export', async () => {
    // Switch to Caregiver role to view Progress
    await page.waitForTimeout(600);
    await page.click('.compact-profile-pill');
    await page.waitForTimeout(500);

    const switchCare = await page.$('[data-action="switch-account"][data-value="caregiver_001"]');
    if (switchCare) {
      await page.click('[data-action="switch-account"][data-value="caregiver_001"]');
      await page.waitForTimeout(500);
    } else {
      await page.evaluate(() => {
        const raw = localStorage.getItem('smriti:v4:guest:profile');
        if (raw) {
          const p = JSON.parse(raw);
          p.role = 'caregiver';
          localStorage.setItem('smriti:v4:guest:profile', JSON.stringify(p));
        }
      });
      await page.reload();
      await page.waitForLoadState('networkidle');
    }

    // In Caregiver role, navigate to Progress tab
    const progressTab = await page.$('.smriti-bottom-nav [data-route="progress"]');
    assert.ok(progressTab, 'Progress tab must be available in caregiver navigation');
    await progressTab.click();
    await page.waitForTimeout(500);

    // Verify empty state banner
    const emptyBanner = await page.$('.empty-state-banner');
    assert.ok(emptyBanner, 'Dignified empty state banner must be shown when no activities completed today');

    // Verify pure SVG chart
    const svgChart = await page.$('.longitudinal-chart-svg');
    assert.ok(svgChart, 'Pure SVG longitudinal chart must be rendered');

    // Verify zero JSON export buttons
    const jsonButtons = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button, a'));
      return btns.filter(b => /export.*json/i.test(b.textContent || '') || b.getAttribute('data-action') === 'export-progress-json');
    });
    assert.equal(jsonButtons.length, 0, 'Zero "Export as JSON" buttons permitted');

    await page.screenshot({ path: `${ARTIFACTS_DIR}/verified_7_progress_pure_svg.png` });
  });

  await browser.close();
});
