// Navigation-to-script timing includes delays before our initialization runs.
// It does not measure the earlier toolbar click or when Chrome shows the window.
performance.mark("ccf-popup-script-start");
performance.measure("ccf-popup-document-to-script", { start: 0, end: "ccf-popup-script-start" });
document.addEventListener("DOMContentLoaded", () => {
  performance.mark("ccf-popup-dom-ready");
  performance.measure("ccf-popup-document-to-dom", { start: 0, end: "ccf-popup-dom-ready" });
  // Let Chrome measure the preferred height for one layout without blocking startup.
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => { delete document.documentElement.dataset.sizing; });
  });
}, { once: true });

const STORAGE_KEY = "deadlines";
const MS_PER_MINUTE = 60 * 1000;
const MS_PER_DAY = 24 * 60 * MS_PER_MINUTE;
const MS_PER_WEEK = 7 * MS_PER_DAY;
const STARTUP_CLICK_GUARD_MS = 300;
const STORAGE_READ_TIMEOUT_MS = 3000;
const CONFERENCE_FETCH_TIMEOUT_MS = 10000;
const STAR_COUNT_TIMEOUT_MS = 5000;
const CONFERENCE_PARSER_TIMEOUT_MS = 3000;
const MAX_CACHED_FORMATTERS = 128;
const CONTEXT_MENU_MARGIN_PX = 8;
const CALENDAR_EVENT_DURATION_MINUTES = 1;
const TIME_FORMAT_STORAGE_KEY = "timeFormat";
const DATE_ORDER_STORAGE_KEY = "dateOrder";
const TIMEZONE_STORAGE_KEY = "displayTimezone";
const PRECISE_COUNTDOWN_STORAGE_KEY = "preciseCountdown";
const CARD_INFO_STORAGE_KEY = "cardInfo";
const CARD_INFO_FIELDS_STORAGE_KEY = "cardInfoFields";
const ACTIVE_PANEL_STORAGE_KEY = "activePanel";
const ADD_FORM_DRAFT_STORAGE_KEY = "addFormDraft";
const DEFAULT_CARD_INFO_FIELDS = {
  ccf: true,
  sub: true,
  core: false,
  thcpl: false,
  place: false,
};
const DEFAULT_TIME_ZONE = "Asia/Shanghai";
const STANDARD_TIME_ZONE_OPTIONS = [
  { value: "UTC", group: "featured", zh: "协调世界时", en: "Coordinated Universal Time" },
  { value: "Etc/GMT+12", group: "featured", zh: "AOE - 全球最晚时区", en: "AOE - Anywhere on Earth" },
  { value: DEFAULT_TIME_ZONE, group: "featured", zh: "中国 - 上海", en: "China - Shanghai" },
  { value: "America/Los_Angeles", group: "featured", zh: "美国 - 洛杉矶", en: "United States - Los Angeles" },
  { value: "America/New_York", group: "featured", zh: "美国 - 纽约", en: "United States - New York" },
  { value: "Europe/London", group: "featured", zh: "英国 - 伦敦", en: "United Kingdom - London" },
  { value: "Europe/Berlin", group: "featured", zh: "德国 - 柏林", en: "Germany - Berlin" },
  { value: "Asia/Tokyo", group: "featured", zh: "日本 - 东京", en: "Japan - Tokyo" },
  { value: "Australia/Sydney", group: "featured", zh: "澳大利亚 - 悉尼", en: "Australia - Sydney" },
  { value: "Asia/Hong_Kong", group: "asia_pacific", zh: "中国香港 - 香港", en: "Hong Kong - Hong Kong" },
  { value: "Asia/Singapore", group: "asia_pacific", zh: "新加坡 - 新加坡", en: "Singapore - Singapore" },
  { value: "Asia/Seoul", group: "asia_pacific", zh: "韩国 - 首尔", en: "South Korea - Seoul" },
  { value: "Asia/Taipei", group: "asia_pacific", zh: "中国台湾 - 台北", en: "Taiwan - Taipei" },
  { value: "Asia/Kolkata", group: "asia_pacific", zh: "印度 - 加尔各答", en: "India - Kolkata" },
  { value: "Asia/Bangkok", group: "asia_pacific", zh: "泰国 - 曼谷", en: "Thailand - Bangkok" },
  { value: "Asia/Ho_Chi_Minh", group: "asia_pacific", zh: "越南 - 胡志明市", en: "Vietnam - Ho Chi Minh City" },
  { value: "Asia/Jakarta", group: "asia_pacific", zh: "印度尼西亚 - 雅加达", en: "Indonesia - Jakarta" },
  { value: "Asia/Manila", group: "asia_pacific", zh: "菲律宾 - 马尼拉", en: "Philippines - Manila" },
  { value: "Asia/Kuala_Lumpur", group: "asia_pacific", zh: "马来西亚 - 吉隆坡", en: "Malaysia - Kuala Lumpur" },
  { value: "Asia/Dubai", group: "asia_pacific", zh: "阿联酋 - 迪拜", en: "United Arab Emirates - Dubai" },
  { value: "Australia/Melbourne", group: "asia_pacific", zh: "澳大利亚 - 墨尔本", en: "Australia - Melbourne" },
  { value: "Pacific/Auckland", group: "asia_pacific", zh: "新西兰 - 奥克兰", en: "New Zealand - Auckland" },
  { value: "Europe/Lisbon", group: "europe_africa", zh: "葡萄牙 - 里斯本", en: "Portugal - Lisbon" },
  { value: "Europe/Paris", group: "europe_africa", zh: "法国 - 巴黎", en: "France - Paris" },
  { value: "Europe/Madrid", group: "europe_africa", zh: "西班牙 - 马德里", en: "Spain - Madrid" },
  { value: "Europe/Rome", group: "europe_africa", zh: "意大利 - 罗马", en: "Italy - Rome" },
  { value: "Europe/Amsterdam", group: "europe_africa", zh: "荷兰 - 阿姆斯特丹", en: "Netherlands - Amsterdam" },
  { value: "Europe/Zurich", group: "europe_africa", zh: "瑞士 - 苏黎世", en: "Switzerland - Zurich" },
  { value: "Europe/Warsaw", group: "europe_africa", zh: "波兰 - 华沙", en: "Poland - Warsaw" },
  { value: "Europe/Stockholm", group: "europe_africa", zh: "瑞典 - 斯德哥尔摩", en: "Sweden - Stockholm" },
  { value: "Europe/Helsinki", group: "europe_africa", zh: "芬兰 - 赫尔辛基", en: "Finland - Helsinki" },
  { value: "Europe/Istanbul", group: "europe_africa", zh: "土耳其 - 伊斯坦布尔", en: "Turkey - Istanbul" },
  { value: "Europe/Moscow", group: "europe_africa", zh: "俄罗斯 - 莫斯科", en: "Russia - Moscow" },
  { value: "Africa/Johannesburg", group: "europe_africa", zh: "南非 - 约翰内斯堡", en: "South Africa - Johannesburg" },
  { value: "Africa/Nairobi", group: "europe_africa", zh: "肯尼亚 - 内罗毕", en: "Kenya - Nairobi" },
  { value: "Pacific/Honolulu", group: "americas", zh: "美国 - 檀香山", en: "United States - Honolulu" },
  { value: "America/Anchorage", group: "americas", zh: "美国 - 安克雷奇", en: "United States - Anchorage" },
  { value: "America/Denver", group: "americas", zh: "美国 - 丹佛", en: "United States - Denver" },
  { value: "America/Phoenix", group: "americas", zh: "美国 - 菲尼克斯", en: "United States - Phoenix" },
  { value: "America/Chicago", group: "americas", zh: "美国 - 芝加哥", en: "United States - Chicago" },
  { value: "America/Toronto", group: "americas", zh: "加拿大 - 多伦多", en: "Canada - Toronto" },
  { value: "America/Halifax", group: "americas", zh: "加拿大 - 哈利法克斯", en: "Canada - Halifax" },
  { value: "America/Vancouver", group: "americas", zh: "加拿大 - 温哥华", en: "Canada - Vancouver" },
  { value: "America/Mexico_City", group: "americas", zh: "墨西哥 - 墨西哥城", en: "Mexico - Mexico City" },
  { value: "America/Bogota", group: "americas", zh: "哥伦比亚 - 波哥大", en: "Colombia - Bogota" },
  { value: "America/Lima", group: "americas", zh: "秘鲁 - 利马", en: "Peru - Lima" },
  { value: "America/Santiago", group: "americas", zh: "智利 - 圣地亚哥", en: "Chile - Santiago" },
  { value: "America/Sao_Paulo", group: "americas", zh: "巴西 - 圣保罗", en: "Brazil - Sao Paulo" },
  { value: "America/Argentina/Buenos_Aires", group: "americas", zh: "阿根廷 - 布宜诺斯艾利斯", en: "Argentina - Buenos Aires" },
];
const STANDARD_TIME_ZONE_MAP = new Map(STANDARD_TIME_ZONE_OPTIONS.map((option) => [option.value, option]));
const CCF_SUBJECT_LABELS = {
  DS: { zh: "体系结构 / 并行 / 存储", en: "Architecture / Parallel / Storage" },
  NW: { zh: "计算机网络", en: "Network System" },
  SC: { zh: "网络与信息安全", en: "Security" },
  SE: { zh: "软件工程 / 系统 / 程序设计", en: "Software / System / Programming" },
  DB: { zh: "数据库 / 数据挖掘 / 信息检索", en: "Database / Mining / IR" },
  CT: { zh: "计算理论", en: "Computing Theory" },
  CG: { zh: "计算机图形学", en: "Graphics" },
  AI: { zh: "人工智能", en: "Artificial Intelligence" },
  HI: { zh: "人机交互", en: "Human-Computer Interaction" },
  MX: { zh: "交叉 / 综合 / 新兴", en: "Interdiscipline / Emerging" },
};

const form = document.getElementById("deadline-form");
const titleInput = document.getElementById("title");
const datePicker = createDatePicker();
const timeInput = document.getElementById("time");
const cardLinkInput = document.getElementById("card-link");
const timeZoneNote = document.getElementById("timezone-note");
const listEl = document.getElementById("deadline-list");
const emptyEl = document.getElementById("empty-state");
const emptyAction = document.getElementById("empty-action");
const workspace = document.getElementById("workspace");
const tracker = document.getElementById("tracker");
const agendaPanel = document.getElementById("agenda");
const agendaToggle = document.getElementById("show-agenda");
const zoneShortcut = document.getElementById("zone-shortcut");
const wideScreen = window.matchMedia?.("(min-width: 760px)");
const filters = document.getElementById("filters");
const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
const clearDay = document.getElementById("clear-day");
const closeSearch = document.getElementById("close-search");
const addActionBtn = document.getElementById("show-add-panel");
const importActionBtn = document.getElementById("show-import-panel");
const addPanel = document.getElementById("add-panel");
const importPanel = document.getElementById("import-panel");
const ccfddlSearchInput = document.getElementById("ccfddl-search");
const ccfddlDropdown = document.getElementById("ccfddl-dropdown");
const importOrder = document.getElementById("import-order");
const importOrderButtons = importOrder.querySelectorAll("button");
const importTotal = document.getElementById("import-total");
const importStale = document.getElementById("import-stale");
const refreshImportBtn = document.getElementById("refresh-import");
const ccfddlList = document.getElementById("ccfddl-list");
const ccfddlEmpty = document.getElementById("ccfddl-empty");
const langToggle = document.getElementById("lang-toggle");
const settingsToggle = document.getElementById("settings-toggle");
const settingsPanel = document.getElementById("settings-panel");
const refreshDeadlinesBtn = document.getElementById("refresh-deadlines");
const refreshFeedback = document.getElementById("refresh-feedback");
const timeFormatInputs = Array.from(document.querySelectorAll('input[name="time-format"]'));
const dateOrderInputs = Array.from(document.querySelectorAll('input[name="date-order"]'));
const timeZoneSelect = document.getElementById("timezone-select");
const preciseCountdownToggle = document.getElementById("precise-countdown-toggle");
const cardInfoToggle = document.getElementById("card-info-toggle");
const cardInfoFieldInputs = Array.from(document.querySelectorAll('input[name="card-info-field"]'));
const deadlineContextMenu = document.getElementById("deadline-context-menu");
const contextMenuButtons = Array.from(document.querySelectorAll("[data-context-action]"));
const popupStatus = document.getElementById("popup-status");
const popupStatusMessage = document.getElementById("popup-status-message");
const popupRetryBtn = document.getElementById("popup-retry");

let ccfddlItems = [];
let catalogFromCache = false;
let catalogStartedAt = null;
const importSearchIndex = new WeakMap();
let importRenderFrame = null;
let selectedImportOrder = "popular";
let publicStarCounts = new Map();
let countsStartedAt = null;
let isLoadingStars = false;
let savedDeadlines = [];
let activeFilter = "all";
let selectedDay = "";
let agenda;
let isAgendaOpen = false;
let currentLang = "zh";
const LANG_STORAGE_KEY = "language";
let currentTimeFormat = "24h";
let currentDateOrder = "ymd";
let currentTimeZone = DEFAULT_TIME_ZONE;
let isPreciseCountdownEnabled = true;
let isCardInfoEnabled = true;
let currentCardInfoFields = { ...DEFAULT_CARD_INFO_FIELDS };
let refreshTimer = null;
let homeRefreshing = false;
let refreshFeedbackTimer = null;
let searchFeedbackTimer = null;
let isAddFormExpanded = false;
let isCcfddlExpanded = false;
let isCcfddlDropdownOpen = false;
let isCcfddlLoading = false;
let isSettingsOpen = false;
let activeContextDeadline = null;
const expandedGroups = new Set();
const popupOpenedAt = performance.now();
const timeZoneSupportCache = new Map();
const dateTimeFormatterCache = new Map();
let availableTimeZones = null;
let popupInitialization = null;
let deadlineLoadPromise = null;
let conferenceParserLoadPromise = null;
let isPopupReady = false;

