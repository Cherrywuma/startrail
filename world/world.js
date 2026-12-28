// 3D 场景引擎：地形、光线、材质、植物；沙漠、深海、熔岩在这里，其他环境在 lands.js。照片级材质来自 Poly Haven、ambientCG（CC0）
import * as THREE from 'three'
import {mergeGeometries} from './lib/BufferGeometryUtils.js'
export {THREE}
const V3=THREE.Vector3;let sd=1;const rand=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
export const rnd=(a=1,b=0)=>b+rand()*(a-b)
export const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b}
export const fbm=(x,y,o=4)=>{let s=0,a=.5;for(;o--;a*=.5,x=x*2.03+7,y=y*2.03+3)s+=vn(x,y)*a;return s}

// 画质三档：0 流畅 1 均衡 2 精美。没选过就自动：从流畅开始，跑得动再升，档位记在本机
const SV=(()=>{try{return JSON.parse(localStorage['world.v1'])||{}}catch{return{}}})()
export const gfx={pick:SV.gfx??-1,tier:SV.gfx>=0?SV.gfx:Math.min(1,SV.glv??0),want:null}
export const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('gl'),antialias:gfx.tier<2||devicePixelRatio<2,powerPreference:'high-performance'})
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.shadowMap.autoUpdate=false
export const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(75,1,.05,700);camera.rotation.order='YXZ';scene.add(camera)
// 按像素总量算清晰度，再按实测帧数上下微调
const BUD=[.46e6,.8e6,1.5e6];export const quality={k:1,ratio:1,t:0,n:0,good:0,low:0,fps:60,was:0,floor:0}
export function resize(){const el=renderer.domElement,w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight;if(!quality.lock)quality.ratio=Math.max(.5,Math.min(devicePixelRatio||1,Math.sqrt(BUD[gfx.tier]/(w*h))*quality.k));renderer.setPixelRatio(quality.ratio);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?80:64;camera.updateProjectionMatrix();quality.dirty=1}
export function setTier(t){gfx.tier=t;renderer.shadowMap.enabled=t>0;renderer.shadowMap.type=t===2?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;NOISE_GLSL=t?NOISE:NOISE.replace('i<4','i<2');document.body.dataset.q=t;resize()}
addEventListener('resize',resize)
// 每秒看一次帧数：低了马上降，降了没用就不再降；稳了慢慢升
export function tune(dt){const q=quality;q.t+=dt;q.n++;if(q.t<1)return;const f=q.fps=q.n/q.t;q.t=q.n=0;if(q.lock)return
 if(f<46){q.good=0;if(q.was&&f<q.was*1.08&&++q.low>2){q.floor=q.k}if(q.k>.62&&!q.floor){q.was=f;q.k*=f<28?.72:.86;resize()}else if(gfx.pick<0&&f<28&&gfx.tier>0)gfx.want=gfx.tier-1}
 else{q.was=q.low=0;if(f>56&&++q.good>5){q.good=0;if(q.k<1.35){q.k*=1.08;resize()}else if(gfx.pick<0&&gfx.tier<1)gfx.want=gfx.tier+1}}}
// 材质：流畅、均衡用便宜的漫反射，精美才用真实反光
export function Std(p){if(gfx.tier===2)return new THREE.MeshStandardMaterial(p);const {roughness,metalness,envMapIntensity,...q}=p;if(!q.normalMap)delete q.normalMap;return new THREE.MeshLambertMaterial(q)}

const man=new THREE.LoadingManager(),TL=new THREE.TextureLoader(man);export const loading={p:0}
man.onProgress=(u,a,b)=>{loading.p=a/b}
const tex=(n,srgb=true,rep=1)=>{const t=TL.load(`t/${n}.webp`,t=>{t.ready=1},undefined,()=>{t.ready=1});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=gfx.tier?4:2;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
const cache={};export const T=(n,s=true)=>!gfx.tier&&n.endsWith('_n')&&n!=='moon_n'?null:cache[n]??=tex(n,s)
export const stone=(n,o={})=>Std({map:T(n),normalMap:T(n+'_n',false),roughness:.95,metalness:0,...o})
// 按朝向给每个三角形铺材质，任何形状都不会拉伸
export function box(g,s=1){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,uv=new Float32Array(p.count*2),a=new V3,b=new V3,c=new V3,n=new V3
 for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);n.copy(b).sub(a).cross(c.sub(a));const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);for(let k=0;k<3;k++){const v=[p.getX(i+k),p.getY(i+k),p.getZ(i+k)],o=(i+k)*2;if(y>=x&&y>=z){uv[o]=v[0]*s;uv[o+1]=v[2]*s}else if(x>=z){uv[o]=v[2]*s;uv[o+1]=v[1]*s}else{uv[o]=v[0]*s;uv[o+1]=v[1]*s}}}
 g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return g}
