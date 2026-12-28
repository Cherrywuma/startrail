const {test}=require('node:test'),assert=require('node:assert/strict')
const rules=require('../world/league-rules.js')
const {progress,outfit,createMatch,advance,layout,chooseMaps,shot,verdict,options}=rules
const {deck}=require('../world/cup.js')
const source=name=>require('fs').readFileSync(require.resolve('../world/'+name+'.js'),'utf8')
test('练习够数且近期正确率达标才能穿，联赛分数不解锁',()=>{
 const save={days:{a:{ok:10},b:{ok:2}},sk:{c:{r:'11010'}},leagueLast:{right:500},outfit:[1,2,1]}
 assert.deepEqual(outfit(save),[0,0,0])
 save.sk.c.r='11110'
 assert.equal(progress(save).rate,80)
 assert.deepEqual(outfit(save),[1,0,1])
 save.uniformBest=12;save.sk.c.r='00000'
 assert.deepEqual(outfit(save),[1,0,1])
})
test('长城天气与任务组合与三场九轮，抢答不占用实战时间',()=>{
 assert.equal(new Set(Array.from({length:24},(_,i)=>layout(i).name+layout(i).mode)).size,24)
 const s=createMatch('m_abcdef'),q=deck(s.seed)
 assert.equal(new Set(q.map(x=>x.q)).size,9)
 let play=0,stages=0
 for(let tick=0;tick<5000&&s.mode!=='end';tick++){
  const votes=[0,1].map(i=>({stage:s.stage,vote:2}))
  const stage=s.stage,mode=s.mode
  if(mode==='play')play++
  if(mode==='rush')votes.forEach((u,i)=>Object.assign(u,{round:s.round,pick:q[s.round].options.indexOf(q[s.round].answer),ms:400+300*i}))
  advance(s,votes,.25,q[s.round])
  if(mode==='vote'){stages++;assert.equal(s.map,chooseMaps(s.seed,stage)[2])}
 }
 assert.equal(s.mode,'end');assert.equal(play,3600);assert.equal(stages,3)
 assert.equal(s.round,9);assert.deepEqual(s.p.map(p=>p.fast),[9,0])
 assert.match(verdict(s,0),/双方未达标/)
 s.p[1].right=15;assert.match(verdict(s,1),/获胜/)
})
test('无弹不能打，保护期、动作重传、暂停和复活',()=>{
 const s=createMatch('m_abcdef'),[a,b]=s.p
 s.mode='play';a.x=-2;b.x=2;a.z=b.z=-1.5
 const tick=(cmd,seq,u={})=>advance(s,[{cmd,seq},u],.1)
 tick('fire',1);assert.equal(b.hp,100)
 tick('load',2,{busy:true});assert.match(shot(s,0),/保护/)
 tick('load',2);assert.equal(a.ammo,1);assert.equal(a.right,1)
 tick('fire',3,{paused:true});assert.equal(a.shots,0)
 b.hp=10;tick('fire',3);tick('fire',3)
 assert.equal(b.down,1);assert.equal(b.hp,100);assert.equal(a.shots,1);assert.equal(s.mode,'play')
})
test('六名队员和四款武器的姿态及尺寸',()=>{
 const T=require('../world/lib/three.module.min.js'),src=source('league-view')
 const soldier=Function('T','options',src.slice(src.indexOf('const dark'),src.indexOf('function dispose'))+';return soldier')(T,options)
 for(let i=0;i<6;i++)for(let g=0;g<4;g++){
  const actor=soldier(new T.Scene(),[i,i,g])
  actor.pose(1,true,true)
  const size=new T.Box3().setFromObject(actor.body).getSize(new T.Vector3())
  assert.ok(size.y>1.5&&size.y<2.2&&size.z>1&&size.x<1)
 }
})
test('双端控制器同步地图、个人题、抢答、错题和结算',()=>{
 let now=1,live=true
 const ticks=[],noop=()=>{},id='m_abcdef'
 const deps={...rules,deck,hush:noop,addEventListener:noop,removeEventListener:noop,
   document:{hidden:false},performance:{now:()=>now},setInterval:f=>ticks.push(f),clearInterval:noop,
   stageView:canvas=>({update:s=>canvas.state=structuredClone(s),dispose:noop})}
 const code=source('league')
 const run=Function(...Object.keys(deps),code.slice(code.indexOf('const validLook')).replace('export function league','function league')+';return league')(...Object.values(deps))
 const rooms=[0,1].map(i=>({send:m=>{if(live)rooms[1-i].onMsg(structuredClone(m))},connect:noop,close:noop}))
 const screens=rooms.map((room,i)=>{
  const nodes={},$=k=>nodes[k]??={querySelectorAll:()=>[],style:{}}
  const save={}
  run({room,id,host:!i,sheet:noop,$,sound:{ui:noop,gun:noop,hurt:noop,get:noop,bad:noop},rest:()=>false,names:['a','b'],looks:[[],[]],save,keep:noop,
   question:answer=>nodes.answer=answer})
  return {$,nodes,save}
 })
 const next=n=>{while(n--){now+=100;ticks.forEach(f=>f())}}
 next(4)
 assert.equal(screens[0].$('#field').state.mode,'vote')
 next(126)
 const [a,b]=screens
 b.$('#load2').onclick()
 assert.equal(b.$('#battleViewport').className,'compact')
 assert.ok(!b.$('#battleViewport').hidden)
 b.nodes.answer(false,true,{q:'错题',t:'答案'});next(3)
 b.nodes.answer(false,false);b.$('#load2').onclick();b.nodes.answer(true,false);next(4)
 assert.equal(a.$('#field').state.p[1].ammo,1)
 assert.deepEqual(a.$('#field').state,b.$('#field').state)
 live=false;next(23);assert.equal(b.$('#load2').disabled,true)
 live=true;next(4);assert.equal(b.$('#load2').disabled,false)
 next(11400)
 assert.equal(b.save.leagueLast.total,2)
 assert.match(b.$('#report2').innerHTML,/正确答案：答案/)
 assert.equal(a.save.leagueLast.right,0)
})
test('所有科目走同一 3D 邀请通道，拒绝旧版平面赛',()=>{
 const src=source('pvp')
 assert.doesNotMatch(src,/必杀技充能|id="pka"|duration: 180/)
 const subjectOf=Function(src.slice(src.indexOf('const SUB_OPT'),src.indexOf('const subName'))+';return subjectOf')()
 const opened=[],noop=()=>{}
 const enter=Function('league','subjectOf','makePvpDealer','MqttRoom',`
 let battleCleanup,battleRoom,inBattle,inviteEl,pendingInvite,curSelectedSub
 let inviteExpiry
 ${src.slice(src.indexOf("function clearInvite()"),src.indexOf("const peers ="))}
 const line=()=>0,sheet=null,$=null,S=null,openPvp=null,esc=String,isResting=null,saveRef={},keepRef=null
 ${src.slice(src.indexOf('function enterBattleChannel'),src.indexOf('function showQuestion'))}
 return enterBattleChannel
 `)(o=>{opened.push(o);return noop},subjectOf,sub=>({next:()=>sub}),class{close(){}})
 for(const subject of ['zh','math','en','all']){
  for(const host of [true,false])enter('m_test',{name:'A'},{name:'B'},{subject},host)
 }
 assert.equal(opened.length,8)
 assert.ok(opened.every(o=>!o.training&&o.id==='m_test'))
 assert.match(src,/msg.sub!=='league'\|\|msg.player\?\.league!==3/)
})
test('自由走过城楼，开箱要先答对',()=>{
 const s=createMatch('field'),u=[{z:-1},{}]
 Object.assign(s,{training:true,map:1,mode:'play'})
 s.p[1].z=-100
 let high=0
 for(let i=0;i<72;i++){advance(s,u,.1);high=Math.max(high,rules.rise(0,s.p[0].z))}
 assert.ok(s.p[0].z<1&&high>1.5)
 assert.equal(s.goal,0)
 advance(s,[{cmd:'miss',seq:1},{}],.1)
 assert.equal(s.goal,0)
 advance(s,[{cmd:'load',seq:2},{}],.1)
 assert.equal(s.goal,1)
 assert.equal(s.p[0].ammo,0)
 assert.equal(s.p[0].chests,1)
})
