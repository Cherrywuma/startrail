// Know it, say the word, say it in a sentence. Only completion flags count for equipment.
(() => {
'use strict'
function open({root,unit,exit,word,icon,esc,soundBtn,save,progress,rush,weapons,bank={}}){
  const notes=window.RushLessons?.[unit.id]||{}, words=progress.words??={}
  const clues=window.RecallClues?.[unit.id]||{}
  const all=unit.vocab.map(([en,cn,extra],id)=>({id,en,cn,extra,info:notes[en]||{}}))
  const keys=['seen','spoken','said'],labels=['认','读','句'],heads=['双向认词','开口读词','读句子']
  // Words finished with the former writing check stay finished.
  const status=t=>{const r=words[t.en];if(r?.written===true&&!r.said)r.said=true;return r||{}}
  const full=t=>keys.every(k=>status(t)[k]===true)
  const due=t=>status(t).due<=Date.now()
  const rushMiss=t=>Object.values(rush.words?.[t.en]||{}).some(s=>s.due&&s.last>(status(t).last||0))
  const badges=t=>keys.map((k,i)=>`<i class="${status(t)[k]===true?'ok':status(t)[k]===false?'miss':''}">${labels[i]}</i>`).join('')
  const next=t=>keys.filter(k=>status(t)[k]!==true)
  const order=t=>!full(t)&&status(t).last?0:rushMiss(t)?1:due(t)?2:full(t)?4:3
  const sort=()=>[...all].sort((a,b)=>order(a)-order(b)||(status(a).due||0)-(status(b).due||0)||a.id-b.id)
  const ctl=(id,txt,cl='blue',attrs='')=>`<button data-lab="${id}" class="${cl}" ${attrs}>${txt}</button>`
  const signal=new AbortController()
  const page=root.querySelector.bind(root)
  const deck=()=>all.filter(full).length
  let queue=[],batch=[],step=0,item,key,reverse=false,voice={},seq=0,settled=false,initial,hard=false
  const advanced=()=>all.filter(t=>clues[t.en])
  const challenge=()=>Game.shuffled(advanced()).sort((a,b)=>Number(!!status(a).challenge)-Number(!!status(b).challenge)).slice(0,3)
  function paint(html,title='词汇训练'){
    root.innerHTML=`<div class="lb-wrap">
      <header class="bar">${ctl('leave',icon('back'),'iconbtn','aria-label="返回地图"')}
      <div class="grow"><h2>单词营 <em>·</em> ${title}</h2><small>${esc(unit.title)}　${deck()} / ${all.length} 三项通过</small></div>${soundBtn()}</header>
      <section class="lb-body">${html}</section></div>`
    window.scrollTo(0,0)
  }
  function cancel(){seq++;Sound.stopVoice();voice={}}
  function leave(callback){cancel();signal.abort();callback()}
  function list(){
    cancel()
    const ready=sort(),pending=all.filter(t=>!full(t)&&status(t).last).length
    const count=all.filter(t=>full(t)&&due(t)).length
    paint(`<div class="lb-banner">
      <span>先认词 · 再开口 · 最后造句</span>
      <h2>三个词，一次小练习</h2>
      <p>认得、会读、会用在句子里，才算掌握。错过的项目可以单独补练。${unit.rush?'掌握后去武器库看看。':''}</p>
      <div class="lb-stats"><span>待补 <b>${pending}</b></span><span>到期 <b>${count}</b></span>${unit.rush?ctl('weapons',icon('sword')+' 武器库','ghost'):''}</div>
      ${ctl('batch','开始一组','gold')}</div>
      ${advanced().length?`<div class="lb-challenge">
        <h3>线索挑战 <em>·</em> ${advanced().filter(t=>status(t).challenge).length} / ${advanced().length}</h3>
        <p>只看情境，先说出英文，再说一句话，最后双向认词。</p>
        ${ctl('hard','挑战三道谜题 '+icon('right'),'blue fill')}</div>`:''}
      <h3>选词单练</h3>
      <p>优先补弱项、试炼错词和到期词。点喇叭听读音，点右边开始。</p>
      ${ready.map(t=>{
        const rec=status(t),type=full(t)?due(t)?'今天复习':'已通过':rec.last?'待补 '+next(t).map(k=>labels[keys.indexOf(k)]).join(''):rushMiss(t)?'试炼错词':t.info.group||'新词'
        return `<div class="lb-item">${ctl('hear:'+t.id,icon('sound'),'iconbtn','aria-label="听'+esc(t.cn)+'的读音"')}
        <div class="grow"><b>${esc(t.cn)}</b><small>${t.extra?'拓展':'核心'} · ${esc(type)}</small></div>
        <span class="lb-dots">${badges(t)}</span>${ctl('pick:'+t.id,full(t)?'复习':rec.last?'补练':'练习',full(t)?'ghost':'blue')}</div>`
      }).join('')}`)
  }
  function start(picks,challengeMode=false){
    cancel()
    batch=picks;step=0;queue=[];initial=deck();hard=challengeMode
    // Group by skill so other words intervene before the sentence check.
    for(const k of hard?['spoken','said','seen']:keys)for(const t of picks){
      if(hard||full(t)||!status(t)[k])queue.push([t,k])
    }
    show()
  }
  function frame(body){
    const stage=keys.indexOf(key)
    const heading=hard?['双向认词','看线索，自己说','看中文，说句子'][stage]:heads[stage]
    paint(`<div class="lb-progress"><small>${step+1} / ${queue.length}　${heading}</small><span class="lb-dots">${badges(item)}</span></div>
      <div class="lb-meter"><i style="width:${100*(step+(settled?1:0))/queue.length}%"></i></div>
      <div class="lb-board">${body}</div>
      ${ctl('list','先到这里，返回词表','lb-back')}`,hard?'线索挑战':heads[stage])
  }
  function show(){
    cancel();reverse=false;settled=false;
    if(step>=queue.length)return summary()
    ;[item,key]=queue[step]
    if(key==='seen')return choices()
    speak();begin()
  }
  function choices(){
    const others=Game.shuffled(all.filter(x=>x!==item)).sort((a,b)=>Number(a.info.group!==item.info.group)-Number(b.info.group!==item.info.group))
    const options=Game.shuffled([item,...others.slice(0,3)])
    frame(`<small>${reverse?'换个方向 · 哪个词和它对应？':'看英文，选词义。'}</small>
      <h1>${esc(reverse?item.cn:item.en)}</h1>
      <div class="lb-options">${options.map(x=>ctl('choose:'+x.id,esc(reverse?x.en:x.cn),'choice')).join('')}</div>`)
  }
  const model=()=>bank[item.en]?.model||{en:item.info.phrase||item.en,zh:item.info.cue||item.cn}
  const line=()=>key==='said'?model().en:item.en
  // The demo plays first. Once the microphone is open, listening follows by itself.
  async function begin(){
    const ticket=seq
    if(!hard&&!await Sound.say(line()))return
    if(ticket===seq&&!settled&&Sound.micReady())listen()
  }
  function speak(){
    const body=voice.busy?ctl('abort',icon('mic')+' 正在听，大声说出来','blue fill live'):
      `${ctl('speak',icon('mic')+' 开始说','gold')}${voice.failed?ctl('accept','我读好了','ghost'):''}`
    const said=key==='said',m=model()
    const clue=hard&&!said?`<h3 class="lb-riddle">${esc(clues[item.en])}</h3>`:
      `<small>${esc(said?m.zh:item.cn)}</small><h1 class="${said?'lb-sentence':''}">${hard?esc('用 '+item.cn+' 说一句话'):esc(line())}</h1>${!voice.busy&&!hard?ctl('demo',icon('sound')+' 再听一次','ghost'):''}`
    frame(`${clue}<div class="lb-mic">${voice.note?`<p class="amber">${esc(voice.note)}</p>`:''}${body}</div>`)
  }
  async function listen(){
    if(voice.busy||settled)return
    Sound.stopVoice()
    const ticket=++seq
    voice.busy=true;voice.note='';speak()
    try{
      await Sound.recognize(line())
      if(ticket===seq)grade(true,'开口')
    }catch(err){
      if(ticket!==seq)return
      voice={note:err.message,failed:true};speak()
    }
  }
  function grade(ok,method,note=''){
    if(settled)return
    cancel();settled=true
    const rec=words[item.en]??={}
    rec[key]=ok;rec.last=Date.now()
    if(key!=='seen')rec.voice=method
    rec.tries=(rec.tries||0)+1
    if(!ok){rec.misses=(rec.misses||0)+1;rec.step=0;rec.due=rec.last;rec.challenge=false}
    const completed=full(item)&&!queue.slice(step+1).some(([t])=>t===item)
    if(hard&&completed)rec.challenge=true
    if(completed&&(!rec.due||due(item))){
      rec.step=Math.min(4,(rec.step||0)+1)
      rec.due=rec.last+[1,3,7,14][rec.step-1]*86400000
    }
    save()
    Sound.fx(ok?'attack':'click')
    const info=item.info
    const said=key==='said',m=model()
    if(hard&&key==='spoken')return frame(`<strong class="${ok?'mint':'amber'}">${esc(method)} · ${ok?'通过':'还要练'}</strong>
      <h3 class="lb-riddle">${esc(clues[item.en])}</h3>
      <h1>${esc(item.en)}</h1><p>和你说的一样吗？</p>${ctl('next','下一步','gold')}`)
    frame(`<strong class="${ok?'mint':'amber'}">${esc(method)} · ${ok?completed?'三项通过':'通过':'再想一想'}</strong>
      <h1 class="${said?'lb-sentence':''}">${esc(line())}</h1>${ctl('demo',icon('sound')+' '+esc(said?m.zh:item.cn),'ghost')}
      ${note?`<p class="amber">${esc(note)}</p>`:''}
      ${info.tip?`<div class="lb-note"><small>P${info.page} · ${esc(info.group)}</small>${esc(info.tip)}</div>`:''}
      ${info.phrase?`<details><summary>换到句子里说一说</summary><p>${esc(info.cue)}</p><b>${esc(info.phrase)}</b> ${ctl('phrase',icon('sound'),'iconbtn','aria-label="听句子"')}</details>`:''}
      ${ctl('next',step+1===queue.length?'查看本组记录':'下一步','gold')}`)
  }
  function summary(){
    const ok=batch.filter(full)
    paint(`<div class="lb-board">
      ${relic('book')}<h2>本组 ${ok.length} / ${batch.length} 词三项通过</h2>
      <p>${deck()>initial?'新掌握 '+(deck()-initial)+' 项。':''}${ok.length===batch.length?'合上屏幕，用今天的词说一句话给家人听。':'先休息一下。再来时只要补上还没通过的项目。'}</p>
      ${batch.map(t=>`<div class="lb-item"><div class="grow"><b>${esc(t.en)}</b><small>${esc(t.cn)} · ${full(t)?'三项通过':next(t).map(k=>'补'+labels[keys.indexOf(k)]).join(' ')}</small></div><span class="lb-dots">${badges(t)}</span></div>`).join('')}
      ${ctl('leave','完成，返回地图','gold')}
      ${unit.rush?ctl('weapons',icon('sword')+' 武器库','ghost'):''} ${ctl('list','看词表','ghost')}</div>`,'学习记录')
  }
  root.addEventListener('click',event=>{
    const el=event.target.closest('[data-lab]')
    if(!el||el.disabled||!root.contains(el))return
    Sound.unlock()
    const [act,id]=el.dataset.lab.split(':')
    switch(act){
      case 'leave':return leave(exit)
      case 'weapons':return leave(weapons)
      case 'list':return list()
      case 'batch':return start(sort().slice(0,3))
      case 'hard':return start(challenge(),true)
      case 'pick':return start([all[id]])
      case 'next':if(settled){step++;show()}return
      case 'choose':
        if(all[id]===item&&!reverse){reverse=true;return choices()}
        return grade(all[id]===item,'双向认词',all[id]===item?'':`你选了 ${all[id].en}（${all[id].cn}）。再比较这两个词。`)
      case 'demo':return Sound.say(line())
      case 'hear':return Sound.say(all[id].en)
      case 'phrase':return Sound.say(item.info.phrase)
      case 'abort':cancel();return speak()
      case 'speak':return listen()
      case 'accept':if(voice.failed)return grade(true,'自己读过')
    }
  },{signal:signal.signal})
  const chosen=all.find(t=>t.en===word)
  if(chosen)start([chosen])
  else list()
}
window.WordLab=Object.freeze({open})
})()
