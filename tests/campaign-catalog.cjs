const test=require('node:test'),assert=require('node:assert/strict');
const {campaigns,campaignOf}=require('../world/campaign-catalog.js');
const {campaignGame,applyDecision,completeAct,current,campaignKey,answerOrder}=require('../world/campaign-rules.js');
const types=['capture','escort','defend','collect','route','puzzle','boss','supply'];
const rewards=['shield','dash','heal','ammo'];
test('two grade outlines cover all 48 normal routes and 144 unique scenarios',()=>{
 const keys=['2a','5a'].flatMap(g=>[['zh',9],['en',8],['m',g==='5a'?8:6]].flatMap(([subject,n])=>Array.from({length:n},(_,i)=>g+':'+subject+(i+1))));assert.deepEqual(Object.keys(campaigns).sort(),keys.sort());
 const title=new Set(), acts=new Set(), used=new Set(), clues=new Set();
 for(const [key,route] of Object.entries(campaigns)){
  assert.ok(route.title&&!title.has(route.title),key);title.add(route.title);assert.equal(route.acts.length,3,key);
  assert.equal(new Set(route.acts.map(a=>a.type)).size,3,key);
  assert.ok(['zhaoyun','zhuge','zhouyu','moon','fire','wind'].includes(route.mentor),key);
  for(const [i,a] of route.acts.entries()){
   const id=key+':'+i;assert.ok(a.title&&a.goal&&a.brief&&!acts.has(a.title),id);acts.add(a.title);
   assert.ok(types.includes(a.type),id);used.add(a.type);assert.ok(rewards.includes(a.reward),id);
   assert.ok(a.clues.length>=2,id);for(const c of a.clues){assert.ok(c.label&&c.detail,id);clues.add(c.label+'|'+c.detail)}
   const d=a.decision;assert.ok(d.prompt&&d.success&&d.hint,id);assert.ok(d.options.length>=3,id);
   assert.equal(d.options.filter(o=>o.ok===true).length,1,id);assert.equal(d.options.filter(o=>o.ok===false).length,d.options.length-1,id);
   assert.equal(new Set(d.options.map(o=>o.label)).size,d.options.length,id);assert.ok(d.options.every(o=>o.why),id);
   assert.equal(new Set(answerOrder(d.options.length,key+i)).size,d.options.length);
  }
 }
 assert.equal(acts.size,144);assert.deepEqual([...used].sort(),types.slice().sort());assert.equal(clues.size,288);
 assert.notEqual(campaignKey('2a','zh1'),campaignKey('5a','zh1'));
});
test('48 route state machines reject missing or incorrect decisions and retain aid/rewards',()=>{
 for(const [key,route] of Object.entries(campaigns)){
  const [g,id]=key.split(':');assert.equal(campaignOf(g,id),route);
  const game=campaignGame();
  for(let i=0;i<3;i++){
   const a=route.acts[i],wrong=a.decision.options.findIndex(x=>!x.ok),right=a.decision.options.findIndex(x=>x.ok);
   assert.equal(completeAct(game),false,key);assert.equal(applyDecision(game,a,right),null,key);
   current(game).phase='decision';const energy=game.energy;assert.equal(applyDecision(game,a,wrong).ok,false,key);assert.equal(game.energy,energy);
   assert.equal(game.stage,i);assert.equal(completeAct(game),false,key);
   assert.equal(applyDecision(game,a,right).ok,true,key);assert.ok(game.energy>energy,key);
   assert.equal(applyDecision(game,a,right),null,key);assert.equal(completeAct(game),true,key);
  }
  assert.equal(game.completed,true,key);assert.equal(game.rewards.length,3,key);
  assert.equal(campaignGame(JSON.parse(JSON.stringify(game))).completed,true,key);
 }
});
