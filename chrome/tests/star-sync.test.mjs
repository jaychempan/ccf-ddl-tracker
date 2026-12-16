// Run with: node chrome/tests/star-sync.test.mjs
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const source = await readFile(new URL("../star-sync.js", import.meta.url), "utf8");
const parser = await readFile(new URL("../conference-parser.js", import.meta.url), "utf8");
const copy = (value) => JSON.parse(JSON.stringify(value));
const catalog = `- title: CVPR
  sub: AI
  rank:
    ccf: A
  confs:
  - year: 2098
    id: cvpr98
    timeline:
    - deadline: '2098-01-01 23:59:59'
    timezone: UTC+8
  - year: 2099
    id: cvpr99
    link: https://example.com/
    timeline:
    - abstract_deadline: '2099-11-01 23:59:59'
      deadline: '2099-11-08 23:59:59'
      comment: Main round
    timezone: UTC-12
    place: Example city
  conference_key: AI/cvpr
- title: ACL
  confs:
  - year: 2099
    id: acl99
    timeline:
    - deadline: TBD
    timezone: UTC+0
`;
function harness(data = {}, { starPeriod } = {}) {
  const stored = { deadlines: [], starSync: { enabled: true }, ...copy(data) };
  const remote = { user: { login: "alice" }, starred: ["cvpr99", "acl99"] };
  const calls = [];
  const state = { stored, remote, calls, tabs: true, fail: false, catalog, hold: null, navigation: [], fetches: [], alarms: [] };
  const context = vm.createContext({ URL, Date, AbortController, setTimeout, clearTimeout, console,
    fetch: async (url, options) => {
      state.fetches.push({ url, options });
      if (state.fetchHold) await state.fetchHold;
      if (state.fail) throw new Error("offline");
      return { ok: state.httpOk !== false, text: async () => state.catalog };
    },
    chrome: {
      storage: { local: {
        get: async (defaults) => copy({ ...defaults, ...stored }),
        set: async (value) => Object.assign(stored, copy(value)),
      } },
      tabs: {
        query: async () => state.tabs ? [{ id: 1, url: "https://ccfddl.com/" }] : [],
        update: async (id, options) => { state.navigation.push({ action: "update", id, options }); },
        create: async (options) => { state.navigation.push({ action: "create", options }); },
        sendMessage: async (_, message) => {
          calls.push(copy(message));
          if (state.hold) { const hold = state.hold; state.hold = null; await hold; }
          if (state.fail) throw new Error("network");
          if (message.action === "bootstrap") return { ok: true, data: copy(remote) };
          if (message.action === "catalog") return { ok: true, data: state.catalog };
          if (message.action === "star") {
            assert.equal(message.account, remote.user.login);
            const starred = new Set(remote.starred);
            if (message.starred) starred.add(message.id); else starred.delete(message.id);
            remote.starred = [...starred];
            return { ok: true, data: { starred: message.starred } };
          }
        },
      },
      runtime: { onMessage: { addListener(fn) { state.listener = fn; } }, id: "test", getURL: (p) => `chrome-extension://test/${p}` },
      alarms: {
        get: async (name) => name === "ccfddl-star-sync" && starPeriod ? { periodInMinutes: starPeriod } : null,
        create: async (name, options) => { state.alarms.push({ name, options: copy(options) }); },
        clear: async (name) => { state.clearedAlarm = name; },
        onAlarm: { addListener(fn) { state.onAlarm = fn; } },
      },
    },
  });
  vm.runInContext(parser, context);
  vm.runInContext(source, context);
  const api = context.CcfddlStarSync;
  return { ...state, state, context, api, settle: () => api.requestSync() };
}
const h = harness();
const parsed = copy(h.context.CcfddlConferenceParser.parseAllConfYaml(catalog));
assert.equal(parsed[0].datetime, "2098-01-01T15:59:59.000Z");
assert.equal(parsed[1].datetime, "2099-11-02T11:59:59.000Z");
assert.equal(parsed[2].title, "CVPR 2099 (Main round)");
assert.equal(parsed[1].place, "Example city");
assert.equal(parsed[1].conferenceId, "cvpr99");
const pending = parsed[3];
assert.equal(pending.datetime, "TBD");
assert.equal(pending.conferenceDeadlineId, "acl99:0:deadline");
await h.api.requestSync();
assert.deepEqual(h.stored.deadlines, [parsed[1], parsed[2], pending]);
assert.equal(h.stored.starSync.unavailable, 0, "TBD stars are available for tracking");
assert.equal(h.stored.starSync.account, "alice");
await h.api.requestSync();
assert.equal(h.stored.deadlines.length, 3, "repeat pulls do not duplicate rounds or pending stages");
await h.api.handle({ action: "remove", item: h.stored.deadlines[0] });
await h.settle();
assert.deepEqual(h.stored.deadlines, [parsed[2], pending], "a removed individual stage is not reimported");
assert.ok(h.remote.starred.includes("cvpr99"), "removing one stage retains edition star");
await h.api.handle({ action: "remove", item: h.stored.deadlines[0] });
await h.settle();
assert.ok(!h.remote.starred.includes("cvpr99"), "removing final stage unstars edition");
h.remote.starred.push("cvpr99");
await h.settle();
assert.equal(h.stored.deadlines.length, 3, "re-starring an edition restores its stages");
await h.api.handle({ action: "removeConference", conferenceId: "acl99" });
await h.settle();
assert.ok(!h.remote.starred.includes("acl99"), "removing a pending conference unstars it");
assert.deepEqual(h.stored.deadlines, [parsed[1], parsed[2]]);
const manual = { title: "My private deadline", datetime: "2099-01-01T00:00:00Z" };
const first = harness({ deadlines: [manual, parsed[0]] });
await first.settle();
assert.ok(first.remote.starred.includes("cvpr98"), "first sync merges local stars");
assert.ok(first.stored.deadlines.some((item) => item.title === manual.title));
first.remote.starred = [];
await first.settle();
assert.deepEqual(first.stored.deadlines, [manual], "remote deletions preserve manual entries");
first.state.tabs = false;
await first.api.handle({ action: "add", item: parsed[1] });
await first.settle();
assert.equal(first.stored.starSync.pending.cvpr99, true);
assert.equal(first.stored.starSync.status, "open_website");
const restarted = harness(first.stored);
await restarted.settle();
assert.deepEqual(restarted.stored.starSync.pending, {}, "persisted intents survive worker restart");
restarted.remote.user.login = "bob";
const beforeSwitch = copy(restarted.stored.deadlines);
restarted.calls.length = 0;
await restarted.settle();
assert.equal(restarted.stored.starSync.status, "account_changed");
assert.deepEqual(restarted.stored.deadlines, beforeSwitch);
assert.ok(!restarted.calls.some((call) => call.action === "star"));
restarted.remote.user = null;
await restarted.settle();
assert.equal(restarted.stored.starSync.status, "sign_in");
const broken = harness({ deadlines: [manual] });
broken.state.catalog = "garbage";
await broken.settle();
assert.equal(broken.stored.starSync.status, "invalid_catalog");
assert.deepEqual(broken.stored.deadlines, [manual]);
const offline = harness();
offline.state.fail = true;
await offline.api.handle({ action: "add", item: parsed[1] });
await offline.settle();
assert.equal(offline.stored.starSync.pending.cvpr99, true);
assert.equal(offline.stored.deadlines.length, 1);
const disabled = harness({ starSync: { enabled: false } });
await disabled.settle();
assert.equal(disabled.calls.length, 0, "sync is opt-in");
const concurrent = harness();
let release;
concurrent.state.hold = new Promise((resolve) => { release = resolve; });
const syncing = concurrent.api.requestSync();
await new Promise((resolve) => setImmediate(resolve));
assert.ok(concurrent.calls.length > 0, "network request is in flight");
const adding = concurrent.api.handle({ action: "add", item: manual });
await adding;
assert.ok(concurrent.stored.deadlines.some((item) => item.title === manual.title), "local writes complete while the network is stalled");
release();
await syncing;
await concurrent.settle();
assert.ok(concurrent.stored.deadlines.some((item) => item.title === manual.title), "network sync cannot overwrite a concurrent local addition");
const disconnecting = harness();
let releaseDisconnect;
disconnecting.state.hold = new Promise((resolve) => { releaseDisconnect = resolve; });
const inFlight = disconnecting.api.requestSync();
await new Promise((resolve) => setImmediate(resolve));
await disconnecting.api.handle({ action: "disconnect" });
releaseDisconnect();
await inFlight;
assert.equal(disconnecting.stored.starSync.enabled, false, "late network responses cannot reconnect a disconnected account");
assert.deepEqual(disconnecting.stored.deadlines, []);
let replied = false;
concurrent.state.listener({ type: "ccfddl-sync", action: "disconnect" }, { id: "test", tab: { id: 1 }, url: "https://ccfddl.com/" }, () => { replied = true; });
assert.equal(replied, false, "website senders cannot mutate extension state");
const batch = harness({ starSync: { enabled: false }, deadlines: [manual] });
await batch.api.handle({ action: "addMany", items: parsed });
await batch.settle();
assert.equal(batch.stored.deadlines.length, parsed.length + 1);
await batch.api.handle({ action: "addMany", items: parsed });
await batch.settle();
assert.equal(batch.stored.deadlines.length, parsed.length + 1, "reimporting a group is idempotent");
const beforeInvalidBatch = copy(batch.stored.deadlines);
await assert.rejects(batch.api.handle({ action: "addMany", items: [parsed[0], { title: "Invalid" }] }));
assert.deepEqual(batch.stored.deadlines, beforeInvalidBatch, "invalid group imports are atomic");
await batch.api.handle({ action: "removeConference", conferenceId: "cvpr99" });
assert.ok(batch.stored.deadlines.some((item) => item.conferenceId === "cvpr98"), "other editions survive group removal");
assert.ok(batch.stored.deadlines.some((item) => item.title === manual.title));
assert.ok(!batch.stored.deadlines.some((item) => item.conferenceId === "cvpr99"));
const groupedSync = harness();
await groupedSync.settle();
await groupedSync.api.handle({ action: "removeConference", conferenceId: "cvpr99" });
await groupedSync.settle();
assert.ok(!groupedSync.remote.starred.includes("cvpr99"), "group removal unstars its edition");
assert.ok(groupedSync.remote.starred.includes("acl99"), "unrelated website stars survive");
const signedIn = harness({ starSync: { enabled: false } });
await signedIn.api.handle({ action: "connect" });
assert.equal(signedIn.stored.starSync.account, "alice");
assert.deepEqual(signedIn.state.navigation, [], "signed-in tabs connect without navigating away from the popup");
const noSite = harness({ starSync: { enabled: false } });
noSite.state.tabs = false;
await noSite.api.handle({ action: "connect" });
await noSite.settle();
assert.equal(noSite.state.navigation[0].action, "create", "first connection opens the website if needed");
const signedOut = harness({ starSync: { enabled: false } });
signedOut.remote.user = null;
await signedOut.api.handle({ action: "connect" });
await signedOut.settle();
assert.equal(signedOut.state.navigation[0].action, "update", "expired sessions open the website for sign-in");
assert.equal(signedOut.stored.starSync.status, "sign_in");
console.log("Star sync: parser, merge, deletion, offline retry, restart, account guard, invalid catalog, opt-in, concurrency and sender checks passed");

