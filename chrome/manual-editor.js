// Only these bundled glyphs can be displayed for a manually created card.
const manualIcons = new Map([
  ["manual", { zh: "书签", en: "Bookmark" }],
  ["paper", { zh: "论文", en: "Paper" }],
  ["book", { zh: "阅读", en: "Book" }],
  ["study", { zh: "学业", en: "Study" }],
  ["work", { zh: "工作", en: "Work" }],
  ["code", { zh: "代码", en: "Code" }],
  ["meeting", { zh: "会议", en: "Meeting" }],
  ["flag", { zh: "目标", en: "Goal" }],
]);

function createManualEditor() {
  const stages = document.getElementById("manual-stages");
  const first = {
    root: document.getElementById("first-stage"),
    name: document.getElementById("manual-stage-name"),
    date: document.getElementById("date"),
    time: timeInput,
  };
  const rows = [first];
  const originalName = document.getElementById("original-stage-name");
  const add = document.getElementById("add-stage");
  const icons = document.getElementById("icon-options");
  let icon = "manual";
  let nextId = 1;
  let target = null;
  let previousDraft = null;
  let submitting = false;
  let pending;

  function chooseIcon(value) {
    icon = manualIcons.has(value) ? value : "manual";
    for (const button of icons.children) {
      button.setAttribute("aria-pressed", String(button.dataset.icon === icon));
    }
  }
  for (const key of manualIcons.keys()) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.icon = key;
    button.innerHTML = deadlineIconSvg(key);
    button.addEventListener("click", () => {
      chooseIcon(key);
      saveAddFormDraft();
    });
    icons.appendChild(button);
  }
  chooseIcon(icon);

  function syncOriginalDate() {
    if (target && !target.manualGroupId) {
      document.getElementById("original-stage-label").textContent = t("original_stage") + " · " + formatDate(target.datetime);
    }
  }

  function isGrouped() {
    // Keep the last named stage if the other rows were discarded.
    return Boolean(target || rows.length > 1 || first.name.value.trim());
  }

  function sync() {
    const multi = isGrouped();
    const converting = target && !target.manualGroupId;
    document.getElementById("add-heading").textContent = t(target ? "append_stage" : "add_section");
    titleInput.readOnly = Boolean(target);
    document.getElementById("link-field").hidden = Boolean(target);
    document.getElementById("icon-field").hidden = Boolean(target?.manualGroupId);
    document.getElementById("original-stage").hidden = !converting;
    syncOriginalDate();
    stages.classList.toggle("is-multi", multi);
    add.disabled = rows.length >= (converting ? 499 : 500);
    for (const button of icons.children) {
      const label = manualIcons.get(button.dataset.icon)[currentLang];
      button.setAttribute("title", label);
      button.setAttribute("aria-label", label);
    }
    rows.forEach((row, index) => {
      const label = t("stage_number")(index + 1);
      row.name.placeholder = t("stage_placeholder");
      row.name.setAttribute("aria-label", label);
      row.time.setAttribute("lang", getLocale());
      row.date.setAttribute("aria-label", (multi ? label + " " : "") + t("date_label"));
      row.time.setAttribute("aria-label", (multi ? label + " " : "") + t("time_label"));
      const caption = row.root.querySelector(".stage-caption");
      if (caption) {
        caption.querySelector(".stage-number").textContent = index + 1;
        caption.querySelector("button").hidden = rows.length === 1;
      }
    });
  }

  function readRow(row) {
    return { name: row.name.value, date: datePicker.value(row.date), time: row.time.value || "23:59" };
  }

  function fillRow(row, data) {
    row.name.value = data.name || "";
    datePicker.setValue(typeof data.date === "string" ? data.date : "", row.date);
    row.time.value = data.time || "23:59";
  }

  function addRow(data = {}) {
    datePicker.close();
    const root = first.root.cloneNode(true);
    root.querySelector("#date-picker")?.remove();
    root.removeAttribute("id");
    const name = root.querySelector(".manual-stage-name");
    const date = root.querySelector(".stage-date-input");
    const time = root.querySelector(".stage-time-input");
    const field = root.querySelector(".date-field");
    const toggle = root.querySelector(".date-toggle");
    for (const el of [name, time, field, toggle]) el.removeAttribute("id");
    date.id = "date-" + nextId++;
    field.querySelector("label").htmlFor = date.id;
    stages.appendChild(root);
    const row = { root, name, date, time, dispose: datePicker.register(field, date, toggle) };
    rows.push(row);
    fillRow(row, data);
    return row;
  }

  function discardRow(index) {
    // The primary inputs retain their IDs and own the shared date dialog.
    if (index === 0) {
      fillRow(first, readRow(rows[1]));
      index = 1;
    }
    const [row] = rows.splice(index, 1);
    row.dispose();
    row.root.remove();
  }

  stages.addEventListener("click", (event) => {
    if (!event.target.closest(".remove-draft-stage") || rows.length < 2) return;
    const index = rows.findIndex((row) => row.root.contains(event.target));
    discardRow(index);
    sync();
    saveAddFormDraft();
    const row = rows[Math.min(rows.length - 1, index)];
    (isGrouped() ? row.name : row.date).focus();
  });
  add.addEventListener("click", () => {
    const row = addRow();
    sync();
    saveAddFormDraft();
    (rows.length === 2 && !target && !first.name.value ? first : row).name.focus();
    row.root.scrollIntoView({ block: "nearest" });
  });

  // Preserve a separate unfinished new card while appending to a saved one.
  function draft() {
    const { name, date, time } = readRow(first);
    return {
      title: titleInput.value, date, time, url: cardLinkInput.value, icon,
      stageName: name, extraStages: rows.slice(1).map(readRow),
      ...(target ? { target, originalName: originalName.value, previousDraft } : {}),
    };
  }

  function restore(data = {}) {
    if (!data || typeof data !== "object") data = {};
    datePicker.close();
    while (rows.length > 1) discardRow(rows.length - 1);
    target = data.target?.source === "manual" ? data.target : null;
    previousDraft = target ? data.previousDraft : null;
    titleInput.value = target?.title || data.title || "";
    cardLinkInput.value = data.url || "";
    chooseIcon(data.icon || target?.manualIcon);
    originalName.value = data.originalName || "";
    fillRow(first, { ...data, name: data.stageName });
    if (Array.isArray(data.extraStages)) data.extraStages.filter(Boolean).forEach(addRow);
    pending = null;
    sync();
  }

  function startAppend({ originalIndex, ...item }) {
    restore({ target: item, previousDraft: draft() });
    setAddFormExpanded(true);
    saveActivePanelPreference();
    saveAddFormDraft();
    addPanel.scrollTop = 0;
    (item.manualGroupId ? first.name : originalName).focus();
  }

  function leaveAppend() {
    if (!target) return;
    restore(previousDraft);
    saveAddFormDraft();
  }

  function mutation() {
    const title = target?.title || titleInput.value.trim();
    if (!title) {
      titleInput.focus();
      return null;
    }
    const url = target ? target.url : normalizeConferenceUrl(cardLinkInput.value);
    const base = { title, source: "manual", ...(url ? { url } : {}), ...(icon !== "manual" ? { manualIcon: icon } : {}) };
    const zone = sanitizeTimeZone(currentTimeZone);
    const entries = rows.map(readRow);
    const dates = entries.map(({ date, time }) => buildIsoFromTimeZoneInput(date, time, zone));
    if (dates.some((date) => !date)) return null;
    if (!isGrouped()) {
      return { action: "add", data: { item: { ...base, datetime: dates[0] } } };
    }
    const manualGroupId = target?.manualGroupId || crypto.randomUUID();
    const data = { items: [] };
    function stage(item, name) {
      return { ...item, manualGroupId, manualStageId: crypto.randomUUID(), manualStageName: name };
    }
    if (target?.manualGroupId) data.appendManualGroupId = manualGroupId;
    else if (target) {
      data.replaceManual = target;
      const original = { ...target, ...base };
      if (icon === "manual") delete original.manualIcon;
      data.items.push(stage(original, originalName.value.trim() || t("original_stage")));
    }
    const existing = savedDeadlines.filter((item) => item.manualGroupId === manualGroupId);
    const usedNames = new Set([...existing, ...data.items].map((item) => item.manualStageName));
    for (const entry of entries) usedNames.add(entry.name.trim());
    entries.forEach(({ name }, index) => {
      let label = name.trim();
      if (!label) {
        let number = existing.length + data.items.length + 1;
        do { label = t("stage_number")(number++); } while (usedNames.has(label));
        usedNames.add(label);
      }
      data.items.push(stage({ ...base, datetime: dates[index] }, label));
    });
    return { action: "addMany", data, groupId: manualGroupId };
  }

  async function submit(event) {
    event.preventDefault();
    if (submitting) return;
    // Retry a lost response with the same group and stage identifiers.
    const key = JSON.stringify([draft(), currentTimeZone]);
    if (pending?.key !== key) pending = { key, request: mutation() };
    if (!pending.request) return;
    const { action, data, groupId } = pending.request;
    submitting = true;
    form.inert = true;
    try {
      if (!await sendDeadlineMutation(action, data)) return;
      if (target) leaveAppend();
      else {
        restore();
        clearAddFormDraft();
      }
      setAddFormExpanded(false);
      saveActivePanelPreference();
      if (groupId) {
        const saved = Array.from(listEl.children).find((li) => li.dataset.manualGroupId === groupId);
        if (saved) {
          expandedGroups.add(deadlineGroupKey(data.items[0]));
          saved.querySelector("details").open = true;
          saved.scrollIntoView({ block: "nearest" });
        }
      }
    } finally {
      form.inert = false;
      submitting = false;
    }
  }

  return { sync, syncOriginalDate, draft, restore, startAppend, leaveAppend, submit };
}
