// Reuse the existing characters, outfits and original front/back artwork.
import * as T from 'three'
import {HERO,hero,img,backImg} from './meta.js'
import {cast} from './learning-story.js?v=learn3'
export function protagonist(){const h=HERO[hero];return {name:h.n,front:img(hero),back:backImg(hero),color:h.c}}
export function mentor(arc,player=protagonist()){const npc=cast(arc?.npc);return npc.name===player.name||player.name.includes(npc.name)?cast(arc?.npc==='zhuge'?'zhaoyun':'zhuge'):npc}
export function actor(parent,profile,height=2.2){
 const root=new T.Group(),sprite=new T.Sprite(new T.SpriteMaterial({color:0xffffff,transparent:true,depthWrite:false,alphaTest:.015}));parent.add(root);root.add(sprite)
 const ground=new T.CircleGeometry(.46,24),shade=new T.MeshBasicMaterial({color:0x101b2b,transparent:true,opacity:.38,depthWrite:false}),shadow=new T.Mesh(ground,shade);shadow.rotation.x=-Math.PI/2;shadow.position.y=.045;root.add(shadow)
 const fallbackGeo=new T.CapsuleGeometry(.26,.72,4,8),fallbackMat=new T.MeshStandardMaterial({color:profile.color||0x78d7d2}),fallback=new T.Mesh(fallbackGeo,fallbackMat);fallback.position.y=height*.36;root.add(fallback)
 const maps={},ratio={},facing=new T.Vector3(0,0,1),loader=new T.TextureLoader();let closed=false,last='',bob=0
 sprite.visible=false
 for(const [k,url] of [['front',profile.front],['back',profile.back]]){
  if(!url)continue
  const tex=loader.load(url,t=>{if(closed)return;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;ratio[k]=t.image.width/Math.max(1,t.image.height);maps[k]=t},undefined,()=>{})
  maps[k+'Pending']=tex
 }
 function update(camera,move=null,ms=0){
  if(move&&move.lengthSq()>.00001)facing.copy(move).setY(0).normalize()
  const p=new T.Vector3();root.getWorldPosition(p);const direction=new T.Vector3().subVectors(camera.position,p).setY(0).normalize()
  const want=direction.dot(facing)<-.13?'back':'front',k=maps[want]?want:maps.front?'front':maps.back?'back':''
  if(k){if(k!==last){last=k;sprite.material.map=maps[k];sprite.material.needsUpdate=true;sprite.scale.set(height*(ratio[k]||.67),height,1)}sprite.visible=true;fallback.visible=false}
  const walking=move&&move.lengthSq()>.0001
  bob=walking?Math.sin(ms*.018)*.075:Math.sin(ms*.002)*.015
  sprite.position.y=height/2+.04+bob;sprite.material.rotation=walking?Math.sin(ms*.014)*.045:0
  fallback.position.y=height*.36+bob
 }
 function close(){if(closed)return;closed=true;root.removeFromParent();sprite.material.dispose();ground.dispose();shade.dispose();fallbackGeo.dispose();fallbackMat.dispose();for(const t of new Set(Object.values(maps)))t.dispose()}
 return{root,update,close,profile}
}
