/* Kavin JS · Case Study & 404 Kinetic Visual Effects (v410)
   - GPU WebGL2 / Water-Pond Interactive Fluid Title (.cfx)
   - Interactive Blueprint Constellation & Grid Canvas (.ch-fx)
   - Cipher Decode Fallback + Smooth Scroll Reveal (.rv)
   - Live Theme Sync with KJS_Fusion's 4 Palettes & Polarity Flip */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Resolve vivid studio accent color (ensures Monochrome Poster gets warm amber-gold energy instead of dull grey!) */
  function getStudioAccent() {
    const pal = document.documentElement.dataset.pal || 'poster';
    if (pal === 'titanium') return { hex: '#38bdf8', rgb: '56,189,248', vec: [56 / 255, 189 / 255, 248 / 255] };
    if (pal === 'swiss')    return { hex: '#fb7185', rgb: '251,113,133', vec: [251 / 255, 113 / 255, 133 / 255] };
    if (pal === 'cadmium')  return { hex: '#f59e0b', rgb: '245,158,11', vec: [245 / 255, 158 / 255, 11 / 255] };
    return { hex: '#f5b82e', rgb: '245,184,46', vec: [245 / 255, 184 / 255, 46 / 255] };
  }

  /* 1. Smooth Viewport Reveal (.rv) */
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.06 });
  document.querySelectorAll('.rv').forEach(n => io.observe(n));

  /* 2. Interactive GPU Fluid / Water-Ripple Title Stage (.cfx) */
  const cfxHost = $('.ch .cfx');
  if (cfxHost && window.Fluid) {
    window.Fluid({
      host: cfxHost,
      cv: cfxHost.querySelector('canvas'),
      start: 'vis',
      liquid: () => getStudioAccent().vec,
      key: () => document.documentElement.dataset.pal || 'poster',
      bg: () => {
        const pal = document.documentElement.dataset.pal || 'poster';
        if (pal === 'titanium') return [0.043, 0.071, 0.133];
        if (pal === 'swiss')    return [0.055, 0.055, 0.065];
        if (pal === 'cadmium')  return [0.039, 0.055, 0.094];
        return [0.052, 0.052, 0.058];
      },
      draw(tx, W, H) {
        const t = (cfxHost.dataset.t || '').toUpperCase();
        tx.font = '900 100px "Mona Sans", Inter, system-ui, sans-serif';
        tx.letterSpacing = '-2px';
        const w = Math.max(1, tx.measureText(t).width);
        const fs = Math.min((100 * W / w) * 0.90, H * 0.74);
        tx.font = `900 ${fs.toFixed(1)}px "Mona Sans", Inter, system-ui, sans-serif`;
        tx.letterSpacing = `${(-0.02 * fs).toFixed(1)}px`;
        tx.textBaseline = 'middle';
        tx.fillStyle = '#f4f2ee';
        tx.fillText(t, Math.max(20, W * 0.028), H * 0.53);
      },
      ok() {
        cfxHost.classList.add('fx');
      }
    });
  }

  /* 3. Cipher Decode Fallback when Fluid Canvas is Disabled */
  const titleEl = $('.ch-title');
  if (titleEl && !RM && !(cfxHost && cfxHost.classList.contains('fx'))) {
    const orig = titleEl.textContent || '';
    const GLYPHS = '01/_#<>+*';
    let step = 0;
    const total = Math.min(20, Math.max(10, orig.length));
    const timer = setInterval(() => {
      step++;
      const cut = Math.floor((step / total) * orig.length);
      titleEl.textContent = [...orig].map((c, i) => (c === ' ' || i < cut ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
      if (step >= total) {
        clearInterval(timer);
        titleEl.textContent = orig;
      }
    }, 28);
  }

  /* 4. Interactive Constellation & Blueprint Grid Canvas (.ch-fx) */
  const hero = $('.ch'), cv = $('.ch-fx');
  if (hero && cv && cv.getContext && !RM) {
    const ctx = cv.getContext('2d');
    let W = 1, H = 1, dpr = 1, vis = true, raf = 0, mx = -999, my = -999;
    const lowMem = (navigator.deviceMemory && navigator.deviceMemory <= 4) || innerWidth < 860;
    const COUNT = lowMem ? 22 : 44;

    const pts = Array.from({ length: COUNT }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00042,
      vy: (Math.random() - 0.5) * 0.00042,
      acc: i % 3 === 0,
      r: i % 3 === 0 ? 2.7 : 1.7
    }));

    function size() {
      dpr = Math.min(devicePixelRatio || 1, lowMem ? 1 : 1.25);
      W = hero.clientWidth || 1;
      H = hero.clientHeight || 1;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      raf = 0;
      if (!vis || document.hidden) return;
      ctx.clearRect(0, 0, W, H);
      const { hex, rgb } = getStudioAccent();
      const maxD = W < 760 ? 120 : 165;

      for (const p of pts) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > 1) p.vx *= -1;
        if (p.y < 0 || p.y > 1) p.vy *= -1;
        p.px = p.x * W;
        p.py = p.y * H;
        if (mx > 0) {
          const dx = mx - p.px, dy = my - p.py, d = Math.hypot(dx, dy);
          if (d < 175 && d > 6) {
            p.px += dx * (1 - d / 175) * 0.16;
            p.py += dy * (1 - d / 175) * 0.16;
          }
        }
      }

      for (let i = 0; i < COUNT; i++) {
        const a = pts[i];
        for (let j = i + 1; j < COUNT; j++) {
          const b = pts[j];
          const d = Math.hypot(a.px - b.px, a.py - b.py);
          if (d < maxD) {
            const k = 1 - d / maxD;
            const hot = a.acc || b.acc;
            ctx.strokeStyle = hot ? `rgba(${rgb},${(k * 0.28).toFixed(3)})` : `rgba(244,242,238,${(k * 0.13).toFixed(3)})`;
            ctx.lineWidth = hot ? 1.15 : 0.8;
            ctx.beginPath();
            ctx.moveTo(a.px, a.py);
            ctx.lineTo(b.px, b.py);
            ctx.stroke();
          }
        }
        if (mx > 0) {
          const md = Math.hypot(a.px - mx, a.py - my);
          if (md < 185) {
            ctx.strokeStyle = `rgba(${rgb},${((1 - md / 185) * 0.58).toFixed(3)})`;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(mx, my);
            ctx.lineTo(a.px, a.py);
            ctx.stroke();
          }
        }
      }

      for (const p of pts) {
        ctx.beginPath();
        ctx.arc(p.px, p.py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.acc ? hex : 'rgba(244,242,238,.56)';
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }

    const wake = () => { if (!raf && vis && !document.hidden) raf = requestAnimationFrame(draw); };
    hero.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = hero.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      wake();
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { mx = my = -999; });
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) wake(); }, { threshold: 0.02 }).observe(hero);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && vis) wake(); });
    addEventListener('kjs:accent', wake);
    addEventListener('resize', size, { passive: true });
    size();
    wake();
  }
})();
