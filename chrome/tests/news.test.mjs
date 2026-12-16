// node chrome/tests/news.test.mjs
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = file => readFile(new URL("../" + file, import.meta.url), "utf8");
const target = { addEventListener() {} };
const context = {
  URL,
  document: { ...target, getElementById: () => target },
  window: { matchMedia: () => target },
  chrome: { storage: { onChanged: { addListener() {} } } },
};
vm.runInNewContext(await read("news.js"), context, { filename: "news.js" });
const { parseConferenceNews: parse, activeConferenceNews: active } = context;

// A deliberately empty feed is valid. Replacing news.json should not require
// a release or a change to this test when the current conferences have ended.
parse(JSON.parse(await read("news.json")));
assert.equal(parse([]).length, 0);
const singleDay = parse([{ zh: "  会议动态  ", starts: "2028-02-29", expires: "2028-02-29" }]);
assert.equal(singleDay[0].zh, "会议动态");
for (const [iso, count] of [
  ["2028-02-28T15:59:59.999Z", 0], ["2028-02-28T16:00:00Z", 1],
  ["2028-02-29T15:59:59.999Z", 1], ["2028-02-29T16:00:00Z", 0],
]) assert.equal(active(singleDay, Date.parse(iso)).length, count);
const evergreen = parse([{ zh: "第一条" }, { zh: "第二条", en: "News", url: "https://example.org/news" }]);
assert.deepEqual(active(evergreen, Date.now()).map(item => item.zh), ["第一条", "第二条"]);

for (const data of [null, {}, [null], Array(31).fill({ zh: "News" })]) assert.throws(() => parse(data));
for (const bad of [
  { zh: "  " }, { zh: "字".repeat(81) }, { en: "x".repeat(161) }, { en: 123 },
  { starts: "2026-02-29" }, { expires: "2026-13-01" },
  { starts: "2027-01-01", expires: "2026-12-31" },
  ...["http://example.org", "javascript:alert(1)", "//example.org", "https://u:p@example.org/",
    "https:example.org", "https://e xample.org", "https://example.org/" + "a".repeat(2048)].map(url => ({ url })),
]) assert.throws(() => parse([{ zh: "News", ...bad }]));

// Start with a retry delay but no remote cache. A manual refresh during the
// bundled read must still request the remote feed and share its actual result.
const stored = {};
const calls = [];
let expire;
let respond = () => ({ ok: true, json: async () => [] });
Object.assign(context, {
  workspace: {}, tracker: {}, AbortController,
  setTimeout(callback, delay) { if (delay === 6000) expire = callback; },
  clearTimeout() {},
  fetch(url, options) {
    calls.push(url);
    return respond(options.signal);
  },
});
context.chrome.runtime = { getURL: path => "bundled/" + path };
context.chrome.storage.local = { set: async changes => Object.assign(stored, changes) };
const news = context.conferenceNews;
news.init({ conferenceNewsRetryAt: Date.now() + 60000 });
const startup = news.refresh();
assert.equal(news.refresh(), startup);
assert.equal(await startup, true);
assert.equal(calls[0], "bundled/news.json");
assert.match(calls[1], /^https:\/\/raw\.githubusercontent\.com\//);
assert.equal(calls.length, 2);
const cached = stored.conferenceNewsCache;
assert.ok(cached);

// Neither the successful-fetch cache nor the failure delay blocks a manual retry.
respond = () => ({ ok: true, json: async () => [{ zh: "" }] });
const invalid = news.refresh();
assert.equal(news.refresh(), invalid);
assert.equal(await invalid, false);
assert.equal(calls.length, 3);
assert.equal(stored.conferenceNewsCache, cached);
assert.ok(stored.conferenceNewsRetryAt > Date.now());
respond = signal => new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
const timeout = news.refresh();
expire();
assert.equal(await timeout, false);
assert.equal(calls.length, 4);
respond = () => ({ ok: true, json: async () => [] });
assert.equal(await news.refresh(), true);
assert.equal(stored.conferenceNewsRetryAt, 0);
assert.equal(calls.length, 5);

context.document.hidden = true;
assert.equal(await news.refresh(), true);
context.document.hidden = false;
target.checked = false;
assert.equal(await news.refresh(), true);
assert.equal(calls.length, 5);
console.log("Conference news feed, Shanghai dates, source links and manual refresh passed");