export const G={}
async function bin(n){const b=await(await fetch(`m/${n}.bin`)).arrayBuffer(),d=new DataView(b),v=d.getUint32(0,true),k=d.getUint32(4,true),P=new Int16Array(b,8,v*3),o=8+v*6+(v%2)*2,I=new Uint16Array(b.slice(o,o+k*2)),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(P,x=>x/32767),3));g.setIndex([...I]);g.computeVertexNormals();return g}
export const NEED={sand:['sand','dune','rsand','block'],sea:['seabed','rsea'],lava:['rlava','rblack']}
export const PLANT={}
export const WIDE={lake:1.95,cloud:2.9,wall:2.8,ship:3.6,cave:3.7,town:3.7,city:4.2,lava:4.2}
export const wide=()=>zone?.o.v==='mine'?2.7:WIDE[zone?.k]||4.7
// 先把这个环境的贴图下载好，再进场景。+ 开头表示没有法线贴图
export const moodOf=o=>MOOD[o.m]||MOOD[{sand:'sand',sea:'sea',lava:'lava'}[o.k]]
let used=new Set;
export function preload(o){const L=typeof NEED[o.k]==='function'?NEED[o.k](o):NEED[o.k],m=moodOf(o),t=[];for(const n of[...L,'metal'])if(n[0]==='+')t.push(T(n.slice(1)));else if(n[0]==='p'&&n[1]==='_'){t.push(T(n));if(!PLANT[n.slice(2)][2])t.push(T(n+'_n',false))}else t.push(T(n),T(n+'_n',false));if(m.sky)t.push(T('sky_'+m.sky));return Promise.all(t.filter(Boolean).map(t=>new Promise(ok=>{const t0=Date.now(),h=setInterval(()=>{if(t.ready||Date.now()-t0>45000){clearInterval(h);ok()}},40)})))}
export async function assets(){const [r,l,t]=await Promise.all(['rock','rock_lo','tree'].map(bin));G.raw=r;G.rock=box(r,.75);G.rockLo=box(l,.75);G.tree=box(t,1.6)}

// ───── 通用的小东西 ─────
export const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})()
export const glow=(c,s,o=1)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.scale.setScalar(s);return m}
export const U={time:{value:0}}
const NOISE='float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}float ff(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=nn(p)*a;p=p*2.03+7.;a*=.5;}return s;}'
export let NOISE_GLSL=NOISE
export function instances(g,m,list,shadow=true){const o=new THREE.InstancedMesh(g,m,list.length),d=new THREE.Object3D;list.forEach((p,i)=>{d.position.set(p.x,p.y,p.z);d.rotation.set(p.rx||0,p.ry||0,p.rz||0);d.scale.set(p.sx||p.s,p.sy||p.s,p.sz||p.s);d.updateMatrix();o.setMatrixAt(i,d.matrix);if(p.c)o.setColorAt(i,p.c)});o.castShadow=shadow;o.receiveShadow=true;o.frustumCulled=false;return o}

// ───── 地形和路 ─────
export const LEN=66 // 每个环境的长度
export let zone=null
let ph=0;export const pathX=z=>zone?.straight||straight?0:Math.sin(z*.055+ph)*4.2+Math.sin(z*.021+1+ph)*3;let straight=false
export const SET={
sand:{amp:15,wall:6.2,base:0,ground:'sand',rep:.42,tint:0xe9b983,mix:'dune'},
sea:{amp:13,wall:6.4,base:0,ground:'seabed',rep:.3,tint:0x8fb8b8,mix:'rsea'},
lava:{amp:9,wall:5.4,base:0,ground:'rlava',rep:.28,tint:0xb6a39c,mix:'rblack'}}
export function height(x,z,k=zone?.k){const s=SET[k];if(!s)return 0;const d=Math.abs(x-pathX(z));if(s.deck!=null)return s.deck;const n=fbm(x*.055+50+ph*9,z*.055),f=(fbm(x*.5,z*.5,3)-.5)*.28
 if(k==='lava'){const edge=smooth(s.wall,s.wall+2.4,d),isl=smooth(.56,.7,fbm(x*.07+9,z*.07+4));return f+(-3.6+isl*7.5+n*2)*edge+smooth(26,48,d)*16}
 if(s.h)return s.h(x,z,d,n,f)
 return f*(k==='sand'?.6:1)+smooth(s.wall-1.4,s.wall+15,d)*s.amp*(.35+n*1.15)+(k==='sand'?Math.sin(x*.5+z*.16+n*6)*.10:0)}
