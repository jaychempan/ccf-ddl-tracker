// PLAYWRIGHT_MODULE=/path/to/playwright-core node chrome/tests/deadline-sync-browser.cjs
// Uses a disposable Chrome profile; never reads or changes the user's cards.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');

async function testTbdTracking(page, worker) {
  // Freeze the example before the official dates so ICCV 2027 stays searchable.
  const now = Date.parse('2026-12-13T00:00:00Z');
  let catalog = `- title: ICCV
  confs:
  - year: 2027
    id: iccv27
    link: https://iccv.thecvf.com/Conferences/2027
    timeline:
    - deadline: TBD
    timezone: AoE
    date: October 5-7, 2027
    place: Hong Kong, China
- title: CVPR
  confs:
  - year: 2027
    id: cvpr27
    timeline:
    - deadline: '2027-01-01 23:59:59'
    timezone: AoE
`;
  await page.clock.setFixedTime(now);
  await page.route('https://ccfddl.com/conference/allconf.yml', (route) => route.fulfill({ body: catalog }));
  const serveCatalog = () => worker.evaluate((text) => { globalThis.fetch = async () => new Response(text); }, catalog);
  await serveCatalog();
  await worker.evaluate(async (now) => {
    Date.now = () => now;
    await chrome.storage.local.set({ deadlines: [] });
  }, now);

  await page.waitForFunction(() => !shouldIgnoreStartupInteraction());
  const search = page.locator('#ccfddl-search');
  await search.click();
  await search.fill('ICCV2027');
  const result = page.locator('#ccfddl-list .import-item');
  assert.match(await result.innerText({ timeout: 5000 }), /ICCV 2027[\s\S]*TBD/);
  const calendar = page.locator('#deadline-context-menu');
  await result.click({ button: 'right' });
  assert.ok(await calendar.isHidden());
  await result.locator('.import-add').click();
  await page.locator('#ccfddl-dropdown').waitFor({ state: 'hidden' });
  const card = page.locator('#deadline-list .conference-group');
  assert.match(await card.innerText(), /ICCV 2027[\s\S]*TBD/);

  await page.reload();
  await page.waitForFunction(() => isPopupReady && deadlineSyncPromise === null);
  assert.equal(await card.locator('.conference-title').getAttribute('href'), 'https://iccv.thecvf.com/Conferences/2027');
  await card.locator('.conference-next').click({ button: 'right' });
  assert.ok(await calendar.isHidden());
  await card.locator('summary').click();
  assert.match(await card.innerText(), /TBD/);
  assert.doesNotMatch(await card.innerText(), /无效日期|已结束|本届已无待办节点|1970/);
  assert.equal(await card.locator('.stage-calendar:enabled:visible').count(), 0);
  await card.locator('.conference-stage').click({ button: 'right' });
  assert.ok(await calendar.isHidden());
  assert.equal(await page.evaluate(() => chrome.action.getBadgeText({})), '');

  catalog = catalog.replace('deadline: TBD',
    "abstract_deadline: '2027-03-01 23:59:59'\n      deadline: '2027-03-08 23:59:59'");
  await serveCatalog();
  await page.locator('#refresh-deadlines').click();
  await page.waitForFunction(() => deadlineSyncPromise === null);
  assert.equal(await card.count(), 1);
  assert.doesNotMatch(await card.innerText(), /TBD/);
  assert.match(await card.locator('.conference-countdown').innerText(), /\d/);
  assert.equal(await card.locator('.conference-stage').count(), 2);
  assert.equal(await card.locator('.stage-calendar:enabled').count(), 2);
  const dates = await page.evaluate(async () => (await chrome.storage.local.get('deadlines')).deadlines.map((d) => d.datetime).sort());
  assert.deepEqual(dates, ['2027-03-02T11:59:59.000Z', '2027-03-09T11:59:59.000Z']);
  const badge = String(Math.floor((Date.parse(dates[0]) - now) / 86400000));
  await page.waitForFunction(async (expected) => await chrome.action.getBadgeText({}) === expected, badge);
  await card.locator('.conference-next').click({ button: 'right' });
  assert.ok(await calendar.isVisible());
  await page.keyboard.press('Escape');
  await card.locator('.delete-btn').click();
  await page.locator('#empty-state').waitFor();
  assert.deepEqual(await page.evaluate(async () => (await chrome.storage.local.get('deadlines')).deadlines), []);
}

