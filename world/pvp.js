import {league} from './league.js'
import {outfit} from './league-rules.js'
// 双人跨年级实时对战（二年级 vs 五年级）：打开游戏自动感应彼此在线，一键发起/接受 PK，零复制零输码
// 采用纯前端零依赖 MQTT over WebSocket 公共通道（多节点自动容灾），无需自建服务器
import {GRADE,isG2} from './grades.js'
import {rec} from './skill.js'
import {attachListening,canHear,hush} from './listen.js'
import {dealer,mark} from './bank.js'
import {HERO,hero,img} from './meta.js'
import {isResting} from './rest.js'

const BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://mqtt.eclipseprojects.io:443/mqtt',
]
// 自动模式并行寻找共同线路。邀请和战场都固定使用同一条成功线路。
let route=-1
const line=()=>presenceRoom?.available()[0]??0
function showLine(){
  const tag=document.getElementById('lineState')
  if(tag){
    const ids=presenceRoom?.available()||[]
    tag.textContent=ids.length?'已连接 · 线路 '+ids.map(i=>i+1).join('、'):'连接中 · '+(route<0?'正在尝试 3 条线路':'正在重试线路 '+(route+1))
  }
  const list=document.getElementById('pkPeers')
  if(list)renderPeerList(list)
}
const SITE_TAG = (() => {
  try {
    const raw = (location.host + location.pathname.replace(/index\.html$/,'')).toLowerCase()
    let h = 2166136261
    for (let i = 0; i < raw.length; i++) h = Math.imul(h ^ raw.charCodeAt(i), 16777619) >>> 0
    return h.toString(36)
  } catch {
    return 'home'
  }
})()
const FAMILY_CHANNEL = () => `fam_${SITE_TAG}_${(saveFamilyTag() || 'default').replace(/[^a-z0-9_-]/gi, '')}`
const TOPIC_PREFIX = 'startrail/pk2025/v2/'
const enc = new TextEncoder()
const dec = new TextDecoder()

function saveFamilyTag() {
  try { return localStorage.getItem('world.family.v1') || '' } catch { return '' }
}

// ───── 轻量级 MQTT 3.1.1 over WebSocket 客户端（零外部依赖） ─────
export function encodeVarInt(n) {
  const out = []
  do {
    let b = n & 0x7f
    n >>= 7
    if (n > 0) b |= 0x80
    out.push(b)
  } while (n > 0)
  return out
}

function utf8Field(str) {
  const b = enc.encode(str)
  return [(b.length >> 8) & 0xff, b.length & 0xff, ...b]
}

export function buildConnect(clientId) {
  const vh = [...utf8Field('MQTT'), 4, 0x02, 0, 60]
  const pl = utf8Field(clientId)
  return new Uint8Array([0x10, ...encodeVarInt(vh.length + pl.length), ...vh, ...pl])
}

export function buildSubscribe(pid, topic) {
  const body = [(pid >> 8) & 0xff, pid & 0xff, ...utf8Field(topic), 0]
  return new Uint8Array([0x82, ...encodeVarInt(body.length), ...body])
}

export function buildPublish(topic, text) {
  const t = utf8Field(topic)
  const p = enc.encode(text)
  const len = t.length + p.length
  const head = [0x30, ...encodeVarInt(len)]
  const out = new Uint8Array(head.length + len)
  out.set(head, 0)
  out.set(t, head.length)
  out.set(p, head.length + t.length)
  return out
}

export function parsePackets(buf, onPublish, control) {
  let off = 0
  while (off + 2 <= buf.length) {
    const type = buf[off] >> 4
    let mul = 1, rl = 0, idx = off + 1, done = false
    while (idx < buf.length) {
      const b = buf[idx++]
      rl += (b & 0x7f) * mul
      if ((b & 0x80) === 0) { done = true; break }
      mul *= 128
    }
    if (!done || idx + rl > buf.length) break
    if (type === 3) {
      const tlen = (buf[idx] << 8) | buf[idx + 1]
      const topic = dec.decode(buf.subarray(idx + 2, idx + 2 + tlen))
      const qos = (buf[off] >> 1) & 3
      const pOff = idx + 2 + tlen + (qos ? 2 : 0)
      const payload = dec.decode(buf.subarray(pOff, idx + rl))
      onPublish(topic, payload)
    }
    else control?.(type,buf.subarray(idx,idx+rl))
    off = idx + rl
  }
  return buf.subarray(off)
}

