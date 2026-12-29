// Full-size story travel uses the original Startrail renderer, its existing richly modelled
// level environments and the player's original character. There are no combat triggers,
// weapon requirements or automatic quiz windows in this route.
import * as W from './world.js'
import './lands.js'
import {actor,protagonist,mentor} from './learning-character.js?v=learn4'
import {field} from './learning-field.js?v=learn4'
import {beat} from './learning-story.js?v=learn4'
import {isResting} from './rest.js'
import {S,unlock,ambience} from './snd.js'
import {save} from './bank.js'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export async function exploreStory({level,arc,index,total,task,variant=0,commit,onComplete,onTask,onExit}){
 const T=W.THREE,player=protagonist(),guide=mentor(arc,player),zIndex=index%level.z.length,zone={...level.z[zIndex],s:(level.z[zIndex].s||1)*47+index*13+1}
 const root=document.createElement('div');root.id='story-explore'
 root.innerHTML='<header><button id="sxExit">‹ 返回剧情</button><div><small>'+esc(arc.place)+' · '+esc(level.zn[zIndex])+'</small><b>第 '+(index+1)+' 幕 · '+esc(task.title)+'</b></div></header><section class="sx-dialog"><img src="'+esc(guide.front)+'" alt="'+esc(guide.name)+'"><div><b>'+esc(guide.name)+'：</b><p>'+esc(beat(arc,index,total,task))+'</p><small id="sxInfo">正在进入原版 3D 环境…</small></div></section><div class="sx-progress"><span id="sxDist">寻找剧情地点</span><button id="sxAuto" disabled>前往剧情地点</button></div><div id="sxControls"><div id="sxJoy" aria-label="行走摇杆"><i></i></div><div class="sx-steps"><button data-dir="f" aria-label="前进">▲</button><div><button data-dir="l" aria-label="左移">◀</button><button data-dir="b" aria-label="后退">▼</button><button data-dir="r" aria-label="右移">▶</button></div></div><div class="sx-actions"><button id="sxJump">跳跃</button><button id="sxTask" disabled>到达后接任务</button></div></div>'
 document.body.append(root);document.body.classList.add('story-travel')
 const $=s=>root.querySelector(s),ac=new AbortController(),on=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal:ac.signal})
 let work=null,action=null,actionDest=null;let ended=false,wasRest=false,frame=0,walker=null,companion=null,point=null,tickAt=0,auto=false,ready=false,near=false,jx=0,jy=0,joyId=null,keys=new Set(),px=0,pz=3,py=0,jumpY=0,jumpV=0
 const dest=new T.Vector3(),dv=new T.Vector3(),targetZ=-12
 function cleanup(){
  if(ended)return false;ended=true;try{ambience();S.score('pause',0)}catch{};cancelAnimationFrame(frame);work?.close();ac.abort();keys.clear();walker?.close();companion?.close()
  if(point){point.traverse(o=>{o.geometry?.dispose?.();o.material?.dispose?.()});point.removeFromParent()}
  root.remove();document.body.classList.remove('story-travel');return true
 }
 function finish(go){if(cleanup())go?onTask():onExit()}
 $('#sxExit').onclick=()=>finish(false)
 $('#sxJump').onclick=()=>{if(ready&&!isResting()&&jumpY<=.01)jumpV=5.2}
 $('#sxAuto').onclick=()=>{if(ready&&!isResting()){auto=true;jx=jy=0;keys.clear()}}
 $('#sxTask').onclick=()=>{
 if(isResting())return
 if(!ready)return finish(true)
 if(work||!near)return
 if(!commit)return finish(true)
 root.classList.add('sx-working');$('#sxTask').hidden=true;$('#sxAuto').hidden=true;$('#sxInfo').textContent='在现场直接完成委托。'
 try{work=field(W,root,task,arc,index,variant,(pos,fn)=>{actionDest=pos.clone();action=fn;jx=jy=0;keys.clear();auto=false},commit,()=>{if(cleanup())onComplete()},total)}catch(err){console.error('现场操作加载失败',err);finish(true)}
 }
 on(W.renderer.domElement,'webglcontextlost',e=>{e.preventDefault();finish(false)})
 const dirs={arrowup:'f',w:'f',arrowdown:'b',s:'b',arrowleft:'l',a:'l',arrowright:'r',d:'r'}
 on(window,'keydown',e=>{const d=dirs[e.key.toLowerCase()];if(d&&!isResting()){e.preventDefault();auto=false;keys.add(d)}})
 on(window,'keyup',e=>{const d=dirs[e.key.toLowerCase()];if(d)keys.delete(d)})
 on(window,'blur',()=>{keys.clear();jx=jy=0;auto=false})
 for(const b of root.querySelectorAll('[data-dir]')){
  const d=b.dataset.dir;on(b,'pointerdown',e=>{if(isResting())return;e.preventDefault();auto=false;keys.add(d);try{b.setPointerCapture(e.pointerId)}catch{}})
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(b,ev,()=>keys.delete(d))
 }
 const joy=$('#sxJoy'),nub=joy.querySelector('i')
 function joyMove(e){const r=joy.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,d=Math.hypot(dx,dy),rad=r.width*.37,j=Math.max(rad,d);jx=dx/j;jy=dy/j;nub.style.transform='translate('+jx*rad+'px,'+jy*rad+'px)'}
 on(joy,'pointerdown',e=>{if(isResting())return;auto=false;joyId=e.pointerId;try{joy.setPointerCapture(e.pointerId)}catch{};joyMove(e)})
 on(joy,'pointermove',e=>{if(joyId===e.pointerId)joyMove(e)})
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(joy,ev,e=>{if(joyId===e.pointerId){joyId=null;jx=jy=0;nub.style.transform=''}})
 function tick(ms){
  if(ended)return
  const dt=Math.min(.045,(ms-tickAt)/1000||.016);tickAt=ms
  if(isResting()){if(!wasRest){wasRest=true;try{ambience();S.score('pause',0)}catch{}}jx=jy=0;keys.clear();auto=false;frame=requestAnimationFrame(tick);return}
  if(wasRest){wasRest=false;try{ambience(zone.k,zone.m);S.score('explore',[0,.45,1][save.music??2]||0)}catch{}}
  let dx=jx+(keys.has('r')?1:0)-(keys.has('l')?1:0),dz=jy+(keys.has('b')?1:0)-(keys.has('f')?1:0);dv.set(dx,0,dz)
  if(actionDest){dv.set(actionDest.x-px,0,actionDest.z-pz);if(dv.length()<.48){const fn=action;actionDest=action=null;dv.set(0,0,0);fn?.()}else dv.normalize()}
  else if(auto){dv.set(dest.x-px,0,dest.z-pz);if(dv.length()<1.35){auto=false;dv.set(0,0,0)}else dv.normalize()}
  else if(dv.lengthSq()>1)dv.normalize()
  px+=dv.x*dt*6.6;pz=clamp(pz+dv.z*dt*6.6,-25,5);const center=W.pathX(pz);px=clamp(px,center-Math.max(1.7,W.wide()*.82),center+Math.max(1.7,W.wide()*.82));if(jumpY>0||jumpV>0){jumpY=Math.max(0,jumpY+jumpV*dt);jumpV-=12*dt;if(jumpY===0)jumpV=0}py=W.height(px,pz)+jumpY
  walker.root.position.set(px,py+.025,pz)
  const cam=W.camera,look=new T.Vector3(px,py+(work?.active?0.7:1.45),pz-(work?.active?1.5:5))
  if(work?.active)cam.position.set(px+1.1,py+6.2,pz+8.2);else cam.position.set(px+1.65,py+4.15,pz+6.7);cam.lookAt(look);walker.update(cam,dv.lengthSq()>.005?dv:null,ms);companion.update(cam,null,ms)
  if(point){point.rotation.y+=dt*.35;point.position.y=W.height(point.position.x,point.position.z)+.22+Math.sin(ms*.0025)*.07}
  const d=Math.hypot(px-dest.x,pz-dest.z),arrived=d<2.8
  if(!work&&near!==arrived){near=arrived;$('#sxTask').disabled=!arrived;$('#sxTask').textContent=arrived?'交谈 · 开始行动':'到达后接任务';root.classList.toggle('sx-near',arrived)}
  if(!work)$('#sxDist').textContent=arrived?'已到剧情地点':('距离剧情地点 '+Math.ceil(d)+' 米')
  W.render(ms/1000,{x:px,y:py,z:pz});work?.tick();frame=requestAnimationFrame(tick)
 }
 try{
  try{unlock()}catch{};if(!W.G.rock)await W.assets()
  if(ended)return
  await W.preload(zone);if(ended)return
  W.setZone(zone);W.resize();W.camera.fov=66;W.camera.updateProjectionMatrix()
  px=W.pathX(3);py=W.height(px,pz);dest.set(W.pathX(targetZ),0,targetZ)
  walker=actor(W.scene,player,2.15);walker.root.position.set(px,py,pz)
  companion=actor(W.scene,guide,2.1);companion.root.position.set(dest.x+.9,W.height(dest.x+.9,targetZ+.2),targetZ+.2)
  point=new T.Group();point.position.set(dest.x,W.height(dest.x,targetZ)+.22,targetZ);W.scene.add(point)
  const ring=new T.Mesh(new T.TorusGeometry(1.05,.075,8,48),new T.MeshBasicMaterial({color:0x9eebc9,transparent:true,opacity:.9}));ring.rotation.x=-Math.PI/2;point.add(ring)
  const light=new T.Mesh(new T.CylinderGeometry(.68,.95,3.6,20,1,true),new T.MeshBasicMaterial({color:0x88f6ce,transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide}));light.position.y=1.8;point.add(light)
  try{ambience(zone.k,zone.m);S.score('explore',[0,.45,1][save.music??2]||0)}catch{}
  ready=true;$('#sxInfo').textContent='跟着角色自由探索，到达光标处再交谈，不会自动弹题。';$('#sxAuto').disabled=false;frame=requestAnimationFrame(tick)
 }catch(err){
  console.error('剧情场景加载失败',err);if(!ended){$('#sxInfo').textContent='当前设备暂时不能加载大地图，可以直接进入互动场景。';$('#sxTask').disabled=false;$('#sxTask').textContent='直接进入行动';$('#sxDist').textContent='简化场景可用'}
 }
}
