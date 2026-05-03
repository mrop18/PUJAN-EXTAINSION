(() => {
  "use strict";

  const STORAGE_KEY = "floatingGifSettings";
  const OVERLAY_ID = "floating-gif-overlay-root";

  const DEFAULT_SETTINGS = {
    enabled: true,
    position: "bottom-right"
  };

  const VALID_POSITIONS = new Set([
    "bottom-right",
    "bottom-left",
    "top-right",
    "top-left",
    "top-center"
  ]);

  const GIF_SOURCES = [
    chrome.runtime.getURL("gif/lord ganesha.gif"),
    chrome.runtime.getURL("gif/floating.gif")
  ];

  // Set to "hide" to hide the GIF on click, or "open-link" to open a URL.
  const CLICK_ACTION = "open-link";
  const CLICK_LINK_URL = "https://example.com";

  function getSettings() {
    return new Promise((resolve) => {
      chrome.storage.sync.get(STORAGE_KEY, (result) => {
        const stored = result[STORAGE_KEY] || {};
        resolve({ ...DEFAULT_SETTINGS, ...stored });
      });
    });
  }

  function getOverlayRoot() {
    return document.getElementById(OVERLAY_ID);
  }

  function removeOverlay() {
    const existing = getOverlayRoot();
    if (existing) {
      existing.remove();
    }
  }

  function applyPositionClass(root, position) {
    const safePosition = VALID_POSITIONS.has(position)
      ? position
      : DEFAULT_SETTINGS.position;

    root.classList.remove(
      "floating-gif--bottom-right",
      "floating-gif--bottom-left",
      "floating-gif--top-right",
      "floating-gif--top-left",
      "floating-gif--top-center"
    );
    root.classList.add(`floating-gif--${safePosition}`);
  }

  function createOverlay(position) {
    if (getOverlayRoot()) {
      return;
    }

    const root = document.createElement("div");
    root.id = OVERLAY_ID;
    root.className = "floating-gif-overlay";
    applyPositionClass(root, position);

    const button = document.createElement("button");
    button.className = "floating-gif-button";
    button.type = "button";
    button.setAttribute("aria-label", "Floating GIF overlay");

    const image = document.createElement("img");
    image.className = "floating-gif-image";
    image.src = GIF_SOURCES[0];
    image.alt = "Floating GIF";
    image.loading = "lazy";
    image.decoding = "async";
    image.referrerPolicy = "no-referrer";

    let fallbackIndex = 1;
    image.addEventListener("error", () => {
      if (fallbackIndex >= GIF_SOURCES.length) {
        return;
      }

      image.src = GIF_SOURCES[fallbackIndex];
      fallbackIndex += 1;
    });

    button.appendChild(image);

    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      if (CLICK_ACTION === "hide") {
        removeOverlay();
        return;
      }

      if (CLICK_ACTION === "open-link") {
        window.open(CLICK_LINK_URL, "_blank", "noopener,noreferrer");
      }
    });

    root.appendChild(button);

    if (document.body) {
      document.body.appendChild(root);
    } else {
      document.documentElement.appendChild(root);
    }
  }

  async function updateOverlayFromSettings() {
    const settings = await getSettings();

    if (!settings.enabled) {
      removeOverlay();
      return;
    }

    const existing = getOverlayRoot();
    if (!existing) {
      createOverlay(settings.position);
      return;
    }

    applyPositionClass(existing, settings.position);
  }

  function init() {
    updateOverlayFromSettings();

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "sync" || !changes[STORAGE_KEY]) {
        return;
      }

      updateOverlayFromSettings();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
