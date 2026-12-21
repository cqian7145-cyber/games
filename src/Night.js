import {createElement as h,useEffect,useRef,useState} from 'react'
import {Phone,Mic,MicOff,PhoneOff,Hand,ChevronLeft,Send,Feather} from 'lucide-react'
import {cast,quote,bondOf} from '../supabase/functions/manmen/qilou.js'
import {salons,finale} from '../supabase/functions/manmen/qinhuai.js'
import {roster} from '../supabase/functions/manmen/pavilion.js'
import {styles,names,portraits,emotions} from '../supabase/functions/manmen/voices.js'
import {heroes,day} from './lore.js'
import {nightArt} from './wardrobe.js'
import {Plate,panelArt} from './Plate.jsx'
import {nightRequest} from './data.js'
import {call} from './night-call.js'
import './night.css'

const row=(className,...kids)=>h('div',{className},...kids.flat())
const button=(label,onClick,props={})=>h('button',{type:'button',onClick,...props},label)
const icon=I=>h(I,{size:18,'aria-hidden':true})
const face=(i,n=0,cls='')=>h(Plate,{className:cls,priority:true,src:nightArt(i,n),alt:cast[i].name,sizes:'(max-width:680px) 38vw, 320px'})
const small=t=>h('small',null,t)
const tabs=['私语','飞鸿','红笺','心事','称呼']
const label=['轻声','欢喜','含羞','打趣','惊讶','嗔怪','沉思','心疼']
const cover=(i)=>h(Plate,{className:'nt-cover',priority:true,preview:true,src:nightArt(i,'portrait'),alt:cast[i].name,sizes:'(max-width:680px) 150px, 390px'})
const select=(v,change,list,description)=>h('select',{'aria-label':description,value:v,onChange:e=>change(+e.target.value)},
 list.map(x=>h('option',{key:x.id,value:x.id},x.name)))
const group=(list,value,change,disabled)=>row('nt-pick',list.map(x=>button(x,()=>change(x),{key:x,'aria-pressed':x===value,disabled})))
function title(name,close){
 return row('nt-top',button([icon(ChevronLeft),'返回'],close),h('strong',null,name))
}
export function Life({s,p,run,now,open,concert,close}){
 const groups=salons(s,now)
 const [talk,set]=useState({}),[busy,lock]=useState(false),[error,fail]=useState('')
 async function act(g,peace){
  if(busy)return
  lock(true);fail('')
  try{
   const arg={npc:g.a,pair:g.key,slot:g.slot}
   if(peace)await run({type:'qilou',action:'mediate',total:0,items:[],sequence:p.sequence,...arg})
   else{
    const result=await nightRequest(s,p.id,{...arg,op:'listen'})
    set(old=>({...old,[g.slot+'-'+g.key+'-'+g.met]:result.lines}))
   }
  }catch(e){fail(e.message)}finally{lock(false)}
 }
 return h('section',{className:'nt nt-life',role:'dialog','aria-label':'帘后闲谈'},
  title('帘后闲谈',close),small('每四个时辰换席 · 闲谈只取在场见闻'),
  error&&h('p',{role:'alert'},error),
  row('nt-scroll',groups.map(g=>{
   const tag=g.slot+'-'+g.key+'-'+g.met
   return h('article',{key:tag},
    h('h3',null,g.topic,' · ',g.tie),
    small(g.closeness+'　信任 '+g.trust+'/10　共同经历 '+g.met),
    [g.a,g.b].map((n,j)=>h('div',{key:n,className:'nt-pair'},
     button(face(n,g.conflict?5:j?3:0),()=>open(n),{'aria-label':'找'+cast[n].name+'私语',disabled:busy}),
     h('p',null,h('b',null,cast[n].name),'　',(talk[tag]||g.lines)[j]))),
    g.history.length>0&&small('前事 · '+g.history[0].text),
    row('nt-pick',button(talk[tag]?'已听完':'听一听',()=>act(g,false),{disabled:busy||!!talk[tag]}),
     g.conflict?button('提议各领半折',()=>act(g,true),{disabled:busy}):button('邀六姝同台 · 88 两',()=>concert(g.a),{disabled:busy})))
  })))
}

