const {test}=require('node:test')
const assert=require('node:assert/strict')
const {advance,createMatch,layout,floorAt}=require('../world/league-rules.js')
const dodge={cmd:'dodge',seq:1,dx:1,dz:0}
const fire={cmd:'fire',seq:1}
function arena(){
 const s=createMatch('m_combat')
 s.mode='play'
 s.p[0].z=s.p[1].z=-1.5
 s.p[0].x=-2;s.p[1].x=2
 return s
}
test('先答对冲刺题才能闪避，重传、冷却和闪避均不增加答题计数',()=>{
 const s=arena(),a=s.p[0]
 const step=u=>advance(s,[u,{}],.1)
 step(dodge)
 assert.equal(a.x,-2)
 step({seq:2,cmd:'move'})
 assert.equal(a.fuel,8)
 for(let j=0;j<4;j++)step({...dodge,seq:3,dx:90})
 assert.equal(a.fuel,6)
 assert.ok(Math.abs(a.x-.4)<.0001)
 step({...dodge,seq:4})
 assert.equal(a.fuel,6)
 assert.equal(a.tries,1);assert.equal(a.right,1)
})
test('相同时间闪避优先，两边都能躲过射击，仍保留未发射的弹药',()=>{
 for(let i=0;i<2;i++){
  const s=arena(),a=s.p[i],b=s.p[1-i]
  b.ammo=1;a.fuel=2
  const inputs=[fire,fire]
  inputs[i]={...dodge,dx:0,dz:1}
  advance(s,inputs,.1)
  assert.equal(a.hp,100);assert.equal(a.fuel,0)
  assert.equal(b.shots,0);assert.equal(b.ammo,1)
 }
})
test('位移不穿木箱和边墙，暂停和冰冻期间不消耗动力',()=>{
 const s=arena(),a=s.p[0],h=layout(s.map).obstacles[0]
 a.x=h.x;a.z=h.z-1.3;a.fuel=8
 advance(s,[dodge,{paused:true}],.1)
 assert.equal(a.seq,0)
 a.freeze=1
 advance(s,[dodge,{}],.1)
 assert.equal(a.fuel,8)
 a.freeze=0
 advance(s,[{...dodge,dx:0,dz:1,seq:2},{}],.25)
 assert.ok(h.z-a.z>=1.25)
 const r=arena()
 r.p[1].fuel=2
 advance(r,[{},dodge],.25)
 assert.ok(r.p[1].x<=2.55)
})
test('命中、破盾、反弹均标出位置，重复帧不扣第二次血',()=>{
 for(const [condition,result,hp] of [['none','命中',78],['shield','破盾',100],['reflect','反弹',100]]){
  const s=arena(),[a,b]=s.p
  a.ammo=2;b[condition]=5
  for(let i=0;i<2;i++)advance(s,[fire,{}],.1)
  assert.equal(a.impact,result);assert.equal(a.impactX,2)
  assert.equal(a.ammo,1);assert.equal(b.hp,hp)
  assert.equal(a.hp,condition==='reflect'?78:100)
 }
})
test('三维护盾、弹道和命中环按时间消失，隐身时不暴露位置',()=>{
 const T=require('../world/lib/three.module.min.js')
 const src=require('node:fs').readFileSync(require.resolve('../world/league-view.js'),'utf8')
 const make=Function('T','floorAt',src.slice(src.indexOf('function part('),src.indexOf('const box='))+
   src.slice(src.indexOf('function combatFx('),src.indexOf('export function stageView'))+'return combatFx')(T,floorAt)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(),actor={body:new T.Group()},fx=make(scene)
 const state={shield:1,impact:'命中',impactX:2,impactZ:-1}
 const frame=(t,visible)=>{
   fx(state,actor,actor.body,t,1145,visible,cam)
   return scene.children.map(o=>o.visible)
 }
 assert.deepEqual(frame(1060,true),[true,true,true])
 assert.deepEqual(frame(1080,false),[false,false,false])
 assert.deepEqual(frame(1170,true),[true,false,true])
 state.shield=0
 assert.deepEqual(frame(1390,true),[false,false,false])
})
test('开火和闪避保留摇杆方向，开始答题才松开',()=>{
 const src=require('node:fs').readFileSync(require.resolve('../world/league.js'),'utf8')
 const input={seq:0}
 let held=true
 const act=Function('idle','input',src.slice(src.indexOf('function act(cmd)'),src.indexOf('function ask(cmd'))+';return act')(()=>held=false,input)
 act('fire');assert.ok(held)
 act('dodge');assert.ok(held)
 act('move');assert.equal(held,false)
})
test('四款古风兵器各自生成专属多层弹道，命中、破盾与反弹光波颜色区分明确',()=>{
 const T=require('../world/lib/three.module.min.js')
 const src=require('node:fs').readFileSync(require.resolve('../world/league-view.js'),'utf8')
 const make=Function('T','floorAt',src.slice(src.indexOf('function part('),src.indexOf('const box='))+
   src.slice(src.indexOf('function combatFx('),src.indexOf('export function stageView'))+'return combatFx')(T,floorAt)
 const colors=new Set()
 for(let gun=0;gun<4;gun++){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(),actor={body:new T.Group()},fx=make(scene,gun)
  assert.equal(scene.children.length,3)
  assert.ok(scene.children[1].children.length>=3)
  for(const impact of ['命中','破盾','反弹']){
   fx({shield:0,impact,impactX:2,impactZ:-1},actor,actor.body,1160,1145,true,cam)
   colors.add(scene.children[2].children[0].material.color.getHex())
  }
 }
 assert.equal(colors.size,3)
})
