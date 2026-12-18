/* =====================================================================
   UNSUNG VALE — VAELGRIM, LA FLAMME DU NÉANT (boss final, ajout MELEC-MTNE)
   - modèle, squelette et 15 animations faits dans Blender (boss/vaelgrim_*.py),
     embarqués en GLB compressé (script « fVaelgrim »)
   - le grimoire du défi près du point de départ (touche E) : menu, téléportation
   - une arène flottante loin au-dessus de tout, seul à seul avec le boss
   - trois phases : Domination, Éveil, Puissance absolue ; attaques télégraphiées,
     esquives parfaites (Brèche), fenêtres de vulnérabilité, cinématiques
   ===================================================================== */
(function(){
"use strict";
var NAME="Vaelgrim",TITLE="la Flamme du Néant";
var SC=2.7;                                   /* modèle Blender (m) -> jeu : ~6,5 m de haut */
var AR={x:-60,y:1500,z:2300,r:31.5,R:34};     /* l'arène flottante, très loin de la Vallée */
var HPMAX=9000;
function G(){return window.__story&&window.__story.game}
function A(n,o){try{var a=window.__audio;if(!a)return;var m=a.manifest&&a.manifest.sfx;if(m&&!m[n])n={crystal:"pickup",wake:"pulse",bell:"spire_tune",hit_light:"hit"}[n]||n;a.sfx(n,o||{})}catch(e){}}
function snd(n,v,p,w){A(n,{volume:v,pitch:p,spread:0,wet:w||0})}
function cl(x,a,b){return x<a?a:x>b?b:x}
function lerp(a,b,t){return a+(b-a)*t}
function sm(t){t=cl(t,0,1);return t*t*(3-2*t)}
function wa(a){return Math.atan2(Math.sin(a),Math.cos(a))}
function rnd(a,b){return a+Math.random()*(b-a)}
var KEY="uv-vaelgrim-v1",ST={tries:0,wins:0,best:0,low:100};
try{var sv=JSON.parse(localStorage.getItem(KEY)||"null");if(sv)ST=Object.assign(ST,sv)}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}}

/* =====================================================================
   1. le fichier GLB embarqué (gzip + base64)
   ===================================================================== */
var GLB=null,GLBP=null;
function loadGLB(){if(GLB)return Promise.resolve(GLB);if(GLBP)return GLBP;
  var el=document.getElementById("fVaelgrim");if(!el)return Promise.reject(new Error("Vaelgrim : modèle absent"));
  var s=el.textContent.replace(/\s+/g,""),bin=atob(s),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  if(typeof DecompressionStream!=="function")return Promise.reject(new Error("navigateur trop ancien"));
  GLBP=new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer().then(function(ab){GLB=parseGLB(ab);return GLB});
  return GLBP}
function parseGLB(ab){var dv=new DataView(ab);if(dv.getUint32(0,true)!==0x46546C67)throw new Error("GLB invalide");
  var jl=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,20,jl))),bo=20+jl;
  return{j:j,buf:ab,bin:bo+8}}
var CT={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5122:Int16Array,5121:Uint8Array,5120:Int8Array},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
function acc(B,i){var a=B.j.accessors[i],bv=B.j.bufferViews[a.bufferView],T=CT[a.componentType],n=NC[a.type],cnt=a.count*n,es=T.BYTES_PER_ELEMENT,
  off=B.bin+(bv.byteOffset||0)+(a.byteOffset||0),arr;
  if(bv.byteStride&&bv.byteStride!==n*es){var st=bv.byteStride,dv=new DataView(B.buf),get={1:"getUint8",2:"getUint16",4:"getFloat32"}[es];arr=new T(cnt);
    if(T===Float32Array)get="getFloat32";else if(T===Int16Array)get="getInt16";else if(T===Int8Array)get="getInt8";else if(T===Uint32Array)get="getUint32";
    for(var k=0;k<a.count;k++)for(var c=0;c<n;c++)arr[k*n+c]=dv[get](off+k*st+c*es,true)}
  else arr=new T(B.buf.slice(off,off+cnt*es));
  if(a.normalized&&T!==Float32Array){var mx=T===Uint8Array?255:T===Uint16Array?65535:T===Int8Array?127:32767,f=new Float32Array(cnt);for(var q=0;q<cnt;q++)f[q]=Math.max(arr[q]/mx,-1);arr=f}
  return{a:arr,n:n,c:a.count}}

/* =====================================================================
   2. classes three.js du jeu (récupérées sur le héros, aucune copie de three)
   ===================================================================== */
var K=null;
function kit(){if(K)return K;var H=window.__hero,g=G();if(!H||!H.root||!g)return null;var sk=null;H.root.traverse(function(o){if(!sk&&o.isSkinnedMesh)sk=o});if(!sk)return null;
  var dm=null;g.pipe.shadows.twins.forEach(function(t){if(!dm&&t[1].isSkinnedMesh)dm=t[1].material});
  K={SK:sk.constructor,Skel:sk.skeleton.constructor,Bone:sk.skeleton.bones[0].constructor,Grp:H.root.constructor,Mesh:Object.getPrototypeOf(sk.constructor.prototype).constructor,
     BG:sk.geometry.constructor,BA:sk.geometry.attributes.position.constructor,SM:sk.material.constructor,M4:sk.bindMatrix.constructor,V3:sk.position.constructor,Q:sk.quaternion.constructor,
     depth:dm,fs:H.mats&&H.mats.armor&&H.mats.armor.fragmentShader};
  return K}

/* =====================================================================
   3. matériaux : rendu du jeu (soleil, ombres, ciel) + émission, occlusion,
      brûlures de flamme, dissolution, motif de l'arène
   ===================================================================== */
/* albédo, [rugosité, métal, lustre, émission du jeu], émission HDR */
var MT={armor_dark:[[.055,.035,.085],[.36,.55,0,0],[0,0,0]],armor_mid:[[.16,.06,.3],[.4,.5,0,0],[0,0,0]],trim:[[.86,.55,.6],[.26,.9,0,0],[.06,.02,.05]],
  cloth:[[.034,.012,.06],[.86,0,.55,0],[0,0,0]],leather:[[.035,.02,.035],[.62,0,.1,0],[0,0,0]],glow:[[.5,.2,1],[.5,0,0,0],[7,2.4,16]],
  blade:[[.06,.025,.11],[.2,.75,0,0],[.7,.2,1.6]],blade_edge:[[.6,.4,.85],[.22,.4,0,0],[8,3.8,15]],crystal:[[.12,.04,.25],[.12,.3,0,0],[2.2,.7,5]],
  inner:[[.008,.005,.012],[.7,.3,0,0],[0,0,0]],stone:[[.36,.34,.33],[.84,0,0,0],[0,0,0]],stone_dark:[[.17,.16,.17],[.9,0,0,0],[0,0,0]],
  rune:[[.6,.35,.9],[.5,0,0,0],[4.5,1.8,10]],page:[[.72,.64,.5],[.8,0,.2,0],[0,0,0]],
  obsidian:[[.05,.032,.068],[.55,0,0,0],[0,0,0]],rock:[[.12,.1,.14],[.9,0,0,0],[0,0,0]]};
var VS_BODY=[
"#include <skinning_pars_vertex>",
"in vec3 aAlb; in vec4 aSrf; in vec3 aEmi; in float aAO;",
"out vec3 vWorld; out vec3 vNormal; out vec3 vRest; out vec3 vAlb; out vec4 vSrf; out vec3 vEmi; out float vAO;",
"void main() {",
"  #include <skinbase_vertex>",
"  vec3 objectNormal = normal;",
"  #include <skinnormal_vertex>",
"  vec3 transformed = position;",
"  #include <skinning_vertex>",
"  vec4 w = modelMatrix * vec4(transformed, 1.0);",
"  vWorld = w.xyz; vNormal = normalize(mat3(modelMatrix) * objectNormal); vRest = position;",
"  vAlb = aAlb; vSrf = aSrf; vEmi = aEmi; vAO = aAO;",
"  gl_Position = projectionMatrix * viewMatrix * w;",
"}"].join("\n");
var FLOORFN=[
"float vgsq(float x){return x*x;}",
"float vgTile(vec3 p){ float r = length(p.xz), a = atan(p.z, p.x + 1e-5);",
"  float ri = floor(r / 3.4), rf = fract(r / 3.4); float nseg = 6.0 + ri * 5.0; float sf = fract(a / 6.2832 * nseg + ri * 0.37);",
"  float gr = smoothstep(0.0, 0.035, rf) * smoothstep(1.0, 0.965, rf) * smoothstep(0.0, 0.03 * (1.0 + ri * 0.3), sf) * smoothstep(1.0, 1.0 - 0.03 * (1.0 + ri * 0.3), sf);",
"  float v = 0.7 + 0.45 * vnoise3(vec3(ri * 7.1, floor(a / 6.2832 * nseg + ri * 0.37) * 3.3, 0.0));",
"  return mix(0.28, v, gr); }",
"float vgGlow(vec3 p, float t){ float r = length(p.xz), a = atan(p.z, p.x + 1e-5);",
"  float g = exp(-vgsq((r - 8.6) / 0.16)) + 0.85 * exp(-vgsq((r - 10.0) / 0.12)) + 0.7 * exp(-vgsq((r - 20.5) / 0.2)) + 0.55 * exp(-vgsq((r - 30.6) / 0.22));",
"  float band = step(8.75, r) * step(r, 9.85); float gl = step(0.55, fract(a / 6.2832 * 36.0 + 0.5 * floor(r * 3.0))) * step(0.3, fract(r * 2.7 + a));",
"  g += band * gl * 0.55;",
"  float star = 0.0; for (int i = 0; i < 5; i++) { float an = float(i) * 1.2566 + 0.31; vec2 d = vec2(cos(an), sin(an)); float pr = dot(p.xz, d); vec2 q = p.xz - d * pr; star += exp(-vgsq(length(q) / 0.1)) * step(10.0, pr) * step(pr, 20.5); }",
"  g += star * 0.7;",
"  float crack = smoothstep(0.035, 0.0, abs(vnoise3(vec3(p.xz * 0.35, 1.0)) - 0.5)) * smoothstep(5.0, 14.0, r);",
"  g += crack * 0.35;",
"  return g * (0.8 + 0.2 * sin(t * 1.7 - r * 0.4)); }"].join("\n");
function bodyFS(src){if(!src)return null;var fs=src,a="uniform vec3 uAlbedo; uniform vec4 uSurf;";if(fs.indexOf(a)<0)return null;
  fs=fs.replace(a,"in vec3 vAlb; in vec4 vSrf; in vec3 vEmi; in float vAO;\nuniform float uPower; uniform float uBurn; uniform float uDissolve; uniform float uRimV; uniform float uEmis; uniform float uFloor; uniform float uHitF;\nuniform vec3 uFlameA; uniform vec3 uFlameB;\n#define uAlbedo vAlb\n#define uSurf vSrf\n"+FLOORFN+"\n");
  var b="float rough = clamp(";if(fs.indexOf(b)<0)return null;
  fs=fs.replace(b,"alb *= mix(0.4, 1.0, vAO);\n  if (uFloor > 0.5) alb *= vgTile(vRest);\n  "+b);
  fs=fs.replace("void main() {","void main() {\n  float dz = 1.0;\n  if (uDissolve > 0.001) { dz = fbm3(vRest * 3.1, 3) + vRest.y * 0.12 - uDissolve * 1.35; if (dz < 0.0) discard; }");
  var c="gl_FragColor = vec4(col, 1.0);";if(fs.indexOf(c)<0)return null;
  fs=fs.replace(c,["col += uFlameA * pow(1.0 - saturate(dot(N, V)), 2.6) * uRimV;",
    "  col += vEmi * uEmis * uPower * (0.84 + 0.16 * sin(uTime * 2.6 + vRest.y * 5.0));",
    "  if (uFloor > 0.5) col += uFlameA * vgGlow(vRest, uTime) * uEmis * 1.4;",
    "  if (uBurn > 0.001) { float cc = fbm3(vRest * vec3(4.0, 2.2, 4.0) + vec3(0.0, -uTime * 0.5, 0.0), 3); float cr = smoothstep(0.56, 0.6, cc) * (1.0 - smoothstep(0.62, 0.68, cc)); col += mix(uFlameA, uFlameB, cr) * cr * uBurn * 7.0; }",
    "  if (uDissolve > 0.001) col += uFlameB * 16.0 * (1.0 - smoothstep(0.0, 0.08, dz));",
    "  col += vec3(1.0, 0.75, 1.0) * uHitF;",
    "  "+c].join("\n"));
  return fs}
var FS_SIMPLE=["uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uTime; uniform float uPower; uniform float uEmis; uniform float uRimV; uniform float uHitF; uniform float uDissolve; uniform float uFloor; uniform float uBurn; uniform vec3 uFlameA; uniform vec3 uFlameB; uniform float uFlash; uniform float uRim;",
"in vec3 vWorld; in vec3 vNormal; in vec3 vRest; in vec3 vAlb; in vec4 vSrf; in vec3 vEmi; in float vAO;",
"void main(){ vec3 N=normalize(vNormal); if(!gl_FrontFacing) N=-N; vec3 V=normalize(cameraPosition-vWorld);",
" float l=max(dot(N,uSunDir),0.0); vec3 col=vAlb*(uSunColor*l*0.32+vec3(0.35,0.3,0.45))*mix(0.4,1.0,vAO);",
" col+=uFlameA*pow(1.0-max(dot(N,V),0.0),2.6)*uRimV+vEmi*uEmis*uPower+vec3(1.0,0.75,1.0)*uHitF; gl_FragColor=vec4(col,1.0);}"].join("\n");
var MATS=[];
function bossMat(g,k,opt){opt=opt||{};var fs=bodyFS(k.fs)||FS_SIMPLE,V3=k.V3;
  var U=Object.assign(g.pipe.lit(),{uFlash:{value:0},uRim:{value:0},uPower:{value:1},uBurn:{value:0},uDissolve:{value:0},uRimV:{value:opt.rim!=null?opt.rim:.35},uEmis:{value:opt.emis||1},
    uFloor:{value:opt.floor?1:0},uHitF:{value:0},uFlameA:{value:new V3(1.6,.45,4.2)},uFlameB:{value:new V3(4.5,2.6,7)}});
  var m=new k.SM({vertexShader:VS_BODY,fragmentShader:fs,defines:Object.assign({},g.pipe.depthDefines),uniforms:U,side:2});MATS.push(m);return m}

