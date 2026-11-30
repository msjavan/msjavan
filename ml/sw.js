'use strict';

const scope = self.registration.scope;
const prefix = 'ml-reader:' + scope + ':';
const cacheName = prefix + 'ml6-v5';
const startPage = new URL('index.html', scope).href;
const readingAssets = [
  'icons/icon-192.png', 'reader-pwa.js', 'game-player.js', 'manifest.webmanifest', 'exercises.css', 'exercises.js',
  'workbook.js', 'games/shared/practice.js', 'games/recall/library.js',
  'games/assets/vazirmatn.woff2', 'img/doodle-books-450.webp'
];
const catalog = ['landing.html', 'games.css', 'games.js'];
const readerFiles = new Set(['index.html', 'book.html', ...readingAssets, ...catalog]);

// Keep the last working reader active if a new release lacks an essential page.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    const fresh = path => new Request(new URL(path, scope), {cache: 'no-cache'});
    await cache.addAll([fresh('index.html'), fresh('book.html')]);
    await Promise.all(readingAssets.map(async path => {
      try { await cache.add(fresh(path)); }
      catch (error) { console.warn('Offline reader asset unavailable:', path, error); }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

function isReaderImage(path) {
  return /^(?:img\/[\w-]+\.webp|icons\/[\w-]+\.png|games\/(?:assets|[\w-]+)\/icon-192\.png)$/.test(path);
}

// On a direct first visit, the document and its visible images may load before activation.
self.addEventListener('message', event => {
  if (event.data?.type !== 'reader-first-view' || !event.source?.url.startsWith(scope)) return;
  const page = new URL(event.source.url);
  const files = new Set(page.pathname === new URL('landing.html', scope).pathname ? catalog : []);
  for (const href of event.data.images || []) {
    if (typeof href === 'string' && href.startsWith(scope)) {
      const path = href.slice(scope.length);
      if (isReaderImage(path)) files.add(path);
    }
  }
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await Promise.allSettled([...files].map(async path => {
      const href = new URL(path, scope).href;
      if (!await cache.match(href)) await cache.add(href);
    }));
  })());
});

function offlinePage() {
  const html = `<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>دسترسی آفلاین</title>
<body style="font:1rem/2 Tahoma,sans-serif;max-width:34rem;margin:10vh auto;padding:1rem">
<h1>این بخش هنوز ذخیره نشده است</h1><p>برای اولین بازدید از این بخش، یک بار با اینترنت آن را باز کنید. متن کتاب برای مطالعهٔ آفلاین در دسترس است.</p>
<a href="${new URL('book.html', scope).pathname}" target="_top">بازگشت به کتاب</a></body></html>`;
  return new Response(html, {status: 503, headers: {'Content-Type': 'text/html; charset=utf-8'}});
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(scope) || req.headers.has('range')) return;
  const path = new URL(req.url).pathname.slice(new URL(scope).pathname.length);
  const navigation = req.mode === 'navigate';
  const reader = readerFiles.has(path) || (navigation && path === '');
  if (!reader && !isReaderImage(path)) {
    // A game installs and manages its own offline files after it is opened.
    if (navigation) event.respondWith(fetch(req).catch(offlinePage));
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const key = path ? new URL(path, scope).href : startPage;
    const hit = await cache.match(key);
    if (hit) return hit;
    try {
      const response = await fetch(req);
      if (response.ok && response.type === 'basic') {
        event.waitUntil(cache.put(key, response.clone()).catch(error => console.warn('Reader cache write failed:', error)));
      }
      return response;
    } catch (error) {
      if (navigation) return offlinePage();
      throw error;
    }
  })());
});
