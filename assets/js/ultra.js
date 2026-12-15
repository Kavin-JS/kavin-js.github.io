/* Ultra interactive layer (v108):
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
        /* Airy liquid-crystal fracture shimmer (soft bandpass noise) */
        const len = Math.floor(ctx.sampleRate * 0.075);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass"; bp.frequency.value = 3400; bp.Q.value = 1.4;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, t);
        ng.gain.linearRampToValueAtTime(0.075, t + 0.006);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.074);
        src.connect(bp); bp.connect(ng); ng.connect(ctx.destination);
        src.start(t);
        /* Silky clear-glass & water-drop harmonic resonance */
        [1975.5, 2637.0, 3135.9, 3951.1, 4698.6, 5274.0].forEach((f, i) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          const st = t + 0.012 + i * 0.028 + Math.random() * 0.01;
          const dur = 0.14 + Math.random() * 0.12;
          o.type = "sine";
          o.frequency.setValueAtTime(f * (0.99 + Math.random() * 0.02), st);
          o.frequency.exponentialRampToValueAtTime(f * 0.965, st + dur);
          g.gain.setValueAtTime(0.0001, st);
          g.gain.linearRampToValueAtTime(0.024 / (1 + i * 0.14), st + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
          o.connect(g); g.connect(ctx.destination);
          o.start(st); o.stop(st + dur + 0.015);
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

  /* On-demand Clear Water-Glass Break Transition (optical liquid-crystal shards, 0% idle CPU, 60 FPS safe) */
  let shatterState = null;
  function stopShatter(flushCommit) {
    if (!shatterState) return;
    const st = shatterState;
    shatterState = null;
    cancelAnimationFrame(st.raf);
    if (st.accentTimer) clearTimeout(st.accentTimer);
    if (flushCommit && st.commit && !st.committed) {
      st.committed = true;
      try { st.commit(true); } catch (e) {}
    }
    try {
      st.cv.width = 0;
      st.cv.height = 0;
      st.cv.remove();
    } catch (e) {}
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopShatter(true); });

  function triggerGlassBreak(ox, oy, prevPal, nextPal, onBreakCommit) {
    if (RM || document.hidden) {
      if (onBreakCommit) onBreakCommit(true);
      return;
    }
    stopShatter(false);
    const W = innerWidth || 1, H = innerHeight || 1;
    const lowMem = !!window.__perfLite || W < 768 || (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    const dpr = Math.min(devicePixelRatio || 1, lowMem ? 1.0 : 1.25);

    const cv = document.createElement("canvas");
    cv.id = "kjs-shatter";
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:99999;pointer-events:none;display:block";
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    const ctx = cv.getContext("2d");
    if (!ctx) {
      if (onBreakCommit) onBreakCommit(true);
      return;
    }
    document.body.append(cv);

    const cx0 = Number.isFinite(ox) ? Math.max(28, Math.min(W - 28, ox)) : W * 0.5;
    const cy0 = Number.isFinite(oy) ? Math.max(28, Math.min(H - 28, oy)) : Math.min(H * 0.24, 170);
    const maxR = Math.hypot(Math.max(cx0, W - cx0), Math.max(cy0, H - cy0)) + 64;

    const SEGS = lowMem ? 9 : 12;
    const RINGS = lowMem ? 3 : 4;
    const ringFrac = lowMem ? [0.22, 0.54, 1.06] : [0.16, 0.38, 0.68, 1.08];

    /* Build smooth organic radial-concentric clear crystal fracture mesh */
    const baseAngles = [];
    for (let s = 0; s < SEGS; s++) {
      baseAngles.push((s / SEGS) * Math.PI * 2 + (Math.random() - 0.5) * (Math.PI / SEGS) * 0.44);
    }
    const grid = [];
    for (let r = 0; r < RINGS; r++) {
      const row = [];
      const rad = maxR * ringFrac[r];
      for (let s = 0; s < SEGS; s++) {
        const ang = baseAngles[s] + (Math.random() - 0.5) * (r === 0 ? 0.10 : 0.16);
        const rr = rad * (0.90 + Math.random() * 0.20);
        const px = cx0 + Math.cos(ang) * rr;
        const py = cy0 + Math.sin(ang) * rr;
        row.push([px, py, Math.hypot(px - cx0, py - cy0)]);
      }
      grid.push(row);
    }

    /* Precompute radial & ring vein segments with radial distances for smooth continuous wave growth */
    const veins = [];
    for (let s = 0; s < SEGS; s++) {
      let prevX = cx0, prevY = cy0, prevD = 0;
      for (let r = 0; r < RINGS; r++) {
        const pt = grid[r][s];
        veins.push([prevX, prevY, pt[0], pt[1], prevD, pt[2]]);
        prevX = pt[0]; prevY = pt[1]; prevD = pt[2];
      }
    }
    for (let r = 0; r < RINGS; r++) {
      for (let s = 0; s < SEGS; s++) {
        const a = grid[r][s], b = grid[r][(s + 1) % SEGS];
        const dMin = Math.min(a[2], b[2]) * 0.94;
        const dMax = Math.max(a[2], b[2]) * 1.02 + 12;
        veins.push([a[0], a[1], b[0], b[1], dMin, dMax]);
      }
    }

    const darkBg = document.documentElement.dataset.th === "dark" || scrollY < H * 0.85;
    const prevRgb = (prevPal && prevPal.rgb) || "196,203,214";
    const nextRgb = (nextPal && nextPal.rgb) || "255,86,58";

    /* Precompute local-space clear optical crystal facets + gentle fluid drift physics */
    const shards = [];
    function pushShard(pts) {
      let mx = 0, my = 0;
      for (let i = 0; i < pts.length; i++) { mx += pts[i][0]; my += pts[i][1]; }
      mx /= pts.length; my /= pts.length;
      const local = pts.map(p => [p[0] - mx, p[1] - my]);
      const dx = mx - cx0, dy = my - cy0;
      const dist = Math.hypot(dx, dy) || 1;
      const distNorm = Math.min(1, dist / maxR);
      const ux = dx / dist, uy = dy / dist;

      /* Precompute diagonal liquid specular sheen sub-facet (zero per-frame allocations) */
      const p0 = local[0], p1 = local[1], p2 = local[Math.min(2, local.length - 1)];
      const sheenPts = [
        p0,
        [p0[0] + (p1[0] - p0[0]) * 0.68, p0[1] + (p1[1] - p0[1]) * 0.68],
        [p0[0] + (p2[0] - p0[0]) * 0.44, p0[1] + (p2[1] - p0[1]) * 0.44]
      ];

      /* Smooth outward radial drift like crystal panes parting across water */
      const drift = (lowMem ? 150 : 195) + (1 - distNorm) * 235 + Math.random() * 85;
      const detachT = 0.075 + distNorm * 0.245;

      shards.push({
        x: mx, y: my, pts: local, sheen: sheenPts,
        vx: ux * drift + (Math.random() - 0.5) * 65,
        vy: uy * drift - 55 - Math.random() * 75,
        rot: 0, vrot: (Math.random() - 0.5) * 2.9,
        tilt: Math.random() * Math.PI, vtilt: 2.3 + Math.random() * 2.7,
        detachT,
        clearA: 0.045 + Math.random() * 0.045,
        tintA: 0.055 + Math.random() * 0.055,
        prismOff: (Math.random() < 0.5 ? 1 : -1) * 1.4,
        useAccent: Math.random() < 0.45
      });
    }

    for (let s = 0; s < SEGS; s++) {
      const s2 = (s + 1) % SEGS;
      pushShard([[cx0, cy0], grid[0][s], grid[0][s2]]);
      for (let r = 1; r < RINGS; r++) {
        pushShard([grid[r - 1][s], grid[r][s], grid[r][s2], grid[r - 1][s2]]);
      }
    }

    /* Clear water-crystal diamond droplets drifting smoothly from impact */
    const DROP_N = lowMem ? 12 : 20;
    const drops = [];
    for (let i = 0; i < DROP_N; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 140 + Math.random() * 340;
      drops.push({
        x: cx0, y: cy0,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 65,
        sz: 2.0 + Math.random() * 3.0,
        rot: Math.random() * Math.PI, vrot: (Math.random() - 0.5) * 6.5,
        aqua: i % 2 === 0
      });
    }

    const WAVE_DUR = 0.30;
    const COMMIT_AT = 0.145;
    const TOTAL_DUR = lowMem ? 1.05 : 1.24;
    let t0 = 0, prevT = 0;
    const state = { cv, raf: 0, accentTimer: 0, commit: onBreakCommit, committed: false };
    shatterState = state;

    function drawRippleAndVeins(elapsed, waveR) {
      /* 1. Soft liquid water-surface caustic ripples gliding ahead of the fracture wave */
      const ripP = Math.min(1, elapsed / 0.56);
      if (ripP < 1) {
        const easeR = 1 - Math.pow(1 - ripP, 3);
        const r1 = 10 + easeR * maxR * 0.88;
        const a1 = Math.pow(1 - ripP, 1.8);

        /* Soft translucent aqua-white water ring */
        ctx.strokeStyle = darkBg
          ? `rgba(215,244,255,${(a1 * 0.52).toFixed(3)})`
          : `rgba(18,32,56,${(a1 * 0.36).toFixed(3)})`;
        ctx.lineWidth = 2.6 - easeR * 1.4;
        ctx.beginPath(); ctx.arc(cx0, cy0, r1, 0, Math.PI * 2); ctx.stroke();

        /* Secondary chromatic accent ripple trailing slightly behind */
        if (ripP > 0.06) {
          const rp2 = (ripP - 0.06) / 0.94;
          const e2 = 1 - Math.pow(1 - rp2, 2.6);
          const r2 = 8 + e2 * maxR * 0.72;
          const a2 = Math.pow(1 - rp2, 1.7);
          ctx.strokeStyle = `rgba(${nextRgb},${(a2 * 0.62).toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(cx0, cy0, r2, 0, Math.PI * 2); ctx.stroke();
        }
      }

      /* 2. Soft water-drop impact sheen at origin (fades cleanly within 280ms) */
      if (elapsed < 0.28) {
        const ig = 1 - elapsed / 0.28;
        const rad = 42 + (1 - ig) * 96;
        const grd = ctx.createRadialGradient(cx0, cy0, 0, cx0, cy0, rad);
        grd.addColorStop(0, `rgba(255,255,255,${(ig * 0.72).toFixed(3)})`);
        grd.addColorStop(0.32, `rgba(205,242,255,${(ig * 0.32).toFixed(3)})`);
        grd.addColorStop(0.65, `rgba(${nextRgb},${(ig * 0.18).toFixed(3)})`);
        grd.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(cx0, cy0, rad, 0, Math.PI * 2); ctx.fill();
      }

      /* 3. Smoothly propagating hair-thin crystal fracture veins (fade out as shards separate) */
      if (elapsed < 0.44) {
        const veinFade = elapsed < 0.20 ? 1 : Math.max(0, 1 - (elapsed - 0.20) / 0.24);
        ctx.lineCap = "round";
        ctx.beginPath();
        for (let i = 0; i < veins.length; i++) {
          const v = veins[i];
          if (waveR <= v[4]) continue;
          const frac = Math.min(1, (waveR - v[4]) / Math.max(1, v[5] - v[4]));
          const ex = v[0] + (v[2] - v[0]) * frac;
          const ey = v[1] + (v[3] - v[1]) * frac;
          ctx.moveTo(v[0], v[1]);
          ctx.lineTo(ex, ey);
        }
        /* Optical water-refraction outer edge */
        ctx.strokeStyle = darkBg
          ? `rgba(195,238,255,${(veinFade * 0.28).toFixed(3)})`
          : `rgba(18,32,56,${(veinFade * 0.22).toFixed(3)})`;
        ctx.lineWidth = 2.8;
        ctx.stroke();

        /* Razor-sharp clear crystal fracture core */
        ctx.strokeStyle = darkBg
          ? `rgba(255,255,255,${(veinFade * 0.88).toFixed(3)})`
          : `rgba(255,255,255,${(veinFade * 0.92).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }

    /* Paint initial smooth ripple + center crystal star immediately on frame 0 */
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawRippleAndVeins(0.02, maxR * 0.14);

    function drawFrame(now) {
      if (shatterState !== state) return;
      if (!t0) { t0 = now; prevT = now; }
      const elapsed = (now - t0) / 1000;
      const dt = Math.min(0.033, Math.max(0.001, (now - prevT) / 1000));
      prevT = now;

      if (elapsed >= TOTAL_DUR) { stopShatter(true); return; }

      /* Commit new palette smoothly right as the central crystal wave opens */
      if (!state.committed && elapsed >= COMMIT_AT) {
        state.committed = true;
        if (state.commit) state.commit(false);
      }

      const waveP = Math.min(1, elapsed / WAVE_DUR);
      const waveR = (1 - Math.pow(1 - waveP, 2.8)) * maxR;
      const drag = Math.exp(-1.55 * dt);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      drawRippleAndVeins(elapsed, waveR);

      /* Render progressively detaching, water-clear optical glass facets */
      for (let i = 0; i < shards.length; i++) {
        const sh = shards[i];
        const age = elapsed - sh.detachT;
        if (age <= 0) continue;

        /* Smooth cubic ramp-in as shard parts from the pane + silky fade-out */
        const life = Math.min(1, age / Math.max(0.35, TOTAL_DUR - sh.detachT));
        const enter = Math.min(1, age / 0.08);
        const fade = enter * (life > 0.48 ? Math.pow(1 - (life - 0.48) / 0.52, 1.65) : 1);
        if (fade <= 0.004) continue;

        /* Gentle buoyant fluid-glass drift + soft gravity */
        sh.vy += 880 * dt;
        sh.vx *= drag;
        sh.vy *= (1 - 0.35 * dt);
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.rot += sh.vrot * dt;
        sh.tilt += sh.vtilt * dt;

        if (sh.y > H + 260 || sh.x < -260 || sh.x > W + 260) continue;

        const cosT = Math.cos(sh.tilt);
        const sy = 0.44 + 0.56 * Math.abs(cosT);
        const glint = Math.pow(Math.abs(Math.sin(sh.tilt)), 2.2);

        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rot);
        ctx.scale(1, sy);

        ctx.beginPath();
        ctx.moveTo(sh.pts[0][0], sh.pts[0][1]);
        for (let j = 1; j < sh.pts.length; j++) ctx.lineTo(sh.pts[j][0], sh.pts[j][1]);
        ctx.closePath();

        /* 1. Water-clear optical glass fill (ultra-transparent so underlying UI stays sharp!) */
        ctx.fillStyle = darkBg
          ? `rgba(218,242,255,${((sh.clearA + glint * 0.09) * fade).toFixed(3)})`
          : `rgba(28,44,68,${((sh.clearA + glint * 0.07) * fade).toFixed(3)})`;
        ctx.fill();

        /* Whisper of outgoing theme refraction tint */
        ctx.fillStyle = `rgba(${prevRgb},${(sh.tintA * fade).toFixed(3)})`;
        ctx.fill();

        /* 2. Travelling liquid-surface specular sheen slice across one crystal facet */
        const sheenA = (0.08 + glint * 0.34) * fade;
        ctx.beginPath();
        ctx.moveTo(sh.sheen[0][0], sh.sheen[0][1]);
        ctx.lineTo(sh.sheen[1][0], sh.sheen[1][1]);
        ctx.lineTo(sh.sheen[2][0], sh.sheen[2][1]);
        ctx.closePath();
        ctx.fillStyle = `rgba(255,255,255,${sheenA.toFixed(3)})`;
        ctx.fill();

        /* 3. Prismatic optical dispersion rim (subtle offset aqua/accent edge + razor-clear white bevel) */
        ctx.beginPath();
        ctx.moveTo(sh.pts[0][0] + sh.prismOff, sh.pts[0][1] + sh.prismOff);
        for (let j = 1; j < sh.pts.length; j++) ctx.lineTo(sh.pts[j][0] + sh.prismOff, sh.pts[j][1] + sh.prismOff);
        ctx.closePath();
        ctx.strokeStyle = sh.useAccent
          ? `rgba(${nextRgb},${(0.46 * fade).toFixed(3)})`
          : `rgba(175,235,255,${(0.42 * fade).toFixed(3)})`;
        ctx.lineWidth = 1.05;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(sh.pts[0][0], sh.pts[0][1]);
        for (let j = 1; j < sh.pts.length; j++) ctx.lineTo(sh.pts[j][0], sh.pts[j][1]);
        ctx.closePath();
        ctx.strokeStyle = darkBg
          ? `rgba(255,255,255,${((0.56 + glint * 0.36) * fade).toFixed(3)})`
          : `rgba(16,24,40,${((0.42 + glint * 0.25) * fade).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.restore();
      }

      /* 4. Clear crystal diamond water-droplets drifting outward */
      const dropFade = elapsed < 0.12 ? elapsed / 0.12 : Math.pow(Math.max(0, 1 - (elapsed - 0.12) / (TOTAL_DUR * 0.72)), 1.5);
      if (dropFade > 0.01) {
        for (let i = 0; i < drops.length; i++) {
          const d = drops[i];
          d.vy += 680 * dt;
          d.vx *= drag;
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.rot += d.vrot * dt;
          if (d.y > H + 40 || d.x < -40 || d.x > W + 40) continue;
          ctx.save();
          ctx.translate(d.x, d.y);
          ctx.rotate(d.rot);
          ctx.beginPath();
          ctx.moveTo(0, -d.sz);
          ctx.lineTo(d.sz * 0.65, 0);
          ctx.lineTo(0, d.sz);
          ctx.lineTo(-d.sz * 0.65, 0);
          ctx.closePath();
          ctx.fillStyle = d.aqua
            ? `rgba(210,244,255,${(0.86 * dropFade).toFixed(3)})`
            : `rgba(255,255,255,${(0.92 * dropFade).toFixed(3)})`;
          ctx.fill();
          ctx.restore();
        }
      }

      state.raf = requestAnimationFrame(drawFrame);
    }
    state.raf = requestAnimationFrame(drawFrame);
  }
  window.__glassBreak = triggerGlassBreak;

  function applyPaletteNow(a, deferHeavyEvent) {
    const k = a.k;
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
    const emit = () => dispatchEvent(new CustomEvent("kjs:accent", { detail: { key: k, modeKey: a.modeKey, hex: a.hex, rgb: a.rgb, acc2: a.acc2, acc2Rgb: a.acc2Rgb, ctBg: a.ctBg, ctInk: a.ctInk } }));
    if (deferHeavyEvent) {
      const tId = setTimeout(emit, 24);
      if (shatterState) shatterState.accentTimer = tId;
    } else {
      emit();
    }
  }

  function setAccent(key, silent, opts) {
    const prevKey = curAccKey;
    const prevPal = resolvePalette(prevKey);
    const a = resolvePalette(key);
    const k = a.k;
    const changed = k !== prevKey;
    curAccKey = k;

    const wantShatter = !silent && ((opts && opts.shatter !== undefined) ? opts.shatter : changed);
    if (wantShatter) {
      let ox = opts && opts.x, oy = opts && opts.y;
      if (!Number.isFinite(ox) || !Number.isFinite(oy)) {
        const dot = document.querySelector(".nav-dot");
        const dr = dot && dot.getBoundingClientRect();
        if (dr && dr.width) { ox = dr.left + dr.width * 0.5; oy = dr.top + dr.height * 0.5; }
      }
      playSfx("shatter");
      triggerGlassBreak(ox, oy, prevPal, a, (immediate) => {
        applyPaletteNow(a, !immediate);
      });
      if (!(opts && opts.noToast)) toast(`Palette → ${a.name}`);
      return;
    }

    applyPaletteNow(a, false);
    if (!silent) {
      playSfx("mode");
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
      setAccent(b.dataset.acc, false, { x: ox, y: oy, shatter: true });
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

})();
