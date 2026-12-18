import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('qa',{recursive:true})
const b=await chromium.launch()
const page=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
page.setDefaultTimeout(4800)
let errors=[]
page.on('pageerror',e=>{console.log('ERROR',e);errors.push(e)})
page.on('console',m=>{if(m.type()==='error')console.log('console',m.text())})
const text=x=>page.getByText(x,{exact:true}).last()
const click=async x=>{await text(x).click()}
const button=x=>page.getByRole('button',{name:x,exact:true}).last().click()
const snap=async name=>{await page.waitForTimeout(300);await page.screenshot({path:'qa/'+name+'.jpg',quality:90})}
const close=()=>button('关闭')
try{
 await page.goto(process.env.URL||'http://127.0.0.1:5190/',{waitUntil:'networkidle'})
 await button('筑城');await snap('city');await click('即刻启程');await page.locator('.mission').click();await text('折返').waitFor();page.once('dialog',d=>d.accept());await click('折返');await close()
 await button('奇遇');await page.locator('.sheet .row').first().click();await text('奇遇已了').waitFor();await close()
 await click('侠客');await snap('hero');await page.locator('.hero .album-link').last().click();await page.locator('.work-tabs').waitFor();await close()
 await click('公告');await page.locator('button.article').first().click();await snap('read')
 await click('喝彩 0');await click('收藏');await page.locator('textarea').fill('仗剑天涯');await click('落笔');await text('仗剑天涯').waitFor()
 await page.locator('.task .row').first().click();await click('邀请助阵');await close()
 await button('设置');await page.locator('.settings .choice').nth(1).click();await button('飞鸽传书');await page.locator('.inbox .row').first().click();await click('为浩然酒中仙助阵');await close()
 await click('公告');await click('执笔修史');await page.locator('.tiptap').waitFor();await snap('editor')
 const file=page.locator('input[accept*="docx"]')
 await file.setInputFiles({name:'test.md',mimeType:'text/markdown',buffer:Buffer.from('# 修史测试\n\n**王一博**回到了筑城，邀众人共赴跨年之约。')})
 await page.locator('.tiptap strong').waitFor()
 await page.locator('input[type=file][accept*="image"]').setInputFiles('public/icon180.png')
 await page.locator('.tiptap img').waitFor()
 await click('依文拟写委托');await click('预览官报');await text('修史测试').waitFor();await click('保存草稿')
 await click('提交审核');await close()
 await button('设置');await page.locator('.settings .choice').first().click()
 await click('公告');await click('稿箱 1');await click('修史测试');await click('审核发布');page.once('dialog',d=>d.accept());await click('撤回稿件');await click('审核发布')
 await close();await click('史册');await snap('history')
 await close();await page.reload({waitUntil:'networkidle'});await click('公告');await text('修史测试').waitFor()
 assert.equal(errors.length,0)
 console.log('E2E_OK')
}catch(e){console.log(e.message);await snap('failed');console.log((await page.locator('body').innerText()).slice(-510));process.exitCode=1}
finally{await b.close()}