{
  const tick = () => new Promise((resolve) => setImmediate(resolve));
  const alarm = "ccfddl-star-sync";
  const auto = { action: "sync", automatic: true };
  const dates = { action: "refreshDeadlines", automatic: true };
  let now = Date.now();
  class Clock extends Date { static now() { return now; } }
  const upgraded = harness({ starSync: { enabled: true, account: "alice", lastSyncedAt: now } }, { starPeriod: 1 });
  upgraded.context.Date = Clock;
  await tick();
  assert.deepEqual(upgraded.alarms.filter(({ name }) => name === alarm), [{ name: alarm, options: { periodInMinutes: 15 } }]);
  await upgraded.api.handle(auto);
  assert.equal(upgraded.calls.length, 0, "upgrades respect the last successful sync");
  now += 15 * 60000;
  upgraded.state.onAlarm({ name: alarm });
  await upgraded.api.handle(auto);
  assert.equal(upgraded.calls.filter((message) => message.action === "catalog").length, 1, "popup and alarm share a pull");
  await upgraded.api.handle({ action: "add", item: parsed[0] });
  await tick();
  assert.ok(upgraded.remote.starred.includes("cvpr98"), "new edits bypass the interval");
  upgraded.state.fail = true;
  now += 15 * 60000;
  await upgraded.api.handle(auto);
  assert.equal(upgraded.stored.starSync.status, "retry");
  await assert.rejects(upgraded.api.handle(dates));
  const resumed = harness(upgraded.stored, { starPeriod: 15 });
  resumed.context.Date = Clock;
  now += 15 * 60000 - 1;
  resumed.state.onAlarm({ name: alarm });
  await resumed.api.handle(auto);
  assert.equal(resumed.calls.length, 0, "failed pull is throttled across worker restarts");
  assert.ok(!resumed.alarms.some(({ name }) => name === alarm), "startup preserves a valid alarm");
  await Promise.all([resumed.api.handle(auto), resumed.api.handle({ action: "sync" })]);
  assert.equal(resumed.calls.filter((message) => message.action === "catalog").length, 1, "manual pull wins over a skipped check");
  assert.equal((await resumed.api.handle(dates)).skipped, true);
  assert.equal(resumed.fetches.length, 0, "offline date check is throttled across worker restarts");
  resumed.state.onAlarm({ name: "ccfddl-deadline-sync" });
  await tick();
  assert.equal(resumed.fetches.length, 1, "the six-hour alarm runs independently of popup checks");
  const disabled = harness({ starSync: { enabled: false }, deadlines: [{ ...manual, source: "manual" }] }, { starPeriod: 1 });
  await disabled.api.handle(dates);
  assert.equal(disabled.state.clearedAlarm, alarm);
  assert.equal(disabled.fetches.length, 0);
  assert.equal(disabled.stored.lastDeadlineCheckAt, undefined, "manual-only lists consume no check interval");
}
console.log("Sync intervals: legacy alarm migration, worker restart, offline throttling and manual overrides passed");

