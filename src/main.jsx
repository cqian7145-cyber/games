import React,{useEffect,useState,useRef,Suspense,lazy} from 'react'
import {createRoot} from 'react-dom/client'
import {ChevronLeft,X} from 'lucide-react'
import {init,send,login,modeName,logout} from './data'
import World from './Map'
import {Panels} from './Panels'
import {Book} from './Book'
import './style.css'
const Editor=lazy(()=>import('./Editor'))
const titles={hero:'侠客小传',sect:'门派总舵',atlas:'九州舆图',city:'江湖行旅',news:'春秋书院',editor:'春秋书院 · 执笔修史',read:'鳗门列传',settings:'江湖设置',history:'春秋史册',quest:'章回副本',encounter:'江湖奇遇',gather:'归筑之约',inbox:'飞鸽传书'}
function App(){
 const [session,setSession]=useState(),[stack,nav]=useState([]),[now,tick]=useState(Date.now()),[message,say]=useState(''),[error,fail]=useState('')
 const timer=useRef(),scroll=useRef(),queue=useRef(Promise.resolve()),offset=useRef(0)
 const panel=stack.at(-1)
 function notify(text){clearTimeout(timer.current);say(text);timer.current=setTimeout(()=>say(''),2600)}
 function accept(r){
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
  const sync=()=>{if(!document.hidden)run({type:'sync'})}
  const st=setInterval(sync,15000)
  document.addEventListener('visibilitychange',sync)
  return ()=>{clearInterval(t);clearInterval(st);document.removeEventListener('visibilitychange',sync)}
 },[session?.me])
 useEffect(()=>{if(session?.s.players.some(x=>x.trip&&x.trip.end<=now))run({type:'sync'})},[Math.floor(now/3000)])
 function enter(kind,arg,how){
  if(how!=='replace')say('')
  if(panel?.kind==='editor'&&how!=='replace'&&!confirm('离开书院会丢失尚未保存的改动，确定离开？'))return
  if(kind==='read'&&session.s.articles.find(a=>a.id===arg)?.status==='published')run({type:'read',id:arg})
  nav(list=>how==='back'?list.slice(0,-1):[...(how==='replace'?list.slice(0,-1):how==='reset'?[]:list),...(kind?[{kind,arg}]:[])])
 }
 const go=(k,a)=>enter(k,a),reset=(k,a)=>enter(k,a,'reset'),back=()=>enter(null,null,'back'),replace=(k,a)=>enter(k,a,'replace')
 useEffect(()=>{if(scroll.current)scroll.current.scrollTop=0
 const esc=e=>{if(e.key==='Escape'&&panel)back()};window.addEventListener('keydown',esc);return ()=>window.removeEventListener('keydown',esc)},[panel])
 if(!session)return <main className="login"><form className="paper" onSubmit={async e=>{e.preventDefault();const f=new FormData(e.currentTarget);try{accept(await login(f.get('email'),f.get('password')));fail('')}catch(e){fail(e.message)}}}>
 <h1>鳗门六侠传</h1>{session===null?<><p>虚假的鳗 · 凭令入门</p>{modeName()==='云端联机'&&<input required type="email" name="email" placeholder="门中邮箱"/>}<input required name="password" type="password" placeholder="专属口令"/><button className="btn">进入江湖</button></>:!error&&<p>正在展卷…</p>}
 {error&&<><p>{error}</p><button type="button" onClick={logout}>重新进入</button></>}</form></main>
 const {s,me}=session,p=s.players[me],unread=s.articles.filter(a=>a.status==='published'&&p.reads[a.id]!==a.rev)
 const ctx={me,s,p,now,run,notify,panel,go,replace,back,reset,unread}
 const Page=panel?.kind==='editor'?Editor:['read','news','history'].includes(panel?.kind)?Book:Panels
 return <><World {...ctx}/>{panel&&<div className="veil" onClick={e=>{if(e.target===e.currentTarget)reset()}}>
 <section className={'sheet paper '+panel.kind} role="dialog" aria-label={titles[panel.kind]}>
 <div className="sheet-head"><button aria-label="返回" onClick={back}><ChevronLeft/></button>{titles[panel.kind]}<button aria-label="关闭" onClick={()=>reset()}><X/></button></div>
 <div className="content" ref={scroll}><Suspense fallback="正在展卷…"><Page key={panel.kind+panel.arg} {...ctx}/></Suspense></div>
 </section></div>}{message&&<div className="toast" role="status">{message}</div>}</>
}
createRoot(document.getElementById('root')).render(<App/>)
if(location.protocol!=='file:'&&import.meta.env.PROD&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(console.warn)

import './paper.css'

