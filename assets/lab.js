// Three independent checks on the same word. Only completion flags count for equipment.
(() => {
'use strict'
function open({root,unit,exit,word,icon,esc,soundBtn,spellHint,save,progress,rush,weapons}){
  const notes=window.RushLessons?.[unit.id]||{}, words=progress.words??={}
  const clues=window.RecallClues?.[unit.id]||{}
  const all=unit.vocab.map(([en,cn,extra],id)=>({id,en,cn,extra,info:notes[en]||{}}))
  const keys=['seen','spoken','written'],labels=['认','读','写'],heads=['双向认词','开口读词','听音默写']
  const status=t=>words[t.en]||{}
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
  let queue=[],batch=[],step=0,item,key,reverse=false,voice={},seq=0,settled=false,partial=[],initial,hard=false,prior=null
  const advanced=()=>all.filter(t=>clues[t.en])
  const challenge=()=>Game.shuffled(advanced()).sort((a,b)=>Number(!!status(a).challenge)-Number(!!status(b).challenge)).slice(0,3)
  function paint(html,title='词汇训练'){
    root.innerHTML=`<div class="lb-wrap">
      <header class="bar">${ctl('leave',icon('back'),'iconbtn','aria-label="返回地图"')}
      <div class="grow"><h2>听写营 <em>·</em> ${title}</h2><small>${esc(unit.title)}　${deck()} / ${all.length} 三项通过</small></div>${soundBtn()}</header>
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
      <span>先认词 · 再开口 · 最后默写</span>
      <h2>三个词，一次小练习</h2>
      <p>同一个词认、读、写都通过，才算掌握。错过的项目可以单独补练。${unit.rush?'掌握后去武器库看看。':''}</p>
      <div class="lb-stats"><span>待补 <b>${pending}</b></span><span>到期 <b>${count}</b></span>${unit.rush?ctl('weapons',icon('sword')+' 武器库','ghost'):''}</div>
      ${ctl('batch','开始一组','gold')}</div>
      ${advanced().length?`<div class="lb-challenge">
        <h3>线索挑战 <em>·</em> ${advanced().filter(t=>status(t).challenge).length} / ${advanced().length}</h3>
        <p>只看情境，先说出英文，再凭记忆写，最后双向认词。中途不显示答案。</p>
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
    // Group by skill so other words intervene before the dictation check.
    for(const k of hard?['spoken','written','seen']:keys)for(const t of picks){
      if(hard||full(t)||!status(t)[k])queue.push([t,k])
    }
    show()
  }
  function frame(body){
    const stage=keys.indexOf(key)
    const heading=hard?['双向认词','看线索，自己说','看线索，默写'][stage]:heads[stage]
    paint(`<div class="lb-progress"><small>${step+1} / ${queue.length}　${heading}</small><span class="lb-dots">${badges(item)}</span></div>
      <div class="lb-meter"><i style="width:${100*(step+(settled?1:0))/queue.length}%"></i></div>
      <div class="lb-board">${body}</div>
      ${ctl('list','暂时收笔，返回词表','lb-back')}`,hard?'线索挑战':heads[stage])
  }
  function show(){
    cancel();reverse=false;settled=false;partial=[];prior=null
    if(step>=queue.length)return summary()
    ;[item,key]=queue[step]
    if(key==='seen')return choices()
    if(key==='spoken'){speak();if(!hard)Sound.say(item.en);return}
    write()
  }
  function choices(){
    const others=Game.shuffled(all.filter(x=>x!==item)).sort((a,b)=>Number(a.info.group!==item.info.group)-Number(b.info.group!==item.info.group))
    const options=Game.shuffled([item,...others.slice(0,3)])
    frame(`<small>${reverse?'换个方向 · 哪个词和它对应？':'看英文，选词义。'}</small>
      <h1>${esc(reverse?item.cn:item.en)}</h1>
      <div class="lb-options">${options.map(x=>ctl('choose:'+x.id,esc(reverse?x.en:x.cn),'choice')).join('')}</div>`)
  }
  function speak(){
    const manual=voice.manual||!Sound.canRecognize()
    const listen=ctl('hear:'+item.id,icon('sound')+' 再听一次','ghost')
    let body=''
    if(voice.busy)body=ctl(voice.busy==='record'?'stop':'abort',voice.busy==='record'?'结束录音':'识别中 · 取消','blue fill live')
    else if(voice.played)body=`<p>读的是这个词吗？只要能听懂就可以。</p>${ctl('again','再读一次','ghost')} ${ctl('accept','能听懂','blue')}`
    else if(manual)body=`${voice.blob?ctl('play',icon('sound')+' 回放并自评','blue fill'):''}
      ${ctl('record',icon('mic')+(voice.blob?' 重录':' 录音跟读'),'blue fill')}<p>先录再听，录音不进存档。</p>
      ${voice.failed?'<p>麦克风不可用。请家长听读后确认。</p>':''}
      ${Sound.canRecognize()?ctl('auto','语音识别','ghost'):''}`
    else body=`${ctl('speak',icon('mic')+' 我来读','gold')}
      <p>读得接近就可以，读错了可以再试。浏览器识别可能联网。</p>${ctl('manual','录音回放自评','ghost')}`
    const clue=hard?`<h3 class="lb-riddle">${esc(clues[item.en])}</h3>`:
      `<small>${esc(item.cn)}</small><h1>${esc(item.en)}</h1>${!voice.busy?listen:''}`
    frame(`${clue}
      <div class="lb-mic">${voice.note?`<p class="amber">${esc(voice.note)}</p>`:''}${body}</div>${voice.busy?'':Guardian.button('lab')}`)
  }
  async function record(mode){
    if(voice.busy||settled)return
    const ticket=++seq
    voice.busy=mode;voice.note='';speak()
    try{
      if(mode==='speak'){
        const result=await Sound.recognize(item.en)
        if(ticket!==seq)return
        if(result.ok??result.score>=80)return grade(true,'语音识别','听到了「'+result.text+'」。')
        if(voice.second)return grade(false,'语音识别','这次没有听到目标词。下次试试录音回放。')
        voice.second=true
        voice.note=(hard?'这次没听到目标词。':'听到的是「'+result.text+'」。')+'再试一次，或用录音回放判断。'
      }else if(mode==='record'){
        const blob=await Sound.record()
        if(ticket!==seq)return
        if(await Sound.silent?.(blob))voice.note='没听清，请靠近麦克风再试。'
        else voice.blob=blob
      }else if(mode==='play'){
        const done=await Sound.play(voice.blob)
        if(ticket!==seq)return
        if(done)voice.played=true
        else voice.note='回放未完成，请再听一次。'
      }
    }catch(err){
      if(ticket!==seq)return
      voice.note=err.message
      if(mode==='record')voice.failed=true
    }
    if(ticket===seq){voice.busy=null;speak()}
  }
  function write(){
    const many=item.en.includes(' '),hyphen=item.en.includes('-')
    const clue=hard?`<h3 class="lb-riddle">${esc(clues[item.en])}</h3>`:
      `<small>盖住拼写，听清后再写</small><h1>${esc(item.cn)}</h1>${ctl('hear:'+item.id,icon('sound')+' 再听一次','ghost')}`
    frame(`${clue}
      <p>${hyphen?'两个词可以一起写，识别时会尝试补上连字符。':many?'整个短语可以一起写，词与词之间留一点空隙。':'整块纸面都能写。写完后核对机器有没有看错。'}</p>
      ${many||hyphen?ctl('whole',icon('pen')+' '+(many?'整段短语一起写':'整个词一起写'),'gold')+ctl('ink','分开写','ghost'):ctl('ink',icon('pen')+' 整词手写','gold')}
      ${Guardian.button('lab')}`)
    if(!hard)Sound.say(item.en)
  }
  function approved(){
    if(key==='seen'||settled&&!prior)return false
    if(prior){words[item.en]=prior;prior=null;settled=false}
    partial=[]
    grade(true,'家长确认','本项已由家长确认。')
  }
  function whole(){
    Ink.open({word:item.en,listen:hard?false:item.en,hint:hard?clues[item.en]:item.cn,
      onParent:approved,onResult({value,mode,ok}){
        grade(ok,mode==='ink'?'手写':'键盘辅助',ok?'':spellHint(item.en,value),value)
      }})
  }
  function ink(){
    const parts=item.en.split(/[ -]/),j=partial.length
    Ink.open({word:parts[j],listen:hard?false:item.en,hint:(hard?clues[item.en]:item.cn)+(parts.length>1?` · 第 ${j+1} / ${parts.length} 个词`:''),
      onParent:approved,onClose(){partial=[]},onResult(result){
        partial.push(result)
        if(partial.length<parts.length)return ink()
        const separators=item.en.match(/[ -]/g)||[]
        const value=partial.map((x,i)=>x.value+(separators[i]||'')).join(''),ok=value===item.en
        const wrong=partial.findIndex((x,i)=>parts[i]!==x.value)
        const hint=ok?'':(parts.length>1?'第 '+(wrong+1)+' 个词，':'')+spellHint(parts[wrong],partial[wrong].value)
        grade(ok,partial.every(x=>x.mode==='ink')?'手写':'键盘辅助',hint,value)
      }})
  }

  function grade(ok,method,note='',answer=''){
    if(settled)return
    cancel();settled=true
    const rec=words[item.en]??={}
    prior=!ok&&key!=='seen'?{...rec}:null
    rec[key]=ok;rec.last=Date.now()
    if(key==='spoken')rec.voice=method
    if(key==='written')rec.writing=method
    rec.tries=(rec.tries||0)+1
    if(!ok){rec.misses=(rec.misses||0)+1;rec.step=0;rec.due=rec.last;rec.challenge=false}
    if(hard&&key==='written')item.feedback={answer,note}
    const completed=full(item)&&!queue.slice(step+1).some(([t])=>t===item)
    if(hard&&completed)rec.challenge=true
    if(completed&&(!rec.due||due(item))){
      rec.step=Math.min(4,(rec.step||0)+1)
      rec.due=rec.last+[1,3,7,14][rec.step-1]*86400000
    }
    save()
    Sound.fx(ok?'attack':'click')
    const info=item.info
    if(hard&&key!=='seen')return frame(`<strong class="${ok?'mint':'amber'}">${esc(method)} · ${ok?'通过':'还要练'}</strong>
      <h3 class="lb-riddle">${esc(clues[item.en])}</h3>
      <p>完成最后的认词后，再对照英文检查。</p>${prior?Guardian.button('lab'):''}${ctl('next','下一步','gold')}`)
    if(hard&&item.feedback){answer=item.feedback.answer;note=item.feedback.note}
    frame(`<strong class="${ok?'mint':'amber'}">${esc(method)} · ${ok?completed?'三项通过':'通过':'再想一想'}</strong>
      <h1>${esc(item.en)}</h1>${ctl('hear:'+item.id,icon('sound')+' '+esc(item.cn),'ghost')}
      ${answer&&answer!==item.en?`<p>你写的是　${esc(answer)}</p>`:''}${note?`<p class="amber">${esc(note)}</p>`:''}
      ${info.tip?`<div class="lb-note"><small>P${info.page} · ${esc(info.group)}</small>${esc(info.tip)}</div>`:''}
      ${info.phrase?`<details><summary>换到句子里说一说</summary><p>${esc(info.cue)}</p><b>${esc(info.phrase)}</b> ${ctl('phrase',icon('sound'),'iconbtn','aria-label="听句子"')}</details>`:''}
      ${prior?Guardian.button('lab'):''}
      ${ctl('next',step+1===queue.length?'查看本组记录':'下一步','gold')}`)
  }
  function summary(){
    const ok=batch.filter(full)
    paint(`<div class="lb-board">
      ${relic('book')}<h2>本组 ${ok.length} / ${batch.length} 词三项通过</h2>
      <p>${deck()>initial?'新掌握 '+(deck()-initial)+' 项。':''}${ok.length===batch.length?'合上屏幕，用今天的词说一句话给家人听。':'先休息一下。再来时只要补上还没通过的项目。'}</p>
      ${batch.map(t=>`<div class="lb-item"><div class="grow"><b>${esc(t.en)}</b><small>${esc(t.cn)} · ${full(t)?'三项通过':next(t).map(k=>'补'+labels[keys.indexOf(k)]).join(' ')}</small></div><span class="lb-dots">${badges(t)}</span></div>`).join('')}
      ${ctl('leave','收笔，返回地图','gold')}
      ${unit.rush?ctl('weapons',icon('sword')+' 武器库','ghost'):''} ${ctl('list','看词表','ghost')}</div>`,'学习记录')
  }
  root.addEventListener('click',event=>{
    if(event.target.closest('[data-parent="lab"]')&&key!=='seen'){
      Sound.stopVoice()
      return Guardian.request('听写营 · '+heads[keys.indexOf(key)]+' · '+item.cn,approved)
    }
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
      case 'whole':return whole()
      case 'ink':return ink()
      case 'hear':return Sound.say(all[id].en)
      case 'phrase':return Sound.say(item.info.phrase)
      case 'manual':case 'auto':case 'again':case 'abort':
        cancel();voice.manual=act==='manual'||act==='again';return speak()
      case 'speak':case 'record':case 'play':return record(act)
      case 'stop':return Sound.finishRecord()
      case 'accept':if(voice.blob&&voice.played)return grade(true,'录音回放自评')
    }
  },{signal:signal.signal})
  const chosen=all.find(t=>t.en===word)
  if(chosen)start([chosen])
  else list()
}
window.WordLab=Object.freeze({open})
})()
