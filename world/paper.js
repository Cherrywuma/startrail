// 纸上写拍照记录、本地图像压缩与初步笔迹核验（IndexedDB 持久化 + 离线初检）
const DB_NAME = 'startrail_paper_v1'
const STORE = 'photos'
const MAX_KEEP = 80
const mem = new Map()

function openDB() {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') return resolve(null)
    try {
      const req = indexedDB.open(DB_NAME, 1)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(STORE)) {
          const s = db.createObjectStore(STORE, { keyPath: 'id' })
          s.createIndex('ts', 'ts')
        }
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

const pad2 = (n) => String(n).padStart(2, '0')
const fmtDate = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
const fmtTime = (d) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`

// 本地初步比对：检查画面亮度、清晰度与自适应深色笔迹区域，不伪造 OCR 判分
export function analyzePaperCanvas(canvas, expectedCount = 1) {
  const sw = Math.min(320, canvas.width || 320)
  const sh = Math.max(1, Math.round(sw * (canvas.height / Math.max(1, canvas.width))))
  const c = document.createElement('canvas')
  c.width = sw
  c.height = sh
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(canvas, 0, 0, sw, sh)
  const { data } = ctx.getImageData(0, 0, sw, sh)
  const N = sw * sh
  const gray = new Uint8Array(N)
  let lumSum = 0
  for (let i = 0, j = 0; i < N; i++, j += 4) {
    const g = (data[j] * 77 + data[j + 1] * 150 + data[j + 2] * 29) >> 8
    gray[i] = g
    lumSum += g
  }
  const brightness = lumSum / Math.max(1, N)

  // 计算清晰度（拉普拉斯方差）
  let lapSum = 0
  let lapSq = 0
  let lapN = 0
  for (let y = 1; y < sh - 1; y += 2) {
    for (let x = 1; x < sw - 1; x += 2) {
      const idx = y * sw + x
      const v = gray[idx - 1] + gray[idx + 1] + gray[idx - sw] + gray[idx + sw] - 4 * gray[idx]
      lapSum += v
      lapSq += v * v
      lapN++
    }
  }
  const lapMean = lapSum / Math.max(1, lapN)
  const sharpness = lapSq / Math.max(1, lapN) - lapMean * lapMean

  // 网格自适应局部阈值：识别真实笔迹（排除纸张阴影）
  const gx = 16
  const gy = 16
  const cw = Math.max(1, Math.floor(sw / gx))
  const ch = Math.max(1, Math.floor(sh / gy))
  let inkPixels = 0
  let activeCells = 0
  for (let by = 0; by < gy; by++) {
    const y0 = by * ch
    const y1 = Math.min(sh, y0 + ch)
    for (let bx = 0; bx < gx; bx++) {
      const x0 = bx * cw
      const x1 = Math.min(sw, x0 + cw)
      let sum = 0
      let cnt = 0
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          sum += gray[y * sw + x]
          cnt++
        }
      }
      const mean = sum / Math.max(1, cnt)
      const thr = Math.min(mean - 24, 175)
      let cellInk = 0
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          if (gray[y * sw + x] < thr) cellInk++
        }
      }
      inkPixels += cellInk
      if (cellInk / Math.max(1, cnt) > 0.018) activeCells++
    }
  }
  const inkRatio = inkPixels / Math.max(1, N)
  const clusters = Math.max(0, Math.round(activeCells / 4))

  const issues = []
  if (brightness < 68) issues.push('光线偏暗')
  else if (brightness > 246) issues.push('画面过曝发白')
  if (sharpness < 45) issues.push('画面略模糊')

  let status = 'ok'
  let label = ''
  let detail = ''
  let score = 88

  if (inkRatio < 0.0025 || activeCells < 2) {
    status = 'blank'
    score = 20
    label = '初检未见明显笔迹'
    detail = issues.length
      ? `检测到${issues.join('、')}且几乎没有笔迹，建议重拍，或由家长直接人工核对。`
      : '照片中几乎未检测到手写笔迹，建议对准作业本重拍，或由家长直接核对。'
  } else if (issues.length || activeCells < Math.min(6, expectedCount * 2)) {
    status = 'warn'
    score = 62
    const why = issues.length ? issues.join('、') : '笔迹区域偏少'
    label = `初检提示 · ${why}`
    detail = `已拍到笔迹（约 ${activeCells} 处区域），但${why}。本地无法逐字精确判分，请家长核对下方答案后点击装弹。`
  } else {
    status = 'ok'
    score = Math.min(98, Math.round(78 + Math.min(20, activeCells * 0.6)))
    label = `初检通过 · 检测到清晰笔迹`
    detail = `画面清晰，已检测到明显手写笔迹（覆盖 ${activeCells} 处书写区域）。请家长/孩子快速核对下方标准答案，确认无误后点「全对，装弹」。`
  }

  return {
    status,
    score,
    inkRatio: +inkRatio.toFixed(4),
    activeCells,
    clusters,
    sharpness: Math.round(sharpness),
    brightness: Math.round(brightness),
    label,
    detail,
  }
}

// 压缩上传照片并执行本地初检
export async function processPaperFile(file, expectedCount = 1) {
  let src = null
  let w = 0
  let h = 0
  if (typeof createImageBitmap === 'function') {
    try {
      src = await createImageBitmap(file)
      w = src.width
      h = src.height
    } catch {
      src = null
    }
  }
  if (!src) {
    const url = await new Promise((res, rej) => {
      const r = new FileReader()
      r.onload = () => res(r.result)
      r.onerror = rej
      r.readAsDataURL(file)
    })
    src = await new Promise((res, rej) => {
      const im = new Image()
      im.onload = () => res(im)
      im.onerror = rej
      im.src = url
    })
    w = src.naturalWidth || src.width
    h = src.naturalHeight || src.height
  }

  const maxW = 1080
  const maxH = 1440
  const scale = Math.min(1, maxW / Math.max(1, w), maxH / Math.max(1, h))
  const cw = Math.max(1, Math.round(w * scale))
  const ch = Math.max(1, Math.round(h * scale))
  const canvas = document.createElement('canvas')
  canvas.width = cw
  canvas.height = ch
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, cw, ch)
  ctx.drawImage(src, 0, 0, cw, ch)
  if (src && typeof src.close === 'function') src.close()

  const analysis = analyzePaperCanvas(canvas, expectedCount)
  const dataUrl = canvas.toDataURL('image/jpeg', 0.78)
  return { dataUrl, analysis, width: cw, height: ch }
}

// 保存拍照记录到 IndexedDB
export async function savePhoto(rec) {
  const now = new Date()
  const full = {
    id: rec.id || `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    ts: rec.ts || Date.now(),
    date: rec.date || fmtDate(now),
    time: rec.time || fmtTime(now),
    grade: rec.grade || '5a',
    lvName: rec.lvName || '',
    title: rec.title || '',
    dataUrl: rec.dataUrl || '',
    analysis: rec.analysis || null,
    items: rec.items || [],
    okCount: rec.okCount ?? null,
    totalCount: rec.totalCount ?? (rec.items?.length || 0),
    checked: !!rec.checked,
  }
  mem.set(full.id, full)
  const db = await openDB()
  if (!db) return full
  try {
    await new Promise((resolve) => {
      const tx = db.transaction(STORE, 'readwrite')
      tx.objectStore(STORE).put(full)
      tx.oncomplete = resolve
      tx.onerror = resolve
    })
    // 自动清理超过 MAX_KEEP 条的旧照片，防止占用过多空间
    const all = await listPhotos(null, 200)
    if (all.length > MAX_KEEP) {
      const drop = all.slice(MAX_KEEP)
      await new Promise((resolve) => {
        const tx = db.transaction(STORE, 'readwrite')
        const st = tx.objectStore(STORE)
        drop.forEach((d) => {
          mem.delete(d.id)
          st.delete(d.id)
        })
        tx.oncomplete = resolve
        tx.onerror = resolve
      })
    }
  } catch {}
  return full
}

