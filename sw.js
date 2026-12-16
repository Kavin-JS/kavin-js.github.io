/* Kavin JS · KJS_Fusion Service Worker (v410)
   Network-First for HTML/CSS/JS so updates appear immediately + offline cache fallback. */
const CACHE = "kjs-fusion-v410";
const CORE = [
  "/",
  "/index.html",
  "/assets/css/fusion.css?v=410",
  "/assets/css/case-fusion.css?v=410",
  "/assets/js/poster-engine.js?v=410",
  "/assets/js/fusion.js?v=410",
  "/assets/js/lanyard.js?v=410",
  "/assets/js/fluid.js?v=410",
  "/assets/js/case-fx.js?v=410",
  "/assets/js/fx3d.js?v=410",
  "/assets/fonts/inter-latin-wght-normal.woff2",
  "/assets/fonts/jetbrains-mono-latin-400-normal.woff2",
  "/assets/favicon.svg?v=410",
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

  const isCode = req.mode === "navigate" || /\.(?:html|css|js)$/i.test(url.pathname) || url.pathname === "/";
  if (isCode) {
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
