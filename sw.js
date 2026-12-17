self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('manmen-')&&k!==CACHE).map(k=>caches.delete(k))))])))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(url.origin!==self.location.origin||e.request.method!=='GET'||url.pathname.startsWith('/api/'))return
 const path=url.pathname==='/'?'/index.html':url.pathname
 if(FILES.includes(path))e.respondWith(caches.open(CACHE).then(c=>c.match(path)).then(r=>r||fetch(e.request)))
})