export async function getPhoto(id) {
  if (!id) return null
  if (mem.has(id)) return mem.get(id)
  const db = await openDB()
  if (!db) return null
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readonly')
      const req = tx.objectStore(STORE).get(id)
      req.onsuccess = () => {
        if (req.result) mem.set(id, req.result)
        resolve(req.result || null)
      }
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

export async function updatePhotoResult(id, items) {
  const rec = await getPhoto(id)
  if (!rec) return null
  rec.items = items
  rec.totalCount = items.length
  rec.okCount = items.filter((it) => it.ok).length
  rec.checked = true
  return savePhoto(rec)
}

export async function listPhotos(gradeId = null, limit = 24) {
  const db = await openDB()
  let rows = []
  if (db) {
    rows = await new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE, 'readonly')
        const req = tx.objectStore(STORE).getAll()
        req.onsuccess = () => resolve(req.result || [])
        req.onerror = () => resolve([])
      } catch {
        resolve([])
      }
    })
  } else {
    rows = [...mem.values()]
  }
  rows.forEach((r) => mem.set(r.id, r))
  const filtered = gradeId ? rows.filter((r) => r.grade === gradeId) : rows
  return filtered.sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, limit)
}

export async function deletePhoto(id) {
  mem.delete(id)
  const db = await openDB()
  if (!db) return
  await new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readwrite')
      tx.objectStore(STORE).delete(id)
      tx.oncomplete = resolve
      tx.onerror = resolve
    } catch {
      resolve()
    }
  })
}