/* ----- flammes : coque autour du corps (skinnée) ----- */
var NOISE=["float vgsq(float x){return x*x;}","float vh(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}",
"float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(vh(i),vh(i+vec3(1,0,0)),f.x),mix(vh(i+vec3(0,1,0)),vh(i+vec3(1,1,0)),f.x),f.y),mix(mix(vh(i+vec3(0,0,1)),vh(i+vec3(1,0,1)),f.x),mix(vh(i+vec3(0,1,1)),vh(i+vec3(1,1,1)),f.x),f.y),f.z);}"].join("\n");
var VS_SHELL=["#include <skinning_pars_vertex>","uniform float uInflate; uniform float uTime;","out vec3 vWorld; out vec3 vN; out vec3 vRest;",
"void main(){","  #include <skinbase_vertex>","  vec3 objectNormal = normal;","  #include <skinnormal_vertex>",
"  vec3 transformed = position + normal * uInflate * (0.55 + 0.45 * sin(position.y * 7.0 + position.x * 5.0 + uTime * 4.0));",
"  #include <skinning_vertex>","  vec4 w = modelMatrix * vec4(transformed, 1.0); vWorld = w.xyz; vN = normalize(mat3(modelMatrix) * objectNormal); vRest = position;",
"  gl_Position = projectionMatrix * viewMatrix * w;","}"].join("\n");
var FS_SHELL=["uniform float uTime; uniform float uPower; uniform vec3 uFlameA; uniform vec3 uFlameB;","in vec3 vWorld; in vec3 vN; in vec3 vRest;",NOISE,
"void main(){ vec3 V=normalize(cameraPosition-vWorld); vec3 N=normalize(vN); float f=1.0-abs(dot(N,V));",
" vec3 q=vWorld*0.42; q.y-=uTime*1.7; float n=vn(q)*0.55+vn(q*2.3+3.1)*0.3+vn(q*5.1-uTime*0.7)*0.15;",
" float fl=smoothstep(0.5,0.98,n*0.72+f*0.8)*pow(f,1.3)*(0.35+0.65*smoothstep(0.0,0.6,vRest.y));",
" vec3 c=mix(uFlameA,uFlameB,smoothstep(0.7,1.05,fl+f*0.25));",
" gl_FragColor=vec4(c*fl*uPower,0.0);}"].join("\n");
/* ----- flammes en sprites (langues de feu qui montent) ----- */
var VS_SPR=["in vec2 aCorner; in vec4 aInfo; in vec3 aTint;","out vec2 vUv; out vec4 vInfo; out vec3 vTint;",
"void main(){ vec4 mv = viewMatrix * vec4(position, 1.0); float s = aInfo.x;","  mv.xy += aCorner * vec2(s * 0.5, s * 0.95) + vec2(0.0, s * 0.45);",
"  gl_Position = projectionMatrix * mv; vUv = aCorner * 0.5 + 0.5; vInfo = aInfo; vTint = aTint * smoothstep(1.5, 5.0 + s, -mv.z); }"].join("\n");
var FS_SPR=["uniform float uTime; uniform vec3 uFlameA; uniform vec3 uFlameB;","in vec2 vUv; in vec4 vInfo; in vec3 vTint;",
"float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
"float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}",
"void main(){ float age=vInfo.y, sd=vInfo.z; if(vInfo.x<=0.0) discard; float y=vUv.y, x=vUv.x-0.5; float t=uTime*2.6+sd*17.0;",
" float n=n2(vec2(x*3.0+sd*5.0,y*2.6-t))*0.6+n2(vec2(x*7.0+sd,y*5.0-t*1.7))*0.4;",
" x+=(n-0.5)*0.38*y; float w=mix(0.42,0.03,pow(y,0.8));",
" float body=(1.0-smoothstep(w*0.5,w,abs(x)))*smoothstep(0.0,0.14,y)*(1.0-smoothstep(0.5,1.0,y+(n-0.5)*0.4));",
" float core=body*(1.0-smoothstep(0.05,0.55,y))*(1.0-smoothstep(0.0,w*0.55,abs(x)));",
" float life=sin(3.1416*clamp(age,0.0,1.0));",
" vec3 a=vInfo.w>0.5?vec3(1.6,1.0,0.25):uFlameA; vec3 b=vInfo.w>0.5?vec3(4.0,3.0,1.2):uFlameB;",
" gl_FragColor=vec4((a*body+b*core*1.5)*life*vTint,0.0);}"].join("\n");
/* ----- marques au sol (télégraphes) ----- */
var VS_MK=["in vec2 aUv; in vec4 aMk; in vec3 aCol;","out vec2 vUv; out vec4 vMk; out vec3 vCol; out vec2 vW;",
"void main(){ vUv=aUv; vMk=aMk; vCol=aCol; vW=(modelMatrix*vec4(position,1.0)).xz; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.0);}"].join("\n");
var FS_MK=["uniform float uTime; uniform vec3 uSafe[3];","float vgsq(float x){return x*x;}","in vec2 vUv; in vec4 vMk; in vec3 vCol; in vec2 vW;",
"void main(){ float k=vMk.x, pr=clamp(vMk.y,0.0,1.0), fade=vMk.z, ang=vMk.w; vec2 p=vUv*2.0-1.0; float a=0.0;",
" if(k>3.5){ for(int i=0;i<3;i++){ if(uSafe[i].z>0.0&&distance(vW,uSafe[i].xy)<uSafe[i].z+0.25) discard; } k=0.0; }",
" if(k<0.5){ float r=length(p); if(r>1.02) discard; float edge=smoothstep(0.86,0.97,r)*(1.0-smoothstep(0.97,1.02,r));",
"   float fill=step(r,pr)*0.32+0.07; float ring=exp(-vgsq((r-pr)/0.035))*0.9; a=edge*1.1+fill+ring; }",
" else if(k<1.5){ if(abs(p.x)>1.0||abs(p.y)>1.0) discard; float edge=smoothstep(0.82,0.98,abs(p.x)); float v=p.y*0.5+0.5;",
"   float fill=step(v,pr)*0.3+0.07; float fr=exp(-vgsq((v-pr)/0.025))*0.9; a=edge*0.9+fill+fr; }",
" else if(k<2.5){ float r=length(p); if(r>1.02) discard; float th=abs(atan(p.x,p.y+1e-5)); if(th>ang) discard;",
"   float edge=smoothstep(0.88,0.98,r)*(1.0-smoothstep(0.98,1.02,r))+smoothstep(ang-0.06,ang,th); float fill=step(r,pr)*0.3+0.07; a=edge+fill; }",
" else { float r=length(p); if(r>1.02) discard; float edge=smoothstep(0.8,0.95,r)*(1.0-smoothstep(0.97,1.02,r)); a=edge*1.6+0.22+0.15*sin(uTime*6.0); }",
" a*=fade*(0.85+0.15*sin(uTime*9.0)); gl_FragColor=vec4(vCol*a,0.0);}"].join("\n");
/* ----- ciel de l'arène ----- */
var VS_SKY=["out vec3 vDir;","void main(){ vDir=position; vec4 w=modelMatrix*vec4(position,1.0); gl_Position=projectionMatrix*viewMatrix*w; }"].join("\n");
var FS_SKY=["uniform float uTime; uniform float uPhase; uniform float uBolt; uniform float uK; uniform vec3 uSunDir; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;","in vec3 vDir;",NOISE,
"float fb(vec3 p){float s=0.0,a=0.5;for(int i=0;i<5;i++){s+=a*vn(p);p*=2.03;a*=0.5;}return s;}",
"void main(){ vec3 d=normalize(vDir); float h=d.y;",
" vec3 col=mix(uB,uA,smoothstep(-0.25,0.7,h));",
" float n=fb(d*2.6+vec3(0.0,uTime*0.008,uTime*0.004)), n2=fb(d*6.0-vec3(uTime*0.02,0.0,0.0));",
" col+=uC*pow(n,3.0)*3.2+uC*0.7*pow(n2,4.0)*2.0;",
" float an=atan(d.z,d.x+1e-5); float sw=0.5+0.5*sin(an*5.0+(1.0-h)*14.0-uTime*1.4+n*6.0);",
" col+=uC*smoothstep(0.55,1.0,h)*sw*uPhase*1.4;",
" vec3 md=normalize(uSunDir); float m=dot(d,md);",
" col=mix(col,vec3(0.0),smoothstep(0.9955,0.9968,m)); col+=uC*7.0*exp(-vgsq((m-0.9966)*700.0))+uC*0.9*pow(max(m,0.0),260.0)*(1.0-smoothstep(0.9955,0.9968,m));",
" float st=step(0.9975,vh(floor(d*420.0)))*smoothstep(0.0,0.3,h); col+=vec3(0.9,0.8,1.0)*st*1.2*(0.6+0.4*sin(uTime*3.0+d.x*90.0));",
" col+=vec3(0.75,0.55,1.0)*uBolt*(0.4+vgsq(n2)*5.0);",
" col=mix(col,uB*1.6+uC*0.25*n,smoothstep(-0.02,-0.45,h));",
" gl_FragColor=vec4(col*uK,1.0);}"].join("\n");
/* ----- auréole au sol sous le boss ----- */
var FS_AUR=["uniform float uTime; uniform float uPower; uniform vec3 uFlameA; uniform vec3 uFlameB;","in vec2 vUv; in vec4 vMk; in vec3 vCol;",NOISE,
"void main(){ vec2 p=vUv*2.0-1.0; float r=length(p); if(r>1.0) discard; float a=atan(p.y,p.x+1e-5);",
" float n=vn(vec3(a*2.0+r*3.0-uTime*0.9,r*5.0-uTime*1.6,0.0))*0.6+vn(vec3(a*5.0,r*9.0-uTime*2.4,1.0))*0.4;",
" float g=smoothstep(1.0,0.35,r)*(0.35+0.9*smoothstep(0.45,0.8,n))+exp(-vgsq((r-0.82)/0.05))*0.6;",
" gl_FragColor=vec4(mix(uFlameA,uFlameB,smoothstep(0.7,0.95,n*(1.0-r)))*g*0.55*uPower,0.0);}"].join("\n");

function addMat(k,vs,fs,U,opt){var m=new k.SM({vertexShader:vs,fragmentShader:fs,uniforms:U,transparent:true,depthWrite:false,blending:5,blendEquation:100,blendSrc:201,blendDst:201,side:2});
  if(opt)for(var q in opt)m[q]=opt[q];return m}

/* =====================================================================
   4. construction des maillages à partir du GLB
   ===================================================================== */
function meshGeo(k,B,mi,skinned){var prims=B.j.meshes[mi].primitives,P=[],N=[],AO=[],AL=[],SR=[],EM=[],J=[],W=[],I=[],base=0;
  prims.forEach(function(pr){var pos=acc(B,pr.attributes.POSITION),nor=acc(B,pr.attributes.NORMAL),col=pr.attributes.COLOR_0!=null?acc(B,pr.attributes.COLOR_0):null,
    mn=pr.material!=null?B.j.materials[pr.material].name:"armor_dark",mt=MT[mn]||MT.armor_dark,n=pos.c;
    for(var i=0;i<n;i++){P.push(pos.a[i*3],pos.a[i*3+1],pos.a[i*3+2]);N.push(nor.a[i*3],nor.a[i*3+1],nor.a[i*3+2]);
      AO.push(col?Math.sqrt(Math.max(0,col.a[i*col.n])):1);AL.push(mt[0][0],mt[0][1],mt[0][2]);SR.push(mt[1][0],mt[1][1],mt[1][2],mt[1][3]);EM.push(mt[2][0],mt[2][1],mt[2][2])}
    if(skinned){var jo=acc(B,pr.attributes.JOINTS_0),we=acc(B,pr.attributes.WEIGHTS_0);for(i=0;i<n*4;i++){J.push(jo.a[i]);W.push(we.a[i])}}
    if(pr.indices!=null){var ix=acc(B,pr.indices).a;for(i=0;i<ix.length;i++)I.push(ix[i]+base)}else for(i=0;i<n;i++)I.push(base+i);
    base+=n});
  var g=new k.BG();g.setAttribute("position",new k.BA(new Float32Array(P),3));g.setAttribute("normal",new k.BA(new Float32Array(N),3));
  g.setAttribute("aAO",new k.BA(new Float32Array(AO),1));g.setAttribute("aAlb",new k.BA(new Float32Array(AL),3));g.setAttribute("aSrf",new k.BA(new Float32Array(SR),4));g.setAttribute("aEmi",new k.BA(new Float32Array(EM),3));
  if(skinned){g.setAttribute("skinIndex",new k.BA(new Uint16Array(J),4));g.setAttribute("skinWeight",new k.BA(new Float32Array(W),4))}
  g.setIndex(new k.BA(base>65535?new Uint32Array(I):new Uint16Array(I),1));g.computeBoundingSphere();return g}
function nodeIdx(B,name){for(var i=0;i<B.j.nodes.length;i++)if(B.j.nodes[i].name===name)return i;return -1}

var M=null;   /* le modèle du boss (construit une fois) */
function buildBoss(g,k,B){var j=B.j,nodes=j.nodes,skin=j.skins[0],isJ={},objs=[],i;skin.joints.forEach(function(q){isJ[q]=1});
  for(i=0;i<nodes.length;i++){var n=nodes[i],o=isJ[i]?new k.Bone():new k.Grp();o.name=n.name||("n"+i);if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);objs.push(o)}
  for(i=0;i<nodes.length;i++)(nodes[i].children||[]).forEach(function(c){objs[i].add(objs[c])});
  var rig=objs[nodeIdx(B,"Vaelgrim")],bi=nodeIdx(B,"VaelgrimBody");if(objs[bi].parent)objs[bi].parent.remove(objs[bi]);
  var holder=new k.Grp();holder.add(rig);holder.scale.setScalar(SC);
  var bones=skin.joints.map(function(q){return objs[q]}),ib=acc(B,skin.inverseBindMatrices).a,inv=[];
  for(i=0;i<bones.length;i++){var m4=new k.M4();m4.fromArray(ib,i*16);inv.push(m4)}
  var skel=new k.Skel(bones,inv),geo=meshGeo(k,B,nodes[bi].mesh,true),mat=bossMat(g,k,{rim:.45}),I4=new k.M4();
  var mesh=new k.SK(geo,mat);mesh.frustumCulled=false;mesh.bind(skel,I4);
  var twin=new k.SK(geo,k.depth||mat);twin.bind(skel,I4);twin.matrixAutoUpdate=false;twin.frustumCulled=false;
  var shellMat=addMat(k,VS_SHELL,FS_SHELL,{uTime:g.pipe.globals.uTime,uPower:{value:1},uInflate:{value:.05},uFlameA:mat.uniforms.uFlameA,uFlameB:mat.uniforms.uFlameB});
  var shell=new k.SK(geo,shellMat);shell.frustumCulled=false;shell.bind(skel,I4);shell.renderOrder=4;
  /* éclats de cristal */
  var shards=[];for(i=0;i<7;i++){var si=nodeIdx(B,"Shard"+i);if(si<0)continue;var sg=meshGeo(k,B,nodes[si].mesh,false),sm_=new k.Mesh(sg,mat);sm_.frustumCulled=false;if(objs[si].parent)objs[si].parent.remove(objs[si]);
    shards.push({m:sm_,a:i/7*6.283,h:1.6+(i%3)*1.2,r:4.4+(i%2)*1.1,sp:.35+i*.05,ph:i*1.7})}
  var byName={};bones.forEach(function(b,q){byName[b.name]=q});
  /* clips */
  var clips={};(j.animations||[]).forEach(function(an){var c={name:an.name,dur:0,tr:[]};an.channels.forEach(function(ch){var s=an.samplers[ch.sampler],o=objs[ch.target.node],p=ch.target.path;
      if(p==="scale"||!o)return;if(p==="translation"&&o.name!=="root")return;var ti=acc(B,s.input).a,vo=acc(B,s.output).a;c.tr.push({o:o,r:p==="rotation",t:ti,v:vo});c.dur=Math.max(c.dur,ti[ti.length-1])});clips[an.name]=c});
  var rest={};bones.forEach(function(b){rest[b.name]={q:b.quaternion.clone(),p:b.position.clone()}});
  return{holder:holder,rig:rig,bones:bones,bi:byName,inv:inv,skel:skel,mesh:mesh,twin:twin,shell:shell,mat:mat,shellMat:shellMat,shards:shards,clips:clips,rest:rest,geo:geo}}

/* points du modèle au repos (coordonnées glTF) attachés à un os */
var PT={tip:[-.80,.94,2.30],mid:[-.80,.94,1.25],base:[-.80,.94,.34],grip:[-.8,.94,.0],head:[0,2.15,.1],chest:[0,1.62,0],eyeL:[.06,2.15,.22],eyeR:[-.06,2.15,.22],
  hips:[0,1.15,0],footL:[.24,.05,0],footR:[-.24,.05,0],shL:[.62,1.95,0],shR:[-.62,1.95,0]};
var PB={tip:"sword",mid:"sword",base:"sword",grip:"sword",head:"head",chest:"chest",eyeL:"head",eyeR:"head",hips:"hips",footL:"foot.L",footR:"foot.R",shL:"clav.L",shR:"clav.R"};
var _v=null;
function wp(name,out){var b=M.bones[M.bi[PB[name]]],r=PT[name];out=out||new K.V3();out.set(r[0],r[1],r[2]).applyMatrix4(M.inv[M.bi[PB[name]]]).applyMatrix4(b.matrixWorld);return out}
function wpRest(bone,x,y,z,out){var q=M.bi[bone],b=M.bones[q];out.set(x,y,z).applyMatrix4(M.inv[q]).applyMatrix4(b.matrixWorld);return out}

/* =====================================================================
   5. lecteur d'animations : fondus enchaînés + couches procédurales
   ===================================================================== */
var AN={cur:null,t:0,sp:1,loop:true,fk:1,ft:.2,snap:null,qa:null,qb:null,qc:null,hold:false};
function play(name,o){o=o||{};var c=M.clips[name];if(!c)return;if(AN.cur===c&&!o.restart){AN.sp=o.speed||AN.sp;return}
  if(!AN.snap){AN.snap=M.bones.map(function(b){return{q:b.quaternion.clone(),p:b.position.clone()}});AN.qa=new K.Q();AN.qb=new K.Q()}
  M.bones.forEach(function(b,i){AN.snap[i].q.copy(b.quaternion);AN.snap[i].p.copy(b.position)});
  AN.cur=c;AN.t=o.t0||0;AN.sp=o.speed||1;AN.loop=!!o.loop;AN.ft=o.fade!=null?o.fade:.22;AN.fk=AN.ft>0?0:1}
function sampleTrack(tr,t){var ti=tr.t,n=ti.length;if(t<=ti[0])return 0;if(t>=ti[n-1])return n-1;var lo=0,hi=n-1;while(hi-lo>1){var m=(lo+hi)>>1;if(ti[m]<=t)lo=m;else hi=m}return lo+(t-ti[lo])/(ti[hi]-ti[lo])}
function animStep(dt){var c=AN.cur;if(!c)return;AN.t+=dt*AN.sp;if(AN.loop){if(c.dur>0)AN.t%=c.dur}else if(AN.t>c.dur)AN.t=c.dur;AN.fk=Math.min(1,AN.fk+dt/Math.max(.001,AN.ft));
  var w=sm(AN.fk);for(var i=0;i<c.tr.length;i++){var tr=c.tr[i],f=sampleTrack(tr,AN.t),a=Math.floor(f),b=Math.min(a+1,tr.t.length-1),u=f-a,o=tr.o,v=tr.v;
    if(tr.r){AN.qa.fromArray(v,a*4);AN.qb.fromArray(v,b*4);AN.qa.slerp(AN.qb,u);if(w<1){var s=AN.snap[M.bi[o.name]];o.quaternion.copy(s.q).slerp(AN.qa,w)}else o.quaternion.copy(AN.qa)}
    else{var x=lerp(v[a*3],v[b*3],u),y=lerp(v[a*3+1],v[b*3+1],u),z=lerp(v[a*3+2],v[b*3+2],u);if(w<1){var s2=AN.snap[M.bi[o.name]].p;o.position.set(lerp(s2.x,x,w),lerp(s2.y,y,w),lerp(s2.z,z,w))}else o.position.set(x,y,z)}}}
