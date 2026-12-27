const {test}=require('node:test')
const assert=require('node:assert/strict')
const {pool,plan,review,question,challenge,brief}=require('../world/mastery.js')
const {cards}=require('../focus/rules.js')
const unit=(sub,i)=>({sub,id:(sub==='zh'?'zh':'m')+i})
const bank=(s,i)=>pool(unit(s,i),'5a')
test('3D 地图各单元覆盖所有新题，二年级和其他模式不混入',()=>{
 for(const [s,count] of [['zh',cards.length],['math',32]]){
   const list=Array.from({length:8},(_,i)=>bank(s,i+1)).flat()
   assert.equal(new Set(list.map(t=>t.key)).size,count)
   for(const q of list){
     const group=bank(s,q.unit)
     assert.equal(plan(group,{},q.key)[0].item,q)
     assert.ok(brief(group,{}).includes(q.key))
   }
   assert.deepEqual(pool(unit(s,1),'2a'),[])
   for(const mode of ['ex','day','dr','fin'])assert.deepEqual(pool({...unit(s,1),[mode]:1},'5a'),[])
 }
 assert.deepEqual(bank('zh',8),[])
 assert.deepEqual(bank('en',1),[])
})
test('重练优先错题和未过题，首领抽查本关错题',()=>{
 const list=bank('zh',1),p={[list[0].key]:{wins:1},[list[7].key]:{retry:true}}
 const b=plan(list,p)
 assert.equal(b[0].item,list[7]);assert.ok(!b.some(t=>t.item===list[0]))
 b[3].missed=true
 assert.equal(review(b),b[3])
})
function open(task,boss=false,progress={}){
 let nodes={},cleared=false
 const box={set innerHTML(h){
   Object.values(nodes).forEach(n=>n.isConnected=false)
   nodes={}
   for(const m of h.matchAll(/id="master-([^"]+)"/g))nodes[m[1]]={isConnected:true,value:''}
 },querySelector:s=>nodes[s.slice(8)]}
 const pan={querySelector:()=>box}
 const pending=challenge({pan,task,boss,progress,keep(){},leave(){},sound:{get(){},bad(){}}}).then(()=>cleared=true)
 return {pending,progress,cleared:()=>cleared,click:k=>nodes[k].onclick(),submit:(...ans)=>{
   ans.forEach((v,i)=>(nodes.text||nodes[i]).value=String(v));nodes.send.onclick()
 }}
}
test('3D 充能：漏点、只背没写、错字、首领空答均不能继续',async()=>{
 const item=bank('zh',2).find(x=>x.q.startsWith('蔺相如的三个'))
 const t={item,seed:1},p=open(t)
 p.click('begin');p.submit('机智勇敢，不畏强权');await Promise.resolve()
 assert.ok(!p.cleared());assert.ok(t.missed)
 p.submit(item.answer);p.submit('机智勇敢，不畏强权，顾全大菊');await Promise.resolve()
 assert.ok(!p.cleared());assert.ok(p.progress[item.key].retry)
 p.submit(item.answer);await p.pending
 assert.equal(p.progress[item.key].wins,1)
 const b=open(t,true,p.progress)
 b.submit('');b.submit('顾全大局');await Promise.resolve();assert.ok(!b.cleared())
 b.submit(item.answer);await b.pending
 assert.equal(p.progress[item.key].wins,1);assert.equal(p.progress[item.key].retry,false)
})
test('3D 母题：例题、两轮变式及首领题均换数，两步都对才充能',async()=>{
 for(let i=1;i<=8;i++)for(const t of plan(bank('math',i),{})){
   const p=open(t);p.click('begin')
   assert.equal(new Set([0,1,2,3].map(r=>question(t,r).q)).size,4)
   for(const r of [1,2]){
     const [x,y]=question(t,r).answers
     p.submit(x+1,y);await Promise.resolve();assert.ok(!p.cleared())
     p.submit(x,y)
   }
   await p.pending
   const b=open(t,true);b.submit(...question(t,3).answers);await b.pending
 }
})
