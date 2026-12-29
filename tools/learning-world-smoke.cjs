// Optional real-browser integration: start a local static HTTP server, install Playwright, then run this script. BASE_URL and CHROME_EXECUTABLE are optional.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}),p=await ctx.newPage()
const errors=[],networkWarnings=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource')){if(/WebSocket connection to 'wss:\/\/broker\.(emqx\.io|hivemq\.com)/.test(m.text()))networkWarnings.push(m.text());else errors.push(m.text())}})
let nav=0;const go=async(g,s)=>{await p.goto((process.env.BASE_URL||'http://127.0.0.1:8871')+'/world/?g='+g+'&test='+ ++nav+'#learn'+s);await p.locator('#learn-world').waitFor({timeout:25000});assert.ok(await p.locator('.lw-district canvas').count(),g+s+' has 3D map')}
const click=async(a)=>p.locator('[data-act="'+a+'"]').first().click({timeout:5000})
for(const [g,s,n] of [['2a','zh',9],['2a','en',8],['2a','math',6],['5a','zh',9],['5a','en',8],['5a','math',8]]){
 await go(g,s);assert.equal(await p.locator('.lw-island').count(),n)
 const us=await p.locator('.lw-island').evaluateAll(a=>a.map(x=>x.dataset.act))
 for(const u of us){await click(u);assert.ok(await p.locator('.lw-place').count()>=1,g+s+u);await click('task0');assert.ok(await p.locator('.lw-board,.lw-quantity').count()>0);assert.ok(await p.locator('.lw-workbench canvas').isVisible());assert.equal(await p.locator('.lw-portrait').count(),2);await click('back');await click('map')}
 console.log('route',g,s,n)
}
await go('2a','en1');await click('task0');
for(let i=0;i<3;i++){await click('slot'+i);await click('label'+i)}
await click('check');assert.match(await p.locator('#learn-world [role=status]').textContent(),/家庭成员/);assert.match(await p.locator('.lw-done').textContent(),/独立/)
await click('verify');assert.ok(await p.locator('#lwAnswer,.lw-cards').count());await p.locator('#lwAnswer').fill('aunt');await click('verifySubmit');assert.match(await p.locator('.lw-done').textContent(),/独立完成/);
await go('2a','math1');await click('task0');const wb=p.locator('.lw-workbench canvas');assert.ok(await wb.isVisible());const rect=await wb.boundingBox();await wb.click({position:{x:rect.width/2,y:rect.height/2}});assert.equal(await p.locator('.lw-count output').evaluateAll(a=>a.reduce((s,x)=>s+Number(x.textContent),0)),1);await click('reset');await click('check');assert.match(await p.locator('#learn-world [role=status]').textContent(),/暂时/)
for(let i=0;i<3;i++){await click('plus'+i);await click('plus'+i)}
await click('check');assert.match(await p.locator('.lw-done').textContent(),/练习/)
let a=await p.evaluate(()=>JSON.parse(localStorage.getItem('startrail.learning.2a.1')));assert.equal(a.math1.tasks[0].independent,0);assert.equal(a.math1.tasks[0].wins,1);assert.equal(a.en1.tasks[0].independent,1)
await click('again');for(let i=0;i<4;i++)for(let j=0;j<3;j++)await click('plus'+i)
await click('check');assert.match(await p.locator('.lw-done').textContent(),/首次独立/)
await go('5a','zh3');await click('task0');for(let i=0;i<5;i++)await click('take'+i);await click('check');assert.match(await p.locator('.lw-done').textContent(),/独立/)
await go('5a','math6');await click('task0');for(const i of [1,2,4,6,10])await click('take'+i);await click('check');assert.match(await p.locator('.lw-done').textContent(),/独立/)

await p.setViewportSize({width:844,height:390});await go('5a','en7');await click('task0');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);const from=await p.locator('[data-act=label0]').boundingBox(),to=await p.locator('[data-act=slot0]').boundingBox();await p.mouse.move(from.x+from.width/2,from.y+from.height/2);await p.mouse.down();await p.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:8});await p.mouse.up();assert.match(await p.locator('[data-act=slot0]').textContent(),/shoes/)
assert.deepEqual(errors,[]);if(networkWarnings.length)console.log('Existing public MQTT connection warnings:',networkWarnings.length);console.log('All curriculum entries, independent/assisted operation, storage isolation, portrait/landscape OK')
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