// Public deadline refresh works without website tabs, login or star opt-in.
const publicSync = harness({ starSync: { enabled: false }, deadlines: [parsed[1], parsed[2], manual] });
publicSync.state.tabs = false;
publicSync.state.catalog = catalog.replace("2099-11-08 23:59:59", "2099-11-21 23:59:59").replace("timezone: UTC-12", "timezone: UTC+8");
const refreshed = await publicSync.api.handle({ action: "refreshDeadlines" });
assert.equal(refreshed.updated, 2);
assert.equal(publicSync.stored.deadlines[1].datetime, "2099-11-21T15:59:59.000Z");
assert.deepEqual(publicSync.stored.deadlines[2], manual);
assert.equal(publicSync.calls.length, 0, "public refresh never invokes the signed-in website bridge");
assert.equal(publicSync.state.fetches[0].options.cache, "no-store");
assert.equal(publicSync.state.fetches[0].options.credentials, "omit");
assert.ok(publicSync.state.alarms.some(({ name, options }) => name === "ccfddl-deadline-sync" && options.periodInMinutes === 360));
assert.equal((await publicSync.api.handle({ action: "refreshDeadlines" })).updated, 0, "repeat refresh is idempotent");
assert.equal(publicSync.stored.deadlines.length, 3);
const savedPublic = copy(publicSync.stored.deadlines);
for (const failure of ["offline", "invalid", "http"]) {
  publicSync.state.fail = failure === "offline";
  publicSync.state.httpOk = failure !== "http";
  publicSync.state.catalog = "not a conference catalog";
  await assert.rejects(publicSync.api.handle({ action: "refreshDeadlines" }));
  assert.deepEqual(publicSync.stored.deadlines, savedPublic, `${failure} retains saved dates`);
}

