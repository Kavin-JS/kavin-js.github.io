/* Kavin JS · Intro title sequence
   Same language as the site: ink sheet with grid paper, lime accent, Inter + JetBrains Mono,
   chrome knot, "(0N)" section marks. Plays once per session, then the curtain lifts onto the hero.
   Skipped for: reduced motion, no WebGL, already seen this session, or ?nointro.  Replay with ?intro.
   Contract with v2.js: window.__intro.active, and the "intro:reveal" / "intro:done" events.
   Real length is about 14 seconds: story time (DUR) is scaled by SPEED. Pauses when the tab is hidden.
   Film layer: slight grain + vignette, letterbox bars that open on boot, a lime flash on the final
   hit, and a slow push-in on the name. All pure CSS/canvas, removed with the intro.
   Scene control: dots + arrow keys jump between scenes (story time is kept, sections retoggle).
   Pointer parallax moves the text layers and the camera at different depths.
   Transport: pause/play button + Space, a clickable seek bar, swipe on phones, a replay button
   on the last scene, and a short camera shake on the final hit.
   Missing pieces: progress %, chapter label chip, copy-email on the last scene, and controller
   fade (controls fade while the film plays, return on pointer move).
   Finale: the name scales out big, the exit starts right after the final hit, and a short
   fade is added over the reveal. */
