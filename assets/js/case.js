const $=s=>document.querySelector(s),rm=matchMedia("(prefers-reduced-motion:reduce)").matches,fine=matchMedia("(hover:hover) and (pointer:fine)").matches&&!rm;
$("#th")?.addEventListener("click",()=>{if(window.__thHandled)return;const d=document.documentElement,k=d.dataset.th=="dark"?"":"dark";d.dataset.th=k;try{localStorage.th=k}catch(e){}if(window.__syncPalette)window.__syncPalette()});
const bar=$("#bar");let bq=0;
addEventListener("scroll",()=>{if(bq)return;bq=requestAnimationFrame(()=>{bq=0;const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);bar.style.transform=`scaleX(${Math.max(0,Math.min(1,scrollY/max))})`})},{passive:true});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.08});
document.querySelectorAll(".rv").forEach(n=>io.observe(n));

if(fine){
  const cu=$("#cu");let x=0,y=0,cx=0,cy=0,s=1,sc=1,craf=0,init=0;
  const tick=()=>{craf=0;if(document.hidden)return;if(!init){cx=x;cy=y;init=1}cx+=(x-cx)*.24;cy+=(y-cy)*.24;sc+=(s-sc)*.2;cu.style.transform=`translate3d(${cx-7}px,${cy-7}px,0) scale(${sc})`;if(Math.abs(x-cx)>.1||Math.abs(y-cy)>.1||Math.abs(s-sc)>.01)craf=requestAnimationFrame(tick)};
  addEventListener("pointermove",e=>{x=e.clientX;y=e.clientY;s=e.target.closest("a,button,.mini,input,select")?2.4:1;cu.style.opacity=1;if(!craf)craf=requestAnimationFrame(tick)},{passive:true});
  /* Nav link cipher-scramble on hover */
  document.querySelectorAll("nav ul a").forEach(a=>{
    const orig=a.textContent;
    a.addEventListener("pointerenter",()=>{
      if(document.hidden)return;let n=0;clearInterval(a._si);
      a._si=setInterval(()=>{a.textContent=[...orig].map((c,i)=>i<n?c:"ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.random()*26|0]).join("");if(++n>orig.length){clearInterval(a._si);a.textContent=orig}},36);
    });
    a.addEventListener("pointerleave",()=>{clearInterval(a._si);a.textContent=orig});
  });
}

/* Restore GPU WebGL2 Navier-Stokes Interactive Fluid Title inside dark obsidian .ch hero */
(()=>{
  const th=$(".ch .cfx");
  if(!th||!window.Fluid)return;
  Fluid({
    host:th,cv:th.querySelector("canvas"),start:"vis",
    liquid:()=>((getComputedStyle(document.documentElement).getPropertyValue("--lime-rgb").trim()||"196,203,214").split(",").map(n=>(+n||0)/255)),
    key:()=>"obs",
    bg:()=>[.035,.039,.055],
    draw(tx,W,H){
      const t=th.dataset.t||"";
      tx.font="800 100px Inter";tx.letterSpacing="-6px";
      const w=Math.max(1,tx.measureText(t).width),fs=Math.min(100*W/w*.91,H*.76);
      tx.font="800 "+fs+"px Inter";tx.letterSpacing=(-.062*fs)+"px";
      tx.textBaseline="middle";tx.fillStyle="#f4f4ef";
      tx.fillText(t,Math.max(18,W*.026),H*.53);
    },
    ok(){th.classList.add("fx")}
  });
})();

/* Fallback blueprint decode if WebGL2 fluid is disabled (reduced-motion or no WebGL2) */
(()=>{
  const th=$(".ch .cfx"),h=$(".ch-title");
  if(!h||rm||(th&&th.classList.contains("fx")))return;
  const orig=h.textContent,CH="01/_#<>+*";
  let f=0;const total=Math.min(20,Math.max(10,orig.length));
  const id=setInterval(()=>{
    f++;const cut=Math.floor((f/total)*orig.length);
    h.textContent=[...orig].map((c,i)=>c===" "||i<cut?c:CH[Math.random()*CH.length|0]).join("");
    if(f>=total){clearInterval(id);h.textContent=orig}
  },28);
})();

/* Interactive Blueprint Constellation Canvas behind .ch obsidian hero */
(()=>{
  const hero=$(".ch"),cv=$(".ch-fx");
  if(!hero||!cv||!cv.getContext||rm)return;
  const ctx=cv.getContext("2d");
  let W=1,H=1,dpr=1,vis=true,raf=0,mx=-999,my=-999,hRect=null;
  const lowMem=(navigator.deviceMemory&&navigator.deviceMemory<=4)||innerWidth<860;
  const N=lowMem?20:42;
  let cRgb=getComputedStyle(document.documentElement).getPropertyValue("--lime-rgb").trim()||"196,203,214";
  let cHex=getComputedStyle(document.documentElement).getPropertyValue("--lime").trim()||"#c4cbd6";
  addEventListener("kjs:accent",e=>{if(e.detail&&e.detail.rgb)cRgb=e.detail.rgb;if(e.detail&&e.detail.hex)cHex=e.detail.hex});
  const pts=Array.from({length:N},(_,i)=>({
    x:Math.random(),y:Math.random(),
    vx:(Math.random()-.5)*.00038,vy:(Math.random()-.5)*.00038,
    lime:i%4===0,r:i%4===0?2.6:1.7
  }));
  function size(){
    dpr=Math.min(devicePixelRatio||1,lowMem?1:1.25);
    W=hero.clientWidth||1;H=hero.clientHeight||1;
    cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    hRect=hero.getBoundingClientRect();
  }
  function draw(){
    raf=0;if(!vis||document.hidden||window.__perfLite)return;
    ctx.clearRect(0,0,W,H);
    const maxD=W<760?115:155;
    for(const p of pts){
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<0||p.x>1)p.vx*=-1;
      if(p.y<0||p.y>1)p.vy*=-1;
      p.px=p.x*W;p.py=p.y*H;
      if(mx>0){
        const dx=mx-p.px,dy=my-p.py,d=Math.hypot(dx,dy);
        if(d<165&&d>6){p.px+=dx*(1-d/165)*.16;p.py+=dy*(1-d/165)*.16}
      }
    }
    for(let i=0;i<N;i++){
      const a=pts[i];
      for(let j=i+1;j<N;j++){
        const b=pts[j],d=Math.hypot(a.px-b.px,a.py-b.py);
        if(d<maxD){
          const k=1-d/maxD,hot=a.lime||b.lime;
          ctx.strokeStyle=hot?`rgba(${cRgb},${(k*.24).toFixed(3)})`:`rgba(242,242,238,${(k*.12).toFixed(3)})`;
          ctx.lineWidth=hot?1.1:.8;
          ctx.beginPath();ctx.moveTo(a.px,a.py);ctx.lineTo(b.px,b.py);ctx.stroke();
        }
      }
      if(mx>0){
        const md=Math.hypot(a.px-mx,a.py-my);
        if(md<175){
          ctx.strokeStyle=`rgba(${cRgb},${((1-md/175)*.55).toFixed(3)})`;
          ctx.lineWidth=1.2;
          ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(a.px,a.py);ctx.stroke();
        }
      }
    }
    for(const p of pts){
      ctx.beginPath();ctx.arc(p.px,p.py,p.r,0,Math.PI*2);
      ctx.fillStyle=p.lime?cHex:"rgba(242,242,238,.55)";
      ctx.fill();
    }
    raf=requestAnimationFrame(draw);
  }
  const wake=()=>{if(!raf&&vis&&!document.hidden)raf=requestAnimationFrame(draw)};
  hero.addEventListener("pointerenter",()=>{hRect=hero.getBoundingClientRect()},{passive:true});
  hero.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const r=hRect||(hRect=hero.getBoundingClientRect());mx=e.clientX-r.left;my=e.clientY-r.top},{passive:true});
  hero.addEventListener("pointerleave",()=>{mx=my=-999});
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis)wake()},{threshold:.02}).observe(hero);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&vis)wake()});
  addEventListener("resize",size);size();wake();
})();

/* 2D Schematic / 3D Orbit switcher for Projects 01-03 (.vz2[data-p] without .a2) */
(()=>{
  document.querySelectorAll(".vz2[data-p]:not(.a2)").forEach(box=>{
    const idx=+box.dataset.p,p2=box.querySelector(".vz2-stage"),p3=box.querySelector(".a3-pane");
    if(!p2||!p3)return;
    let a3Inst=null;
    box.querySelectorAll(".a2-sw button").forEach(btn=>btn.addEventListener("click",()=>{
      const is3=btn.dataset.m==="3d";
      box.querySelectorAll(".a2-sw button").forEach(x=>x.setAttribute("aria-pressed",x===btn?"true":"false"));
      p2.hidden=is3;p3.hidden=!is3;
      if(is3){
        if(!a3Inst&&window.mountArch3D)a3Inst=window.mountArch3D(p3,{projectIndex:idx,switcher:false});
        else if(a3Inst)setTimeout(()=>a3Inst.size(),40);
      }
      if(window.__sfx)window.__sfx("mode");
    }));
  });
})();