const reconcile = (items, entries = parsed) => copy(h.context.CcfddlConferenceParser.reconcileConferenceDeadlines(items, entries));
const legacy = { title: parsed[2].title, url: parsed[2].url, datetime: "2099-10-01T00:00:00Z" };
assert.equal(reconcile([legacy]).deadlines[0].datetime, parsed[2].datetime, "legacy matching does not depend on the stale date");
assert.equal(reconcile([legacy]).deadlines[0].conferenceDeadlineId, parsed[2].conferenceDeadlineId);
const oldIcs = { ...legacy, title: "CVPR (Main round)" };
assert.equal(reconcile([oldIcs]).deadlines[0].conferenceId, "cvpr99", "unique yearless ICS import is linked");
assert.equal(reconcile([{ ...legacy, title: "CVPR (abstract)" }]).deadlines[0].conferenceDeadlineId, parsed[1].conferenceDeadlineId, "old abstract titles without round labels are linked only to a unique stage");
assert.equal(reconcile([{ ...legacy, title: "CVPR" }]).deadlines[0].conferenceDeadlineId, parsed[2].conferenceDeadlineId, "old bare titles are linked to a unique submission stage");
const duplicateEdition = { ...parsed[2], title: "CVPR 2100 (Main round)", conferenceId: "cvpr00", conferenceDeadlineId: "cvpr00:0:deadline" };
assert.deepEqual(reconcile([oldIcs], [...parsed, duplicateEdition]).deadlines[0], oldIcs, "reused URLs cannot choose a different edition");
assert.deepEqual(reconcile([{ ...legacy, source: "manual" }]).deadlines[0], { ...legacy, source: "manual" });
assert.deepEqual(reconcile([{ ...legacy, url: "" }]).deadlines[0], { ...legacy, url: "" }, "title alone cannot identify a legacy import");
assert.deepEqual(reconcile([parsed[2]], [parsed[0]]).deadlines[0], parsed[2], "missing or TBD stages are retained");
assert.deepEqual(reconcile([parsed[2]], [parsed[2], parsed[2]]).deadlines[0], parsed[2], "ambiguous IDs are retained");
assert.equal(reconcile([parsed[2]], [{ ...parsed[2], datetime: "2000-01-01T00:00:00Z" }]).deadlines[0].datetime, "2000-01-01T00:00:00Z", "an advanced deadline is updated even if already past");