function terrain(k,z0){const offset=straight?-99:ph;const s={...SET[k],...z0.set},g=new THREE.PlaneGeometry(130,170,104,136);g.rotateX(-Math.PI/2);g.translate(0,0,-LEN/2-6);const p=g.attributes.position,uv=g.attributes.uv,col=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=height(x,z,k);p.setY(i,y);uv.setXY(i,x*s.rep,z*s.rep);const v=.72+fbm(x*.12+3,z*.12)*.55;col.set([v,v,v],i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals()
 const m=stone(s.ground,{color:s.tint,vertexColors:true,roughness:s.rough??(k==='sea'?.8:.96)});m.normalScale?.setScalar(s.bump??(k==='sand'?1.5:1.2))
 m.onBeforeCompile=h=>{h.uniforms.uT=U.time;h.uniforms.uMix={value:T(s.mix)};h.uniforms.uPh={value:offset};h.uniforms.uWay={value:T(s.way||s.ground)};h.uniforms.uMt={value:new THREE.Color(s.mt??0xffffff)}
  h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying float vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;vS=normal.y;')
  h.fragmentShader=h.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying float vS;uniform float uT,uPh;uniform vec3 uMt;uniform sampler2D uMix,uWay;'+NOISE_GLSL)
   // 两种大小叠加，看不出重复；陡坡露出岩石
   .replace('#include <map_fragment>',`vec4 c1=texture2D(map,vMapUv),c2=${gfx.tier?'texture2D(map,vMapUv*.27+.31)':'c1'};vec4 rk=texture2D(uMix,vW.xz*.16+vW.y*.21);float st=smoothstep(.86,.62,vS+(nn(vW.xz*.7)-.5)*.2);diffuseColor.rgb*=mix(mix(c1.rgb,c2.rgb,.45)*1.12,rk.rgb*1.25*uMt,st);${s.way?`float px=uPh<-50.?0.:sin(vW.z*.055+uPh)*4.2+sin(vW.z*.021+1.+uPh)*3.;float wy=smoothstep(${(s.ww||2.2)+.9},${(s.ww||2.2)-.5},abs(vW.x-px)+(nn(vW.xz*.9)-.5)*1.8);vec3 wc=${gfx.tier?'mix(texture2D(uWay,vMapUv).rgb,texture2D(uWay,vMapUv*.31+.2).rgb,.35)':'texture2D(uWay,vMapUv).rgb'}*${(s.wb||1.15).toFixed(2)};diffuseColor.rgb=mix(diffuseColor.rgb,wc,wy);`:''}`)
   .replace('#include <emissivemap_fragment>',k==='sea'?`vec2 q=vW.xz*.55;float a=nn(q+uT*.55)-nn(q*1.3-uT*.45+9.),b=nn(q*1.7+uT*.4+4.)-nn(q*2.1-uT*.5);float ca=pow(1.-min(1.,abs(a)*2.6),7.)+.5*pow(1.-min(1.,abs(b)*2.6),7.);totalEmissiveRadiance+=vec3(.28,.62,.6)*ca*.42*smoothstep(-.1,.9,vS);`
   :k==='lava'?`float cr=abs(ff(vW.xz*.42)-.47);float l=(smoothstep(.03,.0,cr)+smoothstep(.13,.0,cr)*.14)*smoothstep(.36,.72,nn(vW.xz*.13+3.));totalEmissiveRadiance+=vec3(3.2,.62,.06)*l*(.7+.3*sin(uT*1.6+vW.x));totalEmissiveRadiance+=vec3(1.5,.24,.02)*smoothstep(-.4,-2.4,vW.y);`:'')}
 m.customProgramCacheKey=()=>'t'+gfx.tier+k+[s.way,s.ww,s.wb];const o=new THREE.Mesh(g,m);o.receiveShadow=true;return o}
// 飘在空中的尘土、气泡、火星，永远围着玩家
export function motes(n,o){if(!gfx.tier)n=Math.ceil(n*.5);const g=new THREE.BufferGeometry(),p=new Float32Array(n*3),r=new Float32Array(n);for(let i=0;i<n;i++){p.set([rnd(40),rnd(16),rnd(40)],i*3);r[i]=rand()}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('r',new THREE.BufferAttribute(r,1))
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{t:U.time,c:{value:new THREE.Color(o.c)},m:{value:glowTex},v:{value:new V3(...o.v)},s:{value:o.s},px:{value:1}},vertexShader:'attribute float r;uniform float t,s,px;uniform vec3 v;varying float a;void main(){vec3 p=position+v*t*(.5+r)+vec3(sin(t*.9+r*40.),0.,cos(t*.7+r*30.))*.5;p=mod(p-cameraPosition+vec3(20.,8.,20.),vec3(40.,16.,40.))-vec3(20.,8.,20.);vec4 q=viewMatrix*vec4(p+cameraPosition,1.);a=smoothstep(20.,12.,length(p))*(.35+.65*r);gl_Position=projectionMatrix*q;gl_PointSize=s*(.4+r)*px/max(.6,-q.z);}',fragmentShader:'uniform vec3 c;uniform sampler2D m;varying float a;void main(){gl_FragColor=vec4(c,texture2D(m,gl_PointCoord).a*a);}'});m.onBeforeRender=()=>{m.uniforms.px.value=renderer.domElement.height/900};const q=new THREE.Points(g,m);q.frustumCulled=false;return q}
// 天空照片：雾的颜色取自地平线；u、el 是照片里太阳的位置
const SKY={"day":{"fog":[0.3075,0.3391,0.434],"u":0.5947,"el":48.0},"gold":{"fog":[0.4149,0.4533,0.3957],"u":0.6147,"el":17.6},"dusk":{"fog":[0.3341,0.2388,0.3077],"u":0.6045,"el":11.2},"sunset":{"fog":[0.8526,0.6841,0.3066],"u":0.5996,"el":1.1},"storm":{"fog":[0.0831,0.0886,0.0961],"u":0.4692,"el":35.0},"winter":{"fog":[0.3263,0.3596,0.3939],"u":0.6108,"el":6.9},"cloud":{"fog":[0.5557,0.911,1.1243],"u":0.6382,"el":7.4},"dawn":{"fog":[0.3797,0.3316,0.3343],"u":0.6069,"el":7.9},"mist":{"fog":[0.2356,0.2588,0.2602],"u":0.6177,"el":44.3},"night":{"fog":[0.0278,0.0404,0.1075],"u":null,"el":null},"space":{"fog":[0.0095,0.0092,0.0143],"u":null,"el":null}}
// 时辰和天气。az=太阳偏离正前方的角度
export const MOOD={sand:{sky:'sand',yaw:1.14},lava:{sky:'lava',yaw:.94},sea:{grad:['#bdf6f0','#4fb9c4','#0f5f7c','#0b4560','#04202f']},
day:{sky:'day',az:62,c:0xfff0d8,i:3.7,h:[0xb8d4ff,0x9a8a68,1.35],e:1,env:.75},gold:{sky:'gold',az:38,c:0xffd49a,i:3.6,h:[0xc8d4e8,0xa07a4a,1.35],e:1.02,env:.7},
dusk:{sky:'dusk',az:-28,c:0xffa098,i:2.7,h:[0xb8a0d8,0x7a5a68,1.5],e:1.04,env:.7,d:1.15},sunset:{sky:'sunset',az:14,el:9,c:0xffa860,i:3.7,h:[0xaab8e0,0x9a6a40,1.4],e:1,env:.7},
storm:{sky:'storm',az:40,el:42,c:0xa8c0e0,i:1.5,h:[0x8aa4c8,0x4a5058,1.35],e:1.12,env:.7,d:1.5},winter:{sky:'winter',az:48,el:20,c:0xfff0e0,i:2.6,h:[0xc8dcf8,0xb0b8c8,1.45],e:.95,env:.8,d:1.3},
cloud:{sky:'cloud',az:-34,el:24,c:0xfff2dc,i:3.8,h:[0xb8d8ff,0xe8f0ff,1.3],e:.95,env:.8},dawn:{sky:'dawn',az:-46,el:14,c:0xffc8a0,i:3.1,h:[0xc0c4e8,0x8a7a70,1.4],e:1.04,env:.75},
mist:{sky:'mist',az:50,el:44,c:0xf0fff4,i:2.1,h:[0xd8ecec,0x7a8a78,1.6],e:1.05,env:.8,d:3},
night:{sky:'night',az:-24,el:30,c:0x9db8ff,i:2.5,h:[0x6a86d8,0x2c3450,1.5],e:1.25,env:.9,moon:1},space:{sky:'space',az:52,el:32,c:0xffffff,i:4.4,h:[0x5a6a90,0x3a3a44,.55],e:1.05,env:.5,d:0}}
const deg=Math.PI/180
function skyBall(o,z){const M=moodOf(o),m=new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}),s=new THREE.Mesh(new THREE.SphereGeometry(480,40,24),m);if(M.grad){const c=document.createElement('canvas');c.width=4;c.height=256;const g=c.getContext('2d'),l=g.createLinearGradient(0,0,0,256);M.grad.forEach((v,i)=>l.addColorStop([0,.18,.46,.6,1][i],v));g.fillStyle=l;g.fillRect(0,0,4,256);m.map=new THREE.CanvasTexture(c);m.map.colorSpace=THREE.SRGBColorSpace}else m.map=T('sky_'+M.sky)
 s.renderOrder=-10;s.frustumCulled=false;if(M.yaw!=null)s.rotation.y=M.yaw;else if(M.sky){const S=SKY[M.sky],el=(M.el??S.el)*deg,az=M.az*deg;if(S.u!=null){const p=S.u*Math.PI*2;s.rotation.y=Math.PI/2-az-Math.atan2(-Math.sin(p),-Math.cos(p))}else s.rotation.y=o.s||0;z.sun=[new V3(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)).multiplyScalar(40),M.c,M.i];z.hemi=M.h;z.env=M.env;z.exp=M.e;const f=new THREE.Color().setRGB(...S.fog.map(v=>v/M.e),THREE.LinearSRGBColorSpace);z.fog=new THREE.FogExp2(f,(z.dens??.012)*(M.d??1));
  if(M.moon){const g=new THREE.Group,b=new THREE.Mesh(new THREE.SphereGeometry(13,32,20),new THREE.MeshBasicMaterial({map:T('moon_n',false),color:0xf4f2ff,fog:false,toneMapped:false}));b.material.onBeforeCompile=h=>{h.fragmentShader=h.fragmentShader.replace('#include <map_fragment>','float q=texture2D(map,vMapUv*vec2(2.,1.)).r;diffuseColor.rgb*=vec3(clamp((q-.5)*2.6+.74,.42,1.));')};const w=glow(0x8fb0ff,130,.55);g.add(b,w);g.position.copy(z.sun[0]).multiplyScalar(7);s.add(g);g.position.applyAxisAngle(new V3(0,1,0),-s.rotation.y)}}
 return s}

