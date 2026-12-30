import {campaignOf} from './campaign-catalog.js'
import {campaignKey,types as cmdTypes,esc as cmdEsc} from './campaign-rules.js'
import {mentorOf as cmdMentor} from './campaign-scene.js'
import {HAI_KEY,acts as hailibuActs} from './hailibu-rules.js?v=hai1'
import {coveragePanel} from './soul-curriculum.js?v=soul2'
import {openLab} from './math-lab.js?v=lab8a'
// 大厅：剧情地图、每日秘境、练功房、期末模拟、错题本、养成（支持多年级可扩展切换）
import {pool as masteryPool,brief} from './mastery.js'
import {LV,SUB} from './levels.js'
import {GRADE,isG2} from './grades.js'
import {load,save,keep,mastery,points,isOk,theRun} from './bank.js'
import * as coach from './coach.js'
import {kit} from './league.js'
import {initPvp,openPvp} from './pvp.js'
import {HERO,HID,PET,PID,hero,setHero,img,petImg,lit,lvOf,cost,MAXL,buy,buySkin,SKC,skinOn,heroOn,petOn,hpMax,heroK,armK,DIFF,bkey,diffOn,starsOf,rank,today,streak,streakK} from './meta.js'
import {LIST} from './arms.js'
import {LAND} from './story.js'
import {G2_BANNER,G2_PET_ART} from './g2art.js'
import {openRankedLobby} from './ranked.js'
import {dailyState,rankOf,syncDailyRewards} from './study-loop.js'
let C,$,$$,sheet,S;export const bars2=(a,b)=>`<div class="bar"><i style="width:${b?100*a/b:0}%"></i></div>`
const bgOf=(sub,id)=>isG2?(G2_BANNER[sub]||G2_BANNER.zh):`url(m/${id}.webp)`
const NAV=[['map','冒险','M12 2 3 6v14l6-3 6 3 6-3V3l-6 3-6-3zM9 5v10M15 8v10'],['pk','对战','M3 3l3 1 14 16M21 3l-3 1L4 20M3 15l6 6M15 21l6-6'],['wrong','复习','M5 3h11l3 3v15H5zM9 9l6 6M15 9l-6 6'],['grow','我的','M12 3a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9ZM3.5 21c.6-5 4-7 8.5-7s8 2 8.5 7']]
const nav=k=>`<nav>${NAV.map(([i,n,d])=>`<button data-n="${i}" aria-pressed="${i===k}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg>${n}</button>`).join('')}</nav>`
let total=0;const allN=()=>total||=LV.filter(l=>!l.fin).reduce((n,l)=>n+mastery(l)[1],0)
const top=()=>{const r=rank();return`<div class="top"><button data-n="grow" aria-label="养成"><img src="${img(hero)}" alt=""></button><div><b>${r.n}</b><small>点亮考点 ${lit()} / ${allN()}</small>${bars2(lit(),r.next?r.next[0]:allN())}</div><div class="top-r"><button class="gr-btn" id="grBtn" aria-label="切换年级和科目">${GRADE.short} ▾</button><em>✦ ${save.dust}</em></div></div>`}
const learningReady=(sub)=>['2a','5a'].includes(GRADE.id)&&(sub==='math'||sub==='zh'||sub==='en')
const learningEntry=(sub,u=0)=>learningReady(sub)?`<details class="soul-fold"><summary>教学复习 · 情境小任务（可选）</summary><button class="learnEntry" data-n="learn${sub}${u||''}">${u?'第 '+u+' 单元 · 情境复习':'全部单元 · 情境复习'}<small>保留昨日进度，不影响3D冒险</small></button></details>`:''
async function visitLearning(sub,u=0){
 save.sub=sub;keep()
 sheet('<button class="dim" id="lwBack">‹ 返回地图</button><p>正在准备场景…</p>','port')
 const anchor=$('#lwBack');anchor.onclick=()=>map(sub)
 try{
  const {learningWorld}=await import('./learning-world.js?v=learn4')
  if(anchor.isConnected)learningWorld(sheet,()=>map(sub),sub,u,S,C.roamStory)
 }catch(err){
  console.error(err);if(!anchor.isConnected&&!$('#learn-world'))return
  sheet('<p>场景暂时无法加载，请稍后重试。</p><button class="gold" id="lwBack">返回地图</button>','port')
  $('#lwBack').onclick=()=>map(sub)
 }
}
const islandEntry=(u=0)=>GRADE.id==='5a'?`<button class="portEntry islesEntry" data-n="isles${u}">${u?'进入 '+GRADE.mathNames[u-1]+' 实验岛':'七岛航线 · 第一至七单元'}<small>自由航行 · 动手实验 · 28 项委托</small></button>`:''
async function visitIsles(u){
 save.sub='math';keep()
 sheet('<button class="dim" id="seaBack">‹ 返回数学地图</button><p>正在准备航线…</p>')
 const anchor=$('#seaBack')
 anchor.onclick=()=>map('math')
 try{
  const {isles}=await import('./isles.js?v=sea1')
  if(anchor.isConnected)isles(sheet,()=>map('math'),u)
 }catch(err){
  console.error(err)
  if(!anchor.isConnected&&!$('#isles'))return
  sheet('<p>航线加载失败，请刷新重试。</p><button id="seaBack" class="gold">返回数学地图</button>')
  $('#seaBack').onclick=()=>map('math')
 }
}
const portEntry=GRADE.id==='5a'?'<button class="portEntry" data-n="harbor">失落的机械港 · 第八单元<small>驾驶叉车 · 看三视图 · 动手装箱</small></button>':''
async function visitPort(){
 save.sub='math';keep()
 sheet('<button class="dim" id="portBack">‹ 返回数学地图</button><p>正在准备码头…</p>')
 const anchor=$('#portBack')
 anchor.onclick=()=>map('math')
 try{
  const {harbor}=await import('./harbor.js?v=learn4')
  if(anchor.isConnected)harbor(sheet,()=>map('math'))
 }catch(err){
  console.error(err)
  if(!anchor.isConnected&&!$('#harbor'))return
  sheet('<p>码头暂时无法加载，请稍后重试。</p><button id="portBack" class="gold">返回数学地图</button>')
  $('#portBack').onclick=()=>map('math')
 }
}
const labEntry=GRADE.id==='5a'?'<button class="mlentry" data-n="lab">数学专项训练 · 第八单元搭积木 →</button>':''
function lab(){
 save.sub='math';keep()
 openLab(page,()=>map('math'),()=>{save.tr={s:'math',u:'m8'};keep();coach.train()})
}
const page=(k,h,c='map')=>{const review=['wrong','train','exam','day'].includes(k)
 const links=review?`<div class="tabs review-tabs">${[['wrong','错题'],['train','专项'],['exam','模拟'],['day','每日秘境']].map(([id,n])=>`<button data-n="${id}" aria-pressed="${id===k}">${n}</button>`).join('')}</div>`:''
 sheet(top()+links+((k==='wrong'||k==='train')&&!h.includes('id="ml"')?labEntry:'')+h+nav(review?'wrong':k),c+' has');$$('[data-n]').forEach(b=>b.onclick=()=>{C.unlock();S.ui();hub.open(b.dataset.n)});if($('#grBtn'))$('#grBtn').onclick=()=>{C.unlock();S.ui();window.TrailEntry.open()}}
