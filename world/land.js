// 软横屏（90° CSS 旋转）与触控坐标反变换：适配 iPhone 主屏幕快捷方式、Safari 与微信内置浏览器
const KEY = 'world.land.v1'

export const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement)

export const isSoftLand = () => !!(
  typeof document !== 'undefined' &&
  document.body?.classList?.contains?.('force-land') &&
  typeof innerWidth === 'number' &&
  innerWidth < innerHeight
)

export const viewSize = () => isSoftLand()
  ? { w: innerHeight, h: innerWidth }
  : { w: typeof innerWidth === 'number' ? innerWidth : 0, h: typeof innerHeight === 'number' ? innerHeight : 0 }

export const pt = (e) => isSoftLand()
  ? { x: e.clientY, y: innerWidth - e.clientX }
  : { x: e.clientX, y: e.clientY }

export const rectCenter = (b) => isSoftLand()
  ? { x: b.top + b.height / 2, y: innerWidth - (b.left + b.width / 2) }
  : { x: b.left + b.width / 2, y: b.top + b.height / 2 }

export function landLabel() {
  if (isSoftLand()) return '竖屏'
  if (isFs()) return '退全屏'
  return typeof innerWidth === 'number' && innerWidth > innerHeight ? '全屏' : '横屏'
}

export function setForceLand(on) {
  const next = !!on
  document.body?.classList?.toggle?.('force-land', next)
  try { localStorage.setItem(KEY, next ? '1' : '0') } catch {}
  try { window.dispatchEvent(new Event('landchange')) } catch {}
  try { window.dispatchEvent(new Event('resize')) } catch {}
  return next
}

export async function toggleLand(notify) {
  if (isSoftLand()) {
    setForceLand(false)
    if (isFs()) {
      try { await (document.exitFullscreen?.() || document.webkitExitFullscreen?.()) } catch {}
      try { globalThis.screen?.orientation?.unlock?.() } catch {}
    }
    notify?.('已切回竖屏模式')
    return 'portrait'
  }
  if (isFs()) {
    try { await (document.exitFullscreen?.() || document.webkitExitFullscreen?.()) } catch {}
    try { globalThis.screen?.orientation?.unlock?.() } catch {}
    try { window.dispatchEvent(new Event('landchange')) } catch {}
    return 'exit'
  }
  let locked = false
  try {
    const root = document.documentElement
    const req = root?.requestFullscreen || root?.webkitRequestFullscreen
    if (req) await req.call(root)
    if (globalThis.screen?.orientation?.lock) {
      await globalThis.screen.orientation.lock('landscape')
      locked = true
    }
  } catch {}
  if (typeof innerWidth === 'number' && innerWidth < innerHeight) {
    setForceLand(true)
    notify?.('已切换横屏模式，请横握手机；再点「竖屏」可切回')
    return 'soft'
  }
  if (!locked && !isFs()) notify?.('当前已是横屏视野')
  try { window.dispatchEvent(new Event('landchange')) } catch {}
  return 'native'
}

export function initLand() {
  try {
    if (localStorage.getItem(KEY) === '1') {
      document.body?.classList?.add?.('force-land')
    }
  } catch {}
  const bar = typeof document !== 'undefined' ? document.getElementById?.('landBar') : null
  if (bar) bar.onclick = () => setForceLand(false)
  globalThis.__land = { isFs, isSoftLand, viewSize, pt, rectCenter, landLabel, setForceLand, toggleLand }
}
