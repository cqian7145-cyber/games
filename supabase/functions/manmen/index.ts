import {due} from './assembly.js'
import {night} from './night.js'
import {notebook} from './notebook.js'
import {gemini} from './gemini.js'
import { createClient } from 'npm:@supabase/supabase-js@2.112.3'
import {compose} from './scribe.js'
import { dispatch, fresh, view, publicArchive } from './game.js'
const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}})
const bucket=db.storage.from('manmen-images')
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'}
const json=(body:unknown)=>Response.json(body,{headers:{...cors,'Cache-Control':'no-store'}})
async function images(state:any,encode:boolean){
 const seen=new Map<string,string>()
 for(const a of [...state.articles,...state.versions]){
  for(const [original] of a.html.matchAll(encode?/data:image\/(?:jpeg|png|webp|gif);base64,[a-zA-Z0-9+/=]+/g:/mmimg:[a-f0-9]{64}/g)){
   if(!seen.has(original)){
    if(encode){
     const raw=new TextEncoder().encode(original)
     const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),x=>x.toString(16).padStart(2,'0')).join('')
     const {error}=await bucket.upload(hash,raw,{contentType:'text/plain',upsert:true})
     if(error)throw Error('插图入库失败')
     seen.set(original,'mmimg:'+hash)
    }else{
     const {data,error}=await bucket.download(original.slice(6))
     if(error)throw Error('插图读取失败')
     seen.set(original,await data.text())
    }
   }
   a.html=a.html.replaceAll(original,seen.get(original))
  }
 }
 return state
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors})
 try{
  const token=req.headers.get('Authorization')?.match(/^Bearer (.+)$/)?.[1]
  if(!token)return json({error:'请先登录'})
  const {data:{user},error}=await db.auth.getUser(token)
  if(error||!user)return json({error:'身份已过期，请重新登录'})
  const {data:seat}=await db.from('mm_seats').select('hero').eq('uid',user.id).maybeSingle()
  if(!seat)return json({error:'账号尚未绑定六侠席位'})
  const id=seat.hero,q=await req.json()
  if(q.type==='compose')return json({draft:await compose(q.notes,{url:Deno.env.get('SCRIBE_URL'),key:Deno.env.get('SCRIBE_KEY'),model:Deno.env.get('SCRIBE_MODEL')})})
  if(q.type==='save'&&/mmimg:/i.test(q.data?.html))throw Error('请移除保留的资源标记')
  for(let i=0;i<4;i++){
   const {data:row,error:loadError}=await db.from('mm_world').select('*').eq('id',1).single()
   if(loadError)throw Error('无法读取六侠存档')
   const old=row.body||fresh()
   if(q.type==='night'){
    try{
     return json(await night(notebook(db,user.id,id),old,id,q,gemini((k:string)=>Deno.env.get(k))))
    }catch(e){return json({error:e instanceof Error?e.message:'夜谈暂不可用'})}
   }
   if(q.type==='backup'){
    if(id!==0)throw Error('仅史官可操作')
    return json({backup:await images(publicArchive(old),false)})
   }
   // Only a bound account can refresh its own place. Use the existing world CAS
   // without bumping the gameplay revision or repacking illustrations for heartbeats.
   const inInn=q.type==='sync'&&q.inn===true
   const seen=inInn?{...old.innSeen}:undefined
   if(seen&&Date.now()-(seen[id]||0)>=18000){
    seen[id]=Date.now()
    const {data:changed,error:pingError}=await db.from('mm_world').update({body:{...old,innSeen:seen},rev:row.rev+1}).eq('id',1).eq('rev',row.rev).select('id')
    if(pingError)throw Error('酒楼席位同步失败')
    if(!changed.length)continue
    old.innSeen=seen
    row.rev++
   }
   if(q.type==='sync'&&q.rev===old.rev&&!due(old,Date.now())&&!old.players.some((p:any)=>p.trip&&p.trip.end<=Date.now()))return json({same:true,seen,time:Date.now()})
   const {s,msg,id:article}=dispatch(old,id,q)
   if(s.rev!==old.rev||!row.body){
    await images(s,true)
    const {data,error:err}=await db.from('mm_world').update({body:s,rev:row.rev+1}).eq('id',1).eq('rev',row.rev).select('id')
    if(err)throw Error('保存失败')
    if(!data.length)continue
   }
   const visible=view(s,id)
   visible.versions=[]
   return json({s:await images(visible,false),seen,msg,article,me:id,time:Date.now()})
  }
  throw Error('其他侠客刚刚更新，请重试')
 }catch(e){return json({error:e instanceof Error?e.message:'行动失败'})}
})
