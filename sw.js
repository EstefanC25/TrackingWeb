// Service worker de TRACKING WEB.
// Estrategia: siempre intenta la red primero (así ves los cambios al instante)
// y solo usa la copia guardada cuando no hay internet.
// Los datos (Apps Script), WhatsApp y otros sitios NUNCA se guardan: van directo a la red.
const CACHE = "tracking-web-v1";
const BASE = ["./", "index.html", "reportes.html", "formulario.html", "prestamos.html",
  "estilos.css", "manifest.json", "img/imagen001.png", "img/icon-192.png", "img/icon-512.png", "img/favicon-48.png"];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(BASE.map(u => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || (req.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
