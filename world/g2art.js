// 二年级国风三国名将与美女立绘（透明 RGBA WebP，与 3D 战场同画风）+ 童话萌宠/向导矢量图
const enc = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace(/\s+/g, ' ').trim())

function petSvg(bg1, bg2, body, ear, accent, emoji) {
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
    <defs><linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
    <rect width="180" height="180" rx="34" fill="url(#p)"/>
    <circle cx="52" cy="58" r="22" fill="${ear}"/><circle cx="128" cy="58" r="22" fill="${ear}"/>
    <circle cx="90" cy="96" r="50" fill="${body}"/>
    <circle cx="72" cy="92" r="7" fill="#2c1e38"/><circle cx="108" cy="92" r="7" fill="#2c1e38"/>
    <circle cx="70" cy="89" r="2.6" fill="#fff"/><circle cx="106" cy="89" r="2.6" fill="#fff"/>
    <ellipse cx="60" cy="105" rx="8" ry="4.5" fill="#ff8fa8" opacity=".7"/><ellipse cx="120" cy="105" rx="8" ry="4.5" fill="#ff8fa8" opacity=".7"/>
    <path d="M82 106q8 8 16 0" fill="none" stroke="#8a4a5a" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="90" cy="48" r="11" fill="${accent}"/>
    <text x="90" y="162" text-anchor="middle" font-size="22">${emoji}</text>
  </svg>`)
}

// 内部 ID 保持 sprout/sugar/pinwheel/pudding/cloud/lego，兼容已有二年级存档与被动特性
export const G2_HERO_ART = {
  sprout: ['h/hero_zhaoyun.webp', 'h/gen1.webp?v=hero2', 'h/gen2.webp?v=hero2'],
  sugar: ['../battle/art/moon.webp', 'h/moon1.webp', 'h/moon2.webp'],
  pinwheel: ['h/hero_zhouyu.webp', 'h/gen0.webp?v=hero2', 'h/gen1.webp?v=hero2'],
  pudding: ['../battle/art/fire.webp', 'h/fire1.webp', 'h/fire2.webp'],
  cloud: ['h/hero_zhuge.webp', 'h/mage0.webp?v=hero2', 'h/mage1.webp?v=hero2'],
  lego: ['h/wind0.webp', 'h/wind1.webp', 'h/wind2.webp']
}

export const G2_PET_ART = {
  sheep: petSvg('#ffe4f0', '#ffc2dc', '#fffaf6', '#ffd6e6', '#ffd24a', '🐑'),
  bee: petSvg('#fff0a8', '#ffc947', '#ffe066', '#4a3418', '#ff8a3a', '🐝'),
  bear: petSvg('#ffd9b3', '#f2a666', '#d88b4e', '#a86430', '#ff6b8b', '🧸'),
  whale: petSvg('#b8f0ff', '#5ec8f2', '#70d6ff', '#48a8e0', '#ffe45e', '🐳'),
  deer: petSvg('#d6c2ff', '#9c7aff', '#f0c49a', '#c99062', '#ffdf59', '🦌'),
  sprout_guide: petSvg('#b8ffd8', '#52d69a', '#6ef0a8', '#38b578', '#ffe45e', '🌱'),
  owl_guide: petSvg('#c8e4ff', '#7cb4ff', '#f5deb3', '#8c6642', '#ffd24a', '🦉'),
  cloud_king: petSvg('#d8c8ff', '#8a72e8', '#e8e2ff', '#b4a2f8', '#ff8aa8', '☁️')
}

export const G2_BANNER = {
  zh: 'linear-gradient(135deg,#2bb673,#6fd994 55%,#f6d365)',
  en: 'linear-gradient(135deg,#ff7597,#ff9ec4 55%,#ffd86f)',
  math: 'linear-gradient(135deg,#4f8cff,#63d2ff 55%,#a6f7c6)'
}
