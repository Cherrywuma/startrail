// Staged role-play. All prompts, English sentences and learning points live in content/.
(() => {
'use strict'
function city(){
  const tower=(x,y,k,levels)=>`<g transform="translate(${x},${y}) scale(${k})">
    <path d="M-20 0h40l9 170h-58Z" fill="#123543"/>
    ${Array.from({length:levels},(_,i)=>`<g transform="translate(0,${i*21}) scale(${1+i*.12},1)">
      <path d="M-18 0h36v18h-36z" fill="#775344"/>
      <path d="M-12 6v10m8-10v10m8-10v10m8-10v10" stroke="#ffce73" stroke-width="3"/>
      <path d="M0-18Q10 0 32-5L22 5H-22L-32-5Q-9 0 0-18" fill="#0a2533" stroke="#73c7bd"/>
    </g>`).join('')}
    <path d="M0-18V-38" stroke="#fed491"/><circle cy="-29" r="3" fill="#fff6af"/>
  </g>`
  const house=`<path d="M-8 68L110 79V152H-8Z" fill="#e2bc83"/>
    <path d="M-8 33Q55 67 136 49Q116 81 56 76L-8 70Z" fill="#0b2133" stroke="#a7e5cb" stroke-width="2"/>
    <path d="M0 55Q60 74 121 59" fill="none" stroke="#798c7b" stroke-width="3"/>
    <path d="M8 74V151M98 81V151" stroke="#652f27" stroke-width="8"/>
    <path d="M25 84H77V135H25Z" fill="#532e2a" stroke="#ffcf6d" stroke-width="3"/>
    <path d="M32 91H70V123H32Z" fill="#ffbb54"/>
    <path d="M32 107H70M42 91V123M59 91V123" stroke="#80422e" stroke-width="3"/>
    <g transform="translate(107 65)"><path d="M0 0V59" stroke="#edb55c" stroke-width="2"/>
    <ellipse cy="27" rx="25" ry="26" fill="url(#ln-glow)"/><ellipse cy="28" rx="10" ry="13" fill="#ee4925" stroke="#ffa345"/>
    <ellipse cy="28" rx="5" ry="13" fill="#ffb84f"/><path d="M-5 15H5M-5 41H5" stroke="#ffcf83" stroke-width="4"/></g>`
  return `<svg class="ln-city" viewBox="0 0 420 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="ln-sky" x2="0" y2="1"><stop stop-color="#081e37"/><stop offset=".64" stop-color="#4abaa8"/><stop offset="1" stop-color="#ffcc75"/></linearGradient>
    <radialGradient id="ln-glow"><stop stop-color="#ffcf69" stop-opacity=".96"/><stop offset="1" stop-color="#ffb953" stop-opacity="0"/></radialGradient></defs>
    <rect width="420" height="200" fill="url(#ln-sky)"/><circle cx="251" cy="49" r="66" fill="url(#ln-glow)"/><circle cx="251" cy="49" r="23" fill="#fff2c4"/>
    <path d="M0 91 54 35 72 46 81 33 128 88 159 54 195 78 220 84 261 71 282 76 327 34 359 59 380 53 420 87V164H0Z" fill="#215665"/>
    <path d="M0 103 71 76 97 81 148 99 175 88 209 111 243 99 286 61 316 86 355 75 420 118V162H0Z" fill="#1c464f"/>
    ${tower(165,46,.77,5)}${tower(270,89,.46,4)}${tower(212,101,.35,3)}
    <path d="M0 128L56 108 70 122 130 110 154 139 193 112 230 124 289 107 327 125 420 103V188H0Z" fill="#113c40"/>
    <path d="M120 30q14-6 23 5 3-12 14-11m102 9q9-2 12 5 1-7 8-9" fill="none" stroke="#c7f8db" stroke-width="1.6"/>
    <path d="M198 128H220L380 200H40Z" fill="#c1ad74"/><path d="M207 128L167 200M214 128L265 200M143 152H274M94 176H331" stroke="#65583c" fill="none"/>
    ${house}<g transform="translate(420 0) scale(-1 1)">${house}</g>
    ${Array.from({length:26},(_,i)=>`<circle class="ln-fire" cx="${(i*67+16)%420}" cy="${(i*13+12)%120}" r="${i%2+0.6}" fill="#ffec98" style="animation-delay:-${i*.31}s"/>`).join('')}
  </svg>`
}

function open({root,unit,exit,icon,soundBtn,esc,progress:p,save}){
  const data=window.LaneData[unit.id],rounds=data.rounds
  const $=s=>root.querySelector(s),bb=(id,body,cl='blue',attr='')=>`<button data-lane="${id}" class="${cl}" ${attr}>${body}</button>`
  const abort=new AbortController(),opts={signal:abort.signal}
  let selected=[],pieces=[],voice={},ticket=0,drag,ignore=0
  p.step??=0;p.phase??='build';p.walls??=[0,0];p.result??={}
  const current=()=>rounds[p.step]
  function stop(){ticket++;Sound.stopVoice();voice={}}
  function leave(){stop();abort.abort();exit()}
  function frame(html){
    const wall=p.phase==='wall'
    const left=wall?p.walls[0]:p.step>=2?data.ruler:0
    const right=wall?p.walls[1]:p.step>=2?data.ruler:0
    const side=(i,n)=>`<div class="ln-wall ${i?'ln-east':'ln-west'}" style="--dist:${n*10}%" data-side="${i}">
      <span>${i?'吴':'张'}</span>${wall?`<input type="range" class="ln-handle" min="0" max="4" step="1" value="${n}" aria-label="${i?'吴':'张'}家让出的距离">`:''}</div>`
    root.innerHTML=`<section class="ln-page"><header class="bar">
      ${bb('leave',icon('back'),'iconbtn','aria-label="返回地图"')}
      <div class="grow"><h2>${esc(data.title)} <em>·</em> 同心剧场</h2><small>Unit ${unit.unit}　课文情境改编</small></div>${soundBtn()}</header>
      <div class="ln-view ${wall?'ln-active':''}">${city()}${side(0,left)+side(1,right)}</div>
      <div class="ln-track">${[...rounds.map(r=>r.title)].map((t,i)=>`<span class="${p.step>i?'done':p.step===i?'now':''}">${i+1}　${esc(t)}</span>`).join('')}</div>
      <div class="ln-panel">${html}</div></section>`
    window.scrollTo(0,0)
  }
  function start(){
    stop()
    const r=current()
    if(!r)return end()
    if(p.phase==='wall')return wall()
    if(p.phase==='voice')return speak()
    if(p.phase==='reply')return reply()
    selected=[];pieces=Game.shuffled(r.chunks.concat(r.decoys))
    frame(`<small>P${r.page}　拼出一句提议</small><p>${esc(r.story)}</p>
      <div class="ln-answer"></div><div class="ln-pot"></div>
      <p class="ln-note" role="status">拖入或点选词块拼句，点上方的词可以撤回。</p>
      ${bb('check','确认这句话','gold')}${bb('help','看句式提示','ln-link')}${window.Guardian.button('pass')}`)
    renderWords()
  }
  function renderWords(){
    $('.ln-answer').innerHTML=selected.map((x,i)=>bb('undo:'+i,esc(pieces[x]),'ln-token')).join('')||'<span>把词块拖到这里</span>'
    $('.ln-pot').innerHTML=pieces.map((v,i)=>bb('piece:'+i,esc(v),'ln-token',selected.includes(i)?'disabled':'')).join('')
    $('[data-lane=check]').disabled=!selected.length
  }
  function pick(i){
    if(!selected.includes(i)){selected.push(i);Sound.fx('click');renderWords()}
  }
  function check(){
    const r=current()
    if(selected.map(i=>pieces[i]).join(' ')!==r.target){
      const n=r.chunks.findIndex((s,i)=>pieces[selected[i]]!==s)
      $('.ln-note').textContent=`检查第 ${n<0?r.chunks.length+1:n+1} 个词块。${r.tip}`
      p.misses=(p.misses||0)+1;save();return
    }
    startVoice()
  }
  function startVoice(approved=false){
    if(approved)voice.note='拼句已由家长确认。试着把这句建议说出来。'
    Sound.fx('attack');p.phase='voice';save();speak()
    Sound.say(current().target)
  }
  function speak(){
    const r=current()
    const manual=voice.manual||!Sound.canRecognize()
    let controls
    if(voice.busy)controls=bb(voice.busy==='record'?'finish':'cancel',voice.busy==='record'?'停止录音':'正在听 · 取消','blue fill live')
    else if(voice.listened)controls=`<p>听到提建议的句式和关键动作了吗？</p>${bb('self','能听懂','blue')} ${bb('manual','再录一次','ghost')}`
    else if(manual)controls=`${voice.blob?bb('play','回放并自评','blue fill'):''}${bb('record',icon('mic')+' 录音表演','blue fill')}
      <small>录音仅在本次练习内回放。${voice.noMic?'麦克风不可用时，请家长在旁听读后评价。':''}</small>
      ${Sound.canRecognize()?bb('auto','改用语音识别','ln-link'):''}`
    else controls=`${bb('speak',icon('mic')+' 说给对方听','gold')}<small>意思说清楚就好，没听清可重试。浏览器识别可能联网。</small>${bb('manual','录音回放自评','ln-link')}`
    frame(`<small>P${r.page}　轮到你说</small><p>${esc(r.story)}</p><div class="ln-saying">
      ${voice.hide?'试着把刚才的建议说完整。':esc(r.target)}</div>
      ${voice.busy?'':`<div class="ln-tools">${bb('model',icon('sound')+' 再听一次','ghost')+bb('hide',voice.hide?'看原句':'遮住英文','ghost')}</div>`}
      <p class="ln-note" role="status">${esc(voice.note)}</p>${controls}${window.Guardian.button('pass')}`)
  }
  async function mic(mode){
    if(voice.busy)return
    const t=++ticket,r=current()
    voice.busy=mode;voice.note='';speak()
    try{
      if(mode==='speak'){
        const res=await Sound.recognize(r.target,r.focus)
        if(t!==ticket)return
        if(res.ok)return accept('识别')
        voice.note='听到了「'+res.text+'」。留意关键动作，再试一次。'
      }else if(mode==='record'){
        const blob=await Sound.record()
        if(t!==ticket)return
        const silent=await Sound.silent(blob)
        if(t!==ticket)return
        if(silent)voice.note='没听清，请靠近麦克风再试。'
        else voice.blob=blob
      }else{
        const ok=await Sound.play(voice.blob)
        if(t!==ticket)return
        if(ok)voice.listened=true
        else voice.note='回放未完成，请再试。'
      }
    }catch(e){if(t!==ticket)return;voice.note=e.message;if(mode==='record')voice.noMic=true}
    if(t===ticket){voice.busy='';speak()}
  }
  function accept(method){
    stop();p.result[p.step]=method;p.phase='reply';save();Sound.fx('break');reply()
  }
  function reply(){
    const r=current()
    frame(`<small>对方回应了 · ${esc(p.result[p.step])}</small><p>${esc(r.target)}</p>
      <div class="ln-saying">${esc(r.reply)}</div><p>${esc(r.cn)}</p>${bb('reply',icon('sound')+' 再听一次','ghost')}
      <p class="ln-note">${esc(r.note)}</p>${bb('next',p.step===1?'动手让出一条巷':p.step===rounds.length-1?'完成剧场':'下一幕','gold')}`)
    Sound.say(r.reply)
  }
  function wall(){
    frame(`<small>P76　把两家的承诺变成行动</small><p>听两家人怎么做。手指拖动上方两面墙，每一格是一尺。也可以用下方按钮微调。</p>
      ${bb('listen',icon('sound')+' 再听一次','ghost')}
      <div class="ln-adjust">${p.walls.map((n,i)=>`<div>${bb('dec:'+i,'−','blue','aria-label="减少一尺"')}<b>${i?'吴':'张'}家 <em>${n}</em></b>${bb('inc:'+i,'＋','blue','aria-label="多让一尺"')}</div>`).join('')}</div>
      <div class="ln-ticks"></div><p role="status" class="ln-note">两边的做法一样吗？听听数字和动作。</p>
      ${bb('seal','看看小巷通了吗','gold')}${bb('translate','看双语提示','ln-link')}`)
    update();Sound.say(data.instructions)
  }
  function update(){
    const width=p.walls[0]+p.walls[1]
    $('.ln-ticks').innerHTML=Array.from({length:8},(_,i)=>`<i class="${i<width?'lit':''}"></i>`).join('')+`<b>共 ${width} 尺</b>`
    for(let i=0;i<2;i++){
      const el=$('[data-side="'+i+'"]')
      el.style.setProperty('--dist',p.walls[i]*10+'%')
      el.querySelector('input').value=p.walls[i]
      root.querySelectorAll('.ln-adjust em')[i].textContent=p.walls[i]
    }
  }
  function move(i,n){
    const v=Math.max(0,Math.min(4,n))
    if(p.walls[i]!==v){p.walls[i]=v;Sound.fx('click');save()}
    update()
  }
  function seal(){
    if(p.walls.every(n=>n===data.ruler)){
      Sound.fx('win');p.step++;p.phase='build';save();start()
      $('.ln-note').textContent='两家各退三尺，六尺巷就这样形成了。现在换一个生活场景。'
      return
    }
    $('.ln-note').textContent=p.walls[0]+p.walls[1]===data.ruler*2?'总宽对了。do the same 表示两家做法一样，还得看看每家退了几尺。':'再听 three chi，说的是一家让出的距离。两家加起来会是多少？'
  }
  function end(){
    frame(`<small>四幕完成 · 留出彼此的空间</small><h2>巷通了，话也说开了</h2>
      <p>换个角色，想想邻居或同桌会怎么答。请家人说一个小困难，你用两种句式分别提一次建议。</p>
      ${rounds.map((r,i)=>bb('review:'+i,icon('sound')+esc(r.target),'ln-review')).join('')}
      ${bb('leave','收好剧本，返回地图','gold')}${bb('restart','重新表演','ln-link')}`)
  }

  root.addEventListener('click',e=>{
    if(e.target.closest('[data-parent="pass"]')){
      const r=current(),phase=p.phase
      if(!r||!['build','voice'].includes(phase))return
      if(voice.busy){stop();speak()}else Sound.stopVoice()
      const label=data.title+' · '+r.title+(phase==='build'?' · 拼句':' · 口语')
      return window.Guardian.request(label,()=>{
        if(abort.signal.aborted||phase!==p.phase||r!==current())return false
        if(phase==='build')startVoice(true)
        else accept('家长确认')
      })
    }
    const el=e.target.closest('[data-lane]')
    if(!el||el.disabled||!root.contains(el))return
    const [id,which]=el.dataset.lane.split(':'),i=Number(which)
    Sound.unlock()
    switch(id){
      case 'leave':return leave()
      case 'piece':if(performance.now()>ignore)pick(i);return
      case 'undo':selected.splice(i,1);renderWords();return
      case 'help':$('.ln-note').textContent=current().tip;return
      case 'check':return check()
      case 'model':return Sound.say(current().target)
      case 'hide':voice.hide=!voice.hide;return speak()
      case 'speak':case 'record':case 'play':return mic(id)
      case 'finish':return Sound.finishRecord()
      case 'manual':case 'cancel':case 'auto':stop();voice.manual=id==='manual';return speak()
      case 'self':if(voice.listened&&voice.blob)accept('录音自评');return
      case 'reply':return Sound.say(current().reply)
      case 'next':
        if(p.step===1)p.phase='wall'
        else{p.phase='build';p.step++}
        save();return start()
      case 'dec':case 'inc':return move(i,p.walls[i]+(id==='inc'?1:-1))
      case 'seal':return seal()
      case 'listen':return Sound.say(data.instructions)
      case 'translate':$('.ln-note').textContent=data.instructions+'　张家后退三尺，吴家也这么做。';return
      case 'review':return Sound.say(rounds[i].target)
      case 'restart':p.step=0;p.walls=[0,0];p.phase='build';save();return start()
    }
  },opts)
  root.addEventListener('input',e=>{
    if(e.target.matches('.ln-handle'))move(+e.target.parentElement.dataset.side,Number(e.target.value))
  },opts)
  root.addEventListener('pointerdown',e=>{
    const el=e.target.closest('.ln-active .ln-wall, .ln-pot .ln-token:enabled')
    if(!el||drag||e.button!==0)return
    const side=el.dataset.side
    drag={el,id:e.pointerId,x:e.clientX,y:e.clientY,side,old:p.walls[side]}
    el.setPointerCapture(e.pointerId)
    if(side!=null)e.preventDefault()
  },opts)
  root.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const {el,x,y,side,old}=drag,dx=e.clientX-x,dy=e.clientY-y
    if(side!=null){
      const offset=dx/($('.ln-view').clientWidth*.1)*(side==='0'?-1:1)
      move(+side,Math.round(old+offset));return
    }
    if(Math.hypot(dx,dy)>7||drag.gesture){
      drag.gesture=true
      el.style.translate=`${dx}px ${dy}px`
      el.style.zIndex=6
      const rect=$('.ln-answer').getBoundingClientRect()
      drag.inside=e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top-10&&e.clientY<=rect.bottom+10
      $('.ln-answer').classList.toggle('ln-light',drag.inside)
    }
  },opts)
  const up=e=>{
    if(drag?.id!==e.pointerId)return
    const {el,gesture,inside}=drag
    drag=null
    if(gesture){
      el.style.translate='';el.style.zIndex=''
      $('.ln-answer')?.classList.remove('ln-light')
      if(inside&&e.type==='pointerup')pick(Number(el.dataset.lane.split(':')[1]))
      else ignore=performance.now()+100
    }
  }
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(ev,up,opts)
  start()
}
window.Lane=Object.freeze({open})
})()
