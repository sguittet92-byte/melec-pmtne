/* PROF EN PÉTARD — à deux en ligne, en équipe. L'hôte fait vivre la classe (prof, élèves, objets) ; l'invité ne calcule que
   son personnage et demande ses actions à l'hôte. Celui qui se fait prendre part en colle 25 s, au coin ; les deux en colle : perdu. */
(function(){
"use strict";
if(!window.SALON||!window.__pp)return;
var X=__pp,J=X.JEU,S=SALON,P=null,sim=null,moi=0,lui=null,champs=null,suivi=null,sv=null,finie=false;
var ST=["assis","debout","dash","glisse","vol","collé","cache","pose","coin","fige"];
var i2=function(x){return Math.round((x||0)*100)},r2=function(x){return Math.round((x||0)*100)/100},copie=function(o){return JSON.parse(JSON.stringify(o||{}))};
var LENTS={t:1,rire:1,regT:1,eternue:1,zoe:1,occ:1,turn:1,grace:1,inv:1,colPied:1,tw:1,tb:1,tz:1,alerte:1,rA:1},EXCLUS={mal:1,rT:1,nom:1,venge:1,path:1,dest:1,rp:1,repath:1,vv:1,pas:1,id:1,pi:1,rpi:1,cbl:1,vj:1};
var AUTRE={peau:2,cheveux:3,teinte:3,haut:1,bas:2,chaussures:2,acc:0},DOUX={x:1,z:1,y:1,rot:1,a:1,haut:1,roul:1,scanY:1};

function envoie(){var j=sim.js[moi];S.pos([Math.round(S.now()),j.F|0,Math.max(0,ST.indexOf(j.st)),i2(j.x),i2(j.z),i2(j.rot),i2(j.mv),(j.run?1:0)|(j.sn?2:0)|(J.C&&J.C.aim?4:0)|(j.poseOK?8:0)|(j.use?16:0),i2(j.vx),i2(j.vz),i2(j.saut),j.pose||""].join(","))}
function recoitPos(u,t){
  if(!sim||!lui||u!==P.joueurs[lui.n].uid)return;var a=t.split(","),v=a.slice(0,11).map(Number);if(v.length<11||v.some(isNaN))return;var st=ST[v[2]]||"debout";
  if(S.hote){if(v[1]!==(lui.F|0)||lui.st==="coin"||st==="coin"||st==="fige")return;if(st!==lui.st)lui.stV=st}else if(lui.st!==st){lui.st=st;lui.t=0}
  if(st==="pose")lui.pose=String(a[11]||"").slice(0,20)||null;lui.fl=v[7];
  suivi.ajoute(v[0],[v[3]/100,v[4]/100,v[5]/100,v[6]/100,v[8]/100,v[9]/100,v[10]/100]);
}
function lisDistant(j){
  if(j.stV){j.st=j.stV;j.stV=null}var v=suivi.lit();if(!v)return;j.x=v[0];j.z=v[1];j.rot=v[2];j.mv=v[3];j.vx=v[4];j.vz=v[5];j.saut=v[6];var f=j.fl|0;j.run=!!(f&1);j.sn=!!(f&2);j.aim=!!(f&4);j.poseOK=!!(f&8);j.use=f&16?{p:.5}:null;
}
function force(j){if(!S.hote||!sim||j.n===moi)return;j.F=(j.F|0)+1;j.stV=null;suivi=new S.Suivi([2]);S.dire({k:"F",F:j.F,st:j.st,x:r2(j.x),z:r2(j.z),w:r2(j.rot),vx:r2(j.vx),vz:r2(j.vz),c:r2(j.coinT),iv:r2(j.inv),po:j.pose||0,ok:j.poseOK?1:0,pd:j.poseD||0})}
function subit(m){var j=sim.js[moi];j.F=m.F;j.st=m.st;j.t=0;j.x=j.x0=m.x;j.z=j.z0=m.z;j.rot=m.w;j.vx=m.vx;j.vz=m.vz;j.coinT=m.c;j.inv=m.iv;j.pose=m.po||null;j.poseOK=!!m.ok;j.poseD=m.pd;j.use=null;j.saut=0}

/* ---------- le monde ---------- */
function code(){
  var s=sim,e={};s.eleves.forEach(function(q){e[q.id]=q});
  return champs.code({o:s.objs,e:e,p:{p:s.p},f:{f:s.flags}},[r2(s.reste),r2(s.bazar),s.score,r2(s.mult),r2(s.multT),s.colere,s.mots,s.motsTot,s.phase|0,r2(s.conf>0?s.conf:0),r2(s.momo>0?s.momo:0),s.secret?1:0,s.ch.n,s.ch.best,Object.keys(s.fait).join(","),(s.ruses||[]).join(","),
    s.js.map(function(j){return[j.held||0,j.nb,j.boul,r2(j.innoc),j.vu?1:0,j.siege,r2(j.coinT>0?j.coinT:0)]}),r2(s.t)]);
}
function pose(g,id,c){
  var s=sim,o=g==="o"?s.objs[id]:g==="e"?s.eleves.find(function(q){return q.id===id}):g==="p"?s.p:s.flags;
  if(!o){if(g!=="o")return;o=s.objs[id]={id:id,st:"ok",a:0,rot:0,y:0}}
  if("st" in c&&c.st!==o.st&&!("t" in c)&&"t" in o)o.t=0;
  for(var k in c){var v=c[k];if(v===null){delete o[k];if(o._c)delete o._c[k];continue}
    if(DOUX[k]&&typeof v==="number"&&typeof o[k]==="number"&&(g==="p"||g==="o")&&Math.abs(v-o[k])<(k==="rot"||k==="scanY"?99:2.2))(o._c=o._c||{})[k]=v;else{o[k]=v;if(o._c)delete o._c[k]}}
}
function lisMonde(t){
  if(!sim||S.hote)return;var x=champs.lis(t,pose,function(){},function(g,id){if(g==="e")sim.eleves=sim.eleves.filter(function(e){return e.id!==id})});if(!x)return;var s=sim;
  s.reste=x[0];s.bazar=x[1];s.score=x[2];s.mult=x[3];s.multT=x[4];s.colere=x[5];s.mots=x[6];s.motsTot=x[7];s.phase=x[8];s.conf=x[9];s.momo=x[10];s.secret=!!x[11];s.ch.n=x[12];s.ch.best=x[13];s.fait={};x[14].split(",").forEach(function(i){if(i)s.fait[i]=true});s.ruses=x[15]?x[15].split(","):[];
  x[16].forEach(function(a,i){var j=s.js[i];j.held=a[0]||null;j.nb=a[1];j.boul=a[2];j.innoc=a[3];j.vu=!!a[4];if(j.siege!==a[5])j.siege=a[5];j.coinT=a[6]});
}
var ang=function(a,b){var d=(b-a)%(Math.PI*2);return d>Math.PI?d-Math.PI*2:d<-Math.PI?d+Math.PI*2:d};
function pasInvite(dt){
  var s=sim,k=1-Math.exp(-12*dt),i;lui.t+=dt;lui.lanceT+=dt;if(lui.st!=="coin")lisDistant(lui);else{lui.x=s.coin[0];lui.z=s.coin[1];lui.rot=Math.atan2(-1,1);lui.mv=0}lui.y=s.sol(lui.x,lui.z);
  var L=[s.p];for(var id in s.objs)L.push(s.objs[id]);
  L.forEach(function(o){if(!o)return;if(o._c)for(var c in o._c)o[c]+=(c==="rot"||c==="scanY"?ang(o[c],o._c[c]):o._c[c]-o[c])*k});
  var p=s.p;p.t+=dt;if(p.turn>0)p.turn-=dt;if(p.st==="ecrit")s.emit("craie",{dt:dt});else if(p.st==="act"){var ac=s.R.prof[p.ac];if(ac&&ac.bruit&&Math.random()<dt*ac.bruit[1])s.emit("sonAct",{n:ac.bruit[0]})}
  s.eleves.forEach(function(e){e.t+=dt;["regT","occ","eternue","zoe","rire"].forEach(function(q){if(e[q]>0)e[q]-=dt})});
  s.zones.forEach(function(z){z.t+=dt});s.tele.forEach(function(z){z.t+=dt});
  for(i=s.proj.length-1;i>=0;i--){var b=s.proj[i];b.t+=dt;if(b.t>(b.dort||12)){s.proj.splice(i,1);continue}if(b.sol)continue;b.vy-=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<s.sol(b.x,b.z)+.05){b.y=s.sol(b.x,b.z)+.05;if(b.k==="ballon"&&(b.reb=(b.reb||0)+1)<6){b.vy=Math.abs(b.vy)*.68;b.vx*=.82;b.vz*=.82}else{b.sol=1;b.dort=b.t+3}}}
}

/* ---------- messages du jeu : l'invité voit et entend la même chose ---------- */
var MUETS={sonAct:1,craie:1,bruit:1,pas:1,useStart:1,useStop:1,fait:1,prof:1,feinte:0};
function enc(d,n){if(!d||typeof d!=="object")return d;var o={};for(var k in d){var v=d[k],t=typeof v;if(k[0]==="_"||k==="vus")continue;if(t==="number")o[k]=r2(v);else if(t==="string"||t==="boolean")o[k]=v;else if(v&&t==="object"){if(sim.eleves.indexOf(v)>=0)o[k]={$e:v.id};else if(v.id&&sim.objs[v.id]===v)o[k]={$o:v.id};else if(v===sim.p)o[k]={$p:1};else if(!n&&typeof v.x==="number"&&typeof v.z==="number")o[k]=enc(v,1)}}return o}
function dec(d){if(!d||typeof d!=="object")return d;for(var k in d){var v=d[k];if(v&&typeof v==="object"){if(v.$e)d[k]=sim.eleves.find(function(e){return e.id===v.$e})||{x:0,z:0,id:v.$e};else if(v.$o)d[k]=sim.objs[v.$o]||{x:0,z:0,id:v.$o};else if(v.$p)d[k]=sim.p}}return d}
function surEmit(t,d,r){if(MUETS[t])return;S.dire({k:"ev",t:t,d:enc(d),r:r})}
function evenement(m){
  var t=m.t,d=dec(m.d)||{},s=sim,i;
  if(t==="zone")s.zones.push(d);else if(t==="zoneFin")s.zones=s.zones.filter(function(z){return z.id!==d.id});else if(t==="tir"){s.proj.push(d)}
  else if(t==="projFin")s.proj=s.proj.filter(function(z){return z.id!==d.id});else if(t==="tele")s.tele.push(d);else if(t==="teleFin")s.tele=s.tele.filter(function(z){return z.id!==d.id});
  else if(t==="cheval"){s.rects=s.rects.filter(function(q){return!(q.x===-4.4&&q.z===-4.6)});s.grille()}else if(t==="complet"){s.complet=true;s.js.forEach(function(j){j.inv=99})}
  else if(t==="motPasse"){s.mot=d;d.t=0}else if(t==="motFin")s.mot=null;else if(t==="fin")s.fin={ok:d.ok,msg:d.msg};
  else if(t==="gadget"&&m.r===moi){var g=s.js[moi].gu;g[d.id]=(g[d.id]||0)+1}
  s.avecJ(m.r>=0?m.r:moi,function(){if(m.r<0)s.ji=-1;var e=s.surEmit;s.surEmit=null;s.emit(t,d);s.surEmit=e});
}
function recoit(u,m){
  if(!sim)return;
  if(m.k==="R"&&S.hote){if(lui.st!=="coin"&&m.p&&Math.hypot(m.p[0]-lui.x,m.p[1]-lui.z)<4){lui.x=m.p[0];lui.z=m.p[1];lui.rot=m.p[2];if(m.st==="assis"||m.st==="debout"){lui.st=m.st;lui.stV=null}}sim.demande(lui.n,m)}
  else if(m.k==="F"&&!S.hote)subit(m);else if(m.k==="ev"&&!S.hote)evenement(m);
  else if(m.k==="look"&&J.V){var V=J.V,q=m.p||{},n={};["peau","cheveux","teinte","haut","bas","chaussures","acc"].forEach(function(k){n[k]=Math.max(0,Math.min(20,q[k]|0))});if(V.jo2){V.sc.remove(V.jo2.grp);V.jo2=null}V.o.specJ2=X.specJoueur(n)}
}

/* ---------- la manche ---------- */
function preparer(p){
  P=p;finie=false;moi=p.moi;sv=copie(p.save);champs=new S.Champs(LENTS,EXCLUS);suivi=new S.Suivi([2]);var id=X.NIVEAUX[p.opt.niv]?p.opt.niv:"1-1";
  sim=J.duo(id,{seed:p.seed%16777215|1,diff:+p.opt.diff||0,moi:moi,invite:p.hote?0:1,noms:p.joueurs.map(function(j){return j.n}),force:force,lisDistant:lisDistant,pasInvite:pasInvite,
    rpc:function(o){var j=sim.js[moi];o.k="R";o.p=[r2(j.x),r2(j.z),r2(j.rot)];o.st=j.st;S.dire(o)}},moi?[AUTRE,X.SV.perso]:[X.SV.perso,AUTRE]);
  lui=sim.js[1-moi];if(p.hote)sim.surEmit=surEmit;
  sim.bus.on("enColle",function(e){var m=e.n===moi;X.AU.play("pris");X.UI.info(m?"Tu t’es fait prendre ! 25 secondes au coin. Ton ami continue sans toi.":P.joueurs[e.n].n+" est en colle pour 25 secondes. Ne te fais surtout pas prendre !",5);if(m)X.JEU.C.aimT=false});
  sim.bus.on("finColle",function(e){X.UI.info(e.n===moi?"Fin de la colle ! Tu es de retour à ta place.":P.joueurs[e.n].n+" est de retour !",3)});
  if(sim.lv.regle)X.UI.info(sim.lv.regle,8);
}
window.__ppFin=function(e){
  if(!P||finie)return;finie=true;if(!S.hote)return;var s=sim,id=J.id,ok=e.ok;
  setTimeout(function(){if(!P)return;var et=ok?[s.lv.boss||s.bazar>=100?1:0,s.motsTot===0?1:0,s.secret?1:0]:[0,0,0],sc=Math.min(15000,s.score+(ok?Math.round(Math.max(0,Math.min(1,s.lv.boss?.5:s.reste/s.duree))*1500):0));
    var d=copie(sv);d.lv=d.lv||{};var l=d.lv[id]||{s:[0,0,0],b:0,ok:0},rec=sc>(l.b||0)&&ok;if(ok){l.ok=1;l.b=Math.max(l.b||0,sc);l.s=l.s.map(function(v,i){return v||et[i]?1:0})}d.lv[id]=l;d.bet=d.bet||{};for(var b in s.fait)d.bet[b]=1;d.n=(d.n|0)+1;sv=d;var sa=S.sauver(d);
    var nx=X.ORDRE[X.ORDRE.indexOf(id)+1],n=et[0]+et[1]+et[2];
    S.terminer({v:ok?1:0,titre:ok?"Bazar total !":"Raté pour cette fois",texte:ok?"Cours « "+X.NIVEAUX[id].nom+" » réussi à deux.":String(e.msg||""),
      lignes:[{n:"Étoiles",v:"★".repeat(n)+"☆".repeat(3-n),d:"Réussir, ne jamais se faire prendre, trouver le secret"},{n:"Points de l’équipe",v:sc.toLocaleString("fr-FR"),d:rec?"Nouveau record du groupe !":"Record du groupe : "+(l.b||0).toLocaleString("fr-FR")},{n:"Bêtises réussies",v:String(Object.keys(s.fait).length)},{n:"Passages en colle",v:String(s.prises)}],
      sauve:sa?"La progression du groupe est sauvegardée.":"",rejouer:"Rejouer ce cours",suivant:ok&&nx?{t:"Cours suivant",opt:{niv:nx}}:null,delai:200})},ok?2300:1500);
};
function tic(){
  if(!P||!sim||J.S!==sim)return;
  if(S.live&&J.attend&&S.now()>=S.debut){J.attend=0;X.INP.t={};X.INP.p={}}
  if(S.live){envoie();if(S.hote&&S.du("pp",120))S.monde(code())}
  if(!lui.parti&&lui.st!=="cache")S.etiquette("ami",P.joueurs[lui.n].n+(lui.st==="coin"?" (en colle, "+Math.ceil(lui.coinT||0)+" s)":""),P.joueurs[lui.n].coul,J.V.cam,lui.x,lui.y+(lui.saut||0)+(lui.st==="assis"?1.75:2),lui.z,{pres:5});
}
var des=J.dessine.bind(J);J.dessine=function(){des();tic()};
var pretM=false,tB=setInterval(function(){if(J.mode==="titre"){pretM=true;clearInterval(tB)}},80);
var CH={};X.CHAPS.forEach(function(c){CH[c[0]]=c[1].replace("Salle de français","Français").replace(/^Salle d(e |’)/,"").replace(/^(svt|musique|arts)/,function(m){return m==="svt"?"SVT":m.charAt(0).toUpperCase()+m.slice(1)})});var TOT=X.ORDRE.length,BET=Object.keys(X.BETISES).length;
S.init({id:"prof",nom:"PROF EN PÉTARD",max:2,sous:"À deux, en équipe : remplissez la jauge de bazar dans la même classe. Si l'un se fait prendre, il part en colle 25 secondes et l'autre continue. Tous les deux en colle : c'est perdu.",
  fond:"#23253a",accent:"#ffe45c",encre:"#23253a",papier:"#fffdf4",police:"Nunito",go:"Bazar !",
  options:[{k:"niv",nom:"Cours",val:X.ORDRE.map(function(i){return[i,CH[X.NIVEAUX[i].ch]+" "+X.NIVEAUX[i].n+" : "+X.NIVEAUX[i].nom]}),def:"1-1"},{k:"diff",nom:"Difficulté",val:[[0,"Tranquille"],[1,"Normal"],[2,"Conseil de discipline"]],def:0}],
  pretMenu:function(){return pretM},
  resume:function(d){var n=0,e=0;X.ORDRE.forEach(function(k){var l=(d.lv||{})[k];if(!l)return;if(l.ok)n++;e+=(l.s||[]).reduce(function(a,b){return a+b},0)});return"<b>"+n+"/"+TOT+"</b> cours réussis, <b>"+e+"</b> étoile"+(e>1?"s":"")+" sur "+TOT*3+", <b>"+Object.keys(d.bet||{}).length+"/"+BET+"</b> bêtises trouvées"},
  menuOuvert:function(o){X.INP.t={};X.INP.md=X.INP.rd=0;if(o)X.delock()},
  preparer:preparer,partir:function(){S.dire({k:"look",p:X.SV.perso})},bip:function(c){X.AU.play(c?"clic":"cloche")},
  recevoir:recoit,position:recoitPos,mondeRecu:lisMonde,
  parti:function(){if(!lui)return;lui.parti=true;if(S.hote)sim.avecJ(lui.n,function(j){sim.prendre(null);j.use=null;j.boul=0});if(S.hote&&sim.js[moi].st==="coin")sim.finCoin(sim.js[moi])},
  fini:function(r){S.xp(r.v?10:5);X.delock()},
  reprendre:function(){if(S.live){X.INP.t={};X.INP.p={};J.relock()}},
  arreter:function(){P=null;sim=null;lui=null;J.attend=0;J.titre()}
});
S.boucle(function(dt){if(P&&J.S===sim&&sim){J.pas(dt);tic()}});
window.__LIGNE={get sim(){return sim},get lui(){return lui}};
})();
