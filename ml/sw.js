/* ML5 service worker: offline app shell + runtime cache for same-origin assets. */
const CACHE = 'ml5-v1';

const CORE = [
  './',
  './index.html',
  './landing.html',
  './book.html',
  './manifest.webmanifest',
  './games.css',
  './games.js',
  './exercises.css',
  './exercises.js',
  './workbook.js',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable.png',
  './img/cover.webp',
  './games/index.html',
  './games/style.css',
  './games/app.js',
  './games/ui.js',
  './games/puzzles.js',
  './games/challenge.js',
  './games/manifest.webmanifest',
  './games/shared/embed.css',
  './games/shared/embed.js',
  './games/shared/offline.js',
  './games/shared/practice.css',
  './games/shared/practice.js',
  './games/shared/pwa.js',
  './games/assets/vazirmatn.woff2',
  './games/assets/icon-192.png',
  './games/assets/icon-512.png',
  './games/assets/maskable.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(CORE))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.endsWith('/sw.js')) return;

  event.respondWith(
    caches.match(req).then(hit => {
      const network = fetch(req)
        .then(res => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
      return hit || network;
    })
  );
});