// ───── 三种环境 ─────
export function scatter(n,k,min,max,f){const o=[];for(let i=0;i<n;i++){const z=rnd(-LEN-26,8),side=rand()<.5?-1:1,d=rnd(max,min),x=pathX(z)+side*d;o.push(f(x,z,d,height(x,z,k)))}return o}
export const rocks=(k,m,n,min,max,s0,s1)=>instances(G.rock,m,scatter(n,k,min,max,(x,z,d,y)=>{const s=rnd(s1,s0)*(1+d*.05);return{x,z,y:y+s*.12,s,sx:s*rnd(1.3,.8),sy:s*rnd(1.35,.7),sz:s*rnd(1.2,.8),rx:rnd(.5,-.5),ry:rnd(6.3),rz:rnd(.5,-.5)}}))
export function column(h,r=.62){const g=[],n=Math.round(h/.95);for(let i=0;i<n;i++){const c=new THREE.CylinderGeometry(r*rnd(1.03,.97),r*rnd(1.04,.98),.93,14,2),p=c.attributes.position;for(let j=0;j<p.count;j++){const a=Math.atan2(p.getZ(j),p.getX(j)),k=1-.05*Math.max(0,Math.cos(a*14))-(i===n-1&&p.getY(j)>.3?rnd(.4):0)*.4;p.setX(j,p.getX(j)*k);p.setZ(j,p.getZ(j)*k);if(i===n-1&&p.getY(j)>.3)p.setY(j,p.getY(j)-rnd(.5))}c.rotateY(rnd(6));c.translate(rnd(.03,-.03),i*.95+.47,rnd(.03,-.03));g.push(c.toNonIndexed())}for(const [w,y] of[[r*2.9,.16],[r*2.5,.42]]){const b=new THREE.BoxGeometry(w,.3,w).toNonIndexed();b.translate(0,y,0);g.push(b)}const m=mergeGeometries(g);m.computeVertexNormals();return box(m,.5)}
export const BUILD={
sand(z,add){z.fog=new THREE.FogExp2(0xe8ac74,.0072);z.sun=[new V3(-26,17,-40),0xffc98a,3.6];z.hemi=[0xcdbcf0,0xb87f50,1.45];z.env=.55;z.exp=1.02
 add(rocks('sand',stone('rsand',{color:0xffe6cc}),46,6.4,34,.7,2.6));add(rocks('sand',stone('rsand',{color:0xdcae82}),36,4.6,7,.16,.42))
 const blk=stone('block',{color:0xe8c49a});blk.normalScale.setScalar(1.6)
 // 金字塔：一层一层巨石垒起来
 const step=[];for(let i=0;i<34;i++){const w=1-i/34,b=new THREE.BoxGeometry(2*w+.02,1.28/34,2*w+.02).toNonIndexed();b.translate(0,(i+.5)*1.28/34,0);step.push(b)}const py=mergeGeometries(step);for(const [x,zz,s] of[[-46,-150,46],[38,-176,60],[98,-140,28]]){const g=box(py.clone().scale(s,s,s),.14),m=new THREE.Mesh(g,blk);m.position.set(x,-3,zz);m.rotation.y=.5;add(m)}
 for(const [zz,s,h] of[[-7,-1,5],[-13,1,7.5],[-19,-1,3],[-25,1,8],[-31,-1,7],[-46,1,6.5],[-51,-1,8.5],[-57,1,3.5]]){const x=pathX(zz)+s*5.9,m=new THREE.Mesh(column(h),blk);m.position.set(x,height(x,zz,'sand')-.15,zz);m.rotation.z=rnd(.05,-.05);m.castShadow=m.receiveShadow=true;add(m)}
 const lin=new THREE.Mesh(box(new THREE.BoxGeometry(1.5,1.1,5.4,2,2,4),.5),blk);lin.position.set(pathX(-16)-6.4,1.0,-16);lin.rotation.set(.12,.5,.24);lin.castShadow=lin.receiveShadow=true;add(lin)
 const tr=instances(G.tree,stone('rsand',{color:0x9a7a5e}),scatter(5,'sand',7,12,(x,z,d,y)=>({x,z,y:y+.3,s:1.9,ry:rnd(6),rz:rnd(.3,-.1)})));add(tr)
 add(motes(260,{c:0xffd9a0,v:[2.6,.12,.8],s:34,add:true}))},
sea(z,add){z.fog=new THREE.FogExp2(0x0e5a74,.026);z.sun=[new V3(8,40,-12),0xa8fff0,2.3];z.hemi=[0x7fe6ec,0x0a3a4a,1.5];z.env=.5;z.exp=1.12
 add(rocks('sea',stone('rsea',{color:0x9fc4bc}),54,6.2,30,.8,3.2));add(rocks('sea',stone('rsea',{color:0x7fa8a4}),30,4.4,6.6,.2,.5))
 // 海藻随水摆动
 const kg=new THREE.PlaneGeometry(.34,1,1,9);kg.translate(0,.5,0);const kp=kg.attributes.position;for(let i=0;i<kp.count;i++)kp.setX(i,kp.getX(i)*(1-kp.getY(i)*.75)*(1+.35*Math.sin(kp.getY(i)*26)));kg.computeVertexNormals();const km=Std({color:0x3f8a52,side:THREE.DoubleSide,roughness:.6,emissive:0x0c3322});km.onBeforeCompile=h=>{h.uniforms.uT=U.time;h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*.7+instanceMatrix[3].z;float k=position.y*position.y;transformed.x+=sin(uT*1.1+ph+position.y*2.6)*k*1.6;transformed.z+=cos(uT*.9+ph+position.y*2.)*k*1.1;')}
 const beds=[];for(let i=0;i<34;i++){const zz=rnd(-LEN-14,4),s=rand()<.5?-1:1,d=rnd(13,5.4),cx=pathX(zz)+s*d;for(let j=0;j<8;j++){const x=cx+rnd(1.1,-1.1),z2=zz+rnd(1.1,-1.1);beds.push({x,z:z2,y:height(x,z2,'sea')-.1,s:1,sy:rnd(7,2.2),ry:rnd(6)})}}add(instances(kg,km,beds,false))
 // 珊瑚
 const br=[];const grow=(p,d,l,r,n)=>{const q=p.clone().addScaledVector(d,l),c=new THREE.CylinderGeometry(r*.72,r,l,6);c.translate(0,l/2,0);c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d));c.translate(p.x,p.y,p.z);br.push(c.toNonIndexed());if(n)for(let i=0;i<3;i++)grow(q,d.clone().add(new V3(rnd(1,-1),rnd(.5),rnd(1,-1)).multiplyScalar(.75)).normalize(),l*.74,r*.7,n-1)};grow(new V3(0,0,0),new V3(0,1,0),.5,.1,3);const cg=mergeGeometries(br);const pal=[0xff6f61,0xffa24a,0xd86bd0,0xff8fb0,0xf2e06a].map(c=>new THREE.Color(c));add(instances(cg,Std({roughness:.7,emissive:0x331111}),scatter(46,'sea',4.8,14,(x,z,d,y)=>({x,z,y:y-.05,s:rnd(1.5,.6),ry:rnd(6),c:pal[rand()*5|0]}))))
 // 从水面照下来的光柱
 const rg=new THREE.CylinderGeometry(.5,3.4,30,12,1,true),rm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:U.time},vertexShader:'varying vec2 u;varying float o;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);o=w.x;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying vec2 u;varying float o;uniform float t;void main(){float e=sin(u.x*6.283)*.5+.5;gl_FragColor=vec4(.45,.95,.9,pow(u.y,1.5)*.13*e*(.6+.4*sin(t*.6+o)));}'});for(let i=0;i<9;i++){const zz=-4-i*8,m=new THREE.Mesh(rg,rm);m.position.set(pathX(zz)+rnd(9,-9),13,zz);m.rotation.set(rnd(.2,-.1),0,rnd(.25,-.25));add(m)}
 // 鱼群
 const fg=new THREE.ConeGeometry(.09,.42,5);fg.rotateX(-Math.PI/2);fg.scale(.45,1,1);const ft=new THREE.BufferGeometry();ft.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,.18,0,.13,.36,0,-.13,.36]),3));ft.setAttribute('normal',new THREE.BufferAttribute(new Float32Array([1,0,0,1,0,0,1,0,0]),3));ft.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(6),2));const fish=new THREE.InstancedMesh(mergeGeometries([fg.toNonIndexed(),ft]),Std({color:0xd8f2ff,metalness:.7,roughness:.3,side:THREE.DoubleSide}),70);fish.frustumCulled=false;add(fish);const F=Array.from({length:70},()=>({a:rnd(6.3),r:rnd(3.4,1),y:rnd(1.6,-1.6),s:rnd(1.3,.7)})),d=new THREE.Object3D
 // 鲸：身体随游动起伏
 const w=whale();add(w)
 z.tick=t=>{F.forEach((f,i)=>{const c=i%2,cz=c?-22-6*Math.sin(t*.13):-50,cx=pathX(cz)+(c?-5:6),a=f.a+t*(.55/f.r+.25);d.position.set(cx+Math.cos(a)*f.r*1.7,4+c*1.6+f.y+Math.sin(t+f.a)*.3,cz+Math.sin(a)*f.r*1.3);d.rotation.set(0,-a+Math.PI*0,Math.sin(t*9+i)*.1);d.scale.setScalar(f.s);d.updateMatrix();fish.setMatrixAt(i,d.matrix)});fish.instanceMatrix.needsUpdate=true
  const k=t*.055;w.position.set(Math.sin(k)*24,11.5+Math.sin(t*.2)*1.2,-40+Math.cos(k)*30);w.rotation.y=k+Math.PI/2+Math.PI}
 add(motes(230,{c:0xc8fff4,v:[.1,.75,.05],s:26,add:true}))},
