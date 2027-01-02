// Tjenestearbeider: gjør at spillet kan installeres som app og spilles uten internett.
// Den henter alltid nyeste versjon fra nettet, og bruker en lagret kopi hvis nettet mangler.
const LAGER = "stengboksen-v3";
const FILER = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "logikk.js", "temaer.js", "spill.js", "sprak.js", "historier.js", "historier-sv.js", "tall.woff2", "tekst.woff2",
  "bilder/bergen.webp", "bilder/boksen.webp", "bilder/buffett.webp", "bilder/bursdag.webp", "bilder/hising.webp", "bilder/jagger.webp", "bilder/klover.webp", "bilder/lydia.webp", "bilder/montecarlo.webp", "bilder/mozart.webp", "bilder/mynt.webp", "bilder/portland.webp", "bilder/rand.webp", "bilder/skjeive.webp", "bilder/taarn.webp", "bilder/tycho.webp", "bilder/voltaire.webp", "bilder/weldon.webp", "bilder/wibold.webp", "bilder/wright.webp"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(LAGER).then(c => c.addAll(FILER)));
  self.skipWaiting();
});
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(alle => Promise.all(alle.filter(n => n.startsWith("stengboksen-") && n !== LAGER).map(n => caches.delete(n)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then(svar => {
        const kopi = svar.clone();
        caches.open(LAGER).then(c => c.put(e.request, kopi));
        return svar;
      })
      .catch(() => caches.match(e.request))
  );
});
