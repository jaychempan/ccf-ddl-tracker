# CCF DDL Tracker (Chrome Extension)

当前源码版本为 **v2.8**（manifest：`2.8.0`），支持免登录追踪截止时间待定的会议。已有已解压安装请重新加载原安装项以保留本地数据。商店安装包需单独提交审核。/ This source checkout is **v2.8** (manifest: `2.8.0`), with support for tracking TBD conferences without signing in. Reload the existing unpacked installation to retain local data. Web Store distribution requires a separate submission and review.

## 使用方法 / Usage

1. 打开 Chrome，进入 `chrome://extensions/`。/ Open Chrome and go to `chrome://extensions/`.
2. 打开右上角的“开发者模式”。/ Enable “Developer mode”.
3. 点击“加载已解压的扩展程序”，选择安装包解压后包含 `manifest.json` 的文件夹，或仓库的 `chrome/` 目录。/ Click “Load unpacked” and select the extracted folder containing `manifest.json`, or the repository’s `chrome/` directory.
4. 安装完成后，点击浏览器工具栏的“CCF DDL Tracker”图标。/ Click the toolbar icon.

Edge 用户可在 `edge://extensions/` 按相同步骤加载。从 v2.4 起，可右键图标 →“选项”，在普通标签页中打开同一工具和同一份本地数据。/ In Edge, use the same steps at `edge://extensions/`. Since v2.4, right-click icon → Options opens the same tracker and local data in a regular tab.

## 功能说明 / Features

