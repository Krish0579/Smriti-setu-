import test from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const BASE=process.env.SM_R_BASE||'http://127.0.0.1:4173';
test('onboarding and all seven surfaces mount without runtime errors',async()=>{
 const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || (process.platform === 'linux' ? '/usr/local/bin/chromium' : undefined);
 const browser=await chromium.launch({headless:true, ...(executablePath ? {executablePath} : {}), args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const appUrl = BASE.includes('index.html') ? BASE : `${BASE.replace(/\/$/, '')}/index.html`;
  await page.goto(appUrl,{waitUntil:'networkidle'});await page.evaluate(()=>localStorage.clear());await page.reload({waitUntil:'networkidle'});
  await page.fill('#person-name','Aita');await page.click('[data-action="choose-role"][data-value="elder"]');await page.selectOption('#language','en');await page.click('[data-form="onboarding"] button[type="submit"]');
   await page.waitForSelector('#today-title');assert.match(await page.textContent('body'),/What would you like to do\?/i);

  // 1. For patients (elder), care circle and progress must be hidden
  assert.equal(await page.locator('.smriti-bottom-nav [data-route="progress"]').count(), 0, 'Progress must be hidden for patients');
  assert.equal(await page.locator('.smriti-bottom-nav [data-route="care"]').count(), 0, 'Care must be hidden for patients');

  for(const route of ['games','companion']){
    await page.click(`.smriti-bottom-nav [data-route="${route}"]`);
    await page.waitForTimeout(80);
    assert.ok((await page.locator('#main-content').innerText()).length>30,route);
  }

  // 2. Open Account Switcher and switch to Caregiver
  await page.click('[data-action="open-accounts"]');
  await page.waitForSelector('.account-modal');
  await page.click('[data-action="switch-account"][data-value="caregiver_001"]');
  await page.waitForTimeout(100);

  for(const route of ['care','progress']){
    await page.click(`.smriti-bottom-nav [data-route="${route}"]`);
    await page.waitForTimeout(80);
    assert.ok((await page.locator('#main-content').innerText()).length>30,route);
  }

  // 3. Switch to ASHA to access Settings
  await page.click('[data-action="open-accounts"]');
  await page.waitForSelector('.account-modal');
  await page.click('[data-action="switch-account"][data-value="asha_001"]');
  await page.waitForTimeout(100);
  await page.click('.smriti-bottom-nav [data-route="settings"]');
  assert.match(await page.locator('#main-content').innerText(),/Comfort|Reading|Settings|নীতি/i);

  // 4. Switch back to Elder and play game
  await page.click('[data-action="open-accounts"]');
  await page.waitForSelector('.account-modal');
  await page.click('[data-action="switch-account"][data-value="elder_001"]');
  await page.waitForTimeout(100);
  await page.click('.smriti-bottom-nav [data-route="games"]');
  await page.click('[data-game="memory_match"]');
  assert.equal(await page.locator('.memory-card').count(),4);
  await page.click('[data-action="leave-game"]');
  assert.equal(errors.length,0,errors.join('\n'));
 }finally{await browser.close();}
});
