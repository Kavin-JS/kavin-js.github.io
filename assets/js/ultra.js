/* Ultra interactive layer (v101):
   - Service Worker registration
   - Hardware Web Audio UI Micro-Sounds (opt-in via footer Sound or S key)
   - Navbar Studio Accent Swatch Switcher (Electric Lime · Cyber Cyan · Signal Amber · Plasma Coral)
   - Contextual Cursor Reticle, Copy Confetti & Click Shockwave
   - Right-Edge Section Telemetry Rail
   - Circular Ink-Drop Theme Transition (View Transitions API)
   - Velocity Cursor Ribbon Trail (0% idle CPU) */
(() => {
  const $ = s => document.querySelector(s);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const HOME = !!document.querySelector(".hero");

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
  }

  let toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.id = "kjs-toast"; toastEl.setAttribute("role", "status"); toastEl.setAttribute("aria-live", "polite");
      document.body.append(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("on"), 2200);
  }
  window.__toast = toast;

  /* =======================================================================
     1. HARDWARE UI MICRO-SOUND SYNTH (Web Audio API · Opt-in via S or Footer)
     ======================================================================= */
  let sfxOn = false, ac = null, lastHoverSfx = 0;
  try { sfxOn = localStorage.getItem("kjs-sfx") === "1"; } catch (e) {}

  function ensureAC() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) ac = new C();
    }
    if (ac && ac.state === "suspended") { try { ac.resume(); } catch (e) {} }
    return ac;
  }

  function playSfx(type) {
    if (!sfxOn) return;
    const ctx = ensureAC();
    if (!ctx) return;
    const t = ctx.currentTime;
    try {
      if (type === "hover") {
        if (performance.now() - lastHoverSfx < 55) return;
        lastHoverSfx = performance.now();
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(880, t + 0.025);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.022, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.036);
      } else if (type === "click") {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "triangle"; o.frequency.setValueAtTime(340, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.045);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.055, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.06);
      } else if (type === "chime") {
        [587.33, 880.0, 1174.66].forEach((f, i) => {
          const o = ctx.createOscillator(), g = ctx.createGain(), st = t + i * 0.055;
          o.type = "sine"; o.frequency.setValueAtTime(f, st);
          g.gain.setValueAtTime(0.0001, st); g.gain.linearRampToValueAtTime(0.045, st + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.28);
          o.connect(g); g.connect(ctx.destination); o.start(st); o.stop(st + 0.3);
        });
      } else if (type === "mode") {
        [440, 659.25].forEach((f, i) => {
          const o = ctx.createOscillator(), g = ctx.createGain(), st = t + i * 0.045;
          o.type = "triangle"; o.frequency.setValueAtTime(f, st);
          g.gain.setValueAtTime(0.0001, st); g.gain.linearRampToValueAtTime(0.04, st + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.14);
          o.connect(g); g.connect(ctx.destination); o.start(st); o.stop(st + 0.16);
        });
      }
    } catch (e) {}
  }
  window.__sfx = playSfx;

  const ftSfx = $("#ft-sfx");
  function syncSfxUI() {
    if (!ftSfx) return;
    ftSfx.setAttribute("aria-pressed", sfxOn ? "true" : "false");
    ftSfx.classList.toggle("on", sfxOn);
  }
  function toggleSfx() {
    sfxOn = !sfxOn;
    try { localStorage.setItem("kjs-sfx", sfxOn ? "1" : "0"); } catch (e) {}
    syncSfxUI();
    if (sfxOn) playSfx("mode");
    toast(sfxOn ? "UI sounds ON ♪" : "UI sounds OFF");
  }
  syncSfxUI();
  ftSfx?.addEventListener("click", toggleSfx);

  addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (window.__intro && window.__intro.active) return;
    if (document.querySelector("dialog[open]")) return;
    const tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable)) return;
    if (e.key.toLowerCase() === "s") { e.preventDefault(); toggleSfx(); }
  });

  document.addEventListener("pointerover", e => {
    if (sfxOn && e.target.closest && e.target.closest("a, button, .an")) playSfx("hover");
  }, { passive: true });
  document.addEventListener("click", e => {
    if (!sfxOn) return;
    if (e.target.closest && e.target.closest("[data-copy]")) playSfx("chime");
    else if (e.target.closest && e.target.closest("a, button")) playSfx("click");
  }, { passive: true });

  /* =======================================================================
     2. STUDIO PALETTE ENGINE (Default: Liquid Chrome & Obsidian; hidden alternates)
     ======================================================================= */
  const ACCENTS = {
    chrome:   { hex: "#ff5b2e", dim: "#e03600", rgb: "255,91,46",   ink: "#b82d00", acc2: "#eceff4", acc2Rgb: "236,239,244", ctBg: "#eceff4", ctInk: "#050506", name: "Liquid Chrome & Obsidian" },
    titanium: { hex: "#c4cbd6", dim: "#8d96a6", rgb: "196,203,214", ink: "#2047b8", acc2: "#4d7dff", acc2Rgb: "77,125,255",  ctBg: "#d6dce6", ctInk: "#0a0b0e", name: "Raw Titanium & Steel" },
    swiss:    { hex: "#ff563a", dim: "#c82216", rgb: "255,86,58",   ink: "#b82014", acc2: "#d4281b", acc2Rgb: "212,40,27",   ctBg: "#f6f4ed", ctInk: "#0a0d14", name: "Swiss Editorial Press" },
    lime:     { hex: "#d4ff3a", dim: "#a3cc12", rgb: "212,255,58",  ink: "#4a6500", acc2: "#34f5c5", acc2Rgb: "52,245,197",  ctBg: "#d4ff3a", ctInk: "#08080b", name: "Electric Lime" }
  };

  let curAccKey = "chrome";
  function setAccent(key, silent) {
    const k = ACCENTS[key] ? key : "chrome";
    const a = ACCENTS[k];
    curAccKey = k;
    const st = document.documentElement.style;
    document.documentElement.dataset.acc = k;
    st.setProperty("--lime", a.hex);
    st.setProperty("--lime-dim", a.dim);
    st.setProperty("--lime-rgb", a.rgb);
    st.setProperty("--acc-ink", a.ink);
    st.setProperty("--acc2", a.acc2);
    st.setProperty("--acc2-rgb", a.acc2Rgb);
    st.setProperty("--ct-bg", a.ctBg);
    st.setProperty("--ct-ink", a.ctInk);
    try { localStorage.setItem("kjs-pal", k); } catch (e) {}
    document.querySelectorAll(".nav-acc button[data-acc]").forEach(b => {
      const on = b.dataset.acc === k;
      b.classList.toggle("on", on);
      b.setAttribute("aria-checked", on ? "true" : "false");
    });
    dispatchEvent(new CustomEvent("kjs:accent", { detail: { key: k, hex: a.hex, rgb: a.rgb, acc2: a.acc2, acc2Rgb: a.acc2Rgb, ctBg: a.ctBg, ctInk: a.ctInk } }));
    if (!silent) { playSfx("mode"); toast(`Palette → ${a.name}`); }
  }

  /* Dot-triggered floating palette menu (clean navbar at rest, 0% idle CPU) */
  const palWrap = document.querySelector(".nav-pal");
  const palDot = palWrap && palWrap.querySelector(".nav-dot");
  const palMenu = palWrap && palWrap.querySelector(".nav-acc");

  function closePal(refocus) {
    if (!palMenu || palMenu.hidden) return;
    palMenu.classList.remove("open");
    palMenu.hidden = true;
    palMenu.style.left = "";
    palMenu.style.right = "";
    if (palDot) {
      palDot.setAttribute("aria-expanded", "false");
      if (refocus) palDot.focus({ preventScroll: true });
    }
  }

  function openPal() {
    if (!palMenu || !palDot) return;
    palMenu.hidden = false;
    palMenu.style.left = "0px";
    palMenu.style.right = "auto";
    const r = palMenu.getBoundingClientRect();
    if (r.right > innerWidth - 10) {
      palMenu.style.left = `${Math.round((innerWidth - 10) - r.right)}px`;
    } else if (r.left < 10) {
      palMenu.style.left = `${Math.round(10 - r.left)}px`;
    }
    const r2 = palMenu.getBoundingClientRect();
    if (r2.left < 10) palMenu.style.left = `${Math.round(parseFloat(palMenu.style.left || "0") + (10 - r2.left))}px`;
    requestAnimationFrame(() => palMenu.classList.add("open"));
    palDot.setAttribute("aria-expanded", "true");
    playSfx("click");
  }

  if (palDot && palMenu) {
    palDot.addEventListener("click", e => {
      e.stopPropagation();
      if (palMenu.hidden) openPal(); else closePal(false);
    });
    document.addEventListener("pointerdown", e => {
      if (!palMenu.hidden && !palWrap.contains(e.target)) closePal(false);
    }, { passive: true });
    addEventListener("keydown", e => {
      if (e.key === "Escape" && !palMenu.hidden) { e.preventDefault(); closePal(true); }
    });
    addEventListener("resize", () => closePal(false));
    addEventListener("scroll", () => closePal(false), { passive: true });
  }

  document.querySelectorAll(".nav-acc button[data-acc]").forEach(b => {
    b.addEventListener("click", e => {
      e.stopPropagation();
      setAccent(b.dataset.acc);
      closePal(false);
    });
  });
  try {
    const qp = (new URLSearchParams(location.search).get("palette") || "").toLowerCase();
    const savedAcc = ACCENTS[qp] ? qp : localStorage.getItem("kjs-pal");
    setAccent(savedAcc && ACCENTS[savedAcc] ? savedAcc : "chrome", true);
  } catch (e) { setAccent("chrome", true); }
  window.__setAccent = setAccent;
  window.__setPalette = setAccent;

  /* =======================================================================
     3. CONTEXTUAL CURSOR RETICLE + CLICK SHOCKWAVE + COPY CONFETTI
     ======================================================================= */
  function spawnConfetti(x, y) {
    if (RM) return;
    const acc = ACCENTS[curAccKey] || ACCENTS.chrome;
    const cols = [acc.hex, "#08080b", "#f3f2ed", acc.dim];
    for (let i = 0; i < 16; i++) {
      const p = document.createElement("i");
      p.className = "cf-bit";
      const a = (i / 16) * Math.PI * 2 + (Math.random() - .5) * .35;
      const dist = 34 + Math.random() * 54;
      p.style.left = x + "px"; p.style.top = y + "px";
      p.style.background = cols[i % cols.length];
      p.style.setProperty("--tx", `${(Math.cos(a) * dist).toFixed(1)}px`);
      p.style.setProperty("--ty", `${(Math.sin(a) * dist - 14).toFixed(1)}px`);
      p.style.setProperty("--rot", `${Math.round(Math.random() * 360)}deg`);
      document.body.append(p);
      setTimeout(() => p.remove(), 700);
    }
  }

  document.addEventListener("click", e => {
    const cp = e.target.closest && e.target.closest("[data-copy]");
    if (cp) {
      const r = cp.getBoundingClientRect();
      spawnConfetti(r.left + r.width / 2, r.top + r.height / 2);
    }
    if (FINE && !RM && e.pointerType !== "touch") {
      const r = document.createElement("i");
      r.className = "ck-rip";
      r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px";
      document.body.append(r);
      setTimeout(() => r.remove(), 520);
    }
  }, { passive: true });

  if (FINE && !RM) {
    const tag = document.createElement("div");
    tag.id = "cu-tag"; tag.setAttribute("aria-hidden", "true");
    document.body.append(tag);
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, shown = false;
    const tick = () => {
      raf = 0;
      cx += (tx - cx) * .25; cy += (ty - cy) * .25;
      tag.style.transform = `translate3d(${(cx + 16).toFixed(1)}px,${(cy + 14).toFixed(1)}px,0)`;
      if (Math.abs(tx - cx) > .2 || Math.abs(ty - cy) > .2) raf = requestAnimationFrame(tick);
    };
    const labelFor = el => {
      if (!el || !el.closest) return "";
      if (el.closest("#pit")) return "DRAG";
      if (el.closest("#contact .cfx.fx")) return "DROP RIPPLE";
      if (el.closest(".cfx.fx")) return "SWIPE FLUID";
      if (el.closest(".ph2")) return "INSPECT";
      if (el.closest("[data-copy]")) return "COPY";
      if (el.closest('a[href^="mailto:"]')) return "MAIL ↗";
      if (el.closest(".nx")) return "NEXT →";
      if (el.closest(".hero") && !el.closest("a, button")) return "DRAG 3D";
      return "";
    };
    addEventListener("pointermove", e => {
      if (e.pointerType === "touch") return;
      tx = e.clientX; ty = e.clientY;
      const lbl = labelFor(e.target);
      if (lbl) {
        if (tag.textContent !== lbl) tag.textContent = lbl;
        if (!shown) { cx = tx; cy = ty; shown = true; tag.classList.add("on"); }
        if (!raf) raf = requestAnimationFrame(tick);
      } else if (shown) {
        shown = false; tag.classList.remove("on");
      }
    }, { passive: true });
    addEventListener("scroll", () => { if (shown) { shown = false; tag.classList.remove("on"); } }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { shown = false; tag.classList.remove("on"); });
  }

  /* =======================================================================
     4. RIGHT-EDGE VERTICAL SECTION TELEMETRY RAIL (Desktop >= 1200px)
     ======================================================================= */
  const isCase = !!document.querySelector("header.ch");
  if (HOME || isCase) {
    const secs = HOME ? [
      ["#top", "00", "Hero"],
      ["#track", "01", "Track"],
      ["#about", "02", "About"],
      ["#work", "03", "Projects"],
      ["#lead", "04", "Lead"],
      ["#skills", "05", "Skills"],
      ["#contact", "06", "Contact"]
    ] : [
      ["#main", "00", "Case Hero"],
      [".cs:first-of-type", "01", "Overview"],
      ["#lab", "02", "Live Lab"],
      ["#arch", "03", "Architecture"],
      [".nx", "04", "Next Case"]
    ];
    const rail = document.createElement("aside");
    rail.id = "srail"; rail.setAttribute("aria-label", "Section jump rail");
    rail.innerHTML = secs.map(([href, num, lbl], i) => `<a href="${href}" data-i="${i}" aria-label="${lbl}"><span class="m">${num} · ${lbl}</span><i></i></a>`).join("");
    document.body.append(rail);
    const links = [...rail.querySelectorAll("a")];
    const targets = secs.map(([h]) => $(h));
    let rq = 0;
    const updRail = () => {
      rq = 0;
      const y = innerHeight * .42;
      let cur = 0;
      targets.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= y) cur = i;
      });
      links.forEach((a, i) => a.classList.toggle("on", i === cur));
    };
    addEventListener("scroll", () => { if (!rq) rq = requestAnimationFrame(updRail); }, { passive: true });
    addEventListener("resize", updRail);
    updRail();
  }

  /* =======================================================================
     5. CIRCULAR INK-DROP THEME TRANSITION (View Transitions API radiating from ◐)
     ======================================================================= */
  const thBtn = $("#th");
  if (thBtn && typeof document.startViewTransition === "function" && !RM) {
    window.__thHandled = true;
    let thBusy = false;
    thBtn.addEventListener("click", (e) => {
      if (thBusy) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      thBusy = true;
      e.preventDefault();
      e.stopImmediatePropagation();
      const x = e.clientX || (thBtn.getBoundingClientRect().left + 16);
      const y = e.clientY || (thBtn.getBoundingClientRect().top + 16);
      const endR = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const root = document.documentElement;
      const next = root.dataset.th === "dark" ? "" : "dark";
      playSfx("mode");
      const vt = document.startViewTransition(() => {
        root.dataset.th = next;
        try { localStorage.th = next; } catch (err) {}
      });
      vt.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endR.toFixed(0)}px at ${x}px ${y}px)`] },
          { duration: 540, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" }
        );
      }).catch(() => {}).finally(() => { setTimeout(() => { thBusy = false; }, 160); });
      if (vt && vt.finished) vt.finished.finally(() => { thBusy = false; });
    }, true);
  }

  /* =======================================================================
     6. VELOCITY-REACTIVE CURSOR RIBBON TRAIL (0% idle CPU, accent-synced)
     ======================================================================= */
  if (FINE && !RM) {
    const rcv = document.createElement("canvas");
    rcv.id = "ctrail"; rcv.setAttribute("aria-hidden", "true");
    document.body.append(rcv);
    const rctx = rcv.getContext("2d");
    let RW = 1, RH = 1, rraf = 0;
    let trailRgb = (ACCENTS[curAccKey] || ACCENTS.chrome).rgb;
    addEventListener("kjs:accent", (e) => { if (e.detail && e.detail.rgb) trailRgb = e.detail.rgb; });
    const pts = [];
    function rSize() {
      RW = innerWidth; RH = innerHeight;
      rcv.width = RW; rcv.height = RH;
    }
    rSize(); addEventListener("resize", rSize);
    function rDraw() {
      rraf = 0;
      rctx.clearRect(0, 0, RW, RH);
      if (window.__perfLite) { pts.length = 0; return; }
      const now = performance.now();
      while (pts.length && now - pts[0].t > 210) pts.shift();
      if (pts.length < 2) return;
      rctx.lineCap = "round";
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        const age = 1 - (now - b.t) / 210;
        const frac = i / pts.length;
        rctx.beginPath();
        rctx.moveTo(a.x, a.y); rctx.lineTo(b.x, b.y);
        rctx.strokeStyle = `rgba(${trailRgb},${(age * frac * 0.38).toFixed(3)})`;
        rctx.lineWidth = Math.max(0.8, frac * age * 4.0);
        rctx.stroke();
      }
      rraf = requestAnimationFrame(rDraw);
    }
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || document.hidden || window.__perfLite) return;
      const darkStage = e.target && e.target.closest && e.target.closest(".hero, .work, .ch, .lab, .poster");
      if (!darkStage) return;
      const last = pts[pts.length - 1];
      if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 3) return;
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (pts.length > 22) pts.shift();
      if (!rraf) rraf = requestAnimationFrame(rDraw);
    }, { passive: true });
  }

  /* =======================================================================
     7. #98 SLIDING MORPHING NAVIGATION PILL (Event-driven, 0% idle CPU)
     ======================================================================= */
  (() => {
    const navUl = document.querySelector("nav ul");
    if (!navUl) return;
    const links = [...navUl.querySelectorAll("a")];
    if (!links.length) return;

    const pill = document.createElement("i");
    pill.className = "nav-ind";
    pill.setAttribute("aria-hidden", "true");
    navUl.prepend(pill);

    let lastTarget = null, hoverTarget = null, hiTarget = null;
    function movePill(el, instant) {
      if (hiTarget && hiTarget !== el) hiTarget.classList.remove("ind-hi");
      hiTarget = el || null;
      if (!el) {
        navUl.classList.remove("has-ind");
        pill.classList.remove("on");
        return;
      }
      const x = el.offsetLeft;
      const w = el.offsetWidth;
      if (!w) return;
      el.classList.add("ind-hi");
      if (instant) pill.classList.add("no-tr");
      pill.style.width = `${w}px`;
      pill.style.transform = `translate3d(${x}px,0,0)`;
      navUl.classList.add("has-ind");
      pill.classList.add("on");
      if (instant) { void pill.offsetWidth; pill.classList.remove("no-tr"); }
    }

    function syncActive(instant) {
      const cur = navUl.querySelector("a.cur");
      if (cur === lastTarget && !instant && !hoverTarget) return;
      lastTarget = cur;
      if (!hoverTarget) movePill(cur, instant);
    }

    if (FINE && !RM) {
      links.forEach(a => {
        a.addEventListener("pointerenter", () => {
          hoverTarget = a;
          movePill(a, false);
        }, { passive: true });
      });
      navUl.addEventListener("pointerleave", () => {
        hoverTarget = null;
        movePill(navUl.querySelector("a.cur"), false);
      }, { passive: true });
    }

    /* Watch .cur class mutations driven by v2.js scroll spy */
    const mo = new MutationObserver(() => syncActive(false));
    links.forEach(a => mo.observe(a, { attributes: true, attributeFilter: ["class"] }));
    addEventListener("resize", () => syncActive(true));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => syncActive(true));
    syncActive(true);
  })();

  /* =======================================================================
     8. #110 DYNAMIC ANIMATED MICRO-TOOLTIPS (Desktop fine-pointer, 0% idle CPU)
     ======================================================================= */
  if (FINE) {
    const tip = document.createElement("div");
    tip.id = "kjs-tip";
    tip.setAttribute("role", "tooltip");
    tip.setAttribute("aria-hidden", "true");
    document.body.append(tip);

    let curEl = null;
    function upgradeTitle(el) {
      const t = el.getAttribute("title");
      if (t) { el.dataset.tip = t; el.removeAttribute("title"); }
      return el.dataset.tip || "";
    }

    function showTip(el) {
      const txt = upgradeTitle(el);
      if (!txt) return;
      curEl = el;
      tip.textContent = txt;
      tip.classList.remove("below");
      tip.classList.add("meas");
      const tr = tip.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      tip.classList.remove("meas");

      const below = r.top < 78;
      tip.classList.toggle("below", below);
      const cx = r.left + r.width * 0.5;
      const x = Math.max(10, Math.min(innerWidth - tr.width - 10, cx - tr.width * 0.5));
      const y = below ? (r.bottom + 10) : (r.top - tr.height - 10);
      tip.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`;
      tip.classList.add("on");
      tip.setAttribute("aria-hidden", "false");
    }

    function hideTip() {
      if (!curEl) return;
      curEl = null;
      tip.classList.remove("on");
      tip.setAttribute("aria-hidden", "true");
    }

    document.addEventListener("pointerover", e => {
      if (e.pointerType === "touch") return;
      const t = e.target.closest && e.target.closest("[title], [data-tip]");
      if (t && t !== curEl) showTip(t);
    }, { passive: true });
    document.addEventListener("pointerout", e => {
      if (!curEl) return;
      const rel = e.relatedTarget;
      if (!rel || !curEl.contains(rel)) hideTip();
    }, { passive: true });
    document.addEventListener("focusin", e => {
      const t = e.target.closest && e.target.closest("[title], [data-tip]");
      if (t) showTip(t);
    });
    document.addEventListener("focusout", hideTip);
    document.addEventListener("pointerdown", hideTip, { passive: true });
    addEventListener("scroll", hideTip, { passive: true });
  }

  /* =======================================================================
     9. #94 POINTER-ORIGIN LIQUID BUTTONS (Pure GPU scale, 0% idle CPU)
     ======================================================================= */
  if (FINE && !RM) {
    const LIQ_SEL = ".btn, .cpb, .cf-cta, .cfd-lab, .f3-cta";
    const setOrig = (btn, e) => {
      const r = btn.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const lx = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
      const ly = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
      btn.style.setProperty("--lx", `${lx.toFixed(1)}%`);
      btn.style.setProperty("--ly", `${ly.toFixed(1)}%`);
    };
    document.addEventListener("pointerover", e => {
      if (e.pointerType === "touch") return;
      const btn = e.target.closest && e.target.closest(LIQ_SEL);
      if (!btn || (e.relatedTarget && btn.contains(e.relatedTarget))) return;
      setOrig(btn, e);
    }, { passive: true });
    document.addEventListener("pointerout", e => {
      if (e.pointerType === "touch") return;
      const btn = e.target.closest && e.target.closest(LIQ_SEL);
      if (!btn || (e.relatedTarget && btn.contains(e.relatedTarget))) return;
      setOrig(btn, e);
    }, { passive: true });
  }
})();
