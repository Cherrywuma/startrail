'use strict'
// Exercise the same data (and the same load order) that index.html publishes.
const {test} = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
global.window = {addEventListener(){}}
global.document = {
  baseURI:'https://example.com/index.html',
  createElement:()=>({}),head:{append(){}},addEventListener(){}
}
const html = readFileSync(join(__dirname,'../index.html'),'utf8')
for (const [,file] of html.matchAll(/<script[^>]+src="(content\/[^"?]+\.js)(?:\?[^"]*)?"/g))
  require('../'+file)
require('../engine.js')
require('../assets/sound.js')
require('../assets/pictures.js')
require('../assets/arsenal.js')
const {COURSES, Game:G, Arsenal, Sound, ReaderData, RushLessons, RecallClues, RelayData}=window
const u=COURSES.find(x=>x.id==='yl-2026-5a-2')
const stages=u.stages,boss=stages.at(-1)
const vocab=u.vocab.map(([word])=>word)
const all=stages.flatMap(s=>s.questions.concat(s.variants||[]))
const state=(p,i)=>G.state(p,u,i)
const ids=qs=>qs.map(q=>q.id)
function fresh(){
  const p=G.player('旅人')
  G.calendar(p)
  return p
}
function response(q,ok=true){
  if(q.type==='echo')return ok?100:0
  if(q.fields)return q.fields.map(row=>ok?row[1]:'')
  return ok?q.answer:''
}
function turn(p,i,ok=true,unit=u){
  const q=G.current(G.state(p,unit,i),unit.stages[i])
  const result=G.answer(p,unit,i,response(q,ok))
  assert.equal(result.ok,ok,q.id)
  return G.advance(p,unit,i)
}
function play(p,i,miss=[],unit=u){
  assert.ok(G.begin(p,unit,i))
  for(let n=0;n<60;n++){
    const outcome=turn(p,i,!miss.includes(n),unit)
    if(outcome)return outcome
  }
  assert.fail('超出本次测试应有的回合数')
}


test('第二单元直接开放，旧单元入口与第七单元的前置条件不变',()=>{
  const p=fresh()
  assert.deepEqual([u.grade,u.subject,u.term,u.unit,u.title,u.requires],[5,'英语','上册',2,'I feel good',[]])
  const existing = Object.fromEntries(COURSES.map(unit=>[unit.unit,unit]))
  const access = n=>G.accessible(p,existing[n],COURSES)
  assert.ok(access(2)&&access(6)&&access(8))
  assert.equal(access(7),false)
  for(let i=0;i<5;i++)assert.ok(play(p,i).win)
  assert.equal(access(7),false)
  assert.equal(p.stars,5)
  const saved=JSON.parse(JSON.stringify(p))
  assert.ok(state(saved,4).clear)
  assert.equal(state(fresh(),4).clear,false)
})

