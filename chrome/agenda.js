// Match the day shown on the deadline card, including the user's time zone.
function agendaDayKey(timestamp) {
  if (!Number.isFinite(timestamp)) return "";
  const { year, month, day } = getDateTimeParts(new Date(timestamp), true);
  return `${year.padStart(4, "0")}-${month}-${day}`;
}

// Shared by the calendar, deadline cards, and individual stages.
function deadlineStatus(remaining) {
  if (remaining < 0 || !Number.isFinite(remaining)) return "past";
  if (remaining < MS_PER_DAY) return "urgent";
  if (remaining < MS_PER_WEEK) return "week";
  return "upcoming";
}

function createAgenda(onSelect) {
  const heading = document.getElementById("agenda-month");
  const weekdays = document.getElementById("agenda-weekdays");
  const days = document.getElementById("agenda-days");
  const previous = document.getElementById("agenda-prev");
  const next = document.getElementById("agenda-next");
  const byDay = new Map();
  let today;
  let selected = "";
  let cursor = ""; // An untouched calendar follows today, even across a month boundary.

  function draw() {
    const active = cursor || today;
    // Once the dates have been localized, use UTC calendar arithmetic to avoid
    // skipping or repeating days across daylight saving transitions.
    const day = new Date(active);
    const month = day.getUTCMonth();
    const title = getDateTimeFormatter(getLocale(), {
      timeZone: "UTC", month: "long", year: "numeric",
    }).format(day);
    if (heading.textContent !== title) heading.textContent = title;
    if (weekdays.lang !== getLocale()) {
      weekdays.lang = getLocale();
      weekdays.replaceChildren(...t("weekdays").map((name) => {
        const label = document.createElement("span");
        label.textContent = name;
        return label;
      }));
    }

    previous.disabled = day.getUTCFullYear() === 100 && month === 0;
    next.disabled = day.getUTCFullYear() === 9999 && month === 11;
    day.setUTCMonth(month + 1, 0);
    const lastDay = day.getUTCDate();
    day.setUTCDate(1);
    const cells = Math.ceil((day.getUTCDay() + lastDay) / 7) * 7;
    day.setUTCDate(1 - day.getUTCDay());
    const dateLabel = getDateTimeFormatter(getLocale(), {
      timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric",
    });
    const buttons = [];
    const refocus = days.contains(document.activeElement);
    let focused;
    for (let index = 0; index < cells; index++, day.setUTCDate(day.getUTCDate() + 1)) {
      const key = day.toISOString().slice(0, 10);
      const entry = byDay.get(key);
      const count = entry?.count || 0;
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.date = key;
      button.textContent = day.getUTCDate();
      button.disabled = day.getUTCFullYear() < 100 || day.getUTCFullYear() > 9999;
      button.tabIndex = key === active ? 0 : -1;
      if (key === active) focused = button;
      if (key === today) button.setAttribute("aria-current", "date");
      button.setAttribute("aria-pressed", String(key === selected));
      if (day.getUTCMonth() !== month) button.classList.add("outside-month");
      button.title = currentLang === "zh"
        ? `${dateLabel.format(day)}，${count} 个节点`
        : `${dateLabel.format(day)}, ${count} deadline${count === 1 ? "" : "s"}`;
      if (entry) {
        const status = deadlineStatus(entry.remaining);
        button.classList.add("has-deadlines");
        button.classList.add("is-" + status);
        button.title += " · " + t(status === "past" ? "stage_finished" : "legend_" + status);
      }
      button.setAttribute("aria-label", button.title);
      buttons.push(button);
    }
    days.replaceChildren(...buttons);
    if (refocus) focused?.focus({ preventScroll: true });
  }

  function render(deadlines, now, selectedDay = "") {
    today = agendaDayKey(now);
    if (selectedDay && selectedDay !== selected) cursor = selectedDay;
    selected = selectedDay;
    byDay.clear();
    for (const { datetime } of deadlines) {
      if (typeof datetime !== "string" && typeof datetime !== "number") continue;
      const timestamp = toTimestamp(datetime);
      if (timestamp === null) continue;
      const key = agendaDayKey(timestamp);
      // Count every stage, but let only the nearest unexpired one set the dot.
      const entry = byDay.get(key) || { count: 0, remaining: Infinity };
      entry.count++;
      if (timestamp >= now) entry.remaining = Math.min(entry.remaining, timestamp - now);
      byDay.set(key, entry);
    }
    draw();
  }

  function move(months, offset = 0) {
    const date = new Date(cursor || today);
    if (months) {
      const original = date.getUTCDate();
      date.setUTCMonth(date.getUTCMonth() + months + 1, 0);
      date.setUTCDate(Math.min(original, date.getUTCDate()));
    } else {
      date.setUTCDate(date.getUTCDate() + offset);
    }
    if (date.getUTCFullYear() < 100 || date.getUTCFullYear() > 9999) return;
    cursor = date.toISOString().slice(0, 10);
    draw();
  }

  function choose(key) {
    cursor = key;
    selected = key === selected ? "" : key;
    draw();
    onSelect(selected, { returnToToday: !key });
  }

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  document.getElementById("agenda-today").addEventListener("click", () => choose(""));
  days.addEventListener("click", (event) => {
    if (event.target.dataset.date) choose(event.target.dataset.date);
  });
  days.addEventListener("keydown", (event) => {
    const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (Object.hasOwn(offsets, event.key)) {
      event.preventDefault();
      move(0, offsets[event.key]);
    } else if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      move(event.key === "PageUp" ? -1 : 1);
    }
  });

  return { render };
}
