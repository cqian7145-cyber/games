import {heroes,cities,day} from './lore.js'
import {built} from './companions.js'

export const wines=[
 ['桃花酿',18,'桃花坞里桃花庵，桃花庵下桃花仙。','唐寅《桃花庵歌》','薄红入盏，春意比酒先到。','#e68d81'],
 ['桂花酿',24,'欲买桂花同载酒，终不似，少年游。','刘过《唐多令》','碎金浮香，等一位旧友。','#ebb344'],
 ['英雄醉',28,'浊酒一杯家万里，燕然未勒归无计。','范仲淹《渔家傲》','粗碗盛烈酒，留给远行人。','#b56932'],
 ['女儿红',36,'劝君更尽一杯酒，西出阳关无故人。','王维《送元二使安西》','陈坛新启，贺今日重逢。','#b64e35'],
 ['竹叶青',22,'独坐幽篁里，弹琴复长啸。','王维《竹里馆》','一盏青碧，好听半窗雨。','#97b675'],
 ['梅雪酿',32,'晚来天欲雪，能饮一杯无？','白居易《问刘十九》','白瓷映雪，梅香藏在盏底。','#e2edf0'],
 ['黔山醇',48,'故乡何处是，忘了除非醉。','李清照《菩萨蛮》','山雾散尽，仍记得筑城灯火。','#eac99e'],
 ['六侠同归',88,'江湖万里各西东，幸有今宵酒一盅。','鳗门六侠 · 同归辞','此坛留待六人归筑，往后年年重开。','#fdd566']
]
export const dishes=[
 ['凯里酸汤鱼',48],['黔味辣子鸡',36],['花溪牛肉粉',12],['豆腐圆子',10],['黔式宫保鸡丁',28],['黔山糯米饭',8],
 ['麻婆豆腐',18],['回锅肉',28],['水煮牛肉',42],['夫妻肺片',26],['东坡肘子',58],['担担面',10],
 ['西湖醋鱼',48],['龙井虾仁',42],['东坡肉',36],['叫花鸡',46],['宋嫂鱼羹',22],['西湖藕粉',8]
]
export const menu=[...wines,...dishes]
export const styles=['独酌','对饮','敬酒','遥敬故友','六侠共饮']
export const escorts=[
 ['城内送货',5,20,'低','街坊托你送一箱书。牛皮纸上写着，雨急，书不能湿。'],
 ['商旅护送',15,60,'低','茶商携母返乡，车帘里一直有人问，前面可见家山？'],
 ['山道走镖',30,120,'中','杨志同行。箱中所封是山村入冬的药材，过了霜降就迟了。'],
 ['千里重镖',60,260,'高','林冲背枪立在关外。一封洗冤的证词，要送到千里之外。'],
 ['六侠联合护镖',120,900,'高','六人押送一船赈粮。沿岸灯火明灭，皆是等米下锅的人家。']
]
export const roads=[
 ['山雨阻路','夜雨浸透山径，脚夫望着你，等一句话。','结伴缓行',6,'辨认旧道',1],
 ['马车损坏','车轴折在古驿，天已向晚。','合力推车',0,'求助驿卒',2],
 ['故人相遇','武松认出了故乡的口音，邀你在渡头小坐。','叙旧问路',2,'守约先行',4],
 ['山贼拦路','鲁智深上前一看，拦路的尽是失了田的乡民。','分粮解困',6,'劝其归乡',2],
 ['商旅赠礼','行商捧来一匣酬礼，说前头还有一段苦路。','推辞守信',4,'分赠同伴',6]
]
export const tales=[
 ['黄泥冈风云',180,'《水浒传》智取生辰纲','晁盖等人取走生辰纲，押送的杨志却从此无处容身。眼前这笔不义财，也是旁人的身家性命。','分粮给饥户',6,'留下盘缠',1,'村口终于升起炊烟。','脚夫仍在为短少的银子奔走。'],
 ['风雪山神庙',120,'《水浒传》林教头风雪山神庙','林冲一再忍让，草料场的一把火仍把他逼进风雪。古庙里，另一个无辜的人正等你开门。','护他离城',0,'先求自保',4,'天亮时，雪里多了两行并肩的脚印。','门闩落下，那声叩门却留在了心里。'],
 ['沂岭救困',100,'《水浒传》黑旋风沂岭杀四虎','李逵接母上山，终未能把一碗水送回母亲身边。岭下又有人寻亲，风里传来微弱的呼声。','停步寻亲',4,'先送财货',1,'山脚亮着一豆灯，等到了归人。','银钱如数送到，寻人的灯笼还在山间。'],
 ['大名府救义士',240,'《水浒传》梁山泊救卢俊义','卢俊义蒙冤入狱，城中百姓却不该替官府还债。你能为多少人留一条生路？','安顿百姓',1,'只顾故交',6,'几家人带着孩子平安出城。','义士获救，街坊却在清点损失。'],
 ['惩治恶霸',80,'《水浒传》鲁提辖拳打镇关西','鲁达为金氏父女出头，也赔上了自己的安稳日子。今日告状的老者，怕的是你走之后。','护送苦主',2,'收钱了事',0,'老者第一次敢抬眼看那块衙门匾。','恶霸交了钱，老人又低下头去。'],
 ['六侠聚义',1200,'鳗门原创 · 水泊夜话','六人在水泊点灯立誓。受人敬重易，替人承担难。此刻有人要你们交出私藏的赈银。','开仓赈乡',6,'留银壮寨',1,'江岸千盏纸灯，照亮六侠归途。','寨门高了，门外的来客却少了。']
]
export const relics=[
 ['易筋经','心法','绝品',4,'旧纸折处，尽是同一双手留下的汗痕。世人问他如何脱胎换骨，他只把昨日做过的事，又做了一回。'],
 ['太极拳经','拳谱', '孤本',4,'末页只有一个空圈。写经人说，若逢人便想分出高下，纵然百战百胜，也走不出这个圈。'],
 ['五禽戏','心法','珍本',7,'虎扑鹿顾，熊摇鸟伸。病榻上的老人描完最后一只鹤，搁笔说，来年春日，我想亲自去看它。'],
 ['越女剑诀','剑谱','孤本',0,'竹简削得极薄，剑势到断处戛然而止。后人补了百招，终不及那一瞬，剑下尚可留人。'],
 ['岳家枪','招式','珍本',6,'枪谱背面另记着几百个小名。将军在阵前认旗，在营里，认得每一个要回家的人。'],
 ['八卦掌','招式','珍本',1,'一张旧图，脚印绕树成环。走到原处，已知身后有路，心里也就不急着把人逼到绝处。'],
 ['青龙偃月刀','神兵','绝品',0,'刀背寒光里映着一座孤城。有人说重在八十二斤，也有人说，重在当年答应过的一句话。'],
 ['龙泉剑','神兵','孤品',0,'七星隐在秋水中。它换过十二任主人，最钝的一道缺口，是用来斩断囚车上的铁锁。'],
 ['干将','神兵','绝品',6,'鞘里刻着另一个名字。世间最锋利的东西，偏偏记得自己曾同谁一道受过炉火。'],
 ['莫邪','神兵','绝品',4,'刃上有一线不灭的火色。独自远行的人见了，常会想起一扇终夜不曾熄灯的窗。'],
 ['鱼肠剑','神兵','孤品',1,'锋藏鱼腹，名留青史。卷轴最末一行写得很轻，事成之后，谁替故人把酒温好？'],
 ['孙膑兵法','兵书','残卷',1,'缺去的竹简比留下的更多。懂得有所不为，是从这半卷残书里，读出的第一件事。']
]
export function provisions(s){
 s.feast??={orders:[],poems:[],round:0}
 s.bands??={}
 for(const p of s.players){
  p.sequence??=0;p.ledger??=[];p.relics??=[];p.honor??=0
  if(Object.hasOwn(p.stock,'scroll')){
   p.oldScrolls=(p.oldScrolls||0)+p.stock.scroll
   delete p.stock.scroll
  }
 }
}
const ensure=(ok,msg='无效委托')=>{if(!ok)throw Error(msg)}
const ids=[0,1,2,3,4,5]
export const price=items=>items.reduce((sum,i)=>sum+menu[i][1],0)
export const share=(sum,who)=>Math.floor(sum/6)+(who<sum%6?1:0)
export function dues(order,id){
 if(order.bill!=='split')return id===order.host?price(order.items):0
 return share(price(order.items.filter(i=>i<8)),id)+(id===order.host?price(order.items.filter(i=>i>=8)):0)
}
export const cupAvailable=(order,id)=>order.items.some(i=>i<8)&&(order.bill==='self'?order.host===id:true)&&!order.drunk.includes(id)
export function service(s,id,q,now,uid){
 const f=s.feast,p=s.players[id],pending=f.pending
 function serve(order){
  for(const x of s.players)ensure(x.silver>=dues(order,x.id),heroes[x.id].name+'银两不足，未扣款')
  for(const x of s.players)x.silver-=dues(order,x.id)
  f.orders.unshift({...order,at:now,drunk:[]})
  f.round++
  return '酒菜已上桌，共计 '+price(order.items)+' 两'
 }
 if(q.type==='order'){
  ensure(['self','host','split'].includes(q.bill)&&Array.isArray(q.items)&&q.items.length>0&&q.items.length<=12,'每单限十二样酒菜')
  ensure(q.items.every(i=>Number.isInteger(i)&&menu[i])&&q.items.filter(i=>i<8).length<=1,'一席一坛，酒菜有误')
  ensure(!q.items.includes(7)||s.gathered,'六侠归筑后方能启封')
  ensure(f.orders.filter(o=>o.host===id).length<24,'桌上已满，请先撤下旧席')
  const o={id:uid(),host:id,items:q.items,bill:q.bill}
  ensure(p.silver>=dues(o,id),'银两不足')
  if(q.bill!=='split')return serve(o)
  ensure(!pending&&q.items.some(i=>i<8),'请先选酒，或处理上一份酒单')
  f.pending={...o,agreed:[id]}
  return '候其余五侠确认，尚未扣款'
 }
 if(q.type==='signBill'){
  ensure(pending&&q.order===pending.id,'酒单已变')
  if(!q.accept){delete f.pending;return '酒单已撤销，无人扣款'}
  ensure(!pending.agreed.includes(id)&&f.orders.filter(o=>o.host===pending.host).length<24,'此单已确认或酒桌已满')
  ensure(p.silver>=dues(pending,id),'银两不足')
  pending.agreed.push(id)
  if(pending.agreed.length<6)return '已签单，六人到齐才扣款'
  delete f.pending
  return serve(pending)
 }
 if(q.type==='clearDish'){
  const order=f.orders.find(o=>o.id===q.order)
  ensure(order?.host===id,'仅点单者可撤席')
  ensure(order.bill!=='split'||order.drunk.length===6||now-order.at>=86400000,'平摊的酒请留给其他人，一日后可撤席')
  f.orders=f.orders.filter(o=>o!==order)
  return '酒席已撤'
 }
 if(q.type==='poem'){
  ensure(typeof q.body==='string'&&q.body.trim()&&q.body.length<=160,'诗笺限一百六十字')
  ensure(!p.lastVerse||now-p.lastVerse>=5000,'稍后再题')
  p.lastVerse=now
  f.poems.unshift({id:uid(),by:id,at:now,body:q.body.trim()})
  return '已题于醉仙楼诗壁'
 }
 const order=f.orders.find(o=>o.id===q.order)
 ensure(order&&cupAvailable(order,id)&&Number.isInteger(q.style)&&styles[q.style],'此席无酒，先点一坛')
 const directed=q.style>0&&q.style<4
 if(directed)ensure(Number.isInteger(q.to)&&heroes[q.to]&&q.to!==id,'请选择故人')
 if(q.style===4)ensure(order.bill!=='self','共饮请用东道主或平摊席')
 const wine=order.items.find(i=>i<8)
 const cup={id,at:now,wine,style:q.style,to:directed?q.to:null,order:order.id}
 if(q.style===1||q.style===4){
  const members=q.style===4?ids:[id,q.to]
  ensure(order.bill!=='self'&&members.every(i=>cupAvailable(order,i)),'请另点一坛共享的酒，待故人入席')
  const request=order.request
  if(!request||now-request.at>120000){
   order.request={...cup,members,ready:[id]}
   return '邀约已发，候故人举杯'
  }
  ensure(request.style===q.style&&(q.style===4||q.to===request.id)&&request.members.includes(id)&&!request.ready.includes(id),'请等待同席回应')
  request.ready.push(id)
  if(request.ready.length<members.length)return '已应邀，静候同席'
  order.drunk.push(...request.members)
  f.cup={...request,at:now}
  delete order.request
 }else{
  ensure(!order.request||now-order.request.at>120000,'本坛正候共饮，稍后再试')
  order.drunk.push(id);f.cup=cup
 }
 return ''
}

