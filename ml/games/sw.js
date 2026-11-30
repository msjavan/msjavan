const scope = self.registration.scope;
const prefix = 'rizbin-shell:' + scope + ':';
const cacheName = prefix + 'ml6-v1';
const files = ['index.html','style.css','app.js','ui.js','puzzles.js','challenge.js','shared/pwa.js','shared/embed.css','shared/embed.js','manifest.webmanifest','assets/vazirmatn.woff2','assets/icon-180.png','assets/icon-192.png','assets/icon-512.png','assets/maskable.png'];
const urls = new Set(files.map(file => new URL(file,scope).href));
const entry = new URL('index.html',scope).href;
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==cacheName).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  url.search='';url.hash='';
  const isEntry=req.mode==='navigate' && (url.href===scope || url.href===entry);
  if(!isEntry && !urls.has(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    return (await cache.match(isEntry?entry:url.href)) || fetch(req);
  })());
});