const translations = {
  zh: {
    title: "CCF DDL Tracker",
    logo_hint: "一键添加和管理你的截止日期，徽标显示最近的剩余天数",
    open: "打开 CCFDDL",
    contribute: "共同开发",
    github_repo: "GitHub 仓库",
    official_site: "插件主页",
    add_section: "新增截止日期",
    add_manual: "手动添加",
    back: "返回",
    cancel: "取消",
    close_search: "关闭搜索",
    filter_label: "筛选截止日期",
    filter_all: "全部",
    filter_week: "7 天内",
    filter_pending: "待定",
    agenda_title: "截止日历",
    legend_urgent: "不足 1 天",
    legend_week: "1–6 天",
    legend_upcoming: "7 天及以上",
    agenda_hint: "选择日期查看当天的截止节点。",
    all_dates: "全部日期",
    empty_hint: "搜索会议即可导入，也可以手动添加。",
    empty_week: "未来 7 天没有截止日期",
    empty_pending: "暂无时间待定的会议",
    empty_past: "暂无已结束的截止日期",
    empty_day: "当天没有截止日期",
    no_results: "未找到匹配的会议，试试其他简称或年份。",
    title_label: "标题",
    title_placeholder: "例如：论文终稿提交",
    date_label: "日期",
    choose_date: "选择日期",
    date_hint_ymd: "年/月/日",
    date_hint_mdy: "月/日/年",
    date_error: (format) => `请按${format}输入有效日期`,
    previous_month: "上个月",
    next_month: "下个月",
    weekdays: ["日", "一", "二", "三", "四", "五", "六"],
    clear_date: "清除",
    today: "今天",
    time_label: "时间",
    link_label: "卡片链接（选填）",
    link_placeholder: "https://",
    add_button: "添加",
    import_section: "从 CCFDDL 导入",
    import_order: "会议排序方式",
    import_total: (count) => `共 ${count} 届`,
    refresh_import: "刷新会议资料和收藏数",
    refresh_catalog: "会议目录",
    refresh_counts: "公开收藏数",
    refresh_local: "本地截止日期",
    refresh_stars: "个人收藏",
    refresh_failed: (sources) => `${sources.join("、")}未能刷新，请稍后重试。`,
    refresh_open_website: "截止日期已刷新。点账号图标打开 CCFDDL 同步收藏。",
    refresh_sign_in: "截止日期已刷新。请登录 CCFDDL 同步收藏。",
    refresh_pending: "截止日期已刷新。还有部分收藏等待同步。",
    refresh_account_changed: "网站账号已变更，请在设置中重新连接收藏。",
    most_starred: "最多收藏",
    due_soon: "最近截止",
    star_count: (count) => `CCFDDL 收藏数 ${count}`,
    loading: "加载中...",
    popup_loading: "正在读取已保存的截止日期...",
    popup_load_failed: "读取本地数据失败，请重试。已保存的数据不会被清空。",
    popup_save_failed: "无法确认保存结果，请刷新列表后再试。",
    popup_background_unavailable: "扩展后台未连接，请重新加载扩展后再试。已有数据会保留。",
    reload_extension: "重新加载扩展",
    retry: "重试",
    search_placeholder: "搜索并导入 CCFDDL 会议",
    import_empty: "推荐会议会显示在这里",
    my_section: "我的截止日期",
    context_hint: "右键列表中的日期可添加到日历。",
    empty_state: "还没有添加任何截止日期",
    refresh_button: "刷新",
    refresh_official: "刷新截止日期、会议资料、收藏数和新闻",
    refresh_done: "刷新完成",
    news_enabled: "显示会议新闻",
    news_title: "会议新闻",
    news_next: "下一条新闻",
    news_pause: "暂停新闻轮播",
    news_resume: "继续新闻轮播",
    settings_button: "设置",
    settings_title: "设置",
    theme_label: "外观",
    theme_system: "跟随系统",
    theme_light: "浅色",
    theme_dark: "深色",
    accent_label: "主题色",
    accent_blue: "经典蓝",
    accent_ocean: "海洋蓝",
    accent_teal: "松石青",
    accent_violet: "鸢尾紫",
    accent_berry: "莓果粉",
    accent_graphite: "石墨灰",
    timezone_label: "显示时区",
    timezone_switch: "切换时区",
    timezone_search: "搜索城市或时区",
    timezone_empty: "未找到匹配的时区",
    timezone_group_featured: "常用",
    timezone_group_asia_pacific: "亚太",
    timezone_group_europe_africa: "欧洲 / 非洲",
    timezone_group_americas: "美洲",
    timezone_group_custom: "当前保存的时区",
    time_format_label: "时间显示",
    time_format_24h: "24 小时制",
    time_format_12h: "12 小时制",
    date_order_label: "日期顺序",
    date_order_ymd: "年月日",
    date_order_mdy: "月日年",
    countdown_precise: "倒计时显示小时和分钟",
    card_info_show: "显示会议标签",
    card_info_field_ccf: "CCF 等级",
    card_info_field_sub: "CCF 分类",
    card_info_field_core: "CORE 等级",
    card_info_field_thcpl: "TH-CPL 等级",
    card_info_field_place: "地点",
    open_site: "打开卡片链接",
    add_item: "添加",
    delete_item: "删除",
    icon_label: "图标",
    add_time_stage: "添加时间节点",
    stage_number: (n) => "节点 " + n,
    stage_placeholder: "节点名称，例如初稿",
    original_stage: "原截止日期",
    append_stage: "添加节点",
    remove_card: "移除",
    remove_card_hint: (title) => `移除「${title}」及其所有节点`,
    remove_stage: "移除节点",
    add_conference: "添加会议",
    already_added: "已添加",
    reimport: "重新导入会议",
    conference_next: "接下来",
    conference_finished: "本届已无待办节点",
    conference_tracking: "公布后自动更新",
    stage_tbd: "TBD（时间待定）",
    stage_finished: "已结束",
    stage_abstract: "摘要提交",
    stage_paper: "论文投稿",
    stage_rebuttal: "Rebuttal 提交",
    stage_decision: "录用通知",
    conference_round: (round) => `第 ${round} 轮`,
    conference_dates: (count) => `${count} 个节点`,
    conference_expand: (count) => `查看 ${count} 个时间节点`,
    conference_collapse: (count) => `收起 ${count} 个时间节点`,
    calendar_menu_title: "添加到日历",
    calendar_menu_google: "添加到 Google Calendar",
    calendar_menu_apple: "添加到 Apple / iCloud 日历（.ics）",
    calendar_menu_ics: "下载 ICS 文件",
    under_day: "不足 1 天",
    under_minute: "不足 1 分钟",
    remaining_precise: ({ days, hours, minutes }) => {
      if (!days && !hours && !minutes) return "剩余不足 1 分钟";
      const parts = [];
      if (days > 0) parts.push(`${days} 天`);
      if (days > 0 || hours > 0) parts.push(`${hours} 小时`);
      parts.push(`${minutes} 分钟`);
      return `剩余 ${parts.join(" ")}`;
    },
    calendar_description: ({ formattedDate, metadata, url }) => {
      const lines = ["由 CCF DDL Tracker 导出", `截止时间：${formattedDate}`];
      if (metadata) {
        lines.push(`会议信息：${metadata}`);
      }
      if (url) {
        lines.push(`卡片链接：${url}`);
      }
      return lines.join("\n");
    },
    load_failed: "加载失败，请稍后重试",
    invalid_date: "无效日期",
    timezone_note: (label) => `按当前时区保存：${label}`,
  },
  en: {
    title: "CCF DDL Tracker",
    logo_hint: "Add and manage your deadlines in one click, and show the nearest days left",
    open: "Open CCFDDL",
    contribute: "Contribute",
    github_repo: "GitHub repository",
    official_site: "Website",
    add_section: "Add a deadline",
    add_manual: "Add manually",
    back: "Back",
    cancel: "Cancel",
    close_search: "Close search",
    filter_label: "Filter deadlines",
    filter_all: "All",
    filter_week: "Next 7 days",
    filter_pending: "TBD",
    agenda_title: "Deadline calendar",
    legend_urgent: "Under 24h",
    legend_week: "1–6 days",
    legend_upcoming: "7+ days",
    agenda_hint: "Select a date to see its deadlines.",
    all_dates: "All dates",
    empty_hint: "Import a conference or add your own deadline.",
    empty_week: "No deadlines in the next 7 days",
    empty_pending: "No dates awaiting confirmation",
    empty_past: "No past deadlines",
    empty_day: "No deadlines on this date",
    no_results: "No matches. Try another conference name or year.",
    title_label: "Title",
    title_placeholder: "e.g., Camera-ready submission",
    date_label: "Date",
    choose_date: "Choose date",
    date_hint_ymd: "YYYY/MM/DD",
    date_hint_mdy: "MM/DD/YYYY",
    date_error: (format) => `Enter a valid date in ${format} format.`,
    previous_month: "Previous month",
    next_month: "Next month",
    weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    clear_date: "Clear",
    today: "Today",
    time_label: "Time",
    link_label: "Link (optional)",
    link_placeholder: "https://",
    add_button: "Add",
    import_section: "Import CCFDDL",
    import_order: "Conference order",
    import_total: (count) => `${count} ${count === 1 ? "edition" : "editions"}`,
    refresh_import: "Refresh conference details and star counts",
    refresh_catalog: "conference catalog",
    refresh_counts: "public star counts",
    refresh_local: "saved deadlines",
    refresh_stars: "personal stars",
    refresh_failed: (sources) => `Could not refresh ${sources.join(", ")}. Try again later.`,
    refresh_open_website: "Dates updated. Open CCFDDL to sync stars.",
    refresh_sign_in: "Dates updated. Sign in to CCFDDL to sync stars.",
    refresh_pending: "Dates updated. Some stars are still waiting to sync.",
    refresh_account_changed: "CCFDDL account changed. Reconnect in Settings.",
    most_starred: "Most starred",
    due_soon: "Due soon",
    star_count: (count) => `${count} ${count === 1 ? "star" : "stars"} on CCFDDL`,
    loading: "Loading...",
    popup_loading: "Loading saved deadlines...",
    popup_load_failed: "Could not load local data. Retry; your saved data has not been cleared.",
    popup_save_failed: "Could not confirm the save. Refresh the list before trying again.",
    popup_background_unavailable: "The extension background is unavailable. Reload the extension and try again. Saved data will be kept.",
    reload_extension: "Reload extension",
    retry: "Retry",
    search_placeholder: "Search CCFDDL",
    import_empty: "Recommended conferences will appear here",
    my_section: "My deadlines",
    context_hint: "Right-click a date in the list to export it.",
    empty_state: "No deadlines yet",
    refresh_button: "Refresh",
    refresh_official: "Refresh deadlines, conference details, star counts and news",
    refresh_done: "Refresh complete",
    news_enabled: "Show conference news",
    news_title: "Conference news",
    news_next: "Next headline",
    news_pause: "Pause headlines",
    news_resume: "Resume headlines",
    settings_button: "Settings",
    settings_title: "Settings",
    theme_label: "Appearance",
    theme_system: "System",
    theme_light: "Light",
    theme_dark: "Dark",
    accent_label: "Accent",
    accent_blue: "Classic blue",
    accent_ocean: "Ocean",
    accent_teal: "Teal",
    accent_violet: "Iris",
    accent_berry: "Berry",
    accent_graphite: "Graphite",
    timezone_label: "Time zone",
    timezone_switch: "Change time zone",
    timezone_search: "Search cities or time zones",
    timezone_empty: "No matching time zones",
    timezone_group_featured: "Featured",
    timezone_group_asia_pacific: "Asia-Pacific",
    timezone_group_europe_africa: "Europe / Africa",
    timezone_group_americas: "Americas",
    timezone_group_custom: "Saved Time Zone",
    time_format_label: "Time Format",
    time_format_24h: "24-hour clock",
    time_format_12h: "12-hour clock",
    date_order_label: "Date Order",
    date_order_ymd: "Year / Month / Day",
    date_order_mdy: "Month / Day / Year",
    countdown_precise: "Show hours and minutes in countdowns",
    card_info_show: "Show conference tags",
    card_info_field_ccf: "CCF rank",
    card_info_field_sub: "CCF category",
    card_info_field_core: "CORE rank",
    card_info_field_thcpl: "TH-CPL rank",
    card_info_field_place: "Place",
    open_site: "Open card link",
    add_item: "Add",
    delete_item: "Delete",
    icon_label: "Icon",
    add_time_stage: "Add another stage",
    stage_number: (n) => "Stage " + n,
    stage_placeholder: "Stage name, e.g. First draft",
    original_stage: "Original deadline",
    append_stage: "Add stage",
    remove_card: "Remove",
    remove_card_hint: (title) => `Remove ${title} and all its stages`,
    remove_stage: "Remove date",
    add_conference: "Add conference",
    already_added: "Added",
    reimport: "Reimport conference",
    conference_next: "Next",
    conference_finished: "No upcoming dates",
    conference_tracking: "Updates when announced",
    stage_tbd: "TBD (to be announced)",
    stage_finished: "Past",
    stage_abstract: "Abstract submission",
    stage_paper: "Paper submission",
    stage_rebuttal: "Rebuttal submission",
    stage_decision: "Final decisions",
    conference_round: (round) => `Round ${round}`,
    conference_dates: (count) => `${count} ${count === 1 ? "date" : "dates"}`,
    conference_expand: (count) => `View ${count} dates`,
    conference_collapse: (count) => `Hide ${count} dates`,
    calendar_menu_title: "Add to Calendar",
    calendar_menu_google: "Add to Google Calendar",
    calendar_menu_apple: "Apple / iCloud Calendar (.ics)",
    calendar_menu_ics: "Download ICS file",
    under_day: "<1d",
    under_minute: "<1m",
    remaining_precise: ({ days, hours, minutes }) => {
      if (!days && !hours && !minutes) return "Less than a minute left";
      const parts = [];
      if (days > 0) parts.push(`${days}d`);
      if (days > 0 || hours > 0) parts.push(`${hours}h`);
      parts.push(`${minutes}m`);
      return `${parts.join(" ")} left`;
    },
    calendar_description: ({ formattedDate, metadata, url }) => {
      const lines = ["Exported from CCF DDL Tracker", `Deadline: ${formattedDate}`];
      if (metadata) {
        lines.push(`Conference info: ${metadata}`);
      }
      if (url) {
        lines.push(`Card link: ${url}`);
      }
      return lines.join("\n");
    },
    load_failed: "Failed to load, please try again",
    invalid_date: "Invalid date",
    timezone_note: (label) => `Saved in selected time zone: ${label}`,
  },
};

function getDateTimeFormatter(locale, options) {
  const key = JSON.stringify([locale, options]);
  if (!dateTimeFormatterCache.has(key)) {
    const formatter = new Intl.DateTimeFormat(locale, options);
    if (dateTimeFormatterCache.size >= MAX_CACHED_FORMATTERS) {
      dateTimeFormatterCache.delete(dateTimeFormatterCache.keys().next().value);
    }
    dateTimeFormatterCache.set(key, formatter);
  }
  return dateTimeFormatterCache.get(key);
}

