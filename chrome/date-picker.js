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
  const primaryField = document.getElementById("date-field");
  const primaryInput = document.getElementById("date");
  const panel = document.getElementById("date-picker");
  const heading = document.getElementById("date-month");
  const weekdays = document.getElementById("date-weekdays");
  const days = document.getElementById("date-days");
  const fields = new Map();
  let active = null;
  let order = "ymd";
  let cursor;

  const value = (input = primaryInput) => normalizeDateInput(input.value, order);
  const isoDay = (date) => date.toISOString().slice(0, 10);
  // Date.UTC interprets years 0–99 as 1900–1999. The form accepts four digits.
  const inRange = (date) => date.getUTCFullYear() >= 100 && date.getUTCFullYear() <= 9999;
  function today() {
    const { year, month, day } = getTimeZoneDateTimeParts(new Date(), currentTimeZone);
    return `${year}-${month}-${day}`;
  }

  function validate(input) {
    input.setCustomValidity(value(input) ? "" : t("date_error")(input.placeholder));
  }

  function setValue(date, input = primaryInput) {
    const iso = normalizeDateInput(date, order);
    const [year, month, day] = iso.split("-");
    input.value = iso && (order === "mdy" ? [month, day, year] : [year, month, day]).join("/");
    validate(input);
  }

  function syncField({ input, toggle }, previousOrder) {
    // Read with the previous order before reformatting a date already entered.
    const selected = normalizeDateInput(input.value, previousOrder);
    input.setAttribute("lang", getLocale());
    input.placeholder = t(order === "mdy" ? "date_hint_mdy" : "date_hint_ymd");
    toggle.setAttribute("aria-label", t("choose_date"));
    toggle.setAttribute("title", t("choose_date"));
    if (selected) setValue(selected, input);
    else validate(input);
  }

  function sync() {
    const previousOrder = order;
    order = currentDateOrder;
    for (const entry of fields.values()) syncField(entry, previousOrder);
    if (active) renderMonth(days.contains(document.activeElement));
  }

  function close() {
    if (!active) return;
    panel.hidden = true;
    active.input.setAttribute("aria-expanded", "false");
    active.toggle.setAttribute("aria-expanded", "false");
    // The first field owns the shared calendar whenever a row is removed.
    if (active.field !== primaryField) primaryField.appendChild(panel);
    active = null;
  }

  function choose(iso) {
    const { input } = active;
    setValue(iso, input);
    close();
    input.dispatchEvent(new Event("change", { bubbles: true }));
    input.focus();
  }

  function renderMonth(focusDay = false) {
    const selected = value(active.input);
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

  function open(entry, focusDay) {
    if (entry !== active) {
      close();
      active = entry;
      if (entry.field !== primaryField) entry.field.appendChild(panel);
    }
    cursor = new Date(value(entry.input) || today());
    panel.hidden = false;
    entry.input.setAttribute("aria-expanded", "true");
    entry.toggle.setAttribute("aria-expanded", "true");
    renderMonth(focusDay);
    // The compact form scrolls independently of the popup header and footer.
    panel.scrollIntoView({ block: "nearest" });
  }

  function moveMonth(step, focusDay = false) {
    const next = new Date(cursor);
    next.setUTCMonth(cursor.getUTCMonth() + step + 1, 0);
    if (!inRange(next)) return;
    next.setUTCDate(Math.min(cursor.getUTCDate(), next.getUTCDate()));
    cursor = next;
    renderMonth(focusDay);
  }

  function register(field, input, toggle) {
    if (fields.has(input)) return fields.get(input).dispose;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const entry = { field, input, toggle, dispose };
    fields.set(input, entry);
    // The initial field is wired before the popup's locale is initialized.
    if (input !== primaryInput) syncField(entry, order);
    input.addEventListener("invalid", () => validate(input), options);
    input.addEventListener("input", () => {
      validate(input);
      if (active === entry) close();
    }, options);
    input.addEventListener("change", () => {
      const selected = value(input);
      if (selected) setValue(selected, input);
      else validate(input);
    }, options);
    input.addEventListener("click", () => open(entry, false), options);
    input.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown") return;
      event.preventDefault();
      open(entry, true);
    }, options);
    toggle.addEventListener("click", () => active === entry ? close() : open(entry, true), options);
    field.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || active !== entry) return;
      event.preventDefault();
      close();
      input.focus();
    }, options);
    function dispose() {
      if (fields.get(input) !== entry) return;
      if (active === entry) close();
      controller.abort();
      fields.delete(input);
    }
    return dispose;
  }

  register(primaryField, primaryInput, document.getElementById("date-toggle"));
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
  const closeOutside = (event) => {
    if (active && !active.field.contains(event.target)) close();
  };
  document.addEventListener("pointerdown", closeOutside);
  document.addEventListener("focusin", closeOutside);
  window.addEventListener("blur", close);
  return { register, sync, close, value, setValue };
}
