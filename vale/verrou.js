/* Unsung Vale : respecte le blocage du panel admin (locks/unsungvale), même via l'adresse directe. */
(function(){
var FIREBASE_CONFIG = {
  apiKey: "AIzaSyAzUXKI73iUmfS4hCL8iHF1E1V3MfD08xQ",
  authDomain: "melec-pmtne.firebaseapp.com",
  databaseURL: "https://melec-pmtne-default-rtdb.firebaseio.com",
  projectId: "melec-pmtne",
  appId: "1:266554532287:web:dc022c8035029ed286410a"
};
var root=document.documentElement,box=document.createElement("div"),done=false;
box.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#06060c;color:#fff;display:flex;flex-direction:column;gap:16px;align-items:center;justify-content:center;text-align:center;padding:24px;font:700 20px system-ui,sans-serif";
function show(t){box.textContent="";var p=document.createElement("div");p.textContent=t;var a=document.createElement("a");a.href="/melec-pmtne/";a.textContent="Retour à MELEC-MTNE";a.style.color="#ccff00";box.append(p,a);if(!box.isConnected)root.appendChild(box)}
/* le jeu tourne déjà : retour au site, ce qui le coupe vraiment (son compris) */
function block(t){if(done){location.replace("/melec-pmtne/");return}show(t)}
function open_(){done=true;box.remove()}
["keydown","keyup","pointerdown"].forEach(function(n){addEventListener(n,function(e){if(!done&&!(e.target&&box.contains(e.target)))e.stopImmediatePropagation()},true)});
show("Vérification…");
function load(f){return new Promise(function(ok,ko){var s=document.createElement("script");s.src="https://www.gstatic.com/firebasejs/10.12.2/"+f;s.onload=ok;s.onerror=ko;root.appendChild(s)})}
load("firebase-app-compat.js").then(function(){return Promise.all([load("firebase-auth-compat.js"),load("firebase-database-compat.js")])}).then(function(){
  firebase.initializeApp(FIREBASE_CONFIG);
  var db=firebase.database(),ref=null,off=0,lock=null,admin=false,timer=null;
  db.ref(".info/serverTimeOffset").on("value",function(s){off=s.val()||0;check()});
  var ready=false;
  function check(){
    if(!ready)return;clearTimeout(timer);
    var now=Date.now()+off,on=lock&&(!lock.until||lock.until>now);
    var uid=firebase.auth().currentUser&&firebase.auth().currentUser.uid;if(on&&uid&&lock.allow&&lock.allow[uid]===true)on=false; /* jeu débloqué pour ce joueur précis */
    if(on&&!admin){block("🔒 Unsung Vale est bloqué par un admin.");if(lock.until)timer=setTimeout(check,Math.min(lock.until-now+500,3600000))}
    else open_();
  }
  firebase.auth().onAuthStateChanged(function(u){
    if(ref){ref.off();ref=null}ready=false;
    if(!u){block("Connecte-toi sur le site, puis relance le jeu.");return}
    db.ref("admin/"+u.uid).once("value").then(function(s){return s.val()===true},function(){return false}).then(function(a){
      admin=a;window.__uvAdmin=a===true;ref=db.ref("locks/unsungvale");
      ref.on("value",function(s){lock=s.val();ready=true;check()},function(){ready=false;block("Accès au jeu refusé.")});
    });
  });
}).catch(function(){show("Connexion à internet nécessaire pour lancer le jeu.")});
})();
