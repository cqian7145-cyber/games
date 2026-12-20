import React,{useEffect,useState,useRef,Suspense,lazy} from 'react'
import {createRoot} from 'react-dom/client'
import {ChevronLeft,X} from 'lucide-react'
import {init,send,login,modeName,logout} from './data'
import World from './Map'
import {Panels} from './Panels'
import {Book} from './Book'
import './style.css'
import GlobalMusic from './GlobalMusic.jsx'
const Qilou=lazy(()=>import('./qilou.js'))
const Editor=lazy(()=>import('./Editor'))
const titles={council:'六侠聚义堂',qilou:'绮梦楼 · 秦淮风月',hero:'侠客小传',sect:'门派总舵',atlas:'九州舆图',album:'九州山河图鉴',print:'山河纪念画',city:'江湖行旅',news:'春秋书院',editor:'春秋书院 · 执笔修史',read:'鳗门列传',settings:'江湖设置',history:'春秋史册',quest:'章回副本',encounter:'江湖奇遇',gather:'归筑之约',inbox:'飞鸽传书',letter:'尺素往来',write:'飞鸽传书',dice:'醉仙楼 · 一醉江湖',work:'江湖营生',build:'门派共建 · 山河筑梦',site:'营造详情',merit:'六侠功德碑',eras:'五境回望'}
function App(){
 const [session,setSession]=useState(),[stack,nav]=useState([]),[now,tick]=useState(Date.now()),[message,say]=useState(''),[error,fail]=useState('')
 const timer=useRef(),scroll=useRef(),queue=useRef(Promise.resolve()),offset=useRef(0)
 const panel=stack.at(-1)
 const [seen,presence]=useState({})
 function notify(text){clearTimeout(timer.current);say(text);timer.current=setTimeout(()=>say(''),2600)}
 function accept(r){
  if(r?.seen)presence(r.seen)
  if(r?.same){offset.current=r.time-Date.now();return r}
  if(r){offset.current=r.time-Date.now();tick(r.time);if(r.msg)notify(r.msg)}
  setSession(r)
  return r
 }
 function run(q){
  queue.current=queue.current.then(async()=>{try{return accept(await send(q))}catch(e){notify(e.message);return false}})
  return queue.current
 }
 useEffect(()=>{init().then(accept).catch(e=>fail(e.message))},[])
 useEffect(()=>{
  if(!session)return
  const t=setInterval(()=>tick(Date.now()+offset.current),1000)
  let pending=false
  const sync=async()=>{if(document.hidden||pending)return;pending=true;try{await run({type:'sync',inn:panel?.kind==='dice'})}finally{pending=false}}
  const st=setInterval(sync,panel?.kind==='dice'?1800:['council','qilou'].includes(panel?.kind)?2400:15000)
  document.addEventListener('visibilitychange',sync)
  return ()=>{clearInterval(t);clearInterval(st);document.removeEventListener('visibilitychange',sync)}
 },[session?.me,panel?.kind])
 useEffect(()=>{if(session?.s.players.some(x=>x.trip&&x.trip.end<=now))run({type:'sync'})},[Math.floor(now/3000)])
 function enter(kind,arg,how){
  if(how!=='replace')say('')
  if(panel?.kind==='editor'&&how!=='replace'&&!confirm('离开书院会丢失尚未保存的改动，确定离开？'))return
  if(kind==='letter'&&session.s.letters?.some(x=>x.id===arg&&x.to===session.me&&!x.read))run({type:'openLetter',id:arg})
  if(kind==='qilou'||kind==='dice'||kind==='work'||kind==='inbox')run({type:'sync',inn:kind==='dice'})
  if(kind==='read'&&session.s.articles.find(a=>a.id===arg)?.status==='published')run({type:'read',id:arg})
  nav(list=>how==='back'?list.slice(0,-1):[...(how==='replace'?list.slice(0,-1):how==='reset'?[]:list),...(kind?[{kind,arg}]:[])])
 }
 const go=(k,a)=>enter(k,a),reset=(k,a)=>enter(k,a,'reset'),back=()=>enter(null,null,'back'),replace=(k,a)=>enter(k,a,'replace')
 useEffect(()=>{if(scroll.current)scroll.current.scrollTop=0
 const esc=e=>{if(e.key==='Escape'&&panel)back()};window.addEventListener('keydown',esc);return ()=>window.removeEventListener('keydown',esc)},[panel])
 if(!session)return <main className="login"><form className="paper" onSubmit={async e=>{e.preventDefault();const f=new FormData(e.currentTarget);try{accept(await login(f.get('email'),f.get('password')));fail('')}catch(e){fail(e.message)}}}>
 <h1><img src="/ink0.png" alt="鳗门六侠传"/></h1>{session===null?<><p>虚假的鳗 · 凭令入门</p>{modeName()==='云端联机'&&<input required type="email" autoComplete="username" name="email" placeholder="门中邮箱"/>}<input required autoComplete="current-password" name="password" type="password" placeholder="专属口令"/><button className="btn">进入江湖</button></>:!error&&<p>正在展卷…</p>}
 {error&&<><p>{error}</p><button type="button" onClick={logout}>重新进入</button></>}</form></main>
 const {s,me}=session,p=s.players[me],unread=s.articles.filter(a=>a.status==='published'&&p.reads[a.id]!==a.rev)
 const ctx={me,s,p,seen,now,run,notify,panel,previous:stack.at(-2)?.kind,go,replace,back,reset,unread}
 const Page=panel?.kind==='qilou'?Qilou:panel?.kind==='editor'?Editor:['read','news','history'].includes(panel?.kind)?Book:Panels
 return <><World {...ctx}/>{panel?.kind==='qilou'?<div className="ql-veil" role="dialog" aria-modal="true" aria-label={titles.qilou}><Suspense fallback="灯火渐明…"><Page {...ctx}/></Suspense></div>:panel&&<div className={panel.kind==='dice'?'veil inn-veil':'veil'} onClick={e=>{if(e.target===e.currentTarget)reset()}}>
 <section className={'sheet paper '+panel.kind} role="dialog" aria-label={titles[panel.kind]}>
 {panel.kind!=='dice'&&<div className="sheet-head"><button aria-label="返回" onClick={back}><ChevronLeft/></button>{titles[panel.kind]}<button aria-label="关闭" onClick={()=>reset()}><X/></button></div>}
 <div className="content" ref={scroll}><Suspense fallback="正在展卷…"><Page key={panel.kind+panel.arg} {...ctx}/></Suspense></div>
 </section></div>}{message&&<div className="toast" role="status">{message}</div>}</>
}
createRoot(document.getElementById('root')).render(<><App/><GlobalMusic/></>)
const nativeShell='__TAURI_INTERNALS__' in window||location.protocol==='tauri:'||/^(?:asset|tauri)\.localhost$/.test(location.hostname)
if(import.meta.env.PROD&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
 if(nativeShell){
  navigator.serviceWorker.getRegistration('/').then(r=>{
   if(r?.active?.scriptURL===location.origin+'/sw.js')return r.unregister()
  }).catch(()=>{})
 }else if(!document.querySelector('meta[name=private-game]')){
  navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(console.warn)
 }
}

import './paper.css'
import './scroll.css'
import './album.css'
import './tavern.css'
import './homestead.css'

import './feast.css'
