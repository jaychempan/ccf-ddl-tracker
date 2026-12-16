// Render bilingual share cards and store images after running capture-release.cjs.
// Use the same Chrome and Playwright Core as the capture script.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');

const root = path.resolve(__dirname, '..');
const shots = path.join(root, 'website/media/v3');
const out = path.join(root, 'dist/ccf-ddl-tracker-v3.0-media');
const image = (src, type = 'png') => 'data:image/' + type + ';base64,' + fs.readFileSync(src).toString('base64');
const logo = image(path.join(root, 'chrome/icons/ccfddl-logo.svg'), 'svg+xml');

const css = `
* { box-sizing:border-box }
body { margin:0; color:#172341; background:#f7f9ff; font:500 24px -apple-system,BlinkMacSystemFont,"Helvetica Neue","PingFang SC",sans-serif; overflow:hidden }
main { position:relative; width:100vw; height:100vh; isolation:isolate; overflow:hidden }
header { display:flex; align-items:center; gap:14px; font-weight:720; font-size:30px; letter-spacing:-1px; white-space:nowrap }
header img { width:45px }
header span { font-size:.72em; font-weight:590; color:#3a56cc; letter-spacing:0 }
.back { position:absolute; inset:0; z-index:-1; width:100%; height:100% }
h1 { margin:0; font-size:81px; line-height:1.14; letter-spacing:-.05em; font-weight:790; white-space:nowrap }
:lang(zh) h1 { line-height:1.23; font-weight:800; letter-spacing:-.035em; -webkit-text-stroke:.016em }
strong { font-weight:inherit; color:#3855d7 }
p { margin:0; font-size:25px; color:#51617f; line-height:1.5; white-space:nowrap }
.shot { display:block; width:100%; border-radius:20px; box-shadow:0 0 0 1px #13245521, 0 22px 65px -14px #0e236b54, 0 3px 8px #0e236b12 }
aside { position:absolute }
.hero { padding:58px 0 0 68px }
.hero aside { width:380px; right:115px; top:39.5px }
.hero h1 { margin:74px 0 18px -3px }
:lang(en) .hero h1 { font-size:63px; margin:89px 0 20px -2px; letter-spacing:-.026em }
:lang(en) .hero p { font-size:22px; letter-spacing:-.005em }
.legend { display:flex; gap:34px; position:absolute; bottom:65px; color:#23385a; font-size:21px; font-weight:640 }
.legend div { display:flex; align-items:center; gap:11px }
.legend i { width:14px; height:14px; border-radius:50%; background:var(--ink); box-shadow:0 0 0 5px color-mix(in srgb,var(--ink),transparent 90%) }
.pair { display:flex; justify-content:center; gap:42px; padding:145px 0 0 }
.pair aside { position:static; width:424px }
.pair h1 { position:absolute; top:42px; left:0; width:100%; font-size:50px; letter-spacing:-.025em; text-align:center }
.pair::before { content:""; position:absolute; left:0; top:0; height:100%; width:100%; background:var(--wash); z-index:-2 }
.pair .back { opacity:.94 }
.poster { padding:68px 66px; background:#f6f8ff }
.poster header { font-size:40px; gap:17px }
.poster header img { width:58px }
.poster h1 { margin:66px 0 23px; font-size:79px }
:lang(en) .poster h1 { font-size:71px; letter-spacing:-.03em }
.poster p { font-size:32px; font-weight:500 }
.poster section { margin-top:55px; display:flex; gap:36px; justify-content:center }
.poster section img { width:456px }
.poster footer { position:absolute; bottom:58px; left:66px; right:66px; display:flex; align-items:center; justify-content:space-between; color:white; font-size:30px; font-weight:660 }
.poster footer small { margin-top:14px; display:block; font-size:22px; font-weight:500 }
.poster footer img { width:168px; padding:14px; background:white; border-radius:10px; image-rendering:pixelated }
.poster::before { content:""; position:absolute; inset:61% 0 0; background:#2f4ac3; z-index:-1 }
.tile { background:#334ece }
`;