export function Night({s,p,run,npc:i,close,offer,mail=false,setting={}}){
 const [data,set]=useState(null),[error,fail]=useState(''),[busy,lock]=useState(false)
 const [tab,choose]=useState(mail?'飞鸿':'私语'),[draft,type]=useState(''),[relay,write]=useState('')
 const [to,who]=useState((i+1)%6),[friend,pick]=useState((p.id+1)%6)
 const [phase,stage]=useState(''),[muted,mute]=useState(false),[words,hear]=useState([]),[summary,hold]=useState('')
 const [speaking,level]=useState(false),[note,notice]=useState('')
 const active=useRef(true),waiting=useRef(false),line=useRef(null),feed=useRef(null),wave=useRef(null),power=useRef(false)
 const c=cast[i],r=data?.room,letter=tab==='飞鸿'
 const ask=payload=>nightRequest(s,p.id,{npc:i,...setting,...payload})
 async function submit(payload){
  if(waiting.current)return false
  waiting.current=true;lock(true);fail('');notice('')
  try{
   const v=await ask(payload)
   if(!v?.room)throw Error('夜谈尚未启用，请检查联机服务版本')
   if(active.current)set(v)
   return true
  }catch(e){if(active.current)fail(e.message);return false}
  finally{waiting.current=false;if(active.current)lock(false)}
 }
 useEffect(()=>{
  active.current=true
  submit({op:'open',letter:mail})
  return ()=>{active.current=false;line.current?.stop()}
 },[])
 useEffect(()=>{
  const node=feed.current
  if(node)node.scrollTop=node.scrollHeight
 },[r,words,tab,phase,busy])
 async function send(e){
  e.preventDefault()
  if(!draft.trim()||busy)return
  if(await submit({op:'say',text:draft,letter}))type('')
 }
 function start(){
  if(!data.live||line.current||busy)return
  fail('');notice('');mute(false);hear([]);hold('')
  const handle=call({grant:()=>ask({op:'voice'}),onPhase:stage,onWords:hear,
   onLevel:n=>{
    wave.current?.style.setProperty('--vol',n.toFixed(2))
    if(power.current!==(n>.28)){power.current=n>.28;level(n>.28)}
   },
   onEnd:(transcript,reason)=>{
    line.current=null
    if(!active.current)return
    stage('');hold(transcript);hear([]);fail(reason);choose('私语')
   }})
  line.current=handle
 }
 const last=r?.log.at(-1)
 const mood=Math.max(0,emotions.indexOf(last?.emotion))
 const pose=phase==='说话中'?(speaking?13:12):phase==='倾听中'?11:phase||busy?6:mood
 const friendList=heroes.filter(h=>h.id!==p.id)
 async function gift(poem){
  if(!confirm('将这首诗寄给'+heroes[friend].name+'？\n'+poem))return
  lock(true)
  try{
   const nonce=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
   const result=await run({type:'letter',to:friend,body:'红笺诗社 · '+c.name+'席上\n'+poem,gift:'',silver:0,nonce})
   if(result)notice('诗笺已寄给'+heroes[friend].name)
  }finally{lock(false)}
 }
 const ready=()=>row('nt-invite',
  h('h3',null,'促膝夜谈'),
  h('p',null,data.live?'接通后，麦克风声音将送往 Gemini。你可随时插话或静音。游戏不保存录音，挂断后可选择只留摘要。':'实时语音需要联机和服务端 Gemini 配置。当前可用文字体验人物台词。'),
  row('nt-pick',button('再等等',()=>choose('私语')),data.live&&button('接通 · 最长十分钟',start,{className:'nt-send',disabled:busy})))
 const liveView=()=>row('nt-live',
  h('div',{className:'nt-wave',ref:wave,'aria-label':phase},...[.3,.5,.8,.4,1,.6,.9,.35,.6,.2].map((k,n)=>h('i',{key:n,style:{'--k':k}}))),
  h('div',{ref:feed,className:'nt-scroll',role:'log'},words.length?words.map((x,n)=>h('p',{key:n},small(x.by==='她'?c.name:'我'),'　',x.text)):h('p',null,'不必急，慢慢说。')),
  row('nt-pick',button([icon(muted?MicOff:Mic),muted?'开麦':'静音'],()=>{line.current?.mute(!muted);mute(!muted)}),
   button([icon(Hand),'打断'],()=>line.current?.interrupt(),{disabled:phase!=='说话中'}),
   button([icon(PhoneOff),'挂断'],()=>line.current?.stop(),{className:'nt-send'})))
 function messages(){
  const history=r.log.filter(x=>!letter||['letter','relay'].includes(x.kind))
  return h('div',{className:'nt-scroll nt-messages',ref:feed,role:'log'},
   !history.length&&h('p',null,letter?'留一句话，她的回笺也会留在这里。':'窗外灯火正好。'),
   history.map((x,n)=>{
    const text=x.poem||x.text
    const order=x===last&&!letter&&x.offer
    const price=order&&order.action!=='tour'?quote(i,order.action,order.items):null
    return h('article',{key:n,className:x.by==='我'?'nt-mine':''},
     small((x.by==='她'?c.name:x.by)+(x.kind==='letter'?' · 飞鸿':'')+'　'+day(x.at).slice(5)+' '+new Date(x.at+28800000).toISOString().slice(11,16)),
     h('p',null,x.text),
     (x.poem||x.by==='我'&&x.text.length>=5)&&button(r.poems.includes(text)?'已入诗集':'收入红笺',()=>submit({op:'keep',text}),{disabled:busy||r.poems.includes(text)}),
     order&&button(price?'查看账单 · '+price.name+' '+price.price+' 两':'随她游楼',()=>offer(order),{className:'nt-offer',disabled:busy}))
   }),busy&&h('p',null,'她正斟酌着回话……'))
 }
 function settings(){
  return row('nt-scroll nt-settings',h('h3',null,'她怎样同你说话'),
   group(styles,r.style,style=>submit({op:'settings',style,name:style==='清谈'?'少侠':r.style==='清谈'?'随她':r.name}),busy),
   h('h3',null,'只在你们之间的称呼'),
   group(names,r.name,name=>submit({op:'settings',name,style:r.style}),busy||r.style==='清谈'),
   small('也可直接对她说“叫我老公”或“别逗我了”。每人各记各的。'),
   h('h3',null,'托她传话'),select(to,who,cast.map((x,id)=>({...x,id})).filter(x=>x.id!==i),'捎给谁'),
   h('input',{maxLength:160,value:relay,onChange:e=>write(e.target.value),placeholder:'只转交这一句话','aria-label':'传话内容'}),
   button('捎给'+cast[to].name,async()=>{if(await submit({op:'relay',text:relay,to})){write('');notice('已送到她的飞鸿笺册')}},{disabled:busy||!relay.trim()}))
 }
 function memories(){
  const end=finale(p,i),bond=bondOf(p,i)
  return row('nt-scroll nt-settings',
   h('h3',null,'她眼中的你'),h('p',null,r.impression||'初见，尚有许多话未说。'),
   Object.entries(r.facts).map(([k,v])=>h('p',{key:k},small(k),'　',v)),
   h('h3',null,'鳗门六侠'),...roster.map(hx=>h('p',{key:hx.name},hx.name+' · '+hx.alias+' · '+hx.home,small(hx.role+'　'+hx.skills[0]))),
   h('h3',null,'同忆'),r.memories.map((m,n)=>h('p',{key:n},m)),
   (bond.moments||[]).slice(0,6).map((x,n)=>h('p',{key:'e'+n},small(day(x.at)),'　',x.memory)),
   end&&h('p',null,'「'+end.title+'」'+end.text),
   small('清除会删除与她的夜谈、诗集、称呼和印象。游戏账目、往事和已送达的信件保留。'),
   button('清除这本私笺',async()=>{if(confirm('清除与'+c.name+'的私笺？无法恢复。')&&await submit({op:'forget'})){type('');hold('');choose('私语')}},{disabled:busy}))
 }
 function poems(){
  return row('nt-scroll nt-settings',h('h3',null,'红笺诗社'),
   button('请她题诗',()=>{type('为今夜的你我写一首诗，好吗？');choose('私语')}),
   button('请她评诗',()=>{type('请替我品一品这首诗：');choose('私语')}),
   h('h3',null,'私藏 · '+r.poems.length+' 首'),r.poems.length?select(friend,pick,friendList,'赠诗给') : small('写诗或请她题诗，再点“收入红笺”。'),
   r.poems.map((x,n)=>h('article',{key:n},h('p',null,x),button('赠给'+heroes[friend].name,()=>gift(x),{disabled:busy}))))
 }
 const loading=!r&&(!error?'正在展笺…':button('重试',()=>submit({op:'open',letter:mail})))
 return h('section',{className:'nt'+(phase?' nt-active':''),role:'dialog','aria-label':c.name+' · 促膝夜谈'},
  row('nt-art',cover(i),row('nt-sign',h('strong',null,c.name),small(c.title+' · '+portraits[i].ornament))),
  row('nt-body',
   row('nt-top',button([icon(ChevronLeft),phase?'挂断':'返回'],()=>phase?line.current?.stop():close()),
    h('strong',null,c.name),!phase&&button([icon(Phone),'夜谈'],()=>choose('语音'),{disabled:busy||!r||!!summary})),
   row('nt-status',face(i,pose,'nt-state'),row('',h('b',null,phase||(busy?'思量中':label[mood])),
    small(data?(data.live?'联机 · ':'本机台词 · ')+data.weather.period+' · '+data.weather.weather:'临江台'))),
   !phase&&group(tabs,tab,choose,busy),
   error&&h('p',{role:'alert'},error),note&&h('p',{role:'status'},note),
   summary&&row('nt-summary',small('只将本次转录整理为摘要？'),button('不留',()=>hold(''),{disabled:busy}),
    button('留摘要',async()=>{if(await submit({op:'summary',text:summary}))hold('')},{disabled:busy})),
   loading|| (phase?liveView():tab==='语音'?ready():tab==='称呼'?settings():tab==='心事'?memories():tab==='红笺'?poems():messages()),
   !phase&&r&&(letter||tab==='私语')&&h('form',{className:'nt-write',onSubmit:send},
    h('textarea',{value:draft,disabled:busy,maxLength:600,rows:2,'aria-label':letter?'飞鸿内容':'对她说',onChange:e=>type(e.target.value),
     placeholder:letter?'写一封私信…':'说给她听…',onKeyDown:e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing)send(e)}}),
    h('button',{className:'nt-send',disabled:busy||!draft.trim()},icon(letter?Feather:Send),letter?'寄信':'发送'))))
}
