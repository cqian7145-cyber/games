import React,{useEffect,useState,useRef} from 'react'
import {Send} from 'lucide-react'
import {nightRequest} from './data.js'
import {Plate} from './Plate'
import {wardrobe} from './wardrobe.js'

export function Qinghe({s,p}){
 const [data,set]=useState(null),[draft,type]=useState(''),[busy,lock]=useState(false),[error,fail]=useState('')
 const feed=useRef(null),waiting=useRef(false)
 async function ask(op,extra={}){
  if(waiting.current)return
  waiting.current=true;lock(true);fail('')
  try{
   const result=await nightRequest(s,p.id,{npc:'qinghe',op,...extra})
   if(!result.room)throw Error('请先更新联机服务')
   set(result)
   if(op==='say')type('')
  }catch(e){fail(e.message)}finally{lock(false);waiting.current=false}
 }
 useEffect(()=>{ask('open')},[])
 useEffect(()=>{if(feed.current)feed.current.scrollTop=feed.current.scrollHeight},[data,busy])
 function send(e){e.preventDefault();if(draft.trim())ask('say',{text:draft.trim()})}
 return <div className="qh">
  <div className="qh-seat"><Plate priority sizes="170px" src={wardrobe('qinghe')} alt="青禾奉茶"/>
   <div><b>青禾</b><small>醉仙楼掌柜 · {data?data.live?'联机对话':'本机台词':'煮茶中'}</small>
   {data&&<div className="qh-buttons">{['撩人','清谈'].map(style=><button key={style} aria-pressed={style===data.room.style} disabled={busy} onClick={()=>ask('settings',{style,name:'少侠'})}>{style==='撩人'?'打趣':style}</button>)}
    <button disabled={busy} onClick={()=>{if(confirm('清除与青禾的私聊和记忆？'))ask('forget')}}>清笺</button></div>}</div>
  </div>
  <div className="qh-feed" ref={feed} role="log">
   {data?.room.log.map(({by,text},i)=><p key={i}><small>{by==='她'?'青禾':by}</small>{text}</p>)}
   {busy&&<small>青禾正想怎么回你…</small>}
   {error&&<p role="alert">{error} {!data&&<button onClick={()=>ask('open')}>重试</button>}</p>}
  </div>
  <form onSubmit={send}><textarea rows="2" aria-label="对青禾说" value={draft} onChange={e=>type(e.target.value)}
   onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing&&!e.shiftKey)send(e)}} maxLength={600} placeholder="坐下聊聊…" disabled={busy}/>
   <button className="inn-btn red" disabled={!data||busy||!draft.trim()}><Send size={17}/>发送</button></form>
 </div>
}
