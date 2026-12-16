// Run with Playwright Core installed: node scripts/capture-release.cjs
// CHROME_PATH and PLAYWRIGHT_MODULE may point to an existing Chrome and Playwright installation.
// Only an isolated profile is used. The temporary profile, dates, and example projects are not user data.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');

const root = path.resolve(__dirname, '..');
const extension = path.join(root, 'chrome');
const output = path.join(root, 'website/media/v3');
const store = path.join(root, 'dist/ccf-ddl-tracker-v3.0-media');
const now = Date.parse('2027-01-15T07:14:00Z');
const popup = { width: 400, height: 580 };
const wide = { width: 1200, height: 900 };
const languages = ['zh', 'en'];
const news = [
  { zh: '投稿前，请核对会议官网标注的截止时区', en: 'Check the conference time zone before submitting' },
  { zh: '投稿提醒请以各会议官网的最新通知为准', en: 'Check the conference website for updates' },
];
// Public dates and sample star counts captured in December 2026. Never query a live account.
const catalog = [
  ['ACL', 817, { decision_deadline: '2027-05-07' }],
  ['ICML', 712, { abstract_deadline: '2027-01-14', deadline: '2027-01-22', decision_deadline: '2027-05-03' }],
  ['CVPR', 624, { rebuttal_deadline: '2027-02-01', decision_deadline: '2027-02-25' }],
  ['ICCV', 477, { deadline: 'TBD' }],
];
const confId = name => name.toLowerCase() + '27';
const counts = Object.fromEntries(catalog.map(([name, stars]) => [confId(name), stars]));
const yaml = catalog.map(([name, , stages]) => {
  const timeline = Object.entries(stages).map(([key, day]) =>
    key + ': ' + (day === 'TBD' ? day : `'${day} 23:59:59'`)).join('\n      ');
  return `- title: ${name}
  sub: AI
  rank:
    ccf: A
    core: A*
  confs:
  - year: 2027
    id: ${confId(name)}
    timeline:
    - ${timeline}
    timezone: AoE`;
}).join('\n');

// A frozen excerpt of the public CCFDDL feed, with a sample of saved stages.
function savedItems(language) {
  const text = (zh, en) => language === 'zh' ? zh : en;
  const day = (d, time) => new Date(`2027-01-${d}T${time}:00+08:00`).toISOString();
  const conference = (name, stage, date, sub = 'AI') => {
    const id = confId(name);
    const title = name + ' 2027';
    const datetime = date === 'TBD' ? date : new Date(date + 'T23:59:59-12:00').toISOString();
    return {
      title, conferenceTitle: title, conferenceId: id, conferenceDeadlineId: id + ':0:' + stage,
      datetime, sub, rank: { ccf: 'A', core: 'A*' }, source: 'ccfddl', deadlineStage: stage,
    };
  };
  const project = {
    title: text('论文终稿', 'Camera-ready paper'), source: 'manual', manualIcon: 'book', manualGroupId: 'example',
  };
  return [
    ...catalog.filter(([name]) => name !== 'ACL').flatMap(([name, , stages]) =>
      Object.entries(stages).map(([stage, date]) => conference(name, stage, date))),
    conference('SIGIR', 'deadline', '2027-01-21', 'DB'),
    { ...project, manualStageId: 'review', manualStageName: text('合作者校对', 'Coauthor review'), datetime: day('18', '17:00') },
    { ...project, manualStageId: 'submit', manualStageName: text('提交终稿', 'Final upload'), datetime: day('27', '18:00') },
    { source: 'manual', title: text('课题组周会', 'Lab meeting'), datetime: day('11', '10:00'), manualIcon: 'study' },
  ];
}

