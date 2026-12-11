/* Rank trace for "Ask my portfolio": one line per candidate chunk; it shows the rank at each stage (sparse, dense, fused). */
(() => {
  const cv = document.querySelector("#map");
  if (!cv) return;
  addEventListener("load", () => {
    if (typeof DOC === "undefined") return;
    const ctx = cv.getContext("2d");
    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const MONO = "'JetBrains Mono',ui-monospace,monospace";
    const LIME = "#d4ff3a";
    const STAGES = ["BM25 · sparse", "dense · char-grams", "fused · RRF"];
    const MAXR = 6;
    let W = 0, H = 0, rows = [], hv = -1, prog = 1, raf = 0, t0 = 0, wide = false;

    const css = (v, fb) => (getComputedStyle(document.documentElement).getPropertyValue(v) || fb).trim() || fb;

    function size() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      if (!W || !H) return;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      draw();
    }

    const rank = a => {
      const o = a.map((v, i) => i).sort((x, y) => a[y] - a[x]);
      const r = new Array(a.length);
      o.forEach((i, k) => { r[i] = k + 1; });
      return r;
    };

    function geom() {
      wide = W > 560;
      const padL = wide ? 24 : 12, padR = wide ? 130 : 12, padT = 40, padB = 16;
      const top = padT, bot = Math.max(top + 40, H - padB);
      const inner = Math.max(20, W - padL - padR);
      return { padL, top, bot, inner, xs: [0, 1, 2].map(k => padL + inner * k / 2) };
    }

    function label(text, x, y, align, color, weight) {
      ctx.font = (weight || 500) + " 10px " + MONO;
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.fillText(text, x, y);
    }

    function dot(x, y, color, lime) {
      ctx.beginPath();
      ctx.arc(x, y, lime ? 4.5 : 3, 0, 6.284);
      ctx.fillStyle = color;
      ctx.globalAlpha = lime ? 1 : .45;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    function draw() {
      if (!W || !H) return;
      const ink = css("--ink", "#0b0b0b"), mut = css("--mut", "#666");
      const g = geom(), { padL, top, bot, inner, xs } = g;
      const ys = r => top + (bot - top) * (Math.min(r, MAXR) - 1) / (MAXR - 1);
      ctx.clearRect(0, 0, W, H);
      ctx.textBaseline = "middle";

      const heads = wide ? STAGES : ["SPARSE", "DENSE", "FUSED"];
      heads.forEach((t, k) => {
        const al = wide ? "center" : k === 0 ? "left" : k === 2 ? "right" : "center";
        const hx = wide ? xs[k] : k === 0 ? 10 : k === 2 ? W - 10 : W / 2;
        label(t.toUpperCase(), hx, 18, al, mut, 500);
        ctx.strokeStyle = ink; ctx.globalAlpha = .16; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(xs[k], 30); ctx.lineTo(xs[k], bot); ctx.stroke();
        ctx.globalAlpha = 1;
      });

      if (!rows.length) {
        label(wide ? "ASK A QUESTION — EACH LINE IS ONE CHUNK AND ITS RANK AT EACH STAGE" : "ASK A QUESTION TO TRACE THE RANKS",
          W / 2, (top + bot) / 2, "center", mut, 500);
        return;
      }

      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, padL + inner * prog + 8, H); ctx.clip();

      rows.forEach(row => {
        const x2 = row.lime ? 1 : .3;
        ctx.strokeStyle = row.lime ? LIME : ink;
        ctx.globalAlpha = x2;
        ctx.lineWidth = row.lime ? 2 : 1.2;
        ctx.lineJoin = "round";
        ctx.beginPath();
        row.r.forEach((r, k) => { k ? ctx.lineTo(xs[k], ys(r)) : ctx.moveTo(xs[k], ys(r)); });
        ctx.stroke();
        ctx.globalAlpha = 1;
      });
      rows.forEach(row => row.r.forEach((r, k) => dot(xs[k], ys(r), row.lime ? LIME : ink, row.lime)));
      ctx.restore();

      rows.forEach(row => {
        const show = row.lime || row.i === hv;
        if (!show) return;
        const t = row.name.toUpperCase().slice(0, wide ? 17 : 14);
        const y = ys(row.r[2]);
        if (wide) {
          const right = xs[2] + 10 + 88 < W;
          label(t, right ? xs[2] + 10 : xs[2] - 10, y, right ? "left" : "right", row.lime ? ink : mut, row.lime ? 600 : 500);
        } else {
          ctx.font = "600 9px " + MONO;
          const tw = ctx.measureText(t).width, x = xs[2] - 8 - tw;
          ctx.fillStyle = css("--paper", "#e9e9e4");
          ctx.fillRect(x - 5, y - 8, tw + 10, 16);
          ctx.strokeStyle = row.lime ? LIME : ink;
          ctx.globalAlpha = row.lime ? 1 : .3; ctx.lineWidth = 1;
          ctx.strokeRect(x - 5.5, y - 8.5, tw + 11, 17);
          ctx.globalAlpha = 1;
          label(t, x, y, "left", row.lime ? ink : mut, 600);
        }
      });
    }

    function run() {
      cancelAnimationFrame(raf);
      const step = now => {
        const t = RM ? 1 : Math.min(1, (now - t0) / 720);
        prog = 1 - Math.pow(1 - t, 3);
        draw();
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }

    window.askMap = {
      reset() { rows = []; prog = 1; hv = -1; cancelAnimationFrame(raf); draw(); },
      show(R) {
        if (!R || !R.bm || !R.de || !R.rr || R.miss) { rows = []; prog = 1; draw(); return; }
        const rb = rank(R.bm), rd = rank(R.de), rf = rank(R.rr), ids = [];
        rb.forEach((r, i) => { if (r <= 5) ids.push(i); });
        rd.forEach((r, i) => { if (r <= 5 && ids.indexOf(i) < 0) ids.push(i); });
        rows = ids.map(i => ({ i, name: DOC[i].d[1], r: [rb[i], rd[i], rf[i]], lime: rf[i] <= 3 }))
          .sort((a, b) => a.r[0] - b.r[0]);
        hv = -1;
        prog = RM ? 1 : 0; t0 = performance.now();
        if (RM) draw(); else run();
      }
    };

    const near = (x, y) => {
      const g = geom(), ys = r => g.top + (g.bot - g.top) * (Math.min(r, MAXR) - 1) / (MAXR - 1);
      let best = -1, bd = 14;
      rows.forEach(row => row.r.forEach((r, k) => {
        const d = Math.hypot(g.xs[k] - x, ys(r) - y);
        if (d < bd) { bd = d; best = row.i; }
      }));
      return best;
    };

    cv.addEventListener("pointermove", e => {
      const b = cv.getBoundingClientRect(), i = near(e.clientX - b.left, e.clientY - b.top);
      if (i !== hv) { hv = i; draw(); }
    });
    cv.addEventListener("pointerleave", () => { if (hv !== -1) { hv = -1; draw(); } });

    size();
    addEventListener("resize", size);
    draw();
  });
})();
