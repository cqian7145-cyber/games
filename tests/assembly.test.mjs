import test from 'node:test'
import assert from 'node:assert/strict'
import * as local from '../src/game.js'
import * as cloud from '../supabase/functions/manmen/game.js'
import {quote,keepsakes} from '../supabase/functions/manmen/qilou.js'
import {due} from '../supabase/functions/manmen/assembly.js'

const start=Date.parse('2026-12-20T08:00:00Z')
for(const [name,engine] of [['local',local],['cloud',cloud]]){
 function play(){
  let s=engine.fresh(),now=start
  const send=(id,q)=>{s=engine.dispatch(s,id,{sequence:s.players[id].sequence,...q},now).s;return s}
  const act=(id,action,data={})=>send(id,{type:'assembly',action,...data})
  const visit=(id,npc,action,items=[],data={})=>send(id,{type:'qilou',npc,action,items,total:quote(npc,action,items).price,...data})
  return {send,act,visit,get:()=>s,advance:ms=>{now+=ms;return send(0,{type:'sync'})}}
 }
 test(name+' majority, unanimity, cutoff and duplicate voting',()=>{
  const {act,advance,get}=play()
  const issue={title:'归筑',options:['初三','初五'],end:start+70000}
  assert.throws(()=>act(0,'propose',{...issue,options:['一','一']}))
  for(const all of [false,true]){
   const x=act(3,'propose',{...issue,all}).assembly.polls[0]
   const data={entry:x.id,choice:0}
   for(let i=0;i<4;i++)act(i,'vote',data)
   assert.throws(()=>act(0,'vote',data))
   assert.throws(()=>act(4,'vote',{...data,choice:-1}))
  }
  assert.equal(due(get(),start+70000),true)
  const x=advance(70000)
  assert.match(x.assembly.polls[1].result,/初三/)
  assert.match(x.assembly.polls[0].result,/未达/)
  assert.throws(()=>act(5,'vote',{entry:x.assembly.polls[0].id,choice:0}))
  assert.equal(advance(1).events.filter(e=>e.type==='议事').length,2)
 })
 test(name+' bounty escrow, permission, payment and single refund',()=>{
  const {act,advance,get}=play()
  const args={amount:200,title:'赏花',end:start+60000}
  assert.throws(()=>act(1,'post',{...args,amount:-1}))
  const entry=act(1,'post',args).assembly.bounties[0].id
  assert.equal(get().players[1].silver,2480)
  assert.throws(()=>act(1,'proof',{entry,body:'自领'}))
  act(2,'proof',{entry,body:'已至临安'})
  assert.throws(()=>act(3,'pay',{entry,winner:2}))
  assert.throws(()=>act(1,'pay',{entry,winner:4}))
  act(1,'pay',{entry,winner:2})
  assert.throws(()=>act(1,'pay',{entry,winner:2}))
  assert.equal(get().players[2].silver,2880)
  act(1,'post',args)
  advance(61000);advance(1)
  assert.equal(get().players[1].silver,2480)
  assert.equal(get().players[1].ledger.length,3)
  assert.equal(get().players.reduce((n,p)=>n+p.silver,0),6*2680)
 })
 test(name+' five campaigns reward once and remain in the annual book',()=>{
  const {act,get,send}=play()
  for(let index=0;index<5;index++){
   for(let i=0;i<6;i++)act(i,'journey',{index,choice:i%2})
   assert.throws(()=>act(5,'journey',{index,choice:1}))
  }
  assert.equal(get().players.every(p=>p.silver===3080&&p.titles.length===5),true)
  assert.equal(engine.annual(get(),2026).timeline.filter(e=>e.type==='共赴').length,5)
  const p=send(0,{type:'donate',building:'library',amount:25,resource:'silver'}).players[0]
  assert.equal(p.annualBuild[2026],25)
 })
 test(name+' poetry, cheers, room conflicts and release',()=>{
  const {act,visit,advance,get}=play()
  const entry=act(0,'verse',{theme:0,body:'两岸灯红万户春'}).assembly.poems[0].id
  assert.throws(()=>act(0,'applaud',{entry}))
  assert.deepEqual(act(1,'applaud',{entry}).assembly.poems[0].cheers,[1])
  assert.deepEqual(act(1,'applaud',{entry}).assembly.poems[0].cheers,[])
  assert.throws(()=>visit(0,1,'reserve',[0,1,1],{total:0}))
  assert.throws(()=>visit(0,1,'reserve',[0,-1,1]))
  visit(0,1,'reserve',[0,1,1])
  assert.equal(get().players[0].silver,2572)
  assert.equal(engine.view(get(),2).players[0].qilou,undefined)
  assert.throws(()=>visit(1,2,'reserve',[0,1,0]))
  assert.throws(()=>visit(1,1,'reserve',[0,2,0]))
  advance(900000);visit(1,2,'reserve',[1,1,0])
  assert.equal(get().players[1].ledger[0].delta,-100)
 })
 test(name+' music, six stories, private details and replay',()=>{
  for(let i=0;i<6;i++){
   const {get,visit}=play()
   visit(i,i,'requestSong',[1])
   assert.throws(()=>visit(i,i,'requestSong',[0],{sequence:0}))
   assert.equal(get().showtime.song,1)
   assert.equal(get().players[i].silver,2632)
   visit(i,i,'concert')
   assert.equal(get().showtime.ensemble,true)
   for(let j=0;j<3;j++){visit(i,i,'gift',['pin']);visit(i,i,'story')}
   assert.equal(get().players[i].titles.includes(keepsakes[i]),true)
   assert.equal(engine.publicArchive(get()).players[i].qilou,undefined)
  }
 })
}
