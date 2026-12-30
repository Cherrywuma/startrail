// 星痕远征 3D：第一人称。答题、写字装弹 → 判对错 → 开火 → 往前走。二十八关见 levels.js，题目见 bank.js，神器和错题记录见 skill.js
import {pool as masteryPool,plan,review,challenge,question as masterQuestion} from './mastery.js'
import * as W from './world.js'
import * as FX from './fx3.js'
import * as F from './foes.js'
import * as A from './arms.js'
import './lands.js'
import {S,unlock,ambience,sayClip,stopSay,prefetch,afterMic,health} from './snd.js'
import {pad,show,glyph,cols,grab} from './pen.js'
import {processPaperFile,savePhoto,updatePhotoResult,getPhoto,openPhotoModal} from './paper.js'
import {initRest,isResting} from './rest.js'
import {initLand,isSoftLand,viewSize,pt,landLabel,toggleLand,setForceLand} from './land.js'
import {GRADE,isG2} from './grades.js'
import {G2_BANNER,G2_PET_ART} from './g2art.js'
import {LV,SUB,TYPE} from './levels.js'
import {store,save,keep,mark,dealer,mixDealer,paper,refs,unref,refOf,fromRef,unitOf,mastery,isOk,pack,unitsOf,again} from './bank.js'
import {SK,SID,TIER,tier,tierW,state,hint,upgrades,skOf,rec,flip} from './skill.js'
import {HERO,hero,PET,HID,PID,img,backImg,petImg,peak,lvOf,hpMax,heroK,armK,DIFF,bkey,petOn,streakK,streak,today} from './meta.js'
import * as PT from './pet.js'
import {STORY,PRO,END} from './story.js'
import {hub,detail,bars2} from './hub.js?v=supply3'
import {batch,oralTask,voicePanel,untilAbort,SUPPLY_PLANS,plansFor,chooseSupplyPlan} from './supply.js?v=supply3'
import {openPrintSheet,collectSessionWrongItems,collectAllWrongItems} from './print-book.js'
import {syncDailyRewards,recordClear,recordRevengeWin,pushRevengeItem,clearSessionRevenge,popRevengeItem,microTipOf} from './study-loop.js'
import {createActionFx,buildChargeHalo} from './action-fx.js'
import {soulInitial,soulAnswer,spendSoul,chooseFocus,eligibleSoul,shieldOutcome,canDefer,deferSoul} from './soul-rules.js?v=soul2'
import {inventory,stageTitle,selectEntry,challengeFor,recordStudy,stats as curriculumStats} from './soul-curriculum.js?v=soul2'
import {focusTrial,recallTrial,chooseGuide,guidePreview} from './soul-ui.js?v=soul2'
import {story as storyArc,cast} from './learning-story.js?v=learn4'
import {actor as createGuideActor} from './learning-character.js?v=learn4'
import {acts as hailibuActs,HAI_KEY,newGame as newHailibu,reviewStats as haiStats} from './hailibu-rules.js?v=hai1'
import {createHailibu} from './hailibu-story.js?v=campaign1'
import {campaignOf} from './campaign-catalog.js'
import {campaignKey,campaignGame,journal as campaignJournal,esc as cmdEsc} from './campaign-rules.js'
import {createCampaign,mentorOf} from './campaign-scene.js'
globalThis.__printBook={openPrintSheet,collectSessionWrongItems,collectAllWrongItems}
const MUSIC_LV=[0,.45,1],musicLv=()=>[0,1,2].includes(save.music)?save.music:2
const {THREE,camera,scene,height,pathX,LEN}=W,V3=THREE.Vector3,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],wait=ms=>new Promise(r=>setTimeout(r,ms)),rnd=(a=1,b=0)=>b+Math.random()*(a-b),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
FX.setFloor((x,z)=>height(x,z));const AFX=createActionFx(scene);initLand();W.resize();document.body.classList.toggle('g2',isG2);document.title=GRADE.title+' 3D'
const P={x:0,z:3,y:0,yaw:0,pitch:0,hp:100,max:100,ammo:0,ult:0,bob:0,move:0,dash:0,dx:0,dz:0,own:save.own,inv:0,crouch:false,crouchK:0,jumpY:0,jumpVy:0,jumpCount:0,flipT:0,landSquash:0,airSlam:false,roll:0,slideT:0,slideX:0,slideZ:0,slideSpk:0,chargeHold:false,chargeT:0,counterT:0,ghostCd:0,fovKick:0,slashT:0,slashDir:1,slashCombo:0,slashLast:-9,slashCool:0,slashStyle:0,actT:0},J={on:false,x:0,y:0},I={fire:false,look:null,keys:{}}
let mode='load',lv=LV[4],zi=0,Z=null,ei=0,encs=[],fight=null,T=0,cool=0,pick=[],turn=0,shake=0,log=[],slow=1,stats={kills:0},diff=0,D=DIFF[0],PK={},got=0,lit0=0,exam=null,boss=null,deal=null,wardG=null,hz=0
let soul=soulInitial(),soulRecords={},soulRequested='',soulBusy=false,soulActiveQuestion=null,soulGuided=false,guideActor=null,guideUntil=0,lastSoulQuiz=null
let hai=null,haiGame=null,campaignBase=null,campaignRun=null
const scripted=()=>!!(lv?.hailibu||lv?.campaign)
const soulOn=()=>!scripted()&&eligibleSoul(GRADE.id,lv)
const textOnly=s=>String(s??'').replace(/<[^>]+>/g,' ').trim()

// ───── 界面 ─────
const ICON={gun:'M2 9h15l1-2h2v2h9v3h-9v2h-6l1 6h-4l-1-6H8l-2 5H2l2-7H2z',blade:'M3 20l3-3 14-13 3-1-1 3L9 20l1 2-2 1-2-2-2 1zM28 20l-3-3L15 7l1-1 2 2 10 10 1 4-2-1-1 1-2-1z',shot:'M2 10l6-2h22v2H13v2h9v2H12l-3 1-5 5-2-2z',staff:'M3 21L20 7l-1-3 3 1 3-3 0 4 3 1-3 2 0 3-3-2L5 23z',rocket:'M2 7h18l2-2h5l2 5-2 5h-5l-2-2H2zM8 13h4l-1 6H8zM15 13h4l-1 5h-3z',bow:'M8 1c11 2 11 20 0 22l1-2c7-3 7-15 0-18zM3 11h20V8l6 4-6 4v-3H3z',eye:'M1 12h17l2-2h10v4h-9l-2 3h-4l-2 5H9l1-5H6l-1-3H1zM15 1a4.500 4.500 0 1 0 .01 0zM15 4a1.500 1.500 0 1 1-.01 0z',xbow:'M15 1h2l1 21h-4zM2 11C6 3 26 3 30 11l-2 1C24 6 8 6 4 12zM4 12l12 5 12-5 .6 1.500L16 19 3.400 13.500z',qin:'M10 23C2 14 8 2 24 2l4 3-5 0C12 5 8 13 13 21zM22 8c4 1 4 13 0 14s-5-13 0-14zM12 9l8 7-.6.8-8-6.500zM15 6l6 6-.6.8-6.500-6z',book:'M16 6C12 3 6 3 1 4v16c5-1 11-1 15 2 4-3 10-3 15-2V4c-5-1-11-1-15 2zM14 18c-3-1.500-7-1.700-10-1.300V7c4-.5 7-.2 10 1.500zM18 18V8.500c3-1.700 6-2 10-1.500v9.700c-3-.4-7-.2-10 1.300z',fan:'M16 23L1 9C9-1 23-1 31 9zM16 18l3-9c-2-.5-4-.5-6 0zM10.500 10L7 12l6 6zM21.500 10l-2.500 8 6-6z'}
const svg=k=>`<svg viewBox="0 0 32 24"><path fill-rule="evenodd" d="${ICON[k]}"/></svg>`
// 武器栏有两页：五件神器一页，常规兵器一页
let pg=1;const bar=()=>A.LIST.filter(w=>pg?w.sk:!w.sk&&P.own.includes(w.id))
function arms(){$('#arms').innerHTML=`<button class="fl" aria-label="换一页武器">⇄<small>${pg?'兵器':'神器'}</small></button>`+bar().map(w=>`<button data-w="${w.id}" class="${A.cur.id===w.id?'on':''} ${w.sk?'sq':''}" ${w.sk?`style="--t:${TIER[tier(w.sk)].c}"`:''} aria-label="${w.n}">${svg(w.id)}<small>${w.s}</small></button>`).join('');$('#arms .fl').onpointerdown=e=>{e.stopPropagation();pg=1-pg;S.ui();arms()};$$('#arms [data-w]').forEach(b=>b.onpointerdown=e=>{e.stopPropagation();sw(b.dataset.w)})}
function sw(id){const w=A.LIST.find(w=>w.id===id);if(!w.sk&&!P.own.includes(id)||A.cur.id===id)return;A.equip(id);syncAvatarWeapon();S.clack();cool=.22;arms();hud()}
function hud(){$('#hp').style.width=100*P.hp/P.max+'%';$('#dust').textContent='✦ '+save.dust;const w=A.cur;$('#am small').textContent=w.n;$('#am b').textContent=w.cost?Math.floor(P.ammo/w.cost):'∞';$('#am').classList.toggle('lo',!!w.cost&&P.ammo<w.cost*4);$('#ult').style.setProperty('--u',P.ult+'%');$('#ult').classList.toggle('on',P.ult>=100);const cr=$('#crouch');if(cr){cr.classList.toggle('on',!!P.crouch);cr.textContent=P.crouch?'起身':'蹲'}const el=F.foes.some(f=>f.sh&&f.word),dry=mode==='play'&&(fight||barriers.length)&&P.ammo<w.cost;const l=$('#load');l.classList.toggle('on',mode==='play'&&(el||dry));l.textContent=el?'重做错题，打破护盾':'没子弹了，答题装弹';soulHud()
 $('#walk').style.display=fight||scripted()?'none':'';$('#wd').style.display=F.ward.on?'':'none';if(F.ward.on)$('#wh').style.width=100*F.ward.hp/F.ward.max+'%';const b=$('#boss');b.classList.toggle('on',!!boss);if(boss){b.querySelector('span').textContent=lv.b[1]+(boss.sh?(soulOn()?'　知识护盾':'　护盾蓄力中（先攻击破盾）'):'');b.querySelector('i').style.width=100*boss.hp/boss.max+'%';b.querySelector('.bar').classList.toggle('sh',!!boss.sh)}}
const toast=(t,b)=>{const e=$('#toast');e.innerHTML=(b?`<b class="s">${b}</b>`:'')+t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
let goalCueTimer=0,goalCueText=''
function cancelGoalCue(){clearTimeout(goalCueTimer);goalCueTimer=0;stopAnnouncement()}
function goal(t){
 const el=$('#goal');el.textContent=t;el.title='点击重听当前任务';el.setAttribute('aria-label','当前任务，'+t+'，点击重听')
 if(t===goalCueText)return
 goalCueText=t;clearTimeout(goalCueTimer)
 if(!scripted())goalCueTimer=setTimeout(()=>{if((mode==='play'||mode==='watch')&&!scripted())missionVoice(t)},180)
}
const repeatGoal=()=>{if(mode==='play'&&!scripted()&&goalCueText){clearTimeout(goalCueTimer);missionVoice(goalCueText,{force:true})}}
$('#goal').setAttribute('role','button');$('#goal').tabIndex=0;$('#goal').onclick=repeatGoal;$('#goal').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();repeatGoal()}}

const fl=(s,o,ms)=>$(s).animate([{opacity:o},{opacity:0}],{duration:ms})
const pv=new V3;function proj(p){pv.copy(p).project(camera);const vw=gl.clientWidth||viewSize().w,vh=gl.clientHeight||viewSize().h;return pv.z<1?[(pv.x+1)*vw/2,(1-pv.y)*vh/2]:null}
function num(p,n,c=''){const q=proj(p);if(!q)return;const e=document.createElement('span');e.className=c;e.textContent=(c==='c'?'暴击 ':'')+Math.round(n);$('#num').append(e);const x=q[0]+rnd(34,-34),y=q[1]+rnd(14,-20);e.animate([{transform:`translate(${x}px,${y}px) scale(.4)`},{transform:`translate(${x}px,${y-18}px) scale(1.25)`,offset:.2},{transform:`translate(${x+12}px,${y-64}px) scale(1)`,opacity:0}],{duration:760}).onfinish=()=>e.remove();if($('#num').children.length>22)$('#num').firstChild.remove()}
const bars=new Map;function foebars(){for(const [k,e]of bars)if(!F.foes.includes(k)&&!barriers.includes(k)){e.remove();bars.delete(k)}for(const f of F.foes){if(f===boss)continue;let e=bars.get(f);if(!e){e=document.createElement('div');e.innerHTML='<i></i>';$('#bars').append(e);bars.set(f,e)}const q=proj(f.pos(f.top+.4));e.style.display=q&&f.rise>=1?'':'none';if(q)e.style.transform=`translate(${q[0]}px,${q[1]}px)`;e.className=f.revengeQ?'bar-rev':f.sh?'sh':'';e.firstChild.style.width=(f.sh?(f.strikeNeed?Math.max(12,100*(f.strikeNeed-(f.strikeHits||0))/f.strikeNeed):100):100*f.hp/f.max)+'%'}for(const b of barriers){if(b.dead)continue;let e=bars.get(b);if(!e){e=document.createElement('div');e.innerHTML='<i></i>';$('#bars').append(e);bars.set(b,e)}const q=proj(b.pos.clone().add(new V3(0,1.65,0)));e.style.display=q&&P.z-b.z<22?'':'none';if(q)e.style.transform=`translate(${q[0]}px,${q[1]}px)`;e.className='bar-ob';e.firstChild.style.width=Math.max(12,100*(b.need-b.hits)/b.need)+'%'}}

// ───── 原版战场的知识修炼：平时自由行动，守关者的护盾必须靠知识破解 ─────
function soulHud(){
 const panel=$('#soulHud');if(!panel)return
 $('#soulGuide').textContent=supplying()?(station.active?'补给站 · 剩 '+(station.todo.length+(lv.sub==='math'?0:1))+' 题':'补给站 · 5题起'):'✧ 召唤仙师'
 const on=soulOn()&&mode==='play'&&!isResting()
 panel.hidden=!on
 const ready=soulReady(),loadBtn=$('#load');panel.style.visibility=on?'visible':'hidden'
 if(soulOn()){
  loadBtn.classList.toggle('on',!!ready&&on)
  if(supplying()){
   loadBtn.classList.toggle('on',on&&(!!ready||P.ammo<A.cur.cost))
   loadBtn.textContent='进入补给站'
  }else loadBtn.textContent=ready?'挑战知识护盾':''
  $('#soulFill').style.width=(100*soul.spirit/120)+'%';$('#soulCount').textContent=soul.spirit
  $('#soulDebt').textContent=Object.keys(soul.pending).length?'待复练 '+Object.keys(soul.pending).length:''
  $('#soulPass').hidden=supplying()||!on||!ready||!ready.soulWrong||ready===boss||!canDefer(soul,zi)
 }
}
function soulReady(){return soulOn()?F.foes.find(f=>!f.dead&&f.sh&&f.soulReady):null}
function soulProfiles(){
 const a=storyArc(GRADE.id,lv.sub,lv.tier),order=[a?.npc,'zhuge','moon','wind','zhaoyun','zhouyu','fire'],roles={zhuge:'解题推理',moon:'逐点讲解',wind:'观察线索',zhaoyun:'实战指引',zhouyu:'归纳方法',fire:'记忆口诀'}
 return [...new Set(order.filter(Boolean))].slice(0,3).map(id=>({...cast(id),id,role:roles[id]||'修炼引导'}))
}
function closeGuide(){guideActor?.close();guideActor=null;guideUntil=0}
function summonGuide(profile){
 closeGuide()
 guideActor=createGuideActor(scene,profile,2.3)
 const z=P.z-3.6,x=cl(pathX(z)+Math.min(1.7,W.wide()*.5),z)
 guideActor.root.position.set(x,height(x,z),z);guideUntil=T+8
 FX.ring(new V3(x,height(x,z)+.15,z),profile.color,4,.65);need=true
}
function packQuestion(id){const p=id?.match(/^(zh|en)\d+/)?.[0];return p?pack(p).find(x=>x.id===id):null}
function soulDesc(q){
 return q.kind==='focus'?{kind:'focus',key:q.key||q.task.item.key,seed:q.task.seed}: {kind:q.kind,key:q.key||q.x.id,ref:refOf(q.x)||null}
}
function soulFrom(desc,list){
 if(!desc)return null
 if(desc.kind==='focus'){const item=list.find(q=>q.key===desc.key);return item?{kind:'focus',task:{item,seed:((desc.seed||0)+1)%6}}:null}
 const x=desc.ref?fromRef(desc.ref):packQuestion(desc.key)
 return x?{kind:desc.kind==='recall'?'recall':'bank',x:again(x)}:null
}
function nextSoulQuestion(f=null){
 const list=inventory(lv),n=soul.serial++,final=f===boss&&ph===2&&lv.sub!=='math'
 const already=[...(f?.soulFinalKeys||[]),...F.foes.filter(o=>o!==f&&o.soulQuestion&&o.soulReady).map(o=>soulDesc(o.soulQuestion).key)]
 // Newly queued errors wait for two other challenges; an old saved error becomes due on a new expedition.
 let dueLegacy=Object.values(soul.pending).find(d=>(final||d.kind!=='recall')&&(d.run!==soul.runTag||Number(d.due||0)<=n)&&!list.some(e=>e.key===d.key)&&!already.includes(d.key))
 if(dueLegacy&&!final){const q=soulFrom(dueLegacy,masteryPool(lv,GRADE.id));if(q)return q}
 let requested=soulRequested
 if(!requested&&GRADE.id==='5a'&&lv.id==='zh5'&&n===0&&!soulRecords[masteryPool(lv,GRADE.id).find(x=>x.q==='太阳的三个特点是什么？')?.key])requested=masteryPool(lv,GRADE.id).find(x=>x.q==='太阳的三个特点是什么？')?.key||''
 soulRequested=''
 const prefer=final?'recall':n%2===0?'focus':'bank'
 // Main gameplay is predominantly objective selection: written recall is occasional and on the final shield.
 const eligible=final?list.filter(e=>e.mode==='recall'):list.filter(e=>e.mode!=='recall')
 const options={serial:n,zone:zi,runTag:soul.runTag,record:soulRecords,pending:soul.pending,requested,prefer,exclude:already}
 const chosen=selectEntry(eligible,options)||selectEntry(list.filter(e=>e.mode!=='recall'),options)
 let q=challengeFor(chosen,n+zi*83+1)
 if(q)return q
 // A unit with unavailable bank data falls back to its original fast question, never a different grade.
 const x=deal.duel(3).find(y=>y.auto)||fastOne()
 return {kind:'bank',x}
}
function soulPrompt(q){return q.kind==='focus'?q.task.item.q:q.kind==='recall'?'完成本幕的教材词句记忆口令':textOnly(q.x.q||q.x.tip||q.x.zh||'完成本关知识口令')}
function activateSoulGuard(f){
 if(!soulOn()||!f||f.dead||!f.sh||f.soulReady)return
 if(supplying()){
  f.soulReady=true
  if(station.done===zi){f.soulReady=false;unlockSoulGuard(f);return}
  goal('护盾挡路，点补给站，完成一组题破盾');hud();return
 }
 f.soulQuestion??=nextSoulQuestion(f);f.soulReady=true
 const p=soulProfiles()[0]
 toast('护盾显现 · '+stageTitle(lv,zi),p.name);goal('守关者知识护盾 · 准备后挑战')
 // Voice never gives away the answer; the pupil may continue combat before accepting.
 say({tts:p.name+'说：'+soulPrompt(f.soulQuestion),ttsLang:'zh-CN'}).catch(()=>{})
 hud()
}
function grantSoul(q,result){
 const desc=soulDesc(q),key=desc.key,got=soulAnswer(soul,key,{...result,desc});recordStudy(soulRecords,key,{...result,method:result.method||(q.kind==='recall'?'dictation':'choice')},soul.runTag,soul.serial)
 if(q.kind==='focus'&&result.submitted){
  const prog=(save.mastery??={})[key]??={wins:0}
  /* Choice recognition is separate from the older free recall mastery counter. */
  if(!result.ok||result.assisted)prog.retry=true;else prog.choiceWins=(prog.choiceWins||0)+1
 }
 if(q.kind==='recall'&&result.submitted){if(!result.ok||!result.assisted){rec(q.x,result.ok,{});mark(q.x,result.ok)}}
 if(result.ok){ag(28);ug(18);P.hp=Math.min(P.max,P.hp+(result.assisted?8:14))}
 // Keep the learner's previous progress on incorrect answers; no reset of position or spirit.
 (save.soulReview??={})[lv.id]={...soul.pending};(save.soulCurriculum??={})[lv.id]=soulRecords;keep();hud();keepRun();return got
}
// One compulsory station per zone. Additional refills are voluntary.
let station=null
const supplying=()=>!!lv?.supply&&soulOn()
async function supplyRound(){
 soulBusy=asking=true;mode='panel';need=true;I.fire=false;J.x=J.y=0
 fb.classList.remove('dn');S.freeze();panel(true);hush()
 const box=$('#pan .in'),ctl=new AbortController(),{signal}=ctl
 const check=()=>{if(isResting()||document.hidden)ctl.abort()}
 const timer=setInterval(check,250)
 document.addEventListener('visibilitychange',check)
 const study=(key,result,method)=>{
  if(!key)return
  soul.serial++;recordStudy(soulRecords,key,{submitted:true,...result,method},soul.runTag,station.seed)
  keep()
 }
 try{
  const entries=inventory(lv),seed=station.seed
  let plan=SUPPLY_PLANS.find(p=>p.id===station.plan)||SUPPLY_PLANS[0]
  if(!station.active){
   $('#pan').scrollTop=0
   const plans=plansFor(entries,lv.sub,seed)
   plan=await chooseSupplyPlan(box,plans,lv.sub,signal,()=>ctl.abort())
   if(!plan||signal.aborted||isResting())return
   station.plan=plan.id;station.active=true;station.todo=stationSlots(lv,plan.total);station.retries=[];station.oralRetry=false;keepRun()
  }
  const list=batch(entries,lv.sub,seed,plan.total)
  while(station.todo.length&&!signal.aborted){
   const k=station.todo[0],x=list[k]
   const passed=list.length-station.todo.length
   const r=await choose(x,passed,plan.total,plan.title+' · '+lv.t,Array(passed).fill(true),{signal,leave:()=>ctl.abort()})
   if(!r||signal.aborted||isResting())return
   // Retries and hints are practice, never a second independent mastery check.
   const assisted=!!r.assisted||!!station.retries?.includes(k)
   study(x.supplyKey,{ok:r.right,assisted},'choice')
   note({...r,assisted},r.right);station.todo.shift()
   if(!r.right){station.retries??=[];if(!station.retries.includes(k))station.retries.push(k);station.todo.push(k)}
   keepRun()
  }
  if(signal.aborted||isResting())return
  if(lv.sub!=='math'){
   $('#pan').scrollTop=0
   const task=oralTask(entries,lv.sub,seed)
   if(!await voicePanel(box,task,()=>signal.aborted||isResting(),r=>{
    const assisted=r.assisted||!!station.oralRetry
    study(task.key,{...r,assisted},'oral')
    if(!r.ok){station.oralRetry=true;keepRun()}
   },plan.total))return
   if(signal.aborted||isResting())return
  }
  station.done=zi;station.seed++;station.todo=stationSlots(lv);station.retries=[];station.oralRetry=false;station.active=false;station.plan='basic'
  P.ammo=Math.max(P.ammo,plan.ammo);P.hp=P.max;P.ult=100;soul.spirit=120
  let reward=plan.title+'完成！生命、弹药和技能已补满'
  if(plan.shield){PK.w=Math.min(9,(PK.w||0)+plan.shield);reward+='，获得 '+PK.w+' 次护盾'}
  if(plan.gear){
   const id=GEAR.find(w=>!P.own.includes(w))
   if(id){P.own.push(id);save.own=P.own;keep();A.equip(id);syncAvatarWeapon();pg=0;arms();reward+='，新兵器：'+A.cur.n}
   else{PK.w=Math.max(PK.w||0,5);reward+='，兵器已齐全，护盾升级'}
  }
  keepRun();S.get();toast(reward+'。本区护盾可以直接击破！')
  const f=soulReady()
  if(f){panel(false);await unlockSoulGuard(f)}
  else goal('补给完成，继续前进，瞄准护盾连续射击')
 }catch(err){console.error(err);toast('补给暂未完成，请重新打开补给站。')}
 finally{ctl.abort();clearInterval(timer);document.removeEventListener('visibilitychange',check);hush();panel(false);mode='play';soulBusy=asking=false;P.inv=Math.max(P.inv,2);need=true;hud()}
}
function stationSlots(l,total=5){return Array.from({length:total-(l.sub==='math'?0:1)},(_,i)=>i)}

