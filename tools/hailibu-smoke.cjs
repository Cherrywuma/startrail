// Full story through its actual public entry, mobile-sized Chromium and original renderer.
// Tests manual walking, original firing, guided walking, escort movement and all interactions.
// Other approach positions are set beside the actual target to keep software-rendered CI quick.
const {chromium}=require('playwright'),a=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log('JS ERROR',e.message)});p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource')&&!/WebSocket connection to/.test(m.text()))errors.push(m.text())})
 const base=process.env.BASE_URL||'http://127.0.0.1:8871'
 await p.addInitScript(()=>{if(!localStorage.getItem('world.v1'))localStorage.setItem('world.v1',JSON.stringify({seen:{pro:1,zh3i:1,tip:1,sq:1},music:0,mic:false,gfx:0}));if(!localStorage.getItem('world.run'))localStorage.setItem('world.run',JSON.stringify({id:'zh1',zi:1,d:0,log:[],kills:3}))})
 await p.goto(base+'/world/?g=5a&v=hai1#hailibu');await p.locator('#haiStart').waitFor({timeout:30000})
 const old=await p.evaluate(()=>localStorage.getItem('world.run'))
 await p.locator('#haiStart').click()
 const waitAct=(stage,step)=>p.waitForFunction(([s,t])=>window.__w?.mode==='play'&&__w.hailibu?.stage===s&&(!t||__w.hailibu.step===t),[stage,step],{timeout:55000})
 const state=()=>p.evaluate(()=>({stage:__w.hailibu?.stage,step:__w.hailibu?.step,x:__w.P.x,z:__w.P.z,party:__w.hailibu?.party?.length,foes:__w.F.foes.length,ammo:__w.P.ammo}))
 async function approach(){
  if(await p.locator('#haiAction').isEnabled())return
  await p.evaluate(()=>{const w=__w,t=w.hailibu.target;w.P.x=t.x;w.P.z=t.z+1.2;w.P.jumpY=2.3;w.P.jumpVy=0;w.P.y=w.W.height(w.P.x,w.P.z)})
  try{await p.waitForFunction(()=>!document.querySelector('#haiAction').disabled,null,{timeout:15000})}catch(e){console.log('approach failed',await state(),await p.locator('#haiAction').textContent());throw e}
 }
 async function interact(){await approach();await p.locator('#haiAction').click()}
 async function answer(ids){await p.locator('[data-hai-q]').first().waitFor({timeout:15000});for(const i of ids)await p.locator('[data-hai-q="'+i+'"]').click();await p.locator('#haiQSend').click()}
 await waitAct(0,'meet');a.ok(await p.locator('#haiHud').isVisible());a.ok(await p.evaluate(()=>__w.avatar?.g.visible));console.log('act1 start',await state())
 const start=(await state()).z;await p.keyboard.down('KeyW');await p.waitForTimeout(700);await p.keyboard.up('KeyW');a.ok((await state()).z<start)
 await p.locator('#haiGuide').click();await p.waitForFunction(()=>__w.P.z<-2,null,{timeout:20000});await interact();await waitAct(0,'rescue')
 // Actual original fire control while a story enemy is present.
 const ammo=(await state()).ammo;console.log('rescue state',await state());await p.keyboard.down('Space');await p.waitForFunction(n=>__w.P.ammo<n,ammo,{timeout:12000});await p.keyboard.up('Space');console.log('fired',await state())
 await p.screenshot({path:'/tmp/hai-forest.png'});await interact();await waitAct(0,'palace');console.log('snake rescued',await state())
 await interact();await waitAct(1,'king');console.log('act2 palace',await state());await interact();await waitAct(1,'oath');await interact()
 await answer([0,1,2]);a.ok(await p.locator('#haiRetry').isVisible());await p.locator('#haiRetry').click();await answer([0,2,3]);await waitAct(1,'gem');await p.screenshot({path:'/tmp/hai-palace.png'})
 await interact();await waitAct(1,'leave');await interact();await waitAct(2,'bird1');console.log('act3 birds',await state())
 await interact();await waitAct(2,'bird2');await interact();await waitAct(2,'route')
 // Choose the visibly separate right-hand, noncombat detour.
 await p.evaluate(()=>{const w=__w;w.P.z=-35.8;w.P.x=w.W.pathX(-36)+1.6;w.P.y=w.W.height(w.P.x,w.P.z)})
 await p.waitForFunction(()=>document.querySelector('#haiAction')?.textContent.includes('绕道')&&!document.querySelector('#haiAction').disabled,null,{timeout:10000})
 await p.locator('#haiAction').click();await waitAct(2,'village');await interact()
 await p.setViewportSize({width:390,height:844});await waitAct(3,'villagers');console.log('act4 village',await state())
 await interact();await waitAct(3,'persuade');await interact();await answer([0,1,2,3]);await waitAct(3,'stone')
 await interact();await waitAct(3,'escort');a.equal((await state()).party,3);await p.screenshot({path:'/tmp/hai-village.png'})
 // Walk the escort to high ground and wait until ALL villagers reach safety.
 await p.evaluate(()=>{const w=__w,t=w.hailibu.target;w.P.x=t.x;w.P.z=t.z+8;w.P.y=w.W.height(w.P.x,w.P.z)});await p.locator('#haiGuide').click();await p.waitForFunction(()=>__w.hailibu?.step==='review',{},{timeout:100000});await waitAct(3,'review');await p.screenshot({path:'/tmp/hai-escort.png'})
 await interact();await answer([0,1,2,3,4,5]);await answer([0,1]);await waitAct(3,'end');await interact()
 await p.locator('#haiReplay').waitFor({timeout:15000});a.match(await p.locator('.hai-finale').textContent(),/故事完结/);a.match(await p.locator('.hai-result').textContent(),/林间绕道/)
 a.equal(await p.evaluate(()=>localStorage.getItem('world.run')),old)
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('startrail.hailibu.5a.1')));a.ok(saved.completed);a.equal(saved.routes.return,'detour');a.equal(saved.results.oath.wrong,1);a.equal(Object.keys(saved.results).length,4)
 await p.screenshot({path:'/tmp/hai-finale.png'})
 await p.locator('#haiBack').click();a.ok(await p.locator('#go').isVisible());a.ok(await p.locator('.hai-entry').isVisible())
 a.deepEqual(errors,[]);console.log('Four distinct acts, original movement/fire, three knowledge moments, wrong/retry, real detour, NPC escort, complete story and untouched old run OK')
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
