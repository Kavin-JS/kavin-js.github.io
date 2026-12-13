const D=[
["RagForge","Python · Hybrid retrieval","Featured","A production-grade RAG pipeline combining hybrid retrieval with cross-encoder reranking for improved answer relevance.",["Hybrid sparse and dense retrieval with cross-encoder reranking","Adaptive query routing and hierarchical summarization","Statistical evaluation framework for retrieval and answer quality"],["Python","Hybrid Retrieval","Cross-Encoder Reranking","Adaptive Routing"],"https://github.com/Kavin-JS/RagForge","View on GitHub","ai"],
["AIKA","Next.js · FastAPI · pgvector","In development","A production-oriented, multi-tenant RAG knowledge platform built with real security and architectural hygiene. Complete through Identity and Tenancy (v0.2), validated in Docker at every milestone.",["Modular monolith with strict tenant isolation","Argon2id-hashed authentication","Instruction-aware document and query embeddings"],["Next.js","FastAPI","PostgreSQL / pgvector","Redis","Docker"],"https://github.com/Kavin-JS/AIKA","View on GitHub","ai"],
["StyleMind AI","FastAPI · React · Vision · LLM","In development","The next build of ShonoWear: a styling platform with a PostgreSQL-backed virtual wardrobe, pretrained computer vision models and an LLM chat interface for outfit recommendations. Code is being finalized before it is published.",["Virtual wardrobe backed by PostgreSQL","Pretrained computer vision models","LLM chat interface for outfit recommendations"],["FastAPI","React","PostgreSQL","Computer Vision","LLM"],"https://github.com/Kavin-JS/Shonowear-Ver4.0","Previous version","ai"],
["Voice Wake-Word","Python · Vosk · Real-time audio","Shipped","Offline, real-time wake-word detection with a live dashboard for confidence tracking, detection statistics and a virtual LED indicator.",["100% local Vosk ASR — zero cloud calls, zero API keys, private audio","Continuous low-latency streaming over SoundDevice audio blocks","Tunable confidence threshold with live detection stats and virtual LED"],["Python","Vosk","SoundDevice"],"https://github.com/Kavin-JS/Voice-Wake-Word-System","View on GitHub","sys"],
["Real-Time Recommender","Python · Deep learning","Shipped","Course project: a deep learning-based real-time recommender with heuristic ranking and an inference pipeline for personalized results.",["Neural preference scoring over learned user and item embeddings","Explainable heuristic re-ranking for diversity and popularity balance","Low-latency inference serving pipeline decoupled from model training"],["Python","Deep Learning","Recommendation Systems"],"https://github.com/Kavin-JS/Real-Time-Recommendation-System","View on GitHub","ai"],
["TransportSense","Haskell · Functional","Shipped","AI-powered transport emission analytics: a purely functional architecture with type-safe data pipelines.",["Typed boundary parsing rejects malformed trips as Either Left errors","Side-effect-free pure folds make emission analytics deterministic and testable","Composable functional stages from raw ingestion to CO₂e reporting"],["Haskell","Functional Programming","Data Analytics"],"https://github.com/Kavin-JS/TransportSense","View on GitHub","cs"],
["BLE Classroom Presence","ESP32 · BLE · Embedded","Capstone","Multi-node classroom presence verification using ESP32 nodes, RSSI observations, Wi-Fi communication and rule-based checks.",["Three ESP32 vantage points triangulate noisy BLE RSSI over Wi-Fi","Median window smoothing filters multi-path indoor signal spikes","Explicit, auditable rule engine decides room presence reliably"],["ESP32","BLE","Embedded Systems"],"https://github.com/Kavin-JS/BLE-Classroom-Presence","View on GitHub","sys"],
["DSA Practice","Python · C · LeetCode","Ongoing","Arrays, strings, sorting, searching and dynamic programming in Python, with pointer-based data structures in C. Practised daily with clean complexity analysis.",["Core algorithms across sorting, binary search, trees, graphs and DP","Manual memory and pointer-based structures implemented from scratch in C","Interactive browser visualizer tracking live comparisons, swaps and DP tables"],["Python","C","DSA"],"https://github.com/Kavin-JS?tab=repositories","All repositories","cs"]];

