/* Skills ball pit: hand-written 2D rigid-body engine with Gravity / Zero-G mode, Scatter blast,
   drag & throw, and click-to-highlight link back to the proficiency grid. */
(()=>{
const pit=document.querySelector("#pit"),sk=document.querySelector("#skills .sk");
if(!pit||!sk)return;
if(matchMedia("(prefers-reduced-motion:reduce)").matches){pit.style.display="none";return}

const data=[];
sk.querySelectorAll(":scope>div").forEach((g,gi)=>g.querySelectorAll("li").forEach(l=>data.push([l.textContent.trim(),gi,parseInt(l.dataset.p||"2",10),l])));
if(!data.length)return;

const PAD=8;
let W=pit.clientWidth||960,H=pit.clientHeight||340,run=false,drag=null,started=0,t0=0,last=0,dv=[0,0],sraf=0,pitRect=null;
let gravity=false,magnet=false,magX=-999,magY=-999,downX=0,downY=0,moved=0;
const well=document.createElement("i");well.id="pit-well";well.setAttribute("aria-hidden","true");pit.append(well);
const fit=()=>Math.max(.68,Math.min(1.12,W/980));

const B=data.map(([t,g,p,li],i)=>{
  const r=Math.round((28+(p-1)*14)*fit());
  const e=document.createElement("div");
  e.className="ball g"+g;
  e.textContent=t;
  e.dataset.p=p;
  const mw=Math.max(...t.split(/\s+/).map(w=>w.length));
  const fs=Math.max(8,Math.min(Math.round(r*.42),Math.round((2*r-12)/(0.58*mw)),Math.round(2.7*r/Math.max(4,t.length))));
  e.style.cssText=`width:${2*r}px;height:${2*r}px;font-size:${fs}px`;
  const x=r+PAD+Math.random()*Math.max(10,W-2*(r+PAD));
  const y=r+PAD+Math.random()*Math.max(10,H-2*(r+PAD));
  e.style.transform=`translate(${x-r}px,${y-r}px)`;
  pit.append(e);
  return{e,li,r,m:r*r,x,y,vx:(Math.random()-.5)*140,vy:(Math.random()-.5)*140,sx:1,sy:1,on:1,t:i*25};
});

const render=()=>B.forEach(b=>{const sq=Math.abs(b.sx-1)>.005||Math.abs(b.sy-1)>.005;b.e.style.transform=sq?`translate3d(${(b.x-b.r).toFixed(1)}px,${(b.y-b.r).toFixed(1)}px,0) scale(${b.sx.toFixed(3)},${b.sy.toFixed(3)})`:`translate3d(${(b.x-b.r).toFixed(1)}px,${(b.y-b.r).toFixed(1)}px,0)`});
const clampAll=()=>{
  W=pit.clientWidth||W;H=pit.clientHeight||H;
  B.forEach(b=>{
    b.x=Math.min(Math.max(b.x,b.r+PAD),Math.max(b.r+PAD,W-b.r-PAD));
    b.y=Math.min(Math.max(b.y,b.r+PAD),Math.max(b.r+PAD,H-b.r-PAD));
  });
  pitRect=pit.getBoundingClientRect();
  let moving=!!drag||(magnet&&magX>0);
  for(const b of B){
    if(Math.abs(b.sx-1)>.003||Math.abs(b.sy-1)>.003){b.sx+=(1-b.sx)*.22;b.sy+=(1-b.sy)*.22;moving=true}
    else{b.sx=1;b.sy=1}
    if(b.vx*b.vx+b.vy*b.vy>9)moving=true;
  }
  render();
  if(moving)sraf=requestAnimationFrame(tick);
};

function wake(){if(!sraf&&run&&!document.hidden&&!window.__perfLite){last=performance.now();sraf=requestAnimationFrame(tick)}}
function startPit(){
  if(!started){
    started=1;
    W=pit.clientWidth||W;H=pit.clientHeight||H;
    t0=performance.now();last=t0;
    B.forEach(b=>{
      b.x=b.r+PAD+Math.random()*Math.max(10,W-2*(b.r+PAD));
      b.y=b.r+PAD+Math.random()*Math.max(10,H-2*(b.r+PAD));
      b.vx=(Math.random()-.5)*160;b.vy=(Math.random()-.5)*160;
    });
    render();
  }
  last=performance.now();
  wake();
}

/* Interactive Gravity & Scatter controls */
const gBtn=document.querySelector("#pit-grav"),mBtn=document.querySelector("#pit-mag"),sBtn=document.querySelector("#pit-pop");
if(mBtn)mBtn.addEventListener("click",e=>{
  e.stopPropagation();magnet=!magnet;
  mBtn.setAttribute("aria-pressed",magnet?"true":"false");
  mBtn.textContent=magnet?"Vortex: ON":"Vortex";
  well.classList.toggle("on",magnet&&magX>0);
  run=true;last=performance.now();wake();
  if(window.__sfx)window.__sfx("mode");
});
if(gBtn)gBtn.addEventListener("click",e=>{
  e.stopPropagation();
  gravity=!gravity;
  gBtn.setAttribute("aria-pressed",gravity?"true":"false");
  gBtn.textContent=gravity?"Gravity: ON":"Zero-G";
  if(!gravity)B.forEach(b=>{b.vy-=180+Math.random()*160;b.vx+=(Math.random()-.5)*160});
  else B.forEach(b=>{b.vy+=60});
  run=true;last=performance.now();wake();
  if(window.__sfx)window.__sfx("mode");
});
if(sBtn)sBtn.addEventListener("click",e=>{
  e.stopPropagation();
  const cx=W/2,cy=H/2;
  B.forEach(b=>{
    const dx=b.x-cx+(Math.random()-.5)*40,dy=b.y-cy+(Math.random()-.5)*40,d=Math.hypot(dx,dy)||1;
    const f=380+Math.random()*340;
    b.vx=(dx/d)*f;b.vy=(dy/d)*f-(gravity?260:0);
  });
  run=true;last=performance.now();wake();
  if(window.__sfx)window.__sfx("click");
});

addEventListener("resize",clampAll);
if(typeof ResizeObserver!=="undefined")new ResizeObserver(clampAll).observe(pit);
new IntersectionObserver(es=>{run=es[0].isIntersecting;if(run)startPit()},{threshold:.05}).observe(pit);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&run){last=performance.now();wake()}});

