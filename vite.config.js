import {defineConfig,loadEnv} from 'vite'
import {resolve} from 'node:path'
export default defineConfig(({mode})=>{
 const local=mode==='playable'
 const cloud=!local&&loadEnv(mode,process.cwd()).VITE_SUPABASE_URL
 return {envDir:local?false:undefined,define:local?{'import.meta.env.VITE_SUPABASE_URL':'undefined','import.meta.env.VITE_SUPABASE_ANON_KEY':'undefined'}:{},resolve:{alias:{'markdown-it':resolve('node_modules/markdown-it/dist/markdown-it.min.js')}},plugins:cloud?[{
  name:'protect-story',
  transform(source,id){
   if(id.replaceAll('\\','/').endsWith('/src/lore.js'))return source.replace(/export const tales=\[[\s\S]*?export const quests=/,'export const tales=[];export const quests=')
  }
 }]:[]}
})

