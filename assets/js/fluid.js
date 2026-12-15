/* GPU Navier–Stokes fluid (WebGL2) engine, reusable. Fluid({host,cv,draw,key,bg,liquid,start}) -> bool
   Pipeline per frame: curl → vorticity confinement → divergence → pressure (Jacobi x20) → gradient subtract → advect velocity → advect dye → refract text. */
(()=>{
const RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
const T=document.createElement("canvas").getContext("webgl2");
const COARSE=matchMedia("(hover:none) and (pointer:coarse)").matches||innerWidth<768||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2)||(navigator.deviceMemory&&navigator.deviceMemory<=4);
const OK=!RM&&!COARSE&&T&&(T.getExtension("EXT_color_buffer_float")||T.getExtension("EXT_color_buffer_half_float"));
function Fluid(o){if(!OK||!o.host||!o.cv)return false;let cv=o.cv;try{return init(cv,o)}catch(e){console.warn("fluid fallback",e);const n=o.cv.cloneNode();o.cv.replaceWith(n);return false}}
function init(cv,o){
const hero=o.host;let gl;
gl=cv.getContext("webgl2",{alpha:false,antialias:false,depth:false,stencil:false});
gl.getExtension("EXT_color_buffer_float");gl.getExtension("EXT_color_buffer_half_float");
const VS=`#version 300 es
precision highp float;out vec2 vUv,vL,vR,vT,vB;uniform vec2 texelSize;
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUv=p;vL=p-vec2(texelSize.x,0.);vR=p+vec2(texelSize.x,0.);vT=p+vec2(0.,texelSize.y);vB=p-vec2(0.,texelSize.y);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const H=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 vUv,vL,vR,vT,vB;out vec4 o;
`;
const P={};
const sh=(p,t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x) || "shader compile failed");gl.attachShader(p,x)};
const prog=(n,fs)=>{const p=gl.createProgram();sh(p,gl.VERTEX_SHADER,VS);sh(p,gl.FRAGMENT_SHADER,H+fs);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p) || "program link failed");const u={};for(let i=0,c=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<c;i++){const nm=gl.getActiveUniform(p,i).name;u[nm]=gl.getUniformLocation(p,nm)}P[n]={p,u}};
const use=n=>{gl.useProgram(P[n].p);return P[n].u};
prog("adv",`uniform sampler2D uV,uS;uniform vec2 texelSize;uniform float dt,diss;void main(){vec2 c=vUv-dt*texture(uV,vUv).xy*texelSize;o=texture(uS,c)/(1.+diss*dt);}`);
prog("div",`uniform sampler2D uV;void main(){float L=texture(uV,vL).x,R=texture(uV,vR).x,T=texture(uV,vT).y,B=texture(uV,vB).y;vec2 C=texture(uV,vUv).xy;if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;o=vec4(.5*(R-L+T-B),0.,0.,1.);}`);
prog("curl",`uniform sampler2D uV;void main(){float L=texture(uV,vL).y,R=texture(uV,vR).y,T=texture(uV,vT).x,B=texture(uV,vB).x;o=vec4(.5*(R-L-T+B),0.,0.,1.);}`);
prog("vort",`uniform sampler2D uV,uC;uniform float curl,dt;void main(){float L=texture(uC,vL).x,R=texture(uC,vR).x,T=texture(uC,vT).x,B=texture(uC,vB).x,C=texture(uC,vUv).x;vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+.0001;f*=curl*C;f.y*=-1.;vec2 v=texture(uV,vUv).xy+f*dt;o=vec4(clamp(v,-1000.,1000.),0.,1.);}`);
prog("pres",`uniform sampler2D uP,uD;void main(){float L=texture(uP,vL).x,R=texture(uP,vR).x,T=texture(uP,vT).x,B=texture(uP,vB).x;o=vec4((L+R+B+T-texture(uD,vUv).x)*.25,0.,0.,1.);}`);
prog("grad",`uniform sampler2D uP,uV;void main(){float L=texture(uP,vL).x,R=texture(uP,vR).x,T=texture(uP,vT).x,B=texture(uP,vB).x;vec2 v=texture(uV,vUv).xy-vec2(R-L,T-B);o=vec4(v,0.,1.);}`);
prog("clear",`uniform sampler2D uT;uniform float val;void main(){o=texture(uT,vUv)*val;}`);
prog("splat",`uniform sampler2D uT;uniform float asp,rad;uniform vec2 pt;uniform vec3 col;void main(){vec2 p=vUv-pt;p.x*=asp;o=vec4(texture(uT,vUv).xyz+exp(-dot(p,p)/rad)*col,1.);}`);
prog("show",`uniform sampler2D uTx,uVel,uDye;uniform vec2 uTexel;uniform vec3 uBg,uLime;uniform vec3 uGc;uniform vec2 uCs,uOff;uniform float uSc;
void main(){vec2 uv=vUv;vec2 v=texture(uVel,uv).xy;float d=texture(uDye,uv).x;
float dx=texture(uDye,uv+vec2(uTexel.x,0.)).x-texture(uDye,uv-vec2(uTexel.x,0.)).x;float dy=texture(uDye,uv+vec2(0.,uTexel.y)).x-texture(uDye,uv-vec2(0.,uTexel.y)).x;
vec2 g=vec2(dx,dy)*.5;vec2 off=-v*.00016-g*.12;float l=length(off);off*=min(1.,.009/(l+1e-5));
vec4 s=texture(uTx,uv+off);
vec3 col=s.rgb+uBg*(1.-s.a);
float m=smoothstep(.05,.7,d);vec3 n=normalize(vec3(-g*22.,1.));vec3 L=normalize(vec3(-.45,.55,.7));
float dif=dot(n,L)*.5+.5,spec=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),40.);
vec3 liq=uLime*(.55+.6*dif)+spec*.9;col=mix(col,liq,m*.34)+spec*m*.35;vec2 pc=vec2(gl_FragCoord.x/uSc,uCs.y-gl_FragCoord.y/uSc)+uOff;float ga=(step(mod(pc.x,24.),1.)+step(mod(pc.y,24.),1.))*.05+(step(mod(pc.x,120.),1.)+step(mod(pc.y,120.),1.))*.07;col=mix(col,uGc,clamp(ga,0.,.2));o=vec4(col,1.);}`);
const fbo=(w,h,f=gl.LINEAR)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);const b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error("fluid framebuffer incomplete");gl.viewport(0,0,w,h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return{t,b,w,h,tx:[1/w,1/h]}};
const dbl=(w,h)=>{const o={r:fbo(w,h),w:fbo(w,h),sw(){const x=o.r;o.r=o.w;o.w=x}};return o};
const killF=f=>{if(!f)return;if(f.r){killF(f.r);killF(f.w);return}gl.deleteTexture(f.t);gl.deleteFramebuffer(f.b)};
let offX=0,offY=0,csW=0,csH=0,scF=1;
function updRect(){const r=cv.getBoundingClientRect();offX=r.left+scrollX;offY=r.top+scrollY;csW=cv.clientWidth||r.width;csH=cv.clientHeight||r.height;scF=csW?cv.width/csW:1}
const tex=(f,i,loc)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,f.t);gl.uniform1i(loc,i)};
const blit=f=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f?f.b:null);gl.viewport(0,0,f?f.w:cv.width,f?f.h:cv.height);gl.drawArrays(gl.TRIANGLES,0,3)};
let V,Pr,Dv,Cu,D,W,Hh,TT={t:gl.createTexture()},bg=[.91,.91,.89],key=o.key(),cachedLv=typeof o.liquid==="function"?o.liquid():o.liquid;
const tc=document.createElement("canvas"),tx=tc.getContext("2d");
function drawText(){key=o.key();bg=o.bg();const dpr=cv.width/W;tc.width=cv.width;tc.height=cv.height;tx.setTransform(dpr,0,0,dpr,0,0);tx.clearRect(0,0,W,Hh);o.draw(tx,W,Hh);
 gl.bindTexture(gl.TEXTURE_2D,TT.t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tc);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR));[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE))}
