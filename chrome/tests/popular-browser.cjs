// PLAYWRIGHT_MODULE=/path/to/playwright-core node chrome/tests/popular-browser.cjs
// Public counts and conference dates are fixtures in a temporary offline profile.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');

const bootstrap = 'https://ccfddl.com/api/bootstrap';
const catalogUrl = 'https://ccfddl.com/conference/allconf.yml';
const counts = { naacl27: 99, acl27: 83, iccv27: 72, cvpr27: 50, icml27: 50, ijcai27: 8, iclr27: 0 };
const catalog = kdd => [
  ['NAACL', '05'], ['ACL', '20'], ['ICCV', null], ['CVPR', '10'], ['ICML', '03'], ['IJCAI', '01'],
  ['KDD', kdd.day], ['ICLR', '08'], ['AAAI', '02'],
].map(([title, day]) => {
  const abstract = title === 'ACL' ? "abstract_deadline: '2027-01-09 12:00:00'\n      comment: ARR\n      " : '';
  const comment = title === 'NAACL' ? '\n      comment: Main round' : '';
  const deadline = day ? `'2027-01-${day} 12:00:00'` : 'TBD';
  return `- title: ${title}
  sub: AI
  rank:
    ccf: ${title === 'KDD' ? kdd.rank : 'A'}
    core: A*
    thcpl: A
  confs:
  - year: 2027
    id: ${title.toLowerCase()}27
    place: ${title === 'KDD' ? kdd.place : 'Singapore'}
    timeline:
    - ${abstract}deadline: ${deadline}${comment}
    timezone: UTC`;
}).join('\n');

