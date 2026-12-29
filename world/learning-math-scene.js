// Live 3D workbench. The numerical rules remain the sole source of truth.
// Each tap or drag transfers one real modelled object; the button alternative
// calls the same handler. No grade save or global game score is changed here.
import * as T from 'three'
import {isResting} from './rest.js'
import {actor as makeActor,protagonist,mentor} from './learning-character.js?v=learn3'
import {terrain,palette as terrainPalette} from './learning-terrain.js?v=learn3'
import {makeProp,propKind} from './learning-props.js?v=learn3'
const colors=[0x54d9c6,0x6ca8ff,0xffbd63,0xe478a9,0xb6ed75,0xae9bfb]
export function mathScene(canvas,t,initial,onDelta,onSelect,arc=null,order=null){
 const renderer=new T.WebGLRenderer({canvas,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6))
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-7,7,5,-5,.1,80)
 const scenery=terrain(scene,arc,{compact:true})
 scene.add(new T.HemisphereLight(0xddf6ff,0x58796f,2.4))
 const sun=new T.DirectionalLight(0xffeec7,2.2);sun.position.set(-7,11,8);scene.add(sun)
 const geo={box:new T.BoxGeometry(),gem:new T.OctahedronGeometry(.5),sphere:new T.SphereGeometry(.5,12,8),cone:new T.ConeGeometry(.5,1,8),cyl:new T.CylinderGeometry(.5,.5,1,20)}
 const mats=new Map(),sprites=[],hits=[],groups=[],marks=[],centers=[],models=[],nameplates=[]
 const pair=t.kind==='pair',selecting=t.kind!=='dial',items=pair?t.pairs.map(p=>p[0]):t.items,count=selecting?items.length:t.labels.length
 const positions=order?.length===count?order:Array.from({length:count},(_,i)=>i)
 let value=initial.slice(),mode=1,closed=false,frame,flights=[],dirty=true
 const stockPoint=new T.Vector3(0,.7,3.65),player=protagonist(),walker=makeActor(scene,player,2.6),guide=makeActor(scene,mentor(arc,player),2.2),dest=new T.Vector3(0,.08,3.8)
 walker.root.position.copy(dest);guide.root.position.set(-5.8,.08,3.8)
 function cube(p,kind,color,x,y,z,sx=1,sy=1,sz=1){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.53}))
  const o=new T.Mesh(geo[kind],mats.get(color));o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o
 }
 function label(p,text,x,y,z,w=2,h=.68){
  const c=document.createElement('canvas');c.width=512;c.height=160;const q=c.getContext('2d')
  const tex=new T.CanvasTexture(c);const material=new T.SpriteMaterial({map:tex,depthTest:false});const o=new T.Sprite(material);o.position.set(x,y,z);o.scale.set(w,h,1);p.add(o);sprites.push([tex,material])
  function set(s,color='#effaff'){
   q.clearRect(0,0,512,160);q.fillStyle='#0c2e48e8';q.fillRect(0,14,512,132);q.strokeStyle='#75b7c2';q.lineWidth=5;q.strokeRect(3,17,506,126)
   q.fillStyle=color;q.font='bold '+(String(s).length>8?40:59)+'px system-ui';q.textAlign='center';q.textBaseline='middle';q.fillText(String(s),256,80,486);tex.needsUpdate=true
  }
  set(text);return set
 }
 cube(scene,'box',0x254d60,0,-.28,0,14,.55,9.5)
 cube(scene,'box',terrainPalette(arc)[1],0,.01,0,13.7,.1,9.2)
 const pool=new T.Group();scene.add(pool)
 let poolLabel=null,poolObjects=null
 if(!selecting&&t.stock!==undefined){
  cube(pool,'box',0x7d5937,0,.15,3.5,10.4,.24,1.1)
  poolObjects=new T.Group();pool.add(poolObjects);poolLabel=label(pool,'库存',0,1.35,3.6,2.8,.55)
 }
 if(selecting){
  const cols=Math.min(count,7),rows=Math.ceil(count/cols),sx=12.5/cols,sz=7.2/rows
  for(let i=0;i<count;i++){
   const k=positions[i],x=(i%cols-(cols-1)/2)*sx,z=(Math.floor(i/cols)-(rows-1)/2)*sz-.4,g=new T.Group();g.position.set(x,0,z);scene.add(g);groups[k]=g;centers[k]=new T.Vector3(x,.6,z)
   const tile=cube(g,'box',0x31546d,0,.19,0,sx*.84,.34,sz*.83);tile.userData.index=k;hits.push(tile);marks[k]=tile
   const model=new T.Group();g.add(model);model.position.y=.3;model.scale.setScalar(Math.min(1,sx*.8,sz*.8));models[k]=model
   makeProp(model,items[k],arc,cube,colors[k%colors.length]);model.traverse(o=>{if(o.isMesh){o.userData.index=k;hits.push(o)}})
   nameplates[k]=label(g,items[k],0,1.45,0,sx*.94,Math.min(.6,sz*.65))
  }
 }else{
  const cols=Math.min(count,3),rows=Math.ceil(count/cols),sx=12.6/cols,sz=6.4/rows
  for(let i=0;i<count;i++){
   const x=(i%cols-(cols-1)/2)*sx,z=(Math.floor(i/cols)-(rows-1)/2)*sz-.65,g=new T.Group();g.position.set(x,0,z);scene.add(g);centers.push(new T.Vector3(x,.72,z))
   const w=Math.min(3.2,sx*.8),d=Math.min(2.25,sz*.78),color=colors[i%colors.length]
   const tray=cube(g,'box',0x344c60,0,.18,0,w,.3,d);tray.userData.index=i;hits.push(tray)
   for(const k of [-1,1]){const a=cube(g,'box',color,k*w/2,.44,0,.12,.42,d),b=cube(g,'box',color,0,.44,k*d/2,w,.42,.12);a.userData.index=b.userData.index=i;hits.push(a,b)}
   const objects=new T.Group();g.add(objects);groups.push(objects)
   const change=label(g,t.labels[i]+' 0',0,1.75,-.2,Math.min(w,2.8),.75);marks.push(change)
  }
 }
 function redraw(next){
  if(next.length===value.length&&next.every((n,i)=>n===value[i])&&groups.every(g=>g.children.length)&&!selecting)return
  dirty=true
  if(selecting){
   for(let i=0;i<count;i++){const selected=pair?next[i]>=0:next.includes(i);const prev=pair?value[i]>=0:value.includes(i);if(selected!==prev)walkTo(i);marks[i].material=mats.get(selected?0xffe181:0x31546d)||(()=>{const m=new T.MeshStandardMaterial({color:0xffe181});mats.set(0xffe181,m);return m})()
    models[i].position.y=selected?.55:.3;nameplates[i](pair&&selected?items[i]+' ✓ '+t.pairs[next[i]][1]:!pair&&selected&&t.kind==='sequence'?(next.indexOf(i)+1)+' · '+items[i]:items[i])}
  }else{
   for(let i=0;i<count;i++){
    const n=next[i],g=groups[i],color=colors[i%colors.length];g.clear()
    const tens=n>18?Math.floor(n/10):0,ones=tens?n%10:n
    for(let j=0;j<Math.min(tens,15);j++){cube(g,'box',color,(j%5-2)*.46,.55+Math.floor(j/5)*.34,-.48,.36,.33,.72)}
    for(let j=0;j<Math.min(ones,18);j++){const row=Math.floor(j/6);const kind=propKind(t.icons?.[i]||'',arc);cube(g,kind==='coin'?'cyl':kind==='crate'||kind==='cart'?'box':kind==='apple'||kind==='pear'?'sphere':'gem',color,(j%6-2.5)*.38,.53+Math.floor(row/2)*.34,.25+(row%2)*.4,.34,.34,.34)}
    marks[i](t.labels[i]+' · '+n)
    if(n!==value[i]){
     walkTo(i);const from=n>value[i]?stockPoint:centers[i],to=n>value[i]?centers[i]:stockPoint
     const m=cube(scene,'gem',color,from.x,from.y,from.z,.46,.46,.46)
     flights.push({m,from:from.clone(),to:to.clone(),start:performance.now()})
    }
   }
   if(poolLabel){const remain=Math.max(0,t.stock-next.reduce((a,b)=>a+b,0));poolLabel('库存剩余 '+remain,'#fff1bd');poolObjects.clear();const shown=Math.min(remain,18);for(let j=0;j<shown;j++)cube(poolObjects,'gem',0xffd35d,(j-(shown-1)/2)*.42,.56,3.5,.34,.34,.34)}
  }
  value=next.slice()
 }
 function walkTo(i){if(!centers[i])return;dest.copy(centers[i]).setY(.08);dest.z=Math.min(3.85,dest.z+.7);dirty=true}
 const ray=new T.Raycaster(),pt=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0)
 function at(e){
  const r=canvas.getBoundingClientRect();pt.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height)
  ray.setFromCamera(pt,cam);const hit=ray.intersectObjects(hits,false)[0];if(hit)return hit.object.userData.index
  const p=new T.Vector3();if(!ray.ray.intersectPlane(plane,p))return -1
  let j=-1,d=Infinity;for(let i=0;i<centers.length;i++){const k=Math.hypot(p.x-centers[i].x,p.z-centers[i].z);if(k<d){d=k;j=i}}return d<(selecting?.83:1.6)?j:-1
 }
 function release(e){if(isResting()||closed)return;const i=at(e);if(i<0)return;walkTo(i);selecting?onSelect(i):onDelta(i,mode)}
 canvas.addEventListener('pointerup',release)
 let oldW=0,oldH=0
 function tick(ms){
  if(closed)return;if(!canvas.isConnected){close();return}
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(w!==oldW||h!==oldH){dirty=true;oldW=w;oldH=h;renderer.setSize(w||300,h||200,false);const ar=(w||300)/(h||200),half=Math.max(5.4,7.7/ar);cam.left=-half*ar;cam.right=half*ar;cam.top=half;cam.bottom=-half;cam.position.set(0,14,13);cam.lookAt(0,0,0);cam.updateProjectionMatrix()}
  const moving=flights.length>0
  flights=flights.filter(f=>{const p=Math.min(1,(ms-f.start)/300);f.m.position.lerpVectors(f.from,f.to,p);f.m.position.y+=Math.sin(p*Math.PI)*1.5;if(p>=1){scene.remove(f.m);return false}return true})
  const dir=new T.Vector3().subVectors(dest,walker.root.position),walking=dir.lengthSq()>.001;if(walking&&!isResting())walker.root.position.lerp(dest,.1);walker.update(cam,walking?dir:null,ms);guide.update(cam,null,ms);renderer.render(scene,cam);dirty=false;frame=requestAnimationFrame(tick)
 }
 function close(){if(closed)return;closed=true;cancelAnimationFrame(frame);canvas.removeEventListener('pointerup',release);walker.close();guide.close();scenery.close();for(const x of Object.values(geo))x.dispose();for(const m of mats.values())m.dispose();for(const [t,m] of sprites){t.dispose();m.dispose()}renderer.dispose();renderer.forceContextLoss()}
 redraw(initial);frame=requestAnimationFrame(tick)
 return {redraw,visit:walkTo,setMode:v=>{mode=v<0?-1:1},close}
}
