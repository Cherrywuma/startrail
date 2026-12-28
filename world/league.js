import {progress,outfit,options,advance,createMatch,layout,chooseMaps,guide,objectives,prizes,rewardInfo,shot,verdict} from './league-rules.js'
import {deck} from './cup.js'
import {portrait,stageView} from './league-view.js'
import {hush} from './listen.js'

export function kit(save,keep,$,train,changed=()=>{}){
  const root=$('#locker')
  const stat=progress(save)
  if(stat.high>(save.uniformBest||0)){save.uniformBest=stat.high;keep()}
  let selected=outfit(save),preview=[...selected],backView=false
  root.innerHTML=`<summary>我的国风名将与换装 · 已解锁 ${options.flat().filter(o=>o[1]<=stat.high).length} / 18</summary>
    <div class="locker" id="lockerStage"><img id="model" alt="名将试装"><div><b id="wear"></b><br><small id="unlockInfo"></small><br><button type="button" class="dim" id="flipHero" style="margin-top:6px;font-size:13px;padding:5px 10px">查看背面</button></div></div>
    <small>去练功房或远征认真答题，累计答对够数且近期正确率达到 80% 才能换装。PK 不计入解锁，装备不加伤害。</small>
    <div class="info2">最近 90 个练习日答对 ${stat.n} 题 · 各项最近记录合计正确率 ${stat.rate}%</div>
    ${options.map((list,k)=>`<b>${['国风名将（男 / 女）','星辉流光','国风兵器'][k]}</b><div class="selection">${list.map(([n,need,tag],i)=>`<button class="dim" data-lock="${Number(need>stat.high)}" data-kit="${k}-${i}">${n}${k===0&&tag?'·'+tag[0]:''}${need>stat.high?' · '+need+'题':''}</button>`).join('')}</div>`).join('')}
    <button id="practiceNow" class="gold">去练功房解锁</button>`
  function draw(note){
    const heroOpt=options[0][preview[0]]
    const aura='#'+options[1][preview[1]][2].toString(16).padStart(6,'0')
    $('#lockerStage').style.setProperty('--aura',aura)
    $('#wear').textContent=`${heroOpt[0]}${heroOpt[3]?'（'+heroOpt[2]+' · '+heroOpt[3]+'）':''} · ${options[1][preview[1]][0]} · ${options[2][preview[2]][0]}`
    $('#unlockInfo').textContent=note
    $('#flipHero').textContent=backView?'查看正面':'查看背面'
    root.querySelectorAll('[data-kit]').forEach(b=>{
      const [k,i]=b.dataset.kit.split('-').map(Number)
      b.setAttribute('aria-pressed',String(selected[k]===i))
    })
    try{$('#model').src=portrait(null,preview,backView)}catch{$('#model').alt='试装预览暂不可用'}
  }
  $('#flipHero').onclick=()=>{backView=!backView;draw($('#unlockInfo').textContent||'当前装备 · 点击下方名称试装')}
  root.ontoggle=()=>{if(root.open&&root.isConnected&&!$('#model').src)draw('当前装备 · 点击下方名称试装')}
  root.querySelectorAll('[data-kit]').forEach(b=>b.onclick=()=>{
    const [k,i]=b.dataset.kit.split('-').map(Number),need=options[k][i][1]
    preview=[...selected];preview[k]=i
    if(stat.high<need){
      draw('仅试穿 · 还需答对 '+Math.max(0,need-stat.n)+' 题，'+(stat.missing?'至少再练 '+stat.missing+' 题，':'')+'近期正确率达到 80%。')
    }else{
      save.outfit=selected=[...preview];keep();changed();draw('已装备 · 下局生效')
    }
  })
  $('#practiceNow').onclick=train
}

