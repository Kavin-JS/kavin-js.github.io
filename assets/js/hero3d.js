/* Hero 3D stage: iridescent chrome knot, inner wire cage, orbital rings & lime satellites, 48-tick architectural reticle, pointer rim light. */
(() => {
  const cv = document.getElementById("gl");
  const hero = document.querySelector(".hero");
  if (!cv || !hero || !HTMLCanvasElement.prototype.getContext) return;
  const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const slowNet = navigator.connection && (navigator.connection.saveData || /^(slow-)?2g$/.test(navigator.connection.effectiveType || ""));
  if (rm || slowNet) { cv.remove(); return; }
  const getAccentHex = () => (getComputedStyle(document.documentElement).getPropertyValue("--lime").trim() || "#c4cbd6");
  const getAcc2Hex = () => (getComputedStyle(document.documentElement).getPropertyValue("--acc2").trim() || "#4d7dff");
  let accentHex = getAccentHex();
  let acc2Hex = getAcc2Hex();
  const getAccKey = () => {
    const k = document.documentElement.dataset.acc || "studio";
    if (k === "studio") return document.documentElement.dataset.th === "dark" ? "swiss" : "titanium";
    return k;
  };
  const isLightHero = () => false;
  const hexToRgb = h => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map(c => c + c).join(""); return [parseInt(h.slice(0, 2), 16) || 212, parseInt(h.slice(2, 4), 16) || 255, parseInt(h.slice(4, 6), 16) || 58]; };
  let LIME = parseInt(accentHex.replace("#", ""), 16) || 0xd4ff3a;


  /* Mobile & 4GB-RAM Instant Canvas2D 3D Engine (0 KB Three.js download, ~2 MB RAM, 60 FPS) */
  function startLite2D() {
    const ctx = cv.getContext("2d");
    if (!ctx) { cv.remove(); return; }
    let W = 1, H = 1, curForm = 0, curMat = 0, locked = false, lockAt = 0;
    let visible = true, running = !document.hidden, raf = 0, t0 = performance.now(), burstAt = -10;
    const MAT_NAMES = ["Chrome", "Wire HUD", "Obsidian"];
    let rgb = hexToRgb(accentHex);

    /* Precompute 4 lightweight 3D point/wire geometries */
    const KN = 72, KNOT = [];
    for (let i = 0; i < KN; i++) {
      const u = (i / KN) * Math.PI * 2, r = Math.cos(3 * u) + 2.2;
      KNOT.push([r * Math.cos(2 * u) * .52, r * Math.sin(2 * u) * .52, -Math.sin(3 * u) * .85]);
    }
    const PHI = (1 + Math.sqrt(5)) / 2;
    const ICO_V = [
      [-1,PHI,0],[1,PHI,0],[-1,-PHI,0],[1,-PHI,0],[0,-1,PHI],[0,1,PHI],
      [0,-1,-PHI],[0,1,-PHI],[PHI,0,-1],[PHI,0,1],[-PHI,0,-1],[-PHI,0,1]
    ].map(v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0]/l*1.4, v[1]/l*1.4, v[2]/l*1.4]; });
    const ICO_E = [];
    for (let i = 0; i < ICO_V.length; i++) for (let j = i + 1; j < ICO_V.length; j++) {
      if (Math.hypot(ICO_V[i][0]-ICO_V[j][0], ICO_V[i][1]-ICO_V[j][1], ICO_V[i][2]-ICO_V[j][2]) < 1.55) ICO_E.push([i, j]);
    }
    const GAL = Array.from({ length: 160 }, (_, i) => {
      const arm = i % 3, rad = Math.pow(Math.random(), .65) * 1.75;
      const ang = rad * 2.8 + (arm * Math.PI * 2 / 3) + (Math.random() - .5) * .4;
      return [Math.cos(ang) * rad, (Math.random() - .5) * .25, Math.sin(ang) * rad, i % 2 === 0];
    });
    const DUST = Array.from({ length: 60 }, (_, i) => [
      (Math.random() - .5) * 4.2, (Math.random() - .5) * 3.4, (Math.random() - .5) * 2.2, i % 3 !== 0
    ]);

    function size() {
      const r = hero.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      cv.width = W; cv.height = H;
    }
    size();
    let st; addEventListener("resize", () => { clearTimeout(st); st = setTimeout(size, 180); });

    function proj(x, y, z, ry, rx, sc, cx, cy) {
      const cy1 = Math.cos(ry), sy1 = Math.sin(ry), cx1 = Math.cos(rx), sx1 = Math.sin(rx);
      const x1 = x * cy1 - z * sy1, z1 = x * sy1 + z * cy1;
      const y2 = y * cx1 - z1 * sx1, z2 = y * sx1 + z1 * cx1;
      const f = (Math.min(W, H) * .42 * sc) / Math.max(1.2, 4.6 - z2);
      return [cx + x1 * f, cy - y2 * f, z2, f];
    }

    function drawOne(now) {
      ctx.clearRect(0, 0, W, H);
      const t = (now - t0) / 1000;
      const phone = W < 600;
      const cx = phone ? W * .62 : W * .55;
      const cy = phone ? H * .26 : H * .36;
      const sc = phone ? .62 : .84;
      const [rC, gC, bC] = rgb;
      const [r2, g2, b2] = hexToRgb(acc2Hex);
      const accKey = getAccKey();
      const lightH = isLightHero();
      const isWire = curMat === 1 || (lightH && accKey === "swiss" && curMat === 0);
      const isObs = curMat === 2;

      /* Subtle radial glow only on dark heroes (Swiss editorial hero stays crisp archival paper) */
      if (!lightH) {
        const radG = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.min(W, H) * .42);
        const glowAl = accKey === "titanium" ? .12 : .20;
        radG.addColorStop(0, `rgba(${rC},${gC},${bC},${glowAl})`);
        radG.addColorStop(.55, `rgba(${r2},${g2},${b2},.07)`);
        radG.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = radG;
        ctx.beginPath(); ctx.arc(cx, cy, Math.min(W, H) * .42, 0, Math.PI * 2); ctx.fill();
      }

      /* Dust particles + burst expansion */
      const bAge = t - burstAt;
      const bSc = (bAge >= 0 && bAge < 1.6) ? (1 + Math.sin((bAge / 1.6) * Math.PI) * 1.15) : 1;
      for (let i = 0; i < DUST.length; i++) {
        const d = DUST[i];
        const p = proj(d[0] * bSc, d[1] * bSc, d[2] * bSc, -t * .08, .12, sc, cx, cy);
        ctx.fillStyle = lightH ? (d[3] ? (accKey === "swiss" ? "rgba(212,40,27,.45)" : "rgba(6,6,8,.35)") : "rgba(6,6,8,.18)") : (d[3] ? `rgba(${rC},${gC},${bC},.55)` : "rgba(243,242,237,.35)");
        ctx.fillRect(p[0], p[1], 2, 2);
      }

      const ry = t * .42, rx = -.18 + Math.sin(t * .35) * .16;
      if (curForm === 0) {
        const segs = [];
        for (let i = 0; i < KN; i++) {
          const a = KNOT[i], b = KNOT[(i + 1) % KN];
          const pa = proj(a[0], a[1], a[2], ry, rx, sc, cx, cy);
          const pb = proj(b[0], b[1], b[2], ry, rx, sc, cx, cy);
          segs.push([pa[0], pa[1], pb[0], pb[1], (pa[2] + pb[2]) * .5, pa[3]]);
        }
        segs.sort((u, v) => u[4] - v[4]);
        ctx.lineCap = "round";
        for (let i = 0; i < segs.length; i++) {
          const s = segs[i], dp = Math.max(0, Math.min(1, (s[4] + 2) / 4));
          const lw = Math.max(2, (3.5 + dp * 9.5) * (s[5] / 120));
          if (isWire) {
            ctx.strokeStyle = lightH && accKey === "swiss" ? `rgba(212,40,27,${(.32 + dp * .64).toFixed(2)})` : (lightH ? `rgba(6,6,8,${(.28 + dp * .62).toFixed(2)})` : `rgba(${rC},${gC},${bC},${(.25 + dp * .65).toFixed(2)})`);
            ctx.lineWidth = lightH ? 1.5 : 1.4;
          } else {
            const baseV = isObs ? Math.round(14 + dp * 48) : (lightH ? Math.round(35 + dp * 155) : Math.round(45 + dp * 145));
            ctx.strokeStyle = `rgba(${baseV},${baseV + 2},${baseV + 8},${(.48 + dp * .5).toFixed(2)})`;
            ctx.lineWidth = lw;
          }
          ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke();
          if (!isWire && dp > .42) {
            const rimCol = accKey === "titanium" ? "232,236,242" : `${rC},${gC},${bC}`;
            ctx.strokeStyle = `rgba(${rimCol},${((dp - .42) * 1.15).toFixed(2)})`;
            ctx.lineWidth = Math.max(1.1, lw * .26);
            ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke();
          }
        }
        /* Orbital ring */
        ctx.strokeStyle = `rgba(${rC},${gC},${bC},.36)`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let j = 0; j <= 48; j++) {
          const ang = (j / 48) * Math.PI * 2;
          const p = proj(Math.cos(ang) * 1.65, Math.sin(ang) * .45, Math.sin(ang) * 1.65, ry * .7, rx + .4, sc, cx, cy);
          j === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]);
        }
        ctx.stroke();
      } else if (curForm === 1) {
        const pts = ICO_V.map(v => proj(v[0], v[1], v[2], ry * 1.1, rx * 1.2, sc, cx, cy));
        ctx.strokeStyle = `rgba(${rC},${gC},${bC},.58)`; ctx.lineWidth = 1.3;
        ctx.beginPath();
        for (const [a, b] of ICO_E) { ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); }
        ctx.stroke();
        ctx.fillStyle = accentHex;
        for (const p of pts) { ctx.beginPath(); ctx.arc(p[0], p[1], 3.2, 0, Math.PI * 2); ctx.fill(); }
      } else if (curForm === 2) {
        [1.45, 1.1, .76].forEach((rad, idx) => {
          ctx.strokeStyle = idx === 1 ? "rgba(243,242,237,.65)" : `rgba(${rC},${gC},${bC},.75)`;
          ctx.lineWidth = 2.6 - idx * .4;
          ctx.beginPath();
          for (let j = 0; j <= 48; j++) {
            const ang = (j / 48) * Math.PI * 2;
            const p = proj(Math.cos(ang) * rad, Math.sin(ang) * rad, 0, ry * (idx % 2 ? -1.4 : 1.1) + idx, rx + t * .45 * (idx + 1) * .4, sc, cx, cy);
            j === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]);
          }
          ctx.stroke();
        });
      } else {
        for (let i = 0; i < GAL.length; i++) {
          const g = GAL[i];
          const p = proj(g[0], g[1], g[2], ry * .8, .55, sc, cx, cy);
          ctx.fillStyle = g[3] ? `rgba(${rC},${gC},${bC},.85)` : "rgba(243,242,237,.65)";
          ctx.fillRect(p[0], p[1], 2.2, 2.2);
        }
      }

      if (bAge >= 0 && bAge < 1.2) {
        ctx.strokeStyle = `rgba(${rC},${gC},${bC},${((1 - bAge / 1.2) * .75).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, 24 + bAge * Math.min(W, H) * .5, 0, Math.PI * 2); ctx.stroke();
      }
    }

    const wake = () => { if (!raf && visible && running && !locked) raf = requestAnimationFrame(loop); };
    function loop(now) { raf = 0; if (!visible || !running || locked) return; drawOne(now); wake(); }

    const modeBtns = [...document.querySelectorAll("#hero-modes button[data-m]")];
    const matBtn = document.getElementById("hero-mat");
    const burstBtn = document.getElementById("hero-burst");
    const lockBtn = document.getElementById("hero-lock");

    function setForm(idx) {
      curForm = Math.max(0, Math.min(3, idx));
      modeBtns.forEach((b, i) => b.setAttribute("aria-pressed", i === curForm ? "true" : "false"));
      if (locked) drawOne(lockAt);
      if (window.__sfx) window.__sfx("mode");
    }
    modeBtns.forEach(b => b.addEventListener("click", e => { e.stopPropagation(); setForm(+b.dataset.m); }));
    if (matBtn) matBtn.addEventListener("click", e => {
      e.stopPropagation(); curMat = (curMat + 1) % 3;
      matBtn.textContent = "Finish: " + MAT_NAMES[curMat];
      if (locked) drawOne(lockAt);
      if (window.__sfx) window.__sfx("mode");
    });
    function triggerBurst() {
      burstAt = (performance.now() - t0) / 1000;
      if (locked) toggleLock();
      if (window.__sfx) window.__sfx("chime");
    }
    if (burstBtn) burstBtn.addEventListener("click", e => { e.stopPropagation(); triggerBurst(); });
    function toggleLock() {
      locked = !locked;
      if (locked) { lockAt = performance.now(); cancelAnimationFrame(raf); raf = 0; }
      else { t0 += performance.now() - lockAt; wake(); }
      if (lockBtn) { lockBtn.setAttribute("aria-pressed", locked ? "true" : "false"); lockBtn.textContent = locked ? "Locked ◉" : "Lock ⏸"; }
      if (window.__sfx) window.__sfx("click");
    }
    if (lockBtn) lockBtn.addEventListener("click", e => { e.stopPropagation(); toggleLock(); });
    window.__heroBurst = triggerBurst;
    window.__heroLock = toggleLock;

    addEventListener("kjs:accent", e => {
      accentHex = (e.detail && e.detail.hex) || getAccentHex();
      acc2Hex = (e.detail && e.detail.acc2) || getAcc2Hex();
      rgb = hexToRgb(accentHex);
      if (locked) drawOne(lockAt);
    });
    new MutationObserver(() => { if (locked) drawOne(lockAt); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-th", "data-acc"] });
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) wake(); }).observe(hero);
    document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running) wake(); });
    drawOne(performance.now());
    wake();
  }

  let THREE, renderer;
  const isLiteDevice = innerWidth < 768 || (navigator.deviceMemory && navigator.deviceMemory <= 4);
  const boot = async () => {
    if (isLiteDevice) { startLite2D(); return; }
    try { THREE = await import("../vendor/three.module.min.js"); } catch (e) { startLite2D(); return; }
    try {
      const lowP = innerWidth < 860 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
      renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: !lowP, alpha: true, powerPreference: lowP ? "default" : "high-performance" });
    } catch (e) { startLite2D(); return; }
    try { start(); } catch (e) { startLite2D(); }
  };
  const deferBoot = () => {
    if ("requestIdleCallback" in window) requestIdleCallback(() => boot(), { timeout: 400 });
    else setTimeout(boot, 40);
  };
  if (window.__intro && window.__intro.active) {
    document.addEventListener("intro:reveal", deferBoot, { once: true });
  } else {
    deferBoot();
  }

  function haloTexture(hex = accentHex) {
    const [r, gr, b] = hexToRgb(hex);
    const lowMem = (navigator.deviceMemory && navigator.deviceMemory <= 4) || innerWidth < 860;
    const S = lowMem ? 128 : 256, H = S / 2;
    const c = document.createElement("canvas");
    c.width = c.height = S;
    const g = c.getContext("2d");
    const rad = g.createRadialGradient(H, H, 0, H, H, H);
    rad.addColorStop(0, `rgba(${r},${gr},${b},.95)`);
    rad.addColorStop(.28, `rgba(${r},${gr},${b},.44)`);
    rad.addColorStop(.62, `rgba(${r},${gr},${b},.12)`);
    rad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rad; g.fillRect(0, 0, S, S);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function start() {
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
    cam.position.set(0, 0, 5.8);

    const lowMem = (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    let maxDpr = lowMem ? 1.0 : 1.25; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, maxDpr));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    let envRT = null;
    function buildEnv(hex) {
      const [r, gr, b] = hexToRgb(hex);
      const eqW = (lowMem || innerWidth < 860) ? 256 : 512;
      const eq = document.createElement("canvas");
      eq.width = eqW; eq.height = eqW / 2;
      const c = eq.getContext("2d");
      c.scale(eqW / 1024, eqW / 1024);
      const k = getAccKey(), lh = isLightHero();
      const [r2, g2, b2] = hexToRgb(acc2Hex);
      const g = c.createLinearGradient(0, 0, 0, 512);
      if (lh) {
        /* High-contrast photographic studio box for bright archival paper hero */
        g.addColorStop(0, "#f8f9fb"); g.addColorStop(.36, "#9aa2ae"); g.addColorStop(.52, "#15181e"); g.addColorStop(1, "#08090c");
      } else {
        g.addColorStop(0, "#383e47"); g.addColorStop(.38, "#16181c"); g.addColorStop(.55, "#050506"); g.addColorStop(1, "#000");
      }
      c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
      c.fillStyle = "#ffffff";
      c.fillRect(80, 44, 340, 125); c.fillRect(590, 28, 145, 240); c.fillRect(765, 290, 220, 82);
      c.fillStyle = lh ? "rgba(10,12,16,.85)" : "rgba(238,238,232,.48)"; c.fillRect(380, 16, 175, 95);
      if (k === "titanium") {
        c.fillStyle = "#c4cbd6"; c.fillRect(0, 390, 1024, 42);
        c.fillStyle = `rgba(${r2},${g2},${b2},.46)`; c.fillRect(0, 352, 1024, 14);
      } else if (k === "ironman") {
        /* Hot-rod armor gold + crimson lower bounce + subtle arc-reactor cyan top strip */
        c.fillStyle = "#f5b82e"; c.fillRect(0, 390, 1024, 44);
        c.fillStyle = "rgba(255,70,58,.72)"; c.fillRect(0, 348, 1024, 24);
        c.fillStyle = "rgba(56,232,255,.32)"; c.fillRect(0, 16, 1024, 18);
      } else if (k === "cap") {
        /* Vibranium brushed silver + tactical blue + shield crimson rim */
        c.fillStyle = "#dce6f5"; c.fillRect(0, 390, 1024, 40);
        c.fillStyle = "rgba(104,164,255,.64)"; c.fillRect(0, 352, 1024, 18);
        c.fillStyle = "rgba(240,68,82,.52)"; c.fillRect(0, 16, 1024, 22);
      } else {
        c.fillStyle = hex; c.fillRect(0, 390, 1024, 46);
        c.fillStyle = `rgba(${r},${gr},${b},.68)`; c.fillRect(0, 352, 1024, 14);
        c.fillStyle = `rgba(${r2},${g2},${b2},.44)`; c.fillRect(0, 14, 1024, 24);
      }
      const envTex = new THREE.CanvasTexture(eq);
      envTex.mapping = THREE.EquirectangularReflectionMapping;
      envTex.colorSpace = THREE.SRGBColorSpace;
      const pmrem = new THREE.PMREMGenerator(renderer);
      const nextRT = pmrem.fromEquirectangular(envTex);
      pmrem.dispose(); envTex.dispose();
      if (envRT) envRT.dispose();
      envRT = nextRT;
      scene.environment = envRT.texture;
    }
    buildEnv(accentHex);

    const group = new THREE.Group();
    scene.add(group);

    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff, metalness: 1, roughness: .13,
      envMapIntensity: 1.6
    });
    /* Mode 0 (default): Iridescent Chrome Knot + Wire + Orbital Rings (approved hero) */
    const form0 = new THREE.Group();
    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(.82, .25, innerWidth < 860 ? 64 : 112, innerWidth < 860 ? 14 : 22, 2, 3),
      mat
    );
    const wire = new THREE.Mesh(
      new THREE.TorusKnotGeometry(.84, .265, innerWidth < 860 ? 36 : 48, 8, 2, 3),
      new THREE.MeshBasicMaterial({ color: LIME, wireframe: true, transparent: true, opacity: .14, depthWrite: false })
    );
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xf4f6ec, metalness: 1, roughness: .18, envMapIntensity: 1.35 });
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.46, .022, 10, 84), ringMat);
    ringA.rotation.set(1.15, .35, 0);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.68, .014, 8, 84), ringMat);
    ringB.rotation.set(.5, 1.25, .4);
    form0.add(knot, wire, ringA, ringB);
    group.add(form0);

    /* Mode 1: Faceted Neural Polyhedron + Geodesic Lattice + Synaptic Nodes */
    const form1 = new THREE.Group(); form1.visible = false;
    const flatMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: .14, envMapIntensity: 1.55, flatShading: true });
    const polyCore = new THREE.Mesh(new THREE.IcosahedronGeometry(.98, 1), flatMat);
    const polyCage = new THREE.Mesh(new THREE.IcosahedronGeometry(1.36, 1), new THREE.MeshBasicMaterial({ color: LIME, wireframe: true, transparent: true, opacity: .42 }));
    const polyVerts = polyCage.geometry.attributes.position;
    const nodeGeo = new THREE.SphereGeometry(.038, 10, 10), nodeMat = new THREE.MeshBasicMaterial({ color: LIME });
    const seenV = new Set();
    for (let i = 0; i < polyVerts.count; i++) {
      const vx = polyVerts.getX(i), vy = polyVerts.getY(i), vz = polyVerts.getZ(i);
      const k = `${vx.toFixed(2)},${vy.toFixed(2)},${vz.toFixed(2)}`;
      if (seenV.has(k)) continue; seenV.add(k);
      const m = new THREE.Mesh(nodeGeo, nodeMat); m.position.set(vx, vy, vz); form1.add(m);
    }
    form1.add(polyCore, polyCage);
    group.add(form1);

    /* Mode 2: Quantum Chrome Gyroscope (3 nested counter-rotating gimbals + lime core) */
    const form2 = new THREE.Group(); form2.visible = false;
    const g1 = new THREE.Mesh(new THREE.TorusGeometry(1.42, .055, 14, 84), mat);
    const g2 = new THREE.Mesh(new THREE.TorusGeometry(1.12, .048, 14, 72), ringMat);
    const g3 = new THREE.Mesh(new THREE.TorusGeometry(.80, .04, 12, 64), mat);
    const gCore = new THREE.Mesh(new THREE.OctahedronGeometry(.42, 0), new THREE.MeshBasicMaterial({ color: LIME, wireframe: false }));
    const gHalo = new THREE.Mesh(new THREE.OctahedronGeometry(.54, 0), new THREE.MeshBasicMaterial({ color: LIME, wireframe: true, transparent: true, opacity: .65 }));
    form2.add(g1, g2, g3, gCore, gHalo);
    group.add(form2);

    /* Mode 3: 1,600-Point Swirling Spiral Galaxy */
    const form3 = new THREE.Group(); form3.visible = false;
    const GN = innerWidth < 860 ? 280 : 750;
    const gPos = new Float32Array(GN * 3), gCol = new Float32Array(GN * 3);
    const glc = new THREE.Color(LIME), gwc = new THREE.Color(0xf4f4ef);
    for (let i = 0; i < GN; i++) {
      const arm = i % 3, rad = Math.pow(Math.random(), .65) * 1.85;
      const ang = rad * 2.8 + (arm * Math.PI * 2 / 3) + (Math.random() - .5) * .45;
      const spread = (Math.random() - .5) * .32 * (1 - rad / 2.2);
      gPos[i * 3] = Math.cos(ang) * rad;
      gPos[i * 3 + 1] = spread;
      gPos[i * 3 + 2] = Math.sin(ang) * rad;
      const cc = Math.random() < (rad < .7 ? .85 : .45) ? glc : gwc;
      gCol[i * 3] = cc.r; gCol[i * 3 + 1] = cc.g; gCol[i * 3 + 2] = cc.b;
    }
    const galGeo = new THREE.BufferGeometry();
    galGeo.setAttribute("position", new THREE.BufferAttribute(gPos, 3));
    galGeo.setAttribute("color", new THREE.BufferAttribute(gCol, 3));
    const galPts = new THREE.Points(galGeo, new THREE.PointsMaterial({ size: .052, transparent: true, opacity: .92, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    form3.add(galPts);
    group.add(form3);

    const forms = [form0, form1, form2, form3];
    let curForm = 0, morphAt = -10;
    function setForm(idx) {
      idx = ((idx % 4) + 4) % 4;
      if (idx === curForm) return;
      curForm = idx;
      forms.forEach((f, i) => { f.visible = i === curForm; });
      morphAt = (performance.now() - t0) / 1000;
      pulseAt = morphAt;
      velY += .24;
      document.querySelectorAll("#hero-modes button").forEach((b, i) => b.setAttribute("aria-pressed", i === curForm ? "true" : "false"));
      if (window.__sfx) window.__sfx("mode");
    }
    document.querySelectorAll("#hero-modes button").forEach(b => b.addEventListener("click", (e) => { e.stopPropagation(); setForm(+b.dataset.m); }));
    addEventListener("keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || scrollY > innerHeight * .7) return;
      if (window.__intro && window.__intro.active) return;
      const tag = (e.target && e.target.tagName) || "";
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      if (e.key >= "1" && e.key <= "4") setForm(+e.key - 1);
    });

    const tickPts = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2, r2 = i % 4 === 0 ? 2.02 : 1.94;
      tickPts.push(Math.cos(a) * 1.86, Math.sin(a) * 1.86, 0, Math.cos(a) * r2, Math.sin(a) * r2, 0);
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute("position", new THREE.Float32BufferAttribute(tickPts, 3));
    const reticle = new THREE.LineSegments(tickGeo, new THREE.LineBasicMaterial({ color: LIME, transparent: true, opacity: .3, depthWrite: false }));
    reticle.rotation.set(.35, -.4, 0);
    group.add(reticle);

    const satGeo = new THREE.SphereGeometry(.048, 14, 12);
    const satMat = new THREE.MeshBasicMaterial({ color: LIME });
    const sats = [0, 1, 2].map(() => { const m = new THREE.Mesh(satGeo, satMat); group.add(m); return m; });

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: haloTexture(), transparent: true, opacity: .88, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    halo.scale.setScalar(5.6); halo.position.z = -1.4;
    scene.add(halo);

    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.6, innerWidth < 860 ? 0 : 1),
      new THREE.MeshBasicMaterial({ color: LIME, wireframe: true, transparent: true, opacity: .075, depthWrite: false })
    );
    scene.add(shell);

    /* Interactive shockwave pulse ring fired on hero background click */
    const pulseMat = new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const pulseRing = new THREE.Mesh(new THREE.RingGeometry(.92, 1.0, 72), pulseMat);
    pulseRing.visible = false;
    group.add(pulseRing);

    const key = new THREE.DirectionalLight(0xffffff, 2.8); key.position.set(3, 4, 5);
    const fill = new THREE.DirectionalLight(0xc2cad8, .75); fill.position.set(-4, -2, 2);
    const rim = new THREE.PointLight(LIME, 40, 16, 2); rim.position.set(-2.4, -1.8, 2.6);
    scene.add(key, fill, rim);

    const N = innerWidth < 860 ? 150 : 420;
    const pos = new Float32Array(N * 3), base = new Float32Array(N * 3), col = new Float32Array(N * 3);
    const lc = new THREE.Color(LIME), wc = new THREE.Color(0xf2f4ea);
    for (let i = 0; i < N; i++) {
      const r = 2.4 + Math.random() * 4.8, a = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      const x = r * Math.sin(ph) * Math.cos(a), y = r * Math.sin(ph) * Math.sin(a) * .62, z = r * Math.cos(ph) * .72 - 1.2;
      base[i * 3] = pos[i * 3] = x; base[i * 3 + 1] = pos[i * 3 + 1] = y; base[i * 3 + 2] = pos[i * 3 + 2] = z;
      const cc = Math.random() < .32 ? wc : lc;
      col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
    }
    const pgeo = new THREE.BufferGeometry();
    pgeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pgeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const dust = new THREE.Points(pgeo, new THREE.PointsMaterial({
      size: .04, transparent: true, opacity: .82, depthWrite: false,
      sizeAttenuation: true, vertexColors: true, blending: THREE.AdditiveBlending
    }));
    scene.add(dust);

    let W = 1, H = 1, narrow = false, baseScale = .78, baseX = 1.48, baseY = .12;
    function size() {
      const r = hero.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      narrow = W < 920;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, narrow ? 1 : maxDpr));
      renderer.setSize(W, H, false);
      cam.aspect = W / H; cam.updateProjectionMatrix();
      const phone = W < 600;
      baseX = narrow ? (phone ? .42 : 0) : Math.min(1.65, cam.aspect * .82);
      baseY = phone ? .98 : (narrow ? .72 : .14);
      baseScale = phone ? Math.max(.28, Math.min(.36, W / 1120)) : (narrow ? Math.min(1, W / 720) * .46 : .78);
      group.position.set(baseX, baseY, 0);
      group.scale.setScalar(baseScale);
      dust.material.size = narrow ? .05 : .04;
      halo.scale.setScalar(narrow ? 4.2 : 5.8);
      halo.position.set(baseX, baseY, -1.6);
    }
    size();
    let st; addEventListener("resize", () => { clearTimeout(st); st = setTimeout(size, 180); });

    let px = 0, py = 0, tx = 0, ty = 0, wx = 999, wy = 999;
    addEventListener("pointermove", (e) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
      wx = tx * cam.aspect * 1.9; wy = -ty * 1.6;
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { wx = 999; wy = 999; tx = ty = 0; });

    /* Material finish cycler (0: Chrome, 1: Wire HUD, 2: Obsidian Gold-Accent) */
    const MAT_NAMES = ["Chrome", "Wire HUD", "Obsidian"];
    let curMat = 0, burstAt = -10;
    const matBtn = document.getElementById("hero-mat");
    const burstBtn = document.getElementById("hero-burst");
    const lockBtn = document.getElementById("hero-lock");
    let locked = false, lockAt = 0;
    function applyFinish(idx) {
      curMat = idx % 3;
      const isWire = curMat === 1, isObs = curMat === 2;
      [mat, flatMat, ringMat].forEach(m => {
        m.wireframe = isWire;
        m.color.setHex(isObs ? 0x16181f : (isWire ? LIME : 0xffffff));
        m.roughness = isObs ? .06 : .12;
        m.envMapIntensity = isObs ? 2.1 : 1.48;
        m.needsUpdate = true;
      });
      if (matBtn) matBtn.textContent = "Finish: " + MAT_NAMES[curMat];
      if (locked) renderer.render(scene, cam);
      morphAt = (performance.now() - t0) / 1000;
      if (window.__sfx) window.__sfx("mode");
    }
    if (matBtn) matBtn.addEventListener("click", (e) => { e.stopPropagation(); applyFinish(curMat + 1); });

    function triggerBurst() {
      burstAt = (performance.now() - t0) / 1000;
      pulseAt = burstAt;
      velY += .32;
      if (locked) toggleLock();
      if (window.__sfx) window.__sfx("chime");
    }
    if (burstBtn) burstBtn.addEventListener("click", (e) => { e.stopPropagation(); triggerBurst(); });
    function toggleLock() {
      locked = !locked;
      if (locked) {
        lockAt = performance.now();
        cancelAnimationFrame(raf); raf = 0;
      } else {
        t0 += performance.now() - lockAt;
        lastF = performance.now();
        wake();
      }
      if (lockBtn) {
        lockBtn.setAttribute("aria-pressed", locked ? "true" : "false");
        lockBtn.textContent = locked ? "Locked ◉" : "Lock ⏸";
      }
      if (window.__sfx) window.__sfx("click");
    }
    if (lockBtn) lockBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleLock(); });
    addEventListener("keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || !visible) return;
      if (window.__intro && window.__intro.active) return;
      if (document.querySelector("dialog[open]")) return;
      const tag = (e.target && e.target.tagName) || "";
      if (/INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable)) return;
      if (e.key.toLowerCase() === "l") { e.preventDefault(); toggleLock(); }
    });
    window.__heroBurst = triggerBurst;
    window.__heroLock = toggleLock;
    hero.addEventListener("dblclick", (e) => { if (!e.target.closest("a, button, input, .hero-dock")) triggerBurst(); });

    /* Dynamic Studio Accent Color Sync (instant lights/wires + debounced PMREM bake for 60 FPS shatter) */
    let envBakeT = 0;
    addEventListener("kjs:accent", (e) => {
      accentHex = (e.detail && e.detail.hex) || getAccentHex();
      acc2Hex = (e.detail && e.detail.acc2) || getAcc2Hex();
      LIME = parseInt(accentHex.replace("#", ""), 16) || 0xd4ff3a;
      const nc = new THREE.Color(LIME);
      [wire.material, polyCage.material, nodeMat, gCore.material, gHalo.material, reticle.material, satMat, shell.material, pulseMat].forEach(m => { if (m && m.color) m.color.copy(nc); });
      rim.color.copy(nc);
      clearTimeout(envBakeT);
      envBakeT = setTimeout(() => { if (!document.hidden) { buildEnv(accentHex); if (locked) renderer.render(scene, cam); } }, 360);
      if (curMat === 1) [mat, flatMat, ringMat].forEach(m => m.color.copy(nc));
      if (halo.material.map) halo.material.map.dispose();
      halo.material.map = haloTexture(accentHex); halo.material.needsUpdate = true;
      const ca = pgeo.attributes.color.array;
      for (let i = 0; i < N; i++) { if (i % 3 !== 0) { ca[i * 3] = nc.r; ca[i * 3 + 1] = nc.g; ca[i * 3 + 2] = nc.b; } }
      pgeo.attributes.color.needsUpdate = true;
      const gca = galGeo.attributes.color.array;
      for (let i = 0; i < GN; i++) { if (i % 2 === 0) { gca[i * 3] = nc.r; gca[i * 3 + 1] = nc.g; gca[i * 3 + 2] = nc.b; } }
      galGeo.attributes.color.needsUpdate = true;
      halo.visible = !isLightHero();
      if (locked) renderer.render(scene, cam);
    });
    halo.visible = !isLightHero();
    new MutationObserver(() => { buildEnv(accentHex); halo.visible = !isLightHero(); if (locked) renderer.render(scene, cam); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-th"] });

    /* Interactive drag-to-spin with angular inertia + click-to-pulse shockwave */
    let dragging = false, dMoved = 0, lastDX = 0, lastDY = 0, spinY = 0, spinX = 0, velY = 0, velX = 0, pulseAt = -10;
    hero.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return;
      if (e.target.closest("a, button, input, .hero-dock")) return;
      dragging = true; dMoved = 0; lastDX = e.clientX; lastDY = e.clientY;
    });
    addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastDX, dy = e.clientY - lastDY;
      lastDX = e.clientX; lastDY = e.clientY;
      dMoved += Math.abs(dx) + Math.abs(dy);
      velY = dx * .014; velX = dy * .011;
      spinY += velY; spinX = Math.max(-1.1, Math.min(1.1, spinX + velX));
      if (locked) { group.rotation.y += velY; group.rotation.x = Math.max(-1.1, Math.min(1.1, group.rotation.x + velX)); renderer.render(scene, cam); }
    }, { passive: true });
    addEventListener("pointerup", () => {
      if (!dragging) return;
      dragging = false;
      if (dMoved < 8) {
        pulseAt = (performance.now() - t0) / 1000;
        velY += .16;
        if (window.__sfx) window.__sfx("mode");
      }
    });

    let sp = 0;
    const onScroll = () => {
      const r = hero.getBoundingClientRect();
      sp = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)));
    };
    let sq = 0;
    addEventListener("scroll", () => { if (!sq) sq = requestAnimationFrame(() => { sq = 0; onScroll(); }); }, { passive: true });
    onScroll();

    let visible = true, running = true, t0 = performance.now(), raf = 0, lastF = t0, slowC = 0, degraded = false;
    cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); running = false; cancelAnimationFrame(raf); raf = 0; });
    cv.addEventListener("webglcontextrestored", () => { running = !document.hidden; size(); wake(); });
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) wake(); }).observe(hero);
    document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running) wake(); });
    const wake = () => { if (!raf && visible && running && !locked) raf = requestAnimationFrame(frame); };

    function frame(now) {
      raf = 0;
      if (!visible || !running || locked) return;
      const dt = now - lastF; lastF = now;
      if (dt > 34 && dt < 250) { if (++slowC >= 6 && !degraded) { degraded = true; maxDpr = 0.85; renderer.setPixelRatio(0.85); wire.visible = false; shell.visible = false; } } else if (slowC > 0) slowC--;
      const t = (now - t0) / 1000;
      px += (tx - px) * .045; py += (ty - py) * .045;
      if (!dragging) { spinY += velY; spinX = Math.max(-1.1, Math.min(1.1, spinX + velX)); velY *= .94; velX *= .92; }
      const age = t - pulseAt;
      const pBlast = (age >= 0 && age < 1.35) ? Math.exp(-age * 3.2) : 0;
      if (age >= 0 && age < 1.35) {
        pulseRing.visible = true;
        pulseRing.scale.setScalar(.8 + age * 3.8);
        pulseMat.opacity = (1 - age / 1.35) * .85;
      } else {
        pulseRing.visible = false;
      }

      group.rotation.y = t * .17 + sp * 2.1 + px * .48 + spinY;
      group.rotation.x = -.16 + py * .32 + sp * .5 + spinX;
      group.scale.setScalar(baseScale * (1 - sp * .26) * (1 + pBlast * .08));
      group.position.y = baseY - sp * 1.5;
      group.position.x = baseX + px * .18;

      const mAge = t - morphAt;
      const mPop = (mAge >= 0 && mAge < .65) ? Math.sin(mAge / .65 * Math.PI) * .18 : 0;
      group.scale.setScalar(baseScale * (1 - sp * .26) * (1 + pBlast * .08 + mPop));
      if (curForm === 0) {
        ringA.rotation.z = t * .24 + spinY * .4;
        ringB.rotation.z = -t * .18 - spinX * .4;
        wire.material.opacity = .12 + Math.sin(t * 1.4) * .04 + pBlast * .55;
      } else if (curForm === 1) {
        polyCore.rotation.y = t * .32; polyCore.rotation.x = t * .18;
        polyCage.rotation.y = -t * .24; polyCage.rotation.z = t * .14;
      } else if (curForm === 2) {
        g1.rotation.set(t * .65, t * .3, 0);
        g2.rotation.set(-t * .45, t * .85, t * .2);
        g3.rotation.set(t * .9, -t * .5, t * .4);
        gCore.rotation.y = -t * 1.2; gHalo.rotation.x = t * .9;
      } else if (curForm === 3) {
        form3.rotation.y = t * .35;
        form3.rotation.x = .55 + Math.sin(t * .4) * .12;
      }
      reticle.rotation.z = -t * .09 + pBlast * .6;
      shell.rotation.y = t * .05; shell.rotation.x = t * .03;
      halo.material.opacity = Math.min(1, .82 + Math.sin(t * .9) * .12 + pBlast * .35);
      rim.intensity = 40 + pBlast * 95;

      sats.forEach((s, k) => {
        const a = t * (.75 + k * .28) + k * 2.1 + spinY * .5, tilt = .55 * k + .35, rad = 1.56 + k * .08 + pBlast * .35;
        s.position.set(Math.cos(a) * rad, Math.sin(a) * rad * Math.sin(tilt), Math.sin(a) * rad * Math.cos(tilt));
      });
      rim.position.set(baseX - 1.8 + px * 2.4, -1.5 - py * 1.8, 2.6);

      const bAge = t - burstAt;
      const bScale = (bAge >= 0 && bAge < 1.8)
        ? (bAge < .22 ? 1 - (bAge / .22) * .62 : .38 + Math.sin(Math.min(1, (bAge - .22) / 1.58) * Math.PI) * 1.65 + (bAge - .22) / 1.58 * .62)
        : 1;
      const a = pgeo.attributes.position.array, far = wx > 900;
      for (let i = 0; i < N; i++) {
        const i3 = i * 3;
        let x = base[i3] * bScale, y = (base[i3 + 1] + Math.sin(t * .35 + i * .7) * .09) * bScale, z = base[i3 + 2] * bScale;
        if (!far) {
          const dx = x + group.position.x - wx, dy = y - wy, d2 = dx * dx + dy * dy;
          if (d2 < 2.2) { const d = Math.sqrt(d2) || .001, k = (1 - d / 1.48) * .9; x += dx / d * k; y += dy / d * k; }
        }
        a[i3] = x - px * .3; a[i3 + 1] = y + sp * .8 - py * .2; a[i3 + 2] = z;
      }
      pgeo.attributes.position.needsUpdate = true;
      dust.rotation.y = -t * .03 - sp * .5;
      renderer.render(scene, cam);
      wake();
    }
    renderer.render(scene, cam);
    wake();
  }
})();
