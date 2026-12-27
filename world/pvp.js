import {kit,league} from './league.js'
import {outfit} from './league-rules.js'
// 双人跨年级实时对战（二年级 vs 五年级）：打开游戏自动感应彼此在线，一键发起/接受 PK，零复制零输码
// 采用纯前端零依赖 MQTT over WebSocket 公共通道（多节点自动容灾），无需自建服务器
import {playCup,compare} from './cup.js'
import {GRADE,isG2} from './grades.js'
import {arena} from './arena.js'
import {attachListening,canHear,hush} from './listen.js'
import {dealer,mark} from './bank.js'
import {HERO,hero,img} from './meta.js'
import {isResting} from './rest.js'

const BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://mqtt.eclipseprojects.io:443/mqtt',
]
// 自动重试原有的两条线路。校园网等限制端口时，可由双方手动选第三条。
let route=-1
const line=()=>route<0?(presenceRoom?.brokerIdx||0)%2:route
function showLine(){
  const tag=document.getElementById('lineState')
  if(tag)tag.textContent=(presenceRoom?.ready?'已连接':'连接中，正在重试')+' · 线路 '+(line()+1)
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

export function parsePackets(buf, onPublish) {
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
    if (this.closed) return
    const url = BROKERS[this.brokerIdx]
    this.onState?.('connecting', '正在感应在线对手…')
    this.rx=new Uint8Array(0)
    let settled = false
    try {
      const ws = new WebSocket(url, 'mqtt')
      ws.binaryType = 'arraybuffer'
      this.ws = ws
      const timer = setTimeout(() => {
        if (!settled && !this.closed) {
          try { ws.close() } catch {}
          retry()
        }
      }, 5500)
      const retry=()=>{
        if(settled||this.closed||this.ws!==ws)return
        settled=true;clearTimeout(timer)
        if(route<0&&this===presenceRoom)this.brokerIdx=1-this.brokerIdx
        this.onState?.('reconnecting','网络未连接，正在重试…')
        setTimeout(()=>this.connect(),2500)
      }
      ws.onopen = () => {
        ws.send(buildConnect(this.clientId))
      }
      ws.onmessage = (e) => {
        if(this.closed||ws!==this.ws||settled&&!this.ready)return
        const chunk = new Uint8Array(e.data)
        const merged = new Uint8Array(this.rx.length + chunk.length)
        merged.set(this.rx, 0)
        merged.set(chunk, this.rx.length)
        this.rx = parsePackets(merged, (_t, payload) => {
          try {
            const msg = JSON.parse(payload)
            if (msg && msg.from !== this.clientId) this.onMsg?.(msg)
          } catch {}
        })
        if (!this.ready && chunk[0] >> 4 === 2) {
          settled=true;clearTimeout(timer)
          this.ready = true
          ws.send(buildSubscribe(1, this.topic))
          this.onState?.('connected', '已连上感应频道')
          this.ping = setInterval(() => {
            if (this.ws?.readyState === 1) this.ws.send(new Uint8Array([0xc0, 0x00]))
          }, 25000)
        }
      }
      ws.onerror = retry
      ws.onclose = () => {
        if(this.ws!==ws)return
        if(!settled)return retry()
        clearInterval(this.ping)
        if (!this.closed && this.ready) {
          this.ready = false
          this.onState?.('reconnecting', '连接断开，正在重连…')
          setTimeout(() => this.connect(), 1800)
        }
      }
    } catch {
      this.onState?.('error', '当前浏览器不支持联机功能')
    }
  }
  send(obj) {
    if (this.closed||!this.ready||!this.ws || this.ws.readyState !== 1) return
    this.ws.send(buildPublish(this.topic, JSON.stringify({ ...obj, from: this.clientId, ts: Date.now() })))
  }
  close() {
    this.closed = true
    clearInterval(this.ping)
    try { this.ws?.close() } catch {}
  }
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
const peers = new Map() // clientId -> { player, status, lastSeen }

const SUB_OPT = [
  ['league','全境对抗 · 三场联赛','15 分钟实战 + 9 轮抢答 · 选人换装'],
  ['arena','机甲追击 · 3D 实战','同图追击 · 答题移动和装弹'],
  ['cup','🏆 人文历史锦标赛','同题抢答 · 雷霆炮 · 连对回血'],
  ['all', '全科混战', '语数英轮番'],
  ['math', '数学竞速', '口算与应用'],
  ['zh', '语文比拼', '字词与课文'],
  ['en', '英语冲锋', '单词与对话'],
]
const EMOTES = ['🔥 接招吧！', '⚡ 追上你啦！', '👏 好厉害！', '🛡️ 我稳住了！']
const subName = (k) => SUB_OPT.find((x) => x[0] === k)?.[1] || '全科混战'
const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const defaultNick = () => (saveRef?.pkName || (isG2 ? '二年级小勇士' : '五年级大侠'))
const myInfo = () => ({
  cup: 1, arena: 1, league:1, outfit:outfit(saveRef||{}),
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
    container.innerHTML = `<div class="pk-empty"><b>⏳ 正在等另一台手机上线…</b><small>让另一个小朋友也在手机上点开桌面图标，不用复制任何链接，这里会自动显示他的名字！</small></div>`
    return
  }
  container.innerHTML = list.map((p) => `
    <div class="pk-peer">
      <img src="${esc(p.player.heroImg)}" alt="">
      <div>
        <b><i class="dot"></i>${esc(p.player.name)}</b>
        <small>${esc(p.player.grade)} · ${esc(p.player.heroName)} · ${p.status === 'battling' ? '对战中' : '在线可挑战'}</small>
      </div>
      <button type="button" class="gold pk-chal" data-chal="${esc(p.id)}" ${p.status === 'battling' ? 'disabled' : ''}>${p.status === 'battling' ? '忙' : '直接挑战'}</button>
    </div>
  `).join('')
  container.querySelectorAll('[data-chal]').forEach((b) => {
    b.onclick = () => {
      C.unlock()
      S.get()
      const target = list.find((x) => x.id === b.dataset.chal)
      if (!target) return
      if(curSelectedSub==='league'&&target.player.league!==1){openPvp('请对方刷新游戏，更新后即可参加全境对抗。');return}
      if(curSelectedSub==='arena'&&target.player.arena!==1){openPvp('请对方刷新游戏，更新后即可参加机甲追击。');return}
      if(curSelectedSub==='cup'&&target.player.cup!==1){
        openPvp('请对方刷新游戏，更新后即可参加锦标赛。');return
      }
      sendInvite(target.id, target.player, curSelectedSub)
    }
  })
}

let curSelectedSub = 'league'

function showInvitePopup(msg) {
  if (inBattle || waitingMatch || isResting()) return
  if(msg.sub==='league'&&(!msg.player||!/^m_[a-z0-9]{1,12}$/.test(msg.matchId)))return
  pendingInvite = msg
  inviteEl?.remove()
  const p = msg.player || {}
  inviteEl = document.createElement('div')
  inviteEl.id = 'pk-invite'
  inviteEl.innerHTML = `
    <div class="pi-box">
      <img src="${esc(p.heroImg || img(hero))}" alt="">
      <div>
        <b>⚔️ ${esc(p.name || '小伙伴')}（${esc(p.grade || '')}）邀请你 PK！</b>
        <small>科目：${subName(msg.sub || 'all')} · ${msg.sub==='league'?'三场各 5 分钟，另有九轮同题抢答':msg.sub==='cup'?'同题抢答，连对回血':'各做各年级的题'}</small>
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
    inviteEl?.remove()
    inviteEl = null
    pendingInvite = null
  }
  inviteEl.querySelector('#piYes').onclick = () => {
    C.unlock()
    S.get()
    inviteEl?.remove()
    inviteEl = null
    const inv = pendingInvite
    pendingInvite = null
    if (!inv) return
    presenceRoom?.send({ type: 'accept', to: inv.from, matchId: inv.matchId, player: myInfo() })
    enterBattleChannel(inv.matchId, myInfo(), inv.player, { sub: inv.sub || 'all', duration: 180 }, false)
  }
}

function sendInvite(targetId, targetPlayer, sub) {
  const matchId = 'm_' + Math.random().toString(36).slice(2, 8)
  const info = myInfo()
  presenceRoom?.send({ type: 'invite', to: targetId, matchId, sub, player: info })
  sheet(`
    <button class="dim bk" id="wtBk">‹ 取消等待</button>
    <div class="land">
      <h1 class="s">正在呼叫 ${esc(targetPlayer.name)}…</h1>
      <p>对方手机上已经弹出「接受挑战」大按钮啦！<br>点一下立刻开打（${subName(sub)}）。</p>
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
    presenceRoom?.send({ type: 'invite', to: targetId, matchId, sub, player: myInfo() })
  }, 3500)
  const stopWait = () => {
    active = false
    clearInterval(re)
    waitingMatch = null
  }
  waitingMatch = {
    matchId,
    onAccept(msg) {
      stopWait()
      enterBattleChannel(matchId, myInfo(), msg.player || targetPlayer, { sub, duration: 180 }, true)
    },
    onDecline() {
      stopWait()
      S.bad()
      openPvp('对方刚才点了「稍后」，等一会儿再叫 TA 吧！')
    },
  }
  $('#wtBk').onclick = () => {
    stopWait()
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
  startPresence()
}