function getAvailableTimeZones() {
  // Only validate the full menu when settings are actually opened.
  if (!availableTimeZones) {
    availableTimeZones = STANDARD_TIME_ZONE_OPTIONS.map(({ value }) => value).filter(isSupportedTimeZone);
  }
  return availableTimeZones;
}

function t(key, fallback = "") {
  const entry = translations[currentLang]?.[key];
  if (typeof entry === "function") return entry;
  return entry ?? fallback;
}

function getLocale() {
  return currentLang === "en" ? "en-US" : "zh-CN";
}

function isSupportedTimeZone(timeZone) {
  if (typeof timeZone !== "string" || !timeZone.trim()) return false;
  if (!timeZoneSupportCache.has(timeZone)) {
    try {
      getDateTimeFormatter("en-US", { timeZone });
      timeZoneSupportCache.set(timeZone, true);
    } catch {
      timeZoneSupportCache.set(timeZone, false);
    }
  }
  return timeZoneSupportCache.get(timeZone);
}

function sanitizeTimeZone(timeZone) {
  if (isSupportedTimeZone(timeZone)) {
    return timeZone;
  }
  return DEFAULT_TIME_ZONE;
}

function getRenderableTimeZoneOptions(selectedTimeZone) {
  const supported = getAvailableTimeZones();
  const options = STANDARD_TIME_ZONE_OPTIONS.filter(({ value }) => supported.includes(value));

  if (
    selectedTimeZone &&
    isSupportedTimeZone(selectedTimeZone) &&
    !options.some(({ value }) => value === selectedTimeZone)
  ) {
    options.push({
      value: selectedTimeZone,
      group: "custom",
      zh: `自定义 - ${formatTimeZoneIdentifier(selectedTimeZone)}`,
      en: `Custom - ${formatTimeZoneIdentifier(selectedTimeZone)}`,
    });
  }

  return options;
}

function getTimeZoneNamePart(locale, timeZone, timeZoneName) {
  try {
    return (
      getDateTimeFormatter(locale, {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        timeZoneName,
      })
        .formatToParts(new Date())
        .find((part) => part.type === "timeZoneName")?.value || ""
    );
  } catch (error) {
    return "";
  }
}

function formatTimeZoneIdentifier(timeZone) {
  return timeZone
    .split("/")
    .map((part) => part.replace(/_/g, " "))
    .join(" / ");
}

function getTimeZoneOffsetLabel(timeZone) {
  return getTimeZoneNamePart("en-US", timeZone, "longOffset").replace(/^GMT/, "UTC");
}

function getTimeZoneGroupLabel(group) {
  return t(`timezone_group_${group}`, group);
}

function getTimeZoneDisplayName(timeZone) {
  return STANDARD_TIME_ZONE_MAP.get(timeZone)?.[currentLang] ||
    getTimeZoneNamePart(getLocale(), timeZone, "longGeneric") ||
    getTimeZoneNamePart(getLocale(), timeZone, "long") ||
    formatTimeZoneIdentifier(timeZone);
}

function getTimeZoneDisplayLabel(timeZone) {
  const localizedName = getTimeZoneDisplayName(timeZone);
  const offset = getTimeZoneOffsetLabel(timeZone);

  if (!offset) {
    return localizedName;
  }

  return currentLang === "en"
    ? `${localizedName} (${offset})`
    : `${localizedName}（${offset}）`;
}

function syncTimeZoneShortcut() {
  const name = currentLang === "en"
    ? currentTimeZone.replaceAll("_", " ")
    : getTimeZoneDisplayName(currentTimeZone);
  document.getElementById("zone-name").textContent = name;
  const label = `${t("timezone_switch")} · ${name}`;
  zoneShortcut.setAttribute("aria-label", label);
  zoneShortcut.setAttribute("title", label);
}

function syncTimeZoneSelect() {
  if (!timeZoneSelect || !isSettingsOpen) return;

  const selectedTimeZone = sanitizeTimeZone(currentTimeZone);
  const renderableOptions = getRenderableTimeZoneOptions(selectedTimeZone);
  const shouldRebuild =
    timeZoneSelect.dataset.lang !== currentLang ||
    timeZoneSelect.options.length !== renderableOptions.length ||
    !timeZoneSelect.querySelector(`option[value="${selectedTimeZone}"]`);

  if (shouldRebuild) {
    timeZoneSelect.innerHTML = "";
    const groupElements = new Map();

    renderableOptions.forEach(({ group, value }) => {
      let parent = timeZoneSelect;
      if (group) {
        if (!groupElements.has(group)) {
          const optgroup = document.createElement("optgroup");
          optgroup.label = getTimeZoneGroupLabel(group);
          groupElements.set(group, optgroup);
          timeZoneSelect.appendChild(optgroup);
        }
        parent = groupElements.get(group);
      }

      const option = document.createElement("option");
      option.value = value;
      option.textContent = getTimeZoneDisplayLabel(value);
      parent.appendChild(option);
    });

    timeZoneSelect.dataset.lang = currentLang;
  }

  if (timeZoneSelect.value !== selectedTimeZone) {
    timeZoneSelect.value = selectedTimeZone;
  }
}

function syncTimeZoneNote() {
  if (!timeZoneNote || !isAddFormExpanded) return;
  const renderNote = t("timezone_note", (label) => `按当前时区保存：${label}`);
  timeZoneNote.textContent = renderNote(getTimeZoneDisplayLabel(sanitizeTimeZone(currentTimeZone)));
}

function applyTranslations() {
  for (const notice of [refreshFeedback, importStale]) {
    if (!notice.hidden && notice.dataset.failures) renderRefreshFailures(notice);
  }
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const value = t(key, el.textContent);
    el.textContent = value;
  });

  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.getAttribute("data-i18n-title");
    const value = t(key, el.getAttribute("aria-label") || "");
    el.setAttribute("aria-label", value);
    el.setAttribute("title", value);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    el.setAttribute("placeholder", t(key, el.getAttribute("placeholder") || ""));
  });

  if (langToggle) {
    langToggle.textContent = currentLang === "zh" ? "EN" : "ZH";
  }

  const locale = getLocale();
  document.documentElement.setAttribute("lang", locale);
  timeInput?.setAttribute("lang", locale);
  syncTimeZoneShortcut();
  syncTimeZoneSelect();
  syncTimeZoneNote();
  syncTimeFormatInputs();
  syncDateOrderInputs();
  syncPreciseCountdownToggle();
  syncCardInfoToggle();
  syncCardInfoFieldInputs();
  datePicker.sync();
  manualEditor.sync();
  globalThis.renderStarSync?.();
  globalThis.conferenceNews?.sync();
}

function setLanguage(lang) {
  currentLang = lang;
  applyTranslations();
  chrome.storage.local.set({ [LANG_STORAGE_KEY]: currentLang });
  filterCcfddlList();
  loadDeadlines();
}

function syncViews() {
  workspace.hidden = isSettingsOpen || isAddFormExpanded;
  settingsPanel.hidden = !isSettingsOpen;
  addPanel.hidden = isSettingsOpen || !isAddFormExpanded;
  tracker.hidden = isAgendaOpen && !wideScreen?.matches;
  agendaPanel.hidden = !isAgendaOpen && !wideScreen?.matches;
  agendaToggle.setAttribute("aria-expanded", String(!agendaPanel.hidden));
  settingsToggle.setAttribute("aria-expanded", String(isSettingsOpen));
  addActionBtn.setAttribute("aria-expanded", String(isAddFormExpanded));
  globalThis.conferenceNews?.sync();
}

function setAddFormExpanded(expanded) {
  isAddFormExpanded = expanded;
  setCcfddlExpanded(!expanded);
  if (expanded) syncTimeZoneNote();
  else datePicker.close();
  syncViews();
}

function normalizeText(value) {
  return value
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "");
}

function toTimestamp(value) {
  if (value === "TBD") return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.getTime();
}

function getSortedDeadlines(deadlines) {
  return deadlines
    .map((item, originalIndex) => ({ ...item, originalIndex }))
    .sort((a, b) => {
      const aTimestamp = toTimestamp(a.datetime) ?? Number.POSITIVE_INFINITY;
      const bTimestamp = toTimestamp(b.datetime) ?? Number.POSITIVE_INFINITY;
      return aTimestamp - bTimestamp;
    });
}

function getCountdownParts(datetime, now = Date.now()) {
  const ts = toTimestamp(datetime);
  if (ts === null || ts < now) return null;

  const diff = ts - now;
  const totalMinutes = Math.floor(diff / MS_PER_MINUTE);
  const days = Math.floor(diff / MS_PER_DAY);
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;

  return { days, hours, minutes };
}

function formatTimeZoneAbbreviation(value) {
  if (!value) return "";
  return value.replace(/^GMT/, "UTC");
}

function getDateTimeParts(date, includeTimeZoneName = false) {
  const formatter = getDateTimeFormatter(getLocale(), {
    timeZone: sanitizeTimeZone(currentTimeZone),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: currentTimeFormat === "12h",
    ...(currentTimeFormat === "24h" ? { hourCycle: "h23" } : {}),
    ...(includeTimeZoneName ? { timeZoneName: "short" } : {}),
  });

  return formatter.formatToParts(date).reduce((acc, part) => {
    if (part.type !== "literal") {
      acc[part.type] = part.value;
    }
    return acc;
  }, {});
}

function formatDate(datetime) {
  if (datetime === "TBD") return t("stage_tbd");
  const date = new Date(datetime);
  if (Number.isNaN(date.getTime())) return t("invalid_date", "无效日期");
  return formatDeadlineTime(date).full;
}

function formatDeadlineTime(date) {
  const parts = getDateTimeParts(date, true);
  const year = parts.year;
  const month = parts.month;
  const day = parts.day;
  const dateText =
    currentDateOrder === "mdy"
      ? `${month}/${day}/${year}`
      : `${year}/${month}/${day}`;
  const period = currentTimeFormat === "12h" && parts.dayPeriod ? `${parts.dayPeriod} ` : "";
  const local = `${dateText} ${period}${parts.hour}:${parts.minute}`;
  const zone = formatTimeZoneAbbreviation(parts.timeZoneName);
  return { local, full: zone ? `${local} ${zone}` : local };
}

function createSummaryDate(item) {
  const date = getDeadlineDate(item);
  if (!date) {
    const status = document.createElement("span");
    status.textContent = item.datetime === "TBD" ? t("conference_tracking") : t("invalid_date", "无效日期");
    return status;
  }
  // The footer identifies the display zone. Keep the offset at this deadline
  // available on hover, including when it differs from today's DST offset.
  const { local, full } = formatDeadlineTime(date);
  const time = document.createElement("time");
  time.dateTime = date.toISOString();
  time.textContent = local;
  time.title = full;
  time.setAttribute("aria-label", full);
  return time;
}

function getDeadlineDate(item) {
  const timestamp = toTimestamp(item.datetime);
  return timestamp === null ? null : new Date(timestamp);
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

function getTimeZoneDateTimeParts(date, timeZone) {
  return getDateTimeFormatter("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date).reduce((acc, part) => {
    if (part.type !== "literal") {
      acc[part.type] = part.value;
    }
    return acc;
  }, {});
}

function formatCalendarLocalDate(date, timeZone) {
  const parts = getTimeZoneDateTimeParts(date, timeZone);
  return `${parts.year}${parts.month}${parts.day}T${parts.hour}${parts.minute}${parts.second}`;
}

