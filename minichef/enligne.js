/* MINI CHEF — à deux en ligne, dans la même cuisine. L'hôte fait vivre la cuisine (postes, ingrédients, chat, commandes) ;
   l'invité calcule son robot lui-même, demande ses actions à l'hôte et suit le reste. */
(function(){
"use strict";
if(!window.SALON)return;
var S=SALON,X=null,p=null,PM=null,P=null,hote=false,moi=null,ami=null,champs=null,suivi=null,sv=null,kt0=null,tous0=null,finie=false;
var ctx=0,muet=0,file=[],seq=0,ack=0,nMax=0,parN={},net={},vols=[],etats=["normal","panne","ecrase","brule","cache","attrape","jete","fouet","rebord","grimpe"],anims=[],exprs=[],etapeF="",iMob=[];
var rien=function(){},r2=function(x){return Math.round((x||0)*100)/100},i2=function(x){return Math.round((x||0)*100)},copie=function(o){return JSON.parse(JSON.stringify(o||{}))};
var pret=function(){return P&&S.live&&S.now()>=S.debut};

/* ---------- envois ---------- */
function dis(e){if(hote&&S.live&&!finie)file.push(e)}
function vide(){if(file.length){S.dire({k:"fx",l:file});file=[]}}
function R(){var a=[].slice.call(arguments);S.dire({k:"R",s:++seq,a:a});return seq}
function force(t,o){ami.F=(ami.F|0)+1;suivi=new S.Suivi([3]);S.dire(Object.assign({k:"F",F:ami.F,t:t},o))}
function num(it){return it.n||(it.n=++nMax,parN[it.n]=it,it.n)}
/* pour une action de l'ami, l'hôte joue avec le robot de l'ami */
function enAmi(f){var c=ctx;ctx=2;X.pi(1);p.camera=p.toutesCameras[1];p.camera.yaw=ami.cap+Math.PI;try{f()}finally{X.pi(0);ctx=c}}
var PERSO={pas:1,saut:1,atterrit:1,grimpe:1,pop:1,toque:1,rebord:1,non:1,prendre:1,poser:1,tic:1,survol:1,frotte:1,bouton:0},SIEN={bouton:1,prendre:1,poser:1,lance:1};
function fx(k,a,b){
  if(!P)return false;if(muet)return true;if(!hote||!S.live)return false;
  if(k==="H"){if(a.slice(0,5)==="choc_"||ctx===1&&PERSO[a]||ctx===2&&SIEN[a])return false;var q=b&&b.p||(ctx?(ctx===1?moi:ami).pos:null);dis(["H",a,b&&b.v!=null?r2(b.v):1,q?[r2(q.x),r2(q.y),r2(q.z)]:0])}
  else if(k==="Pe"){if(!ctx)dis(["Pe",a])}
  else if(k==="lt"&&b[3]>=4){var o=b[4]||{},u={};for(var i in o)if(typeof o[i]==="number")u[i]=o[i];dis(["lt",a,r2(b[0]),r2(b[1]),r2(b[2]),b[3],u])}
  return false;
}
function branche(){
  p.fx=fx;
  var m=p.message;p.message=function(t,d){if(P&&t!==null){if(muet)return;if(hote){if(ctx!==1)dis(["m",t,d||0]);if(ctx===2)return}}m(t,d)};
  var an=p.ui.annonce;p.ui.annonce=function(t,d){if(P&&t&&!muet)dis(["an",t,d||0]);return an.call(this,t,d)};
  p.toutesCameras.forEach(function(c){var s=c.secoue;c.secoue=function(t){if(P){if(muet)return;if(ctx!==1)dis(["sec",t]);if(ctx===2)return}s.call(c,t)}});
  ["victoire","defaite","finService"].forEach(function(k){var f=p.ui[k];p.ui[k]=function(){if(!P)return f.apply(this,arguments);if(hote)resultat(k)}});
  var pa=p.app.pause,qu=p.app.quitte;p.app.pause=function(){if(P){if(S.live&&!S.ouvert&&p.mode==="jeu")S.pause()}else pa.call(p.app)};
  p.app.quitte=function(){if(!P)return qu.call(p.app);if(!document.hidden&&document.hasFocus()&&!S.ouvert&&S.live)p.app.pause()};
  var I=X.mi.prototype;
  ["setEtat","apparence"].forEach(function(k){var f=I[k];I[k]=function(t){f.call(this,t);this.vk=(k==="setEtat"?"E":"A")+t}});
  var vv=I.volVers;I.volVers=function(b,d,h,fin,o){vv.call(this,b,d,h,fin,o);if(P&&hote&&!muet){var v=this.vol;dis(["vol",num(this),this.type,this.etat,r2(v.a.x),r2(v.a.y),r2(v.a.z),r2(v.b.x),r2(v.b.y),r2(v.b.z),v.d,v.h,v.tours,r2(v.ry)])}};
  var ca=I.casse;I.casse=function(){if(P&&!hote){if(!this.cs){this.cs=1;R("casse",this.n)}return}var q=this.pos.clone();ca.call(this);if(P)dis(["tr","oeuf_casse",r2(q.x),r2(X.qe(q.x,q.y+.3,q.z)),r2(q.z),25])};
  var fo=I.fond;I.fond=function(t){if(P&&!hote)return;var q=this.pos.clone(),v=this.vivant;fo.call(this,t);if(P&&v&&!this.vivant)dis(["tr","glace_fondue",r2(q.x),r2(X.qe(q.x,q.y+.3,q.z)),r2(q.z),20])};
  var pe=I.perdre;I.perdre=function(t){if(P&&!hote)return;pe.call(this,t)};
}

/* ---------- mise en place ---------- */
function recette(id){return id==="service"?X.mo:X.ni.find(function(r){return r.id===id})||X.ni[0]}
function commande(t,i){
  var e=p.recette,L=e.menus,q=this;if(i==null){if(t)i=P.seed%4;else do i=Math.random()*(q.score<2?4:L.length)|0;while(L.length>1&&L[i]===q.menu)}
  var n=q.menu=L[i];e.besoins=n.besoins.map(function(s){var a=s.split(":");return{type:a[0],etat:a[1],actions:{cuit:[a[0]==="steak"?"cuire":"griller"],coupe:["couper"]}[a[1]]||[]}});
  q.fait={};p.assiette.vide(e.besoins.map(function(s){return s.type}));if(t)return;dis(["cmd",i]);q.ui.commande(!0);q.majContours();q.ui.annonce(n.nom+" !",1.4);
}
function preparer(a){
  P=a;hote=a.hote;finie=false;file=[];seq=ack=0;nMax=0;parN={};net={i:{},s:{},g:{},m:{},c:{}};vols=[];etapeF="";ctx=muet=0;sv=copie(a.save);
  champs=new S.Champs({},{});suivi=new S.Suivi([3]);
  if(!kt0){kt0=X.kt;tous0=p.tous}
  X.kt={version:1,recettes:sv.r||{},chapeaux:kt0.chapeaux,debloque:11,service:{meilleur:0,meilleurDuo:sv.s|0},vu:true,options:Object.assign({},kt0.options,{difficulte:a.opt.dif||"normal"})};
  p.options=X.kt.options;p.enligne=true;p.nj=2;p.tous=hote?[tous0[0],tous0[1]]:[tous0[1],tous0[0]];p.tous.forEach(function(j){j.cache(false);delete j.lache;delete j.aplati;delete j.lanceEnAir;j.F=0;j.parti=false});
  moi=p.tous[0];ami=p.tous[1];anims=Object.keys(moi.act).sort();exprs=Object.keys(moi.yeux).sort();
  var g=p.partie;g.nouvelleCommande=commande;g.pas=hote?pasHote:pasInvite;delete g.guide;
  p.ui.ferme();X.fr();X.rs();if(X.Se.auto)X.Se.regle("auto");
  g.lance(recette(a.opt.rec),false);
  p.items.forEach(num);p.cameras=[p.toutesCameras[0]];
  if(!hote){var d=[moi.pos.x,moi.pos.y,moi.pos.z,moi.cap],e=[ami.pos.x,ami.pos.y,ami.pos.z,ami.cap];moi.reset(e);ami.reset(d);X.pi(0);p.camera.derriere(e[3])}
  ami.contacts=[];iMob=[];p.gadgets.forEach(function(o){if(o instanceof X.rh)iMob.push(o.b);else if(o instanceof X.Ql)iMob.push(o.b);else if(o instanceof X.nh)iMob.push(o.b[0],o.b[1])});
  (hote?poseHote:poseInvite)();
}
function poseHote(){
  var g=p.partie,A=p.assiette,aj=A.ajoute;
  A.ajoute=function(t){dis(["aj",t]);aj.call(A,t)};
  ["victoire","defaite"].forEach(function(k){delete g[k];var f=g[k];g[k]=function(){if(p.mode!=="jeu")return;var c=p.chrono;f.call(g);dis([k==="victoire"?"gagne":"perdu",r2(c),g.score|0]);vide()}});
  p.stations.forEach(function(s,i){
    if(s.nom==="casserole"){var rc=s.recoit,se=s.sert;s.recoit=function(t){dis(["ca",t.nomModele,t.type]);rc.call(s,t)};s.sert=function(){se.call(s);if(s.boule&&!s.boule.v){s.boule.v=1;jet("casserole_soupe",s.boule,1.2,5,.55)}}}
    if(s.nom==="mixeur"){var ap=s.appuie;s.appuie=function(){ap.call(s);if(s.jet&&!s.jet.v){s.jet.v=1;jet("mixeur_liquide",s.jet,1.1,4,.5)}}}
    if(s.nom==="plaque"){var re=s.remplace,rp=s.recoit;s.remplace=function(t){dis(["rp",t]);re.call(s,t)};s.recoit=function(t){var e=t.type;rp.call(s,t);if(e!=="pate")dis(["ga",e==="olive"?"pizza_olive"+(3-s.besoin.filter(function(o){return o==="olive"}).length):"pizza_"+e])}}
    if(s.nom==="four"){var je=s.jette;s.jette=function(t){dis(["je",t]);je.call(s,t)}}
    if(s.nom==="presse")champ(s,"coupe",i,"t",0);if(s.nom==="bouteille")champ(s,"presse",i,"k",1);if(s.nom==="catapulte")champ(s,"tire",i,"va",1);if(s.nom==="plaque")champ(s,"sauce",i,"ecr",1);
  });
  p.interactifs.forEach(function(o,i){var k=o instanceof X.Fs?"presse":o instanceof X.Ol?"sonne":o instanceof X.sel?"secoue":0;if(!k)return;var f=o[k];o[k]=function(){if(ctx!==2)dis(["pr",i]);f.call(o)}});
  p.gadgets.forEach(function(o){if(o instanceof X.th){var f=o.ajoute;o.ajoute=function(x,y,z){dis(["be",r2(x),r2(y),r2(z)]);f.call(o,x,y,z)}}});
  /* ce que la cuisine fait subir à l'ami part chez lui */
  ami.aplati=function(d){if(ami.invinc>0||ami.etat!=="normal"&&ami.etat!=="cache"&&ami.etat!=="fouet"||ami.aT>p.temps)return;ami.aT=p.temps+1;force("aplati",{d:d||1})};
  ami.lanceEnAir=function(y,x,z){force("air",{v:[r2(x),r2(y),r2(z)]});ami.sol=false};
  var c=p.chat;if(c){var at=c.attrape,rl=c.relache;
    c.attrape=function(t){at.call(c,t);if(t===ami)force("attrape",{})};
    c.relache=function(){var t=c.cj,o=t===ami&&ami.etat==="attrape";rl.call(c);if(o)force("jete",{b:[r2(ami.jete.b.x),r2(ami.jete.b.y),r2(ami.jete.b.z)]})}}
  p.stations.forEach(function(s){if(s.nom==="bol"){var f=s.fin;s.fin=function(){f.call(s);if(p.joueur===ami)force("jete",{b:[r2(ami.jete.b.x),r2(ami.jete.b.y),r2(ami.jete.b.z)]})}}});
}
function champ(s,m,i,k,v){var f=s[m];s[m]=function(){f.apply(s,arguments);if(s[k]===v)dis(["ch",i,k,v])}}
function jet(m,b,d,h,e){dis(["jt",m,r2(b.a.x),r2(b.a.y),r2(b.a.z),r2(b.b.x),r2(b.b.y),r2(b.b.z),d,h,e])}
function poseInvite(){
  p.partie.guide=function(){var g=this,q=ami;if(ami.parti)return g.guideDe(moi,moi.porte||moi.tire,null);p.ij=1;var r;g.guideDe(q,q.porte||q.tire,null);r=g.dernierBesoin;p.ij=0;return g.guideDe(moi,moi.porte||moi.tire,r)||{p:p.assiette.p,quoi:"attendre",loin:!0}};
  p.interactifs.forEach(function(o,i){
    if(o instanceof X.Fs)o.presse=function(){if(o.delai>0)return;o.delai=.6;o.enf=1;X.H("bouton");R("i",i,"presse")};
    else if(o instanceof X.Ol)o.sonne=function(){if(o.dl>0)return;o.dl=.5;o.k=1;R("i",i,"sonne")};
    else if(o instanceof X.sel)o.secoue=function(){if(o.d>0)return;o.d=1.2;o.k=1;R("i",i,"secoue")};
  });
  p.stations.forEach(function(s,i){var n=s.nom;
    if(n==="evier")s.bascule=function(){R("s",i,"bascule")};
    if(n==="grille_pain")s.baisse=function(){R("s",i,"baisse")};
    if(n==="bouteille")s.presse=function(){s.k=1;R("s",i,"presse")};
    if(n==="catapulte")s.tire=function(){if(s.va>.5)return;s.va=1;R("s",i,"tire")};
    if(n==="plaque")s.sauce=function(){if(s.etape===2&&!s.jetS&&!(s.sT2>p.temps)){s.sT2=p.temps+1;s.ecr=1;R("s",i,"sauce")}};
    if(n==="casserole")s.test=function(){return s.pretACuire&&!s.prete&&s.appel?{texte:"Remuer",prio:1,action:function(){s.appel=false;s.remue=1.2;R("remue",i)}}:null};
    if(n==="bol"){s.finD=0;s.fin=function(){if(s.finD)return;s.finD=1;s.seq=R("bolFin",i)}}
  });
  if(p.chat){p.chat.entend=function(v,q){var c=p.chat;c.br=(c.br||0)+v;c.brP=[r2(q.x),r2(q.y),r2(q.z)]};p.chat.attrape=p.chat.relache=p.chat.sel=rien}
  moi.lache=function(v){var o=Object.getPrototypeOf(moi).lache.call(moi,v);if(o){var c=o.corps,q=c.position;o.lanceA=p.temps;o.seq=R("lache",o.n,r2(q.x),r2(q.y),r2(q.z),r2(c.velocity.x),r2(c.velocity.y),r2(c.velocity.z),r2(moi.cap))}return o};
  moi.aplati=function(d){if(ctx===3)Object.getPrototypeOf(moi).aplati.call(moi,d)};
}

/* ---------- le robot de l'ami ---------- */
function envoie(){
  var j=moi,a=j.act[j.cur],u=[0,0,0,0];
  p.stations.forEach(function(s){if(s.lo)u=s.nom==="bol"?[1,i2(s.ang),i2(s.t),0]:[2,i2(s.rx),i2(s.dist),s.cote>0?1:-1]});
  var su=j.sol&&j.surSol?iMob.indexOf(j.surSol)+1:0;
  S.pos([Math.round(S.now()),j.F|0,i2(j.pos.x),i2(j.pos.y),i2(j.pos.z),i2(j.cap),i2(j.vel.x),i2(j.vel.y),i2(j.vel.z),Math.max(0,etats.indexOf(j.etat)),anims.indexOf(j.cur),i2(a?a.timeScale:1),(j.sol?1:0)|(j.invinc>0?2:0)|(j.vise>0?4:0)|(j.glisseT>0?8:0),i2(j.wx),i2(j.wz),j.exprT>0?exprs.indexOf(j.expr)+1:0,j.tire?j.tire.n:0,seq,su].concat(u).join(","));
}
function recoitPos(u,t){
  if(!P||!ami||u===S.moi)return;var a=t.split(",").map(Number);if(a.length<23||a.some(isNaN))return;if(hote&&a[1]!==(ami.F|0))return;
  ami.r=a;suivi.ajoute(a[0],[a[2]/100,a[3]/100,a[4]/100,a[5]/100,a[6]/100,a[7]/100,a[8]/100]);
}
function pasAmi(t){
  var j=ami,a=j.r,q;if(j.parti)return;j.pp.copy(j.pos);j.pcap=j.cap;if(j.exprT>0)j.exprT-=t;
  var ch=p.chat;if(hote&&ch&&ch.etat==="attrape"&&ch.cj===j){j.etat="attrape";j.immobile=0;j.anim("chute",.1);return}
  var v=suivi.lit();if(v){j.pos.set(v[0],v[1],v[2]);j.cap=v[3];j.vel.set(v[4],v[5],v[6]);while(j.cap-j.pcap>Math.PI)j.pcap+=Math.PI*2;while(j.cap-j.pcap<-Math.PI)j.pcap-=Math.PI*2;if(j.pos.distanceTo(j.pp)>4)j.pp.copy(j.pos)}
  else{if(hote&&j.etat==="attrape")j.etat="normal"}
  if(a){var e=etats[a[9]]||"normal";if(e!==j.etat){j.etat=e;j.immobile=0}j.immobile+=t;if(anims[a[10]])j.anim(anims[a[10]],.12,a[11]/100);j.invinc=a[12]&2?.3:0;j.wx=a[13]/100;j.wz=a[14]/100;j.glisseT=a[12]&8?.1:0;if(a[15]>0){j.expr=exprs[a[15]-1];j.exprT=.25}}
  if(j.porte)j.poseCharge(t);if(!hote||!a||!v)return;
  /* chez l'hôte, l'ami pousse les objets et appuie sur les plateaux */
  var x=j.pos.x,y=j.pos.y,z=j.pos.z,vx=j.vel.x,vy=j.vel.y,vz=j.vel.z;j.sol=false;j.surSol=null;j.vitImpact=0;j.contacts.length=0;
  if(e!=="attrape"&&e!=="jete"){enAmi(function(){if(a[12]&1){j.pos.y-=.05;if(j.vel.y>0)j.vel.y=0}q=j.resout()});j.surSol=q}
  j.pos.set(x,y,z);j.vel.set(vx,vy,vz);if(a[18]>0&&iMob[a[18]-1]){j.sol=true;j.surSol=iMob[a[18]-1]}else j.sol=!!(a[12]&1)&&!!q;
  if(j.tire){if(!j.tire.vivant||j.tire.station||j.tire.vol||a[17]>=(j.tS|0)&&a[16]!==j.tire.n)j.tire=null;else{enAmi(function(){j.tireObjet(t)});j.pos.set(x,y,z)}}
  p.stations.forEach(function(s){
    if(s.nom==="bol"&&!s.fini){if(a[19]===1&&moi.etat!=="fouet"){s.actif=s.am=true;s.ang=a[20]/100;s.t=Math.max(s.t,a[21]/100);s.jauge={p:s.t/X.Y.melange,e:"cru",txt:"Cours en rond !"}}else if(s.am&&a[19]!==1)s.am=s.actif=false}
    if(s.nom==="plaque"&&s.etape===1){if(a[19]===2&&moi.etat!=="fouet"){s.actif=s.am=true;s.rl.rotation.x-=(a[20]/100-s.rx)/.52;s.rx=a[20]/100;s.dist=Math.max(s.dist,a[21]/100);tapis(s)}else if(s.am&&a[19]!==2)s.am=s.actif=false}
  });
}
function tapis(s){var l=Math.min(1,s.dist/13);s.jauge={p:l,e:"cru",txt:"Va-et-vient !"};if(s.visu)s.visu.scale.set(1+l*1.1,1-l*.72,1+l*1.1)}
/* deux robots qui se touchent : chacun se décale, et on peut rebondir sur la tête de l'autre */
function rencontre(){
  if(ami.parti)return;var a=moi,b=ami,x=a.pos.x-b.pos.x,z=a.pos.z-b.pos.z,y=a.pos.y-b.pos.y,d=Math.hypot(x,z),H={attrape:1,jete:1,fouet:1,rebord:1};if(d>.95||Math.abs(y)>1.75||H[a.etat]||H[b.etat])return;
  if(Math.abs(y)>.95){if(y>0&&a.vel.y<=0&&a.etat==="normal"&&d<.8){a.pos.y=b.pos.y+1.6;a.lanceEnAir(13.5);a.vol=false;X.H("boing");X.Pe("hop");X.lt("poussiere",b.pos.x,b.pos.y+1.6,b.pos.z,6);if(!p.stats.teteDit){p.stats.teteDit=1;p.message("Tremplin humain… enfin, tremplin robot !")}}return}
  if(a.etat!=="grimpe"){var k=(.95-d)*.5;a.pos.x+=(d>.01?x/d:hote?1:-1)*k;a.pos.z+=(d>.01?z/d:0)*k;a.resout()}
}

/* ---------- la cuisine chez l'hôte ---------- */
function seul(f){var L=p.joueurs;p.joueurs=[moi];try{f()}finally{p.joueurs=L}}
function chrono(t){
  var e=p.chrono,g=p.partie;p.chrono-=t;muet++;try{if(e>30&&p.chrono<=30){muet--;var h=hote;hote=false;g.ui.annonce("Plus que 30 secondes !",1.6);X.H("alerte");hote=h;muet++;X.es({vite:true})}}finally{muet--}
  if(p.chrono<10&&p.chrono>0&&Math.ceil(e)!==Math.ceil(p.chrono)){var q=hote;hote=false;X.H("tic");hote=q}
}
function sons(){
  var g=p.partie,c=g.casserole,A=p.stations;X.es({chat:p.chat?p.chat.menace||0:0});
  X._n("gresille",A.some(function(i){return i.nom==="poele"&&i.objet})?1:0);X._n("bout",c&&A.indexOf(c)>=0&&c.pretACuire&&!c.servi?.8:0);X._n("eau",g.evier.ouvert||c&&A.indexOf(c)>=0&&c.remplit?1:0);X._n("four",g.four&&g.four.cuit?1:0);X._n("pluie",p.recette.ambiance==="pluie"?1:0);
}
function traces(t){p.traces.slice().forEach(function(e){e.t-=t;if(e.t<0){p.monde.remove(e.g);p.traces.splice(p.traces.indexOf(e),1)}})}
function boulons(){var B=p.boulons.map(function(b){return b.pris});p.partie.ramasse();p.boulons.forEach(function(b,i){if(b.pris&&!B[i]){if(hote)dis(["bo",i]);else R("bo",i)}})}
function pasHote(t){
  var g=this;X.wt.recommence=0;if(p.mode!=="jeu"||!pret())return;p.temps+=t;
  chrono(t);if(p.chrono<=0){g.defaite();return}
  p.items.forEach(function(e){e.memorise()});
  p.stations.forEach(function(e){if(e.nom==="evier")seul(function(){e.pas(t)});else e.pas(t);["bouton","bEau","bServ"].forEach(function(k){if(e[k])e[k].pas(t)})});
  p.gadgets.forEach(function(o){if(o instanceof X.Jl||o instanceof X.eh){seul(function(){o.pas(t)});if(o.b&&ami.surSol===o.b&&o instanceof X.Jl)o.k=1}else o.pas(t)});
  if(p.chat)p.chat.pas(t);
  X.pi(0);ctx=1;moi.pas(t);ctx=0;pasAmi(t);X.pi(0);ctx=1;rencontre();ctx=0;
  X.Rf(t);p.items.slice().forEach(function(e){e.pas(t)});
  p.minuteurs.slice().forEach(function(e){e.t-=t;if(e.t<=0){p.minuteurs.splice(p.minuteurs.indexOf(e),1);e.f()}});
  g.captures();
  if(p.mode==="jeu"){X.pi(0);ctx=1;g.interactions(t);if(p.mode==="jeu"){g.dangers(t);boulons()}ctx=0}
  X.pi(0);traces(t);if(p.mode==="jeu"){sons()}g.dernierProgres+=t;
}
var CS={casserole:["niveau","remplit","t","prete","appel","appels","servi"],evier:["niv","ouvert"],bol:["t","ang","actif","fini","besoin","recu"],plaque:["etape","rx","dist","actif","besoin"],four:["ouv","t","cuit","sortie"],mixeur:["t","pret","servi","besoin"],poele:["saut"],grille_pain:["etat","t","sec"]};
var CL={bol:{fini:1},four:{t:1},grille_pain:{t:1}};
function photo(){
  var i={},s={},g={},c={},A=p.stations;
  p.items.forEach(function(it){var o={ty:it.type,et:it.etat,vk:it.vk},k=A.findIndex(function(q){return q.objet===it}),q=it.dansMonde?it.corps.position:it.g.position,r=it.dansMonde?it.corps.quaternion:it.g.quaternion,v=it.corps.velocity;
    o.m=moi.porte===it?2:ami.porte===it?3:it.vol?4:it.dansMonde?0:1;if(k>=0)o.s=k;if(it.verrou)o.v=1;if(it.pret)o.p=1;if(it.mouille)o.w=1;
    if(it.jauge)o.j=jau(it.jauge);if(it.cuit&&k>=0)o.c=[Math.round(it.cuit.a*5)/5,Math.round(it.cuit.b*5)/5,it.cuit.face].join("|");
    if(o.m===0||o.m===1&&!(k>=0&&/poele|grille|catap/.test(A[k].nom))){o.x=q.x;o.y=q.y;o.z=q.z;o.q=[i2(r.x),i2(r.y),i2(r.z),i2(r.w)].join("|");if(o.m===0&&it.corps.sleepState!==2&&v.length()>.12){o.a=Math.round(v.x*10)/10;o.b=Math.round(v.y*10)/10;o.d=Math.round(v.z*10)/10}}
    i[num(it)]=o});
  A.forEach(function(q,n){var o={},L=CS[q.nom]||[];L.forEach(function(k){var v=q[k];o[k]=Array.isArray(v)?v.join(","):typeof v==="number"&&k==="t"?Math.round(v*5)/5:v});o.j=q.jauge?jau(q.jauge):0;s[n]=o});
  p.gadgets.forEach(function(o,n){if(o instanceof X.Ql)g[n]={x:o.x,z:o.z,y:o.y};else if(o instanceof X.nh)g[n]={a:o.a};else if(o instanceof X.rh)g[n]={y:o.y}});
  var h=p.chat;if(h)c[0]={x:h.p.x,y:h.p.y,z:h.p.z,k:Math.atan2(Math.sin(h.cap),Math.cos(h.cap)),e:h.etat,u:h.cur,s:h.act[h.cur].timeScale,m:h.menace,b:Math.round(h.bruit),pe:h.perche?1:0,o:h.ombre.visible?1:0,ox:h.ombre.visible?h.ombre.position.x:0,oy:h.ombre.visible?h.ombre.position.y:0,oz:h.ombre.visible?h.ombre.position.z:0,q:h.cj===ami&&h.etat==="attrape"?1:0};
  var w=p.partie;S.monde(champs.code({i:i,s:s,g:g,c:c,m:{0:{f:JSON.stringify(w.fait||{}),s:w.score|0,x:w.tempsMax}}},[ack,r2(p.chrono),moi.tire?moi.tire.n:0,ami.tire?ami.tire.n:0]));
}
function jau(j){return[Math.round(Math.max(0,Math.min(1,j.p))*50)/50,j.e||"",j.txt||"",j.al?1:0].join("|")}
function dejau(t){if(!t)return null;var a=String(t).split("|");return{p:+a[0],e:a[1],txt:a[2],al:a[3]==="1"}}
/* demandes de l'invité */
function demande(m){
  if(m.s<=ack)return;ack=m.s;var a=m.a,it=parN[a[1]],g=p.partie,k=a[0];if(p.mode!=="jeu")return;
  var o=k==="i"?p.interactifs[a[1]]:k==="s"||k==="remue"||k==="bolFin"||k==="pateFin"?p.stations[a[1]]:null;
  enAmi(function(){
    if(k==="prend"){if(!it||!it.vivant||it.porte||it.verrou||it.vol||moi.tire===it||ami.porte)return;ami.pos.set(a[2],a[3],a[4]);if(it.station&&it.station.nom==="poele")it.g.rotation.set(0,0,0);ami.prend(it);if(ami.tire===it)ami.tS=m.s}
    else if(k==="donne"){var s=p.stations[a[2]];if(!it||ami.porte!==it||!s)return;ami.porte=null;it.porte=false;it.corps.position.copy(it.g.position);if(s.accepte(it)){g.donne(it,s);X.H("lance",{v:.5})}else it.place(it.g.position.x,it.g.position.y,it.g.position.z,ami.cap)}
    else if(k==="pose"){if(!it||ami.porte!==it)return;ami.porte=null;it.porte=false;it.corps.position.copy(it.g.position);it.volVers(it.corps.position.clone().set(a[2],a[3],a[4]),.16,.35,function(s){s.place(a[2],a[3],a[4],a[5])},{tours:0,ry:a[5]})}
    else if(k==="lache"){if(!it||ami.porte!==it)return;it.g.position.set(a[2],a[3],a[4]);ami.lache({x:a[5],y:a[6],z:a[7]});it.lanceA=p.temps;if(Math.hypot(a[5],a[7])>5)it.corps.angularVelocity.set(a[7]*.35,0,-a[5]*.35)}
    else if(k==="casse"){if(it&&it.vivant&&it.info.fragile)it.casse()}
    else if(k==="bruit"){if(p.chat)p.chat.entend(Math.min(40,+a[1]||0),{x:a[2],y:a[3],z:a[4]})}
    else if(k==="bo"){var b=p.boulons[a[1]];if(b&&!b.pris){b.pris=true;b.g.visible=false;garde(b);X.H("boulon")}}
    else if(k==="i"&&o&&/^(presse|sonne|secoue)$/.test(a[2])&&o[a[2]])o[a[2]]();
    else if(k==="s"&&o&&/^(bascule|baisse|presse|tire|sauce)$/.test(a[2])&&o[a[2]]&&!(a[2]==="baisse"&&o.etat))o[a[2]]();
    else if(k==="remue"&&o){var q=o.test&&o.test(ami);if(q)q.action()}
    else if(k==="bolFin"&&o&&!o.fini){o.am=false;ami.change("fouet");o.fin()}
    else if(k==="pateFin"&&o&&o.etape===1){o.etape=2;o.dist=13;o.am=o.actif=false;o.jauge=null;o.remplace("pizza_crue");ctx=0;X.H("pret");g.progres("pate");p.message("Belle pâte ! Saute sur la bouteille de sauce.")}
  });
}
function garde(b){var i=X.kt.recettes[p.recette.id]=X.kt.recettes[p.recette.id]||{};i.boulons=i.boulons||[];if(i.boulons.indexOf(b.i)<0)i.boulons.push(b.i);p.partie.ui.boulons()}

/* ---------- la cuisine chez l'invité ---------- */
function lisMonde(t){
  if(!P||hote)return;var x=champs.lis(t,function(g,id,c){var o=net[g][id]=net[g][id]||{};for(var k in c)if(c[k]===null)delete o[k];else o[k]=c[k];o._d=1},function(g,ids){for(var i in net[g])if(!(i in ids))delete net[g][i]},function(g,id){delete net[g][id]});
  if(!x)return;ack=x[0];if(p.mode!=="jeu")return;if(Math.abs(p.chrono-x[1])>.35)p.chrono=x[1];
  muet++;try{
    for(var n in net.i)majItem(+n,net.i[n]);
    for(n in parN)if(!net.i[n]){var it=parN[n];delete parN[n];if(it.vivant)it.retire()}
    p.stations.forEach(function(s,i){majStation(s,net.s[i],i)});
    var q=x[2]?parN[x[2]]:null;if(ami.tire!==q)ami.tire=q||null;if(moi.tire&&ack>=(moi.tS|0)&&x[3]!==moi.tire.n)moi.tire=null;
    var m=net.m[0],w=p.partie;if(m&&m._d){m._d=0;w.tempsMax=m.x;if(m.s!==w.score&&p.recette.infini){w.score=m.s;w.ui.score(m.s)}if(m.f!==JSON.stringify(w.fait)){w.fait=JSON.parse(m.f);w.ui.commande();w.majContours()}}
  }catch(e){console.error(e)}finally{muet--}
}
function majItem(n,d){
  if(!d.ty)return;var it=parN[n],nv=0;if(!it){it=new X.mi(d.ty,d.et,[d.x||0,d.y||0,d.z||0],{ry:0});it.n=n;parN[n]=it;nv=1;it.etirement=.4;if(d.ty==="plaque"){p.stations.forEach(function(s){if(s.nom==="plaque")s.plaque=it});if(d.p)garnie(it)}p.partie.majContours()}
  if(!it.vivant||ack<(it.seq|0))return;if(!nv&&!d._d&&!it.att)return;d._d=0;it.att=0;
  if(d.vk&&d.vk!==it.vk){if(d.vk[0]==="E")it.setEtat(d.vk.slice(1));else it.apparence(d.vk.slice(1));it.vk=d.vk;p.partie.majContours()}
  it.etat=d.et;it.pret=!!d.p;it.mouille=!!d.w;it.jauge=dejau(d.j);if(!!d.v!==!!it.verrou)it.fige(!!d.v);if(d.c){var c=d.c.split("|");it.cuit={a:+c[0],b:+c[1],face:+c[2]}}
  var st=d.s!=null?p.stations[d.s]:null;p.stations.forEach(function(s){if(s!==st&&s.objet===it)s.objet=null});if(st){st.objet=it;it.station=st}else it.station=null;
  var qui=d.m===2?ami:d.m===3?moi:null;[moi,ami].forEach(function(j){if(j!==qui&&j.porte===it){j.porte=null;it.porte=false}});
  if(qui){if(qui.porte!==it){if(qui.porte){qui.porte.porte=false}it.vol=null;it.sort();it.porte=true;qui.porte=it;it.pp.copy(it.g.position)}return}
  if(it.vol){it.att=1;return}
  if(d.m===4){it.att=0;return}
  if(d.x==null)  {if(it.dansMonde)it.sort();return}
  var r=d.q.split("|"),b=it.corps;
  if(d.m===1){if(it.dansMonde)it.sort();it.g.position.set(d.x,d.y,d.z);it.g.quaternion.set(r[0]/100,r[1]/100,r[2]/100,r[3]/100).normalize();b.position.copy(it.g.position);it.pp.copy(it.g.position);return}
  if(!it.dansMonde){b.position.copy(it.g.position);b.quaternion.copy(it.g.quaternion);it.entre();it.memorise()}
  var dx=d.x-b.position.x,dy=d.y-b.position.y,dz=d.z-b.position.z,l=Math.hypot(dx,dy,dz),bouge=d.a!=null;
  if(nv||l>2.6){b.position.set(d.x,d.y,d.z);it.co=null;it.memorise()}else if(moi.tire===it&&l<1.6)it.co=null;else it.co=l>.012?[dx,dy,dz]:null;
  if(moi.tire!==it){b.velocity.set(d.a||0,d.b||0,d.d||0);b.quaternion.set(r[0]/100,r[1]/100,r[2]/100,r[3]/100);b.quaternion.normalize();if(bouge||it.co)b.wakeUp();else{b.angularVelocity.set(0,0,0);b.sleep()}}
}
function garnie(a){["pizza_sauce","pizza_fromage","pizza_champignon","pizza_olive1","pizza_olive2"].forEach(function(m,h){var l=X.re(m);l.position.y=-a.demi+(h?.5:.36);a.g.add(l)})}
function majStation(s,d,i){
  if(!d||s.lo||ack<(s.seq|0))return;if(!d._d)return;d._d=0;var L=CS[s.nom]||[];
  L.forEach(function(k){if(!(k in d))return;var v=d[k];if(k==="besoin"||k==="recu")v=v?String(v).split(","):[];if(k==="ang"||k==="rx"){s["_"+k]=v;return}if(k==="niv"||k==="niveau"){if(Math.abs(s[k]-v)<.25)return}s[k]=v});
  s.jauge=dejau(d.j);
  if(s.nom==="bol"){s.pate.visible=s.recu.length>0&&!s.fini;if(s.fini&&s.b.visible){s.b.visible=s.pate.visible=s.fouet.visible=false;s.col.active(false);s.col2.active(false)}}
  if(s.nom==="four")s.porteB.active(!s.ouv);
  if(s.nom==="mixeur")s.liq.visible=s.besoin.length<s.total&&!s.servi;
  if(s.nom==="plaque"&&s.etape===1&&s.visu){var l=Math.min(1,s.dist/13);s.visu.scale.set(1+l*1.1,1-l*.72,1+l*1.1)}
}
function pasStation(s,t){
  var n=s.nom,k=1-Math.exp(-9*t),q=s.p,V=function(f,x,y,z,o){if(Math.random()<f*t)X.lt("vapeur",x,y,z,1,o)};
  ["bouton","bEau","bServ"].forEach(function(b){if(s[b])s[b].pas(t)});
  if(n==="sonnette")s.pas(t);
  else if(n==="presse"){if(s.t>=0){s.t+=t;s.k=s.t<.1?s.t/.1:s.t<.25?1:Math.max(0,1-(s.t-.25)/.5);if(s.t>.8){s.t=-1;s.k=0}}}
  else if(n==="poele"){s.saut=Math.max(0,(s.saut||0)-t);if(s.objet)V(6,q.x+X.Wt(-.6,.6),q.y+1,q.z+X.Wt(-.6,.6))}
  else if(n==="casserole"){if(s.remplit&&s.niveau<1)s.niveau=Math.min(1,s.niveau+t/X.Y.remplirCasserole);s.remue=Math.max(0,s.remue-t);s.loucheT=Math.max(0,(s.loucheT||0)-t);if(s.niveau>=1)V(s.pretACuire?7:2,q.x+X.Wt(-1,1),q.y+2.6,q.z+X.Wt(-1,1),{t:1.5})}
  else if(n==="evier"){var L=p.joueurs,I=p.items;p.joueurs=[moi];p.items=[];try{s.pas(t)}finally{p.joueurs=L;p.items=I}}
  else if(n==="bol"){if(!s.lo&&s._ang!=null)s.ang+=(s._ang-s.ang)*k}
  else if(n==="plaque"){s.ecr=Math.max(0,(s.ecr||0)-t*2.5);if(!s.lo&&s._rx!=null){var o=s.rx;s.rx+=(s._rx-s.rx)*k;s.rl.rotation.x-=(s.rx-o)/.52}}
  else if(n==="four"){s.k+=((s.ouv?1:0)-s.k)*Math.min(1,t*7);if(s.jauge&&s.jauge.al&&Math.random()<t*6)X.lt("fumee",q.x-2.6,q.y+4.6,q.z,1)}
  else if(n==="grille_pain"){s.sec=Math.max(0,s.sec-t);if(s.etat===1)V(5,q.x,q.y+4.2,q.z)}
  else if(n==="bouteille")s.k=Math.max(0,s.k-t*2.5);
  else if(n==="catapulte")s.pas(t);
}
function pasGadget(o,t,i){
  var d=net.g[i],k=1-Math.exp(-9*t);
  if(o instanceof X.Ql){if(!d)return;o.b.flotte=o.ev.niv>3.7;o.b.bouge(o.x+(d.x-o.x)*k,o.y+(d.y-o.y)*k,o.z+(d.z-o.z)*k,t);o.x=o.b.p.x;o.y=o.b.p.y;o.z=o.b.p.z;o.k=Math.max(0,o.k-t*2.5)}
  else if(o instanceof X.nh){if(!d)return;o.a+=(d.a-o.a)*k;[-1,1].forEach(function(s,n){o.b[n].bouge(o.p[0]+s*2.7,o.p[1]+1.75-s*o.a*1.55,o.p[2],t)})}
  else if(o instanceof X.rh){if(!d)return;o.y+=X.te(d.y-o.y,-4.5*t,5.5*t);o.b.bouge(o.p[0],o.y,o.p[2],t)}
  else if(o===p.monteplats)return;
  else{var I=p.items,L=p.joueurs;p.items=[];p.joueurs=[moi];try{o.pas(t)}finally{p.items=I;p.joueurs=L}}
}
function pasChat(t){
  var c=p.chat,d=net.c[0];if(!c||!d)return;var k=1-Math.exp(-10*t),v=c.p.clone().set(d.x,d.y,d.z);c.pp.copy(c.p);c.pc=c.cap;if(v.distanceTo(c.p)>5)c.p.copy(v);else c.p.lerp(v,k);
  var a=d.k-c.cap;c.cap+=Math.atan2(Math.sin(a),Math.cos(a))*k;c.etat=d.e;c.bruit=d.b;c.menace=d.m;c.perche=!!d.pe;if(c.act[d.u])c.anim(d.u,.2,d.s);
  var i=c.etat==="dort"?.75:1.5;c.b.h.set(1.35,i,1.7);c.b.ray=Math.hypot(1.35,i,1.7);c.b.active(c.etat!=="attrape"&&c.etat!=="saute");c.b.bouge(c.p.x,c.p.y+i+.1,c.p.z,t);c.b.tourne(0,c.cap,0);c.b.dp.set(0,0,0);
  c.ombre.visible=!!d.o;if(d.o){if(!c.om){c.om=1;c.oS=.6;c.ombre.position.set(d.ox,d.oy,d.oz)}c.oS=Math.min(1.8,c.oS+t*1.2/X.Y.chat.annonce);c.ombre.scale.set(c.oS,1,c.oS);c.ombre.position.lerp(v.set(d.ox,d.oy,d.oz),k)}else c.om=0;
  if(c.etat==="dort"&&Math.random()<t*.5)X.lt("note",c.p.x,c.p.y+3,c.p.z,1);X._n("ronron",c.etat==="dort"||c.etat==="mange"?X.te(1-c.p.distanceTo(moi.pos)/16,0,1):0);
  if(moi.etat==="attrape"&&d.q){c.aT=(c.aT||0)+t;var h=c.cap+Math.sin(c.aT*7)*.5;moi.pos.set(c.p.x+Math.sin(h)*2.7,c.p.y+1+Math.abs(Math.sin(c.aT*8))*1.7,c.p.z+Math.cos(h)*2.7);moi.cap+=t*9;moi.sol=false}
  if(c.br>0&&S.du("bruit",250)){R("bruit",r2(c.br),c.brP[0],c.brP[1],c.brP[2]);c.br=0}
}
function pasInvite(t){
  var g=this;X.wt.recommence=0;if(p.mode!=="jeu"||!pret())return;p.temps+=t;chrono(t);p.chrono=Math.max(.02,p.chrono);
  p.items.forEach(function(e){e.memorise()});p.stations.forEach(function(s){pasStation(s,t)});p.gadgets.forEach(function(o,i){pasGadget(o,t,i)});
  X.pi(0);var et=moi.etat;moi.pas(t);pasChat(t);
  p.stations.forEach(function(s,i){if(s.nom!=="bol"&&s.nom!=="plaque")return;var l=moi.etat==="fouet"&&s.actif&&(s.lo||et!=="fouet");
    if(s.nom==="plaque"&&s.lo&&s.etape===2){s.lo=false;s.seq=R("pateFin",i)}else if(s.lo&&!l){s.lo=false;s._ang=s.ang;s._rx=s.rx;if(!(s.seq>ack))s.seq=R("rien")}});
  pasAmi(t);X.pi(0);rencontre();X.Rf(t);
  p.items.slice().forEach(function(e){if(e.co&&e.dansMonde){var c=e.co,k=Math.min(1,t*9),b=e.corps.position;b.x+=c[0]*k;b.y+=c[1]*k;b.z+=c[2]*k;c[0]-=c[0]*k;c[1]-=c[1]*k;c[2]-=c[2]*k}e.pas(t)});
  for(var i=vols.length-1;i>=0;i--){var v=vols[i],k=Math.min(1,v.t+=t/v.d);v.g.position.lerpVectors(v.a,v.b,k);v.g.position.y+=Math.sin(k*Math.PI)*v.h;v.g.rotation.x+=t*4.5;if(k>=1){p.monde.remove(v.g);vols.splice(i,1)}}
  X.pi(0);var main=X.wt.main;X.wt.main=false;g.interactions(t);if(main&&g.choix)agit(g.choix);
  p.stations.forEach(function(s){if((s.nom==="bol"||s.nom==="plaque")&&!s.lo&&moi.etat==="fouet"&&et!=="fouet"&&s.actif&&!(ami.etat==="fouet"))s.lo=true});
  var I=p.items;p.items=[];try{g.dangers(t)}finally{p.items=I}boulons();traces(t);sons();g.dernierProgres+=t;
}
function agit(i){
  var g=p.partie,e=moi,o=i.objet,s=e.porte,c;
  if(o){if(o.porte||o.vol)return;c=o.station;e.tS=o.seq=R("prend",o.n,r2(e.pos.x),r2(e.pos.y),r2(e.pos.z));if(c){c.seq=o.seq;if(c.nom==="poele")o.g.rotation.set(0,0,0)}o.co=null;e.prend(o)}
  else if(i.station&&s){c=i.station;e.porte=null;s.porte=false;s.corps.position.copy(s.g.position);s.predit=p.temps+1.2;s.seq=R("donne",s.n,p.stations.indexOf(c));if(c.nom!=="four")s.volVers(c.cible().clone(),.36,1.1,rien,{tours:0});X.H("lance",{v:.5})}
  else if(s&&i.texte==="Poser"){
    var q=e.devant(s.rayon*.9+.7).clone(),n=X.qe(q.x,e.pos.y+1.5,q.z,3.2);
    if(n>e.pos.y-1.6&&n<e.pos.y+1.2){e.porte=null;s.porte=false;s.corps.position.copy(s.g.position);q.y=n+s.demi+.04;s.predit=p.temps+1;s.seq=R("pose",s.n,r2(q.x),r2(q.y),r2(q.z),r2(e.cap));s.volVers(q,.16,.35,function(b){b.place(q.x,q.y,q.z,e.cap)},{tours:0,ry:e.cap})}
    else e.lache({x:Math.sin(e.cap)*3.5,y:2,z:Math.cos(e.cap)*3.5});X.H("poser")}
  else i.action();
}
/* ce que l'hôte raconte : sons, étincelles, gestes des postes */
function raconte(e){
  var k=e[0],s,g=p.partie,V=function(i){return moi.pos.clone().set(e[i],e[i+1],e[i+2])};
  if(k==="H")X.H(e[1],e[3]?{v:e[2],p:moi.pos.clone().set(e[3][0],e[3][1],e[3][2])}:{v:e[2]});else if(k==="Pe")X.Pe(e[1]);else if(k==="lt")X.lt(e[1],e[2],e[3],e[4],Math.min(60,e[5]),e[6]);
  else if(k==="m")p.message(String(e[1]).slice(0,200),e[2]||undefined);else if(k==="an")p.ui.annonce(String(e[1]).slice(0,120),e[2]||undefined);else if(k==="sec")p.camera.secoue(e[1]);
  else if(k==="gagne"||k==="perdu"){p.chrono=e[1];if(p.recette.infini)g.score=e[2];finie=true;moi.lache=Object.getPrototypeOf(moi).lache;if(k==="gagne")g.victoire();else g.defaite()}
  else{if(p.mode!=="jeu")return;muet++;try{
    if(k==="vol"){var it=parN[e[1]];if(!it){it=new X.mi(e[2],e[3],[e[4],e[5],e[6]],{ry:0});it.n=e[1];parN[e[1]]=it;net.i[e[1]]={}}
      if(it.predit>p.temps)return;if(moi.porte===it)moi.porte=null;if(ami.porte===it)ami.porte=null;it.g.position.copy(V(4));it.corps.position.copy(it.g.position);it.pp.copy(it.g.position);it.volVers(V(7),e[10],e[11],rien,{tours:e[12],ry:e[13]})}
    else if(k==="aj"){if(p.assiette.ordre.indexOf(e[1])<0)p.assiette.ordre.unshift(e[1]);p.assiette.ajoute(e[1])}
    else if(k==="cmd"){g.nouvelleCommande(false,e[1])}
    else if(k==="tr"){var l=X.re(e[1]);l.position.set(e[2],Math.max(0,e[3])+.03,e[4]);p.monde.add(l);p.traces.push({g:l,t:e[5]})}
    else if(k==="ca"){s=g.casserole;var m=X.re(e[1]);m.scale.setScalar(.62);m.position.set(s.p.x+(s.dedans.length?.6:-.6),s.p.y+1.95,s.p.z+.3);p.monde.add(m);s.objs.push(m);s.dedans.push({type:e[2],g:m})}
    else if(k==="jt"){if(e[1]==="casserole_soupe")g.casserole.loucheT=1;var b=X.Ie(e[1],e[2],e[3],e[4],0,false);b.scale.setScalar(e[10]);vols.push({g:b,a:V(2),b:V(5),d:e[8],h:e[9],t:0})}
    else if(k==="rp")g.plaque.remplace(e[1]);
    else if(k==="ga"){s=g.plaque;var u=X.re(e[1]);u.position.y=-s.plaque.demi+.5;s.plaque.g.add(u);s.mis.push(u);s.plaque.etirement=.2}
    else if(k==="je")g.four.jette(e[1]);
    else if(k==="ch"){s=p.stations[e[1]];if(s)s[e[2]]=e[3]}
    else if(k==="pr"){s=p.interactifs[e[1]];if(s){if("enf"in s){s.enf=1;s.delai=.6}else s.k=1}}
    else if(k==="be")p.gadgets.forEach(function(o){if(o instanceof X.th)o.ajoute(e[1],e[2],e[3])});
    else if(k==="bo"){var h=p.boulons[e[1]];if(h&&!h.pris){h.pris=true;h.g.visible=false;garde(h);muet--;X.H("boulon");muet++}}
  }catch(x){console.error(x)}finally{muet--}}
}
function subit(m){
  var j=moi,B=Object.getPrototypeOf(j);j.F=m.F;if(p.mode!=="jeu")return;
  if(m.t==="aplati"){j.invinc=0;ctx=3;j.aplati(m.d);ctx=0}
  else if(m.t==="air"){if(j.etat==="cache")j.change("normal");j.lanceEnAir(m.v[1],m.v[0],m.v[2]);X.Pe("oh")}
  else if(m.t==="attrape"){j.lache();j.tire=null;j.change("attrape",9);X.Pe("aie");if(p.chat)p.chat.aT=0}
  else if(m.t==="jete"){j.tire=null;j.jete={a:j.pos.clone(),b:j.pos.clone().set(m.b[0],m.b[1],m.b[2]),t:0};j.change("jete",3)}
}
function recoit(u,m){
  if(!P)return;
  if(m.k==="R"&&hote)demande(m);else if(m.k==="fx"&&!hote)m.l.forEach(raconte);else if(m.k==="F"&&!hote)subit(m);
  else if(m.k==="chap"&&ami&&/^[a-z0-9_]{1,24}$/.test(m.c||""))try{ami.metChapeau(m.c)}catch(e){ami.chapeau=null;ami.toqueVisible(true)}
}

/* ---------- fin de partie (l'hôte) ---------- */
var mn=function(s){return X.Of(s)};
function resultat(k){
  if(finie)return;finie=true;var g=p.partie,r=p.recette,L=[],d={r:X.kt.recettes,s:X.kt.service.meilleurDuo|0,n:(sv.n|0)+1};sv=copie(d);
  var sa=S.sauver(d),nx=X.ni[X.ni.indexOf(r)+1];
  if(k==="victoire"){var q=g.resultat,o=X.kt.recettes[r.id]||{};L=[{n:"Étoiles",v:"★".repeat(q.etoiles)+"☆".repeat(3-q.etoiles),d:["Servi de justesse !","Très bien joué !","Service parfait !"][q.etoiles-1]},{n:"Temps",v:mn(q.duree),d:q.record?"Nouveau record du groupe !":"Record du groupe : "+mn(o.tempsDuo||q.duree)},{n:"Boulons dorés",v:(o.boulons||[]).length+" sur 5"}]}
  else if(k==="finService")L=[{n:"Plats servis",v:String(g.score|0),d:"Record du groupe : "+(X.kt.service.meilleurDuo|0)}];
  S.terminer({v:k==="victoire"||k==="finService"&&g.score>0?1:0,titre:k==="victoire"?"C’est servi !":k==="finService"?"Fin du service !":"Trop tard !",
    texte:k==="victoire"?r.nom+", préparé à deux.":k==="finService"?(g.score>1?g.score+" plats servis à deux.":g.score+" plat servi."):"Le client est parti avant d’avoir son plat.",lignes:L,sauve:sa?"La progression du groupe est sauvegardée.":"",
    rejouer:k==="finService"?"Refaire un service":"Refaire cette recette",suivant:k==="victoire"&&nx?{t:"Recette suivante",opt:{rec:nx.id}}:null,delai:k==="victoire"?200:1800});
}
function range(){
  if(!kt0)return;P=null;p.enligne=false;X.kt=kt0;p.options=kt0.options;kt0=null;var g=p.partie;["nouvelleCommande","pas","guide","victoire","defaite"].forEach(function(k){delete g[k]});
  p.tous.forEach(function(j){delete j.lache;delete j.aplati;delete j.lanceEnAir});p.tous=tous0;p.tous[0].cache(false);tous0[1].metChapeau(null);vols.forEach(function(v){p.monde.remove(v.g)});vols=[];moi=ami=null;p.nj=1;
  p.ui.ferme();X.fr();X.rs();if(X.Se.auto)X.Se.regle("auto");X.vg();p.app.options&&p.app.options();
}
function tic(){
  if(!P)return;if(S.live&&!finie){envoie();if(hote){if(S.du("fx",90))vide();if(pret()&&S.du("mc",120)&&p.mode==="jeu")photo()}}
  if(ami&&!ami.parti&&p.mode==="jeu")S.etiquette("ami",P.joueurs[1-P.moi].n,P.joueurs[1-P.moi].coul,p.camera.cam,ami.g.position.x,ami.g.position.y+(ami.porte?2.2+ami.porte.demi*2:2.25),ami.g.position.z,{pres:7});
}
var t0=setInterval(function(){
  if(!window.__MC)return;clearInterval(t0);X=window.__MC;p=X.p;branche();
  var im=function(){requestAnimationFrame(im);try{tic()}catch(e){console.error(e)}};im();
  S.init({id:"minichef",nom:"MINI CHEF",max:2,sous:"À deux, en équipe : vous préparez le même plat dans la même cuisine. Partagez-vous le travail, il y a plus à faire que tout seul !",
    fond:"#1d4650",accent:"#f2c230",encre:"#2b1c12",papier:"#fff6e4",police:"Fredoka",go:"En cuisine !",
    options:[{k:"rec",nom:"Recette",val:X.ni.map(function(r){return[r.id,r.nom]}).concat([["service","Coup de feu"]]),def:X.ni[0].id},{k:"dif",nom:"Difficulté",val:[["tranquille","Tranquille"],["normal","Normal"],["chef","Chef"]],def:"normal"}],
    pretMenu:function(){return p.pret&&p.mode==="menu"},
    resume:function(d){var n=0,e=0;for(var k in d.r||{}){if(d.r[k].etoiles){n++;e+=d.r[k].etoiles}}return"<b>"+n+"/"+X.ni.length+"</b> recettes servies, <b>"+e+"</b> étoile"+(e>1?"s":"")+" sur "+X.ni.length*3+(d.s?", Coup de feu : <b>"+d.s+"</b> plat"+(d.s>1?"s":""):"")},
    menuOuvert:function(o){X.fr();if(o)X.Uf()},
    preparer:preparer,partir:function(){X.ma();X.fr();S.dire({k:"chap",c:kt0&&kt0.chapeaux||""});if(p.recette.conseils&&p.recette.conseils[0])p.message(p.recette.conseils[0],6)},
    bip:function(c){X.H(c?"tic":"ding")},recevoir:recoit,position:recoitPos,mondeRecu:lisMonde,
    parti:function(){if(!ami)return;ami.parti=true;if(hote){ami.lache();ami.tire=null;p.stations.forEach(function(s){if(s.am)s.am=s.actif=false})}ami.cache(true);p.joueurs=[moi];if(p.chat&&p.chat.cj===ami){p.chat.cj=moi;if(p.chat.etat==="attrape"||p.chat.etat==="frappe"||p.chat.etat==="approche"){p.chat.ombre.visible=false;p.chat.change("boude",3)}}},
    fini:function(r){S.xp(r.v?10:5);X.Uf()},
    reprendre:function(){if(S.live){X.fr();if(!p.ui.estTactile)X.xa(document.getElementById("toile"))}},
    arreter:range
  });
  S.boucle(function(dt){if(P){for(var r=Math.min(.25,dt);r>.001;r-=.1)p.image(Math.min(.1,r),false);tic()}});
},60);
window.__LIGNE={get moi(){return moi},get ami(){return ami},get net(){return net},get parN(){return parN},get ack(){return ack},get seq(){return seq}};
})();
