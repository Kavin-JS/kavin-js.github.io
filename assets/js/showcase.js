/* Kavin JS · Studio Showcase Suite (v82):
   1. Section 01: Dual Track — Interactive "On Track / Off Track" Split Showcase (#track)
   2. Section 03: Unified Selected Projects — 3D Cover-Flow Archive with Edition / Livery Tags + 3D Orbit (#work-cf)
   3. On-Demand Role Fit JD Matcher Dialog (⌘K, Recruiter Lens, Terminal 'fit') */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])).split('"').join("&quot;");
  const sfx = t => { if (window.__sfx) window.__sfx(t); };

  /* =======================================================================
     1. DUAL TRACK — INTERACTIVE "ON TRACK / OFF TRACK" SPLIT (#track)
        Zero rAF, zero WebGL, pure GPU-composited transitions -> locked 60 FPS!
     ======================================================================= */
  (() => {
    const grid = $("#dt-grid");
    const ctrl = $("#dt-ctrl");
    if (!grid) return;

    function setFocus(mode, silent) {
      grid.dataset.focus = mode;
      ctrl?.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.dt === mode ? "true" : "false"));
      if (!silent) sfx("click");
    }

    ctrl?.addEventListener("click", e => {
      const b = e.target.closest("button[data-dt]");
      if (b) setFocus(b.dataset.dt);
    });

    grid.querySelectorAll(".dt-card").forEach(card => {
      card.addEventListener("click", e => {
        if (e.target.closest("a, button")) return;
        const m = card.dataset.side;
        setFocus(grid.dataset.focus === m ? "split" : m);
      });
    });
  })();

  /* =======================================================================
     2. UNIFIED SELECTED PROJECTS (#work-cf) — Collector Edition / Livery Tags + 3D Cover-Flow
     ======================================================================= */
  (() => {
    const host = $("#work-cf");
    if (!host) return;

    const ALL_PROJECTS = [
      {
        idx: 0, n: "01", cat: "ai", era: "2026 · EDITION", livery: "HYBRID RRF", title: "RagForge", sub: "01 // FLAGSHIP SYSTEM · PYTHON", status: "Featured",
        desc: "Production-grade RAG pipeline combining hybrid sparse & dense retrieval with cross-encoder reranking and statistical evaluation.",
        bullets: [
          "Hybrid sparse (BM25) + dense vector retrieval fused via Reciprocal Rank Fusion",
          "Adaptive query routing and hierarchical summarization for long technical docs",
          "Statistical bootstrap evaluation framework tracking MRR@5 and faithfulness"
        ],
        tags: ["PYTHON", "HYBRID RAG", "RERANKING"], lab: "/work/ragforge.html", gh: "https://github.com/Kavin-JS/RagForge", tpl: "tpl0", light: false
      },
      {
        idx: 1, n: "02", cat: "ai", era: "2026 · V0.2", livery: "PGVECTOR", title: "AIKA", sub: "02 // MULTI-TENANT RAG · FASTAPI", status: "v0.2 Active",
        desc: "Modular FastAPI + pgvector knowledge platform with strict tenant isolation, Argon2id auth, Redis caching, and Dockerized milestones.",
        bullets: [
          "Request-scoped FastAPI dependency injection enforcing strict per-tenant isolation",
          "Argon2id password hashing + JWT auth + Redis sliding-window rate limits",
          "PostgreSQL pgvector embeddings with Docker Compose & Alembic migrations"
        ],
        tags: ["FASTAPI", "PGVECTOR", "DOCKER"], lab: "/work/aika.html", gh: "https://github.com/Kavin-JS/AIKA", tpl: "tpl1", light: true
      },
      {
        idx: 2, n: "03", cat: "ai", era: "2026 · FULL-STACK", livery: "VISION + LLM", title: "StyleMind AI", sub: "03 // VISION STYLIST · FULL-STACK", status: "In Development",
        desc: "Full-stack personal stylist pairing a PostgreSQL virtual wardrobe, pretrained CV garment tagging, and grounded LLM chat.",
        bullets: [
          "PostgreSQL relational wardrobe schema storing garment slots, seasons & HSL color",
          "Pretrained computer vision classifier auto-tags uploaded closet items",
          "Grounded LLM stylist recommends only owned garment IDs (zero hallucinated clothes)"
        ],
        tags: ["REACT", "FASTAPI", "VISION + LLM"], lab: "/work/stylemind.html", gh: "https://github.com/Kavin-JS/Shonowear-Ver4.0", tpl: "tpl2", light: false
      },
      {
        idx: 3, n: "04", cat: "sys", era: "2025 · EDGE", livery: "OFFLINE VOSK", title: "Voice Wake-Word", sub: "04 // OFFLINE REAL-TIME · VOSK", status: "Completed",
        desc: "100% offline wake-word detector built on Vosk and SoundDevice with live confidence telemetry and tunable ROC thresholds.",
        bullets: [
          "Zero-cloud real-time PCM audio streaming via SoundDevice + compact Vosk model",
          "Interactive threshold tuning balancing false accepts vs. wake responsiveness",
          "Clean callback trigger design ready for virtual LED or local MQTT hooks"
        ],
        tags: ["PYTHON", "VOSK ASR", "OFFLINE"], lab: "/work/voice.html", gh: "https://github.com/Kavin-JS/Voice-Wake-Word-System", tpl: "tpl3", light: true
      },
      {
        idx: 4, n: "05", cat: "ai", era: "2025 · ML", livery: "NEURAL EMBED", title: "Recommender", sub: "05 // DEEP LEARNING · ML", status: "Completed",
        desc: "Real-time recommendation engine fusing learned user-item embeddings with diversity and popularity re-ranking heuristics.",
        bullets: [
          "Collaborative filtering + learned latent embeddings trained on user interactions",
          "Popularity penalty and genre diversity re-ranker preventing echo-chamber lists",
          "Clean inference pipeline separating training loops from low-latency serving"
        ],
        tags: ["PYTHON", "DEEP LEARNING", "ML"], lab: "/work/recommender.html", gh: "https://github.com/Kavin-JS/Real-Time-Recommendation-System", tpl: "tpl4", light: false
      },
      {
        idx: 5, n: "06", cat: "cs", era: "2025 · FP", livery: "PURE EITHER", title: "TransportSense", sub: "06 // FUNCTIONAL TYPES · HASKELL", status: "Completed",
        desc: "Pure Haskell emission analytics rejecting malformed trips at the boundary via Either algebraic types and strict folds.",
        bullets: [
          "Algebraic sum types & Either TripError validation eliminate invalid states at parse",
          "Strict foldl' aggregation prevents lazy thunk space leaks on large transit logs",
          "Mode-swap counterfactual engine calculates exact CO₂ reductions per route"
        ],
        tags: ["HASKELL", "PURE FP", "TYPES"], lab: "/work/transportsense.html", gh: "https://github.com/Kavin-JS/TransportSense", tpl: "tpl5", light: true
      },
      {
        idx: 6, n: "07", cat: "sys", era: "2025 · IOT", livery: "3-NODE RSSI", title: "BLE Presence", sub: "07 // ESP32 CAPSTONE · IOT", status: "Capstone",
        desc: "Multi-node classroom presence verification fusing noisy BLE RSSI over Wi-Fi with 10-sample median smoothing and rule checks.",
        bullets: [
          "3-node ESP32 BLE scanner mesh streaming timestamped RSSI packets over Wi-Fi",
          "10-sample median filter + calibrated indoor path-loss (n≈2.4) tames 2.4 GHz jitter",
          "Multi-node rule engine (≥2 strong nodes + 8/10 consistency) blocks corridor leaks"
        ],
        tags: ["ESP32", "BLE RSSI", "TRILATERATION"], lab: "/work/ble.html", gh: "https://github.com/Kavin-JS/BLE-Classroom-Presence", tpl: "tpl6", light: false
      },
      {
        idx: 7, n: "08", cat: "cs", era: "2024–26 · CORE", livery: "MANUAL C", title: "DSA Practice", sub: "08 // CORE ALGORITHMS · PYTHON & C", status: "Ongoing",
        desc: "Daily algorithmic problem solving in Python and manual-memory C across sorting, binary search, trees, graphs, and DP.",
        bullets: [
          "Pattern-organized solutions across two pointers, monotonic stacks, graphs & DP",
          "Manual pointer implementations in C checked cleanly against memory leaks",
          "Interactive browser visualizer comparing sorting & LCS DP step-by-step"
        ],
        tags: ["PYTHON", "MANUAL C", "DSA"], lab: "/work/dsa.html", gh: "https://github.com/Kavin-JS?tab=repositories", tpl: "tpl7", light: true
      }
    ];

    let list = ALL_PROJECTS.slice();
    let pos = 0, target = 0, raf = 0, dragging = false, dMoved = 0, sx = 0, sp = 0, lastIdx = -1;
    let cards = [], stage, rng, cnt, detailEl;

    let a3Dlg = null, a3Inst = null;
    function openArchOrbit(projIdx) {
      if (!a3Dlg) {
        a3Dlg = document.createElement("dialog");
        a3Dlg.id = "a3-dlg"; a3Dlg.className = "tl"; a3Dlg.setAttribute("aria-label", "3D System Architecture Explorer");
        a3Dlg.innerHTML =
          `<div class="tlp a3-dlg-in">` +
            `<div class="tl-top"><span class="tl-live m"><i></i>3D System Architecture Orbit · Drag to Rotate</span><button class="x" type="button" aria-label="Close" data-a3x>×</button></div>` +
            `<div id="a3-dlg-stage" style="margin-top:16px"></div>` +
          `</div>`;
        document.body.append(a3Dlg);
        a3Dlg.addEventListener("click", e => { if (e.target === a3Dlg || e.target.closest("[data-a3x]")) a3Dlg.close(); });
      }
      a3Dlg.showModal ? a3Dlg.showModal() : a3Dlg.setAttribute("open", "");
      const st = $("#a3-dlg-stage");
      if (window.mountArch3D && st) {
        if (!a3Inst) {
          a3Inst = window.mountArch3D(st, { projectIndex: projIdx, switcher: true });
        } else {
          a3Inst.selectProject ? a3Inst.selectProject(projIdx) : (st.innerHTML = "", a3Inst = window.mountArch3D(st, { projectIndex: projIdx, switcher: true }));
          setTimeout(() => a3Inst && a3Inst.size && a3Inst.size(), 40);
        }
      }
      sfx("mode");
    }
    window.__openArchOrbit = openArchOrbit;

    function updateDetail(idx) {
      if (idx === lastIdx || !list[idx] || !detailEl) return;
      lastIdx = idx;
      const p = list[idx];
      detailEl.innerHTML =
        `<div class="cfd-head">` +
          `<div><span class="m cfd-k">${p.n} · ${esc(p.era)} · <b class="cfd-ed">${esc(p.livery)}</b></span><h3>${esc(p.title)}</h3></div>` +
          `<div class="cfd-acts">` +
            `<button type="button" class="cfd-3d m" id="cfd-orbit" data-pidx="${p.idx}">3D Architecture Orbit ✦</button>` +
            `<a class="cfd-lab" href="${p.lab}">Case study + lab →</a>` +
            `<a class="cfd-gh m" href="${p.gh}" target="_blank" rel="noopener">GitHub ↗</a>` +
          `</div>` +
        `</div>` +
        `<ul class="cfd-list">${p.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>`;
      detailEl.querySelector("#cfd-orbit")?.addEventListener("click", () => openArchOrbit(p.idx));
    }

    function layout() {
      const w = host.clientWidth || innerWidth;
      const compact = w < 720;
      const spreadX = compact ? Math.min(148, w * 0.34) : Math.min(268, Math.max(204, w * 0.22));
      const maxI = Math.max(0, list.length - 1);

      cards.forEach((c, i) => {
        const d = i - pos;
        const ad = Math.abs(d);
        const sign = d < 0 ? -1 : 1;
        const isActive = ad < 0.35;

        if (isActive && !dragging && Math.abs(d) < 0.01) {
          c.style.transform = "translate3d(0px,0px,0px)";
        } else {
          const tx = d * spreadX - sign * Math.max(0, ad - 1) * (compact ? 44 : 66);
          const tz = isActive ? 0 : (-155 - ad * 75);
          const ry = Math.max(-48, Math.min(48, -d * 30));
          const sc = isActive ? 1 : Math.max(0.74, 0.94 - ad * 0.08);
          c.style.transform = `translate3d(${tx.toFixed(1)}px,0px,${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        }
        const op = ad > 3.1 ? 0 : (isActive ? 1 : Math.max(0.28, 0.88 - ad * 0.22));
        c.style.opacity = op.toFixed(3);
        c.style.zIndex = String(isActive ? 60 : (45 - Math.round(ad * 10)));
        c.classList.toggle("active", isActive);
        c.style.pointerEvents = ad > 2.6 ? "none" : "auto";
      });

      const idx = Math.max(0, Math.min(maxI, Math.round(pos)));
      if (rng) {
        rng.max = String(maxI * 100);
        if (!dragging) rng.value = String(Math.round(pos * 100));
        rng.style.setProperty("--v", maxI ? ((pos / maxI) * 100).toFixed(1) + "%" : "0%");
      }
      if (cnt && list[idx]) {
        cnt.textContent = `← DRAG OR FLICK · ${String(idx + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")} · ${list[idx].title.toUpperCase()} · ${list[idx].livery} →`;
      }
      updateDetail(idx);
    }

    function tick() {
      raf = 0;
      if (!dragging) {
        const diff = target - pos;
        if (Math.abs(diff) < 0.002) { pos = target; layout(); return; }
        pos += diff * 0.18;
      }
      layout();
      if (dragging || Math.abs(target - pos) >= 0.002) raf = requestAnimationFrame(tick);
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };

    function goTo(i, silent) {
      const clamped = Math.max(0, Math.min(list.length - 1, i));
      const changed = clamped !== Math.round(target);
      target = clamped;
      if (changed && !silent) sfx("click");
      wake();
    }

    function renderDeck(filter) {
      list = filter === "all" ? ALL_PROJECTS.slice() : ALL_PROJECTS.filter(p => p.cat === filter);
      pos = 0; target = 0; lastIdx = -1;
      host.innerHTML =
        `<div class="cf-wrap">` +
          `<div class="cf-stage" id="cf-stage" tabindex="0" aria-label="3D Project Sleeve Carousel">` +
            list.map((s, i) => {
              const tpl = document.getElementById(s.tpl);
              return `<article class="cf-card${s.light ? " light" : ""}" data-ci="${i}">` +
                `<span class="cf-spine m" aria-hidden="true">${esc(s.title)}</span>` +
                `<div class="cf-top"><div><span class="cf-num">${s.n} · ${esc(s.title)}</span><small class="m">${esc(s.era)}</small></div><span class="cf-ed m">${esc(s.livery)}</span></div>` +
                `<div class="cf-viz">${tpl ? tpl.innerHTML : ""}</div>` +
                `<div class="cf-tags m">${s.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>` +
                `<p class="cf-desc">${esc(s.desc)}</p>` +
                `<div class="cf-acts"><a class="cf-cta" href="${s.lab}">Launch Lab →</a><a class="cf-gh m" href="${s.gh}" target="_blank" rel="noopener">GitHub ↗</a></div>` +
              `</article>`;
            }).join("") +
          `</div>` +
          `<div class="cf-ctrl">` +
            `<button type="button" class="cf-nav" id="cf-prev" aria-label="Previous project">←</button>` +
            `<div class="cf-scrub">` +
              `<input type="range" id="cf-rng" min="0" max="${Math.max(0, list.length - 1) * 100}" value="0" aria-label="Scrub through projects">` +
              `<span class="m" id="cf-cnt"></span>` +
            `</div>` +
            `<button type="button" class="cf-nav" id="cf-next" aria-label="Next project">→</button>` +
          `</div>` +
          `<div class="cf-detail" id="cf-detail" aria-live="polite"></div>` +
        `</div>`;

      stage = host.querySelector("#cf-stage");
      cards = [...host.querySelectorAll(".cf-card")];
      rng = host.querySelector("#cf-rng");
      cnt = host.querySelector("#cf-cnt");
      detailEl = host.querySelector("#cf-detail");

      let sy = 0, lockedAxis = 0;
      stage.addEventListener("pointerdown", e => {
        if (e.target.closest("a, button, input")) return;
        dragging = true; dMoved = 0; sx = e.clientX; sy = e.clientY; sp = pos;
        lockedAxis = e.pointerType === "touch" ? 0 : 1;
        if (lockedAxis === 1) { try { stage.setPointerCapture(e.pointerId); } catch (err) {} }
        wake();
      });
      stage.addEventListener("pointermove", e => {
        if (!dragging) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (lockedAxis === 0) {
          if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
          if (Math.abs(dy) > Math.abs(dx) * 1.1) { dragging = false; return; }
          lockedAxis = 1;
          try { stage.setPointerCapture(e.pointerId); } catch (err) {}
        }
        dMoved = Math.max(dMoved, Math.abs(dx));
        pos = Math.max(-0.3, Math.min(list.length - 0.7, sp - dx / (host.clientWidth < 640 ? 190 : 245)));
        target = pos;
        wake();
      });
      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        goTo(Math.round(pos));
      };
      stage.addEventListener("pointerup", endDrag);
      stage.addEventListener("pointercancel", endDrag);

      let wLock = 0;
      stage.addEventListener("wheel", e => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return;
        e.preventDefault();
        const now = performance.now();
        if (now - wLock < 260) return;
        wLock = now;
        goTo(Math.round(target) + (e.deltaX > 0 ? 1 : -1));
      }, { passive: false });

      cards.forEach((c, i) => c.addEventListener("click", e => {
        if (dMoved > 10) { dMoved = 0; return; }
        if (!c.classList.contains("active")) { e.preventDefault(); goTo(i); }
      }));

      rng?.addEventListener("input", () => { target = pos = (+rng.value) / 100; wake(); });
      rng?.addEventListener("change", () => goTo(Math.round(pos)));
      host.querySelector("#cf-prev")?.addEventListener("click", () => goTo(Math.round(target) - 1));
      host.querySelector("#cf-next")?.addEventListener("click", () => goTo(Math.round(target) + 1));
      stage.addEventListener("keydown", e => {
        if (e.key === "ArrowRight") { e.preventDefault(); goTo(Math.round(target) + 1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); goTo(Math.round(target) - 1); }
      });
      layout();
    }

    const wf = $("#wfilt");
    if (wf) wf.addEventListener("click", e => {
      const b = e.target.closest("button[data-f]");
      if (!b) return;
      wf.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      sfx("click");
      renderDeck(b.dataset.f);
    });

    addEventListener("resize", () => { if (cards.length) layout(); });
    renderDeck("all");
  })();

  /* =======================================================================
     3. ON-DEMAND ROLE FIT JD MATCHER DIALOG
     ======================================================================= */
  (() => {
    const PRESETS = {
      ai: "Python RAG LLM hybrid retrieval BM25 vector embeddings pgvector reranking evaluation OpenAI API computer vision recommender",
      backend: "Python FastAPI PostgreSQL REST APIs SQL Docker Redis authentication multi-tenant backend system design Linux Git",
      fullstack: "React JavaScript HTML CSS FastAPI Python PostgreSQL REST APIs Next.js Docker Git Linux full-stack",
      systems: "C C++ Python Java data structures algorithms operating systems DBMS computer networks Linux Git ESP32 embedded Haskell"
    };
    const SKILLS = [
      ["Python", ["python","py","fastapi","vosk"]],
      ["FastAPI", ["fastapi","api","apis","rest","backend"]],
      ["React / Next.js", ["react","next","nextjs","frontend","javascript","js","html","css"]],
      ["Hybrid RAG & LLMs", ["rag","llm","llms","retrieval","bm25","embedding","embeddings","rerank","openai","ai"]],
      ["PostgreSQL / pgvector", ["postgres","postgresql","pgvector","sql","mysql","database","dbms","vector"]],
      ["Docker & Redis", ["docker","container","redis","cache","caching","cloud"]],
      ["C / C++ / Java", ["c++","cpp","java","pointer","pointers","memory","oop"]],
      ["DSA & Core CS", ["dsa","algorithm","algorithms","os","operating","network","networks","system design"]],
      ["Linux & Git", ["linux","git","github","bash","cli","open source"]],
      ["CV & Recommenders", ["vision","cv","recommender","recommendation","ml","deep learning","neural"]],
      ["Embedded / Haskell", ["esp32","ble","iot","embedded","haskell","functional"]]
    ];
    const PROJS = [
      { n: "RagForge", u: "/work/ragforge.html", k: ["rag","llm","python","bm25","retrieval","rerank","vector","ai","search"] },
      { n: "AIKA", u: "/work/aika.html", k: ["fastapi","postgres","postgresql","pgvector","docker","redis","next","backend","api","auth","tenant","rag","sql"] },
      { n: "StyleMind AI", u: "/work/stylemind.html", k: ["react","fastapi","postgres","vision","cv","llm","full-stack","frontend","javascript","ai"] },
      { n: "Voice Wake-Word", u: "/work/voice.html", k: ["python","audio","speech","offline","vosk","systems"] },
      { n: "Real-Time Recommender", u: "/work/recommender.html", k: ["python","recommender","ml","deep learning","neural","ai"] },
      { n: "TransportSense", u: "/work/transportsense.html", k: ["haskell","functional","type","pipeline","data"] },
      { n: "BLE Classroom Presence", u: "/work/ble.html", k: ["esp32","ble","iot","embedded","network","c","c++"] },
      { n: "DSA Practice", u: "/work/dsa.html", k: ["dsa","algorithm","c","c++","java","python","memory","os","dbms"] }
    ];

    let dlg = null;
    function ensureDlg() {
      if (dlg) return dlg;
      dlg = document.createElement("dialog");
      dlg.id = "fit-dlg"; dlg.className = "tl"; dlg.setAttribute("aria-label", "Role Fit Analyzer");
      dlg.innerHTML =
        `<div class="tlp" style="max-width:860px">` +
          `<div class="tl-top"><span class="tl-live m"><i></i>Role Fit Matcher · Private In-Browser JD Scorer</span><button class="x" type="button" aria-label="Close" data-fx>×</button></div>` +
          `<div class="fd-grid">` +
            `<div class="fd-in"><div class="fd-p"><button type="button" class="act" data-fp="ai">AI / RAG</button><button type="button" data-fp="backend">Backend</button><button type="button" data-fp="fullstack">Full-Stack</button><button type="button" data-fp="systems">Systems</button></div><textarea id="fd-ta" rows="5" placeholder="Paste any internship job description or required stack…"></textarea></div>` +
            `<div class="fd-out" id="fd-out"></div>` +
          `</div>` +
        `</div>`;
      document.body.append(dlg);
      dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest("[data-fx]")) dlg.close(); });
      dlg.querySelectorAll("[data-fp]").forEach(b => b.addEventListener("click", () => {
        dlg.querySelectorAll("[data-fp]").forEach(x => x.classList.toggle("act", x === b));
        $("#fd-ta").value = PRESETS[b.dataset.fp];
        score();
      }));
      $("#fd-ta").addEventListener("input", score);
      return dlg;
    }

    function score() {
      const val = ($("#fd-ta")?.value || "").trim();
      const low = (" " + val.toLowerCase() + " ").replace(/[^a-z0-9+#./-]+/g, " ");
      const hits = [], adj = [];
      SKILLS.forEach(([lbl, ks]) => {
        const ok = ks.some(k => low.includes(" " + k + " ") || (k.length >= 4 && low.includes(k)));
        (ok ? hits : adj).push(lbl);
      });
      const pct = val.length < 4 ? 0 : Math.min(98, Math.max(46, Math.round(52 + hits.length * 7.5)));
      const top3 = PROJS.map(p => ({ p, c: p.k.filter(k => low.includes(k)).length })).sort((a, b) => b.c - a.c).slice(0, 3);
      $("#fd-out").innerHTML =
        `<div class="fd-head"><div class="fd-ring" style="--p:${pct}"><b>${pct}%</b></div><div class="fd-chips m">${hits.slice(0, 7).map(s => `<span class="ok">✓ ${esc(s)}</span>`).join("")}${adj.slice(0, 2).map(s => `<span>${esc(s)}</span>`).join("")}</div></div>` +
        `<div class="fd-links">${top3.map((x, i) => `<a href="${x.p.u}"><span>0${i + 1} · ${esc(x.p.n)}</span><b class="m">Open lab →</b></a>`).join("")}</div>`;
    }

    window.__openRoleFit = role => {
      const d = ensureDlg();
      const r = PRESETS[role] ? role : "ai";
      $("#fd-ta").value = PRESETS[r];
      d.querySelectorAll("[data-fp]").forEach(x => x.classList.toggle("act", x.dataset.fp === r));
      score();
      if (!d.open) d.showModal ? d.showModal() : d.setAttribute("open", "");
      sfx("mode");
    };
  })();

})();