async function openSoul(withGuide=false){
 if(!soulOn()||mode!=='play'||asking||soulBusy||isResting())return
 if(supplying())return supplyRound()
 const f=soulReady();let q=f?.soulQuestion||nextSoulQuestion()
 if(!q||q.kind!=='focus'&&!q.x)return
 soulBusy=asking=true;soulActiveQuestion=q;soulGuided=withGuide;mode='panel';need=true;I.fire=false;J.x=J.y=0;fb.classList.remove('dn');S.freeze();panel(true)
 const pan=$('#pan'),profiles=soulProfiles();let result={ok:false,submitted:false,assisted:false},gain=null
 try{
  if(q.kind==='recall'){
   let guideThis=withGuide
   for(;;){
    result=await recallTrial({pan,x:q.x,profile:profiles[0],profiles,guided:guideThis,onGuide:summonGuide,sound:S});guideThis=false
    gain=grantSoul(q,result)
    if(!shieldOutcome(result)||f!==boss||ph!==2)break
    f.soulFinalKeys??=[];const key=soulDesc(q).key;if(!f.soulFinalKeys.includes(key))f.soulFinalKeys.push(key)
    if(f.soulFinalKeys.length>=2||!inventory(lv).some(e=>e.mode==='recall'&&!f.soulFinalKeys.includes(e.key)))break
    const next=nextSoulQuestion(f);if(next?.kind!=='recall')break
    q=next;f.soulQuestion=q;soulActiveQuestion=q
   }
  }else if(q.kind==='focus'){
   result=await focusTrial({pan,task:q.task,profile:profiles[0],profiles,local:masteryPool(lv,GRADE.id),allowOral:f===boss,guided:withGuide,onGuide:summonGuide,sound:S})
  }else{
   let x=q.x,assisted=false,proceed=true
   if(withGuide){
    const p=await chooseGuide({pan,profiles,prompt:soulPrompt(q)})
    if(p){summonGuide(p);assisted=true;proceed=await guidePreview({pan,profile:p,prompt:soulPrompt(q),answer:x.t,explanation:x.why||x.steps?.map(a=>a[0]).join('；')});if(proceed)x=again(x)}
    else proceed=false
   }else say({tts:profiles[0].name+'说：'+soulPrompt(q),ttsLang:'zh-CN'}).catch(()=>{})
   if(proceed){
    lastSoulQuiz=null;await quiz([x],profiles[0].name+' · 知识口令',false,{noSkip:true,bossMust:!x.auto})
    result={ok:!!lastSoulQuiz?.ok,submitted:!!lastSoulQuiz?.submitted,assisted:assisted||!!lastSoulQuiz?.assisted||!x.auto}
   }
  }
  gain??=grantSoul(q,result);hush();panel(false);need=true
  if(result.submitted&&f&&!f.dead){
   if(shieldOutcome(result)){await unlockSoulGuard(f,false);toast(gain.gain?'灵力 +'+gain.gain+' · 回到原战场！':'知识护盾解除，继续战斗！',result.assisted?'辅助修炼完成':'独立修炼完成')}
   else{f.soulWrong=true;f.soulReady=true;toast('灵力没有扣除。可召唤仙师、再答，或暂时借力继续。','护盾保留')}
  }else if(result.ok)toast('灵力 +'+gain.gain+'，原地继续战斗！',result.assisted?'辅助修炼':'独立修炼')
 }catch(err){console.error('修炼面板',err);toast('修炼暂未完成，原战场保留。')}
 finally{hush();panel(false);mode='play';soulBusy=asking=false;soulActiveQuestion=null;soulGuided=false;P.inv=Math.max(P.inv,1.25);need=true;hud()}
}
async function unlockSoulGuard(f,deferred=false){
 if(!f||f.dead||!f.sh)return
 f.soulReady=false;f.soulWrong=false;f.soulQuestion=null;f.soulFinalKeys=null;f.strikeNeed=0;f.word=null;f.revengeQ=null;F.shield(f,false);S.shbreak()
 mode='watch';need=true;shake=.45;goal('知识护盾已解除 · 继续自由战斗')
 if(f===boss){ph++;bt=0;f.froze=2.2;strike(f,Math.round(f.max*.12));if(ph===3)P.ult=100}
 else{f.froze=1.5;strike(f,Math.round(f.max*(deferred?.18:.42)))}
 ag(30);await wait(450);mode='play';hud()
}
async function borrowSoul(){
 if(!soulOn()||mode!=='play'||asking||isResting())return
 const f=soulReady();if(!f||!f.soulWrong||f===boss||!deferSoul(soul,zi))return
 asking=true;await unlockSoulGuard(f,true);asking=false;keepRun();hud();toast('借用15灵力继续战斗，本题仍在待复练。','暂时破盾')
}
// ───── 第三人称越肩古风名将化身（分体可下蹲 + 实体 3D 武器 + 3D 挥刀斩击） ─────
let thirdPerson=true,avatar=null
const backTexCache={}
const fitAvatarAspect=tx=>{if(!avatar||avatar.tex!==tx||!tx.image?.width)return;const sx=clamp((tx.image.width/Math.max(1,tx.image.height))*1.92/1.18,.88,1.52);avatar.lowerCard.scale.x=avatar.upperCard.scale.x=sx}
const backTexOf=h=>{const u=backImg(h);return backTexCache[u]??=Object.assign(new THREE.TextureLoader().load(u,fitAvatarAspect),{colorSpace:THREE.SRGBColorSpace,anisotropy:4})}
function slicePlane(w,h,v0,v1){
  const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setY(i,v0+(v1-v0)*uv.getY(i))
  uv.needsUpdate=true;return g
}
const PROP_FIT={
  gun:[1.42,.38,.28,-.34,.06,.20,-.08],
  shot:[1.36,.38,.26,-.32,.06,.20,-.08],
  rocket:[1.24,.42,.40,-.24,.04,.16,-.06],
  staff:[1.32,.40,.28,-.34,.36,.22,-.22],
  bow:[1.18,.40,.38,-.38,.05,.22,-.28],
  eye:[1.50,.40,.28,-.38,.12,.22,-.16],
  xbow:[1.42,.38,.30,-.34,.06,.20,-.08],
  qin:[1.52,.42,.34,-.34,.06,.36,-.10],
  book:[1.68,.42,.38,-.38,-.10,.24,-.06],
  fan:[1.82,.42,.36,-.34,.12,.34,-.18],
  blade:[1.38,.38,.26,-.30,0,0,0]
}
function buildMeleeSword(col){
  const g=new THREE.Group
  const sh=new THREE.Shape()
  sh.moveTo(-.032,0);sh.lineTo(-.04,.74);sh.quadraticCurveTo(-.032,.98,.085,1.16);sh.quadraticCurveTo(.072,.74,.048,.42);sh.lineTo(.038,0)
  const eg=new THREE.ExtrudeGeometry(sh,{depth:.014,bevelSize:.01,bevelThickness:.008,bevelSegments:2});eg.translate(0,0,-.007)
  const steel=W.Std({color:0xf0f6ff,emissive:col,emissiveIntensity:.28,metalness:.92,roughness:.18})
  const gold=W.Std({color:0xf2c96b,emissive:0x6a4408,emissiveIntensity:.35,metalness:.95,roughness:.22})
  const edge=new THREE.MeshBasicMaterial({color:col,toneMapped:false})
  const grip=W.Std({color:0x1b1e2a,roughness:.72})
  const blade=new THREE.Mesh(eg,steel);blade.position.y=.12;g.add(blade)
  const glowBar=new THREE.Mesh(new THREE.BoxGeometry(.016,.84,.024),edge);glowBar.position.set(-.028,.54,0);g.add(glowBar)
  const guard=new THREE.Mesh(new THREE.BoxGeometry(.22,.042,.065),gold);guard.position.set(0,.11,0);g.add(guard)
  const hilt=new THREE.Mesh(new THREE.CylinderGeometry(.025,.028,.24,10),grip);hilt.position.y=-.02;g.add(hilt)
  const pom=new THREE.Mesh(new THREE.OctahedronGeometry(.045),edge);pom.position.y=-.16;g.add(pom)
  const tipG=W.glow(col,.65,.78);tipG.position.set(.04,1.15,0);g.add(tipG)
  return g
}
function buildSlashArc(col){
  const ag=new THREE.BufferGeometry(),p=[],u=[],ix=[],n=42
  for(let i=0;i<=n;i++){
    const a=-1.75+3.5*i/n
    for(const r of[.82,2.52]){
      p.push(Math.sin(a)*r,Math.cos(a)*r*.24,-Math.cos(a)*r)
      u.push(i/n,r>1.2?1:0)
    }
    if(i<n){const k=i*2;ix.push(k,k+1,k+2,k+2,k+1,k+3)}
  }
  ag.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
  ag.setAttribute('uv',new THREE.Float32BufferAttribute(u,2))
  ag.setIndex(ix)
  const mat=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    uniforms:{k:{value:0},c:{value:new THREE.Color(col)}},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 u;uniform float k;uniform vec3 c;void main(){float h=smoothstep(k*1.55-.88,k*1.55,u.x)*step(u.x,k*1.55);float e=pow(u.y,1.65);gl_FragColor=vec4(mix(c,vec3(1.,.98,.86),pow(e,2.6)),h*e*(1.-k)*2.35);}'
  })
  const m=new THREE.Mesh(ag,mat);m.visible=false;m.frustumCulled=false;m.renderOrder=6;m.position.set(0,1.12,-.18);return m
}
function disposeGroup(g){
  if(!g)return
  g.traverse(o=>{if(o.isMesh){o.geometry?.dispose?.();o.material?.dispose?.()}})
}
function syncAvatarWeapon(){
  if(!avatar)return
  if(avatar.wep){avatar.wepPivot.remove(avatar.wep);disposeGroup(avatar.wep);avatar.wep=null}
  const id=A.cur?.id||'gun',fit=PROP_FIT[id]||PROP_FIT.gun
  const w=A.prop(HERO[hero],id,armLv(id))
  w.scale.setScalar(fit[0])
  if(id==='blade'&&w.L){w.R.position.set(.05,-.04,-.10);w.L.position.set(-.78,-.04,-.10)}
  const fls=W.glow(HERO[hero].c,1.15,.85);fls.position.copy(w.muz);fls.visible=false;w.add(fls)
  avatar.wepPivot.add(w)
  avatar.wep=w;avatar.wepId=id;avatar.wepFit=fit;avatar.wepFlash=fls
}
function buildAvatar(){
  if(avatar?.g){disposeGroup(avatar.g);scene.remove(avatar.g)}
  const col=HERO[hero].c,g=new THREE.Group,body=new THREE.Group;g.add(body)
  const sh=new THREE.Mesh(new THREE.CircleGeometry(.48,20),new THREE.MeshBasicMaterial({map:W.glowTex,color:0x060b18,transparent:true,opacity:.68,depthWrite:false}))
  sh.rotation.x=-Math.PI/2;sh.position.y=.03;sh.renderOrder=1;g.add(sh)
  const ring=new THREE.Mesh(new THREE.RingGeometry(.38,.47,28),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}))
  ring.rotation.x=-Math.PI/2;ring.position.y=.045;ring.renderOrder=2;g.add(ring)
  const tex=backTexOf(hero),mat=new THREE.MeshBasicMaterial({map:tex,color:0xffffff,transparent:true,alphaTest:.16,side:THREE.DoubleSide})
  const lower=new THREE.Group,upper=new THREE.Group
  const lowerCard=new THREE.Mesh(slicePlane(1.18,.845,0,.44),mat);lowerCard.position.set(0,.4225,0);lower.add(lowerCard)
  const upperCard=new THREE.Mesh(slicePlane(1.18,1.075,.44,1),mat);upperCard.position.set(0,.5375,0);upper.add(upperCard)
  upper.position.set(0,.845,0)
  body.add(lower,upper)
  const halo=new THREE.Group;halo.position.set(0,.40,.22)
  halo.add(new THREE.Mesh(new THREE.TorusGeometry(.30,.011,6,28),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.45,depthWrite:false,blending:THREE.AdditiveBlending})))
  for(let j=0;j<4;j++){const a=j*Math.PI/2,gm=new THREE.Mesh(new THREE.OctahedronGeometry(.024),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.78,depthWrite:false}));gm.position.set(Math.cos(a)*.30,Math.sin(a)*.30,0);halo.add(gm)}
  upper.add(halo)
  const wepPivot=new THREE.Group;upper.add(wepPivot)
  const bladePivot=new THREE.Group;bladePivot.position.set(.48,.36,-.18);bladePivot.visible=false
  const meleeSword=buildMeleeSword(col);bladePivot.add(meleeSword);upper.add(bladePivot)
  const slashArc=buildSlashArc(col);g.add(slashArc)
  const chargeHalo=buildChargeHalo(col);g.add(chargeHalo)
  scene.add(g)
  avatar={g,body,lower,upper,lowerCard,upperCard,card:upperCard,sh,ring,halo,wepPivot,wep:null,wepId:'',wepFit:PROP_FIT.gun,wepFlash:null,bladePivot,meleeSword,slashArc,chargeHalo,mat,tex}
  fitAvatarAspect(tex);syncAvatarWeapon()
  g.visible=thirdPerson&&mode!=='load'
  A.view.hold.visible=!thirdPerson
}
const muzzlePos=()=>{if(thirdPerson&&avatar){avatar.g.updateMatrixWorld(true);if(avatar.wep?.muz)return avatar.wep.localToWorld(avatar.wep.muz.clone());return avatar.wepPivot.getWorldPosition(new V3)}return A.muzzle()}
const camAdv=$('#camAdv')
function setCam(tp){thirdPerson=!!tp;if(camAdv)camAdv.textContent=thirdPerson?'第一人称':'第三人称';if(avatar)avatar.g.visible=thirdPerson&&mode!=='load';A.view.hold.visible=!thirdPerson;need=true}
if(camAdv)camAdv.onclick=()=>{S.ui();setCam(!thirdPerson);toast(thirdPerson?'第三人称越肩视角（展示国风名将）':'第一人称武器视角')}

// ───── 操作 ─────
const gl=$('#gl'),st=$('#stick');let sid=null,lid=null,lx,ly,sx,sy
gl.addEventListener('pointerdown',e=>{if(mode!=='play')return;const p=pt(e),{w:vw,h:vh}=viewSize();if(sid===null&&p.x<vw*.46&&p.y>vh*.25){sid=e.pointerId;const half=(st.offsetWidth||118)/2;sx=clamp(p.x,half+8,vw*.46);sy=clamp(p.y,half+48,vh-half-8);st.classList.add('on');st.style.cssText=`left:${sx-half}px;top:${sy-half}px;bottom:auto`;J.on=true}else if(lid===null){lid=e.pointerId;lx=p.x;ly=p.y}grab(gl,e)})
let lookT=-9;const look=(x,y,k=1)=>{lookT=T;const s=(camera.aspect<1?.0062:.0045)*k;P.yaw-=x*s;P.pitch=clamp(P.pitch-y*s,-1.1,1.1);turn=clamp(turn-x*.05,-1,1)}
gl.addEventListener('pointermove',e=>{const p=pt(e);if(e.pointerId===sid){const x=p.x-sx,y=p.y-sy,d=Math.min(1,Math.hypot(x,y)/46),a=Math.atan2(y,x);J.x=Math.cos(a)*d;J.y=Math.sin(a)*d;st.firstElementChild.style.transform=`translate(${J.x*46}px,${J.y*46}px)`}else if(e.pointerId===lid){look(p.x-lx,p.y-ly);lx=p.x;ly=p.y}})
const up=e=>{if(e.pointerId===sid){sid=null;J.on=false;J.x=J.y=0;st.classList.remove('on');st.style.cssText='';st.firstElementChild.style.transform=''}if(e.pointerId===lid)lid=null};gl.addEventListener('pointerup',up);gl.addEventListener('pointercancel',up)
const fb=$('#fire');let fx0,fy0;fb.onpointerdown=e=>{e.preventDefault();grab(fb,e);const p=pt(e);I.fire=true;fx0=p.x;fy0=p.y;fb.classList.add('dn')};fb.onpointermove=e=>{if(I.fire&&e.buttons){const p=pt(e);look(p.x-fx0,p.y-fy0,.8);fx0=p.x;fy0=p.y}};fb.onpointerup=fb.onpointercancel=()=>{I.fire=false;fb.classList.remove('dn')}
// 标准大众手游默认自由摇杆手动操控；点“自动”可按需开启自动奔跑
const walk=on=>{P.stop=!on;const b=$('#walk');b.textContent=on?'停':'自动';b.classList.toggle('go',on);if(!fight&&mode==='play')goal(on?'自动前进中（推摇杆随时接管）':barriers.length?'推摇杆前进 · 遇路障先开火':'推摇杆前进 · 遇怪先开火')};$('#walk').onpointerdown=e=>{e.preventDefault();S.ui();walk(P.stop)}
function auto(dt){if(P.stop||fight||mode!=='play'||T<P.hold)return null;let tz=P.z-3.6,tx=pathX(tz);const g=W.zone.gate.position;if(P.z-g.z<7){tx=g.x;tz=g.z-1}else for(const p of pick){const d=P.z-p.g.position.z;if(d>.2&&d<9){tx=p.g.position.x;tz=p.g.position.z;break}}
 let x=tx-P.x,z=Math.min(-.4,tz-P.z);for(const m of rockD)if(m.z<P.z+.6&&P.z-m.z<3.4&&Math.abs(m.x-P.x)<1.9)x+=(P.x>=m.x?1:-1)*2.6;const l=Math.hypot(x,z);x/=l;z/=l;if(lid===null&&T-lookT>.9){const y=Math.atan2(-(tx-P.x),Math.max(2.4,P.z-tz)),d=Math.atan2(Math.sin(y-P.yaw),Math.cos(y-P.yaw)),k=Math.min(1,dt*2.6);P.yaw+=d*k;P.pitch+=(.03-P.pitch)*k}return{x:x*.8,z:z*.8}}
$('#dash').onpointerdown=e=>{e.preventDefault();dash()};$('#ult').onpointerdown=e=>{e.preventDefault();ult()};$('#load').onclick=()=>soulOn()?openSoul(false):reload();$('#soulGuide').onclick=()=>openSoul(true);$('#soulPass').onclick=()=>borrowSoul();$('#ps').onclick=()=>pause()
const mb=$('#melee');
let actTagTimer=0
function showAct(txt,gold=false){
  const el=$('#actTag');if(!el)return
  el.textContent=txt;el.classList.toggle('gold-act',!!gold)
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on')
  clearTimeout(actTagTimer);actTagTimer=setTimeout(()=>el.classList.remove('on'),1600)
}
function spdFlash(ms=340){const e=$('#spdVig');if(!e)return;e.animate([{opacity:.92},{opacity:0}],{duration:ms})}
function spawnGhost(col){
  if(!thirdPerson||!avatar?.tex)return
  AFX.spawnAfterimage({pos:new V3(P.x,P.y+P.jumpY,P.z),yaw:P.yaw,tex:avatar.tex,sx:avatar.upperCard?.scale?.x||1,color:col||HERO[hero].c,crouchK:P.slideT>0?.82:P.crouchK,tiltX:P.slideT>0?-.44:0,flipX:P.flipT>0?-(1-P.flipT/.44)*Math.PI*2:0})
}
function startMeleeHold(){
  if(mode!=='play')return
  P.chargeHold=true;P.chargeT=0;mb?.classList.add('dn')
}
function releaseMeleeHold(){
  if(!P.chargeHold)return
  const charged=P.chargeT>=.34
  P.chargeHold=false;P.chargeT=0
  if(mb){mb.classList.remove('dn','chg');mb.style.removeProperty('--chg')}
  if(mode!=='play')return
  if(charged)fireChargeWave();else doMelee()
}
if(mb){
  mb.onpointerdown=e=>{e.preventDefault();grab(mb,e);startMeleeHold()}
  mb.onpointerup=()=>releaseMeleeHold()
  mb.onpointercancel=()=>{P.chargeHold=false;P.chargeT=0;mb.classList.remove('dn','chg');mb.style.removeProperty('--chg')}
}
const crb=$('#crouch');if(crb)crb.onpointerdown=e=>{e.preventDefault();toggleCrouch()}
const jpb=$('#jump');if(jpb)jpb.onpointerdown=e=>{e.preventDefault();doJump()}
const fsAdv=$('#fsAdv')
const syncFs=()=>{if(fsAdv)fsAdv.textContent=landLabel()}
if(fsAdv){
  syncFs();document.addEventListener('fullscreenchange',syncFs);addEventListener('resize',syncFs);addEventListener('landchange',syncFs)
  fsAdv.onclick=async()=>{await toggleLand(msg=>toast(msg));syncFs()}
}
addEventListener('keydown',e=>{const rep=!!I.keys[e.code];I.keys[e.code]=1;if(mode!=='play')return;if(e.code==='Space'){I.fire=true;e.preventDefault()}if(!rep&&e.code==='ShiftLeft')dash();if(!rep&&e.code==='KeyE')startMeleeHold();if(!rep&&e.code==='KeyC')toggleCrouch();if(!rep&&e.code==='KeyV')doJump();if(!rep&&e.code==='KeyQ')ult();if(!rep&&e.code==='KeyR'){soulOn()?openSoul(false):reload()}if(!rep&&e.code==='KeyF')walk(P.stop);const n=/^Digit/.test(e.code)&&bar()[+e.code.slice(-1)-1];if(n)sw(n.id)});addEventListener('keyup',e=>{I.keys[e.code]=0;if(e.code==='Space')I.fire=false;if(e.code==='KeyE')releaseMeleeHold()})
for(const t of['gesturestart','contextmenu','dblclick'])document.addEventListener(t,e=>e.preventDefault())
function doSlide(){
  if(mode!=='play'||P.jumpY>.08||P.slideT>0)return
  const m=dir(),fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw)
  P.slideX=m.l>.15?m.x:fx;P.slideZ=m.l>.15?m.z:fz
  P.slideT=.44;P.slideSpk=0;P.crouch=true;P.inv=Math.max(P.inv,.36);P.fovKick=Math.max(P.fovKick,5.5)
  S.slide();spdFlash(320);spawnGhost();showAct('💨 疾风滑铲！')
  hud()
}
function toggleCrouch(v){
  if(mode!=='play')return
  if(v===undefined&&P.jumpY>.35&&!P.airSlam){
    P.airSlam=true;P.jumpVy=Math.min(P.jumpVy,-17);P.slashStyle=3;P.slashT=.44;P.slashCool=.38;S.sword(3);showAct('☄ 流星坠地斩！',true);return
  }
  if(v===undefined&&!P.crouch&&P.jumpY<=.08&&P.move>.32&&P.slideT<=0)return doSlide()
  P.crouch=v===undefined?!P.crouch:!!v
  if(!P.crouch)P.slideT=0
  S.crouch(P.crouch);hud()
}
function doJump(){
  if(mode!=='play')return
  if(P.jumpY<=.06&&P.jumpCount===0){
    P.crouch=false;P.slideT=0;P.jumpCount=1;P.jumpVy=7.4;P.jumpY=.07;P.airSlam=false;P.flipT=0
    S.jump();FX.spark(new V3(P.x,P.y+.08,P.z),8,[HERO[hero].c,0xffffff],{v:3.2,up:1.2,s:.12,l:.3});hud();return
  }
  if(P.jumpCount===1&&P.jumpY>.06&&!P.airSlam){
    P.jumpCount=2;P.jumpVy=7.7;P.flipT=.44;P.inv=Math.max(P.inv,.28);P.fovKick=Math.max(P.fovKick,4.2)
    S.doubleJump();AFX.spawnDoubleJumpRing(new V3(P.x,P.y+P.jumpY,P.z),HERO[hero].c);spawnGhost(0xffe484);showAct('✦ 踏云二段跳！');hud()
  }
}
function fireChargeWave(){
  if(mode!=='play')return
  if(soulOn()){if(!spendSoul(soul,6)){toast('灵力不足，普通斩击仍可用。召唤仙师可修炼。');return doMelee()}keepRun()}
  const col=HERO[hero].c,d=fwd();d.y=0;if(d.lengthSq()<.01)d.set(-Math.sin(P.yaw),0,-Math.cos(P.yaw));d.normalize()
  shotSeq++;const seq=shotSeq
  P.crouch=false;P.slideT=0;P.slashStyle=3;P.slashT=.46;P.slashCool=.36;P.fovKick=Math.max(P.fovKick,6.8);shake=Math.max(shake,.22)
  S.chargeWave();spdFlash(380);spawnGhost(0xffd970);showAct('⚡ 蓄力月牙剑气波！',true)
  if(avatar?.slashArc){
    avatar.slashArc.visible=true;avatar.slashArc.material.uniforms.c.value.set(0xffd970);avatar.slashArc.material.uniforms.k.value=.01
    avatar.slashArc.rotation.set(0,0,.18);avatar.slashArc.scale.set(1.45,1.25,1.45)
  }
  const orig=new V3(P.x,P.y+1.1+P.jumpY,P.z).addScaledVector(d,.8)
  const dmg=96*armK('blade')
  AFX.spawnChargeWave({pos:orig,dir:d,color:col,speed:24,radius:2.6,life:.72,onStep(w){
    for(const cr of[...crates])if(!cr.dead&&!w.hit.has(cr)&&cr.pos.distanceTo(w.pos)<w.radius+cr.r){w.hit.add(cr);smashCrate(cr)}
    for(const ob of[...barriers])if(!ob.dead&&!w.hit.has(ob)&&ob.pos.distanceTo(w.pos)<w.radius+ob.r){w.hit.add(ob);hitBarrier(ob,2,ob.pos,seq);AFX.spawnCrossSlash(ob.pos,0xffd970,.9)}
    for(const f of[...F.foes])if(!f.dead&&!w.hit.has(f)&&f.pos().distanceTo(w.pos)<w.radius+f.r){
      w.hit.add(f);const p=f.pos();AFX.spawnCrossSlash(p,0xffd970,1.05);FX.spark(p,20,[0xffd970,col,0xffffff],{v:8,s:.2,l:.4})
      damage(f,dmg*rnd(1.12,.92),'c',p,2);addCombo(true)
    }
  }})
  hud()
}
function landAirSlam(){
  P.airSlam=false;const pos=new V3(P.x,P.y+.18,P.z),col=HERO[hero].c
  FX.ring(pos,0xffd970,7.2,.46);FX.boom(pos,col,.85);FX.spark(pos,24,[0xffd970,col,0xffffff],{v:8,up:3.5,s:.2,l:.45})
  AFX.spawnImpactBurst(pos,col,true);AFX.spawnCrossSlash(pos.clone().add(new V3(0,.8,0)),0xffd970,1.2)
  S.slam();shake=Math.max(shake,.40);P.fovKick=Math.max(P.fovKick,6.5);P.landSquash=1;spdFlash(340);showAct('☄ 流星坠地斩！',true)
  const seq=++shotSeq,dmg=82*armK('blade');let hits=0
  for(const cr of[...crates])if(!cr.dead&&cr.pos.distanceTo(pos)<6.8){smashCrate(cr);hits++}
  for(const ob of[...barriers])if(!ob.dead&&ob.pos.distanceTo(pos)<6.5+ob.r){hitBarrier(ob,2,ob.pos,seq);hits++}
  for(const f of[...F.foes])if(f.pos().distanceTo(pos)<6.5+f.r){damage(f,dmg*rnd(1.12,.92),'c',f.pos(),2);hits++}
  if(hits)addCombo(true)
}
function doMelee(){
  if(mode!=='play'||P.slashCool>0)return
  const airborne=P.jumpY>.26,col=HERO[hero].c
  shotSeq++
  // 极限闪避后 2.6 秒内挥刀：瞬身金光十字斩反击！
  if(P.counterT>0){
    P.counterT=0;P.crouch=false;P.slideT=0;P.slashStyle=3;P.slashT=.46;P.slashCool=.30;P.inv=Math.max(P.inv,.5);P.fovKick=Math.max(P.fovKick,7.5)
    spawnGhost(0xffd970);S.chargeWave();spdFlash(400);showAct('⚡ 刹那瞬斩反击！',true)
    const a=aim(1.3)
    if(a&&!a.f.isBarrier){
      const tp=a.f.pos(),v=tp.clone().sub(new V3(P.x,P.y,P.z)),l=Math.hypot(v.x,v.z)
      if(l>1.8&&l<14){P.x=cl(tp.x-v.x/l*1.9,tp.z-v.z/l*1.9);P.z=tp.z-v.z/l*1.9;spawnGhost(col)}
      AFX.spawnCrossSlash(tp,0xffd970,1.35);AFX.spawnImpactBurst(tp,col,true)
      damage(a.f,118*armK('blade'),'c',tp,2);addCombo(true);hitStop=Math.max(hitStop,.052)
    }else fireChargeWave()
    if(avatar?.slashArc){avatar.slashArc.visible=true;avatar.slashArc.material.uniforms.c.value.set(0xffd970);avatar.slashArc.material.uniforms.k.value=.01;avatar.slashArc.rotation.set(0,0,.05);avatar.slashArc.scale.set(1.45,1.25,1.45)}
    hud();return
  }
  if(airborne){
    if(P.jumpCount===1&&P.jumpVy>.5){
      // 一段跳上升期：空中旋斩（滞空横扫）
      P.jumpVy=2.8;P.slashStyle=3;P.slashT=.38;P.slashCool=.26;P.slashDir=1;S.sword(2);spawnGhost(col);showAct('🌀 空中旋斩！')
      if(avatar?.slashArc){avatar.slashArc.visible=true;avatar.slashArc.material.uniforms.c.value.set(col);avatar.slashArc.material.uniforms.k.value=.01;avatar.slashArc.rotation.set(0,0,.08);avatar.slashArc.scale.set(1.25,1.1,1.25)}
      const seq=shotSeq,orig=new V3(P.x,P.y+P.jumpY+1,P.z),dmg=56*armK('blade')
      for(const cr of[...crates])if(!cr.dead&&cr.pos.distanceTo(orig)<5.8)smashCrate(cr)
      for(const ob of[...barriers])if(!ob.dead&&ob.pos.distanceTo(orig)<5.6+ob.r)hitBarrier(ob,2,ob.pos,seq)
      for(const f of[...F.foes])if(f.pos().distanceTo(orig)<5.8+f.r){AFX.spawnCrossSlash(f.pos(),col,.85);damage(f,dmg,'c',f.pos(),2);addCombo()}
      hud();return
    }
    P.airSlam=true;P.jumpVy=Math.min(P.jumpVy,-16.5);P.slashStyle=3;P.slashT=.42;P.slashCool=.38;P.slashDir=1
    S.sword(3);if(!thirdPerson)A.slash(0xffd970);spawnGhost(0xffd970);showAct('☄ 流星坠地斩！',true)
    if(avatar?.slashArc){avatar.slashArc.visible=true;avatar.slashArc.material.uniforms.c.value.set(0xffd970);avatar.slashArc.material.uniforms.k.value=.01;avatar.slashArc.rotation.set(.45,0,0);avatar.slashArc.scale.set(1.25,1.25,1.25)}
    return
  }
  P.slashCombo=(T-P.slashLast<1.15)?(P.slashCombo%3)+1:1
  P.slashLast=T;P.slashStyle=P.slashCombo;P.slashDir=P.slashCombo===2?-1:1
  P.slashT=P.slashCombo===3?.46:.34;P.slashCool=P.slashCombo===3?.34:.22
  if(P.crouch){P.crouch=false;P.slideT=0}
  S.sword(P.slashCombo);A.view.swing=1;if(!thirdPerson)A.slash(P.slashCombo===3?0xffd970:col)
  if(P.slashCombo===3){showAct('🔥 360° 旋风斩！',true);P.fovKick=Math.max(P.fovKick,4.5);spawnGhost(0xffd970)}
  if(avatar?.slashArc){
    const spin=P.slashCombo===3
    avatar.slashArc.visible=true
    avatar.slashArc.material.uniforms.c.value.set(spin?0xffd970:col)
    avatar.slashArc.material.uniforms.k.value=.01
    avatar.slashArc.rotation.set(0,0,spin?.05:P.slashDir*.34)
    avatar.slashArc.scale.set(P.slashDir*(spin?1.36:1.08),spin?1.2:1.05,spin?1.36:1.08)
  }
  const a=aim(.82)
  if(a){
    const v=a.f.pos().sub(new V3(P.x,P.y+1.2,P.z)),l=Math.hypot(v.x,v.z),r=a.f.r||1.4
    if(l<10&&l>r+1.5)P.lunge={x:v.x/l,z:v.z/l,l:Math.min(l-r-1.1,5.2)}
  }
  const seq=shotSeq,combo=P.slashCombo,baseDmg=48*armK('blade')*(combo===3?1.55:combo===2?1.15:1),range=combo===3?6.4:5.8
  setTimeout(()=>{
    if(mode!=='play')return
    const d=fwd(),orig=new V3(P.x,P.y+1.15,P.z);let hits=0
    for(const cr of[...crates])if(!cr.dead&&cr.pos.distanceTo(orig)<range+1.2){smashCrate(cr);hits++}
    for(const ob of[...barriers])if(!ob.dead&&ob.pos.distanceTo(orig)<range+ob.r){hitBarrier(ob,2,ob.pos,seq);hits++}
    for(const f of[...F.foes]){
      const v=f.pos().sub(orig),l=v.length()
      if(l<range+f.r&&(combo===3||l<3.8||v.clone().normalize().dot(d)>.2)){
        const p=orig.clone().addScaledVector(v.clone().normalize(),Math.max(1,l-f.r*.8))
        FX.spark(p,combo===3?22:16,[combo===3?0xffd970:col,0xffffff],{v:8.5,s:.18,l:.36})
        if(combo===3)AFX.spawnCrossSlash(p,0xffd970,.95)
        const cr=combo===3||Math.random()<.28
        damage(f,baseDmg*(cr?1.6:1)*rnd(1.1,.92),cr?'c':'',p,2);hits++
      }
    }
    if(combo===3)AFX.spawnImpactBurst(new V3(P.x,P.y+.1,P.z),0xffd970,false)
    if(hits){S.slash();addCombo(combo===3);shake=Math.max(shake,combo===3?.18:.10)}
  },95)
  hud()
}
function dash(){if(mode!=='play'||P.dash>((hero==='wind'||hero==='pinwheel')?-.12:-.5))return;P.dash=.26;P.ghostCd=0;P.fovKick=Math.max(P.fovKick,5.2);spdFlash(260);spawnGhost();const m=dir();if(!m.x&&!m.z){if(P.crouch){P.dx=-Math.sin(P.yaw);P.dz=-Math.cos(P.yaw)}else{const s=Math.random()<.5?-1:1;P.dx=Math.cos(P.yaw)*s;P.dz=-Math.sin(P.yaw)*s}}else{P.dx=m.x;P.dz=m.z}if(P.crouch){P.roll=.36;P.inv=.48;FX.spark(new V3(P.x,P.y+.15,P.z),10,[HERO[hero].c,0xffe8a0],{v:3.6,up:1.4,s:.14,l:.35});S.roll();showAct('🌀 战术前滚翻！')}else{P.inv=.35;S.blade();showAct('⚡ 瞬影闪避！')}}
function dir(){let x=J.x,y=J.y;const k=I.keys;if(k.KeyA||k.ArrowLeft)x-=1;if(k.KeyD||k.ArrowRight)x+=1;if(k.KeyW||k.ArrowUp)y-=1;if(k.KeyS||k.ArrowDown)y+=1;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}const c=Math.cos(P.yaw),s=Math.sin(P.yaw);return{x:x*c+y*s,z:-x*s+y*c,l:Math.min(1,l)}}