function clipDone(){return AN.cur&&!AN.loop&&AN.t>=AN.cur.dur-1e-3}
/* cape : ressorts sur les 9 os, poussés par la vitesse et le vent des flammes (axes du modèle) */
var CAPE=null,CQ=null;
function capeStep(dt,vx,vz,yaw,t,gust){if(!CAPE){CAPE={};["L","C","R"].forEach(function(c){for(var l=1;l<=3;l++)CAPE["cape."+c+l]={x:0,z:0,vx:0,vz:0,c:c,l:l}});
    CQ={qh:new K.Q(),qp:new K.Q(),r:new K.Q(),ax:new K.V3(),X:new K.V3(1,0,0),Z:new K.V3(0,0,1)}}
  var fwd=vx*Math.sin(yaw)+vz*Math.cos(yaw),side=vx*Math.cos(yaw)-vz*Math.sin(yaw);M.holder.getWorldQuaternion(CQ.qh);CQ.qh.invert();
  for(var lv=1;lv<=3;lv++)["L","C","R"].forEach(function(c){var n="cape."+c+lv,s=CAPE[n],b=M.bones[M.bi[n]];if(!b)return;
    var tx=.06*lv+fwd*.035*lv+gust*.12*lv+Math.sin(t*2.1+lv*1.1+(c==="C"?0:1.7))*.05*lv,tz=(c==="L"?1:c==="R"?-1:0)*(.05+.04*Math.sin(t*1.6+lv))*lv-side*.02*lv;
    s.vx+=(tx-s.x)*26*dt-s.vx*5.5*dt;s.vz+=(tz-s.z)*26*dt-s.vz*5.5*dt;s.x+=s.vx*dt;s.z+=s.vz*dt;
    b.parent.getWorldQuaternion(CQ.qp);CQ.qp.premultiply(CQ.qh).invert();b.quaternion.copy(M.rest[n].q);
    CQ.ax.copy(CQ.X).applyQuaternion(CQ.qp);CQ.r.setFromAxisAngle(CQ.ax,cl(s.x,-1,1));b.quaternion.premultiply(CQ.r);
    CQ.ax.copy(CQ.Z).applyQuaternion(CQ.qp);CQ.r.setFromAxisAngle(CQ.ax,cl(s.z,-.7,.7));b.quaternion.premultiply(CQ.r);b.updateMatrixWorld(true)})}

/* =====================================================================
   6. effets : langues de feu, marques au sol, auréole, ciel
   ===================================================================== */
function Sprites(k,g,max){var geo=new k.BG(),P=new Float32Array(max*12),C=new Float32Array(max*8),I=new Float32Array(max*16),T=new Float32Array(max*12),ix=new Uint16Array(max*6),cn=[-1,-1,1,-1,1,1,-1,1];
  for(var i=0;i<max;i++){for(var c=0;c<8;c++)C[i*8+c]=cn[c];ix.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6)}
  var at=function(n,a,s){var b=new k.BA(a,s);try{b.setUsage(35048)}catch(e){}geo.setAttribute(n,b);return b};
  this.pa=at("position",P,3);at("aCorner",C,2);this.ia=at("aInfo",I,4);this.ta=at("aTint",T,3);geo.setIndex(new k.BA(ix,1));geo.setDrawRange(0,0);
  this.mat=addMat(k,VS_SPR,FS_SPR,{uTime:g.pipe.globals.uTime,uFlameA:{value:new k.V3(1.6,.45,4.2)},uFlameB:{value:new k.V3(4.5,2.6,7)}});
  this.mesh=new k.Mesh(geo,this.mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=7;this.geo=geo;this.max=max;this.L=[]}
Sprites.prototype.add=function(x,y,z,o){if(this.L.length>=this.max)this.L.shift();o=o||{};
  this.L.push({x:x,y:y,z:z,vx:o.vx||0,vy:o.vy!=null?o.vy:1.6,vz:o.vz||0,a:0,life:o.life||.8,s:o.s||1,sd:Math.random(),k:o.k||1,gold:o.gold?1:0,drag:o.drag!=null?o.drag:.6,grow:o.grow!=null?o.grow:.4,fol:o.fol||null})};
Sprites.prototype.step=function(dt){var L=this.L,P=this.pa.array,I=this.ia.array,T=this.ta.array,n=0;
  for(var i=L.length-1;i>=0;i--){var s=L[i];s.a+=dt/s.life;if(s.a>=1){L.splice(i,1);continue}var dr=Math.exp(-s.drag*dt);s.vx*=dr;s.vz*=dr;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt}
  for(i=0;i<L.length;i++){var q=L[i],sz=q.s*(1+q.grow*q.a);for(var c=0;c<4;c++){var o=(n*4+c);P[o*3]=q.x;P[o*3+1]=q.y;P[o*3+2]=q.z;I[o*4]=sz;I[o*4+1]=q.a;I[o*4+2]=q.sd;I[o*4+3]=q.gold;T[o*3]=T[o*3+1]=T[o*3+2]=q.k}n++}
  this.pa.needsUpdate=this.ia.needsUpdate=this.ta.needsUpdate=true;this.geo.setDrawRange(0,n*6)};

function Marks(k,g,max){var geo=new k.BG(),P=new Float32Array(max*12),U=new Float32Array(max*8),Mk=new Float32Array(max*16),C=new Float32Array(max*12),ix=new Uint16Array(max*6),uv=[0,0,1,0,1,1,0,1];
  for(var i=0;i<max;i++){for(var c=0;c<8;c++)U[i*8+c]=uv[c];ix.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6)}
  var at=function(n,a,s){var b=new k.BA(a,s);try{b.setUsage(35048)}catch(e){}geo.setAttribute(n,b);return b};
  this.pa=at("position",P,3);at("aUv",U,2);this.ma=at("aMk",Mk,4);this.ca=at("aCol",C,3);geo.setIndex(new k.BA(ix,1));geo.setDrawRange(0,0);
  this.safe=[new k.V3(),new k.V3(),new k.V3()];this.mat=addMat(k,VS_MK,FS_MK,{uTime:g.pipe.globals.uTime,uSafe:{value:this.safe}});this.mesh=new k.Mesh(geo,this.mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=5;this.geo=geo;this.max=max;this.L=[]}
/* kind 0 cercle, 1 ligne (de l'origine vers dir), 2 secteur, 3 zone sûre */
Marks.prototype.add=function(o){var m=Object.assign({kind:0,x:0,y:0,z:0,r:3,len:10,w:3,dir:0,ang:.8,T:1,t:0,hold:.25,col:[5,.9,1.4]},o);this.L.push(m);return m};
Marks.prototype.clear=function(){this.L.length=0;this.geo.setDrawRange(0,0);this.safe.forEach(function(v){v.set(0,0,0)})};
Marks.prototype.step=function(dt){var L=this.L,P=this.pa.array,Mk=this.ma.array,C=this.ca.array,n=0;
  for(var i=L.length-1;i>=0;i--){var m=L[i];m.t+=dt;if(m.t>m.T+m.hold||m.dead)L.splice(i,1)}
  for(i=0;i<L.length&&n<this.max;i++){var q=L[i],cs=Math.cos(q.dir),sn=Math.sin(q.dir),hx,hz,cx=q.x,cz=q.z;
    if(q.kind===1){hx=q.w/2;hz=q.len/2;cx+=sn*hz;cz+=cs*hz}else{hx=hz=q.r}
    var cr=[[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]],pr=q.t/q.T,fd=Math.min(1,q.t/.15)*(q.t>q.T?Math.max(0,1-(q.t-q.T)/q.hold):1);
    for(var c=0;c<4;c++){var lx=cr[c][0],lz=cr[c][1],o=n*4+c;P[o*3]=cx+lx*cs+lz*sn;P[o*3+1]=q.y+.06+i*.002;P[o*3+2]=cz-lx*sn+lz*cs;
      Mk[o*4]=q.kind;Mk[o*4+1]=pr;Mk[o*4+2]=fd;Mk[o*4+3]=q.ang;C[o*3]=q.col[0];C[o*3+1]=q.col[1];C[o*3+2]=q.col[2]}n++}
  this.pa.needsUpdate=this.ma.needsUpdate=this.ca.needsUpdate=true;this.geo.setDrawRange(0,n*6)};

/* =====================================================================
   7. maillages procéduraux (arène, ciel) avec les matériaux du boss
   ===================================================================== */
function MB(){this.P=[];this.N=[];this.AL=[];this.SR=[];this.EM=[];this.AO=[]}
MB.prototype.v=function(p,n,m,ao){var t=MT[m]||MT.rock;this.P.push(p[0],p[1],p[2]);this.N.push(n[0],n[1],n[2]);this.AL.push(t[0][0],t[0][1],t[0][2]);this.SR.push(t[1][0],t[1][1],t[1][2],t[1][3]);this.EM.push(t[2][0],t[2][1],t[2][2]);this.AO.push(ao==null?1:ao)};
MB.prototype.tri=function(a,b,c,m,ao,ab,ac){var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1,n=[nx/l,ny/l,nz/l];
  this.v(a,n,m,ao);this.v(b,n,m,ab!=null?ab:ao);this.v(c,n,m,ac!=null?ac:ao)};
MB.prototype.quad=function(a,b,c,d,m,ao){this.tri(a,b,c,m,ao);this.tri(a,c,d,m,ao)};
MB.prototype.geo=function(k){var g=new k.BG();g.setAttribute("position",new k.BA(new Float32Array(this.P),3));g.setAttribute("normal",new k.BA(new Float32Array(this.N),3));
  g.setAttribute("aAlb",new k.BA(new Float32Array(this.AL),3));g.setAttribute("aSrf",new k.BA(new Float32Array(this.SR),4));g.setAttribute("aEmi",new k.BA(new Float32Array(this.EM),3));g.setAttribute("aAO",new k.BA(new Float32Array(this.AO),1));
  g.computeBoundingSphere();return g};
