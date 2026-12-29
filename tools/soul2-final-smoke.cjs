const {chromium}=require('playwright'),a=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});p.on('pageerror',e=>console.log('JS ERROR',e.message));
await p.addInitScript(()=>localStorage.setItem('world.v1',JSON.stringify({seen:{pro:1,zh5i:1,zh5b:1,zh5o:1,tip:1,sq:1},music:0,mic:false})))
await p.goto((process.env.BASE_URL||'http://127.0.0.1:8872')+'/world/?g=5a#zh/zh5');await p.locator('#go').click({timeout:30000});await p.waitForFunction(()=>__w.mode==='play',null,{timeout:45000})
await p.evaluate(()=>__w.enter(2));await p.waitForFunction(()=>__w.mode==='play',null,{timeout:45000})
await p.evaluate(()=>{const w=__w;for(const o of w.barriers){o.dead=true;w.W.scene.remove(o.g)}w.P.z=-12;w.P.x=w.W.pathX(-12)})
await p.waitForFunction(()=>__w.fight&&__w.F.foes.length>0,null,{timeout:30000});await p.evaluate(()=>{for(const f of [...__w.F.foes])f.die()})
await p.waitForFunction(()=>!__w.fight,null,{timeout:30000});await p.evaluate(()=>{__w.P.z=-32;__w.P.x=__w.W.pathX(-32)})
await p.waitForFunction(()=>__w.boss&&__w.mode==='play',null,{timeout:30000})
await p.evaluate(()=>__w.activateSoulGuard(__w.boss));await p.locator('#load').click();a.match(await p.locator('.soul-question').textContent(),/太阳的三个特点/)
await p.locator('#soul-oral').click();await p.locator('#soul-transcript').fill('太阳离地球特别远，而且体积非常大、温度很高，所以给地球带来光和热。')
await p.locator('#soul-oral-submit').click();await p.waitForFunction(()=>__w.mode==='play'&&!__w.boss.sh,null,{timeout:15000});console.log('ORAL KEYWORDS PASS')
await p.evaluate(()=>__w.boss.hit(1e6));await p.waitForFunction(()=>__w.boss?.sh,null,{timeout:15000})
await p.evaluate(()=>__w.activateSoulGuard(__w.boss));await p.locator('#load').click();
const item=await p.evaluate(()=>{const q=__w.boss.soulQuestion;return {kind:q.kind,answer:q.task?.item?.answer,parts:q.task?.item?.parts, x:q.x?.ch}})
if(item.kind==='focus'){
 const options=await p.locator('[data-pick]').allTextContents(),correct=item.parts.map(g=>options.indexOf(g[0]))
 for(const i of correct)await p.locator('[data-pick="'+i+'"]').click()
 await p.locator('#soul-submit').click()
}else{
 const idx=await p.evaluate(()=>__w.cur.ch.L.findIndex(o=>o.ok));await p.locator('[data-o="'+idx+'"]').click()
}
await p.waitForFunction(()=>__w.mode==='play'&&!__w.boss.sh,null,{timeout:15000});await p.evaluate(()=>__w.boss.hit(1e6));await p.waitForFunction(()=>__w.boss?.sh,null,{timeout:15000})
await p.evaluate(()=>__w.activateSoulGuard(__w.boss));let final=await p.evaluate(()=>({kind:__w.boss.soulQuestion.kind,answer:__w.boss.soulQuestion.x?.t}));a.equal(final.kind,'recall')
await p.locator('#soulGuide').click();await p.locator('[data-soul-guide]').first().click();await p.locator('#soul-practice').click();await p.locator('#soul-text').fill(final.answer);await p.locator('#soul-submit').click()
await p.waitForFunction(()=>__w.boss?.soulFinalKeys?.length===1,null,{timeout:15000});const other=await p.evaluate(()=>__w.boss.soulQuestion.x.t);a.ok(other!==final.answer)
await p.locator('#soul-text').waitFor({timeout:10000});await p.locator('#soul-help').click();await p.locator('[data-soul-guide]').first().click();await p.locator('#soul-practice').click();await p.locator('#soul-text').fill(other);await p.locator('#soul-submit').click()
await p.waitForFunction(()=>__w.mode==='play'&&!__w.boss.sh,null,{timeout:15000});console.log('FINAL TWO DICTATION PASS')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