const LAB=["Retrieval lab","Tenant isolation lab","Colour stylist","Detection lab","Training lab","Typed pipeline lab","Signal lab","Algorithm lab"];
const SL=["ragforge","aika","stylemind","voice","recommender","transportsense","ble","dsa"];

const cleanSentence=s=>s.split(". ")[0].replace(/\.+$/,"")+".";
const snip=(s,n=118)=>{s=s.trim();if(s.length<=n)return s;return s.slice(0,n).replace(/[\s.,;:!?-]+$/,"")+"…"};

const thumb=i=>{const K="#0b0b0b",L=(getComputedStyle(document.documentElement).getPropertyValue("--lime").trim()||"#d4ff3a"),P="#f3f2ed",s=`stroke="${K}" stroke-width="1.4"`,mono=`font-family="monospace" fill="${K}"`;
const hsD=[40,22,58,30,64,18,50,36,70,26,54,44,60,34],pts=[[12,72],[44,60],[78,66],[112,44],[146,50],[182,28]],hsT=[10,18,12,34,22,16];
const T=[
`<rect x="6" y="37" width="26" height="22" rx="6" fill="${P}" ${s}/><text x="19" y="52" text-anchor="middle" font-size="9" ${mono}>Q</text><path d="M32 48C44 48 44 27 56 27M32 48C44 48 44 69 56 69" fill="none" ${s} stroke-dasharray="3 3" class="tkd"/><g fill="${K}" opacity=".8"><rect x="56" y="19" width="34" height="3.4" rx="1.7"/><rect x="56" y="26" width="23" height="3.4" rx="1.7"/><rect x="56" y="33" width="29" height="3.4" rx="1.7"/></g><g fill="none" ${s}><circle cx="61" cy="62" r="2.6"/><circle cx="72" cy="69" r="2.6"/><circle cx="82" cy="61" r="2.6"/><circle cx="90" cy="71" r="2.6"/><circle cx="67" cy="77" r="2.6"/></g><path d="M94 27C108 27 108 48 122 48M94 68C108 68 108 48 122 48" fill="none" ${s} stroke-dasharray="3 3" class="tkd"/><path d="M120 34H148L139 48V62H131V48Z" fill="${L}" ${s} class="tkp"/><rect x="152" y="25" width="36" height="10" rx="3" fill="${L}" ${s}/><rect x="152" y="40" width="29" height="10" rx="3" fill="${P}" ${s}/><rect x="152" y="55" width="22" height="10" rx="3" fill="${P}" ${s}/>`,
`<rect x="58" y="5" width="78" height="15" rx="5" fill="${K}"/><text x="97" y="15.5" text-anchor="middle" font-size="7" font-family="monospace" fill="${L}">GATEWAY</text>${[10,70,130].map((x,j)=>`<path d="M97 20L${x+27} 42" fill="none" ${s} stroke-dasharray="3 3" class="tkd"/><rect x="${x}" y="42" width="54" height="46" rx="9" fill="${P}" ${s}/><rect x="${x+8}" y="52" width="${[34,26,38][j]}" height="5" rx="2.5" fill="${j==1?L:K}" ${j==1?s:""} opacity="${j==1?1:.8}"/><rect x="${x+8}" y="62" width="${[22,36,26][j]}" height="5" rx="2.5" fill="${K}" opacity=".45"/><rect x="${x+8}" y="72" width="${[30,18,34][j]}" height="5" rx="2.5" fill="${K}" opacity=".45"/><text x="${x+46}" y="51" font-size="7" text-anchor="end" ${mono}>${"ABC"[j]}</text>`).join("")}<path d="M67 36V92M127 36V92" stroke="${K}" stroke-width="1.2" stroke-dasharray="2 3" fill="none"/>`,
`<path d="M30 20L46 12Q56 22 66 12L82 20L93 36L81 43L77 37V80H35V37L31 43L19 36Z" fill="${L}" ${s} stroke-linejoin="round"/><path d="M46 12Q56 24 66 12" fill="none" ${s}/>${[K,P,L,"#8a8d84"].map((c,j)=>`<circle cx="${120+j*20}" cy="26" r="7" fill="${c}" ${s} class="tkp" style="animation-delay:${j*.18}s"/>`).join("")}<g fill="none" ${s}><rect x="110" y="48" width="22" height="32" rx="4"/><rect x="138" y="48" width="22" height="32" rx="4"/><rect x="166" y="48" width="22" height="32" rx="4"/></g><path d="M121 59V69M116 64H126" ${s}/><path d="M149 60L154 66L149 72" fill="none" ${s}/><circle cx="177" cy="64" r="5" fill="${L}" ${s}/><path d="M104 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="${K}"/>`,
`<path d="M6 48H188" stroke="${K}" stroke-width="1" stroke-dasharray="2 4" opacity=".5" fill="none"/>${Array.from({length:30},(_,k)=>{const c=Math.exp(-(((k-14)/4.5)**2)),h=5+Math.abs(Math.sin(k*1.9))*8+c*34,lit=Math.abs(k-14)<=3;return`<rect x="${8+k*6}" y="${48-h/2}" width="3.6" height="${h}" rx="1.8" fill="${lit?L:K}" ${lit?s:""} opacity="${lit?1:.7}" class="tkw" style="animation-delay:${(k%7)*.12}s"/>`}).join("")}<circle cx="182" cy="12" r="5" fill="${L}" ${s} class="tkp"/><text x="171" y="15" text-anchor="end" font-size="6" ${mono}>LISTENING</text>`,
`${[150,118,92,64].map((w,j)=>`<rect x="10" y="${10+j*21}" width="16" height="16" rx="4" fill="${j?P:L}" ${s}/><rect x="32" y="${14+j*21}" width="${w*.78}" height="8" rx="4" fill="${j?K:L}" ${s} opacity="${[1,.75,.55,.4][j]}" ${j?"":'class="tkp"'}/><text x="188" y="${21+j*21}" text-anchor="end" font-size="7" ${mono}>${[".97",".84",".71",".58"][j]}</text>`).join("")}`,
`<path d="M${pts.map(p=>p.join(" ")).join("L")}" fill="none" ${s} stroke-width="2" stroke-dasharray="5 3" class="tkd"/>${pts.map((p,j)=>`<rect x="${p[0]-4}" y="${p[1]-8-hsT[j]}" width="8" height="${hsT[j]}" rx="2" fill="${j==3?L:P}" ${s}/><circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${j==3?K:P}" ${s}/>`).join("")}<text x="6" y="12" font-size="7" ${mono}>CO2 / STOP</text>`,
`${[44,30,16].map((r,j)=>`<circle cx="60" cy="48" r="${r}" fill="none" ${s} stroke-dasharray="3 3" opacity="${.35+j*.2}"/>`).join("")}<circle cx="60" cy="48" r="44" fill="none" stroke="${K}" stroke-width="1.4" class="tkr"/><circle cx="60" cy="48" r="6" fill="${K}"/>${[[88,30],[96,62],[78,76],[34,28]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.6" fill="${L}" ${s}/>`).join("")}${[[140,20],[152,72],[176,46]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.6" fill="${P}" ${s}/>`).join("")}<path d="M110 14V82" stroke="${K}" stroke-width="1" stroke-dasharray="2 3" fill="none"/><text x="116" y="12" font-size="6.5" ${mono}>RSSI</text>`,
`${hsD.map((h,k)=>{const hot=k==4||k==5;return`<rect x="${10+k*12.4}" y="${86-h}" width="8" height="${h}" rx="2" fill="${hot?L:P}" ${s} ${hot?'class="tkp"':""}/>`}).join("")}<path d="M64 18Q70 6 76 18" fill="none" ${s} stroke-linecap="round"/><path d="M73 14L76 18L71 20" fill="none" ${s}/>`];
return`<svg viewBox="0 0 194 96" style="width:100%;display:block;margin:10px 0 6px">${T[i]||""}</svg>`};

