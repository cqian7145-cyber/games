import React,{useState} from 'react'
import {heroes,stats,cities,day} from './lore'
import {escorts,roads,tales,relics,groupKey,nameOf,route} from './economy'
import {Label,clock} from './ui'
import {Art} from './Scrolls'
import {ChevronRight,ScrollText,Swords} from 'lucide-react'
const sign=n=>(n>0?'+':'')+n
const names=ids=>ids.map(i=>heroes[i].name).join('、')
const stamp=t=>day(t)+' '+new Date(t+28800000).toISOString().slice(11,16)
export function Personal({x,self,go}){
 return <>
  {self&&<button className="album-link" onClick={()=>go('work',x.job?.kind||'escort')}>江湖营生<span>镖局 · 聚义 · 账簿 ›</span></button>}
  <Label>武学与神兵 · 侠义 {x.honor||0}</Label>
  {!x.relics?.length&&<p>行走江湖，偶得一页旧谱、一柄故剑，才知前人也曾在此驻足。走镖、聚义功成时有缘拾得。</p>}
  {x.relics?.map(({key,at,origin,gain})=>{
   const [name,type,rarity,idx,story]=relics[key]
   return <details className="relic" key={key}><summary>{type==='神兵'?<Swords/>:<ScrollText/>}{name}<small>{rarity} · {type}　{stats[idx]} +{gain}</small></summary>
    <p>{story}</p><small>{day(at)} · {origin}偶得</small></details>
  })}
  {!!x.oldScrolls&&<small>旧藏手抄残卷 {x.oldScrolls} 册 · 已从门派物资移入个人收藏</small>}
 </>
}
function Job({p,j,now,send,busy}){
 const escort=j.kind==='escort',scene=escort?roads[j.event]:tales[j.index],first=escort?2:4
 const left=Math.max(0,j.end-now)
 return <section className="work-paper">
  <h2>{nameOf(j)}</h2>
  {j.members.length>1&&<small>六侠同行 · 任一人作答即为全队结算</small>}
  {escort?<><b>{cities[p.city].name} → {cities[j.dest].name}</b><p>{escorts[j.index][4]}</p>
   <progress max={j.end-j.start} value={Math.max(0,j.end-j.start-left)}/><small>{left?'尚余 '+clock(left)+' · 离线也会赶路':'已至目的地，处理途中余事后入城'}</small>
  </>:<small>{scene[2]}</small>}
  {!left&&<><Label>{escort?scene[0]:'聚义抉择'}</Label><p>{scene[escort?1:3]}</p>
   {[0,1].map(i=><button key={i} disabled={busy} className="row" onClick={()=>send({type:'settleJob',job:j.id,choice:i})}>{scene[first+2*i]}<small>考验{stats[scene[first+2*i+1]]}</small><ChevronRight/></button>)}</>}
 </section>
}
function Receipt({r,go}){
 return <div className="work-paper"><small>上一程 · {stamp(r.at)}</small>
  <h2>{r.ok?'功成归来':'此行有憾'}</h2><p>{r.text}</p>
  <b>银两 {sign(r.change)}　修为 +{r.xp}　侠义 {sign(r.honor)}</b>
  {!!r.bonus&&<small>另有门中分红 {r.bonus} 两</small>}
  {r.found!=null&&<button className="album-link" onClick={go}>偶得 · {relics[r.found][0]}<span>展卷 ›</span></button>}
 </div>
}
export function Livelihood({p,s,panel,me,go,now,run}){
 const [tab,set]=useState(panel.arg||'escort'),[index,choose]=useState(null),[busy,wait]=useState(false)
 const [to,travel]=useState(null)
 const escort=tab==='escort',records=tab==='ledger',list=escort?escorts:tales
 const entry=list[index],band=s.bands?.[tab],waiting=s.bands?.[p.waiting],team=groupKey(tab,index)
 const dest=team&&band?band.dest:to??route(p)[0]?.id
 const locked=escort&&index>0&&!(cities[dest]?.need<=p.xp)
 async function send(q){
  if(busy)return
  wait(true)
  try{if(await run({...q,sequence:p.sequence})){choose(null);document.querySelector('.work .content')?.scrollTo(0,0)}}finally{wait(false)}
 }
 if(!s.feast)return <p>请先更新联机服务。</p>
 return <>
  <Art tile={records?'dream-treasury-3':escort?'dream-escort-3':'dream-arena-3'} title={records?'随身账簿':escort?'镖局 · 仗剑天涯':'梁山聚义堂'} subtitle={'现银 '+p.silver+' 两 · 侠义 '+sign(p.honor)}/>
  <div className="work-tabs">{[['escort','镖局走镖'],['raid','梁山聚义'],['ledger','银两账簿']].map(([k,label])=><button key={k} className={'chip '+(tab===k?'selected':'')} onClick={()=>{set(k);choose(null)}}>{label}</button>)}</div>
  {records?<>{!p.ledger.length&&<p>从今往后，每笔收支皆在此留痕。</p>}
   {p.ledger.map(({at,label,delta,balance},i)=><div key={i} className="row work-log"><span>{label}<small>{stamp(at)} · 余 {balance} 两</small></span><b>{sign(delta)}</b></div>)}</>
   :p.job?<Job {...{p,j:p.job,now,send,busy}}/>
   :waiting?<div className="work-paper"><h2>{p.waiting==='escort'?'联合护镖 · '+cities[waiting.dest].name:'六侠聚义'}</h2>
   <p>{names(waiting.ids)} 已签名 · {waiting.ids.length} / 6</p><small>余下少侠在同一委托签名即可成行。</small>
   <button disabled={busy} className="btn line wide" onClick={()=>send({type:'quitBand',group:waiting.id})}>退出邀约</button></div>
   :<>
    {p.receipt&&<Receipt r={p.receipt} go={()=>go('hero',me)}/>}
    {escort?<p>行路守诺，风雨无欺。途中失手仍付七成五镖银，功成有机缘遇见失传武学与神兵。</p>:
     <div className="water-margin"><b>「官逼民反，民不得不反。」</b><p>谁不愿耕田读书，安居乐业？只因豪强横行，良善无处申冤，六侠这才被逼聚义。取来的不义之财该归谁，诸位须自己掂量。</p><small>劫富济贫 · 取意《水浒传》。每事每日一次，失手折损个人报酬一成的盘缠。护人得义，贪财失信。</small></div>}
    {p.trip&&<small>行旅途中，抵达后方可接令。</small>}
    {list.map((v,i)=>{
     const multi=groupKey(tab,i),done=!escort&&p.raids?.[i]===day(now)
     return <section key={v[0]} className="work-choice">
      <button className="row" aria-expanded={index===i} onClick={()=>choose(index===i?null:i)}><span>{v[0]}<small>{escort?v[1]+' 分钟 · '+v[3]+'险':v[2]}</small></span>
       <b>{done?'今日已了':(multi?'共 ':'')+v[escort?2:1]+' 两'}</b><ChevronRight/></button>
      {index===i&&<div className="work-paper">
       <p>{entry[escort?4:3]}</p>
       {multi&&<small>六人签名后自动成行，报酬均分。已签 {band?.ids.length||0} / 6</small>}
       {escort&&index>0&&<label>交镖地　<select aria-label="交镖地" disabled={!!(multi&&band)} value={dest} onChange={e=>travel(+e.target.value)}>
        {(multi&&band?[cities[dest]]:route(p)).map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></label>}
       {locked&&<small>修为不足，暂不能抵达该城。</small>}
       <button className="btn wide" disabled={busy||!!p.trip||done||locked} onClick={()=>send({type:'acceptJob',kind:tab,index,dest,group:band?.id})}>{multi?'签名同行':escort?'接镖启程':'接下义帖'}</button>
      </div>}
     </section>
    })}
   </>}
 </>
}