lava(z,add){z.fog=new THREE.FogExp2(0x5e1f0d,.0125);z.sun=[new V3(6,20,-46),0xff9a4a,3.3];z.hemi=[0xffb48a,0xa03a14,2.1];z.env=.55;z.exp=1.06
 const rb=stone('rblack',{color:0xe8d8d0});rb.onBeforeCompile=h=>{h.uniforms.uT=U.time;h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');h.fragmentShader=h.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float uT;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.5,.26,.03)*smoothstep(1.4,-2.2,vW.y)*.8;')}
 add(rocks('lava',rb,50,6,32,.8,3));add(rocks('lava',rb,26,4.2,5.4,.16,.4))
 add(instances(G.rock,rb,scatter(26,'lava',7,24,(x,zz,d,y)=>({x,z:zz,y:y+1.4,s:1,sx:rnd(1.1,.5),sy:rnd(7,3),sz:rnd(1.1,.5),rz:rnd(.3,-.3),ry:rnd(6)}))))
 const fl=instances(G.rock,rb,scatter(14,'lava',12,30,(x,zz,d)=>({x,z:zz,y:rnd(17,9),s:rnd(2.6,1),sy:rnd(1.4,.6),ry:rnd(6)})));add(fl)
 // 岩浆河
 const lm=new THREE.ShaderMaterial({uniforms:{t:U.time,fc:{value:z.fog.color},fd:{value:z.fog.density}},vertexShader:'varying vec3 w;varying float d;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 q=viewMatrix*p;d=-q.z;gl_Position=projectionMatrix*q;}',fragmentShader:NOISE_GLSL+'varying vec3 w;varying float d;uniform float t,fd;uniform vec3 fc;void main(){vec2 p=w.xz*.16;vec2 q=vec2(ff(p+t*.05),ff(p*1.2-t*.04+5.));float n=ff(p*1.6+q*2.2+vec2(0.,t*.09));float g=smoothstep(.30,.72,n);vec3 col=mix(vec3(1.5,.62,.10),vec3(1.05,.17,.015),smoothstep(0.,.42,g));col=mix(col,vec3(.10,.018,.01),smoothstep(.35,.8,g));float f=1.-exp(-fd*fd*d*d);gl_FragColor=vec4(mix(col,fc,f*.8),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'})
 const lp=new THREE.Mesh(new THREE.PlaneGeometry(260,300),lm);lp.rotation.x=-Math.PI/2;lp.position.set(0,-1.5,-60);add(lp)
 // 巨大的太阳
 const sm=new THREE.ShaderMaterial({uniforms:{t:U.time},vertexShader:'varying vec3 n,p,e;void main(){n=normalize(normalMatrix*normal);p=normalize(position);vec4 q=modelViewMatrix*vec4(position,1.);e=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:NOISE_GLSL+'varying vec3 n,p,e;uniform float t;void main(){vec2 u=vec2(atan(p.x,p.z)*3.,p.y*4.);float f=ff(u*2.+t*.05+ff(u*3.-t*.07)*2.);float r=pow(1.-max(0.,dot(n,e)),2.);vec3 c=mix(vec3(1.,.30,.02),vec3(1.,.80,.34),smoothstep(.2,.8,f));gl_FragColor=vec4(c+vec3(1.,.34,.05)*r,1.);}',fog:false,toneMapped:false});const sun=new THREE.Mesh(new THREE.SphereGeometry(58,48,32),sm);sun.position.set(6,44,-265);add(sun);const g1=glow(0xff7a22,300,.75);g1.position.set(6,44,-262);add(g1)
 z.tick=t=>{sun.rotation.y=t*.02;fl.position.y=Math.sin(t*.4)*.7}
 add(motes(280,{c:0xff8a3a,v:[.5,1.7,.2],s:30,add:true}))}}