const publicRace = harness({ starSync: { enabled: false }, deadlines: [parsed[1], parsed[2]] });
let releasePublic;
publicRace.state.fetchHold = new Promise((resolve) => { releasePublic = resolve; });
const firstRefresh = publicRace.api.handle({ action: "refreshDeadlines" });
const secondRefresh = publicRace.api.handle({ action: "refreshDeadlines" });
await new Promise((resolve) => setImmediate(resolve));
await publicRace.api.handle({ action: "remove", item: parsed[1] });
await publicRace.api.handle({ action: "add", item: manual });
releasePublic();
await Promise.all([firstRefresh, secondRefresh]);
assert.equal(publicRace.state.fetches.length, 1, "concurrent refreshes share a request");
assert.deepEqual(publicRace.stored.deadlines, [parsed[2], manual], "late catalog cannot restore deleted stages or lose new cards");

{
  const full = { action: "refreshDeadlines", automatic: false, full: true };
  const home = harness({
    deadlines: [{ ...parsed[1], place: "Old city" }, { ...manual, source: "manual" }],
    starSync: { enabled: true, account: "alice", lastAttemptAt: Date.now() },
  });
  let resume;
  home.state.fetchHold = new Promise(resolve => { resume = resolve; });
  const startup = home.api.handle({ action: "refreshDeadlines", automatic: true });
  await new Promise(resolve => setImmediate(resolve));
  const click = home.api.handle(full);
  const repeated = home.api.handle(full);
  resume();
  const [first, result, second] = await Promise.all([startup, click, repeated]);
  assert.ok(!first.catalog, "background checks do not transfer the catalog to the popup");
  assert.equal(result.starsOk, true);
  assert.deepEqual(copy(result.catalog.items), parsed);
  assert.equal(second.catalog.startedAt, result.catalog.startedAt);
  assert.equal(home.fetches.length, 1, "startup, home, search and private sync share one public download");
  assert.equal(home.calls.filter(call => call.action === "catalog").length, 0);
  assert.equal(home.calls.filter(call => call.action === "bootstrap").length, 2, "only one signed sync");
  assert.equal(home.stored.starSync.status, "synced");
  assert.equal(home.stored.deadlines[0].place, "Example city");
  assert.ok(home.stored.deadlines.some(item => item.conferenceId === "acl99"), "manual refresh bypasses the star interval");
  assert.ok(home.stored.deadlines.some(item => item.source === "manual"));
  const before = home.calls.length;
  await home.api.handle({ action: "enrich", items: [parsed[1]] });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(home.calls.length, before, "backfilling public metadata never initiates private sync");
  assert.equal(home.stored.starSync.status, "synced");
  home.state.tabs = false;
  const partial = await home.api.handle(full);
  assert.equal(partial.starsOk, false, "an unavailable signed-in tab reports partial failure");
  assert.equal(partial.starsStatus, "open_website");
  assert.deepEqual(copy(partial.catalog.items), parsed);
  assert.equal(home.stored.starSync.status, "open_website");
  home.state.tabs = true;
  home.state.httpOk = false;
  const retry = await home.api.handle(full);
  assert.equal(retry.catalog, null, "signed website data never populates the anonymous cache");
  assert.equal(retry.starsOk, true, "public network failure does not suppress website sync");
  assert.equal(home.stored.starSync.status, "synced");
}
{
  const full = { action: "refreshDeadlines", full: true };
  const home = harness({ starSync: { enabled: true, account: "alice", pending: { cvpr99: true } } });
  const { tabs } = home.context.chrome;
  const send = tabs.sendMessage;
  const pages = [{ id: 1, url: "https://ccfddl.com/" }];
  tabs.query = async () => pages;
  tabs.sendMessage = async (id, message) => {
    if (id === 1) throw new Error("Could not establish connection. Receiving end does not exist.");
    return send(id, message);
  };
  assert.equal((await home.api.handle(full)).starsStatus, "open_website");
  assert.deepEqual(home.stored.starSync.pending, { cvpr99: true });
  assert.deepEqual(home.navigation, [], "manual refresh never navigates without a user gesture");
  pages.push({ id: 2, url: "https://ccfddl.com/" });
  home.remote.user.login = "bob";
  assert.equal((await home.api.handle(full)).starsStatus, "account_changed");
  assert.equal(home.calls.filter(call => call.action === "star").length, 0);
  home.remote.user.login = "alice";
  assert.equal((await home.api.handle(full)).starsOk, true);
  assert.equal(home.calls.filter(call => call.action === "star").length, 1);
  assert.deepEqual(home.stored.starSync.pending, {});
}
console.log("Home refresh: shared public catalog, private sync isolation and partial failures passed");

