import {build} from 'vite'
import fs from 'node:fs'
import {resolve,extname} from 'node:path'
const imgs=fs.readdirSync('public').filter(f=>/^(town|world|ink|tale|hero|paint-).*\.(png|webp)$/.test(f))
const files={}
for(const f of fs.readdirSync('public/assets/pavilion'))if(/\.(webp|jpg|jpeg|png)$/i.test(f))imgs.push('assets/pavilion/'+f)
for(const f of fs.readdirSync('public/assets/lantern'))if(f.endsWith('.webp'))imgs.push('assets/lantern/'+f)
for(const f of JSON.parse(fs.readFileSync('public/assets/qilou/index.json','utf8'))){
 if(!f.endsWith('/standing.png'))imgs.push('assets/qilou/'+f)
}
for(const f of imgs)files['/'+f]='data:image/'+extname(f).slice(1)+';base64,'+fs.readFileSync('public/'+f).toString('base64')
const r=await build({configFile:false,envDir:false,publicDir:false,resolve:{alias:{'markdown-it':resolve('node_modules/markdown-it/dist/markdown-it.min.js')}},
 define:{'import.meta.env.VITE_SUPABASE_URL':'undefined','import.meta.env.VITE_SUPABASE_ANON_KEY':'undefined'},
 plugins:[{name:'offline-art',enforce:'pre',transform(src,id){
  if(id.includes('node_modules'))return
  if(id.endsWith('.jsx'))return src.replace(/src="(\/[^"]+)"/g,'src={window.MM["$1"]}').replace(/src=\{('\/(?:town|hero|tale)'[^}]+)\}/g,'src={window.MM[$1]}')
  if(id.endsWith('data.js'))return src.replace("else try{const r=await fetch('/api/mode'","else if(false)try{const r=await fetch('/api/mode'")
 }}],
 build:{modulePreload:false,write:false,cssCodeSplit:false,rollupOptions:{input:resolve('src/main.jsx'),output:{codeSplitting:false,format:'iife'}}}})
const out=(Array.isArray(r)?r[0]:r).output
const code=out.find(x=>x.type==='chunk').code
const css=out.find(x=>x.fileName.endsWith('.css')).source
const page=fs.readFileSync('index.html','utf8').replace(/<link[^>]*>/g,'').replace('<script type="module" src="/src/main.jsx"></script>',()=>'<script>window.MM='+JSON.stringify(files)+';const styles=document.createElement("style");styles.textContent='+JSON.stringify(css)+'.replaceAll("/world.webp",window.MM["/world.webp"]).replaceAll("/tale0.webp",window.MM["/tale0.webp"]);document.head.append(styles);</script><script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>')
fs.writeFileSync('../鳗门六侠传-V2.5-绮梦楼.html',page)