function whale(){const N=40,M=16,pos=[],nor=[],col=[],idx=[],prof=s=>s<.32?Math.sin(s/.32*Math.PI/2)**.62:Math.cos((s-.32)/.68*Math.PI/2)**.85*.96+.045;for(let i=0;i<=N;i++){const s=i/N,r=prof(s);for(let j=0;j<=M;j++){const a=j/M*Math.PI*2,x=Math.cos(a)*r*1.35,y=Math.sin(a)*r*1.15-(s<.3?.16*(1-s/.3)*(Math.sin(a)<0?1:0):0);pos.push(x,y,s*13-5);const b=Math.sin(a)<-.25?1:0,v=b?.75-.18*(j%2):.17+hash(i*3,j)*.05;col.push(v*.75,v*.92,v*1.05)}}for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;idx.push(a,a+1,b,b,a+1,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx)
 const fin=(P,c=.2)=>{const f=new THREE.Shape();f.moveTo(...P[0]);for(let i=1;i<P.length;i+=2)f.quadraticCurveTo(...P[i],...P[i+1]);const e=new THREE.ExtrudeGeometry(f,{depth:.1,bevelSize:.06,bevelThickness:.05,bevelSegments:1,curveSegments:8});e.rotateX(Math.PI/2);const n=e.attributes.position.count,q=new Float32Array(n*3).map((_,i)=>c*[.75,.92,1.05][i%3]);e.setAttribute('color',new THREE.BufferAttribute(q,3));e.deleteAttribute('uv');return e}
 const fl=fin([[0,0],[2,.2],[3.6,1.9],[2.6,1.9],[1.2,1.2],[.5,1.2],[0,1.2]]),L=fl.clone();L.translate(1.05,-.5,-2);const R=fl.clone();R.scale(-1,1,1);R.translate(-1.05,-.5,-2);const tl=fin([[0,-.2],[1.2,-.1],[2.5,1.1],[1.3,.9],[0,1.3],[-1.3,.9],[-2.5,1.1],[-1.2,-.1],[0,-.2]]);tl.translate(0,.05,7.5);const all=mergeGeometries([g.toNonIndexed(),...[L,R,tl].map(x=>x.index?x.toNonIndexed():x)].map(x=>{x.deleteAttribute('normal');return x}));all.computeVertexNormals()
 const m=Std({vertexColors:true,roughness:.55,side:THREE.DoubleSide});m.onBeforeCompile=h=>{h.uniforms.uT=U.time;h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\nfloat k=max(0.,position.z+3.)/11.;transformed.y+=sin(uT*1.3-position.z*.33)*k*k*2.1;transformed.y+=sin(uT*1.1)*max(0.,abs(position.x)-1.4)*.32*(1.-step(2.,position.z));')}
 const w=new THREE.Mesh(all,m);w.scale.setScalar(1.25);w.frustumCulled=false;return w}

export const sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:90});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;const hemi=new THREE.HemisphereLight();scene.add(sun,sun.target,hemi)
// 跟着玩家走的灯，暗的环境里用
export const lamp=new THREE.PointLight(0xffd8a0,0,26,1.6);lamp.position.set(.4,.5,-.6);camera.add(lamp)
let pm;const env={}
// o={k:环境,m:时辰天气,s:种子,v:变化}
export function setZone(o){sd=(o.s||1)*7919+o.k.length*131|0;if(zone){scene.remove(zone.g,zone.sky);zone.g.traverse(q=>{q.geometry?.dispose?.();q.material?.dispose?.();if(q.isInstancedMesh)q.dispose()})}
 ph=NEED[o.k].length&&['sand','sea','lava'].includes(o.k)&&!o.m?0:(o.s||0)*1.37%6.28;straight=!!SET[o.k]?.straight;const k=o.k,g=new THREE.Group,z={k,g,o,lamp:0};zone=null;z.straight=straight;if(SET[k].dens)z.dens=SET[k].dens;if(o.m)z.sky=skyBall(o,z);const keep=o.m&&{fog:z.fog,sun:z.sun,hemi:z.hemi,env:z.env,exp:z.exp};BUILD[k](z,q=>g.add(q),o);if(keep&&!z.own)Object.assign(z,keep);if(!SET[k].none)g.add(terrain(k,z));z.sky??=skyBall(o,z);scene.add(z.sky);z.gate=gate(k);g.add(z.gate);scene.add(g);scene.fog=z.fog;scene.background=null;sun.color.set(z.sun[1]);sun.intensity=z.sun[2];hemi.color.set(z.hemi[0]);hemi.groundColor.set(z.hemi[1]);hemi.intensity=z.hemi[2]*(gfx.tier<2?1.5:1);sun.castShadow=gfx.tier>0;lamp.intensity=z.lamp;lamp.visible=z.lamp>0;if(z.lampC)lamp.color.set(z.lampC);renderer.toneMappingExposure=z.exp
 const ek=k+(o.m||'');if(gfx.tier===2){pm??=new THREE.PMREMGenerator(renderer);if(!env[ek]){const s=new THREE.Scene;s.add(z.sky);env[ek]=pm.fromScene(s,.04,.1,900).texture;scene.add(z.sky)}}used=new Set(['metal','metal_n','moon_n']);const L=typeof NEED[k]==='function'?NEED[k](o):NEED[k];for(const n of[...L,...L.map(n=>n+'_n'),...L.map(n=>n.slice(1)),'sky_'+moodOf(o).sky])used.add(n);for(const n in cache)if(!used.has(n))cache[n].dispose();scene.environment=gfx.tier===2?env[ek]:null;for(const n in cache)if(used.has(n)&&cache[n].ready)renderer.initTexture(cache[n]);scene.environmentIntensity=z.env;zone=z;return z}
