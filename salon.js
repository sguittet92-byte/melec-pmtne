/* MELEC-MTNE — salons en ligne des jeux cartoon (DERNIER COLIS, HARD DELIVERY, MINI CHEF, RANIQUE, PROF EN PÉTARD, ZONE ROUGE, OBBYTE, CANON RAIL, DEVINE LE PRIX).
   Chargé dans jeu.html AVANT le jeu. Même principe que CHAMBRE 115 : un salon Firebase avec un code de 5 caractères,
   un hôte qui arbitre, des salons publics ou privés.
     jeuxRooms/<CODE>        le salon : joueurs (sl, m), positions (p), monde de l'hôte (w), messages (e), manche en cours (r)
     jeuxList/<CODE>         la liste des salons publics
     jeuxAdmin/<CODE>        tous les salons, publics et privés (lisible seulement par les admins : panel, « Salons en ligne »)
     jeuxSaves/<jeu>/<clé>   la sauvegarde d'un groupe : la clé contient tous les joueurs, elle ne s'ouvre donc
                             que si exactement les mêmes sont dans le salon (comme CYBER MARKET)
   Le jeu donne ses réglages à SALON.init({...}) puis parle au réseau avec pos(), monde(), dire().
   Réglages facultatifs : enCours (on peut entrer dans une manche déjà lancée ; le jeu reçoit « arrive »),
   texteNeuf (texte d'un groupe sans sauvegarde), pauseBoutons() → [[clé, texte]…] (le jeu reçoit « actionPause »). */
