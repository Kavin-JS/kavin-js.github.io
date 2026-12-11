/* 3D accents: pointer tilt on cards and the portrait, scroll tilt on case diagrams. */
(()=>{
const RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
const FINE=matchMedia("(hover:hover) and (pointer:fine)").matches;
if(FINE&&!RM)document.querySelectorAll("[data-tilt],.ce li").forEach(el=>{
  el.classList.add("t3d");
  const t=parseFloat(el.dataset.tilt)||9;
  const set=(px,py)=>{
    const rx=((.5-py)*t*2).toFixed(2),ry=((px-.5)*t*2).toFixed(2);
    el.style.transform=`perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(12px)`;
    el.style.setProperty("--cx",(px*100).toFixed(1)+"%");
    el.style.setProperty("--cy",(py*100).toFixed(1)+"%");
  };
  el.addEventListener("pointermove",e=>{const r=el.getBoundingClientRect();set((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)},{passive:true});
  el.addEventListener("pointerleave",()=>{el.style.transform="";el.style.removeProperty("--cx");el.style.removeProperty("--cy")});
});
const banks=[...document.querySelectorAll(".vz2")];
if(banks.length&&!RM){
  banks.forEach(b=>b.classList.add("s3d"));
  let q=0;
  const upd=()=>{q=0;const vh=innerHeight||1;
    for(const b of banks){const r=b.getBoundingClientRect();
      const c=Math.max(-1,Math.min(1,(r.top+r.height/2-vh/2)/(vh*.85)));
      b.style.setProperty("--rx",(c*4).toFixed(2)+"deg");
      b.style.setProperty("--sh",(Math.abs(c)*.4).toFixed(2))}};
  const kick=()=>{if(!q)q=requestAnimationFrame(upd)};
  addEventListener("scroll",kick,{passive:true});addEventListener("resize",kick);upd();
}
})();
