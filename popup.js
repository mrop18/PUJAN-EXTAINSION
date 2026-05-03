(() => {
  "use strict";

  const STORAGE_KEY = "floatingGifSettings";
  const DEFAULT_SETTINGS = {
    enabled: true,
    position: "bottom-right"
  };

  const toggleButton = document.getElementById("toggleButton");
  const positionSelect = document.getElementById("positionSelect");

  function readSettings() {
    return new Promise((resolve) => {
      chrome.storage.sync.get(STORAGE_KEY, (result) => {
        const stored = result[STORAGE_KEY] || {};
        resolve({ ...DEFAULT_SETTINGS, ...stored });
      });
    });
  }

  function saveSettings(nextSettings) {
    return new Promise((resolve) => {
      chrome.storage.sync.set({ [STORAGE_KEY]: nextSettings }, () => {
        resolve();
      });
    });
  }

  function paintToggle(enabled) {
    toggleButton.textContent = enabled ? "Enabled" : "Disabled";
    toggleButton.style.background = enabled ? "#15803d" : "#b91c1c";
  }

  async function init() {
    const settings = await readSettings();

    paintToggle(settings.enabled);
    positionSelect.value = settings.position;

    toggleButton.addEventListener("click", async () => {
      const latest = await readSettings();
      const next = { ...latest, enabled: !latest.enabled };
      await saveSettings(next);
      paintToggle(next.enabled);
    });

    positionSelect.addEventListener("change", async (event) => {
      const latest = await readSettings();
      const next = { ...latest, position: event.target.value };
      await saveSettings(next);
    });
  }

  init();
})();
