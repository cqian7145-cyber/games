import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,dispatch,view,annual,publicArchive} from '../src/game.js'
import {cities} from '../src/lore.js'
import {stage,buildings,turnKey,matches} from '../src/companions.js'
const now=Date.parse('2026-12-18T12:00:00+08:00')
const act=(s,id,type,data={},rand=()=>.25,time=now)=>dispatch(s,id,{type,sequence:s.players[id].sequence,...data},time,rand).s
const play=(s,id,type,data={},rand,time)=>act(s,id,type,{table:s.tables[0].id,turn:turnKey(s.tables[0]),...data},rand,time)
function table(n){
 let s=act(fresh(),0,'seat',{bots:0})
 for(let i=1;i<n;i++)s=act(s,i,'seat',{table:s.tables[0].id})
 return play(s,0,'roll')
}
test('十四地三十八城，旧档升级不重置行囊、文章、旅途',()=>{
 assert.equal(cities.length,38)
 assert.equal(new Set(cities.map(x=>x.name)).size,38)
 assert.equal(new Set(cities.map(x=>x.region)).size,14)
 const old=act(fresh(),0,'start',{city:2,mode:1})
 delete old.guild;delete old.letters;delete old.tables
 old.players.forEach(p=>{delete p.stock;delete p.dice})
 const s=act(old,1,'sync')
 assert.deepEqual(old.articles,s.articles);assert.deepEqual(old.players[0].trip,s.players[0].trip)
 assert.equal(s.players[4].dice.games,0)
 assert.deepEqual(s.letters,[])
 s.players[1].xp=800
 assert.equal(act(s,1,'start',{mode:0,city:31}).players[1].trip.to,31)
})
test('多人共建，同一建筑竣工一次，自动刊诏与首功入册，禁止资源透支',()=>{
 let s=act(fresh(),1,'collect')
 assert.throws(()=>act(s,1,'collect'))
 const give=(id,resource,amount)=>act(s,id,'donate',{building:'library',resource,amount})
 for(const n of [-1,.2,0,NaN,3000])assert.throws(()=>give(1,'silver',n))
 assert.throws(()=>give(1,'wood',201))
 s=give(1,'wood',6);s=give(1,'stone',7);assert.throws(()=>give(1,'scroll',1))
 s=give(0,'silver',2600)
 assert.throws(()=>give(2,'silver',1401))
 s=give(2,'silver',1400)
 assert.equal(s.guild.library.total,5000)
 assert.deepEqual(s.guild.library.by,[2600,1000,1400,0,0,0])
 assert.equal(s.articles[0].status,'published');assert.match(s.articles[0].html,/首功当记浩然酒中仙/)
 assert.equal(annual(s,2026).timeline.filter(x=>x.text.includes('落成')).length,1)
 assert.throws(()=>act(s,0,'withdraw',{id:s.articles[0].id}))
 assert.throws(()=>give(1,'silver',1))
 assert.throws(()=>act(s,4,'train',{skill:0}))
})
test('九处营造收益、跨日分红、每日上限',()=>{
 let s=fresh();s.players[2].silver=300000
 for(const b of buildings)s=act(s,2,'donate',{building:b.key,resource:'silver',amount:b.cost})
 assert.equal(stage(s),5)
 assert.equal(s.players[5].xp,230);assert.ok(s.players[4].bag.includes('青霜剑'))
 s=act(s,0,'collect');s=act(s,3,'collect')
 assert.equal(s.players[0].silver,2680);assert.equal(s.players[1].silver,2680)
 s=act(s,0,'collect',{},undefined,now+86400000)
 assert.equal(s.players[1].silver,2680);assert.deepEqual(s.players[0].stock,{wood:400,stone:400})
 assert.equal(act(s,0,'start',{city:1,mode:0},()=>.5).players[0].trip.find,120)
})
test('书信附件仅交付一次，双方长期可查，旁人、史官与年卷均无正文和信物',()=>{
 const data={to:2,body:'私函内容不外传',silver:300,gift:'桃花笺',nonce:'test-001'}
 const s=act(fresh(),4,'letter',data)
 assert.equal(s.players[4].silver,2380);assert.equal(s.players[2].silver,2980)
 for(const id of [0,1,3,5])assert.doesNotMatch(JSON.stringify(view(s,id)),/私函内容|桃花笺/)
 assert.doesNotMatch(JSON.stringify([annual(s,2026),publicArchive(s)]),/私函内容|桃花笺/)
 assert.equal(view(s,4).letters.length,1);assert.equal(view(s,2).letters.length,1)
 const id=s.letters[0].id
 assert.throws(()=>act(s,4,'openLetter',{id}))
 assert.equal(act(s,2,'openLetter',{id}).letters[0].read,now)
 for(const bad of [{to:4},{to:6},{body:'  '},{silver:-5},{silver:8.8},{silver:5000},{gift:'青霜剑'}])assert.throws(()=>act(fresh(),4,'letter',{...data,...bad}))
 assert.throws(()=>act(s,4,'letter',data))
})
test('六人暗骰仅本人可查，拒绝代叫、降叫、重复回合，开盅只记一局',()=>{
 let s=table(6)
 for(let i=0;i<6;i++){
  const t=view(s,i).tables[0]
  assert.deepEqual(Object.keys(t.hands),[String(i)]);assert.equal(t.hands[i].length,5)
 }
 assert.ok(!publicArchive(s).tables)
 assert.throws(()=>play(s,1,'bid',{count:2,face:1}))
 assert.throws(()=>play(s,0,'open'))
 for(const data of [{count:31,face:1},{count:2,face:7},{count:null,face:1}])assert.throws(()=>play(s,0,'bid',data))
 const turn=turnKey(s.tables[0])
 s=play(s,0,'bid',{count:3,face:2})
 assert.throws(()=>play(s,1,'bid',{count:3,face:2}))
 assert.throws(()=>play(s,1,'open',{turn}))
 s=play(s,1,'bid',{count:3,face:3})
 s=play(s,2,'open')
 assert.equal(s.tables[0].result.winner,2);assert.equal(s.players[1].dice.losses,1)
 assert.equal(s.players[2].dice.catches,1)
 assert.ok(s.players.every(p=>p.dice.games===1&&p.silver===2680&&p.titles.includes('六侠同桌')))
 assert.equal(Object.keys(view(s,3).tables[0].hands).length,6)
 assert.throws(()=>play(s,2,'open'))
 assert.equal(play(s,0,'roll').tables[0].round,2)
})
test('一点规则、恰好叫中、虚报胜、旁观者和超时解散',()=>{
 assert.equal(matches([1,1,2,2,5],2),4);assert.equal(matches([1,1,2,2,5],1),2)
 let s=table(2)
 assert.equal(view(s,3).tables[0].hands,undefined)
 assert.throws(()=>play(s,1,'leave'))
 assert.equal(play(s,1,'leave',{},undefined,now+120000).tables.length,0)
 s.tables[0].hands[1]=[1,1,5,5,3]
 s=play(s,0,'bid',{count:4,face:5});s=play(s,1,'open')
 assert.equal(s.players[0].dice.bluffs,1);assert.equal(s.tables[0].result.total,4)
})
test('陪练 1 至 5 席可自动接叫、顶叫开盅、再来一局',()=>{
 for(let bots=1;bots<=5;bots++){
  let s=play(act(fresh(),4,'seat',{bots}),4,'roll')
  s=play(s,4,'bid',{count:1,face:1})
  assert.equal(s.tables[0].turn,4);assert.equal(s.tables[0].bids.length,bots+1)
  s=play(s,4,'open');s=play(s,4,'roll')
  s=play(s,4,'bid',{count:5*(1+bots),face:6})
  assert.equal(s.tables[0].phase,'over')
  assert.equal(s.players[4].dice.games,2)
 }
})

test('楼中举杯按本人席位同步，不影响酒令、银两或编年史，防止连续刷屏',()=>{
 const source=fresh()
 const raised=act(source,4,'raise',{id:1})
 assert.deepEqual(view(raised,0).lastCup,{id:4,at:now})
 assert.deepEqual(raised.players,source.players)
 assert.deepEqual(raised.events,source.events)
 assert.deepEqual(raised.tables,[])
 assert.throws(()=>act(raised,4,'raise',{},undefined,now+5000),/且慢饮/)
 assert.equal(act(raised,4,'raise',{},undefined,now+5500).lastCup.at,now+5500)
 assert.equal(act(raised,2,'raise').lastCup.id,2)
 assert.ok(!('lastCup' in publicArchive(raised)))
})
