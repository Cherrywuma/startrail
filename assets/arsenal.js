/* Arcane weapons. Only evidence from the same vocabulary item can open a seal. */
(()=>{
  'use strict'
  const weapons=[
    {id:'ray',name:'星火枪',move:'星核光束',need:1,color:'#63eaff',hue:'#0986ff',
      hand:'rotate(-5) scale(.36) translate(-123 -146)',angle:-10},
    {id:'bow',name:'逐月弓',move:'月羽流星',need:3,color:'#ffdf76',hue:'#ed7618',
      hand:'skewX(-24) rotate(-90) scale(.485) translate(-230 -115)',angle:-16},
    {id:'blade',name:'破晓剑',move:'晨曦弧光',need:6,color:'#ef9fff',hue:'#ae39f7',
      hand:'rotate(-47) scale(.4) translate(-78 -120)',angle:-14}
  ]
  const tests=[['seen','认'],['spoken','读'],['said','句']]
  const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
  function ledger(unit,lab){
    const list=[]
    const checked=new Set()
    for(const [word,meaning] of unit.vocab||[]){
      if(checked.has(word)||!word)continue
      checked.add(word)
      const passed=tests.map(([k])=>lab?.words?.[word]?.[k]===true||k==='said'&&lab?.words?.[word]?.written===true)
      list.push({word,meaning,passed,count:passed.filter(Boolean).length})
    }
    return list.sort((a,b)=>(b.count%3)-(a.count%3)||a.count-b.count)
  }
  const learned=rows=>rows.filter(row=>row.count===3).length
  function equipped(unit,lab,progress){
    if(!progress?.equipped)return
    const n=learned(ledger(unit,lab))
    return weapons.find(w=>w.id===progress.equipped&&w.need<=n)
  }
  // The same paths fit the inspection viewport and the hero's animated hand.
  const path=(d,fill='none',edge='',width=2)=>`<path d="${d}" fill="${fill}" ${edge?`stroke="${edge}" stroke-width="${width}"`:''}/>`
  const stroke=(d,c='#ffe9a2',width=2)=>path(d,'none',c,width)
  const at=(tr,shape)=>`<g transform="${tr}">${shape}</g>`
  const glow=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="@halo"/>`
  const ring=(x,y,r,c,width=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${width}"/>`
  const star=(x,y,r)=>at(`translate(${x} ${y}) scale(${r/10})`,glow(0,0,21)+path('M0-12Q1-1 12 0Q1 1 0 12Q-1 1-12 0Q-1-1 0-12','#fff'))
  function jewel(x,y,r){
    return at(`translate(${x} ${y}) scale(${r/10})`,
      path('M0-17L14 0 0 17 -14 0Z','@gold','#090e28',1.4)+
      path('M0-13L10 0 0 13 -10 0Z','@core','#47234a',1)+
      path('M0-13L-10 0 0-3 6-1Z','#fffe')+
      path('M0-3L0 13 10 0Z','#160f5370')+glow(0,0,19)+star(-3,-4,4))
  }
  function ray(){
    return (
      // Emitter housing, stock, insulated grip.
      path('M67 92H223L273 77H413L435 95V115L408 133H258L217 151H150L135 179L138 190L126 199L83 189L78 177L104 132L58 133L23 164L10 149L18 87L38 81Z','@black','#030c21',5)+
      path('M17 88L31 84L60 94L85 93L59 119L32 141L13 151Z','@steel','#14152f')+
      path('M36 100L54 102L52 113L28 131L30 113Z','@black')+
      stroke('M21 89L14 151L27 140M36 97L70 99L42 119','@gold',5)+
      stroke('M24 120L23 133L46 114','@core',4)+
      path('M109 129L144 134L126 180L121 186L87 180Z','@black','@gold',4)+
      stroke('M107 147L132 153M102 156L127 162M98 165L122 171','#6b839e',3)+
      path('M82 174L138 184L133 199L82 191Z','@gold','#200f2b',3)+
      path('M181 110L202 121L190 152Q179 168 144 154L149 145Q172 155 180 143L181 128L163 127L158 142L153 118Z','@gold','#160d30')+
      path('M61 119L86 88L142 75H199L237 97L220 138L164 128L148 145L128 134L78 134Z','@steel','#0c1133',4)+
      path('M73 119L112 99L145 98L172 115L137 127L92 126Z','@black')+
      stroke('M88 119H118L142 112M285 141L360 133','@core',4)+
      // Split crystal rails and twin retracting fins.
      path('M172 103L216 64L353 65L415 49L385 81L353 100L290 103L242 126L185 134Z','@steel','#100d32',4)+
      path('M220 74L316 76L337 81L273 88L241 104L207 99Z','@black')+
      path('M218 84L251 67L388 60L313 71L278 78Z','#fff')+
      path('M259 92L371 87L384 106L373 123H279L244 136Z','@black','@gold',3)+
      path('M215 114L270 98L396 98V113H280L244 124Z','@core')+
      stroke('M212 117L275 104H384','#eafffc',4)+
      path('M273 123L347 117L401 125L368 151L286 145L251 161L210 150Z','@black','#101128',3)+
      path('M238 144L282 125L362 122L323 132L287 132L259 149L271 138Z','@steel')+
      stroke('M393 129L368 149L287 144L251 161L226 155','@gold',4)+
      path('M347 82L385 65L413 79L418 132L392 141L366 128L380 118L384 95Z','@gold','#1a1134',3)+
      path('M365 84L394 78L405 87V122L395 132L379 126L393 117V95Z','@black')+
      path('M397 86L412 75L433 83L446 106L430 133L413 136L404 127L413 113L411 97Z','@steel','#120923',4)+
      path('M417 90L432 96L436 109L430 121L418 124L422 106Z','@core','#2a3a62',3)+
      // Crowned receiver and suspended condensing crystal.
      path('M133 89L82 42L157 60L198 83L228 80L263 55L244 94L212 115L198 146L188 161L162 135L138 127L109 96Z','@gold','#211326',3)+
      path('M119 63L155 71L186 89L214 85L238 74L208 108L193 147L177 128L153 121Z','@black')+
      path('M96 50L157 62L187 78L152 66Z','#fff')+
      stroke('M129 79L168 94M178 128L187 140M210 93L226 85','@core',4)+
      ring(187,106,25,'@gold',7)+jewel(187,106,17)+jewel(40,104,6)+
      [0,1,2,3].map(i=>at(`translate(${i*15} 0)`,stroke('M303 126L293 141','@gold',6))).join('')+
      glow(427,105,33)+star(425,106,12)+star(393,66,7)+star(135,57,6)
    )
  }
  function bow(){
    const wing=
      path('M224 91Q193 46 146 57L103 75L79 65L93 87Q51 94 18 60Q6 114 84 118L98 131L143 121Q191 102 209 149Z','@black','#16092a',4)+
      path('M215 91Q168 49 129 80Q77 113 26 79Q60 123 134 99Q167 86 191 111Z','@core')+
      path('M21 64Q58 101 103 82Q158 40 212 78Q162 17 110 54L93 46L95 64Q54 86 21 64Z','@gold','#231131',3)+
      path('M41 76Q80 85 114 60Q148 30 192 63Q150 49 116 74Q81 96 41 76Z','@steel')+
      path('M88 89L55 33L107 70L134 63L122 80L78 101L87 96Z','@gold','#301132')+
      path('M73 52L100 76L95 87Z','@core')+
      stroke('M28 92Q69 126 129 96Q158 80 182 91','#fff',3)+
      path('M196 105Q153 78 113 116L61 118L97 145L100 128L141 131L179 119L206 139Z','@gold','#20112b',3)+
      path('M188 106Q153 92 124 117L148 114L139 122Z','@black')+
      path('M164 72Q203 76 212 111L206 144L178 159L193 128L177 102Z','@steel','#221039',3)+
      stroke('M172 84L198 111L193 137','@gold',4)+jewel(114,90,10)+jewel(187,110,8)+star(74,59,9)
    return stroke('M17 75L230 190L443 75','@core',3)+stroke('M17 75L230 185L443 75','#fff',1)+
      path('M199 97L260 97L261 126L199 126Z','@black','@gold',4)+
      wing+at('translate(460 0) scale(-1 1)',wing)+
      path('M230 4L256 56L238 46L236 168L253 193L236 185L230 212L224 185L207 193L224 168L222 46L204 56Z','@core','#ffe2a7',2)+
      path('M230 4L230 193L225 170L225 42L209 52Z','#fff')+
      path('M239 166L240 87L243 147L251 161L247 130L258 168Z','@gold')+
      path('M220 166L219 87L216 147L208 161L212 130L201 168Z','@gold')+
      ring(230,112,21,'@gold',4)+jewel(230,112,14)+star(230,30,14)
  }
  function blade(){
    return path('M145 97L166 72L192 84L343 81L372 85L453 120L372 155L343 159L192 156L166 168L145 143Z','@core','#150e31',5)+
      path('M170 89L353 87L448 119L355 97L220 104L182 111Z','#fff')+
      path('M191 106L301 105L369 112L451 120L283 130L211 125L273 144L184 141Z','@steel')+
      path('M167 105L211 108L240 116L337 120L232 125L206 143L167 133Z','@black')+
      path('M211 119L415 118L264 123Z','@core')+
      path('M203 152L354 138L444 123L371 150L343 156Z','#fff')+
      [0,1,2,3].map(i=>at(`translate(${i*21} 0)`,path('M240 108L249 119L240 130L233 120Z','@core','#fff',1))).join('')+
      path('M18 120L40 104L51 109L126 109L145 120L126 131L51 131L40 136Z','@black','#13112b',4)+
      [0,1,2,3,4].map(i=>at(`translate(${i*13} 0)`,stroke('M51 111L63 128','@gold',4))).join('')+
      jewel(31,120,13)+
      path('M83 33L131 64L145 90L172 82L214 49L203 92L183 109L222 120L183 131L203 148L214 191L172 158L145 150L131 176L83 207L114 153L103 139L119 120L103 101L114 87Z','@gold','#220c2b',4)+
      path('M103 54L132 80L141 98L175 93L200 69L172 114L201 120L172 126L200 171L175 147L141 142L132 160L103 186L128 149L111 137L128 120L111 103L128 91Z','@black')+
      stroke('M127 100L149 112L184 90M127 140L149 128L184 150','@core',5)+
      path('M133 120L176 112L193 120L176 128Z','@core')+
      jewel(148,120,21)+star(372,86,9)+star(430,120,8)+star(202,162,11)
  }
  const drawings={ray:ray(),bow:bow(),blade:blade()}
  const ink=weapon=>`--arm:${weapon.color};--arm-deep:${weapon.hue}`
  let serial=0
  function art(w,tr){
    const id='ar'+(++serial)+'-'
    const colors={
      gold:['#ffffd7','#f9ca69','#a65318','#ffe28e','#753f1d'],
      black:['#6d83b2','#223052','#060f29','#141e3c'],
      steel:['#f9ffff','#bcd7f2','#5e83ad','#1c3054','#6284b5'],
      core:['#fff',w.color,w.hue,'#14256c']
    }
    const paint=Object.entries(colors).map(([name,palette])=>
      `<linearGradient id="${id+name}" x1="0" x2=".15" y1="0" y2="1">${palette.map((c,i)=>
        `<stop offset="${i/(palette.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
    ).join('')
    return `<defs>${paint}<radialGradient id="${id}halo"><stop stop-color="#fff"/><stop offset=".25" stop-color="${w.color}" stop-opacity=".65"/><stop offset="1" stop-color="${w.hue}" stop-opacity="0"/></radialGradient></defs>`+
      at(tr,drawings[w.id].replace(/@(\w+)/g,(m,k)=>`url(#${id+k})`))
  }
  function preview(w,mini=false){
    return `<svg class="${mini?'relic ar-mini':'ar-art'}" aria-hidden="true" viewBox="0 0 460 260" stroke-linejoin="round" stroke-linecap="round">
      ${art(w,`translate(0 10) rotate(${mini?-28:w.angle} 230 120)`)}
    </svg>`
  }
  const icon=()=>preview(weapons[0],true)
  function wield(hero,w,unit,lab){
    const sword='<g class="sf-sword">'
    const hidden='<g class="sf-sword" display="none">'
    if(!w)return unit&&!learned(ledger(unit,lab))?hero.replace(sword,hidden):hero
    // Place the new group directly underneath the knight's glove. The original
    // sword stays in the template, hidden, so its nested gradients remain valid.
    const grip=`<g class="ar-grip ar-${w.id}" aria-label="${w.name}">${art(w,'translate(158 133) '+w.hand)}</g>`
    return hero.replace(sword,grip+hidden)
  }
  function effect(w,feedback){
    if(!w||!feedback?.ok)return ''
    const trail=w.id==='bow'?'<i></i><i></i><i></i>':'<i></i>'
    return `<div class="ar-fx ar-${w.id}" style="${ink(w)}" aria-hidden="true">${trail}<b></b><span></span></div>`
  }
  function open({root,unit,exit,icon,soundBtn,progress,lab,save,practice}){
    const rows=ledger(unit,lab)
    const n=learned(rows)
    const next=rows.find(row=>row.count!==3)
    let selected=equipped(unit,lab,progress)||weapons[0]
    const ctl=(key,txt,cl='',props='')=>`<button data-ar="${key}" class="${cl}" ${props}>${txt}</button>`
    const select=w=>{
      const active=equipped(unit,lab,progress)
      const open=w.need<=n
      const using=w===active
      const tagline=using?'已装备':open?'可装备':w.need+' 词解锁'
      return ctl(w.id,`${preview(w,true)}<strong>${w.name}</strong><small>${icon(using?'check':open?'sparkle':'lock')} ${tagline}</small>`,
        'ar-tab',`style="${ink(w)}" aria-pressed="${selected===w}"`)
    }
    const evidence=row=>ctl('word:'+rows.indexOf(row),`<span class="grow">${esc(row.meaning)}</span>${row.passed.map((ok,i)=>
      `<i class="${ok?'ar-done':''}" aria-label="${tests[i][1]+(ok?'已通过':'待练习')}">${ok?icon('check'):''}${tests[i][1]}</i>`).join('')}${icon('right')}`,'ar-evidence')
    function render(){
      const w=selected
      const active=equipped(unit,lab,progress)
      const ok=n>=w.need
      const using=w===active
      const label=using?'已装备':ok?'可装备':'尚未解锁'
      const delta=Math.max(w.need-n,0)
      const note=ok?`已达成 ${w.need} 个词的认读写要求`:`再掌握 ${delta} 个词，解锁${w.name}`
      const help=next?`同一个词认得出、读得出、写得对，才算掌握。`:'本单元词表已全部完成，隔天再来看看还记得多少。'
      const control=ok?(using?ctl('remove','卸下武器','ghost fill'):ctl('wear','装备'+w.name,'gold')):
        ctl('practice','去单词营练习 '+icon('right'),'gold')
      root.innerHTML=`<section class="ar-room" style="${ink(w)}">
        <header class="bar">${ctl('exit',icon('back'),'iconbtn','aria-label="返回地图"')}
          <div class="grow"><h2>武器库</h2><small>Unit ${unit.unit}　已掌握 ${n} / ${rows.length} 个词</small></div>${soundBtn()}
        </header>
        <div class="ar-view">
          <div class="ar-title"><h3>${w.name}</h3><span>${label}</span></div>
          <div class="ar-light"></div>${preview(w)}
          <div class="ar-move">${icon('sparkle')} ${w.move} ${icon('sparkle')}</div>
        </div>
        <div class="ar-body">
          <div class="ar-tabs">${weapons.map(select).join('')}</div>
          <section class="ar-progress" aria-live="polite">
            <div class="ar-line"><h3>${note}</h3><b>${Math.min(n,w.need)} / ${w.need}</b></div>
            <div class="ar-gauge">${Array.from({length:w.need},(_,i)=>`<i class="${i<n?'lit':''}"></i>`).join('')}</div>
            <p>${help}武器改变主线答对时的攻击效果，不加分。</p>
            ${control}
          </section>
          <div class="ar-tasks">
            <div class="ar-line"><h3>认读写记录</h3><small>点词单练</small></div>
            ${rows.slice(0,3).map(evidence).join('')}
            ${rows.length>3?`<details><summary>查看其余 ${rows.length-3} 个词</summary>${rows.slice(3).map(evidence).join('')}</details>`:''}
          </div>
        </div></section>`
      const room=root.querySelector('.ar-room')
      room.addEventListener('click',e=>{
        const cmd=e.target.closest('[data-ar]')?.dataset.ar
        if(!cmd||!room.isConnected)return
        Sound.unlock()
        if(cmd==='exit')return exit()
        if(cmd==='practice'&&next)return practice(next.word)
        if(cmd.startsWith('word:')){
          const row=rows[Number(cmd.split(':')[1])]
          if(row)return practice(row.word)
          return
        }
        if(cmd==='wear'&&selected.need<=learned(ledger(unit,lab))){
          progress.equipped=selected.id
          save();Sound.fx('break')
        }else if(cmd==='remove'){
          delete progress.equipped
          save();Sound.fx('click')
        }else{
          const w=weapons.find(w=>cmd===w.id)
          if(!w||w===selected)return
          selected=w
          Sound.fx('click')
        }
        render()
      })
    }
    render()
  }
  window.Arsenal=Object.freeze({icon,equipped,wield,effect,open})
})()
