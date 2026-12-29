import {acts,questions,checkStory,recordStory,canInteract,crossedLog,partyArrived,reviewStats} from './hailibu-rules.js?v=hai1'
import {people,human,serpent,bird,stoneHero,marker,logProp,vines,jewel,arch,house,safeFlag,floodLight,disposeStoryProp} from './hailibu-scene.js?v=hai1'
import {say,hush,announce,resetAnnouncements} from './listen.js'
import {isResting} from './rest.js'
import {shuffle} from './learning-rules.js?v=learn4'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const profile=(name,line)=>({name,front:'',line})
const narrator=profile('故事旁白','')
export function createHailibu(ctx,game){
 const {W,FX,S,P}=ctx,T=W.THREE
 const hud=document.createElement('div');hud.id='haiHud'
 hud.innerHTML='<div class="hai-chapters"><b id="haiChapter"></b><div id="haiSteps"></div></div><section class="hai-quest" aria-live="polite"><small>当前任务</small><b id="haiGoal"></b><span id="haiDistance"></span><div class="hai-tools"><button id="haiGuide">引路</button><button id="haiRepeat">🔊 重听</button></div></section><section class="hai-talk" id="haiTalk"><img id="haiPortrait" hidden alt=""><div><b id="haiSpeaker"></b><p id="haiLine"></p></div></section><button id="haiAction" disabled>靠近目标</button>'
 document.getElementById('hud').append(hud)
 const $=s=>hud.querySelector(s),pan=document.getElementById('pan')
 let stage=game.stage,step='',actors={},props=[],logs=[],flights=[],watchers=[],party=[],group=null,pin=null,target=null,targetText='',routeTargets=[],busy=false,auto=false,t=0,prev={x:P.x,z:P.z},lastLine='',currentProfile=narrator,escortSafe=null,gemFx=null,flood=null,floodStart=0
 let hutTargets=[]
 const pos=(z,offset=0)=>new T.Vector3(W.pathX(z)+Math.max(-W.wide()+.3,Math.min(W.wide()-.3,offset)),0,z)
 function ground(p){p.y=W.height(p.x,p.z);return p}
 function at(obj,z,offset=0){obj.position.copy(ground(pos(z,offset)));return obj}
 function prop(obj,z,off=0){at(obj,z,off);props.push(obj);return obj}
 function person(k,z,off=0,scale=2.15,what=k){const a=human(group,what,scale);at(a.root,z,off);actors[k]=a;return a}
 function snake(k,z,off=0){const a=serpent(group);at(a.root,z,off);actors[k]=a;return a}
 function birdAt(k,z,off=0){const a=bird(group);at(a.root,z,off);actors[k]=a;return a}
 function point(z,off=0){return {position:ground(pos(z,off))}}
 function rootOf(o){return o?.root||o}
 function track(o,action,goal){target=rootOf(o);targetText=action;$('#haiGoal').textContent=goal;auto=false;$('#haiGuide').textContent='引路';refresh()}
 function line(p,text,read=true){currentProfile=p;lastLine=text;$('#haiSpeaker').textContent=p.name;$('#haiLine').textContent=text;const img=$('#haiPortrait');img.hidden=!p.front;if(p.front)img.src=p.front;else img.removeAttribute('src');if(read)(ctx.announce||announce)(text).catch(()=>{})}
 function progress(){
  $('#haiChapter').textContent='猎人海力布 · '+(stage+1)+'/4 '+acts[stage].title
  $('#haiSteps').innerHTML=acts.map((a,i)=>'<i class="'+(i<stage?'done':i===stage?'now':'')+'"></i>').join('')
 }
 function refresh(){
  const loc=target?.position,d=loc?Math.hypot(P.x-loc.x,P.z-loc.z):Infinity,near=d<=3.2
  const b=$('#haiAction');b.disabled=busy||!ctx.isPlaying()||!near||isResting();b.textContent=near?targetText:'前往 '+Math.ceil(d)+' 米';b.hidden=!loc
  $('#haiDistance').textContent=loc?(near?'已到达 · '+targetText:'距离 '+Math.ceil(d)+' 米 · 跟随金色光标'):''
  $('#haiGuide').disabled=busy||!loc||step==='escort'&&near
  if(pin){pin.root.visible=!!loc; if(loc){pin.root.position.copy(loc);pin.root.position.y=W.height(loc.x,loc.z)+.06}}
 }
 function clearStage(){
  hush();resetAnnouncements();auto=false;watchers=[];flights=[];party=[];logs=[];routeTargets=[];hutTargets=[];escortSafe=null;target=null;gemFx=null;flood=null
  for(const a of Object.values(actors))a.close();actors={}
  pin?.close();pin=null
  for(const o of props)disposeStoryProp(o);props=[]
  group?.removeFromParent();group=null
 }
 function removeP(o){const i=props.indexOf(o);if(i>=0){props.splice(i,1);disposeStoryProp(o)}}
 function log(z,off=0,half=1.5){const p=prop(logProp(group,half),z,off);logs.push({x:p.position.x,z,height:.65,half:half+.2});return p}
 function save(){ctx.persist(game)}
 function enter(i){
  clearStage();stage=game.stage=i;game.completed=false;save()
  group=new T.Group();W.scene.add(group);pin=marker(group,0xffd57e);t=0;busy=false;prev={x:P.x,z:P.z};progress();hud.hidden=false
  if(i===0){
   step='meet';const a=person('hunter',-6,-.45);snake('snake',-25,1.05);hutTargets=[prop(vines(group),-25,1.05)]
   log(-12,-1.3,1.55);log(-18,1.45,1.7)
   const gate=prop(arch(group,{kind:'wood'}),-43,.25);hutTargets.push(gate)
   line(narrator,'山林冒险开始。走向光柱，听听海力布的求助。')
   track(a,'与海力布交谈','找到海力布')
  }else if(i===1){
   step='king';person('hunter',-5,-1.15);snake('snake',-14,-1.55);const k=person('king',-19,0,2.65);prop(arch(group),-22,0)
   for(const z of[-8,-13])for(const s of[-1,1]){const c=new T.Group();group.add(c);const m=new T.Mesh(new T.CylinderGeometry(.28,.4,2.75,16),new T.MeshStandardMaterial({color:0x36797e,metalness:.25,roughness:.5}));m.position.y=1.4;c.add(m);prop(c,z,s*2.5)}
   gemFx=jewel(group);at(gemFx.root,-23,1.35);props.push(gemFx.root);gemFx.root.visible=false
   hutTargets=[prop(arch(group),-35,0)]
   line(narrator,'晶光龙宫到了。白蛇的父亲龙王正在等你。')
   track(k,'拜见龙王','走到龙宫大殿')
  }else if(i===2){
   step='bird1';person('hunter',-3,-.8);const b=birdAt('bird1',-12,1.3);birdAt('bird2',-27,-1.25)
   const r1=prop(safeFlag(group,'山径近道',0xe2a65f),-36,-1.6),r2=prop(safeFlag(group,'林间绕道',0x7bc7a8),-36,1.6)
   routeTargets=[{root:r1,id:'short',title:'山径近道（有石兽）',z:-48,off:-.65},{root:r2,id:'detour',title:'林间绕道（更远、更安静）',z:-56,off:.65}]
   line(people.hunter,'含着宝石，连鸟儿的声音都能听懂。前面好像有鸟在议论！')
   track(b,'听第一只鸟','寻找正在报信的鸟儿')
  }else{
   step='villagers'
   person('hunter',-6,-.75)
   person('elder',-11,-1.25,1.95);person('farmer',-12,.25,2.15);person('villager',-13,1.55,1.85)
   for(const [z,s,c] of[[-8,-1,0xe1ba88],[-16,1,0xd5cea3],[-22,-1,0xb6cbad],[-29,1,0xe6c5a5]])prop(house(group,c),z,s*Math.min(3,W.wide()-.55))
   const shelter=prop(arch(group,{kind:'wood'}),-49,0);prop(safeFlag(group),-48,-1.7);prop(safeFlag(group),-48,1.7)
   escortSafe=point(-47,0);hutTargets=[shelter]
   line(people.hunter,'乡亲们还不知道灾难要来。我们必须先说服他们。')
   track(actors.elder,'与乡亲们交谈','赶到村口，告诉乡亲们消息')
  }
  refresh()
 }
 function moveActor(a,dest,dt,speed=4.7){
  if(!a||!dest)return
  const pos=a.root.position,dx=dest.x-pos.x,dz=dest.z-pos.z,dist=Math.hypot(dx,dz),v=new T.Vector3()
  if(dist>.18){const m=Math.min(dist,dt*speed);v.set(dx/dist,0,dz/dist);pos.x+=v.x*m;pos.z+=v.z*m;const x=W.pathX(pos.z),w=W.wide()-.38;pos.x=Math.max(x-w,Math.min(x+w,pos.x));pos.y=W.height(pos.x,pos.z)}
  a.update(W.camera,v,t*1000)
 }
 function follow(a,off,zoff,dt,spd){if(!a)return;const z=Math.max(-63,Math.min(5,P.z+zoff));moveActor(a,ground(pos(z,off)),dt,spd)}
 function flyAway(a){if(!a)return;flights.push({a,start:t})}
 function tick(dt){
  if(!group)return;t+=dt
  for(const l of logs)if(crossedLog(prev,P,l)){P.z=l.z+.63;auto=false;$('#haiGuide').textContent='引路';if(!l.warn){l.warn=true;line(narrator,'这里有倒下的树枝。跳过去，或者从旁边绕开。')}}
  prev={x:P.x,z:P.z}
  // Actors walk with the hero, rather than being static portraits at each prompt.
  const moving=new Set()
  if(stage===0&&step!=='meet'){follow(actors.hunter,-1.55,-2.2,dt,5.6);moving.add('hunter')}
  if(stage===0&&step==='palace'){follow(actors.snake,.8,-.9,dt,5.4);moving.add('snake')}
  if(stage===2){follow(actors.hunter,-1.55,-2.2,dt,5.6);moving.add('hunter')}
  if(stage===3&&step==='escort'){
   const goal=escortSafe.position,near=canInteract(P,goal,4.3)
   party.forEach((a,i)=>{const dest=near?ground(pos(goal.z+(i%2)*.6,(i-1)*.72)):ground(pos(Math.max(-60,P.z+[.7,1.2,-1.6][i]),[-1.65,1.65,.8][i]));moveActor(a,dest,dt,5.3);moving.add(['elder','farmer','villager'][i])})
   const count=party.filter(a=>Math.hypot(a.root.position.x-goal.x,a.root.position.z-goal.z)<3.6).length
   $('#haiGoal').textContent='护送乡亲到高地 · '+count+'/3 人到达'
   if(near&&partyArrived(party.map(a=>a.root.position),goal)){step='review';line(people.elder,'我们都到高地了。多亏海力布舍己救人，我们永远不会忘记他。');track(escortSafe,'回顾故事','所有乡亲获救 · 完成最后的故事回顾')}
  }
  for(const f of flights){const d=t-f.start;if(d>2.8){f.a.root.visible=false;continue}f.a.root.position.x+=dt*.7;f.a.root.position.z-=dt*1.5;f.a.root.position.y+=dt*.9;f.a.update(W.camera,new T.Vector3(.4,0,-1),t*1000);moving.add(Object.keys(actors).find(k=>actors[k]===f.a))}
  for(const [key,a] of Object.entries(actors))if(!moving.has(key))a.update(W.camera,null,t*1000)
  if(flood){flood.tick(t);const edge=-Math.min(27,6+Math.max(0,t-floodStart)*.95),safe=Math.max(edge,P.z+12);flood.root.position.copy(ground(pos(safe,0)));flood.root.position.y+=.12}
  if(step==='route'&&routeTargets.length){const nearest=routeTargets.reduce((a,b)=>Math.hypot(a.root.position.x-P.x,a.root.position.z-P.z)<Math.hypot(b.root.position.x-P.x,b.root.position.z-P.z)?a:b)
   target=nearest.root;targetText=nearest.title
  }
  gemFx?.tick(t);pin?.tick(t)
  refresh()
 }
 function direction(manual){
  if(manual?.l){auto=false;$('#haiGuide').textContent='引路';return manual}
  if(auto&&target?.position){const p=target.position,dx=p.x-P.x,dz=p.z-P.z,d=Math.hypot(dx,dz);if(d<2.4){auto=false;$('#haiGuide').textContent='引路';return {x:0,z:0,l:0}};if(d>0)return {x:dx/d,z:dz/d,l:1}}
  return {x:0,z:0,l:0}
 }
 function quiz(id){
  const q=questions[id];let attempt=0,assisted=false,finished=false
  return new Promise(resolve=>{
   ctx.showPanel(true);const box=pan.querySelector('.in')
   function done(ok){if(finished)return;finished=true;hush();ctx.showPanel(false);resolve(ok)}
   function render(){
    let picks=[],order=shuffle(q.options.length,stage*471+attempt*95+19)
    box.innerHTML='<div class="hai-qhead"><b>'+esc(q.title)+'</b><small>不扣生命 · 答全才继续</small></div><div class="card"><p>'+esc(q.prompt)+'</p></div><div class="hai-picked" id="haiPicked"></div><div class="hai-opt">'+order.map(i=>'<button data-hai-q="'+i+'" aria-pressed="false">'+esc(q.options[i].text)+'</button>').join('')+'</div><div class="yn sm"><button class="dim" id="haiQRead">🔊 听题</button><button class="dim" id="haiQHint">请海力布提示</button></div><div id="haiQMsg" role="status"></div><button class="gold" id="haiQSend" disabled>交付线索</button><button class="dim" id="haiQBack">先返回现场</button>'
    pan.scrollTop=0;const b=s=>box.querySelector(s)
    function paint(){box.querySelectorAll('[data-hai-q]').forEach(el=>{const id=q.options[+el.dataset.haiQ].id;el.setAttribute('aria-pressed',String(picks.includes(id)));el.dataset.order=q.kind==='sequence'&&picks.includes(id)?String(picks.indexOf(id)+1):''});b('#haiPicked').textContent=q.kind==='sequence'?'顺序：'+picks.map((x,i)=>i+1+'. '+q.options.find(o=>o.id===x).text).join(' → '):'已选择 '+picks.length+' / '+q.required+' 项';b('#haiQSend').disabled=picks.length!==q.required}
    for(const el of box.querySelectorAll('[data-hai-q]'))el.onclick=()=>{if(isResting())return;const id=q.options[+el.dataset.haiQ].id;if(picks.includes(id))picks=picks.filter(p=>p!==id);else if(picks.length<q.required)picks.push(id);paint();S.ui()}
    b('#haiQRead').onclick=()=>say({tts:q.prompt,ttsLang:'zh-CN'})
    b('#haiQHint').onclick=()=>{if(isResting())return;assisted=true;b('#haiQMsg').textContent=q.why;say({tts:q.why,ttsLang:'zh-CN'})}
    b('#haiQBack').onclick=()=>{if(!isResting())done(false)}
    b('#haiQSend').onclick=()=>{
     if(isResting()||b('#haiQSend').disabled)return
     const ok=checkStory(id,picks);recordStory(game,id,ok,assisted||attempt>0);save()
     if(ok){S.get();done(true);return}
     assisted=true;attempt++;S.bad();box.innerHTML='<div class="hai-qhead"><b>线索还需要整理</b><small>不会扣除生命或让你从头开始</small></div><div class="card"><b>海力布提醒：</b><p>'+esc(q.why)+'</p></div><button class="gold" id="haiRetry">重新选择</button><button class="dim" id="haiQBack">回现场</button>';box.querySelector('#haiRetry').onclick=()=>{if(!isResting())render()};box.querySelector('#haiQBack').onclick=()=>{if(!isResting())done(false)}
    };paint();say({tts:q.prompt,ttsLang:'zh-CN'})
   }
   render()
  })
 }
 async function nextAct(){if(busy)return;busy=true;hush();game.stage=stage+1;save();ctx.changeStage(game.stage)}
 async function interact(){
  if(busy||isResting()||!ctx.isPlaying()||!target||!canInteract(P,target.position))return
  S.ui();auto=false
  if(stage===0){
   if(step==='meet'){step='rescue';line(people.hunter,'我叫海力布。前面白蛇被困住了！我们一起去救它。石兽可能挡路，你可以打退它，也可以绕开。');ctx.spawnEnemy('wolf',.6,16,1);track(actors.snake,'解开藤蔓','跳过或绕过倒木，救下小白蛇')}
   else if(step==='rescue'){step='palace';removeP(hutTargets[0]);FX.ring(actors.snake.root.position.clone().setY(actors.snake.root.position.y+.2),0x7dffbd,3,.6);S.get();line(people.snake,'多谢你们救我！我父亲是龙王，请跟我来龙宫。');track(hutTargets[1],'随白蛇进入龙宫','护送小白蛇，前往龙宫入口')}
   else if(step==='palace')await nextAct()
  }else if(stage===1){
   if(step==='king'){step='oath';line(people.king,'你们救了我的女儿，我愿意答谢。她告诉海力布，宝石能听懂鸟兽的话，但有一个重要禁忌。');track(actors.king,'确认宝石的约定','记住白蛇的三条叮嘱')}
   else if(step==='oath'){busy=true;const ok=await quiz('oath');busy=false;if(ok){step='gem';gemFx.root.visible=true;line(people.king,'约定已有。请亲手拿起宝石。');track(gemFx,'取走宝石','前往宝石台，领取宝石')}}
   else if(step==='gem'){step='leave';gemFx.root.visible=false;FX.ring(new T.Vector3(P.x,P.y+.3,P.z),0x82ffd1,5,.8);S.get();line(people.snake,'记住了，宝石听来的秘密不能告诉别人。');track(hutTargets[0],'返回山林','带上宝石，走出龙宫')}
   else if(step==='leave')await nextAct()
  }else if(stage===2){
   if(step==='bird1'){step='bird2';line(people.bird,'大山快要崩塌了！快飞，快找安全的地方！');flyAway(actors.bird1);track(actors.bird2,'听第二只鸟','追踪另一声鸟鸣，查清灾情')}
   else if(step==='bird2'){step='route';line(people.bird,'洪水也要来了，山下村庄可能危险！快传消息：左边山径较近，却有石兽；右边林道更安静但要多走一段。');flyAway(actors.bird2);track(routeTargets[0].root,'走近道','选择返回村庄的路线')}
   else if(step==='route'){
    const r=routeTargets.find(a=>a.root===target)||routeTargets[0];game.routes.return=r.id;save();step='village'
    if(r.id==='short'){ctx.spawnEnemy('golem',-.5,9,1);log(-43,.35,1.3);line(people.hunter,'近道有石兽和倒木。冲过去或把它打退都可以。')}
    else line(people.hunter,'林道没有守卫，但我们得抓紧赶路。')
    const gate=prop(arch(group,{kind:'wood'}),r.z,r.off);track(gate,'赶到村庄','沿所选路线赶回村口')
   }else if(step==='village')await nextAct()
  }else{
   if(step==='villagers'){step='persuade';line(people.elder,'海力布，你为什么让大家立刻搬家？没有证据，我们怎么能丢下家园？');track(actors.elder,'说明灾难和宝石的秘密','用故事中的事实说服村民')}
   else if(step==='persuade'){busy=true;const ok=await quiz('persuade');busy=false;if(ok){step='stone';line(people.hunter,'为了让乡亲们相信，我愿意说出秘密。大家快走！');track(actors.hunter,'见证海力布的决定','海力布做出了选择')}}
   else if(step==='stone'){
    const p=actors.hunter.root.position.clone();actors.hunter.close();delete actors.hunter;const stone=stoneHero(group);stone.root.position.copy(p);actors.stone=stone;FX.ring(p.clone().setY(p.y+.15),0xc9e5ed,4.5,.8);S.freeze();step='escort'
    party=[actors.elder,actors.farmer,actors.villager];flood=floodLight(group,W.wide()*2-.3);props.push(flood.root);floodStart=t
    ctx.spawnEnemy('golem',1.0,15,.8)
    line(people.elder,'海力布变成石头了！孩子，请带大家去安全的高地。不要丢下任何一个人。')
    track(escortSafe,'护送村民到高地','护送乡亲到安全地带 · 三人必须一起到达')
   }else if(step==='escort'){line(people.elder,'别走得太快，我们就快跟上来了。')}
   else if(step==='review'){
    busy=true;let ok=await quiz('sequence')
    if(ok)ok=await quiz('quality')
    busy=false
    if(ok){step='end';line(people.elder,'我们获救了。海力布热心助人，舍己为人。这个故事会一代一代传下去。');track(escortSafe,'结束本次冒险','完成救援，向英雄致敬')}
   }else if(step==='end'){game.completed=true;save();ctx.finish(game)}
  }
  refresh()
 }
 $('#haiAction').onclick=()=>interact().catch(e=>{console.error('海力布任务',e);busy=false;ctx.showPanel(false);refresh()})
 $('#haiGuide').onclick=()=>{if(!ctx.isPlaying()||isResting()||!target)return;auto=!auto;$('#haiGuide').textContent=auto?'停止引路':'引路';S.ui()}
 $('#haiRepeat').onclick=()=>{if(!isResting()&&lastLine)(ctx.announce||announce)(lastLine,{force:true}).catch(()=>{})}
 return {enter,tick,direction,clearStage,close(){clearStage();hud.remove()},get step(){return step},get target(){return target?.position?.clone()},get party(){return party.map(a=>a.root.position.clone())},get stage(){return stage},get game(){return game}}
}
