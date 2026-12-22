// The independent shop simulation reads product art and scenarios from the unit.
(() => {
'use strict'
function open({root,unit,exit,icon,soundBtn,esc,progress:p,save}){
  const data=MarketData[unit.id],all=data.rounds
  const $=s=>root.querySelector(s)
  const ctl=(action,body,cl='blue',attrs='')=>`<button data-mk="${action}" class="${cl}" ${attrs}>${body}</button>`
  const controller=new AbortController(),opts={signal:controller.signal}
  let ticket=0,voice={},drag,ignore=0,form,amount,heard=false
  p.round??=0;p.stage??='shop';p.basket??=[];p.records??=[]
  const current=()=>all[p.round]
  const art=id=>{
    const x=data.items[id]
    return x.art==='book'?relic('book'):picture(x.art,x.colour)
  }
  function stop(){ticket++;Sound.stopVoice();voice={}}
  function leave(){stop();controller.abort();exit()}
  function frame(body){
    const r=current()
    root.innerHTML=`<section class="mk-store">
     <header class="bar">${ctl('exit',icon('back'),'iconbtn','aria-label="返回地图"')}<div class="grow"><h2>${esc(data.title)}</h2><small>Unit ${unit.unit} · 购物实战</small></div>
       <div class="mk-wallet">${r?`<small>${r.role==='顾客'?'手中现金':'今天扮演'}</small><b>${r.role==='顾客'?'¥ '+r.cash:'店员'}</b>`:''}</div>${soundBtn()}</header>
     <div class="mk-sign"><div>${picture('shop')}<div><small>${r?'第 '+(p.round+1)+' 幕 / '+all.length+'　·　P'+r.page:'本次集市已完成'}</small>
     <h2>${r?esc(r.name):'我的购物手账'}</h2></div></div><div class="mk-spots">${all.map((_,j)=>`<i class="${j<p.round?'ok':j===p.round?'now':''}"></i>`).join('')}</div></div>
     <article>${body}</article>
    </section>`
    window.scrollTo(0,0)
  }
  function note(text){const el=$('.mk-msg');if(el)el.textContent=text}
  function display(){
    stop();form=null;amount=0;heard=false
    if(!current())return summary()
    ;({shop,ask,deal:ask,listen,cash,receipt})[p.stage]()
  }
  function go(stage){p.stage=stage;save();display()}
  function shop(){
    const r=current()
    const tile=id=>{
      const item=data.items[id]
      return ctl('item:'+id,`${art(id)}<b>${esc(item.label)}</b>
        ${item.quantity?`<em>× ${item.quantity}</em>`:''}
        ${r.prices?.[id]?`<small>¥ ${r.prices[id]}</small>`:''}`,'mk-item')
    }
    frame(`<div class="mk-order"><div class="grow"><small>${r.role==='顾客'?'购物清单':'听听顾客的要求'} · 情境改编</small><strong>${esc(r.order)}</strong></div>
     ${ctl('order',icon('sound'),'iconbtn','aria-label="听购物清单"')}</div>
     <div class="mk-shelves">${r.stock.map(tile).join('')}</div>
     <div class="mk-cart"></div>
     <div class="mk-msg" role="status">把清单上的商品拖进购物篮，或点一下放入。</div>
     ${ctl('buy',r.listenForCash?'为顾客结账':'去问价','gold')}
     ${ctl('hint','查看中文提示','mk-link')}`)
    basket()
  }
  function basket(){
    const cart=$('.mk-cart')
    cart.innerHTML=`${picture('bag')}<b>购物篮</b>${p.basket.map(id=>ctl('remove:'+id,art(id)+icon('close'),'mk-remove','aria-label="移出 '+esc(data.items[id].label)+'"')).join('')||'<small>拖到这里</small>'}`
    for(const id of current().stock)$('[data-mk="item:'+id+'"]').disabled=p.basket.includes(id)
    $('[data-mk=buy]').disabled=p.basket.length===0
  }
  function add(id){
    if(!p.basket.includes(id)){
      p.basket.push(id);save();basket();Sound.fx('click')
      note('放入了 '+data.items[id].label+'。点篮中商品可以移出。')
    }
  }
  function buy(){
    const r=current()
    if(r.buy.length!==p.basket.length||!r.buy.every(id=>p.basket.includes(id))){
      p.errors=(p.errors||0)+1;save()
      return note('再对照一下清单。'+r.hint)
    }
    Sound.fx('attack');go('ask')
  }
  function ask(){
    const r=current(),deal=p.stage==='deal'
    const target=deal?r.negotiate:r.target
    let prompt=deal?'报价超出了清单的限额。用 How about 提议只付 '+r.deal+' 元。':
      r.listenForCash?'按货架标价算总价。顾客买了多件商品，怎样报价？':'你想问清这些商品的价钱。选一句合适的问法。'
    const manual=voice.manual||!Sound.canRecognize()
    const itemRow=p.basket.map(id=>`<div>${art(id)}<small>${esc(data.items[id].label)}${r.prices?.[id]?'　¥'+r.prices[id]:''}</small></div>`).join('')
    const options=Game.shuffled([r.target,r.wrong])
    let controls
    if(voice.busy)controls=ctl(voice.busy==='record'?'finish':'cancel',voice.busy==='record'?'停止录音':'正在听 · 取消','blue fill live')
    else if(voice.played)controls=`<p>对照句式，听清价格或问价对象了吗？</p>${ctl('self','能听懂','blue')} ${ctl('manual','再录一遍','ghost')}`
    else if(manual)controls=`${voice.blob?ctl('play','回放并自评','blue fill'):''}${ctl('record',icon('mic')+' 录音表演','blue fill')}
      <small>录音只在这次表演中回放，不进存档。</small>${Sound.canRecognize()?ctl('auto','切换语音识别','mk-link'):''}`
    else controls=`${ctl('speak',icon('mic')+' 开口说给对方听','gold')}
      <small>读到关键意思即可，价格要说准。浏览器语音识别可能联网。</small>${ctl('manual','换用录音回放','mk-link')}`
    frame(`<div class="mk-card"><div class="mk-display">${itemRow}</div><p>${esc(prompt)}</p>
      ${form||deal?`<div class="mk-line">${voice.hide||deal&&!voice.reveal&&!voice.played?'自己想一句，再说出来。':esc(target)}</div>
      ${voice.busy?'':ctl('sample',icon('sound')+' 听示范','ghost')+' '+ctl('mask',voice.hide||deal&&!voice.reveal?'看句式':'遮住英文','ghost')}
      <div class="mk-msg" role="status">${esc(voice.note)}</div>${controls}${window.Guardian.button('pass')}`:
      `<div class="mk-sentences">${options.map(x=>ctl(x===r.target?'right':'wrong',esc(x),'blue fill')).join('')}</div>
      <div class="mk-msg" role="status">先认清单复数，再开口。</div>`}
      </div>`)
  }
  async function mic(mode){
    if(voice.busy)return
    const id=++ticket,r=current(),target=p.stage==='deal'?r.negotiate:r.target
    voice.busy=mode;voice.note='';ask()
    try{
      if(mode==='speak'){
        const reply=await Sound.recognize(target)
        if(id!==ticket)return
        if(reply.ok)return accept('识别')
        voice.note='听成了「'+reply.text+'」。听示范后再试，或用录音自评。'
      }else if(mode==='record'){
        const blob=await Sound.record()
        if(id!==ticket)return
        const silent=await Sound.silent(blob)
        if(id!==ticket)return
        if(silent)voice.note='没听清，再试一次。'
        else voice.blob=blob
      }else{
        const ok=await Sound.play(voice.blob)
        if(id!==ticket)return
        if(ok)voice.played=true
        else voice.note='回放没有完成，请重试。'
      }
    }catch(err){if(id!==ticket)return;voice.note=err.message}
    if(id===ticket){voice.busy=null;ask()}
  }
  function accept(method){
    if(p.stage!=='deal'||p.method!=='家长确认')p.method=method
    Sound.fx('attack')
    go(p.stage==='deal'?'cash':'listen')
  }
  async function quote(){
    const id=++ticket
    const success=await Sound.say(current().quote)
    if(id!==ticket)return
    if(success){heard=true;note('听到了多少元？在下面填入数字。')}
    else note('声音没有播放完成，点重听。')
  }
  function listen(){
    const r=current()
    frame(`<div class="mk-card">
      <small>听音记价</small><h2>${r.listenForCash?'顾客递给你多少钱？':'店员第一次报了多少钱？'}</h2>
      ${ctl('quote',icon('sound')+' 重听','blue')}
      <div class="mk-input"><b>¥</b><input id="mk-amount" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="听到的金额" maxlength="3" placeholder="0"></div>
      <div class="mk-msg" role="status">先听完对方的回答。</div>${ctl('match','确认金额','gold')}</div>`)
    quote()
  }
  function match(){
    if(!heard)return note('请先完整听一遍报价。')
    const r=current(),input=$('#mk-amount')
    if(!/^\d+$/.test(input.value.trim()))return note('金额请填整数，用阿拉伯数字。')
    if(Number(input.value)!==(r.listenForCash?r.cash:r.price)){
      p.errors=(p.errors||0)+1;save()
      return note('金额不一致。先听整十数，再听个位数，重听一次。')
    }
    go(r.negotiate?'deal':'cash')
  }
  function cash(){
    const r=current()
    frame(`<div class="mk-card">
      <small>收银台 · 找零</small><div class="mk-line">${esc(r.offer||r.quote)}</div>
      <div class="mk-bill"><span>递交现金 <b>¥ ${r.cash}</b></span><span>实际成交 <b>¥ ${r.deal||r.price}</b></span></div>
      <h2>请放入应找回的钱</h2>
      <div class="mk-purse">${[20,10,5,2,1].map(v=>ctl('coin:'+v,'¥'+v,'mk-coin')).join('')}</div>
      <div class="mk-sum"><span>已找 <b>¥ <em>0</em></b></span>${ctl('clear','清零','ghost')}</div>
      <div class="mk-msg" role="status">点面额累加。想一想，现金减去成交价还剩多少？</div>
      ${ctl('pay','完成这笔交易','gold')}</div>`)
    if(r.offer)Sound.say(r.offer)
  }
  function pay(){
    const r=current(),balance=r.cash-(r.deal||r.price)
    if(amount!==balance){
      p.errors=(p.errors||0)+1;save()
      return note(amount>balance?'找多了，点清零重新凑。':'还不够，再加一些。')
    }
    p.records[p.round]={balance,method:p.method}
    Sound.fx('break');go('receipt')
  }
  function receipt(){
    const r=current(),last=p.round===all.length-1
    frame(`<div class="mk-card mk-receipt"><small>交易完成 · ${esc(p.method)}</small>
      <h2>${r.cash} − ${r.deal||r.price} ＝ ${p.records[p.round].balance} 元</h2>
      <p>${esc(r.why)}</p>
      ${[r.target,r.quote,r.negotiate,r.offer].map((t,i)=>t?ctl('recap:'+i,icon('sound')+esc(t),'mk-review'):'').join('')}
      ${ctl('next',last?'收好购物手账':'下一幕','gold')}</div>`)
  }
  function summary(){
    frame(`<div class="mk-card"><h2>你完成了 ${all.length} 笔交易</h2>
      ${all.map((r,j)=>`<div class="mk-entry">${art(r.buy[0])}<div class="grow"><b>${esc(r.name)}</b><small>${esc(r.target)}</small></div><span>¥ ${r.deal||r.price}</span></div>`).join('')}
      <p>合上屏幕，找两件学习用品。请家人报一个价格，你用英语问价、决定买不买，再解释理由。</p>
      ${ctl('exit','返回地图','gold')}${ctl('reset','重新练一次','mk-link')}</div>`)
  }

  root.addEventListener('click',e=>{
    if(e.target.closest('[data-parent="pass"]')){
      const item=current(),stage=p.stage
      if(!item||!(stage==='deal'||stage==='ask'&&form))return
      if(voice.busy){stop();ask()}else Sound.stopVoice()
      const role=stage==='deal'?'议价':item.listenForCash?'报价':'问价'
      return window.Guardian.request(data.title+' · '+item.name+' · '+role,()=>{
        if(controller.signal.aborted||stage!==p.stage||item!==current())return false
        accept('家长确认')
      })
    }
    const btn=e.target.closest('[data-mk]')
    if(!btn||btn.disabled)return
    const [id,x]=btn.dataset.mk.split(':'),r=current()
    switch(id){
      case 'exit':return leave()
      case 'item':if(performance.now()>ignore)add(x);return
      case 'remove':p.basket=p.basket.filter(v=>v!==x);save();basket();return note('已移出 '+data.items[x].label+'。')
      case 'buy':return buy()
      case 'hint':return note(r.hint)
      case 'order':return Sound.say(r.order)
      case 'wrong':p.errors=(p.errors||0)+1;save();return note(r.hintForm)
      case 'right':form=true;return ask()
      case 'sample':return Sound.say(p.stage==='deal'?r.negotiate:r.target)
      case 'mask':
        if(p.stage==='deal'&&!voice.reveal){voice.reveal=true;voice.hide=false}
        else voice.hide=!voice.hide
        return ask()
      case 'speak':case 'record':case 'play':return mic(id)
      case 'finish':return Sound.finishRecord()
      case 'manual':case 'auto':case 'cancel':stop();voice.manual=id==='manual';return ask()
      case 'self':if(voice.played&&voice.blob)accept('录音自评');return
      case 'quote':return quote()
      case 'match':return match()
      case 'clear':case 'coin':
        amount=id==='clear'?0:Math.min(amount+Number(x),999)
        $('.mk-sum em').textContent=amount;Sound.fx('click');return note('')
      case 'pay':return pay()
      case 'recap':return Sound.say([r.target,r.quote,r.negotiate,r.offer][+x])
      case 'next':p.round++;p.basket=[];return go('shop')
      case 'reset':p.round=0;p.records=[];p.basket=[];p.errors=0;return go('shop')
    }
  },opts)
  root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='mk-amount')match()},opts)
  root.addEventListener('pointerdown',e=>{
    const el=e.target.closest('.mk-item:enabled')
    if(!el||drag||e.button!==0)return
    drag={el,id:e.pointerId,x:e.clientX,y:e.clientY}
    el.setPointerCapture(e.pointerId)
  },opts)
  root.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const {el,x,y}=drag,dx=e.clientX-x,dy=e.clientY-y
    if(Math.hypot(dx,dy)<=7&&!drag.moved)return
    drag.moved=true
    el.style.translate=`${dx}px ${dy}px`
    el.classList.add('mk-float')
    const rect=$('.mk-cart').getBoundingClientRect()
    drag.inside=e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top-10&&e.clientY<=rect.bottom+10
    $('.mk-cart').classList.toggle('mk-over',drag.inside)
  },opts)
  function drop(e){
    if(drag?.id!==e.pointerId)return
    const {el,moved,inside}=drag
    drag=null
    if(!moved)return
    el.style.translate='';el.classList.remove('mk-float')
    $('.mk-cart')?.classList.remove('mk-over')
    ignore=performance.now()+100
    if(inside&&e.type==='pointerup')add(el.dataset.mk.split(':')[1])
  }
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(ev,drop,opts)
  display()
}
window.Market=Object.freeze({open})
})()