// ───── 连击与打击顿帧 + 路边可砍碎补给箱 + 蹲/跳闪避预警波 ─────
let comboN=0,comboT=0,hitStop=0,crates=[],waves=[],waveCd=6,warnT=0
function addCombo(heavy=false){
  comboN++;comboT=3.2
  if(comboN>=2)S.combo(comboN)
  if(heavy)hitStop=Math.max(hitStop,.042)
  const el=$('#combo');if(!el)return
  el.querySelector('b').textContent='×'+comboN
  el.classList.toggle('on',comboN>=2)
  if(comboN>=2){el.classList.add('pop');setTimeout(()=>el.classList.remove('pop'),110)}
}
function showWarn(txt,ms=1450){
  const el=$('#warnBanner');if(!el)return
  el.textContent=txt;el.classList.add('on');warnT=ms/1000
}
function clearCrates(){for(const c of crates)scene.remove(c.g);crates=[]}
function spawnCrates(){
  clearCrates()
  const zs=lv.day?[-4,-11]:[-4,-17,-33,-45]
  const wd=Math.max(1.8,W.wide()-.75)
  const wood=W.Std({color:0x9c6b3b,emissive:0x2d1806,emissiveIntensity:.25,roughness:.72})
  const band=W.Std({color:0xf2c96b,emissive:0x6a4810,emissiveIntensity:.35,metalness:.88,roughness:.24})
  zs.forEach((z,i)=>{
    const side=i%2?-1:1,x=pathX(z)+side*wd,y=height(x,z),g=new THREE.Group
    const box=new THREE.Mesh(new THREE.BoxGeometry(.82,.82,.82),wood);box.position.y=.42;g.add(box)
    const bd=new THREE.Mesh(new THREE.BoxGeometry(.87,.14,.87),band);bd.position.y=.42;g.add(bd)
    const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.22),W.Std({color:0xffe484,emissive:0xffb83a,emissiveIntensity:.95,metalness:.4,roughness:.2}))
    gem.position.y=1.12;g.add(gem)
    const gw=W.glow(0xffd066,1.65,.55);gw.position.y=1.12;g.add(gw)
    g.position.set(x,y,z);scene.add(g)
    crates.push({g,gem,x,y,z,r:.95,dead:false,pos:new V3(x,y+.55,z),kind:i%3})
  })
}
function rayCrate(o,d){
  let hit=null
  for(const c of crates){
    if(c.dead)continue
    const v=c.pos.clone().sub(o),s=v.dot(d);if(s<0||s>28)continue
    const q=v.lengthSq()-s*s
    if(q<c.r*c.r){const h=Math.max(.4,s-Math.sqrt(c.r*c.r-q));if(!hit||h<hit.h)hit={h,c}}
  }
  return hit
}
function smashCrate(c){
  if(!c||c.dead)return
  c.dead=true;scene.remove(c.g);crates=crates.filter(x=>x!==c)
  FX.boom(c.pos,0xffd066,.65);FX.spark(c.pos,18,[0xffd970,0xd49652,0xffffff],{v:6.5,up:2.5,s:.18,l:.45});S.crate();addCombo()
  if(c.kind===1&&P.hp<P.max*.92){P.hp=Math.min(P.max,P.hp+16);toast('劈碎补给箱！生命 +16')}
  else if(c.kind===2){save.dust+=2;got+=2;keep();ug(10);toast('劈碎补给箱！星尘 +2，绝招 +10')}
  else{ag(20);toast('劈碎补给箱！弹药 +20')}
  hud()
}
function clearWaves(){for(const w of waves)scene.remove(w.g);waves=[];warnT=0;$('#warnBanner')?.classList.remove('on')}
function spawnWave(kind){
  const f=F.foes.find(x=>!x.dead&&x.rise>=.8&&x.g.position.z<P.z-3.5)
  const z0=f?f.g.position.z:P.z-14
  const k=kind||(Math.random()<.5?'high':'low')
  const col=k==='high'?0xff3a5c:0xffae2e,yOff=k==='high'?1.52:.34
  const g=new THREE.Group
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,7.6,10).rotateZ(Math.PI/2),new THREE.MeshBasicMaterial({color:col,toneMapped:false}))
  const halo=new THREE.Mesh(new THREE.BoxGeometry(7.8,k==='high'?.34:.26,.22),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}))
  const gw=W.glow(col,2.6,.75)
  g.add(bar,halo,gw)
  const cx=pathX(z0),y=height(cx,z0)+yOff
  g.position.set(cx,y,z0);scene.add(g)
  waves.push({g,kind:k,z:z0,yOff,sp:9.4,done:false,col})
  S.warn()
  showWarn(k==='high'?'↓ 快按「蹲」躲避高空横扫！':'↑ 快按「跳」跃过贴地冲击！',1500)
}
function stepWaves(dt){
  if(warnT>0){warnT-=dt;if(warnT<=0)$('#warnBanner')?.classList.remove('on')}
  if(mode==='play'&&fight&&F.foes.length){
    waveCd-=dt
    if(waveCd<=0){waveCd=rnd(9.5,6.8);spawnWave()}
  }
  for(const w of[...waves]){
    w.z+=w.sp*dt
    const cx=pathX(w.z),y=height(cx,w.z)+w.yOff
    w.g.position.set(cx,y,w.z)
    if(!w.done&&w.z>=P.z-.75&&w.z<=P.z+1.4){
      w.done=true
      const dodged=(w.kind==='high'&&(P.crouchK>.42||P.slideT>0||P.inv>0))||(w.kind==='low'&&(P.jumpY>.36||P.inv>0))
      if(dodged){
        S.perfectDodge();ug(20);addCombo(true);P.counterT=2.6;P.fovKick=Math.max(P.fovKick,6)
        slow=.28;setTimeout(()=>{if(mode==='play')slow=1},220)
        spdFlash(380);spawnGhost(0xffd970);AFX.spawnImpactBurst(new V3(P.x,P.y+.1,P.z),0x74e8ff,false)
        FX.spark(new V3(P.x,P.y+1,P.z),16,[0xffd970,0x74e8ff],{v:5.5,s:.18,l:.4})
        showAct('⚡ 极限闪避 · 可瞬斩反击！',true)
        toast(w.kind==='high'?'完美下蹲/滑铲闪避！绝招 +20，挥刀触发瞬斩！':'完美跳跃闪避！绝招 +20，挥刀触发瞬斩！','极限闪避');hud()
      }else{
        hurt(12)
      }
    }
    if(w.z>P.z+4.5){scene.remove(w.g);waves.splice(waves.indexOf(w),1)}
  }
}
function updateProg(){
  const bar=$('#progBar'),pin=$('#progPin')
  if(!bar||!W.zone)return
  const hide=!!boss||mode!=='play'
  bar.style.display=hide?'none':''
  if(hide)return
  const pct=clamp((3-P.z)/(LEN+1)*100,0,100)
  bar.querySelector('i').style.width=pct+'%'
  if(pin)pin.textContent=fight?'⚔ 激战中':barriers.length?`路障 ${barriers.length} · ${Math.round(pct)}%`:encs[ei]?`前方敌群 · ${Math.round(pct)}%`:'✦ 前往光门'
}

// ───── 可破坏封印路障（先轰击 → 1 道快题 → 必杀轰碎） ─────
let barriers=[],shotSeq=0
function clearBarriers(){for(const b of barriers)scene.remove(b.g);barriers=[]}
function spawnBarrier(z){
  const cx=pathX(z),y=height(cx,z),g=new THREE.Group,col=0x5ae8ff
  const sm2=W.Std({color:0x6b82ba,emissive:0x1b3060,emissiveIntensity:.45,metalness:.3,roughness:.62})
  const trim=W.Std({color:0xf2c96b,emissive:0x6a4810,emissiveIntensity:.35,metalness:.8,roughness:.28})
  for(const ox of[-1.65,0,1.65]){
    const m=new THREE.Mesh(W.G.rock,sm2),h=ox?2.05:2.55
    m.position.set(ox,h*.45,0);m.scale.set(ox?.58:.72,h*.52,.52);m.rotation.set(rnd(.16,-.16),rnd(3),rnd(.14,-.14));m.castShadow=true;g.add(m)
    const rg=new THREE.Mesh(new THREE.TorusGeometry(ox?.52:.66,.045,6,20),trim)
    rg.rotation.x=Math.PI/2;rg.position.set(ox,.85,0);g.add(rg)
  }
  const core=new THREE.Mesh(new THREE.OctahedronGeometry(.52),W.Std({color:0xffe484,emissive:col,emissiveIntensity:.95,metalness:.5,roughness:.18}))
  core.position.set(0,1.68,.26);g.add(core)
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(4.4,2.45),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.20,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}))
  wall.position.set(0,1.3,0);g.add(wall)
  const gw=W.glow(col,2.9,.46);gw.position.set(0,1.68,.26);g.add(gw)
  g.position.set(cx,y,z);scene.add(g)
  const b={g,core,wall,gw,x:cx,z,y,r:2.35,hits:0,need:2,lastSeq:-1,hurt:0,asking:false,dead:false,warned:false,pos:new V3(cx,y+1.45,z)}
  barriers.push(b);return b
}
function rayBarrier(o,d){
  let hit=null
  for(const b of barriers){
    if(b.dead)continue
    const v=b.pos.clone().sub(o),s=v.dot(d);if(s<0||s>26)continue
    const q=v.lengthSq()-s*s
    if(q<b.r*b.r){const h=Math.max(.5,s-Math.sqrt(b.r*b.r-q));if(!hit||h<hit.h)hit={h,b}}
  }
  return hit
}
function hitBarrier(b,power=1,at,seq=++shotSeq){
  if(!b||b.dead||b.asking||fight||mode!=='play')return
  if(b.lastSeq===seq)return
  b.lastSeq=seq;b.hits=Math.min(b.need,b.hits+power);b.hurt=1
  const p=at||b.pos
  FX.spark(p,14,[0x66f0ff,0xffe082],{v:6,s:.18,l:.4});FX.boom(p,0x5ae0ff,.42);S.shield();S.hit(true);shake=Math.max(shake,.16)
  num(p,b.hits>=b.need?99:38,'z')
  if(b.hits>=b.need)crackBarrier(b)
  else toast('路障出现裂纹！再轰一击破障！')
}
async function crackBarrier(b){
  if(!b||b.dead||b.asking||asking)return
  b.asking=asking=true
  const q=soulOn()?null:fastOne()
  const bad=soulOn()?[]:await quiz([q],'蓄力破障 · 答对轰碎路障！',false,{allowSkip:true})
  if(!bad.length){
    b.dead=true;mode='watch';need=true
    const p=muzzlePos()
    HIT[hero](b.pos.clone(),null,.9,p)
    FX.boom(b.pos,HERO[hero].c,1.45);FX.shatter(b.pos,stoneMat(),22,.38,10);FX.ring(b.pos,0xffd866,7.5,.55);S.shbreak();S.boom(1.1);shake=.55
    scene.remove(b.g);barriers=barriers.filter(x=>x!==b)
    ag(35);ug(18);hud();toast('轰碎路障！继续推进！','破障必杀');goal('推摇杆前进 · 消灭前方敌人')
    await wait(520);mode='play'
  }else{
    b.hits=0;b.asking=false;toast('差一点！再轰击路障换一题冲破它！')
  }
  asking=false;hud()
}

// ───── 射击 ─────
const fwd=()=>new V3(0,0,-1).applyQuaternion(camera.quaternion)
function aim(max=.3){const o=camera.position,d=fwd();let b=null,ba=max;for(const f of F.foes){if(f.rise<.6)continue;const v=f.pos().sub(o),l=v.length(),a=Math.acos(clamp(v.normalize().dot(d),-1,1))-Math.atan(f.r*.6/l);if(a<ba&&l<60){ba=a;b=f}}if(!fight)for(const ob of barriers){if(ob.dead)continue;const v=ob.pos.clone().sub(o),l=v.length();if(l>20)continue;const a=Math.acos(clamp(v.normalize().dot(d),-1,1))-Math.atan(ob.r*.6/l);if(a<ba){ba=a;b={isBarrier:1,b:ob,pos:()=>ob.pos.clone(),r:ob.r}}}return b&&{f:b,a:ba}}
let proc=false;function damage(f,n,c,p,pwHint){if(f.dead)return;if(f.sh){f.sh.material.uniforms.h.value=1;if(f.strikeNeed>0){const pw=pwHint||( /[efz]/.test(c||'')||n>=30?2:1);if(f.lastStrikeSeq!==shotSeq){f.lastStrikeSeq=shotSeq;f.strikeHits=Math.min(f.strikeNeed,(f.strikeHits||0)+pw);FX.spark(p||f.pos(),12,[0xffd866,0x5ae8ff],{v:6,s:.16,l:.35});S.shield();addCombo();shake=Math.max(shake,.11);if(f.strikeHits>=f.strikeNeed){if(!soulOn()||!f.soulReady)triggerStrike(f)}else if(T-(f.say||0)>2.2){f.say=T;toast(soulOn()?'蓄力中！守关者的知识护盾即将显现。':'蓄力中！继续轰击触发必杀答题！')}}return}if(f.word){if(f.lastStrikeSeq!==shotSeq){f.lastStrikeSeq=shotSeq;f.strikeHits=(f.strikeHits||0)+1;S.shield();if(f.strikeHits>=2&&!asking){if(soulOn())activateSoulGuard(f);else reload();}else if(T-(f.say||0)>3.5){f.say=T;toast('再攻击一下或点下方按钮重做错题破盾')}}return}if(Math.random()<.35)S.shield();if(T-(f.say||0)>4){f.say=T;toast(f.elite?'先打碎三个阵眼，护盾才会散':'护盾还没破')}return}n*=heroK(hero)*(1+.25*(PK.dmg||0));if(c!=='c'&&!/[pef]/.test(c||'x')&&Math.random()<((hero==='moon'||hero==='sprout')?.15:0)+.15*(PK.crit||0)){n*=2;c='c'}if(f.froze>0)n*=1.35;n=f.armor(n,c);if(!boss&&n<4&&f.type==='knight'&&T-(f.say||0)>6){f.say=T;toast('盾牌挡住了！用爆炸、闪电、冰箭，或者等它举刀')}f.hit(n,p);num(p||f.pos(),n,c);S.hit(c==='c');addCombo(c==='c');if(!f.dead&&!proc){proc=true;if(Math.random()<((hero==='fire'||hero==='sugar')?.22:0)+.22*(PK.burn||0))f.burn=Math.max(f.burn,2.4);if(PK.ice&&f!==boss&&Math.random()<.12*PK.ice){f.froze=1.6;S.freeze()}if(PK.chain&&Math.random()<.22*PK.chain){const a=f.pos();for(const e of F.foes.filter(e=>e!==f&&!e.sh&&e.pos().distanceTo(a)<9).slice(0,2)){FX.bolt(a,e.pos(),0x9a7bff,.05);damage(e,n*.5/heroK(hero),'e',e.pos())}}proc=false}if(f===boss)hud()}
function bullet(spread,n,w=.022,pw=1){const o=camera.position.clone(),d=fwd(),t=aim(.22);if(t){const q=(!t.f.isBarrier&&t.f.core&&Math.random()<.42?t.f.core.getWorldPosition(new V3):t.f.pos()).sub(o).normalize();d.lerp(q,.98)}d.x+=rnd(spread,-spread);d.y+=rnd(spread,-spread);d.z+=rnd(spread,-spread);d.normalize();let b=null;for(const f of F.foes){const h=f.ray(o,d);if(h&&(!b||h.h<b.h))b={...h,f}}const bh=rayBarrier(o,d);if(bh&&(!b||bh.h<b.h))b={h:bh.h,bar:bh.b};const ch=rayCrate(o,d);if(ch&&(!b||ch.h<b.h))b={h:ch.h,cr:ch.c};let L=b?b.h:60;for(let s=2;s<L;s+=1.2){const x=o.x+d.x*s,z=o.z+d.z*s;if(o.y+d.y*s<height(x,z)){L=s;b=null;break}}const e=o.addScaledVector(d,L);FX.line(muzzlePos(),e,HERO[hero].c,w,.07);if(b?.cr){smashCrate(b.cr)}else if(b?.bar){hitBarrier(b.bar,pw,e,shotSeq);addCombo()}else if(b){FX.spark(e,b.w>1?9:5,b.f.sh?0x5ac8ff:[b.f.c,0xffe0b0],{v:5,s:.13,l:.35});damage(b.f,n*b.w*rnd(1.12,.9),b.w>1?'c':'',e,pw)}else if(L<60)FX.spark(e,3,0xe8c090,{v:3,up:1.5,s:.2,l:.4});return e}
const rk=[];function blast(p,r,n,burn,c=0xff8a2c){FX.boom(p,c,r/4);S.boom(r/5);shake=Math.max(shake,.32);FX.shatter(p,A.model()&&stoneMat(),5,.2,6);for(const cr of[...crates])if(!cr.dead&&cr.pos.distanceTo(p)<r+1.2)smashCrate(cr);for(const b of[...barriers])if(!b.dead&&b.pos.distanceTo(p)<r+b.r)hitBarrier(b,2,b.pos,shotSeq);for(const f of[...F.foes]){const d=f.pos().distanceTo(p)-f.r*.6;if(d<r){damage(f,n*(1-.5*Math.max(0,d)/r),'f',f.pos(),2);if(burn&&!f.sh)f.burn=3.5}}}
let sm;const stoneMat=()=>sm??=W.stone('metal',{color:0x8a7060,metalness:.1,roughness:.9})
function shoot(){const w=A.cur;if(cool>0)return;if(P.ammo<w.cost){if(supplying()){cool=.5;goal('弹药不足，点补给站完成一组题');hud();return}if(soulOn()||scripted()){P.ammo=Math.max(w.cost,18);cool=.48;S.clack();hud();return}else{cool=.35;S.clack();hud();return}}shotSeq++;cool=1/w.rate/(1+.22*(PK.rate||0));P.ammo-=w.cost;const tk2=w.sk?tier(w.sk):0,wk=w.sk?TIER[tk2].k:armK(w.id),recK=P.crouch?.55:1;A.view.kick=Math.min(.24,A.view.kick+w.kick);P.actT=Math.min(1,w.id==='fan'||w.id==='eye'||w.id==='staff'?1:.78);P.pitch=clamp(P.pitch+w.kick*.06*recK,-1.1,1.1);const c=w.sk?TIER[tk2].x:HERO[hero].c,o=camera.position
 const mz=()=>{const m=muzzlePos();FX.flash(m,0xffd9a0,w.id==='shot'?1.1:.62,.05);FX.flash(m,c,w.id==='shot'?1.7:.95,.07);const d=fwd();FX.spark(m,w.id==='shot'?10:3,[0xffe9b0,c],{v:1.4,dx:d.x*6,dy:0,dz:d.z*6,s:.07,l:.2,g:2})}
 if(w.id==='gun'){S.gun();bullet(.012*recK,w.dmg*wk,.022,1);mz();shake=Math.max(shake,.035*recK)}
 else if(w.id==='shot'){S.shot();for(let i=0;i<w.pel;i++)bullet(.052*recK,w.dmg*wk,.016,2);mz();shake=Math.max(shake,.16*recK)}
 else if(w.id==='staff'){S.staff();const a=aim(.42);let p=muzzlePos();FX.flash(p,0xffffff,1.1,.12);if(!a){FX.bolt(p,o.clone().addScaledVector(fwd(),16),0x9a7bff)}else if(a.f.isBarrier){FX.bolt(p,a.f.pos(),0x9a7bff,.08);hitBarrier(a.f.b,2,a.f.pos(),shotSeq)}else{let cur=a.f;const seen=new Set;for(let i=0;i<4&&cur;i++){const q=cur.pos();FX.bolt(p,q,0x9a7bff,.06);FX.spark(q,12,[0xb9a2ff,0xffffff],{v:6,s:.16,l:.4});seen.add(cur);damage(cur,w.dmg*wk*(1-i*.14)*rnd(1.15,.9),'e',q,2);p=q;cur=F.foes.filter(f=>!seen.has(f)&&f.pos().distanceTo(q)<11).sort((a,b)=>a.pos().distanceTo(q)-b.pos().distanceTo(q))[0]}}shake=Math.max(shake,.06)}
 else if(w.sk)magic(w,tk2,w.dmg*wk,c,mz)
 else if(w.id==='rocket'||w.id==='bow'){const r=w.id==='rocket';r?S.rocket():S.bow();const a=aim(.2),d=a?a.f.pos().sub(o).normalize():fwd(),g=new THREE.Group;const b=new THREE.Mesh(r?new THREE.CapsuleGeometry(.09,.3,4,10):new THREE.CylinderGeometry(.014,.014,.9,6),r?W.Std({color:0xd8dde8,metalness:.8,roughness:.3}):new THREE.MeshBasicMaterial({color:0xbfefff}));b.rotation.x=Math.PI/2;g.add(b,W.glow(r?0xff8a2c:0x7fd8ff,r?1.4:.9));g.position.copy(muzzlePos());g.lookAt(g.position.clone().add(d));scene.add(g);rk.push({g,d,v:r?24:46,r,l:2.4,hit:new Set});if(r){mz();shake=.2}}
 else if(w.id==='blade'){S.sword(1);A.slash(c);if(thirdPerson&&avatar?.slashArc){const sd=A.view.side||1;avatar.slashArc.visible=true;avatar.slashArc.material.uniforms.c.value.set(c);avatar.slashArc.material.uniforms.k.value=.01;avatar.slashArc.rotation.set(0,0,sd*.42);avatar.slashArc.scale.set(sd*1.12,1.08,1.12)}const a=aim(.75);if(a&&!a.f.isBarrier){const v=a.f.pos().sub(o),l=Math.hypot(v.x,v.z);if(l<13&&l>a.f.r+2){P.lunge={x:v.x/l,z:v.z/l,l:Math.min(l-a.f.r-1.5,8)}}}setTimeout(()=>{const d=fwd(),orig=new V3(P.x,P.y+1.3,P.z);let n=0;for(const cr of[...crates])if(!cr.dead&&cr.pos.distanceTo(orig)<w.range+1.2){smashCrate(cr);n++}for(const ob of[...barriers])if(!ob.dead&&ob.pos.distanceTo(orig)<w.range+ob.r){hitBarrier(ob,2,ob.pos);n++}for(const f of[...F.foes]){const v=f.pos().sub(orig),l=v.length();if(l<w.range+f.r&&(l<3.4||v.normalize().dot(d)>.3)){const p=orig.clone().addScaledVector(v,Math.max(1,l-f.r*.8));FX.spark(p,16,[c,0xffffff],{v:8,s:.16,l:.35});const cr=Math.random()<.3;damage(f,w.dmg*wk*(cr?2:1)*rnd(1.1,.9),cr?'c':'',p);n++}}if(n){S.slash();shake=Math.max(shake,.09)}},110)}
 hud()}
