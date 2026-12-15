/* Kavin JS · Core Home Interactions (v105, pruned & mobile-first) */
const $=s=>document.querySelector(s);
const rm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const fine=matchMedia("(hover:hover) and (pointer:fine)").matches&&!rm;

/* Scroll reveals (low threshold 0.01 + safety sweep so tall mobile sections never stay hidden) */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.01,rootMargin:"0px 0px -16px 0px"});
document.querySelectorAll(".big").forEach(h=>{const parts=h.innerHTML.split(/<br\s*\/?>/).filter(x=>x.trim());if(!parts.length)return;h.innerHTML=parts.map(l=>`<span class="ln"><span>${l}</span></span>`).join("")});
document.querySelectorAll(".rv,.big").forEach(n=>io.observe(n));

/* Scroll progress bar */
const bar=$("#bar");let barTick=false;
addEventListener("scroll",()=>{if(barTick||!bar)return;barTick=true;requestAnimationFrame(()=>{barTick=false;const max=document.documentElement.scrollHeight-innerHeight||1;bar.style.transform=`scaleX(${Math.max(0,Math.min(1,scrollY/max))})`})},{passive:true});

/* Chennai live clock */
const ck=()=>{const el=$("#ck");if(el)el.textContent=new Date().toLocaleTimeString("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit"})+" IST"};
ck();setInterval(ck,20000);

/* Instant ready trigger (zero blocking black preloader; syncs smoothly with Nolan intro when active) */
const B=document.body;
document.querySelectorAll(".name span:not(.js)>i").forEach(i=>{i.innerHTML=[...i.textContent].map(c=>`<b>${c}</b>`).join("")});
let gone=false;
function go(){if(gone)return;gone=true;B.classList.add("rdy");document.dispatchEvent(new Event("rdy"))}
if(window.__intro&&window.__intro.active){document.addEventListener("intro:reveal",go,{once:true});setTimeout(go,14000)}
else{requestAnimationFrame(go)}

/* Marquee & custom cursor */
if(!rm){
  const mt=$(".mt");
  if(mt){let mx=0,lv=0,dir=-1,ps=scrollY,mv=false,mwHalf=0,mhov=false,mSpd=1,mraf=0;const mqEl=mt.parentElement;mqEl?.addEventListener("pointerenter",()=>{mhov=true});mqEl?.addEventListener("pointerleave",()=>{mhov=false});const mwMeas=()=>{mwHalf=mt.scrollWidth/2};mwMeas();addEventListener("resize",mwMeas);const mTick=()=>{mraf=0;if(!mv||document.hidden){ps=scrollY;return}if(!mwHalf)mwMeas();const dy=scrollY-ps;ps=scrollY;lv+=(Math.abs(dy)-lv)*.1;if(dy)dir=dy>0?-1:1;mSpd+=((mhov?.06:1)-mSpd)*.12;mx+=dir*(.65+lv*.55)*mSpd;if(mx<-mwHalf)mx+=mwHalf;if(mx>0)mx-=mwHalf;mt.style.transform=`translate3d(${mx.toFixed(1)}px,0,0)`;mraf=requestAnimationFrame(mTick)};const mWake=()=>{if(!mraf&&mv&&!document.hidden){ps=scrollY;mraf=requestAnimationFrame(mTick)}};new IntersectionObserver(e=>{mv=e[0].isIntersecting;if(mv)mWake()}).observe(mt);document.addEventListener("visibilitychange",()=>{if(!document.hidden&&mv)mWake()})}
  if(fine){
    const cu=$("#cu");let x=0,y=0,cx=0,cy=0,s=1,sc=1,craf=0,init=0;
    const cTick=()=>{craf=0;if(document.hidden||!cu)return;if(!init){cx=x;cy=y;init=1}cx+=(x-cx)*.24;cy+=(y-cy)*.24;sc+=(s-sc)*.2;cu.style.transform=`translate3d(${cx-7}px,${cy-7}px,0) scale(${sc})`;if(Math.abs(x-cx)>.1||Math.abs(y-cy)>.1||Math.abs(s-sc)>.01)craf=requestAnimationFrame(cTick)};
    addEventListener("pointermove",e=>{if(!cu)return;x=e.clientX;y=e.clientY;s=e.target.closest("a,button")?2.4:1;cu.style.opacity=1;if(!craf)craf=requestAnimationFrame(cTick)},{passive:true});
  }
}

