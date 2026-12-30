// Real Chromium rendering and UI interaction; only microphone callbacks are simulated.
// Run from the repo with a local HTTP server; never use production or child data.
const {chromium}=require('playwright'), a=require('node:assert/strict')
const base=process.env.BASE_URL||'http://127.0.0.1:8877'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 try{
 for(const g of ['2','5'])for(const sub of ['zh','math','en']){
  const p=await b.newPage({viewport:g==='2'?{width:390,height:844}:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1})
  const errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
   for(const k of ['world.v1','world.g2a.v1'])if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({seen:{pro:1,tip:1,sq:1},music:0,voiceGuide:false}))
   window.__testSpeech=[]
   window.SpeechRecognition=class {start(){let v=window.__testSpeech.shift();queueMicrotask(()=>{if(!v){this.onend?.();return}const row=[{transcript:v.text}];row.isFinal=v.final;this.onresult?.({results:[row]});this.onend?.()})}abort(){}}
  })
  await p.goto(base+'/');await p.locator('[data-route="'+g+'"]').click();await p.locator('[data-route="'+sub+'"]').click()
  await p.locator('#supplyGo').waitFor({timeout:45000})
  a.equal(await p.locator('#supplyUnit option').count(),sub==='zh'?9:sub==='en'?8:g==='2'?6:8,'all unit entries visible')
  const id=await p.locator('#supplyUnit').inputValue(),key=(g==='2'?'world.g2a.run':'world.run')+'.supply.'+id
  await p.locator('#supplyGo').click()
  await p.waitForFunction(()=>window.__w?.mode==='play',null,{timeout:90000})
  const original=await p.evaluate(()=>{__w.P.hp=40;return {x:__w.P.x,z:__w.P.z,ammo:__w.P.ammo,hp:__w.P.hp}})
  a.equal(await p.locator('#soulGuide').isVisible(),true)
  await p.locator('#soulGuide').click();await p.locator('[data-supply-plan=basic]').click()
  const count=sub==='math'?5:4
  let repeats=[]
  for(let i=0;i<count+1;i++){
   await p.locator('#pan.on [data-o]:not([disabled])').first().waitFor({timeout:30000})
   const q=await p.evaluate(()=>({id:__w.cur.id,ok:__w.cur.ch.L.findIndex(o=>o.ok),bad:__w.cur.ch.L.findIndex(o=>!o.ok)}))
   repeats.push(q.id)
   await p.locator('[data-o="'+(i===0?q.bad:q.ok)+'"]').click()
   if(i===0){await p.locator('#pan #nx').waitFor();a.ok(await p.locator('#pan .why').isVisible());await p.locator('#pan #nx').click()}
  }
  a.equal(repeats.at(-1),repeats[0],'wrong question revisited')
  if(sub!=='math'){
   const mic=p.getByRole('button',{name:'按下后说话'})
   await mic.waitFor({timeout:30000})
   const task=await p.evaluate(async key=>{const {inventory}=await import('./soul-curriculum.js?v=soul2');const {oralTask}=await import('./supply.js?v=supply3');return oralTask(inventory(__w.lv),__w.lv.sub,JSON.parse(localStorage.getItem(key)).station.seed)},key)
   await mic.click();await p.getByText(/未听清/).waitFor()
   let s=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).station,key)
   a.equal(s.todo.length,0);a.equal(s.done,-1);a.equal(await p.evaluate(()=>__w.P.ammo),original.ammo);a.equal(await p.evaluate(()=>__w.P.hp),original.hp)
   await p.getByRole('button',{name:'重新回答'}).click();await p.getByText(/未听清/).waitFor()
   await p.getByRole('button',{name:'暂回现场 · 不领取'}).click()
   await p.waitForFunction(()=>__w.mode==='play')
   await p.locator('#soulGuide').click();await mic.waitFor({timeout:30000})
   await p.evaluate(text=>__testSpeech.push({text,final:false}),task.answer);await mic.click();await p.getByText(/未听清/).waitFor()
   await p.evaluate(text=>__testSpeech.push({text,final:true}),task.answer);await p.getByRole('button',{name:'重新回答'}).click()
  }
  await p.waitForFunction(()=>__w.mode==='play'&&__w.P.ammo>=280,null,{timeout:30000})
  const after=await p.evaluate(key=>({x:__w.P.x,z:__w.P.z,ammo:__w.P.ammo,s:JSON.parse(localStorage.getItem(key)).station}),key)
  a.equal(after.s.done,0);a.equal(after.s.todo.length,count);a.ok(Math.hypot(after.x-original.x,after.z-original.z)<1.2)
  a.equal(await p.evaluate(g=>localStorage.getItem(g==='2'?'world.g2a.run':'world.run'),g),null)
  a.deepEqual(errors,[])
  console.log(g+'a '+sub+' '+id+': wrong retry, complete supply, same position'+(sub==='math'?'':', silent/interim recognition denied, final accepted'),JSON.stringify(after))
  await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