// ───── 五件神器的招式。t 是第几档：档越高，光越亮，花样越多 ─────
const near=(n,max)=>{const o=camera.position,d=fwd();return F.foes.filter(f=>f.rise>=.6).map(f=>{const v=f.pos().sub(o),l=v.length();return[Math.acos(clamp(v.normalize().dot(d),-1,1))+l*.004,f,l]}).filter(x=>x[0]<max&&x[2]<60).sort((a,b)=>a[0]-b[0]).slice(0,n)}
const pj=[];function magic(w,t,n,c,mz){const o=camera.position.clone(),d=fwd(),mu=muzzlePos(),id=w.id
 if(id==='eye'){S.eye();const a=aim(.28);if(a)d.copy(a.f.pos().sub(o).normalize());const e=o.clone().addScaledVector(d,46);FX.line(mu,e,c,.05+.018*t,.2);FX.line(mu,e,0xffffff,.02+.006*t,.16);if(t>1)for(let i=1;i<3+t;i++)FX.ring(mu.clone().lerp(e,i*.05),c,.5+.12*t,.3,false,camera.quaternion);mz();shake=Math.max(shake,.09);const ch=rayCrate(o,d);if(ch)smashCrate(ch.c);const bh=rayBarrier(o,d);if(bh)hitBarrier(bh.b,2,o.clone().addScaledVector(d,bh.h),shotSeq);for(const f of[...F.foes]){const h=f.ray(o,d);if(!h)continue;const p=o.clone().addScaledVector(d,h.h);FX.spark(p,12+4*t,[c,0xffffff],{v:7,s:.18,l:.4});if(t>2)FX.boom(p,c,.28+.08*t);damage(f,n*h.w*rnd(1.1,.92),h.w>1?'c':'',p,2)}}
 else if(id==='xbow'){S.xbow();const L=near(3,.95);mz();for(let i=0;i<(t>3?4:3);i++){const f=L.length?L[i%L.length][1]:null,g=new THREE.Group,m=new THREE.Mesh(new THREE.OctahedronGeometry(.09+.012*t),new THREE.MeshBasicMaterial({color:c}));m.scale.z=2.6;g.add(m,W.glow(c,.9+.18*t));const q=d.clone().add(new V3((i-1)*.22*Math.cos(P.yaw),rnd(.18,.02),-(i-1)*.22*Math.sin(P.yaw))).normalize();fly({g,d:q,v:30,l:1.6,t:f,n,c,k:'e',turn:9,tr:1+(t>1)},mu)}shake=Math.max(shake,.05)}
 else if(id==='qin'){S.qin();const f=d.clone();f.y=0;f.normalize();for(let i=0;i<3+(t>2);i++)setTimeout(()=>{if(mode!=='play')return;const p=new V3(P.x,0,P.z).addScaledVector(f,2+i*3.2);p.y=height(p.x,p.z)+1.3;FX.ring(p,i%2?0xffffff:c,1.7+i*.75+.15*t,.42,false,camera.quaternion);FX.spark(p,5+3*t,[c,0xffffff],{v:3.4,g:-1,s:.16,l:.6})},i*70);for(const cr of[...crates])if(!cr.dead&&cr.pos.distanceTo(new V3(P.x,P.y+1.3,P.z))<15)smashCrate(cr);for(const ob of[...barriers])if(!ob.dead&&ob.pos.distanceTo(new V3(P.x,P.y+1.3,P.z))<15)hitBarrier(ob,2,ob.pos);let k=0;for(const [,f2,l]of near(9,.62))if(l<15&&k++<7){const p=f2.pos();setTimeout(()=>{if(!f2.dead)damage(f2,n*rnd(1.1,.92),'z',p)},l*16);FX.spark(p,8+3*t,[c,0xffffff],{v:5,s:.18,l:.5});if(t>1&&Math.random()<.1*t)f2.froze=Math.max(f2.froze,.6)}shake=Math.max(shake,.04)}
 else if(id==='book'){S.book();const L=near(4,1.1);for(let i=0;i<3+(t>2)+(t>3);i++){const f=L.length?L[i%L.length][1]:null,g=new THREE.Group,m=new THREE.Mesh(new THREE.PlaneGeometry(.2,.28),new THREE.MeshBasicMaterial({color:0xfff2d0,side:THREE.DoubleSide}));g.add(m,W.glow(c,.95+.16*t,.8));const a=rnd(6.28);fly({g,d:d.clone().add(new V3(Math.cos(a)*.7,Math.abs(Math.sin(a))*.7,Math.sin(a)*.5)).normalize(),v:19,l:2.2,t:f,n,c,k:'e',turn:6.5,spin:1,hop:t>1?1:0,tr:1+(t>1)},mu)}}
 else{S.fan();const g=new THREE.Group,sc=1+.14*t;for(const q of[1,-1]){const h=new THREE.Shape();h.moveTo(0,0);h.quadraticCurveTo(q*.7,.75,q*1.75,.5);h.quadraticCurveTo(q*1.25,.2,q*1.4,-.12);h.quadraticCurveTo(q*.8,-.02,q*.75,-.35);h.quadraticCurveTo(q*.35,-.2,0,-.3);const m=new THREE.Mesh(new THREE.ShapeGeometry(h,10),new THREE.MeshBasicMaterial({color:t?c:0xff8a3c,transparent:true,opacity:.85,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));m.userData.q=q;g.add(m)}const b=new THREE.Mesh(new THREE.OctahedronGeometry(.2),new THREE.MeshBasicMaterial({color:0xfff2c0}));b.scale.set(.7,.8,2.6);g.add(b,W.glow(t?c:0xff8a3c,3.4*sc,.8));g.scale.setScalar(sc*.8);d.y*=.4;fly({g,d:d.normalize(),v:17,l:1.35,n,c:t?c:0xff8a3c,k:'f',wave:1.7+.18*t,burn:1.2+t*.6,tr:4+t,hit:new Set},mu.clone().addScaledVector(d,1.1));shake=Math.max(shake,.13)}}
function fly(p,at){p.g.position.copy(at);p.g.lookAt(at.clone().add(p.d));scene.add(p.g);pj.push(p)}
function flying(dt){for(const p of[...pj]){p.l-=dt;const q=p.g.position;if(p.t&&(p.t.dead||p.t.rise<0))p.t=near(1,1.5)[0]?.[1]||null;if(p.t&&p.turn){p.d.lerp(p.t.pos().sub(q).normalize(),Math.min(1,dt*p.turn)).normalize();p.turn+=dt*9}q.addScaledVector(p.d,p.v*dt);if(p.wave)q.y=Math.max(q.y,height(q.x,q.z)+1.1);p.g.lookAt(q.clone().add(p.d));if(p.spin)p.g.children[0].rotation.z+=dt*9;for(const m of p.g.children)if(m.userData.q)m.rotation.y=m.userData.q*Math.sin(p.l*16)*.55;FX.spark(q,p.tr,p.wave?[p.c,0xffd08a]:p.c,{v:p.wave?1.8:.6,g:p.wave?-2:0,s:p.wave?.34:.15,l:.45});let end=p.l<0||!p.wave&&q.y<height(q.x,q.z);for(const cr of[...crates])if(!cr.dead&&cr.pos.distanceTo(q)<cr.r+(p.wave||.35)){smashCrate(cr);if(!p.wave){end=true;break}}if(!end)for(const ob of[...barriers])if(!ob.dead&&ob.pos.distanceTo(q)<ob.r+(p.wave||.35)){hitBarrier(ob,p.wave?2:1,q.clone());if(!p.wave){end=true;break}}if(!end)for(const f of[...F.foes]){if(p.hit?.has(f)||f.pos().distanceTo(q)>f.r*1.05+(p.wave||.3))continue;if(p.wave){p.hit.add(f);if(!f.sh)f.burn=Math.max(f.burn,p.burn);FX.boom(f.pos(),p.c,.4);S.boom(.35);damage(f,p.n*rnd(1.1,.92),p.k,f.pos())}else{FX.spark(q,10,[p.c,0xffffff],{v:5,s:.16,l:.35});damage(f,p.n*rnd(1.12,.9),p.k,q.clone());const nx=p.hop&&F.foes.find(e=>e!==f&&!e.dead&&!e.sh&&e.pos().distanceTo(q)<9);if(nx){p.hop--;p.t=nx;p.n*=.6;p.l=1.2;q.addScaledVector(p.d,f.r*1.3)}else end=true;break}}if(end){scene.remove(p.g);p.g.traverse(o=>{o.geometry?.type!=='BufferGeometry'&&!o.isSprite&&o.geometry?.dispose();o.material?.dispose?.()});pj.splice(pj.indexOf(p),1)}}}
function rockets(dt){flying(dt);for(const r of[...rk]){r.l-=dt;const s=r.v*dt;r.g.position.addScaledVector(r.d,s);FX.spark(r.g.position,2,r.r?[0xff8a2c,0xffd08a]:0x9fe8ff,{v:.7,g:r.r?-1:0,s:r.r?.32:.16,l:.45});const p=r.g.position;let done=r.l<0||p.y<height(p.x,p.z);for(const cr of[...crates])if(!cr.dead&&cr.pos.distanceTo(p)<cr.r+.45){if(r.r)done=true;else{smashCrate(cr);done=true}break}for(const ob of[...barriers])if(!ob.dead&&ob.pos.distanceTo(p)<ob.r+.4){if(r.r)done=true;else{hitBarrier(ob,2,p);done=true}break}for(const f of F.foes)if(!r.hit.has(f)&&f.pos().distanceTo(p)<f.r*1.05+.2){r.hit.add(f);if(r.r)done=true;else{damage(f,A.LIST[5].dmg*armK('bow')*rnd(1.1,.9),'z',p);if(!f.sh){f.froze=f===boss?.9:2.6;S.freeze()}FX.spark(p,18,[0x9fe8ff,0xffffff],{v:5,s:.2,l:.6})}}if(done){if(r.r)blast(p.clone(),5,A.LIST[4].dmg*armK('rocket'),true);else FX.spark(p,12,0x9fe8ff,{v:4});scene.remove(r.g);rk.splice(rk.indexOf(r),1)}}}
F.hooks.growl=(k=1)=>S.roar(.35/k);F.hooks.warp=()=>S.warp();F.hooks.summon=()=>{S.roar(.5);for(const s of[-2,2])spawn('bat',s,8)}
F.hooks.slam=(p,r,n)=>{S.boom(.7);shake=Math.max(shake,.3);if(Math.hypot(P.x-p.x,P.z-p.z)<r)hurt(n)};F.hooks.thud=()=>S.roar(.5);F.hooks.hurt=n=>hurt(n)
const ug=n=>P.ult=Math.min(100,P.ult+n*((hero==='mage'||hero==='cloud')?1.5:1)*(1+.6*(PK.ult||0))),ag=(n,m=280)=>P.ammo=Math.max(P.ammo,Math.min(m*(1+.3*(PK.ammo||0)),P.ammo+Math.round(n*(hero==='mech'?1.3:hero==='lego'?1.5:1)*(1+.5*(PK.ammo||0)))));
function hurt(n){if(P.inv>0||mode!=='play')return;if(PK.w>0){PK.w--;P.inv=.5;S.shield();FX.ring(new V3(P.x,P.y+.3,P.z),0x5ac8ff,4,.4);toast(`护盾挡住了，还能挡 ${PK.w} 次`);return}n*=D.dm*(GRADE.rules.foeDmgScale||1)*(hero==='gen'?.7:hero==='pudding'?.6:1);P.hp=Math.max(0,P.hp-n);P.inv=.45;S.hurt();shake=.35;fl('.red',1,480);hud();if(P.hp<=0)revive()}
async function revive(){if(supplying()){P.hp=Math.max(35,P.max*.48);P.inv=3;FX.ring(new V3(P.x,P.y+.2,P.z),0x9ee6ff,6,.7);toast('原地恢复，进补给站可补满生命和弹药。');keepRun();hud();return}if(lv.campaign){P.hp=Math.max(40,P.max*.68);P.inv=3;FX.ring(new V3(P.x,P.y+.2,P.z),0x9ee6ff,6,.7);toast('同伴扶你起来了。位置、情报和灵力都保留。');hud();return}if(lv.hailibu){P.hp=Math.max(40,P.max*.7);P.inv=3;FX.ring(new V3(P.x,P.y+.2,P.z),0x9ee6ff,6,.7);toast('海力布扶你起来了，继续当前救援。');hud();return}if(soulOn()){P.hp=Math.max(35,P.max*.48);P.inv=3;FX.ring(new V3(P.x,P.y+.2,P.z),0x9ee6ff,6,.7);toast('仙师护佑，原地恢复；可主动修炼补充灵力。');keepRun();hud();return}await quiz([fastOne()],'倒下了！答对一题就能站起来',true);P.hp=P.max;P.inv=2;FX.ring(new V3(P.x,P.y+.2,P.z),HERO[hero].c,6,.7);toast('重新站起来！');hud()}

// ───── 绝招：人物冲进场景 ─────
const art={},artOf=h=>{const u=img(h);return art[u]??=Object.assign(new THREE.TextureLoader().load(u),{colorSpace:THREE.SRGBColorSpace})}
// 六个人的绝招：每一下打在哪、是什么样子
const HIT={
moon(q,g){FX.line(q.clone().add(new V3(rnd(4,-1),18,rnd(3,-3))),q,0xbfeaff,.13,.32);FX.boom(q,0x7fd0ff,.55);return 62},
fire(q){FX.boom(q,0xff7a22,.95);return 62},
wind(q){for(let i=0;i<4;i++){const a=q.clone().add(new V3(rnd(1.6,-1.6),0,rnd(1.6,-1.6)));FX.line(a.clone().add(new V3(3,15,2)),a,0x8affd0,.05,.26)}FX.spark(q,12,[0x6affc0,0xffffff],{v:6,s:.18,l:.5});return 60},
gen(q,g,k){if(k<.5)return 0;FX.ring(q,0xff6a3a,7,.5);FX.boom(q,0xff5a2a,1.1);if(g)g.froze=Math.max(g.froze,g===boss?1:3);return 118},
mage(q,g,k,p){FX.bolt(p,q.clone().setY(q.y+1),0xc89aff,.09);const e=F.foes[Math.floor(Math.random()*F.foes.length)];if(e)FX.bolt(q.clone().setY(q.y+1),e.pos(),0xffffff,.05);FX.boom(q,0xa85aff,.5);return 64},
mech(q,g,k,p){const e=q.clone().setY(q.y+.8);FX.line(p,e,0xff9ae0,.34,.16);FX.line(p,e,0xffffff,.13,.16);FX.boom(e,0xff7ad0,.7);return 63},
sprout(q){FX.line(q.clone().add(new V3(rnd(3,-1),16,rnd(3,-3))),q,0x8affb8,.14,.3);FX.boom(q,0x5be39d,.7);return 68},
sugar(q){FX.boom(q,0xff7eb6,.95);FX.spark(q,14,[0xff7eb6,0xffd166],{v:6,s:.22,l:.5});return 68},
pinwheel(q){for(let i=0;i<4;i++){const a=q.clone().add(new V3(rnd(1.6,-1.6),0,rnd(1.6,-1.6)));FX.line(a.clone().add(new V3(3,14,2)),a,0x74c0fc,.06,.26)}FX.spark(q,14,[0x74c0fc,0xffe066],{v:6,s:.2,l:.5});return 66},
pudding(q,g,k){if(k<.5)return 0;FX.ring(q,0xffd166,7,.5);FX.boom(q,0xffb74d,1.05);if(g)g.froze=Math.max(g.froze,g===boss?1.2:3.2);return 122},
cloud(q,g,k,p){FX.bolt(p,q.clone().setY(q.y+1),0xb892ff,.1);const e=F.foes[Math.floor(Math.random()*F.foes.length)];if(e)FX.bolt(q.clone().setY(q.y+1),e.pos(),0xffffff,.06);FX.boom(q,0xb892ff,.6);return 70},
lego(q,g,k,p){const e=q.clone().setY(q.y+.8);FX.line(p,e,0x4ecdc4,.32,.18);FX.line(p,e,0xffd166,.14,.18);FX.boom(e,0x4ecdc4,.8);return 70}}
const TR={moon:[0x9fe0ff,0xffffff],fire:[0xff7a22,0xffd04a],wind:[0x6affc0,0xffffff],gen:[0xff6a3a,0xffd890],mage:[0xc89aff,0xffffff],mech:[0xff9ae0,0xffffff],sprout:[0x5be39d,0xfff3a8],sugar:[0xff7eb6,0xffd166],pinwheel:[0x74c0fc,0xffffff],pudding:[0xffd166,0xfff4d0],cloud:[0xb892ff,0x72efdd],lego:[0x4ecdc4,0xffd166]}
async function ult(){if(mode!=='play'||P.ult<100||(!fight&&!(scripted()&&F.foes.length)))return;if(soulOn()){if(!spendSoul(soul,20)){toast('绝招需要20灵力。普通攻击仍可用，召唤仙师补充灵力。');return}keepRun()}P.ult=0;hud();const me=hero,h=HERO[me],tx=artOf(me),c=$('#cut');c.querySelector('img').src=img(me);c.querySelector('b').textContent=h.ult;c.classList.remove('on');void c.offsetWidth;c.classList.add('on');S.ult();slow=.12;setTimeout(()=>c.classList.remove('on'),950);await wait(780);slow=1;P.inv=2.5
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,toneMapped:false,transparent:true,depthWrite:false,fog:false})),gw=W.glow(h.c,9,.8),im=tx.image;sp.scale.set(4.6*(im?im.width/im.height:.68),4.6,1);scene.add(sp,gw);const f=fwd();f.y=0;f.normalize();const r=new V3(-f.z,0,f.x),o=new V3(P.x,P.y,P.z),t0=performance.now();let hitN=0,slam=0;const fly=me==='gen'||me==='pudding'
 ;(function run(n){const k=Math.min(1,(n-t0)/1500),q=k<.25?k/.25*.25:.25+(k-.25);const p=o.clone().addScaledVector(f,1.5+q*(fly?11:15)).addScaledVector(r,Math.sin(k*5)*(me==='mech'?.8:2.2)+.6);p.y=height(p.x,p.z)+2.6+(fly?k<.45?Math.sin(k/.45*Math.PI/2)*6:Math.max(0,6-(k-.45)*70):Math.sin(k*3.1)*1.6);if(fly&&k>.52&&!slam){slam=1;S.boom(1.4);shake=.8;for(let i=0;i<3;i++)FX.ring(p.clone().setY(height(p.x,p.z)+.2),0xff8a4a,8+i*5,.6+i*.15)}
  sp.position.copy(p);gw.position.copy(p);sp.material.opacity=k>.85?(1-k)/.15:Math.min(1,k*9);gw.material.opacity=sp.material.opacity*.8;for(let i=0;i<6;i++)FX.spark(p.clone().add(new V3(rnd(1.4,-1.4),rnd(2,-2),rnd(1,-1))),1,TR[me],{v:2,g:me==='fire'?-4:1,s:.42,l:.8})
  const m=Math.floor(k*14);while(hitN<m){hitN++;const g=F.foes[hitN%Math.max(1,F.foes.length)],q=g?g.pos(0).add(new V3(rnd(1.6,-1.6),0,rnd(1.6,-1.6))):p.clone();q.y=height(q.x,q.z)+.2;const d=HIT[me](q,g,k,p);if(d){S.boom(.55);shake=Math.max(shake,.22);if(g)damage(g,g===boss?d*.75:d,'e',g.pos())}}
  if(k<1)requestAnimationFrame(run);else scene.remove(sp,gw)})(t0)}

// ───── 写字装弹、对照验弹 ─────
let tk=0
import {say,hush,canHear,attachListening,announce,stopAnnouncement,resetAnnouncements} from './listen.js'
// 正在连点开火的时候面板弹出来，这一下不能算按到面板上的按钮
const guard=(e,ms)=>{const k=e.gk=(e.gk||0)+1;e.style.pointerEvents='none';setTimeout(()=>{if(e.gk===k)e.style.pointerEvents=''},ms)}
const panel=on=>{if(on){cancelGoalCue();guard($('#pan'),520)}$('#pan').classList.toggle('on',on);$('.ice').style.opacity=on?1:0;for(const q of['#stick','#walk','#fire','#melee','#crouch','#jump','#dash','#ult','#arms','#am','.x','#load','#fsAdv','#camAdv','#progBar','#combo','#warnBanner','#actTag','#soulHud','#haiHud','#cmdHud'])if($(q))$(q).style.visibility=on?'hidden':''}
const mag=(n,i,ok,h)=>`<div class="mag${n>9?' s':''}" aria-hidden="true">${Array.from({length:n},(_,k)=>`<i class="${ok?ok[k]===true?'y':ok[k]===false?'n':'w':k<i?h?.[k]===true?'y':h?.[k]===false?'n':'w':k===i?'now':''}"></i>`).join('')}</div>`
const ask=x=>x.kind==='math'?`<div class="card">${x.pic||''}<p>${x.q}</p>${x.op?`<p class="op">${x.op.join('　')}</p>`:''}</div>`:x.q?`<div class="qq">${x.q}</div>`:`<div class="tip">${x.tip}</div>`
// 连报：困难以上，几个词一口气报完，记在心里再写
const chain=L=>{if(!D.chain)return L.map(x=>[x]);const o=[];let c=[];const end=()=>{if(c.length)o.push(c);c=[]};for(const x of L){if(!x.auto&&!x.q&&!x.dr&&canHear(x)&&x.k!=='t'&&(x.kind==='box'?x.t.length<5:x.t.length<17)){c.push(x);if(c.length===D.chain)end()}else{end();o.push([x])}}end();return o}
async function hearAll(L,i,n){const box=$('#pan .in');let left=1;box.innerHTML=`<div class="tt"><b>连报 ${L.length} 个，先听完再写</b><span>${i+1} / ${n}</span></div>${mag(n,i)}<div class="ears">${L.map((_,k)=>`<i>${k+1}</i>`).join('')}</div><p class="nt">先别动笔，把每个词记在心里。</p><div class="yn sm"><button class="dim" id="ra" disabled></button><button class="gold" id="rd" disabled>记住了，写</button></div>`;$('#pan').scrollTop=0;const E=$$('.ears i'),ra=$('#ra'),rd=$('#rd');let run=0;const lab=()=>ra.textContent=left?`再听一遍（剩 ${left} 次）`:'不能再听了',go=async()=>{const me=++run;ra.disabled=rd.disabled=true;for(let k=0;k<L.length;k++){if(me!==run)return;E.forEach((e,j)=>e.classList.toggle('on',j===k));if(!await say(L[k],1,me>1)){left++;ra.disabled=false;ra.textContent="播放失败，点此重听";return}if(me!==run)return;await wait(L[k].tts?1500:700)}E.forEach(e=>e.classList.remove('on'));rd.disabled=false;ra.disabled=!left;lab()};lab();await new Promise(ok=>{ra.onclick=()=>{if(left<1)return;left--;lab();go()};rd.onclick=()=>{run++;ok()};go()});hush()}
const isPaper=()=>save.wmode!=='screen'
const isWriteItem=x=>!!x&&!x.auto&&x.k!=='s'
const isDictLast=()=>save.dictMode!=='all'
let deferredWrites=[]
const pushDeferred=L=>{for(const x of L)if(isWriteItem(x)&&!deferredWrites.some(y=>y.id===x.id))deferredWrites.push(x)}
const fastOne=()=>{if(isDictLast()&&lv?.sub!=='math'){const p=deal?.duel?.(1)?.[0];if(p)return p}return deal.one()}
const paperPrompt=x=>x.q||(x.k==='t'?`默写下句：${x.full.split('，')[0]}，`:x.zh?`写英文：${x.zh}`:x.tip||'听写词语')
async function capturePaper(items,title){const box=$('#pan .in');box.innerHTML=`<div class="tt"><b>📷 拍照上传纸上作业</b><span>共 ${items.length} 题</span></div><div class="plist">${items.map((r,k)=>`<div><i>${k+1}</i><span>${paperPrompt(r.x)}</span></div>`).join('')}</div><div class="cam-box"><label class="gold cam-btn" for="camTake">📷 拍照上传作业<input id="camTake" type="file" accept="image/*" capture="environment" hidden></label><label class="dim cam-btn" for="camPick">🖼️ 从相册选择照片<input id="camPick" type="file" accept="image/*" hidden></label></div><p class="nt" id="camSt">拍照后会自动保存到记录，并先做画面清晰度与笔迹初检，再由家长/孩子核对装弹。</p><button class="dim" id="camSkip">暂不拍照，直接对照答案核对</button>`;$('#pan').scrollTop=0
 return new Promise(resolve=>{const onFile=async e=>{const f=e.target.files?.[0];if(!f)return;const st=$('#camSt');if(st)st.textContent='正在压缩照片并初步比对笔迹……';try{const proc=await processPaperFile(f,items.length);const rec=await savePhoto({grade:GRADE.id,lvName:lv?`${lv.n} ${lv.t||''}`.trim():title,title,dataUrl:proc.dataUrl,analysis:proc.analysis,items:items.map(r=>({id:r.x.id,t:r.x.t,q:paperPrompt(r.x),ok:null}))});S.get();resolve({photoId:rec.id,photoUrl:rec.dataUrl,analysis:rec.analysis,photoRec:rec})}catch(err){console.error(err);if(st)st.textContent='照片读取失败，请重新拍照或从相册选择'}};$('#camTake').onchange=onFile;$('#camPick').onchange=onFile;$('#camSkip').onclick=()=>{S.ui();resolve(null)}})}
async function write(list,title,opts={}){const box=$('#pan .in'),out=[],mem=new Map,bossMust=!!opts.bossMust,canSkip=!bossMust&&!opts.noSkip&&(opts.allowSkip||isDictLast());for(const c of chain(list))if(c.length>1)c.forEach((x,k)=>mem.set(x,[k,c]));for(let i=0;i<list.length;i++){const x=list[i],mm=mem.get(x);if(mm&&!mm[0])await hearAll(mm[1],i,list.length);if(x.auto){out.push(await choose(x,i,list.length,title,out.map(o=>o.right)));continue}if(x.k==='s'){const r=await speak(x,i,list.length,title);if(r.skip){list.splice(i,1,...deal.duel(3));i--;continue}out.push(r);continue}const h=!mm&&canHear(x),bx=x.kind==='box',pm=isPaper(),moreW=list.slice(i+1).some(y=>!y.auto&&y.k!=='s');
  const bossBanner=bossMust?'<div class="boss-dict-tag">⚔️ 终极 BOSS 默写关 · 不可跳过（本轮写完仅拍一次照）</div>':''
  const skipBtn=canSkip?'<button type="button" class="dim skip-dict" id="skipDict">⏭ 跳过本轮默写（终极 BOSS 战仍需默写）</button>':''
  const modeBar=`<div class="wmode"><button type="button" id="wm-p" aria-pressed="${pm}">📝 纸上写（拍照）</button><button type="button" id="wm-s" aria-pressed="${!pm}">✍️ 屏幕写</button></div>`
  if(pm){box.innerHTML=`<div class="tt"><b>${title}</b><span>${i+1} / ${list.length}</span></div>${mag(list.length,i)}${bossBanner}${modeBar}${mm?`<div class="tip">写刚才报的第 ${mm[0]+1} 个</div>`:ask(x)}${h?`<div class="yn sm"><button class="dim" id="sa">${x.q?'读题':'再听一遍'}</button><button class="dim" id="sl">慢一点</button></div>`:''}<div class="pcard"><b>📝 请在练习本上写好这道题</b><small>${moreW?'写好后点「写好了」，本轮全部写完再一起拍照核对':'写好后点「写完了，去拍照」上传本轮作业照'}</small></div><button class="dim pfold" id="foldPad">▸ 展开屏幕手写板（可选）</button><div id="pdWrap" hidden><div id="pd"></div><div class="yn sm" style="margin-top:6px"><button class="dim" id="un">退一笔</button><button class="dim" id="cl">重写</button></div>${bx?'':'<button class="more" id="mo">纸不够，加两行</button>'}</div>${x.free?`<button class="dim" id="sp">${x.dr?'不写，大声背出来':'不写，大声说出答案'}</button>`:''}${skipBtn}<div class="yn pin"><button class="dim" id="no">不会（记错）</button><button class="gold" id="ok">${moreW?'写好了，下一题':'写完了，去拍照'}</button></div>`
    let p=null,said=false,gaveUp=false;$('#pan').scrollTop=0;
    const act=await new Promise(go=>{
      $('#wm-s').onclick=()=>{save.wmode='screen';keep();S.ui();go('redo')}
      $('#wm-p').onclick=()=>S.ui()
      if(h)attachListening(x,$('#sa'),$('#sl'));
      $('#foldPad').onclick=()=>{const w=$('#pdWrap');w.hidden=!w.hidden;$('#foldPad').textContent=w.hidden?'▸ 展开屏幕手写板（可选）':'▾ 收起屏幕手写板';if(!w.hidden&&!p){p=pad($('#pd'),x);$('#un').onclick=()=>p.undo();$('#cl').onclick=()=>p.clear();if($('#mo'))$('#mo').onclick=()=>p.more()}S.ui()}
      if($('#sp'))$('#sp').onclick=async()=>{hush();p?.clear();said=true;$('#pdWrap').hidden=false;$('#pd').innerHTML='<p class="mic"><i></i>大声说出你的答案</p>';$('#sp').remove();$('#foldPad')?.remove();$('.pcard')?.remove();$('#skipDict')?.remove();$('.yn.pin').innerHTML='<button class="dim" id="wr">还是写吧</button><button class="gold" id="dn">说完了</button>';let m=true;$('#wr').onclick=()=>{m=false;go('redo')};$('#dn').onclick=()=>{m=false;go()};if(save.mic!==false)listen({need:1,wait:40},$('.mic i')).then(()=>{if(m&&$('#dn'))$('#dn').textContent='听到了，说完了'})}
      if($('#skipDict'))$('#skipDict').onclick=()=>{S.ui();go('skip')}
      $('#no').onclick=()=>{gaveUp=true;p?.clear();go()}
      $('#ok').onclick=()=>{go()}
    });hush();closeMic();if(act==='redo'){i--;continue}if(act==='skip'){out.skipped=true;break}S.clack()
    if(said)out.push({x,ink:[],said:true})
    else if(p&&p.ink.length)out.push({x,ink:p.ink,said:false})
    else out.push({x,ink:[],said:false,paper:true,written:!gaveUp,gaveUp})
  }else{box.innerHTML=`<div class="tt"><b>${title}</b><span>${i+1} / ${list.length}</span></div>${mag(list.length,i)}${bossBanner}${modeBar}${mm?`<div class="tip">写刚才报的第 ${mm[0]+1} 个</div>`:ask(x)}${h?`<div class="yn sm"><button class="dim" id="sa">${x.q?'读题':'再听一遍'}</button><button class="dim" id="sl">慢一点</button></div>`:''}<div id="pd"></div>${x.free?`<button class="dim" id="sp">${x.dr?'不写，大声背出来':'不写，大声说出答案'}</button>`:''}${skipBtn}<div class="row"><button class="dim" id="un">退一笔</button><button class="dim" id="cl">重写</button><button class="dim" id="no">不会</button><button class="gold" id="ok">${x.dr?'写好了':'装弹'}</button></div>${bx?'':'<button class="more" id="mo">纸不够，加两行</button>'}`
    const p=pad($('#pd'),x);let said=false;$('#pan').scrollTop=0;const act=await new Promise(go=>{$('#wm-p').onclick=()=>{save.wmode='paper';keep();S.ui();go('redo')};$('#wm-s').onclick=()=>S.ui();if(h)attachListening(x,$('#sa'),$('#sl'));$('#un').onclick=()=>p.undo();$('#cl').onclick=()=>p.clear();$('#no').onclick=()=>{p.clear();go()};if($('#mo'))$('#mo').onclick=()=>p.more();if($('#skipDict'))$('#skipDict').onclick=()=>{S.ui();go('skip')};if($('#sp'))$('#sp').onclick=async()=>{hush();p.clear();said=true;$('#pd').innerHTML='<p class="mic"><i></i>大声说出你的答案</p>';$('#sp').remove();$('#mo')?.remove();$('#skipDict')?.remove();$('.row').innerHTML='<button class="dim" id="wr" style="grid-column:1/3">还是写吧</button><button class="gold" id="dn" style="grid-column:3/-1">说完了</button>';let m=true;$('#wr').onclick=()=>{m=false;go('redo')};$('#dn').onclick=()=>{m=false;go()};if(save.mic!==false)listen({need:1,wait:40},$('.mic i')).then(()=>{if(m&&$('#dn'))$('#dn').textContent='听到了，说完了'})};$('#ok').onclick=()=>{if(!p.full()){$('#ok').textContent='还没写完';p.miss();setTimeout(()=>{if($('#ok'))$('#ok').textContent=x.dr?'写好了':'装弹'},900);S.bad();return}go()}});hush();closeMic();if(act==='redo'){i--;continue}if(act==='skip'){out.skipped=true;break}S.clack();out.push({x,ink:p.ink,said})}}
  const pw=out.filter(r=>r.paper&&r.written)
  if(pw.length){const cap=await capturePaper(pw,title);if(cap)out.forEach(r=>{if(r.paper)Object.assign(r,cap)})}
  return out}