test('88 道正式题、30 张讲解卡和 10 个情境口语目标，逐题校验正解与误答',()=>{
  assert.deepEqual(stages.map(s=>s.kind),['drake','mage','golem','griffin','boss'])
  assert.deepEqual(stages.map(s=>s.questions.length),[12,12,12,12,20])
  assert.deepEqual(boss.variants.map(q=>q.skill),boss.questions.map(q=>q.skill))
  assert.equal(all.length,88)
  assert.equal(new Set(ids(all)).size,all.length)
  assert.equal(all.filter(q=>q.recall).length,10)
  for(const [i,skill] of u.skills.entries()){
    assert.ok(stages[i].questions.every(q=>q.skill===skill))
    assert.equal(all.filter(q=>q.skill===skill).length,22)
    assert.equal(boss.questions.filter(q=>q.skill===skill).length,5)
  }
  for(const s of stages){
    assert.ok(s.lesson.goal)
    assert.equal(s.lesson.cards.length,6)
    assert.ok(s.lesson.cards.every(c=>c.title&&c.example&&c.tip))
  }
  for(const q of all){
    assert.ok(q.id&&q.prompt&&q.note&&q.answer&&q.page>=20&&q.page<=31,q.id)
    assert.ok(G.judge(q,response(q)),q.id)
    assert.equal(G.judge(q,response(q,false)),false,q.id)
    if(q.choices){
      assert.ok(q.choices.includes(q.answer))
      assert.equal(new Set(q.choices).size,q.choices.length)
      for(const c of q.choices)assert.equal(G.judge(q,c),c===q.answer)
    }
    if(q.parts){
      assert.equal(q.parts.join(' '),q.answer)
      assert.equal(G.judge(q,[...q.parts].reverse().join(' ')),false)
    }
    if(q.type==='input'){
      assert.ok(vocab.includes(q.answer),q.id)
      assert.equal(G.judge(q,q.answer.slice(1)),false)
      assert.equal(G.judge(q,q.answer.toUpperCase()),false)
    }
    if(q.fields)for(const [i,field] of q.fields.entries()){
      const incomplete=response(q)
      incomplete[i]=''
      assert.equal(G.judge(q,incomplete),false,q.id)
      for(const accepted of field.slice(1)){
        const alternative=response(q)
        alternative[i]=accepted
        assert.ok(G.judge(q,alternative),q.id)
      }
    }
    if(q.skill==='听'||q.skill==='说')assert.ok(q.audio,q.id)
    if(q.type==='echo')assert.equal(q.audio,q.answer)
    if(q.recall)assert.ok(q.type==='echo'&&!q.prompt.includes(q.answer))
  }
})


test('第二单元 25 个词条、12 页精读与四幕接力',()=>{
  assert.equal(new Set(vocab).size,25)
  assert.deepEqual(u.vocab.filter(row=>row[2]).map(row=>row[0]),['worried','the high jump','ouch','yeah','understand','other'])
  assert.deepEqual(Object.keys(RushLessons[u.id]),vocab)
  assert.deepEqual(Object.keys(RecallClues[u.id]),vocab)
  const reader=ReaderData[u.id]
  assert.deepEqual(reader.pages.map(r=>r.page),Array.from({length:12},(_,i)=>20+i))
  assert.ok(reader.pages.every(r=>r.task&&r.check&&r.tip&&r.guide&&r.lines.length))
  for(const [en,cn] of reader.pages.flatMap(r=>r.lines)){
    assert.ok(cn)
    assert.equal((en.match(/\[[^\]]+\]/g)||[]).length,1,en)
  }
  const legs=RelayData[u.id].stages
  assert.deepEqual(legs.map(l=>l.kind),['kick','hands','ink','radio'])
  assert.ok(legs[0].rounds.every(r=>r.options.includes(r.answer)&&r.audio===r.answer))
  assert.equal(legs[1].word,'water')
  assert.deepEqual(legs[2].rounds.map(r=>r.word),['tries','teaches','studies','study'])
  assert.ok(legs[3].rounds.every(r=>r.target&&r.options.includes(r.answer)))
  const ledger={words:{}}
  for(const [i,word] of vocab.slice(0,6).entries()){
    const record=ledger.words[word]={seen:true,spoken:true,written:false}
    const reward={0:'ray',2:'bow',5:'blade'}[i]
    const unlocked=()=>!!Arsenal.equipped(u,ledger,{equipped:reward})
    if(reward)assert.equal(unlocked(),false)
    record.written=true
    if(reward)assert.equal(unlocked(),true)
  }
})