/* Stat counters */
const sts=$(".sts");
if(sts)new IntersectionObserver((es,o)=>es.forEach(e=>{if(!e.isIntersecting)return;o.unobserve(e.target);e.target.querySelectorAll("strong").forEach(s=>{const n=+s.dataset.n,d=+s.dataset.d||0,t0=performance.now();(function f(t){const p=Math.min((t-t0)/1100,1);s.textContent=(n*(1-Math.pow(1-p,3))).toFixed(d)+(p==1?s.dataset.s||"":"");p<1&&requestAnimationFrame(f)})(t0)})}),{threshold:.15}).observe(sts);

/* Fallback theme toggle (when View Transitions API is unavailable) */
$("#th")?.addEventListener("click",()=>{if(window.__thHandled)return;const d=document.documentElement,k=d.dataset.th=="dark"?"":"dark";d.dataset.th=k;try{localStorage.th=k}catch(e){}if(window.__syncPalette)window.__syncPalette()});

/* Work ambient spotlight */
const wk=document.querySelector(".work");
if(wk&&fine){let wq=0,wx=0,wy=0;wk.addEventListener("pointermove",e=>{wx=e.clientX;wy=e.clientY;if(wq)return;wq=requestAnimationFrame(()=>{wq=0;const r=wk.getBoundingClientRect();if(!r.width)return;wk.style.setProperty("--wx",wx-r.left+"px");wk.style.setProperty("--wy",wy-r.top+"px")})},{passive:true})}

/* Certifications markup formatting */
document.querySelectorAll(".ce li").forEach(l=>{const b=l.querySelector("b");if(!b)return;const r=l.textContent.slice(b.textContent.length).replace(/^\s*·\s*/,"");l.innerHTML=`<b>${b.textContent}</b><span>${r}</span>`});

/* 30-second brief modal */
(()=>{const d=$("#tl");if(!d)return;let from=null;const open=e=>{e&&e.preventDefault();if(d.open)return;from=document.activeElement;d.showModal?d.showModal():d.setAttribute("open","")};
  window.__openTldr=()=>open();
  document.querySelectorAll("[data-tl]").forEach(b=>b.addEventListener("click",open));
  d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))d.close()});
  d.addEventListener("close",()=>{from&&from.focus&&from.focus({preventScroll:true});if(location.hash=="#tldr")history.replaceState(null,"",location.pathname+location.search)});
  addEventListener("keydown",e=>{if(e.key.toLowerCase()=="t"&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!e.target.isContentEditable){e.preventDefault();d.open?d.close():open()}});
  if(location.hash=="#tldr")setTimeout(open,600);
})();

/* Working-method poster parallax (0% offscreen scroll work) */
(()=>{const el=document.querySelector(".poster");if(!el||rm)return;let q=0,vis=false;
  const f=()=>{q=0;if(!vis||innerWidth<=740||window.__perfLite)return;const r=el.getBoundingClientRect();const p=(innerHeight*.5-(r.top+r.height*.5))/innerHeight;el.style.setProperty("--p",Math.max(-1.4,Math.min(1.4,p)).toFixed(3))};
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!q)q=requestAnimationFrame(f)},{rootMargin:"120px 0px"}).observe(el);
  addEventListener("scroll",()=>{if(vis&&!q)q=requestAnimationFrame(f)},{passive:true});addEventListener("resize",f);
})();

/* Copy email / link */
document.querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",async()=>{const t=b.dataset.copy,o=b.dataset.orig||(b.dataset.orig=b.textContent);clearTimeout(b._ct);try{await navigator.clipboard.writeText(t)}catch(e){const i=document.createElement("textarea");i.value=t;i.style.position="fixed";i.style.opacity="0";document.body.append(i);i.select();try{document.execCommand("copy")}catch(x){}i.remove()}b.textContent="Copied ✓";b.classList.add("ok");b._ct=setTimeout(()=>{b.textContent=o;b.classList.remove("ok")},1800)}));

/* Quick mail composer */
(()=>{const f=$("#qmail");if(!f)return;f.addEventListener("submit",e=>{e.preventDefault();const from=($("#qm-from")?.value||"").trim(),msg=($("#qm-msg")?.value||"").trim(),btn=$("#qm-btn");const sub=from?`Hello Kavin — ${from}`:"Hello Kavin — SDE Internship / Opportunity";const body=msg||(from?`Hi Kavin,\n\nReaching out regarding ${from}.`:"Hi Kavin,\n\nI saw your portfolio and wanted to connect about an opportunity.");if(btn){const o=btn.dataset.o||(btn.dataset.o=btn.textContent);btn.textContent="Opening mail app ✓";setTimeout(()=>btn.textContent=o,2200)}location.href=`mailto:kavinjs.dev@gmail.com?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`})})();

