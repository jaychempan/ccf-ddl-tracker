// Run with: node chrome/tests/popup.test.mjs
// No browser or third-party dependencies. These tests exercise the real popup
// script with a small DOM/storage harness; they do not benchmark Chrome's UI.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../popup.js", import.meta.url), "utf8");
const agendaSource = await readFile(new URL("../agenda.js", import.meta.url), "utf8");
const iconSource = await readFile(new URL("../deadline-icons.js", import.meta.url), "utf8");
const manualEditorSource = await readFile(new URL("../manual-editor.js", import.meta.url), "utf8");
const datePickerSource = await readFile(new URL("../date-picker.js", import.meta.url), "utf8");
const parserSource = await readFile(new URL("../conference-parser.js", import.meta.url), "utf8");
const cacheSource = await readFile(new URL("../search-cache.js", import.meta.url), "utf8");

class Element {
  constructor(tagName = "div") {
    this.tagName = tagName;
    this.children = [];
    this.dataset = {};
    this.style = {};
    this.attributes = {};
    this.listeners = new Map();
    this.value = "";
    this.textContent = "";
    this.hidden = false;
    this.disabled = false;
    this.classList = { add() {}, remove() {}, toggle() {} };
  }
  set innerHTML(value) { this.children = []; }
  get innerHTML() { return ""; }
  get options() {
    return this.children.flatMap((child) => child.tagName === "optgroup" ? child.children : [child]);
  }
  append(...children) {
    for (const child of children) {
      child.parentElement = this;
      this.children.push(child);
    }
  }
  appendChild(child) { this.append(child); return child; }
  remove() {
    if (!this.parentElement) return;
    this.parentElement.children = this.parentElement.children.filter((child) => child !== this);
    this.parentElement = null;
  }
  setAttribute(key, value) { this.attributes[key] = value; }
  setCustomValidity(message) { this.validationMessage = message; }
  getAttribute(key) { return this.attributes[key] ?? null; }
  addEventListener(name, listener) {
    const listeners = this.listeners.get(name) || [];
    listeners.push(listener);
    this.listeners.set(name, listeners);
  }
  querySelector(selector) {
    const value = selector.match(/option\[value="([^"]+)"\]/)?.[1];
    return this.options.find((option) => option.value === value) || null;
  }
  querySelectorAll() { return []; }
  focus() {}
  contains(child) { return child === this || this.children.some((entry) => entry.contains(child)); }
}

export function createPopupHarness(script = source, data = {}) {
  const elements = new Map();
  const getElement = (id) => {
    if (!elements.has(id)) elements.set(id, new Element(id === "timezone-select" ? "select" : "div"));
    return elements.get(id);
  };
  for (const id of ["show-add-panel", "show-import-panel", "lang-toggle", "settings-toggle"]) {
    getElement(id).disabled = true;
  }
  for (const id of ["empty-state", "popup-retry", "add-panel", "import-panel", "settings-panel", "date-picker"]) {
    getElement(id).hidden = true;
  }
  const document = new Element();
  document.documentElement = new Element("html");
  document.head = new Element("head");
  document.getElementById = getElement;
  document.createElement = (tag) => new Element(tag);
  document.hidden = false;
  const timers = new Map();
  let nextTimer = 1;
  const state = { data, behavior: "ok", parserBehavior: "ok", scriptLoads: [], scripts: [], reads: [], writes: [], errors: [], warnings: [], frameCallbacks: [], formatters: 0, lastErrorReads: 0 };
  const runtime = {
    error: null,
    get lastError() { state.lastErrorReads += 1; return this.error; },
  };
  const window = new Element();
  window.requestAnimationFrame = (callback) => {
    state.frameCallbacks.push(callback);
    return state.frameCallbacks.length;
  };
  window.cancelAnimationFrame = id => { state.frameCallbacks[id - 1] = null; };
  const setTimeout = (callback, delay) => {
    const id = nextTimer++;
    timers.set(id, { callback, delay });
    return id;
  };
  window.setTimeout = setTimeout;
  const performanceEntries = [];
  const context = vm.createContext({
    document,
    window,
    performance: { now: () => 1000, mark() {}, measure: (name) => performanceEntries.push(name) },
    console: {
      error: (...args) => state.errors.push(args),
      warn: (...args) => state.warnings.push(args),
    },
    setTimeout,
    clearTimeout: (id) => timers.delete(id),
    setInterval: () => nextTimer++,
    clearInterval() {},
    URL,
    URLSearchParams,
    AbortController,
    fetch: () => { throw new Error("Popup startup must not fetch network data"); },
    Intl: {
      supportedValuesOf: Intl.supportedValuesOf?.bind(Intl),
      DateTimeFormat: function (...args) {
        state.formatters += 1;
        return new Intl.DateTimeFormat(...args);
      },
    },
    chrome: {
      runtime,
      storage: {
        onChanged: { addListener(callback) { state.storageChanged = callback; } },
        local: {
          get(defaults, callback) {
            state.reads.push({ defaults, callback });
            if (state.behavior === "throw") throw new Error("Storage API unavailable");
            if (state.behavior === "hang") return;
            if (Array.isArray(defaults)) {
              return Promise.resolve(Object.fromEntries(defaults.map(key => [key, state.data[key]])));
            }
            const fail = state.behavior === "error";
            const result = { ...defaults, ...state.data };
            queueMicrotask(() => {
              runtime.error = fail ? { message: "Storage read failed" } : null;
              callback(fail ? undefined : result);
              runtime.error = null;
            });
          },
          set(value, callback) {
            state.writes.push(value);
            Object.assign(state.data, value);
            callback?.();
          },
          remove() {},
        },
      },
    },
  });
  const completeParserLoad = (index = state.scripts.length - 1) => {
    const script = state.scripts[index];
    vm.runInContext(parserSource, context, { filename: "conference-parser.js" });
    script.onload?.();
  };
  const appendHeadChild = document.head.appendChild.bind(document.head);
  document.head.appendChild = (script) => {
    appendHeadChild(script);
    state.scriptLoads.push(script.src);
    state.scripts.push(script);
    const behavior = state.parserBehavior;
    if (behavior !== "hang") {
      queueMicrotask(() => {
        if (behavior === "error") script.onerror?.();
        else if (behavior === "invalid") script.onload?.();
        else completeParserLoad(state.scripts.indexOf(script));
      });
    }
    return script;
  };
  vm.runInContext(datePickerSource, context, { filename: "date-picker.js" });
  vm.runInContext(agendaSource, context, { filename: "agenda.js" });
  vm.runInContext(iconSource, context, { filename: "deadline-icons.js" });
  vm.runInContext(manualEditorSource, context, { filename: "manual-editor.js" });
  vm.runInContext(cacheSource, context, { filename: "search-cache.js" });
  vm.runInContext(script, context, { filename: "popup.js" });
  // Drain promise jobs before advancing the fake clock, including script load
  // and fetch/body-read chains whose depth changes as features are extracted.
  const settle = async () => { await new Promise((resolve) => setImmediate(resolve)); };
  return {
    state, getElement, runtime, performanceEntries, context, settle, completeParserLoad,
    async loadParser() {
      await vm.runInContext("loadConferenceParser()", context);
    },
    evaluate: (code) => vm.runInContext(code, context),
    async runTimers(delay) {
      for (const [id, timer] of [...timers]) {
        if (timer.delay !== delay) continue;
        timers.delete(id);
        timer.callback();
      }
      await settle();
    },
  };
}

