// English review of a whole volume. It owns no sentences: every line, word and question comes from
// the eight units, so all of them already have a recorded voice. Two units make a stage, the boss takes all eight.
(() => {
'use strict'
function review({id,term,edition,list}){
const units=window.COURSES.filter(u=>u.subject==='英语'&&u.term===term).sort((a,b)=>a.unit-b.unit)
const unitOf=n=>units.find(u=>u.unit===n)
const pages=[],bank={},meaning={},owner={},questions={},seen={}
for(const u of units){
  const d=window.QuestData[u.id]
  for(const s of d.stages)pages.push({...s,unit:u.unit,uid:u.id})
  for(const w of Object.keys(d.bank)){seen[w]=(seen[w]||0)+1;bank[w]=d.bank[w];meaning[w]=d.meaning[w];owner[w]=u.id}
  questions[u.unit]=u.stages.flatMap(s=>[...s.questions,...s.variants||[]])
}
// "or", "then" and "listen" mean different things in different units, so they are left to their own unit.
const words=n=>Object.keys(bank).filter(w=>seen[w]===1&&owner[w]===unitOf(n).id)
// The unit that a saved mistake belongs to.
const home=key=>{
  const kind=key[0],rest=key.slice(2)
  if('lht'.includes(kind))return pages.find(s=>s.page===Number(rest.split(':')[0]))?.uid
  if(kind==='q')return units.find(u=>questions[u.unit].some(q=>q.id===rest))?.id
  return owner[rest]
}
window.QuestData[id]={review:true,bank,meaning,pages,words,questions,home,
  stages:list.map(([title,label,from])=>({page:label,title,tip:from.map(n=>unitOf(n).title).join(' · '),units:from,words:[],lines:[]}))}
window.COURSES.push({id,theme:'aurora',tint:'sunset',grade:5,term,subject:'英语',unit:9,title:'综合复习',edition,realm:'星辰王座',requires:[],
  guide:[['怎么复习','每一关复习两个单元。单词、对话、翻译都会考，错过的会先出现。'],['开口','先听对方说，再接下一句。忘了也别停，第二次会给你看整句。'],...units.map(u=>['Unit '+u.unit,u.title])],
  skills:['听','说','读'],vocab:[],
  stages:['drake','mage','golem','griffin','boss'].map((kind,i)=>({id:(term==='下册'?'br':'r')+(i+1),name:list[i]?.[0]||'全册大考',kind,enemy:'',rule:'',loot:['blade','cloak','ring','scarlet','violet'][i],questions:[]}))})
}
review({id:'yl-2026-5a-9',term:'上册',edition:'译林版 · 2026 秋',list:[
  ['习惯与心情','Unit 1–2',[1,2]],['爱好与安全','Unit 3–4',[3,4]],
  ['周末与相处','Unit 5–6',[5,6]],['购物与节日','Unit 7–8',[7,8]]]})
review({id:'yl-old-5b-9',term:'下册',edition:'译林版 · 旧版',list:[
  ['童话与上学路','Unit 1–2',[1,2]],['问路与看病','Unit 3–4',[3,4]],
  ['家务与厨房','Unit 5–6',[5,6]],['节日与生日','Unit 7–8',[7,8]]]})
})()