const $=s=>document.querySelector(s);
const rm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const fine=matchMedia("(hover:hover) and (pointer:fine)").matches&&!rm;

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.08});
document.querySelectorAll(".big").forEach(h=>{const parts=h.innerHTML.split(/<br\s*\/?>/).filter(x=>x.trim());if(!parts.length)return;h.innerHTML=parts.map(l=>`<span class="ln"><span>${l}</span></span>`).join("")});
document.querySelectorAll(".rv,.big").forEach(n=>io.observe(n));

const bar=$("#bar");let barTick=false;
addEventListener("scroll",()=>{if(barTick)return;barTick=true;requestAnimationFrame(()=>{barTick=false;const max=document.documentElement.scrollHeight-innerHeight||1;bar.style.transform=`scaleX(${Math.max(0,Math.min(1,scrollY/max))})`})},{passive:true});

const ck=()=>{const el=$("#ck");if(el)el.textContent=new Date().toLocaleTimeString("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit"})+" IST"};
ck();setInterval(ck,20000);

const B=document.body,ld=$("#ld");
document.querySelectorAll(".name span:not(.js)>i").forEach(i=>{i.innerHTML=[...i.textContent].map(c=>`<b>${c}</b>`).join("")});
let gone=false,seenLd=false;try{seenLd=sessionStorage.getItem("kjs-intro")==="1"}catch(e){}
function go(instant){if(gone)return;gone=true;B.classList.add("rdy");document.dispatchEvent(new Event("rdy"));if(instant){ld.remove();return}ld.classList.add("out");setTimeout(()=>ld.remove(),750)}
if(window.__intro&&window.__intro.active){ld.style.display="none";document.addEventListener("intro:reveal",()=>go(true),{once:true});setTimeout(()=>go(true),14000)}
else if(rm||seenLd){go(true)}
else{const c=$("#lc"),t0=performance.now();(function f(t){const p=Math.min((t-t0)/420,1);c.textContent=String(Math.round(p*p*(3-2*p)*100)).padStart(3,"0");p<1?requestAnimationFrame(f):setTimeout(()=>go(false),60)})(t0)}

