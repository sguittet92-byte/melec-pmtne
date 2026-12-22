/* MELEC-MTNE — service worker : rend le site installable et l'ouvre même sans connexion.
   Le site est toujours chargé en ligne en priorité (les mises à jour arrivent tout de suite) ;
   la copie en cache ne sert que si Internet est coupé. Firebase n'est jamais mis en cache.
   v2 : une seule copie de la page est gardée (avant, chaque « ?v=… » du rechargement admin
   ajoutait une copie complète du site, ~3 Mo à chaque fois). L'ancien cache melec-v1 est supprimé.
   v3 : les pages à part des jeux (vale/, fps/, pcshop/, market/, railrush/…) ne sont plus rangées à la place
   de la page du site : seule la page d'accueil est mise en cache.
   v4 : images des jeux et police (assets/) gardées sur l'appareil : elles ne sont téléchargées qu'une fois.
   Pour remplacer une image déjà en ligne, augmente IMGV dans index.html (« ?v=2 »). */
const CACHE = "melec-v4";
const PAGE = "./index.html";
const CORE = [PAGE, "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("melec-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;            /* Firebase, polices… : jamais touchés */
  if (u.pathname.startsWith(new URL("course/", self.registration.scope).pathname)) return;  /* MELEC Racing a son propre cache */
  if (/\/assets\/(jeux|polices)\//.test(u.pathname)) {   /* images et police : copie locale d'abord */
    e.respondWith(caches.open(CACHE).then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res && res.status === 200) c.put(r, res.clone()); return res; }))));
    return;
  }
  const nav = r.mode === "navigate";
  /* pages à part (jeux dans leur dossier) : toujours en ligne, jamais confondues avec la page du site */
  if (nav) { const sp = new URL("./", self.registration.scope).pathname; if (u.pathname !== sp && u.pathname !== sp + "index.html") return; }
  /* la page, quelle que soit l'adresse (?v=…, ?d=…), est rangée sous une seule clé ;
     les autres fichiers (icônes, manifeste) sous leur adresse sans « ?… » */
  const key = nav ? PAGE : u.origin + u.pathname;
  if (nav) caches.keys().then(k => k.filter(n => n.startsWith("melec-") && n !== CACHE).forEach(n => caches.delete(n)));  /* vieux caches (melec-v1…) */
  e.respondWith(
    fetch(r).then(res => {
      if (res && res.ok && (nav || CORE.some(c => u.pathname.endsWith(c.slice(1))))) {
        const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy));
      }
      return res;
    }).catch(() => caches.match(key).then(m => m || (nav ? caches.match(PAGE) : Response.error())))
  );
});
