import {emotions} from './voices.js'

// Server imports only. Never pass provider credentials or diagnostics to a client.
export function gemini(env,request=fetch){
 const key=env('GEMINI_API_KEY')
 const deepseekKey=env('DEEPSEEK_API_KEY')
 if(!key&&!deepseekKey)return null
 const textModel=env('GEMINI_TEXT_MODEL')||'gemini-3.5-flash-lite'
 const deepseekModel=env('DEEPSEEK_MODEL')||'deepseek-flash'
 const textProvider=(env('NPC_TEXT_PROVIDER')||'gemini').toLowerCase()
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
 async function deepseek(system,text){
  let response
  try{
   response=await request('https://api.deepseek.com/chat/completions',{
    method:'POST',
    headers:{'content-type':'application/json','authorization':'Bearer '+deepseekKey},
    body:JSON.stringify({
     model:deepseekModel,
     messages:[
      {role:'system',content:system+'\\n\\n请只输出一个合法 JSON 对象，不要使用 Markdown 代码块。JSON 必须包含 reply、echo、emotion、fact、category、impression、memory、poem、intent、item 这些字段；不适用的字符串字段填写空字符串，emotion 使用以下枚举之一：'+emotions.join('、')+'；intent 使用 none、order、perform、concert、tour 之一。示例：{"reply":"回复内容","echo":"","emotion":"轻声","fact":"","category":"","impression":"","memory":"","poem":"","intent":"none","item":""}。'}
      ,{role:'user',content:text}
     ],
     response_format:{type:'json_object'},
     max_tokens:4000,
     stream:false
    }),
    signal:AbortSignal.timeout(30000)
   })
  }catch{
   throw Error('DeepSeek 请求超时或网络异常，请稍后重试')
  }
  if(!response.ok){
   if(response.status===401||response.status===403)throw Error('DeepSeek API Key 无效或无权限，请检查 Supabase Secret')
   if(response.status===402)throw Error('DeepSeek 账户余额不足，请检查开放平台余额')
   if(response.status===429)throw Error('DeepSeek 请求频率或额度受限，请稍后重试')
   throw Error('DeepSeek 服务请求失败（HTTP '+response.status+'）')
  }
  const body=await response.json()
  const raw=body.choices?.[0]?.message?.content
  if(!raw?.trim()||body.choices?.[0]?.finish_reason==='length')throw Error('DeepSeek 返回内容为空或被截断，请重试')
  try{
   const value=JSON.parse(raw)
   if(value&&typeof value==='object'&&!Array.isArray(value))return value
  }catch{}
  throw Error('DeepSeek 未返回有效 JSON，请重试')
 }
 const str={type:'STRING'}
 const properties={reply:str,echo:str,emotion:{...str,enum:emotions},fact:str,category:str,impression:str,memory:str,poem:str,
  intent:{...str,enum:['none','order','perform','concert','tour']},item:str}
 return {
  async generate(system,text){
   // Gemini is the default NPC text provider. DeepSeek is an explicit option and a fallback.
   if(textProvider==='deepseek'){
    if(!deepseekKey)throw Error('已选择 DeepSeek，但未配置 DEEPSEEK_API_KEY')
    return await deepseek(system,text)
   }
   if(key){
    try{
     const body=await post('models/'+encodeURIComponent(textModel)+':generateContent',{
      systemInstruction:{parts:[{text:system}]},contents:[{role:'user',parts:[{text}]}],
      generationConfig:{maxOutputTokens:1600,responseMimeType:'application/json',responseSchema:{type:'OBJECT',properties}}
     })
     const value=JSON.parse(body.candidates[0].content.parts.filter(p=>!p.thought).map(p=>p.text).join(''))
     if(value&&typeof value==='object'&&!Array.isArray(value))return value
     throw Error('回笺未写完整，请重试')
    }catch(error){
     if(!deepseekKey)throw error
     return await deepseek(system,text)
    }
   }
   if(deepseekKey)return await deepseek(system,text)
   throw Error('未配置可用的文字模型 API Key')
  },
  async grant(system,voiceName){
   if(!key)throw Error('实时语音仍需配置 GEMINI_API_KEY')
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
