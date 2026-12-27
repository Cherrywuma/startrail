// 每组三题，题序和选项只由本场编号决定。
export const groups = ['历史人物','诗文典故','山河与文化']
const bank = [
[
'谁完成了统一六国的大业？ 秦始皇 汉武帝 唐太宗',
'谁在西汉出使西域？ 张骞 郑和 玄奘',
'《史记》的作者是谁？ 司马迁 司马光 班固',
'明朝七下西洋的航海家是谁？ 郑和 张骞 郑成功',
'谁主持修建了都江堰？ 李冰 大禹 鲁班',
'谁改进了造纸术？ 蔡伦 毕昇 张衡',
'北宋发明活字印刷术的是谁？ 毕昇 蔡伦 沈括',
'《本草纲目》的作者是谁？ 李时珍 华佗 张仲景',
'谁主持编写了《资治通鉴》？ 司马光 司马迁 孔子',
'唐代西行求取佛经的高僧是谁？ 玄奘 鉴真 郑和',
'南宋岳家军的统帅是谁？ 岳飞 戚继光 霍去病',
'谁撰写了《少年中国说》？ 梁启超 鲁迅 林则徐'
],[
'“负荆请罪”中，谁背着荆条去认错？ 廉颇 蔺相如 赵王',
'“完璧归赵”中，谁保护了和氏璧？ 蔺相如 廉颇 诸葛亮',
'《三国演义》中，谁巧用草船借箭？ 诸葛亮 周瑜 曹操',
'“谁言寸草心，报得三春晖”出自哪首诗？ 游子吟 乞巧 示儿',
'“桃花潭水深千尺”的下一句提到了谁？ 汪伦 杜甫 孟浩然',
'《示儿》中，陆游盼望的是什么？ 国家统一 金榜题名 五谷丰登',
'“飞流直下三千尺”描写的是哪座山的瀑布？ 庐山 黄山 泰山',
'“三顾茅庐”中，谁三次去请诸葛亮？ 刘备 关羽 孙权',
'“凿壁偷光”的故事讲的是谁？ 匡衡 孙敬 孔融',
'“独在异乡为异客”写的是哪个节日的思念？ 重阳节 端午节 中秋节',
'《枫桥夜泊》中，诗人听到了哪座寺院的钟声？ 寒山寺 灵隐寺 少林寺',
'“鞠躬尽瘁，死而后已”常用来赞美哪位蜀汉丞相？ 诸葛亮 曹操 周瑜'
],[
'苏州的拙政园属于哪类建筑？ 园林 宫殿 城楼',
'南京的旧称是哪一个？ 金陵 临安 姑苏',
'“姑苏城外寒山寺”里的姑苏是今天的哪里？ 苏州 扬州 杭州',
'兵马俑位于今天的哪个省？ 陕西 山西 河南',
'京杭大运河的南端在哪座城市？ 杭州 苏州 南京',
'“烟花三月下扬州”中的扬州在哪个省？ 江苏 浙江 安徽',
'牛郎织女鹊桥相会的传说与哪个节日有关？ 七夕节 元宵节 春节',
'赛龙舟、吃粽子是哪个节日的习俗？ 端午节 清明节 重阳节',
'文房四宝是笔、墨、纸和什么？ 砚 印 琴',
'甲骨文主要刻在哪里？ 龟甲兽骨 丝绸 竹简',
'哪条河流经南京，最终注入东海？ 长江 黄河 珠江',
'苏绣中的“苏”指的是哪座城市？ 苏州 扬州 无锡'
]]
export const limit=15000
export function deck(id){
  let seed=1
  for(const c of id)seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0
  function shuffle(a){
    for(let i=a.length-1;i>0;i--){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const j=Math.floor(seed/4294967296*(i+1))
      ;[a[i],a[j]]=[a[j],a[i]]
    }
    return a
  }
  return bank.flatMap((rows,i)=>shuffle([...rows]).slice(0,3).map(row=>{
    const [q,...options]=row.split(' '),answer=options[0]
    return {group:groups[i],q,answer,options:shuffle(options)}
  }))
}
export const player=()=>({hp:100,right:0,fast:0,combo:0})
export const valid=a=>a && Number.isInteger(a.ms)&&a.ms>=0&&a.ms<=limit&&
  (a.ms===limit?a.pick===-1:Number.isInteger(a.pick)&&a.pick>=0&&a.pick<3)
export function score(q,players,answers){
  const ok=answers.map(a=>q.options[a.pick]===q.answer)
  const moves=players.map((p,i)=>{
    const combo=ok[i]?p.combo+1:0
    const quick=ok[i]&&ok[1-i]&&answers[i].ms+200<=answers[1-i].ms
    const weapon=combo>=2?'雷霆炮':combo?'星光弓':'未命中'
    const damage=(combo>=2?20:combo?10:0)+(quick?6:0)
    return {combo,quick,weapon,damage,right:p.right+Number(ok[i]),fast:p.fast+Number(quick)}
  })
  return moves.map((m,i)=>{
    const hp=Math.max(0,players[i].hp-moves[1-i].damage)
    const healed=m.combo===3?100-hp:m.combo?Math.min(5,100-hp):0
    return {...m,hp:hp+healed,healed}
  })
}
export const compare=(a,b)=>a.hp-b.hp||a.right-b.right||a.fast-b.fast