function setup(){const dpr=Math.min(devicePixelRatio||1,1.0);W=hero.clientWidth;Hh=hero.clientHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr);
 const a=Math.max(W/Hh,Hh/W),rs=r=>W>Hh?[Math.round(r*a),Math.round(r)]:[Math.round(r),Math.round(r*a)],[sw,sh]=rs(96),[dw,dh]=rs(384);
 if(V){killF(V);killF(Pr);killF(Dv);killF(Cu);killF(D)}V=dbl(sw,sh);Pr=dbl(sw,sh);Dv=fbo(sw,sh,gl.NEAREST);Cu=fbo(sw,sh,gl.NEAREST);D=dbl(dw,dh);drawText();updRect()}
function splat(x,y,dx,dy,amt){const u=use("splat"),a=W/Hh;gl.uniform1f(u.asp,a);gl.uniform2f(u.pt,x,y);gl.uniform1f(u.rad,.0016*(a>1?a:1));
 tex(V.r,0,u.uT);gl.uniform3f(u.col,dx,dy,0);blit(V.w);V.sw();tex(D.r,0,u.uT);gl.uniform3f(u.col,amt,amt,amt);blit(D.w);D.sw()}
function move(x,y,ox,oy,amt){let dx=x-ox,dy=y-oy;const a=W/Hh;if(a<1)dx*=a;else dy/=a;splat(x,y,dx*6000,dy*6000,amt??Math.min(.32,.06+Math.hypot(dx,dy)*7))}
function step(dt){let u=use("curl");gl.uniform2fv(u.texelSize,V.r.tx);tex(V.r,0,u.uV);blit(Cu);
 u=use("vort");gl.uniform2fv(u.texelSize,V.r.tx);tex(V.r,0,u.uV);tex(Cu,1,u.uC);gl.uniform1f(u.curl,20);gl.uniform1f(u.dt,dt);blit(V.w);V.sw();
 u=use("div");gl.uniform2fv(u.texelSize,V.r.tx);tex(V.r,0,u.uV);blit(Dv);
 u=use("clear");tex(Pr.r,0,u.uT);gl.uniform1f(u.val,.8);blit(Pr.w);Pr.sw();
 u=use("pres");gl.uniform2fv(u.texelSize,V.r.tx);tex(Dv,0,u.uD);for(let i=0;i<10;i++){tex(Pr.r,1,u.uP);blit(Pr.w);Pr.sw()}
 u=use("grad");gl.uniform2fv(u.texelSize,V.r.tx);tex(Pr.r,0,u.uP);tex(V.r,1,u.uV);blit(V.w);V.sw();
 u=use("adv");gl.uniform2fv(u.texelSize,V.r.tx);gl.uniform1f(u.dt,dt);tex(V.r,0,u.uV);tex(V.r,1,u.uS);gl.uniform1f(u.diss,1.0);blit(V.w);V.sw();
 tex(V.r,0,u.uV);tex(D.r,1,u.uS);gl.uniform1f(u.diss,3.0);blit(D.w);D.sw()}
