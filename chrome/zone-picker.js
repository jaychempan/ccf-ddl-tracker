// The footer and Settings use the same zone catalog and saved preference.
(() => {
  const panel = document.getElementById("zone-picker");
  const search = document.getElementById("zone-search");
  const list = document.getElementById("zone-options");
  const empty = document.getElementById("zone-empty");
  let zones;
  let active;

  function normalize(value) {
    return value.toLowerCase().replace(/[\s_/]+/g, "");
  }

  function highlight(option) {
    active?.classList.remove("active");
    active = option;
    if (!option) {
      search.removeAttribute("aria-activedescendant");
      return;
    }
    active.classList.add("active");
    search.setAttribute("aria-activedescendant", active.id);
    active.scrollIntoView({ block: "nearest" });
  }

  function filter() {
    const query = normalize(search.value);
    const fragment = document.createDocumentFragment();
    let group;
    let selected;
    for (const zone of zones) {
      if (!zone.keywords.includes(query)) continue;
      if (!query && group !== zone.group) {
        group = zone.group;
        const heading = document.createElement("div");
        heading.className = "zone-group";
        heading.setAttribute("role", "presentation");
        heading.textContent = getTimeZoneGroupLabel(group);
        fragment.append(heading);
      }
      if (zone.value === currentTimeZone) selected = zone.row;
      fragment.append(zone.row);
    }
    list.replaceChildren(fragment);
    list.scrollTop = 0;
    const first = list.querySelector('[role="option"]');
    empty.hidden = Boolean(first);
    highlight(query ? first : selected || first);
  }

  function open() {
    // Only resolve offsets when opening, so startup stays cheap and DST is current.
    zones = getRenderableTimeZoneOptions(currentTimeZone).map(({ value, group, zh, en }, index) => {
      const name = getTimeZoneDisplayName(value);
      const offset = getTimeZoneOffsetLabel(value);
      const row = document.createElement("div");
      row.id = `zone-option-${index}`;
      row.dataset.zone = value;
      row.setAttribute("role", "option");
      row.setAttribute("aria-selected", String(value === currentTimeZone));
      const label = document.createElement("span");
      label.textContent = name;
      const utc = document.createElement("span");
      utc.className = "zone-offset";
      utc.textContent = offset;
      row.append(label, utc);
      // Cards show UTC+8 while the picker displays UTC+08:00. Both should match.
      const shortOffset = offset.replace(/^UTC([+-])0(?=\d)/, "UTC$1");
      const keywords = [value, zh, en, name, offset, shortOffset].map(normalize).join(" ");
      return { value, group, keywords, row };
    });
    search.value = "";
    panel.hidden = false;
    zoneShortcut.setAttribute("aria-expanded", "true");
    filter();
    search.focus({ preventScroll: true });
  }

  function close(restoreFocus = false) {
    panel.hidden = true;
    zoneShortcut.setAttribute("aria-expanded", "false");
    if (restoreFocus) zoneShortcut.focus({ preventScroll: true });
  }

  function select(option) {
    if (!option) return;
    const value = option.dataset.zone;
    if (value !== currentTimeZone) setTimeZone(value);
    close(true);
  }

  zoneShortcut.addEventListener("click", () => panel.hidden ? open() : close(true));
  search.addEventListener("input", filter);
  search.addEventListener("keydown", (event) => {
    if (event.isComposing) {
      event.stopPropagation();
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Enter") {
      event.preventDefault();
      select(active);
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const options = Array.from(list.querySelectorAll('[role="option"]'));
      const step = event.key === "ArrowUp" ? -1 : 1;
      highlight(options[options.indexOf(active) + step] || active);
    }
  });
  list.addEventListener("mousedown", (event) => event.preventDefault());
  list.addEventListener("click", (event) => select(event.target.closest("[data-zone]")));

  function dismiss(event) {
    if (!panel.hidden && !panel.contains(event.target) && !zoneShortcut.contains(event.target)) close();
  }
  document.addEventListener("pointerdown", dismiss);
  document.addEventListener("focusin", dismiss);
  window.addEventListener("blur", () => close());
})();
