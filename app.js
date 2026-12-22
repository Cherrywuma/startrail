(() => {
'use strict'
const $=s=>document.querySelector(s), root=$('#game'), dialog=$('#panel')
const G=Game, units=window.COURSES, key='startrail.v1', grades=['一','二','三','四','五','六']
const subjects={'语文':'人教版','数学':'苏教版','英语':'译林版（江苏）'}
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const glyph={
 down:'M6 9l6 6 6-6',right:'M9 5l7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',close:'M5 5l14 14M19 5 5 19',
 sound:'M3 9h4l6-5v16l-6-5H3z M16 9q3 3 0 6M19 5q6 7 0 14',mute:'M3 9h4l6-5v16l-6-5H3z M17 9l5 6m0-6-5 6',
 settings:'M10 2h4l1 3 2 1 3-.3 2 3.5-2 2v2l2 2-2 3.5-3-.4-2 1L14 22h-4l-1-2.7-2-1-3 .4-2-3.5 2-2v-2l-2-2L4 5.7l3 .3 2-1z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 switch:'M4 8h15l-4-4m5 12H5l4 4',lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
 check:'M4 12l5 5L20 6',sword:'M4 20 20 4m-2 6 3-7-7 3-8 9 3 3z M4 12l8 8M5 4l5 5m4 6 6 6m0-9-8 8M3 3l7 3',
 pen:'M4 16 17 3l4 4-13 13-5 1Z M13.5 6.5l4 4',mic:'M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0z M5 11v1a7 7 0 0 0 14 0v-1m-7 8v3',
 shield:'M3 6l9-4 9 4C21 16 17 20 12 22 6 20 3 15 3 6Zm9-1v14',
 grade:'M2 8l10-5 10 5-10 5z M6 11v5l6 4 6-4v-5m4-3v8', book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15m6-12v15',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 sparkle:'M12 1l2.5 8.5L23 12l-8.5 2.5L12 23l-2.5-8.5L1 12l8.5-2.5z',
 info:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M12 11v6m0-11v1'
}
const icon=(id,cl='')=>`<svg class="ico ${cl}" viewBox="0 0 24 24" aria-hidden="true"><path d="${glyph[id]}"/></svg>`
function currency(type='coins'){
  return type==='coins'?'<i class="coin"></i>':'<i class="gem"></i>'
}
const btn=(act,txt,cl='',attrs='')=>`<button data-act="${act}" class="${cl}" ${attrs}>${txt}</button>`
const ib=(act,id,title)=>btn(act,icon(id),'iconbtn',`aria-label="${title}" title="${title}"`)
const gold=(act,txt)=>btn(act,`<i></i>${txt}<i></i>`,'gold')
const line=(title,detail,action='',pic='')=>`<div class="row">${pic}<div class="grow"><strong>${title}</strong><small>${detail}</small></div>${action}</div>`
const gradeName=n=>grades[n-1]+'年级'
const unitName=(n,subject)=>subject==='英语'?'Unit '+n:'第'+(grades[n-1]||['七','八'][n-7]||n)+'单元'
const findUnit=f=>units.find(u=>u.grade===f.grade&&u.term===(f.term||'上册')&&u.subject===f.subject&&u.unit===f.unit)
let saved,blocked=false
try{saved=JSON.parse(localStorage.getItem(key))}catch{blocked=true}
let db=saved||{active:0,enabled:true,players:[G.player('玩家一'),G.player('玩家二')]}
let p=db.players[db.active],u=findUnit(p.filter),idx=0,screen='home',timer,session=0,selection=[],shuffle=[],mic={},term
const stage=()=>u.stages[idx],state=()=>G.state(p,u,idx),battle=()=>state().run,question=()=>G.current(state(),stage())
const errors=s=>Object.keys(s.errors).length
const rankName=who=>G.ranks[G.tier(who)]
const avatar=(n=db.active)=>`<span class="avatar a${n}"><i></i></span>`
const starRow=who=>G.tier(who)===6?icon('star','lit')+' × '+(who.stars-30):[0,1,2,3,4].map(i=>icon('star',i<who.stars%5?'lit':'')).join('')
function toast(t){
  const el=$('#toast')
  ;(dialog.open?dialog:document.body).append(el)
  el.textContent=t;el.className='show';clearTimeout(timer);timer=setTimeout(()=>el.className='',2900)
}
function save(){
  try{localStorage.setItem(key,JSON.stringify(db))}catch{blocked=true}
  if(blocked)toast('当前浏览器无法保存进度，请允许本地存储')
}
function stop(){session++;Sound.stopVoice();mic={};selection=[];shuffle=[]}
function close(){if(dialog.open)dialog.close();Sound.stopVoice()}
function panel(title,body,cl=''){
  if(dialog.contains($('#toast')))document.body.append($('#toast'))
  dialog.className=cl
  dialog.innerHTML=`<div class="dh"><h2 id="panel-title">${icon('sparkle')}${title}</h2>${ib('close','close','关闭')}</div><div class="inner">${body}</div>`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
dialog.addEventListener('cancel',()=>Sound.stopVoice())
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}})
function enter(name){
  tickStudy()
  stop();close();screen=name;document.body.className=name;window.scrollTo(0,0)
  Sound.battle(name==='fight')
}
const soundBtn=()=>ib('audio',db.enabled?'sound':'mute',db.enabled?'关闭音乐音效':'开启音乐音效')
const world=()=>({sky:window.SkyWorld,harbor:window.Harbor,aurora:window.Aurora})[u?.theme]
const worldClass=()=>world()?u.theme==='sky'?' sky-world':' '+u.theme:''
const prerequisite=v=>units.find(item=>v?.requires?.includes(item.id)&&!G.state(p,item,item.stages.length-1).clear)
function lockLabel(v){
  const prev=prerequisite(v)
  return '先通关'+(prev?' '+unitName(prev.unit,prev.subject)+' 的 BOSS':'前置单元')
}
function available(who,group){
  return (group==='daily'?G.daily:G.medals).some(([k,,count],i)=>(group==='daily'?who.day:who.totals)[k]>=count && !(group==='daily'?who.day.claimed:who.medals).includes(i))
}
function home(){
  enter('home')
  G.calendar(p);save()
  u=findUnit(p.filter)
  const f=p.filter, missing=f.unit&&!u, open=G.accessible(p,u,units)
  const completed=u?u.stages.filter((_,i)=>G.state(p,u,i).clear).length:0
  const links=units.slice(0,4).sort((a,b)=>a.unit-b.unit)
  const shortcut=links.map(item=>btn(item===units[0]?'quick':'direct:'+units.indexOf(item),
    unitName(item.unit,item.subject)+icon(G.accessible(p,item,units)?'right':'lock'),'quick jump-unit')).join('')
  const select=(action,ic,t)=>btn(action,icon(ic)+`<span>${t}</span>`+icon('down'),'filter')
  const tabs=[['home','sword','远征'],['gear','armor','英雄'],['train','book','训练场'],['mistakes','tasks','错题本'],['board','trophy','排行榜']]
  const rail=(a,r,t,alert)=>btn(a,relic(r)+`<span>${t}</span>`+(alert?'<i class="alert"></i>':''),'railbtn')
  root.innerHTML=`<div class="lobby">
  <div class="vista"></div>
  <header class="hud">
    ${btn('players',avatar()+`<span class="profile"><b>${esc(p.name)} ${icon('switch')}</b><small>Lv.${G.level(p)} <em></em>${rankName(p)}</small><i class="xp"><i style="width:${p.xp%100}%"></i></i></span>`,'player','aria-label="切换玩家"')}
    <div class="wallet">${btn('gear',currency()+p.coins,'counter','aria-label="金币与装备"')}
    ${btn('stats',currency('xp')+p.xp,'counter','aria-label="经验与战绩"')}
    ${soundBtn()}${ib('settings','settings','游戏设置')}</div>
  </header>
  <div class="brand"><h1><img alt="星痕远征" src="assets/title.webp"></h1><div class="en">ASTRAL EXPEDITION</div></div>
  <aside class="rail">
    ${rail('daily','chest','每日任务',available(p,'daily'))}
    ${rail('medals','rank','成就',available(p,'medals'))}
  </aside>
  <section class="gate">
    <div class="chapter">${icon('sparkle')}<b>${u||!links.length?'远征章节':gradeName(links[0].grade)+links[0].subject+'直达'}</b><span></span>${u?`<small>${esc(u.title)} · ${completed}/${u.stages.length}</small>`:shortcut}</div>
    <div class="filters">${select('grade','grade',f.grade?gradeName(f.grade):'年级')}${select('subject','book',f.subject||'科目')}${select('unit','map',f.unit?unitName(f.unit,f.subject):'单元')}</div>
    ${missing?btn('unit','即将开放','closed'):u&&!open?btn('locked',icon('lock')+' '+lockLabel(u),'closed'):gold('start',(u&&completed?'继续远征':'开始远征'))}
  </section>
  <nav>${tabs.map(([a,r,t])=>btn(a,relic(r)+`<span>${t}</span>`+(a==='mistakes'&&Object.values(p.history).some(x=>!x.fixed||dueNow(x))?'<i class="alert"></i>':''),a==='home'?'active':'')).join('')}</nav>
  </div>`
}
function picker(kind){
  const f=p.filter
  if(!f.grade)kind='grade'
  else if(kind==='unit'&&!f.subject)kind='subject'
  const opt=(id,value,text,sub,on,exists)=>btn(`${id}:${value}`,`<strong>${text}</strong><small>${sub}</small>`,'option '+(on?'chosen ':'')+(exists?'ready':''))
  if(kind==='grade')panel('选择年级','<div class="options">'+grades.map((_,i)=>{
    const list=units.filter(x=>x.grade===i+1)
    return opt('setGrade',i+1,gradeName(i+1),list.length?[...new Set(list.map(x=>x.subject))].join(' / ')+' 已开放':'即将开放',f.grade===i+1,list.length)
  }).join('')+'</div>')
  if(kind==='subject')panel(gradeName(f.grade)+' · 选择科目','<div class="options subjects">'+Object.keys(subjects).map(sub=>{
    const exists=units.some(x=>x.grade===f.grade&&x.subject===sub)
    return opt('setSubject',sub,sub,subjects[sub]+'<br>'+(exists?'已开放':'即将开放'),f.subject===sub,exists)
  }).join('')+'</div>')
  if(kind==='unit'){
    const list=units.filter(x=>x.grade===f.grade&&x.subject===f.subject&&x.term===term)
    panel(gradeName(f.grade)+f.subject+' · 选择单元',`<div class="switcher">${['上册','下册'].map(t=>btn('term:'+t,t,t===term?'on':'')).join('')}</div><div class="options">${Array.from({length:Math.max(8,...list.map(x=>x.unit))},(_,i)=>{
      const item=list.find(x=>x.unit===i+1)
      return opt('setUnit',i+1,unitName(i+1,f.subject),item?(G.accessible(p,item,units)?esc(item.title):lockLabel(item)):'即将开放',f.unit===i+1&&f.term===term,item)
    }).join('')}</div>`)
  }
}
function setCourse(v){
  if(!v)return
  const {grade,subject,term,unit}=v
  p.filter={grade,subject,term,unit};u=v;save()
}
function players(){
  panel('切换玩家',db.players.map((a,i)=>btn('player:'+i,avatar(i)+`<span class="grow"><strong>${esc(a.name)}</strong><small>Lv.${G.level(a)} · ${rankName(a)} · ${a.totals.wins} 胜</small></span>${db.active===i?icon('check'):''}`,'row fill '+(db.active===i?'chosen':''))).join('')+
  `<div class="rename"><input id="name" maxlength="8" aria-label="玩家昵称" value="${esc(p.name)}">${btn('rename','修改昵称','blue')}</div><p>两位玩家在此浏览器分别存档，年级和科目各自选择。</p>`)
}
function tasks(group){
  const isDaily=group==='daily',progress=isDaily?p.day:p.totals,table=isDaily?G.daily:G.medals
  panel(isDaily?'每日任务':'远征成就',table.map(([k,title,target,coins],i)=>{
    const got=(isDaily?p.day.claimed:p.medals).includes(i),done=progress[k]>=target
    return line(title,`${Math.min(target,progress[k])} / ${target}　${currency()} ${coins}`,btn('claim:'+group+':'+i,got?'已领取':done?'领取':'进行中',done&&!got?'blue':'ghost',got||!done?'disabled':''),relic(isDaily?'chest':'rank'))
  }).join('')+(isDaily?'<p>按设备日期，每天零点更新。</p>':''))
}
function board(){
  const list=db.players.slice().sort((a,b)=>b.stars-a.stars||b.xp-a.xp)
  panel('本机排行榜',`<div class="center medal">${relic('trophy')}<h3>${p.season} 赛季</h3><p>先比总星数，平星比经验</p></div>`+list.map((a,i)=>line(esc(a.name),rankName(a)+' · '+a.stars+' 星 · '+a.xp+' 经验',`<b class="amber">${i&&list[0].xp===a.xp&&list[0].stars===a.stars?'并列 ':''}#${i&&list[0].xp===a.xp&&list[0].stars===a.stars?1:i+1}</b>`,avatar(db.players.indexOf(a)))).join('')+btn('stats','我的段位与赛季奖励 '+icon('right'),'blue fill'))
}
function stats(){
  panel('段位与战绩',`<div class="center medal">${relic('rank')}<h3>${rankName(p)}</h3><div class="stars">${starRow(p)}</div><p>Lv.${G.level(p)} · ${p.xp} 经验　${p.totals.wins} 胜　最高 ${p.totals.combo} 连击</p></div>
  <p>${G.ranks.join('　›　')}</p>
  <p>胜利升 1 星，失败掉 1 星，最低 0 星。每 5 星晋级，王者可继续积星。复活战本身不计输赢。</p>
  ${line(p.season+' 赛季 · 最高 '+p.peak+' 星','本月参战后，下月可领 '+(100+50*Math.min(6,Math.floor(p.peak/5)))+' 金币', '',relic('chest'))}
  <p>月末按最高段位结算，参战玩家保留一半星数，向下取整。</p>
  ${p.seasons.map((s,i)=>line(s.month+' 赛季',s.coins+' 金币',btn('claim:season:'+i,s.claimed?'已领取':'领取','blue',s.claimed?'disabled':''))).join('')}`)
}
function gear(){
  const v=G.stats(p)
  panel('英雄 · 武装',`<div class="armory"><div>${Fighters.draw('hero',p.skin)}</div><section><h3>Lv.${G.level(p)}　${esc(p.name)}</h3><p>攻击 ${v.attack}　生命 ${v.hp}<br>暴击率 ${v.crit}%　${currency()} ${p.coins}</p></section></div>
  <div class="switcher">${['默认','赤焰骑士','月华剑圣'].map((n,i)=>btn('skin:'+i,n,p.skin===i?'on':'')).join('')}</div>
  ${Object.entries(G.gear).filter(([,g])=>g.icon).map(([id,g])=>{
    const got=id in p.owned,l=p.owned[id],cost=(l+1)*60
    return line(g.name+(got?' +'+l:''),g.desc,got?`<div class="stack">${btn('wear:'+id,p.equip[id]?'卸下':'装备','blue')}${l<3?btn('boost:'+id,`强化 ${cost}`,'ghost'):''}</div>`:lockText(id),relic(g.icon))
  }).join('')}<p>通关掉落装备和皮肤。强化上限 +3，装备属性在下一场战斗生效。赤焰骑士与月华剑圣分别在第 4 和第 5 关解锁。</p>`)
}
function lockText(id){
  const i=units[0]?.stages.findIndex(x=>x.loot===id)
  return `<small>${icon('lock')} 第 ${i+1} 关</small>`
}
Guardian.init(()=>({player:p,unit:u?gradeName(u.grade)+u.subject+' · '+unitName(u.unit,u.subject):'',save,notify:toast}))
// Phones keep old pages for a long time. Compare with the published page and
// refresh from the lobby or the map only, where every save is already written.
const build=new URL(document.currentScript?.src||location.href).searchParams.get('v')||''
let latest=build
function refreshOld(){
  if(latest===build||dialog.open||!['home','map'].includes(screen))return
  try{
    if(sessionStorage.getItem('startrail.refresh')===latest)return
    sessionStorage.setItem('startrail.refresh',latest)
  }catch{return}
  save();location.replace(location.pathname+'?v='+latest)
}
async function checkVersion(){
  if(!build||!location.protocol.startsWith('http'))return
  try{
    const page=await(await fetch(location.pathname+'?check='+Date.now(),{cache:'no-store'})).text()
    latest=page.match(/app\.js\?v=([\w-]+)/)?.[1]||build
    refreshOld()
  }catch{}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkVersion()})