function seeded(s){return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
/* rocher facetté : sphère grossière déformée */
function rockMesh(b,cx,cy,cz,rx,ry,rz,m,R,flat){var la=5,lo=7,pts=[];for(var i=0;i<=la;i++){var row=[],th=i/la*Math.PI;for(var j=0;j<lo;j++){var ph=j/lo*6.283,k=(i===0||i===la)?1:.78+R()*.44;
      row.push([cx+Math.sin(th)*Math.cos(ph)*rx*k,cy-Math.cos(th)*ry*k*(flat&&i>la/2?.55:1),cz+Math.sin(th)*Math.sin(ph)*rz*k])}pts.push(row)}
  for(i=0;i<la;i++)for(j=0;j<lo;j++){var a=pts[i][j],bb=pts[i][(j+1)%lo],c=pts[i+1][(j+1)%lo],d=pts[i+1][j];b.quad(a,d,c,bb,m,.55+.45*i/la)}}
function prism(b,cx,cy,cz,r,h,n,m,R,top,tw){var bot=[],tp=[];for(var i=0;i<n;i++){var a=i/n*6.283+(tw||0),rr=r*(.92+R()*.16);bot.push([cx+Math.cos(a)*rr,cy,cz+Math.sin(a)*rr]);
    var tr=rr*(top||.85);tp.push([cx+Math.cos(a)*tr,cy+h*(.82+R()*.36),cz+Math.sin(a)*tr])}
  for(i=0;i<n;i++){var j=(i+1)%n;b.quad(bot[i],tp[i],tp[j],bot[j],m,.75)}var c=[cx,cy+h*1.08,cz];for(i=0;i<n;i++)b.tri(tp[i],c,tp[(i+1)%n],m,1)}
function buildArena(g,k){var R=seeded(9137),F=new MB(),Rk=new MB(),CO=[],TOP=[],i,j;
  /* sol : disque d'obsidienne à dalles concentriques (motif dans le shader) */
  var rings=[0,2.5,6,10,14,18,22,26,29.5,32.5,AR.R],S=96;
  for(i=0;i<rings.length-1;i++)for(j=0;j<S;j++){var a0=j/S*6.283,a1=(j+1)/S*6.283,r0=rings[i],r1=rings[i+1];
    var p00=[Math.cos(a0)*r0,0,Math.sin(a0)*r0],p01=[Math.cos(a1)*r0,0,Math.sin(a1)*r0],p10=[Math.cos(a0)*r1,0,Math.sin(a0)*r1],p11=[Math.cos(a1)*r1,0,Math.sin(a1)*r1];
    if(r0===0)F.tri(p00,p11,p10,"obsidian",1);else F.quad(p00,p01,p11,p10,"obsidian",1);CO.push(p00,p11,p10);if(r0>0)CO.push(p00,p01,p11)}
  /* flanc et dessous : roche déchiquetée qui plonge dans le vide */
  var prof=[[AR.R,0],[AR.R+.3,-1.2],[AR.R-.8,-4],[AR.R-5,-9],[AR.R-11,-16],[AR.R-18,-25],[AR.R-25,-35],[AR.R-30.5,-46],[0,-60]],L=[];
  for(i=0;i<prof.length;i++){var row=[];for(j=0;j<S;j++){var a=j/S*6.283,jt=i<2?1:.9+R()*.2,yy=prof[i][1]+(i>1&&i<prof.length-1?(R()-.5)*3:0);row.push([Math.cos(a)*prof[i][0]*jt,yy,Math.sin(a)*prof[i][0]*jt])}L.push(row)}
  for(i=0;i<prof.length-1;i++)for(j=0;j<S;j++){var jj=(j+1)%S;Rk.quad(L[i][j],L[i][jj],L[i+1][jj],L[i+1][j],i<1?"stone_dark":"rock",.3+.7*(1-i/prof.length))}
  /* parapet en ruine */
  for(i=0;i<44;i++){if(R()<.3)continue;var an=(i+.5)/44*6.283,rr=AR.R-.7,h=.5+R()*1.1,w=2.1,d=.8,cs=Math.cos(an),sn=Math.sin(an),tx=-sn,tz=cs,
      cx=cs*rr,cz=sn*rr,q=function(u,v,y){return[cx+tx*u+cs*v,y,cz+tz*u+sn*v]};
    var y1=h,y2=h*(.75+R()*.4);
    Rk.quad(q(-w/2,-d/2,0),q(w/2,-d/2,0),q(w/2,-d/2,y2),q(-w/2,-d/2,y1),"stone_dark",.6);Rk.quad(q(w/2,d/2,0),q(-w/2,d/2,0),q(-w/2,d/2,y1),q(w/2,d/2,y2),"stone_dark",.6);
    Rk.quad(q(-w/2,d/2,0),q(-w/2,-d/2,0),q(-w/2,-d/2,y1),q(-w/2,d/2,y1),"stone_dark",.6);Rk.quad(q(w/2,-d/2,0),q(w/2,d/2,0),q(w/2,d/2,y2),q(w/2,-d/2,y2),"stone_dark",.6);
    Rk.quad(q(-w/2,-d/2,y1),q(w/2,-d/2,y2),q(w/2,d/2,y2),q(-w/2,d/2,y1),"rock",1)}
  /* huit piliers brisés aux bandes de runes, couronnés de cristaux en feu */
  for(i=0;i<8;i++){var pa=(i+.5)/8*6.283,pr=AR.R+3.6,px=Math.cos(pa)*pr,pz=Math.sin(pa)*pr,ph=11+R()*6;
    rockMesh(Rk,px,-2.2,pz,4.2,3.4,4.2,"rock",R,true);
    prism(Rk,px,-.5,pz,1.5,ph,8,"obsidian",R,.88,R());
    for(var bnd=0;bnd<3;bnd++){var by=2.5+bnd*(ph/3.6),br=1.42-bnd*.05;for(j=0;j<8;j++){var b0=j/8*6.283,b1=(j+1)/8*6.283;
        Rk.quad([px+Math.cos(b0)*br,by,pz+Math.sin(b0)*br],[px+Math.cos(b0)*br,by+.22,pz+Math.sin(b0)*br],[px+Math.cos(b1)*br,by+.22,pz+Math.sin(b1)*br],[px+Math.cos(b1)*br,by,pz+Math.sin(b1)*br],"rune",1)}}
    var ty=-.5+ph*.95;TOP.push([px,ty+1.2,pz]);
    for(j=0;j<6;j++){var ca=j/6*6.283+R(),cr=.3+R()*.5,cx2=px+Math.cos(ca)*cr,cz2=pz+Math.sin(ca)*cr,cl2=1.5+R()*2.2,tip=[cx2+Math.cos(ca)*.6,ty+cl2,cz2+Math.sin(ca)*.6];
      var wq=.32;for(var f=0;f<4;f++){var f0=f/4*6.283,f1=(f+1)/4*6.283;Rk.tri([cx2+Math.cos(f0)*wq,ty,cz2+Math.sin(f0)*wq],tip,[cx2+Math.cos(f1)*wq,ty,cz2+Math.sin(f1)*wq],"crystal",1)}}}
  /* rochers flottants */
  var FL=[];for(i=0;i<16;i++){var fa=R()*6.283,fr=48+R()*50,fy=-22+R()*48,s=2+R()*5;FL.push([Math.cos(fa)*fr,fy,Math.sin(fa)*fr,s]);rockMesh(Rk,Math.cos(fa)*fr,fy,Math.sin(fa)*fr,s,s*.7,s*.9,"rock",R,false)}
  var grp=new k.Grp(),fm=bossMat(g,k,{floor:true,rim:0,emis:.75}),rm=bossMat(g,k,{rim:0,emis:1});
  var mf=new k.Mesh(F.geo(k),fm),mr=new k.Mesh(Rk.geo(k),rm);mf.frustumCulled=mr.frustumCulled=false;grp.add(mf);grp.add(mr);grp.position.set(AR.x,AR.y,AR.z);
  /* collision : le sol (en coordonnées monde) */
  var cg=new k.BG(),cp=new Float32Array(CO.length*3);for(i=0;i<CO.length;i++){cp[i*3]=CO[i][0]+AR.x;cp[i*3+1]=CO[i][1]+AR.y;cp[i*3+2]=CO[i][2]+AR.z}
  cg.setAttribute("position",new k.BA(cp,3));cg.computeBoundingBox();
  /* ciel : dôme opaque, éclipse là où se trouve le soleil */
  var sg=new k.BG(),sp=[],si=[],la=24,lo=48;for(i=0;i<=la;i++)for(j=0;j<=lo;j++){var th=i/la*Math.PI,ph2=j/lo*6.283;sp.push(Math.sin(th)*Math.cos(ph2),Math.cos(th),Math.sin(th)*Math.sin(ph2))}
  for(i=0;i<la;i++)for(j=0;j<lo;j++){var a1=i*(lo+1)+j,b1=a1+lo+1;si.push(a1,a1+1,b1,a1+1,b1+1,b1)}
  sg.setAttribute("position",new k.BA(new Float32Array(sp),3));sg.setIndex(new k.BA(new Uint16Array(si),1));
  var skyU={uTime:g.pipe.globals.uTime,uSunDir:g.pipe.globals.uSunDir,uPhase:{value:0},uBolt:{value:0},uK:{value:.62},uA:{value:new k.V3(.015,.006,.04)},uB:{value:new k.V3(.1,.03,.17)},uC:{value:new k.V3(.42,.12,.9)}};
  var skyM=new k.SM({vertexShader:VS_SKY,fragmentShader:FS_SKY,uniforms:skyU,side:1,transparent:true,depthWrite:false,blending:1});
  /* dans la scène transparente : dessiné après le ciel du jeu, seulement devant lui (le brouillard ne le voile pas) */
  var sky=new k.Mesh(sg,skyM);sky.scale.setScalar(800);sky.frustumCulled=false;sky.renderOrder=-10;sky.position.set(AR.x,AR.y,AR.z);sky.updateMatrixWorld(true);grp.updateMatrixWorld(true);
  return{grp:grp,col:cg,tops:TOP,floorMat:fm,rockMat:rm,sky:sky,skyU:skyU,solid:null}}

/* =====================================================================
   8. interface : barre du boss, cartes, bandes cinéma, fondu, grimoire
   ===================================================================== */
var UI=null;
function ui(){if(UI)return UI;var c=document.createElement("style");c.textContent=[
 "#vgBar{position:fixed;left:50%;top:58px;transform:translateX(-50%);width:min(760px,78vw);z-index:46;pointer-events:none;font-family:var(--text,'Jost Variable',sans-serif);color:#fff;text-shadow:0 1px 4px #000,0 0 18px #2a0d4a;opacity:0;transition:opacity .8s}",
 "#vgBar.on{opacity:1}#vgBar .nm{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}",
 "#vgBar .nm b{font-family:var(--display,'Josefin Sans Variable',sans-serif);font-weight:300;font-size:25px;letter-spacing:.32em;text-transform:uppercase;color:#f3e6ff}",
 "#vgBar .nm b i{font-style:normal;font-size:14px;letter-spacing:.14em;text-transform:none;color:#c7a6ff;margin-left:12px}",
 "#vgBar .sub em{font-style:normal;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#e7c27d}",
 "#vgBar .br{position:relative;height:9px;background:#0b0412d9;box-shadow:0 0 0 1px #c9a6ff40,0 0 24px #7a2cff55}",
 "#vgBar .br i,#vgBar .br s{position:absolute;left:0;top:0;bottom:0}#vgBar .br s{background:#f1d5ff77;transition:width 1s ease .35s}",
 "#vgBar .br i{background:linear-gradient(90deg,#3b0f78,#8a3dff 60%,#e3b6ff);box-shadow:0 0 12px #a565ff;transition:width .12s}",
 "#vgBar .br u{position:absolute;top:-4px;bottom:-4px;width:2px;background:#e7c27d;box-shadow:0 0 8px #e7c27d}",
 "#vgBar .sub{display:flex;justify-content:space-between;margin-top:7px;font-size:12.5px;color:#ffffffb8;letter-spacing:.06em}",
 "#vgBar .pips{display:flex;gap:6px;align-items:center}#vgBar .pips span{width:13px;height:13px;transform:rotate(45deg);border:1px solid #e7c27d;background:#0006}#vgBar .pips span.on{background:#e7c27d;box-shadow:0 0 10px #e7c27d}",
 "#vgCard{position:fixed;left:0;right:0;top:34%;z-index:60;text-align:center;pointer-events:none;color:#fff;font-family:var(--display,'Josefin Sans Variable',sans-serif);opacity:0;transition:opacity .9s;text-shadow:0 0 30px #8b3dff,0 2px 6px #000}",
 "#vgCard.on{opacity:1}#vgCard b{display:block;font-weight:200;font-size:clamp(40px,7vw,92px);letter-spacing:.34em;text-indent:.34em}#vgCard span{display:block;margin-top:8px;font-family:var(--text,'Jost Variable',sans-serif);font-size:clamp(15px,1.9vw,22px);letter-spacing:.3em;text-transform:uppercase;color:#e7c27d}",
 "#vgCard small{display:block;margin-top:14px;font-family:var(--text,'Jost Variable',sans-serif);font-size:15px;letter-spacing:.08em;color:#ffffffc0}",
 "#vgLb:before,#vgLb:after{content:'';position:fixed;left:0;right:0;height:0;background:#000;z-index:58;transition:height .8s cubic-bezier(.2,.7,.2,1)}#vgLb:before{top:0}#vgLb:after{bottom:0}#vgLb.on:before,#vgLb.on:after{height:11vh}",
 "#vgFade{position:fixed;inset:0;background:#07020d;z-index:70;opacity:0;pointer-events:none;transition:opacity .6s}#vgFade.on{opacity:1}",
 "#vgPrompt{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:45;pointer-events:none;text-align:center;font-family:var(--text,'Jost Variable',sans-serif);color:#fffffff2;text-shadow:0 1px 3px #000c,0 0 14px #000a;opacity:0;transition:opacity .35s}",
 "#vgPrompt.on{opacity:1}#vgPrompt b{font-family:var(--display,'Josefin Sans Variable',sans-serif);font-weight:300;font-size:18px;letter-spacing:.05em}#vgPrompt b i{font-style:normal;display:inline-block;border:1px solid #c79bff;color:#e2c9ff;padding:0 8px;margin-right:9px;font-size:14px}#vgPrompt small{display:block;font-size:12.5px;color:#ffffffa3;margin-top:3px}",
 "#vgLabel{position:fixed;z-index:30;pointer-events:none;transform:translate(-50%,-100%);text-align:center;white-space:nowrap;font-family:var(--display,'Josefin Sans Variable',sans-serif);color:#f2e6ff;text-shadow:0 0 14px #9b4dff,0 0 4px #000,0 2px 4px #000;opacity:0;transition:opacity .3s}",
 "#vgLabel b{display:block;font-weight:400;font-size:20px;letter-spacing:.28em}#vgLabel span{display:block;font-family:var(--text,'Jost Variable',sans-serif);font-size:11.5px;letter-spacing:.3em;text-transform:uppercase;color:#e7c27d;margin-top:3px}",
 "#vgHint{position:fixed;left:18px;bottom:14px;z-index:46;pointer-events:none;font-family:var(--text,'Jost Variable',sans-serif);font-size:12.5px;color:#ffffffb0;text-shadow:0 1px 3px #000;display:none}#vgHint b{color:#e2c9ff;font-weight:400}#vgHint i{display:inline-block;height:3px;background:#c79bff;vertical-align:middle;margin-left:8px}",
 "#vgMenu{position:fixed;inset:0;z-index:65;display:none;align-items:center;justify-content:center;background:radial-gradient(ellipse at 30% 40%,#2a0b4ae6,#07020df2 70%);font-family:var(--text,'Jost Variable',sans-serif);color:#fff}",
 "#vgMenu.on{display:flex}#vgMenu .box{display:flex;gap:34px;max-width:min(1040px,94vw);max-height:92vh;padding:30px 34px;border:1px solid #c9a6ff45;background:linear-gradient(160deg,#160628ee,#07020bee);box-shadow:0 0 80px #6a1fd055,inset 0 0 60px #2a0b4a88}",
 "#vgMenu .pic{flex:0 0 auto;width:min(330px,32vw);aspect-ratio:520/640;background-size:cover;background-position:center;border:1px solid #e7c27d55;box-shadow:0 0 40px #8b3dff66}",
 "#vgMenu .tx{flex:1;display:flex;flex-direction:column;min-width:0;overflow:auto}#vgMenu .ey{font-size:12px;letter-spacing:.34em;text-transform:uppercase;color:#e7c27d}",
 "#vgMenu h2{margin:8px 0 0;font-family:var(--display,'Josefin Sans Variable',sans-serif);font-weight:200;font-size:clamp(34px,4.4vw,54px);letter-spacing:.24em;color:#f3e6ff;text-shadow:0 0 26px #8b3dff}",
 "#vgMenu h3{margin:2px 0 16px;font-weight:300;font-size:17px;letter-spacing:.12em;color:#c7a6ff}#vgMenu p{margin:0 0 12px;font-size:14.5px;line-height:1.55;color:#ffffffd0}",
 "#vgMenu .warn{border-left:3px solid #ff5c7a;background:#ff2a5512;padding:10px 14px;margin:6px 0 14px;font-size:14px;line-height:1.5;color:#ffd3dc}#vgMenu .warn b{color:#ff8fa5;letter-spacing:.1em}",
 "#vgMenu .sk{display:flex;gap:5px;margin:4px 0 14px;align-items:center;font-size:12.5px;letter-spacing:.2em;text-transform:uppercase;color:#ff8fa5}#vgMenu .sk i{width:16px;height:16px;transform:rotate(45deg);background:#ff3d64;box-shadow:0 0 10px #ff3d64}",
 "#vgMenu .st{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;font-size:13.5px;color:#ffffffb8;margin:0 0 16px}#vgMenu .st b{font-weight:400;color:#fff}",
 "#vgMenu .rd{font-size:13.5px;margin:-6px 0 16px;color:#e7c27d}",
 "#vgMenu .bt{display:flex;gap:12px;margin-top:auto;padding-top:6px}#vgMenu button{font:inherit;font-size:15px;letter-spacing:.14em;text-transform:uppercase;padding:12px 22px;border:1px solid #c79bff;background:#2a0b4a;color:#fff;cursor:pointer}",
 "#vgMenu button.go{background:linear-gradient(90deg,#5a1aa8,#8b3dff);border-color:#e2c9ff;box-shadow:0 0 22px #8b3dff88}#vgMenu button:hover{filter:brightness(1.2)}#vgMenu button.no{background:transparent;border-color:#ffffff44}",
 "@media (max-width:760px){#vgMenu .box{flex-direction:column;overflow:auto}#vgMenu .pic{width:100%;max-height:34vh}}"].join("");
  document.head.appendChild(c);
  function el(id,html){var d=document.createElement("div");d.id=id;if(html)d.innerHTML=html;document.body.appendChild(d);return d}
  UI={bar:el("vgBar",'<div class="nm"><b>'+NAME+'<i>'+TITLE+'</i></b></div><div class="br"><s></s><i></i><u style="left:66%"></u><u style="left:33%"></u></div><div class="sub"><span class="tm"></span><em></em><span class="pips">Brèche&nbsp;<span></span><span></span><span></span></span></div>'),
      card:el("vgCard"),lb:el("vgLb"),fade:el("vgFade"),prompt:el("vgPrompt"),label:el("vgLabel","<b>COMBATTRE LE BOSS FINAL</b><span>Grimoire du défi</span>"),hint:el("vgHint"),menu:el("vgMenu")};
  return UI}
var cardT=0;
function card(big,small,extra,dur){ui();UI.card.innerHTML="<b>"+big+"</b>"+(small?"<span>"+small+"</span>":"")+(extra?"<small>"+extra+"</small>":"");UI.card.classList.add("on");clearTimeout(cardT);cardT=setTimeout(function(){UI.card.classList.remove("on")},(dur||3.2)*1000)}
function banner(t){try{if(window.UVA&&UVA.banner)return UVA.banner(t)}catch(e){}card("",t,"",1.6)}
function fade(on){ui();UI.fade.classList.toggle("on",!!on)}
function fmt(t){t=Math.max(0,Math.floor(t));return Math.floor(t/60)+":"+("0"+t%60).slice(-2)}

/* =====================================================================
   9. le grimoire du défi, près du point de départ
   ===================================================================== */
var GR=null,GS=1.35;
function flatAt(g,x,z){var w=g.world,h0;try{h0=w.floorBelow(x,w.groundHeight(x,z)+6,z,12)}catch(e){return null}if(!isFinite(h0))return null;
  try{if(isFinite(w.waterLevel(x,z)))return null}catch(e){}
  for(var r=1.4;r<=3;r+=1.6)for(var a=0;a<8;a++){var xx=x+Math.cos(a*.785)*r,zz=z+Math.sin(a*.785)*r,h;try{h=w.floorBelow(xx,h0+3,zz,8)}catch(e){return null}if(!isFinite(h)||Math.abs(h-h0)>.3)return null}
  return h0}
function placeGrimoire(g){var sp=(g.sites&&g.sites.spawn)||g.checkpoint||{x:g.player.pos.x,z:g.player.pos.z,yaw:0},yaw=sp.yaw||0,fx=Math.sin(yaw),fz=Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
  var tries=[[10,-5],[10,5],[12,-6],[12,6],[9,0],[14,-4],[14,4],[8,-7],[8,7],[16,0],[6,-8],[6,8],[18,-6],[18,6],[-8,8],[-8,-8]];
  for(var i=0;i<tries.length;i++){var x=sp.x+fx*tries[i][0]+rx*tries[i][1],z=sp.z+fz*tries[i][0]+rz*tries[i][1],y=flatAt(g,x,z);
    if(y===null)continue;try{if(g.people&&g.people.list&&g.people.list.some(function(p){return Math.hypot(p.x-x,p.z-z)<4}))continue}catch(e){}
    return{x:x,y:y,z:z,yaw:Math.atan2(sp.x-x,sp.z-z)}}
  return{x:sp.x+fx*10,y:g.world.groundHeight(sp.x+fx*10,sp.z+fz*10),z:sp.z+fz*10,yaw:yaw+Math.PI}}
function buildGrimoire(g,k,B){var pos=placeGrimoire(g),grp=new k.Grp(),mat=bossMat(g,k,{rim:.08,emis:1});
  var ai=nodeIdx(B,"Altar"),bi=nodeIdx(B,"Grimoire"),alt=new k.Mesh(meshGeo(k,B,B.j.nodes[ai].mesh,false),mat),book=new k.Mesh(meshGeo(k,B,B.j.nodes[bi].mesh,false),mat),bn=B.j.nodes[bi];
  alt.frustumCulled=book.frustumCulled=false;if(bn.translation)book.position.fromArray(bn.translation);if(bn.rotation)book.quaternion.fromArray(bn.rotation);
  grp.add(alt);grp.add(book);grp.position.set(pos.x,pos.y,pos.z);grp.rotation.y=pos.yaw;grp.scale.setScalar(GS);g.pipe.scene.add(grp);grp.updateMatrixWorld(true);
  try{var Sh=g.pipe.shadows,dm=Sh.constructor.depthMaterial();Sh.addCaster(alt,dm,{dynamic:true});Sh.addCaster(book,dm,{dynamic:true})}catch(e){}
  /* collision : dais, stèle et menhirs */
  try{var cp=[],cs=Math.cos(pos.yaw),sn=Math.sin(pos.yaw),W=function(lx,ly,lz){lx*=GS;ly*=GS;lz*=GS;cp.push(pos.x+lx*cs+lz*sn,pos.y+ly,pos.z-lx*sn+lz*cs)};
    var box=function(x0,x1,y0,y1,z0,z1){var c=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],f=[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]];
      f.forEach(function(q){[0,1,2,0,2,3].forEach(function(t){var v=c[q[t]];W(v[0],v[1],v[2])})})};
    box(-.72,.72,0,1.45,-.52,.52);box(-1.85,-1.25,0,2.1,.25,.85);box(1.25,1.85,0,2.1,.25,.85);
    var cg=new k.BG();cg.setAttribute("position",new k.BA(new Float32Array(cp),3));cg.computeBoundingBox();g.world.addGeometry(cg);var colSolid=g.world.solids[g.world.solids.length-1]}catch(e){console.warn("vaelgrim collision",e)}
  var fx=new Sprites(k,g,90);g.pipe.sceneT.add(fx.mesh);
  GR={x:pos.x,y:pos.y,z:pos.z,yaw:pos.yaw,grp:grp,book:book,alt:alt,b0:book.position.clone(),mat:mat,fx:fx,t:0,near:false,em:0,solid:typeof colSolid!=="undefined"?colSolid:null};
  GR.ret={x:pos.x+Math.sin(pos.yaw)*4.8,y:pos.y+.3,z:pos.z+Math.cos(pos.yaw)*4.8,yaw:pos.yaw+Math.PI}}
