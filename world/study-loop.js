// 学习-竞技双循环核心模块：每日学力目标领排位券、三国名将排位段位、错题复仇队列、3 秒微讲堂口诀与家长今日战报
import {errs,fixed,subOf} from './skill.js'
import {resolveErrItem,plain} from './print-book.js'

export const RANKS=[
  {n:'青铜新秀',c:'#d49a6a',ico:'🥉',ai:'青岚弓仙',aiPower:.78,aiFire:2.55,aiWave:10.5},
  {n:'白银骁将',c:'#cfd8ea',ico:'🥈',ai:'赤羽战姬',aiPower:.88,aiFire:2.25,aiWave:9.5},
  {n:'黄金虎将',c:'#ffd970',ico:'🥇',ai:'常山赵云',aiPower:.98,aiFire:2.0,aiWave:8.6},
  {n:'铂金统帅',c:'#6ae8ff',ico:'💎',ai:'东吴周瑜',aiPower:1.08,aiFire:1.8,aiWave:7.8},
  {n:'钻石军师',c:'#c89aff',ico:'👑',ai:'卧龙诸葛',aiPower:1.18,aiFire:1.62,aiWave:7.2},
  {n:'王者星将',c:'#ff8a4a',ico:'🔥',ai:'无双星将',aiPower:1.30,aiFire:1.45,aiWave:6.6}
]

export function todayKey(){
  const d=new Date()
  return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}

export function ensureRanked(save){
  return save.ranked??={stars:0,wins:0,games:0,streak:0,bestStreak:0,bestStars:0,lastSub:'all'}
}

export function rankOf(save){
  const r=ensureRanked(save)
  const stars=Math.max(0,r.stars|0)
  const idx=Math.min(RANKS.length-1,Math.floor(stars/3))
  const starInTier=idx===RANKS.length-1?(stars-15):stars%3
  const nextNeed=idx===RANKS.length-1?0:3-starInTier
  return{...RANKS[idx],idx,stars,starInTier,nextNeed,wins:r.wins|0,games:r.games|0,streak:r.streak|0,bestStreak:r.bestStreak|0}
}

export function ensureDaily(save,keep){
  const tk=todayKey()
  if(!save.dailyGoal||save.dailyGoal.date!==tk){
    save.dailyGoal={
      date:tk,
      tickets:1,        // 每日赠送 1 张免费热身排位券
      claimed:[false,false,false],
      revengeOk:0,
      clears:0,
      rankedPlayed:0,
      rankedWins:0,
      rankedRight:0,
      rankedTotal:0
    }
    keep?.()
  }
  return save.dailyGoal
}

export function dailyState(save,keep){
  const dg=ensureDaily(save,keep)
  const dayRec=save.days?.[dg.date]||{n:0,ok:0}
  const qDone=dayRec.n||0,qOk=dayRec.ok||0
  const acc=qDone?qOk/qDone:0
  const openWrongCount=errs().filter(e=>!fixed(e)).length
  const g1NeedRevenge=openWrongCount>0||dg.revengeOk>0
  const goals=[
    {
      id:'q10',
      title:'答题热身',
      desc:'今日完成 10 道学习题',
      cur:Math.min(10,qDone),
      need:10,
      done:qDone>=10,
      reward:2,
      claimed:!!dg.claimed[0]
    },
    g1NeedRevenge?{
      id:'rev2',
      title:'错题复仇',
      desc:'消灭或复仇 2 道错题',
      cur:Math.min(2,dg.revengeOk||0),
      need:2,
      done:(dg.revengeOk||0)>=2,
      reward:2,
      claimed:!!dg.claimed[1]
    }:{
      id:'acc80',
      title:'稳准学霸',
      desc:'今日做满 6 题且正确率 ≥ 80%',
      cur:Math.min(6,qDone),
      need:6,
      done:qDone>=6&&acc>=.8,
      reward:2,
      claimed:!!dg.claimed[1]
    },
    {
      id:'clr1',
      title:'闯关实战',
      desc:'完成 1 关冒险或 1 组专项练习',
      cur:Math.min(1,dg.clears||0),
      need:1,
      done:(dg.clears||0)>=1,
      reward:2,
      claimed:!!dg.claimed[2]
    }
  ]
  return{dg,goals,tickets:dg.tickets|0,qDone,qOk,acc,openWrongCount}
}

export function syncDailyRewards(save,keep){
  const st=dailyState(save,keep)
  const newly=[]
  st.goals.forEach((g,idx)=>{
    if(g.done&&!st.dg.claimed[idx]){
      st.dg.claimed[idx]=true
      st.dg.tickets=(st.dg.tickets|0)+g.reward
      newly.push(g)
    }
  })
  if(newly.length)keep?.()
  return{newly,tickets:st.dg.tickets|0,goals:st.goals}
}

export function consumeTicket(save,keep){
  const dg=ensureDaily(save,keep)
  if((dg.tickets|0)<1)return false
  dg.tickets--
  keep?.()
  return true
}

export function recordClear(save,keep){
  const dg=ensureDaily(save,keep)
  dg.clears=(dg.clears|0)+1
  keep?.()
  return syncDailyRewards(save,keep)
}

export function recordRevengeWin(save,keep){
  const dg=ensureDaily(save,keep)
  dg.revengeOk=(dg.revengeOk|0)+1
  keep?.()
  return syncDailyRewards(save,keep)
}

