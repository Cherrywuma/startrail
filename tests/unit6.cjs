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
require('../assets/arsenal.js')
const {COURSES, Game:G, Arsenal, Sound, ReaderData, RushLessons, RecallClues, LaneData, FestivalData}=window
const u=COURSES.find(x=>x.id==='yl-2026-5a-6')
const old=COURSES.find(x=>x.id==='yl-2026-5a-8')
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
function turn(p,i,ok=true){
  const q=G.current(state(p,i),stages[i])
  const result=G.answer(p,u,i,response(q,ok))
  assert.equal(result.ok,ok,q.id)
  return G.advance(p,u,i)
}
function play(p,i,miss=[]){
  assert.ok(G.begin(p,u,i))
  for(let n=0;n<60;n++){
    const outcome=turn(p,i,!miss.includes(n))
    if(outcome)return outcome
  }
  assert.fail('超出本次测试应有的回合数')
}

test('五上第六单元可独立进入，不会锁住旧的第八单元或改变旧档',()=>{
  const p=fresh()
  assert.deepEqual([u.grade,u.subject,u.term,u.unit,u.title],[5,'英语','上册',6,'Getting along with others'])
  assert.equal(COURSES.filter(c=>c.id===u.id).length,1)
  assert.equal(G.accessible(p,u,COURSES),true)
  assert.equal(G.accessible(p,old,COURSES),true)
  const oldRun=G.begin(p,old,0)
  G.answer(p,old,0,old.stages[0].questions[0].answer)
  G.advance(p,old,0)
  const snapshot=JSON.stringify(oldRun)
  assert.ok(play(p,0).win)
  assert.equal(JSON.stringify(G.begin(p,old,0)),snapshot)
  assert.equal(state(fresh(),0).clear,false)
  assert.ok(FestivalData[old.id] && ReaderData[old.id] && RushLessons[old.id])
  assert.equal(FestivalData[u.id],undefined)
  assert.equal(LaneData[old.id],undefined)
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
    assert.ok(q.id&&q.prompt&&q.note&&q.answer&&q.page>=70&&q.page<=81,q.id)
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

test('精读、词汇、线索、试炼、武器、六尺巷均与本单元关联',()=>{
  const reader=ReaderData[u.id],clues=RecallClues[u.id],rush=RushLessons[u.id]
  assert.deepEqual(reader.pages.map(r=>r.page),Array.from({length:12},(_,i)=>70+i))
  for(const r of reader.pages){
    assert.ok(r.title&&r.guide&&r.task&&r.check&&r.lines.length)
    for(const [en,cn] of r.lines){
      assert.ok(cn&&/\[[^\]]+\]/.test(en))
      assert.equal(en.split('[').length,2)
      assert.equal(en.split(']').length,2)
    }
  }
  assert.equal(new Set(vocab).size,24)
  assert.equal(u.vocab.filter(([, ,extra])=>extra).length,5)
  assert.deepEqual(Object.keys(rush).sort(),[...vocab].sort())
  assert.deepEqual(Object.keys(clues).sort(),[...vocab].sort())
  for(const word of vocab){
    const item=rush[word]
    assert.ok(item.group&&item.tip&&item.cue&&item.phrase&&item.focus.length&&clues[word])
    assert.ok(reader.pages.some(p=>p.page===item.page))
  }
  const lane=LaneData[u.id]
  assert.equal(lane.ruler*2,6)
  assert.equal(lane.rounds.length,4)
  for(const r of lane.rounds){
    assert.equal(r.chunks.join(' '),r.target)
    assert.ok(r.story&&r.tip&&r.note&&r.reply&&r.cn)
    assert.ok(r.decoys.every(x=>!r.chunks.includes(x)))
  }
  const ledger={words:{}}
  for(const [i,word] of vocab.slice(0,6).entries()){
    const record=ledger.words[word]={seen:true,spoken:true,written:false}
    const check=id=>!!Arsenal.equipped(u,ledger,{equipped:id})
    const unlock={0:'ray',2:'bow',5:'blade'}[i]
    if(unlock)assert.equal(check(unlock),false)
    record.written=true
    if(unlock)assert.equal(check(unlock),true)
    assert.ok(!Arsenal.equipped(old,ledger,{equipped:'ray'}))
  }
})

test('真实目标的文字匹配容忍小词和同音词，拒绝空白、换词和漏掉建议结构',()=>{
  const targets=[
    ...vocab.map(w=>[w]),
    ...all.filter(q=>q.type==='echo').map(q=>[q.answer]),
    ...Object.values(RushLessons[u.id]).map(x=>[x.phrase,x.focus]),
    ...LaneData[u.id].rounds.map(r=>[r.target,r.focus])
  ]
  for(const [target,focus] of targets){
    assert.equal(Sound.evaluate(target,target,focus).ok,true,target)
    for(const silence of ['','um uh','hello'])assert.equal(Sound.evaluate(target,silence,focus).ok,false,target)
  }
  for(const w of vocab)for(const other of vocab){
    if(w!==other)assert.equal(Sound.evaluate(w,other).ok,false,w+' / '+other)
  }
  for(const [target,said] of [['their','there'],['too','two'],['some','sum'],
    ['Why not go to the library?','why not go to library'],
    ['Why don’t we ask our teacher?','why not ask our teacher']]){
    assert.equal(Sound.evaluate(target,said).ok,true,said)
  }
  assert.equal(Sound.evaluate('Why not drink some water?','why drink some water').ok,false)
  assert.equal(Sound.evaluate('Why not move back three chi?','why not move back six chi').ok,false)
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
