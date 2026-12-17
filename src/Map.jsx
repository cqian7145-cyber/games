import React,{useState,useRef} from 'react'
import {Plus,Minus,LocateFixed,MapPinned,MapPin,LockKeyhole,Compass,ScrollText,Feather,Landmark,MountainSnow,BookOpenText,Swords,Mail,Settings,Footprints,Coins,Sun,CloudMoon,Waypoints,Flag,Castle,TicketCheck,Hourglass} from 'lucide-react'
import {cities,heroes,gz,day,level,festival} from './lore'
import {inTown} from './game'
import {Face,clock} from './ui'
const tabs=[['map','江湖',MountainSnow],['hero','侠客',Swords],['sect','门派',Landmark],['news','公告',ScrollText],['history','史册',BookOpenText]]
export default function World({s,me,p,go,reset,now,unread,run,panel}){
 const [cam,set]=useState({z:1,x:0,y:0})
 const camera=useRef(cam),pts=useRef(new Map()),drag=useRef(false),el=useRef(null)
 const narrow=matchMedia('(max-aspect-ratio:1/1)').matches,mobile=narrow&&window.innerWidth<=550
 const pos=c=>c.id>3?[c.x,c.y]:[(mobile?[24,63,29,75]:narrow?[25,66,29,72]:[25,66,37,76])[c.id],c.id===2&&window.innerHeight<=720?(window.innerHeight<=510?65:59):(mobile?[32,20,61,53]:narrow?[30,23,61,55]:[34,27,66,58])[c.id]]
 const t=day(now),hr=(new Date(now).getUTCHours()+8)%24
 const year=gz(+t.slice(0,4)),fest=festival(t),here=cities[p.city]
 const count=s.players.filter(x=>inTown(x,2)).length,trip=p.trip
 const active=({hero:'hero',train:'hero',sect:'sect',quest:'sect',news:'news',read:'news',editor:'news',history:'history',year:'history'})[panel?.kind]||'map'
 function update(z,x,y){
  const {clientWidth:w,clientHeight:h}=el.current
  z=Math.min(3,Math.max(1,z))
  const limit=(n,l)=>Math.max(-l,Math.min(l,n))
  camera.current={z,x:limit(x,w*(z-1)/2),y:limit(y,h*(z-1)/2)};set(camera.current)
 }
 function zoom(f,cx=0,cy=0){
  const {x,y,z}=camera.current,n=Math.min(3,Math.max(1,z*f))
  update(n,cx+(x-cx)*n/z,cy+(y-cy)*n/z)
 }
 function center(){
  const {clientWidth:w,clientHeight:h}=el.current
  if(cam.z>1)update(1,0,0)
  else update(1.8,(50-pos(here)[0])*w*.018,(50-pos(here)[1])*h*.018)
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
 const guest=s.requests.filter(r=>!r.done&&r.to===me&&s.articles.some(a=>a.id===r.article&&a.status==='published'&&a.rev===r.rev)).length
 const hour='子丑寅卯辰巳午未申酉戌亥'[Math.floor((hr+1)%24/2)]
 const path=(a,b,bend=6)=>{
  const [x,y]=pos(cities[a]),[xx,yy]=pos(cities[b])
  return 'M '+x+' '+y+' Q '+((x+xx)/2+bend)+' '+((y+yy)/2-bend)+' '+xx+' '+yy
 }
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
 <div className="land" style={{transform:'translate('+cam.x+'px,'+cam.y+'px) scale('+cam.z+')','--shrink':1/Math.pow(cam.z,.75)}}>
  <div className="panorama"/>
  <svg className="routes" viewBox="0 0 100 100" preserveAspectRatio="none">
  {[[0,1,8],[0,2,-5],[2,3,6],[1,3,5],[1,2,-6]].map(([a,b,k])=><path key={a+'-'+b} d={path(a,b,k)} vectorEffect="non-scaling-stroke"/>)}
  {trip&&<path className="moving" vectorEffect="non-scaling-stroke" d={path(p.city,trip.to)}/>}</svg>
  {cities.map(c=>{
   const home=inTown(p,c.id),locked=c.need>p.xp,members=s.players.filter(a=>inTown(a,c.id))
   if(locked&&cam.z<1.34)return null
   const small=c.id>=4
   return <button key={c.id} aria-label={c.name} onClick={()=>go('city',c.id)} className={'town t'+c.id+(small?' minor':'')+(home?' home':'')} style={{left:c.x+'%',top:c.y+'%'}}>
   {!small&&<img draggable={false} className="landmark" alt="" src={'/town'+c.id+'.webp'}/>}
   <span className="plaque">{locked?<LockKeyhole/>:home?<MapPin fill="#ffe5a1" color="#892d1d"/>:null}{c.name}</span>
   {members.length>0&&<span className="residents">{members.map(x=><Face key={x.id} id={x.id}/>)}</span>}
   </button>
  })}
 </div>
 </section>
 <aside className="map-hud">
  <button className="calligraphy" onClick={()=>go('atlas')} aria-label="九州舆图"><img src="/ink2.png" alt="九州舆图"/><span className="date">{year}年 · {['孟春','仲春','季春','孟夏','仲夏','季夏','孟秋','仲秋','季秋','孟冬','仲冬','季冬'][(Number(t.slice(5,7))+10)%12]} · {hour}时</span><em className="seal">九州</em></button>
  <div className="map-buttons">
   <button className="dial" aria-label="城池一览" onClick={()=>go('atlas')}><MapPinned/></button>
   <div className="zoom"><button aria-label="放大" disabled={cam.z===3} onClick={()=>zoom(1.35)}><Plus/></button><button aria-label="缩小" disabled={cam.z===1} onClick={()=>zoom(.74)}><Minus/></button></div>
   <button className="dial" aria-label="定位或复位" onClick={center}><LocateFixed/></button>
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

