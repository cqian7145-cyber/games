import {localBrowser,restrictPage} from './local-browser.mjs'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const dir=mkdtempSync(join(tmpdir(),'manmen-six-')),port='21945',url='http://127.0.0.1:'+port+'/'
const start=async()=>{
 const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,MANMEN_DATA:dir,HOST:'127.0.0.1',PORT:port}})
 for await(const line of server.stdout)if(line.toString().includes('http:'))break
 return server
}
const browser=await localBrowser(),errors=[]
let server=await start()
const accounts=JSON.parse(readFileSync(join(dir,'accounts.json')))
const read=async (p,q={type:'sync'})=>{
 const r=await p.request.post(url+'api/play',{data:q})
 assert.ok(r.ok(),String(r.status()))
 return r.json()
}
async function login(i){
 const page=await browser.newPage({viewport:{width:390,height:844}})
 await restrictPage(page)
page.setDefaultTimeout(12500)
 page.on('pageerror',e=>errors.push(e))
 await page.goto(url)
 await page.locator('input').fill(accounts[i].password)
 await page.getByText('进入江湖').click()
 await page.locator('.identity').waitFor()
 return page
}
const tap=(p,txt)=>p.getByText(txt,{exact:true}).last().click()
try{
 const pages=await Promise.all(accounts.map(a=>login(a.id)))
 const [host,second]=pages
 await read(pages[4],{type:'letter',to:2,body:'山高水长寄一笺',silver:188,gift:'西湖折扇',nonce:'six-browser-01'})
 assert.equal((await read(pages[2])).s.letters[0].silver,188)
 assert.equal((await read(host)).s.letters.length,0)
 assert.ok(!(await read(host,{type:'backup'})).backup.letters)
 await Promise.all(pages.map(p=>read(p,{type:'donate',sequence:0,resource:'silver',amount:500,building:'school'})))
 const guild=(await read(second)).s
 assert.equal(guild.guild.school.total,3000)
 assert.deepEqual(guild.guild.school.by,[500,500,500,500,500,500])
 assert.equal(guild.articles.filter(a=>a.system).length,1)
 const proposal=await read(host,{type:'order',items:[1,8,15],bill:'split',sequence:1})
 const order=proposal.s.feast.pending.id
 await Promise.all(pages.slice(1).map(p=>read(p,{type:'signBill',order,accept:true,sequence:1})))
 const dinner=(await read(host)).s
 assert.equal(dinner.feast.orders.length,1)
 assert.deepEqual(dinner.players.map((x,i)=>guild.players[i].silver-x.silver),[80,4,4,4,4,4])
 await read(host,{type:'drink',order,style:4,sequence:2})
 await Promise.all(pages.slice(1).map(p=>read(p,{type:'drink',order,style:4,sequence:2})))
 assert.equal((await read(second)).s.feast.orders[0].drunk.length,6)
 await Promise.all(pages.map(p=>tap(p,'酒馆')))
 await Promise.all(pages.map(p=>tap(p,'骰戏')))
 await host.locator('.inn-seat.lit').nth(5).waitFor()
 assert.equal(await host.locator('.inn-seat.lit').count(),6)
 await tap(pages[4],'举杯')
 await host.locator('.inn-cheers').getByText('马师 · 举杯').waitFor()
 await tap(host,'好友桌')
 await host.getByText('等另一位少侠入座').waitFor()
 for(const guest of pages.slice(1)){
  await tap(guest,'入座')
  await guest.getByText(/等桌主/).waitFor()
 }
 await host.getByText('6 / 6 席').waitFor()
 await host.locator('.inn-seat.seated').nth(5).waitFor()
 await tap(host,'摇骰开局')
 await Promise.all(pages.map(async(p,i)=>{
  await p.locator('.cup .die').nth(4).waitFor()
  assert.equal(await p.locator('.cup .die').count(),5)
  const t=(await read(p)).s.tables[0]
  assert.deepEqual(Object.keys(t.hands),[String(i)])
 }))
 assert.ok(!(await read(host,{type:'backup'})).backup.tables)
 await host.locator('.bid-controls select').selectOption('3')
 await host.getByRole('button',{name:'叫 4 点'}).click()
 await host.getByText(/叫骰 · 3 个 4/).click()
 await tap(second,'开盅')
 await Promise.all(pages.map(async p=>{await p.locator('.reveals').waitFor();assert.equal(await p.locator('.reveals .die').count(),30)}))
 await second.locator('.victory').waitFor()
 assert.equal(await second.locator('.victory b').textContent(),'酒令魁首')
 const before=(await read(host)).s
 assert.equal(before.players.reduce((acc,p)=>acc+p.dice.wins,0),1)
 assert.equal(before.players.reduce((acc,p)=>acc+p.dice.losses,0),1)
 assert.ok(before.players.every(p=>p.titles.includes('六侠同桌')))
 await Promise.all(pages.map(p=>p.close()))
 const exited=once(server,'exit');server.kill();await exited
 server=await start()
 const restored=(await read(await login(2))).s
 assert.equal(restored.letters[0].body,'山高水长寄一笺')
 assert.equal(restored.players[2].silver,2364)
 assert.deepEqual(restored.tables[0].result,before.tables[0].result)
 assert.equal(restored.guild.school.total,3000)
 assert.deepEqual(errors,[])
 console.log('PASS: 6 authenticated browsers, split check and six cups, private mail and silver, simultaneous guild funding, secret hands, live challenge, awards, SQLite restart')
}finally{await browser.close();server.kill()}
