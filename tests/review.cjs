// The review of the first volume: every unit is covered, every sentence has a recorded voice, open mistakes come first.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path')
global.window=global;global.matchMedia=()=>({matches:true});global.document={addEventListener(){},querySelector(){return null},documentElement:{}}
const root=path.join(__dirname,'..'),page=fs.readFileSync(path.join(root,'index.html'),'utf8')
for(const [,f] of page.matchAll(/src="((?:content\/|engine|assets\/(?:quest|math)\.)[^"?]*)/g))(0,eval)(fs.readFileSync(path.join(root,f),'utf8'))
global.URL=URL;global.document.currentScript={src:'http://localhost/x.js'};(0,eval)(fs.readFileSync(path.join(root,'assets/voice/index.js'),'utf8'))
const low=s=>s.toLowerCase()
const spoken=(t,partner)=>VoiceFiles[(partner?'b|':'')+low(t)]
test('one review for each subject, open from the start',()=>{
  for(const term of ['上册','下册'])for(const s of ['语文','数学','英语']){
    const u=COURSES.filter(u=>u.grade===5&&u.subject===s&&u.unit===9&&u.term===term);assert.equal(u.length,1);assert.equal(u[0].title,'综合复习');assert.ok(Game.accessible(Game.player('x'),u[0],COURSES))
  }
})
for(const [id,count] of [['yl-2026-5a-9',96],['yl-old-5b-9',80]]){
const en=COURSES.find(u=>u.id===id),d=QuestData[id]
test(en.term+' question ids and pages point to one unit only',()=>{
  const qs=Object.values(d.questions).flat().map(q=>q.id);assert.equal(new Set(qs).size,qs.length)
  assert.equal(new Set(d.pages.map(s=>s.page)).size,count)
})
test(en.term+' English papers: complete, spoken, no repeats, all units',()=>{
  const met=new Set()
  for(let i=0;i<=4;i++)for(let run=0;run<150;run++){
    const steps=Quest.buildReview(en,d,i,run%6,Game.player('x')),want=i<4?d.stages[i].units:[1,2,3,4,5,6,7,8]
    assert.equal(new Set(steps.map(s=>s.id)).size,steps.length,i+' '+steps.map(s=>s.id));assert.ok(steps.length>=22&&steps.length<=36,steps.length)
    const from=steps.map(s=>COURSES.find(u=>u.id===d.home(s.id)).unit);assert.deepEqual([...new Set(from)].sort(),want)
    for(const s of steps){
      met.add(s.id);assert.ok(Quest.stepFor(en,d,s.id),s.id)
      if(s.kind==='say'){assert.ok(s.text&&s.zh);assert.ok(spoken(s.text),s.text);if(s.cue)assert.ok(spoken(s.cue,s.partner),s.cue)}
      if(s.kind==='pick'){assert.ok(s.options.includes(s.answer)&&new Set(s.options).size===s.options.length,s.id)}
      if(s.kind==='tiles')assert.ok(spoken(s.audio)&&s.answer.length>1)
    }
    assert.equal(steps.filter(s=>s.phase==='ult').length,i<4?4:8)
  }
  const all=d.pages.flatMap(s=>s.lines.map((_,i)=>s.page+':'+i)),hit=all.filter(x=>['l','h','t'].some(k=>met.has(k+':'+x)))
  assert.ok(hit.length>all.length*.95,hit.length+'/'+all.length)
})
}
test('English mistakes come back in the review and are cleared in their own unit',()=>{
  const en=COURSES.find(u=>u.id==='yl-2026-5a-9'),d=QuestData[en.id],p=Game.player('x'),u3=COURSES.find(u=>u.subject==='英语'&&u.unit===3),w=QuestData[u3.id].stages[0].words[0]
  Game.questMiss(p,u3.id,'l:35:2',false);Game.questMiss(p,u3.id,'w:'+w,false)
  for(let n=0;n<40;n++){const s=Quest.buildReview(en,d,1,0,p);assert.ok(s.some(x=>x.id.endsWith(':35:2')),'line');assert.ok(s.some(x=>x.id.endsWith(':'+w)),'word')}
  assert.equal(d.home('l:35:2'),u3.id);assert.equal(d.home('w:'+w),u3.id)
})
test('maths and Chinese questions know their lesson; the final paper has twelve or more',()=>{
  for(const id of ['sj-2026-5a-m9','tb-2026-5a-c9','sj-old-5b-m9','tb-old-5b-c9']){
    const u=COURSES.find(u=>u.id===id),met=new Set()
    MathData[id].forEach((s,m)=>{for(let k=0;k<4;k++)for(let n=0;n<250;n++){
      const q=Maths.build(u,m,k);assert.ok(q.from&&MathData[q.from.u][q.from.m]&&q.from.k>=0&&!q.from.u.endsWith('9'),id+m);met.add(q.from.u+q.from.m)
      const same=Maths.build(u,m,k,q.seed);assert.equal(same.q+same.pic+same.ans,q.q+q.pic+q.ans)
    }})
    const total=COURSES.filter(v=>v.grade===u.grade&&v.subject===u.subject&&v.term===u.term&&v.unit<9).reduce((n,v)=>n+MathData[v.id].length,0)
    assert.equal(met.size,total,id);assert.ok(Maths.plan(u,MathData[id].length,null,{}).length>=12)
  }
})
