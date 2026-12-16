/* VeriCache Interactive Browser Lab (v409)
   Zero-LLM L1 (Redis Exact) -> L2 (FAISS Dense Vector) -> L2.5 (Bypass + Adaptive Tau + Entity/Number/Negation Guard) Simulator. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const qIn = $('#vc-q'), presetsWrap = $('#vc-presets');
  const tauFaq = $('#vc-tfaq'), tauTech = $('#vc-ttech'), guardBtn = $('#vc-guard');
  const faqV = $('#vc-tfaqv'), techV = $('#vc-ttechv');
  const verdictEl = $('#vc-verdict'), stagesEl = $('#vc-stages');
  const kpiLat = $('#vc-lat'), kpiCost = $('#vc-cost'), kpiFpr = $('#vc-fpr'), traceEl = $('#vc-trace');
  if (!qIn || !stagesEl) return;

  const CACHE = [
    { key: 'how do i sort a list in python?', type: 'tech', entities: ['python'], nums: [], neg: false, ans: 'Use sorted(lst) for a new list or lst.sort() for in-place O(n log n) Timsort in Python.' },
    { key: 'what is the total sales for q3 2025?', type: 'tech', entities: ['total', 'q3'], nums: ['3', '2025'], neg: false, ans: 'Q3 2025 total revenue across all regions was $4.82M (+11.4% QoQ).' },
    { key: 'how can i reset my password without email access?', type: 'faq', entities: ['password', 'email'], nums: [], neg: true, ans: 'Use your recovery codes or contact support with your account verification ID.' },
    { key: 'what is the refund window for annual plans?', type: 'faq', entities: ['refund', 'annual'], nums: [], neg: false, ans: 'Annual subscriptions are eligible for a full refund within 14 days of billing.' }
  ];

  const PRESETS = [
    { label: 'Exact Repeat (L1 Hit)', q: 'How do I sort a list in Python?', sim: 1.00, matchIdx: 0, exact: true },
    { label: 'Valid Paraphrase (L2.5 Hit)', q: 'Can I get a refund on a yearly plan?', sim: 0.87, matchIdx: 3, exact: false },
    { label: 'Entity Swap: Python → Java', q: 'How do I sort a list in Java?', sim: 0.90, matchIdx: 0, exact: false },
    { label: 'Metric/Year Swap: Q3 2026 Avg', q: 'What is the average sales for Q3 2026?', sim: 0.89, matchIdx: 1, exact: false },
    { label: 'Negation Flip: With vs Without', q: 'How can I reset my password with email access?', sim: 0.93, matchIdx: 2, exact: false },
    { label: 'Personal / Temporal Bypass', q: 'Summarize my latest email from today', sim: 0.84, matchIdx: 2, exact: false }
  ];

  const TEMPORAL = /\b(today|now|latest|current|my|yesterday|tonight|live)\b/i;
  const TECH_HINT = /\b(python|java|c\+\+|rust|sql|redis|fastapi|sort|list|sales|q[1-4]|average|total|api|docker|202\d)\b/i;
  const NEG_HINT = /\b(without|not|no|never|don't|cannot|can't)\b/i;
  const ENT_LEX = ['python', 'java', 'rust', 'javascript', 'c++', 'total', 'average', 'median', 'q1', 'q2', 'q3', 'q4', 'password', 'email', 'refund', 'annual', 'yearly', 'monthly'];

  let guardOn = true;
  let activePreset = PRESETS[2]; // Start on the iconic Python vs. Java false-hit trap!

  function norm(s) { return s.toLowerCase().replace(/\s+/g, ' ').trim(); }
  function extractEnts(s) {
    const lo = norm(s);
    const out = ENT_LEX.filter(w => new RegExp('\\b' + w.replace('+', '\\+') + '\\b', 'i').test(lo));
    return out.map(w => w === 'yearly' ? 'annual' : w);
  }
  function extractNums(s) { return (s.match(/\b\d+\b/g) || []); }

  function estimateSim(q) {
    const found = PRESETS.find(p => norm(p.q) === norm(q));
    if (found) return { sim: found.sim, idx: found.matchIdx, exact: found.exact };
    const nq = norm(q);
    for (let i = 0; i < CACHE.length; i++) {
      if (nq === CACHE[i].key) return { sim: 1.0, idx: i, exact: true };
    }
    const qToks = new Set(nq.replace(/[^a-z0-9 ]/g, '').split(' ').filter(w => w.length > 2));
    let best = 0, bestI = 0;
    CACHE.forEach((c, i) => {
      const cToks = new Set(c.key.replace(/[^a-z0-9 ]/g, '').split(' ').filter(w => w.length > 2));
      let inter = 0;
      qToks.forEach(w => { if (cToks.has(w)) inter++; });
      const jac = inter / Math.max(1, new Set([...qToks, ...cToks]).size);
      const sim = Math.min(0.95, 0.42 + jac * 0.62);
      if (sim > best) { best = sim; bestI = i; }
    });
    return { sim: Number(best.toFixed(2)), idx: bestI, exact: false };
  }

  function run() {
    const q = qIn.value.trim() || PRESETS[2].q;
    const tF = (+tauFaq.value) / 100;
    const tT = (+tauTech.value) / 100;
    faqV.textContent = tF.toFixed(2);
    techV.textContent = tT.toFixed(2);
    tauFaq.style.setProperty('--v', ((tF - 0.70) / 0.25 * 100) + '%');
    tauTech.style.setProperty('--v', ((tT - 0.75) / 0.22 * 100) + '%');

    const { sim, idx, exact } = estimateSim(q);
    const cand = CACHE[idx];
    const isTemporal = TEMPORAL.test(q);
    const isTech = TECH_HINT.test(q);
    const reqTau = isTech ? tT : tF;

    const qEnts = extractEnts(q), cEnts = cand.entities;
    const qNums = extractNums(q), cNums = cand.nums;
    const qNeg = NEG_HINT.test(q), cNeg = cand.neg;

    const entMismatch = qEnts.some(e => !cEnts.includes(e)) || cEnts.some(e => !qEnts.includes(e) && !['refund', 'annual'].includes(e));
    const numMismatch = qNums.join(',') !== cNums.join(',');
    const negMismatch = qNeg !== cNeg;

    let stage1 = exact ? 'HIT' : 'MISS';
    let stage2 = exact ? 'SKIP' : (sim >= 0.75 ? `CANDIDATE (${sim.toFixed(2)})` : `MISS (${sim.toFixed(2)})`);
    let stage25 = 'SKIP';
    let outcome = 'MISS', latMs = 890, saved = '$0.000', badgeCls = 'warn', reason = '';
    let falseHitLeaked = false;

    if (exact) {
      outcome = 'L1 EXACT HIT';
      latMs = 3;
      saved = '$0.0042';
      badgeCls = 'ok';
      reason = 'Normalized SHA-256 key matched directly in Redis L1. Zero embedding or cloud LLM cost.';
    } else if (!guardOn) {
      /* Static GPTCache-style baseline (fixed tau = tF) */
      stage25 = 'DISABLED (STATIC BASELINE)';
      if (sim >= tF) {
        if (isTemporal || entMismatch || numMismatch || negMismatch) {
          outcome = 'FALSE-POSITIVE HIT LEAKED';
          latMs = 34;
          saved = 'WRONG ANSWER';
          badgeCls = 'bad';
          falseHitLeaked = true;
          reason = `Static threshold (${tF.toFixed(2)}) accepted cosine=${sim.toFixed(2)} and served "${cand.key}" — returning a wrong cached answer!`;
        } else {
          outcome = 'L2 SEMANTIC HIT';
          latMs = 34;
          saved = '$0.0042';
          badgeCls = 'ok';
          reason = `Cosine similarity ${sim.toFixed(2)} exceeded static threshold ${tF.toFixed(2)}.`;
        }
      } else {
        outcome = 'CLOUD LLM FALLBACK';
        latMs = 910;
        saved = '$0.0000';
        badgeCls = 'warn';
        reason = `Cosine ${sim.toFixed(2)} fell below static threshold ${tF.toFixed(2)}. Routed to Cloud LLM API.`;
      }
    } else {
      /* Full VeriCache L2.5 Zero-LLM Verification Gate */
      if (isTemporal) {
        stage25 = 'BYPASS (TEMPORAL / PERSONAL)';
        outcome = 'SAFE MISS → CLOUD LLM';
        latMs = 885;
        saved = 'PROTECTED';
        badgeCls = 'ok';
        reason = 'L2.5 Contextual/Temporal Bypass detected personal/live tokens ("my", "latest", "today") and forced a fresh Cloud LLM call.';
      } else if (sim < reqTau) {
        stage25 = `REJECT (sim ${sim.toFixed(2)} < τ=${reqTau.toFixed(2)})`;
        outcome = 'SAFE MISS → CLOUD LLM';
        latMs = 905;
        saved = 'PROTECTED';
        badgeCls = 'ok';
        reason = `Query classified as ${isTech ? 'Code/Technical' : 'FAQ'} (adaptive τ=${reqTau.toFixed(2)}). Cosine ${sim.toFixed(2)} rejected safely before serving.`;
      } else if (entMismatch || numMismatch || negMismatch) {
        const flags = [entMismatch ? 'entity' : '', numMismatch ? 'number' : '', negMismatch ? 'negation' : ''].filter(Boolean).join(' + ');
        stage25 = `BLOCKED (${flags.toUpperCase()} GUARD)`;
        outcome = 'FALSE HIT BLOCKED → CLOUD LLM';
        latMs = 918;
        saved = 'PROTECTED';
        badgeCls = 'ok';
        reason = `Even with cosine=${sim.toFixed(2)}, L2.5 spaCy + regex guard caught a ${flags} mismatch against "${cand.key}" and prevented a false hit.`;
      } else {
        stage25 = `VERIFIED HIT (τ=${reqTau.toFixed(2)})`;
        outcome = 'L2.5 VERIFIED HIT';
        latMs = 48;
        saved = '$0.0042';
        badgeCls = 'ok';
        reason = `Cosine ${sim.toFixed(2)} ≥ adaptive τ=${reqTau.toFixed(2)} and all entity, number, and negation checks passed (~18× faster than Cloud LLM).`;
      }
    }

    kpiLat.textContent = `${latMs} ms`;
    kpiCost.textContent = saved;
    kpiFpr.textContent = falseHitLeaked ? 'LEAKED' : (guardOn ? '0% FPR' : 'UNVERIFIED');
    kpiFpr.style.color = falseHitLeaked ? '#ff6a45' : '';

    verdictEl.className = `alert ${badgeCls === 'bad' ? 'bad' : 'ok'}`;
    verdictEl.innerHTML = `<strong>${outcome}</strong> — ${reason}`;

    stagesEl.innerHTML = [
      { n: 'L1', name: 'Redis Exact (SHA-256)', st: stage1, hi: stage1 === 'HIT' },
      { n: 'L2', name: 'FAISS + MiniLM Vector', st: stage2, hi: !exact && sim >= 0.75 },
      { n: 'L2.5', name: 'Zero-LLM Guard Gate', st: stage25, hi: guardOn && !exact },
      { n: 'API', name: 'Cloud LLM Fallback', st: latMs > 500 ? 'CALLED (~900 ms)' : 'BYPASSED (SAVED)', hi: latMs > 500 }
    ].map(x => `<div class="vc-st${x.hi ? ' on' : ''}"><span class="m">${x.n}</span><b>${x.name}</b><i>${x.st}</i></div>`).join('');

    traceEl.innerHTML =
      `<b>prompt</b>      = "${q.replace(/</g, '&lt;')}"\n` +
      `<b>nearest_L2</b>  = "${cand.key}"  (cosine = ${sim.toFixed(2)})\n` +
      `<b>query_type</b>  = ${isTech ? 'CODE / TECHNICAL' : 'GENERAL FAQ'}  (adaptive_tau = ${reqTau.toFixed(2)})\n` +
      `<b>entities</b>    = query:[${qEnts.join(', ') || 'none'}] vs cache:[${cEnts.join(', ') || 'none'}] ${entMismatch ? '<u>MISMATCH</u>' : '<b>OK</b>'}\n` +
      `<b>numbers</b>     = query:[${qNums.join(', ') || 'none'}] vs cache:[${cNums.join(', ') || 'none'}] ${numMismatch ? '<u>MISMATCH</u>' : '<b>OK</b>'}\n` +
      `<b>negation</b>    = query:${qNeg} vs cache:${cNeg} ${negMismatch ? '<u>FLIPPED</u>' : '<b>OK</b>'}\n` +
      `<b>temporal</b>    = ${isTemporal ? '<u>BYPASS TRIGGERED</u>' : '<b>CACHEABLE</b>'}`;
  }

  /* Populate preset chips */
  presetsWrap.innerHTML = PRESETS.map((p, i) => `<button type="button" data-pi="${i}" class="${i === 2 ? 'act' : ''}">${p.label}</button>`).join('');
  presetsWrap.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = PRESETS[+btn.dataset.pi];
      activePreset = p;
      qIn.value = p.q;
      presetsWrap.querySelectorAll('button').forEach(b => b.classList.toggle('act', b === btn));
      run();
    });
  });

  qIn.value = activePreset.q;
  qIn.addEventListener('input', run);
  tauFaq.addEventListener('input', run);
  tauTech.addEventListener('input', run);
  guardBtn.addEventListener('click', () => {
    guardOn = !guardOn;
    guardBtn.setAttribute('aria-pressed', guardOn ? 'true' : 'false');
    guardBtn.textContent = guardOn ? 'L2.5 Guard: ON (VeriCache)' : 'L2.5 Guard: OFF (Static Cache)';
    run();
  });
  run();
})();
