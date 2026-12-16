// PLAYWRIGHT_MODULE=/path/to/playwright-core node chrome/tests/deadline-sync-browser.cjs
// Uses a disposable Chrome profile; never reads or changes the user's cards.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');

async function reopenAt(page, worker, now) {
  await page.clock.setFixedTime(now);
  await worker.evaluate(time => { Date.now = () => time; }, now);
  await page.reload();
  await page.waitForFunction(() => isPopupReady && deadlineSyncPromise === null);
}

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

async function testCountdownReminder(page) {
  // The popup and worker share the fixed clock from testTbdTracking.
  const save = (hours) => page.evaluate((hours) => {
    const manual = (title, offset) => ({
      title, source: 'manual', datetime: new Date(Date.now() + offset * 3600000).toISOString(),
    });
    return chrome.storage.local.set({ deadlines: [
      manual('Draft', hours), manual('Final', 48), manual('Past', -1),
    ] });
  }, hours);
  const waitForBadge = (text, color) => page.waitForFunction(async ({ text, color }) =>
    await chrome.action.getBadgeText({}) === text &&
    (await chrome.action.getBadgeTextColor({})).join() === '255,255,255,255' &&
    (await chrome.action.getBadgeBackgroundColor({})).join() === color.join(), { text, color });

  await save(3);
  const cards = page.locator('#deadline-list .item');
  const urgent = cards.locator('.conference-countdown.is-urgent');
  await urgent.waitFor();
  assert.equal(await cards.filter({ hasText: 'Draft' }).locator('.is-urgent').count(), 1);
  const normal = cards.locator('.conference-countdown:not(.is-urgent)');
  const color = (el) => getComputedStyle(el).color;
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme });
    assert.notEqual(await urgent.evaluate(color), await normal.evaluate(color));
    const styles = await cards.locator('.item-icon, .conference-countdown.is-urgent').evaluateAll(nodes => nodes.map(node => {
      const { backgroundColor, backgroundImage, boxShadow, borderRadius } = getComputedStyle(node);
      return [backgroundColor, backgroundImage, boxShadow, borderRadius];
    }));
    assert.equal(styles.length, 4); // Three manual icons and the urgent countdown.
    for (const style of styles) assert.deepEqual(style, ['rgba(0, 0, 0, 0)', 'none', 'none', '0px']);
  }
  assert.equal(await cards.locator('.countdown-finished').count(), 1);
  await waitForBadge('0', [180, 35, 24, 255]);

  await save(30);
  await urgent.waitFor({ state: 'detached' });
  assert.equal(await normal.count(), 2);
  await page.emulateMedia({ colorScheme: 'light' });
  const weekColor = await normal.first().evaluate(color);
  assert.equal(weekColor, 'rgb(144, 107, 0)');
  await waitForBadge('1', [144, 107, 0, 255]);

  await page.evaluate(() => chrome.storage.local.set({ deadlines: [
    { title: 'Next week', source: 'manual', datetime: new Date(Date.now() + 7 * 86400000).toISOString() },
  ] }));
  await waitForBadge('7', [56, 84, 204, 255]);
}

async function testStarSchedule(page, worker, catalog) {
  // Use the real content script in a fixture tab with no network or account.
  const site = await page.context().newPage();
  let pulls = 0;
  let signedRequests = 0;
  let starred = [];
  let waitForAccount;
  await site.route('https://ccfddl.com/**', route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<p>Fixture</p>' });
    if (url.pathname === '/api/bootstrap') {
      signedRequests++;
      return Promise.resolve(waitForAccount).then(() => route.fulfill({ json: { user: { login: 'fixture' }, starred } }));
    }
    if (url.pathname === '/conference/allconf.yml') {
      pulls++;
      return route.fulfill({ body: catalog });
    }
    return route.abort();
  });
  await site.goto('https://ccfddl.com/', { waitUntil: 'networkidle' });
  await page.bringToFront();
  const start = await page.evaluate(() => Date.now());
  const connected = page.locator('#account-toggle[data-state="connected"]:enabled');
  await page.locator('#account-toggle').click();
  await connected.waitFor({ timeout: 5000 });
  assert.equal(pulls, 1, 'Connecting starts an immediate sync');
  const alarm = await page.evaluate(() => chrome.alarms.get('ccfddl-star-sync'));
  assert.equal(alarm.periodInMinutes, 15);
  const due = start + 15 * 60000;
  await reopenAt(page, worker, due - 1);
  await connected.waitFor();
  assert.equal(pulls, 1, 'Reopening before 15 minutes skips star sync');
  await reopenAt(page, worker, due);
  // Automatic sync leaves the account button enabled, even while in flight.
  await page.waitForFunction(async time =>
    (await chrome.storage.local.get('starSync')).starSync.lastSyncedAt === time, due, { timeout: 5000 });
  assert.equal(pulls, 2, 'Reopening after 15 minutes syncs website stars');
  await connected.click();
  await connected.waitFor();
  assert.equal(pulls, 3, 'Manual account refresh bypasses the interval');

  await worker.evaluate(async text => {
    globalThis.publicDownloads = 0;
    globalThis.fetch = async () => { globalThis.publicDownloads++; return new Response(text); };
    await chrome.storage.local.set({ conferenceNewsEnabled: false });
  }, catalog);
  let counts = 0;
  await page.route('https://ccfddl.com/api/bootstrap', route => {
    counts++;
    return route.fulfill({ json: { counts: { cvpr99: 47 } } });
  });
  await page.route('https://ccfddl.com/conference/allconf.yml', route => route.fulfill({ body: catalog }));
  const home = page.locator('#refresh-deadlines');
  const update = page.locator('#refresh-import');
  const before = signedRequests;
  let release;
  waitForAccount = new Promise(resolve => { release = resolve; });
  starred = ['cvpr99'];
  await Promise.all([site.waitForRequest('https://ccfddl.com/api/bootstrap', { timeout: 5000 }), home.click()]);
  assert.ok(await home.isDisabled(), 'Home waits for the private pull');
  assert.ok(await page.locator('#account-toggle').isDisabled());
  release();
  await page.locator('#refresh-deadlines.is-success').waitFor({ timeout: 5000 });
  await page.locator('#deadline-list [data-conference-id="cvpr99"]').waitFor({ timeout: 5000 });
  assert.equal(signedRequests, before + 2, 'Home refresh runs one signed sync');
  assert.equal(pulls, 3, 'No second copy of the catalog from the website tab');
  assert.equal(await worker.evaluate(() => publicDownloads), 1);
  assert.equal(counts, 1);
  await page.locator('#ccfddl-search').click();
  await update.click();
  await page.locator('#refresh-import.is-success').waitFor({ timeout: 5000 });
  assert.equal(counts, 2);
  assert.equal(signedRequests, before + 2, 'Search refresh does not sync the account');
  await page.keyboard.press('Escape');
  await connected.click();
  await connected.waitFor();
  assert.equal(pulls, 4, 'The account button still syncs independently');
  assert.equal(counts, 2, 'Account refresh does not update public ranking');
}