function grimoireFrame(g,dt){if(!GR)return;GR.t+=dt;var t=GR.t,p=g.player.pos,d=Math.hypot(p.x-GR.x,p.z-GR.z),vis=!F&&d<260&&!g.cine;GR.grp.visible=vis;GR.fx.mesh.visible=vis;if(!vis){GR.near=false;promptUi(null);labelUi(null,0);return}
  GR.book.position.y=GR.b0.y+.12+Math.sin(t*1.3)*.06;GR.book.rotation.z=Math.sin(t*.7)*.03;GR.book.updateMatrixWorld(true);
  GR.mat.uniforms.uPower.value=1+.25*Math.sin(t*2.1);
  /* flammes violettes et or : cristaux, livre, cercle de runes */
  var cs=Math.cos(GR.yaw),sn=Math.sin(GR.yaw),W=function(lx,ly,lz){lx*=GS;ly*=GS;lz*=GS;return[GR.x+lx*cs+lz*sn,GR.y+ly,GR.z-lx*sn+lz*cs]};
  GR.em+=dt*(d<80?60:12);while(GR.em>1){GR.em--;var r=Math.random();
    if(r<.35){var a=Math.random()*6.283,rr=1.9+Math.random()*.5,q=W(Math.cos(a)*rr,.2,Math.sin(a)*rr);GR.fx.add(q[0],q[1],q[2],{s:.32+Math.random()*.3,life:.7,vy:1.2,k:.8})}
    else if(r<.6){var q2=W((Math.random()-.5)*.6,1.55+Math.sin(t*1.3)*.06,(Math.random()-.5)*.4);GR.fx.add(q2[0],q2[1],q2[2],{s:.18+Math.random()*.2,life:.9,vy:.9,k:.9,gold:Math.random()<.5})}
    else if(r<.85){var a2=t*.8+Math.random()*6.283,q3=W(Math.cos(a2)*1.1,2.05+Math.sin(a2*3+t)*.15,Math.sin(a2)*1.1);GR.fx.add(q3[0],q3[1],q3[2],{s:.16,life:.6,vy:.3,k:1,gold:true})}
    else{var sd=Math.random()<.5?-1:1,q4=W(sd*(1.35+Math.random()*.3),.9+Math.random()*.6,.4+Math.random()*.3);GR.fx.add(q4[0],q4[1],q4[2],{s:.3,life:.6,vy:1.4,k:.8})}}
  GR.fx.step(dt);
  if(d<60&&Math.random()<dt*6){var q5=W((Math.random()-.5)*.8,1.6,(Math.random()-.5)*.6);g.particles.spawn(q5[0],q5[1],q5[2],{vel:[(Math.random()-.5)*.4,.7+Math.random()*.6,(Math.random()-.5)*.4],life:1.6,size:.05,color:Math.random()<.5?[3.4,1.3,7]:[5,3.6,1.4],drag:.5})}
  /* étiquette et invite */
  var ok=g.state==="playing"&&!g.cine&&!F&&!MENU;labelUi(ok&&d<45?[GR.x,GR.y+3.05*GS,GR.z]:null,1-sm((d-30)/15));
  GR.near=ok&&d<5.2&&Math.abs(g.player.pos.y-GR.y)<3;
  promptUi(GR.near?'<b><i>E</i>Ouvrir le grimoire du défi</b><small>'+NAME+', '+TITLE+' — boss final</small>':null)}
function promptUi(h){ui();if(h){if(UI.prompt.innerHTML!==h)UI.prompt.innerHTML=h;UI.prompt.classList.add("on")}else UI.prompt.classList.remove("on")}
var _lv=null;
function labelUi(p,op){ui();var g=G();if(!p||!g){UI.label.style.opacity=0;return}_lv=_lv||new K.V3();_lv.set(p[0],p[1],p[2]).project(g.pipe.camera);
  if(_lv.z>1||Math.abs(_lv.x)>1.2||Math.abs(_lv.y)>1.2){UI.label.style.opacity=0;return}
  UI.label.style.left=((_lv.x*.5+.5)*innerWidth).toFixed(1)+"px";UI.label.style.top=((-_lv.y*.5+.5)*innerHeight).toFixed(1)+"px";UI.label.style.opacity=cl(op,0,1).toFixed(2)}

/* ---------- le menu du grimoire ---------- */
var MENU=false,inputWas=true;
function heroStats(g){var p=g.player,L=1;try{L=g.prog.lvl||1}catch(e){}return{lvl:L,hp:Math.round(p.healthMax),pow:p.power||1}}
function verdict(s){var sc=(s.lvl/30)+(s.hp/320)+(s.pow/2.6);return sc>2.6?["Tu as une vraie chance. Ne relâche jamais ta garde.","#9be7a8"]:sc>1.9?["Combat très difficile : il te faudra des esquives parfaites.","#e7c27d"]:["Tu n'es pas prêt : il te terrassera en deux ou trois coups.","#ff8fa5"]}
function openMenu(){var g=G();if(!g||MENU||F)return;ui();MENU=true;var s=heroStats(g),v=verdict(s),img=document.getElementById("fVaelgrimImg"),src=img?img.textContent.replace(/\s+/g,""):"";
  UI.menu.innerHTML='<div class="box"><div class="pic" style="background-image:url(data:image/webp;base64,'+src+')"></div><div class="tx">'+
   '<div class="ey">Grimoire du défi · boss final</div><h2>'+NAME.toUpperCase()+'</h2><h3>'+TITLE+' — roi déchu de la Vallée</h3>'+
   '<p>Avant le Silence, il gardait la Couronne. Quand la nuit sans vent est tombée, il a refusé de se taire : sa voix a brûlé jusqu\'à devenir une flamme violette qui ne chante plus, mais qui dévore. Il t\'attend seul, au-dessus des nuages, sur les ruines d\'une arène suspendue.</p>'+
   '<div class="sk">Menace <i></i><i></i><i></i><i></i><i></i> extrême</div>'+
   '<div class="warn"><b>AVERTISSEMENT</b><br>Ce combat est un défi de fin de jeu, ouvert à tout moment. Ses coups brisent un héros débutant en quelques instants, il résiste à tes attaques et sa puissance grandit en trois phases. Seules de grandes améliorations (niveau, vie, arme de l\'Atelier, potions) et des esquives parfaites te donneront une chance.</div>'+
   '<div class="st"><span>Ton niveau</span><b>'+s.lvl+'</b><span>Ta vie</span><b>'+s.hp+'</b><span>Ta puissance</span><b>× '+s.pow.toFixed(2)+'</b><span>Conseillé</span><b>niveau 25+, vie 250+, arme forgée</b>'+
   '<span>Tentatives</span><b>'+ST.tries+(ST.wins?' · victoires '+ST.wins+' · record '+fmt(ST.best):' · meilleure : '+Math.round(ST.low)+' % de vie restante au boss')+'</b></div>'+
   '<div class="rd" style="color:'+v[1]+'">'+v[0]+'</div>'+
   '<p style="font-size:13px;color:#ffffff99">Esquive (C) au dernier moment pour remplir la <b style="color:#e7c27d">Brèche</b> : trois esquives parfaites le mettent à genoux. Ses coups au sol laissent l\'épée plantée : frappe à ce moment-là. Maintiens Retour arrière pour abandonner.</p>'+
   '<div class="bt"><button class="go" data-a="go">Affronter '+NAME+'</button><button class="no" data-a="no">Fermer</button></div></div></div>';
  UI.menu.classList.add("on");inputWas=g.input.enabled;g.input.enabled=false;if(g.state==="playing")g.state="paused";try{g.input.unlockPointer()}catch(e){}snd("wake",.5,.7,.8);snd("spire_tune",.35,.5,.9)}
function closeMenu(go){var g=G();if(!MENU)return;MENU=false;UI.menu.classList.remove("on");if(g&&g.state==="paused"){try{g.resume()}catch(e){}}if(g&&g.state==="playing"){g.input.enabled=true;try{g.input.lockPointer()}catch(e){}}if(go)startFight()}
document.addEventListener("click",function(e){if(DEAD)return;var b=e.target&&e.target.closest&&e.target.closest("#vgMenu [data-a]");if(!b)return;e.preventDefault();e.stopPropagation();closeMenu(b.getAttribute("data-a")==="go")},true);

/* =====================================================================
   10. le combat
   ===================================================================== */
var F=null,ARN=null,FX=null,MK=null,AUR=null,BIG=1e7,FREEZE=false,NOAI=false;
var PH=[{n:"I — Domination",sp:1,cd:1.15,mv:3.6,emit:45,col:[[1.6,.45,4.2],[4.5,2.6,7]],burn:0,shell:.5},
        {n:"II — Éveil de la Flamme",sp:1.14,cd:.8,mv:4.3,emit:75,col:[[2.6,.35,4.6],[6,2.4,7.5]],burn:.6,shell:.75},
        {n:"III — Puissance absolue",sp:1.28,cd:.55,mv:5.1,emit:110,col:[[3.4,.5,5.6],[7.5,4.5,9]],burn:1.2,shell:1.05}];
function lvlK(g){var L=1;try{L=g.prog.lvl||1}catch(e){}return Math.min(1,.4+.6*(L-1)/20)}
function floorY(){return AR.y}
/* dégâts au héros : les monstres de la Vallée frappent moins fort au début, pas lui */
function hurt(n,fx,fz,tag){var g=G(),p=g.player;if(p.state==="dead"||!F||F.mode!=="fight")return false;var inv=p.invulnerable>0,roll=p.state==="roll";
  var r=false;try{r=p.damage(Math.round(n/Math.sqrt(lvlK(g))),new K.V3(fx,p.pos.y,fz))}catch(e){}
  if(F.dbg)F.dbg.push((tag||(F.atk&&F.atk.n)||'?')+':'+n+(r?'!':roll?'~':'-'));
  if(!r&&roll&&!inv){F.brk=Math.min(3,F.brk+1);F.perf++;snd("spire_tune",.5,1.4,.5);g.particles.burst(p.pos.x,p.pos.y+1,p.pos.z,24,{speed:5,life:.5,size:.06,color:[5,3.6,1.4],drag:2.5});banner("Esquive parfaite · Brèche "+F.brk+" / 3")}
  if(r){F.taken++;try{g.rig.addShake(.35)}catch(e){}}
  return r}
function pd(){var p=G().player;return{x:p.pos.x,z:p.pos.z,y:p.pos.y-floorY(),d:Math.hypot(p.pos.x-F.x,p.pos.z-F.z)}}
function inCircle(x,z,r,hmax){var q=pd(),p=G().player;return Math.hypot(p.pos.x-x,p.pos.z-z)<r&&q.y<(hmax||3.5)}
function inSector(x,z,dir,R,half,hmax){var p=G().player,dx=p.pos.x-x,dz=p.pos.z-z,d=Math.hypot(dx,dz);if(d>R||(p.pos.y-floorY())>(hmax||3.5))return false;if(d<1.5)return true;return Math.abs(wa(Math.atan2(dx,dz)-dir))<half}
function segDist(px,pz,ax,az,bx,bz){var vx=bx-ax,vz=bz-az,l=vx*vx+vz*vz||1,t=cl(((px-ax)*vx+(pz-az)*vz)/l,0,1);return Math.hypot(px-ax-vx*t,pz-az-vz*t)}
function face(dt,rate){var p=G().player,want=Math.atan2(p.pos.x-F.x,p.pos.z-F.z),d=wa(want-F.yaw),m=rate*dt;F.yaw+=cl(d,-m,m);return Math.abs(d)}
function fwd(){return[Math.sin(F.yaw),Math.cos(F.yaw)]}
function clampArena(){var dx=F.x-AR.x,dz=F.z-AR.z,d=Math.hypot(dx,dz),m=AR.r-2.5;if(d>m){F.x=AR.x+dx/d*m;F.z=AR.z+dz/d*m}}
function shake(v){try{G().rig.addShake(v)}catch(e){}}
function flash(v){var g=G();g.flash=Math.max(g.flash||0,v)}
function wave(x,z,o){try{G().vfx.wave(x,floorY()+.1,z,o)}catch(e){}}
/* effets d'impact */
function slamFX(x,z,s){var g=G(),y=floorY();s=s||1;shake(.55*s);flash(.22*s);snd("slam",1,.38,0);snd("shatter_big",.7,.45,0);
  for(var i=0;i<3;i++)wave(x,z,{r0:.6,r1:(4+i*3)*s,life:.6+i*.15,strength:1.6,width:.16,color:PH[F.ph].col[0],delay:i*.07});
  g.particles.burst(x,y+.3,z,Math.round(60*s),{speed:9*s,life:.9,size:.13,color:[2.2,1.1,4.4],gravity:8,drag:1.3,up:4});
  for(i=0;i<Math.round(16*s);i++){var a=Math.random()*6.283,r=Math.random()*3*s;FX.add(x+Math.cos(a)*r,y,z+Math.sin(a)*r,{s:.9+Math.random()*1.1*s,life:.5+Math.random()*.35,vy:3+Math.random()*3,vx:Math.cos(a)*2,vz:Math.sin(a)*2,k:.9})}}
function pillar(x,z,h){var y=floorY();for(var i=0;i<5;i++)FX.add(x+(Math.random()-.5)*1.2,y+i*h*.13,z+(Math.random()-.5)*1.2,{s:1.1+Math.random()*1.0,life:.5+Math.random()*.3,vy:5+Math.random()*4,k:1})}
/* ----- dangers indépendants du boss (vagues, météores, lignes, ondes) ----- */
var HZ=[];
function hzStep(dt){for(var i=HZ.length-1;i>=0;i--){if(HZ[i].f(dt)===false)HZ.splice(i,1)}}
function shockRing(x,z,r0,r1,dur,dmg){var h={t:0,hit:false},y=floorY();wave(x,z,{r0:r0,r1:r1,life:dur,strength:1.5,width:.2,color:PH[F.ph].col[1]});
  h.f=function(dt){h.t+=dt;var k=h.t/dur,r=r0+(r1-r0)*k;if(k>1)return false;for(var j=0;j<10;j++){var a=Math.random()*6.283;FX.add(x+Math.cos(a)*r,y,z+Math.sin(a)*r,{s:.7+Math.random()*.6,life:.35,vy:2.5,k:1})}
    var q=pd(),pp=G().player;if(!h.hit&&Math.abs(Math.hypot(pp.pos.x-x,pp.pos.z-z)-r)<1.1&&q.y<.75){h.hit=true;hurt(dmg,x,z)}};HZ.push(h)}
function crescent(x,z,dir,half,speed,dmg,delay){var h={t:-(delay||0),hit:false,r:2,y:floorY()};
  h.f=function(dt){h.t+=dt;if(h.t<0)return;h.r+=speed*dt;if(h.r>AR.R+6)return false;var n=14;
    for(var j=0;j<n;j++){var a=dir+(j/(n-1)*2-1)*half;FX.add(x+Math.sin(a)*h.r,h.y+.1,z+Math.cos(a)*h.r,{s:1.1+(1-Math.abs(j/(n-1)*2-1))*1.1,life:.22,vy:2,k:1.3})}
    var pp=G().player,dx=pp.pos.x-x,dz=pp.pos.z-z,d=Math.hypot(dx,dz);
    if(!h.hit&&Math.abs(d-h.r)<1.2&&Math.abs(wa(Math.atan2(dx,dz)-dir))<half+.08&&(pp.pos.y-h.y)<1.25){h.hit=true;hurt(dmg,x,z)}};HZ.push(h)}
function meteor(x,z,T,r,dmg){var h={t:0},y=floorY(),m=MK.add({kind:0,x:x,y:y,z:z,r:r,T:T,col:[5,.8,1.6]});
  h.f=function(dt){h.t+=dt;var k=(h.t-(T-.7))/.7;if(k>0&&k<1){var hy=y+26*(1-k);for(var j=0;j<3;j++)FX.add(x+(Math.random()-.5)*.8,hy+j*.8,z+(Math.random()-.5)*.8,{s:1.6,life:.18,vy:-2,k:1.5});
      G().particles.spawn(x,hy,z,{life:.25,size:.35,color:[2,.6,4],streak:.4})}
    if(h.t>=T){slamFX(x,z,.55);pillar(x,z,6);if(inCircle(x,z,r,2.6))hurt(dmg,x,z);return false}};HZ.push(h)}
