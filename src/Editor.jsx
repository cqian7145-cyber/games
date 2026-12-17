import React,{useState,useEffect} from 'react'
import {useEditor,EditorContent} from '@tiptap/react'
import {Node} from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import {Bold,Italic,Heading2,Quote,ImagePlus,FileUp,Undo,Redo,Feather} from 'lucide-react'
import {heroes,day,categories} from './lore'
import {clean,Label} from './ui'
import {isLocal,askScribe} from './data'
import {Reading} from './Book'
const picture=Node.create({name:'picture',group:'block',atom:true,draggable:true,addAttributes:()=>({src:{default:null},alt:{default:''}}),parseHTML:()=>[{tag:'img[src]'}],renderHTML:({HTMLAttributes})=>['img',HTMLAttributes]})
function editImage(file){
 return new Promise((resolve,reject)=>{
 const img=new Image(),url=URL.createObjectURL(file)
 img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('图片格式无法识别'))}
 img.onload=()=>{URL.revokeObjectURL(url);const ratio=Math.min(1,1440/Math.max(img.width,img.height)),el=document.createElement('canvas')
 el.width=img.width*ratio;el.height=img.height*ratio
 el.getContext('2d').drawImage(img,0,0,el.width,el.height);resolve(el.toDataURL('image/webp',.82))}
 img.src=url
 })
}
export default function Editor({p,me,now,run,replace,notify,s,panel:{arg}}){
 const [draft]=useState(()=>s.articles.find(a=>a.id===arg)),[form,set]=useState(draft||{author:me,title:'',issue:'',category:categories[0],date:day(now),cast:[me],html:'',task:'',choices:['欣然赴约','留书再议'],award:'青史留名',npc:'驿使',item:'鳗门信物'})
 const [preview,show]=useState(false),[busy,wait]=useState(false)
 const update=v=>set(x=>({...x,...v}))
 const editor=useEditor({extensions:[StarterKit.configure({link:false}),picture],content:clean(form.html),editorProps:{attributes:{'aria-label':'文章正文'},transformPastedHTML:clean}})
 const data=()=>({...form,html:clean(editor.getHTML())})
 async function load(e,img=false){
  const file=e.target.files?.[0];e.target.value='';if(!file)return
  wait(true)
  try{
   if(file.size>12*1024*1024)throw Error('文件请控制在 12 MB 以内')
   if(img){
    const src=await editImage(file)
    editor.chain().focus().insertContent({type:'picture',attrs:{src}}).run();return
   }
   if(!editor.isEmpty&&!confirm('导入会替换当前正文，继续吗？'))return
   const ext=file.name.split('.').pop().toLowerCase()
   let html
   if(ext==='docx'){
    const mammoth=(await import('mammoth/mammoth.browser.js')).default
    html=(await mammoth.convertToHtml({arrayBuffer:await file.arrayBuffer()})).value
   }else if(['md','markdown'].includes(ext)){
    const MD=(await import('markdown-it')).default
    html=new MD({breaks:true,html:false}).render(await file.text())
   }else if(ext==='txt'){
    html=(await file.text()).split(/\r?\n/).map(x=>'<p>'+x.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</p>').join('')
   }else throw Error('请选择 Markdown、TXT 或 DOCX 文档')
   html=clean(html)
   const doc=new DOMParser().parseFromString(html,'text/html')
   const heading=doc.body.querySelector('h1:first-child')
   update({title:form.title||heading?.textContent||file.name.replace(/\.[^.]+$/,'')})
   if(!form.title)heading?.remove()
   editor.commands.setContent(doc.body.innerHTML)
   notify('已导入，请核对排版与插图')
  }catch(err){notify(err.message)}finally{wait(false)}
 }
 async function ai(){
   const notes=editor.getText().trim()
   if(!notes)return notify('请先写入素材')
   if(!confirm('将正文文字发送给服主配置的模型服务生成草稿，可能消耗其 API 额度。请确认内容可以分享。'))return
   wait(true)
   try{
    const {story,...draft}=await askScribe(notes)
    if(!confirm('采用《'+draft.title+'》并替换正文和委托？原文可在工具栏撤销。'))return
    const cast=heroes.filter(h=>(story+notes).includes(h.name)||(story+notes).includes(h.alias)).map(h=>h.id)
    editor.commands.setContent(story.split(/\n+/).map(x=>'<p>'+x.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</p>').join(''))
    update({...draft,cast:cast.length?cast:form.cast});notify('已生成待校订的章回草稿')
   }catch(e){notify(e.message)}finally{wait(false)}
 }
 async function task(){
   const plain=editor.getText().trim();if(!plain){notify('请先写入正文');return}
   const cast=heroes.filter(h=>plain.includes(h.name)||plain.includes(h.alias)).map(h=>h.id)
   const k=/聚|赴|见面|约/.test(plain)?['共赴此约','备酒相迎','飞鸽回信','千里赴约','同心结']:/酒|醉/.test(plain)?['重访酒楼','寻掌柜问话','查看账簿','酒楼探案人','陈年酒盏']:['追访此事','亲自查探','传书求证','行走江湖','侠客令']
   update({cast:cast.length?cast:form.cast,title:form.title||plain.split(/。|\n/)[0].slice(0,18)+'　六侠闻讯再聚首',task:'听闻「'+(form.title||plain).slice(0,22)+'」，你打算如何'+k[0]+'？',choices:k.slice(1,3),award:k[3],item:k[4],npc:'传信人'})
   notify('已按正文关键词拟好委托，请校订')
 }
 if(!editor)return null
 const input=(key,placeholder,type='text')=><input placeholder={placeholder} aria-label={placeholder} type={type} maxLength={key==='title'?100:180} value={form[key]??''} onChange={e=>update({[key]:e.target.value})}/>
 async function save(){
  if(!form.title.trim()||editor.isEmpty){notify('标题和正文都要填写');return}
  wait(true)
  const res=await run({type:'save',id:arg,rev:draft?.rev,data:data()})
  wait(false);if(res)replace('read',res.article)
 }
 return <>{preview?<Reading a={data()}/>:<>
 <div className="between"><select value={form.category} onChange={e=>update({category:e.target.value})}>{categories.map(k=><option key={k}>{k}</option>)}</select><label className="btn line"><FileUp/>导入文稿<input hidden type="file" accept=".md,.markdown,.txt,.docx" onChange={e=>load(e)}/></label></div>
 <small>支持 Markdown、TXT、Word 文档（.docx）</small>
 <div className="fields">{input('date','故事日期','date')}{input('issue','期号 · 留空自动编次','number')}</div>
 {input('title','文章标题')}
 <div className="toolbar">{[[Heading2,'小标题','toggleHeading',{level:2}],[Bold,'加粗','toggleBold'],[Italic,'斜体','toggleItalic'],[Quote,'诗词','toggleBlockquote'],[Undo,'撤销','undo'],[Redo,'重做','redo']].map(([Icon,label,action,opt])=><button title={label} aria-label={label} key={action} onClick={()=>editor.chain().focus()[action](opt).run()}><Icon/></button>)}<label title="插入图片"><ImagePlus/><input type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={e=>load(e,true)}/></label></div>
 <EditorContent editor={editor} className="prose editor"/>
 <Label>记入谁的列传</Label><div className="buttons">{heroes.map(h=><button key={h.id} className={'chip '+(form.cast.includes(h.id)?'selected':'')} onClick={()=>update({cast:form.cast.includes(h.id)?form.cast.filter(i=>i!==h.id):[...form.cast,h.id]})}>{h.name}</button>)}</div>
 <Label>附加剧情 · 可选</Label>
 {!isLocal()&&<button className="btn" disabled={busy} onClick={ai}>天机史官改写</button>} <button className="btn line" onClick={task}><Feather/>依文拟写委托</button>
 {input('task','委托目标或剧情提问')}
 {form.task&&<><div className="fields">{form.choices.map((x,i)=><input aria-label={'选项'+i} key={i} value={x} onChange={e=>update({choices:form.choices.map((v,j)=>i===j?e.target.value:v)})}/>)}</div>
 <div className="fields">{input('npc','委托人')}{input('award','成就称号')}{input('item','信物')}</div><small>从左至右为委托人、称号和信物。移除提问即可取消剧情。</small></>}</>}
 <div className="buttons editorial"><button className="btn line" onClick={()=>show(!preview)}>{preview?'继续编辑':'预览官报'}</button><button className="btn" disabled={busy} onClick={save}>{busy?'处理中':'保存草稿'}</button></div>
 <small>保存后可在稿箱内提交审核，由史官刊行。</small></>
}

