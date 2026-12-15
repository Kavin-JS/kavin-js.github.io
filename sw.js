/* Kavin JS Editorial Portfolio Service Worker (v201)
   Network-First for HTML + Stale-While-Revalidate for versioned assets. */
const CACHE = "kjs-new-v201";
const CORE = [
  "/",
  "/index.html",
  "/assets/css/editorial.css?v=201",
  "/assets/js/editorial.js?v=201",
  "/assets/fonts/inter-latin-wght-normal.woff2",
  "/assets/fonts/jetbrains-mono-latin-400-normal.woff2",
  "/assets/favicon.svg",
  "/site.webmanifest"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isNav = req.mode === "navigate" || url.pathname === "/" || url.pathname.endsWith(".html");
  if (isNav) {
    e.respondWith(
      fetch(req).then(res => {
        if (res && res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match(req).then(hit => hit || caches.match("/index.html")))
    );
    return;
  }

  e.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(req).then(hit => {
        const net = fetch(req).then(res => {
          if (res && res.ok && res.type === "basic") cache.put(req, res.clone());
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    )
  );
});
