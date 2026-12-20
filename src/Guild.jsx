import {Plate} from './Plate'
import React,{useRef,useState} from 'react'
import {Landmark,Mail,Dices,Check,ChevronRight,ChevronLeft,ScrollText,Maximize2,Minimize2,BookOpen} from 'lucide-react'
import {heroes,day} from './lore'
import {buildings,supplies,stage,built} from './companions'
import {realms,thresholds,phases,couplets,units,num,balance,quote,siteInfo,record} from './homestead'

const han='一二三四五六七八九'
const realmName=i=>'第'+han[i-1]+'境'
const showPercent=n=>n>0&&n<.1?'<0.1%':n>99.9&&n<100?'>99.9%':n.toFixed(1)+'%'
const moment=time=>day(time)+' · '+new Date(time+28800000).toISOString().slice(11,16)
const art=tile=>{
 const path='/paint-dream-'+tile+'.webp'
 return window.MM?.[path]||path
}
const stock=Object.keys(supplies)
function LevelMark({n}){
 return <span className={'homestead-mark level-'+n} aria-label={realmName(n)}>
  <svg viewBox="0 0 48 28" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round">
   <path d="M1 24H47M3 26H45M4 22L12 13 17 17M32 16L38 10 46 21"/>
   {Array.from({length:[1,1,2,3,3][n-1]},(_,i)=><path key={i} transform={'translate(24 '+(20-i*6)+') scale('+(1-i*.15)+')'} d="M-8 3V-2H8V3M-14 -4Q-10 -1 0 -8Q10 -1 14 -4L11 -1H-11Z"/>)}
   {n>=2&&<path d="M4 24V17H14V24M34 24V17H44V24M2 15L9 11L16 15M32 15L39 11L46 15"/>}
   {n===5&&<path d="M2 12V6L8 3 14 6V11M34 11V6L40 3 46 6V12"/>}
  </svg>
  <span>{realmName(n)}</span>
 </span>
}
function Mist(){
 return <span className="valley-air" aria-hidden="true"><i/><i/><i/>{[0,1,2,3,4,5,6].map(i=><em key={i} style={{left:(7+i*13)+'%',animationDelay:-i*2.8+'s'}}/>)}</span>
}
function Valley({s,go,compact=false}){
 const lv=stage(s)
 return <button className={'dream-valley'+(compact?' compact':'')} onClick={()=>go(compact?'build':'eras')} aria-label={compact?'进入山河筑梦':'五境回望'}>
   <Plate priority preview sizes="(max-width:720px) 100vw, 850px" key={lv} className="valley-land" src={art('level'+lv)} alt={realms[lv-1][0]+'全景'}/>
   <Mist/>
   <span className="land-copy"><small>筑城总舵 · {realmName(lv)}</small>
    <strong>虚假的鳗</strong>
    <span>{realms[lv-1][0]}</span>
   </span>
   <span className="land-action">{compact?'山河筑梦':'五境回望'} <ChevronRight/></span>
  </button>
}
export function Headquarters({s,go}){
 const complete=buildings.filter(b=>built(s,b.key)).length
 return <><Valley {...{s,go}} compact/>
  <div className="halls">
   <button onClick={()=>go('build')}><Landmark/>门派共建<small>落成 {complete} / 9</small></button>
   <button onClick={()=>go('inbox')}><Mail/>飞鸽传书<small>尺素往来</small></button>
   <button onClick={()=>go('dice')}><Dices/>五骰酒令<small>醉仙楼</small></button>
  </div></>
}
function Realms({s}){
 const {done,level}=record(s)
 const [n,show]=useState(level),[zoom,expand]=useState(false)
 const date=done[thresholds[n-1]-1]
 const achieved=n<=level
 const [title,verse]=realms[n-1]
 return <div className="dream-realms">
  <div className={'dream-painting'+(zoom?' closer':'')}>
   <div className="scroll-land"><Plate sizes="(max-width:600px) 190vw, 1024px" key={n} src={art('level'+n)} alt={title+'全景'}/></div>
   <button aria-label={zoom?'还原全景':'放大画卷'} onClick={()=>expand(!zoom)}>{zoom?<Minimize2/>:<Maximize2/>}</button>
  </div>
  <div className="dream-eras">{realms.map(([r],i)=><button key={r} aria-pressed={n===i+1} className={i<level?'reached':''} onClick={()=>show(i+1)}>
   <LevelMark n={i+1}/><span>{i<level?i===level-1?'当下':'旧景':'预览'}</span>
  </button>)}</div>
  <div className="era-caption"><button disabled={n===1} aria-label="上一境" onClick={()=>show(n-1)}><ChevronLeft/></button>
   <div><small>{realmName(n)} · {achieved?n===level?'当下':'旧景':'未来预览'}</small><h2>{title}</h2></div>
   <button disabled={n===5} aria-label="下一境" onClick={()=>show(n+1)}><ChevronRight/></button>
  </div>
  <p>{verse}</p>
  <small className="era-time">{!achieved?'落成 '+thresholds[n-1]+' 处后入境 · 还差 '+(thresholds[n-1]-done.length)+' 处':date?moment(s.guild[date.key].finished)+'　'+date.name+'落成':'丙午年 · 六侠于筑城结义'}</small>
 </div>
}
function Meter({percent,preview=percent}){
 return <span className="site-meter" role="progressbar" aria-label="已营造" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
  <i style={{width:preview+'%'}}/><b style={{width:percent+'%'}}/>
 </span>
}
function Material({kind}){
 return <Plate sizes="78px" alt="" src={art(kind)} className="material-icon"/>
}
function Purse({p,s,now,run}){
 const [busy,set]=useState(false)
 const collected=p.collected===day(now)
 async function claim(){
  if(collected||busy)return
  set(true)
  try{await run({type:'collect'})}finally{set(false)}
 }
 return <div className="dream-purse">
  <div className="dream-stock">{stock.map(k=><span key={k}>
   <Material kind={k}/><b>{num(balance(p,k))}</b><small>{supplies[k][0]}</small>
  </span>)}</div>
  <button className="jade-button" disabled={busy||collected} onClick={claim}>
   {collected?<><Check/>今日物资已领</>:busy?'正在领取…':'领取今日物资'}<span>木材 200 · 石料 200</span>
  </button>
 </div>
}
function SiteTile({b,s,go,index}){
 const {total,step,percent,finished}=siteInfo(s,b)
 return <button onClick={()=>go('site',b.key)} className={'site-tile at-'+step} aria-label={b.name+' · '+phases[step]}>
  <span className="site-sketch">
   <Plate sizes="(max-width: 700px) 47vw, 300px" loading={index<2?'eager':'lazy'} key={step} src={art(b.key+'-'+step)} alt={b.name+phases[step]}/>
   <span className="site-tab">{phases[step]}</span>
   {finished&&<span className="red-mark">落成</span>}
  </span>
  <span className="site-desc">
   <span><strong>{b.name}</strong><em>{total===0?'0%':finished?'100%':showPercent(percent)}</em></span>
   <Meter percent={percent}/>
   <small>{num(total)} / {num(b.cost)} 两</small>
  </span>
 </button>
}
function Home(props){
 const {s,go}=props,{done,level}=record(s)
 return <>
  <Valley {...{s,go}}/>
  <div className="home-body">
   <div className="home-left">
    <div className="next-era"><span>起于微末，志在山河。</span>
     <small>{level===5?'山庄大成，六侠同归':'再成 '+(thresholds[level]-done.length)+' 处 · '+realms[level][0]}</small>
    </div>
    <Purse {...props}/>
    <button className="stele-link" onClick={()=>go('merit')}><Landmark/>六侠功德碑 <ChevronRight/></button>
   </div>
   <div className="home-studios">
    <div className="site-heading"><h2>九处营造</h2><small>已落成 <b>{done.length}</b> / {buildings.length}</small></div>
    <div className="site-list">{buildings.map((b,i)=><SiteTile key={b.key} index={i} {...{s,go,b}}/>)}</div>
    <button className="dream-inline" onClick={()=>go('news')}><BookOpen/>春秋书院 · 查阅诏令<ChevronRight/></button>
   </div>
  </div>
 </>
}

