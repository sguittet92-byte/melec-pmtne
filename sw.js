/* MELEC-PMTNE — service worker : rend le site installable et l'ouvre même sans connexion.
   Le site est toujours chargé en ligne en priorité (les mises à jour arrivent tout de suite) ;
   la copie en cache ne sert que si Internet est coupé. Firebase n'est jamais mis en cache. */
const CACHE = "melec-v1";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;            /* Firebase, polices… : jamais touchés */
  e.respondWith(
    fetch(r).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || (r.mode === "navigate"
      ? caches.match("./index.html").then(x => x || caches.match("./"))
      : Response.error())))
  );
});
