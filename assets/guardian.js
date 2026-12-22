// A local family control, shared by both profiles on this origin. A PIN authorizes one action.
(() => {
  'use strict'
  const storage='startrail.guardian.v1'
  let context
  const init=fn=>{context=fn}
  const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const badge=`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 3 5v6q1 8 9 11 8-3 9-11V5L12 2Zm-4 9 3 3 5-6"/></svg>`
  const button=id=>`<button type="button" data-parent="${escape(id)}" class="family-check">${badge}家长确认通过</button>`
  const read=()=>JSON.parse(localStorage.getItem(storage)||'null')
  const write=record=>localStorage.setItem(storage,JSON.stringify(record))
  const hasPin=()=>{try{return !!read()?.check}catch{return false}}
  const bytes=b=>Array.from(new Uint8Array(b))
  async function check(pin,salt){
    const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits'])
    const derived=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(salt),iterations:180000},key,256)
    return btoa(String.fromCharCode(...bytes(derived)))
  }
  const field=(name,label)=>`<label>${label}<input name="${name}" type="password" inputmode="numeric" autocomplete="off" maxlength="4" pattern="[0-9]{4}" placeholder="••••" required></label>`
  function present(label,approve){
    if(document.querySelector('#guardian'))return
    const {player,unit,save,notify}=context()
    const d=document.createElement('dialog')
    d.id='guardian';d.setAttribute('aria-labelledby','guardian-title')
    const $=s=>d.querySelector(s)
    let version=0,busy=false
    function close(){
      version++;d.close();d.remove()
    }
    function show(title,html){
      version++;busy=false
      d.innerHTML=`<div class="gd-head">${badge}<h2 id="guardian-title">${title}</h2><button type="button" aria-label="关闭" data-g="close">×</button></div><section>${html}</section>`
      d.scrollTop=0
    }
    function problem(text){
      show('家长确认',`<p>${text}</p><button type="button" data-g="close" class="blue fill">知道了</button>`)
    }
    function management(msg=''){
      const events=player.approvals||[]
      show('家长管理',`${msg?`<p class="mint">${msg}</p>`:''}
        <div class="gd-row"><strong>${escape(player.name)} · 确认记录</strong><button type="button" data-g="change" class="ghost">修改密码</button></div>
        <p>同一浏览器的两个玩家共用密码，记录分别保存。每名玩家保留最近 200 次。</p>
        ${events.map(e=>`<article><small>${escape(new Date(e.time).toLocaleString('zh-CN',{hour12:false}))}　${escape(e.unit)}</small>${escape(e.label)}</article>`).join('')||'<p>这名玩家还没有家长确认记录。</p>'}
        <button class="blue fill" type="button" data-g="close">完成</button>`)
    }
    function prompt(mode){
      const setting=mode==='new'||mode==='change'
      const titles={new:'设置家长密码',change:'修改家长密码',verify:'家长管理',pass:'家长确认通过'}
      const descriptions={
        new:'请家长私下设置四位数字，两个玩家共用。请记好密码，本机没有找回服务。',
        change:'请输入原密码并设置新密码。两个玩家的进度和确认记录都会保留。',
        verify:'输入密码，查看当前玩家的确认记录或修改家长密码。',
        pass:'请家长亲自听读或核对书写。只通过当前这一步，按正常规则计分。'
      }
      show(titles[mode],`<p>${descriptions[mode]}</p>
        ${mode==='pass'?`<div class="gd-target"><small>${escape(player.name)}　${escape(unit)}</small>${escape(label)}</div>`:''}
        <form data-mode="${mode}" novalidate>
         ${mode==='change'?field('old','原密码'):''}
         ${field('pin',setting?'新密码':'四位家长密码')}
         ${setting?field('confirm','再输入一次新密码'):''}
         <small class="gd-error" role="status"></small>
         <button type="submit" class="gold">${setting?'保存密码':mode==='pass'?'同意本题通过':'查看记录'}</button>
        </form>
        <button type="button" class="gd-cancel" data-g="close">取消</button>`)
      if(d.open)$('input').focus()
    }
    d.addEventListener('cancel',e=>{e.preventDefault();close()})
    d.addEventListener('click',e=>{
      const action=e.target.closest('[data-g]')?.dataset.g
      if(action==='close')close()
      if(action==='change')prompt('change')
    })
    d.addEventListener('submit',async e=>{
      e.preventDefault();e.stopPropagation()
      if(busy)return
      const form=e.target,mode=form.dataset.mode,error=$('.gd-error')
      const pin=form.elements.pin.value,id=version
      const fail=(msg,name='pin')=>{
        if(id!==version)return
        error.textContent=msg;busy=false;form.querySelector('[type=submit]').disabled=false
        const node=form.elements[name];node.value='';node.focus()
      }
      for(const field of form.querySelectorAll('input')){
        if(!/^\d{4}$/.test(field.value))return fail('请输入四位数字。',field.name)
      }
      if(form.elements.confirm&&form.elements.confirm.value!==pin)return fail('两次密码不一致，请重新确认。','confirm')
      busy=true;form.querySelector('[type=submit]').disabled=true
      let allow=false
      try{
        const record=read()
        if(mode==='new'&&record)return prompt('verify')
        if(mode!=='new'){
          if(!record)return problem('请先到大厅的游戏设置中设置家长密码。')
          if(record.until>Date.now())return fail('请在 '+Math.ceil((record.until-Date.now())/1000)+' 秒后重试。')
          const input=mode==='change'?'old':'pin'
          const valid=await check(form.elements[input].value,record.salt)===record.check
          if(id!==version)return
          if(read()?.check!==record.check)return fail('密码刚刚变更，请重新输入。',input)
          if(!valid){
            record.fails=(record.fails||0)+1
            if(record.fails>=5){record.fails=0;record.until=Date.now()+30000}
            write(record)
            return fail(record.until>Date.now()?'连续输错 5 次，请等 30 秒再试。':'密码不正确，请家长重新输入。',input)
          }
          if(record.fails||record.until)write({salt:record.salt,check:record.check})
        }
        if(mode==='new'||mode==='change'){
          const salt=bytes(crypto.getRandomValues(new Uint8Array(16)))
          const digest=await check(pin,salt)
          if(id!==version)return
          if(read()?.check!==record?.check)return problem('密码刚刚变更，请重新打开家长管理。')
          write({salt,check:digest})
          return management('密码已保存。下次请由家长输入密码确认。')
        }
        if(mode==='verify')return management()
        allow=mode==='pass'&&context().player===player&&context().unit===unit
      }catch{return fail('无法访问本地密码，请使用同一浏览器的 HTTPS 或本机预览。')}
      close()
      if(!allow)return
      if(approve()===false)return
      const log=player.approvals??=[]
      log.unshift({time:Date.now(),unit,label:String(label).slice(0,150)})
      if(log.length>200)log.length=200
      save();notify('家长已确认本题')
    })
    document.body.append(d)
    try{
      if(!window.crypto?.subtle)problem('家长密码需要 HTTPS 或本机预览，请用系统浏览器打开游戏。')
      else if(!read()&&approve)problem('家长还没有设置密码。请家长先去大厅右上角「设置 → 家长管理」设置四位密码，再返回本题。')
      else prompt(approve?'pass':hasPin()?'verify':'new')
    }catch{problem('本机存储不可用，暂时不能进行家长确认。')}
    d.showModal()
    $('input')?.focus()
  }
  window.Guardian=Object.freeze({init,hasPin,button,request:present,manage:()=>present()})
})()
