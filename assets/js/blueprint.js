/* Blueprint mode: the page turns into a measured drawing sheet. Toggle with the nav button or B. */
(() => {
  const main = document.querySelector("main");
  if (!main) return;
  const secs = [...main.querySelectorAll(":scope > header, :scope > section")];
  if (!secs.length) return;

  const nav = document.querySelector("nav .r");
  let btn = null;
  if (nav) {
    btn = document.createElement("button");
    btn.id = "bp";
    btn.type = "button";
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-label", "Toggle blueprint mode");
    btn.title = "Blueprint mode (B)";
    btn.innerHTML = '<span aria-hidden="true"><svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="1" y="1" width="10" height="10"/><path d="M1 4.5h10M4.5 1v10"/></svg></span><span class="bp-t">Blueprint</span>';
    nav.insertBefore(btn, nav.querySelector("#th"));
  }

  const layer = document.createElement("div");
  layer.className = "bp";
  layer.setAttribute("aria-hidden", "true");
  const box = document.createElement("div"); box.className = "bp-box";
  const dim = document.createElement("div"); dim.className = "bp-dim";
  const lab = document.createElement("span"); lab.className = "bp-lab";
  const hud = document.createElement("div"); hud.className = "bp-hud";
  dim.append(lab); layer.append(box, dim, hud);
  document.body.append(layer);

  let on = false, raf = 0, shown = null;
  const px = n => Math.round(n);

  const flat = h => h.split(/<br/i)[0].replace(/<[^>]+>/g, " ").replace(/[^A-Za-z&' ]/g, " ").replace(/\s+/g, " ").trim();
  const name = s => {
    if (s.matches("header.hero")) return "Intro";
    if (s.matches("header.ch")) {
      const t = s.querySelector(".cfx");
      if (t && t.dataset.t) return t.dataset.t;
    }
    const m = s.querySelector(".m");
    if (m && /^\s*\(/.test(m.textContent)) {
      const t = flat(m.innerHTML.replace(/^\s*\(\d+\)/, ""));
      if (t) return t.split(" ").slice(0, 2).join(" ");
    }
    const h = s.querySelector("h1, h2");
    if (h) { const t = flat(h.innerHTML); if (t) return t.slice(0, 22); }
    return m ? flat(m.innerHTML).slice(0, 22) : "Section";
  };

  const active = () => {
    const y = innerHeight * .45;
    let s = secs[0];
    for (const x of secs) if (x.getBoundingClientRect().top <= y) s = x;
    return s;
  };

  function draw() {
    raf = 0;
    if (!on) return;
    const s = active();
    if (s !== shown) { shown = s; layer.dataset.sheet = String(secs.indexOf(s) + 1); }
    const r = s.getBoundingClientRect();
    const cs = getComputedStyle(s);
    const padL = parseFloat(cs.paddingLeft) || 0, padR = parseFloat(cs.paddingRight) || 0;
    const left = r.left + padL, width = Math.max(120, r.width - padL - padR);
    const top = Math.max(r.top, 0);
    const bot = Math.min(r.bottom, innerHeight);
    const h = Math.max(0, bot - top);
    box.style.cssText = `top:${px(top)}px;left:${px(left)}px;width:${px(width)}px;height:${px(h)}px`;

    const small = innerWidth < 700;
    lab.style.display = dim.style.display = small ? "none" : "";
    if (!small) {
      const dy = Math.min(Math.max(px(top) + 34, 96), innerHeight - 30);
      dim.style.cssText = `top:${dy}px;left:${px(left)}px;width:${px(width)}px`;
      lab.textContent = px(width) + " px";
    }

    const pct = Math.round(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) * 100);
    hud.textContent = [
      "Sheet " + String(secs.indexOf(s) + 1).padStart(2, "0") + " / " + String(secs.length).padStart(2, "0"),
      name(s),
      px(width) + " \u00d7 " + px(r.height) + " px",
      pct + "% down"
    ].join("  \u00b7  ");
  }
  const ask = () => { if (on && !raf) raf = requestAnimationFrame(draw); };

  function set(v) {
    on = v;
    document.body.toggleAttribute("data-bp", v);
    if (btn) btn.setAttribute("aria-pressed", v);
    if (v) { shown = null; draw(); } else { raf && cancelAnimationFrame(raf); raf = 0; }
  }

  if (btn) btn.addEventListener("click", () => set(!on));
  addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable) return;
    const k = e.key.toLowerCase();
    if (k === "b") { e.preventDefault(); set(!on); }
    else if (k === "escape" && on) set(false);
  });
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
})();
