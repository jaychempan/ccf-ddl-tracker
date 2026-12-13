// Navigation-to-script timing includes delays before our initialization runs.
// It does not measure the earlier toolbar click or when Chrome shows the window.
performance.mark("ccf-popup-script-start");
performance.measure("ccf-popup-document-to-script", { start: 0, end: "ccf-popup-script-start" });
document.addEventListener("DOMContentLoaded", () => {
  performance.mark("ccf-popup-dom-ready");
  performance.measure("ccf-popup-document-to-dom", { start: 0, end: "ccf-popup-dom-ready" });
}, { once: true });

const STORAGE_KEY = "deadlines";
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const REFRESH_INTERVAL_MS = 60 * 1000;
const STARTUP_CLICK_GUARD_MS = 300;
const STORAGE_READ_TIMEOUT_MS = 3000;
const CONFERENCE_FETCH_TIMEOUT_MS = 10000;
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
const countEl = document.getElementById("count");
const addActionBtn = document.getElementById("show-add-panel");
const importActionBtn = document.getElementById("show-import-panel");
const addPanel = document.getElementById("add-panel");
const importPanel = document.getElementById("import-panel");
const ccfddlSearchInput = document.getElementById("ccfddl-search");
const ccfddlDropdown = document.getElementById("ccfddl-dropdown");
const ccfddlList = document.getElementById("ccfddl-list");
const ccfddlEmpty = document.getElementById("ccfddl-empty");
const langToggle = document.getElementById("lang-toggle");
const settingsToggle = document.getElementById("settings-toggle");
const settingsPanel = document.getElementById("settings-panel");
const refreshDeadlinesBtn = document.getElementById("refresh-deadlines");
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
let currentLang = "zh";
const LANG_STORAGE_KEY = "language";
let currentTimeFormat = "24h";
let currentDateOrder = "ymd";
let currentTimeZone = DEFAULT_TIME_ZONE;
let isPreciseCountdownEnabled = true;
let isCardInfoEnabled = true;
let currentCardInfoFields = { ...DEFAULT_CARD_INFO_FIELDS };
let refreshTimer = null;
let refreshButtonAnimationTimer = null;
let isAddFormExpanded = false;
let isCcfddlExpanded = false;
let isCcfddlDropdownOpen = false;
let isCcfddlLoading = false;
let isSettingsOpen = false;
let activeContextDeadline = null;
const expandedConferences = new Set();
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
    subtitle_zh: "一键添加和管理你的截止日期，徽标显示最近的剩余天数",
    subtitle_en: "",
    open: "打开 CCFDDL",
    contribute: "共同开发",
    github_repo: "GitHub 仓库",
    official_site: "插件主页",
    add_section: "新增截止日期",
    add_hint: "手动填写标题、日期和时间",
    title_label: "标题",
    title_placeholder: "例如：ACL 2025",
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
    link_label: "卡片链接",
    link_placeholder: "例如：https://2025.aclweb.org",
    add_button: "添加",
    import_section: "从 CCFDDL 导入",
    import_hint_short: "加载推荐会议并一键加入",
    loading: "加载中...",
    popup_loading: "正在读取已保存的截止日期...",
    popup_load_failed: "读取本地数据失败，请重试。已保存的数据不会被清空。",
    popup_save_failed: "无法确认保存结果，请刷新列表后再试。",
    popup_background_unavailable: "扩展后台未连接，请重新加载扩展后再试。已有数据会保留。",
    reload_extension: "重新加载扩展",
    retry: "重试",
    search_label: "搜索会议",
    search_placeholder: "例如：ICML / SIGMOD",
    import_click_hint: "点击搜索框可获取最新会议列表",
    import_empty: "推荐会议会显示在这里",
    my_section: "我的截止日期",
    context_hint: "右键已公布的日期可添加到日历",
    empty_state: "还没有添加任何截止日期",
    refresh_button: "刷新",
    refresh_official: "同步官网最新截止时间",
    settings_button: "设置",
    settings_title: "设置",
    theme_label: "外观",
    theme_system: "跟随系统",
    theme_light: "浅色",
    theme_dark: "深色",
    timezone_label: "显示时区",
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
    countdown_label: "倒计时显示",
    countdown_precise: "显示小时和分钟",
    card_info_label: "会议标签",
    card_info_show: "在我的截止日期中显示会议标签",
    card_info_field_ccf: "CCF 等级",
    card_info_field_sub: "CCF 分类",
    card_info_field_core: "CORE 等级",
    card_info_field_thcpl: "TH-CPL 等级",
    card_info_field_place: "地点",
    open_site: "打开卡片链接",
    add_item: "添加",
    delete_item: "删除",
    remove_conference: "移除会议",
    remove_stage: "移除节点",
    add_conference: "添加会议",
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
    remaining: (days) => `剩余 ${days} 天`,
    remaining_precise: ({ days, hours, minutes }) => {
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
    subtitle_zh: "",
    subtitle_en: "Add and manage your deadlines in one click, and show the nearest days left",
    open: "Open CCFDDL",
    contribute: "Contribute",
    github_repo: "GitHub repository",
    official_site: "Extension Home",
    add_section: "Add DDL",
    add_hint: "Add a title, date, and time",
    title_label: "Title",
    title_placeholder: "e.g., ACL 2025",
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
    link_label: "Card Link",
    link_placeholder: "e.g., https://2025.aclweb.org",
    add_button: "Add",
    import_section: "Import CCFDDL",
    import_hint_short: "Browse conferences and add them fast",
    loading: "Loading...",
    popup_loading: "Loading saved deadlines...",
    popup_load_failed: "Could not load local data. Retry; your saved data has not been cleared.",
    popup_save_failed: "Could not confirm the save. Refresh the list before trying again.",
    popup_background_unavailable: "The extension background is unavailable. Reload the extension and try again. Saved data will be kept.",
    reload_extension: "Reload extension",
    retry: "Retry",
    search_label: "Search",
    search_placeholder: "e.g., ICML / SIGMOD",
    import_click_hint: "Click the search box to load the latest conferences",
    import_empty: "Recommended conferences will appear here",
    my_section: "My DDLs",
    context_hint: "Right-click a confirmed date to add it to your calendar",
    empty_state: "No deadlines yet",
    refresh_button: "Refresh",
    refresh_official: "Sync latest official deadlines",
    settings_button: "Settings",
    settings_title: "Settings",
    theme_label: "Appearance",
    theme_system: "System",
    theme_light: "Light",
    theme_dark: "Dark",
    timezone_label: "Display Time Zone",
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
    countdown_label: "Countdown Display",
    countdown_precise: "Show hours and minutes",
    card_info_label: "Conference Tags",
    card_info_show: "Show conference tags in My DDLs",
    card_info_field_ccf: "CCF rank",
    card_info_field_sub: "CCF category",
    card_info_field_core: "CORE rank",
    card_info_field_thcpl: "TH-CPL rank",
    card_info_field_place: "Place",
    open_site: "Open card link",
    add_item: "Add",
    delete_item: "Delete",
    remove_conference: "Remove conference",
    remove_stage: "Remove date",
    add_conference: "Add conference",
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
    conference_dates: (count) => `${count} dates`,
    conference_expand: (count) => `View ${count} dates`,
    conference_collapse: (count) => `Hide ${count} dates`,
    calendar_menu_title: "Add to Calendar",
    calendar_menu_google: "Add to Google Calendar",
    calendar_menu_apple: "Apple / iCloud Calendar (.ics)",
    calendar_menu_ics: "Download ICS file",
    remaining: (days) => `${days} days left`,
    remaining_precise: ({ days, hours, minutes }) => {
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

function getTimeZoneDisplayLabel(timeZone) {
  const option = STANDARD_TIME_ZONE_MAP.get(timeZone);
  const localizedName =
    option?.[currentLang] ||
    getTimeZoneNamePart(getLocale(), timeZone, "longGeneric") ||
    getTimeZoneNamePart(getLocale(), timeZone, "long") ||
    formatTimeZoneIdentifier(timeZone);
  const offset = getTimeZoneOffsetLabel(timeZone);

  if (!offset) {
    return localizedName;
  }

  return currentLang === "en"
    ? `${localizedName} (${offset})`
    : `${localizedName}（${offset}）`;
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
  syncTimeZoneSelect();
  syncTimeZoneNote();
  syncTimeFormatInputs();
  syncDateOrderInputs();
  syncPreciseCountdownToggle();
  syncCardInfoToggle();
  syncCardInfoFieldInputs();
  datePicker.sync();
  syncActionButtons();
  globalThis.renderStarSync?.();
}

function setLanguage(lang) {
  currentLang = lang;
  applyTranslations();
  chrome.storage.local.set({ [LANG_STORAGE_KEY]: currentLang });
  filterCcfddlList();
  loadDeadlines();
}

function setAddFormExpanded(expanded) {
  isAddFormExpanded = expanded;
  addPanel.hidden = !expanded;
  if (expanded) {
    setCcfddlDropdownOpen(false);
    syncTimeZoneNote();
  } else {
    datePicker.close();
  }
  syncActionButtons();
}

function syncActionButtons() {
  if (addActionBtn) {
    addActionBtn.classList.toggle("is-active", isAddFormExpanded);
    addActionBtn.setAttribute("aria-pressed", isAddFormExpanded ? "true" : "false");
  }
  if (importActionBtn) {
    importActionBtn.classList.toggle("is-active", isCcfddlExpanded);
    importActionBtn.setAttribute("aria-pressed", isCcfddlExpanded ? "true" : "false");
  }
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

function daysLeft(datetime) {
  const ts = toTimestamp(datetime);
  if (ts === null) return null;
  const diff = ts - Date.now();
  return Math.max(0, Math.floor(diff / MS_PER_DAY));
}

function getCountdownParts(datetime) {
  const ts = toTimestamp(datetime);
  if (ts === null) return null;

  const diff = Math.max(0, ts - Date.now());
  const totalMinutes = Math.floor(diff / (60 * 1000));
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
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

  const parts = getDateTimeParts(date, true);
  const year = parts.year;
  const month = parts.month;
  const day = parts.day;
  const dateText =
    currentDateOrder === "mdy"
      ? `${month}/${day}/${year}`
      : `${year}/${month}/${day}`;
  const timeZoneLabel = formatTimeZoneAbbreviation(parts.timeZoneName);
  const timeZoneName = timeZoneLabel ? ` ${timeZoneLabel}` : "";
  if (currentTimeFormat === "12h") {
    const period = parts.dayPeriod ? `${parts.dayPeriod} ` : "";
    return `${dateText} ${period}${parts.hour}:${parts.minute}${timeZoneName}`;
  }

  return `${dateText} ${parts.hour}:${parts.minute}${timeZoneName}`;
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

function getDeadlineIcsFileName(item) {
  const date = getDeadlineDate(item);
  const timeZone = sanitizeTimeZone(currentTimeZone);
  const dateStamp = date ? formatCalendarLocalDate(date, timeZone).replace("T", "-").slice(0, 13) : "deadline";
  const titlePart = sanitizeFileName(item.title) || "deadline";
  return `${titlePart}-${dateStamp}.ics`;
}

function buildDeadlineIcsText(item) {
  const start = getDeadlineDate(item);
  if (!start) return "";

  const end = addMinutes(start, CALENDAR_EVENT_DURATION_MINUTES);
  const normalizedUrl = normalizeConferenceUrl(item.url);
  const uidBase = sanitizeFileName(item.title).toLowerCase() || "deadline";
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
    `SUMMARY:${escapeIcsText(item.title)}`,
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
    text: item.title,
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
  if (open) syncTimeZoneSelect();
  if (settingsPanel) {
    settingsPanel.hidden = !open;
  }
  if (settingsToggle) {
    settingsToggle.setAttribute("aria-expanded", open ? "true" : "false");
  }
}

function setTimeFormat(nextFormat) {
  if (nextFormat !== "24h" && nextFormat !== "12h") return;
  currentTimeFormat = nextFormat;
  syncTimeFormatInputs();
  chrome.storage.local.set({ [TIME_FORMAT_STORAGE_KEY]: currentTimeFormat });
  renderCcfddlList(ccfddlItems);
  loadDeadlines();
}

function setDateOrder(nextOrder) {
  if (nextOrder !== "ymd" && nextOrder !== "mdy") return;
  currentDateOrder = nextOrder;
  syncDateOrderInputs();
  datePicker.sync();
  chrome.storage.local.set({ [DATE_ORDER_STORAGE_KEY]: currentDateOrder });
  renderCcfddlList(ccfddlItems);
  loadDeadlines();
}

function setPreciseCountdown(enabled) {
  isPreciseCountdownEnabled = Boolean(enabled);
  syncPreciseCountdownToggle();
  chrome.storage.local.set({ [PRECISE_COUNTDOWN_STORAGE_KEY]: isPreciseCountdownEnabled });
  loadDeadlines();
}

function setCardInfo(enabled) {
  isCardInfoEnabled = Boolean(enabled);
  syncCardInfoToggle();
  chrome.storage.local.set({ [CARD_INFO_STORAGE_KEY]: isCardInfoEnabled });
  loadDeadlines();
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
  currentCardInfoFields = normalizeCardInfoFields(fields);
  syncCardInfoFieldInputs();
  chrome.storage.local.set({ [CARD_INFO_FIELDS_STORAGE_KEY]: currentCardInfoFields });
  loadDeadlines();
}

function getActivePanelPreference(value) {
  if (value === "add" || value === "import" || value === "none") return value;
  return "import";
}

function getCurrentActivePanel() {
  if (isAddFormExpanded) return "add";
  if (isCcfddlExpanded) return "import";
  return "none";
}

function saveActivePanelPreference() {
  chrome.storage.local.set({ [ACTIVE_PANEL_STORAGE_KEY]: getCurrentActivePanel() });
}

function restoreActivePanelPreference(activePanel) {
  if (activePanel === "add") {
    setCcfddlExpanded(false);
    setAddFormExpanded(true);
    return;
  }

  if (activePanel === "none") {
    setAddFormExpanded(false);
    setCcfddlExpanded(false);
    return;
  }

  setAddFormExpanded(false);
  setCcfddlExpanded(true);
}

function getCurrentAddFormDraft() {
  return {
    title: titleInput?.value || "",
    date: datePicker.value(),
    time: timeInput?.value || "23:59",
    url: cardLinkInput?.value || "",
  };
}

function restoreAddFormDraft(draft) {
  if (!draft || typeof draft !== "object") return;
  if (titleInput) titleInput.value = typeof draft.title === "string" ? draft.title : "";
  datePicker.setValue(typeof draft.date === "string" ? draft.date : "");
  if (timeInput) timeInput.value = typeof draft.time === "string" && draft.time ? draft.time : "23:59";
  if (cardLinkInput) cardLinkInput.value = typeof draft.url === "string" ? draft.url : "";
}

function saveAddFormDraft() {
  chrome.storage.local.set({ [ADD_FORM_DRAFT_STORAGE_KEY]: getCurrentAddFormDraft() });
}

function clearAddFormDraft() {
  chrome.storage.local.remove(ADD_FORM_DRAFT_STORAGE_KEY);
}

function setTimeZone(nextTimeZone) {
  currentTimeZone = sanitizeTimeZone(nextTimeZone);
  syncTimeZoneSelect();
  syncTimeZoneNote();
  chrome.storage.local.set({ [TIMEZONE_STORAGE_KEY]: currentTimeZone });
  renderCcfddlList(ccfddlItems);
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

function renderConferenceBadges(item, className, fields = null) {
  const badges = getConferenceBadges(item, fields);
  if (badges.length === 0) return null;

  const badgeList = document.createElement("div");
  badgeList.className = className;
  badges.forEach((badge) => {
    const badgeEl = document.createElement("span");
    badgeEl.className = "conference-badge";
    badgeEl.textContent = badge;
    badgeList.appendChild(badgeEl);
  });
  return badgeList;
}

function renderCcfddlList(items) {
  closeDeadlineContextMenu();
  ccfddlList.innerHTML = "";

  if (items.length === 0) {
    ccfddlEmpty.style.display = isCcfddlExpanded && isCcfddlDropdownOpen ? "block" : "none";
    return;
  }

  ccfddlEmpty.style.display = "none";
  getDeadlineCards(items).forEach((card) => {
    const item = card.item;
    const li = document.createElement("li");
    li.className = "import-item";

    const header = document.createElement("div");
    header.className = "import-item-header";

    const title = document.createElement("span");
    title.className = "import-title";
    title.textContent = card.title;

    const addBtn = document.createElement("button");
    addBtn.className = "import-add";
    addBtn.textContent = card.conferenceId ? t("add_conference") : t("add_item", "添加");
    addBtn.addEventListener("click", () => card.conferenceId ? addImportedConference(card.items) : addImportedDeadline(item));

    header.append(title, addBtn);

    const meta = document.createElement("div");
    meta.className = "import-meta";
    if (card.conferenceId) {
      const count = t("conference_dates")(card.items.length);
      const stage = getDeadlineStageLabel(item, card.items);
      const hasPending = card.items.some((entry) => entry.datetime === "TBD");
      meta.textContent = card.pending
        ? `${card.items.length > 1 ? count : stage} · TBD · ${t("conference_tracking")}`
        : `${stage} · ${formatDate(item.datetime)} · ${count}${hasPending ? " · TBD" : ""}`;
    } else {
      meta.textContent = formatDate(item.datetime);
    }

    const badgeList = renderConferenceBadges(item, "import-badges");
    if (badgeList) {
      li.append(header, meta, badgeList);
    } else {
      li.append(header, meta);
    }

    attachDeadlineContextMenu(li, item);
    ccfddlList.appendChild(li);
  });
}

function setCcfddlDropdownOpen(open) {
  isCcfddlDropdownOpen = open && isCcfddlExpanded;
  ccfddlDropdown.hidden = !isCcfddlDropdownOpen;

  if (!isCcfddlDropdownOpen) {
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

  if (!expanded) {
    setCcfddlDropdownOpen(false);
  } else if (ccfddlList.children.length === 0 && isCcfddlDropdownOpen) {
    ccfddlEmpty.textContent = t("import_empty", "推荐会议会显示在这里");
    ccfddlEmpty.style.display = "block";
  } else {
    ccfddlEmpty.style.display = "none";
  }

  syncActionButtons();
}

function filterCcfddlList() {
  const keyword = ccfddlSearchInput.value.trim().toLowerCase();
  if (!keyword) {
    renderCcfddlList(ccfddlItems);
    return;
  }
  const normalizedKeyword = normalizeText(keyword);
  const filtered = ccfddlItems.filter((item) => {
    const searchable = getImportSearchText(item).toLowerCase();
    return (
      searchable.includes(keyword) ||
      normalizeText(searchable).includes(normalizedKeyword)
    );
  });
  const matchedEditions = new Set(filtered.map((item) => item.conferenceId).filter(Boolean));
  renderCcfddlList(ccfddlItems.filter((item) => matchedEditions.has(item.conferenceId) || filtered.includes(item)));
}

async function applyLoadedCcfddlItems(items) {
  if (items.length === 0) {
    if (ccfddlItems.length === 0) {
      ccfddlEmpty.textContent = t("import_empty", "推荐会议会显示在这里");
      ccfddlEmpty.style.display = isCcfddlExpanded && isCcfddlDropdownOpen ? "block" : "none";
    }
    return;
  }

  ccfddlItems = items;
  ccfddlEmpty.textContent = t("import_empty", "推荐会议会显示在这里");
  filterCcfddlList();
  await backfillSavedConferenceTags(items);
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

async function fetchConferenceItems(url, parse) {
  const controller = new AbortController();
  let timeout;
  const request = async () => {
    const response = await fetch(url, { cache: "no-store", signal: controller.signal });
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

async function fetchCcfddlItems() {
  await loadConferenceParser();
  try {
    // The legacy GitHub Pages URL redirects through HTTP, outside our HTTPS permissions.
    return await fetchConferenceItems("https://ccfddl.com/conference/allconf.yml", parseAllConfYaml);
  } catch (error) {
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
  return items;
}

async function loadCcfddlData() {
  if (isCcfddlLoading) return;
  isCcfddlLoading = true;
  ccfddlEmpty.textContent = t("loading", "加载中...");
  ccfddlEmpty.style.display = isCcfddlExpanded && isCcfddlDropdownOpen ? "block" : "none";
  try {
    const items = await fetchCcfddlItems();
    const now = Date.now();
    const parsedItems = mergeCcfddlItems(items)
      .filter((item) => item.datetime === "TBD" || toTimestamp(item.datetime) >= now);
    await applyLoadedCcfddlItems(parsedItems);
  } catch (error) {
    console.error("[CCF DDL Tracker] Could not load conference data:", error);
    if (ccfddlItems.length === 0) {
      ccfddlEmpty.textContent = t("load_failed", "加载失败，请稍后重试");
      ccfddlEmpty.style.display = isCcfddlExpanded && isCcfddlDropdownOpen ? "block" : "none";
    }
  } finally {
    isCcfddlLoading = false;
  }
}

async function openCcfddlDropdown() {
  if (!isCcfddlExpanded) return;

  setCcfddlDropdownOpen(true);
  if (ccfddlItems.length > 0) {
    filterCcfddlList();
    return;
  }

  renderCcfddlList([]);
  await loadCcfddlData();
}

async function toggleAddPanel() {
  if (isAddFormExpanded) {
    setAddFormExpanded(false);
    saveActivePanelPreference();
    return;
  }

  setCcfddlExpanded(false);
  setAddFormExpanded(true);
  saveActivePanelPreference();
  titleInput.focus();
}

async function toggleImportPanel() {
  if (isCcfddlExpanded) {
    setCcfddlExpanded(false);
    saveActivePanelPreference();
    return;
  }

  setAddFormExpanded(false);
  setCcfddlExpanded(true);
  saveActivePanelPreference();
}

// Group only explicit edition IDs. Similar titles and manually entered dates
// must not accidentally become a conference or another year's edition.
function getDeadlineCards(deadlines, now = Date.now()) {
  const conferences = new Map();
  const cards = [];
  for (const item of getSortedDeadlines(deadlines)) {
    if (!item.conferenceId) {
      cards.push({ item, items: [item] });
      continue;
    }
    let card = conferences.get(item.conferenceId);
    if (!card) {
      card = { conferenceId: item.conferenceId, items: [] };
      conferences.set(item.conferenceId, card);
      cards.push(card);
    }
    card.items.push(item);
  }
  for (const card of cards) {
    card.item = card.items.find((item) => (toTimestamp(item.datetime) ?? -Infinity) >= now)
      || card.items.find((item) => item.datetime === "TBD")
      || card.items[card.items.length - 1];
    card.upcoming = (toTimestamp(card.item.datetime) ?? -Infinity) >= now;
    card.pending = card.item.datetime === "TBD";
    card.title = card.conferenceId
      ? card.items.find((item) => item.conferenceTitle)?.conferenceTitle || card.item.title.replace(/\s+\([^)]*\)$/, "")
      : card.item.title;
  }
  const sortTime = (card) => {
    if (card.pending) return Number.MAX_SAFE_INTEGER;
    if (card.conferenceId && !card.upcoming) return Infinity;
    return toTimestamp(card.item.datetime) ?? Infinity;
  };
  return cards.sort((a, b) => sortTime(a) - sortTime(b));
}

function getDeadlineStageLabel(item, items = []) {
  const parts = (item.conferenceDeadlineId || "").split(":");
  const stage = item.deadlineStage || parts[parts.length - 1];
  const key = { abstract_deadline: "stage_abstract", deadline: "stage_paper", rebuttal_deadline: "stage_rebuttal", decision_deadline: "stage_decision" }[stage];
  const label = key ? t(key) : item.title;
  const round = item.deadlineRound ?? Number(parts[parts.length - 2]);
  const rounds = new Set(items.map((entry) => entry.deadlineRound ?? entry.conferenceDeadlineId?.split(":").at(-2)));
  const roundLabel = item.deadlineRoundLabel || (rounds.size > 1 && Number.isInteger(round) ? t("conference_round")(round + 1) : "");
  return roundLabel ? `${label} · ${roundLabel}` : label;
}

function getRemainingLabel(item) {
  const parts = getCountdownParts(item.datetime);
  if (!parts) return "";
  if (!isPreciseCountdownEnabled) return currentLang === "zh" ? `${parts.days} 天` : `${parts.days}d`;
  const values = currentLang === "zh"
    ? [parts.days ? `${parts.days}天` : "", parts.days || parts.hours ? `${parts.hours}时` : "", `${parts.minutes}分`]
    : [parts.days ? `${parts.days}d` : "", parts.days || parts.hours ? `${parts.hours}h` : "", `${parts.minutes}m`];
  return values.filter(Boolean).join(" ");
}

function createConferenceCard(card) {
  const { item, items, conferenceId } = card;
  const li = document.createElement("li");
  li.className = "item conference-group";
  li.dataset.conferenceId = conferenceId;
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
  remove.textContent = t("remove_conference");
  remove.setAttribute("aria-label", `${t("remove_conference")} ${card.title}`);
  remove.addEventListener("click", () => removeConference(conferenceId));
  header.appendChild(title);
  li.appendChild(header);
  const badges = isCardInfoEnabled ? renderConferenceBadges(item, "item-badges", currentCardInfoFields) : null;

  const next = document.createElement("div");
  next.className = "conference-next";
  const stage = document.createElement("span");
  stage.className = "conference-next-label";
  stage.textContent = card.upcoming || card.pending ? getDeadlineStageLabel(item, items) : t("conference_finished");
  const countdown = document.createElement("span");
  countdown.className = card.pending ? "conference-pending" : "conference-countdown";
  countdown.textContent = card.pending ? "TBD" : card.upcoming ? getRemainingLabel(item) : "";
  const date = document.createElement("div");
  date.className = "conference-next-date";
  date.textContent = card.pending ? t("conference_tracking") : formatDate(item.datetime);
  if (card.upcoming) countdown.setAttribute("title", t("remaining_precise")(getCountdownParts(item.datetime)));
  header.appendChild(countdown);
  next.append(stage, date);
  li.appendChild(next);

  const details = document.createElement("details");
  details.className = "conference-details";
  details.open = expandedConferences.has(conferenceId);
  const summary = document.createElement("summary");
  const updateSummary = () => {
    const label = t(details.open ? "conference_collapse" : "conference_expand")(items.length);
    summary.setAttribute("aria-label", `${card.title}：${label}`);
    summary.setAttribute("title", label);
  };
  updateSummary();
  details.addEventListener("toggle", () => {
    if (details.open) expandedConferences.add(conferenceId);
    else expandedConferences.delete(conferenceId);
    updateSummary();
  });
  const stages = document.createElement("ol");
  stages.className = "conference-stages";
  for (const entry of items) {
    const row = document.createElement("li");
    row.className = "conference-stage";
    const isNext = card.upcoming && entry === item;
    if (isNext) row.classList.add("is-next");
    const heading = document.createElement("div");
    heading.className = "stage-heading";
    const label = document.createElement("span");
    label.className = "stage-label";
    label.textContent = getDeadlineStageLabel(entry, items);
    const status = document.createElement("span");
    status.className = "stage-status";
    const timestamp = toTimestamp(entry.datetime);
    status.textContent = timestamp !== null && timestamp < Date.now() ? t("stage_finished") : "";
    if (isNext) row.setAttribute("aria-label", `${t("conference_next")}：${getDeadlineStageLabel(entry, items)}`);
    heading.append(label, status);
    const time = document.createElement("div");
    time.className = "stage-date";
    time.textContent = formatDate(entry.datetime);
    const actions = document.createElement("div");
    actions.className = "stage-actions";
    if (timestamp !== null) {
      const calendar = document.createElement("button");
      calendar.type = "button";
      calendar.className = "stage-calendar";
      calendar.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="5" width="14" height="12" rx="2"/><path d="M6 3v4m8-4v4M3 9h14m-7 2v4m-2-2h4"/></svg>';
      calendar.setAttribute("title", t("calendar_menu_title"));
      calendar.setAttribute("aria-label", `${t("calendar_menu_title")}：${entry.title}`);
      calendar.addEventListener("click", (event) => {
        const rect = calendar.getBoundingClientRect();
        openDeadlineContextMenu(entry, { clientX: event.clientX || rect.left, clientY: event.clientY || rect.bottom });
      });
      actions.appendChild(calendar);
    }
    const hide = document.createElement("button");
    hide.type = "button";
    hide.className = "stage-remove";
    hide.textContent = "×";
    hide.setAttribute("title", t("remove_stage"));
    hide.setAttribute("aria-label", `${t("remove_stage")}：${entry.title}`);
    hide.addEventListener("click", () => removeDeadline(entry.originalIndex, entry));
    actions.appendChild(hide);
    row.append(heading, time, actions);
    attachDeadlineContextMenu(row, entry);
    stages.appendChild(row);
  }
  const footer = document.createElement("div");
  footer.className = "conference-info";
  if (badges) footer.appendChild(badges);
  footer.appendChild(remove);
  details.append(summary, stages, footer);
  li.appendChild(details);
  attachDeadlineContextMenu(li, item);
  return li;
}

async function addImportedConference(items) {
  if (chrome.runtime.sendMessage) {
    const added = await sendDeadlineMutation("addMany", { items });
    // Reveal a single search hit, especially when TBD sorts below dated cards.
    // Leave multi-result lists open for adding several conferences in a row.
    if (added && ccfddlList.children.length === 1) {
      setCcfddlDropdownOpen(false);
      const saved = Array.from(listEl.children).find((entry) => entry.dataset.conferenceId === items[0].conferenceId);
      saved?.scrollIntoView({ block: "nearest" });
    }
    return;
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
  expandedConferences.delete(conferenceId);
  if (chrome.runtime.sendMessage) {
    sendDeadlineMutation("removeConference", { conferenceId });
    return;
  }
  chrome.storage.local.get({ [STORAGE_KEY]: [] }, (result) => {
    saveDeadlines(result[STORAGE_KEY].filter((item) => item.conferenceId !== conferenceId));
  });
}

function render(deadlines) {
  closeDeadlineContextMenu();
  listEl.innerHTML = "";
  const sorted = getDeadlineCards(deadlines);
  const visibleGroups = new Set(sorted.map((card) => card.conferenceId));
  for (const id of expandedConferences) if (!visibleGroups.has(id)) expandedConferences.delete(id);

  if (sorted.length === 0) {
    emptyEl.hidden = false;
    countEl.textContent = "";
    return;
  }

  emptyEl.hidden = true;
  countEl.textContent = currentLang === "zh" ? `(${sorted.length} 项)` : `(${sorted.length})`;

  sorted.forEach((card) => {
    if (card.conferenceId) {
      listEl.appendChild(createConferenceCard(card));
      return;
    }
    const item = card.item;
    const li = document.createElement("li");
    li.className = "item";
    const hasLink = Boolean(item.url);

    if (hasLink) {
      li.classList.add("is-linkable");
      li.tabIndex = 0;
      li.setAttribute("role", "link");
      li.setAttribute("title", t("open_site", "打开会议官网"));
      li.addEventListener("click", () => openDeadlineLink(item.url));
      li.addEventListener("keydown", (event) => {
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
    del.textContent = t("delete_item", "删除");
    del.addEventListener("click", (event) => {
      event.stopPropagation();
      removeDeadline(item.originalIndex, item);
    });

    header.append(title, del);

    const meta = document.createElement("div");
    meta.className = "item-meta";

    const date = document.createElement("span");
    date.textContent = formatDate(item.datetime);

    const remaining = document.createElement("span");
    const countdown = getCountdownParts(item.datetime);
    if (countdown === null) {
      remaining.textContent = "";
    } else if (isPreciseCountdownEnabled) {
      const remainingText = t("remaining_precise", ({ days, hours, minutes }) => {
        const parts = [];
        if (days > 0) parts.push(`${days} 天`);
        if (days > 0 || hours > 0) parts.push(`${hours} 小时`);
        parts.push(`${minutes} 分钟`);
        return `剩余 ${parts.join(" ")}`;
      });
      remaining.textContent = remainingText(countdown);
    } else {
      const remainingDays = countdown.days;
      const remainingText = t("remaining", (days) => `剩余 ${days} 天`);
      remaining.textContent = remainingText(remainingDays);
    }

    meta.append(date, remaining);

    const badgeList = isCardInfoEnabled ? renderConferenceBadges(item, "item-badges", currentCardInfoFields) : null;
    attachDeadlineContextMenu(li, item);
    if (badgeList) {
      li.append(header, badgeList, meta);
    } else {
      li.append(header, meta);
    }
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
  setPopupStatus("loading");
  deadlineLoadPromise = readLocalStorage({ [STORAGE_KEY]: [] }).then((result) => {
    render(validateStoredDeadlines(result[STORAGE_KEY]));
    setPopupStatus("ready");
  }).catch((error) => {
    console.error("[CCF DDL Tracker] Could not reload deadlines:", error);
    setPopupStatus("error");
  }).finally(() => {
    listEl.setAttribute("aria-busy", "false");
    deadlineLoadPromise = null;
  });
  return deadlineLoadPromise;
}

function animateRefreshButton() {
  if (!refreshDeadlinesBtn) return;
  refreshDeadlinesBtn.classList.add("is-spinning");
  if (refreshButtonAnimationTimer) {
    clearTimeout(refreshButtonAnimationTimer);
  }
  refreshButtonAnimationTimer = window.setTimeout(() => {
    refreshDeadlinesBtn.classList.remove("is-spinning");
    refreshButtonAnimationTimer = null;
  }, 700);
}

let deadlineSyncPromise = null;
async function refreshSavedDeadlineDates() {
  if (!chrome.runtime.sendMessage) return;
  if (deadlineSyncPromise) return deadlineSyncPromise;
  deadlineSyncPromise = (async () => {
    try {
      const response = await chrome.runtime.sendMessage({ type: "ccfddl-sync", action: "refreshDeadlines" });
      if (!response?.ok) throw new Error("deadline_sync_failed");
      // Read the current store, rather than rendering a potentially stale
      // response after a concurrent add/remove in another popup.
      if (deadlineLoadPromise) await deadlineLoadPromise;
      await loadDeadlines();
      // Invalidate recommendations too, so re-adding from an old search result
      // cannot restore the pre-refresh deadline.
      ccfddlItems = [];
      renderCcfddlList([]);
      if (isCcfddlDropdownOpen) loadCcfddlData();
    } catch (error) {
      // Keep saved cards and retry on the next refresh without adding UI text.
      console.warn("[CCF DDL Tracker] Could not refresh official deadlines:", error);
    }
  })().finally(() => { deadlineSyncPromise = null; });
  return deadlineSyncPromise;
}

function shouldIgnoreStartupInteraction() {
  return performance.now() - popupOpenedAt < STARTUP_CLICK_GUARD_MS;
}

function startAutoRefresh() {
  if (refreshTimer) return;
  refreshTimer = setInterval(() => {
    if (!document.hidden) loadDeadlines();
  }, REFRESH_INTERVAL_MS);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      loadDeadlines();
    }
  });

  window.addEventListener("focus", loadDeadlines);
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

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const date = datePicker.value();
  const time = timeInput.value || "23:59";
  const url = normalizeConferenceUrl(cardLinkInput?.value || "");

  if (!title || !date) return;

  const datetime = buildIsoFromTimeZoneInput(
    date,
    time,
    sanitizeTimeZone(currentTimeZone)
  );
  if (!datetime) return;

  if (chrome.runtime.sendMessage) {
    if (await sendDeadlineMutation("add", { item: { title, datetime, source: "manual", ...(url ? { url } : {}) } })) {
      form.reset();
      timeInput.value = "23:59";
      clearAddFormDraft();
      setAddFormExpanded(false);
      saveActivePanelPreference();
    }
    return;
  }
  chrome.storage.local.get({ [STORAGE_KEY]: [] }, (result) => {
    const deadline = { title, datetime, source: "manual" };
    if (url) {
      deadline.url = url;
    }
    const updated = [...result[STORAGE_KEY], deadline];
    saveDeadlines(updated);
    form.reset();
    timeInput.value = "23:59";
    clearAddFormDraft();
    setAddFormExpanded(false);
    saveActivePanelPreference();
  });
});

langToggle.addEventListener("click", () => {
  const next = currentLang === "zh" ? "en" : "zh";
  setLanguage(next);
});

function initializePopup() {
  if (isPopupReady) return Promise.resolve();
  if (popupInitialization) return popupInitialization;
  setPopupStatus("loading");
  listEl.setAttribute("aria-busy", "true");
  const controls = [addActionBtn, importActionBtn, langToggle, settingsToggle];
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
    const activePanel = getActivePanelPreference(result[ACTIVE_PANEL_STORAGE_KEY]);
    applyTranslations();
    restoreAddFormDraft(result[ADD_FORM_DRAFT_STORAGE_KEY]);
    restoreActivePanelPreference(activePanel);
    setSettingsOpen(false);
    renderCcfddlList(ccfddlItems);
    render(deadlines);
    isPopupReady = true;
    setPopupStatus("ready");
    startAutoRefresh();
    // Paint local cards first; public catalog sync never blocks startup.
    refreshSavedDeadlineDates();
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

addActionBtn.addEventListener("click", () => {
  setSettingsOpen(false);
  toggleAddPanel().catch(() => {});
});
importActionBtn.addEventListener("click", () => {
  if (shouldIgnoreStartupInteraction()) return;
  setSettingsOpen(false);
  toggleImportPanel().catch(() => {});
});
settingsToggle.addEventListener("click", (event) => {
  event.stopPropagation();
  setSettingsOpen(!isSettingsOpen);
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
ccfddlSearchInput.addEventListener("focus", () => {
  if (shouldIgnoreStartupInteraction()) return;
  openCcfddlDropdown().catch(() => {});
});
ccfddlSearchInput.addEventListener("click", () => {
  if (shouldIgnoreStartupInteraction()) return;
  openCcfddlDropdown().catch(() => {});
});
ccfddlSearchInput.addEventListener("input", filterCcfddlList);
refreshDeadlinesBtn.addEventListener("click", () => {
  animateRefreshButton();
  loadDeadlines();
  refreshSavedDeadlineDates();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeDeadlineContextMenu();
  }
});
document.addEventListener("pointerdown", (event) => {
  if (activeContextDeadline && !deadlineContextMenu?.contains(event.target)) {
    closeDeadlineContextMenu();
  }
  if (
    isSettingsOpen &&
    !settingsPanel?.contains(event.target) &&
    !settingsToggle?.contains(event.target)
  ) {
    setSettingsOpen(false);
  }
  if (!isCcfddlDropdownOpen) return;
  if (importPanel.hidden) return;
  if (importPanel.contains(event.target)) return;
  setCcfddlDropdownOpen(false);
});
window.addEventListener("blur", closeDeadlineContextMenu);

// Do not wait for requestAnimationFrame: a still-hidden popup may not receive
// frames. Yield to document loading before touching storage or formatting dates.
window.setTimeout(initializePopup, 0);
