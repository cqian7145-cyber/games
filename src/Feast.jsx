import {Qinghe} from './Qinghe'
import {wardrobe} from './wardrobe.js'
import {Plate} from './Plate'
import React,{useState,useEffect,useRef} from 'react'
import {ChevronLeft,Volume2,VolumeX,X,ScrollText,Feather,Users,Coins,ChevronRight} from 'lucide-react'
import {heroes,day} from './lore'
import {sound,unlockAudio} from './inn-audio'
import {styles,wines,menu,price,dues,cupAvailable} from './economy'
const image=(tile)=>{
 const path='/paint-'+tile+'.webp'
 return window.MM?.[path]||path
}
const face=i=>i===6?wardrobe('qinghe'):image('feast-face'+i)
const item=i=>image(i<8?'feast-jar'+i:'feast-dish'+(i-8))
const ware=i=>image('feast-jar'+i)
const titles=['美酒','黔菜','川菜','江南']
const modes={self:'各付各账',host:'东道主请客',split:'平摊酒钱'}
const describe=o=>o.items.map(i=>menu[i][0]).join('、')
const friend=id=>heroes[id].name
const date=t=>day(t)+' '+new Date(t+28800000).toISOString().slice(11,16)
const verses=['人生得意须尽欢，莫使金樽空对月。','一剑平生意，今宵付酒香。','算尽千山路，偏留一盏灯。','长风吹不散，杯底故人心。','桃花又落三千片，且为春风醉一回。','九月清辉在，一杯照旧年。']
function Menu({items,set,tab,change,bill,pay,p,s,me,busy,submit}){
 const sum=price(items),due=dues({items,bill,host:me},me),hasWine=items.some(i=>i<8)
 const blocked=!items.length||due>p.silver||bill==='split'&&(!hasWine||!!s.feast.pending)
 return <>
  <div className="feast-tabs">{titles.map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>change(i)}>{t}</button>)}</div>
  <div className="menu-scroll">{menu.map(([name,cost,verse,author,taste],i)=>{
   if(i<8?tab!==0:tab!==1+Math.floor((i-8)/6))return null
   const number=items.filter(x=>x===i).length
   const locked=i===7&&!s.gathered
   return <div key={i} className="menu-row">
    <Plate alt="" sizes="94px" loading="lazy" src={item(i)}/>
    <div><b>{name}</b>　{cost} 两
     {taste&&<small>{taste}</small>}{locked&&<small>六侠齐聚筑城后启封</small>}
    </div>
    {i<8?<button className="choose-wine" aria-label={'选酒 '+name} aria-pressed={!!number} disabled={locked||!hasWine&&items.length===12} onClick={()=>set(number?items.filter(x=>x!==i):[i,...items.filter(x=>x>=8)])}>{number?'已选':'选酒'}</button>:
     <div className="portion"><button aria-label={'减一份'+name} disabled={!number} onClick={()=>set(items.filter((_,j)=>j!==items.indexOf(i)))}>−</button>{number}<button aria-label={'加一份'+name} disabled={items.length>=12} onClick={()=>set([...items,i])}>＋</button></div>}
    {number>0&&verse&&<small className="wine-quote">{verse}<br/>{author}</small>}
   </div>
  })}</div>
  <div className="bill-footer">
   <div className="between"><span>现银 {p.silver} 两</span><select aria-label="付账方式" value={bill} onChange={e=>pay(e.target.value)}>{Object.entries(modes).map(([k,m])=><option key={k} value={k}>{m}</option>)}</select></div>
   <small>{bill==='split'?s.feast.pending?'另有一单待确认':!hasWine?'须先选酒，菜钱由点单者承担':'六人签单后扣款，菜钱自付。你付 '+due+' 两。':bill==='host'?'你请客，一坛六杯，六侠各饮一次。':'各点各的酒菜，一坛独饮一次。每单至多十二样。'}</small>
   <details><summary>本单 {items.length} 样 · {sum} 两</summary><small>{items.length?describe({items}):'尚未点单'}</small></details>
   <div className="feast-actions"><button onClick={()=>set([])} disabled={busy}>重选</button><button className="inn-btn red" disabled={busy||blocked} onClick={submit}>{busy?'记账中…':p.silver<due?'银两不足':(bill==='split'?'请六侠签单':'确认点单')+' · '+sum+' 两'}</button></div>
  </div>
 </>
}
function Docket({f,send,me,busy,open,now}){
 const {pending,orders}=f
 return <div className="menu-scroll seated">
  {pending&&<section><b>六侠平摊 · 已签 {pending.agreed.length} / 6</b>
   <p>{friend(pending.host)} 所点 · {describe(pending)}</p>
   <small>共计 {price(pending.items)} 两 · 你付 {dues(pending,me)} 两。六人全部签名后扣款，余数依席位顺序分摊。</small>
   <div className="feast-actions">
    <button disabled={busy} onClick={()=>send({type:'signBill',order:pending.id,accept:false})}>撤销此单</button>
    {!pending.agreed.includes(me)&&<button className="inn-btn" disabled={busy} onClick={()=>send({type:'signBill',order:pending.id,accept:true})}>确认平摊</button>}
   </div>
  </section>}
  {!orders.some(o=>o.host===me||o.bill!=='self')&&<button className="inn-btn" onClick={()=>open('menu')}>点酒上菜</button>}
  {orders.filter(o=>o.host===me||o.bill!=='self').map(o=>{
   const invite=o.request
   return <section key={o.id}><b>{friend(o.host)} · {modes[o.bill]}</b>
    <small>{date(o.at)} · 共 {price(o.items)} 两 · 你付 {dues(o,me)} 两</small>
    <p>{describe(o)}</p>
    {invite&&now-invite.at<120000&&<small>{friend(invite.id)}邀{styles[invite.style]} · 已应邀 {invite.ready.length} / {invite.members.length}</small>}
    <div className="feast-actions">
     {cupAvailable(o,me)&&<button className="inn-btn red" onClick={()=>open('cup',o.id)}>举杯</button>}
     {me===o.host&&<button disabled={busy} onClick={()=>{if(confirm('撤下本席酒菜？尚未饮用的酒也会一同撤下，不退银两。'))send({type:'clearDish',order:o.id})}}>撤席</button>}
    </div>
   </section>
  })}
 </div>
}
function ToastChoice({f,me,send,selected,choose,now,busy,open}){
 const [style,pick]=useState(0),[to,target]=useState((me+1)%6)
 const available=f.orders.filter(o=>cupAvailable(o,me))
 const order=available.find(o=>o.id===selected)||available[0]
 if(!order)return <><p>杯中尚空。先挑一坛合意的酒吧。</p><button className="inn-btn red" onClick={()=>open('menu')}>点酒</button></>
 const wine=order.items.find(i=>i<8),ask=order.request&&now-order.request.at<120000?order.request:null
 const accept=ask?.members.includes(me)&&!ask.ready.includes(me)
 const share=style===4||style===1
 const alone=order.bill==='self'&&share
 return <div className="menu-scroll pour-choice">
  <select aria-label="选用酒坛" value={order.id} onChange={e=>choose(e.target.value)}>{available.map((o,i)=><option key={o.id} value={o.id}>{i+1} · {wines[o.items.find(x=>x<8)][0]} · {friend(o.host)} · {modes[o.bill]}</option>)}</select>
  <Plate src={item(wine)} alt={menu[wine][0]}/><p>{wines[wine][2]}</p>
  {ask?<p>{friend(ask.id)}相邀 · {styles[ask.style]}<br/>{ask.ready.length} / {ask.members.length} 人应邀 · 余 {Math.ceil((120000-now+ask.at)/1000)} 秒</p>:<>
   <div className="feast-tabs">{styles.map((v,i)=><button key={i} aria-pressed={i===style} onClick={()=>pick(i)}>{v}</button>)}</div>
   {style>0&&style<4&&<select aria-label="敬酒对象" value={to} onChange={e=>target(+e.target.value)}>{heroes.filter(h=>h.id!==me).map(h=><option key={h.id} value={h.id}>{h.name}</option>)}</select>}
   <small>{alone?'请使用东道主或平摊的酒坛。':share?'对方需在两分钟内应邀，届时一同饮下。':'饮用一杯，酒钱已付。'}</small>
  </>}
  <button className="inn-btn red" disabled={busy||(ask?!accept:alone)} onClick={()=>send({type:'drink',order:order.id,style:ask?ask.style:style,to:ask?ask.id:to})}>{ask?accept?'应邀共饮':'静候同席':share?'邀约共饮':'斟酒 · '+styles[style]}</button>
 </div>
}
function Poem({f,send,busy}){
 const [body,write]=useState('')
 return <div className="menu-scroll seated">
  <textarea aria-label="题诗" placeholder="留一首诗，或写给下一位进楼的故人……" maxLength={160} value={body} onChange={e=>write(e.target.value)}/>
  <button className="inn-btn red" disabled={busy||!body.trim()} onClick={async()=>{if(await send({type:'poem',body}))write('')}}>题于诗壁 · 六侠可见</button>
  {f.poems.map(v=><section key={v.id}><p>{v.body}</p><small>{friend(v.by)} · {date(v.at)}</small></section>)}
 </div>
}
function Invite({me,seen,now,busy,send}){
 const [sent,done]=useState([])
 return <div className="menu-scroll seated"><small>以飞鸽传书相邀，故人登录后可见。</small>{heroes.filter(h=>h.id!==me).map(h=><section className="between" key={h.id}><Plate src={face(h.id)} alt=""/><div>{h.name}<small>{now-(seen[h.id]||0)<48000?'楼中':'未入席'}</small></div>
  <button className="choose-wine" disabled={busy||sent.includes(h.id)} onClick={async()=>{if(await send({type:'letter',to:h.id,body:'临江雅座，温酒一壶。若得片刻闲，来醉仙楼叙叙旧吧。',silver:0,gift:'',nonce:'invite-'+me+'-'+Date.now()}))done([...sent,h.id])}}>{sent.includes(h.id)?'已寄':'寄请帖'}</button>
 </section>)}</div>
}

