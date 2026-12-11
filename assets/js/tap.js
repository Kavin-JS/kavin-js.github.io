/* Touch feedback: a lime ring at each tap, because a phone has no pointer.
   The desktop cursor (#cu) stays as it is. Nothing runs on mouse devices. */
(() => {
  if (!matchMedia("(hover:none)").matches) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let last = 0;
  const ring = (x, y, strong) => {
    const now = performance.now();
    if (now - last < 90) return; /* one ring per tap, ignore the second finger */
    last = now;
    const d = document.createElement("div");
    d.className = "tapring" + (strong ? " big" : "");
    d.style.left = x + "px";
    d.style.top = y + "px";
    document.body.append(d);
    setTimeout(() => d.remove(), 620);
  };

  addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse") return;
    ring(e.clientX, e.clientY, !!(e.target.closest && e.target.closest("a,button,input,select,label,summary")));
  }, { passive: true });
})();