export function startPresence() {
  if (presenceRoom) return
  const sendBeat = () => {
    if ((document.hidden&&!document.getElementById('pkPeers')) || isResting()) return
    presenceRoom?.send({
      type: 'here',
      player: myInfo(),
      status: inBattle ? 'battling' : 'online',
    })
  }
  presenceRoom = new MqttRoom(
    FAMILY_CHANNEL(),
    (msg) => {
      if (msg.type === 'here' && msg.player) {
        const prev=peers.get(msg.from)
        const wasOffline = !prev
        peers.set(msg.from, { player: msg.player, status: msg.status || 'online', lastSeen: Date.now() })
        if(prev && (prev.status!==msg.status||prev.player.name!==msg.player.name||prev.player.cup!==msg.player.cup))updateBannerUI()
        if (wasOffline) {
          updateBannerUI()
          sendBeat()
        }
        return
      }
      if (msg.type === 'bye') {
        peers.delete(msg.from)
        updateBannerUI()
        return
      }
      if (msg.type === 'invite' && (!msg.to || msg.to === presenceRoom.clientId)) {
        if (!pendingInvite || pendingInvite.matchId !== msg.matchId) showInvitePopup(msg)
        return
      }
      if (msg.type === 'accept' && waitingMatch && msg.matchId === waitingMatch.matchId) {
        waitingMatch.onAccept(msg)
        return
      }
      if (msg.type === 'decline' && waitingMatch && msg.matchId === waitingMatch.matchId) {
        waitingMatch.onDecline(msg)
      }
    },
    (st) => {
      if(st!=='connected')peers.clear()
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
function switchLine(n){
  presenceRoom?.send({type:'bye'})
  presenceRoom?.close();presenceRoom=null
  clearInterval(presenceTimer);clearInterval(pruneTimer)
  peers.clear();route=n
  startPresence()
}

export function refreshPvpBanner() {
  updateBannerUI()
}

export function openPvp(tip = '') {
  battleCleanup?.()
  battleCleanup = null
  battleRoom?.close()
  battleRoom = null
  inBattle = false
  const myName = defaultNick()
  sheet(`
    <button class="dim bk" id="pkBk">‹ 返回大厅</button>
    <div class="land">
      <h1 class="s">⚔️ 双人自动感应 PK</h1>
      <p>不用复制链接、不用输房间号！<br>另一台手机打开游戏就会自动出现在下面，<b>点一下就能开打</b>。</p>
    </div>
    ${tip ? `<p class="nt g2-tip">${esc(tip)}</p>` : ''}
    <div class="pk-me">
      <img src="${img(hero)}" alt="">
      <div>
        <small>我的名字（当前：<b>${GRADE.short}</b> · ${HERO[hero].n}）</small>
        <input id="pkNick" class="pk-in" maxlength="10" value="${esc(myName)}" placeholder="输入你的昵称">
      </div>
    </div>
    <details class="kit" id="locker"></details>
    <h2>选择对战模式</h2>
    <div class="pk-subs" id="pkSubs">${SUB_OPT.map(([k, n, d]) => `<button type="button" data-ps="${k}" ${k==='league'||k==='cup'||k==='arena'?'style="grid-column:1/-1"':''} aria-pressed="${k === curSelectedSub}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>
    <div id="leagueRules" class="pka-feed" ${curSelectedSub==='league'?'':'hidden'}>
      三场各 5 分钟，血量归零可以复活。各做本年级题，答对后移动、装弹或防守。个人答对至少 15 题才能争冠。每场还有 3 道人文抢答，抢赢得道具。<br>
      <b>想换队员、战服和武器外观？平时去练功房或远征认真做题，近期正确率达到 80%，再看上方换装进度！</b></div>
    <div id="cupRules" class="pka-feed" ${curSelectedSub==='cup'?'':'hidden'}>
      三关九题 · 每题 15 秒，点选即提交。双方答对才比速度，快至少 0.2 秒多打 6 点。<br>
      答对打 10 点、回 5 点。连对两题起自动发射雷霆炮，打 20 点。连对第 3 题回满血，答错或超时断连。<br>
      血量归零提前结束。先比剩余血量，再比答对数和抢答胜场。</div>
    <h2>🟢 感应到的在线对手</h2>
    <div class="pka-feed" id="lineState"></div>
    <div id="pkPeers"></div>
    <p class="nt">两台设备看不到彼此？选同一条线路再试。使用公共联机服务，请用游戏昵称。</p>
    <div class="pk-subs">${['自动','线路 1 · EMQX','线路 2 · HiveMQ','线路 3 · Eclipse'].map((name,i)=>`<button class="dim" data-line="${i-1}" aria-pressed="${route===i-1}">${name}</button>`).join('')}</div>
    <p class="nt">联赛抢答与锦标赛双方同题，个人题按年级出题。</p>
  `, 'map')

  kit(saveRef,keepRef,$,()=>C.hub.open('train'))
  showLine()
  $$('[data-line]').forEach(b=>b.onclick=()=>{
    switchLine(+b.dataset.line)
    $$('[data-line]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)))
  })
  $$('[data-ps]').forEach((b) => {
    b.onclick = () => {
      S.ui()
      curSelectedSub = b.dataset.ps
      $('#leagueRules').hidden=curSelectedSub!=='league'
      $('#cupRules').hidden=curSelectedSub!=='cup'
      $$('[data-ps]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)))
    }
  })
  $('#pkNick').onchange = () => {
    const v = ($('#pkNick').value || '').trim() || defaultNick()
    if (saveRef) { saveRef.pkName = v; keepRef?.() }
    presenceRoom?.send({ type: 'here', player: myInfo(), status: 'online' })
  }
  $('#pkBk').onclick = () => {
    S.ui()
    C.hub.open('map')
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
  inBattle = true
  inviteEl?.remove()
  inviteEl = null
  pendingInvite = null

  if(cfg.sub==='league'){
    curSelectedSub='league'
    const original=makePvpDealer('all'),retry=[]
    let turn=0
    const dl={next(){turn++;return retry[0]?.when<=turn?retry.shift().x:original.next()}}
    battleRoom=new MqttRoom(matchId)
    battleRoom.brokerIdx=line()
    battleCleanup=league({room:battleRoom,id:matchId,host:isHost,sheet,$,sound:S,exit:openPvp,
      names:[esc(me.name),esc(opp.name)],looks:isHost?[me.outfit,opp.outfit]:[opp.outfit,me.outfit],
      rest:isResting,save:saveRef,keep:keepRef,
      question:(result,pause)=>showQuestion(dl,(ok,review,x)=>{
        if(review&&x)retry.push({when:turn+3,x})
        result(ok,review,x)
      },pause)})
    return
  }
  if(cfg.sub==='arena'){
    curSelectedSub='arena'
    const dl=makePvpDealer('all')
    battleRoom=new MqttRoom(matchId)
    battleRoom.brokerIdx=line()
    battleCleanup=arena({room:battleRoom,host:isHost,sheet,$,sound:S,exit:openPvp,
      names:[esc(me.name),esc(opp.name)],rest:isResting,
      question:(result,pause)=>showQuestion(dl,result,pause)})
    return
  }
  if(cfg.sub==='cup'){
    curSelectedSub='cup'
    battleRoom=new MqttRoom(matchId)
    battleRoom.brokerIdx=line()
    battleCleanup=playCup({
      id:matchId,room:battleRoom,host:isHost,names:[esc(me.name),esc(opp.name)],
      sheet,$,$$,sound:S,rest:isResting,exit:openPvp,
      finish([a,b]){
        battleCleanup=null
        battleRoom=null
        inBattle=false
        const result=compare(a,b)
        const reward=a.right?(result>0?40:result<0?25:35):0
        if(saveRef&&reward){saveRef.dust=(saveRef.dust||0)+reward;keepRef?.()}
        result>=0&&a.right?S.win():S.clack()
        const summary=(name,p)=>`<div class="pk-rc"><b>${esc(name)}</b><div>血量 ${p.hp}</div><div>答对 ${p.right} 题</div><div>抢答胜出 ${p.fast} 次</div></div>`
        sheet(`<div class="land"><h1 class="s">${result>0?'🏆 本场冠军':result<0?'再接再厉':'平分秋色'}</h1>
          <p>人文历史锦标赛 · 星尘 ＋${reward}</p></div>
          <div class="pk-res">${summary(me.name,a)}${summary(opp.name,b)}</div>
          <button class="gold" id="cupBack">返回双人 PK</button>
          <button class="dim" id="cupHome">返回大厅</button>`,'end')
        $('#cupBack').onclick=()=>openPvp()
        $('#cupHome').onclick=()=>C.hub.open('map')
      }
    })
    return
  }
  const MAX_HP = 100
  const DUR = cfg.duration || 180
  let myHp = MAX_HP, oppHp = MAX_HP
  let energy = 0, combo = 0, maxCombo = 0
  let rightN = 0, wrongN = 0
  let oppRight = 0, oppWrong = 0, oppMaxCombo = 0
  let leftSec = DUR
  let ended = false, listening=false, otherListening=false, reviewing=false, pendingEnd=''
  const dl = makePvpDealer(cfg.sub || 'all')

  sheet(`
    <div class="pka" id="pka">
      <div class="pka-top">
        <div class="pka-side me">
          <div class="pka-hd"><img src="${me.heroImg}" alt=""><span><b>${esc(me.name)}</b><small>${esc(me.grade)}</small></span></div>
          <div class="pka-hp"><i id="myHpBar" style="width:100%"></i><b id="myHpTxt">${MAX_HP}</b></div>
          <div class="pka-meta"><span id="myCb">连击 0</span><span id="mySc">对 0 题</span></div>
        </div>
        <div class="pka-mid">
          <b id="pkTm">03:00</b>
          <button type="button" class="dim pka-quit" id="pkQuit">退出</button>
        </div>
        <div class="pka-side opp">
          <div class="pka-hd"><span><b>${esc(opp.name)}</b><small>${esc(opp.grade)}</small></span><img src="${esc(opp.heroImg)}" alt=""></div>
          <div class="pka-hp opp"><i id="oppHpBar" style="width:100%"></i><b id="oppHpTxt">${MAX_HP}</b></div>
          <div class="pka-meta"><span id="oppCb">连击 0</span><span id="oppSc">对 0 题</span></div>
        </div>
      </div>
      <div class="pka-feed" id="pkFeed">⚔️ 对战开始！答对就向对方发招！</div>
      <div class="pka-ult">
        <div class="pka-ebar"><i id="ultBar" style="width:0%"></i></div>
        <button type="button" class="gold" id="ultBtn" disabled>✨ 必杀技（攒满 3 题触发）</button>
      </div>
      <div class="pka-em">${EMOTES.map((t, i) => `<button type="button" class="dim" data-em="${i}">${t}</button>`).join('')}</div>
      <div class="pka-q" id="pkQ"></div>
    </div>
  `, 'map')

  const feed = (txt, cls = '') => {
    const f = $('#pkFeed')
    if (!f) return
    f.className = 'pka-feed ' + cls
    f.textContent = txt
  }

  const syncBars = () => {
    if ($('#myHpBar')) $('#myHpBar').style.width = `${Math.max(0, myHp)}%`
    if ($('#myHpTxt')) $('#myHpTxt').textContent = Math.max(0, Math.round(myHp))
    if ($('#oppHpBar')) $('#oppHpBar').style.width = `${Math.max(0, oppHp)}%`
    if ($('#oppHpTxt')) $('#oppHpTxt').textContent = Math.max(0, Math.round(oppHp))
    if ($('#myCb')) $('#myCb').textContent = `连击 ${combo}`
    if ($('#mySc')) $('#mySc').textContent = `对 ${rightN} 题`
    if ($('#oppSc')) $('#oppSc').textContent = `对 ${oppRight} 题`
    if ($('#ultBar')) $('#ultBar').style.width = `${Math.min(100, energy)}%`
    const ub = $('#ultBtn')
    if (ub) {
      ub.disabled = energy < 100 || ended
      ub.textContent = energy >= 100 ? `🔥 释放「${me.ultName}」（打 28 血 + 回 12 血）` : `✨ 必杀技充能 ${Math.min(100, Math.round(energy))}%`
    }
  }

  const finish = (reason) => {
    if(reviewing){pendingEnd=reason;return}
    hush()
    if (ended) return
    ended = true
    inBattle = false
    clearInterval(timer)
    battleRoom?.send({ type: 'end', hp: myHp, right: rightN, wrong: wrongN, maxCombo })
    const myWin = myHp > oppHp || (myHp === oppHp && rightN > oppRight)
    const draw = myHp === oppHp && rightN === oppRight
    const reward = draw ? 35 : myWin ? 40 : 25
    if (saveRef) { saveRef.dust = (saveRef.dust || 0) + reward; keepRef?.() }
    myWin || draw ? S.win() : S.clack()

    const accMe = rightN + wrongN ? Math.round((100 * rightN) / (rightN + wrongN)) : 0
    const accOpp = oppRight + oppWrong ? Math.round((100 * oppRight) / (oppRight + oppWrong)) : 0
    sheet(`
      <div class="land">
        <h1 class="s">${draw ? '🤝 平分秋色！' : myWin ? '🏆 本局胜利！' : '⭐ 虽败犹荣！'}</h1>
        <p>${esc(reason)} · 奖励星尘 <b>✦ ＋${reward}</b></p>
      </div>
      <div class="pk-res">
        <div class="pk-rc ${myWin ? 'win' : ''}">
          <img src="${me.heroImg}" alt="">
          <b>${esc(me.name)}（${esc(me.grade)}）</b>
          <div>剩余血量：<b>${Math.max(0, Math.round(myHp))}</b></div>
          <div>答对题数：<b>${rightN} 题</b></div>
          <div>正确率：<b>${accMe}%</b></div>
          <div>最高连击：<b>${maxCombo}</b></div>
        </div>
        <div class="pk-rc ${!myWin && !draw ? 'win' : ''}">
          <img src="${esc(opp.heroImg)}" alt="">
          <b>${esc(opp.name)}（${esc(opp.grade)}）</b>
          <div>剩余血量：<b>${Math.max(0, Math.round(oppHp))}</b></div>
          <div>答对题数：<b>${oppRight} 题</b></div>
          <div>正确率：<b>${accOpp}%</b></div>
          <div>最高连击：<b>${oppMaxCombo}</b></div>
        </div>
      </div>
      <button class="gold" id="pkAgain" style="min-height:54px;font-size:19px">⚔️ 再来一局！</button>
      <button class="dim" id="pkHome">‹ 返回大厅</button>
    `, 'end')

    $('#pkAgain').onclick = () => {
      S.ui()
      battleRoom?.close()
      battleRoom = null
      openPvp()
    }
    $('#pkHome').onclick = () => {
      S.ui()
      battleRoom?.close()
      battleRoom = null
      C.hub.open('map')
    }
  }

  battleRoom = new MqttRoom(matchId, (msg) => {
    if (ended) return
    if(msg.type==='hearing'){otherListening=!!msg.active;return}
    if (msg.type === 'hit') {
      const dmg = Number(msg.dmg) || 15
      myHp = Math.max(0, myHp - dmg)
      oppRight = Number(msg.right) || oppRight + 1
      oppMaxCombo = Math.max(oppMaxCombo, Number(msg.combo) || 0)
      if ($('#oppCb')) $('#oppCb').textContent = `连击 ${msg.combo || 0}`
      S.hurt()
      const a = $('#pka')
      a?.classList.remove('hit')
      void a?.offsetWidth
      a?.classList.add('hit')
      feed(`💥 ${opp.name} 答对发招！对你造成 ${dmg} 点伤害${msg.combo >= 3 ? `（${msg.combo}连击！）` : ''}`, 'bad')
      syncBars()
      if (myHp <= 0) finish(`${opp.name} 先清空了你的血条！`)
    } else if (msg.type === 'ult') {
      const dmg = Number(msg.dmg) || 28
      myHp = Math.max(0, myHp - dmg)
      oppHp = Math.min(MAX_HP, Number(msg.hp) || oppHp + 12)
      S.boom(0.8)
      feed(`🔥 ${opp.name} 释放必杀技「${msg.skillName || '星愿一击'}」！你受到 ${dmg} 点伤害！`, 'bad')
      syncBars()
      if (myHp <= 0) finish(`${opp.name} 用必杀技拿下了胜利！`)
    } else if (msg.type === 'miss') {
      oppWrong++
      if ($('#oppCb')) $('#oppCb').textContent = '连击 0'
      feed(`😄 ${opp.name} 答错了一题，快趁机反击！`, 'good')
    } else if (msg.type === 'emote') {
      S.ui()
      feed(`💬 ${opp.name}：${msg.text}`, 'em')
    } else if (msg.type === 'end') {
      oppHp = Number(msg.hp ?? oppHp)
      oppRight = Number(msg.right ?? oppRight)
      oppWrong = Number(msg.wrong ?? oppWrong)
      oppMaxCombo = Math.max(oppMaxCombo, Number(msg.maxCombo || 0))
      syncBars()
      finish(oppHp <= 0 ? `你击败了 ${opp.name}！` : '对战结束！')
    }
  })
  battleRoom.brokerIdx=line()
  battleRoom.connect()

  $('#ultBtn').onclick = () => {
    if (ended || energy < 100) return
    energy = 0
    const dmg = 28
    oppHp = Math.max(0, oppHp - dmg)
    myHp = Math.min(MAX_HP, myHp + 12)
    S.ult()
    battleRoom?.send({ type: 'ult', dmg, hp: myHp, skillName: me.ultName })
    feed(`🔥 你释放「${me.ultName}」！重创对手 ${dmg} 血并回复 12 血！`, 'good')
    syncBars()
    if (oppHp <= 0) finish(`你用「${me.ultName}」一举击败了 ${opp.name}！`)
  }
  $$('[data-em]').forEach((b) => {
    b.onclick = () => {
      const txt = EMOTES[+b.dataset.em]
      S.ui()
      battleRoom?.send({ type: 'emote', text: txt })
      feed(`💬 你说：${txt}`, 'em')
    }
  })
  $('#pkQuit').onclick = () => {
    S.ui()
    finish('已主动结束本局对战')
  }

  const timer = setInterval(() => {
    if (ended || isResting()) return
    battleRoom.send({type:'hearing',active:listening})
    if(listening||otherListening)return
    leftSec--
    const m = Math.floor(leftSec / 60)
    const s = leftSec % 60
    if ($('#pkTm')) $('#pkTm').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    if (leftSec <= 0) finish('3 分钟时间到！按血量与战绩结算')
  }, 1000)
  battleCleanup = () => {ended=true;hush();clearInterval(timer)}

  function renderQ(){
    if(ended)return
    showQuestion(dl,(ok,reading)=>{
      if(ended)return
      if(reviewing&&!reading){
        reviewing=false
        if(pendingEnd)finish(pendingEnd)
        else renderQ()
        return
      }
      reviewing=reading
      if (ok) {
        rightN++
        combo++
        maxCombo = Math.max(maxCombo, combo)
        const dmg = Math.min(26, 14 + (combo - 1) * 3)
        oppHp = Math.max(0, oppHp - dmg)
        energy = Math.min(100, energy + 34)
        S.get()
        battleRoom?.send({ type: 'hit', dmg, combo, right: rightN, hp: myHp })
        feed(`⚡ 命中 ${opp.name}！造成 ${dmg} 点伤害${combo >= 3 ? `（${combo}连击暴击！）` : ''}`, 'good')
        syncBars()
        if (oppHp <= 0) return finish(`你击败了 ${opp.name}！`)
        setTimeout(renderQ, 380)
      } else {
        wrongN++
        combo = 0
        S.bad()
        battleRoom?.send({ type: 'miss', hp: myHp })
        feed('✗ 答错了！看清答案，下一题追回来！', 'bad')
        syncBars()
      }
    },value=>{
      listening=value
      battleRoom?.send({type:'hearing',active:value})
    })
  }
  syncBars()
  renderQ()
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
