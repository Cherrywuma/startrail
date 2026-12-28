const {test}=require('node:test')
const assert=require('node:assert/strict')
const T=require('../world/lib/three.module.min.js')
const {options}=require('../world/league-rules.js')
const source=require('node:fs').readFileSync(require.resolve('../world/league-view.js'),'utf8')
// Exercise the actual scene graph without a GPU or a browser.
const {soldier,shoulderOffset}=new Function('T','options',
  source.slice(source.indexOf('const dark='),source.indexOf('function dispose('))+
  source.slice(source.indexOf('function shoulderOffset('),source.indexOf('export function stageView'))+
  'return {soldier,shoulderOffset}')(T,options)
test('随身装备随角色移动、转向，射击时武器回正',()=>{
  for(let k=0;k<6;k++){
    const actor=soldier(new T.Scene(),[k,k,k%4])
    const grip=actor.body.getObjectByName('carried-weapon')
    const pack=actor.body.getObjectByName('field-pack')
    assert.equal(pack.parent,grip.parent)
    actor.body.position.set(1,0,4)
    actor.body.rotation.y=Math.PI
    actor.pose(1,true,false)
    assert.ok(pack.getWorldPosition(new T.Vector3()).z>4)
    assert.ok(grip.getWorldPosition(new T.Vector3()).z<4)
    assert.ok(grip.rotation.y>0)
    actor.pose(2,true,true)
    assert.equal(grip.rotation.y,0)
    assert.equal(grip.rotation.x,0)
  }
})
test('跟随镜头避开墙边与木箱，第一人称无偏移',()=>{
  const offset=(x,back,boxes=[])=>shoulderOffset({x,z:0},0,1,back,boxes)
  assert.equal(offset(0,0),0)
  assert.ok(offset(0,2.85)>1)
  assert.ok(offset(2.6,2.85)<.38)
  assert.ok(offset(0,2.85,[{x:1.65,z:-2.85}])<.51)
})