(function () {
  "use strict";
  var SRC = document.currentScript && document.currentScript.src;
  var seen = false; try { seen = sessionStorage.getItem("kjs-intro") === "1"; } catch (e) {}
  var force = /[?&]intro\b/.test(location.search), off = /[?&]nointro\b/.test(location.search);
  var rm = matchMedia("(prefers-reduced-motion: reduce)").matches, gl = false;
  try { var pc = document.createElement("canvas"); gl = !!(pc.getContext("webgl2") || pc.getContext("webgl")); } catch (e) {}
  var slowNet = navigator.connection && (navigator.connection.saveData || /^(slow-)?2g$/.test(navigator.connection.effectiveType || ""));
  if (off || rm || !gl || !SRC || slowNet || (seen && !force)) { window.__intro = { active: false }; return; }
  window.__intro = { active: true };

  /* ---------- data (from the site) ---------- */
  var DUR = 23.4; /* story time */
  var SPEED = 0.92; /* real seconds = story seconds * SPEED */
  var P = [{"n": "RagForge", "t": "Python · Hybrid retrieval", "s": "Featured", "d": "A production-grade RAG pipeline combining hybrid retrieval with cross-encoder reranking for improved answer relevance.", "k": ["Python", "Hybrid Retrieval", "Cross-Encoder Reranking", "Adaptive Routing"]}, {"n": "AIKA", "t": "Next.js · FastAPI · pgvector", "s": "In development", "d": "A production-oriented, multi-tenant RAG knowledge platform built with real security and architectural hygiene. Complete through Identity and Tenancy (v0.2), validated in Docker at every milestone.", "k": ["Next.js", "FastAPI", "PostgreSQL / pgvector", "Redis", "Docker"]}, {"n": "StyleMind AI", "t": "FastAPI · React · Vision · LLM", "s": "In development", "d": "The next build of ShonoWear: a styling platform with a PostgreSQL-backed virtual wardrobe, pretrained computer vision models and an LLM chat interface for outfit recommendations. Code is being finalized before it is published.", "k": ["FastAPI", "React", "PostgreSQL", "Computer Vision", "LLM"]}, {"n": "Voice Wake-Word", "t": "Python · Vosk · Real-time audio", "s": "Shipped", "d": "Offline, real-time wake-word detection with a live dashboard for confidence tracking, detection statistics and a virtual LED indicator.", "k": ["Python", "Vosk", "SoundDevice"]}, {"n": "Real-Time Recommender", "t": "Python · Deep learning", "s": "Shipped", "d": "Course project: a deep learning-based real-time recommender with heuristic ranking and an inference pipeline for personalized results.", "k": ["Python", "Recommendation Systems"]}, {"n": "TransportSense", "t": "Haskell · Functional", "s": "Shipped", "d": "AI-powered transport emission analytics: a purely functional architecture with type-safe data pipelines.", "k": ["Haskell", "Functional Programming", "Data Analytics"]}, {"n": "BLE Classroom Presence", "t": "ESP32 · BLE · Embedded", "s": "Capstone", "d": "Multi-node classroom presence verification using ESP32 nodes, RSSI observations, Wi-Fi communication and rule-based checks.", "k": ["ESP32", "BLE", "Embedded Systems"]}, {"n": "DSA Practice", "t": "Python · C · LeetCode", "s": "Ongoing", "d": "Arrays, strings, sorting, searching and dynamic programming in Python, with pointer-based data structures in C. 105 LeetCode problems solved.", "k": ["Python", "C", "DSA"]}];
  var SK = [
    ["Python", 0, 3], ["Java", 0, 2], ["C++", 0, 2], ["C", 0, 2], ["Haskell", 0, 1], ["SQL", 0, 3], ["VHDL", 0, 1],
    ["React", 1, 3], ["FastAPI", 1, 3], ["REST APIs", 1, 2], ["JavaScript", 1, 3], ["HTML / CSS", 1, 3], ["Bootstrap", 1, 2],
    ["RAG", 2, 3], ["LLM", 2, 2], ["Vision", 2, 1], ["Recommenders", 2, 1], ["OpenAI API", 2, 2], ["Git · Linux", 2, 3],
    ["PostgreSQL", 3, 3], ["MySQL", 3, 1], ["DSA · OOP", 3, 2], ["OS · DBMS", 3, 2], ["Networks", 3, 1], ["System Design", 3, 1]
  ];
  var TITLES = ["Boot", "Title", "Stack", "Index", "Numbers", "Contact"];
  var SC = [0, 3.2, 7.2, 11.4, 17.4, 20.6, 999];

  var finished = false, raf = 0, renderer = null, audio = null, t0 = 0, started = false;
  var frameFn = null, sizeFn = null, sceneRef = null;
  var paused = false, pauseAt = 0;
  var curSc = 0, mTX = 0, mTY = 0, mPX = 0, mPY = 0, frameN = 0, seekAgain = false;
  var userPaused = false, userPauseAt = 0, swX = null, swY = null, seekDrag = false;
  var idleT = null, lastSi = -1;
  var de = document.documentElement, LIME = 0xd4ff3a;

  /* ---------- styles ---------- */
  var css = [
    '#ki{--pad:clamp(20px,3.4vw,52px);--e:cubic-bezier(.2,.8,.2,1);--pap:#e9e9e4;--lime:#d4ff3a;position:fixed;inset:0;z-index:1000;background-color:#0b0b0b;color:var(--pap);font:400 17px/1.5 Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow:hidden;transition:transform 1s cubic-bezier(.76,0,.24,1);background-image:linear-gradient(rgba(233,233,228,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(233,233,228,.09) 1px,transparent 1px),linear-gradient(rgba(233,233,228,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(233,233,228,.05) 1px,transparent 1px);background-size:120px 120px,120px 120px,24px 24px,24px 24px}',
    '#ki.out{transform:translateY(-100%)}#ki.out .fr,#ki.out .top,#ki.out .bot,#ki.out .pb{opacity:0;transition:opacity .5s}'
    ,'#ki.out .s1 .nm{transition:transform .35s cubic-bezier(.76,0,.24,1)}'
    ,'#ki.out .s1 .nm{transform:translateY(-58%) scale(1.12)}'
    ,'#ki .fin{position:absolute;inset:0;background:#0b0b0b;opacity:0;pointer-events:none;z-index:12;transition:opacity .5s}'
    ,'#ki.fin .fin{opacity:1}'
    ,'.fx{position:absolute;inset:0;z-index:5;pointer-events:none;opacity:.5;mix-blend-mode:overlay}'
    ,'.vig{position:absolute;inset:0;z-index:5;pointer-events:none;background:radial-gradient(ellipse at center,transparent 52%,rgba(0,0,0,.55) 100%)}'
    ,'.lb{position:absolute;left:0;right:0;height:0;background:#000;z-index:8;pointer-events:none;transition:height 1.4s cubic-bezier(.76,0,.24,1)}'
    ,'.lb.t{top:0}.lb.b{bottom:0}#ki.bars .lb{height:7vh}'
    ,'.fl{position:absolute;inset:0;z-index:9;background:#d4ff3a;opacity:0;pointer-events:none}'
    ,'.fl.go{animation:kif .55s ease-out}'
    ,'@keyframes kif{0%{opacity:0}12%{opacity:.85}100%{opacity:0}}'
    ,'.sw{position:absolute;top:-20%;bottom:-20%;width:34vw;left:0;z-index:6;pointer-events:none;transform:translateX(-140%) rotate(8deg);background:linear-gradient(90deg,transparent,rgba(212,255,58,.14),transparent)}'
    ,'.sw.go{animation:kisw .9s cubic-bezier(.76,0,.24,1)}'
    ,'@keyframes kisw{to{transform:translateX(340%) rotate(8deg)}}'
    ,'#ki canvas.bl{filter:blur(18px) brightness(1.25) saturate(1.15);mix-blend-mode:screen;opacity:.55;pointer-events:none}'
    ,'#ki.gl .sc.on{animation:kig .42s steps(2,end);text-shadow:4px 0 rgba(255,45,111,.85),-4px 0 rgba(45,240,255,.85)}'
    ,'@keyframes kig{0%{clip-path:inset(0 0 60% 0);transform:translateX(-16px)}20%{clip-path:inset(40% 0 20% 0);transform:translateX(14px)}40%{clip-path:inset(10% 0 70% 0);transform:translateX(-9px)}60%{clip-path:inset(70% 0 5% 0);transform:translateX(11px)}80%{clip-path:inset(0);transform:translateX(-3px)}100%{clip-path:inset(0);transform:none}}'
    ,'#ki .flr{position:absolute;left:0;right:0;top:44%;height:3px;z-index:5;pointer-events:none;opacity:0;transform:scaleX(0);background:linear-gradient(90deg,transparent,#d4ff3a 28%,#fff 50%,#d4ff3a 72%,transparent);box-shadow:0 0 44px 10px rgba(212,255,58,.5)}'
    ,'#ki .flr.go{animation:kiflr 1.5s cubic-bezier(.2,.8,.2,1)}@keyframes kiflr{0%{opacity:1;transform:scaleX(0)}35%{opacity:1;transform:scaleX(1)}100%{opacity:0;transform:scaleX(1.25)}}'
    ,'#ki .s1.on .nm{animation:kiw 3.2s steps(1,end) 2.2s infinite}'
    ,'@keyframes kiw{0%,90%,100%{text-shadow:none}92%{text-shadow:8px 0 rgba(255,45,111,.9),-8px 0 rgba(45,240,255,.9)}95%{text-shadow:-6px 0 rgba(255,45,111,.9),6px 0 rgba(45,240,255,.9)}97%{text-shadow:none}}'
    ,'.dots{position:absolute;left:50%;bottom:52px;transform:translateX(-50%);z-index:10;display:flex;gap:10px}'
    ,'.dots button{width:11px;height:11px;border-radius:99px;border:1px solid rgba(233,233,228,.55);background:none;padding:0;cursor:pointer;transition:background .3s,transform .3s,border-color .3s}'
    ,'.dots button:hover{border-color:var(--lime)}'
    ,'.dots button.on{background:var(--lime);border-color:var(--lime);transform:scale(1.35)}'
    ,'.dots button:focus-visible{outline:2px solid var(--lime);outline-offset:3px}'
    ,'#ki.end .lb{height:10vh}'
    ,'#ki .sk{position:absolute;left:calc(var(--pad) + 6px);right:calc(var(--pad) + 6px);bottom:64px;height:22px;z-index:10;display:flex;align-items:center;cursor:pointer;touch-action:none}'
    ,'#ki .sk .tr{position:relative;height:3px;width:100%;background:rgba(233,233,228,.22);border-radius:99px}'
    ,'#ki .sk .fl2{position:absolute;left:0;top:0;height:100%;width:0;background:var(--lime);border-radius:99px}'
    ,'#ki .sk .hd{position:absolute;top:50%;width:13px;height:13px;border-radius:99px;background:var(--lime);transform:translate(-50%,-50%)}'
    ,'#ki .sk:focus-visible{outline:2px solid var(--lime);outline-offset:2px}'
    ,'#ki .rp{position:absolute;left:50%;bottom:11vh;transform:translateX(-50%);z-index:10;font:inherit;letter-spacing:inherit;text-transform:inherit;background:none;border:1px solid rgba(233,233,228,.5);color:var(--pap);padding:9px 18px;border-radius:99px;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .5s,background .25s,color .25s}'
    ,'#ki .sc{--d:1}'
    ,'#ki .s0{--d:.35}#ki .s1{--d:.55}#ki .s2{--d:.8}#ki .s3{--d:.45}#ki .s4{--d:.65}#ki .s5{--d:1}'
    ,'#ki .sc{transform:translate3d(calc(var(--px,0)*var(--d)*14px),calc(var(--py,0)*var(--d)*10px),0)}',
    '#ki *{box-sizing:border-box}',
    '#ki .m{font:400 .72rem/1.4 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}',
    '#ki canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
    '#ki .fr{position:absolute;inset:14px;border:1px solid rgba(233,233,228,.38);pointer-events:none;z-index:3}',
    '#ki .fr i{position:absolute;width:12px;height:12px;border:0 solid rgba(233,233,228,.7)}',
    '#ki .fr i:nth-child(1){left:-9px;top:-9px;border-width:1px 0 0 1px}#ki .fr i:nth-child(2){right:-9px;top:-9px;border-width:1px 1px 0 0}',
    '#ki .fr i:nth-child(3){left:-9px;bottom:-9px;border-width:0 0 1px 1px}#ki .fr i:nth-child(4){right:-9px;bottom:-9px;border-width:0 1px 1px 0}',
    '#ki .top,#ki .bot{position:absolute;left:0;right:0;z-index:10;display:flex;justify-content:space-between;align-items:center;padding:0 calc(var(--pad) + 6px);gap:16px;color:rgba(233,233,228,.8)}',
    '#ki .top{top:30px}#ki .bot{bottom:30px}',
    '#ki .top button{font:inherit;letter-spacing:inherit;text-transform:inherit;background:none;border:1px solid rgba(233,233,228,.5);color:var(--pap);padding:7px 12px;border-radius:99px;cursor:pointer;margin-left:8px;transition:background .25s,color .25s}',
    '#ki .top button:hover{background:var(--lime);color:#0b0b0b;border-color:var(--lime)}',
    '#ki .top button:focus-visible{outline:2px solid var(--lime);outline-offset:2px}',
    '#ki .top button[aria-pressed="true"]{background:var(--lime);color:#0b0b0b;border-color:var(--lime)}',
    '#ki .rp.on{opacity:1;pointer-events:auto}#ki .rp:hover{background:var(--lime);color:#0b0b0b;border-color:var(--lime)}#ki .rp:focus-visible{outline:2px solid var(--lime);outline-offset:2px}'
    ,'#ki .pc{position:absolute;right:calc(var(--pad) + 6px);top:86px;z-index:10;text-align:right;color:rgba(233,233,228,.85)}'
    ,'#ki .pc b{display:block;font:800 1.5rem/1 Inter,sans-serif;letter-spacing:-.04em;color:var(--pap)}'
    ,'#ki .chip{position:absolute;left:calc(var(--pad) + 6px);top:86px;z-index:10;display:inline-flex;gap:10px;align-items:center;border:1px solid rgba(233,233,228,.4);border-radius:99px;padding:7px 14px;color:var(--pap);background:rgba(11,11,11,.35)}'
    ,'#ki .chip i{width:8px;height:8px;border-radius:99px;background:var(--lime);display:inline-block}'
    ,'#ki .cp{position:absolute;right:calc(var(--pad) + 6px);bottom:86px;z-index:10;font:inherit;letter-spacing:inherit;text-transform:inherit;background:none;border:1px solid rgba(233,233,228,.5);color:var(--pap);padding:8px 14px;border-radius:99px;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .5s,background .25s,color .25s}'
    ,'#ki .cp.on{opacity:1;pointer-events:auto}#ki .cp:hover{background:var(--lime);color:#0b0b0b;border-color:var(--lime)}#ki .cp:focus-visible{outline:2px solid var(--lime);outline-offset:2px}'
    ,'#ki .top,#ki .bot,#ki .dots,#ki .sk,#ki .pc,#ki .chip,#ki .cp{transition:opacity .7s}'
    ,'#ki.idle .top,#ki.idle .bot,#ki.idle .dots,#ki.idle .sk,#ki.idle .pc,#ki.idle .chip,#ki.idle .cp{opacity:0;pointer-events:none}',
    '#ki .pb{position:absolute;left:0;bottom:0;height:3px;width:0;background:var(--lime);z-index:11}',
    '#ki .sc{position:absolute;inset:0;z-index:4;padding:0 calc(var(--pad) + 6px);opacity:0;pointer-events:none;transition:opacity .8s cubic-bezier(.76,0,.24,1)}',
    '#ki .sc.on{opacity:1}',
    '#ki .sc [data-r]{opacity:0;transform:translateY(24px);filter:blur(7px);transition:opacity .75s var(--e),transform .75s var(--e),filter .85s var(--e);transition-delay:calc(var(--i,0)*.09s)}',
    '#ki .sc.on [data-r]{opacity:1;transform:none;filter:blur(0)}',
    '#ki .lime{color:var(--lime)}',
    '#ki .dim{color:#9a9d95}',
    /* boot */
    '#ki .s0{display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:16vh}',
    '#ki .cnt{font:800 clamp(5rem,18vw,18rem)/.8 Inter,sans-serif;letter-spacing:-.075em;color:var(--lime);margin:2vh 0 3vh}',
    '#ki .ln{opacity:0;transition:opacity .3s}#ki .ln.on{opacity:1}',
    /* name */
    '#ki .s1 .nm{position:absolute;left:calc(var(--pad) + 6px);top:50%;margin:0;transform:translateY(-58%) scale(1.06);font:800 clamp(4.2rem,17.5vw,21rem)/.8 Inter,sans-serif;letter-spacing:-.075em;white-space:nowrap;transition:transform 5.5s cubic-bezier(.22,.61,.36,1)}'
    ,'#ki .s1.on .nm{transform:translateY(-58%) scale(1)}',
    '#ki .nm span{display:inline-block;overflow:hidden;padding:.06em .02em .1em;vertical-align:top}',
    '#ki .nm span>i{display:inline-block;font-style:normal;transform:translateY(105%);transition:transform 1.1s var(--e)}',
    '#ki .s1.on .nm span>i{transform:none}#ki .s1.on .nm span:nth-child(2)>i{transition-delay:.14s}',
    '#ki .nm .js i{background:var(--lime);color:#0b0b0b;padding:0 .06em;border-radius:.08em;margin-left:.02em}',
    '#ki .s1 .hb{position:absolute;left:calc(var(--pad) + 6px);right:calc(var(--pad) + 6px);bottom:11vh;display:grid;grid-template-columns:1fr 1.4fr;gap:var(--pad);align-items:end;padding-top:20px;border-top:1px solid rgba(233,233,228,.25)}',
    '#ki .s1 .hb p{margin:0}#ki .s1 .lead{font-size:clamp(1rem,1.5vw,1.3rem);line-height:1.4;max-width:30em}',
    '#ki .st{display:inline-flex;gap:10px;align-items:center;margin-bottom:10px}#ki .st:before{content:"";width:9px;height:9px;background:var(--lime);animation:kib 1.6s steps(2) infinite}@keyframes kib{50%{opacity:0}}',
    /* headings */
    '#ki .num{color:var(--lime);margin-bottom:2vh}',
    '#ki .h{margin:0;font:700 clamp(2.6rem,7.2vw,8rem)/.95 Inter,sans-serif;letter-spacing:-.055em}',
    '#ki .s2{display:flex;flex-direction:column;justify-content:center;max-width:52vw}',
    '#ki .leg{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:4vh;color:#9a9d95}',
    '#ki .leg span:before{content:"";display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:8px;vertical-align:-1px}',
    '#ki .leg .g0:before{background:var(--pap)}#ki .leg .g1:before{background:var(--lime)}#ki .leg .g2:before{border:1.5px solid var(--pap)}#ki .leg .g3:before{background:rgba(233,233,228,.35)}',
    /* index caption */
    '#ki .s3{display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:8.5vh}',
    '#ki .s3 .pn{margin:1.2vh 0 0;font:800 clamp(1.7rem,3.6vw,3.6rem)/1 Inter,sans-serif;letter-spacing:-.05em}',
    '#ki .s3 .pn .m{vertical-align:middle;margin-right:14px;color:var(--lime);letter-spacing:.1em}',
    '#ki .s3 .pd{margin:1vh 0 0;max-width:40em;font-size:clamp(.9rem,1.25vw,1.1rem);line-height:1.4;color:#c9cbc4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '#ki .s3 .ps{margin-top:1vh;color:#9a9d95}',
    /* numbers */
    '#ki .s4{display:flex;flex-direction:column;justify-content:center}',
    '#ki .stats{display:grid;grid-template-columns:repeat(4,auto);gap:3vw;justify-content:start;margin:1vh 0 5vh}',
    '#ki .stats strong{display:block;font:800 clamp(3rem,8vw,9rem)/.9 Inter,sans-serif;letter-spacing:-.07em}',
    '#ki .stats span{display:block;margin-top:1.4vh;color:#d3d5cd;max-width:14em}',
    '#ki .rows{border-top:1px solid rgba(233,233,228,.25);max-width:62em}',
    '#ki .rows div{display:grid;grid-template-columns:11em 1fr;gap:20px;padding:12px 0;border-bottom:1px solid rgba(233,233,228,.15)}',
    '#ki .rows b{font-weight:600;font-size:clamp(1rem,1.5vw,1.3rem)}#ki .rows b small{display:block;font:400 .85rem Inter,sans-serif;color:#9a9d95}',
    /* contact */
    '#ki .s5{display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}',
    '#ki .s5 .h{font-size:clamp(3.4rem,13vw,15rem);line-height:.85}',
    '#ki .em{margin-top:3vh;font:400 clamp(1rem,2.4vw,2rem) "JetBrains Mono",monospace;color:var(--lime);letter-spacing:.02em}',
    '#ki .s5 .m{margin-top:2vh}',
    '@media(max-width:860px){#ki .dots{display:none}#ki .s1 .hb{grid-template-columns:1fr}#ki .s2{max-width:100%;justify-content:flex-end;padding-bottom:12vh}#ki .stats{grid-template-columns:repeat(2,auto);gap:3vh 8vw}#ki .rows div{grid-template-columns:1fr;gap:2px}#ki .top .hide-s{display:none}}'
  ].join("\n");
  var style = document.createElement("style"); style.textContent = css; document.head.appendChild(style);

  /* ---------- DOM ---------- */
  var root = document.createElement("div"); root.id = "ki"; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "Intro");
  root.innerHTML =
    '<canvas class="gl"></canvas><canvas class="bl"></canvas><div class="flr"></div><canvas class="fx" width="160" height="90" aria-hidden="true"></canvas><div class="vig"></div><div class="sw"></div><div class="fl"></div><div class="lb t"></div><div class="lb b"></div><div class="fr"><i></i><i></i><i></i><i></i></div>' +
    '<div class="top m"><span>Kavin JS ©2026</span><span class="ksh hide-s">Sheet 01 / 06</span><span><button class="pau" type="button" aria-pressed="false" aria-label="Pause intro">Pause</button><button class="snd" type="button" aria-pressed="false" aria-label="Toggle intro sound">Sound off</button><button class="skp" type="button" aria-label="Skip intro">Skip ↵</button></span></div>' +
    '<div class="bot m"><span class="kti">Title: Boot</span><span class="hide-s">Scale 1:1</span><span class="ktm">00.0 / ' + (DUR * SPEED).toFixed(1) + ' s</span></div><div class="chip m"><i></i><span class="kchap">Boot</span></div><div class="pc m"><b class="kpc">0%</b>left</div><div class="sk" role="slider" aria-label="Intro seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><div class="tr"><div class="fl2"></div><div class="hd"></div></div></div><button class="rp m" type="button">↺ Replay intro</button><button class="cp m" type="button">Copy email</button><div class="dots" role="group" aria-label="Intro scenes">' + TITLES.map(function (t, i) { return '<button type="button" data-sc="' + i + '" aria-label="Scene ' + (i + 1) + ': ' + t + '"></button>'; }).join("") + '</div><div class="pb"></div><div class="fin" aria-hidden="true"></div>' +
    /* 0 boot */
    '<section class="sc s0"><div class="m ln" data-t=".5">› mounting sheet 01 … ok</div><div class="m ln" data-t="1.2">› loading chrome knot … ok</div><div class="m ln" data-t="1.9">› indexing 8 case studies … ok</div><div class="cnt">000</div><div class="m">Kavin JS — Portfolio 2026</div></section>' +
    /* 1 name */
    '<section class="sc s1"><h1 class="nm"><span><i>Kavin</i></span> <span class="js"><i>JS</i></span></h1><div class="hb"><div data-r style="--i:6"><p class="m"><span class="st">Open to SDE internships</span><br>Full-stack &amp; AI developer<br>Chennai, India</p></div><p class="lead" data-r style="--i:7">I build FastAPI and React applications and retrieval-augmented generation systems. B.Tech CSE, Amrita Vishwa Vidyapeetham.</p></div></section>' +
    /* 2 stack */
    '<section class="sc s2"><div class="m num" data-sc data-r style="--i:0">(06) Skills</div><h2 class="h" data-r style="--i:1">FastAPI.<br>React.<br>RAG<span class="lime">.</span></h2><div class="leg m" data-r style="--i:3"><span class="g0">Languages</span><span class="g1">Web &amp; backend</span><span class="g2">AI &amp; tooling</span><span class="g3">CS core</span><span>Size = how heavily used</span></div></section>' +
    /* 3 index */
    '<section class="sc s3"><div class="m num" data-sc style="margin:0">(04) Index · 8 case studies, each with a working lab</div><div class="pn"><span class="m kpi">01</span><span class="kpn">RagForge</span></div><p class="pd kpd"></p><div class="ps m kps"></div></section>' +
    /* 4 numbers */
    '<section class="sc s4"><div class="m num" data-sc data-r style="--i:0">(03) About · (05) Leadership</div><div class="stats">' +
    [["8.02", "CGPA · Class of 2028"], ["105", "LeetCode problems"], ["8", "Case studies, each with a lab"], ["22", "Public repositories"]].map(function (s, i) { return '<div data-r style="--i:' + (i + 1) + '"><strong data-n="' + s[0] + '">0</strong><span class="m">' + s[1] + '</span></div>'; }).join("") +
    '</div><div class="rows" data-r style="--i:6"><div><span class="m lime">Jun 2026 — Now</span><b>PR Lead, AMCFOSS<small>Amrita\'s free and open source software club</small></b></div><div><span class="m lime">Aug 2024 — Now</span><b>B.Tech, Computer Science<small>Amrita Vishwa Vidyapeetham · Chennai</small></b></div></div></section>' +
    /* 5 contact */
    '<section class="sc s5"><div class="m num" data-sc data-r style="--i:0">(07) Contact</div><h2 class="h" data-r style="--i:1">Let\'s talk<span class="lime">.</span></h2><div class="em" data-sc data-r style="--i:2">kavinjs.dev@gmail.com</div><div class="m" data-r style="--i:3">Open to SDE internships · Chennai, IST</div><div class="m dim" data-r style="--i:4">↓ The portfolio is ready</div></section>';

  var $ = function (s) { return root.querySelector(s); }, $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  de.appendChild(root); de.style.overflow = "hidden"; root.querySelector(".s0").classList.add("on");
  $$(".sc").forEach(function (el) { el.setAttribute("aria-hidden", "true"); });
  try { $(".skp").focus({ preventScroll: true }); } catch (e) {}

  var CH = "01<>/\\_#$%&*+=", glT = 0, fxReady = false;
  function scr(el) {
    var o = el.dataset.o || (el.dataset.o = el.textContent), n = o.length, st = performance.now(); clearInterval(el._i);
    el._i = setInterval(function () {
      var p = (performance.now() - st) / 700; if (p >= 1) { el.textContent = o; clearInterval(el._i); return; }
      var r = ""; for (var i = 0; i < n; i++) r += (i < p * n || o[i] === " ") ? o[i] : CH[Math.random() * CH.length | 0]; el.textContent = r;
    }, 35);
  }
  function transitionFx(sceneEl) {
    root.classList.remove("gl"); void root.offsetWidth; root.classList.add("gl"); clearTimeout(glT); glT = setTimeout(function () { root.classList.remove("gl"); }, 440);
    [].forEach.call(sceneEl.querySelectorAll("[data-sc]"), scr);
  }
  var scs = $$(".sc"), lns = $$(".ln"), strongs = $$(".stats strong");
  var elCnt = $(".cnt"), elTm = $(".ktm"), elTi = $(".kti"), elSh = $(".ksh"), elPb = $(".pb");
  var elPi = $(".kpi"), elPn = $(".kpn"), elPd = $(".kpd"), elPs = $(".kps");
  var elFx = $(".fx"), elFl = $(".fl"), elSw = $(".sw"), dots = $$(".dots button");
  var elPau = $(".pau"), elSk = $(".sk"), elSkF = $(".sk .fl2"), elSkH = $(".sk .hd"), elRp = $(".rp");
  var elPc = $(".kpc"), elChap = $(".kchap"), elCp = $(".cp");
  var fxCtx = elFx ? elFx.getContext("2d") : null, fxImg = null;
  if (fxCtx) { try { fxImg = fxCtx.createImageData(160, 90); } catch (e) { fxImg = null; } }

  $(".skp").onclick = function () { finish(); };
  function setPaused(on) {
    if (!started || finished) return;
    if (on && !userPaused) {
      userPaused = true; userPauseAt = performance.now(); clearTimeout(guard);
      if (audio && audio.suspend) audio.suspend();
      cancelAnimationFrame(raf); raf = 0;
    } else if (!on && userPaused) {
      userPaused = false; t0 += performance.now() - userPauseAt;
      if (audio && audio.resume) audio.resume();
      clearTimeout(guard);
      guard = setTimeout(finish, Math.max(1500, ((DUR - tNow) * SPEED + 3) * 1000));
      if (frameFn && !raf) raf = requestAnimationFrame(frameFn);
    }
    elPau.textContent = userPaused ? "Play" : "Pause";
    elPau.setAttribute("aria-pressed", userPaused ? "true" : "false");
    elPau.setAttribute("aria-label", userPaused ? "Play intro" : "Pause intro");
    if (userPaused) wakeUI();
  }
  elPau.onclick = function () { setPaused(!userPaused); };
  elRp.onclick = function () { seekTo(.05); };
  var cpTimer = null;
  elCp.onclick = function () {
    var addr = "kavinjs.dev@gmail.com", done = function () {
      elCp.textContent = "Copied ✓"; clearTimeout(cpTimer);
      cpTimer = setTimeout(function () { elCp.textContent = "Copy email"; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(addr).then(done, done);
    else {
      var ta = document.createElement("textarea"); ta.value = addr; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      ta.remove(); done();
    }
  };
  function seekTo(storyT) {
    if (!started || finished || paused) return;
    if (userPaused) setPaused(false);
    elRp.classList.remove("on"); elCp.classList.remove("on"); wakeUI();
    storyT = Math.max(.05, Math.min(DUR - .4, storyT));
    t0 -= (storyT - tNow) * SPEED * 1000; tNow = storyT;
    curSc = -1; seekAgain = true;
    if (storyT < EV_HIT) { elFl.classList.remove("go"); root.classList.remove("end"); }
    clearTimeout(guard);
    guard = setTimeout(finish, Math.max(1500, ((DUR - storyT) * SPEED + 3) * 1000));
    if (audio) {
      audio.stop(); audio = null; snd.setAttribute("aria-pressed", "false"); snd.textContent = "Sound off";
      try { audio = makeAudio(storyT); snd.setAttribute("aria-pressed", "true"); snd.textContent = "Sound on"; } catch (e) {}
    }
  }
  dots.forEach(function (b) { b.addEventListener("click", function () { seekTo(SC[+b.dataset.sc] + .05); }); });
  function seekFromEvent(e) {
    var r = elSk.getBoundingClientRect(); if (!r.width) return;
    var k = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    seekTo(k * DUR);
  }
  elSk.addEventListener("pointerdown", function (e) { seekDrag = true; try { elSk.setPointerCapture(e.pointerId); } catch (x) {} seekFromEvent(e); });
  elSk.addEventListener("pointermove", function (e) { if (seekDrag) seekFromEvent(e); });
  elSk.addEventListener("pointerup", function () { seekDrag = false; });
  elSk.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); seekTo(tNow + 1.2); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); seekTo(tNow - 1.2); }
    else if (e.key === "Home") { e.preventDefault(); seekTo(.05); }
    else if (e.key === "End") { e.preventDefault(); seekTo(DUR - .5); }
  });
  root.addEventListener("touchstart", function (e) { var tt = e.changedTouches[0]; swX = tt.clientX; swY = tt.clientY; }, { passive: true });
  root.addEventListener("touchend", function (e) {
    if (swX === null) return;
    var tt = e.changedTouches[0], dx = tt.clientX - swX, dy = tt.clientY - swY; swX = null;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    seekTo(dx < 0 ? SC[Math.min(SC.length - 2, curSc + 1)] + .05 : (curSc > 0 ? SC[curSc - 1] + .05 : .05));
  }, { passive: true });
  root.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    mTX = (e.clientX / Math.max(1, innerWidth)) * 2 - 1;
    mTY = (e.clientY / Math.max(1, innerHeight)) * 2 - 1;
  }, { passive: true });
  root.addEventListener("pointerleave", function () { mTX = 0; mTY = 0; });
  function wakeUI() {
    root.classList.remove("idle"); clearTimeout(idleT);
    idleT = setTimeout(function () { if (!userPaused && !root.classList.contains("out")) root.classList.add("idle"); }, 3200);
  }
  root.addEventListener("pointermove", wakeUI, { passive: true });
  root.addEventListener("pointerdown", wakeUI);
  root.addEventListener("keydown", wakeUI, true);
  wakeUI();
  root.addEventListener("click", function (e) { if (!e.target.closest("button")) finish(); });
  addEventListener("keydown", onKey);
  function onKey(e) {
    if (finished || e.repeat) return;
    var onBtn = document.activeElement && document.activeElement.tagName === "BUTTON";
    if (e.key === "Escape") finish();
    else if (e.key === "ArrowRight") { e.preventDefault(); seekTo(SC[Math.min(SC.length - 2, curSc + 1)] + .05); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); seekTo(curSc > 0 ? SC[curSc - 1] + .05 : .05); }
    else if (e.key === "Home") { e.preventDefault(); seekTo(.05); }
    else if (e.key === "End") { e.preventDefault(); seekTo(SC[SC.length - 2] + .05); }
    else if ((e.key === " " || e.key.toLowerCase() === "p") && !onBtn) { e.preventDefault(); setPaused(!userPaused); }
    else if (e.key === "Enter" && !onBtn) { e.preventDefault(); finish(); }
  }

  /* safety nets: never trap the visitor */
  var guard = setTimeout(function () { if (!started) finish(); }, 9000);
  document.addEventListener("visibilitychange", onVis);
  function onVis() {
    if (finished) return;
    if (document.hidden) {
      paused = true; pauseAt = performance.now(); clearTimeout(guard);
      if (audio && audio.suspend) audio.suspend();
      cancelAnimationFrame(raf); raf = 0;
    } else if (paused && started && !userPaused) {
      paused = false; t0 += performance.now() - pauseAt;
      if (audio && audio.resume) audio.resume();
      guard = setTimeout(finish, Math.max(1500, ((DUR - tNow) * SPEED + 3) * 1000));
      if (frameFn && !raf) raf = requestAnimationFrame(frameFn);
    }
  }

  /* ---------- finish / reveal ---------- */
  function finish() {
    if (finished) return; finished = true; clearTimeout(guard);
    try { sessionStorage.setItem("kjs-intro", "1"); } catch (e) {}
    removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onVis);
    userPaused = false; clearTimeout(idleT);
    if (sizeFn) removeEventListener("resize", sizeFn);
    if (audio) audio.stop();
    de.style.overflow = "";
    elFl.classList.add("go"); root.classList.add("fin");
    setTimeout(function () { root.classList.add("out"); }, 450);
    document.dispatchEvent(new Event("intro:reveal"));
    setTimeout(function () {
      cancelAnimationFrame(raf); raf = 0;
      try {
        if (sceneRef) {
          if (sceneRef.environment && sceneRef.environment.dispose) sceneRef.environment.dispose();
          sceneRef.traverse(function (o) {
            if (o.geometry) o.geometry.dispose();
            var mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
            mats.forEach(function (m) { if (m.map && m.map.dispose) m.map.dispose(); m.dispose(); });
          });
        }
        if (renderer) { renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); }
      } catch (e) {}
      root.remove(); style.remove();
      window.__intro.active = false;
      document.dispatchEvent(new Event("intro:done"));
    }, 1150);
  }

  /* ---------- audio: tiny synth, off until the visitor opts in ---------- */
  var EV_WH = [3.0, 7.0, 11.2, 17.2], EV_HIT = 20.6;
  function makeAudio(now) {
    var AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
    var m = ac.createGain(); m.gain.value = 0.0001; m.connect(ac.destination); m.gain.exponentialRampToValueAtTime(0.75, ac.currentTime + 1.2);
    var lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 200; lp.connect(m);
    lp.frequency.linearRampToValueAtTime(900, ac.currentTime + Math.max(1, (EV_HIT - now) * SPEED));
    [[55, "sawtooth", .07], [55.3, "sawtooth", .07], [82.4, "sine", .12]].forEach(function (o) {
      var os = ac.createOscillator(); os.type = o[1]; os.frequency.value = o[0]; var g = ac.createGain(); g.gain.value = o[2]; os.connect(g); g.connect(lp); os.start();
    });
    var nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = nb.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    function wh(at, dur, vol) {
      var s = ac.createBufferSource(); s.buffer = nb; s.loop = true; var bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.1; var g = ac.createGain();
      s.connect(bp); bp.connect(g); g.connect(m); var T = ac.currentTime + at;
      bp.frequency.setValueAtTime(300, T); bp.frequency.exponentialRampToValueAtTime(3600, T + dur);
      g.gain.setValueAtTime(.0001, T); g.gain.exponentialRampToValueAtTime(vol, T + dur * .6); g.gain.exponentialRampToValueAtTime(.0001, T + dur);
      s.start(T); s.stop(T + dur + .1);
    }
    EV_WH.forEach(function (t) { if (t - now > 0.1) wh(Math.max(0, (t - now) * SPEED - 0.5), 1.2, .28); });
    if (EV_HIT - now > 0.1) {
      var T = ac.currentTime + (EV_HIT - now) * SPEED, o = ac.createOscillator(), g = ac.createGain(); o.type = "sine";
      o.frequency.setValueAtTime(95, T); o.frequency.exponentialRampToValueAtTime(32, T + 1.3); g.gain.setValueAtTime(1, T); g.gain.exponentialRampToValueAtTime(.001, T + 2.6);
      o.connect(g); g.connect(m); o.start(T); o.stop(T + 2.8);
      [164.8, 220, 261.6, 329.6].forEach(function (f) { var q = ac.createOscillator(), h = ac.createGain(); q.frequency.value = f; h.gain.setValueAtTime(.0001, T); h.gain.exponentialRampToValueAtTime(.05, T + .8); h.gain.exponentialRampToValueAtTime(.0001, T + 3); q.connect(h); h.connect(m); q.start(T); q.stop(T + 3.1); });
    }
    return { stop: function () { try { if (ac.state === "suspended") ac.resume(); m.gain.setValueAtTime(m.gain.value, ac.currentTime); m.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + .6); setTimeout(function () { try { ac.close(); } catch (e) {} }, 800); } catch (e) {} }, suspend: function () { try { ac.suspend(); } catch (e) {} }, resume: function () { try { ac.resume(); } catch (e) {} } };
  }
  var tNow = 0, snd = $(".snd");
  snd.onclick = function () {
    if (audio) { audio.stop(); audio = null; snd.textContent = "Sound off"; snd.setAttribute("aria-pressed", "false"); }
    else { try { audio = makeAudio(tNow); snd.textContent = "Sound on"; snd.setAttribute("aria-pressed", "true"); } catch (e) {} }
  };

  /* ---------- helpers ---------- */
  function sm(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function kf(K, t) {
    if (t <= K[0][0]) return K[0].slice(1);
    for (var i = 1; i < K.length; i++) {
      var b = K[i];
      if (t <= b[0]) {
        var a = K[i - 1], lin = b[b.length - 1] === "L", n = b.length - (lin ? 1 : 0), k = (t - a[0]) / (b[0] - a[0]); if (!lin) k = sm(k);
        var out = []; for (var j = 1; j < n; j++) out.push(a[j] + (b[j] - a[j]) * k); return out;
      }
    }
    var l = K[K.length - 1], o2 = []; for (var q = 1; q < l.length; q++) if (l[q] !== "L") o2.push(l[q]); return o2;
  }

  /* ---------- load three + fonts, then run ---------- */
  var fontsReady = Promise.race([
    Promise.all([document.fonts.load('800 60px Inter'), document.fonts.load('600 30px Inter'), document.fonts.load('400 22px "JetBrains Mono"')]),
    new Promise(function (r) { setTimeout(r, 2500); })
  ]).catch(function () {});
  var lib = import(new URL("../vendor/three.module.min.js", SRC).href);
  Promise.all([lib, fontsReady]).then(function (r) { if (!finished) run(r[0]); }).catch(function () { finish(); });

  function run(THREE) {
    var canvas = $("canvas.gl");
    var narrowInit = innerWidth < 860;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !narrowInit, alpha: true, powerPreference: narrowInit ? "low-power" : "high-performance" }); } catch (e) { finish(); return; }
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); finish(); });
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.16; renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.1, 90);
    sceneRef = scene; scene.add(cam);
    var narrow = false, W = 1, H = 1, X = 1.5, Y = 0.2, SCL = 1, FOV = 40, bl = $('canvas.bl'), blc = bl.getContext('2d');
    function size() {
      W = innerWidth; H = innerHeight; narrow = W < 860;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, narrow ? 1 : 1.75)); renderer.setSize(W, H, false);
      cam.aspect = W / H; FOV = narrow ? 54 : 40; cam.fov = FOV; cam.updateProjectionMatrix(); bl.width = Math.max(2, W >> 2); bl.height = Math.max(2, H >> 2);
      X = narrow ? 0 : 1.5; Y = narrow ? 1.15 : 0.2; SCL = narrow ? 0.58 : 1;
    }
    size(); sizeFn = size; addEventListener("resize", size);

    /* studio environment, same recipe as the hero */
    var eq = document.createElement("canvas"); eq.width = 1024; eq.height = 512; var c = eq.getContext("2d"), g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#2f3339"); g.addColorStop(.42, "#141517"); g.addColorStop(.56, "#050505"); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
    c.fillStyle = "#f7f9f0"; c.fillRect(90, 52, 320, 130); c.fillRect(600, 30, 130, 230); c.fillRect(760, 300, 220, 80);
    c.fillStyle = "rgba(238,238,232,.4)"; c.fillRect(380, 16, 170, 100); c.fillStyle = "#d4ff3a"; c.fillRect(0, 396, 1024, 40); c.fillStyle = "rgba(212,255,58,.6)"; c.fillRect(0, 360, 1024, 12);
    var envTex = new THREE.CanvasTexture(eq); envTex.mapping = THREE.EquirectangularReflectionMapping; envTex.colorSpace = THREE.SRGBColorSpace;
    var pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(envTex).texture; pm.dispose(); envTex.dispose();

    function tex(cv) { var t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
    function halo() {
      var h = document.createElement("canvas"); h.width = h.height = 256; var x = h.getContext("2d"), r = x.createRadialGradient(128, 128, 0, 128, 128, 128);
      r.addColorStop(0, "rgba(212,255,58,.95)"); r.addColorStop(.28, "rgba(212,255,58,.45)"); r.addColorStop(.62, "rgba(150,200,30,.13)"); r.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = r; x.fillRect(0, 0, 256, 256); return tex(h);
    }

    /* HERO: chrome knot + rings + halo + wire shell, built from lime wireframe */
    var hero = new THREE.Group(); scene.add(hero);
    var kgeo = new THREE.TorusKnotGeometry(.8, .25, narrow ? 140 : 220, narrow ? 24 : 40, 2, 3);
    var chrome = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: .14, envMapIntensity: 1.3, clearcoat: 1, clearcoatRoughness: .05, transparent: true, opacity: 0 });
    var knot = new THREE.Mesh(kgeo, chrome);
    var wire = new THREE.Mesh(new THREE.TorusKnotGeometry(.8, .25, narrow ? 64 : 90, narrow ? 10 : 14, 2, 3), new THREE.MeshBasicMaterial({ color: LIME, wireframe: true, transparent: true, opacity: 1, depthWrite: false }));
    var ringMat = new THREE.MeshPhysicalMaterial({ color: 0xf2f4ea, metalness: 1, roughness: .2, envMapIntensity: 1.2, transparent: true, opacity: 0 });
    var ringA = new THREE.Mesh(new THREE.TorusGeometry(1.42, .022, 12, 160), ringMat); ringA.rotation.set(1.15, .35, 0);
    var ringB = new THREE.Mesh(new THREE.TorusGeometry(1.62, .014, 10, 160), ringMat); ringB.rotation.set(.5, 1.25, .4);
    var hl = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false })); hl.scale.setScalar(5.4); hl.position.z = -1.4;
    hero.add(knot, wire, ringA, ringB, hl);
    var key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(3, 4, 5);
    var fill = new THREE.DirectionalLight(0xbfc6d4, .7); fill.position.set(-4, -2, 2);
    var rim = new THREE.PointLight(LIME, 34, 14, 2); rim.position.set(-2.4, -1.8, 2.4); scene.add(key, fill, rim);

    /* dust */
    var N = narrow ? 300 : 1100, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), lc = new THREE.Color(LIME), wc = new THREE.Color(0xf2f4ea);
    for (var i = 0; i < N; i++) {
      var r = 2.4 + Math.random() * 8, a = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(a); pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(a) * .7; pos[i * 3 + 2] = r * Math.cos(ph);
      var cc = Math.random() < .32 ? wc : lc; col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
    }
    var dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); dg.setAttribute("color", new THREE.BufferAttribute(col, 3));
    var dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: .04, transparent: true, opacity: .8, depthWrite: false, vertexColors: true, blending: THREE.AdditiveBlending })); scene.add(dust);

    /* wire shell for depth, shockwave rings, burst, warp streaks */
    var shell = new THREE.Mesh(new THREE.IcosahedronGeometry(2.5, narrow ? 0 : 1), new THREE.MeshBasicMaterial({ color: LIME, wireframe: true, transparent: true, opacity: .12, depthWrite: false })); hero.add(shell);
    var rings3 = []; for (var ri = 0; ri < 3; ri++) { var rg = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 96), new THREE.MeshBasicMaterial({ color: ri === 1 ? 0xf2f4ea : LIME, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); rg.visible = false; scene.add(rg); rings3.push(rg); }
    var NB = narrow ? 160 : 360, bpos = new Float32Array(NB * 3), bdir = new Float32Array(NB * 3);
    for (var bi = 0; bi < NB; bi++) { var ba = Math.random() * 6.283, bz = Math.random() * 2 - 1, br = Math.sqrt(1 - bz * bz), bs = 1.5 + Math.random() * 5; bdir[bi * 3] = Math.cos(ba) * br * bs; bdir[bi * 3 + 1] = Math.sin(ba) * br * bs; bdir[bi * 3 + 2] = bz * bs * .6; }
    var bgeo = new THREE.BufferGeometry(); bgeo.setAttribute("position", new THREE.BufferAttribute(bpos, 3));
    var burst = new THREE.Points(bgeo, new THREE.PointsMaterial({ color: LIME, size: .06, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); burst.frustumCulled = false; burst.visible = false; scene.add(burst);
    var NS = narrow ? 220 : 520, ssx = new Float32Array(NS), ssy = new Float32Array(NS), ssu = new Float32Array(NS), spp = new Float32Array(NS * 6), scc = new Float32Array(NS * 6);
    for (var si2 = 0; si2 < NS; si2++) {
      var sa2 = Math.random() * 6.283, sr = 1.3 + Math.random() * 7.5; ssx[si2] = Math.cos(sa2) * sr; ssy[si2] = Math.sin(sa2) * sr * .62; ssu[si2] = Math.random();
      var scl2 = Math.random() < .3 ? wc : lc; for (var v2 = 0; v2 < 2; v2++) { scc[si2 * 6 + v2 * 3] = scl2.r; scc[si2 * 6 + v2 * 3 + 1] = scl2.g; scc[si2 * 6 + v2 * 3 + 2] = scl2.b; }
    }
    var sgeo = new THREE.BufferGeometry(); sgeo.setAttribute("position", new THREE.BufferAttribute(spp, 3)); sgeo.setAttribute("color", new THREE.BufferAttribute(scc, 3));
    var streaks = new THREE.LineSegments(sgeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .1, depthWrite: false, blending: THREE.AdditiveBlending })); streaks.frustumCulled = false; cam.add(streaks);

    /* environment: glowing perspective floor, wall cylinder, orbiting satellites */
    var fp2 = [], fc2 = [], FY = -2.6, FR = 38;
    function ff(x, z) { var d = Math.sqrt(x * x + z * z) / FR; return Math.pow(Math.max(0, 1 - d), 1.6) * .55; }
    for (var gi = -FR; gi <= FR; gi += 2) for (var gj = -FR; gj < FR; gj += 2) {
      fp2.push(gi, FY, gj, gi, FY, gj + 2); var a1 = ff(gi, gj), a2 = ff(gi, gj + 2); fc2.push(.83 * a1, 1 * a1, .23 * a1, .83 * a2, 1 * a2, .23 * a2);
      fp2.push(gj, FY, gi, gj + 2, FY, gi); a1 = ff(gj, gi); a2 = ff(gj + 2, gi); fc2.push(.83 * a1, 1 * a1, .23 * a1, .83 * a2, 1 * a2, .23 * a2);
    }
    var fgeo = new THREE.BufferGeometry(); fgeo.setAttribute("position", new THREE.Float32BufferAttribute(fp2, 3)); fgeo.setAttribute("color", new THREE.Float32BufferAttribute(fc2, 3));
    var floor = new THREE.LineSegments(fgeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); floor.frustumCulled = false; scene.add(floor);
    var envCyl = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 7, 72, 7, true), new THREE.MeshBasicMaterial({ color: LIME, wireframe: true, transparent: true, opacity: 0, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending })); envCyl.visible = false; scene.add(envCyl);
    var sats = []; for (var sk = 0; sk < 3; sk++) { var sm2 = new THREE.Mesh(new THREE.SphereGeometry(.055, 16, 12), new THREE.MeshBasicMaterial({ color: LIME })); hero.add(sm2); sats.push(sm2); }
    var flared = false, elFlr = root.querySelector(".flr");

    /* SKILL BUBBLES: same four-group look as the site's bubble field */
    function bubbleTex(s) {
      var S = narrow ? 128 : 256, C = S / 2, R = C - 10, k = S / 256;
      var cv = document.createElement("canvas"); cv.width = cv.height = S; var x = cv.getContext("2d"), grp = s[1];
      x.beginPath(); x.arc(C, C, R, 0, 6.283);
      if (grp === 0) { x.fillStyle = "#e9e9e4"; x.fill(); } else if (grp === 1) { x.fillStyle = "#d4ff3a"; x.fill(); }
      else if (grp === 2) { x.lineWidth = 7 * k; x.strokeStyle = "#e9e9e4"; x.stroke(); } else { x.fillStyle = "rgba(233,233,228,.22)"; x.fill(); }
      x.fillStyle = grp <= 1 ? "#0b0b0b" : "#e9e9e4"; x.textAlign = "center"; x.textBaseline = "middle";
      var fs = 58 * k; x.font = "700 " + fs + "px Inter,sans-serif"; var w = x.measureText(s[0]).width; if (w > 190 * k) { fs = Math.floor(fs * 190 * k / w); x.font = "700 " + fs + "px Inter,sans-serif"; }
      x.fillText(s[0], C, C + 4 * k); return tex(cv);
    }
    var bub = new THREE.Group(); scene.add(bub); var bubs = [], lineMat = new THREE.LineBasicMaterial({ color: LIME, transparent: true, opacity: .24, blending: THREE.AdditiveBlending, depthWrite: false });
    SK.forEach(function (s, i) {
      var y = 1 - (i / (SK.length - 1)) * 2, rr = Math.sqrt(1 - y * y), th = i * 2.399963, R = 2.5 + (i % 3) * .38;
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex(s), transparent: true, depthWrite: false, toneMapped: false }));
      var sz = [0, .4, .56, .74][s[2]]; sp.scale.set(sz, sz, 1); sp.position.set(Math.cos(th) * rr * R, y * R * .74, Math.sin(th) * rr * R * .4); sp.userData.sz = sz; bub.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), sp.position.clone()]), lineMat)); bub.add(sp); bubs.push(sp);
    });

    /* PROJECT WALL: two rows of sheet panels on a cylinder around the camera */
    function wrap(x, text, px, py, mw, lh, maxL) {
      var w = text.split(" "), line = "", n = 0;
      for (var i = 0; i < w.length; i++) { var t = line + w[i] + " "; if (x.measureText(t).width > mw && line) { x.fillText(line, px, py); line = w[i] + " "; py += lh; if (++n >= maxL) return; } else line = t; }
      x.fillText(line, px, py);
    }
    function panelTex(p, idx) {
      var cv = document.createElement("canvas"); cv.width = narrow ? 512 : 1024; cv.height = narrow ? 288 : 576; var x = cv.getContext("2d"); if (narrow) x.scale(.5, .5);
      x.fillStyle = "#0f0f0f"; x.fillRect(0, 0, 1024, 576);
      x.strokeStyle = "rgba(233,233,228,.07)"; x.lineWidth = 1; for (var gx = 0; gx <= 1024; gx += 32) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, 576); x.stroke(); } for (var gy = 0; gy <= 576; gy += 32) { x.beginPath(); x.moveTo(0, gy); x.lineTo(1024, gy); x.stroke(); }
      x.strokeStyle = "rgba(233,233,228,.5)"; x.lineWidth = 3; x.strokeRect(14, 14, 996, 548);
      x.strokeStyle = "#d4ff3a"; x.lineWidth = 6; [[14, 14, 1, 1], [1010, 14, -1, 1], [14, 562, 1, -1], [1010, 562, -1, -1]].forEach(function (k) { x.beginPath(); x.moveTo(k[0], k[1] + k[3] * 44); x.lineTo(k[0], k[1]); x.lineTo(k[0] + k[2] * 44, k[1]); x.stroke(); });
      x.textBaseline = "alphabetic"; x.fillStyle = "#d4ff3a"; x.font = "400 30px 'JetBrains Mono',monospace"; x.fillText("0" + (idx + 1), 56, 94);
      x.textAlign = "right"; x.fillStyle = "#9a9d95"; x.fillText(p.s.toUpperCase(), 968, 94); x.textAlign = "left";
      x.fillStyle = "#e9e9e4"; var fs = 84; x.font = "800 " + fs + "px Inter,sans-serif"; var tw = x.measureText(p.n).width; if (tw > 900) { fs = Math.floor(fs * 900 / tw); x.font = "800 " + fs + "px Inter,sans-serif"; }
      x.fillText(p.n, 56, 215);
      x.fillStyle = "#9a9d95"; x.font = "400 27px 'JetBrains Mono',monospace"; x.fillText(p.t.toUpperCase(), 56, 270);
      x.fillStyle = "#c9cbc4"; x.font = "400 33px Inter,sans-serif"; wrap(x, p.d.split(". ")[0].replace(/\.$/, "") + ".", 56, 340, 900, 46, 3);
      var cx = 56, cy = 512; x.font = "400 24px 'JetBrains Mono',monospace";
      p.k.slice(0, 4).forEach(function (k) { var w = x.measureText(k).width + 30; if (cx + w > 970) return; x.strokeStyle = "rgba(233,233,228,.55)"; x.lineWidth = 2; x.strokeRect(cx, cy - 28, w, 42); x.fillStyle = "#e9e9e4"; x.fillText(k, cx + 15, cy + 2); cx += w + 12; });
      return tex(cv);
    }
    var wall = new THREE.Group(); scene.add(wall); var panels = [], PW = 2.0, PH = 1.125, WR = 6;
    P.forEach(function (p, i) {
      var colI = Math.floor(i / 2), row = i % 2, th = (-45 + 30 * colI) * Math.PI / 180, py = row ? .08 : 1.28;
      var g2 = new THREE.Group(); g2.position.set(Math.sin(th) * WR, py, -Math.cos(th) * WR);
      var m = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: panelTex(p, i), transparent: true, toneMapped: false }));
      var gl2 = new THREE.Mesh(new THREE.PlaneGeometry(PW + .22, PH + .22), new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      gl2.position.z = -.02;
      var swm = new THREE.Mesh(new THREE.PlaneGeometry(PW * .1, PH), new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); swm.position.z = .01;
      g2.add(gl2, m, swm); g2.lookAt(0, py, 0); wall.add(g2);
      panels.push({ sw: swm, g: g2, m: m, gl: gl2, th: th, py: py, at: 12.2 + 1.5 * colI + .55 * row });
    });

    /* timelines */
    var HK = [[0, 0, 0, .05], [2.6, 0, 0, .9], [3.2, 0, 0, .9], [4.4, 1, 1, .72], [7.4, 1, 1, .72], [8.6, 1, 1, .56], [10.9, 1, 1, .56], [11.9, 1, 1, 0], [17.4, 1, 1, 0], [18.7, 1.45, 2.4, .32], [20.5, 1.45, 2.4, .32], [21.8, 0, 2.1, .95], [DUR + 2, 0, 2.1, 1.05]];
    var CK = [[0, 6.8, 0], [3.2, 5.6, 0], [7.2, 5.6, 0], [9.6, 7.4, .12], [11.2, 7.8, -.08], [12.4, 0, .8], [17, 0, -.8, "L"], [18.3, 6, 0], [20.6, 6, 0], [DUR + 2, 4.6, 0]];

    var lastSc = -1, lastP = -1, lastTm = "", lastSec = -1, lastNow = performance.now(), lastZ = 6.8, spd = 0, flow = 0;
    function outBack(x) { x = Math.max(0, Math.min(1, x)); var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
    started = true; clearTimeout(guard); t0 = performance.now();
    guard = setTimeout(finish, (DUR * SPEED + 3) * 1000);
    frameFn = frame;

    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!now) now = performance.now();
      if (paused || userPaused) { cancelAnimationFrame(raf); raf = 0; return; }
      var t = Math.min((now - t0) / 1000 / SPEED, DUR); tNow = t;
      if (!root.classList.contains("bars") && t > .4) root.classList.add("bars");
      if (t > EV_HIT && !elFl.classList.contains("go")) elFl.classList.add("go");
      frameN++;
      mPX += (mTX - mPX) * .055; mPY += (mTY - mPY) * .055;
      if (Math.abs(mPX) > .001 || Math.abs(mPY) > .001) {
        root.style.setProperty("--px", mPX.toFixed(3)); root.style.setProperty("--py", mPY.toFixed(3));
      }
      if (fxCtx && fxImg && (frameN & 1) === 0) {
        var fd = fxImg.data, fq = Math.random() * 255;
        for (var fi = 0; fi < fd.length; fi += 4) { var fv = Math.random() * 255; fd[fi] = fd[fi + 1] = fd[fi + 2] = fv; fd[fi + 3] = 28; }
        fxCtx.putImageData(fxImg, Math.floor(Math.random() * 3) - 1, Math.floor(Math.random() * 3) - 1);
      }
      if (t >= DUR && !finished) finish();
      else if (t > EV_HIT + 2.6 && !finished) finish();

      /* camera */
      var cs = kf(CK, t);
      cam.position.set(mPX * .3, Math.sin(t * .6) * .05 - mPY * .18, cs[0]); cam.rotation.set(0, cs[1] + mPX * .05, 0);
      if (cs[0] > 1) { cam.rotation.y += Math.sin(t * .4) * .03 + mPX * .02; }
      var dt = Math.min(.05, Math.max(.001, (now - lastNow) / 1000)); lastNow = now;
      var dz = (cs[0] - lastZ) / dt; lastZ = cs[0];
      spd += (Math.min(Math.abs(dz) / 9, 1) - spd) * Math.min(1, dt * 8); flow += -dz * dt * 1.6 + dt * .6;
      var punch = 0; [3.2, 7.2, 11.4, 17.4, 20.6].forEach(function (ts) { if (t > ts) punch += Math.exp(-(t - ts) * 5) * 7; });
      cam.rotation.z = Math.sin(t * .5) * .02 + (t > 12.4 && t < 17 ? Math.sin((t - 12.4) * 1.37) * .035 : 0);
      cam.fov = FOV + punch; cam.updateProjectionMatrix();
      var sar = sgeo.attributes.position.array, SL = .25 + spd * 7;
      for (var si3 = 0; si3 < NS; si3++) {
        var zz = -1 - ((((ssu[si3] * 20 - flow) % 20) + 20) % 20), o6 = si3 * 6;
        sar[o6] = ssx[si3]; sar[o6 + 1] = ssy[si3]; sar[o6 + 2] = zz; sar[o6 + 3] = ssx[si3]; sar[o6 + 4] = ssy[si3]; sar[o6 + 5] = zz - SL;
      }
      sgeo.attributes.position.needsUpdate = true; streaks.material.opacity = Math.min(1, .1 + spd * 1.2);

      /* hero */
      var hs = kf(HK, t), s = hs[2] * SCL;
      hero.position.set(X * hs[0], Y * hs[1], 0); hero.scale.setScalar(Math.max(s, .0001));
      hero.rotation.y = t * .34 + (t < 3.2 ? t * .7 : 0); hero.rotation.x = -.16 + Math.sin(t * .5) * .08;
      ringA.rotation.z = t * .22; ringB.rotation.z = -t * .16;
      var tb = sm((t - 1.2) / 1.8); chrome.opacity = tb; ringMat.opacity = tb; wire.material.opacity = 1 - sm((t - 1.6) / 1.5) * .94; wire.scale.setScalar(1.004 + (1 - tb) * .05);
      hl.material.opacity = (.8 + Math.sin(t * .9) * .12) * sm((t - .6) / 1.6) * (s > .01 ? 1 : 0);
      if (t > EV_HIT) { var pu = Math.exp(-(t - EV_HIT) * 3); hl.material.opacity += pu * .5; rim.intensity = 34 + pu * 90; }
      var shk = t > EV_HIT ? Math.exp(-(t - EV_HIT) * 4) * .012 : 0;
      cam.position.x += Math.sin(t * 47) * shk; cam.position.y += Math.cos(t * 39) * shk;
      dust.rotation.y = t * .03; shell.rotation.y = -t * .1; shell.rotation.x = t * .06;
      floor.material.opacity = sm((t - .8) / 1.6) * (1 - sm((t - 20.4) / 1.2) * .4);
      envCyl.visible = t > 11.2 && t < 18.6; envCyl.material.opacity = .07 * sm((t - 11.4) / .8) * (1 - sm((t - 17.6) / .8)); envCyl.rotation.y = t * .03;
      sats.forEach(function (st, k) { var a = t * (.8 + k * .3) + k * 2.1, tl = .6 * k + .4; st.position.set(Math.cos(a) * 1.62, Math.sin(a) * 1.62 * Math.sin(tl), Math.sin(a) * 1.62 * Math.cos(tl)); });
      if (t > EV_HIT && !flared) { flared = true; elFlr.classList.remove("go"); void elFlr.offsetWidth; elFlr.classList.add("go"); } else if (t < EV_HIT - .5 && flared) { flared = false; }
      var hlt = t - EV_HIT;
      rings3.forEach(function (r, i) { var l = hlt - i * .16; if (l > 0 && l < 2.4) { r.visible = true; r.position.copy(hero.position); r.scale.setScalar(.4 + l * 9); r.material.opacity = (1 - l / 2.4) * .9; } else r.visible = false; });
      if (hlt > 0 && hlt < 2.7) {
        var bpa = bgeo.attributes.position.array, bk2 = hlt * (1 - hlt * .18);
        for (var b3 = 0; b3 < NB * 3; b3++) bpa[b3] = bdir[b3] * bk2;
        bgeo.attributes.position.needsUpdate = true; burst.position.copy(hero.position); burst.material.opacity = 1 - hlt / 2.7; burst.visible = true;
      } else burst.visible = false;

      /* bubbles */
      var bk = 1 - sm((t - 11) / .8);
      bub.position.set(X, Y, 0); bub.scale.setScalar(Math.max(bk * SCL, .0001)); bub.visible = t > 7.4 && bk > .002; bub.rotation.y = t * .22;
      bubs.forEach(function (sp, i) { var k = outBack((t - 7.5 - i * .035) / .75); sp.scale.setScalar(Math.max(sp.userData.sz * k, .0001)); });
      lineMat.opacity = .24 * sm((t - 8) / 1);

      /* wall */
      wall.visible = t > 11.2 && t < 18.6;
      var wk = 1 - sm((t - 17.6) / .8);
      wall.scale.setScalar(Math.max(wk, .0001));
      var act = -1;
      for (var i = 0; i < panels.length; i++) {
        var pnl = panels[i], d = t - pnl.at;
        var show = sm((t - 11.4 - i * .04) / .6), br = d < 0 ? .4 : (d < 1 ? 1 : .68);
        if (d >= 0) act = i;
        pnl.m.material.color.setScalar(br * show); pnl.m.material.opacity = show;
        pnl.gl.material.opacity = d >= 0 && d < 1 ? .6 * (1 - d) : 0;
        var sc = 1 + (d >= 0 && d < 1.2 ? .06 * sm(d / .3) * (1 - sm((d - .6) / .6)) : 0);
        pnl.g.scale.setScalar(sc);
        var pop = d >= 0 && d < 1.3 ? sm(d / .25) * (1 - sm((d - .7) / .6)) : 0, rr2 = 1 - .07 * pop;
        pnl.g.position.set(Math.sin(pnl.th) * WR * rr2, pnl.py, -Math.cos(pnl.th) * WR * rr2);
        var sp2 = d >= 0 && d < .9 ? d / .9 : -1;
        pnl.sw.material.opacity = sp2 >= 0 ? .4 * Math.sin(sp2 * Math.PI) : 0; pnl.sw.position.x = -PW / 2 + PW * sm(Math.max(sp2, 0));
      }

      renderer.render(scene, cam);
      blc.clearRect(0, 0, bl.width, bl.height); blc.drawImage(canvas, 0, 0, bl.width, bl.height);

      /* HTML layer */
      var si = 0; for (var q = 0; q < SC.length - 1; q++) if (t >= SC[q]) si = q;
      if (seekAgain) { lastSc = -1; lastP = -1; seekAgain = false; }
      if (si !== lastSc) {
        scs.forEach(function (el, k) { el.classList.toggle("on", k === si); el.setAttribute("aria-hidden", k === si ? "false" : "true"); });
        dots.forEach(function (b, k) { b.classList.toggle("on", k === si); });
        elTi.textContent = "Title: " + TITLES[si]; elSh.textContent = "Sheet 0" + (si + 1) + " / 06"; lastSc = si; curSc = si;
        elSw.classList.remove("go"); void elSw.offsetWidth; elSw.classList.add("go");
        if (fxReady) transitionFx(scs[si]); fxReady = true;
        if (si === 5) root.classList.add("end");
      }
      if (si === 0) {
        elCnt.textContent = ("00" + Math.round(sm(t / 3) * 100)).slice(-3);
        lns.forEach(function (l) { l.classList.toggle("on", t >= +l.dataset.t); });
      }
      if (si === 3 && act !== lastP && act >= 0) {
        lastP = act; var pr = P[act];
        elPi.textContent = "0" + (act + 1); elPn.textContent = pr.n; elPd.textContent = pr.d; elPs.textContent = pr.t + " · " + pr.s;
      }
      if (si === 4) {
        var p = 1 - Math.pow(1 - sm((t - 17.8) / 1.5), 3);
        strongs.forEach(function (el) { var v = parseFloat(el.dataset.n), dec = el.dataset.n.indexOf(".") > -1 ? 2 : 0; el.textContent = (v * p).toFixed(dec); });
      }
      var tm = (t * SPEED).toFixed(1).padStart(4, "0") + " / " + (DUR * SPEED).toFixed(1) + " s";
      if (tm !== lastTm) { elTm.textContent = tm; lastTm = tm; }
      var pct = t / DUR * 100;
      elPb.style.width = pct + "%";
      elSkF.style.width = pct + "%"; elSkH.style.left = pct + "%";
      elSk.setAttribute("aria-valuenow", Math.round(pct));
      if (si !== lastSi) { lastSi = si; elChap.textContent = TITLES[si]; }
      elPc.textContent = Math.round(pct) + "%";
      if (si === 5 && t > SC[5] + 1) { elRp.classList.add("on"); elCp.classList.add("on"); }
    }
    raf = requestAnimationFrame(frame);
  }
})();
