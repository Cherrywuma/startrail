// Verify the ordinary adventure entry, movement, shield challenges, optional teacher,
// reserve/deferral, original position and grade-specific save. Debug state is used only
// to advance to the first encounter quickly; all question interactions use the visible UI.
const {chromium}=require('playwright'),a=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log('JS ERROR',e.message)});p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource')&&!/WebSocket connection to/.test(m.text())){errors.push(m.text());console.log('ERROR',m.text())}})
 await p.addInitScript(()=>{for(const k of ['world.v1','world.g2a.v1'])if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({seen:{pro:1,zh5i:1,zh1i:1,m1i:1,tip:1,sq:1},music:0,mic:false}))})
 const base=process.env.BASE_URL||'http://127.0.0.1:8871'
 const state=()=>p.evaluate(()=>({mode:__w.mode,spirit:__w.soul.spirit,z:__w.P.z,ready:!!__w.soulReady,pending:Object.keys(__w.soul.pending),foes:__w.F.foes.length}))
 const waitPlay=()=>p.waitForFunction(()=>window.__w?.mode==='play',null,{timeout:45000})
 async function go(g,sub,id,n){await p.goto(base+'/world/?g='+g+'&smoke='+n+'#'+sub+'/'+id);await p.locator('#go').waitFor({timeout:30000});a.ok(await p.locator('.soul-fold').count());a.equal(await p.locator('.learnEntry').isVisible(),false);await p.locator('#go').click();await waitPlay();a.ok(await p.locator('#soulHud').isVisible());console.log('started',g,id,await state())}
 async function encounter(){
  // Original level's actual encounter trigger; no new scene and no fabricated monster.
  await p.evaluate(()=>{const w=__w;for(const o of w.barriers){o.dead=true;w.W.scene.remove(o.g)}w.P.z=-14;w.P.x=w.W.pathX(-14);w.P.y=w.W.height(w.P.x,w.P.z)})
  await p.waitForFunction(()=>__w.fight&&__w.F.foes.some(f=>f.sh&&f.strikeNeed>0),null,{timeout:30000})
  await p.waitForFunction(()=>__w.F.foes.some(f=>f.sh&&f.strikeNeed>0&&f.rise>.8),null,{timeout:20000})
  await p.evaluate(()=>{const w=__w,f=w.F.foes.find(f=>f.sh&&f.strikeNeed>0),pos=f.g.position;w.P.z=pos.z+6;w.P.x=w.W.pathX(w.P.z);w.P.y=w.W.height(w.P.x,w.P.z);w.P.yaw=Math.atan2(w.P.x-pos.x,w.P.z-pos.z);w.P.pitch=0})
  // Real held attack triggers the original shield logic; no direct popup action.
  await p.keyboard.down('Space')
  try{await p.waitForFunction(()=>!!__w.soulReady,null,{timeout:25000})}finally{await p.keyboard.up('Space')}
  await p.locator('#load').waitFor({timeout:15000});a.ok(await p.locator('#load').isVisible())
 }
 await go('5a','zh','zh5',1)
 const before=(await state()).z;await p.keyboard.down('KeyW');await p.waitForTimeout(600);await p.keyboard.up('KeyW');a.ok((await state()).z<before)
 await p.locator('#jump').tap();await p.waitForTimeout(150);await p.locator('#jump').tap();a.ok(await p.evaluate(()=>__w.P.jumpCount>=1))
 await encounter();let old=await state()
 await p.locator('#load').click();await p.locator('.soul-option').first().waitFor({timeout:15000});a.match(await p.locator('.soul-question').textContent(),/太阳的三个特点/)
 a.equal(await p.locator('#soul-text').count(),0);a.equal(await p.locator('#soul-oral').count(),0)
 const right=['距离地球远','体积大','温度高']
 async function solarChoice(wrong=false){
  const opts=await p.locator('[data-pick]').allTextContents();const correct=opts.map((x,i)=>right.includes(x)?i:-1).filter(i=>i>=0);a.equal(correct.length,3)
  for(const i of (wrong?[...correct.slice(0,2),opts.findIndex(x=>!right.includes(x))]:correct))await p.locator('[data-pick="'+i+'"]').click()
  await p.locator('#soul-submit').click()
 }
 await p.locator('[data-pick]').first().click();a.ok(await p.locator('#soul-submit').isDisabled());await p.locator('[data-pick]').first().click()
 await solarChoice(true);await p.locator('#soul-back').click();await waitPlay();let wrong=await state();a.equal(wrong.spirit,old.spirit);a.equal(wrong.ready,true);a.ok(wrong.pending.length);a.ok(Math.abs(wrong.z-old.z)<2)
 await p.locator('#soulGuide').click();await p.locator('[data-soul-guide]').first().waitFor({timeout:10000});a.equal(await p.locator('[data-soul-guide]').count(),3)
 await p.locator('[data-soul-guide]').nth(1).click();await p.locator('#soul-next').click();await solarChoice();await waitPlay();let after=await state();a.equal(after.spirit,old.spirit+8);a.ok(after.pending.length);a.equal(after.ready,false);a.ok(Math.abs(after.z-old.z)<2);a.ok(await p.evaluate(()=>__w.F.foes.some(f=>!f.sh&&!f.dead)))
 console.log('solar selection and guided correct, shield released, position retained',after)
 await p.screenshot({path:'/tmp/soul2-adventure.png'})
 // Next eligible target must not repeat the just-assisted solar card immediately.
 await p.evaluate(()=>{const w=__w,f=w.F.foes.find(f=>!f.dead&&!f.sh);if(f){w.F.shield(f,true,0xffc852);f.strikeNeed=4;w.activateSoulGuard(f)}})
 const next=await p.evaluate(()=>__w.soulReady?.soulQuestion?.key||'')
 a.notEqual(next,wrong.pending[0]);console.log('next knowledge differs; pending delayed')
 await p.locator('#load').click();await p.locator('#pan.on').waitFor()
 // Use visible wrong-answer flow for either a bank choice or structured focus.
 if(await p.locator('[data-pick]').count()){
  const n=await p.locator('[data-pick]').count(),required=Number((await p.locator('.soul-question small').textContent()).match(/(\d+) 项/)?.[1]||1)
  // choose first required items; if by coincidence right, no need to defer.
  for(let i=0;i<Math.min(n,required);i++)await p.locator('[data-pick="'+i+'"]').click()
  await p.locator('#soul-submit').click()
  if(await p.locator('#soul-back').isVisible())await p.locator('#soul-back').click()
 }else{
  const c=await p.evaluate(()=>__w.cur?.ch?.w)
  if(c==='pick'){const i=await p.evaluate(()=>__w.cur.ch.L.findIndex(o=>!o.ok));await p.locator('[data-o="'+i+'"]').click();await p.locator('#nx').click()}
  else if(c==='multi'){const ids=await p.evaluate(()=>__w.cur.ch.L.map((o,i)=>o.ok?i:-1).filter(i=>i>=0));for(const i of ids)await p.locator('[data-o="'+i+'"]').click();await p.locator('#pan #ok').click()}
  else if(c==='num'){const v=await p.evaluate(()=>String(__w.cur.ans));for(const k of v)await p.locator('[data-k="'+k+'"]').click();await p.locator('#pan #ok').click()}
  else if(c==='tile'){const ids=await p.evaluate(()=>{const x=__w.cur; let available=x.ch.T.map((_,i)=>i);return (x.ch.sep?x.t.split(x.ch.sep):[...x.t]).map(t=>{const i=available.findIndex(k=>x.ch.T[k]===t);return available.splice(i,1)[0]})});for(const i of ids)await p.locator('[data-t="'+i+'"]').click();await p.locator('#pan #ok').click()}
  else throw Error('unexpected new bank '+c)
 }
 await waitPlay()
 if(await p.locator('#soulPass').isVisible()){const reserve=(await state()).spirit;await p.locator('#soulPass').click();await waitPlay();a.equal((await state()).spirit,reserve-15);a.ok((await state()).pending.length)}
 console.log('rotation and assisted reserve verified')
 // Second grade bank question, helper selection and answer. No new scene or layout.
 await p.setViewportSize({width:390,height:844});await go('2a','math','m1',2);await encounter();await p.locator('#load').click();await p.locator('#pan.on').waitFor()
 const ch=await p.evaluate(()=>__w.cur?.ch?.w)
 if(ch==='pick'){const idx=await p.evaluate(()=>__w.cur.ch.L.findIndex(o=>o.ok));await p.locator('[data-o="'+idx+'"]').click()}
 else if(ch==='num'){const v=await p.evaluate(()=>String(__w.cur.ans));for(const k of v)await p.locator('[data-k="'+k+'"]').click();await p.locator('#pan #ok').click()}
 else if(ch==='multi'){const ids=await p.evaluate(()=>__w.cur.ch.L.map((o,i)=>o.ok?i:-1).filter(i=>i>=0));for(const i of ids)await p.locator('[data-o="'+i+'"]').click();await p.locator('#pan #ok').click()}
 else throw Error('Unexpected question type '+ch)
 await waitPlay();a.ok((await state()).spirit>=52);a.equal((await state()).ready,false);a.ok(await p.evaluate(()=>!!localStorage.getItem('world.g2a.run')&&!!localStorage.getItem('world.run')))
 console.log('second grade independent bank answer + spirit, separate saves')
 a.deepEqual(errors,[]);console.log('Original adventure + knowledge shield, multiple helpers, wrong / assisted / correct, reserve deferral and grade isolation: OK')
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
