import {Plate} from './Plate'
import React,{useState} from 'react'
import {ChevronLeft,ChevronRight,Download,LockKeyhole,Stamp} from 'lucide-react'
import {cities,heroes,chapter} from './lore'
import {visitedCities,journeyTitle} from './game'
import {Pavilion} from './Atlas'

const scenes=[
 ['锦门春深','一城花雨落衣襟，回首青山送客远。'],
 ['秦淮灯影','画舫穿桥分月色，满河灯火逐人归。'],
 ['甲秀夕照','一水穿城明似镜，故人相候小楼西。'],
 ['西湖晓柳','柳下小舟轻似叶，半湖春水一声钟。'],
 ['山城万灯','灯随石磴登高阁，江抱千家入暮云。'],
 ['黄鹤凌云','江风吹散楼头雾，一对闲云化鹤飞。'],
 ['汉水雄关','风卷旌旗临汉水，长堤一线护襄阳。'],
 ['雁塔晨光','晓日先登千尺塔，长街才响第一鞭。'],
 ['龙门花事','石壁千年看水去，牡丹一夜满城开。'],
 ['虹桥春市','桥上卖花人未散，桥边又过一帆春。'],
 ['枫桥月白','一声钟过枫桥外，月在船头霜在衣。'],
 ['五亭烟柳','一桥横卧春波上，风过五亭香满襟。'],
 ['宫墙初雪','朱墙留得梅花影，白雪无声上殿檐。'],
 ['珠江帆影','千帆带雨回南海，十里潮声入市来。'],
 ['苍洱晴岚','三塔分云山戴雪，一湖澄碧照春风。'],
 ['鸣沙月泉','驼铃摇落斜阳里，沙海深藏一弯月。'],
 ['兰亭曲水','乌篷摇碎桥边月，一曲清溪入竹林。'],
 ['太湖归鹭','塔影半沉湖水碧，一行白鹭过柳梢。'],
 ['南湖书声','书声隔岸随风至，惊起荷间一对鸥。'],
 ['春秋高阁','一地金黄铺古道，秋风翻动小楼书。'],
 ['越王楼晚','一江灯火连星斗，楼上清风正满杯。'],
 ['凌云听涛','三江水急舟如叶，石佛千年坐看潮。'],
 ['娄山云关','山关一角红旗动，万壑松涛送马蹄。'],
 ['飞瀑晴虹','白练垂崖惊宿鸟，水珠飞处见长虹。'],
 ['洞庭落日','落日半沉君山外，湖天还剩一帆红。'],
 ['麓山红叶','半山红叶浮书院，橘子洲头又晚秋。'],
 ['褒斜栈影','石栈盘空衔远岫，一川碧水在足下。'],
 ['麦积烟霞','千龛隐入丹崖里，云从石窟脚边生。'],
 ['黄崖秋望','一线长城穿峻岭，秋风吹尽塞边云。'],
 ['双塔映汾','双塔凌空分暮色，汾河照影入千家。'],
 ['漓江竹筏','一篙点破青峰影，人在烟波画里行。'],
 ['滇池花信','海鸥捎来春消息，满城花事过牌坊。'],
 ['漠河寒夜','万里冰河封客棹，一窗灯火近星辰。'],
 ['崖州潮生','椰影斜分三尺浪，白帆载日过天涯。'],
 ['东山花吹雪','一夜春风吹作雪，隔川灯火过樱桥。'],
 ['雪域金顶','日照红宫千嶂白，风翻经幡一城春。'],
 ['天池照影','雪岭倒悬千顷碧，云边白帐起炊烟。'],
 ['楼兰驼铃','沙海迢迢埋古道，铃声犹认旧城门。']
]
function painting(id){
 const url='/paint-seal-'+id+'.webp'
 return window.MM?.[url]||url
}
function Seal({city}){
 const text=city.name+(city.name.length===2?'行印':'印')
 return <span className="travel-seal" aria-label={city.name+'印章'}>
  {[2,0,3,1].map(i=><span key={i} aria-hidden="true">{text[i]}</span>)}
 </span>
}
function firstVisit(s,p,c){
 if(c.id===heroes[p.id].home)return '初始驻地'
 const visit=s.events.findLast(e=>e.type==='行旅'&&e.cast.includes(p.id)&&
  (e.city===c.id||e.city==null&&e.text.startsWith(heroes[p.id].name+' 抵达'+c.name)))
 return visit?'初访 '+visit.date:'旧游留印'
}
const filters=['全卷','已到访','未到访']
export function Album({s,p,go}){
 const [filter,select]=useState(0)
 const collected=visitedCities(p),latest=cities[collected.at(-1)]
 const count=collected.length,complete=p.titles.includes(journeyTitle)
 const owned=collected.map(id=>cities[id])
 const missing=cities.filter(c=>!collected.includes(c.id))
 const list=filter===1?owned:filter===2?missing:[...owned,...missing]
 return <>
  <button className="latest-view" onClick={()=>go('print',latest.id)} aria-label={'欣赏'+latest.name+'纪念画'}>
   <Plate alt="" src={painting(latest.id)}/>
   <span><small>{heroes[p.id].name} · 第{chapter(count)}印</small>
    <b>{latest.name} · {scenes[latest.id][0]}</b>
    <small>{firstVisit(s,p,latest)}　赏画 ›</small></span>
   <Seal city={latest}/>
  </button>
  <div className="album-progress">
   <div className="between"><b>九州山河录</b><span><strong>{count}</strong> / {cities.length} 城</span></div>
   <progress max={cities.length} value={count} aria-label="山河图鉴收集进度"/>
   <small className={complete?'stamp':''}>{complete?'已获称号「'+journeyTitle+'」':'再访 '+missing.length+' 座新城，获称号「'+journeyTitle+'」'}</small>
  </div>
  <div className="album-filters">{filters.map((f,i)=><button key={f} aria-pressed={filter===i} onClick={()=>select(i)}>{f}</button>)}</div>
  <div className="seal-grid">{list.map(c=>{
   const lit=collected.includes(c.id)
   return <button key={c.id} className={lit?'stamped':'undiscovered'} onClick={()=>go(lit?'print':'city',c.id)} aria-label={c.name+(lit?' · 已收录':' · 未到访')}>
    {lit?<Seal city={c}/>:<span className="unseen"><Pavilion id={c.id}/><LockKeyhole/></span>}
    <b>{c.name}</b>
   </button>
  })}</div>
  <small className="center">{list.length?'点朱印赏画，点未访城池查看行程。':'九州诸城皆有足迹。'}</small>
 </>
}
export function Print({s,p,back,previous,replace,panel}){
 const ids=visitedCities(p),i=ids.indexOf(panel.arg)
 if(i<0)return <p>抵达此城后即可收录纪念画。</p>
 const city=cities[panel.arg],[title,verse]=scenes[city.id]
 const flip=d=>replace('print',ids[(i+d+ids.length)%ids.length])
 const src=painting(city.id)
 return <>
  <article className="folio">
   <div className="between"><span>{city.region} · {city.name}</span><span>第{chapter(i+1)}印</span></div>
   <Plate priority preview sizes="100vw" className="souvenir-picture" src={src} alt={city.name+'纪念画 · '+title}/>
   <div className="colophon">
    <div><h2>{title}</h2><p>{verse.split('，')[0]}，<br/>{verse.split('，')[1]}</p></div>
    <Seal city={city}/>
   </div>
   <small>{heroes[p.id].name}　·　{firstVisit(s,p,city)}</small>
  </article>
  {ids.length>1&&<div className="between turn-pages">
   <button aria-label="上一幅" onClick={()=>flip(-1)}><ChevronLeft/>上一幅</button>
   <span>{i+1} / {ids.length}</span>
   <button aria-label="下一幅" onClick={()=>flip(1)}>下一幅<ChevronRight/></button>
  </div>}
  <div className="print-actions">
   <a className="btn" href={src} download={city.name+'-'+title+'.webp'}><Download/>保存原画</a>
   <button className="btn line" onClick={()=>previous==='album'?back():replace('album')}><Stamp/>查看图鉴</button>
  </div>
 </>
}