class MqttRoom {
  constructor(roomCode, onMsg, onState) {
    this.roomCode = roomCode
    this.topic = TOPIC_PREFIX + roomCode
    this.clientId = 'st_' + Math.random().toString(36).slice(2, 10)
    this.onMsg = onMsg
    this.onState = onState
    this.ws = null
    this.ping = null
    this.closed = false
    this.ready = false
    this.brokerIdx = route<0?0:route
    this.rx = new Uint8Array(0)
  }
  connect() {
    if(this.closed)return
    this.onState?.('connecting')
    this.rx=new Uint8Array(0)
    let ws, timer, stopped=false, subscribed=false, awaitingPing=false
    const retry=()=>{
      if(stopped||this.closed)return
      stopped=true
      clearTimeout(timer)
      clearInterval(this.ping)
      this.ready=false
      try{ws?.close()}catch{}
      this.onState?.('reconnecting')
      this.retry=setTimeout(()=>this.connect(),2400)
    }
    this.disconnect=retry
    try{
      ws=this.ws=new WebSocket(BROKERS[this.brokerIdx],'mqtt')
      ws.binaryType='arraybuffer'
    }catch{return retry()}
    timer=this.timeout=setTimeout(retry,7500)
    ws.onopen=()=>{if(!this.closed&&!stopped)ws.send(buildConnect(this.clientId))}
    ws.onerror=ws.onclose=retry
    ws.onmessage=e=>{
      if(stopped||this.closed)return
      const chunk=new Uint8Array(e.data)
      if(this.rx.length+chunk.length>262144)return retry()
      const merged=new Uint8Array(this.rx.length+chunk.length)
      merged.set(this.rx);merged.set(chunk,this.rx.length)
      this.rx=parsePackets(merged,(topic,payload)=>{
        if(!this.ready||topic!==this.topic)return
        let msg
        try{msg=JSON.parse(payload)}catch{return}
        if(typeof msg?.from==='string'&&msg.from!==this.clientId)this.onMsg?.(msg)
      },(type,body)=>{
        if(stopped||this.closed)return
        if(type===13){awaitingPing=false;return}
        if(type===2){
          if(subscribed||body.length!==2||body[1]!==0)return retry()
          subscribed=true
          ws.send(buildSubscribe(1,this.topic))
        }
        if(type!==9||this.ready)return
        if(!subscribed||body.length!==3||body[0]!==0||body[1]!==1||body[2]!==0)return retry()
        clearTimeout(timer)
        this.ready=true
        this.ping=setInterval(()=>{
          if(awaitingPing||ws.readyState!==1)return retry()
          awaitingPing=true
          ws.send(new Uint8Array([0xc0,0]))
        },10000)
        this.onState?.('connected')
      })
    }
  }
  send(obj){
    if(this.closed||!this.ready||this.ws?.readyState!==1)return
    try{this.ws.send(buildPublish(this.topic,JSON.stringify({...obj,from:this.clientId,ts:Date.now()})))}
    catch{this.disconnect()}
  }
  close(){
    this.closed=true
    this.ready=false
    clearTimeout(this.retry);clearTimeout(this.timeout);clearInterval(this.ping)
    try{this.ws?.close()}catch{}
  }
}

// Share one player identity across brokers, but never relay battle frames between them.
class Discovery {
  constructor(topic,receive,change){
    this.rooms=(route<0?BROKERS.map((_,i)=>i):[route]).map(idx=>{
      const room=new MqttRoom(topic,msg=>receive({...msg,via:idx}),state=>change(state,idx))
      room.brokerIdx=idx
      return room
    })
    this.clientId=this.rooms[0].clientId
    for(const room of this.rooms)room.clientId=this.clientId
  }
  available(){return this.rooms.filter(r=>r.ready).map(r=>r.brokerIdx)}
  get ready(){return this.rooms.some(r=>r.ready)}
  connect(){for(const room of this.rooms)room.connect()}
  close(){for(const room of this.rooms)room.close()}
  send(msg,via){for(const room of this.rooms)if(via==null||via===room.brokerIdx)room.send(msg)}
}

