/* ==========================================================================
   SERVICE WORKER (sw.js) — Offline-Ready PWA Cache
   ========================================================================== */

const CACHE_NAME = "journey-portal-v1";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./features.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./coaches/default.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin && !url.hostname.includes("fonts.g")) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: url.pathname.endsWith("/") || url.pathname.endsWith("/index.html") })
          .then((cached) => cached || caches.match("./index.html"))
      )
  );
});
