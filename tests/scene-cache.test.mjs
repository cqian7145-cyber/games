import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const worker=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8')

test('app shell, image deduplication, offline reads, expiry and bounds',async()=>{
 const events={},cache='manmen-0123456789abcdef',old='manmen-aaaaaaaaaaaaaaaa'
 const origin='https://local.test',opened=new Map([[old,{}],['elsewhere',{}]])
 const files=['/index.html','/assets/index.js','/assets/part.css','/world.webp','/media/abc.webp','/map.mp3','/api/picture.webp']
 const calls=[],added=[]
 const self={location:{origin},clients:{claim:async()=>{}},addEventListener:(type,fn)=>events[type]=fn}
 const caches={
  keys:async()=>[...opened.keys()],delete:async k=>opened.delete(k),
  open:async name=>{
   if(!opened.has(name)){
    const data=new Map()
    opened.set(name,{addAll:async req=>added.push(...req.map(x=>x.url)),match:async k=>data.get(k),
     keys:async()=>[...data.keys()],delete:async k=>data.delete(k),put:async(k,v)=>data.set(k,v)})
   }
   return opened.get(name)
  }
 }
 class Entry{constructor(url){this.url=url}}
 let offline=false
 const fetch=async req=>{
  if(offline)throw Error('offline')
  calls.push(req.url)
  return {ok:true,headers:{get:k=>k==='content-type'?'image/webp':'1000'},clone(){return this}}
 }
 new Function('self','caches','fetch','FILES','CACHE','Request','URL',worker)(self,caches,fetch,files,cache,Entry,URL)
 const fire=async(type,url)=>{
  let result,wait
  events[type]({request:{url:origin+url,method:'GET',headers:{has:()=>false}},respondWith:r=>result=r,waitUntil:t=>wait=t})
  await wait
  return result
 }
 await fire('install','/')
 assert.deepEqual(added,files.slice(0,3))
 await fire('activate','/')
 assert.equal(opened.has(old),false)
 assert.equal(opened.has('elsewhere'),true)
 await Promise.all([fire('fetch','/world.webp?v=1'),fire('fetch','/world.webp?v=1')])
 assert.equal(calls.length,1)
 offline=true
 assert.equal((await fire('fetch','/world.webp?v=1')).ok,true)
 offline=false
 await fire('fetch','/world.webp?v=2')
 await fire('fetch','/api/picture.webp')
 await fire('fetch','/map.mp3')
 assert.equal(calls.length,2)
 for(let i=0;i<100;i++)await fire('fetch','/media/abc.webp?v='+i)
 assert.equal((await opened.get(cache+'-art').keys()).length<=96,true)
})