if(!rm){
  const mt=$(".mt");
  if(mt){let mx=0,lv=0,dir=-1,ps=scrollY,mv=false,mwHalf=0,mhov=false,mSpd=1,mraf=0;const mqEl=mt.parentElement;mqEl?.addEventListener("pointerenter",()=>{mhov=true});mqEl?.addEventListener("pointerleave",()=>{mhov=false});const mwMeas=()=>{mwHalf=mt.scrollWidth/2};mwMeas();addEventListener("resize",mwMeas);const mTick=()=>{mraf=0;if(!mv||document.hidden){ps=scrollY;return}if(!mwHalf)mwMeas();const dy=scrollY-ps;ps=scrollY;lv+=(Math.abs(dy)-lv)*.1;if(dy)dir=dy>0?-1:1;mSpd+=((mhov?.06:1)-mSpd)*.12;mx+=dir*(.65+lv*.55)*mSpd;if(mx<-mwHalf)mx+=mwHalf;if(mx>0)mx-=mwHalf;mt.style.transform=`translate3d(${mx.toFixed(1)}px,0,0)`;mraf=requestAnimationFrame(mTick)};const mWake=()=>{if(!mraf&&mv&&!document.hidden){ps=scrollY;mraf=requestAnimationFrame(mTick)}};new IntersectionObserver(e=>{mv=e[0].isIntersecting;if(mv)mWake()}).observe(mt);document.addEventListener("visibilitychange",()=>{if(!document.hidden&&mv)mWake()})}
  if(fine){
    const cu=$("#cu");let x=0,y=0,cx=0,cy=0,s=1,sc=1,craf=0,init=0;
    const cTick=()=>{craf=0;if(document.hidden)return;if(!init){cx=x;cy=y;init=1}cx+=(x-cx)*.24;cy+=(y-cy)*.24;sc+=(s-sc)*.2;cu.style.transform=`translate3d(${cx-7}px,${cy-7}px,0) scale(${sc})`;if(Math.abs(x-cx)>.1||Math.abs(y-cy)>.1||Math.abs(s-sc)>.01)craf=requestAnimationFrame(cTick)};
    addEventListener("pointermove",e=>{x=e.clientX;y=e.clientY;s=e.target.closest("a,button")?2.4:1;cu.style.opacity=1;if(!craf)craf=requestAnimationFrame(cTick)},{passive:true});
  }
}

