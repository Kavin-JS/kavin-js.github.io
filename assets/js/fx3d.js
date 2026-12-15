/* Interactive surface physics (v105):
   - Crisp 3D pointer tilt (Z=0, clears transform completely at rest so text never blurs)
   - Instant pixel-exact spotlight on [data-spot] surfaces
   - Rock-solid magnetic micro-pull on primary buttons (zero feedback-loop jitter; snaps flat on pointerdown)
   - Scroll depth tilt on architecture frames */
(() => {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* 1. Crisp 3D pointer tilt (Z=0, clears transform completely at rest) */
  if (FINE && !RM) document.querySelectorAll("[data-tilt], .ce li").forEach(el => {
    el.classList.add("t3d");
    const amt = Math.min(5.5, parseFloat(el.dataset.tilt) || (el.matches(".ce li") ? 5.5 : 4.5));
    let tx = 0, ty = 0, cx = 0, cy = 0, inside = false, raf = 0, leaveT = 0;

    const applyCoords = (e) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const lx = e.clientX - r.left, ly = e.clientY - r.top;
      tx = lx / r.width - 0.5;
      ty = ly / r.height - 0.5;
      el.style.setProperty("--mx", `${lx.toFixed(1)}px`);
      el.style.setProperty("--my", `${ly.toFixed(1)}px`);
      el.style.setProperty("--cx", `${(lx / r.width * 100).toFixed(1)}%`);
      el.style.setProperty("--cy", `${(ly / r.height * 100).toFixed(1)}%`);
    };

    const render = () => {
      raf = 0;
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      const done = !inside && Math.abs(cx) < 0.004 && Math.abs(cy) < 0.004;
      if (done) {
        cx = cy = 0;
        el.classList.remove("tilting");
        el.style.transform = "";
        return;
      }
      el.style.transform = `perspective(1100px) rotateX(${(-cy * amt).toFixed(2)}deg) rotateY(${(cx * amt).toFixed(2)}deg)`;
      if (inside || Math.abs(tx - cx) > 0.004 || Math.abs(ty - cy) > 0.004) {
        raf = requestAnimationFrame(render);
      }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(render); };

    el.addEventListener("pointerenter", e => {
      clearTimeout(leaveT);
      inside = true;
      el.classList.add("tilting", "spot-on");
      applyCoords(e);
      kick();
    }, { passive: true });

    el.addEventListener("pointermove", e => {
      clearTimeout(leaveT);
      inside = true;
      el.classList.add("tilting", "spot-on");
      applyCoords(e);
      kick();
    }, { passive: true });

    el.addEventListener("pointerleave", () => {
      inside = false; tx = 0; ty = 0;
      el.classList.remove("tilting", "spot-on");
      kick();
      leaveT = setTimeout(() => {
        if (inside) return;
        el.style.transform = "";
      }, 320);
    });
  });

  /* 2. Instant pixel-exact spotlight on [data-spot] surfaces */
  if (FINE && !RM) document.querySelectorAll("[data-spot]").forEach(el => {
    if (el.matches("[data-tilt], .ce li")) return;
    let q = 0, mx = 0, my = 0;
    const upd = () => {
      q = 0;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      el.style.setProperty("--mx", `${(mx - r.left).toFixed(1)}px`);
      el.style.setProperty("--my", `${(my - r.top).toFixed(1)}px`);
    };
    const onMove = e => {
      mx = e.clientX; my = e.clientY;
      el.classList.add("spot-on");
      if (!q) q = requestAnimationFrame(upd);
    };
    el.addEventListener("pointerenter", onMove, { passive: true });
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", () => {
      if (q) { cancelAnimationFrame(q); q = 0; }
      el.classList.remove("spot-on");
    });
  });

  /* 3. Stable magnetic micro-pull on CTAs (subtracts current offset -> zero jitter; snaps flat on pointerdown) */
  if (FINE && !RM) document.querySelectorAll(".btn, .cpb, .lk, [data-mag]").forEach(el => {
    if (el.dataset.magBound) return;
    el.dataset.magBound = "1";
    el.classList.add("mag-el");
    let q = 0, bx = 0, by = 0, curX = 0, curY = 0, pressed = false;
    const pull = () => {
      q = 0;
      if (pressed) return;
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      const baseCx = (r.left - curX) + r.width / 2;
      const baseCy = (r.top - curY) + r.height / 2;
      curX = Math.max(-4, Math.min(4, (bx - baseCx) * 0.08));
      curY = Math.max(-3, Math.min(3, (by - baseCy) * 0.09));
      el.style.translate = `${curX.toFixed(1)}px ${curY.toFixed(1)}px`;
    };
    const reset = () => {
      if (q) { cancelAnimationFrame(q); q = 0; }
      curX = 0; curY = 0;
      el.style.translate = "";
    };
    el.addEventListener("pointermove", e => {
      if (pressed) return;
      bx = e.clientX; by = e.clientY;
      if (!q) q = requestAnimationFrame(pull);
    }, { passive: true });
    el.addEventListener("pointerdown", () => { pressed = true; reset(); }, { passive: true });
    el.addEventListener("pointerup", () => { pressed = false; }, { passive: true });
    el.addEventListener("pointerleave", () => { pressed = false; reset(); });
  });

  /* 4. Scroll depth tilt on architecture frames */
  const banks = [...document.querySelectorAll(".vz2")];
  if (banks.length && !RM) {
    banks.forEach(b => b.classList.add("s3d"));
    let q = 0;
    const upd = () => {
      q = 0;
      const vh = innerHeight || 1;
      for (const b of banks) {
        const r = b.getBoundingClientRect();
        const c = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh * 0.85)));
        b.style.setProperty("--rx", `${(c * 3.0).toFixed(2)}deg`);
        b.style.setProperty("--sh", (Math.abs(c) * 0.35).toFixed(2));
      }
    };
    const kick = () => { if (!q) q = requestAnimationFrame(upd); };
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", kick);
    upd();
  }
})();
