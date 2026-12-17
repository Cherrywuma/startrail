// Optional real-time practice. All battle state is local to one attempt.
(() => {
  'use strict'
  function open({root,unit,skin,exit,icon,soundBtn}){
    const $=s=>root.querySelector(s)
    const ctl=(id,txt,style='blue')=>`<button type="button" data-rush="${id}" class="${style}">${txt}</button>`
    const controller=new AbortController(), opts={signal:controller.signal}
    const deck=unit.vocab.map(([word,meaning])=>({word,meaning}))
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
    const escape=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;')
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
    let game,zone,hero,stick,overlay,note,words,wind,phase,serial=0,raf,last,time
    let hp,hits,spoken,streak,best,attempts,dodges,missed,roundDodge,targets,target,fast,manualCount
    let x,y,face,drag,dx,dy,warning,delay,choices,readyTime,recording,paused
    const active=()=>!controller.signal.aborted
    const movePhase=next=>{phase=game.dataset.phase=next}
    const show=html=>{overlay.hidden=false;overlay.innerHTML=`<section>${html}</section>`}
    const hide=()=>{overlay.hidden=true;overlay.innerHTML=''}
    function reset(){
      serial++
      cancelAnimationFrame(raf)
      Sound.stopVoice()
      recording=null
      drag=null
      warning=null
      paused=false
      hp=100;hits=spoken=streak=best=attempts=dodges=fast=manualCount=0
      missed=new Set()
      x=.5;y=.80;face=1;time=0;dx=dy=0;delay=2.1;roundDodge=false
      targets=Game.shuffled(deck).slice(0,6)
      root.innerHTML=`<div class="rush-game">
        <header class="bar">${ctl('exit',icon('back')+'<small>地图</small>','rush-back')}
          <h2 class="grow">疾风试炼</h2>${ctl('pause','暂停','ghost')}${soundBtn()}</header>
        <div class="rush-hud">
          <div>剑士　<strong data-rush-hp>100</strong><meter min="0" max="100" value="100"></meter></div>
          <b>第 <span class="rush-wave">1</span> 波</b>
          <div>霜翼龙　<strong class="rush-enemyhp">100</strong><meter min="0" max="100" value="100"></meter></div>
        </div>
        <div class="rush-zone">
          <div class="rush-dragon">${Fighters.draw('drake')}</div>
          <div class="rush-wind" hidden><i></i></div>
          <div class="rush-hero">${Fighters.draw('hero',skin)}</div>
          <div class="rush-words"></div>
          <div class="rush-status" role="status"></div>
          <div class="rush-combo"></div>
        </div>
        <div class="rush-control">
          <div class="rush-stick" aria-label="拖动摇杆控制方向"><i></i></div>
          <div><b class="rush-goal"></b><small class="rush-hint"></small></div>
          ${ctl('replay',icon('sound')+'重听','rush-replay')}
        </div>
        <div class="rush-layer" hidden></div>
      </div>`
      game=$('.rush-game');zone=$('.rush-zone');hero=$('.rush-hero');stick=$('.rush-stick')
      overlay=$('.rush-layer');note=$('.rush-status');words=$('.rush-words');wind=$('.rush-wind')
      choices=[]
      update()
      position()
    }
    function update(){
      const left=100-hits*10-spoken*20
      $('[data-rush-hp]').textContent=hp
      $('.rush-enemyhp').textContent=left
      const bars=game.querySelectorAll('meter')
      bars[0].value=hp;bars[1].value=left
      $('.rush-wave').textContent=Math.min(2,spoken+1)
      $('.rush-combo').textContent=streak>1?streak+' 连击':''
      $('.rush-goal').textContent=`快点 ${hits}/6　破盾 ${spoken}/2`
      $('.rush-hint').textContent=roundDodge?'本波闪避成功':'左右滑动，躲开红光'
    }
    function tell(text,bad=false){
      note.textContent=text
      note.classList.toggle('danger',bad)
    }
    function position(){
      hero.style.transform=`translate3d(${x*zone.clientWidth}px,${y*zone.clientHeight}px,0) translate(-50%,-50%) scaleX(${face})`
    }
    function steer(a,b){
      dx=a;dy=b
      if(Math.abs(dx)>.03)face=dx<0?-1:1
      stick.firstElementChild.style.transform=`translate(${dx*27}px,${dy*27}px)`
    }
    function release(){drag=null;steer(0,0)}
    function inField(){return !paused&&['audio','pick','hit','dodge','repeat'].includes(phase)}
    // The thumb stick steers continuously. A swipe in the scene moves immediately.
    function pointer(e){
      if(!drag||drag.id!==e.pointerId)return
      const a=e.clientX-drag.x,b=e.clientY-drag.y
      if(drag.joy){
        const size=Math.max(30,Math.hypot(a,b))
        steer(a/size,b/size)
      }else{
        if(Math.abs(a)>1)face=a<0?-1:1
        x=clamp(x+a/zone.clientWidth,.11,.89)
        y=clamp(y+b/zone.clientHeight,.70,.89)
        drag.x=e.clientX;drag.y=e.clientY
        position()
      }
    }
    root.addEventListener('pointerdown',e=>{
      if(!inField()||drag||e.target.closest('button'))return
      const joy=stick.contains(e.target)
      if(!joy&&!zone.contains(e.target))return
      const area=joy?stick:zone,box=area.getBoundingClientRect()
      drag={id:e.pointerId,joy,x:joy?box.left+box.width/2:e.clientX,y:joy?box.top+box.height/2:e.clientY}
      area.setPointerCapture(e.pointerId);pointer(e)
    },opts)
    root.addEventListener('pointermove',pointer,opts)
    for(const type of ['pointerup','pointercancel','lostpointercapture'])
      root.addEventListener(type,e=>{if(drag?.id===e.pointerId)release()},opts)
    function clearWind(){wind.hidden=true;warning=null;delay=3.6}
    function aim(){
      warning={x,time}
      wind.hidden=false
      wind.style.left=x*100+'%'
      wind.style.setProperty('--drop','0%')
    }
    function tick(now){
      if(!active()||paused||phase==='end')return
      raf=requestAnimationFrame(tick)
      const dt=Math.min(.055,(now-last)/1000)
      last=now
      if(!inField())return
      time+=dt
      x=clamp(x+dx*dt*.86,.11,.89)
      y=clamp(y+dy*dt*.58,.70,.89)
      position()
      choices.forEach((el,i)=>{
        const t=time*(1.05+spoken*.36)+i*2.1
        const sx=Math.sin(t)*.25*(zone.clientWidth-el.offsetWidth)
        const sy=Math.sin(t*1.4)*Math.min(10,zone.clientHeight*.018)
        if(!reduced)el.style.transform=`translate3d(${sx}px,${sy}px,0)`
      })
      if(!warning&&phase==='pick'&&(delay-=dt)<=0)aim()
      if(!warning)return
      const age=time-warning.time
      wind.style.setProperty('--drop',clamp((age-.7)/.77,0,1)*100+'%')
      if(age<1.47)return
      const safe=Math.abs(x-warning.x)>.145
      clearWind()
      if(safe){
        dodges++;roundDodge=true;update()
        if(phase!=='hit')tell('闪避成功 · 继续听音')
        if(phase==='dodge')voice()
      }else{
        hurt(18,'冰锥命中 −18 · 向侧面滑动')
        if(phase==='dodge')aim()
      }
    }
    function startLoop(){
      cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(tick)
    }
    function hurt(amount,text){
      hp=Math.max(0,hp-amount);streak=0
      tell(text,true);update();Sound.fx('hurt');burst(hero,'hurt')
      hero.animate([{filter:'brightness(3)'},{filter:'brightness(1)'}],300)
      if(!hp)end(false)
    }
    function strike(big){
      const foe=$('.rush-dragon')
      const beam=document.createElement('i')
      const w=zone.clientWidth,h=zone.clientHeight
      const a=(.5-x)*w,b=(.14-y)*h
      beam.className='rush-beam'+(big?' charged':'')
      Object.assign(beam.style,{left:x*w+'px',top:y*h+'px',width:Math.hypot(a,b)+'px',transform:`rotate(${Math.atan2(b,a)}rad)`})
      zone.append(beam)
      setTimeout(()=>beam.remove(),430)
      foe.animate([{filter:'brightness(3)'},{filter:'brightness(1)'}],400)
      Sound.fx(big?'crit':'attack');burst(foe,big?'crit':'attack')
    }
    async function listen(replay=false){
      const ticket=++serial
      movePhase('audio')
      if(!replay){
        target=targets[hits]
        const others=Game.shuffled(deck.filter(item=>item!==target)).slice(0,2)
        words.replaceChildren()
        choices=Game.shuffled([target,...others]).map((item,i)=>{
          const el=document.createElement('button')
          el.className='rush-word';el.dataset.rush='pick';el.textContent=item.word
          el.style.top=(26+14*i)+'%'
          words.append(el)
          return el
        })
        readyTime=null
      }
      tell('听声音，快点对应的单词')
      const ok=await Sound.say(target.word)
      if(ticket!==serial)return
      if(!ok){movePhase('repeat');tell('点击右下角重听',true);return}
      movePhase('pick')
      readyTime??=time
      tell('快点刚才听到的词')
    }
    async function pick(el){
      if(phase!=='pick')return
      const ticket=++serial
      movePhase('hit')
      attempts++
      if(el.textContent!==target.word){
        el.classList.add('wrong')
        missed.add(target.word)
        hurt(16,'点错 −16 · 再听一遍')
        await wait(750)
        if(ticket===serial)listen()
        return
      }
      if(time-readyTime<1.6)fast++
      hits++;streak++;best=Math.max(best,streak)
      el.classList.add('correct')
      tell(`${target.word} · ${target.meaning}`)
      update();strike(false)
      await wait(570)
      if(ticket!==serial)return
      if(hits%3!==0)return listen()
      words.replaceChildren();choices=[]
      if(roundDodge)return voice()
      movePhase('dodge');aim()
      tell('立即左右滑动，躲开红色冰锥！',true)
    }
    function promptVoice(body,detail=''){
      show(`<div class="rush-chant">${icon('mic')} 声波破盾 · ${spoken+1}/2</div>
        <h2 class="rush-target">${escape(target.word)}</h2>
        <small>${escape(target.meaning)}</small><p role="status">${escape(detail)}</p>${body}`)
    }
    function readyVoice(msg='跟读示范，匹配度达到 80 分即可破盾。'){
      const auto=Sound.canRecognize()
      promptVoice(`<div class="rush-actions">
        ${auto?ctl('speak',icon('mic')+' 开口跟读','gold'):''}
        ${ctl('record',icon('mic')+' 录音自评',auto?'ghost':'gold')}
        ${ctl('demo',icon('sound')+' 再听一次','ghost')}</div>
        <small>${auto?'识别服务可能联网，也可录音回放自评。':'请录下跟读声音，听完回放再自评。'}</small>`,msg)
      movePhase('voice')
    }
    async function voice(){
      release();clearWind();movePhase('example')
      const ticket=++serial
      promptVoice('','正在播放跟读示范…')
      const ok=await Sound.say(target.word)
      if(ticket!==serial)return
      readyVoice(ok?undefined:'刚才的目标词就是跟读词。点“再听一次”重播。')
    }
    async function cast(ok,msg,manual=false){
      const ticket=++serial
      movePhase('cast')
      if(!ok){
        missed.add(target.word);hurt(10,'跟读未命中')
        if(hp)readyVoice(msg+' · 生命 −10，再试一次。')
        return
      }
      if(manual)manualCount++
      spoken++;update();hide();strike(true)
      tell(msg+' · 破盾 −20')
      await wait(940)
      if(ticket!==serial)return
      if(spoken===2)return end(true)
      roundDodge=false;delay=1.35;update();listen()
    }
    // Where the recording codec can be decoded, reject silence before self-review.
    async function silent(blob){
      try{
        const ctx=new OfflineAudioContext(1,1,16000)
        const audio=await ctx.decodeAudioData(await blob.arrayBuffer())
        const samples=audio.getChannelData(0)
        let audible=0
        for(let i=0;i<samples.length;i+=320){
          let sum=0
          for(let j=i;j<Math.min(i+320,samples.length);j++)sum+=samples[j]*samples[j]
          if(sum/320>.000012&&++audible>=4)return false
        }
        return true
      }catch{return false}
    }
    async function useMic(mode){
      const ticket=++serial
      movePhase(mode)
      try{
        if(mode==='speak'){
          promptVoice(ctl('cancel','取消','ghost'),'正在听，请大声读出来…')
          const result=await Sound.recognize(target.word)
          if(ticket===serial)cast(result.score>=80,'跟读 '+result.score+' 分')
        }else if(mode==='record'){
          promptVoice(ctl('finish','结束录音','gold'),'请读出上方单词，最长录制 12 秒。')
          const blob=await Sound.record()
          if(ticket!==serial)return
          const empty=await silent(blob)
          if(ticket!==serial)return
          if(empty)return readyVoice('没有听到清晰的声音，请靠近麦克风重新跟读。')
          recording=blob
          movePhase('recorded')
          promptVoice(ctl('play','播放录音','gold')+ctl('cancel','重录','ghost'),'先听自己刚才读的声音。')
        }else{
          promptVoice('','正在回放…')
          const ok=await Sound.play(recording)
          if(ticket!==serial)return
          recording=null
          if(!ok)return readyVoice('回放失败，请重新录音。')
          movePhase('evaluate')
          promptVoice(ctl('yes','读对了','blue')+ctl('no','读错了','ghost'),'对照示范自评。本次不会生成机器评分。')
        }
      }catch(e){
        if(ticket===serial)readyVoice(e.message)
      }
    }
    function end(win){
      serial++;movePhase('end');release();clearWind();cancelAnimationFrame(raf)
      Sound.stopVoice();Sound.battle(false);Sound.fx(win?'win':'lose')
      show(`<div class="rush-result">${relic(win?'trophy':'sword')}
        <h2>${win?'试炼胜利':'再试一次'}</h2>
        <p>听音命中 ${hits}/${attempts}　快击 ${fast}　最高 ${best} 连击<br>
        闪避 ${dodges} 次　跟读破盾 ${spoken}/2${manualCount?'（自评 '+manualCount+' 次）':''}</p>
        ${missed.size?`<small>建议复习　${[...missed].map(escape).join(' · ')}</small>`:''}
        <p>试玩独立结算，不改变段位和地图进度。</p>
        ${ctl('start','再战一局','gold')+ctl('exit','返回地图','ghost')}</div>`)
    }
    function pause(){
      if(paused||['intro','end'].includes(phase))return
      paused=true;serial++;release();recording=null;clearWind()
      cancelAnimationFrame(raf);Sound.stopVoice();Sound.battle(false)
      show(`<h2>战斗暂停</h2><p>滑动角色或拖动摇杆避开红光，听音点词，开口破盾。</p>${ctl('resume','继续战斗','gold')+ctl('exit','退出试玩','ghost')}`)
    }
    function resume(){
      if(!paused)return
      paused=false;hide();Sound.battle(true);startLoop()
      if(spoken===2)return end(true)
      if(hits>spoken*3&&hits%3===0){
        if(roundDodge)return voice()
        movePhase('dodge');aim();tell('向侧面滑动，躲开红光！',true)
      }else listen()
    }
    function action(e){
      const el=e.target.closest('[data-rush]')
      if(!el)return
      const id=el.dataset.rush
      if(id==='exit'){
        serial++;controller.abort();cancelAnimationFrame(raf);recording=null;Sound.stopVoice();Sound.battle(false);exit()
        return
      }
      if(paused){if(id==='resume')resume();return}
      if(id==='pause')return pause()
      if(id==='start'&&['intro','end'].includes(phase)){
        reset();Sound.unlock();Sound.battle(true);startLoop();listen()
      }else if(id==='replay'&&['pick','repeat'].includes(phase))listen(true)
      else if(id==='pick')pick(el)
      else if(id==='demo'&&phase==='voice')voice()
      else if(['speak','record'].includes(id)&&phase==='voice')useMic(id)
      else if(id==='finish'&&phase==='record')Sound.finishRecord()
      else if(id==='play'&&phase==='recorded')useMic(id)
      else if(id==='cancel'){serial++;Sound.stopVoice();recording=null;readyVoice()}
      else if(['yes','no'].includes(id)&&phase==='evaluate')cast(id==='yes','录音自评',true)
    }
    root.addEventListener('click',action,opts)
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()},opts)
    window.addEventListener('pagehide',pause,opts)
    reset();movePhase('intro')
    show(`<div class="rush-title">${relic('sword')}<h2>疾风试炼</h2><small>Unit ${unit.unit} · 听说挑战</small></div>
      <ol><li><b>听音快点</b>　听完就点移动的单词，连续命中 3 个蓄满剑气。</li>
      <li><b>滑动转向</b>　拖动摇杆或在战场滑动，每波至少躲开一次红光。</li>
      <li><b>开口破盾</b>　跟读最后一个词释放技能。击破两层盾获胜。</li></ol>
      <small>试玩不影响正式进度。跟读需要麦克风。</small>
      ${ctl('start','开始试炼','gold')}${ctl('exit','返回地图','ghost')}`)
  }
  window.Rush={open}
})()