(async () => {
  const context = await chromium.launchPersistentContext('', {
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true, locale: 'zh-CN', timezoneId: 'UTC', offline: true, viewport: { width: 400, height: 580 },
    ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--enable-unsafe-extension-debugging', '--host-resolver-rules=MAP * ~NOTFOUND'],
  });
  try {
    const cdp = await context.browser().newBrowserCDPSession();
    const { id } = await cdp.send('Extensions.loadUnpacked', { path: path.resolve(__dirname, '..') });
    const worker = context.serviceWorkers().find(w => w.url().includes(id)) ||
      await context.waitForEvent('serviceworker');
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const now = Date.parse('2026-12-16T07:00:00Z');
    const hour = 3_600_000;
    await page.clock.setFixedTime(now);
    let kdd = { day: '11', rank: 'C', place: 'London', stars: 1 };
    await page.route(catalogUrl, route => route.fulfill({ body: catalog(kdd) }));
    const sendCounts = route => route.fulfill({ json: { counts: { ...counts, kdd27: kdd.stars }, starred: [] } });
    await page.route(bootstrap, sendCounts);
    const holdCounts = async () => {
      let release;
      const pending = new Promise(resolve => { release = resolve; });
      await page.route(bootstrap, async route => { await pending; await sendCounts(route); }, { times: 1 });
      return release;
    };
    // An empty cookie jar alone would not prove that logged-in requests are excluded.
    await page.addInitScript(({ bootstrap, catalogUrl }) => {
      const fetch = window.fetch;
      window.importRequests = [];
      window.fetch = (input, options) => {
        const url = String(input.url || input);
        if (url === bootstrap) window.importRequests.push('counts:' + new Request(input, options).credentials);
        if (url === catalogUrl) window.importRequests.push('catalog');
        return fetch(input, options);
      };
    }, { bootstrap, catalogUrl });

    const requests = () => page.evaluate(() => window.importRequests.slice().sort());
    const search = page.locator('#ccfddl-search');
    const results = page.locator('#ccfddl-list .import-item');
    const popularOrder = page.locator('#import-order button[data-order="popular"]');
    const deadlineOrder = page.locator('#import-order button[data-order="deadline"]');
    const focused = results.first().locator('.import-add:focus');
    const titles = () => results.locator('.import-title').allTextContents();
    const row = name => results.filter({ has: page.getByText(name + ' 2027', { exact: true }) });
    const acl = row('ACL');
    const tags = item => item.locator('.import-badges .conference-badge:visible').allTextContents();
    const changeTags = async (enabled, fields = {}) => {
      await page.locator('#settings-toggle').click();
      await page.locator('#card-info-toggle').setChecked(enabled);
      for (const [name, checked] of Object.entries(fields)) {
        await page.locator(`input[name="card-info-field"][value="${name}"]`).setChecked(checked);
      }
      await page.locator('#close-settings').click();
      await search.click();
    };
    const checkCompactAcl = async () => {
      assert.deepEqual(await tags(acl), ['CCF A', 'Singapore']);
      assert.match(await acl.locator('summary').innerText(), /摘要提交.*2027\/01\/09.*2 个节点/);
      assert.doesNotMatch(await acl.innerText(), /ARR|2027\/01\/20/);
    };
    const collapsedRows = async () => {
      await checkCompactAcl();
      assert.equal(await results.locator('.import-badges:visible').count(), 9);
      assert.match(await row('KDD').locator('.import-meta').innerText(), /论文投稿.*2027\/01\/11.*1 个节点/);
      assert.equal(await row('KDD').locator('summary').count(), 0, 'One date without a round needs no disclosure');
      assert.match(await row('ICCV').locator('.import-meta').innerText(), /TBD.*公布后自动更新/);
      assert.equal(await row('ICCV').locator('summary').count(), 0);
      assert.ok(await row('NAACL').locator('summary').isVisible(), 'A named round has details even for one date');
      return results.evaluateAll(items => Object.fromEntries(items.map(item => [
        item.querySelector('.import-title').textContent, item.innerText,
      ])));
    };
    const chronological = ['IJCAI', 'AAAI', 'ICML', 'NAACL', 'ICLR', 'ACL', 'CVPR', 'KDD', 'ICCV'].map(name => name + ' 2027');
    const popular = ['NAACL', 'ACL', 'ICCV', 'ICML', 'CVPR', 'IJCAI', 'KDD', 'ICLR', 'AAAI'].map(name => name + ' 2027');
    const checkKdd = async (expectedTags = ['CCF ' + kdd.rank, kdd.place]) => {
      const item = row('KDD');
      await item.locator('.import-meta').filter({ hasText: '2027/01/' + kdd.day }).waitFor();
      assert.equal(await item.locator('.import-stars').textContent(), String(kdd.stars));
      assert.deepEqual(await tags(item), expectedTags);
    };
    const openSearch = async ({ cached = false, reset = !cached, kddTags } = {}) => {
      if (reset) await worker.evaluate(() => chrome.storage.local.remove([
        'ccfddlSearchCatalog', 'ccfddlOfficialCatalog', 'ccfddlPublicCounts',
      ]));
      await page.goto(`chrome-extension://${id}/popup.html`);
      await page.waitForFunction(() => isPopupReady && !shouldIgnoreStartupInteraction());
      assert.deepEqual(await requests(), []);
      if (cached) {
        await search.click();
        await checkKdd(kddTags);
        await page.waitForLoadState('networkidle');
        assert.deepEqual(await requests(), [], 'A warm popup should reuse both cached sources');
        return;
      }
      await Promise.all([page.waitForRequest(bootstrap), page.waitForRequest(catalogUrl), search.click()]);
      assert.deepEqual(await requests(), ['catalog', 'counts:omit']);
    };
    const startSlowSearch = async () => {
      const release = await holdCounts();
      await openSearch();
      // The catalog must be usable before the count response, without changing tabs.
      await results.first().waitFor();
      assert.deepEqual(await titles(), chronological);
      assert.equal(await results.locator('.import-stars').count(), 0);
      return async () => {
        release();
        await results.locator('.import-stars').first().waitFor();
      };
    };

    const finishInitial = await startSlowSearch();
    await finishInitial();
    // ACL has two stages, ICCV is TBD, and ICML beats CVPR on the deadline tie-break.
    assert.deepEqual(await titles(), popular);
    assert.equal(await page.locator('#import-total').textContent(), '共 9 届');

    // Search uses the same display preferences as saved cards. Hidden data
    // remains searchable, and changes apply to results that are already cached.
    assert.deepEqual(await tags(acl), ['CCF A', 'AI · 人工智能']);
    await search.fill('London');
    assert.deepEqual(await titles(), ['KDD 2027']);
    await checkKdd(['CCF C', 'AI · 人工智能']);
    await search.fill('');
    await changeTags(true, { ccf: false, sub: false, core: true, thcpl: true, place: true });
    const custom = ['CORE A*', 'TH-CPL A', 'London'];
    await checkKdd(custom);
    await deadlineOrder.click();
    await checkKdd(custom);
    await search.fill('CCF C');
    assert.deepEqual(await titles(), ['KDD 2027']);
    await checkKdd(custom);
    await search.fill('');
    await popularOrder.click();
    await changeTags(true, { ccf: true, core: false, thcpl: false });

    const byStars = await collapsedRows();
    await acl.locator('summary').click();
    assert.equal(await acl.locator('.import-details p:visible').count(), 2);
    assert.deepEqual(await tags(acl), ['CCF A', 'Singapore']);
    await acl.locator('summary').click();
    assert.equal(await acl.locator('.import-stars').textContent(), '83');
    assert.equal(await row('ICLR').locator('.import-stars').textContent(), '0');
    assert.doesNotMatch((await row('AAAI').locator('.import-stars').allTextContents()).join(''), /\d/);
    await checkKdd();
    await deadlineOrder.click();
    assert.deepEqual(await titles(), chronological);
    assert.deepEqual(await collapsedRows(), byStars, 'Changing sort order keeps the same summaries and tags');
    await acl.locator('summary').press('Enter');
    assert.equal(await acl.locator('.import-details p:visible').count(), 2);
    assert.match(await acl.innerText(), /ARR[\s\S]*2027\/01\/20/);
    await popularOrder.click();
    assert.deepEqual(await titles(), popular);
    assert.ok(await acl.locator('.import-details[open]').isVisible(), 'Switching order keeps the edition expanded');
    await acl.locator('summary').click();
    await search.fill('KDD');
    assert.deepEqual(await titles(), ['KDD 2027']);
    assert.equal(await results.locator('.import-stars').textContent(), '1');
    assert.ok(await page.locator('#import-order').isHidden());
    await search.fill('');
    assert.deepEqual(await titles(), popular);
    await search.press('Escape');
    await search.click();
    assert.deepEqual(await titles(), popular);
    assert.deepEqual(await requests(), ['catalog', 'counts:omit']);

    // The master switch hides the tags everywhere while preserving field choices.
    await changeTags(false);
    assert.deepEqual(await titles(), popular);
    assert.equal(await results.locator('.import-badges:visible').count(), 0);
    await deadlineOrder.click();
    assert.deepEqual(await titles(), chronological);
    assert.equal(await results.locator('.import-badges:visible').count(), 0);
    await search.fill('London');
    assert.deepEqual(await titles(), ['KDD 2027']);
    await checkKdd([]);
    assert.deepEqual(await requests(), ['catalog', 'counts:omit']);

    // A new browser session must reuse the previous day's local data.
    await worker.evaluate(() => chrome.storage.session.clear());
    await page.clock.setFixedTime(now + 23 * hour);
    await openSearch({ cached: true, kddTags: [] });
    assert.deepEqual(await titles(), popular);
    await changeTags(true);
    await checkKdd();
    assert.deepEqual(await requests(), [], 'Restoring tags never refetches warm results');

    // Keep refresh disabled until both the catalog and the public totals arrive.
    kdd = { day: '12', rank: 'B', place: 'Berlin', stars: 120 };
    const refresh = page.locator('#refresh-import');
    const resume = await holdCounts();
    await Promise.all([page.waitForRequest(bootstrap), page.waitForRequest(catalogUrl), refresh.click()]);
    assert.ok(await refresh.isDisabled());
    resume();
    await page.locator('#refresh-import:enabled').waitFor();
    await checkKdd();
    assert.deepEqual(await requests(), ['catalog', 'counts:omit']);
    // The original day has expired, but manual refresh renewed both sources.
    await page.clock.setFixedTime(now + 25 * hour);
    await openSearch({ cached: true });
    assert.equal((await titles())[0], 'KDD 2027');
    await checkKdd();

    // A failed count refresh leaves the last ranking intact while new dates still apply.
    const stale = page.locator('#import-stale');
    kdd = { ...kdd, day: '14', place: 'Madrid' };
    await page.route(bootstrap, route => route.fulfill({ status: 503 }), { times: 1 });
    await refresh.click();
    await stale.waitFor();
    await checkKdd();
    assert.equal((await titles())[0], 'KDD 2027');

    // The failed count refresh did not extend its lifetime. Typing into an
    // open tab the next day updates counts alone since the catalog succeeded.
    kdd = { ...kdd, stars: 121 };
    await page.clock.setFixedTime(now + 47 * hour);
    await Promise.all([page.waitForResponse(bootstrap), search.fill('KDD')]);
    await row('KDD').locator('.import-stars').filter({ hasText: '121' }).waitFor();
    assert.deepEqual(await requests(), ['catalog', 'counts:omit', 'counts:omit']);
    await search.fill('');

    // Home refresh must update both sources even while the search panel is closed.
    await search.press('Escape');
    kdd = { day: '13', rank: 'A', place: 'Paris', stars: 6 };
    // The worker now supplies one catalog to both saved cards and search.
    await worker.evaluate(({ text, time }) => {
      const { fetch } = globalThis;
      const { now } = Date;
      globalThis.restoreHomeFixture = () => { globalThis.fetch = fetch; Date.now = now; };
      Date.now = () => time;
      globalThis.fetch = async () => new Response(text);
    }, { text: catalog(kdd), time: now + 47 * hour });
    const beforeHome = await requests();
    await Promise.all([page.waitForResponse(bootstrap), page.locator('#refresh-deadlines').click()]);
    await page.locator('#refresh-deadlines:enabled').waitFor();
    assert.deepEqual(await requests(), [...beforeHome, 'counts:omit'].sort(), 'No second catalog download');
    await worker.evaluate(() => { globalThis.restoreHomeFixture(); delete globalThis.restoreHomeFixture; });
    await search.click();
    await checkKdd();
    assert.ok(await stale.isHidden());
    assert.deepEqual(await titles(), popular);

    // Reopen the same long-lived tab as the cached snapshots expire. The
    // preceding cache hit must not have extended either source's lifetime.
    await page.clock.setFixedTime(now + 71 * hour - 1);
    await openSearch({ cached: true });
    await search.press('Escape');
    kdd = { day: '15', rank: 'B', place: 'Tokyo', stars: 150 };
    await page.clock.setFixedTime(now + 71 * hour);
    await Promise.all([page.waitForResponse(bootstrap), page.waitForResponse(catalogUrl), search.click()]);
    await checkKdd();
    assert.deepEqual(await requests(), ['catalog', 'counts:omit']);
    await page.clock.setFixedTime(now + 95 * hour);
    await openSearch({ reset: false });
    await checkKdd();

    // Late totals must respect an explicit sort choice or a focused action.
    const finishDeadline = await startSlowSearch();
    await deadlineOrder.click();
    await finishDeadline();
    assert.equal(await deadlineOrder.getAttribute('aria-pressed'), 'true');
    assert.deepEqual(await titles(), chronological);
    const finishFocused = await startSlowSearch();
    await search.press('ArrowDown');
    assert.ok(await focused.isVisible());
    await finishFocused();
    assert.deepEqual(await titles(), chronological);
    assert.ok(await focused.isVisible());

    const finishTyped = await startSlowSearch();
    await search.fill('ACL 2027');
    await results.first().waitFor();
    assert.deepEqual(await titles(), ['ACL 2027', 'NAACL 2027']);
    await checkCompactAcl();
    await search.press('ArrowDown');
    assert.ok(await focused.isVisible());
    await finishTyped();
    assert.deepEqual(await titles(), ['ACL 2027', 'NAACL 2027']);
    assert.ok(await focused.isVisible());
    await page.keyboard.press('Enter');
    const saved = page.locator('#deadline-list [data-conference-id="acl27"]');
    await saved.waitFor();
    assert.equal(await saved.locator('.conference-stage').count(), 2);
    assert.deepEqual(await saved.locator('.item-badges .conference-badge').allTextContents(), ['CCF A', 'Singapore']);
    const imported = await page.evaluate(async () => (await chrome.storage.local.get('deadlines')).deadlines[0]);
    assert.deepEqual([imported.sub, imported.rank.core, imported.rank.thcpl], ['AI', 'A*', 'A'], 'Hidden fields survive import');

    // Start without cached counts. The catalog must work even if bootstrap fails.
    await page.evaluate(() => chrome.storage.local.clear());
    await page.route(bootstrap, route => route.fulfill({ status: 503 }));
    await openSearch();
    await results.first().waitFor();
    assert.deepEqual(await titles(), chronological);
    assert.ok(await page.locator('#import-order').isHidden());
    assert.equal(await results.locator('.import-stars').count(), 0);
    await search.fill('KDD');
    assert.deepEqual(await titles(), ['KDD 2027']);
    await results.locator('.import-add').click();
    await page.locator('#deadline-list [data-conference-id="kdd27"]').waitFor();
    assert.deepEqual(errors, []);
    console.log('Chrome popular imports: matching summaries, shared tag settings, anonymous counts, daily local cache, refresh, delayed ranking, focus and fallback passed');
  } finally { await context.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
