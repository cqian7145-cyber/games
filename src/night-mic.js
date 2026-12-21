// One mono 40 ms packet at 16 kHz. Retain fractional phase across render quanta.
class QinhuaiMic extends AudioWorkletProcessor {
 constructor(){
  super()
  this.phase=0;this.sum=0;this.count=0;this.offset=0
  this.chunk=new Int16Array(640)
 }
 process(inputs){
  const samples=inputs[0]?.[0]
  if(!samples)return true
  for(const value of samples){
   this.sum+=value;this.count++
   this.phase+=16000
   if(this.phase<sampleRate)continue
   this.phase-=sampleRate
   this.chunk[this.offset++]=Math.round(Math.max(-1,Math.min(1,this.sum/this.count))*32767)
   this.sum=0;this.count=0
   if(this.offset===640){
    this.port.postMessage(this.chunk,[this.chunk.buffer])
    this.offset=0;this.chunk=new Int16Array(640)
   }
  }
  return true
 }
}
registerProcessor('qinhuai-mic',QinhuaiMic)
