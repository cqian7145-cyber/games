import {day,heroes} from './lore.js'
import {supplies} from './companions.js'

export const campaigns=[
 ['黄泥冈风云','日头毒辣，押送生辰纲的车队正在松林歇脚。山下饥民排了三里长队。','借道运粮','设棚赈济','黄泥济世'],
 ['风雪山神庙','雪压草料场，庙外有人提着火把。林教头尚不知情。','先救林冲','截下火把','雪夜义士'],
 ['大名府救义士','城门落锁，狱中传出一张血书。更鼓三响之前，必须定下接应之计。','地道接应','乔装入城','大名府奇谋'],
 ['六侠护送','渡口雾起，三车药材急送筑城。船家只肯载一车过河。','分队护船','轻骑探路','千里同袍'],
 ['鳗门筑城','山洪冲坏山庄东墙，旧祠和粮库只能先保一处。','夯土护祠','引水保粮','山河共筑']
]
export const themes=[['秦淮夜泊','一舟摇碎半江月'],['故人重逢','六盏灯明千里近'],['春山听雨','隔帘新雨催琴响']]
const ok=(v,t='无效的聚义令')=>{if(!v)throw Error(t)}
function words(s,n){
 ok(typeof s==='string'&&s.trim()&&s.length<=n,'请填写 1 至 '+n+' 字')
 return s.trim()
}
const seats=()=>heroes.map(h=>h.id)
const name=i=>heroes[i].name
const ids=entries=>Object.keys(entries).map(Number)
const hour=3600000
function event(s,at,type,text,cast,award,plate){
 s.events.unshift({date:day(at),at,type,text,cast:[...new Set(cast)],award,plate})
}
function transfer(p,delta,at,label){
 ok(Number.isSafeInteger(delta)&&p.silver+delta>=0,'银两不足')
 p.silver+=delta
 p.ledger.unshift({at,label:'聚义堂 · '+label,delta,balance:p.silver})
}
export function due(s,now){
 return ['polls','bounties'].some(k=>s.assembly?.[k]?.some(x=>!x.result&&now>=x.end))
}
export function closeDue(s,now){
 if(!due(s,now))return
 for(const x of s.assembly.polls)if(!x.result&&now>=x.end){
  const totals=x.options.map((_,i)=>Object.values(x.votes).filter(v=>i===v).length)
  const win=totals.findIndex(n=>n>=(x.all?6:4))
  x.result=(win<0?'未达票数':'议定「'+x.options[win]+'」')+' · '+totals.join(' / ')+' 票'
  event(s,x.end,'议事',x.title+' · '+x.options.join(' / ')+' · '+x.result,[x.author,...ids(x.votes)],undefined,'scroll')
 }
 for(const x of s.assembly.bounties)if(!x.result&&now>=x.end){
  x.result='到期未核发，退回 '+x.amount+' 两'
  transfer(s.players[x.author],x.amount,now,'悬赏退回 · '+x.title)
  event(s,x.end,'悬赏',x.title+' · '+x.result,[x.author,...ids(x.proofs)],undefined,'board')
 }
 s.rev++
}
export function donation(s,id,q,now){
 const p=s.players[id],value=q.amount*supplies[q.resource][1],year=day(now).slice(0,4)
 p.annualBuild??={}
 p.annualBuild[year]=(p.annualBuild[year]||0)+value
}
export function assemble(s,id,q,now,uid){
 const a=s.assembly??={polls:[],bounties:[],journeys:{},poems:[]}
 const p=s.players[id],year=day(now).slice(0,4)
 function listing(rows){
  ok(Number.isSafeInteger(q.end)&&q.end-now>=60000&&q.end-now<=31*24*hour,'截止时间须在一分钟至三十一天内')
  ok(rows.filter(x=>!x.result&&x.author===id).length<5,'同时最多发起五项')
  return {id:uid(),author:id,title:words(q.title,60),at:now,end:q.end}
 }
 function find(rows){
  const x=rows.find(r=>r.id===q.entry)
  ok(x&&!x.result&&now<x.end,'已经截止或结清')
  return x
 }
 switch(q.action){
 case 'propose':{
  ok(Array.isArray(q.options)&&q.options.length>=2&&q.options.length<=5,'请列出二至五个选项')
  const options=Array.from(q.options,x=>words(x,24))
  ok(new Set(options).size===options.length,'选项不可重复')
  a.polls.unshift({...listing(a.polls),options,all:q.all===true,votes:{}})
  return '议帖已发，请六侠落印'
 }
 case 'vote':{
  const x=find(a.polls)
  ok(Number.isInteger(q.choice)&&x.options[q.choice]!==undefined)
  ok(x.votes[id]==null,'你已经投过票')
  x.votes[id]=q.choice
  return '落印为凭'
 }
 case 'journey':{
  ok(Number.isInteger(q.index)&&campaigns[q.index]&&(q.choice===0||q.choice===1))
  const [title,,first,second,award]=campaigns[q.index]
  const key=year+'-'+q.index
  const j=a.journeys[key]??={title,year,choices:{},started:now}
  ok(!j.end&&j.choices[id]==null,'本年已参与此役')
  j.choices[id]=q.choice
  if(ids(j.choices).length<6)return '已留锦囊，待六侠齐聚'
  const count=Object.values(j.choices).filter(v=>v===0).length
  const plan=count===3?'兵分两路':count>3?first:second
  j.end=now
  j.result=plan+'（'+count+' 比 '+(6-count)+'），六人各获 80 两、30 修为'
  for(const member of s.players){
   transfer(member,80,now,title)
   member.xp+=30
   if(!member.titles.includes(award))member.titles.push(award)
  }
  event(s,now,'共赴',title+' · '+j.result,seats(),award,'round')
  return j.result
 }
 case 'post':{
  const x=listing(a.bounties)
  ok(Number.isSafeInteger(q.amount)&&q.amount>0&&q.amount<=100000,'悬赏须为一至十万两整数')
  transfer(p,-q.amount,now,'悬赏托管 · '+x.title)
  a.bounties.unshift({...x,amount:q.amount,proofs:{}})
  return '赏银已托管，请在截止前验收'
 }
 case 'proof':{
  const x=find(a.bounties)
  ok(x.author!==id,'不能自领悬赏')
  x.proofs[id]={body:words(q.body,180),at:now}
  return '已递交凭证'
 }
 case 'pay':{
  const x=find(a.bounties)
  ok(x.author===id&&Number.isInteger(q.winner)&&x.proofs[q.winner]&&heroes[q.winner]&&q.winner!==id,'须由发榜人核验凭证')
  x.winner=q.winner
  x.result=name(x.winner)+' 领赏 '+x.amount+' 两'
  transfer(s.players[x.winner],x.amount,now,'领赏 · '+x.title)
  event(s,now,'悬赏',x.title+' · '+x.proofs[x.winner].body+' · '+x.result,[id,x.winner],undefined,'board')
  return x.result
 }
 case 'verse':{
  ok(Number.isInteger(q.theme)&&themes[q.theme])
  const body=words(q.body,48)
  ok(!a.poems.some(x=>x.author===id&&x.theme===q.theme&&x.body===body),'此句已题')
  ok(a.poems.filter(x=>x.author===id&&day(x.at)===day(now)).length<6,'今日已题六首')
  a.poems.unshift({id:uid(),theme:q.theme,body,author:id,cheers:[],at:now})
  event(s,now,'诗会',name(id)+' 题《'+themes[q.theme][0]+'》 · '+themes[q.theme][1]+'，'+body,[id],undefined,'book')
  return '墨宝已入诗笺'
 }
 case 'applaud':{
  const x=a.poems.find(r=>r.id===q.entry)
  ok(x&&x.author!==id,'请为同门喝彩')
  x.cheers=x.cheers.includes(id)?x.cheers.filter(v=>v!==id):[...x.cheers,id]
  return x.cheers.includes(id)?'满堂喝彩':'收回喝彩'
 }
 default:throw Error('未识别的聚义令')
 }
}