/* Back-to-top */
(()=>{const b=$("#topbtn");if(!b)return;let q=0;const f=()=>{q=0;b.classList.toggle("show",scrollY>window.innerHeight*.8)};addEventListener("scroll",()=>{if(!q)q=requestAnimationFrame(f)},{passive:true});addEventListener("resize",f);f();b.addEventListener("click",()=>window.scrollTo({top:0,behavior:rm?"auto":"smooth"}))})();

/* Nav active section pill */
(()=>{const L=[...document.querySelectorAll("nav ul a")].map(a=>[a,a.getAttribute("href")]),S=L.map(([,h])=>{try{return document.querySelector(h)}catch(e){return null}});let q=0;
  const f=()=>{q=0;const y=innerHeight*.38;let cur="";S.forEach(s=>{if(!s)return;const r=s.getBoundingClientRect();if(r.top<=y&&r.bottom>y)cur=s.id});L.forEach(([a,h])=>a.classList.toggle("cur",!!cur&&h==="#"+cur))};
  addEventListener("scroll",()=>{if(!q)q=requestAnimationFrame(f)},{passive:true});addEventListener("resize",f);f();
})();

/* Working-method poster: kinetic scramble on hover */
if(!rm&&fine){
  const CH="01<>/#_+$*";
  document.querySelectorAll(".poster .prow").forEach(row=>{
    const txtNode=[...row.childNodes].find(n=>n.nodeType===3);
    if(!txtNode)return;
    const orig=txtNode.textContent;
    row.addEventListener("pointerenter",()=>{
      clearInterval(row._si);let step=0;
      row._si=setInterval(()=>{
        txtNode.textContent=[...orig].map((c,i)=>c===" "||i<step?c:CH[Math.random()*CH.length|0]).join("");
        if(++step>orig.length){clearInterval(row._si);txtNode.textContent=orig}
      },24);
    });
    row.addEventListener("pointerleave",()=>{clearInterval(row._si);txtNode.textContent=orig});
  });
}

/* Signature hero & nav interactions (desktop fine pointer only -> 0% mobile overhead) */
if(!rm){
  const NL=[...document.querySelectorAll(".name b")];
  if(NL.length&&fine){
    let nmq=0,nmx=0,nmy=0,nlBox=[];
    const cacheNl=()=>{nlBox=NL.map(b=>{const r=b.getBoundingClientRect();return[b,r.x+r.width/2,r.y+r.height/2]})};
    addEventListener("resize",cacheNl);
    $(".hero")?.addEventListener("pointerenter",cacheNl,{passive:true});
    $(".hero")?.addEventListener("pointermove",e=>{
      nmx=e.clientX;nmy=e.clientY;
      if(nmq||scrollY>innerHeight*.85)return;
      if(!nlBox.length)cacheNl();
      nmq=requestAnimationFrame(()=>{
        nmq=0;const rad=innerWidth*.19;
        for(const[b,cx,cy]of nlBox){
          const k=Math.max(0,1-Math.hypot(nmx-cx,nmy-cy)/rad);
          b.style.color=k>.03?`color-mix(in srgb,var(--ink) ${((1-k)*100).toFixed(0)}%,transparent)`:"";
          b.style.webkitTextStroke=k>.03?`${(k*.014).toFixed(4)}em var(--ink)`:"";
        }
      });
    },{passive:true});
  }

  const heroEl=$(".hero");
  if(heroEl&&fine){
    let hq=0,hx=0,hy=0;
    heroEl.addEventListener("pointermove",e=>{
      hx=e.clientX;hy=e.clientY;
      if(hq)return;
      hq=requestAnimationFrame(()=>{
        hq=0;const r=heroEl.getBoundingClientRect();
        if(!r.width)return;
        heroEl.style.setProperty("--sx",(hx-r.left).toFixed(1)+"px");
        heroEl.style.setProperty("--sy",(hy-r.top).toFixed(1)+"px");
      });
    },{passive:true});
    heroEl.addEventListener("pointerleave",()=>{heroEl.style.setProperty("--sx","-999px");heroEl.style.setProperty("--sy","-999px")});
  }

  const nmEl=$(".name");
  if(nmEl){
    let nsq=0,nmOut=false;
    addEventListener("scroll",()=>{
      const vh=innerHeight||1;
      if(scrollY>=vh){if(nmOut)return;nmOut=true}else{nmOut=false}
      if(nsq)return;
      nsq=requestAnimationFrame(()=>{
        nsq=0;const y=Math.min(scrollY,vh);
        nmEl.style.translate=`0 ${(y*.22).toFixed(1)}px`;
        nmEl.style.opacity=Math.max(0,1-y/(vh*.95)).toFixed(3);
      });
    },{passive:true});
  }

  if(fine)document.querySelectorAll("nav ul a").forEach(a=>{
    const orig=a.textContent;
    a.addEventListener("pointerenter",()=>{
      if(document.hidden)return;
      let n=0;clearInterval(a._si);
      a._si=setInterval(()=>{
        a.textContent=[...orig].map((c,i)=>i<n?c:"ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.random()*26|0]).join("");
        if(++n>orig.length){clearInterval(a._si);a.textContent=orig}
      },36);
    });
    a.addEventListener("pointerleave",()=>{clearInterval(a._si);a.textContent=orig});
  });
}

/* Scroll-scrubbed kinetic word illumination on #about .stmt */
(()=>{
  const sp=document.querySelector("#about .stmt > span");
  if(!sp||rm)return;
  const words=sp.textContent.trim().split(/\s+/);
  sp.innerHTML=words.map(w=>`<i class="kw">${w}</i>`).join(" ");
  const kws=[...sp.querySelectorAll(".kw")];
  let q=0,vis=false;
  const upd=()=>{
    q=0;if(!vis)return;
    const r=sp.getBoundingClientRect(),vh=innerHeight||1;
    const prog=Math.max(0,Math.min(1,(vh*.88-r.top)/(r.height+vh*.32)));
    const lit=Math.round(prog*kws.length);
    for(let i=0;i<kws.length;i++)kws[i].classList.toggle("on",i<lit);
  };
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!q)q=requestAnimationFrame(upd)},{rootMargin:"100px 0px"}).observe(sp);
  addEventListener("scroll",()=>{if(vis&&!q)q=requestAnimationFrame(upd)},{passive:true});
  addEventListener("resize",upd);
})();

