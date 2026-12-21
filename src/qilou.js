import {createElement as h,useEffect,useRef,useState} from 'react'
import {cast,wares,item,bondOf,storyGates,services,quote} from '../supabase/functions/manmen/qilou.js'
import {scripts,greeting,wishes,hearsay} from './qilou-stories.js'
import Pavilion from './Pavilion.jsx'
import {wardrobe,nightArt} from './wardrobe.js'
import {rooms,art,bg} from './qilou-tour.js'
import {Music,useCue} from './QilouMusic.js'
import {modeName} from './data.js'
import {day} from './lore.js'
import './qilou.css'
import {Plate,panelArt} from './Plate.jsx'
import {Night,Life} from './Night.js'
import {finale} from '../supabase/functions/manmen/qinhuai.js'
import {portraits} from '../supabase/functions/manmen/voices.js'
import {Rendezvous,Gallery,Mood,Poetry,Programme,Theatre} from './Salon.jsx'
import {keepsakes,suites,tracks} from '../supabase/functions/manmen/qilou.js'

const row=(className,...children)=>h('div',{className},...children.flat())
const img=(src,className='',alt='')=>h(Plate,{src,className,alt,draggable:false,sizes:className==='ql-standing'?'(max-width:700px) 66vw, 330px':className==='ql-icon'||className==='ql-face'?'78px':'190px'})
const prop=name=>img(art('decorations/'+name+'.png'),'ql-icon')
const figure=(i,state)=>art('characters/'+cast[i].key+'/'+state+'.webp')
const face=i=>img(i===5?nightArt(5,0):art('ui/portraits/'+cast[i].key+'.webp'),'ql-face')
const btn=(text,onClick,className='',attrs={})=>h('button',{type:'button',onClick,className,...attrs},text)
const note=text=>h('small',null,text)
const nameOf=scene=>rooms[scene][0]
const money=n=>n.toLocaleString('zh-CN')+' 两'
const roomCast={music:0,peony:1,'performance-stage':2,'private-room':3,garden:4,terrace:5,backstage:2,dressing:1,'second-floor':5}
const actionProps={call:'lantern',wine:'ewer',qin:'guqin',dance:'fan'}
const sceneProps={music:'guqin',backstage:'pipa',dressing:'mirror','private-room':'incense',peony:'screen',garden:'peony','performance-stage':'fan',terrace:'ewer',entrance:'candles'}

function Atmosphere({scene,night}){
 const petals=['garden','terrace','exterior','performance-stage','main-hall'].includes(scene)||night===3
 return h('div',{className:'ql-fx','aria-hidden':true},
  !night&&scene!=='exterior'&&img(art('decorations/lantern.png'),'ql-lamp'),
  night>=2&&row('ql-flicker'),
  (scene==='music'||scene==='private-room'||night===3)&&row('ql-smoke',h('i'),h('i'),h('i')),
  petals&&Array.from({length:12},(_,i)=>h('i',{key:i,className:'ql-petal',style:{left:((i*37+3)%100)+'%',animationDelay:-i*2.1+'s',animationDuration:(10+i%4*2)+'s'}})))
}
function Roster({selected,p,open,all=false}){
 return row(all?'ql-gallery':'ql-roster',...cast.map((c,i)=>{
  const f=bondOf(p,i)
  return btn(row('ql-guest',all?img(figure(i,'standing'),'ql-standing'):face(i),
   h('b',null,c.name),all&&note(p.qilou?.host===i?'已在席间':c.title+' · '+c.art),
   all&&f.chapter===3&&h('em',null,'有帖')),()=>open(i),selected===i?'is-on':'',
   {key:c.key,'aria-label':c.name,'aria-pressed':selected===i})
 }))
}
function Bill({order,npc,p,confirm,close,busy}){
 const [publicGift,publish]=useState(false)
 const {action,items,total}=order,fee=quote(npc,action,items)
 const swap=p.qilou?.host!=null&&p.qilou.host!==npc&&action==='call'
 return row('ql-shade',h('div',{role:'alertdialog','aria-label':'确认银两支出','aria-modal':true,className:'ql-bill'},
  prop('silver'),h('h2',null,'请过目'),note(cast[npc].name+' · '+modeName()),
  h('p',null,fee.name),swap&&note('此席将换下'+cast[p.qilou.host].name+'，原席酒菜一并撤下。'),
  action==='meal'&&note('本单酒菜将替换上一桌。'),
  action==='gift'&&h('label',{className:'nt-mark'},h('input',{type:'checkbox',checked:publicGift,onChange:e=>publish(e.target.checked)}),'公开赠礼 · 六侠及同席姑娘可知'),
  row('ql-cost',h('span',null,'本次支出'),h('strong',null,money(total))),
  note('现有 '+money(p.silver)+(p.silver>=total?'　余 '+money(p.silver-total):'　银两不足')),
  row('ql-actions',btn('暂缓',close,'',{disabled:busy}),btn(busy?'正在落账…':'确认支付',()=>confirm(publicGift),'ql-red',{autoFocus:true,disabled:busy||p.silver<total}))))
}

