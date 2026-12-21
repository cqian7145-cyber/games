import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fresh,dispatch,annual,visitedCities,journeyTitle} from '../src/game.js'
import {cities,heroes} from '../src/lore.js'
const now=Date.parse('2026-12-18T12:00:00+08:00')
const play=(s,id,q,time=now)=>dispatch(s,id,q,time,()=>.5).s
const sync=(s,time)=>play(s,0,{type:'sync'},time)

test('六侠各从本城起卷，启程和折返均不盖印',()=>{
 const s=fresh()
 for(const h of heroes)assert.deepEqual(visitedCities(s.players[h.id]),[h.home])
 const away=play(s,4,{type:'start',city:2,mode:0})
 assert.deepEqual(visitedCities(away.players[4]),[0])
 const back=play(away,4,{type:'back'})
 assert.deepEqual(visitedCities(sync(back,away.players[4].trip.end).players[4]),[0])
})
test('代同步、离线到达、重游、旧存档及重复数据',()=>{
 const s=fresh()
 s.players[4].visits=[0,0,12,12,99,-1]
 const away=play(s,4,{type:'start',city:2,mode:2})
 const end=away.players[4].trip.end
 assert.deepEqual(visitedCities(sync(away,end-1).players[4]),[0,12])
 const arrived=sync(away,end)
 assert.deepEqual(visitedCities(arrived.players[4]),[0,12,2])
 assert.deepEqual(visitedCities(arrived.players[0]),[3])
 assert.equal(arrived.events[0].city,2)
 const revisit=play(arrived,4,{type:'start',city:0,mode:2},end)
 const home=sync(revisit,revisit.players[4].trip.end)
 assert.deepEqual(visitedCities(home.players[4]),[0,12,2])
 assert.equal(home.events.filter(e=>e.text.includes('图鉴')).length,1)
})
test('最后一印按真正抵达日期计入年卷，一次授予踏遍九州',()=>{
 const s=fresh(),p=s.players[1]
 p.visits=[...cities.slice(0,-1).map(c=>c.id),1,1]
 p.xp=800
 const away=play(s,1,{type:'start',city:cities.at(-1).id,mode:2})
 assert.equal(away.players[1].titles.includes(journeyTitle),false)
 const later=Date.parse('2027-01-02T00:00:00Z')
 const full=sync(away,later)
 assert.equal(visitedCities(full.players[1]).length,cities.length)
 assert.deepEqual(full.players[1].titles,[journeyTitle])
 assert.equal(full.players[0].titles.length,0)
 assert.ok(annual(full,2026).people[1].awards.includes('踏遍九州'))
 assert.deepEqual(full,sync(full,later))
})
test('已集齐的旧档补发一次称号，全卷原画互不重复',()=>{
 const s=fresh()
 s.players[2].visits=cities.map(c=>c.id)
 const upgraded=sync(s,now)
 assert.equal(upgraded.rev,s.rev+1)
 assert.deepEqual(upgraded.players[2].titles,['踏遍九州'])
 assert.deepEqual(upgraded,sync(upgraded,now))
 const art=cities.map(c=>readFileSync('public/paint-seal-'+c.id+'.webp').toString('base64'))
 assert.equal(new Set(art).size,cities.length)
})
