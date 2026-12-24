/* ==========================================================================
   ASLAMDO4050A // INTERACTIVE HUD ENGINE (ZERO DEPENDENCIES)
   ========================================================================== */

(() => {
  "use strict";

  const data = window.GAME_CARD_DATA;
  if (!data) {
    console.error("Missing window.GAME_CARD_DATA. Make sure data.js loads before app.js.");
    return;
  }

  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);

  // ---------- Small DOM & Icon Helpers ----------
  const ICONS = {
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    gallery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
    laptop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>',
    gpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="9" cy="12" r="2.8"/><circle cx="16.5" cy="12" r="1.8"/><path d="M6 18v2M10 18v2"/></svg>',
    ram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="10" rx="1.5"/><path d="M6 11v2M10 11v2M14 11v2M18 11v2M6 17v2M10 17v2M14 17v2M18 17v2"/></svg>',
    display: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4M7 10l3 3 7-7"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    soundOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
  };

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k === "html") node.innerHTML = v;
      else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? "" : v);
    }
    for (const child of Array.isArray(children) ? children : [children]) {
      if (child === null || child === undefined || child === false) continue;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
  }

  // ---------- Storage Helpers ----------
  function loadPref(key, fallback) {
    try {
      const val = localStorage.getItem("aslam_hud_" + key);
      return val === null ? fallback : val;
    } catch {
      return fallback;
    }
  }

  function savePref(key, val) {
    try {
      localStorage.setItem("aslam_hud_" + key, String(val));
    } catch {
      // Ignore storage errors (private mode / restricted contexts)
    }
  }

  // ---------- Optional Cyber Synth SFX ----------
  let soundEnabled = loadPref("sound", "0") === "1";
  let audioCtx = null;

  function playSfx(type = "click") {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === "copy") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.085);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === "open") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.1);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.13);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        osc.start(now);
        osc.stop(now + 0.06);
      }
    } catch {
      // Silently ignore audio errors
    }
  }

  // ---------- Toast & Clipboard ----------
  function showToast(message, variant = "info") {
    const stack = $("toast-stack");
    if (!stack) return;
    const toast = el("div", { class: "toast " + variant, text: message });
    stack.append(toast);

    const status = $("sr-status");
    if (status) status.textContent = message;

    setTimeout(() => {
      toast.classList.add("out");
      setTimeout(() => toast.remove(), 240);
    }, 2200);
  }

  async function copyText(text, label = "Copied to clipboard") {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:-9999px;opacity:0";
        document.body.append(ta);
        ta.select();
        ok = document.execCommand("copy");
        ta.remove();
      } catch {
        ok = false;
      }
    }

    if (ok) {
      playSfx("copy");
      showToast("✓ " + label, "success");
    } else {
      showToast("Could not copy automatically — please select & copy manually.", "warn");
    }
    return ok;
  }

  // ---------- Classify Game Status ----------
  function getGameStatus(game) {
    if (game.status) return game.status;
    if (!game.id) return "story";
    if (game.id.startsWith("Add your")) return "missing";
    return "active";
  }

  // ---------- Hydrate Profile & Stats ----------
  const { profile, setup, socials, payments, games } = data;
  const activeGames = games.filter((g) => getGameStatus(g) === "active");
  const totalShots = games.reduce((sum, g) => sum + (g.screenshots ? g.screenshots.length : 0), 0);

  $("hero-tag").textContent = profile.tag;
  $("hero-bio").textContent = profile.bio;
  $("hero-now").textContent = profile.nowPlaying;
  $("brand-callsign").textContent = profile.callsign || "4050A";
  $("squad-desc").textContent = `${profile.squadNote} Drop a friend request or ping me on Discord to squad up!`;
  document.querySelectorAll(".js-contact").forEach((n) => (n.textContent = profile.contact));
  document.querySelectorAll(".js-updated").forEach((n) => (n.textContent = profile.lastUpdated));

  function formatWindowLabel(startH, endH) {
    const fmt = (h) => {
      const hr = h % 24;
      const suffix = hr < 12 ? "A" : "P";
      const h12 = hr % 12 === 0 ? 12 : hr % 12;
      return `${h12}${suffix}`;
    };
    return `${fmt(startH)}–${fmt(endH)}`;
  }

  function formatHour12(h) {
    const hr = h % 24;
    const suffix = hr < 12 ? "AM" : "PM";
    const h12 = hr % 12 === 0 ? 12 : hr % 12;
    return `${h12}:00 ${suffix}`;
  }

  const sqStart = profile.squadHours?.startHour ?? 9;
  const sqEnd = profile.squadHours?.endHour ?? 24;

  const statsStrip = $("stats-strip");
  const statItems = [
    { value: games.length, label: "Games Loaded", accent: "var(--neon-cyan)" },
    { value: activeGames.length, label: "Active IDs", accent: "var(--neon-green)" },
    { value: totalShots, label: "Screenshots", accent: "var(--neon-pink)" },
    { value: formatWindowLabel(sqStart, sqEnd), label: "IST Squad Window", accent: "var(--neon-gold)" },
  ];
  statsStrip.replaceChildren(
    ...statItems.map((s) =>
      el(
        "div",
        { class: "stat-tile", style: `--stat-accent:${s.accent}` },
        [el("div", { class: "stat-value", text: s.value }), el("div", { class: "stat-label", text: s.label })]
      )
    )
  );

  // Hero quick socials
  $("hero-socials").replaceChildren(
    ...socials.map((s) =>
      s.url
        ? el(
            "a",
            {
              class: "hero-social-pill",
              href: s.url,
              target: "_blank",
              rel: "noopener noreferrer",
              style: `--pill-accent:${s.accent}`,
              "aria-label": `${s.name}: ${s.handle} (opens in a new tab)`,
            },
            [el("img", { src: s.icon, alt: "", width: 24, height: 24 }), el("span", { text: s.name })]
          )
        : el(
            "button",
            {
              type: "button",
              class: "hero-social-pill",
              style: `--pill-accent:${s.accent}`,
              "aria-label": `${s.name} link not added yet`,
              onclick: () => showToast(`${s.name} link coming soon — add it in data.js!`, "warn"),
            },
            [el("img", { src: s.icon, alt: "", width: 24, height: 24 }), el("span", { text: s.name })]
          )
    )
  );

  // ---------- 3D Tilt & Holographic Foil Physics ----------
  let motionEnabled =
    loadPref("motion", matchMedia("(prefers-reduced-motion: reduce)").matches ? "0" : "1") === "1";

  const canHoverTilt = matchMedia("(hover: hover) and (pointer: fine)").matches;

  function attachHoloTilt(card) {
    if (!canHoverTilt) return;

    let rafId = null;
    let targetRx = 0,
      targetRy = 0,
      targetMx = 50,
      targetMy = 50,
      targetOp = 0;
    let curRx = 0,
      curRy = 0,
      curMx = 50,
      curMy = 50,
      curOp = 0;
    let active = false;

    const MAX_TILT = 8; // degrees

    function tick() {
      const ease = active ? 0.18 : 0.12;
      curRx += (targetRx - curRx) * ease;
      curRy += (targetRy - curRy) * ease;
      curMx += (targetMx - curMx) * ease;
      curMy += (targetMy - curMy) * ease;
      curOp += (targetOp - curOp) * ease;

      card.style.setProperty("--rx", curRx.toFixed(2) + "deg");
      card.style.setProperty("--ry", curRy.toFixed(2) + "deg");
      card.style.setProperty("--mx", curMx.toFixed(1) + "%");
      card.style.setProperty("--my", curMy.toFixed(1) + "%");
      card.style.setProperty("--holo-opacity", curOp.toFixed(3));

      const done =
        !active &&
        Math.abs(curRx) < 0.05 &&
        Math.abs(curRy) < 0.05 &&
        curOp < 0.01;

      if (done) {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--holo-opacity", "0");
        card.classList.remove("tilting");
        rafId = null;
      } else {
        rafId = requestAnimationFrame(tick);
      }
    }

    function ensureLoop() {
      if (rafId === null) rafId = requestAnimationFrame(tick);
    }

    card.addEventListener("pointerenter", () => {
      if (!motionEnabled) return;
      active = true;
      card.classList.add("tilting");
      ensureLoop();
    });

    card.addEventListener("pointermove", (e) => {
      if (!motionEnabled) return;
      const rect = card.getBoundingClientRect();
      const px = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
      const py = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
      targetRx = (0.5 - py) * MAX_TILT * 2;
      targetRy = (px - 0.5) * MAX_TILT * 2;
      targetMx = px * 100;
      targetMy = py * 100;
      targetOp = 0.85;
      ensureLoop();
    });

    card.addEventListener("pointerleave", () => {
      active = false;
      targetRx = 0;
      targetRy = 0;
      targetMx = 50;
      targetMy = 50;
      targetOp = 0;
      ensureLoop();
    });
  }

  // ---------- Render Game Cards ----------
  let activeFilter = "all";
  let searchQuery = "";

  const FILTER_DEFS = [
    { key: "all", label: "All Games" },
    { key: "gallery", label: "Has Gallery" },
    { key: "Mobile", label: "Mobile" },
    { key: "PC", label: "PC" },
    { key: "Console", label: "Console" },
    { key: "missing", label: "Coming Soon" },
  ];

  function renderFilterPills() {
    $("filter-pills").replaceChildren(
      ...FILTER_DEFS.map((f) =>
        el("button", {
          type: "button",
          class: "pill-btn" + (activeFilter === f.key ? " active" : ""),
          text: f.label,
          "aria-pressed": activeFilter === f.key ? "true" : "false",
          onclick: () => {
            activeFilter = f.key;
            playSfx("click");
            renderFilterPills();
            renderGames();
          },
        })
      )
    );
  }

  function matchesFilter(game) {
    const status = getGameStatus(game);
    if (activeFilter === "gallery" && (!game.screenshots || game.screenshots.length === 0)) return false;
    if (activeFilter === "missing" && status !== "missing") return false;
    if (["Mobile", "PC", "Console"].includes(activeFilter) && !(game.platforms || []).includes(activeFilter)) {
      return false;
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const hay = [
        game.name,
        game.id,
        game.genre,
        game.notes,
        ...(game.platforms || []),
        ...(game.badges || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function normalizeGalleryItems(game) {
    const items = [
      {
        src: game.image,
        caption: `${game.name} — Cover artwork`,
      },
    ];
    const shots = game.screenshots || [];
    shots.forEach((entry, idx) => {
      if (typeof entry === "string") {
        items.push({
          src: entry,
          caption: `${game.name} — Screenshot ${String(idx + 1).padStart(2, "0")} of ${String(shots.length).padStart(2, "0")}`,
        });
      } else if (entry && entry.src) {
        items.push({
          src: entry.src,
          caption: entry.caption || `${game.name} — Screenshot ${String(idx + 1).padStart(2, "0")}`,
        });
      }
    });
    return items;
  }

  function buildGameCard(game) {
    const status = getGameStatus(game);
    const shots = game.screenshots || [];
    const galleryList = normalizeGalleryItems(game);
    const hasGallery = shots.length > 0;
    const accent = game.accent || "#3de8ff";

    const topLeft = el("div", { class: "badge-row" });
    if (game.featured) topLeft.append(el("span", { class: "hud-badge featured", text: "PRO FILE" }));
    if (status === "missing") topLeft.append(el("span", { class: "hud-badge missing", text: "ID Pending" }));
    if (status === "story") topLeft.append(el("span", { class: "hud-badge story", text: "Story Mode" }));

    const topRight = el("div", { class: "badge-row" });
    if (hasGallery) {
      topRight.append(el("span", { class: "hud-badge gallery", text: `${shots.length} Shots` }));
    }

    const media = el(
      "div",
      {
        class: "card-media",
        role: "button",
        tabindex: "0",
        "aria-label": `Open ${game.name} gallery (${galleryList.length} ${galleryList.length === 1 ? "image" : "images"})`,
        onclick: () => openLightbox(game.name, galleryList, 0),
        onkeydown: (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openLightbox(game.name, galleryList, 0);
          }
        },
      },
      [
        el("img", {
          src: game.image,
          alt: game.alt || game.name,
          loading: "lazy",
          style: game.objectPosition ? `object-position:${game.objectPosition}` : null,
        }),
        el("div", { class: "card-top-badges" }, [topLeft, topRight]),
        el("div", { class: "card-media-title" }, [
          el("h3", { class: "card-title", text: game.name }),
          game.genre ? el("span", { class: "card-genre", text: game.genre }) : null,
        ]),
      ]
    );

    // ID row
    let idDisplayText = "";
    let idLabelText = "Player ID";
    let copyBtn = null;

    if (status === "active") {
      idDisplayText = game.id;
      copyBtn = el("button", {
        type: "button",
        class: "copy-mini",
        "aria-label": `Copy ID for ${game.name}`,
        html: `${ICONS.copy}<span>Copy</span>`,
      });
      copyBtn.addEventListener("click", async () => {
        const ok = await copyText(game.id, `${game.name} ID copied`);
        if (ok) {
          copyBtn.classList.add("copied");
          copyBtn.innerHTML = `${ICONS.check}<span>Copied</span>`;
          setTimeout(() => {
            copyBtn.classList.remove("copied");
            copyBtn.innerHTML = `${ICONS.copy}<span>Copy</span>`;
          }, 1500);
        }
      });
    } else if (status === "story") {
      idLabelText = "Mode";
      idDisplayText = "Single-player campaign";
    } else {
      idLabelText = "Status";
      idDisplayText = game.placeholderLabel || "ID coming soon";
    }

    const idBox = el("div", { class: "id-box" }, [
      el("div", { class: "id-meta" }, [
        el("span", { class: "id-label", text: idLabelText }),
        el("span", {
          class: "id-value" + (status !== "active" ? " muted" : ""),
          text: idDisplayText,
          title: status === "active" ? game.id : undefined,
        }),
      ]),
      copyBtn,
    ]);

    const bodyChildren = [idBox];

    if (game.badges && game.badges.length) {
      bodyChildren.push(
        el(
          "div",
          { class: "card-chips" },
          game.badges.map((b) => el("span", { class: "stat-chip", text: b }))
        )
      );
    }
    if (game.notes) {
      bodyChildren.push(el("p", { class: "card-note", text: game.notes }));
    }

    const footerActions = el("div", { class: "card-footer-actions" });

    if (game.playUrl) {
      footerActions.append(
        el("a", {
          class: "play-btn",
          href: game.playUrl,
          target: "_blank",
          rel: "noopener noreferrer",
          "aria-label": `${game.playLabel || "Play"} ${game.name} (opens in a new tab)`,
          text: `▶ ${game.playLabel || "Play"} ↗`,
        })
      );
    } else if (game.miniGame === "aim") {
      footerActions.append(
        el("button", {
          type: "button",
          class: "play-btn aim",
          "aria-label": `Play Aim Trainer for ${game.name}`,
          text: "🎯 Aim Train",
          onclick: () => openAimTrainer(game.name),
        })
      );
    } else if (game.miniGame === "penalty") {
      footerActions.append(
        el("button", {
          type: "button",
          class: "play-btn penalty",
          "aria-label": `Play Penalty Shootout for ${game.name}`,
          text: "⚽ Penalties",
          onclick: () => openPenaltyGame(game.name),
        })
      );
    }

    footerActions.append(
      el("button", {
        type: "button",
        class: "gallery-btn",
        html: `${ICONS.gallery}<span>${hasGallery ? `Gallery (${galleryList.length})` : "View Art"}</span>`,
        onclick: () => openLightbox(game.name, galleryList, 0),
      })
    );

    const footer = el("div", { class: "card-footer" }, [
      el(
        "div",
        { class: "plat-tags" },
        (game.platforms || []).map((p) => el("span", { class: "plat-tag", text: p }))
      ),
      footerActions,
    ]);

    bodyChildren.push(footer);

    const card = el(
      "article",
      {
        class: "game-card",
        style: `--card-accent:${accent}`,
      },
      [
        el("div", { class: "card-accent-bar" }),
        el("div", { class: "holo-foil", "aria-hidden": "true" }),
        el("div", { class: "holo-sheen", "aria-hidden": "true" }),
        media,
        el("div", { class: "card-body" }, bodyChildren),
      ]
    );

    attachHoloTilt(card);
    return el("div", { class: "holo-wrap reveal" }, [card]);
  }

  function renderGames() {
    const grid = $("games-grid");
    const podiumWrap = $("podium-wrap");
    const filtered = games.filter(matchesFilter);

    // Show Top 3 Podium only on unfiltered All Games view
    if (podiumWrap) {
      podiumWrap.hidden = activeFilter !== "all" || searchQuery.length > 0 || !data.topThree?.length;
    }

    $("result-count").textContent = `Showing ${filtered.length} of ${games.length}`;

    if (filtered.length === 0) {
      grid.replaceChildren(
        el("div", { class: "hud-panel empty-state" }, [
          el("h3", { text: "No matching games found" }),
          el("p", { text: "Try clearing your search or switching to a different filter." }),
          el("button", {
            type: "button",
            class: "btn btn-secondary btn-sm",
            text: "Reset Filters",
            onclick: () => {
              activeFilter = "all";
              searchQuery = "";
              $("game-search").value = "";
              $("search-clear").hidden = true;
              renderFilterPills();
              renderGames();
            },
          }),
        ])
      );
      return;
    }

    grid.replaceChildren(...filtered.map(buildGameCard));
    observeReveals(grid);
  }

  // Search input wiring
  const searchInput = $("game-search");
  const searchClear = $("search-clear");
  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value.trim();
    searchClear.hidden = searchQuery.length === 0;
    renderGames();
  });
  searchClear.addEventListener("click", () => {
    searchQuery = "";
    searchInput.value = "";
    searchClear.hidden = true;
    searchInput.focus();
    renderGames();
  });

  renderFilterPills();
  renderPodium();
  renderGames();
  renderHighlightReel();
  renderClips();

  // ---------- Top 3 Featured Podium ----------
  function renderPodium() {
    const wrap = $("podium-wrap");
    const grid = $("podium-grid");
    if (!wrap || !grid) return;
    const names = data.topThree || [];
    const topGames = names.map((n) => games.find((g) => g.name === n)).filter(Boolean).slice(0, 3);
    if (!topGames.length) {
      wrap.hidden = true;
      return;
    }
    const labels = ["#1 CHAMPION", "#2 RUNNER-UP", "#3 CONTENDER"];
    grid.replaceChildren(
      ...topGames.map((g, idx) =>
        el("div", { class: "podium-slot" }, [
          el("span", { class: `podium-rank rank-${idx + 1}`, text: labels[idx] }),
          buildGameCard(g),
        ])
      )
    );
  }

  // ---------- Auto-Scrolling Highlight Reel ----------
  function renderHighlightReel() {
    const track = $("reel-track");
    if (!track) return;
    const items = data.highlights || [];
    if (!items.length) return;

    const makeCard = (h) =>
      el(
        "button",
        {
          type: "button",
          class: "reel-card",
          "aria-label": `Open ${h.caption}`,
          onclick: () => {
            const g = games.find((x) => x.name === h.game);
            if (!g) return;
            const list = normalizeGalleryItems(g);
            const idx = Math.max(
              0,
              list.findIndex((it) => it.src === h.src)
            );
            openLightbox(g.name, list, idx);
          },
        },
        [
          el("img", { src: h.src, alt: h.caption, loading: "lazy" }),
          el("span", { class: "reel-card-cap", text: h.caption }),
        ]
      );

    // Duplicate items once for seamless infinite CSS scroll
    track.replaceChildren(...items.map(makeCard), ...items.map(makeCard));
  }

  // ---------- YouTube Channel Showcase ----------
  function renderClips() {
    const container = $("clips-content");
    const yt = data.youtube;
    if (!container || !yt) return;

    const channelCard = el("div", { class: "hud-panel hud-brackets yt-channel-card reveal" }, [
      el("img", { src: "img/logo.jpg", alt: yt.channelName, class: "yt-avatar", width: 72, height: 72, loading: "lazy" }),
      el("div", { class: "yt-meta" }, [
        el("div", { class: "yt-kicker", text: "● OFFICIAL YOUTUBE CHANNEL" }),
        el("h3", { class: "yt-title", text: yt.channelName }),
        el("div", { class: "yt-handle", text: yt.handle }),
        el("p", { class: "yt-tagline", text: yt.tagline }),
        yt.stats
          ? el("div", { class: "yt-stats-row" }, [
              yt.stats.subscribers
                ? el("span", { class: "yt-stat-pill" }, [el("b", { text: yt.stats.subscribers }), "Subscribers"])
                : null,
              yt.stats.totalViews
                ? el("span", { class: "yt-stat-pill" }, [el("b", { text: yt.stats.totalViews }), "Total Views"])
                : null,
              yt.stats.videos
                ? el("span", { class: "yt-stat-pill" }, [el("b", { text: yt.stats.videos }), "Videos"])
                : null,
            ])
          : null,
      ]),
      el(
        "a",
        {
          class: "btn btn-primary",
          href: yt.url,
          target: "_blank",
          rel: "noopener noreferrer",
        },
        ["Visit Channel ↗"]
      ),
    ]);

    const kids = [channelCard];
    const videos = yt.videos || [];
    if (videos.length) {
      kids.push(
        el(
          "div",
          { class: "yt-videos-grid" },
          videos.map((v) => {
            const thumbWrap = el("div", { class: "yt-thumb-wrap" }, [
              el("img", {
                src: `https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/hqdefault.jpg`,
                alt: v.title || "YouTube clip",
                loading: "lazy",
              }),
              el(
                "button",
                {
                  type: "button",
                  class: "yt-play-overlay",
                  "aria-label": `Play ${v.title || "video"}`,
                  onclick: () => {
                    thumbWrap.replaceChildren(
                      el("iframe", {
                        src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1`,
                        title: v.title || "YouTube video",
                        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
                        allowfullscreen: true,
                      })
                    );
                  },
                },
                [el("span", { class: "yt-play-circle", text: "▶" })]
              ),
            ]);
            return el("article", { class: "yt-video-card" }, [
              thumbWrap,
              el("div", { class: "yt-video-title", text: v.title || "Watch Clip" }),
            ]);
          })
        )
      );
    }
    container.replaceChildren(...kids);
  }

  // ---------- Render Setup Rig HUD (Flagship Devices) ----------
  $("setup-grid").replaceChildren(
    ...setup.map((rig) =>
      el(
        "article",
        {
          class: "rig-card reveal",
          style: `--rig-accent:${rig.accent || "#3de8ff"};--rig-accent2:${rig.accent2 || "#ff4fd8"}`,
        },
        [
          el("div", { class: "rig-header" }, [
            el("span", { class: "rig-unit", text: rig.unit }),
            el("div", { class: "rig-header-right" }, [
              rig.price ? el("span", { class: "rig-price", text: rig.price }) : null,
              el("span", { class: "rig-badge", text: rig.badge }),
            ]),
          ]),
          el("div", { class: "rig-visual" }, [
            el("img", {
              class: "rig-photo",
              src: rig.image,
              alt: rig.imageAlt || rig.name,
              loading: "lazy",
            }),
          ]),
          el("h3", { class: "rig-title", text: rig.name }),
          el("p", { class: "rig-subtitle", text: rig.subtitle }),
          el(
            "div",
            { class: "rig-specs" },
            (rig.specs || []).map((s) =>
              el("div", { class: "rig-spec-item" + (s.span === 2 ? " span-2" : "") }, [
                el("div", { class: "rig-spec-label", text: s.label }),
                el("div", { class: "rig-spec-value" }, [
                  s.value === "Purple" ? el("span", { class: "rig-color-dot", "aria-hidden": "true" }) : null,
                  s.value,
                ]),
                el("div", { class: "spec-bar", "aria-hidden": "true" }, [
                  el("span", { style: `width:${s.bar || 85}%` }),
                ]),
              ])
            )
          ),
        ]
      )
    )
  );

  // ---------- Render UPI Support Cards ----------
  $("pay-grid").replaceChildren(
    ...payments.map((p) => {
      const upiUrl = `upi://pay?pa=${encodeURIComponent(p.upi)}&pn=${encodeURIComponent(profile.tag)}&cu=INR`;
      return el(
        "div",
        { class: "hud-panel hud-brackets pay-card reveal", style: `--pay-accent:${p.accent || "#3de8ff"}` },
        [
          el("span", { class: "pay-tag", text: p.tag }),
          el("h3", { text: p.app }),
          el(
            "button",
            {
              type: "button",
              class: "qr-frame",
              "aria-label": `Enlarge ${p.app} QR code`,
              onclick: () => openLightbox(`${p.app} UPI QR`, [{ src: p.qr, caption: `${p.app} — UPI ID: ${p.upi}` }], 0),
            },
            [el("img", { src: p.qr, alt: p.alt, width: 210, height: 210, loading: "lazy" })]
          ),
          el("p", { class: "upi-id", text: p.upi }),
          el("div", { class: "pay-actions" }, [
            el("button", {
              type: "button",
              class: "btn btn-primary btn-sm",
              html: `${ICONS.copy}<span>Copy UPI ID</span>`,
              onclick: () => copyText(p.upi, `${p.app} UPI ID copied`),
            }),
            el("a", {
              class: "btn btn-ghost btn-sm",
              href: upiUrl,
              text: "Open UPI App ↗",
            }),
          ]),
        ]
      );
    })
  );

  // ---------- Render Social Nexus ----------
  $("social-grid").replaceChildren(
    ...socials.map((s) =>
      s.url
        ? el(
            "a",
            {
              class: "social-card reveal",
              href: s.url,
              target: "_blank",
              rel: "noopener noreferrer",
              style: `--soc-accent:${s.accent}`,
            },
            [
              el("img", { src: s.icon, alt: "", width: 44, height: 44, loading: "lazy" }),
              el("div", { class: "social-meta" }, [
                el("div", { class: "social-name", text: s.name }),
                el("div", { class: "social-handle", text: s.handle }),
              ]),
              el("span", { class: "social-arrow", "aria-hidden": "true", text: "↗" }),
            ]
          )
        : el(
            "button",
            {
              type: "button",
              class: "social-card pending reveal",
              style: `--soc-accent:${s.accent};text-align:left;width:100%`,
              onclick: () => showToast(`${s.name} link coming soon — add it in data.js!`, "warn"),
            },
            [
              el("img", { src: s.icon, alt: "", width: 44, height: 44, loading: "lazy" }),
              el("div", { class: "social-meta" }, [
                el("div", { class: "social-name", text: s.name }),
                el("div", { class: "social-handle", text: s.handle }),
              ]),
              el("span", { class: "social-arrow", "aria-hidden": "true", text: "+" }),
            ]
          )
    )
  );

  // ---------- Copy All IDs & Squad Invite ----------
  const allIdsText = activeGames.map((g) => `${g.name}: ${g.id}`).join("\n");
  const squadInviteText = [
    `🎮 Squad up with ${profile.tag}!`,
    `🕘 Online: ${profile.squadNote} (IST)`,
    "",
    ...activeGames.slice(0, 6).map((g) => `• ${g.name}: ${g.id}`),
    "",
    `💬 Discord: ${socials.find((s) => s.name === "Discord")?.url || ""}`,
  ]
    .filter((line) => line !== undefined)
    .join("\n");

  $("copy-all-btn").addEventListener("click", () =>
    copyText(allIdsText, `Copied all ${activeGames.length} game IDs`)
  );
  $("copy-all-btn-top").addEventListener("click", () =>
    copyText(allIdsText, `Copied all ${activeGames.length} game IDs`)
  );
  $("squad-invite-btn").addEventListener("click", () =>
    copyText(squadInviteText, "Squad invite copied for Discord / WhatsApp")
  );
  $("hero-invite-btn").addEventListener("click", () =>
    copyText(squadInviteText, "Squad invite copied for Discord / WhatsApp")
  );
  $("hero-logo-btn").addEventListener("click", () =>
    openLightbox(
      `${profile.tag} — Esports Logo`,
      [
        { src: "img/logo.png", caption: "Transparent PNG Emblem — ideal for overlays & stickers" },
        { src: "img/logo.jpg", caption: "Dark Avatar JPG — ready for Discord, Instagram & YouTube DP" },
      ],
      0
    )
  );

  // ---------- Live IST Squad Status & Clock ----------
  function updateLiveStatus() {
    const tz = profile.squadHours?.timezone || "Asia/Kolkata";
    const startH = profile.squadHours?.startHour ?? 21;
    const endH = profile.squadHours?.endHour ?? 24;

    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).formatToParts(now);

    const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
    const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
    const s = Number(parts.find((p) => p.type === "second")?.value ?? 0);

    const totalMinutes = h * 60 + m;
    const startMin = startH * 60;
    const endMin = endH * 60;
    const isOnline = totalMinutes >= startMin && totalMinutes < endMin;

    const timeStr = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(now);

    $("ist-clock").textContent = timeStr;
    $("timeline-now").style.left = `${((totalMinutes + s / 60) / 1440) * 100}%`;
    const activeWin = $("timeline-active-window");
    if (activeWin) {
      activeWin.style.left = `${(startH / 24) * 100}%`;
      activeWin.style.width = `${((endH - startH) / 24) * 100}%`;
    }

    const navPill = $("nav-live-pill");
    const navText = $("nav-live-text");
    const sqBadge = $("squad-status-badge");
    const sqHeading = $("squad-status-heading");
    const clockSub = $("ist-countdown");

    navPill.classList.toggle("online", isOnline);
    sqBadge.classList.toggle("online", isOnline);

    if (isOnline) {
      const rem = endMin - totalMinutes;
      const rh = Math.floor(rem / 60);
      const rm = rem % 60;
      navText.textContent = "Online Now";
      sqBadge.textContent = "● ONLINE NOW — LOBBY OPEN";
      sqHeading.textContent = "Active Squad Window";
      clockSub.textContent = `Live window closes in ${rh > 0 ? rh + "h " : ""}${rm}m`;
    } else {
      let wait = startMin - totalMinutes;
      if (wait < 0) wait += 1440;
      const wh = Math.floor(wait / 60);
      const wm = wait % 60;
      navText.textContent = `Squad ${formatHour12(startH).replace(":00 ", "")} IST`;
      sqBadge.textContent = "○ STANDBY MODE";
      sqHeading.textContent = `Next Drop: ${formatHour12(startH)} IST`;
      clockSub.textContent = `Next squad window in ${wh}h ${wm}m`;
    }
  }
  updateLiveStatus();
  setInterval(updateLiveStatus, 1000);

  // ---------- Fullscreen Pro Lightbox Gallery ----------
  const lb = $("lightbox");
  const lbImg = $("lb-img");
  const lbTitle = $("lb-title");
  const lbCounter = $("lb-counter");
  const lbCaption = $("lb-caption");
  const lbThumbs = $("lb-thumbs");
  const lbPrev = $("lb-prev");
  const lbNext = $("lb-next");
  const lbPlay = $("lb-play");
  const lbZoom = $("lb-zoom");
  const lbDownload = $("lb-download");
  const lbProgress = $("lb-progress-bar");

  let lbList = [];
  let lbIndex = 0;
  let lbGameName = "";
  let lbSlideTimer = null;
  let lbProgressRaf = null;
  let lbSlideStart = 0;
  const SLIDE_MS = 3200;

  function stopSlideshow() {
    if (lbSlideTimer) {
      clearTimeout(lbSlideTimer);
      lbSlideTimer = null;
    }
    if (lbProgressRaf) {
      cancelAnimationFrame(lbProgressRaf);
      lbProgressRaf = null;
    }
    lbPlay.classList.remove("active");
    lbPlay.setAttribute("aria-pressed", "false");
    lbPlay.innerHTML = ICONS.play;
    lbProgress.style.width = "0%";
  }

  function runSlideshowProgress() {
    const elapsed = performance.now() - lbSlideStart;
    const pct = Math.min((elapsed / SLIDE_MS) * 100, 100);
    lbProgress.style.width = pct + "%";
    if (pct < 100 && lbSlideTimer !== null) {
      lbProgressRaf = requestAnimationFrame(runSlideshowProgress);
    }
  }

  function scheduleNextSlide() {
    lbSlideStart = performance.now();
    lbProgress.style.width = "0%";
    lbSlideTimer = setTimeout(() => {
      goSlide(lbIndex + 1, false);
      if (lbSlideTimer !== null) scheduleNextSlide();
    }, SLIDE_MS);
    lbProgressRaf = requestAnimationFrame(runSlideshowProgress);
  }

  function toggleSlideshow() {
    if (lbList.length <= 1) return;
    if (lbSlideTimer !== null) {
      stopSlideshow();
    } else {
      lbPlay.classList.add("active");
      lbPlay.setAttribute("aria-pressed", "true");
      lbPlay.innerHTML = ICONS.pause;
      scheduleNextSlide();
    }
  }

  function setZoom(zoomed) {
    lbImg.classList.toggle("zoomed", zoomed);
    lbZoom.classList.toggle("active", zoomed);
    lbZoom.setAttribute("aria-pressed", zoomed ? "true" : "false");
    lbZoom.textContent = zoomed ? "1×" : "2×";
  }

  function goSlide(idx, resetSlide = true) {
    if (!lbList.length) return;
    lbIndex = (idx + lbList.length) % lbList.length;
    const item = lbList[lbIndex];
    const src = typeof item === "string" ? item : item.src;
    const caption =
      typeof item === "string"
        ? `${lbGameName} — Image ${String(lbIndex + 1).padStart(2, "0")} of ${String(lbList.length).padStart(2, "0")}`
        : item.caption || `${lbGameName} — Image ${lbIndex + 1}`;
    setZoom(false);
    lbImg.src = src;
    lbImg.alt = caption;
    lbCounter.textContent = `${String(lbIndex + 1).padStart(2, "0")} / ${String(lbList.length).padStart(2, "0")}`;
    lbCaption.textContent = caption;
    lbDownload.href = src;
    lbDownload.download = src.split("/").pop() || "screenshot.jpg";

    const thumbs = lbThumbs.querySelectorAll(".lb-thumb");
    thumbs.forEach((t, i) => {
      const active = i === lbIndex;
      t.classList.toggle("active", active);
      if (active) t.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    });

    if (resetSlide && lbSlideTimer !== null) {
      clearTimeout(lbSlideTimer);
      if (lbProgressRaf) cancelAnimationFrame(lbProgressRaf);
      scheduleNextSlide();
    }
  }

  function openLightbox(title, images, startIndex = 0) {
    if (!images || !images.length) return;
    playSfx("open");
    stopSlideshow();
    lbGameName = title;
    lbList = images;
    lbTitle.textContent = title;

    const multi = images.length > 1;
    lbPrev.hidden = !multi;
    lbNext.hidden = !multi;
    lbPlay.hidden = !multi;
    lbThumbs.hidden = !multi;

    if (multi) {
      lbThumbs.replaceChildren(
        ...images.map((entry, idx) => {
          const thumbSrc = typeof entry === "string" ? entry : entry.src;
          return el(
            "button",
            {
              type: "button",
              class: "lb-thumb",
              "aria-label": `View image ${idx + 1}`,
              onclick: () => {
                playSfx("click");
                goSlide(idx);
              },
            },
            [el("img", { src: thumbSrc, alt: "", loading: "lazy" })]
          );
        })
      );
    } else {
      lbThumbs.replaceChildren();
    }

    goSlide(startIndex, false);
    if (!lb.open) lb.showModal();
  }

  lbPrev.addEventListener("click", () => {
    playSfx("click");
    goSlide(lbIndex - 1);
  });
  lbNext.addEventListener("click", () => {
    playSfx("click");
    goSlide(lbIndex + 1);
  });
  lbPlay.addEventListener("click", toggleSlideshow);
  lbZoom.addEventListener("click", () => setZoom(!lbImg.classList.contains("zoomed")));
  lbImg.addEventListener("click", () => setZoom(!lbImg.classList.contains("zoomed")));
  $("lb-close").addEventListener("click", () => lb.close());
  lb.addEventListener("close", stopSlideshow);
  lb.addEventListener("click", (e) => {
    if (e.target === lb) lb.close();
  });

  // Keyboard nav inside lightbox
  document.addEventListener("keydown", (e) => {
    if (!lb.open) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goSlide(lbIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goSlide(lbIndex - 1);
    } else if (e.key === " ") {
      e.preventDefault();
      toggleSlideshow();
    }
  });

  // Touch swipe inside lightbox stage
  let touchStartX = 0;
  let touchStartY = 0;
  const lbStage = $("lb-stage");
  lbStage.addEventListener(
    "touchstart",
    (e) => {
      if (lbImg.classList.contains("zoomed")) return;
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    },
    { passive: true }
  );
  lbStage.addEventListener(
    "touchend",
    (e) => {
      if (lbImg.classList.contains("zoomed") || lbList.length <= 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
        goSlide(dx < 0 ? lbIndex + 1 : lbIndex - 1);
      }
    },
    { passive: true }
  );

  // ---------- Theme, Motion & Sound Controls ----------
  const themeBtn = $("theme-btn");
  const motionBtn = $("motion-btn");
  const soundBtn = $("sound-btn");
  const bgVideo = $("bg");

  let isLight = loadPref("theme", "dark") === "light";

  function applyTheme() {
    root.dataset.theme = isLight ? "light" : "dark";
    themeBtn.innerHTML = isLight ? ICONS.moon : ICONS.sun;
    themeBtn.setAttribute("aria-label", isLight ? "Switch to dark neon theme" : "Switch to light cyber theme");
    themeBtn.title = isLight ? "Dark theme" : "Light theme";
  }
  themeBtn.addEventListener("click", () => {
    isLight = !isLight;
    savePref("theme", isLight ? "light" : "dark");
    playSfx("click");
    applyTheme();
  });
  applyTheme();

  function applyMotion() {
    root.classList.toggle("still", !motionEnabled);
    motionBtn.innerHTML = motionEnabled ? ICONS.pause : ICONS.play;
    motionBtn.setAttribute("aria-label", motionEnabled ? "Pause animations and video" : "Play animations and video");
    motionBtn.setAttribute("aria-pressed", motionEnabled ? "false" : "true");
    motionBtn.title = motionEnabled ? "Pause motion" : "Play motion";

    if (motionEnabled) {
      bgVideo.play().catch(() => {});
    } else {
      bgVideo.pause();
    }
  }
  motionBtn.addEventListener("click", () => {
    motionEnabled = !motionEnabled;
    savePref("motion", motionEnabled ? "1" : "0");
    playSfx("click");
    applyMotion();
  });
  applyMotion();

  function applySound() {
    soundBtn.innerHTML = soundEnabled ? ICONS.soundOn : ICONS.soundOff;
    soundBtn.setAttribute("aria-label", soundEnabled ? "Mute UI sound effects" : "Enable UI sound effects");
    soundBtn.setAttribute("aria-pressed", soundEnabled ? "true" : "false");
    soundBtn.title = soundEnabled ? "SFX On" : "SFX Off";
  }
  soundBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    savePref("sound", soundEnabled ? "1" : "0");
    applySound();
    if (soundEnabled) playSfx("copy");
    showToast(soundEnabled ? "UI sound FX enabled" : "UI sound FX muted");
  });
  applySound();

  // ---------- Downloadable Story / Share Card Generator (1080x1920 PNG) ----------
  const shareDialog = $("share-dialog");
  const shareCanvas = $("share-canvas");

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function loadImg(src) {
    return new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = src;
    });
  }

  async function drawShareCard() {
    if (!shareCanvas) return;
    const ctx = shareCanvas.getContext("2d");
    const W = 1080,
      H = 1920;

    // Deep cyberpunk gradient background
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, "#090518");
    bgGrad.addColorStop(0.5, "#150a36");
    bgGrad.addColorStop(1, "#071a29");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle neon orbs
    const orb1 = ctx.createRadialGradient(220, 320, 20, 220, 320, 440);
    orb1.addColorStop(0, "rgba(61, 232, 255, 0.28)");
    orb1.addColorStop(1, "transparent");
    ctx.fillStyle = orb1;
    ctx.fillRect(0, 0, W, H);

    const orb2 = ctx.createRadialGradient(860, 760, 20, 860, 760, 480);
    orb2.addColorStop(0, "rgba(255, 79, 216, 0.24)");
    orb2.addColorStop(1, "transparent");
    ctx.fillStyle = orb2;
    ctx.fillRect(0, 0, W, H);

    const orb3 = ctx.createRadialGradient(540, 1420, 20, 540, 1420, 480);
    orb3.addColorStop(0, "rgba(184, 107, 255, 0.22)");
    orb3.addColorStop(1, "transparent");
    ctx.fillStyle = orb3;
    ctx.fillRect(0, 0, W, H);

    // Subtle tactical grid
    ctx.strokeStyle = "rgba(61, 232, 255, 0.055)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Outer neon border frame
    const frameGrad = ctx.createLinearGradient(60, 60, W - 60, H - 60);
    frameGrad.addColorStop(0, "#3de8ff");
    frameGrad.addColorStop(0.5, "#ff4fd8");
    frameGrad.addColorStop(1, "#b86bff");
    ctx.strokeStyle = frameGrad;
    ctx.lineWidth = 4;
    roundRectPath(ctx, 48, 48, W - 96, H - 96, 40);
    ctx.stroke();

    // Draw logo
    const logo = await loadImg("img/logo.png");
    if (logo) {
      ctx.save();
      ctx.shadowColor = "rgba(61, 232, 255, 0.55)";
      ctx.shadowBlur = 40;
      ctx.drawImage(logo, (W - 250) / 2, 110, 250, 250);
      ctx.restore();
    }

    // Title
    ctx.textAlign = "center";
    const tagGrad = ctx.createLinearGradient(160, 0, W - 160, 0);
    tagGrad.addColorStop(0, "#3de8ff");
    tagGrad.addColorStop(0.5, "#ff4fd8");
    tagGrad.addColorStop(1, "#ffd34d");
    ctx.fillStyle = tagGrad;
    ctx.font = '900 78px "Orbitron", "Segoe UI", sans-serif';
    ctx.fillText(profile.tag, W / 2, 456);

    ctx.fillStyle = "#f5f3ff";
    ctx.font = '700 34px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(profile.bio, W / 2, 514);

    // Status badge
    roundRectPath(ctx, 275, 550, 530, 56, 28);
    ctx.fillStyle = "rgba(92, 255, 157, 0.14)";
    ctx.fill();
    ctx.strokeStyle = "rgba(92, 255, 157, 0.65)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#5cff9d";
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText("● ONLINE 9 AM – 12 AM IST", W / 2, 587);

    // Top Game IDs panel
    roundRectPath(ctx, 90, 650, W - 180, 600, 28);
    ctx.fillStyle = "rgba(15, 12, 34, 0.78)";
    ctx.fill();
    ctx.strokeStyle = "rgba(61, 232, 255, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#3de8ff";
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText("// TOP GAME IDS", 136, 712);

    const cardGames = [
      "Free Fire",
      "Clash of Clans",
      "BGMI",
      "Hill Climb Racing 2",
      "Roblox",
      "Fortnite",
      "GTA V",
    ]
      .map((name) => games.find((g) => g.name === name))
      .filter(Boolean);

    let y = 772;
    for (const g of cardGames) {
      ctx.fillStyle = g.accent || "#3de8ff";
      ctx.fillRect(136, y - 24, 6, 36);
      ctx.fillStyle = "#f5f3ff";
      ctx.font = '700 30px "Space Grotesk", system-ui, sans-serif';
      ctx.fillText(g.name, 160, y);
      ctx.textAlign = "right";
      ctx.fillStyle = "#c9bfe8";
      ctx.font = '700 26px "JetBrains Mono", monospace';
      const idStr = g.id.length > 22 ? g.id.slice(0, 20) + "…" : g.id;
      ctx.fillText(idStr, W - 136, y);
      ctx.textAlign = "left";
      y += 66;
    }

    // Battlestation Dual Rig panel
    const rigW = (W - 210) / 2;
    const drawRigBox = (x, title, line1, line2, color) => {
      roundRectPath(ctx, x, 1290, rigW, 210, 24);
      ctx.fillStyle = "rgba(18, 13, 40, 0.82)";
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = color;
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText(title, x + rigW / 2, 1344);
      ctx.fillStyle = "#ffffff";
      ctx.font = '800 30px "Orbitron", system-ui, sans-serif';
      ctx.fillText(line1, x + rigW / 2, 1404);
      ctx.fillStyle = "#c9bfe8";
      ctx.font = '600 22px "Space Grotesk", system-ui, sans-serif';
      ctx.fillText(line2, x + rigW / 2, 1456);
    };

    drawRigBox(90, "PC RIG // ₹1.50L", "Lenovo LOQ", "Ryzen 7 • RTX 3050 • 144Hz", "#3de8ff");
    drawRigBox(90 + rigW + 30, "MOBILE // ₹1L", "Galaxy S26", "Purple • Exynos 2600 (2nm)", "#b86bff");

    // Social handles footer
    roundRectPath(ctx, 90, 1546, W - 180, 190, 24);
    ctx.fillStyle = "rgba(15, 12, 34, 0.78)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 79, 216, 0.38)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#ff4fd8";
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText("// CONNECT & SQUAD UP", W / 2, 1598);

    ctx.fillStyle = "#f5f3ff";
    ctx.font = '700 26px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText("IG: @_achiluhh_   •   YT: @Mallu_univerzzz", W / 2, 1650);
    ctx.fillStyle = "#c9bfe8";
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillText("Discord: AslamDo4050A   •   Snap: aslamdo4050a", W / 2, 1696);

    ctx.fillStyle = "#8a80b0";
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText("ASLAMDO4050A // CYBER GAME CARD", W / 2, 1812);
  }

  $("open-share-btn").addEventListener("click", async () => {
    playSfx("open");
    await drawShareCard();
    if (!shareDialog.open) shareDialog.showModal();
  });
  $("share-regenerate-btn").addEventListener("click", drawShareCard);
  $("share-close").addEventListener("click", () => shareDialog.close());
  shareDialog.addEventListener("click", (e) => {
    if (e.target === shareDialog) shareDialog.close();
  });
  $("share-download-btn").addEventListener("click", () => {
    const a = document.createElement("a");
    a.download = `${profile.tag}_Story_Card.png`;
    a.href = shareCanvas.toDataURL("image/png");
    a.click();
    playSfx("copy");
    showToast("✓ Story card PNG downloaded!", "success");
  });
  $("share-copy-link-btn").addEventListener("click", () =>
    copyText(location.href.split("#")[0], "Page link copied")
  );

  // ---------- Fast 1.2s Skippable Boot Splash ----------
  const bootSplash = $("boot-splash");
  const bootBarFill = $("boot-bar-fill");
  let bootTimer = null;

  function dismissBoot() {
    if (bootTimer) {
      clearTimeout(bootTimer);
      bootTimer = null;
    }
    bootSplash.classList.add("done");
    setTimeout(() => {
      bootSplash.hidden = true;
    }, 380);
  }

  function runBootSplash(force = false) {
    if (!bootSplash) return;
    if (!force && !motionEnabled) return;
    if (!force) {
      try {
        if (sessionStorage.getItem("aslam_boot_seen") === "1") return;
        sessionStorage.setItem("aslam_boot_seen", "1");
      } catch {}
    }
    bootSplash.hidden = false;
    bootSplash.classList.remove("done");
    bootBarFill.style.width = "0%";
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        bootBarFill.style.width = "100%";
      });
    });
    bootTimer = setTimeout(dismissBoot, 1250);
  }

  $("boot-skip").addEventListener("click", dismissBoot);
  bootSplash.addEventListener("click", dismissBoot);
  $("replay-boot-btn").addEventListener("click", () => runBootSplash(true));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && bootSplash && !bootSplash.hidden) dismissBoot();
  });

  // Run splash on first load of session
  runBootSplash(false);

  // ---------- Background Music Mini-Player (Soft Autoplay + Upgraded Adjuster) ----------
  const playlist = data.music && data.music.length ? data.music : [];
  const beatsPlayer = $("beats-player");
  const bgAudio = $("bg-audio");
  const beatsToggle = $("beats-toggle");
  const beatsTitle = $("beats-title");
  const beatsTime = $("beats-time");
  const beatsSeek = $("beats-seek");
  const beatsPrev = $("beats-prev");
  const beatsNext = $("beats-next");
  const beatsMute = $("beats-mute");
  const beatsVol = $("beats-vol");
  const beatsVolPct = $("beats-vol-pct");
  const beatsCollapse = $("beats-collapse");

  const DEFAULT_LIGHT_VOL = 0.18;
  let trackIdx = 0;
  let beatsPlaying = false;
  let seeking = false;
  let userPaused = false;
  let savedVol = Number(loadPref("music_vol", String(DEFAULT_LIGHT_VOL)));
  if (!isFinite(savedVol) || savedVol < 0 || savedVol > 1) savedVol = DEFAULT_LIGHT_VOL;
  let prevUnmutedVol = savedVol > 0 ? savedVol : DEFAULT_LIGHT_VOL;

  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function updateVolUI() {
    const v = bgAudio.muted ? 0 : bgAudio.volume;
    beatsVol.value = v.toFixed(2);
    beatsVolPct.textContent = `${Math.round(v * 100)}%`;
    beatsMute.classList.toggle("muted", bgAudio.muted || v === 0);
    beatsMute.setAttribute("aria-pressed", bgAudio.muted || v === 0 ? "true" : "false");
    beatsMute.innerHTML = bgAudio.muted || v === 0 ? ICONS.soundOff : ICONS.soundOn;
  }

  function loadTrack(idx, autoPlay = false) {
    if (!playlist.length) return;
    trackIdx = (idx + playlist.length) % playlist.length;
    const t = playlist[trackIdx];
    bgAudio.src = t.src;
    bgAudio.loop = playlist.length === 1;
    bgAudio.volume = savedVol;
    beatsTitle.textContent = t.title || "Track " + (trackIdx + 1);
    beatsSeek.value = 0;
    beatsTime.textContent = "0:00";
    updateVolUI();
    if (autoPlay) {
      initVisualizer();
      bgAudio
        .play()
        .then(() => {
          beatsPlaying = true;
          setBeatsUI();
          startVizLoop();
        })
        .catch(() => {
          beatsPlaying = false;
          setBeatsUI();
        });
    }
  }

  function setBeatsUI() {
    beatsPlayer.classList.toggle("playing", beatsPlaying);
    beatsToggle.setAttribute("aria-pressed", beatsPlaying ? "true" : "false");
    beatsToggle.setAttribute("aria-label", beatsPlaying ? "Pause background music" : "Play background music");
    beatsToggle.innerHTML = beatsPlaying ? ICONS.pause : ICONS.play;
  }

  if (!playlist.length) {
    beatsPlayer.hidden = true;
  } else {
    const multi = playlist.length > 1;
    beatsPrev.hidden = !multi;
    beatsNext.hidden = !multi;
    loadTrack(0, false);

    bgAudio.addEventListener("timeupdate", () => {
      if (seeking || !bgAudio.duration) return;
      beatsSeek.value = (bgAudio.currentTime / bgAudio.duration) * 100;
      beatsTime.textContent = `${fmtTime(bgAudio.currentTime)} / ${fmtTime(bgAudio.duration)}`;
    });

    bgAudio.addEventListener("loadedmetadata", () => {
      beatsTime.textContent = `0:00 / ${fmtTime(bgAudio.duration)}`;
    });

    bgAudio.addEventListener("ended", () => {
      if (playlist.length > 1) loadTrack(trackIdx + 1, true);
    });

    bgAudio.addEventListener("play", () => {
      beatsPlaying = true;
      setBeatsUI();
      startVizLoop();
    });

    bgAudio.addEventListener("pause", () => {
      beatsPlaying = false;
      setBeatsUI();
    });

    beatsToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      if (bgAudio.paused) {
        userPaused = false;
        initVisualizer();
        bgAudio
          .play()
          .then(() => {
            beatsPlaying = true;
            setBeatsUI();
            startVizLoop();
          })
          .catch(() => showToast("Could not play audio file.", "warn"));
      } else {
        userPaused = true;
        bgAudio.pause();
        beatsPlaying = false;
        setBeatsUI();
      }
    });

    beatsPrev.addEventListener("click", () => {
      userPaused = false;
      loadTrack(trackIdx - 1, true);
    });
    beatsNext.addEventListener("click", () => {
      userPaused = false;
      loadTrack(trackIdx + 1, true);
    });

    beatsMute.addEventListener("click", () => {
      if (bgAudio.muted || bgAudio.volume === 0) {
        bgAudio.muted = false;
        bgAudio.volume = prevUnmutedVol || DEFAULT_LIGHT_VOL;
        savedVol = bgAudio.volume;
      } else {
        prevUnmutedVol = bgAudio.volume || DEFAULT_LIGHT_VOL;
        bgAudio.muted = true;
      }
      savePref("music_vol", savedVol.toFixed(2));
      updateVolUI();
    });

    beatsSeek.addEventListener("input", () => {
      seeking = true;
      if (bgAudio.duration) {
        const previewTime = (Number(beatsSeek.value) / 100) * bgAudio.duration;
        beatsTime.textContent = `${fmtTime(previewTime)} / ${fmtTime(bgAudio.duration)}`;
      }
    });
    beatsSeek.addEventListener("change", () => {
      if (bgAudio.duration) {
        bgAudio.currentTime = (Number(beatsSeek.value) / 100) * bgAudio.duration;
      }
      seeking = false;
    });

    beatsVol.addEventListener("input", () => {
      const v = Number(beatsVol.value);
      bgAudio.muted = v === 0;
      bgAudio.volume = v;
      savedVol = v;
      if (v > 0) prevUnmutedVol = v;
      savePref("music_vol", v.toFixed(2));
      updateVolUI();
    });

    beatsCollapse.addEventListener("click", () => {
      const collapsed = beatsPlayer.classList.toggle("collapsed");
      beatsCollapse.textContent = collapsed ? "+" : "−";
      beatsCollapse.setAttribute("aria-label", collapsed ? "Expand music player" : "Collapse music player");
    });

    // Soft Autoplay: try immediately on load, and unlock on first user interaction if blocked
    function tryAutoplay() {
      if (userPaused || !bgAudio.paused) return;
      bgAudio.volume = savedVol;
      bgAudio
        .play()
        .then(() => {
          beatsPlaying = true;
          setBeatsUI();
          detachUnlock();
        })
        .catch(() => {});
    }

    function unlockOnGesture(e) {
      if (e.target && e.target.closest && e.target.closest("#beats-toggle, #beats-mute")) return;
      if (userPaused) {
        detachUnlock();
        return;
      }
      initVisualizer();
      tryAutoplay();
    }

    function detachUnlock() {
      document.removeEventListener("pointerdown", unlockOnGesture);
      document.removeEventListener("keydown", unlockOnGesture);
    }

    setBeatsUI();
    updateVolUI();
    tryAutoplay();
    document.addEventListener("pointerdown", unlockOnGesture, { passive: true });
    document.addEventListener("keydown", unlockOnGesture, { passive: true });
  }

  // ---------- 1. Live Neon Accent Palette Picker ----------
  const palettes = data.palettes || [];
  const paletteBtn = $("palette-btn");
  const paletteMenu = $("palette-menu");
  let activeAccent = loadPref("accent", "cyber");

  function applyAccent(id) {
    activeAccent = id || "cyber";
    if (activeAccent === "cyber") {
      delete root.dataset.accent;
    } else {
      root.dataset.accent = activeAccent;
    }
    savePref("accent", activeAccent);
    if (paletteMenu) {
      paletteMenu.querySelectorAll(".palette-item").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.pid === activeAccent);
      });
    }
  }

  if (paletteBtn && paletteMenu && palettes.length) {
    paletteMenu.replaceChildren(
      ...palettes.map((p) =>
        el(
          "button",
          {
            type: "button",
            class: "palette-item" + (activeAccent === p.id ? " active" : ""),
            role: "menuitem",
            "data-pid": p.id,
            onclick: () => {
              applyAccent(p.id);
              playSfx("click");
              paletteMenu.hidden = true;
              paletteBtn.setAttribute("aria-expanded", "false");
              showToast(`Accent: ${p.name}`);
            },
          },
          [
            el("span", {
              class: "palette-swatch",
              style: `background:linear-gradient(135deg,${p.c1},${p.c2})`,
            }),
            el("span", { text: p.name }),
          ]
        )
      )
    );

    paletteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = paletteMenu.hidden;
      paletteMenu.hidden = !willOpen;
      paletteBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
    document.addEventListener("click", (e) => {
      if (!paletteMenu.hidden && !paletteMenu.contains(e.target) && e.target !== paletteBtn) {
        paletteMenu.hidden = true;
        paletteBtn.setAttribute("aria-expanded", "false");
      }
    });
    applyAccent(activeAccent);
  }

  // ---------- 2. Beat-Reactive Web Audio Visualizer ----------
  const vizRing = $("viz-ring");
  const vizBars = $("viz-bars");
  let vizCtx = null;
  let vizAnalyser = null;
  let vizData = null;
  let vizRaf = null;
  let vizConnected = false;

  function sizeVizBars() {
    if (!vizBars) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    vizBars.width = Math.floor(window.innerWidth * dpr);
    vizBars.height = Math.floor(76 * dpr);
  }
  sizeVizBars();
  window.addEventListener("resize", sizeVizBars);

  function initVisualizer() {
    if (vizConnected || !bgAudio) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      vizCtx = new AC();
      const src = vizCtx.createMediaElementSource(bgAudio);
      vizAnalyser = vizCtx.createAnalyser();
      vizAnalyser.fftSize = 128;
      vizAnalyser.smoothingTimeConstant = 0.78;
      src.connect(vizAnalyser);
      vizAnalyser.connect(vizCtx.destination);
      vizData = new Uint8Array(vizAnalyser.frequencyBinCount);
      vizConnected = true;
    } catch {
      // If browser blocks media source creation, leave audio working normally
      vizConnected = false;
    }
    if (vizCtx && vizCtx.state === "suspended") vizCtx.resume().catch(() => {});
  }

  function getThemeColors() {
    const cs = getComputedStyle(root);
    return {
      c1: cs.getPropertyValue("--neon-cyan").trim() || "#3de8ff",
      c2: cs.getPropertyValue("--neon-pink").trim() || "#ff4fd8",
    };
  }

  function drawVizFrame() {
    if (!vizAnalyser || !vizData || !motionEnabled) {
      if (vizRing) vizRing.getContext("2d").clearRect(0, 0, vizRing.width, vizRing.height);
      if (vizBars) vizBars.getContext("2d").clearRect(0, 0, vizBars.width, vizBars.height);
      vizRaf = null;
      return;
    }

    vizAnalyser.getByteFrequencyData(vizData);
    const { c1, c2 } = getThemeColors();

    // Draw Hero circular ring spectrum
    if (vizRing) {
      const ctx = vizRing.getContext("2d");
      const W = vizRing.width,
        H = vizRing.height,
        cx = W / 2,
        cy = H / 2,
        baseR = 78;
      ctx.clearRect(0, 0, W, H);
      const count = 48;
      for (let i = 0; i < count; i++) {
        const val = vizData[Math.floor((i / count) * (vizData.length * 0.75))] / 255;
        const len = 4 + val * 24;
        const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
        const x1 = cx + Math.cos(angle) * baseR;
        const y1 = cy + Math.sin(angle) * baseR;
        const x2 = cx + Math.cos(angle) * (baseR + len);
        const y2 = cy + Math.sin(angle) * (baseR + len);
        ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
        ctx.globalAlpha = 0.25 + val * 0.72;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Draw bottom edge spectrum bars
    if (vizBars) {
      const ctx = vizBars.getContext("2d");
      const W = vizBars.width,
        H = vizBars.height;
      ctx.clearRect(0, 0, W, H);
      const barCount = 52;
      const gap = W / barCount;
      const grad = ctx.createLinearGradient(0, H, 0, 0);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      ctx.fillStyle = grad;
      for (let i = 0; i < barCount; i++) {
        const val = vizData[Math.floor((i / barCount) * (vizData.length * 0.8))] / 255;
        const bh = Math.max(2, val * (H - 8));
        ctx.globalAlpha = 0.16 + val * 0.62;
        ctx.fillRect(i * gap + gap * 0.2, H - bh, gap * 0.6, bh);
      }
      ctx.globalAlpha = 1;
    }

    if (beatsPlaying && !bgAudio.paused) {
      vizRaf = requestAnimationFrame(drawVizFrame);
    } else {
      // Clear once after stopping
      if (vizRing) vizRing.getContext("2d").clearRect(0, 0, vizRing.width, vizRing.height);
      if (vizBars) vizBars.getContext("2d").clearRect(0, 0, vizBars.width, vizBars.height);
      vizRaf = null;
    }
  }

  function startVizLoop() {
    if (vizCtx && vizCtx.state === "suspended") vizCtx.resume().catch(() => {});
    if (vizRaf === null && vizConnected) vizRaf = requestAnimationFrame(drawVizFrame);
  }

  // ---------- 3. Achievements & Trophy Wall ----------
  const trophyGrid = $("trophy-grid");
  if (trophyGrid && data.achievements) {
    trophyGrid.replaceChildren(
      ...data.achievements.map((t) =>
        el("article", { class: "trophy-card reveal", style: `--t-accent:${t.accent || "#ffd34d"}` }, [
          el("div", { class: "trophy-top" }, [
            el("div", { class: "trophy-icon", "aria-hidden": "true", text: t.icon }),
            el("span", { class: "trophy-rarity", text: t.rarity }),
          ]),
          el("h3", { class: "trophy-title", text: t.title }),
          el("div", { class: "trophy-game", text: t.game }),
          el("p", { class: "trophy-detail", text: t.detail }),
        ])
      )
    );
  }

  // ---------- 4. Squad Challenge Form ----------
  const chForm = $("challenge-form");
  const chGame = $("ch-game");
  const chId = $("ch-id");
  const chMsg = $("ch-msg");
  if (chForm && chGame) {
    chGame.replaceChildren(...games.map((g) => el("option", { value: g.name, text: g.name })));

    function buildChallengeText() {
      const gameName = chGame.value || "a game";
      const theirId = chId.value.trim();
      const note = chMsg.value.trim();
      if (!theirId) {
        showToast("Please enter your in-game ID first!", "warn");
        chId.focus();
        return null;
      }
      return [
        `⚔️ Squad Challenge for ${profile.tag}!`,
        `🎮 Game: ${gameName}`,
        `🆔 My ID: ${theirId}`,
        note ? `💬 Note: ${note}` : null,
      ]
        .filter(Boolean)
        .join("\n");
    }

    chForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = buildChallengeText();
      if (!msg) return;
      const subject = encodeURIComponent(`Squad Challenge (${chGame.value}) — from ${chId.value.trim()}`);
      location.href = `mailto:${profile.contact}?subject=${subject}&body=${encodeURIComponent(msg)}`;
      showToast("Opening email app with your challenge!", "success");
    });

    $("ch-whatsapp-btn").addEventListener("click", () => {
      const msg = buildChallengeText();
      if (!msg) return;
      const waNum = socials.find((s) => s.name === "WhatsApp")?.phone || "";
      window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    });

    $("ch-copy-btn").addEventListener("click", () => {
      const msg = buildChallengeText();
      if (!msg) return;
      copyText(msg, "Challenge copied — paste it in Discord!");
    });
  }

  // ---------- 5. My Arcade Records Scoreboard (Bio Pack Removed) ----------
  function renderArcadeRecords() {
    const grid = $("records-grid");
    if (!grid) return;
    const dinoB = Number(loadPref("dino_best", "0")) || 0;
    const aimClassic = Number(loadPref("aim_best_classic", "0")) || 0;
    const aimTiny = Number(loadPref("aim_best_tiny", "0")) || 0;
    const aimSpeed = Number(loadPref("aim_best_speed", "0")) || 0;
    const reflexB = Number(loadPref("reflex_best", "0")) || 0;
    const penB = Number(loadPref("penalty_best", "0")) || 0;

    const rows = [
      { icon: "🦖", label: "Cyber Dino Jump", value: dinoB ? String(dinoB).padStart(5, "0") : "—" },
      { icon: "🎯", label: "Aim Classic (30s)", value: aimClassic ? `${aimClassic} hits` : "—" },
      { icon: "🔫", label: "Aim Tiny Flick", value: aimTiny ? `${aimTiny} hits` : "—" },
      { icon: "⏱️", label: "Aim Speed (15s)", value: aimSpeed ? `${aimSpeed} hits` : "—" },
      { icon: "⚡", label: "Reaction Test", value: reflexB ? `${reflexB} ms` : "—" },
      { icon: "⚽", label: "Penalty Shootout", value: penB ? `${penB} / 5` : "—" },
    ];

    grid.replaceChildren(
      ...rows.map((r) =>
        el("div", { class: "record-tile" }, [
          el("div", { class: "record-icon", "aria-hidden": "true", text: r.icon }),
          el("div", { class: "record-label", text: r.label }),
          el("div", { class: "record-val", text: r.value }),
        ])
      )
    );
  }
  renderArcadeRecords();

  const copyRecordsBtn = $("copy-records-btn");
  if (copyRecordsBtn) {
    copyRecordsBtn.addEventListener("click", () => {
      const dinoB = Number(loadPref("dino_best", "0")) || 0;
      const aimClassic = Number(loadPref("aim_best_classic", "0")) || 0;
      const aimTiny = Number(loadPref("aim_best_tiny", "0")) || 0;
      const aimSpeed = Number(loadPref("aim_best_speed", "0")) || 0;
      const reflexB = Number(loadPref("reflex_best", "0")) || 0;
      const penB = Number(loadPref("penalty_best", "0")) || 0;
      const text = [
        `🏆 ${profile.tag} — Arcade High Scores`,
        `🦖 Cyber Dino Jump: ${dinoB ? dinoB : "Not played yet"}`,
        `🎯 Aim Trainer: Classic ${aimClassic} | Tiny ${aimTiny} | Speed ${aimSpeed}`,
        `⚡ Reaction Test: ${reflexB ? reflexB + " ms" : "Not played yet"}`,
        `⚽ Penalty Shootout: ${penB ? penB + " / 5" : "Not played yet"}`,
      ].join("\n");
      copyText(text, "Arcade records copied!");
    });
  }

  // ---------- Live FPS / Resolution / Battery Telemetry Chip ----------
  const telChip = $("hud-telemetry");
  const telFps = $("tel-fps");
  const telRes = $("tel-res");
  const telBat = $("tel-bat");
  const telBatSep = $("tel-bat-sep");
  const telClose = $("tel-close");

  if (telChip) {
    function updateRes() {
      if (telRes) telRes.textContent = `${window.innerWidth}×${window.innerHeight}`;
    }
    updateRes();
    window.addEventListener("resize", updateRes);

    let fCount = 0;
    let fLast = performance.now();
    function fpsLoop(now) {
      fCount++;
      if (now - fLast >= 600) {
        const fps = Math.round((fCount * 1000) / (now - fLast));
        if (telFps) telFps.textContent = String(Math.min(240, fps));
        fCount = 0;
        fLast = now;
      }
      if (!telChip.hidden) requestAnimationFrame(fpsLoop);
    }
    requestAnimationFrame(fpsLoop);

    if (navigator.getBattery) {
      navigator
        .getBattery()
        .then((bat) => {
          function updateBat() {
            const pct = Math.round(bat.level * 100);
            telBat.textContent = `${bat.charging ? "⚡" : "🔋"} ${pct}%`;
            telBat.hidden = false;
            telBatSep.hidden = false;
          }
          updateBat();
          bat.addEventListener("levelchange", updateBat);
          bat.addEventListener("chargingchange", updateBat);
        })
        .catch(() => {});
    }

    telClose.addEventListener("click", () => {
      telChip.hidden = true;
    });
  }

  // ---------- Cyber Penalty Shootout Mini-Game ----------
  const penDialog = $("penalty-dialog");
  const penTitle = $("pen-title");
  const penBestEl = $("pen-best");
  const penDots = $("pen-dots");
  const penGoalsEl = $("pen-goals");
  const penCanvas = $("pen-canvas");
  const penZonesWrap = $("pen-zones");
  const penZoneBtns = [...document.querySelectorAll(".pen-zone")];
  const penBanner = $("pen-banner");
  const penHint = $("pen-hint");
  const penRestartBtn = $("pen-restart-btn");

  const PEN_TARGETS = [
    { x: 145, y: 84 },  // TL
    { x: 280, y: 84 },  // TC
    { x: 415, y: 84 },  // TR
    { x: 145, y: 158 }, // BL
    { x: 280, y: 158 }, // BC
    { x: 415, y: 158 }, // BR
  ];

  let penResults = [];
  let penGoals = 0;
  let penBusy = false;

  function renderPenBest() {
    const b = Number(loadPref("penalty_best", "0")) || 0;
    penBestEl.textContent = b > 0 ? `Personal Best: ${b} / 5` : "Best: —";
  }

  function renderPenDots() {
    penDots.replaceChildren(
      ...Array.from({ length: 5 }, (_, i) => {
        const res = penResults[i];
        return el("span", {
          class: "pen-dot" + (res === "goal" ? " goal" : res === "miss" ? " miss" : ""),
          text: res === "goal" ? "⚽" : res === "miss" ? "✕" : "",
        });
      })
    );
    penGoalsEl.textContent = String(penGoals);
  }

  function drawPenaltyPitch(ballX = 280, ballY = 286, ballR = 14, keeperX = 280, keeperY = 144) {
    if (!penCanvas) return;
    const ctx = penCanvas.getContext("2d");
    const W = penCanvas.width,
      H = penCanvas.height;
    ctx.clearRect(0, 0, W, H);

    // Night stadium sky + neon pitch
    const sky = ctx.createLinearGradient(0, 0, 0, 195);
    sky.addColorStop(0, "#09061d");
    sky.addColorStop(1, "#122a2a");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 195);

    const grass = ctx.createLinearGradient(0, 195, 0, H);
    grass.addColorStop(0, "#0c3d2c");
    grass.addColorStop(1, "#07211a");
    ctx.fillStyle = grass;
    ctx.fillRect(0, 195, W, H - 195);

    // Pitch lines
    ctx.strokeStyle = "rgba(92, 255, 157, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 195);
    ctx.lineTo(W, 195);
    ctx.stroke();
    ctx.strokeRect(110, 195, 340, 82);
    ctx.beginPath();
    ctx.arc(280, 286, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#5cff9d";
    ctx.fill();

    // Goal net frame
    const gx = 90,
      gy = 52,
      gw = 380,
      gh = 144;
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    for (let x = gx; x <= gx + gw; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x, gy + gh);
      ctx.stroke();
    }
    for (let y = gy; y <= gy + gh; y += 20) {
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx + gw, y);
      ctx.stroke();
    }

    ctx.strokeStyle = "#5cff9d";
    ctx.lineWidth = 5;
    ctx.shadowColor = "#5cff9d";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(gx, gy + gh);
    ctx.lineTo(gx, gy);
    ctx.lineTo(gx + gw, gy);
    ctx.lineTo(gx + gw, gy + gh);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Cyber Keeper
    ctx.save();
    ctx.fillStyle = "#ff4fd8";
    ctx.shadowColor = "#ff4fd8";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(keeperX, keeperY - 22, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(keeperX - 18, keeperY - 8, 36, 36);
    // Outstretched gloves
    ctx.fillStyle = "#3de8ff";
    ctx.fillRect(keeperX - 34, keeperY - 4, 14, 12);
    ctx.fillRect(keeperX + 20, keeperY - 4, 14, 12);
    ctx.restore();

    // Football
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "#3de8ff";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(ballX, ballY, ballR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0b071c";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function shootPenalty(zoneIdx) {
    if (penBusy || penResults.length >= 5) return;
    penBusy = true;
    penZoneBtns.forEach((b) => (b.disabled = true));
    penBanner.hidden = true;

    const target = PEN_TARGETS[zoneIdx];
    const keeperZone = Math.floor(Math.random() * 6);
    const keeperDest = PEN_TARGETS[keeperZone];
    const saved = keeperZone === zoneIdx;

    const t0 = performance.now();
    const dur = 420;
    function anim(now) {
      const p = Math.min((now - t0) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      const bx = 280 + (target.x - 280) * ease;
      const by = 286 + (target.y - 286) * ease - Math.sin(p * Math.PI) * 32;
      const br = 14 - 5 * ease;
      const kx = 280 + (keeperDest.x - 280) * ease;
      const ky = 144 + (keeperDest.y - 144) * ease * 0.45;
      drawPenaltyPitch(bx, by, br, kx, ky);
      if (p < 1) {
        requestAnimationFrame(anim);
      } else {
        penResults.push(saved ? "miss" : "goal");
        if (!saved) penGoals++;
        renderPenDots();
        penBanner.textContent = saved ? "SAVED!" : "GOAL! ⚽";
        penBanner.className = "pen-banner " + (saved ? "miss" : "goal");
        penBanner.hidden = false;
        playSfx(saved ? "click" : "copy");

        if (penResults.length >= 5) {
          const prev = Number(loadPref("penalty_best", "0")) || 0;
          if (penGoals > prev) {
            savePref("penalty_best", penGoals);
            renderPenBest();
          }
          renderArcadeRecords();
          penHint.textContent = `Full Time! You scored ${penGoals} / 5.`;
          penBusy = false;
        } else {
          setTimeout(() => {
            penBanner.hidden = true;
            drawPenaltyPitch();
            penZoneBtns.forEach((b) => (b.disabled = false));
            penBusy = false;
          }, 820);
        }
      }
    }
    requestAnimationFrame(anim);
  }

  function resetPenaltyMatch() {
    penResults = [];
    penGoals = 0;
    penBusy = false;
    penBanner.hidden = true;
    penHint.textContent = "Tap any glowing corner to fire your shot!";
    penZoneBtns.forEach((b) => (b.disabled = false));
    renderPenDots();
    renderPenBest();
    drawPenaltyPitch();
  }

  function openPenaltyGame(gameName = "") {
    penTitle.textContent = gameName ? `⚽ Penalties — ${gameName}` : "⚽ Cyber Penalty Shootout";
    resetPenaltyMatch();
    if (!penDialog.open) penDialog.showModal();
  }

  penZoneBtns.forEach((btn) =>
    btn.addEventListener("click", () => shootPenalty(Number(btn.dataset.zone)))
  );
  penRestartBtn.addEventListener("click", resetPenaltyMatch);
  $("open-penalty-btn").addEventListener("click", () => openPenaltyGame(""));
  $("pen-close").addEventListener("click", () => penDialog.close());
  penDialog.addEventListener("click", (e) => {
    if (e.target === penDialog) penDialog.close();
  });

  // ---------- 6. "What Should We Play?" Spin Wheel ----------
  const wheelDialog = $("wheel-dialog");
  const wheelCanvas = $("wheel-canvas");
  const wheelFilters = $("wheel-filters");
  const wheelResult = $("wheel-result");
  const wheelResName = $("wheel-res-name");
  const wheelCopyBtn = $("wheel-copy-btn");
  const wheelArtBtn = $("wheel-art-btn");

  let wheelPlatform = "all";
  let wheelPool = [...games];
  let wheelAngle = 0;
  let wheelSpinning = false;
  let lastWinner = null;

  function updateWheelPool() {
    wheelPool =
      wheelPlatform === "all"
        ? [...games]
        : games.filter((g) => (g.platforms || []).includes(wheelPlatform));
    if (!wheelPool.length) wheelPool = [...games];
    drawWheel();
  }

  function renderWheelFilters() {
    const opts = [
      { key: "all", label: "All (18)" },
      { key: "Mobile", label: "Mobile" },
      { key: "PC", label: "PC" },
      { key: "Console", label: "Console" },
    ];
    wheelFilters.replaceChildren(
      ...opts.map((o) =>
        el("button", {
          type: "button",
          class: "pill-btn" + (wheelPlatform === o.key ? " active" : ""),
          text: o.label,
          onclick: () => {
            if (wheelSpinning) return;
            wheelPlatform = o.key;
            wheelResult.hidden = true;
            renderWheelFilters();
            updateWheelPool();
          },
        })
      )
    );
  }

  function drawWheel() {
    if (!wheelCanvas) return;
    const ctx = wheelCanvas.getContext("2d");
    const W = wheelCanvas.width,
      H = wheelCanvas.height,
      cx = W / 2,
      cy = H / 2,
      R = W / 2 - 8;
    ctx.clearRect(0, 0, W, H);
    const n = wheelPool.length;
    const step = (Math.PI * 2) / n;

    wheelPool.forEach((g, i) => {
      const a0 = wheelAngle + i * step;
      const a1 = a0 + step;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, R, a0, a1);
      ctx.closePath();
      ctx.fillStyle = g.accent || (i % 2 ? "#3de8ff" : "#ff4fd8");
      ctx.globalAlpha = i % 2 === 0 ? 0.92 : 0.78;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#09061a";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a0 + step / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "#090617";
      ctx.font = `700 ${n > 14 ? 11 : 13}px "Space Grotesk", sans-serif`;
      const label = g.name.length > 15 ? g.name.slice(0, 14) + "…" : g.name;
      ctx.fillText(label, R - 14, 4);
      ctx.restore();
    });

    // Center hub
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fillStyle = "#0a071d";
    ctx.fill();
    ctx.strokeStyle = "#3de8ff";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function spinWheel() {
    if (wheelSpinning || !wheelPool.length) return;
    wheelSpinning = true;
    wheelResult.hidden = true;
    playSfx("open");

    const startAngle = wheelAngle;
    const spins = 5 + Math.random() * 3;
    const totalDelta = spins * Math.PI * 2 + Math.random() * Math.PI * 2;
    const dur = 3600;
    const t0 = performance.now();

    function frame(now) {
      const p = Math.min((now - t0) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      wheelAngle = startAngle + totalDelta * ease;
      drawWheel();
      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        wheelSpinning = false;
        const step = (Math.PI * 2) / wheelPool.length;
        // Top pointer is at -PI/2
        const rel = ((-Math.PI / 2 - wheelAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const winIdx = Math.floor(rel / step) % wheelPool.length;
        lastWinner = wheelPool[winIdx];
        wheelResName.textContent = lastWinner.name;
        const active = getGameStatus(lastWinner) === "active";
        wheelCopyBtn.hidden = !active;
        wheelResult.hidden = false;
        playSfx("copy");
      }
    }
    requestAnimationFrame(frame);
  }

  $("open-wheel-btn").addEventListener("click", () => {
    renderWheelFilters();
    updateWheelPool();
    wheelResult.hidden = true;
    if (!wheelDialog.open) wheelDialog.showModal();
  });
  $("wheel-spin-btn").addEventListener("click", spinWheel);
  $("wheel-close").addEventListener("click", () => wheelDialog.close());
  wheelDialog.addEventListener("click", (e) => {
    if (e.target === wheelDialog) wheelDialog.close();
  });
  wheelCopyBtn.addEventListener("click", () => {
    if (lastWinner && getGameStatus(lastWinner) === "active") {
      copyText(lastWinner.id, `${lastWinner.name} ID copied!`);
    }
  });
  wheelArtBtn.addEventListener("click", () => {
    if (!lastWinner) return;
    wheelDialog.close();
    openLightbox(lastWinner.name, normalizeGalleryItems(lastWinner), 0);
  });

  // ---------- 7. Esports Reaction Time Mini-Game ----------
  const reflexDialog = $("reflex-dialog");
  const reflexPad = $("reflex-pad");
  const reflexIcon = $("reflex-icon");
  const reflexMain = $("reflex-main");
  const reflexSub = $("reflex-sub");
  const reflexRank = $("reflex-rank");
  const reflexBest = $("reflex-best");

  let reflexState = "idle"; // idle | waiting | go | early | done
  let reflexTimer = null;
  let reflexStart = 0;
  let bestMs = Number(loadPref("reflex_best", "0")) || 0;

  function renderBest() {
    reflexBest.textContent = bestMs > 0 ? `Personal Best: ${bestMs} ms` : "Best: —";
  }
  renderBest();

  function getReflexRank(ms) {
    if (ms < 180) return "🏆 PRO REFLEX (< 180 ms)";
    if (ms < 230) return "🔥 RADIANT READY (< 230 ms)";
    if (ms < 300) return "⚡ CLUTCH PLAYER (< 300 ms)";
    return "🎮 WARM UP — Try again!";
  }

  function setReflexUI(state, icon, main, sub, rank = "") {
    reflexState = state;
    reflexPad.className = "reflex-pad state-" + state;
    reflexIcon.textContent = icon;
    reflexMain.textContent = main;
    reflexSub.textContent = sub;
    reflexRank.textContent = rank;
  }

  reflexPad.addEventListener("click", () => {
    if (reflexState === "idle" || reflexState === "done" || reflexState === "early") {
      setReflexUI("waiting", "⏳", "Wait for Green…", "Hold your click until the pad flashes green");
      const delay = 1400 + Math.random() * 2600;
      reflexTimer = setTimeout(() => {
        reflexStart = performance.now();
        setReflexUI("go", "🟢", "CLICK NOW!", "GO! GO! GO!");
      }, delay);
    } else if (reflexState === "waiting") {
      clearTimeout(reflexTimer);
      setReflexUI("early", "⚠️", "Too Soon!", "Wait for green — click to retry", "False start!");
    } else if (reflexState === "go") {
      const ms = Math.round(performance.now() - reflexStart);
      if (bestMs === 0 || ms < bestMs) {
        bestMs = ms;
        savePref("reflex_best", bestMs);
        renderBest();
        renderArcadeRecords();
      }
      playSfx("copy");
      setReflexUI("done", "⚡", `${ms} ms`, "Click anywhere on the pad to play again", getReflexRank(ms));
    }
  });

  $("open-reflex-btn").addEventListener("click", () => {
    clearTimeout(reflexTimer);
    renderBest();
    setReflexUI("idle", "⚡", "Click to Start", "Tap the instant this box flashes GREEN");
    if (!reflexDialog.open) reflexDialog.showModal();
  });
  $("reflex-close").addEventListener("click", () => {
    clearTimeout(reflexTimer);
    reflexDialog.close();
  });
  reflexDialog.addEventListener("close", () => clearTimeout(reflexTimer));
  reflexDialog.addEventListener("click", (e) => {
    if (e.target === reflexDialog) reflexDialog.close();
  });
  $("reflex-reset-btn").addEventListener("click", () => {
    bestMs = 0;
    savePref("reflex_best", "0");
    renderBest();
    showToast("Best score reset");
  });

  // ---------- Cyber Aim Trainer / Flick Shooter Mini-Game ----------
  const aimDialog = $("aim-dialog");
  const aimTitle = $("aim-title");
  const aimBestEl = $("aim-best");
  const aimScoreEl = $("aim-score");
  const aimAccEl = $("aim-acc");
  const aimStreakEl = $("aim-streak");
  const aimTimeEl = $("aim-time");
  const aimArena = $("aim-arena");
  const aimOverlay = $("aim-overlay");
  const aimOvTitle = $("aim-ov-title");
  const aimOvSub = $("aim-ov-sub");
  const aimStartBtn = $("aim-start-btn");
  const aimModeBtns = [...document.querySelectorAll("#aim-modes .pill-btn")];

  const AIM_MODES = {
    classic: { duration: 30, size: 54, label: "Classic" },
    tiny: { duration: 30, size: 32, label: "Tiny Flick" },
    speed: { duration: 15, size: 46, label: "Speed" },
  };

  let aimMode = "classic";
  let aimRunning = false;
  let aimScore = 0;
  let aimShots = 0;
  let aimStreak = 0;
  let aimBestStreak = 0;
  let aimTimeLeft = 30;
  let aimTimer = null;
  let aimTarget = null;
  let aimTargetSpawnedAt = 0;
  let aimHitTimes = [];

  function aimBestKey() {
    return "aim_best_" + aimMode;
  }

  function renderAimBest() {
    const b = Number(loadPref(aimBestKey(), "0")) || 0;
    aimBestEl.textContent = b > 0 ? `Best (${AIM_MODES[aimMode].label}): ${b} hits` : "Personal Best: —";
  }

  function stopAimRound(showSummary = false) {
    aimRunning = false;
    clearInterval(aimTimer);
    aimTimer = null;
    if (aimTarget) {
      aimTarget.remove();
      aimTarget = null;
    }
    if (showSummary) {
      const acc = aimShots ? Math.round((aimScore / aimShots) * 100) : 0;
      const avg = aimHitTimes.length
        ? Math.round(aimHitTimes.reduce((a, b) => a + b, 0) / aimHitTimes.length)
        : 0;
      const prevBest = Number(loadPref(aimBestKey(), "0")) || 0;
      const isNew = aimScore > prevBest;
      if (isNew) {
        savePref(aimBestKey(), aimScore);
        renderArcadeRecords();
      }
      renderAimBest();
      const rank =
        aimScore >= 40 ? "AIMBOT TIER" : aimScore >= 28 ? "RADIANT FLICK" : aimScore >= 18 ? "CLUTCH READY" : "WARM UP";
      aimOvTitle.textContent = isNew ? `🏆 NEW BEST: ${aimScore} Hits!` : `Round Over: ${aimScore} Hits`;
      aimOvSub.textContent = `${rank} • Accuracy ${acc}% • Max Streak ${aimBestStreak}${avg ? ` • Avg ${avg} ms` : ""}`;
      aimStartBtn.textContent = "↻ Play Again";
      aimOverlay.hidden = false;
      playSfx("copy");
    }
  }

  function spawnAimTarget() {
    if (!aimRunning) return;
    if (aimTarget) aimTarget.remove();
    const cfg = AIM_MODES[aimMode];
    const w = aimArena.clientWidth || 600;
    const h = aimArena.clientHeight || 360;
    const pad = cfg.size / 2 + 12;
    const x = pad + Math.random() * Math.max(10, w - pad * 2);
    const y = pad + Math.random() * Math.max(10, h - pad * 2);

    const t = el("button", {
      type: "button",
      class: "aim-target",
      "aria-label": "Hit target",
      style: `left:${x}px;top:${y}px;width:${cfg.size}px;height:${cfg.size}px`,
    });

    t.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (!aimRunning) return;
      const rt = Math.round(performance.now() - aimTargetSpawnedAt);
      aimHitTimes.push(rt);
      aimScore++;
      aimShots++;
      aimStreak++;
      if (aimStreak > aimBestStreak) aimBestStreak = aimStreak;
      aimScoreEl.textContent = String(aimScore);
      aimStreakEl.textContent = String(aimStreak);
      aimAccEl.textContent = `${Math.round((aimScore / aimShots) * 100)}%`;

      const burst = el("span", { class: "aim-burst", style: `left:${x}px;top:${y}px` });
      aimArena.append(burst);
      setTimeout(() => burst.remove(), 340);

      playSfx("click");
      spawnAimTarget();
    });

    aimTarget = t;
    aimTargetSpawnedAt = performance.now();
    aimArena.append(t);
  }

  aimArena.addEventListener("pointerdown", (e) => {
    if (!aimRunning || e.target === aimTarget || aimOverlay.contains(e.target)) return;
    aimShots++;
    aimStreak = 0;
    aimStreakEl.textContent = "0";
    aimAccEl.textContent = `${Math.round((aimScore / aimShots) * 100)}%`;
    aimArena.classList.add("miss");
    setTimeout(() => aimArena.classList.remove("miss"), 120);
  });

  function startAimRound() {
    stopAimRound(false);
    const cfg = AIM_MODES[aimMode];
    aimScore = 0;
    aimShots = 0;
    aimStreak = 0;
    aimBestStreak = 0;
    aimHitTimes = [];
    aimTimeLeft = cfg.duration;
    aimScoreEl.textContent = "0";
    aimAccEl.textContent = "100%";
    aimStreakEl.textContent = "0";
    aimTimeEl.textContent = `${aimTimeLeft}s`;
    aimOverlay.hidden = true;
    aimRunning = true;
    spawnAimTarget();

    aimTimer = setInterval(() => {
      aimTimeLeft--;
      aimTimeEl.textContent = `${Math.max(0, aimTimeLeft)}s`;
      if (aimTimeLeft <= 0) stopAimRound(true);
    }, 1000);
  }

  function openAimTrainer(gameName = "") {
    stopAimRound(false);
    aimTitle.textContent = gameName ? `🎯 Aim Trainer — ${gameName}` : "🎯 Cyber Aim Trainer";
    renderAimBest();
    aimOvTitle.textContent = "Ready to Flick?";
    aimOvSub.textContent = "Click the glowing neon targets as fast and accurately as you can!";
    aimStartBtn.textContent = "🎯 Start Round";
    aimOverlay.hidden = false;
    if (!aimDialog.open) aimDialog.showModal();
  }

  aimModeBtns.forEach((btn) =>
    btn.addEventListener("click", () => {
      if (aimRunning) return;
      aimMode = btn.dataset.mode;
      aimModeBtns.forEach((b) => b.classList.toggle("active", b === btn));
      aimTimeEl.textContent = `${AIM_MODES[aimMode].duration}s`;
      renderAimBest();
    })
  );

  $("open-aim-btn").addEventListener("click", () => openAimTrainer(""));
  aimStartBtn.addEventListener("click", startAimRound);
  $("aim-close").addEventListener("click", () => {
    stopAimRound(false);
    aimDialog.close();
  });
  aimDialog.addEventListener("close", () => stopAimRound(false));
  aimDialog.addEventListener("click", (e) => {
    if (e.target === aimDialog) aimDialog.close();
  });

  // ---------- Cyber Dino Jump Arcade Game ----------
  const dinoCanvas = $("dino-canvas");
  const dinoOverlay = $("dino-overlay");
  const dinoOvTitle = $("dino-ov-title");
  const dinoOvSub = $("dino-ov-sub");
  const dinoStartBtn = $("dino-start-btn");
  const dinoScoreEl = $("dino-score");
  const dinoBestEl = $("dino-best");
  const dinoSpeedEl = $("dino-speed");
  const dinoJumpBtn = $("dino-jump-btn");
  const dinoDuckBtn = $("dino-duck-btn");

  if (dinoCanvas) {
    const dCtx = dinoCanvas.getContext("2d");
    const DW = dinoCanvas.width; // 900
    const DH = dinoCanvas.height; // 240
    const GROUND_Y = 200;

    let dinoRunning = false;
    let dinoRaf = null;
    let dinoScore = 0;
    let dinoBest = Number(loadPref("dino_best", "0")) || 0;
    let dinoSpeed = 6.2;
    let dinoFrame = 0;
    let dinoSpawnTimer = 60;
    let dinoDucking = false;
    let dinoObstacles = [];
    let dinoParticles = [];

    const dino = { x: 84, y: GROUND_Y, w: 38, h: 46, vy: 0, onGround: true };

    function fmtScore(n) {
      return String(Math.floor(n)).padStart(5, "0");
    }

    function updateDinoHud() {
      dinoScoreEl.textContent = fmtScore(dinoScore);
      dinoBestEl.textContent = fmtScore(dinoBest);
      dinoSpeedEl.textContent = (dinoSpeed / 6.2).toFixed(1) + "×";
    }
    updateDinoHud();

    function spawnDinoDust(x, y, color, count = 6) {
      for (let i = 0; i < count; i++) {
        dinoParticles.push({
          x,
          y,
          vx: -1.5 - Math.random() * 2.5,
          vy: -0.8 - Math.random() * 2.8,
          r: 2 + Math.random() * 2.2,
          life: 1,
          color,
        });
      }
    }

    function dinoJump() {
      if (!dinoRunning) return;
      if (dino.onGround) {
        dino.vy = -12.6;
        dino.onGround = false;
        const { c1 } = getThemeColors();
        spawnDinoDust(dino.x + 12, GROUND_Y, c1, 7);
        playSfx("click");
      }
    }

    function resetDinoGame() {
      dinoScore = 0;
      dinoSpeed = 6.2;
      dinoFrame = 0;
      dinoSpawnTimer = 55;
      dinoDucking = false;
      dinoObstacles = [];
      dinoParticles = [];
      dino.y = GROUND_Y;
      dino.vy = 0;
      dino.onGround = true;
      dinoRunning = true;
      dinoOverlay.hidden = true;
      updateDinoHud();
      dinoCanvas.focus({ preventScroll: true });
      if (dinoRaf) cancelAnimationFrame(dinoRaf);
      dinoRaf = requestAnimationFrame(stepDino);
    }

    function endDinoGame() {
      dinoRunning = false;
      const finalScore = Math.floor(dinoScore);
      const isNew = finalScore > dinoBest;
      if (isNew) {
        dinoBest = finalScore;
        savePref("dino_best", dinoBest);
        renderArcadeRecords();
      }
      updateDinoHud();
      spawnDinoDust(dino.x + 20, dino.y - 20, "#ff4655", 16);
      drawDinoScene();
      dinoOvTitle.textContent = isNew ? `🏆 NEW BEST: ${fmtScore(finalScore)}` : `Game Over • ${fmtScore(finalScore)}`;
      dinoOvSub.textContent = "Press Space or tap Start to run again!";
      dinoStartBtn.textContent = "↻ Play Again";
      dinoOverlay.hidden = false;
      playSfx("copy");
    }

    function spawnObstacle() {
      const canFly = dinoScore > 120;
      if (canFly && Math.random() < 0.28) {
        const heights = [GROUND_Y - 34, GROUND_Y - 62];
        dinoObstacles.push({
          type: "fly",
          x: DW + 24,
          y: heights[Math.floor(Math.random() * heights.length)],
          w: 38,
          h: 22,
        });
      } else {
        const kind = Math.random();
        const w = kind < 0.35 ? 20 : kind < 0.72 ? 32 : 42;
        const h = kind < 0.35 ? 36 : kind < 0.72 ? 44 : 30;
        dinoObstacles.push({
          type: "spike",
          x: DW + 20,
          y: GROUND_Y,
          w,
          h,
        });
      }
    }

    function drawDinoScene() {
      const { c1, c2 } = getThemeColors();
      dCtx.clearRect(0, 0, DW, DH);

      // Night cyber sky gradient
      const sky = dCtx.createLinearGradient(0, 0, 0, DH);
      sky.addColorStop(0, "#070516");
      sky.addColorStop(1, "#140b2e");
      dCtx.fillStyle = sky;
      dCtx.fillRect(0, 0, DW, DH);

      // Subtle horizon grid lines
      dCtx.strokeStyle = "rgba(61, 232, 255, 0.08)";
      dCtx.lineWidth = 1;
      const gridShift = (dinoFrame * dinoSpeed * 0.6) % 48;
      for (let x = -gridShift; x < DW; x += 48) {
        dCtx.beginPath();
        dCtx.moveTo(x, GROUND_Y);
        dCtx.lineTo(x - 18, DH);
        dCtx.stroke();
      }
      dCtx.beginPath();
      dCtx.moveTo(0, GROUND_Y);
      dCtx.lineTo(DW, GROUND_Y);
      dCtx.strokeStyle = c1;
      dCtx.lineWidth = 2.5;
      dCtx.shadowColor = c1;
      dCtx.shadowBlur = 12;
      dCtx.stroke();
      dCtx.shadowBlur = 0;

      // Ground dots
      dCtx.fillStyle = c2;
      const dotShift = (dinoFrame * dinoSpeed) % 64;
      for (let x = -dotShift; x < DW; x += 64) {
        dCtx.globalAlpha = 0.45;
        dCtx.fillRect(x, GROUND_Y + 12, 16, 2.5);
        dCtx.fillRect(x + 30, GROUND_Y + 24, 9, 2);
      }
      dCtx.globalAlpha = 1;

      // Draw Obstacles
      for (const o of dinoObstacles) {
        if (o.type === "spike") {
          dCtx.fillStyle = c2;
          dCtx.shadowColor = c2;
          dCtx.shadowBlur = 12;
          // Draw cluster of glowing cyber crystals/spikes
          const cols = o.w > 36 ? 3 : o.w > 25 ? 2 : 1;
          const cw = o.w / cols;
          for (let i = 0; i < cols; i++) {
            const sx = o.x + i * cw;
            const sh = o.h * (i === 1 ? 1.08 : 0.88);
            dCtx.beginPath();
            dCtx.moveTo(sx, GROUND_Y);
            dCtx.lineTo(sx + cw / 2, GROUND_Y - sh);
            dCtx.lineTo(sx + cw, GROUND_Y);
            dCtx.closePath();
            dCtx.fill();
          }
          dCtx.shadowBlur = 0;
        } else {
          // Cyber Pterodactyl / Flyer
          const wingY = Math.sin(dinoFrame * 0.32) * 8;
          dCtx.fillStyle = "#ffd34d";
          dCtx.shadowColor = "#ffd34d";
          dCtx.shadowBlur = 10;
          dCtx.beginPath();
          dCtx.moveTo(o.x, o.y);
          dCtx.lineTo(o.x + o.w * 0.5, o.y - 8 + wingY);
          dCtx.lineTo(o.x + o.w, o.y + 4);
          dCtx.lineTo(o.x + o.w * 0.45, o.y + 12);
          dCtx.closePath();
          dCtx.fill();
          dCtx.shadowBlur = 0;
        }
      }

      // Draw Cyber T-Rex
      const dh = dinoDucking && dino.onGround ? 28 : dino.h;
      const dw = dinoDucking && dino.onGround ? 48 : dino.w;
      const dx = dino.x;
      const dy = dino.y - dh;

      dCtx.fillStyle = c1;
      dCtx.shadowColor = c1;
      dCtx.shadowBlur = 14;
      // Body
      dCtx.fillRect(dx + 4, dy + (dinoDucking && dino.onGround ? 6 : 12), dw - 10, dh - 16);
      // Head
      dCtx.fillRect(dx + dw - 20, dy, 22, dinoDucking && dino.onGround ? 14 : 18);
      // Tail
      dCtx.beginPath();
      dCtx.moveTo(dx + 6, dy + 16);
      dCtx.lineTo(dx - 10, dy + 10);
      dCtx.lineTo(dx + 6, dy + 28);
      dCtx.closePath();
      dCtx.fill();
      dCtx.shadowBlur = 0;

      // Glowing visor eye
      dCtx.fillStyle = "#070514";
      dCtx.fillRect(dx + dw - 9, dy + 4, 8, 5);
      dCtx.fillStyle = "#ffffff";
      dCtx.fillRect(dx + dw - 5, dy + 5, 3, 3);

      // Animated legs
      dCtx.fillStyle = c1;
      const legSwap = dino.onGround ? Math.floor(dinoFrame / 5) % 2 : 0;
      const legY = dino.y - 8;
      dCtx.fillRect(dx + 10, legY - (legSwap ? 4 : 0), 7, legSwap ? 8 : 8);
      dCtx.fillRect(dx + 22, legY - (!legSwap ? 4 : 0), 7, !legSwap ? 8 : 8);

      // Particles
      for (const p of dinoParticles) {
        dCtx.globalAlpha = Math.max(0, p.life);
        dCtx.fillStyle = p.color;
        dCtx.beginPath();
        dCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        dCtx.fill();
      }
      dCtx.globalAlpha = 1;
    }

    function stepDino() {
      if (!dinoRunning) return;
      dinoFrame++;
      dinoScore += 0.18 * (dinoSpeed / 6.2);
      dinoSpeed = Math.min(13.6, 6.2 + dinoScore * 0.0045);

      // Gravity + duck fast-fall
      const grav = dinoDucking && !dino.onGround ? 1.45 : 0.68;
      dino.vy += grav;
      dino.y += dino.vy;
      if (dino.y >= GROUND_Y) {
        if (!dino.onGround) {
          const { c1 } = getThemeColors();
          spawnDinoDust(dino.x + 14, GROUND_Y, c1, 5);
        }
        dino.y = GROUND_Y;
        dino.vy = 0;
        dino.onGround = true;
      }

      // Spawn obstacles
      dinoSpawnTimer--;
      if (dinoSpawnTimer <= 0) {
        spawnObstacle();
        const minGap = Math.max(38, 78 - dinoSpeed * 2.8);
        dinoSpawnTimer = minGap + Math.random() * 44;
      }

      // Move obstacles & collision check (forgiving hitbox)
      const dh = dinoDucking && dino.onGround ? 28 : dino.h;
      const dw = dinoDucking && dino.onGround ? 44 : dino.w;
      const pLeft = dino.x + 7;
      const pRight = dino.x + dw - 6;
      const pTop = dino.y - dh + 6;
      const pBot = dino.y - 3;

      for (const o of dinoObstacles) {
        o.x -= dinoSpeed;
        const oLeft = o.x + 4;
        const oRight = o.x + o.w - 4;
        const oTop = o.type === "spike" ? GROUND_Y - o.h + 6 : o.y - 6;
        const oBot = o.type === "spike" ? GROUND_Y : o.y + o.h - 8;

        if (pRight > oLeft && pLeft < oRight && pBot > oTop && pTop < oBot) {
          endDinoGame();
          return;
        }
      }
      dinoObstacles = dinoObstacles.filter((o) => o.x + o.w > -20);

      // Particles
      for (const p of dinoParticles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.life -= 0.045;
      }
      dinoParticles = dinoParticles.filter((p) => p.life > 0);

      if (dinoFrame % 4 === 0) updateDinoHud();
      drawDinoScene();
      dinoRaf = requestAnimationFrame(stepDino);
    }

    // Controls
    dinoStartBtn.addEventListener("click", resetDinoGame);
    dinoCanvas.addEventListener("pointerdown", () => {
      if (!dinoRunning) resetDinoGame();
      else dinoJump();
    });
    dinoJumpBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (!dinoRunning) resetDinoGame();
      else dinoJump();
    });
    dinoDuckBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      dinoDucking = true;
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) =>
      dinoDuckBtn.addEventListener(ev, () => (dinoDucking = false))
    );

    document.addEventListener("keydown", (e) => {
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
      if (typing || document.querySelector("dialog[open]")) return;
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        if (dinoRunning) {
          e.preventDefault();
          dinoJump();
        }
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        if (dinoRunning) {
          e.preventDefault();
          dinoDucking = true;
        }
      }
    });
    document.addEventListener("keyup", (e) => {
      if (e.code === "ArrowDown" || e.code === "KeyS") dinoDucking = false;
    });

    // Draw initial idle frame
    drawDinoScene();
  }

  // ---------- 8. Subtle Click-Burst Neon Sparks ----------
  const fxCanvas = $("fx-canvas");
  let particles = [];
  let fxRaf = null;

  function sizeFxCanvas() {
    if (!fxCanvas) return;
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }
  sizeFxCanvas();
  window.addEventListener("resize", sizeFxCanvas);

  function renderSparks() {
    if (!fxCanvas) return;
    const ctx = fxCanvas.getContext("2d");
    ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    particles = particles.filter((p) => p.life > 0);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= 0.04;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (particles.length) {
      fxRaf = requestAnimationFrame(renderSparks);
    } else {
      ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      fxRaf = null;
    }
  }

  document.addEventListener("pointerdown", (e) => {
    if (!motionEnabled || !fxCanvas || matchMedia("(pointer: coarse)").matches) return;
    const { c1, c2 } = getThemeColors();
    for (let i = 0; i < 9; i++) {
      const a = (Math.PI * 2 * i) / 9 + Math.random() * 0.4;
      const spd = 2.2 + Math.random() * 3.4;
      particles.push({
        x: e.clientX,
        y: e.clientY,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 2 + Math.random() * 2,
        life: 1,
        color: i % 2 === 0 ? c1 : c2,
      });
    }
    if (fxRaf === null) fxRaf = requestAnimationFrame(renderSparks);
  });

  // ---------- Storefront / Marketplace (#store) ----------
  const STORE_DRAFTS_KEY = "store_drafts";
  const STORE_CATS = ["All", "Gaming Gear", "Digital / In-Game", "Merch", "Accessories", "Other"];

  const storeGrid = $("store-grid");
  const storeFilters = $("store-filters");
  const storeSearch = $("store-search");
  const storeSort = $("store-sort");
  const storeCountBadge = $("store-count-badge");
  const storeSellerToggle = $("store-seller-toggle");
  const listDialog = $("list-item-dialog");
  const listForm = $("list-item-form");
  const listTitleHeading = $("list-item-title");
  const liTitle = $("li-title");
  const liCat = $("li-cat");
  const liPrice = $("li-price");
  const liStatus = $("li-status");
  const liFeatured = $("li-featured");
  const liDesc = $("li-desc");
  const liImg = $("li-img");
  const liFile = $("li-file");
  const buyDialog = $("buy-dialog");
  const buyTitle = $("buy-title");
  const buyPrice = $("buy-price");
  const buySummary = $("buy-summary");
  const buyNote = $("buy-note");

  let storeDrafts = [];
  try {
    storeDrafts = JSON.parse(loadPref(STORE_DRAFTS_KEY, "[]")) || [];
    if (!Array.isArray(storeDrafts)) storeDrafts = [];
  } catch {
    storeDrafts = [];
  }

  let storeCat = "All";
  let storeQuery = "";
  let storeSortMode = "default";
  let sellerMode = false;
  let editingDraftId = null;
  let uploadedImgData = "";
  let activeBuyItem = null;

  function saveDrafts() {
    savePref(STORE_DRAFTS_KEY, JSON.stringify(storeDrafts));
  }

  function getAllStoreItems() {
    const base = (data.store || []).map((item) => ({ ...item, _isDraft: false }));
    const drafts = storeDrafts.map((item) => ({ ...item, _isDraft: true }));
    return [...drafts, ...base];
  }

  function formatINR(num) {
    const n = Number(num) || 0;
    return "₹" + n.toLocaleString("en-IN");
  }

  function renderStoreFilters() {
    storeFilters.replaceChildren(
      ...STORE_CATS.map((cat) =>
        el("button", {
          type: "button",
          class: "pill-btn" + (storeCat === cat ? " active" : ""),
          text: cat,
          onclick: () => {
            storeCat = cat;
            renderStoreFilters();
            renderStore();
          },
        })
      )
    );
  }

  function openBuyModal(item) {
    activeBuyItem = item;
    buyTitle.textContent = item.title;
    buyPrice.textContent = `${formatINR(item.price)} • ${item.status || "In Stock"}`;
    buySummary.textContent = item.description || `${item.category || "Store item"} listed by ${profile.tag}.`;
    buyNote.value = "";
    if (!buyDialog.open) buyDialog.showModal();
  }

  function buildOrderMessage() {
    if (!activeBuyItem) return "";
    const note = buyNote.value.trim();
    return [
      `🛒 Store Order / Inquiry — ${profile.tag}`,
      `📦 Item: ${activeBuyItem.title}`,
      `💰 Price: ${formatINR(activeBuyItem.price)}`,
      `📂 Category: ${activeBuyItem.category}`,
      note ? `💬 Note: ${note}` : null,
    ]
      .filter(Boolean)
      .join("\n");
  }

  function openListModal(draft = null) {
    editingDraftId = draft ? draft.id : null;
    uploadedImgData = "";
    liFile.value = "";
    listTitleHeading.textContent = draft ? "Edit Listing" : "List New Item";
    liTitle.value = draft ? draft.title : "";
    liCat.value = draft ? draft.category : "Gaming Gear";
    liPrice.value = draft ? draft.price : "";
    liStatus.value = draft ? draft.status : "In Stock";
    liFeatured.checked = Boolean(draft && draft.featured);
    liDesc.value = draft ? draft.description || "" : "";
    liImg.value = draft && draft.image && !draft.image.startsWith("data:") ? draft.image : "";
    if (draft && draft.image && draft.image.startsWith("data:")) uploadedImgData = draft.image;
    if (!listDialog.open) listDialog.showModal();
  }

  function renderStore() {
    if (!storeGrid) return;
    const all = getAllStoreItems();
    storeCountBadge.textContent = `${all.length} ${all.length === 1 ? "Item" : "Items"} Listed`;

    let list = all.filter((item) => {
      if (storeCat !== "All" && item.category !== storeCat) return false;
      if (storeQuery) {
        const hay = `${item.title} ${item.category} ${item.description || ""}`.toLowerCase();
        if (!hay.includes(storeQuery.toLowerCase())) return false;
      }
      return true;
    });

    if (storeSortMode === "low") list.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    else if (storeSortMode === "high") list.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    else list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

    if (!list.length) {
      storeGrid.replaceChildren(
        el("div", { class: "hud-panel store-empty" }, [
          el("div", { class: "store-empty-icon", "aria-hidden": "true", text: "🛍️" }),
          el("h2", { text: all.length ? "No matching items" : "Your Storefront Is Ready!" }),
          el("p", {
            text: all.length
              ? "Try clearing your search or switching categories."
              : "Click '+ List New Item' to add gaming gear, digital goods, merch, or accessories. Everything previews immediately!",
          }),
          el("button", {
            type: "button",
            class: "btn btn-primary",
            text: all.length ? "Reset Filters" : "＋ List Your First Item",
            onclick: () => {
              if (all.length) {
                storeCat = "All";
                storeQuery = "";
                storeSearch.value = "";
                renderStoreFilters();
                renderStore();
              } else {
                openListModal();
              }
            },
          }),
        ])
      );
      return;
    }

    storeGrid.replaceChildren(
      ...list.map((item) => {
        const isSold = item.status === "Sold Out";
        const statusCls = isSold ? "sold" : item.status === "Limited" ? "limited" : "";

        const media = el("div", { class: "store-media" }, [
          item.image
            ? el("img", { src: item.image, alt: item.title, loading: "lazy" })
            : el("span", { class: "store-placeholder-icon", "aria-hidden": "true", text: "📦" }),
          el("div", { class: "store-media-badges" }, [
            item.featured ? el("span", { class: "hud-badge featured", text: "FEATURED" }) : el("span"),
            el("span", { class: `store-status-pill ${statusCls}`, text: item.status || "In Stock" }),
          ]),
        ]);

        const bodyKids = [
          el("div", { class: "store-cat", text: item.category || "Item" }),
          el("h3", { class: "store-card-title", text: item.title }),
          el("p", { class: "store-card-desc", text: item.description || "Contact to buy or ask for more details." }),
          el("div", { class: "store-card-foot" }, [
            el("span", { class: "store-price", text: formatINR(item.price) }),
            el("button", {
              type: "button",
              class: isSold ? "btn btn-ghost btn-sm" : "btn btn-primary btn-sm",
              text: isSold ? "Sold Out" : "Buy / Inquire",
              disabled: isSold,
              onclick: () => openBuyModal(item),
            }),
          ]),
        ];

        if (sellerMode && item._isDraft) {
          bodyKids.push(
            el("div", { class: "store-seller-bar" }, [
              el("button", {
                type: "button",
                class: "btn btn-ghost btn-sm",
                text: "Edit",
                onclick: () => openListModal(item),
              }),
              el("button", {
                type: "button",
                class: "btn btn-secondary btn-sm",
                text: isSold ? "Mark In Stock" : "Mark Sold",
                onclick: () => {
                  const target = storeDrafts.find((d) => d.id === item.id);
                  if (target) {
                    target.status = isSold ? "In Stock" : "Sold Out";
                    saveDrafts();
                    renderStore();
                  }
                },
              }),
              el("button", {
                type: "button",
                class: "btn btn-ghost btn-sm",
                text: "Delete",
                onclick: () => {
                  storeDrafts = storeDrafts.filter((d) => d.id !== item.id);
                  saveDrafts();
                  renderStore();
                  showToast("Listing removed");
                },
              }),
            ])
          );
        }

        return el("article", { class: "store-card" + (isSold ? " sold" : "") }, [media, el("div", { class: "store-body" }, bodyKids)]);
      })
    );
  }

  if (storeGrid) {
    renderStoreFilters();
    renderStore();

    $("store-add-btn").addEventListener("click", () => openListModal());
    storeSellerToggle.addEventListener("click", () => {
      sellerMode = !sellerMode;
      storeSellerToggle.setAttribute("aria-pressed", sellerMode ? "true" : "false");
      storeSellerToggle.textContent = sellerMode ? "Seller Mode: On" : "Seller Mode: Off";
      renderStore();
    });

    $("store-export-btn").addEventListener("click", () => {
      const merged = getAllStoreItems().map(({ _isDraft, ...clean }) => clean);
      const snippet = `store: ${JSON.stringify(merged, null, 2)},`;
      copyText(snippet, merged.length ? `Exported ${merged.length} listing(s) for data.js!` : "Empty store snippet copied!");
    });

    storeSearch.addEventListener("input", () => {
      storeQuery = storeSearch.value.trim();
      renderStore();
    });
    storeSort.addEventListener("change", () => {
      storeSortMode = storeSort.value;
      renderStore();
    });

    liFile.addEventListener("change", () => {
      const file = liFile.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 640;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          uploadedImgData = c.toDataURL("image/jpeg", 0.8);
          showToast("Photo attached to listing!");
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    listForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = liTitle.value.trim();
      const price = Math.max(0, Number(liPrice.value) || 0);
      if (!title) return;

      const entry = {
        id: editingDraftId || "item-" + Date.now(),
        title,
        category: liCat.value,
        price,
        status: liStatus.value,
        featured: liFeatured.checked,
        description: liDesc.value.trim(),
        image: uploadedImgData || liImg.value.trim(),
      };

      if (editingDraftId) {
        storeDrafts = storeDrafts.map((d) => (d.id === editingDraftId ? entry : d));
        showToast("✓ Listing updated!", "success");
      } else {
        storeDrafts.unshift(entry);
        sellerMode = true;
        storeSellerToggle.setAttribute("aria-pressed", "true");
        storeSellerToggle.textContent = "Seller Mode: On";
        showToast("✓ Item listed on Store!", "success");
      }

      saveDrafts();
      listDialog.close();
      renderStore();
    });

    $("list-item-close").addEventListener("click", () => listDialog.close());
    $("li-cancel-btn").addEventListener("click", () => listDialog.close());
    listDialog.addEventListener("click", (e) => {
      if (e.target === listDialog) listDialog.close();
    });

    $("buy-close").addEventListener("click", () => buyDialog.close());
    buyDialog.addEventListener("click", (e) => {
      if (e.target === buyDialog) buyDialog.close();
    });
    $("buy-upi-link").addEventListener("click", () => buyDialog.close());
    $("buy-copy-btn").addEventListener("click", () => copyText(buildOrderMessage(), "Order message copied!"));
    $("buy-wa-btn").addEventListener("click", () => {
      const waNum = socials.find((s) => s.name === "WhatsApp")?.phone || "";
      window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(buildOrderMessage())}`, "_blank", "noopener,noreferrer");
    });
    $("buy-email-btn").addEventListener("click", () => {
      const msg = buildOrderMessage();
      const subj = encodeURIComponent(`Store Inquiry: ${activeBuyItem?.title || "Item"}`);
      location.href = `mailto:${profile.contact}?subject=${subj}&body=${encodeURIComponent(msg)}`;
    });
  }

  // ---------- Hash Routing for Store & Legal Sub-pages ----------
  const SUB_ROUTES = new Set(["store", "privacy", "terms", "cookies", "refunds"]);
  const navStoreLink = $("nav-store-link");
  const navHomeLink = $("nav-home-link");
  const homeOnlyNavLinks = [...document.querySelectorAll(".home-only-nav")];

  // Call updateScrollEffects safely after declaration (route() runs before this line)
  function route() {
    const raw = location.hash.slice(1).toLowerCase();
    const isSub = SUB_ROUTES.has(raw);

    document.querySelectorAll("[data-view]").forEach((v) => {
      const target = isSub ? raw : "home";
      v.hidden = v.dataset.view !== target;
    });

    // Hide home-section tabs (Games, Setup, Clips, Squad, Support) on Store / legal pages!
    homeOnlyNavLinks.forEach((a) => (a.hidden = isSub));
    if (navHomeLink) navHomeLink.hidden = !isSub;
    if (navStoreLink) navStoreLink.classList.toggle("active", raw === "store");

    // If user clicked a section anchor like #games, scroll smoothly after showing home
    if (!isSub && raw && raw !== "home") {
      const sec = document.getElementById(raw);
      if (sec) requestAnimationFrame(() => sec.scrollIntoView({ behavior: "smooth" }));
    }
    if (typeof updateScrollEffects === "function") requestAnimationFrame(updateScrollEffects);
  }

  window.addEventListener("hashchange", () => {
    const raw = location.hash.slice(1).toLowerCase();
    route();
    if (SUB_ROUTES.has(raw) || raw === "home" || !raw) {
      window.scrollTo({ top: 0, behavior: "instant" });
      $("main").focus({ preventScroll: true });
    }
  });
  route();

  // ---------- Cool Scroll Progress Bar, Parallax & Staggered Reveal ----------
  const navbar = $("navbar");
  const scrollProg = $("scroll-progress");
  const heroCardEl = document.querySelector(".hero-card");
  const navLinks = [...document.querySelectorAll(".nav-link[data-section]")];
  const spySections = navLinks.map((a) => document.getElementById(a.dataset.section)).filter(Boolean);

  function updateScrollEffects() {
    const y = window.scrollY;
    navbar.classList.toggle("scrolled", y > 18);
    if (scrollProg) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProg.style.width = `${Math.min(100, Math.max(0, (y / max) * 100)).toFixed(2)}%`;
    }
    // Gentle parallax depth on hero card while visible near top
    if (heroCardEl && motionEnabled && y < 900) {
      const shift = Math.min(36, y * 0.08);
      const fade = Math.max(0.84, 1 - y * 0.00022);
      heroCardEl.style.transform = `translateY(${shift.toFixed(1)}px)`;
      heroCardEl.style.opacity = fade.toFixed(3);
    } else if (heroCardEl) {
      heroCardEl.style.transform = "";
      heroCardEl.style.opacity = "";
    }
  }
  window.addEventListener("scroll", updateScrollEffects, { passive: true });
  updateScrollEffects();

  // Cool scroll reveal state (declared via var to avoid TDZ when renderGames runs early)
  var revealIO = null;
  function observeReveals(scope = document) {
    const targets = [...scope.querySelectorAll(".reveal:not(.in)")];
    if (!("IntersectionObserver" in window)) {
      targets.forEach((n) => n.classList.add("in"));
      return;
    }
    if (!revealIO) {
      revealIO = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.classList.add("in");
            revealIO.unobserve(e.target);
          });
        },
        { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
      );
    }
    targets.forEach((n, idx) => {
      n.style.transitionDelay = `${(idx % 4) * 55}ms`;
      revealIO.observe(n);
    });
  }
  observeReveals(document);

  if ("IntersectionObserver" in window) {
    // Active navbar section highlight
    const spyIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const id = e.target.id;
          navLinks.forEach((a) => a.classList.toggle("active", a.dataset.section === id));
        });
      },
      { rootMargin: "-40% 0px -52% 0px" }
    );
    spySections.forEach((s) => spyIO.observe(s));
  }

  // Skip link focus helper
  $("skip-link").addEventListener("click", (e) => {
    e.preventDefault();
    $("main").focus();
  });
})();
