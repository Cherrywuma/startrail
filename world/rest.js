// 强制护眼休息锁：连续学习/游玩达设定时长后，进入不可跳过、不可提前解锁的休息倒计时
// 全年级共享计时（切换年级或刷新页面均无法绕过）
const KEY = 'world.rest.v1'
export const PLAY_MIN = 20 // 连续使用 20 分钟后触发休息
export const REST_MIN = 5  // 强制休息 5 分钟（无法解锁）
const PLAY_MS = PLAY_MIN * 60 * 1000
const REST_MS = REST_MIN * 60 * 1000

const TIPS = [
  '看看 6 米外的远方绿植或窗外，让眼睛彻底放松一下。',
  '站起来伸个懒腰，活动一下脖子、肩膀和手腕吧。',
  '去喝一口温水，闭上眼睛深呼吸几次，休息完继续闯关！',
  '眨眨眼、转转眼球，保护视力才能走得更远。',
]

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (raw && typeof raw === 'object') {
      return {
        usedMs: Math.max(0, Number(raw.usedMs) || 0),
        lockUntil: Math.max(0, Number(raw.lockUntil) || 0),
        lastAt: Math.max(0, Number(raw.lastAt) || 0),
      }
    }
  } catch {}
  return { usedMs: 0, lockUntil: 0, lastAt: Date.now() }
}

function saveState(st) {
  try {
    localStorage.setItem(KEY, JSON.stringify(st))
  } catch {}
}

const fmt = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
}

let state = loadState()
let locked = false
let hooks = { onLock: null, onUnlock: null }
let pillEl = null
let lockEl = null
let tipIdx = 0
let lastSaveAt = 0

function ensurePill() {
  if (pillEl && pillEl.isConnected) return pillEl
  pillEl = document.createElement('div')
  pillEl.id = 'rest-pill'
  pillEl.setAttribute('aria-live', 'off')
  document.body.append(pillEl)
  return pillEl
}

function renderLock(remMs) {
  if (!lockEl || !lockEl.isConnected) {
    lockEl = document.createElement('div')
    lockEl.id = 'rest-lock'
    lockEl.setAttribute('role', 'dialog')
    lockEl.setAttribute('aria-modal', 'true')
    lockEl.innerHTML = `<div class="rl-box">
      <div class="rl-ico" aria-hidden="true">👀</div>
      <h1 class="s">强制护眼休息时间</h1>
      <p class="rl-sub">已经连续学习闯关 ${PLAY_MIN} 分钟啦，让眼睛休息 ${REST_MIN} 分钟吧。</p>
      <div class="rl-time" id="rl-time">${fmt(remMs)}</div>
      <div class="rl-bar"><i id="rl-bar"></i></div>
      <p class="rl-tip" id="rl-tip">${TIPS[tipIdx]}</p>
      <div class="rl-note">🔒 休息期间无法提前解锁，倒计时结束后会自动恢复进度</div>
    </div>`
    document.body.append(lockEl)
  }
  const tEl = lockEl.querySelector('#rl-time')
  const bEl = lockEl.querySelector('#rl-bar')
  const pEl = lockEl.querySelector('#rl-tip')
  if (tEl) tEl.textContent = fmt(remMs)
  if (bEl) bEl.style.width = `${Math.max(0, Math.min(100, 100 * (1 - remMs / REST_MS)))}%`
  const nextTip = Math.floor(((REST_MS - remMs) / 25000) % TIPS.length)
  if (nextTip !== tipIdx && pEl) {
    tipIdx = nextTip
    pEl.textContent = TIPS[tipIdx]
  }
}

function enterLock() {
  if (locked) return
  locked = true
  tipIdx = Math.floor(Math.random() * TIPS.length)
  renderLock(Math.max(0, state.lockUntil - Date.now()))
  hooks.onLock?.()
}

function exitLock() {
  if (!locked) return
  locked = false
  state.lockUntil = 0
  state.usedMs = 0
  state.lastAt = Date.now()
  saveState(state)
  lockEl?.remove()
  lockEl = null
  hooks.onUnlock?.()
}

function blockKeys(e) {
  if (!locked) return
  e.stopImmediatePropagation()
  e.preventDefault()
}

export function isResting() {
  return locked || Date.now() < state.lockUntil
}

export function initRest(opts = {}) {
  hooks = { ...hooks, ...opts }
  const now = Date.now()
  state = loadState()

  // 如果之前已经离开超过一个完整休息周期且当前未处于锁定期，视为已充分休息，重新计时
  if (state.lockUntil <= now) {
    if (state.lockUntil > 0) {
      state.lockUntil = 0
      state.usedMs = 0
    } else if (state.lastAt && now - state.lastAt >= REST_MS) {
      state.usedMs = 0
    }
    state.lastAt = now
    saveState(state)
  } else {
    enterLock()
  }

  ensurePill()

  // 防止键盘在休息期间操控游戏
  addEventListener('keydown', blockKeys, true)
  addEventListener('keyup', blockKeys, true)

  // 监听多标签页同步，防止开新标签页绕过
  addEventListener('storage', (e) => {
    if (e.key !== KEY) return
    state = loadState()
    if (Date.now() < state.lockUntil) enterLock()
  })

  // 防止锁屏 DOM 在锁定期间被意外移除
  if (typeof MutationObserver !== 'undefined') {
    const mo = new MutationObserver(() => {
      if (locked && (!lockEl || !lockEl.isConnected)) {
        renderLock(Math.max(0, state.lockUntil - Date.now()))
      }
    })
    mo.observe(document.body, { childList: true })
  }

  const flush = () => {
    state.lastAt = Date.now()
    saveState(state)
  }
  document.addEventListener('visibilitychange', () => {
    const t = Date.now()
    if (document.hidden) {
      flush()
    } else {
      state = loadState()
      if (state.lockUntil > t) {
        enterLock()
      } else if (state.lastAt && t - state.lastAt >= REST_MS) {
        state.usedMs = 0
        state.lockUntil = 0
      }
      state.lastAt = t
      saveState(state)
    }
  })
  addEventListener('pagehide', flush)

  // 每秒推进一次计时/倒计时
  let prev = Date.now()
  setInterval(() => {
    const t = Date.now()
    const dt = Math.max(0, Math.min(2000, t - prev))
    prev = t

    if (state.lockUntil > t) {
      if (!locked) enterLock()
      renderLock(state.lockUntil - t)
      if (pillEl) pillEl.style.display = 'none'
      return
    }

    if (locked) exitLock()

    if (!document.hidden) {
      state.usedMs += dt
      state.lastAt = t
      if (state.usedMs >= PLAY_MS) {
        state.lockUntil = t + REST_MS
        state.usedMs = PLAY_MS
        saveState(state)
        enterLock()
        renderLock(REST_MS)
        if (pillEl) pillEl.style.display = 'none'
        return
      }
      if (t - lastSaveAt >= 5000) {
        lastSaveAt = t
        saveState(state)
      }
    }

    const leftMs = Math.max(0, PLAY_MS - state.usedMs)
    const p = ensurePill()
    p.style.display = ''
    p.classList.toggle('soon', leftMs <= 2 * 60 * 1000)
    p.textContent = leftMs <= 2 * 60 * 1000 ? `👀 即将休息 ${fmt(leftMs)}` : `👀 距休息 ${fmt(leftMs)}`
  }, 1000)
}