// 选择题、填空题：点下去马上判。做错了告诉孩子错在哪一步
const wid=h=>[...h.replace(/<rt>.*?<\/rt>|<[^>]+>/g,'')].reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.56),0),AB='ABCDEF'
let curX=null;async function choose(x,i,n,title,hist,opts={}){curX=x;const box=$('#pan .in'),c=x.ch,W=c.w,mt=x.kind==='math',hr=canHear(x);let usedHint=false,sel=W==='multi'?new Set:W==='tile'?[]:'';const big=c.L?Math.max(...c.L.map(o=>wid(o.h))):0;box.innerHTML=`<div class="tt"><b>${title}</b><span>${i+1} / ${n}</span></div>${mag(n,i,null,hist)}<div class="card q ${mt?'':'tx'}">${x.pic?`<div class="board">${x.pic}</div>`:''}${x.ps?`<div class="ps">${x.ps.split('／').join('<br>')}</div>`:''}<p>${x.q}</p></div>${hr?'<div class="yn sm"><button class="dim" id="sa">再听一遍</button><button class="dim" id="sl">慢一点</button></div>':''}${W==='num'?`<div class="nb"><b>？</b><span>${c.unit}</span></div><div class="keys">${[7,8,9,'del',4,5,6,'.',1,2,3,0].map(k=>`<button data-k="${k}">${k==='del'?'⌫':k}</button>`).join('')}<button class="gold" id="ok" disabled>开火</button></div>`:W==='tap'?'<p class="nt">在图上点一个交叉点</p><button class="gold" id="ok" disabled>就是这里</button>':W==='tile'?`<div class="slots ${c.sep?'wd':''} ${c.en?'en':''}" id="so"></div><div class="tls ${c.sep?'wd':''} ${c.en?'en':''}">${c.T.map((t,k)=>`<button data-t="${k}">${t}</button>`).join('')}</div><button class="gold" id="ok" disabled>填好了</button>`:`<div class="opts ${c.pic?'pc':big>5.4?'long':''} ${W}">${c.L.map((o,k)=>`<button data-o="${k}">${c.pic||W==='multi'?o.h:`<i>${AB[k]}</i><span>${o.h}</span>`}</button>`).join('')}</div>${W==='multi'?'<button class="gold" id="ok" disabled>选好了</button>':''}${GRADE.rules.hintBtn&&W==='pick'&&c.L.length>2?'<button class="dim hint-btn" id="hintBtn">💡 星愿提示（排除一个错项）</button>':''}`}${mt?'<button class="more" id="dr">打草稿</button>':''}<div id="pd"></div>`
 const permitLeave=()=>{if(!opts.leave)return;let b=$('#supplyLeave');if(!b){b=document.createElement('button');b.id='supplyLeave';b.className='dim';b.textContent='暂回现场 · 保留已完成题';box.append(b)}b.disabled=false;b.onclick=opts.leave}
 permitLeave();$('#pan').scrollTop=0;if($('#hintBtn'))$('#hintBtn').onclick=()=>{const wrong=c.L.map((o,k)=>o.ok?-1:k).filter(k=>k>=0);if(wrong.length){const k=wrong[Math.floor(Math.random()*wrong.length)],bt=$(`[data-o="${k}"]`);if(bt){bt.disabled=true;bt.classList.add('elim')}S.ui();usedHint=true;$('#hintBtn').disabled=true;$('#hintBtn').textContent='💡 已为你排除了一个错项'}};if($('#dr'))$('#dr').onclick=()=>{$('#dr').remove();const p=pad($('#pd'),{kind:'math',t:''});$('#pd').insertAdjacentHTML('afterend','<button class="dim" id="cl">擦掉草稿</button>');$('#cl').onclick=()=>p.clear();$('#pan').scrollTop=9999}
 if(hr)attachListening(x,$('#sa'),$('#sl'),locked=>box.querySelectorAll('[data-o]').forEach(b=>b.disabled=locked));
 const qStart=Date.now()
 const ok=await untilAbort(opts.signal,go=>{if(W==='pick')$$('[data-o]').forEach(b=>b.onclick=()=>{sel=+b.dataset.o;go(c.L[sel].ok)});else if(W==='multi')$$('[data-o]').forEach(b=>b.onclick=()=>{const k=+b.dataset.o;sel.has(k)?sel.delete(k):sel.add(k);b.classList.toggle('on',sel.has(k));$('#ok').disabled=!sel.size;S.ui()});else if(W==='tile'){const draw=()=>{$('#so').innerHTML=Array.from({length:c.n},(_,k)=>`<button data-s="${k}" ${sel[k]==null?'disabled':''}>${sel[k]==null?'':c.T[sel[k]]}</button>`).join('');$$('[data-t]').forEach(b=>b.disabled=sel.includes(+b.dataset.t));$('#ok').disabled=sel.filter(v=>v!=null).length<c.n;$$('[data-s]').forEach(b=>b.onclick=()=>{sel[+b.dataset.s]=null;S.ui();draw()})};draw();$$('[data-t]').forEach(b=>b.onclick=()=>{let k=0;while(sel[k]!=null)k++;if(k>=c.n)return;sel[k]=+b.dataset.t;S.ui();draw()})}else if(W==='num')$$('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='del')sel=sel.slice(0,-1);else if(sel.length<8&&!(k==='.'&&sel.includes('.')))sel=(k==='.'&&!sel?'0':sel==='0'&&k!=='.'?'':sel)+k;$('.nb b').textContent=sel||'？';$('#ok').disabled=!sel;S.ui()});else{const g=$('.board svg');g.style.cursor='pointer';g.addEventListener('pointerup',e=>{const r=g.getBoundingClientRect(),sl=isSoftLand(),z=320/(sl?r.height:r.width),rx=sl?e.clientY-r.top:e.clientX-r.left,ry=sl?r.right-e.clientX:e.clientY-r.top,a=Math.round((rx*z-10)/25),b=Math.round((ry*z-8)/25);if(a<0||a>12||b<0||b>7)return;sel=a+','+b;g.querySelector('.mk')?.remove();g.insertAdjacentHTML('beforeend',spot(a,b,'#e59a00','mk'));$('#ok').disabled=false;S.ui()})}
  if($('#ok'))$('#ok').onclick=()=>go(W==='multi'?c.L.every((o,k)=>o.ok===sel.has(k)):W==='num'?Math.abs(+sel-x.ans)<1e-9:W==='tile'?sel.map(k=>c.T[k]).join(c.sep)===x.t:sel===x.ans)});hush();if(ok===null||opts.signal?.aborted)return null
 $$('#pan .in button').forEach(b=>b.disabled=true);$('#dr')?.remove();if(c.L)$$('[data-o]').forEach((b,k)=>{if(c.L[k].ok)b.classList.add('yes');else if(W==='pick'?k===sel:sel.has(k))b.classList.add('bad')});if(W==='tile')$('#so').classList.add(ok?'yes':'bad');if(W==='tap'){const [a,b]=x.ans.split(',').map(Number);$('.board svg').insertAdjacentHTML('beforeend',spot(a,b,'#1f9a62','an'))}
 const said=W==='pick'?c.L[sel].h:W==='multi'?[...sel].map(k=>c.L[k].h).join('、'):W==='tap'?ok?'点对了':'点错了位置':W==='tile'?sel.map(k=>c.T[k]).join(c.sep):sel+(c.unit?' '+c.unit:'');if(ok){S.get();fl('#flash',.35,260);$('.mag .now')?.classList.add('y');if(x.au||x.afterSpeech)await say({c:[x.au],tts:x.afterSpeech,spoken:x.t});else await wait(620)}else{S.bad();pushRevengeItem(x);const hasty=Date.now()-qStart<1800,why=W==='pick'?c.L[sel].why:W==='num'?c.traps?.find(([v])=>Math.abs(v-+sel)<1e-9)?.[1]:W==='multi'?((b,l)=>b.length?b.join('、')+' 不应该选。':`还漏了 ${l} 个。`)([...sel].filter(k=>!c.L[k].ok).map(k=>c.L[k].h),c.L.filter((o,k)=>o.ok&&!sel.has(k)).length):'';$('#ok')?.remove();$('.keys')?.remove();$('.tls')?.remove();$('#sa')?.parentNode.remove();$('#pd').insertAdjacentHTML('beforebegin',`<div class="why"><b>${/<svg/.test(x.t)?'答案是绿框里的图':'正确答案：'+x.t}</b>${hasty?'<p style="color:#c22040"><b>⚠️ 别急着盲选哦！</b>先看清题干关键词再作答～</p>':''}${why?`<p>${why}</p>`:''}${x.why?`<p>${x.why}</p>`:''}<p>💡 <b>3 秒微讲堂：</b>${microTipOf(x)}</p></div><div id="st"></div><div class="yn pin ${x.steps?'':'one'}">${x.steps?'<button class="dim" id="ex">看讲解</button>':''}<button class="gold" id="nx">记住了</button></div>`);if(x.au||x.afterSpeech)say({c:[x.au],tts:x.afterSpeech,spoken:x.t});const explain=()=>{$('#ex').remove();$('#st').innerHTML=stepsHTML(x)}
 if(mt&&$('#ex')){
   const feedback=$('#st').previousElementSibling
   explain()
   feedback.scrollIntoView({block:'start'})
 }else $('#st').previousElementSibling.scrollIntoView({block:'start'})
 permitLeave();await untilAbort(opts.signal,go=>{$('#nx').onclick=()=>go(true);if($('#ex'))$('#ex').onclick=()=>{explain();$('#st').scrollIntoView({block:'start'})}})}
 if(opts.signal?.aborted)return null;S.clack();return{x,ink:[],auto:true,right:ok,sel:said,assisted:usedHint}}
// 思维表达：先想一分钟，照着“先说、再说、最后说”开口讲，讲完对照要点打三个勾
const MK=[['说得完整','三个要点都说到了'],['有顺序','先说什么、再说什么，听得清楚'],['有理由','说了“因为”，或者举了例子']],ADV=['看看哪一条要点没说到，补上一句。','用上“先、再、最后”，一步一步说。','多说一句“因为……所以……”，或者举个例子。']
async function speak(x,i,n,title){curX=x;const box=$('#pan .in'),T=x.en?['First','Then','Last']:['先说','再说','最后说'],hd=t=>`<div class="tt"><b>${t}</b><span>${i+1} / ${n}</span></div>${mag(n,i)}<div class="card q tx"><p>${x.q}</p></div>`,plan=x.en?`<ol class="plan">${x.plan.map((p,k)=>`<li><b>${T[k]}</b><span>${p}</span></li>`).join('')}</ol>`:"";let first=null,url=null
 for(let round=0;;round++){if(!round){box.innerHTML=`${hd(title)}${plan}<div class="thk"><b id="tm">${GRADE.rules.speakThink||60}</b><span>先别急着说。每一步说什么，在心里过一遍。</span></div><div class="yn sm"><button class="dim" id="sk">现在不方便开口</button><button class="gold" id="go" disabled>想好了，开始讲</button></div>`;$('#pan').scrollTop=0
   const act=await new Promise(go=>{const tk0=GRADE.rules.speakThink||60;let t=tk0;const h=setInterval(()=>{const e=$('#tm');if(!e)return clearInterval(h);t--;e.textContent=Math.max(0,t);if(t===Math.max(0,tk0-4))$('#go').disabled=false;if(t===0){S.get();e.nextElementSibling.textContent='时间到，开始讲吧！'}},1000);$('#go').onclick=()=>{clearInterval(h);go(1)};$('#sk').onclick=()=>{clearInterval(h);go(0)}});if(!act)return{x,skip:true}}
  let heard=false,mic=false,dead=false,warn=0;box.innerHTML=`${hd(x.en?"看着提纲，大声讲":"按题意大声讲")}${plan}<p class="mic"><i></i><span id="ms">开始讲吧</span></p><button class="gold" id="dn" disabled>讲完了</button>`;$('#pan').scrollTop=0;if(save.mic!==false&&window.Sound?.canListen?.()){micBusy=true;try{await Sound.openMic();micOn=mic=true;Sound.startRec?.()}catch(e){if(e?.name!=='AbortError')save.mic=false}finally{micBusy=false}}
  const t0=performance.now(),tick=setInterval(()=>{const e=$('#ms');if(!e||dead)return clearInterval(tick);const q=Math.floor((performance.now()-t0)/1000);if(!warn)e.textContent=`已经讲了 ${q} 秒`;if(q>=(mic?6:12)&&$('#dn'))$('#dn').disabled=false},500);if(mic)(async()=>{while(!dead){try{await Sound.hearVoice({need:2.5,wait:30,onLevel(q){if(q.share>=1)heard=true;$('.mic i')?.style.setProperty('--l',q.level)}})}catch{break}}})()
  await new Promise(go=>$('#dn').onclick=()=>{if(mic&&!heard&&!warn++){$('#ms').textContent='没听到声音。靠近手机，大声讲出来。';$('#dn').textContent='真的讲完了';S.bad();return}go()});dead=true;clearInterval(tick);window.Sound?.stopVoice?.();const blob=mic?await Sound.stopRec?.():null;closeMic();if(url)URL.revokeObjectURL(url);url=blob?URL.createObjectURL(blob):null
  const m=[0,0,0];box.innerHTML=`${hd('一起听一听、比一比')}<div class="std pts3"><b>参考要点</b><ol>${x.pts.map(p=>`<li>${p}</li>`).join('')}</ol></div>${url?'<button class="dim" id="pl">▶ 放一遍刚才讲的</button>':''}<button class="dim" id="dm">看一个示范</button><p class="nt">请家长和孩子一起打勾。做到了才点亮。</p><div class="mk3">${MK.map(([a,b],k)=>`<button data-m="${k}"><i></i><b>${a}</b><small>${b}</small></button>`).join('')}</div><button class="gold" id="ok">一个勾也没有，记下来</button>`;$('#pan').scrollTop=0;let au=null
  if(url)$('#pl').onclick=()=>{au?.pause();au=new Audio(url);au.play().catch(()=>{$('#pl').textContent='这台手机放不出来'})};$('#dm').onclick=()=>{$('#dm').outerHTML=`<div class="std dm"><b>示范</b><p>${x.t}</p></div>`};const lab=()=>{const q=m[0]+m[1]+m[2];$('#ok').textContent=q===3?'三个勾，全做到了！':q?`${q} 个勾，记下来`:'一个勾也没有，记下来'};$$('[data-m]').forEach(b=>b.onclick=()=>{const k=+b.dataset.m;m[k]=1-m[k];b.classList.toggle('on',!!m[k]);S.ui();lab()});await wait(120);await new Promise(go=>$('#ok').onclick=go);au?.pause();first??=[...m];if(m.every(Boolean)){S.get();fl('#flash',.4,300);break}
  box.innerHTML=`${hd('再讲一次，会更好')}<div class="std dm"><b>参考答案</b><p>${x.t}</p></div>${m.map((v,k)=>v?'':`<div class="why"><b>${MK[k][0]}</b><p>${ADV[k]}</p></div>`).join('')}${plan}<div class="yn sm"><button class="dim" id="nx">先记下，下一题</button><button class="gold" id="ag">再讲一次</button></div>`;$('#pan').scrollTop=0;S.ui();if(!await new Promise(go=>{$('#nx').onclick=()=>go(0);$('#ag').onclick=()=>go(1)}))break}
 if(url)URL.revokeObjectURL(url);const ok=first.every(Boolean);S.clack();return{x,ink:[],auto:true,right:ok,marks:first,sel:MK.map(([a],k)=>a+(first[k]?' ✓':' ✗')).join('　')}}
const spot=(a,b,c,k)=>`<g class="${k}"><circle cx="${10+a*25}" cy="${8+b*25}" r="9" fill="${c}55" stroke="${c}" stroke-width="2.5"/><circle cx="${10+a*25}" cy="${8+b*25}" r="3" fill="${c}"/></g>`,stepsHTML=x=>x.steps.map((q,i)=>`<div class="step"><b>${i+1}</b><p>${q[0]}</p>${q[1]||''}</div>`).join('')
// 麦克风只听有没有大声读，不判断读得准不准
let micOn=false,micBusy=false;const closeMic=()=>{if(micOn||micBusy){micOn=false;try{Sound.closeMic()}catch{}afterMic()}}
async function listen(o,el){if(save.mic===false||!window.Sound?.canListen?.())return null;if(!micOn){micBusy=true;try{await Sound.openMic();micOn=true}catch(e){if(e?.name!=='AbortError')save.mic=false;return null}finally{micBusy=false}}try{const v=await Sound.hearVoice({...o,onLevel(q){el?.style.setProperty('--l',q.level)}});return !!v?.ok}catch{return null}}
const std=x=>x.kind==='box'?`<div style="grid-template-columns:repeat(${cols([...x.t].length)},1fr)">${[...x.t].map(glyph).join('')}</div>`:`<p class="std">${x.t}</p>`
const same=x=>x.kind==='box'?cols([...x.t].length)*(x.t.length>4?86:104)+'px':'1fr'
const same2=(a,b)=>a===b||a.id===b.id&&(a.kind!=='math'&&!a.gen||a.seed===b.seed);
// 第一次就写对，才有星尘
function dust(x){const n=Math.round((x.k==='s'?40:x.k==='f'?9:x.auto?7:x.kind==='box'?8:14)*(isOk(x.id)?1:1.6)*D.dust*streakK()*(save.pet==='cat'?1.25:save.pet==='deer'?1.35:1)*(1+.4*(PK.dust||0)));save.dust+=n;got+=n;const e=$('#dust');e.textContent='✦ '+save.dust;e.classList.remove('up');void e.offsetWidth;e.classList.add('up')}
// 当场重做的不算进正确率，只算第一次
let g2Streak=0;const note=(r,ok)=>{const l=log.find(q=>same2(q.x,r.x)),credited=ok&&!(soulActiveQuestion&&(soulGuided||r.assisted||!r.auto))&&!(supplying()&&r.assisted);if(!l&&!r.x.re&&(!ok||credited))rec(r.x,credited,{sel:r.sel,ink:r.ink,marks:r.marks});if(!l&&credited)dust(r.x);if(GRADE.rules.healEvery&&!supplying()){if(ok){g2Streak++;if(g2Streak%GRADE.rules.healEvery===0&&P.hp<P.max){P.hp=Math.min(P.max,P.hp+GRADE.rules.comboHeal);hud()}}else g2Streak=0}if(l)Object.assign(l,{ink:r.ink,said:r.said,sel:r.sel,paper:!!r.paper,photoId:r.photoId||l.photoId||null,ok,miss:l.miss||!credited});else log.push({x:r.x,ink:r.ink,said:r.said,sel:r.sel,paper:!!r.paper,photoId:r.photoId||null,ok,miss:!credited});if(!ok||credited)mark(r.x,credited);if(lv?.isWrongDrill&&ok)recordRevengeWin(save,keep);const rw=syncDailyRewards(save,keep);if(rw.newly.length)toast(`达成「${rw.newly[0].title}」获得 +2 张排位券！`,'🎫 领到排位券')}
async function checkPaperBatch(res,pIdx,ok){const box=$('#pan .in'),first=res[pIdx[0]];let photoId=first.photoId||null,photoUrl=first.photoUrl||'',analysis=first.analysis||null,photoRec=first.photoRec||null
 const marks=pIdx.map(idx=>!res[idx].gaveUp),isDr=!!res[pIdx[0]].x.dr
 const render=()=>{const good=marks.filter(Boolean).length,allGood=good===pIdx.length
  box.innerHTML=`<div class="tt"><b>纸上写 · 拍照验弹</b><span>共 ${pIdx.length} 题</span></div>${mag(res.length,0,ok)}${photoUrl?`<div class="pview" id="pvBtn"><img src="${photoUrl}" alt="作业照片"><span class="pview-tag">点击放大查看</span></div>`:''}<div class="chk-badge ${photoUrl?analysis?.status||'ok':'warn'}"><b>${photoUrl?analysis?.label||'已保存拍照记录':'本次未拍照'}</b><small>${photoUrl?analysis?.detail||'请家长核对下方标准答案，确认无误后点全对装弹。':'可直接对照下方标准答案核对，也可点下方补拍留档。'}</small></div><div class="yn sm"><label class="dim cam-btn sm" for="camRe">📷 ${photoUrl?'重拍一张':'补拍作业照'}<input id="camRe" type="file" accept="image/*" capture="environment" hidden></label><button class="dim" id="allOk">✓ 全部标为写对</button></div><div class="pchk">${pIdx.map((idx,k)=>{const r=res[idx],x=r.x,y=marks[k];return`<div class="pchk-it ${y?'yes':'no'}"><div class="pchk-hd"><span>${k+1}. ${paperPrompt(x)}${r.gaveUp?' <em>（刚才点了不会）</em>':''}</span><button type="button" class="pchk-btn ${y?'y':'n'}" data-pk="${k}">${y?'✓ 写对了':'✗ 写错了'}</button></div><div class="pchk-std">${std(x)}</div>${x.steps?`<details class="pchk-ex"><summary>看讲解</summary>${stepsHTML(x)}</details>`:''}</div>`}).join('')}</div><button class="gold" id="pGo">${allGood?(isDr?'✓ 全对，完成':'✓ 全对，装弹！'):`确认核对，${isDr?'完成':'装弹'}（对 ${good} / ${pIdx.length} 题）`}</button>`}
 render();$('#pan').scrollTop=0
 await new Promise(done=>{const bind=()=>{if($('#pvBtn'))$('#pvBtn').onclick=()=>{const rec=photoRec||{id:photoId,dataUrl:photoUrl,analysis,lvName:lv?`${lv.n} ${lv.t||''}`.trim():'',date:'',time:'',items:pIdx.map((idx,k)=>({id:res[idx].x.id,t:res[idx].x.t,ok:marks[k]}))};openPhotoModal(rec)}
  $$('[data-pk]').forEach(b=>b.onclick=()=>{const k=+b.dataset.pk;marks[k]=!marks[k];S.ui();const y=marks[k];b.className=`pchk-btn ${y?'y':'n'}`;b.textContent=y?'✓ 写对了':'✗ 写错了';b.closest('.pchk-it').className=`pchk-it ${y?'yes':'no'}`;const good=marks.filter(Boolean).length;$('#pGo').textContent=good===pIdx.length?(isDr?'✓ 全对，完成':'✓ 全对，装弹！'):`确认核对，${isDr?'完成':'装弹'}（对 ${good} / ${pIdx.length} 题）`})
  $('#allOk').onclick=()=>{for(let k=0;k<marks.length;k++)marks[k]=true;S.get();render();bind()}
  $('#camRe').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;try{const proc=await processPaperFile(f,pIdx.length);const rec=await savePhoto({grade:GRADE.id,lvName:lv?`${lv.n} ${lv.t||''}`.trim():'',title:'重拍作业',dataUrl:proc.dataUrl,analysis:proc.analysis,items:pIdx.map((idx,k)=>({id:res[idx].x.id,t:res[idx].x.t,q:paperPrompt(res[idx].x),ok:marks[k]}))});photoId=rec.id;photoUrl=rec.dataUrl;analysis=rec.analysis;photoRec=rec;S.get();render();bind()}catch(err){console.error(err)}}
  $('#pGo').onclick=done};bind()})
 for(let k=0;k<pIdx.length;k++){const idx=pIdx[k];ok[idx]=marks[k];res[idx].photoId=photoId;note(res[idx],ok[idx])}
 if(photoId)await updatePhotoResult(photoId,pIdx.map((idx,k)=>({id:res[idx].x.id,t:res[idx].x.t,q:paperPrompt(res[idx].x),ok:marks[k]})))
 marks.every(Boolean)?S.get():S.clack()}
async function check(res){const box=$('#pan .in'),ok=res.map(()=>undefined),pIdx=[],sIdx=[];for(let i=0;i<res.length;i++){if(res[i].auto){ok[i]=res[i].right;note(res[i],ok[i])}else if(res[i].paper)pIdx.push(i);else sIdx.push(i)}
 for(const i of sIdx){const {x,ink,said}=res[i],n=x.kind==='box'?cols([...x.t].length):1;box.innerHTML=`<div class="tt"><b>验弹：${said?'说':x.kind==='math'?'算':'写'}对了吗？</b><span>${i+1} / ${res.length}</span></div>${mag(res.length,0,ok)}${x.q?`<div class="qs">${x.q}</div>`:x.k==='t'?`<div class="qs">${x.full}　${x.from||''}</div>`:x.zh?`<div class="qs">${x.zh}</div>`:''}<div class="pair" style="grid-template-columns:minmax(0,${same(x)})"><div id="me" class="${x.kind}" style="grid-template-columns:repeat(${n},1fr)"></div>${std(x)}</div>${x.steps?'<button class="dim" id="ex">看讲解</button><div id="st"></div>':`<p class="nt">${said?'标准答案。':'上面是你写的，红色是标准答案。'}${x.k==='q'?'意思对、要点全就算对。':''}${x.k==='e'?'大小写和标点也要看。':''}</p>`}<div class="yn"><button class="n">✗ ${x.kind==='math'?'算':'写'}错了</button><button class="y">✓ ${x.kind==='math'?'算':'写'}对了</button></div>`
  if(!ink.length){$('#me').outerHTML=said?'':'<p class="nt">没有写</p>';if(!said){$('#pan .yn .y').disabled=true;$('#pan .yn .y').style.opacity=.3}}else show($('#me'),x,ink);if($('#ex'))$('#ex').onclick=()=>{$('#ex').remove();$('#st').innerHTML=stepsHTML(x)};$('#pan').scrollTop=0;if(x.kind==='en'&&(x.en||x.tts))say({c:[x.en],tts:x.tts,spoken:x.t})
  await wait(120);ok[i]=await new Promise(go=>{$('#pan .yn .y').onclick=()=>go(true);$('#pan .yn .n').onclick=()=>go(false)});hush();ok[i]?S.clack():S.bad();note(res[i],ok[i])}
 if(pIdx.length)await checkPaperBatch(res,pIdx,ok)
 return ok}
// 大声读：听到声音就弹药加倍
async function shout(res){if(save.mic===false||!window.Sound?.canListen?.())return false;const L=res.filter(r=>r.x.kind==='en'||r.x.k==='t');if(!L.length)return false;const x=L.sort((a,b)=>b.x.t.length-a.x.t.length)[0].x,box=$('#pan .in');box.innerHTML=`<div class="tt"><b>大声读，弹药翻倍！</b></div><p class="std big">${x.full||x.t}</p><p class="mic"><i></i>对着手机大声读</p><button class="dim" id="sk">跳过</button>`;let skip=false;const v=await Promise.race([listen({need:Math.min(1.2,.3+x.t.length*.03),wait:9},$('.mic i')),new Promise(go=>$('#sk').onclick=()=>{skip=true;go(null)})]);closeMic();if(v){S.get();fl('#flash',.7,500)}return !!v}
// 写一轮：返回没写对的题
async function quiz(list,title,must,opts={}){list=list.filter(Boolean);mode='panel';need=true;I.fire=false;prefetch(list.flatMap(x=>[...(x.c||[]),x.en===1||x.en===true?null:x.en,x.au]));fb.classList.remove('dn');J.x=J.y=0;S.freeze();panel(true);let bad=[],res,tries=0;for(;;){res=await write(list,title,must?{...opts,noSkip:true}:opts);if(!res.length){if(res.skipped)ag(24);bad=[];break}const ok=await check(res);if(soulActiveQuestion)lastSoulQuiz={submitted:res.length>0,ok:res.length===list.length&&ok.every(Boolean),assisted:res.some(r=>r.assisted||!r.auto)};bad=res.filter((_,i)=>!ok[i]).map(r=>r.x);const good=res.length-bad.length,big=res.reduce((n,r,i)=>n+(ok[i]?r.x.k==='s'?5:r.x.kind==='box'?1:r.x.auto?1.15:1.7:0),0);ag(big*24);ug(bad.length||res.length<2?good*18:res.length<3?60:100);if(!bad.length&&res.length>1&&await shout(res))ag(big*24,320);if(!bad.length||!must||++tries>2)break;list=bad.map(again);title=list.every(x=>x.kind==='math')?'换个数，再来一次':list.every(x=>x.auto)?'看清楚为什么，再来一次':'看清楚标准答案，再来一次'}panel(false);mode='play';hud();raise();return bad}
// 神器升级：重新打造模型，把新样子亮出来
function raise(){const L=upgrades();if(!L.length)return;const [k,t]=L.at(-1),w=SK[k];if(W.zone)arm();S.up();fl('#flash',.8,700);const e=$('#upg');e.style.setProperty('--t',TIER[t].c);e.innerHTML=`<img src="w/${w.w}${t}.webp" alt=""><span>${w.n}练得好！</span><b class="s">${w.wn}</b><em>${TIER[t].n}</em>`;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
async function reload(){if(scripted()){P.ammo=Math.max(P.ammo,90);S.clack();hud();return}if(soulOn())return openSoul(false);if(mode!=='play'||(!fight&&!barriers.length))return;const el=F.foes.filter(f=>f.sh&&f.word);if(el.length){const re=el.map(f=>again(f.word)),bad=await quiz(re,'重做错题，打破护盾');for(const [i,f]of el.entries())if(bad.includes(re[i])&&(f.tries=(f.tries||0)+1)<3)f.word=re[i];else{f.word=null;F.shield(f,false);S.shbreak();shake=.3}if(!bad.length)toast('护盾全破，开火！')}else{const bad=await quiz([fastOne()],'快速装弹');if(!bad.length)toast('装弹完成')}}

// ───── 流程 ─────
const GEAR=['shot','staff','bow','rocket'];const cl=(x,z)=>clamp(x,pathX(z)-W.wide()+.2,pathX(z)+W.wide()-.2)
function spawn(t,x,ahead,k){const z=P.z-ahead,f=F.spawn(t,cl(pathX(z)+x,z),z,k);f.ondie=()=>{stats.kills++;S.stone();S.boom(f.k>1?.9:.55);shake=Math.max(shake,.2);ug(7);if(PK.vamp)P.hp=Math.min(P.max,P.hp+6*PK.vamp);if(PK.boom){const p=f.pos();setTimeout(()=>blast(p,4.2,44*PK.boom,false,0xffb03a),90)}hud()};return f}
async function enter(i){cancelGoalCue();goalCueText='';resetAnnouncements();closeGuide();if(scripted())hai?.clearStage();zi=i;Z=lv.z[i];ei=0;fight=null;boss=null;asking=false;wardOff();clearBarriers();clearCrates();clearWaves();AFX.clear();comboN=0;comboT=0;hitStop=0;waveCd=6;$('#combo')?.classList.remove('on');hz=0;mode='load';F.clearFoes();F.clearShots();if(lv.day){lv.sub=deal.sub=lv.subs[i];lv.tier=lv.tiers[i];lv.img=lv.imgs[i];PK.w=3*(PK.wall||0)}if(GRADE.rules.startShield>0)PK.w=Math.max(PK.w||0,GRADE.rules.startShield);cover(true,lv.zn[i],lv.day?`第 ${i+1} 间，一共 5 间`:lv.n+'　'+lv.t);await wait(60);if(W.gfx.want!=null)setQ(W.gfx.want);await W.preload(Z);W.setZone(Z);await warm(scripted()?['wolf','golem']:typesOf(i));encs=scripted()?[]:lv.day?[i>3?{z:-14,boss:1}:{z:-12,i}]:i<2?[{z:-13,i:i*2,q:i*2},{z:-39,i:i*2+1,q:i*2+1}]:[{z:-11,i:3,q:4,last:1},{z:-31,boss:1}];
 // Leave a stretch for movement, obstacles and crates between encounters.
 if(supplying()&&i<2)encs=[{z:-23,i:i*2+(station.seed%2)}]
 Object.assign(P,{x:pathX(3),z:3,yaw:0,pitch:.03,max:hpMax(hero)+40*(PK.hp||0),crouch:false,crouchK:0,jumpY:0,jumpVy:0,jumpCount:0,flipT:0,landSquash:0,airSlam:false,roll:0,slideT:0,chargeHold:false,chargeT:0,counterT:0,fovKick:0,slashT:0,slashCool:0,slashCombo:0,actT:0});P.hp=supplying()?Math.min(P.max,Math.max(1,P.hp)):lv.day?Math.min(P.max,P.hp+25):Math.max(P.hp,P.max*.7);if(!supplying())P.ammo=Math.max(P.ammo,90);P.y=height(P.x,P.z);
 if(scripted()){
  pick.forEach(p=>scene.remove(p.g));pick=[];F.hard.v=.75;F.hard.boss=1
  buildAvatar();setCam(thirdPerson);ambience(Z.k,Z.m);PT.equip(save.pet&&petOn(save.pet)?save.pet:null)
  mode='play';need=true;P.stop=true;P.inv=2;cover(false);hai.enter(i);hud()
  if(lv.z[i+1])setTimeout(()=>{if(scripted()&&zi===i)W.preload(lv.z[i+1]).catch(()=>{})},5000)
  return
 }
 if(!exam){if(lv.day&&i<4)spawnBarrier(-7.5);else if(!lv.day&&i<2){spawnBarrier(-8.5);spawnBarrier(-28)}else if(!lv.day&&i===2)spawnBarrier(-7.5)}
 spawnCrates()
 pick.forEach(p=>scene.remove(p.g));const lack=GEAR.filter(w=>!P.own.includes(w));pick=(lv.day?[-5]:i<2?[-5,-31]:[-22]).map((z,j)=>{const id=lv.day||i<2?lack[j]:null,w=id?A.LIST.find(w=>w.id===id):null,c=w?0xffc860:0x5ae0ff,g=new THREE.Group,x=cl(pathX(z)+rnd(1.4,-1.4),z);const b=new THREE.Mesh(new THREE.OctahedronGeometry(.34),W.Std({color:c,emissive:c,emissiveIntensity:.9,metalness:.4,roughness:.2}));b.position.y=1.2;const m=new THREE.Mesh(new THREE.CylinderGeometry(.3,.5,9,20,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.13,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false,fog:false}));m.position.y=4.5;g.add(b,m,W.glow(c,2.6,.7));g.children[2].position.y=1.2;g.position.set(x,height(x,z),z);scene.add(g);return{g,w,b}})
 buildAvatar();setCam(thirdPerson);ambience(Z.k,Z.m);need=true;PT.equip(save.pet&&petOn(save.pet)?save.pet:null);if(i===0&&P.tale){mode='watch';cover(false);await once('i')}cover(false);mode='play';need=true;P.hold=T+1.6;walk(false);fl('#flash',1,1100);toast(lv.day?`第 ${i+1} 间`:`${lv.n}　${lv.t}`,lv.zn[i]);goal(barriers.length?'推摇杆前进 · 遇路障先开火':'推摇杆前进 · 遇怪先开火');if(supplying()){goal(lv.zn[i]+(i===2?'，击败首领，解除封锁。':'，穿过封锁，找到光门。')+(station.done===zi?'本区已补给，连击破盾。':'遇到护盾，到补给站完成一组题。'))}else if(soulOn()){const a=storyArc(GRADE.id,lv.sub,lv.tier);if(a){const sceneLine=a.beats[i%a.beats.length];setTimeout(()=>{if(mode==='play'&&zi===i&&!fight){toast(sceneLine,a.place);goal(stageTitle(lv,i)+' · 遇守关者再修炼')}},2600)}}hud();keepRun();if(lv.z[i+1])setTimeout(()=>W.preload(lv.z[i+1]),6000)}
