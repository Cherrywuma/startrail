(() => {
'use strict'
const $=s=>document.querySelector(s), root=$('#game'), dialog=$('#panel')
const G=Game, units=window.COURSES, key='startrail.v1', grades=['一','二','三','四','五','六']
const subjects={'语文':'统编版','数学':'苏教版','英语':'译林版（江苏）'}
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
const unitName=(n,subject)=>n===9?'综合复习':subject==='英语'?'Unit '+n:'第'+(grades[n-1]||['七','八'][n-7]||n)+'单元'
// Mathematics and Chinese share one battle: learn, practise, and prove it.
const isMath=v=>!!window.MathData?.[v?.id],isChinese=v=>v?.subject==='语文'
const findUnit=f=>units.find(u=>u.grade===f.grade&&u.term===(f.term||'上册')&&u.subject===f.subject&&u.unit===f.unit)
let saved,blocked=false
try{saved=JSON.parse(localStorage.getItem(key))}catch{blocked=true}
let db=saved||{active:0,enabled:true,players:[G.player('玩家一'),G.player('玩家二')]}
let p=db.players[db.active],u=findUnit(p.filter),screen='home',timer,term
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
const tapMode={on:false}
function stop(){Sound.stopVoice()}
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
  if(name!=='quest')Sound.closeMic()
  Sound.battle(false)
}
const soundBtn=()=>ib('audio',db.enabled?'sound':'mute',db.enabled?'关闭音乐音效':'开启音乐音效')
const world=()=>({sky:window.SkyWorld,harbor:window.Harbor,aurora:window.Aurora})[u?.theme]
const worldClass=()=>(world()?u.theme==='sky'?' sky-world':' '+u.theme:'')+(u.tint?' tint-'+u.tint:'')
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
  const completed=u?Object.keys(G.quest(p,u.id).clear).length:0,totalStages=u?QuestData[u.id].stages.length+1:0
  const grade=f.grade||5, junior=grade===2, volume=f.term||'上册',old=volume==='下册'
  const book=units.filter(v=>v.grade===grade&&v.term===volume)
  const near=f.subject||(junior?'语文':'英语')
  const others=Object.keys(subjects).filter(s=>s!==near&&book.some(v=>v.subject===s))
  const links=book.filter(v=>v.subject===near&&v.unit<9).sort((a,b)=>a.unit-b.unit)
  const shortcut=links.map(item=>btn(item===units[0]?'quick':'direct:'+units.indexOf(item),
    unitName(item.unit,item.subject)+icon(G.accessible(p,item,units)?'right':'lock'),'quick jump-unit')).join('')
  const review=book.find(v=>v.subject===near&&v.unit===9)
  const swaps=others.map(s=>btn('near:'+s,'去'+s+icon('right'),'quick swap')).join('')+
    (junior?'':btn('volume:'+(old?'上册':'下册'),old?'回五上':'去五下'+icon('right'),'quick swap'))+
    (old?'<small class="old-book">旧课本预习</small>':'')
  const activities=junior?`<div class="chapter dictate workshop">
    ${btn('lantern:word',icon('book')+' 拼字点灯','quick review')}
    ${btn('lantern:share',icon('star')+' 平分星星','quick review')}
    </div>`:`
    <div class="chapter dictate"><button type="button" class="quick review" onclick="location.href='battle/'">${icon('sword')} 星痕觉醒</button><button type="button" class="quick review" onclick="location.href='dictation/'">${icon('sparkle')} 听写默写</button></div>`
  const select=(action,ic,t)=>btn(action,icon(ic)+`<span>${t}</span>`+icon('down'),'filter')
  const tabs=[['home','sword','远征'],['gear','armor','英雄'],['train','book','训练场'],['mistakes','tasks','错题本'],['board','trophy','排行榜']]
  const rail=(a,r,t,alert)=>btn(a,relic(r)+`<span>${t}</span>`+(alert?'<i class="alert"></i>':''),'railbtn')
  root.innerHTML=`<div class="lobby${junior?' junior':''}">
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
    <div class="chapter">${icon('sparkle')}<b>${u||!links.length?(junior?'二上 · '+near:'远征章节'):gradeName(links[0].grade)+links[0].subject+'直达'}</b><span></span>${u?`<small>${esc(u.title)} · ${completed}/${totalStages}</small>`:shortcut}${!u&&review?btn('direct:'+units.indexOf(review),icon('star')+' '+(old?'五下':junior?'二上':'')+near+'综合复习','quick review'):''}${u||junior?'</div><div class="swaps">':''}${swaps}</div>
    ${activities}
    ${grade===5&&!old&&near!=='英语'?`<div class="chapter dictate">${btn('focus',near==='数学'?'母题星塔 · 举一反三':'背写星塔 · 逐课验收','quick review')}</div>`:''}
    <div class="chapter dictate">
      ${btn('entrance','年级 / 科目 / 玩法','quick review')}
      ${btn('dictate','终极默写 · 错题怪','quick review')}
    </div>
    <div class="filters">${select('grade','grade',f.grade?gradeName(f.grade):'年级')}${select('subject','book',f.subject||'科目')}${select('unit','map',f.unit?unitName(f.unit,f.subject):'单元')}</div>
    ${missing?btn('unit','即将开放','closed'):u&&!open?btn('locked',icon('lock')+' '+lockLabel(u),'closed'):gold('start',(u&&completed?'继续远征':'开始远征'))}
  </section>
  <nav>${tabs.map(([a,r,t])=>btn(a,relic(r)+`<span>${t}</span>`+(a==='mistakes'&&openMisses().length?'<i class="alert"></i>':''),a==='home'?'active':'')).join('')}</nav>
  </div>`
}
function picker(kind){
  const f=p.filter
  if(!f.grade)kind='grade'
  else if(kind==='unit'&&!f.subject)kind='subject'
  const opt=(id,value,text,sub,on,exists)=>btn(`${id}:${value}`,`<strong>${text}</strong><small>${sub}</small>`,'option '+(on?'chosen ':'')+(exists?'ready':''),exists?'':'disabled')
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
    const terms=[...new Set(units.filter(x=>x.grade===f.grade&&x.subject===f.subject).map(x=>x.term))]
    panel(gradeName(f.grade)+f.subject+' · 选择单元',`${term==='下册'?'<p class="amber">五下按旧课本编写，用来预习。新课本出来后会再对齐。</p>':''}<div class="switcher">${terms.map(t=>btn('term:'+t,t,t===term?'on':'')).join('')}</div><div class="options">${Array.from({length:Math.max(8,...list.map(x=>x.unit))},(_,i)=>{
      const item=list.find(x=>x.unit===i+1)
      if(!item&&f.grade===2)return ''
      return opt('setUnit',i+1,unitName(i+1,f.subject),item?(G.accessible(p,item,units)?esc(item.title):lockLabel(item)):term==='下册'&&f.subject==='数学'&&(i===2||i===7)?i===2?'五上已经学过':'见综合复习':'即将开放',f.unit===i+1&&f.term===term,item)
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
  <p>胜利升 1 星，失败掉 1 星，最低 0 星。每 5 星晋级，王者可继续积星。练错题不计输赢。</p>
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
  }).join('')}<p>闯关掉落装备和皮肤，强化上限 +3。</p>`)
}
function lockText(id){
  const i=units[0]?.stages.findIndex(x=>x.loot===id)
  return `<small>${icon('lock')} ${i===4?'BOSS':'第 '+(i+1)*3+' 关'}</small>`
}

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
    line('学习间歇','累计练习到时，下个回合前休息 2 分钟。后台不计时。',btn('minutes',(p.minutes||15)+' 分钟','blue'))+
    line('切换玩家',esc(p.name),btn('players','选择','ghost'))+
    line('远征规则','轮到你时及时开口。每关三颗心，没及时说就掉一颗，掉完要重来。')+
    line('麦克风与隐私','手机只在本地判断有没有人在说话。不录音、不保存、不上传。它不判断发音是否准确。')+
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
  if(visible&&['quest','rush','lab','festival','lane','market','relay','lantern'].includes(screen)&&delta<breakLength){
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
    <p>放下手机，站起来走一走。${isChinese(u)?'闭上眼睛，把刚才学的课文讲给家人听。':isMath(u)?'看看身边哪些东西是长方形，哪些是三角形。':'试试不看屏幕，用英语说出一个节日、月份和食物。'}</p>
    <strong class="amber"></strong><p>已保留进度。休息时可以退出战斗，回到地图。</p>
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
  const start=event.target.closest('[data-act^="lantern:"],[data-lit=next],[data-rush=start],[data-lab=batch],[data-lab=hard],[data-lab^="pick:"],[data-act^="lab:"],[data-ar=practice],[data-ar^="word:"],[data-fw^="tab:"],[data-fw^="next:"],[data-fw=redo],[data-act^="quest:"],[data-act=redo],[data-qs=again],[data-qs=next],[data-act=festival],[data-act=lane],[data-lane=restart],[data-lane=next]')
  if(!start&&!event.target.closest('[data-act=relay],[data-rl=next],[data-rl=restart],[data-act=market],[data-mk=next],[data-mk=reset]'))return
  const clock=tickStudy();save()
  if(!clock.until)return
  event.preventDefault();event.stopPropagation()
  showBreak(clock.until)
},true)
function checkpointTime(){
  const value=tickStudy()
  if(!visible||!['quest','rush','lab','festival','lane','market','relay','lantern'].includes(screen))return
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

const questData=()=>QuestData[u.id]
function said(unit=u){
  const total=QuestData[unit.id].stages.reduce((n,s)=>n+s.lines.length,0)
  return [Object.keys(G.quest(p,unit.id).said).length,total]
}
function map(){
  if(!u||!G.accessible(p,u,units))return home()
  enter('map')
  const data=questData(),q=G.quest(p,u.id),n=data.stages.length+1
  let next=Array.from({length:n},(_,i)=>i).find(i=>!q.clear[i])
  if(next===undefined)next=n-1
  const points=Array.from({length:n},(_,i)=>[i===n-1?50:i%2?73:25,95-i*89/(n-1)])
  const route=points.map(([x,y],i)=>i?`Q ${points[i-1][0]} ${y} ${x} ${y}`:`M ${x} ${y}`).join(' ')
  const [a,b]=isMath(u)||data.review?[data.stages.filter((_,i)=>q.clear[i]).length,n-1]:said(),maths=isMath(u)
  root.innerHTML=`<div class="mapWrap long${worldClass()}">${world()?.map()||''}
    <header class="bar">${ib('home','back','返回大厅')}<div class="grow"><h2>${esc(u.realm)} <em>·</em> ${u.term==='下册'?'五下':u.grade===2?'二上':''}${unitName(u.unit,u.subject)}</h2><small>${esc(u.title)}　${maths?`真会了 ${a} / ${b} ${isChinese(u)?'课':'道母题'}`:data.review?`复习了 ${a} / ${b} 关`:`课文 ${a} / ${b} 句`}</small></div>${soundBtn()}${ib('train','book','训练场')}</header>
    <div class="land"><div class="trailwrap">
    <svg class="route" preserveAspectRatio="none" viewBox="0 0 100 100"><path d="${route}"/><path class="trail" d="${route}"/></svg>
    ${points.map(([x,y],i)=>{
      const s=data.stages[i],open=G.questOpen(p,u,i),stars=q.clear[i]||0,boss=!s
      return btn('stage:'+i,`<div class="stone">${!open?icon('lock'):stars?icon('check'):icon('sword')}</div>
      <span><b>${boss?'BOSS · 终章对决':esc(s.title)}</b><small>${boss?maths?isChinese(u)?'整单元大考':'全部母题大考':data.review?'八个单元一起考':'整单元综合对话':data.review&&!stars?esc(s.page):maths?stars?'真会了 '+'★'.repeat(stars):esc(s.tip):(data.review?esc(s.page):'P'+s.page)+' · '+(stars?'已通关 '+'★'.repeat(stars):s.lines.length+' 句')}</small></span>`,'node '+(x>60?'left ':'')+(!open?'locked':stars?'done':i===next?'now':'')+(boss?' boss':''),`style="left:${x}%;top:${y}%"`)
    }).join('')}</div></div>
    ${activityBar()}
    <div class="mapfoot">${btn('mistakes',relic('tasks')+'错题本','footbtn')}
    <div class="grow"><small>关卡进度　${Object.keys(q.clear).length} / ${n}</small>${gold('stage:'+next,Object.keys(q.clear).length===n?'再战首领':next===n-1?'挑战 BOSS':'挑战第 '+(next+1)+' 关')}</div>
    ${btn('gear',relic('armor')+'英雄','footbtn')}</div></div>`
  $('.node.now,.node.boss')&&($('.node.now')||$('.node.boss')).scrollIntoView({block:'center'})
}
function activityBar(){
  const entry=(act,icon,title,subtitle)=>btn(act,(act==='arsenal'?Arsenal.icon():relic(icon))+`<div><b>${title}</b><small>${subtitle}</small></div>`,'portal')
  return `<div class="portals">
    ${u.vocab?.length?entry('lab','tasks','单词营','认·读·造句'):''}
    ${u.rush?entry('rush','sword','疾风试炼','听说闪避'):''}
    ${window.FestivalData?.[u.id]?entry('festival','chest','节日工坊','拼故事·贺卡'):''}
    ${window.LaneData?.[u.id]?entry('lane','chest','六尺巷','推墙·协商'):''}
    ${window.RelayData?.[u.id]?entry('relay','chest','极光接力','听·踢·说'):''}
    ${window.MarketData?.[u.id]?entry('market','chest','星潮集市','询价·结账'):''}
    ${u.rush&&window.Arsenal?entry('arsenal','','武器库','掌握解锁'):''}
  </div>`
}
function lab(word){
  if(!u?.vocab?.length||!G.accessible(p,u,units))return
  enter('lab')
  return WordLab.open({root,unit:u,exit:map,word,icon,esc,soundBtn,save,
    progress:progressFor('lab'),rush:progressFor('rush'),weapons:arsenal,bank:questData().bank})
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
function inspect(i){
  const data=questData(),s=data.stages[i]
  if(!G.questOpen(p,u,i))return toast('先通过上一关，再来挑战')
  const q=G.quest(p,u.id)
  if(isChinese(u))return panel(s?esc(s.title):'BOSS · '+(u.unit===9?'全册大考':'单元大考'),`<div class="intro"><div>${Fighters.draw(s?['drake','mage','golem','griffin'][i%4]:'boss')}</div><section><h3>${s?esc(s.tip):u.unit===9?'全册综合挑战':'本单元每一课都会考到'}</h3><p>${s?'先看脉络图学方法，再练字词、读懂课文，最后读一段新文字。':'每一课的方法都要用上，没有提示。'}</p></section></div>
    ${line('慢慢想，不限时','先在课文里找线索，再选答案。')}
    ${line('做错了看讲解','找线索，想道理，看懂了再做一道同类题。')}
    ${line(s?'连续答对 3 题才通关':'错过的题要连对 2 次',s?'方法、课文、新文字各一题，没有提示。':'全部做对，才能打败 BOSS。')}
    ${q.clear[i]?`<p>最好成绩　${'★'.repeat(q.clear[i])}</p>`:''}
    ${gold('quest:'+i,'开始战斗')}${s?btn('teach:'+i+':map','只看讲解','ghost fill'):''}`)
  if(isMath(u))return panel(s?'母题 · '+esc(s.title):'BOSS · '+(u.unit===9?'全册大考':'母题大考'),`<div class="intro"><div>${Fighters.draw(s?['drake','mage','golem','griffin'][i%4]:'boss')}</div><section><h3>${s?esc(s.tip):u.unit===9?'全册综合挑战':'本单元母题全部上场'}</h3><p>${s?'先看图学母题，再自己做，然后举一反三。':'每道母题都换了新数字，没有提示。'}</p></section></div>
    ${line('慢慢想，不限时','每次的数字都不一样，背答案没有用。')}
    ${line('做错了看讲解','一步一步看图讲，看懂了再做一道同类题。')}
    ${line(s?'连续答对 3 题才通关':'错过的题要连对 2 次',s?'最后的验收没有提示，靠运气过不去。':'全部母题都做对，才能打败 BOSS。')}
    ${q.clear[i]?`<p>最好成绩　${'★'.repeat(q.clear[i])}</p>`:''}
    ${gold('quest:'+i,'开始战斗')}${s?btn('teach:'+i+':map','只看讲解','ghost fill'):''}`)
  panel(s?(data.review?s.page:'P'+s.page)+' · '+esc(s.title):'BOSS · 终章对决',`<div class="intro"><div>${Fighters.draw(s?['drake','mage','golem','griffin'][i%4]:'boss')}</div><section><h3>${s?data.review?'两个单元一起复习':'限时英语对话':data.review?'八个单元综合大考':'整单元综合对话'}</h3><p>${s&&data.review?esc(s.tip)+'。错过的单词和句子会先出现。':s?'本关单词　'+s.words.map(esc).join('、'):'听英文选中文，拼中文句子，再看着中文说英文。'}</p></section></div>
    ${line('自动开口','对方说完就轮到你，不用按按钮。单词 5 秒、句子 8 秒内要开口。')}
    ${line('三颗心','没及时说会掉一颗心，掉完就要重来。')}
    ${line('拖动人物','手指按住人物拖着走，躲开红圈，捡能量和金币。')}
    ${q.clear[i]?`<p>最好成绩　${'★'.repeat(q.clear[i])}</p>`:''}
    <p class="amber" id="mic-note" role="status"></p>
    ${gold('quest:'+i,'开始战斗')}${btn('questtap:'+i,'没有麦克风，改用点按','ghost fill')}`)
}
async function startQuest(i,only){
  if(!G.accessible(p,u,units)||!only&&!G.questOpen(p,u,i))return
  const {until}=tickStudy()
  if(until)return showBreak(until)
  if(!isMath(u)&&!tapMode.on){
    try{await Sound.openMic()}
    catch(err){const el=$('#mic-note');if(el)el.textContent=err.message+' 也可以改用点按。';else toast(err.message);return}
  }
  enter('quest');save()
  const weapon=u.rush&&window.Arsenal?.equipped(u,progressFor('lab'),progressFor('arsenal'))
  const hero=Fighters.draw('hero',p.skin)
  if(isMath(u))return Maths.open({root,unit:u,index:i,only,player:p,heroArt:hero,icon,esc,scene:world()?.scene()||'',theme:worldClass(),save,exit:map,
    done:next=>startQuest(Math.min(next,questData().stages.length))})
  Quest.open({root,unit:u,index:i,only,player:p,heroArt:u.rush&&window.Arsenal?Arsenal.wield(hero,weapon,u,progressFor('lab')):hero,
    icon,esc,scene:world()?.scene()||'',theme:worldClass(),save,toast,tap:tapMode,exit:map,
    done:(next,again)=>again?startQuest(0,again):startQuest(Math.min(next,questData().stages.length))})
}
// A picture lesson in a window: a new example of a key problem, or the very question that went wrong.
function teach(q,title,back){
  panel(title,'<div id="mx"></div>')
  Maths.explain($('#mx'),q,{ask:!!q.q,end:'我懂了',onEnd:()=>({train,mistakes}[back]||close)()})
}
const playerUnits=()=>units.filter(v=>!p.filter.grade||v.grade===p.filter.grade)
const openMisses=()=>playerUnits().flatMap(v=>Object.entries(G.quest(p,v.id).miss).filter(([,m])=>!m.fixed).map(([id,m])=>({unit:v,id,...m})))
function lesson(i,j,back){
  const a=u.stages[i],cards=a.lesson.cards,c=cards[j]
  Sound.stopVoice()
  const base='lesson:'+i+':'
  const nav=n=>base+n+':'+back
  const done='train'
  const last=j===cards.length-1
  panel(a.name+' · 研读',`<div class="lesson-card">
    <div class="lesson-count">${relic('book')} <span>知识卡　${j+1} / ${cards.length}</span></div>
    <h3>${esc(c.title)}</h3>
    <div class="sample">${esc(c.example)}</div>
    ${c.audio?btn('sample:'+i+':'+j,icon('sound')+' 再听一次','blue'):''}
    <p>${esc(c.tip)}</p></div>
    <div class="lesson-dots">${cards.map((_,n)=>btn(nav(n),n+1,j===n?'current':'')).join('')}</div>
    <div class="lesson-move">${btn(j?nav(j-1):done,j?'上一张':'返回','ghost')}
    ${btn(last?done:nav(j+1),last?'完成':'下一张 '+icon('right'),'blue')}</div>`)
  if(c.audio)Sound.say(c.audio)
}
function studyDigest(){
  if(!u.vocab?.length)return ''
  const ledger=progressFor('lab').words||{},entries=u.vocab.map(([name])=>ledger[name]||{})
  const count=entries.filter(r=>r.seen&&r.spoken).length
  return line('单词掌握　'+count+' / '+entries.length,'认出中文意思，再把单词和句子说出来。',btn('lab','去练','blue'))
}
function train(){
  if(u&&!G.accessible(p,u,units))return locked()
  if(!u){
    return panel('训练场',playerUnits().length?playerUnits().map(item=>line(gradeName(item.grade)+item.term+' · '+item.subject,unitName(item.unit,item.subject)+'　'+esc(item.title),btn('study:'+units.indexOf(item),'进入','blue'))).join(''):'即将开放')
  }
  const mine=openMisses().filter(m=>m.unit===u)
  if(isMath(u)){
    const list=questData().stages,won=G.quest(p,u.id).clear,ok=list.filter((_,i)=>won[i]).length
    return panel('训练场 · '+unitName(u.unit,u.subject),`${line('真会了　'+ok+' / '+list.length+(isChinese(u)?' 课':' 道母题'),'连续答对 3 道新题，才算真会。',btn('map','去闯关','blue'),relic('book'))}
      ${line('待练错题　'+mine.length,'做错的题都在这里，可以看讲解再练。',mine.length?btn('redo','马上练','blue'):'',relic('tasks'))}
      ${line('知识手册','本单元要记住的方法',btn('guide','查看','blue'),relic('tasks'))}
      <h3>${isChinese(u)?'课文讲解':'母题图解'}</h3>${list.map((s,i)=>line(esc(s.title)+(won[i]?' <small class="mint">真会了</small>':''),esc(s.tip),btn('teach:'+i+':train','看讲解','blue'))).join('')}`)
  }
  if(questData().review){
    const list=questData().stages,won=G.quest(p,u.id).clear
    return panel('训练场 · 综合复习',line('复习进度　'+list.filter((_,i)=>won[i]).length+' / '+list.length+' 关','每一关复习两个单元，最后全册大考。',btn('map','去闯关','blue'),relic('book'))+
      line('复习办法','怎么练最有用',btn('guide','查看','blue'),relic('tasks'))+'<h3>回到单元里练</h3>'+
      units.filter(v=>v.grade===u.grade&&v.subject===u.subject&&v.term===u.term&&v.unit<9).sort((a,b)=>a.unit-b.unit).map(v=>line(unitName(v.unit,v.subject)+'　'+esc(v.title),'待练错题 '+openMisses().filter(m=>m.unit===v).length,btn('direct:'+units.indexOf(v),'前往','blue'))).join(''))
  }
  const [a,b]=said(),q=G.quest(p,u.id)
  panel('训练场 · '+unitName(u.unit,u.subject),`${line('课文完成度　'+a+' / '+b+' 句',a===b?'整个单元的句子都亲口说过了。':'每关打两遍，两边的台词都会轮到你。',btn('map','去闯关','blue'),relic('book'))}
    ${line('待练错题　'+mine.length,'没及时说的句子和翻错的题都在这里。',mine.length?btn('redo','马上练','blue'):'',relic('tasks'))}
    ${studyDigest()}
    ${activityBar()}
    ${u.vocab?.length?line('词汇点读',u.vocab.length+' 个词和短语',btn('vocab','听读音','blue'),relic('book')):''}
    ${u.guide?line('课文手册','语音和句型',btn('guide','查看','blue'),relic('tasks')):''}
    <h3>知识卡</h3>
    ${u.stages.filter(s=>s.lesson).map(s=>line(s.name,esc(s.lesson.goal||''),btn('lesson:'+u.stages.indexOf(s)+':0:train','看看','blue'))).join('')}`)
}
function mistakes(){
  const all=playerUnits().flatMap(v=>Object.entries(G.quest(p,v.id).miss).map(([id,m])=>({unit:v,id,...m}))).sort((a,b)=>Number(!!a.fixed)-Number(!!b.fixed)||b.time-a.time)
  const left=u&&openMisses().filter(m=>m.unit===u).length
  const rows=all.slice(0,60).map(m=>{
    const maths=isMath(m.unit),d=(maths?Maths:Quest).describe(m.unit,m.id,m)
    return d?line(d.type+' · '+esc(d.title),(maths?d.answer:esc(d.answer))+'<br>'+gradeName(m.unit.grade)+m.unit.term+' '+m.unit.subject+' '+unitName(m.unit.unit,m.unit.subject)+'　错过 '+m.times+' 次',`<small class="${m.fixed?'mint':'amber'}">${m.fixed?'已掌握':'待练'}</small>${maths?btn('relearn:'+m.unit.id+':'+m.id,'看讲解','blue'):''}`):''
  }).join('')
  panel('错题本',(left?gold('redo','练本单元 '+Math.min(12,left)+' 题'):all.some(m=>!m.fixed)?'<p>选好对应单元，就能在这里直接练错题。</p>':'')+
    (rows||`<div class="center medal">${relic('book')}<h3>暂无错题</h3><p>没及时说的句子、翻错、算错和没读懂的题会记在这里。</p></div>`))
}
function redo(){
  const list=openMisses().filter(m=>m.unit===u).sort((a,b)=>b.times-a.times).slice(0,12).map(m=>m.id)
  return list.length?startQuest(0,list):toast('这个单元没有待练的错题')
}
function locked(v=u){
  const prev=prerequisite(v)
  return panel(unitName(v.unit,v.subject)+' · '+esc(v.title),line('地图尚未解锁',lockLabel(v))+
    (prev?gold('direct:'+units.indexOf(prev),'前往 '+unitName(prev.unit,prev.subject)):btn('close','知道了','blue')))
}
function act(action,el){
  const [a,x,y]=action.split(':'),i=Number(x)
  const f=p.filter
  if(!['audio','word','quest'].includes(a))Sound.fx('click')
  switch(a){
    case 'close':return close()
    case 'home':return home()
    case 'focus':location.href='focus/?s='+(f.subject==='数学'?'math':'zh');return
    case 'entrance':return TrailEntry.open(chooseClassic)
    case 'dictate':return window.StarTrailUpgrade.openMenu(f.grade===2?2:5)
    case 'players':return players()
    case 'player':tickStudy();db.active=i;p=db.players[i];save();home();return TrailEntry.open(chooseClassic)
    case 'minutes':
      p.minutes=({10:15,15:20,20:25,25:10})[p.minutes||15]||15
      save();return settings()
    case 'rename':{
      const name=$('#name').value.trim()
      if(name&&name!==db.players[1-db.active].name){p.name=name;save();return home()}
      return toast('请填写不同的昵称')
    }
    case 'settings':return settings()
    case 'audio':
      db.enabled=!db.enabled;Sound.setEnabled(db.enabled);save()
      if(dialog.open){
        const hud=$('.wallet [data-act="audio"]')
        if(hud)hud.outerHTML=soundBtn()
        return settings()
      }
      el.outerHTML=soundBtn();return
    case 'lantern':{
      if(f.grade!==2)return
      enter('lantern')
      const progress=p.lantern??={}
      return Lantern.open({root,mode:x,progress,save,icon,exit:home})
    }
    case 'near':p.filter={grade:f.grade||5,subject:x,term:f.term||'上册'};save();return home()
    case 'volume':p.filter={grade:f.grade||5,subject:f.subject||'英语',term:x};save();return home()
    case 'grade':case 'subject':case 'unit':term=f.term||'上册';return picker(a)
    case 'setGrade':p.filter={grade:i};save();home();return picker('subject')
    case 'setSubject':p.filter={grade:f.grade,subject:x,term:f.term||'上册'};term=p.filter.term;save();home();return picker('unit')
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
      if(i&&!(Object.keys(G.gear).some(id=>G.gear[id].skin===i&&id in p.owned)))return toast('通关'+(i===2?' BOSS ':'第 12 关')+'后解锁')
      p.skin=i;save();return gear()
    }
    case 'train':return train()
    case 'lesson':return lesson(i,Number(y),action.split(':')[3])
    case 'sample':return Sound.say(u.stages[i].lesson.cards[Number(y)].audio)
    case 'lab':return lab(u.vocab?.[i]?.[0])
    case 'arsenal':return arsenal()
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
    case 'teach':return teach(Maths.example(u,i),esc(questData().stages[i].title),y)
    case 'relearn':{
      const v=units.find(v=>v.id===x),at=v&&Maths.parse(y)
      return at&&teach(Maths.build(v,at.m,at.k,G.quest(p,x).miss[y]?.seed),'这样想',"mistakes")
    }
    case 'guide':return panel(isMath(u)?'知识手册':'课文手册',u.guide.map(g=>line(esc(g[0]),esc(g[1]))).join('')+btn('train','返回训练场','ghost'))
    case 'vocab':return panel('词汇点读',u.vocab.map(([word,cn,extra],j)=>line(esc(word),esc(cn)+(extra?' · 拓展':''),btn('word:'+j,icon('sound'),'blue','aria-label="朗读 '+esc(word)+'"'))).join('')+btn('train','返回训练场','ghost'))
    case 'word':return Sound.say(u.vocab[i][0])
    case 'mistakes':return mistakes()
    case 'map':return map()
    case 'stage':return inspect(i)
    case 'quest':tapMode.on=false;return startQuest(i)
    case 'questtap':tapMode.on=true;return startQuest(i)
    case 'redo':return redo()
  }
}
document.addEventListener('submit',e=>e.preventDefault())
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]')
  if(!el||el.disabled)return
  Sound.unlock()
  G.calendar(p)
  act(el.dataset.act,el)
})
db.players.forEach(v=>G.calendar(v))
if(!db.enabled)Sound.setEnabled(false)
function chooseClassic(grade,subject){
  if(!units.some(v=>v.grade===grade&&v.subject===subject))return
  if(p.filter.grade!==grade||p.filter.subject!==subject)
    p.filter={grade,subject,term:'上册'}
  home()
}
const classic=/^#classic\/(2|5)\/(zh|math|en)$/.exec(location.hash)
// An explicit course link can open a map. A plain URL keeps the player's own selection.
const linked=units.find(v=>'#play='+v.id===location.hash)
if(linked){
  if(G.accessible(p,linked,units)){setCourse(linked);map()}
  else{home();locked(linked)}
  try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}
}else if(classic&&TrailEntry.choices(classic[1],classic[2]).some(r=>r[0]==='classic')){
  chooseClassic(+classic[1],TrailEntry.subjects[classic[2]])
  history.replaceState(history.state,'',location.pathname+location.search)
}else{
  home()
  TrailEntry.open(chooseClassic)
}
})()
