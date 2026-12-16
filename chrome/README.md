# CCF DDL Tracker (Chrome Extension)

当前扩展版本为 **v3.0**，`manifest.json` 中的版本号为 `3.0.0`。已加载仓库 `chrome/` 目录的用户可直接重新加载原安装项，保留本地数据。商店版本需单独提交审核。

The extension is **v3.0** with manifest version `3.0.0`. If you already load the repository’s `chrome/` directory, reload the existing installation to keep your local data. Web Store releases require separate review.

## 使用方法 / Usage

1. 打开 Chrome，进入 `chrome://extensions/`。/ Open Chrome and go to `chrome://extensions/`.
2. 打开右上角的“开发者模式”。/ Enable “Developer mode”.
3. 点击“加载已解压的扩展程序”，选择安装包解压后包含 `manifest.json` 的文件夹，或仓库的 `chrome/` 目录。/ Click “Load unpacked” and select the extracted folder containing `manifest.json`, or the repository’s `chrome/` directory.
4. 安装完成后，点击浏览器工具栏的“CCF DDL Tracker”图标。/ Click the toolbar icon.

Edge 用户可在 `edge://extensions/` 按相同步骤加载。从 v2.4 起，可右键图标 →“选项”，在普通标签页中打开同一工具和同一份本地数据。/ In Edge, use the same steps at `edge://extensions/`. Since v2.4, right-click icon → Options opens the same tracker and local data in a regular tab.

## 功能说明 / Features

| 操作 | 中文 | English |
| --- | --- | --- |
| 搜索 · Search | 按 `/` 或点击搜索框。留空时，“最多收藏”按收藏数从高到低列出所有可追踪的会议，缺少统计的排在末尾。选择“最近截止”可按截止时间排序。两种排序和关键词搜索都按设置显示会议标签。点击带箭头的摘要可查看各节点和轮次。输入关键词可搜索全库，有统计的会议会标出收藏数。点击“添加会议”可一次导入该届可用节点。 | Press `/` or click the search box. With no query, **Most starred** lists all trackable editions by star count, highest first. Editions without counts appear last. Choose **Due soon** to sort by deadline. Both views and keyword searches follow your conference tag settings. Select a summary with an arrow to see stages and rounds. Type a keyword to search the full catalog and see available star counts. Choose **Add conference** to import the edition’s available dates. |
| ＋ 手动添加 · Add manually | 填写标题、日期、时间和可选链接，从 8 个内置图标中任选一个。点“添加时间节点”可一次填写多个节点，也可在已有手动条目或自定义组上点“添加节点”。日期可用日历选择或手动输入。表单保留草稿，按当前显示时区保存。 | Enter a title, date, time and optional link. Choose from eight built-in icons. Use **Add another stage** for multiple stages or **Add stage** on a saved manual deadline or group. Pick a date or type it in your preferred order. The form keeps a draft and uses the displayed time zone. |
| 筛选 · Filters | “我的截止日期”可切换“全部”“7 天内”“待定”和“已结束”。同届会议按当前显示的节点归类。 | In **My deadlines**, choose **All**, **Next 7 days**, **TBD** or **Past**. Each edition is grouped by the stage shown in its summary. |
| 截止日历 · Deadline calendar | 点击列表标题旁的日历图标，按显示时区查看各日节点。选择日期筛选列表，点击“全部日期”恢复。宽屏选项页将列表与月历并排显示。 | Open the calendar beside the list heading. Select a day in your display time zone to filter the list, then choose **All dates** to reset it. The wide Options page shows the list and calendar side by side. |
| 倒计时 · Countdown | 工具栏角标显示最近一项的剩余天数，向下取整，跳过待定和已结束的节点。角标底色与列表图标、倒计时和日历圆点同色。剩余 7 天及以上使用主题色（默认经典蓝），满 24 小时但不足 7 天为黄色，不足 24 小时为红色，角标显示 `0`。关闭“倒计时显示小时和分钟”后，临期条目显示“不足 1 天”。 | The toolbar badge shows whole days until the next confirmed deadline. The badge background, list icons, countdowns and calendar dots use the selected accent (classic blue by default) with at least 7 days left, yellow with at least 24 hours but less than 7 days left, and red with less than 24 hours left. The red badge shows `0`. Turn off **Show hours and minutes in countdowns** to see `<1d` for these entries. |
| 导出 · Export | 右键已确定的日期。也可展开会议或自定义组，点击节点旁的日历图标。可选 Google Calendar、Apple / iCloud 日历（.ics）或下载 ICS 文件。 | Right-click a confirmed date or click the calendar icon beside a stage in an expanded conference or custom group. Choose Google Calendar, Apple / iCloud Calendar (.ics) or **Download ICS file**. |
| 显示 · Display | 右上角可切换中英文，或打开设置调整外观、时区、12/24 小时制、日期顺序和会议标签。外观默认跟随系统。「主题色」提供六种配色，选择后立即生效并保存在本机。点击底栏时区即可直接选择，也可按城市或时区名称搜索。默认时区为“中国 - 上海”。旁边是 GitHub、插件主页和 CCFDDL 链接。 | Use the top right to switch languages or open settings for appearance, time zone, clock format, date order and conference tags. Appearance follows your system by default. Select one of six colors under **Accent** to apply it immediately and save it on this device. Click the time zone in the footer to choose a zone or search by city or time zone name. The default is `Asia/Shanghai`. The footer also links to GitHub, the extension website and CCFDDL. |

