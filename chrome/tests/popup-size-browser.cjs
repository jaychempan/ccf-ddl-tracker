// PLAYWRIGHT_MODULE=/path/to/playwright-core node chrome/tests/popup-size-browser.cjs
// Measure Chrome's actual toolbar popup, not popup.html in a resized tab.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');

(async () => {
  const context = await chromium.launchPersistentContext('', {
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true, offline: true, viewport: null, locale: 'zh-CN', timezoneId: 'Asia/Shanghai',
    ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--enable-unsafe-extension-debugging', '--host-resolver-rules=MAP * ~NOTFOUND',
      '--disable-background-networking', '--screen-info={1366x768}', '--window-size=1050,400'],
  });
  try {
    const cdp = await context.browser().newBrowserCDPSession();
    const { id } = await cdp.send('Extensions.loadUnpacked', { path: path.resolve(__dirname, '..') });
    const worker = context.serviceWorkers().find(w => w.url().includes(id)) ||
      await context.waitForEvent('serviceworker');
    await worker.evaluate(async () => {
      const deadlines = ['ACL', 'ICML', 'SIGMOD', 'ICCV', 'CVPR', 'AAAI', 'IJCAI', 'KDD'].map((title, i) => ({
        title, conferenceId: title, conferenceDeadlineId: `${title}:0:deadline`,
        datetime: new Date(Date.now() + (i + 1) * 86400000).toISOString(),
      }));
      // Keep the news row present even after bundled announcements expire.
      await chrome.storage.local.set({ deadlines, language: 'zh',
        conferenceNewsCache: { items: [{ zh: '会议动态' }], updatedAt: Date.now() } });
    });

    // A bundled resource provides a same-origin view without loading another popup.
    const helper = context.pages()[0];
    helper.setDefaultTimeout(5000);
    await helper.goto(`chrome-extension://${id}/icons/ccfddl-logo.svg`);
    const { targetInfos } = await cdp.send('Target.getTargets');
    const { targetId } = targetInfos.find(target => target.url === helper.url());
    const { windowId } = await cdp.send('Browser.getWindowForTarget', { targetId });
    const measurements = [];
    const waitForPopup = () => helper.waitForFunction(() => {
      const [popup] = chrome.extension.getViews({ type: 'popup' });
      return popup?.document.querySelectorAll('#deadline-list .conference-group').length === 8 &&
        !popup.shouldIgnoreStartupInteraction();
    });
    for (const top of [0, 308, 0]) {
      await cdp.send('Browser.setWindowBounds', { windowId, bounds: { left: 0, top, width: 1050, height: 400 } });
      await helper.waitForFunction(y => window.screenY === y, top);
      await worker.evaluate(() => chrome.action.openPopup());
      // Chrome can still be sizing the native window when the cards first render.
      await waitForPopup();
      if (measurements.length === 0) {
        // On reload Chrome can start with a much smaller viewport. A 100vh
        // cap alone would keep even an unconstrained popup at that size.
        await helper.evaluate(() => {
          const [popup] = chrome.extension.getViews({ type: 'popup' });
          popup.document.documentElement.dataset.beforeReload = 'true';
          popup.location.reload();
        });
        await helper.waitForFunction(() => {
          const [popup] = chrome.extension.getViews({ type: 'popup' });
          return popup?.document.documentElement && !popup.document.documentElement.dataset.beforeReload;
        });
        await waitForPopup();
      }
      const size = await helper.evaluate(() => {
        const [popup] = chrome.extension.getViews({ type: 'popup' });
        const { document, innerWidth: width, innerHeight: height } = popup;
        const list = document.querySelector('#deadline-list');
        const bounds = list.getBoundingClientRect();
        const footerElement = document.querySelector('.footer-tools');
        const footer = footerElement.getBoundingClientRect();
        const footerStyle = popup.getComputedStyle(footerElement);
        const filters = document.querySelector('#filters');
        const filterStyle = popup.getComputedStyle(filters);
        const complete = [...list.children].filter(card => {
          const box = card.getBoundingClientRect();
          return !card.querySelector('details[open]') && box.height > 0 &&
            box.top >= bounds.top && box.bottom <= bounds.bottom;
        }).length;
        const [first, second] = list.children;
        const style = popup.getComputedStyle(second);
        const transparent = 'rgba(0, 0, 0, 0)';
        const cardFill = style.backgroundColor;
        const gap = second.getBoundingClientRect().top - first.getBoundingClientRect().bottom;
        const details = second.querySelector('details');
        details.open = true;
        const expandedFill = popup.getComputedStyle(details).backgroundColor;
        details.open = false;
        list.scrollTop = list.scrollHeight;
        return { width, height, complete, lang: document.documentElement.lang,
          withNews: document.querySelector('#news-ticker').offsetHeight > 0,
          cardSurface: cardFill !== transparent && cardFill !== popup.getComputedStyle(document.body).backgroundColor &&
            parseFloat(style.borderTopLeftRadius) > 0 && style.boxShadow === 'none',
          separatedBySpace: gap > 0 && style.borderTopWidth === '0px' && style.borderBottomWidth === '0px',
          sharedSurface: expandedFill === transparent || expandedFill === cardFill,
          filterDivider: filterStyle.borderBottomWidth === '1px' &&
            filterStyle.borderBottomColor === footerStyle.borderTopColor &&
            filters.getBoundingClientRect().bottom < bounds.top,
          footerDivider: footerStyle.borderTopWidth === '1px' && footerStyle.borderTopStyle === 'solid',
          footerFits: footer.height > 0 && footer.top >= bounds.bottom && footer.bottom <= height &&
            footer.left >= 0 && footer.right <= width,
          listScrolls: list.scrollTop > 0 && /auto|scroll/.test(popup.getComputedStyle(list).overflowY) &&
            document.scrollingElement.scrollHeight <= height };
      });
      measurements.push({ top, height: size.height, complete: size.complete });
      assert.equal(size.width, 400);
      if (top === 0) assert.equal(size.height, 580);
      else assert.ok(size.height >= 350 && size.height <= 420, `Expected a short popup, got ${size.height}px`);
      assert.match(size.lang, /^zh/);
      assert.ok(size.footerFits, 'Footer fits below the deadline list');
      assert.ok(size.footerDivider, 'The populated home list has a divider above the footer');
      assert.ok(size.filterDivider, 'The filter divider matches the footer and leaves space above the cards');
      assert.ok(size.listScrolls, 'Only the deadline list scrolls');
      assert.ok(size.withNews, 'Card capacity is measured with the news row visible');
      assert.ok(size.complete >= (top === 0 ? 5 : 3), `Only ${size.complete} complete cards at ${size.height}px`);
      assert.ok(size.cardSurface, 'Cards have a rounded, distinct background without shadows');
      assert.ok(size.separatedBySpace, 'Whitespace separates cards without horizontal rules');
      assert.ok(size.sharedSurface, 'Expanded stages share the parent card background');
      await helper.evaluate(() => chrome.extension.getViews({ type: 'popup' })[0].close());
      await helper.waitForFunction(() => !chrome.extension.getViews({ type: 'popup' }).length);
    }
    console.log('Chrome toolbar popup', measurements);
  } finally { await context.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
