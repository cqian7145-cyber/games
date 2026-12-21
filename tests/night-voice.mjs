import {chromium} from 'playwright'
import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const c=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']})
try{
 const page=await c.newPage()
 await page.goto('http://127.0.0.1:5293/')
 const mic=readdirSync('dist/assets').find(x=>x.startsWith('night-mic-')&&x.endsWith('.js'))
 assert.ok(mic)
 const impl=readFileSync('src/night-call.js','utf8').replace(/^import .+$/m,"const micURL='/assets/"+mic+"'").replace('export function call','window.testCall=function call')
 await page.addScriptTag({content:impl})
 const result=await page.evaluate(async()=>{
  let phases=[],sent=0,end
  const wait=ms=>new Promise(res=>setTimeout(res,ms))
  let socket
  class FakeSocket{
   constructor(){this.readyState=1;socket=this;setTimeout(()=>this.onopen(),1)}
   send(x){
    const msg=JSON.parse(x)
    if(msg.setup)setTimeout(()=>this.emit({setupComplete:{}}),1)
    if(msg.realtimeInput?.audio)sent++
   }
   emit(m){this.onmessage({data:JSON.stringify(m)})}
   close(){this.readyState=3}
  }
  window.WebSocket=FakeSocket
  const phone=window.testCall({grant:async()=>({model:'models/test',token:'test'}),onPhase:p=>phases.push(p),onWords:()=>{},onLevel:()=>{},onEnd:(words,err)=>{end={words,err}}})
  for(let n=0;n<100&&!sent&&!end;n++)await wait(60)
  if(!sent)return {end,phases,sent}
  socket.emit({serverContent:{inputTranscription:{text:'停一停'}}})
  socket.emit({serverContent:{outputTranscription:{text:'我听着'},modelTurn:{parts:[{inlineData:{mimeType:'audio/pcm;rate=24000',data:btoa('x'.repeat(24000))}}]}}})
  socket.emit({serverContent:{interrupted:true}})
  phone.mute(true)
  const after=sent
  await wait(200)
  const muted=after===sent
  phone.stop()
  return {end,phases,sent,muted,closed:socket.readyState===3}
 })
 console.log(result)
 assert.equal(result.closed,true)
 assert.equal(result.muted,true)
 assert.ok(result.sent>0&&result.phases.includes('说话中')&&result.phases.at(-1)==='倾听中')
 assert.equal(result.end.words,'我：停一停\n她：我听着')
}finally{await c.close()}
