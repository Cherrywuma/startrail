const test=require('node:test')
const assert=require('node:assert/strict')
const interval=global.setInterval
global.setInterval=global.addEventListener=()=>{}
const {S}=require('../world/snd.js')
const {say,hush}=require('../world/listen.js')
global.setInterval=interval
const gains=[],events=[]
const param=()=>({value:0,cancelScheduledValues(){},setTargetAtTime(v){this.value=v},
  setValueAtTime(v){this.value=v},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}})
const node=()=>({connect(x){return x}})
let context
global.window={AudioContext:class{
 constructor(){this.state='running';this.sampleRate=8000;this.currentTime=1;context=this}
 createGain(){const g={...node(),gain:param()};gains.push(g);return g}
 createDynamicsCompressor(){return {...node(),threshold:param(),ratio:param()}}
 createBuffer(){return {getChannelData:()=>new Float32Array(100)}}
 createOscillator(){return {...node(),frequency:param(),start(t){events.push(t)},stop(){}}}
}}
test('长城配乐随接敌加速，暂停、静音和退出停止调度',()=>{
 S.unlock()
 const run=mode=>{
   const start=events.length
   for(let i=0;i<60;i++){S.score(mode);context.currentTime+=.1}
   return events.length-start
 }
 const calm=run('explore')
 assert.ok(calm>10)
 assert.equal(run('pause'),0)
 assert.equal(gains[1].gain.value,0)
 const duel=run('duel')
 assert.ok(duel>calm)
 const boss=run('boss')
 assert.ok(boss>=duel)
 S.score('duel',0)
 assert.equal(gains[1].gain.value,0)
 assert.equal(run(null),0)
 for(const fn of['sword','slam','jump','doubleJump','slide','chargeWave','perfectDodge','land','crouch','roll','crate','combo','warn','dodgeOk']){
   assert.equal(typeof S[fn],'function',fn)
 }
})
test('中英文朗读、换题、失败与取消时，配乐和音效音量正确恢复',async()=>{
 let current
 global.SpeechSynthesisUtterance=class{}
 global.speechSynthesis={speak(u){current=u},cancel(){}}
 S.score('explore',.35)
 const [fx,bgm]=gains,level=bgm.gain.value
 assert.ok(level>0)
 const first=say({tts:'树',ttsLang:'zh-CN'})
 assert.equal(bgm.gain.value,0)
 const second=say({tts:'tree'})
 assert.equal(await first,false)
 assert.equal(bgm.gain.value,0)
 assert.ok(fx.gain.value<.05)
 current.onend()
 assert.equal(await second,true)
 assert.equal(bgm.gain.value,level)
 const failed=say({tts:'tree'})
 current.onerror()
 assert.equal(await failed,false)
 assert.equal(bgm.gain.value,level)
 const pending=say({tts:'tree'})
 S.score(null);hush()
 assert.equal(await pending,false)
 assert.equal(bgm.gain.value,0)
 assert.equal(fx.gain.value,.8)
})