(function(){
"use strict";
var ALPHA="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",FRAIS=150000,CSSJ=["#ff8a3d","#3fa9f5","#4cc46a","#f2c230"];
var C=null,db=null,fb=null,U=null,off=0,offs=[],offsR=[];
var N={code:null,hote:false,slot:0,pub:false,hostUid:null,m:{},opt:{},st:"lobby",r:null,live:false,pret:false,groupe:null,cle:"",liste:{},partis:0,ecran:""};
var root=null,box=null,lRef=null,lCb=null,hb=0,cpt=null,tLoad=0,listeErr=false;
var D=document,qs=function(s){return box.querySelector(s)};
function par(){try{return window.parent&&window.parent!==window?window.parent:window}catch(e){return window}}
function MEL(){try{return par().MELEC||null}catch(e){return null}}
function ctx(){var M=MEL(),u=null,d=null;try{u=M&&M.user&&M.user();d=M&&M.db&&M.db()}catch(e){}if(!u||!d)return false;U=u;db=d;try{fb=par().firebase}catch(e){}return true}
function TS(){return fb&&fb.database?fb.database.ServerValue.TIMESTAMP:Date.now()}
function now(){return Date.now()+off}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function R(p){return db.ref("jeuxRooms/"+N.code+(p?"/"+p:""))}
function rien(){}
/* ce qui vient d'un autre joueur (messages, monde, sauvegarde) ne peut jamais contenir de balise HTML */
function net(t){return typeof t==="string"?t.replace(/</g,"‹"):t}
function ecoute(L,ref,cb,type){type=type||"value";var f=ref.on(type,function(s){cb(s.val(),s)},function(){if(type==="value")cb(null,null)});L.push(function(){try{ref.off(type,f)}catch(e){}})}
function appel(k){if(!C||typeof C[k]!=="function")return;try{return C[k].apply(C,[].slice.call(arguments,1))}catch(e){console.error("[salon] "+k,e)}}
function code5(){var a=new Uint32Array(5),s="";crypto.getRandomValues(a);for(var i=0;i<5;i++)s+=ALPHA[a[i]%32];return s}
function uids(){return Object.keys(N.m||{}).sort(function(a,b){return(+N.m[a].s||0)-(+N.m[b].s||0)})}
function nom(u){return N.m&&N.m[u]?N.m[u].n:(N.r&&N.r.pl.filter(function(j){return j.uid===u})[0]||{n:"?"}).n}

/* ---------- habillage ---------- */
function style(){
  var f=C.fond||"#23323f",a=C.accent||"#ffc83d",e=C.encre||"#1d1420",p=C.papier||"#fffaf0";
  var s=D.createElement("style");s.textContent=
"#sl,#slc,#slt{font-synthesis:none}#sl{position:fixed;inset:0;z-index:2147481000;display:none;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;background:"+f+"d9;font:700 16px/1.35 "+(C.police||"system-ui")+",system-ui,sans-serif;color:"+e+";user-select:none;-webkit-user-select:none;text-shadow:none;letter-spacing:0}"+
"#sl.on{display:flex}#sl *{box-sizing:border-box;margin:0}#sl .c{background:"+p+";border:4px solid "+e+";border-radius:22px;box-shadow:0 8px 0 "+e+";width:min(640px,100%);max-height:100%;overflow:auto;padding:20px 24px 22px;text-align:left}"+
"#sl h2{font:inherit;font-weight:900;font-size:30px;line-height:1.05;color:"+e+";margin:0 0 4px}#sl h3{font:inherit;font-weight:900;font-size:17px;margin:16px 0 6px;color:"+e+"}#sl p{font-size:15px;color:"+e+"}#sl .g{opacity:.78;font-size:14px}"+
"#sl .r{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}#sl .r>*{flex:1 1 180px}"+
"#sl button{font:inherit;font-weight:900;color:"+e+";background:#fff;border:3px solid "+e+";border-radius:14px;padding:9px 16px;cursor:pointer;min-height:44px;transform:none;box-shadow:none;text-transform:none;width:auto}#sl button:hover:not(:disabled){filter:brightness(.95)}#sl button:disabled{opacity:.45;cursor:default}#sl button:focus-visible,#sl input:focus-visible{outline:4px solid "+a+";outline-offset:2px}"+
"#sl button.p{background:"+a+"}#sl button.s{min-height:36px;padding:5px 12px;flex:0 0 auto}#sl button.sel{background:"+e+";color:"+p+"}#sl .t{width:100%;margin-top:14px;font-size:19px}"+
"#sl input{font:inherit;font-weight:900;font-size:22px;letter-spacing:.22em;text-align:center;text-transform:uppercase;color:"+e+";background:#fff;border:3px solid "+e+";border-radius:14px;padding:6px 10px;min-width:0;height:48px;user-select:text;-webkit-user-select:text}"+
"#sl ul{list-style:none;padding:0;display:grid;gap:6px}#sl li{display:flex;align-items:center;gap:10px;background:#0000000d;border-radius:12px;padding:8px 12px;min-height:44px;font-size:16px}#sl li>b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}#sl li small{font-weight:700;opacity:.75;display:block}#sl li i{width:16px;height:16px;border-radius:50%;flex:none;border:2px solid "+e+"}#sl li.v{opacity:.6;border:2px dashed "+e+"66;background:none}"+
"#sl .k{font-size:44px;font-weight:900;letter-spacing:.2em;text-align:center;background:"+a+";border:3px solid "+e+";border-radius:16px;padding:6px 0 6px .2em;margin:10px 0 6px;user-select:text;-webkit-user-select:text;line-height:1.15}"+
"#sl .o{display:flex;flex-wrap:wrap;gap:6px}#sl .o button{padding:6px 12px;min-height:38px;font-size:15px}#sl .m{min-height:22px;font-size:15px;margin-top:10px;color:#b3261e}#sl .m.ok{color:inherit;opacity:.8}#sl .sv{background:"+a+"40;border:2px solid "+e+"40;border-radius:12px;padding:9px 12px;margin-top:12px;font-size:15px}"+
"#sl .c>p.g{text-align:center}#sl .x{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}#sl .pod li:first-child{background:"+a+"}#sl .pod li em{font-style:normal;font-weight:900}"+
"#slc{position:fixed;inset:0;z-index:2147480900;display:none;align-items:center;justify-content:center;pointer-events:none;font:900 min(30vh,34vw)/1 "+(C.police||"system-ui")+",system-ui,sans-serif;color:"+a+";-webkit-text-stroke:.05em "+e+";paint-order:stroke fill}#slc.on{display:flex}#slc b{animation:slz .9s ease-out both}@keyframes slz{0%{transform:scale(1.7);opacity:0}25%{transform:scale(1);opacity:1}100%{transform:scale(.92);opacity:.9}}"+
"#slt{position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:2147480950;pointer-events:none;background:"+p+";color:"+e+";border:3px solid "+e+";border-radius:14px;padding:9px 18px;font:800 17px/1.25 "+(C.police||"system-ui")+",system-ui,sans-serif;opacity:0;transition:opacity .25s;max-width:min(90vw,560px);text-align:center;text-shadow:none}#slt.on{opacity:1}"+
"@media(max-height:620px){#sl .c{padding:12px 18px 14px}#sl h2{font-size:24px}#sl .k{font-size:32px;margin:6px 0}#sl h3{margin:10px 0 4px}#sl li{min-height:36px;padding:4px 10px}#sl .t{margin-top:10px}}";
  D.head.appendChild(s);
  box=D.createElement("div");box.id="sl";box.setAttribute("role","dialog");box.setAttribute("aria-label","Jouer en ligne");
  cpt=D.createElement("div");cpt.id="slc";root=D.createElement("div");root.id="slt";root.setAttribute("aria-live","polite");
  D.body.appendChild(box);D.body.appendChild(cpt);D.body.appendChild(root);
}
var ouvert=false;
function montre(ecran,html){N.ecran=ecran;var a=D.activeElement,garde=a&&box.contains(a)&&a.id||"";box.innerHTML='<div class="c">'+html+"</div>";if(!ouvert){ouvert=true;box.classList.add("on");try{D.pointerLockElement&&D.exitPointerLock()}catch(e){}appel("menuOuvert",true)}if(garde){var b=D.getElementById(garde);b&&b.focus()}}
function ferme(){if(!ouvert)return;ouvert=false;N.ecran="";box.classList.remove("on");box.innerHTML="";appel("menuOuvert",false)}
function msg(t,ok){var e=box&&qs(".m");if(e){e.textContent=t||"";e.className="m"+(ok?" ok":"")}}
var tT=0;function toast(t,d){if(!root)return;root.textContent=t;root.classList.add("on");clearTimeout(tT);tT=setTimeout(function(){root.classList.remove("on")},d||3200)}
/* fenêtre ouverte : ni clavier, ni souris, ni manette pour le jeu derrière */
["keydown","keypress","pointerdown","mousedown","click","dblclick","touchstart","touchmove","wheel","mousemove","pointermove","contextmenu"].forEach(function(n){addEventListener(n,function(e){
  if(!ouvert)return;var dans=box.contains(e.target);
  if(n==="keydown"){
    if(e.key==="Escape"&&N.ecran!=="attente"&&N.ecran!=="fin"){e.preventDefault();e.stopImmediatePropagation();if(N.ecran==="pause")reprendre();else if(N.ecran==="menu")fermerMenu();return}
    if(e.key==="Enter"&&e.target.id==="slCode"){e.preventDefault();rejoindre(e.target.value)}
    if(!dans||e.target.tagName!=="INPUT"){if(/^Arrow/.test(e.key)){e.preventDefault();var L=[].slice.call(box.querySelectorAll("button:not(:disabled),input")),i=L.indexOf(D.activeElement);if(L.length)L[(i+(/Down|Right/.test(e.key)?1:-1)+L.length)%L.length].focus()}}
    e.stopImmediatePropagation();return}
  if(n==="click"&&dans){var b=e.target.closest("[data-a]");if(b&&!b.disabled)action(b.dataset.a,b.dataset.v)}
  if(n==="contextmenu"&&!dans)e.preventDefault();
  e.stopImmediatePropagation()},{capture:true,passive:false})});
var gp=navigator.getGamepads&&navigator.getGamepads.bind(navigator);
if(gp)try{navigator.getGamepads=function(){return ouvert?[]:gp()}}catch(e){}
function action(a,v){
  if(a==="creer")creer(v==="1",0);else if(a==="join")rejoindre(v||qs("#slCode").value);else if(a==="fermer")fermerMenu();
  else if(a==="opt"){var p=v.split("=");N.opt[p[0]]=isNaN(+p[1])?p[1]:+p[1];R("opt").set(JSON.stringify(N.opt)).catch(rien);attente()}
  else if(a==="go")lancer();else if(a==="quitter")quitter();else if(a==="cont")reprendre();
  else if(a==="stop"){dire({_:"stop"});videDire();retourSalon("L’hôte a arrêté la partie.")}
  else if(a==="salon"){dire({_:"salon"});videDire();retourSalon("")}
  else if(a==="re")lancerMeme();
  else if(a==="opt2"){Object.assign(N.opt,N.res&&N.res.suivant&&N.res.suivant.opt);R("opt").set(JSON.stringify(N.opt)).catch(rien);lancerMeme()}
  else if(a==="jeu")appel("actionPause",v);
  else if(a==="copie"){try{navigator.clipboard.writeText(N.code).then(function(){msg("Code copié !",true)},rien)}catch(e){}}
}

/* ---------- menu : créer, rejoindre, salons publics ---------- */
function ouvrir(){
  if(N.code){N.live?pause():attente();return}
  if(!ctx()){montre("menu","<h2>Jouer en ligne</h2><p>Pour jouer avec tes amis, lance "+esc(C.nom)+" depuis le site MELEC-MTNE (bouton « Jouer ») en étant connecté.</p><button class='t' data-a='fermer'>Retour</button>");return}
  montre("menu","<div class='x'><h2>Jouer en ligne</h2><button class='s' data-a='fermer'>Retour</button></div><p>"+esc(C.sous||"")+"</p>"+
    "<div class='r'><button class='p' data-a='creer' data-v='0'>Créer un salon privé</button><button class='p' data-a='creer' data-v='1'>Créer un salon public</button></div>"+
    "<h3>Tu as un code ?</h3><div class='r' style='margin-top:0'><input id='slCode' maxlength='5' placeholder='CODE' autocomplete='off' spellcheck='false' aria-label='Code du salon'><button data-a='join'>Rejoindre</button></div><div class='m'></div>"+
    "<h3>Salons publics</h3><ul id='slL'><li class='v'><b>Chargement…</b></li></ul>");
  var i=qs("#slCode");i.addEventListener("input",function(){i.value=i.value.toUpperCase().replace(/[^A-Z0-9]/g,"")});
  try{db.ref(".info/serverTimeOffset").once("value").then(function(s){off=+s.val()||0})}catch(e){}
  if(!lRef){lRef=db.ref("jeuxList");lCb=lRef.on("value",function(s){N.liste=s.val()||{};listeErr=false;liste()},function(){listeErr=true;lRef=null;liste()})}else liste();
}
function finListe(){if(lRef){try{lRef.off("value",lCb)}catch(e){}lRef=null}}
function fermerMenu(){finListe();ferme();appel("menuFerme")}
function liste(){
  var u=box&&qs("#slL");if(!u)return;
  if(listeErr){u.innerHTML="<li class='v'><b>La liste est indisponible pour l’instant.</b></li>";return}
  var t=now(),L=Object.keys(N.liste).map(function(k){return{k:k,v:N.liste[k]}}).filter(function(o){return o.v&&o.v.g===C.id&&t-(o.v.ts||0)<FRAIS});
  L.sort(function(a,b){return(a.v.st==="lobby"?0:1)-(b.v.st==="lobby"?0:1)||(b.v.ts-a.v.ts)});
  u.innerHTML=L.length?L.map(function(o){var pl=o.v.n>=o.v.max;return"<li><b>"+esc(o.v.hn)+"<small>"+(o.v.st==="playing"?"En partie":"Salle d’attente")+" · "+(o.v.n|0)+"/"+(o.v.max|0)+" joueurs</small></b><button class='s"+(pl?"":" p")+"' data-a='join' data-v='"+esc(o.k)+"'"+(pl?" disabled":"")+">"+(pl?"Complet":"Rejoindre")+"</button></li>"}).join(""):"<li class='v'><b>Aucun salon public. Crée le tien !</b></li>";
}
/* une seule demande à la fois (double clic) */
var occT=0;function occupe(){if(performance.now()<occT)return true;occT=performance.now()+9000;return false}
function libre(t){occT=0;msg(t)}
function defauts(){var o={};(C.options||[]).forEach(function(q){o[q.k]=q.def});return o}
function creer(pub,n,voulu){
  if(!ctx())return msg("Connecte-toi sur le site.");if(N.code)return;if(n>5)return libre("Impossible de créer le salon, réessaie.");if(!n&&occupe())return;
  msg("Création du salon…",true);var code=voulu||code5(),ref=db.ref("jeuxRooms/"+code),o=defauts();
  ref.child("host").once("value").then(function(s){
    if(N.code)return;if(s.exists())return creer(pub,n+1);
    var r={g:C.id,host:U.uid,hn:U.pseudo||"?",pub:!!pub,st:"lobby",ts:TS(),max:C.max,opt:JSON.stringify(o),sl:{0:U.uid},m:{}};r.m[U.uid]={n:U.pseudo||"?",s:"0"};
    return ref.set(r).then(function(){if(N.code){ref.remove().catch(rien);return}occT=0;entrer(code,true,0,!!pub,o)},function(){libre("Création refusée. Réessaie dans un instant.")});
  }).catch(function(){libre("Connexion impossible. Vérifie internet puis réessaie.")});
}
function rejoindre(code){
  if(!ctx())return msg("Connecte-toi sur le site.");if(N.code)return;
  code=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(code.length!==5)return msg("Le code fait 5 caractères.");if(occupe())return;
  msg("Recherche du salon…",true);var r=db.ref("jeuxRooms/"+code);
  Promise.all(["g","host","sl","m","pub","opt","max","r/id"].map(function(k){return r.child(k).once("value").then(function(s){return s.val()})})).then(function(v){
    var g=v[0],host=v[1],sl=v[2]||{},m=v[3]||{},max=+v[6]||C.max;
    if(!host)return libre("Salon introuvable (il a peut-être été fermé).");
    if(g!==C.id)return libre("Ce code est celui d’un autre jeu.");
    if(host===U.uid)return libre("Ce salon est ouvert dans un autre onglet.");
    var o={};try{o=JSON.parse(v[5]||"{}")}catch(e){}
    /* déjà inscrit : c'est l'ancienne connexion (coupure d'internet, page rechargée) que Firebase n'a pas encore effacée. On reprend sa place. */
    if(m[U.uid]){occT=0;entrer(code,false,+m[U.uid].s||0,!!v[4],o,v[7]);return}
    (function essai(s){
      while(s<max&&sl[s])s++;if(s>=max)return libre("Le salon est complet ("+max+" joueurs).");
      var up={};up["sl/"+s]=U.uid;up["m/"+U.uid]={n:U.pseudo||"?",s:String(s)};
      r.update(up).then(function(){occT=0;entrer(code,false,s,!!v[4],o,v[7])},function(){if(s+1<max)essai(s+1);else libre("Impossible d’entrer dans ce salon, réessaie.")});
    })(0);
  }).catch(function(){libre("Impossible de rejoindre ce salon.")});
}

/* ---------- dans le salon ---------- */
/* horloge commune : on écrit l'heure du serveur et on la relit, 4 fois ; l'aller-retour le plus court donne la meilleure mesure */
function heure(code,n,mieux){
  if(N.code!==code||n>3||N.live)return;var r=R("h/"+U.uid),t=0;
  r.set(TS()).then(function(){t=performance.now();var d0=Date.now(),v=db.ref("jeuxRooms/"+code+"/h/"+U.uid);return v.set(TS()).then(function(){var a=performance.now()-t,d1=d0+a;return v.once("value").then(function(s){var x=+s.val();if(x&&a<mieux&&!N.live){mieux=a;off=x-(d0+d1)/2}})})})
    .then(function(){setTimeout(function(){heure(code,n+1,mieux)},700)}).catch(rien);
}
function publie(){
  if(!N.hote||!N.code)return;var o={g:C.id,hn:U.pseudo||"?",n:uids().length||1,max:C.max,st:N.st,ts:TS()};
  if(N.pub)db.ref("jeuxList/"+N.code).set(o).catch(rien);db.ref("jeuxAdmin/"+N.code).set(Object.assign({pub:!!N.pub},o)).catch(rien);
}
function place(s){var u={};u["sl/"+s]=null;u["m/"+U.uid]=null;u["p/"+U.uid]=null;return u}
function entrer(code,hote,slot,pub,opt,r0){
  finListe();N.r0=r0||null;N.code=code;N.hote=hote;N.slot=slot;N.pub=pub;N.opt=Object.assign(defauts(),opt);N.m={};N.m[U.uid]={n:U.pseudo||"?",s:String(slot)};N.hostUid=hote?U.uid:null;N.st="lobby";N.r=null;N.live=N.pret=false;N.groupe=null;N.cle="";N.vu=false;
  try{db.ref(".info/serverTimeOffset").once("value").then(function(s){off=+s.val()||0;heure(code,0,1e9)})}catch(e){}
  N.t0e=performance.now();N.repris=false;N.vie=performance.now();
  if(hote){db.ref("jeuxList/"+code).onDisconnect().remove().catch(rien);db.ref("jeuxAdmin/"+code).onDisconnect().remove().catch(rien);R().onDisconnect().remove().catch(rien);publie()}
  else R().onDisconnect().update(place(slot)).catch(rien);
  ecoute(offs,R("host"),function(v){if(!N.code)return;if(v==null)viré(N.hote?"La connexion a été coupée : ton salon est fermé.":"Le salon a été fermé par l’hôte.",!N.hote);else N.hostUid=v});
  ecoute(offs,R("m"),membres);
  if(!hote)ecoute(offs,R("opt"),function(v){if(v==null)return;try{N.opt=Object.assign(defauts(),JSON.parse(v))}catch(e){}if(N.ecran==="attente")attente()});
  ecoute(offs,R("st"),function(v){if(v){N.st=v;if(N.ecran==="attente")attente()}});
  ecoute(offs,R("r/id"),function(v){if(N.code&&v&&v===N.r0){if(C.enCours&&!N.r){N.r0=null;manche(v)}return} /* manche déjà lancée quand on est arrivé : on y entre si le jeu le permet, sinon on joue à la suivante */
    if(N.code&&v&&(!N.r||N.r.id!==v))manche(v);
    /* manche effacée par l'hôte : retour au salon même si son message s'est perdu */
    else if(N.code&&!v&&!N.hote&&N.r){var q=N.r;setTimeout(function(){if(N.code&&N.r===q)retourSalon("L’hôte a arrêté la partie.")},1500)}});
  /* l'hôte donne signe de vie toutes les 45 s ; sans nouvelles pendant 2 min 30, le salon est mort */
  if(!hote)ecoute(offs,R("ts"),function(v){if(v)N.vie=performance.now()});
  clearInterval(hb);hb=setInterval(function(){if(!N.code)return;if(N.hote){R("ts").set(TS()).catch(rien);publie()}else if(performance.now()-N.vie>150000)quitter("L’hôte ne répond plus : le salon est fermé.")},45000);
  attente();
}
function membres(v){
  if(!N.code)return;v=v||{};if(v[U.uid])N.vu=true;else if(N.vu&&!N.hote){
    /* effacé juste après être revenu : c'est l'ancienne connexion qui vient de se fermer. On se réinscrit une fois. */
    if(!N.repris&&!N.r&&performance.now()-N.t0e<150000){N.repris=true;var c0=N.code,up={};up["sl/"+N.slot]=U.uid;up["m/"+U.uid]={n:U.pseudo||"?",s:String(N.slot)};N.vu=false;
      R().update(up).then(function(){if(N.code===c0)R().onDisconnect().update(place(N.slot)).catch(rien)},function(){if(N.code===c0)viré("Ta connexion a été coupée : tu as quitté le salon.")});return}
    viré("Ta connexion a été coupée : tu as quitté le salon.");return}else if(!v[U.uid])return;
  var avant=N.m;N.m=v;
  for(var u in avant)if(!v[u]&&u!==U.uid){
    if(N.r&&N.r.pl.some(function(j){return j.uid===u&&!j.parti})){N.r.pl.forEach(function(j){if(j.uid===u)j.parti=true});N.partis++;var n=avant[u].n;if(N.live||N.pret){toast(n+" a quitté la partie.");if(N.live)appel("parti",u,n);if(N.r.sv!==undefined)N.sansSv=true}}
    else if(N.ecran==="attente")toast(avant[u].n+" est parti.")}
  if(C.enCours&&N.r&&!N.res)for(var a in v)if(a!==U.uid)arrive(a,v[a]);
  groupe();if(N.hote){publie();tousPrets()}
  if(N.ecran==="attente")attente();else if(N.ecran==="fin")finVue();
}
/* sauvegarde de groupe : la clé change dès que le groupe change */
function cle(L){return L.slice().sort().join("_")}
function groupe(){
  var L=uids(),k=L.length>1?cle(L):"";if(k===N.cle)return;N.cle=k;N.groupe=null;if(!k)return;
  db.ref("jeuxSaves/"+C.id+"/"+k).once("value").then(function(s){if(N.cle!==k)return;var o=null;try{o=JSON.parse(net(s.val())||"null")}catch(e){}N.groupe=o&&o.d?o:{neuf:true};if(N.ecran==="attente")attente()},function(){if(N.cle===k){N.groupe={err:true};if(N.ecran==="attente")attente()}});
}
function optTxt(){return(C.options||[]).map(function(q){var x=q.val.filter(function(a){return a[0]===N.opt[q.k]})[0];return esc(q.nom)+" : <b>"+esc(x?x[1]:"?")+"</b>"}).join("<br>")}
function attente(t){
  var L=uids(),n=L.length,G=N.groupe,sv="";
  if(n>1)sv="<div class='sv'>"+(!G?"Recherche de la sauvegarde de ce groupe…":G.err?"La sauvegarde du groupe est inaccessible pour l’instant.":G.neuf?(C.texteNeuf||"<b>Nouveau groupe.</b> Votre sauvegarde commence à la fin de la première manche."):"<b>Votre sauvegarde</b> (dernière partie le "+new Date(G.ts||0).toLocaleDateString("fr-FR")+")<br>"+(appel("resume",G.d,L.map(nom),L)||""))+"</div>";
  var vides="";for(var i=n;i<C.max;i++)vides+="<li class='v'><b>Place libre</b></li>";
  montre("attente","<div class='x'><h2>Salon "+(N.pub?"public":"privé")+"</h2><button class='s' data-a='quitter'>Quitter</button></div><div class='k'>"+N.code+"</div><p class='g'>"+(N.pub?"Tout le monde voit ce salon sur le site. ":"")+"Donne ce code à "+(C.max>2?"tes amis":"ton ami")+". <button class='s' data-a='copie'>Copier</button></p>"+
    "<h3>Joueurs ("+n+"/"+C.max+")</h3><ul>"+L.map(function(u){return"<li><i style='background:"+CSSJ[+N.m[u].s||0]+"'></i><b>"+esc(N.m[u].n)+(u===U.uid?" (toi)":"")+"</b>"+(u===N.hostUid?"<small>Hôte</small>":"")+"</li>"}).join("")+vides+"</ul>"+sv+
    (N.hote?(C.options||[]).map(function(q){return"<h3>"+esc(q.nom)+"</h3><div class='o'>"+q.val.map(function(a){return"<button data-a='opt' data-v='"+esc(q.k+"="+a[0])+"' class='"+(a[0]===N.opt[q.k]?"sel":"")+"'>"+esc(a[1])+"</button>"}).join("")+"</div>"}).join("")+
      "<button class='p t' data-a='go'"+(n<2?" disabled":"")+">"+(n<2?"Il faut au moins 2 joueurs":"Lancer la partie")+"</button>"
     :"<p style='margin-top:12px'>"+optTxt()+"</p><p style='margin-top:8px'><b>"+(N.st==="playing"&&!N.live?"Une manche est en cours : tu joueras à la prochaine.":"L’hôte va lancer la partie…")+"</b></p>")+
    "<div class='m ok'>"+esc(t||"")+"</div>");
}

/* ---------- une manche ---------- */
function lancer(){
  if(!N.hote||!N.code)return;var L=uids();if(L.length<2)return msg("Il faut au moins 2 joueurs.");
  if(!N.groupe)return msg("Recherche de votre sauvegarde…",true);
  var id=Math.random().toString(36).slice(2,10),r={id:id,seed:(Math.random()*1e9)|0,opt:JSON.stringify(N.opt),pl:JSON.stringify(L.map(function(u){return[u,N.m[u].n,+N.m[u].s||0]})),sv:JSON.stringify(N.groupe.d||null)};
  N.svErr=!!N.groupe.err;N.st="playing";var up={st:"playing",e:null,w:null,p:null,r:r};
  R().update(up).then(publie,function(){N.st="lobby";msg("Lancement refusé, réessaie.")});
}
function joueur(u,q){return{uid:u,n:q.n,s:+q.s||0,coul:CSSJ[+q.s||0]}}
function suitPos(u){ecoute(offsR,R("p/"+u),function(x){if(typeof x==="string"&&N.live)appel("position",u,net(x))})}
/* quelqu'un entre (ou revient) pendant la manche */
function arrive(u,q){
  var j=N.r.pl.filter(function(x){return x.uid===u})[0];if(j&&!j.parti)return;
  if(j){j.parti=false;j.s=+q.s||0;j.coul=CSSJ[j.s];N.partis=Math.max(0,N.partis-1)}else{j=joueur(u,q);N.r.pl.push(j);suitPos(u)}
  N.sansSv=true;toast(q.n+" rejoint la partie.");appel("arrive",j);
}
function manche(id){
  finManche();
  Promise.all([R("r").once("value"),C.enCours?R("m").once("value"):null]).then(function(S2){
    var v=S2[0].val(),ici=S2[1]&&S2[1].val();if(!v||v.id!==id||!N.code)return;var pl=[],o={},sv=null;
    try{pl=JSON.parse(v.pl).map(function(a){return{uid:a[0],n:a[1],s:a[2],coul:CSSJ[a[2]]}});o=JSON.parse(v.opt)||{};sv=JSON.parse(net(v.sv)||"null")}catch(e){return}
    if(ici){pl.forEach(function(j){if(!ici[j.uid])j.parti=true});Object.keys(ici).forEach(function(u){if(!pl.some(function(j){return j.uid===u}))pl.push(joueur(u,ici[u]))})}
    var moi=-1;pl.forEach(function(j,i){if(j.uid===U.uid)moi=i});
    N.r={id:id,seed:v.seed,opt:o,pl:pl,moi:moi,sv:sv,cle:cle(pl.map(function(j){return j.uid}))};N.sansSv=N.hote&&!!N.svErr;N.partis=0;
    if(moi<0){N.r=null;attente();return}
    N.pret=true;montre("charge","<h2>"+esc(C.nom)+"</h2><p>La manche se prépare…</p>");
    ecoute(offsR,R("e"),function(x){if(!x||x.u===U.uid||!N.r)return;var q;try{q=JSON.parse(net(x.d))}catch(e){return}if(!q||q.i!==N.r.id||!Array.isArray(q.l))return;q.l.forEach(function(m){if(m&&m._)interne(m,x.u);else appel("recevoir",x.u,m)})},"child_added");
    pl.forEach(function(j){if(j.uid!==U.uid)suitPos(j.uid)});
    if(!N.hote)ecoute(offsR,R("w"),function(x){if(typeof x==="string"&&N.pret)appel("mondeRecu",net(x))});
    ecoute(offsR,R("r/t0"),function(t){if(t&&N.pret&&!N.live)depart(t)});
    setTimeout(function(){
      if(!N.r||N.r.id!==id)return;Promise.resolve().then(function(){return C.preparer({id:id,seed:v.seed,opt:o,joueurs:pl,moi:moi,hote:N.hote,save:sv})}).then(function(){if(N.r&&N.r.id===id){N.charge=true;R("m/"+U.uid+"/r").set(id).catch(rien);if(N.hote){tLoad=Date.now();clearInterval(N.iv);N.iv=setInterval(tousPrets,1000)}if(N.t0)depart(N.t0)}},
        function(e){console.error("[salon] préparation",e);if(!N.r||N.r.id!==id)return;if(N.hote)retourSalon("Le niveau n’a pas chargé, réessaie.");else quitter("Le niveau n’a pas chargé.")});
    },60);
  });
}
function tousPrets(){
  if(!N.hote||!N.r||N.live||!N.charge||N.t0h)return;var attend=N.r.pl.filter(function(j){return!j.parti&&(!N.m[j.uid]||N.m[j.uid].r!==N.r.id)});
  if(attend.length&&Date.now()-tLoad<45000){var p=box&&qs(".c p");if(p&&N.ecran==="charge")p.textContent="On attend "+attend.map(function(j){return j.n}).join(", ")+"…";return}
  clearInterval(N.iv);N.t0h=true;R("r/t0").set(Math.round(now()+3600)).catch(rien);
}
function depart(t0){
  if(!N.charge){N.t0=t0;return}
  N.live=true;N.debut=t0;clearInterval(N.iv);ferme();appel("partir",t0);
  N.r.pl.forEach(function(j){if(j.parti)appel("parti",j.uid,j.n)});
  var der=null;(function tic(){if(!N.live||N.debut!==t0){cpt.classList.remove("on");return}var r=(t0-now())/1000;
    if(r<=-.9){cpt.classList.remove("on");cpt.innerHTML="";return}
    var s=r>3?"":r>0?String(Math.ceil(r)):(C.go||"GO !");if(s!==der){der=s;cpt.innerHTML=s?"<b"+(s.length>2?" style='font-size:.62em'":"")+">"+esc(s)+"</b>":"";cpt.classList.add("on");if(s)appel("bip",r>0)}
    setTimeout(tic,60)})();
}
function finManche(){offsR.forEach(function(f){f()});offsR=[];clearInterval(N.iv);N.live=N.pret=N.charge=N.t0h=false;N.t0=0;N.debut=0;file=[];N.r=null;N.res=null;posD=posE="";cpt&&cpt.classList.remove("on")}
function interne(m,u){
  if(m._==="fin"&&u===N.hostUid)finRecue(m.r);
  else if((m._==="stop"||m._==="salon")&&u===N.hostUid)retourSalon(m._==="stop"?"L’hôte a arrêté la partie.":"");
}
function retourSalon(t){if(N.live)appel("avant");var l=N.live||N.pret||N.res;finManche();if(l)appel("arreter");if(N.hote){N.st="lobby";R().update({st:"lobby",r:null,e:null,w:null,p:null}).catch(rien);publie()}groupe();attente(t)}
/* fin de manche : l'hôte envoie le résultat, tout le monde voit le même tableau */
function terminer(res){if(!N.hote||!N.live)return;dire({_:"fin",r:res});videDire();finRecue(res)}
function finRecue(res){
  if(!N.r)return;N.live=false;N.res=res;appel("fini",res);
  if(N.hote){N.st="lobby";R("st").set("lobby").catch(rien);publie()}
  setTimeout(function(){if(N.res===res&&N.code)finVue()},res.delai==null?1800:res.delai);
}
function finVue(){
  var r=N.res;if(!r)return;var L=uids();
  montre("fin","<h2>"+esc(r.titre||"Manche terminée")+"</h2>"+(r.texte?"<p>"+esc(r.texte)+"</p>":"")+(r.lignes&&r.lignes.length?"<ul class='pod' style='margin-top:12px'>"+r.lignes.map(function(l){return"<li>"+(l.c?"<i style='background:"+esc(l.c)+"'></i>":"")+"<b>"+esc(l.n)+(l.d?"<small>"+esc(l.d)+"</small>":"")+"</b><em>"+esc(l.v==null?"":l.v)+"</em></li>"}).join("")+"</ul>":"")+
    (r.sauve?"<div class='sv'>"+esc(r.sauve)+"</div>":"")+
    (N.hote?"<div class='r'>"+(r.suivant?"<button class='p' data-a='opt2'"+(L.length<2?" disabled":"")+">"+esc(r.suivant.t)+"</button>":"")+"<button class='"+(r.suivant?"":"p")+"' data-a='re'"+(L.length<2?" disabled":"")+">"+esc(r.rejouer||"Revanche")+"</button><button data-a='salon'>Retour au salon</button></div>":"<p style='margin-top:14px'><b>L’hôte choisit la suite…</b></p>")+
    "<div class='r'><button data-a='quitter'>Quitter le salon</button></div><div class='m ok'></div>");
}
function lancerMeme(){msg("C’est reparti…",true);N.cle="";groupe();var n=0,t=setInterval(function(){if(!N.code||++n>60){clearInterval(t);return}if(N.groupe){clearInterval(t);lancer()}},100)}
/* menu pendant la partie (elle continue derrière) */
function pause(){if(!N.live)return;montre("pause","<h2>La partie continue !</h2><p>En ligne, on ne peut pas mettre en pause.</p><button class='p t' data-a='cont'>Continuer à jouer</button><div class='r'>"+(appel("pauseBoutons")||[]).map(function(b){return"<button data-a='jeu' data-v='"+esc(b[0])+"'>"+esc(b[1])+"</button>"}).join("")+(N.hote?"<button data-a='stop'>Arrêter et revenir au salon</button>":"")+"<button data-a='quitter'>Quitter le salon</button></div>"+(N.hote?"<p class='g' style='margin-top:10px'>Tu es l’hôte : si tu quittes le salon, il ferme pour tout le monde.</p>":"")+"<div class='m'></div>")}
function reprendre(){ferme();appel("reprendre")}
function coupe(){offs.forEach(function(f){f()});offs=[];clearInterval(hb);finManche();N.code=null;N.hote=false;N.m={};N.groupe=null;N.cle=""}
function quitter(t,muet){
  var c=N.code,h=N.hote,s=N.slot,jeu=N.live||N.pret||N.res;if(!c)return;if(N.live)appel("avant");var ref=db.ref("jeuxRooms/"+c);videDire();coupe();
  efface(c,h,s);
  if(jeu)appel("arreter");if(muet)return;ouvrir();if(typeof t==="string"&&t)msg(t);
}
/* retire le salon (hôte) ou sa place (invité) de Firebase */
function efface(c,h,s){
  /* d'abord effacer, ensuite annuler l'effacement automatique : si la page se ferme entre les deux, rien ne reste */
  try{var ref=db.ref("jeuxRooms/"+c);
    if(h){["jeuxList/","jeuxAdmin/"].forEach(function(k){var l=db.ref(k+c);l.remove().catch(rien);l.onDisconnect().cancel().catch(rien)});ref.remove().catch(rien)}else ref.update(place(s)).catch(rien);
    ref.onDisconnect().cancel().catch(rien)}catch(e){}
}
/* le jeu est fermé (onglet, blocage par un admin, compte ouvert ailleurs) : le salon ne doit pas rester ouvert tout seul */
addEventListener("pagehide",function(){if(N.code&&db)try{quitter(null,true)}catch(e){}});
function viré(t,ferme){var jeu=N.live||N.pret||N.res,c=N.code,h=N.hote,s=N.slot;coupe();if(ferme)try{db.ref("jeuxRooms/"+c).onDisconnect().cancel().catch(rien)}catch(e){}else efface(c,h,s);if(jeu)appel("arreter");ouvrir();msg(t)}

/* ---------- échanges pendant la partie ---------- */
var posT=0,posD="",posE="",file=[],fT=0,mT={};
function pos(s){if(!N.live)return;posD=s;var t=performance.now();if(t-posT<95||posD===posE)return;posT=t;posE=posD;R("p/"+U.uid).set(posD).catch(rien)}
function du(k,ms){var t=performance.now();if(t-(mT[k]||0)<ms)return false;mT[k]=t;return true}
function monde(s){if(N.live&&N.hote)R("w").set(s).catch(rien)}
function dire(o){if(!N.r)return;file.push(o);if(!fT)fT=setTimeout(videDire,45)}
function videDire(){clearTimeout(fT);if(file.length&&N.r)file=file.filter(function(x){return JSON.stringify(x).length<7000});fT=0;if(!file.length||!N.r||!N.code){file=[];return}var l=file;file=[];
  while(l.length){var p=[],t=0;while(l.length&&t<5200){var x=l.shift();t+=JSON.stringify(x).length+1;p.push(x)}
    (function(ref){ref.set({u:U.uid,d:JSON.stringify({i:N.r.id,l:p})}).catch(rien);setTimeout(function(){ref.remove().catch(rien)},9000)})(R("e").push())}}
function sauver(d){if(!N.hote||!N.r||N.sansSv||N.partis)return false;var s=JSON.stringify({v:1,ts:Math.round(now()),n:N.r.pl.map(function(j){return j.n}),d:d});if(s.length>19000)return false;N.r.sv=d;N.groupe={ts:now(),d:d};db.ref("jeuxSaves/"+C.id+"/"+N.r.cle).set(s).catch(function(){toast("La sauvegarde du groupe n’a pas marché.")});return true}
function xp(n){try{var M=MEL();if(M&&M.addXp){var p=M.addXp(C.id,Math.max(1,Math.min(15,Math.floor(n))),true);p&&p.catch&&p.catch(rien)}}catch(e){}}
/* onglet caché : le navigateur coupe l'affichage, un petit minuteur à part garde le monde vivant pour les autres */
var bF=null,bW=null,bT=0;
function boucle(fn){bF=fn;if(bW)return;try{bW=new Worker(URL.createObjectURL(new Blob(["setInterval(function(){postMessage(0)},33)"],{type:"text/javascript"})));bW.onmessage=function(){var t=performance.now(),dt=Math.min(1,(t-bT)/1000);bT=t;if(!D.hidden)return;if(file.length)videDire();if(N.live&&bF)try{for(;dt>.001;dt-=.1)bF(Math.min(.1,dt))}catch(e){console.error(e)}}}catch(e){}}

/* ---------- outils pour l'affichage des autres joueurs ---------- */
/* Suivi : reçoit des positions espacées (≈10 par seconde) et les rend fluides.
   ajoute([t, a, b, c…]) : t = instant d'envoi (SALON.now()) ; lit() : position lissée ; present() : position estimée maintenant */
function Suivi(angles){this.l=[];this.d=0;this.a=angles||[]}
Suivi.prototype={
  ajoute:function(t,v){var L=this.l,n=now(),d=Math.max(0,Math.min(900,n-t));if(L.length&&t<=L[L.length-1].t)return;this.d=this.d?this.d+(d-this.d)*(d>this.d?.3:.06):d;L.push({t:t,v:v});if(L.length>8)L.shift()},
  _m:function(a,b,k){var o=[],i;for(i=0;i<b.v.length;i++){var x=a.v[i],y=b.v[i];if(this.a.indexOf(i)>=0){var e=(y-x)%(Math.PI*2);if(e>Math.PI)e-=Math.PI*2;if(e<-Math.PI)e+=Math.PI*2;o.push(x+e*k)}else o.push(typeof y==="number"&&typeof x==="number"?x+(y-x)*k:(k<1?x:y))}return o},
  lit:function(){var L=this.l,n=L.length;if(!n)return null;var t=now()-this.d-115;if(n===1||t<=L[0].t)return L[0].v;
    for(var i=n-1;i>0;i--)if(t>=L[i-1].t&&t<=L[i].t)return this._m(L[i-1],L[i],(t-L[i-1].t)/(L[i].t-L[i-1].t));
    var a=L[n-2],b=L[n-1],k=(t-a.t)/(b.t-a.t);return this._m(a,b,Math.min(k,1+Math.min(260,t-b.t)/(b.t-a.t)))},
  present:function(){var L=this.l,n=L.length;if(!n)return null;if(n===1)return L[0].v;var a=L[n-2],b=L[n-1],e=b.t-a.t;if(e>600)return b.v;return this._m(a,b,1+Math.min(380,now()-b.t)/e)},
  vieux:function(){var L=this.l;return L.length?now()-L[L.length-1].t:1e9}
};

/* monde de l'hôte vers les invités : on n'envoie que ce qui a changé, et tout le monde toutes les 2 s.
   code({groupe:[[id,texte],…]}, communs) chez l'hôte ; lis(texte, poser(groupe,id,texte), garder(groupe,ids)) chez l'invité */
function Replique(){this.d={};this.n=0;this.tf=0}
Replique.prototype={
  code:function(G,x){var t=performance.now(),plein=t-this.tf>1900,o={n:++this.n,x:x,g:{}},k;if(plein){this.tf=t;o.f=1}
    for(k in G){var m=this.d[k]||{},nv={},l=[],r=[],i,L=G[k];for(i=0;i<L.length;i++){var id=L[i][0],s=L[i][1];nv[id]=s;if(plein||m[id]!==s)l.push(id,s)}
      if(!plein)for(i in m)if(!(i in nv))r.push(i);this.d[k]=nv;if(plein||l.length||r.length){o.g[k]=l;if(r.length)(o.r=o.r||{})[k]=r}}
    return JSON.stringify(o)},
  lis:function(t,poser,garder,enlever){var o;try{o=JSON.parse(t)}catch(e){return null}if(o.n<=this.n)return null;this.n=o.n;
    for(var k in o.g){var l=o.g[k],ids={};for(var i=0;i<l.length;i+=2){ids[l[i]]=1;poser(k,l[i],l[i+1])}if(o.f)garder(k,ids)}
    if(o.r)for(var q in o.r)o.r[q].forEach(function(id){enlever(q,id)});return o.x}
};
/* même idée, mais champ par champ, pour des objets de jeu entiers : code({groupe:{id:objet}}, communs) / lis(texte, poser(groupe,id,champs,plein), garder(groupe,ids)).
   lents : champs qui bougent tout seuls (chronos) ; envoyés seulement au rappel complet, quand « st » change ou quand ils remontent d'un coup */
function Champs(lents,exclus){this.d={};this.n=0;this.tf=0;this.l=lents||{};this.x=exclus||{}}
Champs.prototype={
  plat:function(o){var r={},k,v;for(k in o){if(this.x[k]||k[0]==="_")continue;v=o[k];var t=typeof v;if(t==="number"){if(isFinite(v))r[k]=Math.round(v*100)/100}else if(t==="string"||t==="boolean")r[k]=v;else if(v===null)r[k]=null;
    else if(t==="object"&&typeof v.x==="number"&&typeof v.z==="number"&&!Array.isArray(v)&&!v.id&&!v.isObject3D){var q={x:Math.round(v.x*100)/100,z:Math.round(v.z*100)/100};if(typeof v.y==="number")q.y=Math.round(v.y*100)/100;r[k]=q}}return r},
  code:function(G,X){var t=performance.now(),plein=t-this.tf>2300,o={n:++this.n,x:X,g:{}},g,id,k;if(plein){this.tf=t;o.f=1}
    for(g in G){var m=this.d[g]||(this.d[g]={}),out={},vide=true;for(id in G[g]){var p=this.plat(G[g][id]),a=m[id],c={},n=0;if(!a||plein){c=p;n=1;if(a)for(k in a)if(!(k in p))c[k]=null;m[id]=p}
      else{var ch=a.st!==p.st;for(k in p){var v=p[k],w=a[k];if(v&&typeof v==="object"?(w&&w.x===v.x&&w.z===v.z&&w.y===v.y):v===w)continue;if(this.l[k]&&!ch&&!(typeof v!=="number"||typeof w!=="number"||v>w+.35&&k!=="t"))continue;c[k]=v;a[k]=v;n++}for(k in a)if(!(k in p)){c[k]=null;delete a[k];n++}}
      if(n){out[id]=c;vide=false}}
      if(plein||!vide)o.g[g]=out;for(id in m)if(!(id in G[g])){delete m[id];((o.r=o.r||{})[g]=o.r[g]||[]).push(id)}}
    return JSON.stringify(o)},
  lis:function(t,poser,garder,enlever){var o;try{o=JSON.parse(t)}catch(e){return null}if(o.n<=this.n)return null;this.n=o.n;for(var g in o.g){for(var id in o.g[g])poser(g,id,o.g[g][id],!!o.f);if(o.f)garder(g,o.g[g])}if(o.r)for(g in o.r)o.r[g].forEach(function(i){enlever(g,i)});return o.x}
};
var etB=null,etL={};
/* pseudo au-dessus d'un joueur ; cam = caméra three.js, x y z = point du monde */
function etiquette(id,txt,coul,cam,x,y,z,fleche){
  if(!etB){etB=D.createElement("div");etB.style.cssText="position:fixed;inset:0;pointer-events:none;overflow:hidden";var cv=D.querySelector("canvas");cv&&cv.parentNode===D.body?cv.after(etB):D.body.appendChild(etB)}
  var o=etL[id];if(!o){var e=D.createElement("div");e.style.cssText="position:absolute;left:0;top:0;white-space:nowrap;color:#fff;border-radius:99px;padding:2px 11px 3px;font:800 15px/1.3 "+(C.police||"system-ui")+",system-ui,sans-serif;border:2px solid #0008;text-shadow:0 1px 2px #000a;will-change:transform";etB.appendChild(e);o=etL[id]={e:e}}
  if(o.t!==txt+coul){o.t=txt+coul;o.e.textContent=txt;o.e.style.background=coul}
  o.vu=performance.now();
  var v=cam.matrixWorldInverse.elements,p=cam.projectionMatrix.elements,a=v[0]*x+v[4]*y+v[8]*z+v[12],b=v[1]*x+v[5]*y+v[9]*z+v[13],c=v[2]*x+v[6]*y+v[10]*z+v[14],w=p[3]*a+p[7]*b+p[11]*c+p[15];
  var X=(p[0]*a+p[4]*b+p[8]*c+p[12])/(w||1e-6),Y=(p[1]*a+p[5]*b+p[9]*c+p[13])/(w||1e-6),W=innerWidth,H=innerHeight,hors=w<=0||Math.abs(X)>1||Math.abs(Y)>1;
  if(hors&&!fleche){o.e.style.display="none";return}
  if(hors){if(w<=0){X=-X;Y=-Y;var m=Math.max(Math.abs(X),Math.abs(Y),.01);X/=m;Y/=m}X=Math.max(-.9,Math.min(.9,X));Y=Math.max(-.78,Math.min(.78,Y))}
  var d=-c,s=hors?.85:Math.max(.62,Math.min(1,fleche&&fleche.pres?fleche.pres/d:14/d));
  o.e.style.display="";o.e.style.opacity=hors?.75:1;o.e.style.transform="translate("+((X*.5+.5)*W|0)+"px,"+((-Y*.5+.5)*H|0)+"px) translate(-50%,-100%) scale("+s.toFixed(2)+")";
}
setInterval(function(){var t=performance.now();for(var k in etL)if(t-etL[k].vu>400){etL[k].e.remove();delete etL[k]}},500);
/* petit classement en direct, à droite */
var clE=null,clT="";
function classement(L){
  if(!L||!L.length){if(clE)clE.style.display="none";clT="";return}
  if(!clE){clE=D.createElement("div");clE.style.cssText="position:fixed;right:14px;top:30%;z-index:41;pointer-events:none;display:grid;gap:5px;justify-items:end;font:800 16px/1.2 "+(C.police||"system-ui")+",system-ui,sans-serif;color:#fff;text-shadow:0 1px 2px #000b";D.body.appendChild(clE)}
  var h=L.map(function(l,i){return"<div style='background:"+(l.moi?"#000b":"#0007")+";border-left:7px solid "+esc(l.c)+";border-radius:9px;padding:4px 11px'>"+(i+1)+". "+esc(l.n)+(l.v!=null?" <span style='opacity:.8'>"+esc(l.v)+"</span>":"")+"</div>"}).join("");
  if(h!==clT){clT=h;clE.innerHTML=h}clE.style.display="grid";
}
function victoires(sv,L){sv=sv||{};return L.map(function(u){return esc(nom(u))+" : <b>"+((sv.v||{})[u]|0)+"</b> victoire"+(((sv.v||{})[u]|0)>1?"s":"")}).join(" · ")}

function init(cf){
  C=cf;C.max=C.max||2;N.opt=defauts();style();
  /* le site ouvre le jeu directement sur un salon : ?salon=create&pub=1 ou ?salon=join&code=ABCDE */
  var q=null;try{q=new URLSearchParams(par().location.search)}catch(e){}
  var s=q&&q.get("salon");if(!s)return;
  var c=q.get("code"),p=q.get("pub")==="1";try{par().history.replaceState(null,"",par().location.pathname)}catch(e){}
  var n=0,t=setInterval(function(){if(++n>200){clearInterval(t);return}if(C.pretMenu&&!C.pretMenu())return;clearInterval(t);ouvrir();if(!ctx())return;if(s==="create")creer(p,0,/^[A-HJ-NP-Z2-9]{5}$/.test(c||"")?c:null);else if(s==="join"&&c)rejoindre(c)},150);
}
window.SALON={init:init,ouvrir:ouvrir,pause:pause,pos:pos,monde:monde,dire:dire,du:du,terminer:terminer,sauver:sauver,xp:xp,toast:toast,now:now,boucle:boucle,quitter:quitter,
  get live(){return N.live},get hote(){return N.hote},get enSalon(){return!!N.code},get ouvert(){return ouvert},get moi(){return U&&U.uid},get manche(){return N.r},get debut(){return N.debut},get _(){return N},couleurs:CSSJ,Suivi:Suivi,Replique:Replique,Champs:Champs,etiquette:etiquette,classement:classement,victoires:victoires,esc:esc,nom:nom};
})();
