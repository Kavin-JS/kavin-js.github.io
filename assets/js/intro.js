/* Kavin JS · Personal Cinema Title Sequence (v87)
   5-Act movie-style intro about Kavin J S (~11.4s):
   I. Prologue (Chennai, India) -> II. The Builder (Portrait & Origin) -> III. The Craft (Flagship Systems)
   -> IV. Off Track (AMCFOSS & Live Signature) -> V. Title Lock (Curtain Rise into Portfolio).
   Zero competing WebGL context, lightweight Canvas2D renderer — smooth on phones, tablets & desktops. */
(function () {
  "use strict";
  var seen = false; try { seen = sessionStorage.getItem("kjs-intro") === "1"; } catch (e) {}
  var force = /[?&]intro\b/.test(location.search), off = /[?&]nointro\b/.test(location.search);
  var rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var slowNet = navigator.connection && (navigator.connection.saveData || /^(slow-)?2g$/.test(navigator.connection.effectiveType || ""));
  if (off || rm || slowNet || (seen && !force)) { window.__intro = { active: false }; return; }
  window.__intro = { active: true };

  var DUR = 11.4;
  var SC = [0, 2.15, 4.75, 7.4, 9.55, 99];
  var ACTS = ["I · Prologue", "II · The Builder", "III · The Craft", "IV · Off Track", "V · Title Lock"];
  var ACC_MAP = {
    lime:  { hex: "#d4ff3a", rgb: "212,255,58" },
    cyan:  { hex: "#38f9ff", rgb: "56,249,255" },
    amber: { hex: "#ffb020", rgb: "255,176,32" },
    coral: { hex: "#ff4d6d", rgb: "255,77,109" }
  };
  var accKey = "lime"; try { accKey = localStorage.getItem("kjs-acc") || "lime"; } catch (e) {}
  var ACC = ACC_MAP[accKey] || ACC_MAP.lime;
  var company = "";
  try { company = (new URLSearchParams(location.search).get("for") || "").replace(/[^a-zA-Z0-9 .&+-]/g, "").trim().slice(0, 28); } catch (e) {}

  var de = document.documentElement;
  var finished = false, raf = 0, audio = null, t0 = performance.now(), tNow = 0;
  var paused = false, pauseAt = 0, userPaused = false, userPauseAt = 0;
  var curSc = -1, mx = 0, my = 0, px = 0, py = 0, seekDrag = false, swX = null, swY = null;
  var warp = 0, lastFrame = t0, slowFrames = 0, liteMode = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);

  var SIG_SVG =
    '<svg class="ksig" viewBox="0 0 380 104" fill="none" aria-label="Kavin JS signature" role="img">' +
      '<path class="ksp p1" pathLength="1" d="M44 16 C39 36 33 56 26 78 M76 18 C62 32 45 45 36 51 C48 52 57 62 67 74 C70 77 75 76 80 69"/>' +
      '<path class="ksp p2" pathLength="1" d="M100 50 C92 47 83 54 81 63 C79 70 86 73 93 67 C98 63 102 55 104 49 C102 58 102 68 107 69 C112 70 117 58 122 50 C123 58 125 69 129 69 C134 69 141 56 146 48 C144 57 143 68 148 69 C153 70 158 60 163 51 C161 60 160 67 162 69 C165 59 173 49 179 51 C182 52 179 64 183 68 C187 72 197 65 206 58"/>' +
      '<path class="ksp p2d" pathLength="1" d="M149 36 C150 35 152 35 152 37"/>' +
      '<path class="ksp p3" pathLength="1" d="M236 22 C249 18 263 17 272 19 M255 20 C249 44 244 74 233 88 C227 95 217 94 218 85 C219 75 234 67 254 60"/>' +
      '<path class="ksp p3b" pathLength="1" d="M308 28 C303 18 287 18 279 27 C272 35 277 43 290 48 C303 53 309 62 300 72 C291 81 273 81 266 72"/>' +
      '<path class="ksp p4" pathLength="1" d="M18 89 C104 75 224 72 356 80"/>' +
    '</svg>';

  var css = [
    '#ki{--acc:' + ACC.hex + ';--acc-rgb:' + ACC.rgb + ';--e:cubic-bezier(.22,1,.36,1);--pad:clamp(16px,3.6vw,48px);position:fixed;inset:0;width:100%;height:100svh;height:100dvh;z-index:1000;background:#040407;color:#f3f2ed;font:400 16px/1.5 Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow:hidden;overscroll-behavior:none;transition:transform .85s cubic-bezier(.76,0,.24,1);touch-action:manipulation}',
    '#ki.out{transform:translate3d(0,-100%,0);pointer-events:none}',
    '#ki *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}',
    '#ki .m{font:500 .66rem/1.4 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase}',
    '#ki canvas.kcv{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:1}',
    '#ki .kvig{position:absolute;inset:0;z-index:2;pointer-events:none;background:radial-gradient(ellipse 68% 58% at 50% 48%,rgba(var(--acc-rgb),.09),transparent 64%),radial-gradient(ellipse at center,transparent 42%,rgba(0,0,0,.82) 100%)}',
    /* 2.39:1 Widescreen Cinema Letterbox Bars */
    '#ki .klb{position:absolute;left:0;right:0;height:0;background:#000;z-index:8;pointer-events:none;transition:height 1.05s var(--e)}',
    '#ki .klb.t{top:0}#ki .klb.b{bottom:0}#ki.bars .klb{height:clamp(28px,6.2vh,58px)}#ki.end .klb{height:clamp(42px,9vh,84px)}',
    /* Anamorphic Lens Flare + Cut Flash */
    '#ki .kflr{position:absolute;left:0;right:0;top:50%;height:2px;z-index:6;pointer-events:none;opacity:0;transform:scaleX(0);background:linear-gradient(90deg,transparent,var(--acc) 24%,#fff 50%,var(--acc) 76%,transparent);box-shadow:0 0 36px 8px rgba(var(--acc-rgb),.5)}',
    '#ki .kflr.go{animation:kiflr 1.15s var(--e)}@keyframes kiflr{0%{opacity:1;transform:scaleX(0)}30%{opacity:1;transform:scaleX(1)}100%{opacity:0;transform:scaleX(1.25)}}',
    '#ki .kfl{position:absolute;inset:0;z-index:9;pointer-events:none;background:var(--acc);opacity:0}',
    '#ki .kfl.go{animation:kifl .42s ease-out}@keyframes kifl{0%{opacity:0}18%{opacity:.28}100%{opacity:0}}',
    /* Top Cinema Bar */
    '#ki .ktop{position:absolute;top:0;left:0;right:0;z-index:12;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top,0px)) var(--pad) 12px}',
    '#ki .kbrand{display:inline-flex;align-items:center;gap:9px;color:#f3f2ed}',
    '#ki .kmark{width:24px;height:24px;border-radius:6px;background:var(--acc);color:#050508;display:grid;place-items:center;font:800 .84rem/1 Inter,sans-serif}',
    '#ki .kchap{color:rgba(243,242,237,.7);display:inline-flex;align-items:center;gap:8px}',
    '#ki .kchap i{width:6px;height:6px;border-radius:50%;background:var(--acc)}',
    '#ki .kbtns{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}',
    '#ki .kbtns button{font:600 .62rem/1 "JetBrains Mono",monospace;letter-spacing:.07em;text-transform:uppercase;min-height:34px;padding:0 12px;border-radius:99px;border:1px solid rgba(243,242,237,.22);background:rgba(10,11,16,.78);color:#f3f2ed;cursor:pointer;transition:background .18s,color .18s,border-color .18s}',
    '#ki .kbtns button:hover,#ki .kbtns button[aria-pressed="true"]{background:var(--acc);color:#050508;border-color:var(--acc)}',
    '#ki .kbtns button.skp{background:var(--acc);color:#050508;border-color:var(--acc);font-weight:700}',
    '#ki .kbtns button.skp:hover{background:#f3f2ed;border-color:#f3f2ed}',
    /* Stage & 5 Cinema Acts */
    '#ki .kstage{position:absolute;inset:0;z-index:5;display:grid;place-items:center;padding:calc(68px + env(safe-area-inset-top,0px)) var(--pad) calc(84px + env(safe-area-inset-bottom,0px));pointer-events:none}',
    '#ki .ksc{position:absolute;inset:calc(68px + env(safe-area-inset-top,0px)) var(--pad) calc(84px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;opacity:0;transform:translate3d(calc(var(--px,0)*10px),calc(16px + var(--py,0)*8px),0) scale(.975);transition:opacity .58s var(--e),transform .7s var(--e)}',
    '#ki .ksc.on{opacity:1;transform:translate3d(calc(var(--px,0)*10px),calc(var(--py,0)*8px),0) scale(1)}',
    /* Act I: Prologue */
    '#ki .kpro-k{color:var(--acc);letter-spacing:.26em;margin-bottom:14px}',
    '#ki .kpro-h{margin:0;font:300 clamp(1.7rem,4.6vw,3.9rem)/1.08 Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#f5f5f0}',
    '#ki .kpro-h strong{font-weight:800;color:var(--acc)}',
    '#ki .kpro-sub{margin:18px 0 0;color:rgba(243,242,237,.66);letter-spacing:.2em}',
    /* Act II: The Builder (Portrait + Origin) */
    '#ki .kb-wrap{display:flex;flex-direction:column;align-items:center;gap:16px;max-width:760px}',
    '#ki .kb-av{position:relative;width:clamp(84px,13vw,122px);height:clamp(84px,13vw,122px);border-radius:50%;padding:3px;background:linear-gradient(135deg,var(--acc),rgba(243,242,237,.22));box-shadow:0 0 44px -8px rgba(var(--acc-rgb),.65);transform:scale(.82);opacity:0;transition:transform .8s var(--e),opacity .6s var(--e)}',
    '#ki .ksc.on .kb-av{transform:scale(1);opacity:1}',
    '#ki .kb-av img{width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:center 18%;display:block;border:2px solid #040407}',
    '#ki .kb-act{color:var(--acc);letter-spacing:.22em}',
    '#ki .knm{margin:0;font:800 clamp(3.1rem,12vw,10.5rem)/.84 Inter,sans-serif;letter-spacing:-.065em;white-space:nowrap;text-shadow:0 20px 54px rgba(0,0,0,.85)}',
    '#ki .knm .js{display:inline-block;background:var(--acc);color:#050508;padding:0 .1em;border-radius:.09em;margin-left:.05em}',
    '#ki .ksub{margin:2px 0 0;max-width:38em;font:400 clamp(.92rem,1.5vw,1.2rem)/1.48 Inter,sans-serif;color:#d2d6df}',
    '#ki .ksub strong{color:#fff;font-weight:600}',
    '#ki .kstats{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:4px}',
    '#ki .kstats span{padding:5px 12px;border-radius:99px;background:rgba(255,255,255,.06);border:1px solid rgba(243,242,237,.16);color:#e6e8ee;font-size:.6rem}',
    '#ki .kstats span.hi{background:rgba(var(--acc-rgb),.14);border-color:rgba(var(--acc-rgb),.5);color:var(--acc)}',
    /* Act III: The Craft (Cinema Billing Cards) */
    '#ki .kgrid{display:grid;grid-template-columns:repeat(3,minmax(0,260px));gap:14px;width:100%;max-width:820px;margin-top:18px;text-align:left}',
    '#ki .kcard{padding:18px;border-radius:16px;background:rgba(10,12,18,.86);border:1px solid rgba(243,242,237,.14);opacity:.22;transform:translate3d(0,14px,0);transition:opacity .42s var(--e),transform .48s var(--e),border-color .35s}',
    '#ki .kcard.hi{opacity:1;transform:translate3d(0,0,0);border-color:var(--acc)}',
    '#ki .kcard .m{color:var(--acc);display:block;margin-bottom:6px;font-size:.58rem}',
    '#ki .kcard b{display:block;font:800 1.15rem/1.15 Inter,sans-serif;letter-spacing:-.03em;color:#f5f5f0}',
    '#ki .kcard span{display:block;margin-top:6px;font-size:.8rem;line-height:1.45;color:#a5aab8}',
    '#ki .kmeta{margin-top:18px;color:rgba(243,242,237,.66)}',
    /* Act IV: Off Track (AMCFOSS + Live Handwritten Signature) */
    '#ki .koff-h{margin:8px 0 0;font:800 clamp(2.3rem,7.2vw,6.2rem)/.9 Inter,sans-serif;letter-spacing:-.055em;text-transform:uppercase}',
    '#ki .koff-h em{font-style:normal;color:var(--acc)}',
    '#ki .koff-p{margin:14px 0 18px;max-width:44ch;font:400 clamp(.92rem,1.45vw,1.15rem)/1.5 Inter,sans-serif;color:#cdd1da}',
    '#ki .ksig{width:min(280px,68vw);height:auto;display:block;overflow:visible}',
    '#ki .ksp{stroke:var(--acc);stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .75s var(--e)}',
    '#ki .ksp.p2{stroke-width:2.5;transition-delay:.18s;transition-duration:.9s}',
    '#ki .ksp.p2d{stroke-width:3.8;transition-delay:.62s;transition-duration:.15s}',
    '#ki .ksp.p3{stroke-width:3;transition-delay:.66s;transition-duration:.6s}',
    '#ki .ksp.p3b{stroke-width:2.8;transition-delay:.92s;transition-duration:.5s}',
    '#ki .ksp.p4{stroke-width:2.4;opacity:.85;transition-delay:1.1s;transition-duration:.55s}',
    '#ki .ks3.on .ksp{stroke-dashoffset:0}',
    /* Act V: Title Lock */
    '#ki .kcred{color:rgba(243,242,237,.66);letter-spacing:.26em}',
    '#ki .kready{margin:10px 0 0;font:800 clamp(3.2rem,11vw,9.4rem)/.86 Inter,sans-serif;letter-spacing:-.065em;text-transform:uppercase}',
    '#ki .kready em{font-style:normal;color:var(--acc)}',
    '#ki .kem{margin-top:16px;padding:7px 16px;border-radius:99px;background:rgba(var(--acc-rgb),.13);border:1px solid rgba(var(--acc-rgb),.45);color:var(--acc);font-size:.66rem}',
    /* Bottom Transport */
    '#ki .kbot{position:absolute;left:0;right:0;bottom:0;z-index:12;padding:0 var(--pad) calc(12px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:8px}',
    '#ki .ksk{height:24px;display:flex;align-items:center;cursor:pointer;touch-action:none}',
    '#ki .ksk .ktr{position:relative;width:100%;height:3px;border-radius:99px;background:rgba(243,242,237,.2)}',
    '#ki .ksk .kfl2{position:absolute;left:0;top:0;height:100%;width:0;border-radius:99px;background:var(--acc)}',
    '#ki .ksk .khd{position:absolute;top:50%;width:12px;height:12px;border-radius:50%;background:var(--acc);transform:translate(-50%,-50%)}',
    '#ki .kbrow{display:flex;justify-content:space-between;align-items:center;gap:10px;color:rgba(243,242,237,.68)}',
    '#ki .kdots{display:inline-flex;gap:7px;align-items:center}',
    '#ki .kdots button{width:9px;height:9px;border-radius:99px;border:1px solid rgba(243,242,237,.45);background:none;padding:0;cursor:pointer;transition:width .24s var(--e),background .18s,border-color .18s}',
    '#ki .kdots button.on{width:26px;background:var(--acc);border-color:var(--acc)}',
    '@media(max-width:780px){#ki .kchap,#ki .khint,#ki .kbtns .brf{display:none}#ki .kgrid{grid-template-columns:1fr;gap:10px;max-width:420px}#ki .kcard{padding:12px 14px}#ki .kcard b{font-size:1rem}#ki .kcard span{font-size:.76rem}#ki .kbtns button{padding:0 10px;font-size:.58rem;min-height:32px}#ki.bars .klb{height:22px}#ki.end .klb{height:34px}}'
  ].join("\n");

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var root = document.createElement("div");
  root.id = "ki";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-label", "Kavin JS cinema intro");
  var forLine = company ? ('SPECIAL CUT FOR ' + company.toUpperCase()) : '13.0827° N · 80.2707° E · CHENNAI, INDIA';
  root.innerHTML =
    '<canvas class="kcv"></canvas><div class="kvig"></div><div class="kflr"></div><div class="klb t"></div><div class="klb b"></div><div class="kfl"></div>' +
    '<div class="ktop">' +
      '<span class="kbrand"><span class="kmark">K</span><span class="m">Kavin JS · 2026</span></span>' +
      '<span class="kchap m"><i></i><span id="ki-ch">01 / 05 · I · Prologue</span></span>' +
      '<span class="kbtns">' +
        '<button class="pau" type="button" aria-pressed="false" aria-label="Pause intro">Pause</button>' +
        '<button class="snd" type="button" aria-pressed="false" aria-label="Toggle cinema score">♪ Score</button>' +
        '<button class="brf" type="button">30s Brief</button>' +
        '<button class="skp" type="button">Skip Intro ↵</button>' +
      '</span>' +
    '</div>' +
    '<div class="kstage">' +
      /* Act I: Prologue */
      '<section class="ksc ks0 on">' +
        '<span class="m kpro-k" data-sc>' + forLine + '</span>' +
        '<h1 class="kpro-h">A Portfolio<br>About <strong>The Builder</strong></h1>' +
        '<span class="m kpro-sub">REAL SYSTEMS · LIVE LABS · ZERO TEMPLATES</span>' +
      '</section>' +
      /* Act II: The Builder */
      '<section class="ksc ks1" aria-hidden="true">' +
        '<div class="kb-wrap">' +
          '<div class="kb-av"><picture><source srcset="assets/img/profile-640.webp" type="image/webp"><img src="assets/img/profile-640.jpg" alt="Kavin JS" width="120" height="120" decoding="async"></picture></div>' +
          '<span class="m kb-act" data-sc>Act II · Origin</span>' +
          '<h2 class="knm">Kavin<span class="js">JS</span></h2>' +
          '<p class="ksub"><strong>B.Tech CSE at Amrita Vishwa Vidyapeetham</strong> — building FastAPI &amp; React applications, multi-tenant RAG engines, and cloud LLM systems on daily-driven Linux.</p>' +
          '<div class="kstats m"><span class="hi">8.02 CGPA · Class of 2028</span><span>Python · SQL · C++ · Java</span><span>CachyOS Linux</span></div>' +
        '</div>' +
      '</section>' +
      /* Act III: The Craft */
      '<section class="ksc ks2" aria-hidden="true">' +
        '<span class="m" data-sc style="color:var(--acc)">Act III · Engineered Systems</span>' +
        '<div class="kgrid">' +
          '<div class="kcard" data-c="0"><span class="m">01 · Retrieval &amp; AI</span><b>RagForge &amp; AIKA</b><span>Hybrid BM25 + dense RRF, cross-encoder reranking &amp; pgvector tenant isolation</span></div>' +
          '<div class="kcard" data-c="1"><span class="m">02 · Full-Stack Vision</span><b>StyleMind AI</b><span>PostgreSQL virtual wardrobe, CV garment tagging &amp; grounded LLM stylist</span></div>' +
          '<div class="kcard" data-c="2"><span class="m">03 · Research &amp; Edge</span><b>Caching, IoT &amp; FP</b><span>Cloud LLM semantic caching research, ESP32 BLE, Vosk ASR, Haskell &amp; C</span></div>' +
        '</div>' +
        '<p class="kmeta m">8 Full Case Studies · Each Paired With a Live In-Browser Simulation</p>' +
      '</section>' +
      /* Act IV: Off Track */
      '<section class="ksc ks3" aria-hidden="true">' +
        '<span class="m" data-sc style="color:var(--acc)">Act IV · Beyond The Terminal</span>' +
        '<h2 class="koff-h">PR Lead · <em>AMCFOSS</em></h2>' +
        '<p class="koff-p">Leading open-source outreach &amp; corporate sponsorships for 200+ active student builders at Amrita Chennai — shipping code, running events, and learning in public.</p>' +
        SIG_SVG +
      '</section>' +
      /* Act V: Title Lock */
      '<section class="ksc ks4" aria-hidden="true">' +
        '<span class="m kcred" data-sc>Written, Engineered &amp; Shipped By</span>' +
        '<h2 class="kready">Kavin <em>JS.</em></h2>' +
        '<span class="kem m">Open to SDE &amp; AI Internships · Entering Portfolio</span>' +
      '</section>' +
    '</div>' +
    '<div class="kbot">' +
      '<div class="ksk" role="slider" aria-label="Intro timeline" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><div class="ktr"><div class="kfl2"></div><div class="khd"></div></div></div>' +
      '<div class="kbrow m">' +
        '<span class="khint">Swipe or ← → for acts · M for cinema score · Esc to enter</span>' +
        '<div class="kdots" role="group" aria-label="Intro acts">' + ACTS.map(function (t, i) { return '<button type="button" data-sc="' + i + '" aria-label="Act ' + (i + 1) + ': ' + t + '"></button>'; }).join("") + '</div>' +
        '<span id="ki-tm">00.0 / ' + DUR.toFixed(1) + ' s</span>' +
      '</div>' +
    '</div>';

  var $ = function (s) { return root.querySelector(s); }, $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  de.appendChild(root);
  de.style.overflow = "hidden";

  var cv = $("canvas.kcv"), ctx = cv.getContext("2d");
  var scs = $$(".ksc"), cards = $$(".kcard"), dots = $$(".kdots button");
  var elCh = $("#ki-ch"), elTm = $("#ki-tm"), elFl = $(".kfl"), elFlr = $(".kflr");
  var elPau = $(".pau"), elSnd = $(".snd"), elSk = $(".ksk"), elSkF = $(".kfl2"), elSkH = $(".khd");

  /* ---------- Subtle Cipher Decode on Act Headers ---------- */
  var CH = "01<>/#_+$*";
  function decodeEl(el) {
    if (!el || el.children.length) return;
    var o = el.dataset.o || (el.dataset.o = el.textContent), n = o.length, st = performance.now();
    clearInterval(el._di);
    el._di = setInterval(function () {
      var p = (performance.now() - st) / 460;
      if (p >= 1) { el.textContent = o; clearInterval(el._di); return; }
      var r = ""; for (var i = 0; i < n; i++) r += (i < p * n || o[i] === " ") ? o[i] : CH[Math.random() * CH.length | 0];
      el.textContent = r;
    }, 32);
  }

  /* ---------- Lightweight 60 FPS Cinema Canvas2D Engine (All Devices) ---------- */
  var W = 1, H = 1, dpr = 1, mobile = false;
  function size() {
    mobile = innerWidth < 768;
    dpr = Math.min(devicePixelRatio || 1, (mobile || liteMode) ? 1.0 : 1.25);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  addEventListener("resize", size);

  var KNOT_N = (innerWidth < 768 || liteMode) ? 56 : 88, KNOT = [];
  for (var i = 0; i < KNOT_N; i++) {
    var u = (i / KNOT_N) * Math.PI * 2;
    var rr = Math.cos(3 * u) + 2.25;
    KNOT.push([rr * Math.cos(2 * u) * .6, rr * Math.sin(2 * u) * .6, -Math.sin(3 * u) * .92]);
  }
  var STAR_N = (innerWidth < 768 || liteMode) ? 38 : 68, STARS = [];
  for (var s = 0; s < STAR_N; s++) {
    STARS.push({ x: (Math.random() - .5) * 3.0, y: (Math.random() - .5) * 2.0, z: Math.random() * 2.8 + .3, acc: s % 3 === 0 });
  }
  var BURST_N = (innerWidth < 768 || liteMode) ? 44 : 76, BURST = [];
  for (var b = 0; b < BURST_N; b++) {
    var ba = Math.random() * Math.PI * 2, bz = Math.random() * 2 - 1, br = Math.sqrt(1 - bz * bz), spd = 1.3 + Math.random() * 3.5;
    BURST.push([Math.cos(ba) * br * spd, Math.sin(ba) * br * spd, bz * spd * .6, b % 3 === 0]);
  }

  function proj(x, y, z, ry, rx, sc) {
    var cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    var x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    var y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
    var f = (Math.min(W, H) * .42 * sc) / Math.max(1.15, 4.8 - z2);
    return [W * .5 + x1 * f + px * 22, H * .5 - y2 * f + py * 14, z2, f];
  }

  function drawCanvas(t) {
    ctx.clearRect(0, 0, W, H);
    warp *= .91;

    /* 1. Rushing 3D architectural perspective floor (Acts III–V stronger, subtle in I–II) */
    var floorAl = t < 2.1 ? .06 : (t < 4.7 ? .09 : .12);
    var horY = H * .64 + py * 12, flow = (t * (t > 4.7 ? 1.35 : .65)) % 1;
    ctx.strokeStyle = "rgba(" + ACC.rgb + "," + floorAl + ")";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var gx = -6; gx <= 6; gx++) {
      ctx.moveTo(W * .5 + gx * W * .028 + px * 16, horY);
      ctx.lineTo(W * .5 + gx * W * .19 + px * 42, H + 8);
    }
    for (var gz = 0; gz < 7; gz++) {
      var k = Math.pow((gz + flow) / 7, 2.2);
      var gy = horY + k * (H - horY + 8);
      ctx.moveTo(0, gy); ctx.lineTo(W, gy);
    }
    ctx.stroke();

    /* 2. Cinema starfield / warp streaks */
    var starSpd = (t < 2.1 ? .14 : .28) + warp * 2.0;
    for (var i = 0; i < STARS.length; i++) {
      var st = STARS[i];
      st.z -= starSpd * .016;
      if (st.z <= .16) { st.z = 2.9; st.x = (Math.random() - .5) * 3.0; st.y = (Math.random() - .5) * 2.0; }
      var sx1 = W * .5 + (st.x / st.z) * W * .44 + px * 30 / st.z;
      var sy1 = H * .5 + (st.y / st.z) * H * .44 + py * 20 / st.z;
      var zPrev = st.z + .04 + warp * .22;
      var sx0 = W * .5 + (st.x / zPrev) * W * .44 + px * 30 / zPrev;
      var sy0 = H * .5 + (st.y / zPrev) * H * .44 + py * 20 / zPrev;
      if (sx1 < -20 || sx1 > W + 20 || sy1 < -20 || sy1 > H + 20) continue;
      var al = Math.min(.75, .85 / st.z);
      ctx.strokeStyle = st.acc ? "rgba(" + ACC.rgb + "," + al.toFixed(2) + ")" : "rgba(243,242,237," + (al * .48).toFixed(2) + ")";
      ctx.lineWidth = Math.max(1, 2.0 / st.z);
      ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.lineTo(sx1, sy1); ctx.stroke();
    }

    /* 3. Act I–II: Rotating Cinema Latitude/Longitude Reticle (Chennai Origin) */
    if (t < 5.0) {
      var retAl = t < 4.2 ? Math.min(.32, t * .28) : Math.max(0, (5.0 - t) * .4);
      var radR = Math.min(W, H) * (mobile ? .34 : .31);
      ctx.save();
      ctx.translate(W * .5 + px * 16, H * .5 + py * 12);
      ctx.strokeStyle = "rgba(" + ACC.rgb + "," + retAl.toFixed(2) + ")";
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(0, 0, radR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(243,242,237," + (retAl * .55).toFixed(2) + ")";
      ctx.beginPath(); ctx.ellipse(0, 0, radR * Math.abs(Math.cos(t * .45)), radR, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, radR, radR * .34, t * .18, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    /* 4. Act III–V: Volumetric Depth-Sorted 3D Torus Knot */
    if (t >= 4.4 && !liteMode) {
      var kFade = Math.min(1, (t - 4.4) / .75);
      var ry = t * .62 + px * .45 + warp * .45, rx = .28 + Math.sin(t * .5) * .18 + py * .3;
      var zoom = t > 9.55 ? 1.05 + (t - 9.55) * .28 : 1.02;
      var segs = [];
      for (var k2 = 0; k2 < KNOT_N; k2++) {
        var a = KNOT[k2], b2 = KNOT[(k2 + 1) % KNOT_N];
        var pa = proj(a[0], a[1], a[2], ry, rx, zoom), pb = proj(b2[0], b2[1], b2[2], ry, rx, zoom);
        segs.push({ x1: pa[0], y1: pa[1], x2: pb[0], y2: pb[1], z: (pa[2] + pb[2]) * .5, sc: pa[3] });
      }
      segs.sort(function (u, v) { return u.z - v.z; });
      ctx.lineCap = "round";
      for (var m = 0; m < segs.length; m++) {
        var sg = segs[m], depth = Math.max(0, Math.min(1, (sg.z + 2.2) / 4.2));
        var lw = Math.max(2, (3.6 + depth * 9.5) * (sg.sc / 145));
        ctx.strokeStyle = "rgba(" + Math.round(28 + depth * 95) + "," + Math.round(30 + depth * 100) + "," + Math.round(38 + depth * 110) + "," + ((.28 + depth * .48) * kFade).toFixed(2) + ")";
        ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(sg.x1, sg.y1); ctx.lineTo(sg.x2, sg.y2); ctx.stroke();
        if (depth > .45) {
          ctx.strokeStyle = "rgba(" + ACC.rgb + "," + ((depth - .45) * .95 * kFade).toFixed(2) + ")";
          ctx.lineWidth = Math.max(1, lw * .24);
          ctx.beginPath(); ctx.moveTo(sg.x1, sg.y1); ctx.lineTo(sg.x2, sg.y2); ctx.stroke();
        }
      }
    }

    /* 5. Act V: Title Lock Shockwave Rings + Supernova Particle Burst */
    if (t > 9.55) {
      var ht = t - 9.55;
      for (var ri = 0; ri < 3; ri++) {
        var rl = ht - ri * .14;
        if (rl > 0 && rl < 1.8) {
          ctx.strokeStyle = ri === 1 ? "rgba(243,242,237," + ((1 - rl / 1.8) * .65).toFixed(2) + ")" : "rgba(" + ACC.rgb + "," + ((1 - rl / 1.8) * .8).toFixed(2) + ")";
          ctx.lineWidth = 2.2 - ri * .4;
          ctx.beginPath(); ctx.arc(W * .5, H * .5, 32 + rl * Math.max(W, H) * .58, 0, Math.PI * 2); ctx.stroke();
        }
      }
      if (ht < 1.85) {
        var alB = Math.max(0, 1 - ht / 1.85);
        for (var bi = 0; bi < BURST.length; bi++) {
          var bp = BURST[bi], pB = proj(bp[0] * ht, bp[1] * ht, bp[2] * ht, t * .2, .2, 1);
          ctx.fillStyle = bp[3] ? "rgba(" + ACC.rgb + "," + alB.toFixed(2) + ")" : "rgba(243,242,237," + (alB * .65).toFixed(2) + ")";
          ctx.beginPath(); ctx.arc(pB[0], pB[1], bp[3] ? 2.5 : 1.6, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }

  /* ---------- 5-Act Cinema Web Audio Score (Dmaj9 -> Bm9 -> Gmaj9 -> Aadd9 -> Dmaj9) ---------- */
  function makeAudio(nowS) {
    var AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
    if (ac.state === "suspended") { try { ac.resume(); } catch (e) {} }
    var comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 4;
    var master = ac.createGain();
    master.gain.setValueAtTime(0.0001, ac.currentTime);
    master.gain.exponentialRampToValueAtTime(0.64, ac.currentTime + 0.65);
    comp.connect(master); master.connect(ac.destination);

    var irLen = Math.floor(ac.sampleRate * 1.8), ir = ac.createBuffer(2, irLen, ac.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = ir.getChannelData(ch), lp = 0;
      for (var i = 0; i < irLen; i++) {
        lp = lp * 0.72 + ((Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 2.6)) * 0.28;
        d[i] = lp * (i < 100 ? i / 100 : 1);
      }
    }
    var rev = ac.createConvolver(); rev.buffer = ir;
    var dry = ac.createGain(); dry.gain.value = 0.75; dry.connect(comp);
    var wet = ac.createGain(); wet.gain.value = 0.44; rev.connect(wet); wet.connect(comp);
    var send = ac.createGain(); send.gain.value = 1; send.connect(dry); send.connect(rev);

    var filt = ac.createBiquadFilter(); filt.type = "lowpass"; filt.frequency.value = 640;
    filt.frequency.exponentialRampToValueAtTime(1900, ac.currentTime + Math.max(1, DUR - nowS));
    filt.connect(send);

    function chord(a, b, freqs, bass) {
      var ds = a - nowS, de2 = b - nowS; if (de2 <= .05) return;
      var ts = ac.currentTime + Math.max(0, ds), te = ac.currentTime + Math.max(.25, de2);
      freqs.forEach(function (f) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = "triangle"; o.frequency.value = f;
        g.gain.setValueAtTime(.0001, ts); g.gain.exponentialRampToValueAtTime(.058, ts + .42);
        g.gain.setValueAtTime(.058, Math.max(ts + .42, te - .45)); g.gain.exponentialRampToValueAtTime(.0001, te + .34);
        o.connect(g); g.connect(filt); o.start(ts); o.stop(te + .4);
      });
      var sub = ac.createOscillator(), sg = ac.createGain();
      sub.type = "sine"; sub.frequency.value = bass;
      sg.gain.setValueAtTime(.0001, ts); sg.gain.exponentialRampToValueAtTime(.14, ts + .35);
      sg.gain.exponentialRampToValueAtTime(.0001, te + .3);
      sub.connect(sg); sg.connect(dry); sub.start(ts); sub.stop(te + .35);
    }
    chord(0.0,  2.3,  [293.66, 369.99, 440.00, 554.37], 73.42);
    chord(2.15, 4.9,  [246.94, 293.66, 369.99, 440.00, 554.37], 61.74);
    chord(4.75, 7.55, [246.94, 293.66, 369.99, 440.00, 587.33], 49.00);
    chord(7.4,  9.7,  [277.18, 329.63, 440.00, 493.88, 659.25], 55.00);
    chord(9.55, 11.8, [293.66, 369.99, 440.00, 554.37, 659.25, 880.00], 73.42);

    [[0.3,587.33],[1.1,739.99],[2.15,880],[3.0,659.25],[3.9,739.99],[4.75,880],[5.6,987.77],[6.5,1174.66],[7.4,880],[8.3,987.77],[9.55,1174.66],[9.85,1318.51]].forEach(function (n) {
      var dt = n[0] - nowS; if (dt < -.02) return;
      var T = ac.currentTime + Math.max(0, dt), o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = n[1];
      g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(.085, T + .014); g.gain.exponentialRampToValueAtTime(.0001, T + 1.35);
      o.connect(g); g.connect(send); o.start(T); o.stop(T + 1.4);
    });
    return {
      stop: function () { try { if (ac.state === "suspended") ac.resume(); master.gain.cancelScheduledValues(ac.currentTime); master.gain.setValueAtTime(Math.max(.0001, master.gain.value), ac.currentTime); master.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + .4); setTimeout(function () { try { ac.close(); } catch (e) {} }, 480); } catch (e) {} },
      suspend: function () { try { ac.suspend(); } catch (e) {} },
      resume: function () { try { ac.resume(); } catch (e) {} }
    };
  }

  /* ---------- Controls & Guaranteed Clean Reveal ---------- */
  function setPaused(on) {
    if (finished) return;
    if (on && !userPaused) {
      userPaused = true; userPauseAt = performance.now(); clearTimeout(guard);
      if (audio) audio.suspend();
      cancelAnimationFrame(raf); raf = 0;
    } else if (!on && userPaused) {
      userPaused = false; t0 += performance.now() - userPauseAt; lastFrame = performance.now();
      if (audio) audio.resume();
      guard = setTimeout(finish, Math.max(1500, (DUR - tNow + 2) * 1000));
      if (!raf) raf = requestAnimationFrame(frame);
    }
    elPau.textContent = userPaused ? "Play" : "Pause";
    elPau.setAttribute("aria-pressed", userPaused ? "true" : "false");
  }

  function seekTo(sec) {
    if (finished) return;
    if (userPaused) setPaused(false);
    sec = Math.max(.02, Math.min(DUR - .25, sec));
    t0 = performance.now() - sec * 1000; tNow = sec; curSc = -1; warp = .85;
    if (sec < 9.55) root.classList.remove("end");
    clearTimeout(guard); guard = setTimeout(finish, Math.max(1500, (DUR - sec + 2) * 1000));
    if (audio) { audio.stop(); try { audio = makeAudio(sec); } catch (e) { audio = null; } }
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function finish(openBrief) {
    if (finished) return;
    finished = true;
    clearTimeout(guard);
    try { sessionStorage.setItem("kjs-intro", "1"); } catch (e) {}
    removeEventListener("keydown", onKey);
    removeEventListener("resize", size);
    document.removeEventListener("visibilitychange", onVis);
    if (audio) { audio.stop(); audio = null; }
    de.style.overflow = "";
    elFl.classList.add("go");
    document.dispatchEvent(new Event("intro:reveal"));
    requestAnimationFrame(function () { root.classList.add("out"); });
    if (openBrief) setTimeout(function () { if (window.__openTldr) window.__openTldr(); }, 460);
    setTimeout(function () {
      cancelAnimationFrame(raf); raf = 0;
      root.remove(); style.remove();
      window.__intro.active = false;
      document.dispatchEvent(new Event("intro:done"));
    }, 880);
  }

  $(".skp").onclick = function () { finish(false); };
  $(".brf").onclick = function () { finish(true); };
  elPau.onclick = function () { setPaused(!userPaused); };
  elSnd.onclick = function () {
    if (audio) { audio.stop(); audio = null; elSnd.textContent = "♪ Score"; elSnd.setAttribute("aria-pressed", "false"); }
    else { try { audio = makeAudio(tNow); elSnd.textContent = "♪ Score On"; elSnd.setAttribute("aria-pressed", "true"); } catch (e) {} }
  };
  dots.forEach(function (b) { b.addEventListener("click", function () { seekTo(SC[+b.dataset.sc] + .04); }); });

  function seekEv(e) {
    var r = elSk.getBoundingClientRect(); if (!r.width) return;
    seekTo(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * DUR);
  }
  elSk.addEventListener("pointerdown", function (e) { seekDrag = true; try { elSk.setPointerCapture(e.pointerId); } catch (x) {} seekEv(e); });
  elSk.addEventListener("pointermove", function (e) { if (seekDrag) seekEv(e); });
  elSk.addEventListener("pointerup", function () { seekDrag = false; });
  elSk.addEventListener("pointercancel", function () { seekDrag = false; });

  root.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "touch") { mx = (e.clientX / Math.max(1, innerWidth)) * 2 - 1; my = (e.clientY / Math.max(1, innerHeight)) * 2 - 1; }
  }, { passive: true });
  root.addEventListener("touchstart", function (e) { swX = e.changedTouches[0].clientX; swY = e.changedTouches[0].clientY; }, { passive: true });
  root.addEventListener("touchend", function (e) {
    if (swX === null) return;
    var dx = e.changedTouches[0].clientX - swX, dy = e.changedTouches[0].clientY - swY; swX = null;
    if (Math.abs(dx) < 52 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
    seekTo(dx < 0 ? SC[Math.min(4, Math.max(0, curSc) + 1)] + .04 : SC[Math.max(0, curSc - 1)] + .04);
  }, { passive: true });

  function onKey(e) {
    if (finished || e.repeat) return;
    var onBtn = document.activeElement && document.activeElement.tagName === "BUTTON";
    if (e.key === "Escape") finish(false);
    else if (e.key === "ArrowRight") { e.preventDefault(); seekTo(SC[Math.min(4, Math.max(0, curSc) + 1)] + .04); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); seekTo(SC[Math.max(0, curSc - 1)] + .04); }
    else if ((e.key === " " || e.key.toLowerCase() === "p") && !onBtn) { e.preventDefault(); setPaused(!userPaused); }
    else if (e.key.toLowerCase() === "m" && !onBtn) { e.preventDefault(); elSnd.click(); }
    else if (e.key === "Enter" && !onBtn) { e.preventDefault(); finish(false); }
  }
  addEventListener("keydown", onKey);

  function onVis() {
    if (finished) return;
    if (document.hidden) {
      paused = true; pauseAt = performance.now(); clearTimeout(guard);
      if (audio) audio.suspend();
      cancelAnimationFrame(raf); raf = 0;
    } else if (paused && !userPaused) {
      paused = false; t0 += performance.now() - pauseAt; lastFrame = performance.now();
      if (audio) audio.resume();
      guard = setTimeout(finish, Math.max(1500, (DUR - tNow + 2) * 1000));
      if (!raf) raf = requestAnimationFrame(frame);
    }
  }
  document.addEventListener("visibilitychange", onVis);

  var guard = setTimeout(function () { finish(false); }, (DUR + 2.5) * 1000);

  function frame(now) {
    raf = 0;
    if (finished || paused || userPaused) return;
    var dt = now - lastFrame; lastFrame = now;
    if (dt > 38 && dt < 250 && !liteMode) { if (++slowFrames >= 6) { liteMode = true; size(); } } else if (slowFrames > 0) slowFrames--;

    tNow = Math.min((now - t0) / 1000, DUR);
    if (tNow > .2 && !root.classList.contains("bars")) root.classList.add("bars");
    px += (mx - px) * .06; py += (my - py) * .06;
    root.style.setProperty("--px", px.toFixed(3));
    root.style.setProperty("--py", py.toFixed(3));
    drawCanvas(tNow);

    var si = 0; for (var q = 0; q < 5; q++) if (tNow >= SC[q]) si = q;
    if (si !== curSc) {
      curSc = si; warp = .95;
      scs.forEach(function (el, k) { el.classList.toggle("on", k === si); el.setAttribute("aria-hidden", k === si ? "false" : "true"); });
      dots.forEach(function (b, k) { b.classList.toggle("on", k === si); });
      elCh.textContent = "0" + (si + 1) + " / 05 · " + ACTS[si];
      if (si > 0) {
        elFl.classList.remove("go"); void elFl.offsetWidth; elFl.classList.add("go");
        [].forEach.call(scs[si].querySelectorAll("[data-sc]"), decodeEl);
      }
      if (si === 1 || si === 4) {
        elFlr.classList.remove("go"); void elFlr.offsetWidth; elFlr.classList.add("go");
      }
      if (si === 4) root.classList.add("end");
    }
    if (si === 2) {
      var ci = Math.min(2, Math.floor((tNow - SC[2]) / .65));
      cards.forEach(function (c, idx) { c.classList.toggle("hi", idx <= ci); });
    }

    var pct = (tNow / DUR) * 100;
    elSkF.style.width = pct.toFixed(2) + "%";
    elSkH.style.left = pct.toFixed(2) + "%";
    elSk.setAttribute("aria-valuenow", Math.round(pct));
    elTm.textContent = tNow.toFixed(1).padStart(4, "0") + " / " + DUR.toFixed(1) + " s";

    if (tNow >= DUR) { finish(false); return; }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
})();
