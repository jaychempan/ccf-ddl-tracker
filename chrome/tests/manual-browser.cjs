// PLAYWRIGHT_MODULE=/path/to/playwright-core node chrome/tests/manual-browser.cjs
// All storage, downloads and extension activity stay in a temporary offline profile.
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');

(async () => {
  const context = await chromium.launchPersistentContext('', {
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true, locale: 'zh-CN', timezoneId: 'UTC', offline: true, acceptDownloads: true,
    viewport: { width: 400, height: 580 },
    ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--enable-unsafe-extension-debugging', '--host-resolver-rules=MAP * ~NOTFOUND'],
  });
  try {
    const cdp = await context.browser().newBrowserCDPSession();
    const { id } = await cdp.send('Extensions.loadUnpacked', { path: path.resolve(__dirname, '..') });
    const worker = context.serviceWorkers().find(w => w.url().includes(id)) ||
      await context.waitForEvent('serviceworker');
    const now = Date.parse('2026-12-16T07:00:00Z');
    const original = { title: '论文', datetime: '2026-12-20T10:30:23.000Z', source: 'manual', url: 'https://example.org/old' };
    await worker.evaluate(async ({ now, original }) => {
      Date.now = () => now;
      globalThis.fetch = async () => { throw new Error('Offline test'); };
      await chrome.storage.local.set({ deadlines: [original], displayTimezone: 'Asia/Shanghai', starSync: { enabled: false } });
    }, { now, original });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(5000);
    await page.clock.setFixedTime(now);
    const open = async () => {
      await page.goto(`chrome-extension://${id}/popup.html`);
      await page.waitForFunction(() => isPopupReady && !deadlineSyncPromise && !shouldIgnoreStartupInteraction());
    };
    const saved = () => page.evaluate(async () => (await chrome.storage.local.get('deadlines')).deadlines);
    const rows = page.locator('#manual-stages .manual-stage');
    const book = page.locator('#icon-options button[data-icon="book"]');
    const fillStage = async (row, name, date, time) => {
      await row.locator('.manual-stage-name').fill(name);
      await row.locator('.stage-date-input').fill(date);
      await row.locator('.stage-time-input').fill(time);
    };
    const submit = async () => {
      await page.locator('#deadline-form button[type="submit"]').click();
      await page.locator('#add-panel').waitFor({ state: 'hidden' });
    };
    const expand = async (card) => {
      if (!await card.locator('details').evaluate(el => el.open)) await card.locator('summary').click();
    };

    // Create a second, independent card with the same title. Enter its stages out of order.
    await open();
    const addButton = page.locator('#show-add-panel');
    const checkAddButton = async name => {
      assert.equal((await addButton.innerText()).trim(), '');
      assert.equal(await addButton.getAttribute('title'), name);
      assert.ok(await addButton.and(page.getByRole('button', { name, exact: true })).isVisible());
    };
    await checkAddButton('手动添加');
    await addButton.click();
    await page.locator('#title').fill(original.title);
    await book.click();
    await page.locator('#add-stage').click();
    await fillStage(rows.last(), '终稿', '2026/12/25', '18:00');
    await page.locator('#add-stage').click();
    await fillStage(rows.last(), '初稿', '2026/12/15', '16:00');
    await rows.last().locator('.stage-date-input').press('ArrowDown');
    await page.locator('#date-picker [data-date="2026-12-16"]').click();
    await rows.first().locator('.remove-draft-stage').click();
    await page.locator('#card-link').fill('https://example.org/paper');
    await open();
    assert.equal(await rows.count(), 2);
    assert.equal(await book.getAttribute('aria-pressed'), 'true');
    assert.equal(await rows.last().locator('.stage-date-input').inputValue(), '2026/12/16');
    await page.locator('#lang-toggle').click();
    assert.equal(await book.getAttribute('aria-label'), 'Book');
    // Compare every SVG layer, independently of the icon's size and surrounding controls.
    const icons = await page.locator('#icon-options button[data-icon]').evaluateAll(buttons =>
      Object.fromEntries(buttons.map(button => [button.dataset.icon, button.querySelector('svg').innerHTML.trim()])));
    assert.equal(Object.keys(icons).length, 8);
    assert.ok(Object.values(icons).every(Boolean));
    assert.equal(new Set(Object.values(icons)).size, 8);
    await submit();
    await checkAddButton('Add manually');
    const group = page.locator('#deadline-list .manual-group');
    const removeGroup = group.locator('.conference-info .delete-btn');
    const stages = group.locator('.conference-stage');
    const stage = name => stages.filter({ hasText: name });
    const groupId = await group.getAttribute('data-manual-group-id');
    assert.ok(groupId);
    const cardIcon = group.locator('.item-icon svg');
    assert.equal((await cardIcon.innerHTML()).trim(), icons.book);
    assert.equal(await page.locator('[data-filter="all"] .filter-count').innerText(), '2');
    assert.equal(await page.locator('[data-filter="week"] .filter-count').innerText(), '2');
    assert.equal(await group.locator('.conference-next-label').innerText(), '初稿');
    assert.ok(await group.locator('.conference-countdown.is-urgent').isVisible());
    await expand(group);
    // Block navigation after the click has bubbled past the card.
    await page.evaluate(() => document.addEventListener('click', event => event.preventDefault(), { once: true }));
    await group.locator('a.conference-title').click();
    assert.ok(await removeGroup.isVisible(), 'The title link does not collapse the group');
    await cardIcon.click();
    assert.ok(await removeGroup.isHidden(), 'The manual group icon collapses the card');
    await group.locator('.conference-countdown').click();
    assert.ok(await removeGroup.isVisible(), 'The countdown reopens the group');
    assert.equal(await removeGroup.innerText(), 'Remove');
    assert.deepEqual(await stages.locator('.stage-label').allTextContents(), ['初稿', '终稿']);
    assert.deepEqual(await stages.locator('.stage-heading').allTextContents(), ['初稿', '终稿']);

    // A second stage at the same instant must remain independently exportable and removable.
    await group.locator('.append-stage').click();
    await page.locator('#lang-toggle').click();
    assert.ok(await page.locator('#title').evaluate(el => el.readOnly));
    await fillStage(rows.first(), '勘误', '2026/12/25', '18:00');
    await submit();
    await expand(group);
    assert.equal(await removeGroup.innerText(), '移除');
    const members = (await saved()).filter(item => item.manualGroupId === groupId);
    assert.equal(members.length, 3);
    assert.equal(new Set(members.map(item => item.manualStageId)).size, 3);
    assert.ok(members.every(item => item.source === 'manual' && !item.conferenceId && item.manualIcon === 'book'
      && item.url === 'https://example.org/paper'));
    assert.equal(members.find(item => item.manualStageName === '初稿').datetime, '2026-12-16T08:00:00.000Z');

    await page.evaluate(() => { chrome.tabs.create = ({ url }) => { window.calendarUrl = url; }; });
    await stage('初稿').locator('.stage-calendar').click();
    assert.ok(await removeGroup.isVisible(), 'Opening a calendar menu keeps the group expanded');
    await page.locator('[data-context-action="google"]').click();
    const calendar = new URL(await page.evaluate(() => window.calendarUrl));
    assert.equal(calendar.hostname, 'calendar.google.com');
    assert.match(calendar.searchParams.get('text'), /论文.*初稿/);
    assert.match(calendar.searchParams.get('dates'), /^20261216T160000\//);
    assert.equal(calendar.searchParams.get('stz'), 'Asia/Shanghai');
    const exportUid = async (name, action) => {
      await stage(name).locator('.stage-calendar').click();
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.locator(`[data-context-action="${action}"]`).click(),
      ]);
      const ics = await readFile(await download.path(), 'utf8');
      assert.match(ics, new RegExp(`SUMMARY:论文.*${name}`));
      assert.match(ics, /DTSTART:20261225T100000Z/);
      return ics.match(/^UID:(.+)$/m)[1];
    };
    assert.notEqual(await exportUid('终稿', 'apple'), await exportUid('勘误', 'ics'));
    await stage('勘误').locator('.stage-remove').click();
    await stage('勘误').waitFor({ state: 'detached' });
    assert.deepEqual(await stages.locator('.stage-label').allTextContents(), ['初稿', '终稿']);
    await removeGroup.click();
    await group.waitFor({ state: 'detached' });
    assert.deepEqual(await saved(), [original]);

    // Upgrading an old single must preserve its seconds and link, plus any separate draft.
    await page.locator('#show-add-panel').click();
    await page.locator('#title').fill('Review');
    await page.locator('#back-add').click();
    await page.locator('#deadline-list .item .append-stage').click();
    await page.locator('#icon-options button[data-icon="study"]').click();
    await page.locator('#original-stage-name').fill('提纲');
    await fillStage(rows.first(), '初稿', '2026/12/23', '11:00');
    await open();
    await submit();
    await open();
    const converted = await saved();
    assert.equal(converted.length, 2);
    assert.equal(converted.find(item => item.manualStageName === '提纲').datetime, original.datetime);
    assert.ok(converted.every(item => item.manualIcon === 'study' && item.manualGroupId && item.manualGroupId === converted[0].manualGroupId
      && item.url === original.url));
    assert.equal(await page.locator('#deadline-list > .item').count(), 1);
    assert.equal((await cardIcon.innerHTML()).trim(), icons.study);
    assert.equal(await group.locator('.conference-next-label').innerText(), '提纲');
    await page.locator('#show-add-panel').click();
    assert.equal(await page.locator('#title').inputValue(), 'Review');
    await page.locator('#back-add').click();

    // A reminder changes the color, including for the implicit bookmark,
    // without replacing a manual choice with a conference alarm clock.
    const urgent = Object.keys(icons).map((title, i) => ({
      title, source: 'manual', datetime: new Date(now + (i + 1) * 60000).toISOString(),
      ...(title === 'manual' ? {} : { manualIcon: title }),
    }));
    await worker.evaluate(deadlines => chrome.storage.local.set({
      deadlines, conferenceNewsCache: { items: [{ zh: '会议动态', en: 'News' }], updatedAt: Date.now() },
    }), urgent);
    await open();
    await page.locator('#news-ticker').waitFor();
    const displayed = await page.locator('#deadline-list .item.is-urgent').evaluateAll(cards =>
      Object.fromEntries(cards.map(card => [card.querySelector('.item-title').textContent,
        card.querySelector('.item-icon svg').innerHTML.trim()])));
    assert.deepEqual(displayed, icons);
    const visibleRows = await page.locator('#deadline-list').evaluate(list => {
      const bounds = list.getBoundingClientRect();
      return [...list.children].filter(card => {
        const rect = card.getBoundingClientRect();
        return rect.height > 0 && rect.top >= bounds.top && rect.bottom <= bounds.bottom;
      }).length;
    });
    assert.ok(visibleRows >= 5, 'Manual action buttons leave room for five complete cards');
    assert.deepEqual(errors, []);
    console.log('Chrome extension: manual groups, drafts, stage calendars, removal and single conversion passed');
  } finally { await context.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