// ───── 全局自动感应（打开游戏即自动在线，无需输码/发链接） ─────
let C, $, $$, sheet, S
let saveRef = null
let keepRef = null
let presenceRoom = null
let presenceTimer = null
let pruneTimer = null
let battleRoom = null
let battleCleanup = null
let inBattle = false
let inviteEl = null
let pendingInvite = null
let inviteExpiry
function clearInvite(){
  clearTimeout(inviteExpiry)
  inviteEl?.remove()
  inviteEl=null
  pendingInvite=null
}
const peers = new Map() // clientId -> { player, status, lastSeen }

const SUB_OPT = [
  ['all','全科','语数英轮换'],['zh','语文','字词与课文'],
  ['math','数学','口算与应用'],['en','英语','单词与对话']
]
const subjectOf=k=>SUB_OPT.some(o=>o[0]===k)?k:'all'
const subName = (k) => SUB_OPT.find((x) => x[0] === k)?.[1] || '全科混战'
const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const defaultNick = () => (saveRef?.pkName || (isG2 ? '二年级小勇士' : '五年级大侠'))
const myInfo = () => ({
  league:3, outfit:outfit(saveRef||{}),
  name: defaultNick(),
  grade: GRADE.short,
  gradeId: GRADE.id,
  heroName: HERO[hero].n,
  heroImg: img(hero),
  heroCss: HERO[hero].css,
  ultName: HERO[hero].ult,
})

export function onlinePeers() {
  const now = Date.now()
  return [...peers.entries()]
    .filter(([, v]) => now - v.lastSeen < 12000)
    .map(([id, v]) => ({ id, ...v }))
    .sort((a, b) => (a.player.gradeId !== GRADE.id ? -1 : 1) - (b.player.gradeId !== GRADE.id ? -1 : 1))
}

function updateBannerUI() {
  const btn = document.getElementById('pkGo')
  const lobbyList = document.getElementById('pkPeers')
  if (lobbyList) renderPeerList(lobbyList)
  if (!btn) return
  const list = onlinePeers()
  const other = list.find((p) => p.player.gradeId !== GRADE.id) || list[0]
  if (other) {
    btn.classList.add('live')
    btn.innerHTML = `<span><b>🟢 ${esc(other.player.name)}（${esc(other.player.grade)}）在线！</b><small>可以邀请对方进入全境对抗</small></span><u>发起 PK ›</u>`
  } else {
    btn.classList.remove('live')
    btn.innerHTML = `<span><b>⚔️ 双人 PK 对打（自动感应对手）</b><small>全境对抗 · 平时认真练习，解锁队员和战服</small></span><u>去看看 ›</u>`
  }
}

function renderPeerList(container) {
  const list = onlinePeers()
  if (!list.length) {
    if(!presenceRoom?.ready){
      container.innerHTML='<div class="pk-empty"><b>还没连上对战网络</b><small>若持续连接中，两台设备可一起改选同一条线路。</small></div>'
      return
    }
    container.innerHTML = `<div class="pk-empty"><b>⏳ 正在等另一台手机上线…</b><small>两台设备都进入「对战」，保持在前台。看到对方昵称后，任选一人发起邀请。</small></div>`
    return
  }
  container.innerHTML = list.map((p) => `
    <div class="pk-peer">
      <img src="${esc(p.player.heroImg)}" alt="">
      <div>
        <b><i class="dot"></i>${esc(p.player.name)}</b>
        <small>${esc(p.player.grade)} · ${esc(p.player.heroName)} · ${p.status === 'battling' ? '对战中' : '在线可挑战'}</small>
      </div>
      <button type="button" class="gold pk-chal" data-chal="${esc(p.id)}" ${p.status === 'battling' ? 'disabled' : ''}>${p.status === 'battling' ? '忙' : '进入 3D 对战'}</button>
    </div>
  `).join('')
  container.querySelectorAll('[data-chal]').forEach((b) => {
    b.onclick = () => {
      C.unlock()
      S.get()
      const target = list.find((x) => x.id === b.dataset.chal)
      if (!target) return
      if(target.player.league!==3)return openPvp('对方还在旧版。两台设备都打开新版 3D 链接再邀请。')
      sendInvite(target.id,target.player,curSelectedSub,target.via)
    }
  })
}

