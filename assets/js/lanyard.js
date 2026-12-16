/* Kavin JS · Interactive Physics Lanyard ID Badge (v408)
   Inspired by React Bits Lanyard — pure Vanilla JS Verlet ribbon + 3D rigid-body badge,
   0% idle CPU auto-sleep, theme-adaptive, 60 FPS on 4GB phones & 8GB laptops. */
(() => {
  'use strict';
  const stage = document.getElementById('kjs-lanyard');
  const cv = document.getElementById('kjs-lan-cv');
  const card = document.getElementById('kjs-lan-card');
  const card3d = document.getElementById('kjs-lan-3d');
  const glare = document.getElementById('kjs-lan-glare');
  if (!stage || !cv || !card || !card3d) return;

  const ctx = cv.getContext('2d');
  if (!ctx) return;

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 9; // 9 Verlet nodes from top ceiling anchor (0) down to clasp ring (N-1)

  let W = 320, H = 500, dpr = 1;
  let ax = 160, ay = 0, segLen = 22;
  let cardW = 216, cardH = 312;

  /* Verlet ribbon points */
  const pts = Array.from({ length: N }, (_, i) => ({
    x: 160, y: i * 22, ox: 160, oy: i * 22
  }));

  /* Rigid-body badge orientation & 3D flip spring */
  let angle = 0, angVel = 0;
  let tiltX = 0, tiltY = 0, tTiltX = 0, tTiltY = 0;
  let flipCur = 0, flipTarget = 0, flipVel = 0;
  let flipped = false;

  /* Pointer interaction state */
  let dragging = false, pointerId = null;
  let dragX = 160, dragY = 260, grabOffX = 0, grabOffY = 0;
  let downX = 0, downY = 0, moved = 0, lastPX = 0, lastPY = 0, pvx = 0, pvy = 0;

  /* Theme colors cache (zero per-frame getComputedStyle!) */
  let strapBg = '#1a1a1d', strapEdge = '#34343a', strapTxt = '#f4f2ee', metalHi = '#d8dce4', metalLo = '#565c68', shadowCol = 'rgba(0,0,0,0.34)';

  function syncThemeColors() {
    const cs = getComputedStyle(stage);
    const pal = document.documentElement.dataset.pal || 'poster';
    const inv = document.documentElement.dataset.invert === '1';
    const fg = cs.getPropertyValue('--fg').trim() || '#f4f2ee';
    const bg = cs.getPropertyValue('--bg').trim() || '#111111';
    const acc = cs.getPropertyValue('--k-accent').trim() || '#f4f2ee';

    if (pal === 'poster') {
      strapBg = inv ? '#18181a' : '#222225';
      strapEdge = inv ? '#3a3a40' : '#424248';
      strapTxt = '#f4f2ee';
    } else if (pal === 'titanium') {
      strapBg = '#16233b';
      strapEdge = '#38bdf8';
      strapTxt = '#e2e8f0';
    } else if (pal === 'swiss') {
      strapBg = '#be123c';
      strapEdge = '#fb7185';
      strapTxt = '#fbf9f4';
    } else if (pal === 'cadmium') {
      strapBg = '#141a29';
      strapEdge = '#f59e0b';
      strapTxt = '#f59e0b';
    } else {
      strapBg = fg;
      strapEdge = acc;
      strapTxt = bg;
    }
    metalHi = inv ? '#484d58' : '#e4e7ee';
    metalLo = inv ? '#1e2026' : '#5d6370';
    shadowCol = inv ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.46)';
    wake();
  }

  function layout(resetPos) {
    const lowMem = innerWidth < 768 || (navigator.deviceMemory && navigator.deviceMemory <= 4);
    dpr = Math.min(devicePixelRatio || 1, lowMem ? 1.25 : 1.5);
    W = Math.max(240, stage.clientWidth || 320);
    H = Math.max(380, stage.clientHeight || 500);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);

    cardW = card.offsetWidth || 216;
    cardH = card.offsetHeight || 312;
    ax = W * 0.5;
    ay = 2;

    /* Leave generous breathing room below card for downward stretch during tosses */
    const restTop = Math.max(88, Math.min(182, H - cardH - 36));
    segLen = restTop / (N - 1);

    if (resetPos) {
      for (let i = 0; i < N; i++) {
        pts[i].x = ax;
        pts[i].y = ay + i * segLen;
        pts[i].ox = pts[i].x;
        pts[i].oy = pts[i].y;
      }
      angle = 0;
      angVel = 0;
    } else {
      pts[0].x = pts[0].ox = ax;
      pts[0].y = pts[0].oy = ay;
    }
    render();
  }

  let raf = 0, lastT = 0, vis = false, entered = false;

  function wake() {
    if (!raf && !document.hidden && vis) {
      lastT = performance.now();
      raf = requestAnimationFrame(loop);
    }
  }

  function nudge(impX, impY) {
    if (RM) return;
    const tip = pts[N - 1];
    tip.ox -= impX;
    tip.oy -= impY;
    angVel += impX * 0.012;
    wake();
  }

  function stepPhysics(dt) {
    const SUBS = 2;
    const h = dt / SUBS;
    const h2 = h * h;
    const G = 1680;
    const damp = Math.pow(0.986, dt * 60 / SUBS);

    for (let s = 0; s < SUBS; s++) {
      /* 1. Verlet integration */
      for (let i = 1; i < N; i++) {
        const p = pts[i];
        const vx = (p.x - p.ox) * damp;
        const vy = (p.y - p.oy) * damp;
        p.ox = p.x;
        p.oy = p.y;
        /* Last node carries the weight of the ID badge -> slightly stronger pull */
        const gScale = (i === N - 1) ? 1.45 : 1.0;
        p.x += vx;
        p.y += vy + G * gScale * h2;
      }

      /* 2. Pull tip smoothly toward pointer while dragging */
      if (dragging) {
        const tip = pts[N - 1];
        const targetX = dragX - grabOffX;
        const targetY = Math.max(ay + 24, dragY - grabOffY);
        const pull = 0.42;
        tip.x += (targetX - tip.x) * pull;
        tip.y += (targetY - tip.y) * pull;
        tip.ox = tip.x - pvx * h * 0.35;
        tip.oy = tip.y - pvy * h * 0.35;
      }

      /* 3. Distance constraints (10 relaxation passes for taut, non-stretchy fabric) */
      for (let it = 0; it < 10; it++) {
        pts[0].x = ax; pts[0].y = ay;
        for (let i = 0; i < N - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.0001;
          const diff = (dist - segLen) / dist;
          if (i === 0) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else {
            const wA = (i + 1 === N - 1) ? 0.62 : 0.5;
            const wB = 1 - wA;
            a.x += dx * diff * wA;
            a.y += dy * diff * wA;
            b.x -= dx * diff * wB;
            b.y -= dy * diff * wB;
          }
        }
        /* Keep badge within stage side walls softly */
        const tip = pts[N - 1];
        const padX = Math.max(24, cardW * 0.32);
        if (tip.x < padX) tip.x = padX;
        if (tip.x > W - padX) tip.x = W - padX;
        if (tip.y > H - cardH * 0.55) tip.y = H - cardH * 0.55;
      }
    }

    /* 4. Coupled card angular pendulum & 3D aerodynamic tilt */
    const prev = pts[N - 2], tip = pts[N - 1];
    const ropeAngle = Math.atan2(tip.x - prev.x, Math.max(4, tip.y - prev.y));
    const tipVx = (tip.x - tip.ox) / Math.max(0.001, dt);
    const tipVy = (tip.y - tip.oy) / Math.max(0.001, dt);

    let targetAngle = -ropeAngle * 0.85 - Math.max(-0.55, Math.min(0.55, tipVx * 0.00045));
    if (dragging) {
      /* Corner grab creates authentic hanging tilt */
      targetAngle += Math.max(-0.45, Math.min(0.45, -grabOffX * 0.0042));
    }

    const stiffness = dragging ? 42 : 26;
    const angDamp = dragging ? 7.5 : 4.2;
    angVel += ((targetAngle - angle) * stiffness - angVel * angDamp) * dt;
    angle += angVel * dt;
    angle = Math.max(-1.05, Math.min(1.05, angle));

    /* 3D pitch & yaw from swing velocity / pointer drag */
    tTiltY = Math.max(-22, Math.min(22, tipVx * 0.022 + (dragging ? grabOffX * 0.14 : 0)));
    tTiltX = Math.max(-16, Math.min(16, -tipVy * 0.016 + (dragging ? (grabOffY - cardH * 0.45) * -0.06 : 0)));
    const tiltEase = 1 - Math.exp(-10 * dt);
    tiltX += (tTiltX - tiltX) * tiltEase;
    tiltY += (tTiltY - tiltY) * tiltEase;

    /* 5. Smooth 180-degree 3D flip spring */
    const flipDiff = flipTarget - flipCur;
    flipVel += (flipDiff * 54 - flipVel * 8.2) * dt;
    flipCur += flipVel * dt;
    if (Math.abs(flipDiff) < 0.08 && Math.abs(flipVel) < 0.08) {
      flipCur = flipTarget;
      flipVel = 0;
    }
  }

  function renderStrap() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const tip = pts[N - 1];
    const spread = 13; // dual-loop strap separation at top ceiling anchor

    function traceRibbon(offsetTop, offsetMid) {
      ctx.beginPath();
      ctx.moveTo(pts[0].x + offsetTop, pts[0].y - 4);
      for (let i = 1; i < N - 1; i++) {
        const f = 1 - i / (N - 1);
        const mx = (pts[i].x + pts[i + 1].x) * 0.5 + offsetTop * f * f + offsetMid * f;
        const my = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x + offsetTop * f * f + offsetMid * f, pts[i].y, mx, my);
      }
      ctx.lineTo(tip.x, tip.y);
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    /* Soft ribbon shadow */
    ctx.save();
    ctx.translate(4, 5);
    traceRibbon(spread, 2);
    ctx.strokeStyle = shadowCol;
    ctx.lineWidth = 17;
    ctx.stroke();
    ctx.restore();

    /* Back loop of lanyard fabric (slightly darker) */
    traceRibbon(-spread, -2);
    ctx.strokeStyle = strapBg;
    ctx.lineWidth = 15;
    ctx.globalAlpha = 0.84;
    ctx.stroke();
    ctx.strokeStyle = strapEdge;
    ctx.lineWidth = 1.1;
    ctx.globalAlpha = 0.45;
    ctx.stroke();
    ctx.globalAlpha = 1;

    /* Front loop of lanyard fabric */
    traceRibbon(spread, 2);
    ctx.strokeStyle = strapBg;
    ctx.lineWidth = 17;
    ctx.stroke();

    /* Subtle woven center highlight & edge stitches */
    traceRibbon(spread, 2);
    ctx.strokeStyle = strapEdge;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.globalAlpha = 0.65;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    /* Repeating woven monogram dots along front strap */
    ctx.fillStyle = strapTxt;
    ctx.globalAlpha = 0.55;
    for (let i = 1; i < N - 1; i++) {
      const f = 1 - i / (N - 1);
      const px = pts[i].x + spread * f * f + 2 * f;
      const py = pts[i].y;
      ctx.beginPath();
      ctx.arc(px, py, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    /* Top anchor grommet mount */
    ctx.fillStyle = metalLo;
    ctx.fillRect(ax - 22, 0, 44, 6);
    ctx.fillStyle = metalHi;
    ctx.fillRect(ax - 14, 1, 28, 3);

    /* Metallic swivel clasp + crimp connecting strap to badge top */
    ctx.save();
    ctx.translate(tip.x, tip.y);
    ctx.rotate(angle * 0.72);

    /* Fabric crimp collar */
    const cg = ctx.createLinearGradient(-11, -14, 11, -14);
    cg.addColorStop(0, metalLo);
    cg.addColorStop(0.5, metalHi);
    cg.addColorStop(1, metalLo);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.roundRect(-11, -15, 22, 12, 3);
    ctx.fill();

    /* Swivel D-ring */
    ctx.strokeStyle = metalHi;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 1, 6.5, 0, Math.PI * 2);
    ctx.stroke();

    /* Badge clip hook reaching into the card's punched slot */
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.roundRect(-5.5, 4, 11, 16, 3);
    ctx.fill();
    ctx.fillStyle = metalLo;
    ctx.beginPath();
    ctx.arc(0, 15, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function render() {
    renderStrap();
    const tip = pts[N - 1];
    /* Position card so its punched slot (14px down from top center) aligns directly with the clasp hook */
    const cx = tip.x - cardW * 0.5;
    const cy = tip.y + 4;
    const degZ = (angle * 180 / Math.PI);

    card.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0) rotate(${degZ.toFixed(2)}deg)`;
    card3d.style.transform = `rotateX(${tiltX.toFixed(2)}deg) rotateY(${(tiltY + flipCur).toFixed(2)}deg)`;

    /* Dynamic laminated specular glare tracking tilt */
    if (glare) {
      const gx = 50 + tiltY * 2.1 + degZ * 0.8;
      const gy = 38 - tiltX * 2.4;
      const op = Math.min(0.42, 0.1 + (Math.abs(tiltY) + Math.abs(tiltX) + Math.abs(degZ)) * 0.008);
      glare.style.background = `radial-gradient(circle at ${gx.toFixed(1)}% ${gy.toFixed(1)}%, rgba(255,255,255,${op.toFixed(3)}), transparent 62%)`;
    }
  }

  function isSettled() {
    if (dragging) return false;
    if (Math.abs(flipTarget - flipCur) > 0.1 || Math.abs(flipVel) > 0.1) return false;
    if (Math.abs(angVel) > 0.006 || Math.abs(angle) > 0.004) return false;
    if (Math.abs(tiltX) > 0.08 || Math.abs(tiltY) > 0.08) return false;
    let ke = 0;
    for (let i = 1; i < N; i++) {
      const dx = pts[i].x - pts[i].ox, dy = pts[i].y - pts[i].oy;
      ke += dx * dx + dy * dy;
    }
    return ke < 0.015;
  }

  function loop(now) {
    raf = 0;
    if (document.hidden || !vis) return;
    const dt = Math.min(0.033, Math.max(0.004, (now - lastT) / 1000));
    lastT = now;

    if (!RM) stepPhysics(dt);
    render();

    if (!RM && !isSettled()) {
      raf = requestAnimationFrame(loop);
    }
  }

  /* ---------- Pointer Grab, Drag, Toss & Click-to-Flip ---------- */
  function localXY(e) {
    const r = stage.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }

  card.addEventListener('pointerdown', e => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    const [lx, ly] = localXY(e);
    const tip = pts[N - 1];
    dragging = true;
    pointerId = e.pointerId;
    dragX = lx; dragY = ly;
    grabOffX = Math.max(-cardW * 0.48, Math.min(cardW * 0.48, lx - tip.x));
    grabOffY = Math.max(0, Math.min(cardH, ly - tip.y));
    downX = lastPX = lx; downY = lastPY = ly;
    moved = 0; pvx = 0; pvy = 0;
    card.classList.add('is-grab');
    try { card.setPointerCapture(e.pointerId); } catch (err) {}
    wake();
  });

  card.addEventListener('pointermove', e => {
    if (!dragging || e.pointerId !== pointerId) return;
    const [lx, ly] = localXY(e);
    const dx = lx - lastPX, dy = ly - lastPY;
    moved += Math.hypot(dx, dy);
    pvx = pvx * 0.55 + dx * 28;
    pvy = pvy * 0.55 + dy * 28;
    lastPX = lx; lastPY = ly;
    dragX = lx; dragY = ly;
    wake();
  });

  function endDrag(e) {
    if (!dragging || (e && e.pointerId !== pointerId)) return;
    dragging = false;
    pointerId = null;
    card.classList.remove('is-grab');
    if (moved < 7) {
      /* Clean click/tap -> 3D spring flip Front <-> Back! */
      flipped = !flipped;
      flipTarget = flipped ? 180 : 0;
      card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
      nudge(flipped ? 6.5 : -6.5, 1.5);
    } else {
      /* Impart toss momentum */
      const tip = pts[N - 1];
      tip.ox = tip.x - Math.max(-42, Math.min(42, pvx * 0.032));
      tip.oy = tip.y - Math.max(-36, Math.min(36, pvy * 0.032));
      angVel += Math.max(-6, Math.min(6, pvx * 0.004));
      wake();
    }
  }
  card.addEventListener('pointerup', endDrag);
  card.addEventListener('pointercancel', endDrag);

  /* Keyboard accessibility (Enter / Space flips badge) */
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      flipped = !flipped;
      flipTarget = flipped ? 180 : 0;
      card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
      nudge(flipped ? 6.5 : -6.5, 1.5);
    }
  });

  /* Subtle hover breeze nudge on desktop */
  let lastHoverT = 0;
  card.addEventListener('pointerenter', e => {
    if (dragging || RM || e.pointerType === 'touch') return;
    const now = performance.now();
    if (now - lastHoverT < 500) return;
    lastHoverT = now;
    const [lx] = localXY(e);
    const dir = lx < pts[N - 1].x ? 4.2 : -4.2;
    nudge(dir, 0.8);
  }, { passive: true });

  /* Scroll-into-view drop impulse + auto-pause when offscreen */
  new IntersectionObserver(es => {
    vis = es[0].isIntersecting;
    if (vis) {
      if (!entered && !RM) {
        entered = true;
        /* Crisp initial drop-and-swing entrance */
        for (let i = 1; i < N; i++) {
          pts[i].y -= 28 * (i / (N - 1));
          pts[i].x += 18 * (i / (N - 1));
        }
        nudge(-11, -3);
      } else {
        wake();
      }
    }
  }, { threshold: 0.08 }).observe(stage);

  document.addEventListener('visibilitychange', () => { if (!document.hidden && vis) wake(); });
  addEventListener('kjs:accent', syncThemeColors);
  new MutationObserver(syncThemeColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-pal', 'data-invert'] });

  let rzT = 0;
  addEventListener('resize', () => {
    clearTimeout(rzT);
    rzT = setTimeout(() => layout(false), 120);
  }, { passive: true });

  layout(true);
  syncThemeColors();
})();