// Both phones score the same locked choices. Repeat the short answer log so
// a dropped packet never duplicates damage or leaves the other phone behind.
export function playCup({id,room,host,names,sheet,$,$$,sound,rest,exit,finish,now=()=>performance.now()}){
  const questions=deck(id),mine=[],theirs=[]
  let players=[player(),player()],round=0,peerReady=-1,peerScored=0
  let start=null,reviewUntil=0,closed=false,lastSeen=now(),sent=-Infinity,finished=false
  const side=i=>`<div class="pka-side ${i?'opp':'me'}"><b style="overflow-wrap:anywhere">${names[i]}</b>
    <div class="pka-hp ${i?'opp':''}"><i id="cupBar${i}"></i><b id="cupHp${i}"></b></div>
    <div class="pka-meta" id="cupMeta${i}"></div></div>`
  sheet(`<div class="pka"><div class="pka-top">${side(0)}<div class="pka-mid"><b id="cupTime">VS</b><button id="cupQuit" class="dim pka-quit">退出</button></div>${side(1)}</div>
    <div class="pka-feed" id="cupFeed">正在同步两台手机…</div><div class="pka-q" id="cupQ"></div></div>`,'map')
  const feed=s=>$('#cupFeed').textContent=s
  function bars(){
    players.forEach((p,i)=>{
      $('#cupBar'+i).style.width=p.hp+'%'
      $('#cupHp'+i).textContent=p.hp+' / 100'
      $('#cupMeta'+i).textContent='答对 '+p.right+' · 连对 '+p.combo
    })
  }
  bars()
  function send(){
    sent=now()
    room.send({type:'cup1',host,ready:round,scored:round+Number(!!reviewUntil),log:mine})
  }
  function stop(){
    closed=true;clearInterval(timer);room.close()
  }
  function quit(reason){
    if(closed)return
    room.send({type:'cupQuit',host})
    stop();exit(reason)
  }
  $('#cupQuit').onclick=()=>quit('本场已退出，不计战绩。')
  function lock(pick){
    if(closed||start===null||mine.length!==round||rest())return
    const ms=Math.min(limit,Math.round(now()-start))
    mine.push({pick:ms===limit?-1:pick,ms})
    $$('[data-cup]').forEach(b=>{b.disabled=true;b.classList.toggle('on',+b.dataset.cup===mine[round].pick)})
    const q=questions[round]
    const wrong=ms===limit||q.options[pick]!==q.answer
    feed(wrong?'正确答案：'+q.answer+' · 等对方提交':'已锁定，等对手提交')
    send()
  }
  function ask(){
    const q=questions[round]
    feed(`${q.group} · 第 ${round+1} / 9 题`)
    $('#cupQ').innerHTML=`<div class="card q tx">${q.q}</div>
      <div class="opts long pick">${q.options.map((v,i)=>`<button data-cup="${i}"><i>${'ABC'[i]}</i><span>${v}</span></button>`).join('')}</div>
      <small>点选即提交 · 连对 2 题升级雷霆炮，连对第 3 题回满血</small>`
    $$('[data-cup]').forEach(b=>b.onclick=()=>lock(+b.dataset.cup))
    start=now()
  }
  function settle(){
    const q=questions[round],ans=[mine[round],theirs[round]]
    players=score(q,players,ans)
    bars()
    players[0].combo?sound.get():sound.bad()
    $('#cupTime').textContent='VS'
    feed(players[0].combo?'答对了！':ans[0].pick<0?'本题超时':'这题答错了')
    $('#cupQ').innerHTML=`<div class="card q tx">${q.q}<br><strong>${ans[0].pick<0?'超时未作答 · ':''}正确答案：${q.answer}</strong></div>`+
      players.map((p,i)=>`<div class="pka-feed ${p.combo?'good':'bad'}">${i?'对方':'我方'} · ${ans[i].pick<0?'超时':(ans[i].ms/1000).toFixed(2)+' 秒'} · ${p.weapon}${p.damage?' −'+p.damage:''}${p.quick?'（抢答 +6）':''}${p.combo===3?' · 满血！':p.healed?' · 回血 +'+p.healed:''}</div>`).join('')
    finished=round===questions.length-1||players.some(p=>!p.hp)
    reviewUntil=now()+3200
    send()
  }
  room.onMsg=m=>{
    if(closed||m.host!==!host)return
    if(m.type==='cupQuit'){
      if(!finished){stop();exit('对手已退出，本场不计战绩。')}
      return
    }
    if(m.type!=='cup1'||!Array.isArray(m.log)||m.log.length>questions.length||
       !m.log.every(valid)||!Number.isInteger(m.ready)||m.ready<0||m.ready>=questions.length||
       ![m.ready,m.ready+1].includes(m.log.length)||![m.ready,m.log.length].includes(m.scored))return
    lastSeen=now()
    peerReady=Math.max(peerReady,m.ready)
    peerScored=Math.max(peerScored,m.scored)
    for(let i=theirs.length;i<m.log.length;i++)theirs.push(m.log[i])
  }
  let paused=null
  function tick(){
    if(closed)return
    const t=now()
    if(rest()){paused??=t;return}
    if(paused!==null){
      if(start!==null)start+=t-paused
      if(reviewUntil)reviewUntil+=t-paused
      lastSeen=t;paused=null
    }
    if(t-sent>=400)send()
    if(t-lastSeen>25000&&!(finished&&peerScored>round))return quit('未能同步，请两台手机刷新后重新挑战。本场不计战绩。')
    if(reviewUntil){
      if(t<reviewUntil||peerScored<=round)return
      if(finished){send();stop();finish(players);return}
      round++;reviewUntil=0;start=null;send()
      $('#cupQ').innerHTML='';feed('等待双方准备好…')
    }
    if(start===null&&peerReady>=round)ask()
    if(start===null)return
    if(!mine[round]){
      $('#cupTime').textContent=Math.max(0,Math.ceil((limit-(t-start))/1000))+'s'
      if(t-start>=limit)lock(-1)
    }
    if(mine[round]&&theirs[round])settle()
  }
  const timer=setInterval(tick,80)
  room.connect()
  return stop
}