// A dial with 60 minute marks behind the unmodified product capture.
function dial(x, y, radius) {
  const ticks = Array.from({length:60}, (_,i) => `<path transform="rotate(${i*6})" d="M0 -378v${i%5 ? 13 : 30}" stroke="#fff" stroke-opacity="${i%5 ? '.42' : '.86'}" stroke-width="${i%5 ? 2 : 4}"/>`).join('');
  return `<svg class="back"><g transform="translate(${x} ${y}) scale(${radius/400})">
    <circle r="436" fill="none" stroke="#d3ddff" stroke-width="1.4"/>
    <circle r="400" fill="#3956d6"/>${ticks}
    <circle r="306" fill="none" stroke="#fff" stroke-opacity=".2"/>
    <circle r="263" fill="#2f4bca"/>
    <circle cx="-391" cy="-193" r="9" fill="#f96d16"/>
  </g></svg>`;
}
function brand() {
  return `<header><img src="${logo}">CCF DDL Tracker <span>v3.0</span></header>`;
}
function hero(zh, shot) {
  const labels = zh ? ['7 天及以上','1 天至不足 7 天','不足 24 小时'] : ['7+ days','1–6 days','Under 24 hours'];
  const legend = ['#3b55dc','#ab7800','#cd3127'].map((ink,i) => `<div><i style="--ink:${ink}"></i>${labels[i]}</div>`).join('');
  return `<main class="hero">${dial(1016,367,390)}${brand()}
    <h1>${zh ? '离下次截稿，<br><strong>还剩多久？</strong>' : 'How long until<br><strong>the next deadline?</strong>'}</h1>
    <p>${zh ? '在 Chrome 里跟进投稿进度和个人计划' : 'Track conference and personal deadlines in Chrome.'}</p>
    <div class="legend">${legend}</div>
    <aside>${shot('list')}</aside></main>`;
}

function poster(zh, shot) {
  const qr = image(path.join(root, 'releases/v3.0/site-qr.png'));
  return `<main class="poster">${brand()}
    <h1>${zh ? '摘要交了，<br><strong>全文还有几天？</strong>' : 'Abstract submitted.<br><strong>When is the paper due?</strong>'}</h1>
    <p>${zh ? '一张卡片跟进各轮投稿，点开就能把节点加进日历。' : 'Follow each submission stage and add it to your calendar.'}</p>
    <section>${shot('stages')}${shot('calendar')}</section>
    <footer><div>${zh ? '扫码查看使用指南和下载方式' : 'Scan for downloads and the user guide'}
    <small>jianchengpan.space/ccf-ddl-tracker/</small>
    <small>${zh ? '截图使用示例数据，实际日期以会议官网为准。' : 'Sample data. Check conference websites for official dates.'}</small></div>
    <img src="${qr}"></footer></main>`;
}

// Text-free tiles are shared by both store locales.
function tile(width,height) {
  const plane = '<path d="M-28 -8L28 -28 8 28 -3 3Z M-3 3L28 -28" stroke="#fff" fill="#7397ff" stroke-width="3" stroke-linejoin="round"/>';
  return `<main class="tile">${dial(width/2,height/2,height*.64)}
  <svg class="back" viewBox="-350 -140 700 280" preserveAspectRatio="xMidYMid slice">
    <path fill="none" stroke="#cadbff" stroke-width="2" stroke-dasharray="6 6"
     d="M-355 100Q-280 96 -226 48C-158 -12 -103 27 -133 58S-198 32 -151 -10Q-70 -85 60 -9T267 -38Q318 -90 376 -50"/>
    <g transform="translate(-139 -19) rotate(6)">${plane}</g>
    <g transform="translate(162 11) rotate(12) scale(.69)">${plane}</g>
    <g transform="rotate(-7)">
      <rect x="-86" y="-68" width="172" height="162" rx="22" fill="#1a328e"/>
      <rect x="-86" y="-73" width="172" height="162" rx="22" fill="#a4bcfc"/>
      <rect x="-86" y="-79" width="172" height="162" rx="22" fill="#fff"/>
      <path d="M-86 -39V-57Q-86 -79 -64 -79H64Q86 -79 86 -57V-39Z" fill="#e0eaff"/>
      <path d="M-48 -89V-62 M48 -89V-62" stroke="#183282" stroke-width="14" stroke-linecap="round"/>
      <image href="${logo}" width="98" height="98" x="-49" y="-28"/>
    </g>
    <g transform="translate(81 58)">
      <circle r="40" cy="3" fill="#183282"/>
      <circle r="39" fill="white" stroke="#ff8035" stroke-width="8"/>
      <path d="M0 -23V0L15 9" stroke="#203887" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <circle r="4" fill="#f66a0a"/>
    </g>
  </svg></main>`;
}

