import * as T from 'three'
import {wallField,G,stone} from './world.js'
import './lands.js'
import {options,layout,hazard,target,rise,floorAt} from './league-rules.js'

const dark=0x192033,metal=0x8d9db4,gold=0xe2b857,silver=0xdee9f6
const HERO_ART=[
  {front:'h/hero_zhaoyun.webp',back:'h/hero_zhaoyun_b.webp',accent:0x72ecff,aspect:.66},
  {front:'../battle/art/moon.webp',back:'h/hero_moon_b.webp',accent:0x9fe0ff,aspect:.67},
  {front:'h/hero_zhouyu.webp',back:'h/hero_zhouyu_b.webp',accent:0xffb852,aspect:.64},
  {front:'../battle/art/fire.webp',back:'h/hero_fire_b.webp',accent:0xff9a42,aspect:.68},
  {front:'h/hero_zhuge.webp',back:'h/hero_zhuge_b.webp',accent:0x7cf5df,aspect:.58},
  {front:'h/wind0.webp',back:'h/hero_wind_b.webp',accent:0x6affc0,aspect:.67}
]
const artTexCache=new Map()
function loadArt(url,onReady){
  if(typeof Image==='undefined'||typeof document==='undefined')return null
  let tx=artTexCache.get(url)
  if(!tx){
    tx=new T.TextureLoader().load(url,loaded=>{
      loaded.userData.aspect=loaded.image.width/Math.max(1,loaded.image.height)
      onReady?.(loaded)
    })
    tx.colorSpace=T.SRGBColorSpace
    tx.anisotropy=4
    tx.userData={shared:true}
    artTexCache.set(url,tx)
  }else if(tx.userData?.aspect){
    onReady?.(tx)
  }
  return tx
}
function group(root,x=0,y=0,z=0){
  const g=new T.Group();root.add(g);g.position.set(x,y,z);return g
}
function part(g,geometry,c,x,y,z,light=false){
  const m=new T.Mesh(geometry,light?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.68}))
  g.add(m);m.position.set(x,y,z);return m
}
const box=(g,c,x,y,z,w,h,d,lit)=>part(g,new T.BoxGeometry(w,h,d),c,x,y,z,lit)
function mat(c,o={}){
  if(o.lit)return new T.MeshBasicMaterial({color:c,side:o.side||T.FrontSide,transparent:!!o.op,opacity:o.op??1,depthWrite:o.dw??true})
  return new T.MeshStandardMaterial({
    color:c,roughness:o.r??.52,metalness:o.m??.18,side:o.side||T.FrontSide,
    emissive:o.em??0x000000,emissiveIntensity:o.ei??0,
    transparent:!!o.op,opacity:o.op??1,map:o.map||null
  })
}
function mesh(g,geometry,material,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  const m=new T.Mesh(geometry,material)
  m.position.set(x,y,z);m.rotation.set(rx,ry,rz);g.add(m);return m
}
function tube(pts,r,segs=16,radSegs=7){
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
  return new T.TubeGeometry(curve,segs,r,radSegs,false)
}
function shadowTex(){
  if(typeof document==='undefined')return null
  try{
    const c=document.createElement('canvas');c.width=c.height=64
    const g=c.getContext('2d');if(!g)return null
    const rad=g.createRadialGradient(32,32,2,32,32,30)
    rad.addColorStop(0,'rgba(8,14,28,.62)');rad.addColorStop(.55,'rgba(8,14,28,.25)');rad.addColorStop(1,'rgba(8,14,28,0)')
    g.fillStyle=rad;g.fillRect(0,0,64,64)
    const tx=new T.CanvasTexture(c);tx.userData={owned:true};return tx
  }catch{return null}
}
// Four ornate 3D Guofeng weapons aligned along +Z (used as 1st-person weapon & 3rd-person floating spirit weapon).
function rifle(g,kind,c,ghost=false){
  const op=ghost?.82:1
  const mGold=mat(gold,{r:.22,m:.9,op:ghost?op:0}),mSilver=mat(silver,{r:.20,m:.92,op:ghost?op:0}),mWood=mat(0x4b2a1e,{r:.7,m:.08,op:ghost?op:0})
  const mGlow=mat(c,{lit:true,op:ghost?.92:0}),mDark=mat(dark,{r:.42,m:.42,op:ghost?op:0})
  if(kind===0){
    // 亮银灵弩（诸葛连弩风）
    mesh(g,new T.BoxGeometry(.052,.062,.44),mWood,0,0,.04)
    mesh(g,new T.BoxGeometry(.060,.024,.50),mSilver,0,.032,.08)
    mesh(g,new T.BoxGeometry(.042,.12,.056),mWood,0,-.075,-.04,.24)
    mesh(g,new T.BoxGeometry(.070,.040,.076),mGold,0,.014,.25)
    mesh(g,tube([[-.19,.02,.18],[-.11,.03,.28],[0,.02,.31],[.11,.03,.28],[.19,.02,.18]],.015,18,6),mSilver)
    mesh(g,tube([[-.18,.02,.18],[0,.02,.04],[.18,.02,.18]],.005,8,5),mGlow)
    mesh(g,new T.CylinderGeometry(.009,.009,.44,7),mGlow,0,.05,.22,Math.PI/2)
    mesh(g,new T.ConeGeometry(.021,.08,5),mGold,0,.05,.46,Math.PI/2)
    return mesh(g,new T.SphereGeometry(.056,10,8),mat(0xffe178,{lit:true}),0,.05,.53)
  }
  if(kind===1){
    // 青釭星剑（古风灵剑）
    mesh(g,new T.CylinderGeometry(.015,.018,.19,8),mDark,0,0,-.08,Math.PI/2)
    mesh(g,new T.SphereGeometry(.026,8,6),mGold,0,0,-.185)
    mesh(g,new T.BoxGeometry(.155,.030,.040),mGold,0,0,.028)
    mesh(g,new T.OctahedronGeometry(.025),mGlow,0,0,.036)
    const sh=new T.Shape();sh.moveTo(0,-.015);sh.lineTo(.033,0);sh.lineTo(0,.015);sh.lineTo(-.033,0);sh.closePath()
    const blade=new T.ExtrudeGeometry(sh,{depth:.58,bevelEnabled:true,bevelThickness:.05,bevelSize:.004,bevelSegments:1})
    mesh(g,blade,mSilver,0,0,.048)
    mesh(g,new T.BoxGeometry(.013,.011,.50),mGlow,0,0,.31)
    mesh(g,tube([[0,0,-.185],[0,-.08,-.22],[0,-.15,-.20]],.01,8,5),mat(0xd8323e,{r:.68}))
    return mesh(g,new T.SphereGeometry(.064,10,8),mat(0x9ceeff,{lit:true}),0,0,.70)
  }
  if(kind===2){
    // 朱雀羽扇（鎏金羽扇）
    const fan=group(g,0,.02,.10);fan.rotation.x=.55
    mesh(fan,new T.CylinderGeometry(.015,.017,.14,8),mGold,0,-.05,0)
    mesh(fan,new T.OctahedronGeometry(.023),mGlow,0,.01,.015)
    const leafMat=mat(c,{r:.4,m:.22,side:T.DoubleSide,em:c,ei:.24,op:ghost?.88:0})
    mesh(fan,new T.RingGeometry(.055,.26,22,1,Math.PI/2-1.06,2.12),leafMat,0,.02,0)
    mesh(fan,new T.RingGeometry(.246,.272,22,1,Math.PI/2-1.06,2.12),mat(gold,{lit:true,side:T.DoubleSide}),0,.02,.003)
    for(let i=-3;i<=3;i++){
      const a=i*.31
      mesh(fan,new T.BoxGeometry(.009,.25,.007),mGold,Math.sin(a)*.125,.02+Math.cos(a)*.125,.004,0,0,-a)
    }
    return mesh(g,new T.SphereGeometry(.068,10,8),mat(0xffd268,{lit:true}),0,.12,.44)
  }
  // 3 龙胆神枪
  mesh(g,new T.CylinderGeometry(.016,.019,.84,9),mWood,0,0,.10,Math.PI/2)
  for(const z of [-.18,.14,.45])mesh(g,new T.CylinderGeometry(.023,.023,.034,10),mGold,0,0,z,Math.PI/2)
  mesh(g,new T.ConeGeometry(.050,.11,10),mat(0xd82832,{r:.62,em:0x400608,ei:.25}),0,0,.48,-Math.PI/2)
  mesh(g,new T.ConeGeometry(.040,.25,6),mSilver,0,0,.62,Math.PI/2)
  mesh(g,new T.BoxGeometry(.013,.013,.17),mGlow,0,0,.56)
  mesh(g,new T.TorusGeometry(.052,.010,6,14,Math.PI),mGold,0,.02,.51,0,Math.PI/2,Math.PI/2)
  return mesh(g,new T.SphereGeometry(.072,10,8),mat(0xffe178,{lit:true}),0,0,.76)
}
// Dual-angle HD-2D anime-Guofeng hero rig: crisp hand-painted front & back views + 3D aura, shadow, spirit weapon & live motion.
function soldier(root,look){
  const [id,k,gun]=look
  const art=HERO_ART[id]||HERO_ART[0]
  const paletteHex=options[1][k][2]
  const auraHex=k===0?art.accent:paletteHex
  const body=group(root),torso=group(body,0,.90)

  // Soft ground contact shadow + subtle attire-themed spirit ring under boots
  const sTex=shadowTex()
  const shadow=mesh(body,new T.CircleGeometry(.40,20),new T.MeshBasicMaterial({
    color:sTex?0xffffff:0x0b1222,map:sTex,transparent:true,opacity:sTex?.95:.35,depthWrite:false
  }),0,.016,0,-Math.PI/2)
  shadow.renderOrder=1
  const auraRing=mesh(body,new T.RingGeometry(.33,.40,28),mat(auraHex,{lit:true,side:T.DoubleSide,op:.48,dw:false}),0,.028,0,-Math.PI/2)
  auraRing.renderOrder=2

  // Anime-Guofeng dual-angle hero card (automatically flips front/back relative to camera angle)
  const baseW=.88,baseH=1.80
  const baseTint=new T.Color(0xffffff)
  if(k>0)baseTint.lerp(new T.Color(paletteHex),.12)
  const hurtTint=new T.Color(0xff7888)
  const cardMat=new T.MeshBasicMaterial({
    color:baseTint.clone(),transparent:true,alphaTest:.16,side:T.DoubleSide
  })
  const heroCard=mesh(torso,new T.PlaneGeometry(baseW,baseH),cardMat,0,.02,0)
  heroCard.name='patrol-helmet'
  let showingBack=true,frontTex=null,backTex=null
  function applyCard(back){
    showingBack=back
    const tx=back?backTex||frontTex:frontTex||backTex
    if(tx&&cardMat.map!==tx){cardMat.map=tx;cardMat.needsUpdate=true}
    const asp=tx?.userData?.aspect
    if(asp)heroCard.scale.x=Math.min(1.56,Math.max(.95,asp*baseH/baseW))
  }
  frontTex=loadArt(art.front,()=>applyCard(showingBack))
  backTex=loadArt(art.back,()=>applyCard(showingBack))
  applyCard(true)

  // Floating Guofeng back spirit halo (`field-pack`) — reflects unlocked attire palette in 3D space!
  const pack=group(torso,0,.22,-.25)
  pack.name='field-pack'
  const haloGroup=group(pack,0,0,0)
  mesh(haloGroup,new T.TorusGeometry(.27,.009,8,32),mat(auraHex,{lit:true,op:.36,dw:false}))
  mesh(haloGroup,new T.TorusGeometry(.22,.005,6,24),mat(gold,{lit:true,op:.30,dw:false}))
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2
    mesh(haloGroup,new T.OctahedronGeometry(.020),mat(auraHex,{lit:true,op:.68,dw:false}),Math.cos(a)*.27,Math.sin(a)*.27,0)
  }

  // Floating 3D spirit weapon companion (`carried-weapon`) — child of `torso`, emits shots & sways on walk!
  const grip=group(torso,.02,.12,.48)
  grip.name='carried-weapon'
  const spiritWrap=group(grip,0,0,0);spiritWrap.scale.setScalar(.54)
  const flash=rifle(spiritWrap,gun,auraHex,true);flash.visible=false

  // Respawn rising spirit ring
  const respawnRing=mesh(body,new T.TorusGeometry(.39,.030,8,28),mat(auraHex,{lit:true,op:.78,dw:false}),0,.12,0,Math.PI/2)
  respawnRing.visible=false

  return {
    body,flash,
    faceCam(cam,yaw,top=false){
      const dx=cam.position.x-body.position.x,dz=cam.position.z-body.position.z
      const dot=dx*Math.sin(yaw)+dz*Math.cos(yaw)
      applyCard(dot<=.12)
      heroCard.rotation.y=Math.atan2(dx,dz)-body.rotation.y
      heroCard.rotation.x=top?-.62:0
    },
    pose(step,moving,firing,dodge=0,sprint=false,hurt=0,respawn=0){
      const stride=moving?Math.sin(step):0
      const breath=Math.sin(step*.45)
      torso.position.y=.90+(moving?(sprint?.072:.044)*Math.abs(stride):.012*breath)-.10*Math.abs(dodge)
      torso.rotation.z=.32*dodge+(moving?.042*stride:0)
      torso.rotation.x=(firing?-.075:sprint&&moving?.09:0)-.16*hurt
      heroCard.scale.y=1+(moving?-.025*Math.abs(stride):.012*breath)
      grip.rotation.y=moving&&!firing?.14+.03*Math.sin(step):0
      grip.rotation.x=moving&&!firing?.11:0
      grip.position.y=.12+.035*Math.sin(step*.8)
      if(firing){
        const sw=Math.sin(step*6.5)
        spiritWrap.position.z=.18+.14*Math.abs(sw)
        spiritWrap.rotation.set(gun===1?-.45*sw:gun===2?-.55*Math.abs(sw):-.16,gun===1||gun===2?.75*sw:0,gun===2?.45*sw:0)
      }else{
        spiritWrap.position.z=0
        spiritWrap.rotation.set(0,0,0)
      }
      flash.visible=firing
      haloGroup.rotation.z=step*(sprint?.55:.28)
      auraRing.scale.setScalar(1+.06*Math.sin(step*.7))
      shadow.scale.setScalar(1-.16*Math.abs(dodge))
      if(hurt>0)cardMat.color.copy(baseTint).lerp(hurtTint,Math.min(1,hurt*1.2))
      else cardMat.color.copy(baseTint)
      respawnRing.visible=respawn>0
      if(respawn>0){
        respawnRing.position.y=.12+(1-respawn)*1.55
        respawnRing.scale.setScalar(.85+(1-respawn)*.45)
        respawnRing.material.opacity=.85*respawn
      }
    }
  }
}
function dispose(root){
  root.traverse(m=>{
    if(m.geometry!==G.rock)m.geometry?.dispose()
    if(m.material?.map?.userData?.owned)m.material.map.dispose()
    m.material?.dispose()
    if(m.isInstancedMesh)m.dispose()
  });root.clear()
}
export function heroArt(id){return HERO_ART[id]||HERO_ART[0]}
function engine(canvas){
  const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  r.setPixelRatio(Math.min(devicePixelRatio,1.8));return r
}
// Direct high-res anime-Guofeng hero artwork URL for locker portrait showcase (keeps compatibility with callers).
export function portrait(canvas,look,showBack=false){
  const art=heroArt(look?.[0]||0)
  return showBack?art.back:art.front
}
function setting(scene,map){
  const tick=wallField(scene,map.zone)
  const rim=new T.DirectionalLight(0x9bd2ff,.85);rim.position.set(4,7,-6);scene.add(rim)
  const step=stone('block',{color:0xbda889}),timber=stone('planks',{color:0x995632})
  const brick=(mat,w,h,d,x,y,z)=>{
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat)
    m.position.set(x,y,z-38);scene.add(m)
  }
  for(const center of [13,-14]){
    for(let j=-12;j<12;j++){
      const z=center+j*.5+.25
      const y=floorAt(0,z)
      brick(step,6.2,2.1,.51,0,y-1.05,z)
      if(j%3===0)for(const side of [-1,1])brick(timber,.18,.88,.18,side*2.94,y+.44,z)
    }
  }
  for(const h of map.obstacles){
    const y=floorAt(h.x,h.z)
    brick(timber,1.55,2.1,1.55,h.x,y+.88,h.z)
    for(const k of [.12,1.78])brick(step,1.61,.16,1.61,h.x,y+k,h.z)
  }
  return tick
}
// Camera offset along the weapon side. Fall back to a centered view by cover.
function shoulderOffset(a,x,dz,back,obstacles){
  for(let side=Math.min(1.08,back*.4);side>.01;side-=.12){
    const cx=a.x-back*x+side*dz,cz=a.z-back*dz-side*x
    if(Math.abs(cx)<2.98&&!obstacles.some(h=>Math.hypot(cx-h.x,cz-h.z)<1.14))return side
  }
  return 0
}
// One set of meshes per player, reused for every frame and shot (3 top-level scene groups: shield, trail, ripple).
function combatFx(scene,gunKind=0){
  const addFx=(p,geo,col,op=.85,side=T.FrontSide)=>{
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,side}))
    p.add(m);return m
  }
  // 1. Multi-layer Guofeng energy shield dome + rotating rune rings
  const shield=new T.Group();scene.add(shield);shield.visible=false
  const dome=addFx(shield,new T.SphereGeometry(1,20,12),0x47dfff,.18)
  dome.scale.set(.74,1.14,.74)
  const sRing1=addFx(shield,new T.TorusGeometry(.78,.026,6,28),0x8ef2ff,.52)
  sRing1.rotation.x=Math.PI/2
  const sRing2=addFx(shield,new T.TorusGeometry(.74,.018,6,24),0xffdf80,.42)
  sRing2.rotation.y=Math.PI/3

  // 2. Weapon-specific projectile trail (0 灵弩青金箭 / 1 星剑月牙波 / 2 羽扇赤焰流 / 3 龙枪雷霆束)
  const palette=[[0x7cf0ff,0xffe282],[0x8aeaff,0xdbf8ff],[0xff8838,0xffe066],[0x9ee8ff,0xffd460]][gunKind]||[0xffd57a,0xfff2b2]
  const trail=new T.Group();scene.add(trail);trail.visible=false
  const core=addFx(trail,new T.CylinderGeometry(.016,.032,1,8),0xffffff,.95)
  const sheath=addFx(trail,new T.CylinderGeometry(.045,.075,1,8),palette[0],.55)
  const accentFx=gunKind===1
    ?addFx(trail,new T.TorusGeometry(.36,.036,6,18,Math.PI),palette[0],.92,T.DoubleSide)
    :gunKind===2
    ?addFx(trail,new T.ConeGeometry(.24,.52,8,1,true),palette[0],.78,T.DoubleSide)
    :addFx(trail,new T.TorusGeometry(.18,.024,6,18),palette[1],.88)
  if(gunKind===1)accentFx.rotation.z=-Math.PI/2
  if(gunKind===3){
    const ringB=addFx(trail,new T.TorusGeometry(.24,.018,6,16),palette[0],.75)
    ringB.rotation.x=Math.PI/2;ringB.position.y=.18
  }

  // 3. Multi-ring impact shockwave + radiant star burst (命中金 / 破盾青 / 反弹紫金)
  const ripple=new T.Group();scene.add(ripple);ripple.visible=false
  const outerRing=addFx(ripple,new T.RingGeometry(.72,1,24),0xffc559,.95,T.DoubleSide)
  const innerRing=addFx(ripple,new T.RingGeometry(.34,.56,6),0xfff0a8,.85,T.DoubleSide)
  const flashCore=addFx(ripple,new T.CircleGeometry(.34,14),0xffffff,.75,T.DoubleSide)

  const up=new T.Vector3(0,1,0),start=new T.Vector3(),delta=new T.Vector3()
  return (p,actor,muzzle,t,until,visible,cam)=>{
    shield.visible=visible&&!!(p.shield||p.reflect||p.readShield)
    if(shield.visible){
      shield.position.copy(actor.body.position);shield.position.y+=.96
      const col=p.reflect?0xe89eff:p.readShield&&!p.shield?0x72ffd4:0x47dfff
      dome.material.color.setHex(col)
      dome.material.opacity=.15+.05*Math.sin(t*.006)
      sRing1.material.color.setHex(col)
      sRing1.rotation.z=t*.003
      sRing2.material.color.setHex(p.reflect?0xffd980:col)
      sRing2.rotation.x=t*.0024;sRing2.rotation.y=t*.0032
    }
    const age=t-until+145
    const active=visible&&until>0&&Number.isFinite(p.impactX)&&Number.isFinite(p.impactZ)
    trail.visible=active&&age<145
    ripple.visible=active&&age>=40&&age<320
    if(!trail.visible&&!ripple.visible)return
    ripple.position.set(p.impactX,floorAt(p.impactX,p.impactZ)+1.32,p.impactZ-38)
    if(trail.visible){
      muzzle.getWorldPosition(start)
      delta.subVectors(ripple.position,start)
      const len=Math.max(.05,delta.length())
      trail.position.copy(start).addScaledVector(delta,.5)
      trail.quaternion.setFromUnitVectors(up,delta.normalize())
      core.scale.set(1,len,1);sheath.scale.set(1,len,1)
      const prog=Math.max(0,Math.min(1,age/145))
      const fade=1-prog
      core.material.opacity=.96*fade;sheath.material.opacity=.55*fade
      accentFx.position.y=(prog-.5)*len*.85
      accentFx.scale.setScalar(.85+prog*.65)
      accentFx.material.opacity=.92*fade
      if(gunKind!==1)accentFx.rotation.y=t*.02
    }
    if(ripple.visible){
      const rp=Math.max(0,Math.min(1,age/320))
      const col=p.impact==='反弹'?0xea9cff:p.impact==='破盾'?0x66f0ff:0xffc852
      ripple.quaternion.copy(cam.quaternion)
      ripple.scale.setScalar(.22+age*.0021)
      outerRing.material.color.setHex(col);outerRing.material.opacity=1-rp
      innerRing.material.color.setHex(p.impact==='命中'?0xfff2a8:col)
      innerRing.rotation.z=t*.008
      innerRing.material.opacity=(1-rp)*.88
      flashCore.material.opacity=Math.max(0,1-rp*1.9)*.8
    }
  }
}
export function stageView(canvas,radar,i,looks){
  const r=engine(canvas),scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.035,800)
  r.toneMapping=T.ACESFilmicToneMapping
  let yaw=i?0:Math.PI,tilt=0,tick,drag,map,actors,effects,ring,token,trap,flash,weapon,frame,world,top=false,first=false
  const times=[0,0],shots=[0,0],last=[{},{}]
  function buildFpWeapon(look){
    if(weapon){dispose(weapon);cam.remove(weapon)}
    const isFan=look[2]===2
    weapon=group(cam,isFan?.24:.20,isFan?-.28:-.19,isFan?-.50:-.40);weapon.rotation.y=Math.PI+(isFan?.28:0)
    const art=heroArt(look[0])
    flash=rifle(weapon,look[2],look[1]?options[1][look[1]][2]:art.accent,false)
    mesh(weapon,new T.CylinderGeometry(.042,.052,.22,10),mat(options[1][look[1]][2],{r:.52,m:.22}),.04,-.12,-.16,Math.PI/2.3)
    mesh(weapon,new T.SphereGeometry(.042,10,8),mat(0xf5d4be,{r:.6}),.02,-.06,-.02)
  }
  function setup(){
    dispose(scene);cam.clear();scene.add(cam);weapon=null
    map=layout(world.map);tick=setting(scene,map)
    actors=looks.map(l=>soldier(scene,l))
    effects=looks.map(l=>combatFx(scene,l[2]))
    buildFpWeapon(looks[i])
    // Ornate double-ring Guofeng beacon circle + vertical golden guiding beam
    ring=group(scene,0,.14,0)
    mesh(ring,new T.TorusGeometry(.96,.065,8,36),mat(0xffd858,{lit:true}),0,0,0,Math.PI/2)
    mesh(ring,new T.TorusGeometry(.72,.028,6,28),mat(0x84f0ff,{lit:true,op:.75,dw:false}),0,.05,0,Math.PI/2)
    mesh(ring,new T.CylinderGeometry(.82,.94,2.8,24,1,true),new T.MeshBasicMaterial({color:0xffd866,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),0,1.4,0)
    token=group(scene)
    const mGold=mat(gold,{r:.22,m:.9}),mJade=mat(0x74f2e8,{lit:true}),mLacquer=mat(0x8d2219,{r:.45,m:.18})
    if(map.mode===0){
      // 朱漆鎏金宝箱（弧顶箱盖 + 铜金包边 + 悬浮星玉）
      mesh(token,new T.BoxGeometry(1.06,.54,.68),mLacquer,0,.28,0)
      const lid=mesh(token,new T.CylinderGeometry(.34,.34,1.06,14,1,false,0,Math.PI),mLacquer,0,.55,0,0,0,Math.PI/2)
      lid.rotation.x=-Math.PI/2
      for(const x of [-.42,0,.42])mesh(token,new T.BoxGeometry(.09,.62,.73),mGold,x,.34,0)
      mesh(token,new T.BoxGeometry(1.10,.07,.73),mGold,0,.54,0)
      mesh(token,new T.OctahedronGeometry(.11),mJade,0,.48,.37)
      mesh(token,new T.OctahedronGeometry(.16),mat(0xffe066,{lit:true}),0,1.15,0)
    }else if(map.mode===1){
      // 龙首赤金战旗
      mesh(token,new T.CylinderGeometry(.042,.048,2.6,10),mat(0x4b2a1e,{r:.6}),0,1.3,0)
      mesh(token,new T.ConeGeometry(.09,.30,6),mGold,0,2.72,0)
      mesh(token,new T.BoxGeometry(.98,.62,.05),mat(0xc82628,{r:.5,em:0x420606,ei:.3}),.49,2.16,0)
      mesh(token,new T.BoxGeometry(1.00,.08,.06),mGold,.49,2.46,0)
      mesh(token,new T.BoxGeometry(1.00,.08,.06),mGold,.49,1.86,0)
      mesh(token,new T.OctahedronGeometry(.13),mat(0xffe066,{lit:true}),.49,2.16,.04)
    }else if(map.mode===2){
      // 鎏金星门牌楼
      for(const x of [-1.05,1.05]){
        mesh(token,new T.CylinderGeometry(.11,.14,2.55,10),mLacquer,x,1.27,0)
        mesh(token,new T.BoxGeometry(.34,.22,.34),mGold,x,.11,0)
      }
      mesh(token,new T.BoxGeometry(2.55,.22,.32),mGold,0,2.58,0)
      mesh(token,new T.BoxGeometry(2.85,.14,.42),mLacquer,0,2.76,0)
      mesh(token,new T.PlaneGeometry(1.9,2.35),new T.MeshBasicMaterial({color:0x6ce8ff,transparent:true,opacity:.24,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),0,1.28,0)
    }else{
      // 观星玉台与浑天双环
      mesh(token,new T.CylinderGeometry(.52,.72,.28,12),mat(metal,{r:.35,m:.75}),0,.14,0)
      mesh(token,new T.TorusGeometry(.56,.04,6,20),mGold,0,.28,0,Math.PI/2)
      mesh(token,new T.OctahedronGeometry(.42),mJade,0,1.12,0)
      mesh(token,new T.TorusGeometry(.64,.035,6,24),mGold,0,1.12,0,.5,.4)
      mesh(token,new T.TorusGeometry(.52,.025,6,20),mat(0xffd466,{lit:true}),0,1.12,0,-.6,.9)
    }
    // 烈焰流火轮（发光白热核心 + 橙红光晕 + 双层旋火金环）
    trap=group(scene,0,.72,0)
    mesh(trap,new T.IcosahedronGeometry(.36,1),mat(0xfff1a8,{lit:true}))
    mesh(trap,new T.IcosahedronGeometry(.54,1),new T.MeshBasicMaterial({color:0xff4c24,transparent:true,opacity:.68,depthWrite:false,blending:T.AdditiveBlending}))
    const tr1=mesh(trap,new T.TorusGeometry(.82,.055,6,22),mat(0xff9c34,{lit:true}))
    const tr2=mesh(trap,new T.TorusGeometry(.72,.040,6,20),mat(0xffe066,{lit:true}))
    tr2.rotation.x=Math.PI/2;tr1.rotation.y=.5
    trap.userData={tr1,tr2}
  }
  const pt=e=>(document.body?.classList?.contains?.('force-land')&&typeof innerWidth==='number'&&innerWidth<innerHeight)?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY}
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    drag=pt(e)
  }
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId)||top)return
    const p=pt(e)
    yaw-=(p.x-drag.x)*.009
    tilt=Math.max(-.42,Math.min(.48,tilt-(p.y-drag.y)*.005))
    drag=p
  }
  canvas.onlostpointercapture=()=>drag=null
  function draw(t){
    frame=requestAnimationFrame(draw)
    if(!G.rock||!world||!canvas.clientWidth||!canvas.clientHeight)return
    if(map?.id!==world.map)setup()
    const w=canvas.clientWidth,h=canvas.clientHeight,fov=w>h?56:70
    if(cam.aspect!==w/h||cam.fov!==fov||canvas.width!==Math.floor(w*r.getPixelRatio())){cam.fov=fov;cam.aspect=w/h;cam.updateProjectionMatrix();r.setSize(w,h,false)}
    const a=world.p[i],b=world.p[1-i],g=target(world,i),z=hazard(world)
    const y=floorAt(a.x,a.z),x=Math.sin(yaw),dz=Math.cos(yaw)
    if(top){
      cam.position.set(0,y+13,a.z-37.99);cam.lookAt(0,y,a.z-38)
    }else{
      let back=first?0:3.05
      while(back>.1){
        const cx=a.x-back*x,cz=a.z-back*dz
        if(Math.abs(cx)<2.98&&!map.obstacles.some(h=>Math.hypot(cx-h.x,cz-h.z)<1.14))break
        back-=.15
      }
      const side=shoulderOffset(a,x,dz,back,map.obstacles)*.68
      const cz=a.z-back*dz-side*x
      cam.position.set(a.x-back*x+side*dz,first?y+1.56:Math.max(y+2.18,floorAt(0,cz)+1.24),cz-38)
      cam.lookAt(a.x+4*x,y+1.34+tilt*6,a.z-38+4*dz)
    }
    weapon.visible=first
    actors.forEach((actor,k)=>{
      const prev=last[k]
      const p=world.p[k]
      if(p.shots!==shots[k]){shots[k]=p.shots;times[k]=t+145}
      if(prev.hp>p.hp)prev.hit=t+230
      if(prev.down<p.down)prev.respawn=t+900
      prev.hp=p.hp;prev.down=p.down
      if(prev.x!==p.x||prev.z!==p.z){
        prev.x=p.x;prev.z=p.z;prev.until=t+165
      }
      actor.body.position.set(p.x,floorAt(p.x,p.z)+.02,p.z-38)
      const faceYaw=k===i?yaw:Math.atan2(a.x-b.x,a.z-b.z)
      actor.body.rotation.y=faceYaw
      actor.body.visible=k===i?!first:!p.hidden
      actor.faceCam(cam,faceYaw,top)
      const lean=p.evade?Math.sin(Math.PI*p.evade/.3)*(p.dx<0?-1:1):0
      const sprint=p.fuel>0||!!p.evade
      prev.phase=(prev.phase||0)+Math.min(80,t-(prev.t??t))*(sprint?.017:.011)
      prev.t=t
      actor.pose(prev.phase,prev.until>t,times[k]>t,lean,sprint,Math.max(0,((prev.hit||0)-t)/230),Math.max(0,((prev.respawn||0)-t)/900))
    })
    flash.visible=times[i]>t;weapon.position.z=(looks[i][2]===2?-.50:-.40)+(flash.visible?.06:0)
    for(let k=0;k<2;k++){
      effects[k](world.p[k],actors[k],k===i&&first?flash:actors[k].flash,t,times[k],k===i||!world.p[k].hidden,cam)
    }
    ring.position.set(g.x,floorAt(g.x,g.z)+.18+Math.sin(t*.004)*.06,g.z-38);ring.rotation.y=t*.002
    token.position.set(g.x,floorAt(g.x,g.z),g.z-38)
    if(map.mode===1&&world.flag>=0){
      const owner=world.p[world.flag]
      token.position.set(owner.x,floorAt(owner.x,owner.z),owner.z-38);token.visible=(world.flag!==i||top)&&!owner.hidden
    }
    token.rotation.y=map.mode===3?t*.002:yaw
    trap.position.set(z.x,floorAt(z.x,z.z)+.72+Math.sin(t*.006)*.08,z.z-38);trap.rotation.y=t*.004
    if(trap.userData?.tr1){trap.userData.tr1.rotation.x=t*.006;trap.userData.tr2.rotation.z=-t*.005}
    tick(t/1000,cam);r.render(scene,cam)
    if(!radar)return
    const c=radar.getContext('2d')
    c.fillStyle='#051128';c.fillRect(0,0,220,180)
    function dot(o,color,size){c.fillStyle=color;c.beginPath();c.arc(110+o.x*28,90+o.z*3.6,size,0,Math.PI*2);c.fill()}
    c.fillStyle='#4a525f';c.fillRect(24,0,172,180)
    c.fillStyle='#84654e';for(const v of [-14,13])c.fillRect(24,78+v*3.6,172,24)
    for(const h of map.obstacles)dot(h,'#6987a3',11)
    dot(g,'#ffe246',12);dot(z,'#ff8530',8);if(!b.hidden)dot(b,'#fa466a',7);dot(a,'#44edff',8)
  }
  frame=requestAnimationFrame(draw)
  return {update:s=>world=s,
    setLook:(k,nextLook)=>{
      looks[k]=[...nextLook]
      if(actors?.[k]){
        const prevPos=actors[k].body.position.clone(),prevRot=actors[k].body.rotation.y
        dispose(actors[k].body);scene.remove(actors[k].body)
        actors[k]=soldier(scene,looks[k])
        actors[k].body.position.copy(prevPos);actors[k].body.rotation.y=prevRot
      }
      if(k===i&&weapon)buildFpWeapon(looks[i])
    },
    direction:(dx,dy)=>top?{x:dx,z:dy}:{x:-dx*Math.cos(yaw)-dy*Math.sin(yaw),z:dx*Math.sin(yaw)-dy*Math.cos(yaw)},
    face(){const a=world.p[i],b=world.p[1-i];if(!b.hidden)yaw=Math.atan2(b.x-a.x,b.z-a.z);tilt=0},
    toggle:()=>{
    if(top){top=false;return '第一人称'}
    if(first){first=false;top=true;return '跟随视角'}
    first=true;return '俯视地图'
  },dispose(){cancelAnimationFrame(frame);dispose(scene);r.dispose();r.forceContextLoss()}}
}