/* Live Chennai availability window & 1-click vCard (.vcf) download */
(()=>{
  const stEl=$("#ist-status");
  if(stEl){
    const upd=()=>{
      const h=parseInt(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",hour12:false}).format(new Date()),10);
      stEl.textContent=(h>=8&&h<23)?"Active window in Chennai · Fast reply":"After-hours in Chennai · Replies by morning";
    };
    upd();setInterval(upd,60000);
  }
  const vcfBtn=$("#save-vcf");
  if(vcfBtn)vcfBtn.addEventListener("click",()=>{
    const vcard=[
      "BEGIN:VCARD","VERSION:3.0","N:J S;Kavin;;;","FN:Kavin JS",
      "TITLE:Full-Stack & AI Developer (B.Tech CSE)",
      "ORG:Amrita Vishwa Vidyapeetham;AMCFOSS",
      "EMAIL;TYPE=INTERNET:kavinjs.dev@gmail.com",
      "URL:https://kavinjs.me",
      "NOTE:GitHub: https://github.com/Kavin-JS | LinkedIn: https://linkedin.com/in/kavinjs",
      "END:VCARD"
    ].join("\r\n");
    const blob=new Blob([vcard],{type:"text/vcard;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="Kavin-JS.vcf";
    document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
    const o=vcfBtn.dataset.o||(vcfBtn.dataset.o=vcfBtn.textContent);
    vcfBtn.textContent="Saved Kavin-JS.vcf ✓";
    if(window.__sfx)window.__sfx("chime");
    setTimeout(()=>vcfBtn.textContent=o,2200);
  });
})();

/* Subtle portrait inner-crop parallax on #about .ph2 (0% offscreen CPU) */
(()=>{
  const box=document.querySelector("#about .ph2");
  if(!box||rm)return;
  let q=0,vis=false;
  const upd=()=>{
    q=0;if(!vis||window.__perfLite)return;
    const r=box.getBoundingClientRect(),vh=innerHeight||1;
    const p=Math.max(-1,Math.min(1,((r.top+r.height*.5)-vh*.5)/(vh*.75)));
    box.style.setProperty("--py-img",`${(p*-13).toFixed(1)}px`);
  };
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!q)q=requestAnimationFrame(upd)},{rootMargin:"80px 0px"}).observe(box);
  addEventListener("scroll",()=>{if(vis&&!q)q=requestAnimationFrame(upd)},{passive:true});
  addEventListener("resize",()=>{if(vis&&!q)q=requestAnimationFrame(upd)});
})();