在月历中用方向键移动，按 `Page Up` 或 `Page Down` 翻月。按 `Esc` 可关闭当前菜单或返回上一视图。

Use the arrow keys to move between dates and `Page Up` or `Page Down` to change months. Press `Esc` to dismiss the current menu or go back.

导入优先通过 HTTPS 读取 CCFDDL 的 YAML 数据。读取失败时，扩展尝试中英文 ICS，只需其中一份可用即可加载。这些请求各有 10 秒超时限制。

目录加载后即可搜索，无需等待收藏数。搜索可直接使用检查截止日期时获取的公开会议目录，启动时无需额外请求。若没有可用的收藏统计，列表按截止时间排列。

搜索时，扩展按需向 `https://ccfddl.com/api/bootstrap` 匿名请求各届会议的全站收藏总数。即使未打开搜索框，点击“我的截止日期”旁的刷新按钮也会发起该请求。请求使用 `credentials: "omit"`，不携带 Cookie、账号信息、搜索词或已保存的截止日期。无需登录或开启收藏同步。扩展将公开会议目录中的可追踪节点和公开收藏数缓存在 `chrome.storage.local` 中，重启浏览器后仍可使用。每项数据的有效期为 24 小时，从上次成功获取时算起。下次搜索时，扩展会更新已过期的数据。手动刷新可绕过缓存。缓存不含搜索词、个人收藏、登录信息或手动条目。

Imports first read CCFDDL’s YAML data over HTTPS. If the request fails, the extension tries the Chinese and English ICS feeds. Either feed is sufficient. Each catalog or feed request times out after 10 seconds.

You can search as soon as the catalog loads, even if star counts are still pending. Search can reuse the public catalog from deadline checks, so it adds no startup requests. If counts are unavailable, the list uses deadline order.

The extension requests sitewide star counts by edition from `https://ccfddl.com/api/bootstrap` as needed during search. Clicking **Refresh** beside **My deadlines** also requests these counts, even if you haven’t opened search. The anonymous request uses `credentials: "omit"` and omits cookies, account details, search terms and saved deadlines. No sign-in or star sync is required. The extension caches trackable stages from the public catalog and public star counts in `chrome.storage.local` across browser restarts. Each stays valid for 24 hours after the last successful download. The next search requests an update for any expired data. Manual refresh bypasses the cache. The cache excludes search terms, personal stars, login details and manual entries.