/* Stat counters */
const sts=$(".sts");
if(sts)new IntersectionObserver((es,o)=>es.forEach(e=>{if(!e.isIntersecting)return;o.unobserve(e.target);e.target.querySelectorAll("strong").forEach(s=>{const n=+s.dataset.n,d=+s.dataset.d||0,t0=performance.now();(function f(t){const p=Math.min((t-t0)/1200,1);s.textContent=(n*(1-Math.pow(1-p,3))).toFixed(d)+(p==1?s.dataset.s||"":"");p<1&&requestAnimationFrame(f)})(t0)})}),{threshold:.4}).observe(sts);

$("#th")?.addEventListener("click",()=>{if(window.__thHandled)return;const d=document.documentElement,k=d.dataset.th=="dark"?"":"dark";d.dataset.th=k;try{localStorage.th=k}catch(e){}});

/* Work ambient spotlight */
const wk=document.querySelector(".work");
if(wk&&fine){let wq=0,wx=0,wy=0;wk.addEventListener("pointermove",e=>{wx=e.clientX;wy=e.clientY;if(wq)return;wq=requestAnimationFrame(()=>{wq=0;const r=wk.getBoundingClientRect();if(!r.width)return;wk.style.setProperty("--wx",wx-r.left+"px");wk.style.setProperty("--wy",wy-r.top+"px")})},{passive:true})}

