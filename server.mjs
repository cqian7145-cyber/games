import {night} from './supabase/functions/manmen/night.js'
import {gemini} from './supabase/functions/manmen/gemini.js'
import {due} from './supabase/functions/manmen/assembly.js'
import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync,mkdirSync,statSync,copyFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import {dispatch,fresh,view,publicArchive} from './src/game.js'
import {compose} from './src/scribe.js'
import {heroes} from './src/lore.js'
const root=fileURLToPath(new URL('./dist/',import.meta.url)),data=path.resolve(process.env.MANMEN_DATA||'private-data')
const preview=process.argv.includes('--demo')
if(!existsSync(path.join(root,'index.html')))throw Error('请先执行 npm run build')
const host=preview?'127.0.0.1':process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||(preview?5190:5191))
const sha=str=>createHash('sha256').update(str).digest()
const secret=()=>randomBytes(24).toString('base64url')
let keys,db,game
const sessions=new Map(),attempts=new Map()
if(!preview){
 mkdirSync(data,{recursive:true,mode:0o700})
 const file=path.join(data,'accounts.json')
 if(!existsSync(file))writeFileSync(file,JSON.stringify(heroes.map(h=>({id:h.id,name:h.name,password:secret()})),null,2),{mode:0o600,flag:'wx'})
 keys=JSON.parse(readFileSync(file,'utf8'))
 if(keys.length!==6||keys.some((k,i)=>k.id!==i||typeof k.password!=='string'||k.password.length<16)||new Set(keys.map(k=>k.password)).size!==6)throw Error('六个角色需分别配置独立长口令')
 db=new DatabaseSync(path.join(data,'game.sqlite'))
 db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS game(id INTEGER PRIMARY KEY CHECK(id=1), body TEXT NOT NULL); CREATE TABLE IF NOT EXISTS daily(day TEXT PRIMARY KEY, body TEXT NOT NULL)')
 db.exec('CREATE TABLE IF NOT EXISTS npc_books(hero INTEGER PRIMARY KEY,rev INTEGER NOT NULL,body TEXT NOT NULL)')
 const saved=db.prepare('SELECT body FROM game WHERE id=1').get()
 game=saved?JSON.parse(saved.body):fresh()
 if(process.argv[2]==='--restore'){
  const restored=JSON.parse(readFileSync(process.argv[3],'utf8'))
  if(restored.redacted||restored.schema!==1||restored.players.length!==6||!restored.versions||!restored.articles||!restored.requests||!restored.events)throw Error('备份格式错误')
  writeFileSync(path.join(data,'pre-restore-'+Date.now()+'.json'),JSON.stringify(game),{flag:'wx',mode:0o600})
  db.prepare('INSERT OR REPLACE INTO game VALUES(1,?)').run(JSON.stringify(restored));db.close();console.log('恢复成功，请重新启动');process.exit()
 }
 console.log('六人独立口令仅保存在 '+file+'，请分别私下交给本人。')
}
const innSeen={}
function play(id,q){
 if(q.type==='sync'&&game.rev===q.rev&&!due(game,Date.now())&&!game.players.some(x=>x.trip?.end<=Date.now()))return {same:true,time:Date.now()}
 if(q.type==='backup'){if(id!==0)throw Error('仅史官可操作');return {backup:publicArchive(game)}}
 const r=dispatch(game,id,q)
 if(r.s.rev!==game.rev){
  const day=new Date().toISOString().slice(0,10)
  db.exec('BEGIN IMMEDIATE')
  try{
   if(!db.prepare('SELECT 1 FROM daily WHERE day=?').get(day))db.prepare('INSERT INTO daily VALUES(?,?)').run(day,JSON.stringify(game))
   db.prepare('INSERT OR REPLACE INTO game VALUES(1,?)').run(JSON.stringify(r.s))
   db.exec('COMMIT');game=r.s
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 return {s:{...view(game,id),versions:[]},me:id,article:r.id,msg:r.msg,time:Date.now()}
}
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html; charset=utf-8','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}
const gate=readFileSync(new URL('./gate.html',import.meta.url))
createServer(async(req,res)=>{
 const reply=(code,obj)=>{res.writeHead(code,{'Content-Type':'application/json;charset=utf-8'});res.end(JSON.stringify(obj))}
 const url=new URL(req.url,'http://localhost'),uri=url.pathname
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' wss://generativelanguage.googleapis.com; object-src 'none'; frame-ancestors 'none'; base-uri 'none'")
 if(uri==='/api/mode')return reply(200,{private:!preview})
 const token=req.headers.cookie?.match(/(?:^|; *)mm=([\w-]+)/)?.[1],session=sessions.get(token)
 const auth=session&&session.end>Date.now()
 try{
  if(!preview&&req.method==='POST'&&uri.startsWith('/api/')){
   if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host||!req.headers['content-type']?.startsWith('application/json'))return reply(403,{error:'请求无效'})
   let size=0,chunks=[]
   for await(const c of req){size+=c.length;if(size>6000000)return reply(413,{error:'单次提交不能超过 6 MB'});chunks.push(c)}
   const q=JSON.parse(Buffer.concat(chunks))
   if(uri==='/api/login'){
    const ip=req.socket.remoteAddress,now=Date.now(),tries=(attempts.get(ip)||[]).filter(t=>now-t<60000)
    if(tries.length>15)return reply(429,{error:'尝试过多，请一分钟后再试'})
    const id=keys.findIndex(k=>timingSafeEqual(sha(k.password),sha(String(q.password))))
    if(id<0){attempts.set(ip,[...tries,now]);return reply(401,{error:'专属口令不正确'})}
    const sid=secret();sessions.set(sid,{id,end:now+30*86400000})
    res.setHeader('Set-Cookie','mm='+sid+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=2592000'+(req.headers['x-forwarded-proto']==='https'?'; Secure':''))
    return reply(200,{ok:true})
   }
   if(uri==='/api/logout'){sessions.delete(token);res.setHeader('Set-Cookie','mm=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0');return reply(200,{ok:true})}
   if(!auth)return reply(401,{error:'请凭令入门'})
   if(uri==='/api/play'&&q.type==='night'){
    const id=session.id
    const store={
     read(){
      const row=db.prepare('SELECT rev,body FROM npc_books WHERE hero=?').get(id)
      return row&&{rev:row.rev,body:JSON.parse(row.body)}
     },
     write(rev,body){
      const value=JSON.stringify(body)
      return rev?db.prepare('UPDATE npc_books SET rev=rev+1,body=? WHERE hero=? AND rev=?').run(value,id,rev).changes:
       db.prepare('INSERT OR IGNORE INTO npc_books VALUES(?,1,?)').run(id,value).changes
     }
    }
    return reply(200,await night(store,game,id,q,gemini(k=>process.env[k])))
   }
   if(uri==='/api/play'&&q.type==='compose'){
    if(session.lastAI>Date.now()-30000)throw Error('请稍后再请史官执笔')
    session.lastAI=Date.now()
    return reply(200,{draft:await compose(q.notes,{url:process.env.SCRIBE_URL,key:process.env.SCRIBE_KEY,model:process.env.SCRIBE_MODEL})})
   }
   if(uri==='/api/play'){
    const result=play(session.id,q)
    if(q.type==='sync'&&q.inn===true){
     innSeen[session.id]=Date.now()
     result.seen=innSeen
    }
    return reply(200,result)
   }
  }
  if(!preview&&uri==='/gate.js'){res.setHeader('Content-Type','text/javascript');return res.end(readFileSync(new URL('./gate.js',import.meta.url)))}
  if(!preview&&!auth&&uri!=='/world.webp'&&uri!=='/ink0.png'&&uri!=='/manifest.webmanifest'&&!/^\/icon\d+.png$/.test(uri)){
   if(uri!=='/'&&uri!=='/index.html')return reply(401,{error:'请先登录'})
   res.setHeader('Content-Type',mime['.html']);return res.end(gate)
  }
  const file=path.resolve(root,'.'+(uri==='/'?'/index.html':uri))
  if(!file.startsWith(root)||!existsSync(file)||!statSync(file).isFile())return reply(404,{error:'无此卷'})
  res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream')
  if(!preview&&file.endsWith('index.html'))return res.end(readFileSync(file,'utf8').replace('<head>','<head><meta name=private-game content=1>'))
  if(!preview&&uri==='/sw.js')return res.end("self.addEventListener('fetch',()=>{})")
  res.end(readFileSync(file))
 }catch(e){reply(400,{error:e.message.slice(0,180)})}
}).listen(port,host,()=>console.log((preview?'本机试玩':'六人私服')+' http://'+host+':'+port+'/'))