let curSelectedSub = 'all'

function showInvitePopup(msg) {
  if (inBattle || waitingMatch || document.hidden || isResting()) return
  if(msg.sub!=='league'||msg.player?.league!==3||!/^m_[a-z0-9]{1,12}$/.test(msg.matchId)){
    presenceRoom?.send({type:'decline',to:msg.from,matchId:msg.matchId})
    const line=$('#lineState')
    if(line)line.textContent='已拒绝旧版邀请。请对方打开新版 3D 链接。'
    return
  }
  clearInvite()
  pendingInvite = msg
  inviteExpiry=setTimeout(clearInvite,31000)
  const p = msg.player || {}
  inviteEl = document.createElement('div')
  inviteEl.id = 'pk-invite'
  inviteEl.innerHTML = `
    <div class="pi-box">
      <img src="${esc(p.heroImg || img(hero))}" alt="">
      <div>
        <b>⚔️ ${esc(p.name || '小伙伴')}（${esc(p.grade || '')}）邀请你 PK！</b>
        <small>进入 3D 全境对抗 · ${subName(msg.subject)} · 三场各 5 分钟</small>
      </div>
    </div>
    <div class="pi-btns">
      <button type="button" class="dim" id="piNo">稍后</button>
      <button type="button" class="gold" id="piYes">✓ 接受挑战，开打！</button>
    </div>
  `
  document.body.append(inviteEl)
  S.get()
  inviteEl.querySelector('#piNo').onclick = () => {
    S.ui()
    presenceRoom?.send({ type: 'decline', to: msg.from, matchId: msg.matchId })
    clearInvite()
  }
  inviteEl.querySelector('#piYes').onclick = () => {
    C.unlock()
    S.get()
    const inv = pendingInvite
    clearInvite()
    if (!inv) return
    if(!presenceRoom?.available().includes(inv.via))return openPvp('邀请线路已断开，请重新邀请。')
    presenceRoom?.send({ type: 'accept', to: inv.from, matchId: inv.matchId, player: myInfo() },inv.via)
    enterBattleChannel(inv.matchId, myInfo(), inv.player, {subject:inv.subject,via:inv.via}, false)
  }
}

function sendInvite(targetId, targetPlayer, subject, via) {
  battleCleanup?.()
  battleCleanup=null
  const sub='league'
  const matchId = 'm_' + Math.random().toString(36).slice(2, 8)
  const info = myInfo()
  presenceRoom?.send({ type: 'invite', to: targetId, matchId, sub, subject, player: info },via)
  sheet(`
    <button class="dim bk" id="wtBk">‹ 取消等待</button>
    <div class="land">
      <h1 class="s">正在呼叫 ${esc(targetPlayer.name)}…</h1>
      <p>正在等待对方接受，30 秒后自动返回。<br>点一下立刻开打（3D · ${subName(subject)}）。</p>
    </div>
    <div class="pk-vs">
      <div class="pk-p on"><img src="${info.heroImg}" alt=""><b>${esc(info.name)}</b><span>${esc(info.grade)}</span></div>
      <div class="pk-mid">VS</div>
      <div class="pk-p wait"><img src="${esc(targetPlayer.heroImg)}" alt=""><b>${esc(targetPlayer.name)}</b><span>等待点击接受…</span></div>
    </div>
  `, 'map')
  let active = true
  const re = setInterval(() => {
    if (!active || inBattle) return clearInterval(re)
    presenceRoom?.send({ type: 'invite', to: targetId, matchId, sub, subject, player: myInfo() },via)
  }, 3500)
  const timeout=setTimeout(()=>{
    stopWait(true)
    openPvp('邀请超时，请确认对方还在对战页面，再试一次。')
  },30000)
  const stopWait = (cancel=false) => {
    if(cancel)presenceRoom?.send({type:'cancel',to:targetId,matchId},via)
    clearTimeout(timeout)
    active = false
    clearInterval(re)
    waitingMatch = null
  }
  waitingMatch = {
    matchId,targetId,stopWait,
    onAccept(msg) {
      stopWait()
      enterBattleChannel(matchId, myInfo(), msg.player || targetPlayer, {subject,via}, true)
    },
    onDecline() {
      stopWait()
      S.bad()
      openPvp('对方刚才点了「稍后」，等一会儿再叫 TA 吧！')
    },
  }
  $('#wtBk').onclick = () => {
    stopWait(true)
    S.ui()
    openPvp()
  }
}

