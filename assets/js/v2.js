const D=[
["RagForge","Python · Hybrid retrieval","Featured","A production-grade RAG pipeline combining hybrid retrieval with cross-encoder reranking for improved answer relevance.",["Hybrid sparse and dense retrieval with cross-encoder reranking","Adaptive query routing and hierarchical summarization","Statistical evaluation framework for retrieval and answer quality"],["Python","Hybrid Retrieval","Cross-Encoder Reranking","Adaptive Routing"],"https://github.com/Kavin-JS/RagForge","View on GitHub"],
["AIKA","Next.js · FastAPI · pgvector","In development","A production-oriented, multi-tenant RAG knowledge platform built with real security and architectural hygiene. Complete through Identity and Tenancy (v0.2), validated in Docker at every milestone.",["Modular monolith with strict tenant isolation","Argon2id-hashed authentication","Instruction-aware document and query embeddings"],["Next.js","FastAPI","PostgreSQL / pgvector","Redis","Docker"],"https://github.com/Kavin-JS/AIKA","View on GitHub"],
["StyleMind AI","FastAPI · React · Vision · LLM","In development","The next build of ShonoWear: a styling platform with a PostgreSQL-backed virtual wardrobe, pretrained computer vision models and an LLM chat interface for outfit recommendations. Code is being finalized before it is published.",["Virtual wardrobe backed by PostgreSQL","Pretrained computer vision models","LLM chat interface for outfit recommendations"],["FastAPI","React","PostgreSQL","Computer Vision","LLM"],"https://github.com/Kavin-JS/Shonowear-Ver4.0","See the previous version"],
["Voice Wake-Word","Python · Vosk · Real-time audio","Shipped","Offline, real-time wake-word detection with a live dashboard for confidence tracking, detection statistics and a virtual LED indicator.",[],["Python","Vosk","SoundDevice"],"https://github.com/Kavin-JS/Voice-Wake-Word-System","View on GitHub"],
["Real-Time Recommender","Python · Deep learning","Shipped","Course project: a deep learning-based real-time recommender with heuristic ranking and an inference pipeline for personalized results.",[],["Python","Recommendation Systems"],"https://github.com/Kavin-JS/Real-Time-Recommendation-System","View on GitHub"],
["TransportSense","Haskell · Functional","Shipped","AI-powered transport emission analytics: a purely functional architecture with type-safe data pipelines.",[],["Haskell","Functional Programming","Data Analytics"],"https://github.com/Kavin-JS/TransportSense","View on GitHub"],
["BLE Classroom Presence","ESP32 · BLE · Embedded","Capstone","Multi-node classroom presence verification using ESP32 nodes, RSSI observations, Wi-Fi communication and rule-based checks.",[],["ESP32","BLE","Embedded Systems"],"https://github.com/Kavin-JS/BLE-Classroom-Presence","View on GitHub"],
["DSA Practice","Python · C · LeetCode","Ongoing","Arrays, strings, sorting, searching and dynamic programming in Python, with pointer-based data structures in C. 105 LeetCode problems solved.",[],["Python","C","DSA"],"https://github.com/Kavin-JS?tab=repositories","All repositories"]];
const LAB=["Retrieval lab","Tenant isolation lab","Colour stylist","Detection lab","Training lab","Typed pipeline lab","Signal lab","Algorithm lab"],SL=["ragforge","aika","stylemind","voice","recommender","transportsense","ble","dsa"];
const thumb=i=>{const p=window.ARCH_DATA&&window.ARCH_DATA[i];if(!p)return"";const W=194,H=96,X=n=>W/2+(n[1]+n[3]*.25)*(W*.44/2.1),Y=n=>H/2-(n[2]+n[3]*.1)*(H*.4/1.5);return`<svg viewBox="0 0 ${W} ${H}" style="width:100%;display:block;margin:10px 0 6px">${p.e.map(e=>{const a=p.n[e[0]],b=p.n[e[1]];return`<line x1="${X(a).toFixed(1)}" y1="${Y(a).toFixed(1)}" x2="${X(b).toFixed(1)}" y2="${Y(b).toFixed(1)}" stroke="#0b0b0b" stroke-opacity=".5" stroke-width="1.3" stroke-dasharray="3 3"/>`}).join("")}${p.n.map(n=>`<circle cx="${X(n).toFixed(1)}" cy="${Y(n).toFixed(1)}" r="${Math.max(3.5,n[4]*12).toFixed(1)}" fill="#e9e9e4" stroke="#0b0b0b" stroke-width="1.6"/>`).join("")}</svg>`};
const $=s=>document.querySelector(s),W=$("#wl"),fp=$("#fp");
W.innerHTML=D.map((p,i)=>{const n=String(i+1).padStart(2,"0");return`<article class="pr"><button class="ph" aria-expanded="false" aria-controls="pb${i}" data-i="${i}"><span class="m">${n}</span><span class="pt">${p[0]}<small class="ptk">${p[1]}</small></span><span class="pm"><b class="lb">${LAB[i]}</b><span class="m">${p[2]}</span></span><span class="pl" aria-hidden="true">+</span></button><div class="pb" id="pb${i}"><div><div class="pi"><span></span><div><p>${p[3]}</p>${p[4].length?`<ul>${p[4].map(x=>`<li>${x}</li>`).join("")}</ul>`:""}</div><div>${(t=>t?`<div class="vz">${t.innerHTML}</div>`:"")(document.getElementById("tpl"+i))}<div class="tg">${p[5].map(x=>`<span>${x}</span>`).join("")}</div><a class="lk" style="margin-right:8px" href="/work/${SL[i]}.html">Case study + lab →</a><a class="lk ghost" href="${p[6]}" target="_blank" rel="noopener">${p[7]} ↗</a></div></div></div></div></article>`}).join("");
W.addEventListener("click",e=>{const b=e.target.closest(".ph");if(!b)return;const r=b.parentElement,o=!r.classList.contains("o");r.classList.toggle("o",o);b.setAttribute("aria-expanded",o)});
const fine=matchMedia("(hover:hover) and (pointer:fine)").matches&&!matchMedia("(prefers-reduced-motion:reduce)").matches;
if(fine){let x=0,y=0,cx=0,cy=0,on=0;
 W.addEventListener("pointerover",e=>{const b=e.target.closest(".ph");if(!b)return;x=e.clientX+28;y=e.clientY-120;if(!on){cx=x;cy=y}const p=D[b.dataset.i];const ix=+b.dataset.i;fp.innerHTML=`<span class="m" style="color:#0b0b0b;font-weight:600">${LAB[ix]}</span>${thumb(ix)}<span class="m" style="opacity:.6">Click to open the details</span>`;fp.classList.add("on");on=1});
 W.addEventListener("pointerleave",()=>{fp.classList.remove("on");on=0});
 W.addEventListener("pointermove",e=>{x=e.clientX+28;y=e.clientY-120});
 (function t(){cx+=(x-cx)*.14;cy+=(y-cy)*.14;fp.style.transform=`translate3d(${cx}px,${cy}px,0) scale(${on?1:.8}) rotate(${(x-cx)*.05-4}deg)`;requestAnimationFrame(t)})()}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1});document.querySelectorAll(".big").forEach(h=>{h.innerHTML=h.innerHTML.split(/<br\s*\/?>/).map(l=>`<span class="ln"><span>${l}</span></span>`).join("")});document.querySelectorAll(".rv,.big").forEach(n=>io.observe(n));
