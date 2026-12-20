import React,{useRef,useState} from 'react'
import {Landmark,ScrollText,Swords,Coins,Medal,BookOpen,Users,Feather,Castle,ChevronRight} from 'lucide-react'
import {campaigns} from '../supabase/functions/manmen/assembly.js'
import {heroes,cities,day} from './lore'
import {annual} from './game'
import {Plate,panelArt} from './Plate'
import {Face} from './ui'
import './council.css'

const pages=[
 ['总舵','hall',Landmark],['议事','round',ScrollText],['任务','board',Swords],
 ['悬赏','gate',Coins],['功绩','stone',Medal],['纪事','book',BookOpen]
]
const hero=i=>heroes[i].name
const stamp=t=>day(t)+' '+new Date(t+28800000).toISOString().slice(11,16)
function Issue({post,now,busy,send}){
 const [due,set]=useState(()=>stamp(now+86400000).replace(' ','T'))
 return <details className="jy-issue">
  <summary><Feather/>{post?'张贴悬赏':'发起议事'}</summary>
  <form onSubmit={async e=>{
   e.preventDefault()
   const form=e.currentTarget,data=new FormData(form),box=form.parentElement
   const common={title:data.get('title'),end:Date.parse(due+':00+08:00')}
   const q=post?{action:'post',amount:Number(data.get('amount'))}:{action:'propose',options:data.getAll('option').filter(x=>x.trim()),all:data.has('all')}
   if(await send({...common,...q})){form.reset();box.open=false}
  }}>
   <label>{post?'悬赏事项与验收条件':'议题'}<input name="title" required maxLength={60} placeholder={post?'例如，首次集齐江南行印，报上地点':'例如，跨年在何处相聚'}/></label>
   {post?<label>托管赏银（两）<input name="amount" type="number" min={1} max={100000} required defaultValue={100}/></label>:<>
    {[1,2,3,4,5].map(i=><input key={i} aria-label={'选项'+i} name="option" required={i<=2} maxLength={24} placeholder={'选项 '+i+(i>2?'（可选）':'')}/>)}
    <label><input name="all" type="checkbox"/> 须六人同意（默认四票通过）</label>
   </>}
   <label>截止时间（北京时间）<input required type="datetime-local" value={due} onChange={e=>set(e.target.value)}/></label>
   <small>{post?'发布即扣款。发榜人须在截止前核验并发赏，逾期原额退回。':'一人一票，落印后不可更改。截止后自动记入史册。'}</small>
   <button className="btn" disabled={busy}>{post?'托管并发榜':'传阅议帖'}</button>
  </form>
 </details>
}
function Entries({post,s,me,busy,send,now}){
 const rows=s.assembly?.[post?'bounties':'polls']||[]
 return <>
  <Issue key={String(post)} {...{post,now,busy,send}}/>
  {!rows.length&&<p>{post?'榜上尚无悬赏。写明条件，邀一位同门来试。':'桌上尚无议帖。六位同门皆可执笔。'}</p>}
  {rows.map(x=>{
   const closed=x.result||now>=x.end
   return <article key={x.id}>
    <small>{hero(x.author)} · {stamp(x.end)} 截止</small>
    <h3>{x.title}</h3>
    {!post?<><small>{x.all?'六人同意':'四票通过'} · {Object.keys(x.votes).length} / 6 已投</small>
     {x.options.map((opt,i)=>{
      const n=Object.values(x.votes).filter(v=>v===i).length
      return <button key={i} type="button" className="jy-vote" disabled={busy||!!closed||x.votes[me]!=null} style={{'--tally':n/6*100+'%'}} onClick={()=>send({action:'vote',entry:x.id,choice:i})}>
       <span>{x.votes[me]===i?'✓ ':''}{opt}</span><b>{n} 票</b>
      </button>
     })}</>:<>
     <strong>赏银 {x.amount} 两</strong>
     {Object.entries(x.proofs).map(([i,v])=><div key={i} className="jy-proof">
      <small>{hero(i)} · {stamp(v.at)}</small><p>{v.body}</p>
      {!closed&&x.author===me&&<button className="btn line" disabled={busy} onClick={()=>confirm('将 '+x.amount+' 两发给'+hero(i)+'？')&&send({action:'pay',winner:Number(i),entry:x.id})}>验收并发赏</button>}
     </div>)}
     {!closed&&x.author!==me&&<form onSubmit={async e=>{
      e.preventDefault();const form=e.currentTarget
      if(await send({action:'proof',entry:x.id,body:new FormData(form).get('proof')}))form.reset()
     }}>
      <textarea aria-label="完成凭证" name="proof" required maxLength={180} placeholder="写下经过、记录或见证人"/>
      <button disabled={busy} className="btn line">{x.proofs[me]?'更新凭证':'递交凭证'}</button>
     </form>}
    </>}
    {closed&&<p role="status">{x.result||'已截止，待同步结算'}</p>}
   </article>
  })}
 </>
}
function Journey({s,me,send,busy,year,go}){
 return <>
  <button className="jy-link" onClick={()=>go('work','raid')}><Swords/>梁山聚义 · 原有义帖与组队<ChevronRight/></button>
  <p>每役每年可赴一次。六人各留一策，多数定计，平票分兵。功成每人得 80 两、30 修为及纪念称号。</p>
  {campaigns.map(([title,story,a,b,award],index)=>{
   const j=s.assembly?.journeys[year+'-'+index],choices=j?.choices||{},ids=Object.keys(choices)
   return <article key={title}>
    <small>{award} · {ids.length} / 6 人</small><h3>{title}</h3><p>{story}</p>
    <progress value={ids.length} max="6" aria-label={title+'进度'}/>
    {ids.map(i=><small key={i}>{hero(i)} · {[a,b][choices[i]]}　</small>)}
    {j?.result?<p>{j.result}</p>:choices[me]==null?<div className="jy-two">{[a,b].map((t,choice)=><button disabled={busy} key={t} className="btn line" onClick={()=>send({action:'journey',index,choice})}>{t}</button>)}</div>:<p>锦囊已留，尚待 {6-ids.length} 位。</p>}
   </article>
  })}
 </>
}
function Records({s,year,go,merits}){
 const [y,select]=useState(year)
 const years=[...new Set([year,...s.events.map(e=>e.date.slice(0,4)),...s.articles.filter(x=>x.status==='published').map(a=>a.date.slice(0,4))])].sort().reverse()
 const book=annual(s,y)
 const all=Object.values(s.assembly?.journeys||{}).filter(j=>j.end)
 const ranks=s.players.map(p=>{
  const build=Object.values(s.guild||{}).reduce((n,b)=>n+(b.by?.[p.id]||0),0)
  const important=book.timeline.filter(e=>e.cast.includes(p.id)&&['议事','聚义','共赴','诗会','悬赏','成就','助阵'].includes(e.type))
  const count=s.events.filter(e=>['共赴','聚义','悬赏','诗会','议事','助阵'].includes(e.type)&&e.cast.includes(p.id)).length
  return {p,build,important,count}
 }).sort((a,b)=>b.count-a.count||b.build-a.build)
 return <>
  <div className="jy-line"><select aria-label="年份" value={y} onChange={e=>select(e.target.value)}>{years.map(t=><option key={t}>{t}</option>)}</select>
   <button className="jy-link" onClick={()=>go('history')}>史册 · 导出年卷<ChevronRight/></button>
  </div>
  {merits?<><p>六侠共赴 {all.length} 役 · 落成 {Object.values(s.guild||{}).filter(b=>b.finished).length} 处。以历年参与次数排序，同次看营造贡献。</p>
   {ranks.map(({p,build,count,important})=><article key={p.id}>
    <Plate className="jy-stamp" src={panelArt('seal-'+p.id)} sizes="66px" alt="功绩印章"/>
    <h3>{hero(p.id)}</h3><p>累计参与 {count} 次 · 共赴 {all.filter(x=>x.choices[p.id]!=null).length} 役<br/>营造折银 {build} 两 · 侠义 {p.honor||0}</p>
    <small>{y} 年 · 参与 {important.length} 次 · 新增营造 {p.annualBuild?.[y]||0} 两</small>
    <p>{p.titles.join(' · ')||'尚未获称号'}</p>
    {important.slice(0,2).map((x,i)=><small key={i}>{x.date}　{x.text}<br/></small>)}
   </article>)}</>:<>
    <h3>{book.title}</h3>
    {book.timeline.map((e,i)=><article key={i}>
     {e.plate&&<Plate src={panelArt(e.plate)} sizes="100px" className="jy-stamp" alt=""/>}
     <small>{e.date} · {e.type}</small><p>{e.text}</p>
     <small>{e.cast.map(hero).join('、')}{e.award&&' · '+e.award}</small>
     {e.article&&<button className="jy-link" onClick={()=>go('read',e.article)}>读原文<ChevronRight/></button>}
    </article>)}
   </>}
 </>
}
export default function Council(ctx){
 const {s,p,me,run,now,go}=ctx,[tab,set]=useState(0),[busy,wait]=useState(false),lock=useRef(false)
 const year=day(now).slice(0,4),a=s.assembly
 const count=k=>(a?.[k]||[]).filter(x=>!x.result&&x.end>now).length
 const last=s.events.find(e=>['聚义','议事','共赴','悬赏','诗会','成就'].includes(e.type))
 const goto=i=>{set(i);document.querySelector('.council .content')?.scrollTo(0,0)}
 async function send(q){
  if(lock.current)return false
  lock.current=true;wait(true)
  try{
   const r=await run({...q,type:'assembly',sequence:p.sequence})
   if(!r)await run({type:'sync'})
   return !!r?.s
  }finally{lock.current=false;wait(false)}
 }
 return <div className="jy">
  <header className="jy-cover">
   <Plate key={tab} priority preview src={panelArt(pages[tab][1])} alt="" sizes="(max-width:760px) 100vw, 740px"/>
   <div><small>虚假的鳗 · 总舵</small><h2>{tab?pages[tab][0]+'堂':'六侠聚义堂'}</h2>
   <span>{tab?'现银 '+p.silver+' 两':'天下英雄虽各一方，今朝聚义共此江湖。'}</span></div>
  </header>
  <div className="jy-menu">{pages.map(([t,,Icon],i)=><button key={t} aria-pressed={i===tab} onClick={()=>goto(i)}><Icon/>{t}</button>)}</div>
  <div className="jy-page">
   {!tab&&<>
    <h3><Users/>六侠席位</h3>
    <div className="jy-seats">{s.players.map(x=><button key={x.id} onClick={()=>go('hero',x.id)}>
     <Face id={x.id}/><b>{hero(x.id)}</b>
     <small>{x.job?'执行委托':x.trip?'赴'+cities[x.trip.to].name:x.waiting?'候同门':cities[x.city].name}</small>
    </button>)}</div>
    <div className="jy-two">{[[1,'聚义议事',count('polls')+' 帖待议'],[2,'江湖任务',campaigns.filter((_,i)=>a?.journeys[year+'-'+i]?.choices[me]==null).length+' 役可赴']].map(([i,t,sub])=>
     <button key={t} className="jy-panel" onClick={()=>goto(i)}><Plate src={panelArt(pages[i][1])} sizes="265px" alt=""/><span>{t}<small>{sub}</small></span></button>)}</div>
    <button className="jy-link" onClick={()=>goto(3)}><Coins/>悬赏榜 · {count('bounties')} 项待领<ChevronRight/></button>
    <button className="jy-link" onClick={()=>go('build')}><Castle/>门派共建<ChevronRight/></button>
    <button className="jy-link" onClick={()=>go('work','raid')}><Swords/>梁山义帖 · 接旧任务<ChevronRight/></button>
    <article><button className="jy-link" onClick={()=>goto(5)}><BookOpen/>聚义纪事<ChevronRight/></button>
     <p>{last?last.date+'　'+last.text:'尚无纪事。发一封议帖，定下首次聚会。'}</p>
    </article>
   </>}
   {[1,3].includes(tab)&&<Entries key={tab} post={tab===3} {...{s,now,me,busy,send}}/>}
   {tab===2&&<Journey {...{s,me,busy,send,year,go}}/>}
   {tab>=4&&<Records {...{s,year,go}} merits={tab===4}/>}
  </div>
 </div>
}
