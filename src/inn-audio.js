// Each impact combines a very short noise attack, a high ivory click and a hollow wood resonance.
let ctx
export function unlockAudio(){
 try{
  if(!window.AudioContext)return
  ctx??=new AudioContext()
  ctx.resume().catch(()=>{})
 }catch{}
}
export function sound(action){
 if(!ctx||ctx.state==='closed')return
 try{
  const tone=(t,hz,level,decay)=>{
   const oscillator=ctx.createOscillator(),gain=ctx.createGain()
   oscillator.frequency.setValueAtTime(hz,t)
   gain.gain.setValueAtTime(level,t)
   gain.gain.exponentialRampToValueAtTime(.0001,t+decay)
   oscillator.connect(gain);gain.connect(ctx.destination)
   oscillator.start(t);oscillator.stop(t+decay+.005)
  }
  const start=ctx.currentTime+.01
  if(action==='serve'){
   ;[0,.18,.38,.6].forEach((t,i)=>tone(start+t,i===3?1150:96,.055,i===3?.22:.085))
   tone(start+.62,1740,.022,.3);return
  }
  if(action==='pour'){
   for(let i=0;i<48;i++)tone(start+i*.019,420+i*6+Math.random()*260,.009+Math.random()*.008,.073)
   return
  }
  if(action==='chime'||action==='open'){
   const at=start+(action==='open'?.85:0)
   ;[523,784,1046].forEach((hz,i)=>tone(at+i*.085,hz,.045,.43))
   if(action==='chime')return
   tone(at-.04,94,.18,.15)
  }
  const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.024),ctx.sampleRate)
  const data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/(data.length*.13))
  const roll=action==='roll'
  const collisions=roll?[0,.026,.06,.106,.14,.22,.238,.28,.34,.374,.41,.51,.54,.58,.66,.71,.78]:[.23,.33,.43,.53,.63]
  collisions.forEach((delay,i)=>{
   const t=start+delay,vol=roll?.052+.042*Math.cos(i*1.8)**2:.06
   const noise=ctx.createBufferSource(),gain=ctx.createGain()
   noise.buffer=buffer;gain.gain.value=vol*1.5
   noise.connect(gain);gain.connect(ctx.destination);noise.start(t)
   tone(t,1480+Math.random()*1650,vol*.56,.037)
   tone(t,320+Math.random()*180,vol,.065)
  })
  if(roll)navigator.vibrate?.([20,60,18,160,24])
 }catch{/* Audio is optional. */}
}
