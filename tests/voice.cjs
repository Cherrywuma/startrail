'use strict'
// Browser ASR returns text. These tests cover transcript matching, not an
// estimate of a real recognizer's accuracy for any child or device.
const {test} = require('node:test')
const assert = require('node:assert/strict')
let hypotheses
global.window = {
  addEventListener(){}, isSecureContext:true,
  SpeechRecognition:class {
    start(){
      assert.equal(this.maxAlternatives,3)
      this.onresult({results:[hypotheses]})
    }
    abort(){}
  }
}
global.document = {
  baseURI:'https://example.com/assets/sound.js',
  createElement:()=>({}),head:{append(){}},addEventListener(){}
}
require('../content/catalog.js')
require('../content/rush-lessons.js')
require('../assets/sound.js')
const {Sound,COURSES,RushLessons}=window
const unit=COURSES.find(u=>u.id==='yl-2026-5a-8')
const terms=unit.vocab.map(([word])=>word)
const lessons=Object.values(RushLessons[unit.id]).filter(n=>n.phrase)
const voices=unit.stages.flatMap(s=>[...s.questions,...(s.variants||[])])
  .filter(q=>q.type==='echo').map(q=>q.answer)

test('All spoken prompts pass unchanged and reject silence, hesitation alone and unrelated speech',()=>{
  for(const target of [...terms,...voices,...lessons.map(l=>l.phrase)]){
    const exact=Sound.evaluate(target,target)
    assert.equal(exact.ok,true,target)
    assert.equal(exact.score,100,target)
    for(const noise of ['',null,'um uh','没有声音','?','incorrect','hello','not '+target]){
      assert.equal(Sound.evaluate(target,noise).ok,false,target+' / '+noise)
    }
  }
})
test('Removing an article, omitting a pronoun or using a near match still demonstrates oral recall',()=>{
  for(const [expected,said] of [
    ['watch a lion dance','watch lion dance'],
    ['the Dragon Boat Festival','dragon boat festivals'],
    ['red packet','uh red packets'],
    ['spending','spendin'],
    ['open our gifts','open gift'],
    ['June','Joon'],
    ['February','Febuary'],
    ['sky','Skye'],
    ['or','ore'],
    ['activity','activities'],
    ['Which festival is it?','Which festival'],
    ['Let’s stop for a rest!','stop for rest'],
    ['How do you celebrate festivals?','How you celebrate festival'],
    ['mooncake','moon cakes'],
    ['moon','um moon moon'],
    ['It’s in May or June.','May June'],
    ['it is the Spring Festival','spring festival'],
    ['eat mooncakes','eat moon cake'],
    ['on Christmas Eve','Christmas Eve']
  ]) {
    const result=Sound.evaluate(expected,said)
    assert.ok(result.ok,expected+' / '+said)
    assert.ok(result.score>0&&result.score<100)
  }
})
test('A different target, important omission or opposite meaning cannot qualify',()=>{
  for(const expected of terms){
    for(const heard of terms) {
      if(expected!==heard)assert.equal(Sound.evaluate(expected,heard).ok,false,expected+' / '+heard)
    }
  }
  for(const [expected,heard] of [
    ['moon','moon cakes'],
    ['look at the moon','look at the moon cake'],
    ['spending','standing'],
    ['before Christmas','after Christmas'],
    ['on Christmas Eve','on Christmas Day'],
    ['How do you celebrate festivals?','How do you celebrate?'],
    ['watch a lion dance','watch a lion'],
    ['It’s in May or June.','It’s in May or January.'],
    ['look at the moon','moon look'],
    ['dragon boat race','boat dragon race'],
    ['eat mooncakes','never eat mooncakes'],
    ['Christmas is fun','Christmas is not fun'],
    ['Which festival is it?','How festival is it?'],
    ['at this festival','festival']
  ])assert.equal(Sound.evaluate(expected,heard).ok,false,expected+' / '+heard)
})
test('Focus words still distinguish meanings, but articles in focus lists may be dropped',()=>{
  for(const {phrase,focus} of lessons) {
    const shorter=phrase.replace(/\b(a|our|the)\b/gi,'')
    assert.equal(Sound.evaluate(phrase,shorter,focus).ok,true,phrase)
    const missing=phrase.toLowerCase().replace(focus.at(-1),'other')
    assert.equal(Sound.evaluate(phrase,missing,focus).ok,false,phrase+' / '+missing)
  }
})
test('ASR may recover a close alternative without overriding another course word',async()=>{
  hypotheses=[{transcript:'noise',confidence:.6},{transcript:'mooncake',confidence:.52}]
  const recovered=await Sound.recognize('mooncake')
  assert.equal(recovered.text,'mooncake')
  assert.equal(recovered.ok,true)
  hypotheses[0].confidence=.95
  assert.equal((await Sound.recognize('mooncake')).ok,false)
  hypotheses=[{transcript:'moon'},{transcript:'mooncake'}]
  assert.equal((await Sound.recognize('mooncake')).ok,false)
  hypotheses=[{transcript:'moon cake'},{transcript:'moon'}]
  assert.equal((await Sound.recognize('moon')).ok,false)
  hypotheses=[{transcript:'in September'},{transcript:'in December'}]
  assert.equal((await Sound.recognize('in December')).ok,false)
  hypotheses=[{transcript:''}]
  await assert.rejects(Sound.recognize('June'),/没有听清/)
  assert.equal(Sound.canRecognize(),true)
})
test('Local self-review refuses empty or decodable silent recordings',async()=>{
  assert.equal(await Sound.silent(new Blob()),true)
  const samples=new Float32Array(16000)
  global.OfflineAudioContext=class {
    decodeAudioData(){return {getChannelData:()=>samples}}
  }
  const blob=new Blob(['mock'])
  assert.equal(await Sound.silent(blob),true)
  samples.fill(.05,1600,7800)
  assert.equal(await Sound.silent(blob),false)
})
test('Leaving a prompt removes late ASR callbacks, but a later prompt can still work',async()=>{
  const {prototype}=window.SpeechRecognition, original=prototype.start
  let active
  prototype.start=function(){active=this}
  try{
    const pending=Sound.recognize('October')
    Sound.stopVoice()
    await assert.rejects(pending,{name:'AbortError'})
    assert.equal(active.onresult,null)
    assert.equal(active.onerror,null)
    assert.equal(Sound.canRecognize(),true)
  }finally{prototype.start=original}
})
test('Network failure disables ASR and offers recording-based self-review',async()=>{
  const {prototype}=window.SpeechRecognition
  prototype.start=function(){this.onerror({error:'network'})}
  await assert.rejects(Sound.recognize('June'),/录音自评/)
  assert.equal(Sound.canRecognize(),false)
})
