// An untimed physical practice sequence. Only checkpoints, never microphone data, are saved.
(() => {
'use strict'
function open({root,unit,exit,icon,soundBtn,esc,progress:p,save}){
  const data=RelayData[unit.id],stages=data.stages
  const $=s=>root.querySelector(s)
  const button=(id,body,c='blue',attr='')=>`<button class="${c}" data-rl="${id}" ${attr}>${body}</button>`
  const controller=new AbortController(),opts={signal:controller.signal}
  p.leg??=0;p.turn??=0;p.errors??=0
  let stage,round,heard=false,voice={},order=[],job=0,locked=false,drag=null,ignore=0
  const note=t=>{if($('.rl-msg'))$('.rl-msg').textContent=t}
  function stop(){job++;Sound.stopVoice();voice={}}
  function close(){stop();controller.abort();exit()}
  function wrong(t){p.errors++;save();Sound.fx('hurt');note(t)}
  const play=()=>button('hear',icon('sound')+(heard?' 重听':' 听线索'),'blue')+button('slow','慢速','ghost')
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
    stop();heard=false;locked=false;drag=null
    stage=stages[p.leg]
    if(!stage)return complete()
    round=stage.rounds?.[p.turn]||stage
    if(p.done||p.correct)return result()
    if(p.call)return radio()
    if(stage.kind==='hands'&&p.side)heard=true
    order=Game.shuffled(round.options||[])
    const body={kick:pitch,hands:palms,ink:fill,radio:call}[stage.kind]()
    frame(`<p class="rl-goal">${esc(stage.goal)}</p>
      <div class="rl-play">${play()}</div>${body}
      <div class="rl-msg" role="status">${stage.kind==='hands'&&p.side?'水在这只手上了，去另一只手写出单词。':'先听完线索，再行动。'}</div>`)
    if(!heard)listen(false)
  }
  async function listen(slow){
    if(locked)return
    const id=++job
    note('正在播放…')
    const ok=await Sound.say(round.audio,slow)
    if(id!==job)return
    if(!ok)return note('没能播完，点「听线索」再来一次。')
    heard=true
    const btn=$('[data-rl=hear]')
    if(btn)btn.innerHTML=icon('sound')+' 重听'
    note({kick:'按住球向球门滑动，松手射门。也可点球门。',hands:p.side?'在哪只手上写名字？点一下手掌。':'把水滴拖到一只手上，或点手掌。',ink:'注意主语和否定词。先想好，再整词手写。',radio:'选出队友现在的心情。'}[stage.kind])
  }
  function ready(){
    if(locked)return false
    if(!heard){note('先听完英文线索。');return false}
    return true
  }
  function accept(method){
    if(method==='家长确认')p.errors=Math.max(0,p.errors-(p.inkErrors||0))
    p.inkErrors=0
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
    p.call=false;p.done=false;p.correct=null;p.side=null;p.inkErrors=0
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
    write()
  }
  function fill(){
    return `<div class="rl-sentence">${esc(round.line).replace('___','<i>​</i>')}<small>${esc(round.hint)}</small></div>
      ${button('write',icon('pen')+' 整词手写','gold')}${window.Guardian.button('pass')}`
  }
  function write(){
    if(!ready())return
    const id=++job
    Sound.stopVoice()
    Ink.open({word:round.word,listen:false,hint:stage.name+' · '+(round.line||'')+' '+round.hint,
      onParent(){if(id===job&&!controller.signal.aborted)accept('家长确认')},
      onResult({ok,mode}){
        if(id!==job)return
        if(ok)return accept(mode==='ink'?'整词手写':'键盘辅助')
        p.inkErrors=(p.inkErrors||0)+1
        wrong((round.tip||'水的英文是五个字母，开头是 w，末尾是 r。')+' 再写一次。')
      }})
  }
  function call(){
    return `<div class="rl-signal">${Array.from({length:24},(_,j)=>`<i style="--v:${8+Math.abs(Math.sin(j*.6))*44}px;animation-delay:${-j*.17}s"></i>`).join('')}</div>
      <div class="rl-faces">${order.map((v,i)=>button('feel:'+i,picture(v)+esc(v),'rl-face')).join('')}</div>`
  }
  function radio(){
    const manual=voice.manual||!Sound.canRecognize()
    let ctl
    if(voice.busy)ctl=voice.busy==='record'?button('finish','停止录音','blue fill'):button('cancel',voice.busy==='play'?'正在回放 · 停止':'正在听 · 取消','blue fill')
    else if(voice.played)ctl=button('self','回放中能听清这句话','blue fill')+button('manual','再录一遍','rl-link')
    else if(manual)ctl=`${voice.blob?button('play','听自己的录音','blue fill'):''}
      ${button('record',icon('mic')+' 录下回答','blue fill')}
      <small>录音仅供本次回放，不进存档。</small>
      ${Sound.canRecognize()?button('auto','用语音识别','rl-link'):''}`
    else ctl=`${button('speak',icon('mic')+' 开口回应','gold')}<small>说清关键意思即可。浏览器语音识别可能联网。</small>${button('manual','换用录音回放','rl-link')}`
    frame(`<div class="rl-radio">${picture(round.answer)}
      <b>${esc(round.answer)}</b><p>${esc(round.hint)}</p>
      <div class="rl-model">${voice.show||voice.played?esc(round.target):'先想一想，用英语怎么说？'}</div>
      ${voice.busy?'':button('sample',icon('sound')+' 听示范','ghost')+' '+button('show',voice.show?'遮住英文':'看句式','ghost')}
      <div class="rl-msg" role="status">${esc(voice.note)}</div>${ctl}${window.Guardian.button('pass')}</div>`)
  }
  async function speak(mode){
    if(voice.busy)return
    const id=++job
    voice.busy=mode;voice.note='';radio()
    try{
      if(mode==='speak'){
        const reply=await Sound.recognize(round.target,round.focus)
        if(id!==job)return
        if(reply.ok)return accept('开口回应')
        voice.note='听成了「'+reply.text+'」。听示范再试，或改用录音回放。'
      }else if(mode==='record'){
        const blob=await Sound.record()
        if(id!==job)return
        const silent=await Sound.silent(blob)
        if(id!==job)return
        if(silent)voice.note='没听到声音，靠近一点再说。'
        else voice.blob=blob
      }else{
        const ok=await Sound.play(voice.blob)
        if(id!==job)return
        if(ok)voice.played=true
        else voice.note='回放没有完成，请重试。'
      }
    }catch(err){if(id!==job)return;voice.note=err.message}
    if(id===job){voice.busy=null;radio()}
  }
  root.addEventListener('click',e=>{
    if(e.target.closest('[data-parent="pass"]')){
      if(!stage||p.correct||(!p.call&&stage.kind!=='ink')||locked)return
      if(!p.call&&!ready())return
      if(voice.busy){stop();radio()}else Sound.stopVoice()
      const item=round
      const label=data.title+' · '+stage.name+' · '+(p.call?'口语':'手写')+' '+(p.turn+1)
      return window.Guardian.request(label,()=>{
        if(controller.signal.aborted||round!==item||p.correct)return false
        accept('家长确认')
      })
    }
    const btn=e.target.closest('[data-rl]')
    if(!btn)return
    const [id,v]=btn.dataset.rl.split(':')
    if(id==='exit')return close()
    if(locked||performance.now()<ignore)return
    switch(id){
      case 'restart':Object.assign(p,{turn:0,leg:0,errors:0});save();return render()
      case 'next':return advance()
      case 'hear':case 'slow':return listen(id==='slow')
      case 'recap':return Sound.say(round.target||round.audio)
      case 'aim':return shoot(+v)
      case 'ball':return note('从足球往球门滑动，松开射门。')
      case 'water':return note('把水滴拖到手掌上。')
      case 'hand':return chooseHand(v)
      case 'write':return write()
      case 'feel':
        if(!ready())return
        if(order[+v]!==round.answer)return wrong('再听一遍最后一句。'+round.tip)
        p.call=true;save();Sound.fx('click');return render()
      case 'show':voice.show=!voice.show;return radio()
      case 'sample':return Sound.say(round.target)
      case 'speak':case 'record':case 'play':return speak(id)
      case 'finish':return Sound.finishRecord()
      case 'manual':case 'auto':case 'cancel':stop();voice.manual=id==='manual';return radio()
      case 'self':if(voice.played&&voice.blob)accept('录音自评');return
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