(async () => {
  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'}),
    args: ['--disable-gpu', '--window-size=1600,1600'],
  });
  try {
    const page = await browser.newPage({deviceScaleFactor:1,offline:true});
    for (const lang of ['zh','en']) {
      const zh = lang === 'zh';
      const dir = path.join(out,zh ? 'zh-CN' : 'en');
      fs.mkdirSync(dir,{recursive:true});
      const shot = name => `<img class="shot" src="${image(path.join(shots, name+'-'+lang+'.png'))}">`;
      async function render(name,width,height,html,style='') {
        await page.setViewportSize({width,height});
        await page.setContent(`<!doctype html><html lang="${lang}"><meta charset="utf-8"><style>${css}${style}</style>${html}</html>`);
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all([...document.images].map(img => img.decode()));
          await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
        });
        assert.ok(await page.evaluate(() => [...document.querySelectorAll('img,h1,p,header,.legend')].every(el => {
          const box = el.getBoundingClientRect();
          return box.left >= 0 && box.top >= 0 && box.right <= innerWidth + 1 && box.bottom <= innerHeight + 1 && el.scrollWidth <= el.clientWidth + 1;
        })), 'Overflow in '+name+' '+lang);
        const file = path.join(dir,name+'.png');
        const png = await page.screenshot({path:file,fullPage:true});
        assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[width,height],name);
        return file;
      }
      const social = await render('social-1200x630',1200,630,hero(zh,shot));
      fs.copyFileSync(social,path.join(shots,'social-'+lang+'.png'));
      await render('poster-1080x1440',1080,1440,poster(zh,shot));
      const screens = [
        ['02-search', 'search', 'stages', '找到会议，展开查看每个投稿节点', 'Find a conference and follow each stage', '#eef3ff'],
        ['03-plan', 'manual', 'list', '把自己的写作计划也放进倒计时', 'Track your drafts alongside submissions', '#fffaed'],
        ['04-calendar', 'timezone', 'calendar', '换个时区，按当地时间查截止日期', 'See deadlines in your time zone', '#eaf5ff'],
        ['05-countdown', 'list', 'dark', '不足 24 小时，倒计时变红', 'Countdowns turn red in the last 24 hours', '#f2f1ff'],
        ['06-themes', 'accent-settings', 'accent-dark', '六种主题色，浅色深色随心搭配', 'Choose an accent for light or dark mode', '#f4f0fc'],
      ];
      for (const [file,left,right,cn,en,color] of screens) {
        await render(file,1280,800,`<main class="pair" style="--wash:${color}">
          ${dial(640,1040,760)}<h1>${zh ? cn : en}</h1>
          <aside>${shot(left)}</aside><aside>${shot(right)}</aside></main>`);
      }
      fs.copyFileSync(path.join(root,'releases/v3.0',path.basename(dir)+'.md'),path.join(dir,'copy.md'));
      if (zh) {
        for (const [width,height] of [[440,280],[1400,560]]) {
          await render(`../promo-${width}x${height}`,width,height,tile(width,height));
        }
        fs.copyFileSync(path.join(root,'chrome/icons/icon128.png'),path.join(out,'icon128.png'));
      }
    }
    fs.copyFileSync(path.join(root,'releases/v3.0/media.md'),path.join(out,'README.md'));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