// 路尽头的传送门
function gate(k){const g=new THREE.Group,m=stone(SET[k].gate||{sand:'block',sea:'rsea',lava:'rblack'}[k],{color:0xd8c4b0}),n=11;for(let i=0;i<n;i++){const a=-.25+i/(n-1)*(Math.PI+.5),r=new THREE.Mesh(G.rock,m);r.position.set(Math.cos(a)*2.9,Math.sin(a)*2.9+1.7,0);r.scale.set(.62,.62,.7);r.rotation.set(i,i*2,a);r.castShadow=true;g.add(r)}
 const p=new THREE.Mesh(new THREE.CircleGeometry(2.6,40),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:U.time,o:{value:0},c:{value:new THREE.Color({sand:0x4fd8ff,sea:0xffa040,lava:0xffe08a}[k]||SET[k].gc||0x7fd8ff)}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE_GLSL+'varying vec2 u;uniform float t,o;uniform vec3 c;void main(){float r=length(u),a=atan(u.y,u.x);float f=ff(vec2(a*1.6+r*4.-t*1.2,r*3.-t*.8));gl_FragColor=vec4(c*(f*1.7+.25)+vec3(1.)*pow(1.-r,3.)*.8,smoothstep(1.,.82,r)*o);}'}));p.position.y=1.7;g.add(p);g.portal=p;const z=-LEN+2;g.position.set(pathX(z),height(pathX(z),z,k),z);return g}
