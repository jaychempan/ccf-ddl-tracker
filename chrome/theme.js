(() => {
  const palettes = globalThis.CcfddlPalettes;
  const root = document.documentElement;
  const defaults = { theme: "system", accent: "blue" };
  const choices = {
    theme: new Set(["system", "light", "dark"]),
    accent: new Set(Object.keys(palettes)),
  };
  const changed = new Set();
  const colorPair = ({ light, dark }) => `light-dark(${light}, ${dark})`;

  // This script is deferred. Paint all six previews even before storage responds.
  for (const input of document.querySelectorAll('input[name="accent"]')) {
    input.style.setProperty("--swatch", colorPair(palettes[input.value]));
  }

  function apply(key, value) {
    const selected = choices[key].has(value) ? value : defaults[key];
    root.dataset[key] = selected;
    if (key === "accent") {
      const palette = palettes[selected];
      root.style.setProperty("--accent", colorPair(palette));
      root.style.setProperty("--button", `light-dark(${palette.button}, ${palette.darkButton})`);
    }
    for (const input of document.querySelectorAll(`input[name="${key}"]`)) {
      input.checked = input.value === selected;
    }
  }

  for (const key of Object.keys(defaults)) apply(key, defaults[key]);

  document.addEventListener("change", ({ target }) => {
    const { name, value } = target;
    if (!Object.hasOwn(choices, name) || !target.checked || !choices[name].has(value)) return;
    changed.add(name);
    apply(name, value);
    chrome.storage.local.set({ [name]: value });
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    for (const key of Object.keys(defaults)) {
      if (!changes[key]) continue;
      changed.add(key);
      apply(key, changes[key].newValue);
    }
  });

  // A color change while the read is in flight must not drop the saved appearance.
  chrome.storage.local.get(defaults, (result) => {
    if (chrome.runtime.lastError) return;
    for (const key of Object.keys(defaults)) {
      if (!changed.has(key)) apply(key, result[key]);
    }
  });
})();
