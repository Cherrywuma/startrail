'use strict'

// Run with Node 18+ using "node tests/engine.cjs". No browser, test framework or network needed.
const {test} = require('node:test')
const assert = require('node:assert/strict')
const {statSync} = require('node:fs')
const {join} = require('node:path')
global.window = {}
require('../engine.js')
require('../content/catalog.js')
require('../assets/voice/index.js')
const {Game: G, COURSES, VoiceFiles} = window
const unit = COURSES.find(u => u.id === 'yl-2026-5a-8')
const {stages} = unit
const boss = stages.length - 1
const snapshot = p => JSON.parse(JSON.stringify(p))
const state = (p,i) => G.state(p,unit,i)
const ids = questions => questions.map(q=>q.id)

function player(name = '甲') {
  const p = G.player(name)
  G.calendar(p, new Date(2026, 11, 16, 12))
  return p
}
function response(q, ok = true) {
  if (q.type === 'echo') return ok ? 80 : 79
  if (q.fields) return q.fields.map(f => ok ? f[1] : '')
  return ok ? q.answer : ''
}
function turn(p,i,ok = true) {
  const s = state(p,i)
  const q = G.current(s,stages[i])
  const feedback = G.answer(p,unit,i,response(q,ok))
  assert.equal(feedback.ok,ok,q.id)
  return {q,feedback,result:G.advance(p,unit,i)}
}
function play(p,i,misses = []) {
  const r = G.begin(p,unit,i)
  assert.ok(r,'关卡须已解锁')
  // A bounded loop catches broken resurrection queues without hanging the suite.
  for (let n = 0; n < 3 * stages[i].questions.length; n++) {
    const {result} = turn(p,i,!misses.includes(n))
    if (result) return result
  }
  assert.fail('战斗未能结算')
}
function ready(i) {
  const p = player()
  for (let j = 0; j < i; j++) assert.ok(play(p,j).win)
  return p
}

test('数据完整，题号唯一，所有题型接受正确答案并拒绝错误答案', () => {
  assert.deepEqual(stages.map(s => s.kind),['drake','mage','golem','griffin','boss'])
  assert.deepEqual(stages.map(s=>s.questions.length),[12,12,12,12,20])
  const tasks = new Set()
  const skills = {}
  let recalls = 0
  for (const stage of stages) {
    assert.ok(stage.lesson.goal)
    assert.equal(stage.lesson.cards.length,6)
    for(const card of stage.lesson.cards) assert.ok(card.title && card.example && card.tip)
    for (const q of stage.questions.concat(stage.variants||[])) {
      assert.ok(q.id && !tasks.has(q.id),q.id)
      tasks.add(q.id)
      assert.ok(q.prompt && q.answer && q.note && q.page,q.id)
      assert.ok(unit.skills.includes(q.skill))
      skills[q.skill]=(skills[q.skill]||0)+1
      assert.equal(G.judge(q,response(q)),true,q.id)
      assert.equal(G.judge(q,response(q,false)),false,q.id)
      if (q.choices) {
        assert.ok(q.choices.includes(q.answer))
        assert.equal(new Set(q.choices).size,q.choices.length)
        for (const value of q.choices) assert.equal(G.judge(q,value),value===q.answer,q.id)
      }
      if (q.parts) assert.equal(q.parts.join(' '),q.answer,q.id)
      if (q.type==='echo') assert.equal(q.audio,q.answer,q.id)
      if (q.recall) {
        assert.equal(q.type,'echo')
        assert.ok(!q.prompt.includes(q.answer),q.id)
        recalls++
      }
      if (q.fields) {
        const almost = response(q)
        almost[almost.length - 1] = ''
        assert.equal(G.judge(q,almost),false)
        for (const [i,field] of q.fields.entries()) {
          for (const variant of field.slice(1)) {
            const answer=response(q)
            answer[i]=variant
            assert.equal(G.judge(q,answer),true,q.id)
          }
        }
      }
    }
  }
  assert.equal(tasks.size,88)
  assert.equal(recalls,10)
  const {questions,variants}=stages[boss]
  assert.deepEqual(variants.map(q=>q.skill),questions.map(q=>q.skill))
  for (const skill of unit.skills) {
    assert.equal(questions.filter(q => q.skill === skill).length,5)
    assert.equal(skills[skill],22)
  }
})

