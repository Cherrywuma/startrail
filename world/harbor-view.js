import * as T from 'three'
import {isResting} from './rest.js'
import {actor as makeActor,protagonist,mentor} from './learning-character.js?v=learn4'
import {story} from './learning-story.js?v=learn4'
export function dock(canvas,onPick,onCollect){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.1,130)
 scene.background=new T.Color(0x98daef)
 scene.fog=new T.FogExp2(0xd7edf4,.012)
 const shape=new T.BoxGeometry(),mats=new Map(),fixed=new Map()
 function group(parent=scene){const g=new T.Group();parent.add(g);return g}
 const port=group(),truck=group(port),load=group(),hook=group(),coins=[],targets=[]
 function box(p,x,y,z,w,h,d,color,tilt=0){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.78}))
  const m=new T.Mesh(shape,mats.get(color))
  m.scale.set(w,h,d);m.position.set(x,y,z);m.rotation.z=tilt
  if(p===port){
   if(!fixed.has(color))fixed.set(color,[])
   m.updateMatrix();fixed.get(color).push(m.matrix)
  }else p.add(m)
  return m
 }
 const dark=0x20354b,gold=0xffab25,white=0xfaf3d9,red=0xe4563d,sea=0x168ea8
 scene.add(new T.HemisphereLight(0xfff6dd,0x9bb3ce,1.92))
 const sun=new T.DirectionalLight(0xffebcf,2.05)
 sun.position.set(6,12,4);scene.add(sun)
 box(port,0,-.87,0,110,.2,110,sea)
 for(let i=0;i<125;i++)box(port,(i*7.21%55)-27,-.75,(i*13.37%48)-24,.4+i%5*.35,.02,.065,0x6cd2d9)
 box(port,0,-.38,0,17,.72,14,0x647887)
 for(let x=-8;x<=8;x++)for(let z=-6;z<=6;z++)box(port,x,-.025,z,.98,.06,.98,(x+z)%2?0x899995:0x93a3a2)
 for(let i=-8;i<=8;i++){
  for(const z of [-6.7,6.7])box(port,i,.02,z,.85,.04,.22,i%2?gold:dark)
  for(const z of [-3.8,3.8])box(port,i,.02,z,.47,.02,.06,white)
 }
 for(let i=-6;i<=6;i++)for(const x of [-8.35,8.35])box(port,x,.01,i,.21,.05,.88,i%2?gold:dark)
 for(let i=-5;i<=5;i++){
  box(port,i*3,1,-20,2.94,3+i*i%5,4,0x648599)
  box(port,i*3,2.7,-20,1.6,3,2,0x829eae)
 }
 function container(x,y,z,col){
  box(port,x,y,z,2.72,1.13,1.23,col)
  for(let i=-5;i<=5;i++)box(port,x+i*.23,y,z+.625,.058,1.04,.04,col)
  for(const dx of [-1.29,1.29])box(port,x+dx,y,z,.055,1.14,1.26,dark)
 }
 for(let i=0;i<5;i++)container(-6+i*3,.64,-11,[red,gold,0x1c9c91,dark,red][i])
 box(port,0,-.14,-11,17,1.15,3.5,dark)
 box(port,0,.38,-11,17,.12,3.55,white)
 box(port,-6,1.48,-11,2,2.9,2.3,white)
 box(port,-6,2.5,-11,2.05,.45,2.36,dark)
 box(port,-6,3.4,-11,.9,1,1,red)
 for(const x of [-7,7]){
  for(const dx of [-.87,.87])box(port,x+dx,2.75,-6,.28,5.5,.34,gold)
  for(let j=0;j<4;j++)box(port,x,1+j*1.28,-6,.14,2.1,.18,gold,j%2?.95:-.95)
  box(port,x,5.6,-6,5.9,.35,.55,gold)
  box(port,x,5,-6,1.35,1.1,1.15,dark)
  box(port,x,5.1,-5.4,1,.52,.08,0x8ae3e1)
  box(port,x*.68,4.35,-6,.055,2.5,.05,dark)
  box(port,x*.68,3,-6,.47,.43,.35,red)
 }
 for(const [color,matrices] of fixed){
  const batch=new T.InstancedMesh(shape,mats.get(color),matrices.length)
  matrices.forEach((m,i)=>batch.setMatrixAt(i,m));port.add(batch)
 }
 // 可驾驶的叉车，车头指向本地负 z
 box(truck,0,.42,.08,1.05,.61,1.45,gold)
 box(truck,0,.75,.36,1,.25,.8,red)
 box(truck,0,1,.02,.73,.7,.7,0x224963)
 box(truck,0,1.43,0,1.09,.13,.97,gold)
 for(const x of [-.44,.44]){
  box(truck,x,.91,-.66,.09,1.72,.1,dark)
  box(truck,x,.12,-1.03,.12,.08,.83,dark)
  for(const z of [-.39,.5]){
   box(truck,x,.25,z,.3,.5,.5,dark)
   box(truck,x*1.35,.25,z,.05,.26,.26,white)
  }
 }
 truck.position.set(0,0,4.7)
 const profile=protagonist(),walker=makeActor(scene,profile,1.85),guide=makeActor(scene,mentor(story('5a','math',8),profile),2.05);walker.root.position.set(.94,0,4.7);guide.root.position.set(-5,0,3.3)
 for(const [x,z] of [[-4,4.6],[4.7,2.8],[-4.8,-2.8]]){
  const b=group(port);b.position.set(x,.75,z)
  box(b,0,0,0,.49,.49,.49,gold,.785);box(b,0,0,0,.22,.22,.59,white,.785);coins.push(b)
 }
 box(hook,0,2.5,0,.036,5,.036,dark);box(hook,0,.08,0,.51,.15,.44,gold)
 hook.visible=false
 let yaw=.47,pitch=.54,angle=.47,elev=.54,spread=0,play=true,viewName='自由',prev=[],last=0,frame,drive=null,drag=null,fly=null,stack=[],width=0,height=0
 const keys=new Set(),ray=new T.Raycaster()
 function paint(a,exploded=false,focus=-1){
  const w=a.length/2
  load.clear();targets.length=0;stack=[]
  fly=null;hook.visible=false
  a.forEach((h,i)=>{
   const x=i%w-(w-1)/2,z=Math.floor(i/w)-.5
   const base=box(load,x,.04,z,.98,.07,.98,0x30485a)
   base.userData.i=i;targets.push(base)
   for(let j=0;j<h;j++){
    const g=group(load),color=[0x18b59f,0xffb136,0xe95f4c][j]
    g.position.set(x,j+.57,z)
    const core=box(g,0,0,0,.96,.96,.96,color)
    core.userData.i=i;targets.push(core)
    for(const t of [-.36,.36]){
     box(g,t,0,0,.052,.985,.98,0x254759)
     box(g,0,t,0,.98,.048,.98,0x254759)
    }
    box(g,0,.49,0,.26,.02,.24,white)
    box(g,0,0,.49,.25,.19,.02,white)
    box(g,.49,0,0,.02,.19,.25,white)
    stack.push({g,j})
    if(i===focus&&j===h-1&&h>prev[i])fly={g,start:performance.now()}
   }
  })
  prev=a.slice();spread=exploded?.42:0
 }
 function look(k){
  viewName=k;play=k==='自由'
  const p={自由:[.4,.62],立体:[.64,.56],前:[0,0],右:[Math.PI/2,0],左:[-Math.PI/2,0],上:[0,Math.PI/2]}[k]
  ;[angle,elev]=p
  drive=null;keys.clear()
 }
 const ac=new AbortController(),on=(o,k,f)=>o.addEventListener(k,f,{signal:ac.signal})
 on(window,'keydown',e=>{if(play&&!isResting())keys.add(e.key.toLowerCase())})
 on(window,'keyup',e=>keys.delete(e.key.toLowerCase()))
 on(window,'blur',()=>{keys.clear();drive=null})
 on(canvas,'pointerdown',e=>{
  if(isResting())return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,elev,moved:false}
 })
 on(canvas,'pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)>6)drag.moved=true
  if(drag.moved){angle=drag.angle+dx*.012;elev=T.MathUtils.clamp(drag.elev+dy*.01,play?.22:0,1.57)}
 })
 on(canvas,'pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const tap=!drag.moved;drag=null
  if(!tap||isResting())return
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},camera)
  if(play){
   drive=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
  }else{
   const hit=ray.intersectObjects(targets,false)[0]
   if(hit)onPick(hit.object.userData.i)
  }
 })
 on(canvas,'pointercancel',()=>drag=null)
 const center=new T.Vector3(),dest=new T.Vector3(),delta=new T.Vector3()
 function loop(now){
  frame=requestAnimationFrame(loop)
  if(isResting()||document.hidden||!canvas.clientHeight){drive=null;keys.clear();return}
  if(now-last<30)return
  const dt=Math.min(.06,(now-last)/1000);last=now
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  if(w!==width||h!==height){renderer.setSize(w,h,false);width=w;height=h}
  yaw+=(angle-yaw)*.28;pitch+=(elev-pitch)*.28
  const pos=truck.position
  if(play){
   const move=(a,b)=>+(keys.has(a)||keys.has(b))
   const dx=move('d','arrowright')-move('a','arrowleft'),dz=move('s','arrowdown')-move('w','arrowup')
   if(dx||dz)drive=pos.clone().add(new T.Vector3(dx,0,dz).applyAxisAngle(new T.Vector3(0,1,0),yaw))
   if(drive){
    delta.subVectors(drive,pos)
    if(delta.length()<.08)drive=null
    else{
     truck.rotation.y=Math.atan2(-delta.x,-delta.z)
     pos.add(delta.clampLength(0,dt*5))
     pos.x=T.MathUtils.clamp(pos.x,-7,7);pos.z=T.MathUtils.clamp(pos.z,-4.6,5.5)
     if(Math.abs(pos.x)<3&&Math.abs(pos.z)<2.1){
      if(Math.abs(pos.x)-3>Math.abs(pos.z)-2.1)pos.x=3*Math.sign(pos.x||1)
      else pos.z=2.1*Math.sign(pos.z||1)
     }
    }
   }
   for(const b of coins){
    b.rotation.y=now*.002;b.position.y=.83+.17*Math.sin(now*.004+b.position.x)
    if(b.visible&&pos.distanceTo(b.position)<1.6){b.visible=false;onCollect(coins.filter(x=>!x.visible).length)}
   }
  }
  port.visible=play||pitch>.43
  truck.visible=play
  walker.root.visible=play||viewName==='立体';guide.root.visible=play
  if(play){walker.root.position.set(pos.x+.94,0,pos.z);walker.update(camera,drive?delta:null,now)}else{walker.root.position.set(-prev.length/4-1.0,0,1.35);walker.update(camera,fly?new T.Vector3(1,0,0):null,now)}guide.update(camera,null,now)
  coins.forEach(b=>{b.scale.setScalar(play?1:0)})
  for(const {g,j} of stack)g.position.y=.57+j*(1+spread)
  if(fly){
   let t=Math.min(1,(now-fly.start)/560)
   fly.g.position.y+=2.6*(1-t)**2
   hook.visible=t<1;hook.position.copy(fly.g.position);hook.position.y+=.54
   if(t===1)fly=null
  }
  if(play)dest.copy(pos).multiplyScalar(.68).setY(.9)
  else dest.set(0,1.32+spread,0)
  center.lerp(dest,.22)
  camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(28).add(center)
  camera.up.set(-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),-Math.cos(yaw)*Math.sin(pitch))
  camera.lookAt(center)
  const size=play?Math.max(10,13*h/w):Math.max(5.4,5.6*h/w)
  camera.top=size/2;camera.bottom=-size/2;camera.right=size*w/h/2;camera.left=-camera.right
  camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
 frame=requestAnimationFrame(loop)
 return {paint,look,close(){cancelAnimationFrame(frame);ac.abort();walker.close();guide.close();port.children.forEach(o=>o.dispose?.());shape.dispose();mats.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss()}}
}
