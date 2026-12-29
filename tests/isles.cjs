const {test}=require('node:test')
const assert=require('node:assert/strict')
const {job,routes}=require('../world/isles-rules.js')
for(let u=1;u<=7;u++)test('五上航线 '+u+' · 检查四组变式和交付边界',()=>{
 for(let i=0;i<routes[u-1].length;i++)for(let v=0;v<4;v++){
  const t=job(u,i,v)
  assert.ok(t.check(t.answer),t.goal)
  assert.ok(!t.check(t.controls.map(c=>c.start)),t.goal)
  assert.ok(!t.check([]))
  assert.ok(!t.check([...t.answer,0]))
  assert.ok(!t.check([NaN]))
  for(const [j,c] of t.controls.entries()){
   assert.equal((t.answer[j]-c.start)%c.step===0,true)
   for(const d of [-c.step,c.step]){
    const x=t.answer.slice();x[j]+=d
    assert.ok(!t.check(x))
   }
  }
  if(u===6){
   const {a,b,d}=t
   const possible=Array.from({length:60},(_,j)=>j+1).filter(n=>i===3?n>=a&&n%3===0&&n%(d/3)===0:i===1?n%a===0&&n%b===0:a%n===0&&b%n===0)
   assert.equal(t.answer[0],possible.at(i%2===0?-1:0))
  }
  if(u===4&&i>=2)assert.equal(t.answer[0],(i===2?Math.floor:Math.ceil)(t.total/t.a))
 }
})
test('概率只按配比验收，支持多解和必要条件',()=>{
 for(let r=0;r<=6;r++)for(let b=0;b<=6-r;b++){
  const g=6-r-b
  for(let i=0;i<4;i++)assert.equal(job(5,i).check([r,b,g]),[r===3&&b===3,r>b&&b>0&&g===0,b===6,r===0&&b*g>0][i])
 }
})
test('公式不能只命中一个输入值',()=>{
 const t=job(7,0)
 assert.ok(!t.check([t.m-1,t.c+1]))
})
