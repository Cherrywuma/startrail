// Run from any directory: node tools/learning-coverage.mjs 2a|5a
// This is a source-inventory audit, not a proof of complete curriculum mastery.
import fs from 'node:fs'
import vm from 'node:vm'
const grade=process.argv[2]
if(!['2a','5a'].includes(grade))throw Error('Use 2a or 5a')
globalThis.window=globalThis;globalThis.location={search:'?g='+grade};globalThis.localStorage={getItem(){return null},setItem(){}};globalThis.COURSES=[];globalThis.QuestData={}
const root=new URL('../',import.meta.url)
for(const f of ['dictation/data.js','dictation/audio.js','dictation/more.js','content/math-kit.js','content/math-1.js','content/math-2.js','content/math-3.js','content/grade2-math.js'])vm.runInThisContext(fs.readFileSync(new URL(f,root),'utf8'),{filename:f})
const {expansion}=await import('../world/learning-expansion.js')
const {GRADE}=await import('../world/grades.js'),{route}=await import('../world/learning-rules.js'),{evidence,extras}=await import('../world/learning-bank.js')
for(const [sub,units] of Object.entries(GRADE.units))for(const u of units){
 const r=route(grade,sub,u),ex=extras(sub,u),ev=evidence(sub,u)
 const extraStory=expansion(grade,sub,u);const unique=new Set(ev.map(x=>x.id))
 console.log('| '+grade+' | '+({zh:'语文',math:'数学',en:'英语'}[sub])+' | '+u+' | '+r.name+' | '+r.tasks.length+'+'+ex.length+'+'+extraStory.length+' | '+unique.size+' | '+r.tasks.map(t=>t.title).join('、')+(ex.length?'；词汇/诗文展台':'')+'；新增：'+extraStory.map(t=>t.title).join('、')+' |')
}