export const nameOf=j=>j.kind==='escort'?escorts[j.index][0]:tales[j.index][0]
export const groupKey=(kind,index)=>kind==='escort'&&index===4||kind==='raid'&&index===5?kind:null
export function route(p){
 return cities.filter(c=>c.id!==p.city&&c.need<=p.xp)
}
export function missions(s,id,q,now,uid,rand){
 const p=s.players[id],date=day(now)
 if(q.type==='quitBand'){
  const group=s.bands[p.waiting]
  ensure(group?.id===q.group&&group.ids.includes(id),'邀约已变')
  group.ids=group.ids.filter(i=>i!==id)
  if(!group.ids.length)delete s.bands[p.waiting]
  delete p.waiting
  return '已退出邀约'
 }
 if(q.type==='acceptJob'){
  const {kind,index}=q,escort=kind==='escort'
  ensure((escort||kind==='raid')&&Number.isInteger(index)&&(escort?escorts:tales)[index])
  const team=groupKey(kind,index)
  ensure(!p.job&&!p.waiting&&!p.trip,'另有行程未了')
  const band=s.bands[kind]
  if(team&&band)ensure(q.group===band.id,'请确认最新邀约')
  const dest=team&&band?band.dest:escort&&index>0?q.dest:p.city
  ensure(Number.isInteger(dest)&&cities[dest]&&p.xp>=cities[dest].need&&(team||!escort||index===0||dest!==p.city),'请另选一处可达城池')
  if(!escort)ensure(p.raids?.[index]!==date,'此事今日已了')
  if(team){
   const g=s.bands[kind]??={id:uid(),dest,ids:[]}
   g.ids.push(id);p.waiting=team
   if(g.ids.length<6)return '已签名 · '+g.ids.length+' / 6'
   delete s.bands[kind]
  }
  const members=team?ids:[id]
  const job={id:uid(),kind,index,start:now,end:now+(escort?escorts[index][1]*60000:0),event:escort?Math.floor(rand()*roads.length):index,members}
  for(const who of members){
   const x=s.players[who]
   delete x.waiting
   if(!escort){x.raids??={};x.raids[index]=date}
   x.job={...job,dest:escort?dest:x.city}
  }
  return nameOf(job)+(escort?' · 镖已启程':' · 请作决断')
 }
 const job=p.job
 ensure(job&&q.job===job.id&&now>=job.end&&[0,1].includes(q.choice),'委托尚未到期或已结清')
 const {kind,index,event,members}=job,escort=kind==='escort',choice=q.choice
 const meta=escort?escorts[index]:tales[index],story=escort?roads[event]:meta
 const stat=story[(escort?3:5)+choice*2]
 const score=members.reduce((sum,i)=>sum+s.players[i].stats[stat],0)/members.length
 const chance=escort?Math.min(.99,.64+score/250-index*.065):Math.min(.89,.25+score/220+choice*.08)
 const ok=rand()<chance
 const base=(escort?meta[2]:meta[1])/members.length
 const amount=escort?(ok?base:Math.floor(base*.75)):(ok?base:0)
 const honor=escort?Number(ok):choice?(ok?-3:-5):(ok?5:1)
 const ending=escort?ok?'镖旗如约入城，委托人亲手接下镖单。':'路上折损货物，扣去四分之一镖银。':ok?story[8+choice]:choice?'私心误事，失了乡亲的信任。':'此番未成。有人记得，你曾为他停步。'
 const text=nameOf(job)+' · '+story[(escort?2:4)+choice*2]+'。'+ending
 for(const who of members){
  const x=s.players[who]
  ensure(x.job?.id===job.id,'本次已结清')
  if(escort&&x.city!==job.dest){
   x.city=job.dest
   if(!x.visits.includes(x.city))x.visits.push(x.city)
   s.events.unshift({date,type:'行旅',city:x.city,cast:[who],text:heroes[who].name+' 走镖抵达'+cities[x.city].name})
  }
  delete x.job
  x.honor+=honor
  const xp=Math.ceil((ok?15:5)*(built(s,'library')?1.1:1))
  x.xp+=xp
  const riskLoss=!escort&&!ok?Math.min(x.silver,Math.ceil(base*.1)):0
  const change=amount-riskLoss
  x.silver+=change
  let found
  const pool=relics.map((_,i)=>i).filter(i=>!x.relics.some(v=>v.key===i))
  if(ok&&pool.length&&rand()<(escort ? .14+index*.05 : .32)){
   found=pool[Math.floor(rand()*pool.length)]
   const [title,,,attribute]=relics[found]
   x.relics.unshift({key:found,at:now,origin:nameOf(job)})
   const gain=Math.min(2,100-x.stats[attribute])
   x.stats[attribute]+=gain
   x.relics[0].gain=gain
   s.events.unshift({type:'奇遇',date,cast:[who],text:heroes[who].name+' 在「'+nameOf(job)+'」中偶得'+title})
  }
  let bonus=0
  if(built(s,'inn')&&x.innBonus!==date){x.innBonus=date;bonus+=80;x.silver+=80}
  x.receipt={id:job.id,text,ok,at:now,change,bonus,xp,honor,found}
 }
 if(built(s,'treasury')&&s.dividend!==date){
  s.dividend=date
  for(const x of s.players){
   x.silver+=50
   if(x.receipt?.id===job.id)x.receipt.bonus+=50
  }
 }
 s.events.unshift({type:escort?'走镖':'聚义',date,cast:members,text:(members.length>1?'六侠':heroes[id].name)+' · '+text})
 return (ok?'功成':'有失')+' · '+nameOf(job)
}
export function transactions(s,original,q,now){
 for(const x of s.players){
  const delta=x.silver-original.players[x.id].silver
  if(!delta)continue
  const meal=q.type==='order'||q.type==='signBill'
  const label=meal?'醉仙楼 · '+s.feast.orders[0].items.map(i=>menu[i][0]).join('、')
   :q.type==='settleJob'?(x.receipt?.id===q.job?x.receipt.text.split(' · ')[0]+(x.receipt.bonus?'（含分红 '+x.receipt.bonus+'）':''):'聚宝阁分红')
   :({letter:'书信往来',donate:'门派营造',start:'行旅路费',choose:'江湖奇遇',festival:'节礼',interact:'同门相助'})[q.type]||'江湖往来'
  x.ledger.unshift({at:now,label,delta,balance:x.silver})
 }
}

