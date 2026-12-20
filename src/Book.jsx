import {Plate} from './Plate'
import React,{useState} from 'react'
import {heroes,day,volume,categories,chapter,gz} from './lore'
import {name,annual} from './game'
import {Face,Label,Body} from './ui'
import {download} from './data'
import {Feather,ThumbsUp,Bookmark,MessageCircle,ScrollText,Download,BookOpen,Search} from 'lucide-react'
const statuses={pending:'待审核',draft:'草稿',published:'已刊'}
function Issue({a}){return <small>{volume(+a.date.slice(0,4))} · {a.issue?'第'+chapter(a.issue)+'回':'自动编次'}　{a.category}</small>}
export function Reading({a}){
 return <><div className="between"><Issue a={a}/><em className="stamp">鳗门官报</em></div>
 {a.art!=null&&<Plate className="illustration" alt="" src={'/tale'+a.art+'.webp'}/>}
 <h2 className="story-title">{a.title||'无题'}</h2><small className="center">执笔　{a.system?'总舵':name(a.author)}　·　{a.date}</small>
 <Body html={a.html}/></>
}
export function Book(ctx){
 const {me,go,run,now,p,s,replace,panel:{kind,arg}}=ctx
 const [filter,setFilter]=useState('全部'),[query,search]=useState(''),[text,write]=useState(''),[quote,note]=useState(''),[to,choose]=useState((me+1)%6)
 const [year,setYear]=useState(+day(now).slice(0,4)),[who,focus]=useState(arg??-1)
 const all=s.articles,admin=me===0
 if(kind==='news'){
 const list=all.filter(a=>(filter==='稿箱'?a.status!=='published':a.status==='published'&&(filter==='全部'||filter===a.category||filter==='收藏'&&p.stars.includes(a.id)))&&(a.title+name(a.author)+a.date).includes(query.trim())).sort((a,b)=>b.date.localeCompare(a.date)||b.issue-a.issue)
 return <><div className="between"><h2>江湖公告</h2><button className="btn" onClick={()=>go('editor')}><Feather/>执笔修史</button></div>
 <div className="search"><Search/><input placeholder="查找标题、作者或年份" value={query} onChange={e=>search(e.target.value)}/></div>
 <div className="buttons">{['全部','稿箱','收藏',...categories].map(k=><button key={k} onClick={()=>setFilter(k)} className={'chip '+(k===filter?'selected':'')}>{k}{k==='稿箱'?' '+all.filter(a=>a.status!=='published').length:''}</button>)}</div>
 {list.map(a=><button key={a.id} className="row article" onClick={()=>go('read',a.id)}>
 {a.art!=null?<Plate sizes="135px" src={'/tale'+a.art+'.webp'}/>:<ScrollText/>}<span><Issue a={a}/><b>{a.title}</b><small>{a.date}　{name(a.author)} · {a.status!=='published'?statuses[a.status]:p.reads[a.id]===a.rev?'已阅':'未读'}</small></span></button>)}
 {!list.length&&<p>此处尚无文稿。</p>}</>
 }
 if(kind==='read'){
 const a=all.find(a=>a.id===arg)
 if(!a)return <p>这篇文章已撤回。</p>
 const votes=Object.values(a.votes),v=a.votes[me],sent=s.requests.some(r=>r.from===me&&r.article===a.id&&r.rev===a.rev&&!r.done)
 const edit=!a.system&&(admin||a.author===me)
 return <><Reading a={a}/>
 {a.status==='published'&&<>
 <div className="buttons engagement">
 <button className={a.cheers.includes(me)?'liked':''} onClick={()=>run({type:'cheer',id:arg})}><ThumbsUp/>喝彩 {a.cheers.length}</button>
 <button onClick={()=>{note(window.getSelection()?.toString().slice(0,120)||'');document.getElementById('comment')?.focus()}}><MessageCircle/>批注 {a.comments.length}</button>
 <button className={p.stars.includes(arg)?'liked':''} onClick={()=>run({type:'star',id:arg})}><Bookmark/>{p.stars.includes(arg)?'已收藏':'收藏'}</button>
 </div>
 {a.task&&<section className="task"><Label>剧情决策 · {a.award}</Label><p>{a.npc||'驿使'}问道，{a.task}</p>
 {a.choices.map((c,i)=><button className={'row '+(i===v?'liked':'')} key={i} disabled={v!=null} onClick={()=>run({type:'vote',id:arg,choice:i})}>{i===v?'你的决断 · ':''}{c}<small>{votes.filter(x=>x===i).length} 票</small></button>)}
 {v!=null&&<p>{v?'你留下锦囊，让驿使趁夜带回。谋略精进。':'你与来使击掌为约，同行一程。兄弟义气精进。'}获得「{a.item||'鳗门信物'}」。</p>}
 {votes.length===6&&<p>门派决议　{votes.reduce((n,x)=>n+x,0)===3?'双方各执一词，留待再议':a.choices[votes.reduce((n,x)=>n+x,0)>3?1:0]}</p>}
 {s.requests.filter(r=>r.to===me&&r.article===arg&&!r.done&&r.rev===a.rev).map(r=><button className="btn" key={r.id} onClick={()=>run({type:'accept',id:arg,request:r.id})}>为{name(r.from)}助阵</button>)}
 {a.assist[me]!=null?<p>{name(a.assist[me])} 已为你助阵。</p>:sent?<p>助阵邀请已发出。</p>:<div className="buttons"><select value={to} onChange={e=>choose(+e.target.value)}>{heroes.filter(h=>h.id!==me).map(h=><option key={h.id} value={h.id}>{h.name}</option>)}</select><button className="btn line" onClick={()=>run({type:'invite',id:arg,to})}>邀请助阵</button></div>}
 </section>}
 <Label>兄弟批注</Label>
 {a.comments.map(c=><div className="comment" key={c.id}><small>{name(c.author)} · {c.date}</small>{c.quote&&<blockquote>{c.quote}</blockquote>}<span>{c.body}</span></div>)}
 {quote&&<button onClick={()=>note('')}>引文　{quote} ×</button>}
 <textarea id="comment" value={text} maxLength={500} onChange={e=>write(e.target.value)} placeholder="写下评论，或选中原文后点批注…"/>
 <button className="btn" disabled={!text.trim()} onClick={async()=>{if(await run({type:'comment',id:arg,body:text,quote})){write('');note('')}}}>落笔</button></>}
 {edit&&<div className="buttons editorial">
 {a.status!=='published'&&<button className="btn line" onClick={()=>go('editor',arg)}>修改稿件</button>}
 {a.status==='draft'&&!admin&&<button className="btn" onClick={()=>run({type:'submit',id:arg})}>提交审核</button>}
 {a.status!=='published'&&admin&&<button className="btn" onClick={()=>run({type:'publish',id:arg,rev:a.rev})}>审核发布</button>}
 {(a.status==='pending'||admin&&a.status==='published')&&<button className="btn line" onClick={()=>{if(confirm('撤回后仅史官和作者可见，继续吗？'))run({type:'withdraw',id:arg})}}>撤回稿件</button>}</div>}
 </>
 }
 const book=annual(s,year),years=[...new Set([2026,2027,+day(now).slice(0,4),...[...s.events,...all].map(a=>+a.date.slice(0,4))])].sort((a,b)=>b-a)
 const timeline=who===-1?book.timeline:book.people[who].events
 function exportYear(){
 const lines=['# '+year+' · '+book.title,'## 六侠列传',...book.people.flatMap(h=>['### '+h.name+' · '+h.title,h.summary,'成就　'+(h.awards.join('、')||'暂无'),...h.events.map(e=>'- '+e.date+' '+e.text)]),'## 名场面',...book.moments.map(x=>x.text),'## 门派大事记',...book.timeline.map(e=>'- '+e.date+' '+e.text),'## 本年正文']
 for(const a of all.filter(x=>x.status==='published'&&x.date.startsWith(String(year)))){const doc=new DOMParser().parseFromString(a.html,'text/html');lines.push('### '+a.title,a.date+' · '+name(a.author),...Array.from(doc.body.children,n=>n.textContent))}
 download(book.title+'.md',lines.join('\n\n'),'text/markdown;charset=utf-8')
 }
 return <><div className="between"><h2>江湖编年史</h2><select aria-label="年份" value={year} onChange={e=>setYear(+e.target.value)}>{years.map(y=><option key={y}>{y}</option>)}</select></div>
 <div className="banner"><small>虚假的鳗 · 年度列传</small><h2>{book.title}</h2>{book.timeline.length} 则记事　{book.timeline.filter(e=>e.article).length} 篇官报</div>
 <div className="between"><Label>六侠列传</Label><button className="chip" onClick={exportYear}><Download/>导出年卷</button></div>
 <div className="grid">{book.people.map((h,i)=><button className={'choice '+(who===i?'selected':'')} key={h.name} onClick={()=>focus(who===i?-1:i)}><Face id={i}/><span>{h.name}<small>{h.title}</small></span></button>)}</div>
 {who!==-1&&<p>{book.people[who].summary}<br/>{name(who)} · 年度成就　{book.people[who].awards.join('、')||'暂无'}　<button className="liked" onClick={()=>focus(-1)}>查看全门</button></p>}
 {!!book.moments.length&&<><Label>名场面</Label>{book.moments.map(x=><button className="row" key={x.article} onClick={()=>go('read',x.article)}><BookOpen/>{x.text}</button>)}</>}
 <Label>{who===-1?'门派':name(who)}大事记</Label>
 {timeline.map((e,i)=><div className="time" key={i}><small>{e.date}　{e.type}</small>{e.article?<button className="liked" onClick={()=>go('read',e.article)}>{e.text}</button>:e.text}</div>)}
 {!timeline.length&&<p>此卷待书，静候故人落笔。</p>}</>
}

