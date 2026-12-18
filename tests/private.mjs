import {localBrowser,restrictPage} from './local-browser.mjs'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn} from 'node:child_process'
const data=mkdtempSync(join(tmpdir(),'manmen-browser-'))
const proc=spawn(process.execPath,['server.mjs'],{env:{...process.env,MANMEN_DATA:data,HOST:'127.0.0.1',PORT:'21938'}})
const b=await localBrowser()
try{
 for await(const line of proc.stdout){if(line.toString().includes('http:'))break}
 const accounts=JSON.parse(readFileSync(join(data,'accounts.json')))
 const pages=await Promise.all([0,4].map(async i=>{
  const p=await b.newPage({viewport:{width:390,height:844}})
  await restrictPage(p)
p.setDefaultTimeout(6000)
  p.on('pageerror',e=>console.error(e))
  await p.goto('http://127.0.0.1:21938/')
  await p.locator('input').fill(accounts[i].password)
  await p.getByText('进入江湖').click()
  await p.locator('.identity').waitFor()
  assert.ok((await p.locator('.identity').innerText()).includes(accounts[i].name))
  await p.getByRole('button',{name:'设置',exact:true}).click()
  assert.equal(await p.locator('.choice').count(),0)
  await p.getByRole('button',{name:'关闭',exact:true}).click()
  await p.getByText('公告',{exact:true}).click()
  await p.locator('.article').first().click()
  return p
 }))
 await pages[0].locator('#comment').fill('西湖起风了')
 await pages[0].getByText('落笔',{exact:true}).click()
 await pages[1].locator('.comment').filter({hasText:'西湖起风了'}).waitFor({timeout:21500})
 console.log('PASS: two private browser sessions, distinct identities, comment synced')
}finally{await b.close();proc.kill()}

