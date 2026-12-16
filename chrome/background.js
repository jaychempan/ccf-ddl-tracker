const STORAGE_KEY = "deadlines";
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const palettes = globalThis.CcfddlPalettes;
const WEEK_BADGE_COLOR = "#906b00";
const URGENT_BADGE_COLOR = "#b42318";
const BADGE_TEXT_COLOR = "#ffffff";
const BADGE_ALARM = "badge-refresh";
const STORAGE_READ_TIMEOUT_MS = 3000;
const BADGE_RETRY_MS = 5 * 60 * 1000;

let updateVersion = 0;
let badgeUpdateQueue = Promise.resolve();
let pendingStorageRead = null;
let upcomingColor = null;

function accentColor(key) {
  return typeof key === "string" && Object.hasOwn(palettes, key) ? palettes[key].light : palettes.blue.light;
}

function usesAccent(daysLeft) {
  return daysLeft === "" || Number(daysLeft) >= 7;
}

function toTimestamp(value) {
  if (value === "TBD") return null;
  if (typeof value !== "string" && typeof value !== "number") return null;
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? null : timestamp;
}

function getBadgeState(deadlines, now = Date.now(), accent = palettes.blue.light) {
  let soonest = null;
  if (Array.isArray(deadlines)) {
    for (const item of deadlines) {
      if (!item || typeof item !== "object" || Array.isArray(item)) continue;
      const timestamp = toTimestamp(item.datetime);
      if (timestamp !== null && timestamp >= now && (soonest === null || timestamp < soonest)) {
        soonest = timestamp;
      }
    }
  }
  if (soonest === null) return { text: "", color: accent, nextRefreshAt: null };

  const daysLeft = Math.floor((soonest - now) / MS_PER_DAY);
  // Whole days cross the same 24-hour and 7-day boundaries as the popup.
  const color = daysLeft === 0 ? URGENT_BADGE_COLOR
    : usesAccent(daysLeft) ? accent : WEEK_BADGE_COLOR;
  // With floor(days) and an inclusive deadline, the displayed value changes
  // one millisecond after the exact day boundary or deadline expiration.
  const nextRefreshAt = daysLeft > 0
    ? soonest - daysLeft * MS_PER_DAY + 1
    : soonest + 1;
  return { text: String(daysLeft), color, nextRefreshAt };
}

function reportBadgeError(error) {
  console.error("[CCF DDL Tracker] Could not update deadline badge:", error);
}

async function retryBadgeUpdate(error, version) {
  if (version !== updateVersion) return;
  reportBadgeError(error);
  try {
    // A consumed one-shot alarm must not leave a transient failure without
    // another wake-up. This retry is serialized with normal schedule writes.
    await chrome.alarms.create(BADGE_ALARM, { when: Date.now() + BADGE_RETRY_MS });
  } catch (retryError) {
    if (version === updateVersion) reportBadgeError(retryError);
  }
}

function queueBadgeRetry(error, version) {
  badgeUpdateQueue = badgeUpdateQueue.then(() => retryBadgeUpdate(error, version));
  return badgeUpdateQueue;
}

function readLocal(defaults) {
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
        // Consume lastError even if this callback arrives after the timeout.
        const error = chrome.runtime.lastError;
        finish(error ? new Error(error.message) : null, result);
      });
    } catch (error) {
      finish(error);
    }
  });
}

function readStoredBadge() {
  if (pendingStorageRead) return pendingStorageRead;
  const read = readLocal({ [STORAGE_KEY]: [], accent: "blue" });
  pendingStorageRead = read;
  const clearPending = () => {
    if (pendingStorageRead === read) pendingStorageRead = null;
  };
  read.then(clearPending, clearPending);
  return read;
}

function queueBadgeUpdate(deadlines, version) {
  // Serialize API writes as well as rejecting stale reads. A slower older
  // alarm/toolbar write must finish before the latest state is committed.
  badgeUpdateQueue = badgeUpdateQueue.then(async () => {
    if (version !== updateVersion) return;
    const { text, color, nextRefreshAt } = getBadgeState(deadlines, Date.now(), upcomingColor ?? palettes.blue.light);
    await chrome.action.setBadgeTextColor?.({ color: BADGE_TEXT_COLOR });
    if (version !== updateVersion) return;
    await chrome.action.setBadgeText({ text });
    if (version !== updateVersion) return;
    await chrome.action.setBadgeBackgroundColor({ color });
    if (version !== updateVersion) return;
    // Clearing the old name also migrates the former one-minute recurring alarm.
    await chrome.alarms.clear(BADGE_ALARM);
    if (version !== updateVersion || nextRefreshAt === null) return;
    // Packaged Chrome extensions may deliver near-term alarms at least 30s
    // later. Recompute from the current clock when the alarm actually fires.
    await chrome.alarms.create(BADGE_ALARM, { when: nextRefreshAt });
  }).catch((error) => retryBadgeUpdate(error, version));
  return badgeUpdateQueue;
}

function updateBadge(deadlines) {
  const version = ++updateVersion;
  if (arguments.length > 0) {
    // A storage event supersedes any snapshot being read before that change.
    pendingStorageRead = null;
    // A cold worker may wake on a deadline change. Read only the missing
    // accent, outside the write queue so a newer urgent deadline can win.
    if (upcomingColor === null && usesAccent(getBadgeState(deadlines).text)) {
      return readLocal({ accent: "blue" }).catch(() => null).then((stored) => {
        if (version !== updateVersion) return;
        // A failed preference read must not lose a deadline or its alarm.
        if (stored) upcomingColor ??= accentColor(stored.accent);
        return queueBadgeUpdate(deadlines, version);
      });
    }
    return queueBadgeUpdate(deadlines, version);
  }
  return readStoredBadge().then((stored) => {
    if (version !== updateVersion) return;
    upcomingColor ??= accentColor(stored.accent);
    return queueBadgeUpdate(stored[STORAGE_KEY], version);
  }).catch((error) => queueBadgeRetry(error, version));
}

function recoverBadgeAlarm() {
  const version = updateVersion;
  return chrome.alarms.get(BADGE_ALARM).then((alarm) => {
    // The event that woke this worker may already be updating the badge.
    if (version !== updateVersion) return;
    if (!alarm || alarm.periodInMinutes) return updateBadge();
  }).catch((error) => queueBadgeRetry(error, version));
}

chrome.runtime.onInstalled.addListener(() => updateBadge());
chrome.runtime.onStartup.addListener(() => updateBadge());

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === BADGE_ALARM) return updateBadge();
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local") return;
  if (changes.accent) upcomingColor = accentColor(changes.accent.newValue);
  if (changes[STORAGE_KEY]) return updateBadge(changes[STORAGE_KEY].newValue);
  if (!changes.accent) return;
  // Recolor the displayed whole-day count without touching the one-shot
  // alarm. Queue behind any badge writes already in progress.
  badgeUpdateQueue = badgeUpdateQueue.then(async () => {
    const text = await chrome.action.getBadgeText({});
    if (usesAccent(text)) {
      await chrome.action.setBadgeBackgroundColor({ color: upcomingColor });
    }
  }).catch(reportBadgeError);
  return badgeUpdateQueue;
});

// Alarms can disappear across sessions/reloads. Check the cheap alarm record
// on worker startup; read deadlines only if a schedule is missing or legacy.
recoverBadgeAlarm();
