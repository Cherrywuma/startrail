// 多年级可扩展配置中心：今后新增年级只需在此注册并补充对应题库/关卡即可
export const GRADES = [
  { id: '1a', label: '一年级上册', short: '一上', grade: 1, term: 1, ready: false },
  { id: '1b', label: '一年级下册', short: '一下', grade: 1, term: 2, ready: false },
  {
    id: '2a', label: '二年级上册', short: '二上', grade: 2, term: 1, ready: true,
    title: '星愿童话远征',
    subtitle: '人教语文 · 苏教数学 · 译林英语',
    saveKey: 'world.g2a.v1',
    runKey: 'world.g2a.run',
    inkKey: 'world.g2a.ink',
    theme: 'g2',
    mathPrefix: 'sj-new-2a-m',
    units: { zh: [1, 2, 3, 4, 5, 6, 7, 8, 9], en: [1, 2, 3, 4, 5, 6, 7, 8], math: [1, 2, 3, 4, 5, 6] },
    editions: { zh: '统编2025新版', en: '译林2A', math: '苏教2025新版' },
    mathNames: ['1～6表内乘法', '1～6表内除法', '7～9表内乘除法', '认识三位数', '两位数加减与元角分', '有余数的除法'],
    rules: {
      startShield: 2,
      healEvery: 2,
      comboHeal: 15,
      hintBtn: true,
      encCount: 3,
      speakThink: 20,
      foeHpScale: 0.72,
      foeDmgScale: 0.65,
      bossShields: 3
    }
  },
  { id: '2b', label: '二年级下册', short: '二下', grade: 2, term: 2, ready: false },
  { id: '3a', label: '三年级上册', short: '三上', grade: 3, term: 1, ready: false },
  { id: '3b', label: '三年级下册', short: '三下', grade: 3, term: 2, ready: false },
  { id: '4a', label: '四年级上册', short: '四上', grade: 4, term: 1, ready: false },
  { id: '4b', label: '四年级下册', short: '四下', grade: 4, term: 2, ready: false },
  {
    id: '5a', label: '五年级上册', short: '五上', grade: 5, term: 1, ready: true,
    title: '星痕远征',
    subtitle: '人教语文 · 苏教数学 · 译林英语',
    saveKey: 'world.v1',
    runKey: 'world.run',
    inkKey: 'world.ink',
    theme: 'g5',
    mathPrefix: 'sj-2026-5a-m',
    units: { zh: [1, 2, 3, 4, 5, 6, 7, 8, 9], en: [1, 2, 3, 4, 5, 6, 7, 8], math: [1, 2, 3, 4, 5, 6, 7, 8] },
    editions: { zh: '统编2025新版', en: '译林2A', math: '苏教2025新版' },
    mathNames: ['图形的运动', '统计', '多边形的面积', '小数乘除法', '可能性', '因数与倍数', '用字母表示数', '观察物体'],
    rules: {
      startShield: 0,
      healEvery: 0,
      comboHeal: 0,
      hintBtn: false,
      encCount: 0,
      speakThink: 60,
      foeHpScale: 1,
      foeDmgScale: 1,
      bossShields: 3
    }
  },
  { id: '5b', label: '五年级下册', short: '五下', grade: 5, term: 2, ready: false },
  { id: '6a', label: '六年级上册', short: '六上', grade: 6, term: 1, ready: false },
  { id: '6b', label: '六年级下册', short: '六下', grade: 6, term: 2, ready: false }
]

const spring=GRADES.find(g=>g.id==='2b')
Object.assign(spring,{
  ready:true,title:'星愿童话远征 · 二下',subtitle:'统编语文 · 苏教数学 · 译林英语',
  saveKey:'world.g2b.v1',runKey:'world.g2b.run',inkKey:'world.g2b.ink',theme:'g2',
  mathPrefix:'sj-new-2b-m',rules:{...GRADES.find(g=>g.id==='2a').rules},
  units:{zh:[1,2,3,4,5,6,7,8,9],en:[1,2,3,4,5,6,7,8],math:[1,2,3,4,5,6,7]},
  editions:{zh:'统编二下',math:'苏教二下',en:'译林2B'},
  mathNames:['厘米和米','简单的数量关系（二）','两位数乘、除以一位数','数据分类（二）','认识四位数','两、三位数的加法和减法','图形的初步认识（三）']
})
const GRADE_KEY = 'world.grade'

function resolveGrade() {
  try {
    const q = new URLSearchParams(location.search).get('g')
    if (q) {
      const hit = GRADES.find(g => g.id === q && g.ready)
      if (hit) {
        try { localStorage[GRADE_KEY] = hit.id } catch {}
        return hit
      }
    }
    const saved = localStorage[GRADE_KEY]
    const hit = GRADES.find(g => g.id === saved && g.ready)
    if (hit) return hit
  } catch {}
  return GRADES.find(g => g.id === '5a')
}

export const GRADE = resolveGrade()
export const GRADE_ID = GRADE.id
export const isG2 = GRADE.grade === 2
export const isSpring = GRADE_ID === '2b'

export function setGrade(id, hash = '') {
  const hit = GRADES.find(g => g.id === id && g.ready)
  if (!hit) return false
  try { localStorage[GRADE_KEY] = hit.id } catch {}
  const u = new URL(location.href)
  u.searchParams.set('g', hit.id)
  u.hash = hash
  location.href = u.toString()
  return true
}