window.addEventListener('pageshow',checkVersion)
function settings(){
  panel('游戏设置',line('背景音乐与音效','不影响英语示范读音',btn('audio',db.enabled?'已开启':'已关闭','blue'))+
    line('学习间歇','累计练习到时，下个回合前休息 2 分钟。后台和读课文不计时。',btn('minutes',(p.minutes||15)+' 分钟','blue'))+
    line('家长管理','设置四位密码，查看本玩家的确认记录。',btn('guardian','管理','blue'))+
    line('切换玩家',esc(p.name),btn('players','选择','ghost'))+
    line('远征规则','小关正确率至少 80%，复活战每道错题连对两次。BOSS 的四项能力各自达标，方可通关。')+
    line('口语与隐私','识别由浏览器提供，可能使用联网服务。可选录音回放自评，录音不保存到游戏存档。')+
    line('本地存档','仅在同一设备、浏览器和网址下保留。清除网站数据会清空存档。')+
    line('游戏版本',build||'本地')+
    line('教材版本',Object.entries(subjects).map(([k,v])=>k+' · '+v).join('<br>')))
}

// Save the time spent practising. A short break applies at a turn boundary only.
const breakLength=120000
let checkpoint=Date.now(),visible=!document.hidden
function tickStudy(){
  const now=Date.now(),delta=Math.max(0,now-checkpoint)
  checkpoint=now
  const clock=p.studyClock??={elapsed:0,last:0}
  if(now-clock.last>=breakLength||clock.last>now)clock.elapsed=0
  if(visible&&['fight','rush','lab','festival','lane','market','relay'].includes(screen)&&delta<breakLength){
    clock.elapsed+=delta;clock.last=now
  }
  if(clock.until&&now>=clock.until){clock.elapsed=0;delete clock.until}
  if(!clock.until&&clock.elapsed>=(p.minutes||15)*60000)clock.until=now+breakLength
  return clock
}
const showBreak=until=>{
  const d=document.createElement('dialog')
  d.className='take-break'
  d.innerHTML=`<div class="inner center">${relic('book')}<h2>本段练习结束</h2>
    <p>放下手机，站起来走一走。试试不看屏幕，用英语说出一个节日、月份和食物。</p>
    <strong class="amber"></strong><p>已保留进度。休息时可以退出战斗，回地图读课文。</p>
    <button class="blue fill">知道了</button></div>`
  document.body.append(d)
  const refresh=()=>{
    const n=Math.max(0,Math.ceil((until-Date.now())/1000))
    d.querySelector('strong').textContent=n?Math.floor(n/60)+' 分 '+n%60+' 秒后可继续练习':'休息结束，可以继续了'
  }
  const timer=setInterval(refresh,500)
  d.onclose=()=>{clearInterval(timer);d.remove()}
  d.querySelector('button').onclick=()=>d.close()
  refresh();d.showModal()
}
document.addEventListener('click',event=>{
  const next=event.target.closest('[data-act=next]')
  const start=event.target.closest('[data-rush=start],[data-lab=batch],[data-lab=hard],[data-lab^="pick:"],[data-act^="lab:"],[data-ar=practice],[data-ar^="word:"],[data-fw^="tab:"],[data-fw^="next:"],[data-fw=redo],[data-act=resume],[data-act^="refresh:"],[data-act=festival],[data-act=lane],[data-lane=restart],[data-lane=next]')
  if(!start&&!next&&!event.target.closest('[data-act=relay],[data-rl=next],[data-rl=restart],[data-act=market],[data-mk=next],[data-mk=reset]'))return
  const clock=tickStudy();save()
  if(!clock.until||next&&(battle()?.feedback?.failed||battle()?.feedback?.pass))return
  event.preventDefault();event.stopPropagation()
  showBreak(clock.until)
},true)
function checkpointTime(){
  const value=tickStudy()
  if(!visible||!['fight','rush','lab','festival','lane','market','relay'].includes(screen))return
  // A background tab must never restore stale gameplay over a newer save.
  try{
    const latest=JSON.parse(localStorage.getItem(key))
    if(latest?.active!==db.active)return
    latest.players[db.active].studyClock=value
    localStorage.setItem(key,JSON.stringify(latest))
  }catch{blocked=true}
}
setInterval(()=>{if(visible)checkpointTime()},10000)
document.addEventListener('visibilitychange',()=>{checkpointTime();visible=!document.hidden})
window.addEventListener('pagehide',checkpointTime)

