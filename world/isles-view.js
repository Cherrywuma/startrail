import * as T from 'three'
import {isResting} from './rest.js'
const colors=[0x3ac7cb,0x69acff,0x9bda69,0xffb45e,0xef8bbb,0xff775a,0x70d89f]
const blue=0x3caaff,red=0xff654c,gold=0xffc24c,green=0x62f4b3,white=0xfff5cd,navy=0x193d56
export function voyage(canvas,touch){
 const renderer=new T.WebGLRenderer({canvas,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-9,9,7,-7,.1,90)
 scene.background=new T.Color(0x133c5b)
 const sun=new T.DirectionalLight(0xfff0dc,2.25)
 sun.position.set(-5,8,10);scene.add(sun,new T.HemisphereLight(0xfffaff,0xbaccef,1.9))
 const shared=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,24).rotateX(Math.PI/2),new T.ConeGeometry(.5,1,6),new T.OctahedronGeometry(.6)]
 const mats=new Map(),stage=new T.Group(),sea=new T.Group(),boat=new T.Group()
 scene.add(stage,sea)
 function mesh(p,x,y,z,w,h,d,color,kind=0){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.84}))
  const m=new T.Mesh(typeof kind==='number'?shared[kind]:kind,mats.get(color))
  m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m
 }
 const B=(...args)=>mesh(stage,...args)
 function ship(p,x,y,z){
  mesh(p,x,y,z,1.4,.59,.32,navy)
  mesh(p,x,y,z+.18,1.22,.52,.16,white)
  mesh(p,x-.12,y,z+.4,.62,.47,.46,blue)
  mesh(p,x+.54,y,z+.32,.18,.51,.14,red)
 }
 ship(boat,0,0,0)
 for(let j=0;j<65;j++)mesh(sea,(j*7.27)%24-12,(j*11.7)%24-12,-1.3,.15+j%5*.15,.05,.03,0x23618a)
 let mode,turn=0,tilt=0,drag,anim=[],frame,disposed=false,goal=new T.Vector3(),arrive
 const ports=[[-4.8,3.35],[0,3.35],[4.8,3.35],[-5,0],[5,0],[-3.4,-3.65],[3.4,-3.65]]
 function clear(){
  for(const m of stage.children)if(!shared.includes(m.geometry))m.geometry.dispose()
  stage.clear();anim=[];boat.removeFromParent();arrive=null
 }
 function map(done){
  clear();mode=0;turn=0;tilt=.52
  ports.forEach(([x,y],j)=>{
   const c=colors[j]
   B(x,y,-.6,3.95,3.45,1,0x235e77,1)
   B(x,y,0,3.7,3.21,.37,c,1)
   B(x,y,.19,3.5,3,.09,0x37516a,1)
   for(let k=-1;k<=1;k++){
    const h=[1,1.6,.85][(k+j+1)%3],xx=x+k*.67
    B(xx,y+.4,.25+h/2,.54,.69,h,j%2?white:c)
    B(xx,y+.4,.27+h,.65,.8,.16,j%2?c:white)
    B(xx,y+.045,.23+h*.68,.32,.04,.17,navy)
   }
   for(let k=0;k<4;k++)B(x-.66+k*.44,y-1,.38,.26,.26,.24,done(j+1,k)?gold:navy,1)
  })
  scene.add(boat);boat.position.set(0,0,.35);goal.copy(boat.position)
 }
 function poly(pts,color){
  const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
  return B(0,0,.08,1,1,1,color,new T.ExtrudeGeometry(s,{depth:.23,bevelEnabled:false}))
 }
 function draw(t,x,demo=false){
  const {u,i,a,b,h,total}=t,[n,m,g]=x
  if(mode!==u){turn=0;tilt=u===1||u===3?0:.23}
  clear();mode=u
  B(0,0,-.61,15.65,10.7,.65,colors[u-1])
  B(0,0,-.32,15.3,10.34,.36,navy)
  function tile(x,y,w,h,c){return B(x,y,0,w,h,.15,c)}
  function dot(x,y,c,r=.7){return B(x,y,.32,r,r,.55,c,1)}
  if(u===1){
   if(i===0||i===2){
    for(let r=-2;r<=(i===2?2:3);r++)for(let k=-4;k<=4;k++)tile(k*1.48,r*1.48,1.4,1.4,0x285a73)
    if(i===0){
     dot(-4.44,-2.96,gold);dot((a-3)*1.48,(b-2)*1.48,green,1.34)
     ship(stage,(n-3)*1.48,(m-2)*1.48,.55)
    }else{
     tile(0,0,.12,9,gold);dot(-a*1.48,(3-b)*1.48,red,1);dot(n*1.48,(3-m)*1.48,blue,1)
    }
   }else{
    for(let k=0;k<12;k++)dot(4*Math.sin(k*Math.PI/6),4*Math.cos(k*Math.PI/6),k===0?gold:white,k%3?.28:.56)
    const r=n*t.dir*Math.PI/180
    B(1.7*Math.sin(r),1.7*Math.cos(r),.43,.35,3.55,.36,blue).rotation.z=-r
    dot(3.45*Math.sin(r),3.45*Math.cos(r),green);dot(0,0,gold)
   }
  }
  if(u===2){
   const bars=[[n,m],[a,m],[a,a+1,n,b],[a-2+n,a+2-n]][i]
   for(let k=0;k<=8;k++)tile(0,k-4,13,.045,0x608298)
   bars.forEach((v,j)=>{
    const px=(bars.length===2?[-2,2]:[-5,-2.5,2.5,5])[j]
    tile(px,-4.36,2,.34,j%2?gold:blue)
    for(let k=0;k<v;k++)B(px,k-3.5,.39,1.86,.91,.94,j%2?gold:blue)
   })
  }
  if(u===3){
   const left=-a/2,bot=-h/2,right=a/2,top=h/2,shift=(a-b)/2
   for(let y=-4;y<=4;y++)for(let x=-6;x<=6;x++)tile(x+.5,y+(h%2?0:.5),.96,.96,0x27546a)
   const pts=[
    [[left,bot],[right,bot],[right+2,top],[left+2,top]],
    [[left,bot],[right,bot],[left,top]],
    [[left,bot],[right,bot],[right-shift,top],[left+shift,top]],
    [[left,bot],[right,bot],[right,top-2],[right-b,top-2],[right-b,top],[left,top]]
   ][i]
   if(demo&&i===0){
    poly([[left+2,bot],[right,bot],[right+2,top],[left+2,top]],green)
    const moving=poly([[left,bot],[left+2,bot],[left+2,top]],gold)
    anim.push(s=>moving.position.x=a*(.5-.5*Math.cos(s*2)))
   }else{
    poly(pts,green)
    if(demo&&i===1)poly([[right,bot],[right,top],[left,top]],gold)
    if(demo&&i===2){
     stage.children.at(-1).position.x=-b/2
     poly([[right-b/2,bot],[right+b/2,bot],[right+b/2-shift,top],[right-b/2-shift,top]],gold)
    }
    if(demo&&i===3)B(right-b/2,top-1,.22,b,2,.25,red)
   }
   for(let k=0;k<h;k++)B(demo&&i===0?left+2:i===3?left+1:0,k+bot+.5,.36,.09,.73,.05,navy)
   for(let k=0;k<48;k++)B((k%16-7.5)*.8,-3.28-Math.floor(k/16)*.66,.3,.72,.54,.48,k<n?gold:0x42627c)
  }
  if(u===4){
   const r=i===0?b:i===1?b:n
   for(let k=0;k<r;k++){
    const x=(k%6-2.5)*2.16,y=2.76-3.1*Math.floor(k/6)
    if(i===3)ship(stage,x,y,.33)
    else{
     B(x,y,.32,1.58,2.5,.7,white)
     const f=i===1?Math.min(1,n/200):1
     B(x,y-1.05+1.05*f,.72,1.35,2.1*f,.18,blue)
     B(x,y+1.32,.39,.84,.26,.53,gold)
    }
   }
   const value=i===0?n:i===1?n*b:n*a,cap=Math.max(total,value)
   for(const [j,y] of [total,value].entries())B(-6+6*y/cap,-3-j,.2,12*y/cap,.6,.4,j?gold:green)
  }
  if(u===5){
   for(let j=0;j<a;j++)dot((j%6-2.5)*2.15,2.6-Math.floor(j/6)*3,0x10283b,1.92)
   ;[red,blue,gold].forEach((c,k)=>{
    for(let j=0;j<x[k];j++){
     const index=j+(k?n:0)+(k===2?m:0)
     const gem=B((index%6-2.5)*2.15,2.6-Math.floor(index/6)*3,.86,1.47,1.6,1.6,c,3)
     anim.push(s=>gem.rotation.y=s+j)
    }
   })
  }
  if(u===6){
   if(i===3){
    for(let j=0;j<16;j++)B((j%4-1.5)*3,(1.5-Math.floor(j/4))*2.3,.4,2.5,1.7,.87,j+a===n?gold:0x46718c)
   }else if(i===1){
    for(let j=1;j<=36;j++){
     const px=((j-1)%12-5.5)*1.12,py=3.7-Math.floor((j-1)/12)*3.24
     if(j===n)tile(px,py-.57,1.08,2.23,gold)
     dot(px,py,j%a?0x366586:blue)
     dot(px,py-1.12,j%b?0x366586:red)
    }
   }else{
    const step=13/Math.max(a,b)
    ;[a,b].forEach((length,k)=>{
     for(let j=0;j<length;j++){
      const px=-6.5+step*(j+.5),py=k?-1.9:1.9
      B(px,py,.33,step*.93,2.28,.69,Math.floor(j/n)%2?white:k?red:blue)
      if((j+1)%n===0)B(px+step/2,py,.77,.08,2.68,.16,gold)
     }
    })
   }
  }
  if(u===7){
   for(let j=1;j<=3;j++){
    const y=5.9-j*3
    for(let k=0;k<j;k++)dot(-6.55+k*.6,y,white,.46)
    for(const [k,v] of [t.m*j+t.c,n*j+m].entries()){
     const w=Math.abs(v)*.215
     B(-4+w/2,y+.5-k,.24,w,.76,.5,k?v<0?red:gold:green)
    }
   }
  }
 }
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,0,1),0)
 canvas.onpointerdown=e=>{
  if(isResting())return
  canvas.setPointerCapture(e.pointerId)
  drag=[e.clientX,e.clientY,turn,tilt]
 }
 canvas.onpointermove=e=>{
  if(!drag||!mode||isResting())return
  turn=Math.max(-.6,Math.min(.6,drag[2]+(e.clientX-drag[0])*.006))
  tilt=Math.max(-.35,Math.min(.75,drag[3]+(e.clientY-drag[1])*.005))
 }
 canvas.onpointercancel=()=>drag=null
 canvas.onpointerup=e=>{
  const d=drag;drag=null
  if(!d||isResting()||Math.hypot(e.clientX-d[0],e.clientY-d[1])>8)return
  const r=canvas.getBoundingClientRect(),p=new T.Vector3()
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),cam)
  ray.ray.intersectPlane(plane,p)
  if(mode)touch(p.x,p.y)
  else{
   const j=ports.findIndex(([x,y])=>Math.hypot(x-p.x,y-p.y)<2.1)
   goal.set(Math.max(-7,Math.min(7,p.x)),Math.max(-5,Math.min(5,p.y)),.46)
   arrive=j<0?null:()=>touch(j+1)
  }
 }
 let prev=0
 function loop(now){
  if(disposed)return
  frame=requestAnimationFrame(loop)
  if(!canvas.isConnected){close();return}
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h||document.hidden||isResting())return
  const dt=Math.min(50,now-prev);prev=now
  if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false)
  if(!mode){
   boat.position.lerp(goal,1-Math.exp(-dt*.007))
   boat.rotation.z=Math.sin(now*.002)*.1
   if(arrive&&boat.position.distanceTo(goal)<.21){const cb=arrive;arrive=null;cb()}
  }
  for(const f of anim)f(now*.001)
  const half=Math.max(mode?5.7:5.9,8.3*h/w)
  cam.top=half;cam.bottom=-half;cam.right=half*w/h;cam.left=-cam.right
  cam.position.set(Math.sin(turn)*Math.cos(tilt),-Math.sin(tilt),Math.cos(turn)*Math.cos(tilt)).multiplyScalar(30)
  cam.lookAt(0,0,0);cam.updateProjectionMatrix();renderer.render(scene,cam)
 }
 function close(){
  if(disposed)return
  disposed=true;cancelAnimationFrame(frame);clear()
  shared.forEach(m=>m.dispose());mats.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss()
 }
 frame=requestAnimationFrame(loop)
 return {map,draw,close,reset(){turn=tilt=0}}
}
