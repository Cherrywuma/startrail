// Physical expedition layer on the existing Three.js combat world. Only owned scene
// objects are disposed. Decisions are opened by the player; walking never opens a quiz.
import {actor} from './learning-character.js?v=learn4'
import {cast} from './learning-story.js?v=learn4'
import {makeProp} from './learning-props.js?v=learn4'
import {label,arch,house,logProp,marker,safeFlag,jewel,disposeStoryProp} from './hailibu-scene.js?v=hai1'
import {answerOrder,applyDecision,completeAct,current,esc,offerAid,rewards,types,holdDelta,escortMotion,canMuster} from './campaign-rules.js'
import {isResting} from './rest.js'
const palette=[0xf3c96e,0x74dfd3,0x8cbbfa,0xf29880,0xadb5ff,0x97d28a]
const mentors={
 zhuge:{role:'布阵',skill:'护盾抵挡一次冲击',reward:'shield'},zhaoyun:{role:'先锋',skill:'小队加速',reward:'dash'},
 zhouyu:{role:'调度',skill:'补充弹药与绝招',reward:'ammo'},moon:{role:'疗愈',skill:'恢复生命',reward:'heal'},
 wind:{role:'追踪',skill:'小队加速',reward:'dash'},fire:{role:'破阵',skill:'补充弹药与绝招',reward:'ammo'}
}
export const mentorOf=id=>({...cast(id),...(mentors[id]||mentors.zhuge)})
const verbs={capture:'进入旗圈并保持占领',escort:'带队穿过接应门',defend:'守住能量灯',collect:'将证物归档',route:'选择一条实地路线',puzzle:'校准机关指针',boss:'关闭守卫的护心石',supply:'把物资送到仓站'}
export function createCampaign(ctx,game,entry,arc,seed){
 const {W,P,S,FX}=ctx,T=W.THREE,profile=mentorOf(game.mentor||entry.mentor)
 const slate=document.createElement('div');slate.id='cmdHud';document.getElementById('hud').append(slate)
 slate.innerHTML='<section class="cmd-status"><small id="cmdChapter"></small><b id="cmdTitle"></b><span id="cmdGoal"></span><small id="cmdResource"></small><div class="cmd-notes"><button id="cmdLog" title="查看情报与目标">军报</button><button id="cmdSound" title="重听当前目标">重听</button><button id="cmdAid" title="仙师援助">仙师</button></div></section><div id="cmdLine" role="status"></div><button id="cmdAction" disabled></button>'
 const $=s=>slate.querySelector(s),pan=document.getElementById('pan'),panelBox=()=>pan.querySelector('.in')
 let nameplates=[];const cameraForward=new T.Vector3(),namePoint=new T.Vector3();let group=null,ally=null,caravan=null,beacon=null,pin=null,core=null,spinner=null,beam=null,roadblock=null,door=null,enemy=null
 let suppression=0,stagger=0,chargeCD=0,contested=false;let orders=[],units=[],clues=[],depots=[],checkpoints=[],waypoints=[],node=null,next=null,actions=[],stage=0,q=null,a=null,t=0,timer=0,lastZ=3,clock=0,hold=0,power=1,targetAngle=0,gearPos=0,cargo=null,escortReady=false,branchExit=null
 let cueOpts={},currentCue='',lastLine='',lastRender='',closed=false,overlay='',goal='',closing=false
 const allowed=()=>!closed&&!isResting()&&ctx.isPlaying()
 const save=()=>ctx.persist(game)
 const ground=(z,off=0)=>{const x=W.pathX(z)+Math.max(-W.wide()+.35,Math.min(W.wide()-.35,off));return new T.Vector3(x,W.height(x,z),z)}
 const dist=o=>o?Math.hypot(P.x-o.position.x,P.z-o.position.z):Infinity
 const place=(o,z,off)=>{o.position.copy(ground(z,off));return o}
 const build=(parent,kind,c,x,y,z,w,h,d)=>{const geo=kind==='sphere'?new T.SphereGeometry(.5,12,8):kind==='cyl'?new T.CylinderGeometry(.5,.5,1,12):kind==='cone'?new T.ConeGeometry(.5,1,6):kind==='gem'?new T.OctahedronGeometry(.55):new T.BoxGeometry();const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.65}));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;parent.add(m);return m}
 function tag(o,name,h){const s=label(name);s.position.y=h;s.scale.set(2.5,.53,1);o.add(s)}
 function relic(c,i,z,off){const g=new T.Group();group.add(g);const col=palette[(stage+i+seed.length)%6];build(g,'cyl',0x324957,0,.14,0,1.45,.28,1.45);makeProp(g,c.label+' '+c.detail,arc,build,col);tag(g,c.label,1.85);place(g,z,off);return g}
 function say(s,read=true){if(!s)return;lastLine=s;$('#cmdLine').textContent=s;$('#cmdLine').classList.add('on');timer=6;if(read)ctx.announce(s)}
 function instruct(s,silent=false){goal=s;$('#cmdGoal').textContent=s;if(currentCue!==s){cueOpts={};currentCue=s;if(!silent)ctx.announce(s)}}
 function fx(o){const p=o.position.clone();p.y+=.22;FX.ring(p,0x9bf1dc,3,.65);S.get()}
 function free(){for(const unit of [ally,caravan])if(unit){for(const sprite of [...unit.root.children].filter(o=>o.userData.ownedMap))disposeStoryProp(sprite);unit.close()}ally=caravan=null;pin?.close();pin=null;group&&disposeStoryProp(group);group=null;nameplates=[];units=[];clues=[];orders=[];depots=[];checkpoints=[];waypoints=[];actions=[];enemy=null;roadblock=null;spinner=core=beam=cargo=door=next=node=beacon=branchExit=null}
 function clearStage(){ctx.stopVoice();if(overlay){overlay='';ctx.panel(false)}free();lastRender=''}
 function actNow(){return current(game)}
 const color=()=>palette[(stage+seed.length+entry.title.length)%6]
 function makeCaravan(z){caravan=actor(group,cast(entry.mentor==='zhaoyun'?'zhouyu':'zhaoyun'),2.05);place(caravan.root,z,-1.25);tag(caravan.root,q.title+' · 随行队员',2.4)}
 function setupMission(){
  const k=q.type,c=color(),off=stage%2?1.55:-1.55
  // Bespoke silhouettes, lengths and usable areas: a watch circle is not a relay or a cart.
  if(k==='capture'){core=place(safeFlag(group,q.title,c),-38,off);const r=new T.Mesh(new T.RingGeometry(2.2,2.43,40),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.y=.075;core.add(r);beam=r}
  if(k==='escort'){makeCaravan(-21);core=place(arch(group,{kind:'wood'}),-44,1);checkpoints.push(place(safeFlag(group,'集合点',0x88d4ac),-33,-off))}
  if(k==='defend'){core=place(jewel(group).root,-31,off);tag(core,q.title,2);beacon=place(safeFlag(group,'充能台',0x78bdff),-34,-off)}
  if(k==='collect'){core=place(house(group,0x879caa),-35,off);tag(core,q.title+' · 展陈席',2.95);for(let j=0;j<2;j++){const v=new T.Group();group.add(v);build(v,'cyl',c,0,.3,0,1.1,.6,1.1);depots.push(place(v,-31-j*4,-off))}}
  if(k==='route'){for(const [name,z,sgn] of [['高脊近道',-27,-1],['谷底远道',-27,1]])waypoints.push(place(safeFlag(group,name,sgn<0?0xffae78:0x77cfbd),z,sgn*Math.min(W.wide()-.3,2.6)));core=place(arch(group),-44,0);branchExit=place(safeFlag(group,'谷口补给',0x88c8ab),-54,1)}
  if(k==='puzzle'){core=place(jewel(group).root,-34,0);tag(core,q.title,2.15);spinner=build(core,'box',0xffbb67,0,1.55,0,.17,.18,1.8);targetAngle=(1+((seed.length+stage)%3))*Math.PI/2;build(spinner,'sphere',0xffe599,0,.75,.48,1.8,.8,.12);build(core,'gem',0x8de7d7,Math.sin(targetAngle)*1.15,.35,Math.cos(targetAngle)*1.15,.3,.5,.3);for(let n=0;n<4;n++){const b=build(core,'box',0x73c3c0,Math.sin(n*Math.PI/2)*1.06,.12,Math.cos(n*Math.PI/2)*1.06,.18,.12,.18)}}
  if(k==='boss'){core=place(jewel(group).root,-39,off);tag(core,q.title+' · 阵眼',2.1);beacon=place(safeFlag(group,'封印台',0xb9a1e8),-32,-off)}
  if(k==='supply'){core=place(house(group,0xb7a486),-39,-off);tag(core,q.title+' · 接收站',2.9);cargo=new T.Group();group.add(cargo);build(cargo,'box',0xc89758,0,.52,0,.95,.94,.86);build(cargo,'box',0x594e48,0,.55,0,.22,1,.89);tag(cargo,q.clues[0].label+' · 物资',1.55);place(cargo,-25,off)}
  if(k==='escort'||k==='route'||k==='supply'){roadblock=place(logProp(group,1.3),k==='route'?-34:-30,k==='route'?-1.65:.75)}
  // All original controls work in every act. The climax opens only after its order is issued.
  door=place(arch(group,{kind:stage%2?'wood':'palace'}),-56,0)
  door.visible=a.answered&&a.link>=2
 }
 function enter(i){
  clearStage();stage=i;q=entry.acts[i];a=actNow();group=new T.Group();W.scene.add(group);pin=marker(group,color());ally=actor(group,profile,2.15);place(ally.root,-2,1.12);tag(ally.root,profile.name,2.4);suppression=0;stagger=0;chargeCD=0;contested=false;clock=0;t=0;lastZ=P.z;hold=a.ticks;power=1;gearPos=0;escortReady=false;closing=false
  const offsets=[-1.58,1.7,-.7],zs=game.style==='rush'?[-5,-11,-16]:[-7,-16,-20]
  clues=q.clues.map((c,j)=>relic(c,j,zs[j]??-18-j,offsets[j%3]));clues.forEach((o,j)=>o.visible=!a.found.includes(j))
  node=place(safeFlag(group,q.title+' · 发令处',0xf7cb7c),game.style==='rush'?-15:-22,.1);setupMission()
  // On investigation, supply and route missions a player may carry the actual
  // field order to its sign without opening a quiz panel. Rotate the lanes per act.
  if(['route','collect','supply','puzzle'].includes(q.type)){
   for(const [j,i] of answerOrder(q.decision.options.length,seed+stage).entries()){
    const o=place(safeFlag(group,q.decision.options[i].label,palette[(j+2)%6]),-19-4*j,j%2?2.1:-2.1);o.visible=!a.answered;orders.push({o,i})
   }
  }
  group.traverse(o=>{if(o.isSprite&&o.userData.ownedMap){nameplates.push({o,w:o.scale.x,h:o.scale.y});o.material.depthTest=true}})
  if(a.phase==='resolve')activate(false)
  if(game.style==='rush'&&a.phase==='field'){enemy=ctx.foe('wolf',1.55,16,.52);units.push(enemy)}
  $('#cmdChapter').textContent=entry.title+'  ·  '+(stage+1)+'/3  ·  '+types[q.type]
  $('#cmdTitle').textContent=q.title;$('#cmdAid').textContent=profile.name+' · 援助';currentCue=''
  say(q.brief,false);sync(true);currentCue=q.title+'。'+q.goal;ctx.announce(currentCue,{force:true});lastRender='';refresh();save()
 }
 function listFound(){return a.found.map(i=>q.clues[i]).filter(Boolean)}
 function show(which,body){overlay=which;ctx.panel(true);const box=panelBox();box.innerHTML='<section class="cmd-board">'+body+'</section>';pan.scrollTop=0;return box}
 function dismiss(){overlay='';ctx.panel(false);refresh()}
 function journal(){
  if(!allowed())return
  const b=show('log','<small>行军手记 · '+esc(types[q.type])+'</small><h2>'+esc(q.title)+'</h2><p>'+esc(q.brief)+'</p><b>'+esc(q.goal)+'</b><dl>'+listFound().map(c=>'<dt>'+esc(c.label)+'</dt><dd>'+esc(c.detail)+'</dd>').join('')+'</dl><p>当前任务：'+esc(goal)+'</p><button id="cmdReturn" class="gold">回到战场</button>')
  b.querySelector('#cmdReturn').onclick=()=>{if(!isResting())dismiss()}
 }
 function guidance(){if(!allowed())return
  if(a.answered){const b=show('aid','<small>队伍战技 · '+esc(profile.name)+'</small><h2>'+esc(profile.role)+'支援</h2><p>消耗 1 点已有灵力：定住附近守卫八秒，并'+esc(profile.skill)+'。已解出的口令不必重答。</p><p>灵力 '+game.energy+' · 每幕限一次</p><button id="cmdSkill" class="gold" '+(a.tactic||game.energy<1?'disabled':'')+'>施展战技</button><button id="cmdReturn" class="dim">回战场</button>')
   b.querySelector('#cmdSkill').onclick=()=>{if(isResting()||a.tactic||game.energy<1)return;a.tactic=true;game.energy--;suppression=8;for(const u of units)if(!u.dead)u.froze=8;ctx.reward(profile.reward);save();dismiss();say(profile.name+'已出手，抓住机会。')};b.querySelector('#cmdReturn').onclick=()=>{if(!isResting())dismiss()};return}
  const b=show('aid','<small>'+esc(profile.role)+'仙师 · '+esc(profile.name)+'</small><h2>先观察，再借力</h2><p>'+esc(q.decision.hint)+'</p><p>让仙师指引证物，发令时仍由你选择。答对后可获得'+esc(profile.skill)+'。</p><button id="cmdAccept" class="gold">借助提示，自己下令</button><button id="cmdReturn" class="dim">不用援助，回战场</button>')
  b.querySelector('#cmdAccept').onclick=()=>{if(isResting())return;const newly=!a.answered&&offerAid(game);save();dismiss();say(profile.name+'：'+q.decision.hint);if(newly)sync()}
  b.querySelector('#cmdReturn').onclick=()=>{if(!isResting())dismiss()}
 }
 function decision(){
  if(!allowed()||!['field','decision'].includes(a.phase))return
  a.phase='decision';save()
  const d=q.decision,b=show('decision','<small>'+esc(profile.name)+' · 现场发令</small><h2>'+esc(d.prompt)+'</h2><div class="cmd-evidence">'+listFound().map(c=>'<p><b>'+esc(c.label)+'</b> '+esc(c.detail)+'</p>').join('')+'</div><div class="cmd-choices">'+answerOrder(d.options.length,seed+stage).map(i=>'<button class="dim" data-cmd-pick="'+i+'">'+esc(d.options[i].label)+'</button>').join('')+'</div><p id="cmdFeedback" role="status"></p><button id="cmdReturn" class="dim">先回现场看看</button>')
  b.querySelector('#cmdReturn').onclick=()=>{if(!isResting())dismiss()}
  for(const opt of b.querySelectorAll('[data-cmd-pick]'))opt.onclick=()=>{if(isResting())return;const res=applyDecision(game,q,+opt.dataset.cmdPick);if(!res)return;save()
   if(!res.ok){S.bad();b.querySelector('#cmdFeedback').textContent=res.why+' '+d.hint;opt.disabled=true;return}
   ctx.reward(res.reward);if(a.assisted)ctx.reward(profile.reward);save();dismiss();fx(node);activate(true);sync();say(d.success+' · 获得'+rewards[res.reward],false)}
 }
 function fieldOrder(i){
  if(!allowed()||a.answered)return;a.phase='decision';const r=applyDecision(game,q,i);if(!r)return;save()
  if(!r.ok){S.bad();say(r.why+' '+q.decision.hint);return}
  ctx.reward(r.reward);if(a.assisted)ctx.reward(profile.reward);save();activate(true);sync();say(q.decision.success+' · 获得'+rewards[r.reward],false)
 }
 function activate(first){for(const v of orders)v.o.visible=false;if(a.link>=2){door.visible=true;return}if(q.type==='boss'){enemy=ctx.foe('golem',1.2,Math.max(5,P.z+36),.83);enemy.froze=2;units.push(enemy)}
  if(q.type==='defend'){const f=ctx.foe('wolf',-1.3,Math.max(5,P.z+36),.64);units.push(f);f.tgt=()=>({x:core.position.x,y:core.position.y+.4,z:core.position.z,hurt:()=>{power=Math.max(.1,power-.29)}})}
  if(q.type==='capture'){const f=ctx.foe('wolf',.8,Math.max(5,P.z+38),.62);units.push(f);f.tgt=()=>({x:core.position.x,y:core.position.y+.5,z:core.position.z,hurt:()=>{if(suppression<=0){hold=Math.max(0,hold-1.4);say('敌影冲旗！用射击击退它，或让军师定住守卫。',false)}}})}
  if(q.type==='escort'){const f=ctx.foe('wolf',1,Math.max(6,P.z+29),.58);units.push(f);f.tgt=()=>({x:caravan.root.position.x,y:caravan.root.position.y+.6,z:caravan.root.position.z,hurt:()=>{stagger=2.5;say('队员被拦住了，靠近接应或击退守卫。',false)}})}
  if(a.carrying===1&&cargo)cargo.visible=true;if(!first&&q.type==='escort'&&a.link>0)place(caravan.root,-32,1)
 }
 function unlockExit(){if(a.link>=2)return;a.link=2;door.visible=true;if(roadblock)roadblock.visible=false;if(core)fx(core);save();sync();say('通路已打开，前往终点。')}
 function takeClue(i){if(a.found.includes(i))return;a.found.push(i);clues[i].visible=false;save();fx(clues[i]);sync(true);const c=q.clues[i],line=c.label+'：'+c.detail,english=seed.includes(':en')&&/[a-z]{2}/i.test(c.detail)&&!/[㐀-鿿]/.test(c.detail);say(line,false);currentCue=english?c.detail:line;cueOpts=english?{lang:'en-US',rate:1.25}:{};ctx.announce(currentCue,cueOpts)}
 function win(){if(closing||!completeAct(game))return;closing=true;save();game.completed?ctx.finish(game):ctx.changeStage(game.stage)}
 function selectedBranch(i){a.branch=i===0?'ridge':'valley';if(i===0){const f=ctx.foe('wolf',-1.3,10,.7);units.push(f);say('近道有守卫，可绕开或击退。')}else{ctx.reward('shield');say('长路补给已送达，多一层护盾。')}save();sync()}
 function targets(){
  if(a.phase==='field'||a.phase==='decision'){
   const out=clues.flatMap((o,i)=>a.found.includes(i)?[]:[{o,name:'察看'+q.clues[i].label,fn:()=>takeClue(i)}])
   if(a.found.length>=Math.min(q.clues.length,game.style==='rush'?1:2)){out.push({o:node,name:'发布行动指令',fn:decision});orders.forEach(({o,i})=>out.push({o,name:'下令：'+q.decision.options[i].label,fn:()=>fieldOrder(i)}))}
   return out
  }
  if(a.link>=2)return [{o:door,name:stage===2?'完成远征':'进入下一幕',fn:win}]
  const one=(o,name,fn)=>[{o,name,fn}]
  switch(q.type){
   case 'capture':return one(core,(contested?'敌影争夺中 ':'守住旗圈 ')+Math.floor(hold)+'/4',()=>say('留在光圈内四秒。',false))
   case 'defend':return [{o:core,name:'守护灯 '+Math.floor(hold)+'/7 · '+Math.round(power*100)+'%',fn:()=>say('保持近距离护持，击退守卫或到蓝旗充能。',false)},{o:beacon,name:'为阵灯充能',fn:()=>{if(chargeCD>0){say('充能台冷却中，先护住阵灯。',false);return}chargeCD=4;power=1;hold=Math.min(6,hold+1);fx(beacon);say('阵灯充满，再靠近阵灯完成守护。',false)}}]
   case 'escort':return a.link===0?one(checkpoints[0],'在此集结队员',()=>{if(!canMuster(caravan.root.position.distanceTo(checkpoints[0].position)))return say('队员还没跟上，请稍等或靠近接应。',false);a.link=1;save();fx(checkpoints[0]);sync()}):one(core,'清点护送队员',()=>{if(!canMuster(caravan.root.position.distanceTo(core.position)))return say('队员还没过门，回去接应。',false);unlockExit()})
   case 'collect':return one(depots[Math.min(1,a.link)],a.link?'陈列第二份证物':'陈列第一份证物',()=>{const j=a.link;makeProp(depots[j],q.clues[j%q.clues.length].label,arc,build,color());if(j===1)unlockExit();else{a.link=1;fx(depots[0]);save();sync()}})
   case 'supply':return a.carrying===1?one(core,'交付物资',()=>{a.carrying=-1;cargo.visible=false;unlockExit()}):one(cargo,'提起物资',()=>{a.carrying=1;save();fx(cargo);sync()})
   case 'route':return a.branch?one(a.branch==='ridge'?core:branchExit,'抵达路线终点',unlockExit):waypoints.map((o,i)=>({o,name:i?'走谷底 · 远但补盾':'走高脊 · 近但有敌',fn:()=>selectedBranch(i)}))
   case 'puzzle':return one(core,'旋转指针 90°',()=>{gearPos=(gearPos+1)%4;spinner.rotation.y=gearPos*Math.PI/2;S.clack();if(Math.abs(spinner.rotation.y-targetAngle)<.01)unlockExit();else say('指针已转动。让长针的亮端指向青色晶标。',false)})
   case 'boss':return one(enemy&&!enemy.dead&&!a.link?beacon:core,enemy&&!enemy.dead&&!a.link?'施放封印 · 3 灵力':'取下护心石',()=>{if(!enemy||enemy.dead||a.link)return unlockExit();if(game.energy>=3){game.energy-=3;a.link=1;enemy.froze=12;save();fx(beacon);sync()}else say('也可以用原武器击退守卫，不需要消耗灵力。',false)})
   default:return one(core||door,'执行指令',unlockExit)
  }
 }
 function sync(quiet=false){
  if(a.phase==='field'||a.phase==='decision'){const need=Math.min(q.clues.length,game.style==='rush'?1:2);instruct(a.found.length<need?'调查现场证物 '+a.found.length+'/'+need+'，再到金旗发令。':(orders.length?q.decision.prompt+' 走到答案旗，或查看金旗沙盘。':'前往金旗发令；也可继续调查。'),quiet)}
  else if(a.link>=2)instruct('通过终点门，'+(stage===2?'完成本单元。':'进入下一幕。'))
  else{const msg={capture:'占圈四秒。敌影会争旗，可击退它或用军师战技。',escort:a.link?'带队到接应门，别让队员落下。':'带队到绿色集合旗，等队员赶上。',defend:'守住阵灯七秒，蓝旗可补能。',supply:a.carrying===1?'携带物资到接收站，避开障碍。':'提起物资，再送往接收站。',route:a.branch?'沿选定路线抵达终点。':'亲自选路：高脊有守卫，谷底更远、有补给。',collect:a.link?'把第二件证物放上陈列台。':'把第一件证物放上陈列台。',puzzle:'转动长针，让亮端对准青色晶标。',boss:a.link||enemy?.dead?'守卫破阵，取下护心石。':'用武器击退守卫，或在封印台消耗三点灵力。'};instruct(msg[q.type]||verbs[q.type])}
 }
 function refresh(){if(!group||closed)return;actions=targets().filter(p=>p.o);const byDist=[...actions].sort((x,y)=>dist(x.o)-dist(y.o));next=byDist[0]||null
  const d=dist(next?.o),near=d<=(q.type==='route'&&a.phase==='resolve'&&!a.branch?2.2:2.9),b=$('#cmdAction'),str=next?(near?next.name:next.name+' · '+Math.ceil(d)+'m'):''
  const info='灵力 '+game.energy+' · '+profile.name+' / '+profile.role;const res=$('#cmdResource');if(res.textContent!==info)res.textContent=info
  if(lastRender!==str){b.textContent=str;lastRender=str}b.disabled=!next||!near||!allowed();pin.root.visible=!!next;for(const {o} of orders)o.visible=!a.answered&&a.found.length>=Math.min(q.clues.length,game.style==='rush'?1:2);if(next){pin.root.position.copy(next.o.position);pin.root.position.y+=.09}
 }
 function move(n,pos,dt,spd=4){if(!n)return;const a=n.root.position,v=new T.Vector3(pos.x-a.x,0,pos.z-a.z),len=v.length();if(len>.3){v.normalize();a.addScaledVector(v,Math.min(len,spd*dt));a.y=W.height(a.x,a.z)}else v.set(0,0,0);n.update(W.camera,v,t*1000)}
 function tick(dt){if(!group||!allowed()||closing)return;t+=dt;if(timer>0&&(timer-=dt)<=0)$('#cmdLine').classList.remove('on')
  move(ally,ground(P.z+.8,1.35),dt,5.9)
  suppression=Math.max(0,suppression-dt);stagger=Math.max(0,stagger-dt);chargeCD=Math.max(0,chargeCD-dt)
  if(caravan){if(a.phase==='resolve'&&a.link<2&&escortMotion({distance:dist(caravan.root),stagger}))move(caravan,ground(P.z+1.25,-.65),dt,4.5);else caravan.update(W.camera,null,t*1000)}
  if(roadblock&&roadblock.visible&&P.jumpY<.53&&lastZ>roadblock.position.z&&P.z<=roadblock.position.z&&Math.abs(P.x-roadblock.position.x)<1.4){P.z=roadblock.position.z+.11;if(timer<=0)say('跳过横木，或从旁边绕行。')}
  lastZ=P.z;if(a.phase==='resolve'&&a.link<2){
   if(q.type==='capture'||q.type==='defend'){const cap=q.type==='capture',inside=dist(core)<(cap?2.38:3.1);contested=cap&&suppression<=0&&units.some(f=>!f.dead&&!(f.froze>.01)&&Math.hypot(f.g.position.x-core.position.x,f.g.position.z-core.position.z)<2.55);hold=Math.max(0,hold+dt*holdDelta(q.type,{inside,contested,power}));if(a.ticks!==Math.floor(hold)){a.ticks=Math.floor(hold);save()}if(beam)beam.material.opacity=.5+.4*Math.sin(t*5);if(hold>=(cap?4:7))unlockExit()}
   if(q.type==='supply'&&a.carrying===1){const right=.74,front=.3,c=Math.cos(P.yaw),s=Math.sin(P.yaw);cargo.scale.setScalar(.58);cargo.position.set(P.x+right*c-front*s,P.y+.37+P.jumpY,P.z-right*s-front*c);cargo.rotation.y=P.yaw}
   if(q.type==='boss'&&enemy?.dead&&goal.startsWith('用武器'))sync()
  }
  // A world-space name on carried cargo can pass right through the camera.
  // Bound projected label size, suppress near/far ones; no camera-filling billboards.
  W.camera.getWorldDirection(cameraForward);const denom=Math.max(240,W.renderer.domElement.clientHeight||400),fov=Math.tan(W.camera.fov*Math.PI/360)
  for(const n of nameplates){n.o.getWorldPosition(namePoint);const z=namePoint.sub(W.camera.position).dot(cameraForward);n.o.visible=z>2.3&&z<34;if(!n.o.visible)continue;const ratio=Math.min(1,114*(2*z*fov)/(denom*n.w));n.o.scale.set(n.w*ratio,n.h*ratio,1);n.o.material.opacity=Math.max(0,Math.min(1,(z-2.3)/2,(34-z)/8))}
  pin.tick(t);refresh()
 }
 function action(){if(!allowed())return;refresh();if(!$('#cmdAction').disabled)next.fn();refresh()}
 $('#cmdAction').onclick=action;$('#cmdAid').onclick=guidance;$('#cmdLog').onclick=journal;$('#cmdSound').onclick=()=>{if(allowed())ctx.announce(currentCue||q.brief,{...cueOpts,force:true})}
 const keyboard=e=>{if(e.code==='KeyE'&&allowed()&&!e.repeat){e.preventDefault();action()}};window.addEventListener('keydown',keyboard)
 return {enter,tick,clearStage,direction:m=>m,get speedK(){return a?.carrying===1?.76:1},close(){closed=true;clearStage();slate.remove();window.removeEventListener('keydown',keyboard)},get state(){return {stage,phase:a?.phase,type:q?.type,energy:game.energy,link:a?.link,found:a?.found.slice(),branch:a?.branch,targets:actions.map(p=>({name:p.name,x:p.o.position.x,z:p.o.position.z})),goal}}}
}
