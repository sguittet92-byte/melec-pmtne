/* HARD DELIVERY — course en ligne (2 à 4 scooters). Le premier arrivé chez le client gagne.
   Chaque joueur fait tourner sa ville (même parcours, même circulation) et envoie sa place sur la route ;
   les chocs entre scooters sont calculés chez celui qui les subit. Scooters identiques pour tous (pas d'améliorations). */
(function(){
"use strict";
if(!window.SALON||!window.__HD)return;
var X=__HD,J=X.app,S=SALON,P=null,A={},moi=null,arr={},tArr=0,fini=false,choc=0,attente=false,ret=0;
var NOMS=["Le voisin d’en face","L’heure de pointe","Terminus","Zigzag interdit","Le 100e étage","Short obligatoire","Livraison surgelée","Sous les mers","La tête en bas","Trente minutes ou gratuit"],TRI=["","superman","sieste","selfie"];
var ut=1/60;

function heros(j){
  var G=J.game,h=G.mkHero();h.g.visible=false;h.free.visible=false;G.scene.add(h.g);
  var c=new h.plate.material.color.constructor(j.coul);h.tint.value.set(c.r,c.g,c.b,.42);
  var t=X.badge(j.n);[h.badge,h.plate].forEach(function(n){n.material=n.material.clone();n.material.map=t;n.material.needsUpdate=true});
  return{j:j,h:h,s:new S.Suivi([5,8]),tr:0,v:null,prog:0,fini:false,bad:0,chute:0}
}
function enleve(a){var G=J.game;G.scene.remove(a.h.g);G.scene.remove(a.h.free)}
/* t, tr, s, x, Y, psi, v, steer, flip, spin, drapeaux, figure, progression */
function envoie(){
  var s=J.game.S,p=s.p,f=function(x){return Math.round(x*100)};
  S.pos([Math.round(S.now()),p.tr,f(p.s),f(p.x),f(p.Y),f(p.psi),f(p.v),f(p.steer),f(p.flip),f(p.spin),(p.gnd?1:0)|(p.turbo||p.boost>0?2:0)|(p.crash?4:0)|(p.wob>0?8:0),Math.max(0,TRI.indexOf(p.trick&&p.trick.id||"")),f(p.prog)].join(","));
}
function recoitPos(u,t){
  var a=A[u];if(!a)return;var v=t.split(",").map(Number);if(v.length<13||v.some(isNaN))return;
  if(v[1]!==a.tr){a.tr=v[1];a.s.l=[]}
  for(var i=2;i<10;i++)v[i]/=100;
  /* un retour en arrière (chute) ne doit pas glisser : on repart de zéro */
  var L=a.s.l,d=L.length?L[L.length-1].v[0]:0;if(L.length&&Math.abs(v[2]-d)>14)a.s.l=[];
  a.prog=v[12]/100;a.s.ajoute(v[0],[v[2],v[3],v[4],v[6],v[7],v[5],v[8],v[9],v[9],v[10],v[11]]);
}
function dessine(a,dt){
  var G=J.game,h=a.h,v=a.s.lit(),C=G.C;if(!v||!C.tr[a.tr]){h.g.visible=false;return}
  var tr=C.tr[a.tr],s=Math.max(0,Math.min(tr.len,v[0])),q=X.se(tr,s,v[1],0,{}),fl=v[9]|0,crash=fl&4,gnd=fl&1,turbo=fl&2;
  h.g.visible=!(crash&&Math.sin(S.now()/40)>.2);
  /* bocal et jetpack : selon le monde où se trouve CE joueur (pas le mien) */
  var zn=G.W&&G.W.zoneAt(a.prog).z;if(X.tenue&&zn&&zn!==a.zn){a.zn=zn;X.tenue({hero:h},X.zones[zn]||{})}
  h.g.position.set(q.x,v[2]+h.lift,q.z);h.g.rotation.y=-q.yaw-v[5]*.75;
  var vit=v[3],st=v[4];a.t=(a.t||0)+dt;a.y0=a.y0==null?v[2]:a.y0;var vy=(v[2]-a.y0)/Math.max(.004,dt);a.y0=v[2];a.vy=(a.vy||0)+(vy-(a.vy||0))*Math.min(1,dt*10);
  h.tilt.rotation.set((gnd?Math.max(-.6,Math.min(.6,Math.atan2(a.vy,Math.max(5,vit)))):Math.max(-.2,Math.min(.25,a.vy*.012)))+(turbo?.12:0),0,-st*.38*Math.min(1,vit/14)+(fl&8?Math.sin(a.t*38)*.15:0));
  h.piv.rotation.set(v[6],-v[7],0,"YXZ");h.wf.rotation.x=h.wb.rotation.x-=vit*dt/.27;h.fork.rotation.y=-st*.45;
  h.r.ride(dt,{v:vit,steer:st,gnd:!!gnd,vy:a.vy,acc:0,turbo:!!turbo,trick:TRI[v[10]|0]||null,tk:.5,grap:false,scare:!!crash,wob:fl&8?.4:0,look:0});
  S.etiquette(a.j.uid,a.j.n+(a.fini?" ✓":""),a.j.coul,G.cam,q.x,v[2]+2.5,q.z,{pres:22});
}
/* chocs entre scooters, dans le repère de la route */
function chocs(s){
  var p=s.p;if(choc>0)choc-=ut;if(p.crash||p.tr==null||s.state==="fin")return;
  for(var u in A){var a=A[u];if(a.fini||a.tr!==p.tr||a.s.vieux()>900)continue;var v=a.s.present();if(!v||(v[9]&4))continue;
    var ds=v[0]-p.s,dx=p.x-v[1],dy=p.Y-v[2];if(Math.abs(ds)>1.9||Math.abs(dx)>.95||Math.abs(dy)>1.3)continue;
    if(Math.abs(dx)<.03)dx=(P.moi%2?.03:-.03);var sx=dx>0?1:-1,L=a.s.l,vl=0;
    if(L.length>1){var b=L[L.length-1],c=L[L.length-2];vl=(b.v[1]-c.v[1])/Math.max(.05,(b.t-c.t)/1000)}
    var lat=Math.max(0,vl*sx);
    if(Math.abs(ds)<1.25){p.x+=sx*Math.min(.09,(.95-Math.abs(dx))*.22);if(choc<=0&&(lat>1.2||Math.abs(p.v-v[3])>3)){a.bad=1;p.px_=sx*Math.min(7,2.4+lat*.9)}}
    if(choc<=0){
      if(ds>.6&&p.v>v[3]+1){p.v=Math.max(v[3]*.85,p.v-(p.v-v[3])*.75);frappe(a,.35)}          /* je lui rentre dedans par derrière */
      else if(ds<-.6&&v[3]>p.v+1){p.v=Math.min(34,p.v+(v[3]-p.v)*.8);p.wob=Math.max(p.wob,.55);frappe(a,.6)} /* il me pousse */
      else if(a.bad){a.bad=0;p.wob=Math.max(p.wob,.5);frappe(a,.6)}
    }}
  if(p.px_){p.x+=p.px_*ut;p.px_*=.9;if(Math.abs(p.px_)<.15)p.px_=0}
}
function frappe(a,f){choc=.45;try{J.au.play("boing",{v:.8})}catch(e){}J.game.S.emit("bump",{o:{},big:f>.5?1:0});}

/* ---------- la manche ---------- */
var dodo=function(){return new Promise(function(r){setTimeout(r,20)})};
async function preparer(p){
  nettoie();P=p;moi=p.joueurs[p.moi];arr={};tArr=0;fini=false;choc=0;
  var n=Math.max(0,Math.min(9,(+p.opt.niv||1)-1)),G=J.game,sv=Object.assign({},J.save,{parts:{}});
  J.ui.none();J.ui.load(.15,NOMS[n]);J.state="charge";J.au.music(null);await dodo();if(P!==p)return;
  if(G.i!==n||!G.W){G.load(n);J.ui.load(.6);await dodo();if(P!==p)return}
  J.i=n;J.studio.release();G.start(sv,"stagiaire");
  p.joueurs.forEach(function(q){if(q.uid!==moi.uid)A[q.uid]=heros(q)});
  J.ui.load(.8);await dodo();if(P!==p)return;J.warm();
  G.start(sv,"stagiaire");var s=G.S,k=p.moi-(p.joueurs.length-1)/2;s.p.x=k*1.7;s.auto=s.o.autoGo;s.o.autoGo=false;
  var pas=s.step.bind(s);s.step=function(e){if(S.live&&!attente)chocs(s);pas(e)};
  attente=true;ret=0;J.ui.load(1);J.ui.none();J.ui.hud(true);J.ui.chase(0);J.ui.tuto(null);J.state="jeu";J.inp.active=false;J.inp.k.clear();G.camSnap();J.last=performance.now();
}
var tick0=J.tick.bind(J);
J.tick=function(dt){
  if(P&&attente&&S.live&&S.now()>=S.debut){attente=false;var s=J.game.S;s.t=0;s.o.autoGo=s.auto;J.inp.active=!S.ouvert;J.inp.k.clear()}
  tick0(dt);if(P)apres(dt);
};
function apres(dt){
  if(!P||!J.game.S)return;if(S.live)envoie();
  var c=[];for(var u in A)dessine(A[u],dt);
  if(S.live||fini){var end=J.game.C.end;
    c=P.joueurs.filter(function(q){return!q.parti}).map(function(q){var me=q.uid===moi.uid,t=arr[q.uid],y=me?J.game.S.p.prog:A[q.uid]?A[q.uid].prog:0;return{n:q.n,c:q.coul,moi:me,y:t?1e6-t:y,v:t?"arrivé":Math.round(Math.max(0,Math.min(1,y/end))*100)+" %"}}).sort(function(a,b){return b.y-a.y});S.classement(c)}
  if(S.hote&&S.live&&!attente)juge();
}
function recoit(u,m){
  if(!P||m.k!=="arr"||arr[u])return;var q=P.joueurs.filter(function(x){return x.uid===u})[0];if(!q)return;
  arr[u]=+m.t||1;if(!tArr)tArr=S.now();if(A[u])A[u].fini=true;S.toast(u===S.moi?"Livré ! On attend les autres…":q.n+" est arrivé !");
}
function juge(){
  var L=P.joueurs.filter(function(q){return!q.parti}),reste=L.filter(function(q){return!arr[q.uid]});
  if(reste.length&&!(tArr&&S.now()-tArr>25000)&&S.now()-S.debut<600000)return;
  var pr=function(q){return q.uid===S.moi?J.game.S.p.prog:A[q.uid]?A[q.uid].prog:0};
  var R=L.map(function(q){return{q:q,t:arr[q.uid]||0,y:pr(q)}}).sort(function(a,b){return a.t&&b.t?a.t-b.t:a.t?-1:b.t?1:b.y-a.y});if(!R.length)return;
  var g=R[0],n=+P.opt.niv||1,d=JSON.parse(JSON.stringify(P.save||{}));d.v=d.v||{};d.t=d.t||{};d.n=(d.n|0)+1;d.v[g.q.uid]=(d.v[g.q.uid]|0)+1;
  var rec=false;if(g.t&&(!d.t[n]||g.t<d.t[n][0])){d.t[n]=[Math.round(g.t*10)/10,g.q.n];rec=true}
  var ok=S.sauver(d),s=function(t){return t>=60?Math.floor(t/60)+" min "+("0"+Math.floor(t%60)).slice(-2)+" s":t.toFixed(1)+" s"};
  S.terminer({g:g.q.uid,titre:g.q.n+" livre en premier !",texte:g.t?"Pizza livrée en "+s(g.t)+"."+(rec&&ok?" Nouveau record du groupe !":""):"Personne n’est arrivé à temps.",
    lignes:R.map(function(r){return{n:r.q.n,c:r.q.coul,v:r.t?s(r.t):Math.round(Math.max(0,r.y/J.game.C.end)*100)+" %",d:(d.v[r.q.uid]|0)+" victoire"+((d.v[r.q.uid]|0)>1?"s":"")+" dans ce groupe"}}),
    sauve:ok?"Votre score de groupe est sauvegardé.":"",suivant:n<10?{t:"Livraison suivante",opt:{niv:n+1}}:null,delai:1800});
}
function nettoie(){for(var u in A)enleve(A[u]);A={};S.classement(null)}
function branche(){
  var G=J.game,arrive0=G.arrived.bind(G),fin0=G.finish.bind(G),pause0=J.pause.bind(J);
  G.finish=function(){fin0();if(P&&!arr[S.moi]){var t=Math.max(0,S.now()-S.debut)/1000;S.dire({k:"arr",t:t});recoit(S.moi,{k:"arr",t:t})}};
  G.arrived=function(){if(!P)return arrive0();G.mode="done"};
  J.pause=function(){if(!P)return pause0();if(S.live&&document.hasFocus()&&!document.hidden)S.pause()};
  var lire0=J.inp.read.bind(J.inp);J.inp.read=function(a,b){var r=lire0(a,b);return P&&(attente||fini||S.ouvert||arr[S.moi])?{x:0}:r};
  J.inp.onblur=(function(o){return function(){if(P){J.inp.k.clear();return}o&&o()}})(J.inp.onblur);
}
var tB=setInterval(function(){if(J.game&&J.inp&&J.state==="menu"){clearInterval(tB);branche();pret=true}},50),pret=false;
S.init({id:"harddelivery",nom:"HARD DELIVERY",max:4,sous:"Course de scooters, de 2 à 4 joueurs : le premier arrivé chez le client gagne. Tout le monde a le même scooter, et les coups de guidon sont permis.",
  fond:"#4a1420",accent:"#ffc83d",encre:"#1d1420",papier:"#fffaf0",police:"Lilita",go:"Livrez !",
  options:[{k:"niv",nom:"Livraison",val:NOMS.map(function(n,i){return[i+1,(i+1)+". "+n]}),def:1}],
  pretMenu:function(){return pret},
  resume:function(d,n,L){var t=Object.keys(d.t||{}).map(function(k){return"livraison "+k+" : "+d.t[k][0]+" s ("+S.esc(d.t[k][1])+")"});return S.victoires(d,L)+(t.length?"<br><small>Records : "+t.join(", ")+"</small>":"")},
  menuOuvert:function(o){if(!J.inp)return;J.inp.k.clear();if(o)J.inp.active=false},
  preparer:preparer,partir:function(){},bip:function(c){try{J.au.play(c?"clic":"horn0",{v:.8})}catch(e){}},
  recevoir:recoit,position:recoitPos,
  parti:function(u){if(A[u]){enleve(A[u]);delete A[u]}},
  fini:function(r){fini=true;J.inp.active=false;S.xp(r.g===S.moi?10:5);J.ui.hud(false);J.au.music("menu");J.au.jingle("victoire");try{J.au.setLoop(J.game.eng,0,1);J.au.setLoop(J.game.srn,0,1)}catch(e){}},
  reprendre:function(){if(S.live&&!attente){J.inp.active=true}},
  arreter:function(){nettoie();P=null;attente=false;J.au.hush();J.toMenu();J.game.dress(J.save);J.go("titre")}
});
/* onglet caché : on fait avancer la course sans rien dessiner */
S.boucle(function(dt){if(!P||J.state!=="jeu")return;var G=J.game,rien=function(){};G.render=rien;G.renderPip=rien;try{J.tick(dt)}finally{delete G.render;delete G.renderPip}});
window.__LIGNE={avatars:function(){return A},etat:function(){return{P:P,arr:arr,fini:fini,attente:attente}}};
})();
