// Real browser on grade 2a: actual movement + attack, evidence, simulation-independent decisions,
// carry -> route -> boss mechanics. Positioning between far markers accelerates headless rendering.
const {chromium}=require('playwright'),a=require('node:assert/strict');
const {campaignZh}=require('../world/campaign-zh.js');
const route=campaignZh['2a:zh8'];
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
 await p.addInitScript(()=>{if(!localStorage.getItem('world.g2a.v1'))localStorage.setItem('world.g2a.v1',JSON.stringify({seen:{pro:1},music:1,voiceGuide:false,mic:false,gfx:0}));localStorage.setItem('world.g2a.run',JSON.stringify({id:'zh1',zi:1,d:0,kills:7}))});
 await p.goto((process.env.BASE_URL||'http://127.0.0.1:8881')+'/world/?g=2a&v=campaign1#campaign/zh8');
 await p.locator('#cmdStart').waitFor();await p.locator('[data-cmd-mentor="zhuge"]').click();await p.locator('#cmdStart').click();
 const state=()=>p.evaluate(()=>__w.campaign?.state);const waitStage=i=>p.waitForFunction(i=>__w.mode==='play'&&__w.campaign?.state.stage===i,i,{timeout:55000});
 async function interact(part){
  const s=await state(),t=s.targets.find(x=>x.name.includes(part));if(!t)throw Error(part+' missing: '+JSON.stringify(s));
  await p.evaluate(t=>{const w=__w;w.P.x=t.x;w.P.z=t.z+.2;w.P.jumpY=1.8;w.P.jumpVy=0;w.P.y=w.W.height(w.P.x,w.P.z)},t);
  await p.waitForFunction(part=>{const el=document.querySelector('#cmdAction');return el&&!el.disabled&&el.textContent.includes(part)},part,{timeout:12000});
  await p.locator('#cmdAction').click();
 }
 async function decide(i){
  while(!(await state()).targets.some(t=>t.name.includes('发布行动指令'))){await interact('察看')}
  await interact('发布行动指令');const right=route.acts[i].decision.options.findIndex(o=>o.ok);
  if(i===0){const wrong=route.acts[i].decision.options.findIndex(o=>!o.ok);await p.locator('[data-cmd-pick="'+wrong+'"]').click();a.ok((await p.locator('#cmdFeedback').textContent()).length>0)}
  await p.locator('[data-cmd-pick="'+right+'"]').click();await p.waitForFunction(()=>__w.mode==='play'&&__w.campaign?.state.phase==='resolve',null,{timeout:12000})
 }
 await waitStage(0);const z=await p.evaluate(()=>__w.P.z);await p.keyboard.down('KeyW');await p.waitForFunction(z=>__w.P.z<z-1,z,{timeout:12000});await p.keyboard.up('KeyW');const ammo=await p.evaluate(()=>__w.P.ammo);await p.keyboard.down('Space');await p.waitForFunction(ammo=>__w.P.ammo<ammo,ammo,{timeout:12000});await p.keyboard.up('Space');
 await decide(0);await interact('提起物资');a.ok((await p.evaluate(()=>__w.campaign.speedK))<1);await p.screenshot({path:'/tmp/campaign-2a-carry.png'});await interact('交付物资');await interact('进入下一幕');await waitStage(1);
 await decide(1);await interact('走谷底');a.equal((await state()).branch,'valley');await interact('抵达路线终点');await interact('进入下一幕');await waitStage(2);
 await p.setViewportSize({width:390,height:844});await decide(2);await p.waitForTimeout(300);if((await state()).targets.some(t=>t.name.includes('施放封印'))){await interact('施放封印');a.equal((await state()).link,1)}else{a.ok((await state()).targets.some(t=>t.name.includes('取下护心石')))};await p.screenshot({path:'/tmp/campaign-2a-boss.png'});await interact('取下护心石');await interact('完成远征');
 await p.locator('#cmdAgain').waitFor({timeout:15000});const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('startrail.campaign.v1.2a.zh8')));a.ok(saved.completed);a.equal(saved.mentor,'zhuge');a.equal(saved.acts[0].misses,1);a.equal(saved.acts[1].branch,'valley');a.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('world.g2a.run')).kills),7);a.deepEqual(errors,[]);
 await p.screenshot({path:'/tmp/campaign-2a-end.png'});console.log('2a full three-act run: real movement and firing, wrong/retry, carry, branch, boss seal or defeated guardian, completed independent save + original save intact.')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
