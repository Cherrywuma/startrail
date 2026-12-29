// A lightweight walkable miniature district, shared by the curriculum routes.
// No external art or audio; the map is made from original primitives.
import * as T from 'three'
import {isResting} from './rest.js'
import {actor as makeActor,protagonist,mentor} from './learning-character.js?v=learn4'
import {terrain,palette as terrainPalette} from './learning-terrain.js?v=learn4'
export function district(canvas,stations,theme,onVisit,arc=null){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6))
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-7,7,5,-5,.1,80)
 const palette={zh:[0x244f4d,0xc6844e,0xffddb0],en:[0x234b69,0x6088bf,0xadf0ff],math:[0x0e5b58,0x43ab99,0xffe2a7]}[theme]||[0x234b69,0x6088bf,0xadf0ff]
 scene.background=new T.Color(0x0c2c42);scene.add(new T.HemisphereLight(0xdaf6ff,0x58746f,2.2))
 const sun=new T.DirectionalLight(0xffe6bd,2.4);sun.position.set(-6,11,8);scene.add(sun)
 const geo={box:new T.BoxGeometry(),cyl:new T.CylinderGeometry(.5,.5,1,24),cone:new T.ConeGeometry(.5,1,6),sphere:new T.SphereGeometry(.5,12,8)}
 const mats=new Map()
 function part(parent,shape,color,x,y,z,sx,sy,sz){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.78}))
  const o=new T.Mesh(geo[shape],mats.get(color));o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o
 }
 const scenery=terrain(scene,arc),worldColor=arc?terrainPalette(arc)[1]:palette[0]
 const base=part(scene,'box',worldColor,0,-.4,0,13,.7,9)
 const floor=part(scene,'box',worldColor,0,-.02,0,12.6,.1,8.6)
 for(let x=-6;x<=6;x++)part(scene,'box',0x657f83,x,.04,0,.04,.02,8.5)
 for(let z=-4;z<=4;z++)part(scene,'box',0x38647b,0,.04,z,12.5,.02,.04)
 const coords=[],targetMeshes=[],labels=[],n=stations.length,cols=Math.min(n,4),rows=Math.ceil(n/cols)
 for(let i=0;i<n;i++){
  const col=i%cols,row=Math.floor(i/cols),variant=arc?[...arc.id].reduce((a,c)=>a+c.charCodeAt(0),0)%3:0,x=(col-(cols-1)/2)*3.05+(variant===1&&row%2?.22:0),z=(row-(rows-1)/2)*2.65-.7+(variant===2&&col%2?.28:0)
  coords.push(new T.Vector3(x,0,z))
  const g=new T.Group();g.position.set(x,0,z);scene.add(g)
  const sc=stations[i].arc?terrainPalette(stations[i].arc)[1]:arc?terrainPalette(arc)[0]:palette[1],color=stations[i].done?0x5dce92:sc
  part(g,'box',0x19394a,0,.13,0,2.55,.26,2.05)
  part(g,'box',color,0,.29,0,2.33,.14,1.86)
  // Thematic stage architecture: book pavilion, language kiosk, workshop tower.
  if(theme==='zh'){
   part(g,'box',0xe7d3ab,0,.86,-.18,1.28,1.05,.95)
   part(g,'cone',palette[1],0,1.57,-.18,2,.62,1.7)
  }else if(theme==='en'){
   part(g,'box',0xe5eafa,0,.76,-.21,1.45,.82,.95)
   part(g,'box',color,0,1.25,-.21,1.6,.18,1.2)
   for(let k=-1;k<=1;k++)part(g,'box',0x284761,k*.42,.83,.3,.29,.42,.04)
  }else{
   part(g,'box',color,-.38,.7,-.2,.62,.74,.7)
   part(g,'box',0xe9bc65,.36,.95,-.2,.65,1.23,.7)
   part(g,'cyl',0x9fdef1,.36,1.62,-.2,.7,.18,.7)
  }
  part(g,'sphere',stations[i].done?0xffdf7c:0xaad6e3,0,1.91,0,.26,.26,.26)
  g.traverse(o=>{if(o.isMesh){o.userData.idx=i;targetMeshes.push(o)}})
  const badge=document.createElement('canvas');badge.width=64;badge.height=64;const ctx=badge.getContext('2d');ctx.fillStyle='#15334a';ctx.beginPath();ctx.arc(32,32,30,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#b7eedb';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle='#fff3c9';ctx.font='bold 38px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),32,34)
  const texture=new T.CanvasTexture(badge),material=new T.SpriteMaterial({map:texture,depthTest:false});labels.push([texture,material]);const sprite=new T.Sprite(material);sprite.position.set(0,2.42,0);sprite.scale.set(.65,.65,1);g.add(sprite)
 }
 const player=protagonist(),walker=makeActor(scene,player,2.55),guide=makeActor(scene,mentor(arc,player),2.2),actor=walker.root
 actor.position.set(0,.08,3.7);guide.root.position.set(-4.95,.05,3.7)
 const marker=part(scene,'cyl',0x93eadc,0,.09,3.7,.6,.04,.6)
 let dest=actor.position.clone(),arrival=-1,frame,closed=false,follow=false
 const ray=new T.Raycaster(),pointer=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),-.08)
 function resize(){
  const w=canvas.clientWidth||300,h=canvas.clientHeight||185
  renderer.setSize(w,h,false);const aspect=w/h,half=follow?Math.max(2.9,4.1/aspect):Math.max(5.7,7.9/aspect);cam.left=-half*aspect;cam.right=half*aspect;cam.top=half;cam.bottom=-half;cam.position.set(2.6,12,14);cam.lookAt(0,0,0);cam.updateProjectionMatrix()
 }
 function point(e){
  if(isResting())return;const r=canvas.getBoundingClientRect()
  pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,cam)
  const p=new T.Vector3();if(!ray.ray.intersectPlane(plane,p))return
  const hit=ray.intersectObjects(targetMeshes,false)[0];const nearest=hit?hit.object.userData.idx:coords.findIndex(c=>Math.abs(p.x-c.x)<1.22&&Math.abs(p.z-c.z)<1.07)
  arrival=nearest;const d=nearest>=0?coords[nearest]:p
  dest.set(Math.max(-6,Math.min(6,d.x)),.1,Math.max(-4,Math.min(4,d.z)));marker.position.set(dest.x,.09,dest.z)
 }
 let w0=0,h0=0,last=0
 function tick(ms){
  if(closed)return;if(!canvas.isConnected){close();return}
  const w=canvas.clientWidth,h=canvas.clientHeight;if(w!==w0||h!==h0){w0=w;h0=h;resize()}
  if(!isResting()){
   const delta=Math.min(.05,(ms-last)/1000||.016),d=actor.position.distanceTo(dest)
   if(d>.025){const dir=new T.Vector3().subVectors(dest,actor.position);const step=Math.min(d,delta*7);actor.position.lerp(dest,step/d);walker.update(cam,dir,ms)}
   else if(arrival>=0){const i=arrival;arrival=-1;onVisit(i);if(closed)return}
  }
  if(follow){const a=actor.position;cam.position.set(a.x+2.6,a.y+8,a.z+10);cam.lookAt(a.x,a.y+.6,a.z)}
  if(actor.position.distanceTo(dest)<=.025)walker.update(cam,null,ms);guide.update(cam,null,ms);last=ms;renderer.render(scene,cam);frame=requestAnimationFrame(tick)
 }
 function close(){if(closed)return;closed=true;cancelAnimationFrame(frame);canvas.removeEventListener('pointerup',point);walker.close();guide.close();scenery.close();for(const g of Object.values(geo))g.dispose();for(const m of mats.values())m.dispose();for(const [t,m] of labels){t.dispose();m.dispose()}renderer.dispose();renderer.forceContextLoss()}
 canvas.addEventListener('pointerup',point);resize();frame=requestAnimationFrame(tick);return{close,setFollow(v){follow=!!v;resize()}}
}
