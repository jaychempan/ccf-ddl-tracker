// PLAYWRIGHT_MODULE=/path/to/playwright-core node chrome/tests/refresh-browser.cjs
// Each source is served locally in a disposable offline Chrome profile.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');

const catalogUrl = 'https://ccfddl.com/conference/allconf.yml';
const countsUrl = 'https://ccfddl.com/api/bootstrap';
const newsUrl = 'https://raw.githubusercontent.com/jaychempan/ccf-ddl-tracker/main/chrome/news.json';
const catalog = day => ['ACL', 'KDD'].map(name => `- title: ${name}
  confs:
  - year: 2099
    id: ${name.toLowerCase()}99
    timeline:
    - deadline: '2099-01-${name === 'ACL' ? '02' : day} 12:00:00'
    timezone: UTC`).join('\n');

(async () => {
  const context = await chromium.launchPersistentContext('', {
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true, locale: 'zh-CN', offline: true, viewport: { width: 400, height: 580 },
    ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--enable-unsafe-extension-debugging', '--host-resolver-rules=MAP * ~NOTFOUND'],
  });
  try {
    const cdp = await context.browser().newBrowserCDPSession();
    const { id } = await cdp.send('Extensions.loadUnpacked', { path: path.resolve(__dirname, '..') });
    const worker = context.serviceWorkers().find(w => w.url().includes(id)) ||
      await context.waitForEvent('serviceworker');
    const manual = { source: 'manual', title: 'Draft', datetime: '2099-01-03T12:00:00Z' };
    await worker.evaluate(async ({ manual, old, fresh, catalogUrl }) => {
      globalThis.catalogCalls = 0;
      globalThis.catalogText = fresh;
      globalThis.fetch = async (url, options) => {
        if (url !== catalogUrl || options.credentials !== 'omit') throw new Error('Unexpected worker request');
        globalThis.catalogCalls++;
        return new Response(globalThis.catalogText);
      };
      const startedAt = Date.now() - 60000;
      await chrome.storage.local.set({
        deadlines: [manual], lastDeadlineCheckAt: startedAt, starSync: { enabled: false },
        ccfddlSearchCatalog: { startedAt, value: CcfddlConferenceParser.parseAllConfYaml(old) },
        ccfddlPublicCounts: { startedAt, value: { acl99: 21, kdd99: 1 } },
        conferenceNewsCache: { updatedAt: startedAt, items: [{ zh: '旧公告' }] },
      });
    }, { manual, old: catalog('05'), fresh: catalog('07'), catalogUrl });

    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const calls = { search: 0, counts: 0, news: 0 };
    const requests = async () => ({ ...calls, home: await worker.evaluate(() => globalThis.catalogCalls) });
    let stars = 45;
    let failing = '';
    let release;
    const held = new Promise(resolve => { release = resolve; });
    await page.route(catalogUrl, route => {
      calls.search++;
      return route.fulfill({ body: catalog('09') });
    });
    await page.route(countsUrl, async route => {
      calls.counts++;
      await held;
      return failing === 'counts' ? route.fulfill({ status: 503 }) : route.fulfill({ json: { counts: { acl99: 21, kdd99: stars } } });
    });
    await page.route(newsUrl, route => {
      calls.news++;
      return failing === 'news' ? route.abort('internetdisconnected') : route.fulfill({
        json: [{ zh: '公告 ' + calls.news }], headers: { 'access-control-allow-origin': '*' },
      });
    });
    const open = async () => {
      await page.goto(`chrome-extension://${id}/popup.html`);
      await page.waitForFunction(() => isPopupReady && !deadlineSyncPromise && !shouldIgnoreStartupInteraction());
    };
    const home = page.locator('#refresh-deadlines');
    const success = page.locator('#refresh-deadlines.is-success');
    const feedback = page.locator('#refresh-feedback').filter({ hasText: /部分|失败|未能/ });
    const search = page.locator('#ccfddl-search');
    const headline = page.locator('#news-headline');
    const snapshot = () => page.evaluate(() => chrome.storage.local.get(['ccfddlPublicCounts', 'conferenceNewsCache', 'deadlines']));
    const checkResults = async (first, day, count) => {
      const rows = page.locator('#ccfddl-list .import-item');
      const kdd = rows.filter({ hasText: 'KDD 2099' });
      await kdd.locator('.import-meta').filter({ hasText: '2099/01/' + day }).waitFor();
      assert.equal(await kdd.locator('.import-stars').innerText(), String(count));
      assert.equal(await rows.first().locator('.import-title').innerText(), first + ' 2099');
    };

    // All caches are warm, there is no imported deadline, and search has never opened.
    await open();
    assert.equal(await headline.innerText(), '旧公告');
    assert.deepEqual(await requests(), { home: 0, search: 0, counts: 0, news: 0 });
    await Promise.all([page.waitForRequest(countsUrl), home.click()]);
    await page.waitForTimeout(800); // Past the old fixed 700 ms animation, with one real request pending.
    assert.equal(await home.getAttribute('aria-busy'), 'true');
    assert.ok(await home.evaluate(button => button.classList.contains('is-syncing')));
    assert.ok(await home.isDisabled());
    await home.evaluate(button => button.click());
    release();
    await success.waitFor();
    assert.ok(await home.isEnabled());
    assert.equal(await home.getAttribute('aria-busy'), 'false');
    assert.equal(await headline.innerText(), '公告 1');
    await search.click();
    await checkResults('KDD', '07', 45);
    assert.deepEqual(await requests(), { home: 1, search: 0, counts: 1, news: 1 });
    await success.waitFor({ state: 'hidden' });

    // Search refresh changes the public results only.
    stars = 3;
    await page.locator('#refresh-import').click();
    await page.locator('#refresh-import.is-success').waitFor();
    await checkResults('ACL', '09', 3);
    await page.locator('#refresh-import:enabled').waitFor();
    assert.deepEqual(await requests(), { home: 1, search: 1, counts: 2, news: 1 });
    await search.press('Escape');
    const previous = await snapshot();
    assert.deepEqual(previous.deadlines, [manual]);

    // Failed counts keep their value and timestamp. Successful sources still update.
    await worker.evaluate(text => { globalThis.catalogText = text; }, catalog('11'));
    failing = 'counts';
    await home.click();
    await feedback.waitFor();
    assert.ok(await home.isEnabled());
    assert.ok(await success.isHidden());
    const partial = await snapshot();
    assert.deepEqual(partial.ccfddlPublicCounts, previous.ccfddlPublicCounts);
    assert.equal(await headline.innerText(), '公告 2');
    await search.click();
    await checkResults('ACL', '11', 3);
    assert.deepEqual(await requests(), { home: 2, search: 1, counts: 3, news: 2 });
    await search.press('Escape');

    // A news outage alone must also count as a partial failure.
    failing = 'news';
    stars = 62;
    await home.click();
    await page.locator('#refresh-deadlines:enabled').waitFor();
    await feedback.waitFor();
    assert.ok(await success.isHidden());
    assert.deepEqual((await snapshot()).conferenceNewsCache, partial.conferenceNewsCache);
    assert.equal(await headline.innerText(), '公告 2');
    await search.click();
    await checkResults('KDD', '11', 62);
    assert.deepEqual(await requests(), { home: 3, search: 1, counts: 4, news: 3 });
    await search.press('Escape');

    // Immediate retry bypasses news backoff and the day-long search cache.
    failing = '';
    await home.click();
    await success.waitFor();
    assert.ok(await feedback.isHidden());
    assert.equal(await headline.innerText(), '公告 4');
    assert.deepEqual((await snapshot()).deadlines, [manual]);
    assert.deepEqual(await requests(), { home: 4, search: 1, counts: 5, news: 4 });

    // An empty list still refreshes both public sources. Disabled news stays off.
    await worker.evaluate(() => chrome.storage.local.set({ deadlines: [], conferenceNewsEnabled: false }));
    await open();
    await home.click();
    await success.waitFor();
    assert.deepEqual(await requests(), { home: 5, search: 1, counts: 6, news: 4 });
    assert.deepEqual((await snapshot()).deadlines, []);

    // In a fresh popup there are no in-memory results. A failed first refresh
    // must recover both stored snapshots without extending their lifetimes.
    const publicCache = () => worker.evaluate(() => chrome.storage.local.get([
      'ccfddlPublicCounts', 'ccfddlOfficialCatalog', 'ccfddlSearchCatalog',
    ]));
    const cached = await publicCache();
    failing = 'counts';
    await worker.evaluate(() => { globalThis.catalogText = 'Invalid catalog'; });
    await open();
    await home.click();
    await feedback.waitFor();
    await search.click();
    await checkResults('KDD', '11', 62);
    assert.deepEqual(await publicCache(), cached);
    assert.deepEqual(await requests(), { home: 6, search: 1, counts: 7, news: 4 });
    assert.deepEqual(errors, []);
    console.log('Chrome refresh: shared catalog, public rankings, pending work, partial failure, retry and disabled news passed');
  } finally { await context.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
