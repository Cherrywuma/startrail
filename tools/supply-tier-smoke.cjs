// Verify tiered rewards and protected oral gate in real Chromium UI, using simulated speech.
const {chromium}=require('playwright'),a=require('node:assert/strict')
const base=process.env.BASE_URL||'http://127.0.0.1:8877'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  for(const k of ['world.v1','world.g2a.v1'])if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({seen:{pro:1,tip:1,sq:1},music:0,voiceGuide:false}))
  window.__answers=[];window.SpeechRecognition=class {start(){const t=__answers.shift(),r=[{transcript:t||''}];r.isFinal=true;queueMicrotask(()=>this.onresult?.({results:[r]}))}abort(){}}
 })
 const waitPlay=()=>p.waitForFunction(()=>window.__w?.mode==='play',null,{timeout:60000})
 async function enter(g,sub,id){
  await p.goto(base+'/world/?g='+g+'a#'+sub);await p.locator('#supplyGo').waitFor({timeout:45000});await p.locator('#supplyUnit').selectOption(id);await p.locator('#supplyGo').click();await waitPlay()
 }
 async function answer(n){
  let count=0
  for(let i=0;i<n;i++){
   await p.waitForFunction(()=>{const pan=document.querySelector('#pan.on');return pan&&(['[data-o]:not([disabled])','[data-k]:not([disabled])','[data-t]:not([disabled])'].some(s=>pan.querySelector(s)))},null,{timeout:30000})
   const x=await p.evaluate(()=>__w.cur);a.ok(x)
   if(x.ch.w==='pick')await p.locator('[data-o="'+x.ch.L.findIndex(o=>o.ok)+'"]').click()
   else if(x.ch.w==='multi'){for(const [i,o] of x.ch.L.entries())if(o.ok)await p.locator('[data-o="'+i+'"]').click();await p.locator('#pan #ok').click()}
   else if(x.ch.w==='num'){count++;for(const c of String(x.ans))await p.locator('[data-k="'+c+'"]').click();await p.locator('#pan #ok').click()}
   else if(x.ch.w==='tile'){let avail=x.ch.T.map((_,i)=>i);for(const t of (x.ch.sep?x.t.split(x.ch.sep):[...x.t])){let i=avail.findIndex(k=>x.ch.T[k]===t);await p.locator('[data-t="'+avail.splice(i,1)[0]+'"]').click()}await p.locator('#pan #ok').click()}
   else throw Error('unexpected '+x.ch.w)
   // The test waits for the full correct feedback, including UI transition.
   await p.waitForTimeout(730)
  }
  return count
 }
 await enter('2','math','m4') // formerly only basic tier; now uses same-unit variants
 const k='world.g2a.run.supply.m4'
 await p.locator('#soulGuide').click();const available=await p.locator('[data-supply-plan]').count();a.equal(available,3)
 await p.locator('[data-supply-plan=defense]').click();await answer(8);await waitPlay()
 a.equal(await p.evaluate(()=>__w.P.ammo),280)
 const def=await p.evaluate(()=>__w.PK.w);a.ok(def>=3)
 await p.locator('#soulGuide').click();await p.locator('[data-supply-plan=arsenal]').click()
 await answer(2);await p.locator('#supplyLeave').click();await waitPlay()
 let state=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).station,k)
 a.equal(state.plan,'arsenal');a.equal(state.active,true);a.equal(state.todo.length,8)
 await p.locator('#soulGuide').click();a.equal(await p.locator('[data-supply-plan]').count(),0);const nums=await answer(8)
 await waitPlay();a.ok(nums>=1,'math advanced tier exercises number keypad');a.equal(await p.evaluate(()=>__w.P.ammo),420);a.ok(await p.evaluate(()=>__w.P.own.includes('shot')))
 console.log('2a math m4: 8-item defense, 10-item arsenal, partial round resume, 420 ammo, old weapon unlock; numeric interactions '+nums)
 await p.setViewportSize({width:390,height:844});await enter('5','zh','zh5')
 const key='world.run.supply.zh5'
 await p.locator('#soulGuide').click();await p.locator('[data-supply-plan=defense]').click();await answer(7)
 const mic=p.getByRole('button',{name:'按下后说话'});await mic.waitFor();a.match(await p.locator('#pan .tt').textContent(),/8 \/ 8/)
 await mic.click();await p.getByText(/未听清/).waitFor();a.equal(await p.evaluate(()=>__w.P.ammo),90)
 const t=await p.evaluate(async key=>{const {inventory}=await import('./soul-curriculum.js?v=soul2');const {oralTask}=await import('./supply.js?v=supply3');return oralTask(inventory(__w.lv),__w.lv.sub,JSON.parse(localStorage.getItem(key)).station.seed)},key)
 await p.evaluate(t=>__answers.push(t),t.answer);await p.getByRole('button',{name:'重新回答'}).click();await waitPlay();a.equal(await p.evaluate(()=>__w.P.ammo),280);a.ok(await p.evaluate(()=>__w.PK.w>=3))
 a.deepEqual(errors,[]);console.log('5a zh5: 7 choices + mandatory oral, silence denied, correct recognition grants defense; no page errors')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