function map(){
  if(!u||!G.accessible(p,u,units))return home()
  enter('map')
  const states=u.stages.map((_,i)=>G.state(p,u,i))
  const done=states.filter(s=>s.clear).length
  idx=states.findIndex(s=>s.run||errors(s))
  if(idx<0)idx=Math.min(done,u.stages.length-1)
  const points=u.stages.length===5?[[18,80],[74,67],[25,48],[73,34],[48,13]]:u.stages.map((s,i,arr)=>[i===arr.length-1?50:i%2?73:24,83-i*69/(arr.length-1)])
  const route=points.map(([x,y],i)=>i?`Q ${points[i-1][0]} ${y} ${x} ${y}`:`M ${x} ${y}`).join(' ')
  root.innerHTML=`<div class="mapWrap${worldClass()}">${world()?.map()||''}
    <header class="bar">${ib('home','back','返回大厅')}<div class="grow"><h2>${esc(u.realm)} <em>·</em> ${unitName(u.unit,u.subject)}</h2><small>${esc(u.title)}　${gradeName(u.grade)}${u.term}</small></div>${soundBtn()}${ib('train','book','训练场')}</header>
    <div class="land">
    <svg class="route" preserveAspectRatio="none" viewBox="0 0 100 100"><path d="${route}"/><path class="trail" d="${route}"/></svg>
    ${points.map(([x,y],i)=>{
      const s=states[i],locked=i>done,boss=u.stages[i].kind==='boss'
      return btn('stage:'+i,`<div class="stone">${locked?icon('lock'):s.clear?icon('check'):icon('sword')}</div>
      <span><b>${boss?'BOSS':'0'+(i+1)} · ${esc(u.stages[i].name)}</b><small>${errors(s)?'复活战 '+errors(s):s.run?'战斗中':s.clear?'已通关 '+s.best+'%':boss?'综合挑战':u.stages[i].questions[0].skill+' · '+u.stages[i].enemy}</small></span>`,'node '+(x>60?'left ':'')+(locked?'locked':s.clear?'done':'now')+(boss?' boss':''),`style="left:${x}%;top:${y}%"`)
    }).join('')}</div>
    ${activityBar()}
    <div class="mapfoot">${btn('mistakes',relic('tasks')+'错题本','footbtn')}
    <div class="grow"><small>地图进度　${done} / ${states.length}</small>${gold('stage:'+idx,states[idx].run?'继续战斗':errors(states[idx])?'进入复活战':done===states.length?'再战首领':'挑战第 '+(idx+1)+' 关')}</div>
    ${btn('gear',relic('armor')+'英雄','footbtn')}</div></div>`
}
function activityBar(){
  const entry=(act,icon,title,subtitle)=>btn(act,(act==='arsenal'?Arsenal.icon():relic(icon))+`<div><b>${title}</b><small>${subtitle}</small></div>`,'portal')
  return `<div class="portals">
    ${window.ReaderData?.[u.id]?entry('reader','book','课文精读','逐页研读'):''}
    ${u.vocab?.length?entry('lab','tasks','听写营','认·读·写'):''}
    ${u.rush?entry('rush','sword','疾风试炼','听说闪避'):''}
    ${window.FestivalData?.[u.id]?entry('festival','chest','节日工坊','拼故事·贺卡'):''}
    ${window.LaneData?.[u.id]?entry('lane','chest','六尺巷','推墙·协商'):''}
    ${window.RelayData?.[u.id]?entry('relay','chest','极光接力','听·踢·写·说'):''}
    ${window.MarketData?.[u.id]?entry('market','chest','星潮集市','询价·结账'):''}
    ${u.rush&&window.Arsenal?entry('arsenal','','武器库','掌握解锁'):''}
  </div>`
}
function lab(word){
  if(!u?.vocab?.length||!G.accessible(p,u,units))return
  enter('lab')
  return WordLab.open({root,unit:u,exit:map,word,icon,esc,soundBtn,spellHint,save,
    progress:progressFor('lab'),rush:progressFor('rush'),weapons:arsenal})
}
function arsenal(){
  if(!u?.rush||!G.accessible(p,u,units))return
  enter('arsenal')
  return Arsenal.open({root,unit:u,exit:map,icon,soundBtn,progress:progressFor('arsenal'),
    lab:progressFor('lab'),save,practice:lab})
}
function progressFor(id){
  const unitsOfPlayer=p.practice??={}
  const data=unitsOfPlayer[u.id]??={}
  return data[id]??={}
}
function openPage(page,back){
  if(!window.ReaderData?.[u?.id]||!G.accessible(p,u,units))return
  const progress=progressFor('reader')
  if(page){
    progress.page=page
    if(!progress.saved?.includes(page))progress.original=false
  }
  enter('reader')
  return Reader.open({root,unit:u,exit:back?resume:map,icon,soundBtn,progress,save,back})
}
function inspect(i){
  if(i&&!G.state(p,u,i-1).clear)return toast('先通过上一关，再来挑战')
  idx=i
  const s=state(),a=stage(),boss=a.kind==='boss',n=errors(s)
  if(s.run)return resume()
  panel(`第 ${i+1} 关 · ${a.name}`,`<div class="intro"><div>${Fighters.draw(a.kind)}</div><section><h3>${a.enemy}</h3><p>${a.rule}</p></section></div>
    ${a.lesson?`<div class="lesson-preview"><b>本关要学会</b><p>${esc(a.lesson.goal)}</p>${btn('lesson:'+i+':0:intro',icon('book')+' 战前研读 · '+a.lesson.cards.length+' 张讲解卡 '+icon('right'),'blue fill')}</div>`:''}
    ${n?line('复活战 · '+n+' 道错题','每道错题必须连对两次。'+(s.pending?'完成即可领取胜利奖励。':'补完后请重打本关。')):line(a.questions.length+' 题 · '+(boss?'每项 ≥ 80%':'答对至少 '+Math.ceil(a.questions.length*.8)+' 题'),(boss&&a.variants?.length?'重打会换一套题。':'')+'每道错题都需要在复活战中连对两次。')}
    ${!s.clear&&G.gear[a.loot]?line('首次通关',G.gear[a.loot].name,'',relic(G.gear[a.loot].icon||'chest')):''}
    ${gold('resume',n?'进入复活战':'开始战斗')}`)
}
function resume(){
  if(!G.accessible(p,u,units)||!G.begin(p,u,idx))return
  const {until}=tickStudy()
  if(until&&!battle()?.feedback)return showBreak(until)
  enter('fight');save();drawBattle()
}
function lesson(i,j,back){
  const a=u.stages[i],cards=a.lesson.cards,c=cards[j]
  Sound.stopVoice()
  const base='lesson:'+i+':'
  const nav=n=>base+n+':'+back
  const done=back==='intro'?'stage:'+i:back==='battle'?'close':'train'
  const last=j===cards.length-1
  panel(a.name+' · 研读',`<div class="lesson-card">
    <div class="lesson-count">${relic('book')} <span>知识卡　${j+1} / ${cards.length}</span></div>
    <h3>${esc(c.title)}</h3>
    <div class="sample">${esc(c.example)}</div>
    ${c.audio?btn('sample:'+i+':'+j,icon('sound')+' 再听一次','blue'):''}
    <p>${esc(c.tip)}</p></div>
    <div class="lesson-dots">${cards.map((_,n)=>btn(nav(n),n+1,j===n?'current':'')).join('')}</div>
    <div class="lesson-move">${btn(j?nav(j-1):done,j?'上一张':'返回','ghost')}
    ${btn(last?done:nav(j+1),last?back==='intro'?'准备挑战':'完成研读':'下一张 '+icon('right'),'blue')}</div>`)
  if(c.audio)Sound.say(c.audio)
}
const dueNow=h=>h.fixed&&h.due&&h.due<=Date.now()
function dueCard(){
  const due=Object.values(p.history).filter(h=>h.uid===u.id&&dueNow(h))
  if(!due.length)return ''
  const h=due.find(h=>{const s=G.state(p,u,h.index);return !s.run&&!s.pending&&!errors(s)})
  return line('间隔复习 · '+due.length+' 题','遮住答案，看看今天能否独立做对。',h?btn('refresh:'+units.indexOf(u)+':'+h.index+':'+h.id,'复习','blue'):btn('mistakes','查看','blue'))
}
function studyDigest(){
  const data=p.practice?.[u.id]||{}, cards=window.ReaderData?.[u.id]?.pages
  const rating=data.reader?.rating||{}
  let html=''
  if(cards?.length){
    const redo=cards.find(c=>rating[c.page]==='retry')
    const goal=redo||cards.find(c=>rating[c.page]!=='yes')
    const n=cards.filter(c=>rating[c.page]==='yes').length
    html+=line('课文复述自评　'+n+' / '+cards.length,goal?(redo?'回看':'试读')+' P'+goal.page+' · '+esc(goal.title):'挑一页，换个人物再讲。',btn('reader:'+(goal?.page||cards[0].page),'去读','blue'))
  }
  if(!u.vocab?.length)return html
  const ledger=data.lab?.words||{},entries=u.vocab.map(([name,cn])=>({rec:ledger[name]||{},cn,name}))
  const n=k=>entries.filter(e=>e.rec[k]).length
  const weak=entries.find(({rec})=>rec.last&&!(rec.written&&rec.spoken&&rec.seen))
  const count=entries.filter(({rec})=>rec.seen&&rec.spoken&&rec.written).length
  const reviewed=entries.filter(e=>e.rec.voice==='录音回放自评').length
  const text=weak?'还要练「'+esc(weak.cn)+'」的'+[!weak.rec.seen?'认词':'',!weak.rec.spoken?'口语':'',!weak.rec.written?'拼写':''].filter(Boolean).join('、'):'试着只看情境，自己说，再默写。'
  return html+line('词汇三项通过　'+count+' / '+entries.length,
    '认 '+n('seen')+' · 读 '+n('spoken')+' · 写 '+n('written')+' · 线索挑战 '+n('challenge')+
    (reviewed?'<br>口语含录音自评 '+reviewed+' 项':'')+'<br>'+text,
    btn(weak?'lab:'+entries.indexOf(weak):'lab',weak?'补练':'去练','blue'))
}
function train(){
  if(u&&!G.accessible(p,u,units))return locked()
  if(!u){
    return panel('训练场',units.length?units.map((item,i)=>line(gradeName(item.grade)+item.term+' · '+item.subject,unitName(item.unit,item.subject)+'　'+esc(item.title),btn('study:'+i,'进入','blue'))).join(''):'即将开放')
  }
  const errs=u.stages.map((s,i)=>[s,i,errors(G.state(p,u,i))]).filter(x=>x[2])
  let identified=0,reviewed=0
  const report=u.skills.map(k=>{
    let right=0,seen=0
    for(let i=0;i<u.stages.length;i++){
      const score=G.state(p,u,i).performance?.[k]
      if(score){right+=score.right;seen+=score.seen;identified+=score.recognized||0;reviewed+=score.reviewed||0}
    }
    return `<div class="${!seen?'':right/seen>=.8?'mint':'amber'}"><b>${k}</b><strong>${seen?Math.floor(100*right/seen)+'%':'—'}</strong><small>${right} / ${seen}</small></div>`
  }).join('')
  panel('训练场 · '+unitName(u.unit,u.subject),`${errs.length?errs.map(([s,i,n])=>line(s.name+' · '+n+' 道待补','每道错题连续答对两次',btn('practice:'+i,'复活战','blue'))).join(''):'<p>当前单元没有待补错题。</p>'}
    ${dueCard()}
    ${activityBar()}
    ${studyDigest()}
    <h3>正式战正确率</h3><p>含重打和口语自评，不含复活战。</p><div class="report">${report}</div>
    ${identified+reviewed?`<p>本版口语记录　识别 ${identified} 次 · 自评或家长评价 ${reviewed} 次</p>`:''}
    ${u.vocab?.length?line('词汇点读',u.vocab.length+' 个词和短语 · 核心与拓展',btn('vocab','练习','blue'),relic('book')):''}
    ${u.guide?line('课文手册','阅读线索、语音和句型',btn('guide','查看','blue'),relic('tasks')):''}
    <h3>关卡回练</h3>
    ${u.stages.map((a,i)=>line(a.name+' · '+(a.kind==='boss'?'综合':a.questions[0].skill),'最佳 '+G.state(p,u,i).best+'% · '+a.questions.length+' 题<br>'+esc(a.lesson?.goal||''),`<div class="stack">${a.lesson?btn('lesson:'+i+':0:train','研读','blue'):''}${btn('practice:'+i,i&&!G.state(p,u,i-1).clear?icon('lock'):'前往','ghost')}</div>`)).join('')}`)
}
function mistakes(){
  const all=Object.values(p.history).sort((a,b)=>Number(a.fixed)-Number(b.fixed)||b.time-a.time)
  const rows=all.map(x=>{
    const k=units.findIndex(v=>v.id===x.uid),a=units[k]?.stages[x.index],q=a&&G.find(a,x.id)
    if(!q)return ''
    const last=x.last?`上次写的是　${esc([x.last].flat().join(' / '))}<br>`:''
    const when=x.fixed&&x.due?dueNow(x)?'今天复习':'下次复习 '+new Date(x.due).toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'}):''
    const note=`<details class="wrong-note"><summary>查看答案和思路</summary>${last}${esc(solution(q))}<br>${esc(q.note)}</details>`
    return line(`${q.skill} · ${esc(q.prompt)}`,`${gradeName(units[k].grade)}${units[k].subject} ${unitName(units[k].unit,units[k].subject)}　P${q.page}　错 ${x.times} 次${note}`,x.fixed?`<div class="stack"><small class="mint">${when||'已掌握'}</small>${btn('refresh:'+k+':'+x.index+':'+q.id,'再练','ghost')}</div>`:btn('review:'+k+':'+x.index,'去补练','blue'))
  }).join('')
  panel('错题本',rows||`<div class="center medal">${relic('book')}<h3>暂无错题</h3><p>每道错题都会记在这里，补练后保留掌握记录。</p></div>`)
}
const solution=q=>q.fields&&!q.sentences?q.fields.map(f=>f[0].replace('___',f[1])).join(' '):q.answer
function spellHint(word,input){
  if(input.toLowerCase()===word.toLowerCase())return '字母都对了，再看大小写。'
  let i=0
  while(i<word.length&&word[i]===input[i])i++
  if(input===word.slice(0,i)+word.slice(i+1))return `第 ${i+1} 个字母漏写了 ${word[i]}。`
  if(word===input.slice(0,i)+input.slice(i+1))return `第 ${i+1} 个位置多写了 ${input[i]}。`
  if(word.length===input.length&&input[i]===word[i+1]&&input[i+1]===word[i])return `第 ${i+1}、${i+2} 个字母写反了。`
  return `从第 ${i+1} 个字母开始，逐个比一比。`
}
function hp(name,v,max,enemy=false){
  return `<div class="health ${enemy?'enemy':''}"><div><b>${esc(name)}</b><small>${v} / ${max}</small></div><div class="hp"><i style="width:${100*v/max}%"></i></div></div>`
}
function scene(){
  const r=battle(),a=stage(),s=state(),f=r.feedback,boss=r.boss
  const weapon=u.rush&&window.Arsenal?.equipped(u,progressFor('lab'),progressFor('arsenal'))
  const hero=Fighters.draw('hero',p.skin)
  const broken=G.assessment(u,a,r).broken,done=f?.pass&&!errors(s)
  let status=r.revive?'复活战 · 剩余 '+errors(s)+' 题':boss?'阶段 '+Math.min(4,1+broken.length):r.ice?'冰封':r.burn?'灼烧':r.armor?'石甲 × '+r.armor:a.rule.split(' · ')[0]
  const icons=boss?u.skills.map(k=>`<span class="seal ${broken.includes(k)?'broken':''}">${k} ${r.score[k]?.right||0}</span>`).join(''):''
  return `<div class="combat ${a.kind} ${f?(f.ok?'strike':'hit'):''} ${f?.crit?'critical':''}">
  ${world()?.scene()||''}
  <div class="duel">${hp(p.name,r.hp,r.base.hp)}<i>VS</i>${hp(a.enemy,r.foe,r.max,true)}</div>
  <div class="actors">
    <div class="actor hero ${r.ice?'ice':r.burn?'burn':''}">${u.rush?Arsenal.wield(hero,weapon,u,progressFor('lab')):hero}</div>
    <div class="actor monster ${boss&&broken.length<4||r.armor?'bubble':''} ${done?'fallen':''}">${Fighters.draw(a.kind)}</div>
    <div class="inset"><small>${status}</small>${icons?'<div>'+icons+'</div>':''}${r.combo>1?`<strong>${r.combo} <i>连击</i></strong>`:''}</div>
    ${weapon?Arsenal.effect(weapon,f):''}
    ${f?`${weapon&&f.ok?'':'<div class="slash"></div>'}<div class="damage">${f.crit?'暴击 ':''}−${f.damage}</div>`:''}
  </div>
  </div>`
}
function skills(){
  const r=battle()
  return `<div class="skillbar"><div class="power">星能 ${[1,2,3].map(n=>`<i class="${r.charge>=n?'full':''}"></i>`).join('')}</div>${btn('skill:burst',icon('sword')+' 强袭','talent '+(r.skill==='burst'?'armed':''),r.skill||r.charge<2||r.revive?'disabled':'')}${btn('skill:guard',icon('shield')+' 格挡','talent '+(r.skill==='guard'?'armed':''),r.skill||r.charge<2?'disabled':'')}${ib('rules','info','战斗规则')}</div>`
}
function rules(){
  panel('战斗规则',line(stage().enemy,stage().rule)+line('每 3 连击必暴击','答对累积 1 格星能。消耗 2 格，在作答前发动一次技能，本题生效。')+line('强袭 · 伤害 ×1.8','强化本次命中。复活战按连对次数结算，无法强袭。')+line('格挡 · 减伤 65%','失误时减少血量损失，不改变正确率。')+line('掌握门槛','敌人的最后一点生命受保护。完成考核并补清错题才能通关，装备无法跳过考核。'))
}
function drawBattle(){
  const r=battle(),q=question(),f=r.feedback
  if(!shuffle.length&&(q.choices||q.parts)){
    const items=q.choices||q.parts
    shuffle=G.shuffled(items)
    if(q.parts&&shuffle.join(' ')===q.answer)shuffle.push(shuffle.shift())
  }
  const n=r.revive?'连对 '+(state().errors[q.id]??2)+'/2':(r.index+1)+' / '+r.order.length
  root.innerHTML=`<div class="arena${worldClass()}"><header class="bar">${ib('map','back','退出并保存')}<h2 class="grow">${stage().name}</h2><span class="progress">${n}</span>${soundBtn()}</header>
  ${scene()}${f?'':skills()}
  <section class="question" data-qid="${q.id}">
   <div class="qmeta">${q.skill} · ${r.revive?'复活战':q.type==='echo'?'口语挑战':q.audio?'听力挑战':q.skill==='读'?'阅读挑战':'书写挑战'}<span>课本 P${q.page}</span></div>
   ${f?feedback(f,q):task(q)}
  </section></div>`
  if(!f&&q.type==='order')reorder()
  // Play once on arrival. Answering, speaking or writing may start at any moment.
  if(!f&&q.audio&&!q.recall)hear(false,true)
}
const needsExpression=q=>q.type==='echo'||q.skill==='写'
function byParent(q){
  if(screen!=='fight'||!needsExpression(q)||question()!==q)return false
  const s=state(),feedback=s.run.feedback
  if(feedback){
    if(feedback.ok||!feedback.review)return false
    // Only negative attempts are reversible, and only while their feedback is the current round.
    const {run,performance,errors:prior,history}=feedback.review
    const key=[u.id,stage().id,q.id].join('/')
    s.run=run;s.errors=prior
    if(performance)s.performance=performance
    else delete s.performance
    if(history)p.history[key]=history
    else delete p.history[key]
  }
  const answer=q.type==='echo'?100:q.fields?q.fields.map(row=>row[1]):q.answer
  submit(answer,'家长确认通过')
}
function reviewQuestion(){
  if(screen!=='fight')return
  const q=question(),r=battle()
  if(!needsExpression(q)||r.feedback&&!r.feedback.review)return
  session++;Sound.stopVoice()
  if(mic.busy){mic.busy=null;refreshMic()}
  const tag=r.revive?'复活战':stage().name
  Guardian.request(tag+' · '+q.skill+' · P'+q.page+' · '+q.prompt,()=>battle()===r&&byParent(q))
}
function feedback(f,q){
  const wrong=q.fields?G.checkFields(q,f.value).flatMap((ok,i)=>ok?[]:[i+1]):[]
  return `<div class="response ${f.ok?'good':'bad'}" role="status">
    <h3>${icon(f.ok?'check':'close')} ${f.ok?f.crit?'暴击命中！':'命中！':'受击 · 已记入错题本'} ${f.effect} ${f.heal?' +'+f.heal+' HP':''}</h3>
    ${f.detail?`<small>${esc(f.detail)}</small>`:''}
    ${!f.ok&&q.type!=='echo'?`<small>${wrong.length?'检查第 '+wrong.join('、')+' 处 · ':''}你的答案　${esc(Array.isArray(f.value)?f.value.join(' / '):f.value)}</small>`:''}
    ${f.absorbed?`<small>结界吸收 ${f.absorbed} 点伤害 · 仍须完成考核</small>`:''}
    <div class="answer">${esc(solution(q))}</div>
    ${!f.ok&&q.type==='input'?`<strong class="amber">${esc(spellHint(q.answer,f.value))}</strong>`:''}
    <p>${esc(q.note)}</p>
    ${q.audio?btn('hear',icon('sound')+(q.recall?' 听参考表达':' 重听'),'ghost'):''}
    ${!f.ok&&stage().lesson?btn('lesson:'+idx+':0:battle',icon('book')+' 看本关讲解','ghost'):''}
    ${!f.ok&&window.ReaderData?.[u.id]?.pages.some(c=>c.page===q.page)?btn('reader:'+q.page+':return','回看课文 P'+q.page,'ghost'):''}
    ${!f.ok&&f.review?Guardian.button('battle'):''}
  </div>${gold('next',f.failed||f.pass?'查看战果':'下一回合')}`
}
function task(q){
  let body=`<h3>${esc(q.prompt)}</h3>`
  if(q.passage)body+=`<div class="passage">${q.reading?'<small>课文情节改写</small>':''}${esc(q.passage)}</div>`
  if(q.recall)body+='<div class="recall-cue">先自己说。提交后可以听示范，对照检查。</div>'
  else if(q.audio)body+=`${q.type==='echo'?'<div class="target">'+esc(q.audio)+'</div>':''}<div class="hear">${btn('hear',icon('sound')+' 再听一次','blue')+btn('slow','慢速','ghost')}</div>`
  if(q.type==='choice'){
    const pics=q.picture
    body+=`<div class="choices ${pics?'pics':shuffle.length===4?'four':''}">${shuffle.map((t,i)=>btn('answer:'+i,`<i>${'ABCD'[i]}</i>${pics?picture(t):esc(t)}`,'choice',`aria-label="选项 ${'ABCD'[i]}${pics?'':' '+esc(t)}"`)).join('')}</div>`
  }else if(q.type==='order'){
    body+=`<div id="work"></div>${gold('submit','确认出击')}`
  }else if(q.type==='echo'){
    body+='<div id="micro">'+voiceBox()+'</div>'
  }else{
    const input=(i,placeholder)=>`<input class="field" aria-label="第 ${i+1} 空" maxlength="80" autocomplete="off" autocapitalize="off" spellcheck="false" autocorrect="off" placeholder="${placeholder}">`
    const fields=q.fields?.map(([template],i)=>q.sentences?
      `<label class="sentence"><small>${esc(template)}</small>${input(i,'用提示词写出第 '+(i+1)+' 句')}</label>`:
      `<div class="phrase">${esc(template).replace('___',input(i,'…'))}</div>`).join('')
    const ink=q.type==='input'&&/^[a-z]+(?:[ -][a-z]+)*$/i.test(q.answer)&&u.subject==='英语'
    if(ink)body+=`<div class="write-path">${gold('handwrite',icon('pen')+' 整词手写')}${btn('keyboard','使用键盘','ghost')}</div>`
    body+=`<form id="writing" ${ink?'hidden':''}>${fields||input(0,'输入英文，注意大小写')}<button class="gold" type="submit"><i></i>确认出击<i></i></button></form>`
  }
  if(needsExpression(q))body+=Guardian.button('battle')
  return body
}
function reorder(){
  const q=question()
  $('#work').innerHTML=`<div class="pieces used ${q.rows?'rows':''}">${selection.length?selection.map((x,i)=>btn('remove:'+i,esc(shuffle[x]),'piece')).join(''):'依次点选，点上方词块可撤回'}</div>
    <div class="pieces ${q.rows?'rows':''}">${shuffle.map((v,i)=>btn('add:'+i,esc(v),'piece',selection.includes(i)?'disabled':'')).join('')}</div>`
}
function voiceBox(){
  if(mic.busy)return btn(mic.busy==='record'?'finish':'cancelMic',mic.busy==='record'?'停止录音':'识别中 · 点此取消','blue fill live')
  const rec=Sound.canRecognize()&&!mic.manual
  if(mic.played)return `${question().recall?`<div class="target">${esc(question().answer)}</div>${btn('hear',icon('sound')+' 听参考表达','ghost')}`:''}<p>意思说清楚、关键词能听懂就可以。</p><div class="hear">${btn('self:0','仍有错误','ghost')+btn('self:1','表达正确','blue')}</div>`
  return `${mic.msg?'<p class="amber">'+esc(mic.msg)+'</p>':''}
    ${mic.noMic?'<p>无法录音时，可以请家长听读后确认。</p>':''}
    ${mic.blob?btn('playback',icon('sound')+' 听录音并自评','blue fill'):''}
    ${rec?gold('speak',icon('mic')+' 语音评分'):btn('record',icon('mic')+(mic.blob?' 重新录音':' 录音跟读'),'blue fill')}
    <p>${rec?'读出关键意思即可。口音、停顿或漏掉小词都没关系。浏览器识别可能联网。':'录下你的回答，回放听听意思是否清楚。录音仅本题有效。'}</p>
    ${rec?btn('manual','改用录音回放自评','ghost'):Sound.canRecognize()?btn('auto','改用语音评分','ghost'):''}`
}
function refreshMic(){if($('#micro'))$('#micro').innerHTML=voiceBox()}
async function hear(slow,auto=false){
  if(mic.busy)return toast('请先结束录音或识别')
  const token=++session,el=$('.hear [data-act="'+(slow?'slow':'hear')+'"]')
  const q=question()
  document.querySelectorAll('.playing').forEach(e=>e.classList.remove('playing'))
  el?.classList.add('playing')
  const played=await Sound.say(q.audio,slow)
  if(token!==session)return
  el?.classList.remove('playing')
  // A browser may refuse sound before the first tap. The button remains available.
  if(!played&&!auto)toast('语音未能播放，请检查设备声音和语音包')
}
async function record(what){
  const token=++session
  document.querySelectorAll('.playing').forEach(e=>e.classList.remove('playing'))
  mic.busy=what;mic.msg='';refreshMic()
  try{
    if(what==='speak'){
      const {ok,score,text}=await Sound.recognize(question().answer)
      if(session!==token)return
      const pass=ok??score>=80
      if(!pass&&!mic.retry){
        mic.busy=null;mic.retry=true
        mic.msg='听成了「'+text+'」。这次不扣血，慢一点再读，或改用录音回放。'
        return refreshMic()
      }
      submit(pass?100:0,'识别匹配 '+score+' 分 · '+text)
    }else{
      const blob=await Sound.record()
      if(await Sound.silent?.(blob)){
        if(session===token){mic.busy=null;mic.msg='没有听清，靠近麦克风再读一次。这次不扣分。';refreshMic()}
        return
      }
      if(session===token){mic.blob=blob;mic.busy=null;refreshMic()}
    }
  }catch(e){
    if(session!==token)return
    mic.busy=null
    mic.msg=e.name==='AbortError'?'已暂停，请重新跟读。':e.message
    if(what==='record'&&e.name!=='AbortError')mic.noMic=true
    refreshMic()
  }
}
function submit(value,detail=''){
  const q=question(),s=state()
  // No penalties, XP or stars settle until Next. Keep just the values the wrong attempt can change.
  const review=needsExpression(q)&&!battle().feedback&&!G.judge(q,value)?
    JSON.parse(JSON.stringify({run:s.run,performance:s.performance,errors:s.errors,
      history:p.history[[u.id,stage().id,q.id].join('/')]})):null
  const f=G.answer(p,u,idx,value,detail)
  if(!f)return
  if(review)f.review=review
  stop();save();drawBattle()
  window.scrollTo(0,0)
  const fx=f.ok?f.crit?'crit':'attack':'hurt'
  Sound.fx(fx)
  if(f.effect.includes('碎')||f.effect==='破甲')Sound.fx('break')
  const token=session
  setTimeout(()=>{if(token===session)burst($(f.ok?'.monster':'.hero'),fx)},175)
}
function finish(){
  const s=state(),r=s.last
  enter('result')
  const n=errors(s),title=r.win?'远征胜利':r.failed?'挑战未通过':r.trained?'弱项已补齐':'进入复活战'
  const final=idx===u.stages.length-1,boss=stage().kind==='boss'&&!r.revive
  const next=r.win&&!final&&G.state(p,u,idx).clear
  const following=final&&r.win&&units.find(v=>v.requires?.includes(u.id)&&G.accessible(p,v,units))
  const report=boss?u.skills.map(k=>{
    const {right=0,seen=0}=r.score[k]||{},total=stage().questions.filter(q=>q.skill===k).length
    return `<div class="${right/total>=.8?'mint':'amber'}"><b>${k}</b><strong>${right}/${total}</strong><small>${right/total>=.8?'破盾':seen-right>total*.2?'需补练':'未完成'}</small></div>`
  }).join(''):''
  root.innerHTML=`<div class="summary"><div class="card center">
    ${relic(r.win?'trophy':r.failed?'book':'sword')}<h1>${title}</h1>
    <p>${stage().name} · ${r.revive?'复活战':'本关'}答对 ${r.right} / 作答 ${r.seen} ${!r.revive&&r.total>r.seen?' · 共 '+r.total+' 题':''}</p>
    ${report?'<div class="report">'+report+'</div>':''}
    ${r.win?`<h3>${currency()} +${r.coins}　${currency('xp')} +${r.xp}　${icon('star','lit')} +1</h3>
      <p>${rankName(p)} · ${p.stars} 星　${r.up?'升至 Lv.'+G.level(p):''}</p>
      ${r.loot?line('已解锁',G.gear[r.loot].name,btn('gear','查看','blue'),relic(G.gear[r.loot].icon||'chest')):''}
      ${following?`<p>已解锁 ${unitName(following.unit,following.subject)} · ${esc(following.title)}</p>${btn('direct:'+units.indexOf(following),'查看新地图','blue')}`:final?'<p>本单元已通关，后续单元以开放列表为准。</p>':''}`:
       `<p>${r.failed?(boss?'未破除全部护盾。':'本轮未满足通关条件。')+(r.stars?'段位 −1 星。':''):''}${n? n+' 道错题，每道须连对两次。':''}${s.pending?'完成复活战即可领取本关奖励。':'补练后必须重新挑战。'}</p>`}
    ${gold(next?'stage:'+(idx+1):r.win?'map':'resume',next?'挑战下一关':r.win?'返回地图':n?'进入复活战':'重新挑战')}
    ${btn('map','单元地图','ghost')+btn('home','远征大厅','ghost')}
  </div></div>`
  Sound.fx(r.win?'win':r.failed?'lose':'break')
  if(r.win)burst($('.card .relic'),'crit')
  if(r.up)setTimeout(()=>{if(screen==='result')Sound.fx('level')},1100)
}