/* ---------- Ask my portfolio: hybrid BM25 + 3-gram + RRF retriever ---------- */
const K=[
["about","About","Kavin JS is a Computer Science undergraduate at Amrita Vishwa Vidyapeetham, Chennai (B.Tech CSE, class of 2028) who builds full-stack and AI-powered applications with FastAPI, React and RAG pipelines.","who bio introduction student engineer developer university college"],
["contact","Availability","Kavin is looking for a Software Development Engineer (SDE) or AI internship, open to remote, hybrid or Chennai roles. The best way to reach him is kavinjs.dev@gmail.com.","hire hiring job opportunity available intern internship placement contact email reach open"],
["skills","Languages","Languages: Python, SQL, Java, C++, C, Haskell and VHDL. His primary engineering languages are Python, Java and C++.","tech stack skills technologies programming language coding"],
["skills","Web and backend","Web and backend: FastAPI, React, REST APIs, JavaScript, HTML, CSS and Bootstrap.","tech stack skills frontend backend framework technologies web"],
["skills","AI and tooling","AI and tooling: RAG pipelines, LLM integration, computer vision, recommendation systems, OpenAI API, Git and Linux.","tech stack skills machine learning ai tools technologies"],
["work","RagForge","RagForge is a production-grade RAG pipeline with hybrid sparse and dense retrieval, cross-encoder reranking, adaptive query routing, hierarchical summarization and a statistical evaluation framework.","rag retrieval augmented generation project built featured"],
["work","AIKA","AIKA is a multi-tenant RAG knowledge platform: a modular monolith with strict tenant isolation, Argon2id authentication and instruction-aware embeddings, built on Next.js, FastAPI, PostgreSQL pgvector, Redis and Docker (v0.2).","rag project built platform currently building"],
["work","StyleMind AI","StyleMind AI is an AI personal stylist: a PostgreSQL virtual wardrobe, pretrained computer vision models and an LLM chat interface for outfit recommendations, built with FastAPI and React.","project built fashion clothes outfit"],
["work","Voice Wake-Word System","Voice Wake-Word System: offline, real-time wake-word detection using Vosk and SoundDevice, with a live confidence dashboard and virtual LED.","project built audio speech"],
["work","Recommendation System","Real-Time Recommendation System: deep learning recommender with heuristic diversity ranking and an inference pipeline in Python.","project built machine learning recommender"],
["work","TransportSense","TransportSense: transport emission analytics written in pure Haskell with a functional architecture and type-safe Either data pipelines.","project built functional programming"],
["work","BLE Classroom Presence","BLE Classroom Presence: capstone using three ESP32 nodes, BLE RSSI median smoothing, Wi-Fi reporting and rule-based checks.","project built embedded iot hardware"],
["lead","AMCFOSS","Kavin is PR Lead at AMCFOSS, Amrita's free and open source software club, since June 2026: sponsor outreach, industry partnerships, internship pipelines, onboarding and event coordination.","leadership club experience role open source"],
["lead","Education","B.Tech in Computer Science and Engineering at Amrita Vishwa Vidyapeetham with a CGPA of 8.02 in the 6th semester, covering DSA, operating systems, DBMS, computer architecture, OOP, algorithms and networks.","grades marks gpa cgpa school degree university college study"],
["skills","Certifications","Certifications: HackerRank SQL (Advanced), IBM Generative AI in Action and the Amrita DBMS certificate.","certificates courses learning"],
["skills","Problem solving","Kavin practises data structures and algorithms daily in Python and C across 22 public GitHub repositories and interactive complexity labs.","leetcode dsa competitive coding practice github"],
["contact","Location and links","Kavin is based in Chennai, India. GitHub: Kavin-JS. LinkedIn: kavinjs. LeetCode: KavinJS.","where live lives living based located location city india social links github linkedin"]];

