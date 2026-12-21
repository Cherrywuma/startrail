// The twin spirits, islands and floating city share one local SVG atlas.
// All scenery scales to the route box, independently of header and footer height.
(() => {
  'use strict'
  const many=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('')
  const use=(id,x,y,size=1,other='')=>`<use href="#sw-${id}" transform="translate(${x} ${y}) scale(${size})" ${other}/>`
  const svg=(cls,w,h,body,attr='')=>`<svg class="sw-${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false" ${attr}>${body}</svg>`
  const gradient=(id,colors,kind='across')=>{
    const t=kind==='glow'?'radialGradient':'linearGradient'
    const dir=kind==='down'?' x2="0" y2="100%"':kind==='tilt'?' x2="90%" y2="70%"':''
    return `<${t} id="sw-${id}"${dir}>${colors.split(' ').map((c,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`).join('')}</${t}>`
  }
  const bronze='704029 deb469 fff7c1 dba65a 85502f 4c2e2b ab7139'
  const atlas=`<defs>
    ${gradient('gold',bronze)}
    ${gradient('edge','b97739 feeeb3 ffc765 98582c 412930','down')}
    ${gradient('glass','123f4c 21ac92 75fddd 188674 094148 0e2537 307878')}
    ${gradient('pillar','0c202d 436067 8da194 4d7472 1f444a 0a1f2b 274751')}
    ${gradient('night','050d24 073452 24868c f6cc96 2e8185 103b51 030d20','down')}
    ${gradient('light','fff7d9 fff2b3b0 ffb67324 ffab5a00','glow')}
    ${gradient('veil','a8fff500 43ffa376 96fff500','down')}
    ${gradient('mist','daf9da99 95eadb63 7ddae800','glow')}
    ${gradient('shine','c5ffffb3 38fbdb3f 45ffe400','glow')}
    ${gradient('fall','d8ffff 5ff9e89c 5ef7f400','down')}
    ${gradient('deck','ddfff2 46ffda 078f7a 073e53 392e30 b5924e','glow')}
    ${gradient('wave','3ed2d1 22495d 122d3a 092432 1b4551','tilt')}
    ${gradient('foam','fffbe1 abfff2 36e8f4 169ab6 145870','tilt')}
    ${gradient('sun','fffcec fde9a8 ffcd65 ef8a4a a13a3d','tilt')}
    <path id="sw-star" d="M0-12Q1-2 8 0Q1 1 0 12Q-1 1-8 0Q-1-2 0-12Z" fill="#fffbd1"/>
    <g id="sw-gem">
      <path d="M0-11 6-1 0 10-6-1Z" fill="url(#sw-glass)" stroke="#ffdf8d" stroke-width=".75"/>
      <path d="M0-10-5-1 0 0Z" fill="#eeffff"/><path d="M0 0 5-1 0 8Z" fill="#1788a6"/>
    </g>
    <g id="sw-tower">
      <path d="M-10-31H10L13 58H-13Z" fill="url(#sw-pillar)" stroke="#142836"/>
      <path d="M-11-29H11V-24H-11ZM-14-9H14V-3H-14ZM-13 6H13V9H-13Z" fill="url(#sw-edge)"/>
      <path d="M-14-29Q-4-38 0-77Q3-38 14-29Z" fill="url(#sw-glass)" stroke="#ffce75"/>
      <path d="M-8-29Q-2-46 0-68Q2-41 8-29M0-77V-86" stroke="#ffe0a0" stroke-width="1" fill="none"/>
      ${use('star',0,-77,.4)}
      ${many(3,i=>`<path d="M-7 ${-12+i*23}v-7l2-2 1 2v7Z" fill="#ffc35a"/><path d="M0 ${-12+i*23}v-8l1-2 2 2v8Z" fill="#fff5be"/>`)}
      <circle cx="-3" cy="-16" r="16" fill="url(#sw-light)" opacity=".5"/>
    </g>
    <g id="sw-palace">
      ${use('tower',-32,-7,.8)}${use('tower',32,-7,.8)}
      <path d="M-28-31H28V38H-28Z" fill="url(#sw-pillar)" stroke="#17303c"/>
      ${many(6,i=>`<g transform="translate(${-23+9*i} 0)"><path d="M-3-5V-20L0-25 3-20V-5Z" fill="#103446" stroke="#d29a5b" stroke-width=".8"/><path d="M-1-6V-18L0-20 1-18V-6Z" fill="#ffe18c"/></g>`)}
      <path d="M-31-31Q-25-58-7-65L0-72 7-65Q25-56 31-31Z" fill="url(#sw-glass)" stroke="#dda961" stroke-width="1.5"/>
      <path d="M-23-31Q-22-56-3-67M-10-31Q-11-56-2-67M12-31Q12-56 2-67M24-31Q24-56 3-67" fill="none" stroke="#ffd383"/>
      <path d="M0-68V-112" stroke="#ffd37b"/><path d="M-6-68L0-87 6-68Z" fill="url(#sw-gold)"/>
      ${use('gem',0,-91,.75)}${use('star',0,-104,.7)}
      <path d="M-34-33H34V-28H-34ZM-31-3H31V1H-31Z" fill="url(#sw-edge)" stroke="#433634"/>
      <path d="M-13 37V18Q-13 10 0 4Q13 10 13 18V37" fill="#0e2b37" stroke="url(#sw-gold)" stroke-width="3"/>
      <path d="M-8 37V19Q-7 12 0 10Q7 13 8 19V37" fill="#ffc260"/>
      <circle cy="22" r="35" fill="url(#sw-light)" opacity=".82"/>
    </g>
    <g id="sw-rock">
      <path d="M-63 0-54 25-45 23-31 47-22 45-10 71 1 97 9 68 19 75 25 42 41 34 47 16 54 17 63-1Z" fill="#081e31"/>
      <path d="M-61 0-53 22-48 7-31 44-25 4-11 67-4 11-3 82 4 60 13 8 20 62 24 29 38 33 39 4 49 17 54 2Z" fill="url(#sw-wave)"/>
      <path d="M-61 1-37 11-29 33-38 26-46 12-47 22-57 16ZM-22 8-13 16-9 7-11 52ZM5 8 17 18 12 46ZM22 13 34 12 24 36Z" fill="#41897b"/>
      <path d="M-24 8-18 44-19 13M0 21 1 77 6 36M35 8 39 28 47 8" fill="#142032"/>
      <path d="M-53 11-40 16-32 35M17 17 19 52M-5 47 1 84M39 13 45 11" stroke="#caa667" stroke-width="1.2" fill="none"/>
      <ellipse cy="3" rx="72" ry="23" fill="url(#sw-shine)" opacity=".55"/>
      <path d="M-57 0Q-38-15-21-9Q-14-14-1-9Q6-15 16-10Q32-14 39-7Q60-9 61 0Q40 15 12 9Q0 15-16 8Q-38 13-57 0" fill="#145666"/>
    </g>
    <g id="sw-island">
      ${use('rock',0,0)}
      ${use('palace',0,-30,.82)}
      ${use('tower',-27,-16,.44)}${use('tower',27,-13,.5)}
      <ellipse cy="1" rx="53" ry="5" fill="#0d4246" stroke="#d5a660"/>
      <path d="M-40 4H-31L-35 111H-41Z M-28 5H-26L-27 69H-28ZM28 5H34L36 107H31Z" fill="url(#sw-fall)"/>
    </g>
    <g id="sw-dock">
      ${use('rock',0,8,.77)}
      <path d="M-38 6H-34L-35 71H-38ZM28 6H31L34 81H30Z" fill="url(#sw-fall)" opacity=".85"/>
      <path d="M-50 2V9C-50 33 50 33 50 9V2Z" fill="url(#sw-gold)" stroke="#31292c" stroke-width="2"/>
      <path d="M-53 0V6C-53 28 53 28 53 6V0Z" fill="url(#sw-pillar)" stroke="#ffcf78" stroke-width="1"/>
      <ellipse rx="54" ry="15" fill="url(#sw-deck)" stroke="#ebbc66" stroke-width="2"/>
      <ellipse rx="43" ry="12" fill="none" stroke="#aafbe4" stroke-width="1.8" stroke-dasharray="4 1"/>
      <ellipse rx="34" ry="9" fill="#83fff24a" stroke="#b8ffff" stroke-width="1"/>
      <path d="M-44 8-50-5-48-24-38-8ZM44 8 50-5 48-24 38-8Z" fill="url(#sw-glass)" stroke="#fcc576" stroke-width="1"/>
      ${use('gem',0,20,1.12)}
      ${use('star',-47,-25,.74)}${use('star',47,-25,.74)}
    </g>
  </defs>`

  // Each spirit swims toward the same star, with a differently coloured wake.
  function guardian(tint){
    const f=`url(#sw-${tint})`
    return `<g stroke-linejoin="round">
      <ellipse cy="40" rx="66" ry="44" fill="url(#sw-${tint==='sun'?'light':'shine'})" opacity=".6"/>
      <path d="M-23 63Q-48 101-79 102Q-45 90-53 73Q-68 71-63 41Q-57 14-67-2Q-32 29-26 17Q-20-7-50-35Q-2-28 5 1" stroke="#fff0bb" opacity=".46" fill="none" stroke-width="1"/>
      <path d="M-39 50Q-51 79-86 78Q-72 85-60 84Q-77 92-99 88Q-59 106-39 79Q-36 101-55 126Q-16 99-31 56" fill="${f}" stroke="#fff0b7" stroke-width="1"/>
      <path d="M-38 47Q-16 85-45 115Q-30 89-38 66Q-55 89-75 85Q-45 76-42 45" fill="#fffee3" opacity=".8"/>
      <path d="M21 0C-2-7-12-27-48-31Q-26-13-38-4Q-53-20-62-15C-36-2-51 35-23 36Z" fill="${f}" stroke="#fce5aa"/>
      <path d="M-21 17Q-40 12-46-6Q-35 8-18 9Q-23-4-39-24Q-16-12-11 7" fill="#fffde2" opacity=".8"/>
      <path d="M53 2Q37-12 21-15Q-7-20-28-1Q-60 25-36 71Q-33 40-6 30Q2 27 11 27Q33 25 53 2Z" fill="${f}" stroke="#fff7bd" stroke-width="1.6"/>
      <path d="M53 2Q30 14 8 14Q-24 15-36 63Q-30 33-5 31Q27 32 53 2Z" fill="#fffce5" stroke="#ffdc91" stroke-width=".8"/>
      <path d="M47 1Q24-15-6-12Q14-20 47 1M-40 47C-49 26-38 4-20-2Q-43 20-40 47" fill="#fffde0"/>
      <path d="M-11-5Q-6 3-1 4L5-5Q6 3 11 4L16 0M-28 5Q-21 14-16 11L-13 6M-31 16Q-26 23-21 21" fill="none" stroke="#f7ffe9" opacity=".8" stroke-width="1.35"/>
      <path d="M21 14C8 14 7 43-17 60Q10 58 19 34Q12 51-4 67C20 63 29 32 21 14Z" fill="${f}" stroke="#ffe5a3"/>
      <path d="M19 19Q11 42-10 57Q16 40 19 19" fill="#f4fff5"/>
      <path d="M35 9Q54 7 73-13M36 12Q68 11 72 28" fill="none" stroke="#ffd78f" stroke-width="1.2"/>
      <path d="M21-4Q15 6 24 11" fill="none" stroke="#ad7542" stroke-width="1.5"/>
      <ellipse cx="32" cy="1" rx="5" ry="4" fill="#071934" stroke="#fffcc9" stroke-width="1.4"/>
      <circle cx="33" cy="0" r="1.4" fill="white"/>
      ${use('star',73,-13,.57)}${use('star',-38,71,.62)}
    </g>`
  }
  const orrery=`<g transform="translate(160 160)">
    <circle r="155" fill="url(#sw-shine)" opacity=".56"/>
    <g fill="none" stroke="#dcbe77" stroke-width=".85">
      <circle r="144"/><circle r="137" stroke-dasharray="1 5"/>
      <circle r="117" stroke-width="2.2"/><circle r="111"/><circle r="87"/>
      <circle r="66" stroke="#c1fff9" stroke-width="1"/>
      <path d="M-150 0H150M0-150V150M-90-90 90 90M90-90-90 90" opacity=".42"/>
      <ellipse rx="158" ry="61" transform="rotate(-27)"/>
      <ellipse rx="157" ry="61" transform="rotate(27)"/>
    </g>
    <g class="sw-outer-orbit">
      ${many(60,i=>`<path transform="rotate(${i*6})" d="M0-135v${i%5?6:14}" stroke="${i%5?'#bfd0a6':'#ffc352'}" stroke-width="${i%5?1:2}"/>`)}
      ${many(6,i=>`<g transform="rotate(${i*60})">${use('gem',0,-144,.79)}${use('star',0,-150,.6)}</g>`)}
    </g>
    <g class="sw-inner-orbit">
      ${many(8,i=>`<g transform="rotate(${i*45})"><path d="M0-110 6-79 0-60-6-79Z" fill="url(#sw-gold)" stroke="#ffd17a"/><path d="M0-78V-106L5-78Z" fill="#fffdb2"/></g>`)}
    </g>
    <circle r="70" fill="url(#sw-light)"/>
    <circle r="51" stroke="#fff5ba" fill="none" stroke-dasharray="5 6" stroke-width="2.4"/>
  </g>`
  // Seeded paths keep the stars and cliffs fixed across rounds and refreshes.
  function sky(){
    let seed=19
    const rand=n=>(seed=seed*16807%2147483647)%n
    const stars=many(125,()=>`<circle cx="${rand(420)}" cy="${rand(355)}" r="${rand(12)*.1+.23}" fill="${rand(3)?'#fff5c1':'#b4ffff'}" opacity=".${3+rand(7)}"/>`)
    const glints=many(26,()=>use('star',rand(420),rand(670),.2+rand(6)/10))
    const clouds=many(13,i=>{
      const x=(i%2?420:0)+rand(180)-90,y=235+i*30
      return `<g transform="translate(${x} ${y}) scale(${i%2?-1:1} 1)" opacity=".${3+rand(6)}">
       <ellipse rx="246" ry="41" fill="url(#sw-mist)"/>
       <path d="M-24 3Q-4-32 21-20Q40-39 73-19Q113-30 143-8L212-1Q134-1 100 8Q-12 24-28 8" fill="url(#sw-mist)"/>
       <path d="M-15-13Q18-28 40-18Q62-38 103-14Q130-17 157-5Q123-13 110-8Q88-24 69-16Q12-10-15-13" fill="#e6fff4" opacity=".35"/>
      </g>`
    })
    const ridge=many(41,i=>{
      const h=rand(117)+Math.abs(20-i)*4,w=11+rand(30)
      return `<g transform="translate(${i*11} ${475-h})"><path d="M-${w} ${h}L-9 11 0 0 9 20 ${w} ${h}Z" fill="#1b6680"/><path d="M0 0 10 20 ${w} ${h} 9 51 4 44Z" fill="#4f9a92"/></g>`
    })
    return `<rect width="420" height="740" fill="url(#sw-night)"/>
      <path d="M-40 58Q109 92 234 6Q332-55 415-29L438 180Q378 67 267 130Q110 209-30 109Z" fill="url(#sw-veil)" opacity=".61"/>
      <path d="M-12 3Q86 152 198 136Q379 115 420 200V289Q371 205 204 206Q62 202-40 79Z" fill="url(#sw-veil)" opacity=".5"/>
      <path d="M-40 59Q66 219 184 178T449 216M-2 85Q36 110 84 102T182 94" stroke="#64f1c3" stroke-width=".68" opacity=".68" fill="none"/>
      ${stars}
      <path d="M-26 120L82 72M259 53L387 0M367 164L470 121" stroke="#fdfbbc" stroke-width="1.2" opacity=".7"/>
      <ellipse cx="209" cy="356" rx="211" ry="209" fill="url(#sw-light)"/>
      <g opacity=".41">${ridge}</g>
      <g opacity=".56">${many(23,i=>use('tower',i*20+rand(20),403-rand(45),.25+rand(5)/10))}</g>
      <g opacity=".88">${use('island',26,293,.87)}${use('island',380,247,.57)}
      ${use('island',127,279,.3)}${use('island',285,304,.38)}</g>
      <path d="M-30 280Q81 326 210 315T453 264" stroke="#b1ead2" fill="none" opacity=".72"/>
      <path d="M-10 483Q185 399 430 470L427 715H-14Z" fill="url(#sw-wave)" opacity=".76"/>
      <ellipse cx="200" cy="419" rx="349" ry="217" fill="url(#sw-mist)"/>
      <g opacity=".85">${use('island',192,361,1.30)}</g>
      <g opacity=".83">${use('island',400,414,.78)}${use('island',54,482,.58)}${use('island',-29,408,.84)}</g>
      ${clouds}
      <ellipse cx="218" cy="577" rx="248" ry="137" fill="url(#sw-shine)" opacity=".45"/>
      <g fill="none">
        <path d="M-38 428Q105 555 237 494T457 415" stroke="#bcfee7" stroke-width=".8" opacity=".74"/>
        <path d="M-38 430Q105 557 237 496T457 417" stroke="#fedc9a" stroke-width="1.2" stroke-dasharray="9 7" opacity=".7"/>
        <path d="M-80 499Q163 590 239 550Q384 474 500 541" stroke="#d5fff1" stroke-width=".6"/>
      </g>
      ${many(31,i=>use('gem',rand(420),211+rand(447),.12+rand(8)/24))}
      <g class="sw-glints">${glints}</g>`
  }
  const landscape=sky()


  const bridge=`<g transform="translate(58,591) rotate(-5)">
    <path d="M0 10H330V56H0Z" fill="#07374b" opacity=".55"/>
    ${many(6,i=>`<g transform="translate(${i*55} 0)">
      <path d="M0 210V4H55V210H49V62Q49 28 28 24Q6 28 6 62V210Z" fill="url(#sw-wave)" stroke="#997456" stroke-width=".7"/>
      <path d="M6 68V50Q6 26 28 20Q49 26 49 50V68" stroke="url(#sw-gold)" stroke-width="2.7" fill="none"/>
      <path d="M-7 16H7L5 205H-5Z" fill="url(#sw-pillar)"/>
      ${use('gem',0,22,.7)}
      <path d="M-4 10V-13H4V10M7 8V1H55V8Z" fill="url(#sw-pillar)" stroke="#e6b472" stroke-width=".7"/>
      <path d="M-3-13 0-24 3-13Z" fill="url(#sw-gold)"/>${use('star',0,-21,.59)}
      <circle cy="-20" r="18" fill="url(#sw-light)" opacity=".71"/>
    </g>`)}
    <path d="M-7 7H336V14H-7Z" fill="url(#sw-edge)" stroke="#12313b" stroke-width=".8"/>
  </g>`
  const south=`<ellipse cx="220" cy="705" rx="240" ry="180" fill="url(#sw-shine)" opacity=".62"/>
    ${bridge}${use('island',0,665,1.20)}${use('tower',24,626,1.55)}
    ${use('island',398,654,1.59)}
    <g transform="translate(338 626)">
      ${use('palace',0,0,1.20)}
      <path d="M-57 9H52V39H-57Z" fill="url(#sw-pillar)"/>
      <path d="M-55 4H54V10H-55Z" fill="url(#sw-edge)"/>
      ${many(6,i=>use('gem',-44+i*17,16,.67))}
    </g>
    ${use('tower',293,638,1.05)}${use('tower',416,582,1.43)}
    ${use('tower',386,645,1.62)}
    ${use('tower',76,680,1.06)}
    <g transform="translate(14 591) scale(1.5)">
      <path d="M0-2H31V52L16 73 0 52Z" fill="#07525c" stroke="#ffca6f" stroke-width="1.6"/>
      <path d="M3 0H27V48L15 63 3 48Z" fill="none" stroke="#d0a45d"/>
      ${use('gem',15,29,1.53)}
      <path d="M-4-2H42" stroke="#ffdf8c" stroke-width="3"/>
    </g>
    <ellipse cx="219" cy="730" rx="239" ry="76" fill="url(#sw-shine)" opacity=".51"/>
    <path d="M-10 739Q143 757 255 696T465 681" stroke="#fcdf87" stroke-width="1.1" opacity=".58" fill="none"/>
    ${use('star',223,710,.65)}${use('star',248,700,.38)}${use('star',166,727,.35)}`
  function backdrop(extra=''){
    return svg('sky',420,740,atlas+landscape+extra,'preserveAspectRatio="none"')
  }
  const stage=`<path d="M-10 202Q139 142 431 196V249H-10Z" fill="#132936"/>
    <ellipse cx="210" cy="213" rx="224" ry="48" fill="url(#sw-pillar)" stroke="#ca9d61" stroke-width="2"/>
    <ellipse cx="210" cy="214" rx="206" ry="43" fill="#092b36" stroke="#638681" stroke-width="1.1"/>
    <g transform="translate(210,213) scale(1,.21)" fill="none" stroke="#aed78e" opacity=".75">
      <circle r="195" stroke-width="6" stroke-dasharray="4 8"/>
      <circle r="177" stroke="#cfb179" stroke-width="3"/>
      <circle r="126" stroke-width="2"/><circle r="82" stroke="#cfb179" stroke-width="2"/>
      ${many(12,i=>`<path transform="rotate(${i*30})" d="M0-44 11-109 0-175-11-109Z" stroke-width="1.9"/>`)}
    </g>
    ${use('tower',0,160,1.1)}${use('tower',420,160,1.1)}
    ${use('tower',41,145,.70)}${use('tower',379,145,.70)}`
  const pads=[[18,80],[74,67],[25,48],[73,34]]
  const chart=`<div class="sw-atlas" aria-hidden="true">
    ${backdrop(south)}
    ${svg('compass',320,320,orrery)}
    ${svg('spirit sw-west',190,180,`<g transform="translate(97 50) rotate(-12)">${guardian('foam')}</g>`)}
    ${svg('spirit sw-east',190,180,`<g transform="translate(93 50) scale(-1 1) rotate(-12)">${guardian('sun')}</g>`)}
    ${pads.map(([x,y])=>`<div class="sw-position" style="left:${x}%;top:${y}%">
      ${svg('pad',130,120,use('dock',65,32))}
    </div>`).join('')}
  </div>`
  // The jade and gold spirits are the same drawings as on the map. Their
  // tracks cross below the combat labels, then join at the opponent's belt.
  const stream=(name,d,color)=>`<g class="sw-stream sw-${name}" fill="none" stroke-linecap="round">
    <path d="${d}" stroke="${color}" opacity=".38" stroke-width="8" pathLength="100"/>
    <path d="${d}" stroke="${color}" stroke-width="3.3" pathLength="100"/>
    <path d="${d}" stroke="#ffffe9" stroke-width="1.2" pathLength="100"/>
  </g>`
  const lightBurst=`<circle r="51" fill="url(#sw-shine)"/>
    <circle r="37" fill="url(#sw-light)"/>
    <path d="M-42 3-4-2-20-17 0-6 14-34 5-3 37-9 7 1 24 25 1 7-10 30-6 5Z" fill="#fff6bc"/>
    <path d="M-37 3-3 0 11-27 3-1 23-5 3 2 16 17 0 4-8 14-4 3Z" fill="white"/>`
  const twins=svg('link',420,242,`
    <defs>
      <g id="sw-tide">${guardian('foam')}</g>
      <g id="sw-flame">${guardian('sun')}</g>
    </defs>
    <g class="sw-familiars">
      <ellipse cx="210" cy="183" rx="35" ry="23" fill="url(#sw-shine)" opacity=".56"/>
      <g class="sw-sway">${use('tide',196,178,.18)}</g>
      <g transform="translate(420 0) scale(-1 1)"><g class="sw-sway sw-late">${use('flame',196,178,.18)}</g></g>
      ${use('star',210,174,.47)}
    </g>
    <g class="sw-attack">
      <g transform="translate(194 146)">
        <g class="sw-launch"><circle r="24" fill="url(#sw-shine)"/>${use('star',0,0,1.3)}</g>
      </g>
      <g transform="translate(222 146)">
        <g class="sw-launch sw-late"><circle r="24" fill="url(#sw-light)"/>${use('star',0,0,1.3)}</g>
      </g>
      ${stream('jade','M194 146C216 123 233 126 247 149S270 208 295 203Q315 199 322 173','#6affeb')}
      ${stream('amber','M222 146C199 193 229 208 257 168S311 136 322 173','#ffc257')}
      <g class="sw-fly sw-jade">${use('tide',0,0)}</g>
      <g class="sw-fly sw-amber">${use('flame',0,0)}</g>
      <g transform="translate(322 173)">
        <g class="sw-impact">${lightBurst}</g>
        <g class="sw-wave" fill="none">
          <circle r="37" stroke="#79fff3" stroke-width="1.5"/>
          <circle r="42" stroke="#ffdc8c" stroke-dasharray="14 6 1 6" stroke-width="1.9"/>
          ${many(6,i=>`<path transform="rotate(${i*60})" d="M-2-29 0-55 2-29Z" fill="${i%2?'#fff5cf':'#8bffeb'}"/>`)}
        </g>
        <g class="sw-nova">
          ${many(8,i=>`<g transform="rotate(${22.5+i*45})">${use('star',0,-53,i%2?.7:1.1)}
            <path d="M0-21 3-36 0-42-3-36Z" fill="${i%2?'#58fbea':'#ffce72'}"/></g>`)}
        </g>
      </g>
    </g>`,'preserveAspectRatio="none"')
  // Broken arcs behind the elite guards frame, but never cover, their faces.
  const crest=svg('crest',200,200,`<g transform="translate(100 100)">
    <circle r="90" fill="none" stroke="currentColor" stroke-dasharray="114 12 3 12"/>
    <circle r="85" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="1 7"/>
    ${many(8,i=>`<g transform="rotate(${i*45})"><path d="M-7-75 0-100 7-75 0-81Z" fill="url(#sw-gold)"/>
      <path d="M0-94 2-84 0-80-2-84Z" fill="currentColor"/></g>`)}
  </g>`)
  const battle=`<div class="sw-battle" aria-hidden="true">
    ${svg('sky',420,242,atlas+`<g transform="translate(0 -114) scale(1 .76)">${landscape}</g>${stage}`,'preserveAspectRatio="none"')}
    ${svg('compass',320,320,orrery)}
  </div>${crest}${twins}`
  window.SkyWorld=Object.freeze({map:()=>chart,scene:()=>battle})
})()
