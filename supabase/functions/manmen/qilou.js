// 绮梦楼与其他营生共用角色银两和 sequence。价格、记忆与剧情进度都由 dispatch 决定。
import {day} from './lore.js'

export const cast = [
 ['shen-qingxian','沈清弦','清商琴师',26,68,'古琴','月白听潮','jade'],
 ['liu-ruyan','柳如烟','绮梦花魁',22,128,'琵琶','一枝浓艳','pin'],
 ['su-yueniang','苏月娘','水袖舞姬',24,58,'水袖','海棠春睡','rouge'],
 ['gu-xichao','顾惜朝','诗箫才女',30,88,'洞箫','夜过秦淮','ink'],
 ['liu-fufeng','柳扶风','弦师',27,58,'二胡','柳岸归舟','jasmine'],
 ['murong-wan','慕容晚','金翎舞姬',34,108,'扇舞','金乌西沉','fan']
].map(([key,name,title,age,fee,art,song,favorite])=>({key,name,title,age,fee,art,song,favorite}))

export const suites=['月白琴室','牡丹镜阁','海棠舞榭','紫藤书斋','茉莉茶寮','金翎水阁']
export const drinks=[['茉莉春茶',12],['梅子酒',20],['梨花白',38]]
export const tracks=i=>[cast[i].song,['寒江雪','渡口春','踏莲歌','梅边笛','柳堤晚','金翎引'][i]]
export const keepsakes=['听潮知音','扇底故人','落花舞伴','灯下同书','茉莉旧交','金翎同游']
const goods = [
 ['酒','plum','青梅小酿',20,'酸甜微醺'], ['酒','flower','桂花稠酒',26,'香甜糯润'],
 ['酒','bamboo','竹叶青',32,'清苦回甘'], ['酒','pear','梨花白',38,'冷香轻盈'],
 ['酒','red','十年女儿红',58,'琥珀陈香'], ['酒','sword','剑南烧春',68,'绵柔辛烈'],
 ['酒','moon','锦江月',88,'冰镇果酿'], ['酒','gold','御窖春',128,'醇厚留香'],
 ['菜','tofu','麻婆豆腐',16,'麻辣烫嫩'], ['菜','chicken','宫保鸡丁',24,'荔枝糊辣'],
 ['菜','pork','回锅肉',28,'蒜苗豆瓣'], ['菜','beef','水煮牛肉',42,'刀口辣椒'],
 ['菜','fish','酸菜鱼',46,'酸鲜开胃'], ['菜','chili','歌乐山辣子鸡',38,'干香酥脆'],
 ['菜','shrimp','鱼香肉丝',22,'泡椒酸甜'], ['菜','duck','樟茶鸭',58,'烟熏茶香'],
 ['菜','cabbage','开水白菜',68,'清汤鲜甜'], ['菜','rice','红糖糍粑',12,'外酥内糯'],
 ['菜','jelly','川北凉粉',14,'红油蒜香'], ['菜','slices','夫妻肺片',36,'椒麻卤香'],
 ['礼','jasmine','茉莉香囊',100,'清香一缕'], ['礼','rouge','芙蓉胭脂',100,'一抹春色'],
 ['礼','ink','松烟墨',100,'磨墨听雨'], ['礼','jade','玉兰簪',300,'温润生光'],
 ['礼','pin','点翠金钗',300,'凤衔牡丹'], ['礼','fan','描金折扇',300,'月下双鹤']
]
export const wares = goods.map(([kind,key,name,price,note])=>({kind,key,name,price,note}))
export const item = key=>wares.find(x=>x.key===key)
export const bondOf = (p,i)=>p.qilou?.friends[i] || {favor:0,visits:0,chapter:0}
export const storyGates = [6,16,26]
export const services = i=>[
 ['call','点名陪席',cast[i].fee,5],['wine','邀约饮酒',20,2],['qin','听琴一曲',30,3],
 ['dance','共赏歌舞',50,4],['solo',cast[i].art+' · '+cast[i].song,48,5],
 ['talk','闲谈',0,0],['choice','应答',0,0],['news','江湖耳报',0,0],['story','往事',0,0],
 ['mediate','从中说和',0,0],['invite','赴花烛之约',0,0],['light','点燃花烛',0,0],['vow','月下寄语',0,0],['leave','散席',0,0]
].map(([key,name,price,gain])=>({key,name,price,gain}))
const ensure=(ok,msg)=>{if(!ok)throw Error(msg)}