const reimport = harness({ starSync: { enabled: false }, deadlines: [{ ...parsed[2], datetime: "2099-10-01T00:00:00Z" }] });
await reimport.api.handle({ action: "addMany", items: [parsed[2]] });
assert.equal(reimport.stored.deadlines.length, 1);
assert.equal(reimport.stored.deadlines[0].datetime, parsed[2].datetime, "reimport updates an existing card's old deadline");
await reimport.api.handle({ action: "addMany", fromSearchCache: true,
  items: [{ ...parsed[2], datetime: "2099-10-01T00:00:00Z" }] });
assert.equal(reimport.stored.deadlines[0].datetime, parsed[2].datetime, "a cached search cannot roll back a newer saved date");
const ics = { source: "ccfddl", title: parsed[2].title, datetime: parsed[2].datetime };
await reimport.api.handle({ action: "add", item: ics });
assert.equal(reimport.stored.deadlines.length, 1, "ICS fallback does not duplicate a previously linked stage");
assert.equal(reimport.stored.deadlines[0].conferenceDeadlineId, parsed[2].conferenceDeadlineId);
const privateCopy = { ...ics, source: "manual" };
await reimport.api.handle({ action: "add", item: privateCopy });
assert.equal(reimport.stored.deadlines.length, 2, "manual dates remain separate from linked stages");
const migratingStars = harness({ starSync: { enabled: true, account: "alice" }, deadlines: [legacy] });
migratingStars.remote.starred = [];
await migratingStars.api.handle({ action: "refreshDeadlines" });
assert.equal(migratingStars.stored.starSync.pending.cvpr99, true, "legacy linking preserves local selection for star sync");
await migratingStars.settle();
assert.ok(migratingStars.remote.starred.includes("cvpr99"));
assert.ok(migratingStars.stored.deadlines.some((item) => item.conferenceDeadlineId === parsed[2].conferenceDeadlineId), "subsequent star sync cannot delete the migrated card");
const scheduled = harness({ starSync: { enabled: false }, deadlines: [{ ...parsed[2], datetime: "2099-10-01T00:00:00Z" }] });
scheduled.state.onAlarm({ name: "ccfddl-deadline-sync" });
await new Promise((resolve) => setImmediate(resolve));
assert.equal(scheduled.stored.deadlines[0].datetime, parsed[2].datetime, "background alarm refreshes without a popup or website tab");
console.log("Public deadline sync: rescheduling, timezone, legacy migration, manual isolation, offline retention, alarm and concurrent mutations passed");

const local = harness({ starSync: { enabled: false }, deadlines: [manual] });
local.state.tabs = false;
local.state.catalog = catalog.slice(catalog.indexOf("- title: ACL"));
const refresh = () => local.api.handle({ action: "refreshDeadlines" });
const rounds = harness({ starSync: { enabled: false } });
rounds.state.catalog = local.state.catalog.replace("deadline: TBD", "deadline: TBD\n    - deadline: TBD");
const twoPending = copy(rounds.context.CcfddlConferenceParser.parseAllConfYaml(rounds.state.catalog));
await rounds.api.handle({ action: "addMany", items: twoPending });
assert.equal(rounds.stored.deadlines.length, 2, "identically titled TBD rounds have separate identities");
await rounds.api.handle({ action: "remove", item: twoPending[0] });
rounds.state.catalog = rounds.state.catalog.replaceAll("TBD", "'2099-06-01 12:00:00'");
await rounds.api.handle({ action: "refreshDeadlines" });
assert.equal(rounds.stored.deadlines.length, 1);
assert.equal(rounds.stored.deadlines[0].conferenceDeadlineId, "acl99:1:deadline", "removed TBD rounds stay hidden after publication");
assert.equal(rounds.stored.deadlines[0].datetime, "2099-06-01T12:00:00.000Z");
for (const invalid of [
  { title: "Private", source: "manual", datetime: "TBD" },
  { ...pending, conferenceId: "other" }, { ...pending, datetime: "unknown" },
]) {
  await assert.rejects(local.api.handle({ action: "addMany", items: [pending, invalid] }));
  assert.deepEqual(local.stored.deadlines, [manual]);
}
await local.api.handle({ action: "addMany", items: [pending] });
await local.api.handle({ action: "addMany", items: [pending] });
assert.deepEqual(local.stored.deadlines, [manual, pending]);
assert.equal((await refresh()).updated, 0, "a TBD-only catalog is valid");
local.state.fail = true;
await assert.rejects(refresh());
assert.deepEqual(local.stored.deadlines, [manual, pending]);
local.state.fail = false;
const published = local.state.catalog.replace("deadline: TBD",
  "abstract_deadline: '2099-05-01 23:59:59'\n      deadline: '2099-05-08 23:59:59'");
