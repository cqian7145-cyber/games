import {chromium} from 'playwright'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const require=createRequire(import.meta.url)
const JSZip=require('jszip')
const zip=new JSZip()
zip.file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
zip.file('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>醉仙楼里话重逢</w:t></w:r></w:p></w:body></w:document>')
const b=await chromium.launch(),page=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
const errors=[]
page.on('pageerror',e=>errors.push(e))
page.setDefaultTimeout(6000)
const btn=name=>page.getByRole('button',{name,exact:true}).last().click()
const text=name=>page.getByText(name,{exact:true}).last()
const click=async s=>text(s).click()
page.on('dialog',d=>d.accept())
try{
 await page.goto(process.env.URL||'http://127.0.0.1:5190/',{waitUntil:'networkidle'})
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await page.context().setOffline(true)
 await page.reload({waitUntil:'networkidle'})
 await click('公告');await click('执笔修史')
 const input=page.locator('input[accept*="docx"]')
 for(const [name,content,expected] of [['临安.txt',Buffer.from('西湖暮色 <script>试验</script>'),'西湖暮色'],['回首.docx',await zip.generateAsync({type:'nodebuffer'}),'醉仙楼里话重逢'],['小记.md',Buffer.from('**青山**永不改'),'青山']]){
  await input.setInputFiles({name,mimeType:'application/octet-stream',buffer:content})
  await page.locator('.tiptap').getByText(expected).waitFor()
 }
 await click('保存草稿');await click('审核发布');await btn('关闭');await btn('设置')
 const pending=page.waitForEvent('download');await click('导出完整备份')
 const file=await (await pending).path(),backup=JSON.parse(readFileSync(file))
 assert.equal(backup.articles[0].issue,3)
 assert.equal(backup.articles[0].status,'published')
 await btn('关闭');await click('侠客');await page.locator('.hero .album-link').last().click();await page.locator('.work-tabs').waitFor();await btn('关闭')
 await btn('设置');await page.locator('input[accept=".json"]').setInputFiles(file)
 await page.locator('.veil').waitFor({state:'hidden'})
 await page.reload({waitUntil:'networkidle'});await click('侠客');await page.getByText(/修为 0/).waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS: PWA offline reload + TXT + DOCX + MD + backup/restore')
} catch(e){console.error(errors,await page.locator('body').innerText());throw e}finally{await b.close()}

