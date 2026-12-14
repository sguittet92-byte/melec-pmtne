/* MELEC-MTNE : réglages rapides de fluidité pour MELEC Racing (avant le chargement du jeu).
   Le jeu lit ses réglages au démarrage (clé « bugesera.settings.v1ʼ) : on les modifie puis on recharge. */
(function(){
var K="bugesera.settings.v1";
function get(){try{return JSON.parse(localStorage.getItem(K)||"null")||{}}catch(e){return{}}}
function put(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
function g(){var o=get();return o.graphics||{}}
function apply(mode){
  var o=get();o.graphics=o.graphics||{};o.hud=o.hud||{};var G=o.graphics;
  if(mode==="cb"){G.quality="low";G.renderScale=.6;G.fpsCap=30;G.carMirrors=false;G.driverBody=false;G.sharpen=false;G.sharpLow=false;G.autoQuality=true;o.hud.virtualMirror="off"}
  else if(mode==="fxoff"){G.quality="low";G.sharpen=false;G.carMirrors=false}
  else if(mode==="fxon"){G.quality="medium";G.carMirrors=null}
  put(o);try{localStorage.setItem("melec_mr_mode",mode)}catch(e){}location.reload();
}
var mode="";try{mode=localStorage.getItem("melec_mr_mode")||""}catch(e){}
/* 1re visite sur une petite machine (Chromebook, téléphone…) : mode Chromebook d'office */
if(!mode&&!localStorage.getItem(K)){try{var c=document.createElement("canvas").getContext("webgl"),d=c&&c.getExtension("WEBGL_debug_renderer_info"),r=d?String(c.getParameter(d.UNMASKED_RENDERER_WEBGL)):"";
  if(/Mali|Adreno|PowerVR|HD Graphics|UHD Graphics 6|SwiftShader|llvmpipe/i.test(r)){localStorage.setItem("melec_mr_mode","cb");var o=get();o.graphics={quality:"low",renderScale:.6,fpsCap:30,carMirrors:false,driverBody:false,sharpen:false,autoQuality:true};o.hud={virtualMirror:"off"};put(o);mode="cb"}}catch(e){}}
function panel(){
  var q=g().quality||"low",fxOn=q!=="low";
  var b=document.createElement("div");b.id="mrPerf";
  b.innerHTML='<style>#mrPerf{position:fixed;right:12px;top:12px;z-index:2147483000;background:rgba(10,12,16,.88);color:#fff;font:600 13px system-ui,sans-serif;border:1px solid rgba(204,255,0,.5);border-radius:14px;padding:10px 12px;box-shadow:0 8px 24px rgba(0,0,0,.5);max-width:250px;transition:opacity .4s}#mrPerf b{color:#ccff00;display:block;margin-bottom:6px}#mrPerf button{display:block;width:100%;margin:5px 0 0;padding:7px 9px;border-radius:9px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;font:inherit;cursor:pointer;text-align:left}#mrPerf button.on{border-color:#ccff00;background:rgba(204,255,0,.16)}#mrPerf small{display:block;opacity:.6;font-weight:500;margin-top:6px}#mrPerf .x{position:absolute;right:6px;top:4px;width:auto;border:0;background:none;padding:2px 6px;margin:0}</style>'+
   '<button class="x" data-m="close" aria-label="Fermer">✕</button><b>⚡ Fluidité</b>'+
   '<button data-m="cb" class="'+(mode==="cb"?'on':'')+'">💻 Mode Chromebook (le plus fluide)</button>'+
   '<button data-m="'+(fxOn?'fxoff':'fxon')+'" class="'+(fxOn?'on':'')+'">✨ Effets graphiques (shaders) : '+(fxOn?'activés':'désactivés')+'</button>'+
   '<small>Le jeu redémarre pour appliquer. Tout le reste se règle dans Réglages → Graphismes.</small>';
  document.body.appendChild(b);
  b.addEventListener("click",function(e){var t=e.target.closest("button");if(!t)return;if(t.dataset.m==="close"){b.remove();return}apply(t.dataset.m)});
  var hide=setTimeout(function(){b.style.opacity="0";setTimeout(function(){b.remove()},500)},15000);
  b.addEventListener("pointerenter",function(){clearTimeout(hide);b.style.opacity="1"});
}
if(document.body)panel();else addEventListener("DOMContentLoaded",panel);
})();
