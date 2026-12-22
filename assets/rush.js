// Encounter state is temporary. Only learning records persist, separate from campaign progress.
(() => {
  'use strict'
  function open({root,unit,skin,heroArt,exit,icon,soundBtn,progress={},save=()=>{}}){
    const $=s=>root.querySelector(s)
    const ctl=(id,txt,style='blue')=>`<button type="button" data-rush="${id}" class="${style}">${txt}</button>`
    const controller=new AbortController(), opts={signal:controller.signal}
    const notes=window.RushLessons?.[unit.id]||{}
    const deck=unit.vocab.map(([word,meaning])=>({word,meaning,...notes[word]}))
    const memory=progress.words??={}
    const stats=progress.totals??={played:0,win:0,writing:0,fast:0,best:0}
    const labels={sound:'听音',sense:'辨义',voice:'跟读',speak:'表达',write:'听写'}
    const pending=(item,key)=>Boolean(memory[item.word]?.[key]?.due)
    const dueFor=item=>Object.keys(labels).filter(key=>pending(item,key))
    const dueItems=()=>deck.filter(item=>dueFor(item).length)
    const singles=deck.filter(item=>/^[a-z]+$/i.test(item.word))
    const phrases=deck.filter(item=>item.phrase)
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
    const escape=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;')
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
    let game,zone,hero,stick,overlay,note,words,wind,phase,serial=0,raf,last,time
    let hp,hits,spoken,streak,best,dodges,missed,roundDodge,targets,target,fast,manualCount,parentCount
    let chosen
    let x,y,face,drag,dx,dy,warning,delay,choices,readyTime,recording,paused,options
    let first,wrong,spokenText,revealed,spokenRetry,copy,inkAttempts,dictation,skillTry,spokenFirst
    let impulse,sessionId,judged=null
    const active=()=>!controller.signal.aborted
    const movePhase=next=>{
      phase=game.dataset.phase=next
      $('[data-rush="pause"]').hidden=['intro','end','journal','review','ink','inkOpen','inkError'].includes(next)
      $('.rush-replay').disabled=!['pick','repeat'].includes(next)
      if(!inField())release()
    }
    const show=html=>{
      overlay.hidden=false;overlay.innerHTML=`<section>${html}</section>`
      overlay.scrollTop=0
    }
    const hide=()=>{overlay.hidden=true;overlay.innerHTML=''}
    const soundRound=()=>hits<3
    function track(item,key,ok,independent=true){
      const book=memory[item.word]??={}
      const score=book[key]??={first:0,tried:0,misses:0}
      score.last=Date.now()
      if(score.run!==sessionId){
        score.tried++
        if(ok&&independent)score.first++
        score.run=sessionId
      }
      if(!ok){score.due=true;score.misses++}
      else if(independent)score.due=false
      else score.assisted=(score.assisted||0)+1
      save()
    }
    // Keep what the first failed judgement of this prompt will change, so a parent can undo it.
    function remember(item){
      judged??={hp,streak,best,fast,item,book:memory[item.word]&&structuredCopy(memory[item.word]),
        missed:missed.has(item.word),stats:{...stats},inkAttempts}
    }
    function restore(){
      const old=judged
      judged=null
      if(!old)return
      hp=old.hp;streak=old.streak;best=old.best;fast=old.fast;inkAttempts=old.inkAttempts
      if(old.book)memory[old.item.word]=old.book
      else delete memory[old.item.word]
      if(!old.missed)missed.delete(old.item.word)
      Object.assign(stats,old.stats)
    }
    const structuredCopy=v=>JSON.parse(JSON.stringify(v))
    // Weak words lead the queue, followed by unseen and least-recently practised words.
    function select(pool,skill,except=[]){
      const rank=item=>{
        const score=memory[item.word]?.[skill]
        return [score?.due?0:score?.tried?2:1,score?.last||0]
      }
      const available=pool.filter(item=>!except.includes(item))
      return Game.shuffled(available).sort((a,b)=>{
        const [pa,ta]=rank(a),[pb,tb]=rank(b)
        return pa-pb||ta-tb
      })[0]
    }
    function plan(){
      // Delayed dictation is drawn from a single-word target in wave one.
      const ink=select(singles.filter(item=>pending(item,'write')),'write')
      const line=select(phrases.length?phrases:deck,'speak',ink?[ink]:[])
      const speak=select(deck,'voice',[line,ink])
      const one=ink||select(singles,'sound',[speak,line])
      const two=select(deck,'sound',[one,speak,line])
      const three=select(deck,'sense',[one,two,speak,line])
      return [one,two,speak,null,three,line]
    }
    function linkWaves(){
      const earlier=targets.slice(0,3)
      const errors=earlier.filter(item=>pending(item,'sound'))
      // Revisit a first-wave word with a different cue. Leave two more tasks before dictation.
      targets[3]=select(errors.length?errors:earlier,'sense')
      const eligible=earlier.filter(item=>singles.includes(item))
      copy=select(eligible.filter(item=>pending(item,'write')),'write')
        ||select(eligible.filter(item=>missed.has(item.word)),'write')
        ||select(eligible,'write')
    }
    function distractors(){
      const contrast=Game.shuffled(deck.filter(item=>item!==target))
      // Prefer peers such as calendar months over unrelated easy guesses.
      const relevance=item=>(target.group&&item.group===target.group?4:0)
        +(item.word[0].toLowerCase()===target.word[0].toLowerCase()?1:0)
        +(item.word.includes(target.word)||target.word.includes(item.word)?3:0)
      contrast.sort((a,b)=>relevance(b)-relevance(a))
      return Game.shuffled([target,...contrast.slice(0,2)])
    }
    function reset(){
      serial++
      cancelAnimationFrame(raf)
      Sound.stopVoice()
      recording=null
      drag=null
      warning=null
      paused=false
      hp=100;hits=spoken=streak=best=dodges=fast=manualCount=parentCount=0
      missed=new Set();first=[0,0];skillTry=[0,0]
      wrong=false;spokenRetry=false;revealed=false;spokenFirst=inkAttempts=0
      dictation=null;copy=null;impulse=null;judged=null
      x=.5;y=.80;face=1;time=0;dx=dy=0;delay=2.1;roundDodge=false
      targets=[]
      root.innerHTML=`<div class="rush-game">
        <header class="bar">${ctl('exit',icon('back')+'<small>地图</small>','rush-back')}
          <h2 class="grow">疾风试炼</h2>${ctl('pause','暂停','ghost')}${soundBtn()}</header>
        <div class="rush-hud">
          <div>剑士　<strong data-rush-hp>100</strong><meter min="0" max="100" value="100"></meter></div>
          <div class="rush-mission"><b class="rush-wave"></b><div class="rush-charge"></div></div>
          <div>霜翼龙　<strong class="rush-enemyhp">100</strong><meter min="0" max="100" value="100"></meter></div>
        </div>
        <div class="rush-zone">
          <div class="rush-dragon">${Fighters.draw('drake')}</div>
          <div class="rush-wind" hidden><i></i></div>
          <div class="rush-hero">${heroArt||Fighters.draw('hero',skin)}</div>
          <div class="rush-words"></div>
          <div class="rush-status" role="status"></div>
          <div class="rush-alert" role="status" hidden>滑出红光</div>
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
      $('.rush-wave').textContent=spoken===2?'听写封印':spoken?'听音找义':'听音找词'
      $('.rush-charge').innerHTML=Array.from({length:3},(_,i)=>`<i class="${hits-3*spoken>i?'lit':''}"></i>`).join('')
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
    function release(){drag=null;impulse=null;steer(0,0)}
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
      const token=e.target.closest('.rush-word')
      if(token&&phase==='pick'&&e.pointerType==='touch'){
        impulse={el:token,x:e.clientX,y:e.clientY,id:e.pointerId}
        token.setPointerCapture(e.pointerId)
        return
      }
      if(!inField()||drag||e.target.closest('button'))return
      const joy=stick.contains(e.target)
      if(!joy&&!zone.contains(e.target))return
      const area=joy?stick:zone,box=area.getBoundingClientRect()
      drag={id:e.pointerId,joy,x:joy?box.left+box.width/2:e.clientX,y:joy?box.top+box.height/2:e.clientY}
      area.setPointerCapture(e.pointerId);pointer(e)
    },opts)
    root.addEventListener('pointermove',pointer,opts)
    root.addEventListener('pointerup',e=>{
      if(impulse?.id!==e.pointerId)return
      const press=impulse;impulse=null
      // A moving chip should still register when it travels under a stationary finger.
      if(Math.hypot(e.clientX-press.x,e.clientY-press.y)<25)pick(press.el)
    },opts)
    for(const type of ['pointerup','pointercancel','lostpointercapture'])
      root.addEventListener(type,e=>{
        if(drag?.id===e.pointerId)release()
        if(impulse?.id===e.pointerId)impulse=null
      },opts)
    function clearWind(){wind.hidden=true;$('.rush-alert').hidden=true;warning=null;delay=3.6}
    function aim(){
      warning={x,time}
      wind.hidden=false
      wind.style.left=x*100+'%'
      wind.style.setProperty('--drop','0%')
      const alert=$('.rush-alert')
      alert.textContent=x>.5?'‹ 向左闪避':'向右闪避 ›'
      alert.hidden=false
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
        const gap=Math.max(0,(zone.clientHeight*.145-el.offsetHeight-3)/2)
        const sy=Math.sin(t*1.4)*Math.min(10,gap)
        if(!reduced)el.style.transform=`translate3d(${sx}px,${sy}px,0)`
      })
      if(!warning&&phase==='pick'&&readyTime!=null&&(delay-=dt)<=0)aim()
      if(!warning)return
      const age=time-warning.time
      wind.style.setProperty('--drop',clamp((age-.7)/.77,0,1)*100+'%')
      if(age<1.47)return
      const safe=Math.abs(x-warning.x)>.145
      clearWind()
      if(safe){
        dodges++;roundDodge=true;update()
        if(phase==='pick')tell(soundRound()?'闪避成功 · 找英文':'闪避成功 · 找中文')
        if(phase==='dodge')voice()
      }else{
        hurt(18,'冰锥命中 −18 · 向侧面滑动')
        if(hp&&phase==='dodge')aim()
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
        options=distractors()
        words.replaceChildren()
        choices=options.map((item,i)=>{
          const el=document.createElement('button')
          el.className='rush-word';el.dataset.rush='pick'
          el.textContent=soundRound()?item.word:item.meaning
          el.style.top=(25+14.5*i)+'%'
          words.append(el)
          return el
        })
        readyTime=null
      }
      tell(soundRound()?'听英文，锁定拼写':'听英文，锁定中文意思')
      // Targets are live while the word plays. The replay button repeats it.
      const playing=Sound.say(target.word,replay)
      movePhase('pick')
      const ok=await playing
      if(ticket!==serial)return
      // The speed bonus and the next attack wait until the word has been heard once.
      readyTime??=time
      if(!ok&&phase==='pick')tell('点击右下角再听一次',true)
    }
    function explain(itemChosen){
      chosen=itemChosen
      movePhase('review');clearWind()
      const option=(item,title,id)=>ctl(id,
        `${icon('sound')}<span><small>${title}</small><b>${escape(item.word)}</b> · ${escape(item.meaning)}</span>`,
        'rush-contrast '+id)
      show(`<h2>听一听，辨一辨</h2><p>${soundRound()?'辨认拼写':'分清词义'} · 生命 −16</p>
        ${option(target,'刚才听到的词','hearTarget')}
        ${option(chosen,'你点的是','hearChoice')}
        ${target.tip?`<p class="rush-tip">P${target.page}　${escape(target.tip)}</p>`:''}
        ${ctl('retry','重新听音','gold')}`)
      Sound.say(target.word,true)
    }
    async function pick(el){
      if(phase!=='pick'||!choices.includes(el)||paused)return
      const ticket=++serial
      movePhase('hit')
      const selected=options[choices.indexOf(el)],correct=selected===target
      if(!wrong)skillTry[spoken]++
      track(target,soundRound()?'sound':'sense',correct,!wrong)
      if(!correct){
        el.classList.add('wrong')
        missed.add(target.word);wrong=true
        clearWind();hurt(16,'点错 −16 · 比较这两个词')
        if(!hp)return
        await wait(320)
        if(ticket===serial)explain(selected)
        return
      }
      const quick=!wrong&&(readyTime==null||time-readyTime<1.6)
      if(quick)fast++
      if(!wrong)first[spoken]++
      wrong=false
      hits++;streak++;best=Math.max(best,streak)
      el.classList.add('correct')
      tell(`${quick?'快击　':''}${target.word} · ${target.meaning}`)
      update();strike(false)
      await wait(750)
      if(ticket!==serial)return
      if(hits%3!==0)return listen()
      words.replaceChildren();choices=[]
      revealed=false;spokenRetry=false
      if(roundDodge)return voice()
      movePhase('dodge');aim()
      tell('滑开红光，解锁声波技能',true)
    }
    function promptVoice(body,detail=''){
      const speakFirst=spoken===1&&!revealed
      const hint=spoken===1&&target.cue?target.cue:target.meaning
      const targetLabel=speakFirst?'请用英语说':spokenText
      show(`<div class="rush-chant">${icon('mic')} ${spoken===0?'听读破盾':'看义开口'} · ${spoken+1}/2</div>
        <h2 class="rush-target">${escape(targetLabel)}</h2>
        <strong class="rush-cue">${escape(hint)}</strong>
        ${target.tip&&!speakFirst?`<p class="rush-tip">P${target.page}　${escape(target.tip)}</p>`:''}
        <p role="status">${escape(detail)}</p>${body}`)
    }
    function readyVoice(msg){
      const hidden=spoken===1&&!revealed
      const auto=Sound.canRecognize()
      promptVoice(`<div class="rush-actions">
        ${auto?ctl('speak',icon('mic')+(hidden?' 直接说英语':' 开口跟读'),'gold'):''}
        ${ctl('record',icon('mic')+' 录音自评',auto?'ghost':'gold')}
        ${ctl('demo',icon('sound')+(hidden?' 听提示':' 再听一次'),'ghost')}</div>
        <small>${auto?'识别可能联网。听错时可改用录音自评。':'请录下自己的声音，听完回放再自评。'}</small>${Guardian.button('rush')}`,
        msg||(hidden?'先凭记忆说。卡住了可以听提示。':auto?
          '读出关键词就能破盾。轻微口音或漏读冠词都没关系。':'对照示范跟读，再回听自己的声音。'))
      movePhase('voice')
    }
    async function voice(demo=false){
      release();clearWind();movePhase('example')
      const ticket=++serial
      spokenText=spoken===1&&target.phrase?target.phrase:target.word
      if(spoken===1&&!demo&&!revealed)return readyVoice()
      if(demo)revealed=true
      const playing=Sound.say(spokenText,demo)
      readyVoice()
      if(!await playing&&ticket===serial&&phase==='voice'&&!document.querySelector('#guardian'))
        readyVoice('示范未播放完。点“再听一次”重播。')
    }
    async function cast(ok,msg,manual=false){
      const ticket=++serial
      movePhase('cast')
      const solo=!spokenRetry&&!(spoken===1&&revealed)
      if(!ok)remember(target)
      else if(manual==='parent')restore()
      else judged=null
      track(target,spoken?'speak':'voice',ok,solo&&!manual)
      if(!ok){
        const retryFree=!spokenRetry
        spokenRetry=true;revealed=true
        missed.add(target.word)
        if(!retryFree)hurt(10,'跟读未命中')
        if(hp)readyVoice(msg+(retryFree?' · 首次不扣血，再试一次。':' · 生命 −10，再试一次。'))
        return
      }
      if(manual==='parent')parentCount++
      else if(manual)manualCount++
      else if(solo)spokenFirst++
      if(!spoken){
        linkWaves()
        roundDodge=false;delay=1.35
      }
      spoken++;update();hide();strike(true)
      tell(msg+' · 破盾 −20')
      await wait(930)
      if(ticket!==serial)return
      if(spoken===2)return inkPrompt()
      update();listen()
    }
    async function useMic(mode){
      const ticket=++serial
      movePhase(mode)
      try{
        if(mode==='speak'){
          promptVoice(ctl('cancel','取消','ghost'),'正在听，请说英语…')
          const {ok,text,missing}=await Sound.recognize(spokenText,spoken===1?target.focus:undefined)
          if(ticket!==serial)return
          cast(ok,ok?'听到关键词了':`听到「${text}」${missing?'，再读清 '+missing:''}`)
        }else if(mode==='record'){
          promptVoice(ctl('finish','结束录音','gold'),'请说英语，最长录制 12 秒。')
          const blob=await Sound.record()
          if(ticket!==serial)return
          const empty=await Sound.silent(blob)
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
          revealed=true
          movePhase('evaluate')
          promptVoice(ctl('reference','再听示范','ghost')+ctl('yes','读对了','blue')+ctl('no','读错了','ghost')+Guardian.button('rush'),
            '听得懂意思就可以。录音自评不会记作机器识别成绩。')
        }
      }catch(e){
        if(ticket===serial)readyVoice(e.message)
      }
    }
    function inkPrompt(){
      serial++
      movePhase('ink')
      clearWind();cancelAnimationFrame(raf)
      Sound.stopVoice();Sound.battle(false)
      words.replaceChildren()
      note.textContent=''
      show(`<div class="rush-chant">${icon('pen')} 终章 · 听写封印</div>
        <h2>两层护盾已破</h2>
        <p>第一波有个单词悄悄回来了。<br>听它的读音，在画布上一口气写完整词。</p>
        <small>留心大小写。跳过的词会留到下次再练。</small>
        ${ctl('ink','开始听写','gold')}${ctl('defer','稍后再练','ghost')}${Guardian.button('rush')}`)
    }
    function writingHint(value){
      const answer=copy.word
      if(answer.toLowerCase()===value.toLowerCase()){
        return answer[0]===answer[0].toUpperCase()
          ?'首字母需要大写，再检查其余字母的大小写。':'这个词用小写，检查大小写。'
      }
      let i=0
      while(i<answer.length&&value[i]===answer[i])i++
      if(value.slice(i)===answer.slice(i+1))return `第 ${i+1} 个位置少了一个 ${answer[i]}。`
      if(value.slice(i+1)===answer.slice(i))return `第 ${i+1} 个位置多了一个 ${value[i]}。`
      if(value[i+1]===answer[i]&&value[i]===answer[i+1]&&value.slice(i+2)===answer.slice(i+2))
        return `第 ${i+1} 和 ${i+2} 个字母顺序颠倒了。`
      return `先看第 ${i+1} 个字母，再核对后半个词。`
    }
    function confirmInk(){
      if(!active()||paused||!['ink','inkError','inkOpen'].includes(phase))return false
      restore()
      inkAttempts++
      dictation={ok:true,mode:'parent'}
      track(copy,'write',true,false)
      end(true)
    }
    function write(){
      if(!window.Ink?.open){
        show(`<h2>手写组件未加载</h2><p>请检查网络后重试。此词将留到下次练习。</p>
          ${ctl('ink','重新尝试','blue')}${ctl('defer','稍后再练','ghost')}${Guardian.button('rush')}`)
        return
      }
      const ticket=++serial
      movePhase('inkOpen')
      Sound.stopVoice()
      show('<h2>听音写词</h2><p>根据发音写出刚才遇见的单词。</p>')
      window.Ink.open({
        word:copy.word,hint:copy.meaning,onParent:confirmInk,
        onClose(){if(ticket===serial)inkPrompt()},
        onResult({ok,value,mode}){
          if(ticket!==serial)return
          serial++
          if(!ok)remember(copy)
          inkAttempts++
          dictation={ok,mode}
          track(copy,'write',ok,inkAttempts===1)
          if(ok)return end(true)
          missed.add(copy.word)
          movePhase('inkError')
          show(`<div class="rush-chant">听写订正 · ${escape(copy.meaning)}</div>
            <h2 class="rush-target">${escape(copy.word)}</h2>
            <small class="rush-written">你的拼写　${escape(value)}</small>
            <p>${escape(writingHint(value))}</p>
            ${copy.tip?`<p class="rush-tip">${escape(copy.tip)}</p>`:''}
            <small>订正后下次还会再听写，看看能否独立写对。</small>
            ${ctl('ink','遮住答案重写','gold')+ctl('defer','稍后再练','ghost')}${Guardian.button('rush')}`)
        }
      })
    }
    function end(win){
      serial++;movePhase('end');clearWind();cancelAnimationFrame(raf)
      Sound.stopVoice();Sound.battle(false);Sound.fx(win?'win':spoken===2?'break':'lose')
      stats.played++
      if(win)stats.win++
      if(dictation?.ok&&dictation.mode!=='parent'&&inkAttempts===1)stats.writing++
      stats.fast+=fast
      stats.best=Math.max(stats.best,best)
      save()
      results()
    }
    const spokenDefeat=()=>phase==='end'&&!hp&&judged&&spoken<2
    function results(){
      const completed=spoken===2,win=completed&&dictation?.ok
      const ratio=i=>skillTry[i]?first[i]+'/'+skillTry[i]:'—'
      const writing=!completed?'未到听写':!win?'待练':dictation.mode==='parent'?'家长确认通过':inkAttempts>1?'订正成功':'独立写对'
      const wordsToReview=dueItems().length
      movePhase('end')
      show(`<div class="rush-result">
        <div class="rush-chant">${icon('sparkle')} 本局战报</div>
        <h2>${win?'试炼胜利':completed?'双盾已破 · 听写待练':'再试一次'}</h2>
        <div class="rush-scores">
          <div><strong>${ratio(0)}</strong><small>首答辨音</small></div>
          <div><strong>${ratio(1)}</strong><small>首答辨义</small></div>
          <div><strong>${spoken}/2</strong><small>开口破盾</small></div>
        </div>
        <small>口语首答识别通过 ${spokenFirst} 次 · 录音自评通过 ${manualCount} 次${parentCount?' · 家长确认 '+parentCount+' 次':''}</small>
        ${completed?`<div class="rush-written"><b>${escape(copy.word)}</b>　${escape(copy.meaning)}
          <small>${dictation?.mode==='parent'?'听写':dictation?dictation.mode==='ink'?'手写':'键盘':'听写'} · ${writing}</small></div>`:''}
        <p>快击 ${fast} 次 · 闪避 ${dodges} 次 · 最高 ${best} 连击</p>
        ${missed.size?`<small>本局错词　${[...missed].map(escape).join(' · ')}</small>`:''}
        <small>先放下手机，试着说说刚才练过的词。</small>
        ${spokenDefeat()?'<small>如果是机器听错了，家长可以恢复生命，继续这一局。</small>'+Guardian.button('rush'):''}
        ${ctl('exit','返回地图','gold')}
        ${ctl('journal','回听本局 · '+wordsToReview+' 词待练','ghost')+ctl('start','再练一局','ghost')}
      </div>`)
    }
    function journal(fromEnd){
      movePhase('journal')
      const items=fromEnd?[...new Set([...targets.slice(0,hits),...dueItems()])]:dueItems()
      const rows=items.map(item=>{
        const due=dueFor(item)
        const badges=due.map(key=>labels[key]).join('、')
        return `<article>
          ${ctl('word-'+deck.indexOf(item),icon('sound')+' '+escape(item.word),'rush-sample')}
          <span>${escape(item.meaning)}</span>
          ${badges?`<small class="amber">待练　${badges}</small>`:''}
          ${item.tip?`<p>P${item.page}　${escape(item.tip)}</p>`:''}
          ${item.phrase?ctl('phrase-'+deck.indexOf(item),icon('sound')+' '+escape(item.phrase),'rush-example'):''}
        </article>`
      }).join('')
      show(`<div class="rush-journal"><h2>听辨笔记</h2>
        <small>点词或短语重听。错词会在后续试炼中优先出现。</small>
        ${rows||'<p>还没有待练词，开始新一局吧。</p>'}
        ${ctl(fromEnd?'results':'intro','返回','blue fill')}</div>`)
    }
    function pause(){
      if(paused||['intro','end','review','journal','ink','inkOpen','inkError'].includes(phase))return
      paused=true;serial++;release();recording=null;clearWind()
      cancelAnimationFrame(raf);Sound.stopVoice();Sound.battle(false)
      show(`<h2>战斗暂停</h2><p>向侧面滑动或拖动摇杆躲开红光。第一波找英文，第二波找中文，最后凭记忆听写。</p>${ctl('resume','继续战斗','gold')+ctl('exit','退出试炼','ghost')}`)
    }
    function resume(){
      if(!paused)return
      paused=false;hide();Sound.battle(true);startLoop()
      if(spoken===2)return inkPrompt()
      if(hits>spoken*3&&hits%3===0){
        if(roundDodge)return voice()
        movePhase('dodge');aim();tell('向侧面滑动，躲开红光！',true)
      }else listen()
    }
    function action(e){
      if(e.target.closest('[data-parent="rush"]')&&!paused){
        Sound.stopVoice()
        if(['ink','inkError'].includes(phase))return Guardian.request('疾风试炼 · 听写 · '+copy.meaning,confirmInk)
        if(['voice','evaluate','recorded'].includes(phase)||spokenDefeat()){
          const marker=serial
          return Guardian.request('疾风试炼 · '+(spoken?'表达':'跟读')+' · '+(spoken?target.cue:target.meaning),()=>{
            if(!active()||paused||marker!==serial)return false
            recording=null
            if(phase==='end'){Sound.battle(true);startLoop()}
            cast(true,'家长确认','parent')
          })
        }
        return
      }
      const el=e.target.closest('[data-rush]')
      if(!el)return
      const id=el.dataset.rush
      if(id==='exit'){
        serial++;controller.abort();cancelAnimationFrame(raf);recording=null;Sound.stopVoice();Sound.battle(false);exit()
        return
      }
      if(paused){if(id==='resume')resume();return}
      if(id==='pause')return pause()
      if(id==='journal')return journal(phase==='end')
      if(id==='intro'){Sound.stopVoice();return intro()}
      if(id==='results'){Sound.stopVoice();return results()}
      if(phase==='journal'){
        const [type,n]=id.split('-')
        if(deck[n])Sound.say(type==='phrase'?deck[n].phrase:deck[n].word,true)
        return
      }
      if(phase==='review'){
        if(id==='hearTarget')Sound.say(target.word,true)
        if(id==='hearChoice')Sound.say(chosen.word,true)
        if(id==='retry'){hide();listen()}
        return
      }
      if(phase==='ink'||phase==='inkError'){
        if(id==='ink')return write()
        if(id==='defer'){
          const book=memory[copy.word]??={}
          book.write??={first:0,tried:0,misses:0}
          book.write.due=true
          return end(false)
        }
        return
      }
      if(id==='start'&&['intro','end'].includes(phase)){
        sessionId=(progress.session||0)+1
        progress.session=sessionId
        reset();targets=plan();Sound.unlock();Sound.battle(true);startLoop();listen()
      }else if(id==='replay'&&['pick','repeat'].includes(phase))listen(true)
      else if(id==='pick')pick(el)
      else if(id==='demo'&&phase==='voice')voice(true)
      else if(['speak','record'].includes(id)&&phase==='voice')useMic(id)
      else if(id==='finish'&&phase==='record')Sound.finishRecord()
      else if(id==='play'&&phase==='recorded')useMic(id)
      else if(id==='cancel'){serial++;Sound.stopVoice();recording=null;readyVoice()}
      else if(id==='reference'&&phase==='evaluate')Sound.say(spokenText,true)
      else if(['yes','no'].includes(id)&&phase==='evaluate'){
        Sound.stopVoice();cast(id==='yes','录音自评',true)
      }
    }
    root.addEventListener('click',action,opts)
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()},opts)
    window.addEventListener('pagehide',pause,opts)
    function intro(){
      movePhase('intro')
      const count=dueItems().length
      const seen=deck.filter(item=>memory[item.word]).length
      show(`<div class="rush-title">${relic('sword')}<h2>疾风试炼</h2>
        <small>Unit ${unit.unit} · 已练 ${seen}/${deck.length} 词 · 最高 ${stats.best} 连击</small></div>
        <ol><li><b>听音找词</b>　听到就点英文，跟读破盾。每波左右滑动，至少躲开一次红光。</li>
        <li><b>听音找义</b>　这次点中文意思。看情境说英语，卡住时可以听提示。</li>
        <li><b>听写封印</b>　从第一波抽一个词，不看拼写，凭记忆写出来。</li></ol>
        <small>需要麦克风。独立练习，不影响正式段位。</small>
        ${ctl('start','开始试炼','gold')}
        ${count?ctl('journal',count+' 词待练','ghost'):''}${ctl('exit','返回地图','ghost')}`)
    }
    reset();intro()
  }
  window.Rush={open}
})()
