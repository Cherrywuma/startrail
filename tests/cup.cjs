const {test}=require('node:test')
const assert=require('node:assert/strict')
const {deck,player,score,compare,valid,playCup,limit}=require('../world/cup.js')
test('同场九题，三关各三道，不重复，所有选项可判分',()=>{
 const seen=new Set()
 for(let n=0;n<100;n++){
   const d=deck('cup'+n)
   assert.deepEqual(d,deck('cup'+n))
   assert.equal(new Set(d.map(q=>q.q)).size,9)
   for(const q of d){
     assert.equal(d.filter(v=>v.group===q.group).length,3)
     assert.equal(new Set(q.options).size,3)
     assert.ok(q.options.includes(q.answer))
     seen.add(q.q)
   }
 }
 assert.equal(seen.size,36)
})
test('猜错没有速度奖，雷霆炮、满血、超时、同分与抢答边界',()=>{
 const q=deck('test')[0],pick=q.options.indexOf(q.answer)
 const good={pick,ms:1000},bad={pick:(pick+1)%3,ms:1}
 let p=score(q,[player(),player()],[good,bad])
 assert.equal(p[0].damage,10);assert.equal(p[1].hp,90)
 p=score(q,p,[good,{pick,ms:1199}])
 assert.equal(p[0].damage,20);assert.equal(p[0].fast,0)
 p=score(q,p,[good,{pick,ms:1200}])
 assert.equal(p[0].damage,26);assert.equal(p[0].hp,100)
 assert.ok(compare(...p)>0)
 const miss={pick:-1,ms:limit}
 assert.ok(valid(miss));assert.ok(!valid({pick,ms:limit}));assert.ok(!valid({pick:3,ms:0}))
 assert.equal(score(q,p,[miss,bad])[0].combo,0)
 assert.equal(compare(player(),player()),0)
})
function match(t){
 const ticks=new Set(),phones=[]
 let ms=0,packets=0
 t.mock.method(global,'setInterval',fn=>{ticks.add(fn);return fn})
 t.mock.method(global,'clearInterval',fn=>ticks.delete(fn))
 for(let i=0;i<2;i++){
   const p={nodes:{},buttons:[],results:[],room:{
     connect(){},close(){},
     send(m){
       if(m.type==='cup1'&&++packets%5===0)return
       for(let j=0;j<2;j++)phones[1-i].room.onMsg(structuredClone(m))
     }
   }}
   phones.push(p)
   const $=k=>p.nodes[k]??={style:{},set innerHTML(h){
     this.html=h
     if(k==='#cupQ')p.buttons=Array.from(h.matchAll(/data-cup="(\d)"/g),m=>({dataset:{cup:m[1]},classList:{toggle(){}}}))
   }}
   p.stop=playCup({id:'pair',host:i===0,names:['甲','乙'],room:p.room,now:()=>ms,
     $, $$:()=>p.buttons,sheet(){},rest:()=>false,sound:{get(){},bad(){}},
     exit:reason=>p.exit=reason,finish:r=>p.results.push(r)})
 }
 return {phones,advance(n){for(let j=0;j<n;j++){ms+=80;for(const fn of ticks)fn()}}}
}
test('双机丢包和重复发包时，锁定一次，提交前不揭晓，双方战绩一致',t=>{
 const {phones:[a,b],advance}=match(t)
 advance(15)
 const qs=deck('pair')
 for(let i=0;i<9;i++){
   const q=qs[i],k=q.options.indexOf(q.answer)
   assert.equal(a.nodes['#cupQ'].html,b.nodes['#cupQ'].html)
   assert.doesNotMatch(a.nodes['#cupQ'].html,/<strong>/)
   a.buttons[k].onclick();a.buttons[(k+1)%3].onclick();advance(5)
   assert.doesNotMatch(a.nodes['#cupQ'].html,/<strong>/)
   b.buttons[k].onclick();advance(52)
   if(a.results.length)break
 }
 assert.equal(a.results.length,1);assert.equal(b.results.length,1)
 assert.deepEqual(a.results[0],[...b.results[0]].reverse())
 assert.ok(a.results[0][0].right>3)
})
test('两台手机超时揭晓，退出不奖励',t=>{
 const {phones:[a,b],advance}=match(t)
 advance(202)
 assert.match(a.nodes['#cupQ'].html,/超时未作答 · 正确答案/)
 a.nodes['#cupQuit'].onclick()
 assert.ok(a.exit&&b.exit);assert.equal(a.results.length+b.results.length,0)
})