test('词表、讲解卡、正式题及 BOSS 变式的语音全部命中本地音频', () => {
  const files=new Set()
  function check(audio) {
    const key=(Array.isArray(audio)?audio.join(' '):audio).trim().toLowerCase()
      .replace(/[’‘]/g,"'").replace(/\s+/g,' ')
    const name=VoiceFiles[key]
    assert.ok(name,'缺少本地录音映射 '+key)
    const info=statSync(join(__dirname,'../assets/voice',name))
    assert.ok(info.isFile() && info.size>0,name)
    files.add(name)
  }
  for (const [word] of unit.vocab) check(word)
  for (const stage of stages) {
    for (const item of stage.questions.concat(stage.variants||[],stage.lesson.cards)) {
      if (item.skill==='听'||item.skill==='说') assert.ok(item.audio,item.id)
      if (item.audio) check(item.audio)
    }
  }
  assert.equal(files.size,54)
})

test('扩充题库后，旧存档沿用原来的 7 题顺序与判定，下一场才采用 12 题', () => {
  // These are the original published question IDs. A live save has no new version fields.
  for (const [i,count] of [7,6,9,6,20].entries()) {
    assert.deepEqual(ids(stages[i].questions.slice(0,count)),
      Array.from({length:count},(_,k)=>stages[i].id+(k+1)))
  }
  const p=player()
  const order=['ice1','ice2','ice3','ice4','ice5','ice6','ice7']
  state(p,0).run={
    order:order.slice(),index:1,hp:100,base:G.stats(p),foe:110,max:132,
    combo:1,right:1,ice:false,burn:false,armor:0,charge:1,skill:'',
    score:{'听':{right:1,seen:1}},feedback:null,revive:false,boss:false
  }
  const loaded=snapshot(p)
  assert.deepEqual(G.begin(loaded,unit,0).order,order)
  for(let i=1;i<order.length;i++){
    const {q,result}=turn(loaded,0)
    assert.equal(q.id,order[i])
    if (i<6) assert.equal(result,undefined)
    else assert.deepEqual([result.win,result.seen,result.total,result.pct],[true,7,7,100])
  }
  const replay=G.begin(loaded,unit,0)
  assert.deepEqual(replay.order.slice().sort(),ids(stages[0].questions).sort())
  assert.deepEqual(G.begin(snapshot(loaded),unit,0).order,replay.order)
})

test('BOSS 两套命题按场次交替，复活战保留变式 ID 和原始口语考法', () => {
  const p=ready(boss)
  const {questions,variants}=stages[boss]
  assert.deepEqual(G.begin(p,unit,boss).order,ids(questions))
  assert.ok(play(p,boss).win)
  assert.deepEqual(G.begin(p,unit,boss).order,ids(variants))
  const miss=variants.findIndex(q=>q.recall)
  assert.ok(miss>=0)
  for(let i=0;i<8;i++){
    const {q}=turn(p,boss,i!==miss)
    assert.equal(q.id,variants[i].id)
  }
  const loaded=snapshot(p)
  assert.deepEqual(G.begin(loaded,unit,boss).order,ids(variants))
  const pending=play(loaded,boss)
  assert.equal(pending.pct,95)
  assert.equal(loaded.stars,5)
  const id=variants[miss].id
  assert.deepEqual(G.begin(loaded,unit,boss).order,[id])
  const first=turn(loaded,boss)
  assert.equal(first.q.id,id)
  assert.ok(first.q.recall)
  assert.equal(state(loaded,boss).errors[id],1)
  const second=turn(loaded,boss)
  assert.equal(second.q.id,id)
  assert.ok(second.result.win)
  assert.equal(loaded.stars,6)
  assert.ok(loaded.history[[unit.id,stages[boss].id,id].join('/')].fixed)
  assert.deepEqual(G.begin(loaded,unit,boss).order,ids(questions))
})

test('完整通关、首胜装备、强化属性、皮肤和重玩奖励', () => {
  const p = player()
  assert.equal(G.begin(p,unit,boss),undefined)
  const loot = ['blade','cloak','ring','scarlet','violet']
  for (let i = 0; i <= boss; i++) {
    const result = play(p,i)
    assert.ok(result.win)
    assert.equal(result.pct,100)
    assert.equal(result.loot,loot[i])
    assert.equal(p.owned[loot[i]],0)
    assert.equal(p.stars,i+1)
    assert.ok(state(p,i).clear)
    assert.equal(state(p,i).run,null)
    assert.equal(state(p,i).best,100)
  }
  assert.deepEqual([p.coins,p.xp,G.level(p),G.ranks[G.tier(p)]],[700,460,5,'秩序白银'])
  assert.deepEqual([p.totals.perfect,p.totals.boss,p.totals.wins],[5,1,5])
  assert.deepEqual(G.stats(p),{hp:100,attack:22,crit:10})
  p.equip = {blade:true,cloak:true,ring:true}
  assert.deepEqual(G.stats(p),{hp:120,attack:30,crit:22})
  Object.assign(p.owned,{blade:1,cloak:1,ring:1})
  assert.deepEqual(G.stats(p),{hp:128,attack:33,crit:26})
  assert.deepEqual([G.gear.scarlet.skin,G.gear.violet.skin],[1,2])
  const replay = play(p,0)
  assert.deepEqual([replay.loot,p.owned.blade,replay.coins,replay.xp],[undefined,1,35,25])
})

