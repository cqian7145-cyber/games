import {createElement as h,useEffect,useRef,useState} from 'react'

const phrases=[
 [0,2,4,7,9,7,4,2,0], [7,9,12,9,7,4,2,4,7], [0,4,7,12,9,7,9,12,14],
 [12,9,7,4,7,4,2,0,-3], [4,7,9,7,4,2,4,0,0], [0,-3,0,7,4,2,-3,2,0]
]
// Short plucked cues. Only a local file chosen by the player is used for background music.
export function useCue(){
 const audio=useRef(null)
 useEffect(()=>()=>{audio.current?.close().catch(()=>{})},[])
 return (i,variant=0)=>{
  if(!window.AudioContext)return
  try{
   const c=audio.current??=new AudioContext()
   c.resume().catch(()=>{})
   if(i===null)return
   const notes=variant?[...phrases[i].slice(2),7,4,0]:phrases[i]
   notes.forEach((semitones,k)=>{
    const t=c.currentTime+k*(i===2 ? .28 : .45)
    const o=c.createOscillator(),g=c.createGain()
    o.frequency.value=(variant?329.63:293.66)*2**(semitones/12)
    o.type=i%2?'triangle':'sine'
    g.gain.setValueAtTime(.0001,t)
    g.gain.exponentialRampToValueAtTime(.095,t+.014)
    g.gain.exponentialRampToValueAtTime(.0001,t+1.25)
    o.connect(g).connect(c.destination)
    o.start(t);o.stop(t+1.3)
   })
  }catch{/* Audio may be disabled on the device. */}
 }
}
function musicStore(file){
 return new Promise((resolve,reject)=>{
  const db=indexedDB.open('manmen-qilou-music',1)
  db.onupgradeneeded=()=>db.result.createObjectStore('track')
  db.onerror=()=>reject(db.error)
  db.onsuccess=()=>{
   const conn=db.result,tx=conn.transaction('track',file===undefined?'readonly':'readwrite')
   const store=tx.objectStore('track')
   const req=file===undefined?store.get(1):file?store.put(file,1):store.delete(1)
   tx.oncomplete=()=>{resolve(req.result);conn.close()}
   tx.onabort=()=>{reject(tx.error);conn.close()}
  }
 })
}
export function Music({open,onClose,notify}){
 const [track,set]=useState(null),[playing,play]=useState(false)
 const audio=useRef(null),changed=useRef(false)
 useEffect(()=>{let valid=true
  musicStore().then(f=>{if(valid&&!changed.current&&f)set(f)}).catch(()=>{})
  return ()=>{valid=false}
 },[])
 useEffect(()=>{
  if(!track)return
  const player=audio.current,url=URL.createObjectURL(track)
  player.src=url;player.volume=.42
  return ()=>{player.pause();player.removeAttribute('src');URL.revokeObjectURL(url)}
 },[track])
 function save(f){
  changed.current=true;set(f);play(false)
  musicStore(f).catch(()=>notify('本机无法保存乐曲，本次仍可播放'))
 }
 return h('div',{className:'ql-music',hidden:!open},
  h('b',null,'楼中曲'),h('button',{onClick:onClose,'aria-label':'收起乐坊'},'收起'),
  h('div',null,track?.name||'未选曲 · 只保存在本机'),
  h('audio',{ref:audio,loop:true,controls:true,hidden:!track,onPlay:()=>play(true),onPause:()=>play(false),onError:()=>notify('请换用本机支持的音频文件')}),
  h('label',null,track?'换曲':'选取本机乐曲',h('input',{type:'file',accept:'audio/*',onChange:e=>{
   const f=e.target.files[0];e.target.value=''
   if(f)save(f)
  }})),
  track&&h('button',{onClick:()=>save(null)},playing?'停止并移除':'移除乐曲'))
}
