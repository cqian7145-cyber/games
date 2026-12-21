import {fresh,dispatch,view} from './game.js'
import {cities} from './lore.js'
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_ANON_KEY
let remoteRev,db,client,mode='local',id=Number(localStorage.getItem('hero'))||0
export const isLocal=()=>mode==='local'
export const modeName=()=>({local:'本机试玩',cloud:'云端联机',server:'私服联机'})[mode]
export async function init(){
 if(url||key){
  if(!url||!key)throw Error('云端连接配置不全')
  mode='cloud'
  const {createClient}=await import('@supabase/supabase-js')
  client=createClient(url,key)
  if(!(await client.auth.getSession()).data.session)return null
 }else{
  if(document.querySelector('meta[name=private-game]'))mode='server'
  else try{const r=await fetch('/api/mode',{cache:'no-store'});if(r.ok&&(await r.json()).private)mode='server'}catch{}
  if(isLocal()){
   db=await new Promise((resolve,reject)=>{
    const req=indexedDB.open('manmen-chronicle',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('game')
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
   })
  }
 }
 return send({type:'sync'})
}
export async function login(email,password){
 remoteRev=undefined
 if(mode==='cloud'){
  const {error}=await client.auth.signInWithPassword({email,password})
  if(error)throw Error('登录失败，请核对账号和口令')
 }else await api('login',{password})
 return send({type:'sync'})
}
export async function logout(){
 if(mode==='cloud')await client.auth.signOut()
 if(mode==='server')await api('logout',{})
 location.reload()
}
async function api(route,q){
 const r=await fetch('/api/'+route,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(q)})
 if(r.status===401&&route==='play')return null
 const result=await r.json()
 if(!r.ok||result.error)throw Error(result.error||'联机失败，请再试一次')
 return result
}
// 本机试玩只在当前浏览器按角色分册，切换角色并不等于账号认证。
export async function nightRequest(world,hero,q){
 if(!isLocal()){
  const result=await send({...q,type:'night'})
  if(!result)throw Error('请重新登录')
  return result
 }
 if(id!==hero)throw Error('席位已变更')
 const {night}=await import('../supabase/functions/manmen/night.js')
 const key='qinhuai-'+hero
 const access=(rev,body)=>new Promise((resolve,reject)=>{
  const tx=db.transaction('game',rev==null?'readonly':'readwrite')
  const books=tx.objectStore('game'),get=books.get(key)
  let result
  get.onsuccess=()=>{
   if(rev==null)result=get.result
   else if((get.result?.rev||0)===rev){
    books.put({body,rev:rev+1},key)
    result=true
   }
  }
  tx.oncomplete=()=>resolve(result)
  tx.onabort=()=>reject(Error('未能读写本机笺册'))
 })
 return night({read:()=>access(),write:access},world,hero,q)
}
export async function send(q){
 if(mode==='server'){const res=await api('play',{...q,rev:q.type==='sync'?remoteRev:q.rev});if(res?.s)remoteRev=res.s.rev;return res}
 if(mode==='cloud'){
  const {data,error}=await client.functions.invoke('manmen',{body:{...q,rev:q.type==='sync'?remoteRev:q.rev}})
  if(error||data.error)throw Error(data?.error||'联机失败，请检查网络及账号绑定')
  if(data.s)remoteRev=data.s.rev
  return data
 }
 if(q.type==='switch'){id=q.to;localStorage.setItem('hero',id);q={type:'sync'}}
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('game','readwrite'),store=tx.objectStore('game'),req=store.get('current')
  let value
  tx.oncomplete=()=>resolve(value)
  tx.onabort=()=>reject(tx.error||Error('写入本机失败，请检查可用存储空间'))
  req.onsuccess=()=>{
   try{
    let state=req.result??fresh()
    if(q.type==='backup'){value={backup:state};return}
    if(q.type==='restore'){
     const v=q.backup
     if(v?.schema!==1||v.redacted||v.players?.length!==6||!Array.isArray(v.events)||!Array.isArray(v.articles)||!Array.isArray(v.versions)||!v.players.every((p,i)=>p.id===i&&p.stats?.length===8&&Number.isInteger(p.city)&&cities[p.city]&&(!p.trip||cities[p.trip.to])&&p.daily&&p.bag&&p.reads&&Array.isArray(p.visits)&&p.bonds&&p.stars&&p.titles)||!v.articles.every(a=>a.author>=0&&a.author<6&&typeof a.html==='string'&&a.comments&&a.cheers&&a.cast&&a.date))throw Error('备份格式无效')
     store.put(state,'before-restore');state=v;q={type:'sync'};store.put(state,'current')
    }
    const {s,msg,id:article}=dispatch(state,id,q)
    if(!req.result||s.rev!==state.rev)store.put(s,'current')
    value={s:view(s,id),msg,article,me:id,time:Date.now()}
   }catch(e){reject(e);tx.abort()}
  }
 })
}
export async function askScribe(notes){if(isLocal())throw Error('请先配置联机史官');const res=await send({type:'compose',notes});if(!res?.draft)throw Error('请重新登录');return res.draft}
export function download(filename,data,type='application/json'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
