import test from 'node:test'
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {buildings,stage,sharedAction,supplies} from '../src/companions.js'
import {fresh} from '../src/game.js'
import {siteInfo,quote,record,thresholds,couplets} from '../src/homestead.js'

test('九处建筑以进度换画，所有图稿均存在',()=>{
 const file=name=>assert.ok(statSync('public/paint-dream-'+name+'.webp').size>1000,name)
 for(const b of buildings){
  assert.ok(couplets[b.key])
  for(let i=0;i<4;i++)file(b.key+'-'+i)
  for(const [total,step] of [[0,0],[1,1],[b.cost/2-1,1],[b.cost/2,2],[b.cost-1,2],[b.cost,3]]){
   const s={guild:{[b.key]:{total,finished:total===b.cost?Date.now():undefined}}}
   assert.equal(siteInfo(s,b).step,step,b.name+' '+total)
  }
 }
 for(const key in supplies)file(key)
 for(let n=1;n<=5;n++)file('level'+n)
 file('stele')
})
test('捐献预览无副作用，按余额及可容纳的整份物资限额计算',()=>{
 const s=fresh(),p=s.players[0],b=buildings[0]
 p.silver=3000;p.stock={wood:100,stone:50,scroll:5}
 const before=JSON.stringify(s)
 assert.equal(quote(s,p,b,'silver',500).percent,10)
 assert.equal(quote(s,p,b,'wood',1).value,50)
 assert.equal(quote(s,p,b,'stone',1).value,100)
 assert.equal(quote(s,p,b,'scroll',1).valid,false)
 for(const n of [1.1,NaN,-1,0,3001,Infinity])assert.equal(quote(s,p,b,'silver',n).valid,false)
 assert.equal(JSON.stringify(s),before)
 sharedAction(s,0,{type:'donate',building:b.key,resource:'silver',amount:2501},Date.now())
 assert.equal(quote(s,p,b,'stone',25).limit,24)
 assert.equal(quote(s,p,b,'stone',25).valid,false)
 assert.equal(quote(s,p,b,'stone',20).after,4501)
 assert.equal(quote(s,p,b,'silver',500).limit,499)
})
test('反序落成的五境与游戏一致，功德碑按实际折银及落成时间陈列',()=>{
 const s=fresh(),when=Date.now()
 let sum=0
 const order=[...buildings].reverse()
 for(let i=0;i<=order.length;i++){
  const r=record(s)
  assert.equal(r.level,stage(s))
  assert.equal(r.level,thresholds.filter(n=>n<=i).length)
  assert.deepEqual(r.done,order.slice(0,i))
  assert.equal(r.totals.reduce((x,y)=>x+y),sum)
  if(i===order.length)break
  const id=i%6,b=order[i]
  s.players[id].stock.stone=b.cost/100
  sharedAction(s,id,{type:'donate',building:b.key,resource:'stone',amount:b.cost/100},when+i,()=>String(i))
  sum+=b.cost
 }
})
