// Only plain, public data is fetched. A valid empty feed explicitly clears the ticker.
function parseConferenceNews(data) {
  if (!Array.isArray(data) || data.length > 30) throw new Error("Invalid conference news feed");
  const validDate = value => {
    if (value === undefined) return true;
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;
    const date = new Date(value);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  };
  return data.map(({ zh, en, url, starts, expires }) => {
    if (typeof zh !== "string" || !zh.trim() || zh.length > 80 ||
        (en !== undefined && (typeof en !== "string" || en.length > 160)) ||
        !validDate(starts) || !validDate(expires) || (starts && expires && starts > expires)) {
      throw new Error("Invalid conference headline");
    }
    if (url !== undefined) {
      if (typeof url !== "string" || url.length > 2048 || !/^https:\/\/[^/\\?#\s]/i.test(url) ||
          /[\s\\]/.test(url) || url.split("/")[2].includes("@")) throw new Error("Invalid news URL");
      const source = new URL(url);
      if (source.protocol !== "https:" || source.username || source.password) throw new Error("Invalid news source");
    }
    return { zh: zh.trim(), en: en?.trim(), url, starts, expires };
  });
}

function activeConferenceNews(items, now) {
  // Use the publisher's calendar, independently of the reader's display zone.
  const today = new Date(now + 8 * 3600000).toISOString().slice(0, 10);
  return items.filter(item => (!item.starts || item.starts <= today) && (!item.expires || item.expires >= today));
}

globalThis.conferenceNews = (() => {
  const feed = "https://raw.githubusercontent.com/jaychempan/ccf-ddl-tracker/main/chrome/news.json";
  const apiFeed = "https://api.github.com/repos/jaychempan/ccf-ddl-tracker/contents/chrome/news.json?ref=main";
  const interval = 6 * 60 * 60000;
  const retryInterval = 30 * 60000;
  const strip = document.getElementById("news-ticker");
  const speaker = document.getElementById("news-speaker");
  const headline = document.getElementById("news-headline");
  const next = document.getElementById("news-next");
  const enabled = document.getElementById("news-enabled");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let ready = false;
  let paused = false;
  let items;
  let current;
  let checkAt = 0;
  let request;
  let rotation;
  let wake;

  function visible() {
    return ready && enabled.checked && !document.hidden && !workspace.hidden && !tracker.hidden;
  }

  function show(advance = false) {
    clearTimeout(rotation);
    const stories = activeConferenceNews(items || [], Date.now());
    strip.hidden = !enabled.checked || !stories.length;
    if (strip.hidden) return;
    const index = stories.indexOf(current);
    current = stories[advance ? (index + 1) % stories.length : Math.max(0, index)];
    const text = (currentLang === "en" && current.en) || current.zh;
    headline.textContent = text;
    headline.title = text;
    if (current.url) headline.href = current.url;
    else headline.removeAttribute("href");
    strip.setAttribute("aria-label", t("news_title"));
    next.hidden = stories.length < 2;
    speaker.disabled = next.hidden || reduced.matches;
    speaker.title = t(speaker.disabled ? "news_title" : paused ? "news_resume" : "news_pause");
    speaker.setAttribute("aria-label", speaker.title);
    speaker.setAttribute("aria-pressed", String(paused));
    if (advance && !reduced.matches) {
      headline.animate([{ transform: "translateY(80%)", opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: 250, easing: "ease-out" });
    }
    if (visible() && !speaker.disabled && !paused && !strip.matches(":hover, :has(:focus-visible)")) {
      rotation = setTimeout(() => show(true), 6000);
    }
  }

  class NewsUnavailable extends Error {}

  async function readFeed(url, signal) {
    let response, data;
    try {
      response = await fetch(url, {
        credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store", redirect: "error", signal,
        headers: url === apiFeed ? { Accept: "application/vnd.github.raw+json" } : undefined,
      });
      if (response.status >= 500 && response.status < 600) throw new NewsUnavailable("News server unavailable");
      if (!response.ok) throw new Error("News unavailable");
      data = await response.json();
    } catch (error) {
      // Fetch can fail while reading the body. Invalid JSON and invalid
      // headlines must never trigger a second request.
      if (!response || signal.aborted || error.name === "TypeError") throw new NewsUnavailable("News request failed");
      throw error;
    }
    return parseConferenceNews(data);
  }

  async function readRemoteFeed(job) {
    // Reserve time within the same six-second budget for a manual retry.
    const { signal } = job.controller;
    const primary = new AbortController();
    const abort = () => primary.abort();
    signal.addEventListener("abort", abort, { once: true });
    const timer = setTimeout(() => { if (!job.automatic) abort(); }, 3500);
    try {
      return await readFeed(feed, primary.signal);
    } catch (error) {
      if (job.automatic || signal.aborted || !enabled.checked || !(error instanceof NewsUnavailable)) throw error;
      return readFeed(apiFeed, signal);
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
    }
  }

  async function saveSchedule(changes) {
    try {
      await chrome.storage.local.set(changes);
    } catch { /* This popup still observes the delay if storage is unavailable. */ }
  }

  function refresh({ automatic = false } = {}) {
    if (!visible()) return Promise.resolve(true);
    if (request) {
      // A manual refresh can arrive while startup is reading the bundled copy.
      if (!automatic) request.automatic = false;
      return request.promise;
    }
    request = { automatic, controller: new AbortController() };
    request.promise = load(request).finally(() => {
      request = null;
      sync();
    }).catch(() => false);
    return request.promise;
  }

  async function load(job) {
    const { controller } = job;
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      // First launch also works offline, before any remote cache exists.
      if (items === undefined) {
        try {
          items = await readFeed(chrome.runtime.getURL("news.json"), controller.signal);
          show();
        } catch { items = []; }
      }
      // A previous popup may have failed before ever caching a remote feed.
      // Keep the bundled copy visible during backoff. Manual refresh bypasses it.
      if (job.automatic && Date.now() < checkAt) return true;
      controller.signal.throwIfAborted();
      const latest = await readRemoteFeed(job);
      controller.signal.throwIfAborted();
      items = latest;
      const updatedAt = Date.now();
      checkAt = updatedAt + interval;
      await saveSchedule({ conferenceNewsCache: { items, updatedAt }, conferenceNewsRetryAt: 0 });
      return true;
    } catch {
      // Keep the last valid feed, still applying its own expiry dates.
      if (!enabled.checked) return true;
      checkAt = Date.now() + retryInterval;
      await saveSchedule({ conferenceNewsRetryAt: checkAt });
      return false;
    } finally {
      clearTimeout(timeout);
    }
  }

  function sync() {
    clearTimeout(wake);
    clearTimeout(rotation);
    if (!ready) return;
    if (!visible()) {
      strip.hidden = true;
      return;
    }
    show();
    if (request) return;
    const now = Date.now();
    if (items === undefined || now >= checkAt) return void refresh({ automatic: true });
    const midnight = 86400000 - ((now + 8 * 3600000) % 86400000);
    wake = setTimeout(sync, Math.min(checkAt - now, midnight));
  }

  function init({ conferenceNewsEnabled, conferenceNewsCache: cache, conferenceNewsRetryAt: retryAt }) {
    ready = true;
    enabled.checked = conferenceNewsEnabled !== false;
    if (cache && Number.isFinite(cache.updatedAt) && cache.updatedAt <= Date.now()) {
      try {
        items = parseConferenceNews(cache.items);
        checkAt = cache.updatedAt + interval;
      } catch { /* Ignore an incompatible cache. */ }
    }
    if (Number.isFinite(retryAt) && retryAt > 0 && retryAt <= Date.now() + retryInterval) checkAt = retryAt;
    sync();
  }

  function setEnabled(value) {
    enabled.checked = value;
    if (!value) request?.controller.abort();
    sync();
  }
  enabled.addEventListener("change", () => {
    setEnabled(enabled.checked);
    chrome.storage.local.set({ conferenceNewsEnabled: enabled.checked });
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.conferenceNewsEnabled) {
      setEnabled(changes.conferenceNewsEnabled.newValue !== false);
    }
  });
  speaker.addEventListener("click", () => { paused = !paused; show(); });
  next.addEventListener("click", () => show(true));
  strip.addEventListener("mouseenter", () => clearTimeout(rotation));
  strip.addEventListener("focusin", () => clearTimeout(rotation));
  strip.addEventListener("mouseleave", () => show());
  strip.addEventListener("focusout", () => queueMicrotask(() => show()));
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  return { init, sync, refresh };
})();
