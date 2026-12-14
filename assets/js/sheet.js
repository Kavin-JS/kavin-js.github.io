/* Adaptive navigation surface contrast + sleek drafting sheet title stamps across Home & Case Studies. */
(()=>{
const nav=document.getElementById("topnav");
const home=!!document.querySelector(".hero");
const pad=n=>String(n).padStart(2,"0");

/* Stamp subtle drafting title blocks on each section (clean, non-intrusive bottom-right metadata) */
const S=[];
if(home){
  [["#track","Dual track · On & off track"],["#about","About the engineer"],["#work","Selected projects · 3D archive"],["#lead","Experience & education"],["#skills","Skills & credentials"]].forEach(([sel,t])=>{
    const e=document.querySelector(sel);if(e)S.push({e,t});
  });
}else{
  const nm=((document.querySelector("h1")||{}).textContent||document.title).trim();
  [...document.querySelectorAll("main > section")].forEach(e=>{
    const lab=((e.querySelector(".sec-num")||{}).textContent||"Section").replace(/^\d+\s*/,"").trim();
    S.push({e,t:`${nm} · ${lab}`});
  });
}
S.forEach((s,i)=>{
  s.e.classList.add("has-tbk");
  const d=document.createElement("div");
  d.className="tbk";
  d.setAttribute("aria-hidden","true");
  d.innerHTML=`<div><small>Drawing</small><b>${s.t}</b></div><div><small>Sheet</small><b>${pad(i+1)} / ${pad(S.length)}</b></div><div><small>Rev</small><b>K. JS · 2026</b></div>`;
  s.e.append(d);
});

if(!nav)return;
let zones=[];
function isLightHero(){
  const de=document.documentElement;
  const acc=de.dataset.acc||"chrome";
  return acc==="swiss"&&de.dataset.th!=="dark";
}
function measure(){
  const lh=isLightHero();
  zones=[...document.querySelectorAll("main > header, main > section, main > .poster, main > .mq, body > .nx")].map(el=>{
    const r=el.getBoundingClientRect();
    let tone=el.dataset.tone||(el.classList.contains("hero")||el.classList.contains("ch")||el.classList.contains("work")||el.classList.contains("lab")||el.classList.contains("poster")?"dark":"light");
    if(el.classList.contains("hero")&&lh)tone="light";
    if(el.classList.contains("mq")&&(document.documentElement.dataset.acc||"chrome")!=="lime")tone="dark";
    return{t:r.top+scrollY,b:r.bottom+scrollY,tone};
  });
}
function update(){
  if(!zones.length)return;
  const y=scrollY+40;
  let tone=zones[0].tone;
  for(let i=zones.length-1;i>=0;i--){if(y>=zones[i].t&&y<zones[i].b){tone=zones[i].tone;break}}
  nav.classList.toggle("light-nav",tone==="light"||tone==="lime");
}
let raf=0;
const kick=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;update()})};
addEventListener("scroll",kick,{passive:true});
addEventListener("resize",()=>{measure();update()});
addEventListener("load",()=>{measure();update()});
new MutationObserver(()=>{measure();update()}).observe(document.documentElement,{attributes:true,attributeFilter:["data-th","data-acc"]});
addEventListener("kjs:accent",()=>{measure();update()});
measure();update();
})();
