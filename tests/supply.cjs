const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs')
const {matches,listenOnce,untilAbort,SUPPLY_PLANS}=require('../world/supply.js')
const root=require('node:path').join(__dirname,'..')
test('口述需实质内容，允许近义，不接受漏点、否定和倒序',()=>{
 const t={parts:[['热心助人'],['舍己为人']]}
 for(const s of ['', '。','不知道','很热心','不热心助人也不舍己为人','热心助人'])assert(!matches(t,s))
 assert(matches(t,'他喜欢帮助别人，愿意牺牲自己。'));assert(matches(t,'他为了救乡亲们，自己变成了石头。'));assert(!matches(t,'他没有为了救乡亲们自己变成石头。'))
 assert(!matches({...t,ordered:true},'舍己为人热心助人'))
 const e={en:true,answer:'She likes swimming.'}
 assert(matches(e,'she likes swimming'));assert(matches({en:true,answer:"She doesn't like swimming"},'she does not like swimming'));assert(!matches({en:true,answer:'It is a dog'},'its a dog'));assert(matches({en:true,answer:'I like swimming'},'I love swimming'));assert(!matches(e,'she love swimming'))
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
 const {batch,oralTask,matches,plansFor}=require('./world/supply.js')
 let units=0
 for(const l of LV.filter(x=>!x.fin)){
  units++
  const a=inventory(l)
  for(let n=0;n<60;n++){
   const list=batch(a,l.sub,n)
   const plans=plansFor(a,l.sub,n);assert.equal(plans.length,3,'三个档位均应保留：'+l.id)
   for(const plan of plans){const advanced=batch(a,l.sub,n,plan.total);assert.equal(advanced.length,plan.total-(l.sub==='math'?0:1));assert.equal(new Set(advanced.map(x=>x.id)).size,advanced.length)}
   assert.equal(list.length,l.sub==='math'?5:4)
   assert.equal(new Set(list.map(x=>x.id)).size,list.length);assert(list.every(x=>x.supplyKey))
   if(l.sub!=='math'){
    const t=oralTask(a,l.sub,n)
    assert(matches(t,t.answer),t.prompt)
    assert(!matches(t,''));assert(t.key,'每个口述任务保留知识档案键')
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
  station:{todo:[0,1,2,3],seed:0,done:-1,active:true,plan:'basic'},SUPPLY_PLANS,batch:()=>[0,1,2,3],AbortController,setInterval,clearInterval,document:{hidden:false,addEventListener:noop,removeEventListener:noop},recordStudy:noop,keep:noop,soulRecords:{},choose:async x=>{calls.push(x);return {right:calls.length!==1}},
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

test('选择补给等待可取消：退出、休息、切后台不会把迟到点击算成答题',async()=>{
 const ctl=new AbortController();let submit
 const pending=untilAbort(ctl.signal,finish=>{submit=finish})
 ctl.abort();submit(true);assert.equal(await pending,null)
 assert.equal(await untilAbort(ctl.signal,()=>assert.fail('already aborted')),null)
 assert.equal(await untilAbort(undefined,finish=>finish(false)),false)
})
test('模拟补给中途离开，只保留已完成槽，休息期间不会领取物资',async()=>{
 const src=fs.readFileSync(root+'/world/main.js','utf8'),noop=()=>{},calls=[]
 const env={P:{x:4,z:-13,hp:40,max:100,ammo:20},I:{},J:{},fb:{classList:{remove:noop}},S:{freeze:noop,get:noop},
  panel:noop,hush:noop,inventory:noop,keepRun:noop,note:noop,toast:noop,hud:noop,goal:noop,$:()=>({}),lv:{sub:'math'},isResting:()=>false,zi:0,
  station:{todo:[0,1,2,3,4],seed:0,done:-1,active:true,plan:'basic'},SUPPLY_PLANS,batch:()=>[0,1,2,3,4],AbortController,setInterval,clearInterval,
  document:{hidden:false,addEventListener:noop,removeEventListener:noop},recordStudy:noop,keep:noop,soulRecords:{},
  choose:async (x,i,n,t,h,opts)=>{calls.push(x);if(calls.length===2){opts.leave();return null}return {right:true}},
  soulReady:()=>null,soul:{}}
 require('node:vm').runInNewContext(src.slice(src.indexOf('async function supplyRound'),src.indexOf('async function openSoul')),env)
 await env.supplyRound();assert.deepEqual(calls,[0,1]);assert.deepEqual(env.station.todo,[1,2,3,4]);assert.equal(env.P.ammo,20)
 env.choose=async x=>{calls.push(x);if(x===4)env.isResting=()=>true;return {right:true}}
 await env.supplyRound();assert.deepEqual(env.station.todo,[4]);assert.equal(env.station.done,-1)
 env.isResting=()=>false;env.choose=async()=>({right:true});await env.supplyRound();assert.equal(env.station.done,0);assert.equal(env.P.ammo,280)
})
test('无语音、临时文字不能开启家长复核或计作错误',async()=>{
 const {voicePanel}=require('../world/supply.js'),attempts=[]
 const buttons=[{},{},{hidden:true,nextElementSibling:{replaceChildren(){}}},{}],msg={}
 global.document={hidden:false}
 let i=0
 global.window={MediaRecorder:class{},SpeechRecognition:class{
  start(){const row=[{transcript:i++===0?'错词':''}];row.isFinal=true;this.onresult({results:[row]})}
  abort(){}
 }}
 try{
  const result=voicePanel({querySelectorAll:()=>buttons,querySelector:()=>msg},{en:true,prompt:'英语',answer:'apple'},()=>false,r=>attempts.push(r))
  for(let n=0;n<5;n++)await buttons[0].onclick()
  assert.equal(attempts.length,1);assert.equal(buttons[2].hidden,true)
  buttons[3].onclick();assert.equal(await result,false)
 }finally{buttons[3].onclick();delete global.window;delete global.document}
})

test('识别权限拒绝、网络故障和设备缺失均不能授予口述通过',async()=>{
 global.window={}
 try{
  for(const error of ['not-allowed','network','audio-capture']){
   window.SpeechRecognition=class{start(){this.onerror({error})}abort(){}}
   let reason;const result=await listenOnce('zh-CN',new AbortController().signal,s=>reason=s)
   assert.equal(result,'');assert.equal(reason,error)
  }
 }finally{delete global.window}
})

test('分档补给选择显示实际题量，终止后迟到点击不会进入高级档',async()=>{
 const {chooseSupplyPlan,plansFor,batch}=require('../world/supply.js')
 const entries=Array.from({length:10},(_,i)=>({mode:'bank',key:'k'+i,get:()=>({id:'q'+i,ch:{w:'pick',L:[{ok:true},{ok:false}]}})}))
 assert.deepEqual(plansFor(entries,'math',0).map(x=>x.total),[5,8,10])
 assert.deepEqual(plansFor(entries.slice(0,6),'math',0).map(x=>x.total),[5]);const num={mode:'bank',key:'num',get:()=>({id:'n',ans:4,ch:{w:'num'}})};assert(batch([...entries,num],'math',0,8).some(x=>x.ch.w==='num'))
 assert.equal(batch(entries,'en',0,10).length,9)
 const buttons=SUPPLY_PLANS.map(p=>({dataset:{supplyPlan:p.id}})),leave={}
 const box={querySelectorAll:()=>buttons,querySelector:()=>leave}
 let ctl=new AbortController(),out=chooseSupplyPlan(box,SUPPLY_PLANS,'zh',ctl.signal,()=>ctl.abort())
 assert.match(box.innerHTML,/最后一道须亲口回答/)
 buttons[2].onclick();assert.equal((await out).id,'arsenal')
 ctl=new AbortController();out=chooseSupplyPlan(box,SUPPLY_PLANS,'math',ctl.signal,()=>ctl.abort())
 leave.onclick();buttons[2].onclick();assert.equal(await out,null)
})
