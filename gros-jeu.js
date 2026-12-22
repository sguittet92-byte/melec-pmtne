/* MELEC-MTNE : page à part des « Gros jeux » (CYBER PC SHOP, CYBER MARKET, RAIL.RUSH).
   Le site ouvre cette page dans un nouvel onglet (comme Unsung Vale et Ironline).
   - respecte le blocage du panel admin (locks/<jeu>), même via l'adresse directe ;
   - charge le jeu (dossier/jeu.html) dans un cadre plein écran, avec la couleur, les sons
     et l'optimisation petits PC choisis sur le site ;
   - garde le lien avec l'onglet du site : XP, records, défi du jour, tournoi et sauvegarde
     dans le nuage passent par lui (window.MELEC_EXT), exactement comme dans le salon.
   Le jeu, lui, parle à window.MELEC / window.SFX de cette page (son « parent »). */
(function(){
var CFG=(document.currentScript&&document.currentScript.dataset)||{},ID=CFG.id||"",NOM=CFG.nom||ID,REC=CFG.rec||"";
var SITE=new URL("../",location.href).href;
var FIREBASE_CONFIG={
  apiKey:"AIzaSyAzUXKI73iUmfS4hCL8iHF1E1V3MfD08xQ",
  authDomain:"melec-pmtne.firebaseapp.com",
  databaseURL:"https://melec-pmtne-default-rtdb.firebaseio.com",
  projectId:"melec-pmtne",
  appId:"1:266554532287:web:dc022c8035029ed286410a"
};
var root=document.documentElement,box=document.createElement("div"),frame=null;
var U=null,started=false,ended=false,closed=false,admin=false,P={profile:null,xpGain:{},xpLevel:100};

/* ---------- écran d'attente / message ---------- */
box.id="gjBox";
box.style.cssText="position:fixed;inset:0;z-index:2147483646;background:#06060c;color:#fff;display:flex;flex-direction:column;gap:16px;align-items:center;justify-content:center;text-align:center;padding:24px;font:700 20px system-ui,sans-serif";
function show(t,link,retry){
  box.textContent="";
  var p=document.createElement("div");p.textContent=t;p.style.maxWidth="640px";p.style.lineHeight="1.4";box.appendChild(p);
  if(retry){var b=document.createElement("button");b.type="button";b.textContent="🔄 Réessayer";b.style.cssText="font:inherit;font-size:16px;padding:10px 18px;border-radius:12px;border:1px solid #ccff00;background:transparent;color:#ccff00;cursor:pointer";b.onclick=function(){location.reload()};box.appendChild(b)}
  if(link){var a=document.createElement("a");a.href=SITE;a.textContent="Retour à MELEC-MTNE";a.style.color="#ccff00";
    /* onglet ouvert par le site : on y retourne et on ferme celui-ci */
    a.onclick=function(e){var o=op();if(!o)return;e.preventDefault();try{o.focus()}catch(x){}try{window.close()}catch(x){}};
    box.appendChild(a)}
  if(!box.isConnected)(document.body||root).appendChild(box);
}
function hide(){box.remove()}
/* tant que l'écran d'attente est affiché, le clavier / la souris ne vont pas au jeu */
["keydown","keyup","pointerdown"].forEach(function(n){addEventListener(n,function(e){if(box.isConnected&&!(e.target&&box.contains(e.target)))e.stopImmediatePropagation()},true)});

/* ---------- petit message (XP gagnée…) ---------- */
var tEl=null,tTm=null;
function toast(t){
  if(!t)return;
  if(!tEl){tEl=document.createElement("div");tEl.style.cssText="position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:2147483645;pointer-events:none;background:rgba(8,8,16,.88);color:#fff;border:1px solid rgba(204,255,0,.55);border-radius:999px;padding:8px 16px;font:800 15px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.45);opacity:0;transition:opacity .3s;white-space:nowrap"}
  if(!tEl.isConnected)(document.body||root).appendChild(tEl);
  tEl.textContent=String(t);tEl.style.opacity="1";clearTimeout(tTm);tTm=setTimeout(function(){tEl.style.opacity="0"},2600);
}
window.__melecFlash=toast;

/* ---------- onglet du site (celui qui a ouvert le jeu) ---------- */
function op(){try{var o=window.opener;if(o&&!o.closed&&o.MELEC_EXT&&o.MELEC)return o}catch(e){}return null}
function ext(){var o=op();return o?o.MELEC_EXT:null}
function M(){var o=op();return o?o.MELEC:null}
function snap(){var m=M();if(!m)return;try{var p=m.profile();P.profile=p?JSON.parse(JSON.stringify(p)):null}catch(e){}try{P.xpGain=JSON.parse(JSON.stringify(m.xpGain||{}))}catch(e){}try{if(m.xpLevel)P.xpLevel=m.xpLevel}catch(e){}}
function liteSync(){var o=op();if(!o)return;try{root.classList.toggle("lite",o.document.documentElement.classList.contains("lite"))}catch(e){}}

/* ---------- ce que le jeu utilise (parent.MELEC / parent.SFX) ---------- */
function call(k,args,def){var m=M();try{if(m&&typeof m[k]==="function")return m[k].apply(m,args)}catch(e){}return typeof def==="function"?def():def}
function ownSync(){
  /* site fermé : on envoie quand même le record au classement (même règle que le site) */
  try{
    if(!U||!REC)return Promise.resolve();
    var own=localStorage.getItem("melec_rec_owner");if(own&&own!==U.uid)return Promise.resolve();
    var v=+localStorage.getItem(REC)||0;if(!(v>0))return Promise.resolve();
    return firebase.database().ref("users/"+U.uid+"/best/"+ID).transaction(function(c){return v>(c||0)?v:undefined}).catch(function(){});
  }catch(e){return Promise.resolve()}
}
window.MELEC={
  user:function(){return U},
  db:function(){try{return U?firebase.database():null}catch(e){return null}},
  addResult:function(){return call("addResult",arguments,function(){return Promise.resolve()})},
  addXp:function(){return call("addXp",arguments,function(){return Promise.resolve()})},
  profile:function(){var m=M();try{if(m)return m.profile()}catch(e){}return P.profile},
  round:function(){call("round",arguments,null)},
  avatar:function(){return call("avatar",arguments,"")},
  xpMult:function(){return call("xpMult",arguments,1)},
  flash:function(t){toast(t)},
  sync:function(){var m=M();try{if(m)return m.sync.apply(m,arguments)}catch(e){}return ownSync()}
};
Object.defineProperty(window.MELEC,"xpGain",{enumerable:true,get:function(){var m=M();try{if(m)return m.xpGain}catch(e){}return P.xpGain}});
Object.defineProperty(window.MELEC,"xpLevel",{enumerable:true,get:function(){var m=M();try{if(m)return m.xpLevel}catch(e){}return P.xpLevel}});
window.SFX={
  on:function(){var o=op();try{if(o&&o.SFX)return o.SFX.on()}catch(e){}try{return localStorage.getItem("melec_sfx")!=="0"}catch(e){return true}},
  set:function(v){var o=op();try{if(o&&o.SFX){o.SFX.set(v);return}}catch(e){}try{localStorage.setItem("melec_sfx",v?"1":"0")}catch(e){}},
  play:function(){}
};

/* ---------- fin de partie : score en cours, sauvegarde, puis le site enregistre tout ---------- */
function gw(){try{return frame&&frame.contentWindow||null}catch(e){return null}}
window.__melecGameWin=gw;
function live(){
  try{var w=gw();if(w&&typeof w.__quit==="function"){var r=w.__quit();if(r&&typeof r==="object")return r;return {score:+r||0,played:(+r||0)>0}}}catch(e){}
  return null;
}
function endGame(){
  if(!started||closed)return;closed=true;
  var l=live();
  try{var w=gw();if(w&&typeof w.__flushSave==="function")w.__flushSave()}catch(e){}
  var x=ext();
  if(x){try{x.stop(window,l)}catch(e){}}else ownSync();
}
function kill(t){
  endGame();ended=true;
  if(frame){try{frame.srcdoc=""}catch(e){}frame.remove();frame=null}
  show(t,true);
}
/* le site coupe le jeu (compte ouvert ailleurs…) : il a déjà tout enregistré */
window.__melecKill=function(t){closed=true;ended=true;if(frame){try{frame.srcdoc=""}catch(e){}frame.remove();frame=null}show(t||"La partie a été arrêtée par le site.",true)};
addEventListener("pagehide",endGame);
/* retour arrière du navigateur (cache) : la page revient, on reprend le lien avec le site */
addEventListener("pageshow",function(e){if(e.persisted&&started&&!ended&&frame)closed=false});

/* ---------- lancement ---------- */
function injectBase(h){
  /* le jeu est écrit pour tourner à la racine du site (three.min.js, railrush/*.glb…) */
  var tag='<base href="'+SITE.replace(/"/g,"&quot;")+'">',i=h.search(/<head(\s[^>]*)?>/i);
  if(i<0)return tag+h;var e=h.indexOf(">",i)+1;return h.slice(0,e)+tag+h.slice(e);
}
var actT=0;
function hookFrame(){
  var w=gw();if(!w)return;
  ["pointerdown","keydown","touchstart","wheel","pointermove"].forEach(function(n){try{w.addEventListener(n,function(){var t=Date.now();if(t-actT<1000)return;actT=t;var x=ext();if(x)try{x.act()}catch(e){}},{passive:true,capture:true})}catch(e){}});
  try{w.focus()}catch(e){}
}
function build(src){
  if(ended)return;
  var o=op(),html=src;
  try{if(o&&typeof o.recolor==="function")html=o.recolor(src,o.gColor)}catch(e){html=src}
  html=injectBase(html);liteSync();
  frame=document.createElement("iframe");
  frame.id="jeu";frame.title=NOM;frame.setAttribute("allow","fullscreen; autoplay; gamepad");
  frame.style.cssText="position:fixed;inset:0;width:100%;height:100%;border:0;display:block;background:#06060c";
  frame.onload=function(){hookFrame();hide()};
  document.body.appendChild(frame);
  frame.srcdoc=html;
}
function launch(){
  if(started||ended)return;
  var x=ext(),m=M();
  if(!x||!m){show("Lance "+NOM+" depuis le site MELEC-MTNE (bouton « Jouer ») : c’est lui qui enregistre ton XP, tes records et ta sauvegarde.",true);return}
  var mu=null;try{mu=m.user()}catch(e){}
  if(!mu){show("Connecte-toi sur le site, puis relance le jeu.",true);return}
  if(mu.uid!==U.uid){show("Le compte connecté sur le site a changé. Recharge le site, puis relance le jeu.",true);return}
  var r=null;try{r=x.start(ID,window,{})}catch(e){}
  if(!r||!r.ok){show((r&&r.msg)||"Le site MELEC-MTNE ne répond pas. Relance le jeu depuis le site.",true);return}
  started=true;snap();
  show("Chargement de "+NOM+"…");
  fetch("jeu.html",{cache:"no-cache"}).then(function(res){if(!res.ok)throw new Error("HTTP "+res.status);return res.text()}).then(function(t){
    if(!/<html/i.test(t))throw new Error("fichier invalide");build(t);
  }).catch(function(){
    closed=true;var y=ext();if(y)try{y.stop(window,null)}catch(e){}
    ended=true;show("Impossible de charger "+NOM+". Vérifie ta connexion puis réessaie.",true,true);
  });
}
/* toutes les 3 s : si le site a été rechargé pendant la partie, on se re-présente à lui */
setInterval(function(){
  if(!started||ended||closed)return;
  var x=ext();if(!x)return;
  try{if(!x.has(window))x.start(ID,window,{resume:true})}catch(e){}
  snap();liteSync();
},3000);

/* ---------- connexion + blocage admin (comme verrou.js) ---------- */
document.title=NOM+" · MELEC-MTNE";
show("Vérification…");
function load(f){return new Promise(function(ok,ko){var s=document.createElement("script");s.src="https://www.gstatic.com/firebasejs/10.12.2/"+f;s.onload=ok;s.onerror=ko;root.appendChild(s)})}
load("firebase-app-compat.js").then(function(){return Promise.all([load("firebase-auth-compat.js"),load("firebase-database-compat.js")])}).then(function(){
  if(!firebase.apps.length)firebase.initializeApp(FIREBASE_CONFIG);
  var db=firebase.database(),ref=null,off=0,lock=null,timer=null,ready=false;
  db.ref(".info/serverTimeOffset").on("value",function(s){off=s.val()||0;check()});
  function check(){
    if(!ready||ended)return;clearTimeout(timer);
    var now=Date.now()+off,on=!!(lock&&(!lock.until||lock.until>now));
    if(on&&U&&lock.allow&&lock.allow[U.uid]===true)on=false; /* jeu débloqué pour ce joueur précis */
    if(on&&!admin){
      if(started)kill("🔒 "+NOM+" vient d’être bloqué par un admin.");else show("🔒 "+NOM+" est bloqué par un admin.",true);
      if(lock.until&&!ended)timer=setTimeout(check,Math.min(lock.until-now+500,3600000));
    }
    else if(!started)launch();
  }
  firebase.auth().onAuthStateChanged(function(u){
    if(ref){ref.off();ref=null}ready=false;
    if(!u){if(started)kill("Tu as été déconnecté. Reconnecte-toi sur le site, puis relance le jeu.");else show("Connecte-toi sur le site, puis relance le jeu.",true);return}
    if(U&&U.uid!==u.uid){kill("Le compte a changé. Relance le jeu depuis le site.");return}
    if(!U)U={uid:u.uid,pseudo:(u.email||"").split("@")[0]};
    db.ref("admin/"+u.uid).once("value").then(function(s){return s.val()===true},function(){return false}).then(function(a){
      admin=a;ref=db.ref("locks/"+ID);
      ref.on("value",function(s){lock=s.val();ready=true;check()},function(){ready=false;if(started)kill("Accès au jeu refusé.");else show("Accès au jeu refusé.",true)});
    });
  });
}).catch(function(){show("Connexion à internet nécessaire pour lancer le jeu.",true,true)});
})();
