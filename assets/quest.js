// Timed conversation battle. The partner speaks, the microphone opens by itself, and the hero
// strikes as soon as the child has spoken. One heart is lost whenever nobody speaks in time.
(() => {
'use strict'
const HEARTS=3,ENERGY=5
const shuffled=a=>Game.shuffled(a)
const isWord=t=>t.trim().split(/\s+/).length<2
const kinds=['drake','mage','golem','griffin']
const phases={warm:'单词热身',grow:'举一反三',talk:'限时对话',trans:'英译中',ult:'必杀一击',redo:'错题再战'}

// ---- building the script of a stage ----
function lineOf(data,page,i){const s=(data.pages||data.stages).find(s=>s.page===Number(page));return s&&{...s.lines[i],page:s.page,i:Number(i)}}
const lid=(k,l)=>k+':'+l.page+':'+l.i
function sayLine(data,l,cue,phase,level){
  return {kind:'say',phase,id:lid('l',l),said:lid('l',l),text:l.en,zh:l.zh,key:l.key,cue:cue?.en,cueZh:cue?.zh,partner:!!cue,level}
}
function pickLine(data,l){
  const others=shuffled((data.pages||data.stages).flatMap(s=>s.lines).filter(x=>x.zh!==l.zh)).sort((a,b)=>Math.abs(a.zh.length-l.zh.length)-Math.abs(b.zh.length-l.zh.length)).slice(0,6)
  return {kind:'pick',phase:'trans',id:lid('h',l),audio:l.en,prompt:'听一听，是什么意思？',answer:l.zh,options:shuffled([l.zh,...shuffled(others).slice(0,2).map(x=>x.zh)]),tip:l.en,wait:12}
}
const tilesLine=l=>({kind:'tiles',phase:'trans',id:lid('t',l),audio:l.en,en:l.en,answer:l.chunks,tip:l.zh,wait:40})
function pickWord(data,w){
  const all=Object.keys(data.meaning).filter(x=>data.meaning[x]!==data.meaning[w])
  return {kind:'pick',phase:'warm',id:'c:'+w,audio:w,prompt:'听到的单词是什么意思？',answer:data.meaning[w],options:shuffled([data.meaning[w],...shuffled(all).slice(0,2).map(x=>data.meaning[x])]),tip:w,wait:8}
}
function growth(data,w,part){
  const b=data.bank[w],x=b[part]
  // Swapped words answer the model sentence. The other two are heard first, then repeated.
  return {kind:'say',phase:'grow',id:part[0]+':'+w,text:x.en,zh:x.zh,cue:part==='swap'?b.model.en:x.en,cueZh:part==='swap'?b.model.zh:'',partner:part==='swap',echo:part!=='swap',
    label:{phrase:'词组',swap:'换个词说',more:'换个情境说'}[part],from:part==='swap'?b.model.en:'',level:0}
}
const sayWord=(data,w)=>({kind:'say',phase:'warm',id:'w:'+w,text:w,zh:data.meaning[w],cue:w,echo:true,level:0})
function quiz(q){
  const audio=Array.isArray(q.audio)?q.audio.join(' '):q.audio
  if(q.type==='order')return {kind:'order',phase:'talk',id:'q:'+q.id,prompt:q.prompt.replace(/^连词成句[，· ]*/,''),answer:q.parts,full:q.answer,tip:q.note,wait:45}
  return {kind:'pick',phase:'talk',id:'q:'+q.id,audio,passage:q.passage,prompt:q.prompt,answer:q.answer,options:shuffled(q.choices),picture:q.picture,tip:q.note,wait:audio?15:25}
}
const questions=u=>(window.QuestData[u.id].review?Object.values(window.QuestData[u.id].questions).flat():u.stages.flatMap(s=>[...s.questions,...s.variants||[]])).filter(q=>q.type==='choice'||q.type==='order')

function buildPage(u,data,i,plays){
  const s=data.stages[i],lines=s.lines.map((l,n)=>({...l,page:s.page,i:n})),steps=[]
  for(const w of s.words)steps.push(sayWord(data,w))
  for(const w of s.words)steps.push(pickWord(data,w))
  for(const w of s.words)steps.push(growth(data,w,'phrase'),growth(data,w,'swap'),growth(data,w,'more'))
  // The two halves of the page change places each time, so both sides get practised.
  const odd=plays%2===0,replies=lines.filter((_,n)=>odd===(n%2===1)),rest=lines.filter(l=>!replies.includes(l))
  const pool=questions(u).filter(q=>q.page===s.page),extra=pool.length?[0,1].map(n=>pool[(plays*2+n)%pool.length]).filter((q,n,a)=>a.indexOf(q)===n):[]
  replies.forEach((l,n)=>{
    steps.push(sayLine(data,l,lines[l.i-1],'talk',plays))
    if(extra[n])steps.push(quiz(extra[n]))
  })
  const at=plays*3
  steps.push(pickLine(data,lines[at%lines.length]),tilesLine(lines[(at+1)%lines.length]),tilesLine(lines[(at+2)%lines.length]))
  rest.forEach((l,n)=>steps.push({...sayLine(data,l,null,'ult',plays),last:n===rest.length-1}))
  return steps
}
function buildBoss(u,data,plays,miss){
  const all=data.stages.flatMap(s=>s.lines.map((l,i)=>({...l,page:s.page,i})))
  const weak=Object.keys(miss).filter(id=>!miss[id].fixed&&/^[lht]:/.test(id)).map(id=>{const [,page,i]=id.split(':');return all.find(l=>l.page==page&&l.i==i)}).filter(Boolean)
  const bag=[...new Set([...shuffled(weak).slice(0,4),...shuffled(all)])],take=n=>bag.splice(0,n)
  // Whole pages played as one conversation, a different pair of pages each time.
  const talk=[0,1].flatMap(n=>{const s=data.stages[(plays*2+n*Math.floor(data.stages.length/2))%data.stages.length];return s.lines.map((l,i)=>({...l,page:s.page,i})).slice(0,6)})
  return [...take(3).map(l=>pickLine(data,l)),
    ...talk.filter((_,n)=>n%2).map(l=>sayLine(data,l,lineOf(data,l.page,l.i-1),'talk',1)),
    ...take(3).map(tilesLine),
    ...take(5).map((l,n)=>({...sayLine(data,l,null,'ult',1),last:n===4}))]
}
// Review of all units: what went wrong before comes first, then what has not been said yet, then the rest.
function buildReview(u,data,index,plays,p){
  const boss=index===data.stages.length,from=boss?[1,2,3,4,5,6,7,8]:data.stages[index].units,said=Game.quest(p,u.id).said
  const weak=new Set()
  for(const s of data.pages)for(const [id,m] of Object.entries(Game.quest(p,s.uid).miss))if(!m.fixed)weak.add(id)
  const rank=(list,score)=>shuffled(list).map(x=>[score(x),x]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])
  const word=w=>['w','c','p','s','m'].some(k=>weak.has(k+':'+w))?2:said['s:'+w]?0:1
  const used=new Set(),sentence=l=>['l','h','t'].some(k=>weak.has(lid(k,l)))?2:said[lid('l',l)]?0:1
  const words=from.map(n=>rank(data.words(n),word)),lines=from.map(n=>rank(data.pages.filter(s=>s.unit===n).flatMap(s=>s.lines.map((l,i)=>({...l,page:s.page,i}))),sentence))
  const line=n=>{const l=lines[n].find(l=>!used.has(lid('l',l)));used.add(lid('l',l));return l}
  const all=from.map((_,n)=>n),swap=w=>({...growth(data,w,'swap'),said:'s:'+w})
  // Two exchanges from one page of a unit. The other side of the page speaks next time.
  const talk=n=>{
    const l=lines[n].find(l=>l.i>0&&!used.has(lid('l',l))),s=data.pages.find(s=>s.page===l.page),room=s.lines.length-4
    const spots=[l.i-1,l.i-3].filter(at=>at>=0&&at<=room),at=spots.length?shuffled(spots)[0]:Math.max(0,room)
    return [1,3].map(k=>{const x={...s.lines[at+k],page:s.page,i:at+k};used.add(lid('l',x));return sayLine(data,x,s.lines[at+k-1],'talk',1)})
  }
  const quizzes=n=>shuffled(data.questions[from[n]].filter(q=>q.type==='choice'||q.type==='order')).sort((a,b)=>weak.has('q:'+b.id)-weak.has('q:'+a.id)).slice(0,1).map(quiz)
  const half=boss?all.filter(n=>n%2===plays%2):all,rest=boss?all.filter(n=>!half.includes(n)):all
  const talks=half.flatMap(n=>[...talk(n),...quizzes(n)]),ult=boss?all.map(line):[0,1,0,1].map(line)
  return [
    ...(boss?rest:[0,0,1,1]).map((n,i)=>pickWord(data,words[n][boss?0:i%2])),
    ...(boss?half:[0,0,1,1]).map((n,i)=>swap(words[n][boss?1:2+i%2])),
    ...talks,
    ...rest.map(n=>pickLine(data,line(n))),
    ...[...rest,...boss?[]:rest].map(n=>tilesLine(line(n))),
    ...ult.map((l,n)=>({...sayLine(data,l,null,'ult',1),last:n===ult.length-1}))]
}
// A saved mistake turns back into the same kind of question.
function stepFor(u,data,id){
  const [k,a,b]=id.split(':'),rest=id.slice(2)
  const l=/[lht]/.test(k)&&lineOf(data,a,b)
  if(k==='l'&&l?.en)return sayLine(data,l,b>0?lineOf(data,a,b-1):null,'redo',0)
  if(k==='h'&&l?.en)return pickLine(data,l)
  if(k==='t'&&l?.en)return tilesLine(l)
  if(k==='w'&&data.meaning[rest])return sayWord(data,rest)
  if(k==='c'&&data.meaning[rest])return pickWord(data,rest)
  const part={p:'phrase',s:'swap',m:'more'}[k]
  if(part&&data.bank[rest])return growth(data,rest,part)
  if(k==='q'){const q=questions(u).find(q=>q.id===rest);if(q)return quiz(q)}
  return null
}
function describe(u,id){
  const s=stepFor(u,window.QuestData[u.id],id)
  if(!s)return null
  const type={say:'说',pick:'听读',tiles:'英译中',order:'连句'}[s.kind]
  return {type,title:s.text||s.en||(s.kind==='pick'&&!s.passage&&s.tip.length<90&&/^[A-Za-z]/.test(s.tip)?s.tip:s.prompt),answer:s.zh||s.full||(Array.isArray(s.answer)?s.answer.join(''):s.answer)}
}

// ---- the battle ----
function open({root,unit:u,index,only,player:p,heroArt,exit,done,icon,esc,scene,theme,save,toast,tap}){
  const data=window.QuestData[u.id],prog=Game.quest(p,u.id),boss=!only&&index===data.stages.length
  const plays=prog.plays[index]||0
  const steps=only?only.map(id=>stepFor(u,data,id)).filter(Boolean).map(s=>({...s,phase:'redo'})):data.review?buildReview(u,data,index,plays,p):boss?buildBoss(u,data,plays,prog.miss):buildPage(u,data,index,plays)
  if(!steps.length)return exit()
  // A review keeps mistakes in the unit they come from.
  const book=id=>data.home?.(id)||u.id
  const kind=boss?'boss':kinds[(index||0)%kinds.length]
  const name=only?'错题再战':boss?'终章对决':data.stages[index].title
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
  const ctl=new AbortController(),opts={signal:ctl.signal}
  let at=-1,hearts=HEARTS,combo=0,energy=0,coins=0,right=0,asked=0,hurts=0,heard=false,phase='',ticket=0,paused=false,over=false
  let doneSteps=0,wake=null,current=null,x=.24,y=.72,drag=null,hazards=[],loot=[],raf=0,last=0,action=0,spawn=0,frozen=0,actions=0
  const $=s=>root.querySelector(s)
  const button=(id,body,cl='blue',attr='')=>`<button type="button" data-qs="${id}" class="${cl}" ${attr}>${body}</button>`
  root.innerHTML=`<div class="arena qs${theme}">
    <header class="bar">${button('pause',icon('back'),'iconbtn','aria-label="暂停"')}<h2 class="grow">${esc(name)}</h2>
      <div class="qs-hearts" role="img"></div></header>
    <div class="qs-progress"><i></i><b></b></div>
    <div class="combat qs-field ${kind}">${scene||''}
      <div class="qs-foe"><meter min="0" max="100" value="100" aria-label="敌人生命"></meter><div class="actor monster">${Fighters.draw(kind)}</div></div>
      <div class="qs-hero" role="img" aria-label="我的英雄，按住可以拖动"><div class="qs-body">${heroArt}</div></div>
      <div class="qs-energy" aria-label="能量">${'<i></i>'.repeat(ENERGY)}</div>
      <div class="qs-combo"></div><div class="qs-shout" role="status"></div><div class="qs-coins"></div>
    </div>
    <section class="qs-panel" aria-live="polite"></section>
    <div class="qs-layer" hidden></div></div>`
  const field=$('.qs-field'),hero=$('.qs-hero'),foe=$('.qs-foe'),panel=$('.qs-panel'),layer=$('.qs-layer')
  Sound.battle(true)

  function place(){hero.style.left=x*100+'%';hero.style.top=y*100+'%'}
  function hud(){
    const box=$('.qs-hearts')
    box.innerHTML=Array.from({length:HEARTS},(_,i)=>`<i class="${i<hearts?'on':''}"></i>`).join('')
    box.setAttribute('aria-label','剩余 '+hearts+' 颗心')
    root.querySelectorAll('.qs-energy i').forEach((e,i)=>e.classList.toggle('on',i<energy))
    $('.qs-energy').classList.toggle('full',energy>=ENERGY)
    $('.qs-combo').textContent=combo>1?combo+' 连击':''
    $('.qs-coins').textContent=coins?'金币 +'+coins:''
    $('.qs-progress i').style.width=100*doneSteps/steps.length+'%'
    $('.qs-progress b').textContent=(phases[phase]||'')+'　'+Math.min(steps.length,doneSteps+1)+' / '+steps.length
    foe.querySelector('meter').value=100*(1-doneSteps/steps.length)
  }
  function shout(text,cl=''){const el=$('.qs-shout');el.className='qs-shout '+cl;el.textContent='';void el.offsetWidth;el.textContent=text;el.classList.add('show')}
  const live=t=>t===ticket&&!paused&&!over&&!ctl.signal.aborted
  // A pause or an exit drops every wait that is still running.
  const wait=ms=>new Promise(go=>setTimeout(go,ms))

  // ---- drag, dodge and collect ----
  hero.addEventListener('pointerdown',e=>{
    if(paused||over||drag)return
    e.preventDefault();hero.setPointerCapture(e.pointerId)
    const b=field.getBoundingClientRect()
    drag={id:e.pointerId,dx:x*b.width-(e.clientX-b.left),dy:y*b.height-(e.clientY-b.top)}
    hero.classList.add('held')
  },opts)
  hero.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const b=field.getBoundingClientRect(),old=x
    x=Math.max(.1,Math.min(.9,(e.clientX-b.left+drag.dx)/b.width))
    y=Math.max(.34,Math.min(.84,(e.clientY-b.top+drag.dy)/b.height))
    if(Math.abs(x-old)>.002)hero.classList.toggle('left',x<old)
    place()
  },opts)
  for(const type of ['pointerup','pointercancel','lostpointercapture'])hero.addEventListener(type,e=>{if(drag?.id===e.pointerId){drag=null;hero.classList.remove('held','left')}},opts)

  function add(cl,px,py){
    const el=document.createElement('i')
    el.className=cl;el.style.left=px*100+'%';el.style.top=py*100+'%'
    field.append(el);return el
  }
  const near=(a,b,r)=>{const w=field.clientWidth,h=field.clientHeight;return Math.hypot((a-x)*w,(b-y)*h)<r}
  function clearField(){for(const h of [...hazards,...loot])h.el.remove();hazards=[];loot=[]}
  function loop(now){
    if(over||ctl.signal.aborted)return
    raf=requestAnimationFrame(loop)
    const dt=Math.min(.05,(now-last)/1000);last=now
    if(paused||!action)return
    action=Math.max(0,action-dt);frozen=Math.max(0,frozen-dt);spawn-=dt
    if(spawn<=0&&action>1.1){
      spawn=boss?.55:.8
      // Two of three shots chase the hero, the others cut off the way out.
      const chase=Math.random()<.66,tx=chase?x:.12+Math.random()*.76,ty=chase?y:.4+Math.random()*.42
      hazards.push({x:tx,y:ty,t:.95,el:add('qs-aim '+kind,tx,ty)})
      if(loot.length<3){const lx=.12+Math.random()*.74,ly=.42+Math.random()*.4,gem=Math.random()<.5;loot.push({x:lx,y:ly,gem,el:add(gem?'qs-gem':'qs-coin',lx,ly)})}
    }
    hazards=hazards.filter(h=>{
      h.t-=dt
      if(h.t>0)return true
      h.el.classList.add('boom');setTimeout(()=>h.el.remove(),260)
      if(!frozen&&near(h.x,h.y,46)){
        frozen=.9;combo=0;energy=Math.max(0,energy-1)
        shout('被击中，能量 −1','bad');Sound.fx('hurt');window.burst?.(hero,'hurt');pulse(hero,'struck');hud()
      }
      return false
    })
    loot=loot.filter(l=>{
      if(!near(l.x,l.y,44))return true
      l.el.remove();if(l.gem)energy=Math.min(ENERGY,energy+1);else coins++
      Sound.fx('click');hud();return false
    })
    if(!action)wake?.()
  }
  function pulse(el,cl,ms=460){el.classList.remove(cl);void el.offsetWidth;el.classList.add(cl);setTimeout(()=>el.classList.remove(cl),ms)}
  async function dodge(t){
    actions++
    panel.innerHTML=`<div class="qs-act"><h3>拖着人物躲开！</h3><p>红圈落下前离开它。顺路捡能量和金币，能量满了自动放必杀。</p></div>`
    shout('敌人来袭','bad');action=boss?6:5;spawn=.5
    await new Promise(go=>{wake=go})
    wake=null;clearField()
    if(live(t))await wait(200)
  }

  // ---- blows ----
  async function strike(size){
    const ult=energy>=ENERGY,hits=ult?5:size
    if(ult)energy=0
    const b=field.getBoundingClientRect(),m=foe.getBoundingClientRect()
    const mx=(m.left+m.width*.3-b.left)-x*b.width,my=(m.top+m.height*.62-b.top)-y*b.height
    if(ult)shout('星痕必杀','ult');else if(hits>2)shout(hits>3?'长句重击':'连斩')
    if(!reduced)hero.querySelector('.qs-body').animate([{transform:'none'},{transform:`translate(${mx*.86}px,${my*.86}px) rotate(9deg)`,offset:.35},{transform:`translate(${mx*.86}px,${my*.86}px) rotate(-6deg)`,offset:.72},{transform:'none'}],{duration:360+hits*110,easing:'ease-in-out'})
    await wait(reduced?40:170)
    for(let n=0;n<hits;n++){
      if(over||ctl.signal.aborted)return
      const cut=document.createElement('i')
      cut.className='qs-cut c'+n%3+(ult?' ult':'');foe.append(cut);setTimeout(()=>cut.remove(),420)
      pulse(foe,'shaken',300);window.burst?.(foe,ult||n===hits-1&&hits>2?'crit':'attack')
      if(n===0||n===hits-1)Sound.fx(ult||hits>3&&n?'crit':'attack')
      await wait(reduced?20:105)
    }
    await wait(reduced?40:220)
  }
  function lose(){
    hearts--;hurts++;combo=0;energy=Math.max(0,energy-1)
    const ball=add('qs-shot '+kind,.76,.3)
    if(!reduced)ball.animate([{left:'76%',top:'30%'},{left:x*100+'%',top:y*100+'%'}],{duration:260,easing:'ease-in',fill:'forwards'})
    setTimeout(()=>{ball.remove();pulse(hero,'struck');window.burst?.(hero,'hurt')},270)
    Sound.fx('hurt');hud()
  }
  function success(step,first){
    doneSteps++;combo++;asked++
    if(first)right++
    energy=Math.min(ENERGY,energy+1)
    Game.questHit(p,combo)
    if(first)Game.questMiss(p,book(step.id),step.id,true)
    if(step.said)prog.said[step.said]=1
    save()
  }
  function fail(step){Game.questMiss(p,book(step.id),step.id,false);save()}

  // ---- speaking ----
  const mask=t=>{const [a,...b]=t.split(' ');return a+(b.length?' '+b.map(w=>'_'.repeat(Math.min(6,Math.max(2,w.replace(/\W/g,'').length)))).join(' '):'')}
  const mark=(t,key)=>{const i=key?t.indexOf(key):-1;return i<0?esc(t):esc(t.slice(0,i))+'<em>'+esc(key)+'</em>'+esc(t.slice(i+key.length))}
  function swapMark(text,from){
    if(!from)return esc(text)
    const old=new Set(from.split(' '))
    return text.split(' ').map(w=>old.has(w)?esc(w):'<em>'+esc(w)+'</em>').join(' ')
  }
  function sayPanel(step,help){
    const hidden=step.level>0&&!help
    panel.innerHTML=`${step.cue&&!step.echo?`<div class="qs-cue"><small>对方说</small><b lang="en">${esc(step.cue)}</b><p>${esc(step.cueZh)}</p></div>`:''}
      <div class="qs-line"><small>${step.label||(step.phase==='warm'?'大声读':step.cue&&!step.echo?'轮到你接':'大声说出来')}</small>
      <strong lang="en" class="${isWord(step.text)?'big':''}">${hidden?esc(mask(step.text)):step.from?swapMark(step.text,step.from):mark(step.text,step.key)}</strong><p>${esc(step.zh)}</p></div>
      <div class="qs-mic"><i class="qs-ring">${icon('mic')}</i><div class="grow"><span class="qs-state">先听</span><div class="qs-time"><i></i></div></div>
      ${tap.on?button('spoke','我说好了','gold small','disabled'):''}</div>`
  }
  function setState(text,cl){const el=$('.qs-mic');if(!el)return;el.className='qs-mic '+(cl||'');el.querySelector('.qs-state').textContent=text}
  // Without a microphone the child still speaks aloud, then taps within the same time.
  function tapVoice(seconds){
    return new Promise(go=>{
      const b=$('[data-qs=spoke]'),t0=performance.now(),mine=ticket
      if(b)setTimeout(()=>{b.disabled=false},700)
      const timer=setInterval(()=>{
        const left=1-(performance.now()-t0)/1000/seconds
        const bar=$('.qs-time i');if(bar)bar.style.width=Math.max(0,left)*100+'%'
        if(mine!==ticket||ctl.signal.aborted){clearInterval(timer);go(null)}
        else if(b?.dataset.pressed){clearInterval(timer);go({ok:true})}
        else if(left<=0){clearInterval(timer);go({ok:false})}
      },50)
    })
  }
  async function listen(step,t){
    const seconds=isWord(step.text)?5:8
    setState('快说！','open')
    if(tap.on)return tapVoice(seconds)
    return Sound.hearVoice({need:Sound.needFor(step.text),wait:seconds,onLevel({level,left,started}){
      const mic=$('.qs-mic');if(!mic||!live(t))return
      mic.style.setProperty('--level',level)
      mic.querySelector('.qs-time i').style.width=(started?1:left)*100+'%'
      mic.classList.toggle('hot',!started&&left<.4)
      mic.querySelector('.qs-state').textContent=started?'听到了，继续说':left<.4?'快开口！':'轮到你说'
    }})
  }
  async function saying(step,t){
    for(let turn=0;turn<2;turn++){
      sayPanel(step,turn>0)
      // The second try always starts with the full sentence.
      const cue=turn?step.text:step.cue
      if(cue){
        setState(turn?'听示范，再说一次':step.echo?'先听':'听对方说');foe.classList.toggle('talking',!step.echo&&!turn)
        await Sound.say(cue,false,!turn&&step.partner)
        foe.classList.remove('talking')
        if(!live(t))return
        await wait(140)
        if(!live(t))return
      }
      const reply=await listen(step,t)
      if(!live(t)||!reply)return
      if(reply.ok){
        heard=true;setState('说得好！','pass');success(step,!turn)
        const n=step.text.split(/\s+/).length
        await strike(n<2?1:n<=5?3:4)
        return hud(),true
      }
      asked+=turn?1:0;fail(step);lose()
      setState(hearts?turn?'这句先记进错题本':'没来得及说，再给你一次机会':'心用完了','bad')
      shout('太慢了','bad')
      await wait(900)
      if(!live(t))return
      if(!hearts)return finish(false),false
    }
    doneSteps++;hud();return true
  }

  // ---- choosing and building ----
  const answered=(step,t)=>new Promise(go=>{
    const t0=performance.now()
    current={go:v=>{clearInterval(timer);current=null;go(v)},step}
    const timer=setInterval(()=>{
      if(t!==ticket||ctl.signal.aborted){clearInterval(timer);current=null;return go(undefined)}
      const left=1-(performance.now()-t0)/1000/step.wait,bar=$('.qs-time i')
      if(bar)bar.style.width=Math.max(0,left)*100+'%'
      if(left<=0)current?.go(null)
    },60)
  })
  const clock='<div class="qs-time"><i style="width:100%"></i></div>'
  async function choosing(step,t){
    panel.innerHTML=`${step.passage?`<div class="qs-cue"><b lang="en">${esc(step.passage)}</b></div>`:''}<h3>${esc(step.prompt)}</h3>
      ${step.audio?button('hear',icon('sound')+' 再听一次','ghost small'):''}
      <div class="qs-options ${step.picture?'pics':''}">${step.options.map((o,i)=>button('pick:'+i,step.picture?window.picture(o):esc(o),'choice',`aria-label="${esc(o)}"`)).join('')}</div>${clock}`
    if(step.audio)Sound.say(step.audio)
    const v=await answered(step,t)
    if(v===undefined)return
    Sound.stopVoice()
    const ok=v!==null&&step.options[v]===step.answer
    root.querySelectorAll('[data-qs^="pick:"]').forEach((b,i)=>{b.disabled=true;b.classList.toggle('right',step.options[i]===step.answer);b.classList.toggle('wrong',i===v&&!ok)})
    return judge(step,ok,t)
  }
  async function building(step,t){
    const parts=step.answer.map((text,i)=>({text,i}));let deck=shuffled(parts)
    if(deck.every((d,i)=>d.i===i))deck.push(deck.shift())
    step.deck=deck;step.used=[]
    step.draw=()=>{
      $('.qs-built').innerHTML=step.used.map((n,i)=>button('back:'+i,esc(deck[n].text),'piece')).join('')||`<small>${step.kind==='tiles'?'按顺序点中文词块，拼成一句话':'按顺序点单词，拼成一句话'}</small>`
      $('.qs-deck').innerHTML=deck.map((d,i)=>button('put:'+i,esc(d.text),'piece',step.used.includes(i)?'disabled':'')).join('')
    }
    panel.innerHTML=`${step.en?`<div class="qs-cue"><small>翻译成中文</small><b lang="en">${esc(step.en)}</b></div>`:`<h3>${esc(step.prompt)}</h3>`}
      ${step.audio?button('hear',icon('sound')+' 再听一次','ghost small'):''}<div class="qs-built"></div><div class="qs-deck"></div>${clock}`
    step.draw()
    if(step.audio)Sound.say(step.audio)
    const v=await answered(step,t)
    if(v===undefined)return
    Sound.stopVoice()
    root.querySelectorAll('.qs-panel button').forEach(b=>{b.disabled=true})
    return judge(step,!!v,t)
  }
  async function judge(step,ok,t){
    if(ok){success(step,!step.again);shout(step.kind==='tiles'?'翻译正确':'答对了');await strike(2);hud();return live(t)}
    combo=0;energy=Math.max(0,energy-1);asked++;fail(step)
    Sound.fx('hurt');shout(step.kind==='tiles'?'再想想意思':'看看正确答案','bad')
    const answer=step.full||(Array.isArray(step.answer)?step.answer.join(''):step.answer)
    const box=document.createElement('div')
    box.className='qs-fix'
    box.innerHTML=`<small>正确答案</small><b>${esc(answer)}</b>${step.tip&&step.tip!==answer?`<p>${esc(step.tip)}</p>`:''}${button('on','知道了','blue small')}`
    panel.append(box);box.scrollIntoView({block:'nearest'})
    // Ask again once, just before the finishing move.
    if(!step.again){
      const copy={...step,again:true};delete copy.deck
      if(copy.options)copy.options=shuffled(copy.options)
      let k=steps.findIndex((s,i)=>i>at&&s.phase==='ult');if(k<0)k=steps.length
      steps.splice(k,0,copy)
    }
    doneSteps++;hud()
    if(step.audio)Sound.say(step.audio)
    const v=await answered({wait:14},t)
    Sound.stopVoice()
    return v!==undefined
  }

  // ---- flow ----
  async function run(){
    const t=++ticket
    while(live(t)){
      const step=steps[at]
      if(!step){finish(true);return}
      if(step.phase!==phase){
        phase=step.phase;hud();shout(phases[phase],'phase');await wait(reduced?100:650)
        if(!live(t))return
      }
      // A short dodge between groups of sentences. Never while the child is being heard.
      if(at>0&&!only&&step.fresh!==false&&(at%6===3)){step.fresh=false;await dodge(t);if(!live(t))return}
      let ok
      try{ok=await(step.kind==='say'?saying(step,t):step.kind==='pick'?choosing(step,t):building(step,t))}
      catch(err){
        if(err.name==='AbortError')return
        if(live(t))pause(err.message)
        return
      }
      if(!ok||!live(t))return
      at++
    }
  }
  function pause(reason){
    if(over||paused)return
    paused=true;ticket++;Sound.stopVoice();Sound.battle(false);clearField();action=0;wake?.();drag=null;hero.classList.remove('held')
    layer.hidden=false
    layer.innerHTML=`<div class="qs-card"><h2>战斗暂停</h2><p>${esc(reason||'继续后，从这一句重新开始。')}</p>${button('resume','继续战斗','gold')}
      ${button('tapmode',tap.on?'改用麦克风':'麦克风不能用，改成点按钮','ghost')}${button('exit','退出，回地图','ghost')}</div>`
  }
  async function resume(){
    if(!tap.on){
      try{await Sound.openMic()}catch(err){layer.querySelector('p').textContent=err.message;return}
    }
    if(ctl.signal.aborted||!paused)return
    paused=false;layer.hidden=true;Sound.battle(true);last=performance.now();run()
  }
  function finish(win){
    if(over)return
    over=true;ticket++;cancelAnimationFrame(raf);Sound.stopVoice();Sound.battle(false);Sound.closeMic();clearField()
    if(win)foe.classList.add('fallen')
    const total=steps.length
    if(only){Sound.fx('level');save();setTimeout(()=>result({practice:true,win,right,total}),500);return}
    const r=Game.settleQuest(p,u,index,{win,right,total,hurts,coins,heard});save()
    Sound.fx(win?'win':'lose');setTimeout(()=>result(r),win?900:500)
  }
  function result(r){
    if(ctl.signal.aborted)return
    const count=data.stages.reduce((n,s)=>n+s.lines.length,0),said=Object.keys(prog.said).length
    layer.hidden=false
    layer.innerHTML=`<div class="qs-card result ${r.win?'win':''}"><h2>${r.practice?r.win?'错题练完了':'再练一次':r.win?boss?data.review?'全册通关！':'单元通关！':'闯关成功！':'挑战失败'}</h2>
      ${r.win&&r.rating?`<div class="qs-rating" role="img" aria-label="${r.rating} 颗星">${[1,2,3].map(n=>icon('star',n<=r.rating?'lit':'')).join('')}</div>`:''}
      <p>一次就做对 <b>${r.right} / ${r.total}</b>${r.hurts?'　掉了 '+r.hurts+' 颗心':r.win&&!r.practice?'　一颗心都没掉':''}</p>
      ${r.coins?`<p>金币 +${r.coins}　经验 +${r.xp}${r.up?'　<b>升级了！</b>':''}</p>`:''}
      ${r.loot?`<p>获得新装备　<b>${esc(Game.gear[r.loot].name)}</b></p>`:''}
      ${!r.win&&!heard&&!r.practice?'<p class="amber">这一局没有听到声音，不扣段位星。请检查麦克风权限，或把手机靠近一点。</p>':''}
      ${data.review?'':`<p>课文完成度　${said} / ${count} 句</p>`}
      ${r.win&&!r.practice&&!boss?button('next','下一关','gold'):button('again',r.win?'再来一次':'马上重来','gold')}
      ${r.win&&!r.practice&&!boss?button('again','再练这一关','ghost'):''}${button('exit','返回地图','ghost')}</div>`
  }
  function leave(go){over=true;ticket++;cancelAnimationFrame(raf);ctl.abort();Sound.stopVoice();Sound.battle(false);go()}
  root.addEventListener('click',e=>{
    const el=e.target.closest('[data-qs]')
    if(!el||el.disabled)return
    const [id,v]=el.dataset.qs.split(':'),n=Number(v),step=current?.step
    Sound.unlock()
    switch(id){
      case 'pause':return pause()
      case 'resume':return resume()
      case 'tapmode':tap.on=!tap.on;return resume()
      case 'exit':return leave(exit)
      case 'again':return leave(()=>done(index,only))
      case 'next':return leave(()=>done(index+1))
      case 'spoke':el.dataset.pressed='1';return
      case 'hear':if(step?.audio)Sound.say(step.audio);return
      case 'pick':current?.go(n);return
      case 'on':current?.go(true);return
      case 'put':case 'back':{
        if(!step?.deck)return
        Sound.fx('click')
        if(id==='put'){if(!step.used.includes(n))step.used.push(n)}else step.used.splice(n,1)
        step.draw()
        if(step.used.length===step.deck.length){
          const got=step.used.map(i=>step.deck[i].text).join('|')
          current.go(got===step.answer.join('|'))
        }
      }
    }
  },opts)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause('刚才离开了游戏，进度还在。')},opts)
  place();at=0;phase='';hud();last=performance.now();raf=requestAnimationFrame(loop);run()
}
window.Quest=Object.freeze({open,describe,stepFor,buildPage,buildBoss,buildReview,phases})
})()