export default function Feast({s,p,me,now,run,go,seen,reset,Scenery,muted,mute,play,dusk}){
 const f=s.feast
 const [page,setPage]=useState(''),[items,set]=useState([]),[tab,change]=useState(0),[bill,pay]=useState('self')
 const [busy,wait]=useState(false),[selected,choose]=useState(''),[ritual,animate]=useState(null),[quote,say]=useState('')
 const last=useRef(f.cup?.at),served=useRef(f.round)
 const clock=Math.floor(now/3600000+8),late=clock%24>=22||clock%24<6,rain=clock%3!==0
 const npc=6+Math.floor(clock/4)%2
 const invite=f.orders.find(o=>o.request?.members.includes(me)&&!o.request.ready.includes(me)&&now-o.request.at<120000)
 const orders=f.orders.filter(o=>o.host===me||o.bill!=='self')
 const top=orders[0],wine=ritual?.wine??orders.flatMap(o=>o.items).find(i=>i<8)
 const [servingPage,turn]=useState(0)
 const courses=orders.flatMap(o=>o.items.map((k,i)=>({k,id:o.id+'-'+i}))).filter(v=>v.k>=8)
 const spreads=Math.max(1,Math.ceil(courses.length/6)),spread=servingPage%spreads
 const plates=courses.slice(spread*6,spread*6+6)
 useEffect(()=>turn(0),[top?.id])
 function open(k,order){setPage(k);choose(order||'');if(k==='menu')change(0)}
 useEffect(()=>{
  if(!page)return
  const escape=e=>{if(e.key==='Escape'){e.stopPropagation();open('')}}
  window.addEventListener('keydown',escape,true)
  return ()=>window.removeEventListener('keydown',escape,true)
 },[page])
 useEffect(()=>{
  if(f.round!==served.current){
   served.current=f.round
   if(!muted&&(top?.at??0)>=now-6000)sound('serve')
  }
 },[f.round])
 useEffect(()=>{
  if(!f.cup||f.cup.at===last.current)return
  last.current=f.cup.at
  if(f.cup.id===me||f.cup.members?.includes(me)){
   open('');animate(f.cup);say('')
  }
 },[f.cup?.at])
 function finish(){say(wines[ritual.wine][2]);animate(null)}
 useEffect(()=>{
  if(!ritual)return
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches
  const timers=[setTimeout(finish,still?250:5300)]
  if(!muted&&!still){
   timers.push(setTimeout(()=>sound('pour'),700),setTimeout(()=>sound('chime'),4450))
  }
  return ()=>timers.forEach(clearTimeout)
 },[ritual,muted])
 async function send(q){
  if(busy)return
  if(!muted)unlockAudio()
  wait(true)
  try{
   const result=await run({...q,sequence:p.sequence})
   if(result&&['signBill','order','drink'].includes(q.type)){
    if(q.type==='order')set([])
    say('');open('')
   }
   return result
  }finally{wait(false)}
 }
 const common={f,me,p,s,now,busy,send,open}
 const line=quote||(wine!=null?wines[wine][4]:npc===6?(rain?'江上起了薄雾。客官是等故人，还是独饮这一轮明月？':'月色正好。小楼新温了一坛桂花酿，可要尝尝？'):late?'更深了，厨房还留了一碗热腾腾的花溪牛肉粉。':rain?'雨急，先来盏竹叶青？我再说说镖局那桩趣事。':'听说马师北伐归来，衣袖里还藏着一枝桃花。')
 const cheer=f.cup&&f.cup.id!==me&&!f.cup.members?.includes(me)&&now-f.cup.at<6000&&[2,3].includes(f.cup.style)?f.cup:null
 const mode=ritual?' drinking':''
 return <div className={'inn feast'+mode} style={{'--dusk':dusk,'--liquid':wines[wine]?.[5]||'#ffd080'}}>
  <Scenery/>
  {rain&&<div className="river-rain" aria-hidden="true"/>}
  <div className="inn-tools">
   <button className="inn-icon" aria-label="关闭" onClick={()=>reset()}><ChevronLeft/></button>
   <button className="coin-label" aria-label="银两账簿" onClick={()=>go('work','ledger')}><Coins/>{p.silver} 两</button>
   <button className="inn-icon" aria-label={muted?'开启音效':'关闭音效'} onClick={()=>{if(muted){unlockAudio();sound('chime')}localStorage.setItem('quiet',muted?'0':'1');mute(!muted)}}>{muted?<VolumeX/>:<Volume2/>}</button>
  </div>
  <div className="river-suite" inert={page!==''}>
   <div className="river-scene" data-hero={me}>
    <div className="window-cloud" aria-hidden="true"/><header className="inn-heading"><h1><Plate alt="醉仙楼" src={image('inn-title')}/><b>鳗门</b></h1><div>临江雅座 · {late?'夜深':'月夜'} · {rain?'微雨':'风清'}</div></header>
    <div className="river-name"><b>{friend(me)}</b><em>六侠</em></div>
    <div className="hostess" key={npc+'-'+f.round}><Plate src={face(npc)} alt={npc===6?'青禾':'桃夭'}/>{top&&<Plate className="serving" src={item(top.items[0])} alt=""/>}</div>
    <div className="river-hero"><Plate src={face(me)} alt={friend(me)+'正面立绘'}/></div>
    <div className="feast-board">
     <Plate className="board-wood" src={image('inn-table')} alt=""/>
     {plates.length<3&&<Plate className="poem-scroll" src={ware(11)} alt=""/>}
     {plates.map(({k,id},i)=><Plate key={id} className={'course dish'+i} style={{'--i':i}} src={item(k)} alt={menu[k][0]}/>)}
     {wine!=null&&<Plate key={top?.id+'-'+wine} className="served-wine" src={item(wine)} alt={wines[wine][0]}/>}
     <Plate className="goblet" src={image('feast-dish19')} alt="酒盏"/>
     <span className="inn-candle board-candle"><Plate src={image('inn-candle')} alt=""/><i/></span>
     {ritual&&<><Plate className="pour-pot" alt="" src={ware(8)}/><i className="wine-flow"/></>}
    </div>
    {spreads>1&&!ritual&&<button className="turn-dish" onClick={()=>turn(spread+1)}>换盘 {spread+1} / {spreads} ›</button>}
    {ritual&&<Plate className="raised-hand" src={ware(10)} alt="举杯"/>}
    <div className="river-verse">{ritual?styles[ritual.style]+' · '+wines[ritual.wine][0]:verses[me]}</div>
   </div>
   <div className="river-dock">
    <button className="host-line" onClick={()=>npc===6?open('qinghe'):say(quote?'':npc===6?'且将新火试新茶，诗酒趁年华。客官也来题一笺？':'听说那位白发少侠，每回都替九月留一盏。')}><b>{npc===6?'青禾':'桃夭'}</b><span>{line}</span></button>
    {ritual?<div className="ritual-controls"><span>{wines[wine][2]}</span><small>{wines[wine][3]}</small><button className="inn-btn" onClick={finish}>跳过动画</button></div>:<>
     <button className="table-ticket" onClick={()=>open(invite?'cup':'table',invite?.id)}><ScrollText/>{invite?'应邀共饮':f.pending?'待签酒单 · '+f.pending.agreed.length+' / 6':'桌上酒菜 · '+orders.length+' 单'}<span>共 {orders.reduce((sum,o)=>sum+price(o.items),0)} 两</span><ChevronRight/></button>
     <div className="river-buttons">
      <button className="inn-btn" onClick={()=>open('menu')}>点酒</button>
      <button className="inn-btn" onClick={()=>{open('menu');change(1)}}>点菜</button>
      <button className="inn-btn red" onClick={()=>open('cup',invite?.id)}>举杯</button>
      <button className="inn-btn" onClick={play}>骰戏</button>
     </div>
     <div className="river-social">
      <button onClick={()=>open('qinghe')}>青禾私聊</button>
      <button onClick={()=>open('poem')}><Feather/>赋诗</button>
      <button onClick={()=>open('invite')}><Users/>邀友</button>
      <button onClick={()=>go('work','escort')}><Coins/>江湖营生</button>
     </div></>}
   </div>
  </div>
  {cheer&&<div className="inn-cheers" key={cheer.at}><Plate src={face(cheer.id)} alt=""/><div>{friend(cheer.id)} · {styles[cheer.style]} {friend(cheer.to)}<br/>{wines[cheer.wine][2]}</div></div>}
  {page&&<div className="feast-veil" onClick={e=>{if(e.target===e.currentTarget)open('')}}>
   <section className="feast-panel" role="dialog" aria-label="临江雅座">
    <header><h2>{{qinghe:'临窗私语',menu:'酒菜谱',cup:'斟酒 · 举杯',poem:'醉仙楼诗壁',invite:'飞鸽邀友',table:'桌上酒菜'}[page]}</h2><button aria-label="收起" className="inn-icon" onClick={()=>open('')}><X/></button></header>
    {page==='qinghe'&&<Qinghe key={p.id} {...{s,p}}/>}
    {page==='menu'&&<Menu {...{...common,items,set,tab,change,bill,pay,submit:()=>send({type:'order',bill,items})}}/>}
    {page==='table'&&<Docket {...common}/>}
    {page==='cup'&&<ToastChoice {...{...common,selected,choose}}/>}
    {page==='poem'&&<Poem {...common}/>}
    {page==='invite'&&<Invite {...common} seen={seen}/>}
   </section>
  </div>}
 </div>
}

