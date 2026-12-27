// 两台设备共用房主的坐标与命中判定。重发输入不会重复消耗或补给。
export const pillars=[[-4,-3],[4,3],[-4,3],[4,-3]]
export function pilot(x){
  return {x,z:0,hp:100,fuel:0,ammo:0,seq:0,shots:0,hits:0,right:0}
}
export const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
export function range(a,b){
  const d=distance(a,b)
  if(d>9)return '距离太远'
  for(const [x,z] of pillars){
    const t=Math.max(0,Math.min(1,((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/(d*d||1)))
    if(Math.hypot(x-a.x-t*(b.x-a.x),z-a.z-t*(b.z-a.z))<1)return '被掩体挡住'
  }
  return ''
}
export function step(a,b,input,dt){
  if(!a.hp||!b.hp)return
  if(input.seq===a.seq+1){
    a.seq++
    if(input.action==='move'&&!a.fuel){a.fuel=6;a.right++}
    if(input.action==='arm'&&!a.ammo){a.ammo=1;a.right++}
    if(input.action==='fire'&&a.ammo&&!range(a,b)){
      a.ammo=0;a.shots++;b.hp=Math.max(0,b.hp-25)
    }
  }
  let {x,z}=input
  if(!a.fuel||!Number.isFinite(x)||!Number.isFinite(z)||!(x||z))return
  const seconds=Math.min(a.fuel,.1,dt),scale=seconds*4/Math.max(1,Math.hypot(x,z))
  for(const [k,v,edge] of [['x',x,9],['z',z,7]]){
    const before=a[k]
    a[k]=Math.max(-edge,Math.min(edge,before+v*scale))
    if(distance(a,b)<1.4||pillars.some(([u,w])=>Math.hypot(a.x-u,a.z-w)<1.6))a[k]=before
  }
  a.fuel=Math.max(0,a.fuel-seconds)
}
