import {Plate} from './Plate'
import React from 'react'
import {heroes} from './lore'
import DOMPurify from 'dompurify'
export const Face=({id})=><Plate sizes="54px" className="face" src={'/hero'+id+'.webp'} draggable={false} alt={heroes[id]?.name}/>
export function clock(ms){return [3600,60,1].map((d,i)=>String(Math.floor(Math.max(0,ms/1000)/d)%(i?60:100)).padStart(2,'0')).join(':')}
export function clean(html){
 const doc=DOMPurify.sanitize(html,{ALLOWED_TAGS:['p','div','br','h1','h2','h3','strong','em','b','i','s','u','ul','ol','li','img','blockquote','hr','pre','code'],ALLOWED_ATTR:['src','alt'],RETURN_DOM_FRAGMENT:true})
 doc.querySelectorAll('img').forEach(el=>{if(!/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(el.getAttribute('src')||''))el.remove()})
 const node=document.createElement('div');node.append(doc);return node.innerHTML
}
export const Body=({html})=><div className="prose" dangerouslySetInnerHTML={{__html:clean(html)}}/>
export const Label=({children})=><h3 className="heading">{children}</h3>

