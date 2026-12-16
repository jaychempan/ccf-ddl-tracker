// Run with: node chrome/tests/agenda.test.mjs
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../agenda.js", import.meta.url), "utf8");
const document = { activeElement: null };
const elements = new Map();
document.createElement = () => ({
  children: [], dataset: {}, classList: new Set(), listeners: {},
  setAttribute(name, value) { this[name] = value; },
  contains(target) { return this.children.includes(target); },
  replaceChildren(...children) { this.children = children; },
  addEventListener(name, callback) { this.listeners[name] = callback; },
  focus() { document.activeElement = this; },
});
document.getElementById = (id) => {
  if (!elements.has(id)) elements.set(id, document.createElement());
  return elements.get(id);
};
const ctx = {
  document, currentLang: "zh", currentTimeZone: "Asia/Shanghai", MS_PER_DAY: 86_400_000, MS_PER_WEEK: 7 * 86_400_000,
  t: (key) => {
    if (key !== "weekdays") return key;
    return ctx.currentLang === "zh" ? [..."日一二三四五六"] : "Sun Mon Tue Wed Thu Fri Sat".split(" ");
  },
  getLocale: () => ctx.currentLang === "zh" ? "zh-CN" : "en-US",
  getDateTimeFormatter: (lang, options) => new Intl.DateTimeFormat(lang, options),
  getDateTimeParts(date, includeZone) {
    assert.equal(includeZone, true);
    const formatter = new Intl.DateTimeFormat(ctx.getLocale(), {
      timeZone: ctx.currentTimeZone, year: "numeric", month: "2-digit", day: "2-digit",
    });
    return Object.fromEntries(formatter.formatToParts(date).map(({ type, value }) => [type, value]));
  },
  toTimestamp: (value) => Number.isNaN(+new Date(value)) ? null : +new Date(value),
};
vm.runInNewContext(source, ctx, { filename: "agenda.js" });
const selections = [];
const calendar = ctx.createAgenda((key) => selections.push(key));
const el = (id) => elements.get(`agenda-${id}`);
const days = el("days");
const cell = (key) => days.children.find((button) => button.dataset.date === key);
const click = (key) => days.listeners.click({ target: cell(key) });
const navigation = (key) => days.listeners.keydown({ key, preventDefault() {} });

const now = Date.parse("2026-12-31T15:59:30Z"); // 23:59:30 in Shanghai
const entries = [now - ctx.MS_PER_DAY, now - 1, now, now + ctx.MS_PER_DAY, "TBD", "invalid", null]
  .map((datetime) => ({ datetime }));
calendar.render(entries, now);
assert.equal(el("month").textContent, "2026年12月");
assert.equal(days.children.length, 35);
assert.equal(cell("2026-12-31")["aria-current"], "date");
assert.match(cell("2026-12-31")["aria-label"], /2 个节点/);
assert.ok(cell("2026-12-30").classList.has("is-past"));
assert.ok(!cell("2026-12-31").classList.has("is-past"));
assert.ok(cell("2026-12-31").classList.has("is-urgent"));
assert.ok(cell("2027-01-01").classList.has("outside-month"));
assert.ok(cell("2027-01-01").classList.has("has-deadlines"));
assert.ok(cell("2027-01-01").classList.has("is-week"));
assert.ok(!cell("2027-01-01").classList.has("is-urgent"));
calendar.render(entries, now + 1);
assert.ok(cell("2026-12-31").classList.has("is-past"));
assert.ok(cell("2027-01-01").classList.has("is-urgent"));

// Adjacent-month selection changes the grid. Browsing alone never changes the filter.
click("2027-01-01");
assert.equal(cell("2027-01-01")["aria-pressed"], "true");
assert.equal(el("month").textContent, "2027年1月");
el("next").listeners.click();
ctx.currentLang = "en";
calendar.render(entries, now, "2027-01-01");
assert.equal(el("month").textContent, "February 2027");
assert.equal(el("weekdays").children[0].textContent, "Sun");
assert.deepEqual(selections, ["2027-01-01"]);
el("prev").listeners.click();
assert.match(cell("2027-01-01").title, /January 1, 2027, 1 deadline · legend_week$/);
click("2027-01-01");
assert.equal(cell("2027-01-01")["aria-pressed"], "false");
click("2027-01-02");
el("today").listeners.click();
assert.equal(el("month").textContent, "December 2026");
assert.deepEqual(selections, ["2027-01-01", "", "2027-01-02", ""]);
calendar.render(entries, now + 30_000);
assert.equal(el("month").textContent, "January 2027");

// On the same local day, the closest live stage wins in either input order.
const noon = Date.parse("2027-01-05T04:00:00Z");
const offsets = [ctx.MS_PER_DAY, ctx.MS_PER_DAY - 1, ctx.MS_PER_WEEK, ctx.MS_PER_WEEK - 1];
const stages = offsets.map((offset) => ({ datetime: noon + offset }));
const statuses = key => [...cell(key).classList].filter(name => name.startsWith("is-"));
for (const items of [stages, [...stages].reverse()]) {
  calendar.render(items, noon);
  assert.deepEqual(statuses("2027-01-06"), ["is-urgent"]);
  assert.deepEqual(statuses("2027-01-12"), ["is-week"]);
  assert.deepEqual(statuses("2027-01-13"), []);
}
const boundary = [{ datetime: noon + ctx.MS_PER_WEEK }];
calendar.render(boundary, noon);
assert.deepEqual(statuses("2027-01-12"), ["is-upcoming"]);
calendar.render(boundary, noon + 1);
assert.deepEqual(statuses("2027-01-12"), ["is-week"]);
calendar.render(boundary, noon + ctx.MS_PER_WEEK - ctx.MS_PER_DAY + 1);
assert.deepEqual(statuses("2027-01-12"), ["is-urgent"]);
calendar.render(boundary, noon + ctx.MS_PER_WEEK + 1);
assert.deepEqual(statuses("2027-01-12"), ["is-past"]);

ctx.currentTimeZone = "America/New_York";
assert.equal(ctx.agendaDayKey(Date.parse("2024-03-11T03:59:59Z")), "2024-03-10");
assert.equal(ctx.agendaDayKey(Date.parse("2024-03-11T04:00:00Z")), "2024-03-11");
calendar.render([], Date.parse("2024-01-31T12:00:00Z"));
cell("2024-01-31").focus();
navigation("PageDown");
assert.equal(document.activeElement.dataset.date, "2024-02-29");
navigation("ArrowRight");
assert.equal(document.activeElement.dataset.date, "2024-03-01");
assert.equal(days.children.length, 42);
assert.equal(days.children.filter((button) => button.tabIndex === 0).length, 1);
navigation("ArrowDown");
assert.equal(document.activeElement.dataset.date, "2024-03-08");
assert.equal(selections.length, 4);
console.log("Agenda time zones, reminder boundaries, selection, navigation and language changes passed");
