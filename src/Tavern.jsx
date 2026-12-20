import {Plate} from './Plate'
import Feast from './Feast'
import React,{useEffect,useState} from 'react'
import {Dices,Eye,EyeOff,Volume2,VolumeX,Users,X,ScrollText,Trophy,ChevronLeft,ChevronRight,Check} from 'lucide-react'
import {tableFor,seatName,turnKey,higher,matches,distinctions} from './companions'
import {heroes,cities} from './lore'
import {isLocal} from './data'
import {sound,unlockAudio} from './inn-audio'

const pips=[[],[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]]
// Facing the table, clockwise from the place nearest the window.
const places=[4,1,2,0,5,3]
const toasts=[
 '江湖路远，今日这一杯，敬满座故人。',
 '刀光剑影且搁下，今晚只论杯中高下。',
 '机关算尽，也算不出诸君下一手。干！',
 '我有一桩新奇事，待诸位坐齐了再讲。',
 '来时折了枝锦官桃花，正好拿来下酒。',
 '昨夜梦回初相见，醒来诸君都在。'
]
function art(n){
 const url='/paint-inn-'+n+'.webp'
 return window.MM?.[url]||url
}
function Die({value,hit,index}){
 return <i role="img" aria-label={value+' 点'} style={{'--die-index':index}} className={'die face-'+value+(hit?' match':'')}>{pips[value].map(n=><i key={n} style={{gridRow:Math.ceil(n/3),gridColumn:(n-1)%3+1}}/>)}</i>
}
function Hand({dice,face,display=false}){
 return <span className="hand" aria-hidden={display||undefined}>{dice.map((v,i)=><Die value={v} index={i} key={i} hit={face&&matches([v],face)}/>)}</span>
}
function Candle({extra=''}){
 return <span className={'inn-candle '+extra}><Plate alt="" src={art('candle')}/><i/></span>
}
function Steam(){
 return <span className="inn-vapor"><i/><i/><i/></span>
}
function Lanterns(){
 return <>{['left','right'].map(side=><div className={'inn-lamp '+side} key={side}><Plate alt="" src={art('lantern')}/></div>)}</>
}
function Scenery(){

 return <div className="inn-scenery" aria-hidden="true">
  <div className="inn-view"><Plate priority preview sizes="cover" alt="" src={art('night')}/><i/></div>
  <div className="inn-shade"/>
  <Plate className="inn-screen" alt="" src={art('screen')}/>
  <div className="inn-sill"><Plate alt="" src={art('wine')}/><Steam/></div>
  <Candle extra="hearth"/>
  <Lanterns/>
  {Array.from({length:14},(_,i)=><i className="inn-mote" key={i} style={{left:((i*43)%97)+'%',top:((i*29)%75+20)+'%',animationDelay:-i*.76+'s',animationDuration:6+i%6+'s'}}/>)}
 </div>
}
function seatsFor(t){
 const companions=t?.seats.filter(id=>id<0)??[]
 const line=places.slice()
 // Guests take only empty places and yield their place when a friend joins.
 for(const i of [0,5,1,4,2,3]){
  if(!companions.length)break
  if(!t.seats.includes(line[i]))line[i]=companions.shift()
 }
 return line
}
function status(id,me,t,seen,now){
 if(id<0)return '陪练'
 if(id===me)return '我'
 const here=now-(seen?.[id]||0)<45000
 if(t?.seats.includes(id))return here||isLocal()?'入席':'暂离'
 return here?'在楼':'候席'
}
function Place({id,pos,me,t,seen,now,show}){
 const state=status(id,me,t,seen,now)
 const active=t?.turn===id&&t.phase==='play'
 const joined=t?.seats.includes(id),lit=state!=='候席'&&state!=='暂离'
 const winner=t?.phase==='over'&&t.result.winner===id
 const label=seatName(id)
 return <button className={'inn-seat place'+pos+(lit?' lit':'')+(joined?' seated':'')+(active?' taking-turn':'')+(winner?' victorious':'')}
  aria-label={label+' · '+state+(active?' · 正在叫骰':'')} aria-pressed={joined||false} onClick={()=>show(id)}>
  <span className="inn-bust" key={id+'-'+state+'-'+!!joined}>
   <Plate src={art(id)} alt=""/>
  </span>
  <span className="inn-plaque"><i/>{label}{active&&<em>叫骰</em>}</span>
 </button>
}
function Table({t,me,seen,now,show,cover,roundKey}){
 const over=t?.phase==='over',playing=t?.phase==='play',last=t?.bids.at(-1)
 const phase=over?'opening':playing?(cover?'covered':'rolling'):'ready'
 return <div className={'inn-stage '+phase}>
  <div className="inn-board" aria-hidden="true">
   <Plate alt="" className="wood-table" src={art('table')}/>
   <Candle extra="table-light"/>
   <Steam/>
  </div>
  {seatsFor(t).map((id,pos)=><Place key={pos} {...{id,pos,me,t,seen,now,show}}/>)}
  <div className="inn-play" key={roundKey+'-'+phase}>
   <Plate className="inn-shaker" src={art('cup')} alt="龙纹骰盅"/>
   {!playing&&!over&&<Hand display dice={[2,4,1,5,6]}/>}
   {playing&&<div className="cup">{cover?<span>盅中藏骰</span>:<Hand dice={t.hands[me]}/>}</div>}
   {over&&<><div className="winning-hand"><Hand dice={t.hands[t.result.winner]} face={last.face}/></div>
    <div className="victory"><span>{seatName(t.result.winner)}</span><b>酒令<br/>魁首</b></div></>}
   {playing&&!cover&&<div key={t.bids.length} className="inn-call" aria-live="polite">
    {last?<><small>{seatName(last.id)} 叫</small><strong>{last.count} 个 <Die value={last.face}/></strong></>:<span>{t.turn===me?'请先叫骰':'请桌主叫骰'}</span>}
   </div>}
  </div>
 </div>
}
function Lobby({s,me,busy,act,cool}){
 const [bots,setBots]=useState(1)
 const opens=s.tables.filter(x=>x.phase==='waiting'&&x.seats.length<6&&!x.seats.includes(me))
 return <div className="inn-controls idle">
  {opens.map(x=><div className="join-table" key={x.id}>
   <Plate alt="" src={art(x.host)}/><span>{seatName(x.host)}的酒桌<small>{x.seats.length} / 6 席 · {cities[x.city].name}</small></span>
   <button className="inn-btn red" disabled={busy} onClick={()=>act('seat',{table:x.id})}>入座</button></div>)}
  <div className="inn-ruleline"><span>五骰酒令</span></div>
  <div className="inn-choose">
   <label>同桌酒客<select aria-label="陪练人数" value={bots} onChange={e=>setBots(+e.target.value)}>{[0,1,2,3,4,5].map(i=><option value={i} key={i}>{i?i+' 位陪练':'仅邀好友'}</option>)}</select></label>
   <button className="inn-btn" disabled={busy||cool} onClick={()=>act('raise')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><ellipse cx="12" cy="7" rx="10" ry="3"/><path d="M2 7Q4 17 12 17Q20 17 22 7M9 17L8 20H16L15 17"/></svg>举杯</button>
   <button className="inn-btn red" disabled={busy} onClick={()=>act('seat',{bots})}><Dices/>摆桌</button>
   <button className="inn-btn" disabled={busy} onClick={()=>act('seat',{bots:0})}><Users/>好友桌</button>
  </div>
 </div>
}
function Bids({table:t,act,busy}){
 const last=t.bids.at(-1),limit=t.seats.length*5
 const min=last?last.count+(last.face===6?1:0):1
 const [count,pick]=useState(Math.min(min,limit)),[face,choose]=useState(last?last.face%6+1:2)
 const valid=higher(last,count,face)
 return <>
 {min<=limit&&<div className="bid-controls">
   <select aria-label="叫骰数量" value={count} onChange={e=>{const n=+e.target.value;pick(n);if(!higher(last,n,face))choose(last.face+1)}}>
    {Array.from({length:limit-min+1},(_,i)=><option key={i} value={i+min}>{i+min} 个</option>)}
   </select>
   {[1,2,3,4,5,6].map(v=><button key={v} aria-label={'叫 '+v+' 点'} disabled={!higher(last,count,v)} aria-pressed={v===face} onClick={()=>choose(v)}><Die value={v}/></button>)}
  </div>}
 <div className="inn-actions">
  {min<=limit&&<button className="inn-btn red" disabled={busy||!valid} onClick={()=>act('bid',{count,face})}>叫骰 · {count} 个 {face}</button>}
  {last&&<button className="inn-btn" disabled={busy} onClick={()=>act('open')}>开盅</button>}
 </div>
 </>
}
function Reveal({t}){
 const last=t.bids.at(-1)
 return <div className="reveals">
  <b>{seatName(t.result.opener)}开盅 · {t.result.caught?'识破虚报':'叫骰成立'}</b>
  <small>{seatName(last.id)}叫 {last.count} 个 {last.face}，实得 {t.result.total} 个，{seatName(t.result.loser)}负</small>
  <div className="inn-hands">{t.seats.map((id,i)=><div key={id} className="between" style={{'--place-index':i}}>{seatName(id)}<Hand dice={t.hands[id]} face={last.face}/></div>)}</div>
 </div>
}
function Round({me,t,busy,act,now,cover,hide,show,cool}){
 const over=t.phase==='over',playing=t.phase==='play',host=t.host===me
 const mayLeave=!playing||now-t.updated>=120000
 return <div className="inn-controls">
 {playing&&<>
  <div className="inn-turn">
   <button onClick={()=>hide(!cover)}>{cover?<Eye/>:<EyeOff/>}{cover?'看骰':'盖盅'}</button>
   <b>{t.turn===me?'轮你叫骰':'等'+seatName(t.turn)+'出手'}</b>
   <button onClick={()=>show('log')}>记录 · {t.bids.length}</button>
  </div>
  {t.turn===me?<Bids key={turnKey(t)} table={t} {...{busy,act}}/>:<small>{isLocal()?'本机同桌可在设置中切换侠客。':'等候同桌叫骰…'}</small>}
 </>}
 {over&&<Reveal t={t}/>}
 {t.phase==='waiting'&&<><div className="inn-ruleline"><span>{t.seats.length} / 6 席</span></div>
  <small>好友可从任意城池的「酒馆」入座</small></>}
 <div className="inn-actions">
 {!playing&&(host?<button className="inn-btn red" disabled={busy||t.seats.length<2} onClick={()=>act('roll')}><Dices/>{over?'再来一局':t.seats.length<2?'等另一位少侠入座':'摇骰开局'}</button>:<span>等桌主 {seatName(t.host)} 摇骰。</span>)}
 {t.phase==='waiting'&&<button className="inn-btn" disabled={busy||cool} onClick={()=>act('raise')}>举杯</button>}
 {mayLeave&&<button className="inn-btn" disabled={busy} onClick={()=>act('leave')}>{host||playing?'散席':'离席'}</button>}
 {over&&<button className="inn-btn" onClick={()=>show('log')}>记录</button>}
 </div>
 {playing&&!mayLeave&&<small>第 {t.round} 局　·　两分钟无人行动可散席</small>}
 </div>
}
function Booklet({page,p,t,close}){
 const stats=p.dice
 return <div className="inn-book" role="dialog" aria-label={page==='rules'?'酒令规矩':page==='log'?'叫骰记录':'酒桌小传'}>
  <button className="inn-icon" aria-label="收起" onClick={close}><X/></button>
  {page==='rules'?<>
   <h2>酒令规矩</h2>
   <h3>入席</h3><p>不开局也可以举杯，楼内的故人会看到你的祝酒词。两至六人同桌。点「好友桌」等故人，也可选一至五位陪练后摆桌。开局每人摇五骰，只能看到自己的点数。</p>
   <h3>叫骰</h3><p>轮流猜全桌至少有几个某点数。下家须提高数量，或同数量提高点数。叫一点时只数一点，其余点数都把一点算作万能点。</p>
   <h3>开盅</h3><p>不信上家就开盅。实数少于叫数，叫骰者负，否则开盅者负。只记战绩，无赌注。</p>
   <h3>席灯</h3><p>{isLocal()?'单机版点亮当前侠客和入席的酒客。切换侠客可在同一台设备轮流玩。':'绿灯表示近 45 秒内在楼里，灰灯表示候席或暂离。'}点击名牌可翻看六侠立绘。</p>
  </>:page==='log'?<>
   <h2>叫骰记录</h2>
   {t?.bids.length?t.bids.map((b,i)=><div className="between" key={i}><span>第 {i+1} 手　{seatName(b.id)}</span><b>{b.count} 个 {b.face} 点</b></div>):<p>本局还未有人叫骰。</p>}
  </>:<>
   <h2>酒桌小传</h2>
   <p>{stats.games} 局 · {stats.wins} 胜 {stats.losses} 负<br/>识破 {stats.catches} 次　虚报胜 {stats.bluffs} 次</p>
   {distinctions.map(([title,hint])=><div className="between" key={title}><b>{title}</b><small>{p.titles.includes(title)?<><Check/> 已获得</>:hint}</small></div>)}
   <p>手中没有叫出的点数和万能点，仍叫骰获胜，记一次虚报胜。</p>
  </>}
 </div>
}
function Portrait({id,me,t,seen,now,close,show}){
 const guest=id<0,h=heroes[id]
 return <div className="inn-portrait" role="dialog" aria-label={seatName(id)+' · 酒中小像'}>
  <button className="inn-icon" aria-label="收起" onClick={close}><X/></button>
  {!guest&&<><button className="inn-prev" onClick={()=>show((id+5)%6)} aria-label="上一位"><ChevronLeft/></button>
  <button className="inn-next" onClick={()=>show((id+1)%6)} aria-label="下一位"><ChevronRight/></button></>}
  <Plate src={art(id)} alt={seatName(id)} key={id}/>
  <div>
   <small>{guest?'酒馆陪练':h.role}　·　{status(id,me,t,seen,now)}</small>
   <h2>{seatName(id)}</h2>
   <p>{guest?'客官，今日要试试手气么？':toasts[id]}</p>
  </div>
 </div>
}
export default function Tavern(ctx){
 const {s,p,me,now,run,seen,reset}=ctx
 const [gaming,play]=useState(false)
 const [busy,wait]=useState(false),[muted,mute]=useState(localStorage.getItem('quiet')==='1')
 const [page,show]=useState(null),[covered,setCovered]=useState('')
 const t=tableFor(s,me),roundKey=t?.id+'-'+t?.round
 const isOver=t?.phase==='over',playing=t?.phase==='play'
 const hour=((now/3600000)+8)%24
 const dusk=hour>=22?(hour-22)/2:hour<6?Math.min(1,(6-hour)/2):0
 const cheer=s.lastCup,relax=!t||t.phase==='waiting'
 const toast=relax&&cheer&&now>=cheer.at&&now-cheer.at<5300?cheer:null
 const cool=now-(s.cupTimes?.[me]||0)<5500
 const cover=covered===roundKey,hide=value=>setCovered(value?roundKey:'')
 useEffect(()=>{if(!muted&&toast)sound('chime')},[toast?.at])
 useEffect(()=>{if(!muted&&playing)sound('roll')},[roundKey])
 useEffect(()=>{if(!muted&&isOver)sound('open')},[isOver])
 useEffect(()=>{
  if(page===null)return
  const esc=e=>{if(e.key==='Escape'){e.stopPropagation();show(null)}}
  window.addEventListener('keydown',esc,true)
  return ()=>window.removeEventListener('keydown',esc,true)
 },[page])
 async function act(type,fields={}){
  if(busy)return
  wait(true)
  if(!muted)unlockAudio()
  try{await run({type,table:t?.id,turn:t&&turnKey(t),...fields})}finally{wait(false)}
 }
 const close=()=>show(null)
 const control={t,me,seen,now,show,cover,hide,roundKey,act,busy,cool}
 if(!p.dice)return <div className="inn-book">酒馆尚未开张，请先更新联机服务。<button className="inn-btn" onClick={()=>reset()}>返回</button></div>
 if(!gaming&&!t&&s.feast)return <Feast {...ctx} Scenery={Scenery} muted={muted} mute={mute} play={()=>play(true)} dusk={dusk}/>
 return <div className={'inn '+(t?.phase??'lobby')} style={{'--dusk':dusk}}>
  <Scenery/>
  <div className="inn-tools">
   <button aria-label={t?"关闭":"返回雅座"} className="inn-icon" onClick={()=>t?reset():play(false)}><ChevronLeft/></button>
   <button aria-label="酒令规矩" className="inn-icon" onClick={()=>show('rules')}><ScrollText/></button>
   <button aria-label="酒桌小传" className="inn-icon" onClick={()=>show('stats')}><Trophy/></button>
   <button className="inn-icon" aria-label={muted?'开启音效':'关闭音效'} onClick={()=>{if(muted){unlockAudio();sound('chime')}localStorage.setItem('quiet',muted?'0':'1');mute(!muted)}}>{muted?<VolumeX/>:<Volume2/>}</button>
  </div>
  <div className="inn-main" inert={page!==null}>
   <header className="inn-heading">
    <h1><Plate alt="醉仙楼" src={art('title')}/><b>鳗门</b></h1>
    <div>天下江湖千般远，醉仙楼中有故人。</div>
   </header>
   <Table {...control}/>
   {t?<Round key={roundKey} {...control}/>:<Lobby {...{s,me,act,busy,cool}}/>}
  </div>
  {toast&&<div key={toast.at} role="status" className="inn-cheers"><Plate src={art(cheer.id)} alt=""/><div><b>{seatName(cheer.id)} · 举杯</b><br/>{toasts[cheer.id]}</div></div>}
  {page!==null&&<div className="inn-overlay" onClick={e=>{if(e.target===e.currentTarget)close()}}>
   {typeof page==='number'?<Portrait {...{id:page,me,t,seen,now,close,show}}/>:<Booklet {...{page,p,t,close}}/>}
  </div>}
 </div>
}
