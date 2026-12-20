export const rooms={
 exterior:['绮梦楼','十里红妆，一水灯火。','welcome','wharf'],
 wharf:['画舫渡口','橹声摇碎月影，临水的灯笼一盏盏亮起。','welcome','garden'],
 welcome:['迎宾前厅','秦妈妈笑着招手，“今儿六位姑娘都在。想听曲儿，还是先点一桌川菜？”','main-hall','stairs','garden'],
 'main-hall':['一楼大厅','六姝在席，点选一位相识。','performance-stage','stairs','garden'],
 garden:['后院花园','荷叶边的萤火追着倒影。有人在亭中试弦。','terrace','private-room','main-hall'],
 'performance-stage':['歌舞台','前一折刚散。台上还留着一缕海棠香。','backstage','music','main-hall'],
 backstage:['幕后妆台','屏后传来清脆的拍板声，舞姬正试新衣。','dressing','performance-stage'],
 stairs:['雕栏长阶','循着红绡往上，楼下的笑语低了下去。','second-floor','main-hall'],
 'second-floor':['二楼回廊','西首临江，东首是雅间。尽头那对朱门，须有花烛帖才开。','private-room','peony','entrance'],
 'private-room':['听雨雅间','帘外烟水无边，案上新茶尚温。','music','terrace','second-floor'],
 peony:['花魁雅间','牡丹屏上，藏着一只衔花的小雀。','dressing','second-floor','terrace'],
 music:['琴室','琴案朝北，窗外一丛竹。风一来，便有了和声。','private-room','performance-stage'],
 dressing:['梳妆阁','铜镜照着旧日戏单，胭脂匣旁压着一枚花笺。','backstage','peony'],
 terrace:['临江台','江风拂袖，画船上的灯正顺水而去。','garden','second-floor','entrance'],
 entrance:['花烛阁','一夜良辰。读完一位姑娘的三段往事，便可收到她的花烛帖。','second-floor','terrace']
}
export const details={
 overview:['锦帐','床前锦帐垂落，金线勾出的双喜纹在微光中明灭。'],
 'bed-detail':['鸳鸯被','红缎上，两只鸳鸯的尾羽用了整整七色丝线。'],
 candles:['龙凤花烛','灯芯爆开一粒小小的烛花。'],
 cups:['合卺盏','两只酒盏由一线相牵，轻轻碰在一起。'],
 screen:['沉香屏','一缕沉香，绕过屏上成双的鹤。'],
 'candlelight-night':['江上月','倚窗望去，远处那条船也熄了灯。']
}
export function art(key){
 const url='/assets/qilou/'+key
 return window.MM?.[url]||url
}
export const bg=key=>art((key==='entrance'?'ui/':'scenes/')+key+'.webp')
