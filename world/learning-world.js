import {route,shuffle,check,initial,recordResult} from './learning-rules.js?v=learn4'
import {extras,evidence,recallAnswer,audioFor,cleanText} from './learning-bank.js?v=learn4'
import {expansion} from './learning-expansion.js?v=learn4'
import {GRADE} from './grades.js'
import {isResting} from './rest.js'
import {say,hush} from './listen.js'
import {district} from './learning-scene.js?v=learn4'
import {mathScene} from './learning-math-scene.js?v=learn4'
import {story,beat,nextBeat} from './learning-story.js?v=learn4'
import {protagonist,mentor} from './learning-character.js?v=learn4'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const btn=(a,t,c='')=>'<button data-act="'+a+'" class="'+c+'">'+t+'</button>'
const keysMap={zh:'语文',en:'英语',math:'数学'}
const storage='startrail.learning.'+GRADE.id+'.1'
function persistRead(){try{const x=JSON.parse(localStorage.getItem(storage));if(x&&typeof x==='object'&&!Array.isArray(x))return x}catch{}return {}}
export function learningWorld(sheet,exit,sub,first,S,roamStory){
 let mini=null,follow=false,campaign=false,workbench=null,wbMode=1,drag=null,dragEnded=0,book=persistRead(),unit=0,task=null,index=0,x=[],selection=-1,order=[],variant=0,attempted=false,assisted=false,finished=false,note='',verify=null,verifyX=[],verified=false,verifyAssist=false,verifyHeard=false,view='map',serial=0
 const units=GRADE.units[sub],player=protagonist()
 const arcOf=u=>story(GRADE.id,sub,u)
 const portrait=(p,c='')=>'<img class="lw-portrait '+c+'" src="'+esc(p.front)+'" alt="'+esc(p.name)+'">'
 function dialogue(arc,heading,line,goal=''){const npc=mentor(arc,player);return '<div class="lw-cast">'+portrait(player,'lw-protagonist')+portrait(npc,'lw-mentor')+'</div><div class="lw-dialogue"><small>'+esc(arc.place)+' · '+esc(heading)+'</small><b>'+esc(npc.name)+'：</b><p>'+esc(line)+'</p>'+(goal?'<strong>'+esc(goal)+'</strong>':'')+'</div>'}
 function suggested(){const L=allTasks(0),b=state();return Math.max(0,L.findIndex((_,i)=>!b.tasks[i]?.wins))}
 const stateKey=()=>sub+unit
 const state=()=>book[stateKey()]??={tasks:{},checks:{}}
 const allTasks=v=>{const r=route(GRADE.id,sub,unit,v),arc=arcOf(unit)
 return [...(r?.tasks||[]),...extras(sub,unit).map((t,i)=>archiveChapter(t,arc,i)),...expansion(GRADE.id,sub,unit,v)]}
 function archiveChapter(t,arc,i){
 const name=t.pairs?.[0]?.[0]||'线索',last=t.pairs?.at(-1)?.[0]||name,en=sub==='en'
 const actions=(GRADE.id==='2a'?['相册留言','宠物登记','导游铭牌','采摘订单','茶点菜单','学园广播','清洁派工','职业预约']:['日程记录','心情回信','社团登记','安全告示','周末计划','街区约定','夜市货单','节日邀请'])
 const archives=GRADE.id==='2a'?['自然观察卷','森林字词碑','童年回忆册','山河诗碑','寓言约定','星灯纪念册','冰雪画卷','友谊祝愿','梅香灯亭']:['故乡文卷','情报文牍','银河故事卷','家国书简','科普手稿','月光家书','季节诗卷','读书札记','诗国航图']
 const title=en?actions[unit-1]:archives[unit-1]
 return {...t,title:arc.place+' · '+title+' '+(i+1),scene:en?arc.place+' 收到新的'+title+'委托，从「'+name+'」到「'+last+'」需要送到正确的英文标识处。':arc.place+' 的'+title+'出现缺页，找到「'+name+'」等残存线索，把对应文字送还给记录官。'}
 }
 function keep(){try{localStorage.setItem(storage,JSON.stringify(book))}catch{note+=' 本机无法保存进度。'}}
 function play(ok){try{ok?S?.get?.():S?.ui?.()}catch{}}
 sheet('<div id="learn-world" data-sub="'+sub+'"><header></header><div class="lw-story"></div><div class="lw-workbench" hidden></div><main></main><div role="status" aria-live="polite"></div><footer></footer></div>','port')
 const root=document.getElementById('learn-world'),$=s=>root.querySelector(s),main=$('main'),status=$('[role=status]')
 function head(title,right='任务地图'){ $('header').innerHTML=btn('exit','‹ 返回')+'<strong>'+esc(title)+'</strong>'+btn('map',right)}
 function notify(s){note=s;status.textContent=s}
 function stopAudio(){serial++;hush();mini?.close();mini=null;workbench?.close();workbench=null;wbMode=1;follow=false;$('.lw-workbench').hidden=true}
 function sceneMap(stations,onVisit,arc=null){
  const board=document.createElement('div');board.className='lw-district';board.innerHTML='<canvas aria-label="点空地自由移动，点建筑进入任务"></canvas><div class="lw-mapcam"><small>点空地自由移动 · 点建筑靠近接单</small>'+btn('cameraFollow','跟随角色')+'</div>';if(arc&&main.querySelector('.lw-story-route'))main.querySelector('.lw-story-route').after(board);else main.prepend(board)
  try{mini=district(board.querySelector('canvas'),stations,sub,onVisit,arc)}catch{board.remove()}
 }
 function titleOf(u){return arcOf(u)?.title||route(GRADE.id,sub,u)?.name||('第 '+u+' 单元')}
 function routeMap(){stopAudio();campaign=false;root.classList.remove('story-in-world');view='map';unit=0;task=verify=null;note='';head(GRADE.short+' · '+keysMap[sub]+'行动世界');$('.lw-story').innerHTML='<div class="lw-cast">'+portrait(player,'lw-protagonist')+'</div><div><b>'+esc(player.name)+' · 星河故事远征</b><small>每个世界都有不同的难题。操控名将去探索城市、山河或校园；接到委托后用知识亲手解决，不扣血、不锁关。</small></div>'
 main.innerHTML='<div class="lw-atlas">'+units.map(u=>{let obj=route(GRADE.id,sub,u),b=book[sub+u]?.tasks||{},w=Object.values(b).filter(t=>t.wins).length;return btn('unit'+u,'<i>'+esc(obj?.icon||'🗺️')+'</i><span>'+u+' · '+esc(titleOf(u))+'</span><small>'+esc(arcOf(u)?.place||obj?.name)+' · '+w+' 幕完成</small>','lw-island')}).join('')+'</div>'
 sceneMap(units.map(u=>({done:Object.values(book[sub+u]?.tasks||{}).some(t=>t.wins),arc:arcOf(u)})),i=>enter(units[i]))
 $('footer').innerHTML='<small>操作任务与原有题库练习分别保留；不影响角色、旧存档或错题。</small>';notify('')
 }
 function enter(u){stopAudio();campaign=false;root.classList.remove('story-in-world');unit=u;task=verify=null;view='unit';finished=false;note='';const r=route(GRADE.id,sub,u),list=allTasks(0),b=state(),arc=arcOf(u),w=list.filter((_,i)=>b.tasks[i]?.wins).length
 head(titleOf(u));$('.lw-story').innerHTML=dialogue(arc,'故事序章',arc.incident,arc.beats[0])
 const total=evidence(sub,u),verifiedCount=total.filter(q=>b.checks[q.id]?.independent).length
 main.innerHTML='<section class="lw-story-route"><b>'+esc(arc.place)+' · '+w+'/'+list.length+' 幕完成</b>'+btn('storyNext',w===list.length?'重返故事':'开始/继续故事','lw-gold')+'</section><div class="lw-places">'+list.map((t,i)=>{const q=b.tasks[i]||{};return btn('task'+i,'<i>'+(['🧭','🛠️','🌟','📜','🎒'][i%5])+'</i><span>第 '+(i+1)+' 幕 · '+esc(t.title)+'</span><small>'+ (q.needsReview?'↻ 下次再练':q.independent?'✓ 独立完成':q.wins?'完成过':'待探索')+'</small>','lw-place')}).join('')+'</div><section class="lw-report"><details><summary>家长 · 本篇知识目标</summary><small>'+esc(arc.goal)+'</small></details><b>知识档案</b><small>原题库独立验证 '+verifiedCount+' / '+total.length+' 项（表达类仅自查）</small>'+btn('verify','进入独立验证','lw-gold')+btn('coverage','查看知识点记录')+'</section>'
 sceneMap(list.slice(0,8).map((t,i)=>({done:!!b.tasks[i]?.wins})),i=>begin(i),arc)
 $('footer').innerHTML=btn('map','回所有单元');notify('')
 }
 function travel(i){
 const list=allTasks(0),r=state().tasks[i]||{},v=r.next||0,t=allTasks(v)[i];if(!roamStory||!t)return begin(i);stopAudio();campaign=true;view='travel';let helped=!!r.needsReview&&!!r.pending
 const commit=(ok,x,assisted)=>{
  const b=state(),prev=b.tasks[i]||{};helped=helped||assisted||ok===false
  if(ok===null)b.tasks[i]={...prev,pending:true,needsReview:true}
  else{b.tasks[i]={...recordResult(prev,ok,helped,v),pending:!ok};play(ok)}
  keep()
 }
 roamStory({sub,unit,index:i,variant:v,total:list.length,arc:arcOf(unit),task:t,commit,onComplete:()=>i+1<list.length?travel(i+1):enter(unit),onTask:()=>begin(i),onExit:()=>enter(unit)})
 }

 function begin(i){stopAudio();root.classList.toggle('story-in-world',campaign);view='task';index=i;const r=state().tasks[i]||{};variant=r.next||0;task=allTasks(variant)[i];if(!task)return enter(unit)
 x=initial(task);selection=-1;order=shuffle(task.items?.length||task.pairs?.length||0,1707+unit*193+i*47+variant*211);attempted=false;assisted=!!r.needsReview&&!!r.pending;finished=false;note='';head(task.title,'所有单元')
 const arc=arcOf(unit);$('.lw-story').innerHTML=dialogue(arc,'第 '+(index+1)+' 幕 · '+task.title,beat(arc,index,allTasks(0).length,task),task.goal)
 renderTask()
 }
 function cards(items,indices,op,used=()=>false){return '<div class="lw-cards">'+indices.map(i=>btn(op+i,'<span>'+esc(items[i])+'</span>',(used(i)?'lw-used ':'')+'lw-item')).join('')+'</div>'}
 function quantity(t,n,j){const limit=18,count=Math.min(n,limit);return '<div class="lw-pile" aria-hidden="true">'+Array.from({length:count},()=>'<span>'+esc(t.icons?.[j]||'🔹')+'</span>').join('')+(n>limit?'<small>＋'+(n-limit)+'</small>':'')+(n===0?'<small>空</small>':'')+'</div>'}
 function adjust(i,d){
  if(!task||finished||isResting())return
  const min=task.min?.[i]||0,max=task.max?.[i]??20,next=Math.max(min,Math.min(max,x[i]+d))
  if(task.stock!==undefined&&x.reduce((a,b)=>a+b,0)-x[i]+next>task.stock)return notify('库存不够了，先把其他容器中的物资退回。')
  x[i]=next;update()
 }
 function workbenchUpdate(){
  if(!['dial','collect','sequence','pair'].includes(task.kind))return
  const box=$('.lw-workbench')
  if(!workbench){
   box.hidden=false;box.innerHTML='<canvas aria-label="3D剧情行动台，点模型让主角行动"></canvas><div class="lw-wb-actions"><small>'+(task.kind==='dial'?'点击立体容器，主角会移动并装卸物资。':task.kind==='pair'?'点击场景位置，角色前往对应地点，随后交付正确物品或标签。':task.kind==='sequence'?'指挥角色按事件先后寻找线索；也可用下方事件牌。':'轻点立体物品，角色会前往收集或放回。')+'</small>'+(task.kind==='dial'?btn('wbMode','模式：装入 ＋'):'')+'</div>'
   try{workbench=mathScene(box.querySelector('canvas'),task,x,(i,d)=>adjust(i,d),i=>{if(finished||isResting())return;if(task.kind==='pair'){selection=i;if(x[i]>=0)x[i]=-1}else{x=x.includes(i)?x.filter(j=>j!==i):[...x,i]}update()},arcOf(unit),order)}catch{box.hidden=true;return}
  }
  workbench.redraw(x)
 }
 function renderTask(){
  const t=task;if(!t)return;workbenchUpdate();let body=''
  if(t.kind==='sequence'){
   body='<div class="lw-board"><b>行动路线</b><div class="lw-slots">'+Array.from({length:t.items.length},(_,i)=>btn('remove'+i,x[i]===undefined?'· '+(i+1):esc(t.items[x[i]]),x[i]===undefined?'':'lw-filled')).join('')+'</div><small>依次点击或拖动物品，将它们送到行动路线。点击路线里的物品可撤回。</small></div>'+cards(t.items,order.filter(i=>!x.includes(i)),'take')
  }else if(t.kind==='collect'){
   body='<div class="lw-board"><b>任务收集箱 · '+x.length+' 件</b>'+cards(t.items,x,'untake')+'<small>点击现场物品搬入收集箱，点击箱中物品放回。</small></div>'+cards(t.items,order.filter(i=>!x.includes(i)),'take')
  }else if(t.kind==='pair'){
   body='<div class="lw-board"><b>现场展台 · '+x.filter(n=>n!==-1).length+'/'+x.length+'</b><div class="lw-match">'+t.pairs.map(([label],i)=>btn('slot'+i,'<span>'+esc(label)+'</span><small>'+ (x[i]!==-1?esc(t.pairs[x[i]][1]):'放置标签')+'</small>',(x[i]!==-1?'lw-filled ':'')+(selection===i?'lw-selected':''))).join('')+'</div><small>拖动标签到展台，或先点展台再点标签；点击已放置的展台可重新分配。</small></div>'+cards(t.pairs.map(p=>p[1]),order.filter(i=>!x.includes(i)),'label')+(t.voiceLabels?btn('speakLabel','🔊 听已选展台上的英文'):'')
  }else if(t.kind==='dial'){
   body=(t.stock===undefined?'':'<div class="lw-stock">🔶 物资池剩余 '+(t.stock-x.reduce((a,b)=>a+b,0))+' / '+t.stock+' · 拖到容器或点击＋取出，−退回</div>')+'<div class="lw-quantity">'+t.labels.map((label,i)=>'<section data-bin="'+i+'"><b>'+esc(label)+'</b>'+quantity(t,x[i],i)+'<div class="lw-count">'+btn('minus'+i,'−')+'<output>'+x[i]+'</output>'+btn('plus'+i,'＋')+'</div>'+((t.max?.[i]||0)>20?'<div class="lw-count">'+btn('minus10:'+i,'−10')+btn('plus10:'+i,'＋10')+'</div>':'')+'</section>').join('')+'</div>'
  }
  main.innerHTML=body+(finished?'<div class="lw-done"><b>剧情推进 · '+esc(task.title)+'</b><p>'+esc(nextBeat(arcOf(unit),index,allTasks(0).length,allTasks(0)[index+1]))+'</p><small>'+ (assisted||attempted?'本次为练习记录。':'本次为首次独立操作。')+'</small></div>':'<div class="lw-controls">'+btn('reset','重新整理')+btn('hint','向导提示')+btn('check','交付委托','lw-gold')+'</div>')
  if(sub==='en'&&!finished)main.insertAdjacentHTML('afterbegin',btn('listen','🔊 读任务指令','lw-voice'))
  $('footer').innerHTML=btn('back','‹ 其他任务')+btn('replayScene','去3D现场')+(finished?btn('again','再挑战一次')+(index<allTasks(0).length-1?btn('nextStory','下一幕 →','lw-gold')+btn('verify','独立验证'):btn('verify','独立验证 →','lw-gold')):'')
  notify(note)
 }
 function update(){notify('');renderTask()}
 function submit(){
  if(finished)return
  const ok=check(task,x),r=state().tasks[index]||{},used=assisted||attempted
  state().tasks[index]={...recordResult(r,ok,used,variant),pending:!ok&&true}
  if(ok){finished=true;play(true);note=task.why+(used?'　换新任务或验证后再确认掌握。':'')}
  else{attempted=assisted=true;note='暂时还不能交付。'+task.why+' 试着重新安排；不会扣分或没收成果。'}
  keep();renderTask()
 }
 function usable(q){
  if(!q)return false
  if(q.kind==='say')return true
  if(q.kind==='math'&&q.ch?.w==='tap')return false
  if(q.ch?.L?.some(z=>/<svg/i.test(z.h)))return false
  return !!(q.t||q.ch?.L?.length||q.kind==='say')
 }
 function nextCheck(key=null){
  stopAudio();root.classList.remove('story-in-world');view='verify';task=null;finished=false;verified=false;verifyAssist=false;verifyHeard=false;verifyX=[];note='';const b=state(),all=evidence(sub,unit)
  const candidates=key?all.filter(q=>q.id===key):[...all].sort((p,q)=>{const w=e=>{const z=b.checks[e.id];return z?.needsReview&&z.dueAt<=Date.now()?-1:z?.independent?3:z?.seen?2:0};return w(p)-w(q)})
  verify=null
  for(const e of candidates){try{const q=e.get(b.checks[e.id]?.tries||0);if(usable(q)){verify={e,q};break}}catch{}}
  head('独立验证','任务地图');$('.lw-story').innerHTML='<span>📝</span><div><b>脱离场景，检查真实掌握</b><small>不计游戏输赢。答完一项再查看反馈；口头表达由自己或家长确认。</small></div>'
  if(!verify){main.innerHTML='<p>这一知识点请到原来的专项练习完成图形操作。</p>'; $('footer').innerHTML=btn('back','返回场景');notify('');return}
  renderVerify()
 }
 function renderVerify(){
  const {q,e}=verify,b=state().checks[e.id]||{};let body='<h3>'+esc(e.cat)+'</h3>'
  if(q.kind==='say')body+='<p>'+esc(cleanText(q.q))+'</p><textarea id="lwAnswer" rows="4" placeholder="先开口表达，再记下自己的重点"></textarea>'
  else if(q.ch?.L?.length&&!q.nt){body+='<p>'+esc(cleanText(q.ps||''))+'</p><p>'+esc(cleanText(q.q))+'</p><div class="lw-cards">'+q.ch.L.map((z,i)=>btn('choose'+i,esc(cleanText(z.h)),verifyX.includes(i)?'lw-selected':'')).join('')+'</div>'}
  else{
   const cue=q.q?cleanText(q.q):q.k==='t'?'补全下句：'+q.spoken:q.zh?'写出英文：'+q.zh:q.kind==='box'?'听写词语':'独立写出答案'
   body+='<p>'+esc(cue)+'</p>'+(q.pic&&q.kind==='math'&&typeof q.pic==='string'?'<div class="lw-illustration">'+q.pic+'</div>':'')+'<input id="lwAnswer" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="在这里填写" '+(q.nt?'inputmode="decimal"':'')+'>'
  }
  const audio=audioFor(q)
  if(audio.c.length||audio.tts)body+=btn('verifyListen','🔊 听一听','lw-voice')
  if(verified)body='<h3>'+esc(e.cat)+'</h3><div class="lw-done">'+esc(note)+'</div>'
  main.innerHTML=body+(verified?'':btn('verifySubmit','提交独立答案','lw-gold'))
  $('footer').innerHTML=btn('back','回任务')+(verified?btn('verify','下一项 →','lw-gold'):'')
  notify(verified?'':'')
 }
 function needsAudio(q){return /听力/.test(q.cat||'')||q.kind==='box'&&!q.q}
 function verifySubmit(){
  if(verified||!verify)return
  const {e,q}=verify,b=state().checks[e.id]||{},v=$('#lwAnswer')?.value?.trim()||''
  if(needsAudio(q)&&!verifyHeard)return notify('先听完题目再提交。播放失败可重听或返回，不会判错。')
  if(q.kind==='say'||q.free){
   if(!v){notify('先自己表达或写下要点，再看参考。');return}
   state().checks[e.id]={...b,seen:true,tries:(b.tries||0)+1,selfCheck:true};note='表达自查：'+(q.pts?.join('；')||cleanText(q.t))+'。请自己或家长对照要点，未计为独立掌握。'
  }else{
   let ok
   if(q.ch?.L?.length&&!q.nt){if(!verifyX.length){notify('先完成选择。');return};const good=q.ch.L.map((z,i)=>z.ok?i:-1).filter(i=>i>=0);ok=verifyX.length===good.length&&good.every(i=>verifyX.includes(i))}
   else {if(!v){notify('请先填写答案。');return};ok=recallAnswer(q,v)}
   const independently=ok&&!verifyAssist&&!(b.needsReview&&b.dueAt>Date.now());state().checks[e.id]={...b,seen:true,tries:(b.tries||0)+1,independent:!!independently,needsReview:!independently,dueAt:Date.now()+(independently?7:1)*86400000}
   note=(independently?'✓ 独立完成。':ok?'✓ 本次练习完成，下一次独立复测再确认掌握。':'这项需要再练，明天优先复习。')+' 参考：'+cleanText(q.t)+' '+cleanText(q.why||q.steps?.at(-1)?.[0]||'');if(ok)play(true)
  }
  verified=true;keep();renderVerify()
 }
 function coverage(){
  stopAudio();root.classList.remove('story-in-world');view='coverage';head('知识点档案');$('.lw-story').innerHTML='<span>📚</span><div><b>题库覆盖与掌握分别显示</b><small>这里包括原题库中的全部知识点。场景任务只是代表性操作，并不等于已经掌握全部。</small></div>'
  const all=evidence(sub,unit),groups={}
  for(const q of all)(groups[q.cat]??=[]).push(q)
  main.innerHTML=Object.entries(groups).map(([cat,qs])=>'<details class="lw-report"><summary>'+esc(cat)+' · '+qs.filter(q=>state().checks[q.id]?.independent).length+'/'+qs.length+'</summary>'+qs.map((q,i)=>btn('checkId:'+encodeURIComponent(q.id),'#'+(i+1)+' '+(state().checks[q.id]?.independent?'✓ 已验证':state().checks[q.id]?.selfCheck?'表达自查':'待验证'))).join('')+'</details>').join('')
  $('footer').innerHTML=btn('back','返回任务');notify('')
 }
 async function speak(q){const token=++serial;notify('正在朗读…');const ok=await say(q);if(token!==serial||!root.isConnected||isResting())return;notify(ok?'朗读结束，可再次播放。':'声音没有播放成功。可以重听，或查看文字继续，未判错。');return ok}
 root.addEventListener('click',e=>{
  const op=e.target.closest('[data-act]')?.dataset.act;if(!op||isResting()||Date.now()-dragEnded<180)return
  if(op==='exit'){stopAudio();return exit()}
  if(op==='map')return routeMap()
  if(op==='cameraFollow'&&mini){follow=!follow;mini.setFollow(follow);e.target.closest('button').textContent=follow?'地图总览':'跟随角色';return}
  if(op==='back')return enter(unit)
  if(op.startsWith('unit'))return enter(+op.slice(4))
  if(op.startsWith('task'))return begin(+op.slice(4))
  if(op==='coverage')return coverage()
  if(op==='storyNext')return travel(suggested())
  if(op==='replayScene'&&view==='task')return travel(index)
  if(op==='nextStory'&&finished)return travel(index+1)
  if(op==='verify')return nextCheck()
  if(op.startsWith('checkId:'))return nextCheck(decodeURIComponent(op.slice(8)))
  if(view==='verify'){
   if(op==='verifyListen'){const current=verify,q=current.q;if(q.zh||q.q&&!/听力|听写/.test(q.cat||'')&&q.k!=='t'&&q.kind!=='box')verifyAssist=true;return speak(audioFor(q)).then(ok=>{if(view==='verify'&&verify===current&&ok)verifyHeard=true})}
   if(op==='verifySubmit')return verifySubmit()
   if(op.startsWith('choose')&&!verified){const y=+op.slice(6);verifyX=verify.q.ch.L.filter(z=>z.ok).length>1?(verifyX.includes(y)?verifyX.filter(z=>z!==y):[...verifyX,y]):[y];renderVerify()}
   return
  }
  if(!task||view!=='task')return
  if(op==='again')return begin(index)
  if(op==='wbMode'&&workbench&&!finished){wbMode=-wbMode;workbench.setMode(wbMode);e.target.closest('button').textContent=wbMode>0?'模式：装入 ＋':'模式：取回 −';return}
  if(op==='listen')return speak({tts:task.goal,ttsLang:'en-US'})
  if(op==='speakLabel'){const i=selection>=0?x[selection]:x.find(n=>n>=0);if(i>=0)return speak({tts:task.pairs[i][1],ttsLang:'en-US'});return notify('先为展台放一个标签。')}
  if(finished)return
  if(op==='hint'){assisted=true;const r=state().tasks[index]||{};state().tasks[index]={...r,pending:true,needsReview:true};note=task.why;keep();return renderTask()}
  if(op==='reset'){x=initial(task);selection=-1;return update()}
  if(op==='check')return submit()
  if(op.startsWith('take')){const i=+op.slice(4);if(!x.includes(i))x.push(i);return update()}
  if(op.startsWith('remove')){x.splice(+op.slice(6),1);return update()}
  if(op.startsWith('untake')){x=x.filter(i=>i!==+op.slice(6));return update()}
  if(op.startsWith('slot')){const i=+op.slice(4);selection=i;workbench?.visit?.(i);if(x[i]>=0)x[i]=-1;return update()}
  if(op.startsWith('label')){if(selection<0)return notify('先选择一个展台。');x[selection]=+op.slice(5);selection=x.findIndex(n=>n<0);return update()}
  const d=op.match(/^(plus|minus)(10:)?(\d+)$/)
  if(d)return adjust(+d[3],(d[1]==='plus'?1:-1)*(d[2]?10:1))
 })
 // Touch and mouse dragging supplement the tap controls; both use the same validator.
 root.addEventListener('pointerdown',e=>{
  if(view!=='task'||finished||isResting()||e.button!==0)return
  const card=e.target.closest('.lw-item,.lw-stock');if(!card)return
  const act=card.dataset.act||'stock';if(!/^(take|label|stock)/.test(act))return
  drag={id:e.pointerId,act,card,x:e.clientX,y:e.clientY,ghost:null}
  try{card.setPointerCapture(e.pointerId)}catch{}
 })
 root.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id||isResting())return
  if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>12){drag.ghost=document.createElement('div');drag.ghost.className='lw-ghost';drag.ghost.textContent=drag.act==='stock'?'🔶 物资':drag.card.textContent;root.append(drag.ghost)}
  if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'}
 })
 function release(e,cancel=false){
  if(!drag||e.pointerId!==drag.id)return;const current=drag;drag=null
  if(!current.ghost)return;current.ghost.remove();dragEnded=Date.now()
  if(cancel||isResting()||finished||view!=='task')return
  const target=document.elementFromPoint(e.clientX,e.clientY)
  if(current.act==='stock'){
   const bin=target?.closest('[data-bin]');if(!bin)return;const i=+bin.dataset.bin
   adjust(i,1)
  }else if(current.act.startsWith('label')){
   const slot=target?.closest('[data-act^=slot]');if(!slot)return;const i=+slot.dataset.act.slice(4),j=+current.act.slice(5)
   x[i]=j;selection=x.findIndex(n=>n<0);update()
  }else if(current.act.startsWith('take')&&target?.closest('.lw-board')){
   const i=+current.act.slice(4);if(!x.includes(i)){x.push(i);update()}
  }
 }
 root.addEventListener('pointerup',e=>release(e));root.addEventListener('pointercancel',e=>release(e,true))
 if(first&&units.includes(first))enter(first);else routeMap()
}
