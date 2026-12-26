/* Kavin JS · Exact Poster Scroll & Optical-Inversion Engine (Vanilla JS Port · v415)
   Drives hero disc expansion, bio word reveal, all 6 project deck transitions (iris/sweep/screen/rise/behind/register),
   6 geometric section handoffs, gliding Skills band, rolling Experience year reel, Activity odometer, and punched Cert tickets. */
(() => {
  'use strict';
  let e;
  const im = (e, t = 0, i = 1) => (e < t ? t : e > i ? i : e);
  const ig = (e, t, i) => e + (t - e) * i;
  const iv = (e, t, i) => (t === i ? (e < t ? 0 : 1) : im((e - t) / (i - t)));
  const iw = e => e;
  class Damped {
    constructor(e = 0, t = 6, i = 1e-4) { this.value = e; this.target = e; this.lambda = t; this.epsilon = i; }
    step(e) {
      if (this.value === this.target) return false;
      this.value = ig(this.target, this.value, Math.exp(-this.lambda * Math.max(0, e)));
      if (Math.abs(this.target - this.value) < this.epsilon) { this.value = this.target; return false; }
      return true;
    }
    snap(e = this.target) { this.value = this.target = e; }
  }
  const o = {
    Damped,
    clamp: im,
    lerp: ig,
    ramp: iv,
    lambdaFromScrub: e => Math.log(50) / Math.max(0.001, e),
    sweep: (e, t, i = 0.35) => { const n = im(i, 1e-4, 1); return im((e - im(t) * (1 - n)) / n); },
    ease: {
      linear: iw,
      inQuad: e => e * e,
      outQuad: e => 1 - (1 - e) * (1 - e),
      inOutQuad: e => (e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2),
      inCubic: e => e * e * e,
      outCubic: e => 1 - Math.pow(1 - e, 3),
      inOutCubic: e => (e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2),
      inQuart: e => e * e * e * e,
      outQuart: e => 1 - Math.pow(1 - e, 4),
      inOutQuart: e => (e < 0.5 ? 8 * e * e * e * e : 1 - Math.pow(-2 * e + 2, 4) / 2),
      inOutSine: e => -(Math.cos(Math.PI * e) - 1) / 2,
      smooth: e => e * e * (3 - 2 * e),
      smoother: e => e * e * e * (e * (6 * e - 15) + 10)
    }
  };

  /* Lightweight Auto-Sleeping Scroll & Layout Scheduler (Zero idle CPU, smooth wheel damping) */
  const state = { y: window.scrollY || 0, vw: window.innerWidth || 1, vh: window.innerHeight || 1, dt: 1 / 60, limit: 1 };
  const layoutCbs = new Set();
  let frameCbs = [];
  let raf = 0, lastT = -1, dirtyLayout = true, dirtyScroll = true, idleFrames = 0;
  let lastW = 0, lastH = 0;
  const isCoarse = () => matchMedia('(pointer: coarse)').matches;
  function kick() { if (!raf && !document.hidden) { lastT = -1; idleFrames = 0; raf = requestAnimationFrame(tick); } }
  function invalidateLayout() { dirtyLayout = true; kick(); }
  window.__pstInvalidateLayout = invalidateLayout;

  function tick(now) {
    raf = 0;
    if (document.hidden) return;
    const dt = lastT < 0 ? 1 / 60 : Math.min(0.08, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    let changed = false;
    if (dirtyLayout) {
      dirtyLayout = false;
      state.vw = window.innerWidth || 1;
      state.vh = window.innerHeight || 1;
      state.limit = Math.max(1, document.documentElement.scrollHeight - state.vh);
      lastW = state.vw; lastH = state.vh;
      for (const cb of layoutCbs) { try { cb(); } catch (err) { console.error('[poster-engine layout]', err); } }
      dirtyScroll = true; changed = true;
    }
    if (dirtyScroll) {
      dirtyScroll = false;
      const sy = window.scrollY || 0;
      if (sy !== state.y) { state.y = sy; changed = true; }
    }
    state.dt = dt;
    let keep = false;
    for (let i = 0; i < frameCbs.length; i++) {
      const sub = frameCbs[i];
      if (sub.dead) continue;
      if (changed || sub.wake) {
        sub.wake = false;
        let more = false;
        try { more = sub.cb(state); } catch (err) { sub.dead = true; }
        if (more === true && !sub.dead) { sub.wake = true; keep = true; }
      }
    }
    if (keep || changed || dirtyLayout || dirtyScroll) { idleFrames = 0; raf = requestAnimationFrame(tick); }
    else if (++idleFrames <= 2) { raf = requestAnimationFrame(tick); }
  }
  window.addEventListener('scroll', () => { dirtyScroll = true; kick(); }, { passive: true });
  window.addEventListener('resize', () => {
    const w = window.innerWidth, h = window.innerHeight;
    if (w === lastW && Math.abs(h - lastH) < 160 && isCoarse()) { dirtyScroll = true; kick(); return; }
    invalidateLayout();
  }, { passive: true });
  window.addEventListener('load', invalidateLayout);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(invalidateLayout);
  const a = {
    onLayout(cb) { layoutCbs.add(cb); invalidateLayout(); return () => layoutCbs.delete(cb); },
    onScrollFrame(cb) {
      const sub = { cb, wake: true, dead: false };
      frameCbs.push(sub); kick();
      return { off() { sub.dead = true; frameCbs = frameCbs.filter(x => x !== sub); } };
    }
  };


  /* Smooth Inertial Wheel Scroll (Desktop mouse-wheel only; never hijacks touch, trackpad pinch, or inner scroll panels) */
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let wTarget = window.scrollY || 0, wCur = wTarget, wRaf = 0, wActive = false;
    function wCanScrollInner(el, dy) {
      for (let c = el; c && c !== document.body && c !== document.documentElement; c = c.parentElement) {
        if (c.tagName === 'DIALOG' && c.open) return true;
        if (c.scrollHeight > c.clientHeight + 2) {
          const ov = getComputedStyle(c).overflowY;
          if (ov === 'auto' || ov === 'scroll') {
            if (dy > 0 ? c.scrollTop + c.clientHeight < c.scrollHeight - 1 : c.scrollTop > 1) return true;
          }
        }
      }
      return false;
    }
    function wStep() {
      wRaf = 0;
      const diff = wTarget - wCur;
      if (Math.abs(diff) < 0.6) {
        wCur = wTarget;
        window.scrollTo(0, Math.round(wCur));
        wActive = false;
        return;
      }
      wCur += diff * 0.14;
      window.scrollTo(0, wCur);
      wRaf = requestAnimationFrame(wStep);
    }
    window.addEventListener('wheel', e => {
      if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      if (document.documentElement.classList.contains('ffl-lock')) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.target && e.target.closest && e.target.closest('.a3-cv, #rm, #kjs-pit, .kjs-ai-panel, .kjs-pal-menu')) return;
      if (wCanScrollInner(e.target, e.deltaY)) return;
      e.preventDefault();
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const mult = e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? window.innerHeight * 0.85 : 1;
      if (!wActive) wTarget = wCur = window.scrollY || 0;
      wTarget = im(wTarget + e.deltaY * mult, 0, max);
      wActive = true;
      if (!wRaf) wRaf = requestAnimationFrame(wStep);
    }, { passive: false });
    window.addEventListener('scroll', () => {
      if (!wActive) wTarget = wCur = window.scrollY || 0;
    }, { passive: true });
    window.addEventListener('pointerdown', () => {
      if (wRaf) { cancelAnimationFrame(wRaf); wRaf = 0; }
      wActive = false;
    }, { passive: true });
  }

  /* Smooth Cubic Anchor Navigation */
  let anchorRaf = 0;
  function glideTo(targetY) {
    cancelAnimationFrame(anchorRaf);
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const to = im(targetY, 0, max);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { window.scrollTo(0, to); return; }
    const from = window.scrollY || 0, dist = to - from;
    if (Math.abs(dist) < 2) return;
    const dur = im(Math.abs(dist) * 0.34, 380, 920), t0 = performance.now();
    function step(now) {
      const p = im((now - t0) / dur, 0, 1);
      window.scrollTo(0, from + dist * o.ease.inOutCubic(p));
      if (p < 1) anchorRaf = requestAnimationFrame(step);
    }
    anchorRaf = requestAnimationFrame(step);
  }
  window.addEventListener('wheel', () => { if (anchorRaf) { cancelAnimationFrame(anchorRaf); anchorRaf = 0; } }, { passive: true });
  window.addEventListener('touchstart', () => { if (anchorRaf) { cancelAnimationFrame(anchorRaf); anchorRaf = 0; } }, { passive: true });
  document.addEventListener('click', e => {
    const el = e.target && e.target.closest && e.target.closest('a[href^="#"], a[href^="/#"]');
    if (!el) return;
    const rawH = el.getAttribute('href') || '';
    const isRootHash = rawH.startsWith('/#');
    if (isRootHash && location.pathname !== '/' && location.pathname !== '/index.html') return;
    const h = isRootHash ? rawH.slice(1) : rawH;
    if (!h || h === '#' || h === '#tldr') return;
    if (h === '#top') { e.preventDefault(); glideTo(0); return; }
    const target = document.querySelector(h);
    if (!target) return;
    e.preventDefault();
    let y = 0;
    if (target.classList.contains('pst-body') && target.parentElement) {
      let p = target.parentElement;
      while (p) { y += p.offsetTop; p = p.offsetParent; }
      const pin = target.parentElement.querySelector('[data-pin]');
      if (pin) y += pin.offsetHeight;
    } else {
      let cur = target;
      while (cur) { y += cur.offsetTop; cur = cur.offsetParent; }
    }
    glideTo(y);
  });

  /* Exact Poster Motion Helpers & Choreographer */
let n=(t,e=100)=>Math.round(t*e)/e;function i(t,e){let l=0,r=0,o=t;for(;o&&o!==e;){l+=o.offsetLeft,r+=o.offsetTop;let a=o.offsetParent;if(!a)break;if(a!==e&&!e.contains(a)){let l=e.getBoundingClientRect(),r=t.getBoundingClientRect();return{x:r.left-l.left,y:r.top-l.top}}o=a}return{x:l,y:r}}function s(t){let e=0,l=0,r=t;for(;r;)e+=r.offsetLeft,l+=r.offsetTop,r=r.offsetParent;return{x:e,y:l,w:t.offsetWidth,h:t.offsetHeight}}let p={iris:1,shear:1,bars:7,doors:2,clock:1,slats:9,curtain:1,point:1,corners:2,comb:6,chevron:1,frame:1,eye:1,spiral:12,lift:1,arch:1,valley:1,stair:1,peak:1,tilt:1,wave:1},f=t=>Math.round(10*t)/10,u="inset(0px 0px 100% 0px)";function c(t,e,l,r,a){let n=o.ease.inOutSine(t),i=(l+1)*(1-n)+(-r-1)*n,s=a.map(([t,l])=>`${f(-2+t*(e+4))}px ${f(i+l*r)}px`);return`polygon(${s.join(", ")}, ${f(e+2)}px ${f(l+2)}px, -2px ${f(l+2)}px)`}let h=(t,e=24)=>Array.from({length:e+1},(l,r)=>[r/e,t(r/e)]),d=t=>parseFloat(t??"")||0,x=(t,e)=>.05>Math.abs(t)&&.05>Math.abs(e)?"":`translate3d(${n(t)}px,${n(e)}px,0)`,m=o.ease.outCubic,y=o.ease.inOutCubic,b=t=>s(t).y;function g(t){for(let e=t.previousElementSibling;e;e=e.previousElementSibling){if(!(e instanceof HTMLElement))continue;let l=getComputedStyle(e);if("none"!==l.display&&"fixed"!==l.position&&"absolute"!==l.position)return("sticky"===l.position?g(e):e.offsetTop)+e.offsetHeight+Math.max(d(l.marginBottom),d(getComputedStyle(t).marginTop))}let e=t.parentElement;return(e?d(getComputedStyle(e).paddingTop):0)+d(getComputedStyle(t).marginTop)}let v=(t,e,l,r=2,o=1)=>e-t.y>r*t.vh||e+l-t.y<-o*t.vh,$=(t,e)=>d(getComputedStyle(t).getPropertyValue(e));function w(t,e,l,r){let o=[`${n(t)}px ${n(e)}px`];for(let a=0;a<=12;a++){let i=r*a/12;o.push(`${n(t+l*Math.sin(i))}px ${n(e-l*Math.cos(i))}px`)}return`polygon(${o.join(", ")})`}function S(t,e){if(!e)return null;let l=Math.max(t.l,e.l),r=Math.min(t.r,e.r),o=Math.max(t.t,e.t),a=Math.min(t.b,e.b);return r-l<.5||a-o<.5?null:`inset(${n(o-t.t)}px ${n(t.r-r)}px ${n(t.b-a)}px ${n(l-t.l)}px)`}function M(t){let e=t?.querySelector("[data-pdisc]"),l=t?.querySelector("[data-pink='b']"),r=t?.querySelector("[data-pmeasure]");return t&&e&&l&&r?{poster:t,disc:e,inkB:l,rings:[...t.querySelectorAll("[data-ring]")],foot:[...t.querySelectorAll("[data-pink='a'] [data-foot] > span")],G:{W:1200,H:800,cx:600,cy:400,r0:200,rmax:800}}:null}function k(t){let e=t.poster.querySelector("[data-pmeasure]"),l=t.G;l.W=t.poster.offsetWidth,l.H=t.poster.offsetHeight,l.cx=l.W/2,l.cy=e.offsetTop,l.r0=e.offsetWidth/2,l.rmax=Math.hypot(Math.max(l.cx,l.W-l.cx),Math.max(l.cy,l.H-l.cy))+2}let q=t=>t.foot.map(e=>{let l=i(e,t.poster);return{l:l.x,t:l.y,r:l.x+e.offsetWidth,b:l.y+e.offsetHeight}}),H=(t,e,l)=>{let r=.01>Math.abs(l)?"":`rotate(${n(l,100)}deg)`;for(let l of e.rings)t.tf(l,r)};
  function bootPoster() {
    const rmQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    let cleanup = null;
    function mount() {
      if (cleanup) { try { cleanup(); } catch (err) {} cleanup = null; }
      const A = rmQ.matches;
      cleanup = (() => {
let l,r,E,C,W,T,P,B=document.querySelector("main.pst");if(!B||new URLSearchParams(window.location.search).has("lite")||document.documentElement.classList.contains("ff-lite"))return;let O=!A,L=(l=new Map,{put:r=(t,e,r)=>{if(!t)return;let o=l.get(t);if(o||(o=new Map,l.set(t,o)),o.get(e)===r)return;o.set(e,r);let a=t.style;e.startsWith("--")?a.setProperty(e,r):a[e]=r},clear:()=>{for(let[t,e]of l){let l=t.style;for(let t of e.keys())t.startsWith("--")?l.removeProperty(t):l[t]=""}l.clear()},op:(t,e)=>r(t,"opacity",String(n(e<0?0:e>1?1:e,1e3))),tf:(t,e)=>r(t,"transform",e),clip:(t,e)=>r(t,"clipPath",e),vis:(t,e)=>r(t,"visibility",e?"visible":"hidden")}),G=[()=>L.clear()];for(let t of B.querySelectorAll(".pst-img")){let e=()=>t.closest(".pst-orb-disc")?.setAttribute("data-failed","");t.complete&&0===t.naturalWidth&&t.currentSrc?e():(t.addEventListener("error",e),G.push(()=>t.removeEventListener("error",e)))}O&&(B.setAttribute("data-live",""),G.push(()=>B.removeAttribute("data-live")));let D=(E=[...B.querySelectorAll(".pst-sec[data-tail]")],t=>{let e=new Map,l=new Map;for(let r of t){for(let[t,l]of r.ends?.()??[])Number.isFinite(l)&&e.set(t,Math.max(e.get(t)??-1/0,l));let t=r.lead?.();t&&Number.isFinite(t[1])&&l.set(t[0],t[1])}let r=!1;for(let t of E){let o=e.get(t),a=l.get(t),n="";if(void 0!==o&&void 0!==a){let e=d(getComputedStyle(t,"::after").height);n=`${Math.max(0,Math.round(e+o-8-a))}px`}n!==(t.style.getPropertyValue("--tl")??"")&&(r=!0),L.put(t,"--tl",n)}return r}),j=[(C=[...B.querySelectorAll(".pst-sec[data-tail] > .pst-body")],W=B.querySelector(".pst-bezel-win"),T=B.querySelector(".pst-ho"),P=[],{measure:(t,l)=>{let r=Math.max(l,T?.offsetHeight??0),o=W?d(getComputedStyle(W).top):14;for(let t of(P=[],C)){let l=t.offsetHeight;L.put(t,"--bh",O?`${l}px`:"");let a=0;if(O&&l>r+1){let n=l-r,{spans:s,low:p}=function(t){let l=new Map,r=t=>{let e=l.get(t);return e||(e=getComputedStyle(t),l.set(t,e)),e},o=new Map,a=e=>{if(e===t||!e.parentElement)return null;let l=o.get(e);if(void 0!==l)return l;let n=r(e).position,i="sticky"===n||"fixed"===n?e:a(e.parentElement);return o.set(e,i),i},n=new Map,s=e=>{let l=a(e);if(!l)return i(e,t).y;let o=(e=>{if(n.has(e))return n.get(e)??null;let l=null,o=r(e),a=e.parentElement;if(a&&a!==t&&"sticky"===o.position&&"auto"===o.top&&"auto"!==o.bottom){let n=r(a);"flex"===n.display&&"column"===n.flexDirection&&"flex-end"===n.justifyContent&&e===a.lastElementChild&&(l=i(a,t).y+a.offsetHeight-d(n.borderBottomWidth)-d(n.paddingBottom)-d(o.marginBottom)-e.offsetHeight)}return n.set(e,l),l})(l);return null===o?null:o+(e===l?0:i(e,l).y)},p=new Set,f=0;for(let e of t.querySelectorAll("*")){if(!(e instanceof HTMLElement)||!e.offsetHeight)continue;let l=r(e),o=0===e.childElementCount;if(!a(e)&&(o||"rgba(0, 0, 0, 0)"!==l.backgroundColor||"none"!==l.backgroundImage||d(l.borderBottomWidth)>0)&&(f=Math.max(f,i(e,t).y+e.offsetHeight)),![...e.childNodes].some(t=>3===t.nodeType&&(t.textContent??"").trim()))continue;let n=e;for(;n&&n!==t&&("inline"===r(n).display||"contents"===r(n).display);)n=n.parentElement;n&&n!==t&&p.add(n)}let u=[];for(let l of p){let o=r(l),a=s(l);if(null===a||"visible"!==o.visibility||l.closest(".pst-sr"))continue;let n=a+d(o.borderTopWidth)+d(o.paddingTop),i=l.offsetHeight-d(o.borderTopWidth)-d(o.paddingTop)-d(o.paddingBottom)-d(o.borderBottomWidth);if(i<1)continue;let p=d(o.lineHeight)||1.2*(d(o.fontSize)||16),f=Math.max(1,Math.round(i/p)),[c,h]=function(t,l,r){let o=d(t.fontSize)||16;if(void 0===e&&(e=document.createElement("canvas").getContext("2d")),e){e.font=`${t.fontStyle} ${t.fontWeight} ${t.fontSize} ${t.fontFamily}`;let o=e.measureText("uppercase"===t.textTransform?l.toUpperCase():l),a=o.fontBoundingBoxAscent,n=o.fontBoundingBoxDescent;if(Number.isFinite(a)&&Number.isFinite(n)&&a+n>0){let t=(r-(a+n))/2+a;return[t-o.actualBoundingBoxAscent,t+o.actualBoundingBoxDescent]}}let a=Math.max(0,(1.2*o-r)/2);return[-a,r+a]}(o,(l.textContent??"").replace(/\s+/g," ").trim(),p),x=-1/0,m=1/0;for(let e=l.parentElement;e&&e!==t;e=e.parentElement){if("visible"===r(e).overflowY)continue;let t=s(e);null!==t&&(x=Math.max(x,t),m=Math.min(m,t+e.offsetHeight))}let y=(t,e)=>{let l=Math.max(t,x),r=Math.min(e,m);r-l>=1&&u.push([l,r])};if(f<=3)y(n+c,n+(f-1)*p+h);else for(let t=0;t<f;t++)y(n+t*p+c,n+t*p+h)}u.sort((t,e)=>t[0]-e[0]);let c=[];for(let t of u){let e=c[c.length-1];e&&t[0]<=e[1]?e[1]=Math.max(e[1],t[1]):c.push([t[0],t[1]])}return{spans:c,low:f}}(t);a=function(t,e,l,r){let o=e=>t.every(([t,l])=>l<=e-1||t>=e+10);if(o(e))return 0;let a=null;for(let[n,i]of t)for(let t of[i+1,n-10]){let n=t-e;!(n<-l||n>r||null!==a&&Math.abs(n)>=Math.abs(a))&&o(t)&&(a=n)}return a??0}(s,n+o,Math.min(Math.max(0,l-d(getComputedStyle(t).paddingBottom)-p),n),.5*r)}L.put(t,"--hs",O&&a?`${n(a)}px`:"");let s=t.parentElement;O&&P.push([s,b(s)+g(t)+Math.max(0,l+n(a)-r)])}},frame:()=>void 0,ends:()=>P}),...[...B.querySelectorAll(".pst-ho")].map(t=>{let e=t.parentElement,l=t.dataset.ho??"curtain",r=[...t.querySelectorAll(".pst-ho-p")],a=[...B.querySelectorAll(".pst-sec")],i=a[a.indexOf(e)-1]??null,s={top:0,ho:600,H:800,W:1200,vh:800,show:0},d=null,x=!1;return{measure:(a,i)=>{s.top=b(e),s.W=a,s.vh=i,s.H=Math.max(i,t.offsetHeight),d=1===r.length?function(t,e,l){let r=(t,r)=>{let a=t+l+4,n=r.map(([l,r])=>`${f(-2+l*(e+4))}px ${f(r*t)}px`);return{clip:`polygon(${n.join(", ")}, ${f(e+2)}px ${f(a+2)}px, -2px ${f(a+2)}px)`,h:a,y:e=>{let r=o.ease.inOutSine(e);return(l+1)*(1-r)+(-t-1)*r},low:t*Math.max(...r.map(([,t])=>t))}};switch(t){case"arch":return r(.2*l,h(t=>(2*t-1)**2));case"valley":return r(.2*l,h(t=>1-(2*t-1)**2));case"stair":return r(.18*l,[[0,0],[1/3,0],[1/3,.5],[2/3,.5],[2/3,1],[1,1]]);case"peak":return r(.2*l,[[0,1],[.5,0],[1,1]]);case"tilt":return r(.21*e,[[0,0],[1,1]]);case"wave":return r(.1*l,h(t=>.5-.5*Math.cos(4*Math.PI*t),32));case"shear":{let t=.21*e,r=t+l+4;return{clip:`polygon(0px ${f(t)}px, ${f(e)}px 0px, ${f(e)}px ${f(r+2)}px, 0px ${f(r+2)}px)`,h:r,y:e=>(l+t)*(1-o.ease.inOutSine(e))-t,low:t}}case"lift":return{clip:"none",h:l+2,y:t=>l*(1-o.ease.inOutSine(t)),low:0};default:return null}}(l,s.W,s.H):null,s.ho=d?((t,e)=>{for(let l=.9*e;l<2*e;l+=.01*e){let r=!0;for(let o=0;o<=60&&r;o++){let a=o/60;t.y(a)+t.low>e+l-.8*e-a*l-.04*e&&(r=!1)}if(r)return l}return 2*e})(d,i):1.1*i,t.toggleAttribute("data-sheet",!!d);let p=r[0];if(L.put(p,"--sh",d?`${n(d.h)}px`:""),L.put(p,"--sc",d?d.clip:""),d&&!x&&L.tf(p,`translate3d(0,${n(d.y(0))}px,0)`),s.show=0,d){let t=i-($(e,"--fb")||14)-1,l=0,r=1;for(let e=0;e<24;e++){let e=(l+r)/2;d.y(e)>t?l=e:r=e}s.show=l}},frame:e=>{let a=s.top-e.vh-s.ho+.8*e.vh,i=s.top-e.vh+.8*e.vh,m=!e.still&&e.y>a&&e.y<s.top+2;if(m!==x&&(x=m,L.vis(t,m)),!m)return;let y=(0,o.ramp)(e.y,a,i);if(d)return void L.tf(r[0],`translate3d(0,${n(d.y(y))}px,0)`);let b=function(t,e,l,r){let a=p[t];if(e<=0)return Array.from({length:a},()=>u);if(e>=1)return Array.from({length:a},()=>"none");let n=l/2,i=r/2;switch(t){case"iris":{let t=o.ease.inOutCubic(e);return[`circle(${f(t*(Math.hypot(l,r)+2))}px at ${f(l)}px ${f(r)}px)`]}case"shear":{let t=o.ease.inOutSine(e),a=.21*l,n=(r+a)*(1-t);return[`polygon(0px ${f(n)}px, ${f(l)}px ${f(n-a)}px, ${f(l)}px ${f(r)}px, 0px ${f(r)}px)`]}case"bars":return Array.from({length:a},(t,l)=>{let n=l*r/a,i=r/a+1,s=o.ease.outCubic((0,o.sweep)(e,l/(a-1),.5));return s<=0?u:`inset(${f(n)}px 0px ${f(Math.max(0,r-n-s*i))}px 0px)`});case"doors":{let t=o.ease.inOutCubic(e)*(l/2+1);return[`inset(0px ${f(l-t)}px 0px 0px)`,`inset(0px 0px 0px ${f(l-t)}px)`]}case"clock":{let t=o.ease.inOutCubic(e),a=Math.hypot(l,r),s=t*Math.PI*2,p=[`${f(n)}px ${f(i)}px`];for(let t=0;t<=12;t++){let e=s*t/12;p.push(`${f(n+a*Math.sin(e))}px ${f(i-a*Math.cos(e))}px`)}return[`polygon(${p.join(", ")})`]}case"slats":return Array.from({length:a},(t,n)=>{let i=n*l/a,s=(n+1)*l/a+1,p=o.ease.outQuart((0,o.sweep)(e,n/(a-1),.55));return p<=0?u:`inset(${f(r-p*r)}px ${f(Math.max(0,l-s))}px 0px ${f(i)}px)`});case"arch":return[c(e,l,r,.2*r,h(t=>(2*t-1)**2))];case"valley":return[c(e,l,r,.2*r,h(t=>1-(2*t-1)**2))];case"stair":return[c(e,l,r,.18*r,[[0,0],[1/3,0],[1/3,.5],[2/3,.5],[2/3,1],[1,1]])];case"peak":return[c(e,l,r,.2*r,[[0,1],[.5,0],[1,1]])];case"tilt":return[c(e,l,r,.21*l,[[0,0],[1,1]])];case"wave":return[c(e,l,r,.1*r,h(t=>.5-.5*Math.cos(4*Math.PI*t),32))];case"lift":{let t=o.ease.inOutSine(e);return[`inset(${f(r*(1-t))}px 0px 0px 0px)`]}case"curtain":{let t=o.ease.inOutCubic(e);return[`inset(0px 0px ${f(r*(1-t))}px 0px)`]}case"point":{let t=o.ease.inOutQuart(e),a=.7*l,n=.36*r,i=1-t;return[`inset(${f(n*i)}px ${f((l-a)*i)}px ${f((r-n)*i)}px ${f(a*i)}px)`]}case"corners":{let t=Math.min(1,1.004*o.ease.inOutCubic(e));return[`polygon(0px 0px, ${f(t*l)}px 0px, 0px ${f(t*r)}px)`,`polygon(${f(l)}px ${f(r)}px, ${f(l-t*l)}px ${f(r)}px, ${f(l)}px ${f(r-t*r)}px)`]}case"comb":{let t=f(l-o.ease.inOutCubic(e)*(l+1));return Array.from({length:a},(e,l)=>{let o=l*r/a,n=Math.max(0,r-(l+1)*r/a-1);return l%2==0?`inset(${f(o)}px ${t}px ${f(n)}px 0px)`:`inset(${f(o)}px 0px ${f(n)}px ${t}px)`})}case"chevron":{let t=o.ease.inOutCubic(e),a=.3*l,n=-a+t*(l+a+2);return[`polygon(-2px 0px, ${f(n)}px 0px, ${f(n+a)}px ${f(i)}px, ${f(n)}px ${f(r)}px, -2px ${f(r)}px)`]}case"frame":{let t=o.ease.inOutQuart(e),a=l/2*(1-t),s=r/2*(1-t),p=`${f(n-a)}px ${f(i-s)}px`,u=`${f(n+a)}px ${f(i-s)}px`,c=`${f(n+a)}px ${f(i+s)}px`,h=`${f(n-a)}px ${f(i+s)}px`;return[`polygon(evenodd, 0px 0px, ${f(l)}px 0px, ${f(l)}px ${f(r)}px, 0px ${f(r)}px, 0px 0px, ${p}, ${u}, ${c}, ${h}, ${p})`]}case"eye":{let t=o.ease.inOutCubic(e),a=.8*l,s=.92*t*r,p=[],u=[];for(let t=0;t<=20;t++){let e=t/20*l,r=(e-n)/a,o=s*Math.max(0,1-r*r);p.push(`${f(e)}px ${f(i-o)}px`),u.unshift(`${f(e)}px ${f(i+o)}px`)}return[`polygon(${[...p,...u].join(", ")})`]}case"spiral":{let t=l>=r?4:3,n=a/t,i=l/t,s=r/n,p=function(t,e){let l=[],r=0,o=e-1,a=0,n=t-1;for(;r<=o&&a<=n;){for(let t=a;t<=n;t++)l.push([t,r,"r"]);for(let t=r+1;t<=o;t++)l.push([n,t,"d"]);if(r<o)for(let t=n-1;t>=a;t--)l.push([t,o,"l"]);if(a<n)for(let t=o-1;t>r;t--)l.push([a,t,"u"]);r++,o--,a++,n--}return l}(t,n),c=Array.from({length:a},()=>u);return p.forEach(([n,p,u],h)=>{let d=o.ease.inOutSine((0,o.sweep)(e,h/(a-1),.22));if(d<=0)return;let x=n*i-.5,m=p*s-.5,y=(n+1)*i+.5,b=(p+1)*s+.5,[g,v,$,w]=[x,m,y,b];"r"===u?$=x+d*(y-x):"l"===u?g=y-d*(y-x):"d"===u?w=m+d*(b-m):v=b-d*(b-m),c[p*t+n]=`inset(${f(Math.max(0,v))}px ${f(Math.max(0,l-$))}px ${f(Math.max(0,r-w))}px ${f(Math.max(0,g))}px)`}),c}}}(l,y,s.W,s.H);r.forEach((t,e)=>L.clip(t,b[e]??"none"))},dispose:()=>t.removeAttribute("data-sheet"),lead:()=>i?[i,s.top-s.vh-s.ho+.8*s.vh+s.show*s.ho]:null}}),function(t,e){let l=t.querySelector("[data-tick]"),r=l?.firstElementChild;if(!l||!r)return null;let o=1e3;return{measure:()=>{o=Math.max(1,r.scrollWidth/2)},frame:t=>{if(t.still)return void e.tf(l,"");let r=-(.32*t.yb%o);e.tf(l,`translate3d(${n(r)}px,0,0)`)}}}(B,L),function(t,e){let l=t.querySelector("[data-hero]"),r=l?.querySelector("[data-pin]"),a=M(r?.querySelector("[data-poster]"));if(!l||!r||!a)return null;let i={top:0,tip:800,pinH:0},s=[];return{measure:(t,e,o)=>{i.top=b(l),i.tip=(o?.8:1)*e,i.pinH=r.offsetHeight,k(a),s=q(a)},frame:t=>{if(t.still){e.clip(a.disc,""),e.clip(a.inkB,""),H(e,a,0);return}if(v(t,i.top,i.pinH,1,.3))return;let l=o.ease.inOutSine((0,o.ramp)(t.yb,i.top+.04*t.vh,i.top+i.tip)),r=a.G,s=l<=0?"":`circle(${n(r.r0+(r.rmax-r.r0)*l)}px at ${n(r.cx)}px ${n(r.cy)}px)`;e.clip(a.disc,s),e.clip(a.inkB,s),H(e,a,Math.max(0,t.yb-i.top)/t.vh*34)},clear:t=>{if(!s.length||t.y>i.top+i.pinH)return[];let e=t.still||t.y<i.top?i.top-t.y:Math.min(0,i.top+i.pinH-a.G.H-t.y);return s.map(t=>({l:t.l,r:t.r,t:t.t+e,b:t.b+e}))}}}(B,L),function(t,e){let l=t.querySelector("[data-hero]"),r=l?.querySelector(".pst-bio"),a=r?[...r.querySelectorAll("[data-wi]")]:[];if(!l||!r||!a.length)return null;let s=[],p={top:0,h:0,stick:0,vh:800},f=(t,e,l)=>Math.min(t.top-.6*l,p.stick-.04*l+.012*e*l);return{measure:(t,e)=>{p.vh=e,p.h=r.offsetHeight,p.top=b(l)+g(r),p.stick=p.top-Math.min(0,e-p.h-$(r,"--hs"));let o=new Map;for(let t of a){let e=Math.round(i(t.parentElement,r).y);o.set(e,[...o.get(e)??[],t])}s=[...o.entries()].sort((t,e)=>t[0]-e[0]).map(([t,e])=>({els:e,top:p.top+t}))},frame:t=>{!t.still&&v(t,p.top,p.h)||s.forEach((l,r)=>{let a=f(l,r,t.vh),i=t.still?1:m((0,o.ramp)(t.yb,a-.34*t.vh,a)),s=i>=1?"":`translate3d(0,${n((1-i)*112,100)}%,0)`;for(let t of l.els)e.tf(t,s)})},ends:()=>[[l,Math.max(...s.map((t,e)=>f(t,e,p.vh)))]]}}(B,L),function(t,e){let l=t.querySelector("[data-deck]");if(!l)return null;let r=[...l.querySelectorAll("[data-cmark]")],a=[...l.querySelectorAll(".pst-card")];if(!a.length||r.length!==a.length)return null;let s=a[0].classList.contains("pst-chead")?a[0]:null,p=s?[...s.querySelectorAll("[data-ml]")]:[],f=a.map(t=>{let e,l,r,o,a=t.querySelector("[data-ct] [data-ctin]"),n=t.querySelector("[data-cti] [data-ctin]"),i=t.querySelector("canvas[data-screen]"),s=t.querySelector("[data-odisc]");return{el:t,v:t.dataset.proj??"head",cap:t.dataset.cap??"none",enter:0,stick:0,orb:t.querySelector("[data-orb]"),disc:s,pic:s?.querySelector("[data-opic]")??s?.querySelector(".pst-cover")??null,ring:t.querySelector("[data-oring]"),inA:a,inB:n,cut:t.querySelector("[data-ctcut]"),a:[a?.querySelector(".pst-ct-a:not(.is-ol)"),n?.querySelector(".pst-ct-a")].filter(Boolean),b:[a?.querySelector(".pst-ct-b:not(.is-ol)"),n?.querySelector(".pst-ct-b")].filter(Boolean),ol:a?[...a.querySelectorAll("[data-ctol]")]:[],text:{blocks:[...t.querySelectorAll("[data-text]")].map(t=>({el:t,w:0,h:0,right:!1,lines:[]})),words:[...t.querySelectorAll("[data-text] [data-w]")].map(t=>({el:t,line:0,side:1})),lines:1},mv:[],scr:i?(e=i.getContext("2d"),l={w:1,h:1,P:18,ink:"#000",tiles:[],last:-1,shown:!1},r=t=>{t!==l.shown&&(l.shown=t,i.style.visibility=t?"visible":"")},o=(t,e,r)=>{t.beginPath(),t.moveTo(e,0),t.lineTo(r,0),t.lineTo(r-l.h,l.h),t.lineTo(e-l.h,l.h),t.closePath(),t.fill()},{measure:(r,o)=>{if(!e)return;let a=Math.min(o?1.5:2,window.devicePixelRatio||1);l.w=Math.max(1,Math.round(t.offsetWidth*a)),l.h=Math.max(1,Math.round(t.offsetHeight*a)),i.width!==l.w&&(i.width=l.w),i.height!==l.h&&(i.height=l.h),l.P=Math.max(8,2*Math.round((o?11:Math.min(22,Math.max(15,.012*r)))*a/2)),l.ink=getComputedStyle(t).backgroundColor;let n=l.P/2+.75;l.tiles=[];for(let t=0;t<18;t++){let r=n*(t+.5)/18,o=document.createElement("canvas");o.width=l.P,o.height=l.P;let a=o.getContext("2d");if(!a||r>=l.P/2+.5){l.tiles.push(null);continue}for(let[t,e]of(a.fillStyle=l.ink,a.fillRect(0,0,l.P,l.P),a.globalCompositeOperation="destination-out",a.beginPath(),[[0,0],[l.P,0],[0,l.P],[l.P,l.P],[l.P/2,l.P/2]]))a.moveTo(t+r,e),a.arc(t,e,r,0,2*Math.PI);a.fill(),l.tiles.push(e.createPattern(o,"repeat"))}l.last=-1},draw:t=>{if(!e)return;if(t>=1)return void r(!1);r(!0);let a=Math.round(600*Math.max(0,t))/600;if(a===l.last)return;l.last=a,e.setTransform(1,0,0,1,0,0),e.clearRect(0,0,l.w,l.h);let n=l.w+l.h,i=1.4*a*n,s=i-.4*n,p=(i-s)/18;e.fillStyle=l.ink,o(e,i,n+2);for(let t=0;t<18;t++){let r=i-t*p+1.5,a=i-(t+1)*p-1.5;if(r<=0||a>=n)continue;let s=l.tiles[t];s&&(e.fillStyle=s,o(e,a,r))}},hide:()=>r(!1)}):null,G:{W:1200,H:800,D:400,cx:600,cy:400}}}),u={top:0,h:0,ft:36,fb:14,vh:800},c=[...t.querySelectorAll(".pst-sec")],h=c[c.indexOf(l)-1]??null,d=t=>{for(let l of[t.disc,t.inB,t.cut,t.inA,t.pic,t.ring,...t.a,...t.b,...t.ol])e.tf(l,""),e.clip(l,"");e.put(t.pic,"opacity",""),t.scr?.hide();let l=t.text;for(let t of l.blocks)e.clip(t.el,"");for(let t of l.words)e.tf(t.el,""),e.put(t.el,"color",""),e.put(t.el,"webkitTextStroke",""),t.el.hasAttribute("data-bar")&&t.el.removeAttribute("data-bar")},g=(t,l,r)=>{let a=t.text;switch(t.cap){case"open":{let t=a.blocks.reduce((t,e)=>t+e.lines.length,0),r=0;for(let i of a.blocks){let a=r;e.clip(i.el,l>=1?"":function(t,e){let l=t.lines.length;if(!l)return"";let r=[],o=[];t.lines.forEach((a,i)=>{let s=0===i?a.t-5:(t.lines[i-1].b+a.t)/2,p=i===l-1?a.b+5:(a.b+t.lines[i+1].t)/2,f=(a.l+a.r)/2,u=((a.r-a.l)/2+6)*e(i);r.push(`${n(f+u)}px ${n(s)}px`,`${n(f+u)}px ${n(p)}px`),o.unshift(`${n(f-u)}px ${n(s)}px`,`${n(f-u)}px ${n(p)}px`)});let a=[];for(let t=0;t<o.length;t+=2)a.push(o[t+1],o[t]);return`polygon(${[...r,...a].join(", ")})`}(i,e=>y((0,o.sweep)(l,t>1?(a+e)/(t-1):0,.5)))),r+=i.lines.length}break}case"hand":a.blocks.forEach((t,r)=>{let a=y(0===r?(0,o.ramp)(l,0,.8):(0,o.ramp)(l,.2,1));e.clip(t.el,a>=1?"":function(t,e){let l=Math.hypot(t.w+12,t.h+12)+4,r=t.right?t.w+6:-6,o=t.right?-1:1,a=[`${n(r)}px ${n(-6)}px`],i=Math.PI/2*e;for(let t=0;t<=12;t++){let e=i*t/12;a.push(`${n(r+o*l*Math.cos(e))}px ${n(-6+l*Math.sin(e))}px`)}return`polygon(${a.join(", ")})`}(t,a))});break;case"redact":{let t=a.words.length;a.words.forEach((r,o)=>{let a=Math.min(1,Math.max(0,(l*(t+3)-o)/3)),i=a<1;i!==r.el.hasAttribute("data-bar")&&r.el.toggleAttribute("data-bar",i),e.put(r.el,"--rk",i?String(n(y(a),1e3)):"")});break}case"ink":{let t=a.words.length;a.words.forEach((r,o)=>{let a=Math.min(1,Math.max(0,(l*(t+4)-o)/4));e.put(r.el,"color",a>=1?"":`color-mix(in srgb, currentColor ${n(100*a,10)}%, transparent)`),e.put(r.el,"webkitTextStroke",a>=1?"":"1px var(--fg)")});break}case"deal":{let t=a.lines,i=(r.phone?.5:.24)*r.vw;for(let r of a.words){let a=m((0,o.sweep)(l,t>1?r.line/(t-1):0,.55));e.tf(r.el,a>=1?"":`translate3d(${n(r.side*(1-a)*i)}px,0,0)`)}}}};return{measure:(t,e,o)=>{u.top=b(l),u.h=l.offsetHeight,u.ft=$(l,"--ft")||36,u.fb=$(l,"--fb")||14,u.vh=e,f.forEach((l,a)=>{let n=u.top+r[a].offsetTop;l.enter=n-e,l.stick=n-u.ft,l.G.W=l.el.offsetWidth,l.G.H=l.el.offsetHeight,l.orb&&(l.G.D=l.orb.offsetWidth,l.G.cx=l.orb.offsetLeft+l.G.D/2,l.G.cy=l.orb.offsetTop+l.G.D/2),"behind"===l.v&&(l.mv=[...l.a,...l.b].filter(t=>t.offsetWidth>0).map(t=>{let e=i(t,l.el);return{el:t,dx:.5*(l.G.cx-(e.x+t.offsetWidth/2)),dy:.5*(l.G.cy-(e.y+t.offsetHeight/2))}})),l.scr?.measure(t,o);let s=l.text,p=-1,f=-1e9,c=null;for(let t of s.words){let e=t.el.closest("[data-text]"),l=t.el.offsetTop;(e!==c||Math.abs(l-f)>4)&&(p+=1,f=l,c=e),t.line=p,t.side=p%2==0?-1:1}if(s.lines=Math.max(1,p+1),"open"===l.cap||"hand"===l.cap)for(let t of s.blocks)!function(t){t.w=t.el.offsetWidth,t.h=t.el.offsetHeight,t.right="right"===getComputedStyle(t.el).textAlign;let e=[];for(let l of t.el.querySelectorAll("[data-w]")){let r=i(l,t.el),o=e[e.length-1];o&&4>=Math.abs(r.y-o.t)?(o.l=Math.min(o.l,r.x),o.r=Math.max(o.r,r.x+l.offsetWidth),o.b=Math.max(o.b,r.y+l.offsetHeight)):e.push({t:r.y,b:r.y+l.offsetHeight,l:r.x,r:r.x+l.offsetWidth})}t.lines=e}(t)})},frame:t=>{for(let l=0;l<f.length;l++){let r=t.phone&&!t.still&&l<f.length-1&&t.y>=f[l+1].stick+.9*t.vh;e.put(f[l].el,"contentVisibility",r?"hidden":""),e.put(f[l].el,"visibility",r?"hidden":"")}if(t.still){for(let t of f)d(t);for(let t of p)e.tf(t,"");return}if(v(t,u.top,u.h,1.5,.5))return;let l=t.phone?.5:1;for(let r of f){if(t.y<r.enter-.6*t.vh||t.y>r.stick+1.2*t.vh)continue;let a=(0,o.ramp)(t.yb,r.enter+.06*t.vh,r.stick+.12*t.vh),i=r.G;if("head"===r.v){let t=p.length;p.forEach(l=>{let r=Number(l.dataset.ml??0),i=m((0,o.sweep)((0,o.ramp)(a,.2,1),t>1?r/(t-1):0,.5));e.tf(l,i>=1?"":`translate3d(0,${n((1-i)*108,100)}%,0)`)});continue}let s=(0,o.ramp)(a,.22,1);switch(r.v){case"iris":{let t=y((0,o.ramp)(a,.04,.86));e.clip(r.disc,t>=1?"":`circle(${n(t*i.D/2)}px at 50% 50%)`),e.clip(r.inB,t>=1?"":`circle(${n(t*i.D/2)}px at ${n(i.cx)}px ${n(i.cy)}px)`);let s=(1-m((0,o.ramp)(a,.1,1)))*.34*i.W*l;for(let t of r.a)e.tf(t,x(s,0));for(let t of r.b)e.tf(t,x(-s,0));break}case"sweep":{let t=y((0,o.ramp)(a,.04,.88)),l=t*Math.PI*2;e.clip(r.disc,t>=1?"":w(i.D/2,i.D/2,i.D,l)),e.clip(r.inB,t>=1?"":w(i.cx,i.cy,i.D,l));let s=o.ease.smoother((0,o.ramp)(a,.08,.95)),p=s>=1?"":`inset(-0.2em ${n((1-s)*100,100)}% -0.2em -0.2em)`;for(let t of[...r.a,...r.b])e.clip(t,p);break}case"screen":r.scr?.draw((0,o.ramp)(a,.02,1));break;case"rise":{let t=m((0,o.ramp)(a,.04,.9));e.tf(r.pic,t>=1?"":`translate3d(0,${n((1-t)*i.D*.92)}px,0)`);let l=m((0,o.ramp)(a,.14,1)),s=l>=1?"":`translate3d(0,${n(-(108*(1-l)),100)}%,0)`,p=l>=1?"":`translate3d(0,${n((1-l)*108,100)}%,0)`;for(let t of r.a)e.tf(t,s);for(let t of r.b)e.tf(t,p);break}case"behind":{let t=y((0,o.ramp)(a,0,.9));e.put(r.pic,"opacity",t>=1?"":String(n(.12+.88*t,1e3)));let l=y((0,o.ramp)(a,.04,.92));for(let t of r.mv)e.tf(t.el,l>=1?"":x((1-l)*t.dx,(1-l)*t.dy));break}case"register":{let t=1-y((0,o.ramp)(a,.06,1)),n=-44*t*l,i=30*t*l;for(let o of(e.tf(r.disc,x(n,i)),e.tf(r.ring,x(-(1.1*n),-(1.05*i))),e.tf(r.cut,x(n,i)),e.tf(r.inB,x(-n,-i)),[...r.a,...r.b]))e.tf(o,x(-58*t*l,34*t*l));for(let o of r.ol)e.tf(o,x(62*t*l,-32*t*l))}}g(r,s,t)}},ends:()=>[[l,f[f.length-1].stick+.08*u.vh]],lead:()=>h?[h,f[0].enter+u.fb+1]:null}}(B,L),...[...B.querySelectorAll(".pst-list")].map(t=>(function(t,e){let l=t.dataset.list??"glide",r=t.querySelector("[data-body]"),a=t.querySelector("[data-lbody]"),s=a?.querySelector("[data-band]");if(!r||!a||!s)return null;let p=[...a.querySelectorAll("[data-r]")].map(t=>({el:t,inv:t.querySelector("[data-rinv]"),box:{l:0,t:0,r:0,b:0},c:0}));if(!p.length)return null;let f=[...a.querySelectorAll("[data-lw]")].map(t=>{let e=[...t.querySelectorAll("[data-lwm]")];return{el:t,inv:t.querySelector("[data-lwb]"),moves:e,move:t.dataset.move??"",col:{l:0,t:0,r:0,b:0},h:0,w:0,x:0,sticky:!1,inset:0,arrive:0,tw:0,th:0}}),u=a.querySelector("[data-yr]"),c=u?.querySelector("[data-yrs]")??null,h={top:0,h:0,lt:0,lw:0,line:500,x0:0,x1:1e3,yh:100,m:30,vh:800},x=!1,m=()=>{for(let t of(e.vis(s,!1),p))e.vis(t.inv,!1);for(let t of f)e.vis(t.inv,!1);x=!1},g=1,w=(t,l)=>{if(!t.move)return;let r=(0,o.ramp)(l.yb,t.arrive-.02*l.vh,t.arrive+.28*l.vh),a=(l,r=1,o="")=>{for(let a of t.moves)e.tf(a,l),e.op(a,r),e.clip(a,o)};if(r>=1)return void a("");let i=Math.round(.18*t.th),s=t.tw,p=t.th;switch(t.move){case"fade":a("",.1+.9*o.ease.inOutSine(r));break;case"tape":{let t=y(r);a("",1,`inset(-0.1em ${n((1-t)*100)}% -0.1em -0.1em)`);break}case"drop":{let t=y(r);a(`translate3d(0,${n(-(.14*(1-t))*l.vh)}px,0)`,Math.min(1,.15+1.4*r));break}case"slats":{let t=[];for(let e=0;e<4;e++){let l=y((0,o.sweep)(r,e/3,.55)),a=0===e?-i:e*p/4,f=a+((3===e?p+i:(e+1)*p/4)-a)*l;t.push(`${-i}px ${n(a)}px`,`${n(s+i)}px ${n(a)}px`,`${n(s+i)}px ${n(f)}px`,`${-i}px ${n(f)}px`)}a("",1,`polygon(${t.join(", ")})`);break}case"cross":{let t=y(r),e=-i+(s+2*i)*t,l=s+i-(s+2*i)*t,o=p/2;a("",1,`polygon(${-i}px ${-i}px, ${n(e)}px ${-i}px, ${n(e)}px ${n(o)}px, ${n(s+i)}px ${n(o)}px, ${n(s+i)}px ${n(p+i)}px, ${n(l)}px ${n(p+i)}px, ${n(l)}px ${n(o)}px, ${-i}px ${n(o)}px)`);break}default:{let t=(p/2+i)*(1-y(r))-i;a("",1,`inset(${n(t)}px ${-i}px ${n(t)}px ${-i}px)`)}}};return{measure:(e,o)=>{for(let e of(h.vh=o,h.top=b(t),h.h=t.offsetHeight,h.lt=h.top+i(a,r).y,h.lw=a.offsetWidth,h.m=$(t,"--m")||30,p)){let t=i(e.el,a);e.box={l:t.x,t:t.y,r:t.x+e.el.offsetWidth,b:t.y+e.el.offsetHeight},e.c=(e.box.t+e.box.b)/2}for(let t of(h.line=.5*o,f)){let e=t.el.parentElement,l=i(e,a);t.col={l:l.x,t:l.y,r:l.x+e.offsetWidth,b:l.y+e.offsetHeight},t.h=t.el.offsetHeight,t.w=t.el.offsetWidth,t.x=l.x+t.el.offsetLeft,t.sticky="sticky"===getComputedStyle(t.el).position,t.inset=d(getComputedStyle(t.el).bottom),t.arrive=h.lt+t.col.t-(t.sticky?o-t.inset-t.h:.8*o);let r=t.moves[0];if(t.th=r?.offsetHeight??t.h,t.tw=t.w,r){let e=document.createRange();e.selectNodeContents(r),t.tw=Math.min(t.w,e.getBoundingClientRect().width)||t.w}}let n=Math.min(...p.map(t=>t.box.l));h.x0="glide"===l?-h.m:n-14,h.x1=h.lw+h.m,h.yh=u&&u.offsetHeight||100},frame:t=>{if(t.still){for(let t of(x&&m(),f))for(let l of t.moves)e.tf(l,""),e.op(l,1),e.clip(l,"");e.tf(c,"");return}if(v(t,h.top,h.h)){x&&m();return}let r=t.yb+h.line-h.lt,a=((t,e)=>{if(g=1,"glide"===l){let l=p.length,r=p[0],a=p[l-1],n=0;if(t<=r.c)n=0;else if(t>=a.c)n=l-1;else for(let e=0;e<l-1;e++)if(t<p[e+1].c){n=e+y((0,o.ramp)(t,p[e].c,p[e+1].c));break}let i=Math.floor(n),s=Math.min(l-1,i+1),f=n-i,u=p[i].box.t+(p[s].box.t-p[i].box.t)*f,c=p[i].box.b-p[i].box.t+(p[s].box.b-p[s].box.t-(p[i].box.b-p[i].box.t))*f,d=o.ease.smooth((0,o.ramp)(t,r.c-.3*e.vh,r.c))*(1-o.ease.inQuad((0,o.ramp)(t,a.c,a.c+.3*e.vh)));if(g=d,d<=.001)return null;let x=u+c/2,m=c*(.4+.6*d);return{l:h.x0,r:h.x1,t:x-m/2,b:x+m/2}}let r=p.find(e=>t>=e.box.t&&t<e.box.b);if(!r)return null;let a=r.box.b-r.box.t,n=(t-r.box.t)/a;if("scan"===l)return null;let i=n<.55?0:y((n-.55)/.45),s=n>.45?1:y(n/.45);return s-i<.002?null:{l:h.x0,r:h.x1,t:r.box.t+a*i,b:r.box.t+a*s}})(r,t);x=!0,e.vis(s,!!a),a&&e.tf(s,`translate3d(${n(a.l)}px,${n(a.t)}px,0) scale(${n((a.r-a.l)/100,1e4)},${n((a.b-a.t)/100,1e4)})`);let i=g>=.999?"":String(n(g,1e3));for(let t of(e.put(s,"opacity",i),p)){let l=S(t.box,a);e.vis(t.inv,!!l),l&&e.clip(t.inv,l),e.put(t.inv,"opacity",i)}for(let l of f){let r=l.col.t+h.lt-t.y,o=l.col.b+h.lt-t.y,n=l.sticky?Math.max(r,Math.min(o-l.h,t.vh-l.inset-l.h)):r+(l.col.b-l.col.t)-l.h,s=S({l:l.x,r:l.x+l.w,t:n+t.y-h.lt,b:n+t.y-h.lt+l.h},a);e.vis(l.inv,!!s),s&&e.clip(l.inv,s),e.put(l.inv,"opacity",i),w(l,t)}if(c){let l=p.length,a=0;if(r<=p[0].c)a=0;else if(r>=p[l-1].c)a=l-1;else for(let e=0;e<l-1;e++)if(r<p[e+1].c){a=e+y((0,o.ramp)(r,p[e+1].box.t-.1*t.vh,p[e+1].box.t+.06*t.vh));break}e.tf(c,a<.001?"":`translate3d(0,${n(-a*h.yh)}px,0)`)}},ends:()=>{let e=p[p.length-1],r=-1/0;for(let t of("glide"===l?r=h.lt+e.c+.3*h.vh-h.line:"fill"===l&&(r=h.lt+e.box.b-h.line),f))t.move&&(r=Math.max(r,t.arrive+.28*h.vh));return Number.isFinite(r)?[[t,r]]:[]}}})(t,L)),function(t,e){let l=[...t.querySelectorAll("[data-head]")].map(t=>{let e=t.closest(".pst-sec");return{el:t,kind:t.dataset.head??"",sec:e,body:e?.querySelector("[data-body]")??null,letters:[...t.querySelectorAll("[data-hl]")],a:t.querySelector("[data-slice='a']"),b:t.querySelector("[data-slice='b']"),band:t.querySelector("[data-hband]"),inv:t.querySelector("[data-hinv]"),top:0,h:0,w:0}});if(!l.length)return null;let r=800,a={foot:.6,drift:.6,slice:.5,emerge:.5,steps:.5,issue:.45},s=t=>a[t]??.2;return{measure:(t,e)=>{for(let t of(r=e,l))t.sec&&t.body&&(t.top=b(t.sec)+i(t.el,t.body).y,t.h=t.el.offsetHeight,t.w=t.el.offsetWidth)},frame:t=>{for(let r of l){let l=t.still?1:(0,o.ramp)(t.yb,r.top+r.h-t.vh,r.top-s(r.kind)*t.vh),a=r.el;switch(r.kind){case"foot":{let t=o.ease.inOutSine(l);e.clip(a,t>=1?"":`inset(${n((1-t)*100,100)}% -0.1em -0.2em -0.1em)`);break}case"drift":{let r=o.ease.outCubic(l);e.tf(a,r>=1?"":`translate3d(${n((1-r)*.08*t.vw)}px,0,0)`),e.op(a,r>=1?1:.15+.85*r);break}case"slice":{let o=y(l),a=o<1;e.clip(r.a,a?"inset(0 0 50% 0)":""),e.clip(r.b,a?"inset(49% 0 0 0)":""),e.vis(r.b,a),e.tf(r.a,a?x(-(.24*(1-o))*t.vw,0):""),e.tf(r.b,a?x((1-o)*.24*t.vw,0):"");break}case"scan":e.vis(r.band,!1),e.vis(r.inv,!1);break;case"steps":{let t=r.letters.length;r.letters.forEach((r,a)=>{let n=(0,o.sweep)(l,t>1?a/(t-1):0,.42),i=Math.min(4,Math.floor(4.999*n));e.put(r,"color",n>=1||i>=4?"":`var(--l${i})`)});break}case"issue":{let t=(1-o.ease.inOutSine(l))*r.h;e.tf(a,t<.05?"":x(0,t)),e.clip(a,t<.05?"":`inset(-0.2em -0.1em ${n(t)}px -0.1em)`);break}case"emerge":{let t=(1-y(l))*r.w;e.tf(a,t<.05?"":x(-t,0)),e.clip(a,t<.05?"":`inset(-0.2em -0.1em -0.2em ${n(t)}px)`)}}}},ends:()=>l.flatMap(t=>t.sec&&t.body?[[t.sec,t.top-s(t.kind)*r]]:[])}}(B,L),function(t,e){let l=t.querySelector(".pst-act"),r=l?.querySelector("[data-body]");if(!l||!r)return null;let a=[...l.querySelectorAll("[data-od]")],s=[...l.querySelectorAll("[data-wk]")],p=l.querySelector(".pst-total"),f=l.querySelector("[data-grid]"),u=Math.max(1,a.length),c={top:0,h:0,tt:0,gt:0,cell:100,vh:800};return{measure:(t,e)=>{c.vh=e,c.top=b(l),c.h=l.offsetHeight,c.tt=p?c.top+i(p,r).y:c.top,c.gt=f?c.top+i(f,r).y:c.top,c.cell=(a[0]?.parentElement?.offsetHeight??100)||100},frame:t=>{if(!t.still&&v(t,c.top,c.h))return;let l=t.still?1:(0,o.ramp)(t.yb,c.tt-t.vh,c.tt-.55*t.vh);a.forEach(t=>{let r=Number(t.dataset.od??0),a=Math.max(1,t.childElementCount-1),i=o.ease.smooth((0,o.sweep)(l,u>1?1-r/(u-1):0,.6));e.tf(t,i>=1?"":`translate3d(0,${n(-a*i*c.cell)}px,0)`)});let r=t.still?1:(0,o.ramp)(t.yb,c.gt-.95*t.vh,c.gt-.38*t.vh),i=s.length;s.forEach((t,l)=>{let a=y((0,o.sweep)(r,i>1?l/(i-1):0,.16));e.clip(t,a>=1?"":`inset(${n((1-a)*100)}% 0 0 0)`)})},ends:()=>[[l,Math.max(p?c.tt-.55*c.vh:-1/0,f?c.gt-.38*c.vh:-1/0)]]}}(B,L),function(t,e,l){let r=t.querySelector(".pst-certs"),a=r?.querySelector("[data-tkpin]"),s=r?.querySelector("[data-tkstage]"),p=r?.querySelector("[data-track]");if(!r||!a||!s||!p)return null;let f=[...p.querySelectorAll("[data-ticket]")].map(t=>({el:t,punch:t.querySelector("[data-punch]"),x:0,w:0,y:0,h:0}));if(!f.length)return null;let u={top:0,h:0,pt:0,trk:0,tx:0,st:0,vh:800,rows:!1};return{measure:(t,o,n)=>{u.vh=o,a.toggleAttribute("data-run",l&&!n),u.top=b(r),u.h=r.offsetHeight;let c=r.querySelector("[data-body]");for(let t of(u.pt=u.top+i(a,c).y,u.trk=l&&!n?Math.max(0,p.scrollWidth-s.clientWidth):0,e.put(a,"--trk",l?`${Math.round(u.trk)}px`:""),u.tx=i(p,r).x,u.st=u.pt+i(p,a).y,f))t.x=t.el.offsetLeft,t.w=t.el.offsetWidth,t.y=i(t.el,p).y,t.h=t.el.offsetHeight;u.rows=f.some(t=>Math.abs(t.y-f[0].y)>4)},frame:t=>{if(t.still){for(let t of(e.tf(p,""),f))e.tf(t.punch,""),e.put(t.punch,"opacity","");return}if(v(t,u.top,u.h))return;let l=-(u.trk>0?(0,o.ramp)(t.yb,u.pt,u.pt+u.trk):0)*u.trk;e.tf(p,x(l,0));let r=f.length,a=(0,o.ramp)(t.yb,u.st-.9*t.vh,u.st-.1*t.vh);f.forEach((i,s)=>{let p=u.trk>0?o.ease.smooth((0,o.ramp)(.5*t.vw-(u.tx+i.x+i.w/2+l),-.04*t.vw,.07*t.vw)):u.rows?o.ease.smooth((0,o.ramp)(t.yb,u.st+i.y+i.h/2-.72*t.vh,u.st+i.y+i.h/2-.5*t.vh)):o.ease.smooth((0,o.sweep)(a,r>1?s/(r-1):0,.4));e.tf(i.punch,p>=1?"":`scale(${n(.4+.6*p,1e3)})`),e.put(i.punch,"opacity",p>=1?"":String(n(p,1e3)))})},ends:()=>{if(u.trk>0)return[[r,u.pt+u.trk+.4*u.vh]];if(u.rows){let t=f.reduce((t,e)=>e.y+e.h>t.y+t.h?e:t);return[[r,u.st+t.y+t.h/2-.72*u.vh+.865*(.72-.5)*u.vh]]}let t=.6*(f.length>1)+.34600000000000003;return[[r,u.st-.9*u.vh+.8*t*u.vh]]}}}(B,L,O),function(t,e){let l=t.querySelector(".pst-about"),r=l?.querySelector("[data-words]"),a=l?.querySelector("[data-body]");if(!l||!r||!a)return null;let n=[...r.querySelectorAll("[data-aw]")],s={top:0,h:0,pt:0,ph:0,vh:800};return{measure:(t,e)=>{s.vh=e,s.top=b(l),s.h=l.offsetHeight,s.pt=s.top+i(r,a).y,s.ph=r.offsetHeight},frame:t=>{if(!t.still&&v(t,s.top,s.h))return;let l=t.still?1:(0,o.ramp)(t.y,s.pt-.8*t.vh,s.pt+s.ph-.45*t.vh),r=n.length;n.forEach((t,o)=>e.op(t,.32+.68*Math.min(1,Math.max(0,(l*(r+5)-o)/5))))},ends:()=>[[l,s.pt+s.ph-.45*s.vh]]}}(B,L),function(t,e){let l=t.querySelector(".pst-contact"),r=l?.querySelector("[data-cword]");if(!l||!r)return null;let a={top:0,h:0,vh:800};return{measure:(t,e)=>{a.vh=e,a.top=b(l),a.h=l.offsetHeight},frame:t=>{if(!t.still&&v(t,a.top,a.h))return;let l=t.still?1:o.ease.outCubic((0,o.ramp)(t.yb,a.top-t.vh,a.top-.2*t.vh));e.tf(r,l>=1?"":`translate3d(0,${n((1-l)*.12*t.vh)}px,0)`),e.op(r,l>=1?1:.2+.8*l)},ends:()=>[[l,a.top-.2*a.vh]]}}(B,L),function(t,e){let l=t.querySelector("[data-end]"),r=M(l?.querySelector("[data-poster]"));if(!l||!r)return null;let a={top:0,st:0},i=[];return{measure:()=>{a.top=b(l),a.st=s(r.poster).y,k(r),i=q(r)},frame:t=>{if(t.still){e.clip(r.disc,""),e.clip(r.inkB,""),H(e,r,0);return}if(v(t,a.st,r.G.H,1.2,.5))return;let l=o.ease.outCubic((0,o.ramp)(t.yb,a.st-.92*t.vh,a.st-.04*t.vh)),i=r.G,s=-(1-l)*(i.cx+i.r0+24),p=l>=1?"":`circle(${n(i.r0)}px at ${n(i.cx+s)}px ${n(i.cy)}px)`;e.clip(r.disc,p),e.clip(r.inkB,p),H(e,r,Math.max(0,t.yb-(a.st-t.vh))/t.vh*34)},clear:t=>{let e=a.st-t.y;return!i.length||e>t.vh||e<-r.G.H?[]:i.map(t=>({l:t.l,r:t.r,t:t.t+e,b:t.b+e}))}}}(B,L)].filter(t=>!!t),R=function(t){let e=document.querySelector('nav[aria-label="Social links"]'),l=e?.firstElementChild;if(!e||!l)return null;let r=null,o=!1,a=null,n=0,i=l=>{var n;a=l;let i=r,s=!1;if(i&&!e.contains(document.activeElement))for(let e of t){for(let t of e.clear?.(l)??[])t.r>i.l&&t.l<i.r&&t.b>i.t&&t.t<i.b&&(s=!0);if(s)break}(n=s)!==o&&(o=n,e.toggleAttribute("data-pst-yield",n))},s=()=>{window.clearTimeout(n),n=window.setTimeout(()=>{a&&i(a)},0)};return e.addEventListener("focusin",s),e.addEventListener("focusout",s),{measure:()=>{if(r=null,!e.offsetWidth)return;let t=e.offsetLeft-e.offsetWidth/2+l.offsetLeft,o=e.offsetTop+l.offsetTop;r={l:t-8,t:o-8,r:t+l.offsetWidth+8,b:o+l.offsetHeight+8}},frame:i,dispose:()=>{window.clearTimeout(n),e.removeEventListener("focusin",s),e.removeEventListener("focusout",s),e.removeAttribute("data-pst-yield")}}}([...j]);for(let t of(R&&j.push(R),j))t.dispose&&G.push(t.dispose);let F=!1,N=!1,I=new o.Damped(window.scrollY,(0,o.lambdaFromScrub)(1),.05);G.push((0,a.onLayout)(()=>{let t=window.innerWidth,e=window.innerHeight;for(let l of(F=window.matchMedia("(max-width: 760px)").matches,I.lambda=(0,o.lambdaFromScrub)(F?.5:1),j))l.measure(t,e,F);if(O&&D(j))for(let l of j)l.measure(t,e,F);N=!0}));let z=(0,a.onScrollFrame)(t=>{if(!N)return!1;let e=!1;I.target=t.y,O?I.step(t.dt)&&(e=!0):I.snap(t.y);let l={y:t.y,yb:I.value,vw:t.vw,vh:t.vh,phone:F,still:!O};for(let t of j)t.frame(l);return e});return G.push(()=>z.off()),()=>G.forEach(t=>t())
      })();
    }
    mount();
    rmQ.addEventListener('change', mount);

    /* Observe real height changes in .pst-body sections (labs, arch2d, tabs) without thrashing on slider drags */
    if (typeof ResizeObserver !== 'undefined') {
      const prevH = new WeakMap();
      let roT = 0;
      const ro = new ResizeObserver(entries => {
        let changed = false;
        for (const en of entries) {
          const el = en.target;
          const h = Math.round(el.offsetHeight);
          const old = prevH.get(el);
          if (old === undefined) { prevH.set(el, h); }
          else if (Math.abs(h - old) >= 2) { prevH.set(el, h); changed = true; }
        }
        if (changed) {
          clearTimeout(roT);
          roT = setTimeout(invalidateLayout, 36);
        }
      });
      document.querySelectorAll('main.pst .pst-body, main.pst .pst-sec').forEach(el => {
        prevH.set(el, Math.round(el.offsetHeight));
        ro.observe(el);
      });
    }
    /* One-shot post-render settle after deferred labs & fonts paint */
    setTimeout(invalidateLayout, 180);
    setTimeout(invalidateLayout, 650);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootPoster, { once: true });
  else bootPoster();
})();
