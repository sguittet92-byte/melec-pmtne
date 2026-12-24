/* RANIQUE — à deux en ligne, en équipe. L'hôte fait vivre la pizzeria (personnel, clients, objets) ; l'invité ne calcule
   que son rat et demande ses actions à l'hôte. Un rat attrapé finit en cage : son ami peut ronger les barreaux.
   Les deux en cage : service perdu. */
(function(){
"use strict";
if(!window.SALON||typeof THREE==="undefined")return;
var S=SALON,Q=null,sim=null,P=null,autre=null,moi=null,rep=null,cageM=null,sv=null,tDep=0,finie=false,tFin=0,suivi=null,pret=false;
var ST=["norm","grimpe","soupe","cache","pris","nid","cage","fige"],LIBRES={norm:1,grimpe:1,soupe:1,cache:1},PS=["pose","dyn","tenu","fini"];
var i2=function(x){return Math.round((x||0)*100)},r1=function(x){return Math.round((x||0)*10)/10},r2=function(x){return Math.round((x||0)*100)/100},pf=function(){return performance.now()/1000};
var copie=function(o){return JSON.parse(JSON.stringify(o||{}))};

/* ---------- mon rat vers l'autre joueur, et le sien vers moi ---------- */
function envoieRat(){
  var R=sim.rat;S.pos([Math.round(S.now()),R.F|0,ST.indexOf(R.st),i2(R.x),i2(R.y),i2(R.z),i2(R.yaw),i2(R.vit),(R.sol?1:0)|(R.court?2:0)|(R.furtif?4:0)|(R.mord>0?8:0)|(R.rire>0?16:0)|(R.elec>0?32:0)|(R.derap>0?64:0)|(R.farine>0?128:0)|(R.invul>0?256:0),i2(R.vy),i2(R.monte)].join(","));
}
function recoitRat(u,t){
  if(!sim||!autre||u!==P.joueurs[autre.n].uid)return;var v=t.split(",").map(Number);if(v.length<11||v.some(isNaN))return;var r=autre,st=ST[v[2]]||"norm";
  if(S.hote){if(v[1]!==(r.F|0)||!LIBRES[r.st]||!LIBRES[st])return;
    if(st!==r.st){if(r.st==="soupe"){r.soupeCd=1;r.traces="sauce";r.tracesT=9}if(r.st==="cache")r.cache=null;if(st==="cache"||st==="soupe")return;r.st=st}}
  else r.st=st;
  suivi.ajoute(v[0],[v[3]/100,v[4]/100,v[5]/100,v[6]/100,v[7]/100,v[8],v[9]/100,v[10]/100]);
}
function placeAutre(r){
  if(S.hote&&!LIBRES[r.st])return;var v=suivi.lit();if(!v)return;var f=v[5]|0;
  r.x=v[0];r.y=v[1];r.z=v[2];r.yaw=v[3];r.vit=v[4];r.sol=f&1;r.court=!!(f&2);r.furtif=!!(f&4);if(f&8)r.mord=Math.max(r.mord,.05);else if(!S.hote)r.mord=0;if(f&16)r.rire=Math.max(r.rire,.05);else if(!S.hote)r.rire=0;
  r.elec=f&32?.1:0;r.derap=f&64?.1:0;if(f&128)r.farine=Math.max(r.farine,.2);if(!S.hote)r.invul=f&256?1:0;r.vy=v[6];r.monte=v[7];r.vx=Math.sin(r.yaw)*r.vit;r.vz=Math.cos(r.yaw)*r.vit;
  if(S.hote){r.crs=(r.crs||0)+r.vit/60;if(r.crs>45)sim.objFlags.bouge=1;if(r.sol&&r.y>7&&r.x<8&&r.y<8)sim.objFlags.grimpe=1}
}
/* l'hôte change l'état du rat de l'invité (attrapé, sorti du trou…) : l'invité doit suivre */
function force(r){
  if(!S.hote||!sim||r===sim.rat)return;r.F=(r.F|0)+1;suivi=new S.Suivi([3]);var c=r.cap;
  S.dire({k:"F",F:r.F,st:r.st,x:r2(r.x),y:r2(r.y),z:r2(r.z),vx:r1(r.vx),vy:r1(r.vy),vz:r1(r.vz),w:r2(r.yaw),iv:r1(r.invul),tr:r.trou,so:r.soupe||0,ca:r.cache?r.cache.id:-1,el:r1(r.elec),ri:r1(r.rire),cap:r.st==="pris"&&c?c:0});
}
function subit(m){
  var R=sim.rat;R.F=m.F;R.st=m.st;R.x=R.px=m.x;R.y=R.py=m.y;R.z=R.pz=m.z;R.vx=m.vx;R.vy=m.vy;R.vz=m.vz;R.yaw=R.pyaw=m.w;R.invul=m.iv;R.trou=m.tr;R.elec=m.el;R.rire=m.ri;R.sol=0;R.coy=0;R.vit=Math.hypot(m.vx,m.vz);
  R.soupe=m.so||null;R.soupeT=0;R.soupeOk=1;R.cache=m.ca>=0?sim.W.caches[m.ca]:null;R.cap=m.cap||null;
  if(m.st==="norm"&&Q.mode==="nid"&&!document.querySelector("#ecran.on"))Q.modeDuo("jeu");
}

/* ---------- le monde ---------- */
function codeMonde(){
  var W=sim.W,F=W.F,g=[],p=[],f=[],i,o;
  for(i=0;i<sim.gens.length;i++){o=sim.gens[i];g.push([o.id,[o.kind,o.look.n,r1(o.x),r1(o.z),r2(o.yaw),o.st,r1(o.stT),r1(o.vit),
    (o.assis?1:0)|(o.chasse?2:0)|(o.tient?4:0)|(o.ecoute?8:0)|(o.tient_?16:0)|(o.note>0?32:0)|(o.bosse?64:0)|(o.sansToque?128:0)|(o.voit>0?256:0)|(o.frise>0?512:0)|(o.fouille>0?1024:0)|(o.pause>0?2048:0)|(o.tele>0?4096:0)|(o.fonce>0?8192:0),
    o.visage||"",o.ai||"",r1(o.att),r1(o.sursaut),r1(o.debout),r1(o.sus),r1(o.y)].join(";")])}
  for(i=0;i<sim.props.length;i++){o=sim.props[i];if(o.st==="fini")continue;var t=o.st==="tenu"&&sim.rats.some(function(r){return r.porte===o});
    p.push([o.id,t?o.t+";2":[o.t,PS.indexOf(o.st),r2(o.x),r2(o.y),r2(o.z),r1(o.rx),r1(o.ry),r1(o.rz),(o.cale?1:0)|(o.boum?2:0)|(o.etag?4:0),o.roul?r1(o.roul):0,o.table==null?-1:o.table].join(";")])}
  for(i=0;i<sim.flaques.length;i++){o=sim.flaques[i];f.push([o.id,[o.type,r1(o.x),r1(o.z),r1(o.r),r1(o.rot)].join(";")])}
  var a=sim.rats.map(function(r){return r.porte?r.porte.id:0});
  return rep.code({g:g,p:p,f:f},[r1(sim.rep),r2(sim.alerte),sim.combo,r1(sim.comboT),sim.comboPts,Math.floor(sim.score),sim.sac,sim.banque,r1(sim.noir),r1(sim.pluie),sim.obj,sim.enChasse?1:0,(sim.pouvoirs.saut?1:0)|(sim.pouvoirs.pet?2:0),a[0],a[1],sim.rats[0].cageN|0,sim.rats[1].cageN|0,
    W.T.map(function(t){return t.nappe?1:0}).join(""),W.C.map(function(c){return c.casse>0?9:c.coups|0}).join(""),
    F.cable.casse>0?9:F.cable.coups|0,F.robinet.ouvert>0?1:0,F.bouton.chaud>0?1:0,F.cale.libre?9:F.cale.coups|0,r2(F.porte.a),r1(sim.stats.temps),sim.captures,sim.comboMax]);
}
function lisMonde(t){
  if(!sim||S.hote)return;
  var X=rep.lis(t,function(k,id,s){
    var v=s.split(";"),o,n=function(i){return+v[i]||0};
    if(k==="g"){o=sim.gens.find(function(q){return q.id===id});if(!o){o=sim.api.personne(v[0],{n:v[1],voix:1},n(2),n(3));o.id=id;o.yaw=n(4)}
      if(!o.sv)o.sv=new S.Suivi([2]);o.sv.ajoute(S.now(),[n(2),n(3),n(4)]);o.st=v[5];o.stT=n(6);o.vit=n(7);var f=n(8);o.assis=f&1;o.chasse=f&2;o.tient=f&4;o.ecoute=f&8?1:null;o.tient_=f&16?[]:null;o.note=f&32?1:0;o.bosse=f&64;o.sansToque=f&128;o.voit=f&256?1:0;o.frise=f&512?1:0;o.fouille=f&1024?1:0;o.pause=f&2048?1:0;o.tele=f&4096?1:0;o.fonce=f&8192?1:0;
      o.visage=v[9];o.ai=v[10];o.att=n(11);o.sursaut=n(12);o.debout=n(13);o.sus=n(14);o.y=n(15)}
    else if(k==="p"){o=sim.props.find(function(q){return q.id===id});if(!o){o=sim.api.creerObjet(v[0],n(2),0,n(4));o.id=id;o.y=n(3)}
      var st=PS[n(1)]||"pose",dep=o.st;o.st=st;if(v.length<4)return;o.rx=n(5);o.ry=n(6);o.rz=n(7);f=n(8);o.cale=f&1;o.boum=f&2?1:0;o.fuse=f&2?1:0;o.etag=f&4?1:0;o.roul=n(9);o.table=n(10)<0?null:n(10);
      if(st==="pose"&&dep!=="dyn"){o.x=n(2);o.y=n(3);o.z=n(4);o.c=null}else o.c=[n(2),n(3),n(4)]}
    else if(k==="f"){o=sim.flaques.find(function(q){return q.id===id});if(!o)sim.flaques.push(o={id:id,vie:99});o.type=v[0];o.x=n(1);o.z=n(2);o.R=n(3);if(o.r===undefined)o.r=o.R*.5;o.rot=n(4)}
  },function(k,ids){var a=k==="g"?"gens":k==="p"?"props":"flaques";sim[a]=sim[a].filter(function(o){return ids[o.id]})},
  function(k,id){id=+id;var a=k==="g"?"gens":k==="p"?"props":"flaques";sim[a]=sim[a].filter(function(o){return o.id!==id})});
  if(!X)return;var W=sim.W,F=W.F;
  sim.rep=X[0];sim.alerte=X[1];sim.combo=X[2];sim.comboT=X[3];sim.comboPts=X[4];sim.score=X[5];sim.sac=X[6];sim.banque=X[7];sim.noir=X[8];sim.pluie=X[9];sim.obj=X[10];sim.enChasse=X[11];sim.pouvoirs={};if(X[12]&1)sim.pouvoirs.saut=1;if(X[12]&2)sim.pouvoirs.pet=1;
  sim.rats.forEach(function(r,i){var id=X[13+i];r.porte=id?sim.props.find(function(p){return p.id===id})||null:null;r.cageN=X[15+i]});
  W.T.forEach(function(t,i){t.nappe=X[17][i]==="1"});W.C.forEach(function(c,i){var q=+X[18][i];c.casse=q===9?9:0;c.coups=q===9?0:q;c.siege.off=c.dos.off=q===9?1:0});
  F.cable.casse=X[19]===9?20:0;F.cable.coups=X[19]===9?0:X[19];F.robinet.ouvert=X[20];F.bouton.chaud=X[21];F.cale.libre=X[22]===9?1:0;F.cale.coups=X[22]===9?0:X[22];F.porte.c=X[23];sim.stats.temps=X[24];sim.captures=X[25];sim.comboMax=X[26];
}
/* chez l'invité, entre deux nouvelles de l'hôte */
function pasInvite(dt){
  var k=1-Math.exp(-13*dt),i,o,v;placeAutre(autre);
  for(i=0;i<sim.gens.length;i++){o=sim.gens[i];v=o.sv&&o.sv.lit();if(v){o.x=v[0];o.z=v[1];o.yaw=v[2]}o.phase+=dt;if(o.stT>0)o.stT-=dt;if(o.sursaut>0)o.sursaut-=dt;if(o.att>0)o.att-=dt}
  for(i=0;i<sim.props.length;i++){o=sim.props[i];if(!o.c)continue;if(Math.abs(o.c[0]-o.x)+Math.abs(o.c[2]-o.z)>9){o.x=o.c[0];o.y=o.c[1];o.z=o.c[2]}o.x+=(o.c[0]-o.x)*k;o.y+=(o.c[1]-o.y)*k;o.z+=(o.c[2]-o.z)*k;if(o.st==="pose"&&Math.abs(o.c[0]-o.x)+Math.abs(o.c[1]-o.y)+Math.abs(o.c[2]-o.z)<.02){o.x=o.c[0];o.y=o.c[1];o.z=o.c[2];o.c=null}}
  for(i=0;i<sim.flaques.length;i++){o=sim.flaques[i];o.r+=(o.R-o.r)*k*.4}
  var F=sim.W.F;F.porte.a+=((F.porte.c||0)-F.porte.a)*k;sim.W.T.forEach(function(t){if(t.choc)t.choc=Math.max(0,t.choc-dt*2)});
}
/* ce que l'hôte voit et entend, l'invité le voit et l'entend aussi */
var MUETS={trace:1,mord:1,flair:1,effort:1};
function surEv(e){if(MUETS[e.k])return;var o={};for(var k in e){var v=e[k];if(typeof v==="number")v=r1(v);if(v!==null&&v!==undefined)o[k]=v}S.dire({k:"ev",e:o})}

/* ---------- la manche ---------- */
function fabriqueCage(){
  if(cageM)return;var B=new Q.Bati(),i,j,c=0x59606f,s=1.75;
  B.add(Q.rbox(3.9,.25,3.9,.08),0x8a5a30,{p:[0,.12,0]});B.add(Q.rbox(3.9,.3,3.9,.08),c,{p:[0,3.7,0]});B.add(Q.cyl(.5,.5,.16,12),c,{p:[0,4.2,0],r:[Math.PI/2,0,0]});
  for(i=0;i<6;i++)for(j=0;j<4;j++){var a=-s+i*s*2/5,x=j===0?a:j===1?a:j===2?-s:s,z=j===0?-s:j===1?s:a;B.add(Q.cyl(.09,.09,3.5,6),c,{p:[x,1.9,z]})}
  cageM=new THREE.Mesh(B.geo(),Q.MAT.toon);cageM.castShadow=true;cageM.position.set(22.6,0,-14);
}
function preparer(p){
  P=p;finie=false;moi=p.joueurs[p.moi];sv=copie(p.save);rep=new S.Replique();suivi=new S.Suivi([3]);
  sim=Q.duo({graine:p.seed%16777215|1,diff:+p.opt.diff||0,duo:1,moi:p.moi,invite:p.hote?0:1,banque:sv.banque|0,pouvoirs:copie(sv.pouvoirs),carnet:copie(sv.carnet),obj:sv.obj|0,facile:false,
    rpc:function(o){var R=sim.rat;o.k="R";o.p=[r2(R.x),r2(R.y),r2(R.z),r2(R.yaw)];S.dire(o)},force:force,pasAutre:placeAutre,pasInvite:pasInvite});
  autre=sim.rats[1-p.moi];if(p.hote)sim.surEv=surEv;
  var h=sim.W.trous[0];sim.rats.forEach(function(r,i){r.st="norm";r.trou=0;r.x=r.px=h.x+h.nx*2.8;r.z=r.pz=h.z+(i?2:-2);r.y=r.py=0;r.yaw=r.pyaw=Math.PI/2;r.invul=4;r.F=0});
  Q.vue.yaw=Math.PI/2;Q.vue.pit=.22;fabriqueCage();Q.vue.scene.add(cageM);document.body.classList.add("enjeu");
}
function sauve(fin,v){
  if(!S.hote||!sim)return false;var d=copie(sv);d.banque=sim.banque;d.pouvoirs=copie(sim.pouvoirs);d.carnet=copie(sim.carnet);d.obj=Math.max(d.obj|0,Math.min(sim.obj,7));d.record=Math.max(d.record|0,Math.floor(sim.score));
  if(fin){d.n=(d.n|0)+1;if(v)d.vic=(d.vic|0)+1}sv=d;return S.sauver(d);
}
window.__rqFin=function(v){
  if(!P||finie)return;finie=true;tFin=pf();if(!S.hote)return;
  var s=sim,rec=sv.record|0,ok=sauve(true,v),t=s.stats.temps,df=+P.opt.diff||0;
  setTimeout(function(){if(!P)return;S.terminer({v:v?1:0,titre:v?"Pizza Grobidon fermée !":"Service perdu",texte:v?"À vous deux, vous avez fait tomber la réputation à 0 % en "+Math.floor(t/60)+" min "+Math.floor(t%60)+" s.":"Vous êtes tous les deux en cage. Gaston danse la tarentelle.",
    lignes:[{n:"Score de l’équipe",v:Math.floor(s.score)+" pts",d:Math.floor(s.score)>rec?"Nouveau record du groupe !":"Record du groupe : "+rec+" pts"},{n:"Meilleure réaction",v:"x"+(s.comboMax||0)},{n:"Bêtises trouvées par le groupe",v:Object.keys(s.carnet).length+"/12"}],
    sauve:ok?"Fromage, pouvoirs et carnet du groupe sont sauvegardés.":"",rejouer:"Rejouer",suivant:v&&df<2?{t:"Difficulté au-dessus",opt:{diff:df+1}}:null,delai:200})},v?1900:1300);
};
function recoit(u,m){
  if(!sim)return;
  if(m.k==="R"&&S.hote&&autre){var p=m.p;if(p&&LIBRES[autre.st]&&Math.hypot(p[0]-autre.x,p[2]-autre.z)<14){autre.x=p[0];autre.y=p[1];autre.z=p[2];autre.yaw=p[3]}sim.demande(autre,m);if(m.a==="achat"||m.a==="e"&&m.q==="trou")sauve()}
  else if(m.k==="F"&&!S.hote)subit(m);
  else if(m.k==="ev"&&!S.hote){var e=m.e;if(e.k==="betise"){sim.faites[e.id]=(sim.faites[e.id]||0)+1;sim.carnet[e.id]=(sim.carnet[e.id]||0)+1}if(e.k==="objectif")sim.obj=Math.max(sim.obj,7&(sim.obj+1));
    if(e.k==="fini"){sim.fini=e.v?"victoire":"defaite"}Q.evenement(e)}
}
var tS=0;
function tic(){
  if(!P||!sim)return;
  if(S.live&&Q.mode==="attente"&&S.now()>=S.debut){Q.modeDuo(S.ouvert?"pause":"jeu")}
  if(S.live){envoieRat();if(S.hote){if(S.du("rq",125))S.monde(codeMonde());if(pf()-tS>40){tS=pf();sauve()}}}
}
function branche(){
  var im=Q.vue.image;Q.vue.image=function(a,b,c){if(!(P&&document.hidden))im(a,b,c);if(P&&sim&&autre){tic();if(!autre.parti&&autre.st!=="nid"){S.etiquette("ami",P.joueurs[autre.n].n+(autre.st==="cage"?" (en cage)":autre.st==="pris"?" (attrapé !)":""),P.joueurs[autre.n].coul,Q.vue.cam,autre.x,autre.y+3,autre.z,{pres:26})}}};
}
var tB=setInterval(function(){if(window.__ranique){clearInterval(tB);Q=window.__ranique;branche();pret=true}},60);
S.init({id:"ranique",nom:"RANIQUE",max:2,sous:"À deux, en équipe : semez le bazar dans la même pizzeria. Si ton ami se fait attraper, va ronger sa cage. Si vous êtes tous les deux en cage, c'est perdu.",
  fond:"#3a1622",accent:"#ffc93c",encre:"#3a1a1f",papier:"#fff1d6",police:"Nunito",go:"Au bazar !",
  options:[{k:"diff",nom:"Difficulté",val:[[0,"Tranquille"],[1,"Normale"],[2,"Infernale"]],def:0}],
  pretMenu:function(){return pret&&Q.mode==="titre"},
  resume:function(d){var p=[];if(d.pouvoirs&&d.pouvoirs.saut)p.push("double saut");if(d.pouvoirs&&d.pouvoirs.pet)p.push("pet toxique");return"<b>"+(d.banque|0)+"</b> fromages au nid, <b>"+Object.keys(d.carnet||{}).length+"/12</b> bêtises trouvées, <b>"+(d.vic|0)+"</b> victoire"+((d.vic|0)>1?"s":"")+", record <b>"+(d.record|0)+"</b> pts"+(p.length?"<br><small>Pouvoirs : "+p.join(", ")+"</small>":"")},
  menuOuvert:function(o){if(!Q)return;Q.relache();if(o&&P&&Q.mode==="jeu")Q.modeDuo("pause")},
  preparer:preparer,partir:function(){tS=pf()},bip:function(c){Q.son.ui(c?"combo":"ok")},
  recevoir:recoit,position:recoitRat,mondeRecu:lisMonde,
  parti:function(){if(!autre)return;autre.parti=true;if(autre.porte){autre.porte.st="dyn";autre.porte=null}if(sim.rat.st==="cage")sim.liberer(sim.rat)},
  avant:function(){if(S.hote&&sim&&!finie)sauve()},
  fini:function(r){S.xp(r.v?12:5);Q.modeDuo("fin")},
  reprendre:function(){if(P&&S.live&&Q.mode==="pause")Q.modeDuo(sim.rat.st==="nid"?"nid":"jeu")},
  arreter:function(){P=null;autre=null;sim=null;if(cageM)Q.vue.scene.remove(cageM);Q.versTitre()}
});
S.boucle(function(dt){if(P)Q.tour(dt)});
window.__LIGNE={get sim(){return sim},get autre(){return autre},force:force};
})();
