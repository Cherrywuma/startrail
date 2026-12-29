// Deterministic source and scheduling audit of each grade. Run: node tools/soul-audit.mjs 2a|5a
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const grade=process.argv[2];if(!['2a','5a'].includes(grade))throw Error('Use 2a or 5a')
globalThis.window=globalThis;globalThis.location={search:'?g='+grade};globalThis.localStorage={getItem(){return null},setItem(){}};globalThis.COURSES=[];globalThis.QuestData={}
const root=new URL('../',import.meta.url)
for(const f of ['dictation/data.js','dictation/audio.js','dictation/more.js','content/math-kit.js','content/math-1.js','content/math-2.js','content/math-3.js','content/grade2-math.js'])vm.runInThisContext(fs.readFileSync(new URL(f,root),'utf8'),{filename:f})
const {LV}=await import('../world/levels.js'),{inventory,selectEntry,stagePlan,challengeFor,recordStudy,stats}=await import('../world/soul-curriculum.js')
let total=0,eligible=0,review=0,focus=0
for(const l of LV.filter(x=>!x.fin)){
 const list=inventory(l),summary=stats(list)
 assert.equal(stagePlan(grade,l.sub,l.tier).length,3,l.id)
 assert.equal(new Set(list.map(e=>e.key)).size,list.length,l.id)
 assert.ok(summary.eligible>0,l.id)
 for(const e of list.filter(e=>e.mode!=='review')){
  const x=challengeFor(e,1);assert.ok(x,l.id+' '+e.key)
  if(e.mode==='bank')assert.ok(x.x.auto&&x.x.ch,l.id+' '+e.key)
 }
 const record={},seen=new Set()
 for(let i=0;i<summary.eligible;i++){
  // With no failures every scheduled item must be touched once; no random repetition.
  const x=selectEntry(list,{runTag:'audit',serial:i,zone:i%3,record,prefer:i%2?'bank':'focus',exclude:[...seen]})
  assert.ok(x,l.id);seen.add(x.key);recordStudy(record,x.key,{ok:true,submitted:true,assisted:false},'audit',i)
 }
 assert.equal(seen.size,summary.eligible)
 console.log('| '+grade+' | '+l.sub+' | '+l.tier+' | '+stagePlan(grade,l.sub,l.tier).join(' → ')+' | '+list.filter(e=>e.mode==='focus').length+' | '+summary.eligible+' | '+summary.review+' |')
 total+=summary.total;eligible+=summary.eligible;review+=summary.review;focus+=list.filter(e=>e.mode==='focus').length
}
console.error(JSON.stringify({grade,total,eligible,review,focus}))
const l=LV.find(x=>!x.fin),list=inventory(l),f=list.find(e=>e.mode!=='review'),other=list.find(e=>e.mode!=='review'&&e.key!==f.key)
const book={}
recordStudy(book,f.key,{ok:true,submitted:true},'r',0)
recordStudy(book,f.key,{ok:true,submitted:true},'r',1)
assert.equal(book[f.key].confirmed,1,'same immediate repeat never counts twice')
recordStudy(book,f.key,{ok:true,submitted:true},'r',3)
assert.equal(book[f.key].confirmed,2)
recordStudy(book,f.key,{ok:false,submitted:true},'r',4);assert.equal(book[f.key].confirmed,0)
const pending={[f.key]:{run:'r',due:7}}
assert.notEqual(selectEntry(list,{serial:5,runTag:'r',record:book,pending}).key,f.key)
assert.equal(selectEntry(list,{serial:7,runTag:'r',record:book,pending}).key,f.key)
assert.equal(selectEntry(list,{serial:0,runTag:'new',record:book,pending}).key,f.key)