- **当前版本**：扩展版本已更新为 `v2.8`，弹窗右上角会显示版本标记。/ The extension is now `v2.8`, and the popup header shows the current version.
- **添加 DDL**：填写标题、日期、时间，点击“添加”。/ Add title/date/time and click “Add”.
- **简约会议卡片**：按届次合并日期，默认显示最近节点，展开后查看阶段和轮次；手动条目单独显示。/ One card per edition shows its next deadline; expand stages and rounds. Manual entries remain separate.
- **会议标签**：展开后的会议卡片默认显示已有的 CCF 等级和分类，可在设置 → 会议标签中开关显示或选择 CORE、TH-CPL、地点。此前关闭显示的选择会保留。旧条目缺少标签时，点击导入区搜索框加载推荐会议，会补全标题与截止时间唯一匹配的条目。/ Expanded conference cards show available CCF rank and category tags by default. Settings → Conference Tags controls visibility and optional CORE, TH-CPL, and place fields; saved opt-outs are preserved. Loading recommendations via the import search field fills missing tags only for unique title-and-deadline matches.
- **徽标提示**：工具栏图标显示最近一个 DDL 的剩余天数；增删改后立即更新，并在天数变化或到期时安排下一次更新，没有已确定日期的未来 DDL 时不安排角标更新。/ The badge shows the nearest days left, updates immediately when deadlines change, and schedules its next update when the day count changes or the deadline expires. Only confirmed upcoming dates trigger badge alarms.
- **移除条目**：展开会议后可移除单个节点或整届会议。开启同步时，移除整届或最后一个已保存节点会取消网站收藏。/ Expand a conference to remove one stage or the entire edition. With sync enabled, removing the edition or its last saved stage also removes the website star.
- **右键日历菜单**：在已有确切日期的条目上右键，可添加到 Google Calendar，或导出适用于 Apple / iCloud 的 `.ics` 文件。/ Right-click a card with a confirmed date to add it to Google Calendar or export an Apple / iCloud compatible `.ics` file.
- **双入口卡片**：新增截止日期和从 CCFDDL 导入改为一行两个入口卡片，点击后切换下方面板。/ Add DDL and Import from CCFDDL now appear as two side-by-side entry cards that switch the panel below.
- **导入推荐会议**：导入面板默认常驻显示，会优先显示已缓存会议，并在点击搜索框时获取最新推荐。/ The import panel stays visible by default, shows cached conferences first, and refreshes recommendations when the search field is focused.
- **官网直达**：从 CCFDDL 导入的会议会保留官网链接，加入“我的截止日期”后点击会议标题打开官网。/ Imported CCFDDL conferences retain their homepage links, and once added to "My DDLs" click its title to open the conference website.
- **底部工具栏**：中英切换和 CCFDDL 官网入口已移动到底部工具栏，右上角不再放操作项。/ Language switching and the CCFDDL website shortcut now live in the bottom toolbar instead of the top-right corner.
- **协作入口**：底部工具栏新增 GitHub 仓库链接，可直接打开项目主页参与开发。/ The bottom toolbar now includes a GitHub repository link so you can open the project page and contribute directly.
- **显示设置**：底部新增设置入口，可切换时间显示为 24 小时制或上午/下午 12 小时制。/ A new settings entry in the bottom bar lets you switch time display between 24-hour and 12-hour formats.
- **夜间模式**：设置 → 外观提供“跟随系统 / 浅色 / 深色”，默认跟随系统，系统外观变化时立即切换；手动选择会保存在本机。卡片、输入框、下拉列表和日历菜单均适配深色。/ Settings → Appearance offers System (default), Light, and Dark. System mode updates immediately with your system appearance; manual choices are saved locally. Cards, inputs, dropdowns, and calendar menus all support dark mode.
- **日期顺序**：设置面板新增日期顺序选项，可在“年月日”和“月日年”之间切换。/ The settings panel now includes a date-order option for switching between year/month/day and month/day/year.
- **底部贴边**：底部工具栏已固定贴到底边，去掉其下方的空白区域。/ The bottom utility bar is now anchored to the popup edge, removing the empty area beneath it.
- **底部更轻量**：底部工具栏进一步压缩为接近单行文字的样式，语言切换不再保留按钮感。/ The bottom utility bar is further compressed into a near single-line text-style row, and the language toggle no longer looks like a button.
- **启动误触保护**：弹窗刚打开时会短暂忽略导入入口的误触，避免工具栏点击把“从 CCFDDL 导入”意外点开。/ When the popup first opens, the import entry briefly ignores accidental clicks so the toolbar click does not unintentionally open "Import from CCFDDL".
- **原生弹窗**：点击工具栏图标会打开 Chrome 原生 popup，而不是独立窗口。/ Clicking the toolbar icon opens the native Chrome popup instead of a separate window.
- **双语日期选择器**：“新增截止日期”使用扩展自带的日历。日期提示、月份、星期、“清除”和“今天”随扩展语言切换。也可按设置中的“年月日”或“月日年”顺序手动输入，日期会保存在草稿中。/ The built-in date picker follows the extension language for the date hint, month, weekdays, Clear and Today. You can also type the date in your chosen order (`YYYY/MM/DD` or `MM/DD/YYYY`). The draft retains the date.
- **界面微调**：压缩了顶栏高度，并优化了导入区的搜索与提示布局。/ The header is more compact, and the import panel now uses a cleaner search-and-hint layout.
- **DDL 标题行调整**：数量显示在标题右侧，刷新按钮保持右对齐。/ The DDL header keeps the count beside the title while the Refresh button stays right-aligned.
- **弹窗图标更新**：顶部 28×28 图标使用 84×84 的 `chrome/icons/logo-popup.png`，兼顾高清屏；原始 logo 保留。/ The 28×28 header icon uses the 84×84 `chrome/icons/logo-popup.png` for high-density screens; the original logo is retained.
- **整体更紧凑**：统一压缩了表单、卡片、列表项和按钮的纵向间距。/ The form, cards, list rows, and buttons now use tighter vertical spacing overall.
- **操作更轻量**：新增表单提交成功后会自动收起，导入面板默认常驻，而推荐会议只在点击搜索框时自动加载。/ The add form closes after a successful submission, the import panel stays visible by default, and recommendations only auto-load when the search field is focused.
- **内部滚动优先**：尽量避免外层弹窗滚动，“我的 DDL”和推荐会议列表各自在内部滚动。/ The popup avoids outer scrolling as much as possible, with "My DDLs" and recommendations scrolling inside their own areas.
- **入口卡片稳定切换**：导入面板默认展开，再次点击导入卡片会收起它，点击新增卡片会先关闭导入面板。/ The import panel starts expanded, clicking the import card again collapses it, and clicking the add card closes the import panel first.
- **悬浮搜索选择器**：点击搜索会议输入框时，会自动加载并弹出悬浮的推荐会议列表。/ Clicking the conference search input auto-loads and opens a floating recommendation picker.
- **入口文案更紧凑**：顶部两个入口卡片的标题和说明文字现在居中显示，并进一步压缩了行高。/ The two top entry cards now center their title and helper text with tighter line height.
- **入口角标图标**：顶部两个入口卡片的图标移动到左上角，不再额外占用行高。/ The two top entry card icons now sit in the top-left corner without adding extra line height.
- **导入图标优化**：从 CCFDDL 导入入口的角标改为更简洁的搜索图标。/ The CCFDDL import entry badge now uses a cleaner search icon.
- **英文文案微调**：英文入口卡片的标题和说明文字做了缩短，减少不自然换行。/ The English entry-card title and helper copy were shortened to reduce awkward wrapping.
- **中文标题调整**：中文界面的“我的 DDL”改为“我的截止日期”。/ The Chinese "My DDLs" title was renamed to "我的截止日期".
- **导入提示文案**：搜索框下方增加了一行小字，提示点击搜索框可获取最新会议列表。/ A small helper line below the import search field explains that clicking it loads the latest conference list.
- **提示与刷新按钮微调**：导入区提示文字改为居中显示，“我的截止日期”的刷新按钮改为图标按钮。/ The import helper text is now centered, and the "My DDLs" refresh control now uses an icon button.
- **刷新图标与动效**：刷新按钮改为更常见的无底框 SVG 图标，并增加旋转动效表示已触发刷新。/ The refresh control now uses a more standard frameless SVG icon and spins briefly to indicate that refresh was triggered.

