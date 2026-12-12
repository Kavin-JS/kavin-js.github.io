/* 3D accents: pointer tilt on cards and the portrait, scroll tilt on case diagrams.
   Tilt now eases toward the pointer and settles back, instead of jumping on each move. */
(() => {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (FINE && !RM) document.querySelectorAll("[data-tilt], .ce li").forEach(el => {
    el.classList.add("t3d");
    const amt = parseFloat(el.dataset.tilt) || 9;
    let tx = 0, ty = 0, cx = 0, cy = 0, live = false, raf = 0;
    const render = () => {
      if (!live) return;
      cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
      const done = Math.abs(tx - cx) < 0.01 && Math.abs(ty - cy) < 0.01;
      if (done) { cx = tx; cy = ty; }
      el.style.transform = `perspective(900px) rotateX(${(-cy * amt).toFixed(2)}deg) rotateY(${(cx * amt).toFixed(2)}deg) translateZ(12px)`;
      el.style.setProperty("--cx", `${((cx + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty("--cy", `${((0.5 - cy) * 100).toFixed(1)}%`);
      if (!done) raf = requestAnimationFrame(render); else raf = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(render); };
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      live = true; kick();
    }, { passive: true });
    el.addEventListener("pointerleave", () => {
      tx = 0; ty = 0; kick();
      setTimeout(() => {
        if (Math.abs(tx) > 0.001 || Math.abs(ty) > 0.001) return;
        el.style.transform = "";
        el.style.removeProperty("--cx"); el.style.removeProperty("--cy");
      }, 350);
    });
  });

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
        b.style.setProperty("--rx", `${(c * 4).toFixed(2)}deg`);
        b.style.setProperty("--sh", (Math.abs(c) * 0.4).toFixed(2));
      }
    };
    const kick = () => { if (!q) q = requestAnimationFrame(upd); };
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", kick);
    upd();
  }
})();
