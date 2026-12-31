(function () {
  "use strict";

  const config = window.BRMI_SITE_CONFIG || {};
  const supportEmail = String(config.supportEmail || "").trim();
  const supportStatus = supportEmail
    ? supportEmail
    : (config.supportStatusLabel || "Official Support Email — Coming Soon");
  const githubOwner = String(config.githubOwner || "battleindiacommunity").trim();
  const githubRepo = String(config.githubReleasesRepo || "battleindiacommunity.github.io").trim();

  function sanitizePlainText(value, maxLen) {
    return String(value || "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/[<>]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLen || 1200);
  }

  function sanitizeMultiline(value, maxLen) {
    return String(value || "")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .replace(/[<>]/g, "")
      .trim()
      .slice(0, maxLen || 2500);
  }

  function bindConfig() {
    document.querySelectorAll("[data-support-status], [data-support-email]").forEach(function (node) {
      node.textContent = supportStatus;
    });
    document.querySelectorAll("[data-support-mailto]").forEach(function (node) {
      if (supportEmail) {
        node.href = "mailto:" + encodeURIComponent(supportEmail);
        node.textContent = supportEmail;
      } else {
        node.removeAttribute("href");
        node.textContent = config.supportStatusLabel || "Official Support Email — Coming Soon";
      }
    });
    document.querySelectorAll("[data-config-version]").forEach(function (node) {
      node.textContent = config.version || "BRMI 1.0";
    });
    document.querySelectorAll("[data-effective-date]").forEach(function (node) {
      node.textContent = config.effectiveDate || "December 31, 2026";
    });
    document.querySelectorAll("[data-official-url]").forEach(function (node) {
      const url = config.officialUrl || "https://battleindiacommunity.github.io/";
      node.textContent = url;
      if (node.tagName === "A") node.href = url;
    });
  }

  function setupScrollRail() {
    const bar = document.querySelector("[data-scroll-bar]");
    if (!bar) return;
    const update = function () {
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - doc.clientHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100));
      bar.style.width = pct.toFixed(2) + "%";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
  }

  function setupMenu() {
    const toggle = document.querySelector("[data-menu-toggle]");
    const nav = document.querySelector("[data-nav]");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  function setupHeader() {
    const header = document.querySelector("[data-header]");
    if (!header) return;
    const update = function () {
      header.classList.toggle("scrolled", window.scrollY > 14);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  function setupSectionSpy() {
    const links = Array.from(document.querySelectorAll("[data-nav-link]"));
    const sections = Array.from(document.querySelectorAll("[data-section]"));
    if (!links.length || !sections.length || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-22% 0px -62% 0px", threshold: 0 });
    sections.forEach(function (section) { observer.observe(section); });
  }

  function setup3DTilt() {
    if (window.matchMedia("(hover: none), (pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    document.querySelectorAll(".card-3d").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / Math.max(1, rect.width);
        const y = (event.clientY - rect.top) / Math.max(1, rect.height);
        const rotateY = ((x - 0.5) * 9).toFixed(2);
        const rotateX = ((0.5 - y) * 9).toFixed(2);
        card.style.setProperty("--sheen-x", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--sheen-y", (y * 100).toFixed(1) + "%");
        card.style.transform = "perspective(1100px) rotateX(" + rotateX + "deg) rotateY(" + rotateY + "deg) translateZ(6px)";
      });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px)";
      });
    });
  }

  /* Lightweight 3D Gold + Electric-Blue Ambient Embers Canvas (ZERO green, ZERO robotic matrix) */
  function setupHeroEmbers() {
    const canvas = document.getElementById("tactical-canvas");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    const palette = [
      { r: 255, g: 208, b: 0 },   // Gaming Gold
      { r: 255, g: 235, b: 130 }, // Warm Highlight
      { r: 0, g: 168, b: 255 },   // Electric Ice Blue
      { r: 239, g: 35, b: 60 }    // Tactical Crimson Accent
    ];

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(300, Math.floor(rect.width));
      height = Math.max(300, Math.floor(rect.height));
      canvas.width = width;
      canvas.height = height;
      const count = width < 768 ? 28 : 54;
      particles = [];
      for (let i = 0; i < count; i++) {
        const c = palette[i % palette.length];
        const depth = 0.4 + Math.random() * 0.9;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35 * depth,
          vy: -(0.22 + Math.random() * 0.55) * depth,
          size: (1.2 + Math.random() * 2.4) * depth,
          alpha: 0.22 + Math.random() * 0.52,
          phase: Math.random() * Math.PI * 2,
          color: c
        });
      }
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += 0.02;
        p.x += p.vx + Math.sin(p.phase) * 0.16;
        p.y += p.vy;
        if (p.y < -12) { p.y = height + 12; p.x = Math.random() * width; }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const glow = p.alpha * (0.72 + 0.28 * Math.sin(p.phase * 1.5));
        ctx.beginPath();
        ctx.fillStyle = "rgba(" + p.color.r + "," + p.color.g + "," + p.color.b + "," + glow.toFixed(3) + ")";
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      window.requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.requestAnimationFrame(tick);
  }

  function setupReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach(function (item) { item.classList.add("visible"); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    items.forEach(function (item) { observer.observe(item); });
  }

  function setupModeSwitcher() {
    const panel = document.querySelector("[data-mode-panel]");
    const tabs = Array.from(document.querySelectorAll("[data-mode]"));
    if (!panel || !tabs.length) return;
    const modes = {
      battle: {
        kicker: "50-Player Large-Scale Warfare",
        badge: "MODE // BATTLE ROYALE",
        title: "Battle Royale",
        description: "Solo, duo, and synchronized four-player squad matches engineered around tactical map movement, vehicles, drop-in airship deployment, BIC Ice Wall tactical cover, calibrated lighting, and four visual color filters.",
        items: [
          "Solo / Duo / 4-Player Synchronized Squads",
          "Vehicles, tactical Ice Wall cover & drop-in airship",
          "200 HP + EP combat system optimized for 4 GB RAM devices"
        ],
        image: "assets/battle-royale.webp",
        alt: "BRMI Battle Royale squad lobby"
      },
      clash: {
        kicker: "4v4 High-Intensity Arena",
        badge: "MODE // CLASH SQUAD",
        title: "Clash Squad",
        description: "Fast-paced close-quarters tactical rounds featuring competitive buy-phase armory economics, crisp combat HUD telemetry, directional threat indicators, and zero-lag squad coordination.",
        items: [
          "Fast-paced 4v4 round-based competitive arenas",
          "Tactical buy-phase armory and weapon loadouts",
          "Synchronized combat HUD and directional threat arrows"
        ],
        image: "assets/clash-squad.webp",
        alt: "BRMI Clash Squad arena"
      },
      packs: {
        kicker: "Modular On-Demand Delivery",
        badge: "SYSTEM // CLOUD PACKS",
        title: "Modular Resource Packs",
        description: "A lean Base APK keeps initial installation fast on Indian mobile networks. The in-game Cloud Download Center streams optional maps, arenas, and HD character packs strictly on demand.",
        items: [
          "Ultra-lightweight Base APK for quick installation",
          "In-game Cloud Download Center with Wi-Fi control",
          "Optional map, Clash Squad arena, and HD skin packs"
        ],
        image: "assets/resource-packs.webp",
        alt: "BRMI modular resource download center"
      }
    };

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        const mode = modes[tab.dataset.mode];
        if (!mode) return;
        tabs.forEach(function (item) {
          const active = item === tab;
          item.classList.toggle("active", active);
          item.setAttribute("aria-selected", String(active));
        });
        panel.setAttribute("aria-labelledby", tab.id);
        const kickerEl = panel.querySelector("[data-mode-kicker]");
        const badgeEl = panel.querySelector("[data-mode-badge]");
        const titleEl = panel.querySelector("[data-mode-title]");
        const descEl = panel.querySelector("[data-mode-description]");
        const listEl = panel.querySelector("[data-mode-list]");
        if (kickerEl) kickerEl.textContent = mode.kicker;
        if (badgeEl) badgeEl.textContent = mode.badge;
        if (titleEl) titleEl.textContent = mode.title;
        if (descEl) descEl.textContent = mode.description;
        if (listEl) {
          listEl.replaceChildren();
          mode.items.forEach(function (text) {
            const li = document.createElement("li");
            li.textContent = text;
            listEl.appendChild(li);
          });
        }
        const image = panel.querySelector("[data-mode-image]");
        if (image) {
          image.classList.add("fade-out");
          window.setTimeout(function () {
            image.src = mode.image;
            image.alt = mode.alt;
            image.classList.remove("fade-out");
          }, 170);
        }
      });
    });
  }

  /* Automatic GitHub Releases Sync — Auto-binds latest APK & Windows PC EXE/ZIP */
  function formatBytes(bytes) {
    const n = Number(bytes || 0);
    if (!n || n <= 0) return "";
    if (n >= 1024 * 1024 * 1024) return (n / (1024 * 1024 * 1024)).toFixed(2) + " GB";
    return (n / (1024 * 1024)).toFixed(1) + " MB";
  }

  function setupReleaseSync() {
    const apkBtn = document.querySelector("[data-download-apk]");
    const pcBtn = document.querySelector("[data-download-pc]");
    const apkMeta = document.querySelector("[data-meta-apk]");
    const pcMeta = document.querySelector("[data-meta-pc]");
    const tagBadge = document.querySelector("[data-release-tag]");
    const releaseStatus = document.querySelector("[data-release-status]");
    if (!apkBtn && !pcBtn) return;

    const releasesPageUrl = "https://github.com/" + githubOwner + "/" + githubRepo + "/releases";
    const apiUrl = "https://api.github.com/repos/" + githubOwner + "/" + githubRepo + "/releases/latest";

    if (apkBtn) apkBtn.href = releasesPageUrl;
    if (pcBtn) pcBtn.href = releasesPageUrl;

    if (!window.fetch) return;

    fetch(apiUrl, {
      method: "GET",
      headers: { "Accept": "application/vnd.github+json" },
      referrerPolicy: "no-referrer"
    })
      .then(function (res) {
        if (!res.ok) throw new Error("No published release yet");
        return res.json();
      })
      .then(function (release) {
        const tag = sanitizePlainText(release.tag_name || config.version || "v1.0.0", 32);
        const assets = Array.isArray(release.assets) ? release.assets : [];
        if (tagBadge) tagBadge.textContent = tag;
        if (releaseStatus) {
          releaseStatus.textContent = "Verified GitHub Release live — downloads update automatically on every publish.";
        }

        const apkAsset = assets.find(function (a) {
          return typeof a.name === "string" && /\.apk$/i.test(a.name);
        });
        const pcAsset = assets.find(function (a) {
          return typeof a.name === "string" && /\.(exe|zip|msi)$/i.test(a.name);
        });

        if (apkAsset && apkBtn && typeof apkAsset.browser_download_url === "string" && apkAsset.browser_download_url.startsWith("https://")) {
          apkBtn.href = apkAsset.browser_download_url;
          apkBtn.setAttribute("download", "");
          if (apkMeta) {
            apkMeta.textContent = sanitizePlainText(apkAsset.name, 48) + " · " + formatBytes(apkAsset.size);
          }
        } else if (apkMeta) {
          apkMeta.textContent = tag + " · Check GitHub Releases for signed APK";
        }

        if (pcAsset && pcBtn && typeof pcAsset.browser_download_url === "string" && pcAsset.browser_download_url.startsWith("https://")) {
          pcBtn.href = pcAsset.browser_download_url;
          pcBtn.setAttribute("download", "");
          if (pcMeta) {
            pcMeta.textContent = sanitizePlainText(pcAsset.name, 48) + " · " + formatBytes(pcAsset.size);
          }
        } else if (pcMeta) {
          pcMeta.textContent = tag + " · Check GitHub Releases for PC package";
        }
      })
      .catch(function () {
        if (releaseStatus) {
          releaseStatus.textContent = "Connected to official GitHub Releases — upload your signed APK & Windows PC build to activate instant 1-click downloads.";
        }
      });
  }

  function setupLegalToc() {
    const toc = document.querySelector("[data-legal-toc]");
    const sections = document.querySelectorAll("[data-policy-section]");
    if (!toc || !sections.length) return;
    const links = Array.from(toc.querySelectorAll("a"));
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-15% 0px -70% 0px", threshold: 0 });
    sections.forEach(function (section) { observer.observe(section); });
  }

  function buildRequest() {
    const form = document.getElementById("support-form");
    if (!form) return null;
    const data = new FormData(form);
    const requestType = sanitizePlainText(data.get("requestType"), 60);
    const playerId = sanitizePlainText(data.get("playerId"), 64);
    const platform = sanitizePlainText(data.get("platform"), 48);
    const details = sanitizeMultiline(data.get("details"), 1800);
    if (!playerId || !details) return null;
    return {
      subject: "[BRMI] " + requestType + " - " + playerId,
      text:
        "Application: Better Royal Mobile India (BRMI)\n" +
        "Official Portal: " + (config.officialUrl || "https://battleindiacommunity.github.io/") + "\n" +
        "Request Type: " + requestType + "\n" +
        "In-Game Name / ID: " + playerId + "\n" +
        "Platform: " + platform + "\n\n" +
        "Details:\n" + details
    };
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.className = "clipboard-helper";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(area);
    return copied ? Promise.resolve() : Promise.reject(new Error("Clipboard unavailable"));
  }

  function showStatus(message, isError) {
    const status = document.getElementById("form-status");
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("error", Boolean(isError));
  }

  function setupSupportForm() {
    const form = document.getElementById("support-form");
    const mailButton = document.getElementById("open-mail-btn");
    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const request = buildRequest();
      if (!request) {
        showStatus("Please fill in your In-Game Name / ID and request details.", true);
        return;
      }
      const recipient = supportEmail || "Official Support Channel — Coming Soon";
      copyText("To: " + recipient + "\nSubject: " + request.subject + "\n\n" + request.text)
        .then(function () {
          showStatus(
            supportEmail
              ? "Request copied securely. Paste and send it to " + supportEmail + "."
              : "Request copied to clipboard. Keep it ready for the official support channel."
          );
        })
        .catch(function () {
          showStatus("Clipboard access was unavailable. Select and copy the request manually.", true);
        });
    });

    if (mailButton) {
      mailButton.addEventListener("click", function () {
        const request = buildRequest();
        if (!request) {
          showStatus("Please fill in your In-Game Name / ID and details first.", true);
          return;
        }
        if (!supportEmail) {
          copyText("Subject: " + request.subject + "\n\n" + request.text)
            .then(function () {
              showStatus("Official support email is coming soon. Your sanitized request was copied to clipboard.");
            })
            .catch(function () {
              showStatus("Clipboard access was unavailable.", true);
            });
          return;
        }
        window.location.href =
          "mailto:" + encodeURIComponent(supportEmail) +
          "?subject=" + encodeURIComponent(request.subject) +
          "&body=" + encodeURIComponent(request.text);
        showStatus("Opened your default email client addressed to " + supportEmail + ".");
      });
    }
  }

  bindConfig();
  setupScrollRail();
  setupMenu();
  setupHeader();
  setupSectionSpy();
  setupReveal();
  setup3DTilt();
  setupHeroEmbers();
  setupModeSwitcher();
  setupReleaseSync();
  setupLegalToc();
  setupSupportForm();
})();
