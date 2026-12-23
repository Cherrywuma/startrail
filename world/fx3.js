// 粒子、弹道、冲击波、碎石
import {THREE,scene,glowTex,glow,G,stone} from './world.js'
const V3=THREE.Vector3,rnd=(a=1,b=0)=>b+Math.random()*(a-b)
// 火花
const N=700,P=new Float32Array(N*3),C=new Float32Array(N*3),S=new Float32Array(N),A=new Float32Array(N),D=Array.from({length:N},()=>({l:0}));let pi=0
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(P,3));pg.setAttribute('c',new THREE.BufferAttribute(C,3));pg.setAttribute('s',new THREE.BufferAttribute(S,1));pg.setAttribute('a',new THREE.BufferAttribute(A,1))
const pts=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{m:{value:glowTex},h:{value:800}},vertexShader:'attribute vec3 c;attribute float s,a;uniform float h;varying vec3 k;varying float o;void main(){k=c;o=a;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=a>0.?s*h/max(.3,-q.z):0.;}',fragmentShader:'uniform sampler2D m;varying vec3 k;varying float o;void main(){gl_FragColor=vec4(k*1.4,texture2D(m,gl_PointCoord).a*o);}'}));pts.frustumCulled=false;scene.add(pts)
const col=new THREE.Color
export function spark(p,n,c,o={}){for(let i=0;i<n;i++){const k=pi=(pi+1)%N,d=D[k],v=o.v??6;d.x=p.x;d.y=p.y;d.z=p.z;const a=rnd(6.283),u=rnd(1,-1),q=Math.sqrt(1-u*u),w=v*rnd(1,.25);d.vx=Math.cos(a)*q*w+(o.dx||0);d.vy=u*w+(o.up||0);d.vz=Math.sin(a)*q*w+(o.dz||0);d.g=o.g??9;d.l=d.m=rnd(o.l??.6,(o.l??.6)*.4);d.s=rnd(o.s??.12,(o.s??.12)*.4);col.set(Array.isArray(c)?c[i%c.length]:c);C.set([col.r,col.g,col.b],k*3)}}
// 光线段：弹道、闪电、刀光都用它
const seg=[],bg=new THREE.CylinderGeometry(1,1,1,5,1,true);bg.rotateX(Math.PI/2);for(let i=0;i<110;i++){const m=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.visible=false;m.l=0;scene.add(m);seg.push(m)}let si=0
export function line(a,b,c,w=.03,l=.09,op=1){const m=seg[si=(si+1)%seg.length];m.position.copy(a).add(b).multiplyScalar(.5);m.lookAt(b);m.scale.set(w,w,a.distanceTo(b));m.w=w;m.material.color.set(c);m.material.opacity=m.o=op;m.l=m.m=l;m.visible=true}
export function bolt(a,b,c,w=.05){for(let k=0;k<2;k++){let p=a.clone();const n=7,d=a.distanceTo(b);for(let i=1;i<=n;i++){const q=a.clone().lerp(b,i/n);if(i<n)q.add(new V3(rnd(1,-1),rnd(1,-1),rnd(1,-1)).multiplyScalar(d*.07));line(p,q,k?0xffffff:c,k?w*.4:w,.16);p=q}}}
// 冲击波、闪光
const rings=[],rg=new THREE.RingGeometry(.82,1,48),flashes=[]
for(let i=0;i<10;i++){const m=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false,fog:false}));m.visible=false;scene.add(m);rings.push(m);const f=glow(0xffffff,1);f.visible=false;scene.add(f);flashes.push(f)}let ri=0,fi=0
export function ring(p,c,r=3,l=.45,flat=true,q){const m=rings[ri=(ri+1)%10];m.position.copy(p);if(flat)m.rotation.set(-Math.PI/2,0,0);else if(q)m.quaternion.copy(q);m.r=r;m.l=m.m=l;m.material.color.set(c);m.visible=true}
export function flash(p,c,s=3,l=.14){const m=flashes[fi=(fi+1)%10];m.position.copy(p);m.r=s;m.l=m.m=l;m.material.color.set(c);m.visible=true}
export function boom(p,c,s=1){flash(p,0xffffff,5*s,.16);flash(p,c,9*s,.35);spark(p,Math.round(38*s),[c,0xffe0a0,0xffffff],{v:9*s,l:.9,s:.26*s});ring(p,c,5*s,.5)}
// 碎石飞溅
const deb=[];let di=0
export function shatter(p,mat,n=8,s=.4,v=7){for(let i=0;i<n;i++){let m=deb[di=(di+1)%44];if(!m){m=deb[di]=new THREE.Mesh(G.rockLo,mat);m.castShadow=true;scene.add(m)}m.material=mat;m.visible=true;m.position.copy(p).add(new V3(rnd(.8,-.8),rnd(.9,-.5),rnd(.8,-.8)));m.v=new V3(rnd(1,-1),rnd(1.3,.3),rnd(1,-1)).multiplyScalar(v);m.w=new V3(rnd(9,-9),rnd(9,-9),rnd(9,-9));m.s=s*rnd(1.2,.45);m.scale.setScalar(m.s);m.l=rnd(3,1.8)}}
let floor=()=>0;export const setFloor=f=>floor=f
export function step(dt,h){pts.material.uniforms.h.value=h
 for(let k=0;k<N;k++){const d=D[k];if(d.l<=0){A[k]=0;continue}d.l-=dt;d.vy-=d.g*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;P[k*3]=d.x;P[k*3+1]=d.y;P[k*3+2]=d.z;A[k]=Math.max(0,d.l/d.m);S[k]=d.s}for(const n of['position','c','s','a'])pg.attributes[n].needsUpdate=true
 for(const m of seg)if(m.visible){m.l-=dt;if(m.l<=0){m.visible=false;continue}const k=m.l/m.m;m.material.opacity=k*m.o;m.scale.x=m.scale.y=m.w*(.4+k*.6)}
 for(const m of rings)if(m.visible){m.l-=dt;if(m.l<=0){m.visible=false;continue}const k=1-m.l/m.m;m.scale.setScalar(m.r*k**.6+.01);m.material.opacity=1-k}
 for(const m of flashes)if(m.visible){m.l-=dt;if(m.l<=0){m.visible=false;continue}const k=m.l/m.m;m.scale.setScalar(m.r*(.6+k*.4));m.material.opacity=k}
 for(const m of deb)if(m?.visible){m.l-=dt;if(m.l<=0){m.visible=false;continue}m.v.y-=16*dt;m.position.addScaledVector(m.v,dt);m.rotation.x+=m.w.x*dt;m.rotation.y+=m.w.y*dt;const y=floor(m.position.x,m.position.z)+m.s*.4;if(m.position.y<y){m.position.y=y;m.v.multiplyScalar(.45);m.v.y=Math.abs(m.v.y)*.6;m.w.multiplyScalar(.5)}m.scale.setScalar(m.s*Math.min(1,m.l*2.5))}}
