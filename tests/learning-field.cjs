const {test}=require('node:test'),a=require('node:assert/strict')
const {expansion}=require('../world/learning-expansion.js')
const {keys,initial,check}=require('../world/learning-rules.js')
const {fieldLabels,fieldChange,fieldPair}=require('../world/learning-field-rules.js')
const fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
test('all 48 routes have one distinct additional scenario with valid operations in all four variants',()=>{
 const names=new Set(),scenes=new Set()
 for(const {grade,sub,unit} of keys())for(let v=0;v<4;v++){
  const list=expansion(grade,sub,unit,v);a.equal(list.length,1)
  const t=list[0];if(v===0){a.ok(!names.has(t.title),t.title);names.add(t.title);a.ok(!scenes.has(t.scene));scenes.add(t.scene)}
  let x=initial(t);a.ok(!check(t,x),t.title)
  if(t.kind==='dial'){for(let i=0;i<t.target.length;i++){a.ok(t.target[i]<=t.max[i]);x=fieldChange(t,x,i,t.target[i]-x[i])}}
  if(t.kind==='pair')for(let i=0;i<t.pairs.length;i++)x=fieldPair(t,x,i,i)
  if(t.kind==='collect')for(const i of t.good)x=fieldChange(t,x,i)
  if(t.kind==='sequence')for(const i of t.items.keys())x=fieldChange(t,x,i)
  a.ok(check(t,x),t.title);a.ok(fieldLabels(t).length)
 }
 a.equal(names.size,48)
})
test('field state respects stock, dial limits, reversible selections and unique pair label assignment',()=>{
 const t={kind:'dial',labels:['a','b'],target:[2,1],max:[3,3],stock:3}
 let x=fieldChange(t,[0,0],0,2);a.deepEqual(x,[2,0]);a.deepEqual(fieldChange(t,x,1,2),x)
 x=fieldChange(t,x,1,1);a.ok(check(t,x));a.deepEqual(fieldChange(t,x,0,-10),[0,1])
 const p={kind:'pair',pairs:[['a','x'],['b','y']]};a.deepEqual(fieldPair(p,[0,-1],1,0),[-1,0])
 const c={kind:'collect',items:['x','y'],good:[0]};a.deepEqual(fieldChange(c,fieldChange(c,[],0),0),[])
})
test('new chapters appended after existing archive tasks; adventure commit uses existing state and no new renderer',()=>{
 const ui=read('world/learning-world.js'),over=read('world/learning-overworld.js'),field=read('world/learning-field.js')
 a.match(ui,/\.\.\.extras\(sub,unit\)\.map.*\.\.\.expansion/)
 a.match(over,/work=field\(W,root/);a.match(field,/W\.scene\.add\(group\)/);a.match(field,/fieldChange/);a.doesNotMatch(field,/new T\.WebGLRenderer/);a.match(ui,/recordResult\(prev,ok,helped,v\)/)
})