const SW=new Set("a an the is are was be of to in for and or on with what whats who how does do did he his him has have tell me about can you your it this that any kavin s".split(" "));
const stem=w=>w.length>3?w.replace(/(ing|ed|es|s)$/,""):w,raw=s=>(s.toLowerCase().match(/[a-z0-9+#]+/g)||[]).filter(w=>w.length>1&&!SW.has(w)),tok=s=>raw(s).map(stem);
const tri=s=>{s=" "+s.toLowerCase().replace(/[^a-z0-9 ]/g," ")+" ";const m={};for(let i=0;i<s.length-2;i++){const g=s.slice(i,i+3);m[g]=(m[g]||0)+1}return m};
const cos=(a,b)=>{let d=0,x=0,y=0;for(const k in a){x+=a[k]*a[k];if(b[k])d+=a[k]*b[k]}for(const k in b)y+=b[k]*b[k];return d/(Math.sqrt(x*y)||1)};
const DOC=K.map(d=>{const full=d[1]+" "+d[2]+" "+d[3],t=tok(full);return{d,t,set:new Set(t),tf:t.reduce((m,w)=>(m[w]=(m[w]||0)+1,m),{}),tri:tri(full)}});
const N=DOC.length,avg=DOC.reduce((s,x)=>s+x.t.length,0)/N,df={};DOC.forEach(x=>x.set.forEach(w=>df[w]=(df[w]||0)+1));
const rank=a=>{const o=a.map((v,i)=>i).sort((x,y)=>a[y]-a[x]),r=[];o.forEach((i,p)=>r[i]=p+1);return r};
function retrieve(s){
  const q=tok(s);
  const bm=DOC.map(x=>q.reduce((a,w)=>{const f=x.tf[w]||0;return f?a+Math.log(1+(N-df[w]+.5)/(df[w]+.5))*f*2.5/(f+1.5*(.25+.75*x.t.length/avg)):a},0));
  const qt=tri(raw(s).join(" ")),de=DOC.map(x=>cos(qt,x.tri)),rb=rank(bm),rd=rank(de);
  const rr=DOC.map((x,i)=>(bm[i]>0?1/(60+rb[i]):0)+(de[i]>.05?1/(60+rd[i]):0)),mx=Math.max(...rr)||1;
  const top=rr.map((v,i)=>i).sort((a,b)=>rr[b]-rr[a]).slice(0,5).map(i=>{const cov=q.length?q.filter(w=>DOC[i].set.has(w)).length/q.length:0;return{i,score:rr[i]/mx*.45+cov*.55,cov}}).sort((a,b)=>b.score-a.score);
  return{q,top,miss:!q.length||top[0].cov===0};
}
const sl=ms=>new Promise(r=>setTimeout(r,rm?0:ms)),QS=$("#q");let run=0;
async function ask(s,instant=false){
  s=s.trim();if(!s)return;const id=++run,A=$("#ans"),S=$("#src"),M=$("#ask-meta");if(!A||!S)return;
  document.querySelectorAll("#chs button").forEach(b=>b.classList.toggle("act",b.textContent.trim().toLowerCase()===s.toLowerCase()));
  if(!instant){A.textContent="";A.classList.remove("t");S.innerHTML="";await sl(110);if(id!==run)return}
  const t0=performance.now(),R=retrieve(s),ms=Math.max(.1,performance.now()-t0);
  const picks=R.miss?[]:R.top.slice(0,5);
  const keep=R.miss?[]:R.top.filter((p,n)=>n<3&&p.score>=R.top[0].score*.88&&(n==0||DOC[p.i].d[0]==DOC[R.top[0].i].d[0]));
  const used=new Set(keep.map(p=>p.i));
  if(M)M.textContent=R.miss?"0 chunks matched":`${keep.length} chunk${keep.length>1?"s":""} fused · ${Math.round(R.top[0].score*100)}% · ${ms.toFixed(1)} ms`;
  if(window.__askViz)window.__askViz(picks.map(p=>p.i),used,R.miss?"No match":DOC[R.top[0].i].d[1]);
  S.innerHTML=picks.map((p,n)=>{
    const d=DOC[p.i].d,pc=Math.round(p.score*100),u=used.has(p.i);
    return`<a href="#${d[0]}"${u?' class="use"':''}><div class="hd"><span class="rn">${String(n+1).padStart(2,"0")}</span><h4>${d[1]} ↗</h4><span class="pc">${pc}%${u?" · used":""}</span></div><div class="bar"><i data-w="${pc}"></i></div><p>${snip(d[2],116)}</p></a>`;
  }).join("");
  const txt=R.miss?"That isn't in my portfolio yet. Try asking about RagForge, AIKA, tech stack, internships or education, or email kavinjs.dev@gmail.com.":keep.map(p=>DOC[p.i].d[2]).join(" ");
  [...S.children].forEach((a,i)=>setTimeout(()=>{a.classList.add("in");a.querySelector("i").style.width=a.querySelector("i").dataset.w+"%"},instant||rm?0:70+i*70));
  if(instant||rm){A.textContent=txt;return}
  A.classList.add("t");
  for(let i=1;i<=txt.length;i+=2){if(id!==run)return;A.textContent=txt.slice(0,i);await sl(10)}
  A.textContent=txt;A.classList.remove("t");
}
$("#qf")?.addEventListener("submit",e=>{e.preventDefault();ask(QS.value||QS.placeholder)});
$("#chs")?.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;QS.value=b.textContent;ask(b.textContent)});
window.__askPortfolio=ask;
window.__retrievePortfolio=(q)=>{
  const R=retrieve(q);
  if(R.miss)return{miss:true,top:[],answer:""};
  const keep=R.top.filter((p,n)=>n<3&&p.score>=R.top[0].score*.88&&(n==0||DOC[p.i].d[0]==DOC[R.top[0].i].d[0]));
  return{miss:false,top:R.top.slice(0,5).map(p=>({title:DOC[p.i].d[1],score:p.score})),answer:keep.map(p=>DOC[p.i].d[2]).join(" ")};
};
if($("#qf"))ask("What has he built with RAG?",true);

/* Certifications markup formatting (fx3d.js handles the smooth 3D tilt) */
document.querySelectorAll(".ce li").forEach(l=>{const b=l.querySelector("b");if(!b)return;const r=l.textContent.slice(b.textContent.length).replace(/^\s*·\s*/,"");l.innerHTML=`<b>${b.textContent}</b><span>${r}</span>`});

/* 30-second version modal */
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
  const f=()=>{q=0;if(!vis)return;const r=el.getBoundingClientRect();const p=(innerHeight*.5-(r.top+r.height*.5))/innerHeight;el.style.setProperty("--p",Math.max(-1.4,Math.min(1.4,p)).toFixed(3))};
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!q)q=requestAnimationFrame(f)},{rootMargin:"120px 0px"}).observe(el);
  addEventListener("scroll",()=>{if(vis&&!q)q=requestAnimationFrame(f)},{passive:true});addEventListener("resize",f);
})();

