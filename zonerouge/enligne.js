/* ZONE ROUGE — de 2 à 4 en ligne, en équipe. L'hôte fait vivre les zombies, le Colonel, les défenses et la cagnotte ;
   un invité calcule son joueur et ses tirs, demande ses achats à l'hôte et suit le monde qu'il reçoit.
   Plus de vie : on tombe à terre 30 s, un ami relève avec E. Sinon on regarde, et on revient à la vague suivante.
   Tout le monde à terre : perdu. Salons, codes et sauvegardes de groupe : salon.js. */
(function(){
"use strict";
if(!window.SALON||typeof LIGNE==="undefined")return;
const SL=SALON,TERRE=30,PHASES=["marche","elan","charge","sonne","frappe","saut","appel"],ZONES={t:"tete",c:"corps",j:"jambe",b:"boum",a:"auto"},ZC={tete:"t",corps:"c",jambe:"j",boum:"b",auto:"a"},LISTE=Object.keys(TYPES);
let P=null,sv={},rep=null,morts=null,coups=new Map(),tCoups=0,rel=0,relU=null,tPerdu=0,finie=false,tirs=0,invs={},attend=null,cible=null,vagues=0,tEq=0;
const copie=o=>JSON.parse(JSON.stringify(o||{})),nomDe=u=>{const j=P&&P.joueurs.find(q=>q.uid===u);return j?j.n:"?"};

/* ---------- le corps des amis ---------- */
const cacheG={};
function geoAmi(coul,s){
  if(cacheG[coul])return cacheG[coul];const b=new Bati(),i=O,peau=[0xf0b890,0x9c6440,0xe8a878,0xc68658][s%4],ve=0x6b7a45,pa=0x4a5238,bo=0x3a2a22,gr=(x,k)=>new THREE.Color(x).multiplyScalar(k);
  b.sym(cyl(.13,.11,.42,9),pa,{p:[.14,.67,0],b:i.legL,b2:i.legR});b.sym(cyl(.11,.095,.38,9),pa,{p:[.14,.31,0],b:i.shinL,b2:i.shinR});b.sym(rboite(.21,.18,.38,.07),bo,{p:[.15,.09,.05],b:i.shinL,b2:i.shinR});b.sym(rboite(.15,.13,.08,.04),coul,{p:[.14,.5,.1],b:i.shinL,b2:i.shinR});
  b.add(rboite(.47,.25,.34,.1),pa,{p:[0,.89,0],b:i.hips});b.add(cyl(.255,.255,.08,12),bo,{p:[0,.995,0],s:[1,1,.78],b:i.hips});b.add(boite(.1,.09,.03),0xffc935,{p:[0,.995,.205],b:i.hips,t:.4});
  b.add(sph(.31,12,9),ve,{p:[0,1.2,0],s:[1,1.05,.78],b:i.torso});b.sym(sph(.135,8,6),ve,{p:[.3,1.38,0],b:i.torso,b2:i.torso});b.add(rboite(.5,.42,.44,.1),coul,{p:[0,1.24,.01],b:i.torso});for(let k=0;k<3;k++)b.add(rboite(.12,.13,.08,.03),0x4a3a30,{p:[-.15+k*.15,1.12,.24],b:i.torso});
  b.add(rboite(.38,.44,.2,.08),0x5a4a38,{p:[0,1.24,-.3],b:i.torso});b.add(cyl(.09,.09,.42,9),0x8a7a58,{p:[0,1.5,-.3],r:[0,0,PI/2],b:i.torso});
  b.sym(cyl(.09,.08,.34,8),ve,{p:[.34,1.23,0],b:i.armL,b2:i.armR});b.sym(cyl(.078,.07,.28,8),ve,{p:[.35,.95,0],b:i.foreL,b2:i.foreR});b.sym(sph(.09,8,6),0x9a5c2c,{p:[.35,.77,0],b:i.foreL,b2:i.foreR});
  b.add(cyl(.085,.1,.16,8),peau,{p:[0,1.5,0],b:i.head});b.add(sph(.235,13,10),peau,{p:[0,1.72,0],s:[1,1.06,.98],b:i.head});b.add(sph(.045,7,5),peau,{p:[0,1.69,.24],b:i.head});
  b.sym(sph(.062,9,7),0xffffff,{p:[.09,1.75,.19],s:[1,1.15,.6],b:i.head,b2:i.head,t:.5});b.sym(sph(.027,6,5),0x140a10,{p:[.085,1.75,.225],b:i.head,b2:i.head,t:0});b.sym(boite(.12,.032,.04),0x3a2418,{p:[.095,1.845,.2],r:[0,0,-.18],b:i.head,b2:i.head,t:.3});b.add(boite(.14,.03,.02),0x5a1a1c,{p:[0,1.6,.215],b:i.head,t:0});
  b.add(dome(.285,14,6,PI*.52),coul,{p:[0,1.755,-.01],s:[1,.98,1.06],b:i.hat});b.add(tore(.285,.026,5,16),gr(coul,.5).getHex(),{p:[0,1.755,-.01],r:[PI/2,0,0],s:[1,1.06,1],b:i.hat,t:.6});b.add(cyl(.055,.045,.09,9),0x23212e,{p:[.17,1.93,.2],r:[PI/2,0,0],b:i.hat});b.add(sph(.045,7,5),0xfff2b8,{p:[.17,1.93,.25],b:i.hat,lum:1});
  const g=b.geo(true);g.boundingSphere=new THREE.Sphere(V3(0,1,0),2);return cacheG[coul]=g;
}
function creeAmi(j){
  const g=geoAmi(j.coul,j.s),os=OS.map(([n,p,a,b,c])=>{const q=new THREE.Bone();q.abs=[a,b,c];return q});OS.forEach(([n,p,a,b,c],i)=>{if(p<0)os[i].position.set(a,b,c);else{const q=os[p].abs;os[i].position.set(a-q[0],b-q[1],c-q[2]);os[p].add(os[i])}});
  const m=new THREE.SkinnedMesh(g,TOON);m.add(os[0]);os[0].updateMatrixWorld(true);const sk=new THREE.Skeleton(os);m.bind(sk,new THREE.Matrix4());m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;const t=new THREE.SkinnedMesh(g,TRAIT_Z);t.bind(sk,new THREE.Matrix4());t.frustumCulled=false;m.add(t);
  const armes={};for(const n of ORDRE){const h=new THREE.Group();for(const k of["corps","culasse","charg","pompe"]){const p=VUES[n].pi[k];if(!p||VUES[n].P.cart&&k==="charg")continue;const q=new THREE.Mesh(p.geometry,TOON);q.castShadow=true;q.add(new THREE.Mesh(p.geometry,TRAIT_Z2));h.add(q)}h.rotation.y=PI;h.scale.setScalar(1.35);h.position.set(-.1,.36,.44);h.visible=false;os[O.torso].add(h);armes[n]=h}
  scene.add(m);return{uid:j.uid,n:j.n,coul:j.coul,s:j.s,m,os,armes,x:DEPART.x,y:0,z:DEPART.z,vx:0,vz:0,yaw:0,pitch:0,auto:null,etat:0,absent:false,arme:"pistolet",tirs:-1,pv:100,gilet:0,terre:0,rel:0,ph:0,al:0,tues:0,suivi:new SL.Suivi([3,5]),pris:0};
}
const TRAIT_Z2=contour(.006,4);
function retireAmi(a){scene.remove(a.m);if(a.auto){a.auto.occ=null;a.auto.pil.visible=false}a.auto=null}

/* ---------- ma position vers les autres, et la leur vers moi ---------- */
const c2=v=>Math.round(v*100);
function envoie(){
  const a=J.auto;SL.pos([Math.round(SL.now()),c2(J.x),c2(J.y),c2(J.z),c2(J.yaw),c2(J.pitch),a?c2(a.a):0,a?c2(a.v):0,a?c2(a.dir):0,ORDRE.indexOf(J.cur),tirs&255,KO()?(J.terre>0?1:2):0,(J.lampe?1:0)|(W.rech?2:0)|(a&&a.klaxon?4:0)|(a&&a.turboOn?8:0)|(BOUT?16:0),ceil(J.pv),ceil(J.gilet),a?AUTOS.indexOf(a):-1,ceil(J.terre),Math.round(rel*100)].join(","));
}
function recoitPos(u,t){
  const a=AMIS.find(q=>q.uid===u);if(!a||!P)return;const v=t.split(",").map(Number);if(v.length<18||v.some(isNaN))return;
  a.suivi.ajoute(v[0],[v[1]/100,v[2]/100,v[3]/100,v[4]/100,v[5]/100,v[6]/100,v[7]/100,v[8]/100]);a.arme=ORDRE[v[9]]||"pistolet";if(a.tirs<0)a.tirs=v[10];const n=(v[10]-a.tirs+256)&255;a.tirs=v[10];a.file=min(4,(a.file||0)+n);
  if(a.etat!==v[11]){if(v[11]===1)message(a.n+" est à terre ! Va l’aider (E)",4);a.etat=v[11]}a.fl=v[12];a.pv=v[13];a.gilet=v[14];a.terre=v[16];a.rel=v[17];
  const k=v[15]>=0?AUTOS[v[15]]:null;if(k!==a.auto){if(a.auto){a.auto.occ=null;a.auto.pil.visible=false;a.auto.vx=a.auto.vz=a.auto.v=0}a.auto=k;if(k){k.occ=a.uid;k.pil.visible=true;if(J.auto===k){if(P.joueurs.findIndex(q=>q.uid===a.uid)<P.moi){descend(true);message(a.n+" a pris le volant avant toi")}}}}
}
function placeAmi(a,dt){
  const v=a.suivi.lit();if(v){a.vx=vers(a.vx,(v[0]-a.x)/max(dt,.004),8,dt);a.vz=vers(a.vz,(v[2]-a.z)/max(dt,.004),8,dt);a.x=v[0];a.y=v[1];a.z=v[2];a.yaw=v[3];a.pitch=v[4]}
  const k=a.auto,o=a.os;a.m.visible=a.etat<2&&!k&&!a.absent;
  if(k&&v){k.x=a.x;k.z=a.z;k.a=v[5];k.v=v[6];k.dir=v[7];k.vx=sin(k.a)*k.v;k.vz=cos(k.a)*k.v;k.rl=vers(k.rl,-k.dir*min(1,abs(k.v)/14)*.06,6,dt);placeAuto(k);for(const r of k.roues){r.u.rotation.x+=k.v/k.r*dt;if(r.av)r.w.rotation.y=k.dir*.5}if(a.fl&4&&!(a.kl>0)){a.kl=.5;S.joue("klaxon",k.x,k.z)}a.kl=(a.kl||0)-dt}
  /* tirs : flash, traînée et bruit */
  a.tF=(a.tF||0)-dt;if(a.file>0&&a.tF<=0&&a.etat===0&&!k){a.file--;a.tF=.06;a.rec=1;const c=cos(a.pitch),dx=-sin(a.yaw)*c,dy=sin(a.pitch),dz=-cos(a.yaw)*c,bx=a.x+dx*.95+cos(a.yaw)*.1,by=a.y+1.38+dy*.9,bz=a.z+dz*.95-sin(a.yaw)*.1,q=rayon(bx,by,bz,dx,dy,dz,45);
    S.joue(a.arme,a.x,a.z,.75);flashLumiere(bx,by,bz,1.7,0xffc35a,30,14);etincelles(bx,by,bz,dx,dy,dz,4);for(let i=0,n=a.arme==="pompe"?4:1;i<n;i++)trace(bx,by,bz,bx+(dx+(n>1?hasard(-.06,.06):0))*q.d,by+(dy+(n>1?hasard(-.06,.06):0))*q.d,bz+(dz+(n>1?hasard(-.06,.06):0))*q.d)}
  if(!a.m.visible)return;
  for(const n of ORDRE)a.armes[n].visible=n===a.arme&&a.etat===0;
  const fx=-sin(a.yaw),fz=-cos(a.yaw),av=a.vx*fx+a.vz*fz,vi=hypot(a.vx,a.vz);a.al=vers(a.al,min(vi,8),9,dt);a.ph+=dt*(a.al*1.75)*(av<-.4?-1:1);a.rec=max(0,(a.rec||0)-dt*9);const s=sin(a.ph),c=cos(a.ph),k2=min(1,a.al/3);
  const T=(n,x,y,z)=>o[O[n]].rotation.set(x,y||0,z||0);
  if(a.etat===1){a.t1=(a.t1||0)+dt;o[O.root].rotation.x=vers(o[O.root].rotation.x,-PI*.46,7,dt);o[O.root].position.y=.2;T("torso",.25+sin(a.t1*2)*.06);T("head",.35,sin(a.t1*1.3)*.4);T("armL",-2.6+sin(a.t1*7)*.35,0,.3);T("armR",.2,0,-.6);T("foreL",-.3);T("foreR",-.4);T("legL",-.5);T("legR",.05);T("shinL",.9);T("shinR",.1)}
  else{o[O.root].rotation.x=vers(o[O.root].rotation.x,0,9,dt);o[O.root].position.y=-abs(c)*.03*k2;T("hips",0);T("torso",.06-a.pitch*.72-a.rec*.05,s*.06*k2);T("head",-a.pitch*.25,0);const pi=a.fl&2?.35:0;T("armR",-1.18+pi*.3,0,.3);T("foreR",-.5);T("armL",-1.38+pi,0,-.42);T("foreL",-.22-pi);T("legL",-s*.85*k2);T("legR",s*.85*k2);T("shinL",max(0,-c)*1.1*k2);T("shinR",max(0,c)*1.1*k2);if(a.y>.4&&abs(a.y-(a.py||0))>.01){T("legL",-.5);T("legR",.25);T("shinL",.8)}a.py=a.y}
  a.m.position.set(a.x,a.y,a.z);a.m.rotation.y=a.yaw+PI;
}

/* ---------- le monde de l'hôte ---------- */
const q20=v=>Math.round(v*20);
function code(){
  const z=[],d=[];
  for(const q of ZL){if(q.mort)continue;const b=q.type==="boss";
    z.push([q.id,[LISTE.indexOf(q.type),q.v,Math.round(q.ech*100),q20(q.x),q20(q.z),q20(angle(q.a)),(q.att>0?1:0)|(q.crach?2:0)|(q.casqueOn?4:0)|(q.casque>0?8:0)|(q.armure>0?16:0)|(q.sort>0?32:0)|(q.feu>.05?64:0)|(q.bras<<7),Math.max(1,Math.round(q.pv/q.pvMax*60)),q.armure>0?Math.max(1,Math.round(q.armure/(q.T.armure*q.pvMax/q.T.pv)*30)):0,b?PHASES.indexOf(q.phase):0,b?Math.round((q.dur||1)*10):0].join(";")])}
  for(const q of DEF)d.push([q.id,[{barricade:0,tourelle:1,mine:2}[q.type],q20(q.x),q20(q.z),c2(q.a),Math.max(1,Math.round(q.pv/q.pvMax*40)),q.bal?Math.ceil(q.bal/6):0,q.type==="tourelle"&&q.c&&!q.c.mort?q.c.id:0].join(";")]);
  let off=0,lit=0;for(const b of BARILS){if(b.o.off)off|=1<<b.i;else if(b.meche<1e8)lit|=1<<b.i}
  return rep.code({z,d},[PART.vague,PART.restants,Math.round(Math.max(0,PART.repos)*10),J.argent,PART.score,off,lit]);
}
function lisMonde(t){
  if(!P||!LIGNE.guest)return;
  const X=rep.lis(t,(k,id,s)=>{id=+id;const v=s.split(";").map(Number);
    if(k==="z"){if(morts.has(id))return;let z=ZL.find(q=>q.id===id);const f=v[6],x=v[3]/20,y=v[4]/20;
      if(!z){z=creeZ(LISTE[v[0]],x,y,{id,v:v[1],ech:v[2]/100,debout:!(f&32)});z.sv=new SL.Suivi([2]);z.casqueOn=!!(f&4);z.pvMax=100;z.nf=f;majFlags(z,f,true)}
      if(z.mort)return;if(hypot(x-(z.tx===undefined?x:z.tx),y-(z.tz===undefined?y:z.tz))>7){z.sv=new SL.Suivi([2]);z.x=x;z.z=y}z.tx=x;z.tz=y;z.perdu=0;z.vuA=v[5]/20;z.sv.ajoute(SL.now(),[x,y,v[5]/20]);majFlags(z,f);
      z.pv=v[7]/60*100;z.arm=v[8]/30;if(z.type==="boss"){const p=PHASES[v[9]]||"marche";if(p!==z.phase){z.phase=p;z.dur=z.pt=v[10]/10||1;if(p==="elan"||p==="appel")S.joue("boss",z.x,z.z);if(p==="frappe")z.fr=0}}}
    else{const ty=["barricade","tourelle","mine"][v[0]];let d=DEF.find(q=>q.id===id);if(!d){d=creeDef(ty,v[1]/20,v[2]/20,v[3]/100,id);S.joue("pose",d.x,d.z)}const pv=v[4]/40*d.pvMax;if(pv<d.pv-1){d.trem=.25;S.joue(d.type==="tourelle"?"metal":"impact",d.x,d.z,.7)}d.pv=pv;if(d.type==="tourelle"){d.bal=v[5]*6;d.ci=v[6]}}
  },(k,ids)=>{if(k==="z"){for(const z of ZL)if(!z.mort&&!ids[z.id]&&!z.perdu)z.perdu=.6}else for(const d of [...DEF])if(!ids[d.id])otd(d)},
  (k,id)=>{id=+id;if(k==="z"){const z=ZL.find(q=>q.id===id);if(z&&!z.mort)z.perdu=.6}else{const d=DEF.find(q=>q.id===id);if(d)otd(d)}});
  if(!X)return;PART.vague=X[0];PART.restants=X[1];PART.repos=X[2]/10;if(J.argent!==X[3])J.argent=X[3];PART.score=X[4];
  for(const b of BARILS){const off=!!(X[5]>>b.i&1);if(off!==!!b.o.off){b.o.off=off;if(off)essBarils.cache(b.i);else essBarils.pose(b.i,b.x,0,b.z,1,1,1,0,b.ry,0)}const l=X[6]>>b.i&1;b.meche=l?1:1e9;if(!l&&b.litAvant&&!off)essBarils.pose(b.i,b.x,0,b.z,1,1,1,0,b.ry,0);b.litAvant=l}
}
function otd(d){if(d.type==="mine")retireDef(d);else casseDef(d)}
/* casque, gilet, bras, attaque : on rejoue ce qui vient de changer */
function majFlags(z,f,neuf){
  const a=neuf?f:z.nf,on=b=>f&b&&!(a&b),perd=b=>a&b&&!(f&b),os=z.os,j=(g,p)=>{if(!neuf){lache(MORCEAUX[g],p.x,p.y+.15,p.z,hasard(-3,3),hasard(4,6),hasard(-3,3),z.a);S.joue("metal",z.x,z.z)}};z.nf=f;
  if(z.type==="blinde"){z.casque=f&8?1:0;z.armure=f&16?1:0;if(perd(8)||neuf&&!(f&8)){os[O.hat].scale.setScalar(.001);j("casqueB",z.tete)}if(perd(16)||neuf&&!(f&16)){os[O.vest].scale.setScalar(.001);j("gilet",z.torse)}}
  else if(perd(4)){z.casqueOn=false;os[O.hat].scale.setScalar(.001);j("casque",z.tete)}else z.casqueOn=!!(f&4);
  const b=f>>7&3;if(b<z.bras||neuf&&b<2){for(let i=b;i<2;i++){const c=i?"armL":"armR",e=os[O[c]];if(e.scale.x>.5){e.scale.setScalar(.001);if(!neuf)lache(MORCEAUX.bras,z.torse.x,z.torse.y,z.torse.z,hasard(-3,3),hasard(3,6),hasard(-3,3))}}z.bras=b}
  if(on(1)||neuf&&f&1){z.att=1;z.crach=f&2?1:0;z.dAtt=z.crach?.9:z.T.rate*.85}
  if(on(32)){z.sort=1;terreEffet(z.x,z.z,9);S.joue("terre",z.x,z.z)}z.feuOn=f&64;
}
/* chez l'invité : les zombies glissent entre deux nouvelles, tout le reste (animation, sang, sons) est calculé ici */
LIGNE.pasGuest=dt=>{
  iYeux=0;let pres=99;
  for(let i=ZL.length-1;i>=0;i--){const z=ZL[i];if(z.mort){mourir(z,dt,i);continue}
    if(z.perdu){z.perdu-=dt;if(z.perdu<=0){z.perdu=0;morts.add(z.id);mortZ(z,"corps",false,0,0,0,"")}}
    const v=z.sv.lit(),ox=z.x,oz=z.z;if(v){z.x=v[0];z.z=v[1];z.a=v[2]}z.allure=vers(z.allure,min(12,hypot(z.x-ox,z.z-oz)/max(dt,.004)),7,dt);
    const d=hypot(z.x-J.x,z.z-J.z),dv=hypot(z.x-camera.position.x,z.z-camera.position.z);pres=min(pres,d);z.m.trait.visible=dv<34;z.m.castShadow=dv<22;
    z.cri-=dt*(z.type==="kamikaze"&&d<14?3:1);if(z.cri<=0){z.cri=hasard(3,9);S.joue(z.type,z.x,z.z,d<20?1:.7)}
    if(z.sort>0){z.sort=max(0,z.sort-dt*(z.type==="boss"?.6:.85));if(random()<dt*14)terreEffet(z.x,z.z,1)}
    if(z.att>0)z.att=max(0,z.att-dt/z.dAtt);if(z.att<=0)z.crach=0;
    if(z.feuOn)z.feu=min(1,z.feu+dt*2.4);else z.feu=max(0,z.feu-dt);if(z.type==="kamikaze"&&d<13){z.bip=(z.bip||0)-dt;if(z.bip<=0){z.bip=borne(d*.045,.08,.5);S.joue("bip",z.x,z.z)}}
    if(z.type==="boss"&&z.phase!=="marche"){z.pt=max(0,z.pt-dt);const u=1-z.pt/z.dur;z.y=z.phase==="saut"&&u>.35&&u<.7?sin((u-.35)/.35*PI)*2.4:0;if(z.phase==="frappe"&&!z.fr&&z.pt<.5){z.fr=1;S.joue("choc",z.x,z.z);secousse(max(0,.4-d*.02))}if(z.phase==="charge"&&random()<dt*30)terreEffet(z.x,z.z,1)}else z.y=0;
    if(z.ecr>0)z.ecr-=dt;animeZ(z,dt,d);yeuxZ(z)}
  finYeux();majCrachats(dt);majOndeBoss(dt);majBarres();
  for(const d of DEF){if(d.ap<1){d.ap=min(1,d.ap+dt*5);d.m.scale.setScalar(.4+.6*d.ap+sin(d.ap*PI)*.22)}if(d.trem>0){d.trem-=dt;d.m.position.x=d.x+hasard(-.05,.05)}else d.m.position.x=d.x;
    if(d.type==="tourelle"){const c=d.ci&&ZL.find(q=>q.id===d.ci&&!q.mort);d.cad-=dt;if(c){const e=angle(atan2(c.x-d.x,c.z-d.z)-d.a-d.ta);d.ta+=borne(e,-7*dt,7*dt);if(abs(e)<.3&&d.cad<=0){d.cad=.13;const a=d.ta+d.a,bx=d.x+sin(a)*.7,bz=d.z+cos(a)*.7;S.joue("tourelle",d.x,d.z);trace(bx,.98,bz,c.torse.x,c.torse.y,c.torse.z);flashLumiere(bx,1,bz,1.2,0xffc35a,30,10);if(random()<.4)sang(c.torse.x,c.torse.y,c.torse.z,0,.4,0,3)}}d.tete.rotation.y=d.ta}}
  if(coups.size&&(tCoups-=dt)<=0){tCoups=.1;const l=[...coups.values()];coups.clear();LIGNE.dire({k:"t",l})}
  return pres;
};
/* un invité touche un zombie : le sang et les chiffres tout de suite, la vie chez l'hôte */
LIGNE.touche=(z,deg,zone,x,y,zz,dx,dy,dz)=>{
  let d=deg,crit=zone==="tete",metal=false;if(crit){if(z.casque>0){d*=.3;crit=false;metal=true}else d*=2.5}else if(zone==="jambe")d*=.75;if((zone==="corps"||zone==="boum")&&z.armure>0){d*=.28;metal=true}
  if(metal){etincelles(x,y,zz,-dx,.3,-dz,6);S.joue("metal",x,zz,.5)}else{sang(x,y,zz,-dx*.5,.4,-dz*.5,crit?11:6,1,z.type==="cracheur"?.9:.42);S.joue("chair",x,zz)}
  chiffre(x,y+.25,zz,d,crit?"crit":metal?"metal":"norm");z.chocV+=(crit?-1:1)*min(1.5,deg/45)*(z.type==="boss"?.08:z.type==="blinde"?.3:1)*7;
  const k=z.id+ZC[zone],o=coups.get(k);if(o)o[1]+=round(deg);else coups.set(k,[z.id,round(deg),ZC[zone],n2(dx),n2(dy),n2(dz)]);return false};

/* ---------- messages ---------- */
function recoit(u,m){
  if(!P)return;const h=u===SL._.hostUid,H=LIGNE.hote,moi=SL.moi;
  switch(m.k){
    /* vers l'hôte */
    case"t":if(H&&Array.isArray(m.l))for(const [i,d,zo,x,y,z] of m.l){const q=ZL.find(e=>e.id===i);if(!q||q.mort||!(d>0))continue;const c=zo==="t"?q.tete:q.torse;toucheZ(q,min(d,4000),ZONES[zo]||"corps",c.x,c.y,c.z,+x||0,+y||0,+z||0,"u:"+u)}break;
    case"tb":if(H&&BARILS[m.i])toucheBaril(BARILS[m.i],+m.d||0,"u:"+u);break;
    case"ad":if(H){const d=DEF.find(q=>q.id===m.i);if(d)abimeDef(d,+m.d||0)}break;
    case"df":if(H&&DEFS[m.t]&&Array.isArray(m.p)){creeDef(m.t,m.p[0],m.p[1],m.p[2])}break;
    case"kl":if(H)leurre(+m.x||0,+m.z||0);break;
    case"go":if(H&&PART.repos>1)PART.repos=.01;break;
    case"iv":if(H)invs[u]=m.d;break;
    case"ac":if(H){const a=ARTICLES.find(q=>q.id===m.id),p=Math.max(0,+m.p||0),ok=!!a&&J.argent>=p;if(ok){J.argent-=p;dit(u,a)}LIGNE.dire({k:"ok",u,id:m.id,o:ok?1:0})}break;
    /* de l'hôte */
    case"ok":if(h&&m.u===moi){attend=null;const a=ARTICLES.find(q=>q.id===m.id);if(!a)break;if(m.o)livre(a);else{S.joue("non");majBoutique();a.e.classList.remove("refus");void a.e.offsetWidth;a.e.classList.add("refus")}}else if(h&&m.o){const a=ARTICLES.find(q=>q.id===m.id);if(a)dit(m.u,a)}break;
    case"ah":{const a=ARTICLES.find(q=>q.id===m.id);if(h&&a)dit(u,a)}break;
    case"m":if(h&&!H){morts.add(m.i);const z=ZL.find(q=>q.id===m.i);if(!z||z.mort)break;const d=m.d||[0,0,0];if(m.u===moi){J.stats.morts++;if(m.c)J.stats.tetes++;if(m.z!=="auto"&&m.z!=="boum"){marqueTir(true);S.joue("tue",null,null,.45)}if(m.p)chiffre(z.x,z.tete.y+.35,z.z,m.p,"gain")}mortZ(z,m.z,!!m.c,d[0],d[1],d[2],"")}break;
    case"x":if(h&&!H&&m.p)effetExplosion(m.p[0],m.p[1],m.p[2],+m.r||5,+m.d||0);break;
    case"on":if(h&&!H)ondeBoss(m.x,m.z);break;
    case"cr":if(h&&!H&&m.p&&m.v)lanceCrachat(m.p[0],m.p[1],m.p[2],m.v[0],m.v[1],m.v[2]);break;
    case"b":if(h&&m.u===moi&&hypot(J.x-m.x,J.z-m.z)<6.5)blesse(+m.d||0,m.x,m.z);break;
    case"po":if(h&&m.u===moi&&m.v)pousseP(J,m.v[0],m.v[1],m.v[2]);break;
    case"vg":if(h&&!H){S.joue("sirene",null,null,.9);annonce(m.a,m.b);SM.cible=m.n%5===0?1:min(.9,.45+m.n*.03)}break;
    case"nt":if(h&&!H)vagueFinie(+m.n||0,+m.p||0);break;
    /* entre joueurs */
    case"rl":if(m.u===moi&&J.terre>0){debout(40);message(nomDe(u)+" t’a relevé !",3)}else if(m.u!==moi)message(nomDe(u)+" a relevé "+nomDe(m.u),2.5);break;
    case"vm":{const a=AUTOS[m.i];if(a&&a===J.auto&&P.joueurs.findIndex(q=>q.uid===u)<P.moi){descend(true);message(nomDe(u)+" a pris le volant avant toi")}else if(a&&a!==J.auto)a.occ=u}break;
    case"vd":{const a=AUTOS[m.i];if(a&&a!==J.auto&&m.p){a.occ=null;a.pil.visible=false;a.x=m.p[0];a.z=m.p[1];a.a=m.p[2];a.v=a.vx=a.vz=0;placeAuto(a);const f=AMIS.find(q=>q.uid===u);if(f&&f.auto===a)f.auto=null}}break;
    case"pg":if(m.p)repere(u,m)
  }
}
const dit=(u,a)=>{if(u!==SL.moi)message(nomDe(u)+" achète : "+a.nom,2.2)};
/* cagnotte commune : l'hôte paie, puis livre */
LIGNE.achat=(a,p)=>{if(!LIGNE.on)return;if(LIGNE.guest){if(attend&&performance.now()-attend<2500)return;attend=performance.now();LIGNE.dire({k:"ac",id:a.id,p})}else LIGNE.dire({k:"ah",id:a.id})};

/* ---------- à terre, relevé, hors combat ---------- */
LIGNE.tombe=()=>{if(BOUT)boutique();J.terre=TERRE;J.pv=0;fType=null;fantome.visible=false;for(const k of ORDRE)VUES[k].g.visible=false;S.joue("fin",null,null,.4);W.rech=0;SOURIS.g=SOURIS.d=false};
function debout(pv){J.terre=0;J.out=false;J.pv=pv;J.inv=2.5;J.y=0;J.vx=J.vy=J.vz=0;J.pitch=0;tRouge=0;montreArme(J.cur);S.joue("fanfare",null,null,.5)}
const suitAmi=()=>AMIS.find(actif)||AMIS.find(a=>!a.absent&&a.etat===1)||null;
LIGNE.majKO=dt=>{
  if(J.terre>0){J.terre-=dt;const u=TERRE-J.terre;if(J.terre<=0){J.terre=0;J.out=true;return}
    const k=lisse(u/.6);camera.position.set(J.x,mix(1.62,.42,k)+J.y,J.z);camera.rotation.set(J.pitch*.6+.12*k,J.yaw,.5*k);if(camera.fov!==75){camera.fov=75;camera.updateProjectionMatrix()}J.y=max(0,J.y-dt*5);return}
  const a=suitAmi();if(!a)return;J.x=a.x;J.z=a.z;J.y=0;const d=4.4,ph=borne(J.pitch,-.9,.25),hx=sin(J.yaw)*cos(ph),hz=cos(J.yaw)*cos(ph),y=1.9,im=rayon(a.x,y,a.z,hx,-sin(ph)+.12,hz,d+.3,a.auto?a.auto.o:null),L=im.d<d+.3?max(1.2,im.d-.3):d;
  _v.set(a.x+hx*L,max(.5,y+(-sin(ph)+.12)*L),a.z+hz*L);camera.position.lerp(_v,1-exp(-12*dt));camera.lookAt(a.x,1.5+(a.y||0),a.z);if(camera.fov!==75){camera.fov=75;camera.updateProjectionMatrix()}
};
const aRelever=()=>{if(!P||KO()||J.auto)return null;let m=2.5,r=null;for(const a of AMIS)if(!a.absent&&a.etat===1){const d=hypot(a.x-J.x,a.z-J.z);if(d<m){m=d;r=a}}return r};
LIGNE.texteE=()=>{cible=LIGNE.on?aRelever():null;return cible?"Relever "+cible.n+" (maintiens)":""};
/* fin de vague : tout le monde se relève */
LIGNE.finVague=n=>{
  if(!LIGNE.on)return;vagues++;if(KO()){const a=suitAmi();if(J.out&&a){const p=pousser(a.x+1.2,a.z+.6,.36);J.x=p.x;J.z=p.z}debout(60);message("Tu es de retour !",3)}
  if(n%5===0){const d=mesAffaires();if(LIGNE.guest)LIGNE.dire({k:"iv",d});else{invs[SL.moi]=d;setTimeout(()=>{if(P&&!finie)sauve(n)},2000)}}
};
const mesAffaires=()=>({w:ORDRE.map(n=>J.armes[n].a?J.armes[n].niv+1:0),s:[J.stock.barricade,J.stock.tourelle,J.stock.mine],g:ceil(J.gilet)});
function rends(d){if(!d||!Array.isArray(d.w))return;ORDRE.forEach((n,i)=>{const w=J.armes[n];if(d.w[i]>0){w.a=true;w.niv=min(5,d.w[i]-1);w.bal=chargMax(n);w.res=ARMES[n].res}});if(d.s){J.stock.barricade=+d.s[0]||0;J.stock.tourelle=+d.s[1]||0;J.stock.mine=+d.s[2]||0}J.gilet=min(100,+d.g||0);const b=[...ORDRE].reverse().find(n=>J.armes[n].a);J.cur=b||"pistolet"}
/* sauvegarde du groupe : records, et point de reprise après chaque Colonel battu */
function sauve(n){
  if(!LIGNE.hote)return false;const d=copie(sv);d.rv=max(d.rv|0,PART.repos>0||finie?PART.vague:PART.vague-1);d.rs=max(d.rs|0,PART.score);
  if(n&&n>=((d.cp&&d.cp.v)|0))d.cp={v:n,a:J.argent,j:copie(invs)};if(finie)d.n=(d.n|0)+1;sv=d;return SL.sauver(d);
}

/* ---------- montrer un endroit (touche A) ---------- */
const reperes={};const gRep=(()=>{const b=new Bati();b.add(cone(.22,.42,4),0xffc935,{p:[0,.21,0],r:[PI,0,0],lum:1});b.add(cone(.22,.2,4),0xffc935,{p:[0,.52,0],lum:1});return b.geo()})();
let tPing=0;
LIGNE.ping=()=>{
  if(!LIGNE.on||!P||PART.etat!=="jeu"||performance.now()-tPing<700)return;tPing=performance.now();
  if(J.terre>0){const m={k:"pg",p:[n1(J.x),1.2,n1(J.z)],t:"AU SECOURS !"};LIGNE.dire(m);repere(SL.moi,m);return}if(KO())return;
  camera.updateMatrixWorld();const e=camera.matrixWorld.elements,o=camera.getWorldPosition(V3()),d=[-e[8],-e[9],-e[10]],q=rayon(o.x,o.y,o.z,d[0],d[1],d[2],90,J.auto?J.auto.o:null),im={d:q.d,o:q.o},l=[];viseZ(o.x,o.y,o.z,d[0],d[1],d[2],im.d+.5,l);
  const m={k:"pg",p:[n1(o.x+d[0]*im.d),n1(max(.2,o.y+d[1]*im.d)),n1(o.z+d[2]*im.d)],t:"Par ici"};
  if(l.length){const z=l[0].z;m.i=z.id;m.t=NOMS[z.type]+" !";m.p=[n1(z.x),n1(z.tete.y),n1(z.z)]}else if(im.o&&im.o.auto)m.t=im.o.auto.nom;else if(im.o&&im.o.baril)m.t="Baril explosif";
  LIGNE.dire(m);repere(SL.moi,m);
};
function repere(u,m){let r=reperes[u];if(!r){const g=new THREE.Mesh(gRep,new THREE.MeshBasicMaterial({color:nomCoul(u),fog:false,depthTest:false,transparent:true}));g.renderOrder=9;scene.add(g);r=reperes[u]={g}}r.t=6;r.p=m.p.map(Number);r.i=m.i;r.txt=String(m.t||"").slice(0,30);r.g.visible=true;r.g.material.color.set(nomCoul(u));S.joue("piece",null,null,.7);onde(r.p[0],r.p[2],2.2,new THREE.Color(nomCoul(u)).getHex(),.6,.1)}
const nomCoul=u=>{const j=P&&P.joueurs.find(q=>q.uid===u);return j?j.coul:"#ffc935"};
function majReperes(dt){for(const u in reperes){const r=reperes[u];if(r.t<=0)continue;r.t-=dt;const z=r.i&&ZL.find(q=>q.id===r.i);if(z){if(z.mort)r.t=min(r.t,.3);r.p=[z.x,z.tete.y,z.z]}if(r.t<=0){r.g.visible=false;continue}const d=hypot(r.p[0]-camera.position.x,r.p[2]-camera.position.z),k=max(1,d*.055);r.g.scale.setScalar(k);r.g.position.set(r.p[0],r.p[1]+.35+.1*sin(horloge*6),r.p[2]);r.g.rotation.y=horloge*2.5;r.g.material.opacity=min(1,r.t*2);
  SL.etiquette("rep"+u,(u===SL.moi?"":nomDe(u)+" : ")+r.txt+" · "+round(hypot(r.p[0]-J.x,r.p[2]-J.z))+" m",nomCoul(u),camera,r.p[0],r.p[1]+.35+.8*k,r.p[2],{pres:20})}}

/* ---------- à chaque image ---------- */
LIGNE.pas=dt=>{
  if(!LIGNE.on||!P)return;
  for(const a of AMIS)if(!a.absent){placeAmi(a,dt);if(a.etat<2)SL.etiquette("ami"+a.uid,a.n+(a.etat===1?" à terre · "+a.terre+" s":a.fl&16?" (boutique)":""),a.etat===1?"#c81e1e":a.coul,camera,a.x,(a.y||0)+(a.etat===1?1.1:2.35),a.z,{pres:18})}
  majReperes(dt);
  /* relever */
  const E0=TOUCHES.KeyE&&cible&&!BOUT&&!SL.ouvert;if(E0&&(!relU||relU===cible.uid)){relU=cible.uid;rel+=dt/2.4;if(rel>=1){LIGNE.dire({k:"rl",u:cible.uid});cible.etat=0;S.joue("fanfare",null,null,.5);message("Tu as relevé "+cible.n+" !",2.5);rel=0;relU=null;TOUCHES.KeyE=false}}else{rel=0;relU=null}
  const aide=J.terre>0?AMIS.find(a=>a.rel>0&&hypot(a.x-J.x,a.z-J.z)<3.2):null;
  if(J.terre>0){cls("secours","hide",false);txt("sec_t",aide?aide.n+" te relève…":"TU ES À TERRE");txt("sec_s",aide?"Tiens bon":"Un ami peut te relever avec E · A : appeler à l’aide · "+ceil(J.terre)+" s");sty("sec_i","transform","scaleX("+(aide?aide.rel/100:J.terre/TERRE).toFixed(3)+")");cls("sec_b","hide",false)}
  else if(J.out){const a=suitAmi();cls("secours","hide",false);txt("sec_t","HORS COMBAT");txt("sec_s","Tu reviens à la fin de la vague."+(a?" Tu regardes "+a.n+".":""));cls("sec_b","hide",true)}
  else if(rel>0){cls("secours","hide",false);txt("sec_t","Tu relèves "+(cible?cible.n:""));txt("sec_s","");sty("sec_i","transform","scaleX("+rel.toFixed(3)+")");cls("sec_b","hide",false)}else cls("secours","hide",true);
  if((tEq-=dt)<=0){tEq=.2;const h=AMIS.filter(a=>!a.absent).map(a=>`<div class="eq${a.etat?" bas":""}" style="--q:${a.coul}"><span><b>${SL.esc(a.n)}</b><em>${a.etat===1?"à terre "+a.terre+" s":a.etat===2?"hors combat":a.pv}</em></span><div class="jau"><i style="transform:scaleX(${max(0,a.etat?0:a.pv/100)})"></i></div></div>`).join("");if($("equipe").dataset.h!==h){$("equipe").dataset.h=h;$("equipe").innerHTML=h}sty("equipe","top",PART.repos>1?"176px":"146px")}
  if(!SL.live)return;envoie();
  if(LIGNE.hote){if(SL.du("zr",140))SL.monde(code());if(!finie){if(!joueurs().length){tPerdu+=dt;if(tPerdu>1.6)finir()}else tPerdu=0}}
};
function finir(){
  finie=true;const s=PART.score,rec=sv.rs|0,ok=sauve(0),L=[{n:SL.nom(SL.moi),c:P.joueurs[P.moi].coul,k:J.stats.morts}].concat(AMIS.map(a=>({n:a.n,c:a.coul,k:a.tues}))).sort((a,b)=>b.k-a.k);
  SL.terminer({w:vagues,titre:"Vague "+PART.vague+" : tout le monde à terre",texte:s>rec?"Nouveau record du groupe : "+s.toLocaleString("fr-FR")+" points !":"Score de l’équipe : "+s.toLocaleString("fr-FR")+" points. Record : "+rec.toLocaleString("fr-FR")+".",lignes:L.map(l=>({n:l.n,c:l.c,v:l.k+" zombie"+(l.k>1?"s":"")})),
    sauve:ok?"Le record du groupe est sauvegardé."+(sv.cp?" Vous pouvez repartir de la vague "+(sv.cp.v+1)+".":""):"",rejouer:"Rejouer",delai:900});
}

/* ---------- la manche ---------- */
function preparer(p){
  P=p;sv=copie(p.save);rep=new SL.Replique();morts=new Set();coups.clear();rel=0;relU=null;tPerdu=0;finie=false;tirs=0;invs={};attend=null;vagues=0;
  for(const a of AMIS)retireAmi(a);commence(true);
  LIGNE.on=true;LIGNE.hote=p.hote;LIGNE.guest=!p.hote;LIGNE.nb=p.joueurs.length;AMIS.length=0;p.joueurs.forEach((j,i)=>{if(i!==p.moi)AMIS.push(creeAmi(j))});for(const a of AUTOS)a.occ=null;
  J.x=DEPART.x+(p.moi%2)*1.7-.8;J.z=DEPART.z+(p.moi>>1)*1.8;J.argent=300+200*(LIGNE.nb-1);
  const cp=+p.opt.dep&&sv.cp&&sv.cp.v>0?sv.cp:null;if(cp){PART.vague=cp.v|0;J.argent=max(J.argent,cp.a|0);rends((cp.j||{})[SL.moi]);PART.repos=16}else PART.repos=10;
  montreArme(J.cur);camera.position.set(J.x,1.62,J.z);camera.rotation.set(0,J.yaw,0);cls("equipe","hide",false);$("equipe").dataset.h="";
}
LIGNE.montre=()=>{for(const u in reperes){reperes[u].t=0;reperes[u].g.visible=false}$("equipe").innerHTML="";$("equipe").dataset.h="";$("secours").classList.add("hide")};
LIGNE.pause=()=>{if(P&&SL.live)SL.pause()};
LIGNE.dire=o=>{if(LIGNE.on&&SL.live)SL.dire(o)};
function stop(){for(const a of AMIS)retireAmi(a);AMIS.length=0;for(const a of AUTOS)a.occ=null;P=null;LIGNE.on=LIGNE.hote=LIGNE.guest=false;LIGNE.nb=1}
const tire0=tire;tire=function(){const n=J.stats.tirs;tire0();if(J.stats.tirs!==n)tirs++};
SL.init({id:"zonerouge",nom:"ZONE ROUGE",max:4,sous:"De 2 à 4, en équipe contre les zombies. La cagnotte est commune. Un ami à terre ? Va le relever avant la fin du décompte.",
  fond:"#17111e",accent:"#ffc935",encre:"#0b0810",papier:"#fffaf0",police:"Nunito",go:"Survivez !",
  options:[{k:"dep",nom:"Départ",val:[[1,"Après le dernier boss battu"],[0,"Vague 1"]],def:1}],
  pretMenu:()=>PART.etat==="menu",
  resume:d=>"Record : vague <b>"+(d.rv|0)+"</b>, <b>"+(d.rs|0).toLocaleString("fr-FR")+"</b> points."+(d.cp?"<br><small>Reprise possible à la vague "+((d.cp.v|0)+1)+", avec vos armes et "+(d.cp.a|0).toLocaleString("fr-FR")+" $.</small>":""),
  menuOuvert:o=>{relache();if(o&&BOUT){BOUT=false;ecran(null)}},
  preparer,partir:()=>{PART.etat="jeu";ecran(null);hudArmes();S.init();verrou();annonce("ZONE ROUGE",PART.vague?"Reprise à la vague "+(PART.vague+1):"Restez groupés");message("Clique dans le jeu pour viser · A : montrer un endroit · E : relever un ami",7)},
  bip:c=>S.joue(c?"bip":"piece",null,null,.6),
  recevoir:recoit,position:recoitPos,mondeRecu:lisMonde,
  parti:u=>{const a=AMIS.find(q=>q.uid===u);if(!a)return;a.absent=true;a.etat=2;retireAmi(a);LIGNE.nb=1+AMIS.filter(q=>!q.absent).length;for(const k of AUTOS)if(k.occ===u){k.occ=null;k.pil.visible=false}},
  avant:()=>{if(LIGNE.hote&&P&&!finie)sauve(0)},
  fini:r=>{SL.xp(3+min(12,(r&&r.w|0)*1.5));if(BOUT){BOUT=false}relache();PART.etat="attente";ecran(null);S.maj(0,false);SM.cible=.05;if(document.pointerLockElement)document.exitPointerLock()},
  reprendre:()=>{if(P&&SL.live)verrou()},
  arreter:()=>{stop();menu()}
});
SL.boucle(dt=>{if(P&&PART.etat==="jeu")pas(dt)});
$("bl").classList.remove("hide");
})();
