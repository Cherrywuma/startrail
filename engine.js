// Combat and progression. No DOM, audio, storage or textbook dependencies.
(() => {
  'use strict'
  const ranks = ['倔强青铜','秩序白银','荣耀黄金','尊贵铂金','永恒钻石','至尊星耀','最强王者']
  const gear = {
    blade: {name:'逐星护符', icon:'rank', desc:'攻击 +8，强化每级再加 3'},
    cloak: {name:'苍穹战甲', icon:'armor', desc:'生命 +20，强化每级再加 8'},
    ring: {name:'晨曦指环', icon:'ring', desc:'暴击率 +12%，强化每级再加 4%'},
    scarlet: {name:'赤焰骑士',skin:1}, violet:{name:'月华剑圣',skin:2}
  }
  const daily = [['correct','答对 8 题',8,40],['combo','达成 4 连击',4,30],['wins','赢得 1 场战斗',1,60]]
  const medals = [['wins','初战告捷',1,60],['combo','十连剑影',10,120],['fixed','突破心魔',3,90],['boss','屠龙勇者',1,180],['perfect','无伤剑圣',5,200]]
  const tier = p => Math.min(6, Math.floor(p.stars / 5))
  const level = p => 1 + Math.floor(p.xp / 100)
  function stats(p) {
    let v = {hp:100,attack:22,crit:10}
    if(p.equip.blade) v.attack += 8 + 3*p.owned.blade
    if(p.equip.cloak) v.hp += 20 + 8*p.owned.cloak
    if(p.equip.ring) v.crit += 12 + 4*p.owned.ring
    return v
  }
  function player(name) {
    return {name, coins:0,xp:0,stars:0,peak:0,skin:0,equip:{},owned:{},filter:{},progress:{},
      medals:[],history:{},seasons:[],totals:{correct:0,combo:0,wins:0,fixed:0,boss:0,perfect:0}}
  }
  function calendar(p,date=new Date()) {
    const month=date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')
    const today=month+'-'+date.getDate()
    if (p.season !== month) {
      if(p.season && p.played) {
        p.seasons.push({month:p.season,stars:p.peak,coins:100+50*Math.min(6,Math.floor(p.peak/5))})
        p.stars = Math.floor(p.stars / 2)
      }
      p.season=month; p.peak=p.stars; p.played=0
    }
    if (p.day?.date!==today) p.day={date:today,correct:0,combo:0,wins:0,claimed:[]}
  }
  function claim(p,group,i) {
    let value
    if (group==='season') {
      const s=p.seasons[i]
      if(!s || s.claimed) return 0
      s.claimed=true; value=s.coins
    } else {
      const dailyMode=group==='daily', table=dailyMode?daily:medals, list=dailyMode?p.day.claimed:p.medals
      const [key,,target,reward]=table[i]
      if(list.includes(i)||(dailyMode?p.day:p.totals)[key]<target) return 0
      list.push(i); value=reward
    }
    p.coins+=value
    return value
  }
  function state(p,u,i) {
    const all=p.progress[u.id]??={}
    return all[u.stages[i].id]??={best:0,clear:false,errors:{},pending:null,run:null,last:null}
  }
  function accessible(p,u,library) {
    if(!u) return false
    if(u.requires) return u.requires.every(key=> {
      const prev=library.find(x=>x.id===key)
      return prev && state(p,prev,prev.stages.length-1).clear
    })
    const prior=library.filter(x=>x.subject===u.subject && x.grade===u.grade && x.term===u.term && x.unit<u.unit)
    return prior.every(x=>state(p,x,x.stages.length-1).clear)
  }
  function shuffled(list) {
    const a=list.slice()
    for(let i=a.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]
    }
    return a
  }
  function begin(p,u,i) {
    if(i && !state(p,u,i-1).clear) return
    const s=state(p,u,i), stage=u.stages[i]
    if(s.run) return s.run
    const errors=Object.keys(s.errors)
    const revive=errors.length>0, boss=stage.kind==='boss' && !revive
    // Never regenerate an in-flight route. Older saves finish with their original length.
    let deck=stage.questions
    const attempt=s.attempts??(s.clear?1:0)
    if(!revive){
      if(boss&&attempt%2===1&&stage.variants?.length===deck.length)deck=stage.variants
      if(!boss&&attempt>0)deck=shuffled(deck)
      s.attempts=attempt+1
    }
    const order=revive?errors:deck.map(q=>q.id)
    const base=stats(p), max=revive?errors.reduce((n,id)=>n+(2-s.errors[id])*25,0):Math.ceil(order.length*.8)*22
    s.run={revive,boss,order,index:0,hp:base.hp,base,foe:max,max,combo:0,right:0,
      ice:false,burn:false,armor:!revive&&stage.kind==='golem'?2:0,charge:0,skill:'',score:{},feedback:null}
    s.last=null
    return s.run
  }
  const find=(stage,id)=>stage.questions.find(q=>q.id===id)||stage.variants?.find(q=>q.id===id)
  const current=(s,stage)=>find(stage,s.run.order[s.run.index])
  const norm=value=>String(value).trim().replace(/\s+/g,' ').replace(/[’‘]/g,"'")
  const sentence=value=>norm(value).replace(/[,，]/g,' ').replace(/[。.]$/, '').replace(/\s+/g,' ').trim()
  function checkFields(q,answer) {
    const clean=q.sentences?sentence:norm
    return q.fields.map((f,i)=>f.slice(1).some(v=>clean(v)===clean(answer?.[i])))
  }
  function judge(q,answer) {
    if(q.type==='echo') return Number(answer)>=80
    if(q.fields) return checkFields(q,answer).every(Boolean)
    return [q.answer,...q.also||[]].some(v=>norm(v)===norm(answer))
  }
  function assessment(u,stage,r) {
    const weak=[], broken=[]
    let impossible=false
    const skills=r.boss?u.skills:[]
    for(const skill of skills) {
      const total=r.order.filter(id=>find(stage,id)?.skill===skill).length
      const {right=0,seen=0}=r.score[skill]||{}
      const need=Math.ceil(total*.8)
      if(!total||right<need) weak.push(skill)
      else broken.push(skill)
      if(right+total-seen<need) impossible=true
    }
    return {weak,broken,impossible}
  }
  function answer(p,u,i,value,detail='') {
    const s=state(p,u,i),stage=u.stages[i],r=s.run
    if(!r||r.feedback) return
    const q=current(s,stage), ok=judge(q,value)
    const previous=assessment(u,stage,r).broken.length, previousHP=r.foe
    if(!r.revive) {
      const record=(s.performance??={})[q.skill]??={seen:0,right:0}
      record.seen++
      if(ok)record.right++
      if(q.type==='echo'){
        const type=detail.includes('识别')?'recognized':'reviewed'
        record[type]=(record[type]||0)+1
      }
    }
    const count=r.score[q.skill]??={right:0,seen:0}
    count.seen++
    let crit=false,damage=0,effect='',heal=0
    const foe=r.revive?'revive':stage.kind
    const key=[u.id,stage.id,q.id].join('/')
    if(ok) {
      count.right++;r.right++;r.combo++
      p.totals.correct++;p.day.correct++
      for(const stats of [p.day,p.totals]) stats.combo=Math.max(stats.combo,r.combo)
      crit=(foe==='mage' && r.combo%2===0)||r.combo%3===0||Math.random()*100<r.base.crit
      damage=Math.round((r.base.attack+Math.min(5,r.combo-1)*2)*(crit?1.65:1)*(r.skill==='burst'?1.8:1))
      if(r.ice) {r.ice=false; heal=8;effect='破冰'}
      if(r.burn&&r.combo>=2) {r.burn=false;heal=12;effect='灭火'}
      if(foe==='golem') {
        if(r.armor) {r.armor--;damage=Math.floor(damage*.55);effect=r.armor?'碎甲':'破甲'}
        else damage=Math.round(damage*1.5)
      }
      if(r.boss && assessment(u,stage,r).broken.length>previous) effect=q.skill+'之盾破碎'
      r.charge=Math.min(3,r.charge+1)
      if(r.revive) {
        s.errors[q.id]++
        damage=25
        if(s.errors[q.id]>=2) {
          delete s.errors[q.id];p.totals.fixed++
          const h=p.history[key]
          h.fixed=true;effect='已掌握'
          h.step=Math.min(3,(h.step||0)+1)
          h.due=Date.now()+[0,1,3,7][h.step]*86400000
        } else effect='再对一次'
      }
      r.hp=Math.min(r.base.hp,r.hp+heal)
      r.foe=Math.max(1,r.foe-damage)
    } else {
      s.errors[q.id]=0
      const record=p.history[key]??={uid:u.id,index:i,id:q.id,times:0}
      record.times++;record.fixed=false;record.time=Date.now();record.step=0;record.due=0
      if(q.type!=='echo')record.last=value
      r.combo=0
      damage=r.boss?19+previous*3:30
      if(foe==='drake'){r.ice=true;effect='冰封'}
      if(foe==='mage'){r.foe=Math.min(r.max,r.foe+16); effect='汲取 +16'}
      if(foe==='griffin'){damage+=r.burn?15:0;r.burn=true;effect='灼烧'}
      if(r.skill==='guard'){damage=Math.ceil(damage*.35);effect='格挡'}
      r.hp=Math.max(0,r.hp-damage)
    }
    const result=assessment(u,stage,r)
    const end=r.revive?!Object.keys(s.errors).length:r.index+1===r.order.length
    const failed=!r.hp||(!r.revive && (result.impossible||r.right+r.order.length-(r.index+1)<Math.ceil(r.order.length*.8)))
    const pass=end&&!failed&&!result.weak.length
    if(pass&&!Object.keys(s.errors).length) r.foe=0
    else if(!r.revive) {
      // A live seal prevents early kills even when gear would deal lethal damage.
      const left=(r.order.length-r.index-1)/r.order.length
      const shields=r.boss?Math.max(left,result.weak.length/u.skills.length*.55):left
      r.foe=Math.max(r.foe,Math.ceil(r.max*shields*.68))
    }
    const absorbed=ok?Math.max(0,damage-previousHP+r.foe):0
    r.feedback={ok,crit,damage,effect,heal,absorbed,skill:r.skill,detail,value,pass,failed}
    r.skill=''
    return r.feedback
  }
  function advance(p,u,i) {
    const s=state(p,u,i),stage=u.stages[i],r=s.run,f=r?.feedback
    if(!f) return
    if(!f.pass&&!f.failed) {
      if(r.revive) {
        const id=r.order[r.index]
        if(id in s.errors) r.order.push(id)
      }
      r.index++
      r.feedback=null
      return
    }
    const pct=Math.floor(100*r.right/(r.index+1))
    let result={score:r.score,pct,seen:r.index+1,right:r.right,stars:0,revive:r.revive}
    if(!r.revive) {
      result.pct=Math.floor(100*r.right/r.order.length)
      result.total=r.order.length
      s.best=Math.max(s.best,result.pct)
      if(f.pass) s.pending=result
      else {
        p.played++
        if(p.stars>0){p.stars--;result.stars=-1}
      }
    }
    if(f.pass&&s.pending&&!Object.keys(s.errors).length) {
      const first=!s.clear, boss=stage.kind==='boss', before=level(p)
      result={...s.pending,win:true,stars:1,coins:first?(boss?300:100):35,xp:first?(boss?180:70):25}
      if(first&&gear[stage.loot]&&!(stage.loot in p.owned)) {result.loot=stage.loot; p.owned[stage.loot]=0}
      p.coins+=result.coins;p.xp+=result.xp;p.stars++;p.played++
      p.peak=Math.max(p.stars,p.peak)
      result.up=level(p)>before
      p.day.wins++;p.totals.wins++
      if(boss)p.totals.boss++
      if(result.pct===100)p.totals.perfect++
      s.clear=true;s.pending=null
    } else if(f.pass&&!s.pending) result.trained=true
    else if(!f.pass) result.failed=true
    s.run=null
    return s.last=result
  }
  // The page-by-page campaign. Saves from the earlier five-stage campaign keep every reward,
  // and a unit finished there stays finished.
  function quest(p,id) {
    const all=p.quest??={}, q=all[id]??={}
    q.clear??={};q.plays??={};q.said??={};q.miss??={}
    return q
  }
  const unitClear=(p,u)=>state(p,u,u.stages.length-1).clear
  const questOpen=(p,u,i)=>i===0||unitClear(p,u)||!!quest(p,u.id).clear[i-1]
  function questHit(p,combo) {
    p.totals.correct++;p.day.correct++
    for(const s of [p.day,p.totals])s.combo=Math.max(s.combo,combo)
  }
  function questMiss(p,uid,id,ok) {
    const book=quest(p,uid).miss, rec=book[id]
    if(!ok) {
      const next=book[id]=rec||{times:0}
      next.times++;next.fixed=false;next.time=Date.now()
    } else if(rec&&!rec.fixed) {rec.fixed=true;p.totals.fixed++}
  }
  function settleQuest(p,u,i,{win,right=0,total=0,hurts=0,coins=0,heard=true}) {
    const q=quest(p,u.id), last=window.QuestData[u.id].stages.length, boss=i===last
    const result={win,right,total,pct:total?Math.floor(100*right/total):0,stars:0,coins:0,xp:0,hurts}
    if(!win) {
      p.played++
      // A silent microphone is not a lost battle.
      if(heard&&p.stars>0){p.stars--;result.stars=-1}
      return result
    }
    const first=!q.clear[i], before=level(p)
    q.clear[i]=Math.max(q.clear[i]||0,3-Math.min(2,hurts))
    q.plays[i]=(q.plays[i]||0)+1
    result.stars=1;result.rating=3-Math.min(2,hurts)
    result.coins=(first?(boss?300:60):25)+Math.min(20,coins)
    result.xp=first?(boss?180:40):20
    // Equipment used to drop from five stages. Spread the same drops over the pages.
    const slot=boss?u.stages.length-1:(i+1)%Math.floor(last/(u.stages.length-1))===0?(i+1)/Math.floor(last/(u.stages.length-1))-1:-1
    if(slot>=0&&slot<u.stages.length-(boss?0:1)) {
      const old=state(p,u,slot), loot=u.stages[slot].loot
      if(gear[loot]&&!(loot in p.owned)){p.owned[loot]=0;result.loot=loot}
      old.clear=true;old.best=Math.max(old.best,result.pct);old.errors={};old.pending=null;old.run=null
    }
    p.coins+=result.coins;p.xp+=result.xp;p.stars++;p.played++
    p.peak=Math.max(p.stars,p.peak);result.up=level(p)>before
    p.day.wins++;p.totals.wins++
    if(boss)p.totals.boss++
    if(!hurts)p.totals.perfect++
    return result
  }
  window.Game={ranks,gear,daily,medals,tier,level,stats,player,calendar,claim,state,accessible,shuffled,begin,find,current,checkFields,judge,assessment,answer,advance,quest,unitClear,questOpen,questHit,questMiss,settleQuest}
})()
