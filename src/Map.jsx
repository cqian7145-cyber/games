import {art} from './qilou-tour.js'
import {Geography,mapPoint} from './Atlas'
import React,{useState,useRef} from 'react'
import GlobalMusic from './GlobalMusic.jsx'
import {Dices,Plus,Minus,LocateFixed,MapPinned,MapPin,Compass,ScrollText,Landmark,MountainSnow,BookOpenText,Swords,Mail,Settings,Coins,Flag,Hourglass} from 'lucide-react'
import {cities,heroes,gz,day,level,festival} from './lore'
import {inTown,visitedCities} from './game'
import {Face,clock} from './ui'
const tabs=[['map','江湖',MountainSnow],['hero','侠客',Swords],['sect','门派',Landmark],['dice','酒馆',Dices],['news','公告',ScrollText],['history','史册',BookOpenText]]
export default function World({s,me,p,go,reset,now,unread,run,panel}){
 const [cam,set]=useState({z:1,x:0,y:0})
 const camera=useRef(cam),pts=useRef(new Map()),drag=useRef(false),el=useRef(null)
 const narrow=matchMedia('(max-aspect-ratio:1/1)').matches
 const pos=id=>mapPoint(id,narrow,window.innerHeight<=720)
 const t=day(now),hr=(new Date(now).getUTCHours()+8)%24
 const year=gz(+t.slice(0,4)),fest=festival(t),here=cities[p.city]
 const count=s.players.filter(x=>inTown(x,2)).length,trip=p.trip
 const active=({dice:'dice',build:'sect',hero:'hero',train:'hero',sect:'sect',quest:'sect',news:'news',read:'news',editor:'news',history:'history',year:'history'})[panel?.kind]||'map'
 function update(z,x,y){
  const {clientWidth:w,clientHeight:h}=el.current
  z=Math.min(4,Math.max(1,z))
  const limit=(n,l)=>Math.max(-l,Math.min(l,n))
  camera.current={z,x:limit(x,w*(z-1)/2),y:limit(y,h*(z-1)/2)};set(camera.current)
 }
 function zoom(f,cx=0,cy=0){
  const {x,y,z}=camera.current,n=Math.min(4,Math.max(1,z*f))
  update(n,cx+(x-cx)*n/z,cy+(y-cy)*n/z)
 }
 function center(){
  const {clientWidth:w,clientHeight:h}=el.current
  if(cam.z>1)update(1,0,0)
  else update(2.5,(50-pos(here.id)[0])*w*.025,(50-pos(here.id)[1])*h*.025)
 }
 const xy=e=>[e.clientX,e.clientY]
 function down(e){
  if(pts.current.size===0)drag.current=false
  pts.current.set(e.pointerId,xy(e))
 }
 function move(e){
  const points=pts.current,prev=points.get(e.pointerId)
  if(!prev)return
  const [x,y]=xy(e),dx=x-prev[0],dy=y-prev[1]
  if(!drag.current&&Math.hypot(dx,dy)<5)return
  drag.current=true;el.current.setPointerCapture(e.pointerId)
  if(points.size===2){
   const [a,b]=Array.from(points.entries()).find(([k])=>k!==e.pointerId)[1],rect=el.current.getBoundingClientRect()
   zoom(Math.hypot(x-a,y-b)/Math.max(1,Math.hypot(prev[0]-a,prev[1]-b)),(x+a)/2-rect.width/2,(y+b)/2-rect.top-rect.height/2)
  }else if(points.size===1){const c=camera.current;update(c.z,c.x+dx,c.y+dy)}
  points.set(e.pointerId,[x,y])
 }
 const up=e=>pts.current.delete(e.pointerId)
 const guest=(s.letters||[]).filter(l=>l.to===me&&!l.read).length+s.requests.filter(r=>!r.done&&r.to===me&&s.articles.some(a=>a.id===r.article&&a.status==='published'&&a.rev===r.rev)).length
 const hour='子丑寅卯辰巳午未申酉戌亥'[Math.floor((hr+1)%24/2)]
 return <main className="game">
 <header className="hud">
  <button className="identity" onClick={()=>go('hero',me)}><Face id={me}/><span><b>{heroes[me].name}</b><small>Lv.{level(p)} <i/> {heroes[me].role.split(' · ')[1]}</small></span></button>
  <button className="logo" onClick={()=>go('sect')}><img src="/ink0.png" alt="鳗门六侠传"/><em className="seal">鳗门</em></button>
  <div className="utility"><button onClick={()=>go('hero',me)} className="cash"><Coins/>{p.silver.toLocaleString('en-US')}<small>两</small></button>
  <button className="icon" aria-label="飞鸽传书" onClick={()=>go('inbox')}><Mail/>{(guest+unread.length)>0&&<i className="dot"/>}</button>
  <button className="icon" aria-label="设置" onClick={()=>go('settings')}><Settings/></button></div>
 </header>
 <section className="world" ref={el} onPointerDown={down} onPointerMove={move} onPointerCancel={up} onPointerUp={up}
  onClickCapture={e=>{if(drag.current&&e.detail){e.preventDefault();e.stopPropagation();drag.current=false}}}
  onWheel={e=>{const rect=el.current.getBoundingClientRect();zoom(e.deltaY<0?1.15:.87,e.clientX-rect.width/2,e.clientY-rect.top-rect.height/2)}}>
 <div className={'land'+(cam.z>1.14?' enlarged':'')} style={{transform:'translate('+cam.x+'px,'+cam.y+'px) scale('+cam.z+')','--shrink':1/cam.z}}>
  <Geography {...{p,s,cam,now,pos,go,narrow}}/>
 </div>
 </section>
 <aside className={'map-hud'+(cam.z>1.14?' exploring':'')}>
  <GlobalMusic/>
  <button className="calligraphy" onClick={()=>go('atlas')} aria-label="九州舆图"><img src="/ink2.png" alt="九州舆图"/><span className="date">{year}年 · {['孟春','仲春','季春','孟夏','仲夏','季夏','孟秋','仲秋','季秋','孟冬','仲冬','季冬'][(Number(t.slice(5,7))+10)%12]} · {hour}时</span><em className="seal">九州</em></button>
  <button className="ql-map" aria-label="绮梦楼" onClick={()=>go('qilou')}><img src={art('decorations/lantern.png')} alt=""/><b>绮梦楼</b></button>
  <div className="map-buttons">
   <button className="dial" aria-label="城池一览" onClick={()=>go('atlas')}><MapPinned/></button>
   <div className="zoom"><button aria-label="放大" disabled={cam.z===4} onClick={()=>zoom(1.35)}><Plus/></button><button aria-label="缩小" disabled={cam.z===1} onClick={()=>zoom(.74)}><Minus/></button></div>
   <button className="dial" aria-label="定位或复位" onClick={center}><LocateFixed/></button>
   <button className="atlas-shortcut work-shortcut" aria-label="镖局走镖" onClick={()=>go('work','escort')}><Flag/><b>镖局</b></button>
   <button className="atlas-shortcut work-shortcut" aria-label="梁山聚义堂" onClick={()=>go('work','raid')}><Swords/><b>聚义</b></button>
   <button className="atlas-shortcut" aria-label="九州山河图鉴" onClick={()=>go('album')}><BookOpenText/><b>图鉴</b><small>{visitedCities(p).length}/{cities.length}</small></button>
  </div>
  {fest&&<button className="holiday" onClick={()=>go('sect')}>{fest}</button>}
  <div className="actionbar">
   <button className="mission" onClick={()=>go(trip?'city':'gather',trip?.to)}>
   <span className="mission-icon">{trip?<Hourglass/>:<Flag/>}</span>
   <span><small>{trip?'行旅途中':s.gathered?'成就已达成':'门派大事'}</small><b>{trip?'前往'+cities[trip.to].name:'六侠归筑'}</b>
   <span>{trip?clock(trip.end-now):<>已抵达筑城　<em>{count} / 6</em></>}</span></span>
   {!trip&&<span className="pips">{heroes.map(h=><i key={h.id} className={inTown(s.players[h.id],2)?'on':''}/>)}</span>}
   </button>
   <button className="adventure" onClick={async()=>{if(trip){go('city',trip.to);return}if(await run({type:'seek'}))go('encounter')}}><Compass/><img src="/ink3.png" alt="奇遇"/></button>
  </div>
 </aside>
 <nav>{tabs.map(([id,label,Icon])=><button key={id} className={active===id?'active':''} onClick={()=>{if(id==='map'){reset();update(1,0,0)}else reset(id,id==='hero'?me:null)}}><span><Icon/>{id==='news'&&unread.length>0&&<i className="dot"/>}</span>{label}</button>)}</nav>
 </main>
}

