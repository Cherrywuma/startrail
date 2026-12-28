// 角色、外观和武器样式只改变外观，跨年级比赛不加伤害。
export const options=[
  [['赵云',0,'男将','常山银枪'],['月华剑仙',8,'女将','冰剑流云'],['周瑜',25,'男将','江东都督'],['赤羽战姬',50,'女将','凤翼火枪'],['诸葛亮',90,'男将','卧龙星师'],['青岚弓仙',150,'女将','翠岚神弓']],
  [['原色星辉',0,0x58c8ff],['赤壁朱焰',5,0xe04838],['青龙翠岚',16,0x36c48a],['白马银芒',30,0xe6f2ff],['鎏金锦华',55,0xf2be4a],['紫微星河',80,0xa86aff],['凤羽绯霞',120,0xff5a8a],['玄武墨渊',180,0x4a6aa8]],
  [['亮银灵弩',0],['青釭星剑',12],['朱雀羽扇',40],['龙胆神枪',100]]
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
const skies=[['晨曦','dawn'],['金秋','gold'],['雪关','winter'],['暮色','sunset'],['月夜','night'],['晴昼','day']]
export const objectives=['抢宝箱','夺旗回营','穿越三道门','占领信标']
export const guide=['跑进金环夺宝，宝箱会转移。','取到金旗后，带回出生点。','按顺序穿过三道金门。','独自站在金环里，每三秒得分。']
export function layout(id){
  const [title,m]=skies[id%6],mode=Math.floor(id/6)%4
  const side=id%2?1:-1
  const obstacles=[-17,-4,4,17].map((z,j)=>({z,x:1.68*side*(j%2?-1:1)}))
  return {id,name:'长城 · '+title,mode,obstacles,theme:[title,0,0xeab460,'流火'],speed:.41,
    zone:{k:'wall',m,v:m==='winter'?'snow':undefined,s:37+id}}
}
export function chooseMaps(seed,stage){
  let n=0
  for(const c of seed)n=(n*31+c.charCodeAt(0))>>>0
  return [0,1,2].map(i=>(n+2*stage+i)%6+6*((stage+i)%4))
}
// Two stepped platforms inside the watchtowers. Both devices use the same elevation.
export function rise(x,z){
  const d=Math.min(Math.abs(z-13),Math.abs(z+14))
  return Math.max(0,Math.min(10,Math.ceil((6-d)*2)))*.16
}
export function floorAt(x,z){
  const u=z-38
  return Math.sin(u*.085+.6)*1.5+Math.sin(u*.037)*2.4+rise(x,z)
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const base=i=>({x:0,z:i?-21:21})
const goals=[[0,0],[0,13],[0,-14],[0,-20],[0,20],[0,-8],[0,8]]
export const target=(s,i)=>{
  const p=s.p[i],mode=layout(s.map).mode
  if(mode===1&&s.flag===i)return base(i)
  const [x,z]=goals[mode===2?[1,2,i?4:3][p.gate]:s.goal]
  return {x,z}
}
export function hazard(s){
  const a=s.elapsed*layout(s.map).speed
  return {x:2.3*Math.cos(a),z:19*Math.sin(a*(s.map%3+1))}
}
export function shot(s,i){
  const a=s.p[i],b=s.p[1-i],d=dist(a,b)
  if(a.evade)return '闪避中'
  if(b.evade)return '对方闪避中'
  if(!a.ammo)return '请先答题装弹'
  if(a.jam>0)return '武器受干扰'
  if(b.protect||b.readShield||b.hidden)return '对方受保护'
  if(d>18)return '靠近到 18 米内'
  const y0=floorAt(a.x,a.z)+1.45,y1=floorAt(b.x,b.z)+1.45
  for(let j=1;j<d*3;j++){
    const t=j/(d*3)
    if(floorAt(0,a.z+t*(b.z-a.z))>y0+t*(y1-y0))return '台阶遮挡'
  }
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
  p.evade=0;p.hp=100;p.protect=4;p.down++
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
  if(a.freeze||u.busy)return
  const dash=a.evade>0
  const x=dash?a.dx:Number.isFinite(u.x)?u.x:0
  const z=dash?a.dz:Number.isFinite(u.z)?u.z:0
  if(!x&&!z)return
  const used=dash?0:Math.min(dt,a.fuel)
  const travel=dash?Math.min(a.evade,dt)*8:(dt+used)*2.9
  // Substeps preserve wall, crate and player collision even on a delayed frame.
  const n=Math.ceil(travel/.15)
  if(!n)return
  const scale=travel/(n*Math.max(1,Math.hypot(x,z)))
  for(let k=0;k<n;k++)for(const [axis,d,edge] of [['x',x,2.55],['z',z,23]]){
    const old=a[axis]
    a[axis]=Math.min(edge,Math.max(-edge,old+d*scale))
    if(dist(a,b)<.85||map.obstacles.some(h=>dist(a,h)<1.25))a[axis]=old
  }
  a.fuel=Math.max(0,a.fuel-used)
}
function dodge(a,u){
  if(u.cmd!=='dodge'||u.seq!==a.seq+1)return
  a.seq++
  if(a.fuel<2||a.cool||a.freeze||u.busy)return
  if(!Number.isFinite(u.dx)||!Number.isFinite(u.dz))return
  const len=Math.hypot(u.dx,u.dz)
  if(!Number.isFinite(len)||len<.01)return
  a.dx=u.dx/len;a.dz=u.dz/len
  a.fuel-=2;a.evade=.3;a.cool=3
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
    a.impact=b.reflect?'反弹':b.shield?'破盾':'命中'
    a.impactX=b.x;a.impactZ=b.z
    if(b.reflect){b.reflect=false;damage(s,i,dmg)}
    else if(b.shield)b.shield=0
    else{damage(s,1-i,dmg);a.score+=4}
    return
  }
  if(!['move','load','guard','miss'].includes(u.cmd))return
  a.tries++
  if(u.cmd==='miss'){a.combo=0;return}
  a.right++;a.score+=10;a.combo++;a.hp=Math.min(100,a.hp+8)
  if(!s.training&&!b.protect&&!b.readShield&&!b.shield)damage(s,1-i,5)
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
    s.p.forEach((a,i)=>Object.assign(a,base(i),{gate:0,hold:0,protect:3,evade:0,cool:0}))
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
    for(const k of ['protect','shield','freeze','jam','hidden','hurt','cool'])p[k]=Math.max(0,(p[k]||0)-dt)
    p.readShield=inputs[i].busy?(p.reading?Math.max(0,p.readShield-dt):12):0
    p.reading=!!inputs[i].busy
  }
  // Resolve both evasions before either shot, independent of who hosts.
  for(const [i,a] of s.p.entries())if(!s.training||!i)dodge(a,inputs[i])
  for(const [i,a] of s.p.entries()){
    const b=s.p[1-i],u=inputs[i]
    if(s.training&&i===1)continue
    command(s,i,u);move(s,a,b,u,dt,map)
    if(!a.evade&&!u.busy&&!a.hurt&&!a.protect&&!a.shield&&dist(a,hazard(s))<1.15){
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
    }else{
      if(s.training){if(!a.ammo)continue;a.ammo--;a.chests=(a.chests||0)+1}
      a.score+=9;s.goal=(s.goal+1)%7}
  }
  for(const a of s.p)a.evade=Math.max(0,(a.evade||0)-dt)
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
