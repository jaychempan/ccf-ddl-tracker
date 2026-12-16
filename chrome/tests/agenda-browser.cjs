// PLAYWRIGHT_MODULE=/path/to/playwright-core node chrome/tests/agenda-browser.cjs
// Exercise the popup and options page in an offline, disposable Chrome profile.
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
    const worker = context.serviceWorkers().find(w => w.url().includes(id)) ||
      await context.waitForEvent('serviceworker');
    const stage = (title, type, datetime) => ({
      title, conferenceTitle: title, conferenceId: title, conferenceDeadlineId: `${title}:0:${type}`, datetime,
    });
    const deadlines = [
      stage('ACL 2027', 'abstract_deadline', '2026-12-16T09:00:00Z'),
      stage('ACL 2027', 'deadline', '2026-12-23T18:00:00Z'), // December 24 in Shanghai
      stage('ICCV 2027', 'deadline', 'TBD'),
      { title: 'Draft', source: 'manual', datetime: '2026-12-15T04:00:00Z' },
      { title: 'Final', source: 'manual', datetime: '2027-01-05T04:00:00Z' },
    ];
    const now = Date.parse('2026-12-16T07:00:00Z');
    await worker.evaluate(async ({ deadlines, now }) => {
      Date.now = () => now;
      globalThis.fetch = async () => { throw new Error('Offline test'); };
      await chrome.storage.local.set({ deadlines, displayTimezone: 'Asia/Shanghai', starSync: { enabled: false } });
    }, { deadlines, now });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.clock.setFixedTime(now);
    const open = async () => {
      await page.goto(`chrome-extension://${id}/popup.html`);
      await page.waitForFunction(() => isPopupReady && !deadlineSyncPromise && !shouldIgnoreStartupInteraction());
    };
    const titles = () => page.locator('#deadline-list .item-title').allTextContents();
    const all = ['ACL 2027', 'Final', 'ICCV 2027', 'Draft'];
    // Both ACL stages belong to one card. Final is outside the seven-day window.
    const assertFilterCounts = async (expected = { all: '4', week: '1', pending: '1', past: '1' }) => {
      const counts = await page.locator('.filters [data-filter] .filter-count:visible').evaluateAll(nodes =>
        Object.fromEntries(nodes.map(node => [node.closest('[data-filter]').dataset.filter, node.innerText.trim()])));
      assert.deepEqual(counts, expected);
    };
    const zoneName = page.locator('#zone-name');
    const timezone = page.locator('#timezone-select');
    const zonePicker = page.locator('#zone-picker');
    const zoneSearch = page.locator('#zone-search');
    const zoneOptions = page.locator('#zone-options [role="option"]:visible');
    const openZones = async () => {
      await page.locator('#zone-shortcut').click();
      await zonePicker.waitFor();
      assert.ok(await page.locator('#zone-search:focus').isVisible());
      assert.ok(await page.locator('#settings-panel').isHidden());
    };
    await open();
    assert.equal(await zoneName.innerText(), '中国 - 上海');
    assert.ok(await page.locator('#agenda').isHidden());
    const logo = page.locator('.header .logo');
    await logo.hover();
    assert.equal(await page.locator('.header p').count(), 0);
    assert.equal(await logo.getAttribute('title'),
      '一键添加和管理你的截止日期，徽标显示最近的剩余天数');
    assert.equal(await page.locator('#list-title').innerText(), '我的截止日期');
    assert.equal(await page.locator('#count').count(), 0);
    await assertFilterCounts();
    for (const [name, expected] of Object.entries({ week: ['ACL 2027'], past: ['Draft'], pending: ['ICCV 2027'], all })) {
      const button = page.locator(`[data-filter="${name}"]`);
      await button.click();
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
      assert.deepEqual(await titles(), expected);
      await assertFilterCounts();
    }

    const next = page.locator('#deadline-list .conference-next').first();
    const nextTime = next.locator('.conference-next-date');
    assert.match(await next.innerText(), /摘要提交/);
    assert.equal(await page.locator('.is-pending .conference-next-date').innerText(), '公布后自动更新');
    await page.locator('#show-agenda').click();
    await page.locator('#agenda-next').click();
    await page.locator('#agenda-today').click();
    assert.ok(await page.locator('#agenda').isVisible());
    assert.equal(await page.locator('#agenda-month').innerText(), '2026年12月');
    await page.locator('#agenda-days button[data-date="2026-12-24"]').click();
    await page.locator('#clear-day').waitFor();
    assert.deepEqual(await titles(), ['ACL 2027']);
    assert.match(await next.innerText(), /论文投稿/);
    assert.equal(await nextTime.innerText(), '2026/12/24 02:00');
    assert.match(await nextTime.getAttribute('title'), /2026\/12\/24 02:00 UTC\+8/);
    const card = page.locator('#deadline-list .conference-group');
    const summary = card.locator('summary');
    const visibleStages = card.locator('.conference-stage:visible');
    await card.click({ position: { x: 8, y: 8 } }); // Blank padding, outside the title and arrow.
    assert.equal(await visibleStages.count(), 2);
    await nextTime.click();
    assert.equal(await visibleStages.count(), 0);
    await summary.click();
    assert.equal(await visibleStages.count(), 2);
    await summary.press('Enter');
    assert.equal(await visibleStages.count(), 0);
    await card.locator('.conference-title').click(); // No external link on this card.
    assert.equal(await visibleStages.count(), 2);
    assert.equal(await page.locator('.stage-date').last().innerText(), '2026/12/24 02:00 UTC+8');
    await openZones();
    assert.ok(await page.locator('#zone-options [role="option"][data-zone="Asia/Shanghai"]').isVisible());
    for (const query of ['UTC+8', 'UTC+08:00', '上海', 'Asia/Shanghai']) {
      await zoneSearch.fill(query);
      assert.ok(await page.locator('#zone-options [data-zone="Asia/Shanghai"]').isVisible(), query);
      assert.equal(await page.locator('#zone-options [data-zone="Asia/Tokyo"]').count(), 0);
    }
    await page.keyboard.press('Escape');
    assert.ok(await zonePicker.isHidden());
    await openZones();
    await page.locator('.header h1').click();
    assert.ok(await zonePicker.isHidden());
    await openZones();
    await zoneSearch.fill('东京');
    assert.equal(await zoneOptions.getAttribute('data-zone'), 'Asia/Tokyo');
    await zoneOptions.click();
    assert.ok(await zonePicker.isHidden());
    assert.ok(await page.locator('#settings-panel').isHidden());
    assert.equal(await zoneName.innerText(), '日本 - 东京');
    assert.ok(await page.locator('#clear-day').isVisible());
    assert.deepEqual(await titles(), ['ACL 2027']);
    assert.match(await next.innerText(), /论文投稿/);
    await page.waitForFunction(() => !deadlineLoadPromise);
    assert.equal(await nextTime.innerText(), '2026/12/24 03:00');
    assert.match(await nextTime.getAttribute('title'), /2026\/12\/24 03:00 UTC\+9/);
    await page.locator('#settings-toggle').click();
    assert.equal(await timezone.inputValue(), 'Asia/Tokyo');
    await timezone.selectOption('Asia/Shanghai');
    assert.equal(await zoneName.innerText(), '中国 - 上海');
    await page.locator('input[name="theme"][value="dark"]').check();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.locator('#lang-toggle').click();
    assert.equal(await zoneName.innerText(), 'Asia/Shanghai');
    await page.locator('#close-settings').click();
    assert.equal(await logo.getAttribute('title'),
      'Add and manage your deadlines in one click, and show the nearest days left');
    assert.deepEqual(await titles(), ['ACL 2027']);
    assert.match(await next.innerText(), /Paper submission/);
    assert.equal(await page.locator('#list-title').innerText(), 'My deadlines');
    await page.locator('#clear-day').click();
    await assertFilterCounts();
    await page.locator('#lang-toggle').click();
    assert.equal(await zoneName.innerText(), '中国 - 上海');
    await assertFilterCounts();
    assert.deepEqual(await titles(), all);
    assert.match(await next.innerText(), /摘要提交/);
    await page.locator('#settings-toggle').click();
    await page.locator('#settings-panel').waitFor();
    await timezone.selectOption('Asia/Tokyo');
    assert.equal(await zoneName.innerText(), '日本 - 东京');
    await timezone.selectOption('Asia/Shanghai');
    assert.equal(await zoneName.innerText(), '中国 - 上海');
    await page.keyboard.press('Escape');
    await page.locator('#settings-panel').waitFor({ state: 'hidden' });
    await page.keyboard.press('/');
    assert.ok(await page.locator('#ccfddl-search:focus').isVisible());
    await page.locator('#ccfddl-dropdown').waitFor();
    await page.keyboard.press('Escape');
    assert.ok(await page.locator('#ccfddl-dropdown').isHidden());

    await page.setViewportSize({ width: 400, height: 498 });
    await page.locator('#show-add-panel').click();
    await page.locator('#date-toggle').click();
    const picker = await page.locator('#date-picker').boundingBox();
    const footer = await page.locator('.footer-tools').boundingBox();
    assert.ok(picker.y + picker.height <= footer.y + 1 && footer.y + footer.height <= 499);
    await page.keyboard.press('Escape');
    assert.ok(await page.locator('#add-panel').isVisible());
    await page.locator('#title').fill('Draft title');
    await openZones();
    const searchTop = (await zoneSearch.boundingBox()).y;
    await zoneSearch.fill('no-such-city');
    assert.ok(await page.locator('#zone-empty').isVisible());
    assert.ok(Math.abs((await zoneSearch.boundingBox()).y - searchTop) < 1);
    await zoneSearch.fill('London');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#title').inputValue(), 'Draft title');
    assert.match(await page.locator('#timezone-note').innerText(), /英国 - 伦敦/);
    await page.keyboard.press('Escape');
    assert.ok(await page.locator('#add-panel').isHidden());

    await page.locator('[data-filter="week"]').click();
    await openZones();
    await zoneSearch.fill('New York');
    assert.equal(await zoneOptions.getAttribute('data-zone'), 'America/New_York');
    await zoneSearch.fill('');
    // A slash in the IANA name must not trigger the conference search shortcut.
    await page.keyboard.type('America/New_York');
    assert.equal(await zoneSearch.inputValue(), 'America/New_York');
    assert.equal(await zoneOptions.getAttribute('data-zone'), 'America/New_York');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    assert.ok(await zonePicker.isHidden());
    assert.equal(await zoneName.innerText(), '美国 - 纽约');
    assert.equal(await page.locator('[data-filter="week"]').getAttribute('aria-pressed'), 'true');
    assert.deepEqual(await titles(), ['ACL 2027']);

    await page.setViewportSize({ width: 1200, height: 800 });
    await open();
    assert.equal(await zoneName.innerText(), '美国 - 纽约');
    const tracker = await page.locator('#tracker').boundingBox();
    const agenda = await page.locator('#agenda').boundingBox();
    assert.ok(tracker && agenda && (tracker.x + tracker.width <= agenda.x || agenda.x + agenda.width <= tracker.x));
    assert.ok(tracker.y < agenda.y + agenda.height && agenda.y < tracker.y + tracker.height);
    // The Dec 23 18:00 UTC submission falls on Dec 24 in Shanghai.
    const eventDay = date => page.locator(`#agenda-days [data-date="${date}"].has-deadlines`);
    assert.ok(await eventDay('2026-12-23').isVisible());
    await openZones();
    await page.locator('[data-zone="Asia/Shanghai"]').click();
    await eventDay('2026-12-24').waitFor();
    assert.ok(await eventDay('2026-12-23').isHidden());
    await page.locator('#agenda-next').click();
    assert.equal(await page.locator('#agenda-month').innerText(), '2027年1月');
    await page.locator('#agenda-today').click();
    assert.equal(await page.locator('#agenda-month').innerText(), '2026年12月');
    assert.deepEqual(await page.evaluate(async () => (await chrome.storage.local.get('deadlines')).deadlines), deadlines);

    // Add a deadline 25 hours away so all four markers appear in December.
    await worker.evaluate(saved => chrome.storage.local.set({
      deadlines: [...saved, { title: 'Review', source: 'manual', datetime: '2026-12-17T08:00:00Z' }],
    }), deadlines);
    await eventDay('2026-12-17').waitFor();
    const markers = {
      '2026-12-15': 'is-past',
      '2026-12-16': 'is-urgent',
      '2026-12-17': 'is-week',
      '2026-12-24': 'is-upcoming',
    };
    const dotColor = (locator, pseudo) => locator.evaluate((node, pseudo) => {
      const style = getComputedStyle(node, pseudo);
      return style.content === 'none' || style.display === 'none' ? null : style.backgroundColor;
    }, pseudo);
    for (const theme of ['dark', 'light']) {
      await page.locator('#settings-toggle').click();
      await page.locator(`input[name="theme"][value="${theme}"]`).check();
      await page.locator('#close-settings').click();
      const colors = new Set();
      for (const [date, status] of Object.entries(markers)) {
        const cell = eventDay(date);
        const classes = (await cell.getAttribute('class')).split(/\s+/);
        assert.deepEqual(classes.filter(name => Object.values(markers).includes(name)), [status], date);
        const color = await dotColor(page.locator(`#agenda .legend span.${status}`), '::before');
        assert.ok(color, `${theme} ${status} legend dot`);
        colors.add(color);
        assert.equal(await dotColor(cell, '::after'), color, `${theme} ${date}`);
        await cell.click();
        assert.equal(await cell.getAttribute('aria-pressed'), 'true');
        assert.equal(await dotColor(cell, '::after'), color, `${theme} ${date} selected`);
        if (status === 'is-upcoming') {
          const accent = await page.locator('#day-filter').evaluate(node => getComputedStyle(node).color);
          assert.equal(color, accent, `${theme} deadlines at least seven days away use the accent color`);
        }
        const countdown = status === 'is-past' ? '.countdown-finished' : '.conference-countdown';
        for (const selector of ['.item-icon', '.item-icon svg', countdown]) {
          const cardColor = await page.locator(`#deadline-list ${selector}`).evaluate(node => getComputedStyle(node).color);
          assert.equal(cardColor, color, `${theme} ${date} ${selector}`);
        }
        const stroke = await page.locator('#deadline-list .item-icon svg').evaluate(node => getComputedStyle(node).stroke);
        assert.equal(stroke, color, `${theme} ${date} icon stroke`);
      }
      assert.equal(colors.size, 4, `${theme} legend colors`);
      await page.locator('#clear-day').click();
    }

    // A long stage must scroll without ever moving the date off the first line.
    await worker.evaluate(deadlines => chrome.storage.local.set({ language: 'en', deadlines }), [
      { ...deadlines[1], deadlineRoundLabel: 'ARR Submission · Main conference' },
      stage('WWW 2027', 'decision_deadline', '2026-12-26T09:00:00Z'),
      deadlines[4],
    ]);
    await page.setViewportSize({ width: 400, height: 580 });
    await page.mouse.move(0, 0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open();
    const waitForMotion = moving => page.waitForFunction(moving => {
      const label = document.querySelector('.conference-next-label');
      return label && label.getAnimations({ subtree: true }).some(a => a.playState === 'running') === moving;
    }, moving);
    await waitForMotion(true);
    const dates = page.locator('#deadline-list .conference-next-date, #deadline-list .item-meta time');
    assert.deepEqual(await dates.allInnerTexts(), ['2026/12/24 02:00', '2026/12/26 17:00', '2027/01/05 12:00']);
    assert.match(await dates.last().getAttribute('title'), /2027\/01\/05 12:00 UTC\+8/);
    const assertDatesAligned = async () => {
      // Compare actual text, even if a date sits inside a wider flex item.
      const times = dates.or(page.locator('#deadline-list .conference-countdown'));
      const edges = await times.evaluateAll(nodes => nodes.map(node => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getBoundingClientRect().right;
      }));
      assert.equal(edges.length, 6, 'Three dates and three countdowns');
      assert.ok(Math.max(...edges) - Math.min(...edges) < 1, 'Conference and manual dates align with countdowns');
      const offsets = await page.locator('#deadline-list .conference-details summary').evaluateAll(buttons =>
        buttons.map(button => {
          const card = button.closest('.item');
          const { top } = card.querySelector('.item-header').getBoundingClientRect();
          const { bottom } = card.querySelector('.conference-next').getBoundingClientRect();
          const rect = button.getBoundingClientRect();
          return (rect.top + rect.bottom - top - bottom) / 2;
        }));
      assert.equal(offsets.length, 2);
      assert.ok(offsets.every(dy => Math.abs(dy) <= 2), 'Expand buttons are centered across both lines');
    };
    await assertDatesAligned();
    assert.equal(await page.locator('.conference-next-label').last().evaluate(label =>
      label.getAnimations({ subtree: true }).length), 0, 'A short stage stays still');
    const positions = await next.evaluate(row => {
      const label = row.querySelector('.conference-next-label');
      const date = row.querySelector('.conference-next-date');
      const [motion] = label.getAnimations({ subtree: true });
      const { delay, duration } = motion.effect.getTiming();
      // Seek through the actual CSS transforms without sleeping through two passes.
      const sample = elapsed => {
        motion.currentTime = delay + elapsed;
        return [motion.effect.target.getBoundingClientRect().x, date.getBoundingClientRect().x];
      };
      return [0, 250, duration / 2, duration, duration + 250, 1.5 * duration, 2 * duration].map(sample);
    });
    const [start, heldStart, middle, end, heldEnd, returning, back] = positions.map(([x]) => x);
    assert.equal(heldStart, start);
    assert.equal(heldEnd, end);
    assert.ok(start > middle && middle > end && end < returning && returning < back);
    assert.ok(Math.abs(back - start) < 1);
    assert.equal(new Set(positions.map(([, x]) => x)).size, 1, 'Only the stage moves');
    await next.locator('.conference-next-label').hover();
    await waitForMotion(false);
    await page.mouse.move(0, 0);
    await waitForMotion(true);
    await page.setViewportSize({ width: 320, height: 500 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await waitForMotion(false);
    await assertDatesAligned();
    assert.ok(await next.evaluate(row => row.clientHeight <= Math.ceil(parseFloat(getComputedStyle(row).lineHeight))
      && row.scrollWidth <= row.clientWidth + 1), 'Even a narrow popup fits the date on one line');
    assert.match(await next.locator('.conference-next-label').getAttribute('title'), /ARR Submission · Main conference/);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await waitForMotion(true);
    await page.setViewportSize({ width: 1200, height: 800 });
    await waitForMotion(false);
    await assertDatesAligned();

    await worker.evaluate(() => chrome.storage.local.set({ deadlines: [] }));
    await page.locator('#empty-action').waitFor();
    await assertFilterCounts({ all: '0', week: '0', pending: '0', past: '0' });
    await page.locator('#empty-action').click();
    await page.locator('#ccfddl-dropdown').waitFor();
    assert.deepEqual(errors, []);
    console.log('Chrome extension: filters, stage selection and scrolling, time zones, settings, wide calendar and empty state passed');
  } finally { await context.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
