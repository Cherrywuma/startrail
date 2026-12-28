import * as T from 'three'
import {wallField,G,stone} from './world.js'
import './lands.js'
import {options,layout,hazard,target,rise,floorAt} from './league-rules.js'

const dark=0x162036,metal=0x526379
function group(root,x=0,y=0,z=0){
  const g=new T.Group();root.add(g);g.position.set(x,y,z);return g
}
function part(g,geometry,c,x,y,z,light=false){
  const m=new T.Mesh(geometry,light?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.68}))
  g.add(m);m.position.set(x,y,z);return m
}
const box=(g,c,x,y,z,w,h,d,lit)=>part(g,new T.BoxGeometry(w,h,d),c,x,y,z,lit)
function orb(g,c,x,y,z,w,h,d){
  const m=part(g,new T.SphereGeometry(1,14,10),c,x,y,z);m.scale.set(w,h,d);return m
}
function link(g,c,a,b,r){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start)
  const m=part(g,new T.CylinderGeometry(r*.85,r,v.length(),9),c,...start.addScaledVector(v,.5).toArray())
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m
}
function rifle(g,kind,c){
  const color=[metal,0x528eaa,0xe89731,0x942e38][kind]
  box(g,dark,0,0,-.19,.085,.12,.27)
  box(g,color,0,0,.09,.105,.14,.39)
  box(g,dark,0,-.11,.06,.065,.17,.08).rotation.x=.22
  box(g,c,0,.015,.18,.112,.024,.18,true)
  link(g,dark,[0,0,.23],[0,0,.57],kind===3?.075:.036)
  if(kind>0)link(g,metal,[0,.095,0],[0,.095,.2],.043)
  if(kind>1)for(let i=0;i<3;i++)part(g,new T.TorusGeometry(.079,.013,6,18),c,0,0,.34+.08*i,true)
  return orb(g,0xffcd52,0,0,.62,.08,.08,.15)
}
function soldier(root,look){
  const [id,k,gun]=look,c=options[1][k][2],skin=[0xdb986b,0xf6c99d,0x935735,0xc08564,0xb56d48,0xe9ae80][id]
  const body=group(root),torso=group(body,0,.91),legs=[]
  const w=id%2?.94:1.05
  torso.scale.x=w
  orb(torso,c,0,.28,0,.236,.344,.153)
  box(torso,dark,0,.34,.07,.364,.38,.225)
  for(const x of [-.12,0,.12])box(torso,metal,x,.23,.201,.099,.16,.05)
  box(torso,c,0,.45,.195,.17,.032,.012,true)
  box(torso,dark,0,.03,0,.39,.096,.28)
  // Keep the field pack attached to the moving chest, including during recoil.
  const pack=group(torso,0,.302,-.196)
  pack.name='field-pack'
  box(pack,dark,0,0,0,.31,.385,.154)
  box(pack,c,0,-.053,-.091,.27,.205,.064)
  for(const side of [-1,1])box(pack,metal,.095*side,0,-.119,.032,.348,.024)
  box(pack,0xffcc60,0,.106,-.082,.116,.031,.016,true)
  for(const side of [-1,1]){
    box(pack,0x79eaff,side*.043,-.05,-.127,.109,.022,.012,true).rotation.z=.54*side
  }
  link(pack,dark,[-.125,.12,-.04],[-.16,.41,-.04],.011)
  orb(torso,skin,0,.595,0,.077,.13,.076)
  const head=group(torso,0,.745,.018)
  orb(head,skin,0,0,0,.119,.154,.127)
  orb(head,skin,0,-.021,.119,.02,.027,.025)
  for(const side of [-1,1]){
    orb(head,dark,side*.047,.009,.116,.017,.008,.008)
    box(head,0x392620,side*.048,.032,.115,.048,.009,.009)
    orb(head,metal,side*.119,-.014,-.027,.032,.059,.043)
  }
  box(head,0x8d4740,0,-.067,.112,.055,.009,.01)
  orb(head,[0x29202a,0x402825,0x201b1b,0xb68758,0x362828,0x302448][id],0,.074,-.034,.126,.097,.132)
  if(id%2)orb(head,dark,0,-.046,-.151,.063,.16,.062).rotation.x=.46
  if(id<2){
    const helmet=group(head);helmet.name='patrol-helmet'
    orb(helmet,dark,0,.08,-.012,.157,.128,.168)
    orb(helmet,c,0,.111,-.012,.155,.11,.165)
    box(helmet,metal,0,.058,.13,.258,.023,.13)
    box(helmet,0x72f6ff,0,.081,-.178,.113,.02,.014,true)
    for(const side of [-1,1]){
      box(helmet,metal,side*.143,.004,-.025,.038,.115,.09)
      box(helmet,0xffbb47,side*.143,.002,-.073,.024,.067,.012,true)
    }
  }
  else if(id<4)box(head,c,0,.069,0,.254,.041,.265)
  else{orb(head,c,0,.101,0,.152,.107,.155);box(head,0x162c42,0,.01,.098,.236,.073,.085);box(head,0x6de9ff,0,.02,.142,.2,.009,.01,true)}
  for(const side of [-1,1]){
    const leg=group(body,.108*side,.91,0),knee=group(leg,0,-.431,0);legs.push({leg,knee,side})
    link(leg,c,[0,0,0],[0,-.43,0],.106)
    link(knee,metal,[0,0,0],[0,-.37,0],.084)
    orb(knee,dark,0,0,.053,.08,.103,.062)
    box(knee,dark,0,-.391,.032,.145,.166,.258)
    const elbow=[side*.298,.124,.132],hand=side===1?[.111,.34,.37]:[.111,.39,.655]
    orb(torso,c,side*.207,.442,0,.095,.107,.102)
    // Armoured shoulders, trim and belt pouches stay attached while running.
    orb(torso,metal,side*.235,.477,0,.114,.086,.127)
    box(torso,0xffbd55,side*.234,.482,-.124,.105,.026,.017,true)
    box(torso,dark,side*.18,.025,-.055,.097,.157,.17)
    box(torso,metal,side*.18,.055,-.146,.087,.055,.02)
    box(knee,dark,0,-.173,-.074,.148,.18,.053)
    link(torso,c,[side*.205,.437,0],elbow,.088);link(torso,metal,elbow,hand,.062)
    orb(torso,dark,...hand,.059,.062,.069)
    if(k===2||k===6)for(let j=0;j<3;j++)box(leg,dark,0,-.1-j*.1,.09,.13,.037,.028).rotation.z=.35*side
  }
  const grip=group(torso,.111,.445,.38)
  grip.name='carried-weapon'
  const flash=rifle(grip,gun,c);flash.visible=false
  return {body,flash,pose(step,moving,firing,dodge=0,sprint=false,hurt=0){
    const stride=moving?Math.sin(step):0
    torso.position.y=.91+(sprint?.042:.022)*Math.abs(stride)-.15*Math.abs(dodge)
    torso.rotation.z=.38*dodge+.035*stride
    torso.rotation.y=.068*stride
    grip.rotation.y=moving&&!firing?.12+.025*Math.sin(step):0
    grip.rotation.x=moving&&!firing?.11:0
    torso.rotation.x=(firing?-.082:sprint&&moving?.16:.02)-.14*hurt;flash.visible=firing
    for(const {leg,knee,side} of legs){
      const swing=side*Math.sin(step)
      leg.rotation.z=-side*.27*Math.abs(dodge)
      leg.rotation.x=moving?swing*(sprint?.74:.56)-.17:.12*side-.08
      knee.rotation.x=(moving?.18+Math.max(0,-swing)*(sprint?.9:.68):.13)+.43*Math.abs(dodge)
    }
  }}
}
function dispose(root){
  root.traverse(m=>{if(m.geometry!==G.rock)m.geometry?.dispose();m.material?.dispose();if(m.isInstancedMesh)m.dispose()});root.clear()
}
function lights(scene){
  scene.add(new T.HemisphereLight(0xfff7ed,0x8ea1cf,1.84))
  const sun=new T.DirectionalLight(0xffedd2,2.35);sun.position.set(-4,8,5);scene.add(sun)
}
function engine(canvas){
  const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  r.setPixelRatio(Math.min(devicePixelRatio,1.6));return r
}
export function portrait(canvas,look){
  const r=engine(canvas),scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.03,10)
  r.setSize(220,220,false);cam.position.set(1.64,1.32,2.79);cam.lookAt(0,.96,.09)
  lights(scene);soldier(scene,look).pose(0,false,false);r.render(scene,cam)
  const image=canvas.toDataURL()
  dispose(scene);r.dispose();r.forceContextLoss()
  return image
}
function setting(scene,map){
  const tick=wallField(scene,map.zone)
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
// One set of meshes per player, reused for every frame and shot.
function combatFx(scene){
  const shield=part(scene,new T.SphereGeometry(1,16,10),0x47dfff,0,0,0,true)
  shield.scale.set(.71,1.13,.71)
  const trail=part(scene,new T.CylinderGeometry(.013,.025,1,6),0xffd57a,0,0,0,true)
  const ripple=part(scene,new T.RingGeometry(.75,1,20),0xffc559,0,0,0,true)
  for(const mesh of [shield,trail,ripple]){
    mesh.visible=false
    Object.assign(mesh.material,{transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  }
  const up=new T.Vector3(0,1,0),start=new T.Vector3(),delta=new T.Vector3()
  return (p,actor,muzzle,t,until,visible,cam)=>{
    shield.visible=visible&&!!(p.shield||p.reflect||p.readShield)
    if(shield.visible){
      shield.position.copy(actor.body.position);shield.position.y+=.94
      shield.material.color.setHex(p.reflect?0xe5a2ff:0x47dfff)
      shield.material.opacity=.16+.05*Math.sin(t*.006)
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
      trail.scale.y=delta.length()
      trail.position.copy(start).addScaledVector(delta,.5)
      trail.quaternion.setFromUnitVectors(up,delta.normalize())
      trail.material.opacity=.96*(1-age/145)
    }
    if(ripple.visible){
      ripple.quaternion.copy(cam.quaternion)
      ripple.scale.setScalar(.17+age*.0019)
      ripple.material.opacity=1-age/320
      ripple.material.color.setHex(p.impact==='命中'?0xffc559:0x62eaff)
    }
  }
}
export function stageView(canvas,radar,i,looks){
  const r=engine(canvas),scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.035,800)
  r.toneMapping=T.ACESFilmicToneMapping
  let yaw=i?0:Math.PI,tilt=0,tick,drag,map,actors,effects,ring,token,trap,flash,weapon,frame,world,top=false,first=false
  const times=[0,0],shots=[0,0],last=[{},{}]
  function setup(){
    dispose(scene);cam.clear();scene.add(cam)
    map=layout(world.map);tick=setting(scene,map)
    actors=looks.map(l=>soldier(scene,l))
    effects=looks.map(()=>combatFx(scene))
    weapon=group(cam,.18,-.19,-.39);weapon.rotation.y=Math.PI
    flash=rifle(weapon,looks[i][2],options[1][looks[i][1]][2])
    for(const x of [-.01,.12])link(weapon,dark,[x+.08,-.23,-.14],[x,-.08,.23-x*2],.062)
    ring=part(scene,new T.TorusGeometry(.92,.079,8,32),0xffd54a,0,.14,0,true)
    token=group(scene)
    const gold=0xffc840
    if(map.mode===0){
      box(token,0x802e18,0,.38,0,1,.62,.65)
      for(const x of [-.39,.39])box(token,gold,x,.38,0,.08,.66,.69,true)
      box(token,gold,0,.51,0,1.02,.06,.69,true)
      box(token,gold,0,.48,.36,.15,.18,.06,true)
    }else if(map.mode===1){
      link(token,metal,[0,0,0],[0,2.5,0],.045)
      box(token,gold,.45,2.16,0,.92,.58,.04,true)
    }else if(map.mode===2){
      for(const x of [-1,1])box(token,gold,x,1.25,0,.13,2.5,.16,true)
      box(token,gold,0,2.5,0,2.14,.14,.16,true)
    }else{
      part(token,new T.CylinderGeometry(.46,.62,.22,12),metal,0,.11,0)
      part(token,new T.OctahedronGeometry(.45),gold,0,1,0,true)
    }
    trap=part(scene,new T.IcosahedronGeometry(.58,1),0xff412e,0,.66,0,true)
    for(let j=0;j<2;j++)part(trap,new T.TorusGeometry(.8,.04,6,18),0xffaf45,0,0,0,true).rotation.x=1.57*j
  }
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY}
  }
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId)||top)return
    yaw-=(e.clientX-drag.x)*.009
    tilt=Math.max(-.42,Math.min(.48,tilt-(e.clientY-drag.y)*.005))
    drag={x:e.clientX,y:e.clientY}
  }
  canvas.onlostpointercapture=()=>drag=null
  function draw(t){
    frame=requestAnimationFrame(draw)
    if(!G.rock||!world||!canvas.clientWidth||!canvas.clientHeight)return
    if(map?.id!==world.map)setup()
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(cam.aspect!==w/h||canvas.width!==Math.floor(w*r.getPixelRatio())){cam.aspect=w/h;cam.updateProjectionMatrix();r.setSize(w,h,false)}
    const a=world.p[i],b=world.p[1-i],g=target(world,i),z=hazard(world)
    const y=floorAt(a.x,a.z),x=Math.sin(yaw),dz=Math.cos(yaw)
    if(top){
      cam.position.set(0,y+13,a.z-37.99);cam.lookAt(0,y,a.z-38)
    }else{
      let back=first?0:2.85
      while(back>.1){
        const cx=a.x-back*x,cz=a.z-back*dz
        if(Math.abs(cx)<2.98&&!map.obstacles.some(h=>Math.hypot(cx-h.x,cz-h.z)<1.14))break
        back-=.15
      }
      const side=shoulderOffset(a,x,dz,back,map.obstacles)
      const cz=a.z-back*dz-side*x
      cam.position.set(a.x-back*x+side*dz,first?y+1.56:Math.max(y+2.29,floorAt(0,cz)+1.24),cz-38)
      cam.lookAt(a.x+4*x,y+1.46+tilt*6,a.z-38+4*dz)
    }
    weapon.visible=first
    actors.forEach((actor,k)=>{
      const prev=last[k]
      const p=world.p[k]
      if(p.shots!==shots[k]){shots[k]=p.shots;times[k]=t+145}
      if(prev.hp>p.hp||prev.down<p.down)prev.hit=t+230
      prev.hp=p.hp;prev.down=p.down
      if(prev.x!==p.x||prev.z!==p.z){
        prev.x=p.x;prev.z=p.z;prev.until=t+165
      }
      actor.body.position.set(p.x,floorAt(p.x,p.z)+.02,p.z-38)
      actor.body.rotation.y=k===i?yaw:Math.atan2(a.x-b.x,a.z-b.z)
      actor.body.visible=k===i?!first:!p.hidden
      const lean=p.evade?Math.sin(Math.PI*p.evade/.3)*(p.dx<0?-1:1):0
      const sprint=p.fuel>0||!!p.evade
      prev.phase=(prev.phase||0)+Math.min(80,t-(prev.t??t))*(sprint?.017:.011)
      prev.t=t
      actor.pose(prev.phase,prev.until>t,times[k]>t,lean,sprint,Math.max(0,((prev.hit||0)-t)/230))
    })
    flash.visible=times[i]>t;weapon.position.z=flash.visible?-.33:-.39
    for(let k=0;k<2;k++){
      effects[k](world.p[k],actors[k],k===i&&first?flash:actors[k].flash,t,times[k],k===i||!world.p[k].hidden,cam)
    }
    ring.position.set(g.x,floorAt(g.x,g.z)+.26+Math.sin(t*.004)*.1,g.z-38);ring.rotation.y=t*.002
    token.position.set(g.x,floorAt(g.x,g.z),g.z-38)
    if(map.mode===1&&world.flag>=0){
      const owner=world.p[world.flag]
      token.position.set(owner.x,floorAt(owner.x,owner.z),owner.z-38);token.visible=(world.flag!==i||top)&&!owner.hidden
    }
    token.rotation.y=map.mode===3?t*.002:yaw
    trap.position.set(z.x,floorAt(z.x,z.z)+.69,z.z-38);trap.rotation.y=t*.003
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
    direction:(dx,dy)=>top?{x:dx,z:dy}:{x:-dx*Math.cos(yaw)-dy*Math.sin(yaw),z:dx*Math.sin(yaw)-dy*Math.cos(yaw)},
    face(){const a=world.p[i],b=world.p[1-i];if(!b.hidden)yaw=Math.atan2(b.x-a.x,b.z-a.z);tilt=0},
    toggle:()=>{
    if(top){top=false;return '第一人称'}
    if(first){first=false;top=true;return '跟随视角'}
    first=true;return '俯视地图'
  },dispose(){cancelAnimationFrame(frame);dispose(scene);r.dispose();r.forceContextLoss()}}
}