注：导入直接读取 CCFDDL 的 HTTPS YAML 数据源，失败时回退到中英文 ICS；任一 ICS 可用即可加载。每个请求最多等待 10 秒，避免数据源卡住时无法回退。

Note: Imports read the CCFDDL YAML dataset over HTTPS, then fall back to the Chinese and English ICS feeds. Either working feed is sufficient. Each request has a 10-second timeout so a stalled source can reach fallback.

## 数据存储 / Data

截止日期和偏好保存在 `chrome.storage.local`。可选同步会与 ccfddl.com 共享会议届次收藏，手动 DDL 不上传。同步账号、待处理操作与隐藏阶段保存在本地；断开同步保留本地数据和网站收藏。/ Deadlines and preferences use `chrome.storage.local`. Optional sync shares conference edition stars with ccfddl.com; manual deadlines are not uploaded. Sync account, pending operations and hidden stages are stored locally. Disconnecting retains local deadlines and website stars.

## 升级和保存恢复 / Upgrade and save recovery

更新源码后，在 `chrome://extensions/` 或 `edge://extensions/` 重新加载原安装项，再刷新 ccfddl.com 标签页。若添加或删除时提示“扩展后台未连接”，点击“重新加载扩展”后重新打开弹窗；不要卸载扩展。若无法确认保存结果，先刷新列表再重试，以免重复操作。/ After updating source files, reload the existing extension and refresh ccfddl.com tabs. If adding or deleting reports an unavailable background, click Reload extension and reopen the popup. Keep the existing installation. If a save cannot be confirmed, refresh the list before repeating it.

## 弹窗卡顿 / Popup troubleshooting

从 v2.4 起，时区设置按需初始化，日期格式器复用，并一次读取首屏所需的本地数据。读取超过 3 秒或失败时显示重试入口，不会自动清空截止日期。升级本地源码后，需要重新加载已解压的扩展程序才会生效；商店版本不会随源码修改自动更新。

Since v2.4, time-zone settings initialize on demand, date formatters are reused, and first-view data loads in one local-storage call. A read failure or 3-second timeout offers Retry without clearing saved deadlines. Reload an unpacked extension to apply source changes; the store build does not update automatically.

v2.5 将主题脚本延后执行，移除了首屏前同步读写的 `localStorage` 缓存；主题偏好通过 `chrome.storage.local` 异步加载，期间使用系统配色。这消除了一个可能的加载阻塞点，但尚未证明解决了长期运行后弹窗打不开的问题。

v2.5 defers the theme script and removes its synchronous `localStorage` cache. Theme preferences load asynchronously from `chrome.storage.local`, with system colors used while pending. This removes a possible loading blocker; it does not establish that the long-running popup failure is fixed.

