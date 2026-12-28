const {test}=require('node:test')
const assert=require('node:assert/strict')
const {views,scene,topics,question}=require('../world/math-lab.js')
const total=a=>a.reduce((n,x)=>n+x,0)
test('左视图从后到前，正面按列，俯视按占地',()=>{
 const a=[3,0,0,0,0,0,0,1,0]
 assert.deepEqual(views(a),[[1,0,0,1,0,0,1,1,0],[1,0,0,0,0,0,0,1,0],[1,0,0,1,0,0,1,0,1]])
 assert.deepEqual(views([1,1,0,1,2,0,0,0,0]),views([1,1,0,1,2,0,0,0,0]))
})
test('随机母题可重放，最少块数保持两面，搭建允许多解',()=>{
 assert.deepEqual(views([2,1,0,1,2,0,0,0,0]),views([1,2,0,2,1,0,0,0,0]))
 for(let n=1;n<=240;n++){
  for(let t=0;t<topics.length;t++){
   const q=question(t,n)
   assert.deepEqual(question(t,n),q)
   if(t!==4)assert.ok(Number.isFinite(q.answer))
   if(t<7){
    const [f,u,l]=views(q.a).map(total)
    assert.equal(q.answer,[total(q.a),f,u,l,null,Math.abs(f-l),f+u-uCols(q.a)][t])
    if(t===6)assert.deepEqual(views(q.solution).slice(0,2),views(q.a).slice(0,2))
    assert.doesNotMatch(scene(q.a,-.4,.6,3,.36),/NaN|undefined/)
   }
  }
 }
 function uCols(a){return new Set(a.flatMap((h,i)=>h?[i%3]:[])).size}
})
