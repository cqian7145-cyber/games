import React,{useEffect,useRef,useState} from 'react'
import {Music2,Pause,Play,Volume2,VolumeX} from 'lucide-react'
import './global-music.css'

const SOURCE='/12月20日.mp3'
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
  if(!el.paused){el.pause();setPlaying(false);setEnabled(false);return}
  setEnabled(true)
  try{await el.play();started.current=true;setPlaying(true)}catch{setPlaying(false)}
 }
 return <div className="global-music" role="group" aria-label="全局背景音乐控制">
  <audio ref={audio} src={SOURCE} loop preload="metadata" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)}/>
  <span className="global-music-title"><Music2 size={16}/><span>江湖乐声</span></span>
  <button type="button" onClick={toggle} aria-label={playing?'暂停背景音乐':'播放背景音乐'} title={playing?'暂停':'播放'}>
   {playing?<Pause size={17}/>:<Play size={17}/>}
  </button>
  <button type="button" onClick={()=>setMuted(v=>!v)} aria-label={muted?'取消静音':'静音'} title={muted?'取消静音':'静音'}>
   {muted?<VolumeX size={17}/>:<Volume2 size={17}/>}
  </button>
  <input aria-label="背景音乐音量" type="range" min="0" max="1" step="0.01" value={volume} onChange={e=>setVolume(Number(e.target.value))}/>
 </div>
}
