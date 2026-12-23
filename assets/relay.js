// An untimed physical practice sequence. Only checkpoints, never microphone data, are saved.
(() => {
'use strict'
function open({root,unit,exit,icon,soundBtn,esc,progress:p,save}){
  const data=RelayData[unit.id],stages=data.stages
  const $=s=>root.querySelector(s)
  const button=(id,body,c='blue',attr='')=>`<button class="${c}" data-rl="${id}" ${attr}>${body}</button>`
  const controller=new AbortController(),opts={signal:controller.signal}
  p.leg??=0;p.turn??=0;p.errors??=0
  let stage,round,voice={},order=[],job=0,locked=false,drag=null,ignore=0
  const note=t=>{if($('.rl-msg'))$('.rl-msg').textContent=t}
  function stop(){job++;Sound.stopVoice();voice={}}
  function close(){stop();controller.abort();exit()}
  function wrong(t){job++;p.errors++;save();Sound.fx('hurt');note(t)}
  const play=()=>button('hear',icon('sound')+' 再听一次','blue')+button('slow','慢速','ghost')
  function frame(inner){
    const n=stage?.rounds?.length||1
    const track=stages.map((s,i)=>`<div class="${i<p.leg||i===p.leg&&p.done?'pass':i===p.leg?'lit':''}"><i>${i+1}</i>${esc(s.name)}</div>`).join('')
    root.innerHTML=`<div class="rl-wrap">
      <header class="bar">${button('exit',icon('back'),'iconbtn','aria-label="返回地图"')}<div class="grow"><h2>${esc(data.title)}</h2><small>Unit ${unit.unit} · 情境改编</small></div>${soundBtn()}</header>
      <div class="rl-track">${track}</div>
      <div class="rl-panel">
       ${stage?`<div class="rl-head"><div class="grow"><small>P${stage.page}　·　第 ${p.leg+1} 棒</small><h2>${esc(stage.name)}</h2></div>
         ${n>1?`<b>${p.turn+1} / ${n}</b>`:''}</div>`:''}
       ${inner}
      </div></div>`
    window.scrollTo(0,0)
  }
  function render(){
    stop();locked=false;drag=null
    stage=stages[p.leg]
    if(!stage)return complete()
    round=stage.rounds?.[p.turn]||stage
    if(p.done||p.correct)return result()
    if(p.call){radio();model();return}
    order=Game.shuffled(round.options||[])
    const body={kick:pitch,hands:palms,form:fill,radio:call}[stage.kind]()
    frame(`<p class="rl-goal">${esc(stage.goal)}</p>
      <div class="rl-play">${play()}</div>${body}
      <div class="rl-msg" role="status">${stage.kind==='hands'&&p.side?'水在这只手上了，点另一只手，再大声说出它的名字。':'边听边行动，没听清就再听一次。'}</div>`)
    if(!(stage.kind==='hands'&&p.side))listen(false)
  }
  async function listen(slow){
    if(locked)return
    const id=++job
    note('正在播放…')
    const ok=await Sound.say(round.audio,slow)
    if(id!==job)return
    if(!ok)return note('没能播完，点「再听一次」重播。')
    note({kick:'按住球向球门滑动，松手射门。也可点球门。',hands:p.side?'名字要写在哪只手上？点一下手掌。':'把水滴拖到一只手上，或点手掌。',form:'注意主语和否定词，点出合适的动词。',radio:'选出队友现在的心情。'}[stage.kind])
  }
  const ready=()=>!locked
  function accept(method){
    p.correct=method;p.done=p.turn+1===(stage.rounds?.length||1)
    save();Sound.fx(p.done?'break':'attack');render()
  }
  function result(){
    const recap=round.line?.replace('___',round.word)||round.target||round.word||round.answer
    frame(`<div class="rl-reward">${picture(round.answer&&stage.kind==='radio'?round.answer:stage.icon)}
        <small>${p.done?'本棒完成':'接力成功'} · ${esc(p.correct)}</small><h2>${esc(recap)}</h2>
        ${button('recap',icon('sound')+(round.line?' 重听原句':' 再听一遍'),'ghost')}</div>
        ${round.tip?`<p>${esc(round.tip)}</p>`:''}
        ${p.done?`<p class="rl-transfer">${esc(stage.after)}</p>`:''}
        ${button('next',p.done?p.leg===stages.length-1?'收好接力记录':'传给下一棒':'下一轮','gold')}`)
  }
  function advance(){
    if(!p.correct)return
    if(p.done){p.leg++;p.turn=0}else p.turn++
    p.call=false;p.done=false;p.correct=null;p.side=null
    save();render()
  }
  function complete(){
    frame(`<h2>极光接力完成</h2><div class="rl-done">${stages.map(s=>`<div>${picture(s.icon)}<b>${esc(s.name)}</b></div>`).join('')}</div>
    <p>接力完成了。把屏幕放下，跟家人聊一聊。你今天是什么心情？是什么事让你有这种感觉？</p>
    <div class="rl-transfer">When I feel …, I …</div>
    ${button('exit','返回地图','gold')}${button('restart','重新练一次','rl-link')}`)
  }
  function pitch(){
    return `<div class="rl-field">
      <div class="rl-towers"></div><div class="rl-grass"><i></i></div>
      <div class="rl-goals">${order.map((v,i)=>button('aim:'+i,esc(v),'rl-net')).join('')}</div>
      <div class="rl-line"></div>
      ${button('ball',picture('football'),'rl-ball','aria-label="滑动足球，瞄准球门"')}</div>`
  }
  function shoot(i){
    if(!ready())return
    locked=true
    const id=++job,el=$('.rl-ball'),a=el.getBoundingClientRect(),b=$('[data-rl="aim:'+i+'"]').getBoundingClientRect()
    const x=b.left+b.width/2-a.left-a.width/2,y=b.top+b.height/2-a.top-a.height/2
    const flight=el.animate([
      {transform:'none'},
      {transform:`translate(${x*.6}px,${y*.8}px) rotate(260deg) scale(.7)`,offset:.55},
      {transform:`translate(${x}px,${y}px) rotate(480deg) scale(.44)`}
    ],{duration:matchMedia('(prefers-reduced-motion:reduce)').matches?1:410,easing:'ease-out',fill:'forwards'})
    flight.finished.then(()=>{
      if(id!==job)return
      if(order[i]===round.answer)return accept('听音射门')
      flight.cancel();locked=false
      wrong('球偏了。'+round.tip+' 再听一次，重新瞄准。')
    },()=>{})
  }
  function palms(){
    const hand=s=>button('hand:'+s,picture('palm')+(p.side===s?picture('water'):'')+'<b>'+(s==='L'?'左手':'右手')+'</b>','rl-hand')
    return `<div class="rl-hands">${hand('L')}${hand('R')}</div>
      ${p.side?'':button('water',picture('water'),'rl-water','aria-label="拖水滴到手掌"')}`
  }
  function chooseHand(side){
    if(!ready())return
    if(!p.side){p.side=side;save();Sound.fx('click');render();return}
    if(p.side===side)return wrong('other 表示另一只。想一想，哪只手还没有水？')
    p.call=true;save();Sound.fx('click');render()
  }
  // What the child says aloud to finish this turn.
  const spoken=()=>round.target||(round.line?round.line.replace('___',round.word):round.word)
  function fill(){
    return `<div class="rl-sentence">${esc(round.line).replace('___','<i>​</i>')}<small>${esc(round.hint)}</small></div>
      <div class="rl-forms">${order.map((v,i)=>button('form:'+i,esc(v),'blue')).join('')}</div>`
  }
  function call(){
    return `<div class="rl-signal">${Array.from({length:24},(_,j)=>`<i style="--v:${8+Math.abs(Math.sin(j*.6))*44}px;animation-delay:${-j*.17}s"></i>`).join('')}</div>
      <div class="rl-faces">${order.map((v,i)=>button('feel:'+i,picture(v)+esc(v),'rl-face')).join('')}</div>`
  }
  function radio(){
    const target=spoken()
    const ctl=voice.busy?button('cancel',icon('mic')+' 正在听，大声说出来','blue fill'):
      button('speak',icon('mic')+' 开始说','gold')+(voice.failed?button('self','我读好了','ghost'):'')
    frame(`<div class="rl-radio">${picture(stage.kind==='radio'?round.answer:stage.icon)}
      <b>${esc(stage.kind==='radio'?round.answer:'轮到你说')}</b><p>${esc(round.hint)}</p>
      <div class="rl-model">${esc(target)}</div>
      ${voice.busy?'':button('sample',icon('sound')+' 再听一次','ghost')}
      <div class="rl-msg" role="status">${esc(voice.note)}</div>${ctl}</div>`)
  }
  async function model(){
    const id=job
    if(await Sound.say(spoken())&&id===job&&Sound.micReady())speak()
  }
  async function speak(){
    if(voice.busy)return
    Sound.stopVoice()
    const id=++job
    voice={busy:true};radio()
    try{
      await Sound.recognize(spoken())
      if(id===job)accept('开口回应')
    }catch(err){
      if(id!==job)return
      voice={note:err.message,failed:true};radio()
    }
  }
  root.addEventListener('click',e=>{
    const btn=e.target.closest('[data-rl]')
    if(!btn)return
    const [id,v]=btn.dataset.rl.split(':')
    if(id==='exit')return close()
    if(locked||performance.now()<ignore)return
    switch(id){
      case 'restart':Object.assign(p,{turn:0,leg:0,errors:0});save();return render()
      case 'next':return advance()
      case 'hear':case 'slow':return listen(id==='slow')
      case 'recap':return Sound.say(round.target||(round.line||round.word?spoken():round.audio))
      case 'aim':return shoot(+v)
      case 'ball':return note('从足球往球门滑动，松开射门。')
      case 'water':return note('把水滴拖到手掌上。')
      case 'hand':return chooseHand(v)
      case 'form':
        if(!ready())return
        if(order[+v]!==round.word)return wrong(round.tip+' 再选一次。')
        p.call=true;save();Sound.fx('click');return render()
      case 'feel':
        if(!ready())return
        if(order[+v]!==round.answer)return wrong('再听一遍最后一句。'+round.tip)
        p.call=true;save();Sound.fx('click');return render()
      case 'sample':return Sound.say(spoken())
      case 'speak':return speak()
      case 'cancel':stop();return radio()
      case 'self':if(voice.failed)accept('自己读过');return
    }
  },opts)
  root.addEventListener('pointerdown',e=>{
    const el=e.target.closest('.rl-ball,.rl-water')
    if(!el||drag||e.button||!ready())return
    el.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,el,ball:el.classList.contains('rl-ball')}
  },opts)
  function move(e){
    if(e.pointerId!==drag?.id)return
    const {x,y,el,ball}=drag,dx=e.clientX-x,dy=e.clientY-y
    if(Math.hypot(dx,dy)<6&&!drag.moved)return
    drag.moved=true
    if(ball){
      const field=$('.rl-field').getBoundingClientRect(),line=$('.rl-line')
      const slope=dx/Math.max(-dy,10)
      drag.target=dy>-20?null:slope<-.34?0:slope>.34?2:1
      line.style.height=Math.min(field.height*.68,Math.hypot(dx,dy))+'px'
      line.style.transform=`rotate(${Math.atan2(dx,-dy)}rad)`
      root.querySelectorAll('.rl-net').forEach((n,k)=>n.classList.toggle('aimed',k===drag.target))
    }else{
      el.style.translate=`${dx}px ${dy}px`
      const hand=document.elementsFromPoint(e.clientX,e.clientY).find(n=>n.matches('.rl-hand'))
      drag.target=hand?.dataset.rl.split(':')[1]
      root.querySelectorAll('.rl-hand').forEach(n=>n.classList.toggle('aimed',n===hand))
    }
  }
  function release(e){
    if(e.pointerId!==drag?.id)return
    if(e.type==='pointerup')move(e)
    const {el,moved,ball,target}=drag;drag=null
    if(!moved)return
    ignore=performance.now()+100
    if(ball)$('.rl-line').style.height='0'
    else el.style.translate=''
    root.querySelectorAll('.aimed').forEach(n=>n.classList.remove('aimed'))
    if(e.type!=='pointerup'||target==null)return
    if(ball)shoot(target)
    else chooseHand(target)
  }
  root.addEventListener('pointermove',move,opts)
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(ev,release,opts)
  render()
}
window.Relay=Object.freeze({open})
})()
