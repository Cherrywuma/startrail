const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs')
const {matches,listenOnce}=require('../world/supply.js')
const root=require('node:path').join(__dirname,'..')
test('口述需实质内容，允许近义，不接受漏点、否定和倒序',()=>{
 const t={parts:[['热心助人'],['舍己为人']]}
 for(const s of ['', '。','不知道','很热心','不热心助人也不舍己为人','热心助人'])assert(!matches(t,s))
 assert(matches(t,'他喜欢帮助别人，愿意牺牲自己。'))
 assert(!matches({...t,ordered:true},'舍己为人热心助人'))
 const e={en:true,answer:'She likes swimming.'}
 assert(matches(e,'she likes swimming'))
 for(const s of ['She like swimming','she dislikes swimming','swimming',''])assert(!matches(e,s))
})
test('模拟设备的静音、拒绝、临时结果和迟到回调不能通过',async()=>{
 global.window={}
 try{
 for(const value of ['','yes',null,undefined]){
  window.SpeechRecognition=class{
   start(){if(value==null)this.onerror();const a=[{transcript:value??'late'}];a.isFinal=value!==undefined;this.onresult({results:[a]});this.onend()}
   abort(){}
  }
  assert.equal(await listenOnce('en-US',new AbortController().signal),value||'')
 }
 }finally{delete global.window}
})
for(const grade of ['2a','5a'])test(grade+' 补给全册，语英四选一说，数学五选',()=>{
 const script=`
 global.window=global;global.location={search:'?g='+process.argv[1]};global.localStorage={};global.COURSES=[];global.QuestData={}
 const fs=require('fs'),assert=require('node:assert/strict')
 for(const [,path] of fs.readFileSync('world/index.html','utf8').matchAll(/src="\\.\\.\\/((?:content|dictation)\\/[^"?]+)/g))
  if(fs.existsSync(path))(0,eval)(fs.readFileSync(path,'utf8'))
 const {LV}=require('./world/levels.js'),{inventory}=require('./world/soul-curriculum.js')
 const {batch,oralTask,matches}=require('./world/supply.js')
 let units=0
 for(const l of LV.filter(x=>!x.fin)){
  units++
  const a=inventory(l)
  for(let n=0;n<12;n++){
   const list=batch(a,l.sub,n)
   assert.equal(list.length,l.sub==='math'?5:4)
   assert.equal(new Set(list.map(x=>x.id)).size,list.length)
   if(l.sub!=='math'){
    const t=oralTask(a,l.sub,n)
    assert(matches(t,t.answer),t.prompt)
    assert(!matches(t,''))
   }
  }
 }
 assert.equal(units,process.argv[1]==='2a'?23:25)
 `
 require('node:child_process').execFileSync(process.execPath,['-e',script,grade],{cwd:root})
})
test('模拟同一战场错题后移，口述中断保留四题，不发物资，再次答对恢复',async()=>{
 const src=fs.readFileSync(root+'/world/main.js','utf8')
 const noop=()=>{},calls=[]
 const env={P:{x:4,z:-13,hp:40,max:100,ammo:0},I:{},J:{},fb:{classList:{remove:noop}},S:{freeze:noop,get:noop},
  panel:noop,hush:noop,inventory:noop,keepRun:noop,note:noop,toast:noop,hud:noop,goal:noop,$:()=>({}),lv:{sub:'zh'},isResting:()=>false,zi:1,
  station:{todo:[0,1,2,3],seed:0,done:-1},batch:()=>[0,1,2,3],choose:async x=>{calls.push(x);return {right:calls.length!==1}},
  oralTask:noop,voicePanel:async()=>false,soulReady:()=>({}),unlockSoulGuard:async()=>env.opened=true,soul:{}}
 require('node:vm').runInNewContext(src.slice(src.indexOf('async function supplyRound'),src.indexOf('async function openSoul')),env)
 await env.supplyRound()
 assert.deepEqual(calls,[0,1,2,3,0])
 assert.equal(env.station.todo.length,0);assert.equal(env.P.ammo,0);assert(!env.opened)
 env.voicePanel=async()=>true
 await env.supplyRound()
 assert.equal(calls.length,5);assert(env.opened);assert.equal(env.station.done,1)
 assert.equal(env.P.ammo,280);assert.equal(env.P.hp,100);assert.equal(env.P.x,4);assert.equal(env.P.z,-13)
 assert.equal(env.mode,'play')
})
test('口述面板两次漏点后逐项复述，静音不会补齐最后一个要点',async()=>{
 const {voicePanel}=require('../world/supply.js')
 const answers=['热心助人','热心助人','乐于助人','','牺牲自己']
 const buttons=[{},{},{nextElementSibling:{replaceChildren(){}}},{}],msg={}
 global.document={hidden:false}
 global.window={SpeechRecognition:class{
  start(){const row=[{transcript:answers.shift()}];row.isFinal=true;this.onresult({results:[row]})}
  abort(){}
 }}
 try{
  const result=voicePanel({querySelectorAll:()=>buttons,querySelector:()=>msg},
    {prompt:'人物品质',parts:[['热心助人'],['舍己为人']],answer:'热心助人、舍己为人'},()=>false)
  for(let i=0;i<4;i++)await buttons[0].onclick()
  assert.match(msg.textContent,/未听清/)
  await buttons[0].onclick();assert.equal(await result,true)
 }finally{buttons[3].onclick();delete global.window;delete global.document}
})