function nextTurn(){
  const result=G.advance(p,u,idx)
  stop();save()
  if(result)return finish()
  drawBattle()
  window.scrollTo(0,0)
}
function writing(){
  const q=question()
  if(q.type==='order'){
    if(selection.length!==shuffle.length)return toast('请用完所有词块')
    submit(selection.map(i=>shuffle[i]).join(' '))
  }else{
    const fields=Array.from(document.querySelectorAll('.field'),e=>e.value.trim())
    if(fields.some(t=>!t))return toast('请填完所有空格')
    submit(q.fields?fields:fields[0])
  }
}
function locked(v=u){
  const prev=prerequisite(v)
  return panel(unitName(v.unit,v.subject)+' · '+esc(v.title),line('地图尚未解锁',lockLabel(v)+'，听说读写每项至少答对 4 / 5，错题还要逐题连对两次。')+
    (prev?gold('direct:'+units.indexOf(prev),'前往 '+unitName(prev.unit,prev.subject)):btn('close','知道了','blue')))
}
function act(action,el){
  const [a,x,y]=action.split(':'),i=Number(x)
  const f=p.filter
  if(!['audio','answer','submit','speak','finish','record','playback','hear','slow','next','self','word'].includes(a))Sound.fx('click')
  switch(a){
    case 'close':return close()
    case 'home':return home()
    case 'players':return players()
    case 'player':tickStudy();db.active=i;p=db.players[i];save();return home()
    case 'minutes':
      p.minutes=({10:15,15:20,20:25,25:10})[p.minutes||15]||15
      save();return settings()
    case 'rename':{
      const name=$('#name').value.trim()
      if(name&&name!==db.players[1-db.active].name){p.name=name;save();return home()}
      return toast('请填写不同的昵称')
    }
    case 'settings':return settings()
    case 'guardian':return Guardian.manage()
    case 'audio':
      db.enabled=!db.enabled;Sound.setEnabled(db.enabled);save()
      if(dialog.open){
        const hud=$('.wallet [data-act="audio"]')
        if(hud)hud.outerHTML=soundBtn()
        return settings()
      }
      el.outerHTML=soundBtn();return
    case 'grade':case 'subject':case 'unit':term=f.term||'上册';return picker(a)
    case 'setGrade':p.filter={grade:i};save();home();return picker('subject')
    case 'setSubject':p.filter={grade:f.grade,subject:x};term='上册';save();home();return picker('unit')
    case 'term':term=x;return picker('unit')
    case 'setUnit':f.unit=i;f.term=term;save();return home()
    case 'quick':setCourse(units.find(v=>G.accessible(p,v,units)));return map()
    case 'direct':if(!G.accessible(p,units[i],units))return locked(units[i]);setCourse(units[i]);return map()
    case 'locked':return locked()
    case 'start':
      if(!u){term=f.term||'上册';return picker('unit')}
      return map()
    case 'medals':case 'daily':return tasks(a)
    case 'claim':{
      const reward=G.claim(p,x,Number(y))
      if(reward){save();Sound.fx('level');toast('已领取 '+reward+' 金币')}
      home();return x==='season'?stats():tasks(x)
    }
    case 'stats':return stats()
    case 'board':return board()
    case 'gear':return gear()
    case 'wear':if(x in p.owned)p.equip[x]=!p.equip[x];save();return gear()
    case 'boost':{
      const cost=(1+p.owned[x])*60
      if(p.coins<cost)return toast('金币不足，通关或完成任务可获得金币')
      if(p.owned[x]<3){p.coins-=cost;p.owned[x]++;Sound.fx('level');save()}
      if(screen==='home')home()
      return gear()
    }
    case 'skin':{
      if(i&&!(Object.keys(G.gear).some(id=>G.gear[id].skin===i&&id in p.owned)))return toast('通关第 '+(i+3)+' 关解锁')
      p.skin=i;save();return gear()
    }
    case 'train':return train()
    case 'lesson':return lesson(i,Number(y),action.split(':')[3])
    case 'sample':return Sound.say(u.stages[i].lesson.cards[Number(y)].audio)
    case 'lab':return lab(u.vocab?.[i]?.[0])
    case 'arsenal':return arsenal()
    case 'reader':return openPage(i,y==='return')
    case 'keyboard':
      $('.write-path').hidden=true;$('#writing').hidden=false;$('.field').focus();return
    case 'handwrite':{
      const q=question()
      return Ink.open({word:q.answer,hint:q.prompt,onParent:()=>byParent(q),listen:u.vocab?.some(([s])=>s===q.answer),
        onResult:({value,mode})=>submit(value,mode==='ink'?'手写已确认':'键盘输入')})
    }
    case 'rush':
      if(!u?.rush||!G.accessible(p,u,units))return
      enter('rush')
      return Rush.open({root,unit:u,skin:p.skin,exit:map,icon,soundBtn,progress:progressFor('rush'),save,
        heroArt:Arsenal.wield(Fighters.draw('hero',p.skin),Arsenal.equipped(u,progressFor('lab'),progressFor('arsenal')),u,progressFor('lab'))})
    case 'lane':
      if(!window.LaneData?.[u?.id]||!G.accessible(p,u,units))return
      enter('lane')
      return Lane.open({root,unit:u,exit:map,icon,soundBtn,esc,progress:progressFor('lane'),save})
    case 'relay':
      if(!window.RelayData?.[u?.id]||!G.accessible(p,u,units))return
      enter('relay')
      return Relay.open({root,unit:u,exit:map,icon,soundBtn,esc,progress:progressFor('relay'),save})
    case 'market':
      if(!window.MarketData?.[u?.id]||!G.accessible(p,u,units))return
      enter('market')
      return Market.open({root,unit:u,exit:map,icon,soundBtn,esc,progress:progressFor('market'),save})
    case 'festival':
      if(!window.FestivalData?.[u?.id]||!G.accessible(p,u,units))return
      enter('festival')
      return Festival.open({root,unit:u,skin:p.skin,exit:map,icon,soundBtn,progress:progressFor('festival'),save})
    case 'study':
      if(!G.accessible(p,units[i],units))return toast('请先通关前置单元')
      setCourse(units[i]);home();return train()
    case 'guide':return panel('课文手册',u.guide.map(g=>line(esc(g[0]),esc(g[1]))).join('')+btn('train','返回训练场','ghost'))
    case 'vocab':return panel('词汇点读',u.vocab.map(([word,cn,extra],j)=>line(esc(word),esc(cn)+(extra?' · 拓展':''),btn('word:'+j,icon('sound'),'blue','aria-label="朗读 '+esc(word)+'"'))).join('')+btn('train','返回训练场','ghost'))
    case 'word':return Sound.say(u.vocab[i][0])
    case 'mistakes':return mistakes()
    case 'refresh':{
      const a=units[i],slot=Number(y),s=G.state(p,a,slot),id=action.split(':')[3]
      if(s.run||s.pending||errors(s))return toast('请先完成该关未结束的战斗')
      s.errors[id]=0
      p.history[[a.id,a.stages[slot].id,id].join('/')].fixed=false
      setCourse(a);map();idx=slot;return resume()
    }
    case 'review':setCourse(units[i]);map();return inspect(Number(y))
    case 'practice':if(i&&!G.state(p,u,i-1).clear)return toast('请先通关上一关')
      map();return inspect(i)
    case 'map':return map()
    case 'stage':return inspect(i)
    case 'resume':return resume()
    case 'rules':return rules()
    case 'skill':{
      const r=battle()
      if(r.charge>=2&&!r.skill){r.skill=x;r.charge-=2;save();$('.skillbar').outerHTML=skills();toast(x==='guard'?'本回合格挡，受伤减少 65%':'本回合强袭，伤害 ×1.8')}
      return
    }
    case 'add':if(!selection.includes(i))selection.push(i);return reorder()
    case 'remove':selection.splice(i,1);return reorder()
    case 'submit':return writing()
    case 'answer':
      return submit(shuffle[i])
    case 'hear':case 'slow':return hear(a==='slow')
    case 'manual':case 'auto':mic.manual=a==='manual';mic.msg='';return refreshMic()
    case 'record':case 'speak':return record(a)
    case 'cancelMic':return Sound.stopVoice()
    case 'finish':return Sound.finishRecord()
    case 'playback':{
      const token=++session
      return Sound.play(mic.blob).then(done=>{
        if(token!==session)return
        if(!done)return toast('无法播放，请重新录音')
        mic.played=true;refreshMic()
      })
    }
    case 'self':if(mic.played&&mic.blob)return submit(i*100,'录音自评'+' · '+(i?'跟读正确':'仍有错误'));return
    case 'next':return nextTurn()
  }
}
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='writing')writing()})
document.addEventListener('click',e=>{
  if(e.target.closest('[data-parent="battle"]'))return reviewQuestion()
  const el=e.target.closest('[data-act]')
  if(!el||el.disabled)return
  Sound.unlock()
  G.calendar(p)
  act(el.dataset.act,el)
})
db.players.forEach(v=>G.calendar(v))
if(!db.enabled)Sound.setEnabled(false)
// An explicit course link can open a map. A plain URL keeps the player's own selection.
const linked=units.find(v=>'#play='+v.id===location.hash)
if(linked){
  if(G.accessible(p,linked,units)){setCourse(linked);map()}
  else{home();locked(linked)}
  try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}
}else home()
})()