function show(){const u=use("show");tex(TT,0,u.uTx);tex(V.r,1,u.uVel);tex(D.r,2,u.uDye);gl.uniform2fv(u.uTexel,D.r.tx);gl.uniform3f(u.uBg,bg[0],bg[1],bg[2]);gl.uniform3f(u.uLime,cachedLv[0],cachedLv[1],cachedLv[2]);{const lum=bg[0]*.3+bg[1]*.59+bg[2]*.11;gl.uniform2f(u.uCs,csW,csH);gl.uniform2f(u.uOff,offX,offY);gl.uniform1f(u.uSc,scF);if(lum>.5)gl.uniform3f(u.uGc,.04,.04,.04);else gl.uniform3f(u.uGc,.91,.91,.89)}blit(null)}
setup();
let px=null,py=null,vis=false,last=performance.now(),fr=0,t0=-1,ip=null,ni=performance.now()+5200,idle=null,fraf=0,slowF=0,halted=false;
const wake=()=>{if(!fraf&&vis&&!document.hidden&&!halted){last=performance.now();fraf=requestAnimationFrame(loop)}};
if(o.start=="rdy")document.addEventListener("rdy",()=>{t0=performance.now();wake()},{once:true});
new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis){updRect();if(o.start=="vis"&&t0<0)t0=performance.now()+300;wake()}},{threshold:.02}).observe(hero);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&vis)wake()});
addEventListener("pointermove",e=>{if(!vis||halted||e.pointerType==="touch")return;if(!csW){updRect()}const x=(e.clientX+scrollX-offX)/csW,y=1-(e.clientY+scrollY-offY)/csH;if(x<0||x>1||y<0||y>1){px=null;return}if(px!==null)move(x,y,px,py);px=x;py=y;ni=performance.now()+6000;wake()},{passive:true});
addEventListener("pointerdown",e=>{if(!vis||halted)return;if(!csW){updRect()}const x=(e.clientX+scrollX-offX)/csW,y=1-(e.clientY+scrollY-offY)/csH;if(x<0||x>1||y<0||y>1)return;for(let i=0;i<6;i++){const a=i/6*6.283;splat(x,y,Math.cos(a)*700,Math.sin(a)*700,.28)}wake()});
let sq=0;addEventListener("scroll",()=>{if(!vis||sq)return;sq=requestAnimationFrame(()=>{sq=0;updRect()})},{passive:true});
addEventListener("kjs:accent",()=>{cachedLv=typeof o.liquid==="function"?o.liquid():o.liquid;if(W&&Hh)show()});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(W&&Hh){drawText();show()}});
cv.addEventListener("webglcontextlost",e=>{e.preventDefault();vis=false;cancelAnimationFrame(fraf);fraf=0});
cv.addEventListener("webglcontextrestored",()=>{vis=true;setup();wake()});
let rt;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{setup();show()},200)});
function loop(now){fraf=0;if(!vis||document.hidden||halted||window.__perfLite)return;
 const rawDt=now-last;last=now;
 if(rawDt>36&&rawDt<250){if(++slowF>=10){halted=true;show();return}}else if(slowF>0)slowF--;
 const dt=Math.min(rawDt/1000,.0167);
 if(fr++%24==0&&o.key()!==key)drawText();
 if(t0>0){const p=(now-t0)/2400;if(p<1){const x=.07+.86*p,y=.5+.17*Math.sin(p*11)*(1-p*.35);if(ip)move(x,y,ip[0],ip[1],.14);ip=[x,y]}else ip=null}
 if(t0>0&&now>ni&&!idle){idle={s:now,x:.15+Math.random()*.7,y:.3+Math.random()*.35,a:Math.random()*6.28,p:null}}
 if(idle){const p=(now-idle.s)/900;if(p<1){const x=idle.x+Math.cos(idle.a)*.22*p,y=idle.y+Math.sin(idle.a)*.16*p;if(idle.p)move(x,y,idle.p[0],idle.p[1],.14);idle.p=[x,y]}else{idle=null;ni=now+4500}}
 step(dt);show();fraf=requestAnimationFrame(loop)}
