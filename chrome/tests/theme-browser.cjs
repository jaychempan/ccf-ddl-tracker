// PLAYWRIGHT_MODULE=/path/to/playwright-core node chrome/tests/theme-browser.cjs
// Exercise native color controls and the toolbar in an isolated offline profile.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');

(async () => {
  const context = await chromium.launchPersistentContext('', {
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true, locale: 'zh-CN', offline: true, colorScheme: 'light',
    viewport: { width: 400, height: 580 }, ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--enable-unsafe-extension-debugging', '--host-resolver-rules=MAP * ~NOTFOUND'],
  });
  try {
    const cdp = await context.browser().newBrowserCDPSession();
    const { id } = await cdp.send('Extensions.loadUnpacked', { path: path.resolve(__dirname, '..') });
    const worker = context.serviceWorkers().find(w => w.url().includes(id)) ||
      await context.waitForEvent('serviceworker');
    const setDeadline = hours => worker.evaluate(hours => chrome.storage.local.set({
      conferenceNewsEnabled: false,
      deadlines: [{ title: 'Draft', source: 'manual', datetime: new Date(Date.now() + hours * 3600000).toISOString() }],
    }), hours);
    await setDeadline(200);
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const open = async () => {
      await page.goto(`chrome-extension://${id}/popup.html`);
      await page.waitForFunction(() => isPopupReady && !shouldIgnoreStartupInteraction());
    };
    const controls = page.locator('#settings-panel input[type="radio"][name="accent"]');
    const choose = value => page.locator(`input[name="accent"][value="${value}"]`).check();
    const selected = () => page.locator('input[name="accent"]:checked').inputValue();
    const accent = () => page.locator('#filters [aria-pressed="true"]').evaluate(el => getComputedStyle(el).color);
    const checkDeadline = async (status, expected, badge = expected) => {
      const card = page.locator(`#deadline-list .item.is-${status}`);
      await card.waitFor({ state: 'attached' });
      const colors = await card.locator('.item-icon, .conference-countdown')
        .evaluateAll(nodes => nodes.map(node => getComputedStyle(node).color));
      assert.deepEqual(colors, [expected, expected]);
      await page.waitForFunction(async rgb => {
        const [r, g, b] = await chrome.action.getBadgeBackgroundColor({});
        return `rgb(${r}, ${g}, ${b})` === rgb;
      }, badge);
    };

    await open();
    await page.locator('#settings-toggle').click();
    assert.equal(await selected(), 'blue');
    const values = await controls.evaluateAll(nodes => nodes.map(el => el.value));
    assert.deepEqual([...values].sort(), ['berry', 'blue', 'graphite', 'ocean', 'teal', 'violet']);
    const colors = new Set();
    for (const value of values) {
      await choose(value);
      assert.equal(await page.locator('html').getAttribute('data-accent'), value);
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'system');
      const color = await accent();
      const swatch = await page.locator('input[name="accent"]:checked')
        .evaluate(el => getComputedStyle(el, '::before').backgroundColor);
      assert.equal(swatch, color);
      colors.add(color);
      await checkDeadline('upcoming', color);
    }
    assert.equal(colors.size, values.length);

    const labels = () => controls.evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label')));
    const chinese = await labels();
    await page.locator('#lang-toggle').click();
    assert.ok((await labels()).every((name, i) => name && name !== chinese[i]));
    for (const width of [320, 400, 1050]) {
      await page.setViewportSize({ width, height: 580 });
      assert.ok(await controls.evaluateAll(nodes => nodes.every(node => {
        const rect = node.getBoundingClientRect();
        const panel = node.closest('#settings-panel').getBoundingClientRect();
        return rect.width > 0 && rect.left >= panel.left && rect.right <= panel.right;
      })), `Choices fit at ${width}px`);
    }
    await controls.first().press('ArrowRight');
    assert.equal(await selected(), values[1]);
    await choose('violet');
    const light = await accent();
    await page.emulateMedia({ colorScheme: 'dark' });
    const dark = await accent();
    assert.notEqual(dark, light);
    await checkDeadline('upcoming', dark, light); // The badge always uses white digits.
    await page.locator('input[name="theme"][value="light"]').check();
    assert.equal(await accent(), light);
    await open();
    assert.equal(await selected(), 'violet');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    assert.equal(await page.evaluate(async () => (await chrome.storage.local.get('accent')).accent), 'violet');
    await checkDeadline('upcoming', light);

    await setDeadline(48);
    await checkDeadline('week', 'rgb(144, 107, 0)');
    await setDeadline(4);
    await checkDeadline('urgent', 'rgb(180, 35, 24)');
    assert.deepEqual(errors, []);
    console.log('Chrome themes: six colors, keyboard, sizing, appearance, persistence, deadlines and toolbar passed');
  } finally { await context.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
