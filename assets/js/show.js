/* Architecture Explorer: each project as a clean, interactive 2D system diagram drawn from ARCH_DATA.
   Node = [label,x,y,z,radius,type,kind,description,planned?]   Edge = [from,to,what happens along it]
   Layout is automatic: components are layered by data flow, so nothing overlaps and every box carries its own label. */
(()=>{const sec=document.querySelector("#show");if(!sec)return;
const $=s=>sec.querySelector(s),rm=matchMedia("(prefers-reduced-motion:reduce)").matches,P=window.ARCH_DATA,N=P.length,NS="http://www.w3.org/2000/svg";
const ai=$("#ai"),tf=$("#tf"),dg=$("#dg");
ai.innerHTML=P.map((p,i)=>`<li><button type="button" data-i="${i}"><b>${String(i+1).padStart(2,"0")}</b>${p.t}</button></li>`).join("");
const cnt={};P.forEach(p=>p.g.forEach(g=>cnt[g]=(cnt[g]||0)+1));
tf.innerHTML='<span class="m">Filter</span>'+Object.keys(cnt).filter(k=>cnt[k]>=2).map(c=>`<button type="button" class="chip" data-t="${c}">${c}</button>`).join("");
let cur=-1,sel=-1,hov=-1,filt="",step=0,playing=!rm,stepT=0,vis=false,vert=innerWidth<860,G=null;
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const wrap=(s,m)=>{const w=s.split(" "),l=[""];w.forEach(x=>{const c=l[l.length-1];if(!c||(c+" "+x).length<=m)l[l.length-1]=c?c+" "+x:x;else l.push(x)});return l.length>2?[l[0],l.slice(1).join(" ")]:l};

/* ---------- automatic layered layout ---------- */
function layout(p,v){
 const n=p.n,m=n.length,out=n.map(()=>[]),inc=Array(m).fill(0);p.e.forEach((e,i)=>{out[e[0]].push([e[1],i]);inc[e[1]]++});
 const back=new Set(),st=Array(m).fill(0);
 const dfs=a=>{st[a]=1;out[a].forEach(([b,i])=>{if(st[b]==1)back.add(i);else if(!st[b])dfs(b)});st[a]=2};
 for(let i=0;i<m;i++)if(!inc[i]&&!st[i])dfs(i);for(let i=0;i<m;i++)if(!st[i])dfs(i);
 const dep=Array(m).fill(0);for(let r=0;r<m;r++)p.e.forEach((e,i)=>{if(!back.has(i)&&dep[e[1]]<dep[e[0]]+1)dep[e[1]]=dep[e[0]]+1});
 for(let i=0;i<m;i++)if(!inc[i]&&out[i].length){const d=Math.min(...out[i].filter(o=>!back.has(o[1])).map(o=>dep[o[0]]));if(isFinite(d))dep[i]=Math.max(0,d-1)}
 const autoV=!v&&Math.max(...dep)+1>=6&&(()=>{const c=Array(Math.max(...dep)+1).fill(0);dep.forEach(d=>c[d]++);return Math.max(...c)>=2})();
 const vv=v||autoV,w=vv?118:140,h=vv?46:68,gx=vv?12:22,gy=vv?16:18,cap=3,D=Math.max(...dep)+1,lv=Array.from({length:D},()=>[]);
 n.forEach((x,i)=>lv[dep[i]].push(i));lv.forEach(l=>l.sort((a,b)=>a-b));
 const pos=[];let W,H;
 if(!vv){const mh=Math.max(...lv.map(l=>l.length*h+(l.length-1)*gy));W=D*w+(D-1)*gx;H=mh;lv.forEach((l,d)=>{const t=l.length*h+(l.length-1)*gy;l.forEach((k,j)=>pos[k]={x:d*(w+gx),y:(mh-t)/2+j*(h+gy),w,h})})}
 else{const kk=Math.min(cap,Math.max(...lv.map(l=>l.length))),mw=kk*w+(kk-1)*gx;let y=0;lv.forEach(l=>{for(let s=0;s<l.length;s+=cap){const row=l.slice(s,s+cap),t=row.length*w+(row.length-1)*gx;row.forEach((k,j)=>pos[k]={x:(mw-t)/2+j*(w+gx),y,w,h});y+=h+gy}});W=mw;H=y-gy}
 let eT=0,eB=0,eL=0;p.e.forEach((e,i)=>{const dd=dep[e[1]]-dep[e[0]];if(!v){if(dd>1)eT=Math.max(eT,18+13*dd);else if(dd<=0&&!back.has(i)?false:dd<=0&&Math.abs(pos[e[0]].x-pos[e[1]].x)>1)eB=Math.max(eB,40)}else if(dd>1)eL=Math.max(eL,16+10*dd)});
 return{pos,W,H,dep,back,eT,eB,eL}}
function edgePath(a,b,v,dd){
 if(!v){if(dd>1&&a.x+a.w<b.x-1){const x1=a.x+a.w/2,y1=a.y,x2=b.x+b.w/2,y2=b.y,t=Math.min(a.y,b.y)-18-13*dd;return`M${x1} ${y1}C${x1} ${t} ${x2} ${t} ${x2} ${y2}`}
  if(a.x+a.w<b.x-1){const x1=a.x+a.w,y1=a.y+a.h/2,x2=b.x,y2=b.y+b.h/2,k=(x2-x1)/2;return`M${x1} ${y1}C${x1+k} ${y1} ${x2-k} ${y2} ${x2} ${y2}`}
  if(Math.abs(a.x-b.x)<1){const dn=b.y>a.y,x=a.x+a.w/2,y1=dn?a.y+a.h:a.y,y2=dn?b.y:b.y+b.h;return`M${x} ${y1}L${x} ${y2}`}
  const x1=a.x+a.w/2,y1=a.y+a.h,x2=b.x+b.w/2,y2=b.y+b.h,d=Math.max(a.y,b.y)+a.h+34;return`M${x1} ${y1}C${x1} ${d} ${x2} ${d} ${x2} ${y2}`}
 if(dd>1&&a.y+a.h<b.y-1){const x1=a.x,y1=a.y+a.h/2,x2=b.x,y2=b.y+b.h/2,d=Math.min(a.x,b.x)-16-10*dd;return`M${x1} ${y1}C${d} ${y1} ${d} ${y2} ${x2} ${y2}`}
 if(a.y+a.h<b.y-1){const x1=a.x+a.w/2,y1=a.y+a.h,x2=b.x+b.w/2,y2=b.y,k=(y2-y1)/2;return`M${x1} ${y1}C${x1} ${y1+k} ${x2} ${y2-k} ${x2} ${y2}`}
 if(Math.abs(a.y-b.y)<1){const r=b.x>a.x,x1=r?a.x+a.w:a.x,x2=r?b.x:b.x+b.w,y=a.y+a.h/2;return`M${x1} ${y}L${x2} ${y}`}
 const x1=a.x,y1=a.y+a.h/2,x2=b.x,y2=b.y+b.h/2,d=Math.min(a.x,b.x)-26;return`M${x1} ${y1}C${d} ${y1} ${d} ${y2} ${x2} ${y2}`}

/* ---------- render ---------- */
function render(){const p=P[cur];
 const _d=Array(p.n.length).fill(0);for(let _r=0;_r<p.n.length;_r++)p.e.forEach(e=>{if(_d[e[1]]<_d[e[0]]+1)_d[e[1]]=_d[e[0]]+1});
 const _D=Math.max(..._d)+1,_c=Array(_D).fill(0);p.n.forEach((_,i)=>_c[_d[i]]++);const autoVr=!vert&&_D>=6&&Math.max(..._c)>=2;
 G=layout(p,vert||autoVr);const{pos,W,H,eT,eB,eL}=G,pd=vert?10:14,fs=vert?11:14,ls=vert?12:15;
 const eds=p.e.map((e,i)=>`<path class="de" data-i="${i}" d="${edgePath(pos[e[0]],pos[e[1]],vert,G.dep[e[1]]-G.dep[e[0]])}" marker-end="url(#ah)"/>`).join("");
 const nds=p.n.map((n,i)=>{const q=pos[i],lines=wrap(n[0],vert?13:15),ty=vert?q.y+q.h/2-(lines.length-1)*ls/2+4:q.y+(lines.length>1?36:40)+(lines.length>1?0:0);
  return`<g class="dn${n[8]?" plan":""}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(n[0])}, ${esc(n[6])}${n[8]?", planned":""}"><rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" rx="11"/>${vert?"":`<text class="dk" x="${q.x+q.w/2}" y="${q.y+17}">${esc(n[6])}${n[8]?" · planned":""}</text>`}<text class="dt" x="${q.x+q.w/2}" y="${vert?ty:q.y+(lines.length>1?33:40)}">${lines.map((s,j)=>`<tspan x="${q.x+q.w/2}" dy="${j?ls:0}">${esc(s)}</tspan>`).join("")}</text></g>`}).join("");
 dg.innerHTML=`<svg viewBox="${-pd-eL} ${-pd-eT} ${W+2*pd+eL} ${H+2*pd+eT+eB}" role="group" aria-label="Architecture diagram of ${esc(p.t)}" style="font-size:${fs}px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1L9 5L0 9z"/></marker><marker id="al" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1L9 5L0 9z" fill="#d4ff3a"/></marker></defs>${eds}${nds}<circle class="dp" r="4.5" cx="-99" cy="-99"/></svg>`;
 paint()}
function paint(){const p=P[cur],act=p.e[step];
 dg.querySelectorAll(".dn").forEach(g=>{const k=+g.dataset.i;g.classList.toggle("hot",k==hov||k==sel);g.classList.toggle("act",!!act&&(act[0]==k||act[1]==k))});
 dg.querySelectorAll(".de").forEach(l=>{const i=+l.dataset.i,on=i==step,rel=sel>=0&&(p.e[i][0]==sel||p.e[i][1]==sel);l.classList.toggle("on",on||rel);l.setAttribute("marker-end",on||rel?"url(#al)":"url(#ah)")})}
function load(i){cur=i;sel=-1;hov=-1;step=0;stepT=0;const p=P[i];
 ai.querySelectorAll("button").forEach((b,j)=>b.classList.toggle("on",j==i));
 $("#ak").textContent=`0${i+1} / 0${N} · ${p.k}`;$("#at").textContent=p.t;$("#ad").textContent=p.d;
 $("#ag").innerHTML=p.g.map(g=>`<span class="${g==filt?"hl":""}">${g}</span>`).join("");
 $("#ab").innerHTML=(p.cs?`<a class="lk" href="${p.cs}">Case study →</a>`:"")+`<a class="lk ghost" href="${p.u}" target="_blank" rel="noopener">GitHub ↗</a>`;
 render();info();stepUi()}
function info(){const ni=$("#ni"),k=hov>=0?hov:sel,p=P[cur];if(k<0||!p.n[k]){ni.classList.remove("on");return}const n=p.n[k];$("#nk").textContent=n[6]+(n[8]?" · planned":"");$("#nt").textContent=n[0];$("#nd").textContent=n[7];ni.classList.add("on")}
function stepUi(){const p=P[cur],e=p.e[step];$("#ts").textContent=e?e[2]:"";$("#tc").textContent=`Step ${step+1} / ${p.e.length}`;$("#tpl").textContent=playing?"❚❚":"▶";$("#tpl").setAttribute("aria-label",playing?"Pause trace":"Play trace");paint()}
function setStep(s){const n=P[cur].e.length;step=(s+n)%n;stepT=0;stepUi()}
$("#tp").onclick=()=>{playing=false;setStep(step-1)};$("#tn").onclick=()=>{playing=false;setStep(step+1)};$("#tpl").onclick=()=>{playing=!playing;stepUi()};
const total=()=>Math.max(1,sec.offsetHeight-innerHeight);
function goto(i){const i2=Math.max(0,Math.min(N-1,i));scrollTo({top:sec.offsetTop+(i2+.5)/N*total(),behavior:rm?"auto":"smooth"})}
ai.addEventListener("click",e=>{const b=e.target.closest("button");if(b)goto(+b.dataset.i)});
tf.addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;filt=filt==b.dataset.t?"":b.dataset.t;tf.querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c.dataset.t==filt));ai.querySelectorAll("button").forEach((x,j)=>x.classList.toggle("dim",!!filt&&!P[j].g.includes(filt)));$("#ag").innerHTML=P[cur].g.map(g=>`<span class="${g==filt?"hl":""}">${g}</span>`).join("")});
addEventListener("keydown",e=>{if(!vis||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(e.key=="ArrowRight"){e.preventDefault();goto(cur+1)}else if(e.key=="ArrowLeft"){e.preventDefault();goto(cur-1)}else if(e.key==" "&&e.target===document.body){e.preventDefault();$("#tpl").click()}});
/* node interaction (delegated) */
const nodeOf=e=>{const g=e.target.closest&&e.target.closest(".dn");return g?+g.dataset.i:-1};
dg.addEventListener("pointerover",e=>{if(e.pointerType=="touch")return;const k=nodeOf(e);if(k!==hov){hov=k;info();paint()}});
dg.addEventListener("pointerleave",()=>{if(hov>=0){hov=-1;info();paint()}});
dg.addEventListener("click",e=>{const k=nodeOf(e);sel=k>=0&&k!=sel?k:-1;info();paint()});
dg.addEventListener("keydown",e=>{if(e.key!="Enter"&&e.key!=" ")return;const k=nodeOf(e);if(k<0)return;e.preventDefault();sel=k==sel?-1:k;info();paint()});
/* scroll → project, and a light loop for the trace + travelling dot */
function sync(){const tt=Math.max(0,Math.min(.9999,-sec.getBoundingClientRect().top/total())),idx=Math.floor(tt*N);if(idx!==cur)load(idx)}
addEventListener("scroll",()=>{if(vis)sync()},{passive:true});
addEventListener("resize",()=>{const v=innerWidth<860;if(v!==vert){vert=v;if(cur>=0)render()}});
new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)sync()},{rootMargin:"100px"}).observe(sec);
let lt=0;(function loop(now){requestAnimationFrame(loop);if(!vis||cur<0){lt=0;return}const dt=lt?Math.min((now-lt)/1000,.1):.016;lt=now;
 if(playing){stepT+=dt;if(stepT>2.4)setStep(step+1)}
 const dot=dg.querySelector(".dp"),path=dg.querySelector(`.de[data-i="${step}"]`);if(dot&&path){const L=path.getTotalLength(),f=rm?.5:Math.min(1,stepT/2.2),pt=path.getPointAtLength(L*(playing||rm?f:((now/1100)%1)));dot.setAttribute("cx",pt.x);dot.setAttribute("cy",pt.y)}})(0);
load(0);sync();
})();
