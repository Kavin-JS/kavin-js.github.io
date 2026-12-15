/* Interactive 2D/3D architecture explorer for case studies, rendered from shared ARCH_DATA. */
(()=>{document.querySelectorAll(".a2").forEach(box=>{
const idx=+box.dataset.p,p=window.ARCH_DATA&&window.ARCH_DATA[idx];if(!p)return;
const W=960,H=480,X=n=>W/2+(n[1]+n[3]*.22)*(W*.4/2.08),Y=n=>H/2-(n[2]+n[3]*.08)*(H*.34/1.55);
const ed=p.e.map((e,i)=>{const a=p.n[e[0]],b=p.n[e[1]];return`<line class="ae" data-i="${i}" x1="${X(a).toFixed(1)}" y1="${Y(a).toFixed(1)}" x2="${X(b).toFixed(1)}" y2="${Y(b).toFixed(1)}"/>`}).join("");
const nd=p.n.map((n,i)=>{
  const x=X(n),y=Y(n),w=Math.max(114,n[0].length*8.4+26),h=46;
  return`<g class="an${n[8]?" pl":""}" data-i="${i}" tabindex="0" role="button" aria-label="${n[0]}"><rect x="${(x-w/2).toFixed(1)}" y="${(y-h/2).toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="12"/><text class="an-k" x="${x.toFixed(1)}" y="${(y-5).toFixed(1)}">${n[6]}${n[8]?" · planned":""}</text><text x="${x.toFixed(1)}" y="${(y+12).toFixed(1)}">${n[0]}</text></g>`;
}).join("");
box.innerHTML=`<div class="vz2-hd m"><strong>System Architecture · ${p.t}</strong><div class="a2-sw"><button type="button" data-m="2d" aria-pressed="true">2D Graph</button><button type="button" data-m="3d" aria-pressed="false">3D Orbit ✦</button></div></div><div class="a2-pane"><div class="a2s"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Architecture diagram of ${p.t}">${ed}${nd}</svg></div><span class="m a2h">Swipe diagram horizontally →</span><div class="ainfo"><span class="m">Overview · click any node to inspect</span><p>${p.d}</p></div><div class="astep"><button class="rb" type="button" aria-label="Previous step">‹</button><p></p><button class="rb" type="button" aria-label="Next step">›</button></div></div><div class="a3-pane" hidden></div>`;
const info=box.querySelector(".ainfo"),sp=box.querySelector(".astep p"),eds=[...box.querySelectorAll(".ae")];let st=0,t;
const show=i=>{const n=p.n[i];info.innerHTML=`<span class="m">${n[6]}${n[8]?" · planned":""}</span><p><b>${n[0]}.</b> ${n[7]}</p>`;box.querySelectorAll(".an").forEach(g=>g.classList.toggle("on",+g.dataset.i==i))};
const step=s=>{st=(s+p.e.length)%p.e.length;eds.forEach((l,i)=>l.classList.toggle("on",i==st));sp.textContent=`Step ${st+1} / ${p.e.length} · ${p.e[st][2]}`};
box.querySelectorAll(".an").forEach(g=>{g.addEventListener("click",()=>show(+g.dataset.i));g.addEventListener("keydown",e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();show(+g.dataset.i)}})});
const b=box.querySelectorAll(".astep .rb");b[0].onclick=()=>{clearInterval(t);step(st-1)};b[1].onclick=()=>{clearInterval(t);step(st+1)};
step(0);
if(!matchMedia("(prefers-reduced-motion:reduce)").matches)t=setInterval(()=>{if(!document.hidden)step(st+1)},2600);

/* 2D / 3D Orbit view toggle */
const p2=box.querySelector(".a2-pane"),p3=box.querySelector(".a3-pane");let a3Inst=null;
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
})})();
