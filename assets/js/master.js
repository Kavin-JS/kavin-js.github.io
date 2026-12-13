/* Curated Master List Studio Suite (v72):
   - #95 URL Personalization (?for=Company)
   - #94 Visitor Lenses (Standard / Recruiter / Engineer)
   - #21 Variable-Font Weight Hover Wave (Inter wght 100-900)
   - #40 Keyboard-only Vim-style Navigation (j/k, [/], /, 0)
   - #28 Dynamic Tab-Title on Visibility Change
   - #38 Konami Code Overdrive Easter Egg + #134 Hidden ARG Trail
   - #70/#101 Live GitHub Commits & Repo Telemetry (1h localStorage cache)
   - #98 Live Page-Weight & Carbon Meter in GPU HUD
   - #118 Scroll-Evolving Generative Ambient Audio (opt-in, press A) */
(() => {
  const $ = s => document.querySelector(s);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const HOME = !!document.querySelector(".hero");

  function notify(msg) {
    let el = $("#u-toast");
    if (!el) { el = document.createElement("div"); el.id = "u-toast"; el.setAttribute("role", "status"); document.body.append(el); }
    el.textContent = msg; el.classList.add("on");
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("on"), 2600);
  }

  /* =======================================================================
     1. #28 TAB-TITLE ENGAGEMENT HOOK
     ======================================================================= */
  const origTitle = document.title;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) document.title = "← Kavin JS · Still shipping";
    else document.title = origTitle;
  });

  /* =======================================================================
     2. #95 URL PERSONALIZATION (?for=CompanyName)
     ======================================================================= */
  const rawFor = new URLSearchParams(location.search).get("for");
  if (rawFor) {
    const co = rawFor.replace(/[^a-zA-Z0-9 .&+-]/g, "").trim().slice(0, 32);
    if (co) {
      const chip = $(".status-chip");
      if (chip) {
        chip.textContent = "";
        const dot = document.createElement("i"); dot.setAttribute("aria-hidden", "true");
        chip.append(dot, document.createTextNode(`Prepared for ${co} · SDE & AI Internships`));
        chip.classList.add("for-pill");
      }
      const tlt = $("#tlt");
      if (tlt) {
        tlt.textContent = "Kavin JS for ";
        const em = document.createElement("em"); em.textContent = co;
        tlt.append(em);
      }
      const subj = encodeURIComponent(`Hello Kavin — Opportunity at ${co}`);
      document.querySelectorAll('a[href^="mailto:kavinjs.dev@gmail.com"]').forEach(a => {
        a.href = `mailto:kavinjs.dev@gmail.com?subject=${subj}`;
      });
      const qmFrom = $("#qm-from");
      if (qmFrom && !qmFrom.value) qmFrom.value = `${co} Hiring Team`;
      window.__forCompany = co;
    }
  }

  /* =======================================================================
     3. #94 VISITOR LENS SWITCHER (standard | recruiter | engineer)
     ======================================================================= */
  const LENS_TAGS = {
    track: "DUAL-TRACK SPLIT SHOWCASE · 0% IDLE CPU",
    about: "INTER VARIABLE FONT · WEBP + JPEG",
    work: "UNIFIED 3D COVER-FLOW ARCHIVE + 3D ORBIT",
    lead: "TIMELINE RAIL · GPU COMPOSITED",
    skills: "2D RIGID-BODY COLLISIONS + VORTEX",
    contact: "WEBGL2 NAVIER-STOKES FLUID + VCARD"
  };

  let curLens = "standard";
  let recBar = null;

  function ensureEngBadges() {
    if (!HOME || document.querySelector(".eng-spec")) return;
    Object.entries(LENS_TAGS).forEach(([id, txt]) => {
      const bar = document.querySelector(`#${id} .sec-bar`);
      if (!bar) return;
      const b = document.createElement("span");
      b.className = "eng-spec m";
      b.textContent = "⚙ " + txt;
      bar.append(b);
    });
  }

  function ensureRecBar() {
    if (recBar) return;
    recBar = document.createElement("div");
    recBar.id = "rec-bar";
    recBar.innerHTML =
      '<span class="m rb-lbl">Recruiter Lens · High-Signal View</span>' +
      '<div class="rb-acts">' +
        '<a class="rb-btn" href="https://raw.githubusercontent.com/Kavin-JS/Kavin-JS/main/resume.pdf" target="_blank" rel="noopener">Resume PDF ↗</a>' +
        '<button type="button" class="rb-btn" id="rb-fit">Role Fit Matcher</button>' +
        '<a class="rb-btn hot" href="mailto:kavinjs.dev@gmail.com?subject=Hello%20Kavin%20%E2%80%94%20SDE%20Internship">Send Mail ↗</a>' +
        '<button type="button" class="rb-btn" id="rb-exit">Standard ×</button>' +
      '</div>';
    document.body.append(recBar);
    $("#rb-exit").addEventListener("click", () => setLens("standard"));
    $("#rb-fit").addEventListener("click", () => {
      if (window.__openRoleFit) window.__openRoleFit("ai");
      else location.href = "/?fit=ai";
    });
  }

  function setLens(mode, silent) {
    if (!["standard", "recruiter", "engineer"].includes(mode)) mode = "standard";
    curLens = mode;
    if (mode === "standard") delete document.documentElement.dataset.lens;
    else document.documentElement.dataset.lens = mode;
    try { localStorage.setItem("kjs-lens", mode); } catch (e) {}
    if (mode === "engineer") ensureEngBadges();
    if (mode === "recruiter") ensureRecBar();
    if (recBar) recBar.classList.toggle("on", mode === "recruiter");
    document.querySelectorAll("[data-lens-btn]").forEach(b => b.classList.toggle("on", b.dataset.lensBtn === mode));
    if (!silent) {
      if (window.__sfx) window.__sfx("mode");
      notify(mode === "standard" ? "Standard Studio View" : mode === "recruiter" ? "Recruiter Lens ON · High-Signal Mode" : "Engineer Lens ON · Architecture Specs");
    }
  }
  window.__setLens = setLens;
  window.__getLens = () => curLens;
  try { const sl = localStorage.getItem("kjs-lens"); if (sl && sl !== "standard") setLens(sl, true); } catch (e) {}

  /* =======================================================================
     4. #21 VARIABLE-FONT WEIGHT HOVER WAVE ON .big HEADINGS (Inter wght)
     ======================================================================= */
  if (FINE && !RM) {
    document.querySelectorAll(".big").forEach(h => {
      if (!h.getAttribute("aria-label")) h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());
      const spans = [...h.querySelectorAll(".ln > span")];
      const targets = spans.length ? spans : [h];
      const chars = [];
      targets.forEach(node => {
        if (node.dataset.vfSplit) return;
        node.dataset.vfSplit = "1";
        const txt = node.textContent;
        node.setAttribute("aria-hidden", "true"); node.innerHTML = [...txt].map(c => c === " " ? " " : `<i class="vf">${c}</i>`).join("");
        chars.push(...node.querySelectorAll(".vf"));
      });
      if (!chars.length) return;
      let q = 0, mx = 0, my = 0, boxes = [];
      const meas = () => { boxes = chars.map(c => { const r = c.getBoundingClientRect(); return [c, r.left + r.width / 2, r.top + r.height / 2]; }); };
      const upd = () => {
        q = 0;
        if (!boxes.length) meas();
        for (const [c, cx, cy] of boxes) {
          const d = Math.hypot(mx - cx, my - cy);
          const k = Math.max(0, 1 - d / 140);
          const w = Math.round(800 - k * 520);
          c.style.fontVariationSettings = `"wght" ${w}`;
          c.style.color = k > .35 ? "var(--lime)" : "";
        }
      };
      h.addEventListener("pointerenter", meas, { passive: true });
      h.addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; if (!q) q = requestAnimationFrame(upd); }, { passive: true });
      h.addEventListener("pointerleave", () => {
        if (q) { cancelAnimationFrame(q); q = 0; }
        for (const c of chars) { c.style.fontVariationSettings = ""; c.style.color = ""; }
      });
    });
  }

  /* =======================================================================
     5. #40 KEYBOARD-ONLY VIM NAVIGATION (j/k scroll, [/] section jump, / palette, 0 top)
     ======================================================================= */
  const jumpTargets = () => [...document.querySelectorAll("main > header, main > section, body > .nx")].filter(e => e.offsetHeight > 40);
  addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (window.__intro && window.__intro.active) return;
    const tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable)) return;
    if (document.querySelector("dialog[open]")) return;

    const k = e.key;
    if (k === "j") { scrollBy({ top: 140, behavior: "smooth" }); }
    else if (k === "k") { scrollBy({ top: -140, behavior: "smooth" }); }
    else if (k === "0") { scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }); }
    else if (k === "]" || k === "[") {
      const secs = jumpTargets();
      if (!secs.length) return;
      const y = scrollY + 90;
      let idx = 0;
      secs.forEach((s, i) => { if (s.getBoundingClientRect().top + scrollY <= y) idx = i; });
      const next = Math.max(0, Math.min(secs.length - 1, idx + (k === "]" ? 1 : -1)));
      secs[next].scrollIntoView({ behavior: RM ? "auto" : "smooth" });
      if (window.__sfx) window.__sfx("hover");
    } else if (k.toLowerCase() === "a") {
      e.preventDefault(); toggleAmbient();
    }
  });

  /* =======================================================================
     6. #38 KONAMI CODE OVERDRIVE EASTER EGG + #134 HIDDEN ARG CLUE
     ======================================================================= */
  const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  let kPos = 0, overdrive = false;

  function playVictoryChiptune() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ctx = new AC();
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), st = ctx.currentTime + i * .07;
        o.type = "square"; o.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(.0001, st); g.gain.linearRampToValueAtTime(.045, st + .01); g.gain.exponentialRampToValueAtTime(.0001, st + .22);
        o.connect(g); g.connect(ctx.destination); o.start(st); o.stop(st + .24);
      });
      setTimeout(() => { try { ctx.close(); } catch (e) {} }, 1200);
    } catch (e) {}
  }

  function triggerOverdrive() {
    overdrive = !overdrive;
    document.documentElement.classList.toggle("overdrive", overdrive);
    if (overdrive) {
      playVictoryChiptune();
      if (window.__heroBurst) window.__heroBurst();
      try { sessionStorage.setItem("kjs-arg", "1"); } catch (e) {}
      notify("⚡ OVERDRIVE UNLOCKED · Hint: run 'decrypt' in the ` terminal");
    } else {
      notify("Overdrive deactivated");
    }
  }
  window.__triggerOverdrive = triggerOverdrive;

  addEventListener("keydown", e => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === KONAMI[kPos]) {
      kPos++;
      if (kPos === KONAMI.length) { kPos = 0; triggerOverdrive(); }
    } else {
      kPos = key === KONAMI[0] ? 1 : 0;
    }
  });

  /* =======================================================================
     7. #70 / #101 LIVE GITHUB REPO & COMMIT TELEMETRY (1h Cache + Graceful Fallback)
     ======================================================================= */
  const GH_CACHE = "kjs-gh-v1";
  async function loadGitHubLive() {
    let data = null;
    try {
      const raw = localStorage.getItem(GH_CACHE);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Date.now() - parsed.ts < 3600000) data = parsed;
      }
    } catch (e) {}

    if (!data && navigator.onLine !== false) {
      try {
        const [uRes, cRes] = await Promise.all([
          fetch("https://api.github.com/users/Kavin-JS", { headers: { Accept: "application/vnd.github+json" } }),
          fetch("https://api.github.com/repos/Kavin-JS/kavin-js.github.io/commits?per_page=3", { headers: { Accept: "application/vnd.github+json" } })
        ]);
        const u = uRes.ok ? await uRes.json() : null;
        const c = cRes.ok ? await cRes.json() : null;
        if (u || (Array.isArray(c) && c.length)) {
          data = {
            ts: Date.now(),
            repos: (u && typeof u.public_repos === "number") ? u.public_repos : 22,
            commits: Array.isArray(c) ? c.slice(0, 3).map(x => ({
              sha: (x.sha || "").slice(0, 7),
              msg: ((x.commit && x.commit.message) || "").split("\n")[0].slice(0, 64),
              date: ((x.commit && x.commit.author && x.commit.author.date) || "").slice(0, 10)
            })) : []
          };
          try { localStorage.setItem(GH_CACHE, JSON.stringify(data)); } catch (e) {}
        }
      } catch (e) {}
    }

    window.__ghLive = data || { ts: 0, repos: 22, commits: [{ sha: "main", msg: "Portfolio v72 studio build", date: "2026-12-13" }] };
    const badge = $("#gh-live-commit");
    if (badge && window.__ghLive.commits && window.__ghLive.commits[0]) {
      const top = window.__ghLive.commits[0];
      badge.textContent = `git:${top.sha} · ${top.date}`;
      badge.title = `Latest repo commit: ${top.msg}`;
    }
  }
  if ("requestIdleCallback" in window) requestIdleCallback(loadGitHubLive, { timeout: 2000 });
  else setTimeout(loadGitHubLive, 800);

  /* =======================================================================
     8. #98 LIVE PAGE-WEIGHT & CARBON METER INSIDE GPU TELEMETRY HUD (G)
     ======================================================================= */
  function measureCarbon() {
    let bytes = 0;
    try {
      performance.getEntriesByType("resource").forEach(r => { bytes += (r.transferSize || r.encodedBodySize || 0); });
      const nav = performance.getEntriesByType("navigation")[0];
      if (nav) bytes += (nav.transferSize || nav.encodedBodySize || 0);
    } catch (e) {}
    if (!bytes) bytes = 420000;
    const kb = bytes / 1024;
    /* Sustainable Web Design v3 estimate (~0.358g CO2 per MB transferred) */
    const co2 = (bytes / (1024 * 1024)) * 0.358;
    const grade = kb < 500 ? "A+" : kb < 1000 ? "A" : "B+";
    return { kb: Math.round(kb), co2: co2.toFixed(2), grade };
  }
  window.__measureCarbon = measureCarbon;


  /* =======================================================================
     9. #118 SCROLL-EVOLVING GENERATIVE AMBIENT AUDIO (Opt-in via A / ⌘K / Footer)
     ======================================================================= */
  let ambOn = false, ambCtx = null, ambMaster = null, ambFilt = null, ambTimer = 0;
  const PENT = [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25, 739.99, 880.00];

  function scrollRatio() {
    return Math.max(0, Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
  }

  function startAmbient() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { notify("Web Audio unavailable"); return; }
    ambCtx = new AC();
    if (ambCtx.state === "suspended") { try { ambCtx.resume(); } catch (e) {} }
    ambMaster = ambCtx.createGain();
    ambMaster.gain.setValueAtTime(.0001, ambCtx.currentTime);
    ambMaster.gain.exponentialRampToValueAtTime(.22, ambCtx.currentTime + 1.4);
    ambFilt = ambCtx.createBiquadFilter();
    ambFilt.type = "lowpass"; ambFilt.frequency.value = 380 + scrollRatio() * 950; ambFilt.Q.value = .8;
    ambFilt.connect(ambMaster); ambMaster.connect(ambCtx.destination);

    /* Warm evolving fifth drone (D3 + A3 + F#4) */
    [[146.83, .22, "sine"], [220.00, .14, "triangle"], [369.99, .08, "sine"]].forEach(([f, v, tp]) => {
      const o = ambCtx.createOscillator(), g = ambCtx.createGain();
      o.type = tp; o.frequency.value = f; g.gain.value = v;
      o.connect(g); g.connect(ambFilt); o.start();
    });

    /* Generative pentatonic chime notes mapped to scroll depth */
    ambTimer = setInterval(() => {
      if (!ambOn || !ambCtx || document.hidden) return;
      const p = scrollRatio(), t = ambCtx.currentTime;
      const idx = Math.min(PENT.length - 1, Math.floor(p * (PENT.length - 3)) + (Math.random() * 3 | 0));
      const o = ambCtx.createOscillator(), g = ambCtx.createGain();
      o.type = "sine"; o.frequency.value = PENT[idx];
      g.gain.setValueAtTime(.0001, t);
      g.gain.linearRampToValueAtTime(.055, t + .04);
      g.gain.exponentialRampToValueAtTime(.0001, t + 2.4);
      o.connect(g); g.connect(ambFilt); o.start(t); o.stop(t + 2.5);
    }, 2100);
  }

  function stopAmbient() {
    clearInterval(ambTimer); ambTimer = 0;
    if (ambCtx && ambMaster) {
      try {
        const t = ambCtx.currentTime;
        ambMaster.gain.cancelScheduledValues(t);
        ambMaster.gain.setValueAtTime(Math.max(.0001, ambMaster.gain.value), t);
        ambMaster.gain.exponentialRampToValueAtTime(.0001, t + .6);
        const old = ambCtx;
        setTimeout(() => { try { old.close(); } catch (e) {} }, 750);
      } catch (e) {}
    }
    ambCtx = null; ambMaster = null; ambFilt = null;
  }

  function toggleAmbient() {
    ambOn = !ambOn;
    if (ambOn) startAmbient(); else stopAmbient();
    $("#ft-amb")?.classList.toggle("on", ambOn);
    $("#ck-m-amb")?.classList.toggle("on", ambOn);
    notify(ambOn ? "Ambient Scroll Soundscape ON ♪ (evolves as you scroll)" : "Ambient Soundscape OFF");
  }
  window.__toggleAmbient = toggleAmbient;
  window.__isAmbientOn = () => ambOn;

  addEventListener("scroll", () => {
    if (!ambOn || !ambFilt || !ambCtx) return;
    ambFilt.frequency.setTargetAtTime(340 + scrollRatio() * 1300, ambCtx.currentTime, .18);
  }, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (!ambCtx) return;
    if (document.hidden) { try { ambCtx.suspend(); } catch (e) {} }
    else if (ambOn) { try { ambCtx.resume(); } catch (e) {} }
  });
  $("#ft-amb")?.addEventListener("click", toggleAmbient);

  /* =======================================================================
     10. #93 & #75 CASE STUDY POSTMORTEM & NEXT-STEPS TABS
     ======================================================================= */
  document.querySelectorAll(".cs-tabs").forEach(bar => {
    const scope = bar.closest(".cs-in");
    if (!scope) return;
    bar.addEventListener("click", e => {
      const b = e.target.closest("button[data-ctab]");
      if (!b) return;
      const target = b.dataset.ctab;
      bar.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      scope.querySelectorAll("[data-cpane]").forEach(p => { p.hidden = p.dataset.cpane !== target; });
      if (window.__sfx) window.__sfx("click");
    });
  });

  /* =======================================================================
     11. ADAPTIVE >=24 FPS GUARDIAN (auto-activates html.perf-lite on constrained GPUs)
     ======================================================================= */
  if (!RM) {
    let gRaf = 0, gLast = 0, gSlow = 0, gActive = false, gStopT = 0;
    const gStep = (now) => {
      gRaf = 0;
      if (document.hidden || !gActive || window.__perfLite) return;
      const dt = gLast ? (now - gLast) : 16;
      gLast = now;
      if (dt > 36 && dt < 250) {
        if (++gSlow >= 10) {
          window.__perfLite = true;
          document.documentElement.classList.add("perf-lite");
          return;
        }
      } else if (gSlow > 0) gSlow--;
      gRaf = requestAnimationFrame(gStep);
    };
    const poke = () => {
      if (window.__perfLite) return;
      gActive = true;
      if (!gRaf) { gLast = 0; gRaf = requestAnimationFrame(gStep); }
      clearTimeout(gStopT);
      gStopT = setTimeout(() => { gActive = false; }, 1200);
    };
    addEventListener("scroll", poke, { passive: true });
    addEventListener("pointermove", poke, { passive: true });
  }

  /* =======================================================================
     12. TYPED-WORD EASTER EGGS (`ship`, `lime`, `lando` — zero scroll hijack)
     ======================================================================= */
  let wordBuf = "", wordReset = 0;
  function flashAccentPulse() {
    document.documentElement.classList.add("egg-pulse");
    setTimeout(() => document.documentElement.classList.remove("egg-pulse"), 650);
  }
  addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
    if (window.__intro && window.__intro.active) return;
    const tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable)) return;
    if (document.querySelector("dialog[open]")) return;

    const ch = e.key.toLowerCase();
    if (!/[a-z]/.test(ch)) return;
    wordBuf = (wordBuf + ch).slice(-10);
    clearTimeout(wordReset);
    wordReset = setTimeout(() => { wordBuf = ""; }, 1800);

    if (wordBuf.endsWith("ship")) {
      wordBuf = "";
      flashAccentPulse();
      if (window.__heroBurst) window.__heroBurst();
      if (window.__sfx) window.__sfx("chime");
      notify("🚀 SHIPPING MODE · 8 Live Labs & Systems Ready");
    } else if (wordBuf.endsWith("lime")) {
      wordBuf = "";
      if (window.__setAccent) window.__setAccent("lime");
      flashAccentPulse();
      notify("⚡ ELECTRIC LIME LOCKED · #D4FF3A");
    } else if (wordBuf.endsWith("lando")) {
      wordBuf = "";
      flashAccentPulse();
      if (window.__heroBurst) window.__heroBurst();
      if (window.__sfx) window.__sfx("chime");
      notify("🏁 BOX BOX · 60 FPS PIT LANE MODE · KAVIN JS");
    }
  });

  /* =======================================================================
     13. ANIMATED LIME SIGNATURE STROKE DRAW (IntersectionObserver + replay)
     ======================================================================= */
  const sigs = [...document.querySelectorAll("[data-sig]")];
  if (sigs.length) {
    if (RM) {
      sigs.forEach(s => s.classList.add("drawn"));
    } else {
      const sio = new IntersectionObserver(es => {
        es.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add("drawn");
            sio.unobserve(e.target);
          }
        });
      }, { threshold: 0.35 });
      sigs.forEach(s => {
        sio.observe(s);
        s.addEventListener("click", () => {
          s.classList.remove("drawn");
          void s.offsetWidth;
          s.classList.add("drawn");
          if (window.__sfx) window.__sfx("click");
        });
      });
    }
  }

  /* =======================================================================
     14. STAGGERED EDITORIAL PARALLAX DRIFT (#track & #ln-collage — 0% idle CPU)
     ======================================================================= */
  const pxEls = [...document.querySelectorAll("[data-px]")];
  if (pxEls.length && !RM && FINE) {
    let pxVis = false, pxQ = 0;
    const trSec = $("#track");
    const updPx = () => {
      pxQ = 0;
      if (!pxVis || window.__perfLite) return;
      const vh = innerHeight || 1;
      for (const el of pxEls) {
        const r = el.getBoundingClientRect();
        const prog = Math.max(-1, Math.min(1, ((r.top + r.height * 0.5) - vh * 0.5) / (vh * 0.7)));
        const amt = parseFloat(el.dataset.px) || 0;
        el.style.setProperty("--py", `${(prog * amt).toFixed(1)}px`);
      }
    };
    if (trSec) {
      new IntersectionObserver(es => {
        pxVis = es[0].isIntersecting;
        if (pxVis && !pxQ) pxQ = requestAnimationFrame(updPx);
      }, { rootMargin: "120px 0px" }).observe(trSec);
    }
    addEventListener("scroll", () => { if (pxVis && !pxQ) pxQ = requestAnimationFrame(updPx); }, { passive: true });
    addEventListener("resize", () => { if (pxVis && !pxQ) pxQ = requestAnimationFrame(updPx); });
  }

  /* =======================================================================
     15. MOTORSPORT SHUTTER CURTAIN PAGE TRANSITION (GPU transform-only, BFCache-safe)
     ======================================================================= */
  if (!RM) {
    const cur = document.createElement("div");
    cur.id = "ln-curtain";
    cur.setAttribute("aria-hidden", "true");
    cur.innerHTML = '<div class="lnc-lime"></div><div class="lnc-ink"><span class="m">KAVIN JS // TELEMETRY</span></div>';
    document.body.append(cur);

    /* Lift curtain cleanly if arriving from an internal shutter transition */
    let fromShutter = false;
    try {
      fromShutter = sessionStorage.getItem("kjs-shutter") === "1";
      sessionStorage.removeItem("kjs-shutter");
    } catch (e) {}

    if (fromShutter && !(window.__intro && window.__intro.active)) {
      cur.classList.add("cover");
      requestAnimationFrame(() => requestAnimationFrame(() => {
        cur.classList.add("lift");
        setTimeout(() => cur.classList.remove("cover", "lift"), 560);
      }));
    }

    /* BFCache safety: never leave curtain covering the page on Back/Forward */
    addEventListener("pageshow", () => { cur.classList.remove("enter", "cover", "lift"); });

    /* Intercept internal same-origin HTML page navigations cleanly */
    document.addEventListener("click", e => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const raw = a.getAttribute("href") || "";
      if (!raw || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:") || raw.startsWith("javascript:")) return;
      let u;
      try { u = new URL(a.href, location.href); } catch (err) { return; }
      if (u.origin !== location.origin) return;
      if (u.pathname === location.pathname && u.search === location.search) return;
      if (/\.(pdf|txt|zip|vcf|png|jpg|webp|svg)$/i.test(u.pathname)) return;

      e.preventDefault();
      try { sessionStorage.setItem("kjs-shutter", "1"); } catch (err) {}
      cur.classList.remove("lift");
      cur.classList.add("enter");
      if (window.__sfx) window.__sfx("mode");
      setTimeout(() => { location.href = u.href; }, 340);
    });
  }
})();
