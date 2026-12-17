import fs from 'node:fs'
import {createHash} from 'node:crypto'
const files=fs.readdirSync('dist',{recursive:true}).filter(x=>fs.statSync('dist/'+x).isFile()&&x!=='sw.js').map(x=>'/'+x.replaceAll('\\','/'))
const hash=createHash('sha256');files.forEach(x=>hash.update(fs.readFileSync('dist'+x)))
fs.writeFileSync('dist/sw.js','const FILES='+JSON.stringify(files)+', CACHE="manmen-'+hash.digest('hex').slice(0,16)+'";\n'+fs.readFileSync('sw.js','utf8'))

