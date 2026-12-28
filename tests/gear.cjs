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
test('国风六名将男女兼备，正反双面立绘完整且动作与复活光环正常',()=>{
  const fs=require('node:fs'),path=require('node:path')
  assert.equal(options[0].filter(o=>o[2]==='男将').length,3)
  assert.equal(options[0].filter(o=>o[2]==='女将').length,3)
  assert.deepEqual(options[0].map(o=>o[1]),[0,8,25,50,90,150])
  const artMatch=[...source.matchAll(/front:'([^']+)',back:'([^']+)'/g)]
  assert.equal(artMatch.length,6)
  for(const [,front,back] of artMatch){
    assert.ok(fs.existsSync(path.resolve(__dirname,'../world',front)),front)
    assert.ok(fs.existsSync(path.resolve(__dirname,'../world',back)),back)
  }
  for(let k=0;k<6;k++){
    const actor=soldier(new T.Scene(),[k,k,k%4])
    assert.ok(actor.body.getObjectByName('patrol-helmet'))
    actor.pose(1,false,false,0,false,0,0)
    const idleBox=new T.Box3().setFromObject(actor.body).getSize(new T.Vector3())
    actor.pose(2,true,false,0,true,0,.8)
    assert.ok(idleBox.y>1.55&&idleBox.y<2.15&&idleBox.x<.95)
  }
})
test('3D 冒险与长城对战均具备横屏全屏手游 HUD、浮动摇杆与安全区适配',()=>{
  const fs=require('node:fs'),read=p=>fs.readFileSync(require.resolve('../'+p),'utf8')
  const lgJs=read('world/league.js'),lgCss=read('world/league.css'),stCss=read('world/style.css'),html=read('world/index.html'),mainJs=read('world/main.js')
  assert.match(lgJs,/id="joyZone"/)
  assert.match(lgJs,/id="fs2"/)
  assert.match(lgJs,/removeEventListener\?\.\('fullscreenchange'/)
  assert.match(lgCss,/@media\(orientation:landscape\)/)
  assert.match(lgCss,/env\(safe-area-inset-left\)/)
  assert.match(lgCss,/\.battleground\.training #mission #load2/)
  assert.match(html,/id="fsAdv"/)
  assert.match(mainJs,/fsAdv\.onclick/)
  assert.match(stCss,/#hud #fire\{right:calc\(var\(--sr\)/)
})
test('单人练习多人物可选，默写可置后跳过且终极 BOSS 不可跳过',()=>{
  const fs=require('node:fs'),read=p=>fs.readFileSync(require.resolve('../'+p),'utf8')
  const metaJs=read('world/meta.js'),coachJs=read('world/coach.js'),hubJs=read('world/hub.js'),mainJs=read('world/main.js'),lgJs=read('world/league.js'),lvJs=read('world/league-view.js')
  assert.ok((metaJs.match(/need:0,/g)||[]).length>=10)
  assert.match(coachJs,/陪练人物/)
  assert.match(hubJs,/dictBar/)
  assert.match(lgJs,/id="pickHero"/)
  assert.match(lvJs,/setLook:/)
  assert.match(mainJs,/const isWriteItem=/)
  assert.match(mainJs,/id="skipDict"/)
  assert.match(mainJs,/终极 BOSS 默写关 · 不可跳过/)
  assert.match(mainJs,/bossMust:hasW/)
})
test('强制 90° 软横屏支持 iPhone 快捷方式、坐标反变换且物理横屏下绝不双重旋转',()=>{
  const fs=require('node:fs'),read=p=>fs.readFileSync(require.resolve('../'+p),'utf8')
  const landJs=read('world/land.js'),stCss=read('world/style.css'),lgCss=read('world/league.css'),penJs=read('world/pen.js'),wJs=read('world/world.js')
  assert.match(stCss,/@media\(orientation:portrait\)\{\s*body\.force-land\{[^}]*rotate\(90deg\)/)
  assert.match(lgCss,/body\.force-land \.battleground/)
  assert.match(wJs,/el\.clientWidth\|\|innerWidth/)
  assert.match(penJs,/force-land/)
  // 校验 90° 软横屏触控坐标反变换：物理 (390×844) 下逻辑横屏为 (844×390)
  const mod=new Function('document','innerWidth','innerHeight',
    landJs.replace(/export (const|function|async function) /g,'$1 ')+';return {isSoftLand,pt,viewSize,rectCenter}'
  )({body:{classList:{contains:c=>c==='force-land'}}},390,844)
  assert.equal(mod.isSoftLand(),true)
  assert.deepEqual(mod.viewSize(),{w:844,h:390})
  // 逻辑左上角 (0,0) 位于物理 (390,0)；逻辑右下角 (844,390) 位于物理 (0,844)
  assert.deepEqual(mod.pt({clientX:390,clientY:0}),{x:0,y:0})
  assert.deepEqual(mod.pt({clientX:0,clientY:844}),{x:844,y:390})
  assert.deepEqual(mod.rectCenter({left:20,top:100,width:80,height:120}),{x:160,y:330})
  // 物理已是横屏 (844×390) 时自动关闭软横屏反变换，避免双重旋转
  const native=new Function('document','innerWidth','innerHeight',
    landJs.replace(/export (const|function|async function) /g,'$1 ')+';return {isSoftLand,pt,viewSize}'
  )({body:{classList:{contains:c=>c==='force-land'}}},844,390)
  assert.equal(native.isSoftLand(),false)
  assert.deepEqual(native.pt({clientX:120,clientY:250}),{x:120,y:250})
})
test('二年级全部 6 名与五年级全部 6 名人物均升级为三国/国风漫画立绘（含正反双面且开局全开放）',()=>{
  const fs=require('node:fs'),path=require('node:path')
  const g2Src=fs.readFileSync(require.resolve('../world/g2art.js'),'utf8')
  const metaSrc=fs.readFileSync(require.resolve('../world/meta.js'),'utf8')
  // 二年级不再使用旧版 SVG 卡通人物
  assert.doesNotMatch(g2Src,/heroSvg/)
  const g2Block=g2Src.slice(g2Src.indexOf('export const G2_HERO_ART'))
  const g2Urls=[...g2Block.matchAll(/'([^']+\.webp(?:\?[^']*)?)'/g)].map(m=>m[1].split('?')[0])
  assert.equal(g2Urls.length,18)
  for(const u of g2Urls)assert.ok(fs.existsSync(path.resolve(__dirname,'../world',u)),u)
  // 五年级与二年级共 12 名人物全部 need:0 且不再出现旧版玉兔机神或星芽小骑士
  assert.equal((metaSrc.match(/need:0,/g)||[]).length,12)
  assert.doesNotMatch(metaSrc,/玉兔机神|星芽小骑士/)
  assert.match(metaSrc,/常山赵云/)
  assert.match(metaSrc,/n:'赵云'/)
  assert.match(metaSrc,/n:'周瑜'/)
  assert.match(metaSrc,/n:'诸葛亮'/)
  // 全部 12 名人物的背面立绘文件均存在
  const backBlock=metaSrc.slice(metaSrc.indexOf('export const HERO_BACK'),metaSrc.indexOf('export const backImg'))
  const backUrls=[...backBlock.matchAll(/'([^']+\.webp)'/g)].map(m=>m[1])
  assert.equal(backUrls.length,12)
  for(const u of backUrls)assert.ok(fs.existsSync(path.resolve(__dirname,'../world',u)),u)
})
test('3D 冒险默认自由摇杆、第三人称越肩古风名将、可破坏路障与先攻后答必杀机制',()=>{
  const fs=require('node:fs'),read=p=>fs.readFileSync(require.resolve('../'+p),'utf8')
  const html=read('world/index.html'),mainJs=read('world/main.js'),stCss=read('world/style.css')
  assert.match(html,/id="camAdv"/)
  assert.match(stCss,/#hud #camAdv/)
  assert.match(mainJs,/let thirdPerson=true/)
  assert.match(mainJs,/function buildAvatar\(\)/)
  assert.match(mainJs,/walk\(false\)/)
  assert.match(mainJs,/P\.ammo=Math\.max\(P\.ammo,90\)/)
  assert.match(mainJs,/function spawnBarrier\(/)
  assert.match(mainJs,/async function crackBarrier\(/)
  assert.match(mainJs,/async function triggerStrike\(/)
  assert.match(mainJs,/蓄力破障 · 答对轰碎路障！/)
  assert.match(mainJs,/蓄力一击 · 答对轰出必杀重击！/)
  assert.match(mainJs,/终极 BOSS 默写封印（不可跳过）/)
})