function flameLine(ox,oz,dir,len,t0,speed,dmg){var h={t:0,hit:false,last:0},y=floorY(),sx=Math.sin(dir),sz=Math.cos(dir);MK.add({kind:1,x:ox,y:y,z:oz,dir:dir,len:len,w:3,T:t0+len/speed,hold:.2,col:[5,.9,1.8]});
  h.f=function(dt){h.t+=dt;var fr=(h.t-t0)*speed;if(fr<0)return;if(fr>len+2)return false;
    while(h.last<Math.min(fr,len)){h.last+=1.6;pillar(ox+sx*h.last,oz+sz*h.last,5);if(Math.random()<.35)wave(ox+sx*h.last,oz+sz*h.last,{r0:.3,r1:2.4,life:.4,strength:1.2,width:.12,color:PH[F.ph].col[1]})}
    var pp=G().player,px=pp.pos.x-ox,pz=pp.pos.z-oz,along=px*sx+pz*sz,lat=Math.abs(px*sz-pz*sx);
    if(!h.hit&&along>0&&along<len&&lat<1.6&&Math.abs(along-fr)<2.2&&(pp.pos.y-y)<2.4){h.hit=true;hurt(dmg,ox+sx*along,oz+sz*along)}};HZ.push(h)}
/* ----- les attaques (temps = temps de l'animation Blender, en secondes) ----- */
function ev(a,k,t){if(a.tc>=t&&!a.d[k]){a.d[k]=1;return true}return false}
function push(a,t0,t1,D,dir,dt){if(a.tc>=t0&&a.tc<=t1&&(dir!=null||pd().d>4.6)){var s=D*dt*a.sp/(t1-t0),f=dir!=null?[Math.sin(dir),Math.cos(dir)]:fwd();F.x+=f[0]*s;F.z+=f[1]*s;clampArena()}}
function mark(a,o){var m=MK.add(o);a.m.push(m);return m}
function rT(a,tImpact){return Math.max(.12,(tImpact-a.tc)/a.sp)}
var ATK={
 combo:{clip:"Combo",run:function(a,dt){var f=fwd(),y=floorY(),tc=a.tc;
   if(tc<.3||(tc>.62&&tc<1.25)||(tc>1.6&&tc<2.15))face(dt,3*a.sp);
   if(ev(a,"m1",.04))mark(a,{kind:2,x:F.x,y:y,z:F.z,r:8.6,dir:F.yaw,ang:1.25,T:rT(a,.5)});
   push(a,.33,.55,1.6,null,dt);
   if(ev(a,"h1",.5)){snd("whoosh",1,.45);if(inSector(F.x,F.z,F.yaw,8.6,1.3))hurt(52,F.x,F.z)}
   if(ev(a,"m2",1.02))mark(a,{kind:2,x:F.x,y:y,z:F.z,r:8.6,dir:F.yaw,ang:1.75,T:rT(a,1.47)});
   push(a,1.32,1.5,1.2,null,dt);
   if(ev(a,"h2",1.47)){snd("whoosh",1,.4);if(inSector(F.x,F.z,F.yaw,8.6,1.8))hurt(52,F.x,F.z)}
   if(ev(a,"m3",1.8)){a.sx=F.x+f[0]*6.4;a.sz=F.z+f[1]*6.4;mark(a,{kind:0,x:a.sx,y:y,z:a.sz,r:4.5,T:rT(a,2.4)})}
   if(a.d.m3&&a.tc<2.4){a.sx=F.x+f[0]*6.4;a.sz=F.z+f[1]*6.4;a.m[a.m.length-1].x=a.sx;a.m[a.m.length-1].z=a.sz}
   push(a,2.22,2.4,1.5,null,dt);
   if(ev(a,"h3",2.4)){slamFX(a.sx,a.sz,1.1);if(inCircle(a.sx,a.sz,4.5))hurt(80,a.sx,a.sz);shockRing(a.sx,a.sz,4.5,15,.8,30);
     if(F.ph>0){var p=G().player;flameLine(a.sx,a.sz,Math.atan2(p.pos.x-a.sx,p.pos.z-a.sz),22,.35,24,48)}}}},
 spin:{clip:"Spin",run:function(a,dt){var y=floorY();if(a.tc<.6)face(dt,2.6*a.sp);
   if(ev(a,"m",.04))mark(a,{kind:0,x:F.x,y:y,z:F.z,r:8.8,T:rT(a,.75),hold:.65/a.sp});
   if(a.m[0]){a.m[0].x=F.x;a.m[0].z=F.z}
   if(a.tc>.75&&a.tc<1.42){if(F.ph>0){var p=G().player,dx=p.pos.x-F.x,dz=p.pos.z-F.z,d=Math.hypot(dx,dz)||1;if(d>3){F.x+=dx/d*3.4*dt;F.z+=dz/d*3.4*dt;clampArena()}}
     if(!a.hit&&inCircle(F.x,F.z,8.8,3)){a.hit=1;hurt(68,F.x,F.z)}if(ev(a,"s",.78)){snd("whoosh",1,.35);snd("wake",.6,.6,.3)}}}},
 thrust:{clip:"Thrust",run:function(a,dt){var y=floorY();
   if(a.tc<.42){face(dt,3.2*a.sp);a.dir=F.yaw}
   if(ev(a,"m",.04))a.ln=mark(a,{kind:1,x:F.x,y:y,z:F.z,dir:F.yaw,len:15,w:3.8,T:rT(a,.55)});
   if(a.ln&&a.tc<.42){a.ln.x=F.x;a.ln.z=F.z;a.ln.dir=F.yaw}
   if(a.tc>=.53&&a.tc<=.8){var x0=F.x,z0=F.z;push(a,.53,.8,12.5,a.dir,dt);var p=G().player;
     if(!a.hit&&segDist(p.pos.x,p.pos.z,x0,z0,F.x,F.z)<2.5&&(p.pos.y-y)<3){a.hit=1;hurt(76,F.x,F.z)}
     for(var j=0;j<4;j++)FX.add(F.x+(Math.random()-.5)*2,y,F.z+(Math.random()-.5)*2,{s:1.2,life:.4,vy:2.5,k:1.1})}
   if(ev(a,"s",.53)){snd("wake",.8,.55,0);snd("whoosh",1,.3)}}},
 leap:{clip:"Leap",run:function(a,dt){var y=floorY();if(a.tc<.5)face(dt,2.6*a.sp);
   if(ev(a,"t",.5)){var p=G().player,dx=p.pos.x-AR.x,dz=p.pos.z-AR.z,d=Math.hypot(dx,dz),m=AR.r-4;a.tx=d>m?AR.x+dx/d*m:p.pos.x;a.tz=d>m?AR.z+dz/d*m:p.pos.z;a.sx=F.x;a.sz=F.z;
     mark(a,{kind:0,x:a.tx,y:y,z:a.tz,r:6.6,T:rT(a,1.87)});snd("wake",.7,.5,.4)}
   if(a.d.t&&a.tc>=.55&&a.tc<=1.85){var k=sm((a.tc-.55)/1.3);F.x=lerp(a.sx,a.tx,k);F.z=lerp(a.sz,a.tz,k);var want=Math.atan2(a.tx-a.sx,a.tz-a.sz);F.yaw+=wa(want-F.yaw)*Math.min(1,dt*6)}
   if(ev(a,"h",1.87)){slamFX(a.tx,a.tz,1.7);pillar(a.tx,a.tz,9);if(inCircle(a.tx,a.tz,6.6))hurt(92,a.tx,a.tz);shockRing(a.tx,a.tz,6.6,19,.95,34);
     F.vulnUntil=F.T+.8/a.sp;F.vulnK=1.6;flash(.35)}}},
 slash:{clip:"Slash",run:function(a,dt){var y=floorY();if(a.tc<.62)face(dt,3*a.sp);
   if(ev(a,"m",.16))mark(a,{kind:2,x:F.x,y:y,z:F.z,r:12,dir:F.yaw,ang:F.ph?1.15:.62,T:rT(a,.73)});
   if(ev(a,"r",.73)){snd("whoosh",1,.3);snd("wake",.7,.7,.2);var D=F.ph===0?[0]:F.ph===1?[-.45,0,.45]:[-.9,-.45,0,.45,.9],hf=F.ph===0?.55:.26;
     D.forEach(function(o){crescent(F.x,F.z,F.yaw+o,hf,21,48,0)});if(F.ph===2)[-.67,-.22,.22,.67].forEach(function(o){crescent(F.x,F.z,F.yaw+o,.24,24,44,.42)})}}},
 raise:{clip:"Raise",run:function(a,dt){if(a.tc<.5)face(dt,2.4*a.sp);
   if(ev(a,"go",.55)){snd("pulse",1,.4,.9);snd("wake",.8,.45,.9);flash(.25);F.bolt=1;var p=G().player,N=F.ph===2?12:8;
     for(var i=0;i<N;i++){var x,z;if(i===0){x=p.pos.x;z=p.pos.z}else{var an=Math.random()*6.283,r=4+Math.random()*8;x=p.pos.x+Math.cos(an)*r;z=p.pos.z+Math.sin(an)*r;var dx=x-AR.x,dz=z-AR.z,d=Math.hypot(dx,dz);if(d>AR.r-2){x=AR.x+dx/d*(AR.r-2);z=AR.z+dz/d*(AR.r-2)}}
       meteor(x,z,1.0+i*.21,3.4,48)}}}},
 plant:{clip:"Plant",run:function(a,dt){if(a.tc<.3)face(dt,2.8*a.sp);
   if(ev(a,"l",.12)){var p=G().player,b=Math.atan2(p.pos.x-F.x,p.pos.z-F.z),N=F.ph===2?6:4;for(var i=0;i<N;i++)flameLine(F.x,F.z,b+i/N*6.283,30,rT(a,.72),20,58)}
   if(ev(a,"h",.72)){var f=fwd();slamFX(F.x+f[0]*2.4,F.z+f[1]*2.4,.9);F.vulnUntil=F.T+1/a.sp;F.vulnK=1.3}}},
 ult:{clip:"Raise",speed:.45,keep:function(a){return !a.d.b},run:function(a,dt){var y=floorY(),g=G();
   if(ev(a,"tp",0)){slamFX(F.x,F.z,.6);F.x=AR.x;F.z=AR.z-1;F.dis=1;slamFX(F.x,F.z,.9);card("NÉANT ABSOLU","Trouve un cercle d'or","",2.6);snd("spire_tune",1,.3,1)}
   if(ev(a,"z",.1)){a.safe=[];var a0=Math.random()*6.283;for(var i=0;i<3;i++){var an=a0+i*2.094+(Math.random()-.5)*.6,r=11+Math.random()*12;a.safe.push([AR.x+Math.cos(an)*r,AR.z+Math.sin(an)*r])}
     a.big=mark(a,{kind:4,x:AR.x,y:y,z:AR.z,r:AR.R,T:4.3,col:[5,.5,1.8]});a.safe.forEach(function(s,i){MK.safe[i].set(s[0],s[1],3.7);mark(a,{kind:3,x:s[0],y:y+.01,z:s[1],r:3.7,T:4.3,col:[6,4.4,1.3]})})}
   if(a.d.z&&!a.d.b){a.w=(a.w||0)+dt;F.bolt=Math.max(F.bolt,Math.random()<dt*3?1:0);shake(.02+a.w*.012);for(var j=0;j<3;j++){var an2=Math.random()*6.283,r2=Math.random()*AR.r;FX.add(AR.x+Math.cos(an2)*r2,y,AR.z+Math.sin(an2)*r2,{s:.5+Math.random(),life:.5,vy:2,k:.8})}
     if(a.w>=4.3){a.d.b=1;var p=g.player,safe=a.safe.some(function(s){return Math.hypot(p.pos.x-s[0],p.pos.z-s[1])<3.9});flash(.9);shake(1);snd("shatter_big",1,.3,0);snd("slam",1,.3,0);
       for(var q=0;q<40;q++){var an3=Math.random()*6.283,r3=Math.random()*AR.r;pillar(AR.x+Math.cos(an3)*r3,AR.z+Math.sin(an3)*r3,10)}
       for(q=0;q<4;q++)wave(AR.x,AR.z,{r0:2,r1:AR.R+q*4,life:1+q*.2,strength:1.8,width:.2,color:PH[2].col[1],delay:q*.1});
       if(!safe)hurt(125,F.x,F.z);F.ultT=34;F.next="rest";MK.safe.forEach(function(v){v.set(0,0,0)})}}}},
 rest:{clip:"Stagger",t0:.25,run:function(a,dt){if(ev(a,"v",.3)){F.vulnUntil=F.T+2.6;F.vulnK=1.6;banner(NAME+" reprend son souffle — frappe !")}}},
 stagger:{clip:"Stagger",run:function(a,dt){if(ev(a,"v",.25)){F.stag=1;F.brk=0;card("BRÈCHE",NAME+" est à genoux — frappe !","",2.2);snd("block",1,.5,.5);flash(.3)}if(a.tc>3.1)F.stag=0}},
 phase:{clip:"Phase",run:function(a,dt){F.inv=1;if(a.tc<1.9){shake(.03);if(Math.random()<dt*20)pillar(F.x+(Math.random()-.5)*6,F.z+(Math.random()-.5)*6,4)}
   if(ev(a,"b",2.45)){F.ph=a.to;applyPhase();slamFX(F.x,F.z,2);shockRing(F.x,F.z,2,17,.85,22);flash(.6);F.bolt=1;card(["","PHASE II","PHASE III"][a.to],PH[a.to].n.split("— ")[1],"",3);snd("spire_tune",1,.35,1);snd("pulse",1,.3,1)}}}
};
function startAtk(n,o){var d=ATK[n];if(!d)return;var sp=(d.speed||1)*PH[F.ph].sp;if(n==="stagger"||n==="rest"||n==="phase"||n==="ult")sp=d.speed||1;
  F.atk={n:n,def:d,tc:d.t0||0,sp:sp,d:{},m:[],to:o&&o.to};F.last=n;if(F.dbg)F.dbg.push('>'+n+'@'+F.T.toFixed(1));play(d.clip,{speed:sp,fade:.18,t0:d.t0||0})}
function endAtk(interrupt){var a=F.atk;if(!a)return;if(a.n==="ult"&&F.ultT<5)F.ultT=34;if(interrupt)a.m.forEach(function(m){m.dead=1});if(a.n==="phase")F.inv=0;if(a.n==="stagger")F.stag=0;F.atk=null;
  F.cd=(a.n==="phase"?.8:a.n==="stagger"||a.n==="rest"?.4:1.25)*PH[F.ph].cd*(.8+Math.random()*.4);
  if(F.ph===2&&!interrupt&&(a.n==="combo"||a.n==="slash")&&Math.random()<.45){F.cd=0;F.next=a.n==="combo"?"spin":"leap"}
  if(F.next==="rest")F.cd=0}
function choose(){var q=pd(),d=q.d,P=F.ph,L=[];function add(n,w){for(var i=0;i<w;i++)L.push(n)}
  if(P===2&&F.ultT<=0)return"ult";
  if(d<9.5){add("combo",3);add("spin",2+P);add("thrust",1);if(P>0)add("plant",2)}
  else if(d<18){add("thrust",3);add("leap",2);add("slash",2+P);if(P>0){add("raise",2);add("plant",1)}}
  else{add("leap",3);add("slash",3);if(P>0)add("raise",3)}
  var L2=L.filter(function(n){return n!==F.last});if(L2.length)L=L2;return L[Math.floor(Math.random()*L.length)]}
function applyPhase(){var P=PH[F.ph],U=M.mat.uniforms;U.uFlameA.value.set(P.col[0][0],P.col[0][1],P.col[0][2]);U.uFlameB.value.set(P.col[1][0],P.col[1][1],P.col[1][2]);
  U.uBurn.value=P.burn;M.shellMat.uniforms.uPower.value=P.shell;if(ARN){ARN.skyU.uPhase.value=F.ph/2;ARN.floorMat.uniforms.uFlameA.value.copy(U.uFlameA.value);ARN.rockMat.uniforms.uFlameA.value.copy(U.uFlameA.value)}}

/* ----- préparation : modèle, effets, arène ----- */
var READY=false,LOADING=null;
function prepare(){if(READY)return Promise.resolve(true);if(LOADING)return LOADING;var g=G();if(!g||!kit())return Promise.resolve(false);
  LOADING=loadGLB().then(function(B){var k=kit();if(!k)return false;
    if(!M)M=buildBoss(g,k,B);if(!GR)buildGrimoire(g,k,B);
    if(!FX){FX=new Sprites(k,g,520);FX.mat.uniforms.uFlameA=M.mat.uniforms.uFlameA;FX.mat.uniforms.uFlameB=M.mat.uniforms.uFlameB}
    if(!MK)MK=new Marks(k,g,48);
    if(!AUR){var ag=new k.BG();ag.setAttribute("position",new k.BA(new Float32Array([-1,0,-1,1,0,-1,1,0,1,-1,0,1]),3));ag.setAttribute("aUv",new k.BA(new Float32Array([0,0,1,0,1,1,0,1]),2));
      ag.setAttribute("aMk",new k.BA(new Float32Array(16),4));ag.setAttribute("aCol",new k.BA(new Float32Array(12),3));ag.setIndex(new k.BA(new Uint16Array([0,2,1,0,3,2]),1));
      AUR=new k.Mesh(ag,addMat(k,VS_MK,FS_AUR,{uTime:g.pipe.globals.uTime,uPower:{value:1},uFlameA:M.mat.uniforms.uFlameA,uFlameB:M.mat.uniforms.uFlameB}));AUR.frustumCulled=false;AUR.renderOrder=3}
    READY=true;return true}).catch(function(e){console.warn("Vaelgrim :",e);LOADING=null;return false});
  return LOADING}