export function recordRankedResult(save,keep,{win,right=0,total=0,practice=false}){
  const dg=ensureDaily(save,keep)
  dg.rankedPlayed=(dg.rankedPlayed|0)+1
  dg.rankedRight=(dg.rankedRight|0)+(right|0)
  dg.rankedTotal=(dg.rankedTotal|0)+(total|0)
  if(win)dg.rankedWins=(dg.rankedWins|0)+1
  const r=ensureRanked(save)
  const beforeRank=rankOf(save)
  let starDelta=0
  if(!practice){
    r.games=(r.games|0)+1
    if(win){
      r.wins=(r.wins|0)+1
      r.streak=(r.streak|0)+1
      r.bestStreak=Math.max(r.bestStreak|0,r.streak)
      starDelta=r.streak>=3?2:1
      r.stars=(r.stars|0)+starDelta
      r.bestStars=Math.max(r.bestStars|0,r.stars)
    }else{
      r.streak=0
      if(r.stars>0&&r.stars%3>0){r.stars--;starDelta=-1} // 段位保护：每大段 0 星不掉段，保护孩子信心
    }
  }
  keep?.()
  const afterRank=rankOf(save)
  const rewards=syncDailyRewards(save,keep)
  return{beforeRank,afterRank,starDelta,promoted:afterRank.idx>beforeRank.idx,rewards}
}

// ───── 错题复仇队列（同局错后隔段重现 + 历史未改好错题悬赏） ─────
const sessionRevenge=[]
export function pushRevengeItem(x){
  if(!x||!x.id||x.k==='s'||!x.auto)return // 复仇悬赏怪以快节奏选择/填空/数学变式为主，保证战斗流畅
  if(sessionRevenge.some(r=>r.x.id===x.id))return
  sessionRevenge.push({x,at:Date.now(),fromSession:true})
}
export function clearSessionRevenge(){sessionRevenge.length=0}
export function popRevengeItem(sub='',minAgeMs=25000){
  const now=Date.now()
  const idx=sessionRevenge.findIndex(r=>(!sub||subOf(r.x)===sub)&&(now-r.at>=minAgeMs))
  if(idx>=0)return sessionRevenge.splice(idx,1)[0]
  // 若本局暂无到期错题，从历史错题本挑一道同科目未掌握的快题作为悬赏怪
  const hist=errs().filter(e=>!fixed(e)).sort((a,b)=>b.n-a.n)
  for(const e of hist){
    const x=resolveErrItem(e)
    if(!x||!x.auto||x.k==='s')continue
    if(sub&&subOf(x)!==sub)continue
    if(sessionRevenge.some(r=>r.x.id===x.id))continue
    return{x,fromHistory:true,errCount:e.n||1}
  }
  return null
}

// 3 秒微讲堂口诀（答错瞬间给出 1 句核心规律，帮助真正记住）
export function microTipOf(x){
  if(!x)return '读清题干关键词，再核对每一个条件。'
  if(x.why)return plain(x.why).split(/[。\n]/)[0]+'。'
  if(x.steps?.length)return plain(x.steps[0][0])
  if(x.kind==='math')return '先圈出已知条件和问题，列清每一步算式再核对得数。'
  if(x.kind==='en'||x.ttsLang==='en-US')return '先看清主语和语境，大声读一遍记牢固定搭配。'
  return '读清句意和偏旁/字音细节，下次遇到复仇怪就能一击必杀！'
}

// ───── 家长今日学习与竞技战报卡片 ─────
export function buildDailyReportText(save,grade){
  const st=dailyState(save)
  const rk=rankOf(save)
  const accTxt=st.qDone?Math.round(st.acc*100)+'%':'—'
  const rkAcc=st.dg.rankedTotal?Math.round(st.dg.rankedRight/st.dg.rankedTotal*100)+'%':'—'
  const doneGoals=st.goals.filter(g=>g.done).length
  return`${grade.title}（${grade.short}）今日学习战报 · ${st.dg.date}\n`+
    `• 今日学习：共做 ${st.qDone} 题，正确率 ${accTxt}\n`+
    `• 错题进展：今日复仇消灭 ${st.dg.revengeOk||0} 道，当前待改错题 ${st.openWrongCount} 道\n`+
    `• 名将排位：${rk.ico} ${rk.n}（${rk.stars}★），今日出战 ${st.dg.rankedPlayed||0} 场、胜 ${st.dg.rankedWins||0} 场，竞技答题正确率 ${rkAcc}\n`+
    `• 每日目标：已完成 ${doneGoals} / 3 项，剩余排位券 ${st.tickets} 张`
}

export function buildDailyReportHtml(save,grade){
  const st=dailyState(save)
  const rk=rankOf(save)
  const accTxt=st.qDone?Math.round(st.acc*100)+'%':'—'
  const rkAcc=st.dg.rankedTotal?Math.round(st.dg.rankedRight/st.dg.rankedTotal*100)+'%':'—'
  return`<section class="study-rep">
    <div class="sr-hd"><b>📋 家长今日学习战报</b><span>${st.dg.date} · ${grade.short}</span></div>
    <div class="sr-grid">
      <div><b>${st.qDone}</b><small>今日做题</small></div>
      <div><b>${accTxt}</b><small>今日正确率</small></div>
      <div><b>${st.dg.revengeOk||0}</b><small>复仇错题</small></div>
      <div><b style="color:${rk.c}">${rk.ico} ${rk.n}</b><small>今日 ${st.dg.rankedWins||0}胜/${st.dg.rankedPlayed||0}场 · 准${rkAcc}</small></div>
    </div>
    <div class="sr-goals">${st.goals.map(g=>`<div class="${g.done?'ok':''}"><span>${g.done?'✓':'○'} ${g.title}（${g.cur}/${g.need}）</span><em>${g.done?'已领 +2 🎫':'完奖 +2 🎫'}</em></div>`).join('')}</div>
    <div class="yn sm"><button type="button" class="dim" id="cpRep">📋 复制今日战报</button><button type="button" class="gold" id="goRankFromRep">⚔️ 名将排位（🎫 ${st.tickets}）</button></div>
  </section>`
}
