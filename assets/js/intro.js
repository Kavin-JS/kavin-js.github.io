/* Kavin JS · Nolan-Inspired IMAX Cinema Title Sequence (v108)
   5-Act Personal Film (~11.6s) — Interstellar Gargantua Horizon + Inception Folding Corridors
   + Tenet Dual Forward/Inverted Timecode & Mid-Film Entropy Reversal + 70mm IMAX Expansion.
   Zero WebGL clash, valid document.body mount, mobile-first DPR & 4GB RAM safe. */
(function () {
  "use strict";
  var seen = false; try { seen = sessionStorage.getItem("kjs-intro") === "1"; } catch (e) {}
  var force = /[?&]intro\b/.test(location.search), off = /[?&]nointro\b/.test(location.search);
  var rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var slowNet = navigator.connection && (navigator.connection.saveData || /^(slow-)?2g$/.test(navigator.connection.effectiveType || ""));
  if (off || rm || slowNet || (seen && !force)) { window.__intro = { active: false }; return; }
  window.__intro = { active: true };

  var DUR = 11.6;
  var SC = [0, 2.2, 4.8, 7.45, 9.65, 99];
  var ACTS = ["I · PROLOGUE", "II · THE ARCHITECT", "III · THE CONSTRUCT", "IV · INVERSION", "V · 70MM IMAX"];
  var ACC_MAP = {
    titanium: { hex: "#c4cbd6", rgb: "196,203,214", inv: "#4d7dff", invRgb: "77,125,255" },
    swiss:    { hex: "#ff563a", rgb: "255,86,58",   inv: "#f6f4ed", invRgb: "246,244,237" },
    ironman:  { hex: "#f5b82e", rgb: "245,184,46",  inv: "#ff463a", invRgb: "255,70,58" },
    cap:      { hex: "#68a4ff", rgb: "104,164,255", inv: "#f04452", invRgb: "240,68,82" },
    emerald:  { hex: "#34d88f", rgb: "52,216,143",  inv: "#66e8b8", invRgb: "102,232,184" },
    cadmium:  { hex: "#f5c400", rgb: "245,196,0",   inv: "#ff8f24", invRgb: "255,143,36" }
  };
  var accKey = "titanium";
  try {
    var qpAcc = (new URLSearchParams(location.search).get("palette") || "").toLowerCase();
    var savedP = qpAcc || localStorage.getItem("kjs-pal2") || "studio";
    if (savedP === "studio" || !ACC_MAP[savedP]) {
      accKey = localStorage.th === "dark" ? "swiss" : "titanium";
    } else {
      accKey = savedP;
    }
  } catch (e) {}
  var ACC = ACC_MAP[accKey] || ACC_MAP.titanium;
  var company = "";
  try { company = (new URLSearchParams(location.search).get("for") || "").replace(/[^a-zA-Z0-9 .&+-]/g, "").trim().slice(0, 28); } catch (e) {}

  var hostBody = document.body || document.documentElement;
  var de = document.documentElement;
  var finished = false, raf = 0, audio = null, t0 = performance.now(), tNow = 0;
  var paused = false, pauseAt = 0, userPaused = false, userPauseAt = 0;
  var curSc = -1, mx = 0, my = 0, px = 0, py = 0, seekDrag = false, swX = null, swY = null;
  var warp = 0, lastFrame = t0, slowFrames = 0;
  var liteMode = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 4);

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
    '#ki{--acc:' + ACC.hex + ';--acc-rgb:' + ACC.rgb + ';--inv:' + ACC.inv + ';--inv-rgb:' + ACC.invRgb + ';--e:cubic-bezier(.22,1,.36,1);--pad:clamp(14px,3.6vw,48px);position:fixed;inset:0;width:100%;height:100svh;height:100dvh;z-index:1000;background:#030306;color:#f4f3ee;font:400 16px/1.5 Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow:hidden;overscroll-behavior:none;transition:transform .88s cubic-bezier(.76,0,.24,1);touch-action:manipulation}',
    '#ki.out{transform:translate3d(0,-100%,0);pointer-events:none}',
    '#ki *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}',
    '#ki .m{font:500 .64rem/1.4 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase}',
    '#ki canvas.kcv{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:1}',
    '#ki .kvig{position:absolute;inset:0;z-index:2;pointer-events:none;background:radial-gradient(ellipse 68% 58% at 50% 48%,rgba(var(--acc-rgb),.07),transparent 62%),radial-gradient(ellipse at center,transparent 38%,rgba(0,0,0,.86) 100%);transition:background .6s}',
    '#ki.inv .kvig{background:radial-gradient(ellipse 68% 58% at 50% 48%,rgba(var(--inv-rgb),.11),transparent 62%),radial-gradient(ellipse at center,transparent 38%,rgba(0,0,0,.86) 100%)}',
    /* 2.39:1 Anamorphic Bars that physically OPEN WIDE on Act V (Nolan 70mm IMAX expansion!) */
    '#ki .klb{position:absolute;left:0;right:0;height:0;background:#000;z-index:8;pointer-events:none;transition:height 1.1s var(--e)}',
    '#ki .klb.t{top:0}#ki .klb.b{bottom:0}',
    '#ki.bars .klb{height:clamp(34px,7.5vh,70px)}',
    '#ki.imax .klb{height:0}',
    /* Slit-scan Horizon Flash + Anamorphic White-Hot Flare */
    '#ki .kflr{position:absolute;left:0;right:0;top:50%;height:2px;z-index:6;pointer-events:none;opacity:0;transform:scaleX(0);background:linear-gradient(90deg,transparent,var(--acc) 22%,#fff 50%,var(--acc) 78%,transparent);box-shadow:0 0 40px 9px rgba(var(--acc-rgb),.55)}',
    '#ki.inv .kflr{background:linear-gradient(90deg,transparent,var(--inv) 22%,#fff 50%,var(--inv) 78%,transparent);box-shadow:0 0 40px 9px rgba(var(--inv-rgb),.55)}',
    '#ki .kflr.go{animation:kiflr 1.15s var(--e)}@keyframes kiflr{0%{opacity:1;transform:scaleX(0)}30%{opacity:1;transform:scaleX(1)}100%{opacity:0;transform:scaleX(1.25)}}',
    '#ki .kfl{position:absolute;inset:0;z-index:9;pointer-events:none;background:#fff;opacity:0}',
    '#ki .kfl.go{animation:kifl .44s ease-out}@keyframes kifl{0%{opacity:0}15%{opacity:.34}100%{opacity:0}}',
    /* Top IMAX Dual-Chronometer HUD */
    '#ki .ktop{position:absolute;top:0;left:0;right:0;z-index:12;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top,0px)) var(--pad) 10px}',
    '#ki .kbrand{display:inline-flex;align-items:center;gap:8px;color:#f3f2ed;min-width:0}',
    '#ki .kmark{width:24px;height:24px;border-radius:6px;background:var(--acc);color:#050508;display:grid;place-items:center;font:800 .84rem/1 Inter,sans-serif;flex-shrink:0}',
    '#ki .ktime-duo{display:inline-flex;align-items:center;gap:12px;color:rgba(243,242,237,.72);font-variant-numeric:tabular-nums}',
    '#ki .ktime-duo b{color:var(--acc);font-weight:700}',
    '#ki.inv .ktime-duo b{color:var(--inv)}',
    '#ki .kent{padding:3px 9px;border-radius:99px;border:1px solid rgba(var(--acc-rgb),.45);background:rgba(var(--acc-rgb),.1);color:var(--acc);font-size:.56rem;transition:all .3s}',
    '#ki.inv .kent{border-color:rgba(var(--inv-rgb),.65);background:rgba(var(--inv-rgb),.16);color:var(--inv)}',
    '#ki .kbtns{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}',
    '#ki .kbtns button{font:600 .6rem/1 "JetBrains Mono",monospace;letter-spacing:.07em;text-transform:uppercase;min-height:34px;padding:0 11px;border-radius:99px;border:1px solid rgba(243,242,237,.22);background:rgba(8,9,13,.82);color:#f3f2ed;cursor:pointer;transition:background .18s,color .18s,border-color .18s}',
    '#ki .kbtns button:hover,#ki .kbtns button[aria-pressed="true"]{background:var(--acc);color:#050508;border-color:var(--acc)}',
    '#ki .kbtns button.skp{background:var(--acc);color:#050508;border-color:var(--acc);font-weight:700}',
    '#ki .kbtns button.skp:hover{background:#f3f2ed;border-color:#f3f2ed}',
    /* Cinema Stage & 5 Acts */
    '#ki .kstage{position:absolute;inset:0;z-index:5;display:grid;place-items:center;padding:calc(62px + env(safe-area-inset-top,0px)) var(--pad) calc(78px + env(safe-area-inset-bottom,0px));pointer-events:none}',
    '#ki .ksc{position:absolute;inset:calc(62px + env(safe-area-inset-top,0px)) var(--pad) calc(78px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;opacity:0;transform:translate3d(calc(var(--px,0)*9px),calc(14px + var(--py,0)*7px),0) scale(.97);transition:opacity .58s var(--e),transform .72s var(--e)}',
    '#ki .ksc.on{opacity:1;transform:translate3d(calc(var(--px,0)*9px),calc(var(--py,0)*7px),0) scale(1)}',
    /* Act I: Prologue (Stark Nolan Wide-Tracked IMAX Card) */
    '#ki .kpro-k{color:var(--acc);letter-spacing:.28em;margin-bottom:16px}',
    '#ki .kpro-h{margin:0;font:300 clamp(1.55rem,4.8vw,4.1rem)/1.08 Inter,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#f5f5f0}',
    '#ki .kpro-h strong{font-weight:800;color:var(--acc)}',
    '#ki .kpro-sub{margin:18px 0 0;color:rgba(243,242,237,.64);letter-spacing:.26em}',
    /* Act II: The Architect (Portrait + Origin) */
    '#ki .kb-wrap{display:flex;flex-direction:column;align-items:center;gap:14px;max-width:740px}',
    '#ki .kb-av{width:clamp(78px,13vw,118px);height:clamp(78px,13vw,118px);border-radius:50%;padding:3px;background:linear-gradient(135deg,var(--acc),rgba(243,242,237,.22));box-shadow:0 0 46px -8px rgba(var(--acc-rgb),.65);transform:scale(.82);opacity:0;transition:transform .8s var(--e),opacity .6s var(--e)}',
    '#ki .ksc.on .kb-av{transform:scale(1);opacity:1}',
    '#ki .kb-av img{width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:center 18%;display:block;border:2px solid #030306}',
    '#ki .kb-act{color:var(--acc);letter-spacing:.26em}',
    '#ki .knm{margin:0;font:800 clamp(2.9rem,11.5vw,10rem)/.84 Inter,sans-serif;letter-spacing:-.06em;white-space:nowrap;text-shadow:0 20px 56px rgba(0,0,0,.88)}',
    '#ki .knm .js{display:inline-block;background:var(--acc);color:#050508;padding:0 .1em;border-radius:.09em;margin-left:.05em}',
    '#ki .ksub{margin:0;max-width:38em;font:400 clamp(.9rem,1.45vw,1.18rem)/1.48 Inter,sans-serif;color:#d2d6df}',
    '#ki .ksub strong{color:#fff;font-weight:600}',
    '#ki .kstats{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;margin-top:2px}',
    '#ki .kstats span{padding:5px 11px;border-radius:99px;background:rgba(255,255,255,.06);border:1px solid rgba(243,242,237,.16);color:#e6e8ee;font-size:.58rem}',
    '#ki .kstats span.hi{background:rgba(var(--acc-rgb),.14);border-color:rgba(var(--acc-rgb),.5);color:var(--acc)}',
    /* Act III: The Construct (Tesseract System Plates) */
    '#ki .kgrid{display:grid;grid-template-columns:repeat(3,minmax(0,260px));gap:14px;width:100%;max-width:820px;margin-top:16px;text-align:left}',
    '#ki .kcard{padding:16px 18px;border-radius:14px;background:rgba(8,10,16,.88);border:1px solid rgba(243,242,237,.15);opacity:.2;transform:translate3d(0,16px,0);transition:opacity .44s var(--e),transform .5s var(--e),border-color .35s}',
    '#ki .kcard.hi{opacity:1;transform:translate3d(0,0,0);border-color:var(--acc)}',
    '#ki .kcard .m{color:var(--acc);display:block;margin-bottom:5px;font-size:.56rem}',
    '#ki .kcard b{display:block;font:800 1.12rem/1.15 Inter,sans-serif;letter-spacing:-.03em;color:#f5f5f0}',
    '#ki .kcard span{display:block;margin-top:5px;font-size:.79rem;line-height:1.45;color:#a5aab8}',
    '#ki .kmeta{margin-top:16px;color:rgba(243,242,237,.66);letter-spacing:.18em}',
    /* Act IV: Temporal Inversion (Tenet Entropy Reversal + AMCFOSS + Live Signature) */
    '#ki .kinv-tag{padding:5px 13px;border-radius:99px;border:1px solid rgba(var(--inv-rgb),.65);background:rgba(var(--inv-rgb),.14);color:var(--inv);letter-spacing:.24em;margin-bottom:10px}',
    '#ki .koff-h{margin:4px 0 0;font:800 clamp(2.1rem,7vw,5.8rem)/.9 Inter,sans-serif;letter-spacing:-.05em;text-transform:uppercase}',
    '#ki .koff-h em{font-style:normal;color:var(--inv)}',
    '#ki .koff-p{margin:12px 0 16px;max-width:44ch;font:400 clamp(.9rem,1.4vw,1.12rem)/1.48 Inter,sans-serif;color:#cdd1da}',
    '#ki .ksig{width:min(270px,66vw);height:auto;display:block;overflow:visible}',
    '#ki .ksp{stroke:var(--acc);stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .72s var(--e)}',
    '#ki .ksp.p2{stroke-width:2.5;transition-delay:.16s;transition-duration:.88s}',
    '#ki .ksp.p2d{stroke-width:3.8;transition-delay:.58s;transition-duration:.14s}',
    '#ki .ksp.p3{stroke-width:3;transition-delay:.62s;transition-duration:.58s}',
    '#ki .ksp.p3b{stroke-width:2.8;transition-delay:.86s;transition-duration:.46s}',
    '#ki .ksp.p4{stroke:var(--inv);stroke-width:2.4;opacity:.9;transition-delay:1.02s;transition-duration:.5s}',
    '#ki .ks3.on .ksp{stroke-dashoffset:0}',
    /* Act V: 70mm IMAX Full-Frame Title Lock */
    '#ki .kcred{color:rgba(243,242,237,.72);letter-spacing:.32em}',
    '#ki .kready{margin:12px 0 0;font:800 clamp(3rem,11.5vw,9.6rem)/.86 Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase}',
    '#ki .kready em{font-style:normal;color:var(--acc)}',
    '#ki .kem{margin-top:18px;padding:7px 16px;border-radius:99px;background:rgba(var(--acc-rgb),.14);border:1px solid rgba(var(--acc-rgb),.48);color:var(--acc);font-size:.62rem;letter-spacing:.18em}',
    /* Bottom Transport */
    '#ki .kbot{position:absolute;left:0;right:0;bottom:0;z-index:12;padding:0 var(--pad) calc(12px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:8px}',
    '#ki .ksk{height:24px;display:flex;align-items:center;cursor:pointer;touch-action:none}',
    '#ki .ksk .ktr{position:relative;width:100%;height:3px;border-radius:99px;background:rgba(243,242,237,.2)}',
    '#ki .ksk .kfl2{position:absolute;left:0;top:0;height:100%;width:0;border-radius:99px;background:var(--acc);transition:background .3s}',
    '#ki.inv .ksk .kfl2{background:var(--inv)}',
    '#ki .ksk .khd{position:absolute;top:50%;width:12px;height:12px;border-radius:50%;background:var(--acc);transform:translate(-50%,-50%);transition:background .3s}',
    '#ki.inv .ksk .khd{background:var(--inv)}',
    '#ki .kbrow{display:flex;justify-content:space-between;align-items:center;gap:10px;color:rgba(243,242,237,.68)}',
    '#ki .kdots{display:inline-flex;gap:7px;align-items:center}',
    '#ki .kdots button{width:9px;height:9px;border-radius:99px;border:1px solid rgba(243,242,237,.45);background:none;padding:0;cursor:pointer;transition:width .24s var(--e),background .18s,border-color .18s}',
    '#ki .kdots button.on{width:26px;background:var(--acc);border-color:var(--acc)}',
    '#ki.inv .kdots button.on{background:var(--inv);border-color:var(--inv)}',
    '@media(max-width:780px){#ki .ktime-duo,#ki .khint,#ki .kbtns .brf{display:none}#ki .kgrid{grid-template-columns:1fr;gap:9px;max-width:400px}#ki .kcard{padding:11px 13px}#ki .kcard b{font-size:.98rem}#ki .kcard span{font-size:.74rem}#ki .kbtns button{padding:0 10px;font-size:.56rem;min-height:32px}#ki.bars .klb{height:24px}#ki .kpro-h{letter-spacing:.12em}#ki .kready{letter-spacing:.03em}}'
  ].join("\n");

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var root = document.createElement("div");
  root.id = "ki";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-label", "Kavin JS IMAX cinema intro");
  var forLine = company ? ('IMAX CUT · PREPARED FOR ' + company.toUpperCase()) : '13.0827° N · 80.2707° E · CHENNAI, INDIA';
  root.innerHTML =
    '<canvas class="kcv"></canvas><div class="kvig"></div><div class="kflr"></div><div class="klb t"></div><div class="klb b"></div><div class="kfl"></div>' +
    '<div class="ktop">' +
      '<span class="kbrand"><span class="kmark">K</span><span class="m" id="ki-ch">01 / 05 · I · PROLOGUE</span></span>' +
      '<span class="ktime-duo m"><span id="ki-fwd">+00:00.0</span><span class="kent" id="ki-ent">ENTROPY · FORWARD ▸</span><span id="ki-rev">-00:' + DUR.toFixed(1) + '</span></span>' +
      '<span class="kbtns">' +
        '<button class="pau" type="button" aria-pressed="false" aria-label="Pause intro">Pause</button>' +
        '<button class="snd" type="button" aria-pressed="false" aria-label="Toggle Nolan cinema score">♪ Score</button>' +
        '<button class="brf" type="button">30s Brief</button>' +
        '<button class="skp" type="button">Skip ↵</button>' +
      '</span>' +
    '</div>' +
    '<div class="kstage">' +
      /* Act I: Prologue */
      '<section class="ksc ks0 on">' +
        '<span class="m kpro-k" data-sc>' + forLine + '</span>' +
        '<h1 class="kpro-h">Time Is A <strong>System.</strong></h1>' +
        '<span class="m kpro-sub">A PORTFOLIO FILM BY KAVIN J S · 70MM DIGITAL</span>' +
      '</section>' +
      /* Act II: The Architect */
      '<section class="ksc ks1" aria-hidden="true">' +
        '<div class="kb-wrap">' +
          '<div class="kb-av"><picture><source srcset="assets/img/profile-640.webp" type="image/webp"><img src="assets/img/profile-640.jpg" alt="Kavin JS" width="118" height="118" decoding="async"></picture></div>' +
          '<span class="m kb-act" data-sc>ACT II · THE ARCHITECT</span>' +
          '<h2 class="knm">Kavin<span class="js">JS</span></h2>' +
          '<p class="ksub"><strong>B.Tech CSE · Amrita Vishwa Vidyapeetham</strong> — engineering FastAPI &amp; React platforms, hybrid RAG pipelines, and cloud LLM systems on CachyOS Linux.</p>' +
          '<div class="kstats m"><span class="hi">8.02 CGPA · CLASS OF 2028</span><span>PYTHON · SQL · C++ · JAVA</span><span>CHENNAI · IST</span></div>' +
        '</div>' +
      '</section>' +
      /* Act III: The Construct */
      '<section class="ksc ks2" aria-hidden="true">' +
        '<span class="m" data-sc style="color:var(--acc)">ACT III · THE CONSTRUCT</span>' +
        '<div class="kgrid">' +
          '<div class="kcard" data-c="0"><span class="m">01 · HYBRID RETRIEVAL</span><b>RagForge &amp; AIKA</b><span>BM25 + dense RRF, cross-encoder reranking &amp; multi-tenant pgvector</span></div>' +
          '<div class="kcard" data-c="1"><span class="m">02 · FULL-STACK VISION</span><b>StyleMind AI</b><span>PostgreSQL virtual wardrobe, CV garment tagging &amp; grounded LLM stylist</span></div>' +
          '<div class="kcard" data-c="2"><span class="m">03 · RESEARCH &amp; EDGE</span><b>Caching, IoT &amp; FP</b><span>Cloud LLM semantic caching research, ESP32 BLE, Vosk ASR &amp; Haskell</span></div>' +
        '</div>' +
        '<p class="kmeta m">8 ARCHITECTED CASE STUDIES · EACH WITH A LIVE BROWSER LAB</p>' +
      '</section>' +
      /* Act IV: Temporal Inversion (Tenet Reversal + AMCFOSS + Live Signature) */
      '<section class="ksc ks3" aria-hidden="true">' +
        '<span class="m kinv-tag" data-sc>◂ TEMPORAL INVERSION · ENTROPY REVERSED ◂</span>' +
        '<h2 class="koff-h">PR Lead · <em>AMCFOSS</em></h2>' +
        '<p class="koff-p">Leading open-source outreach &amp; corporate sponsorships for 200+ active student builders at Amrita Chennai — shipping code, running events, building in public.</p>' +
        SIG_SVG +
      '</section>' +
      /* Act V: 70mm IMAX Full-Frame Title Lock */
      '<section class="ksc ks4" aria-hidden="true">' +
        '<span class="m kcred" data-sc>WRITTEN, ENGINEERED &amp; SHIPPED BY</span>' +
        '<h2 class="kready">KAVIN <em>JS</em></h2>' +
        '<span class="kem m">OPEN TO SDE &amp; AI INTERNSHIPS · ENTERING PORTFOLIO</span>' +
      '</section>' +
    '</div>' +
    '<div class="kbot">' +
      '<div class="ksk" role="slider" aria-label="Intro timeline" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><div class="ktr"><div class="kfl2"></div><div class="khd"></div></div></div>' +
      '<div class="kbrow m">' +
        '<span class="khint">Swipe or ← → acts · M for IMAX watch-tick score · Esc to enter</span>' +
        '<div class="kdots" role="group" aria-label="Intro acts">' + ACTS.map(function (t, i) { return '<button type="button" data-sc="' + i + '" aria-label="Act ' + (i + 1) + ': ' + t + '"></button>'; }).join("") + '</div>' +
        '<span id="ki-tm">00.0 / ' + DUR.toFixed(1) + ' S</span>' +
      '</div>' +
    '</div>';

  function lockScroll(on) {
    try {
      de.style.overflow = on ? "hidden" : "";
      if (document.body) document.body.style.overflow = on ? "hidden" : "";
    } catch (e) {}
  }

  hostBody.appendChild(root);
  lockScroll(true);

  var $ = function (s) { return root.querySelector(s); }, $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var cv = $("canvas.kcv"), ctx = cv && cv.getContext("2d");
  if (!ctx) { lockScroll(false); root.remove(); style.remove(); window.__intro = { active: false }; return; }

  var scs = $$(".ksc"), cards = $$(".kcard"), dots = $$(".kdots button");
  var elCh = $("#ki-ch"), elTm = $("#ki-tm"), elFwd = $("#ki-fwd"), elRev = $("#ki-rev"), elEnt = $("#ki-ent");
  var elFl = $(".kfl"), elFlr = $(".kflr"), elPau = $(".pau"), elSnd = $(".snd"), elSk = $(".ksk"), elSkF = $(".kfl2"), elSkH = $(".khd");

  /* ---------- Subtle Cipher Decode ---------- */
  var CH = "01/:-_+=*";
  function decodeEl(el) {
    if (!el || el.children.length) return;
    var o = el.dataset.o || (el.dataset.o = el.textContent), n = o.length, st = performance.now();
    clearInterval(el._di);
    el._di = setInterval(function () {
      var p = (performance.now() - st) / 420;
      if (p >= 1) { el.textContent = o; clearInterval(el._di); return; }
      var r = ""; for (var i = 0; i < n; i++) r += (i < p * n || o[i] === " ") ? o[i] : CH[Math.random() * CH.length | 0];
      el.textContent = r;
    }, 32);
  }

  /* ---------- Nolan Gargantua + Folding Tesseract + Entropy Reversal Engine ---------- */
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

  /* Orbiting accretion particles around Gargantua + deep space stars */
  var ORB_N = (innerWidth < 768 || liteMode) ? 68 : 130, ORBS = [];
  for (var i = 0; i < ORB_N; i++) {
    ORBS.push({
      ang: Math.random() * Math.PI * 2,
      rad: 1.08 + Math.pow(Math.random(), 1.55) * 1.65,
      spd: 0.45 + Math.random() * 0.95,
      yOff: (Math.random() - 0.5) * 0.14,
      hot: i % 3 === 0,
      sz: 1 + Math.random() * 1.8
    });
  }
  var STAR_N = (innerWidth < 768 || liteMode) ? 36 : 70, STARS = [];
  for (var s = 0; s < STAR_N; s++) {
    STARS.push({ x: (Math.random() - 0.5) * 2.8, y: (Math.random() - 0.5) * 2.0, z: Math.random() * 2.6 + 0.3, acc: s % 4 === 0 });
  }
  var BURST_N = (innerWidth < 768 || liteMode) ? 40 : 72, BURST = [];
  for (var b = 0; b < BURST_N; b++) {
    var ba = Math.random() * Math.PI * 2, spd = 0.8 + Math.random() * 2.6;
    BURST.push([Math.cos(ba) * spd, Math.sin(ba) * spd, b % 3 === 0]);
  }

  function drawCanvas(t) {
    ctx.clearRect(0, 0, W, H);
    warp *= 0.91;

    /* Entropy direction: +1 forward, smoothly reverses to -1.25 during Act IV (7.45s -> 9.65s)! */
    var inverted = t >= 7.45 && t < 9.65;
    var dir = inverted ? -1.25 : 1.0;
    var rgb = inverted ? ACC.invRgb : ACC.rgb;
    var cx = W * 0.5 + px * 18;
    var cy = H * 0.5 + py * 12;
    var minD = Math.min(W, H);

    /* 1. Inception Symmetrical Folding Tesseract Grids (ceiling + floor converging to horizon) */
    var fold = t < 2.2 ? (t / 2.2) * 0.55 : (t < 7.45 ? 0.55 + Math.min(1, (t - 2.2) / 5.25) * 0.45 : (inverted ? 0.9 : 1.0));
    var flow = (((t * dir * 0.85) % 1) + 1) % 1;
    var horTop = H * (0.28 + fold * 0.14) + py * 8;
    var horBot = H * (0.72 - fold * 0.14) + py * 8;
    ctx.strokeStyle = "rgba(" + rgb + "," + (inverted ? ".14" : ".09") + ")";
    ctx.lineWidth = 1;
    ctx.beginPath();
    var cols = mobile ? 5 : 7;
    for (var gx = -cols; gx <= cols; gx++) {
      /* Lower Inception floor */
      ctx.moveTo(cx + gx * W * 0.028, horBot);
      ctx.lineTo(cx + gx * W * 0.21, H + 12);
      /* Upper mirrored Inception ceiling (Acts III-V) */
      if (t >= 3.8) {
        ctx.moveTo(cx + gx * W * 0.028, horTop);
        ctx.lineTo(cx + gx * W * 0.21, -12);
      }
    }
    var rows = mobile ? 5 : 7;
    for (var gz = 0; gz < rows; gz++) {
      var k = Math.pow((gz + flow) / rows, 2.15);
      var gyB = horBot + k * (H - horBot + 12);
      ctx.moveTo(0, gyB); ctx.lineTo(W, gyB);
      if (t >= 3.8) {
        var gyT = horTop - k * (horTop + 12);
        ctx.moveTo(0, gyT); ctx.lineTo(W, gyT);
      }
    }
    ctx.stroke();

    /* 2. Deep-Space Time-Dilation Starfield (physically reverses outward/inward during Inversion!) */
    var starSpd = (0.22 + warp * 1.9) * dir;
    for (var i = 0; i < STARS.length; i++) {
      var st = STARS[i];
      st.z -= starSpd * 0.016;
      if (st.z <= 0.16) { st.z = 2.8; st.x = (Math.random() - 0.5) * 2.8; st.y = (Math.random() - 0.5) * 2.0; }
      else if (st.z > 2.85) { st.z = 0.22; st.x = (Math.random() - 0.5) * 2.8; st.y = (Math.random() - 0.5) * 2.0; }
      var sx1 = cx + (st.x / st.z) * W * 0.44;
      var sy1 = cy + (st.y / st.z) * H * 0.44;
      var zPrev = Math.max(0.12, st.z + (0.045 + warp * 0.2) * dir);
      var sx0 = cx + (st.x / zPrev) * W * 0.44;
      var sy0 = cy + (st.y / zPrev) * H * 0.44;
      if (sx1 < -20 || sx1 > W + 20 || sy1 < -20 || sy1 > H + 20) continue;
      var al = Math.min(0.75, 0.85 / st.z);
      ctx.strokeStyle = st.acc ? "rgba(" + rgb + "," + al.toFixed(2) + ")" : "rgba(243,242,237," + (al * 0.48).toFixed(2) + ")";
      ctx.lineWidth = Math.max(1, 1.9 / st.z);
      ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.lineTo(sx1, sy1); ctx.stroke();
    }

    /* 3. Interstellar Gargantua Gravitational Event Horizon + Bent Accretion Disk */
    var bhScale = t < 2.2 ? (0.35 + (t / 2.2) * 0.65) : (t > 9.65 ? 1.0 + (t - 9.65) * 0.32 : 1.0);
    var bhR = minD * (mobile ? 0.17 : 0.19) * bhScale;
    var tilt = -0.14 + px * 0.08;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    /* Back lensed upper & lower gravitational halo arcs (bent light over the black hole!) */
    var grd = ctx.createRadialGradient(0, 0, bhR * 0.82, 0, 0, bhR * 2.25);
    grd.addColorStop(0, "rgba(0,0,0,0)");
    grd.addColorStop(0.16, "rgba(255,255,255,.32)");
    grd.addColorStop(0.32, "rgba(" + rgb + ",.26)");
    grd.addColorStop(0.65, "rgba(" + rgb + ",.06)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(0, 0, bhR * 2.25, 0, Math.PI * 2); ctx.fill();

    /* Bent upper Einstein ring arc */
    ctx.strokeStyle = "rgba(" + rgb + ",.55)";
    ctx.lineWidth = Math.max(1.8, bhR * 0.055);
    ctx.beginPath();
    ctx.arc(0, 0, bhR * 1.08, Math.PI * 1.04, Math.PI * 1.96);
    ctx.stroke();

    /* Subtle lower bent Einstein ring arc */
    ctx.strokeStyle = "rgba(255,255,255,.28)";
    ctx.lineWidth = Math.max(1.2, bhR * 0.032);
    ctx.beginPath();
    ctx.arc(0, 0, bhR * 1.06, Math.PI * 0.08, Math.PI * 0.92);
    ctx.stroke();

    /* Back half of equatorial accretion disk particles */
    for (var j = 0; j < ORBS.length; j++) {
      var o = ORBS[j];
      var a = o.ang + t * o.spd * dir;
      var sa = Math.sin(a);
      if (sa >= 0) continue;
      var ox = Math.cos(a) * bhR * o.rad * 1.65;
      var oy = sa * bhR * o.rad * 0.24 + o.yOff * bhR;
      ctx.fillStyle = o.hot ? "rgba(" + rgb + ",.55)" : "rgba(255,255,255,.38)";
      ctx.fillRect(ox, oy, o.sz * 2.2, o.sz * 0.9);
    }

    /* Pitch-black singularity event horizon core */
    ctx.fillStyle = "#020205";
    ctx.beginPath(); ctx.arc(0, 0, bhR * 0.98, 0, Math.PI * 2); ctx.fill();

    /* Razor-thin white-hot photon sphere edge */
    ctx.strokeStyle = "rgba(255,255,255,.82)";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, bhR * 0.99, 0, Math.PI * 2); ctx.stroke();

    /* Front equatorial plasma streak sweeping in front of the singularity */
    ctx.strokeStyle = "rgba(255,255,255,.85)";
    ctx.lineWidth = Math.max(2.2, bhR * 0.048);
    ctx.beginPath();
    ctx.ellipse(0, 0, bhR * 2.35, bhR * 0.28, 0, 0.06, Math.PI - 0.06);
    ctx.stroke();
    ctx.strokeStyle = "rgba(" + rgb + ",.72)";
    ctx.lineWidth = Math.max(3.6, bhR * 0.09);
    ctx.beginPath();
    ctx.ellipse(0, 0, bhR * 2.15, bhR * 0.26, 0, 0.12, Math.PI - 0.12);
    ctx.stroke();

    /* Front half of orbiting relativistic particles */
    for (var j2 = 0; j2 < ORBS.length; j2++) {
      var o2 = ORBS[j2];
      var a2 = o2.ang + t * o2.spd * dir;
      var sa2 = Math.sin(a2);
      if (sa2 < 0) continue;
      var ox2 = Math.cos(a2) * bhR * o2.rad * 1.75;
      var oy2 = sa2 * bhR * o2.rad * 0.27 + o2.yOff * bhR;
      ctx.fillStyle = o2.hot ? "rgba(" + rgb + ",.9)" : "rgba(255,255,255,.78)";
      ctx.fillRect(ox2, oy2, o2.sz * 2.8, o2.sz);
    }

    /* 4. Precision Chronometer Watch-Dial Ticks pulsing every 0.5s (Dunkirk/Interstellar) */
    var tickR = minD * (mobile ? 0.36 : 0.37);
    var activeTick = Math.floor(t * 2) % 48;
    for (var tk = 0; tk < 48; tk++) {
      var ta = (tk / 48) * Math.PI * 2 - Math.PI * 0.5;
      var isLit = tk === activeTick;
      var major = tk % 4 === 0;
      var len = major ? 9 : 4;
      ctx.strokeStyle = isLit ? ("rgba(" + rgb + ",.95)") : (major ? "rgba(243,242,237,.22)" : "rgba(243,242,237,.09)");
      ctx.lineWidth = isLit ? 2.2 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ta) * tickR, Math.sin(ta) * tickR);
      ctx.lineTo(Math.cos(ta) * (tickR + len), Math.sin(ta) * (tickR + len));
      ctx.stroke();
    }
    ctx.restore();

    /* 5. Act V: 70mm IMAX Expansion Shockwave + Burst */
    if (t > 9.65) {
      var ht = t - 9.65;
      for (var ri = 0; ri < 2; ri++) {
        var rl = ht - ri * 0.16;
        if (rl > 0 && rl < 1.8) {
          ctx.strokeStyle = ri === 0 ? "rgba(" + rgb + "," + ((1 - rl / 1.8) * 0.78).toFixed(2) + ")" : "rgba(255,255,255," + ((1 - rl / 1.8) * 0.55).toFixed(2) + ")";
          ctx.lineWidth = 2.2 - ri * 0.6;
          ctx.beginPath(); ctx.arc(cx, cy, 34 + rl * Math.max(W, H) * 0.56, 0, Math.PI * 2); ctx.stroke();
        }
      }
      if (ht < 1.85) {
        var alB = Math.max(0, 1 - ht / 1.85);
        for (var bi = 0; bi < BURST.length; bi++) {
          var bp = BURST[bi];
          ctx.fillStyle = bp[2] ? "rgba(" + rgb + "," + alB.toFixed(2) + ")" : "rgba(255,255,255," + (alB * 0.65).toFixed(2) + ")";
          ctx.beginPath(); ctx.arc(cx + bp[0] * ht * 135, cy + bp[1] * ht * 135, bp[2] ? 2.4 : 1.5, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }

  /* ---------- Nolan Cinema Web Audio Score: Watch-Tick + BRAAAM + Pipe Organ ---------- */
  function makeAudio(nowS) {
    var AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
    if (ac.state === "suspended") { try { ac.resume(); } catch (e) {} }
    var comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 16; comp.ratio.value = 5;
    var master = ac.createGain();
    master.gain.setValueAtTime(0.0001, ac.currentTime);
    master.gain.exponentialRampToValueAtTime(0.66, ac.currentTime + 0.45);
    comp.connect(master); master.connect(ac.destination);

    /* Crisp Dunkirk/Interstellar mechanical pocket-watch ticks every 0.5s */
    for (var tk = 0; tk < DUR; tk += 0.5) {
      var dt = tk - nowS;
      if (dt < -0.02) continue;
      var T = ac.currentTime + Math.max(0, dt);
      var o = ac.createOscillator(), g = ac.createGain();
      var odd = (Math.round(tk * 2) % 2) === 1;
      o.type = "triangle";
      o.frequency.setValueAtTime(odd ? 1480 : 1840, T);
      o.frequency.exponentialRampToValueAtTime(odd ? 420 : 540, T + 0.028);
      g.gain.setValueAtTime(0.0001, T);
      g.gain.linearRampToValueAtTime(odd ? 0.09 : 0.14, T + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, T + 0.036);
      o.connect(g); g.connect(comp); o.start(T); o.stop(T + 0.045);
    }

    /* Deep Inception/Tenet BRAAAM brass swells at Act II, IV (Inversion), and V */
    function braaam(at, freq, len) {
      var ds = at - nowS; if (ds < -0.15) return;
      var ts = ac.currentTime + Math.max(0, ds);
      [freq, freq * 1.5, freq * 2.005].forEach(function (f, idx) {
        var o = ac.createOscillator(), fl = ac.createBiquadFilter(), g = ac.createGain();
        o.type = "sawtooth"; o.frequency.value = f;
        fl.type = "lowpass"; fl.frequency.setValueAtTime(160, ts);
        fl.frequency.exponentialRampToValueAtTime(760, ts + 0.35);
        fl.frequency.exponentialRampToValueAtTime(210, ts + len);
        g.gain.setValueAtTime(0.0001, ts);
        g.gain.exponentialRampToValueAtTime(idx === 0 ? 0.18 : 0.09, ts + 0.18);
        g.gain.exponentialRampToValueAtTime(0.0001, ts + len);
        o.connect(fl); fl.connect(g); g.connect(comp); o.start(ts); o.stop(ts + len + 0.06);
      });
    }
    braaam(2.18, 55.0, 1.85);
    braaam(7.42, 49.0, 2.05);
    braaam(9.62, 73.42, 2.2);

    /* Interstellar pipe-organ harmonic bloom (D minor -> Dmaj9 resolution) */
    function organ(a, b, freqs) {
      var ds = a - nowS, de2 = b - nowS; if (de2 <= 0.05) return;
      var ts = ac.currentTime + Math.max(0, ds), te = ac.currentTime + Math.max(0.25, de2);
      freqs.forEach(function (f) {
        var o = ac.createOscillator(), fl = ac.createBiquadFilter(), g = ac.createGain();
        o.type = "triangle"; o.frequency.value = f;
        fl.type = "lowpass"; fl.frequency.value = 1100;
        g.gain.setValueAtTime(0.0001, ts); g.gain.exponentialRampToValueAtTime(0.052, ts + 0.45);
        g.gain.setValueAtTime(0.052, Math.max(ts + 0.45, te - 0.45)); g.gain.exponentialRampToValueAtTime(0.0001, te + 0.35);
        o.connect(fl); fl.connect(g); g.connect(comp); o.start(ts); o.stop(te + 0.4);
      });
    }
    organ(0.0, 2.4, [146.83, 220.00, 293.66, 440.00]);
    organ(2.2, 5.0, [146.83, 220.00, 329.63, 440.00, 587.33]);
    organ(4.8, 7.6, [130.81, 196.00, 293.66, 392.00, 523.25]);
    organ(7.45, 9.8, [123.47, 185.00, 293.66, 369.99, 554.37]);
    organ(9.65, 11.9, [146.83, 220.00, 293.66, 369.99, 440.00, 554.37, 659.25]);

    return {
      stop: function () { try { if (ac.state === "suspended") ac.resume(); master.gain.cancelScheduledValues(ac.currentTime); master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), ac.currentTime); master.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.35); setTimeout(function () { try { ac.close(); } catch (e) {} }, 420); } catch (e) {} },
      suspend: function () { try { ac.suspend(); } catch (e) {} },
      resume: function () { try { ac.resume(); } catch (e) {} }
    };
  }

  /* ---------- Controls & Guaranteed Safe Reveal ---------- */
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
    sec = Math.max(0.02, Math.min(DUR - 0.25, sec));
    t0 = performance.now() - sec * 1000; tNow = sec; curSc = -1; warp = 0.85;
    if (sec < 9.65) root.classList.remove("imax");
    if (sec < 7.45 || sec >= 9.65) root.classList.remove("inv");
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
    lockScroll(false);
    elFl.classList.add("go");
    document.dispatchEvent(new Event("intro:reveal"));
    requestAnimationFrame(function () { root.classList.add("out"); });
    if (openBrief) setTimeout(function () { if (window.__openTldr) window.__openTldr(); }, 460);
    setTimeout(function () {
      cancelAnimationFrame(raf); raf = 0;
      root.remove(); style.remove();
      window.__intro.active = false;
      document.dispatchEvent(new Event("intro:done"));
    }, 900);
  }

  $(".skp").onclick = function () { finish(false); };
  $(".brf").onclick = function () { finish(true); };
  elPau.onclick = function () { setPaused(!userPaused); };
  elSnd.onclick = function () {
    if (audio) { audio.stop(); audio = null; elSnd.textContent = "♪ Score"; elSnd.setAttribute("aria-pressed", "false"); }
    else { try { audio = makeAudio(tNow); elSnd.textContent = "♪ Score On"; elSnd.setAttribute("aria-pressed", "true"); } catch (e) {} }
  };
  dots.forEach(function (b) { b.addEventListener("click", function () { seekTo(SC[+b.dataset.sc] + 0.04); }); });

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
    seekTo(dx < 0 ? SC[Math.min(4, Math.max(0, curSc) + 1)] + 0.04 : SC[Math.max(0, curSc - 1)] + 0.04);
  }, { passive: true });

  function onKey(e) {
    if (finished || e.repeat) return;
    var onBtn = document.activeElement && document.activeElement.tagName === "BUTTON";
    if (e.key === "Escape") finish(false);
    else if (e.key === "ArrowRight") { e.preventDefault(); seekTo(SC[Math.min(4, Math.max(0, curSc) + 1)] + 0.04); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); seekTo(SC[Math.max(0, curSc - 1)] + 0.04); }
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
    try {
      var dt = now - lastFrame; lastFrame = now;
      if (dt > 38 && dt < 250 && !liteMode) { if (++slowFrames >= 6) { liteMode = true; size(); } } else if (slowFrames > 0) slowFrames--;

      tNow = Math.min((now - t0) / 1000, DUR);
      if (tNow > 0.18 && !root.classList.contains("bars")) root.classList.add("bars");
      px += (mx - px) * 0.06; py += (my - py) * 0.06;
      root.style.setProperty("--px", px.toFixed(3));
      root.style.setProperty("--py", py.toFixed(3));
      drawCanvas(tNow);

      var si = 0; for (var q = 0; q < 5; q++) if (tNow >= SC[q]) si = q;
      if (si !== curSc) {
        curSc = si; warp = 0.95;
        scs.forEach(function (el, k) { el.classList.toggle("on", k === si); el.setAttribute("aria-hidden", k === si ? "false" : "true"); });
        dots.forEach(function (b, k) { b.classList.toggle("on", k === si); });
        elCh.textContent = "0" + (si + 1) + " / 05 · " + ACTS[si];
        var isInv = si === 3;
        root.classList.toggle("inv", isInv);
        root.classList.toggle("imax", si === 4);
        if (elEnt) elEnt.textContent = isInv ? "ENTROPY · INVERTED ◂" : (si === 4 ? "70MM IMAX · LOCKED" : "ENTROPY · FORWARD ▸");
        if (si > 0) {
          elFl.classList.remove("go"); void elFl.offsetWidth; elFl.classList.add("go");
          [].forEach.call(scs[si].querySelectorAll("[data-sc]"), decodeEl);
        }
        if (si === 1 || si === 3 || si === 4) {
          elFlr.classList.remove("go"); void elFlr.offsetWidth; elFlr.classList.add("go");
        }
      }
      if (si === 2) {
        var ci = Math.min(2, Math.floor((tNow - SC[2]) / 0.65));
        cards.forEach(function (c, idx) { c.classList.toggle("hi", idx <= ci); });
      }

      var pct = (tNow / DUR) * 100;
      elSkF.style.width = pct.toFixed(2) + "%";
      elSkH.style.left = pct.toFixed(2) + "%";
      elSk.setAttribute("aria-valuenow", Math.round(pct));
      elTm.textContent = tNow.toFixed(1).padStart(4, "0") + " / " + DUR.toFixed(1) + " S";
      if (elFwd) elFwd.textContent = "+00:" + tNow.toFixed(1).padStart(4, "0");
      if (elRev) elRev.textContent = "-00:" + Math.max(0, DUR - tNow).toFixed(1).padStart(4, "0");

      if (tNow >= DUR) { finish(false); return; }
      raf = requestAnimationFrame(frame);
    } catch (err) {
      finish(false);
    }
  }
  raf = requestAnimationFrame(frame);
})();
