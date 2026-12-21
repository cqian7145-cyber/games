import {Livelihood,Personal} from './Livelihood'
import React,{useState} from 'react'
import {heroes,cities,stats,day,level,festival,encounters,quests,acts,travel,fare,chapter} from './lore'
import {inTown,name} from './game'
import {Face,Label,clock} from './ui'
import {MapPin,LockKeyhole,Swords,ScrollText,Mail,Castle,Feather,Medal,Backpack,BookOpen} from 'lucide-react'
import {isLocal,logout,modeName,download,send} from './data'
import {built,odds} from './companions'
import {Mailbox,Art,scene} from './Scrolls'
import {Guild,Headquarters} from './Guild'
import {Atlas,Pavilion} from './Atlas'
import Tavern from './Tavern'
import {Album,Print} from './Album'
import {visitedCities} from './game'
const Council=React.lazy(()=>import('./Council.jsx'))
export function Panels(ctx){
 const {s,p,me,go,run,back,now,notify,reset,panel:{kind,arg},unread}=ctx
 const [mode,setMode]=useState(1),[result,setResult]=useState('')
 const date=day(now),f=festival(date)
 const today=p.daily.date===date?p.daily:{}
 const at=x=>x.trip?'前往'+cities[x.trip.to].name:cities[x.city].name
 const row=h=><button key={h.id} className="row" onClick={()=>go('hero',h.id)}><Face id={h.id}/><span><b>{h.name}{h.id===me?' · 我':''}</b><small>{h.alias}　Lv.{level(s.players[h.id])}</small></span><small>{at(s.players[h.id])}</small></button>
 if(['build','site','eras','merit'].includes(kind))return <Guild {...ctx}/>
 if(kind==='council')return <Council {...ctx}/>
 if(kind==='work')return <Livelihood {...ctx}/>
 if(kind==='dice')return <Tavern {...ctx}/>
 if(['letter','write'].includes(kind))return <Mailbox {...ctx}/>
 if(kind==='settings')return <>
 <Label>{modeName()} · {name(me)}</Label>
 {isLocal()?<><p>六人共用这台设备的独立试玩存档。切换侠客可体验投稿与审批。联机版每人只可使用绑定账号。</p>
 <div className="grid">{heroes.map(h=><button key={h.id} className={'choice '+(me===h.id?'selected':'')} onClick={async()=>{if(await run({type:'switch',to:h.id}))reset()}}><Face id={h.id}/>{h.name}</button>)}</div></>:<button className="btn" onClick={logout}>退出登录</button>}
 <Label>史册保管</Label><p>{isLocal()?'清除浏览器数据或更换设备会丢失本机进度。请定期导出并另存一份。':'史官导出的门派档案不含私人书信和酒桌，完整备份需在服务端保管。'}</p>
 {(isLocal()||me===0)&&<div className="buttons"><button className="btn" onClick={async()=>{try{const r=await send({type:'backup'});download('鳗门全卷-'+date+'.json',JSON.stringify(r.backup))}catch(e){notify(e.message)}}}>{isLocal()?'导出完整备份':'导出门派档案'}</button>
 {isLocal()&&<label className="btn line">恢复备份<input type="file" hidden accept=".json" onChange={async e=>{try{const b=JSON.parse(await e.target.files[0].text());if(confirm('恢复将替换本机全部游戏进度和文稿，确定继续？')&&await run({type:'restore',backup:b}))reset()}catch{notify('无法读取备份文件')}}}/></label>}</div>}
 <Label>安装到手机</Label><p>在 HTTPS 网站上，用 iPhone 的 Safari 打开分享菜单，选择“添加到主屏幕”。Android 可在 Chrome 菜单选择“安装应用”或“添加到主屏幕”。</p><small>虚假的鳗 · 内部版 2.4　{date} · 东八区</small></>
 if(kind==='album')return <Album {...ctx}/>
 if(kind==='print')return <Print {...ctx}/>
 if(kind==='atlas')return <Atlas {...ctx}/>
 if(kind==='city'){
  const c=cities[arg],local=inTown(p,arg),guests=s.players.filter(a=>inTown(a,arg)),locked=c.need>p.xp
  const fee=fare(p.city,arg,mode)
  return <><Art tile={scene(c)} subtitle={c.region+' · '+c.real+' / '+c.hall} title={c.name}>{c.id>=4&&<div className="local-emblem"><Pavilion id={c.id}/></div>}</Art>
  <p className="center">{c.spots}</p>
  {p.visits.includes(c.id)?<button className="album-link" onClick={()=>go('print',c.id)}>已收录 · {c.name}<span>赏纪念画 ›</span></button>:<small className="center">首次抵达自动获得{c.name}印章与纪念画</small>}
  {local&&<div className="buttons"><button className="btn line" onClick={()=>go('dice')}>酒馆 · 五骰酒令</button><button className="btn line" onClick={()=>go('write')}>寄出家书</button></div>}
  {c.id===2&&<button className="btn line" onClick={()=>go('build')}>总舵 · 门派共建</button>}
  {locked?<p>尚需 {c.need-p.xp} 修为解锁。可通过走镖、聚义或奇遇积累修为。</p>:p.trip?<><Label>前往{at(p).slice(2)} · {clock(p.trip.end-now)}</Label><progress max={1} value={1-(p.trip.end-now)/(p.trip.end-p.trip.start)}/><button className="btn line" onClick={()=>{if(confirm('中途折返不退路费，确定折返？'))run({type:'back'})}}>折返</button></>:local?<div className="buttons"><button className="btn" onClick={async()=>{if(await run({type:'seek'}))go('encounter')}}>探索奇遇</button><button className="btn line" onClick={()=>go('atlas')}>前往他城</button></div>:<>
  <Label>{cities[p.city].name} 至 {c.name}</Label>
  <div className="buttons">{travel.map((m,i)=><button className={'chip '+(i===mode?'selected':'')} key={m} onClick={()=>setMode(i)}>{m}</button>)}</div>
  <p>行程 {fee.duration/3600} 小时 · {fee.cost} 两　<small>离线也会赶路</small></p>
  <button className="btn" onClick={async()=>{if(await run({type:'start',mode,city:arg}))reset()}}>即刻启程</button></>}
  <Label>城中侠客 · {guests.length}</Label>{guests.map(x=>row(heroes[x.id]))}{!guests.length&&<p>此地暂无兄弟驻留。</p>}
  {local&&<button className="btn line" onClick={()=>go('work','escort')}>城中镖局</button>}{c.id===3&&<button className="btn line" onClick={()=>go('editor')}>进入春秋书院</button>}{c.id===2&&<button className="btn line" onClick={()=>go('gather')}>醉仙楼 · 归筑之约</button>}</>
 }
 if(kind==='hero'){
  const h=heroes[arg],self=me===arg,x=s.players[arg]
  return <><div className="portrait"><img src={'/hero'+arg+'.webp'}/><div><small>Lv.{level(x)} · {at(x)}</small><h2>{h.name}</h2><b>{h.alias}</b><p>{h.role}</p></div></div>
  <p>修为 {x.xp}　银两 {x.silver}　{now<x.stranger?'暂为陌生人':x.trip?'旅途中':x.titles.at(-1)||'初入江湖'}</p><progress max="100" value={x.xp%100}/>
  {self&&<button className="album-link" onClick={()=>go('album')}>九州山河图鉴<span>{visitedCities(p).length} / {cities.length} 枚 ›</span></button>}
  {!self&&<><button className="btn" onClick={()=>go('write',arg)}>飞鸽传书</button><Label>兄弟羁绊 · {p.bonds[arg]}</Label>{inTown(x,p.city)&&!p.trip?<div className="buttons">{acts.map((act,i)=><button key={act} className="chip" disabled={today['act'+arg+'-'+i]>0} onClick={()=>run({type:'interact',act:i,to:arg})}>{act}{i===2?' · 30 两':''}</button>)}</div>:<button className="btn" onClick={()=>go('city',x.trip?.to??x.city)}>前往拜访</button>}</>}
  <Personal {...{x,self,go}}/>
  <Label>江湖属性</Label><div className="stats">{stats.map((v,i)=><div key={i}><span>{v}</span><progress max="100" value={x.stats[i]}/><b>{x.stats[i]}</b></div>)}</div>
  <Label>天赋 · {h.talent}</Label><p>{h.bonus}</p>{self&&arg===5&&<button className="btn" onClick={()=>run({type:'dream'})}>进入九月梦境</button>}
  <p>专属剧情　{h.story}</p><Label>行囊与称号</Label><p>{[...x.titles,...x.bag].join(' · ')||'行囊尚空，参与章回可得纪念信物。'}</p>
  {self&&s.letters?.some(l=>l.to===me&&l.gift)&&<><Label>私藏信物</Label>{s.letters.filter(l=>l.to===me&&l.gift).map(l=><button key={l.id} className="chip" onClick={()=>go('letter',l.id)}>{l.gift} · {name(l.from)}</button>)}</>}
  <button className="btn line" onClick={()=>go('history',arg)}>查阅个人行迹</button></>
 }
 if(kind==='sect')return <><Headquarters {...ctx}/>
 {f&&<button className="row" disabled={!!today.fest} onClick={()=>run({type:'festival'})}><Medal/>{f} · {today.fest?'已领节礼':'领取节礼'}</button>}
 <button className="row" onClick={()=>go('gather')}><FlagIcon/>六侠归筑 <small>{s.players.filter(x=>inTown(x,2)).length} / 6 已抵达</small></button>
 <Label>门中六侠</Label>{heroes.map(row)}
 <Label>丙午风云 · 章回副本</Label>{s.articles.filter(a=>a.status==='published'&&a.task).map(a=><button key={a.id} className="row" onClick={()=>go('read',a.id)}><ScrollText/><span>{a.title}<small>{a.votes[me]!=null?'已决断':'待参与'} · {a.award}</small></span></button>)}{quests.map((q,i)=><button key={i} className="row" onClick={()=>i<2?go('quest',i):go('gather')}><Swords/><span>{q[0]}<small>{p.titles.includes(q[5])?'已通关':i===2?'待重聚':'游戏番外 · 第'+chapter(i+3)+'回'}</small></span></button>)}</>
 if(kind==='gather')return <><div className="banner"><h2>六侠归筑</h2>江南巴蜀千山远，一盏浊酒故人归。</div>
 <p>待六人同抵筑城，醉仙楼开席。各自启程，路上无需同时在线。</p>
 {heroes.map(h=><div key={h.id} className="row"><Face id={h.id}/>{h.name}<small>{inTown(s.players[h.id],2)?'已抵达':at(s.players[h.id])}</small></div>)}
 <Label>{s.gathered?'已获纪念装备':'限定奖励'}</Label><p>丙午六侠令 · 故人千里归</p><button className="btn" onClick={()=>go('city',2)}>{inTown(p,2)?'进入筑城':'查看归筑行程'}</button></>
 if(kind==='quest'){
  const q=quests[arg],done=p.titles.includes(q[5])
  return <><Label>游戏番外 · 第{chapter(arg+3)}回</Label><h2>{q[0]}</h2><p>{q[1]}</p>{done?<p>{q[4]} 已解锁「{q[5]}」。</p>:<div className="buttons">{[arg,1-arg].map(choice=><button className="btn" key={choice} onClick={()=>run({type:'quest',quest:arg,choice})}>{q[2+choice]}</button>)}</div>}</>
 }
 if(kind==='encounter'){
  const e=encounters[p.encounter]
  return <><div className="banner"><h2>{e?.[0]||'奇遇已了'}</h2>{cities[p.city].name} · 今日剩余 {5-(today.seek||0)} 次</div>{e?<><p>{e[1]}</p>{[0,1].map(i=><button key={i} className="row" onClick={async()=>{const r=await run({type:'choose',choice:i});if(r)setResult(r.msg)}}><Swords/>{e[2+2*i]}<small>{built(s,'spy')?Math.round(odds(p,e[3+2*i])*100)+'% · ':''}考验{stats[e[3+2*i]]} · {p.stats[e[3+2*i]]}</small></button>)}</>:<><p>{result}</p><div className="buttons"><button className="btn line" onClick={back}>返回</button><button className="btn" disabled={today.seek>=5} onClick={()=>run({type:'seek'})}>继续探索</button></div></>}</>
 }
 if(kind==='inbox'){
  const req=s.requests.filter(x=>x.to===me&&!x.done&&s.articles.some(a=>a.id===x.article&&a.status==='published'&&x.rev===a.rev))
  return <><button className="row" onClick={()=>go('qilou','npc-mail')}><Feather/>飞鸿传书 · 绮梦楼</button><Mailbox {...ctx}/><Label>助阵邀请 · {req.length}</Label>{req.map(r=><button className="row" key={r.id} onClick={()=>go('read',r.article)}><Face id={r.from}/>{name(r.from)} 邀你助阵　{s.articles.find(a=>a.id===r.article)?.title}</button>)}
  <Label>未读公告 · {unread.length}</Label>{unread.map(a=><button className="row" key={a.id} onClick={()=>go('read',a.id)}><Mail/>{a.title}</button>)}

  <button className="btn" onClick={()=>go('news')}>江湖公告</button></>
 }
}
function FlagIcon(){return <Castle/>}
