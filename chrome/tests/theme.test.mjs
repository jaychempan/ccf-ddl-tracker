// Run with: node chrome/tests/theme.test.mjs
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../theme.js", import.meta.url), "utf8");
const palettes = await readFile(new URL("../palettes.js", import.meta.url), "utf8");
const html = await readFile(new URL("../popup.html", import.meta.url), "utf8");
assert.match(html, /<script\s+src="theme\.js"\s+defer><\/script>/);

function createThemeHarness() {
  const style = () => ({ setProperty(key, value) { this[key] = value; } });
  const inputs = [...html.matchAll(/type="radio" name="(theme|accent)" value="([^"]+)"/g)]
    .map(([, name, value]) => ({ name, value, checked: false, style: style() }));
  const listeners = new Map();
  const reads = [];
  const writes = [];
  let storageListener;
  let lastError;
  let synchronousStorageAccesses = 0;
  const document = {
    documentElement: { dataset: {}, style: style() },
    querySelectorAll: selector => inputs.filter(input => selector === `input[name="${input.name}"]`),
    addEventListener: (name, callback) => listeners.set(name, callback),
  };
  const sandbox = {
    document,
    chrome: {
      runtime: { get lastError() { return lastError; } },
      storage: {
        local: {
          get: (defaults, callback) => reads.push({ defaults, callback }),
          set: (values) => writes.push(values),
        },
        onChanged: { addListener: (callback) => { storageListener = callback; } },
      },
    },
    get localStorage() {
      synchronousStorageAccesses += 1;
      throw new Error("Synchronous storage is unavailable during popup startup");
    },
  };
  vm.runInNewContext(palettes, sandbox, { filename: "palettes.js" });
  vm.runInNewContext(source, sandbox, { filename: "theme.js" });
  return {
    document, inputs, reads, writes,
    synchronousStorageAccesses: () => synchronousStorageAccesses,
    respond: (theme, error, accent) => {
      lastError = error;
      reads[0].callback({ theme, accent });
      lastError = undefined;
    },
    choose: (value) => {
      const target = inputs.find((input) => input.value === value);
      target.checked = true;
      listeners.get("change")({ target });
    },
    changeStorage: (theme) => storageListener({ theme: { newValue: theme } }, "local"),
    changeAccent: (accent) => storageListener({ accent: { newValue: accent } }, "local"),
  };
}

const pending = createThemeHarness();
assert.equal(pending.synchronousStorageAccesses(), 0);
assert.equal(pending.document.documentElement.dataset.theme, "system");
assert.equal(pending.inputs[0].checked, true);
assert.equal(pending.writes.length, 0);
pending.respond("dark");
assert.equal(pending.document.documentElement.dataset.theme, "dark");
assert.equal(pending.inputs[2].checked, true);
assert.equal(pending.synchronousStorageAccesses(), 0);

const changed = createThemeHarness();
changed.choose("light");
changed.respond("dark", undefined, "teal");
assert.equal(changed.document.documentElement.dataset.theme, "light");
assert.equal(changed.document.documentElement.dataset.accent, "teal");
assert.equal(changed.writes[0].theme, "light");
changed.changeStorage("dark");
assert.equal(changed.document.documentElement.dataset.theme, "dark");

for (const [theme, error] of [["invalid", undefined], ["dark", { message: "Storage unavailable" }]]) {
  const h = createThemeHarness();
  h.respond(theme, error);
  assert.equal(h.document.documentElement.dataset.theme, "system");
  assert.equal(h.writes.length, 0);
}

const color = createThemeHarness();
const root = color.document.documentElement;
assert.equal(root.dataset.accent, "blue");
assert.equal(color.reads.length, 1);
color.choose("violet");
color.respond("dark", undefined, "ocean");
assert.equal(root.dataset.theme, "dark");
assert.equal(root.dataset.accent, "violet");
assert.equal(color.writes[0].accent, "violet");
assert.equal(color.writes[0].theme, undefined);
assert.equal(root.style["--accent"], color.inputs.find(input => input.value === "violet").style["--swatch"]);
color.changeAccent("berry");
assert.equal(root.dataset.accent, "berry");
assert.deepEqual(color.inputs.filter(input => input.checked).map(input => input.value), ["dark", "berry"]);
for (const invalid of [undefined, null, "constructor", "not-a-color", "#000"]) {
  color.changeAccent(invalid);
  assert.equal(root.dataset.accent, "blue");
  assert.equal(root.dataset.theme, "dark");
}
assert.equal(color.writes.length, 1, "External changes are not written back");
console.log("Appearance and accent: async startup, independent preference changes, invalid values and read failures passed");
