import {emotions} from './voices.js'

// Server imports only. Never pass config, provider diagnostics or the permanent key to a client.
export function gemini(env,request=fetch){
 const key=env('GEMINI_API_KEY')
 if(!key)return null
 const textModel=env('GEMINI_TEXT_MODEL')||'gemini-3.5-flash-lite'
 const liveModel='models/'+(env('GEMINI_LIVE_MODEL')||'gemini-live-1')
 async function post(route,payload){
  try{
   const response=await request('https://generativelanguage.googleapis.com/v1beta/'+route,{
    method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key},
    body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)
   })
   if(response.status===429)throw Error('quota')
   if(response.ok)return await response.json()
  }catch(e){
   if(e?.message==='quota')throw Error('Gemini 暂无可用额度，请稍后重试')
  }
  throw Error('未能接通 Gemini，请检查服务端模型配置与网络')
 }
 const str={type:'STRING'}
 const properties={reply:str,echo:str,emotion:{...str,enum:emotions},fact:str,category:str,impression:str,memory:str,poem:str,
  intent:{...str,enum:['none','order','perform','concert','tour']},item:str}
 return {
  async generate(system,text){
   const body=await post('models/'+encodeURIComponent(textModel)+':generateContent',{
    systemInstruction:{parts:[{text:system}]},contents:[{role:'user',parts:[{text}]}],
    generationConfig:{maxOutputTokens:1600,responseMimeType:'application/json',responseSchema:{type:'OBJECT',properties}}
   })
   try{
    const value=JSON.parse(body.candidates[0].content.parts.filter(p=>!p.thought).map(p=>p.text).join(''))
    if(value&&typeof value==='object'&&!Array.isArray(value))return value
   }catch{}
   throw Error('回笺未写完整，请重试')
  },
  async grant(system,voiceName){
   const now=Date.now()
   const body=await post('auth_tokens',{
    uses:1,newSessionExpireTime:new Date(now+60000).toISOString(),expireTime:new Date(now+600000).toISOString(),
    bidiGenerateContentSetup:{
     model:liveModel,systemInstruction:{parts:[{text:system}]},
     generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName}}}},
     realtimeInputConfig:{activityHandling:'START_OF_ACTIVITY_INTERRUPTS',automaticActivityDetection:{
      disabled:false,endOfSpeechSensitivity:'END_SENSITIVITY_LOW',prefixPaddingMs:200,silenceDurationMs:1150}},
     inputAudioTranscription:{},outputAudioTranscription:{},sessionResumption:{}
    }
   })
   if(!body.name?.startsWith('auth_tokens/'))throw Error('未取得通话凭证')
   return {token:body.name,model:liveModel}
  }
 }
}
