// A workshop has its own learning history and never awards campaign stars.
(() => {
  'use strict'
  const safe = value => String(value ?? '').replace(/[&<>"']/g, ch =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]))
  const stepNames = ['送线索','拼故事','做贺卡']
  let serial = 0

  function emblem(kind) {
    const id='fw'+(++serial)
    const path=(d,fill='none',stroke='none',width=1.5)=>
      `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
    const grad=(key,a,b,c)=>`<linearGradient id="${id}${key}" x1=".1" x2=".75" y2="1">
      <stop stop-color="${a}"/><stop offset=".52" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`
    const gold=`url(#${id}g)`, red=`url(#${id}r)`, jade=`url(#${id}j)`, line='#0b1830'
    const star=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r})">${path('M0-9 2-2 7 0 2 2 0 9-2 2-7 0-2-2Z',gold)}</g>`
    let art=''
    if(kind==='moon')return picture('moon')
    if(kind==='lantern') {
      art=path('M49 2V8 M43 7H57L60 16H40Z M40 75H60L57 81H43Z',gold,line)+
        path('M48 80V84 L44 95H56L52 84V80 M46 86H54',red,'#ffbf61')+
        path('M48 13C6 13 5 79 50 78C95 79 94 13 48 13Z',red,line,2)+
        path('M42 13C17 29 22 60 42 78M58 13C83 28 78 61 58 78M48 13Q36 45 48 78M52 13Q64 45 52 78','none','#ffab55')+
        path('M35 11H65V18H35ZM35 73H65V79H35Z',gold,'#7e4b22')+
        path('M50 26 70 46 50 66 30 46Z',gold,'#fd5')+
        `<text x="50" y="53" font-size="18" font-weight="800" fill="#a41616" text-anchor="middle">福</text>`+
        star(15,27,.83)+star(84,68,.6)
    } else if(kind==='boat'){
      art=path('M22 62Q55 70 92 42L79 70Q65 81 22 74Z',jade,gold,3)+
        path('M13 52 Q4 28 27 27L30 9 43 25 55 19 51 33 57 43 40 47Q40 65 58 64L50 77 28 74Q20 67 26 48Z',red,gold,2.4)+
        path('M9 33 26 33 37 29 45 36 27 42 16 46 7 43Z',gold,line)+
        path('M31 33 38 33 36 37 31 37Z',line)+
        path('M43 42 54 34 66 41 53 44Z M39 56 53 49 45 59Z',gold)+
        path('M44 85 67 45M59 86 82 46M28 86 48 52','none',gold,4)+
        path('M6 75Q18 85 31 77T57 77T94 75 M26 88Q40 82 57 88T85 87','none','#93f2fe',3)+star(70,24,.8)
    } else {
      art=path('M44 69H56V94H44Z',gold,line)+[0,1,2].map(n=>{
        const y=48-n*17,r=38-8*n
        return path(`M50 ${y} ${50+r} ${y+32} Q50 ${y+42} ${50-r} ${y+32}Z`,jade,line,2)+
          path(`M${52-r} ${y+31} Q50 ${y+41} ${48+r} ${y+31}`,'none','#b5faff',2)
      }).join('')+star(50,13,1.55)+star(21,32,.85)+star(84,51,.65)+
        [[39,61],[54,44],[68,77],[31,74],[56,67]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.2" fill="${red}" stroke="#ffd880"/>`).join('')
    }
    return `<svg class="fw-art" viewBox="0 0 100 100" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
      <defs>${grad('g','#fff9b0','#ffc765','#b36319')}${grad('j','#9cfff3','#2aaf93','#164469')}${grad('r','#ffac64','#fa4543','#8b1237')}</defs>${art}</svg>`
  }

  function open({root,unit,exit,icon,soundBtn,progress,save}){
    const data=window.FestivalData[unit.id]
    if(!data)return exit()
    const {festivals,stories,rounds,bridge,writing}=data
    const fById=id=>festivals.find(f=>f.id===id)
    const session=new AbortController(), events={signal:session.signal}
    const p=progress
    p.cards??={};p.boards??={};p.missed??={}
    const album=()=>festivals.filter(f=>p.cards[f.id])
    let view=p.view||'sort0', board, selected=-1, attempted, drag, suppress, generation=0
    let voice,blob,masked=false,puzzle=null
    const $=selector=>root.querySelector(selector)
    const button=(act,text,css='',extra='')=>`<button type="button" data-fw="${act}" class="${css}" ${extra}>${text}</button>`
    const cta=(act,text)=>button(act,`<i></i>${text}<i></i>`,'gold')
    const sortList=rounds.map((_,i)=>'sort'+i)
    const list=[...sortList,'story','bridge']
    const done=id=>(p.boards[id]?.solved||[]).length===(
      id==='story'?stories.periods.length*stories.festivals.length:id==='bridge'?bridge.length:festivals.length)
    const unlocked=id=>p.boards[id]?.clear||done(id)
    const sorted=()=>sortList.every(unlocked)
    const tabDone=()=>[sorted(),unlocked('story'),album().length>0]
    const allowed=n=>n===0||n===1&&sorted()||n===2&&sorted()&&unlocked('story')
    const firstSort=()=>sortList.find(id=>!done(id))||'sort0'
    const tabTarget=n=>[firstSort(),'story',done('bridge')?'create':'bridge'][n]
    if(![...list,'create','album'].includes(view))view='sort0'
    function stopVoice(){
      generation++; Sound.stopVoice()
      voice=null; blob=null
    }
    function nav(id){
      stopVoice()
      resetDrag()
      selected=-1;attempted=null;board=null;masked=false;puzzle=null
      view=p.view=id;save()
      render()
      window.scrollTo(0,0)
    }
    function render(){
      const tab=sortList.includes(view)?0:view==='story'?1:2
      const page=puzzle?riddlePage():view==='create'?createPage():view==='album'?albumPage():boardPage()
      root.innerHTML=`<div class="fw">
        <header class="bar">
          ${button('exit',icon('back'),'iconbtn','aria-label="返回地图"')}
          <div class="grow"><h2>节日工坊</h2><small>Unit ${unit.unit} · ${safe(unit.title)}</small></div>
          ${button('album',icon('book')+' 作品 '+album().length,'fw-album','aria-label="我的作品"')}
          ${soundBtn()}
        </header>
        <div class="fw-tabs">${stepNames.map((name,i)=>button('tab:'+i,
          `<b>${tabDone()[i]?icon('check'):i+1}</b> ${name}`,i===tab?'fw-on':'',
          !allowed(i)?'disabled':'')).join('')}</div>
        <section class="fw-main">${page}</section>
      </div>`
    }
    const ornament=f=>`<span class="fw-seal" style="--fc:${f.accent}">${emblem(f.art)}</span>`
    function banner(subtitle,title,desc){
      return `<div class="fw-title"><small>${subtitle}</small><h2>${title}</h2><p>${desc}</p></div>`
    }
    function feedback(text,key=''){
      const el=$('.fw-feedback')
      if(!el)return
      el.className='fw-feedback '+key
      el.textContent=text
    }
    function buildBoard(){
      const round=sortList.indexOf(view)
      const isSort=round>=0
      let items, intro, guide
      if(isSort){
        const r=rounds[round]
        intro=banner(`第 ${round+1} / ${sortList.length} 轮 · ${r.name}`,r.title,r.verb)
        guide=r.clue
        items=festivals.map(f=>({...f.facts[round],owner:f.name,source:f.page}))
      }else if(view==='story'){
        intro=banner(`故事对照 · P${stories.page}`,'修复时间轴','把六个动作放回各自的家庭和时间。')
        guide=stories.compare
        items=stories.periods.flatMap(period=>period.items.map((a,i)=>({
          ...a,owner:period.title+'的'+fById(stories.festivals[i]).name,
          hint:a.hint+' '+period.note,source:stories.page
        })))
      }else{
        intro=banner('语法桥 · P102','三枚介词印章','把介词拖进句子。每枚印章只能使用一次。')
        guide='月份用 in，具体日子或前夜用 on，节日期间用 at。'
        items=bridge.map(a=>({text:a.answer,owner:a.before+' '+a.answer+' '+a.after,hint:a.tip,source:'102'}))
      }
      const saved=p.boards[view]??={solved:[]}
      if(!saved.order||saved.order.length!==items.length){
        saved.order=Game.shuffled(items.map((v,i)=>i))
        if(saved.order.every((v,i)=>v===i))saved.order.push(saved.order.shift())
        save()
      }
      return {round,isSort,items,saved,intro,guide}
    }
    function boardPage(){
      board=buildBoard()
      const {round,isSort,items,intro,guide,saved:{solved,order}}=board
      const complete=done(view)
      const drop=(i,html,css='',attrs='')=>button('drop:'+i,html,
        'fw-drop '+css+(solved.includes(i)?' fw-filled':''),`data-slot="${i}" ${attrs}`)
      const token=i=>solved.includes(i)?`<strong>${items[i].text} ${icon('check')}</strong>`:
        `<span class="fw-inlet">${icon('sparkle')}</span>`
      let slots, extra=''
      if(isSort){
        extra=`<div class="fw-rounds">${rounds.map((r,i)=>button('sort:'+i,
          (done('sort'+i)?icon('check'):'')+r.name,round===i?'fw-current':'',i&&!unlocked('sort'+(i-1))?'disabled':'')).join('')}</div>`
        slots=`<div class="fw-ports">${festivals.map((f,i)=>drop(i,`<span class="fw-key">${ornament(f)}<span>
          <b>${f.name}</b><small>${f.english}</small></span></span>${token(i)}`,'',`style="--fc:${f.accent}"`)).join('')}</div>`
      }else if(view==='story'){
        slots=`<div class="fw-families">${stories.festivals.map(id=>{
          const f=fById(id)
          return `<span>${ornament(f)}${f.name}</span>`
        }).join('')}</div>
        <div class="fw-time">${stories.periods.map((period,n)=>`<div>${period.items.map((a,j)=>{
          const i=n*period.items.length+j
          return drop(i,`<small>${a.when}</small>${token(i)}`)
        }).join('')}<i>${period.title}</i></div>`).join('')}</div>`
      }else{
        slots=`<div class="fw-sentences">${bridge.map((a,i)=>drop(i,
          `<span>${a.before} ${token(i)} ${a.after}</span>`)).join('')}</div>`
      }
      const next=list[list.indexOf(view)+1]||'create'
      const label=next==='story'?'拼两家的故事':next==='bridge'?'解开介词印章':next==='create'?'制作节日卡':rounds[round+1]?.title
      const hint=attempted?.msg||'拖动下方词块，或先点词块再点位置。'
      const tray=`<div class="fw-tray">${order.map(i=>solved.includes(i)?
        `<span class="fw-empty">${icon('check')}</span>`:button('piece:'+i,
          `<span>${items[i].text}</span>`,'fw-token'+(selected===i?' fw-pick':''),`data-piece="${i}" aria-pressed="${selected===i}"`)).join('')}</div>`
      return `<div class="fw-board fw-${isSort?'sort':view}">
        ${intro}${extra}${slots}
        <div class="fw-counter"><span>${complete?'修复完成':'已归位'}</span><progress max="${items.length}" value="${solved.length}"></progress><b>${solved.length} / ${items.length}</b></div>
        ${complete?'':tray}
        <div class="fw-feedback ${attempted?.key||''}" role="status">${complete?(attempted?attempted.msg+' ':'')+guide:hint}</div>
        ${complete?`<div class="fw-end">${cta('next:'+next,label)}${button('redo','重练这一轮','ghost')}</div>`:''}
      </div>`
    }

    // Tap-to-place and direct manipulation share the same checks and feedback.
    function choose(i){
      if(!board||!board.items[i]||board.saved.solved.includes(i))return
      selected=i
      for(const token of root.querySelectorAll('[data-piece]')){
        const on=Number(token.dataset.piece)===i
        token.classList.toggle('fw-pick',on)
        token.setAttribute('aria-pressed',String(on))
      }
      feedback(`把 “${board.items[i].text}” 放到合适的位置。`)
    }
    function explain(item){
      const heard=item.audio&&item.audio!==item.text?' · 听读片段 “'+item.audio+'”':''
      return 'P'+item.source+' · '+item.hint+heard
    }
    function place(dest){
      if(!board||!board.items[dest])return
      const {saved,items}=board
      if(selected<0){
        if(saved.solved.includes(dest)){
          const a=items[dest]
          feedback(explain(a))
          if(a.audio)Sound.say(a.audio)
        }else feedback('先点下方的词块，再点这个位置。')
        return
      }
      if(saved.solved.includes(dest)){
        feedback('这里已经放好了，再找找其他空位。')
        return
      }
      const a=items[selected],b=items[dest]
      const slot=$('[data-slot="'+dest+'"]')
      if(dest!==selected){
        const key=view+'-'+selected
        const count=p.missed[key]=(p.missed[key]||0)+1
        Sound.fx('hurt')
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
          slot.animate([{translate:'0'},{translate:'-4px'},{translate:'4px'},{translate:'0'}],230)
        const compare=view==='story'?(a.when===b.when?'':a.owner.slice(0,2)===b.owner.slice(0,2)?'时间对了，再想想是哪一家。':'先找对时间。'):''
        feedback(`P${a.source} · ${compare}${a.hint}${count>1?' 试试放到 '+a.owner+'。':''}`,'fw-miss')
        save()
        return
      }
      const row=slot.getBoundingClientRect()
      saved.solved.push(selected)
      if(done(view))saved.clear=true
      selected=-1
      save()
      Sound.fx(done(view)?'level':'attack')
      if(a.audio)Sound.say(a.audio)
      attempted={msg:explain(a),key:'fw-hit'}
      render()
      const pinned=$('[data-slot="'+dest+'"]')
      if(row.top>0&&row.top<innerHeight)window.burst?.(pinned,'attack')
      if(done(view))$('.fw-counter').scrollIntoView({block:'nearest'})
    }
    function resetDrag(){
      if(!drag)return
      drag.ghost?.remove()
      drag.dest?.classList.remove('fw-over')
      drag.source.classList.remove('fw-dragging')
      drag=null
    }
    root.addEventListener('pointerdown',e=>{
      const source=e.target.closest('[data-piece]')
      if(!source||drag||!board||e.button!==0)return
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,source}
      source.setPointerCapture(e.pointerId)
    },events)
    root.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return
      if(!drag.ghost){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return
        const {source}=drag
        choose(Number(source.dataset.piece))
        drag.ghost=source.cloneNode(true)
        drag.ghost.setAttribute('aria-hidden','true')
        drag.ghost.classList.add('fw-floating')
        drag.ghost.removeAttribute('data-piece')
        drag.ghost.style.width=source.offsetWidth+'px'
        drag.ghost.tabIndex=-1
        source.classList.add('fw-dragging')
        $('.fw').append(drag.ghost)
      }
      const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-slot]')
      drag.dest?.classList.remove('fw-over')
      drag.dest=hit
      hit?.classList.add('fw-over')
      drag.ghost.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0) translate(-50%,-116%) scale(1.06)`
    },events)
    root.addEventListener('pointerup',e=>{
      if(!drag||drag.id!==e.pointerId)return
      const moving=Boolean(drag.ghost)
      const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-slot]')
      if(moving)suppress={source:drag.source,until:performance.now()+400}
      resetDrag()
      if(moving&&slot)place(Number(slot.dataset.slot))
    },events)
    for(const event of ['pointercancel','lostpointercapture'])
      root.addEventListener(event,e=>{if(drag?.id===e.pointerId)resetDrag()},events)

    function chosen(){
      return fById(p.chosen)||festivals[0]
    }
    function pickFestival(id){
      if(!fById(id))return
      stopVoice();masked=false
      p.chosen=id;save();render()
    }
    function tabs(options){
      return `<div class="fw-selector">${options.map(f=>button('festival:'+f.id,
        ornament(f)+'<small>'+f.name+'</small>',f.id===chosen().id?'fw-current':'',
        `aria-pressed="${f.id===chosen().id}"`)).join('')}</div>`
    }
    const cleanReason=text=>String(text||'').trim().replace(/[.。!！]+$/,'').trim()
    function fillLine(f,template){
      const [m,food,activity]=f.facts
      return template.replace('{festival}',f.english).replace('{month}',m.text)
        .replace('{food}',food.text).replace('{activity}',activity.text)
    }
    function postcard(f,reason,preview){
      const lines=[writing.intro,writing.time,writing.event,writing.food].map(t=>fillLine(f,t))
      const names=['节日','月份','活动','食物','原因']
      const final=!preview&&!reason?'原因已向家长口述。':writing.why.replace('{reason}',()=>cleanReason(reason)||'___')
      return `<div class="fw-letter" style="--fc:${f.accent}">
        <div class="fw-stamp">${ornament(f)}<div>My favourite festival<small>${f.name} · ${preview?'创作中':'我的作品'}</small></div></div>
        ${[...lines,final].map((line,i)=>
          `<p>${masked?'<span>'+names[i]+'　'+(i===4?'because …':i===2?'At …':i===1?'in …':'…')+'</span>':safe(line)}</p>`).join('')}
      </div>`
    }
    function createPage(){
      const f=chosen()
      p.drafts??={}
      const reason=p.drafts[f.id]??p.cards[f.id]?.reason??''
      return `<div class="fw-create">
        ${banner('节日仿写 · P'+writing.page,'我的节日卡','选喜欢的节日，换一个属于自己的理由。')}
        ${tabs(festivals)}
        ${postcard(f,reason,true)}
        <fieldset class="fw-prompts">
          <legend>because 后面说什么？</legend>
          ${f.reason.map((v,i)=>button('reason:'+i,safe(v),reason===v?'fw-current':'')).join('')}
          <label>也可以自己补一句英文
            <input id="fw-why" type="text" maxlength="100" autocomplete="off" placeholder="I …" value="${safe(reason)}">
          </label>
        </fieldset>
        <small class="fw-feedback" role="status">写出真实想法就好。自由表达请和家人一起核对，不计对错。</small>
        ${cta('save',p.cards[f.id]?'更新这张节日卡':'收藏我的节日卡')}${window.Guardian.button('pass')}
      </div>`
    }
    function editReason(text){
      const f=chosen()
      p.drafts[f.id]=text
      $('#fw-why').value=text
      $('.fw-letter p:last-child').textContent=writing.why.replace('{reason}',()=>cleanReason(text)||'___')
      for(const b of root.querySelectorAll('.fw-prompts button'))
        b.classList.toggle('fw-current',b.textContent===text)
      feedback('写出真实想法就好。自由表达请和家人一起核对，不计对错。')
      save()
    }
    function archive(){
      const f=chosen()
      const reason=cleanReason($('#fw-why').value)
      if(!/[A-Za-z]/.test(reason))return feedback('请选一句喜欢的理由，或自己用英文补充。','fw-miss')
      if(/^because\b/i.test(reason))return feedback('卡片上已有 because，从后面的主语开始写就好。','fw-miss')
      if(!/\w+\s+\w+/.test(reason))return feedback('because 后试着写出“谁，做什么”。例如 I love …','fw-miss')
      saveCard(f,{reason})
    }
    function saveCard(f,card){
      p.cards[f.id]=card
      delete p.drafts[f.id]
      Sound.fx('win')
      nav('album')
      window.burst?.($('.fw-stamp'),'crit')
    }
    function albumPage(){
      const cards=album()
      if(!cards.length){
        const first=list.find(id=>!done(id))||'create'
        return `<div class="fw-blank">${relic('book')}<h2>我的节日卡册</h2>
          <p>把四个节日的线索送回去，修复故事和介词，再用自己的理由做一张节日卡。</p>
          ${cta('next:'+first,first==='create'?'去做贺卡':'继续收集线索')}</div>`
      }
      if(!p.cards[p.chosen])p.chosen=cards[0].id
      const f=chosen()
      return `<div class="fw-gallery">
        ${banner('我的作品 · '+cards.length+' / '+festivals.length,'小小节日讲解员','先读一遍，再遮住英文，试着用自己的话介绍。')}
        ${tabs(cards)}
        ${postcard(f,p.cards[f.id].reason,false)}
        <div class="fw-voice">${voiceButtons()}</div>
        <div class="fw-feedback" role="status">${p.cards[f.id].written?'仿写已由家长确认。':''}${p.cards[f.id].spoken?'口述已由家长确认。':'口述录音只用于本次回放，不保存在卡册。'}</div>
        ${p.cards[f.id].spoken?'':window.Guardian.button('pass')}
        <div class="fw-think"><b>换个角度想一想</b><p>${f.think}</p>
          ${button('riddle','把这张卡变成谜语 '+icon('right'),'blue fill')}</div>
        ${button('next:create','制作或修改节日卡','ghost fill')}
      </div>`
    }
    function riddlePage(){
      const r=data.riddle,f=chosen(),ids=puzzle.ids,open=puzzle.count
      return `<div class="fw-riddle">
        ${banner('双人猜节日 · P'+r.page,'把线索说给家人听','你来当出题人。先说一句英文，没猜中再多给一条线索。')}
        <div class="fw-letter">
          ${puzzle.show?ornament(f):relic('chest')}
          <h3>${puzzle.show?fillLine(f,r.reveal):r.question}</h3>
          ${ids.map((id,i)=>`<div class="fw-fragment"><b>0${i+1}</b>${i<open?fillLine(f,r.clues[id]):'还未给出线索'}</div>`).join('')}
          ${button('listen',icon('sound')+' 再听一次','ghost')}
        </div>
        <div class="fw-end">
          ${puzzle.show?cta('riddle','换个顺序再说一次'):`${open<ids.length?cta('clue','多给一条线索'):''}${button('reveal','猜好了，揭晓谜底','blue fill')}`}
          ${puzzle.show?(puzzle.approved?'<small>口述线索已由家长确认。</small>':''):window.Guardian.button('pass')}
          ${button('album','回到卡册','ghost')}
        </div>
      </div>`
    }
    function voiceButtons(){
      if(voice==='record')return button('finish',icon('mic')+' 停止录音','blue')
      if(voice==='play')return button('stop','停止回放','blue')
      return button('mask',masked?'显示英文':'遮住英文','ghost')+
        button('record',icon('mic')+(blob?' 重录':' 口述录音'),'blue')+
        (blob?button('play',icon('sound')+' 回放','ghost'):'')
    }
    async function audio(action){
      const task=++generation
      voice=action
      $('.fw-voice').innerHTML=voiceButtons()
      const recording=action==='record'
      feedback(recording?'允许录音后，请讲两三句英语。最长 12 秒。':'听自己的介绍，月份、食物和理由说全了吗？')
      try{
        if(recording){
          const take=await Sound.record()
          if(task!==generation)return
          blob=take
          feedback('录好了！回放时检查月份前的 in 和节日前的 at。','fw-hit')
        }else{
          const ok=await Sound.play(blob)
          if(task===generation&&!ok)feedback('未能播放，请重录。')
        }
      }catch(error){
        if(task===generation)feedback(error.name==='AbortError'?'录音已暂停，可再次录制。':error.message,'fw-miss')
      }finally{
        if(task===generation){
          voice=null
          $('.fw-voice').innerHTML=voiceButtons()
        }
      }
    }
    root.addEventListener('input',e=>{
      if(e.target.id==='fw-why')editReason(e.target.value)
    },events)
    root.addEventListener('click',e=>{
      if(e.target.closest('[data-parent="pass"]')){
        const f=chosen(),prompt=puzzle,screen=view
        if(screen!=='create'&&screen!=='album')return
        if(voice){stopVoice();render()}else Sound.stopVoice()
        const task=prompt?'口述线索':screen==='create'?'贺卡仿写':'贺卡口述'
        return window.Guardian.request('节日工坊 · '+f.name+' · '+task,()=>{
          if(session.signal.aborted||chosen()!==f||view!==screen||puzzle!==prompt)return false
          if(screen==='create'){
            const text=$('#fw-why').value.trim().replace(/^because\b/i,'')
            return saveCard(f,{reason:cleanReason(text),written:true})
          }
          if(prompt){
            puzzle.approved=true;puzzle.show=true;Sound.fx('level');return render()
          }
          stopVoice()
          p.cards[f.id].spoken=true;save();Sound.fx('attack');render()
        })
      }
      const el=e.target.closest('[data-fw]')
      if(!el||el.disabled||drag)return
      if(suppress?.source===el&&e.detail&&performance.now()<suppress.until){suppress=null;return}
      const [action,key]=el.dataset.fw.split(':')
      const i=Number(key)
      Sound.unlock()
      switch(action){
        case 'exit':stopVoice();resetDrag();session.abort();return exit()
        case 'tab':if(allowed(i))nav(tabTarget(i));return
        case 'sort':if(!i||unlocked('sort'+(i-1)))nav(sortList[i]);return
        case 'next':return nav(key)
        case 'piece':return choose(i)
        case 'drop':return place(i)
        case 'redo':p.boards[view]={solved:[],clear:true};return nav(view)
        case 'album':return nav('album')
        case 'festival':return pickFestival(key)
        case 'reason':return editReason(chosen().reason[i])
        case 'save':return archive()
        case 'riddle':{
          stopVoice()
          const ids=Game.shuffled(data.riddle.clues.map((_,n)=>n))
          if(puzzle?.ids[0]===ids[0])ids.push(ids.shift())
          puzzle={ids,count:1}
          render();window.scrollTo(0,0);Sound.say(data.riddle.question);return
        }
        case 'clue':puzzle.count++;Sound.fx('click');return render()
        case 'reveal':puzzle.show=true;Sound.fx('level');return render()
        case 'listen':return Sound.say(data.riddle.question)
        case 'mask':masked=!masked;render();return
        case 'record':case 'play':return audio(action)
        case 'finish':return Sound.finishRecord()
        case 'stop':return Sound.stopVoice()
      }
    },events)
    render()
  }
  window.Festival={open}
})()