const bar=$("#bar");addEventListener("scroll",()=>{bar.style.transform=`scaleX(${scrollY/(document.documentElement.scrollHeight-innerHeight)})`},{passive:true});
const ck=()=>{$("#ck").textContent=new Date().toLocaleTimeString("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit"})+" IST"};ck();setInterval(ck,20000);

const B=document.body,ld=$("#ld"),rm=matchMedia("(prefers-reduced-motion:reduce)").matches;
document.querySelectorAll(".name span:not(.js)>i").forEach(i=>{i.innerHTML=[...i.textContent].map(c=>`<b>${c}</b>`).join("")});
function go(){B.classList.add("rdy");document.dispatchEvent(new Event("rdy"));ld.classList.add("out");setTimeout(()=>ld.remove(),1100)}
if(rm)go();else{const c=$("#lc"),t0=performance.now();(function f(t){const p=Math.min((t-t0)/1300,1);c.textContent=String(Math.round(p*p*(3-2*p)*100)).padStart(3,"0");p<1?requestAnimationFrame(f):setTimeout(go,150)})(t0)}
if(!rm){
 const L=[...document.querySelectorAll(".name b")];
 addEventListener("pointermove",e=>{if(scrollY>innerHeight*.8)return;L.forEach(b=>{const r=b.getBoundingClientRect(),k=Math.max(0,1-Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)/(innerWidth*.2));b.style.color=`color-mix(in srgb,var(--ink) ${((1-k)*100).toFixed(0)}%,transparent)`;b.style.webkitTextStroke=`${(k*.012).toFixed(4)}em var(--ink)`})},{passive:true});
 const mt=$(".mt");let mx=0,lv=0,dir=-1,ps=scrollY,mv=true;new IntersectionObserver(e=>mv=e[0].isIntersecting).observe(mt);(function m(){requestAnimationFrame(m);if(!mv){ps=scrollY;return}const dy=scrollY-ps;ps=scrollY;lv+=(Math.abs(dy)-lv)*.1;if(dy)dir=dy>0?-1:1;mx+=dir*(.7+lv*.7);const w=mt.scrollWidth/2;if(mx<-w)mx+=w;if(mx>0)mx-=w;mt.style.transform=`translate3d(${mx}px,0,0)`})();
 if(fine){const cu=$("#cu");let x=0,y=0,cx=0,cy=0,s=1,sc=1;addEventListener("pointermove",e=>{x=e.clientX;y=e.clientY;s=e.target.closest("a,button")?3.4:1;cu.style.opacity=1});(function t(){cx+=(x-cx)*.22;cy+=(y-cy)*.22;sc+=(s-sc)*.18;cu.style.transform=`translate3d(${cx-9}px,${cy-9}px,0) scale(${sc})`;requestAnimationFrame(t)})();
  document.querySelectorAll(".btn").forEach(b=>{b.addEventListener("pointermove",e=>{const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.x-r.width/2)*.25}px ${(e.clientY-r.y-r.height/2)*.35}px`});b.addEventListener("pointerleave",()=>b.style.translate="")})}}
new IntersectionObserver((es,o)=>es.forEach(e=>{if(!e.isIntersecting)return;o.unobserve(e.target);e.target.querySelectorAll("strong").forEach(s=>{const n=+s.dataset.n,d=+s.dataset.d||0,t0=performance.now();(function f(t){const p=Math.min((t-t0)/1400,1);s.textContent=(n*(1-Math.pow(1-p,3))).toFixed(d)+(p==1?s.dataset.s||"":"");p<1&&requestAnimationFrame(f)})(t0)})}),{threshold:.6}).observe($(".sts"));

$("#th").addEventListener("click",()=>{const d=document.documentElement,k=d.dataset.th=="dark"?"":"dark";d.dataset.th=k;try{localStorage.th=k}catch(e){}});
const hero=$(".hero"),nm=$(".name");
addEventListener("pointermove",e=>{const r=hero.getBoundingClientRect();hero.style.setProperty("--sx",e.clientX-r.left+"px");hero.style.setProperty("--sy",e.clientY-r.top+"px")},{passive:true});
if(!rm)addEventListener("scroll",()=>{const y=Math.min(scrollY,innerHeight),nm=$(".name");nm.style.translate=`0 ${y*.28}px`;nm.style.opacity=1-y/(innerHeight*.95)},{passive:true});
if(!rm)document.querySelectorAll("nav li a").forEach(a=>{const t=a.textContent;a.addEventListener("pointerenter",()=>{let n=0;clearInterval(a._i);a._i=setInterval(()=>{a.textContent=[...t].map((c,i)=>i<n?c:"ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.random()*26|0]).join("");if(++n>t.length){clearInterval(a._i);a.textContent=t}},40)})});

/* ---------- Ask my portfolio: tiny hybrid retriever ---------- */
const K=[
["about","About","Kavin JS is a Computer Science undergraduate at Amrita Vishwa Vidyapeetham, Chennai (B.Tech CSE, class of 2028) who builds full-stack and AI-powered applications with FastAPI, React and RAG pipelines.","who bio introduction student engineer developer university college"],
["contact","Availability","Kavin is looking for a Software Development Engineer (SDE) internship and placements, open to remote or hybrid work. The best way to reach him is kavinjs.dev@gmail.com.","hire hiring job opportunity available intern internship placement contact email reach open"],
["skills","Languages","Languages: Python, Java, C++, C, Haskell, SQL and VHDL. His main languages are Python, Java and C++.","tech stack tech stack skills technologies programming language coding"],
["skills","Web and backend","Web and backend: React, FastAPI, REST APIs, JavaScript, HTML, CSS and Bootstrap.","tech stack tech stack skills frontend backend framework technologies web"],
["skills","AI and tooling","AI and tooling: RAG, LLM integration, computer vision, recommendation systems, OpenAI API, prompt engineering, Git and Linux.","tech stack tech stack skills machine learning ai tools technologies"],
["work","RagForge","RagForge is a production-grade RAG pipeline with hybrid sparse and dense retrieval, cross-encoder reranking, adaptive query routing, hierarchical summarization and a statistical evaluation framework.","rag rag retrieval augmented generation project built featured"],
["work","AIKA","AIKA is a multi-tenant RAG knowledge platform: a modular monolith with strict tenant isolation, Argon2id authentication and instruction-aware embeddings, on Next.js, FastAPI, PostgreSQL pgvector, Redis and Docker. Identity and Tenancy are complete (v0.2).","rag project built platform currently building"],
["work","StyleMind AI","StyleMind AI is an AI personal stylist: a PostgreSQL virtual wardrobe, pretrained computer vision models and an LLM chat interface for outfit recommendations, built with FastAPI and React.","project built fashion clothes outfit"],
["work","Voice Wake-Word System","Voice Wake-Word System: offline, real-time wake-word detection using Vosk, with a live dashboard for confidence and detection statistics.","project built audio speech"],
["work","Recommendation System","Real-Time Recommendation System: his machine learning course project, a deep learning recommender with heuristic ranking and an inference pipeline in Python.","project built machine learning recommender"],
["work","TransportSense","TransportSense: transport emission analytics written in pure Haskell with a functional architecture and type-safe data pipelines.","project built functional programming"],
["work","BLE Classroom Presence","BLE Classroom Presence: a capstone using ESP32 nodes, Bluetooth Low Energy and RSSI with Wi-Fi communication to verify classroom presence with rules.","project built embedded iot hardware"],
["lead","AMCFOSS","Kavin is PR Lead at AMCFOSS, Amrita's free and open source software club, since June 2026: sponsor outreach, partnerships, internship pipelines, onboarding and coordination of workshops, hackathons and contests.","leadership club experience role open source"],
["lead","Education","B.Tech in Computer Science and Engineering at Amrita Vishwa Vidyapeetham with a CGPA of 8.02 after the 5th semester, covering DSA, operating systems, DBMS, computer architecture, OOP, algorithms and networks.","grades marks gpa cgpa school degree university college study"],
["skills","Certifications","Certifications: HackerRank SQL (Advanced), IBM Generative AI in Action and the Amrita DBMS certificate.","certificates courses learning"],
["skills","Problem solving","Kavin practises data structures and algorithms daily: 105 LeetCode problems solved, DSA repositories in Python and C, and 22 public repositories on GitHub.","leetcode dsa competitive coding practice github"],
["contact","Location and links","Kavin is based in Chennai, India. GitHub: Kavin-JS. LinkedIn: kavinjs. LeetCode: KavinJS.","where live lives living based located location city india social links github linkedin"]];
const SW=new Set("a an the is are was be of to in for and or on with what whats who how does do did he his him has have tell me about can you your it this that any kavin s".split(" "));
const stem=w=>w.length>3?w.replace(/(ing|ed|es|s)$/,""):w,raw=s=>(s.toLowerCase().match(/[a-z0-9+#]+/g)||[]).filter(w=>w.length>1&&!SW.has(w)),tok=s=>raw(s).map(stem);
const tri=s=>{s=" "+s.toLowerCase().replace(/[^a-z0-9 ]/g," ")+" ";const m={};for(let i=0;i<s.length-2;i++){const g=s.slice(i,i+3);m[g]=(m[g]||0)+1}return m};
const cos=(a,b)=>{let d=0,x=0,y=0;for(const k in a){x+=a[k]*a[k];if(b[k])d+=a[k]*b[k]}for(const k in b)y+=b[k]*b[k];return d/(Math.sqrt(x*y)||1)};
const DOC=K.map(d=>{const full=d[1]+" "+d[2]+" "+d[3],t=tok(full);return{d,t,set:new Set(t),tf:t.reduce((m,w)=>(m[w]=(m[w]||0)+1,m),{}),tri:tri(full)}});
const N=DOC.length,avg=DOC.reduce((s,x)=>s+x.t.length,0)/N,df={};DOC.forEach(x=>x.set.forEach(w=>df[w]=(df[w]||0)+1));
const rank=a=>{const o=a.map((v,i)=>i).sort((x,y)=>a[y]-a[x]),r=[];o.forEach((i,p)=>r[i]=p+1);return r};
function retrieve(s){const q=tok(s);
 const bm=DOC.map(x=>q.reduce((a,w)=>{const f=x.tf[w]||0;return f?a+Math.log(1+(N-df[w]+.5)/(df[w]+.5))*f*2.5/(f+1.5*(.25+.75*x.t.length/avg)):a},0));
 const qt=tri(raw(s).join(" ")),de=DOC.map(x=>cos(qt,x.tri)),rb=rank(bm),rd=rank(de);
 const rr=DOC.map((x,i)=>(bm[i]>0?1/(60+rb[i]):0)+(de[i]>.05?1/(60+rd[i]):0)),mx=Math.max(...rr)||1;
 const top=rr.map((v,i)=>i).sort((a,b)=>rr[b]-rr[a]).slice(0,5).map(i=>{const cov=q.length?q.filter(w=>DOC[i].set.has(w)).length/q.length:0;return{i,score:rr[i]/mx*.45+cov*.55,cov}}).sort((a,b)=>b.score-a.score);
 const best=(a,t)=>t[a.indexOf(Math.max(...a))];
 return{q,top,bm,de,rr,miss:!q.length||top[0].cov===0,bmTop:Math.max(...bm)>0?DOC[bm.indexOf(Math.max(...bm))].d[1]:"no match",deTop:DOC[de.indexOf(Math.max(...de))].d[1]}}
const sl=ms=>new Promise(r=>setTimeout(r,rm?0:ms)),QS=$("#q");let run=0;
async function ask(s){s=s.trim();if(!s)return;const id=++run,A=$("#ans"),S=$("#src");A.textContent="";A.classList.remove("t");S.innerHTML="";
 const R=retrieve(s);
 await sl(160);if(id!==run)return;
 const picks=R.miss?[]:R.top.slice(0,5);
 const keep=R.miss?[]:R.top.filter((p,n)=>n<3&&p.score>=R.top[0].score*.88&&(n==0||DOC[p.i].d[0]==DOC[R.top[0].i].d[0]));
 const used=new Set(keep.map(p=>p.i));
 S.innerHTML=picks.map((p,n)=>{const d=DOC[p.i].d,pc=Math.round(p.score*100),u=used.has(p.i);return`<a href="#${d[0]}"${u?' class="use"':''}><div class="hd"><span class="rn">${String(n+1).padStart(2,"0")}</span><h4>${d[1]} ↗</h4><span class="pc">${pc}%${u?" · used":""}</span></div><div class="bar"><i data-w="${pc}"></i></div><p>${d[2].slice(0,120)}…</p></a>`}).join("");
 const txt=R.miss?"That isn't in my portfolio yet. Try asking about projects, tech stack, internships or education, or email kavinjs.dev@gmail.com.":keep.map(p=>DOC[p.i].d[2]).join(" ");
 [...S.children].forEach((a,i)=>setTimeout(()=>{a.classList.add("in");a.querySelector("i").style.width=a.querySelector("i").dataset.w+"%"},rm?0:120+i*110));
 if(rm){A.textContent=txt;return}A.classList.add("t");for(let i=1;i<=txt.length;i++){if(id!==run)return;A.textContent=txt.slice(0,i);await sl(13)}A.classList.remove("t")}
$("#qf").addEventListener("submit",e=>{e.preventDefault();ask(QS.value||QS.placeholder)});
$("#chs").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;QS.value=b.textContent;ask(b.textContent)});
addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()=="k"){e.preventDefault();$("#ask").scrollIntoView({behavior:"smooth"});setTimeout(()=>QS.focus({preventScroll:true}),500)}});
/* timeline progress, scroll-velocity skew, work spotlight */
const tl=document.querySelector(".tl2"),rows=[...document.querySelectorAll(".tl2 .rw")],wk=document.querySelector(".work");
if(tl){const f=()=>{const r=tl.getBoundingClientRect(),y=innerHeight*.62;tl.style.setProperty("--p",Math.max(0,Math.min(1,(y-r.top)/r.height)));rows.forEach(w=>w.classList.toggle("on",w.getBoundingClientRect().top<y))};addEventListener("scroll",f,{passive:true});f()}
if(!rm){let ps=scrollY,sk=0;(function s(){const d=scrollY-ps;ps=scrollY;sk+=(Math.max(-9,Math.min(9,d*.22))-sk)*.12;document.documentElement.style.setProperty("--sk",sk.toFixed(2)+"deg");requestAnimationFrame(s)})()}
if(wk)wk.addEventListener("pointermove",e=>{const r=wk.getBoundingClientRect();wk.style.setProperty("--wx",e.clientX-r.left+"px");wk.style.setProperty("--wy",e.clientY-r.top+"px")},{passive:true});

document.querySelectorAll(".ce li").forEach(l=>{const b=l.querySelector("b"),r=l.textContent.slice(b.textContent.length).replace(/^\s*·\s*/,"");l.innerHTML=`<b>${b.textContent}</b><span>${r}</span>`;
 l.addEventListener("pointermove",e=>{const r=l.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;l.style.setProperty("--cx",x*100+"%");l.style.setProperty("--cy",y*100+"%");if(!rm)l.style.transform=`rotateX(${(.5-y)*10}deg) rotateY(${(x-.5)*12}deg) translateZ(6px)`});l.addEventListener("pointerleave",()=>l.style.transform="")});

/* 30-second version */
(()=>{const d=$("#tl");if(!d)return;let from=null;const open=e=>{e&&e.preventDefault();if(d.open)return;from=document.activeElement;d.showModal?d.showModal():d.setAttribute("open","")};
 document.querySelectorAll("[data-tl]").forEach(b=>b.addEventListener("click",open));
 d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))d.close()});d.addEventListener("close",()=>{from&&from.focus&&from.focus({preventScroll:true});if(location.hash=="#tldr")history.replaceState(null,"",location.pathname+location.search)});
 addEventListener("keydown",e=>{if(e.key.toLowerCase()=="t"&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();d.open?d.close():open()}});
 if(location.hash=="#tldr")setTimeout(open,600)})();

/* working-method poster: rows drift sideways with scroll */
(()=>{const el=document.querySelector(".poster");if(!el||rm)return;let q=0;
 const f=()=>{q=0;const r=el.getBoundingClientRect();const p=(innerHeight*.5-(r.top+r.height*.5))/innerHeight;el.style.setProperty("--p",Math.max(-1.4,Math.min(1.4,p)).toFixed(3))};
 addEventListener("scroll",()=>{if(!q)q=requestAnimationFrame(f)},{passive:true});addEventListener("resize",f);f()})();

/* copy email */
document.querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",async()=>{const t=b.dataset.copy,o=b.textContent;try{await navigator.clipboard.writeText(t)}catch(e){const i=document.createElement("textarea");i.value=t;i.style.position="fixed";i.style.opacity="0";document.body.append(i);i.select();try{document.execCommand("copy")}catch(x){}i.remove()}b.textContent="Copied ✓";b.classList.add("ok");setTimeout(()=>{b.textContent=o;b.classList.remove("ok")},1800)}));

/* back-to-top */
(()=>{const b=$("#topbtn");if(!b)return;let q=0;const f=()=>{q=0;b.classList.toggle("show",scrollY>window.innerHeight*.85)};addEventListener("scroll",()=>{if(!q)q=requestAnimationFrame(f)},{passive:true});addEventListener("resize",f);f();b.addEventListener("click",()=>window.scrollTo({top:0,behavior:rm?"auto":"smooth"}))})();

/* nav: mark the section in view */
(()=>{const L=[...document.querySelectorAll("nav ul a")].map(a=>[a,a.getAttribute("href")]),S=L.map(([,h])=>{try{return document.querySelector(h)}catch(e){return null}});let q=0;
const f=()=>{q=0;const y=innerHeight*.42;let cur="";S.forEach(s=>{if(!s)return;const r=s.getBoundingClientRect();if(r.top<=y&&r.bottom>y)cur=s.id});L.forEach(([a,h])=>a.classList.toggle("cur",!!cur&&h==="#"+cur))};
addEventListener("scroll",()=>{if(!q)q=requestAnimationFrame(f)},{passive:true});addEventListener("resize",f);f()})();

/* big sticky section numerals */
document.querySelectorAll(".sec>.m").forEach(m=>{const t=m.innerHTML.match(/^\((\d+)\)\s*([\s\S]*)$/);if(t)m.innerHTML=`<b class="sn">${t[1]}</b><span>${t[2]}</span>`});
