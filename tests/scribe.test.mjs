import test from 'node:test'
import assert from 'node:assert/strict'
import {compose} from '../src/scribe.js'
test('史官只在配置完备后调用，校验生成稿字段',async()=>{
 await assert.rejects(compose('旧事',{}))
 const mock={title:'一纸盟约',story:'故人归来',task:'何时赴约',choices:['今日','明日'],npc:'驿使',item:'古玉',award:'故人归'}
 const config={key:'mock',model:'mock',url:'https://example.invalid'}
 const answer=x=>async()=>Response.json({choices:[{message:{content:JSON.stringify(x)}}]})
 assert.deepEqual(await compose('旧事',config,answer(mock)),mock)
 await assert.rejects(compose('旧事',config,answer({title:'缺少正文'})))
})

