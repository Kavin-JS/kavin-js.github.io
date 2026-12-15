/* Kavin JS · Continuous Editorial Scroll Engine (v201)
   Single unified auto-sleeping rAF choreographer · Zero per-frame layout reads · 60 FPS on 4GB/8GB hardware. */
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Service Worker ---------- */
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
  }

  /* ---------- Toast ---------- */
  let toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.id = "kjs-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.append(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("on"), 2200);
  }

  /* ---------- Opt-in Subtle Crystal Web Audio SFX ---------- */
  let sfxOn = false, ac = null;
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
      if (type === "shatter") {
        const len = Math.floor(ctx.sampleRate * 0.075);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8);
        const src = ctx.createBufferSource(); src.buffer = buf;
        const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 3400; bp.Q.value = 1.4;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, t);
        ng.gain.linearRampToValueAtTime(0.07, t + 0.006);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.074);
        src.connect(bp); bp.connect(ng); ng.connect(ctx.destination); src.start(t);
        [1975.5, 2637.0, 3135.9, 3951.1, 4698.6].forEach((f, i) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          const st = t + 0.012 + i * 0.026;
          o.type = "sine"; o.frequency.setValueAtTime(f, st); o.frequency.exponentialRampToValueAtTime(f * 0.965, st + 0.18);
          g.gain.setValueAtTime(0.0001, st); g.gain.linearRampToValueAtTime(0.022 / (1 + i * 0.15), st + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0001, st + 0.18);
          o.connect(g); g.connect(ctx.destination); o.start(st); o.stop(st + 0.2);
        });
      } else {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.setValueAtTime(type === "mode" ? 520 : 380, t);
        o.frequency.exponentialRampToValueAtTime(type === "mode" ? 760 : 220, t + 0.06);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.03, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.08);
      }
    } catch (e) {}
  }

  const sfxBtn = $("#ft-sfx");
  function syncSfxBtn() {
    if (!sfxBtn) return;
    sfxBtn.setAttribute("aria-pressed", sfxOn ? "true" : "false");
    sfxBtn.textContent = sfxOn ? "Sound: ON" : "Sound: OFF";
  }
  syncSfxBtn();
  if (sfxBtn) {
    sfxBtn.addEventListener("click", () => {
      sfxOn = !sfxOn;
      try { localStorage.setItem("kjs-sfx", sfxOn ? "1" : "0"); } catch (e) {}
      syncSfxBtn();
      if (sfxOn) playSfx("mode");
      toast(sfxOn ? "Sound ON" : "Sound OFF");
    });
  }

  /* ---------- Palette Engine + Clear Water-Glass Break Transition ---------- */
  const PAL_META = {
    studio:  { name: "Titanium · Swiss", lightRgb: "32,71,184",  darkRgb: "255,86,58" },
    ironman: { name: "Iron Man",         lightRgb: "168,25,25",  darkRgb: "245,184,46" },
    cap:     { name: "Captain America",  lightRgb: "24,60,140",  darkRgb: "104,164,255" },
    emerald: { name: "Precision Emerald",lightRgb: "8,102,64",   darkRgb: "52,216,143" },
    cadmium: { name: "Carbon & Cadmium", lightRgb: "124,88,0",   darkRgb: "245,196,0" }
  };

  let curPal = document.documentElement.dataset.acc || "studio";
  if (!PAL_META[curPal]) curPal = "studio";

  function palRgb(key) {
    const m = PAL_META[key] || PAL_META.studio;
    return document.documentElement.dataset.th === "dark" ? m.darkRgb : m.lightRgb;
  }

  let shatterState = null;
  function stopShatter(flush) {
    if (!shatterState) return;
    const st = shatterState;
    shatterState = null;
    cancelAnimationFrame(st.raf);
    if (flush && st.commit && !st.committed) { st.committed = true; st.commit(); }
    try { st.cv.width = 0; st.cv.height = 0; st.cv.remove(); } catch (e) {}
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopShatter(true); });

  function triggerWaterGlassBreak(ox, oy, prevRgb, nextRgb, onCommit) {
    if (RM || document.hidden) { if (onCommit) onCommit(); return; }
    stopShatter(false);
    const W = innerWidth || 1, H = innerHeight || 1;
    const lowMem = W < 768 || (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    const dpr = Math.min(devicePixelRatio || 1, lowMem ? 1.0 : 1.25);

    const cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:9999;pointer-events:none;display:block";
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const ctx = cv.getContext("2d");
    if (!ctx) { if (onCommit) onCommit(); return; }
    document.body.append(cv);

    const cx0 = Number.isFinite(ox) ? Math.max(24, Math.min(W - 24, ox)) : W * 0.5;
    const cy0 = Number.isFinite(oy) ? Math.max(24, Math.min(H - 24, oy)) : 90;
    const maxR = Math.hypot(Math.max(cx0, W - cx0), Math.max(cy0, H - cy0)) + 56;
    const darkBg = document.documentElement.dataset.th === "dark";

    const SEGS = lowMem ? 9 : 12, RINGS = lowMem ? 3 : 4;
    const ringFrac = lowMem ? [0.22, 0.54, 1.06] : [0.16, 0.38, 0.68, 1.08];
    const baseAng = Array.from({ length: SEGS }, (_, s) => (s / SEGS) * Math.PI * 2 + (Math.random() - 0.5) * (Math.PI / SEGS) * 0.44);
    const grid = [];
    for (let r = 0; r < RINGS; r++) {
      const row = [], rad = maxR * ringFrac[r];
      for (let s = 0; s < SEGS; s++) {
        const a = baseAng[s] + (Math.random() - 0.5) * (r === 0 ? 0.1 : 0.16);
        const rr = rad * (0.9 + Math.random() * 0.2);
        const px = cx0 + Math.cos(a) * rr, py = cy0 + Math.sin(a) * rr;
        row.push([px, py, Math.hypot(px - cx0, py - cy0)]);
      }
      grid.push(row);
    }

    const veins = [];
    for (let s = 0; s < SEGS; s++) {
      let px = cx0, py = cy0, pd = 0;
      for (let r = 0; r < RINGS; r++) {
        const pt = grid[r][s];
        veins.push([px, py, pt[0], pt[1], pd, pt[2]]);
        px = pt[0]; py = pt[1]; pd = pt[2];
      }
    }
    for (let r = 0; r < RINGS; r++) {
      for (let s = 0; s < SEGS; s++) {
        const a = grid[r][s], b = grid[r][(s + 1) % SEGS];
        veins.push([a[0], a[1], b[0], b[1], Math.min(a[2], b[2]) * 0.94, Math.max(a[2], b[2]) * 1.02 + 10]);
      }
    }

    const shards = [];
    function addShard(pts) {
      let mx = 0, my = 0;
      for (let i = 0; i < pts.length; i++) { mx += pts[i][0]; my += pts[i][1]; }
      mx /= pts.length; my /= pts.length;
      const local = pts.map(p => [p[0] - mx, p[1] - my]);
      const dx = mx - cx0, dy = my - cy0, dist = Math.hypot(dx, dy) || 1;
      const dn = Math.min(1, dist / maxR), drift = (lowMem ? 145 : 190) + (1 - dn) * 230 + Math.random() * 80;
      const p0 = local[0], p1 = local[1], p2 = local[Math.min(2, local.length - 1)];
      shards.push({
        x: mx, y: my, pts: local,
        sheen: [p0, [p0[0] + (p1[0] - p0[0]) * 0.66, p0[1] + (p1[1] - p0[1]) * 0.66], [p0[0] + (p2[0] - p0[0]) * 0.44, p0[1] + (p2[1] - p0[1]) * 0.44]],
        vx: (dx / dist) * drift + (Math.random() - 0.5) * 60,
        vy: (dy / dist) * drift - 50 - Math.random() * 70,
        rot: 0, vrot: (Math.random() - 0.5) * 2.8,
        tilt: Math.random() * Math.PI, vtilt: 2.3 + Math.random() * 2.6,
        detachT: 0.07 + dn * 0.24,
        clearA: 0.045 + Math.random() * 0.04,
        tintA: 0.05 + Math.random() * 0.05,
        prismOff: (Math.random() < 0.5 ? 1 : -1) * 1.35,
        useAcc: Math.random() < 0.45
      });
    }
    for (let s = 0; s < SEGS; s++) {
      const s2 = (s + 1) % SEGS;
      addShard([[cx0, cy0], grid[0][s], grid[0][s2]]);
      for (let r = 1; r < RINGS; r++) addShard([grid[r - 1][s], grid[r][s], grid[r][s2], grid[r - 1][s2]]);
    }

    const WAVE_DUR = 0.28, COMMIT_AT = 0.14, TOTAL_DUR = lowMem ? 0.98 : 1.15;
    let t0 = 0, prevT = 0;
    const state = { cv, raf: 0, commit: onCommit, committed: false };
    shatterState = state;

    function drawFrame(now) {
      if (shatterState !== state) return;
      if (!t0) { t0 = now; prevT = now; }
      const elapsed = (now - t0) / 1000;
      const dt = Math.min(0.033, Math.max(0.001, (now - prevT) / 1000));
      prevT = now;
      if (elapsed >= TOTAL_DUR) { stopShatter(true); return; }
      if (!state.committed && elapsed >= COMMIT_AT) { state.committed = true; if (state.commit) state.commit(); }

      const waveR = (1 - Math.pow(1 - Math.min(1, elapsed / WAVE_DUR), 2.8)) * maxR;
      const drag = Math.exp(-1.55 * dt);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const ripP = Math.min(1, elapsed / 0.54);
      if (ripP < 1) {
        const e1 = 1 - Math.pow(1 - ripP, 3), a1 = Math.pow(1 - ripP, 1.8);
        ctx.strokeStyle = darkBg ? `rgba(215,244,255,${(a1 * 0.5).toFixed(3)})` : `rgba(18,32,56,${(a1 * 0.34).toFixed(3)})`;
        ctx.lineWidth = 2.4 - e1 * 1.2;
        ctx.beginPath(); ctx.arc(cx0, cy0, 10 + e1 * maxR * 0.88, 0, Math.PI * 2); ctx.stroke();
        if (ripP > 0.06) {
          const rp2 = (ripP - 0.06) / 0.94, e2 = 1 - Math.pow(1 - rp2, 2.6), a2 = Math.pow(1 - rp2, 1.7);
          ctx.strokeStyle = `rgba(${nextRgb},${(a2 * 0.6).toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(cx0, cy0, 8 + e2 * maxR * 0.72, 0, Math.PI * 2); ctx.stroke();
        }
      }

      if (elapsed < 0.42) {
        const vf = elapsed < 0.19 ? 1 : Math.max(0, 1 - (elapsed - 0.19) / 0.23);
        ctx.lineCap = "round"; ctx.beginPath();
        for (let i = 0; i < veins.length; i++) {
          const v = veins[i];
          if (waveR <= v[4]) continue;
          const f = Math.min(1, (waveR - v[4]) / Math.max(1, v[5] - v[4]));
          ctx.moveTo(v[0], v[1]); ctx.lineTo(v[0] + (v[2] - v[0]) * f, v[1] + (v[3] - v[1]) * f);
        }
        ctx.strokeStyle = darkBg ? `rgba(195,238,255,${(vf * 0.28).toFixed(3)})` : `rgba(18,32,56,${(vf * 0.22).toFixed(3)})`;
        ctx.lineWidth = 2.6; ctx.stroke();
        ctx.strokeStyle = `rgba(255,255,255,${(vf * 0.88).toFixed(3)})`;
        ctx.lineWidth = 1.1; ctx.stroke();
      }

      for (let i = 0; i < shards.length; i++) {
        const sh = shards[i], age = elapsed - sh.detachT;
        if (age <= 0) continue;
        const life = Math.min(1, age / Math.max(0.35, TOTAL_DUR - sh.detachT));
        const enter = Math.min(1, age / 0.08);
        const fade = enter * (life > 0.48 ? Math.pow(1 - (life - 0.48) / 0.52, 1.65) : 1);
        if (fade <= 0.004) continue;

        sh.vy += 860 * dt; sh.vx *= drag; sh.vy *= (1 - 0.35 * dt);
        sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.rot += sh.vrot * dt; sh.tilt += sh.vtilt * dt;
        if (sh.y > H + 260 || sh.x < -260 || sh.x > W + 260) continue;

        const sy = 0.44 + 0.56 * Math.abs(Math.cos(sh.tilt));
        const glint = Math.pow(Math.abs(Math.sin(sh.tilt)), 2.2);

        ctx.save(); ctx.translate(sh.x, sh.y); ctx.rotate(sh.rot); ctx.scale(1, sy);
        ctx.beginPath(); ctx.moveTo(sh.pts[0][0], sh.pts[0][1]);
        for (let j = 1; j < sh.pts.length; j++) ctx.lineTo(sh.pts[j][0], sh.pts[j][1]);
        ctx.closePath();

        ctx.fillStyle = darkBg
          ? `rgba(218,242,255,${((sh.clearA + glint * 0.09) * fade).toFixed(3)})`
          : `rgba(24,42,68,${((sh.clearA + glint * 0.07) * fade).toFixed(3)})`;
        ctx.fill();
        ctx.fillStyle = `rgba(${prevRgb},${(sh.tintA * fade).toFixed(3)})`;
        ctx.fill();

        ctx.beginPath(); ctx.moveTo(sh.sheen[0][0], sh.sheen[0][1]);
        ctx.lineTo(sh.sheen[1][0], sh.sheen[1][1]); ctx.lineTo(sh.sheen[2][0], sh.sheen[2][1]); ctx.closePath();
        ctx.fillStyle = `rgba(255,255,255,${((0.08 + glint * 0.32) * fade).toFixed(3)})`;
        ctx.fill();

        ctx.beginPath(); ctx.moveTo(sh.pts[0][0] + sh.prismOff, sh.pts[0][1] + sh.prismOff);
        for (let j = 1; j < sh.pts.length; j++) ctx.lineTo(sh.pts[j][0] + sh.prismOff, sh.pts[j][1] + sh.prismOff);
        ctx.closePath();
        ctx.strokeStyle = sh.useAcc ? `rgba(${nextRgb},${(0.46 * fade).toFixed(3)})` : `rgba(175,235,255,${(0.42 * fade).toFixed(3)})`;
        ctx.lineWidth = 1.05; ctx.stroke();

        ctx.beginPath(); ctx.moveTo(sh.pts[0][0], sh.pts[0][1]);
        for (let j = 1; j < sh.pts.length; j++) ctx.lineTo(sh.pts[j][0], sh.pts[j][1]);
        ctx.closePath();
        ctx.strokeStyle = darkBg
          ? `rgba(255,255,255,${((0.55 + glint * 0.36) * fade).toFixed(3)})`
          : `rgba(16,24,40,${((0.40 + glint * 0.24) * fade).toFixed(3)})`;
        ctx.lineWidth = 1.15; ctx.stroke();
        ctx.restore();
      }
      state.raf = requestAnimationFrame(drawFrame);
    }
    state.raf = requestAnimationFrame(drawFrame);
  }

  function applyPalette(key) {
    const k = PAL_META[key] ? key : "studio";
    curPal = k;
    document.documentElement.dataset.acc = k;
    try { localStorage.setItem("kjs-pal2", k); } catch (e) {}
    $$(".nav-acc button[data-acc]").forEach(b => {
      const on = b.dataset.acc === k;
      b.classList.toggle("on", on);
      b.setAttribute("aria-checked", on ? "true" : "false");
    });
  }
  applyPalette(curPal);

  /* Glowing dot popover */
  const palWrap = $(".nav-pal"), palDot = $(".nav-dot"), palMenu = $(".nav-acc");
  function closePal(refocus) {
    if (!palMenu || palMenu.hidden) return;
    palMenu.classList.remove("open");
    palMenu.hidden = true;
    if (palDot) {
      palDot.setAttribute("aria-expanded", "false");
      if (refocus) palDot.focus({ preventScroll: true });
    }
  }
  function openPal() {
    if (!palMenu || !palDot) return;
    closeMobMenu();
    palMenu.hidden = false;
    requestAnimationFrame(() => palMenu.classList.add("open"));
    palDot.setAttribute("aria-expanded", "true");
    playSfx("click");
  }
  if (palDot && palMenu) {
    palDot.addEventListener("click", e => { e.stopPropagation(); palMenu.hidden ? openPal() : closePal(false); });
    document.addEventListener("pointerdown", e => { if (!palMenu.hidden && !palWrap.contains(e.target)) closePal(false); }, { passive: true });
    addEventListener("scroll", () => closePal(false), { passive: true });
  }
  $$(".nav-acc button[data-acc]").forEach(b => {
    b.addEventListener("click", e => {
      e.stopPropagation();
      const nextKey = b.dataset.acc;
      const r = b.getBoundingClientRect();
      const ox = e.clientX || (r.left + r.width * 0.5), oy = e.clientY || (r.top + r.height * 0.5);
      const prevR = palRgb(curPal), nextR = palRgb(nextKey);
      closePal(false);
      playSfx("shatter");
      triggerWaterGlassBreak(ox, oy, prevR, nextR, () => applyPalette(nextKey));
      toast(`Palette → ${(PAL_META[nextKey] || PAL_META.studio).name}`);
    });
  });

  /* Light / Dark Toggle */
  const thBtn = $("#th");
  if (thBtn) {
    thBtn.addEventListener("click", e => {
      const root = document.documentElement;
      const next = root.dataset.th === "dark" ? "" : "dark";
      playSfx("mode");
      const commit = () => {
        root.dataset.th = next;
        try { localStorage.th = next; } catch (err) {}
        if (curPal === "studio") toast(next === "dark" ? "Swiss Editorial Press (Dark)" : "Raw Titanium & Steel (Light)");
      };
      if (typeof document.startViewTransition === "function" && !RM) {
        const r = thBtn.getBoundingClientRect();
        const x = e.clientX || (r.left + r.width / 2), y = e.clientY || (r.top + r.height / 2);
        const endR = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        const vt = document.startViewTransition(commit);
        vt.ready.then(() => {
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endR.toFixed(0)}px at ${x}px ${y}px)`] },
            { duration: 480, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" }
          );
        }).catch(() => {});
      } else {
        commit();
      }
    });
  }

  /* ---------- Mobile Nav Drawer ---------- */
  const topbar = $(".topbar"), mobBtn = $("#mob-menu-btn");
  function closeMobMenu() {
    if (!topbar || !topbar.classList.contains("mob-open")) return;
    topbar.classList.remove("mob-open");
    if (mobBtn) { mobBtn.setAttribute("aria-expanded", "false"); mobBtn.textContent = "☰"; }
  }
  if (mobBtn && topbar) {
    mobBtn.addEventListener("click", e => {
      e.stopPropagation();
      closePal(false);
      const open = topbar.classList.toggle("mob-open");
      mobBtn.setAttribute("aria-expanded", open ? "true" : "false");
      mobBtn.textContent = open ? "×" : "☰";
      playSfx("click");
    });
    $$(".tb-links a").forEach(a => a.addEventListener("click", closeMobMenu));
    document.addEventListener("pointerdown", e => { if (topbar.classList.contains("mob-open") && !topbar.contains(e.target)) closeMobMenu(); }, { passive: true });
    addEventListener("keydown", e => { if (e.key === "Escape") { closeMobMenu(); closePal(true); } });
    addEventListener("resize", () => { if (innerWidth > 820) closeMobMenu(); });
  }

  /* ---------- Live Chennai IST Clock ---------- */
  const ck = $("#ck");
  function updClock() {
    if (!ck) return;
    ck.textContent = `${new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" })} IST`;
  }
  updClock();
  setInterval(updClock, 30000);

  /* ---------- Split About Copy into Words for Continuous Scroll Illumination ---------- */
  const aboutCopy = $(".about-copy");
  let aboutWords = [];
  if (aboutCopy) {
    const rawText = aboutCopy.textContent.trim().replace(/\s+/g, " ");
    aboutCopy.innerHTML = rawText.split(" ").map(w => `<span class="aw">${w}</span>`).join(" ");
    aboutWords = $$(".about-copy .aw");
    if (RM) aboutWords.forEach(w => w.classList.add("lit"));
  }

  /* Assign cascade row index --ri on Skill items */
  $$(".sg").forEach(sg => {
    sg.querySelectorAll(".sg-list li").forEach((li, idx) => li.style.setProperty("--ri", String(idx)));
  });

  /* ---------- Sliding Topbar Active Indicator Pill ---------- */
  const navUl = $(".tb-links"), navLinks = $$(".tb-links a");
  const navPill = document.createElement("i");
  navPill.className = "tb-pill-ind";
  navPill.setAttribute("aria-hidden", "true");
  if (navUl) navUl.prepend(navPill);

  let activeNavEl = null;
  function placeNavPill(el, instant) {
    if (!navUl || !el || innerWidth <= 820) { navPill.classList.remove("on"); return; }
    const w = el.offsetWidth;
    if (!w) return;
    if (instant) navPill.classList.add("no-tr");
    navPill.style.width = `${w}px`;
    navPill.style.transform = `translate3d(${el.offsetLeft}px,0,0)`;
    navPill.classList.add("on");
    if (instant) { void navPill.offsetWidth; navPill.classList.remove("no-tr"); }
  }

  /* =========================================================================
     UNIFIED CONTINUOUS SCROLL CHOREOGRAPHER
     - Caches all section/plate/experience geometry on measure() (0 layout reads in rAF!)
     - Smooth exponential damping `sY` -> silky even on stepped mouse wheels
     - Velocity-reactive ticker strips (pause automatically when offscreen/hidden)
     ========================================================================= */
  const prog = $("#prog");
  const chapNum = $("#tb-chap-num"), chapLbl = $("#tb-chap-lbl");
  const heroSec = $(".hero"), heroInner = $(".hero-inner"), wMain = $(".w-main"), wAcc = $(".w-acc"), heroEcho = $(".hero-echo");
  const aboutSec = $("#about");
  const plates = $$(".plate"), idxLinks = $$(".proj-index a");
  const expSec = $("#experience"), expEntries = $(".exp-entries"), expSpine = $("#exp-spine-fill");
  const expItems = $$(".exp-item"), yearTrack = $("#exp-year-track"), yearSub = $("#exp-year-sub");
  const certRows = $$(".cert-ticket");
  const colophon = $(".colophon"), coloSpans = $$(".colo-word span");

  const CHAPTERS = [
    { el: heroSec,           num: "00", lbl: "Intro",          href: "" },
    { el: $("#about"),       num: "01", lbl: "About",          href: "#about" },
    { el: $("#projects"),    num: "02", lbl: "Projects",       href: "#projects" },
    { el: $("#skills"),      num: "03", lbl: "Skills",         href: "#skills" },
    { el: $("#experience"),  num: "04", lbl: "Experience",     href: "#experience" },
    { el: $("#activity"),    num: "05", lbl: "Activity",       href: "#activity" },
    { el: $("#certifications"), num: "06", lbl: "Certs",       href: "#certifications" },
    { el: $("#contact"),     num: "07", lbl: "Contact",        href: "#contact" }
  ];

  /* Cached document-relative metrics (rebuilt on load, resize, font load, project filter) */
  let M = {
    maxScroll: 1, vh: 800, vw: 1280,
    heroH: 700,
    aboutTop: 0, aboutH: 600,
    visPlates: [],
    expTop: 0, expH: 600, expItemTops: [],
    certTops: [],
    coloTop: 0, coloH: 400,
    chapTops: []
  };

  function docTop(el) {
    if (!el) return 0;
    let y = 0, cur = el;
    while (cur) { y += cur.offsetTop; cur = cur.offsetParent; }
    return y;
  }

  function syncVisiblePlateIndices() {
    let idx = 0;
    plates.forEach(pl => {
      if (!pl.classList.contains("is-hidden")) {
        pl.style.setProperty("--si", String(idx));
        idx++;
      } else {
        pl.style.transform = "";
        pl.style.opacity = "";
      }
    });
  }

  function measure() {
    syncVisiblePlateIndices();
    M.vh = innerHeight || 1;
    M.vw = innerWidth || 1;
    M.maxScroll = Math.max(1, document.documentElement.scrollHeight - M.vh);
    M.heroH = heroSec ? heroSec.offsetHeight : M.vh;
    M.aboutTop = docTop(aboutSec);
    M.aboutH = aboutSec ? aboutSec.offsetHeight : M.vh;

    /* For sticky plates, temporarily clear transform & use natural flow offsets via parent + sibling geometry */
    M.visPlates = [];
    const stickyDeck = !RM && M.vw >= 960 && M.vh >= 660;
    plates.forEach((pl, origIdx) => {
      if (pl.classList.contains("is-hidden")) return;
      if (!stickyDeck) { pl.style.transform = ""; pl.style.opacity = ""; }
      M.visPlates.push({ el: pl, origIdx, top: docTop(pl), h: pl.offsetHeight });
    });

    M.expTop = docTop(expEntries || expSec);
    M.expH = expEntries ? expEntries.offsetHeight : (expSec ? expSec.offsetHeight : M.vh);
    M.expItemTops = expItems.map(it => docTop(it) + it.offsetHeight * 0.35);
    M.certTops = certRows.map(c => docTop(c) + c.offsetHeight * 0.5);
    M.coloTop = docTop(colophon);
    M.coloH = colophon ? colophon.offsetHeight : 320;
    M.chapTops = CHAPTERS.map(c => docTop(c.el));
    if (activeNavEl) placeNavPill(activeNavEl, true);
  }

  /* Smooth programmatic scroll for internal #hash links (silky cubic ease) */
  let animScrollRaf = 0;
  function smoothScrollTo(targetTop) {
    cancelAnimationFrame(animScrollRaf);
    const dest = Math.max(0, Math.min(M.maxScroll, targetTop));
    if (RM) { window.scrollTo(0, dest); return; }
    const startY = window.scrollY;
    const dist = dest - startY;
    if (Math.abs(dist) < 2) return;
    const dur = Math.min(820, Math.max(360, Math.abs(dist) * 0.38));
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, startY + dist * ease);
      if (p < 1) animScrollRaf = requestAnimationFrame(step);
    }
    animScrollRaf = requestAnimationFrame(step);
  }
  addEventListener("wheel", () => { if (animScrollRaf) { cancelAnimationFrame(animScrollRaf); animScrollRaf = 0; } }, { passive: true });
  addEventListener("touchstart", () => { if (animScrollRaf) { cancelAnimationFrame(animScrollRaf); animScrollRaf = 0; } }, { passive: true });

  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute("href");
    if (!href || href === "#") return;
    if (href === "#top") { e.preventDefault(); smoothScrollTo(0); return; }
    const target = $(href);
    if (!target) return;
    e.preventDefault();
    const offset = (topbar ? topbar.offsetHeight : 56) + 14;
    smoothScrollTo(docTop(target) - offset);
  });

  /* Velocity-reactive tickers (top + bottom, only tick while visible on screen) */
  const tickers = $$(".ticker").map((wrap, idx) => ({
    wrap,
    track: wrap.querySelector(".ticker-track"),
    x: 0,
    dir: idx % 2 === 0 ? -1 : 1,
    halfW: 0,
    vis: true
  }));
  function measureTickers() {
    tickers.forEach(tk => { if (tk.track) tk.halfW = tk.track.scrollWidth * 0.5 || 1; });
  }
  if ("IntersectionObserver" in window) {
    const tkIO = new IntersectionObserver(es => {
      es.forEach(e => {
        const tk = tickers.find(t => t.wrap === e.target);
        if (tk) { tk.vis = e.isIntersecting; if (tk.vis) wakeLoop(); }
      });
    }, { threshold: 0.01 });
    tickers.forEach(tk => tkIO.observe(tk.wrap));
  }

  /* Core unified 60 FPS auto-sleeping animation state */
  let targetY = window.scrollY || 0;
  let sY = targetY;
  let smoothVel = 0;
  let loopRaf = 0, lastNow = 0;
  let lastChapIdx = -1, lastExpIdx = -1, lastLitCount = -1, lastActivePlate = -1;

  function applyScrollVisuals(y, vel) {
    /* 1. Top hairline progress bar */
    if (prog) prog.style.transform = `scaleX(${Math.max(0, Math.min(1, y / M.maxScroll)).toFixed(4)})`;

    /* 2. Active Chapter indicator + sliding Topbar pill */
    const mark = y + M.vh * 0.34;
    let cIdx = 0;
    for (let i = 0; i < M.chapTops.length; i++) {
      if (M.chapTops[i] <= mark) cIdx = i;
    }
    if (cIdx !== lastChapIdx) {
      lastChapIdx = cIdx;
      const ch = CHAPTERS[cIdx];
      if (chapNum) chapNum.textContent = ch.num;
      if (chapLbl) chapLbl.textContent = ch.lbl;
      let matched = null;
      navLinks.forEach(a => {
        const on = ch.href && a.getAttribute("href") === ch.href;
        a.classList.toggle("cur", !!on);
        if (on) matched = a;
      });
      activeNavEl = matched;
      if (matched) placeNavPill(matched, false);
      else navPill.classList.remove("on");
    }

    if (RM) return;

    /* 3. Continuous Hero exit choreography (tracks apart + subtle recede) */
    if (heroInner && y < M.heroH * 1.25) {
      const hp = Math.max(0, Math.min(1, y / Math.max(1, M.heroH)));
      const split = hp * 46;
      if (wMain) wMain.style.transform = `translate3d(${(-split).toFixed(1)}px,0,0)`;
      if (wAcc) wAcc.style.transform = `translate3d(${split.toFixed(1)}px,0,0)`;
      if (heroEcho) heroEcho.style.transform = `translate3d(${(-hp * 90).toFixed(1)}px,0,0)`;
      heroInner.style.transform = `scale(${(1 - hp * 0.028).toFixed(4)})`;
      heroInner.style.opacity = (1 - hp * 0.42).toFixed(3);
    }

    /* 4. About continuous word-by-word scroll illumination */
    if (aboutWords.length) {
      const start = M.aboutTop - M.vh * 0.72;
      const span = Math.max(220, M.aboutH * 0.56);
      const ap = Math.max(0, Math.min(1, (y - start) / span));
      const litCount = Math.round(ap * aboutWords.length);
      if (litCount !== lastLitCount) {
        const lo = Math.min(Math.max(0, lastLitCount), litCount);
        const hi = Math.max(Math.max(0, lastLitCount), litCount);
        for (let i = lo; i < hi; i++) {
          if (aboutWords[i]) aboutWords[i].classList.toggle("lit", i < litCount);
        }
        lastLitCount = litCount;
      }
    }

    /* 5. Continuous Stacked Editorial Project Plates (desktop depth scaling + active index sync) */
    const stickyDeck = M.vw >= 960 && M.vh >= 660;
    const vp = M.visPlates;
    let activeP = -1;
    const plateFocusY = y + M.vh * 0.36;
    for (let i = 0; i < vp.length; i++) {
      if (vp[i].top <= plateFocusY) activeP = vp[i].origIdx;
      if (stickyDeck) {
        const next = vp[i + 1];
        if (next) {
          /* As next plate glides up over current plate, smoothly scale & soften current plate */
          const overlapStart = next.top - M.vh * 0.85;
          const overlapSpan = Math.max(240, M.vh * 0.72);
          const ov = Math.max(0, Math.min(1, (y - overlapStart) / overlapSpan));
          const sc = 1 - ov * 0.036;
          const op = 1 - ov * 0.26;
          vp[i].el.style.transform = ov > 0.002 ? `scale(${sc.toFixed(4)})` : "";
          vp[i].el.style.opacity = ov > 0.002 ? op.toFixed(3) : "";
        } else {
          vp[i].el.style.transform = "";
          vp[i].el.style.opacity = "";
        }
      }
    }
    if (activeP !== lastActivePlate) {
      lastActivePlate = activeP;
      idxLinks.forEach((a, idx) => a.classList.toggle("is-active", idx === activeP));
    }

    /* 6. Experience continuous vertical progress spine + rolling Year Odometer */
    if (expSpine && M.expH > 0) {
      const ep = Math.max(0, Math.min(1, (y + M.vh * 0.52 - M.expTop) / M.expH));
      expSpine.style.transform = `scaleY(${ep.toFixed(4)})`;

      let eIdx = 0;
      const eMark = y + M.vh * 0.44;
      for (let i = 0; i < M.expItemTops.length; i++) {
        if (M.expItemTops[i] <= eMark) eIdx = i;
      }
      if (eIdx !== lastExpIdx) {
        lastExpIdx = eIdx;
        expItems.forEach((it, i) => it.classList.toggle("active", i === eIdx));
        if (yearTrack) yearTrack.style.transform = `translate3d(0,${(-eIdx * 100)}%,0)`;
        if (yearSub && expItems[eIdx]) yearSub.textContent = expItems[eIdx].dataset.label || "";
      }
    }

    /* 7. Certifications mechanical punch as each ticket crosses the middle of viewport */
    const midLine = y + M.vh * 0.56;
    for (let i = 0; i < certRows.length; i++) {
      if (!certRows[i].classList.contains("punched") && M.certTops[i] <= midLine) {
        certRows[i].classList.add("punched");
      }
    }

    /* 8. Closing Colophon wordmark lockup */
    if (coloSpans.length === 2 && y + M.vh > M.coloTop) {
      const cp = Math.max(0, Math.min(1, (y + M.vh - M.coloTop) / Math.max(200, M.coloH + 140)));
      const gap = (1 - cp) * 32;
      coloSpans[0].style.transform = `translate3d(${(-gap).toFixed(1)}px,0,0)`;
      coloSpans[1].style.transform = `translate3d(${gap.toFixed(1)}px,0,0)`;
    }
  }

  function loop(now) {
    loopRaf = 0;
    if (document.hidden) return;
    const dt = lastNow ? Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000)) : 0.016;
    lastNow = now;

    /* Smooth exponential interpolation of visual scroll position (silky even on stepped wheel!) */
    const diff = targetY - sY;
    const alpha = RM ? 1 : (1 - Math.exp(-13 * dt));
    const step = Math.abs(diff) < 0.25 ? diff : diff * alpha;
    sY += step;

    const instVel = step / dt;
    smoothVel += (instVel - smoothVel) * (1 - Math.exp(-10 * dt));

    applyScrollVisuals(sY, smoothVel);

    /* Advance visible role ticker strips smoothly with scroll-velocity boost */
    let anyTickerVis = false;
    if (!RM) {
      const speedBoost = Math.min(260, Math.abs(smoothVel) * 0.14);
      for (let i = 0; i < tickers.length; i++) {
        const tk = tickers[i];
        if (!tk.vis || !tk.track || !tk.halfW) continue;
        anyTickerVis = true;
        tk.x += tk.dir * (44 + speedBoost) * dt;
        if (tk.x <= -tk.halfW) tk.x += tk.halfW;
        if (tk.x >= 0) tk.x -= tk.halfW;
        tk.track.style.transform = `translate3d(${tk.x.toFixed(1)}px,0,0)`;
      }
    }

    const scrollActive = Math.abs(targetY - sY) >= 0.25 || Math.abs(smoothVel) >= 2;
    if (scrollActive || anyTickerVis) {
      loopRaf = requestAnimationFrame(loop);
    } else {
      lastNow = 0;
    }
  }

  function wakeLoop() {
    if (!loopRaf && !document.hidden) {
      lastNow = 0;
      loopRaf = requestAnimationFrame(loop);
    }
  }

  addEventListener("scroll", () => {
    targetY = window.scrollY || 0;
    wakeLoop();
  }, { passive: true });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) wakeLoop(); });

  let rzT = 0;
  addEventListener("resize", () => {
    clearTimeout(rzT);
    rzT = setTimeout(() => { measure(); measureTickers(); wakeLoop(); }, 140);
  });
  addEventListener("load", () => { measure(); measureTickers(); applyScrollVisuals(sY, 0); wakeLoop(); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { measure(); measureTickers(); applyScrollVisuals(sY, 0); wakeLoop(); });
  }

  /* ---------- Scroll Reveal for General Blocks & Cascading Skill Groups ---------- */
  if (!RM) {
    const rvIO = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rvIO.unobserve(e.target); } });
    }, { threshold: 0.08 });
    $$(".rv").forEach(el => rvIO.observe(el));
  } else {
    $$(".rv").forEach(el => el.classList.add("in"));
    certRows.forEach(c => c.classList.add("punched"));
  }

  /* ---------- Project Filter (Index + Stacked Plates + Instant Re-Measure) ---------- */
  const filtBtns = $$(".proj-filters button");
  const pCount = $("#proj-count");
  filtBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.f || "all";
      filtBtns.forEach(b => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      let shown = 0;
      plates.forEach((pl, i) => {
        const cats = (pl.dataset.cat || "").split(" ");
        const ok = f === "all" || cats.includes(f);
        pl.classList.toggle("is-hidden", !ok);
        if (idxLinks[i]) idxLinks[i].classList.toggle("is-hidden", !ok);
        if (ok) shown++;
      });
      if (pCount) pCount.textContent = `Showing ${String(shown).padStart(2, "0")} / ${String(plates.length).padStart(2, "0")}`;
      measure();
      applyScrollVisuals(window.scrollY || 0, 0);
      wakeLoop();
      playSfx("click");
    });
  });

  /* ---------- Seamless Page-Transition Curtain Handoff to /work/*.html ---------- */
  if (!RM) {
    const cur = document.createElement("div");
    cur.id = "ed-curtain";
    cur.setAttribute("aria-hidden", "true");
    cur.innerHTML = '<div class="edc-acc"></div><div class="edc-ink"><span>KAVIN JS // CASE STUDY</span></div>';
    document.body.append(cur);

    let fromShutter = false;
    try {
      fromShutter = sessionStorage.getItem("kjs-shutter") === "1";
      sessionStorage.removeItem("kjs-shutter");
    } catch (e) {}
    if (fromShutter) {
      cur.classList.add("cover");
      requestAnimationFrame(() => requestAnimationFrame(() => {
        cur.classList.add("lift");
        setTimeout(() => cur.classList.remove("cover", "lift"), 460);
      }));
    }
    addEventListener("pageshow", () => cur.classList.remove("enter", "cover", "lift"));

    document.addEventListener("click", e => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const raw = a.getAttribute("href") || "";
      if (!raw || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:")) return;
      let u;
      try { u = new URL(a.href, location.href); } catch (err) { return; }
      if (u.origin !== location.origin) return;
      if (u.pathname === location.pathname && u.search === location.search) return;
      if (/\.(pdf|txt|zip|vcf|png|jpg|webp|svg)$/i.test(u.pathname)) return;

      e.preventDefault();
      try { sessionStorage.setItem("kjs-shutter", "1"); } catch (err) {}
      cur.classList.remove("lift");
      cur.classList.add("enter");
      playSfx("mode");
      setTimeout(() => { location.href = u.href; }, 270);
    });
  }

  /* ---------- Live GitHub Public Activity Telemetry (1h Cache, Zero Fake Numbers) ---------- */
  const GH_CACHE = "kjs-gh-ed-v1";
  async function loadActivity() {
    const elRepos = $("#gh-repos"), elStars = $("#gh-stars"), elDays = $("#gh-days"), elLang = $("#gh-lang");
    const heatEl = $("#gh-heat"), commitEl = $("#gh-commits"), statusEl = $("#gh-status");
    if (!heatEl || !commitEl) return;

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
        const hdr = { headers: { Accept: "application/vnd.github+json" } };
        const [uRes, rRes, eRes] = await Promise.all([
          fetch("https://api.github.com/users/Kavin-JS", hdr),
          fetch("https://api.github.com/users/Kavin-JS/repos?per_page=100&sort=updated", hdr),
          fetch("https://api.github.com/users/Kavin-JS/events/public?per_page=100", hdr)
        ]);
        const u = uRes.ok ? await uRes.json() : null;
        const repos = rRes.ok ? await rRes.json() : [];
        const events = eRes.ok ? await eRes.json() : [];

        if (u && typeof u.public_repos === "number") {
          const stars = Array.isArray(repos) ? repos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0) : 0;
          const langCount = {};
          if (Array.isArray(repos)) {
            repos.forEach(r => { if (r.language) langCount[r.language] = (langCount[r.language] || 0) + 1; });
          }
          const topLang = Object.entries(langCount).sort((a, b) => b[1] - a[1])[0];

          const dayMap = {};
          const commits = [];
          if (Array.isArray(events)) {
            events.forEach(ev => {
              const d = (ev.created_at || "").slice(0, 10);
              if (d) dayMap[d] = (dayMap[d] || 0) + 1;
              if (ev.type === "PushEvent" && ev.payload && Array.isArray(ev.payload.commits)) {
                ev.payload.commits.forEach(c => {
                  if (commits.length < 4) {
                    commits.push({
                      repo: (ev.repo && ev.repo.name || "Kavin-JS").replace("Kavin-JS/", ""),
                      sha: (c.sha || "").slice(0, 7),
                      msg: (c.message || "").split("\n")[0].slice(0, 84),
                      date: d
                    });
                  }
                });
              }
            });
          }

          if (!commits.length && Array.isArray(repos)) {
            repos.slice(0, 4).forEach(r => {
              commits.push({
                repo: r.name,
                sha: r.language || "repo",
                msg: r.description || "Public repository on github.com/Kavin-JS",
                date: (r.pushed_at || r.updated_at || "").slice(0, 10)
              });
            });
          }

          data = {
            ts: Date.now(),
            repos: u.public_repos,
            stars,
            activeDays: Object.keys(dayMap).length,
            topLang: topLang ? topLang[0] : "Python",
            dayMap,
            commits
          };
          try { localStorage.setItem(GH_CACHE, JSON.stringify(data)); } catch (e) {}
        }
      } catch (e) {}
    }

    if (data) {
      if (elRepos) elRepos.textContent = String(data.repos);
      if (elStars) elStars.textContent = String(data.stars);
      if (elDays) elDays.textContent = String(data.activeDays);
      if (elLang) elLang.textContent = data.topLang;
      if (statusEl) statusEl.textContent = "Live · github.com/Kavin-JS";

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const frag = document.createDocumentFragment();
      for (let w = 11; w >= 0; w--) {
        const col = document.createElement("div");
        col.className = "heat-col";
        for (let d = 6; d >= 0; d--) {
          const dt = new Date(today.getTime() - (w * 7 + d) * 86400000);
          const iso = dt.toISOString().slice(0, 10);
          const cnt = (data.dayMap && data.dayMap[iso]) || 0;
          const cell = document.createElement("span");
          cell.className = "heat-cell" + (cnt >= 5 ? " l4" : cnt >= 3 ? " l3" : cnt >= 2 ? " l2" : cnt >= 1 ? " l1" : "");
          cell.title = `${iso}: ${cnt} public event${cnt === 1 ? "" : "s"}`;
          col.append(cell);
        }
        frag.append(col);
      }
      heatEl.innerHTML = "";
      heatEl.append(frag);

      commitEl.innerHTML = "";
      data.commits.forEach(c => {
        const li = document.createElement("li");
        const top = document.createElement("div"); top.className = "commit-top";
        const s1 = document.createElement("span"); s1.textContent = `${c.repo} · ${c.sha}`;
        const s2 = document.createElement("span"); s2.textContent = c.date;
        top.append(s1, s2);
        const msg = document.createElement("div"); msg.className = "commit-msg"; msg.textContent = c.msg;
        li.append(top, msg);
        commitEl.append(li);
      });
      measure();
    } else if (statusEl) {
      statusEl.textContent = "Offline / API rate limit · view live on GitHub";
    }
  }
  loadActivity();

  /* ---------- Copy Email, vCard Export & Mailto Composer ---------- */
  $$("[data-copy]").forEach(btn => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.copy;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(() => { playSfx("mode"); toast(`Copied ${val}`); }).catch(() => toast(val));
      } else {
        toast(val);
      }
    });
  });

  const vcfBtn = $("#save-vcf");
  if (vcfBtn) {
    vcfBtn.addEventListener("click", () => {
      const vcf = [
        "BEGIN:VCARD", "VERSION:3.0",
        "N:JS;Kavin;;;", "FN:Kavin JS",
        "TITLE:B.Tech CSE · Software & AI Engineer",
        "EMAIL;TYPE=INTERNET:kavinjs.dev@gmail.com",
        "URL:https://kavinjs.me",
        "ADR;TYPE=HOME:;;Chennai;Tamil Nadu;;India",
        "END:VCARD"
      ].join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([vcf], { type: "text/vcard" }));
      a.download = "Kavin_JS.vcf";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      playSfx("mode");
      toast("Saved Kavin_JS.vcf");
    });
  }

  const form = $("#contact-form");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const name = ($("#cf-name") && $("#cf-name").value.trim()) || "";
      const email = ($("#cf-email") && $("#cf-email").value.trim()) || "";
      const msg = ($("#cf-msg") && $("#cf-msg").value.trim()) || "";
      const subj = name ? `Hello Kavin — from ${name}` : "Hello Kavin — SDE / AI Internship";
      const body = [msg || "Hey Kavin, reaching out regarding an SDE / AI internship opportunity.", "", name ? `From: ${name}` : "", email ? `Reply-to: ${email}` : ""].filter(Boolean).join("\n");
      location.href = `mailto:kavinjs.dev@gmail.com?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
      toast("Opening your mail app…");
    });
  }

  /* Boot measurements & initial paint */
  measure();
  measureTickers();
  applyScrollVisuals(sY, 0);
  wakeLoop();
})();
