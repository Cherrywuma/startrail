const {test}=require('node:test'),assert=require('node:assert/strict')
global.addEventListener=()=>{}
const interval=global.setInterval
global.setInterval=()=>{}
const {say,hush,attachListening}=require('../world/listen.js')
global.setInterval=interval
global.SpeechSynthesisUtterance=class {constructor(text){this.text=text}}
let current
global.speechSynthesis={speak(u){current=u;u.onstart()},cancel(){}}
test('录音不可用时读出原题，中文诗句只读上句，英语朗读完成后才解锁',async()=>{
 const p=say({c:['missing'],spoken:'春眠不觉晓',t:'处处闻啼鸟',ttsLang:'zh-CN'})
 await new Promise(setImmediate)
 assert.equal(current.text,'春眠不觉晓');assert.equal(current.lang,'zh-CN')
 current.onend();assert.ok(await p)
 const n={isConnected:true},s={},states=[]
 attachListening({tts:'Good morning!'},n,s,v=>states.push(v))
 assert.deepEqual(states,[true]);assert.equal(current.lang,'en-US')
 current.onerror();await new Promise(setImmediate)
 assert.match(n.textContent,/重听/);assert.deepEqual(states,[true])
 const retry=s.onclick();assert.ok(current.rate<.8)
 current.onend();await retry;assert.equal(states.at(-1),false)
})
test('换题取消旧声音，不让过期回调中断新题',async()=>{
 const p=say({tts:'cat'}),old=current
 const q=say({tts:'dog'})
 old.onend();assert.equal(await p,false)
 assert.equal(current.text,'dog')
 hush();assert.equal(await q,false)
})
