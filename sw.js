/**
 * Coaching Online Ciclismo — Service Worker leggero per installazione PWA
 * Strategia Network-First per gli asset statici dell'Area Atleta.
 * Le chiamate Firebase / Google APIs passano sempre dirette in rete.
 */

const CACHE_NAME = 'coc-portal-v2';
const STATIC_ASSETS = [
  './area-atleta.html',
  './area-atleta.css',
  './area-atleta.js',
  './style.css',
  './i18n.js',
  './firebase-config.js',
  './manifest.webmanifest',
  './image/app-icon-192.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Non intercettare mai chiamate esterne (Firebase, Google Fonts, Gemini, ecc.)
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
