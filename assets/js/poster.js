/* Kavin JS · Monochrome Poster Motion & Interactive Engine (v310)
   100% original Vanilla JS · Single auto-sleeping rAF loop · 60 FPS on 4GB phones & 8GB laptops. */
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Service Worker ---------- */
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
  }

  /* ---------- Iris Intro Lifecycle ---------- */
  const introEl = $("#kjs-intro");
  if (introEl && !document.documentElement.classList.contains("kjs-intro-skip") && !RM) {
    setTimeout(() => {
      introEl.classList.add("done");
      document.documentElement.classList.remove("kjs-intro-lock");
      setTimeout(() => introEl.remove(), 340);
    }, 1280);
  } else {
    document.documentElement.classList.remove("kjs-intro-lock");
    if (introEl) introEl.remove();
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
    toastT = setTimeout(() => toastEl.classList.remove("on"), 2100);
  }

  /* ---------- Optical Difference Disc Cursor (Desktop Fine Pointer) ---------- */
  if (FINE && !RM) {
    const cur = document.createElement("div");
    cur.id = "kjs-cur";
    cur.setAttribute("aria-hidden", "true");
    document.body.append(cur);
    let tx = -40, ty = -40, cx = -40, cy = -40, cRaf = 0, vis = false;
    function cTick() {
      cRaf = 0;
      cx += (tx - cx) * 0.28;
      cy += (ty - cy) * 0.28;
      cur.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
      if (Math.hypot(tx - cx, ty - cy) > 0.35) cRaf = requestAnimationFrame(cTick);
    }
    addEventListener("pointermove", e => {
      if (e.pointerType === "touch") return;
      tx = e.clientX; ty = e.clientY;
      if (!vis) { cx = tx; cy = ty; vis = true; cur.classList.add("on"); }
      cur.classList.toggle("big", !!(e.target && e.target.closest && e.target.closest("a, button, input, textarea")));
      if (!cRaf) cRaf = requestAnimationFrame(cTick);
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { vis = false; cur.classList.remove("on"); });
  }

  /* ---------- Prepare Split Words in About & Project Summaries ---------- */
  const bioEl = $(".pst-bio-t");
  let bioWords = [];
  if (bioEl) {
    const raw = bioEl.textContent.trim().replace(/\s+/g, " ");
    bioEl.innerHTML = raw.split(" ").map(w => `<span class="aw">${w}</span>`).join(" ");
    bioWords = $$(".pst-bio-t .aw");
    if (RM) bioWords.forEach(w => w.classList.add("lit"));
  }
  $$(".pst-csum").forEach(el => {
    const raw = el.textContent.trim().replace(/\s+/g, " ");
    el.innerHTML = raw.split(" ").map((w, i) => `<span class="pw" style="--wi:${i}">${w}</span>`).join(" ");
  });

  /* ---------- Lightweight Halftone Dot-Screen Canvas on Slide 03 ---------- */
  const screenCv = $("canvas.pst-screen-cv");
  if (screenCv && !RM) {
    const sCtx = screenCv.getContext("2d");
    const slide03 = screenCv.closest(".pst-proj");
    let sW = 1, sH = 1, sVis = false, sRaf = 0, sT = 0;
    function sizeScreen() {
      const r = slide03.getBoundingClientRect();
      sW = Math.max(1, Math.round(r.width));
      sH = Math.max(1, Math.round(r.height));
      screenCv.width = Math.round(sW * 0.5);
      screenCv.height = Math.round(sH * 0.5);
    }
    function drawScreen(now) {
      sRaf = 0;
      if (!sVis || document.hidden || !sCtx) return;
      sT = now * 0.0012;
      const w = screenCv.width, h = screenCv.height;
      sCtx.clearRect(0, 0, w, h);
      sCtx.fillStyle = "#f4f2ee";
      const step = w < 380 ? 22 : 26;
      for (let y = step * 0.5; y < h; y += step) {
        for (let x = step * 0.5; x < w; x += step) {
          const wave = Math.sin(x * 0.018 + sT) * Math.cos(y * 0.018 - sT * 0.8);
          const rad = Math.max(0.6, (wave * 0.5 + 0.5) * 2.6);
          sCtx.beginPath();
          sCtx.arc(x, y, rad, 0, Math.PI * 2);
          sCtx.fill();
        }
      }
      sRaf = requestAnimationFrame(drawScreen);
    }
    if (slide03 && "IntersectionObserver" in window) {
      sizeScreen();
      addEventListener("resize", sizeScreen);
      new IntersectionObserver(es => {
        sVis = es[0].isIntersecting;
        if (sVis && !sRaf) sRaf = requestAnimationFrame(drawScreen);
      }, { threshold: 0.05 }).observe(slide03);
    }
  }

  /* ---------- Reveal Observers for Projects Header & Slides ---------- */
  const chead = $(".pst-chead");
  const slides = $$(".pst-proj");
  if (!RM && "IntersectionObserver" in window) {
    if (chead) {
      const hIO = new IntersectionObserver(es => {
        if (es[0].isIntersecting) { chead.classList.add("in"); hIO.disconnect(); }
      }, { threshold: 0.15 });
      hIO.observe(chead);
    }
    const pIO = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) e.target.classList.add("seen"); });
    }, { threshold: 0.22 });
    slides.forEach(s => pIO.observe(s));
  } else {
    if (chead) chead.classList.add("in");
    slides.forEach(s => s.classList.add("seen"));
  }

  /* =========================================================================
     GLIDING CLIP-PATH INVERSION BAND ENGINE (Skills & Experience)
     - Moves one background band smoothly to the row closest to viewport center
     - Sets crisp `clip-path: inset(...)` on both the active row's inverted duplicate
       AND the left group heading's inverted duplicate (exact screenshot effect!)
     ========================================================================= */
  function createBandController(secSelector) {
    const sec = $(secSelector);
    if (!sec) return null;
    const body = sec.querySelector(".pst-lbody");
    const band = sec.querySelector(".pst-band");
    const rows = [...sec.querySelectorAll(".pst-r")];
    const groups = [...sec.querySelectorAll(".pst-lg")];
    if (!body || !band || !rows.length) return null;

    let bodyTop = 0, bodyH = 0;
    let rowData = [];
    let grpData = [];
    let bandY = 0, bandH = 56, targetY = 0, targetH = 56;
    let active = false;

    function measure() {
      const br = body.getBoundingClientRect();
      bodyTop = br.top + window.scrollY;
      bodyH = body.offsetHeight;
      rowData = rows.map(el => {
        const r = el.getBoundingClientRect();
        return {
          el,
          inv: el.querySelector(".pst-r-inv"),
          top: (r.top + window.scrollY) - bodyTop,
          h: r.height || 56
        };
      });
      grpData = groups.map(g => {
        const lw = g.querySelector(".pst-lw");
        const lwb = g.querySelector(".pst-lw-b");
        if (!lw || !lwb) return null;
        const r = lw.getBoundingClientRect();
        return {
          lwb,
          top: (r.top + window.scrollY) - bodyTop,
          h: r.height || 1
        };
      }).filter(Boolean);

      if (rowData.length && !active) {
        bandY = targetY = rowData[0].top;
        bandH = targetH = rowData[0].h;
      }
    }

    function update(scrollY, vh, dt) {
      const focusY = scrollY + vh * 0.5 - bodyTop;
      const inZone = focusY > -80 && focusY < bodyH + 80;
      if (!inZone) {
        if (active) {
          active = false;
          band.classList.remove("on");
          for (let i = 0; i < rowData.length; i++) if (rowData[i].inv) rowData[i].inv.style.clipPath = "inset(100% 0 0 0)";
          for (let i = 0; i < grpData.length; i++) grpData[i].lwb.style.clipPath = "inset(100% 0 0 0)";
        }
        return false;
      }

      /* Find row whose vertical center is nearest focusY */
      let bestIdx = 0, bestDist = 1e9;
      for (let i = 0; i < rowData.length; i++) {
        const cy = rowData[i].top + rowData[i].h * 0.5;
        const d = Math.abs(cy - focusY);
        if (d < bestDist) { bestDist = d; bestIdx = i; }
      }
      targetY = rowData[bestIdx].top;
      targetH = rowData[bestIdx].h;

      if (!active) {
        active = true;
        bandY = targetY;
        bandH = targetH;
        band.classList.add("on");
      } else {
        const k = RM ? 1 : (1 - Math.exp(-18 * dt));
        bandY += (targetY - bandY) * k;
        bandH += (targetH - bandH) * k;
      }

      band.style.transform = `translate3d(0,${bandY.toFixed(1)}px,0)`;
      band.style.height = `${bandH.toFixed(1)}px`;

      const bTop = bandY, bBot = bandY + bandH;

      /* Clip every overlapping row's inverted layer accurately */
      for (let i = 0; i < rowData.length; i++) {
        const rd = rowData[i];
        if (!rd.inv) continue;
        const ovT = Math.max(rd.top, bTop);
        const ovB = Math.min(rd.top + rd.h, bBot);
        if (ovB - ovT > 0.5) {
          const topInset = Math.max(0, ovT - rd.top);
          const botInset = Math.max(0, (rd.top + rd.h) - ovB);
          rd.inv.style.clipPath = `inset(${topInset.toFixed(1)}px 0 ${botInset.toFixed(1)}px 0)`;
        } else {
          rd.inv.style.clipPath = "inset(100% 0 0 0)";
        }
      }

      /* Clip every overlapping giant left group heading's inverted layer */
      for (let i = 0; i < grpData.length; i++) {
        const gd = grpData[i];
        const ovT = Math.max(gd.top, bTop);
        const ovB = Math.min(gd.top + gd.h, bBot);
        if (ovB - ovT > 0.5) {
          const topInset = Math.max(0, ovT - gd.top);
          const botInset = Math.max(0, (gd.top + gd.h) - ovB);
          gd.lwb.style.clipPath = `inset(${topInset.toFixed(1)}px 0 ${botInset.toFixed(1)}px 0)`;
        } else {
          gd.lwb.style.clipPath = "inset(100% 0 0 0)";
        }
      }

      return Math.abs(targetY - bandY) > 0.4 || Math.abs(targetH - bandH) > 0.4;
    }

    return { measure, update };
  }

  const skillsBand = createBandController("#skills");
  const expBand = createBandController("#experience");

  /* =========================================================================
     UNIFIED 60 FPS AUTO-SLEEPING SCROLL CHOREOGRAPHER
     ========================================================================= */
  const prog = $("#prog");
  const heroWrap = $("#hero-wrap"), heroPoster = $("#hero-poster");
  const heroDisc = $("#hero-poster .pst-pdisc"), heroInkB = $("#hero-poster .pst-pink.is-b");
  const heroRings = $$("#hero-poster .pst-ring-box");
  const endPoster = $("#end-poster"), endRings = $$("#end-poster .pst-ring-box");
  const bioSec = $("#about");
  const projDeck = $("#projects");
  const dashWrap = $("#pst-dashes"), dashes = $$("#pst-dashes i");
  const dock = $("#pst-dock");
  const expItems = $$("#experience .pst-r"), yrTrack = $("#pst-yr-s"), yrLbl = $("#pst-yr-lbl");
  const certCards = $$(".pst-ticket");

  let M = {
    vw: 1280, vh: 800, maxScroll: 1,
    heroH: 900, heroR0: 210, heroRMax: 900,
    bioTop: 0, bioH: 600,
    deckTop: 0, deckBot: 0, slideTops: [],
    expTops: [], certTops: [], endTop: 0
  };

  function docTop(el) {
    if (!el) return 0;
    return el.getBoundingClientRect().top + window.scrollY;
  }

  function measureAll() {
    M.vw = innerWidth || 1;
    M.vh = innerHeight || 1;
    M.maxScroll = Math.max(1, document.documentElement.scrollHeight - M.vh);
    M.heroH = heroWrap ? heroWrap.offsetHeight : M.vh;
    const phone = M.vw <= 760;
    const d0 = phone ? Math.min(M.vw * 0.68, M.vh * 0.36) : Math.min(M.vh * 0.54, M.vw * 0.41);
    M.heroR0 = d0 * 0.5;
    M.heroRMax = Math.hypot(M.vw * 0.5, M.vh * 0.5) + 12;
    M.bioTop = docTop(bioSec);
    M.bioH = bioSec ? bioSec.offsetHeight : M.vh;
    M.deckTop = docTop(projDeck);
    M.deckBot = M.deckTop + (projDeck ? projDeck.offsetHeight : 0);
    M.slideTops = slides.map(s => docTop(s));
    M.expTops = expItems.map(it => docTop(it) + it.offsetHeight * 0.4);
    M.certTops = certCards.map(c => docTop(c) + c.offsetHeight * 0.45);
    M.endTop = docTop(endPoster);
    if (skillsBand) skillsBand.measure();
    if (expBand) expBand.measure();
  }

  let targetY = window.scrollY || 0;
  let sY = targetY;
  let raf = 0, lastT = 0;
  let lastLit = -1, lastSlide = -1, lastExp = -1, dockYield = true, dashShow = false;

  function applyScroll(y, dt) {
    if (prog) prog.style.transform = `scaleX(${Math.max(0, Math.min(1, y / M.maxScroll)).toFixed(4)})`;

    /* 1. Hero dual-layer clip-path circle iris-out + scroll-driven ring rotation */
    if (!RM && heroDisc && heroInkB && y < M.heroH + M.vh * 0.25) {
      const runway = Math.max(1, M.heroH - M.vh);
      const hp = Math.max(0, Math.min(1, y / runway));
      const ease = hp * hp * (3 - 2 * hp);
      const rad = M.heroR0 + (M.heroRMax - M.heroR0) * ease;
      const clip = `circle(${rad.toFixed(1)}px at 50% 50%)`;
      heroDisc.style.clipPath = clip;
      heroInkB.style.clipPath = clip;
      const deg = hp * 42;
      const rTf = `rotate(${deg.toFixed(2)}deg)`;
      for (let i = 0; i < heroRings.length; i++) heroRings[i].style.transform = rTf;
    }

    /* 2. Closing Mirror ring gentle scroll rotation */
    if (!RM && endRings.length && y + M.vh > M.endTop) {
      const ep = Math.max(0, Math.min(1, (y + M.vh - M.endTop) / (M.vh * 1.1)));
      const rTf = `rotate(${(ep * 38).toFixed(2)}deg)`;
      for (let i = 0; i < endRings.length; i++) endRings[i].style.transform = rTf;
    }

    /* 3. Auto-yielding Floating Social Dock (yields in Hero & Closing Poster Mirror) */
    const shouldYield = y < (M.heroH - M.vh * 0.35) || (y + M.vh * 0.72 > M.endTop);
    if (dock && shouldYield !== dockYield) {
      dockYield = shouldYield;
      dock.toggleAttribute("data-pst-yield", shouldYield);
    }

    /* 4. About word-by-word scroll illumination */
    if (!RM && bioWords.length) {
      const start = M.bioTop - M.vh * 0.76;
      const span = Math.max(220, M.bioH * 0.52);
      const bp = Math.max(0, Math.min(1, (y - start) / span));
      const lit = Math.round(bp * bioWords.length);
      if (lit !== lastLit) {
        const lo = Math.min(Math.max(0, lastLit), lit);
        const hi = Math.max(Math.max(0, lastLit), lit);
        for (let i = lo; i < hi; i++) if (bioWords[i]) bioWords[i].classList.toggle("lit", i < lit);
        lastLit = lit;
      }
    }

    /* 5. Project Slide Progress Dashes */
    const inSlides = slides.length && y + M.vh * 0.45 >= M.slideTops[0] && y + M.vh * 0.45 <= M.deckBot;
    if (dashWrap && inSlides !== dashShow) {
      dashShow = inSlides;
      dashWrap.classList.toggle("show", inSlides);
    }
    if (inSlides) {
      const mark = y + M.vh * 0.4;
      let si = 0;
      for (let i = 0; i < M.slideTops.length; i++) if (M.slideTops[i] <= mark) si = i;
      if (si !== lastSlide) {
        lastSlide = si;
        dashes.forEach((d, idx) => d.classList.toggle("on", idx === si));
      }
    }

    /* 6. Gliding Inversion Bands (Skills & Experience) */
    let bandBusy = false;
    if (skillsBand && skillsBand.update(y, M.vh, dt)) bandBusy = true;
    if (expBand && expBand.update(y, M.vh, dt)) bandBusy = true;

    /* 7. Experience Rolling Year Reel */
    if (M.expTops.length) {
      const em = y + M.vh * 0.5;
      let ei = 0;
      for (let i = 0; i < M.expTops.length; i++) if (M.expTops[i] <= em) ei = i;
      if (ei !== lastExp) {
        lastExp = ei;
        if (yrTrack) yrTrack.style.transform = `translate3d(0,${(-ei * 100)}%,0)`;
        if (yrLbl && expItems[ei]) yrLbl.textContent = expItems[ei].dataset.label || "";
      }
    }

    /* 8. Certifications Mechanical Punch at Viewport Center */
    const mid = y + M.vh * 0.58;
    for (let i = 0; i < certCards.length; i++) {
      if (!certCards[i].classList.contains("punched") && M.certTops[i] <= mid) {
        certCards[i].classList.add("punched");
      }
    }

    return bandBusy;
  }

  function tick(now) {
    raf = 0;
    if (document.hidden) return;
    const dt = lastT ? Math.min(0.05, Math.max(0.001, (now - lastT) / 1000)) : 0.016;
    lastT = now;

    const diff = targetY - sY;
    const alpha = RM ? 1 : (1 - Math.exp(-13 * dt));
    sY += Math.abs(diff) < 0.25 ? diff : diff * alpha;

    const busy = applyScroll(sY, dt);
    if (Math.abs(targetY - sY) >= 0.25 || busy) {
      raf = requestAnimationFrame(tick);
    } else {
      lastT = 0;
    }
  }

  function wake() {
    if (!raf && !document.hidden) { lastT = 0; raf = requestAnimationFrame(tick); }
  }

  /* Slow continuous ring drift on Hero while top is visible */
  if (!RM && heroRings.length) {
    let baseAngle = 0, prevA = 0, ringVis = true, ringRaf = 0;
    function ringStep(now) {
      ringRaf = 0;
      if (!ringVis || document.hidden) { prevA = 0; return; }
      const dt = prevA ? Math.min(0.05, (now - prevA) / 1000) : 0.016;
      prevA = now;
      baseAngle = (baseAngle + dt * 7.5) % 360;
      const scrollBoost = Math.min(48, (sY / Math.max(1, M.vh)) * 36);
      const tf = `rotate(${(baseAngle + scrollBoost).toFixed(2)}deg)`;
      for (let i = 0; i < heroRings.length; i++) heroRings[i].style.transform = tf;
      ringRaf = requestAnimationFrame(ringStep);
    }
    if ("IntersectionObserver" in window && heroWrap) {
      new IntersectionObserver(es => {
        ringVis = es[0].isIntersecting;
        if (ringVis && !ringRaf) ringRaf = requestAnimationFrame(ringStep);
      }, { threshold: 0.01 }).observe(heroWrap);
    } else {
      ringRaf = requestAnimationFrame(ringStep);
    }
  }

  addEventListener("scroll", () => { targetY = window.scrollY || 0; wake(); }, { passive: true });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });
  let rzT = 0;
  addEventListener("resize", () => { clearTimeout(rzT); rzT = setTimeout(() => { measureAll(); wake(); }, 140); });
  addEventListener("load", () => { measureAll(); applyScroll(sY, 0.016); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measureAll(); applyScroll(sY, 0.016); });

  /* Smooth cubic anchor scroll */
  let animRaf = 0;
  function smoothTo(dest) {
    cancelAnimationFrame(animRaf);
    const to = Math.max(0, Math.min(M.maxScroll, dest));
    if (RM) { window.scrollTo(0, to); return; }
    const from = window.scrollY, dist = to - from;
    if (Math.abs(dist) < 2) return;
    const dur = Math.min(840, Math.max(360, Math.abs(dist) * 0.36));
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, from + dist * e);
      if (p < 1) animRaf = requestAnimationFrame(step);
    }
    animRaf = requestAnimationFrame(step);
  }
  addEventListener("wheel", () => { if (animRaf) { cancelAnimationFrame(animRaf); animRaf = 0; } }, { passive: true });
  addEventListener("touchstart", () => { if (animRaf) { cancelAnimationFrame(animRaf); animRaf = 0; } }, { passive: true });
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const h = a.getAttribute("href");
    if (!h || h === "#") return;
    if (h === "#top") { e.preventDefault(); smoothTo(0); return; }
    const t = $(h);
    if (!t) return;
    e.preventDefault();
    smoothTo(docTop(t));
  });

  /* =========================================================================
     INTERACTIVE CHAT WITH KAVIN JS (Zero-API Local Assistant)
     ========================================================================= */
  const aiFab = $("#ai-fab"), aiPanel = $("#ai-panel"), aiClose = $("#ai-close");
  const aiBody = $("#ai-body"), aiForm = $("#ai-form"), aiInput = $("#ai-input");
  const SPARKLE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4M22 4h-4"/><circle cx="4" cy="20" r="2"/></svg>';
  const CLOSE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';

  function setChat(open) {
    if (!aiPanel || !aiFab) return;
    if (open) {
      aiPanel.hidden = false;
      requestAnimationFrame(() => aiPanel.classList.add("open"));
      aiFab.setAttribute("aria-expanded", "true");
      aiFab.innerHTML = CLOSE_SVG;
      setTimeout(() => aiInput && aiInput.focus(), 140);
    } else {
      aiPanel.classList.remove("open");
      aiPanel.hidden = true;
      aiFab.setAttribute("aria-expanded", "false");
      aiFab.innerHTML = SPARKLE_SVG;
    }
  }

  function answerFor(q) {
    const s = q.toLowerCase();
    if (/stack|skill|lang|tech|tool|python|fastapi|react|sql/.test(s)) {
      return 'Kavin\'s daily drivers are <strong>Python, SQL, FastAPI, React, JavaScript, PostgreSQL, Git &amp; Linux</strong>, plus Java, C++, C, Haskell, Hybrid RAG, LLM integration, and Computer Vision. Check the <a href="#skills">Skills</a> section for all 25 skills.';
    }
    if (/open|avail|hire|intern|work|job|role|chennai/.test(s)) {
      return 'Yes — Kavin is open to <strong>Software Engineering, AI/ML &amp; Data internships</strong> (Chennai, India · 6th-sem B.Tech CSE, Class of 2028). Email <a href="mailto:kavinjs.dev@gmail.com">kavinjs.dev@gmail.com</a> or view <a href="https://raw.githubusercontent.com/Kavin-JS/Kavin-JS/main/KavinJS_Resume.pdf" target="_blank" rel="noopener">KavinJS_Resume.pdf ↗</a>.';
    }
    if (/impress|best|flagship|project|ragforge|aika|stylemind|ble|vericache|research/.test(s)) {
      return 'Flagship builds: <strong>RagForge</strong> (BM25 + dense RRF + cross-encoder reranking — <a href="/work/ragforge.html">Open Lab ↗</a>), <strong>AIKA</strong> (multi-tenant FastAPI + pgvector + Argon2id + Redis — <a href="/work/aika.html">Open Lab ↗</a>), <strong>StyleMind AI</strong> (CV + grounded LLM wardrobe), and <strong>VeriCache</strong> (verified semantic caching gateway research).';
    }
    if (/edu|college|amrita|cgpa|gpa|degree/.test(s)) {
      return '<strong>B.Tech CSE (Core)</strong> at <strong>Amrita Vishwa Vidyapeetham, Chennai</strong> (Aug 2024 – May 2028) with an <strong>8.02 CGPA</strong>.';
    }
    if (/club|amcfoss|lead|pr|sponsor/.test(s)) {
      return 'Kavin is <strong>Public Relations Lead at AMCFOSS</strong> (200+ active student members), leading corporate sponsorship outreach, campus workshops, and industry partnerships.';
    }
    if (/cert|hackerrank|ibm|dbms/.test(s)) {
      return 'Three verified certificates: <strong>HackerRank SQL (Advanced)</strong>, <strong>IBM Generative AI in Action</strong>, and <strong>Amrita DBMS Certificate</strong>.';
    }
    return 'Ask me about Kavin\'s <strong>projects</strong> (RagForge, AIKA, StyleMind AI, BLE Presence, VeriCache), <strong>tech stack</strong>, <strong>Amrita CSE (8.02 CGPA)</strong>, <strong>AMCFOSS leadership</strong>, <strong>certifications</strong>, or <strong>internship availability</strong>.';
  }

  function pushChat(text) {
    if (!aiBody || !text.trim()) return;
    const u = document.createElement("div"); u.className = "ai-msg user"; u.textContent = text.trim();
    aiBody.append(u); aiBody.scrollTop = aiBody.scrollHeight;
    setTimeout(() => {
      const b = document.createElement("div"); b.className = "ai-msg bot"; b.innerHTML = answerFor(text);
      aiBody.append(b); aiBody.scrollTop = aiBody.scrollHeight;
    }, 160);
  }

  if (aiFab && aiPanel) {
    aiFab.addEventListener("click", () => setChat(aiPanel.hidden));
    if (aiClose) aiClose.addEventListener("click", () => setChat(false));
    addEventListener("keydown", e => { if (e.key === "Escape" && !aiPanel.hidden) setChat(false); });
    $$(".ai-chips button").forEach(b => b.addEventListener("click", () => pushChat(b.textContent || "")));
    if (aiForm && aiInput) {
      aiForm.addEventListener("submit", e => {
        e.preventDefault();
        const v = aiInput.value.trim(); if (!v) return;
        aiInput.value = ""; pushChat(v);
      });
    }
  }

  /* =========================================================================
     LIVE GITHUB PUBLIC API TELEMETRY (52-Week Grid + Recent Commits, 1h Cache)
     ========================================================================= */
  const GH_CACHE = "kjs-gh-pst-v1";
  async function loadGitHub() {
    const gridEl = $("#pst-grid"), totalEl = $("#gh-total"), stEl = $("#gh-status");
    const elR = $("#gh-repos"), elS = $("#gh-stars"), elD = $("#gh-days"), elL = $("#gh-lang");
    const comEl = $("#pst-commits");
    if (!gridEl) return;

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
          const lc = {};
          if (Array.isArray(repos)) repos.forEach(r => { if (r.language) lc[r.language] = (lc[r.language] || 0) + 1; });
          const topL = Object.entries(lc).sort((a, b) => b[1] - a[1])[0];
          const dayMap = {}, commits = [];
          let totalEv = 0;
          if (Array.isArray(events)) {
            events.forEach(ev => {
              const d = (ev.created_at || "").slice(0, 10);
              if (d) { dayMap[d] = (dayMap[d] || 0) + 1; totalEv++; }
              if (ev.type === "PushEvent" && ev.payload && Array.isArray(ev.payload.commits)) {
                ev.payload.commits.forEach(c => {
                  if (commits.length < 4) {
                    commits.push({
                      repo: (ev.repo && ev.repo.name || "Kavin-JS").replace("Kavin-JS/", ""),
                      sha: (c.sha || "").slice(0, 7),
                      msg: (c.message || "").split("\n")[0].slice(0, 82),
                      date: d
                    });
                  }
                });
              }
            });
          }
          if (!commits.length && Array.isArray(repos)) {
            repos.slice(0, 4).forEach(r => commits.push({
              repo: r.name, sha: r.language || "repo",
              msg: r.description || "Public repository on github.com/Kavin-JS",
              date: (r.pushed_at || r.updated_at || "").slice(0, 10)
            }));
          }
          data = { ts: Date.now(), repos: u.public_repos, stars, days: Object.keys(dayMap).length, totalEv, topLang: topL ? topL[0] : "Python", dayMap, commits };
          try { localStorage.setItem(GH_CACHE, JSON.stringify(data)); } catch (e) {}
        }
      } catch (e) {}
    }

    const dayMap = (data && data.dayMap) || {};
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const frag = document.createDocumentFragment();
    for (let w = 51; w >= 0; w--) {
      const col = document.createElement("span");
      col.className = "pst-wk";
      for (let d = 6; d >= 0; d--) {
        const iso = new Date(today.getTime() - (w * 7 + d) * 86400000).toISOString().slice(0, 10);
        const cnt = dayMap[iso] || 0;
        const sq = document.createElement("i");
        sq.className = "pst-sq " + (cnt >= 5 ? "is-4" : cnt >= 3 ? "is-3" : cnt >= 2 ? "is-2" : cnt >= 1 ? "is-1" : "is-0");
        sq.title = `${iso}: ${cnt} public event${cnt === 1 ? "" : "s"}`;
        col.append(sq);
      }
      frag.append(col);
    }
    gridEl.innerHTML = "";
    gridEl.append(frag);

    if (data) {
      if (totalEl) totalEl.textContent = String(data.repos);
      if (elR) elR.textContent = String(data.repos);
      if (elS) elS.textContent = String(data.stars);
      if (elD) elD.textContent = String(data.days);
      if (elL) elL.textContent = data.topLang;
      if (stEl) stEl.textContent = "Live public telemetry · github.com/Kavin-JS";
      if (comEl && data.commits.length) {
        comEl.innerHTML = "";
        data.commits.forEach(c => {
          const li = document.createElement("li");
          const top = document.createElement("div"); top.className = "pst-c-top";
          const s1 = document.createElement("span"); s1.textContent = `${c.repo} · ${c.sha}`;
          const s2 = document.createElement("span"); s2.textContent = c.date;
          top.append(s1, s2);
          const msg = document.createElement("div"); msg.className = "pst-c-msg"; msg.textContent = c.msg;
          li.append(top, msg); comEl.append(li);
        });
      }
      measureAll();
    } else if (stEl) {
      stEl.textContent = "View live activity at github.com/Kavin-JS";
    }
  }
  loadGitHub();

  /* ---------- Copy Email, vCard & Mailto Composer ---------- */
  $$("[data-copy]").forEach(btn => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.copy;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(() => toast(`Copied ${val}`)).catch(() => toast(val));
      } else toast(val);
    });
  });

  const vcfBtn = $("#save-vcf");
  if (vcfBtn) {
    vcfBtn.addEventListener("click", () => {
      const vcf = ["BEGIN:VCARD", "VERSION:3.0", "N:JS;Kavin;;;", "FN:Kavin JS", "TITLE:B.Tech CSE · Software & AI Engineer", "EMAIL;TYPE=INTERNET:kavinjs.dev@gmail.com", "URL:https://kavinjs.me", "ADR;TYPE=HOME:;;Chennai;Tamil Nadu;;India", "END:VCARD"].join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([vcf], { type: "text/vcard" }));
      a.download = "Kavin_JS.vcf"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      toast("Saved Kavin_JS.vcf");
    });
  }

  const cForm = $("#contact-form");
  if (cForm) {
    cForm.addEventListener("submit", e => {
      e.preventDefault();
      const name = ($("#cf-name") && $("#cf-name").value.trim()) || "";
      const email = ($("#cf-email") && $("#cf-email").value.trim()) || "";
      const msg = ($("#cf-msg") && $("#cf-msg").value.trim()) || "";
      const subj = name ? `Hello Kavin — from ${name}` : "Hello Kavin — SDE / AI Internship";
      const body = [msg || "Hey Kavin, reaching out about an SDE / AI internship opportunity.", "", name ? `From: ${name}` : "", email ? `Reply-to: ${email}` : ""].filter(Boolean).join("\n");
      location.href = `mailto:kavinjs.dev@gmail.com?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
      toast("Opening your mail app…");
    });
  }

  measureAll();
  applyScroll(sY, 0.016);
})();
