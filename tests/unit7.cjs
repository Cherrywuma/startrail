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
const {COURSES, Game:G, Arsenal, Sound, ReaderData, RushLessons, RecallClues, MarketData}=window
const prior=COURSES.find(x=>x.id==='yl-2026-5a-6')
const u=COURSES.find(x=>x.id==='yl-2026-5a-7')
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

test('新档可进第六、八单元，第六单元写作未过仍锁住第七单元，补练重打后解锁',()=>{
  const p=fresh()
  assert.deepEqual([u.grade,u.subject,u.term,u.unit,u.title,u.requires],[5,'英语','上册',7,'Shopping smart',[prior.id]])
  assert.equal(COURSES.filter(c=>c.id===u.id).length,1)
  const open=(unit,profile=p)=>G.accessible(profile,unit,COURSES)
  assert.ok(open(prior)&&open(old))
  assert.equal(open(u),false)
  for(let i=0;i<4;i++)assert.ok(play(p,i,[],prior).win)
  assert.equal(open(u),false)
  assert.equal(play(p,4,[18,19],prior).failed,true)
  assert.ok(play(p,4,[],prior).trained)
  assert.equal(open(u),false)
  assert.ok(play(p,4,[],prior).win)
  const saved=JSON.parse(JSON.stringify(p))
  assert.ok(open(u,saved)&&open(old,saved))
  assert.equal(open(u,fresh()),false)
  assert.ok(play(saved,0).win)
  assert.equal(state(p,0).clear,false)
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
    assert.ok(q.id&&q.prompt&&q.note&&q.answer&&q.page>=82&&q.page<=93,q.id)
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

test('精读、词汇、线索、试炼、武器、星潮集市均与本单元关联',()=>{
  const reader=ReaderData[u.id],clues=RecallClues[u.id],rush=RushLessons[u.id]
  assert.deepEqual(reader.pages.map(r=>r.page),Array.from({length:12},(_,i)=>82+i))
  for(const r of reader.pages){
    assert.ok(r.title&&r.guide&&r.task&&r.check&&r.lines.length)
    for(const [en,cn] of r.lines){
      assert.ok(cn&&/\[[^\]]+\]/.test(en))
      assert.equal(en.split('[').length,2)
      assert.equal(en.split(']').length,2)
    }
  }
  assert.equal(new Set(vocab).size,22)
  assert.equal(u.vocab.filter(([, ,extra])=>extra).length,6)
  assert.deepEqual(Object.keys(rush).sort(),[...vocab].sort())
  assert.deepEqual(Object.keys(clues).sort(),[...vocab].sort())
  for(const word of vocab){
    const item=rush[word]
    assert.ok(item.group&&item.tip&&item.cue&&item.phrase&&item.focus.length&&clues[word])
    assert.ok(reader.pages.some(p=>p.page===item.page))
  }
  const market=MarketData[u.id]
  assert.equal(market.rounds.length,4)
  for(const r of market.rounds){
    assert.ok(r.buy.every(key=>r.stock.includes(key)))
    assert.ok(r.stock.every(key=>market.items[key]))
    assert.notEqual(r.target,r.wrong)
    assert.ok(r.cash>=(r.deal??r.price))
    if(r.prices)assert.equal(r.buy.reduce((a,k)=>a+r.prices[k],0),r.price)
  }
  assert.deepEqual(market.rounds.map(r=>r.cash-(r.deal??r.price)),[12,16,10,22])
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

test('所有单词、主线和试炼的口语目标都能通过，拒绝空白和错词',()=>{
  const targets=[
    ...vocab.map(w=>[w]),
    ...all.filter(q=>q.type==='echo').map(q=>[q.answer]),
    ...Object.values(RushLessons[u.id]).map(x=>[x.phrase,x.focus]),
    ...MarketData[u.id].rounds.map(r=>[r.target])
  ]
  for(const [target,focus] of targets){
    assert.equal(Sound.evaluate(target,target,focus).ok,true,target)
    for(const silence of ['','um uh','hello'])assert.equal(Sound.evaluate(target,silence,focus).ok,false,target)
  }
  for(const w of vocab)for(const other of vocab){
    if(w!==other)assert.equal(Sound.evaluate(w,other).ok,false,w+' / '+other)
  }
  for(const [target,heard] of [
    ['Ms','M S'],['forty','40'],['sixty-eight','68'],['twenty-eight','28'],['twenty-four','24'],
    ['Two pairs are twenty-four yuan.','2 pairs are 24 yuan'],
    ['How much are these bows, Ms Bear?','how much are these bows miss bear'],
    ['How much are these shoes?','how much are the shoes']
  ])assert.ok(Sound.evaluate(target,heard).ok,heard)
  for(const [target,heard] of [
    ['How about forty yuan?','how about 14 yuan'],
    ['They’re twenty-eight yuan.',"It's 28 yuan."],
    ['It’s sixty-eight yuan.',"They're 68 yuan."],
    ['Two pairs are twenty-four yuan.','two pairs are 28 yuan'],
    ['How much is it?','how much are they']
  ])assert.equal(Sound.evaluate(target,heard).ok,false,heard)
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

test('听音选图的三张图形和颜色互不重复，集市货架有对应商品图',()=>{
  const pictures=all.filter(q=>q.picture)
  assert.equal(pictures.length,2)
  for(const q of pictures){
    const icons=q.choices.map(c=>window.picture(c).replace(/pic-\d+-/g,'pic-'))
    assert.ok(icons.every(svg=>svg.includes('<path')))
    assert.equal(new Set(icons).size,3)
  }
  for(const {art,colour} of Object.values(MarketData[u.id].items)){
    if(art!=='book')assert.ok(window.picture(art,colour).includes('<path'),art)
  }
})
