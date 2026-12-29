// Story-specific 3D props and animated actors, added to the existing world scene.
import * as T from 'three'
import {actor} from './learning-character.js?v=learn4'
export const people={
 hunter:{name:'海力布',front:'h/hai_hunter.webp',back:'h/hai_hunter_b.webp',color:0x91b97a},
 king:{name:'龙王',front:'h/hai_king.webp',back:'h/hai_king_b.webp',color:0x66d0c8},
 elder:{name:'村中长者',front:'h/hai_elder.webp',back:'h/hai_elder_b.webp',color:0x98b1dc},
 farmer:{name:'村民阿禾',front:'h/hai_farmer.webp',back:'h/hai_farmer_b.webp',color:0xeac375},
 villager:{name:'村民小川',front:'h/hai_farmer.webp',back:'h/hai_farmer_b.webp',color:0x92bce8},
 snake:{name:'小白蛇',front:'',color:0xe9ffed},
 bird:{name:'山中鸟儿',front:'',color:0xfed99e}
}
const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.68,...extra})
function mesh(g,geo,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,extra={}){
 const o=new T.Mesh(geo,mat(c,extra));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o
}
const box=(g,c,x,y,z,a,b,d,e)=>mesh(g,new T.BoxGeometry(),c,x,y,z,a,b,d,e)
const ball=(g,c,x,y,z,a,b,d,e)=>mesh(g,new T.SphereGeometry(.5,14,10),c,x,y,z,a,b,d,e)
const cyl=(g,c,x,y,z,a,b,d,e)=>mesh(g,new T.CylinderGeometry(.5,.5,1,16),c,x,y,z,a,b,d,e)
function torus(g,c,x,y,z,r,t,em=0){const m=mesh(g,new T.TorusGeometry(r,t,8,42),c,x,y,z,1,1,1,{emissive:c,emissiveIntensity:em});return m}
function remove(g){g.removeFromParent();g.traverse(o=>{o.geometry?.dispose?.();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else{if(o.material?.map&&o.userData.ownedMap)o.material.map.dispose();o.material?.dispose?.()}})}
export function label(name){
 const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d')
 g.fillStyle='rgba(7,25,37,.85)';g.beginPath();if(g.roundRect)g.roundRect(6,10,500,108,30);else g.rect(6,10,500,108);g.fill();g.strokeStyle='#d2eecc';g.lineWidth=5;g.stroke();g.font='bold 56px "Noto Sans CJK SC",system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffefc2';g.fillText(name,256,64,470)
 const tx=new T.CanvasTexture(c);const sprite=new T.Sprite(new T.SpriteMaterial({map:tx,depthWrite:false,depthTest:false,transparent:true}));sprite.scale.set(1.4,.35,1);sprite.position.y=2.4;sprite.userData.ownedMap=true;return sprite
}
export function human(parent,name,scale=2.15){
 const p=people[name],a=actor(parent,p,scale),tag=label(p.name);tag.position.y=scale+.25;a.root.add(tag)
 const old=a.close;a.close=()=>{tag.removeFromParent();tag.material.map.dispose();tag.material.dispose();old()}
 return a
}
export function serpent(parent){
 const root=new T.Group();parent.add(root);const body=new T.Group();root.add(body)
 const segments=[]
 for(let i=0;i<18;i++){const s=.19+Math.sin(i/18*Math.PI)*.06;segments.push(ball(body,0xf1f4e9,0,.19,0,s,s*.9,s,{emissive:0x66898d,emissiveIntensity:.14}))}
 const head=new T.Group();root.add(head);ball(head,0xfffdf5,0,0,0,.41,.34,.48);for(const x of[-.12,.12]){ball(head,0x193d41,x,.06,.16,.075,.09,.065);ball(head,0xffffff,x+.012,.08,.187,.025,.025,.025)}
 const ring=torus(root,0x9bded8,0,.04,0,.58,.025,.55);ring.rotation.x=-Math.PI/2;const tag=label('小白蛇');tag.position.y=1.05;tag.scale.set(1.65,.42,1);root.add(tag)
 function update(camera,move,ms){const walking=move?.lengthSq()>.001;const t=ms*.004
  for(let i=0;i<segments.length;i++){const a=i*.39+t*(walking?1.8:.4);const r=walking?.22:.36+i*.006;segments[i].position.set(Math.sin(a)*r,.18+Math.cos(a*1.3)*.025,walking?-i*.09:Math.cos(a)*r)}
  head.position.set(segments[0].position.x,.36+Math.sin(t)*.05,walking?.13:.28)
  if(walking)root.rotation.y=Math.atan2(move.x,move.z)
 }
 return {root,update,close:()=>remove(root),profile:people.snake}
}
export function bird(parent,name='报信的鸟儿'){
 const root=new T.Group();parent.add(root);const core=new T.Group();root.add(core)
 ball(core,0xb56f49,0,0,0,.46,.35,.64);ball(core,0xf4ca85,0,.18,.26,.3,.3,.3)
 const beak=mesh(core,new T.ConeGeometry(.1,.2,6),0xffcf58,0,.18,.48);beak.rotation.x=Math.PI/2
 for(const x of[-.12,.12])ball(core,0x211b24,x,.22,.34,.06,.06,.06)
 const wings=[]
 for(const side of[-1,1]){const w=new T.Group();w.position.set(side*.18,.04,0);core.add(w);ball(w,0x835746,side*.3,0,0,.68,.11,.46);ball(w,0xd49764,side*.44,-.01,.05,.4,.10,.35);wings.push([w,side])}
 const tag=label(name);tag.position.y=1.55;tag.scale.set(2.1,.51,1);root.add(tag)
 function update(cam,move,ms){const t=ms*.007;core.position.y=1.03+Math.sin(t*.5)*.14;for(const [w,s] of wings)w.rotation.z=s*Math.sin(t*2.2)*.52;if(move?.lengthSq()>.001)root.rotation.y=Math.atan2(move.x,move.z)}
 return {root,update,close:()=>remove(root),profile:{name,front:''}}
}
export function stoneHero(parent){
 const root=new T.Group();parent.add(root)
 const c=0x909a9b,d=0x687578,e=0xb0b9b4
 const base=cyl(root,d,0,.11,0,1.55,.22,1.44)
 const robe=mesh(root,new T.CylinderGeometry(.29,.52,.95,9),c,0,.96,0,.95,1.1,.78)
 box(root,c,-.20,.47,0,.32,.65,.36);box(root,c,.20,.47,0,.32,.65,.36)
 box(root,d,-.20,.19,.06,.36,.16,.48);box(root,d,.20,.19,.06,.36,.16,.48)
 for(const x of[-.43,.43]){const arm=cyl(root,c,x,1.27,.02,.26,.76,.28);arm.rotation.z=x>0?.18:-.18;ball(root,e,x,1.02,.10,.28,.26,.25)}
 ball(root,e,0,1.72,0,.5,.58,.48);ball(root,d,0,1.94,-.07,.45,.24,.42)
 box(root,d,0,.94,.29,.85,.11,.07)
 const v=label('海力布的石像');v.position.y=2.35;root.add(v)
 return {root,update(){},close:()=>remove(root)}
}
export function marker(parent,color=0x8ff0d2){
 const g=new T.Group();parent.add(g)
 const r=torus(g,color,0,.08,0,.84,.055,1.6);r.rotation.x=-Math.PI/2
 const r2=torus(g,color,0,.11,0,1.1,.022,.9);r2.rotation.x=-Math.PI/2
 const light=new T.Mesh(new T.CylinderGeometry(.42,.82,3.1,18,1,true),new T.MeshBasicMaterial({color,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide}));light.position.y=1.55;g.add(light)
 const star=mesh(g,new T.OctahedronGeometry(.18),0xfff3bd,0,2.65,0,1,1,1,{emissive:0xffd681,emissiveIntensity:1.4})
 return {root:g,tick(t){r2.rotation.z=t*.7;star.rotation.y=t;star.position.y=2.65+Math.sin(t*3)*.16},close:()=>remove(g)}
}
export function logProp(parent,half=1.65){
 const g=new T.Group();parent.add(g)
 const tube=cyl(g,0x70523e,0,.32,0,.64,half*2,.64);tube.rotation.z=Math.PI/2
 for(const s of[-1,1]){const e=cyl(g,0xc79c60,half*s,.32,0,.52,.055,.52);e.rotation.z=Math.PI/2;for(const r of[.12,.2]){const o=torus(g,0x86623e,half*s,.32,0,r,.018);o.rotation.y=Math.PI/2}}
 for(let i=0;i<5;i++)ball(g,0x75884c,(i-2)*half*.32,.62,.05,.42,.19,.28)
 return g
}
export function vines(parent){
 const g=new T.Group();parent.add(g)
 for(let j=0;j<6;j++){const pts=[];for(let i=0;i<=24;i++){const a=i/24*Math.PI*2;pts.push(new T.Vector3(Math.cos(a)*(.65+j*.03),.08+j*.085+Math.sin(a*3+j)*.045,Math.sin(a)*(.65+j*.03)))}
  mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),28,.035,5,true),0x52743e)
 }
 for(let j=0;j<8;j++){const a=j*Math.PI/4;ball(g,0x70a947,.72*Math.cos(a),.35,.72*Math.sin(a),.3,.09,.19)}
 return g
}
export function jewel(parent){
 const g=new T.Group();parent.add(g)
 cyl(g,0x516873,0,.17,0,1.05,.34,1.05);cyl(g,0xc29a53,0,.39,0,.8,.12,.8)
 const crystal=mesh(g,new T.OctahedronGeometry(.43),0x6bf0d7,0,.94,0,1,1.3,1,{emissive:0x4bb8a7,emissiveIntensity:1})
 const r=torus(g,0xffd986,0,.57,0,.64,.035,.75);r.rotation.x=-Math.PI/2
 return {root:g,tick(t){crystal.rotation.y=t*1.5;crystal.position.y=.94+Math.sin(t*2)*.09},close:()=>remove(g)}
}
export function arch(parent,{kind='palace'}={}){
 const g=new T.Group();parent.add(g);const teal=kind==='palace'?0x587d83:0x89614c
 for(const x of[-1.32,1.32]){box(g,0x435258,x,.15,0,.85,.3,.86);cyl(g,teal,x,1.45,0,.46,2.5,.46);for(const y of[.35,2.55])cyl(g,0xc49851,x,y,0,.62,.15,.62)}
 box(g,0xa18454,0,2.76,0,3.5,.37,.66)
 const roof=mesh(g,new T.ConeGeometry(1.8,.75,4),kind==='palace'?0x376773:0x6e4736,0,3.14,0,1,.85,.64);roof.rotation.y=Math.PI/4
 const sig=torus(g,0xe1c16d,0,2.2,.05,.45,.045,.6);mesh(g,new T.OctahedronGeometry(.21),0x7ddbd3,0,2.2,.1,1,1,1,{emissive:0x46c9aa,emissiveIntensity:.75})
 return g
}
export function house(parent,color=0xe5d0a0){
 const g=new T.Group();parent.add(g);box(g,color,0,.78,0,2.35,1.56,1.7)
 const r=mesh(g,new T.ConeGeometry(1.55,1.1,4),0x5b4b3c,0,1.9,0,1,1,.76);r.rotation.y=Math.PI/4
 box(g,0x6b4b3c,0,.52,.87,.55,1.04,.08);for(const s of[-1,1])box(g,0x9ed0c1,s*.75,.97,.88,.42,.38,.09)
 return g
}
export function safeFlag(parent,name='',color=0x66b9a8){
 const g=new T.Group();parent.add(g);cyl(g,0x84654c,0,1.35,0,.07,2.7,.07);box(g,color,.45,2.25,0,.89,.55,.04);ball(g,0xffdf8f,0,2.75,0,.18,.18,.18,{emissive:0xffdb8a,emissiveIntensity:.85});if(name){const v=label(name);v.position.y=3.1;v.scale.set(2.45,.58,1);g.add(v)}return g
}
// Stylised advancing river light, never a timed loss or a real-world hazard simulation.
export function floodLight(parent,width=6){
 const g=new T.Group();parent.add(g)
 const water=new T.Mesh(new T.PlaneGeometry(width,19,1,1),new T.MeshBasicMaterial({color:0x4baac4,transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide}));water.rotation.x=-Math.PI/2;water.position.set(0,.14,7);g.add(water)
 const waves=[]
 for(let i=0;i<7;i++){const m=new T.Mesh(new T.PlaneGeometry(width*.94,.16),new T.MeshBasicMaterial({color:0xb2ffff,transparent:true,opacity:.57,depthWrite:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(0,.19,i*2.3);g.add(m);waves.push(m)}
 return {root:g,tick(t){waves.forEach((m,i)=>{m.position.z=(i*2.3+t*.8)%16;m.material.opacity=.34+Math.sin(t*2+i)*.12})}}
}
export const disposeStoryProp=remove
