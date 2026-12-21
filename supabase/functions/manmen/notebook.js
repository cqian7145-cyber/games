// Auth identity is supplied by the Edge function, never by the request body.
export function notebook(db,uid,hero){
 const table=()=>db.from('mm_npc_books')
 const own=query=>query.eq('uid',uid).eq('hero',hero)
 return {
  async read(){
   const {data,error}=await own(table().select('rev,body')).maybeSingle()
   if(error)throw Error('夜谈笺册未就绪，请检查数据库迁移')
   return data
  },
  async write(rev,body){
   const next={rev:rev+1,body}
   const query=rev?own(table().update(next)).eq('rev',rev):table().insert({uid,hero,...next})
   const {data,error}=await query.select('rev')
   if(error&&error.code!=='23505')throw Error('笺册保存失败，请稍后重试')
   return !!data?.length
  }
 }
}
