// Called from qilou-art.mjs in dev, web, local, native and single-file builds.
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import sharp from 'sharp'

const dir='public/assets/lantern/'
fs.mkdirSync(dir,{recursive:true})
fs.mkdirSync('public/media',{recursive:true})
const digest=buf=>createHash('sha256').update(buf).digest('hex').slice(0,14)
const sheet=name=>Buffer.from(fs.readFileSync('art/lantern/'+name+'.b64','ascii'),'base64')
const six=prefix=>Array.from({length:6},(_,i)=>prefix+i)
const plates=[
 ['hall',2,2,['gate','hall','round','board']],
 ['study',2,2,['stone','book','scroll','seals']],
 ['steps',3,2,six('seat-')],
 ['back',3,2,six('back-')],
 ...['toe','sole'].map(prefix=>[prefix,4,3,Array.from({length:12},(_,n)=>prefix+'-'+Math.floor(n/2)+'-'+n%2)]),
 ['suites',2,3,six('suite-')],
 ...['a','b'].map((letter,j)=>['river'+letter,4,3,Array.from({length:12},(_,n)=>'dance-'+Math.floor(n/2)+'-'+(j*2+n%2))]),
 ...[0,1,2].map(j=>['mood'+j,4,4,Array.from({length:16},(_,n)=>'face-'+(j*2+Math.floor(n/8))+'-'+n%8)])
]
for(const [name,cols,rows,items] of plates){
 const raw=sheet(name)
 const {width,height}=await sharp(raw).metadata()
 for(const [i,id] of items.entries()){
  const w=width/cols,h=height/rows
  const box={left:Math.round(i%cols*w)+4,top:Math.round(Math.floor(i/cols)*h)+4,width:Math.floor(w)-8,height:Math.floor(h)-8}
  await sharp(raw).extract(box).webp({quality:90,smartSubsample:true}).toFile(dir+id+'.webp')
 }
}
const seals=sheet('study')
for(const [i,[left,top]] of [[935,474],[1155,474],[1368,474],[947,690],[1174,679],[1390,679]].entries()){
 await sharp(seals).extract({left,top,width:208,height:221}).resize(144).webp({quality:87}).toFile(dir+'seal-'+i+'.webp')
}
// 新角色设定稿用像素坐标取景，避开邻格的水袖。高分辨率原稿不进入 PWA。
const cuts=[
 [590,610,912,1214,750,523,768],
 [565,570,938,1228,706,570,709],
 [572,578,969,1188,705,579,709],
 [574,595,904,1169,736,617,749],
 [575,580,908,1226,767,587,779],
 [527,530,917,1216,709,574,717]
]
for(const [i,[w,x,y,z,bottom,px,py]] of cuts.entries()){
 const raw=sheet('night'+i),sprites=sheet('act'+i)
 const save=(img,name)=>img.webp({quality:92,smartSubsample:true}).toFile(dir+'night-'+i+'-'+name+'.webp')
 const crop=(left,top,width,height)=>sharp(raw).extract({left,top,width,height})
 await save(sharp(raw),'sheet')
 await save(crop(0,0,w,1024),'portrait')
 await save(crop(x,0,y-x,bottom),'front')
 await save(crop(y,0,z-y,bottom),'side')
 await save(crop(z,0,1536-z,bottom),'back')
 await save(crop(px,py,1536-px,1024-py),'detail')
 const {width,height}=await sharp(sprites).metadata()
 for(let n=0;n<16;n++){
  const left=Math.round(n%4*width/4)+3,top=Math.round(Math.floor(n/4)*height/4)+3
  await save(sharp(sprites).extract({left,top,width:Math.floor(width/4)-6,height:Math.floor(height/4)-6}),n)
 }
}
const manifest={},active=new Set()
const sources=fs.readdirSync('public',{recursive:true}).map(f=>f.replaceAll('\\','/'))
 .filter(f=>/^(?:(?:world|town|hero|ink|paint-|tale)[^/]*|assets\/(?:qilou|lantern|pavilion)\/.+)\.(webp|png)$/i.test(f)&&!f.endsWith('/standing.png'))
for(const file of sources.sort()){
 const data=fs.readFileSync(path.join('public',file)),id=digest(data)
 const {width:w,height:h}=await sharp(data).metadata()
 const key='/'+file,world=file==='world.webp'
 const widths=world?[128,640,960,1440,1920]:[112,256,480,768,1120,1440]
 const choices=[]
 // Never upscale or recompress the largest original. Small transparent assets keep their alpha.
 if(w>260||data.length>46000){
  for(const width of widths){
   if(width>=w*.9)break
   const url='/media/'+id+'-q2-'+width+'.webp'
   active.add(path.basename(url))
   if(!fs.existsSync('public'+url)){
    const buf=await sharp(data).resize({width,withoutEnlargement:true})
     .webp({quality:width<160?64:85,alphaQuality:94,effort:3}).toBuffer()
    fs.writeFileSync('public'+url,buf)
   }
   choices.push([url,width])
  }
 }
 choices.push([key+'?v='+id,w])
 manifest[key]=[w,h,choices]
}
// Only clean files produced by this generator.
for(const file of fs.readdirSync('public/media')){
 if(/^[a-f0-9]{14}-q\d+-\d+\.webp$/.test(file)&&!active.has(file))fs.unlinkSync(path.join('public/media',file))
}
fs.writeFileSync('src/plates.generated.js','export default '+JSON.stringify(manifest)+'\n')
console.log('山河画册 ·',sources.length,'幅原图，',active.size,'个按需尺寸')