function formatCalendarUtcDate(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function sanitizeFileName(value) {
  return (value || "")
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

function getCalendarDescription(item) {
  const normalizedUrl = normalizeConferenceUrl(item.url);
  const metadata = getConferenceBadges(item, currentCardInfoFields).join(" · ");
  const renderDescription = t("calendar_description", ({ formattedDate, metadata, url }) => {
    const lines = ["由 CCF DDL Tracker 导出", `截止时间：${formattedDate}`];
    if (metadata) {
      lines.push(`会议信息：${metadata}`);
    }
    if (url) {
      lines.push(`卡片链接：${url}`);
    }
    return lines.join("\n");
  });

  return renderDescription({
    formattedDate: formatDate(item.datetime),
    metadata,
    url: normalizedUrl,
  });
}

function escapeIcsText(value) {
  return (value || "")
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function calendarTitle(item) {
  return item.manualGroupId ? item.title + " · " + item.manualStageName : item.title;
}

function getDeadlineIcsFileName(item) {
  const date = getDeadlineDate(item);
  const timeZone = sanitizeTimeZone(currentTimeZone);
  const dateStamp = date ? formatCalendarLocalDate(date, timeZone).replace("T", "-").slice(0, 13) : "deadline";
  const titlePart = sanitizeFileName(calendarTitle(item)) || "deadline";
  return `${titlePart}-${dateStamp}.ics`;
}

function buildDeadlineIcsText(item) {
  const start = getDeadlineDate(item);
  if (!start) return "";

  const end = addMinutes(start, CALENDAR_EVENT_DURATION_MINUTES);
  const normalizedUrl = normalizeConferenceUrl(item.url);
  const uidBase = sanitizeFileName(item.manualStageId || item.title).toLowerCase() || "deadline";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CCF DDL Tracker//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${uidBase}-${formatCalendarUtcDate(start)}@ccfddltracker.local`,
    `DTSTAMP:${formatCalendarUtcDate(new Date())}`,
    `DTSTART:${formatCalendarUtcDate(start)}`,
    `DTEND:${formatCalendarUtcDate(end)}`,
    `SUMMARY:${escapeIcsText(calendarTitle(item))}`,
    `DESCRIPTION:${escapeIcsText(getCalendarDescription(item))}`,
  ];

  if (normalizedUrl) {
    lines.push(`URL:${escapeIcsText(normalizedUrl)}`);
  }

  lines.push("END:VEVENT", "END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}

function downloadTextFile(filename, text, mimeType) {
  const blob = new Blob([text], { type: mimeType });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

function downloadDeadlineIcs(item) {
  const icsText = buildDeadlineIcsText(item);
  if (!icsText) return;
  downloadTextFile(getDeadlineIcsFileName(item), icsText, "text/calendar;charset=utf-8");
}

function buildGoogleCalendarUrl(item) {
  const start = getDeadlineDate(item);
  if (!start) return "";

  const end = addMinutes(start, CALENDAR_EVENT_DURATION_MINUTES);
  const timeZone = sanitizeTimeZone(currentTimeZone);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: calendarTitle(item),
    dates: `${formatCalendarLocalDate(start, timeZone)}/${formatCalendarLocalDate(end, timeZone)}`,
    stz: timeZone,
    etz: timeZone,
    details: getCalendarDescription(item),
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function openUrlInTab(url) {
  if (!url) return;

  if (chrome.tabs?.create) {
    chrome.tabs.create({ url });
    return;
  }

  window.open(url, "_blank", "noopener,noreferrer");
}

function closeDeadlineContextMenu() {
  activeContextDeadline = null;

  if (!deadlineContextMenu) return;
  deadlineContextMenu.hidden = true;
  deadlineContextMenu.style.left = "";
  deadlineContextMenu.style.top = "";
  deadlineContextMenu.style.visibility = "";
}

function openDeadlineContextMenu(item, event) {
  if (!deadlineContextMenu) return;
  if (!getDeadlineDate(item)) return closeDeadlineContextMenu();

  activeContextDeadline = item;
  deadlineContextMenu.hidden = false;
  deadlineContextMenu.style.visibility = "hidden";
  deadlineContextMenu.style.left = "0px";
  deadlineContextMenu.style.top = "0px";

  const { width, height } = deadlineContextMenu.getBoundingClientRect();
  const maxLeft = Math.max(CONTEXT_MENU_MARGIN_PX, window.innerWidth - width - CONTEXT_MENU_MARGIN_PX);
  const maxTop = Math.max(CONTEXT_MENU_MARGIN_PX, window.innerHeight - height - CONTEXT_MENU_MARGIN_PX);
  const left = Math.min(Math.max(event.clientX, CONTEXT_MENU_MARGIN_PX), maxLeft);
  const top = Math.min(Math.max(event.clientY, CONTEXT_MENU_MARGIN_PX), maxTop);

  deadlineContextMenu.style.left = `${left}px`;
  deadlineContextMenu.style.top = `${top}px`;
  deadlineContextMenu.style.visibility = "";
}

function attachDeadlineContextMenu(target, item) {
  target.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    event.stopPropagation();
    setSettingsOpen(false);
    openDeadlineContextMenu(item, event);
  });
}

function handleDeadlineContextAction(action) {
  if (!activeContextDeadline) return;

  const item = activeContextDeadline;
  closeDeadlineContextMenu();

  if (action === "google") {
    const url = buildGoogleCalendarUrl(item);
    openUrlInTab(url);
    return;
  }

  if (action === "apple" || action === "ics") {
    downloadDeadlineIcs(item);
  }
}

function syncTimeFormatInputs() {
  timeFormatInputs.forEach((input) => {
    input.checked = input.value === currentTimeFormat;
  });
}

function syncDateOrderInputs() {
  dateOrderInputs.forEach((input) => {
    input.checked = input.value === currentDateOrder;
  });
}

function syncPreciseCountdownToggle() {
  if (!preciseCountdownToggle) return;
  preciseCountdownToggle.checked = isPreciseCountdownEnabled;
}

function syncCardInfoToggle() {
  if (!cardInfoToggle) return;
  cardInfoToggle.checked = isCardInfoEnabled;
}

function syncCardInfoFieldInputs() {
  cardInfoFieldInputs.forEach((input) => {
    input.checked = Boolean(currentCardInfoFields[input.value]);
  });
}

function getTimeZoneOffsetMinutes(timeZone, date) {
  const parts = getDateTimeFormatter("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date).reduce((acc, part) => {
    if (part.type !== "literal") {
      acc[part.type] = part.value;
    }
    return acc;
  }, {});

  const utcTimestamp = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second)
  );

  return (utcTimestamp - date.getTime()) / (60 * 1000);
}

function buildIsoFromTimeZoneParts(parts, timeZone) {
  const { year, month, day, hour, minute, second = 0 } = parts;
  const naiveUtcMs = Date.UTC(year, month - 1, day, hour, minute, second);
  let utcMs = naiveUtcMs;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const offsetMinutes = getTimeZoneOffsetMinutes(timeZone, new Date(utcMs));
    const nextUtcMs = naiveUtcMs - offsetMinutes * 60 * 1000;
    if (nextUtcMs === utcMs) break;
    utcMs = nextUtcMs;
  }

  const value = new Date(utcMs);
  if (Number.isNaN(value.getTime())) return null;
  return value.toISOString();
}

function buildIsoFromTimeZoneInput(dateValue, timeValue, timeZone) {
  const dateMatch = dateValue.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const timeMatch = (timeValue || "23:59").match(/^(\d{2}):(\d{2})$/);
  if (!dateMatch || !timeMatch) return null;

  return buildIsoFromTimeZoneParts(
    {
      year: Number(dateMatch[1]),
      month: Number(dateMatch[2]),
      day: Number(dateMatch[3]),
      hour: Number(timeMatch[1]),
      minute: Number(timeMatch[2]),
      second: 0,
    },
    timeZone
  );
}

function setSettingsOpen(open) {
  isSettingsOpen = open;
  if (open) {
    datePicker.close();
    setCcfddlDropdownOpen(false);
    closeDeadlineContextMenu();
    syncTimeZoneSelect();
    settingsPanel.scrollTop = 0;
  }
  syncViews();
}

function setTimeFormat(nextFormat) {
  if (nextFormat !== "24h" && nextFormat !== "12h") return;
  currentTimeFormat = nextFormat;
  syncTimeFormatInputs();
  manualEditor.syncOriginalDate();
  chrome.storage.local.set({ [TIME_FORMAT_STORAGE_KEY]: currentTimeFormat });
  filterCcfddlList();
  loadDeadlines();
}

function setDateOrder(nextOrder) {
  if (nextOrder !== "ymd" && nextOrder !== "mdy") return;
  currentDateOrder = nextOrder;
  syncDateOrderInputs();
  datePicker.sync();
  manualEditor.syncOriginalDate();
  chrome.storage.local.set({ [DATE_ORDER_STORAGE_KEY]: currentDateOrder });
  filterCcfddlList();
  loadDeadlines();
}

function setPreciseCountdown(enabled) {
  isPreciseCountdownEnabled = Boolean(enabled);
  syncPreciseCountdownToggle();
  chrome.storage.local.set({ [PRECISE_COUNTDOWN_STORAGE_KEY]: isPreciseCountdownEnabled });
  loadDeadlines();
}

function applyCardInfo(enabled, fields) {
  if (enabled === isCardInfoEnabled &&
      Object.keys(DEFAULT_CARD_INFO_FIELDS).every(key => fields[key] === currentCardInfoFields[key])) return;
  isCardInfoEnabled = enabled;
  currentCardInfoFields = fields;
  syncCardInfoToggle();
  syncCardInfoFieldInputs();
  if (!isPopupReady) return;
  render(savedDeadlines);
  if (isCcfddlDropdownOpen) filterCcfddlList();
}

function setCardInfo(enabled) {
  applyCardInfo(Boolean(enabled), currentCardInfoFields);
  chrome.storage.local.set({ [CARD_INFO_STORAGE_KEY]: isCardInfoEnabled });
}

function normalizeCardInfoFields(fields) {
  const normalized = { ...DEFAULT_CARD_INFO_FIELDS };
  if (!fields || typeof fields !== "object") return normalized;
  Object.keys(normalized).forEach((key) => {
    normalized[key] = Boolean(fields[key]);
  });
  return normalized;
}

function setCardInfoFields(fields) {
  applyCardInfo(isCardInfoEnabled, normalizeCardInfoFields(fields));
  chrome.storage.local.set({ [CARD_INFO_FIELDS_STORAGE_KEY]: currentCardInfoFields });
}

// The search field is always available on the list. Older "none" and
// "import" preferences both return to the list without opening search results.
function saveActivePanelPreference() {
  chrome.storage.local.set({ [ACTIVE_PANEL_STORAGE_KEY]: isAddFormExpanded ? "add" : "import" });
}

function getCurrentAddFormDraft() {
  return manualEditor.draft();
}

function restoreAddFormDraft(draft) {
  manualEditor.restore(draft);
}

function saveAddFormDraft() {
  chrome.storage.local.set({ [ADD_FORM_DRAFT_STORAGE_KEY]: getCurrentAddFormDraft() });
}

function clearAddFormDraft() {
  chrome.storage.local.remove(ADD_FORM_DRAFT_STORAGE_KEY);
}

function setTimeZone(nextTimeZone) {
  currentTimeZone = sanitizeTimeZone(nextTimeZone);
  syncTimeZoneShortcut();
  syncTimeZoneSelect();
  syncTimeZoneNote();
  manualEditor.syncOriginalDate();
  chrome.storage.local.set({ [TIMEZONE_STORAGE_KEY]: currentTimeZone });
  if (isCcfddlDropdownOpen) filterCcfddlList();
  loadDeadlines();
}

