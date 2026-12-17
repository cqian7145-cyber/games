import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {mkdtempSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {once} from 'node:events'
test('六人私服：跨会话同步、断线重启、身份隔离、禁止越权备份',async t=>{
 const data=mkdtempSync(join(tmpdir(),'manmen-test-'))
 const origin='http://127.0.0.1:21934'
 const start=async()=>{
  const proc=spawn(process.execPath,['server.mjs'],{env:{...process.env,MANMEN_DATA:data,HOST:'127.0.0.1',PORT:'21934'}})
  t.after(()=>{if(!proc.killed)proc.kill()})
  for await(const line of proc.stdout){if(line.toString().includes('http:'))break}
  return proc
 }
 const req=(route,body,cookie='')=>fetch(origin+'/api/'+route,{method:'POST',headers:{cookie,'content-type':'application/json'},body:JSON.stringify(body)})
 const proc=await start()
 const accounts=JSON.parse(readFileSync(join(data,'accounts.json')))
 const login=async i=>(await req('login',{password:accounts[i].password})).headers.get('set-cookie').split(';')[0]
 const a=await login(0),b=await login(2)
 assert.equal((await req('play',{type:'sync'})).status,401)
 assert.equal((await req('play',{type:'backup'},b)).status,400)
 assert.equal((await req('play',{type:'switch',to:0},b)).status,400)
 const comment={type:'comment',body:'千里归',id:'scroll1',me:0}
 assert.equal((await req('play',comment,b)).status,200)
 const read=async cookie=>(await (await req('play',{type:'sync'},cookie)).json()).s.articles[1].comments[0]
 assert.equal((await read(a)).author,2)
 const end=once(proc,'exit');proc.kill();await end
 await start()
 assert.equal((await read(await login(5))).body,'千里归')
})
