// Isolated browser checkpoint test. No real microphone or personal saves are used.
// The rest clock is accelerated only in this test page; game constants are untouched.
const {chromium}=require('playwright'), a=require('node:assert/strict')
const base=process.env.BASE_URL||'http://127.0.0.1:8877'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  const k='world.v1';if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({seen:{pro:1,tip:1,sq:1},music:0,voiceGuide:false}))
  if(!localStorage.getItem('world.run'))localStorage.setItem('world.run',JSON.stringify({id:'zh2',zi:1,d:0,v:2}))
  window.__testSpeech=[]
  window.SpeechRecognition=class {start(){let v=window.__testSpeech.shift();queueMicrotask(()=>{if(!v){this.onend?.();return}const row=[{transcript:v}];row.isFinal=true;this.onresult?.({results:[row]});this.onend?.()})}abort(){}}
 })
 const key='world.run.supply.zh1'
 const state=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key))?.station,key)
 const waitPlay=()=>p.waitForFunction(()=>window.__w?.mode==='play',null,{timeout:90000})
 const pick=async()=>{await p.locator('#pan.on [data-o]:not([disabled])').first().waitFor({timeout:30000});const idx=await p.evaluate(()=>__w.cur.ch.L.findIndex(o=>o.ok));await p.locator('[data-o="'+idx+'"]').click()}
 await p.goto(base+'/world/?g=5a#zh');await p.locator('#supplyGo').waitFor({timeout:45000});await p.locator('#supplyUnit').selectOption('zh1');await p.locator('#supplyGo').click();await waitPlay()
 // Exercise the actual game encounter trigger. Relocate only to shorten the empty walk.
 await p.evaluate(()=>{const w=__w;for(const o of w.barriers){o.dead=true;w.W.scene.remove(o.g)}w.P.z=-24;w.P.x=w.W.pathX(-24);w.P.y=w.W.height(w.P.x,w.P.z)})
 await p.waitForFunction(()=>__w.fight&&__w.F.foes.some(f=>f.sh&&f.strikeNeed>0&&f.rise>.8),null,{timeout:40000})
 await p.evaluate(()=>{const w=__w,f=w.F.foes.find(f=>f.sh&&f.strikeNeed>0),pos=f.g.position;w.P.z=pos.z+6;w.P.x=w.W.pathX(w.P.z);w.P.y=w.W.height(w.P.x,w.P.z);w.P.yaw=Math.atan2(w.P.x-pos.x,w.P.z-pos.z);w.P.pitch=0})
 await p.keyboard.down('Space');try{await p.waitForFunction(()=>!!__w.soulReady,null,{timeout:30000})}finally{await p.keyboard.up('Space')}
 a.ok(await p.locator('#load').isVisible());const z=await p.evaluate(()=>__w.P.z)
 await p.locator('#load').click();await p.locator('[data-supply-plan=basic]').click();await pick();await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).station.todo.length===3,key)
 await p.locator('#supplyLeave').click();await waitPlay();a.equal((await state()).todo.length,3);a.equal((await state()).done,-1)
 a.ok(await p.evaluate(()=>!!__w.soulReady));a.ok(Math.abs(await p.evaluate(()=>__w.P.z)-z)<1.4)
 // Pause/reload returns to the selected supply unit, not the old adventure detail.
 await p.evaluate(()=>{__w.P.hp=42;__w.P.ult=27});await p.locator('#ps').click();await p.locator('#hm').click();await p.locator('#supplyGo').waitFor({timeout:45000});a.equal(await p.locator('#supplyUnit').inputValue(),'zh1')
 a.match(await p.locator('#supplyUnit option:checked').textContent(),/可继续/)
 await p.locator('#supplyGo').click();await waitPlay();a.equal((await state()).todo.length,3);a.equal(await p.evaluate(()=>__w.P.hp),42);a.equal(await p.evaluate(()=>__w.P.ult),27)
 a.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('world.run')).id),'zh2')
 await p.locator('#soulGuide').click();await p.locator('#pan.on [data-o]').first().waitFor()
 // Fire the existing cross-tab rest lock path with a short synthetic deadline.
 await p.evaluate(()=>{const key='world.rest.v1',value=JSON.stringify({usedMs:1200000,lockUntil:Date.now()+2500,lastAt:Date.now()});localStorage.setItem(key,value);dispatchEvent(new StorageEvent('storage',{key,newValue:value,storageArea:localStorage}))})
 await p.locator('#rest-lock').waitFor();await p.waitForFunction(()=>!document.querySelector('#pan').classList.contains('on'))
 a.equal((await state()).todo.length,3);a.equal((await state()).done,-1)
 await p.locator('#rest-lock').waitFor({state:'detached',timeout:10000});await waitPlay()
 await p.locator('#soulGuide').click();for(let i=0;i<3;i++)await pick()
 const mic=p.getByRole('button',{name:'按下后说话'});await mic.waitFor({timeout:30000});a.equal((await state()).todo.length,0)
 await p.evaluate(()=>{const key='world.rest.v1',value=JSON.stringify({usedMs:1200000,lockUntil:Date.now()+2500,lastAt:Date.now()});localStorage.setItem(key,value);dispatchEvent(new StorageEvent('storage',{key,newValue:value,storageArea:localStorage}))})
 await p.locator('#rest-lock').waitFor();await p.waitForFunction(()=>!document.querySelector('#pan').classList.contains('on'))
 a.equal((await state()).done,-1);a.equal((await state()).todo.length,0)
 await p.locator('#rest-lock').waitFor({state:'detached',timeout:10000});await waitPlay();await p.setViewportSize({width:390,height:844})
 await p.locator('#soulGuide').click();await mic.waitFor()
 const answer=await p.evaluate(async key=>{const {inventory}=await import('./soul-curriculum.js?v=soul2');const {oralTask}=await import('./supply.js?v=supply3');return oralTask(inventory(__w.lv),__w.lv.sub,JSON.parse(localStorage.getItem(key)).station.seed).answer},key)
 await p.evaluate(answer=>__testSpeech.push(answer),answer);await mic.click()
 await p.waitForFunction(()=>__w.mode==='play'&&__w.P.ammo>=280,null,{timeout:30000});a.equal((await state()).done,0)
 const saved=await p.evaluate(()=>({old:JSON.parse(localStorage.getItem('world.run')),archive:__w.save.soulCurriculum.zh1}))
 a.equal(saved.old.id,'zh2');a.ok(Object.values(saved.archive).some(x=>x.methods?.oral===1))
 a.deepEqual(errors,[]);console.log('ACTUAL original encounter and held attack, mandatory shield, exit and resume, choice/voice rest cancellation, portrait return, old run unchanged, oral archive: OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
