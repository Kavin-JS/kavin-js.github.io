/* Drawing-set behaviour: auto-number sheets + title blocks, CAD rulers with live page coordinates, cursor crosshair. */
(()=>{const home=!!document.querySelector(".hero"),S=[];
if(home){[[".hero","Introduction"],["#ask","Ask my portfolio"],["#about","About the engineer"],[".arch .stage","Architecture explorer",1],["#work","Project index"],["#lead","Experience & education"],["#skills","Skills & materials"],["#contact","Contact"]].forEach(([sel,t,nb])=>{const e=document.querySelector(sel);if(e)S.push({e,t,nb})})}
else{const nm=((document.querySelector("h1")||{}).textContent||document.title).trim();[...document.querySelectorAll("header.ch, main > section, .nf")].forEach(e=>{if(e.classList.contains("nf")){S.push({e,t:"404 · Not found"});return}const lab=((e.querySelector(":scope > .m, :scope h2")||{}).textContent||"").replace(/^\(\d+\)\s*/,"").trim();S.push({e,t:nm+(e.matches("header.ch")?" · Overview":" · "+(lab||"Section"))})})}
const pad=n=>String(n).padStart(2,"0");
S.forEach((s,i)=>{s.e.classList.add("sheet");if(s.nb)return;const d=document.createElement("div");d.className="tbk"+(s.e.classList.contains("hero")?" top":"");d.setAttribute("aria-hidden","true");d.innerHTML=`<div><small>Drawing</small><b>${s.t}</b></div><div><small>Sheet</small><b>${pad(i+1)} / ${pad(S.length)}</b></div><div><small>Drawn</small><b>K. JS · 2026</b></div>`;s.e.append(d)});
let T=[];
function tones(){const dk=document.documentElement.dataset.th=="dark";T=[...document.querySelectorAll("main > *, body > .nx, body > footer, .arch")].map(e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e).backgroundColor.match(/[\d.]+/g)||[0,0,0,0],a=cs.length>3?+cs[3]:1,L=a<.1?(dk?0:1):(.3*cs[0]+.59*cs[1]+.11*cs[2])/255;return{t:r.top+scrollY,b:r.bottom+scrollY,dark:L<.45}}).filter(x=>x.b>x.t);T.dk=dk}
const dark=y=>{for(let i=T.length-1;i>=0;i--)if(y>=T[i].t&&y<T[i].b)return T[i].dark;return !!T.dk};
const root=document.documentElement;function navTone(){const sy=scrollY;root.style.setProperty("--navc",dark(sy+34)?"#e9e9e4":"#0b0b0b");root.style.setProperty("--railc",dark(sy+innerHeight/2)?"#e9e9e4":"#0b0b0b")}
let nq=0;addEventListener("scroll",()=>{if(!nq)nq=requestAnimationFrame(()=>{nq=0;navTone()})},{passive:true});addEventListener("load",()=>{tones();navTone()});addEventListener("resize",()=>{tones();navTone()});new MutationObserver(()=>{tones();navTone()}).observe(root,{attributes:true,attributeFilter:["data-th"]});tones();navTone();
if(!(matchMedia("(hover:hover) and (pointer:fine)").matches&&innerWidth>900&&!matchMedia("(prefers-reduced-motion:reduce)").matches))return;
const cv=document.createElement("canvas");cv.id="rl";cv.setAttribute("aria-hidden","true");document.body.append(cv);const ctx=cv.getContext("2d"),hx=document.createElement("i"),vx=document.createElement("i");hx.className="chx h";vx.className="chx v";document.body.append(hx,vx);
let W,H,mx=-1,my=-1,raf=0;

function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);draw()}
function draw(){raf=0;ctx.clearRect(0,0,W,H);const sy=scrollY,lt="rgba(233,233,228,.8)",dk="rgba(11,11,11,.72)",c0=dark(sy+4)?lt:dk;
 ctx.fillStyle=dark(sy+4)?"rgba(233,233,228,.08)":"rgba(11,11,11,.06)";ctx.fillRect(0,0,W,14);
 ctx.strokeStyle=c0;ctx.lineWidth=1;ctx.beginPath();for(let x=0;x<W;x+=10){const L=x%100==0?10:x%50==0?7:4;ctx.moveTo(x+.5,0);ctx.lineTo(x+.5,L)}ctx.stroke();
 ctx.fillStyle=c0;ctx.font="500 8px 'JetBrains Mono',monospace";for(let x=100;x<W;x+=100)ctx.fillText(x,x+3,22);
 const f=(10-sy%10)%10;let run=null;
 for(let y=f;y<H;y+=10){const py=Math.round(sy+y),d=dark(py),L=py%100==0?10:py%50==0?7:4;ctx.fillStyle=d?"rgba(233,233,228,.08)":"rgba(11,11,11,.06)";ctx.fillRect(0,y-5,14,10);ctx.strokeStyle=d?lt:dk;ctx.beginPath();ctx.moveTo(0,y+.5);ctx.lineTo(L,y+.5);ctx.stroke();
  if(py%100==0&&py>0){ctx.save();ctx.fillStyle=d?lt:dk;ctx.translate(22,y+3);ctx.rotate(-Math.PI/2);ctx.fillText(py,0,0);ctx.restore()}}
 if(mx>=0){const d=dark(sy+my),bg=d?"#e9e9e4":"#0b0b0b",fg=d?"#0b0b0b":"#e9e9e4";ctx.fillStyle=bg;ctx.fillRect(Math.round(mx),0,1,16);ctx.fillRect(0,Math.round(my),16,1);ctx.font="600 9px 'JetBrains Mono',monospace";const tx=String(Math.round(mx)),ty=String(Math.round(sy+my));ctx.fillRect(mx+4,16,ctx.measureText(tx).width+8,13);ctx.fillRect(16,my+4,ctx.measureText(ty).width+8,13);ctx.fillStyle=fg;ctx.fillText(tx,mx+8,25);ctx.fillText(ty,20,my+14);const cc=dark(sy+my)?"#e9e9e4":"#0b0b0b";hx.style.background=vx.style.background=cc}}
const q=()=>{if(!raf)raf=requestAnimationFrame(draw)};
addEventListener("pointermove",e=>{mx=e.clientX;my=e.clientY;hx.style.transform=`translateY(${my}px)`;vx.style.transform=`translateX(${mx}px)`;hx.classList.add("on");vx.classList.add("on");q()},{passive:true});
document.addEventListener("pointerleave",()=>{mx=my=-1;hx.classList.remove("on");vx.classList.remove("on");q()});
addEventListener("scroll",q,{passive:true});addEventListener("resize",()=>{tones();size()});addEventListener("load",()=>{tones();q()});new MutationObserver(()=>{tones();q()}).observe(document.documentElement,{attributes:true,attributeFilter:["data-th"]});tones();size();
})();