角标已取消每分钟轮询，改为按下一次显示变化设置单次 alarm；安装、浏览器启动和 DDL 数据变化时会立即重算。工具栏小闹钟保留原版图标资源和绘制方式，大小与线条不变。[Chrome 可能延后 alarm，且 alarm 不会唤醒休眠设备](https://developer.chrome.com/docs/extensions/reference/api/alarms#device_sleep)；恢复后按当前时间重算角标。

后台本地读取超过 3 秒会判为失败；当前更新失败后安排 5 分钟后的单次重试，过时结果和过时错误不能覆盖新的角标或调度。

Badge updates now use a one-shot alarm at the next display change instead of one-minute polling. Installation, browser startup, and deadline changes trigger an immediate recalculation. The toolbar clock retains its original icon assets and drawing method, preserving its size and strokes. [Chrome may delay alarms, and alarms do not wake sleeping devices](https://developer.chrome.com/docs/extensions/reference/api/alarms#device_sleep); an alarm after resume recalculates using the current time.

Background local reads time out after 3 seconds. A failed current update schedules a one-shot retry after 5 minutes; stale results and errors cannot overwrite a newer badge or schedule.

首屏 logo 从 91,632 字节缩小为 5,745 字节；YAML/ICS 解析器移至本地 `conference-parser.js`，在弹窗首次请求会议数据时按需加载，同步后台也使用此解析器。v2.5 当时的资源修改将首屏 HTML、CSS、页面脚本和 logo 的合计大小从约 203 KB 降为 109 KB（减少约 46%）。这是文件体积统计，不代表实际启动耗时缩短了相同比例。

The first-view logo shrank from 91,632 to 5,745 bytes. YAML/ICS parsing moved to local `conference-parser.js`, loaded on demand by the popup and also used by the sync worker. In v2.5, these changes reduced the HTML, CSS, page scripts, and logo loaded on startup from about 203 KB to 109 KB (about 46%). File-size savings do not imply the same reduction in startup time.

页面内的分钟倒计时仍在可见时刷新；隐藏的备用标签页跳过定时读取，重新显示时立即刷新。/ Minute-level countdowns still refresh while the page is visible. A hidden fallback tab skips scheduled reads and refreshes immediately when shown again.

回归测试 / Regression tests (Node.js, no dependencies):

```sh
node chrome/tests/popup.test.mjs
node chrome/tests/theme.test.mjs
node chrome/tests/background.test.mjs
node chrome/tests/star-sync.test.mjs
node chrome/tests/release.test.mjs
```

弹窗开发者工具的 Console 中可查看各阶段计时 / In the popup DevTools Console, inspect startup timings:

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

在“从 CCFDDL 导入”中搜索会议和年份，例如 `ICCV2027` 或 `ICCV 2027`，点击“添加会议”。搜索和网站收藏同步都支持导入当年及以后标为 `TBD` 的会议。待定节点不显示倒计时、不计入角标，暂不支持导出日历。CCFDDL 公布日期后，卡片会在下次检查时更新并补齐同届新节点，无需重新添加。

In **Import CCFDDL**, search for an edition such as `ICCV2027` or `ICCV 2027`, then click **Add conference**. Search and optional star sync include `TBD` editions for the current year and later. Pending stages have no countdown, badge or calendar export. Once CCFDDL publishes dates, the next check updates the card and adds new stages for the same edition.

## 官网截止时间更新 / Official deadline updates

打开插件、点击“我的截止日期”旁的刷新按钮，或后台每 6 小时检查时，会直接读取官网公开会议数据，更新已保存卡片的截止时间（含时区变动）。无需登录、开启收藏同步或保留网站标签页。同步静默进行，更新后倒计时及工具栏徽标会跟随本地数据重新计算。

旧版导入条目会按会议标题、届次、阶段和会议链接唯一匹配并补上关联 ID；缺少年份的 ICS 条目只有在标题和链接唯一匹配时才关联。无法唯一匹配、官网不再提供日期或请求失败时保留原值。手动新增条目不自动更新时间。日期刷新不会恢复已移除的节点或会议。

Opening the popup, clicking Refresh beside My DDLs, or the six-hour background check fetches the public official catalog and updates saved deadlines, including timezone changes. No login, star sync, or open website tab is needed. Deadline sync runs silently; countdowns and the toolbar badge recalculate from the updated local data.

Legacy imports acquire edition/stage IDs only when their title and conference URL uniquely match the catalog. Yearless ICS entries also require a unique match. Ambiguous or unavailable dates and failed requests retain saved values. Newly created manual entries are not changed. Deadline refresh skips stages and editions you removed.

## CCFDDL 收藏同步 / CCFDDL star sync

v2.6 增加可选同步：点击“我的截止日期”右侧的小账号图标，已有已登录的网站标签页时直接连接，否则在打开的 ccfddl.com 页面登录 GitHub，并保留该标签页。首次合并收藏，此后自动同步；现有刷新按钮同时刷新截止日期和收藏。再次点击图标直接刷新，悬停可查看状态，没有弹出菜单。取消设置中的“同步网站收藏”即可断开。网站星标可能需要刷新页面才显示。手动 DDL 不上传，断开不删除本地数据或网站收藏，但会取消待同步操作。每届会议可对应多个阶段，删除最后一条关联 DDL 才取消星标。旧版条目经时间刷新仍无法关联时，请从最新会议列表重新添加以关联。账号切换会暂停同步，需要断开后重新连接。

v2.6 adds optional sync through the small account icon beside My DDLs. A signed-in CCFDDL tab connects immediately; otherwise sign in with GitHub on the website that opens and keep the tab open. First sync merges stars, then runs automatically. The existing refresh button also refreshes stars; click the account icon to refresh directly, or hover for status. There is no account menu. Uncheck Sync website stars in Settings to disconnect. Reload the website to see extension changes. Manual deadlines stay local. Disconnect preserves local entries and website stars but discards pending changes. Removing the last deadline for an edition unstars it. Re-add legacy entries from the current catalog if deadline refresh cannot uniquely associate their edition IDs. Account changes pause sync until you explicitly reconnect.

`site-sync.js` uses only the site's existing `/api/bootstrap`, `/api/stars/:id` and conference catalog endpoints. The service worker serializes local writes and sync, persists retries, and checks the signed-in account before writes. It never reads cookies or stores GitHub tokens. Local sync metadata includes the GitHub login, pending edition IDs, excluded stages and last sync status. No new permission is requested; the content script matches only `https://ccfddl.com/*`.

Run `node chrome/tests/star-sync.test.mjs` for sync and catalog regression coverage.

Run `PLAYWRIGHT_MODULE=/path/to/playwright-core node chrome/tests/deadline-sync-browser.cjs` for a real Chrome extension check in a disposable profile (Chrome 155 or another build supporting `Extensions.loadUnpacked`; set `CHROME_PATH` on non-macOS systems). It checks legacy imports, TBD search and tracking, calendar actions, badge updates, offline retention and the background alarm without accessing personal browser data.

### 合并会议卡片 / Grouped conference cards

同一届会议的节点在导入列表和“我的 DDL”中合并为一张卡片。默认以两行显示会议名、倒计时、最近节点和日期；点击右上角箭头展开各阶段和不同投稿轮次。悬停节点或通过键盘聚焦可显示日历及移除图标，触摸设备直接显示这些操作。会议标签和整届移除放在展开区底部。节点到期后自动切换到下一项；展开状态在本次弹窗的刷新中保留。“添加会议”一次添加该届所有可导入节点；“移除会议”移除整届并在开启同步时取消网站星标。仅按明确的会议届次 ID 分组，不会按相似标题合并手动 DDL 或不同年份。

Both import results and My DDLs show one card per explicit conference edition ID. The two-line card shows the conference name, countdown and next date. Use the top-right arrow to expand individual stages and rounds. Calendar and remove icons appear on hover or keyboard focus (always visible on touch devices); conference tags and the whole-edition removal action sit at the bottom of the expanded view. The next date advances automatically, and expansion survives refreshes within the open popup. Add conference imports the edition's available dates together; Remove conference removes the edition and unstars it when sync is enabled. Manual entries and different years remain separate.

## 发布包 / Release package

在仓库根目录执行 `python3 scripts/package-extension.py`，生成 `dist/ccf-ddl-tracker-v2.8.0.zip`。安装包根目录包含 manifest 与运行所需资源，不包含测试、文档或网站。/ Run `python3 scripts/package-extension.py` from the repository root to build `dist/ccf-ddl-tracker-v2.8.0.zip`. It contains the manifest and runtime resources, excluding tests, docs and the website.

完整更新说明 / Full release notes: [v2.8.0](../releases/v2.8.0.md).
