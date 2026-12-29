// Real Chromium integration of NPC approach and direct original-world operations.
const {chromium}=require('playwright'),a=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource')&&!/WebSocket connection to/.test(m.text()))errors.push(m.text())})
 const base=process.env.BASE_URL||'http://127.0.0.1:8871';let nav=0
 const action=async(k)=>{await p.locator('[data-fieldact="'+k+'"]').click({timeout:15000});await p.waitForFunction(()=>!document.querySelector('[data-fieldact=submit]')?.disabled,null,{timeout:18000})}
 async function open(g,sub,unit){await p.goto(base+'/world/?g='+g+'&smoke='+ ++nav+'#learn'+sub+unit);await p.locator('[data-act=storyNext]').click({timeout:30000});await p.waitForFunction(()=>!document.querySelector('#sxAuto')?.disabled&&document.querySelector('#sxAuto'),null,{timeout:40000});await p.locator('#sxJump').click();await p.locator('#sxAuto').click();await p.waitForFunction(()=>!document.querySelector('#sxTask')?.disabled,null,{timeout:25000});await p.locator('#sxTask').click();await p.locator('.sx-field').waitFor({timeout:10000});a.ok(await p.locator('.sx-markers button').count());a.equal(await p.locator('#learn-world').isVisible(),false);console.log('entered',g,sub,unit)}
 await open('5a','zh',3)
 for(let i=0;i<5;i++)await action('item:'+i)
 await action('submit');a.match(await p.locator('.sx-field [role=status]').textContent(),/委托完成/)
 let book=await p.evaluate(()=>JSON.parse(localStorage.getItem('startrail.learning.5a.1')));a.equal(book.zh3.tasks[0].independent,1)
 await p.locator('[data-fieldact=complete]').click();await p.waitForFunction(()=>document.querySelector('#story-explore header')?.textContent.includes('第 2 幕'),null,{timeout:30000});await p.locator('#sxExit').click();await p.locator('[data-act=storyNext]').waitFor()
 await p.setViewportSize({width:390,height:844});await open('2a','math',1)
 await action('submit');a.match(await p.locator('.sx-field [role=status]').textContent(),/不扣分/)
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)await action('item:'+i)
 await action('submit');a.match(await p.locator('.sx-field [role=status]').textContent(),/委托完成/)
 book=await p.evaluate(()=>JSON.parse(localStorage.getItem('startrail.learning.2a.1')));a.equal(book.math1.tasks[0].independent,0);a.equal(book.math1.tasks[0].wins,1)
 await p.locator('#sxExit').click()
 await open('2a','en',1)
 for(let i=0;i<3;i++){await action('item:'+i);await action('label:'+i)}
 await action('submit');a.match(await p.locator('.sx-field [role=status]').textContent(),/委托完成/)
 await p.locator('#sxExit').click()
 await open('5a','math',6)
 const primes=[1,2,4,6,10]
 for(let page=0;page<2;page++){
  const ids=await p.locator('[data-fieldact^="item:"]').evaluateAll(bs=>bs.map(b=>Number(b.dataset.fieldact.split(':')[1])))
  for(const i of ids.filter(i=>primes.includes(i)))await action('item:'+i)
  if(page===0)await action('next')
 }
 await action('submit');a.match(await p.locator('.sx-field [role=status]').textContent(),/委托完成/)
 await p.locator('#sxExit').click()
 await p.goto(base+'/world/?g=2a&smoke=old#math/m1');await p.locator('#go').waitFor({timeout:20000});a.ok(await p.locator('.crew img').count())
 a.deepEqual(errors,[]);console.log('Original map sequence, stock dial, pair, paged collection, assisted save, next scene and old adventure OK')
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