const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

// 全屏照片查看弹窗（支持点击放大、核对题目明细与删除记录）
export function openPhotoModal(rec, onDelete) {
  if (!rec) return
  document.getElementById('pzoom')?.remove()
  const el = document.createElement('div')
  el.id = 'pzoom'
  const st = rec.analysis?.status || 'ok'
  const scoreTxt = rec.checked
    ? rec.okCount === rec.totalCount
      ? `全对 ${rec.okCount}/${rec.totalCount}`
      : `对 ${rec.okCount}/${rec.totalCount}`
    : `共 ${rec.totalCount || rec.items?.length || 0} 题`
  el.innerHTML = `<div class="pz-bar">
    <div><b>${esc(rec.lvName || rec.title || '纸上写记录')}</b><small>${esc(rec.date)} ${esc(rec.time)} · ${scoreTxt}</small></div>
    <button class="dim" id="pz-x">✕ 关闭</button>
  </div>
  <div class="pz-img"><img src="${rec.dataUrl}" alt="纸上写作业照片" id="pz-pic"></div>
  <div class="pz-info">
    <p class="nt">点击照片可切换放大 / 还原</p>
    ${rec.analysis ? `<div class="chk-badge ${st}"><b>${esc(rec.analysis.label)}</b><small>${esc(rec.analysis.detail)}</small></div>` : ''}
    ${rec.items?.length ? `<div class="pz-list">${rec.items.map((it, i) => `<div class="pz-it ${it.ok === false ? 'no' : it.ok === true ? 'yes' : ''}"><span>${i + 1}. ${esc(it.t)}</span><b>${it.ok === true ? '✓ 对' : it.ok === false ? '✗ 错' : '待核对'}</b></div>`).join('')}</div>` : ''}
    ${onDelete ? '<button class="dim pz-del" id="pz-del">删除这条拍照记录</button>' : ''}
  </div>`
  document.body.append(el)
  const pic = el.querySelector('#pz-pic')
  pic.onclick = () => pic.classList.toggle('big')
  el.querySelector('#pz-x').onclick = () => el.remove()
  if (onDelete) {
    el.querySelector('#pz-del').onclick = async () => {
      await deletePhoto(rec.id)
      el.remove()
      onDelete(rec.id)
    }
  }
}