test('口语接受常见同音转录，默写不接受，否定或关键内容不可替换',()=>{
  const cases=[
    ...vocab.map(target=>({target})),
    ...all.filter(q=>q.type==='echo').map(q=>({target:q.answer})),
    ...Object.values(RushLessons[u.id]).map(r=>({target:r.phrase,focus:r.focus})),
    ...RelayData[u.id].stages.at(-1).rounds
  ]
  for(const {target,focus} of cases){
    assert.equal(Sound.evaluate(target,target,focus).score,100,target)
    for(const silence of ['','um uh','hello'])assert.equal(Sound.evaluate(target,silence,focus).ok,false,target)
  }
  for(const w of vocab)for(const other of vocab)if(w!==other)
    assert.equal(Sound.evaluate(w,other).ok,false,w+' / '+other)
  for(const [word,heard] of [['know','no'],['hear','here'],['write','right']]){
    assert.ok(Sound.evaluate(word,heard).ok,heard)
    assert.equal(G.judge({type:'input',answer:word},heard),false)
  }
  for(const [target,wrong] of [
    ['Don’t give up!','give up'],
    ['Her teacher does not give up.','Her teacher gives up.'],
    ['I feel worried.','I feel excited.'],
    ['He can talk with his teacher.','He cannot talk with his teacher.']
  ])assert.equal(Sound.evaluate(target,wrong).ok,false,wrong)
})

test('小关错三题立即失败，复活连对中断重置，补完仍须重打',()=>{
  let p=fresh()
  assert.equal(play(p,0,[0,1,2]).failed,true)
  const first=ids(stages[0].questions.slice(0,3))
  assert.deepEqual(Object.keys(state(p,0).errors),first)
  assert.equal(G.begin(p,u,1),undefined)
  assert.ok(G.begin(p,u,0).revive)
  for(let i=0;i<3;i++)turn(p,0)
  assert.deepEqual(Object.values(state(p,0).errors),[1,1,1])
  turn(p,0,false)
  assert.equal(state(p,0).errors[first[0]],0)
  p=JSON.parse(JSON.stringify(p))
  assert.equal(G.begin(p,u,0).index,4)
  assert.ok(play(p,0).trained)
  assert.ok(Object.values(p.history).every(h=>h.fixed&&h.due))
  assert.equal(G.begin(p,u,1),undefined)
  assert.equal(p.stars,0)
  assert.ok(play(p,0).win)
  assert.ok(G.begin(p,u,1))
})

test('BOSS 总分 90% 但写作仅 3/5 被挡住，复活后换卷，逐项 4/5 还须逐题补练',()=>{
  const p=fresh()
  for(let i=0;i<4;i++)assert.ok(play(p,i).win)
  assert.deepEqual(G.begin(p,u,4).order,ids(boss.questions))
  const loss=play(p,4,[18,19])
  assert.deepEqual([loss.failed,loss.pct,loss.score['写'].right,p.stars],[true,90,3,3])
  assert.equal(state(p,4).clear,false)
  assert.equal(p.owned.violet,undefined)
  assert.deepEqual(G.begin(p,u,4).order,ids(boss.questions.slice(18)))
  assert.ok(play(p,4).trained)
  assert.equal(state(p,4).clear,false)
  assert.deepEqual(G.begin(p,u,4).order,ids(boss.variants))
  const indexes=[0,8,10,15]
  const pending=play(p,4,indexes)
  assert.equal(pending.pct,80)
  assert.equal(state(p,4).clear,false)
  assert.equal(p.stars,3)
  const copied=JSON.parse(JSON.stringify(p))
  assert.deepEqual(G.begin(copied,u,4).order,indexes.map(n=>boss.variants[n].id))
  assert.ok(play(copied,4).win)
  assert.equal(copied.stars,4)
  assert.equal(copied.owned.violet,0)
  assert.ok(state(copied,4).clear)
  assert.deepEqual(G.begin(copied,u,4).order,ids(boss.questions))
})


test('听图题的图形可区分，包含表情辨识和实物辨识',()=>{
  const qs=all.filter(q=>q.picture)
  assert.equal(qs.length,5)
  assert.ok(qs.some(q=>q.answer==='worried'))
  assert.ok(qs.some(q=>q.answer==='football'))
  for(const q of qs){
    const icons=q.choices.map(c=>window.picture(c).replace(/pic-\d+-/g,'pic-'))
    assert.ok(icons.every(svg=>svg.includes('<path')))
    assert.equal(new Set(icons).size,q.choices.length)
  }
})
