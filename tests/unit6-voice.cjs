'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
global.window = {addEventListener(){}}
global.document = {
  baseURI:'https://example.com/assets/sound.js',
  createElement:()=>({}),head:{append(){}},addEventListener(){}
}
require('../content/catalog.js')
require('../content/unit6.js')
require('../content/reader.js')
require('../content/rush-lessons.js')
require('../content/unit6-study.js')
require('../content/lane.js')
require('../assets/sound.js')
require('../engine.js')
const {Sound,Game,ReaderData,RushLessons,RecallClues,LaneData,COURSES} = window
const id='yl-2026-5a-6',unit=COURSES.find(c=>c.id===id)
const terms=unit.vocab.map(([word])=>word)
const exercises=unit.stages.flatMap(s=>s.questions.concat(s.variants||[]))
const check=(a,b,ok=true)=>{
  const result=Sound.evaluate(a,b)
  assert.equal(result.ok,ok,a+' / '+b)
  assert.equal(result.text,b)
}

test('Unit 6 words, examples and retrieval prompts match all 24 vocabulary entries',()=>{
  assert.equal(terms.length,24)
  for(const source of [RushLessons,RecallClues])assert.deepEqual(Object.keys(source[id]).sort(),[...terms].sort())
  for(const word of terms){
    assert.ok(RecallClues[id][word])
    const {tip,phrase,cue,focus}=RushLessons[id][word]
    assert.ok(tip&&cue&&phrase&&focus.length,word)
    for(const keyword of focus)assert.ok(phrase.toLowerCase().includes(keyword),word+' / '+keyword)
  }
  const pages=ReaderData[id].pages
  assert.deepEqual(pages.map(p=>p.page),Array.from({length:12},(_,i)=>i+70))
  assert.equal(pages.flatMap(p=>p.lines).length,71)
  for(const page of pages){
    assert.ok(page.task&&page.guide&&page.tip&&page.check)
    for(const [en,zh] of page.lines){
      assert.ok(zh&&en)
      assert.equal(en.split('[').length,2)
      assert.equal(en.split(']').length,2)
    }
  }
})

test('All spoken actions accept their reference and refuse silence or unrelated speech',()=>{
  const cases=[
    ...terms.map(target=>({target})),
    ...exercises.filter(q=>q.type==='echo').map(q=>({target:q.answer})),
    ...Object.values(RushLessons[id]).map(l=>({target:l.phrase,focus:l.focus})),
    ...LaneData[id].rounds
  ]
  for (const {target,focus} of cases){
    const result=Sound.evaluate(target,target,focus)
    assert.equal(result.ok,true,target)
    assert.equal(result.score,100,target)
    for (const noise of ['','um uh','嗯','hello there','incorrect'])
      assert.equal(Sound.evaluate(target,noise,focus).ok,false,target+' / '+noise)
  }
})

test('No two distinct course vocabulary items are interchangeable',()=>{
  const all=new Set(COURSES.flatMap(c=>c.vocab?.map(([w])=>w)||[]))
  for(const a of all)for(const b of all)if(a!==b)check(a,b,false)
})

test('Homophones, American spellings and ASR numerals only loosen oral matching',()=>{
  for(const [expected,spoken] of [
    ['too','two'],['too','to'],['too','2'],['some','sum'],
    ['their','there'],['their',"they're"],['their','they’re'],
    ['favourite','favorite'],['neighbour','neighbor'],
    ['too close to the house','to close to the house'],
    ['On their way back','on there way back'],
    ['some good advice','sum good advice'],
    ['three chi','3 chi'],['three chi','three chee'],['six chi','6 qi'],
    ['Why not move our wall back three chi?','Why not move our wall back 3 chee?']
  ]){
    check(expected,spoken)
    const question={type:'input',answer:expected}
    assert.equal(Game.judge(question,spoken),false,spoken)
    assert.equal(Game.judge(question,expected),true,expected)
  }
})

test('Suggestions keep the intent and action, and the distance cannot change',()=>{
  for(const [a,b] of [
    ["Why don't we write a letter?",'Why not write a letter?'],
    ['Why not write a letter?','Why dont we write letter'],
    ['Why not drink some water?', 'Why don’t you drink sum water?'],
    ['Why not go to the library?','Y knot go to library']
  ])check(a,b)
  for(const [a,b] of [
    ['Why not write a letter?', 'Why do we write a letter?'],
    ['Why not write a letter?', 'Why not a letter?'],
    ['Why not write a letter?', 'Why not read a letter?'],
    ['Why not drink some water?', 'Why not drink some tea?'],
    ['Why not play basketball tomorrow?', 'Why not play football tomorrow?'],
    ['Why not move our wall back three chi?', 'Why not move our wall back six chi?'],
    ['Why not move our wall back three chi?', 'Why not move our wall back chi?'],
    ['Why not move our wall back three chi?', 'Why not move our wall back three?']
  ])check(a,b,false)
})