function show(on){var g=G(),p=g.pipe,Sh=p.shadows;
  if(on){if(!ARN)ARN=buildArena(g,K);p.scene.add(ARN.grp);p.sceneT.add(ARN.sky);if(!ARN.solid){g.world.addGeometry(ARN.col);ARN.solid=g.world.solids[g.world.solids.length-1]}
    p.scene.add(M.holder);p.scene.add(M.mesh);p.sceneT.add(M.shell);p.sceneT.add(FX.mesh);p.sceneT.add(MK.mesh);p.sceneT.add(AUR);M.shards.forEach(function(s){p.scene.add(s.m)});
    Sh.scene.add(M.twin);Sh.twins.push([M.mesh,M.twin])}
  else{[ARN&&ARN.grp,ARN&&ARN.sky,M.holder,M.mesh,M.shell,FX.mesh,MK.mesh,AUR].forEach(function(o){if(o&&o.parent)o.parent.remove(o)});M.shards.forEach(function(s){if(s.m.parent)s.m.parent.remove(s.m)});
    if(M.twin.parent)M.twin.parent.remove(M.twin);for(var i=Sh.twins.length-1;i>=0;i--)if(Sh.twins[i][0]===M.mesh)Sh.twins.splice(i,1);
    if(ARN&&ARN.solid){var L=g.world.solids,ix=L.indexOf(ARN.solid);if(ix>=0)L.splice(ix,1);ARN.solid=null}MK.clear();FX.L.length=0;HZ.length=0}}

/* ----- isolement : personne d'autre dans l'arène ----- */
function isolate(g,first){var l=g.enemies.list,keep=[],ch=false;for(var i=0;i<l.length;i++){var e=l[i];if(e===F.e||!e.alive){keep.push(e);continue}e.far=true;F.stash.push(e);ch=true}
  if(ch)g.enemies.list=keep;g.enemies.projectiles.length=0;g.enemies.blasts.length=0;g.enemies.rings.length=0;
  if(first&&g.player.lockTarget&&g.player.lockTarget!==F.e){g.player.lockTarget=null;try{g.emit("lock",{target:null})}catch(e){}}
  if(g.boss&&g.boss!==null){g.boss=null;try{g.emit("boss",{enemy:null})}catch(e){}}}

function canStart(g){if(!g||g.state!=="playing")return"Le jeu n'est pas prêt.";if(F)return"Le combat est déjà lancé.";if(g.player.state==="dead")return"Relève-toi d'abord.";if(g.cine)return"Attends la fin de la scène.";try{if(window.UVI&&UVI.active())return"Attends la fin de l'introduction."}catch(e){}
  try{if(g.arena&&g.arena.active)return"Quitte d'abord l'arène infinie."}catch(e){}try{if(window.UVX&&UVX.arena&&UVX.arena())return"Termine d'abord l'arène des boss."}catch(e){}
  try{if(window.UVR&&UVR.busy())return"Termine d'abord ton raid."}catch(e){}return null}
function startFight(){var g=G(),why=canStart(g);if(why){banner(why);return}
  prepare().then(function(ok){if(!ok){banner("Le grimoire ne s'ouvre pas : le modèle n'a pas pu être chargé.");return}
    try{if(window.__uvaH&&__uvaH.on)dispatchEvent(new KeyboardEvent("keydown",{code:"KeyN",key:"n",bubbles:true}))}catch(e){}
    fade(true);snd("wake",.9,.4,1);snd("spire_tune",.6,.45,1);
    setTimeout(function(){try{begin(g)}catch(e){console.error(e);fade(false)}},700)})}
function begin(g){var p=g.player;ST.tries++;save();
  F={e:null,x:AR.x,z:AR.z-2,yaw:0,hp:HPMAX,ph:0,mode:"intro",t:0,T:0,atk:null,cd:2.2,brk:0,stag:0,inv:1,vulnUntil:0,vulnK:1,last:"",next:null,ultT:6,hitF:0,stash:[],
     cp:g.checkpoint?Object.assign({},g.checkpoint):null,dbg:window.UVV_DBG?[]:null,perf:0,taken:0,dis:0,bolt:0,ab:0,cam:null,camW:0,wv:0,lw:0,dead:0,walkT:0,tint:null};
  if(GR)g.checkpoint={x:GR.ret.x,y:GR.ret.y,z:GR.ret.z,yaw:GR.ret.yaw};
  show(true);applyPhase();
  var e=g.enemies.spawn("sovereign",F.x,F.z,"vaelgrim",{scale:1,hp:1,dmg:1,name:NAME+", "+TITLE,elite:true,tint:1},AR.y);
  e.def=Object.assign({},e.def,{hp:BIG,radius:2.4,core:3.6,boss:true,phases:3,name:NAME,sight:999,poise:1e9,xp:3000,reach:6});e.hp=BIG;e.poise=1e9;e.skin="vaelgrim";e.state="vx";e.t=0;e.miniBoss=true;e.elite=true;
  e.pos.set(F.x,AR.y,F.z);e.yaw=0;F.e=e;isolate(g,true);
  p.spawn(AR.x,AR.y+.3,AR.z+21,Math.PI);p.invulnerable=9;try{g.rig.snap(p);g.rig.yaw=Math.PI;g.rig.pitch=-.12}catch(x){}
  try{if(__hero&&__hero.cloth)__hero.cloth.reset();if(__hero&&__hero.trailPts)__hero.trailPts.length=0}catch(x){}
  g.input.enabled=false;ui();UI.lb.classList.add("on");M.holder.visible=false;M.mesh.visible=false;M.shell.visible=false;
  play("Intro",{speed:0,fade:0,t0:0,restart:true});
  setTimeout(function(){fade(false)},250)}
function endFight(res){var g=G();if(!F)return;var r=F;F=null;
  try{if(r.e&&r.e.alive){r.e.__gone=true;r.e.alive=false;r.e.state="dead";r.e.t=99}var L=g.enemies.list,i=L.indexOf(r.e);if(i>=0)L.splice(i,1)}catch(e){}
  try{g.enemies.list=g.enemies.list.concat(r.stash.filter(function(m){return m.alive}));r.stash.forEach(function(m){m.far=false})}catch(e){}
  show(false);restoreMood(g);
  if(r.cp)g.checkpoint=r.cp;ui();UI.lb.classList.remove("on");UI.bar.classList.remove("on");UI.hint.style.display="none";
  if(g.state==="playing"){g.input.enabled=true}
  if(res!=="lose-respawned"&&GR){g.world.stream(GR.ret.x,GR.ret.z,6);g.player.spawn(GR.ret.x,GR.ret.y,GR.ret.z,GR.ret.yaw);try{g.rig.snap(g.player);g.rig.yaw=GR.ret.yaw}catch(e){}g.player.invulnerable=2;
    try{if(__hero&&__hero.cloth)__hero.cloth.reset()}catch(e){}}
  if(res==="win"){var t=r.T;ST.wins++;if(!ST.best||t<ST.best)ST.best=t;ST.low=0;save()}
  else{ST.low=Math.min(ST.low,Math.max(0,r.hp/HPMAX*100));save()}
  setTimeout(function(){fade(false)},120);
  if(res==="win")setTimeout(function(){card("VICTOIRE","La Flamme du Néant s'éteint","Temps : "+fmt(r.T)+" · esquives parfaites : "+r.perf+" · coups encaissés : "+r.taken,5)},900);
  else if(res==="quit")setTimeout(function(){card("RETRAITE","Le grimoire se referme","Il restait à "+NAME+" "+Math.round(r.hp/HPMAX*100)+" % de sa vie.",3.5)},700);
  else setTimeout(function(){card("VAINCU",NAME+" t'a terrassé","Il lui restait "+Math.round(r.hp/HPMAX*100)+" % de sa vie · meilleur essai : "+Math.round(ST.low)+" %",4.5)},900)}
function quit(){if(!F||F.mode==="win")return;fade(true);setTimeout(function(){endFight("quit")},650)}

/* ----- ambiance de l'arène : pas de gris, lumière violette ----- */
var MOOD={sav:null,last:null,uvw:null};
function g3(v){return v.isColor?[v.r,v.g,v.b]:[v.x,v.y,v.z]}
function s3(v,a){if(v.isColor)v.setRGB(a[0],a[1],a[2]);else v.set(a[0],a[1],a[2])}
function okv(a){return isFinite(a[0])&&isFinite(a[1])&&isFinite(a[2])}
function mood(g){var W=window.__uvW;if(W){if(MOOD.uvw==null)MOOD.uvw=[W.m.value,W.s.value];W.m.value=0;W.s.value=0}
  var gl=g.pipe.globals,sc=gl.uSunColor.value,sh=gl.uSH.value,cur=g3(sc);if(!okv(cur))return;
  /* le ciel recalcule parfois ces valeurs : on reprend les siennes si elles ont changé, sinon nos valeurs d'origine */
  if(!MOOD.sav||!MOOD.last||cur[0]!==MOOD.last[0]||cur[1]!==MOOD.last[1]||cur[2]!==MOOD.last[2])MOOD.sav={s:cur,h:(sh&&sh.map)?sh.map(function(v){return v&&(v.isVector3||v.isColor)?g3(v):null}):null};
  var k=[.8,.58,1.05],kh=[.6,.36,.95];s3(sc,[MOOD.sav.s[0]*k[0],MOOD.sav.s[1]*k[1],MOOD.sav.s[2]*k[2]]);
  if(MOOD.sav.h)for(var i=0;i<sh.length;i++){var h=MOOD.sav.h[i];if(sh[i]&&h&&okv(h))s3(sh[i],[h[0]*kh[0],h[1]*kh[1],h[2]*kh[2]])}
  MOOD.last=g3(sc)}
function restoreMood(g){var W=window.__uvW;if(MOOD.sav){var gl=g.pipe.globals,sc=gl.uSunColor.value,sh=gl.uSH.value;if(okv(MOOD.sav.s))s3(sc,MOOD.sav.s);
    if(MOOD.sav.h)for(var i=0;i<sh.length;i++){var h=MOOD.sav.h[i];if(sh[i]&&h&&okv(h))s3(sh[i],h)}}MOOD.sav=null;MOOD.last=null;
  if(W&&MOOD.uvw){W.m.value=MOOD.uvw[0];W.s.value=MOOD.uvw[1]}MOOD.uvw=null}

/* ----- caméra de cinéma (apparition, mort) ----- */
var CAM=null;
function camOverride(g,r){if(!F)return;
  if(F.camW<=0||!F.cam){var dx=r.position.x-F.x,dz=r.position.z-F.z,d=Math.hypot(dx,dz),hy=r.position.y-floorY();
    if(d<3.6&&hy<7.5&&M.holder.visible){var k=(3.6-d);r.position.x+=dx/(d||1)*k;r.position.z+=dz/(d||1)*k;r.position.y+=k*.35;r.updateMatrixWorld();
      var pp=g.pipe;pp._viewProj.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse);pp.camUniforms.uCamWorld.value.copy(r.matrixWorld);pp.camUniforms.uCamPos.value.setFromMatrixPosition(r.matrixWorld)}
    return}if(!CAM)CAM={p:new K.V3(),q:new K.Q(),q2:new K.Q(),m:new K.M4(),up:new K.V3(0,1,0),t:new K.V3()};
  var w=sm(F.camW),c=F.cam;CAM.p.set(c.p[0],c.p[1],c.p[2]);CAM.t.set(c.l[0],c.l[1],c.l[2]);CAM.m.lookAt(CAM.p,CAM.t,CAM.up);CAM.q.setFromRotationMatrix(CAM.m);
  r.position.lerp(CAM.p,w);CAM.q2.copy(r.quaternion);r.quaternion.copy(CAM.q2).slerp(CAM.q,w);r.updateMatrixWorld();
  var p=g.pipe;p._viewProj.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse);p.camUniforms.uCamWorld.value.copy(r.matrixWorld);p.camUniforms.uCamPos.value.setFromMatrixPosition(r.matrixWorld)}
function orbit(cx,cy,cz,ang,dist,h,ly){return{p:[cx+Math.sin(ang)*dist,cy+h,cz+Math.cos(ang)*dist],l:[cx,cy+ly,cz]}}

/* ----- une image du combat ----- */
var _t=null,_t2=null,BMV=null;
function fightFrame(g,dt){var p=g.player,e=F.e,y=floorY();F.t+=dt;if(!_t){_t=new K.V3();_t2=new K.V3()}
  mood(g);isolate(g,false);
  /* dégâts reçus par le boss : armure, fenêtres de vulnérabilité, Brèche */
  var dd=BIG-e.hp;if(dd>0){var mult=F.inv||F.mode!=="fight"?0:F.stag?2:(F.T<F.vulnUntil?F.vulnK:.55);F.hp-=dd*mult;e.hp=BIG;if(mult>0){F.hitF=1;if(dd>=40)F.brk=Math.min(3,F.brk+.2)}}
  e.poise=1e9;e.state="vx";e.t=0;e.vel.set(0,0,0);if(!e.alive&&F.mode!=="win"){e.alive=true}
  if(g.boss){g.boss=null;try{g.emit("boss",{enemy:null})}catch(x){}}
  F.hitF=Math.max(0,F.hitF-dt*5);F.bolt=Math.max(0,F.bolt-dt*2.2);F.ultT-=dt;if(F.dis>0)F.dis=Math.max(0,F.dis-dt*1.6);
  /* limites de l'arène et chute */
  if(g.state==="playing"&&p.state!=="dead"){var dx=p.pos.x-AR.x,dz=p.pos.z-AR.z,d=Math.hypot(dx,dz);if(d>AR.r){try{g.pushHero(-dx/d*Math.min(.35,(d-AR.r)*.3),-dz/d*Math.min(.35,(d-AR.r)*.3))}catch(x){}}
    if(p.pos.y<AR.y-10){p.spawn(AR.x,AR.y+.4,AR.z+18,Math.PI);try{g.rig.snap(p)}catch(x){}p.health=Math.max(1,p.health-p.healthMax*.15)}}
  var mv=0,P=PH[F.ph];
  if(F.mode==="intro")intro(g,dt);
  else if(F.mode==="fight"){F.T+=dt;
    if(p.state==="dead"){F.mode="lose";F.t=0;endAtk(true);play("Idle",{loop:true,fade:.4});F.cam=null}
    else if(F.hp<=0){F.hp=0;F.mode="win";F.t=0;endAtk(true);MK.clear();HZ.length=0;play("Death",{fade:.15});snd("shatter_big",1,.35,1);snd("spire_tune",1,.3,1);flash(.8);shake(.8);p.invulnerable=20;
      card(NAME.toUpperCase(),"vacille…","",2)}
    else{
      /* seuils de phase : le boss termine son geste puis s'éveille */
      var th=F.ph===0?.66:F.ph===1?.33:0;if(F.ph<2&&F.hp<HPMAX*th){if(F.atk&&F.atk.n!=="phase"){F.hp=Math.max(F.hp,HPMAX*th-1)}if(!F.atk){startAtk("phase",{to:F.ph+1});F.atk.to=F.ph+1}}
      if(F.brk>=3&&(!F.atk||(F.atk.n!=="phase"&&F.atk.n!=="ult"&&F.atk.n!=="stagger"&&F.atk.n!=="rest"))){endAtk(true);startAtk("stagger")}
      if(FREEZE){}
      else if(F.atk){var a=F.atk;a.tc=AN.t;a.def.run(a,dt);if((clipDone()&&!(a.def.keep&&a.def.keep(a)))||(AN.cur&&AN.cur.name!==a.def.clip))endAtk(false)}
      else{var q=pd();F.cd-=dt;var want=Math.atan2(p.pos.x-F.x,p.pos.z-F.z),diff=Math.abs(wa(want-F.yaw));face(dt,2.2*P.sp);
        if(NOAI){F.cd=Math.max(F.cd,.5)}
        if(F.next&&F.cd<=0){var n=F.next;F.next=null;startAtk(n)}
        else if(F.cd<=0&&q.d<20&&diff<.6){startAtk(choose())}
        else if(F.cd<=-1.2){startAtk(choose())}
        else{var spd=q.d>16?8:q.d>7.5?P.mv:0;if(spd>0){var f=fwd();F.x+=f[0]*spd*dt*Math.max(0,Math.cos(diff));F.z+=f[1]*spd*dt*Math.max(0,Math.cos(diff));clampArena();mv=spd}
          F.wv+=(mv-F.wv)*Math.min(1,dt*4);
          if(F.wv>6)play("Run",{loop:true,speed:F.wv/8,fade:.3});else if(F.wv>.5)play("Walk",{loop:true,speed:Math.max(.6,F.wv/3.1),fade:.3});else if(diff>.35)play("Walk",{loop:true,speed:.55,fade:.3});else play("Idle",{loop:true,fade:.35})}}}}
  else if(F.mode==="win")win(g,dt);
  else if(F.mode==="lose"){F.lw+=dt;if(F.lw>2.6&&p.state!=="dead"&&Math.hypot(p.pos.x-AR.x,p.pos.z-AR.z)>200){endFight("lose-respawned");return}if(F.lw>7){fade(true);setTimeout(function(){endFight("lose")},600);F.lw=-99}}
  if(!F)return;
  hzStep(dt);MK.step(dt);
  e.pos.set(F.x,y,F.z);e.yaw=F.yaw;
  pose(g,dt);hud(g,dt);
  /* abandon : maintenir Retour arrière */
  if(KEYS.Backspace&&F.mode==="fight"){F.ab+=dt;if(F.ab>1.2){F.ab=-99;quit()}}else if(F.ab>0)F.ab=0}

