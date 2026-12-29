const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {acts,HAI_KEY,newGame,questions,checkStory,recordStory,canInteract,crossedLog,partyArrived,reviewStats}=require('../world/hailibu-rules.js')
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
test('four distinct original-renderer acts and dedicated checkpoint',()=>{
 a.equal(acts.length,4);a.equal(new Set(acts.map(x=>x.zone.k)).size,4);a.ok(acts.every(x=>x.steps.length>=3))
 a.equal(newGame({stage:3}).stage,3);a.equal(newGame({stage:99}).stage,3);a.equal(newGame().stage,0);a.match(HAI_KEY,/hailibu/)
})
test('all story-specific knowledge gates require exact keypoints or story order',()=>{
 for(const [id,q] of Object.entries(questions)){
  const correct=q.answer||q.options.filter(o=>o.ok).map(o=>o.id);a.equal(correct.length,q.required);a.ok(checkStory(id,correct))
  a.ok(!checkStory(id,correct.slice(1)));a.ok(!checkStory(id,[...correct,correct[0]]))
  if(q.kind==='sequence')a.ok(!checkStory(id,correct.slice().reverse()))
  else a.ok(!checkStory(id,[...correct.slice(1),q.options.find(o=>!o.ok).id]))
 }
 const s=newGame();recordStory(s,'oath',false);recordStory(s,'oath',true);recordStory(s,'quality',true);a.deepEqual(reviewStats(s),{independent:1,assisted:1,wrong:1})
})
test('actual collision and escort rules require jumping, detour and all three people',()=>{
 const l={x:0,z:-10,height:.65,half:1.5},before={x:0,z:-9}
 a.ok(crossedLog(before,{x:0,z:-10,jumpY:.1},l));a.ok(!crossedLog(before,{x:0,z:-10,jumpY:1.1},l));a.ok(!crossedLog(before,{x:3,z:-10,jumpY:0},l))
 const p={x:0,z:-47},party=[{x:1,z:-47},{x:-1,z:-48},{x:0,z:-46}];a.ok(partyArrived(party,p));a.ok(!partyArrived(party.slice(1),p));a.ok(!partyArrived([...party.slice(0,2),{x:0,z:-38}],p))
 a.ok(canInteract(p,party[0]));a.ok(!canInteract(p,{x:0,z:-30}))
})
test('new art files and explicit story branch; original level and grade run not overwritten',()=>{
 for(const c of ['hunter','king','elder','farmer'])for(const b of ['','_b'])a.ok(fs.statSync(path.join(__dirname,'../world/h/hai_'+c+b+'.webp')).size>5000)
 const main=read('world/main.js'),story=read('world/hailibu-story.js'),hub=read('world/hub.js')
 a.match(main,/if\(lv.hailibu\)\{hai\?\.tick\(dt\);return\}/);a.match(main,/store\(HAI_KEY,haiGame\)/);a.match(main,/buildAvatar\(\)/);a.match(story,/ctx.spawnEnemy/);a.match(story,/partyArrived/);a.match(hub,/hailibuLobby/);a.match(story,/game.routes.return=r.id/)
})
