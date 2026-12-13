/* Hero 3D stage: iridescent chrome knot, inner wire cage, orbital rings & lime satellites, 48-tick architectural reticle, pointer rim light. */
(() => {
  const cv = document.getElementById("gl");
  const hero = document.querySelector(".hero");
  if (!cv || !hero || !HTMLCanvasElement.prototype.getContext) return;
  const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const slowNet = navigator.connection && (navigator.connection.saveData || /^(slow-)?2g$/.test(navigator.connection.effectiveType || ""));
  if (rm || slowNet) { cv.remove(); return; }
  const getAccentHex = () => (getComputedStyle(document.documentElement).getPropertyValue("--lime").trim() || "#d4ff3a");
  let accentHex = getAccentHex();
  const hexToRgb = h => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map(c => c + c).join(""); return [parseInt(h.slice(0, 2), 16) || 212, parseInt(h.slice(2, 4), 16) || 255, parseInt(h.slice(4, 6), 16) || 58]; };
  let LIME = parseInt(accentHex.replace("#", ""), 16) || 0xd4ff3a;

  let THREE, renderer;
  const boot = async () => {
    try { THREE = await import("../vendor/three.module.min.js"); } catch (e) { return; }
    try {
      const lowP = innerWidth < 860;
      renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: !lowP, alpha: true, powerPreference: "high-performance" });
    } catch (e) { cv.remove(); return; }
    try { start(); } catch (e) { cv.remove(); }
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
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    const rad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    rad.addColorStop(0, `rgba(${r},${gr},${b},.95)`);
    rad.addColorStop(.28, `rgba(${r},${gr},${b},.44)`);
    rad.addColorStop(.62, `rgba(${r},${gr},${b},.12)`);
    rad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rad; g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function start() {
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
    cam.position.set(0, 0, 5.8);

    let maxDpr = 1.25; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, maxDpr));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    let envRT = null;
    function buildEnv(hex) {
      const [r, gr, b] = hexToRgb(hex);
      const eqW = 512;
      const eq = document.createElement("canvas");
      eq.width = eqW; eq.height = eqW / 2;
      const c = eq.getContext("2d");
      c.scale(eqW / 1024, eqW / 1024);
      const g = c.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, "#383e47"); g.addColorStop(.38, "#16181c"); g.addColorStop(.55, "#050506"); g.addColorStop(1, "#000");
      c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
      c.fillStyle = "#ffffff";
      c.fillRect(80, 44, 340, 125); c.fillRect(590, 28, 145, 240); c.fillRect(765, 290, 220, 82);
      c.fillStyle = "rgba(238,238,232,.48)"; c.fillRect(380, 16, 175, 95);
      c.fillStyle = hex; c.fillRect(0, 390, 1024, 46);
      c.fillStyle = `rgba(${r},${gr},${b},.68)`; c.fillRect(0, 352, 1024, 14);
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

    /* Dynamic Studio Accent Color Sync */
    addEventListener("kjs:accent", (e) => {
      accentHex = (e.detail && e.detail.hex) || getAccentHex();
      LIME = parseInt(accentHex.replace("#", ""), 16) || 0xd4ff3a;
      const nc = new THREE.Color(LIME);
      [wire.material, polyCage.material, nodeMat, gCore.material, gHalo.material, reticle.material, satMat, shell.material, pulseMat].forEach(m => { if (m && m.color) m.color.copy(nc); });
      rim.color.copy(nc);
      buildEnv(accentHex);
      if (curMat === 1) [mat, flatMat, ringMat].forEach(m => m.color.copy(nc));
      if (halo.material.map) halo.material.map.dispose();
      halo.material.map = haloTexture(accentHex); halo.material.needsUpdate = true;
      const ca = pgeo.attributes.color.array;
      for (let i = 0; i < N; i++) { if (i % 3 !== 0) { ca[i * 3] = nc.r; ca[i * 3 + 1] = nc.g; ca[i * 3 + 2] = nc.b; } }
      pgeo.attributes.color.needsUpdate = true;
      const gca = galGeo.attributes.color.array;
      for (let i = 0; i < GN; i++) { if (i % 2 === 0) { gca[i * 3] = nc.r; gca[i * 3 + 1] = nc.g; gca[i * 3 + 2] = nc.b; } }
      galGeo.attributes.color.needsUpdate = true;
      if (locked) renderer.render(scene, cam);
    });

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
