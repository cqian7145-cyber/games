import {buildings,supplies,stage} from './companions.js'

export const realms=[
 ['一间酒楼','竹林深处，六人结义。溪岸的一盏灯，照见了最初的江湖。'],
 ['初立山门','山门临水，庭前试剑。远道归来的故人，从此多了一处落脚地。'],
 ['名动一方','石桥连院，桃花映窗。书声与酒令，隔着一溪春水应和。'],
 ['江湖名门','云梯绕岭，飞阁凌空。四方来客循着灯火，登阶问道。'],
 ['天下第一庄','九处俱成，千峰作屏。回望溪边，旧时那座酒楼仍在。']
]
export const phases=['待营造','立木架','主体成形','已落成']
export const couplets={
 library:'藏天下武学，传六侠薪火。',arena:'六剑出鞘，风起松间。',
 inn:'天下江湖千般远，醉仙楼中有故人。',treasury:'聚四方珍宝，济同门所需。',
 forge:'一炉星火，百炼成锋。',spy:'仰观星河，俯察江湖。',
 school:'六侠列传，落笔成春秋。',escort:'一诺千金，护送万里归途。',
 estate:'青山为证，六侠同归。'
}
export const units={silver:'两',wood:'根',stone:'块'}
export const num=x=>x.toLocaleString('zh-CN')
export const balance=(p,k)=>k==='silver'?p.silver:p.stock[k]
export function siteInfo(s,b){
 const g=s.guild?.[b.key]
 const total=g?.total??0
 return {total,by:g?.by??Array(6).fill(0),finished:g?.finished,remaining:b.cost-total,
  percent:100*total/b.cost,step:g?.finished?3:total*2>=b.cost?2:total>0?1:0}
}
export function quote(s,p,b,k,amount){
 if(!Object.hasOwn(supplies,k))return {valid:false,limit:0,value:0}
 const {total,remaining}=siteInfo(s,b),unit=supplies[k][1],owned=balance(p,k)
 const limit=Math.min(owned,Math.floor(remaining/unit))
 const valid=Number.isSafeInteger(amount)&&amount>0&&amount<=limit
 const value=valid?amount*unit:0
 return {owned,limit,valid,value,after:total+value,percent:100*(total+value)/b.cost}
}
export function record(s){
 const done=buildings.filter(b=>s.guild?.[b.key]?.finished).sort((a,b)=>s.guild[a.key].finished-s.guild[b.key].finished)
 const totals=Array(6).fill(0)
 for(const b of buildings)siteInfo(s,b).by.forEach((n,id)=>totals[id]+=n)
 return {done,totals,level:stage(s)}
}

export const thresholds=[0,1,3,6,9]
