/* Hero 3D stage: chrome knot, orbiting rings, lime halo, dust field.
   Pointer and scroll response. No WebGL or no module support = the plain hero stays. */
(() => {
  const cv = document.getElementById("gl");
  const hero = document.querySelector(".hero");
  if (!cv || !hero || !HTMLCanvasElement.prototype.getContext) return;
  const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LIME = 0xd4ff3a;

  let THREE, renderer;
  (async () => {
    try {
      THREE = await import("../vendor/three.module.min.js");
    } catch (e) { return; }
    try {
      const lowP = innerWidth < 860 || (navigator.connection && navigator.connection.saveData);
      renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: !lowP, alpha: true, powerPreference: lowP ? "low-power" : "high-performance" });
    } catch (e) { cv.remove(); return; }
    try { start(); } catch (e) { cv.remove(); }
  })();

  function haloTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    const rad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    rad.addColorStop(0, "rgba(212,255,58,.95)");
    rad.addColorStop(.28, "rgba(212,255,58,.45)");
    rad.addColorStop(.62, "rgba(150,200,30,.13)");
    rad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rad; g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function start() {
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
    cam.position.set(0, 0, 5.6);

    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    /* studio environment painted into a canvas: dark room, white softboxes, lime strip */
    const eqW = innerWidth < 860 ? 512 : 1024;
    const eq = document.createElement("canvas");
    eq.width = eqW; eq.height = eqW / 2;
    const c = eq.getContext("2d");
    c.scale(eqW / 1024, eqW / 1024);
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#2f3339"); g.addColorStop(.42, "#141517"); g.addColorStop(.56, "#050505"); g.addColorStop(1, "#000");
    c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
    c.fillStyle = "#f7f9f0";
    c.fillRect(90, 52, 320, 130);
    c.fillRect(600, 30, 130, 230);
    c.fillRect(760, 300, 220, 80);
    c.fillStyle = "rgba(238,238,232,.4)";
    c.fillRect(380, 16, 170, 100);
    c.fillStyle = "#d4ff3a";
    c.fillRect(0, 396, 1024, 40);
    c.fillStyle = "rgba(212,255,58,.6)";
    c.fillRect(0, 360, 1024, 12);
    const envTex = new THREE.CanvasTexture(eq);
    envTex.mapping = THREE.EquirectangularReflectionMapping;
    envTex.colorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(envTex).texture;
    pmrem.dispose(); envTex.dispose();

    /* stage group */
    const group = new THREE.Group();
    scene.add(group);

    /* chrome knot */
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, metalness: 1, roughness: .14,
      envMapIntensity: 1.3, clearcoat: 1, clearcoatRoughness: .05
    });
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(.8, .25, innerWidth < 860 ? 140 : 220, innerWidth < 860 ? 24 : 40, 2, 3), mat);
    group.add(knot);

    /* two thin chrome rings, tilted around the knot */
    const ringMat = new THREE.MeshPhysicalMaterial({
      color: 0xf2f4ea, metalness: 1, roughness: .2, envMapIntensity: 1.2
    });
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.42, .022, 12, 160), ringMat);
    ringA.rotation.set(1.15, .35, 0);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.62, .014, 10, 160), ringMat);
    ringB.rotation.set(.5, 1.25, .4);
    group.add(ringA, ringB);

    /* lime halo behind the knot */
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: haloTexture(), transparent: true, opacity: .85,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    halo.scale.setScalar(5.4);
    halo.position.z = -1.4;
    scene.add(halo);

    /* faint wire shell for depth */
    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.5, innerWidth < 860 ? 0 : 1),
      new THREE.MeshBasicMaterial({ color: LIME, wireframe: true, transparent: true, opacity: .07, depthWrite: false })
    );
    scene.add(shell);

    const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(3, 4, 5);
    const fill = new THREE.DirectionalLight(0xbfc6d4, .7); fill.position.set(-4, -2, 2);
    const rim = new THREE.PointLight(LIME, 34, 14, 2); rim.position.set(-2.4, -1.8, 2.4);
    scene.add(key, fill, rim);

    /* two-tone dust field */
    const N = innerWidth < 860 ? 420 : 950;
    const pos = new Float32Array(N * 3), base = new Float32Array(N * 3), col = new Float32Array(N * 3);
    const lc = new THREE.Color(LIME), wc = new THREE.Color(0xf2f4ea);
    for (let i = 0; i < N; i++) {
      const r = 2.4 + Math.random() * 4.6, a = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      const x = r * Math.sin(ph) * Math.cos(a), y = r * Math.sin(ph) * Math.sin(a) * .62, z = r * Math.cos(ph) * .72 - 1.2;
      base[i * 3] = pos[i * 3] = x; base[i * 3 + 1] = pos[i * 3 + 1] = y; base[i * 3 + 2] = pos[i * 3 + 2] = z;
      const cc = Math.random() < .32 ? wc : lc;
      col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
    }
    const pgeo = new THREE.BufferGeometry();
    pgeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pgeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const dust = new THREE.Points(pgeo, new THREE.PointsMaterial({
      size: .038, transparent: true, opacity: .8, depthWrite: false,
      sizeAttenuation: true, vertexColors: true, blending: THREE.AdditiveBlending
    }));
    scene.add(dust);

    /* layout */
    let W = 1, H = 1, narrow = false, baseScale = .72, baseY = .34;
    function size() {
      const r = hero.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      narrow = W < 860;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, narrow ? 1 : 1.75));
      renderer.setSize(W, H, false);
      cam.aspect = W / H; cam.updateProjectionMatrix();
      group.position.set(narrow ? 0 : 1.02, narrow ? 1.02 : .34, 0);
      baseScale = narrow ? Math.min(1, W / 700) * .44 : .72;
      baseY = narrow ? 1.02 : .34;
      group.scale.setScalar(baseScale);
      dust.material.size = narrow ? .05 : .038;
      halo.scale.setScalar(narrow ? 4.2 : 5.4);
      halo.position.set(narrow ? 0 : 1.02, narrow ? 1.02 : .34, -1.6);
    }
    size();
    let st; addEventListener("resize", () => { clearTimeout(st); st = setTimeout(size, 180); });

    /* pointer */
    let px = 0, py = 0, tx = 0, ty = 0, wx = 999, wy = 999;
    addEventListener("pointermove", (e) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
      wx = tx * cam.aspect * 1.9; wy = -ty * 1.6;
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { wx = 999; wy = 999; tx = ty = 0; });

    /* film finish: fine grain sprite + vignette to match the intro end frame */
    const vig = document.createElement("div");
    vig.style.cssText = "position:absolute;inset:0;pointer-events:none;opacity:.5;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.45) 100%)";
    hero.appendChild(vig);

    /* scroll response */
    let sp = 0;
    const onScroll = () => {
      const r = hero.getBoundingClientRect();
      sp = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)));
    };
    let sq = 0;
    const onScrollQ = () => { if (!sq) sq = requestAnimationFrame(() => { sq = 0; onScroll(); }); };
    addEventListener("scroll", onScrollQ, { passive: true }); onScroll();

    let visible = true, running = true, t0 = performance.now();
    if (window.__intro && window.__intro.active) {
      running = false;
      const wake3 = () => { running = !document.hidden; if (running && !rm) wake(); };
      document.addEventListener("intro:reveal", () => setTimeout(wake3, 150), { once: true });
      document.addEventListener("intro:done", wake3, { once: true });
    }
    cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); running = false; cancelAnimationFrame(raf); raf = 0; });
    cv.addEventListener("webglcontextrestored", () => { if (!rm) { running = !document.hidden; size(); wake(); } });
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && !rm) wake(); }).observe(hero);
    document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running && !rm) wake(); });
    let raf = 0;
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

    function frame(now) {
      raf = 0;
      if (!visible || !running) return;
      const t = (now - t0) / 1000;

      px += (tx - px) * .045; py += (ty - py) * .045;
      group.rotation.y = t * .16 + sp * 2.2 + px * .45;
      group.rotation.x = -.16 + py * .3 + sp * .5;
      group.scale.setScalar(baseScale * (1 - sp * .28));
      group.position.y = baseY - sp * 1.7;
      group.position.x = (narrow ? 0 : 1.02) + px * .14;

      ringA.rotation.z = t * .22;
      ringB.rotation.z = -t * .16;
      shell.rotation.y = t * .05; shell.rotation.x = t * .03;
      halo.material.opacity = .8 + Math.sin(t * .9) * .12;

      /* dust drift, pointer repel, scroll parallax */
      const a = pgeo.attributes.position.array, far = wx > 900;
      for (let i = 0; i < N; i++) {
        const i3 = i * 3;
        let x = base[i3], y = base[i3 + 1] + Math.sin(t * .35 + i * .7) * .09, z = base[i3 + 2];
        if (!far) {
          const dx = x + group.position.x - wx, dy = y - wy, d2 = dx * dx + dy * dy;
          if (d2 < 2.2) {
            const d = Math.sqrt(d2) || .001, k = (1 - d / 1.48) * .9;
            x += dx / d * k; y += dy / d * k;
          }
        }
        a[i3] = x - px * .3; a[i3 + 1] = y + sp * .9 - py * .2; a[i3 + 2] = z;
      }
      pgeo.attributes.position.needsUpdate = true;
      dust.rotation.y = -t * .03 - sp * .5;

      renderer.render(scene, cam);
      if (!rm) wake();
    }

    renderer.render(scene, cam);
    if (!rm) wake();
  }
})();