test('失误过多即使还有生命也会失败，复活战只补错题，之后仍须重新挑战', () => {
  const p = player()
  const loss = play(p,0,[0,1,2])
  const s = state(p,0)
  assert.ok(loss.failed)
  assert.equal(loss.seen,3)
  assert.equal(p.stars,0)
  assert.equal(s.clear,false)
  assert.equal(s.pending,null)
  assert.equal(G.begin(p,unit,1),undefined)
  assert.equal(Object.keys(s.errors).length,3)
  assert.equal(Object.keys(p.history).length,3)
  const practice = G.begin(p,unit,0)
  assert.ok(practice.revive)
  assert.equal(practice.order.length,3)
  const exhausted = play(p,0,[0,1,2,3])
  assert.ok(exhausted.failed)
  assert.equal(Object.keys(s.errors).length,3)
  assert.ok(play(p,0).trained)
  assert.equal(Object.keys(s.errors).length,0)
  assert.ok(Object.values(p.history).every(x => x.fixed))
  assert.deepEqual(Object.values(p.history).map(x=>x.times).sort(),[2,2,3])
  assert.deepEqual([p.coins,p.xp,p.stars,p.totals.fixed],[0,0,0,3])
  assert.equal(G.begin(p,unit,1),undefined)
  assert.ok(play(p,0).win)
})

test('正好 80% 也必须消灭错题，连对中断后重置，恢复存档后仅结算一次', () => {
  // Use five real questions from the same stage so 4/5 is an exact boundary.
  const five = {...unit, stages:[{...stages[0],questions:stages[0].questions.slice(0,5)},stages[1]]}
  let p = player()
  G.begin(p,five,0)
  for (let i = 0; i < 5; i++) {
    const q = five.stages[0].questions[i]
    G.answer(p,five,0,response(q,i !== 0))
    G.advance(p,five,0)
  }
  assert.equal(state(p,0).pending.pct,80)
  assert.equal(G.begin(p,five,1),undefined)
  assert.equal(p.stars,0)
  assert.ok(G.begin(p,five,0).revive)
  const {q} = turn(p,0)
  assert.equal(state(p,0).errors[q.id],1)
  turn(p,0,false)
  assert.equal(state(p,0).errors[q.id],0)
  turn(p,0)
  assert.equal(state(p,0).errors[q.id],1)
  assert.equal(state(p,0).clear,false)
  p = snapshot(p)
  assert.equal(G.begin(p,five,0).revive,true)
  const result = turn(p,0).result
  assert.deepEqual([result.win,result.pct,p.stars,p.coins],[true,80,1,100])
  assert.equal(G.advance(p,five,0),undefined)
  assert.equal(p.coins,100)
  assert.equal(Object.values(p.history)[0].fixed,true)
  assert.ok(G.begin(p,five,1))
})

test('BOSS 总分 90% 仍因写作 60% 失败，修复错题后必须重打才能解锁下一单元', () => {
  const p = ready(boss)
  // The original standalone U8 explicitly has no prerequisites. Its successor
  // exercises the normal sequential lock, so must not inherit that exception.
  const next = {...unit,id:'test-successor',unit:unit.unit+1,requires:undefined}
  const unlocked = () => G.accessible(p,next,[unit,next])
  assert.ok(G.accessible(p,unit,COURSES))
  assert.equal(unlocked(),false)
  const r = G.begin(p,unit,boss)
  for (let i = 0; i < 18; i++) {
    turn(p,boss)
    assert.ok(r.foe>0)
  }
  assert.equal(G.assessment(unit,stages[boss],r).broken.length,3)
  turn(p,boss,false)
  const result = turn(p,boss,false).result
  assert.deepEqual([result.failed,result.pct,result.stars,p.stars],[true,90,-1,3])
  assert.ok(r.foe > 0 && r.hp > 0)
  assert.deepEqual(G.assessment(unit,stages[boss],r).weak,['写'])
  assert.equal(unlocked(),false)
  assert.ok(play(p,boss).trained)
  assert.equal(unlocked(),false)
  assert.ok(play(p,boss).win)
  assert.equal(unlocked(),true)
})

test('BOSS 四项各 80% 需先完成 4 道复活题，不能直接领奖', () => {
  const p = ready(boss)
  const result = play(p,boss,[0,5,10,15])
  assert.equal(result.pct,80)
  for (const skill of unit.skills) assert.deepEqual(result.score[skill],{right:4,seen:5})
  assert.equal(state(p,boss).clear,false)
  assert.equal(p.stars,4)
  assert.equal(p.owned.violet,undefined)
  const last = play(p,boss)
  assert.deepEqual([last.win,last.pct,p.stars,p.totals.fixed],[true,80,5,4])
})

