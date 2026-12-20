import React,{useEffect,useRef,useState} from 'react'
import {Music2,Pause,Play,Volume2,VolumeX} from 'lucide-react'
import './global-music.css'

const SOURCE='/12%E6%9C%8820%E6%97%A5.mp3'
const read=(key,fallback)=>{try{const v=localStorage.getItem(key);return v===null?fallback:JSON.parse(v)}catch{return fallback}}

export default function GlobalMusic(){
 const audio=useRef(null),started=useRef(false)
 const [playing,setPlaying]=useState(false)
 const [enabled,setEnabled]=useState(()=>read('manmen-music-enabled',true))
 const [muted,setMuted]=useState(()=>read('manmen-music-muted',false))
 const [volume,setVolume]=useState(()=>read('manmen-music-volume',0.42))

 useEffect(()=>{
  const el=audio.current
  if(!el)return
  el.volume=volume
  el.muted=muted
  const start=(event)=>{
   if(event?.target?.closest?.('.global-music'))return
   if(!enabled||started.current)return
   started.current=true
   el.play().then(()=>setPlaying(true)).catch(()=>{started.current=false;setPlaying(false)})
  }
  document.addEventListener('pointerdown',start)
  document.addEventListener('keydown',start)
  return ()=>{
   document.removeEventListener('pointerdown',start)
   document.removeEventListener('keydown',start)
  }
 },[enabled,muted,volume])

 useEffect(()=>{try{localStorage.setItem('manmen-music-enabled',JSON.stringify(enabled))}catch{}},[enabled])
 useEffect(()=>{try{localStorage.setItem('manmen-music-muted',JSON.stringify(muted))}catch{}},[muted])
 useEffect(()=>{try{localStorage.setItem('manmen-music-volume',JSON.stringify(volume))}catch{}},[volume])
 useEffect(()=>{if(audio.current){audio.current.volume=volume;audio.current.muted=muted}},[volume,muted])

 async function toggle(){
  const el=audio.current
  if(!el)return
  if(!el.paused){el.pause();setPlaying(false);setEnabled(false);started.current=false;return}
  setEnabled(true)
  try{await el.play();started.current=true;setPlaying(true)}catch{setPlaying(false)}
 }

 return <div className="global-music" role="group" aria-label={'\u5168\u5c40\u80cc\u666f\u97f3\u4e50\u63a7\u5236'}>
  <audio ref={audio} src={SOURCE} loop preload="metadata" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)}/>
  <span className="global-music-title"><Music2 size={16}/><span>{'\u6c5f\u6e56\u4e50\u58f0'}</span></span>
  <button type="button" onClick={toggle} aria-label={playing?'\u6682\u505c\u80cc\u666f\u97f3\u4e50':'\u64ad\u653e\u80cc\u666f\u97f3\u4e50'} title={playing?'\u6682\u505c':'\u64ad\u653e'}>
   {playing?<Pause size={17}/>:<Play size={17}/>}
  </button>
  <button type="button" onClick={()=>setMuted(v=>!v)} aria-label={muted?'\u53d6\u6d88\u9759\u97f3':'\u9759\u97f3'} title={muted?'\u53d6\u6d88\u9759\u97f3':'\u9759\u97f3'}>
   {muted?<VolumeX size={17}/>:<Volume2 size={17}/>}
  </button>
  <input aria-label={'\u80cc\u666f\u97f3\u4e50\u97f3\u91cf'} type="range" min="0" max="1" step="0.01" value={volume} onChange={e=>setVolume(Number(e.target.value))}/>
 </div>
}
