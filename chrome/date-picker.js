// Chrome's native date picker follows the browser locale. Keep the edited
// calendar date independent of both that locale and the machine's time zone.
function normalizeDateInput(value, order) {
  const text = value.trim();
  const ymd = text.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  const mdy = order === "mdy" && text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!ymd && !mdy) return "";
  const [year, month, day] = ymd ? ymd.slice(1) : [mdy[3], mdy[1], mdy[2]];
  const iso = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  // Round-trip through the same UTC arithmetic as deadline submission so
  // impossible dates such as February 30 cannot roll into another month.
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  return date.toISOString().slice(0, 10) === iso ? iso : "";
}

function createDatePicker() {
  const field = document.getElementById("date-field");
  const input = document.getElementById("date");
  const toggle = document.getElementById("date-toggle");
  const panel = document.getElementById("date-picker");
  const heading = document.getElementById("date-month");
  const weekdays = document.getElementById("date-weekdays");
  const days = document.getElementById("date-days");
  let order = "ymd";
  let cursor;

  const value = () => normalizeDateInput(input.value, order);
  const isoDay = (date) => date.toISOString().slice(0, 10);
  // Date.UTC interprets years 0–99 as 1900–1999. The form accepts four digits.
  const inRange = (date) => date.getUTCFullYear() >= 100 && date.getUTCFullYear() <= 9999;
  function today() {
    const { year, month, day } = getTimeZoneDateTimeParts(new Date(), currentTimeZone);
    return `${year}-${month}-${day}`;
  }

  function validate() {
    input.setCustomValidity(value() ? "" : t("date_error")(input.placeholder));
  }

  function setValue(date) {
    const iso = normalizeDateInput(date, order);
    const [year, month, day] = iso.split("-");
    input.value = iso && (order === "mdy" ? [month, day, year] : [year, month, day]).join("/");
    validate();
  }

  function sync() {
    // Read with the previous order before reformatting a date already entered.
    const selected = value();
    order = currentDateOrder;
    input.setAttribute("lang", getLocale());
    input.placeholder = t(order === "mdy" ? "date_hint_mdy" : "date_hint_ymd");
    if (selected) setValue(selected);
    else validate();
    if (!panel.hidden) renderMonth();
  }

  function close() {
    panel.hidden = true;
    input.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-expanded", "false");
  }

  function choose(iso) {
    setValue(iso);
    close();
    input.dispatchEvent(new Event("change", { bubbles: true }));
    input.focus();
  }

  function renderMonth(focusDay = false) {
    const selected = value();
    const current = today();
    const month = cursor.getUTCMonth();
    const label = getDateTimeFormatter(getLocale(), {
      timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric",
    });
    const title = getDateTimeFormatter(getLocale(), {
      timeZone: "UTC", month: "long", year: "numeric",
    }).format(cursor);
    if (heading.textContent !== title) heading.textContent = title;
    if (weekdays.lang !== getLocale()) {
      weekdays.lang = getLocale();
      weekdays.replaceChildren(...t("weekdays").map((name) => {
        const cell = document.createElement("span");
        cell.textContent = name;
        return cell;
      }));
    }

    // UTC is used only for calendar arithmetic. The deadline's time zone is
    // applied once, together with the time field, when the form is submitted.
    const day = new Date(cursor);
    day.setUTCDate(1);
    day.setUTCDate(1 - day.getUTCDay());
    days.replaceChildren();
    for (let index = 0; index < 42; index++, day.setUTCDate(day.getUTCDate() + 1)) {
      const iso = isoDay(day);
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.date = iso;
      button.textContent = day.getUTCDate();
      button.tabIndex = day.getTime() === cursor.getTime() ? 0 : -1;
      button.setAttribute("aria-label", label.format(day));
      button.setAttribute("aria-pressed", String(iso === selected));
      if (iso === current) button.setAttribute("aria-current", "date");
      if (day.getUTCMonth() !== month) button.className = "outside-month";
      button.disabled = !inRange(day);
      days.appendChild(button);
      if (focusDay && button.tabIndex === 0) button.focus({ preventScroll: true });
    }
  }

  function open(focusDay) {
    cursor = new Date(value() || today());
    panel.hidden = false;
    input.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-expanded", "true");
    renderMonth(focusDay);
  }

  function moveMonth(step, focusDay = false) {
    const next = new Date(cursor);
    next.setUTCMonth(cursor.getUTCMonth() + step + 1, 0);
    if (!inRange(next)) return;
    next.setUTCDate(Math.min(cursor.getUTCDate(), next.getUTCDate()));
    cursor = next;
    renderMonth(focusDay);
  }

  input.addEventListener("invalid", validate);
  input.addEventListener("input", () => {
    validate();
    close();
  });
  input.addEventListener("change", () => {
    const selected = value();
    if (selected) setValue(selected);
  });
  input.addEventListener("click", () => open(false));
  input.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    open(true);
  });
  toggle.addEventListener("click", () => panel.hidden ? open(true) : close());
  document.getElementById("date-prev").addEventListener("click", () => moveMonth(-1));
  document.getElementById("date-next").addEventListener("click", () => moveMonth(1));
  document.getElementById("date-clear").addEventListener("click", () => choose(""));
  document.getElementById("date-today").addEventListener("click", () => choose(today()));
  days.addEventListener("click", (event) => {
    if (event.target.dataset.date) choose(event.target.dataset.date);
  });
  days.addEventListener("keydown", (event) => {
    const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7,
      Home: -cursor.getUTCDay(), End: 6 - cursor.getUTCDay() };
    if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      moveMonth((event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1), true);
    } else if (Object.hasOwn(offsets, event.key)) {
      event.preventDefault();
      const next = new Date(cursor);
      next.setUTCDate(next.getUTCDate() + offsets[event.key]);
      if (!inRange(next)) return;
      cursor = next;
      renderMonth(true);
    }
  });
  field.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      event.preventDefault();
      close();
      input.focus();
    }
  });
  const closeOutside = (event) => {
    if (!panel.hidden && !field.contains(event.target)) close();
  };
  document.addEventListener("pointerdown", closeOutside);
  document.addEventListener("focusin", closeOutside);
  window.addEventListener("blur", close);
  return { sync, close, value, setValue };
}
