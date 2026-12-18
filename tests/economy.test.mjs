import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,dispatch,publicArchive,view} from '../src/game.js'
import {menu,dues,escorts,tales,relics} from '../src/economy.js'
const start=Date.parse('2026-12-19T03:00:00+08:00')
const act=(s,id,q,time=start,rand=()=>0)=>dispatch(s,id,{sequence:s.players[id].sequence,...q},time,rand).s
const pay={type:'order',bill:'self',items:[1,8,15]}
test('酒菜价目固定，确认扣款，重放或不足时不落单，归筑前禁开同归',()=>{
 const old=fresh()
 assert.equal(menu.length,26)
 const s=act(old,0,{...pay,price:1})
 assert.equal(s.players[0].silver,2580)
 assert.equal(s.players[0].ledger[0].delta,-100)
 assert.deepEqual(view(s,1).players[0].ledger,[])
 assert.equal(publicArchive(s).players[0].ledger,undefined)
 assert.throws(()=>act(s,0,{...pay,sequence:0}))
 for(const items of [[],[1,0],[99],[7],[1.2],Array(13).fill(12)])assert.throws(()=>act(old,0,{...pay,items}))
 old.players[0].silver=99
 assert.throws(()=>act(old,0,pay))
 assert.equal(old.feast.orders.length,0)
 old.players.forEach(x=>x.city=2)
 assert.ok(act(old,0,{...pay,items:[7]}).gathered)
})
test('六人平摊只分酒钱，余数守恒，五人同意无扣款，最后一人确认时再次校验所有钱包',()=>{
 let s=act(fresh(),4,{...pay,bill:'split',items:[2,8]})
 const order=s.feast.pending.id
 const sign={type:'signBill',order,accept:true}
 for(const i of [0,1,2,3])s=act(s,i,sign)
 assert.ok(s.players.every(p=>p.silver===2680))
 s.players[0].silver=0
 assert.throws(()=>act(s,5,sign))
 assert.equal(s.feast.orders.length,0)
 s.players[0].silver=2680
 s=act(s,5,sign)
 assert.deepEqual(s.players.map(p=>2680-p.silver),[5,5,5,5,52,4])
 assert.throws(()=>act(s,5,sign))
 for(const i of [0,1,2,3,4,5])s=act(s,i,{type:'drink',style:4,order})
 assert.equal(s.feast.cup.members.length,6)
 assert.throws(()=>act(s,2,{type:'drink',style:0,order}))
 assert.equal(s.feast.orders[0].drunk.length,6)
})
test('东道主付款，对饮双方同意才饮，敬酒不代扣，独饮与遥敬分席记账',()=>{
 let s=act(fresh(),4,{...pay,bill:'host'}),order=s.feast.orders[0].id
 assert.equal(dues(s.feast.orders[0],3),0)
 s=act(s,2,{type:'drink',style:1,to:3,order})
 assert.equal(s.feast.orders[0].drunk.length,0)
 s=act(s,3,{type:'drink',style:1,to:2,order})
 assert.deepEqual(s.feast.orders[0].drunk,[2,3])
 for(const [i,style] of [[0,0],[1,2],[4,3]])s=act(s,i,{type:'drink',order,style,to:5})
 assert.equal(s.players[5].silver,2680)
 assert.equal(s.feast.orders[0].drunk.length,5)
})
test('旧档迁移与共建限领，旧秘籍保留为残卷，过期捐献和练功指令均拒绝',()=>{
 let s=fresh()
 delete s.feast;delete s.bands
 for(const p of s.players){p.stock.scroll=4;delete p.sequence;delete p.ledger;delete p.relics}
 s=act(s,0,{type:'sync'})
 s=act(s,0,{type:'collect'})
 assert.deepEqual(s.players[0].stock,{wood:200,stone:200})
 assert.equal(s.players[0].silver,2680)
 assert.equal(s.players[0].oldScrolls,4)
 assert.throws(()=>act(s,0,{type:'collect'}))
 assert.throws(()=>act(s,0,{type:'train',skill:1}))
 const donate={type:'donate',building:'school',amount:1,resource:'wood',sequence:0}
 assert.throws(()=>act(s,0,{...donate,resource:'scroll'}))
 s=act(s,0,donate)
 assert.throws(()=>act(s,0,donate))
})
test('全十一项任务按实际耗时、选择与组队结算，拒绝冒领与重复请求',()=>{
 for(const kind of ['escort','raid']){
  const escort=kind==='escort',catalog=escort?escorts:tales
  for(const [index,m] of catalog.entries()){
   let s=fresh()
   const n=index===catalog.length-1?6:1
   const q={type:'acceptJob',kind,index,dest:2}
   for(let i=0;i<n;i++)s=act(s,i,{...q,group:s.bands[kind]?.id})
   const j=s.players[0].job,settle={type:'settleJob',job:j.id,choice:0}
   assert.equal(j.end-start,escort?m[1]*60000:0)
   assert.throws(()=>act(s,0,q))
   if(escort)assert.throws(()=>act(s,0,settle,j.end-1))
   if(n===1)assert.throws(()=>act(s,1,settle,j.end))
   s=act(s,0,settle,j.end)
   assert.throws(()=>act(s,0,settle,j.end))
   if(!escort)assert.throws(()=>act(s,0,q,j.end))
   for(let i=0;i<n;i++){
    const x=s.players[i]
    assert.equal(x.silver-2680,m[escort?2:1]/n)
    assert.ok(x.honor>0&&x.relics.length===1&&x.receipt.found===0)
    assert.equal(x.stats[relics[0][3]],fresh().players[i].stats[4]+2)
    assert.equal(x.job,undefined)
   }
  }
 }
})
test('六人邀约可以退出，失利影响侠义与盘缠，失败不掉落',()=>{
 let s=act(fresh(),0,{type:'acceptJob',kind:'escort',index:4,dest:2})
 s=act(s,0,{type:'quitBand',group:s.bands.escort.id})
 s=act(s,0,{type:'acceptJob',kind:'raid',index:0})
 s=act(s,0,{type:'settleJob',job:s.players[0].job.id,choice:1},start,()=>.99)
 assert.equal(s.players[0].silver,2662)
 assert.equal(s.players[0].honor,-5)
 assert.equal(s.players[0].relics.length,0)
})
test('经营分红改随营生结算，藏经阁加成，落成奖励不因领物资而发银',()=>{
 let s=fresh()
 for(const key of ['treasury','inn','library'])s.guild[key]={finished:start}
 for(let i=0;i<2;i++){
  s=act(s,0,{type:'acceptJob',kind:'raid',index:i})
  s=act(s,0,{type:'settleJob',job:s.players[0].job.id,choice:0})
 }
 assert.equal(s.players[0].silver,2680+300+80+50)
 assert.equal(s.players[0].xp,34)
 assert.equal(s.players[1].silver,2730)
 assert.equal(s.players[0].relics.length,2)
})