export function quote(i,action,items=[]){
 ensure(Number.isInteger(i)&&cast[i],'查无此人')
 ensure(Array.isArray(items)&&items.length<=8,'一席至多八样')
 if(action==='meal'||action==='gift'){
  const list=items.map(item)
  if(action==='gift'){
   ensure(list.length===1&&list[0]?.kind==='礼','请选一份礼物')
   const gift=list[0]
   return {price:gift.price,name:'赠'+gift.name,gain:(gift.price===300?12:6)+(cast[i].favorite===gift.key?4:0)}
  }
  ensure(list.length&&list.every(x=>x?.kind==='菜'||x?.kind==='酒'),'酒菜有误')
  ensure(list.filter(x=>x.kind==='酒').length<=1,'一席限一坛酒')
  return {price:list.reduce((n,x)=>n+x.price,0),name:list.map(x=>x.name).join('、'),gain:Math.min(5,list.length+1)}
 }
 if(action==='concert'){
  ensure(!items.length,'曲目有误')
  return {name:'群芳献艺 · 秦淮六叠',price:88,gain:5}
 }
 if(action==='reserve'||action==='requestSong'){
  const [song,room,drink]=items
  ensure(song===0||song===1,'请选择曲目')
  const name=cast[i].art+' · '+tracks(i)[song]
  if(action==='requestSong'){
   ensure(items.length===1,'曲目有误')
   return {name,price:48,gain:5}
  }
  ensure(items.length===3&&Number.isInteger(room)&&suites[room]&&Number.isInteger(drink)&&drinks[drink],'请选择雅间和茶酒')
  return {price:88+drinks[drink][1],name:suites[room]+' · '+drinks[drink][0]+' · '+name,gain:6}
 }
 const act=services(i).find(x=>x.key===action)
 ensure(act&&!items.length,'无此项目')
 return act
}

export function visit(p,q,now){
 const {npc:i,action,items=[],answer}=q
 const {price,name,gain}=quote(i,action,items)
 ensure(q.total===price,'价目已变，请重新确认')
 ensure(p.silver>=price,'银两不足，尚未落账')
 const date=day(now)
 const house=p.qilou??={friends:{},table:[]}
 const f=house.friends[i]??=bondOf(p,i)
 let increase=gain
 if(action==='talk'){
  f.visits++
  f.pending=true
  increase=f.talkDay===date?0:2
  f.talkDay=date
 }else if(action==='choice'){
  ensure(f.pending&&(answer===0||answer===1),'请先听完问话')
  delete f.pending
  f.answer=answer
 }else if(action==='story'){
  ensure(f.favor>=storyGates[f.chapter],'这一段往事，她还未说起')
  f.chapter++
  if(f.chapter===3&&!p.titles.includes(keepsakes[i]))p.titles.push(keepsakes[i])
 }else if(action==='news'){
  f.heard=(f.heard||0)+1
 }else if(action==='reserve'){
  house.reservation={room:items[1],drink:items[2],song:items[0],npc:i,end:now+900000}
  house.host=i
  house.table=[]
 }else if(action==='call'){
  ensure(house.host!==i,'她已在席间')
  house.host=i
  house.table=[]
 }else if(action==='meal'){
  house.table=items
  house.diner=i
  f.lastDish=items[0]
 }else if(action==='gift'){
  f.gift=items[0]
 }else if(action==='invite'){
  ensure(f.chapter===3&&f.favor>=26,'尚未收到花烛帖')
  ensure(!f.night,'已在阁中')
  f.night=1
 }else if(action==='light'){
  ensure(f.night===1,'请先赴约')
  f.night=2
 }else if(action==='vow'){
  ensure(f.night===2&&(answer===0||answer===1),'请先点灯，再共叙心愿')
  f.night=3
  f.wish=answer
 }else if(action==='leave'){
  delete f.night
  if(house.host===i)delete house.host
  if(house.diner===i){house.table=[];delete house.diner}
 }
 if(['gift','meal','concert','choice','story','vow','requestSong','solo','wine','reserve'].includes(action)){
  const memory=action==='story'?'说起第'+f.chapter+'段往事':action==='choice'?'闲谈应答'+(answer+1):name
  f.moments=[{at:now,memory},...(f.moments||[])].slice(0,12)
 }
 const before=f.favor
 f.favor=Math.min(100,before+increase)
 f.last=action
 if(price){
  p.silver-=price
  f.lastOrder=name
  // Separate debit even when an arrival is settled in the same request.
  p.ledger.unshift({at:now,label:'绮梦楼 · '+cast[i].name+' · '+name,delta:-price,balance:p.silver})
 }
 return [price?'已付 '+price+' 两':'',f.favor>before?'好感 +'+(f.favor-before):''].filter(Boolean).join(' · ')
}
