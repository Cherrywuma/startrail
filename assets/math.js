// Mathematics and Chinese battle. No countdown: thinking takes as long as it takes.
// A stage teaches one key problem with pictures, then the key problem and its three variations with new numbers.
// It clears only after three right answers in a row without help. A wrong answer opens the picture explanation.
(() => {
'use strict'
const phases={learn:'看图学母题',try:'母题试练',grow:'举一反三',test:'真会验收',boss:'母题大考',redo:'错题再战'}
const chinese={learn:'看图学方法',try:'方法试练',grow:'举一反三',test:'真会验收',boss:'单元大考',redo:'错题再战'}
const kinds=['drake','mage','golem','griffin'],GATE=3
const id=(m,k)=>'m'+m+'k'+k,parse=s=>{const r=/^m(\d+)k([0-3])$/.exec(s);return r&&{m:+r[1],k:+r[2]}}
const newSeed=()=>Math.floor(Math.random()*4294967296)
function build(u,m,k,seed=newSeed()){MathKit.seed(seed);return {...MathData[u.id][m].make(k),m,k,seed}}
const example=(u,i)=>MathData[u.id][i].learn?.()||build(u,i,0)
const answerText=q=>q.type==='num'?q.ans+(q.unit||''):q.type==='frac'?MathKit.F(...q.ans.split('/').map(Number)):q.type==='order'?q.ans.replaceAll('|',q.poem?'':' → '):q.type==='multi'?q.ans.replaceAll(',','、'):q.type==='tap'||q.pics?'看图':q.ans
// Review questions carry the lesson they came from.
const isReview=u=>u.unit===9,source=q=>{const v=q.from&&window.COURSES.find(v=>v.id===q.from.u);return v?`第${'一二三四五六七八'[v.unit-1]}单元 · ${MathData[v.id][q.from.m].title}`:''}
function weakLessons(u,p){
  const out=new Set()
  for(const v of window.COURSES)if(v.grade===u.grade&&v.subject===u.subject&&v.term===u.term&&!isReview(v)&&MathData[v.id])for(const [key,r] of Object.entries(Game.quest(p,v.id).miss)){const at=parse(key);if(!r.fixed&&at)out.add(v.id+':'+at.m)}
  return out
}
function describe(u,key,rec){
  const at=parse(key),s=at&&MathData[u.id]?.[at.m]
  if(!s)return null
  const q=rec?.seed===undefined?null:build(u,at.m,at.k,rec.seed)
  return {type:u.subject==='语文'?['方法','字词','读懂','迁移'][at.k]:at.k?'变式':'母题',title:s.title,answer:q?q.q+(answerText(q)==='看图'?'':'　答案 '+answerText(q)):s.tip}
}
// Picture and words, one step at a time. Used in battle, in the training ground and in the book of mistakes.
function explain(box,q,{end='我懂了',onEnd,head='',ask=true}={}){
  let n=0
  const draw=()=>{
    const [text,own]=q.steps[n],last=n===q.steps.length-1
    const pics=[q.pic,...q.steps.slice(0,n+1).map(s=>s[1])].filter(Boolean),picture=own||pics[pics.length-1]||''
    box.innerHTML=`<div class="mx">${head}${ask?`<p class="mx-ask">${q.q}</p>`:''}<div class="mx-pic">${picture}</div>
      <div class="mx-say"><i>${n+1}</i><p>${text}</p></div>
      <div class="mx-nav"><button type="button" class="ghost" data-mx="-1" ${n?'':'disabled'}>上一步</button>
      <span class="mx-dots">${q.steps.map((_,i)=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>
      <button type="button" class="${last?'gold':'blue'}" data-mx="1">${last?end:'下一步'}</button></div></div>`
    box.scrollTop=0
  }
  box.onclick=e=>{
    const b=e.target.closest('[data-mx]')
    if(!b||b.disabled)return
    Sound.fx('click')
    if(n+Number(b.dataset.mx)>=q.steps.length){box.onclick=null;return onEnd?.()}
    n+=Number(b.dataset.mx);draw()
  }
  draw()
}
function plan(u,index,only,miss){
  const list=MathData[u.id],t=(m,k,phase)=>({m,k,phase,need:1})
  if(only)return only.map(parse).filter(Boolean).map(x=>t(x.m,x.k,'redo'))
  if(index===list.length&&isReview(u)){
    // The final paper: every field two or three times, method first, then new shapes of it.
    const rounds=Math.ceil(12/list.length)
    return Game.shuffled(Array.from({length:rounds},(_,r)=>list.map((_,m)=>t(m,r?1+Math.floor(Math.random()*3):0,'boss'))).flat())
  }
  if(index===list.length){
    const weak=Object.keys(miss).filter(x=>!miss[x].fixed).map(parse).filter(x=>x&&list[x.m]).slice(0,3)
    // A short unit still gets six questions: its lessons come back in another shape.
    const order=Game.shuffled(list.map((_,m)=>m)),turn=Math.floor(Math.random()*3)
    const extra=Array.from({length:Math.max(3,6-list.length)},(_,n)=>({m:order[n%order.length],k:1+(turn+n%order.length+Math.floor(n/order.length))%3}))
    return [...Game.shuffled(list.map((_,m)=>t(m,0,'boss'))),...(weak.length?weak:extra).map(x=>t(x.m,x.k,'boss'))]
  }
  return [t(index,0,'try'),t(index,1,'grow'),t(index,2,'grow'),t(index,3,'grow'),{...t(index,0,'test'),need:GATE}]
}
function open({root,unit:u,index,only,player:p,heroArt,exit,done,icon,esc,scene,theme,save}){
  const list=MathData[u.id],prog=Game.quest(p,u.id),boss=!only&&index===list.length,tasks=plan(u,index,only,prog.miss)
  if(!tasks.length)return exit()
  const zh=u.subject==='语文',names=isReview(u)?{...(zh?chinese:phases),boss:'全册大考'}:zh?chinese:phases
  const kind=boss?'boss':kinds[(index||0)%4],lesson=!boss&&!only,reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
  const ctl=new AbortController(),opts={signal:ctl.signal},total=tasks.reduce((n,t)=>n+t.need,0)
  let at=0,streak=0,combo=0,hurts=0,asked=0,right=0,coins=0,phase='',q=null,entry='',locked=true,over=false,x=.22,y=.66,drag=null,recent=[],used=new Set(),loot=[]
  const review=isReview(u),weak=review?weakLessons(u,p):new Set()
  const $=s=>root.querySelector(s),btn=(a,body,cl='blue',attr='')=>`<button type="button" data-qs="${a}" class="${cl}" ${attr}>${body}</button>`
  root.innerHTML=`<div class="arena qs mq${theme}">
    <header class="bar">${btn('exit',icon('back'),'iconbtn','aria-label="返回地图"')}<h2 class="grow">${only?'错题再战':boss?'终章对决':esc(list[index].title)}</h2><b class="mq-gate" role="status"></b></header>
    <div class="qs-progress"><i></i><b></b></div>
    <div class="combat qs-field ${kind}">${scene||''}
      <div class="qs-foe"><meter min="0" max="100" value="100" aria-label="敌人生命"></meter><div class="actor monster">${Fighters.draw(kind)}</div></div>
      <div class="qs-hero" role="img" aria-label="我的英雄，按住可以拖动"><div class="qs-body">${heroArt}</div></div>
      <div class="qs-combo"></div><div class="qs-shout" role="status"></div><div class="qs-coins"></div></div>
    <section class="qs-panel mq-panel"></section><div class="qs-layer" hidden></div></div>`
  const field=$('.qs-field'),hero=$('.qs-hero'),foe=$('.qs-foe'),panel=$('.qs-panel'),layer=$('.qs-layer')
  Sound.battle(true)
  const wait=ms=>new Promise(go=>setTimeout(go,reduced?Math.min(ms,60):zh?ms*.5:ms))
  const place=()=>{hero.style.left=x*100+'%';hero.style.top=y*100+'%'}
  function hud(){
    const t=tasks[at],before=tasks.slice(0,at).reduce((n,s)=>n+(s.base??s.need),0),d=t?before+Math.max(0,Math.min(t.base??t.need,streak-(t.need-(t.base??t.need)))):total
    $('.qs-progress i').style.width=100*d/total+'%';$('.qs-progress b').textContent=names[phase]||''
    foe.querySelector('meter').value=100*(1-d/total)
    $('.qs-combo').textContent=combo>1?combo+' 连击':'';$('.qs-coins').textContent=coins?'金币 +'+coins:''
    $('.mq-gate').textContent=phase!=='learn'&&t?.need>1?`连对 ${streak} / ${t.need}`:''
  }
  function shout(text,cl=''){const el=$('.qs-shout');el.className='qs-shout '+cl;el.textContent=text;void el.offsetWidth;el.classList.add('show')}
  function pulse(el,cl,ms=460){el.classList.remove(cl);void el.offsetWidth;el.classList.add(cl);setTimeout(()=>el.classList.remove(cl),ms)}
  // The hero can be dragged at any time to pick up what the monster drops.
  hero.addEventListener('pointerdown',e=>{e.preventDefault();hero.setPointerCapture(e.pointerId);drag=e.pointerId;hero.classList.add('held')},opts)
  hero.addEventListener('pointermove',e=>{
    if(drag!==e.pointerId)return
    const b=field.getBoundingClientRect();x=Math.max(.1,Math.min(.9,(e.clientX-b.left)/b.width));y=Math.max(.3,Math.min(.8,(e.clientY-b.top)/b.height));place()
    loot=loot.filter(l=>{if(Math.hypot((l.x-x)*b.width,(l.y-y)*b.height)>42)return true;l.el.remove();coins++;Sound.fx('click');hud();return false})
  },opts)
  for(const n of ['pointerup','pointercancel','lostpointercapture'])hero.addEventListener(n,()=>{drag=null;hero.classList.remove('held')},opts)
  function drop(){if(loot.length>3)return;const l={x:.15+Math.random()*.5,y:.4+Math.random()*.38,el:document.createElement('i')};l.el.className='qs-coin';l.el.style.left=l.x*100+'%';l.el.style.top=l.y*100+'%';field.append(l.el);loot.push(l)}
  async function strike(){
    const hits=combo>4?4:combo>2?3:2,b=field.getBoundingClientRect(),m=foe.getBoundingClientRect()
    const mx=m.left+m.width*.3-b.left-x*b.width,my=m.top+m.height*.6-b.top-y*b.height
    if(!reduced)hero.querySelector('.qs-body').animate([{transform:'none'},{transform:`translate(${mx*.86}px,${my*.86}px) rotate(9deg)`,offset:.35},{transform:`translate(${mx*.86}px,${my*.86}px) rotate(-6deg)`,offset:.72},{transform:'none'}],{duration:zh?240+hits*65:360+hits*110,easing:'ease-in-out'})
    await wait(170)
    for(let n=0;n<hits&&!over;n++){const c=document.createElement('i');c.className='qs-cut c'+n%3+(hits>3?' ult':'');foe.append(c);setTimeout(()=>c.remove(),420);pulse(foe,'shaken',300);window.burst?.(foe,hits>3?'crit':'attack');if(!n||n===hits-1)Sound.fx(n?'crit':'attack');await wait(105)}
    drop()
  }

  // ---- questions ----
  function ask(){
    if(u.grade===2)Sound.stopVoice()
    const t=tasks[at]
    if(!t)return finish()
    if(t.phase!==phase){phase=t.phase;shout(names[phase],'phase');recent=[]}
    // The gate asks the key problem, a variation, then the key problem again.
    // In Chinese it asks the method, then words or the text, then a passage never seen before.
    const k=phase!=='test'?t.k:zh?[0,1+Math.floor(Math.random()*2),3][streak%3]:streak%2===1?1+Math.floor(Math.random()*3):t.k
    const face=()=>q.q+q.pic+q.ans
    // In the review, two questions in three go to lessons that still have open mistakes.
    const chase=weak.size&&Math.random()<.67?120:0
    for(let n=-chase;n<40;n++){q=build(u,t.m,k);if(n<0?q.from&&weak.has(q.from.u+':'+q.from.m)&&!used.has(face()):n<26?!used.has(face()):!recent.includes(face()))break}
    used.add(face());recent=[...recent,face()].slice(-3);entry=q.type==='multi'||q.type==='order'?[]:'';locked=false
    const free=phase==='try'||phase==='grow'||phase==='redo'
    const rule=phase==='test'?`<small class="mq-rule">连续答对 ${t.need} 题才算真会，这里没有提示</small>`:t.need>1?`<small class="mq-rule">同类题连续答对 ${t.need} 题就过</small>`:''
    // Do not pronounce the target character in pronunciation and spelling drills.
    const read=u.grade===2&&window.speechSynthesis&&(!zh||(q.from?.k??k)!==1)
    panel.innerHTML=`${rule}<h3 class="mq-q">${review?`<small>${esc(source(q))}</small>`:boss?`<small>${esc(list[t.m].title)}</small>`:''}${read?btn('read',icon('sound')+'听题','mq-listen'):''}${q.q}</h3>${q.pic?`<div class="mq-board">${q.pic}</div>`:''}<div class="mq-answer">${input()}</div>
      ${free?btn('hint','不会？先看讲解','ghost small'):''}`
    panel.scrollTop=0;hud()
  }
  const drawFrac=()=>{const [a,b]=entry.split('/');return b===undefined?a||'？':`<span class="fr"><i>${a}</i><i>${b||'？'}</i></span>`}
  function input(){
    if(q.type==='frac')return `<div class="mq-line"><output class="mq-num" aria-label="你的答案">？</output><b>${q.unit||''}</b></div>
      <div class="mq-keys">${[1,2,3,4,5,'del',6,7,8,9,0,'/'].map(v=>btn('key:'+v,v==='del'?'删':v==='/'?'分数线':v,v==='/'?'ghost bar-key':'ghost',v==='del'?'aria-label="删除"':v==='/'?'aria-label="分数线，先写分子，再写分母"':'')).join('')}</div><p class="mq-tip">先按分子，再按“分数线”，最后按分母</p>${btn('send','出招！','gold')}`
    if(q.type==='num')return `<div class="mq-line"><output class="mq-num" aria-label="你的答案">？</output><b>${q.unit||''}</b></div>
      <div class="mq-keys">${[1,2,3,4,5,'del',6,7,8,9,0,'.'].map(v=>btn('key:'+v,v==='del'?'删':v,'ghost',v==='del'?'aria-label="删除"':'')).join('')}</div>${btn('send','出招！','gold')}`
    if(q.type==='multi')return `<div class="mq-chips ${q.options.some(o=>o.length>4&&!o.includes('<'))?'long':''}">${q.options.map((o,i)=>btn('chip:'+i,o,'choice','aria-pressed="false"')).join('')}</div>${btn('send','选好了，出招！','gold')}`
    if(q.type==='order')return `<div class="mq-slots ${q.poem?'poem':''}" role="status"><i>按顺序点下面的${q.poem?'字':'卡片'}，再点一次可以拿回来</i></div><div class="mq-chips ${q.poem?'poem':'long'}">${q.options.map((o,i)=>btn('chip:'+i,o,'choice','aria-pressed="false"')).join('')}</div>${btn('send','排好了，出招！','gold','disabled')}`
    if(q.type==='tap')return `<p class="mq-tip">在上面的方格纸上点一个交叉点</p>${btn('send','就是这里，出招！','gold','disabled')}`
    return `<div class="qs-options ${q.pics?'pics':''} ${!q.pics&&q.options.every(o=>o.replace(/<[^>]+>/g,'').length<9)?'two':''}">${q.options.map((o,i)=>btn('pick:'+i,o,'choice',q.pics?`aria-label="图形 ${i+1}"`:'')).join('')}</div>`
  }
  function type(v){
    if(locked||q?.type!=='num'&&q?.type!=='frac')return
    if(q.type==='frac'){
      if(v==='.')return
      if(v==='del')entry=entry.slice(0,-1)
      else if(v==='/'){if(entry&&!entry.includes('/'))entry+='/'}
      else if((entry.split('/').pop()||'').length<4&&!(v==='0'&&/(^|\/)$/.test(entry)))entry+=v
      Sound.fx('click');$('.mq-num').innerHTML=drawFrac();return
    }
    if(v==='del')entry=entry.slice(0,-1)
    else if(entry.length<9&&!(v==='.'&&entry.includes('.')))entry=(v==='.'&&!entry?'0':entry==='0'&&v!=='.'?'':entry)+v
    Sound.fx('click');$('.mq-num').textContent=entry||'？'
  }
  panel.addEventListener('click',e=>{
    const svg=e.target.closest('.mq-board svg')
    if(!svg||locked||q?.type!=='tap')return
    // Short screens can letterbox a 320-wide grid. Use its actual image transform.
    const matrix=svg.getScreenCTM()
    if(!matrix)return
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse())
    const gx=Math.round((pt.x-10)/25),gy=Math.round((pt.y-8)/25)
    if(gx<0||gx>12||gy<0||gy>7)return
    entry=gx+','+gy;svg.querySelector('.mq-mark')?.remove()
    svg.insertAdjacentHTML('beforeend',`<g class="mq-mark"><circle cx="${10+gx*25}" cy="${8+gy*25}" r="9" fill="#ffd23f88" stroke="#e59a00" stroke-width="2.5"/><circle cx="${10+gx*25}" cy="${8+gy*25}" r="3" fill="#e59a00"/></g>`)
    $('[data-qs=send]').disabled=false;Sound.fx('click')
  },opts)
  const check=()=>q.type==='num'?entry!==''&&Math.abs(Number(entry)-q.ans)<1e-9:q.type==='frac'?(entry.includes('/')?entry:entry+'/1')===q.ans:q.type==='multi'?entry.map(i=>q.options[i]).sort().join()===q.ans.split(',').sort().join():q.type==='pick'?q.options[entry]===q.ans:q.type==='order'?entry.map(i=>q.options[i]).join('|')===q.ans:entry===q.ans
  function why(){
    if(q.type==='num'){const hit=q.traps.find(([v])=>Math.abs(v-Number(entry))<1e-9);if(hit)return hit[1]}
    if(q.type==='frac'){
      const [a,b=1]=entry.split('/').map(Number),[c,d]=q.ans.split('/').map(Number)
      if(!b)return '分母还没有写。'
      if(a*d===b*c)return '大小对了，但还能约分。要写成最简分数。'
      const hit=q.traps.find(([x,y])=>x*b===a*y);if(hit)return hit[2]
    }
    if(q.type==='multi'){const mine=entry.map(i=>q.options[i]),all=q.ans.split(','),bad=mine.filter(v=>!all.includes(v));return bad.length?bad.join('、')+' 不应该点亮。':'还漏了 '+(all.length-mine.length)+' 个。'}
    if(q.type==='order'){const all=q.ans.split('|'),n=all.findIndex((v,i)=>q.options[entry[i]]!==v);return `第 ${n+1} 个应该是“${all[n]}”。`}
    return '想一想：'+list[q.m].tip+'。'
  }
  async function submit(){
    if(locked||q.type!=='pick'&&!entry.length)return
    if(u.grade===2)Sound.stopVoice()
    locked=true;asked++
    root.querySelectorAll('.mq-panel button').forEach(b=>{b.disabled=true})
    const t=tasks[at],key=id(q.m,q.k),ok=check()
    if(ok){
      right++;streak++;combo++;Game.questHit(p,combo)
      const passed=streak>=t.need
      if(passed&&phase!=='test'&&t.need===(t.base??t.need)||passed&&t.base)Game.questMiss(p,u.id,key,true)
      if(passed&&q.from){const book=Game.quest(p,q.from.u).miss,old=id(q.from.m,q.from.k);if(book[old])Game.questMiss(p,q.from.u,old,true)}
      if(passed){at++;streak=0}
      save();shout(passed&&t.phase==='test'?'真会了！':'答对了');hud();await strike()
      if(over)return
      const box=document.createElement('div')
      box.className='mq-ok';box.innerHTML=`<b>答对了</b><p>${esc(list[q.m].tip)}</p><div>${btn('review','看思路','ghost')}${btn('on',at<tasks.length?'下一题':'给它最后一击','gold')}</div>`
      $('.mq-answer').replaceChildren(box);$('[data-qs=hint]')?.remove();box.scrollIntoView({block:'nearest'})
      // Chinese moves on by itself; opening the explanation stops the clock.
      if(zh)setTimeout(()=>{if(!over&&box.isConnected)ask()},1100)
      return
    }
    hurts++;combo=0;streak=0
    // Two in a row are needed after a slip, so a lucky guess does not count.
    if(t.need===1){t.base=1;t.need=2}
    Game.questMiss(p,u.id,key,false);Object.assign(prog.miss[key],{seed:q.seed});save()
    Sound.fx('hurt');shout('没关系，看讲解','bad');pulse(hero,'struck');window.burst?.(hero,'hurt');hud()
    const head=`<div class="mx-why"><b>${q.type==='num'?'你写了 '+entry+'。':q.type==='frac'?'你写了 '+drawFrac()+'。':'这次没选对。'}</b>${why()}</div>`
    await wait(650)
    if(!over)explain(panel,q,{head,end:'懂了，再来一题',onEnd:ask})
  }
  function finish(){
    if(over)return
    over=true;Sound.battle(false);foe.classList.add('fallen')
    const r=only?{practice:true}:Game.settleQuest(p,u,index,{win:true,right,total:asked,hurts,coins})
    save();Sound.fx(only?'level':'win')
    setTimeout(()=>{
      if(ctl.signal.aborted)return
      layer.hidden=false
      layer.innerHTML=`<div class="qs-card result win"><h2>${only?'错题练完了':boss?review?'全册通关！':'单元通关！':zh?'这一课真会了！':'这道母题真会了！'}</h2>
        ${r.rating?`<div class="qs-rating" role="img" aria-label="${r.rating} 颗星">${[1,2,3].map(n=>icon('star',n<=r.rating?'lit':'')).join('')}</div>`:''}
        <p>答了 ${asked} 题，答对 <b>${right}</b> 题${hurts?'':'　一次都没错'}</p>
        ${r.coins?`<p>金币 +${r.coins}　经验 +${r.xp}${r.up?'　<b>升级了！</b>':''}</p>`:''}${r.loot?`<p>获得新装备　<b>${esc(Game.gear[r.loot].name)}</b></p>`:''}
        ${lesson?btn('next',index+1<list.length?zh?'下一课':'下一道母题':'挑战 BOSS','gold')+btn('again','再练一遍','ghost'):''}${btn('exit','返回地图','ghost')}</div>`
    },reduced?60:900)
  }
  function leave(go){over=true;ctl.abort();panel.onclick=null;Sound.battle(false);go()}
  root.addEventListener('click',e=>{
    const el=e.target.closest('[data-qs]')
    if(!el||el.disabled)return
    const [a,v]=el.dataset.qs.split(':');Sound.unlock()
    switch(a){
      case 'exit':return leave(exit)
      case 'again':return leave(()=>done(index))
      case 'next':return leave(()=>done(index+1))
      case 'key':return type(v)
      case 'chip':{const i=Number(v),on=entry.includes(i);if(locked)return;entry=on?entry.filter(n=>n!==i):[...entry,i];el.classList.toggle('lit',!on);el.setAttribute('aria-pressed',String(!on));if(q.type==='order'){const need=q.ans.split('|').length;$('.mq-slots').innerHTML=entry.map(n=>q.options[n]).join(q.poem?'':'<i>➜</i>')||'<i>按顺序点下面的卡片</i>';$('[data-qs=send]').disabled=entry.length!==need}return Sound.fx('click')}
      case 'pick':if(locked)return;entry=Number(v);el.classList.add(check()?'right':'wrong');return submit()
      case 'send':return submit()
      case 'on':return ask()
      case 'review':return explain(panel,q,{end:'继续',onEnd:ask})
      case 'read':{
        if(locked)return
        const txt=document.createElement('div')
        txt.innerHTML=q.q
        const passage=$('.mq-board .zh-text')?.innerText||''
        const spoken=(passage+'。'+txt.innerText).replaceAll('×','乘').replaceAll('÷','除以').replace(/[−－-]/g,'减').replace(/[＝=]/g,'等于').replace(/[＋+]/g,'加').replaceAll('□','空格')
        return Sound.readPrompt(spoken).then(ok=>{if(!ok&&el.isConnected)el.textContent='无中文语音'}).catch(()=>{})
      }
      case 'hint':if(locked)return;if(u.grade===2)Sound.stopVoice();locked=true;return explain(panel,q,{end:'懂了，换一题试试',onEnd:ask})
    }
  },opts)
  document.addEventListener('keydown',e=>{if(/^[0-9./]$/.test(e.key))type(e.key);else if(e.key==='Backspace')type('del');else if(e.key==='Enter'&&(q?.type==='num'||q?.type==='frac')&&!locked&&!e.target.closest?.('button')){e.preventDefault();submit()}},opts)
  document.addEventListener('visibilitychange',()=>Sound.battle(!document.hidden&&!over),opts)
  place()
  if(lesson){phase='learn';hud();explain(panel,example(u,index),{ask:!list[index].learn,end:'学会了，去试试',onEnd:ask,head:zh||prog.clear[index]?btn('skip',zh?'跳过讲解，直接开打':'已经会了，直接开始','ghost small'):''});root.addEventListener('click',e=>{if(e.target.closest('[data-qs=skip]')){panel.onclick=null;ask()}},opts)}
  else ask()
}
window.Maths=Object.freeze({open,describe,explain,example,build,plan,parse})
})()