test('四种小怪机制与技能生效，连击可触发暴击', () => {
  for (let i = 0; i < boss; i++) {
    const p = ready(i), r = G.begin(p,unit,i)
    if (i === 0) {
      turn(p,i,false)
      assert.equal(r.ice,true)
      assert.equal(turn(p,i).feedback.heal,8)
      assert.equal(r.ice,false)
    } else if (i === 1) {
      turn(p,i)
      assert.equal(turn(p,i).feedback.crit,true)
      const before = r.foe
      turn(p,i,false)
      assert.equal(r.foe,before+16)
    } else if (i === 2) {
      assert.equal(r.armor,2)
      assert.equal(turn(p,i).feedback.effect,'碎甲')
      assert.equal(turn(p,i).feedback.effect,'破甲')
      assert.equal(r.armor,0)
    } else {
      turn(p,i,false)
      assert.ok(r.burn)
      turn(p,i)
      assert.equal(turn(p,i).feedback.heal,12)
      assert.equal(r.burn,false)
    }
  }
  const p = player()
  const r = G.begin(p,unit,0)
  turn(p,0)
  turn(p,0)
  assert.equal(turn(p,0).feedback.crit,true)
  assert.equal(r.charge,3)
  r.skill='guard'
  assert.equal(turn(p,0,false).feedback.damage,11)
  assert.equal(r.combo,0)
  assert.equal(r.skill,'')
})

test('两个账号的段位、关卡和错题独立，中途重载不可重复答题', () => {
  const a = player('甲'), b = player('乙')
  play(a,0)
  G.begin(a,unit,1)
  G.answer(a,unit,1,0)
  const [saved,other] = snapshot([a,b])
  const r = G.begin(saved,unit,1)
  assert.equal(r.feedback.ok,false)
  assert.equal(G.answer(saved,unit,1,100),undefined)
  assert.equal(r.hp,70)
  G.advance(saved,unit,1)
  assert.equal(r.index,1)
  assert.equal(saved.stars,1)
  assert.equal(Object.keys(saved.history).length,1)
  assert.deepEqual(other,player('乙'))
  assert.equal(G.begin(other,unit,1),undefined)
})

test('每日任务、永久成就和赛季奖励仅领取一次，跨年按峰值结算', () => {
  const p = player()
  assert.equal(G.claim(p,'daily',0),0)
  assert.equal(G.claim(p,'medal',0),0)
  for(let i = 0; i <= boss; i++) play(p,i)
  for (const i of [0,1,2]) {
    assert.equal(G.claim(p,'daily',i),G.daily[i][3])
    assert.equal(G.claim(p,'daily',i),0)
  }
  assert.equal(G.claim(p,'medal',0),60)
  assert.equal(G.claim(p,'medal',0),0)
  G.calendar(p,new Date(2026,11,16,23))
  assert.equal(p.day.claimed.length,3)
  G.calendar(p,new Date(2026,11,17,0))
  assert.deepEqual([p.day.correct,p.day.combo,p.day.wins,p.day.claimed.length],[0,0,0,0])
  assert.equal(G.claim(p,'medal',0),0)
  play(p,0,[0,1,2])
  assert.deepEqual([p.stars,p.peak],[4,5])
  G.calendar(p,new Date(2027,0,1))
  assert.equal(p.stars,2)
  assert.deepEqual(p.seasons,[{month:'2026-12',stars:5,coins:150}])
  const before = p.coins
  assert.equal(G.claim(p,'season',0),150)
  assert.equal(G.claim(p,'season',0),0)
  assert.equal(p.coins,before+150)
  G.calendar(p,new Date(2027,1,1))
  assert.equal(p.seasons.length,1)
})

test('每五星晋级，最高段位继续积星，输掉重赛不撤销历史通关', () => {
  const names = ['倔强青铜','秩序白银','荣耀黄金','尊贵铂金','永恒钻石','至尊星耀','最强王者']
  const p = player()
  for (let stars = 0; stars <= 35; stars++) {
    assert.equal(p.stars,stars)
    assert.equal(G.ranks[G.tier(p)],names[Math.min(6,Math.floor(stars/5))])
    if (stars < 35) assert.ok(play(p,0).win)
  }
  assert.equal(play(p,0,[0,1,2]).stars,-1)
  assert.equal(p.stars,34)
  assert.equal(p.peak,35)
  assert.equal(state(p,0).clear,true)
  assert.equal(state(p,0).best,100)
  G.calendar(p,new Date(2027,0,1))
  assert.equal(G.claim(p,'season',0),400)
})
