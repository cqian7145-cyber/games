import { heroes, day } from './lore.js'

export const buildings = [
 ['library','藏经阁',5000,'全门修炼所得修为提高 10%，向上取整'],
 ['arena','演武场',8000,'每日可加练一次，同城切磋双方额外得 10 修为'],
 ['inn','醉仙楼',10000,'奇遇获胜多得 48 两，每日经营分红 80 两'],
 ['treasury','聚宝阁',15000,'每日首次领物资时全门共享 300 两，六人平分'],
 ['forge','神兵坊',20000,'全员获青霜剑，武力提升 5 点'],
 ['spy','天机阁',25000,'奇遇前查看两种选择的胜算'],
 ['school','春秋书院',3000,'六人获藏书印和 30 修为，读写史册始终免费'],
 ['escort','镖局',30000,'抵达异城额外得 120 两，联手经商双方各多得 80 两'],
 ['estate','鳗门山庄',100000,'落成山庄全景，六人获天下第一庄称号与 200 修为']
].map(([key,name,cost,perk])=>({key,name,cost,perk}))
export const supplies = {silver:['银两',1],wood:['木材',50],stone:['石料',100],scroll:['武学秘籍',500]}
export const souvenirs = ['桃花笺','西湖折扇','秦淮花灯','黔山玉佩','六侠同心结','锦官蜀锦']
export const built=(s,key)=>!!s.guild?.[key]?.finished
export const trainingLimit=s=>built(s,'arena')?4:3
export const stage=s=>[0,1,3,6,9].filter(n=>Object.values(s.guild||{}).filter(x=>x.finished).length>=n).length
export const odds=(p,i)=>Math.min(1,(p.stats[i]+(p.id===4?12:p.id===2&&i===1?15:0))/110)
export function upgrade(s){
 s.guild??={}
 s.letters??=[]
 s.tables??=[]
 for(const p of s.players){
  p.stock??={wood:0,stone:0,scroll:0}
  p.dice??={games:0,wins:0,losses:0,bluffs:0,catches:0}
 }
 return s
}
function requireThat(ok,msg='无效操作'){if(!ok)throw Error(msg)}
function award(p,t){if(!p.titles.includes(t))p.titles.push(t)}
export function sharedAction(s,id,q,now,uid){
 const p=s.players[id],date=day(now)
 if(q.type==='collect'){
  requireThat(p.collected!==date,'今日物资已领，明日再来')
  p.collected=date
  const silver=200+(built(s,'inn')?80:0)
  p.silver+=silver
  p.stock.wood+=6;p.stock.stone+=3;p.stock.scroll++
  let tip=''
  if(built(s,'treasury')&&s.dividend!==date){
   s.dividend=date
   for(const member of s.players)member.silver+=50
   tip=' · 聚宝阁全门各分 50 两'
  }
  return '领到 '+silver+' 两、木材 6、石料 3、秘籍 1'+tip
 }
 if(q.type==='donate'){
  const b=buildings.find(x=>x.key===q.building)
  requireThat(b&&Object.hasOwn(supplies,q.resource)&&Number.isSafeInteger(q.amount)&&q.amount>0)
  const [label,unit]=supplies[q.resource]
  const g=s.guild[b.key]??={total:0,by:Array(6).fill(0)}
  requireThat(!g.finished,'此处已竣工')
  const wallet=q.resource==='silver'?p:p.stock
  const value=q.amount*unit
  requireThat(value<=b.cost-g.total,'进度有变，请按剩余额度捐献')
  requireThat(wallet[q.resource]>=q.amount,label+'不足')
  wallet[q.resource]-=q.amount
  g.total+=value;g.by[id]+=value
  if(g.total<b.cost)return '已为'+b.name+'捐献'+label+' × '+q.amount
  g.finished=now
  for(const member of s.players){
   if(b.key==='forge'){member.bag.push('青霜剑');member.stats[0]=Math.min(100,member.stats[0]+5)}
   if(b.key==='school'){member.bag.push('春秋藏书印');member.xp+=30}
   if(b.key==='estate'){award(member,'天下第一庄');member.xp+=200}
  }
  const cast=heroes.map(h=>h.id),best=cast.filter(i=>g.by[i]===Math.max(...g.by)).map(i=>heroes[i].name).join('、')
  const title='筑城总舵 · '+b.name+'落成'
  const stamp=new Date(now+28800000).toISOString().slice(11,16)
  const list=cast.map(i=>heroes[i].name+' '+g.by[i]+' 两').join('、')
  const category='门派诏令',issue=1+Math.max(0,...s.articles.filter(a=>a.category===category&&a.date.slice(0,4)===date.slice(0,4)).map(a=>a.issue))
  s.articles.unshift({id:uid(),author:0,system:true,title,date,cast,category,issue,status:'published',published:now,rev:1,cheers:[],comments:[],votes:{},assist:{},
   html:'<p>是日 '+stamp+'，'+b.name+'告成。首功当记'+best+'。</p><p>六侠出资（物资折银）</p><p>'+list+'。</p><blockquote>'+b.perk+'。</blockquote>'})
  return b.name+'已竣工，诏令已载入编年史'
 }
 if(q.type==='letter'){
  requireThat(Number.isInteger(q.to)&&heroes[q.to]&&q.to!==id,'请选择另一位少侠')
  requireThat(typeof q.body==='string'&&q.body.trim()&&q.body.length<=2000,'书信应为 1 至 2000 字')
  requireThat(Number.isSafeInteger(q.silver)&&q.silver>=0,'请输入非负整数银两')
  requireThat(q.gift===''||souvenirs.includes(q.gift),'信物有误')
  requireThat(typeof q.nonce==='string'&&/^[\w-]{8,80}$/.test(q.nonce),'请重新落笔')
  requireThat(!s.letters.some(x=>x.from===id&&x.nonce===q.nonce),'此信已寄出，请查阅去信')
  requireThat(q.silver<=p.silver,'银两不足')
  p.silver-=q.silver
  s.players[q.to].silver+=q.silver
  s.letters.unshift({id:uid(),from:id,to:q.to,city:p.city,body:q.body.trim(),silver:q.silver,gift:q.gift,nonce:q.nonce,date,sent:now})
  return '飞鸽已抵，书信与随礼已送达'
 }
 if(q.type==='openLetter'){
  const letter=s.letters.find(x=>x.id===q.id&&x.to===id)
  requireThat(letter,'信笺仅限收信人亲启')
  letter.read??=now
  return ''
 }
 throw Error('未知指令')
}

