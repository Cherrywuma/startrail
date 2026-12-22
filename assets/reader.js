// Read-along modules use public game content or a private, per-player bookshelf.
// Imported text never goes through Sound.say, speech recognition or a network API.
(() => {
  'use strict'
  const safe=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
  const clean=text=>text.replace(/[\[\]]/g,'')
  const splitText=text=>(text.match(/[^.!?。？！\n]+[.!?。？！]*/g)||[]).map(t=>t.trim()).filter(Boolean)
  function badge(id){
    if(id==='book')return relic('book')
    if(!['boat','lantern'].includes(id))return picture(id)
    const boat=`<path d="M19 59L30 43 15 35 8 44 4 29 21 18 17 8 37 21 56 18 46 34 52 46 46 52 68 51 93 41 78 72 32 76Z" fill="#197f7e"/>
      <path d="M20 29 33 27 26 35Z" fill="#3e1926"/><path d="M9 30 4 43 16 48 28 42 23 36 13 37Z" fill="#e95429"/>
      <path d="M29 51 45 39 47 52 35 62 61 55 90 44 77 65 51 69 28 68 19 60Z" fill="#d84a2f"/>
      <path d="M31 80 66 36M51 81 83 32M20 34Q18 13 1 24" stroke-width="3"/>
      <path d="M4 74Q13 85 25 76T50 76T75 76T98 76M18 87Q24 92 35 87T57 87T81 87" stroke="#afffff" stroke-width="4"/>`
    const lantern=`<path d="M50 82V92M44 92 50 81 56 92Z" fill="#f27033"/>
      <path d="M50 14C0 14 0 75 50 75S100 14 50 14Z" fill="#bc271d"/>
      <path d="M48 15C18 23 21 74 49 74S79 25 48 15Z" fill="#ee4b24" stroke="#ff994d"/>
      <path d="M50 12V5M31 12H69V19H31ZM31 71H69V78H31Z" fill="#ad6521"/>
      <path d="M50 24 70 44 50 64 30 44Z" fill="#a82028"/>
      <text x="50" y="51" stroke="none" fill="#ffe782" text-anchor="middle" font-size="19" font-weight="bold">福</text>`
    return `<svg viewBox="0 0 100 100" aria-hidden="true" stroke="#ffdc85" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" fill="none">${id==='boat'?boat:lantern}</svg>`
  }
  function storePages(operation){
    return new Promise((resolve,reject)=>{
      let blocked=false
      const request=indexedDB.open('startrail.textbook',1)
      request.onerror=request.onblocked=()=>{blocked=true;reject(new Error('书页暂时无法读取，请检查本机存储权限。'))}
      request.onupgradeneeded=()=>request.result.createObjectStore('pages')
      request.onsuccess=()=>{
        const db=request.result
        if(blocked){db.close();return}
        try{
          const tx=db.transaction('pages','readwrite')
          tx.onabort=()=>{db.close();reject(new Error('本机存储失败，请检查剩余空间。'))}
          const result=operation(tx.objectStore('pages'))
          tx.oncomplete=()=>{db.close();resolve(result?.result)}
        }catch(error){db.close();reject(error)}
      }
    })
  }
  // Validate the bitmap before storage. No user-supplied file names become URLs.
  async function checkImage(file){
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024)
      throw new Error('请选择小于 12 MB 的 JPG、PNG 或 WebP 图片。')
    const image=new Image(),src=URL.createObjectURL(file)
    try{image.src=src;await image.decode()}
    catch{throw new Error('有张图片无法打开，请重新选取清晰的课本照片。')}
    finally{URL.revokeObjectURL(src)}
  }
  function open({root,unit,exit,icon,soundBtn,progress:p,save,back=false}){
    const data=window.ReaderData[unit.id]
    if(!data)return exit()
    const {pages,voicePrefix}=data
    const $=s=>root.querySelector(s)
    const session=new AbortController(),events={signal:session.signal}
    const btn=(id,text,cl='',attr='')=>`<button type="button" data-rd="${id}" class="${cl}" ${attr}>${text}</button>`
    const label=t=>`aria-label="${safe(t)}"`
    let index=Math.max(0,pages.findIndex(v=>v.page===p.page)),page,item,lines
    let sequence=0,generation=0,localStop,playing=-1,continuous=false,url
    let hidden=false,recall=false,review=false,editing=false,opened=new Set()
    p.rating??={};p.saved??=[]
    const key=pageNo=>`${unit.id}/${p.shelf}/${pageNo}`
    const counter=()=>pages.filter(v=>p.rating[v.page]==='yes').length
    const taskStatus=pageNo=>p.rating[pageNo]==='yes'?'已复述':p.rating[pageNo]==='retry'?'再练':''
    const original=()=>p.original&&item
    function dirty(){
      return editing&&$('#rd-pics')&&($('#rd-pics').files.length>0||$('#rd-text').value!==(item?.text||''))
    }
    function release(){
      if(url){URL.revokeObjectURL(url);url=null}
    }
    function mark(){
      root.querySelectorAll('[data-line]').forEach(el=>el.classList.toggle('rd-active',Number(el.dataset.line)===playing))
      const all=$('[data-rd="all"]')
      if(all)all.textContent=continuous?'停止':'连听'
    }
    function stop(){
      sequence++;Sound.stopVoice();localStop?.()
      playing=-1;continuous=false;mark()
    }
    function message(text){
      const el=$('.rd-msg')
      if(el)el.textContent=text
    }
    function personalVoice(text){
      const synth=window.speechSynthesis
      const voice=synth?.getVoices().find(v=>v.localService&&/^en([-_]|$)/i.test(v.lang))
      if(!voice||!window.SpeechSynthesisUtterance)return Promise.resolve(false)
      return new Promise(resolve=>{
        const speech=new SpeechSynthesisUtterance(text)
        function end(ok){
          speech.onend=speech.onerror=localStop=null
          resolve(ok)
        }
        speech.voice=voice;speech.lang=voice.lang;speech.rate=p.slow ? .68 : .88
        speech.onend=()=>end(true);speech.onerror=()=>end(false)
        localStop=()=>{end(false);synth.cancel()}
        try{synth.speak(speech)}catch{end(false)}
      })
    }
    async function listen(n,all=false){
      const cancel=all?continuous:n===playing
      stop();message('')
      if(cancel)return
      const id=sequence
      continuous=all
      for(let i=n;i<(all?lines.length:n+1);i++){
        playing=i;mark()
        if(all){
          const el=$('[data-line="'+i+'"]'),rect=el.getBoundingClientRect()
          if(rect.bottom>innerHeight-70||rect.top<50)el.scrollIntoView({block:'center'})
        }
        const text=lines[i].text
        let ok
        if(original())ok=await personalVoice(text)
        else{
          const name=text.toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/\s+/g,' ')
          if(voicePrefix&&window.VoiceFiles)window.VoiceFiles[name]=voicePrefix+page.page+'-'+(i+1)+'.mp3'
          ok=await Sound.say(text,p.slow)
        }
        if(id!==sequence)return
        if(!ok){
          message(original()?'暂时没有可用的本机英语语音。请自行朗读，或先在设备中安装英语语音。':'朗读未完成，请单独点句子左边的按钮重听。')
          break
        }
        if(all&&i+1<lines.length){
          await new Promise(done=>setTimeout(done,560))
          if(id!==sequence)return
        }
      }
      if(id===sequence){playing=-1;continuous=false;mark()}
    }

    function outline(){
      stop()
      const sheet=$('.rd-sheet')
      sheet.innerHTML=`<div class="dh"><h2>单元目录</h2>${btn('close',icon('close'),'iconbtn',label('关闭'))}</div>
        <section class="rd-grid">${pages.map(({page:n,title},i)=>btn('jump:'+i,
          `<small>P${n}　${taskStatus(n)}${p.saved.includes(n)?' · 原书':''}</small>${safe(title)}`,
          i===index?'rd-here':'')).join('')}</section>
        <p>已自评会复述 ${counter()} / ${pages.length} 页。自评只做书签，不计战绩。课文按书页重述，可在「原书」添加自己的教材。</p>`
      sheet.showModal()
    }
    function shell(){
      root.innerHTML=`<div class="rd">
        <header class="bar">${btn('exit',icon('back'),'iconbtn',label(back?'返回战斗':'返回地图'))}
          <div class="grow"><h2>单元精读</h2><small>Unit ${unit.unit} · ${safe(unit.title)}</small></div>
          ${btn('menu',icon('book')+'目录','rd-menu')}${soundBtn()}
        </header>
        <div class="rd-cover">
          <div class="grow"><small>P${page.page}　/　${safe(page.part)}</small>
             <h2>${safe(page.title)}</h2></div><div class="rd-emblem">${badge(page.art)}</div>
        </div>
        <section class="rd-main">
          <div class="rd-modes">${btn('game','双语改写',p.original?'':'rd-selected')}
            ${btn('own','我的原书',p.original?'rd-selected':'')}</div>
          <div class="rd-content"></div>
          <div class="rd-nav">
            ${btn('prev',icon('back')+'上页','ghost',index?'':'disabled')}
            ${btn('menu','P'+page.page+' / '+pages.at(-1).page,'rd-num')}
            ${index<pages.length-1?btn('next','下页'+icon('right'),'blue'):btn('exit',back?'返回战斗':'读完休息','blue')}
          </div>
        </section>
        <dialog class="rd-sheet" aria-label="单元目录"></dialog>
      </div>`
    }
    function editor(){
      return `<section class="rd-editor">
        <h3>加入自己的课本 · P${page.page}</h3>
        <p>用本机书页对照阅读。图片可以放大，粘贴英文还能逐句听读、遮词练习。</p>
        <label>书页照片 · 可多选<input id="rd-pics" type="file" accept="image/jpeg,image/png,image/webp" multiple></label>
        <small>所选图片按顺序从 P${page.page} 往后放，每页一张。未选图片会保留原照片。</small>
        <div class="rd-order"></div>
        <label>本页英文<textarea id="rd-text" rows="5" maxlength="10000" lang="en" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="粘贴本页英文，每行一句也可以。">${safe(item?.text)}</textarea></label>
        <small>只为本玩家保存在当前浏览器，不上传。清除网站数据会丢失。点读只用设备的本地英语语音。</small>
        <div class="rd-msg" role="status"></div>
        <div class="rd-buttons">${btn('cancel','取消','ghost')}${btn('save','存到本机','blue')}</div>
        ${item?btn('delete','删除本页原书','rd-delete'):''}
        ${p.saved.length>1?btn('clear','清空本单元原书','rd-delete'):''}
      </section>`
    }
    function tools(){
      const toggle=(key,text,flag)=>btn(key,text,flag?'rd-on':'',`aria-pressed="${!!flag}"`)
      return `<div class="rd-tools">
        ${btn('all','连听')}${toggle('slow','慢速',p.slow)}
        ${!original()?toggle('zh','中文',p.zh):''}
        ${toggle('mask','遮词',hidden)}${toggle('tell','复述',recall)}
      </div>`
    }
    function passage(){
      if(recall)return `<div class="rd-veil">${icon('mic')}<h3>合上书，说给家人听</h3>
        <p>${safe(page.task)}</p>${btn('tell','展开核对','blue')}</div>`
      return `<div class="rd-lines">${lines.map(({text,zh,word},i)=>{
        const blank=hidden&&word&&!opened.has(i)
        const content=blank?safe(text).replace(safe(word),btn('show:'+i,'····','rd-gap',label('揭开第 '+(i+1)+' 句的词'))):safe(text)
        return `<article class="rd-line" data-line="${i}">${btn('hear:'+i,icon('sound'),'rd-hear',label('听第 '+(i+1)+' 句'))}
          <div class="grow"><div class="rd-en" lang="en">${content}</div>${zh&&p.zh?' <p>'+safe(zh)+'</p>':''}</div></article>`
      }).join('')}</div>`
    }
    function prompts(){
      return `<aside class="rd-ideas">
        ${!recall&&!original()?`<h3>${icon('sparkle')}读懂这一页</h3><p>${safe(page.tip)}</p>`:''}
        ${!recall?`<h3>${icon('mic')}换你来说</h3><p>${safe(page.task)}</p>`:''}
        ${review?`<div class="rd-answer">${safe(page.check)}</div>
          <small>自己评一评 · 不计战绩</small>
          <div class="rd-buttons">${btn('retry','下次再练','ghost')}${btn('yes','我能复述','blue')}</div>`:
          btn('check','对照要点'+icon('right'),'ghost')}
          <small class="rd-status">${taskStatus(page.page)?'本页自评 · '+taskStatus(page.page):''}</small>
      </aside>`
    }
    function render(){
      const body=$('.rd-content')
      if(editing){body.innerHTML=editor();return}
      lines=original()?splitText(item.text||'').map(text=>{
        const words=text.match(/[a-z]+(?:['’-][a-z]+)*/ig)||[]
        return {text,word:words.sort((a,b)=>b.length-a.length)[0]}
      }):page.lines.map(([en,zh])=>({text:clean(en),word:en.match(/\[(.*?)\]/)?.[1],zh}))
      if(original()&&item.image&&!url)url=URL.createObjectURL(item.image)
      body.innerHTML=`${original()?`<div class="rd-local"><small>原书 · 仅本机</small>${btn('edit','管理本页','ghost')}</div>`:
        `<p class="rd-guide">${safe(page.guide)}</p>`}
        ${!recall&&url?`<div class="rd-photo"><img alt="本机课本第${page.page}页"></div>
          ${btn('zoom','放大书页','rd-zoom')}`:''}
        ${lines.length?tools():btn('tell',recall?'展开核对':'合书复述','blue')}
        <div class="rd-msg" role="status"></div>
        ${hidden?'<small class="rd-tip">先读出空缺的词，再点虚线揭开。</small>':''}
        <div class="rd-passage">${passage()}</div>
        ${page.note&&!original()?`<p class="rd-note">${safe(page.note)}</p>`:''}
        ${prompts()}`
      if($('.rd-photo img'))$('.rd-photo img').src=url
    }
    async function load(i=index){
      stop();release()
      index=i;page=pages[i];p.page=page.page;save()
      editing=hidden=recall=review=false;item=null;opened.clear()
      const id=++generation
      shell();window.scrollTo(0,0)
      if(p.original){
        window.speechSynthesis?.getVoices()
        if(p.shelf){
          $('.rd-content').innerHTML='<p>正在读取本机书页…</p>'
          try{
            const record=await storePages(store=>store.get(key(page.page)))
            if(id!==generation)return
            item=record
          }catch{
            if(id!==generation)return
            $('.rd-content').innerHTML='<p>无法打开本机书架。请确认当前浏览器允许网站使用本机存储，或切换到双语改写。</p>'
            return
          }
        }
        editing=!item
      }
      render()
      // Read a built-in page aloud on arrival. Any tap on the player stops it.
      if(!p.original)listen(0,true)
    }
    async function manage(mode){
      const erase=mode!=='save',everything=mode==='clear'
      const files=[...$('#rd-pics').files],text=$('#rd-text').value.trim()
      const addresses=(everything?pages:pages.slice(index,index+(erase?1:(files.length||1)))).map(v=>v.page)
      if(erase){
        if(!confirm(everything?'要删除本单元在本机保存的所有书页吗？':'要删除本机上的本页图片和文字吗？'))return
      }else{
        if(!files.length&&!text&&!item?.image)return message('请先选择照片或粘贴英文。')
        if(files.length>addresses.length)return message('已经超过本单元最后一页，请减少照片数量。')
        if(addresses.some(n=>p.saved.includes(n))&&!confirm('要更新已保存书页吗？所选照片会替换原图，文本框会更新当前页文字。'))return
      }
      const id=generation
      const field=$('.rd-editor')
      field.inert=true
      message('正在处理本机书页…')
      try{
        if(!erase){
          for(const file of files)await checkImage(file)
          if(id!==generation)return
          p.shelf??=[...crypto.getRandomValues(new Uint32Array(4))].join('-')
        }
        await storePages(store=>{
          addresses.forEach((n,j)=>{
            const addr=key(n)
            if(erase){store.delete(addr);return}
            if(j===0){store.put({image:files[0]||item?.image,text},addr);return}
            const old=store.get(addr)
            old.onsuccess=()=>store.put({image:files[j],text:old.result?.text||''},addr)
          })
        })
        p.saved=erase?p.saved.filter(n=>!addresses.includes(n)):[...new Set([...p.saved,...addresses])]
        save()
        if(id===generation)load()
      }catch(err){
        if(id===generation){
          field.inert=false
          message(err.message?.includes('图片')?err.message:'保存失败，请检查浏览器的本机存储权限和剩余空间。')
        }
      }
    }
    root.addEventListener('change',e=>{
      if(e.target.id!=='rd-pics')return
      $('.rd-order').textContent=[...e.target.files].map((file,i)=>'P'+(pages[index+i]?.page||'超出')+' · '+file.name).join('\n')
    },events)
    root.addEventListener('click',e=>{
      const el=e.target.closest('[data-rd]')
      if(!el||el.disabled)return
      const [action,value]=el.dataset.rd.split(':'),i=Number(value)
      if(['exit','game','cancel','prev','next','jump'].includes(action)&&dirty()&&!confirm('本页的更改还没保存。要放弃更改吗？'))return
      Sound.unlock()
      switch(action){
        case 'exit':generation++;stop();release();session.abort();return exit()
        case 'menu':return outline()
        case 'close':return $('.rd-sheet').close()
        case 'game':case 'own':if(p.original===(action==='own'))return
          p.original=action==='own';return load()
        case 'jump':return load(i)
        case 'prev':return load(index-1)
        case 'next':return load(index+1)
        case 'all':return listen(0,true)
        case 'hear':return listen(i)
        case 'show':opened.add(i);el.replaceWith(document.createTextNode(lines[i].word));return
        case 'slow':case 'zh':
          p[action]=!p[action];save()
          if(action==='slow'){
            el.classList.toggle('rd-on',p.slow);el.setAttribute('aria-pressed',p.slow)
            return
          }
          break
        case 'mask':hidden=!hidden;recall=review=false;opened.clear();break
        case 'tell':recall=!recall;review=hidden=false;break
        case 'check':review=true;$('.rd-ideas').outerHTML=prompts();return
        case 'yes':case 'retry':
          p.rating[page.page]=action;save()
          $('.rd-status').textContent='本页自评已保存 · '+taskStatus(page.page)
          return
        case 'zoom':el.textContent=$('.rd-photo').classList.toggle('rd-large')?'缩小书页':'放大书页';return
        case 'edit':editing=true;break
        case 'cancel':
          if(!item){p.original=false;return load()}
          editing=false;break
        case 'save':case 'delete':case 'clear':return manage(action)
      }
      stop();render()
    },events)
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},events)
    load()
  }
  window.Reader={open}
})()