(async () => {
  const context = await chromium.launchPersistentContext('', {
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
    headless: true, locale: 'zh-CN', timezoneId: 'Asia/Shanghai', deviceScaleFactor: 2,
    viewport: popup, offline: true, reducedMotion: 'reduce', ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--enable-unsafe-extension-debugging', '--host-resolver-rules=MAP * ~NOTFOUND', '--disable-background-networking'],
  });
  try {
    const cdp = await context.browser().newBrowserCDPSession();
    const { id } = await cdp.send('Extensions.loadUnpacked', { path: extension });
    const worker = context.serviceWorkers().find(w => w.url().includes(id)) || await context.waitForEvent('serviceworker');
    await worker.evaluate(t => { Date.now = () => t; }, now);
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    await page.clock.setFixedTime(now);
    await page.route('https://ccfddl.com/conference/allconf.yml', route => route.fulfill({ body: yaml }));
    await page.route('https://ccfddl.com/api/bootstrap', route => route.fulfill({ json: { counts, starred: [] } }));
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const open = async (language, size, theme = 'light', deadlines = savedItems(language)) => {
      await page.goto('about:blank');
      await page.setViewportSize(size);
      await worker.evaluate(async data => {
        await chrome.storage.local.clear();
        await chrome.storage.local.set(data);
      }, {
        language, theme, deadlines, displayTimezone: 'Asia/Shanghai', starSync: { enabled: false },
        lastDeadlineCheckAt: now, conferenceNewsCache: { updatedAt: now, items: news },
      });
      await page.goto('chrome-extension://' + id + '/popup.html');
      await page.waitForFunction(() => isPopupReady && !deadlineLoadPromise && !deadlineSyncPromise && !shouldIgnoreStartupInteraction());
      await page.locator('#news-ticker').waitFor();
    };
    const shot = async (file, scale = 'device') => {
      await page.mouse.move(0, 0);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth), file + ' horizontal overflow');
      assert.equal(await page.locator('.conference-next-label.is-scrolling:visible').count(), 0, file + ' clipped stage');
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const png = await page.screenshot({ path: file, scale, animations: 'disabled', caret: 'hide' });
      const { width, height } = page.viewportSize();
      const factor = scale === 'css' ? 1 : 2;
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [width * factor, height * factor]);
      console.log(path.relative(root, file));
    };
    const webShot = (name, language) => shot(path.join(output, name + '-' + language + '.png'));

    for (const language of languages) {
      await open(language, wide);
      await page.locator('#agenda').waitFor();
      await webShot('wide', language);
      // Leave out the completed meeting so the shorter Store viewport shows every card.
      const active = savedItems(language).filter(item => item.datetime === 'TBD' || Date.parse(item.datetime) >= now);
      await open(language, { width: 1280, height: 800 }, 'light', active);
      await page.locator('#agenda').waitFor();
      assert.ok(await page.locator('#deadline-list').evaluate(el => el.scrollHeight <= el.clientHeight));
      await shot(path.join(store, language === 'zh' ? 'zh-CN' : 'en', '01-overview.png'), 'css');
      await open(language, popup);
      for (const state of ['urgent', 'week', 'upcoming', 'pending']) {
        await page.locator('#deadline-list .item.is-' + state).first().waitFor();
      }
      await webShot('list', language);
    }
    for (const language of languages) {
      const text = (zh, en) => language === 'zh' ? zh : en;
      const click = selector => page.locator(selector).first().click();
      await open(language, popup, 'dark');
      await webShot('dark', language);
      await click('#settings-toggle');
      await page.locator('input[name="accent"][value="violet"]').check();
      await page.locator('input[name="theme"][value="light"]').check();
      await webShot('accent-settings', language);
      await page.locator('input[name="theme"][value="dark"]').check();
      await click('#close-settings');
      await webShot('accent-dark', language);

      const items = savedItems(language);
      await open(language, popup, 'light', items.filter(item =>
        item.conferenceId === 'icml27' || item.manualGroupId));
      await click('#deadline-list .item-icon');
      await page.locator('.conference-info .conference-badge').first().waitFor();
      assert.equal(await page.locator('.conference-stage .stage-calendar:visible').count(), 3);
      await page.locator('#deadline-list .manual-group').waitFor();
      await webShot('stages', language);

      await open(language, popup);
      await click('#show-agenda');
      await page.locator('#agenda-days .has-deadlines').first().waitFor();
      await webShot('calendar', language);

      await click('#close-agenda');
      await click('#zone-shortcut');
      await page.locator('#zone-options [data-zone="Asia/Shanghai"][aria-selected="true"]').waitFor();
      await webShot('timezone', language);
      await page.keyboard.press('Escape');
      await click('#show-add-panel');
      await page.locator('#title').fill(text('论文终稿', 'Camera-ready paper'));
      await click('#icon-options button[data-icon="book"]');
      await click('#add-stage');
      const rows = page.locator('#manual-stages .manual-stage');
      for (const [i, item] of items.filter(item => item.manualGroupId).entries()) {
        await rows.nth(i).locator('.manual-stage-name').fill(item.manualStageName);
        const local = new Date(Date.parse(item.datetime) + 8 * 3600000).toISOString();
        await rows.nth(i).locator('.stage-date-input').fill(local.slice(0, 10).replaceAll('-', '/'));
        await rows.nth(i).locator('.stage-time-input').fill(local.slice(11, 16));
      }
      await click('#add-panel .view-heading h2');
      // Center the editable fields between the form's sticky heading and buttons.
      await page.locator('#add-panel').evaluate(el => {
        const rect = selector => el.querySelector(selector).getBoundingClientRect();
        const top = rect('.view-heading').bottom;
        const bottom = rect('.form-actions').top;
        el.scrollTop += (rect('#title').top + rect('#card-link').bottom - top - bottom) / 2;
        if (rect('#title').top < top || rect('#card-link').bottom > bottom) throw Error('Clipped form');
      });
      await webShot('manual', language);

      await open(language, popup);
      await click('#ccfddl-search');
      await page.locator('.import-stars').first().waitFor();
      assert.equal(await page.locator('.import-stars').count(), catalog.length);
      assert.equal(await page.locator('.import-add.is-added').count(), 3);
      await webShot('search', language);
    }
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
