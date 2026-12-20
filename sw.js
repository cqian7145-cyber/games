// FILES and CACHE are injected by cache.mjs. Never intercept API, private files or media ranges.
const known=new Set(FILES)
const shell=FILES.filter(x=>/^\/(?:index\.html|manifest\.webmanifest|icon\d+\.png|assets\/[^/]+\.(?:js|css|woff2))$/.test(x))
const artCache=CACHE+'-art'
const pending=new Map()
let writes=Promise.resolve()
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(c=>c.addAll(shell.map(url=>new Request(url,{cache:'reload'})))))
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys()
  await Promise.all(keys.filter(k=>/^manmen-[a-f0-9]{16}(-art)?$/.test(k)&&k!==CACHE&&k!==artCache).map(k=>caches.delete(k)))
  await self.clients.claim()
 })())
})
function remember(cache,key,res){
 // Keep cache I/O off the decode path. Images have a per-file and an entry limit.
 const bytes=Number(res.headers.get('Content-Length'))
 if(bytes>2400000)return Promise.resolve()
 writes=writes.then(async()=>{
  await cache.put(key,res)
  const keys=await cache.keys()
  if(keys.length>96)await Promise.all(keys.slice(0,keys.length-88).map(k=>cache.delete(k)))
 }).catch(()=>{})
 return writes
}
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==self.location.origin||req.headers.has('range')||url.pathname.startsWith('/api/'))return
 const path=url.pathname==='/'?'/index.html':url.pathname
 if(!known.has(path))return
 const art=/\.(webp|avif|png|jpe?g|svg)$/i.test(path)
 if(!art&&!shell.includes(path))return
 const key=path+url.search
 const task=pending.get(key)|| (async()=>{
  const cache=await caches.open(art?artCache:CACHE).catch(()=>null)
  const hit=await cache?.match(key).catch(()=>null)
  if(hit)return {res:hit}
  const res=await fetch(req,{cache:path.startsWith('/media/')?'default':'no-cache'})
  if(!cache||!res.ok||res.redirected||!art||!res.headers.get('content-type')?.startsWith('image/'))return {res}
  return {res,saved:remember(cache,key,res.clone())}
 })()
 pending.set(key,task)
 event.respondWith(task.then(({res})=>res.clone()))
 event.waitUntil(task.then(x=>x.saved).catch(()=>{}).finally(()=>{if(pending.get(key)===task)pending.delete(key)}))
})
