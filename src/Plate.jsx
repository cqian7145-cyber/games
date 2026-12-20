import React,{useState} from 'react'
import index from './plates.generated.js'

export const panelArt=id=>'/assets/lantern/'+id+'.webp'
const warm=new Set()
function remember(url){
 warm.delete(url)
 warm.add(url)
 if(warm.size>80)warm.delete(warm.values().next().value)
}
export function Plate({src,priority=false,sizes='(max-width: 640px) 100vw, 640px',preview=false,...props}){
 const local=window.MM?.[src]||src
 const entry=local?.startsWith('/')?index[local]:null
 const [failed,fallBack]=useState(null)
 const [shown,show]=useState(null)
 if(!entry||failed===local)return <img {...props} src={local} decoding="async" loading={priority?'eager':props.loading||'lazy'}/>
 const [width,height,choices]=entry
 const [base]=choices.at(-1)
 const small=choices.length>1&&choices[0][1]<=128
 const set=choices.slice(small?1:0).map(([url,w])=>url+' '+w+'w').join(', ')
 const pending=preview&&small&&shown!==base&&!warm.has(base)
 const style=pending?{backgroundImage:'url("'+choices[0][0]+'")',backgroundSize:'cover',backgroundPosition:'center',...props.style}:props.style
 function ready(e){
  if(preview){
   const node=e.currentTarget
   const done=()=>{
    if(!node.isConnected||node.dataset.plate!==base||!node.naturalWidth)return
    remember(base);show(base)
    if(priority){
     const mark='manmen:visible:'+local
     performance.clearMarks(mark)
     performance.mark(mark)
    }
   }
   if(node.decode)node.decode().then(done,done)
   else done()
  }
  props.onLoad?.(e)
 }
 // One native responsive request, no second Image object or retained decoded bitmaps.
 return <img {...props} style={style} data-plate={base}
   alt={props.alt||''} decoding="async" fetchPriority={priority?'high':props.fetchPriority||'auto'}
   loading={priority?'eager':props.loading||'lazy'} sizes={sizes==='cover'?'max(100vw, '+Math.ceil(width*100/height)+'vh)':sizes}
   srcSet={set} src={base} onLoad={ready} onError={()=>fallBack(local)}/>
}
