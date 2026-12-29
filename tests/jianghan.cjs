const test=require('node:test'),a=require('node:assert/strict'),fs=require('fs')
const T=require('../world/lib/three.module.min.js')
const rules=require('../world/jianghan-rules.js'),{orders,names}=require('../world/jianghan-orders.js')
const {allStories,cast}=require('../world/learning-story.js')
const noop=()=>{}
function moduleOf(name,vars,exports){
 const js=fs.readFileSync(__dirname+'/../world/'+name+'.js','utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'')
 return new Function(...Object.keys(vars),js+'\nreturn {'+exports+'}')( ...Object.values(vars))
}
test('48 routes, 144 bilingual or subject orders and isolated save keys',()=>{
 const keys=new Set()
 for(const {grade,sub,unit,beats,title} of allStories()){
  a.ok(title&&beats.length>=3)
  const plan=orders(grade,sub,unit);a.equal(plan.length,3)
  for(const o of plan)a.ok(names[o.kind]&&o.ask&&o.yes&&o.no&&o.yes!==o.no)
  keys.add(rules.slot(grade,sub+unit))
 }
 a.equal(keys.size,48)
 a.equal(rules.restore({stage:-1,mask:8,leader:'constructor'}).leader,'zhaoyun')
 const s=rules.restore({stage:2,leg:3,order:true,passed:true})
 a.equal(rules.advance(s),false);s.written=true;a.ok(rules.advance(s));a.ok(!rules.advance(s))
})
function field(kind,leader='zhaoyun',dock=false){
 const nodes={},s=rules.restore({leader,stage:dock?2:0}),canvas=new Proxy({},{get:()=>noop})
 const controls=[],element=()=>({getContext:()=>canvas,querySelector:k=>nodes[k]??=element(),append:b=>controls.push(b),remove:noop})
 const document={createElement:element,querySelector:()=>({append:noop})}
 const {terrain}=moduleOf('learning-terrain',{T},'terrain')
 const actor=parent=>{const root=new T.Group();parent.add(root);return {root,update:noop,close:()=>root.removeFromParent()}}
 const scene=moduleOf('hailibu-scene',{T,document,actor},'marker,logProp,jewel,safeFlag,label,disposeStoryProp,human')
 const {battlefield}=moduleOf('jianghan-field',{terrain,...rules,...scene,names,actor,document,cast,isResting:()=>false},'battlefield')
 const P={x:0,z:1,y:0,yaw:0,max:100,hp:100,inv:0,ult:0},W={THREE:T,scene:new T.Scene(),camera:new T.PerspectiveCamera(),wide:()=>4,height:()=>0,pathX:()=>0}
 const ctx={W,P,unit:1,arc:{id:dock?'mechanical-harbor':'garden',beats:['one','two','three']},plan:Array(3).fill({kind,ask:'选择',yes:'是',no:'否'}),S:{get:noop},FX:{ring:noop},music:{speak:noop,pause:noop},title:()=>kind,save(){ctx.saved=JSON.stringify(s)},foes:()=>ctx.enemies||[],spawn:()=>({}),hud:noop,toast:noop,playing:()=>true,clearShots:noop,decision:()=>true,test:()=>({ok:true}),panel:noop,next:noop}
 const f=battlefield(ctx,s);f.enter(s.stage)
 return {controls,P,W,s,f,ctx,act:()=>nodes['#haiAction'].onclick(),skill:()=>nodes['#jhSkill'].onclick()}
}
test('roadblock, alternate ridge, delayed clearance, checkpoint and reload',async()=>{
 const {P,s,f,ctx,act}=field('集')
 P.z=-11;f.tick(.05);a.equal(P.z,1)
 P.x=3;P.z=-11;f.tick(.05);a.equal(s.route,'ridge')
 P.x=f.target.x;P.z=f.target.z;f.tick(.05);a.equal(s.mask,1)
 P.hp=0;f.reset();a.equal(P.hp,100);a.equal(P.z,f.sites[0].z)
 await act();a.ok(s.order);a.equal(s.route,'ridge')
 a.deepEqual(rules.restore(JSON.parse(ctx.saved)),s);f.close()
})
for(const kind in names)test('3D objective '+names[kind]+' and independent retrieval',async()=>{
 const {P,W,s,f,ctx,act}=field(kind)
 await act();a.equal(s.route,'bridge')
 for(let i=0;i<4100;i++){
  const dx=f.target.x-P.x,dz=f.target.z-P.z,d=Math.hypot(dx,dz)
  if(s.leg===3&&d<2)break
  P.yaw=Math.atan2(-dx,-dz);P.jumpY=1
  if(d>(kind==='探'&&s.leg<3?2:.1)){P.x+=dx*.1/d;P.z+=dz*.1/d}
  f.tick(.05)
 }
 a.equal(s.leg,3)
 W.scene.updateMatrixWorld();W.scene.traverse(n=>a.ok(n.matrixWorld.elements.every(Number.isFinite)))
 ctx.test=()=>({ok:true,assisted:true});await act();a.equal(s.stage,0);a.equal(s.mistakes,1)
 ctx.test=()=>({ok:true});await act();a.equal(s.stage,1);a.equal(s.mask,0)
 f.close();a.equal(W.scene.children.length,0)
})
for(const k in rules.leaders)test('active ability '+k,()=>{
 const {P,ctx,f,skill}=field('旗',k),enemy={g:new T.Group()}
 ctx.enemies=[enemy];ctx.damage=(_,n)=>enemy.damage=n;skill()
 if(k==='zhouyu')a.equal(enemy.damage,52)
 if(k==='zhuge')a.equal(enemy.froze,8)
 if(k==='zhaoyun'){a.equal(P.inv,6);a.equal(f.direction({x:1,z:0}).x,1.65)}
 f.close()
})
test('physical banner choice gives no credit on wrong step; correct supply heals',()=>{
 const {s,P,f}=field('集')
 const walk=v=>{P.x=v.x;P.z=v.z;f.tick(.05)}
 walk(f.banners.find(b=>b.text==='否').pos)
 a.equal(s.order,false);a.equal(s.mistakes,1)
 walk({x:0,z:-2});walk(f.banners.find(b=>b.text==='是').pos)
 a.equal(s.order,true);a.equal(P.ult,40)
 P.hp=50;walk(f.target);a.equal(P.hp,70);f.close()
})
test('music changes with combat and recovery, suspends for listening, respects mute',async()=>{
 let track,spoken=0
 class Audio{constructor(){track=this}play(){this.active=true;return Promise.resolve()}pause(){this.active=false}removeAttribute(){}load(){}}
 const {orchestra}=moduleOf('jianghan-score',{Audio,setInterval:noop,clearInterval:noop,document:{addEventListener:noop,removeEventListener:noop},isResting:()=>false,say:async()=>{spoken++;return true},hush:noop},'orchestra')
 const music=orchestra(()=>1);a.match(track.src,/river/)
 music.update(true,true,.1);a.match(track.src,/drums/)
 music.update(true,false,5);a.match(track.src,/river/)
 music.pause(true);a.equal(track.active,false);music.pause(false)
 await music.speak('出发');music.quiet();await music.speak('返回');a.equal(spoken,1)
 music.win();a.match(track.src,/dawn/);a.equal(track.loop,false);music.close();a.equal(track.active,false)
})
test('五上第八单元，9箱不算最多，右列不能加，10箱后守城并独立结算',async()=>{
 const {P,s,f,controls,act,ctx}=field('守','zhaoyun',true)
 await act();P.jumpY=1;P.x=f.target.x;P.z=f.target.z;f.tick(.05)
 for(const j of [0,1,3])controls[j].onclick()
 for(let i=0;i<300;i++)f.tick(.05)
 a.equal(s.leg,0);controls[2].onclick();a.notEqual(s.dock,27)
 controls[2].onclick();controls[4].onclick();a.equal(rules.restore(JSON.parse(ctx.saved)).dock,27)
 for(let i=0;i<780;i++)f.tick(.05)
 a.equal(s.leg,3);P.z=1;P.x=0;f.tick(.05)
 let ended=false;ctx.finish=()=>ended=true;f.music.win=noop
 ctx.test=write=>({ok:!write});await act();a.equal(s.complete,false)
 ctx.test=()=>({ok:true});await act();a.ok(ended&&s.complete);f.close()
})