const changedStages = harness({ starSync: { enabled: false }, deadlines: [pending] });
changedStages.state.catalog = catalog.slice(0, catalog.indexOf("- title: ACL"));
await changedStages.api.handle({ action: "refreshDeadlines" });
assert.deepEqual(changedStages.stored.deadlines, [pending], "a temporarily missing edition stays tracked");
changedStages.state.catalog = published.replace("      deadline: '2099-05-08 23:59:59'", "");
await changedStages.api.handle({ action: "refreshDeadlines" });
assert.deepEqual(changedStages.stored.deadlines.map((item) => item.deadlineStage), ["abstract_deadline"],
  "the first published stage can replace a provisional timeline without leaving a phantom TBD");
changedStages.state.catalog = published;
await changedStages.api.handle({ action: "refreshDeadlines" });
assert.equal(changedStages.stored.deadlines.length, 2, "later publication of the paper deadline is still tracked");
local.state.catalog = published;
local.state.onAlarm({ name: "ccfddl-deadline-sync" });
await new Promise((resolve) => setImmediate(resolve));
assert.equal(local.calls.length, 0, "publication does not require website star sync");
assert.deepEqual(local.stored.deadlines.map((item) => item.datetime), [
  manual.datetime, "2099-05-08T23:59:59.000Z", "2099-05-01T23:59:59.000Z",
]);
const announced = copy(local.stored.deadlines);
assert.equal((await refresh()).updated, 0);
local.state.catalog = catalog;
await refresh();
await local.api.handle({ action: "addMany", items: [pending] });
assert.deepEqual(local.stored.deadlines, announced, "a stale import or temporary TBD cannot erase a published date");

let finishPublication;
local.state.catalog = published.replace("    timezone:", "    - deadline: '2099-07-01 12:00:00'\n    timezone:");
local.state.fetchHold = new Promise((resolve) => { finishPublication = resolve; });
const publication = refresh();
await new Promise((resolve) => setImmediate(resolve));
await local.api.handle({ action: "remove", item: announced[2] });
finishPublication();
await publication;
assert.deepEqual(local.stored.deadlines.map((item) => item.conferenceDeadlineId), [
  undefined, "acl99:0:deadline", "acl99:1:deadline",
], "additional rounds are followed without restoring a concurrently removed stage");
await local.api.handle({ action: "removeConference", conferenceId: "acl99" });
await refresh();
assert.deepEqual(local.stored.deadlines, [manual], "removing the pending edition ends tracking");

const starred = harness();
starred.remote.starred = ["acl99", "missing"];
await starred.settle();
assert.deepEqual(starred.stored.deadlines, [pending]);
assert.equal(starred.stored.starSync.unavailable, 1, "only missing editions are unavailable");
starred.state.catalog = published;
await starred.settle();
assert.deepEqual(starred.stored.deadlines, announced.slice(1));
await starred.api.handle({ action: "remove", item: announced[2] });
await starred.settle();
await starred.api.handle({ action: "disconnect" });
await starred.api.handle({ action: "refreshDeadlines" });
assert.deepEqual(starred.stored.deadlines, [announced[1]], "disconnect keeps local stage exclusions");
console.log("TBD tracking: validated imports, automatic publication, additional rounds, deletions and star sync passed");