let frame=0
export const onEye={f:null}
export function render(t,player){U.time.value=t;zone.tick?.(t);onEye.f?.(camera.position,zone.sun[0]);zone.sky.position.copy(camera.position);sun.target.position.set(player.x,player.y,player.z);sun.position.copy(sun.target.position).addScaledVector(zone.sun[0],46/zone.sun[0].length());sun.position.x=Math.round(sun.position.x*8)/8;if(gfx.tier&&frame++%(gfx.tier===2?2:3)===0)renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera)}
// 进场前先把着色器编译好，免得打起来一顿一顿
export const warm=()=>Promise.race([renderer.compileAsync(scene,camera).catch(()=>{}),new Promise(r=>setTimeout(r,6000))])
setTier(gfx.tier)


// Reuse the campaign's wall, terrain, sky and vegetation without replacing the active adventure.
export function wallField(scene,o){
 const before={sd,ph,straight,zone}
 try{
  straight=true;zone=null;sd=o.s*7919;ph=0
  const z={k:'wall',o,g:new THREE.Group(),dens:SET.wall.dens}
  const sky=skyBall(o,z)
  BUILD.wall(z,obj=>z.g.add(obj),o)
  z.g.add(terrain('wall',z))
  const sun=new THREE.DirectionalLight(z.sun[1],z.sun[2])
  sun.position.copy(z.sun[0])
  scene.add(z.g,sky,sun,new THREE.HemisphereLight(z.hemi[0],z.hemi[1],z.hemi[2]*1.5))
  scene.fog=z.fog
  return (t,cam)=>{
   U.time.value=t;z.tick?.(t);sky.position.copy(cam.position);onEye.f?.(cam.position,z.sun[0])
  }
 }finally{sd=before.sd;ph=before.ph;straight=before.straight;zone=before.zone}
}