// One private hand per seat. Negative seats are automated guests.
export const seatName=id=>id<0?['杜掌柜','竹叶青','裴三','小二','白衣客'][-id-1]:heroes[id]?.name
export const matches=(hand,face)=>hand.filter(x=>x===face||x===1).length
export const higher=(last,count,face)=>!last||count>last.count||(count===last.count&&face>last.face)
export const tableFor=(s,id)=>s.tables?.find(t=>t.seats.includes(id))
export const turnKey=t=>[t.id,t.round,t.bids.length].join(':')
export function tableView(t,id){
 const {hands,...publicTable}=t
 if(!t.seats.includes(id))return {id:t.id,host:t.host,city:t.city,phase:t.phase,seats:t.seats}
 if(t.phase==='over')return t
 return {...publicTable,hands:hands?.[id]?{[id]:hands[id]}:{}}
}
export const distinctions=[
 ['初入骰坛','完成首局'],['酒桌影帝','虚报获胜 10 局'],['火眼金睛','识破虚报 20 次'],
 ['五骰至尊','五颗同点'],['鳗门骰王','累计获胜 100 局'],['六侠同桌','六侠完成同一局']
]
function settle(s,t,id,now){
 const bid=t.bids.at(-1)
 requireThat(bid,'尚未有人叫骰')
 const total=t.seats.reduce((sum,i)=>sum+matches(t.hands[i],bid.face),0)
 const caught=total<bid.count,winner=caught?id:bid.id,loser=caught?bid.id:id
 t.result={total,winner,loser,opener:id,caught}
 t.phase='over'
 const six=t.seats.filter(i=>i>=0).length===6
 for(const i of t.seats.filter(i=>i>=0)){
  const p=s.players[i],d=p.dice
  d.games++
  if(i===loser)d.losses++
  if(i===winner){
   d.wins++
   if(caught)d.catches++
   // A winning bluff contains no matching die in the bidder's own cup.
   else if(!matches(t.hands[i],bid.face))d.bluffs++
  }
  const achieved=[true,d.bluffs>=10,d.catches>=20,new Set(t.hands[i]).size===1,d.wins>=100,six]
  achieved.forEach((yes,k)=>{if(yes)award(p,distinctions[k][0])})
 }
 if(six)s.events.unshift({date:day(now),cast:t.seats.slice(),type:'酒令',text:'六侠同桌，'+seatName(winner)+'胜出，'+seatName(loser)+'惜败。',award:'六侠同桌'})
}
function bidOrOpen(s,t,id,count,face,now){
 if(count===null)return settle(s,t,id,now)
 requireThat(Number.isInteger(count)&&count>=1&&count<=t.seats.length*5&&Number.isInteger(face)&&face>=1&&face<=6,'叫骰超出范围')
 requireThat(higher(t.bids.at(-1),count,face),'须加数量，或同数量提高点数')
 t.bids.push({id,count,face})
 t.turn=t.seats[(t.seats.indexOf(id)+1)%t.seats.length]
}
function bots(s,t,now,rand){
 while(t.phase==='play'&&t.turn<0){
  const id=t.turn,last=t.bids.at(-1),hand=t.hands[id]
  const expected=matches(hand,last.face)+(t.seats.length-1)*5*(last.face===1?1:2)/6
  if(last.count>expected+rand()*1.8||last.count===5*t.seats.length&&last.face===6){
   bidOrOpen(s,t,id,null,null,now);break
  }
  const options=[]
  for(let face=1;face<=6;face++){
   const count=last.count+(face<=last.face?1:0)
   if(count<=5*t.seats.length)options.push({face,count,score:matches(hand,face)+rand()*2-count})
  }
  const pick=options.sort((a,b)=>b.score-a.score)[0]
  bidOrOpen(s,t,id,pick.count,pick.face,now)
 }
}
export function diceAction(s,id,q,now,uid,rand){
 const mine=tableFor(s,id)
 if(q.type==='seat'){
  requireThat(!mine,'请先离开当前酒桌')
  if(q.table){
   const t=s.tables.find(x=>x.id===q.table)
   requireThat(t?.phase==='waiting'&&t.seats.length<6,'此桌已开局或客满')
   t.seats.push(id)
  }else{
   requireThat(Number.isInteger(q.bots)&&q.bots>=0&&q.bots<=5)
   s.tables.push({id:uid(),host:id,city:s.players[id].city,phase:'waiting',round:0,seats:[id,...Array.from({length:q.bots},(_,i)=>-i-1)],bids:[]})
  }
  return ''
 }
 const t=mine
 requireThat(t&&q.table===t.id&&q.turn===turnKey(t),'酒局有变，请刷新后重试')
 if(q.type==='leave'){
  requireThat(t.phase!=='play'||now-t.updated>=120000,'两分钟无人行动后可散席')
  if(t.host===id||t.phase==='play')s.tables.splice(s.tables.indexOf(t),1)
  else t.seats=t.seats.filter(i=>i!==id)
  return '已离席'
 }
 if(q.type==='roll'){
  requireThat(t.host===id&&t.phase!=='play'&&t.seats.length>=2,'需桌主和至少两席')
  t.phase='play';t.round++;t.bids=[];t.turn=id;t.result=null
  t.hands=Object.fromEntries(t.seats.map(i=>[i,Array.from({length:5},()=>1+Math.floor(rand()*6))]))
 }else{
  requireThat(t.phase==='play'&&t.turn===id,'还未轮到你')
  requireThat(q.type==='open'||q.type==='bid'&&q.count!==null)
  bidOrOpen(s,t,id,q.type==='open'?null:q.count,q.face,now)
  bots(s,t,now,rand)
 }
 t.updated=now
 return ''
}
