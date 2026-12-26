// 跟在身边的宠物：飘在左前方，会自己帮忙
import {THREE,scene,camera,Std,glow} from './world.js'
import {makePet} from './pets.js'
import * as FX from './fx3.js'
const V3=THREE.Vector3;let g=null,id=null,cd=2,t=0,hop=0,seen=0
const std=(c,m)=>Std({color:c,emissive:c,emissiveIntensity:m?.35:.22,roughness:m?.3:.6,metalness:m?.6:0})
export function equip(p){if(g)scene.remove(g);g=null;id=p;if(!p)return;g=makePet(p,{THREE,std,glow});g.traverse(o=>{o.castShadow=false;o.frustumCulled=false});g.scale.setScalar(.8);scene.add(g);cd=2;seen=0}
export const where=()=>g?.position
const f=new V3,r=new V3,w=new V3
// o：foes 敌人、hit 打、heal 回血、lv 等级、k 加速、yaw、on 正在打
export function step(dt,o){if(!g)return;t+=dt;const tall=innerWidth<innerHeight;f.set(-Math.sin(o.yaw),0,-Math.cos(o.yaw));r.set(-f.z,0,f.x);w.copy(camera.position).addScaledVector(f,tall?2.05:2.2).addScaledVector(r,tall?-.52:-1.25);w.y+=(tall?-.34:-.42)+Math.sin(t*2.3)*.05+hop*.18;if(!seen||g.position.distanceTo(w)>6){g.position.copy(w);seen=1}else g.position.lerp(w,1-Math.exp(-dt*16))
 hop=Math.max(0,hop-dt*3);const look=o.on?Math.PI*.8:.55;let d=o.yaw+look-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*Math.min(1,dt*7);g.rotation.z=Math.sin(t*1.7)*.05;g.body.scale.y=1+Math.sin(t*4.6)*.025+hop*.12;g.head.rotation.z=Math.sin(t*1.3)*.09;g.wings.forEach((q,i)=>q.rotation.z=(id==='owl'?.1:.45)*Math.sin(t*(hop>0?26:11))*(i?1:-1)*(q.scale.x<0?1:1));g.ears.forEach((q,i)=>q.rotation.x=Math.sin(t*2.1+i)*.09-hop*.4);if(g.tail)g.tail.rotation.y=Math.sin(t*3.4)*.35
 if(!o.on)return;cd-=dt*o.k*(1+(o.lv-1)*.05);if(cd>0)return;const p=g.position.clone(),L=o.foes.filter(q=>!q.sh&&!q.dead&&q.rise>.7).sort((a,b)=>a.pos().distanceToSquared(p)-b.pos().distanceToSquared(p)),n=26*(1+(o.lv-1)*.14);p.y+=.1
 if(id==='bunny'||id==='sheep'){cd=6;if(o.heal(4+o.lv)){hop=1;FX.spark(p,14,[0xffc0d8,0xffffff],{v:1.6,g:-2,s:.12,l:.8})}else if(L[0]){hop=1;shot(p,L[0],0xffc0d8);o.hit(L[0],n,'p')}return}
 if(!L.length){cd=.4;return}hop=1;const a=L[0]
 if(id==='phoenix'||id==='bee'){cd=2.4;shot(p,a,0xff8a2a,.07);FX.boom(a.pos(),0xff7a22,.4);o.hit(a,n*1.1,'f');a.burn=Math.max(a.burn,2)}
 if(id==='fox'||id==='bear'){cd=4.2;shot(p,a,0x9fe8ff,.06);FX.spark(a.pos(),18,[0x9fe8ff,0xffffff],{v:4,s:.2,l:.6});o.hit(a,n,'z');if(a.k<=1.5||a.max<2000)a.froze=Math.max(a.froze,1.9);else a.froze=Math.max(a.froze,.5)}
 if(id==='dragon'||id==='whale'){cd=3.2;let q=p;for(const e of L.slice(0,3)){const z=e.pos();FX.bolt(q,z,0x7affe0,.05);o.hit(e,n*.9,'e');q=z}}
 if(id==='cat'||id==='deer'){cd=2.5;shot(p,a,0xffd84a,.05);FX.spark(a.pos(),14,[0xffd84a,0xffffff],{v:5,s:.16,l:.5});o.hit(a,n*1.25,'c')}}
const shot=(p,a,c,w=.05)=>{const q=a.pos();FX.line(p,q,c,w,.16);FX.flash(p,c,.6,.12)}
