import {heroes,cities} from './lore.js'
import {item} from '../supabase/functions/manmen/qilou.js'

import {scripts,wishes} from '../supabase/functions/manmen/storybook.js'
export {scripts,wishes}
const reputation=[
 '听说史官把八月那场酒局也写进去了。写到自己时，可有偏心？',
 '听说你一手旋球能让人愣一瞬，今晚可别拿我的珠子试手。',
 '天机谋士来了。楼里的机关匣卡了三天，正好请你瞧瞧。',
 '你那颗苹果糖的故事，我可听过三种结局。',
 '北伐路远，锦官城的辣子鸡可还合胃口？',
 '传音阵那头的风声，可还是九月的调子？'
]
export function greeting(p,i,f){
 const a=scripts[i],who=heroes[p.id].name
 if(f.wish!=null)return who+'，那夜你说的“'+wishes[f.wish]+'”，我一直记得。'
 if(f.gift)return who+'，上回送的'+item(f.gift).name+'，我还好好收着呢。'
 if(f.answer!=null)return who+'，还记得那句“'+a.paths[f.answer][0]+'”吗？我后来又想了许久。'
 if(f.lastOrder)return who+'，上回是'+f.lastOrder+'。今日换个花样？'
 return f.visits?who+'，又见面了。'+reputation[p.id]:a.first
}

export function hearsay(s,p,i,n){
 const last=s.events.find(e=>e.cast?.includes(p.id)&&e.text)
 const place=cities[p.city].name
 const built=Object.values(s.guild||{}).filter(x=>x.finished).length
 const pool=[reputation[p.id],last?'听人提起你那桩事了。'+last.text:'听说你从'+place+'来。城里那家卖糖画的还在么？',
  '今日传来的门派消息，鳗门已有 '+built+' 处楼宇落成。工匠们正说着下次开席的日子。',
  '听说锦官城有位镖师，宁可丢了镖银也不肯丢一坛泡菜。信不信由你。',
  '渡船上有人捡到一张六人酒单，只划了五个正字。你猜谁溜得最快？',
  '今夜有人拿半首词当了酒钱。掌柜的说，明日来对下阕的也免单。']
 return pool[(n+2*i)%pool.length]
}
