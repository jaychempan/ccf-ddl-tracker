// PLAYWRIGHT_MODULE=/path/to/playwright-core node chrome/tests/news-browser.cjs
// Serve the remote feed from a fixture in a disposable offline profile.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');

(async () => {
  const context = await chromium.launchPersistentContext('', {
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true, locale: 'zh-CN', timezoneId: 'UTC', offline: true,
    viewport: { width: 400, height: 580 },
    ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--enable-unsafe-extension-debugging', '--host-resolver-rules=MAP * ~NOTFOUND'],
  });
  try {
    const cdp = await context.browser().newBrowserCDPSession();
    const { id } = await cdp.send('Extensions.loadUnpacked', { path: path.resolve(__dirname, '..') });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const news = [
      { zh: '过期公告', expires: '2026-12-15' },
      { zh: 'ACL 开放投稿', en: 'ACL submissions open', url: 'https://example.org/acl',
        starts: '2026-12-16', expires: '2026-12-16' },
      { zh: 'ICML 公布日程', expires: '2026-12-16' },
      { zh: '未来公告', starts: '2026-12-18' },
    ];
    const feed = 'https://raw.githubusercontent.com/jaychempan/ccf-ddl-tracker/main/chrome/news.json';
    const api = 'https://api.github.com/repos/jaychempan/ccf-ddl-tracker/contents/chrome/news.json?ref=main';
    let requests = 0;
    let apiRequests = 0;
    let available = true;
    await page.route(feed, route => {
      requests++;
      return available ? route.fulfill({ json: news, headers: { 'access-control-allow-origin': '*' } })
        : route.abort('internetdisconnected');
    });
    await page.route(api, route => {
      apiRequests++;
      return route.fulfill({ json: [{ zh: '备用通道公告' }], headers: { 'access-control-allow-origin': '*' } });
    });
    const open = () => page.goto(`chrome-extension://${id}/popup.html`, { waitUntil: 'networkidle' });
    const ticker = page.locator('#news-ticker');
    const headline = page.locator('a#news-headline');
    const firstStory = headline.filter({ hasText: news[1].zh });
    const enabled = page.locator('#news-enabled');
    const next = page.locator('#news-next');
    const language = page.locator('#lang-toggle');
    // Both ends of a single-day announcement are inclusive in Beijing.
    await page.clock.install({ time: Date.parse('2026-12-16T09:00:00Z') });
    await open();
    await firstStory.waitFor(); // The bundled feed may appear before the remote one.
    assert.equal(await headline.getAttribute('href'), news[1].url);
    await language.click();
    assert.equal(await headline.innerText(), news[1].en);
    await language.click();
    await headline.hover();
    await page.clock.fastForward(6500);
    assert.equal(await headline.innerText(), news[1].zh, 'Hover pauses rotation');
    await page.mouse.move(1, 1);
    await page.clock.fastForward(6500);
    assert.equal(await headline.innerText(), news[2].zh);
    assert.equal(await headline.getAttribute('href'), null);
    await next.click();
    assert.equal(await headline.innerText(), news[1].zh);
    const speaker = page.locator('#news-speaker');
    await speaker.click();
    await page.mouse.move(1, 1);
    await page.clock.fastForward(6500);
    assert.equal(await headline.innerText(), news[1].zh, 'Pause survives leaving the ticker');
    await speaker.click();
    await page.mouse.move(1, 1);
    await page.clock.fastForward(6500);
    assert.equal(await headline.innerText(), news[2].zh, 'Resume after clicking the speaker again');

    await page.locator('#settings-toggle').click();
    assert.ok(await enabled.isChecked());
    await enabled.uncheck();
    await page.locator('#close-settings').click();
    await ticker.waitFor({ state: 'hidden' });
    const before = requests;
    // Rule out a fresh cache as the reason no request is sent when disabled.
    await page.evaluate(() => chrome.storage.local.remove('conferenceNewsCache'));
    await open();
    assert.equal(requests, before);
    assert.ok(await ticker.isHidden());
    await page.locator('#settings-toggle').click();
    assert.equal(await enabled.isChecked(), false);
    await enabled.check();
    await page.locator('#close-settings').click();
    await firstStory.waitFor();
    assert.ok(await page.evaluate(async () => (await chrome.storage.local.get('conferenceNewsEnabled')).conferenceNewsEnabled));

    // A valid cache lasts six hours across popups. A failed request keeps the
    // last feed and starts a separate 30-minute wait, also across popups.
    available = false;
    const refreshed = requests;
    const cache = () => page.evaluate(() => chrome.storage.local.get(['conferenceNewsCache', 'conferenceNewsRetryAt']));
    const previous = (await cache()).conferenceNewsCache;
    const due = previous.updatedAt + 6 * 3600000;
    const retry = due + 30 * 60000;
    await page.clock.setFixedTime(due - 5000);
    await open();
    assert.equal(requests, refreshed);
    await page.clock.setFixedTime(due);
    await open();
    assert.equal(requests, refreshed + 1);
    assert.deepEqual(await cache(), { conferenceNewsCache: previous, conferenceNewsRetryAt: retry });
    await page.clock.setFixedTime(retry - 5000);
    await open();
    assert.equal(requests, refreshed + 1);
    await page.clock.setFixedTime(retry);
    await open();
    assert.equal(requests, refreshed + 2);

    // Reopen without a feed. The cached headlines should still fit in a short popup.
    await page.clock.setFixedTime(Date.parse('2026-12-16T15:59:00Z'));
    await page.setViewportSize({ width: 400, height: 380 });
    await open();
    await ticker.waitFor();
    assert.ok([news[1].zh, news[2].zh].includes(await headline.innerText()));
    const footer = await page.locator('.footer-tools').boundingBox();
    const strip = await ticker.boundingBox();
    assert.ok(footer && footer.height > 0 && footer.y + footer.height <= 380);
    assert.ok(strip && strip.y + strip.height <= footer.y && strip.x + strip.width <= 400);

    // Two minutes later it is December 17 in Beijing but still December 16 in UTC.
    await page.clock.setFixedTime(Date.parse('2026-12-16T16:01:00Z'));
    await open();
    assert.ok(await ticker.isHidden(), 'Cached stories must expire at Beijing midnight');

    // Manual refresh bypasses backoff. An empty publication must win over the
    // local fallback, including on restart.
    available = true;
    news.length = 0;
    const priorAttempts = requests;
    await page.evaluate(() => chrome.storage.onChanged.addListener(changes => {
      if (changes.conferenceNewsCache?.newValue?.items.length === 0) window.newsCleared = true;
    }));
    await page.locator('#refresh-deadlines').click();
    await page.waitForFunction(() => window.newsCleared);
    assert.equal(requests, priorAttempts + 1);
    assert.equal((await cache()).conferenceNewsRetryAt, 0);
    await open();
    assert.ok(await ticker.isHidden());
    assert.equal(requests, priorAttempts + 1);

    // A first-ever failure still allows the bundled fallback on every reopen.
    available = false;
    await page.evaluate(() => chrome.storage.local.remove('conferenceNewsCache'));
    await open();
    const fallback = await page.evaluate(async () => {
      const feed = await (await fetch(chrome.runtime.getURL('news.json'))).json();
      return activeConferenceNews(parseConferenceNews(feed), Date.now())[0]?.zh;
    });
    await open();
    assert.equal(requests, priorAttempts + 2, 'No second remote request during backoff');
    if (fallback) assert.equal(await headline.innerText(), fallback);
    else assert.ok(await ticker.isHidden());
    assert.equal(apiRequests, 0, 'Automatic refresh and successful manual refresh use only the primary feed');
    await page.locator('#refresh-deadlines').click();
    await headline.filter({ hasText: '备用通道公告' }).waitFor();
    assert.equal(apiRequests, 1);
    assert.equal((await cache()).conferenceNewsRetryAt, 0);
    await open();
    assert.equal(await headline.innerText(), '备用通道公告');
    assert.equal(apiRequests, 1);
    assert.deepEqual(errors, []);
    console.log('Chrome news: rotation, settings, 6-hour cache, 30-minute retry, manual refresh, layout and expiry passed');
  } finally { await context.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