const stars=n=>`<u>${[0,1,2].map(i=>`<i class="${i<n?'y':''}">★</i>`).join('')}</u>`
// 路线：一条弯弯的星光路，把这块大陆的关卡连起来
const PX=[27,70,46,76,30,62,26,68,40,52]
function hailibuEntry(l=null){return GRADE.id==='5a'&&(!l||l.id==='zh3')?'<button class="hai-entry" data-n="hailibu"><img src="h/hai_hunter.webp" alt=""><span><small>全新故事样板 · 五上语文第三单元</small><b>猎人海力布</b><em>救白蛇 · 龙宫承诺 · 听鸟语 · 护送乡亲</em></span><i>▶</i></button>':''}
function hailibuLobby(){
 if(GRADE.id!=='5a')return map('zh')
 let saved={};try{saved=JSON.parse(localStorage.getItem(HAI_KEY)||'{}')}catch{}
 const resume=Number(saved.stage)>0&&!saved.completed
 sheet('<button class="dim bk" id="haiBackMap">‹ 第三单元</button><div class="hai-lobby"><div class="hai-lobby-art"><img src="h/hai_hunter.webp" alt="海力布"><img src="h/hai_king.webp" alt="龙王"></div><small>五上语文 · 第三单元 · 民间故事</small><h1 class="s">猎人海力布</h1><p>一颗能听懂鸟兽语言的宝石，一个不能说出的秘密。你能帮助海力布救出乡亲吗？</p></div><div class="hai-lobby-acts">'+hailibuActs.map((a,i)=>'<span><i>0'+(i+1)+'</i> '+a.title+'</span>').join('')+'</div><p class="nt">原版3D操作：摇杆、跳跃、闪避和射击；通过剧情与角色合作，可以绕开怪物，不必刷怪。知识挑战只在关键情节出现。</p><button class="gold" id="haiStart">'+(resume?'继续 · 第 '+(saved.stage+1)+' 幕':saved.completed?'重新体验完整故事':'进入山林 · 开始故事')+'</button>'+(resume?'<button class="dim" id="haiRestart">从第一幕重新体验（仅此故事）</button>':'')+'<h2>选择主角</h2><div id="haiCrew">'+crew()+'</div>','map')
 const redraw=()=>{const a=$('.crew').scrollLeft;$('#haiCrew').innerHTML=crew();$('.crew').scrollLeft=a;wireCrew(redraw)};wireCrew(redraw)
 $('#haiBackMap').onclick=()=>detail(LV.find(l=>l.id==='zh3'));$('#haiStart').onclick=()=>C.startHailibu(false);if($('#haiRestart'))$('#haiRestart').onclick=()=>C.startHailibu(true)
}
const routed=l=>l&&campaignOf(GRADE.id,l.id)
const cmdRead=l=>{try{return JSON.parse(localStorage.getItem(campaignKey(GRADE.id,l.id))||'null')}catch{return null}}
function commandCard(l){
 const c=routed(l);if(!c)return '';const g=cmdRead(l),done=g?.completed,status=done?'已完成 · 回看战报':g?'继续第 '+(g.stage+1)+' 幕':'查看战役'
 return '<button type="button" class="cmd-entry" data-campaign="'+cmdEsc(l.id)+'"><span><small>三国行动战役 · '+cmdEsc(l.n)+'</small><b>'+cmdEsc(c.title)+'</b><em>'+cmdEsc(c.acts.map(a=>cmdTypes[a.type]).join('　·　'))+'</em></span><strong>'+status+' ›</strong></button>'
}
function campaignLobby(l){
 const c=routed(l);if(!c)return l?detail(l):map('zh');const g=cmdRead(l);let mentorId=g?.mentor||c.mentor;const mentor=cmdMentor(mentorId);let style=g?.style==='rush'?'rush':'scout'
 sheet('<button id="cmdBack" class="dim bk">‹ '+cmdEsc(l.n)+'</button><div class="cmd-lobby" style="background-image:linear-gradient(100deg,#102230f5,#102230c4 67%,#10223060),'+bgOf(l.sub,l.id)+'"><small>'+cmdEsc(GRADE.short+' · '+GRADE.editions[l.sub]+' · '+l.t)+'</small><h1>'+cmdEsc(c.title)+'</h1><p>'+cmdEsc(c.acts[0].brief)+'</p></div><div class="cmd-mentor" id="cmdMentorBio"><img src="'+cmdEsc(mentor.front)+'" alt=""><div><b>'+cmdEsc(mentor.name)+' · '+cmdEsc(mentor.role)+'</b><p>求助会给观察线索；你仍要自己发令。答对后伙伴可'+cmdEsc(mentor.skill)+'。</p></div></div><div class="cmd-officers" role="group" aria-label="选择军师">'+[...new Set([c.mentor,'zhaoyun','zhuge','moon','zhouyu'])].map(id=>'<button type="button" class="dim" data-cmd-mentor="'+id+'">'+cmdEsc(cmdMentor(id).name)+'</button>').join('')+'</div><ol class="cmd-plan">'+c.acts.map((a,i)=>'<li><small>0'+(i+1)+'　'+cmdEsc(cmdTypes[a.type])+'</small><b>'+cmdEsc(a.title)+'</b></li>').join('')+'</ol><h2>怎么出兵？</h2><div class="cmd-styles"><button class="dim" data-cmd-style="scout"><b>侦察</b><small>多一层盾，先查两处证物</small></button><button class="dim" data-cmd-style="rush"><b>奇袭</b><small>只查一处即可下令，近道有守卫</small></button></div><button id="cmdStart" class="gold">'+(g?.completed?'查看上次战报':g?'继续第 '+(g.stage+1)+' 幕':'出发 · 进入3D战役')+'</button>'+(g?.completed?'<button class="dim" id="cmdReplay">以所选方式重玩</button>':'')+'<p class="nt">自由移动、跳跃和射击。靠近场景物件后点行动（键盘 E）。发布命令才打开选项，答错可重试；原版存档不变。</p><h2>出战名将与伙伴</h2><div id="cmdCrew">'+crew()+'</div>','map')
 const officers=()=>{const m=cmdMentor(mentorId),box=$('#cmdMentorBio');box.innerHTML='<img src="'+cmdEsc(m.front)+'" alt=""><div><b>'+cmdEsc(m.name)+' · '+cmdEsc(m.role)+'</b><p>观察后自己发令。已采纳提示并答对时：'+cmdEsc(m.skill)+'。</p></div>';$$('[data-cmd-mentor]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.cmdMentor===mentorId));b.disabled=!!g&&!g.completed;b.onclick=()=>{mentorId=b.dataset.cmdMentor;officers();S.ui()}})};officers()
 const st=()=>$$('[data-cmd-style]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.cmdStyle===style));b.disabled=!!g&&!g.completed;b.onclick=()=>{style=b.dataset.cmdStyle;st()}});st()
 const redraw=()=>{const x=$('.crew').scrollLeft;$('#cmdCrew').innerHTML=crew();$('.crew').scrollLeft=x;wireCrew(redraw)};wireCrew(redraw)
 $('#cmdBack').onclick=()=>detail(l);$('#cmdStart').onclick=()=>C.startCampaign(l,{style,mentor:mentorId});if($('#cmdReplay'))$('#cmdReplay').onclick=()=>C.startCampaign(l,{style,mentor:mentorId,fresh:true})
}

function map(sub,supplyId){save.sub=sub;keep();syncDailyRewards(save,keep);const ds=dailyState(save,keep),rk=rankOf(save),run=theRun(),rl=run&&(run.day?realmLv(run.day):run.id?.startsWith('ex-')?C.examLv(run.id.slice(3)):LV.find(l=>l.id===run.id)),L=LV.filter(l=>l.sub===sub),H=168,now=L.find(l=>!save.best[l.id])||L.find(l=>starsOf(l.id)<3),y=i=>92+i*H;let d=`M${PX[0]} 0`;L.forEach((_,i)=>{const a=i?PX[i-1]:PX[0],b=PX[i],y0=i?y(i-1):0;d+=` C${a} ${y0+H*.5} ${b} ${y(i)-H*.5} ${b} ${y(i)}`})
 const mascot=isG2?G2_PET_ART.sprout_guide:'h/p_ink.webp'
 const dailyCard=`<section class="daily-bar" style="--rc:${rk.c}"><div class="db-top"><div><b>${rk.ico} ${rk.n}</b><small>${rk.idx===5?`王者 ${rk.stars}★`:`本段 ${rk.starInTier}/3★`} · 今日做题 ${ds.qDone} 题</small></div><button type="button" class="gold db-go" id="goRanked">⚔️ 3D 名将排位（🎫 ${ds.tickets}）</button></div><div class="db-goals">${ds.goals.map(g=>`<span class="${g.done?'ok':''}">${g.done?'✓':'○'} ${g.title} ${g.cur}/${g.need}</span>`).join('')}</div></section>`
 page('map',`${isG2||GRADE.id==='5a'?`<section class="land"><b>补给远征 · 选单元出发</b><p>每区选择 5、8 或 10 题补给，短轮补满物资，进阶获得护盾和兵器。语文、英语最后一题需要开口。</p><select id="supplyUnit" aria-label="补给远征单元" style="width:100%;padding:12px;border-radius:10px;font-size:16px;color:#102442;background:white">${L.filter(l=>!l.fin).map(l=>`<option value="${l.id}">${l.n} · ${l.t}${load(GRADE.runKey+'.supply.'+l.id,null)?' · 可继续':''}</option>`).join('')}</select><button class="gold" id="supplyGo">出发 / 继续补给远征</button></section>`: ''}${commandCard(L.find(l=>routed(l)&&cmdRead(l)&&!cmdRead(l).completed)||L.find(l=>routed(l)&&!cmdRead(l)?.completed)||L[0])}${rl?`<button class="gold" id="cont">接着打：${rl.name} · ${rl.zn[run.zi]||''}</button>`:''}${dailyCard}${sub==='zh'?hailibuEntry():''}<div class="tabs">${Object.entries(SUB).map(([k,n])=>`<button data-t="${k}" aria-pressed="${k===sub}">${n}<small class="ed">${GRADE.editions[k]}</small></button>`).join('')}</div><section class="soul-mapintro"><b>3D 名将修炼远征</b><small>原版地图 · 自由动作 · 知识护盾 · 仙师辅导 · 灵力续战</small></section>${sub==='math'?'<details class="soul-fold"><summary>数学实验与专项复习（可选）</summary>'+islandEntry()+portEntry+labEntry+'</details>':''}${learningEntry(sub)}<div class="land"><h1 class="s">${LAND[sub][0]}</h1><p>${LAND[sub][1]}</p>${!isG2&&['math','zh'].includes(sub)?`<p class="nt">选择地图上的关卡，${sub==='zh'?'第 1～8 单元重点背诵和默写':'第 1～8 单元完成母题变式'}，给武器充能。</p>`:''}</div><div class="road ${sub}" style="height:${y(L.length-1)+150}px"><svg viewBox="0 0 100 ${y(L.length-1)}" style="height:${y(L.length-1)}px" preserveAspectRatio="none"><path class="a" d="${d}"/><path class="b" d="${d}"/></svg>${L.map((l,i)=>{const [a,b]=mastery(l),n=starsOf(l.id),r=PX[i]>50;return`<button data-l="${l.id}" class="nd ${l.fin?'fin':''} ${n?'done':''} ${r?'r':''}" style="left:${PX[i]}%;top:${y(i)}px;--p:${100*a/b}%"><span style="background-image:${bgOf(l.sub,l.id)}"></span><div><small>${l.n}</small><b class="s">${l.name}</b><small>${l.t}</small>${stars(n)}<small>考点 ${a}/${b}</small></div>${l===now?`<img src="${mascot}" alt="向导在这里">`:''}</button>`}).join('')}</div><button class="dim" id="pro">看开头的故事</button>`)
 if(supplyId&&$('#supplyUnit'))$('#supplyUnit').value=supplyId
 if($('#supplyGo'))$('#supplyGo').onclick=()=>{
  const l=L.find(v=>v.id===$('#supplyUnit').value)
  if(!l)return
  C.unlock();C.start({...l,supply:true},load(GRADE.runKey+'.supply.'+l.id,null),0)
 }
 $$('[data-campaign]').forEach(b=>b.onclick=()=>{C.unlock();campaignLobby(LV.find(l=>l.id===b.dataset.campaign))})
 if($('#goRanked'))$('#goRanked').onclick=()=>{C.unlock();S.ui();openRankedLobby(C,{sub})}
 $$('[data-t]').forEach(b=>b.onclick=()=>{C.unlock();S.ui();map(b.dataset.t)});$$('[data-l]').forEach(b=>b.onclick=()=>{C.unlock();S.ui();detail(LV.find(l=>l.id===b.dataset.l))});$('#pro').onclick=async()=>{C.unlock();const M=$('#menu');M.style.display='none';const {PRO}=await import('./story.js');await C.talk(PRO,'p','zhX');M.style.display=''};if(rl)$('#cont').onclick=()=>C.start(rl,run)}
// 出战的人物和宠物 + 默写节奏开关
const crew=()=>`<div class="crew">${HID.map(h=>`<button data-h="${h}" aria-pressed="${h===hero}" ${heroOn(h)?'':'class="lk"'}><img src="${img(h)}" alt="" loading="lazy"><span>${heroOn(h)?HERO[h].n:'🔒 '+HERO[h].need+' 考点'}</span></button>`).join('')}</div><div class="pets">${PID.map(p=>`<button data-p="${p}" aria-pressed="${p===save.pet}" ${petOn(p)?'':'class="lk"'} aria-label="${PET[p].n}"><img src="${petImg(p)}" alt=""><span>${petOn(p)?PET[p].n:'🔒 '+PET[p].need}</span></button>`).join('')}</div>`
const heroOnly=()=>`<div class="crew">${HID.map(h=>`<button data-h="${h}" aria-pressed="${h===hero}" ${heroOn(h)?'':'class="lk"'}><img src="${img(h)}" alt="" loading="lazy"><span>${heroOn(h)?HERO[h].n:'🔒 '+HERO[h].need+' 考点'}</span></button>`).join('')}</div>`
const wireCrew=f=>{$$('[data-h]').forEach(b=>b.onclick=()=>{const h=b.dataset.h;C.unlock();if(!heroOn(h)){S.bad();b.classList.add('no');setTimeout(()=>b.classList.remove('no'),400);return}setHero(h);S.ui();f()});$$('[data-p]').forEach(b=>b.onclick=()=>{const p=b.dataset.p;C.unlock();if(!petOn(p)){S.bad();return}save.pet=save.pet===p?null:p;keep();S.ui();f()})}
const dictBar=(note='打小怪时跳过中途默写和频繁拍照，把核心默写集中到终极 BOSS 关一次性完成（BOSS 不可跳过）。')=>{const last=save.dictMode!=='all';return`<div class="dict-mode"><div class="dm-hd"><b>📝 默写节奏</b><span>${last?'放最后 · BOSS 必考':'每波穿插默写'}</span></div><div class="wmode"><button type="button" data-dm="boss" aria-pressed="${last}">⚡ 放最后（平时跳过 · BOSS 必考）</button><button type="button" data-dm="all" aria-pressed="${!last}">📝 每波都默写</button></div><small>${note}</small></div>`}
const wireDict=f=>{$$('[data-dm]').forEach(b=>b.onclick=()=>{C.unlock();save.dictMode=b.dataset.dm;keep();S.ui();f()})}
export function detail(l,d0){let d=Math.min(2,d0??(diffOn(l.id,1)&&!save.best[bkey(l.id,1)]?1:diffOn(l.id,2)?2:diffOn(l.id,1)?1:0));if(!diffOn(l.id,d))d=0;const P2=points(l),wr=!isG2&&l.sub!=='math';sheet(`<button class="dim bk" id="bk">‹ 地图</button><div class="cover" style="background-image:${bgOf(l.sub,l.id)}"><span><b>${l.n}　${l.t}</b><h1 class="s">${l.name}</h1></span></div>${commandCard(l)}<p>${l.zn.join(' → ')}<br>首领：${l.b[1]}</p>${hailibuEntry(l)}${isG2?'<p class="nt g2-tip">✦ 二年级童话规则：进场自带 2 层星愿护盾，连对 2 题自动回血，选择题可用「💡 星愿提示」！</p>':''}${brief(masteryPool(l,GRADE.id),save.mastery||{})}${l.sub!=='math'?(!l.fin&&['2a','5a'].includes(GRADE.id)?'<p class="nt soul-fixed">⚔ 沿途选择题为主；最后集中少量默写，首领理解题可选关键词口述。</p>':`<div id="dmBox">${dictBar()}</div>`):''}<div class="df"></div><p class="nt" id="dd"></p><button class="gold" id="go" style="min-height:58px;font-size:21px" >出发 · 原版3D修炼</button><h2>谁去</h2><div id="cw">${crew()}</div>${l.id==='m8'||/^m[1-7]$/.test(l.id)?'<details class="soul-fold"><summary>数学现场实验（可选）</summary>'+(l.id==='m8'?portEntry:islandEntry(+l.id[1]))+'</details>':''}${!l.fin?learningEntry(l.sub,l.tier):''}${coveragePanel(l,save.soulCurriculum?.[l.id]||{})}<h2>原题库考点</h2><div class="pts">${Object.entries(P2).map(([k,v])=>{const a=v.filter(isOk).length;return`<div><span>${k}</span>${bars2(a,v.length)}<small>${a}/${v.length}</small></div>`}).join('')}</div>${save.seen[l.id+'i']?'<button class="dim" id="st">再看一遍这关的故事</button>':''}<button class="dim" id="qk">不打怪，只练题（练功房）</button>${wr?'<button class="dim" id="dc">先去听写默写练一练</button>':''}${!isG2&&l.sub==='en'?'<p class="nt">要默课本原文：在“听写默写”里给这个单元加入原文重点句，这里会最先考。</p>':''}`,'map')
 if($('[data-campaign]'))$('[data-campaign]').onclick=()=>{C.unlock();campaignLobby(l)}
 const df=()=>{$('.df').innerHTML=DIFF.map((q,i)=>`<button data-d="${i}" aria-pressed="${i===d}" ${diffOn(l.id,i)?'':'class="lk"'}><b>${q.n}</b><small>${save.best[bkey(l.id,i)]?'★ '+save.best[bkey(l.id,i)]:diffOn(l.id,i)?'还没打过':'先过'+DIFF[i-1].n}</small></button>`).join('');$('#dd').textContent=DIFF[d].d[l.sub]+(DIFF[d].dust>1?`。星尘 ${DIFF[d].dust} 倍。`:'。');$$('[data-d]').forEach(b=>b.onclick=()=>{const i=+b.dataset.d;C.unlock();if(!diffOn(l.id,i)){S.bad();$('#dd').textContent=`先通关${DIFF[i-1].n}，才能打${DIFF[i].n}。`;return}d=i;S.ui();df()})};df()
 const dm=()=>{if(!$('#dmBox'))return;$('#dmBox').innerHTML=dictBar();wireDict(dm)};dm()
 const cw=()=>wireCrew(()=>{const a=$('.crew').scrollLeft;$('#cw').innerHTML=crew();$('.crew').scrollLeft=a;cw()});cw();$('#bk').onclick=()=>map(l.sub);if($('.hai-entry'))$('.hai-entry').onclick=()=>hailibuLobby();if($('.portEntry'))$('.portEntry').onclick=()=>{C.unlock();l.id==='m8'?visitPort():visitIsles(+l.id[1])};if($('.learnEntry'))$('.learnEntry').onclick=()=>{C.unlock();visitLearning(l.sub,l.tier)};if($('#st'))$('#st').onclick=()=>{C.unlock();C.tale(l)};$('#qk').onclick=()=>{C.unlock();S.ui();save.tr={s:l.sub,u:l.id};keep();coach.train()};if(wr)$('#dc').onclick=()=>location.href='../dictation/#'+(l.fin?l.sub+'1':l.id);$('#go').onclick=()=>C.start(l,null,d,$('#master-first')?.value)}
// ───── 每日秘境：同一天所有人进去都一样 ─────
export function realmLv(date){let s=[...date].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);const r=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},mx=a=>a.map(x=>[r(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),Q=mx(LV.flatMap(l=>l.z.map((z,j)=>({z,n:l.zn[j],id:l.id,sub:l.sub})))),rooms=[];for(const q of Q)if(rooms.length<5&&!rooms.some(x=>x.z.k===q.z.k))rooms.push(q);const F=isG2?'suod':'gwbkmec',f=()=>{const a=mx([...F]).slice(0,3);return a.join('')},bn=isG2?[['slime','果冻史莱姆王'],['puppet','发条木偶王'],['bubble','彩虹泡泡王'],['block','七彩积木王'],['dragon','糖果彩虹龙']]:[['golem','守门石像'],['wolf','夜行石狼'],['knight','无名铁将'],['mage','雾中法师'],['eye','不眠之眼'],['crab','深谷铁蟹'],['dragon','秘境游龙']];const subs=mx(['zh','en','math']);return{id:'day',day:date,n:'每日秘境',t:date,name:'每日秘境',fin:1,sub:subs[0],subs:[...subs,'zh','math'],tiers:[2,3,5,7,9],tier:2,img:rooms[0].id,imgs:rooms.map(x=>x.id),z:rooms.map((x,i)=>({...x.z,s:Math.floor(r()*900)+i})),zn:rooms.map(x=>x.n),foes:Array.from({length:5},f),mis:mx(['c','h','p','c']).join('')+'c',b:mx(bn)[0]}}
function day(){const l=realmLv(today()),run=theRun(),on=run?.day===today(),done=save.day.last===today(),log=new Set(save.day.log||[]);page('day',`<div class="land"><h1 class="s">每日秘境</h1><p>五间密室，语文、英语、数学轮着来，第四间专打错题。每打完一间，三个祝福挑一个。十分钟左右一局。</p></div><div class="wk">${[-6,-5,-4,-3,-2,-1,0].map(o=>{const d=today(o);return`<div class="${log.has(d)?'y':''} ${o?'':'t'}"><i>${log.has(d)?'✦':''}</i><small>${o?+d.slice(8)+' 日':'今天'}</small></div>`}).join('')}</div><p>连续 <b>${streak()}</b> 天，现在打什么都多得 <b>${Math.round((streakK()-1)*100)}%</b> 星尘（五天满）。</p><div class="rooms">${l.zn.map((n,i)=>`<div style="background-image:linear-gradient(#050a1e00,#050a1ed8),${bgOf(l.subs[i],l.imgs[i])}"><b class="s">${i<4?'第 '+(i+1)+' 间':'首领'}</b><small>${i===3?'错题房':i===4?l.b[1]:SUB[l.subs[i]]+'　'+n}</small></div>`).join('')}</div><div id="dmBox">${dictBar()}</div><button class="gold" id="go" style="min-height:58px;font-size:21px">${on?`接着打：第 ${run.zi+1} 间`:done?'今天过了，再打一局':'进入秘境'}</button><h2>谁去</h2><div id="cw">${crew()}</div>`)
 const dm=()=>{$('#dmBox').innerHTML=dictBar();wireDict(dm)};dm()
 const cw=()=>wireCrew(()=>{const a=$('.crew').scrollLeft;$('#cw').innerHTML=crew();$('.crew').scrollLeft=a;cw()});cw();$('#go').onclick=()=>C.start(l,on?run:null)}
// ───── 期末模拟大战 ─────
const EX=isG2?{zh:['13 道选择题（字词、课文、阅读），52 分','4 道填空题，16 分','听写 8 个二上重点词，16 分','默写 4 句二上古诗，16 分'],en:['13 道选择题（听力、情景、对话），52 分','4 道填空题，16 分','写 8 个译林二上单词，16 分','写 4 个重点句型，16 分'],math:['六个单元 20 题，每题 5 分','表内乘除法、三位数、元角分与有余数除法']}:{zh:['12 道选择题（有一篇阅读），36 分','3 道填空题，9 分','听写 10 个词语，20 分','默写 5 句诗，20 分','3 道问答题，15 分'],en:['16 道选择题（听力、语法、阅读），48 分','4 道填空题，12 分','写 10 个单词，20 分','写 5 个句子，20 分'],math:['八个单元 25 题，每题 4 分','一半是概念辨析，程序自动判分']}
if(GRADE.id==='2b'){
  EX.zh=EX.zh.map(x=>x.replace('二上','二下'))
  EX.en=EX.en.map(x=>x.replace('二上','二下'))
  EX.math=['七个单元 20 题，每题 5 分','测量、倍数、乘除、分类、四位数、加减与图形']
}
const line=H=>{const n=H.length,x=i=>n<2?150:14+272*i/(n-1),y=s=>8+(100-s)*.62;return`<svg viewBox="0 0 300 86" class="ln"><path d="M0 ${y(90)}H300M0 ${y(60)}H300" class="g"/><path d="${H.map((e,i)=>(i?'L':'M')+x(i)+' '+y(e.s)).join('')}" class="l"/>${H.map((e,i)=>`<circle cx="${x(i)}" cy="${y(e.s)}" r="4.500"/><text x="${x(i)}" y="${y(e.s)+(e.s>50?18:-9)}">${e.s}</text>`).join('')}</svg>`}
function exam(){const run=theRun();page('exam',`<div class="land"><h1 class="s">${GRADE.short}期末模拟大战</h1><p>像真的期末卷一样出题，选择、填空、听写、阅读都有，每个单元都考。听力和听写最多放两遍，只算第一次写的。打完看哪里弱。</p></div><div id="dmBox">${dictBar('期末模拟开启「放最后」后，前面先快速做完选择与填空，听写默写集中在终极 BOSS 关一次性写完、只拍一次照！')}</div><h2>出战人物（可随时切换）</h2><div id="cw">${heroOnly()}</div>${Object.entries(SUB).map(([k,n])=>{const H=(save.exam[k]||[]).slice(-8),b=Math.max(0,...(save.exam[k]||[]).map(e=>e.s)),on=run?.id==='ex-'+k;return`<section class="ex" style="background-image:linear-gradient(#0a1230c9,#0a1230f2),${bgOf(k,{zh:'zhX',en:'enX',math:'mX'}[k])}"><h2 class="s">${n}（${GRADE.editions[k]}）　${b?`最高 ${b} 分`:'还没考过'}</h2>${H.length?line(H):`<p>${EX[k].join('<br>')}</p>`}<button class="gold" data-x="${k}">${on?'接着考':'开始'+n+'模拟'}${on?'':k==='math'?'（约 15 分钟）':'（约 25 分钟）'}</button></section>`}).join('')}<p class="nt">中途退出会保存，下次从那一段接着考。</p>`)
 const dm=()=>{$('#dmBox').innerHTML=dictBar('期末模拟开启「放最后」后，前面先快速做完选择与填空，听写默写集中在终极 BOSS 关一次性写完、只拍一次照！');wireDict(dm)};dm()
 const cw=()=>wireCrew(()=>{const a=$('.crew').scrollLeft;$('#cw').innerHTML=heroOnly();$('.crew').scrollLeft=a;const av=$('.top img');if(av)av.src=img(hero);cw()});cw()
 $$('[data-x]').forEach(b=>b.onclick=()=>{const k=b.dataset.x;C.start(C.examLv(k),run?.id==='ex-'+k?run:null)})}
// ───── 养成 ─────
let gt='h',gh=null;function grow(t=gt){gt=t;const tabs=`<div class="tabs">${[['h','人物'],['w','武器'],['p','宠物']].map(([k,n])=>`<button data-g="${k}" aria-pressed="${k===t}">${n}</button>`).join('')}</div>`,up=(k,id)=>{const c=cost(k,id);return c?`<button class="gold up" data-u="${k}:${id}" ${save.dust<c?'disabled':''}>升级　✦ ${c}</button>`:'<button class="gold up" disabled>已经满级</button>'};let h=''
 if(t==='h'){const q=gh||hero,H=HERO[q],on=heroOn(q),sk=save.skin[q]||0;h=`<div class="stage" style="--c:${H.css}"><img src="${img(q)}" alt="${H.n}" ${on?'':'class="lk"'}><div><h1 class="s">${H.n}</h1>${on?`<b>${lvOf('h',q)} 级</b><p>生命 ${hpMax(q)}<br>威力 ${Math.round(heroK(q)*100)}%</p>`:`<b>点亮 ${H.need} 个考点就来</b><p>现在 ${lit()} 个</p>`}<p><b>${H.p}</b><br>${H.pd}</p><p><b>${H.ult}</b><br>${H.ud}</p></div></div>${on?`${up('h',q)}${q===hero?'<p class="nt">正在出战</p>':'<button class="dim" id="use">让TA出战</button>'}<h2>战衣</h2><div class="sk">${H.sk.map((n,i)=>{const o=skinOn(q,i);return`<button data-s="${i}" aria-pressed="${i===sk}" ${!o&&save.dust<SKC[i]?'class="lk"':''}><img src="${img(q,i)}" alt="" loading="lazy"><span>${n}${o?'':`<br>✦ ${SKC[i]}`}</span></button>`}).join('')}</div>`:''}<h2>所有人物</h2><div class="crew">${HID.map(k=>`<button data-h="${k}" aria-pressed="${k===q}" ${heroOn(k)?'':'class="lk"'}><img src="${img(k)}" alt="" loading="lazy"><span>${heroOn(k)?HERO[k].n:'🔒 '+HERO[k].need+' 考点'}</span></button>`).join('')}</div>`}
 if(t==='w')h=`<h2>五件神器</h2><p class="nt">神器不花星尘，靠练本领升级。去“复习”里的专项练习，或者闯关时答对题。</p>${coach.five()}<h2>常规兵器</h2><div class="ups">${LIST.filter(w=>!w.sk).map(w=>{const n=lvOf('w',w.id),o=save.own.includes(w.id);return`<div ${o?'':'class="lk"'}><i>${C.svg(w.id)}</i><span><b class="s">${w.n}</b><small>${o?`${n} 级　威力 ${Math.round(armK(w.id)*100)}%${n>10?'　星辉':n>5?'　镀金':''}`:'在关卡里捡到就有'}</small><small>${w.d}</small></span>${o?up('w',w.id):''}</div>`}).join('')}</div><p class="nt">6 级枪身镀金，11 级泛星光。</p>`
 if(t==='p')h=`<div class="ups pt">${PID.map(p=>{const o=petOn(p),n=lvOf('p',p);return`<div ${o?'':'class="lk"'}><i><img src="${petImg(p)}" alt=""></i><span><b class="s">${PET[p].n}</b><small>${o?n+' 级':`点亮 ${PET[p].need} 个考点就来，现在 ${lit()}`}</small><small>${PET[p].d}</small></span>${o?`${up('p',p)}<button class="dim" data-p="${p}">${p===save.pet?'让它休息':'带上它'}</button>`:''}</div>`}).join('')}</div>`
 page('grow',`<details class="kit" id="locker"></details>${tabs}${h}<p class="nt">星尘只有一个来路：第一次就写对、答对。难度越高，给得越多。</p>`)
 kit(save,keep,$,()=>coach.train())
 $$('[data-g]').forEach(b=>b.onclick=()=>{C.unlock();S.ui();gh=null;grow(b.dataset.g)});const re=()=>{const y=$('#menu').scrollTop,x=$('.crew')?.scrollLeft;grow();$('#menu').scrollTop=y;if($('.crew'))$('.crew').scrollLeft=x};$$('[data-u]').forEach(b=>b.onclick=()=>{C.unlock();const [k,id]=b.dataset.u.split(':');if(buy(k,id)){S.get();re()}else S.bad()});$$('[data-h]').forEach(b=>b.onclick=()=>{C.unlock();S.ui();gh=b.dataset.h;if(heroOn(gh))setHero(gh);re();$('#menu').scrollTop=0});if($('#use'))$('#use').onclick=()=>{setHero(gh);S.get();re()};$$('[data-s]').forEach(b=>b.onclick=()=>{C.unlock();const q=gh||hero,i=+b.dataset.s;if(skinOn(q,i)){save.skin[q]=i;keep();S.ui()}else if(buySkin(q,i))S.get();else{S.bad();return}re()});$$('.pt [data-p]').forEach(b=>b.onclick=()=>{C.unlock();S.ui();const p=b.dataset.p;save.pet=save.pet===p?null:p;keep();re()})}
export const hub={init(c){C={...c,hub};({$,$$,sheet,S}=c);coach.init(C,page,{heroOnly,wireCrew,dictBar,wireDict});initPvp({...c,hub,save,keep})},openRanked(sub){openRankedLobby(C,{sub})},open(k,arg){if(k==='supply'){const l=LV.find(l=>l.id===arg&&!l.fin);return map(l?.sub||save.sub||'zh',l?.id)}if(k==='campaign')return campaignLobby(LV.find(l=>l.id===arg));if(k==='hailibu'&&GRADE.id==='5a')return hailibuLobby();const route=k?.match(/^learn(zh|en|math)(\d+)?$/);if(route&&learningReady(route[1]))return visitLearning(route[1],+route[2]||0);/^isles[0-7]?$/.test(k)&&GRADE.id==='5a'?visitIsles(+k.slice(5)):k==='harbor'&&GRADE.id==='5a'?visitPort():k==='lab'&&GRADE.id==='5a'?lab():k==='pk'?openPvp(arg||''):k==='ranked'?openRankedLobby(C,{sub:arg}):k==='day'?day():k==='exam'?exam():k==='grow'?grow():k==='train'?coach.train():k==='wrong'?coach.wrongs():map(SUB[k]?k:save.sub||'zh')}}
