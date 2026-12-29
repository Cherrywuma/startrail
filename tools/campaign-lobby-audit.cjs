// Exercise the public grade/subject entrance, all actual campaign lobbies and old 3D detail buttons.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const root=process.env.BASE_URL||'http://127.0.0.1:8880';
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 for(const g of ['2','5']){
  await p.goto(root+'/');await p.locator('[data-route="'+g+'"]').click();await p.locator('[data-route="zh"]').click();
  await p.waitForURL('**/world/?g='+g+'a&v=campaign1#zh',{timeout:30000});
  await p.waitForFunction(()=>window.__w&&document.querySelector('[data-campaign]'),null,{timeout:45000});
  let n=0;
  for(const [pre,max] of [['zh',9],['en',8],['m',g==='5'?8:6]]){
   for(let i=1;i<=max;i++){
    const id=pre+i;await p.evaluate(id=>__w.hub.open('campaign',id),id);
    assert.ok(await p.locator('#cmdStart').isVisible(),g+id);assert.ok((await p.locator('.cmd-lobby h1').textContent()).length>3,g+id);
    assert.ok(await p.locator('.cmd-officers button').count()>=2,g+id);
    await p.locator('#cmdBack').click();assert.ok(await p.locator('#go').isVisible(),g+id);
    n++;
   }
  }
  assert.equal(n,g==='5'?25:23);
  console.log(g+'a',n,'public lobbies and original entries visible');
 }
 assert.deepEqual(errors,[]);console.log('all 48 campaign entries correct; no page errors');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