const sample = { title: "Example", datetime: "2026-09-30T12:30:00.000Z" };

export async function runPopupTests() {
  const results = [];
  const check = async (name, callback) => {
    await callback();
    results.push(name);
  };

  await check("startup yields with no storage reads or date formatters", async () => {
    const h = createPopupHarness();
    assert.equal(h.state.reads.length, 0);
    assert.equal(h.state.formatters, 0);
    assert.equal(h.getElement("show-add-panel").disabled, true);
    await h.runTimers(0);
    assert.equal(h.state.reads.length, 1);
    assert.ok("deadlines" in h.state.reads[0].defaults);
    assert.ok("language" in h.state.reads[0].defaults);
    assert.deepEqual(h.state.scriptLoads, []);
    assert.equal(h.evaluate("typeof parseAllConfYaml"), "undefined");
    assert.equal(h.getElement("show-add-panel").disabled, false);
    assert.equal(h.getElement("popup-status").hidden, true);
    assert.equal(h.getElement("empty-state").hidden, false);
    assert.equal(h.getElement("deadline-list").attributes["aria-busy"], "false");
    assert.equal(h.getElement("timezone-select").options.length, 0);
    assert.ok(h.state.formatters <= 1);
    assert.deepEqual(h.performanceEntries, [
      "ccf-popup-document-to-script", "ccf-popup-storage-read", "ccf-popup-initialization",
    ]);
  });

  await check("an early refresh and the startup timer cannot initialize twice", async () => {
    const h = createPopupHarness(source, { deadlines: [sample] });
    const first = h.evaluate("loadDeadlines()");
    assert.equal(first, h.evaluate("loadDeadlines()"));
    await first;
    await h.runTimers(0);
    assert.equal(h.state.reads.length, 1);
    assert.equal(h.getElement("deadline-list").children.length, 1);
    assert.equal(h.performanceEntries.filter((name) => name === "ccf-popup-initialization").length, 1);
  });

  await check("100 deadlines share formatters and settings initialize lazily", async () => {
    const h = createPopupHarness(source, { deadlines: Array.from({ length: 100 }, () => ({ ...sample })) });
    await h.runTimers(0);
    assert.equal(h.getElement("deadline-list").children.length, 100);
    assert.equal(h.getElement("empty-state").hidden, true);
    assert.ok(h.state.formatters <= 2);
    h.evaluate("setSettingsOpen(true)");
    assert.ok(h.getElement("timezone-select").options.length > 40);
    assert.equal(h.getElement("timezone-select").value, "Asia/Shanghai");
    const count = h.state.formatters;
    h.evaluate("setSettingsOpen(false); setSettingsOpen(true)");
    assert.equal(h.state.formatters, count);
    assert.ok(h.evaluate("dateTimeFormatterCache.size <= MAX_CACHED_FORMATTERS"));
  });

  await check("a hidden popup becomes ready without waiting for an animation frame", async () => {
    const h = createPopupHarness(source, { deadlines: [sample] });
    h.context.document.hidden = true;
    await h.runTimers(0);
    assert.equal(h.getElement("popup-status").hidden, true);
    assert.equal(h.getElement("show-add-panel").disabled, false);
    assert.equal(h.state.frameCallbacks.length, 1);
    assert.ok(h.performanceEntries.includes("ccf-popup-document-to-script"));
    assert.ok(h.performanceEntries.includes("ccf-popup-storage-read"));
    assert.ok(!h.performanceEntries.includes("ccf-popup-ready-to-frame"));
    h.state.frameCallbacks[0]();
    assert.ok(h.performanceEntries.includes("ccf-popup-ready-to-frame"));
  });

  const tagged = {
    title: "CVPR 2027", datetime: "2026-11-17T11:59:00.000Z",
    sub: "AI", rank: { ccf: "A", core: "A*", thcpl: "A" }, place: "Example City",
  };
  const savedBadges = (h, index = 0) => h.getElement("deadline-list").children[index]
    .children.find((child) => child.className === "item-badges")?.children.map((child) => child.textContent) || [];

  await check("saved conference tags appear by default without adding startup reads", async () => {
    const h = createPopupHarness(source, { deadlines: [tagged, sample] });
    await h.runTimers(0);
    assert.equal(h.getElement("card-info-toggle").checked, true);
    assert.deepEqual(savedBadges(h, 1), ["CCF A", "AI · 人工智能"]);
    assert.deepEqual(savedBadges(h), []);
    assert.equal(h.state.reads.length, 1);
    assert.equal(h.state.writes.length, 0);
    assert.deepEqual(h.state.scriptLoads, []);
  });

  await check("saved tag opt-outs and field choices survive and labels follow language", async () => {
    const h = createPopupHarness(source, {
      deadlines: [tagged], language: "en", cardInfo: false,
      cardInfoFields: { ccf: false, sub: true, core: true, thcpl: false, place: true },
    });
    await h.runTimers(0);
    assert.equal(h.getElement("card-info-toggle").checked, false);
    assert.deepEqual(savedBadges(h), []);
    h.evaluate("setCardInfo(true)");
    await h.settle();
    assert.deepEqual(savedBadges(h), ["AI · Artificial Intelligence", "CORE A*", "Example City"]);
    assert.equal(h.state.data.cardInfo, true);
    h.evaluate('setCardInfoFields({ ccf: true, sub: false, core: false, thcpl: true, place: false })');
    await h.settle();
    assert.deepEqual(savedBadges(h), ["CCF A", "TH-CPL A"]);
    const reopened = createPopupHarness(source, h.state.data);
    await reopened.runTimers(0);
    assert.deepEqual(savedBadges(reopened), ["CCF A", "TH-CPL A"]);
  });

  await check("tag settings update open search and saved cards together without altering matches or rereading data", async () => {
    const h = createPopupHarness(source, { deadlines: [tagged] });
    await h.runTimers(0);
    h.getElement("ccfddl-search").value = "Example City";
    h.evaluate(`ccfddlItems = ${JSON.stringify([tagged])}; setCcfddlDropdownOpen(true); filterCcfddlList()`);
    const list = h.getElement("ccfddl-list");
    const checkTags = expected => {
      assert.equal(list.children.length, 1, "a hidden place can still match the query");
      const meta = list.children[0].children[1];
      const tags = meta.children.find(node => node.className === "import-badges");
      assert.deepEqual(tags?.children.map(node => node.textContent) || [], expected);
      assert.deepEqual(savedBadges(h), expected);
    };
    checkTags(["CCF A", "AI · 人工智能"]);
    h.evaluate("setCardInfoFields({ core: true, place: true })");
    checkTags(["CORE A*", "Example City"]);
    const row = list.children[0];
    h.state.storageChanged({ cardInfoFields: { newValue: h.state.data.cardInfoFields } }, "local");
    assert.equal(list.children[0], row, "the local storage echo does not rebuild search");
    h.state.storageChanged({ cardInfo: { newValue: false } }, "local");
    checkTags([]);
    h.state.storageChanged({ cardInfoFields: { newValue: { thcpl: true } } }, "local");
    checkTags([]);
    h.state.storageChanged({ cardInfo: { newValue: true } }, "local");
    checkTags(["TH-CPL A"]);
    h.state.storageChanged({ cardInfoFields: { newValue: {} } }, "local");
    checkTags([]);
    h.state.storageChanged({ cardInfoFields: { oldValue: {} } }, "local");
    checkTags(["CCF A", "AI · 人工智能"]);
    assert.equal(h.state.reads.length, 1);
    assert.equal(h.state.writes.length, 1, "other tabs' changes are not written back");
  });

  await check("loading recommendations fills older ICS tags while preserving saved fields", async () => {
    const paper = { title: "CVPR", datetime: tagged.datetime, rank: { core: "Local" }, url: "https://example.com/saved" };
    const abstract = { title: "CVPR (abstract)", datetime: "2026-11-11T11:59:00.000Z" };
    const unrelated = { title: "Different Conference", datetime: tagged.datetime };
    const otherRound = { title: "CVPR", datetime: "2026-11-18T11:59:00.000Z" };
    const h = createPopupHarness(source, { deadlines: [paper, abstract, unrelated, otherRound] });
    await h.runTimers(0);
    await h.loadParser();
    const yaml = `- title: CVPR
  sub: AI
  rank:
    ccf: A
    core: A*
  confs:
    - year: 2027
      timezone: UTC-12
      place: Example City
      timeline:
        - abstract_deadline: '2026-11-10 23:59:00'
        - deadline: '2026-11-16 23:59:00'
`;
    await h.evaluate(`applyLoadedCcfddlItems(parseAllConfYaml(${JSON.stringify(yaml)}))`);
    const [savedPaper, savedAbstract, savedUnrelated, savedOtherRound] = JSON.parse(JSON.stringify(h.state.data.deadlines));
    assert.deepEqual(savedPaper, { ...paper, sub: "AI", rank: { core: "Local", ccf: "A" }, place: "Example City" });
    assert.deepEqual(savedAbstract, { ...abstract, sub: "AI", rank: { ccf: "A", core: "A*" }, place: "Example City" });
    assert.deepEqual(savedUnrelated, unrelated);
    assert.deepEqual(savedOtherRound, otherRound);
    assert.deepEqual(savedBadges(h), ["CCF A", "AI · 人工智能"]);
    assert.equal(h.state.writes.length, 1);
    await h.evaluate(`applyLoadedCcfddlItems(parseAllConfYaml(${JSON.stringify(yaml)}))`);
    assert.equal(h.state.writes.length, 1, "complete tags do not trigger another write");
  });

  await check("ambiguous recommendations and failed reads never change saved deadlines", async () => {
    const h = createPopupHarness(source, { deadlines: [{ title: "CVPR", datetime: tagged.datetime }] });
    await h.runTimers(0);
    await h.evaluate(`applyLoadedCcfddlItems(${JSON.stringify([tagged, { ...tagged, title: "CVPR", sub: "CG" }])})`);
    assert.equal(h.state.writes.length, 0);
    assert.deepEqual(savedBadges(h), []);
    h.state.behavior = "error";
    await h.evaluate(`applyLoadedCcfddlItems(${JSON.stringify([tagged])})`);
    assert.equal(h.state.writes.length, 0);
    assert.equal(h.state.errors.length, 1);
    h.state.behavior = "ok";
    h.state.data.deadlines = "invalid";
    await h.evaluate(`applyLoadedCcfddlItems(${JSON.stringify([tagged])})`);
    assert.equal(h.state.writes.length, 0);
    assert.equal(h.state.data.deadlines, "invalid");
  });

  await check("language, date/time preferences, custom zones and drafts survive", async () => {
    const h = createPopupHarness(source, {
      deadlines: [sample], language: "en", timeFormat: "12h", dateOrder: "mdy",
      displayTimezone: "Asia/Shanghai", activePanel: "add",
      addFormDraft: { title: "Draft", date: "2026-10-01", time: "15:30", url: "https://example.com" },
    });
    await h.runTimers(0);
    assert.equal(h.getElement("add-panel").hidden, false);
    assert.equal(h.getElement("title").value, "Draft");
    assert.equal(h.getElement("date").value, "10/01/2026");
    assert.equal(h.getElement("date").placeholder, "MM/DD/YYYY");
    assert.equal(h.evaluate("getCurrentAddFormDraft().date"), "2026-10-01");
    assert.equal(h.getElement("time").value, "15:30");
    assert.match(h.evaluate(`formatDate(${JSON.stringify(sample.datetime)})`), /^09\/30\/2026 PM 08:30/);
    assert.ok(h.getElement("timezone-note").textContent.includes("Shanghai"));
    h.evaluate('setTimeZone("Asia/Kathmandu"); setSettingsOpen(true)');
    await h.settle();
    assert.equal(h.getElement("timezone-select").value, "Asia/Kathmandu");
    assert.ok(h.getElement("timezone-select").options.some((option) => option.value === "Asia/Kathmandu"));
  });

  await check("manual dates stay valid across languages, date orders and drafts", async () => {
    const h = createPopupHarness(source, { language: "en", activePanel: "add" });
    await h.runTimers(0);
    const date = h.getElement("date");
    assert.equal(date.placeholder, "YYYY/MM/DD");
    date.value = "2028/2/29";
    date.listeners.get("change")[0]();
    assert.equal(date.value, "2028/02/29");
    assert.equal(date.validationMessage, "");
    h.evaluate('setLanguage("zh"); setDateOrder("mdy")');
    assert.equal(date.placeholder, "月/日/年");
    assert.equal(date.value, "02/29/2028");
    assert.equal(h.evaluate("getCurrentAddFormDraft().date"), "2028-02-29");
    date.value = "02/29/2027";
    date.listeners.get("input")[0]();
    assert.match(date.validationMessage, /有效日期/);
    h.evaluate('setLanguage("en")');
    assert.match(date.validationMessage, /valid date.*MM\/DD\/YYYY/);
    assert.equal(h.evaluate("getCurrentAddFormDraft().date"), "");
    for (const text of ["2026-04-31", "2026/13/01", "not a date", "2026/01"]) {
      date.value = text;
      assert.equal(h.evaluate("datePicker.value()"), "");
    }
    date.value = "12/13/2026";
    date.listeners.get("input")[0]();
    assert.equal(date.validationMessage, "");
    assert.equal(h.evaluate("datePicker.value()"), "2026-12-13");
    h.evaluate('setDateOrder("ymd")');
    assert.equal(date.value, "2026/12/13");
  });

  await check("invalid time zones fall back and DST offsets remain date-sensitive", async () => {
    const h = createPopupHarness(source, { deadlines: [sample], displayTimezone: "Invalid/Zone" });
    await h.runTimers(0);
    assert.equal(h.evaluate("currentTimeZone"), "Asia/Shanghai");
    assert.equal(h.evaluate('getTimeZoneOffsetMinutes("Europe/London", new Date("2026-01-15T12:00:00Z"))'), 0);
    assert.equal(h.evaluate('getTimeZoneOffsetMinutes("Europe/London", new Date("2026-07-15T12:00:00Z"))'), 60);
    assert.equal(h.evaluate('buildIsoFromTimeZoneInput("2026-09-30", "23:59", "Asia/Shanghai")'), "2026-09-30T15:59:00.000Z");
  });

  for (const behavior of ["error", "throw", "hang"]) {
    await check(`${behavior} storage read shows retry without changing saved data`, async () => {
      const h = createPopupHarness(source, { deadlines: [sample] });
      h.state.behavior = behavior;
      await h.runTimers(0);
      if (behavior === "hang") await h.runTimers(3000);
      assert.equal(h.getElement("popup-status").dataset.state, "error");
      assert.equal(h.getElement("popup-retry").hidden, false);
      assert.equal(h.getElement("show-add-panel").disabled, true);
      assert.equal(h.state.writes.length, 0);
      h.state.behavior = "ok";
      await h.evaluate("loadDeadlines()");
      assert.equal(h.getElement("popup-status").hidden, true);
      assert.equal(h.getElement("show-add-panel").disabled, false);
      assert.equal(h.getElement("deadline-list").children.length, 1);
    });
  }

  await check("late responses after timeout cannot overwrite a successful retry", async () => {
    const h = createPopupHarness();
    h.state.behavior = "hang";
    await h.runTimers(0);
    const stale = h.state.reads[0];
    await h.runTimers(3000);
    h.state.behavior = "ok";
    h.state.data = { deadlines: [sample] };
    await h.evaluate("loadDeadlines()");
    const errorReads = h.state.lastErrorReads;
    h.runtime.error = { message: "Late storage error" };
    stale.callback({ ...stale.defaults, deadlines: [] });
    h.runtime.error = null;
    await h.settle();
    assert.equal(h.state.lastErrorReads, errorReads + 1);
    assert.equal(h.getElement("deadline-list").children.length, 1);
    assert.equal(h.getElement("popup-status").hidden, true);
  });

  await check("corrupt saved data is reported, never replaced with an empty array", async () => {
    for (const deadlines of ["invalid", [null]]) {
      const h = createPopupHarness(source, { deadlines });
      await h.runTimers(0);
      assert.equal(h.getElement("popup-status").dataset.state, "error");
      assert.equal(h.state.writes.length, 0);
      assert.equal(h.getElement("empty-state").hidden, true);
    }
  });

  await check("concurrent reloads share one read and recover from a failed reload", async () => {
    const h = createPopupHarness(source, { deadlines: [sample] });
    await h.runTimers(0);
    h.state.behavior = "hang";
    const first = h.evaluate("loadDeadlines()");
    const second = h.evaluate("loadDeadlines()");
    assert.equal(first, second);
    assert.equal(h.state.reads.length, 2);
    await h.runTimers(3000);
    assert.equal(h.getElement("deadline-list").children.length, 1);
    h.state.behavior = "ok";
    await h.evaluate("loadDeadlines()");
    assert.equal(h.getElement("popup-status").hidden, true);
  });

  const primaryUrl = "https://ccfddl.com/conference/allconf.yml";
  const zhUrl = "https://ccfddl.com/conference/deadlines_zh.ics";
  const enUrl = "https://ccfddl.com/conference/deadlines_en.ics";
  const calendar = `BEGIN:VCALENDAR
BEGIN:VEVENT
SUMMARY:Upcoming Conference
DTSTART:20990101T235959Z
END:VEVENT
BEGIN:VEVENT
SUMMARY:Expired Conference
DTSTART:20000101T235959Z
END:VEVENT
END:VCALENDAR`;
  const ok = (body) => ({ ok: true, status: 200, text: async () => body });
  const prepareImport = async (fetch) => {
    const h = createPopupHarness();
    await h.runTimers(0);
    h.context.fetch = fetch;
    h.evaluate("setCcfddlExpanded(true); setCcfddlDropdownOpen(true)");
    return h;
  };

  const starCatalog = [
    { title: "First 2099", conferenceId: "first99", datetime: "2099-01-01T00:00:00Z" },
    { title: "Next 2099", conferenceId: "next99", datetime: "2099-01-02T00:00:00Z" },
  ];
  await check("rapid typing and closing cancel unfinished rows without truncating the catalog", async () => {
    const h = await prepareImport();
    const input = h.getElement("ccfddl-search");
    const list = h.getElement("ccfddl-list");
    const rows = Array.from({ length: 120 }, (_, i) => ({
      title: "Event " + i, datetime: "2099-01-01T00:00:00Z",
    }));
    const drain = () => {
      for (const frame of h.state.frameCallbacks) frame?.();
      h.state.frameCallbacks.length = 0;
    };
    h.evaluate(`ccfddlItems = ${JSON.stringify(rows)}; filterCcfddlList()`);
    assert.ok(list.children.length > 0 && list.children.length < rows.length);
    input.value = "Event 119";
    h.evaluate("filterCcfddlList()");
    drain();
    assert.equal(list.children.length, 1);
    assert.equal(list.children[0].children[0].children[0].textContent, "Event 119");
    input.value = "";
    h.evaluate("filterCcfddlList(); setCcfddlDropdownOpen(false)");
    const partial = list.children.length;
    drain();
    assert.equal(list.children.length, partial);
    h.evaluate("setCcfddlDropdownOpen(true); filterCcfddlList()");
    drain();
    assert.equal(list.children.length, rows.length);
  });

  await check("the latest local catalog and star totals each last 24 hours, with expired nodes filtered", async () => {
    const h = await prepareImport();
    const now = Date.parse("2026-12-16T07:00:00Z");
    h.evaluate(`Date.now = () => ${now}`);
    const cache = h.context.CcfddlSearchCache;
    const item = { ...starCatalog[0], source: "ccfddl" };
    const hour = 3_600_000;
    await cache.saveCatalog([item, { ...item, datetime: new Date(now + 100).toISOString() }], now);
    await cache.saveCatalog([{ ...item, title: "Older sync" }], now - hour, true);
    await cache.saveCounts(new Map([["first99", 12]]), now - 23 * hour);
    h.evaluate(`Date.now = () => ${now + hour - 1}`);
    assert.equal((await cache.read()).counts.get("first99"), 12);
    h.evaluate(`Date.now = () => ${now + hour}`);
    assert.equal((await cache.read()).counts, null);
    await cache.saveCounts(new Map([["first99", 20]]), now + hour);
    const writes = h.state.writes.length;
    h.evaluate(`Date.now = () => ${now + 24 * hour - 1}`);
    await h.evaluate("openCcfddlDropdown()");
    assert.equal(h.evaluate("ccfddlItems.length"), 1);
    assert.equal(h.evaluate("ccfddlItems[0].title"), item.title);
    assert.equal(h.evaluate("publicStarCounts.get('first99')"), 20);
    assert.equal(h.state.writes.length, writes, "a cache hit does not renew the 24-hour window");
    h.evaluate(`Date.now = () => ${now + 24 * hour}`);
    assert.equal((await cache.read()).items, null);
    assert.equal((await cache.read()).counts.get("first99"), 20);
  });

  await check("a stalled local cache cannot block a cold search", async () => {
    const h = await prepareImport(async url => url === zhUrl ? ok(calendar) : { ok: false });
    h.context.chrome.storage.local.get = () => new Promise(() => {});
    const loading = h.evaluate("openCcfddlDropdown()");
    await h.runTimers(100);
    await loading;
    assert.equal(h.getElement("ccfddl-list").children.length, 1);
  });

  await check("an in-flight official check can supply the first result without waiting for a second download", async () => {
    for (const delayed of [false, true]) {
      let pendingRequest;
      const h = await prepareImport(async (url, options) => {
        if (url !== primaryUrl) return { ok: false };
        pendingRequest = options.signal;
        return new Promise((resolve, reject) => options.signal.addEventListener("abort", () => reject(new Error("aborted"))));
      });
      let finish;
      h.context.check = new Promise(resolve => { finish = resolve; });
      h.evaluate('savedDeadlines = [{source: "ccfddl"}]; deadlineSyncPromise = check');
      const loading = h.evaluate("openCcfddlDropdown()");
      await h.settle();
      assert.equal(pendingRequest, undefined);
      if (delayed) await h.runTimers(150);
      await h.context.CcfddlSearchCache.saveCatalog([{ ...starCatalog[0], source: "ccfddl" }], Date.now(), true);
      finish();
      await loading;
      assert.equal(h.getElement("ccfddl-list").children.length, 1);
      assert.equal(pendingRequest?.aborted, delayed ? true : undefined);
      assert.equal(h.state.warnings.length, 0);
    }
  });

  await check("missing or invalid star totals cannot hide dates or create a false ranking", async () => {
    for (const counts of [null, [123], { unknown: 500 }, { first99: -3, next99: "521" }, { first99: 0, next99: 1.1 }]) {
      const h = await prepareImport(async () => ({ ok: true, json: async () => ({ counts, starred: ["next99"] }) }));
      h.evaluate(`ccfddlItems = ${JSON.stringify(starCatalog)}`);
      await h.evaluate("openCcfddlDropdown()");
      await h.settle();
      assert.equal(h.getElement("import-order").hidden, counts?.first99 !== 0);
      const headers = h.getElement("ccfddl-list").children.map(row => row.children[0]);
      assert.deepEqual(headers.map(header => header.children[0].textContent), ["First 2099", "Next 2099"]);
      assert.equal(headers[0].children.length, counts?.first99 === 0 ? 3 : 2);
      assert.equal(headers[1].children.length, 2);
    }
  });

  await check("a stalled star request is shared, aborts, and leaves all dates available", async () => {
    const requests = [];
    const h = await prepareImport((url, options) => new Promise((resolve, reject) => {
      requests.push({ url, options });
      options.signal.addEventListener("abort", () => reject(new Error("aborted")));
    }));
    h.evaluate(`ccfddlItems = ${JSON.stringify(starCatalog)}`);
    await h.evaluate("openCcfddlDropdown()");
    await h.evaluate("openCcfddlDropdown()");
    assert.equal(requests.length, 1);
    assert.equal(requests[0].url, "https://ccfddl.com/api/bootstrap");
    assert.equal(requests[0].options.credentials, "omit");
    assert.equal(requests[0].options.referrerPolicy, "no-referrer");
    await h.runTimers(h.evaluate("STAR_COUNT_TIMEOUT_MS"));
    assert.equal(requests[0].options.signal.aborted, true);
    assert.equal(h.getElement("import-order").hidden, true);
    assert.equal(h.getElement("ccfddl-list").children.length, 2);
  });

  await check("the first search shares one parser load and cached recommendations need no new script", async () => {
    const requested = [];
    const h = await prepareImport(async (url) => {
      requested.push(url);
      return ok(calendar);
    });
    h.state.parserBehavior = "hang";
    const first = h.evaluate("openCcfddlDropdown()");
    const second = h.evaluate("openCcfddlDropdown()");
    assert.deepEqual(h.state.scriptLoads, ["conference-parser.js"]);
    assert.equal(h.evaluate("loadConferenceParser()"), h.evaluate("conferenceParserLoadPromise"));
    assert.deepEqual(requested, [], "network requests wait for the local parser");
    h.completeParserLoad();
    await Promise.all([first, second]);
    assert.equal(h.getElement("ccfddl-list").children.length, 1);
    const loadedRequests = [...requested];
    await h.evaluate("openCcfddlDropdown()");
    assert.deepEqual(requested, loadedRequests);
    assert.deepEqual(h.state.scriptLoads, ["conference-parser.js"]);
  });

  await check("a local script error or missing parser reports failure and can be retried", async () => {
    for (const behavior of ["error", "invalid"]) {
      const requested = [];
      const h = await prepareImport(async (url) => {
        requested.push(url);
        return ok(calendar);
      });
      h.state.parserBehavior = behavior;
      await h.evaluate("openCcfddlDropdown()");
      assert.deepEqual(requested, [], "local failures must not request remote sources");
      assert.equal(h.state.errors.length, 1);
      assert.equal(h.context.document.head.children.length, 0);
      assert.equal(h.evaluate("conferenceParserLoadPromise"), null);
      assert.equal(h.evaluate("isCcfddlLoading"), false);
      assert.match(h.getElement("ccfddl-empty").textContent, /加载失败/);
      h.state.parserBehavior = "ok";
      await h.evaluate("openCcfddlDropdown()");
      assert.equal(h.getElement("ccfddl-list").children.length, 1);
      assert.equal(h.state.scriptLoads.length, 2);
    }
  });

  await check("a stalled parser times out and a late callback cannot replace the retry", async () => {
    const requested = [];
    const h = await prepareImport(async (url) => {
      requested.push(url);
      return ok(calendar);
    });
    h.state.parserBehavior = "hang";
    const first = h.evaluate("openCcfddlDropdown()");
    const lateCallback = h.state.scripts[0].onload;
    await h.runTimers(3000);
    await first;
    assert.equal(h.state.errors.length, 1);
    assert.deepEqual(requested, []);
    assert.equal(h.context.document.head.children.length, 0);
    const retry = h.evaluate("openCcfddlDropdown()");
    const retryParserPromise = h.evaluate("conferenceParserLoadPromise");
    h.completeParserLoad(0);
    lateCallback();
    assert.equal(h.evaluate("conferenceParserLoadPromise"), retryParserPromise);
    assert.deepEqual(requested, []);
    h.completeParserLoad(1);
    await retry;
    assert.equal(h.getElement("ccfddl-list").children.length, 1);
    assert.equal(h.state.scriptLoads.length, 2);
    assert.equal(h.evaluate("isCcfddlLoading"), false);
  });

  await check("the extracted ICS parser still uses shared IANA timezone helpers", async () => {
    const h = createPopupHarness();
    await h.runTimers(0);
    await h.loadParser();
    const ics = `BEGIN:VCALENDAR
BEGIN:VEVENT
SUMMARY:Zoned Conference
DTSTART;TZID=America/New_York:20261001T090000
END:VEVENT
END:VCALENDAR`;
    assert.equal(h.evaluate(`parseIcs(${JSON.stringify(ics)})[0].datetime`), "2026-10-01T13:00:00.000Z");
  });

  await check("primary network failures fall back to calendars and deduplicate future deadlines", async () => {
    const requested = [];
    const h = await prepareImport(async (url) => {
      requested.push(url);
      if (url === primaryUrl) throw new TypeError("Failed to fetch");
      return ok(calendar);
    });
    await h.evaluate("loadCcfddlData()");
    assert.deepEqual(requested, [primaryUrl, zhUrl, enUrl]);
    assert.equal(h.getElement("ccfddl-list").children.length, 1);
    assert.equal(h.evaluate("ccfddlItems[0].title"), "Upcoming Conference");
    assert.equal(h.state.errors.length, 0);
    assert.equal(h.state.writes.length, 0);
  });

  await check("HTTP errors and unreadable primary responses reach a working fallback feed", async () => {
    for (const primary of [
      { ok: false, status: 503 },
      ok("<html>Temporary gateway error</html>"),
      { ok: true, status: 200, text: async () => { throw new Error("Body read failed"); } },
    ]) {
      const h = await prepareImport(async (url) => {
        if (url === primaryUrl) return primary;
        if (url === zhUrl) throw new TypeError("Calendar unavailable");
        return ok(calendar);
      });
      await h.evaluate("loadCcfddlData()");
      assert.equal(h.getElement("ccfddl-list").children.length, 1);
      assert.equal(h.state.errors.length, 0);
      assert.equal(h.state.warnings.length, 2);
    }
  });

  await check("stalled primary requests and response bodies time out, abort and use fallback", async () => {
    for (const stallBody of [false, true]) {
      let primarySignal;
      const h = await prepareImport(async (url, { signal }) => {
        if (url !== primaryUrl) return ok(calendar);
        primarySignal = signal;
        const stalled = new Promise(() => {});
        return stallBody ? { ok: true, status: 200, text: () => stalled } : stalled;
      });
      const loading = h.evaluate("loadCcfddlData()");
      await h.settle();
      await h.runTimers(10000);
      await loading;
      assert.equal(primarySignal.aborted, true);
      assert.equal(h.getElement("ccfddl-list").children.length, 1);
      assert.equal(h.evaluate("isCcfddlLoading"), false);
      assert.equal(h.state.errors.length, 0);
    }
  });

  await check("a stalled calendar cannot discard another working calendar", async () => {
    let stalledSignal;
    const h = await prepareImport(async (url, { signal }) => {
      if (url === primaryUrl) throw new TypeError("Failed to fetch");
      if (url === enUrl) return ok(calendar);
      stalledSignal = signal;
      return new Promise(() => {});
    });
    const loading = h.evaluate("loadCcfddlData()");
    await h.settle();
    await h.runTimers(10000);
    await loading;
    assert.equal(stalledSignal.aborted, true);
    assert.equal(h.getElement("ccfddl-list").children.length, 1);
    assert.equal(h.evaluate("isCcfddlLoading"), false);
  });

  await check("a valid primary calendar with only expired dates does not trigger network fallback", async () => {
    const requested = [];
    const yaml = `- title: Expired Conference
  confs:
  - year: 2000
    timeline:
    - deadline: '2000-01-01 23:59:59'
    timezone: UTC+0`;
    const h = await prepareImport(async (url) => {
      requested.push(url);
      return ok(yaml);
    });
    await h.evaluate("loadCcfddlData()");
    assert.deepEqual(requested, [primaryUrl]);
    assert.equal(h.evaluate("ccfddlItems.length"), 0);
    assert.equal(h.state.errors.length, 0);
  });

  await check("TBD recommendations require explicit, trackable stages and skip past editions", async () => {
    const yaml = `- title: ICCV
  confs:
  - year: 2025
    id: iccv25
    timeline:
    - deadline: TBD
  - year: 2026
    id: finished
    timeline:
    - deadline: TBD
    date: November 23-25, 2026
  - year: 2027
    id: iccv27
    timeline:
    - deadline: 'TBD'
    - deadline: tbd
    timezone: AoE
    date: October 5-7, 2027
  - year: 2028
    id: broken
    timeline:
    - deadline: invalid
    date: TBD
  - year: 2029
    timeline:
    - deadline: TBD`;
    const h = await prepareImport(async (url) => {
      assert.equal(url, primaryUrl);
      return ok(yaml);
    });
    h.evaluate('Date.now = () => Date.parse("2026-12-13T00:00:00Z")');
    await h.evaluate("loadCcfddlData()");
    assert.equal(h.evaluate("ccfddlItems.length"), 2);
    for (const keyword of ["ICCV2027", "iccv 2027", "TBD", "待定"]) {
      h.getElement("ccfddl-search").value = keyword;
      h.evaluate("filterCcfddlList()");
      const cards = h.getElement("ccfddl-list").children;
      assert.equal(cards.length, 1);
      assert.equal(cards[0].children[0].children[0].textContent, "ICCV 2027");
      const details = cards[0].children[1];
      assert.equal(details.open, false);
      assert.match(details.children[0].textContent, /2 个节点 · TBD/);
      assert.match(details.children[1].textContent, /第 1 轮 · TBD/);
      assert.match(details.children[2].textContent, /第 2 轮 · TBD/);
    }
    assert.equal(h.evaluate("getCountdownParts('TBD')"), null);
    assert.equal(h.evaluate("buildDeadlineIcsText(ccfddlItems[0])"), "");
    assert.equal(h.evaluate("buildGoogleCalendarUrl(ccfddlItems[0])"), "");
    assert.equal(h.evaluate("getConferenceTagMatchKey(ccfddlItems[0])"), null);
  });

  await check("dated stages take priority, then TBD, then finished editions", async () => {
    const yaml = `- title: Mixed
  confs:
  - year: 2099
    id: mixed99
    timeline:
    - abstract_deadline: '2099-01-01 12:00:00'
      deadline: TBD
  - year: 2099
    id: pending99
    timeline:
    - deadline: TBD
  - year: 2000
    id: past00
    timeline:
    - deadline: '2000-01-01 12:00:00'`;
    const h = await prepareImport(async () => ok(yaml));
    await h.evaluate("loadCcfddlData()");
    h.context.items = h.evaluate(`parseAllConfYaml(${JSON.stringify(yaml)})`);
    const cards = h.evaluate("getDeadlineCards(items)");
    assert.equal(cards.map((card) => card.conferenceId).join(","), "mixed99,pending99,past00");
    assert.equal(cards[0].item.deadlineStage, "abstract_deadline");
    assert.equal(cards[0].upcoming, true);
    const details = h.getElement("ccfddl-list").children[0].children[1];
    assert.match(details.children[0].textContent, /2099.*TBD/);
    assert.match(details.children[1].textContent, /摘要提交 · 2099/);
    assert.match(details.children[2].textContent, /论文投稿 · TBD/);
    assert.equal(h.evaluate('getDeadlineCards(items, Date.parse("2099-01-02"))[0].pending'), true);
    h.evaluate("currentLang = 'en'; render(items)");
    const mixed = h.getElement("deadline-list").children[0];
    const rows = mixed.children[2].children[1].children;
    assert.equal(rows[0].children[2].children[0].className, "stage-calendar");
    assert.equal(rows[1].children[0].children.length, 1);
    assert.match(rows[1].children[1].textContent, /TBD/);
    assert.equal(rows[1].children[2].children[0].className, "stage-remove");
    rows[1].listeners.get("contextmenu")[0]({ preventDefault() {}, stopPropagation() {} });
    assert.equal(h.evaluate("activeContextDeadline"), null);
  });

  await check("all import sources failing reports an error and a later retry recovers", async () => {
    const h = await prepareImport(async () => { throw new TypeError("Failed to fetch"); });
    await h.evaluate("loadCcfddlData()");
    assert.equal(h.getElement("ccfddl-empty").textContent, "加载失败，请稍后重试");
    assert.equal(h.evaluate("isCcfddlLoading"), false);
    assert.equal(h.state.errors.length, 1);
    assert.equal(h.state.writes.length, 0);
    h.context.fetch = async (url) => {
      if (url === primaryUrl) throw new TypeError("Failed to fetch");
      return ok(calendar);
    };
    await h.evaluate("loadCcfddlData()");
    assert.equal(h.getElement("ccfddl-list").children.length, 1);
    assert.equal(h.evaluate("isCcfddlLoading"), false);
  });

  const groupItems = [
    { title: "CVPR 2099 (abstract)", conferenceTitle: "CVPR 2099", conferenceId: "cvpr99", conferenceDeadlineId: "cvpr99:0:abstract_deadline", datetime: "2099-11-01T12:00:00Z" },
    { title: "CVPR 2099", conferenceTitle: "CVPR 2099", conferenceId: "cvpr99", conferenceDeadlineId: "cvpr99:0:deadline", datetime: "2099-11-08T12:00:00Z" },
    { title: "CVPR 2099 (rebuttal)", conferenceTitle: "CVPR 2099", conferenceId: "cvpr99", conferenceDeadlineId: "cvpr99:0:rebuttal_deadline", datetime: "2099-12-01T12:00:00Z" },
  ];
  const countdown = (h, index = 0) => h.getElement("deadline-list").children[index].children[0].children[1];
  const cardClasses = (h, index = 0) => h.getElement("deadline-list").children[index].className;

  await check("the week filter updates as a grouped card crosses the seven-day boundary", async () => {
    const h = createPopupHarness(source, { deadlines: groupItems });
    h.context.now = Date.parse("2099-10-25T12:00:00Z");
    h.evaluate("Date.now = () => now");
    await h.runTimers(0);
    assert.match(cardClasses(h), /is-upcoming/);
    h.evaluate('applyFilter("week")');
    assert.equal(h.getElement("deadline-list").children.length, 0);
    h.context.now++;
    await h.runTimers(1);
    assert.equal(h.getElement("deadline-list").children.length, 1);
    assert.match(cardClasses(h), /is-week/);
    assert.equal(h.state.writes.length, 0);
  });

  await check("manual countdown turns urgent strictly below 24 hours, even across midnight", async () => {
    const h = createPopupHarness(source, { deadlines: [
      { ...sample, datetime: "2026-09-28T12:30:00Z" },
      sample,
      { ...groupItems[0], datetime: "TBD" },
    ] });
    h.context.now = Date.parse("2026-09-29T12:30:00Z");
    h.evaluate("Date.now = () => now");
    await h.runTimers(0);
    assert.equal(countdown(h).className, "conference-countdown");
    assert.equal(countdown(h).textContent, "1天 0时 0分");
    assert.match(cardClasses(h), /is-week/);
    assert.match(cardClasses(h, 1), /is-pending/);
    assert.match(cardClasses(h, 2), /is-past/);
    assert.equal(countdown(h, 1).textContent, "TBD");
    assert.equal(countdown(h, 2).textContent, "已结束");

    h.context.now++;
    await h.runTimers(1);
    assert.match(countdown(h).className, /is-urgent/);
    assert.equal(countdown(h).textContent, "23时 59分");
    assert.match(cardClasses(h), /is-urgent/);
    assert.equal(countdown(h).getAttribute("aria-label"), "剩余 23 小时 59 分钟");
    assert.equal(h.state.writes.length, 0);

    h.evaluate("setPreciseCountdown(false)");
    await h.settle();
    assert.equal(countdown(h).textContent, "不足 1 天");
    assert.match(countdown(h).className, /is-urgent/);
    h.evaluate('setLanguage("en")');
    await h.settle();
    assert.equal(countdown(h).textContent, "<1d");
    assert.equal(countdown(h).getAttribute("title"), "23h 59m left");
  });

  await check("only the card header counts down through the last minute, expiry and next stage", async () => {
    const h = createPopupHarness(source, { deadlines: groupItems, language: "en" });
    const due = Date.parse(groupItems[1].datetime);
    h.context.now = due - 60_000;
    h.evaluate("Date.now = () => now");
    await h.runTimers(0);
    const statuses = () => h.getElement("deadline-list").children[0].children[2].children[1].children
      .map((row) => row.children[0].children[1]?.textContent ?? "");
    assert.equal(countdown(h).textContent, "1m");
    assert.deepEqual(statuses(), ["Past", "", ""]);
    assert.match(countdown(h).className, /is-urgent/);
    h.context.now++;
    await h.runTimers(1);
    assert.equal(countdown(h).textContent, "<1m");
    assert.deepEqual(statuses(), ["Past", "", ""]);

    h.context.now = due;
    await h.evaluate("loadDeadlines()");
    assert.match(countdown(h).className, /is-urgent/);
    h.context.now++;
    await h.runTimers(1);
    assert.equal(countdown(h).className, "conference-countdown");
    assert.deepEqual(statuses(), ["Past", "Past", ""]);
    assert.match(cardClasses(h), /is-upcoming/);
    assert.equal(h.state.writes.length, 0);
  });

  await check("a hidden tab skips the reminder timer and catches up when visible", async () => {
    const h = createPopupHarness(source, { deadlines: [sample] });
    h.context.now = Date.parse(sample.datetime) - 30_000;
    h.evaluate("Date.now = () => now");
    await h.runTimers(0);
    assert.equal(countdown(h).textContent, "不足 1 分钟");
    const { document } = h.context;
    const visibilityChanged = document.listeners.get("visibilitychange")[0];
    document.hidden = true;
    visibilityChanged();
    h.context.now += 30_001;
    await h.runTimers(30_001);
    assert.equal(h.state.reads.length, 1);
    document.hidden = false;
    visibilityChanged();
    await h.settle();
    assert.equal(countdown(h).textContent, "已结束");
  });

  await check("conference cards group edition IDs, keep manual entries separate, and advance to the next date", async () => {
    const otherYear = { ...groupItems[1], title: "CVPR 2100", conferenceTitle: "CVPR 2100", conferenceId: "cvpr00", conferenceDeadlineId: "cvpr00:0:deadline", datetime: "2100-11-08T12:00:00Z" };
    const manual = { title: "CVPR 2099", datetime: "2099-11-04T12:00:00Z" };
    const h = createPopupHarness(source, { deadlines: [...groupItems, otherYear, manual] });
    await h.runTimers(0);
    assert.equal(h.getElement("deadline-list").children.length, 3);
    assert.equal(h.evaluate("groupCardsByFilter(getDeadlineCards(savedDeadlines)).all.length"), 3);
    const cardsAt = (now) => JSON.parse(JSON.stringify(h.evaluate(`getDeadlineCards(${JSON.stringify([...groupItems, otherYear, manual])}, Date.parse(${JSON.stringify(now)}))`)));
    const before = cardsAt("2099-10-01").find((card) => card.conferenceId === "cvpr99");
    const after = cardsAt("2099-11-02").find((card) => card.conferenceId === "cvpr99");
    assert.equal(before.item.conferenceDeadlineId, "cvpr99:0:abstract_deadline");
    assert.equal(after.item.conferenceDeadlineId, "cvpr99:0:deadline");
    assert.equal(after.items.length, 3, "past stages stay available in the expanded card");
    assert.equal(cardsAt("2101-01-01").find((card) => card.conferenceId === "cvpr99").upcoming, false);
    assert.equal(h.state.writes.length, 0, "grouping is a view and never migrates local data");
  });
  await check("expanded conference stages survive refresh and calendar actions target the selected stage", async () => {
    const h = createPopupHarness(source, { deadlines: groupItems });
    await h.runTimers(0);
    const getDetails = () => h.getElement("deadline-list").children[0].children.find((child) => child.className === "conference-details");
    let details = getDetails();
    assert.equal(details.open, false);
    details.open = true;
    details.listeners.get("toggle")[0]();
    h.evaluate(`render(${JSON.stringify(groupItems)})`);
    details = getDetails();
    assert.equal(details.open, true);
    const remove = details.children[2].children.find((child) => child.className === "delete-btn");
    assert.equal(remove.textContent, "移除");
    assert.equal(remove.getAttribute("title"), "移除「CVPR 2099」及其所有节点");
    const rows = details.children[1].children;
    assert.equal(rows.length, 3);
    assert.equal(rows[0].children[0].children[0].textContent, "摘要提交");
    const calendar = rows[1].children[2].children[0];
    calendar.getBoundingClientRect = () => ({ left: 20, bottom: 30 });
    h.evaluate("openDeadlineContextMenu = (item) => { globalThis.selectedCalendarItem = item; }");
    calendar.listeners.get("click")[0]({ clientX: 20, clientY: 30 });
    assert.equal(h.context.selectedCalendarItem.conferenceDeadlineId, "cvpr99:0:deadline");
    rows[0].children[2].children[1].listeners.get("click")[0]();
    await h.settle();
    assert.equal(h.state.data.deadlines.length, 2);
    assert.equal(h.getElement("deadline-list").children.length, 1, "removing a stage keeps the conference card");
    assert.equal(getDetails().open, true);
  });
  await check("conference imports group matching search stages and add all edition dates at once", async () => {
    const h = createPopupHarness(source);
    await h.runTimers(0);
    h.evaluate(`ccfddlItems = ${JSON.stringify(groupItems)};`);
    h.getElement("ccfddl-search").value = "abstract";
    h.evaluate("filterCcfddlList()");
    const cards = h.getElement("ccfddl-list").children;
    assert.equal(cards.length, 1);
    assert.equal(cards[0].children[0].children[0].textContent, "CVPR 2099");
    cards[0].children[0].children[1].listeners.get("click")[0]();
    await h.settle();
    assert.equal(h.state.data.deadlines.length, 3);
    assert.equal(h.state.writes.length, 1, "a grouped import is one local write");
    assert.equal(h.getElement("deadline-list").children.length, 1);
    h.evaluate("filterCcfddlList()");
    const importButton = () => h.getElement("ccfddl-list").children[0].children[0].children[1];
    assert.equal(importButton().textContent, "已添加");
    h.evaluate("ccfddlItems[0].datetime = '2100-01-01T12:00:00Z'; filterCcfddlList()");
    assert.equal(importButton().textContent, "添加会议", "new dates can be imported again");
  });
  await check("multiple rounds remain distinguishable and grouped labels follow the selected language", async () => {
    const rounds = [...groupItems, { ...groupItems[1], conferenceDeadlineId: "cvpr99:1:deadline", title: "CVPR 2099 (Second round)", deadlineRound: 1, deadlineRoundLabel: "Second round" }];
    const h = createPopupHarness(source, { deadlines: rounds, language: "en" });
    await h.runTimers(0);
    const labels = h.evaluate(`getDeadlineCards(${JSON.stringify(rounds)})[0].items.map((item) => getDeadlineStageLabel(item, ${JSON.stringify(rounds)}))`);
    assert.ok(labels.includes("Paper submission · Round 1"));
    assert.ok(labels.includes("Paper submission · Second round"));
    assert.equal(h.getElement("deadline-list").children.length, 1);
  });

  await check("a missing background offers extension reload and preserves existing deadlines", async () => {
    for (const reply of ["reject", "empty"]) {
      const h = createPopupHarness(source, { deadlines: [sample] });
      await h.runTimers(0);
      h.runtime.sendMessage = async () => {
        if (reply === "reject") throw new Error("Could not establish connection. Receiving end does not exist.");
      };
      const saved = JSON.stringify(h.state.data);
      assert.equal(await h.evaluate(`sendDeadlineMutation("add", { item: ${JSON.stringify(sample)} })`), false);
      assert.ok(h.getElement("popup-status-message").textContent.includes("扩展后台未连接"));
      assert.equal(h.getElement("popup-retry").textContent, "重新加载扩展");
      await h.evaluate("loadDeadlines()");
      assert.equal(h.getElement("popup-status").hidden, false, "reading data cannot repair the missing worker");
      let reloads = 0;
      h.runtime.reload = () => { reloads += 1; };
      h.getElement("popup-retry").listeners.get("click")[0]();
      assert.equal(reloads, 1);
      assert.equal(JSON.stringify(h.state.data), saved);
      assert.equal(h.state.writes.length, 0);
      assert.equal(h.getElement("deadline-list").children.length, 1);
    }
  });
  await check("failed saves refresh the saved list without replaying an uncertain mutation", async () => {
    const h = createPopupHarness(source, { deadlines: [sample], language: "en" });
    await h.runTimers(0);
    let calls = 0;
    h.runtime.sendMessage = async () => { calls += 1; return { ok: false }; };
    await h.evaluate(`sendDeadlineMutation("remove", { item: ${JSON.stringify(sample)} })`);
    assert.ok(h.getElement("popup-status-message").textContent.includes("Could not confirm the save"));
    assert.equal(h.getElement("popup-retry").textContent, "Refresh");
    h.getElement("popup-retry").listeners.get("click")[0]();
    await h.settle();
    assert.equal(calls, 1);
    assert.equal(h.getElement("deadline-list").children.length, 1);
    assert.equal(h.getElement("popup-status").hidden, true);
  });
  await check("a successful mutation clears the previous connection error", async () => {
    const h = createPopupHarness(source, { deadlines: [sample] });
    await h.runTimers(0);
    h.runtime.sendMessage = async () => undefined;
    await h.evaluate(`sendDeadlineMutation("add", { item: ${JSON.stringify(sample)} })`);
    h.runtime.sendMessage = async () => ({ ok: true, deadlines: [sample] });
    assert.equal(await h.evaluate(`sendDeadlineMutation("add", { item: ${JSON.stringify(sample)} })`), true);
    assert.equal(h.getElement("popup-status").hidden, true);
    assert.equal(h.getElement("deadline-list").children.length, 1);
  });

  await check("official deadline sync starts after local render and the refresh button works without star sync", async () => {
    const h = createPopupHarness(source, { deadlines: [sample] });
    const requests = [];
    let finish;
    h.runtime.sendMessage = (message) => {
      requests.push(message);
      return new Promise((resolve) => { finish = resolve; });
    };
    await h.runTimers(0);
    assert.equal(h.getElement("deadline-list").children.length, 1, "network does not delay saved cards");
    assert.equal(h.evaluate("isPopupReady"), true);
    assert.equal(requests[0].action, "refreshDeadlines");
    assert.equal(requests[0].automatic, true);
    finish({ ok: true, unmatched: 0 });
    await h.settle();
    h.getElement("refresh-deadlines").listeners.get("click")[0]();
    h.getElement("refresh-deadlines").listeners.get("click")[0]();
    assert.equal(requests.length, 2, "repeated manual clicks share one full refresh");
    assert.equal(requests[1].automatic, false);
    assert.equal(requests[1].full, true);
    finish({ ok: false });
    await h.settle();
    assert.equal(h.evaluate("deadlineSyncPromise"), null);
    assert.equal(h.getElement("refresh-feedback").hidden, false);
    assert.equal(h.getElement("deadline-list").children.length, 1);
    h.getElement("refresh-deadlines").listeners.get("click")[0]();
    finish({ ok: true, catalog: { items: [], startedAt: Date.now() } });
    await h.settle();
    assert.equal(h.evaluate("deadlineSyncPromise"), null);
  });

  await check("a manual refresh during a skipped startup check still runs immediately", async () => {
    const h = createPopupHarness(source, { deadlines: [sample] });
    const requests = [];
    const finishes = [];
    h.runtime.sendMessage = (message) => {
      requests.push(message.automatic);
      return new Promise((resolve) => { finishes.push(resolve); });
    };
    await h.runTimers(0);
    h.getElement("refresh-deadlines").listeners.get("click")[0]();
    finishes[0]({ ok: true, skipped: true });
    await h.settle();
    assert.deepEqual(requests, [true, false]);
    assert.ok(h.evaluate("deadlineSyncPromise"), "startup completion cannot clear the full refresh");
    finishes[1]({ ok: true, catalog: { items: [], startedAt: Date.now() } });
    await h.settle();
    assert.equal(h.evaluate("deadlineSyncPromise"), null);
  });

  return { passed: results.length, tests: results };
}

console.log(await runPopupTests());