let waitingMatch = null

export function initPvp(ctx) {
  C = ctx
  ;({ $, $$, sheet, S } = ctx)
  saveRef = ctx.save || null
  keepRef = ctx.keep || null
}

export function startPresence() {
  if (presenceRoom) return
  const sendBeat = () => {
    if (document.hidden || isResting()) return
    presenceRoom?.send({
      type: 'here',
      player: myInfo(),
      status: inBattle ? 'battling' : 'online',
    })
  }
  presenceRoom = new Discovery(
    FAMILY_CHANNEL(),
    (msg) => {
      if(msg.to&&msg.to!==presenceRoom.clientId)return
      if(msg.type==='cancel'&&pendingInvite?.from===msg.from&&pendingInvite.matchId===msg.matchId){
        clearInvite()
        return
      }
      if (msg.type === 'here' && msg.player) {
        const prev=peers.get(msg.from)
        const wasOffline = !prev
        const routes=prev?.routes||new Map()
        routes.set(msg.via,Date.now())
        const via=presenceRoom.available().find(n=>Date.now()-routes.get(n)<7000)
        peers.set(msg.from, { via,routes,player: msg.player, status: msg.status || 'online', lastSeen: Date.now() })
        if(prev && (prev.via!==via||prev.status!==msg.status||prev.player.name!==msg.player.name||prev.player.cup!==msg.player.cup))updateBannerUI()
        if (wasOffline) {
          updateBannerUI()
          sendBeat()
        }
        return
      }
      if (msg.type === 'bye') {
        if(peers.get(msg.from)?.via!==msg.via)return
        peers.delete(msg.from)
        updateBannerUI()
        return
      }
      if(msg.type==='invite'&&msg.to===presenceRoom.clientId){
        // If both tap at once, keep one invitation and let the other player confirm.
        if(waitingMatch?.targetId===msg.from&&msg.from<presenceRoom.clientId){
          waitingMatch.stopWait(true)
          openPvp()
        }
        if(pendingInvite)return
        showInvitePopup(msg)
        return
      }
      if (msg.type === 'accept' && waitingMatch && msg.matchId === waitingMatch.matchId && msg.player?.league===3 && msg.from===waitingMatch.targetId) {
        waitingMatch.onAccept(msg)
        return
      }
      if (msg.type === 'decline' && waitingMatch && msg.from===waitingMatch.targetId && msg.matchId === waitingMatch.matchId) {
        waitingMatch.onDecline(msg)
      }
    },
    (st,idx) => {
      if(st!=='connected')for(const [id,p] of peers){
        p.routes.delete(idx)
        if(p.via!==idx)continue
        p.via=presenceRoom.available().find(n=>Date.now()-p.routes.get(n)<7000)
        if(p.via==null)peers.delete(id)
      }
      showLine()
      if (st === 'connected') sendBeat()
    }
  )
  presenceRoom.connect()
  presenceTimer = setInterval(sendBeat, 3000)
  pruneTimer = setInterval(() => {
    const now = Date.now()
    let changed = false
    for (const [id, v] of peers) {
      if (now - v.lastSeen >= 12000) {
        peers.delete(id)
        changed = true
      }
    }
    if (changed) updateBannerUI()
  }, 4000)

}