export default function Qilou({s,p,run,notify,back,now,panel}){
 const fromMail=panel?.arg==='npc-mail'
 const [scene,locate]=useState('exterior'),[npc,select]=useState(1),[page,show]=useState('tour')
 const [modal,pop]=useState(fromMail?'correspondents':''),[cart,put]=useState([]),[tag,choose]=useState('菜')
 const [order,ask]=useState(null),[busy,setBusy]=useState(false),lock=useRef(false)
 const [record,reply]=useState(null),[sound,music]=useState(false),[detail,zoom]=useState('')
 const [zone,travel]=useState('pool'),[poseNow,act]=useState('idle'),[wardrobes,dressUp]=useState({})
 const dress=wardrobes[npc]||0
 const inside=page==='bath'||page==='night'
 function enterWing(bridal=false){
  show(bridal?'night':'bath');pop('');reply(null);zoom('');travel(bridal?'bed':'pool');act('idle')
 }
 const cue=useCue()
 const [watch,attend]=useState(null)
 const live=s.showtime&&now>=s.showtime.at-2000&&now<s.showtime.at+60000?s.showtime:null
 const booking=p.qilou?.reservation
 const seated=booking?.end>now&&booking.npc===npc
 function join(stream){cue(null);pop('');attend(stream)}
 function privateScene(){
  const lines=[
   '她在你耳畔低声问：“琴停了，你怎么还不肯松手？”',
   '她只卸了半边钗，便从铜镜里望你。“替我取下最后一支，可好？”',
   '她牵你走进花影里，把方才没跳完的半圈交给了你。',
   '她把藏在袖里的半页诗摊开。末行两个挨得极近的字，竟是你们的姓。',
   '她靠近了些。“这茶须得两人同饮。你若急着走，我便不煮下一壶了。”',
   '她合扇轻点你的肩。“到这儿就好。再近一步，先听我说愿意。”'
  ]
  reply({text:lines[npc],pose:'sit',action:'garden',title:'花影私语',room:'garden'})
 }
 const f=bondOf(p,npc),woman=cast[npc],a=scripts[npc],house=p.qilou
 const host=house?.host===npc,night=page==='night'?f.night||0:0
 const first=page==='tour'&&scene==='exterior'
 const hall=page==='tour'&&scene==='main-hall'
 const focus=record?.by??npc,pose=record?.pose||(host?'sit':'portrait')
 const unlock=f.chapter===3,playerName=woman.name
 const target=roomCast[scene]??house?.host??npc
 const choicePending=f.pending&&(!record||record.action==='talk')
 const meals=house?.diner===npc?house.table:[]
 function move(to){
  locate(to);show('tour');pop('');reply(null);zoom('')
 }
 function meet(i){
  select(i);show('meet');pop('');reply(null);zoom('')
 }
 function enterNight(){
  if(f.night)enterWing(true)
  else if(unlock)request('invite')
  else pop('story')
 }
 function cancel(){
  if(lock.current)return
  if(watch)attend(null)
  else if(order)ask(null)
  else if(sound)music(false)
  else if(fromMail&&modal==='correspondents')back()
  else if(modal==='mail')pop('correspondents')
  else if(modal)pop('')
  else if(detail)zoom('')
  else if(page==='bath')move('main-hall')
  else if(page==='night')meet(npc)
  else if(page==='meet'&&record)reply(null)
  else if(page==='meet')move(scene)
  else if(first)back()
  else if(hall)move('exterior')
  else move('main-hall')
 }
 useEffect(()=>{
  const escape=e=>{if(e.key==='Escape'){e.stopImmediatePropagation();cancel()}}
  window.addEventListener('keydown',escape,true)
  return ()=>window.removeEventListener('keydown',escape,true)
 })
 useEffect(()=>{if(page==='night'&&!night)meet(npc)},[page,night])
 function request(action,items=[],answer){
  if(lock.current)return
  const q={type:'qilou',npc,action,items,answer,total:quote(npc,action,items).price,sequence:p.sequence}
  if(q.total)ask(q)
  else settle(q)
 }
 async function settle(q){
  if(lock.current)return
  lock.current=true;setBusy(true)
  const {action,items,answer}=q
  const by=action==='qin'?0:action==='dance'?2:npc
  const performance=['solo','qin','dance','requestSong','reserve','concert'].includes(action)
  if(performance)cue(null)
  try{
   const r=await run(q)
   ask(null)
   if(!r?.s){
    await run({type:'sync'})
    return
   }
   const updated=r.s.players[p.id],b=bondOf(updated,npc)
   pop('');put([]);zoom('')
   if(action==='invite'){enterWing(true);return}
   if(action==='light'||action==='vow'){travel('bed');act(action==='light'?'greet':'smile');return}
   if(inside&&action==='gift'){notify(woman.name+'收下了'+item(items[0]).name+' · 好感 '+b.favor);act('smile');return}
   if(action==='leave'){move('main-hall');return}
   const say=(text,pose='smile',room='',title='')=>reply({text,pose,room,title,action,by,song:items[0]||0})
   if(action==='talk')say((b.visits===1?'':greeting(updated,npc,b)+' ')+a.question,'smile')
   if(action==='choice')say(a.paths[answer][1],answer?'shy':'smile')
   if(action==='news')say(hearsay(r.s,updated,npc,b.heard),'smile','terrace','江湖耳报')
   if(action==='gift')say(items[0]===woman.favorite?a.gift:'这份'+item(items[0]).name+'，我会收好。等你再来，便拿给你看。','shy','dressing','赠礼')
   if(action==='call')say('请随我来。席间的事，今晚只说给你听。','bow',npc===1?'peony':'private-room','点名入席')
   if(action==='wine')say(a.toast,'toast','private-room','对饮')
   if(action==='meal')say('酒菜齐了。先尝尝这'+item(items[0]).name+'，'+item(items[0]).note+'。',items.some(k=>item(k).kind==='酒')?'toast':'sit','banquet','川味小宴')
   if(action==='concert'){join(r.s.showtime);return}
   if(action==='reserve'||action==='requestSong')show('meet')
   if(action==='reserve'){
    cue(npc,items[0])
    say(['茶已沏好。来，听水沸过第二遍。','酒温正好。今晚这一盏，只斟给你。','梨花白入盏，窗外便有了春色。'][items[2]],'perform','',suites[items[1]]+' · '+tracks(npc)[items[0]])
    return
   }
   if(performance){
    cue(by,items[0]||0)
    say(['一声泛音落在窗沿，你听见了潮汐。','四弦齐响，灯影在扇面上跳动。','水袖掠过杯沿，酒面竟未起一丝波纹。','箫声拐过河湾，在夜雾里渐远。','长弓轻颤，仿佛小舟在芦苇间穿行。','黑扇一开，金鹤振翅，满座屏息。'][by],'perform',by===0?'music':'performance-stage',cast[by].art+' · '+tracks(by)[items[0]||0])
   }
   if(action==='story'){
    const j=b.chapter-1
    say(a.story[j][1],j===2?'shy':'sit',a.scenes[j],a.story[j][0])
   }
  }finally{lock.current=false;setBusy(false)}
 }
 function background(){
  if(page==='tour'&&scene==='entrance')return wardrobe('porch')
  if(page==='meet'){
   if(record?.room)return bg(record.room)
   if(seated)return panelArt('suite-'+booking.room)
   if(host)return panelArt('suite-'+npc)
   if(record)return art('ui/interaction-bg.webp')
   return bg(a.scenes[0])
  }
  return scene==='peony'?panelArt('suite-1'):bg(scene)
 }
 const action=(name,fn,red=false)=>btn(name,fn,red?'ql-red':'',{disabled:busy})
 const openMenu=kind=>{put([]);choose(kind);pop('menu')}
 const roster=all=>h(Roster,{p,open:meet,selected:all?house?.host:npc,all})
 const recite=j=>{
  pop('');reply({action:'story',title:a.story[j][0],text:a.story[j][1],pose:j===2?'shy':'sit',room:a.scenes[j]})
 }
 function tour(){
  if(first)return row('ql-intro',
   h('div',{className:'ql-sign'},'绮梦楼'),
   h(Plate,{className:'salon-welcome',src:figure(1,'bow'),sizes:'(max-width: 700px) 36vw, 280px',alt:'柳如烟迎宾'}),
   row('ql-start',h('h1',null,'秦淮风月'),h('p',null,'金陵第一楼 · 一水灯火，六曲待知音。'),
    row('ql-actions',action('登楼赴宴',()=>move('welcome'),true),action('直入大厅',()=>move('main-hall')),action('浴香阁',()=>enterWing()))))
  if(hall)return row('ql-hall',roster(true),
   row('salon-river',action('帘后闲谈',()=>pop('life')),action('花魁诗会',()=>pop('poetry')),action('庭院夜话',()=>move('garden')),live&&action('同赏 · 入场',()=>join(live),true)),
   row('ql-dock',
   action('听曲点乐',()=>pop('programme')),action('二楼雅间',()=>pop('booking')),
   action('浴香阁',()=>enterWing(),true),action('花烛阁',()=>move('entrance')),action('游楼',()=>pop('places'))))
  const [name,line,...next]=rooms[scene],icon=sceneProps[scene]
  const invitees=cast.filter((_,i)=>bondOf(p,i).chapter===3)
  return row('ql-tour',
   icon&&btn(prop(icon),()=>scene==='entrance'?pop('guests'):meet(target),'ql-hot',{'aria-label':'寻访'+cast[target].name}),
   row('ql-caption',h('h2',null,name),h('p',null,line),
    scene==='entrance'&&invitees.length>0&&row('ql-actions',...invitees.map(c=>{
     const i=cast.indexOf(c)
     return btn('赴'+c.name+'之约',()=>meet(i),'ql-red',{key:c.key})
    })),
    row('ql-actions',scene==='garden'&&action('月下私语',()=>{meet(npc);privateScene()}),scene==='peony'&&action('镜前旧事',()=>{meet(1);pop('story')}),
     scene==='second-floor'&&action('预约雅间',()=>pop('booking')),...next.map(k=>btn(nameOf(k),()=>move(k),k===next[0]?'ql-red':'',{key:k})),
     action(roomCast[scene]!=null?'见'+cast[target].name:'点名',()=>roomCast[scene]!=null?meet(target):pop('guests')))))
 }
 function talk(){
  const title=record?.title||woman.title+' · '+woman.age+' 岁'
  const storyReady=f.favor>=storyGates[f.chapter]
  const stage=record?.pose==='perform'
  return row('ql-meet',
   row('ql-figure '+pose+' who-'+focus,
    record?.action==='garden'?h(Rendezvous,{npc}):h(Plate,{src:figure(focus,pose),alt:cast[focus].name,key:focus+pose,priority:true,sizes:'(max-width:700px) 92vw, 600px'}),
    (record?.action==='reserve'||record?.action==='wine')&&row('salon-pour',prop('ewer'),h('i'),h('b')),
    record?.action==='garden'&&row('salon-petals',h('i'),h('i'),h('i')),
    stage&&row('ql-notes',...['宫','商','角','徵','羽'].map((t,i)=>h('i',{key:t,style:{animationDelay:i*.38+'s'}},t))),
    stage&&[2,5].includes(focus)&&row('ql-ribbon'),
    !!meals.length&&!stage&&row('ql-table',...meals.map(k=>prop(k)))),
   row('ql-bottom',row('ql-speech',
    row('ql-name',h(Mood,{npc:focus,action:record?.action,open:()=>{if(focus===npc)pop('gallery');else pop('performer')}}),h('strong',null,cast[focus].name),h('span',null,title),!stage&&btn('好感 '+f.favor,()=>pop('story'),'ql-heart')),
    !stage&&h('div',{className:'ql-meter'},h('i',{style:{width:f.favor+'%'}})),
    h('p',{'aria-live':'polite'},record?.text||greeting(p,npc,f)+(choicePending?' '+a.question:'')),
    choicePending?row('ql-actions',...a.paths.map(([t],j)=>action(t,()=>request('choice',[],j)))):
     record?row('ql-actions',
      stage&&action('再听一遍',()=>cue(focus,record.song)),
      record.action==='story'&&unlock&&action('收下花烛帖',enterNight,true),
      record.action==='call'&&action('摆一桌酒菜',()=>openMenu('菜'),true),
      action('继续',()=>reply(null))):
     row('ql-options',
      action('促膝夜谈',()=>pop('chat'),true),action('浴香阁',()=>enterWing()),
      action(row('ql-service','闲谈',note(f.talkDay===day(now)?'今日已叙':'免费')),()=>request('talk')),
      ...services(npc).slice(0,5).map(x=>x.key==='call'&&host? action('散席',()=>request('leave')):
       btn(row('ql-service',prop(actionProps[x.key]||woman.favorite),x.key==='solo'?woman.art+'独演':x.name,note(money(x.price))),()=>request(x.key),x.key==='call'?'ql-red':'',{key:x.key,disabled:busy})),
      action('酒菜',()=>openMenu('菜')),action('赠礼',()=>openMenu('礼')),action('江湖耳报',()=>request('news')),
      action('画册',()=>pop('gallery')),action('听曲点乐',()=>pop('programme')),action(seated?'回到雅间':'雅间预约',()=>seated?reply({action:'reserve',pose:'sit',text:'香还未燃尽。坐下再说两句吧。',title:suites[booking.room]}):pop('booking')),
      action('打趣',()=>reply({action:'jest',pose:'smile',text:portraits[npc].jest})),
      action('悄悄话',()=>reply({action:'secret',pose:'shy',text:portraits[npc].miss})),
      action('花园私语',privateScene),
      action('往事'+(storyReady?' · 新':''),()=>pop('story'),storyReady),
      unlock&&action(f.night?'返回花烛阁':'花烛帖',enterNight,true),
      !host&&meals.length>0&&action('撤席',()=>request('leave')))),
    !record&&roster(false)))
 }
 function wing(){
  const line=night===1?'“你若来了，请为我点一对花烛。” 案上压着她的花笺，墨迹未干。':
   night===2?'她推门进来，与你并肩坐下。今夜只许一个心愿，你愿留下哪一句？':
   '“'+wishes[f.wish]+'。”'+a.end+' '+(finale(p,npc)?.text||'')
  return h(Pavilion,{key:page,s,p,npc,select,now,run,close:cancel,chat:()=>pop('chat'),
   gifts:()=>openMenu('礼'),album:()=>pop('gallery'),scene:zone,travel,pose:poseNow,act,dress,
   change:()=>dressUp(old=>({...old,[npc]:1-dress})),night,line,wishes,request,busy,modal:!!modal||!!order})
 }
 function menu(){
  const gift=tag==='礼'
  const total=cart.reduce((sum,k)=>sum+item(k).price,0)
  function add(x){
   if(gift){request('gift',[x.key]);return}
   let list=x.kind==='酒'?cart.filter(k=>item(k).kind!=='酒'):cart
   if(list.length===8)return notify('一桌最多八样')
   put([...list,x.key])
  }
  return row('ql-menu',
   !gift&&row('ql-actions',...['菜','酒'].map(k=>btn(k==='酒'?'酒单':'川菜',()=>choose(k),tag===k?'ql-red':'',{key:k})),note('每桌限八样 · 一坛酒')),
   row('ql-food',...wares.filter(x=>x.kind===tag).map(x=>
    btn(row('ql-item',prop(x.key),row('',h('b',null,x.name),note(gift&&x.key===woman.favorite?'她的心头好':x.note)),h('span',null,money(x.price))),
     ()=>add(x),cart.includes(x.key)?'is-on':'',{key:x.key}))),
   !gift&&row('ql-tray',cart.length>0&&row('ql-picks',...cart.map((k,i)=>btn(item(k).name+' ×',()=>put(cart.filter((_,j)=>i!==j)),'',{key:i,'aria-label':'移除'+item(k).name}))),
    btn('确认酒菜 · '+money(total),()=>request('meal',cart),'ql-red',{disabled:!total})))
 }
 function overlay(){
  if(modal==='life')return h(Life,{s,p,run,now,close:cancel,open:i=>{meet(i);pop('chat')},
   concert:i=>{meet(i);ask({type:'qilou',npc:i,action:'concert',items:[],total:quote(i,'concert').price,sequence:p.sequence})}})
  if(modal==='chat'||modal==='mail')return h(Night,{key:p.id+'-'+npc,npc,s,p,run,setting:inside?{scene:zone,dress,pose:poseNow}:{},mail:modal==='mail',close:cancel,
   offer:({action,items})=>{pop('');if(action==='tour')move('welcome');else request(action,items)}})
  const title={correspondents:'飞鸿传书 · 绮梦楼',poetry:'花魁诗会',booking:'二楼雅间',programme:'听曲点乐',gallery:woman.name+' · 秦淮画册',performer:cast[focus].name+' · 秦淮画册',places:'绮梦楼舆图',story:playerName+' · 往事',guests:'六姝花名册',menu:tag==='礼'?'赠礼予'+playerName:'川味酒席',ledger:'绮梦楼账簿'}[modal]
  let body
  if(modal==='correspondents')body=row('ql-list',...cast.map((c,i)=>btn(row('ql-item',face(i),h('b',null,c.name),note(c.title),h('span',null,'写信')),()=>{select(i);pop('mail')},'',{key:c.key})))
  if(modal==='gallery'||modal==='performer')body=h(Gallery,{npc:modal==='performer'?focus:npc})
  if(modal==='poetry')body=h(Poetry,{s,p,run})
  if(modal==='programme'||modal==='booking')body=row('salon-order',
   row('salon-strip',...cast.map((c,i)=>btn(c.name,()=>{select(i);reply(null)},'',{key:i,'aria-pressed':i===npc}))),
   h(Programme,{key:npc,npc,request,busy,booking:modal==='booking'}))
  if(modal==='places')body=row('ql-places',btn(row('',img(wardrobe('pool')),'浴香阁'),()=>enterWing()),...Object.keys(rooms).map(k=>btn(row('',img(bg(k)),nameOf(k)),()=>move(k),k===scene?'is-on':'',{key:k})))
  if(modal==='guests')body=row('ql-list',...cast.map((c,i)=>btn(row('ql-item',face(i),h('b',null,c.name),note(c.title+' · '+c.art),h('span',null,bondOf(p,i).chapter===3?'有帖':'相识')),()=>meet(i),'',{key:c.key})))
  if(modal==='story')body=row('ql-list',note('好感 '+f.favor+' / 100　每日初次闲谈 +2'),
   ...a.story.map(([title],j)=>btn(row('ql-cost',title,note(j<f.chapter?'重温':storyGates[j]+' 好感')),()=>j<f.chapter?recite(j):request('story'),j===f.chapter?'ql-red':'',{key:title,disabled:busy||j>f.chapter||f.favor<storyGates[j]})),
   unlock&&note('纪念称号 · '+keepsakes[npc]),
   unlock?action('花烛帖 · 一夜良辰',enterNight,true):note('读完三段往事，她会亲笔写一张花烛帖。'))
  if(modal==='menu')body=menu()
  if(modal==='ledger'){
   const rows=(p.ledger||[]).filter(x=>x.label.startsWith('绮梦楼 · '))
   body=row('ql-list',note(modeName()+' · 现银 '+money(p.silver)),rows.length?rows.map((x,i)=>h('div',{className:'ql-entry',key:i},day(x.at)+'　'+x.label.slice(6),note(money(x.delta)+'　余 '+money(x.balance)))):'尚无花费')
  }
  return row('ql-shade',h('section',{className:'ql-sheet',role:'dialog','aria-label':title},
   row('ql-name',modal==='guests'&&img(art('ui/plaque.webp'),'ql-plaque'),h('strong',null,title),btn('收起',cancel)),body))
 }
 if(inside)return h('div',{className:'ql '+page,'aria-busy':busy},wing(),modal&&overlay(),
  order&&h(Bill,{order,npc,p,busy,confirm:publicGift=>settle({...order,publicGift}),close:()=>ask(null)}))
 return h('div',{className:'ql '+page+' scene-'+scene+(night?' lit-'+night:''),'aria-busy':busy},
  h(Plate,{className:'ql-bg',src:background(),alt:'',priority:true,preview:true,sizes:'cover'}),
  h(Atmosphere,{scene:page==='night'?'night':scene,night}),
  page==='tour'?tour():talk(),
  row('ql-bar',btn(first?'‹ 江湖':'‹ 返回',cancel),
   btn(page==='night'?'一夜良辰':page==='meet'?'花名册':first?'绮梦楼':nameOf(scene),()=>pop(page==='meet'?'guests':'places'),'ql-place'),
   btn(row('ql-wallet',prop('silver'),money(p.silver)),()=>pop('ledger')),
   btn('乐坊',()=>music(v=>!v),'',{'aria-expanded':sound})),
  !first&&page==='tour'&&!hall&&btn('游楼',()=>pop('places'),'ql-tour-link'),
  h(Music,{open:sound,onClose:()=>music(false),notify}),
  modal&&overlay(),
  watch&&h(Theatre,{show:watch,now,cue,close:()=>attend(null)}),
  order&&h(Bill,{order,npc,p,busy,confirm:publicGift=>settle({...order,publicGift}),close:()=>ask(null)}))
}
