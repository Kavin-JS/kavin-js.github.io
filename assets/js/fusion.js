/* Kavin JS · KJS × Poster Fusion Interactive Layer (v402)
   4 Curated Themes + Clear Water-Glass Break + Polarity Flip + Calligraphic Signature
   + Brief Version Modal + Skills Physics Ball Pit + On-Demand 3D Orbit + Live GitHub + AI Assistant. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Service Worker ---------- */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  }

  /* ---------- Toast ---------- */
  let toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.id = 'kjs-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.append(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('on'), 2100);
  }

  /* ---------- Scroll Progress Hairline ---------- */
  const prog = $('#prog');
  if (prog) {
    let pq = 0;
    addEventListener('scroll', () => {
      if (pq) return;
      pq = requestAnimationFrame(() => {
        pq = 0;
        const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
        prog.style.transform = `scaleX(${Math.max(0, Math.min(1, scrollY / max)).toFixed(4)})`;
      });
    }, { passive: true });
  }

  /* ---------- Custom Minimal Disc Ring Cursor (Hidden over AI Chat, Brief Modal & Palette Menu) ---------- */
  if (FINE && !RM) {
    const cur = document.createElement('div');
    cur.id = 'kjs-disc-cur';
    cur.setAttribute('aria-hidden', 'true');
    document.body.append(cur);
    let tx = -40, ty = -40, cx = -40, cy = -40, cRaf = 0, vis = false;
    function cTick() {
      cRaf = 0;
      cx += (tx - cx) * 0.28; cy += (ty - cy) * 0.28;
      cur.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
      if (Math.hypot(tx - cx, ty - cy) > 0.35) cRaf = requestAnimationFrame(cTick);
    }
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const inOverlay = !!(e.target && e.target.closest && e.target.closest('.kjs-ai-panel, .kjs-dlg, .kjs-pal-menu, .a3-modal'));
      if (inOverlay) {
        if (vis) { vis = false; cur.classList.remove('on'); }
        return;
      }
      tx = e.clientX; ty = e.clientY;
      if (!vis) { cx = tx; cy = ty; vis = true; cur.classList.add('on'); }
      cur.classList.toggle('big', !!(e.target && e.target.closest && e.target.closest('a,button,input,textarea')));
      if (!cRaf) cRaf = requestAnimationFrame(cTick);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { vis = false; cur.classList.remove('on'); });
  }

  /* =========================================================================
     1. 4-PALETTE ENGINE + CLEAR WATER-GLASS BREAK + POLARITY FLIP (◐)
     ========================================================================= */
  const PALS = {
    poster:   { name: 'Monochrome Poster',     acc: '244,242,238', themeColor: '#111111' },
    titanium: { name: 'Raw Titanium & Steel',  acc: '56,189,248',  themeColor: '#0f172a' },
    swiss:    { name: 'Swiss Editorial Press', acc: '225,29,72',   themeColor: '#121214' },
    cadmium:  { name: 'Carbon & Cadmium',      acc: '245,158,11',  themeColor: '#0b0f19' }
  };

  let curPal = document.documentElement.dataset.pal || 'poster';
  if (!PALS[curPal]) curPal = 'poster';

  function applyPal(key) {
    const k = PALS[key] ? key : 'poster';
    curPal = k;
    document.documentElement.dataset.pal = k;
    try { localStorage.setItem('kjs-fus-pal', k); } catch (e) {}
    const tc = $('meta[name="theme-color"]');
    if (tc) tc.setAttribute('content', PALS[k].themeColor);
    $$('.kjs-pal-menu button[data-pal]').forEach(b => {
      const on = b.dataset.pal === k;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    if (window.__pstInvalidateLayout) window.__pstInvalidateLayout();
  }
  applyPal(curPal);

  /* Clear Water-Glass Break Shatter (0% idle CPU, 60 FPS safe, auto-teardown) */
  let shatterState = null;
  function stopShatter(flush) {
    if (!shatterState) return;
    const st = shatterState;
    shatterState = null;
    cancelAnimationFrame(st.raf);
    if (flush && st.commit && !st.committed) { st.committed = true; st.commit(); }
    try { st.cv.width = 0; st.cv.height = 0; st.cv.remove(); } catch (e) {}
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopShatter(true); });

  function triggerWaterGlassBreak(ox, oy, prevRgb, nextRgb, onCommit) {
    if (RM || document.hidden) { if (onCommit) onCommit(); return; }
    stopShatter(false);
    const W = innerWidth || 1, H = innerHeight || 1;
    const lowMem = W < 768 || (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    const dpr = Math.min(devicePixelRatio || 1, lowMem ? 1.0 : 1.25);

    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:99999;pointer-events:none;display:block';
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const ctx = cv.getContext('2d');
    if (!ctx) { if (onCommit) onCommit(); return; }
    document.body.append(cv);

    const cx0 = Number.isFinite(ox) ? Math.max(24, Math.min(W - 24, ox)) : W * 0.5;
    const cy0 = Number.isFinite(oy) ? Math.max(24, Math.min(H - 24, oy)) : H - 48;
    const maxR = Math.hypot(Math.max(cx0, W - cx0), Math.max(cy0, H - cy0)) + 64;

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
        veins.push([a[0], a[1], b[0], b[1], Math.min(a[2], b[2]) * 0.94, Math.max(a[2], b[2]) * 1.02 + 12]);
      }
    }

    const shards = [];
    function addShard(pts) {
      let mx = 0, my = 0;
      for (let i = 0; i < pts.length; i++) { mx += pts[i][0]; my += pts[i][1]; }
      mx /= pts.length; my /= pts.length;
      const local = pts.map(p => [p[0] - mx, p[1] - my]);
      const dx = mx - cx0, dy = my - cy0, dist = Math.hypot(dx, dy) || 1;
      const dn = Math.min(1, dist / maxR), drift = (lowMem ? 150 : 195) + (1 - dn) * 235 + Math.random() * 85;
      const p0 = local[0], p1 = local[1], p2 = local[Math.min(2, local.length - 1)];
      shards.push({
        x: mx, y: my, pts: local,
        sheen: [p0, [p0[0] + (p1[0] - p0[0]) * 0.66, p0[1] + (p1[1] - p0[1]) * 0.66], [p0[0] + (p2[0] - p0[0]) * 0.44, p0[1] + (p2[1] - p0[1]) * 0.44]],
        vx: (dx / dist) * drift + (Math.random() - 0.5) * 60,
        vy: (dy / dist) * drift - 55 - Math.random() * 75,
        rot: 0, vrot: (Math.random() - 0.5) * 2.8,
        tilt: Math.random() * Math.PI, vtilt: 2.3 + Math.random() * 2.6,
        detachT: 0.07 + dn * 0.24,
        clearA: 0.045 + Math.random() * 0.04,
        tintA: 0.055 + Math.random() * 0.05,
        prismOff: (Math.random() < 0.5 ? 1 : -1) * 1.35,
        useAcc: Math.random() < 0.45
      });
    }
    for (let s = 0; s < SEGS; s++) {
      const s2 = (s + 1) % SEGS;
      addShard([[cx0, cy0], grid[0][s], grid[0][s2]]);
      for (let r = 1; r < RINGS; r++) addShard([grid[r - 1][s], grid[r][s], grid[r][s2], grid[r - 1][s2]]);
    }

    const WAVE_DUR = 0.28, COMMIT_AT = 0.14, TOTAL_DUR = lowMem ? 0.98 : 1.14;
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
        ctx.strokeStyle = `rgba(215,244,255,${(a1 * 0.52).toFixed(3)})`;
        ctx.lineWidth = 2.4 - e1 * 1.2;
        ctx.beginPath(); ctx.arc(cx0, cy0, 10 + e1 * maxR * 0.88, 0, Math.PI * 2); ctx.stroke();
        if (ripP > 0.06) {
          const rp2 = (ripP - 0.06) / 0.94, e2 = 1 - Math.pow(1 - rp2, 2.6), a2 = Math.pow(1 - rp2, 1.7);
          ctx.strokeStyle = `rgba(${nextRgb},${(a2 * 0.65).toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(cx0, cy0, 8 + e2 * maxR * 0.72, 0, Math.PI * 2); ctx.stroke();
        }
      }

      if (elapsed < 0.42) {
        const vf = elapsed < 0.19 ? 1 : Math.max(0, 1 - (elapsed - 0.19) / 0.23);
        ctx.lineCap = 'round'; ctx.beginPath();
        for (let i = 0; i < veins.length; i++) {
          const v = veins[i];
          if (waveR <= v[4]) continue;
          const f = Math.min(1, (waveR - v[4]) / Math.max(1, v[5] - v[4]));
          ctx.moveTo(v[0], v[1]); ctx.lineTo(v[0] + (v[2] - v[0]) * f, v[1] + (v[3] - v[1]) * f);
        }
        ctx.strokeStyle = `rgba(195,238,255,${(vf * 0.30).toFixed(3)})`; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.strokeStyle = `rgba(255,255,255,${(vf * 0.88).toFixed(3)})`; ctx.lineWidth = 1.1; ctx.stroke();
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

        ctx.fillStyle = `rgba(218,242,255,${((sh.clearA + glint * 0.09) * fade).toFixed(3)})`; ctx.fill();
        ctx.fillStyle = `rgba(${prevRgb},${(sh.tintA * fade).toFixed(3)})`; ctx.fill();

        ctx.beginPath(); ctx.moveTo(sh.sheen[0][0], sh.sheen[0][1]);
        ctx.lineTo(sh.sheen[1][0], sh.sheen[1][1]); ctx.lineTo(sh.sheen[2][0], sh.sheen[2][1]); ctx.closePath();
        ctx.fillStyle = `rgba(255,255,255,${((0.08 + glint * 0.34) * fade).toFixed(3)})`; ctx.fill();

        ctx.beginPath(); ctx.moveTo(sh.pts[0][0] + sh.prismOff, sh.pts[0][1] + sh.prismOff);
        for (let j = 1; j < sh.pts.length; j++) ctx.lineTo(sh.pts[j][0] + sh.prismOff, sh.pts[j][1] + sh.prismOff);
        ctx.closePath();
        ctx.strokeStyle = sh.useAcc ? `rgba(${nextRgb},${(0.48 * fade).toFixed(3)})` : `rgba(175,235,255,${(0.44 * fade).toFixed(3)})`;
        ctx.lineWidth = 1.05; ctx.stroke();

        ctx.beginPath(); ctx.moveTo(sh.pts[0][0], sh.pts[0][1]);
        for (let j = 1; j < sh.pts.length; j++) ctx.lineTo(sh.pts[j][0], sh.pts[j][1]);
        ctx.closePath();
        ctx.strokeStyle = `rgba(255,255,255,${((0.55 + glint * 0.36) * fade).toFixed(3)})`;
        ctx.lineWidth = 1.15; ctx.stroke();
        ctx.restore();
      }
      state.raf = requestAnimationFrame(drawFrame);
    }
    state.raf = requestAnimationFrame(drawFrame);
  }

  /* Glowing Dot Menu Wiring */
  const palWrap = $('.kjs-pal-wrap'), palDot = $('#kjs-pal-dot'), palMenu = $('#kjs-pal-menu');
  function closePal(refocus) {
    if (!palMenu || palMenu.hidden) return;
    palMenu.classList.remove('open');
    palMenu.hidden = true;
    if (palDot) {
      palDot.setAttribute('aria-expanded', 'false');
      if (refocus) palDot.focus({ preventScroll: true });
    }
  }
  function openPal() {
    if (!palMenu || !palDot) return;
    if (aiPanel && !aiPanel.hidden) setChat(false);
    palMenu.hidden = false;
    requestAnimationFrame(() => palMenu.classList.add('open'));
    palDot.setAttribute('aria-expanded', 'true');
  }
  if (palDot && palMenu) {
    palDot.addEventListener('click', e => { e.stopPropagation(); palMenu.hidden ? openPal() : closePal(false); });
    document.addEventListener('pointerdown', e => { if (!palMenu.hidden && !palWrap.contains(e.target)) closePal(false); }, { passive: true });
    addEventListener('scroll', () => closePal(false), { passive: true });
  }
  $$('.kjs-pal-menu button[data-pal]').forEach(b => {
    b.addEventListener('click', e => {
      e.stopPropagation();
      const nk = b.dataset.pal;
      const r = b.getBoundingClientRect();
      const ox = e.clientX || (r.left + r.width / 2), oy = e.clientY || (r.top + r.height / 2);
      const prevRgb = PALS[curPal].acc, nextRgb = (PALS[nk] || PALS.poster).acc;
      closePal(false);
      triggerWaterGlassBreak(ox, oy, prevRgb, nextRgb, () => applyPal(nk));
      toast(`Theme → ${(PALS[nk] || PALS.poster).name}`);
    });
  });

  /* Polarity Flip (◐) */
  const invBtn = $('#kjs-inv-btn');
  if (invBtn) {
    invBtn.addEventListener('click', e => {
      const root = document.documentElement;
      const next = root.dataset.invert === '1' ? '' : '1';
      const commit = () => {
        if (next) root.dataset.invert = '1'; else delete root.dataset.invert;
        try { localStorage.setItem('kjs-fus-inv', next); } catch (err) {}
        toast(next ? 'Polarity → Inverted' : 'Polarity → Standard');
      };
      if (typeof document.startViewTransition === 'function' && !RM) {
        const r = invBtn.getBoundingClientRect();
        const x = e.clientX || (r.left + r.width / 2), y = e.clientY || (r.top + r.height / 2);
        const endR = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        const vt = document.startViewTransition(commit);
        vt.ready.then(() => {
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endR.toFixed(0)}px at ${x}px ${y}px)`] },
            { duration: 460, easing: 'cubic-bezier(.25,1,.5,1)', pseudoElement: '::view-transition-new(root)' }
          );
        }).catch(() => {});
      } else {
        commit();
      }
    });
  }

  /* =========================================================================
     2. CALLIGRAPHIC SIGNATURE DRAW (Click to Replay)
     ========================================================================= */
  const sigWrap = $('.kjs-sig-wrap');
  if (sigWrap) {
    if (RM) sigWrap.classList.add('drawn');
    else {
      const sIO = new IntersectionObserver(es => {
        if (es[0].isIntersecting) { sigWrap.classList.add('drawn'); sIO.disconnect(); }
      }, { threshold: 0.35 });
      sIO.observe(sigWrap);
      sigWrap.addEventListener('click', () => {
        sigWrap.classList.remove('drawn');
        void sigWrap.offsetWidth;
        sigWrap.classList.add('drawn');
      });
    }
  }

  /* =========================================================================
     3. BRIEF VERSION MODAL (Auto-closes AI Assistant & Palette Menu cleanly!)
     ========================================================================= */
  const briefDlg = $('#kjs-brief');
  function openBrief() {
    if (!briefDlg) return;
    closePal(false);
    if (aiPanel && !aiPanel.hidden) setChat(false);
    if (typeof briefDlg.showModal === 'function') briefDlg.showModal();
    else briefDlg.setAttribute('open', '');
  }
  function closeBrief() {
    if (!briefDlg) return;
    if (typeof briefDlg.close === 'function' && briefDlg.open) briefDlg.close();
    else briefDlg.removeAttribute('open');
  }
  $$('[data-brief-open]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); openBrief(); }));
  $$('[data-brief-close]').forEach(el => el.addEventListener('click', closeBrief));
  if (briefDlg) briefDlg.addEventListener('click', e => { if (e.target === briefDlg) closeBrief(); });

  /* =========================================================================
     4. INTERACTIVE SKILLS PHYSICS BALL PIT DRAWER (2D Rigid-Body Auto-Sleeping!)
     ========================================================================= */
  (() => {
    const toggle = $('#kjs-pit-toggle'), panel = $('#kjs-pit-panel'), pit = $('#kjs-pit');
    if (!toggle || !panel || !pit) return;
    let built = false, balls = [], W = 800, H = 330, raf = 0, last = 0, grav = false, vort = false, drag = null, mx = -999, my = -999, pitR = null, dv = [0, 0];

    function buildPit() {
      if (built) return;
      built = true;
      const items = [];
      $$('#pst-s-skills .pst-lg').forEach((g, gi) => {
        g.querySelectorAll('.pst-r > .pst-r-in .pst-r-n').forEach(n => items.push([n.textContent.trim(), gi % 4]));
      });
      W = pit.clientWidth || 720; H = pit.clientHeight || 330;
      const sc = Math.max(0.72, Math.min(1.05, W / 860));
      balls = items.map(([label, gi]) => {
        const r = Math.round((27 + (label.length > 10 ? 7 : 3)) * sc);
        const el = document.createElement('div');
        el.className = `kball g${gi}`;
        el.textContent = label;
        el.style.width = `${2 * r}px`; el.style.height = `${2 * r}px`;
        el.style.fontSize = `${Math.max(9, Math.min(12, Math.round(r * 0.34)))}px`;
        const x = r + 10 + Math.random() * Math.max(20, W - 2 * r - 20);
        const y = r + 10 + Math.random() * Math.max(20, H - 2 * r - 20);
        pit.append(el);
        return { el, r, m: r * r, x, y, vx: (Math.random() - 0.5) * 180, vy: (Math.random() - 0.5) * 180 };
      });
      render();
    }

    function render() {
      for (const b of balls) b.el.style.transform = `translate3d(${(b.x - b.r).toFixed(1)}px,${(b.y - b.r).toFixed(1)}px,0)`;
    }

    function step(now) {
      raf = 0;
      if (panel.hidden || document.hidden) return;
      const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000)); last = now;
      const h = dt * 0.5;
      for (let s = 0; s < 2; s++) {
        for (const b of balls) {
          if (b === drag) continue;
          if (grav) b.vy += 940 * h;
          if (vort && mx > 0) {
            const dx = mx - b.x, dy = my - b.y, d = Math.hypot(dx, dy);
            if (d > 14 && d < 360) { const f = (1 - d / 360) * 1050; b.vx += (dx / d * f - dy / d * f * 0.45) * h; b.vy += (dy / d * f + dx / d * f * 0.45) * h; }
          }
          b.x += b.vx * h; b.y += b.vy * h;
          b.vx *= 0.996; b.vy *= 0.996;
          if (b.y > H - b.r - 6) { b.y = H - b.r - 6; b.vy = Math.abs(b.vy) < 40 ? 0 : -b.vy * 0.52; }
          if (b.y < b.r + 6) { b.y = b.r + 6; b.vy = -b.vy * 0.48; }
          if (b.x < b.r + 6) { b.x = b.r + 6; b.vx = -b.vx * 0.48; }
          if (b.x > W - b.r - 6) { b.x = W - b.r - 6; b.vx = -b.vx * 0.48; }
        }
        for (let i = 0; i < balls.length; i++) {
          for (let j = i + 1; j < balls.length; j++) {
            const a = balls[i], c = balls[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy), md = a.r + c.r;
            if (d < md && d > 0) {
              const nx = dx / d, ny = dy / d, ov = md - d, ia = a === drag ? 0 : 1 / a.m, ic = c === drag ? 0 : 1 / c.m, sm = ia + ic || 1;
              a.x -= nx * ov * ia / sm; a.y -= ny * ov * ia / sm;
              c.x += nx * ov * ic / sm; c.y += ny * ov * ic / sm;
              const vn = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
              if (vn < 0) { const j2 = -1.28 * vn / sm; a.vx -= j2 * ia * nx; a.vy -= j2 * ia * ny; c.vx += j2 * ic * nx; c.vy += j2 * ic * ny; }
            }
          }
        }
      }
      render();
      let moving = !!drag || (vort && mx > 0);
      for (const b of balls) if (b.vx * b.vx + b.vy * b.vy > 10) { moving = true; break; }
      if (moving) raf = requestAnimationFrame(step);
    }
    function wakePit() { if (!raf && !panel.hidden) { last = performance.now(); raf = requestAnimationFrame(step); } }

    toggle.addEventListener('click', () => {
      const open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { buildPit(); W = pit.clientWidth || W; wakePit(); }
      else { cancelAnimationFrame(raf); raf = 0; }
      if (window.__pstInvalidateLayout) window.__pstInvalidateLayout();
    });
    $('#kpit-grav')?.addEventListener('click', e => {
      grav = !grav; e.currentTarget.setAttribute('aria-pressed', grav ? 'true' : 'false');
      e.currentTarget.textContent = grav ? 'Gravity: ON' : 'Zero-G';
      balls.forEach(b => { b.vy += grav ? 80 : -(180 + Math.random() * 140); });
      wakePit();
    });
    $('#kpit-vort')?.addEventListener('click', e => {
      vort = !vort; e.currentTarget.setAttribute('aria-pressed', vort ? 'true' : 'false');
      e.currentTarget.textContent = vort ? 'Vortex: ON' : 'Vortex';
      wakePit();
    });
    $('#kpit-pop')?.addEventListener('click', () => {
      balls.forEach(b => { const a = Math.random() * Math.PI * 2, f = 320 + Math.random() * 280; b.vx = Math.cos(a) * f; b.vy = Math.sin(a) * f; });
      wakePit();
    });
    pit.addEventListener('pointerdown', e => {
      pitR = pit.getBoundingClientRect();
      const x = e.clientX - pitR.left, y = e.clientY - pitR.top;
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        if (Math.hypot(x - b.x, y - b.y) < b.r) { drag = b; b.vx = b.vy = 0; dv = [0, 0]; pit.classList.add('gr'); wakePit(); break; }
      }
    });
    pit.addEventListener('pointermove', e => {
      const r = pitR || (pitR = pit.getBoundingClientRect());
      mx = e.clientX - r.left; my = e.clientY - r.top;
      if (vort) wakePit();
      if (!drag) return;
      const nx = Math.max(drag.r + 6, Math.min(W - drag.r - 6, mx));
      const ny = Math.max(drag.r + 6, Math.min(H - drag.r - 6, my));
      dv = [dv[0] * 0.5 + (nx - drag.x) * 26, dv[1] * 0.5 + (ny - drag.y) * 26];
      drag.x = nx; drag.y = ny;
    }, { passive: true });
    const dropBall = () => { if (drag) { drag.vx = dv[0]; drag.vy = dv[1]; drag = null; pit.classList.remove('gr'); } };
    pit.addEventListener('pointerup', dropBall);
    pit.addEventListener('pointercancel', dropBall);
    pit.addEventListener('pointerleave', () => { mx = my = -999; dropBall(); });
  })();

  /* =========================================================================
     5. ON-DEMAND 3D ARCHITECTURE ORBIT MODAL (Lazy-loads arch3d.js ONLY on click)
     ========================================================================= */
  let archLoaded = false;
  $$('[data-orbit-p]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const pIdx = parseInt(btn.dataset.orbitP || '0', 10);
      const launch = () => { if (window.openArch3D) window.openArch3D(pIdx); };
      if (archLoaded && window.openArch3D) { launch(); return; }
      toast('Loading 3D Architecture Orbit…');
      const s1 = document.createElement('script');
      s1.src = 'assets/js/arch-data.js?v=402';
      s1.onload = () => {
        const s2 = document.createElement('script');
        s2.src = 'assets/js/arch3d.js?v=402';
        s2.onload = () => { archLoaded = true; launch(); };
        document.head.append(s2);
      };
      document.head.append(s1);
    });
  });

  /* =========================================================================
     6. THEME-ADAPTIVE AI ASSISTANT DRAWER (`Chat with Kavin JS`)
     ========================================================================= */
  const aiFab = $('#kjs-ai-fab'), aiPanel = $('#kjs-ai-panel'), aiClose = $('#kjs-ai-close');
  const aiBody = $('#kjs-ai-body'), aiForm = $('#kjs-ai-form'), aiInput = $('#kjs-ai-input');
  const SPK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4M22 4h-4"/><circle cx="4" cy="20" r="2"/></svg>';
  const X_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';

  function setChat(open) {
    if (!aiPanel || !aiFab) return;
    if (open) {
      closePal(false);
      closeBrief();
      aiPanel.hidden = false;
      requestAnimationFrame(() => aiPanel.classList.add('open'));
      aiFab.setAttribute('aria-expanded', 'true');
      aiFab.innerHTML = X_SVG;
      setTimeout(() => aiInput && aiInput.focus(), 160);
    } else {
      aiPanel.classList.remove('open');
      aiPanel.hidden = true;
      aiFab.setAttribute('aria-expanded', 'false');
      aiFab.innerHTML = SPK_SVG;
    }
  }

  function replyTo(q) {
    const s = q.toLowerCase();
    if (/stack|skill|lang|tech|tool|python|fastapi|react|sql/.test(s)) {
      return 'Kavin\'s core daily stack is <strong>Python, SQL, FastAPI, React, JavaScript, PostgreSQL, Git &amp; Linux</strong>, backed by Java, C++, C, Haskell, Hybrid RAG, LLM integration, and Computer Vision. Jump to <a href="#pst-s-skills">Skills</a> (or try the Physics Ball Pit!).';
    }
    if (/open|avail|hire|intern|work|job|chennai|role/.test(s)) {
      return 'Yes — Kavin is open to <strong>Software Engineering, AI/ML &amp; Data internships</strong> (6th-semester B.Tech CSE at Amrita Vishwa Vidyapeetham, Chennai · Class of 2028). Reach him at <a href="mailto:kavinjs.dev@gmail.com">kavinjs.dev@gmail.com</a> or grab his <a href="https://raw.githubusercontent.com/Kavin-JS/Kavin-JS/main/KavinJS_Resume.pdf" target="_blank" rel="noopener">Resume PDF ↗</a>.';
    }
    if (/impress|best|project|ragforge|aika|stylemind|ble|research|vericache|lab/.test(s)) {
      return 'His flagship systems are <strong>RagForge</strong> (BM25 + dense RRF hybrid retrieval &amp; cross-encoder reranking — <a href="/work/ragforge.html">Open Lab →</a>), <strong>AIKA</strong> (multi-tenant FastAPI + pgvector + Argon2id — <a href="/work/aika.html">Open Lab →</a>), <strong>StyleMind AI</strong> (CV + grounded LLM wardrobe), and his cloud LLM research <strong>VeriCache</strong> (verified semantic caching gateway).';
    }
    if (/edu|college|amrita|cgpa|gpa|degree/.test(s)) {
      return 'B.Tech in Computer Science &amp; Engineering at <strong>Amrita Vishwa Vidyapeetham, Chennai</strong> (Aug 2024 – May 2028) with an <strong>8.02 CGPA</strong> across DSA, OS, DBMS, Computer Architecture, OOP, and Networks.';
    }
    if (/club|amcfoss|lead|pr|sponsor|community/.test(s)) {
      return 'Kavin is <strong>Public Relations Lead at AMCFOSS</strong>, Amrita\'s 200+ member Free &amp; Open Source Software club, leading corporate sponsorships, outreach, and campus dev events.';
    }
    if (/cert|hackerrank|ibm|dbms/.test(s)) {
      return 'Verified credentials: <strong>HackerRank SQL (Advanced)</strong>, <strong>IBM Generative AI in Action</strong>, and <strong>Amrita DBMS Certificate</strong>.';
    }
    if (/resume|cv|contact|email|github|linkedin|leetcode/.test(s)) {
      return 'Email: <a href="mailto:kavinjs.dev@gmail.com">kavinjs.dev@gmail.com</a> · Resume: <a href="https://raw.githubusercontent.com/Kavin-JS/Kavin-JS/main/KavinJS_Resume.pdf" target="_blank" rel="noopener">KavinJS_Resume.pdf ↗</a> · GitHub: <a href="https://github.com/Kavin-JS" target="_blank" rel="noopener">@Kavin-JS ↗</a> · LinkedIn: <a href="https://linkedin.com/in/kavinjs" target="_blank" rel="noopener">in/kavinjs ↗</a>.';
    }
    return 'Ask me about Kavin\'s <strong>projects</strong> (RagForge, AIKA, StyleMind AI, BLE Presence, VeriCache), <strong>tech stack</strong>, <strong>Amrita CSE (8.02 CGPA)</strong>, <strong>AMCFOSS leadership</strong>, <strong>certifications</strong>, or <strong>internship availability</strong>.';
  }

  function pushMsg(txt) {
    if (!aiBody || !txt.trim()) return;
    const u = document.createElement('div'); u.className = 'kjs-ai-msg user'; u.textContent = txt.trim();
    aiBody.append(u); aiBody.scrollTop = aiBody.scrollHeight;
    setTimeout(() => {
      const b = document.createElement('div'); b.className = 'kjs-ai-msg bot'; b.innerHTML = replyTo(txt);
      aiBody.append(b); aiBody.scrollTop = aiBody.scrollHeight;
    }, 150);
  }

  if (aiFab && aiPanel) {
    aiFab.addEventListener('click', () => setChat(aiPanel.hidden));
    if (aiClose) aiClose.addEventListener('click', () => setChat(false));
    $$('.kjs-ai-chips button').forEach(btn => btn.addEventListener('click', () => pushMsg(btn.textContent || '')));
    if (aiForm && aiInput) {
      aiForm.addEventListener('submit', e => {
        e.preventDefault();
        const v = aiInput.value.trim();
        if (!v) return;
        aiInput.value = '';
        pushMsg(v);
      });
    }
  }

  /* =========================================================================
     7. LIVE GITHUB PUBLIC API HYDRATION FOR POSTER ACTIVITY GRID & STATS
     ========================================================================= */
  (() => {
    const GH_KEY = 'kjs-gh-fus-v1';
    async function hydrateGH() {
      const grid = $('#kjs-gh-grid'), reposEl = $('#kjs-gh-repos'), starsEl = $('#kjs-gh-stars'), daysEl = $('#kjs-gh-days');
      if (!grid) return;
      let data = null;
      try {
        const raw = localStorage.getItem(GH_KEY);
        if (raw) { const p = JSON.parse(raw); if (Date.now() - p.ts < 3600000) data = p; }
      } catch (e) {}
      if (!data && navigator.onLine !== false) {
        try {
          const hdr = { headers: { Accept: 'application/vnd.github+json' } };
          const [uR, rR, eR] = await Promise.all([
            fetch('https://api.github.com/users/Kavin-JS', hdr),
            fetch('https://api.github.com/users/Kavin-JS/repos?per_page=100&sort=updated', hdr),
            fetch('https://api.github.com/users/Kavin-JS/events/public?per_page=100', hdr)
          ]);
          const u = uR.ok ? await uR.json() : null;
          const repos = rR.ok ? await rR.json() : [];
          const events = eR.ok ? await eR.json() : [];
          if (u && typeof u.public_repos === 'number') {
            const stars = Array.isArray(repos) ? repos.reduce((s, r) => s + (r.stargazers_count || 0), 0) : 0;
            const dayMap = {};
            if (Array.isArray(events)) {
              events.forEach(ev => {
                const d = (ev.created_at || '').slice(0, 10);
                if (d) dayMap[d] = (dayMap[d] || 0) + 1;
              });
            }
            data = { ts: Date.now(), repos: u.public_repos, stars, activeDays: Object.keys(dayMap).length, dayMap };
            try { localStorage.setItem(GH_KEY, JSON.stringify(data)); } catch (e) {}
          }
        } catch (e) {}
      }
      if (!data) return;
      if (reposEl) reposEl.textContent = String(data.repos);
      if (starsEl) starsEl.textContent = String(data.stars);
      if (daysEl) daysEl.textContent = `${data.activeDays} days`;

      const cells = [...grid.querySelectorAll('.pst-sq')];
      if (cells.length && data.dayMap) {
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const total = cells.length;
        for (let i = 0; i < Math.min(90, total); i++) {
          const iso = new Date(today.getTime() - i * 86400000).toISOString().slice(0, 10);
          const cnt = data.dayMap[iso] || 0;
          if (cnt > 0) {
            const lvl = cnt >= 5 ? 4 : cnt >= 3 ? 3 : cnt >= 2 ? 2 : 1;
            cells[total - 1 - i].className = `pst-sq is-${lvl}`;
          }
        }
      }
    }
    hydrateGH();
  })();

  /* =========================================================================
     8. COPY EMAIL, VCARD, CONTACT MAILTO FORM & KEYBOARD SHORTCUTS (B/T, Esc)
     ========================================================================= */
  $$('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.copy;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(() => toast(`Copied ${val}`)).catch(() => toast(val));
      } else toast(val);
    });
  });

  $$('[data-vcf]').forEach(btn => {
    btn.addEventListener('click', () => {
      const vcf = ['BEGIN:VCARD', 'VERSION:3.0', 'N:JS;Kavin;;;', 'FN:Kavin JS', 'TITLE:B.Tech CSE · Software & AI Engineer', 'EMAIL;TYPE=INTERNET:kavinjs.dev@gmail.com', 'URL:https://kavinjs.me', 'ADR;TYPE=HOME:;;Chennai;Tamil Nadu;;India', 'END:VCARD'].join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([vcf], { type: 'text/vcard' }));
      a.download = 'Kavin_JS.vcf'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      toast('Saved Kavin_JS.vcf');
    });
  });

  const cForm = $('#kjs-contact-form');
  if (cForm) {
    cForm.addEventListener('submit', e => {
      e.preventDefault();
      const name = ($('#cf-name')?.value || '').trim();
      const email = ($('#cf-email')?.value || '').trim();
      const msg = ($('#cf-msg')?.value || '').trim();
      const subj = name ? `Hello Kavin — from ${name}` : 'Hello Kavin — SDE / AI Internship';
      const body = [msg || 'Hey Kavin, reaching out about an SDE / AI internship.', '', name ? `From: ${name}` : '', email ? `Reply-to: ${email}` : ''].filter(Boolean).join('\n');
      location.href = `mailto:kavinjs.dev@gmail.com?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
      toast('Opening mail app…');
    });
  }

  addEventListener('keydown', e => {
    if (e.key === 'Escape') { closePal(true); if (aiPanel && !aiPanel.hidden) setChat(false); return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable)) return;
    const k = e.key.toLowerCase();
    if (k === 'b' || k === 't') { e.preventDefault(); openBrief(); }
  });
})();