const validLook=a=>options.map((list,k)=>Number.isInteger(a?.[k])&&list[a[k]]?a[k]:0)
const time=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
export function league({room,id,host,names,looks,$,sheet,question,exit,sound,rest,save,keep,training=false,mapId=0,lobby=''}){
  const i=host?0:1,questions=deck(id),now=()=>performance.now()
  let s=createMatch(id),peer,closed=false,last=0,prev=now(),opened=prev,phase='',asking=false,reading=false,
    rushStart=0,view,connected=false,report=false,ending=false,timer,failed=[],personal=null,seenShot=0,seenDown=0,prevHp=100
  if(training){
    s.mode='play';s.map=mapId;s.p[1].hidden=1e6;s.p[1].z=-100;s.training=true
    peer={seq:0};last=now()||1
  }
  const input={seq:0,stage:-1,vote:-1,round:-1,pick:-1,x:0,z:0,busy:false}
  const resolvedLooks=looks.map(validLook)
  if(training&&Number.isInteger(save.trainHero)&&options[0][save.trainHero])resolvedLooks[i][0]=save.trainHero
  sheet(`<div class="lg battleground${training?' training':''}">
    <div class="bar2"><b id="roundName"></b><button class="dim" id="leaveLeague">退出</button></div>
    <div id="link2" role="status">等待另一台设备连接…</div>
    <div id="totals" class="bar2"><div class="hpbox"><b>${names[0]}</b><progress max="100" id="hp0"></progress><span id="score0"></span></div>
    <b id="clock"></b><div class="hpbox op"><b>${names[1]}</b><progress max="100" id="hp1"></progress><span id="score1"></span></div></div>
    <div id="battleViewport">
      <div class="bar2"><b id="leagueGoal"></b><div class="util2">${training?'<button class="dim" id="pickHero" aria-label="单人练习切换名将">换将</button>':''}<button class="dim" id="music2"></button><button class="dim" id="fs2" aria-label="切换全屏横屏">横屏</button><button class="dim" id="camera">第一人称</button></div></div>
      <div class="scene"><canvas id="field"></canvas><span id="aim" hidden>＋</span><canvas id="radar2" width="220" height="180"></canvas></div>
    </div>
    <div id="landTip" role="status" hidden></div>
    ${training?`<div id="heroPicker" hidden><div class="hp-hd"><b>单人练习 · 自由选将（男女共 6 位）</b><button type="button" class="dim" id="closeHero">关闭</button></div><small>单人长城寻宝可实时切换全部国风名将体验；双人 PK 仍按练题进度解锁。</small><div class="hp-grid">${options[0].map(([n,,tag,title],idx)=>`<button type="button" class="dim" data-th="${idx}" aria-pressed="${resolvedLooks[i][0]===idx}"><img src="${portrait(null,[idx,0,0],false)}" alt="${n}"><span><b>${n}</b><em>${tag||''}${title?' · '+title:''}</em></span></button>`).join('')}</div></div>`:''}
    ${lobby}
    <div id="vote" class="voting"></div>
    <div id="rush" hidden></div>
    <div id="mission" hidden>
      <div id="joyZone" aria-hidden="true"></div>
      <button id="stick3" aria-label="拖动摇杆行走"><i></i></button>
      <div class="info2"><div id="duelMsg"></div><div id="stock"></div><div id="effect"></div></div>
      <div class="row3"><button class="gold" id="run2"><span class="l-full">答题冲刺</span><span class="l-rad"><i>⚡</i><b>冲刺</b></span></button><button class="gold" id="load2"><span class="l-full">${training?"答题寻宝":"答题装弹"}</span><span class="l-rad"><i>${training?"🗝":"✦"}</i><b>${training?"寻宝":"装弹"}</b></span></button><button class="gold" id="guard2"><span class="l-full">答题防守</span><span class="l-rad"><i>🛡</i><b>防守</b></span></button></div>
      <button class="dim" id="dodge2">闪避</button>
      <button class="dim" id="fire2" style="width:100%">开火</button>
      <small>左手摇杆行走，右手滑动转向。蓝点是你，红点是对手，金圈是目标，躲开橙色机关。开火自动对准 18 米内无遮挡的对手。</small>
      <details><summary>积分与道具说明</summary><small>个人答对 +10 分，回血 8、对方掉血 5。冲刺 +8 秒。闪避消耗 2 秒动力，冷却 3 秒，推动摇杆选择方向，松手时向道路中间闪避。装弹 +1，防守获得 12 秒护盾。连对 2 题送护盾，连对 3 题送重炮。命中 +4 分。宝箱 +9，夺旗 +22，过门 +4 / +4 / +16，占点 +5。抢答正确 +8，最快额外 +6，差距小于 0.2 秒并列。答题开始有 12 秒保护。血量归零回出生点，不提前结束。</small></details>
    </div>
    <div id="personal" hidden><b id="briefing"></b><div class="pka-q" id="pkQ"></div></div>
    <div id="report2" hidden></div></div>`,'wall-play')
  const el=k=>$('#'+k),write=(k,v)=>{const e=el(k);if(e.textContent!==String(v))e.textContent=v}
  const levels=[0,.35,1]
  let music=[0,1,2].includes(save.battleMusic)?save.battleMusic:2
  const blocked=()=>{
    const h=sound.health?.()
    return h&&(h.dead||h.state!=='running')
  }
  const labelMusic=()=>write('music2',music&&blocked()?'点按启声':['音乐关','音乐轻','音乐开'][music])
  try{sound.unlock?.()}catch{}
  labelMusic()
  el('music2').onclick=()=>{
    const retry=el('music2').textContent==='点按启声'
    try{sound.unlock?.()}catch{}
    if(!retry){
      music=[2,0,1][music]
      save.battleMusic=music
      keep()
    }
    if(!music)sound.score?.(null)
    labelMusic()
  }
  let tipTimer=null
  function showTip(msg){
    const box=el('landTip')
    if(!box)return
    box.textContent=msg;box.hidden=false
    clearTimeout(tipTimer);tipTimer=setTimeout(()=>{if(!closed)box.hidden=true},2800)
  }
  const land=()=>globalThis.__land
  const softLand=()=>land()?.isSoftLand?.()||!!(document.body?.classList?.contains?.('force-land')&&typeof innerWidth==='number'&&innerWidth<innerHeight)
  const pt=e=>land()?.pt?land().pt(e):(softLand()?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY})
  const vSize=()=>land()?.viewSize?land().viewSize():(softLand()?{w:innerHeight,h:innerWidth}:{w:typeof innerWidth==='number'?innerWidth:0,h:typeof innerHeight==='number'?innerHeight:0})
  const rCenter=b=>land()?.rectCenter?land().rectCenter(b):(softLand()?{x:b.top+b.height/2,y:innerWidth-(b.left+b.width/2)}:{x:b.left+b.width/2,y:b.top+b.height/2})
  const isFs=()=>land()?.isFs?land().isFs():!!(document.fullscreenElement||document.webkitFullscreenElement)
  const syncFs=()=>write('fs2',land()?.landLabel?land().landLabel():(softLand()?'竖屏':isFs()?'退全屏':(typeof innerWidth==='number'&&innerWidth>innerHeight?'全屏':'横屏')))
  syncFs()
  el('fs2').onclick=async()=>{
    if(land()?.toggleLand){await land().toggleLand(showTip);syncFs();return}
    try{
      if(softLand()){
        document.body?.classList?.remove?.('force-land')
        showTip('已切回竖屏模式')
      }else if(isFs()){
        await (document.exitFullscreen?.()||document.webkitExitFullscreen?.())
        try{globalThis.screen?.orientation?.unlock?.()}catch{}
      }else{
        const root=document.documentElement
        const req=root?.requestFullscreen||root?.webkitRequestFullscreen
        if(req)await req.call(root)
        try{await globalThis.screen?.orientation?.lock?.('landscape')}catch{}
        if(typeof innerWidth==='number'&&innerWidth<innerHeight){
          document.body?.classList?.add?.('force-land')
          showTip('已切换横屏模式，请横握手机；再点「竖屏」可切回')
        }
      }
    }catch{
      if(typeof innerWidth==='number'&&innerWidth<innerHeight){
        document.body?.classList?.add?.('force-land')
        showTip('已切换横屏模式，请横握手机；再点「竖屏」可切回')
      }
    }
    syncFs()
  }
  document.addEventListener?.('fullscreenchange',syncFs)
  addEventListener('resize',syncFs)
  addEventListener('landchange',syncFs)
  const keys=new Set(),radar=el('radar2')
  const stick=el('stick3'),joyZone=el('joyZone')
  let joy=null,joyId=null,joyOx=0,joyOy=0
  let prevShield=0,wasDodging=false,lastFoot=0,footX,footZ,notice='',noticeUntil=0
  function moveStick(e){
    if(closed||!connected||asking||s.mode!=='play'||e.pointerId!==joyId)return
    const p=pt(e),x=p.x-joyOx,y=p.y-joyOy
    const maxR=36,r=Math.max(maxR,Math.hypot(x,y))
    joy=[x/r,y/r]
    if(stick.firstElementChild)stick.firstElementChild.style.transform='translate('+joy[0]*30+'px,'+joy[1]*30+'px)'
  }
  function startStick(e,fromZone){
    if(closed||!connected||asking||s.mode!=='play'||joyId!==null)return
    joyId=e.pointerId
    try{e.currentTarget?.setPointerCapture?.(e.pointerId)}catch{}
    const p=pt(e),vs=vSize()
    if(fromZone&&vs.w>0){
      const sw=stick.offsetWidth||104,sh=stick.offsetHeight||104
      const cx=Math.max(sw/2+8,Math.min(vs.w*.45,p.x))
      const cy=Math.max(sh/2+56,Math.min(vs.h-sh/2-8,p.y))
      joyOx=cx;joyOy=cy
      if(stick.style){stick.style.position='fixed';stick.style.left=(cx-sw/2)+'px';stick.style.top=(cy-sh/2)+'px';stick.style.bottom='auto'}
    }else{
      const b=stick.getBoundingClientRect?.()||{left:0,top:0,width:96,height:96},c=rCenter(b)
      joyOx=c.x;joyOy=c.y
    }
    stick.classList?.add('active')
    moveStick(e)
  }
  function endStick(e){if(e.pointerId===joyId)idle()}
  stick.onpointerdown=e=>startStick(e,false)
  stick.onpointermove=moveStick;stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=endStick
  if(joyZone){
    joyZone.onpointerdown=e=>startStick(e,true)
    joyZone.onpointermove=moveStick;joyZone.onpointerup=joyZone.onpointercancel=joyZone.onlostpointercapture=endStick
  }
  function idle(){
    keys.clear();joy=null;joyId=null
    if(stick.firstElementChild)stick.firstElementChild.style.transform=''
    stick.classList?.remove('active')
    if(stick.style){stick.style.position='';stick.style.left='';stick.style.top='';stick.style.bottom=''}
    input.x=input.z=0
  }
  function usable(){return !closed&&connected&&!rest()&&!asking&&s.mode==='play'&&!s.p[i].evade&&input.seq===s.p[i].seq}
  function key(e){
    if(!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key))return
    if(e.type==='keyup')keys.delete(e.key)
    else if(usable()){e.preventDefault();keys.add(e.key)}
  }
  addEventListener('keydown',key);addEventListener('keyup',key);addEventListener('blur',idle)
  function close(){
    if(closed)return
    closed=true;clearTimeout(tipTimer);sound.score?.(null);clearInterval(timer);view?.dispose();hush();room.close()
    document.removeEventListener?.('fullscreenchange',syncFs)
    removeEventListener('resize',syncFs)
    removeEventListener('landchange',syncFs)
    removeEventListener('keydown',key);removeEventListener('keyup',key);removeEventListener('blur',idle)
  }
  function leave(note){room.send({type:'leagueQuit',host});close();exit(note)}
  el('leaveLeague').onclick=()=>leave(report?'':'已退出，练习记录保留。')
  el('camera').onclick=()=>{
    const next=view.toggle()
    write('camera',next);el('aim').hidden=next!=='俯视地图'
  }
  view=stageView(el('field'),radar,i,resolvedLooks)
  if(training&&el('pickHero')){
    const hpBox=el('heroPicker')
    el('pickHero').onclick=()=>{if(!hpBox)return;hpBox.hidden=!hpBox.hidden;if(!hpBox.hidden&&el('partners'))el('partners').open=false}
    if(el('closeHero'))el('closeHero').onclick=()=>{if(hpBox)hpBox.hidden=true}
    hpBox?.querySelectorAll?.('[data-th]').forEach(btn=>btn.onclick=()=>{
      const idx=+btn.dataset.th
      if(!options[0][idx])return
      resolvedLooks[i][0]=idx
      save.trainHero=idx;keep()
      view?.setLook?.(i,resolvedLooks[i])
      hpBox.querySelectorAll('[data-th]').forEach(v=>v.setAttribute('aria-pressed',String(+v.dataset.th===idx)))
      hpBox.hidden=true
      sound.ui?.()
      showTip('已切换为 '+options[0][idx][0]+'（'+options[0][idx][2]+'）')
    })
  }
  function scene(){
    const vote=s.mode==='vote'
    const map=vote?chooseMaps(id,s.stage)[input.stage===s.stage?input.vote:0]:s.map
    const f=layout(map)
    write('leagueGoal',(vote?'候选场景':objectives[f.mode])+' · '+f.name)
    view.update(vote?{...s,map,flag:-1,goal:0}:s)
    el('battleViewport').className=asking||s.mode!=='play'?'compact':''
  }
  scene()
  function act(cmd){
    // Combat buttons must not release a held joystick or arrow key.
    if(cmd!=='fire'&&cmd!=='dodge')idle()
    input.seq++;input.cmd=cmd
  }
  function ask(cmd,label){
    if(!usable())return
    asking=input.busy=true;idle()
    if(training){el('partners').open=false;if(el('heroPicker'))el('heroPicker').hidden=true}
    write('briefing',label+(training?'':' · 前 12 秒受保护'))
    el('battleViewport').className='compact';el('mission').hidden=true;el('personal').hidden=false;el('personal').scrollTop=0
    question((ok,review,x)=>{
      if(closed||!asking)return
      if(!reading){
        act(ok?cmd:'miss')
        ok?sound.get():sound.bad()
        if(!ok&&x)failed.push(x)
      }
      reading=review
      if(review)return
      asking=input.busy=false
      el('personal').hidden=true;el('pkQ').innerHTML='';el('mission').hidden=s.mode!=='play'
      el('menu').scrollTop=0
    },v=>{input.listening=v})
    el('menu').scrollTop=0
  }
  el('run2').onclick=()=>ask('move','答对获得 8 秒动力')
  el('load2').onclick=()=>ask('load',training?'答对获得一把宝箱钥匙':'答对装入一发')
  el('guard2').onclick=()=>ask('guard','答对获得护盾')
  el('dodge2').onclick=()=>{
    const a=s.p[i]
    if(!usable()||a.fuel<2||a.cool||a.freeze)return
    const [x,y]=joy||[+keys.has('ArrowRight')-keys.has('ArrowLeft'),+keys.has('ArrowDown')-keys.has('ArrowUp')]
    const d=Math.hypot(x,y)>.1?view.direction(x,y):{x:a.x>0?-1:1,z:0}
    input.dx=d.x;input.dz=d.z
    act('dodge')
  }
  el('fire2').onclick=()=>{if(!training&&usable()&&!shot(s,i)){view.face();act('fire')}}
  function finish(){
    if(report)return
    el('battleViewport').hidden=true;report=true;sound.score?.(null);idle();hush();view?.dispose();view=null
    const a=s.p[i]
    save.leagueLast={right:a.right,total:a.tries,fast:a.fast,score:a.score}
    keep()
    el('report2').hidden=false;el('report2').parentElement?.classList.add('finished')
    el('report2').innerHTML=`<h2>${verdict(s,i)}</h2>
      <p>个人题答对 ${a.right} / ${a.tries} · 抢答胜出 ${a.fast} 次 · 复活 ${a.down} 次</p>
      <h3>我的错题与漏答</h3>${failed.length?failed.map(x=>`<div class="card q tx">${x.pic||''}${x.q}<br><b>正确答案：${x.t}</b><p>${x.why||''}</p></div>`).join(''):'没有已记录的错题。'}
      <div class="yn sm" style="margin:8px 0">${failed.length?`<button id="printLeague" class="gold">🖨️ 打印本场错题（${failed.length} 题）</button>`:''}<button id="printLeagueAll" class="dim">📚 打印全部错题本</button></div>
      <button id="backLeague" class="gold">返回双人 PK</button>`
    if(el('printLeague'))el('printLeague').onclick=()=>{const pb=globalThis.__printBook;if(pb)pb.openPrintSheet({title:'长城对战本场错题卷',sessionItems:pb.collectSessionWrongItems(failed),defaultScope:'session'})}
    if(el('printLeagueAll'))el('printLeagueAll').onclick=()=>{const pb=globalThis.__printBook;if(pb)pb.openPrintSheet({defaultScope:'all'})}
    el('backLeague').onclick=()=>leave('')
    write('leaveLeague','返回');write('roundName','三场总成绩')
  }
  function paint(){
    const a=s.p[i],b=s.p[1-i],m=layout(s.map),q=questions[s.round]
    if(report)return
    for(const [k,p] of [a,b].entries()){
      el('hp'+k).value=p.hp;write('score'+k,p.score+' 分 · '+p.hp+' 血 · 对 '+p.right+' 题')
    }
    const next=s.mode+s.stage+'-'+s.round
    if(phase!==next){
      phase=next;idle();el('menu').scrollTop=0
      for(const [k,visible] of Object.entries({mission:s.mode==='play'&&!asking,personal:s.mode==='play'&&asking,vote:s.mode==='vote',rush:['rush','reveal'].includes(s.mode)}))el(k).hidden=!visible
      if(s.mode==='end'){finish();return}
      if(s.mode==='vote'){
        el('vote').innerHTML=`<h2>选一张地图</h2><small>三场各 5 分钟，另有九次公共抢答。个人答对满 15 题才能争冠。两票不同则从两票中选一张。</small>`+
          chooseMaps(id,s.stage).map((n,k)=>{const f=layout(n);return `<button class="dim" data-vote="${k}" style="--edge:#${f.theme[2].toString(16).padStart(6,'0')}">${f.name} · ${objectives[f.mode]}<small>${guide[f.mode]} 避开${f.theme[3]}。</small></button>`}).join('')
        el('vote').querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
          if(rest()||s.mode!=='vote')return
          input.stage=s.stage;input.vote=+btn.dataset.vote
          el('vote').querySelectorAll('button').forEach(v=>v.setAttribute('aria-pressed',String(v===btn)))
        })
      }else if(s.mode==='rush'){
        hush();sound.ui();rushStart=now()
        el('rush').innerHTML=`<small>公共抢答 ${s.round+1} / 9 · ${q.group} · 同题比速度</small><b>${q.q}</b>`+
          q.options.map((v,k)=>`<button class="dim" data-rush="${k}">${'ABC'[k]}　${v}</button>`).join('')+'<span id="feedback">每人一次机会，答错也要等对手完成。</span>'
        el('rush').querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
          const ms=Math.round(now()-rushStart)
          if(input.round===s.round||s.mode!=='rush'||ms>(15+s.p[i].extra)*1000||!connected||rest())return
          input.round=s.round;input.pick=+btn.dataset.rush;input.ms=ms
          el('rush').querySelectorAll('button').forEach(v=>v.disabled=true)
          write('feedback',q.options[input.pick]===q.answer?'答对！等对方提交。':'正确答案：'+q.answer+' · 等对方提交。')
        })
      }else if(s.mode==='reveal'){
        if(!a.correct)failed.push({q:q.q,t:q.answer})
        a.correct?sound.get():sound.bad()
        el('rush').innerHTML=`<b>${q.q}</b><p>正确答案：${q.answer}</p><strong>${a.prize>=0?'抢答获奖 · '+prizes[a.prize]+' · '+rewardInfo[a.prize]:a.correct?'答对 +8 分':a.pick<0?'本次超时':'再接再厉'}</strong>
          <small>${b.prize>=0?'对手获得 '+prizes[b.prize]:'下一题继续争取'} · 即将回到战场</small>`
      }else if(s.mode==='play'){

        if(asking&&input.listening)el('normal')?.click()
      }
    }
    scene()
    write('roundName',training?'长城寻宝 · 等待邀请':'第 '+(s.stage+1)+' 场 / 3 · '+(s.mode==='play'?'个人答对 '+a.right+'/15':s.mode==='vote'?'地图投票':'公共竞答'))
    write('clock',training?'单人':s.mode==='play'?time(Math.ceil(300-s.elapsed)):Math.max(0,Math.ceil(s.mode==='rush'?15+a.extra-s.clock:s.clock))+' 秒')
    if(s.mode!=='play')return

    const t=now()
    if(a.shots>seenShot){
      const fire=['gun','bow','xbow','shot'][validLook(looks[i])[2]]
      if(!asking)(sound[fire]||sound.gun)()
      notice=['命中','破盾','反弹'].includes(a.impact)?a.impact:'已开火'
      noticeUntil=t+850
    }
    if(!asking&&connected){
      if(a.evade&&!wasDodging)sound.warp?.()
      if(a.shield&&!prevShield)sound.clack?.()
      const distance=Math.hypot(a.x-footX,a.z-footZ)
      if(distance>.01&&distance<2&&!a.evade&&t-lastFoot>(a.fuel?210:340)){
        sound.step?.(m.name.includes('雪')?'snow':'wall');lastFoot=t
      }
    }
    footX=a.x;footZ=a.z;wasDodging=!!a.evade;prevShield=a.shield
    if(a.down>seenDown||a.hp<prevHp)sound.hurt()
    seenShot=a.shots;seenDown=a.down;prevHp=a.hp
    write('duelMsg',training?'答题取钥匙，走到金环打开宝箱。左手移动，右手转向。':m.mode===1&&s.flag>=0?(s.flag===i?'已夺旗！回到金圈。':'对手已夺旗，阻止对方回营！'):guide[m.mode])
    write('stock','冲刺 '+a.fuel.toFixed(1)+(training?' 秒 · 钥匙 ':' 秒 · 弹药 ')+a.ammo+'/4 · 连对 '+a.combo+' · 复活 '+a.down)
    write('effect',[t<noticeUntil&&notice,a.evade&&'闪避中',a.protect&&'保护 '+Math.ceil(a.protect)+'秒',a.shield&&'护盾',a.freeze&&'冰冻',a.hidden&&'隐身',a.heavy&&'重炮',a.reflect&&'反弹盾',a.life&&'复活石',a.extra&&'沙漏',a.jam&&'受干扰',a.hurt&&'机关命中'].filter(Boolean).join(' · ')||'避开'+m.theme[3])
    if(training){
      write('score1','已开 '+(a.chests||0)+' 箱')
      el('hp1').hidden=true;el('fire2').hidden=true
    }
    write('dodge2',a.cool?Math.ceil(a.cool)+' 秒':a.fuel<2?'闪避\n需冲刺':'闪避')
    el('dodge2').disabled=!usable()||!!a.cool||!!a.freeze||a.fuel<2
    const reason=shot(s,i)
    write('fire2',reason||'锁定对手 · 开火')
    for(const k of ['run2','load2','guard2','fire2'])el(k).disabled=!usable()||(k==='fire2'&&!!reason)
  }
  room.onMsg=m=>{
    if(closed||m.host!==!host)return
    if(m.type==='leagueQuit'){if(!report){close();exit('对方退出了本场比赛。')}return}
    if(m.type!=='league1')return
    if(host){if(!Number.isSafeInteger(m.input?.seq))return;peer=m.input}
    else{
      if(!Array.isArray(m.s?.p)||m.s.p.length!==2||!Number.isInteger(m.s.map)||m.s.map<0||m.s.map>=24)return
      if(!['vote','play','rush','reveal','end'].includes(m.s.mode)||!Number.isInteger(m.s.stage)||m.s.stage<0||m.s.stage>2||
        !Number.isInteger(m.s.round)||m.s.round<0||m.s.round>=(['rush','reveal'].includes(m.s.mode)?9:10)||
        m.s.p.some(p=>!p||!['right','tries','fast','score','down','fuel','hp','x','z','gate','extra','seq'].every(k=>Number.isFinite(p[k]))))return
      s=m.s;peer={paused:m.paused}
    }
    last=now()
  }
  function tick(){
    if(closed)return
    const t=now(),dt=(t-prev)/1000;prev=t
    if(training)last=t
    if(rest())opened=t
    if(!report&&t-Math.max(last,opened)>35000&&!rest())return leave('联机中断，请在同一条线路重新邀请。')
    input.paused=rest()||document.hidden
    connected=!!last&&t-last<2000&&!input.paused&&!peer.paused
    if(!report){
      labelMusic()
      const [a,b]=s.p
      const near=!training&&!a.hidden&&!b.hidden&&Math.hypot(a.x-b.x,a.z-b.z)<14
      const playing=connected&&music&&!asking&&s.mode==='play'
      sound.score?.(playing?(near?'duel':'explore'):'pause',levels[music])
    }
    if(!connected&&s.mode==='rush')rushStart+=dt*1000
    if(!connected||asking)idle()
    else{
      const [dx,dy]=joy||[+keys.has('ArrowRight')-keys.has('ArrowLeft'),+keys.has('ArrowDown')-keys.has('ArrowUp')]
      Object.assign(input,view?.direction?.(dx,dy)||{x:dx,z:dy})
    }
    if(host&&connected&&!report)advance(s,[input,peer],dt,questions[s.round])
    if(training){
      s.elapsed%=60
      s.p[1].z=-100;s.p[1].hidden=1e6
    }
    room.send({type:'league1',host,...(host?{s,paused:input.paused}:{input})})
    if(report&&t-ending>6000){close();return}
    el('link2').hidden=connected||report
    if(!connected)write('link2',input.paused||peer?.paused?'暂停中 · 等双方回到游戏':'正在同步，请保持两台设备在前台…')
    if(last)paint()
    if(report&&!ending)ending=t
  }
  timer=setInterval(tick,100);room.connect()
  return close
}
