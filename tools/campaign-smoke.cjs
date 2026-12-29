// Headless compatibility path: actual DOM commands and combat loop; approach teleports
// skip long walks in CI. Does not claim to measure child difficulty or physical audio.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{campaigns}=require('../world/campaign-catalog.js')
const base=process.env.BASE_URL||'http://127.0.0.1:8893'
;(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||undefined,args:['--no-sandbox','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader']})
try{for(const run of (process.env.CAMPAIGNS||'5a:m1,2a:m6,5a:m3').split(',')){const [grade,id]=run.split(':'),entry=campaigns[run],errors=[],key='startrail.campaign.v1.'+grade+'.'+id,old=grade==='5a'?'world.run':'world.g2a.run',p=await browser.newPage({viewport:{width:844,height:430},isMobile:true,hasTouch:true,deviceScaleFactor:1});p.setDefaultTimeout(40000)
p.on('pageerror',e=>{console.error('browser',e.message);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|WebSocket connection/.test(m.text()))console.error(m.text())})
await p.addInitScript(({old,grade})=>{if(location.origin==='null')return;if(!localStorage.getItem(old))localStorage.setItem(old,'{"unrelated":"preserve"}');localStorage.setItem(grade==='5a'?'world.v1':'world.g2a.v1',JSON.stringify({music:0,gfx:0,voiceGuide:false,seen:{pro:1,tip:1,sq:1}}))},{old,grade})
const state=()=>p.evaluate(()=>__w.campaign?.state),act=()=>p.locator('#cmdAction').click()
const zGo=async(x,z)=>{await p.evaluate(([x,z])=>{const w=__w;w.P.x=x;w.P.z=z;w.P.y=w.W.height(x,z);w.P.jumpY=.75;w.P.jumpVy=0},[x,z]);await p.waitForTimeout(170)}
const approach=async(regex,only=false)=>{let s=await state();const t=s?.targets.find(t=>regex.test(t.name));assert.ok(t,regex+' '+JSON.stringify(s));await zGo(t.x,t.z);await p.waitForFunction(r=>{const b=document.querySelector('#cmdAction');return b&&!b.disabled&&new RegExp(r).test(b.textContent)},regex.source,{timeout:30000});if(!only)await act();return t}
const enter=async(i)=>p.waitForFunction(n=>window.__w?.mode==='play'&&__w.campaign?.state.stage===n&&__w.campaign.state.targets.length>0,i,{timeout:65000})
await p.goto(base+'/world/?g='+grade+'#campaign/'+id);await p.locator('[data-cmd-mentor="zhouyu"]').click();await p.locator('#cmdStart').click();await enter(0);console.log(run,'ready')
const z=await p.evaluate(()=>__w.P.z);await p.keyboard.down('KeyW');await p.waitForFunction(z=>__w.P.z<z-.1,z,{timeout:15000});await p.keyboard.up('KeyW');const ammo=await p.evaluate(()=>__w.P.ammo);await p.keyboard.down('Space');await p.waitForFunction(n=>__w.P.ammo<n,ammo,{timeout:15000});await p.keyboard.up('Space')
const cam=await p.evaluate(()=>__w.thirdPerson);await p.locator('#camAdv').click();assert.notEqual(await p.evaluate(()=>__w.thirdPerson),cam);await p.locator('#camAdv').click()
for(let i=0;i<3;i++){const q=entry.acts[i];await enter(i);await approach(/^察看/);if(i===0){await p.goto('about:blank');await p.goto(base+'/world/?g='+grade+'#campaign/'+id);await p.locator('#cmdStart').click();await enter(0);assert.equal((await state()).found.length,1);assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).mentor,key),'zhouyu')}
await approach(/^察看/);if(i===0){await p.locator('#cmdAid').click();await p.locator('#cmdAccept').click()}
await approach(/^发布/);const correct=q.decision.options.findIndex(o=>o.ok);if(i===0){const wrong=q.decision.options.findIndex(o=>!o.ok);await p.locator('[data-cmd-pick="'+wrong+'"]').click();assert.ok((await p.locator('#cmdFeedback').innerText()).length>4)}
await p.locator('[data-cmd-pick="'+correct+'"]').click();await p.waitForFunction(()=>__w.mode==='play'&&__w.campaign?.state.phase==='resolve');console.log(run,'issued',q.type)
switch(q.type){
case 'route':await approach(/走谷底/);assert.equal((await state()).branch,'valley');await approach(/抵达/);break
case 'capture':await approach(/守住旗圈|敌影争夺/,true);assert.ok(await p.evaluate(()=>__w.F.foes.length>0));await p.locator('#cmdAid').click();await p.locator('#cmdSkill').click();await p.waitForFunction(()=>__w.campaign.state.link>=2,null,{timeout:80000});break
case 'puzzle':for(let j=0;j<4&&(await state()).link<2;j++)await approach(/旋转/);break
case 'supply':await approach(/提起/);assert.ok(await p.evaluate(()=>__w.campaign.speedK<1));await approach(/交付/);assert.equal(await p.evaluate(()=>__w.campaign.speedK),1);break
case 'defend':await approach(/为阵灯/);await approach(/守护灯/,true);assert.ok(await p.evaluate(()=>__w.F.foes.length>0));await p.waitForFunction(()=>__w.campaign.state.link>=2,null,{timeout:110000});break
case 'escort':{const meeting=(await state()).targets.find(v=>/集结/.test(v.name));for(const z of [-25,-29,meeting.z]){const x=await p.evaluate(z=>__w.W.pathX(z),z);await zGo(x,z);await p.waitForTimeout(1500)}for(let j=0;j<10&&(await state()).link===0;j++){await approach(/集结/);await p.waitForTimeout(1000)}assert.equal((await state()).link,1);for(const z of [-36,-40,-44]){const x=await p.evaluate(z=>__w.W.pathX(z),z);await zGo(x,z);await p.waitForTimeout(1400)}for(let j=0;j<12&&(await state()).link===1;j++){await approach(/清点/);await p.waitForTimeout(950)}break}
case 'boss':if((await state()).targets.some(t=>/施放封印/.test(t.name))){await approach(/施放封印/);assert.ok((await state()).link===1)}await approach(/取下/);break
case 'collect':await approach(/陈列第一/);await approach(/陈列第二/);break}
await p.waitForFunction(()=>__w.campaign.state.link===2,null,{timeout:20000});await approach(/进入下一幕|完成远征/);console.log(run,'cleared',q.type)
}
await p.locator('#cmdAgain').waitFor({timeout:35000});assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).completed,key),true);assert.equal(await p.evaluate(k=>localStorage.getItem(k),old),'{"unrelated":"preserve"}');assert.deepEqual(errors,[]);await p.close();console.log(run,'PASS')}}
finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
