import {assemble,due,closeDue,donation} from '../supabase/functions/manmen/assembly.js'
import {visit} from '../supabase/functions/manmen/qilou.js'
import {witness} from '../supabase/functions/manmen/qinhuai.js'
import {provisions,service,missions,transactions} from './economy.js'
import {heroes,cities,stats,encounters,day,volume,categories,tales,travel,fare,acts,quests,festival} from './lore.js'
import { upgrade, built, odds, tableView, sharedAction, diceAction } from './companions.js'
export const name=i=>heroes[i].name
function check(ok,msg='无效操作'){if(!ok)throw Error(msg)}
function str(s,n){check(typeof s==='string'&&s.trim().length>0&&s.length<=n,'请填写完整，内容需在 '+n+' 字内');return s.trim()}
export function fresh(){
 const state=upgrade({schema:1,rev:0,players:heroes.map(h=>({id:h.id,city:h.home,stats:h.values.slice(),xp:0,silver:2680,trip:null,reads:{},stars:[],bag:[],titles:[],bonds:[0,0,0,0,0,0],daily:{},visits:[h.home]})),
 articles:structuredClone(tales),versions:[],events:[{type:'旧事',date:'2026-08',cast:[0,2],text:'八月酒局 · 酒仙与陈氏的一桩未解旧案'}],requests:[],gathered:false})
 provisions(state);return state
}
export function publicArchive(s){
 // This downloadable copy is not a database restore point.
 const {letters,tables,innSeen,cupTimes,lastCup,...archive}=s
 return {...archive,players:archive.players.map(({ledger,qilou,...p})=>p),redacted:true}
}
export function view(s,id){
 return {...s,letters:(s.letters||[]).filter(l=>l.from===id||l.to===id),tables:(s.tables||[]).map(t=>tableView(t,id)),versions:id===0?s.versions:[],requests:s.requests.filter(r=>r.to===id||r.from===id),articles:s.articles.filter(a=>a.status==='published'||id===0||a.author===id),
 players:s.players.map(p=>p.id===id?p:{...p,stars:[],reads:{},daily:{},ledger:[],qilou:undefined})}
}
export function inTown(p,c){return !p.trip&&p.city===c}
export const journeyTitle='踏遍九州'
export function visitedCities(p){
 // Preserve the order of first arrivals. The starting city is always the first seal.
 return [...new Set([heroes[p.id].home,...p.visits].filter(i=>Number.isInteger(i)&&cities[i]))]
}
export function advance(s,now){
 const news=[]
 for(const p of s.players)if(p.trip&&now>=p.trip.end){
  const {to,end,find}=p.trip;p.trip=null;p.city=to;p.xp+=10;p.silver+=find
  const first=!p.visits.includes(to)
  if(first)p.visits.push(to)
  const text=name(p.id)+' 抵达'+cities[to].name+(first?'，山河图鉴收录「'+cities[to].name+'」':'')+(find?'，途中护送商队得银 '+find+' 两':'')
  news.push(text);s.events.unshift({date:day(end),text,cast:[p.id],type:'行旅',city:to})
 }
 // Check old saves as well as new arrivals, even if a different player triggered sync.
 for(const p of s.players){
  if(p.titles.includes(journeyTitle)||visitedCities(p).length!==cities.length)continue
  p.titles.push(journeyTitle)
  const last=s.events.find(e=>e.type==='行旅'&&e.city!=null&&e.cast.includes(p.id))
  const text=name(p.id)+' 集齐山河'+cities.length+'印，获称号「'+journeyTitle+'」'
  s.events.unshift({date:last?.date??day(now),type:'成就',cast:[p.id],award:journeyTitle,text})
  news.push(text)
 }
 if(!s.gathered&&s.players.every(p=>inTown(p,2))){
  s.gathered=true
  for(const p of s.players){p.titles.push('故人千里归');p.bag.push('丙午六侠令');p.xp+=100}
  s.events.unshift({date:day(now),text:'六侠齐聚醉仙楼，获丙午六侠令',cast:[0,1,2,3,4,5],type:'成就',award:'故人千里归'})
  news.push('六侠归筑，故人千里归！')
 }
 if(news.length)s.rev++
 return news.join('。')
}
export function dispatch(source,id,q,now=Date.now(),rand=Math.random){
 check(Number.isInteger(id)&&heroes[id]&&q&&typeof q.type==='string')
 const s=upgrade(structuredClone(source)),arrived=advance(s,now),p=s.players[id],date=day(now)
 provisions(s)
 let before=source
 if(due(s,now)){
  transactions(s,source,{type:'sync'},now)
  closeDue(s,now)
  before={players:s.players.map(x=>({silver:x.silver}))}
 }
 const admin=id===0, h=heroes[id],a=s.articles.find(t=>t.id===q.id), other=s.players.find(x=>x.id===q.to&&x!==p)
 const uid=()=>now.toString(36)+'-'+s.rev+'-'+id
 const pub=()=>check(a&&a.status==='published','本篇尚未刊行')
 const record=(type,text,cast=[id],award)=>s.events.unshift({type,text,date,cast,award})
 const pay=n=>{check(p.silver>=n,'银两不足');p.silver-=n}
 const free=()=>check(!p.trip&&!p.job&&!p.waiting,'请先了结当前行程或邀约')
 const once=(k,limit=1)=>{if(p.daily.date!==date)p.daily={date};check(!(p.daily[k]>=limit),'今日次数已用完，明日再来');p.daily[k]=(p.daily[k]||0)+1}
 const gain=(i,xp=10,money=0)=>{p.stats[i]=Math.min(100,p.stats[i]+1);p.xp+=xp;p.silver+=money;return stats[i]+' '+p.stats[i]+' · 修为 +'+xp+(money?' · 银两 +'+money:'')}
 const title=t=>{if(!p.titles.includes(t))p.titles.push(t)}
 let msg=arrived||''
 if(['assembly','qilou','order','signBill','clearDish','drink','poem','acceptJob','settleJob','quitBand','donate'].includes(q.type)){
  check(q.sequence===p.sequence,'账目已更新，请刷新后重试')
  p.sequence++
 }
 switch(q.type){
 case 'sync':break
 case 'assembly':
   transactions(s,before,{type:'sync'},now)
   msg=assemble(s,id,q,now,uid);break
 case 'qilou':
   transactions(s,before,{type:'sync'},now)
   if(q.action==='reserve'){
    const room=q.items?.[1]
    check(!s.players.some(x=>x.qilou?.reservation?.end>now&&
     (x.id===id||x.qilou.reservation.room===room||x.qilou.reservation.npc===q.npc)),'席位或艺人已约，请稍候再试')
   }
   msg=visit(p,q,now)
   if(['mediate','concert','gift'].includes(q.action))witness(s,p,q,now)
   if(['solo','dance','qin','concert','requestSong'].includes(q.action)){
    s.showtime={host:id,at:now,npc:q.action==='qin'?0:q.action==='dance'?2:q.npc,ensemble:q.action==='concert',song:q.action==='requestSong'?q.items[0]:0}
   }
   break
 case 'order':case 'signBill':case 'clearDish':case 'drink':case 'poem':
   msg=service(s,id,q,now,uid);break
 case 'acceptJob':case 'settleJob':case 'quitBand':
   msg=missions(s,id,q,now,uid,rand)
   if(q.type==='settleJob')advance(s,now)
   break
 case 'raise':{
   s.cupTimes??={}
   check(!s.cupTimes[id]||now-s.cupTimes[id]>=5500,'且慢饮，稍候再举杯')
   s.cupTimes[id]=now
   s.lastCup={id,at:now}
   break}
 case 'collect':case 'donate':case 'letter':case 'openLetter':
   msg=sharedAction(s,id,q,now,uid)
   if(q.type==='donate')donation(s,id,q,now)
   break
 case 'seat':case 'roll':case 'bid':case 'open':case 'leave':
   msg=diceAction(s,id,q,now,uid,rand);break
 case 'festival':{
   const f=festival(date);check(f);once('fest');p.silver+=88;p.bag.push(f+'纪念笺');msg=f+'安康，领取 88 两与纪念笺';record('节庆',h.name+' 领取'+f+'纪念笺');break}
 case 'start':{
   free();const c=cities[q.city];check(c&&c.id===q.city&&c.id!==p.city&&p.xp>=c.need&&Number.isInteger(q.mode)&&travel[q.mode])
   const {cost,duration}=fare(p.city,c.id,q.mode);pay(cost)
   p.trip={to:c.id,start:now,end:now+duration*1000,mode:q.mode,find:(rand()<.45?60:0)+(built(s,'escort')?120:0)}
   msg=travel[q.mode]+'启程，前往'+c.name;record('行旅',h.name+' 自'+cities[p.city].name+msg);break}
 case 'back':{
   check(p.trip,'已到城中');p.trip=null;msg='已折返，路费不退';record('行旅',h.name+' 折返'+cities[p.city].name);break}
 case 'seek':{
   free();if(p.encounter==null){once('seek',5);p.encounter=Math.floor(rand()*encounters.length)}
   break}
 case 'choose':{
   const e=encounters[p.encounter];check(e&&[0,1].includes(q.choice));const i=e[3+2*q.choice]
   const success=rand()<odds(p,i)
   msg=(success?'奇遇得胜，':'虽败有悟，')+gain(i,success?25:8,success?(built(s,'inn')?96:48):0)
   record('奇遇',h.name+' 于'+cities[p.city].name+'遭遇「'+e[0]+'」，'+e[2+2*q.choice]+(success?'得胜':'惜败'));p.encounter=null;break}
 case 'dream':{
   const hr=(new Date(now).getUTCHours()+8)%24;check(id===5&&(hr>=20||hr<6),'梦境只在夜间开启')
   once('dream');title('九月拾梦');msg='旧日的传音阵中，五个熟悉的声音齐声道，回来吃饭了。'+gain(4,30);record('成就','黄诗祺 在梦中找回一段旧日回音',[5],'九月拾梦');break}
 case 'quest':{
   free();check([0,1].includes(q.quest)&&[0,1].includes(q.choice))
   const k=quests[q.quest],t=k[5];check(!p.titles.includes(t),'本回已过关')
   if(q.choice!==0){msg='线索还对不上，再想想。';break}
   title(t);msg=k[4]+' '+gain(1,40,28);record('成就',h.name+' 闯过「'+k[0]+'」',[id],t)
   if(id===3){p.bag.push('琼浆奶茶');msg+=' 获赠琼浆奶茶'}break}
 case 'interact':{
   free();check(other&&inTown(other,p.city),'需要两人同城');check(Number.isInteger(q.act)&&acts[q.act]);once('act'+q.to+'-'+q.act)
   let extra='',i=[3,0,6,1,6][q.act]
   if(q.act===2){pay(30);other.bag.push(h.name+'赠的同心结')}
   if(q.act===1){const win=p.stats[0]+rand()*35>other.stats[0]+rand()*35;extra='，'+(win?h.name:name(q.to))+'胜出';other.xp+=8;if(built(s,'arena')){other.xp+=10;p.xp+=10}if(id===1)other.stranger=now+600000}
   if(q.act===3)other.silver+=built(s,'escort')?110:30
   p.bonds[q.to]+=5;other.bonds[id]+=5;other.xp+=5
   const line=h.name+' 与'+name(q.to)+acts[q.act]+extra
   msg=line+' · 羁绊 +5 · '+gain(i,20,q.act===3?(built(s,'escort')?140:60):0);record('同城',line,[id,q.to]);break}
 case 'invite':{
   pub();check(other&&a.task&&!a.assist[id]&&!s.requests.some(x=>x.from===id&&x.article===a.id&&x.rev===a.rev&&!x.done),'已发出邀请或已获协助')
   s.requests.unshift({id:uid(),article:a.id,from:id,to:q.to,rev:a.rev,date});msg='已飞鸽传书给'+name(q.to);break}
 case 'accept':{
   const r=s.requests.find(x=>x.to===id&&x.id===q.request&&!x.done)
   check(r&&a&&r.article===a.id&&r.rev===a.rev);pub();r.done=true;a.assist[r.from]=id;s.players[r.from].xp+=15
   msg='联手完成委托，'+gain(6,15);record('助阵',h.name+' 为'+name(r.from)+'助阵「'+a.title+'」',[id,r.from]);break}
 case 'vote':{
   pub();check(a.task&&a.choices[q.choice]&&[0,1].includes(q.choice)&&a.votes[id]==null,'本回已作决断')
   a.votes[id]=q.choice;title(a.award);p.bag.push(a.item||'鳗门信物');msg='获得称号「'+a.award+'」 · '+gain(q.choice?1:6,30,20)
   if(id===3&&rand()>.35){p.bag.push('苹果糖');msg+=' · 获赠苹果糖'}
   record('成就',h.name+' 在「'+a.title+'」中选择了'+a.choices[q.choice],[id],a.award);break}
 case 'save':{
   check(!q.id||a&&(admin||a.author===id)&&a.status!=='published','请先撤回再修订')
   check(!a||q.rev===a.rev,'稿件已有更新，请重新打开')
   const v=q.data;check(categories.includes(v.category)&&/^20\d\d-\d\d-\d\d$/.test(v.date)&&day(Date.parse(v.date+'T04:00Z'))===v.date,'日期或栏目不正确')
   const cast=[...new Set(v.cast)];check(cast.every(i=>Number.isInteger(i)&&heroes[i]))
   check(!v.task||v.choices?.length===2,'请填两个剧情选项')
   const item={id:a?.id||uid(),rev:(a?.rev||0)+1,author:a?.author??id,title:str(v.title,100),html:str(v.html,4500000),date:v.date,cast,
    category:v.category,issue:Number(v.issue)||0,status:'draft',art:a?.art,cheers:a?.cheers||[],comments:a?.comments||[],votes:a?.votes||{},assist:a?.assist||{}}
   check(Number.isInteger(item.issue)&&item.issue>=0&&item.issue<10000,'回目应在 1 至 9999 之间')
   if(v.task){item.task=str(v.task,180);item.choices=[str(v.choices[0],30),str(v.choices[1],30)];item.award=str(v.award,22);item.item=str(v.item||'鳗门信物',22);item.npc=str(v.npc||'驿使',22)}
   if(a&&Object.keys(a.votes).length)check(a.task===item.task&&JSON.stringify(a.choices)===JSON.stringify(item.choices)&&a.award===item.award&&(a.item||'鳗门信物')===item.item,'已有兄弟参与，不能改写已发生的决策')
   if(a){s.articles[s.articles.indexOf(a)]=item}else s.articles.unshift(item)
   msg='草稿已保存';q={...q,id:item.id};break}
 case 'submit':check(a&&a.status==='draft'&&(admin||id===a.author));a.status='pending';msg='已呈交史官审核';break
 case 'publish':{
   check(admin&&a&&a.status!=='published','仅史官可刊行');check(a.rev===q.rev,'稿件已有更新，请刷新后再审核')
   check(a.date<=date,'未来的故事暂留草稿');const others=s.articles.filter(x=>x.id!==a.id&&x.status==='published'&&x.category===a.category&&x.date.slice(0,4)===a.date.slice(0,4))
   if(!a.issue)a.issue=1+Math.max(0,...others.map(x=>x.issue))
   check(!others.some(x=>x.issue===a.issue),'同年同栏目已有此回，请修改期号')
   a.status='published';a.published=now;a.rev++;s.versions.push(structuredClone(a));msg='已刊行，收入《'+volume(a.date.slice(0,4))+'》';break}
 case 'withdraw':{
   check(a&&!a.system&&(admin||a.author===id&&a.status==='pending'),'仅史官可撤回已刊文章')
   if(a.status==='published')s.versions.push(structuredClone(a))
   a.status='draft';a.rev++;s.requests=s.requests.filter(x=>x.article!==a.id||x.done);msg='已退回草稿，旧刊保留在史官备份';break}
 case 'read':pub();p.reads[a.id]=a.rev;break
 case 'cheer':case 'star':{
   pub();const star=q.type==='star',list=star?p.stars:a.cheers,value=star?a.id:id
   const n=list.indexOf(value);if(n===-1)list.push(value);else list.splice(n,1)
   msg=(n<0?'已':'取消')+(star?'收藏':'喝彩');break}
 case 'comment':{
   pub();a.comments.push({id:uid(),author:id,date,quote:String(q.quote||'').slice(0,120),body:str(q.body,500)});msg='批注已落笔';break}
 default:throw Error('未知指令')
 }
 if(q.type!=='qilou'&&q.type!=='assembly')transactions(s,before,q,now)
 if(q.type!=='sync')s.rev++
 return {s,msg,id:q.id}
}
export function annual(s,y){
 const match=x=>x.date.slice(0,4)===String(y)
 const articles=s.articles.filter(a=>match(a)&&a.status==='published').map(a=>({type:a.category,date:a.date,text:a.title,cast:[...new Set([a.author,...a.cast])],article:a.id,score:a.cheers.length+a.comments.length}))
 const timeline=[...articles,...s.events.filter(match)].sort((a,b)=>b.date.localeCompare(a.date))
 const people=heroes.map(h=>{
  const events=timeline.filter(x=>x.cast.includes(h.id)),awards=[...new Set(events.map(x=>x.award).filter(Boolean))]
  const title=awards[0]||(!events.length?'尚无行迹':events.filter(x=>x.type==='行旅').length>=3?'万里独行':events.filter(x=>x.type==='修炼').length>=3?'勤修不辍':events.some(x=>x.type==='助阵')?'肝胆相照':'青史留名')
  const marks=events.filter(x=>x.article||x.type==='成就'||x.type==='旧事');const summary=events.length?h.name+'这一年留下 '+events.length+' 则行迹。'+(marks.length?'最值得记下的，是「'+marks[0].text+'」。':'从「'+events.at(-1).text+'」起笔。')+(awards.length?'共获 '+awards.length+' 项成就。':''):'岁月尚待落笔。';return {name:h.name,events,awards,title,summary}
 })
 return {title:volume(y),people,timeline,moments:articles.sort((a,b)=>b.score-a.score).slice(0,3)}
}


