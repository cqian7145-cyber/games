import {Plate} from './Plate'
import React,{useState} from 'react'
import {Feather,Gift,ChevronRight,Bird} from 'lucide-react'
import {heroes,cities,day} from './lore'
import {souvenirs} from './companions'
import {Face,Label} from './ui'

export function scene(c){
 return ['jin','ling','zhu','an'][c.id]||({西域:'desert',江南:'canal',云南:'dali',岭南:'dali',巴蜀:'jin',黔中:'inn',荆楚:'zhu'})[c.region]||'north'
}
export function Art({tile,title,subtitle,children}){
 const url='/paint-'+tile+'.webp'
 return <div className={'painting '+tile}>
  <Plate priority preview src={window.MM?.[url]||url} alt="" draggable={false} onError={e=>{e.currentTarget.hidden=true}}/>
  <div><small>{subtitle}</small><h2>{title}</h2></div>{children}
 </div>
}
function stamp(ms){
 const d=new Date(ms)
 const lunar=new Intl.DateTimeFormat('zh-CN-u-ca-chinese',{year:'numeric',month:'long',timeZone:'Asia/Shanghai'}).formatToParts(d)
 return (lunar.find(x=>x.type==='yearName')?.value||day(ms).slice(0,4))+'年'+lunar.find(x=>x.type==='month').value.replace('十一月','冬月').replace('十二月','腊月')
}
const dear=i=>i===0?'酒仙':heroes[i].name
const time=l=>l.date+' '+new Date(l.sent+28800000).toISOString().slice(11,16)
function Write({me,p,panel,run,replace}){
 const [to,sendTo]=useState(panel.arg??(me+1)%6),[body,write]=useState(''),[silver,give]=useState(''),[gift,choose]=useState(''),[busy,wait]=useState(false)
 const [nonce]=useState(()=>Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'))
 const amount=Number(silver)
 async function post(e){
  e.preventDefault();if(busy)return
  wait(true)
  const res=await run({type:'letter',to,body,silver:amount,gift,nonce})
  if(res)replace('letter',res.s.letters.find(l=>l.nonce===nonce).id)
  else wait(false)
 }
 return <form className="writing" onSubmit={post}>
  <div className="between"><span>自{cities[p.city].name}寄往</span><select aria-label="收信人" value={to} onChange={e=>sendTo(+e.target.value)}>{heroes.filter(h=>h.id!==me).map(h=><option key={h.id} value={h.id}>{h.name}</option>)}</select></div>
  <article className="stationery">
  <h2>{dear(to)}亲启</h2>
  <textarea aria-label="书信正文" required maxLength={2000} value={body} onChange={e=>write(e.target.value)} placeholder="见字如晤，展信舒颜……"/>
  <footer>{heroes[me].alias} · 手书</footer></article>
  <Label>随信捎去</Label>
  <div className="fields"><input type="number" min="0" max={p.silver} inputMode="numeric" aria-label="随信银两" value={silver} onChange={e=>give(e.target.value)} placeholder="银两"/>
  <select aria-label="纪念礼物" value={gift} onChange={e=>choose(e.target.value)}><option value="">不附信物</option>{souvenirs.map(v=><option key={v}>{v}</option>)}</select></div>
  <small>现银 {p.silver} 两。寄出即转账，纪念信物免费。</small>
  <button className="btn wide" disabled={busy||!body.trim()||amount<0||!Number.isInteger(amount)||amount>p.silver}><Bird/>{busy?'送信中…':'放飞信鸽'}</button>
 </form>
}
export function Mailbox(ctx){
 const {me,s,go,panel}=ctx
 const [box,setBox]=useState('来信'),[who,setWho]=useState(-1)
 if(!s.letters)return <p>书信尚未启用，请先更新联机服务。</p>
 if(panel.kind==='write')return <Write {...ctx}/>
 if(panel.kind==='letter'){
  const l=s.letters.find(x=>x.id===panel.arg)
  if(!l)return <p>未找到此信。</p>
  const incoming=l.to===me
  return <><Art tile="bird" title={cities[l.city].name+'来信'} subtitle={stamp(l.sent)}/>
  <article className="stationery">
  <h2>{dear(l.to)}亲启</h2><p>{l.body}</p>
  <footer>{heroes[l.from].alias} · 手书 <em className="seal">{dear(l.from).slice(0,2)}</em></footer>
  <small>{time(l)} · {l.read?'已拆阅':'已送达'}</small></article>
  {!!(l.gift||l.silver)&&<div className="row"><Gift/>随礼已送达　{l.silver?l.silver+' 两 ':''}{l.gift}</div>}
  <button className="btn wide" onClick={()=>go('write',incoming?l.from:l.to)}><Feather/>{incoming?'提笔回信':'再寄一封'}</button></>
 }
 const letters=(s.letters||[]).filter(l=>(box==='来信'?l.to===me:l.from===me)&&(who<0||l.from===who||l.to===who))
 return <><Art tile="bird" title="飞鸽传书" subtitle="云中谁寄锦书来"/>
 <div className="between"><div className="buttons">{['来信','去信'].map(k=><button key={k} className={'chip '+(box===k?'selected':'')} onClick={()=>setBox(k)}>{k}</button>)}</div><button className="btn" onClick={()=>go('write',who<0?undefined:who)}><Feather/>写信</button></div>
 <div className="between"><select value={who} onChange={e=>setWho(+e.target.value)} aria-label="按侠客筛选"><option value="-1">全部侠客</option>{heroes.filter(h=>h.id!==me).map(h=><option key={h.id} value={h.id}>{h.name}</option>)}</select><small>共 {letters.length} 封</small></div>
 {letters.map(l=>{
  const incoming=l.to===me,other=incoming?l.from:l.to
  return <button key={l.id} className="row mail-row" onClick={()=>go('letter',l.id)}>
   <Face id={other}/><span><b>{incoming?'':'致 '}{dear(other)}</b> {incoming&&!l.read&&<em className="stamp">未拆</em>}<small>{time(l)}</small></span>{!!(l.gift||l.silver)&&<Gift/>}<ChevronRight/>
  </button>
 })}
 {!letters.length&&<p className="center">尚无{box}，不如先寄一纸问候。</p>}
 </>
}
