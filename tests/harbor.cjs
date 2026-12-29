const {test}=require('node:test')
const assert=require('node:assert/strict')
const {task,judge,project,equal,count,silhouette}=require('../world/harbor-rules.js')
test('港口三视图、增减、两种高塔',()=>{
 assert.deepEqual(project(task(2).a,'右'),[1,3])
 assert.deepEqual(project(task(2).a,'左'),[3,1])
 for(const i of [0,1,10]){
  const t=task(i),ink=silhouette(t.a,t.dirs)
  assert.ok(judge(t,t.a,ink.map(()=>0)))
  assert.equal(judge(t,t.a,ink),'')
 }
 assert.equal(judge(task(2),[],[5]),'')
 assert.ok(judge(task(2),[],[6]))
 assert.equal(judge(task(3),task(3).a),'')
 for(const [i,a] of [[7,[0,3,1,1,1,0]],[8,[1,2,0,0,2,1]],[9,[1,2,1,2,1,1]]]){
  assert.equal(judge(task(i),a),'')
  assert.ok(judge(task(i),task(i).a))
 }
})
test('穷举独立验证卷面极值与末关四组变式',()=>{
 for(const t of [task(4),task(5),task(6),...[0,1,2,3].map(v=>task(11,v))]){
  let min=Infinity,max=0
  for(let i=0;i<4**t.a.length;i++){
   const b=t.a.map((_,j)=>(i>>2*j)&3)
   if([...t.dirs].every(k=>equal(project(t.a,k),project(b,k)))){
    min=Math.min(min,count(b));max=Math.max(max,count(b))
   }
  }
  assert.deepEqual([count(t.lo),count(t.hi)],[min,max])
  if(t.i===11){
   assert.equal(judge(t,[],[min,max]),'')
   assert.ok(judge(t,[],[max,min]))
  }else{
   assert.equal(judge(t,t.goal),'')
   assert.ok(judge(t,t.start))
  }
 }
 assert.deepEqual([4,5,6].map(i=>count(task(i).goal)),[5,9,10])
 assert.ok(judge(task(5),[1,1,2,2,0,0,0,1]))
})
