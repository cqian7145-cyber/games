import fs from 'node:fs'
import {createHash} from 'node:crypto'
const files=fs.readdirSync('dist',{recursive:true})
 .filter(x=>fs.statSync('dist/'+x).isFile()&&!['sw.js','_headers','_redirects'].includes(x))
 .map(x=>'/'+x.replaceAll('\\','/')).sort()
const worker=fs.readFileSync('sw.js','utf8')
const hash=createHash('sha256').update(worker)
for(const file of files)hash.update(file).update(fs.readFileSync('dist'+file))
const cache='manmen-'+hash.digest('hex').slice(0,16)
fs.writeFileSync('dist/sw.js','const FILES='+JSON.stringify(files)+', CACHE='+JSON.stringify(cache)+';\n'+worker)
console.log('资源版本',cache,files.length,'项，图片按需缓存')

