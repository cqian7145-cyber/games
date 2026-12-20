import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,dispatch,view,publicArchive} from '../src/game.js'
import {cast,quote,item,wares} from '../supabase/functions/manmen/qilou.js'

const time=Date.parse('2026-12-20T15:59:57Z')
function request(s,npc,action,items=[],answer){
 return {type:'qilou',npc,action,items,answer,sequence:s.players[0].sequence,total:quote(npc,action,items).price}
}
const play=(s,npc,action,items=[],answer,at=time)=>dispatch(s,0,request(s,npc,action,items,answer),at).s
test('点名计价、账本、重放和余额不足',()=>{
 const s=fresh(),q=request(s,1,'call'),a=dispatch(s,0,q,time).s,p=a.players[0]
 assert.equal(p.silver,s.players[0].silver-128)
 assert.equal(p.ledger[0].delta,-128)
 assert.equal(p.ledger[0].balance,p.silver)
 assert.equal(p.qilou.host,1)
 assert.throws(()=>dispatch(a,0,q,time),/账目/)
 assert.throws(()=>play(a,1,'call'),/已在/)
 assert.throws(()=>dispatch(s,0,{...q,total:0},time),/价目/)
 assert.equal(s.players[0].ledger.length,0)
 p.silver=10
 assert.throws(()=>play(a,0,'wine'),/银两不足/)
 assert.equal(p.silver,10)
 assert.equal(p.ledger.length,1)
})
test('拒绝伪造菜价、越界角色、串单、负数与重酒',()=>{
 const s=fresh(),q=request(s,0,'meal',['plum','tofu'])
 for(const v of [{npc:-1},{npc:'1'},{npc:6},{items:['gold']},{items:['plum','pear']},{items:['pin']},{items:[-1]},{items:['__proto__']},{action:'gift'},{total:-9},{items:Array(9).fill('tofu')},{items:'fish'},{items:[]},{items:[{price:-1}]}])
  assert.throws(()=>dispatch(s,0,{...q,...v},time))
 const a=dispatch(s,0,{...q,price:0,silver:999999,me:5,gain:100},time).s
 assert.equal(a.players[0].ledger[0].delta,-36)
 assert.equal(a.players[0].qilou.friends[0].favor,3)
 assert.equal(a.players[5].silver,s.players[5].silver)
})
test('每人东八区每日只加一次闲谈好感，拒绝重复应答',()=>{
 let s=play(fresh(),2,'talk')
 s=play(s,2,'choice',[],1)
 assert.throws(()=>play(s,2,'choice',[],0))
 s=play(s,2,'talk')
 assert.equal(s.players[0].qilou.friends[2].favor,2)
 s=play(s,2,'talk',[],undefined,time+3100)
 assert.equal(s.players[0].qilou.friends[2].favor,4)
 s=play(s,3,'talk')
 assert.equal(s.players[0].qilou.friends[3].favor,2)
 assert.equal(s.players[0].ledger.length,0)
})
test('六位独立剧情，花烛阁需依序赴约、点灯和寄语',()=>{
 for(let i=0;i<6;i++){
  let s=fresh()
  for(const k of ['story','invite','light','vow'])assert.throws(()=>play(s,i,k))
  const gift=cast[i].favorite
  s=play(s,i,'gift',[gift])
  assert.equal(s.players[0].qilou.friends[i].favor,item(gift).price===300?16:10)
  s=play(play(s,i,'gift',[gift]),i,'gift',[gift])
  for(let j=0;j<3;j++)s=play(s,i,'story')
  assert.throws(()=>play(s,i,'story'))
  s=play(s,i,'invite')
  assert.throws(()=>play(s,i,'vow',[],1))
  s=play(play(s,i,'light'),i,'vow',[],0)
  assert.equal(s.players[0].qilou.friends[i].night,3)
  assert.equal(play(s,i,'leave').players[0].qilou.friends[i].night,undefined)
 }
})
test('账本与回忆仅本人可见，门派备份不携带记录',()=>{
 const a=play(fresh(),4,'gift',['jasmine'])
 assert.equal(view(a,0).players[0].qilou.friends[4].gift,'jasmine')
 for(let i=1;i<6;i++){
  assert.equal(view(a,i).players[0].qilou,undefined)
  assert.equal(view(a,i).players[0].ledger.length,0)
 }
 assert.equal(publicArchive(a).players[0].qilou,undefined)
})
test('酒、菜、礼物、演出均按配置结算，100 好感封顶',()=>{
 assert.equal(new Set(wares.map(x=>x.key)).size,26)
 for(const x of wares){
  const a=play(fresh(),0,x.kind==='礼'?'gift':'meal',[x.key])
  assert.equal(a.players[0].ledger[0].delta,-x.price)
 }
 let s=fresh()
 for(let j=0;j<6;j++)for(const act of ['wine','qin','dance','solo'])s=play(s,0,act)
 s=play(s,0,'gift',['jade'])
 s=play(s,0,'gift',['jade'])
 assert.equal(s.players[0].qilou.friends[0].favor,100)
})
test('抵达获得的银两与同一次消费分开记账',()=>{
 const s=fresh()
 s.players[0].trip={to:2,end:time,find:20}
 const a=play(s,0,'wine')
 assert.equal(a.players[0].silver,s.players[0].silver)
 assert.equal(a.players[0].ledger[0].delta,-20)
 assert.equal(a.players[0].ledger[1].delta,20)
})