const keepRun=()=>lv.campaign?campaignPersist():lv.hailibu?store(HAI_KEY,haiGame):store(supplying()?GRADE.runKey+'.supply.'+lv.id:GRADE.runKey,{station:supplying()?{...station,ammo:P.ammo,hp:P.hp,ult:P.ult}:null,id:lv.id,zi,d:diff,got,lit0,pk:PK,soul:soulOn()?soul:null,mastery:masteryBatch.map(t=>({key:t.item.key,seed:t.seed,missed:t.missed})),day:lv.day,pp:exam?refs(exam):0,v:2,kills:stats.kills,log:log.map(l=>[l.x.id,l.ok?1:0,l.miss?1:0,refOf(l.x),l.ink.map(q=>[q.c,...q.p]),l.said?1:0,l.sel||0,l.paper?1:0,l.photoId||0])})
// A background/reload is a checkpoint, not a free supply grant.
function saveSupplyOnLeave(){if(supplying()&&['play','pause','panel','watch'].includes(mode))keepRun()}
addEventListener('pagehide',saveSupplyOnLeave)
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveSupplyOnLeave()})
const MIS={c:['先开火轰击怪物 → 答题必杀','先攻破防'],h:['守住星灯，轰击怪物破盾','守护星灯'],p:['先打碎三个阵眼再集火','破阵'],r:['消灭全部敌人','乱石突围']}
const strike=(f,n)=>{const p=muzzlePos();for(let i=0;i<4;i++)setTimeout(()=>{const g=f.dead?null:f,q=f.pos(0).add(new V3(rnd(1,-1),0,rnd(1,-1)));q.y=height(q.x,q.z)+.2;HIT[hero](q,g,.7,p);if(!i){S.boom(.7);shake=Math.max(shake,.3);if(g){num(g.pos(),n,'c');g.hit(n,g.pos())}}},i*110)}
// 先攻后答必杀触发：玩家自由走位轰击护盾怪 → 弹 1 道快题 → 答对立刻切回 3D 轰出必杀重击
async function triggerStrike(f){
  if(asking||mode!=='play'||!f||f.dead)return
  if(soulOn()){activateSoulGuard(f);return}
  if(f===boss){return breakShield()}
  if(f.revengeQ){
    asking=true;f.strikeHits=0
    const rx=again(f.revengeQ)
    const bad=await quiz([rx],'⚡ 错题复仇悬赏 · 答对亲手斩杀（双倍星尘 + 满格绝招）！',false,{allowSkip:false})
    if(!f.dead){
      if(!bad.length){
        mode='watch';need=true;await wait(160)
        F.shield(f,false);f.strikeNeed=0;f.revengeQ=null;S.shbreak()
        strike(f,f.max)
        const bonus=18;save.dust+=bonus;got+=bonus;keep()
        P.ult=100;ag(45)
        const rw=recordRevengeWin(save,keep)
        toast(rw.newly.length?`复仇斩杀！双倍星尘 +${bonus}，再领 +2 排位券！`:`复仇斩杀！双倍星尘 +${bonus}，绝招满格！`,'⚡ 错题复仇成功')
        await wait(520);mode='play'
      }else{
        pushRevengeItem(f.revengeQ)
        f.strikeHits=0;toast('差点就复仇成功！记住微讲堂口诀再打它一次！');mode='play'
      }
    }
    asking=false;hud();return
  }
  if(f.isDuel){
    asking=true;f.strikeHits=0
    const x=f.duelQ.shift()||fastOne()
    const bad=await quiz([x],f.duelCb>0?`连击 ${f.duelCb+1}！答对轰出必杀！`:'蓄力对决 · 答对轰出必杀！',false,{allowSkip:false})
    if(!f.dead){
      if(!bad.length){
        f.duelCb=(f.duelCb||0)+1;mode='watch';need=true;await wait(160)
        const dmg=Math.round(f.max*(.28+Math.min(f.duelCb,3)*.06))
        strike(f,dmg);ag(32);ug(20)
        if(f.hp-dmg<=f.max*.32){F.shield(f,false);f.strikeNeed=0;S.shbreak();toast('护盾粉碎！全力开火收割！','破防成功');goal('全力开火打倒它')}
        else{f.strikeNeed=1;toast(`必杀重击！连对 ${f.duelCb} 题，继续轰击！`,'漂亮！');goal('继续攻击精英怪蓄力')}
        await wait(520);mode='play'
      }else{
        f.duelCb=0;f.duelQ.splice(Math.min(1,f.duelQ.length),0,again(x))
        toast('它挡住了！走位躲避后再开火蓄力！');mode='play'
      }
    }
    asking=false;hud();return
  }
  asking=true;f.strikeHits=0
  if(fight?.pendingMastery){
    const mt=fight.pendingMastery;fight.pendingMastery=null
    await chargeMastery(mt)
    if(!f.dead){F.shield(f,false);f.strikeNeed=0;S.shbreak();strike(f,Math.round(f.max*.72));await wait(420)}
    mode='play';asking=false;hud();return
  }
  const qList=fight?.qQueue||[]
  const remShield=F.foes.filter(x=>x.sh&&x.strikeNeed>0&&!x.dead).length
  const take=exam?(remShield<=1?Math.max(1,qList.length):Math.min(2,Math.max(1,Math.ceil(qList.length/remShield)))):1
  const slice=qList.length?qList.splice(0,take):[fastOne()]
  const title=exam?`模拟卷 ${fight.q+1} / 8 · 必杀蓄力`:'蓄力一击 · 答对轰出必杀重击！'
  const bad=await quiz(slice,title,false,{allowSkip:!exam})
  if(!f.dead){
    if(!bad.length){
      mode='watch';need=true;await wait(160)
      F.shield(f,false);f.strikeNeed=0;S.shbreak()
      strike(f,Math.round(f.max*.72))
      if(!exam&&!qList.length)for(const o of F.foes)if(o!==f&&o.sh&&o.strikeNeed>0&&!o.dead){F.shield(o,false);o.strikeNeed=0}
      ag(36);ug(22);toast('必杀一击！护盾粉碎！','重击破防');goal('全力开火消灭剩余敌人')
      await wait(520);mode='play'
    }else{
      if(exam)qList.unshift(...bad.map(again));else qList.push(...bad.map(again))
      f.strikeHits=0;toast('护盾还在！走位躲避后再开火蓄力！');mode='play'
    }
  }
  asking=false;hud()
}
// 精英对决：自由走位、先轰击精英怪 → 弹 1 道快题 → 轰出连击必杀
async function duel(e){
  const f=spawn(TYPE[[...lv.foes[zi]].find(c=>c!=='b')||'g'],0,11,1.55)
  f.elite=1;f.isDuel=1;f.duelQ=deal.duel(6);f.duelCb=0;f.strikeNeed=soulOn()?5:1;f.strikeHits=0
  prefetch(f.duelQ.flatMap(x=>x.c||[]))
  F.shield(f,true,0xffc852);if(!supplying())P.ammo=Math.max(P.ammo,90)
  toast(supplying()?'向金盾连续开火！':'精英怪现身！先开火轰击它，再答对轰出连击必杀！','精英对决')
  goal(supplying()?'瞄准精英怪，连击破盾':'攻击精英怪 → 答题打必杀');mode='play';hud()
}
async function encounter(e){
  fight=e;ei++;hz=0
  if(!exam&&(e.last||lv.day&&e.i===1)){e.m='q';return duel(e)}
  const m=lv.mis[e.i]||'c',pool=lv.foes[zi],n=supplying()?3:Math.min(7,3+(lv.tier>3?1:0)+(lv.tier>6?1:0)+(e.i===3?1:0)+D.add)
  e.m=m;S.roar(.9);shake=.35
  const w=Math.min(3.2,W.wide()+.4),fs=[],mk=(c,x,d,k)=>{if(c==='b')for(let i=0;i<3;i++)fs.push(spawn('bat',x+(i-1)*1.4,d+i));else fs.push(spawn(TYPE[c],x,d,k))}
  F.hard.v=(.86+lv.tier*.055)*(m==='h'?.8:1)*D.hp*(GRADE.rules.foeHpScale||1)
  const put=(a,b)=>{for(let i=a;i<b;i++)mk(pool[(i+e.i)%pool.length],(i%3-1)*w+rnd(.5,-.5),13+Math.floor(i/3)*4+rnd(2))}
  if(m==='p'){
    const el=spawn(TYPE[pool[0]==='b'?pool[1]:pool[0]],0,17,1.45);el.elite=1;F.shield(el,true,0xffc04a);fs.push(el)
    e.py=[-1,1,0].map((s,i)=>{const p=spawn('pylon',s*w,11+i*3.4);const o=p.ondie;p.ondie=()=>{o();if(!F.foes.some(f=>f.type==='pylon')&&el.sh){F.shield(el,false);S.shbreak();shake=.4;toast('护盾散了，集中打它！','破阵');goal('消灭全部敌人')}};return p})
    put(0,Math.max(1,n-3))
  }else if(m==='h'){wardUp(P.z-5.5);put(0,Math.ceil(n*.6));e.left=n+1-Math.ceil(n*.6);fs.forEach((f,i)=>{if(i%2)f.tgt=wardT})}
  else put(0,n)
  const talk1=!exam&&!lv.day&&e.i===3?deal.say():[],rawQ=exam?exam[e.q]:lv.day&&e.i===3?deal.wrong(5):[...talk1,...deal.enc(e.i)]
  let waveQ=[...rawQ]
  if(isDictLast()){
    const fastQ=rawQ.filter(x=>!isWriteItem(x)),writeQ=rawQ.filter(isWriteItem)
    if(writeQ.length){
      pushDeferred(writeQ)
      waveQ=fastQ.length?fastQ:(deal.duel?.(3)||[]).filter(Boolean)
      if(!waveQ.length)waveQ=writeQ
      else if(!P.dictHint){P.dictHint=1;toast('默写已集中到终极 BOSS 关，先畅快战斗！')}
    }
  }
  e.qQueue=waveQ.slice()
  e.pendingMastery=(masteryBatch[e.i]&&(!isDictLast()||masteryBatch[e.i].item.math))?masteryBatch[e.i]:null
  const cands=fs.filter(f=>f.type!=='pylon'&&!f.elite&&!f.dead&&f.type!=='bat');if(soulOn()&&!cands.length)cands.push(spawn(isG2?'block':'golem',0,13,1.2))
  const shieldCount=soulOn()?Math.min(cands.length,diff>0?2:1):Math.min(cands.length,Math.max(1,Math.min(exam?3:2,e.qQueue.length+(e.pendingMastery?1:0))))
  for(let k=0;k<shieldCount;k++){const f=cands[k];F.shield(f,true,0xffc852);f.strikeNeed=soulOn()?4:2;f.strikeHits=0}
  const rv=!exam&&!soulOn()?popRevengeItem(lv.sub):null
  if(rv&&cands.length){
    const rf=cands[shieldCount]||cands[0]
    rf.revengeQ=rv.x;rf.strikeNeed=1;rf.strikeHits=0
    F.shield(rf,true,0xd870ff)
    setTimeout(()=>{if(fight===e&&mode==='play'&&!rf.dead)toast('紫色光盾是【错题复仇悬赏怪】！击打答对双倍星尘 + 满格绝招！','⚡ 错题复仇')},1400)
  }
  if(!supplying())P.ammo=Math.max(P.ammo,80);mode='play'
  toast(supplying()?(station.done===zi?'瞄准金盾，持续攻击即可击破':'先射击，遇到护盾再点补给站'):soulOn()?'普通怪自由攻击，金色护盾怪需要知识口令。':'发现怪物！先开火轰击蓄力，答对轰出必杀一击！',MIS[m][1]);goal(supplying()?(station.done===zi?'击破金色护盾，继续前行':'连续射击金盾，再点补给站'):soulOn()?'自由战斗 · 遇到护盾怪再修炼':MIS[m][0]);hud()
  if(!P.told){P.told=1;setTimeout(()=>{if(fight&&mode==='play')toast('左手摇杆走位，按住右下攻击键先轰击破防！')},2300)}
}
// 守护：路上的星灯，敌人会去打它
const wardT=()=>F.ward.on?{x:F.ward.p.x,y:F.ward.p.y+.2,z:F.ward.p.z,hurt:n=>F.ward.hurt(n)}:null
function wardUp(z){const g=new THREE.Group,x=cl(pathX(z)+2.1*(P.x>pathX(z)?-1:1),z),y=height(x,z),c=HERO[hero].c,b=new THREE.Mesh(new THREE.CylinderGeometry(.55,.8,.5,8),W.stone('metal',{color:0xc8b080,metalness:.8,roughness:.35})),o=new THREE.Mesh(new THREE.OctahedronGeometry(.46),W.Std({color:c,emissive:c,emissiveIntensity:1.1,roughness:.2}));b.position.y=.25;o.position.y=1.5;o.scale.y=1.5;g.add(b,o,W.glow(c,2.2,.5));g.children[2].position.y=1.5;g.scale.setScalar(.82);g.position.set(x,y,z);scene.add(g);wardG=g;F.ward.on=true;F.ward.max=F.ward.hp=130+lv.tier*8;F.ward.p.set(x,y+1.2,z);F.ward.hurt=n=>{if(mode!=='play'||!F.ward.on)return;F.ward.hp-=n;FX.spark(F.ward.p,12,[c,0xffffff],{v:5,s:.2,l:.4});S.shield();if(F.ward.hp<=0)wardFix();hud()}}
function wardOff(){if(wardG)scene.remove(wardG);wardG=null;F.ward.on=false}
async function wardFix(){S.shbreak();shake=.6;if(soulOn()){F.ward.hp=F.ward.max*.48;toast('星灯受到冲击。可继续守护，也可主动召唤仙师修炼。');hud();return}await quiz([fastOne()],'星灯快灭了！答对一题点亮它',true);F.ward.hp=F.ward.max;toast('星灯又亮了！');for(const f of F.foes)if(Math.hypot(f.g.position.x-F.ward.p.x,f.g.position.z-F.ward.p.z)<6&&!f.sh)f.froze=2.5;FX.ring(F.ward.p,HERO[hero].c,8,.7);hud()}
// 首领：三层护盾均先开火轰击蓄力破防；开启「默写放最后」时，前两层快节奏破盾，终极第三层集中一次性默写（不可跳过）
async function bossFight(e){
  fight=e;ei++;hz=0
  const [t,n]=lv.b,k=t==='golem'?3:t==='dragon'?1.6:t==='eye'?3:2.6
  F.hard.v=1;F.hard.boss=(.78+lv.tier*.055)*D.hp**.7*(GRADE.rules.foeHpScale||1)
  S.roar(1.6);shake=.4;goal('轰击首领护盾！')
  const z=e.z-(t==='wolf'||t==='mage'?15:18)
  boss=F.spawn(t,pathX(z),z,k)
  if(soulOn()){const original=boss.hit;boss.hit=function(n,p){const floor=ph===1?this.max*.66:ph===2?this.max*.33:0;if(this.sh)return;if(floor>0)n=Math.min(n,Math.max(0,this.hp-floor+.01));return original.call(this,n,p)}}
  boss.ondie=()=>{const p=boss?.pos()||new V3(P.x,3,P.z-10);boss=null;stats.kills++;S.boom(1.6);S.boom(1.2);shake=.9;fl('#flash',.9,900);for(const f of[...F.foes])if(!f.dead)f.die();for(let i=0;i<5;i++)setTimeout(()=>{FX.boom(p.clone().add(new V3(rnd(4,-4),rnd(4,-2),rnd(4,-4))),0xff7a22,1.6);S.boom(1)},i*170)}
  F.shield(boss,true,0x5ac8ff);boss.strikeNeed=soulOn()?5:2;boss.strikeHits=0;if(!supplying())P.ammo=Math.max(P.ammo,90)
  mode='watch';hud();P.yaw=Math.atan2(P.x-boss.g.position.x,P.z-boss.g.position.z);P.pitch=.06
  if(P.tale&&!save.seen[lv.id+'b']){await wait(1200);await once('b')}
  else{toast('终极首领现身！先开火轰击护盾触发破防！',n);await wait(1200)}
  if(!boss)return
  const rawBoss=exam?exam.slice(5):deal.boss()
  if(isDictLast()){
    const bFast=[],bWrite=[]
    for(const seg of rawBoss)for(const x of [seg].flat().filter(Boolean))(isWriteItem(x)?bWrite:bFast).push(x)
    const allW=[]
    for(const x of [...bWrite,...deferredWrites])if(isWriteItem(x)&&!allW.some(y=>y.id===x.id))allW.push(x)
    if(allW.length){
      const finalW=exam?allW:allW.slice(0,5),half=Math.ceil(bFast.length/2),s1=bFast.slice(0,half),s2=bFast.slice(half)
      qs=[s1.length?s1:[fastOne()],s2.length?s2:[fastOne()],finalW]
    }else qs=rawBoss
    deferredWrites=[]
  }else qs=rawBoss
  ph=0;asking=false;e.masteryDone=false;mode='play';hud()
}
let qs=[],ph=0,asking=false,bt=0
async function breakShield(){
  if(asking||!boss)return
  asking=true;boss.strikeHits=0
  if(ph===2&&masteryBatch.length&&fight&&!fight.masteryDone){fight.masteryDone=true;await chargeMastery(review(masteryBatch),true)}
  const L=[qs[ph]||fastOne()].flat(),hasW=L.some(isWriteItem)
  const title=exam?`模拟卷 ${ph+6} / 8`+(hasW?' · 终极默写（不可跳过）':''):hasW&&ph===2?'终极 BOSS 默写封印（不可跳过）':`第 ${ph+1} 层护盾 · 答对轰破！`
  const bad=await quiz(L,title,false,{bossMust:hasW})
  if(!boss){asking=false;return}
  if(bad.length&&++bt<3){toast('护盾未破！躲开攻击后再次轰击首领！');goal('轰击首领再破盾');qs[ph]=bad.map(again);boss.strikeNeed=2;boss.strikeHits=0;asking=false;mode='play';hud();return}
  bt=0;mode='watch';need=true;await wait(160)
  F.shield(boss,false);boss.strikeNeed=0;S.shbreak();shake=.55
  strike(boss,Math.round(boss.max*.14))
  boss.froze=bad.length?1.2:3.2;P.ammo=Math.max(P.ammo,Math.min(320,P.ammo+60))
  if(ph===2)P.ult=100
  ph++;toast(ph===3?'终极封印碎裂！绝招满格，全力一击！':'必杀破盾！趁它动不了全力开火！','护盾粉碎');goal('集火攻击发光核心')
  await wait(480);mode='play';asking=false;hud()
}
// 落石：先亮一个圈，一秒后砸下来
const RG=new THREE.RingGeometry(.82,1,40);RG.rotateX(-Math.PI/2);const rockD=[];function meteor(){const me=dir(),au=!me.l&&!P.stop,lead=au?.62:.95,m=au?{x:0,z:-.8}:me,x=cl(P.x+m.x*4.2*lead+rnd(1.6,-1.6),P.z),z=P.z+m.z*4.2*lead+rnd(1.4,-1.8),y=height(x,z),r=new THREE.Mesh(RG,new THREE.MeshBasicMaterial({color:0xff5a2a,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));r.position.set(x,y+.08,z);const g=new THREE.Group,b=new THREE.Mesh(W.G.rockLo,stoneMat());b.scale.setScalar(.75);g.add(b,W.glow(0xff7a2a,2.8,.9));scene.add(r,g);rockD.push({r,g,x,y,z,t:0})}
function meteors(dt){for(const m of[...rockD]){m.t+=dt;const k=Math.min(1,m.t/1.05);m.r.scale.setScalar(.3+k*1.5);m.g.position.set(m.x+(1-k)*5,m.y+.4+(1-k)*17,m.z-(1-k)*6);m.g.rotation.x+=dt*6;FX.spark(m.g.position,1,[0xff7a22,0xffd08a],{v:.6,s:.34,l:.5});if(k>=1){FX.boom(new V3(m.x,m.y+.4,m.z),0xff7a2a,.9);S.boom(.6);shake=Math.max(shake,.22);if(Math.hypot(P.x-m.x,P.z-m.z)<1.7)hurt(11);scene.remove(m.r,m.g);rockD.splice(rockD.indexOf(m),1)}}}
function tick(dt){const pl=P;cool-=dt;P.inv-=dt;P.dash-=dt;P.slashCool=Math.max(0,P.slashCool-dt);P.slashT=Math.max(0,P.slashT-dt);P.roll=Math.max(0,P.roll-dt);P.actT=Math.max(0,P.actT-dt*3.4);P.flipT=Math.max(0,P.flipT-dt);P.landSquash=Math.max(0,P.landSquash-dt*5.5);P.counterT=Math.max(0,P.counterT-dt);P.fovKick*=Math.exp(-dt*7)
 if(P.chargeHold){P.chargeT=Math.min(1,P.chargeT+dt);if(mb&&P.chargeT>.12){mb.classList.add('chg');mb.style.setProperty('--chg',Math.min(100,Math.round(P.chargeT/.34*100))+'%')}}
 const tgtCrouch=(P.crouch&&P.jumpY<.08)||P.slideT>0?1:0;P.crouchK+=(tgtCrouch-P.crouchK)*Math.min(1,dt*14)
 if(P.jumpY>0||P.jumpVy>0){P.jumpY+=P.jumpVy*dt;P.jumpVy-=(P.airSlam?32:21)*dt;if(P.jumpY<=0){P.jumpY=0;P.jumpVy=0;P.jumpCount=0;P.flipT=0;P.landSquash=Math.max(P.landSquash,.75);if(P.airSlam)landAirSlam();else S.land()}}
 if(comboT>0){comboT-=dt;if(comboT<=0){comboN=0;$('#combo')?.classList.remove('on')}}
 let m=dir();if(scripted())m=hai?.direction(m)||m;else if(m.l)P.hold=T+.5;else m=auto(dt)||m;const ws=((hero==='wind'||hero==='pinwheel')?5.7:4.7)*(1-P.crouchK*.38)*(lv.campaign?(1+.08*(PK.commandDash||0))*(hai?.speedK||1):1);let vx=m.x*ws,vz=m.z*ws
 if(P.slideT>0){
   P.slideT=Math.max(0,P.slideT-dt);vx=P.slideX*11.4;vz=P.slideZ*11.4
   P.slideSpk-=dt;if(P.slideSpk<=0){P.slideSpk=.065;AFX.spawnSlideSparks(new V3(P.x,P.y,P.z),new V3(P.slideX,0,P.slideZ),HERO[hero].c)}
   P.ghostCd-=dt;if(P.ghostCd<=0){P.ghostCd=.14;spawnGhost()}
   for(const cr of[...crates])if(!cr.dead&&Math.hypot(cr.x-P.x,cr.z-P.z)<1.6)smashCrate(cr)
 }else if(P.dash>0){
   vx=P.dx*13;vz=P.dz*13
   P.ghostCd-=dt;if(P.ghostCd<=0){P.ghostCd=.085;spawnGhost()}
 }
 if(P.lunge){const s=Math.min(P.lunge.l,24*dt);P.x+=P.lunge.x*s;P.z+=P.lunge.z*s;P.lunge.l-=s;if(P.lunge.l<=.01)P.lunge=null}
 P.x+=vx*dt;P.z+=vz*dt;const px=pathX(P.z),wd=W.wide();P.x=clamp(P.x,px-wd,px+wd);const e=fight;P.z=clamp(P.z,e?e.z-(e.boss?12:17):-LEN+.6,e?e.z+6:6)
 for(const b of barriers){if(b.dead)continue;if(P.z<b.z+2.4&&P.z>b.z-2&&!(soulOn()&&P.jumpY>1.05)){P.z=b.z+2.4;if(!b.warned){b.warned=true;toast('前方封印路障！按右下攻击键轰击破障！','发现路障');goal(soulOn()?'跳过或攻击路障，继续前进':'攻击路障 → 答题轰碎')}}else if(!b.warned&&P.z-b.z<10&&P.z>b.z){b.warned=true;toast('前方发现封印路障，开火轰击它！','路障挡道');goal(soulOn()?'跳过或攻击路障，继续前进':'攻击路障 → 答题轰碎')}}
 const mv=Math.min(1,Math.hypot(vx,vz)/4.7);P.move+=(mv-P.move)*Math.min(1,dt*9);const b0=P.bob;P.bob+=dt*(P.crouch?7.2:9.5)*mv*(P.jumpY<.08?1:0);if(P.jumpY<.08&&Math.floor(b0/Math.PI)!==Math.floor(P.bob/Math.PI)&&mv>.3)S.step(Z.k)
 if(I.fire){const a=aim(lid===null?1.5:.42);if(a){const v=a.f.pos().sub(camera.position),y=Math.atan2(-v.x,-v.z),p=Math.atan2(v.y,Math.hypot(v.x,v.z));let d=y-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));const k=Math.min(1,dt*6);P.yaw+=d*k;P.pitch+=(p-P.pitch)*k}shoot()}
 $('.x').classList.toggle('lock',!!aim(.05))
 for(const p of[...pick]){p.b.rotation.y+=dt*2;if(Math.hypot(P.x-p.g.position.x,P.z-p.g.position.z)<1.7){scene.remove(p.g);pick.splice(pick.indexOf(p),1);S.get();FX.ring(p.g.position.clone().setY(p.g.position.y+.3),p.w?0xffc860:0x5ae0ff,4);if(p.w){P.own.push(p.w.id);save.own=P.own;keep();A.equip(p.w.id);syncAvatarWeapon();pg=0;arms();toast(p.w.d,'获得 '+p.w.n)}else{ag(30);P.hp=P.max;toast('弹药 +30，生命补满')}hud()}}
 if(lv.hailibu){hai?.tick(dt);return}
 if(lv.campaign){hai?.tick(dt);return}
 if(!fight&&W.gfx.want!=null&&P.z>-50)return rezone(W.gfx.want);
 if(!fight){const n=encs[ei];if(n&&P.z<n.z)n.boss?bossFight(n):encounter(n);if(!n){const g=W.zone.gate,o=g.portal.material.uniforms.o;o.value=Math.min(1,o.value+dt);if((Math.hypot(P.x-g.position.x,P.z-g.position.z)<2.3||P.z<g.position.z+.4)&&mode==='play'){if(supplying()&&station.done!==zi){goal('进入光门前，先点补给站完成一组题');return}S.portal();enter(zi+1)}}else if(n&&!n.boss&&ei===1&&lv.mis[n.i]==='r'){hz-=dt;if(hz<0&&P.z<-17){if(!n.warn){n.warn=1;toast('别停下，一直跑！','落石')}hz=rnd(.62,.34);meteor()}}}
 else if(!F.foes.length&&!boss){if(fight.left>0){const k=fight.left;fight.left=0;toast('又来了一批，守住！','第二波');S.roar(.8);const pool=lv.foes[zi],w=Math.min(3.2,W.wide()+.4);for(let i=0;i<k;i++){const c=pool[(i+1)%pool.length],f=[];if(c==='b')for(let q=0;q<3;q++)f.push(spawn('bat',(q-1)*1.4,14+q));else f.push(spawn(TYPE[c],(i%3-1)*w,14+rnd(3)));f.forEach((q,j)=>{if((i+j)%2===0)q.tgt=wardT})}return}const wasBoss=fight.boss;fight=null;F.clearShots();clearWaves();wardOff();if(wasBoss){mode='watch';S.win();setTimeout(async()=>{if(P.tale)await once('o');finish()},2200)}else if(lv.day){mode='watch';S.win();P.hp=Math.min(P.max,P.hp+20);toast('选一个祝福，进下一间','清场！');setTimeout(async()=>{await perk();S.portal();enter(zi+1)},1500)}else{P.hp=Math.min(P.max,P.hp+30);S.win();const n=encs[ei];toast(n?'推摇杆继续前进':'传送门打开了，走进光门！','清场！');goal(n?'推摇杆前进 · 遇障先开火':'推摇杆走进传送门');P.hold=T+1.3;keepRun()}hud()}
 else if(boss){const lim=[.66,.33,0][ph-1];if(ph>0&&ph<3&&!boss.sh&&boss.hp/boss.max<lim){boss.hp=boss.max*lim;F.shield(boss,true,ph===2?0xff4a6e:0x5ac8ff);boss.strikeNeed=soulOn()?5:2;boss.strikeHits=0;boss.soulReady=false;boss.soulQuestion=null;S.roar(1.5);toast(supplying()?'持续攻击，击破巨兽护盾！':soulOn()?'巨兽重新凝聚知识护盾！先自由战斗，再验证新的知识口令。':ph===2?'终极封印护盾！开火轰击开启最终默写决战！':'首领重凝护盾！再次开火轰击破防！');goal('轰击首领护盾！');hud()}}
 else if(!soulOn()&&F.foes.every(f=>f.sh&&f.word)&&!fight.auto){fight.auto=setTimeout(()=>{if(fight)fight.auto=0;if(mode==='play'&&F.foes.length&&F.foes.every(f=>f.sh&&f.word))reload()},1100)}}
let last=performance.now()
let need=true
function sim(dt){T+=dt;if(mode==='play')tick(dt);const act=mode==='play',pl={x:P.x,y:P.y+1.65+P.jumpY-P.crouchK*.62,z:P.z};for(const f of[...F.foes])f.update(dt*D.sp,pl,act);for(const b of barriers){if(b.dead)continue;b.core.rotation.y+=dt*2.1;b.core.position.y=1.72+Math.sin(T*3.2)*.14;b.hurt=Math.max(0,(b.hurt||0)-dt*5);b.wall.material.opacity=.22+.08*Math.sin(T*4)+b.hurt*.38;b.g.position.x=b.x+(b.hurt>0?Math.sin(T*70)*.1*b.hurt:0)}for(const c of crates){if(c.dead)continue;c.gem.rotation.y+=dt*2.4;c.gem.position.y=1.12+Math.sin(T*3.5+c.z)*.08}if(act){F.stepShots(dt,pl);rockets(dt);meteors(dt);stepWaves(dt);if(wardG){wardG.children[1].rotation.y+=dt*1.5;const h=F.ward.hp/F.ward.max;wardG.children[2].material.opacity=.15+h*.35;wardG.children[1].material.emissiveIntensity=.25+h}}
 PT.step(dt,{yaw:P.yaw,on:act&&(!!fight||scripted()&&F.foes.length>0),foes:F.foes,k:1+.8*(PK.pet||0),lv:lvOf('p',save.pet),hit:(f,n,c)=>damage(f,n,c),heal:n=>{if(P.hp>=P.max)return false;P.hp=Math.min(P.max,P.hp+n);hud();return true}});FX.step(dt,W.renderer.domElement.height);AFX.step(dt);turn*=Math.exp(-dt*9);shake*=Math.exp(-dt*8);P.y+=(height(P.x,P.z)-P.y)*Math.min(1,dt*14)}
