/* Interactive 3D Architecture Orbit Explorer powered by window.ARCH_DATA.
   Zero extra WebGL context overhead: custom 60fps 3D perspective + depth-sorted Canvas2D engine
   with drag-to-orbit inertia, scroll/button zoom, streaming luminous packets, and node inspector. */
(() => {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function mountArch3D(host, opts = {}) {
    const DATA = window.ARCH_DATA;
    if (!host || !DATA || !DATA.length) return null;

    let pIdx = Math.max(0, Math.min(DATA.length - 1, opts.projectIndex ?? 0));
    let showSwitcher = opts.switcher !== false;
    let rotY = -0.32, rotX = 0.22, velY = 0, velX = 0, zoom = 1.0;
    let autoRot = !RM, dragging = false, dMoved = 0, lx = 0, ly = 0;
    let selNode = -1, hovNode = -1, stepIdx = 0, lastStepAt = 0;
    let vis = true, raf = 0, W = 900, H = 460, dpr = 1;
    let projected = [];
    const getAcc = () => (getComputedStyle(document.documentElement).getPropertyValue("--lime").trim() || "#f4f2ee");
    const accRgba = (a) => { const raw = getAcc().replace("#", ""); const h = raw.length === 3 ? raw.split("").map(c => c + c).join("") : raw; const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); return `rgba(${Number.isFinite(r) ? r : 244},${Number.isFinite(g) ? g : 242},${Number.isFinite(b) ? b : 238},${a})`; };

    host.innerHTML = `
      <div class="a3-wrap">
        <div class="a3-top">
          ${showSwitcher ? `<div class="a3-tabs" role="tablist" aria-label="Select project architecture">${DATA.map((p, i) => `<button type="button" role="tab" data-p="${i}" aria-selected="${i === pIdx ? "true" : "false"}"><span>0${i + 1}</span>${p.t}</button>`).join("")}</div>` : `<div class="a3-title m"><strong>3D Orbit · ${DATA[pIdx].t}</strong><span>Drag to rotate · Click node to inspect</span></div>`}
          <div class="a3-tools">
            <button type="button" class="a3-btn m" data-act="auto" aria-pressed="${autoRot ? "true" : "false"}">${autoRot ? "Orbit: ON" : "Orbit: OFF"}</button>
            <button type="button" class="a3-btn m" data-act="zin" aria-label="Zoom in">+</button>
            <button type="button" class="a3-btn m" data-act="zout" aria-label="Zoom out">−</button>
            <button type="button" class="a3-btn m" data-act="reset">Reset</button>
          </div>
        </div>
        <div class="a3-stage">
          <canvas class="a3-cv" aria-label="Interactive 3D system architecture"></canvas>
          <div class="a3-hud-tl m"><span class="a3-pill" id="a3-status"></span><span class="a3-coords" id="a3-ang">YAW -18° · PITCH 13°</span></div>
          <div class="a3-hud-tr m">Drag to orbit · Click any node</div>
          <div class="a3-card" id="a3-card">
            <span class="m a3-ck" id="a3-ck"></span>
            <h4 id="a3-ct"></h4>
            <p id="a3-cd"></p>
            <div class="a3-cacts" id="a3-cacts"></div>
          </div>
        </div>
        <div class="a3-foot">
          <button type="button" class="rb" data-act="prev" aria-label="Previous flow step">‹</button>
          <p class="a3-step" id="a3-step"></p>
          <button type="button" class="rb" data-act="next" aria-label="Next flow step">›</button>
        </div>
      </div>`;

    const cv = host.querySelector(".a3-cv"), ctx = cv.getContext("2d");
    const elStatus = host.querySelector("#a3-status"), elAng = host.querySelector("#a3-ang");
    const elCk = host.querySelector("#a3-ck"), elCt = host.querySelector("#a3-ct"), elCd = host.querySelector("#a3-cd"), elCacts = host.querySelector("#a3-cacts");
    const elStep = host.querySelector("#a3-step");

    function cur() { return DATA[pIdx]; }

    function updateInspector() {
      const p = cur();
      elStatus.textContent = `0${pIdx + 1} · ${p.k}`;
      if (selNode >= 0 && p.n[selNode]) {
        const n = p.n[selNode];
        elCk.textContent = `${n[6]}${n[8] ? " · planned" : ""} · node 0${selNode + 1}`;
        elCt.textContent = n[0];
        elCd.textContent = n[7];
      } else {
        elCk.textContent = `System Overview · ${p.n.length} modules · ${p.e.length} data flows`;
        elCt.textContent = p.t;
        elCd.textContent = p.d;
      }
      elCacts.innerHTML = showSwitcher
        ? `<a class="lk" href="${p.cs}">Case study + lab →</a>${p.u ? `<a class="lk ghost" href="${p.u}" target="_blank" rel="noopener">GitHub ↗</a>` : ""}`
        : `<span class="m" style="color:var(--mut)">Click any 3D node to inspect connections</span>`;
      const e = p.e[stepIdx % p.e.length];
      elStep.textContent = `Flow ${stepIdx + 1} / ${p.e.length} · ${e[2]}`;
    }

    function selectProject(idx) {
      pIdx = idx; selNode = -1; hovNode = -1; stepIdx = 0; lastStepAt = performance.now();
      velY = 0.06;
      host.querySelectorAll(".a3-tabs button").forEach((b, i) => b.setAttribute("aria-selected", i === pIdx ? "true" : "false"));
      updateInspector();
      if (window.__sfx) window.__sfx("click");
      wake();
    }

    function size() {
      dpr = Math.min(devicePixelRatio || 1, 1.25);
      const r = cv.getBoundingClientRect();
      W = Math.max(300, Math.round(r.width));
      H = Math.max(320, Math.round(r.height));
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    }

    function project3D(x, y, z) {
      const cy = Math.cos(rotY), sy = Math.sin(rotY);
      const cx = Math.cos(rotX), sx = Math.sin(rotX);
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;
      const camZ = 6.2 / zoom;
      const fov = Math.min(W, H) * 0.88;
      const sc = fov / Math.max(1.2, camZ - z2);
      return { sx: W * 0.5 + x1 * sc, sy: H * 0.48 - y2 * sc, z: z2, sc };
    }

    function draw(now) {
      raf = 0;
      if (!vis || document.hidden) return;
      const t = now / 1000;
      const p = cur();

      if (!dragging) {
        if (autoRot) rotY += 0.0042;
        rotY += velY; rotX = Math.max(-1.05, Math.min(1.05, rotX + velX));
        velY *= 0.93; velX *= 0.91;
      }
      if (!RM && now - lastStepAt > 2400) {
        lastStepAt = now;
        stepIdx = (stepIdx + 1) % p.e.length;
        elStep.textContent = `Flow ${stepIdx + 1} / ${p.e.length} · ${p.e[stepIdx][2]}`;
      }

      const yawDeg = Math.round(((rotY * 180 / Math.PI) % 360 + 360) % 360);
      const pitDeg = Math.round(rotX * 180 / Math.PI);
      if (elAng) elAng.textContent = `YAW ${String(yawDeg).padStart(3, "0")}° · PITCH ${pitDeg >= 0 ? "+" : ""}${pitDeg}° · ${(zoom * 100).toFixed(0)}%`;

      ctx.clearRect(0, 0, W, H);

      /* Perspective 3D ground grid plane */
      ctx.save();
      ctx.lineWidth = 1;
      const GY = -1.65;
      for (let g = -3; g <= 3; g += 0.75) {
        const a1 = project3D(g, GY, -2.5), a2 = project3D(g, GY, 2.5);
        const b1 = project3D(-3, GY, g), b2 = project3D(3, GY, g);
        ctx.strokeStyle = Math.abs(g) < 0.01 ? accRgba(.18) : "rgba(242,242,238,.06)";
        ctx.beginPath(); ctx.moveTo(a1.sx, a1.sy); ctx.lineTo(a2.sx, a2.sy); ctx.stroke();
        if (Math.abs(g) <= 2.5) {
          ctx.beginPath(); ctx.moveTo(b1.sx, b1.sy); ctx.lineTo(b2.sx, b2.sy); ctx.stroke();
        }
      }
      ctx.restore();

      /* Project all nodes with subtle breathing float */
      projected = p.n.map((n, i) => {
        const bob = RM ? 0 : Math.sin(t * 1.4 + i * 0.9) * 0.045;
        const pr = project3D(n[1], n[2] + bob, n[3]);
        const rPx = Math.max(15, n[4] * pr.sc * 0.62);
        return { i, n, ...pr, rPx };
      });

      /* Draw 3D edges + animated luminous packets */
      const activeEdge = stepIdx % p.e.length;
      p.e.forEach((e, ei) => {
        const a = projected[e[0]], b = projected[e[1]];
        if (!a || !b) return;
        const isStep = ei === activeEdge;
        const touchesSel = selNode >= 0 && (e[0] === selNode || e[1] === selNode);
        const hot = isStep || touchesSel;

        const mx = (a.sx + b.sx) * 0.5, my = (a.sy + b.sy) * 0.5 - (hot ? 16 : 8);
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.quadraticCurveTo(mx, my, b.sx, b.sy);
        ctx.strokeStyle = hot ? accRgba(.78) : "rgba(242,242,238,.2)";
        ctx.lineWidth = hot ? 2.2 : 1.1;
        if (p.n[e[0]][8] || p.n[e[1]][8]) ctx.setLineDash([4, 5]);
        else ctx.setLineDash([]);
        ctx.stroke();
        ctx.setLineDash([]);

        /* Traveling signal packet */
        if (!RM) {
          const u = (t * (hot ? 0.95 : 0.42) + ei * 0.27) % 1;
          const px = (1 - u) * (1 - u) * a.sx + 2 * (1 - u) * u * mx + u * u * b.sx;
          const py = (1 - u) * (1 - u) * a.sy + 2 * (1 - u) * u * my + u * u * b.sy;
          ctx.beginPath();
          ctx.arc(px, py, hot ? 4.2 : 2.2, 0, Math.PI * 2);
          ctx.fillStyle = hot ? getAcc() : "rgba(242,242,238,.5)";
          if (hot) { ctx.shadowColor = getAcc(); ctx.shadowBlur = 12; }
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      /* Depth-sort nodes back-to-front */
      const sorted = projected.slice().sort((a, b) => a.z - b.z);
      const ae = p.e[activeEdge];

      for (const nd of sorted) {
        const isSel = nd.i === selNode;
        const isHov = nd.i === hovNode;
        const isFlow = ae && (nd.i === ae[0] || nd.i === ae[1]);
        const planned = !!nd.n[8];
        const depthAlpha = Math.max(0.45, Math.min(1, (nd.z + 2.8) / 4.2));
        const r = nd.rPx * (isSel ? 1.14 : isHov ? 1.08 : 1);

        /* Ground shadow drop line */
        const gnd = project3D(nd.n[1], GY, nd.n[3]);
        ctx.strokeStyle = isSel || isFlow ? accRgba(.22) : "rgba(242,242,238,.07)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(nd.sx, nd.sy + r); ctx.lineTo(gnd.sx, gnd.sy); ctx.stroke();
        ctx.fillStyle = isSel || isFlow ? accRgba(.35) : "rgba(242,242,238,.12)";
        ctx.beginPath(); ctx.ellipse(gnd.sx, gnd.sy, 6, 2.5, 0, 0, Math.PI * 2); ctx.fill();

        /* Outer pulsing halo on active/selected node */
        if (isSel || isFlow || isHov) {
          ctx.beginPath();
          ctx.arc(nd.sx, nd.sy, r + 6 + Math.sin(t * 3.5 + nd.i) * 2.5, 0, Math.PI * 2);
          ctx.strokeStyle = isSel ? accRgba(.85) : accRgba(.36);
          ctx.lineWidth = isSel ? 2 : 1.2;
          ctx.stroke();
        }

        /* Volumetric sphere or rounded hardware cube */
        ctx.save();
        ctx.globalAlpha = planned ? depthAlpha * 0.58 : depthAlpha;
        const grad = ctx.createRadialGradient(nd.sx - r * 0.35, nd.sy - r * 0.35, r * 0.12, nd.sx, nd.sy, r * 1.15);
        if (isSel) {
          grad.addColorStop(0, "#ffffff"); grad.addColorStop(0.55, getAcc()); grad.addColorStop(1, accRgba(0.32));
        } else if (isFlow) {
          grad.addColorStop(0, accRgba(0.30)); grad.addColorStop(0.65, "#171a22"); grad.addColorStop(1, "#0b0c0f");
        } else {
          grad.addColorStop(0, "#2b2f3c"); grad.addColorStop(0.65, "#151720"); grad.addColorStop(1, "#090a0e");
        }

        ctx.beginPath();
        if (nd.n[5]) {
          /* Rounded hardware block for data stores / indexes */
          const s = r * 1.65, cr = Math.max(5, r * 0.34);
          const bx = nd.sx - s / 2, by = nd.sy - s / 2;
          ctx.roundRect ? ctx.roundRect(bx, by, s, s, cr) : ctx.rect(bx, by, s, s);
        } else {
          ctx.arc(nd.sx, nd.sy, r, 0, Math.PI * 2);
        }
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = isSel || isFlow || isHov ? 2 : 1.2;
        ctx.strokeStyle = isSel ? "#ffffff" : (isFlow || isHov) ? getAcc() : "rgba(242,242,238,.45)";
        if (planned) ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        /* Center role glyph */
        ctx.fillStyle = isSel ? "#08080b" : (isFlow ? getAcc() : "rgba(242,242,238,.78)");
        ctx.font = `700 ${Math.max(8, Math.round(r * 0.34))}px "JetBrains Mono",monospace`;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(nd.n[6].slice(0, 4).toUpperCase(), nd.sx, nd.sy);

        /* Crisp floating label beneath node */
        ctx.font = `600 ${Math.max(9.5, Math.round(10.5 * Math.min(1.15, depthAlpha + 0.15)))}px "JetBrains Mono",monospace`;
        ctx.fillStyle = isSel || isFlow ? getAcc() : "#f2f2ee";
        ctx.fillText(nd.n[0].toUpperCase(), nd.sx, nd.sy + r + 15);
        ctx.restore();
      }

      if (!RM) raf = requestAnimationFrame(draw);
    }

    function wake() { if (!raf && vis && !document.hidden) raf = requestAnimationFrame(draw); }

    function hitNode(x, y) {
      for (let i = projected.length - 1; i >= 0; i--) {
        const nd = projected[i];
        if (Math.hypot(x - nd.sx, y - nd.sy) <= nd.rPx + 8) return nd.i;
      }
      return -1;
    }

    cv.addEventListener("pointerdown", e => {
      dragging = true; dMoved = 0; lx = e.clientX; ly = e.clientY;
      try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    });
    cv.addEventListener("pointermove", e => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (dragging) {
        const dx = e.clientX - lx, dy = e.clientY - ly;
        lx = e.clientX; ly = e.clientY;
        dMoved += Math.abs(dx) + Math.abs(dy);
        velY = dx * 0.0085; velX = dy * 0.007;
        rotY += velY; rotX = Math.max(-1.05, Math.min(1.05, rotX + velX));
        wake();
      } else {
        const h = hitNode(x, y);
        if (h !== hovNode) { hovNode = h; cv.style.cursor = h >= 0 ? "pointer" : "grab"; if (RM) draw(performance.now()); }
      }
    });
    cv.addEventListener("pointerup", e => {
      if (!dragging) return;
      dragging = false;
      if (dMoved < 8) {
        const r = cv.getBoundingClientRect();
        const hit = hitNode(e.clientX - r.left, e.clientY - r.top);
        selNode = hit === selNode ? -1 : hit;
        updateInspector();
        if (window.__sfx) window.__sfx(hit >= 0 ? "click" : "hover");
        if (RM) draw(performance.now()); else wake();
      }
    });
    cv.addEventListener("pointercancel", () => { dragging = false; });

    host.addEventListener("click", e => {
      const tb = e.target.closest(".a3-tabs button[data-p]");
      if (tb) { selectProject(+tb.dataset.p); return; }
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (!act) return;
      const p = cur();
      if (act === "auto") {
        autoRot = !autoRot;
        const b = host.querySelector('[data-act="auto"]');
        b.setAttribute("aria-pressed", autoRot ? "true" : "false");
        b.textContent = autoRot ? "Orbit: ON" : "Orbit: OFF";
        wake();
      } else if (act === "zin") { zoom = Math.min(1.45, zoom + 0.15); wake(); }
      else if (act === "zout") { zoom = Math.max(0.7, zoom - 0.15); wake(); }
      else if (act === "reset") { rotY = -0.32; rotX = 0.22; zoom = 1; selNode = -1; updateInspector(); wake(); }
      else if (act === "prev") { stepIdx = (stepIdx - 1 + p.e.length) % p.e.length; lastStepAt = performance.now(); updateInspector(); wake(); }
      else if (act === "next") { stepIdx = (stepIdx + 1) % p.e.length; lastStepAt = performance.now(); updateInspector(); wake(); }
    });


    addEventListener("kjs:accent", () => { if (RM) draw(performance.now()); else wake(); });
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) wake(); }, { threshold: 0.05 }).observe(host);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && vis) wake(); });
    addEventListener("resize", size);
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(size).observe(cv);

    updateInspector();
    size();
    wake();
    return { size, selectProject };
  }

  window.mountArch3D = mountArch3D;

  /* Modal launcher for Home Project Deck (`3D Orbit` buttons) */
  let dlg = null, inst = null;
  function closeArch3D() {
    if (!dlg) return;
    if (typeof dlg.close === "function" && dlg.open) dlg.close();
    else dlg.removeAttribute("open");
  }
  function openArch3D(projectIndex = 0) {
    if (!window.ARCH_DATA || !window.ARCH_DATA.length) return;
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.className = "a3-modal";
      dlg.setAttribute("aria-label", "3D System Architecture Explorer");
      dlg.innerHTML = `<div class="a3-box"><div class="a3-hd"><b>3D Architecture Orbit</b><button type="button" class="kjs-dlg-x" data-a3-close aria-label="Close 3D Orbit">×</button></div><div class="a3-host"></div></div>`;
      document.body.append(dlg);
      dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest("[data-a3-close]")) closeArch3D(); });
      inst = mountArch3D(dlg.querySelector(".a3-host"), { projectIndex, switcher: true });
    }
    if (typeof dlg.showModal === "function") {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute("open", "");
    }
    if (inst) {
      inst.selectProject(Math.max(0, Math.min(window.ARCH_DATA.length - 1, projectIndex)));
      requestAnimationFrame(() => inst.size());
      setTimeout(() => inst.size(), 90);
    }
  }
  window.openArch3D = openArch3D;
  window.closeArch3D = closeArch3D;
})();

