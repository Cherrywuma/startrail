// Load the same scripts in the same order as the browser, including both grades.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
global.window=global
for(const [,f] of read('index.html').matchAll(/src="((?:content\/|engine|assets\/math\.)[^"?]*)/g))(0,eval)(read(f))
const junior=COURSES.filter(u=>u.grade===2)
test('two independent grade 2 books, first lesson open, no change to grade 5 progress',()=>{
  const p=Game.player('小星')
  assert.equal(new Set(COURSES.map(u=>u.id)).size,COURSES.length)
  assert.equal(junior.length,16)
  for(const [subject,n] of [['语文',8],['数学',6]]){
    const course=junior.filter(v=>v.subject===subject)
    assert.deepEqual(course.map(v=>v.unit),[...Array.from({length:n},(_,i)=>i+1),9])
    for(const v of course){
      assert.equal(v.term,'上册')
      assert.ok(Game.accessible(p,v,COURSES)&&Game.questOpen(p,v,0))
      assert.equal(QuestData[v.id].stages.length,MathData[v.id].length)
      assert.ok(v.guide?.length)
      const old=COURSES.find(u=>u.grade===5&&u.term===v.term&&u.unit===v.unit&&u.subject===subject)
      Game.quest(p,old.id).clear[0]=3
      assert.deepEqual(Game.quest(p,v.id).clear,{})
      assert.ok(!Game.questOpen(p,v,1))
    }
  }
})
for(const u of junior)test(u.subject+' '+u.title+' can replay all four types with the same seed',()=>{
  const list=MathData[u.id],seen=new Set()
  for(const [m,s] of list.entries()){
    assert.ok(s.tip&&s.title)
    assert.ok(Maths.example(u,m).steps.length>=2)
    for(let k=0;k<4;k++)for(let seed=0;seed<(u.unit===9?160:48);seed++){
      const q=Maths.build(u,m,k,seed),ctx=[u.title,s.title,k,seed].join(' ')
      assert.deepEqual(q,Maths.build(u,m,k,seed),ctx)
      assert.ok(q.q&&q.steps.length>=2&&!/undefined|NaN|Infinity/.test(JSON.stringify(q)),ctx)
      if(q.type==='num')assert.ok(Number.isInteger(q.ans)&&q.ans>=0&&q.traps,ctx)
      else if(q.type==='pick'){
        assert.ok(q.options.includes(q.ans)&&q.options.length>=2,ctx)
        assert.equal(new Set(q.options).size,q.options.length,ctx)
      }else if(q.type==='multi'||q.type==='order'){
        const pool=q.options.slice()
        for(const t of q.ans.split(q.type==='multi'?',':'|')){
          assert.ok(pool.includes(t),ctx);pool.splice(pool.indexOf(t),1)
        }
      }else assert.equal(q.type,'tap',ctx)
      if(u.unit===9){
        const v=junior.find(v=>v.id===q.from.u)
        assert.ok(v&&v.unit<9&&v.subject===u.subject&&MathData[v.id][q.from.m],ctx)
        seen.add(v.unit)
      }
    }
  }
  if(u.unit===9){
    assert.equal(seen.size,junior.filter(v=>v.subject===u.subject&&v.unit<9).length)
    assert.ok(Maths.plan(u,list.length,null,{}).length>=12)
  }
})
