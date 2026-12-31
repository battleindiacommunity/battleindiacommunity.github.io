(function () {
  "use strict";

  const allowedHashes = new Set([
    "#home",
    "#downloads",
    "#features",
    "#modes",
    "#technology",
    "#privacy",
    "#terms",
    "#support"
  ]);

  let devtoolsLockActive = false;
  let devtoolsOverlay = null;

  function containsSuspiciousPayload(raw) {
    const str = String(raw || "");
    if (!str) return false;
    return /(?:<|>|javascript:|vbscript:|data:|%3c|%3e|onerror=|onload=|alert\()/i.test(str);
  }

  function sanitizeUrl() {
    const hash = window.location.hash;
    const search = window.location.search;
    const safeHash = !containsSuspiciousPayload(hash) && hash && (
      allowedHashes.has(hash) ||
      Boolean(document.getElementById(hash.slice(1)))
    );
    const cleanHash = safeHash ? hash : "";
    const cleanUrl = window.location.pathname + cleanHash;

    if (search || cleanHash !== hash) {
      try {
        window.history.replaceState(window.history.state, "", cleanUrl);
      } catch (_) {
        // Local file:// previews may restrict history writes.
      }
    }
  }

  function hardenExternalLinks() {
    document.querySelectorAll("a[target='_blank']").forEach(function (anchor) {
      const existing = String(anchor.getAttribute("rel") || "");
      const tokens = new Set(existing.split(/\s+/).filter(Boolean));
      tokens.add("noopener");
      tokens.add("noreferrer");
      anchor.setAttribute("rel", Array.from(tokens).join(" "));
    });
  }

  function blockFrameEmbedding() {
    if (window.self === window.top) return;
    try {
      window.stop();
    } catch (_) {
      // Continue applying lock overlay.
    }
    document.body.replaceChildren();
    const lock = document.createElement("section");
    lock.className = "security-embed-lock";
    lock.setAttribute("role", "alertdialog");
    lock.setAttribute("aria-modal", "true");
    const panel = document.createElement("div");
    panel.className = "security-embed-lock__panel";
    const title = document.createElement("h1");
    title.textContent = "ACCESS DENIED — EMBEDDING BLOCKED";
    const subtitle = document.createElement("p");
    subtitle.textContent = "The official Battle India Community (BRMI) portal cannot be framed or embedded inside external sites.";
    panel.append(title, subtitle);
    lock.append(panel);
    document.body.append(lock);
  }

  function blockShortcut(event) {
    const key = String(event.key || "").toLowerCase();
    const ctrlOrMeta = event.ctrlKey || event.metaKey;
    const devtoolsKey =
      key === "f12" ||
      (ctrlOrMeta && event.shiftKey && (key === "i" || key === "j" || key === "c" || key === "k")) ||
      (event.metaKey && event.altKey && (key === "i" || key === "j" || key === "c"));
    const sourceKey =
      (ctrlOrMeta && key === "u") ||
      (ctrlOrMeta && key === "s");

    if (devtoolsKey || sourceKey) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  function protectLayout() {
    document.body.classList.add("security-static-protected");
    document.addEventListener("contextmenu", function (event) {
      if (event.target && event.target.closest && event.target.closest("input, textarea, select")) return;
      event.preventDefault();
    }, true);
    document.addEventListener("keydown", blockShortcut, true);
    document.addEventListener("dragstart", function (event) {
      if (event.target && event.target.closest && event.target.closest("input, textarea, select, button")) return;
      event.preventDefault();
    }, true);
  }

  function devtoolsLikelyOpen() {
    if (!window.matchMedia || window.matchMedia("(pointer: coarse)").matches) return false;
    if (window.innerWidth < 960 || window.innerHeight < 620) return false;
    if (window.visualViewport && Math.abs(window.visualViewport.scale - 1) > 0.05) return false;
    const widthDelta = window.outerWidth - window.innerWidth;
    const heightDelta = window.outerHeight - window.innerHeight;
    return widthDelta > 180 || heightDelta > 180;
  }

  function blockLockedNavigation(event) {
    if (!devtoolsLockActive) return;
    event.preventDefault();
    event.stopPropagation();
  }

  function createDevtoolsOverlay() {
    const overlay = document.createElement("section");
    overlay.className = "security-devtools-lock";
    overlay.setAttribute("role", "alertdialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-live", "assertive");
    const panel = document.createElement("div");
    panel.className = "security-devtools-lock__panel";
    const title = document.createElement("h1");
    title.textContent = "ACCESS RESTRICTED";
    const subtitle = document.createElement("p");
    subtitle.textContent = "Browser inspection is restricted on the official BRMI portal. Close Developer Tools to restore normal access.";
    panel.append(title, subtitle);
    overlay.append(panel);
    return overlay;
  }

  function activateDevtoolsLock() {
    if (devtoolsLockActive) return;
    devtoolsLockActive = true;
    devtoolsOverlay = createDevtoolsOverlay();
    document.body.append(devtoolsOverlay);
    document.documentElement.classList.add("security-devtools-active");
    document.addEventListener("click", blockLockedNavigation, true);
    document.addEventListener("pointerdown", blockLockedNavigation, true);
  }

  function restoreFromDevtoolsLock() {
    if (!devtoolsLockActive) return;
    devtoolsLockActive = false;
    document.removeEventListener("click", blockLockedNavigation, true);
    document.removeEventListener("pointerdown", blockLockedNavigation, true);
    document.documentElement.classList.remove("security-devtools-active");
    if (devtoolsOverlay) {
      devtoolsOverlay.remove();
      devtoolsOverlay = null;
    }
  }

  function monitorDevtools() {
    window.setInterval(function () {
      if (devtoolsLikelyOpen()) {
        activateDevtoolsLock();
      } else {
        restoreFromDevtoolsLock();
      }
    }, 800);
  }

  sanitizeUrl();
  hardenExternalLinks();
  blockFrameEmbedding();
  protectLayout();
  monitorDevtools();
})();