/* Copy email */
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
if(!rm){
  const CH="01<>/#_+$*";
  document.querySelectorAll(".poster .prow").forEach(row=>{
    const txtNode=[...row.childNodes].find(n=>n.nodeType===3);
    if(!txtNode)return;
    const orig=txtNode.textContent;
    row.addEventListener("pointerenter",()=>{
      clearInterval(row._si);let step=0;
      row._si=setInterval(()=>{
        step++;
        txtNode.textContent=[...orig].map((c,i)=>c===" "||i<step?c:CH[Math.random()*CH.length|0]).join("");
        if(step>=orig.length){clearInterval(row._si);txtNode.textContent=orig}
      },32);
    });
  });
}

/* ---- Restored Original Signature Interactions (zero idle CPU) ---- */
if(!rm){
  /* 1. Interactive hollow-outline letter hover on Kavin (.name b) */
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

  /* 2. Hero dot-matrix cursor spotlight (--sx / --sy) */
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

  /* 3. Hero name scroll parallax + depth fade */
  const nmEl=$(".name");
  if(nmEl){
    let nsq=0;
    addEventListener("scroll",()=>{
      if(nsq)return;
      nsq=requestAnimationFrame(()=>{
        nsq=0;const y=Math.min(scrollY,innerHeight);
        nmEl.style.translate=`0 ${(y*.24).toFixed(1)}px`;
        nmEl.style.opacity=Math.max(0,1-y/(innerHeight*.95)).toFixed(3);
      });
    },{passive:true});
  }

  /* 4. Nav link cipher-scramble decode on hover */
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



/* ---- Scroll-Scrubbed Kinetic Word Illumination on #about .stmt ---- */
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
    const prog=Math.max(0,Math.min(1,(vh*.86-r.top)/(r.height+vh*.34)));
    const lit=Math.round(prog*kws.length);
    for(let i=0;i<kws.length;i++)kws[i].classList.toggle("on",i<lit);
  };
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!q)q=requestAnimationFrame(upd)},{rootMargin:"100px 0px"}).observe(sp);
  addEventListener("scroll",()=>{if(vis&&!q)q=requestAnimationFrame(upd)},{passive:true});
  addEventListener("resize",upd);
})();

/* ---- Live Chennai Availability Window & 1-Click vCard (.vcf) Contact Download ---- */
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