pit.addEventListener("pointerenter",()=>{pitRect=pit.getBoundingClientRect()},{passive:true});
pit.addEventListener("pointerdown",e=>{
  if(e.target.closest("button"))return;
  pitRect=pit.getBoundingClientRect();
  const r=pitRect,x=e.clientX-r.left,y=e.clientY-r.top;
  downX=x;downY=y;moved=0;
  for(let i=B.length-1;i>=0;i--){
    const b=B[i];
    if(Math.hypot(x-b.x,y-b.y)<b.r){
      drag=b;b.dx=b.x-x;b.dy=b.y-y;b.vx=b.vy=0;dv=[0,0];
      try{pit.setPointerCapture(e.pointerId)}catch(err){}
      pit.classList.add("gr");run=true;wake();break;
    }
  }
});
pit.addEventListener("pointerleave",()=>{magX=magY=-999;well.classList.remove("on")});
pit.addEventListener("pointermove",e=>{
  if(magnet&&e.pointerType!=="touch"){const r=pitRect||(pitRect=pit.getBoundingClientRect());magX=e.clientX-r.left;magY=e.clientY-r.top;well.style.transform=`translate3d(${magX}px,${magY}px,0)`;well.classList.add("on");wake()}
  if(!drag)return;
  const r=pitRect||(pitRect=pit.getBoundingClientRect()),x=e.clientX-r.left,y=e.clientY-r.top;
  moved+=Math.hypot(x-downX,y-downY);downX=x;downY=y;
  const nx=Math.min(Math.max(x+drag.dx,drag.r+PAD),W-drag.r-PAD);
  const ny=Math.min(Math.max(y+drag.dy,drag.r+PAD),H-drag.r-PAD);
  dv=[dv[0]*.5+(nx-drag.x)*28,dv[1]*.5+(ny-drag.y)*28];
  drag.x=nx;drag.y=ny;
});
const rel=()=>{
  if(drag){
    if(moved<8&&drag.li){
      /* Clicking a sphere flashes its corresponding row in the proficiency grid above */
      sk.querySelectorAll("li.flash").forEach(x=>x.classList.remove("flash"));
      drag.li.classList.add("flash");
      clearTimeout(drag.li._ft);
      drag.li._ft=setTimeout(()=>drag.li.classList.remove("flash"),1500);
      drag.vx=(Math.random()-.5)*220;drag.vy=-180;
      if(window.__sfx)window.__sfx("click");
    }else{
      drag.vx=dv[0];drag.vy=dv[1];
    }
    drag=null;pit.classList.remove("gr");
  }
};
pit.addEventListener("pointerup",rel);pit.addEventListener("pointercancel",rel);

