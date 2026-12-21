import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,dispatch,view,publicArchive} from '../src/game.js'
import {cast,quote} from '../supabase/functions/manmen/qilou.js'
import {night} from '../supabase/functions/manmen/night.js'
import {portraits,emotions,factsFor} from '../supabase/functions/manmen/voices.js'
import {salons,finale} from '../supabase/functions/manmen/qinhuai.js'
import {gemini} from '../supabase/functions/manmen/gemini.js'
import {notebook} from '../supabase/functions/manmen/notebook.js'

const time=Date.parse('2026-12-21T05:00:00Z')
function book(){
 let saved
 return {read:()=>structuredClone(saved),write(rev,body){
  if((saved?.rev||0)!==rev)return false
  saved=structuredClone({rev:rev+1,body})
  return true
 }}
}
function player(model=null,id=0,s=fresh(),store=book()){
 let stamp=time
 return (npc,op,fields={},at=stamp+=1200)=>night(store,s,id,{npc,op,...fields},model,at)
}
function act(s,npc,action,items=[],extra={}){
 return dispatch(s,0,{type:'qilou',npc,action,items,total:quote(npc,action,items).price,sequence:s.players[0].sequence,...extra},time).s
}
test('六人各自记住称呼，走心时收住玩笑，拒绝后改口',async()=>{
 const ask=player(),lines=new Set()
 assert.equal(new Set(portraits.map(x=>x.voice)).size,6)
 for(let i=0;i<6;i++){
  const result=await ask(i,'say',{text:'想我没？'})
  lines.add(result.room.log.at(-1).text)
 }
 assert.equal(lines.size,6)
 await ask(1,'say',{text:'叫我老公'})
 assert.equal((await ask(1,'open')).room.name,'老公')
 assert.equal((await ask(2,'open')).room.name,'随她')
 assert.equal((await ask(1,'say',{text:'我今天很难过'})).room.log.at(-1).emotion,'sad')
 assert.equal((await ask(1,'say',{text:'别这样叫了'})).room.style,'清谈')
 await assert.rejects(ask(1,'settings',{style:'a',name:'b'}))
 await assert.rejects(ask('1','open'))
})
test('私聊按账号与 NPC 隔离，选择传话只带出指定一句',async()=>{
 const a=player(),b=player(null,1)
 await a(0,'say',{text:'我最近在修秘密机关'})
 await a(0,'say',{text:'我下次带茶'})
 await a(0,'relay',{to:1,text:'月圆来听琴'})
 assert.equal((await a(0,'open')).room.facts.约定,'带茶')
 const receiver=JSON.stringify((await a(1,'open')).room)
 assert.ok(receiver.includes('月圆来听琴')&&!receiver.includes('秘密机关'))
 assert.ok(!JSON.stringify(await b(0,'open')).includes('秘密机关'))
 assert.ok(!JSON.stringify(await a(0,'forget')).includes('秘密机关'))
})
test('重逢冷却、醉仙楼时效和诗集',async()=>{
 const s=fresh(),ask=player(null,0,s)
 const first=await ask(3,'open')
 assert.equal((await ask(3,'open')).room.log.length,first.room.log.length)
 s.feast.cup={id:0,at:time+3000}
 assert.ok((await ask(3,'open')).room.log.at(-1).text.includes('醉仙楼'))
 assert.equal(factsFor(s,1,3,time+4000).drink,0)
 assert.equal(factsFor(s,0,3,time+4000000).drink,0)
 const {room}=await ask(3,'say',{text:'给我写首诗',letter:true})
 assert.equal((await ask(3,'keep',{text:room.log.at(-1).poem})).room.poems.length,1)
 await assert.rejects(ask(3,'keep',{text:'伪造笺册'}))
})
test('模型不得写入银两、好感、剧情或任意动作，订单需另行核价',async()=>{
 const s=fresh(),before=JSON.stringify(s)
 const model={generate:async()=>({reply:'你可要听仔细。',emotion:'destroy',intent:'order',item:'red',silver:5000,chapter:3,favor:100,animation:'hijack'})}
 const ask=player(model,0,s)
 const {room}=await ask(5,'say',{text:'给我来一壶女儿红',hero:3})
 const last=room.log.at(-1)
 assert.equal(last.emotion,emotions[0])
 assert.deepEqual(last.offer,{action:'meal',items:['red']})
 assert.equal(JSON.stringify(s),before)
 assert.equal(finale(s.players[0],5),null)
 assert.throws(()=>act(s,5,'meal',['red'],{total:0}))
 assert.equal(act(s,5,'meal',['red']).players[0].silver,s.players[0].silver-58)
 assert.equal((await ask(5,'say',{text:'不要买酒'})).room.log.at(-1).offer,undefined)
})
test('十五组轮班，公开赠礼仅见证人得知，调解防重放',()=>{
 let s=fresh()
 const keys=new Set()
 for(let k=0;k<5;k++){
  const groups=salons(s,time+k*28800000)
  for(const g of groups)keys.add(g.key)
  assert.equal(new Set(groups.flatMap(g=>[g.a,g.b])).size,6)
 }
 assert.equal(keys.size,15)
 const g=salons(s,time).find(x=>x.conflict)
 assert.ok(g)
 s=act(s,g.a,'mediate',[],{slot:g.slot,pair:g.key})
 assert.throws(()=>act(s,g.a,'mediate',[],{slot:g.slot,pair:g.key}))
 s=act(s,0,'gift',['jade'])
 assert.ok(!JSON.stringify(view(s,1)).includes('玉兰簪'))
 assert.ok(!JSON.stringify(publicArchive(s)).includes('玉兰簪'))
 s=act(s,0,'gift',['jade'],{publicGift:true})
 const witnesses=cast.filter((_,i)=>JSON.stringify(factsFor(s,0,i,time).society).includes('玉兰簪'))
 assert.equal(witnesses.length,2)
})
test('旁听不带入私密上下文，重复旁听不再付费生成',async()=>{
 const s=fresh(),g=salons(s,time)[0],calls=[]
 const model={generate:async(...args)=>{calls.push(args);return {reply:'甲',echo:'乙'}}}
 const ask=player(model,0,s)
 await ask(g.a,'say',{text:'私事不可说'})
 for(let k=0;k<2;k++)assert.deepEqual((await ask(g.a,'listen',{pair:g.key,slot:g.slot})).lines,['甲','乙'])
 assert.equal(calls.length,2)
 assert.ok(!JSON.stringify(calls[1]).includes('私事不可说'))
})
test('语音凭证锁定、只存通话摘要、拒绝重放和超额',async()=>{
 let config
 const api=gemini(k=>k==='GEMINI_API_KEY'?'server-only':null,async(url,options)=>{
  config=JSON.parse(options.body)
  return {ok:true,json:async()=>({name:'auth_tokens/ok'})}
 })
 const ask=player({...api,generate:async()=>({memory:'约好去看灯'})})
 await ask(1,'settings',{style:'直球',name:'老公'})
 const grant=await ask(1,'voice')
 assert.ok(!JSON.stringify(grant).includes('server-only'))
 assert.equal(config.uses,1)
 assert.equal(config.bidiGenerateContentSetup.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName,portraits[1].voice)
 assert.ok(config.bidiGenerateContentSetup.systemInstruction.parts[0].text.includes('老公'))
 const result=await ask(1,'summary',{text:'我：原始转录'})
 assert.ok(JSON.stringify(result).includes('约好去看灯')&&!JSON.stringify(result).includes('原始转录'))
 await assert.rejects(ask(1,'summary',{text:'重复'}))
 for(let j=0;j<7;j++)await ask(j%6,'voice')
 await ask(1,'forget')
 await assert.rejects(ask(3,'voice'),/额度/)
})
test('服务端查询始终绑定 uid 与 hero，CAS 失败不能覆盖',async()=>{
 const trace=[]
 const db={from(){return this},select(){return this},eq(k,v){trace.push([k,v]);return this},maybeSingle(){return {data:null}},update(){return this}}
 const store=notebook(db,'user-A',3)
 await store.read()
 assert.deepEqual(trace,[['uid','user-A'],['hero',3]])
 assert.equal(await store.write(7,{}),false)
 assert.deepEqual(trace.slice(2),[['uid','user-A'],['hero',3],['rev',7]])
})