/* ----- la pose et les flammes ----- */
var VS=null,VQ=null;
function pose(g,dt){var t=performance.now()/1000,P=PH[F.ph];if(!VS){VS=new K.V3();VQ=new K.Q()}
  animStep(dt);
  M.holder.position.set(F.x,floorY(),F.z);M.holder.rotation.set(0,F.yaw,0);M.holder.scale.setScalar(SC);
  var hb=F.hitF*.12;M.holder.position.x-=Math.sin(F.yaw)*hb;M.holder.position.z-=Math.cos(F.yaw)*hb;
  M.holder.updateMatrixWorld(true);
  /* la tête suit le héros */
  var hd=M.bones[M.bi.head];if(hd&&(F.mode==="fight"||F.mode==="lose")){var p=g.player,want=wa(Math.atan2(p.pos.x-F.x,p.pos.z-F.z)-F.yaw);F.look=lerp(F.look||0,cl(want,-.6,.6),Math.min(1,dt*3));
    hd.parent.getWorldQuaternion(VQ);var hq=_hq||(_hq=new K.Q()),ax=_hax||(_hax=new K.V3());M.holder.getWorldQuaternion(hq);hq.invert();VQ.premultiply(hq).invert();ax.set(0,1,0).applyQuaternion(VQ);hq.setFromAxisAngle(ax,F.look);hd.quaternion.premultiply(hq);hd.updateMatrixWorld(true)}
  capeStep(dt,(F.x-(F.px||F.x))/Math.max(dt,1e-3),(F.z-(F.pz||F.z))/Math.max(dt,1e-3),F.yaw,t,F.mode==="intro"?.6:F.ph*.2);F.px=F.x;F.pz=F.z;
  M.holder.updateMatrixWorld(true);
  var U=M.mat.uniforms;U.uHitF.value=F.hitF*.5;U.uPower.value=(1+.15*Math.sin(t*3))*(F.mode==="win"?Math.max(0,1-F.t/5):1)*(F.stag?.55:1);U.uDissolve.value=Math.max(F.dis,F.mode==="win"?cl((F.t-3.4)/2.6,0,1):0);
  U.uRimV.value=.45+.25*F.ph;M.shellMat.uniforms.uInflate.value=.045+.015*F.ph;
  /* éclats en orbite */
  var cx=F.x,cy=floorY(),cz=F.z;M.shards.forEach(function(s,i){var a=s.a+t*s.sp*(1+F.ph*.4),fall=F.mode==="win"?Math.max(0,F.t-1.5):0;
    s.m.position.set(cx+Math.cos(a)*s.r,cy+Math.max(.3,s.h+Math.sin(t*1.3+s.ph)*.5-fall*fall*2.5),cz+Math.sin(a)*s.r);s.m.rotation.set(t*.7+i,t*1.1+i*2,0);s.m.scale.setScalar(SC*.85);s.m.updateMatrixWorld(true)});
  /* auréole au sol */
  AUR.position.set(F.x,floorY()+.05,F.z);AUR.scale.setScalar(8+F.ph*1.5);AUR.material.uniforms.uPower.value=(F.mode==="win"?Math.max(0,1-F.t/4):1)*(.8+F.ph*.25);AUR.updateMatrixWorld(true);
  /* langues de feu tirées de la surface du corps (sommets skinnés) */
  var vis=M.holder.visible,em=vis?P.emit*dt*(F.mode==="win"?Math.max(0,2-F.t/2.5):1)*(F.stag?.5:1):0,bm=M.skel.boneMatrices,pa=M.geo.attributes.position.array,si=M.geo.attributes.skinIndex.array,sw=M.geo.attributes.skinWeight.array,nv=pa.length/3;
  F.ew=(F.ew||0)+em;while(F.ew>1&&bm){F.ew--;var vi=Math.floor(Math.random()*nv),x=pa[vi*3],y=pa[vi*3+1],z=pa[vi*3+2],ox=0,oy=0,oz=0;
    for(var j=0;j<4;j++){var w=sw[vi*4+j];if(w<=0)continue;var o=si[vi*4+j]*16;ox+=w*(bm[o]*x+bm[o+4]*y+bm[o+8]*z+bm[o+12]);oy+=w*(bm[o+1]*x+bm[o+5]*y+bm[o+9]*z+bm[o+13]);oz+=w*(bm[o+2]*x+bm[o+6]*y+bm[o+10]*z+bm[o+14])}
    FX.add(ox,oy,oz,{s:(.45+Math.random()*.6)*(1+F.ph*.15),life:.35+Math.random()*.35,vy:1.8+Math.random()*1.8,vx:(Math.random()-.5)*.8,vz:(Math.random()-.5)*.8,k:.45+Math.random()*.3})}
  /* lame en feu : traînée quand l'épée fend l'air, yeux */
  if(vis){var tip=wp("tip",VS),tx=tip.x,ty=tip.y,tz=tip.z,sp=F.ltip?Math.hypot(tx-F.ltip[0],ty-F.ltip[1],tz-F.ltip[2])/Math.max(dt,1e-3):0;F.ltip=[tx,ty,tz];
    var base=wp("base",_t2);if(sp>7||Math.random()<dt*8){var n=sp>7?7:1;for(var k2=0;k2<n;k2++){var u=Math.random();FX.add(lerp(base.x,tx,u),lerp(base.y,ty,u),lerp(base.z,tz,u),{s:sp>7?1.3+Math.random():.6,life:sp>7?.28:.4,vy:1.2,k:sp>7?1.4:.9})}}
    if(F.mode!=="win"||F.t<3)["eyeL","eyeR"].forEach(function(n2){var q=wp(n2,_t);FX.add(q.x,q.y,q.z,{s:.32,life:.12,vy:.4,k:2.2})})}
  FX.step(dt);
  if(vis&&Math.random()<dt*10)g.particles.spawn(F.x+(Math.random()-.5)*5,floorY()+Math.random()*6,F.z+(Math.random()-.5)*5,{vel:[(Math.random()-.5),1.5+Math.random()*2,(Math.random()-.5)],life:1.4,size:.06,color:[3,1.1,6.5],drag:.4});
  /* pas lourds */
  if(AN.cur&&(AN.cur.name==="Walk"||AN.cur.name==="Run")){var per=AN.cur.name==="Walk"?.8:.4,st=Math.floor(AN.t/per);if(st!==F.step){F.step=st;var pp=g.player,pd2=Math.hypot(pp.pos.x-F.x,pp.pos.z-F.z);shake(.14*Math.max(0,1-pd2/45));snd("slam",.35,.42,0);
      wave(F.x,F.z,{r0:.6,r1:4,life:.5,strength:.9,width:.08,color:[1.2,.8,2]});g.particles.burst(F.x,floorY()+.2,F.z,14,{speed:3,life:.7,size:.14,color:[.9,.8,1.1],gravity:3,drag:1.4})}}
  /* ciel */
  if(ARN){ARN.skyU.uBolt.value=F.bolt;if(Math.random()<dt*(.08+F.ph*.08))F.bolt=1}}
var _hq=null,_hax=null;

/* ----- apparition ----- */
function intro(g,dt){var t=F.t,y=floorY();
  if(t<1.0){if(Math.random()<.9)for(var i=0;i<4;i++){var a=Math.random()*6.283,r=Math.random()*2.5*t;FX.add(F.x+Math.cos(a)*r,y,F.z+Math.sin(a)*r,{s:1+t*1.5,life:.7,vy:5+t*4,k:1.2})}
    if(!F.i0){F.i0=1;snd("wake",1,.35,1);shake(.3)}}
  if(t>=.95&&!F.i1){F.i1=1;M.holder.visible=M.mesh.visible=M.shell.visible=true;F.dis=1;slamFX(F.x,F.z,1.4);pillar(F.x,F.z,12);snd("shatter_big",1,.35,0)}
  if(t>=1.25&&!F.i2){F.i2=1;play("Intro",{speed:1,fade:0,t0:0,restart:true})}
  if(t>=4.5&&!F.i3){F.i3=1;slamFX(F.x,F.z,2.2);shockRing(F.x,F.z,2,22,1,0);flash(.7);F.bolt=1;snd("pulse",1,.3,1);snd("spire_tune",1,.4,1);card(NAME.toUpperCase(),TITLE,"",3.4)}
  /* caméra : derrière le héros -> au ras du boss -> recul pendant le rugissement -> retour */
  var c1=orbit(F.x,y,F.z,.5,9.5,1.6,4.2),c2=orbit(F.x,y,F.z,-.35+t*.05,16,5.5,4.4);
  F.cam=t<3.2?c1:{p:[lerp(c1.p[0],c2.p[0],sm((t-3.2)/1.6)),lerp(c1.p[1],c2.p[1],sm((t-3.2)/1.6)),lerp(c1.p[2],c2.p[2],sm((t-3.2)/1.6))],l:[F.x,y+lerp(4.2,4.4,sm((t-3.2)/1.6)),F.z]};
  F.camW=t<.9?sm((t-.35)/.55):t<5.4?1:Math.max(0,1-(t-5.4)/.9);
  if(t>=6.4){F.mode="fight";F.camW=0;F.cam=null;F.inv=0;g.input.enabled=g.state==="playing";UI.lb.classList.remove("on");g.player.invulnerable=1;
    card("PHASE I",PH[0].n.split("— ")[1],"Esquive au dernier moment · frappe quand l'épée est plantée",2.8);play("Idle",{loop:true,fade:.3})}}

/* ----- victoire ----- */
function win(g,dt){var t=F.t,y=floorY();
  if(t>.2&&!F.w0){F.w0=1;UI.lb.classList.add("on")}
  F.cam=orbit(F.x,y,F.z,F.yaw+.7+t*.12,13,3.2,2.8);F.camW=t<1?sm(t):t<7.5?1:Math.max(0,1-(t-7.5));
  if(t>1.5&&t<4.5&&Math.random()<dt*14)pillar(F.x+(Math.random()-.5)*4,F.z+(Math.random()-.5)*4,6);
  if(t>=4&&!F.w1){F.w1=1;try{_t=_t||new K.V3();_t.set(0,0,1);g.enemies.kill(F.e,_t)}catch(e){}slamFX(F.x,F.z,2.4);flash(1);snd("shatter_big",1,.25,1);
    var first=!ST.wins;try{if(window.UVA&&UVA.pts)UVA.pts(first?8000:2500)}catch(e){}try{if(window.UVM)UVM.addShards(first?80:25)}catch(e){}
    try{g.prog.points+=first?3:1;g.prog.save();g.emit("stats",{})}catch(e){}
    card(NAME.toUpperCase(),"est vaincu",(first?"Première victoire ! +8000 points · +80 éclats · +3 points de pouvoir (K)":"+2500 points · +25 éclats · +1 point de pouvoir")+" · temps "+fmt(F.T),5)}
  if(t>=9&&!F.w2){F.w2=1;fade(true);setTimeout(function(){endFight("win")},650)}}

/* ----- barre de vie et aide ----- */
var hudT=0;
function hud(g,dt){ui();hudT-=dt;var on=(F.mode==="fight"||F.mode==="lose")&&g.state==="playing";UI.bar.classList.toggle("on",on);UI.hint.style.display=on?"":"none";if(!on||hudT>0)return;hudT=.05;
  var f=Math.max(0,F.hp/HPMAX)*100,P=PH[F.ph];UI.bar.querySelector(".br i").style.width=f.toFixed(2)+"%";UI.bar.querySelector(".br s").style.width=f.toFixed(2)+"%";
  UI.bar.querySelector(".sub em").textContent="Phase "+P.n+(F.stag?" · à genoux":F.T<F.vulnUntil?" · vulnérable":"");
  UI.bar.querySelector(".tm").textContent=fmt(F.T)+" · "+Math.ceil(f)+" %";
  var ps=UI.bar.querySelectorAll(".pips span");for(var i=0;i<ps.length;i++)ps[i].classList.toggle("on",F.brk>=i+1);
  UI.hint.innerHTML="<b>⌫</b> maintenir pour abandonner"+(F.ab>0?'<i style="width:'+Math.round(F.ab/1.2*80)+'px"></i>':"")}

/* =====================================================================
   11. boucle, touches, branchements avec le reste du jeu
   ===================================================================== */
var KEYS={},DEAD=false,HOOK=null;
addEventListener("keydown",function(e){if(DEAD)return;KEYS[e.code]=1;var g=G();if(!g)return;
  if(MENU){if(e.code==="Escape"){closeMenu(false);e.preventDefault();e.stopImmediatePropagation()}else if(e.code==="Enter"){closeMenu(true);e.preventDefault();e.stopImmediatePropagation()}else{e.stopImmediatePropagation()}return}
  if(F){if(e.code==="Backspace"){e.preventDefault()}if(F.mode==="intro"&&e.code!=="Escape"){e.stopImmediatePropagation()}return}
  if(e.code==="KeyE"&&!e.repeat&&GR&&GR.near&&g.state==="playing"&&!g.cine){e.preventDefault();e.stopImmediatePropagation();openMenu()}},true);
addEventListener("keyup",function(e){KEYS[e.code]=0},true);
addEventListener("blur",function(){KEYS={}});
function wrapUVX(){if(!window.UVX||UVX.__vg)return;UVX.__vg=1;var oa=UVX.arena,os=UVX.arenaStart;
  UVX.arena=function(){var r=oa.apply(this,arguments);return r||(F?{vaelgrim:true}:null)};
  if(os)UVX.arenaStart=function(){if(F){banner("Termine d'abord ton combat contre "+NAME);return}return os.apply(this,arguments)}}
var last=0,hooked=false;
function frame(cam){var g=G();if(!g||!g.player)return;var now=performance.now(),dt=Math.min(.05,(now-(last||now))/1000);last=now;
  if(!READY){if(window.__hero&&g.state==="playing")prepare();return}
  wrapUVX();
  if(F){if(g.state==="home"||g.state==="menu"){endFight("quit");return}
    fightFrame(g,g.state==="playing"||F.mode==="intro"||F.mode==="win"?dt:0);if(F)camOverride(g,cam)}
  grimoireFrame(g,dt)}
function tick(){if(DEAD)return;requestAnimationFrame(tick);var g=G();if(!g||!g.pipe||hooked)return;hooked=true;HOOK=function(r){if(DEAD)return;try{frame(r)}catch(x){console.warn("Vaelgrim",x)}};g.pipe.onBeforeScene.push(HOOK)}
requestAnimationFrame(tick);
function teardown(){var g=G();if(F)endFight("quit");DEAD=true;if(g){var L=g.pipe.onBeforeScene,i=L.indexOf(HOOK);if(i>=0)L.splice(i,1);
    if(GR){[GR.grp,GR.fx.mesh].forEach(function(o){if(o.parent)o.parent.remove(o)});var Sh=g.pipe.shadows;for(var j=Sh.twins.length-1;j>=0;j--){var t=Sh.twins[j];if(t[0]===GR.alt||t[0]===GR.book){if(t[1].parent)t[1].parent.remove(t[1]);Sh.twins.splice(j,1)}}
      if(GR.solid){var S=g.world.solids,k2=S.indexOf(GR.solid);if(k2>=0)S.splice(k2,1)}}}
  if(UI)["bar","card","lb","fade","prompt","label","hint","menu"].forEach(function(n){if(UI[n]&&UI[n].parentNode)UI[n].parentNode.removeChild(UI[n])});window.UVV=null}
window.UVV={state:function(){return ST},fight:function(){return F},start:startFight,open:openMenu,quit:quit,grimoire:function(){return GR},model:function(){return M},
  _dbg:{noai:function(v){NOAI=!!v},freeze:function(v){FREEZE=!!v},pose:function(n,t){FREEZE=true;if(F){endAtk(true);F.atk=null}play(n,{speed:0,t0:t||0,fade:0,restart:true})},teardown:teardown,prepare:prepare,ATK:ATK,PH:PH,AR:AR,startAtk:function(n){if(F)startAtk(n)},hp:function(v){if(F)F.hp=v},play:play,AN:AN}};
})();