function Merit({s,panel}){
 const [key,choose]=useState(panel.arg||'')
 const b=buildings.find(x=>x.key===key)
 const {totals,done}=record(s)
 const {finished,by}=b?siteInfo(s,b):{by:totals}
 const peak=Math.max(...by),total=by.reduce((sum,n)=>sum+n,0)
 return <div className="merit-page">
  <div className="merit-picker"><span>碑记</span>
   <select value={key} aria-label="功德碑范围" onChange={e=>choose(e.target.value)}>
    <option value="">总舵 · 九处合计</option>
    {buildings.map(b=><option key={b.key} value={b.key}>{b.name} · {phases[siteInfo(s,b).step]}</option>)}
   </select>
  </div>
  <div className="merit-stone">
   <Plate alt="" src={art('stele')}/>
   <div className="merit-carving" key={key}>
    <small>{b?finished?moment(finished)+' 落成':phases[siteInfo(s,b).step]:'丙午年 · 鳗门初立'}</small>
    <h2>{b?b.name+'碑记':'六侠功德碑'}</h2>
    <ol>{heroes.map(({name,id})=><li key={id}>
     <span>{name}</span>{peak>0&&by[id]===peak&&<em>{finished?'首功':'居首'}</em>}
     <b>{num(by[id])} 两</b>
    </li>)}</ol>
    <strong>共折银 {num(total)} 两</strong>
   </div>
  </div>
  <small>木材、石料均按捐献时折银计入。{!b&&'已落成 '+done.length+' 处。'}</small>
 </div>
}
function Site({b,s,p,go,run}){
 const {total,step,percent,finished,remaining}=siteInfo(s,b)
 const [preview,show]=useState(false),[kind,pick]=useState('silver')
 const [amount,change]=useState(()=>String(Math.min(500,remaining,p.silver)||''))
 const [busy,wait]=useState(false),[offering,fly]=useState(null)
 const scene=useRef(null)
 const {limit,valid,value,after,percent:estimate}=quote(s,p,b,kind,Number(amount))
 const [label,unit]=supplies[kind]
 function select(k){
  pick(k)
  const {limit}=quote(s,p,b,k,0)
  change(String(Math.min(k==='silver'?500:1,limit)||''))
 }
 async function donate(){
  if(busy||!valid)return
  wait(true)
  try{
   const result=await run({type:'donate',sequence:p.sequence,building:b.key,resource:kind,amount:Number(amount)})
   if(!result)return
   change('')
   fly({kind,id:Date.now()})
   scene.current?.closest('.content')?.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }finally{wait(false)}
 }
 const announcement=finished&&s.articles.find(a=>a.system&&a.published===finished&&a.title==='筑城总舵 · '+b.name+'落成')
 const peek=preview&&!finished
 return <>
  <div className="site-art" ref={scene}>
   <Plate priority preview sizes="(max-width:720px) 100vw, 850px" key={peek?'preview':step} src={art(b.key+'-'+(peek?3:step))} alt={b.name+(peek?'落成预览':phases[step])}/>
   <span className="site-tab">{peek?'落成预览':phases[step]}</span>
   {finished?<span className="red-mark">落成</span>:<button className="land-action" disabled={busy} aria-pressed={peek} onClick={()=>show(!peek)}>{peek?'回到工地':'预览落成'}</button>}
   {offering&&<div key={offering.id} className={'material-flight '+offering.kind} aria-hidden="true" onAnimationEnd={e=>{if(e.target===e.currentTarget)fly(null)}}>
    {[-1,0,1].map(i=><span key={i} style={{'--offset':i}}><Material kind={offering.kind}/></span>)}
   </div>}
  </div>
  <div className="site-body">
   <h2>{b.name}</h2><p className="site-poem">{couplets[b.key]}</p>
   <div className="site-count"><span>已筹 {num(total)} / {num(b.cost)} 两</span><b>{showPercent(percent)}</b></div>
   <Meter percent={percent} preview={peek?percent:estimate}/>
   {!finished&&!peek&&<div className="site-estimate" aria-live="polite">
    {valid?<><span>预计 {num(after)} / {num(b.cost)} 两</span><b>{showPercent(estimate)}</b></>:<span>还需折银 {num(remaining)} 两</span>}
   </div>}
   <div className="site-effect"><b>{finished?'已生效':'落成效果'}</b>{b.perk}</div>
   {!finished&&!peek&&<>
    <div className="site-resources">{stock.map(k=><button key={k} aria-pressed={kind===k} onClick={()=>select(k)} disabled={busy}>
     <Material kind={k}/>{supplies[k][0]}<small>{num(balance(p,k))}</small>
    </button>)}</div>
    <div className="gift-quantity"><span>本次出资<small>{kind==='silver'?'可捐 '+num(limit)+' 两':'每'+units[kind]+'折银 '+unit+' 两'}</small></span>
     <label><input aria-label="捐献数量" inputMode="numeric" type="number" min="1" max={limit} step="1" disabled={busy} value={amount} placeholder="0" onChange={e=>change(e.target.value)}/>{units[kind]}</label>
    </div>
    <div className="gift-presets">
     {(kind==='silver'?[100,500,1000]:[1,3,6]).map(n=><button key={n} disabled={busy||n>limit} aria-pressed={Number(amount)===n} onClick={()=>change(String(n))}>{n}</button>)}
     <button disabled={!limit||busy} onClick={()=>change(String(limit))}>全部</button>
    </div>
    {!valid&&(amount||!limit)&&<small className="site-warning">{!limit?(!balance(p,kind)?label+'不足，可改捐其他物资。':'剩余不足一'+units[kind]+'，可改捐银两。'):'请输入 1 至 '+num(limit)+' 之间的整数。'}</small>}
    <button className="jade-button site-give" onClick={donate} disabled={!valid||busy}>{busy?'正在营造…':valid?'添砖加瓦 · '+num(value)+' 两':'添砖加瓦'}</button>
   </>}
   {peek&&<button className="jade-button" onClick={()=>show(false)}>返回营造</button>}
   {finished&&<div className="site-finished">
    <small>{moment(finished)} · 六侠共建落成</small>
    {announcement&&<button className="jade-button" onClick={()=>go('read',announcement.id)}><ScrollText/>查阅落成诏令</button>}
    <button className="dream-inline" onClick={()=>go('eras')}>五境回望<ChevronRight/></button>
   </div>}
   <button className="stele-link" onClick={()=>go('merit',b.key)}><Landmark/>{b.name} · 六侠功德碑<ChevronRight/></button>
  </div>
 </>
}
export function Guild(props){
 const {panel,s}=props
 if(!s.guild)return <p>总舵尚未启用，请先更新联机服务。</p>
 if(panel.kind==='eras')return <Realms s={s}/>
 if(panel.kind==='merit')return <Merit {...props}/>
 if(panel.kind==='site'){
  const b=buildings.find(x=>x.key===panel.arg)
  if(b)return <Site {...props} b={b}/>
 }
 return <Home {...props}/>
}
