// 3D 动作特效与视觉表现引擎（幻影残像、踏云二段跳环、滑铲火花、蓄力月牙剑气波、极限反击十字斩与蓄力聚气光环）
// 供 3D 冒险 (main.js) 与 3D 名将排位赛 (ranked.js) 共用，每个场景独立实例、自动释放显存。
import * as THREE from 'three'

const V3 = THREE.Vector3
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b)

const glowTex = (() => {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.28, 'rgba(255,255,255,.65)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
})()

function makeGlow(col, size, opacity = 0.85) {
  const m = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: col,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  )
  m.scale.setScalar(size)
  return m
}

function makeCrescentGeo(width = 3.2, depth = 1.25) {
  const s = new THREE.Shape()
  const hw = width * 0.5
  s.moveTo(-hw, 0)
  s.quadraticCurveTo(0, depth, hw, 0)
  s.quadraticCurveTo(0, depth * 0.42, -hw, 0)
  const g = new THREE.ShapeGeometry(s, 22)
  g.rotateX(-Math.PI / 2)
  return g
}

function disposeObj(root) {
  if (!root) return
  root.traverse((o) => {
    if (o.isMesh) {
      o.geometry?.dispose?.()
      if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose?.())
      else o.material?.dispose?.()
    } else if (o.isSprite) {
      o.material?.dispose?.()
    }
  })
}

export function buildChargeHalo(col = 0xffd970) {
  const g = new THREE.Group()
  g.visible = false
  const r1 = new THREE.Mesh(
    new THREE.RingGeometry(0.52, 0.62, 32),
    new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  )
  r1.rotation.x = -Math.PI / 2
  r1.position.y = 0.08
  const r2 = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.025, 8, 32),
    new THREE.MeshBasicMaterial({
      color: 0xffd970,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  )
  r2.position.set(0, 1.05, -0.15)
  const core = makeGlow(0xffe896, 1.8, 0.85)
  core.position.set(0, 1.05, -0.18)
  g.add(r1, r2, core)
  g.userData = { r1, r2, core }
  return g
}

