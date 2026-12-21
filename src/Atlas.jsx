import {Plate} from './Plate'
import React,{useState} from 'react'
import {cities,chapter} from './lore'
import {LockKeyhole,MapPin,Ship,Footprints} from 'lucide-react'
import {inTown,visitedCities} from './game'
import {Face} from './ui'

// Map layout is independent of journey pricing. Every route uses the same anchors as its endpoints.
const wide=[[24,35],[68,26],[37,66],[77,58],
 [36,45],[59,47],[46,37],[35,18],[45,18],[55,23],[87,32],[81,16],
 [63,9],[63,82],[14,63],[16,13],[89,67],[86,48],[58,35],[49,27],
 [24,18],[21,52],[34,55],[26,73],[51,56],[55,70],[33,31],[24,9],
 [74,8],[48,7],[45,82],[23,84],[78,6],[55,89],[93,40],[8,49],[8,16],[15,32]]
const tall=[[25,31],[62,20],[29,60],[74,53],
 [35,45],[52,43],[44,36],[31,15],[43,18],[54,10],[83,29],[74,11],
 [62,5],[63,80],[10,72],[18,10],[89,67],[84,40],[68,33],[53,29],
 [21,22],[12,45],[22,51],[23,74],[49,52],[54,64],[36,25],[30,6],
 [74,7],[42,7],[48,75],[35,85],[79,7],[53,88],[91,44],[10,50],[11,15],[16,32]]
