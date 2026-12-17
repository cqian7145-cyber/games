import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,view,dispatch,annual} from '../src/game.js'
import {day,volume,heroes} from '../src/lore.js'
const now=Date.parse('2026-12-17T15:00:00Z')
const action=(s,user,type,fields={},t=now)=>dispatch(s,user,{type,...fields},t,()=>.15).s
test('开卷、年份、东八区跨年',()=>{
 const s=fresh()
 assert.deepEqual(s.players.map(p=>p.city),[3,1,2,2,0,2])
 assert.equal(day(Date.parse('2026-12-31T16:00Z')),'2027-01-01')
 assert.equal(volume(2027),'丁未江湖')
 assert.equal(annual(s,2026).title,'丙午风云')
 assert.equal(annual(s,2027).timeline.length,0)
})
test('六人绑定 · 草稿不互通，非史官不能发布、冒名或改稿',()=>{
 const data={title:'新回',date:'2026-12-17',category:'鳗门列传',html:'<p>本回</p>',cast:[1,3],author:5}
 const s=action(fresh(),1,'save',{data})
 const {id,rev,author}=s.articles[0]
 assert.equal(author,1)
 assert.equal(view(s,2).articles.length,2)
 assert.throws(()=>action(s,2,'save',{id,rev,data}))
 assert.throws(()=>action(s,2,'read',{id}))
 const sub=action(s,1,'submit',{id})
 assert.throws(()=>action(sub,1,'publish',{id,rev}))
 let pub=action(sub,0,'publish',{id,rev})
 assert.equal(pub.articles[0].issue,3)
 pub=action(pub,3,'comment',{id,body:'来过了'})
 pub=action(pub,3,'read',{id})
 assert.equal(pub.players[3].reads[id],rev+1)
 const old=action(pub,0,'withdraw',{id})
 assert.equal(view(old,3).articles.length,2)
 assert.equal(view(old,3).versions.length,0)
 assert.equal(old.versions.at(-1).comments[0].body,'来过了')
 assert.equal(annual(old,2026).timeline.length,3)
 assert.throws(()=>action(old,1,'save',{id,rev,data}))
})
test('离线抵达只结算一次，齐聚发放永久装备',()=>{
 let s=fresh()
 for(const i of [0,1,4])s=action(s,i,'start',{city:2,mode:1})
 assert.equal(s.players[0].trip.end-now,28800000)
 assert.equal(s.players[0].silver,2520)
 assert.throws(()=>action(s,0,'interact',{to:2,act:1}))
 s=action(s,1,'sync',{},now+86400000)
 assert.ok(s.gathered)
 const again=action(s,1,'sync',{},now+86400000)
 assert.deepEqual(s,again)
 for(const p of s.players)assert.deepEqual(p.bag,['丙午六侠令'])
})
test('修为锁、每日次数、羁绊、夜间梦境',()=>{
 let s=fresh()
 assert.throws(()=>action(s,0,'start',{mode:0,city:4}))
 for(let i=0;i<3;i++)s=action(s,0,'train',{skill:1})
 assert.throws(()=>action(s,0,'train',{skill:0}))
 assert.equal(action(s,0,'start',{mode:0,city:4}).players[0].trip.to,4)
 s=action(s,2,'interact',{to:3,act:2})
 assert.equal(s.players[3].bonds[2],5)
 assert.throws(()=>action(s,2,'interact',{to:3,act:2}))
 assert.throws(()=>action(s,0,'dream'))
 assert.equal(action(s,5,'dream').players[5].titles[0],'九月拾梦')
})
test('助阵、投票只能结算一次，归档可回溯',()=>{
 const id='scroll1'
 let s=action(fresh(),0,'invite',{id,to:1})
 const request=s.requests[0].id
 assert.throws(()=>action(s,2,'accept',{id,request}))
 s=action(s,1,'accept',{id,request})
 assert.throws(()=>action(s,1,'accept',{id,request}))
 s=action(s,4,'vote',{id,choice:1})
 assert.throws(()=>action(s,4,'vote',{id,choice:0}))
 assert.equal(annual(s,2026).people[4].title,'北伐议事')
})

