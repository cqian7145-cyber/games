import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,dispatch,view} from '../src/game.js'
import {cities,heroes} from '../src/lore.js'
import {cities as serverCities} from '../supabase/functions/manmen/lore.js'
import {night} from '../supabase/functions/manmen/night.js'
import {encounter,roster} from '../supabase/functions/manmen/pavilion.js'
import {gemini} from '../supabase/functions/manmen/gemini.js'

const now=Date.parse('2026-12-21T20:00:00+08:00')
function session(){
 let data,t=now
 const s=fresh(),store={read:()=>structuredClone(data),write:(rev,body)=>{
  if(rev!==(data?.rev||0))return false
  data=structuredClone({body,rev:rev+1})
  return true
 }}
 const ask=(npc,op,extra={},model=null)=>night(store,s,0,{npc,op,...extra},model,t+=1100)
 return {s,ask}
}
test('六姝认识六侠，浴香阁私笺跨场景保留，拒绝未经解锁的花烛场景',async()=>{
 const {ask,s}=session()
 const ctx={scene:'spring',dress:1,pose:'bathe'}
 for(const [i,c] of heroes.entries()){
  const ans=await ask(i,'say',{text:c.name+'是谁',...ctx})
  assert.ok(ans.room.log.at(-1).text.includes(c.alias))
 }
 await ask(1,'say',{text:'我最近在绣秘密荷包',...ctx})
 const m={generate:async(system,text)=>{
  assert.equal(text,'你在做什么')
  for(const h of roster)assert.ok(system.includes(h.name)&&system.includes(h.home))
  for(const word of ['秘密荷包','朱砂牡丹丝绸寝衣','私人汤池','共浴'])assert.ok(system.includes(word))
  return {reply:'坐下喝茶吧。'}
 }}
 await ask(1,'say',{...ctx,text:'你在做什么'},m)
 await assert.rejects(ask(1,'open',{...ctx,scene:'bed'}),/赴花烛/)
 await assert.rejects(ask(1,'open',{...ctx,pose:'__proto__'}))
 s.players[0].qilou={friends:{1:{night:2,chapter:3,favor:30}}}
 await ask(1,'say',{...ctx,scene:'bed',text:'今夜'}, {generate:async sys=>{assert.ok(sys.includes('花烛夜'));return {reply:'好。'}}})
 assert.equal(JSON.stringify(view(s,1)).includes('秘密荷包'),false)
})
test('群芳闲谈互相回应，模型只读当前话题与公开身份，不能串入两本私笺',async()=>{
 const {s,ask}=session()
 const turn=2,g=encounter(s,now,turn)
 for(const i of [g.a,g.b])await ask(i,'say',{text:'我最近在做隐秘私事'})
 const q={text:'茶煮好了吗',turn,slot:g.slot,pair:g.key}
 const response=await ask(g.a,'circle',q,{generate:async (sys,text)=>{
  assert.ok(!text.includes('隐秘私事')&&text.includes('茶煮好了吗'))
  assert.equal(JSON.parse(text).duo.length,2)
  return {reply:'新茶到了',echo:'给我一盏'}
 }})
 assert.deepEqual(response.lines,['新茶到了','给我一盏'])
 assert.ok(!JSON.stringify(await ask(g.a,'open')).includes('新茶到了'))
 await assert.rejects(ask(g.a,'circle',{...q,slot:g.slot-1}))
})
test('青禾通过原 Gemini 服务端接口应答，账目和私笺独立',async()=>{
 const {ask,s}=session()
 const model=gemini(k=>k==='GEMINI_API_KEY'?'test-only':null,async(url,opts)=>{
  assert.ok(url.includes('generativelanguage.googleapis.com'))
  const prompt=JSON.parse(opts.body).systemInstruction.parts[0].text
  assert.ok(prompt.includes('青禾')&&prompt.includes('王一博')&&!prompt.includes('秘密诗笺'))
  return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({reply:'我记得你。',memory:'谈过茶叶',intent:'order',item:'red'})}]}}]})
 })
 await ask(0,'say',{text:'我最近在写秘密诗笺'})
 await ask('qinghe','open')
 const value=await ask('qinghe','say',{text:'要一壶女儿红'},model)
 assert.equal(value.room.log.at(-1).offer,undefined)
 assert.ok((await ask('qinghe','open')).room.memories.includes('谈过茶叶'))
 assert.ok(!JSON.stringify(await ask(0,'open')).includes('谈过茶叶'))
 await assert.rejects(ask('qinghe','relay',{to:2,text:'越权'}))
 assert.equal(s.players[0].silver,2680)
})
test('六条新行程与服务端资料一致，原城印与称号保留',()=>{
 assert.deepEqual(cities,serverCities)
 for(const c of cities.slice(32)){
  const s=fresh(),p=s.players[0]
  p.xp=1000;p.visits=cities.slice(0,32).map(x=>x.id);p.titles.push('踏遍九州')
  const away=dispatch(s,0,{type:'start',city:c.id,mode:0},now,()=>0.5).s
  const arrived=dispatch(away,0,{type:'sync'},away.players[0].trip.end,()=>0.5).s.players[0]
  assert.equal(arrived.city,c.id)
  assert.equal(arrived.visits.length,33)
  assert.deepEqual(arrived.titles,['踏遍九州'])
 }
})
