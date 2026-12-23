/* MELEC-MTNE : lien record / sauvegarde des jeux cartoon (à charger AVANT gros-jeu.js).
   data-save : début du nom des sauvegardes du jeu dans le navigateur ; data-rec : là où le site lit le record.
   - plusieurs comptes sur le même appareil : chaque compte garde sa propre partie (sinon le record passerait de l'un à l'autre) ;
   - le jeu ne donne pas de score au site : la page définit window.CARTOON_SCORE(outils), qui le calcule à partir de la sauvegarde. */
(function(){
  var D=document.currentScript.dataset,SAVE=D.save,REC=D.rec||"",OWN="own_"+SAVE,uid=null;
  function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function set(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
  function keys(p){try{return Object.keys(localStorage).filter(function(k){return k.indexOf(p)===0})}catch(e){return []}}
  function owner(){
    var u=null;try{u=window.MELEC&&MELEC.user()}catch(e){}
    if(!u)return;clearInterval(tm);uid=u.uid;
    var o=get(OWN);
    if(o&&o!==uid){
      var mine="acc_"+uid+"_",old="acc_"+o+"_";
      keys(SAVE).forEach(function(k){set(old+k,get(k));set(k,null)});
      keys(mine+SAVE).forEach(function(k){set(k.slice(mine.length),get(k));set(k,null)});
    }
    set(OWN,uid);
  }
  var tm=setInterval(owner,20);
  if(!REC)return;
  function n(v){return v===true?1:Math.max(0,+v||0)}
  function vals(o){return o&&typeof o==="object"?Object.keys(o).map(function(k){return o[k]}):[]}
  var T={n:n,vals:vals,
    somme:function(o){return vals(o).reduce(function(a,v){return a+n(v)},0)},
    max:function(o){return vals(o).reduce(function(a,v){return Math.max(a,n(v))},0)},
    lire:function(k){try{return JSON.parse(get(SAVE+k)||"null")}catch(e){return null}}};
  function record(){
    if(!uid||get(OWN)!==uid)return;
    var s=0;try{s=+window.CARTOON_SCORE(T)||0}catch(e){}
    s=Math.min(1000000,Math.floor(s)); /* plafond des règles Firebase */
    if(s>(+get(REC)||0))set(REC,String(s));
  }
  setInterval(record,3000);
  addEventListener("pagehide",record);
})();
