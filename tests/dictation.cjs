const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')

function setup() {
  const data = new Map(), spoken = [], alerts = []
  const element = {
    classList: { add(){}, remove(){}, toggle(){} }, style: {},
    querySelector(){return element}, querySelectorAll(){return []},
    appendChild(){}, remove(){}
  }
  const ctx = {
    document: { body:element, readyState:'loading', addEventListener(){},
      getElementById:()=>element, createElement:()=>element, querySelectorAll:()=>[] },
    localStorage: {
      getItem:k=>data.get(k)??null,
      setItem(k,v){
        if (k.endsWith('_archive') && v.includes('large-image')) throw Error('quota')
        data.set(k,v)
      },
      removeItem:k=>data.delete(k)
    },
    confirm:()=>true, alert:t=>alerts.push(t),
    speechSynthesis:{cancel(){},speak:u=>spoken.push(u)},
    SpeechSynthesisUtterance:class {}, setTimeout(fn){ctx.timeout=fn}, clearTimeout(){},
    setInterval(){}, clearInterval(){}, CustomEvent:class {}, dispatchEvent(){}
  }
  ctx.window=ctx
  vm.createContext(ctx)
  for(const file of ['content/dictation-bank.js','js/dictation-monster-engine.js']){
    const code=fs.readFileSync(__dirname+'/../'+file,'utf8')
    vm.runInContext(code.replace(/\}\)\(\);\s*$/,file.startsWith('js/')?
      'window.api={state,finalizeGrading,openWantedBoard,speakText};})();':'})();'),ctx)
  }
  const {state,finalizeGrading}=ctx.api
  function submit(unit,ok=false,photoDataUrl='',isCleanup=false){
    state.session={unit,photoDataUrl,isCleanup,grades:Object.fromEntries(unit.items.map(q=>[q.id,ok]))}
    finalizeGrading()
  }
  return {ctx,submit,spoken,alerts,element,read:k=>JSON.parse(data.get('st_upgrade_v1_g5_'+k)),units:ctx.StarTrailDictationBank.units}
}

test('古诗默写指令不播报答案',()=>{
  for(const unit of Object.values(setup().units).flat())
    for(const q of unit.items.filter(q=>q.speak.includes('默写'))) assert.ok(!q.speak.includes(q.answer))
})
test('混合重练保留原科目和来源，答对两轮后清除对应错题',()=>{
  const {ctx,submit,read,units,element}=setup()
  units[5].forEach(u=>submit(u))
  ctx.api.openWantedBoard()
  element.onclick()
  const mixed=ctx.api.state.session.unit
  submit(mixed,false,'',true)
  const m=read('monsters')['g5e1-1']
  assert.equal(m.subject,'英语')
  assert.equal(m.unitTitle,units[5][1].title)
  assert.equal(m.hp,2)
  submit(mixed,true,'',true)
  assert.equal(read('monsters')[m.id].hp,1)
  submit(mixed,true,'',true)
  assert.ok(read('archive').every(r=>r.status==='cleared'))
})
test('照片过大时仅保存批改结果，错题只计一次',()=>{
  const {submit,units,read,alerts}=setup()
  submit(units[5][0],false,'large-image')
  assert.equal(alerts.length,0)
  assert.equal(read('monsters')['g5c1-1'].totalMisses,1)
  assert.equal(read('archive')[0].photo,'')
})
test('重播时旧回调不会提前恢复倒计时，丢失回调也能恢复',()=>{
  const {ctx,spoken}=setup()
  ctx.api.speakText('第一题')
  ctx.api.speakText('第二题')
  spoken[0].onend()
  assert.equal(ctx.api.state.isSpeaking,true)
  ctx.timeout()
  assert.equal(ctx.api.state.isSpeaking,false)
})
