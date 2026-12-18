import {chromium} from 'playwright'
export const localBrowser=()=>chromium.launch({args:[
 '--disable-background-networking','--disable-component-update','--disable-sync','--metrics-recording-only',
 '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'
]})
export async function restrictPage(p){
 await p.route('**/*',route=>{
  const url=new URL(route.request().url())
  if(['blob:','data:','file:'].includes(url.protocol)||url.protocol==='http:'&&['127.0.0.1','localhost'].includes(url.hostname))return route.continue()
  return route.abort()
 })
}
