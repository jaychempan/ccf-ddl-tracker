// All deadline mutations and sync commits share one service-worker queue.
// The website keeps its HttpOnly session; the extension never reads a token.
(() => {
  const KEY = "starSync";
  const ALARM = "ccfddl-star-sync";
  const DEADLINE_ALARM = "ccfddl-deadline-sync";
  const STAR_INTERVAL_MINUTES = 15;
  const POPUP_CHECK_INTERVAL_MS = 60 * 60 * 1000;
  const recent = (last, now, interval) =>
    Number.isFinite(last) && last <= now && now - last < interval;
  const scheduleStarSync = () => chrome.alarms.create(ALARM, { periodInMinutes: STAR_INTERVAL_MINUTES });
  const { isConferenceId: validId, parseAllConfYaml, reconcileConferenceDeadlines } = globalThis.CcfddlConferenceParser;
  const isManual = (item) => item?.source === "manual";
  const hasStageFields = (item) => "manualGroupId" in item || "manualStageId" in item || "manualStageName" in item;
  const nonempty = (value) => typeof value === "string" && value.trim().length > 0;
  function identity(item) {
    if (isManual(item) && hasStageFields(item)) return JSON.stringify(["manual", item.manualGroupId, item.manualStageId]);
    if (!isManual(item) && item.conferenceDeadlineId) return item.conferenceDeadlineId;
    return JSON.stringify([item.title, item.datetime, isManual(item)]);
  }
  const ids = (items) => new Set(items.filter((item) => !isManual(item)).map((item) => item.conferenceId).filter(validId));
  const isTbd = (item) => item.datetime === "TBD" && item.source === "ccfddl" && validId(item.conferenceId)
    && item.conferenceDeadlineId === `${item.conferenceId}:${item.deadlineRound}:${item.deadlineStage}`
    && Number.isInteger(item.deadlineRound) && item.deadlineRound >= 0
    && /^(abstract_deadline|deadline|rebuttal_deadline|decision_deadline)$/.test(item.deadlineStage);
  let queue = Promise.resolve();
  let syncing = null;
  let refreshingDeadlines = null;
  let refreshingHome = null;
  const serialize = (work) => {
    const result = queue.then(work);
    queue = result.catch(() => {});
    return result;
  };
  async function read() {
    const data = await chrome.storage.local.get({ deadlines: [], [KEY]: { enabled: false } });
    if (!Array.isArray(data.deadlines) || data.deadlines.some((item) => !item || typeof item !== "object")) {
      throw new Error("invalid_storage");
    }
    return { deadlines: data.deadlines, state: data[KEY] };
  }
  // Public refresh follows editions imported with TBDs. Star sync additionally
  // imports all selected editions, including newly starred ones.
  function syncUpcomingStages(deadlines, catalog, excluded, selected) {
    const followed = ids(deadlines.filter((item) => item.followEdition));
    if (!selected && !followed.size) return 0;
    const existing = new Set(deadlines.map(identity));
    const missingTbd = new Set(deadlines.filter(isTbd).map(identity));
    const published = new Set();
    const now = Date.now();
    let changed = 0;
    for (const item of catalog) {
      const follow = followed.has(item.conferenceId);
      if (!follow && !selected?.has(item.conferenceId)) continue;
      const key = identity(item);
      missingTbd.delete(key);
      if (excluded.has(key)) continue;
      if (!existing.has(key)) {
        if (!(isTbd(item) || Date.parse(item.datetime) >= now)) continue;
        deadlines.push(follow ? { ...item, followEdition: true } : item);
        existing.add(key);
        changed++;
      }
      if (item.datetime !== "TBD") published.add(item.conferenceId);
    }
    // A preliminary timeline can be replaced by a different set of stages.
    // Drop obsolete placeholders only when the same edition has a saved date
    // in this catalog. A missing edition or an empty timeline keeps its card.
    for (let index = deadlines.length - 1; index >= 0 && missingTbd.size; index--) {
      const item = deadlines[index];
      if (missingTbd.has(identity(item)) && published.has(item.conferenceId)) {
        deadlines.splice(index, 1);
        changed++;
      }
    }
    return changed;
  }
  async function refreshDeadlines(automatic = false, full = false) {
    if (refreshingDeadlines) return refreshingDeadlines;
    // Check before publishing a shared request, so a skipped popup check
    // cannot absorb a simultaneous manual refresh or six-hour alarm.
    if (automatic) {
      const { lastDeadlineCheckAt } = await chrome.storage.local.get({ lastDeadlineCheckAt: null });
      if (recent(lastDeadlineCheckAt, Date.now(), POPUP_CHECK_INTERVAL_MS)) return { skipped: true };
    }
    const initial = await serialize(read);
    if (!full && initial.deadlines.every(isManual)) return { deadlines: initial.deadlines, updated: 0, unmatched: 0 };
    if (refreshingDeadlines) return refreshingDeadlines;
    refreshingDeadlines = (async () => {
      const startedAt = Date.now();
      // Persist attempts across popup and worker restarts, even while offline.
      await chrome.storage.local.set({ lastDeadlineCheckAt: startedAt });
      const controller = new AbortController();
      let timer;
      try {
        const catalog = await Promise.race([
          (async () => {
            const response = await fetch("https://ccfddl.com/conference/allconf.yml", {
              cache: "no-store", credentials: "omit", signal: controller.signal,
            });
            if (!response.ok) throw new Error("catalog_unavailable");
            const items = parseAllConfYaml(await response.text());
            if (!items.some((item) => validId(item.conferenceId))) throw new Error("invalid_catalog");
            return items;
          })(),
          new Promise((_, reject) => {
            timer = setTimeout(() => { controller.abort(); reject(new Error("timeout")); }, 15000);
          }),
        ]);
        await globalThis.CcfddlSearchCache?.saveCatalog(catalog, startedAt, true);
        // Re-read inside the same queue as add/remove and star-sync commits.
        // A response must never resurrect a card removed while fetching.
        return await serialize(async () => {
          const { deadlines, state } = await read();
          const result = reconcileConferenceDeadlines(deadlines, catalog);
          result.updated += syncUpcomingStages(result.deadlines, catalog, new Set(state.excluded));
          if (result.updated) {
            if (state.enabled) {
              const before = ids(deadlines);
              state.pending ||= {};
              for (const id of ids(result.deadlines)) if (!before.has(id)) state.pending[id] = true;
            }
            state.revision = (state.revision || 0) + 1;
            await chrome.storage.local.set({ deadlines: result.deadlines, [KEY]: state });
          }
          return { ...result, catalog, startedAt };
        });
      } finally { clearTimeout(timer); }
    })().finally(() => { refreshingDeadlines = null; });
    return refreshingDeadlines;
  }
  // Reconcile before syncing stars so the same public snapshot covers newly
  // published stages and a signed-in pull cannot overwrite a newer revision.
  function refreshHome() {
    if (refreshingHome) return refreshingHome;
    refreshingHome = (async () => {
      const result = await refreshDeadlines(false, true).catch(() => null);
      // A failed public request must not prevent an independent website sync.
      const stars = await requestSync(false, result?.catalog)
        .catch(() => ({ starsOk: false, starsStatus: "retry" }));
      if (!result) return { catalog: null, ...stars };
      const now = Date.now();
      const items = result.catalog.filter(item => item.datetime === "TBD" || Date.parse(item.datetime) >= now);
      return { catalog: { items, startedAt: result.startedAt }, ...stars };
    })().finally(() => { refreshingHome = null; });
    return refreshingHome;
  }
  async function bridge(tabId, request) {
    let timer;
    let result;
    try {
      result = await Promise.race([
        chrome.tabs.sendMessage(tabId, { type: "ccfddl-api", ...request }),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("timeout")), 25000); }),
      ]);
    } finally { clearTimeout(timer); }
    if (!result?.ok) throw new Error(result?.error || "website_unavailable");
    return result.data;
  }
  async function websiteSession(tabs) {
    for (const tab of tabs) {
      if (tab.discarded || !tab.url || new URL(tab.url).pathname.startsWith("/api/")) continue;
      try {
        const remote = snapshot(await bridge(tab.id, { action: "bootstrap" }));
        return { tab: tab.id, remote };
      } catch (error) {
        // A page opened before installation may lack the content script.
        // Only probe another tab on a missing receiver, never replay writes.
        if (!/Receiving end does not exist|No tab with id/i.test(error.message)) throw error;
      }
    }
    throw new Error("open_website");
  }
  function snapshot(value) {
    if (!value || !Array.isArray(value.starred) || !value.starred.every(validId)) throw new Error("invalid_response");
    if (!value.user?.login) throw new Error("sign_in");
    return value;
  }
  async function sync(automatic, job) {
    const initial = await serialize(async () => {
      const { deadlines, state } = await read();
      if (!state.enabled) return;
      const now = Date.now();
      if (automatic && recent(state.lastAttemptAt ?? state.lastSyncedAt, now, STAR_INTERVAL_MINUTES * 60000)) return;
      // Re-anchor the recurring alarm so opening a popup just before its
      // scheduled time doesn't cause two pulls or skip a whole interval.
      state.lastAttemptAt = now;
      await scheduleStarSync();
      return { deadlines, state };
    });
    if (!initial) return { starsOk: true };
    const { deadlines, state } = initial;
    job.pulling = true;
    const assertFresh = async () => {
      const current = await read();
      if (!current.state.enabled || (current.state.revision || 0) !== (state.revision || 0)) {
        throw new Error("superseded");
      }
    };
    try {
      const { tab, remote } = await websiteSession(await chrome.tabs.query({ url: "https://ccfddl.com/*" }));
      if (state.account && state.account !== remote.user.login) throw new Error("account_changed");
      if (!state.account) {
        state.account = remote.user.login;
        state.pending = Object.fromEntries([...ids(deadlines)].map((id) => [id, true]));
        // Bind account and persist intent before any remote write.
        await serialize(async () => {
          await assertFresh();
          await chrome.storage.local.set({ [KEY]: state });
        });
      }
      const catalog = job.catalog ?? parseAllConfYaml(await bridge(tab, { action: "catalog" }));
      if (!catalog.some((item) => validId(item.conferenceId))) throw new Error("invalid_catalog");
      state.pending ||= {};
      for (const [id, starred] of Object.entries(state.pending).slice(0, 5)) {
        await serialize(assertFresh);
        await bridge(tab, { action: "star", id, starred, account: state.account });
        await serialize(async () => {
          await assertFresh();
          delete state.pending[id];
          await chrome.storage.local.set({ [KEY]: state });
        });
      }
      const latest = snapshot(await bridge(tab, { action: "bootstrap" }));
      if (latest.user.login !== state.account) throw new Error("account_changed");
      const selected = new Set(latest.starred);
      for (const [id, value] of Object.entries(state.pending)) {
        if (value) selected.add(id); else selected.delete(id);
      }
      const updated = deadlines.filter((item) => isManual(item) || !validId(item.conferenceId) || selected.has(item.conferenceId))
        .map((item) => !isManual(item) && item.conferenceId
          ? reconcileConferenceDeadlines([item], catalog).deadlines[0] : item);
      const excluded = new Set((state.excluded || []).filter((key) => selected.has(key.split(":")[0])));
      state.excluded = [...excluded];
      syncUpcomingStages(updated, catalog, excluded, selected);
      const available = ids(catalog);
      state.unavailable = [...selected].filter((id) => !available.has(id)).length;
      state.status = Object.keys(state.pending).length ? "pending" : "synced";
      state.lastSyncedAt = Date.now();
      await serialize(async () => {
        await assertFresh();
        await chrome.storage.local.set({ deadlines: updated, [KEY]: state });
      });
      return { starsOk: state.status === "synced", starsStatus: state.status };
    } catch (error) {
      await serialize(async () => {
        try { await assertFresh(); }
        catch { job.repeat = true; return; }
        state.status = ["open_website", "sign_in", "account_changed", "invalid_catalog"].includes(error.message) ? error.message : "retry";
        await chrome.storage.local.set({ [KEY]: state });
      });
      return { starsOk: false, starsStatus: state.status };
    }
  }
  function requestSync(automatic = false, sharedCatalog) {
    if (syncing) {
      // A home refresh can finish its public download during an account
      // request. Reuse it for the in-flight pull and any revision retry.
      if (sharedCatalog) syncing.catalog = sharedCatalog;
      if (!automatic && !(sharedCatalog && syncing.pulling)) syncing.repeat = true;
      return syncing.promise;
    }
    // Network work never occupies the local write queue. A changed revision
    // discards the old response and reruns against the latest persisted intent.
    const job = { catalog: sharedCatalog, repeat: false };
    syncing = job;
    job.promise = (async () => {
      let result;
      do {
        job.repeat = false;
        job.pulling = false;
        result = await sync(automatic, job);
        automatic = false; // New user actions queued during a pull are immediate.
      } while (job.repeat);
      return result;
    })().finally(() => { syncing = null; });
    return job.promise;
  }
  function validateDeadline(item) {
    if (typeof item?.title !== "string" || (!isTbd(item) && !Number.isFinite(Date.parse(item.datetime)))) throw new Error("invalid_deadline");
    if (isManual(item) && (item.conferenceId || item.conferenceDeadlineId)) throw new Error("invalid_manual");
    if (hasStageFields(item)) {
      if (!isManual(item) || ![item.manualGroupId, item.manualStageId, item.manualStageName].every(nonempty)) {
        throw new Error("invalid_manual_stage");
      }
    }
  }
  // Check the original inside the write queue. A retry of a completed conversion
  // must never consume a newly added single with the same title and time.
  function replacementIndex(deadlines, original, items) {
    const groupId = items[0].manualGroupId;
    if (!isManual(original) || hasStageFields(original) || original.conferenceId || original.conferenceDeadlineId ||
        !groupId || !items.every((item) => item.manualGroupId === groupId && item.title === original.title) ||
        !items.some((item) => item.datetime === original.datetime && item.url === original.url) ||
        new Set(items.map(identity)).size < 2) {
      throw new Error("invalid_manual_group");
    }
    const group = new Set(deadlines.filter((item) => isManual(item) && item.manualGroupId === groupId).map(identity));
    if (group.size && items.every((item) => group.has(identity(item)))) return -1;
    const key = identity(original);
    const matches = deadlines.filter((item) => identity(item) === key);
    if (group.size || matches.length !== 1 || matches[0].url !== original.url || matches[0].manualIcon !== original.manualIcon) {
      throw new Error("stale_manual");
    }
    return deadlines.indexOf(matches[0]);
  }
  async function mutate(message) {
    const { deadlines, state } = await read();
    let updated;
    if (message.action === "add" || message.action === "addMany") {
      const items = message.action === "addMany" ? message.items : [message.item];
      if (!Array.isArray(items) || !items.length || items.length > 500) throw new Error("invalid_deadlines");
      items.forEach(validateDeadline);
      const groupId = message.appendManualGroupId;
      if (groupId !== undefined) {
        if (message.action !== "addMany" || message.replaceManual !== undefined || !nonempty(groupId) ||
            items.some((item) => item.manualGroupId !== groupId)) throw new Error("invalid_manual_group");
        if (!deadlines.some((item) => isManual(item) && item.manualGroupId === groupId)) throw new Error("stale_manual");
      }
      updated = [...deadlines];
      if (message.replaceManual !== undefined) {
        const index = replacementIndex(deadlines, message.replaceManual, items);
        if (index < 0) return deadlines;
        updated.splice(index, 1);
      }
      for (const item of items) {
        if (isManual(item)) {
          const key = identity(item);
          const index = updated.findIndex((entry) => isManual(entry) && identity(entry) === key);
          if (index < 0) updated.push(item);
          else if (!item.manualGroupId) {
            const saved = updated[index];
            const merged = { ...item, ...saved };
            if (!saved.url && item.url) merged.url = item.url;
            updated[index] = merged;
          }
          continue;
        }
        // Two TBD rounds can have identical titles and values. Match by the
        // title/date pair only when one side is a legacy or ICS import.
        const found = updated.findIndex((entry) => {
          if (isManual(entry)) return false;
          if (entry.conferenceDeadlineId && item.conferenceDeadlineId) {
            return entry.conferenceDeadlineId === item.conferenceDeadlineId;
          }
          return entry.title === item.title && entry.datetime === item.datetime;
        });
        if (found < 0) updated.push(item);
        else {
          const saved = updated[found];
          // An official refresh can finish between showing a cached result
          // and clicking Add. Never replace that newer stage with a snapshot.
          if (message.fromSearchCache && saved.conferenceDeadlineId === item.conferenceDeadlineId) continue;
          if (isTbd(item) && Number.isFinite(Date.parse(saved.datetime))) continue;
          const merged = { ...item, ...saved, rank: { ...saved.rank } };
          for (const field of ["url", "description", "sub", "place"]) merged[field] = saved[field] || item[field] || "";
          for (const field of ["ccf", "core", "thcpl"]) {
            if (!merged.rank[field] && item.rank?.[field]) merged.rank[field] = item.rank[field];
          }
          if (item.conferenceId) {
            merged.source = "ccfddl";
            merged.conferenceId = item.conferenceId;
            merged.conferenceDeadlineId = item.conferenceDeadlineId;
            // Re-adding an edition must update its dates as well as its tags.
            if (saved.conferenceDeadlineId === item.conferenceDeadlineId) Object.assign(merged, item);
          }
          updated[found] = merged;
        }
      }
    } else if (message.action === "removeManualGroup") {
      if (!nonempty(message.manualGroupId)) throw new Error("invalid_manual_group");
      updated = deadlines.filter((item) => !isManual(item) || item.manualGroupId !== message.manualGroupId);
    } else if (message.action === "removeConference") {
      if (!validId(message.conferenceId)) throw new Error("invalid_conference");
      updated = deadlines.filter((item) => isManual(item) || item.conferenceId !== message.conferenceId);
    } else if (message.action === "remove") {
      const index = deadlines.findIndex((item) => identity(item) === identity(message.item));
      updated = deadlines.filter((_, position) => position !== index);
    } else if (message.action === "enrich") {
      const patches = new Map(message.items.filter((item) => !isManual(item)).map((item) => [identity(item), item]));
      updated = deadlines.map((item) => {
        if (isManual(item)) return item;
        const patch = patches.get(identity(item));
        if (!patch) return item;
        return { ...patch, ...item, sub: item.sub || patch.sub, place: item.place || patch.place, rank: { ...patch.rank, ...item.rank } };
      });
    } else throw new Error("invalid_action");
    // Local tracking also needs to remember removed stages without an account.
    const before = ids(deadlines), after = ids(updated);
    const excluded = new Set(state.excluded);
    if (message.action === "remove" && message.item.conferenceDeadlineId) excluded.add(identity(message.item));
    if (message.action === "add") excluded.delete(identity(message.item));
    if (message.action === "addMany") for (const item of message.items) excluded.delete(identity(item));
    state.excluded = [...excluded].filter((key) => after.has(key.split(":")[0]));
    if (state.enabled) {
      state.pending ||= {};
      for (const id of after) if (!before.has(id)) state.pending[id] = true;
      for (const id of before) if (!after.has(id)) state.pending[id] = false;
      if (message.action !== "enrich") state.status = "pending";
    }
    state.revision = (state.revision || 0) + 1;
    await chrome.storage.local.set({ deadlines: updated, [KEY]: state });
    return updated;
  }
  async function openWebsite(tabs) {
    if (tabs.length) await chrome.tabs.update(tabs[0].id, { active: true, url: "https://ccfddl.com/" });
    else await chrome.tabs.create({ url: "https://ccfddl.com/" });
  }
  async function handle(message) {
    if (message.action === "refreshDeadlines") {
      if (message.full) return refreshHome();
      const { catalog, startedAt, ...report } = await refreshDeadlines(message.automatic);
      return report;
    }
    if (message.action === "connect") {
      await serialize(async () => {
        const { state } = await read();
        await chrome.storage.local.set({ [KEY]: { ...state, enabled: true, status: "pending", revision: (state.revision || 0) + 1 } });
        await scheduleStarSync();
      });
      const tabs = await chrome.tabs.query({ url: "https://ccfddl.com/*" });
      // A signed-in tab can connect immediately without navigating away from
      // the tracker. New/expired sessions still use the site's normal login.
      const session = await websiteSession(tabs).catch(() => null);
      if (session) { await requestSync(); return {}; }
      if (!(await read()).state.enabled) return {};
      await openWebsite(tabs);
      requestSync().catch(console.error);

    } else if (message.action === "disconnect") {
      await serialize(async () => {
        const { state } = await read();
        await chrome.storage.local.set({ [KEY]: { enabled: false, excluded: state.excluded || [], revision: (state.revision || 0) + 1 } });
        await chrome.alarms.clear(ALARM);
      });
    } else if (message.action === "sync") await requestSync(message.automatic);
    else {
      const deadlines = await serialize(() => mutate(message));
      if (message.action !== "enrich") requestSync().catch(console.error);
      return { deadlines };
    }
    return {};
  }
  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (sender.id !== chrome.runtime.id) return;
    if (message?.type === "ccfddl-site-ready") {
      if (sender.tab && sender.origin === "https://ccfddl.com") requestSync().catch(console.error);
      return;
    }
    // A content script can announce readiness, but cannot issue local mutations.
    if (message?.type !== "ccfddl-sync" || !sender.url?.startsWith(chrome.runtime.getURL(""))) return;
    handle(message).then((data) => respond({ ok: true, ...data }), () => respond({ ok: false }));
    return true;
  });
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM) requestSync(true).catch(console.error);
    if (alarm.name === DEADLINE_ALARM) refreshDeadlines().catch(console.error);
  });
  async function recover() {
    const { state } = await read();
    const alarm = await chrome.alarms.get(ALARM);
    // Replace the one-minute alarm retained by existing installations.
    if (state.enabled && alarm?.periodInMinutes !== STAR_INTERVAL_MINUTES) await scheduleStarSync();
    if (!state.enabled && alarm) await chrome.alarms.clear(ALARM);
    if (!await chrome.alarms.get(DEADLINE_ALARM)) await chrome.alarms.create(DEADLINE_ALARM, { periodInMinutes: 360 });
  }
  serialize(recover).catch(console.error);
  globalThis.CcfddlStarSync = { handle, requestSync };
})();
