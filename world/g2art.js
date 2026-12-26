// 二年级童话风 Q 版角色/宠物/向导矢量头像（纯 SVG Data URI，离线秒显、绝不裂图）
const enc = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace(/\s+/g, ' ').trim())

function heroSvg(bg1, bg2, hair, hat, acc, icon) {
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 300">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient>
      <radialGradient id="gl" cx="50%" cy="38%" r="48%"><stop offset="0%" stop-color="#fff" stop-opacity=".45"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="240" height="300" rx="28" fill="url(#bg)"/>
    <circle cx="120" cy="115" r="95" fill="url(#gl)"/>
    <circle cx="46" cy="52" r="7" fill="#fff" opacity=".6"/><circle cx="196" cy="68" r="5" fill="#fff" opacity=".7"/>
    <path d="M58 286c6-58 34-88 62-88s56 30 62 88z" fill="${hat}"/>
    <path d="M84 212l36 26 36-26-10 74H94z" fill="#fff" opacity=".88"/>
    <circle cx="120" cy="134" r="56" fill="${hair}"/>
    <ellipse cx="120" cy="144" rx="46" ry="44" fill="#ffe6d4"/>
    <path d="M72 132c8-30 28-44 48-44s40 14 48 44c-14-12-30-16-48-16s-34 4-48 16z" fill="${hair}"/>
    <ellipse cx="101" cy="146" rx="7" ry="9" fill="#2c1e38"/><ellipse cx="139" cy="146" rx="7" ry="9" fill="#2c1e38"/>
    <circle cx="99" cy="142" r="2.8" fill="#fff"/><circle cx="137" cy="142" r="2.8" fill="#fff"/>
    <ellipse cx="89" cy="158" rx="8" ry="4.5" fill="#ff8fa8" opacity=".65"/><ellipse cx="151" cy="158" rx="8" ry="4.5" fill="#ff8fa8" opacity=".65"/>
    <path d="M111 163q9 9 18 0" fill="none" stroke="#c96472" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M68 106q52-44 104 0l-12-26q-40-22-80 0z" fill="${hat}"/>
    <circle cx="120" cy="76" r="14" fill="${acc}"/>
    <text x="120" y="266" text-anchor="middle" font-size="34">${icon}</text>
  </svg>`)
}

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

export const G2_HERO_ART = {
  sprout: [
    heroSvg('#56d8a8', '#22967a', '#4a3022', '#2fc48c', '#ffe45e', '🌱'),
    heroSvg('#ff9ed2', '#d95aa0', '#5a2d4c', '#ff6eb4', '#fff07c', '🌸'),
    heroSvg('#64b5ff', '#2b6de0', '#203864', '#3da5ff', '#a8ffea', '⭐')
  ],
  sugar: [
    heroSvg('#ff9bb8', '#ff648c', '#6a2c48', '#ff5a8a', '#ffe670', '🍭'),
    heroSvg('#ffd26a', '#ff8c42', '#7a3a1c', '#ff9f43', '#fff4a8', '🍯'),
    heroSvg('#b892ff', '#7a52e0', '#3d2270', '#9b6dff', '#ffd2f4', '🧁')
  ],
  pinwheel: [
    heroSvg('#62d8ff', '#2b9be8', '#244b7a', '#35b4ff', '#ffde59', '🎐'),
    heroSvg('#7be88a', '#34b56a', '#265c3a', '#48cc78', '#ffe970', '🍀'),
    heroSvg('#ffb36b', '#f26a4b', '#6b2c1a', '#ff8547', '#fff08a', '☀️')
  ],
  pudding: [
    heroSvg('#ffe066', '#f7a531', '#6e4214', '#ffb830', '#ff6b8b', '🍮'),
    heroSvg('#a8e6cf', '#4bc29a', '#255948', '#56d4a8', '#ffe45e', '🥝'),
    heroSvg('#ffc4d6', '#f27999', '#6e2a42', '#ff8fb1', '#fff28a', '🍓')
  ],
  cloud: [
    heroSvg('#b39ddb', '#6c63ff', '#3a2c7a', '#8c7bff', '#ffe066', '🌈'),
    heroSvg('#80deea', '#26a69a', '#1d5256', '#38c4b8', '#fff176', '☁️'),
    heroSvg('#ffab91', '#ff7043', '#6b2c1c', '#ff8a65', '#ffe57f', '🎨')
  ],
  lego: [
    heroSvg('#ff7675', '#d63031', '#4d1b1b', '#ff5252', '#ffeaa7', '🧱'),
    heroSvg('#74b9ff', '#0984e3', '#193b6b', '#389bff', '#ffd32a', '🚀'),
    heroSvg('#55efc4', '#00b894', '#165446', '#20d9a8', '#ffe66d', '🤖')
  ]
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
