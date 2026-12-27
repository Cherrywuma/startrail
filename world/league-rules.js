// 角色、外观和武器样式只改变外观，跨年级比赛不加伤害。
export const options=[
  [['林川',0],['夏宁',8],['阿洛',25],['陆遥',50],['罗曼',90],['星澜',150]],
  [['海军蓝',0,0x275784],['落日橙',5,0xe26132],['森林迷彩',16,0x4d7554],['极地雪',30,0xdbe6eb],['沙漠金',55,0xc8a565],['霓虹紫',80,0x914dda],['赤焰',120,0xc42244],['曜石黑',180,0x242836]],
  [['巡逻步枪',0],['光轨步枪',12],['星环发射器',40],['风暴重炮',100]]
]
export function progress(save){
  const n=Object.values(save.days||{}).reduce((a,v)=>a+v.ok,0)
  const recent=Object.values(save.sk||{}).map(v=>v.r||'').join('')
  const good=recent.split('1').length-1
  const high=Math.max(save.uniformBest||0,recent.length>=5&&good>=.8*recent.length?n:0)
  return {n,high,rate:recent.length?Math.floor(good*100/recent.length):0,missing:Math.max(0,5-recent.length)}
}
export function outfit(save){
  const {high}=progress(save)
  return options.map((list,k)=>list.findIndex((v,i)=>i===save.outfit?.[k]&&v[1]<=high)).map(i=>Math.max(i,0))
}
export const themes=[
 ['钟楼密室',0x30263c,0xfcb753,'齿轮'],['星舰甲板',0x10243c,0x58eeff,'卫星'],
 ['熔岩谷',0x441e21,0xff652e,'熔岩'],['孤岛遗迹',0x124c52,0xa0fc95,'风暴'],
 ['烽火城楼',0x562630,0xffcf6a,'火球'],['冰晶迷宫',0x24497a,0xa3efff,'冰球'],
 ['极速赛道',0x322955,0xff64db,'赛车'],['远古森林',0x194135,0xa0ef54,'滚石'],
 ['未来都市',0x1a2452,0x00e7e7,'无人机'],['沉船宝库',0x13364d,0xffcc6d,'水雷'],
 ['异星基地',0x322153,0xb991ff,'陨石'],['竹林道场',0x163940,0xa1f4c6,'飞轮']
]
const districts=['北门','双桥','回廊','中央庭','东塔','西港','环道','断崖','暗巷','终点站']
export const objectives=['抢宝箱','夺旗回营','穿越三道门','占领信标']
export const guide=['跑进金环夺宝，宝箱会转移。','取到金旗后，带回蓝色出生点。','按顺序穿过三道金门。','独自站在金环里，每三秒得分。']
export function layout(id){
  const t=Math.floor(id/10),v=id%10,theme=themes[t],mode=(t+v)%4
  const obstacles=[]
  for(let j=0;j<4;j++){
    const x=(j%2?1:-1)*(2.6+((v+2*j)%5)*.63)
    const z=(j<2?1:-1)*(2.35+((v+t+j)%4)*.66)
    obstacles.push({x,z})
  }
  if(v>=5)obstacles.push({x:0,z:3},{x:0,z:-3})
  return {id,theme,mode,obstacles,name:theme[0]+' · '+districts[v],speed:.36+.035*v}
}
export function chooseMaps(seed,stage){
  let n=0
  for(const c of seed)n=(n*31+c.charCodeAt(0))>>>0
  return [0,1,2].map(i=>((n+stage*3+i)%themes.length)*10+((n>>>4)+stage*3+i*7)%10)
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const base=i=>({x:i?8:-8,z:0})
const goals=[[0,0],[0,6],[0,-6],[7,6],[-7,-6],[7,-6],[-7,6]]
export const target=(s,i)=>{
  const p=s.p[i],mode=layout(s.map).mode
  if(mode===1&&s.flag===i)return base(i)
  const [x,z]=goals[mode===2?[1,2,i?4:3][p.gate]:s.goal]
  return {x,z}
}
export function hazard(s){
  const a=s.elapsed*layout(s.map).speed
  return {x:7.7*Math.cos(a),z:5.6*Math.sin(a*(s.map%3+1))}
}
export function shot(s,i){
  const a=s.p[i],b=s.p[1-i],d=dist(a,b)
  if(!a.ammo)return '请先答题装弹'
  if(a.jam>0)return '武器受干扰'
  if(b.protect||b.readShield||b.hidden)return '对方受保护'
  if(d>11)return '靠近到 11 米内'
  for(const h of layout(s.map).obstacles){
    const f=Math.max(0,Math.min(1,((h.x-a.x)*(b.x-a.x)+(h.z-a.z)*(b.z-a.z))/(d*d||1)))
    if(dist(h,{x:a.x+f*(b.x-a.x),z:a.z+f*(b.z-a.z)})<1)return '掩体阻挡'
  }
  return ''
}
export const prizes=['雷霆炮','冰冻弹','反弹盾','隐身衣','满血药剂','瞬移装置','武器干扰器','时间沙漏','复活石','能量吸收器']
export const rewardInfo=['下一发伤害 40','对方停步 3 秒','反弹下一次枪击','隐身 5 秒','恢复全部生命','传送到目标附近','对方停火 5 秒','下次抢答多 5 秒','倒下后原地复活','吸取对方 20 点生命']
function damage(s,i,n){
  const p=s.p[i]
  p.hp-=n
  if(p.hp>0)return
  p.hp=100;p.protect=4;p.down++
  if(!p.life){
    Object.assign(p,base(i));p.fuel=0;p.ammo=0
    if(s.flag===i)s.flag=-1
  }
  p.life=false
}
function award(s,i,r){
  const a=s.p[i],b=s.p[1-i]
  a.fast++;a.score+=6;a.ammo=Math.min(4,a.ammo+1)
  switch(r){
    case 0:a.heavy=true;break
    case 1:b.freeze=3;break
    case 2:a.reflect=true;break
    case 3:a.hidden=5;break
    case 4:a.hp=100;break
    case 5:Object.assign(a,target(s,i));a.fuel+=2;break
    case 6:b.jam=5;break
    case 7:a.extra=5;break
    case 8:a.life=true;break
    case 9:a.hp=Math.min(100,a.hp+20);damage(s,1-i,20);break
  }
}
export function createMatch(seed){
  const s={seed,stage:0,mode:'vote',clock:12,elapsed:0,map:0,round:0,goal:0,flag:-1,
    p:[0,1].map(i=>({...base(i),hp:100,score:0,right:0,tries:0,seq:0,fast:0,combo:0,shots:0,down:0,
      ammo:0,fuel:0,protect:0,shield:0,freeze:0,jam:0,hidden:0,extra:0,gate:0,hold:0,prize:-1}))}
  return s
}
function move(s,a,b,u,dt,map){
  if(a.freeze||!a.fuel||u.busy)return
  const x=Number.isFinite(u.x)?u.x:0,z=Number.isFinite(u.z)?u.z:0
  if(!x&&!z)return
  const used=Math.min(dt,a.fuel),scale=used*4.2/Math.max(1,Math.hypot(x,z))
  for(const [axis,d,edge] of [['x',x,9.5],['z',z,7.5]]){
    const old=a[axis]
    a[axis]=Math.min(edge,Math.max(-edge,old+d*scale))
    if(dist(a,b)<.85||map.obstacles.some(h=>dist(a,h)<1.35))a[axis]=old
  }
  a.fuel=Math.max(0,a.fuel-used)
}
function command(s,i,u){
  const a=s.p[i],b=s.p[1-i]
  if(u.seq!==a.seq+1)return
  a.seq++
  if(u.cmd==='fire'){
    if(shot(s,i)||u.busy)return
    a.shots++;a.ammo--;a.hidden=0
    const dmg=a.heavy?40:22
    a.heavy=false
    if(b.reflect){b.reflect=false;damage(s,i,dmg)}
    else if(b.shield)b.shield=0
    else{damage(s,1-i,dmg);a.score+=4}
    return
  }
  if(!['move','load','guard','miss'].includes(u.cmd))return
  a.tries++
  if(u.cmd==='miss'){a.combo=0;return}
  a.right++;a.score+=10;a.combo++;a.hp=Math.min(100,a.hp+8)
  if(!b.protect&&!b.readShield&&!b.shield)damage(s,1-i,5)
  if(u.cmd==='move')a.fuel=Math.min(24,a.fuel+8)
  if(u.cmd==='load')a.ammo=Math.min(4,a.ammo+1)
  if(u.cmd==='guard'||a.combo%2===0)a.shield=12
  if(a.combo%3===0)a.heavy=true
}
export function advance(s,inputs,dt,q){
  if(s.mode==='end'||inputs.some(u=>u.paused))return
  dt=Math.max(0,Math.min(dt,.25))
  if(s.mode==='vote'){
    s.clock-=dt
    const votes=inputs.map(u=>u.stage===s.stage&&[0,1,2].includes(u.vote)?u.vote:-1)
    if(votes.includes(-1)&&s.clock>0)return
    const k=votes[(s.seed.charCodeAt(s.seed.length-2)+s.stage)%2]
    s.map=chooseMaps(s.seed,s.stage)[k>=0?k:Math.max(0,...votes)]
    Object.assign(s,{elapsed:0,mode:'play',flag:-1,goal:0})
    s.p.forEach((a,i)=>Object.assign(a,base(i),{gate:0,hold:0,protect:3}))
    return
  }
  if(s.mode==='rush'){
    s.clock+=dt
    for(const [i,u] of inputs.entries()){
      const a=s.p[i],cap=15+a.extra
      if(a.pick!==null)continue
      if(u.round===s.round&&Number.isInteger(u.pick)&&u.pick>=0&&u.pick<3&&Number.isFinite(u.ms)&&u.ms>=0&&u.ms<=cap*1000){
        a.pick=u.pick;a.ms=u.ms
      }else if(s.clock>cap+1)a.pick=-1
    }
    if(s.p.some(a=>a.pick===null))return
    s.p.forEach(a=>{a.extra=0;a.prize=-1;a.correct=q.options[a.pick]===q.answer;if(a.correct)a.score+=8})
    const [a,b]=s.p
    s.p.forEach((p,i)=>{
      if(p.correct&&(!s.p[1-i].correct||p.ms+200<=s.p[1-i].ms||Math.abs(a.ms-b.ms)<200)){
        p.prize=(s.seed.charCodeAt(s.seed.length-1)+s.round*3)%10
        award(s,i,p.prize)
      }
    })
    s.mode='reveal';s.clock=5;return
  }
  if(s.mode==='reveal'){
    s.clock-=dt
    if(s.clock<=0){s.mode='play';s.round++}
    return
  }
  const map=layout(s.map)
  s.elapsed+=dt
  for(const [i,p] of s.p.entries()){
    for(const k of ['protect','shield','freeze','jam','hidden','hurt'])p[k]=Math.max(0,(p[k]||0)-dt)
    p.readShield=inputs[i].busy?(p.reading?Math.max(0,p.readShield-dt):12):0
    p.reading=!!inputs[i].busy
  }
  for(const [i,a] of s.p.entries()){
    const b=s.p[1-i],u=inputs[i]
    command(s,i,u);move(s,a,b,u,dt,map)
    if(!u.busy&&!a.hurt&&!a.protect&&!a.shield&&dist(a,hazard(s))<1.15){
      damage(s,i,12);a.hurt=3
    }
    if(!a.right||u.busy||dist(a,target(s,i))>1.18){a.hold=0;continue}
    if(map.mode===1){
      if(s.flag<0)s.flag=i
      else if(s.flag===i){s.flag=-1;a.score+=22;s.goal=(s.goal+1)%3}
    }else if(map.mode===2){
      a.gate=(a.gate+1)%3;a.score+=a.gate?4:16
    }else if(map.mode===3){
      if(dist(b,target(s,i))>1.18&&(a.hold+=dt)>=3){a.score+=5;s.goal=(s.goal+1)%7;a.hold=0}
    }else{a.score+=9;s.goal=(s.goal+1)%7}
  }
  if(s.round<s.stage*3+3&&s.elapsed>=70+90*(s.round%3)){
    s.mode='rush';s.clock=0;s.p.forEach(p=>{p.pick=null;p.ms=0})
  }else if(s.elapsed>=300){
    if(s.stage===2)s.mode='end'
    else{s.stage++;s.clock=12;s.mode='vote'}
  }
}
export function verdict(s,i){
  const [a,b]=[s.p[i],s.p[1-i]]
  if(a.right<15&&b.right<15)return '双方未达标 · 本局练习'
  if(a.right<15)return '未达标 · 再练一次'
  if(b.right<15)return '达标获胜'
  const diff=a.score-b.score||a.right-b.right||a.fast-b.fast
  return diff>0?'本场获胜':diff<0?'再接再厉':'平分秋色'
}
