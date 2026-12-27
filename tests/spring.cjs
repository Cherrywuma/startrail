const test=require('node:test'),assert=require('node:assert/strict')
global.window=global
global.localStorage={'world.g2a.v1':'{"dust":581}'}
global.location={search:'?g=2b'}
global.COURSES=[];global.QuestData={}
for(const file of ['kit','1','2','3'])require('../content/math-'+file+'.js')
require('../content/grade2-math.js')
const B=require('../world/bank.js'),{LV}=require('../world/levels.js')
const {GRADE,isG2}=require('../world/grades.js'),{STORY}=require('../world/story.js')
test('二下独立存档，各地图均有剧情、遭遇战、口述和首领战',()=>{
 assert.ok(isG2);assert.equal(GRADE.short,'二下')
 assert.equal(LV.length,27)
 assert.equal(new Set(LV.map(l=>l.id)).size,27)
 B.save.dust=17;B.keep()
 assert.equal(JSON.parse(localStorage['world.g2a.v1']).dust,581)
 assert.equal(JSON.parse(localStorage['world.g2b.v1']).dust,17)
 for(const l of LV){
   assert.ok(STORY[l.id]?.length,l.id)
   assert.ok(B.mastery(l)[1]>0,l.id)
   const d=B.dealer(l)
   for(let i=0;i<4;i++)assert.ok(d.enc(i).length>=3,l.id)
   assert.ok(d.say().length,l.id)
   assert.equal(d.boss().length,3,l.id)
   for(const x of d.duel(2)){assert.ok(x.auto);if(x.cat==='选择·听力')assert.ok(x.tts||x.c?.length)}
 }
})
test('逐题判分，检查选项、填空字块和播放所需文本',()=>{
 for(const l of LV.filter(x=>!x.fin)){
   for(const e of B.bankC(l.id))for(let seed=0;seed<35;seed++){
     const x=B.itemC(e.id,seed)
     assert.ok(x,e.id);assert.ok(x.q&&x.t&&!x.q.includes('undefined'),e.id)
     if(x.ch?.L){
       assert.equal(x.ch.L.filter(o=>o.ok).length,1)
       assert.equal(new Set(x.ch.L.map(o=>o.h)).size,x.ch.L.length,e.id)
     }
     if(x.ch?.T)assert.equal(x.ch.T.length>=x.ch.n,true)
   }
   for(const x of B.pack(l.id))assert.ok(x.c.some(Boolean)||x.tts,x.id)
 }
})
test('28 个数学母题可换数重放，三科期末试卷各 100 分',()=>{
 for(let u=1;u<=7;u++)for(let j=0;j<4;j++)for(let s=0;s<50;s++){
   const x=B.mathItem(u,j,s%4,s)
   assert.deepEqual(B.mathItem(u,j,s%4,s),x)
   assert.ok(x.steps.length>=2&&!/NaN|undefined/.test(JSON.stringify(x)),x.id)
   if(x.ch.L)assert.equal(x.ch.L.filter(o=>o.ok).length,1)
 }
 for(const sub of ['zh','math','en'])for(let i=0;i<20;i++){
   const p=B.paper(sub).flat()
   assert.equal(p.reduce((a,x)=>a+x.pt,0),100,sub)
   assert.equal(p.length,sub==='math'?20:29,sub)
 }
})
