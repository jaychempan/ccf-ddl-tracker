// Only public data from anonymous requests belongs in this local cache.
// Separate snapshots let the popup reuse an official deadline check without
// a slow check overwriting a newer search refresh (or vice versa).
globalThis.CcfddlSearchCache = (() => {
  const catalogKey = "ccfddlSearchCatalog";
  const syncKey = "ccfddlOfficialCatalog";
  const countsKey = "ccfddlPublicCounts";
  const maxAge = 24 * 60 * 60 * 1000;

  function isFresh(startedAt, now = Date.now()) {
    return Number.isFinite(startedAt) && startedAt <= now && now - startedAt < maxAge;
  }

  async function save(key, value, startedAt) {
    try {
      await chrome.storage.local.set({ [key]: { startedAt, value } });
    } catch {
      // A missing or full local store must never interrupt search or sync.
    }
  }

  function saveCatalog(items, startedAt, fromSync = false) {
    if (!items.some(item => item.conferenceId)) return;
    const now = Date.now();
    const upcoming = items.filter(item => item.datetime === "TBD" || Date.parse(item.datetime) >= now);
    return save(fromSync ? syncKey : catalogKey, upcoming, startedAt);
  }

  function saveCounts(counts, startedAt) {
    return save(countsKey, Object.fromEntries(counts), startedAt);
  }

  async function read() {
    let timer;
    try {
      const data = await Promise.race([
        chrome.storage.local.get([catalogKey, syncKey, countsKey]),
        new Promise(resolve => { timer = setTimeout(() => resolve({}), 100); }),
      ]);
      const now = Date.now();
      const fresh = record => isFresh(record?.startedAt, now);
      const latest = [data[catalogKey], data[syncKey]].filter(fresh)
        .sort((a, b) => b.startedAt - a.startedAt)[0];
      const items = latest?.value;
      const counts = fresh(data[countsKey]) && data[countsKey].value;
      return {
        catalogStartedAt: latest?.startedAt,
        countsStartedAt: data[countsKey]?.startedAt,
        items: Array.isArray(items) && items.every(item => item?.source === "ccfddl" &&
          typeof item.title === "string" && (item.datetime === "TBD" || Number.isFinite(Date.parse(item.datetime))))
          ? items : null,
        counts: counts && typeof counts === "object" && !Array.isArray(counts)
          ? new Map(Object.entries(counts).filter(([, n]) => Number.isSafeInteger(n) && n >= 0)) : null,
      };
    } catch {
      return {};
    } finally {
      clearTimeout(timer);
    }
  }
  return { read, saveCatalog, saveCounts, isFresh };
})();
