// Source sheets are lossless PNGs stored as base64. Only the cut sprites go into the PWA.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import {cast,wares} from './supabase/functions/manmen/qilou.js'

const dest='public/assets/qilou/'
const files=new Set()
const source=name=>Buffer.from(fs.readFileSync('art/qilou/'+name+'.b64','ascii').trim(),'base64')
const cut=(buf,x,y,w,h)=>sharp(buf).extract({left:x,top:y,width:w,height:h})
async function save(im,name){
 if(files.has(name))throw Error('重复素材 '+name)
 files.add(name)
 fs.mkdirSync(path.dirname(dest+name),{recursive:true})
 const image=name.endsWith('.png')?im.png():im.webp({quality:91,alphaQuality:100,effort:4})
 await image.toFile(dest+name)
}
const worlds={
 room1:['scenes/wharf','scenes/banquet','scenes/second-floor','scenes/private-room'],
 room2:['scenes/garden','scenes/performance-stage','scenes/welcome','scenes/peony'],
 room3:['scenes/music','scenes/dressing','scenes/stairs','ui/entrance'],
 room4:['scenes/terrace','scenes/backstage','ui/interaction-bg','ui/plaque'],
 chamber1:['bridal-chamber/overview','bridal-chamber/bed-detail','bridal-chamber/candles','bridal-chamber/cups'],
 chamber2:['bridal-chamber/screen','bridal-chamber/candlelight-night','bridal-chamber/unlit','bridal-chamber/banquet']
}
for(const [sheet,labels] of Object.entries(worlds)){
 const data=source(sheet)
 for(const [idx,name] of labels.entries()){
  const x=idx%2*836+10,y=Math.floor(idx/2)*470+6
  await save(cut(data,x,y,816,459),name+'.webp')
 }
}
for(const [name,label] of [['hero','scenes/exterior'],['hall','scenes/main-hall'],['bridal','bridal-chamber/welcome']]){
 await save(cut(source(name),4,2,1664,936),label+'.webp')
}
const faces=[[402,122],[1060,156],[450,133],[1103,130],[391,154],[1103,142]]
for(let i=0;i<cast.length;i++){
 const data=source('pair'+(1+Math.floor(i/2)))
 const dir='characters/'+cast[i].key+'/'
 // The rose sleeve extends beyond the midpoint while the lilac train sweeps left beneath it.
 const diagonal=i===2||i===3
 let width=diagonal?780:724, x=diagonal?(i===2?0:668):i%2*724
 const height=width*1.5,pad=(height-1086)/2
 let sprite=cut(data,x,0,width,1086)
 if(diagonal){
  const poly=i===2?'0,0 780,0 780,740 698,1020 698,1086 0,1086':'112,0 780,0 780,1086 30,1086 30,1020 112,740'
  const mask=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="780" height="1086"><polygon fill="white" points="'+poly+'"/></svg>')
  sprite=sharp(await sprite.composite([{input:mask,blend:'dest-in'}]).png().toBuffer())
 }
 if(pad)sprite=sprite.extend({top:pad,bottom:pad,left:0,right:0,background:'#00000000'})
 await save(sprite.clone(),dir+'standing.png')
 await save(sprite.clone(),dir+'standing.webp')
 const [cx,cy]=faces[i]
 await save(cut(data,cx-134,Math.max(0,cy-132),268,268).resize(240,240),'ui/portraits/'+cast[i].key+'.webp')
 const start=Math.max(x,Math.min(x+width-498,cx-249))
 await save(cut(data,start,0,498,664),dir+'portrait.webp')
}
for(const name of ['sit','toast','perform','smile','shy','bow']){
 const data=source(name)
 const {width:w,height:h}=await sharp(data).metadata()
 const dx=Math.floor(w/3),dy=Math.floor(h/2)
 for(let i=0;i<6;i++){
  await save(cut(data,dx*(i%3)+3,dy*Math.floor(i/3)+2,dx-6,dy-8),'characters/'+cast[i].key+'/'+name+'.webp')
 }
}
const props=['lantern','screen','guqin','pipa','ewer','incense','mirror','candles','jasmine','rouge','ink','jade','pin','fan','silver','peony']
for(const [group,keys,xs,ys] of [
 ['props',props,[0,313,630,944,1254],[0,316,622,935,1254]],
 ['goods',wares.slice(0,20).map(x=>x.key),[0,280,561,841,1122],[0,292,605,843,1106,1402]]
]){
 const data=source(group)
 for(let i=0;i<keys.length;i++){
  const r=Math.floor(i/4),c=i%4
  const tile=cut(data,xs[c],ys[r],xs[c+1]-xs[c],ys[r+1]-ys[r])
  await save(tile.resize(256,256,{fit:'contain',background:'#00000000'}),'decorations/'+keys[i]+'.png')
 }
}
if(files.size!==123)throw Error('绮梦楼素材数有误 '+files.size)
fs.writeFileSync(dest+'index.json',JSON.stringify([...files],null,2))
console.log('绮梦楼 · 已导出 '+files.size+' 张素材')
await import('./lantern-art.mjs')
