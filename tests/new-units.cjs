// Units written in the compact format: complete pages, usable questions, natural lengths, open from the start.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path')
global.window=global
const page=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')
for(const [,f] of page.matchAll(/src="((?:content\/|engine)[^"?]*)/g))(0,eval)(fs.readFileSync(path.join(__dirname,'..',f),'utf8'))
const first={1:8,3:32,4:44,5:58},size={1:21,3:12,4:18,5:16}
test('the whole first volume is there once and the old units keep their places',()=>{
  assert.deepEqual(COURSES.filter(u=>u.term==='上册'&&u.subject==='英语').map(u=>u.unit).sort(),[1,2,3,4,5,6,7,8,9])
  assert.deepEqual(COURSES.slice(0,4).map(u=>u.id),['yl-2026-5a-8','yl-2026-5a-6','yl-2026-5a-7','yl-2026-5a-2'])
  assert.equal(new Set(COURSES.map(u=>u.id)).size,COURSES.length)
})
for(const n of [1,3,4,5]){
  const u=COURSES.find(u=>u.unit===n&&u.term==='上册'),d=QuestData[u.id]
  test('unit '+n,()=>{
    assert.ok(Game.accessible(Game.player('x'),u,COURSES))
    assert.deepEqual(d.stages.map(s=>s.page),Array.from({length:12},(_,i)=>first[n]+i))
    assert.equal(u.vocab.length,size[n]);assert.equal(new Set(u.vocab.map(v=>v[1])).size,size[n])
    const qs=u.stages.flatMap(s=>s.questions);assert.equal(new Set(qs.map(q=>q.id)).size,24)
    for(const s of d.stages){assert.equal(s.lines.length,6);assert.equal(qs.filter(q=>q.page===s.page).length,2)}
    for(const q of qs)q.type==='order'?assert.ok(q.parts.length>=3&&q.note):assert.ok(new Set(q.choices).size===3&&q.choices[0]===q.answer&&q.note&&q.prompt,q.id)
    for(const l of d.stages.flatMap(s=>s.lines)){assert.ok(l.en.split(' ').length<=11,l.en);assert.ok(!/[A-Za-z]{2}/.test(l.zh.replace('TV','')),l.zh)}
    for(const w in RushLessons[u.id]){const p=RushLessons[u.id][w].page;assert.ok(p>=first[n]&&p<first[n]+12,w)}
    for(const s of u.stages.slice(0,4))assert.equal(s.lesson.cards.length,3)
  })
}
// The second volume follows the old textbook: ten pages a unit, numbered as in its table of contents.
const at=[0,6,16,26,36,48,58,68,78]
for(let n=1;n<=8;n++)test('second volume, unit '+n,()=>{
  const u=COURSES.find(u=>u.id==='yl-old-5b-'+n),d=QuestData[u.id];assert.equal(u.term,'下册');assert.match(u.edition,/旧版/)
  assert.ok(Game.accessible(Game.player('x'),u,COURSES))
  assert.deepEqual(d.stages.map(s=>s.page),Array.from({length:10},(_,i)=>at[n]+i))
  assert.equal(new Set(u.vocab.map(v=>v[1])).size,u.vocab.length)
  const qs=u.stages.flatMap(s=>s.questions);assert.equal(new Set(qs.map(q=>q.id)).size,20)
  for(const s of d.stages){assert.equal(s.lines.length,6,'P'+s.page);assert.equal(qs.filter(q=>q.page===s.page).length,2,'P'+s.page)}
  for(const q of qs)q.type==='order'?assert.ok(q.parts.length>=3&&q.note,q.id):assert.ok(new Set(q.choices).size===3&&q.choices[0]===q.answer&&q.note&&q.prompt,q.id)
  for(const l of d.stages.flatMap(s=>s.lines)){assert.ok(l.en.split(' ').length<=11,l.en);assert.ok(!/[A-Za-z]{2}/.test(l.zh.replace('TV','')),l.zh)}
  for(const w in RushLessons[u.id]){const p=RushLessons[u.id][w].page;assert.ok(p>=at[n]&&p<at[n]+10,w)}
  for(const s of u.stages.slice(0,4))assert.ok(s.lesson.cards.length>=2)
})
test('nothing in the second volume shares an id with the first',()=>{
  const ids=COURSES.flatMap(u=>u.stages.flatMap(s=>s.questions.map(q=>u.subject+q.id)));assert.equal(new Set(ids).size,ids.length)
})