// 写字、暂停的时候 3D 画面完全不画，手机只管写字和按钮
function loop(n){requestAnimationFrame(loop);const gap=n-last;if(gap<13)return;const raw=Math.min(.1,gap/1000);last=n;if(mode==='story')return;if(!W.zone||isResting()||mode==='pause'||mode==='load'||mode==='end'||mode==='panel'&&!need&&!W.quality.dirty){if(W.zone&&mode!=='play'&&mode!=='watch')S.score('pause',0);return}need=false;W.quality.dirty=0
 if(mode==='play'||mode==='watch'){const ml=MUSIC_LV[musicLv()];scripted()?S.score(F.foes.length?'duel':'explore',ml):S.score(boss?'boss':fight?'duel':'explore',mode==='watch'?ml*.7:ml)}else S.score('pause',0)
 let fdt=raw*slow
 if(hitStop>0){hitStop=Math.max(0,hitStop-raw);fdt*=0.14}
 if(mode!=='panel'){const k=Math.ceil(fdt/.034);for(let i=0;i<k&&W.zone;i++)sim(fdt/k);if(mode==='load')return}
 const q=shake*.11,ck=P.crouchK,air=clamp(P.jumpY/1.1,0,1)
 if(thirdPerson&&avatar){
   if(avatar.wepId!==A.cur.id)syncAvatarWeapon()
   avatar.g.visible=true;A.view.hold.visible=false
   avatar.g.position.set(P.x,P.y+.02+P.jumpY,P.z);avatar.g.rotation.y=P.yaw
   // 地面影子和脚环贴地，跳跃时自然缩小增强立体感
   avatar.sh.position.y=.03-P.jumpY;avatar.ring.position.y=.045-P.jumpY
   avatar.sh.scale.setScalar(clamp(1-P.jumpY*.22,.42,1))
   avatar.ring.scale.setScalar((1+.06*Math.sin(T*3))*(1+ck*.14)*(1-air*.22))
   // 蹲下翻滚 / 疾风滑铲 / 二段跳空翻 / 落地屈膝缓冲 / 走路律动
   const rollP=P.roll>0?1-P.roll/.36:0,flipP=P.flipT>0?1-P.flipT/.44:0,slideK=P.slideT>0?Math.min(1,P.slideT*4):0,sq=P.landSquash
   const lowerSY=Math.max(.34,1-ck*.58-air*.14-sq*.22-slideK*.16)
   avatar.lower.scale.set(1+ck*.12+sq*.14,lowerSY,1)
   avatar.lower.rotation.z=Math.sin(P.bob)*.07*P.move*(1-air)
   avatar.upper.position.y=.845*lowerSY-ck*.08-sq*.06
   avatar.body.position.y=P.roll>0?Math.sin(rollP*Math.PI)*.52:Math.abs(Math.sin(P.bob))*(P.crouch?.035:.075)*P.move*(1-air)+Math.sin(T*2.4)*.014*(1-P.move)*(1-air)
   avatar.body.rotation.z=clamp(-J.x*.14-(P.dash>0&&P.roll<=0?.26:0),-.34,.34)
   avatar.body.rotation.x=P.roll>0?-rollP*Math.PI*2:P.flipT>0?-flipP*Math.PI*2:slideK>0?-.44*slideK:(P.move>.3?-.07:0)-ck*.08+(air?clamp(-P.jumpVy*.024,-.20,.24):0)
   // 长按蓄力光环与刹那反击聚气特效
   if(avatar.chargeHalo){
     const chgOn=P.chargeHold&&P.chargeT>.12
     avatar.chargeHalo.visible=chgOn||P.counterT>0
     if(avatar.chargeHalo.visible){
       const k=chgOn?Math.min(1,P.chargeT/.34):1
       avatar.chargeHalo.userData.r1.rotation.z+=fdt*(chgOn?6+k*10:4)
       avatar.chargeHalo.userData.r2.rotation.z-=fdt*(chgOn?8+k*12:5)
       avatar.chargeHalo.userData.r2.scale.setScalar(.85+k*.42)
       avatar.chargeHalo.userData.core.scale.setScalar(chgOn?1.1+k*1.3:1.4+Math.sin(T*12)*.25)
     }
   }
   // 3段挥刀连招 + 长按蓄力姿态 + 跳劈下砸 + 上半身扭转
   let twistY=0,leanX=ck*.28-A.view.kick*.35-(P.chargeHold&&P.chargeT>.12?.24:0)
   const slashing=P.slashT>0
   if(slashing){
     const dur=P.slashStyle===3?.46:.34,sp=clamp(1-P.slashT/dur,0,1),se=Math.sin(sp*Math.PI)
     avatar.bladePivot.visible=true
     if(P.airSlam){
       leanX=-.38+sp*.85;twistY=se*.35
       avatar.bladePivot.position.set(.24,.70-sp*.32,-.30-sp*.22)
       avatar.bladePivot.rotation.set(-1.55+sp*2.75,-.25,-.2)
     }else if(P.slashStyle===3){
       twistY=sp*Math.PI*2;leanX=.22
       avatar.bladePivot.position.set(.38,.30,-.28)
       avatar.bladePivot.rotation.set(-1.45,sp*1.2,-.35)
     }else if(P.slashStyle===1){
       twistY=(-.65+sp*1.45);leanX=.16+se*.14
       avatar.bladePivot.position.set(.36-sp*.28,.34,-.28-se*.22)
       avatar.bladePivot.rotation.set(-1.35,-1.35+sp*3.05,.65-sp*1.05)
     }else{
       twistY=(.68-sp*1.48);leanX=.10-se*.12
       avatar.bladePivot.position.set(.08+sp*.34,.22+sp*.26,-.28-se*.22)
       avatar.bladePivot.rotation.set(-1.15,1.45-sp*2.85,-.75+sp*1.15)
     }
   }else{
     avatar.bladePivot.visible=false
   }
   // 3D 世界空间月牙刀光推进（旋风斩带 360° 环绕旋转）
   if(avatar.slashArc?.visible){
     avatar.slashArc.position.y=1.12-ck*.38
     if(P.slashStyle===3&&!P.airSlam)avatar.slashArc.rotation.y+=fdt*14
     avatar.slashArc.material.uniforms.k.value+=fdt*(P.slashStyle===3?2.5:3.8)
     if(avatar.slashArc.material.uniforms.k.value>=1){avatar.slashArc.visible=false;avatar.slashArc.rotation.y=0}
   }
   // 实体 3D 武器动作（持枪后坐、长枪前刺、火扇横扫、法杖/书/琴施法、双刀交叉斩）
   const w=avatar.wep,fit=avatar.wepFit,wid=avatar.wepId
   const actSin=Math.sin(clamp(P.actT,0,1)*Math.PI),kick=A.view.kick
   avatar.wepPivot.visible=!slashing
   if(w&&!slashing){
     let px=fit[1],py=fit[2]+Math.sin(T*2.6)*.022*(1-P.move)-Math.abs(Math.cos(P.bob))*.03*P.move*(1-air)
     let pz=fit[3],rx=fit[4]+P.pitch*.48,ry=fit[5]+turn*.14,rz=fit[6]
     if(wid==='eye'){
       pz-=actSin*.68;rx-=actSin*.14;leanX+=actSin*.16;twistY-=actSin*.22
     }else if(wid==='fan'){
       px-=actSin*.38;pz-=actSin*.30;ry+=actSin*1.15;rz-=actSin*.72;twistY+=actSin*.45
     }else if(wid==='staff'||wid==='book'||wid==='qin'){
       py+=actSin*.22;pz-=actSin*.22;rx-=actSin*.58;twistY-=actSin*.18
     }else if(wid==='blade'){
       const swE=Math.sin(A.view.swing*Math.PI),sd=A.view.side||1
       pz-=swE*.34;twistY+=sd*swE*.52;leanX+=swE*.15
       if(w.R&&w.L){
         const R=sd>0?w.R:w.L,L=sd>0?w.L:w.R
         R.rotation.set(-.75-swE*1.05,(sd>0?-.15:.15)+sd*swE*1.05,(sd>0?.22:-.22)+sd*swE*1.25);R.position.z=-.10-swE*.32
         L.rotation.set(-.75,sd>0?.15:-.15,sd>0?-.22:.22);L.position.z=-.10
       }
     }else{
       pz+=Math.min(.18,kick*.65);rx+=kick*1.15
     }
     avatar.wepPivot.position.set(px,py,pz)
     avatar.wepPivot.rotation.set(rx,ry,rz)
     if(w.orb)w.orb.rotation.set(T*(1.7+actSin*6),T*(2.3+actSin*8),0)
     if(w.pump)w.pump.position.z=-.27+Math.min(.09,kick*.7)
     if(w.arrow)w.arrow.visible=kick<.02
     for(const [spn,v,ax]of w.spin||[])spn.rotation[ax||'z']=T*v*(1+actSin*2.5)
     if(w.fan){const fk=Math.min(1,Math.max(kick*7,actSin));w.fan.rotation.set(-.12-fk*.85,.12,-.12+Math.sin(fk*Math.PI)*.65)}
     if(w.tome){w.tome.position.y=-.03+Math.sin(T*2.4)*.012;w.tome.rotation.x=.5-Math.max(kick*3,actSin*.85)}
     if(w.pluck)w.pluck.position.x=.1-Math.min(.09,Math.max(kick*2.2,actSin*.12))
     if(avatar.wepFlash)avatar.wepFlash.visible=kick>.016
   }
   avatar.upper.rotation.set(leanX,twistY,0)
   avatar.halo.rotation.z=T*1.35
   avatar.mat.color.setHex(P.inv>.22?0xff8c98:0xffffff)
   const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw),back=3.25-ck*.14,side=.72
   const cz=P.z-fz*back+rz*side,cx=clamp(P.x-fx*back+rx*side,pathX(cz)-(W.wide()+1.5),pathX(cz)+(W.wide()+1.5))
   const cy=Math.max(P.y+2.02+P.jumpY*.62-ck*.26,height(cx,cz)+.72)+Math.abs(Math.sin(P.bob))*.03*P.move*(1-air)
   const baseFov=camera.aspect<1?74:62,tgtFov=baseFov+P.fovKick-(P.chargeHold&&P.chargeT>.12?4.5*Math.min(1,P.chargeT/.34):0)
   if(Math.abs(camera.fov-tgtFov)>.08){camera.fov+=(tgtFov-camera.fov)*Math.min(1,fdt*12);camera.updateProjectionMatrix()}
   camera.position.set(cx,cy,cz)
   camera.rotation.set(P.pitch+rnd(q,-q)+(W.zone.pit||0),P.yaw+rnd(q,-q),Math.sin(P.bob)*.003*P.move*(1-air)+rnd(q,-q)*.6+(W.zone.roll||0))
 }else{
   if(avatar)avatar.g.visible=false;A.view.hold.visible=true
   camera.position.set(P.x,P.y+1.68+P.jumpY-ck*.52+Math.abs(Math.sin(P.bob))*.05*P.move*(1-air),P.z)
   camera.rotation.set(P.pitch+rnd(q,-q)+(W.zone.pit||0),P.yaw+rnd(q,-q),Math.sin(P.bob)*.004*P.move*(1-air)+rnd(q,-q)*.6+(W.zone.roll||0))
 }
 if(guideActor){if(T>guideUntil&&mode==='play')closeGuide();else guideActor.update(camera,null,T*1000)}
 A.step(fdt,{bob:P.bob,move:P.move,turn,t:T});blobs()
 if(mode==='play')W.tune(gap/1000);W.render(T,P);foebars();updateProg()}
// 流畅档没有实时阴影，在敌人脚下画一团影子
const bl=[],bg=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);function blobs(){const on=!W.gfx.tier;F.foes.forEach((f,i)=>{if(!on||f.type==='dragon')return;const b=bl[i]??=(()=>{const m=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({map:W.glowTex,color:0,transparent:true,opacity:.6,depthWrite:false}));m.renderOrder=-1;scene.add(m);return m})();const p=f.g.position,y=height(p.x,p.z);b.visible=true;b.position.set(p.x,y+.06,p.z);b.scale.setScalar(f.r*1.5*(f.k>1.5?1.2:1))});for(let i=on?F.foes.length:0;i<bl.length;i++)bl[i].visible=false}
// 换画质：把当前场景按新的档位重搭一遍
const cover=(on,t,b)=>{const c=$('#cover');if(on){c.style.backgroundImage=`linear-gradient(#050a1e44,#050a1ed0),${isG2?(G2_BANNER[lv.sub]||G2_BANNER.zh):`url(m/${lv.img||lv.id}.webp)`}`;c.innerHTML=`<div><b class="s">${t}</b><p>${b||''}</p><i></i></div>`}c.classList.toggle('on',on)}
const armLv=w=>SID.some(k=>SK[k].w===w)?tierW(w):lvOf('w',w);function arm(){const id=A.cur?.id||'gun';A.build(HERO[hero],armLv);A.equip(id);syncAvatarWeapon();arms()}
const setQ=t=>{W.setTier(t);W.gfx.want=null;save.glv=t;keep();W.quality.k=1;W.quality.floor=0;W.resize();arm()}
async function warm(types){for(const t of new Set(types))F.spawn(t,0,-160,1);await W.warm();F.clearFoes()}
const typesOf=i=>[...[...lv.foes[i]].map(c=>TYPE[c]),...(i===(lv.day?4:2)?[lv.b[0]]:[]),'pylon'].filter(t=>t!=='dragon'||i===(lv.day?4:2))
async function rezone(t){const m=mode;mode='load';cover(true,'正在调整画面','');await wait(60);const o=W.zone.gate.portal.material.uniforms.o.value;setQ(t);await W.preload(Z);W.setZone(Z);W.zone.gate.portal.material.uniforms.o.value=o;await W.warm();cover(false);mode=m==='pause'?'play':m;need=true}
// 面板上的按钮：手指抬起就算按到，不等浏览器的“点击”。快速连点、手掌搭着屏幕也不会漏
let used=false;addEventListener('pointerdown',()=>used=false,true);addEventListener('click',e=>{if(used&&e.detail>0){used=false;e.stopImmediatePropagation();e.preventDefault()}},true)
const press=(root)=>{const dn=new Map;root.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b)dn.set(e.pointerId,[b,e.clientX,e.clientY])},true);root.addEventListener('pointercancel',e=>dn.delete(e.pointerId),true);addEventListener('pointerup',e=>{const d=dn.get(e.pointerId);dn.delete(e.pointerId);if(!d||!d[0].isConnected||d[0].disabled||Math.hypot(e.clientX-d[1],e.clientY-d[2])>26)return;used=true;d[0].onclick?.(e)},true);root.addEventListener('click',e=>{if(e.detail>0&&!e.target.closest('input,label,textarea,select')){e.stopImmediatePropagation();e.preventDefault()}},true)}
press($('#pan'));press($('#dlg'));press($('#perk'))
const M=$('#menu');function sheet(h,c=''){if(c==='end')guard(M,900);M.className=c;M.onscroll=null;M.style.display='';M.innerHTML=`<div class="in">${h}</div>`;M.scrollTop=0}
function pause(){if(mode!=='play')return;mode='pause';cancelGoalCue();S.score('pause',0);sheet(`<h1 class="s">暂停</h1><button class="gold" id="go">继续</button><div class="tabs q">${[['-1','自动'],['0','流畅'],['1','均衡'],['2','精美']].map(([k,n])=>`<button data-q="${k}" aria-pressed="${k==W.gfx.pick}">${n}</button>`).join('')}</div><p class="nt">画质，现在每秒 ${Math.round(W.quality.fps)} 帧。卡就选“流畅”。</p><button class="dim" id="muToggle"></button><button class="dim" id="voiceToggle"></button><button class="dim" id="ldToggle"></button><button class="dim" id="dmToggle"></button><button class="dim" id="mc"></button><button class="dim" id="hm">回地图（进度已保存）</button>`,'mid');$$('#menu [data-q]').forEach(b=>b.onclick=()=>{const k=+b.dataset.q;S.ui();W.gfx.pick=k;if(k<0)delete save.gfx;else save.gfx=k;keep();M.style.display='none';const t=k<0?0:k;if(t!==W.gfx.tier)rezone(t);else mode='play'});const mu=()=>$('#muToggle').textContent='🎵 冒险配乐：'+['关','轻','开'][musicLv()];mu();$('#muToggle').onclick=()=>{save.music=[2,0,1][musicLv()];keep();if(!save.music)S.score(null);S.ui();mu()};const voice=()=>$('#voiceToggle').textContent='🔊 快速任务播报：'+(save.voiceGuide===false?'关':'开');voice();$('#voiceToggle').onclick=()=>{save.voiceGuide=save.voiceGuide===false;keep();cancelGoalCue();voice()};const ld=()=>$('#ldToggle').textContent='强制横屏模式（适配苹果快捷方式）：'+(isSoftLand()?'开':'关');ld();$('#ldToggle').onclick=()=>{setForceLand(!isSoftLand());ld()};const dm=()=>{$('#dmToggle').textContent=lv.hailibu?'本故事仅在关键情节选择':soulOn()?'本关默写固定在首领末段':'默写放最后（BOSS 必考）：'+(isDictLast()?'开':'关');$('#dmToggle').disabled=soulOn()||lv.hailibu};dm();$('#dmToggle').onclick=()=>{if(soulOn()||scripted())return;save.dictMode=isDictLast()?'all':'boss';keep();dm()};const mc=()=>$('#mc').textContent='大声读弹药翻倍：'+(save.mic===false?'关':'开');mc();$('#mc').onclick=()=>{save.mic=save.mic===false;keep();mc()};$('#go').onclick=()=>{M.style.display='none';mode='play'};$('#hm').onclick=()=>{leave()}}
const leave=()=>{if(supplying())keepRun();location.href='./'+location.search+'#'+(supplying()?'supply/'+lv.id:lv.campaign?'campaign/'+lv.id:lv.hailibu?'hailibu':lv.day?'day':lv.ex?'exam':lv.sub+'/'+lv.id);location.reload()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
// 手机切到后台太久，会把 3D 画面收走。能自己恢复就接着打，恢复不了就请孩子点一下，从这一段重新开始
let gone=0;gl.addEventListener('webglcontextlost',e=>{e.preventDefault();if(mode==='story')return;clearTimeout(gone);gone=setTimeout(()=>{if(!W.zone||mode==='end')return;hush();closeMic();panel(false);mode='pause';sheet('<h1 class="s">画面断开了</h1><p>手机切到后台太久，就会这样。答过的题都记着，点一下就能接着打。</p><button class="gold" id="bk2">回去接着打</button>','mid');$('#bk2').onclick=()=>leave()},2500)});gl.addEventListener('webglcontextrestored',()=>{clearTimeout(gone);need=true;W.resize()})
// ───── 剧情对话：点一下看下一句，也会自己往下放 ─────
const WHO=isG2?{h:()=>[HERO[hero].n,img(hero)],m:()=>['小星芽',G2_PET_ART.sprout_guide],y:()=>['泡泡猫头鹰老师',G2_PET_ART.owl_guide],v:()=>['迷糊云大王',G2_PET_ART.cloud_king],b:()=>[lv?.b[1]||'',''],n:()=>['','']}:{h:()=>[HERO[hero].n,img(hero)],m:()=>['小墨','h/p_ink.webp'],y:()=>['云笈先生','h/p_owl.webp'],v:()=>['遗忘之王　空寂','h/void.webp'],b:()=>[lv?.b[1]||'',''],n:()=>['','']}
async function talk(L,key,bg){if(!L?.length)return;const d=$('#dlg');I.fire=false;fb.classList.remove('dn');J.x=J.y=0;$('#hud').classList.add('talk');d.className=bg?'on bg':'on';guard(d,350);d.style.backgroundImage=bg?`linear-gradient(#050a1e44,#050a1ed8),${isG2?(G2_BANNER[lv?.sub]||G2_BANNER.zh):`url(m/${bg}.webp)`}`:'';let skip=false;const cl=L.map((_,i)=>`s/${key}${i}.mp3`);prefetch(cl)
 for(let i=0;i<L.length&&!skip;i++){const [w,t]=L[i],[n,src]=WHO[w]();d.innerHTML=`<button class="dim" id="sks">跳过</button><div class="who ${w}">${src?`<img src="${src}" alt="">`:''}</div><button class="next ${w}">${n?`<b>${n}</b>`:''}<p>${t}</p><i>${i+1} / ${L.length}　点一下继续</i></button>`;await new Promise(go=>{const me=++tk;stopSay();d.querySelector('.next').onclick=()=>{S.ui();go()};$('#sks').onclick=()=>{skip=true;go()};sayClip(cl[i],1,1.25).then(async ok=>{if(!ok||me!==tk)return;await wait(650);if(me===tk)go()})})}
 tk++;stopSay();d.className='';d.innerHTML='';$('#hud').classList.remove('talk')}
// 每关的剧情只自动放一次
async function once(k){if(!STORY[lv.id]||save.seen[lv.id+k])return;await talk(STORY[lv.id]['ibo'.indexOf(k)],lv.id+k);save.seen[lv.id+k]=1;keep()}
// ───── 秘境祝福：每间打完三选一 ─────
const PERK={dmg:['锋芒','伤害多四分之一','⚔'],rate:['疾风','开火更快','➶'],crit:['天眼','暴击机会多一成半','◎'],hp:['厚土','生命上限多 40，马上补满','♥'],vamp:['回春','打败一个敌人回 6 点血','✚'],burn:['燎原','打中会着火','♨'],ice:['凝霜','打中会冻住','❄'],chain:['连珠雷','闪电跳到旁边的敌人','ϟ'],ammo:['满仓','每次装弹多一半','▤'],ult:['蓄势','绝招攒得更快','✺'],boom:['爆竹','敌人倒下会爆炸','✸'],wall:['金钟','每间挡住三次攻击','⛨'],pet:['灵伴','宠物出手快很多','❀'],dust:['星雨','星尘多四成','✦']}
function perk(){mode='watch';$('#hud').classList.add('talk');const L=mix(Object.keys(PERK).filter(k=>(PK[k]||0)<3&&(k!=='pet'||save.pet))).slice(0,3),e=$('#perk');e.innerHTML=`<h2 class="s">挑一个祝福</h2><div>${L.map(k=>`<button data-p="${k}"><i>${PERK[k][2]}\uFE0E</i><b class="s">${PERK[k][0]}${PK[k]?' ＋'+PK[k]:''}</b><span>${PERK[k][1]}</span></button>`).join('')}</div>`;e.classList.add('on');guard(e,750);return new Promise(go=>e.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.p;PK[k]=(PK[k]||0)+1;P.max=hpMax(hero)+40*(PK.hp||0);if(k==='hp')P.hp=P.max;S.get();fl('#flash',.5,400);b.classList.add('on');e.querySelectorAll('button').forEach(q=>q.disabled=true);setTimeout(()=>{e.classList.remove('on');$('#hud').classList.remove('talk');hud();go()},500)}))}
// ───── 结算：家长抽查 ─────
const G4=['B','A','S','SS'],gal=()=>{const pids=[...new Set(log.map(l=>l.photoId).filter(Boolean))];return`${pids.length?`<div class="ph-strip" id="galPh">${pids.map((id,k)=>`<button type="button" class="ph-chip" data-ph="${id}"><span>📷 纸上作业照 ${pids.length>1?k+1:''}</span></button>`).join('')}</div>`:''}<div class="gal">${log.map((l,i)=>l.x.auto||l.x.k==='s'?`<div class="at ${l.ok?'':'no'}"><small>${l.x.q}</small><p>${l.x.k==='s'?l.sel||'—':`${l.x.k==='f'||l.x.ch.w==='num'?'填的':'选的'}：${l.sel||'—'}${l.ok?'　✓':`　✗　正确：${l.x.t}`}`}</p>${!l.ok&&l.x.why?`<small>${l.x.why}</small>`:''}<small>${l.x.k==='s'?'思维表达':l.miss?'中途错过':'一次就对'}${l.x.pt?`　${l.x.pt} 分`:''}</small></div>`:`<button data-i="${i}" class="${l.ok&&!(exam&&l.miss)?'':'no'} ${l.x.kind==='box'&&l.x.t.length<5?'':'wd'}">${l.x.q?`<small>${l.x.q}</small>`:''}${l.paper&&!l.ink.length?'<small class="pbadge">📝 纸上写</small>':`<div class="l a ${l.x.kind}" style="grid-template-columns:repeat(${l.x.kind==='box'?cols([...l.x.t].length):1},1fr)"></div>`}${l.said?'<small>大声说的</small>':''}<div class="l">${std(l.x)}</div><small>${l.miss?'中途错过':'一次就对'}${l.x.pt?`　${l.x.pt} 分`:''}</small></button>`).join('')}</div>`}
const wire=f=>{$$('.gal button').forEach(q=>{const i=+q.dataset.i,l=log[i];if(l.ink.length)show(q.querySelector('.a'),l.x,l.ink,130);q.onclick=()=>{if(exam){l.miss=!l.miss;l.ok=!l.miss}else{l.ok=!l.ok;if(!l.ok)l.miss=true}q.classList.toggle('no',!l.ok);mark(l.x,l.ok);flip(l.x,l.ok,{ink:l.ink});f?.()}});$$('[data-ph]').forEach(b=>getPhoto(b.dataset.ph).then(rec=>{if(!rec||!b.isConnected)return;b.innerHTML=`<img src="${rec.dataUrl}" alt="作业照"><span><b>${rec.time||''} 作业照</b><small>${rec.checked?`对 ${rec.okCount}/${rec.totalCount}`:'点击放大核对'}</small></span>`;b.onclick=()=>openPhotoModal(rec)}))}
// 这一关新来的伙伴
const fresh=()=>{const a=lit0,b=peak(),o=[];for(const h of HID)if(HERO[h].need>a&&HERO[h].need<=b)o.push(['新人物',HERO[h].n,img(h,0)]);for(const p of PID)if(PET[p].need>a&&PET[p].need<=b){o.push(['新宠物',PET[p].n,petImg(p)]);if(!save.pet){save.pet=p;keep()}}return o.map(([k,n,u])=>`<div class="new"><img src="${u}" alt=""><span><small>${k}来了！</small><b class="s">${n}</b></span></div>`).join('')}
// 这一局练到的神器，离下一档还差多少
const arms5=()=>{const L=SID.filter(k=>log.some(l=>skOf(l.x)===k));return`<div class="s5">${L.map(k=>{const s=state(k);return`<div style="--t:${TIER[s.t].c}"><img src="w/${SK[k].w}${s.t}.webp" alt=""><span><b>${SK[k].n}　${SK[k].wn} <em>${TIER[s.t].n}</em></b><small>最近正确率 ${Math.round(s.a*100)}%。${hint(k)}</small></span></div>`}).join('')}</div>`}
// 期末模拟：算分、看哪里弱
const CN='零一二三四五六七八九',secOf=(x,sub)=>x.kind==='cq'?x.k==='f'?'填空题':x.rd?'阅读理解':x.cat==='选择·听力'?'听力选择':'选择题':sub==='zh'?x.k==='w'?'听写词语':x.k==='t'?'古诗文默写':'句子和课文内容':sub==='en'?/^w\d?$/.test(x.sid)?'单词':x.k==='q'?'语法规则':x.sid==='g'?'语法句子':'课文句子':(GRADE.mathNames[x.u-1]||'综合运算')
function mark100(){const sec={},un={};let sum=0;const all=exam.flat(),sub=lv.sub;for(const x of all){const l=log.find(l=>same2(l.x,x)),g=l&&!l.miss?x.pt:0,k=secOf(x,sub),u=unitOf(x);(sec[k]??=[0,0])[0]+=g;sec[k][1]+=x.pt;(un[u]??=[0,0])[0]+=g;un[u][1]+=x.pt;sum+=g}return{s:sum,sec,un}}
// 战后一键打印错题条（自动同步家长红框抽查结果）
const printRowHtml=()=>{
  const sN=collectSessionWrongItems(log,lv?.sub).length,aN=collectAllWrongItems().length
  if(!sN&&!aN)return''
  return`<div id="prRow" class="prt-row ${sN&&aN?'':'one'}">${sN?`<button class="gold" id="prSes">🖨️ 打印本局错题（${sN} 题）</button>`:''}${aN?`<button class="dim" id="prAll">📚 打印全部错题本（${aN} 题）</button>`:''}</div>`
}
const wirePrintBtns=title=>{
  const row=$('#prRow')
  const refresh=()=>{
    const sList=collectSessionWrongItems(log,lv?.sub),aList=collectAllWrongItems()
    if(!row)return
    if(!sList.length&&!aList.length){row.innerHTML='';return}
    row.className='prt-row '+(sList.length&&aList.length?'':'one')
    row.innerHTML=`${sList.length?`<button class="gold" id="prSes">🖨️ 打印本局错题（${sList.length} 题）</button>`:''}${aList.length?`<button class="dim" id="prAll">📚 打印全部错题本（${aList.length} 题）</button>`:''}`
    if($('#prSes'))$('#prSes').onclick=()=>{S.ui();openPrintSheet({title,sessionItems:collectSessionWrongItems(log,lv?.sub),defaultScope:'session'})}
    if($('#prAll'))$('#prAll').onclick=()=>{S.ui();openPrintSheet({defaultScope:'all'})}
  }
  refresh()
  return refresh
}
function finish(){cancelGoalCue();closeGuide();mode='end';S.score(null);ambience();clearWaves();PT.equip(null);store(supplying()?GRADE.runKey+'.supply.'+lv.id:GRADE.runKey,null);$('#hud').classList.remove('on');if(log.length)recordClear(save,keep);if(exam)return report();const n=log.length,f=log.filter(l=>!l.miss).length,g=f===n?'SS':f/n>.85?'S':f/n>.6?'A':'B';let top;
 if(lv.day){const first=save.day.last!==today();if(first){save.day.n=save.day.last===today(-1)?(save.day.n||0)+1:1;save.day.last=today();save.day.log=[...(save.day.log||[]),today()].slice(-30)}top=`<h1 class="s">秘境通关</h1><p>${first?`连续 <b>${save.day.n}</b> 天。`:'今天已经通过一次了。'}明天的秘境会换新的地方和新的敌人。</p><p>打败 ${stats.kills} 个敌人，答了 ${n} 题，第一次就对 ${f} 题。</p>`}
 else{const k=bkey(lv.id,diff),ratings=supplying()?(save.supplyBest??={}):save.best,old=ratings[k];if(!old||G4.indexOf(g)>G4.indexOf(old))ratings[k]=g;const [a,b]=mastery(lv);top=`<h1 class="s">${g}　通关</h1><p>${D.n}难度。打败 ${stats.kills} 个敌人，答了 ${n} 题，第一次就对 ${f} 题。</p><p>本单元考点掌握 <b>${a} / ${b}</b></p><div class="bar big"><i style="width:${100*a/b}%"></i></div>`}
 keep();raise();const same=LV.filter(l=>l.sub===lv.sub&&(!supplying()||!l.fin)),nx=lv.day?null:same[same.findIndex(l=>l.id===lv.id)+1],up=!supplying()&&!lv.day&&diff<2&&(diff?!save.best[bkey(lv.id,2)]:!save.best[bkey(lv.id,1)])
 sheet(`${top}${supplying()?'<section class="soul-report"><b>补给远征完成</b><p>每区已通过全部补给题。语文、英语含必答口述。错题、提示后通过及独立复测可在家长知识档案核对。</p></section>':soulOn()?'<section class="soul-report"><b>本次修炼</b><p>独立通过 '+Object.values(soul.answers).filter(x=>x.independent>0).length+' 项 · 辅助通过 '+Object.values(soul.answers).filter(x=>x.assisted>0).length+' 项 · 待复练 '+Object.keys(soul.pending).length+' 项</p><small>两次间隔独立正确才计复测；选择正确不等于会背默。家长可在单元知识档案核对未练项目。</small></section>':''}<p class="gain">✦ 星尘 ＋${got}</p>${fresh()}${arms5()}${printRowHtml()}<p>${log.every(l=>l.x.auto)?'每个考点要对两次才点亮，免得是蒙对的。':'<b>请家长抽查手写题：</b>上面是孩子写的，红色是标准答案。错的点一下，变成红框。选择和填空已经判好了。'}</p>${gal()}<button class="gold" id="dn">查完了</button>${up?`<button class="dim" id="up">再打一次：${DIFF[diff+1].n}难度（${DIFF[diff+1].d[lv.sub]}）</button>`:''}${nx?`<button class="dim" id="nx">下一关：${nx.name}</button>`:''}<button class="dim" id="hm">回地图</button>`,'end');const syncPr=wirePrintBtns(`${lv.n||''} ${lv.name||''} 本局错题卷`.trim());wire(syncPr)
 const to=h=>{location.href='./'+location.search+'#'+h;location.reload()};if(nx)$('#nx').onclick=()=>to(supplying()?'supply/'+nx.id:nx.sub+'/'+nx.id);if(up)$('#up').onclick=()=>to(lv.sub+'/'+lv.id+'/'+(diff+1));$('#hm').onclick=()=>to(lv.day?'day':lv.sub);$('#dn').onclick=async()=>{const bad=log.filter(l=>!l.ok).map(l=>l.x);if(!bad.length){S.win();$('#dn').textContent='全部正确！';$('#dn').disabled=true;return}M.style.display='none';$('#hud').classList.add('on');S.roar(1.4);await quiz(bad,'查出错题，首领复活！做对才能打败它',true);finish()}
 if(!supplying()&&['zhX','enX','mX'].every(k=>save.best[k])&&!save.seen.end){save.seen.end=1;keep();lv.b=['',isG2?'迷糊云大王':'空寂'];setTimeout(()=>talk(END,'e','zhX'),700)}}
