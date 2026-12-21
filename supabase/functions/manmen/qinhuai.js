import {day,festival,heroes} from './lore.js'
import {cast,bondOf,item} from './qilou.js'

// 每四个时辰换班，五班轮过全部十五对。只读时钟，离线期间不调用模型。
const ties=[
 ['琴瑟旧识',8,'你又抢了我的拍。','留半拍给我呀，正好回头瞧你。'],
 ['严师舞伴',5,'踩准这一声泛音。','那我故意慢半拍，你还肯等么？'],
 ['诗曲相和',8,'你的小字总写在谱子背后。','怕写在正面，你只顾看字。'],
 ['同门弦友',9,'今夜我想听你领奏。','那便借你的尾音，绕一圈再还。'],
 ['隔帘知音',5,'扇骨敲第三声时，我便停琴。','你若不停，我就多舞一折。'],
 ['争艳密友',7,'我的小雀，怎么飞到你袖口了？','你笑得太响，它来我这儿躲一躲。'],
 ['词牌之争',4,'这一阕，容我改最后一个字。','拿你那支小调来换，我就应你。'],
 ['茶桌知己',8,'这盏怎么比旁人的甜？','有些人嘴硬，得多搁半匙蜜。'],
 ['双姝争台',4,'压轴那一折，你要不要？','你肯站在台下听，我便要。'],
 ['师友',6,'我想学一句不押韵的情诗。','那就念心上人的名字。慢些念。'],
 ['浇花搭档',8,'我跳舞惊落的花可别扫了。','一半熏茶，一半留在你妆匣。'],
 ['舞中对手',5,'不许拿扇子遮，教我那个眼神。','先想想，台下坐着谁。'],
 ['灯下故交',9,'你把茶渍洇成了一轮月。','留着吧，正好给你那句诗配个景。'],
 ['守口如瓶',7,'我给你留了张空白的笺。','好。那一行字，只写给我自己。'],
 ['夜值邻座',6,'你扇上的鹤可要歇歇？','让它落在你那盆茉莉上吧。']
]
export const pairs=cast.flatMap((_,a)=>cast.flatMap((_,b)=>a<b?[[a,b]]:[]))
const states=['廊下合奏','争一折压轴','围炉飞花令','灯下说旧事','新曲试演','临水闲谈']
export function clockwork(now){
 const t=now+28800000,slot=Math.floor(t/28800000),hour=new Date(t).getUTCHours()
 return {slot,period:hour<5?'夜深':hour<11?'早间':hour<17?'午后':hour<20?'薄暮':'入夜',
  holiday:festival(day(now)),weather:['晴','薄雾','疏雨','风清','云开'][(slot+Math.floor(slot/5))%5]}
}
export function salons(s,now){
 const {slot}=clockwork(now),wheel=[0,1,2,3,4].map(x=>(x+slot)%5)
 return [[5,wheel[0]],[wheel[1],wheel[4]],[wheel[2],wheel[3]]].map(([x,y],j)=>{
  const a=Math.min(x,y),b=Math.max(x,y),key=pairs.findIndex(([m,n])=>m===a&&n===b)
  const [tie,base,left,right]=ties[key],record=s.qinhuai?.[key]||{}
  const history=record.history||[],trust=Math.min(10,base+(record.trust||0))
  const kind=(Math.floor(slot/5)+key+j)%states.length,settled=record.settled===slot
  const event=history.find(e=>e.slot===slot&&e.type==='gift')
  const topic=event?'席间见礼':settled?'一笑言和':states[kind]
  const lines=event?[event.text+'，你也看见了？','瞧见了。她把东西收得郑重，我可不去打趣。']:
   settled?['那就一人一半？','好，你起头，我收尾。']:
   kind===1?['这最后一折我想独演。上回台下都没听清收尾。','我连和声都排好了。你倒好，临上台才告诉我。']:
   kind===2?['飞花令，今夜拈个「归」字。','隔水听人问，谁家客未归？该你啦。']:
   kind===3&&trust>=7?[left+' 有件事，只告诉你。',right+' 好，我替你守着。']:[left,right]
  return {key,slot,a,b,tie,topic,lines,trust,history,met:record.met||0,conflict:kind===1&&!settled&&!event,
   closeness:trust>=8?'知己':trust>=6?'相熟':'有所保留'}
 })
}
function note(s,pair,now,type,text,gain){
 const all=s.qinhuai??={}
 const r=all[pair.key]??={met:0,trust:0,history:[]}
 r.met++
 r.trust=Math.min(6,r.trust+gain)
 r.history=[{at:now,slot:pair.slot,type,text},...r.history].slice(0,6)
 return r
}
// 只从已结算的交易或本班真实争执生成公共记录，绝不接收客户端提供的故事文字。
export function witness(s,p,q,now){
 const groups=salons(s,now)
 if(q.action==='mediate'){
  const pair=groups.find(g=>g.key===q.pair&&g.a===q.npc&&g.slot===q.slot&&g.conflict)
  if(!pair)throw Error('这一场争执已散')
  note(s,pair,now,'peace',heroes[p.id].name+' 提议二人各领半折',1).settled=pair.slot
 }
 if(q.action==='concert')for(const pair of groups)note(s,pair,now,'show','同台献艺《秦淮六叠》',1)
 if(q.action==='gift'&&q.publicGift===true){
  const pair=groups.find(g=>g.a===q.npc||g.b===q.npc)
  note(s,pair,now,'gift',heroes[p.id].name+' 赠了'+cast[q.npc].name+item(q.items[0]).name,0)
 }
}
export function circle(s,i,now){
 const group=salons(s,now).find(g=>g.a===i||g.b===i)
 return {
  friends:pairs.flatMap(([a,b],k)=>a===i||b===i?[{name:cast[a===i?b:a].name,tie:ties[k][0],
   trust:Math.min(10,ties[k][1]+(s.qinhuai?.[k]?.trust||0)),shared:s.qinhuai?.[k]?.history.slice(0,2).map(e=>e.text)||[]}]:[]),
  activity:group.topic,with:cast[group.a===i?group.b:group.a].name
 }
}
export const endings=[
 ['渡口留琴','她把新弦送上渡船，约你每年谷雨来听江潮。','一曲随舟','你们没留姓名。后来江上每条小舟都会哼那首调。'],
 ['小雀双栖','她把小雀绣在两把扇上，合起来才是一枝春。','归乡小调','她带着你的和声回乡，唱完这一折，终于不用假装忘词。'],
 ['第十步','第九步你稳稳接住了她。第十步，是她牵着你走的。','花落无声','她独自跳完了最后一步，落下的花瓣全在你掌里。'],
 ['一笺两印','两枚指印成了书坊的印记，专替不识字的人捎平安。','留白','她把纸裁成两半。你们约定，下回各带半张来见。'],
 ['并窗春色','第七盆茉莉落在你窗边，她说要亲自来验花。','一楼花香','你们把新芽送给了值夜人，今后总有人记得添水。'],
 ['月下停扇','她收起扇子，头一回大方牵你的手去看河灯。','鹤归远山','她独自走完那条山路，回来送你一根绣着云的扇骨。']
]
export function finale(p,i){
 const f=bondOf(p,i)
 if(f.chapter!==3||f.wish==null)return null
 const k=f.wish*2
 return {title:endings[i][k],text:endings[i][k+1],answer:f.answer}
}
