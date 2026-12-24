/* DERNIER COLIS — course en ligne (2 à 4 joueurs). Chacun joue dans sa propre tour (même niveau, même effondrement) ;
   on voit les autres livreurs, on peut les bousculer. L'hôte note les arrivées et annonce le résultat. */
(function(){
"use strict";
if(!window.SALON||!window.__DC)return;
var X=__DC,J=X.jeu,S=SALON,P=null,A={},moi=null,fini=false,elim=false,arr={},tArr=0,choc=0,av=null,opD=null;
var NOMS=X.niveaux.map(function(n,i){return[i+1,(i+1)+". "+n.nom]});
var ANIM=["attente","marche","course","saut","chute","plane","grappin_vol","grappin_tir","rebord_tenu","rebord_monte","marche_mur","atterrissage","atterrissage_dur","frappe_enclume","victoire","attente_longue"];
var COLIS=["carton","ballon","enclume","aimant","final"];

/* ---------- les autres livreurs ---------- */
function avatar(j){
  var V=J.vue,g=new V.pilo.constructor(),c=X.clone(X.modele.scene),mat=null,os={},peau=null;
  c.traverse(function(e){if(e.isBone)os[e.name]=e;if(e.isSkinnedMesh)peau=e});
  mat=V.peau.material.clone();mat.onBeforeCompile=V.peau.material.onBeforeCompile;mat.color.set(j.coul).lerp(new mat.color.constructor("#ffffff"),.45);
  peau.material=mat;peau.frustumCulled=false;peau.castShadow=true;g.add(c);V.scene.add(g);
  var mix=new X.Mixer(c),an={};X.modele.animations.forEach(function(e){an[e.name]=mix.clipAction(e)});
  /* le colis porté, au même endroit que chez le joueur */
  var col=new V.pilo.constructor(),src=V.prise.parent,os2=os.attache_colis;if(os2&&src){var t=new V.pilo.constructor();t.matrixAutoUpdate=false;t.matrix.copy(src.matrix);os2.add(t);t.add(col)}
  return{j:j,g:g,corps:c,mix:mix,an:an,cur:null,mat:mat,col:col,colis:"",s:new S.Suivi(),v:null,fini:false,elim:false,y:0}
}
function colisDe(a,nom){if(a.colis===nom)return;a.colis=nom;var c=a.col;while(c.children.length)c.remove(c.children[0]);var m=J.vue.colis[nom];if(m&&nom!=="final"){m.children.forEach(function(e){var n=e.clone();n.visible=true;c.add(n)})}}
function enleve(a){J.vue.scene.remove(a.g);a.mix.stopAllAction();a.mat.dispose()}
function dessine(a,dt){
  var v=a.s.lit();if(!v){a.g.visible=false;return}a.v=v;a.g.visible=true;
  var q=a.g.quaternion;a.g.position.set(v[0],v[1],v[2]);q.set(v[3],v[4],v[5],v[6]).normalize();a.y=v[1];
  var n=ANIM[v[7]|0]||"attente";if(a.cur!==n&&a.an[n]){var o=a.an[a.cur],p=a.an[n];p.reset();p.setEffectiveWeight(1);p.play();if(o)o.crossFadeTo(p,.13,false);a.cur=n}
  a.mix.update(dt*(n==="course"?1.1:1));colisDe(a,COLIS[v[8]|0]||"carton");
  S.etiquette(a.j.uid,a.j.n+(a.fini?" ✓":""),a.j.coul,J.vue.cam,v[0],v[1]+2.15,v[2],{pres:16});
}
/* ---------- bousculades : chacun calcule ce qu'il subit, avec la position estimée de l'autre ---------- */
function bouscule(dt){
  var j=J.monde.j;if(choc>0)choc-=dt;if(j.etat!=="sol"&&j.etat!=="air")return;
  for(var u in A){var a=A[u];if(a.fini||a.elim||a.s.vieux()>900)continue;var p=a.s.present();if(!p)continue;
    var dx=j.x-p[0],dz=j.z-p[2],dy=j.y-p[1],d=Math.hypot(dx,dz);if(d>1.02||Math.abs(dy)>1.45)continue;
    if(d<.02){var g=(P.moi+1)*2.1;dx=Math.cos(g)*.02;dz=Math.sin(g)*.02;d=.02}
    var nx=dx/d,nz=dz/d,L=a.s.l,vx=0,vz=0;if(L.length>1){var b=L[L.length-1],c=L[L.length-2],e=Math.max(.05,(b.t-c.t)/1000);vx=(b.v[0]-c.v[0])/e;vz=(b.v[2]-c.v[2])/e}
    var vers=(vx-j.vx)*nx+(vz-j.vz)*nz,elan=vx*nx+vz*nz;
    j.vx+=nx*(1.02-d)*26*dt*4;j.vz+=nz*(1.02-d)*26*dt*4;
    if(vers>3&&choc<=0){choc=.55;var f=Math.min(11,2.2+Math.max(0,elan)*1.15);j.vx+=nx*f;j.vz+=nz*f;if(j.auSol&&elan>2.5){j.vy=Math.max(j.vy,3.6);j.auSol=false;j.etat="air";j.tEtat=0;j.support=null}
      J.son.joue("frappe",{p:.8});J.cam.secoue(.4);if(elan>2.5)J.ui.annonce(a.j.n+" t'a bousculé !",1.1)}
  }
}
/* ---------- la manche ---------- */
function preparer(p){
  nettoie();P=p;moi=p.joueurs[p.moi];fini=elim=false;arr={};tArr=0;opD=opD||J.op.difficulte;J.op.difficulte="normal";
  J.son.demarre&&J.son.demarre();J.nouveauMonde(+p.opt.niv||1);J.op.difficulte=opD;opD=null;
  var m=J.monde,j=m.j,a=j.dir,k=(p.moi-(p.joueurs.length-1)/2)*1.15;
  j.placer(j.x+Math.cos(a)*k,j.y,j.z-Math.sin(a)*k,a);m.invincible=true;
  var pas=m.pas.bind(m),rep=j.replacer.bind(j);
  m.pas=function(c){if(S.live){bouscule(X.iA.pas)}pas(c)};
  /* tombé : on repart du dernier sol sûr, sauf si l'effondrement l'a déjà mangé */
  j.replacer=function(){if(!S.live||elim||m.fini)return rep();
    if(j.sy>m.ligne+.6){rep();J.son.joue("dur",{f:.6});J.ui.annonce("Tu remontes au dernier étage sûr",1.3)}
    else{elim=true;m.invincible=false;m.fini="perdu";m.temps=m.t;m.reste=Math.max(0,m.sommet-j.y);j.perdre();S.dire({k:"elim",y:Math.round(j.y*10)/10});recoit(S.moi,{k:"elim",y:j.y})}};
  p.joueurs.forEach(function(q){if(q.uid!==moi.uid)A[q.uid]=avatar(q)});
  J.vue.libre=false;J.robot=null;J.ui.cache();J.ui.hud(true);J.entrees.lache();J.entrees.actif=false;J.son.mode="jeu";J.son.serie=0;J.etat="ligne";try{TUTO.finGuide()}catch(e){}
  J.cam.intro(m,0,0,J.op);J.vue.r.compile(J.vue.scene,J.vue.cam);
}
var avance0=J.avance.bind(J),image0=J.image.bind(J);
J.avance=function(dt){
  if(!P){avance0(dt);return}
  if(J.etat==="ligne"){ /* survol de la tour pendant le compte à rebours */
    var r=S.debut?(S.debut-S.now())/1000:9;J.cam.intro(J.monde,S.debut?Math.max(0,Math.min(1,1-r/3.3)):0,dt,J.op);J.ui.maj(J.monde);
    if(S.live&&r<=0){J.etat="jeu";J.cam.place(J.monde);J.entrees.actif=!S.ouvert;J.entrees.lache();J.entrees.impulsions();if(!S.ouvert)J.entrees.capture()}
  }
  avance0(dt);apres(dt);
};
function apres(dt){
  if(!P)return;var m=J.monde,j=m.j,V=J.vue;
  if(S.live){var q=V.pilo.quaternion,f=function(x){return Math.round(x*100)};
    S.pos([Math.round(S.now()),f(j.x),f(j.y),f(j.z),f(q.x),f(q.y),f(q.z),f(q.w),Math.max(0,ANIM.indexOf(V.anim)),COLIS.indexOf(j.colis)].join(","))}
  for(var u in A)dessine(A[u],dt);
  if(S.live||fini){var L=P.joueurs.filter(function(q){return!q.parti}).map(function(q){var a=A[q.uid],y=q.uid===moi.uid?j.y:a?a.y:0,t=arr[q.uid];return{n:q.n,c:q.coul,moi:q.uid===moi.uid,y:t&&t.t?1e6-t.t:t?-1e3+y:y,v:t&&t.t?"arrivé":t?"tombé":Math.max(1,Math.min(m.niveau.etages.length,Math.floor((y+.3)/6)+1))+"/"+m.niveau.etages.length}}).sort(function(a,b){return b.y-a.y});S.classement(L)}
  if(S.hote&&S.live)juge();
}
J.termine=(function(o){return function(){
  if(!P)return o.call(J);
  J.etat="fin";J.tFin=0;J.a0=J.cam.yaw+Math.PI;J.res=null;
  if(J.monde.fini==="gagne"){J.son.jingle(true);var t=Math.max(0,S.now()-S.debut)/1000;S.dire({k:"arr",t:t});recoit(S.moi,{k:"arr",t:t})}else J.son.jingle(false);
}})(J.termine);
function recoit(u,m){
  if(!P)return;var q=P.joueurs.filter(function(x){return x.uid===u})[0];if(!q||arr[u])return;
  if(m.k==="arr"){arr[u]={t:+m.t||1};if(!tArr)tArr=S.now();if(A[u])A[u].fini=true;if(u!==S.moi)S.toast(q.n+" a livré son colis !")}
  if(m.k==="elim"){arr[u]={y:+m.y||0};if(A[u])A[u].elim=true;S.toast(u===S.moi?"La tour t'a rattrapé…":q.n+" est tombé avec la tour !")}
}
/* l'hôte décide quand la manche est finie */
function juge(){
  var L=P.joueurs.filter(function(q){return!q.parti}),reste=L.filter(function(q){return!arr[q.uid]}),lim=J.monde.limite+25;
  if(reste.length&&!(tArr&&S.now()-tArr>20000)&&!(reste.length===1&&!tArr&&L.length>1)&&(S.now()-S.debut)/1000<lim)return;
  var R=L.map(function(q){var a=arr[q.uid],y=q.uid===S.moi?J.monde.j.y:A[q.uid]?A[q.uid].y:0;return{q:q,t:a&&a.t||0,y:a?(a.t?1e5:a.y):y+(reste.length===1&&!tArr?1e4:0)}}).sort(function(a,b){return a.t&&b.t?a.t-b.t:b.y-a.y});
  if(!R.length)return;var g=R[0],n=+P.opt.niv||1,d=JSON.parse(JSON.stringify(P.save||{}));d.v=d.v||{};d.t=d.t||{};d.n=(d.n|0)+1;
  d.v[g.q.uid]=(d.v[g.q.uid]|0)+1;var rec=false;if(g.t&&(!d.t[n]||g.t<d.t[n][0])){d.t[n]=[Math.round(g.t*10)/10,g.q.n];rec=true}
  var ok=S.sauver(d),s=function(t){return t>=60?Math.floor(t/60)+" min "+("0"+Math.floor(t%60)).slice(-2)+" s":t.toFixed(1)+" s"};
  S.terminer({g:g.q.uid,titre:g.q.n+" gagne la course !",texte:g.t?"Colis livré en "+s(g.t)+"."+(rec&&ok?" Nouveau record du groupe !":""):"Dernier livreur encore debout.",
    lignes:R.map(function(r){return{n:r.q.n,c:r.q.coul,v:r.t?s(r.t):"étage "+Math.max(1,Math.min(J.monde.niveau.etages.length,Math.floor(((r.y>=1e4?r.y-1e4:r.y)+.3)/6)+1)),d:(d.v[r.q.uid]|0)+" victoire"+((d.v[r.q.uid]|0)>1?"s":"")+" dans ce groupe"}}),
    sauve:ok?"Votre score de groupe est sauvegardé.":"",suivant:n<X.niveaux.length?{t:"Niveau suivant",opt:{niv:n+1}}:null,delai:2600});
}
function nettoie(){for(var u in A)enleve(A[u]);A={};S.classement(null)}
S.init({id:"derniercolis",nom:"DERNIER COLIS",max:4,sous:"Course au sommet, de 2 à 4 joueurs : même tour pour tout le monde. Le premier qui livre son colis gagne, et tu peux bousculer les autres.",
  fond:"#1f3a4a",accent:"#ffb52e",encre:"#20303a",papier:"#fff8ea",police:"Fredoka",go:"Grimpe !",
  options:[{k:"niv",nom:"Niveau",val:NOMS,def:1}],
  pretMenu:function(){return!!J.pret},
  resume:function(d,n,L){var t=Object.keys(d.t||{}).map(function(k){return"niveau "+k+" : "+d.t[k][0]+" s ("+S.esc(d.t[k][1])+")"});return S.victoires(d,L)+(t.length?"<br><small>Records : "+t.join(", ")+"</small>":"")},
  menuOuvert:function(o){J.entrees.lache();if(o){J.entrees.actif=false;J.entrees.libere()}},
  preparer:preparer,partir:function(){J.etat="ligne"},
  bip:function(c){J.son.joue("top",{i:c?0:1})},
  recevoir:recoit,position:function(u,s){var a=A[u];if(!a)return;var v=s.split(",").map(Number);if(v.length<10||v.some(isNaN))return;a.s.ajoute(v[0],[v[1]/100,v[2]/100,v[3]/100,v[4]/100,v[5]/100,v[6]/100,v[7]/100,v[8],v[9]])},
  parti:function(u){if(A[u]){enleve(A[u]);delete A[u]}},
  fini:function(r){fini=true;J.entrees.actif=false;J.entrees.libere();S.xp(r.g===S.moi?10:5);if(J.etat==="jeu"||J.etat==="ligne"){J.etat="fin";J.tFin=0;J.res=null;J.a0=J.cam.yaw+Math.PI}},
  reprendre:function(){if(S.live&&(J.etat==="jeu")){J.entrees.actif=true;J.entrees.capture()}},
  arreter:function(){nettoie();P=null;J.menu()}
});
S.boucle(function(dt){if(P)J.avance(Math.min(.1,dt))});
/* pas de pause ni de « recommencer » en ligne */
var pause0=J.pause.bind(J),cmd0=J.commande.bind(J),act0=J.ui.action.bind(J.ui);
J.pause=function(){if(!P)return pause0()};
J.commande=function(a,b){if(!P)return cmd0(a,b);
  if(a==="perte"){J.entrees.lache();if(document.hasFocus()&&S.live)S.pause();return}
  if(a==="touche"){if(b==="Escape"||b==="KeyP")S.pause();return}
  if(a==="tactile")return cmd0(a,b)};
J.ui.action=function(a){if(a==="enligne"){J.son.demarre&&J.son.demarre();S.ouvrir();return}return act0(a)};
addEventListener("blur",function(){if(P)J.entrees.lache()});
/* la qualité automatique ne doit pas compter les images faites onglet caché */
var surv0=J.surveille.bind(J);J.surveille=function(d){if(!document.hidden)surv0(d)};
window.__LIGNE={avatars:function(){return A},etat:function(){return{P:P,arr:arr,elim:elim,fini:fini}}};
})();
