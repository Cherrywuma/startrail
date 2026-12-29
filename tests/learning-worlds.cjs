const {test}=require('node:test'),a=require('node:assert/strict')
const {route,keys,check,initial,recordResult,shuffle}=require('../world/learning-rules.js')
const {languageTrail}=require('../world/learning-data.js')
const fs=require('node:fs'),read=f=>fs.readFileSync(require('node:path').join(__dirname,'..',f),'utf8')
test('both autumn grades: all language units and every second grade math unit have distinct route names',()=>{
 const all=keys();a.equal(all.length,48);a.equal(new Set(all.map(x=>x.grade+x.sub+x.unit)).size,all.length)
 for(const {grade,sub,unit} of all){const r=route(grade,sub,unit);a.ok(r?.name);a.ok(r.tasks.length>=3||sub==='zh'&&unit===9)}
})
for(const {grade,sub,unit} of keys())test(grade+' '+sub+unit+' scenario operations and valid completion',()=>{
 for(let v=0;v<4;v++){
  for(const t of route(grade,sub,unit,v).tasks){
   const correct=t.kind==='sequence'?t.items.map((_,i)=>i):t.kind==='collect'?t.good:t.kind==='pair'?t.pairs.map((_,i)=>i):t.target
   a.ok(check(t,correct),t.title)
   a.ok(!check(t,[]),t.title)
   const w=initial(t);a.ok(!check(t,w),t.title)
   a.ok(!check(t,[...correct,0]),t.title)
   if(t.kind==='dial'){
    for(let i=0;i<correct.length;i++){a.ok(correct[i]>=(t.min?.[i]||0));a.ok(correct[i]<=t.max[i]);const bad=[...correct];bad[i]++;a.ok(!check(t,bad))}
   }else{
    const bad=correct.map(()=>-1);a.ok(!check(t,bad))
   }
  }
 }
})
test('identical sequence words and identical category labels are interchangeable, not false negatives',()=>{
 a.ok(check({kind:'sequence',items:['do','you','do']},[2,1,0]))
 a.ok(check({kind:'pair',pairs:[['one','静态描写'],['two','动态描写'],['three','静态描写']]},[2,1,0]))
 a.ok(!check({kind:'pair',pairs:[['one','静态描写'],['two','静态描写']]},[0,0]))
})
test('bad attempt and assisted completion are not independent; independent later clears review',()=>{
 let r=recordResult({},false,false,0);a.equal(r.independent,0);a.equal(r.needsReview,true)
 r=recordResult(r,true,true,0);a.equal(r.independent,0);a.equal(r.next,1)
 r=recordResult(r,true,false,1);a.equal(r.independent,1);a.equal(r.needsReview,false)
})
test('new learning route uses isolated grade-specific storage and does not replace original seven islands/harbor',()=>{
 const hub=read('world/hub.js'),world=read('world/learning-world.js'),html=read('world/index.html')
 a.match(hub,/learningEntry\(sub\)/);a.match(hub,/visitLearning\(l.sub,l.tier\)/);a.match(hub,/visitPort/);a.match(hub,/visitIsles/)
 a.match(world,/startrail.learning.'\+GRADE.id/);a.match(world,/isResting\(\)/);a.match(world,/独立验证/)
 a.match(html,/learning.css\?v=learn4/);a.match(html,/hub.js\?v=campaign1/)
})
test('deterministic shuffled cards maintain every unique ID and never return identity',()=>{
 for(let seed=0;seed<100;seed++){const x=shuffle(5,seed);a.deepEqual([...x].sort(),[0,1,2,3,4]);a.notDeepEqual(x,[0,1,2,3,4])}
})

test('learn4 3D workbench shares state and preserves stock constraints',()=>{const ui=read('world/learning-world.js'),scene=read('world/learning-math-scene.js');a.match(ui,/mathScene\(/);a.match(ui,/adjust\(i,d\)/);a.match(ui,/task.stock/);a.match(scene,/redraw\(next\)/);a.match(scene,/pointerup/);a.match(scene,/isResting\(\)/);const t=route('2a','math',1,0).tasks[0];a.equal(t.stock,t.target.reduce((a,b)=>a+b,0));a.ok(route('5a','math',6,0).tasks.length>=8)})
