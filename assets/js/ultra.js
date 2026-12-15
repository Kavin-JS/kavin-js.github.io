/* Ultra interactive layer (v105):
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
      } else if (type === "shatter") {
        /* Crisp impact crack burst (filtered noise) */
        const len = Math.floor(ctx.sampleRate * 0.09);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass"; hp.frequency.value = 1900;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.11, t);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.088);
        src.connect(hp); hp.connect(ng); ng.connect(ctx.destination);
        src.start(t);
        /* Staggered crystalline glass shard pings */
        [2480, 3190, 3920, 4650, 5280, 3540, 6120].forEach((f, i) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          const st = t + 0.015 + i * 0.022 + Math.random() * 0.014;
          const dur = 0.065 + Math.random() * 0.075;
          o.type = i % 2 === 0 ? "sine" : "triangle";
          o.frequency.setValueAtTime(f + (Math.random() - 0.5) * 260, st);
          o.frequency.exponentialRampToValueAtTime(f * 0.88, st + dur);
          g.gain.setValueAtTime(0.0001, st);
          g.gain.linearRampToValueAtTime(0.026 / (1 + i * 0.12), st + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
          o.connect(g); g.connect(ctx.destination);
          o.start(st); o.stop(st + dur + 0.01);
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
     2. STUDIO PALETTE ENGINE (Default: Bright = Raw Titanium & Steel · Dark = Swiss Editorial Press)
     ======================================================================= */
  const STUDIO_MODES = {
    light: { hex: "#c4cbd6", dim: "#8d96a6", rgb: "196,203,214", ink: "#2047b8", acc2: "#4d7dff", acc2Rgb: "77,125,255",  ctBg: "#d6dce6", ctInk: "#0a0b0e", name: "Raw Titanium & Steel" },
    dark:  { hex: "#ff563a", dim: "#c82216", rgb: "255,86,58",   ink: "#b82014", acc2: "#ff8a6e", acc2Rgb: "255,138,110", ctBg: "#f6f4ed", ctInk: "#0a0d14", name: "Swiss Editorial Press" }
  };
  const ACCENTS = {
    studio:  { adaptive: true, name: "Titanium · Swiss" },
    ironman: { hex: "#f5b82e", dim: "#c98a00", rgb: "245,184,46",  ink: "#a81919", acc2: "#ff463a", acc2Rgb: "255,70,58",   ctBg: "#f2cf74", ctInk: "#0e0809", name: "Iron Man" },
    cap:     { hex: "#68a4ff", dim: "#2b6be6", rgb: "104,164,255", ink: "#183c8c", acc2: "#f04452", acc2Rgb: "240,68,82",   ctBg: "#dce6f5", ctInk: "#070b14", name: "Captain America" },
    emerald: { hex: "#34d88f", dim: "#009e60", rgb: "52,216,143",  ink: "#086640", acc2: "#66e8b8", acc2Rgb: "102,232,184", ctBg: "#d5ebe0", ctInk: "#080d0b", name: "Precision Emerald" },
    cadmium: { hex: "#f5c400", dim: "#c49b00", rgb: "245,196,0",   ink: "#7c5800", acc2: "#ff8f24", acc2Rgb: "255,143,36",  ctBg: "#f2cf46", ctInk: "#0b0b0d", name: "Carbon & Cadmium" }
  };

  let curAccKey = "studio";
  function resolvePalette(key) {
    const k = ACCENTS[key] ? key : "studio";
    if (k === "studio") {
      const dark = document.documentElement.dataset.th === "dark";
      return { k, ...(dark ? STUDIO_MODES.dark : STUDIO_MODES.light), modeKey: dark ? "swiss" : "titanium" };
    }
    return { k, ...ACCENTS[k], modeKey: k };
  }

  /* On-demand Tempered Glass Break Transition (0% idle CPU, 4GB RAM safe, auto-teardown) */
  let shatterState = null;
  function stopShatter() {
    if (!shatterState) return;
    cancelAnimationFrame(shatterState.raf);
    try {
      shatterState.cv.width = 0;
      shatterState.cv.height = 0;
      shatterState.cv.remove();
    } catch (e) {}
    shatterState = null;
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopShatter(); });

  function triggerGlassBreak(ox, oy, prevPal, nextPal) {
    if (RM || window.__perfLite || document.hidden) return;
    stopShatter();
    const W = innerWidth || 1, H = innerHeight || 1;
    const lowMem = W < 768 || (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    const dpr = Math.min(devicePixelRatio || 1, lowMem ? 1.0 : 1.25);

    const cv = document.createElement("canvas");
    cv.id = "kjs-shatter";
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:9999;pointer-events:none;display:block";
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    document.body.append(cv);

    const cx0 = Number.isFinite(ox) ? Math.max(24, Math.min(W - 24, ox)) : W * 0.5;
    const cy0 = Number.isFinite(oy) ? Math.max(24, Math.min(H - 24, oy)) : Math.min(H * 0.22, 160);
    const maxR = Math.hypot(Math.max(cx0, W - cx0), Math.max(cy0, H - cy0)) + 48;

    const SEGS = lowMem ? 9 : 12;
    const RINGS = lowMem ? 3 : 4;
    const ringFrac = lowMem ? [0.22, 0.56, 1.05] : [0.16, 0.38, 0.70, 1.06];

    /* Build radial-concentric jagged fracture mesh centered on impact point */
    const baseAngles = [];
    for (let s = 0; s < SEGS; s++) {
      baseAngles.push((s / SEGS) * Math.PI * 2 + (Math.random() - 0.5) * (Math.PI / SEGS) * 0.58);
    }
    const grid = [];
    for (let r = 0; r < RINGS; r++) {
      const row = [];
      const rad = maxR * ringFrac[r];
      for (let s = 0; s < SEGS; s++) {
        const ang = baseAngles[s] + (Math.random() - 0.5) * (r === 0 ? 0.14 : 0.2);
        const rr = rad * (0.86 + Math.random() * 0.28);
        row.push([cx0 + Math.cos(ang) * rr, cy0 + Math.sin(ang) * rr]);
      }
      grid.push(row);
    }

    const darkBg = document.documentElement.dataset.th === "dark" || scrollY < H * 0.85;
    const prevRgb = (prevPal && prevPal.rgb) || "196,203,214";
    const nextRgb = (nextPal && nextPal.rgb) || "255,86,58";
    const nextHex = (nextPal && nextPal.hex) || "#ff563a";

    /* Precompute local-space shard polygons + blast physics (zero per-frame alloc) */
    const shards = [];
    function pushShard(pts, ringIdx) {
      let mx = 0, my = 0;
      for (let i = 0; i < pts.length; i++) { mx += pts[i][0]; my += pts[i][1]; }
      mx /= pts.length; my /= pts.length;
      const local = pts.map(p => [p[0] - mx, p[1] - my]);
      const dx = mx - cx0, dy = my - cy0;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist, uy = dy / dist;
      const blast = (lowMem ? 240 : 310) + (1 - Math.min(1, dist / maxR)) * 340 + Math.random() * 160;
      shards.push({
        x: mx, y: my, pts: local,
        vx: ux * blast + (Math.random() - 0.5) * 140,
        vy: uy * blast - 95 - Math.random() * 140,
        rot: 0, vrot: (Math.random() - 0.5) * 6.8,
        tumble: Math.random() * Math.PI, vtumble: 4.5 + Math.random() * 5.2,
        delay: 0.088 + ringIdx * 0.02 + Math.random() * 0.022,
        tint: 0.07 + Math.random() * 0.10,
        baseAlpha: (darkBg ? 0.54 : 0.44) + Math.random() * 0.14
      });
    }

    for (let s = 0; s < SEGS; s++) {
      const s2 = (s + 1) % SEGS;
      pushShard([[cx0, cy0], grid[0][s], grid[0][s2]], 0);
      for (let r = 1; r < RINGS; r++) {
        pushShard([grid[r - 1][s], grid[r][s], grid[r][s2], grid[r - 1][s2]], r);
      }
    }

    const CRACK_DUR = 0.115;
    const TOTAL_DUR = lowMem ? 0.72 : 0.80;
    const t0 = performance.now();
    let prevT = t0;
    const state = { cv, raf: 0 };
    shatterState = state;

    function drawFrame(now) {
      if (shatterState !== state) return;
      const elapsed = (now - t0) / 1000;
      const dt = Math.min(0.05, Math.max(0.001, (now - prevT) / 1000));
      prevT = now;

      if (elapsed >= TOTAL_DUR) { stopShatter(); return; }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      if (elapsed < CRACK_DUR) {
        /* Stage 1: Impact flash + spiderweb glass fracture lines snapping outward */
        const k = elapsed / CRACK_DUR;
        const paneAlpha = (darkBg ? 0.48 : 0.36) * (1 - k * 0.25);
        ctx.fillStyle = darkBg ? `rgba(10,12,18,${paneAlpha.toFixed(3)})` : `rgba(242,244,248,${paneAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);

        /* Subtle previous-accent glass tint wash */
        ctx.fillStyle = `rgba(${prevRgb},${(0.10 * (1 - k * 0.3)).toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);

        /* Radial shockwave impact ring */
        const rWave = 14 + k * Math.min(W, H) * 0.38;
        ctx.strokeStyle = `rgba(${nextRgb},${((1 - k * 0.55) * 0.85).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(cx0, cy0, rWave, 0, Math.PI * 2); ctx.stroke();

        /* White-hot spiderweb fracture rays & concentric rings */
        const reach = Math.min(RINGS, Math.ceil((k * 1.15) * RINGS));
        ctx.lineCap = "round";
        ctx.strokeStyle = `rgba(255,255,255,${(0.75 + k * 0.2).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let s = 0; s < SEGS; s++) {
          ctx.moveTo(cx0, cy0);
          for (let r = 0; r < reach; r++) ctx.lineTo(grid[r][s][0], grid[r][s][1]);
        }
        for (let r = 0; r < reach; r++) {
          ctx.moveTo(grid[r][0][0], grid[r][0][1]);
          for (let s = 1; s <= SEGS; s++) ctx.lineTo(grid[r][s % SEGS][0], grid[r][s % SEGS][1]);
        }
        ctx.stroke();

        /* Impact core star flash */
        const grd = ctx.createRadialGradient(cx0, cy0, 0, cx0, cy0, 96);
        grd.addColorStop(0, "rgba(255,255,255,.92)");
        grd.addColorStop(0.28, `rgba(${nextRgb},.55)`);
        grd.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(cx0, cy0, 96, 0, Math.PI * 2); ctx.fill();
      } else {
        /* Stage 2: Detached tempered glass shards bursting outward & falling under gravity */
        const p2 = (elapsed - CRACK_DUR) / (TOTAL_DUR - CRACK_DUR);
        const fade = p2 > 0.55 ? Math.max(0, 1 - (p2 - 0.55) / 0.45) : 1;

        for (let i = 0; i < shards.length; i++) {
          const sh = shards[i];
          const age = elapsed - sh.delay;
          if (age > 0) {
            sh.vy += 1820 * dt;
            sh.vx *= (1 - 0.85 * dt);
            sh.x += sh.vx * dt;
            sh.y += sh.vy * dt;
            sh.rot += sh.vrot * dt;
            sh.tumble += sh.vtumble * dt;
          }
          if (sh.y > H + 260 || sh.x < -260 || sh.x > W + 260) continue;

          const glint = age > 0 ? Math.pow(Math.abs(Math.sin(sh.tumble)), 3) : 0;
          const sy = age > 0 ? (0.38 + 0.62 * Math.abs(Math.cos(sh.tumble))) : 1;

          ctx.save();
          ctx.translate(sh.x, sh.y);
          ctx.rotate(sh.rot);
          ctx.scale(1, sy);

          ctx.beginPath();
          ctx.moveTo(sh.pts[0][0], sh.pts[0][1]);
          for (let j = 1; j < sh.pts.length; j++) ctx.lineTo(sh.pts[j][0], sh.pts[j][1]);
          ctx.closePath();

          /* Glass shard body (smoked glass + brief light-catching specular flash) */
          const bodyA = sh.baseAlpha * fade;
          if (glint > 0.52) {
            ctx.fillStyle = `rgba(255,255,255,${((glint - 0.35) * 0.58 * fade).toFixed(3)})`;
          } else {
            ctx.fillStyle = darkBg
              ? `rgba(14,17,24,${bodyA.toFixed(3)})`
              : `rgba(244,246,250,${bodyA.toFixed(3)})`;
          }
          ctx.fill();

          /* Subtle old-theme glass tint */
          ctx.fillStyle = `rgba(${prevRgb},${(sh.tint * fade).toFixed(3)})`;
          ctx.fill();

          /* Razor-sharp specular glass fracture bevel */
          ctx.strokeStyle = i % 3 === 0
            ? `rgba(${nextRgb},${(0.68 * fade).toFixed(3)})`
            : `rgba(255,255,255,${(0.72 * fade).toFixed(3)})`;
          ctx.lineWidth = 1.25;
          ctx.stroke();

          ctx.restore();
        }

        /* Lingering faint impact ring fade */
        if (p2 < 0.28) {
          const rf = 1 - p2 / 0.28;
          ctx.strokeStyle = nextHex;
          ctx.globalAlpha = rf * 0.45;
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(cx0, cy0, 14 + (1 + p2 * 2.2) * Math.min(W, H) * 0.38, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      state.raf = requestAnimationFrame(drawFrame);
    }
    state.raf = requestAnimationFrame(drawFrame);
  }
  window.__glassBreak = triggerGlassBreak;

  function setAccent(key, silent, opts) {
    const prevKey = curAccKey;
    const prevPal = resolvePalette(prevKey);
    const a = resolvePalette(key);
    const k = a.k;
    const changed = k !== prevKey;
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
    try { localStorage.setItem("kjs-pal2", k); } catch (e) {}
    document.querySelectorAll(".nav-acc button[data-acc]").forEach(b => {
      const on = b.dataset.acc === k;
      b.classList.toggle("on", on);
      b.setAttribute("aria-checked", on ? "true" : "false");
    });
    dispatchEvent(new CustomEvent("kjs:accent", { detail: { key: k, modeKey: a.modeKey, hex: a.hex, rgb: a.rgb, acc2: a.acc2, acc2Rgb: a.acc2Rgb, ctBg: a.ctBg, ctInk: a.ctInk } }));
    if (!silent) {
      const wantShatter = (opts && opts.shatter !== undefined) ? opts.shatter : changed;
      if (wantShatter) {
        let ox = opts && opts.x, oy = opts && opts.y;
        if (!Number.isFinite(ox) || !Number.isFinite(oy)) {
          const dot = document.querySelector(".nav-dot");
          const dr = dot && dot.getBoundingClientRect();
          if (dr && dr.width) { ox = dr.left + dr.width * 0.5; oy = dr.top + dr.height * 0.5; }
        }
        triggerGlassBreak(ox, oy, prevPal, a);
        playSfx("shatter");
      } else {
        playSfx("mode");
      }
      if (!(opts && opts.noToast)) toast(`Palette → ${a.name}`);
    }
  }
  const syncPalette = () => setAccent(curAccKey, true);
  window.__syncPalette = syncPalette;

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
      const r = b.getBoundingClientRect();
      const ox = e.clientX || (r.left + r.width * 0.5);
      const oy = e.clientY || (r.top + r.height * 0.5);
      closePal(false);
      setAccent(b.dataset.acc, false, { x: ox, y: oy });
    });
  });
  try {
    const qp = (new URLSearchParams(location.search).get("palette") || "").toLowerCase();
    const savedAcc = ACCENTS[qp] ? qp : localStorage.getItem("kjs-pal2");
    setAccent(savedAcc && ACCENTS[savedAcc] ? savedAcc : "studio", true);
  } catch (e) { setAccent("studio", true); }
  window.__setAccent = setAccent;
  window.__setPalette = setAccent;

  /* =======================================================================
     3. CONTEXTUAL CURSOR RETICLE + CLICK SHOCKWAVE + COPY CONFETTI
     ======================================================================= */
  function spawnConfetti(x, y) {
    if (RM) return;
    const acc = resolvePalette(curAccKey);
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
      if (el.closest(".cfx.pond")) return "TAP / RIPPLE";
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
      if (innerWidth <= 1240) return;
      const y = innerHeight * .42;
      let cur = 0;
      targets.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= y) cur = i;
      });
      links.forEach((a, i) => a.classList.toggle("on", i === cur));
    };
    addEventListener("scroll", () => { if (innerWidth <= 1240 || rq) return; rq = requestAnimationFrame(updRail); }, { passive: true });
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
        syncPalette();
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
    let trailRgb = (resolvePalette(curAccKey)).rgb;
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

  /* =======================================================================
     10. MOBILE DRAWER & COLLAPSIBLE 3D CONTROLS (Active on <= 740px only)
     ======================================================================= */
  (() => {
    const nav = document.getElementById("topnav");
    const mobBtn = document.getElementById("nav-mob-btn");
    if (nav && mobBtn) {
      const closeNav = (refocus) => {
        if (!nav.classList.contains("mob-open")) return;
        nav.classList.remove("mob-open");
        mobBtn.setAttribute("aria-expanded", "false");
        mobBtn.textContent = "☰";
        if (refocus) mobBtn.focus({ preventScroll: true });
      };
      const openNav = () => {
        closePal(false);
        nav.classList.add("mob-open");
        mobBtn.setAttribute("aria-expanded", "true");
        mobBtn.textContent = "×";
        playSfx("click");
      };
      mobBtn.addEventListener("click", e => {
        e.stopPropagation();
        if (nav.classList.contains("mob-open")) closeNav(false);
        else openNav();
      });
      if (palDot) palDot.addEventListener("click", () => closeNav(false));
      nav.querySelectorAll("ul a").forEach(a => a.addEventListener("click", () => closeNav(false)));
      document.addEventListener("pointerdown", e => {
        if (nav.classList.contains("mob-open") && !nav.contains(e.target)) closeNav(false);
      }, { passive: true });
      addEventListener("keydown", e => {
        if (e.key === "Escape" && nav.classList.contains("mob-open")) { e.preventDefault(); closeNav(true); }
      });
      addEventListener("resize", () => { if (innerWidth > 740) closeNav(false); });
    }

    const hmBtn = document.getElementById("hm-mob-btn");
    const hmBar = document.getElementById("hero-modes");
    if (hmBtn && hmBar) {
      hmBtn.addEventListener("click", () => {
        const open = hmBar.classList.toggle("mob-open");
        hmBtn.setAttribute("aria-expanded", open ? "true" : "false");
        playSfx("click");
      });
    }
  })();
})();
