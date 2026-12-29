import {terrain} from './learning-terrain.js?v=learn4'
import {actor} from './learning-character.js?v=learn4'
import {cast} from './learning-story.js?v=learn4'
import {marker,logProp,jewel,safeFlag,label,disposeStoryProp,human} from './hailibu-scene.js?v=hai1'
import {bonus,claim,crosses,leaders,advance} from './jianghan-rules.js?v=jh1'
import {names} from './jianghan-orders.js?v=jh1'
import {isResting} from './rest.js'
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const count=mask=>[1,2,4].filter(bit=>mask&bit).length
const brief={
 探:'到三处烽台，面向灯柱观察',集:'收齐三枚晶石，顺序不限',救:'靠近被困百姓，带他们回营',
 护:'护送粮官前行，走太远他会停下',旗:'夺旗后带回营地，路上当心伏兵',宝:'取双钥，入宝库后运回营地',
 机:'按军令顺序踏亮三座机关',守:'守在战旗下，击退威胁旗台的敌人'
}
const ordersOfPads=[[1,0,2],[2,0,1],[0,2,1],[1,2,0],[2,1,0],[0,1,2]]
export function battlefield(ctx,s){
 const {W,P,S,music,plan,arc,save,foes}=ctx,T=W.THREE
 const hud=document.createElement('div')
 hud.id='haiHud';hud.className='jh-field'
 hud.innerHTML='<div class="hai-chapters"><b id="jhAct"></b></div><section class="hai-quest"><b id="jhAim"></b><span id="jhInfo"></span><div class="hai-tools"><button id="jhVoice">重听</button><button id="jhMute">语音开</button><button id="jhPlan">军情</button></div></section><button id="haiAction">查军令</button><button id="jhSkill"></button><div id="jhCrates" hidden></div>'
 document.querySelector('#hud').append(hud)
 const $=k=>hud.querySelector('#'+k),action=$('haiAction'),skill=$('jhSkill')
 let landscape,crates=[],banners=[],armed=true,fieldBonus=false,group,ally,people=[],props=[],logs=[],points=[],camp,seal,pin,kind,order,perm,goal,flag,busy=false,line='',prev=3,time=0,cool=0,aid=0,speed=0,wait=0,hold=0,spawned=0,ambush=false,integrity=100,seq=0
 const at=(z,k=0)=>{
  const x=W.pathX(z)+k*W.wide()
  return new T.Vector3(x,W.height(x,z),z)
 }
 function set(obj,v){obj.position.copy(v);return obj}
 function show(text){line=text;$('jhAim').textContent=text;music.speak(text)}
 function effect(p,c=0xffdd79){S.get();ctx.FX.ring(p.clone(),c,3,.6)}
 function updateGoal(){
  if(s.leg===3){goal=camp;show(!s.order?'核对军令，完成复测':'回营提交战报');return}
  let targets=points.filter((_,j)=>!(s.mask&(1<<j)))
  switch(kind){
   case '机':goal=points[perm[s.leg]];show('踏阵顺序 '+perm.map(i=>i+1).join('、')+'，现在去 '+(perm[s.leg]+1)+' 号');break
   case '守':goal=points[1];show(crates.length&&s.dock!==27?'到军旗边搭货台，按正面图装最多的箱子':'保护军旗，守住三波攻势');break
   case '旗':goal=s.leg?camp:points[2];show(s.leg?'带旗回营，避开拦截':'穿过防线，夺取红旗');break
   case '宝':goal=s.leg===2?camp:s.leg===1?points[2]:targets.find(v=>v!==points[2]);show(['找齐两把钥匙','取走宝库晶石','把晶石送回大营'][s.leg]);break
   case '救':goal=s.leg===2?camp:points[s.leg];show(['找到第一位村民','带上第二位村民','两位村民都要回到营地'][s.leg]);break
   case '护':goal=points[s.leg];show('沿途护送粮官至第 '+(s.leg+1)+' 座驿站');break
   default:goal=targets.sort((a,b)=>dist(a,P)-dist(b,P))[0];show(brief[kind]+'，'+count(s.mask)+' / 3')
  }
 }
 function summon(z,n){
  for(let j=0;j<n;j++){
   const f=ctx.spawn((j+s.stage)%2?'wolf':'golem',(j%2?1:-1)*(1+j*.25),P.z-z+j,ctx.young?.62:.93)
   f.jh=true
  }
 }
 function checkpoint(){
  if(s.leg===3)return camp
  if(kind==='救'||kind==='护')return s.leg?points[s.leg-1]:camp
  if(kind==='守'&&s.leg)return at(-26)
  if(kind==='旗'&&s.leg)return points[2]
  if(kind==='宝'&&s.leg===2)return points[2]
  if(s.mask&&s.last!=null&&(s.mask&(1<<s.last)))return points[s.last]
  if(s.mask){const k=[2,1,0].find(j=>s.mask&(1<<j));return points[k]}
  return camp
 }
 function reset(){
  const p=checkpoint();Object.assign(P,{x:p.x,y:p.y,z:p.z,yaw:s.leg&&['旗','救','宝'].includes(kind)&&goal===camp?Math.PI:0,hp:P.max,inv:4,jumpY:0,jumpVy:0,dash:0,slideT:0,lunge:null})
  integrity=100;ctx.clearShots();prev=P.z;speed=0;hold=0
  for(const a of people)if(a.follow)a.root.position.copy(p)
  for(const f of foes())if(dist(f.g.position,P)<5)f.froze=4
  ctx.hud();ctx.toast('退回最近检查点，已获物资和军令保留')
 }
 function placeActors(){
  ally=actor(group,cast(s.ally),1.96);ally.root.position.copy(camp)
  const tag=label(cast(s.ally).name);ally.root.add(tag);tag.position.y=2.2
  ally.tag=tag
  if(kind==='救'||kind==='护')for(let j=0;j<(kind==='救'?2:1);j++){
   const a=human(group,j?'elder':'farmer',1.79)
   a.follow=kind==='护'||s.leg>j
   set(a.root,a.follow?checkpoint():points[j]);people.push(a)
  }
 }
 function enter(i){
  busy=false;hud.hidden=false;seq++;cool=0;hold=0;speed=0;wait=0;time=0;spawned=0;aid=2;ambush=false;integrity=100
  group=new T.Group();W.scene.add(group)
  order=plan[i];kind=order.kind;perm=ordersOfPads[(ctx.unit+i)%6]
  const flank=(ctx.unit+i)%2?1:-1
  camp=at(1);points=[at(-16-ctx.unit%5,-.62*flank),at(-31-i,.42*flank),at(-52-ctx.unit%4,-.37*flank)]
  const district=new T.Group()
  group.add(district)
  landscape=terrain(district,arc,{compact:true})
  district.children[0].children.forEach((landmark,j)=>{
   const pos=at(-13-j*13,(j%2?1:-1)*1.1)
   landmark.position.copy(pos)
  })
  set(safeFlag(group,'江汉营',0x4cebc8),camp)
  seal=set(logProp(group,W.wide()*.68),at(-10,-.28));seal.scale.y=2.2;seal.visible=!s.order
  armed=true;fieldBonus=s.order
  if(!s.order){
   const pair=Math.random()<.5?[order.yes,order.no]:[order.no,order.yes]
   banners=pair.map((text,j)=>{
    const pos=at(-6,j?.29:-.62),flag=set(safeFlag(group,j?'乙':'甲',0x61c2ff),pos)
    const ring=new T.Mesh(new T.RingGeometry(.65,.78,28),new T.MeshBasicMaterial({color:0xa2e8ff,side:T.DoubleSide}))
    ring.rotation.x=-Math.PI/2;ring.position.y=.075;flag.add(ring)
    return {pos,text,flag}
   })
  }
  set(safeFlag(group,'山道',0xfdc840),at(-10,.82))
  for(const [j,z] of [-24,-43].entries()){
   const side=(ctx.unit+i+j)%2?1:-1,half=W.wide()*.58
   const item=set(logProp(group,half),at(z,.38*side))
   logs.push({item,half,z})
  }
  points.forEach((p,j)=>{
   const used=kind==='守'?j===1:kind==='旗'?j===2:kind==='救'?j!==2:true
   if(!used)return
   const text=({机:'阵眼',守:'军旗',护:'粮站',救:'居民',探:'烽台',旗:'敌旗',宝:j===2?'宝库':'钥匙',集:'物资'})[kind]
   const obj=set(safeFlag(group,text+(j+1),kind==='旗'?0xff5e45:0xf6be44),p)
   obj.visible=!(s.mask&(1<<j))
   if(kind==='集'||kind==='宝'){const gem=jewel(obj);gem.root.position.x=-.43;props.push(gem)}
   if(kind==='机'){const pad=new T.Mesh(new T.CylinderGeometry(1.35,1.35,.13,20),new T.MeshStandardMaterial({color:0x43aecc}));obj.add(pad)}
   if(kind==='旗')flag=obj
   p.obj=obj
  })
  if(kind==='旗'&&s.leg)flag.visible=false
  if(arc.id==='mechanical-harbor'&&i===2)buildDock()
  pin=marker(group)
  placeActors()
  $('jhAct').textContent=(i+1)+'/3 · '+names[kind]+' · '+ctx.title(i).split('·')[0]
  updateGoal();resetPosition()
  if(s.leg<3&&kind!=='守')summon(Math.min(-15,P.z-10),s.order?1:2)
  ctx.toast(arc.beats[i]||arc.goal,arc.title)
  save()
 }
 function resetPosition(){
  const p=checkpoint()
  P.x=p.x;P.z=p.z;P.y=p.y;P.yaw=goal===camp&&P.z<0?Math.PI:0;prev=P.z
 }
 function clearStage(){
  seq++;hud.hidden=true;landscape?.close();landscape=null;crates=[];$('jhCrates').hidden=true
  if(ally){disposeStoryProp(ally.tag);ally.close();ally=null}
  people.forEach(a=>a.close());people=[];props=[];logs=[];points=[]
  if(group)disposeStoryProp(group)
  group=null;flag=null;banners=[]
 }
 function move(a,to,dt,pace,padding,limit=100){
  const v=a.root.position,d=dist(v,to),step=new T.Vector3()
  if(d>padding&&d<limit){
   step.set(to.x-v.x,0,to.z-v.z).normalize().multiplyScalar(Math.min(pace*dt,d-padding))
   v.add(step);v.y=W.height(v.x,v.z)
  }
  a.update(W.camera,step,time*1000)
 }
 function assist(dt){
  const to=at(P.z+1.3,-.6);move(ally,to,dt,7,.4)
  for(const [j,a] of people.entries()){
   if(a.follow)move(a,P,dt,(kind==='救'?3:2.35)*(fieldBonus?1.45:1),1+j*.58,10)
   else a.update(W.camera,null,time*1000)
  }
  aid-=dt;if(aid>0)return
  const f=foes().find(f=>dist(f.g.position,P)<(s.ally==='zhouyu'?13:4))
  if(s.ally==='zhuge'){
   if(P.hp>=P.max)return
   P.hp=Math.min(P.max,P.hp+12);ctx.hud();aid=8
  }else if(f){ctx.damage(f,s.ally==='zhaoyun'?28:13,0x9fdbff);aid=3}
 }
 function castSkill(){
  if(!ctx.playing()||busy||isResting()||cool>0)return
  const b=bonus(s.leader);cool=s.order?15:23
  if(b.speed){speed=6;P.inv=Math.max(P.inv,b.inv)}
  for(const f of foes()){
   if(b.freeze)f.froze=b.freeze
   if(b.fire&&dist(f.g.position,P)<b.range){f.burn=b.fire;ctx.damage(f,b.damage,0xff9953)}
  }
  effect(new T.Vector3(P.x,P.y,P.z),cast(s.leader).color)
 }
 function reached(j){
  if(s.mask&(1<<j))return
  if(kind==='机'&&perm[s.leg]!==j){ctx.toast('机关没有响应，先去 '+(perm[s.leg]+1)+' 号');wait=2;return}
  if(kind==='宝'&&s.leg===0&&j===2){ctx.toast('还需要两把钥匙');wait=2;return}
  if(kind==='救'&&s.leg!==j)return
  if(kind==='护'&&(j!==s.leg||dist(people[0].root.position,points[j])>3.1))return
  if(kind==='旗'&&j!==2)return
  if(kind==='救')people[j].follow=true
  if(fieldBonus){
   if(kind==='旗')P.inv=Math.max(P.inv,6)
   if(kind==='集'){P.hp=Math.min(P.max,P.hp+20);ctx.hud()}
   if(kind==='机')for(const f of foes())f.froze=4
   if(kind==='宝'&&j===2){ctx.clearShots();P.inv=Math.max(P.inv,4)}
  }
  claim(s,j)
  if(kind==='宝')s.leg=s.mask===7?2:s.mask===3?1:0
  else if(kind==='旗')s.leg=1
  else if(kind!=='集'&&kind!=='探')s.leg=count(s.mask)
  points[j].obj.visible=false;effect(points[j]);save();hold=0;updateGoal()
  if(s.leg<3&&s.leg>0&&kind!=='探')summon(goal===camp?P.z+9:P.z-8,1)
 }
 // 俯视两排三列；每列从前面看只露出最高那摞。
 function buildDock(){
  const control=$('jhCrates')
  control.innerHTML='<b>补满货台 · 正面须为 2、2、1 层</b><small>点格叠放或撤下，金色为第二层</small><div></div><span></span>'
  const tray=control.querySelector('div')
  function paint(){
   const heights=crates.map(c=>c.upper.visible?2:1)
   const front=heights.slice(0,3).map((v,j)=>Math.max(v,heights[j+3]))
   const over=front[2]>1
   control.querySelector('span').textContent='正面 '+front.join('、')+' · '+heights.reduce((a,b)=>a+b,0)+' 箱 · '+(over?'右列太高':s.dock===27?'装载完成':'找出还能叠的格子')
   crates.forEach(({button},j)=>button.textContent=(j<3?'后':'前')+' · '+heights[j])
  }
  for(let j=0;j<6;j++){
   const box=new T.Group();group.add(box)
   const x=W.pathX(-36)+(j%3-1)*.94,z=-36+Math.floor(j/3)*.94
   box.position.set(x,W.height(x,z),z)
   const layer=(y,color)=>{
    const mesh=new T.Mesh(new T.BoxGeometry(.88,.86,.88),new T.MeshStandardMaterial({color}))
    mesh.position.y=y;box.add(mesh);return mesh
   }
   layer(.45,0x267ba2)
   const upper=layer(1.35,0xf3b03a),button=document.createElement('button')
   upper.visible=!!(s.dock&(1<<j));tray.append(button)
   crates.push({button,upper})
   button.onclick=()=>{
    if(!ctx.playing()||isResting()||busy||s.dock===27)return
    s.dock^=1<<j;upper.visible=!upper.visible;paint();save()
    if(s.dock===27){control.hidden=true;effect(goal);show('货台已满，守住三波攻势')}
   }
  }
  paint()
 }
 function defense(dt){
  if(crates.length&&s.dock!==27){
   $('jhCrates').hidden=dist(P,goal)>5
   if(!$('jhCrates').hidden)$('jhAim').textContent='先搭货台，再守军旗'
   return
  }
  const inside=dist(P,goal)<4
  if(!inside&&!spawned)return
  if(!spawned){summon(goal.z-9,2+s.leg);spawned=1;hold=0}
  const contested=foes().some(f=>dist(f.g.position,goal)<4)
  if(contested||!inside)integrity-=dt*(s.order?2:4)
  if(integrity<=0){reset();ctx.toast('旗台失守，重整本波防线');return}
  if(!inside)return
  hold=Math.max(0,hold+dt*(contested?-.35:1))
  if(hold>=12&&foes().length===0){
   s.leg++;integrity=100;spawned=0;hold=0;effect(goal);save();updateGoal()
  }
 }
 function unlockOrder(){
  s.order=true;s.route||='bridge';seal.visible=false;P.ult=Math.min(100,P.ult+40);cool=0
  fieldBonus=true;banners.forEach(b=>b.flag.visible=false)
  const effectText={探:'烽台观测加快',守:'旗台耐久增强',护:'粮官加速',救:'村民加速',旗:'夺旗时获得护体',集:'拾取物资可回血',机:'踏阵时冰封敌军',宝:'开宝库时清除飞弹'}
  ctx.hud();save();ctx.toast('中路已开 · '+effectText[kind]+' · 绝招 +40')
  updateGoal()
 }
 function road(){
  const near=banners.find(b=>dist(P,b.pos)<.85)
  if(!near){armed=true;return}
  if(!armed)return
  armed=false
  if(near.text===order.yes){unlockOrder();return}
  s.assisted=true;s.mistakes++;save()
  ctx.toast('军师指路 · '+order.yes+'。走出光圈，再试一次。')
 }
 function tick(dt){
  if(busy||!group)return
  time+=dt;s.time+=dt;wait-=dt;cool-=dt;speed-=dt
  if(!s.order&&banners.length)road()
  if(!s.order&&crosses(prev,P.z,-10)){
   if(P.x-W.pathX(-10)<.49*W.wide()){P.z=prev;P.x=Math.max(W.pathX(prev)-W.wide(),P.x);if(wait<=0){ctx.toast('右侧金旗有山道，也可用军令开中路。');wait=3}}
   else if(!s.route){s.route='ridge';summon(-20,1);save()}
  }
  for(const l of logs)if(crosses(prev,P.z,l.z)&&P.jumpY<.78&&Math.abs(P.x-l.item.position.x)<l.half+.15){
   P.z=prev;if(wait<=0){ctx.toast('跳过木障或从旁边绕过');wait=3}
  }
  prev=P.z
  assist(dt)
  if(P.z<-28&&!ambush&&kind!=='守'&&s.leg<3){ambush=true;summon(-40,s.order?1:2)}
  if(s.leg<3){
   if(kind==='守')defense(dt)
   else if(goal===camp){
    if(dist(P,camp)<2.7&&people.every(a=>dist(a.root.position,camp)<4.5)){
     s.leg=3;effect(camp);save();updateGoal()
    }
   }else if(kind==='探'){
    const dx=goal.x-P.x,dz=goal.z-P.z,d=Math.hypot(dx,dz)
    const aiming=d<6&&d>.6&&(-dx*Math.sin(P.yaw)-dz*Math.cos(P.yaw))>.8*d
    hold=aiming?hold+dt:0
    if(hold>=(fieldBonus?.9:1.6))reached(points.indexOf(goal))
   }else if(wait<=0||kind!=='机'&&kind!=='宝'){
    const j=points.findIndex((v,k)=>v.obj&&v.obj.visible&&dist(P,v)<1.7)
    if(j>=0)reached(j)
   }
  }
  pin.root.position.copy(goal);pin.tick(time);props.forEach(p=>p.tick(time))
  const lost=people.find(a=>a.follow&&dist(a.root.position,P)>=9.8)
  if(lost)pin.root.position.copy(lost.root.position)
  const target=lost?lost.root.position:goal
  const angle=Math.atan2(target.x-P.x,P.z-target.z)+P.yaw
  const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/Math.PI)%8+8)%8]
  $('jhInfo').textContent=(lost?'折返接人 ':kind==='守'&&s.leg<3?'旗 '+Math.ceil(integrity)+'% · '+(s.leg+1)+'/3 · '+Math.floor(hold)+'/12秒 ':kind==='探'&&s.leg<3?'观察 '+Math.floor(hold*100/(fieldBonus?.9:1.6))+'% ':'')+arrow+' '+Math.ceil(dist(P,target))+'米'
  if(!s.order&&banners.length&&P.z<0&&P.z>-10){
   $('jhAim').textContent=order.ask
   $('jhInfo').textContent='走进蓝圈 · 甲 '+banners[0].text+' ｜ 乙 '+banners[1].text+' · 右侧可绕行'
  }else $('jhAim').textContent=line
  skill.textContent=leaders[s.leader][0]+(cool>0?' '+Math.ceil(cool)+'s':'')
  skill.disabled=cool>0
  action.textContent=!s.order?'查军令 · 开中路':s.leg<3?'战术图':dist(P,camp)>3?'返回大营':'交战报'
  action.disabled=s.order&&s.leg===3&&dist(P,camp)>3
 }
 async function interact(info=false){
  if(!ctx.playing()||busy||isResting())return
  busy=true;const id=seq;hud.hidden=true;ctx.panel(true);music.pause(true)
  try{
   if(info||s.order&&s.leg<3)await ctx.brief(brief[kind],s,order,perm)
   else if(!s.order){
    const result=await ctx.decision(order,s)
    if(result)unlockOrder()
   }else if(s.leg===3&&dist(P,camp)<=3){
    if(!s.passed){
     const result=await ctx.test(false)
     if(!result?.ok||result.assisted){s.mistakes++;save();ctx.toast('回营再独立试一次，之前的行动都保留。');return}
     s.passed=true;save()
    }
    if(s.stage===2&&!s.written){
     const r=await ctx.test(true)
     if(!r?.ok||r.assisted){save();ctx.toast('默写需要独立通过，回营可继续。');return}
     s.written=true;save()
    }
    if(advance(s)){
     save();ctx.panel(false);seq++
     if(s.complete){music.win();ctx.finish()}else ctx.next(s.stage)
     return
    }
   }
  }catch(e){console.error(e);ctx.toast('军令暂时无法打开，进度已保留')}
  finally{if(seq===id){ctx.panel(false);busy=false;hud.hidden=false;music.pause(false);updateGoal()}}
 }
 action.onclick=()=>interact()
 skill.onclick=castSkill
 $('jhPlan').onclick=()=>interact(true)
 $('jhVoice').onclick=()=>{if(ctx.playing())music.speak(line)}
 $('jhMute').onclick=()=>{$('jhMute').textContent=music.quiet()?'语音开':'语音关'}
 return {enter,tick,clearStage,reset,direction:m=>speed>0?{...m,x:m.x*1.65,z:m.z*1.65}:m,
  get banners(){return banners},get target(){return goal},get state(){return s},get people(){return people},get sites(){return points},get music(){return music},
  close(){clearStage();hud.remove()}}
}