const roads=[[12,32,-1],[13,33,1],[10,34,3],[0,35,1],[15,36,2],[36,37,1],[35,37,-2],[37,15,1],[15,27,2],[27,7,2],[7,8,1],[8,9,1],[9,12,2],[12,28,1],[12,29,-2],[7,26,2],[26,20,1],[20,0,2],[0,21,-1],[0,4,-1],[4,22,2],[22,2,1],[2,23,1],[23,14,-1],[14,31,2],[31,30,2],[30,13,-2],[13,25,1],[25,24,1],[24,5,-2],[5,6,-2],[6,19,1],[19,18,-1],[18,1,2],[1,11,-2],[11,10,2],[10,17,1],[17,3,1],[3,16,1],[4,5,3],[5,3,-4],[2,25,3]]
export function Pavilion({id}){
 if(id>=32)return <Plate sizes="80px" className="pavilion frontier" src={'/paint-seal-'+id+'.webp'} draggable={false} alt=""/>
 if(id<4)return <Plate sizes="80px" className="pavilion" src={'/town'+id+'.webp'} draggable={false} alt=""/>
 const n=id-4,url='/towns.webp'
 return <span aria-hidden="true" className="pavilion" style={{
  backgroundImage:'url("'+(window.MM?.[url]||url)+'")',backgroundPosition:(n%7)*100/6+'% '+Math.floor(n/7)*100/3+'%'
 }}/>
}
const motes=Array.from({length:22},(_,i)=>({left:(i*37%97)+'%',top:(i*53%98)+'%',animationDelay:-(i*7%19)+'s',animationDuration:9+(i%11)+'s'}))
export function Atmosphere({month}){
 const season=Math.floor(month%12/3)
 return <div className={'weather weather'+season} aria-hidden="true">
  <div className="cloud veil-one"/><div className="cloud veil-two"/>
  {motes.map((style,i)=><i key={i} style={style}/>)}
 </div>
}
export function mapPoint(id,narrow,short){
 const [x,y]=(narrow?tall:wide)[id]
 return id>=32?[x,y]:[15+x*.77,9+(short&&id===2?56:y)*.84]
}
function between(a,b,k){
 return [(a[0]+b[0])/2+k,(a[1]+b[1])/2-k]
}
export function Geography({p,s,cam,now,pos,go,narrow}){
 const detailed=cam.z>=(narrow?2.15:1.55)
 const path=(a,b,k)=>'M'+pos(a)+' Q'+between(pos(a),pos(b),k)+' '+pos(b)
 return <>
 <Plate className="panorama" src="/world.webp" alt="" priority preview sizes={cam.z>1.55?"190vw":"cover"} draggable={false}/>
 <svg className="routes" viewBox="0 0 100 100" preserveAspectRatio="none">
 {(cam.z>1.14?roads:[...roads.slice(0,6),[0,1,8],[0,2,-5],[2,3,6],[1,3,5],[1,2,-6]]).map(([a,b,k])=><path key={a+'-'+b} d={path(a,b,k)} vectorEffect="non-scaling-stroke"/>)}
 {s.players.filter(x=>x.trip).map(x=><path key={x.id} className={'moving'+(p.id!==x.id?' distant':'')} vectorEffect="non-scaling-stroke" d={path(x.city,x.trip.to,5)}/>)}
 </svg>
 <Atmosphere month={new Date(now+28800000).getUTCMonth()+1}/>
 {cities.map(c=>{
  const [x,y]=pos(c.id),home=inTown(p,c.id),locked=c.need>p.xp,members=s.players.filter(a=>inTown(a,c.id))
  const small=c.id>=4,important=members.length>0||p.trip?.to===c.id
  if(small&&c.id<32&&!important&&cam.z<1.14&&!(narrow?[5,7,14,25,28,30]:[4,5,7,8,10,13,14,15,25,29,30]).includes(c.id))return null
  const label=c.id>=32||!small||important||detailed||!narrow&&[7,13,14,15,29].includes(c.id)
  return <button key={c.id} aria-label={c.name} title={c.name+(locked?' · '+c.need+' 修为':'')} onClick={()=>go('city',c.id)}
   className={'town t'+c.id+(small?' minor':'')+(home?' home':'')+(label?'':' outpost')+(important?' occupied':'')} style={{left:x+'%',top:y+'%'}}>
   {small?<Pavilion id={c.id}/>:<Plate sizes={cam.z>1.55?"42vw":"(max-width: 680px) 30vw, 225px"} draggable={false} className="landmark" alt="" src={'/town'+c.id+'.webp'}/>}
   {label&&<span className="plaque">{locked?<LockKeyhole/>:home?<MapPin fill="#ffe5a1" color="#892d1d"/>:null}{c.name}</span>}
   {members.length>0&&<span className="residents">{members.map(a=><Face key={a.id} id={a.id}/>)}</span>}
  </button>
 })}
 {s.players.filter(x=>x.trip).map(a=>{
  const {start,end,to,mode}=a.trip,u=Math.max(0,Math.min(1,(now-start)/(end-start))),v=1-u
  const from=pos(a.city),dest=pos(to),ctrl=between(from,dest,5)
  const [x,y]=from.map((n,i)=>v*v*n+2*v*u*ctrl[i]+u*u*dest[i])
  return <button className="wayfarer" key={a.id} style={{left:x+'%',top:y+'%'}} onClick={()=>go('city',to)}><Face id={a.id}/>{mode===3?<Ship/>:mode===0?<Footprints/>:<span>驿</span>}</button>
 })}
 </>
}
export function Atlas({p,go}){
 const [region,pick]=useState('全境')
 return <><div className="between"><b>九州{chapter(cities.length)}城</b><select aria-label="选择地域" value={region} onChange={e=>pick(e.target.value)}>{['全境',...new Set(cities.map(c=>c.region))].map(k=><option key={k}>{k}</option>)}</select></div>
 <p>开放 {cities.filter(c=>p.xp>=c.need).length} / {cities.length} 城 · 到访 {visitedCities(p).length} 城 · 修为 {p.xp}</p>
 <button className="album-link" onClick={()=>go('album')}>九州山河图鉴<span>查看印册 ›</span></button>
 <div className="grid">{cities.filter(c=>region==='全境'||region===c.region).map(c=><button key={c.id} className="choice" onClick={()=>go('city',c.id)}><Pavilion id={c.id}/><span>{c.name}{c.id>=32&&<small>{c.real}</small>}<small>{p.xp<c.need?'需修为 '+c.need:c.region+' · '+(p.visits.includes(c.id)?'已访':'未至')}</small></span></button>)}</div></>
}