export function createActionFx(scene) {
  const items = []
  const waves = []

  const addItem = (it) => {
    scene.add(it.obj)
    items.push(it)
    return it
  }

  function spawnAfterimage({ pos, yaw = 0, tex, sx = 1, color = 0x74e8ff, crouchK = 0, tiltX = 0, flipX = 0 }) {
    if (!tex) return
    const h = 1.9 * (1 - crouchK * 0.36)
    const geo = new THREE.PlaneGeometry(1.18 * sx, h)
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      color,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      alphaTest: 0.08,
      side: THREE.DoubleSide,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(pos.x, pos.y + h * 0.5, pos.z)
    mesh.rotation.order = 'YXZ'
    mesh.rotation.set(tiltX + flipX, yaw, 0)
    mesh.renderOrder = 4
    addItem({
      obj: mesh,
      life: 0.34,
      maxLife: 0.34,
      step(dt, k) {
        mat.opacity = 0.62 * (1 - k) * (1 - k)
        mesh.scale.setScalar(1 + k * 0.1)
      },
    })
  }

  function spawnDoubleJumpRing(pos, color = 0x74e8ff) {
    const g = new THREE.Group()
    g.position.set(pos.x, pos.y + 0.08, pos.z)
    const outerMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xffe484,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const outer = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.52, 32).rotateX(-Math.PI / 2), outerMat)
    const inner = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.24, 24).rotateX(-Math.PI / 2), innerMat)
    g.add(outer, inner)
    addItem({
      obj: g,
      life: 0.38,
      maxLife: 0.38,
      step(dt, k) {
        const s = 0.7 + k * 2.6
        outer.scale.setScalar(s)
        inner.scale.setScalar(0.6 + k * 1.9)
        outer.rotation.y += dt * 5
        outerMat.opacity = 0.92 * (1 - k)
        innerMat.opacity = 0.95 * (1 - k)
      },
    })
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + rnd(0.3, -0.3)
      const sp = makeGlow(i % 2 ? 0xffe896 : color, 0.32, 0.9)
      sp.position.set(pos.x + Math.cos(a) * 0.42, pos.y + 0.1, pos.z + Math.sin(a) * 0.42)
      const vx = Math.cos(a) * rnd(3.2, 1.8)
      const vy = rnd(2.2, 0.6)
      const vz = Math.sin(a) * rnd(3.2, 1.8)
      addItem({
        obj: sp,
        life: 0.36,
        maxLife: 0.36,
        step(dt, k) {
          sp.position.x += vx * dt
          sp.position.y += vy * dt
          sp.position.z += vz * dt
          sp.material.opacity = 0.9 * (1 - k)
        },
      })
    }
  }

  function spawnSlideSparks(pos, dir, color = 0xffd970) {
    for (let i = 0; i < 6; i++) {
      const sp = makeGlow(i % 2 ? 0xffffff : color, rnd(0.36, 0.2), 0.9)
      sp.position.set(pos.x + rnd(0.35, -0.35), pos.y + rnd(0.22, 0.05), pos.z + rnd(0.35, -0.35))
      const vx = -dir.x * rnd(4.5, 2.2) + rnd(1.8, -1.8)
      const vy = rnd(2.8, 0.9)
      const vz = -dir.z * rnd(4.5, 2.2) + rnd(1.8, -1.8)
      addItem({
        obj: sp,
        life: 0.28,
        maxLife: 0.28,
        step(dt, k) {
          sp.position.x += vx * dt
          sp.position.y += (vy - 6 * k) * dt
          sp.position.z += vz * dt
          sp.material.opacity = 0.9 * (1 - k)
        },
      })
    }
  }

  function spawnCrossSlash(pos, color = 0xffd970, scale = 1) {
    const g = new THREE.Group()
    g.position.set(pos.x, pos.y, pos.z)
    const matA = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const matB = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    for (const ang of [0.68, -0.68]) {
      const blade = new THREE.Mesh(new THREE.PlaneGeometry(2.6 * scale, 0.28 * scale), matA)
      blade.rotation.z = ang
      const core = new THREE.Mesh(new THREE.PlaneGeometry(2.2 * scale, 0.1 * scale), matB)
      core.rotation.z = ang
      g.add(blade, core)
    }
    const flare = makeGlow(0xfff4c2, 2.4 * scale, 0.95)
    g.add(flare)
    addItem({
      obj: g,
      life: 0.3,
      maxLife: 0.3,
      step(dt, k) {
        const s = 0.65 + k * 0.95
        g.scale.set(s, s, s)
        matA.opacity = 0.96 * (1 - k)
        matB.opacity = 0.98 * (1 - k)
        flare.material.opacity = 0.95 * (1 - k)
      },
    })
  }

  function spawnImpactBurst(pos, color = 0xffd970, heavy = true) {
    const g = new THREE.Group()
    g.position.set(pos.x, pos.y + 0.08, pos.z)
    const m1 = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const m2 = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const r1 = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.72, 36).rotateX(-Math.PI / 2), m1)
    const r2 = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.38, 28).rotateX(-Math.PI / 2), m2)
    g.add(r1, r2)
    const maxS = heavy ? 6.4 : 4.0
    addItem({
      obj: g,
      life: 0.44,
      maxLife: 0.44,
      step(dt, k) {
        r1.scale.setScalar(0.8 + k * maxS)
        r2.scale.setScalar(0.5 + k * maxS * 0.65)
        m1.opacity = 0.92 * (1 - k)
        m2.opacity = 0.88 * (1 - k)
      },
    })
    const count = heavy ? 16 : 9
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rnd(0.2, -0.2)
      const sp = makeGlow(i % 2 ? 0xffe896 : color, heavy ? 0.42 : 0.28, 0.92)
      sp.position.set(pos.x, pos.y + 0.35, pos.z)
      const spd = rnd(heavy ? 7.5 : 4.8, heavy ? 3.5 : 2.2)
      const vx = Math.cos(a) * spd
      const vy = rnd(heavy ? 5.2 : 3.4, 1.5)
      const vz = Math.sin(a) * spd
      addItem({
        obj: sp,
        life: 0.42,
        maxLife: 0.42,
        step(dt, k) {
          sp.position.x += vx * dt
          sp.position.y += (vy - 11 * k) * dt
          sp.position.z += vz * dt
          sp.material.opacity = 0.92 * (1 - k)
        },
      })
    }
  }

  function spawnChargeWave({ pos, dir, color = 0xffd970, speed = 24, radius = 2.4, life = 0.75, tilt = 0.58, onStep }) {
    const d = new V3(dir.x, 0, dir.z).normalize()
    const g = new THREE.Group()
    g.position.set(pos.x, pos.y, pos.z)
    g.rotation.order = 'YXZ'
    g.rotation.set(0, Math.atan2(d.x, d.z), tilt)

    const outerMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xfff8d6,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const outer = new THREE.Mesh(makeCrescentGeo(3.8, 1.55), outerMat)
    const inner = new THREE.Mesh(makeCrescentGeo(3.1, 1.15), innerMat)
    inner.position.y = 0.04
    // 交叉纵弧刀气翼，确保越肩正后方视角也能清晰看见厚实立体月牙剑气
    const crest = new THREE.Mesh(makeCrescentGeo(3.4, 1.35), outerMat)
    crest.rotation.z = -tilt * 1.65
    const tipL = makeGlow(color, 1.35, 0.88)
    tipL.position.set(-1.75, 0, 0.05)
    const tipR = makeGlow(color, 1.35, 0.88)
    tipR.position.set(1.75, 0, 0.05)
    const core = makeGlow(0xfff3b8, 2.4, 0.92)
    core.position.set(0, 0, 0.72)
    g.add(outer, inner, crest, tipL, tipR, core)
    scene.add(g)

    const w = {
      g,
      pos: g.position,
      dir: d,
      speed,
      radius,
      life,
      maxLife: life,
      color,
      hit: new Set(),
      onStep,
      outerMat,
      innerMat,
      sparkCd: 0,
    }
    waves.push(w)
    return w
  }

  function step(dt) {
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i]
      it.life -= dt
      const k = Math.min(1, 1 - it.life / it.maxLife)
      it.step(dt, k)
      if (it.life <= 0) {
        scene.remove(it.obj)
        disposeObj(it.obj)
        items.splice(i, 1)
      }
    }
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i]
      w.life -= dt
      const k = Math.min(1, 1 - w.life / w.maxLife)
      w.pos.addScaledVector(w.dir, w.speed * dt)
      const sc = 0.85 + k * 0.55
      w.g.scale.set(sc, 1, sc)
      const fade = w.life < 0.18 ? w.life / 0.18 : 1
      w.outerMat.opacity = 0.92 * fade
      w.innerMat.opacity = 0.98 * fade
      w.sparkCd -= dt
      if (w.sparkCd <= 0) {
        w.sparkCd = 0.032
        const sp = makeGlow(Math.random() < 0.5 ? 0xffe896 : w.color, 0.36, 0.85)
        sp.position.set(w.pos.x + rnd(1.1, -1.1), w.pos.y + rnd(0.25, -0.25), w.pos.z + rnd(1.1, -1.1))
        addItem({
          obj: sp,
          life: 0.24,
          maxLife: 0.24,
          step(sdt, sk) {
            sp.position.y += 1.4 * sdt
            sp.material.opacity = 0.85 * (1 - sk)
          },
        })
      }
      w.onStep?.(w, dt)
      if (w.life <= 0) {
        scene.remove(w.g)
        disposeObj(w.g)
        waves.splice(i, 1)
      }
    }
  }

  function clear() {
    for (const it of items) {
      scene.remove(it.obj)
      disposeObj(it.obj)
    }
    items.length = 0
    for (const w of waves) {
      scene.remove(w.g)
      disposeObj(w.g)
    }
    waves.length = 0
  }

  return {
    spawnAfterimage,
    spawnDoubleJumpRing,
    spawnSlideSparks,
    spawnCrossSlash,
    spawnImpactBurst,
    spawnChargeWave,
    step,
    clear,
    waves,
    items,
  }
}
