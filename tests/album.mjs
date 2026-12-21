import {localBrowser,restrictPage} from './local-browser.mjs'
import {mkdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {fresh} from '../src/game.js'
import {cities} from '../src/lore.js'

const browser=await localBrowser()
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
const errors=[]
page.on('pageerror',e=>errors.push(e))
page.on('dialog',d=>d.accept())
await restrictPage(page)
page.setDefaultTimeout(7000)
mkdirSync('qa',{recursive:true})
const click=name=>page.getByRole('button',{name,exact:true}).last().click()
const open=()=>click('九州山河图鉴')
const shot=async name=>{
 await page.waitForTimeout(650)
 assert.equal(await page.locator('.content').evaluateAll(nodes=>nodes.some(e=>e.scrollWidth>e.clientWidth+1)),false,'overflow '+name)
 const sealsFit=await page.locator('.travel-seal').evaluateAll(nodes=>nodes.every(seal=>{
  const box=seal.getBoundingClientRect()
  return seal.children.length===4&&Array.from(seal.children).every(letter=>{
   const rect=letter.getBoundingClientRect()
   return rect.left>=box.left-1&&rect.right<=box.right+1&&rect.top>=box.top-1&&rect.bottom<=box.bottom+1
  })
 }))
 assert.ok(sealsFit,'印文越界 '+name)
 await page.screenshot({path:'qa/album-'+name+'.png'})
}
const restore=async data=>{
 await click('设置')
 await page.locator('input[accept=".json"]').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
 await page.locator('.veil').waitFor({state:'hidden'})
}
try{
 await page.goto(process.env.URL||'http://127.0.0.1:5190/',{waitUntil:'networkidle'})
 await page.locator('.identity').waitFor()
 await shot('map')
 await open()
 assert.equal(await page.locator('.seal-grid button').count(),cities.length)
 assert.equal(await page.locator('.stamped').count(),1)
 await click('未到访')
 assert.equal(await page.locator('.seal-grid button').count(),cities.length-1)
 await click('金陵城 · 未到访')
 await page.getByText('即刻启程').waitFor()
 await click('关闭')
 const demo=fresh()
 demo.players[0].visits=[3,1,0]
 demo.players[0].city=0
 demo.players[0].trip={to:2,start:Date.now()-3601000,end:Date.now()-1000,find:0,mode:2}
 await restore(demo)
 await open()
 await page.locator('.toast').waitFor({state:'hidden'})
 assert.equal(await page.locator('.stamped').count(),4)
 await shot('four')
 await click('筑城 · 已收录')
 await shot('picture')
 await click('下一幅')
 await page.getByRole('img',{name:'临安府纪念画 · 西湖晓柳'}).waitFor()
 const got=page.waitForEvent('download')
 await page.getByText('保存原画').click()
 const download=await got
 assert.deepEqual(readFileSync(await download.path()),readFileSync('public/paint-seal-3.webp'))
 await click('查看图鉴')
 await page.locator('.seal-grid').waitFor()
 await click('返回')
 await page.locator('.veil').waitFor({state:'hidden'})
 await page.reload({waitUntil:'networkidle'})
 await open()
 assert.equal(await page.locator('.stamped').count(),4)
 await click('关闭')
 demo.players[0].visits=cities.filter(c=>c.id!==2).map(c=>c.id)
 await restore(demo)
 await open()
 await page.locator('.toast').waitFor({state:'hidden'})
 await page.getByText(/已获称号「踏遍九州」/).waitFor()
 assert.equal(await page.locator('.stamped').count(),cities.length)
 await page.setViewportSize({width:320,height:610})
 await shot('small')
 if(page.url().startsWith('http')){
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await page.context().setOffline(true)
 }
 await click('筑城 · 已收录')
 for(let i=0;i<cities.length;i++){
  assert.ok(await page.locator('.souvenir-picture').evaluate(async img=>{await img.decode();return img.naturalWidth>=350}))
  await click('下一幅')
 }
 await page.context().setOffline(false)
 await click('关闭')
 await click('设置')
 await page.locator('.settings .choice').nth(1).click()
 await open()
 assert.equal(await page.locator('.stamped').count(),1)
 assert.deepEqual(errors,[])
 console.log('PASS: 图鉴四印、离线抵达、原画下载、重载保留、全卷逐张解码、满图称号、换人隔离')
}finally{await browser.close()}
