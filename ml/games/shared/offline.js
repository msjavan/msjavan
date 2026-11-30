function installPracticeShell(version,extras){
  const scope=self.registration.scope,prefix='ml-practice:'+scope+'@',name=prefix+version;
  const files=['index.html','app.js','manifest.webmanifest','icon-192.png','icon-512.png','../shared/practice.js','../shared/pwa.js','../shared/practice.css','../shared/embed.css','../shared/embed.js','../assets/vazirmatn.woff2',...extras];
  const urls=new Set(files.map(f=>new URL(f,scope).href)),entry=new URL('index.html',scope).href;
  self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll([...urls].map(url=>new Request(url,{cache:'reload'}))))));
  self.addEventListener('activate',e=>e.waitUntil((async()=>{
    for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key);
    await self.clients.claim();
  })()));
  self.addEventListener('fetch',e=>{
    const req=e.request,url=new URL(req.url);url.search='';
    const key=req.mode==='navigate'&&url.href===scope?entry:url.href;
    if(req.method!=='GET'||!urls.has(key))return;
    e.respondWith((async()=>{
      const file=await (await caches.open(name)).match(key);
      if(!file)return fetch(req);
      const range=req.headers.get('range');
      if(!range||!key.endsWith('.wav'))return file;
      const buf=await file.arrayBuffer(),m=/^bytes=(\d*)-(\d*)$/.exec(range);
      const start=m&&(m[1]?Number(m[1]):Math.max(0,buf.byteLength-Number(m[2])));
      const end=m&&m[1]&&m[2]?Math.min(Number(m[2]),buf.byteLength-1):buf.byteLength-1;
      if(!m||(!m[1]&&!m[2])||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+buf.byteLength}});
      return new Response(buf.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/wav','Accept-Ranges':'bytes','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+buf.byteLength}});
    })());
  });
}

