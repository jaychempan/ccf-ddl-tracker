"use strict";

const rawUrl = "https://raw.githubusercontent.com/jaychempan/ccf-ddl-tracker/main/chrome/news.json";
const editUrl = "https://github.com/jaychempan/ccf-ddl-tracker/edit/main/chrome/news.json";
const fields = ["zh", "en", "url", "starts", "expires"];
const $ = id => document.getElementById(id);
const beijing = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit",
});
let today = beijing.format(new Date());
let entries = null; // Loading errors must never turn into an empty replacement file.
let source = "";
let baseline = "";
let loading = false;
let requestId = 0;
let editing = -1;
let language = "zh";
let position = 0;

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validUrl(value) {
  if (value.length > 2048 || !/^https:\/\/[^/\\?#\s]/i.test(value) || /[\s\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password && !value.split("/")[2].includes("@");
  } catch {
    return false;
  }
}

function issue(item) {
  if (!item || typeof item !== "object" || Array.isArray(item)) return ["", "每条新闻应为一个对象。"];
  if (Object.keys(item).some(key => !fields.includes(key) || typeof item[key] !== "string")) {
    return ["", "有不支持的字段或字段值不是字符串。"];
  }
  if (!item.zh?.trim() || item.zh.length > 80) return ["zh", "请填写 1 到 80 个字符的中文标题。"];
  if (item.en && item.en.length > 160) return ["en", "英文标题不能超过 160 个字符。"];
  if (item.url !== undefined && !validUrl(item.url)) {
    return ["url", "请填写不超过 2048 个字符的 HTTPS 链接，且不能包含用户名或密码。"];
  }
  for (const key of ["starts", "expires"]) {
    if (item[key] !== undefined && !validDate(item[key])) return [key, "日期应为有效的 YYYY-MM-DD。"];
  }
  if (item.starts && item.expires && item.starts > item.expires) return ["expires", "结束日期不能早于开始日期。"];
}

function readFile(text) {
  const items = JSON.parse(text.replace(/^\uFEFF/, ""));
  if (!Array.isArray(items) || items.length > 30) throw new Error("news.json 应为最多 30 条新闻的数组。");
  items.forEach((item, index) => {
    const error = issue(item);
    if (error) throw new Error("第 " + (index + 1) + " 条新闻有误。" + error[1]);
  });
  return items;
}

function draft() {
  const item = {};
  for (const key of fields) {
    const value = $(key).value.trim();
    if (value) item[key] = value;
  }
  return item;
}

function edited() {
  return fields.some(key => $(key).validity.badInput || $(key).value !== (entries?.[editing]?.[key] || ""));
}

function changed() {
  return entries !== null && JSON.stringify(entries) !== baseline;
}

function newsState(item) {
  if (item.starts && item.starts > today) return "未开始";
  if (item.expires && item.expires < today) return "已结束";
  return "展示中";
}

function preview() {
  const active = (entries || []).filter(item => newsState(item) === "展示中");
  const composing = edited() || editing >= 0;
  if (position >= active.length) position = 0;
  const item = composing ? draft() : active[position];
  $("preview-mode").textContent = composing ? "编辑预览" : "今日预览";
  $("steps").hidden = composing || active.length < 2;
  $("position").textContent = (position + 1) + " / " + active.length;
  const headline = $("headline");
  headline.textContent = "";
  if (!item) {
    headline.textContent = entries ? "今天暂无可展示的新闻。" : "载入文件后可预览。";
    return;
  }
  const text = item[language] || item.zh || "填写中文标题后可预览。";
  if (item.url && validUrl(item.url)) {
    const link = document.createElement("a");
    link.href = item.url;
    link.rel = "noopener noreferrer";
    link.target = "_blank";
    link.textContent = text;
    headline.append(link);
  } else {
    headline.textContent = text;
  }
}

function renderList() {
  $("list").replaceChildren();
  $("count").textContent = entries ? entries.length + " / 30" : "";
  $("empty").hidden = Boolean(entries?.length);
  $("empty").textContent = entries ? "列表为空，添加第一条新闻即可开始预览。" : "请先载入线上或本地的 chrome/news.json。";
  (entries || []).forEach((item, index) => {
    const row = document.createElement("li");
    const content = document.createElement("div");
    content.className = "content";
    content.textContent = item.zh;
    const meta = document.createElement("p");
    meta.className = "meta";
    const state = document.createElement("span");
    state.textContent = newsState(item);
    if (state.textContent === "展示中") state.className = "active";
    const period = item.starts && item.expires ? item.starts + " 至 " + item.expires
      : item.starts ? item.starts + " 起" : item.expires ? "截至 " + item.expires : "长期";
    meta.append(state, " · " + period);
    content.append(meta);
    const edit = document.createElement("button");
    edit.className = "link";
    edit.textContent = "编辑";
    edit.onclick = () => {
      if (editing === index) return $("zh").focus();
      if (edited() && !confirm("放弃表单里尚未保存的内容？")) return;
      resetEditor(index);
      $("zh").focus();
      $("editor").scrollIntoView({ block: "nearest" });
    };
    const remove = document.createElement("button");
    remove.className = "link remove";
    remove.textContent = "删除";
    remove.onclick = () => {
      const loss = editing === index && edited() ? "表单里对这条新闻的修改也会丢失。" : "";
      const last = entries.length === 1 ? "提交空列表后，插件将不再显示新闻。" : "";
      if (!confirm("删除「" + item.zh + "」？" + loss + last)) return;
      entries.splice(index, 1);
      if (editing === index) resetEditor();
      else if (editing > index) editing--;
      position = 0;
      renderList();
      sync();
    };
    row.append(content, edit, remove);
    $("list").append(row);
  });
}

function resetEditor(index = -1) {
  editing = index;
  for (const key of fields) $(key).value = entries?.[index]?.[key] || "";
  sync();
}

function sync() {
  const dirty = edited();
  const canExport = entries !== null && !dirty && (entries.length > 0 || changed());
  $("source").textContent = loading ? "正在载入文件…" : source + (changed() || dirty ? " · 含本地修改" : "");
  $("reload").disabled = loading;
  $("inputs").disabled = entries === null;
  $("mode").textContent = editing < 0 ? "新增新闻" : "编辑新闻";
  $("cancel").hidden = editing < 0 && !dirty;
  $("cancel").textContent = editing < 0 ? "清空表单" : "取消编辑";
  const full = editing < 0 && entries?.length === 30;
  $("save").disabled = full;
  $("save").textContent = full ? "已达 30 条上限" : editing < 0 ? "添加到列表顶部" : "保存到列表";
  $("zh-count").textContent = $("zh").value.trim().length + " / 80";
  $("en-count").textContent = $("en").value.trim().length + " / 160";
  $("invalid").hidden = true;
  for (const key of fields) $(key).removeAttribute("aria-invalid");
  $("copy").disabled = $("download").disabled = !canExport;
  $("github").setAttribute("aria-disabled", String(!canExport));
  if (canExport) $("github").href = editUrl;
  else $("github").removeAttribute("href");
  $("manual-copy").hidden = true;
  $("feedback").textContent = dirty ? "请先将表单内容保存到列表。" : "";
  preview();
}

async function load(file) {
  const id = ++requestId;
  loading = true;
  $("warning").hidden = true;
  sync();
  try {
    let text;
    if (file) text = await file.text();
    else {
      const response = await fetch(rawUrl, {
        credentials: "omit", cache: "no-store", redirect: "error", referrerPolicy: "no-referrer",
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw new Error("线上文件暂不可用。");
      text = await response.text();
    }
    if (id !== requestId) return;
    const incoming = readFile(text);
    // A user can keep editing while the network is pending. Check at commit time.
    if ((changed() || edited()) && !confirm("用载入的文件替换当前列表和表单？未导出的修改将会丢失。")) return;
    entries = incoming;
    source = file ? "已载入本地文件" : "已载入 GitHub 线上文件";
    baseline = JSON.stringify(entries);
    position = 0;
    resetEditor();
    renderList();
    $("list").scrollTop = 0;
  } catch (error) {
    if (id !== requestId) return;
    const reason = error instanceof SyntaxError ? "无法解析 JSON。" : error.constructor === Error ? error.message : "文件载入失败。";
    $("warning").textContent = reason + (entries ? "已保留原列表和表单。" : "请重试或载入本地的完整 chrome/news.json。");
    $("warning").hidden = false;
  } finally {
    if (id === requestId) {
      loading = false;
      sync();
    }
  }
}

$("editor").oninput = sync;
$("editor").onsubmit = event => {
  event.preventDefault();
  if (!entries || $("save").disabled) return;
  const item = draft();
  const error = ["starts", "expires"].find(key => $(key).validity.badInput);
  const problem = error ? [error, "请填写完整日期。"] : issue(item);
  if (problem) {
    $(problem[0]).setAttribute("aria-invalid", "true");
    $(problem[0]).focus();
    $("invalid").textContent = problem[1];
    $("invalid").hidden = false;
    return;
  }
  const index = editing;
  if (index < 0) entries.unshift(item);
  else entries[index] = item;
  position = 0;
  resetEditor();
  renderList();
  if (index < 0) $("list").scrollTop = 0;
  $("feedback").textContent = "已更新本地列表，提交到 GitHub 后生效。";
};
$("cancel").onclick = () => {
  if (!edited() || confirm("放弃表单里尚未保存的内容？")) resetEditor();
};
$("reload").onclick = () => load();
$("choose").onclick = () => $("local").click();
$("local").onchange = () => {
  const [file] = $("local").files;
  if (file) load(file);
  $("local").value = "";
};
for (const button of document.querySelectorAll("[data-lang]")) {
  button.onclick = () => {
    language = button.dataset.lang;
    for (const option of button.parentElement.children) option.setAttribute("aria-pressed", String(option === button));
    preview();
  };
}
for (const [key, delta] of [["next", 1], ["previous", -1]]) {
  $(key).onclick = () => {
    const count = entries.filter(item => newsState(item) === "展示中").length;
    position = (position + delta + count) % count;
    preview();
  };
}

function json() {
  return JSON.stringify(entries, null, 2) + "\n";
}

$("copy").onclick = async () => {
  const text = json();
  try {
    await navigator.clipboard.writeText(text);
    $("feedback").textContent = "已复制完整 JSON。请核对线上版本，再粘贴并提交。";
  } catch {
    $("manual-copy").value = text;
    $("manual-copy").hidden = false;
    $("manual-copy").select();
    $("feedback").textContent = "浏览器未允许自动复制。请手动复制下方已选中的内容。";
  }
};
$("download").onclick = () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([json()], { type: "application/json" }));
  link.download = "news.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  $("feedback").textContent = "请用下载的文件替换仓库中的 chrome/news.json，提交后生效。";
};
window.addEventListener("beforeunload", event => {
  if (edited() || changed()) {
    event.preventDefault();
    event.returnValue = true;
  }
});
setInterval(() => {
  const day = beijing.format(new Date());
  if (day === today) return;
  today = day;
  renderList();
  preview();
}, 60000);
load();