addEventListener('pagehide', () => presenceRoom?.send({ type: 'bye' }))
function stopPresence(){
  presenceRoom?.send({type:'bye'})
  presenceRoom?.close();presenceRoom=null
  clearInterval(presenceTimer);clearInterval(pruneTimer)
  peers.clear();clearInvite()
}
function switchLine(n){
  stopPresence();route=n
  startPresence()
}

export function refreshPvpBanner() {
  updateBannerUI()
}

export function openPvp(tip = '') {
  startPresence()
  battleCleanup?.()
  battleCleanup = null
  battleRoom?.close()
  battleRoom = null
  inBattle = false
  curSelectedSub=subjectOf(saveRef.sub)
  const lobby=`<details id="partners" ${tip?"open":""}><summary>邀请对手 · ${GRADE.short} · ${subName(curSelectedSub)}</summary>
    ${tip?`<p>${esc(tip)}</p>`:''}
    <button type="button" class="gold pk-ai-btn" id="pkAiRank">⚔️ 单人 3D 名将排位赛（AI 1v1 随时上分）</button>
    <div id="lineState"></div><div id="pkPeers"></div>
    <small>各做本年级的题。三场各 5 分钟，个人答对 15 题才有资格获胜。收起面板可先探索长城。</small>
    <div class="pk-subs" id="pkSubs">${SUB_OPT.map(([k,n])=>`<button class="dim" data-ps="${k}" aria-pressed="${k===curSelectedSub}">${n}</button>`).join('')}</div>
    <label>公共线路请用昵称 <input id="pkNick" class="pk-in" maxlength="10" value="${esc(defaultNick())}"></label>
    <div class="pk-subs">${['自动','线路 1 · EMQX','线路 2 · HiveMQ','线路 3 · Eclipse'].map((name,i)=>`<button class="dim" data-line="${i-1}" aria-pressed="${route===i-1}">${name}</button>`).join('')}</div>
    <small>两台都选自动即可。公共线路只用昵称，确认是家人再接受。</small></details>`
  enterBattleChannel('wall_'+Date.now(),myInfo(),{name:'长城寻宝',outfit:[0,0,0]},{subject:curSelectedSub,training:true,map:1,lobby},true)
  showLine()
  if($('#pkAiRank'))$('#pkAiRank').onclick=()=>{
    C.unlock();S.get()
    battleCleanup?.();battleCleanup=null
    battleRoom?.close();battleRoom=null
    stopPresence()
    C.hub.openRanked?.(curSelectedSub)
  }
  $$('[data-line]').forEach(b=>b.onclick=()=>{
    switchLine(+b.dataset.line)
    $$('[data-line]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)))
  })
  $$('[data-ps]').forEach((b) => {
    b.onclick = () => {
      S.ui()
      curSelectedSub = b.dataset.ps
      saveRef.sub=curSelectedSub==='all'?saveRef.sub:curSelectedSub
      keepRef()
      $('#partners summary').textContent='邀请对手 · '+GRADE.short+' · '+subName(curSelectedSub)
      $$('[data-ps]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)))
    }
  })
  $('#pkNick').onchange = () => {
    const v = ($('#pkNick').value || '').trim() || defaultNick()
    if (saveRef) { saveRef.pkName = v; keepRef?.() }
    presenceRoom?.send({ type: 'here', player: myInfo(), status: 'online' })
  }
}

function makePvpDealer(sub) {
  if (sub === 'all') {
    const subs = ['zh', 'math', 'en']
    const ds = Object.fromEntries(subs.map((s) => [s, dealer({ sub: s, fin: 1, tier: 9, id: s + 'X' }, {})]))
    let idx = 0
    return {
      next() {
        for (let t = 0; t < 6; t++) {
          const s = subs[idx++ % subs.length]
          const q = ds[s].duel(1)[0]
          if (q && q.auto) return q
        }
        return ds.math.duel(1)[0]
      },
    }
  }
  const d = dealer({ sub, fin: 1, tier: 9, id: sub + 'X' }, {})
  return { next: () => d.duel(1)[0] }
}

function enterBattleChannel(matchId, me, opp, cfg, isHost) {
  battleCleanup?.()
  battleRoom?.close()
  inBattle = !cfg.training
  clearInvite()

  curSelectedSub=subjectOf(cfg.subject)
  let chosen=curSelectedSub,original=makePvpDealer(chosen)
  const retry=[]
  let turn=0
  const dl={next(){if(chosen!==curSelectedSub){chosen=curSelectedSub;original=makePvpDealer(chosen);retry.length=0}turn++;return retry[0]?.when<=turn?retry.shift().x:original.next()}}
  battleRoom=cfg.training?{connect(){},close(){},send(){}}:new MqttRoom(matchId)
  battleRoom.brokerIdx=cfg.via??line()
  battleCleanup=league({room:battleRoom,id:matchId,host:isHost,sheet,$,sound:S,exit:cfg.training?()=>{battleCleanup=null;battleRoom=null;stopPresence();C.hub.open('map')}:openPvp,lobby:cfg.lobby,
    training:cfg.training,mapId:cfg.map,
    names:[esc(me.name),esc(opp.name)],looks:isHost?[me.outfit,opp.outfit]:[opp.outfit,me.outfit],
    rest:isResting,save:saveRef,keep:keepRef,
    question:(result,pause)=>showQuestion(dl,(ok,review,x)=>{
      if(cfg.training&&x&&(ok||review)){
        rec(x,ok)
        if(ok)mark(x,true)
      }
      if(review&&x)retry.push({when:turn+3,x})
      result(ok,review,x)
    },pause)})
}

function showQuestion(dl,result,pause,silent=false){
    const AB='ABCDEF'
    const qBox = $('#pkQ')
    if (!qBox) return
    let x
    for(let j=0;j<16;j++){
      x=dl.next()
      if(x?.ch&&x.ch.w!=='tap'&&(!silent||!canHear(x)))break
    }
    if(x?.ch?.w==='tap'||(silent&&x&&canHear(x)))x=null
    if(!x?.ch){
      qBox.innerHTML='<button class="dim">换一道题</button>'
      qBox.firstElementChild.onclick=()=>showQuestion(dl,result,pause,silent)
      return
    }
    const c = x.ch, W = c.w
    let sel = W === 'multi' ? new Set() : W === 'tile' ? [] : ''
    qBox.innerHTML = `
      <div class="card q ${x.kind === 'math' ? '' : 'tx'}">
        ${x.pic ? `<div class="board">${x.pic}</div>` : ''}
        ${x.ps ? `<div class="ps">${x.ps.split('／').join('<br>')}</div>` : ''}
        <p>${x.q}</p>
      </div>
      ${canHear(x)?'<div class="yn sm"><button class="dim" id="normal">再听一遍</button><button class="dim" id="slow">慢一点</button></div><button class="dim" id="voiceState">播放中</button>':''}
      ${W === 'num'
        ? `<div class="nb"><b>？</b><span>${c.unit || ''}</span></div><div class="keys">${[7, 8, 9, 'del', 4, 5, 6, '.', 1, 2, 3, 0].map((k) => `<button type="button" data-k="${k}">${k === 'del' ? '⌫' : k}</button>`).join('')}<button type="button" class="gold" id="pqOk" disabled>提交答案</button></div>`
        : W === 'tile'
        ? `<div class="slots ${c.sep ? 'wd' : ''} ${c.en ? 'en' : ''}" id="pqSo"></div><div class="tls ${c.sep ? 'wd' : ''} ${c.en ? 'en' : ''}">${c.T.map((t, k) => `<button type="button" data-t="${k}">${t}</button>`).join('')}</div><button type="button" class="gold" id="pqOk" disabled>提交答案</button>`
        : `<div class="opts ${c.pic ? 'pc' : 'long'} ${W}">${c.L.map((o, k) => `<button type="button" data-o="${k}">${c.pic || W === 'multi' ? o.h : `<i>${AB[k]}</i><span>${o.h}</span>`}</button>`).join('')}</div>${W === 'multi' ? '<button type="button" class="gold" id="pqOk" disabled>提交答案</button>' : ''}`}
      <div id="pqRes"></div>
    `
    let submitted=false
    qBox.scrollIntoView({block:'nearest'})
    if(canHear(x)){
      attachListening(x,$('#normal'),$('#slow'),locked=>{
        if(submitted)return
        if(!locked)$("#replaceAudio")?.remove()
        pause(locked)
        qBox.querySelectorAll('[data-o]').forEach(b=>b.disabled=locked)
      },$('#voiceState'),()=>{
        if($('#replaceAudio'))return
        $('#voiceState').insertAdjacentHTML('afterend','<button class="dim" id="replaceAudio">仍听不到？换一道非听力题，不扣分</button>')
        $('#replaceAudio').onclick=()=>{
          submitted=true;hush();pause(false);showQuestion(dl,result,pause,true)
        }
      })
    }
    const judge = ok => {
      if(submitted||!qBox.isConnected||isResting())return
      submitted=true
      hush();pause(false)
      qBox.querySelectorAll('button').forEach(b=>b.disabled=true)
      if(ok)return result(true,false,x)
      mark(x,false)
      const steps=(x.steps||[]).map(([line,fig],k)=>`<div class="step"><b>${k+1}</b><p>${line}</p>${fig||''}</div>`).join('')
      qBox.innerHTML=`<div class="card q tx">${x.q}</div><div class="why"><b>正确答案：${x.t}</b>${x.why?`<p>${x.why}</p>`:''}</div>${steps}
        <button class="gold" id="understood">记住了，继续</button>`
      qBox.scrollIntoView({block:'start'})
      result(false,true,x)
      $('#understood').onclick=()=>result(false,false,x)
    }
    if (W === 'pick') {
      qBox.querySelectorAll('[data-o]').forEach((b) => {
        b.onclick = () => {
          const k = +b.dataset.o, ok = c.L[k].ok
          b.classList.add(ok ? 'yes' : 'bad')
          if (!ok) {
            const yi = c.L.findIndex((o) => o.ok)
            qBox.querySelector(`[data-o="${yi}"]`)?.classList.add('yes')
          }
          judge(ok)
        }
      })
    } else if (W === 'multi') {
      qBox.querySelectorAll('[data-o]').forEach((b) => {
        b.onclick = () => {
          const k = +b.dataset.o
          sel.has(k) ? sel.delete(k) : sel.add(k)
          b.classList.toggle('on', sel.has(k))
          $('#pqOk').disabled = !sel.size
          S.ui()
        }
      })
      $('#pqOk').onclick = () => judge(c.L.every((o, k) => o.ok === sel.has(k)))
    } else if (W === 'tile') {
      const draw = () => {
        $('#pqSo').innerHTML = Array.from({ length: c.n }, (_, k) => `<button type="button" data-s="${k}" ${sel[k] == null ? 'disabled' : ''}>${sel[k] == null ? '' : c.T[sel[k]]}</button>`).join('')
        qBox.querySelectorAll('[data-t]').forEach((b) => (b.disabled = sel.includes(+b.dataset.t)))
        $('#pqOk').disabled = sel.filter((v) => v != null).length < c.n
        qBox.querySelectorAll('[data-s]').forEach((b) => {
          b.onclick = () => { sel[+b.dataset.s] = null; S.ui(); draw() }
        })
      }
      draw()
      qBox.querySelectorAll('[data-t]').forEach((b) => {
        b.onclick = () => {
          let k = 0; while (sel[k] != null) k++
          if (k >= c.n) return
          sel[k] = +b.dataset.t; S.ui(); draw()
        }
      })
      $('#pqOk').onclick = () => judge(sel.map((k) => c.T[k]).join(c.sep) === x.t)
    } else if (W === 'num') {
      qBox.querySelectorAll('[data-k]').forEach((b) => {
        b.onclick = () => {
          const k = b.dataset.k
          if (k === 'del') sel = sel.slice(0, -1)
          else if (sel.length < 8 && !(k === '.' && sel.includes('.'))) sel = (k === '.' && !sel ? '0' : sel === '0' && k !== '.' ? '' : sel) + k
          qBox.querySelector('.nb b').textContent = sel || '？'
          $('#pqOk').disabled = !sel
          S.ui()
        }
      })
      $('#pqOk').onclick = () => judge(Math.abs(+sel - x.ans) < 1e-9)
    }
  }