// All of these entries deliberately share a conference's title, URL and instant.
const single = { ...privateCopy, manualIcon: "book", url: parsed[2].url };
const manualGroupId = randomUUID();
const stage = (manualStageName) => ({ ...single, manualGroupId, manualStageId: randomUUID(), manualStageName });
const draft = stage("初稿"), final = stage("定稿"), extra = stage("补充");
const other = { ...draft, manualGroupId: randomUUID() };
const group = harness({ starSync: { enabled: false } });
const sendFromPopup = (message) => new Promise(resolve => {
  const sender = { id: "test", url: "chrome-extension://test/popup.html" };
  assert.equal(group.state.listener({ type: "ccfddl-sync", ...message }, sender, response => resolve(copy(response))), true);
});
const addGroup = { action: "addMany", items: [draft, final] };
const append = { action: "addMany", items: [extra], appendManualGroupId: manualGroupId };
await group.api.handle(addGroup);
await group.api.handle(addGroup);
assert.deepEqual(await sendFromPopup(append), { ok: true, deadlines: [draft, final, extra] });
await group.api.handle(append);
await assert.rejects(group.api.handle({ ...append, items: [other] }), /invalid_manual_group/);
await group.api.handle({ action: "addMany", items: [other] });
await group.api.handle({ action: "add", item: single });
await group.api.handle({ action: "add", item: single });
assert.deepEqual(group.stored.deadlines, [draft, final, extra, other, single], "only identical stages and duplicate singles collapse");
await group.api.handle({ action: "refreshDeadlines" });
assert.equal(group.fetches.length, 0, "manual dates alone need no public catalog");
await group.api.handle({ action: "add", item: parsed[2] });
await group.api.handle({ action: "enrich", items: [draft, single].map(item => ({ ...item, sub: "AI", rank: { ccf: "A" } })) });
await group.api.handle({ action: "refreshDeadlines" });
assert.deepEqual(group.stored.deadlines, [draft, final, extra, other, single, parsed[2]], "matching conference data never enriches manual dates");
await group.api.handle({ action: "remove", item: draft });
await group.api.handle({ action: "remove", item: draft });
assert.deepEqual(group.stored.deadlines, [final, extra, other, single, parsed[2]], "a repeated stage deletion leaves other dates intact");
await assert.rejects(group.api.handle({ action: "removeManualGroup" }));
const removed = sendFromPopup({ action: "removeManualGroup", manualGroupId });
const staleAppend = sendFromPopup(append);
assert.deepEqual(await removed, { ok: true, deadlines: [other, single, parsed[2]] });
assert.deepEqual(await staleAppend, { ok: false }, "a queued append cannot recreate a deleted group");
assert.deepEqual(group.stored.deadlines, [other, single, parsed[2]]);
await group.api.handle({ action: "remove", item: single });
assert.deepEqual(group.stored.deadlines, [other, parsed[2]], "removing a single does not remove a matching manual stage");
assert.deepEqual(group.stored.starSync.excluded, []);

const upgrade = { ...addGroup, replaceManual: single };
const converting = harness({ starSync: { enabled: false }, deadlines: [single, parsed[2]] });
for (const invalid of [
  { ...upgrade, items: [draft, { ...final, manualStageId: "" }] },
  { ...upgrade, items: [draft, { ...final, conferenceId: "cvpr99" }] },
  { ...upgrade, items: [draft, other] },
  { ...upgrade, items: [draft, final].map(item => ({ ...item, datetime: "2099-01-01T00:00:00Z" })) },
  { ...upgrade, replaceManual: { ...single, url: "https://old.example/" } },
  { ...upgrade, replaceManual: { ...single, manualIcon: "clock" } },
  { ...upgrade, replaceManual: parsed[2] },
]) {
  await assert.rejects(converting.api.handle(invalid));
  assert.deepEqual(converting.stored.deadlines, [single, parsed[2]], "invalid or stale conversions are atomic");
}
const competing = { ...upgrade, items: [other, { ...final, manualGroupId: other.manualGroupId }] };
const conversions = await Promise.allSettled([converting.api.handle(upgrade), converting.api.handle(competing)]);
assert.deepEqual(conversions.map(result => result.status), ["fulfilled", "rejected"]);
assert.deepEqual(converting.stored.deadlines, [parsed[2], draft, final]);
await converting.api.handle({ action: "add", item: single });
await converting.api.handle(upgrade);
assert.deepEqual(converting.stored.deadlines, [parsed[2], draft, final, single], "a conversion retry cannot delete a re-added single");

const privateSync = harness({ deadlines: [single] });
await privateSync.settle();
await privateSync.api.handle(upgrade);
await privateSync.settle();
assert.deepEqual(privateSync.stored.deadlines, [parsed[1], parsed[2], pending, draft, final]);
await privateSync.api.handle({ action: "removeManualGroup", manualGroupId });
await privateSync.settle();
assert.deepEqual(privateSync.stored.deadlines, [parsed[1], parsed[2], pending]);
assert.ok(!privateSync.calls.some(call => call.action === "star"), "manual groups never change website stars");
assert.ok(!JSON.stringify(privateSync.calls).includes(manualGroupId), "manual metadata stays local");
console.log("Manual groups: stage identity, deletion, atomic conversions, retries and conference isolation passed");