show();
if(o.ok)o.ok();return true}

window.Fluid=Fluid;
/* ---- contact instance: Interactive Pond Ripple Engine (2D Damped Wave Equation) ---- */
(() => {
  const host = document.querySelector("#contact .cfx");
  const cv = host && host.querySelector("canvas");
  if (!host || !cv || RM) return;

  const getPondBg = () => (getComputedStyle(document.documentElement).getPropertyValue("--ct-bg").trim() || "#d6dce6");
  const getPondInk = () => (getComputedStyle(document.documentElement).getPropertyValue("--ct-ink").trim() || "#0b0b0b");
  const mobile = innerWidth < 768;
  const GW = mobile ? 116 : 168, GH = mobile ? 52 : 74;
  let cur = new Float32Array(GW * GH);
  let prev = new Float32Array(GW * GH);
  const wTexData = new Uint8Array(GW * GH * 4);
  const rings = [];

  /* Paint crisp high-res "Let's talk." pond-bed artwork onto an offscreen canvas */
  const tc = document.createElement("canvas");
  const tctx = tc.getContext("2d");
  let cW = 1, cH = 1, dpr = 1, accHex = getPondBg(), inkHex = getPondInk();

  function paintBed() {
    accHex = getPondBg();
    inkHex = getPondInk();
    const lowMem = navigator.deviceMemory && navigator.deviceMemory <= 4;
    dpr = Math.min(devicePixelRatio || 1, (mobile || lowMem) ? 1.0 : 1.35);
    cW = Math.max(280, host.clientWidth || 800);
    cH = Math.max(120, host.clientHeight || 350);
    cv.width = Math.round(cW * dpr);
    cv.height = Math.round(cH * dpr);
    tc.width = cv.width;
    tc.height = cv.height;

    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tctx.fillStyle = accHex;
    tctx.fillRect(0, 0, cW, cH);

    /* Subtle architectural grid lines on the pond floor */
    tctx.strokeStyle = "rgba(8,8,11,.06)";
    tctx.lineWidth = 1;
    tctx.beginPath();
    for (let x = 0; x <= cW; x += 28) { tctx.moveTo(x + .5, 0); tctx.lineTo(x + .5, cH); }
    for (let y = 0; y <= cH; y += 28) { tctx.moveTo(0, y + .5); tctx.lineTo(cW, y + .5); }
    tctx.stroke();

    /* Razor-sharp "Let's talk." typography */
    const fs = cW * 0.265;
    tctx.font = `800 ${fs}px Inter, system-ui, sans-serif`;
    if ("letterSpacing" in tctx) tctx.letterSpacing = `${(-0.07 * fs).toFixed(1)}px`;
    tctx.textBaseline = "middle";
    tctx.fillStyle = inkHex;
    tctx.fillText("Let's", -fs * 0.03, cH * 0.27);
    tctx.fillText("talk.", -fs * 0.03, cH * 0.74);
  }

  /* Try lightweight WebGL1/2 standard UNSIGNED_BYTE normal-refraction shader (works on phones & desktops!) */
  let gl = null, glOk = false, texBed = null, texWave = null;
  function initGL() {
    gl = cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false }) ||
         cv.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false });
    if (!gl) return false;
    const vsSrc = `attribute vec2 aP;varying vec2 vUv;void main(){vUv=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}`;
    const fsSrc = `precision mediump float;
      uniform sampler2D uBed,uWave;
      varying vec2 vUv;
      void main(){
        vec2 uv=vec2(vUv.x,1.-vUv.y);
        vec3 w=texture2D(uWave,uv).rgb;
        vec2 grad=(w.rg*2.-1.);
        float h=w.b*2.-1.;
        vec2 refUv=clamp(uv+grad*.032,vec2(.001),vec2(.999));
        vec3 col=texture2D(uBed,refUv).rgb;
        vec3 N=normalize(vec3(-grad*4.2,1.));
        vec3 L=normalize(vec3(-.38,-.52,.78));
        float dif=dot(N,L);
        float spec=pow(max(dot(reflect(-L,N),vec3(0.,0.,1.)),0.),38.);
        float rim=smoothstep(.04,.35,length(grad));
        col*=1.+(dif-.78)*.36;
        col=mix(col,col*.86,clamp(-h*.45,0.,.28));
        col+=vec3(1.)*spec*(.78*rim+.12);
        gl_FragColor=vec4(col,1.);
      }`;
    const comp = (t, s) => {
      const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error("pond shader");
      return sh;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, comp(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(pr, comp(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("pond link");
    gl.useProgram(pr);

    const vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "aP");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const mkTex = () => {
      const tx = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return tx;
    };
    texBed = mkTex();
    texWave = mkTex();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texBed);
    gl.uniform1i(gl.getUniformLocation(pr, "uBed"), 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texWave);
    gl.uniform1i(gl.getUniformLocation(pr, "uWave"), 1);

    /* Init neutral wave texture (128, 128, 128, 255) */
    for (let i = 0; i < GW * GH * 4; i += 4) { wTexData[i] = 128; wTexData[i+1] = 128; wTexData[i+2] = 128; wTexData[i+3] = 255; }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, GW, GH, 0, gl.RGBA, gl.UNSIGNED_BYTE, wTexData);
    return true;
  }

  let ctx2d = null;
  try { glOk = initGL(); } catch (e) { glOk = false; }
  if (!glOk) {
    const cleanCv = cv.cloneNode();
    cv.replaceWith(cleanCv);
    ctx2d = cleanCv.getContext("2d");
  }
  const activeCv = host.querySelector("canvas");

  function uploadBed() {
    paintBed();
    if (glOk && gl) {
      gl.viewport(0, 0, activeCv.width, activeCv.height);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texBed);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc);
    }
  }

  /* Drop a stone/ripple at normalized coordinates (nx, ny in 0..1) */
  function drop(nx, ny, radius, strength) {
    const gx = Math.round(nx * (GW - 1));
    const gy = Math.round(ny * (GH - 1));
    const r = Math.max(2, Math.round(radius || (mobile ? 3.2 : 4.2)));
    const amp = strength || 1.35;
    for (let dy = -r; dy <= r; dy++) {
      const y = gy + dy;
      if (y <= 1 || y >= GH - 2) continue;
      for (let dx = -r; dx <= r; dx++) {
        const x = gx + dx;
        if (x <= 1 || x >= GW - 2) continue;
        const d = Math.hypot(dx, dy);
        if (d < r) {
          const w = Math.cos((d / r) * Math.PI * 0.5);
          prev[y * GW + x] += w * w * amp;
        }
      }
    }
    if (!glOk) {
      rings.push({ x: nx * cW, y: ny * cH, r: 4, maxR: Math.max(cW, cH) * 0.34, a: 0.55 });
      if (rings.length > 10) rings.shift();
    }
    energy = Math.max(energy, 1.0);
    wake();
  }

  function stepWave() {
    let maxE = 0;
    const damp = 0.976;
    for (let y = 1; y < GH - 1; y++) {
      const row = y * GW;
      for (let x = 1; x < GW - 1; x++) {
        const i = row + x;
        const val = ((cur[i - 1] + cur[i + 1] + cur[i - GW] + cur[i + GW]) * 0.5 - prev[i]) * damp;
        const clamped = val > 2.2 ? 2.2 : (val < -2.2 ? -2.2 : val);
        prev[i] = clamped;
        const av = clamped < 0 ? -clamped : clamped;
        if (av > maxE) maxE = av;
      }
    }
    const tmp = cur; cur = prev; prev = tmp;
    energy = maxE;

    if (glOk) {
      for (let y = 1; y < GH - 1; y++) {
        const row = y * GW;
        for (let x = 1; x < GW - 1; x++) {
          const i = row + x;
          const dx = cur[i + 1] - cur[i - 1];
          const dy = cur[i + GW] - cur[i - GW];
          const h = cur[i];
          const p4 = i * 4;
          wTexData[p4]     = Math.max(0, Math.min(255, Math.round(128 + dx * 124)));
          wTexData[p4 + 1] = Math.max(0, Math.min(255, Math.round(128 + dy * 124)));
          wTexData[p4 + 2] = Math.max(0, Math.min(255, Math.round(128 + h * 96)));
          wTexData[p4 + 3] = 255;
        }
      }
    }
  }

  function renderFrame() {
    if (glOk && gl) {
      gl.viewport(0, 0, activeCv.width, activeCv.height);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texWave);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GH, gl.RGBA, gl.UNSIGNED_BYTE, wTexData);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else if (ctx2d) {
      ctx2d.setTransform(1, 0, 0, 1, 0, 0);
      ctx2d.drawImage(tc, 0, 0);
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = rings.length - 1; i >= 0; i--) {
        const rg = rings[i];
        rg.r += 3.2; rg.a *= 0.965;
        if (rg.a < 0.015 || rg.r > rg.maxR) { rings.splice(i, 1); continue; }
        ctx2d.strokeStyle = `rgba(255,255,255,${(rg.a * 0.85).toFixed(3)})`;
        ctx2d.lineWidth = 2.2;
        ctx2d.beginPath(); ctx2d.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx2d.stroke();
        ctx2d.strokeStyle = `rgba(8,8,11,${(rg.a * 0.28).toFixed(3)})`;
        ctx2d.lineWidth = 1.4;
        ctx2d.beginPath(); ctx2d.arc(rg.x, rg.y, Math.max(1, rg.r - 4), 0, Math.PI * 2); ctx2d.stroke();
      }
    }
  }

  let vis = false, raf = 0, energy = 0, nextRain = performance.now() + 900, lastMove = 0;
  function loop(now) {
    raf = 0;
    if (!vis || document.hidden) return;
    if (now >= nextRain && !window.__perfLite) {
      drop(0.14 + Math.random() * 0.72, 0.22 + Math.random() * 0.56, mobile ? 2.8 : 3.6, 0.85);
      nextRain = now + 2600 + Math.random() * 1800;
    }
    stepWave();
    renderFrame();
    if (energy > 0.0025 || (!glOk && rings.length > 0) || now >= nextRain - 40) {
      raf = requestAnimationFrame(loop);
    }
  }

  function wake() {
    if (!raf && vis && !document.hidden) raf = requestAnimationFrame(loop);
  }

  /* Gentle raindrop timer while visible even after wave sleeps */
  setInterval(() => {
    if (vis && !document.hidden && !window.__perfLite && !raf && performance.now() >= nextRain) {
      drop(0.14 + Math.random() * 0.72, 0.22 + Math.random() * 0.56, mobile ? 2.8 : 3.6, 0.85);
      nextRain = performance.now() + 2800 + Math.random() * 1800;
    }
  }, 900);

  host.addEventListener("pointermove", e => {
    if (!vis || e.pointerType === "touch") return;
    const now = performance.now();
    if (now - lastMove < 28) return;
    lastMove = now;
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    if (nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1) {
      drop(nx, ny, 2.8, 0.65);
      nextRain = now + 3800;
    }
  }, { passive: true });

  host.addEventListener("pointerdown", e => {
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    if (nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1) {
      drop(nx, ny, mobile ? 4.2 : 5.5, 1.75);
      nextRain = performance.now() + 4200;
      if (window.__sfx) window.__sfx("click");
    }
  }, { passive: true });

  uploadBed();
  renderFrame();
  host.classList.add("fx", "pond");

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { uploadBed(); renderFrame(); });
  addEventListener("kjs:accent", () => { uploadBed(); renderFrame(); });
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { uploadBed(); renderFrame(); }, 180); });
  new IntersectionObserver(es => {
    vis = es[0].isIntersecting;
    if (vis) {
      drop(0.28, 0.42, mobile ? 3.6 : 4.6, 1.25);
      setTimeout(() => { if (vis) drop(0.68, 0.58, mobile ? 3.2 : 4.2, 1.05); }, 260);
      wake();
    }
  }, { threshold: 0.05 }).observe(host);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && vis) wake(); });
})();
})();