### 手动刷新 / Manual refresh

| 入口 / Control | 更新范围 | What it updates |
| --- | --- | --- |
| 我的截止日期旁的刷新按钮 / Refresh beside My deadlines | 无需先打开搜索框。绕过缓存，更新会议目录、公开收藏数和排序，检查已导入会议的日期、待定节点和标签。已启用的新闻和个人收藏也会更新。 | Bypasses the cache even if you haven’t opened search. Updates the catalog, public star counts and rankings, checks saved dates, TBD stages and tags, and refreshes news and personal stars if enabled. |
| 搜索框内的刷新按钮 / Refresh in search | 绕过缓存，仅刷新公开会议资料、标签、收藏数和排序，不同步个人收藏。 | Bypasses the cache and updates only the public catalog, tags, star counts and result order. |
| 已连接的账号图标 / Connected account icon | 单独同步个人网站收藏。 | Syncs your personal website stars only. |

主页刷新时，已导入的会议和搜索结果共用同一份公开目录。全部更新成功后，按钮会短暂显示 ✓。如果某项刷新失败，提示会指出具体项目，并保留该项已有的数据。个人收藏同步需要已登录的 CCFDDL 标签页。关闭页面后仍可刷新公开数据，点账号图标重新打开网站即可继续同步收藏。

A refresh beside **My deadlines** uses one public catalog for saved conferences and search results. A brief ✓ confirms that all updates succeeded. If a source fails, the tracker names it and keeps its last available data. Public data still refreshes when the CCFDDL tab is closed. Click the account icon to reopen the site and sign in to resume syncing personal stars.

<a id="conference-news"></a>
## 维护会议新闻 / Conference news

