import React,{useEffect,useState,useRef} from 'react'
import {cast,drinks,suites,tracks,quote} from '../supabase/functions/manmen/qilou.js'
import {themes} from '../supabase/functions/manmen/assembly.js'
import {heroes,day} from './lore'
import {Plate,panelArt} from './Plate'
import {nightArt,prints} from './wardrobe.js'
import {art} from './qilou-tour.js'
import './salon.css'

const moods=['浅笑','嫣然一笑','含羞低眉','眨眼','惊讶','嗔怪','沉思','正色']
const expressions={talk:1,choice:3,call:1,wine:3,gift:2,news:7,story:6,jest:5,secret:4,garden:2,reserve:1,invite:2}
const portrait=(npc,i)=>npc===5?nightArt(npc,i):panelArt('face-'+npc+'-'+i)
export function Mood({npc,action,open}){
 const i=expressions[action]??0
 return <button onClick={open} className="salon-mood" aria-label={cast[npc].name+' · '+moods[i]+' · 看画册'}>
  <Plate priority sizes="52px" src={portrait(npc,i)} alt={moods[i]}/>
 </button>
}
export function Rendezvous({npc}){
 const [step,change]=useState(0)
 useEffect(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){change(1);return}
  const t=setTimeout(()=>change(1),1600)
  return ()=>clearTimeout(t)
 },[npc])
 return <Plate priority sizes="(max-width:700px) 90vw, 470px" src={panelArt((step?'seat-':'back-')+npc)} alt={cast[npc].name+(step?'临水回眸':'凭栏望月')}/>
}
export function Gallery({npc}){
 const [n,set]=useState(0)
 const pics=[...prints(npc),['临水回眸','seat-'+npc],['凭栏背影','back-'+npc],['赤足 · 花岸','toe-'+npc+'-0'],['赤足 · 汀石','toe-'+npc+'-1'],['足底 · 拾级','sole-'+npc+'-0'],['足底 · 小憩','sole-'+npc+'-1'],
  ...moods.map((t,j)=>[t,portrait(npc,j)]),
  ...(npc===5?['夜谈近像']:['夜谈近像','正面','侧影','背面','衣饰','设定全卷']).map((t,j)=>[t,nightArt(npc,['portrait','front','side','back','detail','sheet'][j])]),
  ...['倾听','开怀','羞怯','调笑','讶异','嗔怪','思量','含泪','行礼','敬酒','斟茶','侧耳','轻语','放歌','回眸','献艺'].map((t,j)=>['夜 · '+t,nightArt(npc,j)])]
 const [title,key]=pics[n]
 return <div className="salon-gallery">
  <Plate priority key={key} sizes="(max-width:600px) 90vw, 460px" alt={cast[npc].name+' · '+title} src={key.startsWith('/')?key:panelArt(key)}/>
  <div className="ql-actions">
   <button onClick={()=>set((n+pics.length-1)%pics.length)}>上一幅</button>
   <span>{title}　{n+1}/{pics.length}</span>
   <button onClick={()=>set((n+1)%pics.length)}>下一幅</button>
  </div>
  <div className="salon-strip">{pics.map(([label],i)=><button key={label} aria-pressed={n===i} onClick={()=>set(i)}>{label}</button>)}</div>
 </div>
}
export function Programme({npc,request,busy,booking}){
 const [song,pick]=useState(0),[room,select]=useState(npc),[drink,pour]=useState(0)
 const c=cast[npc],action=booking?'reserve':'requestSong',items=booking?[song,room,drink]:[song]
 return <div className="salon-programme">
  {booking&&<>
   <Plate className="salon-room" src={panelArt('suite-'+room)} priority preview alt={suites[room]}/>
   <div className="salon-strip">{suites.map((t,i)=><button key={t} aria-pressed={room===i} onClick={()=>select(i)}>{t}</button>)}</div>
   <small>即刻入席十五分钟 · 房费含一曲 88 两 · 会替换原席酒菜</small>
   <div className="salon-strip">{drinks.map(([t,cost],i)=><button key={t} aria-pressed={drink===i} onClick={()=>pour(i)}>{t} {cost} 两</button>)}</div>
  </>}
  <p>{c.name} · {c.art}</p>
  <div className="salon-strip">{tracks(npc).map((t,i)=><button key={t} aria-pressed={song===i} onClick={()=>pick(i)}>《{t}》</button>)}</div>
  <div className="ql-actions">
   <button className="ql-red" disabled={busy} onClick={()=>request(action,items)}>{booking?'订席':'点曲'} · {quote(npc,action,items).price} 两</button>
   {!booking&&<button disabled={busy} onClick={()=>request('concert')}>群芳献艺 · 88 两</button>}
  </div>
  {!booking&&<small>开演后六十息内，同门可在群芳大厅入场同赏。</small>}
 </div>
}
export function Poetry({s,p,run}){
 const [theme,pick]=useState(0),[body,set]=useState(''),[busy,lock]=useState(false)
 const entries=s.assembly?.poems||[]
 async function send(payload){
  if(busy)return
  lock(true)
  try{
   if(await run({type:'assembly',sequence:p.sequence,...payload})){
    if(payload.action==='verse')set('')
   }else await run({type:'sync'})
  }finally{lock(false)}
 }
 return <div className="salon-poetry">
  <div className="salon-strip">{themes.map(([title],i)=><button key={i} aria-pressed={i===theme} onClick={()=>pick(i)}>{title}</button>)}</div>
  <p>{themes[theme][1]}</p>
  <form onSubmit={e=>{e.preventDefault();send({action:'verse',body,theme})}}>
   <input aria-label="下联" required maxLength={48} value={body} placeholder="续写下联" onChange={e=>set(e.target.value)}/>
   <div className="ql-actions"><button className="ql-red" disabled={busy||!body.trim()}>留墨 · 六侠可见</button></div>
  </form>
  {entries.map(x=><article key={x.id}>
   <small>{heroes[x.author].name} · {day(x.at)} · {themes[x.theme][0]}</small>
   <p>{themes[x.theme][1]}，{x.body}</p>
   <button disabled={busy||x.author===p.id} aria-pressed={x.cheers.includes(p.id)} onClick={()=>send({action:'applaud',entry:x.id})}>{x.cheers.includes(p.id)?'已喝彩':'喝彩'} · {x.cheers.length}</button>
  </article>)}
 </div>
}
export function Theatre({show,now,cue,close}){
 const elapsed=Math.max(0,now-show.at),index=Math.min(5,Math.floor(elapsed/10000))
 const i=show.ensemble?index:show.npc
 const beat=Math.floor((elapsed%10000)/2000),phase=beat===0?'bow':beat===4?'smile':'perform'
 const c=cast[i],last=useRef(-1)
 const finished=elapsed>=60000
 useEffect(()=>{
  const part=Math.floor(elapsed/5000)
  if(!finished&&last.current!==part&&!document.hidden){
   last.current=part;cue(i,show.song)
  }
 },[elapsed,finished,i,cue,show.song])
 return <div className="salon-show" role="dialog" aria-label="同赏">
  <Plate className="ql-bg" src={art('scenes/performance-stage.webp')} priority preview sizes="cover" alt=""/>
  <h2>{show.ensemble?'秦淮六叠 · 第'+'一二三四五六'[index]+'折':c.art+'独演'}</h2>
  <div className={'ql-figure '+phase+' who-'+i}>
   {phase==='perform'&&[2,5].includes(i)?
    <Plate priority sizes="(max-width:700px) 90vw, 500px" src={panelArt('dance-'+i+'-'+Math.floor(elapsed/1500)%4)} alt={c.name+' · 踏月起舞'}/>:
    <Plate priority key={c.key+phase} src={art('characters/'+c.key+'/'+phase+'.webp')} sizes="(max-width:700px) 90vw, 580px" alt={c.name+' · '+c.art}/>}

   {[2,5].includes(i)&&phase==='perform'&&<div className="ql-ribbon"/>}
  </div>
  <div className="ql-actions"><span>{finished?'曲终 · 谢幕':c.name+' · '+tracks(i)[show.song]}</span>
   <button onClick={close}>离席</button>
  </div>
 </div>
}