function report(){const sub=lv.sub,H=save.exam[sub]??=[],e={d:today()};H.push(e);if(H.length>20)H.shift();const put=()=>Object.assign(e,mark100())&&keep(),lvl=s=>s>94?'满分级':s>89?'优秀':s>79?'良好':s>59?'及格':'要加油',R=o=>Object.entries(o).map(([k,[a,b]])=>`<div><span>${k}</span>${bars2(a,b)}<small>${a}/${b}</small></div>`).join('')
 const body=()=>{const weak=Object.entries(e.un).map(([u,[a,b]])=>[+u,a/b]).filter(q=>q[1]<.8).sort((a,b)=>a[1]-b[1]).slice(0,3),old=H.slice(0,-1);return`<h1 class="s">${e.s} 分　${lvl(e.s)}</h1><p>${SUB[sub]}期末模拟，满分 100，只算第一次写的。${old.length?`上次 ${old.at(-1).s} 分。`:''}</p><p class="gain">✦ 星尘 ＋${got}</p><h2>各部分得分</h2><div class="pts">${R(e.sec)}</div>${sub==='math'?'':`<h2>各单元得分</h2><div class="pts">${R(Object.fromEntries(Object.entries(e.un).map(([u,v])=>[(sub==='zh'&&u==='9'?'全册古诗文':'第'+CN[u]+'单元'),v])))}</div>`}${weak.length?`<h2>先补这几个</h2>${weak.map(([u,r])=>{const l=LV.find(l=>l.id===(sub==='math'?'m':sub)+u);return`<button class="weak" data-w="${l.sub}/${l.id}" style="background-image:linear-gradient(90deg,#0a1230e6,#0a123055),${isG2?(G2_BANNER[l.sub]||G2_BANNER.zh):`url(m/${l.id}.webp)`}"><span><b>${l.n}　${l.t}</b><small>这次得了 ${Math.round(r*100)}%　去打「${l.name}」</small></span></button>`}).join('')}`:'<p>每个单元都在八成以上，很稳。</p>'}`}
 put();sheet(`<div id="rp">${body()}</div>${fresh()}${printRowHtml()}${sub==='math'?'':'<p><b>请家长抽查：</b>红框是扣分的题。点一下可以改对错，分数会跟着变。</p>'}<h2>每道题</h2>${gal()}<button class="gold" id="hm">记下成绩，回去</button>`,'end');const go=()=>$$('[data-w]').forEach(b=>b.onclick=()=>{location.href='./'+location.search+'#'+b.dataset.w;location.reload()});go();const syncPr=wirePrintBtns(`${GRADE.short}${SUB[sub]}期末模拟错题卷`);wire(()=>{put();$('#rp').innerHTML=body();go();syncPr()});$('#hm').onclick=()=>{location.href='./'+location.search+'#exam';location.reload()}}
// ───── 开打 ─────
// 秘境、模拟大战都是临时拼出来的关卡
export const examLv=sub=>{const l=LV.find(l=>l.id===({zh:'zhX',en:'enX',math:'mX'})[sub]);return{...l,id:'ex-'+sub,img:l.id,ex:1,n:'期末模拟',t:SUB[sub],name:'期末模拟大战',tier:5}}
let masteryBatch=[]
function prepareMastery(l,run,first){
  const list=masteryPool(l,GRADE.id)
  const resumed=Array.isArray(run?.mastery)?run.mastery.map(({key,seed,missed})=>({
    item:list.find(q=>q.key===key),seed,missed
  })):[]
  if(resumed.length===Math.min(list.length,4)&&resumed.every(t=>t.item&&Number.isInteger(t.seed)&&t.seed>=0&&t.seed<6))return resumed
  return plan(list,save.mastery||{},first)
}
async function chargeMastery(task,shield=false){
  if(!task)return
  mode='panel';need=true;I.fire=false;J.x=J.y=0;fb.classList.remove('dn')
  const pan=$('#pan')
  S.freeze();pan.classList.add('master-active');panel(true)
  await challenge({pan,task,boss:shield,progress:save.mastery??={},keep,sound:S,leave})
  pan.classList.remove('master-active');panel(false)
  mode='watch';need=true
  ag(45);ug(25);hud()
  toast(shield?'知识封印解除！':'答对了，武器充能！','弹药与能量已补充')
  await wait(950)
}
async function start(l,run,d=0,first){lv=l;station=l.supply?(run?.station||{done:-1,seed:Math.floor(Math.random()*500),todo:stationSlots(l),retries:[],active:false,plan:'basic'}):null;if(station&&station.active==null){station.plan='basic';station.active=station.todo.length<stationSlots(l).length||!!station.retries?.length||!!station.oralRetry}closeGuide();soul=soulInitial(run?.soul||{pending:save.soulReview?.[l.id]||{}});if(!soul.runTag)soul.runTag=String(Date.now())+'-'+Math.floor(Math.random()*1e6);soulRecords=(save.soulCurriculum??={})[l.id]??={};soulRequested=first||'';soulBusy=false;deferredWrites=[];clearSessionRevenge();P.dictHint=0;masteryBatch=prepareMastery(l,run,first);diff=l.ex||l.day?0:run?run.d||0:d;D=l.ex?{...DIFF[0],ear:2,dust:1.5}:l.day?{...DIFF[0],dust:1.3}:DIFF[diff];unlock();document.documentElement.style.setProperty('--c',HERO[hero].css);log=[];got=0;PK={};lit0=peak();exam=null;stats={kills:0};if(l.ex)exam=run?.pp?unref(run.pp):paper(l.sub);deal=l.day?mixDealer(D):dealer(l.ex?{...l,fin:1,id:l.img}:l,D);if(run){stats.kills=run.kills||0;PK=run.pk||{};got=run.got||0;lit0=run.lit0??lit0;log=await restore(l,run.log||[])}artOf(hero);pg=1;P.tale=!l.supply&&!l.ex&&!l.day&&!run;A.build(HERO[hero],armLv);A.equip(SK[SID.reduce((a,b)=>tier(b)>tier(a)?b:a)].w);P.ammo=run?.station?.ammo??90;P.ult=run?.station?.ult??0;P.max=hpMax(hero)+40*(PK.hp||0);P.hp=l.supply?Math.min(P.max,Math.max(1,run?.station?.hp??P.max)):P.max;arms();S.get();M.style.display='none';$('#hud').classList.add('on');cover(true,l.zn[0],l.n);if(P.tale&&!save.seen.pro){await talk(PRO,'p','zhX');save.seen.pro=1;keep()}for(let i=0;i<60&&!ready;i++)await wait(500);await enter(run?run.zi:0);if(!save.seen.sq){save.seen.sq=1;setTimeout(()=>{if(mode==='play')toast('下面五件是神器，练哪种本领就升哪件。点 ⇄ 换回原来的武器','新武器')},5600)}if(!run&&!save.seen.tip){save.seen.tip=1;setTimeout(()=>{if(mode==='play')toast('左手推摇杆前进！右下可射击、挥刀三连斩、蹲下翻滚或跳劈！')},2400)}}
async function restore(l,L){const all=l.day?['zh','en'].flatMap(s=>unitsOf({sub:s,fin:1}).flatMap(pack)):l.sub==='math'?[]:unitsOf({...l,fin:l.fin||l.ex}).flatMap(pack),E=exam?.flat()||[],o=[];for(const [id,ok,miss,m,ink,said,sel,paper,photoId]of L){const x=E.find(x=>x.id===id&&(!m||x.seed===m.at(-1)))||(m?fromRef(m):all.find(x=>x.id===id));if(x)o.push({x,ok:!!ok,miss:!!miss,said:!!said,sel:sel||undefined,paper:!!paper,photoId:photoId||null,ink:ink.map(q=>({c:q[0],p:q.slice(1)}))})}return o}
const tale=async l=>{lv=l;M.style.display='none';const [i,b,o]=STORY[l.id];await talk(i,l.id+'i',l.id);await talk(b,l.id+'b',l.id);if(save.best[l.id])await talk(o,l.id+'o',l.id);M.style.display=''}
// ───── 练功房：不打怪，只练一种本领 ─────
const DN={c:15,f:10,w:10,r:6,s:2}
async function drill(l,k,list){unlock();lv={...l,dr:1,isWrongDrill:!k};diff=0;D={...DIFF[0],chain:0};log=[];got=0;PK={};exam=null;lit0=peak();deal=dealer(l,D);const rawL=(list||deal.skill(k,DN[k])).filter(Boolean),pan=$('#pan'),name=k?SK[k].n+'练习':'错题重练';if(!rawL.length)return false;document.documentElement.style.setProperty('--c',HERO[hero].css);const fast=rawL.filter(x=>!isWriteItem(x)),writes=rawL.filter(isWriteItem),L=[...fast,...writes];S.get();M.style.display='none';pan.classList.add('full');$('#drHero')?.remove();$('#qt').insertAdjacentHTML('afterend',`<div id="drHero" class="dr-hero"><img src="${img(hero)}" alt=""><span><b>${HERO[hero].n}陪练中</b><small>${writes.length&&fast.length?'先做点选题，默写统一放最后（可跳过）':writes.length?'本组默写统一一次拍照（可跳过）':'专注连击，升神器！'}</small></span></div>`);$('#qt').onclick=()=>{hush();closeMic();$('#drHero')?.remove();location.href='./'+location.search+'#'+(k?'train':'wrong');location.reload()};prefetch(L.flatMap(x=>[...(x.c||[]),x.en===true?null:x.en,x.au]));panel(true);const H=[];let skippedDict=false;for(let i=0;i<fast.length;i++){const x=fast[i],r=x.k==='s'?await speak(x,i,L.length,name):await choose(x,i,L.length,name,H);if(!r.skip){note(r,r.right);H.push(r.right)}else H.push(undefined)}
 if(writes.length){const batch=writes.map(y=>skOf(y)==='r'?{...y,free:true,dr:1,...(y.kind==='en'&&!y.q?{c:[y.zc||y.en],q:y.zh}:{})}:{...y,dr:1});const res=await write(batch,fast.length?`${name} · 统一默写（共 ${batch.length} 题）`:name,{allowSkip:true});if(res.skipped)skippedDict=true;if(res.length){const ok=await check(res);H.push(...ok)}}
 $('#drHero')?.remove();panel(false);pan.classList.remove('full');if(log.length)recordClear(save,keep);const n=log.length,f=log.filter(q=>!q.miss).length,bad=log.filter(q=>!q.ok),up=upgrades();sheet(`<h1 class="s">${n?`${f} / ${n}`:skippedDict?'已跳过默写':'没有练'}</h1><p>${n?(f===n?'全对，真厉害！':`第一次就对的有 ${f} 题。${bad.length?'错的都记进错题本了。':''}`)+(skippedDict?'（本轮默写已跳过，终极 BOSS 战仍需默写）':''):skippedDict?'已跳过本轮默写。终极 BOSS 战中默写不可跳过哦！':'下次方便的时候再来。'}</p>${got?`<p class="gain">✦ 星尘 ＋${got}</p>`:''}${up.map(([q,t])=>`<div class="new" style="border-color:${TIER[t].c}"><img src="w/${SK[q].w}${t}.webp" alt=""><span><small>神器升级！${SK[q].wn}</small><b class="s">${TIER[t].n}</b></span></div>`).join('')}${fresh()}${arms5()}${printRowHtml()}${bad.length?'<button class="gold" id="ag">再练这几道错题</button>':''}<button class="${bad.length?'dim':'gold'}" id="mr">再来一组</button><button class="dim" id="hm">回去</button><h2>每道题</h2>${gal()}`,'end');if(up.length)S.up();else if(n&&f===n)S.win();const syncPr=wirePrintBtns(`${name} 错题卷`);wire(syncPr);if(bad.length)$('#ag').onclick=()=>drill(l,k,bad.map(q=>{const y=again(q.x);return y===q.x?{...y}:{...y,re:0}}));$('#mr').onclick=()=>{if(k)drill(l,k);else{location.href='./#wrong';location.reload()}};$('#hm').onclick=()=>{location.href='./'+location.search+'#'+(k?'train':'wrong');location.reload()};return true}
// Strategic adventure reuses the original movement, combat, weapons, camera and pets.
// The field journal is independent from classic runs, mastery scores, and Hailibu.
function campaignStorage(base){return campaignKey(GRADE.id,base.id)}
function readCampaign(base){try{return JSON.parse(localStorage.getItem(campaignStorage(base))||'null')}catch{return null}}
function campaignReward(k){if(k==='shield')PK.w=Math.min(9,(PK.w||0)+1);if(k==='dash')PK.commandDash=Math.min(3,(PK.commandDash||0)+1);if(k==='heal')P.hp=Math.min(P.max,P.hp+Math.ceil(P.max*.34));if(k==='ammo'){P.ammo+=36;P.ult=Math.min(100,P.ult+30)}hud()}
function campaignPersist(){if(!campaignBase||!campaignRun)return;campaignRun.kit={shield:PK.w||0,dash:PK.commandDash||0,hp:P.hp,ammo:P.ammo,ult:P.ult};store(campaignStorage(campaignBase),campaignRun)}
const missionVoice=(line,opts)=>save.voiceGuide!==false&&!isResting()&&!document.hidden?announce(line,opts):Promise.resolve(false)
function closeCampaign(){
 mode='end';I.fire=false;J.x=J.y=0;hush();S.score(null);ambience();F.clearFoes();F.clearShots();PT.equip(null);hai?.close();hai=null;cover(false);$('#hud').classList.remove('on');document.body.classList.remove('cmd-active');panel(false)
}
function campaignError(e){console.error('战役场景',e);closeCampaign();sheet('<h1 class="s">战场暂时未载入</h1><p>已记录的行动没有丢失。</p><button id="cmdBack" class="gold">回战役入口</button>','mid');$('#cmdBack').onclick=()=>hub.open('campaign',campaignBase.id)}
async function startCampaign(base,{style='scout',mentor='',fresh=false}={}){
 const entry=campaignOf(GRADE.id,base?.id);if(!entry)return
 unlock();closeGuide();hai?.close();document.body.classList.remove('hai-active');document.body.classList.add('cmd-active')
 campaignBase=base;const saved=readCampaign(base);const old=!fresh&&!saved?.completed?saved:null
 campaignRun=campaignGame(old||{},style);campaignRun.mentor=campaignRun.mentor||(['zhuge','zhaoyun','zhouyu','moon','wind','fire'].includes(mentor)?mentor:entry.mentor);if(saved?.completed&&!fresh){campaignRun=campaignGame(saved);return finishCampaign()}
 lv={...base,campaign:1,zn:entry.acts.map(a=>a.title)}
 diff=0;D=DIFF[0];PK={w:Math.max(0,Math.min(9,Number(old?.kit?.shield)||0)),commandDash:Math.max(0,Math.min(3,Number(old?.kit?.dash)||0))};exam=null;masteryBatch=[];deferredWrites=[];log=[];got=0;stats={kills:0};lit0=peak();P.tale=false
 document.documentElement.style.setProperty('--c',HERO[hero].css);artOf(hero);pg=0;P.own=save.own;A.build(HERO[hero],armLv);A.equip(P.own.includes('gun')?'gun':SK[SID[0]].w);P.max=hpMax(hero);P.hp=Math.min(P.max,Number(old?.kit?.hp)||P.max);P.ammo=Math.min(500,Number(old?.kit?.ammo)||120);P.ult=Math.min(100,Number(old?.kit?.ult)||0);if(!old&&style==='scout')PK.w++;arms();S.get()
 M.style.display='none';$('#hud').classList.add('on');cover(true,entry.title,entry.acts[campaignRun.stage].title)
 hai=createCampaign({W,FX,S,P,isPlaying:()=>mode==='play',announce:missionVoice,stopVoice:resetAnnouncements,persist:campaignPersist,foe:spawn,reward:campaignReward,panel:on=>{I.fire=false;J.x=J.y=0;fb.classList.remove('dn');mode=on?'panel':'play';need=true;panel(on);if(!on){stopAnnouncement();P.inv=Math.max(P.inv,1.2);hud()}},changeStage:i=>{mode='load';I.fire=false;J.x=J.y=0;S.portal();enter(i).catch(campaignError)},finish:finishCampaign},campaignRun,entry,storyArc(GRADE.id,base.sub,base.tier),GRADE.id+':'+base.id)
 try{for(let i=0;i<60&&!ready;i++)await wait(500);if(!ready)throw Error('world not ready');await enter(campaignRun.stage)}catch(e){campaignError(e)}
}
function finishCampaign(){
 const base=campaignBase,entry=campaignOf(GRADE.id,base.id),g=campaignRun,sum=campaignJournal(g),profile=mentorOf(g.mentor||entry.mentor);closeCampaign();S.win()
 const recap=entry.acts.map((act,i)=>{const a=g.acts[i],o=act.decision.options.find(o=>o.ok);return '<li><b>'+cmdEsc(act.title)+'</b><small>'+cmdEsc(a.misses?'纠正后完成':a.assisted?'协助完成':'独立完成')+'</small><p>'+cmdEsc(o?.why||act.decision.success)+'</p></li>'}).join('')
 const rotateKey=campaignStorage(base)+'.review';let used={};try{used=JSON.parse(localStorage.getItem(rotateKey)||'{}')||{}}catch{}
 const list=inventory(base),pool=list.filter(e=>(e.mode==='focus'||e.mode==='recall')),pick=mode=>pool.filter(e=>e.mode===mode).sort((a,b)=>(used[a.key]||0)-(used[b.key]||0)||a.key.localeCompare(b.key,'zh'))[0]
 function showEnd(msg=''){sheet('<div class="cmd-finale"><small>第三幕 · 任务完成</small><h1>'+cmdEsc(entry.title)+'</h1><p>'+cmdEsc(entry.acts[2].decision.success)+'</p><b>独立发令 '+sum.independent+'/3 · 求助 '+sum.assisted+' 幕 · 修正 '+sum.retries+' 次 · 余下灵力 '+g.energy+'</b></div><h2>战报：你是怎样解决问题的？</h2><ol class="cmd-audit">'+recap+'</ol><p class="nt">'+cmdEsc(msg||'接下来可用另一道本单元原题验证，不把看过提示算作独立掌握。')+'</p>'+(pick('focus')?'<button id="cmdReview" class="gold">举一反三 · 换一道教材题</button>':'')+(pick('recall')?'<button id="cmdRecall" class="dim">收尾默写 · 只练一题</button>':'')+'<button class="dim" id="cmdAgain">重玩战役 · 另一种出兵方式</button><button class="dim" id="cmdBack">回单元地图</button>','end')
  if($('#cmdReview'))$('#cmdReview').onclick=()=>reviewNow('focus');if($('#cmdRecall'))$('#cmdRecall').onclick=()=>reviewNow('recall');$('#cmdBack').onclick=()=>hub.open(base.sub);$('#cmdAgain').onclick=()=>hub.open('campaign',base.id)}
 async function reviewNow(kind){if(isResting())return;const e=pick(kind),trial=challengeFor(e,(used[e.key]||0)+1);if(!trial)return;mode='panel';M.style.display='none';panel(true);const profiles=[profile,mentorOf(entry.mentor==='moon'?'zhuge':'moon')];try{const p={pan:$('#pan'),profile,profiles,onGuide:()=>{},sound:S},r=kind==='recall'?await recallTrial({...p,x:trial.x}):await focusTrial({...p,task:trial.task,local:masteryPool(base,GRADE.id),allowOral:true});if(r.submitted){used[e.key]=(used[e.key]||0)+1;store(rotateKey,used);const studies=((save.soulCurriculum??={})[base.id]??={});recordStudy(studies,e.key,{...r,method:kind==='recall'?'dictation':r.method||'choice'},'campaign-'+Date.now(),used[e.key]);keep()}showEnd(r.ok?(r.assisted?'在提示下完成。下次再试独立回答。':'这道迁移题独立完成。'):'战役进度保留，可随时再练。')}catch(e){console.error('战后复习',e);showEnd('本题暂未载入，不计错。')}finally{hush();panel(false);mode='end'}}
 showEnd()
}

// ───── 海力布单课：原版3D剧情冒险独立存档 ─────
async function startHailibu(restart=false){
 if(GRADE.id!=='5a')return hub.open('zh')
 unlock();closeGuide();hai?.close();document.body.classList.add('hai-active')
 let saved={};try{saved=JSON.parse(localStorage.getItem(HAI_KEY)||'{}')}catch{}
 haiGame=newHailibu(restart||saved.completed?{}:saved)
 const base=LV.find(l=>l.id==='zh3')
 lv={...base,id:'hailibu',hailibu:1,n:'第三单元',t:'猎人海力布',name:'白蛇与宝石',img:'zh3',z:hailibuActs.map(a=>({...a.zone})),zn:hailibuActs.map(a=>a.title),foes:['wg','g','gw','g'],b:['golem','石林守卫']}
 diff=0;D=DIFF[0];PK={};exam=null;masteryBatch=[];deferredWrites=[];log=[];got=0;stats={kills:0};lit0=peak();P.tale=false
 document.documentElement.style.setProperty('--c',HERO[hero].css);artOf(hero)
 pg=0;P.own=save.own;A.build(HERO[hero],armLv);A.equip(P.own.includes('gun')?'gun':SK[SID[0]].w);P.ammo=120;P.ult=0;P.max=hpMax(hero);P.hp=P.max;arms();S.get()
 M.style.display='none';$('#hud').classList.add('on');cover(true,hailibuActs[haiGame.stage].title,'《猎人海力布》')
 hai=createHailibu({W,FX,S,P,announce:missionVoice,isPlaying:()=>mode==='play',showPanel:on=>{I.fire=false;J.x=J.y=0;fb.classList.remove('dn');mode=on?'panel':'play';need=true;panel(on);if(!on){hush();P.inv=Math.max(P.inv,1.2);hud()}},spawnEnemy:(type,x,ahead,k)=>spawn(type,x,ahead,k),changeStage:i=>{mode='load';I.fire=false;J.x=J.y=0;S.portal();enter(i).catch(haiError)},persist:g=>store(HAI_KEY,g),finish:finishHailibu},haiGame)
 try{for(let i=0;i<60&&!ready;i++)await wait(500);if(!ready)throw Error('world not ready');await enter(haiGame.stage)}
 catch(e){haiError(e)}
}
function haiError(e){console.error('海力布场景',e);mode='end';hush();cover(false);hai?.close();hai=null;$('#hud').classList.remove('on');document.body.classList.remove('hai-active');sheet('<h1 class="s">故事暂时未加载</h1><p>已完成的幕仍然保存。请重新打开。</p><button class="gold" id="haiAgain">回故事入口</button>','mid');$('#haiAgain').onclick=()=>hub.open('hailibu')}
function finishHailibu(g){
 mode='end';I.fire=false;J.x=J.y=0;hush();S.score(null);ambience();F.clearFoes();F.clearShots();PT.equip(null)
 hai?.close();hai=null;$('#hud').classList.remove('on');document.body.classList.remove('hai-active');store(HAI_KEY,g);S.win()
 const t=haiStats(g),route=g.routes.return==='short'?'山径近道':'林间绕道'
 sheet(`<div class="hai-finale"><small>第四幕 · 三位乡亲安全抵达</small><h1 class="s">故事完结 · 永远的英雄</h1><img src="h/hai_hunter.webp" alt="海力布"><p>一块石头，承载了一个村庄永远不会忘记的恩情。</p></div><section class="hai-result"><b>你的救援档案</b><p>选择路线：${route} · 乡亲全部安全<br>独立完成知识挑战 ${t.independent} 项 · 辅助完成 ${t.assisted} 项 · 重试 ${t.wrong} 次</p><small>请尝试用海力布的口吻讲一讲宝石的秘密和劝乡亲搬家的过程，可请家长听。不影响通关。</small><p>两件主要事情：救白蛇得宝石；救乡亲变石头。人物品质：热心助人、舍己为人。</p></section><button class="gold" id="haiReplay">再玩一次 · 走另一条路线</button><button class="dim" id="haiBack">返回第三单元</button>`,'end')
 $('#haiReplay').onclick=()=>startHailibu(true);$('#haiBack').onclick=()=>detail(LV.find(l=>l.id==='zh3'))
}
// ───── 开始 ─────
let ready=false,restPrev=null
initRest({onLock(){cancelGoalCue();I.fire=false;J.x=J.y=0;fb?.classList.remove('dn');hush();S.score('pause',0);ambience();restPrev=mode;if(mode==='play')mode='pause'},onUnlock(){if(restPrev==='play'&&mode==='pause')mode='play';restPrev=null;if(W.zone&&Z&&mode==='play'){ambience(Z.k,Z.m);hud()}need=true}})
async function roamStory(options){
 const l=LV.find(x=>!x.fin&&x.sub===options.sub&&x.tier===options.unit);if(!l)return options.onTask()
 mode='story';M.style.display='none';$('#hud').classList.remove('on');I.fire=false;J.x=J.y=0;hush();S.score('pause',0)
 if(typeof avatar!=='undefined'&&avatar?.g)avatar.g.visible=false
 if(A.view?.hold)A.view.hold.visible=false
 const leave=(fn)=>{mode='load';M.style.display='';fn()}
 try{
  const {exploreStory}=await import('./learning-overworld.js?v=learn4')
  await exploreStory({...options,level:l,onTask:()=>leave(options.onTask),onExit:()=>leave(options.onExit),onComplete:()=>leave(options.onComplete)})
 }catch(err){console.error(err);leave(options.onTask)}
}
hub.init({sheet,$,$$,S,unlock,start,startHailibu,startCampaign,tale,talk,examLv,drill,std,show,roamStory,svg:k=>svg(k)})
;(async()=>{const [a,b,c]=location.hash.slice(1).split('/'),l=LV.find(x=>x.id===(b||a));const pkCode=new URLSearchParams(location.search).get('pk');if(pkCode)hub.open('pk',pkCode);else if(a==='campaign'&&l)hub.open('campaign',l.id);else if(a==='supply'&&l)hub.open('supply',l.id);else if(l)detail(l,c===undefined?undefined:+c);else hub.open(a);window.__up?.();history.replaceState(null,'',location.pathname+location.search);await W.assets();ready=true;requestAnimationFrame(loop)})().catch(e=>{sheet('<h1 class="s">打不开</h1><p>这台手机的浏览器不支持 3D，请换 Safari 或 Chrome 再试。</p><button class="dim" onclick="location.href=\'../\'">回星痕远征</button>','mid');console.error(e)})
window.__w={get campaign(){return lv.campaign?hai:null},get hailibu(){return lv.hailibu?hai:null},startCampaign,startHailibu,get soul(){return soul},get soulReady(){return soulReady()},openSoul,borrowSoul,activateSoulGuard,get cur(){return curX},hub,pushRevengeItem,AFX,fireChargeWave,doSlide,arm:id=>{arm();A.equip(id);syncAvatarWeapon();arms()},drill,upg:raise,get deal(){return deal},health,P,F,A,W,FX,LV,save,get mode(){return mode},set mode(v){mode=v},get lv(){return lv},get fight(){return fight},get boss(){return boss},get encs(){return encs},get barriers(){return barriers},get crates(){return crates},get waves(){return waves},get comboN(){return comboN},get thirdPerson(){return thirdPerson},setCam,get avatar(){return avatar},syncAvatarWeapon,doMelee,toggleCrouch,doJump,dash,hitBarrier,smashCrate,spawnWave,openPrintSheet,collectSessionWrongItems,collectAllWrongItems,get PK(){return PK},get exam(){return exam},get D(){return D},enter,quiz,ult,start,I,J,get log(){return log},S,shoot,finish,spawn,wardUp,talk,perk}