1. 打开[新闻编辑器](https://jianchengpan.space/ccf-ddl-tracker/news/)。本地可直接打开 [website/news/index.html](../website/news/index.html)。首次部署前或网络不可用时，点“载入本地文件”选择 [chrome/news.json](news.json)。
2. 填写中文标题，可选填英文标题、HTTPS 原文链接、开始和结束日期。点击“添加到列表顶部”，查看预览。英文标题留空时使用中文。每条标题建议控制在一行内。
3. 点击“复制完整 JSON”，再点“在 GitHub 编辑”。核对当前线上版本，粘贴并提交到 `main` 分支的 `chrome/news.json`。也可下载文件，替换仓库内的同名文件后提交。编辑器不会自动发布或收集令牌。
4. 点击“我的截止日期”旁的刷新按钮检查更新。GitHub 可能暂时返回缓存内容。无需调整扩展版本号。没有有效新闻时整行隐藏，提交空数组 `[]` 可清空轮播。

Open the [editor](https://jianchengpan.space/ccf-ddl-tracker/news/) or load [news.json](news.json) in the [local editor](../website/news/index.html). Add or edit an item, copy the complete JSON, review the latest file on GitHub, then commit the updated file to `main`. The editor does not publish directly or use access tokens. Click **Refresh** beside **My deadlines** to check for changes. GitHub caching can delay updates.

| 字段 / Field | 格式 / Format |
| --- | --- |
| `zh` | 必填中文标题，最多 80 字符 / Required Chinese headline, up to 80 characters |
| `en` | 可选英文标题，最多 160 字符 / Optional English headline, up to 160 characters |
| `url` | 可选 HTTPS 原文链接，不含账号或密码 / Optional HTTPS source URL without credentials |
| `starts`, `expires` | 可选 `YYYY-MM-DD`，按北京时间包含首尾两天 / Optional, inclusive dates in Asia/Shanghai |

最多 30 条。有多条有效新闻时，每 6 秒按文件顺序切换。悬停或键盘聚焦时暂停，点击小喇叭可暂停或继续，点箭头查看下一条。系统开启“减少动态效果”时只手动切换。列表可见时，扩展从 GitHub 获取新闻，成功后缓存 6 小时，失败后等 30 分钟再试。点击“我的截止日期”旁的刷新按钮可提前检查。读取失败时使用上次成功的内容，没有缓存则使用随包文件。展示日期仍然有效。关闭“显示会议新闻”可停止请求。请求中不包含登录凭据或用户的截止日期。

The feed accepts up to 30 items. Multiple active headlines rotate in file order every six seconds. Hover or focus with the keyboard to pause. Click the speaker to pause or resume, or the arrow to advance. With reduced motion enabled, use the arrow to advance manually. While the list is visible, the tracker caches GitHub headlines for six hours and retries failed requests after 30 minutes. Click **Refresh** beside **My deadlines** to check sooner. If unavailable, the last valid feed or the bundled file is used with the same date limits. Disabling **Show conference news** stops requests. No credentials or saved deadlines are sent.

## 数据存储 / Data

截止日期和偏好保存在 `chrome.storage.local`。可选同步会与 ccfddl.com 共享会议届次收藏，手动 DDL 不上传。同步账号、待处理操作与隐藏阶段保存在本地；断开同步保留本地数据和网站收藏。/ Deadlines and preferences use `chrome.storage.local`. Optional sync shares conference edition stars with ccfddl.com; manual deadlines are not uploaded. Sync account, pending operations and hidden stages are stored locally. Disconnecting retains local deadlines and website stars.

## 升级和保存恢复 / Upgrade and save recovery

更新源码后，在 `chrome://extensions/` 或 `edge://extensions/` 重新加载原安装项，再刷新 ccfddl.com 标签页。若添加或删除时提示“扩展后台未连接”，点击“重新加载扩展”后重新打开弹窗；不要卸载扩展。若无法确认保存结果，先刷新列表再重试，以免重复操作。/ After updating source files, reload the existing extension and refresh ccfddl.com tabs. If adding or deleting reports an unavailable background, click Reload extension and reopen the popup. Keep the existing installation. If a save cannot be confirmed, refresh the list before repeating it.

## 弹窗显示和加载 / Popup troubleshooting

工具栏弹窗默认高 580 像素。Chrome 会根据工具栏上下的可用空间限制高度。空间不足时，扩展会收紧间距，列表可单独滚动。将浏览器窗口移到屏幕上方，再打开弹窗，可获得更多显示空间。也可右键图标，选择“选项”在标签页中查看。

The toolbar popup requests a height of 580 pixels. Chrome can limit its height to fit above or below the toolbar. A short popup uses tighter spacing and a scrollable list. Move the browser window toward the top of the screen and reopen the popup for more room, or right-click the icon and choose **Options** to open the tracker in a tab.

从 v2.4 起，时区设置按需初始化，日期格式器复用，并一次读取首屏所需的本地数据。读取超过 3 秒或失败时显示重试入口，不会自动清空截止日期。升级本地源码后，需要重新加载已解压的扩展程序才会生效；商店版本不会随源码修改自动更新。

Since v2.4, time-zone settings initialize on demand, date formatters are reused, and first-view data loads in one local-storage call. A read failure or 3-second timeout offers Retry without clearing saved deadlines. Reload an unpacked extension to apply source changes; the store build does not update automatically.

v2.5 将主题脚本延后执行，移除了首屏前同步读写的 `localStorage` 缓存；主题偏好通过 `chrome.storage.local` 异步加载，期间使用系统配色。这消除了一个可能的加载阻塞点，但尚未证明解决了长期运行后弹窗打不开的问题。

v2.5 defers the theme script and removes its synchronous `localStorage` cache. Theme preferences load asynchronously from `chrome.storage.local`, with system colors used while pending. This removes a possible loading blocker; it does not establish that the long-running popup failure is fixed.

后台按下一次角标变化设置单次 alarm，安装、浏览器启动和截止日期变化时立即重算。v3.0 在橙色 CCFDDL 图标上叠加白字角标，底色随剩余时间变化。[Chrome 可能延后 alarm，且 alarm 不会唤醒休眠设备](https://developer.chrome.com/docs/extensions/reference/api/alarms#device_sleep)；恢复后按当前时间重算角标。

后台本地读取超过 3 秒会判为失败；当前更新失败后安排 5 分钟后的单次重试，过时结果和过时错误不能覆盖新的角标或调度。

Badge updates now use a one-shot alarm at the next display change instead of one-minute polling. Installation, browser startup, and deadline changes trigger an immediate recalculation. In v3.0, the orange CCFDDL toolbar icon carries a badge with white digits and a background color based on time remaining. [Chrome may delay alarms, and alarms do not wake sleeping devices](https://developer.chrome.com/docs/extensions/reference/api/alarms#device_sleep); an alarm after resume recalculates using the current time.

Background local reads time out after 3 seconds. A failed current update schedules a one-shot retry after 5 minutes; stale results and errors cannot overwrite a newer badge or schedule.

首屏 logo 从 91,632 字节缩小为 5,745 字节；YAML/ICS 解析器移至本地 `conference-parser.js`，在弹窗首次请求会议数据时按需加载，同步后台也使用此解析器。v2.5 当时的资源修改将首屏 HTML、CSS、页面脚本和 logo 的合计大小从约 203 KB 降为 109 KB（减少约 46%）。这是文件体积统计，不代表实际启动耗时缩短了相同比例。

The first-view logo shrank from 91,632 to 5,745 bytes. YAML/ICS parsing moved to local `conference-parser.js`, loaded on demand by the popup and also used by the sync worker. In v2.5, these changes reduced the HTML, CSS, page scripts, and logo loaded on startup from about 203 KB to 109 KB (about 46%). File-size savings do not imply the same reduction in startup time.

页面可见时，倒计时每分钟更新，进入最后 7 天、最后 24 小时、最后 1 分钟及到期时还会及时刷新。隐藏的标签页暂停定时读取，重新显示时立即刷新。/ Visible countdowns refresh once a minute, with earlier updates at the seven-day, 24-hour, one-minute and expiry boundaries. Hidden tabs pause scheduled reads and refresh when visible again.

### 回归测试 / Regression tests

在仓库根目录运行以下 Node.js 测试，无需第三方依赖。/ Run these Node.js tests from the repository root. They require no third-party dependencies.

```sh
node chrome/tests/popup.test.mjs
node chrome/tests/agenda.test.mjs
node chrome/tests/news.test.mjs
node chrome/tests/theme.test.mjs
node chrome/tests/background.test.mjs
node chrome/tests/star-sync.test.mjs
node chrome/tests/release.test.mjs
```

浏览器测试使用独立的临时配置，需要 Playwright 和支持 `Extensions.loadUnpacked` 的 Chrome。将 `PLAYWRIGHT_MODULE` 指向本机的 `playwright-core` 模块目录。若 Chrome 未安装在 macOS 默认位置，另设 `CHROME_PATH` 指向浏览器可执行文件。

Browser tests use disposable profiles and require Playwright and a Chrome build supporting `Extensions.loadUnpacked`. Point `PLAYWRIGHT_MODULE` to your local `playwright-core` directory. Set `CHROME_PATH` to the browser executable if Chrome is outside the default macOS location.

```sh
export PLAYWRIGHT_MODULE=/path/to/playwright-core
node chrome/tests/agenda-browser.cjs
node chrome/tests/deadline-sync-browser.cjs
node chrome/tests/manual-browser.cjs
node chrome/tests/popup-size-browser.cjs
node chrome/tests/news-browser.cjs
node chrome/tests/popular-browser.cjs
node chrome/tests/refresh-browser.cjs
node chrome/tests/theme-browser.cjs
```

第一项验证筛选、跨时区日期选择、同届多节点、设置、宽屏月历和空列表。第二项验证旧版导入、待定会议、日期选择、日历导出入口、倒计时和角标、离线数据保留及后台调度。第三项验证自定义分组、草稿恢复、图标、逐项导出、追加节点和移除操作。第四项验证工具栏弹窗在重新加载和移动浏览器窗口后的高度、底栏位置与列表滚动。第五项验证新闻轮播、语言、开关、缓存和到期隐藏。第六项验证收藏数排序、全库搜索及缺少统计时的回退。第七项验证主页与搜索框的刷新范围、加载状态及部分来源失败时的缓存保留。第八项验证主题色、深浅外观、键盘切换、偏好保存和工具栏徽标。

The first script checks filters, time zone conversion, multiple stages, settings, the wide calendar and the empty list. The second checks legacy imports, TBD tracking, the date picker, calendar export controls, countdowns, badges, offline retention and background alarms. The third checks manual groups, draft restoration, icons, calendar exports, adding stages and removing stages or groups. The fourth checks the toolbar popup height, footer and list scrolling after reloading the popup and moving the browser window. The fifth covers news rotation, language, preferences, caching and expiry. The sixth checks star rankings, full-catalog search and the fallback to deadline order. The seventh checks which sources each refresh button updates, loading states and cached data after partial failures. The eighth covers accent colors, appearance, keyboard selection, saved preferences and the toolbar badge.

### 启动计时 / Startup timings

在弹窗开发者工具的 Console 中运行以下代码可查看各阶段耗时。/ Run the following in the popup DevTools Console to inspect startup timings.

```js
performance.getEntriesByType("measure")
  .filter(({ name }) => name.startsWith("ccf-popup-"))
  .map(({ name, duration }) => ({ name, durationMs: Math.round(duration) }))
```

`document-to-script` 和 `document-to-dom` 从页面导航开始计时；`storage-read` 测量本地数据读取；`initialization` 测量初始化至数据渲染完成；`ready-to-frame` 记录就绪后的首次动画帧回调。它们不包含工具栏点击至导航开始的等待，也不能证明 Chrome 已显示弹窗。动画帧不会阻塞就绪，隐藏页面可能暂时没有该记录；超时提示也需要 JavaScript 能运行。

`document-to-script` and `document-to-dom` start at document navigation. `storage-read` measures the local data read; `initialization` ends after data rendering; `ready-to-frame` records the first animation-frame callback after readiness. These do not cover the wait between the toolbar click and navigation or prove that Chrome has shown the popup. Frames do not gate readiness and may be absent for hidden pages. The timeout UI also requires JavaScript to be running.

Edge 或 Chrome 点击图标无反应时，请查看[排查指南](POPUP-TROUBLESHOOTING.md#中文)。macOS 上的 Chrome 已有浏览器官方修复，优先在 `chrome://settings/help` 更新并重新启动，再测试闲置后的首次点击。指南同时提供标签页备用入口和错误收集步骤。

If the popup stops opening in Edge or Chrome, see the [troubleshooting guide](POPUP-TROUBLESHOOTING.md#english). For Chrome on macOS, first apply the official browser fix by updating at `chrome://settings/help` and relaunching, then test the first click after an idle period. The guide also covers the tab fallback and error collection.

## 追踪待定会议 / Tracking TBD conferences

在顶部搜索框输入会议简称和年份，例如 `ICCV2027` 或 `ICCV 2027`，点击“添加会议”。搜索和网站收藏同步都支持导入当年及以后标为 `TBD` 的会议。待定节点不显示倒计时、不计入角标，暂不支持导出日历。CCFDDL 公布日期后，卡片会在下次检查时更新并补齐同届新节点，无需重新添加。

In the search box, enter an edition such as `ICCV2027` or `ICCV 2027`, then click **Add conference**. Search and optional star sync include `TBD` editions for the current year and later. Pending stages have no countdown, badge or calendar export. Once CCFDDL publishes dates, the next check updates the card and adds new stages for the same edition.

## 官网截止时间更新 / Official deadline updates

打开弹窗时，扩展每小时最多检查一次已导入的截止日期（含待定节点）。后台每 6 小时独立检查一次。点击“我的截止日期”旁的刷新按钮可立即从官网公开数据更新截止时间（含时区变动）。无需登录、开启收藏同步或保留网站标签页。自动检查在后台进行。日期变化后，倒计时、月历和工具栏徽标会随之更新。

旧版导入条目会按会议标题、届次、阶段和会议链接唯一匹配并补上关联 ID；缺少年份的 ICS 条目只有在标题和链接唯一匹配时才关联。无法唯一匹配、官网不再提供日期或请求失败时保留原值。手动新增条目不自动更新时间。日期刷新不会恢复已移除的节点或会议。

Opening the popup checks imported deadlines, including TBD entries, at most once an hour. Background checks run independently every six hours. Click Refresh beside My deadlines to check the public catalog immediately for changes, including time zone updates. No login, star sync, or open website tab is needed. Automatic checks run silently. Countdowns, the calendar and the toolbar badge update when dates change.

Legacy imports acquire edition/stage IDs only when their title and conference URL uniquely match the catalog. Yearless ICS entries also require a unique match. Ambiguous or unavailable dates and failed requests retain saved values. Newly created manual entries are not changed. Deadline refresh skips stages and editions you removed.

## CCFDDL 收藏同步 / CCFDDL star sync

从 v2.6 起，点击“我的截止日期”右侧的账号图标即可连接 CCFDDL。若网站尚未登录，请在打开的页面用 GitHub 登录。请保留已登录的网站标签页。首次连接会合并双方收藏。收藏每 15 分钟自动同步一次。打开弹窗时，只有距上次同步已满 15 分钟才会自动同步。打开 CCFDDL 网站或在扩展中增删会议会立即同步。悬停账号图标可查看状态，点击可刷新收藏。旁边的刷新按钮会同时更新截止日期和收藏。

移除整届会议或删除该届最后一个已保存节点会取消网站星标。网站可能需要刷新页面才会显示变化。手动条目只在本地保存。旧版条目经刷新仍无法关联时，请从最新会议列表重新添加。切换网站账号会暂停同步，需先断开再重新连接。在设置中关闭“同步网站收藏”即可断开，保留本地数据和网站收藏，并取消待同步操作。

To connect CCFDDL, click the account icon beside **My deadlines**. If needed, sign in with GitHub on the page that opens. Keep the signed-in tab open. The extension merges stars on the first connection. Stars sync every 15 minutes. Opening the tracker triggers a sync only if the interval has elapsed. Opening the CCFDDL website or adding or removing a conference in the tracker triggers an immediate sync. Hover over the account icon to check progress or click it to refresh stars. The adjacent refresh button updates both deadlines and stars.

Removing an edition or its last saved stage unstars it on the website. Reload the website to see changes. Manual deadlines stay local. Re-add legacy entries from the current catalog if a refresh cannot match them. Changing accounts pauses sync until you disconnect and reconnect. Turn off **Sync website stars** in Settings to disconnect. This keeps local entries and website stars and discards pending changes.

`site-sync.js` 使用网站已有的接口。后台依次执行本地写入和同步，保存待重试操作，写入前核对登录账号。扩展不读取 Cookie 或存储 GitHub 令牌。同步信息仅在本地保存，包括 GitHub 登录名、待处理的会议届次 ID、隐藏的阶段和最近同步状态。

`site-sync.js` uses only the site's existing `/api/bootstrap`, `/api/stars/:id` and conference catalog endpoints. The service worker serializes local writes and sync, persists retries, and checks the signed-in account before writes. It never reads cookies or stores GitHub tokens. Local sync metadata includes the GitHub login, pending edition IDs, excluded stages and last sync status. The existing permissions suffice. The content script matches only `https://ccfddl.com/*`.

## 会议详情 / Conference details

搜索结果和“我的截止日期”按会议届次 ID 合并节点。不同年份的会议保持独立，同名条目不会自动合并。自定义组内的节点共用标题、链接和图标。有官网链接时，点击已保存的会议标题可打开官网。

列表默认显示最近的未截止节点，到期后自动切换到下一项。按日期筛选时，摘要显示所选日期的节点。点击会议或自定义组的卡片可展开全部节点，再点一次即可收起。所选日期的节点会突出显示。刷新后仍保留展开状态。

节点右侧可导出日历或移除该节点。点击底部的“移除”可删除整张卡片及其所有节点。搜索结果和已保存的会议卡片共用“显示会议标签”设置。默认显示 CCF 等级和分类，可增选 CORE、TH-CPL 和地点，也可关闭全部标签。隐藏标签后仍可按对应字段搜索。加载推荐会议时，扩展会为标题和截止时间均能唯一匹配的旧条目补齐缺失标签。

Search results and **My deadlines** group stages by conference edition ID. Different years stay separate. Cards with the same title stay separate. Stages in a custom group share the title, link and icon. Click a saved conference title to open its website when a link is available.

The list advances to the next upcoming stage after a deadline passes. Filtering by day shows a stage from that date in the summary. Click a conference or custom group card to show all stages and rounds. Click again to collapse it. Stages on the selected day are highlighted. Expanded details stay open across refreshes.

Use the controls beside a stage to export its date or remove it. Choose **Remove** at the bottom to delete the card and all its stages. **Show conference tags** controls both search results and saved cards. CCF rank and category appear by default. You can also select CORE, TH-CPL and place, or hide all tags. Hidden fields remain searchable. Loading recommendations fills missing tags on older entries only when their title and deadline uniquely match.

## 发布包 / Release package

工具栏和扩展管理页使用 [CCFDDL 官网图标](https://ccfddl.com/ccfddl-logo.svg)。[本地 SVG](icons/ccfddl-logo.svg) 与官网原图一致，随包的 16、32、48、128 像素 PNG 由该文件导出。浏览器在工具栏图标上叠加剩余天数。

The toolbar and extension manager use the [CCFDDL logo](https://ccfddl.com/ccfddl-logo.svg). The bundled 16, 32, 48 and 128 px PNGs are exports of the [local SVG](icons/ccfddl-logo.svg). The browser overlays the days remaining on the toolbar icon.

从仓库根目录执行以下命令。若改动了官网脚本，先运行 `python3 scripts/version-website-script.py` 更新页面中的脚本版本。提交前也请运行上面的浏览器回归测试。

Run these commands from the repository root. If you changed the website script, first run `python3 scripts/version-website-script.py` to update its version in the HTML pages. Run the browser regression tests above before publishing.

```sh
for test in chrome/tests/*.test.mjs; do node "$test" || exit 1; done
python3 scripts/package-extension.py
```

输出文件 `dist/ccf-ddl-tracker-v3.0.0.zip` 仅包含清单和运行所需资源。Chrome 应用商店需单独提交审核。

The output `dist/ccf-ddl-tracker-v3.0.0.zip` contains only the manifest and runtime resources. Chrome Web Store distribution requires a separate submission and review.

[v3.0.0 发布说明 / Release notes](../releases/v3.0.0.md)

### 截图与宣传素材 / Screenshots and media

在仓库根目录运行以下命令。第一步使用独立的离线 Chrome 配置、固定日期和示例会议生成中英文实拍图。第二步生成网站分享封面，并将商店截图、推广图、海报和文案放入 `dist/ccf-ddl-tracker-v3.0-media/`。二维码指向[官网](https://jianchengpan.space/ccf-ddl-tracker/)。

From the repository root, use Chrome and Playwright Core to capture both languages in a disposable offline profile with fixed example dates. The second command renders the website share cards and assembles the store and social assets in `dist/ccf-ddl-tracker-v3.0-media/`. The poster QR code opens the [website](https://jianchengpan.space/ccf-ddl-tracker/).

```sh
node scripts/capture-release.cjs
node scripts/render-launch.cjs
```