function tick(now){
  sraf=0;
  if(!run||document.hidden||window.__perfLite){last=now;return}
  const dt=Math.min(Math.max((now-last)/1000,.001),.033);last=now;
  const SUBS=W<640?2:3;
  for(let s=0;s<SUBS;s++){
    const h=dt/SUBS;
    for(const b of B){
      if(b===drag)continue;
      if(gravity)b.vy+=980*h;
      if(magnet&&magX>0){const dx=magX-b.x,dy=magY-b.y,d=Math.hypot(dx,dy);if(d>14&&d<420){const f=(1-d/420)*1150;b.vx+=(dx/d*f-dy/d*f*.48)*h;b.vy+=(dy/d*f+dx/d*f*.48)*h}}
      b.x+=b.vx*h;b.y+=b.vy*h;
      b.vx*=gravity?.996:.998;b.vy*=gravity?.996:.998;
      if(b.y>H-b.r-PAD){const imp=Math.abs(b.vy);b.y=H-b.r-PAD;if(imp>105){const k=Math.min(.16,imp/1800);b.sx=1+k;b.sy=1-k}b.vy=imp<45?0:-b.vy*(gravity?.58:.45);b.vx*=.985}
      if(b.y<b.r+PAD){const imp=Math.abs(b.vy);b.y=b.r+PAD;if(imp>105){const k=Math.min(.14,imp/1800);b.sx=1+k;b.sy=1-k}b.vy=imp<35?0:-b.vy*.45}
      if(b.x<b.r+PAD){const imp=Math.abs(b.vx);b.x=b.r+PAD;if(imp>105){const k=Math.min(.14,imp/1800);b.sx=1-k;b.sy=1+k}b.vx=imp<35?0:-b.vx*.45}
      if(b.x>W-b.r-PAD){const imp=Math.abs(b.vx);b.x=W-b.r-PAD;if(imp>105){const k=Math.min(.14,imp/1800);b.sx=1-k;b.sy=1+k}b.vx=imp<35?0:-b.vx*.45}
    }
    for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){
      const a=B[i],c=B[j];
      const dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy),md=a.r+c.r;
      if(d<md&&d>0){
        const nx=dx/d,ny=dy/d,ov=md-d,ia=a===drag?0:1/a.m,ic=c===drag?0:1/c.m,sm=ia+ic||1;
        a.x-=nx*ov*ia/sm;a.y-=ny*ov*ia/sm;c.x+=nx*ov*ic/sm;c.y+=ny*ov*ic/sm;
        const vn=(c.vx-a.vx)*nx+(c.vy-a.vy)*ny;
        if(vn<0){const j2=-(gravity?1.42:1.22)*vn/sm;a.vx-=j2*ia*nx;a.vy-=j2*ia*ny;c.vx+=j2*ic*nx;c.vy+=j2*ic*ny}
      }
    }
  }
  render();
}
clampAll();
})();
