import React,{useState,useEffect,useRef} from 'react'
import {ChevronLeft,MessagesSquare,Gift,Shirt,ChevronRight,BookOpenText,Send,Flower2,Waves,HandHeart,Flame,Check} from 'lucide-react'
import {Plate} from './Plate'
import {cast,bondOf} from '../supabase/functions/manmen/qilou.js'
import {encounter,gestures,bathRooms,bridalRooms,silk} from '../supabase/functions/manmen/pavilion.js'
import {nightRequest} from './data'
import {nightArt,wardrobe} from './wardrobe'
import './pavilion.css'

const anchors=[[16,31],[29,24],[45,15],[63,27],[80,13],[88,36]]
const acts=['greet','smile','sit','tea','dry','comb','walk','invite','bathe']
const lines=['这一池花雨，比我昨夜弹的还密。','我等的是谁？你且看我眼里映着谁。','教你踩一回水上的拍子，可别躲呀。','我把下一句留白了，等你填。','茉莉才开。坐一会儿，下一盏正好。','听见扇骨响了么？这是我在唤你。']
const invitations=['你坐左边，水声就不会盖过我说话了。','这一池花瓣归你。你笑一下，就算回礼。','不许溅我一身水。除非你肯替我拭发。','屏外的诗留待明早。今夜只说给你听。','温度刚好。茶也留着，等你起身再喝。','我既开了这扇门，自然愿你多留一刻。']
function plate(id,props={}){
 return <Plate src={wardrobe(id)} alt="" {...props}/>
}
function portrait(i,n=0){
 return <Plate src={nightArt(i,n)} alt="" sizes="80px"/>
}
function Mist({water,lit}){
 return <div className={'yx-weather'+(lit?' glowing':'')} aria-hidden="true">
  {water&&<><div className="yx-fog"><i/><i/><i/></div><div className="yx-water"><i/><i/><i/></div></>}
  {Array.from({length:12},(_,j)=><i key={j} className="yx-petal" style={{left:(7+j*17)%100+'%',animationDelay:-j*2.77+'s',animationDuration:8+j%5+'s'}}/>)}
 </div>
}
function Company({s,p,run,now,open,blocked,openChat,closeChat}){
 const [turn,next]=useState(()=>Math.floor(Math.random()*90)),[step,advance]=useState(0)
 const [draft,type]=useState(''),[log,setLog]=useState([]),[busy,lock]=useState(false),[error,fail]=useState('')
 const [live,onAir]=useState(null),feed=useRef(null),waiting=useRef(false)
 const g=encounter(s,now,turn),tag=g.slot+'-'+turn
 useEffect(()=>{
  if(open||blocked)return
  const timer=setInterval(()=>{
   if(document.hidden)return
   advance(x=>(x+1)%4)
  },5500)
  return ()=>clearInterval(timer)
 },[open,blocked])
 useEffect(()=>{if(step===3&&!open)next(t=>(t+1)%900000)},[step])
 useEffect(()=>{setLog([]);fail('');onAir(null)},[tag])
 useEffect(()=>{if(feed.current)feed.current.scrollTop=feed.current.scrollHeight},[log,busy])
 async function join(e){
  e.preventDefault()
  const text=draft.trim()
  if(!text||waiting.current)return
  waiting.current=true;lock(true);fail('')
  try{
   const v=await nightRequest(s,p.id,{op:'circle',turn,npc:g.a,pair:g.key,slot:g.slot,text})
   if(!v?.lines)throw Error('请更新联机服务后再试')
   setLog(old=>[...old,[-1,text],[g.a,v.lines[0]],[g.b,v.lines[1]]].slice(-18))
   type('');onAir(v.live)
  }catch(err){fail(err.message)}finally{lock(false);waiting.current=false}
 }
 const second=step===1||step===2
 const speaker=second?g.b:g.a
 if(!open)return <button className="yx-whisper" onClick={openChat} aria-label="加入群芳闲谈">
  {portrait(speaker,second?3:1)}<span><b>{cast[speaker].name}　<small>{g.topic}</small></b>{g.lines[+second]}</span><ChevronRight/>
 </button>
 return <section className="yx-conversation" role="dialog" aria-label="群芳闲谈">
  <div className="yx-thread" ref={feed} role="log">
   <small>{g.topic} · {g.tie} · 信任 {g.trust}/10 {live===null?'':live?' · 联机':' · 本机台词'}</small>
   {[[g.a,g.lines[0]],[g.b,g.lines[1]],...log].map(([n,t],j)=><div key={j}>{n>=0&&portrait(n,1+j%4)}<p><b>{n===-1?'我':cast[n].name}</b>{t}</p></div>)}
   {busy&&<small>她们正商量着怎么答你…</small>}{error&&<p role="alert">{error}</p>}
  </div>
  <div className="yx-choices">
   <button disabled={busy} onClick={()=>{advance(0);next(t=>(t+1)%900000)}}>换个话题</button>
   {g.conflict&&<button disabled={busy} onClick={()=>run({type:'qilou',action:'mediate',sequence:p.sequence,npc:g.a,pair:g.key,slot:g.slot,items:[],total:0})}>劝和 · 各领半折</button>}
   <button onClick={closeChat}>收起</button>
  </div>
  <form onSubmit={join}><input aria-label="加入闲谈" maxLength={300} value={draft} onChange={e=>type(e.target.value)} placeholder="也说两句…"/><button aria-label="发言" disabled={busy||!draft.trim()}><Send size={18}/></button></form>
 </section>
}
function Figure({npc,dress,pose}){
 const state={dry:'dry',comb:'comb',sit:'sit',tea:'sit',bathe:'soak',invite:'sit'}[pose]
 const head=pose==='dry'||pose==='comb'
 const name=cast[npc].name
 return <div className={'yx-figure pose-'+pose+(head?' close-up':'')} key={npc+'-'+dress+'-'+pose}>
  {plate((state||['robe','silk'][dress])+'-'+npc,{alt:name+' · '+gestures[pose],priority:true,sizes:head?'440px':'(max-width:540px) 80vw, 440px'})}
  {pose==='tea'&&<span className="yx-pour">{plate('prop-15')}<i/></span>}
  {pose==='change'&&<><i className="yx-curtain"/><i className="yx-curtain right"/></>}
 </div>
}
export default function Pavilion({s,p,npc,select,now,run,close,chat,gifts,album,scene,travel,pose,act,dress,change,night,line,wishes,request,busy,modal}){
 const bridal=!!night,rooms=bridal?bridalRooms:bathRooms,pool=scene==='pool'
 const [panel,setPanel]=useState(''),[prop,swap]=useState(0),[focus,mark]=useState(false)
 const privateBath=scene==='spring'||scene==='scent'
 const [text,say]=useState('')
 const [speaking,talk]=useState(false)
 const company=panel==='chat',lock=bridal||scene==='spring'
 const scenery=scene==='gate'?[12,13]:scene==='mirror'||scene==='vanity'?[14,7]:scene==='yard'?[15,9]:privateBath?[0,1,2,3]:scene==='porch'?[12,13]:[8,9,10,11]
 function choose(i){
  select(i);act('greet');mark(true);say(lines[i]);setPanel('');talk(true)
 }
 function move(key){
  travel(key);swap(0);setPanel('');mark(false);say('');act(key==='yard'?'walk':key==='mirror'||key==='vanity'?'comb':key==='spring'||key==='scent'?'bathe':'idle')
 }
 function perform(key){
  if(key==='bathe'){move(bridal?'scent':'spring');say(invitations[npc])}
  else if(key==='change'){change();act('change');say(silk[npc]+(dress?' · 系带浴袍':' · 丝绸寝衣'))}
  else{act(key);say(({greet:lines[npc],smile:'她眉眼一弯，笑着望向你。',tea:'她斟了一盏茶，轻轻推到你手边。',walk:'她沿着廊下的灯影，放慢了脚步。',dry:'她拿起软巾，将发梢的水珠一点点拭净。',comb:'她从镜中望向你，玉梳停了半晌。',invite:'这边暖和，过来坐。',sit:'她在你身旁坐下，轻轻合起衣袖。'})[key])}
  mark(true);setPanel('');talk(true)
 }
 useEffect(()=>{if(!speaking)return;const t=setTimeout(()=>talk(false),2000);return ()=>clearTimeout(t)},[speaking,text])
 useEffect(()=>{if(!panel||modal)return
  function escape(e){if(e.key==='Escape'){e.stopImmediatePropagation();setPanel('')}}
  document.addEventListener('keydown',escape,true)
  return ()=>document.removeEventListener('keydown',escape,true)
 },[panel,modal])
 const c=cast[npc],bond=bondOf(p,npc)
 const visible=!pool||focus
 const water=privateBath||pool
 const icon=(Icon,title,fn,selected=false)=><button key={title} onClick={fn} aria-pressed={selected}><i><Icon size={23}/></i>{title}</button>
 const details=bridal?line:privateBath?invitations[npc]:lines[npc]
 return <section className={'yx '+(bridal?'wedding ':'')+'yx-'+scene+(visible?' featured':'')+(night===1?' unlit':'')} aria-label={bridal?'花烛阁':'浴香阁'}>
  <div className="yx-mural" key={scene}>
   {pool&&plate(scene,{className:'yx-bg-fill',sizes:'cover',alt:''})}
   {plate(scene,{className:'yx-bg',priority:true,preview:true,sizes:'cover',alt:rooms[scene]})}
   {pool&&anchors.map(([x,y],i)=><button key={i} className="yx-pin" style={{left:x+'%',top:y+'%'}} onClick={()=>choose(i)} aria-label={'走近'+cast[i].name}/>)}
  </div>
  <Mist water={water} lit={night!==1}/>
  {visible&&<Figure {...{npc,dress,pose}}/>}
  {!pool&&<button className="yx-trinket" onClick={()=>swap(n=>(n+1)%scenery.length)} aria-label="换一件陈设">{plate('prop-'+scenery[prop%scenery.length])}</button>}
  <header className="yx-top"><button onClick={()=>panel?setPanel(''):close()}><ChevronLeft size={19}/>返回</button><h2>{bridal?'花烛阁':'浴香阁'}</h2><small>银 {p.silver.toLocaleString('zh-CN')} 两</small></header>
  <div className="yx-rooms">{Object.entries(rooms).map(([id,label])=><button key={id} aria-pressed={scene===id} onClick={()=>move(id)}>
   {bridal&&plate(id,{sizes:'160px'})}<span>{id==='gate'?'正门':label}</span>
  </button>)}</div>
  {visible&&<div className="yx-aside">
   <div className="yx-intro">{portrait(npc,speaking?12:pose==='smile'?1:0)}<div><h2>{c.name}</h2><small>{silk[npc]} · 好感 {bond.favor}</small></div></div>
   <p>{text||details}</p>
   {bridal&&<div className="yx-choices">
    {night===1?<button disabled={busy} onClick={()=>{say('');request('light')}}><Flame size={15}/>点燃龙凤花烛</button>:night===2?wishes.map((t,j)=><button key={j} disabled={busy} onClick={()=>{say('');request('vow',[],j)}}>{t}</button>):<button onClick={()=>request('leave')}>相送出阁</button>}
    {text&&<button onClick={()=>say('')}>回看花烛帖</button>}
   </div>}
   {pool&&<button className="yx-plain" onClick={()=>{mark(false);act('idle')}}>回看群芳</button>}
  </div>}
  {!lock&&<Company {...{s,p,now,run,open:company,blocked:modal||!!panel,openChat:()=>setPanel('chat'),closeChat:()=>setPanel('')}}/>}
  {(panel==='act'||panel==='dress')&&<div className="yx-drawer">
   <div className="yx-choices">{panel==='act'?acts.map(a=><button key={a} onClick={()=>perform(a)}>{gestures[a]}</button>):<>
    {['系带浴袍','肚兜寝衣'].map((t,j)=><button key={j} onClick={()=>{if(j!==dress)perform('change');else{act('idle');mark(true);setPanel('')}}}>{j===dress&&<Check size={14}/>}{t}</button>)}
    <button onClick={album}>赏衣画册</button>
   </>}<button onClick={()=>setPanel('')}>收起</button></div>
  </div>}
  <footer className="yx-foot">
   {!lock&&<div className="yx-cast">{cast.map((a,i)=><button key={i} aria-label={a.name} aria-pressed={i===npc} onClick={()=>choose(i)}>{portrait(i,i===npc?1:0)}{a.name}</button>)}</div>}
   <div className="yx-tools">
    {icon(Waves,privateBath?'出浴':'共浴',()=>privateBath?move(bridal?'bed':'pool'):perform('bathe'))}
    {icon(Shirt,'更衣',()=>setPanel(panel==='dress'?'':'dress'),panel==='dress')}
    {icon(MessagesSquare,bridal?'密谈':'私聊',chat)}
    {icon(HandHeart,'互动',()=>setPanel(panel==='act'?'':'act'),panel==='act')}
    {icon(Gift,'赠礼',gifts)}
    {lock?icon(BookOpenText,'画册',album):icon(Flower2,'群聊',()=>setPanel(company?'':'chat'),company)}
   </div>
  </footer>
 </section>
}