async function testLocalizedDatePicker(page) {
  const language = page.locator('#lang-toggle');
  const date = page.locator('#date');
  const toggle = page.locator('#date-toggle');
  const picker = page.locator('#date-picker');
  await language.click();
  await page.locator('#show-add-panel').click();
  await page.locator('#title').fill('Calendar test');
  await page.locator('#time').fill('04:30');
  assert.equal(await date.getAttribute('placeholder'), 'YYYY/MM/DD');
  await toggle.click();
  const english = await picker.innerText();
  assert.match(english, /December 2026/);
  assert.match(english, /Sun\s*Mon\s*Tue\s*Wed\s*Thu\s*Fri\s*Sat/);
  assert.doesNotMatch(english, /\p{Script=Han}/u);
  await picker.getByRole('button', { name: 'Today', exact: true }).click();
  assert.equal(await date.inputValue(), '2026/12/13');
  await toggle.click();
  await picker.getByRole('button', { name: 'Clear', exact: true }).click();
  assert.equal(await date.inputValue(), '');
  await date.fill('2028/02/30');
  assert.equal(await date.evaluate((input) => input.checkValidity()), false);
  await date.fill('2028-02-28');
  await date.press('ArrowDown');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  assert.equal(await date.inputValue(), '2028/02/29');
  await toggle.click();
  await page.keyboard.press('Shift+PageDown');
  assert.equal(await picker.locator('button:focus').getAttribute('data-date'), '2029-02-28');
  await page.keyboard.press('Escape');
  assert.ok(await picker.isHidden());
  assert.equal(await date.inputValue(), '2028/02/29');
  await date.fill('');
  await toggle.click();
  await picker.locator('[data-date="2026-12-21"]').click();
  assert.equal(await date.inputValue(), '2026/12/21');

  await language.click();
  assert.equal(await date.getAttribute('placeholder'), '年/月/日');
  assert.equal(await date.inputValue(), '2026/12/21');
  await toggle.click();
  const chinese = await picker.innerText();
  assert.match(chinese, /2026年12月/);
  assert.match(chinese, /日\s*一\s*二\s*三\s*四\s*五\s*六/);
  assert.match(chinese, /清除/);
  assert.match(chinese, /今天/);
  assert.doesNotMatch(chinese, /December|Sun|Mon|Clear|Today/);
  await page.reload();
  await page.waitForFunction(() => isPopupReady);
  assert.equal(await date.inputValue(), '2026/12/21');
  await page.locator('#settings-toggle').click();
  await page.locator('input[name="date-order"][value="mdy"]').check();
  await page.locator('#settings-toggle').click();
  assert.equal(await date.inputValue(), '12/21/2026');
  await page.locator('#deadline-form button[type="submit"]').click();
  assert.equal(await page.locator('#deadline-list .item-title').innerText(), 'Calendar test');
  const [saved] = await page.evaluate(async () => (await chrome.storage.local.get('deadlines')).deadlines);
  assert.equal(saved.datetime, '2026-12-20T20:30:00.000Z'); // 04:30 in Asia/Shanghai
}

(async () => {
  const context = await chromium.launchPersistentContext('', {
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    locale: 'zh-CN',
    headless: true,
    ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--enable-unsafe-extension-debugging'],
  });
  try {
    const cdp = await context.browser().newBrowserCDPSession();
    const { id } = await cdp.send('Extensions.loadUnpacked', { path: path.resolve(__dirname, '..') });
    const worker = context.serviceWorkers().find((entry) => entry.url().includes(id)) ||
      await context.waitForEvent('serviceworker');
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await worker.evaluate(async () => {
      const catalog = `- title: CVPR
  confs:
  - year: 2099
    id: cvpr99
    link: https://example.com/cvpr2099
    timeline:
    - deadline: '2099-11-21 23:59:59'
    timezone: UTC+8
`;
      globalThis.fetch = async () => ({ ok: true, text: async () => catalog });
      await chrome.storage.local.set({ starSync: { enabled: false }, deadlines: [
        { title: 'CVPR 2099', datetime: '2099-10-01T00:00:00Z', url: 'https://example.com/cvpr2099' },
        { title: 'Private deadline', datetime: '2099-12-01T00:00:00Z', source: 'manual' },
      ] });
    });
    await page.goto(`chrome-extension://${id}/popup.html`);
    const version = require('../manifest.json').version;
    assert.equal(await page.evaluate(() => chrome.runtime.getManifest().version), version);
    assert.equal(await page.locator('.version-tag').innerText(), `v${version.split('.').slice(0, 2).join('.')}`);
    await page.waitForFunction(() => isPopupReady && deadlineSyncPromise === null);
    assert.equal(await page.locator('#deadline-sync-status').count(), 0);
    const saved = await page.evaluate(async () => (await chrome.storage.local.get('deadlines')).deadlines);
    assert.equal(saved.length, 2);
    assert.equal(saved[0].datetime, '2099-11-21T15:59:59.000Z');
    assert.equal(saved[0].conferenceDeadlineId, 'cvpr99:0:deadline');
    assert.equal(saved[1].datetime, '2099-12-01T00:00:00Z');
    assert.match(await page.locator('#deadline-list').innerText(), /CVPR 2099/);
    const badge = await page.evaluate(() => chrome.action.getBadgeText({}));
    assert.equal(badge, String(Math.floor((Date.parse(saved[0].datetime) - Date.now()) / 86400000)));
    await worker.evaluate(() => {
      globalThis.offlineAttempts = 0;
      globalThis.fetch = async () => { globalThis.offlineAttempts++; throw new Error('offline test'); };
    });
    await page.locator('#refresh-deadlines').click();
    await page.waitForFunction(() => deadlineSyncPromise === null);
    assert.equal(await worker.evaluate(() => globalThis.offlineAttempts), 1);
    assert.equal(await page.locator('#deadline-sync-status').count(), 0);
    assert.deepEqual(await page.evaluate(async () => (await chrome.storage.local.get('deadlines')).deadlines), saved);
    const alarm = await page.evaluate(() => chrome.alarms.get('ccfddl-deadline-sync'));
    assert.equal(alarm.periodInMinutes, 360);
    if (process.env.SCREENSHOT_PATH) await page.screenshot({ path: process.env.SCREENSHOT_PATH, fullPage: true });
    await testTbdTracking(page, worker);
    await testLocalizedDatePicker(page);
    assert.deepEqual(errors, []);
    console.log('Chrome extension: startup legacy migration, rendered cards, badge, manual refresh, offline retention and background alarm passed');
    console.log('Chrome extension: ICCV 2027 TBD search, save, reopen, automatic date update, calendar, badge and removal passed');
    console.log('Chrome extension: bilingual date picker, draft restoration, date order and manual save passed');
  } finally { await context.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
