import micURL from './night-mic.js?url&no-inline'

const endpoint='wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token='
function pcm(data){
 const raw=atob(data),buffer=new ArrayBuffer(raw.length),bytes=new Uint8Array(buffer)
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 return new Int16Array(buffer)
}
function quietMusic(){
 const music=[...document.querySelectorAll('.global-music audio,.ql-music audio')].map(node=>[node,node.muted])
 for(const [node] of music)node.muted=true
 return ()=>{for(const [node,muted] of music)node.muted=muted}
}
export function call({grant,onPhase,onWords,onLevel,onEnd}){
 let stream,ctx,mic,source,socket,ready=false,closed=false,muted=false,skip=false
 let started=false,tries=0,resume='',retry,watchdog,deadline,playAt=0,token,model
 let phase='',turn=0,transcript=[],lastSound=0
 const playing=new Set()
 const restore=quietMusic()
 const state=next=>{if(phase!==next&&!closed){phase=next;onPhase(next)}}
 function cut(){
  for(const audio of playing){audio.onended=null;audio.stop()}
  playing.clear();playAt=0
 }
 function stop(error=''){
  if(closed)return
  closed=true;ready=false
  clearTimeout(watchdog);clearTimeout(retry);clearTimeout(deadline)
  socket?.close();cut()
  mic?.disconnect();source?.disconnect()
  if(mic)mic.port.onmessage=null
  stream?.getTracks().forEach(t=>t.stop())
  ctx?.close().catch(()=>{})
  window.removeEventListener('pagehide',leave)
  restore()
  onEnd(transcript.map(x=>x.by+'：'+x.text).join('\n').slice(-5000),error)
  transcript=[]
 }
 function leave(){stop()}
 function caption(by,text){
  if(!text)return
  const prior=transcript.at(-1)
  if(prior?.turn===turn&&prior.by===by)prior.text+=text
  else transcript.push({turn,by,text})
  transcript=transcript.slice(-80)
  onWords(transcript.slice(-6).map(x=>({...x})))
 }
 function play(part){
  if(skip||!part?.data||!part.mimeType?.startsWith('audio/pcm'))return
  const samples=pcm(part.data),hz=Number(part.mimeType.match(/rate=(\d+)/)?.[1])||24000
  if(!samples.length)return
  const buffer=ctx.createBuffer(1,samples.length,hz),channel=buffer.getChannelData(0)
  let power=0
  for(let j=0;j<channel.length;j++){channel[j]=samples[j]/32768;power+=channel[j]**2}
  const a=ctx.createBufferSource()
  a.buffer=buffer;a.connect(ctx.destination)
  playAt=Math.max(ctx.currentTime+.015,playAt)
  a.start(playAt);playAt+=buffer.duration
  playing.add(a)
  state('说话中');onLevel(Math.min(1,Math.sqrt(power/channel.length)*6))
  a.onended=()=>{playing.delete(a);if(!playing.size){state('倾听中');onLevel(0)}}
 }
 function send(packet){if(socket?.readyState===1)socket.send(JSON.stringify(packet))}
 function receive(m){
  if(m.error){stop('通话服务拒绝了请求，请检查模型与音色。');return}
  if(m.setupComplete){
   ready=true;started=true;state('倾听中');clearTimeout(watchdog)
  }
  const update=m.sessionResumptionUpdate
  if(update)resume=update.resumable?update.newHandle||resume:''
  if(m.goAway){socket.close();return}
  const c=m.serverContent
  if(!c)return
  if(c.interrupted){cut();turn++;skip=false;state('倾听中');onLevel(0)}
  if(c.inputTranscription?.text){caption('我',c.inputTranscription.text);if(!playing.size)state('倾听中')}
  if(!skip)caption('她',c.outputTranscription?.text)
  for(const p of c.modelTurn?.parts||[])play(p.inlineData)
  if(c.waitingForInput)state('倾听中')
  if(c.turnComplete){turn++;skip=false;if(!playing.size)state('倾听中')}
 }
 async function connect(){
  if(closed)return
  try{
   if(!resume){
    const ticket=await grant()
    if(closed)return
    token=ticket.token;model=ticket.model
    if(!token||!model)throw Error('通话凭证无效')
   }
   const ws=socket=new WebSocket(endpoint+encodeURIComponent(token))
   ws.binaryType='arraybuffer'
   watchdog=setTimeout(()=>{if(!ready&&ws===socket)ws.close()},12000)
   ws.onopen=()=>{
    if(closed||ws!==socket)return
    const setup={model,generationConfig:{responseModalities:['AUDIO']}}
    if(resume)setup.sessionResumption={handle:resume}
    send({setup})
   }
   ws.onmessage=e=>{
    if(ws!==socket||closed)return
    try{receive(JSON.parse(typeof e.data==='string'?e.data:new TextDecoder().decode(e.data)))}
    catch{stop('语音数据异常，通话已结束。')}
   }
   ws.onclose=e=>{
    if(closed||socket!==ws)return
    clearTimeout(watchdog);ready=false;cut()
    if(tries>=2||[1007,1008].includes(e.code))return stop('连接已断开，请检查网络、模型或音色后再拨。')
    if(!started||tries>0)resume=''
    state('重连中');retry=setTimeout(connect,1000*++tries)
   }
  }catch(e){stop(e.message||'通话连接失败')}
 }
 async function start(){
  try{
   state('接通中')
   if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.AudioWorkletNode)throw Error('请用支持麦克风的 HTTPS 浏览器或本机 localhost 打开。')
   ctx=new AudioContext()
   await ctx.resume()
   if(closed)return
   const capture=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}})
   if(closed){capture.getTracks().forEach(t=>t.stop());return}
   stream=capture
   stream.getAudioTracks()[0].onended=()=>stop('麦克风已断开')
   await ctx.audioWorklet.addModule(micURL)
   if(closed)return
   mic=new AudioWorkletNode(ctx,'qinhuai-mic')
   source=ctx.createMediaStreamSource(stream)
   source.connect(mic);mic.connect(ctx.destination)
   mic.port.onmessage=({data})=>{
    if(!ready||muted||closed||socket.bufferedAmount>65536)return
    const bytes=new Uint8Array(data.buffer)
    send({realtimeInput:{audio:{mimeType:'audio/pcm;rate=16000',data:btoa(String.fromCharCode(...bytes))}}})
    if(playing.size)return
    let energy=0
    for(const sample of data)energy+=sample*sample
    const rms=Math.sqrt(energy/data.length)/32768
    onLevel(Math.min(1,rms*10))
    if(rms>.03){lastSound=Date.now();state('倾听中')}
    else if(lastSound&&Date.now()-lastSound>1150){lastSound=0;state('思考中')}
   }
   deadline=setTimeout(()=>stop('本次十分钟夜谈已结束。'),600000)
   await connect()
  }catch(e){
   stop(e.name==='NotAllowedError'?'麦克风未获授权，请在浏览器设置中允许访问。':e.name==='NotFoundError'?'找不到麦克风。':e.message||'无法启用语音')
  }
 }
 window.addEventListener('pagehide',leave)
 start()
 return {stop,mute(value){
  muted=value
  stream?.getAudioTracks().forEach(t=>{t.enabled=!muted})
  if(value&&ready)send({realtimeInput:{audioStreamEnd:true}})
  if(value)onLevel(0)
 },interrupt(){
  if(playing.size){cut();skip=true;state('倾听中');onLevel(0)}
 }}
}