(async () => {
  const context = await chromium.launchPersistentContext('', {
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    locale: 'zh-CN',
    headless: true, offline: true,
    ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--enable-unsafe-extension-debugging', '--host-resolver-rules=MAP * ~NOTFOUND'],
  });
  try {
    const cdp = await context.browser().newBrowserCDPSession();
    const { id } = await cdp.send('Extensions.loadUnpacked', { path: path.resolve(__dirname, '..') });
    const worker = context.serviceWorkers().find((entry) => entry.url().includes(id)) ||
      await context.waitForEvent('serviceworker');
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const now = Date.parse('2026-12-11T00:00:00Z');
    await page.clock.setFixedTime(now);
    const catalog = `- title: CVPR
  confs:
  - year: 2099
    id: cvpr99
    link: https://example.com/cvpr2099
    timeline:
    - deadline: '2099-11-21 23:59:59'
    timezone: UTC+8
`;
    await worker.evaluate(async ({ now, catalog }) => {
      Date.now = () => now;
      globalThis.catalogRequests = 0;
      globalThis.fetch = async () => { globalThis.catalogRequests++; return new Response(catalog); };
      await chrome.storage.local.set({ starSync: { enabled: false }, deadlines: [
        { title: 'CVPR 2099', datetime: '2099-10-01T00:00:00Z', url: 'https://example.com/cvpr2099' },
        { title: 'Private deadline', datetime: '2099-12-01T00:00:00Z', source: 'manual' },
      ] });
    }, { now, catalog });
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
    assert.equal(badge, String(Math.floor((Date.parse(saved[0].datetime) - now) / 86400000)));
    const requests = () => worker.evaluate(() => globalThis.catalogRequests);
    assert.equal(await requests(), 1);
    await reopenAt(page, worker, now + 3600000 - 1);
    assert.equal(await requests(), 1, 'Reopening before an hour reuses the official check');
    await reopenAt(page, worker, now + 3600000);
    assert.equal(await requests(), 2, 'A skipped open does not extend the hourly interval');
    await worker.evaluate(() => {
      globalThis.offlineAttempts = 0;
      globalThis.fetch = async () => { globalThis.offlineAttempts++; throw new Error('offline test'); };
    });
    await page.locator('#refresh-deadlines').click();
    await page.waitForFunction(() => deadlineSyncPromise === null);
    assert.equal(await worker.evaluate(() => globalThis.offlineAttempts), 1, 'Manual refresh bypasses the hourly interval');
    assert.equal(await page.locator('#deadline-sync-status').count(), 0);
    assert.deepEqual(await page.evaluate(async () => (await chrome.storage.local.get('deadlines')).deadlines), saved);
    const alarm = await page.evaluate(() => chrome.alarms.get('ccfddl-deadline-sync'));
    assert.equal(alarm.periodInMinutes, 360);
    if (process.env.SCREENSHOT_PATH) await page.screenshot({ path: process.env.SCREENSHOT_PATH, fullPage: true });
    await testTbdTracking(page, worker);
    await testLocalizedDatePicker(page);
    await testCountdownReminder(page);
    await testStarSchedule(page, worker, catalog);
    assert.deepEqual(errors, []);
    console.log('Chrome extension: startup legacy migration, rendered cards, badge, manual refresh, offline retention and background alarm passed');
    console.log('Chrome extension: ICCV 2027 TBD search, save, reopen, automatic date update, calendar, badge and removal passed');
    console.log('Chrome extension: bilingual date picker, draft restoration, date order and manual save passed');
    console.log('Chrome extension: countdown and badge colors follow manual deadline changes');
    console.log('Chrome extension: hourly official checks and 15-minute star sync with manual overrides passed');
  } finally { await context.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