function normalizeConferenceUrl(value) {
  if (!value) return "";
  const trimmed = value.trim().replace(/^['"]|['"]$/g, "");
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^www\./i.test(trimmed)) return `https://${trimmed}`;
  if (/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+(?:\/[^\s]*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return "";
}

function getConferenceSubjectLabel(sub) {
  const normalized = (sub || "").trim().toUpperCase();
  if (!normalized) return "";
  const label = CCF_SUBJECT_LABELS[normalized]?.[currentLang];
  return label ? `${normalized} · ${label}` : normalized;
}

function getConferenceBadges(item, fields = null) {
  const visibleFields = fields || {
    ccf: true,
    sub: true,
    core: true,
    thcpl: true,
    place: true,
  };
  const badges = [];
  const rank = item.rank || {};
  if (visibleFields.ccf && rank.ccf) badges.push(`CCF ${rank.ccf}`);
  if (visibleFields.sub && item.sub) badges.push(getConferenceSubjectLabel(item.sub));
  if (visibleFields.core && rank.core) badges.push(`CORE ${rank.core}`);
  if (visibleFields.thcpl && rank.thcpl) badges.push(`TH-CPL ${rank.thcpl}`);
  if (visibleFields.place && item.place) badges.push(item.place);
  return badges.filter(Boolean);
}

function getImportSearchText(item) {
  return [
    item.title,
    item.datetime === "TBD" ? t("stage_tbd") : "",
    item.description,
    item.sub,
    getConferenceSubjectLabel(item.sub),
    item.rank?.ccf ? `CCF ${item.rank.ccf}` : "",
    item.rank?.core ? `CORE ${item.rank.core}` : "",
    item.rank?.thcpl ? `TH-CPL ${item.rank.thcpl}` : "",
    item.place,
  ]
    .filter(Boolean)
    .join(" ");
}

// Search and saved cards share display settings. Keep the full metadata for
// keyword matching and for backfilling older imports.
function renderConferenceBadges(item, className) {
  if (!isCardInfoEnabled) return null;
  const badges = getConferenceBadges(item, currentCardInfoFields);
  if (badges.length === 0) return null;

  const badgeList = document.createElement("span");
  badgeList.className = className;
  badges.forEach((badge) => {
    const badgeEl = document.createElement("span");
    badgeEl.className = "conference-badge";
    badgeEl.textContent = badge;
    badgeList.appendChild(badgeEl);
  });
  return badgeList;
}

function markImported(button) {
  button.classList.add("is-added");
  button.textContent = t("already_added");
  button.setAttribute("title", t("reimport"));
}

function createImportStars(count) {
  const stars = document.createElement("span");
  stars.className = "import-stars";
  stars.title = t("star_count")(count);
  stars.setAttribute("role", "img");
  stars.setAttribute("aria-label", stars.title);
  stars.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.9 5.9 6.6.9-4.8 4.7 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5-4.8-4.7 6.6-.9Z"/></svg>';
  const value = document.createElement("span");
  value.textContent = String(count);
  stars.appendChild(value);
  return stars;
}

function syncImportOrder(items, keyword) {
  importOrder.hidden = !!keyword || !items.some(item =>
    item.conferenceId && (isLoadingStars || publicStarCounts.has(item.conferenceId))
  );
  const popular = !importOrder.hidden && !isLoadingStars && selectedImportOrder === "popular";
  for (const button of importOrderButtons) {
    button.disabled = isLoadingStars && button.dataset.order === "popular";
    button.setAttribute("aria-pressed", String(button.dataset.order === (popular ? "popular" : "deadline")));
  }
  return popular;
}

function renderCcfddlList(items, keyword = "") {
  closeDeadlineContextMenu();
  cancelImportRender();
  const expanded = new Set(Array.from(ccfddlList.querySelectorAll(".import-details[open]"), node => node.dataset.conferenceId));
  const scrolled = ccfddlList.scrollTop > 0;
  ccfddlList.innerHTML = "";
  const popular = syncImportOrder(items, keyword);

  if (items.length === 0) {
    if (ccfddlItems.length) ccfddlEmpty.textContent = t("no_results");
    ccfddlEmpty.style.display = isCcfddlExpanded && isCcfddlDropdownOpen ? "block" : "none";
    return;
  }

  const cards = getDeadlineCards(items);
  importTotal.textContent = t("import_total")(cards.length);
  const countFor = card => publicStarCounts.get(card.conferenceId);
  if (popular) {
    // Missing totals follow explicit zeroes. Stable ties keep deadline order.
    cards.sort((a, b) => (countFor(b) ?? -1) - (countFor(a) ?? -1));
  } else if (keyword) {
    const query = normalizeText(keyword);
    const exact = new Set(cards.filter(card =>
      normalizeText(card.title) === query || normalizeText(card.title.replace(/\s+\d{4}$/, "")) === query
    ));
    cards.sort((a, b) => Number(exact.has(b)) - Number(exact.has(a)));
  }

  ccfddlEmpty.style.display = "none";
  const savedStages = new Map(savedDeadlines.map(entry => [entry.conferenceDeadlineId, entry.datetime]));
  function appendCard(card) {
    const item = card.item;
    const li = document.createElement("li");
    li.className = "import-item";

    const header = document.createElement("div");
    header.className = "import-item-header";
    if (card.conferenceId) header.dataset.conferenceId = card.conferenceId;

    const title = document.createElement("span");
    title.className = "import-title";
    title.textContent = card.title;

    const addBtn = document.createElement("button");
    addBtn.className = "import-add";
    addBtn.textContent = card.conferenceId ? t("add_conference") : t("add_item", "添加");
    if (card.conferenceId) {
      // Keep reimport available for changed dates and previously removed stages.
      if (card.items.every(entry => entry.conferenceDeadlineId && savedStages.get(entry.conferenceDeadlineId) === entry.datetime)) {
        markImported(addBtn);
      }
      addBtn.addEventListener("click", async () => {
        if (await addImportedConference(card.items)) markImported(addBtn);
      });
    } else {
      addBtn.addEventListener("click", () => addImportedDeadline(item));
    }

    header.appendChild(title);
    const stars = countFor(card);
    if (stars !== undefined) header.appendChild(createImportStars(stars));
    header.appendChild(addBtn);

    const badgeList = renderConferenceBadges(item, "import-badges");
    const expandable = card.conferenceId && (card.items.length > 1 || item.deadlineRoundLabel);
    const meta = document.createElement(expandable ? "summary" : "div");
    meta.className = "import-meta";
    if (card.conferenceId) {
      const count = t("conference_dates")(card.items.length);
      const stage = getDeadlineStageLabel(item, card.items, true);
      const hasPending = card.items.some((entry) => entry.datetime === "TBD");
      meta.textContent = card.pending
        ? `${card.items.length > 1 ? count : stage} · TBD · ${t("conference_tracking")}`
        : `${stage} · ${formatDate(item.datetime)} · ${count}${hasPending ? " · TBD" : ""}`;
    } else {
      meta.textContent = formatDate(item.datetime);
      if (item.source === "manual") {
        meta.append(createAppendButton(item), createCalendarButton(item));
      }
    }

    li.appendChild(header);
    if (badgeList) meta.appendChild(badgeList);
    if (expandable) {
      const details = document.createElement("details");
      details.className = "import-details";
      details.dataset.conferenceId = card.conferenceId;
      details.open = expanded.has(card.conferenceId);
      details.appendChild(meta);
      for (const entry of card.items) {
        const row = document.createElement("p");
        const date = entry.datetime === "TBD" ? "TBD" : formatDate(entry.datetime);
        row.textContent = `${getDeadlineStageLabel(entry, card.items)} · ${date}`;
        attachDeadlineContextMenu(row, entry);
        details.appendChild(row);
      }
      li.appendChild(details);
    } else {
      li.appendChild(meta);
    }

    attachDeadlineContextMenu(li, item);
    ccfddlList.appendChild(li);
  }

  // Paint the first screen without building hundreds of offscreen controls
  // for a query the user may still be typing. Preserve depth on refresh.
  let index = 0;
  function appendBatch(size) {
    const end = Math.min(index + size, cards.length);
    while (index < end) appendCard(cards[index++]);
    importRenderFrame = index < cards.length && isCcfddlDropdownOpen
      ? window.requestAnimationFrame(() => appendBatch(32)) : null;
  }
  appendBatch(scrolled ? cards.length : 16);
}

function cancelImportRender() {
  if (importRenderFrame !== null) window.cancelAnimationFrame(importRenderFrame);
  importRenderFrame = null;
}

function setCcfddlDropdownOpen(open) {
  isCcfddlDropdownOpen = open && isCcfddlExpanded;
  ccfddlDropdown.hidden = !isCcfddlDropdownOpen;
  closeSearch.hidden = !isCcfddlDropdownOpen;
  refreshImportBtn.hidden = !isCcfddlDropdownOpen;
  importActionBtn.setAttribute("aria-expanded", String(isCcfddlDropdownOpen));

  if (!isCcfddlDropdownOpen) {
    cancelImportRender();
    ccfddlEmpty.style.display = "none";
    return;
  }

  if (ccfddlList.children.length === 0) {
    ccfddlEmpty.style.display = "block";
  } else {
    ccfddlEmpty.style.display = "none";
  }
}

function setCcfddlExpanded(expanded) {
  isCcfddlExpanded = expanded;
  importPanel.hidden = !expanded;

  if (!expanded) setCcfddlDropdownOpen(false);
}

function filterCcfddlList() {
  const keyword = ccfddlSearchInput.value.trim().toLowerCase();
  if (!keyword) {
    renderCcfddlList(ccfddlItems);
    return;
  }
  const normalizedKeyword = normalizeText(keyword);
  // Index each stage once per locale. Match the whole edition if any stage
  // matches, and keep standalone calendar events distinct.
  const matches = new Set();
  for (const item of ccfddlItems) {
    const key = item.conferenceId || item;
    if (matches.has(key)) continue;
    let entry = importSearchIndex.get(item);
    if (entry?.language !== currentLang) {
      const text = getImportSearchText(item).toLowerCase();
      entry = { language: currentLang, text, normalized: normalizeText(text) };
      importSearchIndex.set(item, entry);
    }
    if (entry.text.includes(keyword) || (normalizedKeyword && entry.normalized.includes(normalizedKeyword))) {
      matches.add(key);
    }
  }
  renderCcfddlList(ccfddlItems.filter(item => matches.has(item.conferenceId || item)), keyword);
}

async function applyLoadedCcfddlItems(items, fromCache = false) {
  ccfddlItems = items;
  catalogFromCache = fromCache;
  ccfddlEmpty.textContent = t("import_empty", "推荐会议会显示在这里");
  filterCcfddlList();
  if (!fromCache) await backfillSavedConferenceTags(items);
}

function mergeConferenceTags(item, source) {
  const merged = { ...item };
  let changed = false;
  for (const field of ["sub", "place"]) {
    if (!item[field] && source[field]) {
      merged[field] = source[field];
      changed = true;
    }
  }
  const rank = { ...item.rank };
  for (const field of ["ccf", "core", "thcpl"]) {
    if (!rank[field] && source.rank?.[field]) {
      rank[field] = source.rank[field];
      merged.rank = rank;
      changed = true;
    }
  }
  return changed ? merged : item;
}

function getConferenceTagMatchKey(item) {
  const timestamp = toTimestamp(item.datetime);
  if (timestamp === null || typeof item.title !== "string") return null;
  // Older ICS imports omit the year. Keep stage suffixes such as (abstract)
  // and require the same deadline so different conference rounds stay separate.
  const title = item.title.replace(/\b(?:19|20)\d{2}\b/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  return title ? JSON.stringify([title, timestamp]) : null;
}

async function backfillSavedConferenceTags(items) {
  const sources = new Map();
  for (const item of items) {
    const key = getConferenceTagMatchKey(item);
    if (key === null || getConferenceBadges(item).length === 0) continue;
    // Skip ambiguous matches rather than copying metadata from another edition.
    sources.set(key, sources.has(key) ? null : item);
  }
  if (sources.size === 0) return;

  try {
    const result = await readLocalStorage({ [STORAGE_KEY]: [] });
    const existing = validateStoredDeadlines(result[STORAGE_KEY]);
    const updated = existing.map((item) => {
      if (item.source === "manual") return item;
      const source = sources.get(getConferenceTagMatchKey(item));
      return source ? mergeConferenceTags(item, source) : item;
    });
    if (updated.some((item, index) => item !== existing[index])) {
      if (chrome.runtime.sendMessage) await sendDeadlineMutation("enrich", { items: updated });
      else saveDeadlines(updated);
    }
  } catch (error) {
    console.error("[CCF DDL Tracker] Could not fill saved conference tags:", error);
  }
}

function addImportedDeadline(item) {
  if (chrome.runtime.sendMessage) {
    sendDeadlineMutation("add", { item });
    return;
  }
  chrome.storage.local.get({ [STORAGE_KEY]: [] }, (result) => {
    const existing = result[STORAGE_KEY];
    const matchIndex = existing.findIndex(
      (entry) => entry.title === item.title && entry.datetime === item.datetime
    );
    if (matchIndex >= 0) {
      const matchedItem = existing[matchIndex];
      const mergedItem = {
        ...mergeConferenceTags(matchedItem, item),
        url: matchedItem.url || item.url || "",
        description: matchedItem.description || item.description || "",
      };
      if (JSON.stringify(mergedItem) === JSON.stringify(matchedItem)) return;
      const updated = [...existing];
      updated[matchIndex] = mergedItem;
      saveDeadlines(updated);
      return;
    }
    const updated = [...existing, item];
    saveDeadlines(updated);
  });
}

function mergeCcfddlItems(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = item.conferenceDeadlineId || `${item.title}__${item.datetime}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function loadConferenceParser() {
  if (conferenceParserLoadPromise) return conferenceParserLoadPromise;

  const script = document.createElement("script");
  script.src = "conference-parser.js";
  script.async = true;
  // Store the promise before appending, so every caller shares the same load.
  let finish;
  const loading = new Promise((resolve, reject) => {
    let settled = false;
    const timeout = setTimeout(() => {
      finish(new Error("Conference parser load timed out"));
    }, CONFERENCE_PARSER_TIMEOUT_MS);
    finish = (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      script.onload = null;
      script.onerror = null;
      if (error) {
        script.remove();
        conferenceParserLoadPromise = null;
        reject(error);
      } else {
        resolve();
      }
    };
    script.onload = () => {
      const ready = typeof parseAllConfYaml === "function" && typeof parseIcs === "function";
      finish(ready ? null : new Error("Conference parser did not initialize"));
    };
    script.onerror = () => finish(new Error("Conference parser could not be loaded"));
  });
  conferenceParserLoadPromise = loading;
  try {
    document.head.appendChild(script);
  } catch (error) {
    finish(error);
  }
  return loading;
}

async function fetchConferenceItems(url, parse, controller = new AbortController()) {
  let timeout;
  const request = async () => {
    const response = await fetch(url, { cache: "no-store", credentials: "omit", signal: controller.signal });
    if (!response.ok) throw new Error(`Conference source returned HTTP ${response.status}`);
    const items = parse(await response.text());
    if (items.length === 0) throw new Error("Conference source contained no readable deadlines");
    return items;
  };

  try {
    // Bound both the request and body read so a stalled source reaches fallback.
    return await Promise.race([
      request(),
      new Promise((_, reject) => {
        timeout = setTimeout(() => {
          controller.abort();
          reject(new Error("Conference source request timed out"));
        }, CONFERENCE_FETCH_TIMEOUT_MS);
      }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
}

function syncRefreshButtons() {
  const busy = isCcfddlLoading || isLoadingStars || homeRefreshing;
  refreshImportBtn.disabled = busy;
  refreshImportBtn.classList.toggle("is-syncing", busy);
  refreshImportBtn.setAttribute("aria-busy", String(busy));
  refreshDeadlinesBtn.disabled = busy || !isPopupReady || !!globalThis.isAccountBusy?.();
  if (busy) refreshImportBtn.classList.remove("is-success");
}

async function fetchPublicStarCounts() {
  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), STAR_COUNT_TIMEOUT_MS);
  try {
    // This endpoint also supports signed-in users. Only request public totals.
    const response = await fetch("https://ccfddl.com/api/bootstrap", {
      credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer",
      redirect: "error", signal: controller.signal,
    });
    if (!response.ok) return null;
    const { counts } = await response.json();
    if (!counts || typeof counts !== "object" || Array.isArray(counts)) return null;
    const totals = new Map(Object.entries(counts).filter(([, count]) => Number.isSafeInteger(count) && count >= 0));
    if (!totals.size) return null;
    await globalThis.CcfddlSearchCache?.saveCounts(totals, startedAt);
    countsStartedAt = startedAt;
    return totals;
  } catch {
    // The complete chronological catalog remains available without stats.
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function loadPublicStarCounts() {
  if (isLoadingStars || publicStarCounts.size) return;
  isLoadingStars = true;
  syncRefreshButtons();
  const counts = await fetchPublicStarCounts();
  if (counts) publicStarCounts = counts;
  isLoadingStars = false;
  syncRefreshButtons();

  if (!isCcfddlDropdownOpen || !ccfddlItems.length) return;
  const keyword = ccfddlSearchInput.value.trim();
  // The catalog can arrive first. Don't move a result the user is already
  // browsing or about to add when the optional ranking arrives later.
  if (!keyword && (ccfddlList.scrollTop > 0 || ccfddlList.querySelector("details[open], :focus") || activeContextDeadline)) {
    selectedImportOrder = "deadline";
  }
  if (counts && !keyword && selectedImportOrder === "popular") {
    filterCcfddlList();
    return;
  }
  // Keep the current result list and keyboard focus while adding late totals.
  syncImportOrder(ccfddlItems, keyword);
  for (const header of ccfddlList.querySelectorAll(".import-item-header[data-conference-id]")) {
    const count = publicStarCounts.get(header.dataset.conferenceId);
    if (count !== undefined) header.insertBefore(createImportStars(count), header.lastElementChild);
  }
}

async function fetchCcfddlItems(allowCalendarFallback = true, pendingCatalog = null) {
  const startedAt = Date.now();
  try {
    // The legacy GitHub Pages URL redirects through HTTP, outside our HTTPS permissions.
    const controller = new AbortController();
    const request = fetchConferenceItems("https://ccfddl.com/conference/allconf.yml", parseAllConfYaml, controller);
    if (pendingCatalog) {
      // A check started on popup launch may finish while search is downloading.
      const shared = await Promise.race([pendingCatalog, request.then(() => null)]);
      if (shared) {
        controller.abort();
        return shared;
      }
    }
    const items = await request;
    await globalThis.CcfddlSearchCache?.saveCatalog(items, startedAt);
    return { items, startedAt };
  } catch (error) {
    // A cached full catalog has edition IDs and metadata the ICS feeds lack.
    if (!allowCalendarFallback) throw error;
    console.warn("[CCF DDL Tracker] Primary conference source failed; trying calendar feeds:", error);
  }

  // Each feed can recover independently when the other language is unavailable.
  const results = await Promise.allSettled([
    fetchConferenceItems("https://ccfddl.com/conference/deadlines_zh.ics", parseIcs),
    fetchConferenceItems("https://ccfddl.com/conference/deadlines_en.ics", parseIcs),
  ]);
  const items = [];
  let hasReadableFeed = false;
  for (const result of results) {
    if (result.status === "fulfilled") {
      hasReadableFeed = true;
      items.push(...result.value);
    } else {
      console.warn("[CCF DDL Tracker] Calendar feed failed:", result.reason);
    }
  }
  if (!hasReadableFeed) throw new Error("All conference sources failed");
  return { items, startedAt };
}

function usableCachedCatalog(snapshot) {
  if (!snapshot?.items?.length) return null;
  const saved = new Map(savedDeadlines.filter(entry => entry.conferenceDeadlineId)
    .map(entry => [entry.conferenceDeadlineId, entry.datetime]));
  // A more recent official update may have changed a date since this snapshot.
  const conflict = snapshot.items.some(entry => saved.has(entry.conferenceDeadlineId) &&
    saved.get(entry.conferenceDeadlineId) !== entry.datetime);
  return conflict ? null : { items: snapshot.items, startedAt: snapshot.catalogStartedAt, fromCache: true };
}

async function refreshSearchCatalog() {
  await loadConferenceParser();
  return { catalog: await fetchCcfddlItems(false) };
}

function renderRefreshFailures(notice) {
  const sources = notice.dataset.failures.split(" ").map(key => t(key));
  notice.textContent = t("refresh_failed")(sources);
}

async function loadCcfddlData({ withStars = false, refresh = null } = {}) {
  if (isCcfddlLoading || (refresh && isLoadingStars)) return null;
  const report = { failures: [] };
  isCcfddlLoading = true;
  syncRefreshButtons();
  if (!ccfddlItems.length) {
    ccfddlEmpty.textContent = t("loading");
    ccfddlEmpty.style.display = isCcfddlExpanded && isCcfddlDropdownOpen ? "block" : "none";
  }
  try {
    let catalog;
    if (refresh) {
      // Home receives the same parsed catalog the worker used for saved
      // deadlines and stars. A search-only refresh never requests either.
      const [result, counts, previous] = await Promise.all([
        refresh === "home" ? refreshSavedDeadlineDates(false) : refreshSearchCatalog().catch(() => null),
        fetchPublicStarCounts(),
        !ccfddlItems.length || !publicStarCounts.size ? globalThis.CcfddlSearchCache?.read() : null,
      ]);
      // A manual refresh bypasses both caches. Only fall back to a previous
      // snapshot on failure, keeping its original expiry and ranking.
      if (counts) publicStarCounts = counts;
      else if (!publicStarCounts.size && previous?.counts) {
        publicStarCounts = previous.counts;
        countsStartedAt = previous.countsStartedAt;
      }
      if (!result?.catalog) report.failures.push("refresh_catalog");
      if (!counts) report.failures.push("refresh_counts");
      // Search only reports anonymous data. A missing signed-in tab does
      // not invalidate the catalog or the public star counts.
      importStale.hidden = !report.failures.length;
      importStale.dataset.failures = report.failures.join(" ");
      if (!importStale.hidden) renderRefreshFailures(importStale);
      if (result?.localOk === false) report.failures.push("refresh_local");
      if (result?.starsOk === false) report.starsStatus = result.starsStatus || "retry";
      catalog = result?.catalog ?? (ccfddlItems.length
        ? { items: ccfddlItems, startedAt: catalogStartedAt, fromCache: catalogFromCache }
        : usableCachedCatalog(previous));
      if (!catalog) throw new Error("Conference catalog unavailable");
    } else {
      const [, cached] = await Promise.all([
        loadConferenceParser(),
        withStars ? globalThis.CcfddlSearchCache?.read() : null,
      ]);
      importStale.hidden = true;
      if (cached?.counts?.size) {
        publicStarCounts = cached.counts;
        countsStartedAt = cached.countsStartedAt;
      }
      if (withStars && isCcfddlDropdownOpen) loadPublicStarCounts();
      let shared = usableCachedCatalog(cached);
      let pendingCatalog = null;
      if (!shared && withStars && deadlineSyncPromise && globalThis.CcfddlSearchCache &&
          savedDeadlines.some(item => item.source !== "manual")) {
        // Give a nearly finished official check a chance to avoid a duplicate
        // download. A stalled service worker must not block the search.
        pendingCatalog = deadlineSyncPromise.then(() => globalThis.CcfddlSearchCache.read())
          .then(snapshot => (shared = usableCachedCatalog(snapshot)));
        let timer;
        await Promise.race([pendingCatalog, new Promise(resolve => { timer = setTimeout(resolve, 150); })]);
        clearTimeout(timer);
      }
      catalog = shared ?? await fetchCcfddlItems(true, pendingCatalog);
    }
    const now = Date.now();
    const parsedItems = mergeCcfddlItems(catalog.items)
      .filter((item) => item.datetime === "TBD" || toTimestamp(item.datetime) >= now);
    catalogStartedAt = catalog.startedAt;
    if (refresh) {
      // Refreshing search only updates public results, never saved cards.
      // The home worker already reconciled saved cards from the full catalog.
      ccfddlItems = parsedItems;
      catalogFromCache = !!catalog.fromCache;
      if (isCcfddlDropdownOpen) filterCcfddlList();
    } else await applyLoadedCcfddlItems(parsedItems, catalog.fromCache);
    return report;
  } catch (error) {
    console.error("[CCF DDL Tracker] Could not load conference data:", error);
    if (ccfddlItems.length === 0) {
      ccfddlEmpty.textContent = t("load_failed", "加载失败，请稍后重试");
      ccfddlEmpty.style.display = isCcfddlExpanded && isCcfddlDropdownOpen ? "block" : "none";
    }
    if (!report.failures.includes("refresh_catalog")) report.failures.push("refresh_catalog");
    return report;
  } finally {
    isCcfddlLoading = false;
    syncRefreshButtons();
  }
}

// A search in the options tab can remain open across several days.
function expireSearchData(now = Date.now()) {
  const cache = globalThis.CcfddlSearchCache;
  if (!cache || isCcfddlLoading) return false;
  const countsExpired = countsStartedAt !== null && !cache.isFresh(countsStartedAt, now);
  const catalogExpired = catalogStartedAt !== null && !cache.isFresh(catalogStartedAt, now);
  if (countsExpired) {
    publicStarCounts.clear();
    countsStartedAt = null;
  }
  if (catalogExpired) {
    ccfddlItems = [];
    catalogStartedAt = null;
  }
  return countsExpired || catalogExpired;
}

async function openCcfddlDropdown() {
  if (!isCcfddlExpanded) return;

  setCcfddlDropdownOpen(true);
  const now = Date.now();
  expireSearchData(now);
  ccfddlItems = ccfddlItems.filter(item => item.datetime === "TBD" || toTimestamp(item.datetime) >= now);
  if (ccfddlItems.length > 0) {
    if (!isCcfddlLoading && ccfddlItems.some(item => item.conferenceId)) loadPublicStarCounts();
    filterCcfddlList();
    return;
  }

  renderCcfddlList([]);
  await loadCcfddlData({ withStars: true });
}

function toggleAddPanel() {
  if (form.inert) return;
  if (isAddFormExpanded) manualEditor.leaveAppend();
  setAddFormExpanded(!isAddFormExpanded);
  saveActivePanelPreference();
  (isAddFormExpanded ? titleInput : addActionBtn).focus();
}

function focusSearch() {
  ccfddlSearchInput.focus();
  ccfddlSearchInput.select();
  if (!isCcfddlDropdownOpen) openCcfddlDropdown();
}

// Group only explicit IDs, so unrelated tasks with the same title stay separate.
function deadlineGroupKey(item) {
  if (item.source === "manual") return item.manualGroupId ? "manual:" + item.manualGroupId : null;
  return item.conferenceId;
}

function getDeadlineCards(deadlines, now = Date.now(), day = "") {
  const groups = new Map();
  const cards = [];
  for (const item of getSortedDeadlines(deadlines)) {
    const groupKey = deadlineGroupKey(item);
    if (!groupKey) {
      cards.push({ item, items: [item] });
      continue;
    }
    let card = groups.get(groupKey);
    if (!card) {
      card = { groupKey, conferenceId: item.conferenceId, manualGroupId: item.manualGroupId, items: [] };
      groups.set(groupKey, card);
      cards.push(card);
    }
    card.items.push(item);
  }
  const visible = [];
  for (const card of cards) {
    // A calendar selection changes the summary, never the edition being edited.
    const candidates = day
      ? card.items.filter((entry) => agendaDayKey(toTimestamp(entry.datetime)) === day)
      : card.items;
    if (!candidates.length) continue;
    visible.push(card);
    card.item = candidates.find((item) => (toTimestamp(item.datetime) ?? -Infinity) >= now)
      || candidates.find((item) => item.datetime === "TBD")
      || candidates[candidates.length - 1];
    const timestamp = toTimestamp(card.item.datetime);
    card.pending = card.item.datetime === "TBD";
    card.status = card.pending ? "pending" : deadlineStatus((timestamp ?? -Infinity) - now);
    card.upcoming = !card.pending && card.status !== "past";
    card.title = card.conferenceId
      ? card.items.find((item) => item.conferenceTitle)?.conferenceTitle || card.item.title.replace(/\s+\([^)]*\)$/, "")
      : card.item.title;
  }
  const sortTime = (card) => {
    if (card.pending) return Number.MAX_SAFE_INTEGER;
    if (!card.upcoming) return Infinity;
    return toTimestamp(card.item.datetime) ?? Infinity;
  };
  return visible.sort((a, b) => sortTime(a) - sortTime(b));
}

function getDeadlineStageLabel(item, items = [], compact = false) {
  if (item.manualGroupId) return item.manualStageName;
  const parts = (item.conferenceDeadlineId || "").split(":");
  const stage = item.deadlineStage || parts[parts.length - 1];
  const key = { abstract_deadline: "stage_abstract", deadline: "stage_paper", rebuttal_deadline: "stage_rebuttal", decision_deadline: "stage_decision" }[stage];
  const label = key ? t(key) : item.title;
  if (compact) return label;
  const round = item.deadlineRound ?? Number(parts[parts.length - 2]);
  const rounds = new Set(items.map((entry) => entry.deadlineRound ?? entry.conferenceDeadlineId?.split(":").at(-2)));
  const roundLabel = item.deadlineRoundLabel || (rounds.size > 1 && Number.isInteger(round) ? t("conference_round")(round + 1) : "");
  return roundLabel ? `${label} · ${roundLabel}` : label;
}

function getRemainingLabel(parts) {
  if (!isPreciseCountdownEnabled) {
    if (!parts.days) return t("under_day");
    return currentLang === "zh" ? `${parts.days} 天` : `${parts.days}d`;
  }
  if (!parts.days && !parts.hours && !parts.minutes) return t("under_minute");
  const values = currentLang === "zh"
    ? [parts.days ? `${parts.days}天` : "", parts.days || parts.hours ? `${parts.hours}时` : "", `${parts.minutes}分`]
    : [parts.days ? `${parts.days}d` : "", parts.days || parts.hours ? `${parts.hours}h` : "", `${parts.minutes}m`];
  return values.filter(Boolean).join(" ");
}

function createCountdown(card, now) {
  const countdown = document.createElement("span");
  if (card.pending) {
    countdown.className = "conference-pending";
    countdown.textContent = "TBD";
  } else if (card.upcoming) {
    const parts = getCountdownParts(card.item.datetime, now);
    countdown.className = card.status === "urgent" ? "conference-countdown is-urgent" : "conference-countdown";
    countdown.textContent = getRemainingLabel(parts);
    const description = t("remaining_precise")(parts);
    countdown.setAttribute("role", "timer");
    countdown.setAttribute("aria-label", description);
    countdown.setAttribute("title", description);
  } else if (toTimestamp(card.item.datetime) !== null) {
    countdown.className = "countdown-finished";
    countdown.textContent = t("stage_finished");
  }
  return countdown;
}

function deadlineKind(card) {
  if (!card.upcoming || card.status === "urgent") return card.status;
  if (!card.conferenceId) return "manual";
  return card.item.deadlineStage || card.item.conferenceDeadlineId?.split(":").pop() || "deadline";
}

function createCardElement(card) {
  const li = document.createElement("li");
  li.className = "item is-" + card.status;
  li.dataset.kind = deadlineKind(card);
  return li;
}

function appendStageIcon(li, item) {
  const icon = document.createElement("span");
  icon.className = "item-icon";
  icon.setAttribute("aria-hidden", "true");
  // The default bookmark is stored without a manualIcon. Keep it, like
  // every other chosen symbol, when its deadline changes color.
  if (item.source === "manual") {
    li.dataset.icon = manualIcons.has(item.manualIcon) ? item.manualIcon : "manual";
  }
  icon.innerHTML = deadlineIconSvg(li.dataset.icon || li.dataset.kind);
  li.appendChild(icon);
}

function createCalendarButton(entry) {
  const calendar = document.createElement("button");
  calendar.type = "button";
  calendar.className = "stage-calendar";
  calendar.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="5" width="14" height="12" rx="2"/><path d="M6 3v4m8-4v4M3 9h14m-7 2v4m-2-2h4"/></svg>';
  calendar.setAttribute("title", t("calendar_menu_title"));
  calendar.setAttribute("aria-label", `${t("calendar_menu_title")}：${calendarTitle(entry)}`);
  calendar.addEventListener("click", (event) => {
    event.stopPropagation?.();
    const rect = calendar.getBoundingClientRect();
    openDeadlineContextMenu(entry, { clientX: event.clientX || rect.left, clientY: event.clientY || rect.bottom });
  });
  return calendar;
}

function createAppendButton(item) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "append-stage";
  button.textContent = t("append_stage");
  button.setAttribute("title", t("append_stage"));
  button.setAttribute("aria-label", t("append_stage") + " · " + item.title);
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    manualEditor.startAppend(item);
  });
  return button;
}

// Measure only visible labels. The date keeps its natural width as the popup,
// language and time format change. Hidden rows need no running animations.
const stageWidths = globalThis.ResizeObserver && new ResizeObserver(entries => {
  const widths = entries.map(({ target, contentRect }) => ({
    label: target,
    overflow: target.firstElementChild.getBoundingClientRect().width - contentRect.width,
  }));
  for (const { label, overflow } of widths) {
    label.classList.toggle("is-scrolling", overflow > 0.5);
    if (overflow <= 0.5) {
      label.removeAttribute("title");
      continue;
    }
    label.title = label.textContent;
    // Each direction contributes half of the pause at the turning point.
    const hold = 1.2;
    const duration = 2 * hold + Math.max(1.5, overflow / 30);
    label.style.setProperty("--stage-offset", `${-overflow}px`);
    label.style.setProperty("--stage-duration", `${duration}s`);
    label.style.setProperty("--stage-hold", `${100 * hold / duration}%`);
  }
});
const visibleStages = stageWidths && new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting && target.isConnected) stageWidths.observe(target);
    else {
      stageWidths.unobserve(target);
      target.classList.remove("is-scrolling");
    }
  }
});

function createGroupedCard(card, now) {
  const { item, items, conferenceId, manualGroupId, groupKey } = card;
  const li = createCardElement(card);
  li.classList.add(manualGroupId ? "manual-group" : "conference-group");
  if (manualGroupId) li.dataset.manualGroupId = manualGroupId;
  else li.dataset.conferenceId = conferenceId;
  const header = document.createElement("div");
  header.className = "item-header";
  const title = document.createElement(item.url ? "a" : "span");
  title.className = "item-title conference-title";
  title.textContent = card.title;
  if (item.url) {
    title.href = normalizeConferenceUrl(item.url);
    title.target = "_blank";
    title.rel = "noopener noreferrer";
    title.setAttribute("title", t("open_site"));
  }
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "delete-btn";
  remove.textContent = t("remove_card");
  const removeHint = t("remove_card_hint")(card.title);
  remove.setAttribute("title", removeHint);
  remove.setAttribute("aria-label", removeHint);
  remove.addEventListener("click", () => {
    if (manualGroupId) sendDeadlineMutation("removeManualGroup", { manualGroupId });
    else removeConference(conferenceId);
  });
  header.append(title, createCountdown(card, now));
  li.appendChild(header);
  const badges = conferenceId ? renderConferenceBadges(item, "item-badges") : null;

  const next = document.createElement("div");
  next.className = "conference-next";
  const stage = document.createElement("span");
  stage.className = "conference-next-label";
  const stageText = document.createElement("span");
  stageText.textContent = getDeadlineStageLabel(item, items);
  stage.appendChild(stageText);
  visibleStages?.observe(stage);
  const date = createSummaryDate(item);
  date.className = "conference-next-date";
  next.append(stage, date);
  li.appendChild(next);

  const details = document.createElement("details");
  details.className = "conference-details";
  details.open = expandedGroups.has(groupKey);
  const summary = document.createElement("summary");
  const updateSummary = () => {
    const label = t(details.open ? "conference_collapse" : "conference_expand")(items.length);
    summary.setAttribute("aria-label", `${card.title}：${label}`);
    summary.setAttribute("title", label);
  };
  updateSummary();
  li.addEventListener("click", (event) => {
    // The summary already handles pointer and keyboard activation natively.
    if (event.defaultPrevented || event.target.closest("a, button, summary")) return;
    if (document.getSelection()?.isCollapsed === false) return;
    details.open = !details.open;
  });
  details.addEventListener("toggle", () => {
    // Reveal the new rows near the bottom without scrolling on a data refresh.
    if (details.open && !expandedGroups.has(groupKey) && li.isConnected) {
      li.scrollIntoView({ block: "nearest" });
    }
    if (details.open) expandedGroups.add(groupKey);
    else expandedGroups.delete(groupKey);
    updateSummary();
  });
  const stages = document.createElement("ol");
  stages.className = "conference-stages";
  for (const entry of items) {
    const row = document.createElement("li");
    row.className = "conference-stage";
    const isNext = card.upcoming && entry === item;
    if (isNext) row.classList.add("is-next");
    if (selectedDay && agendaDayKey(toTimestamp(entry.datetime)) === selectedDay) row.classList.add("on-day");
    const heading = document.createElement("div");
    heading.className = "stage-heading";
    const label = document.createElement("span");
    label.className = "stage-label";
    label.textContent = getDeadlineStageLabel(entry, items);
    heading.appendChild(label);
    const timestamp = toTimestamp(entry.datetime);
    const stageStatus = timestamp === null ? "pending" : deadlineStatus(timestamp - now);
    row.classList.add("is-" + stageStatus);
    if (stageStatus === "past") {
      const status = document.createElement("span");
      status.className = "stage-status";
      status.textContent = t("stage_finished");
      heading.appendChild(status);
    }
    if (isNext) row.setAttribute("aria-label", `${t("conference_next")}：${label.textContent}`);
    const time = document.createElement("div");
    time.className = "stage-date";
    time.textContent = formatDate(entry.datetime);
    const actions = document.createElement("div");
    actions.className = "stage-actions";
    if (timestamp !== null) {
      actions.appendChild(createCalendarButton(entry));
    }
    const hide = document.createElement("button");
    hide.type = "button";
    hide.className = "stage-remove";
    hide.textContent = "×";
    hide.setAttribute("title", t("remove_stage"));
    hide.setAttribute("aria-label", `${t("remove_stage")}：${calendarTitle(entry)}`);
    hide.addEventListener("click", () => removeDeadline(entry.originalIndex, entry));
    actions.appendChild(hide);
    row.append(heading, time, actions);
    attachDeadlineContextMenu(row, entry);
    stages.appendChild(row);
  }
  const footer = document.createElement("div");
  footer.className = "conference-info";
  if (badges) footer.appendChild(badges);
  if (manualGroupId) footer.appendChild(createAppendButton(item));
  footer.appendChild(remove);
  details.append(summary, stages, footer);
  li.appendChild(details);
  appendStageIcon(li, item);
  attachDeadlineContextMenu(li, item);
  return li;
}

async function addImportedConference(items) {
  if (chrome.runtime.sendMessage) {
    const added = await sendDeadlineMutation("addMany", { items, fromSearchCache: catalogFromCache });
    // Reveal a single search hit, especially when TBD sorts below dated cards.
    // Leave multi-result lists open for adding several conferences in a row.
    if (added && ccfddlList.children.length === 1) {
      ccfddlSearchInput.value = "";
      setCcfddlDropdownOpen(false);
      const saved = Array.from(listEl.children).find((entry) => entry.dataset.conferenceId === items[0].conferenceId);
      saved?.scrollIntoView({ block: "nearest" });
    }
    return added;
  }
  chrome.storage.local.get({ [STORAGE_KEY]: [] }, (result) => {
    const updated = [...result[STORAGE_KEY]];
    for (const item of items) {
      if (!updated.some((entry) => entry.conferenceDeadlineId === item.conferenceDeadlineId)) updated.push(item);
    }
    saveDeadlines(updated);
  });
}

function removeConference(conferenceId) {
  expandedGroups.delete(conferenceId);
  if (chrome.runtime.sendMessage) {
    sendDeadlineMutation("removeConference", { conferenceId });
    return;
  }
  chrome.storage.local.get({ [STORAGE_KEY]: [] }, (result) => {
    saveDeadlines(result[STORAGE_KEY].filter((item) => item.conferenceId !== conferenceId));
  });
}

function renderAgenda(now = Date.now()) {
  if (agendaPanel.hidden) return;
  agenda ??= createAgenda((day, { returnToToday }) => {
    if (isAgendaOpen && !returnToToday) setAgendaOpen(false);
    applyFilter("all", day);
  });
  agenda.render(savedDeadlines, now, selectedDay);
}

function setAgendaOpen(open) {
  isAgendaOpen = open;
  syncViews();
  if (open) {
    setCcfddlDropdownOpen(false);
    renderAgenda();
    document.getElementById("close-agenda").focus();
  } else {
    agendaToggle.focus();
  }
}

function applyFilter(filter, day = "") {
  activeFilter = filter;
  selectedDay = day;
  listEl.scrollTop = 0;
  render(savedDeadlines);
}

function groupCardsByFilter(cards) {
  const groups = { all: cards, week: [], pending: [], past: [] };
  for (const card of cards) {
    if (card.pending) groups.pending.push(card);
    else if (!card.upcoming) groups.past.push(card);
    else if (card.status === "urgent" || card.status === "week") groups.week.push(card);
  }
  return groups;
}

function syncFilters(groups) {
  filters.hidden = Boolean(selectedDay);
  document.getElementById("day-filter").hidden = !selectedDay;
  if (selectedDay) {
    const [year, month, day] = selectedDay.split("-");
    document.getElementById("selected-date").textContent = currentDateOrder === "mdy"
      ? [month, day, year].join("/") : [year, month, day].join("/");
    return;
  }
  for (const button of filterButtons) {
    const filter = button.dataset.filter;
    button.setAttribute("aria-pressed", String(filter === activeFilter));
    button.querySelector(".filter-count").textContent = groups[filter].length;
  }
}

function render(deadlines) {
  savedDeadlines = deadlines;
  closeDeadlineContextMenu();
  visibleStages?.disconnect();
  stageWidths?.disconnect();
  listEl.innerHTML = "";
  // Use one instant for grouping, reminders and expanded stages at a boundary.
  const now = Date.now();
  scheduleAutoRefresh(deadlines, now);
  renderAgenda(now);
  const groups = groupCardsByFilter(getDeadlineCards(deadlines, now, selectedDay));
  syncFilters(groups);
  const sorted = groups[activeFilter];
  const visibleGroups = new Set(deadlines.map(deadlineGroupKey));
  for (const id of expandedGroups) if (!visibleGroups.has(id)) expandedGroups.delete(id);

  if (sorted.length === 0) {
    emptyEl.hidden = false;
    const filtered = selectedDay || activeFilter !== "all";
    const message = selectedDay ? "empty_day" : filtered ? "empty_" + activeFilter : "empty_state";
    document.getElementById("empty-title").textContent = t(message);
    document.getElementById("empty-hint").hidden = Boolean(filtered);
    emptyAction.textContent = t(filtered ? "all_dates" : "import_section");
    return;
  }

  emptyEl.hidden = true;

  sorted.forEach((card) => {
    if (card.groupKey) {
      listEl.appendChild(createGroupedCard(card, now));
      return;
    }
    const item = card.item;
    const li = createCardElement(card);
    const hasLink = Boolean(item.url);

    if (hasLink) {
      li.classList.add("is-linkable");
      li.tabIndex = 0;
      li.setAttribute("role", "link");
      li.setAttribute("title", t("open_site", "打开会议官网"));
      li.addEventListener("click", () => openDeadlineLink(item.url));
      li.addEventListener("keydown", (event) => {
        if (event.target !== li) return;
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        openDeadlineLink(item.url);
      });
    }

    const header = document.createElement("div");
    header.className = "item-header";

    const title = document.createElement("span");
    title.className = "item-title";
    title.textContent = item.title;

    const del = document.createElement("button");
    del.className = "delete-btn";
    del.type = "button";
    del.setAttribute("aria-label", `${t("delete_item")} ${item.title}`);
    del.setAttribute("title", t("delete_item"));
    del.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M8 5V3h4v2M5 5l1 12h8l1-12M8.5 8v6m3-6v6"/></svg>';
    del.addEventListener("click", (event) => {
      event.stopPropagation();
      removeDeadline(item.originalIndex, item);
    });

    header.append(title, createCountdown(card, now), del);

    const meta = document.createElement("div");
    meta.className = "item-meta";
    if (item.source === "manual") {
      const actions = document.createElement("span");
      actions.className = "manual-actions";
      actions.append(createAppendButton(item), createCalendarButton(item));
      meta.appendChild(actions);
    }
    meta.appendChild(createSummaryDate(item));

    const badgeList = renderConferenceBadges(item, "item-badges");
    attachDeadlineContextMenu(li, item);
    if (badgeList) {
      li.append(header, badgeList, meta);
    } else {
      li.append(header, meta);
    }
    appendStageIcon(li, item);
    listEl.appendChild(li);
  });
}

function openDeadlineLink(url) {
  const normalizedUrl = normalizeConferenceUrl(url);
  if (!normalizedUrl) return;
  openUrlInTab(normalizedUrl);
}

function readLocalStorage(defaults) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (error, result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      if (error) reject(error);
      else resolve(result);
    };
    const timeout = setTimeout(() => {
      finish(new Error("Local storage read timed out"));
    }, STORAGE_READ_TIMEOUT_MS);

    try {
      chrome.storage.local.get(defaults, (result) => {
        // Read lastError even for a late callback to avoid an unchecked error.
        const error = chrome.runtime.lastError;
        finish(error ? new Error(error.message) : null, result);
      });
    } catch (error) {
      finish(error);
    }
  });
}

function validateStoredDeadlines(deadlines) {
  if (!Array.isArray(deadlines) || deadlines.some((item) => !item || typeof item !== "object" || Array.isArray(item))) {
    throw new Error("Saved deadlines have an invalid format");
  }
  return deadlines;
}

let backgroundUnavailable = false;

function setPopupStatus(state, messageKey = "popup_load_failed") {
  // A successful storage read cannot repair a missing background worker.
  if (state === "ready" && backgroundUnavailable) {
    state = "error";
    messageKey = "popup_background_unavailable";
  }
  popupStatus.hidden = state === "ready";
  popupStatus.dataset.state = state;
  popupStatus.dataset.recovery = state === "error" && messageKey === "popup_background_unavailable" ? "reload" : "read";
  popupStatusMessage.textContent = t(state === "error" ? messageKey : "popup_loading");
  popupRetryBtn.textContent = t(popupStatus.dataset.recovery === "reload" ? "reload_extension" : messageKey === "popup_save_failed" ? "refresh_button" : "retry");
  popupRetryBtn.hidden = state !== "error";
}

function loadDeadlines() {
  if (!isPopupReady) return initializePopup();
  if (deadlineLoadPromise) return deadlineLoadPromise;
  listEl.setAttribute("aria-busy", "true");
  // Keep the layout stable while refreshing a list that is already visible.
  if (!popupStatus.hidden) setPopupStatus("loading");
  deadlineLoadPromise = readLocalStorage({ [STORAGE_KEY]: [] }).then((result) => {
    render(validateStoredDeadlines(result[STORAGE_KEY]));
    setPopupStatus("ready");
  }).catch((error) => {
    console.error("[CCF DDL Tracker] Could not reload deadlines:", error);
    setPopupStatus("error");
    scheduleAutoRefresh();
    return false;
  }).finally(() => {
    listEl.setAttribute("aria-busy", "false");
    deadlineLoadPromise = null;
  });
  return deadlineLoadPromise;
}

let deadlineSyncPromise = null;
async function refreshSavedDeadlineDates(automatic = false) {
  if (!chrome.runtime.sendMessage) return null;
  // A full refresh has more work than a startup check. The worker shares
  // the download even when both messages arrive during the same request.
  const task = (async () => {
    try {
      const response = await chrome.runtime.sendMessage({
        type: "ccfddl-sync", action: "refreshDeadlines", automatic, full: !automatic,
      });
      if (!response?.ok) throw new Error("deadline_sync_failed");
      if (response.skipped) return response;
      // Read the current store, rather than rendering a potentially stale
      // response after a concurrent add/remove in another popup.
      if (deadlineLoadPromise) await deadlineLoadPromise;
      const localOk = await loadDeadlines();
      return { ...response, localOk };
    } catch (error) {
      console.warn("[CCF DDL Tracker] Could not refresh official deadlines:", error);
      return null;
    }
  })();
  deadlineSyncPromise = task;
  try { return await task; }
  finally { if (deadlineSyncPromise === task) deadlineSyncPromise = null; }
}

async function refreshHome() {
  if (homeRefreshing || refreshDeadlinesBtn.disabled) return;
  homeRefreshing = true;
  clearTimeout(refreshFeedbackTimer);
  refreshFeedback.textContent = "";
  refreshFeedback.hidden = true;
  refreshDeadlinesBtn.classList.remove("is-success");
  refreshDeadlinesBtn.classList.add("is-syncing");
  refreshDeadlinesBtn.setAttribute("aria-busy", "true");
  syncRefreshButtons();
  globalThis.renderStarSync?.();

  // Recalculate local reminders immediately, including offline. Wait for
  // every enabled source before indicating completion or a partial failure.
  const [local, conferences, news] = await Promise.allSettled([
    loadDeadlines(),
    loadCcfddlData({ refresh: "home" }),
    globalThis.conferenceNews?.refresh(),
  ]);
  const { failures, starsStatus } = conferences.value ?? { failures: ["refresh_catalog"] };
  if ((local.status === "rejected" || local.value === false) && !failures.includes("refresh_local")) {
    failures.push("refresh_local");
  }
  if (news.status === "rejected" || news.value === false) failures.push("news_title");
  const pending = ["open_website", "sign_in", "pending"].includes(starsStatus);
  if (starsStatus && !pending && starsStatus !== "account_changed") failures.push("refresh_stars");
  const success = !failures.length && !starsStatus;
  homeRefreshing = false;
  syncRefreshButtons();
  globalThis.renderStarSync?.();
  refreshDeadlinesBtn.classList.remove("is-syncing");
  refreshDeadlinesBtn.setAttribute("aria-busy", "false");
  refreshDeadlinesBtn.classList.toggle("is-success", success);
  refreshFeedback.classList.toggle("visually-hidden", success);
  refreshFeedback.classList.toggle("is-pending", pending && !failures.length);
  refreshFeedback.dataset.failures = failures.join(" ");
  if (failures.length) {
    delete refreshFeedback.dataset.i18n;
    renderRefreshFailures(refreshFeedback);
  } else {
    refreshFeedback.dataset.i18n = success ? "refresh_done" : `refresh_${starsStatus}`;
    refreshFeedback.textContent = t(refreshFeedback.dataset.i18n);
  }
  refreshFeedback.hidden = false;
  refreshFeedbackTimer = setTimeout(() => {
    refreshDeadlinesBtn.classList.remove("is-success");
    refreshFeedback.hidden = true;
  }, success ? 1400 : 5000);
}

function shouldIgnoreStartupInteraction() {
  return performance.now() - popupOpenedAt < STARTUP_CLICK_GUARD_MS;
}

function scheduleAutoRefresh(deadlines = [], now = Date.now()) {
  clearTimeout(refreshTimer);
  if (document.hidden) return;

  // Wake early when a filter count or reminder is about to change.
  const boundaries = [MS_PER_WEEK, MS_PER_DAY, MS_PER_MINUTE, 0];
  let next = now + MS_PER_MINUTE;
  for (const { datetime } of deadlines) {
    const timestamp = toTimestamp(datetime);
    if (timestamp === null || timestamp < now) continue;
    const left = timestamp - now;
    const boundary = boundaries.find((duration) => left >= duration);
    next = Math.min(next, timestamp - boundary + 1);
  }
  refreshTimer = window.setTimeout(() => {
    if (!document.hidden) loadDeadlines();
  }, Math.max(0, next - Date.now()));
}

function watchPopupVisibility() {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearTimeout(refreshTimer);
    else loadDeadlines();
  });

  window.addEventListener("focus", () => {
    // Replacing a pressed summary/button between pointerdown and click loses the action.
    if (!listEl.matches(":active")) loadDeadlines();
  });
}

function saveDeadlines(deadlines) {
  chrome.storage.local.set({ [STORAGE_KEY]: deadlines }, () => {
    render(deadlines);
  });
}

async function sendDeadlineMutation(action, data) {
  try {
    const response = await chrome.runtime.sendMessage({ type: "ccfddl-sync", action, ...data });
    if (!response) throw new Error("background_unavailable");
    if (!response?.ok) throw new Error("Could not save deadlines");
    if (action === "add" || action === "addMany") {
      activeFilter = "all";
      selectedDay = "";
      listEl.scrollTop = 0;
    }
    render(validateStoredDeadlines(response.deadlines));
    backgroundUnavailable = false;
    setPopupStatus("ready");
    return true;
  } catch (error) {
    console.error("[CCF DDL Tracker] Could not save deadlines:", error);
    backgroundUnavailable = /background_unavailable|Receiving end does not exist|Could not establish connection|Extension context invalidated/i.test(error?.message || "");
    setPopupStatus("error", backgroundUnavailable ? "popup_background_unavailable" : "popup_save_failed");
    return false;
  }
}

function removeDeadline(index, item) {
  if (chrome.runtime.sendMessage) {
    sendDeadlineMutation("remove", { item });
    return;
  }
  chrome.storage.local.get({ [STORAGE_KEY]: [] }, (result) => {
    const updated = result[STORAGE_KEY].filter((_, idx) => idx !== index);
    saveDeadlines(updated);
  });
}

const manualEditor = createManualEditor();
form.addEventListener("submit", manualEditor.submit);

langToggle.addEventListener("click", () => {
  const next = currentLang === "zh" ? "en" : "zh";
  setLanguage(next);
});

function initializePopup() {
  if (isPopupReady) return Promise.resolve();
  if (popupInitialization) return popupInitialization;
  setPopupStatus("loading");
  listEl.setAttribute("aria-busy", "true");
  const controls = [addActionBtn, importActionBtn, refreshDeadlinesBtn, langToggle, settingsToggle, zoneShortcut, agendaToggle, ...filterButtons];
  controls.forEach((control) => { control.disabled = true; });
  performance.mark("ccf-popup-initialize");
  performance.mark("ccf-popup-storage-start");

  // Preferences and deadlines share one read, so the first list render does
  // not wait for a second storage round trip or for the background worker.
  popupInitialization = readLocalStorage({
    [STORAGE_KEY]: [],
    [LANG_STORAGE_KEY]: "zh",
    [TIME_FORMAT_STORAGE_KEY]: "24h",
    [DATE_ORDER_STORAGE_KEY]: "ymd",
    [TIMEZONE_STORAGE_KEY]: DEFAULT_TIME_ZONE,
    [PRECISE_COUNTDOWN_STORAGE_KEY]: true,
    [CARD_INFO_STORAGE_KEY]: true,
    [CARD_INFO_FIELDS_STORAGE_KEY]: DEFAULT_CARD_INFO_FIELDS,
    [ACTIVE_PANEL_STORAGE_KEY]: "import",
    [ADD_FORM_DRAFT_STORAGE_KEY]: null,
    conferenceNewsEnabled: true,
    conferenceNewsCache: null,
    conferenceNewsRetryAt: 0,
  }).then((result) => {
    performance.mark("ccf-popup-storage-end");
    performance.measure("ccf-popup-storage-read", "ccf-popup-storage-start", "ccf-popup-storage-end");
    const deadlines = validateStoredDeadlines(result[STORAGE_KEY]);
    currentLang = result[LANG_STORAGE_KEY] || "zh";
    currentTimeFormat = result[TIME_FORMAT_STORAGE_KEY] || "24h";
    currentDateOrder = result[DATE_ORDER_STORAGE_KEY] || "ymd";
    currentTimeZone = sanitizeTimeZone(result[TIMEZONE_STORAGE_KEY] || DEFAULT_TIME_ZONE);
    isPreciseCountdownEnabled = Boolean(result[PRECISE_COUNTDOWN_STORAGE_KEY]);
    isCardInfoEnabled = Boolean(result[CARD_INFO_STORAGE_KEY]);
    currentCardInfoFields = normalizeCardInfoFields(result[CARD_INFO_FIELDS_STORAGE_KEY]);
    const restoreForm = result[ACTIVE_PANEL_STORAGE_KEY] === "add";
    applyTranslations();
    restoreAddFormDraft(result[ADD_FORM_DRAFT_STORAGE_KEY]);
    setAddFormExpanded(restoreForm);
    setSettingsOpen(false);
    renderCcfddlList(ccfddlItems);
    render(deadlines);
    isPopupReady = true;
    setPopupStatus("ready");
    watchPopupVisibility();
    // Paint local cards first; public catalog sync never blocks startup.
    refreshSavedDeadlineDates(true);
    globalThis.conferenceNews?.init(result);
    performance.mark("ccf-popup-ready");
    performance.measure("ccf-popup-initialization", "ccf-popup-initialize", "ccf-popup-ready");
    // Record the first available frame without making readiness depend on it.
    window.requestAnimationFrame?.(() => {
      performance.mark("ccf-popup-frame-after-ready");
      performance.measure("ccf-popup-ready-to-frame", "ccf-popup-ready", "ccf-popup-frame-after-ready");
    });
  }).catch((error) => {
    console.error("[CCF DDL Tracker] Popup initialization failed:", error);
    setPopupStatus("error");
  }).finally(() => {
    controls.forEach((control) => { control.disabled = !isPopupReady; });
    listEl.setAttribute("aria-busy", "false");
    popupInitialization = null;
  });
  return popupInitialization;
}

popupRetryBtn.addEventListener("click", () => {
  if (popupStatus.dataset.recovery === "reload") {
    chrome.runtime.reload();
    return;
  }
  loadDeadlines();
});

addActionBtn.addEventListener("click", toggleAddPanel);
document.getElementById("cancel-add").addEventListener("click", toggleAddPanel);
document.getElementById("back-add").addEventListener("click", toggleAddPanel);
importActionBtn.addEventListener("click", focusSearch);
closeSearch.addEventListener("click", () => {
  ccfddlSearchInput.value = "";
  setCcfddlDropdownOpen(false);
  importActionBtn.focus();
});
settingsToggle.addEventListener("click", () => setSettingsOpen(!isSettingsOpen));
document.getElementById("close-settings").addEventListener("click", () => {
  setSettingsOpen(false);
  settingsToggle.focus();
});
agendaToggle.addEventListener("click", () => setAgendaOpen(true));
document.getElementById("close-agenda").addEventListener("click", () => setAgendaOpen(false));
wideScreen?.addEventListener("change", () => {
  isAgendaOpen = false;
  syncViews();
  renderAgenda();
});
for (const button of filterButtons) {
  button.addEventListener("click", () => applyFilter(button.dataset.filter));
}
clearDay.addEventListener("click", () => {
  applyFilter("all");
  filterButtons[0].focus();
});
emptyAction.addEventListener("click", () => {
  if (selectedDay || activeFilter !== "all") applyFilter("all");
  else focusSearch();
});
timeFormatInputs.forEach((input) => {
  input.addEventListener("change", () => {
    if (!input.checked) return;
    setTimeFormat(input.value);
  });
});
dateOrderInputs.forEach((input) => {
  input.addEventListener("change", () => {
    if (!input.checked) return;
    setDateOrder(input.value);
  });
});
preciseCountdownToggle?.addEventListener("change", () => {
  setPreciseCountdown(preciseCountdownToggle.checked);
});
cardInfoToggle?.addEventListener("change", () => {
  setCardInfo(cardInfoToggle.checked);
});
// An options tab and the toolbar popup can both be open.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  const toggle = changes[CARD_INFO_STORAGE_KEY];
  const fields = changes[CARD_INFO_FIELDS_STORAGE_KEY];
  if (!toggle && !fields) return;
  applyCardInfo(
    toggle ? Boolean(toggle.newValue ?? true) : isCardInfoEnabled,
    fields ? normalizeCardInfoFields(fields.newValue) : currentCardInfoFields,
  );
});
cardInfoFieldInputs.forEach((input) => {
  input.addEventListener("change", () => {
    setCardInfoFields({
      ...currentCardInfoFields,
      [input.value]: input.checked,
    });
  });
});
form.addEventListener("input", saveAddFormDraft);
form.addEventListener("change", saveAddFormDraft);
timeZoneSelect?.addEventListener("change", () => {
  setTimeZone(timeZoneSelect.value);
});
contextMenuButtons.forEach((button) => {
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    handleDeadlineContextAction(button.dataset.contextAction);
  });
});
importOrderButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (selectedImportOrder === button.dataset.order) return;
    selectedImportOrder = button.dataset.order;
    ccfddlList.scrollTop = 0;
    filterCcfddlList();
  });
});
ccfddlSearchInput.addEventListener("focus", () => {
  if (isCcfddlDropdownOpen || shouldIgnoreStartupInteraction()) return;
  openCcfddlDropdown().catch(() => {});
});
ccfddlSearchInput.addEventListener("click", () => {
  // Ignore automatic focus on startup, but accept an explicit first click.
  if (isCcfddlDropdownOpen || !isPopupReady) return;
  openCcfddlDropdown().catch(() => {});
});
ccfddlSearchInput.addEventListener("input", () => {
  ccfddlList.scrollTop = 0;
  if (!isCcfddlDropdownOpen || expireSearchData()) openCcfddlDropdown();
  else filterCcfddlList();
});
ccfddlSearchInput.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    if (!isCcfddlDropdownOpen) openCcfddlDropdown();
    ccfddlList.querySelector(".import-add")?.focus();
  }
});
refreshImportBtn.addEventListener("click", async () => {
  if (refreshImportBtn.disabled) return;
  clearTimeout(searchFeedbackTimer);
  const report = await loadCcfddlData({ refresh: "search" });
  if (report && !report.failures.length) {
    refreshImportBtn.classList.add("is-success");
    searchFeedbackTimer = setTimeout(() => refreshImportBtn.classList.remove("is-success"), 1400);
  }
});
refreshDeadlinesBtn.addEventListener("click", refreshHome);
document.addEventListener("keydown", (event) => {
  if (event.defaultPrevented) return;
  if (event.key === "/" && !event.ctrlKey && !event.altKey && !event.metaKey
    && !workspace.hidden && !tracker.hidden && isPopupReady && !event.target.matches("input, textarea, select")) {
    event.preventDefault();
    focusSearch();
    return;
  }
  if (event.key !== "Escape") return;
  if (activeContextDeadline) closeDeadlineContextMenu();
  else if (isCcfddlDropdownOpen) {
    setCcfddlDropdownOpen(false);
    importActionBtn.focus();
  } else if (isSettingsOpen) {
    setSettingsOpen(false);
    settingsToggle.focus();
  } else if (isAddFormExpanded) toggleAddPanel();
  else if (isAgendaOpen) setAgendaOpen(false);
  else if (selectedDay) applyFilter("all");
  else return;
  event.preventDefault();
});
function dismissOutside(event) {
  if (activeContextDeadline && !deadlineContextMenu.contains(event.target)) closeDeadlineContextMenu();
  if (isCcfddlDropdownOpen && !importPanel.contains(event.target) && !deadlineContextMenu.contains(event.target)) {
    setCcfddlDropdownOpen(false);
  }
}
document.addEventListener("pointerdown", dismissOutside);
document.addEventListener("focusin", dismissOutside);
window.addEventListener("blur", closeDeadlineContextMenu);

// Do not wait for requestAnimationFrame: a still-hidden popup may not receive
// frames. Yield to document loading before touching storage or formatting dates.
window.setTimeout(initializePopup, 0);
