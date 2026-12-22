// Night market, chart and coin volley for the harbor theme. Self-contained SVGs.
(() => {
  'use strict'
  const many=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
  const instance=(id,x,y,s=1)=>`<use href="#hp-${id}" transform="translate(${x} ${y}) scale(${s})"/>`
  const ramp=(name,colors,across=false)=>{
    const a=colors.split(' ')
    return `<linearGradient id="hp-${name}" x2="${across?1:0}" y2="${across?0:1}">
      ${a.map((color,i)=>`<stop offset="${i/(a.length-1)}" stop-color="${color.startsWith('--')?'var('+color+')':'#'+color}"/>`).join('')}
    </linearGradient>`
  }
  const begin=`<defs>
    ${ramp('sky','120f3c 342574 68408e --hp-dusk ffd191')}
    ${ramp('sea','--hp-surf 474493 213167 0c294c 111831')}
    ${ramp('gold','813626 e98c3d ffde89 fff5ca e4a247 873521 f1b655',true)}
    ${ramp('rim','ffffd6 ffbd50 ed8233 a64225 5c2427')}
    ${ramp('bronze','392234 b65738 ffa651 993a2c 271834',true)}
    ${ramp('stone','39253c 795059 bb7761 db8866 995345 713e3d 381d33',true)}
    ${ramp('roof','0c102f 694079 2b1d56 14132f 0c1839',true)}
    ${ramp('light','fffbc2 ffc548 f95d2c')}
    ${ramp('hull','ffbc62 a14e38 632537 241933 100f27')}
    ${ramp('red','ffd073 ff7443 d52e46 862540 300c36')}
    ${ramp('blue','c1effe 65daec 3077bb 303785 180d35')}
    ${ramp('fabric','fffeca f9b464 c56348 793247')}
    ${ramp('moon','fffedf ffdfa6 ffb083')}
    ${ramp('ray','fffddd ffe48b e3924f',true)}
    <radialGradient id="hp-halo">
      <stop stop-color="#fff6bb"/><stop offset=".23" stop-color="#ffad38" stop-opacity=".66"/>
      <stop offset=".53" stop-color="#ff7040" stop-opacity=".26"/><stop offset="1" stop-color="#ff5281" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="hp-orb"><stop stop-color="#fff"/><stop offset=".22" stop-color="#fff08f"/>
      <stop offset=".62" stop-color="#ff842b" stop-opacity=".75"/><stop offset="1" stop-color="#ff63c9" stop-opacity="0"/></radialGradient>
    <path id="hp-star" d="M0 -8Q.6 -1 5 0Q1 1 0 8Q-.6 1 -5 0Q-.6 -1 0 -8" fill="#ffedac"/>
    <g id="hp-lamp">
      <ellipse rx="26" ry="28" fill="url(#hp-halo)"/>
      <path d="M-6 -8L0 -14 6 -8 5 6 0 10 -5 6Z" fill="url(#hp-light)" stroke="#67313e"/>
      <path d="M-6 -8H6M-5 5H5M0 8V13" stroke="#94422d" stroke-width="2"/>
      <path d="M-2 -7L-1 4M2 -7L1 4" stroke="#fff7ba" stroke-width="1.6"/>
    </g>
    <g id="hp-window">
      <path d="M-3 1V-7Q0 -14 3 -7V1Z" fill="url(#hp-light)" stroke="#ffbb49" stroke-width=".8"/>
      <path d="M0 -8V1M-3 -4H3" stroke="#a94730" stroke-width="1"/>
    </g>
    <g id="hp-house">
      <path d="M-23 0V-58H20V0Z" fill="url(#hp-stone)"/>
      <path d="M-27 -55L-19 -74 24 -74 19 -55Z" fill="url(#hp-roof)" stroke="#cb8072" stroke-width="1"/>
      ${many(6,i=>`<path d="M${-24+i*7} -58l6 -15" stroke="#d09196" stroke-width=".6"/>`)}
      <path d="M17 -55L24 -74 33 -54V0H17Z" fill="#2a1a38"/>
      <path d="M-26 -53H21L27 -64 34 -53M-25 -33H20M-23 -18H18" stroke="#281738" stroke-width="4" fill="none"/>
      ${many(3,i=>instance('window',i*12-15,-39,.82)+instance('window',i*12-15,-23,.66))}
      <path d="M-9 0V-10Q-3 -19 3 -10V0" fill="#291432"/>
    </g>
    <g id="hp-tower">
      <path d="M-20 0L-12 -100H13L22 0Z" fill="url(#hp-stone)"/>
      <path d="M-10 -15L-7 -91M10 -10L6 -90" stroke="#faaa65" fill="none" stroke-width="2"/>
      ${instance('window',0,-55)}${instance('window',0,-31)}
      <path d="M-20 -77H20L24 -90H-24ZM-25 -115H25Q6 -123 0 -171Q-6 -123 -25 -115Z" fill="url(#hp-roof)" stroke="#efa05b" stroke-width="1.6"/>
      <path d="M-16 -113H16V-90H-16Z" fill="#ffef91"/>
      ${many(5,i=>`<path d="M${i*8-16} -114v25" stroke="#8a332e" stroke-width="3"/>`)}
      <path d="M-24 -115H22M-24 -89H24M-19 -81H20" fill="none" stroke="url(#hp-gold)" stroke-width="3"/>
      <circle cy="-101" r="46" fill="url(#hp-halo)"/>
      <path d="M0 -157V-176" stroke="#ffdd87" stroke-width="2"/>
      <path d="M1 -174Q14 -180 28 -170Q18 -172 1 -165Z" fill="#ff6c56"/>
      ${instance('star',0,-157,.7)}
    </g>
    <g id="hp-dome">
      <path d="M-23 0V-59H24V0Z" fill="url(#hp-stone)"/>
      ${many(4,i=>instance('window',-15+i*10,-38,1.1)+instance('window',-15+i*10,-15,.95))}
      <path d="M-29 -58Q-40 -84 -13 -98Q0 -104 0 -125Q0 -104 13 -98Q40 -84 29 -58Z" fill="url(#hp-roof)" stroke="#e8a354" stroke-width="2"/>
      <path d="M0 -119Q0 -105 -10 -96Q-25 -81 -17 -58M0 -119Q0 -105 10 -96Q25 -81 17 -58M-31 -60H31M0 -59V-130" fill="none" stroke="#ffd58c" stroke-width="1.4"/>
      ${instance('star',0,-130,1)}
    </g>
    <g id="hp-ship">
      <path d="M-14 0V-137M38 -6V-101M-15 -133L-86 -19M38 -94L87 -40M-14 -132L38 -96" stroke="#e3bc7b" stroke-width="2" fill="none"/>
      <path d="M-14 -136L-65 -124L-52 -121L-65 -115L-14 -121M38 -99L8 -91L37 -87" fill="#f55342" stroke="#ffc261" stroke-width="1.4"/>
      <path d="M-60 -102L18 -113Q-4 -75 20 -44L-52 -33Q-77 -63 -60 -102Z" fill="url(#hp-red)" stroke="#ffcb75" stroke-width="1.8"/>
      <path d="M-56 -97L12 -107M-55 -43L12 -51M-57 -90L9 -100M-51 -38L15 -47" stroke="#ffd37e" stroke-width="2"/>
      <path d="M-27 -87L-22 -74L-8 -71L-22 -65L-26 -52L-31 -65L-45 -69L-31 -75Z" fill="#ffed9d"/>
      <path d="M24 -89L73 -85Q56 -62 71 -35L31 -31Q14 -53 24 -89Z" fill="url(#hp-fabric)" stroke="#fff6c5" stroke-width="2"/>
      <path d="M29 -81L65 -79M30 -40L63 -44" stroke="#ad4443" stroke-width="3"/>
      <path d="M-18 -27L35 -32V-13H-18Z" fill="url(#hp-gold)" stroke="#593047" stroke-width="4"/>
      <path d="M-90 -36Q-5 -4 100 -45L68 -8Q65 18 -57 11Q-77 5 -90 -36Z" fill="url(#hp-hull)" stroke="#ffae5c" stroke-width="2"/>
      <path d="M-83 -23Q-10 6 87 -32" fill="none" stroke="#ffb647" stroke-width="3"/>
      ${many(8,i=>`<circle cx="${-61+i*17}" cy="${-3-.0028*(i*17-42)**2}" r="3" fill="#ffe98b"/>`)}
      ${instance('lamp',-83,-35,.94)}${instance('lamp',86,-38,1.1)}
    </g>
    <g id="hp-flyer">
      <path d="M-77 -13L-114 -42L-104 -14L-119 9L-73 0M-68 10L-97 35L-58 28Z" fill="url(#hp-red)" stroke="#ffcf70" stroke-width="2"/>
      <path d="M-73 0L-42 54M-33 0L-17 59M34 0L19 56M68 0L37 54" stroke="#f5c275" stroke-width="1.7"/>
      <path d="M-85 -5C-50 -69 65 -71 97 -5Q29 69 -85 -5" fill="url(#hp-red)" stroke="#ffd378" stroke-width="3"/>
      <path d="M-84 -5C-28 -35 53 -42 95 -5C61 8 -41 13 -84 -5" fill="url(#hp-fabric)"/>
      <path d="M-79 -6Q-8 14 94 -6M-48 -33Q-72 -4 -44 13M-11 -48Q-52 0 -14 26M32 -49Q69 4 32 27M69 -35Q94 -7 66 15" stroke="url(#hp-gold)" stroke-width="4" fill="none"/>
      <circle r="21" cy="-8" fill="#63203d" stroke="url(#hp-gold)" stroke-width="4"/>
      ${instance('star',0,-8,2.45)}
      <path d="M-52 39Q-8 52 49 36L32 62H-28Z" fill="url(#hp-hull)" stroke="url(#hp-gold)" stroke-width="3"/>
      ${many(5,i=>instance('window',-24+i*12,56,.8))}
      ${instance('lamp',-51,43,.88)}${instance('lamp',47,41,1)}
      <path d="M101 -9L120 -3L100 1Z" fill="#ffc357"/>
      ${instance('star',113,-3,1)}
    </g>
    <g id="hp-awning">
      <path d="M-55 -61H62V0H-55Z" fill="#261129" stroke="#77433a" stroke-width="5"/>
      <path d="M-49 -15V-62H56V-15Z" fill="url(#hp-light)" opacity=".67"/>
      ${many(8,i=>`<path d="M${-40+i*12} -14v-32" stroke="#502344" stroke-width="2"/>
        <circle cx="${-40+i*12}" cy="${-13-i%3*4}" r="6" fill="${['#fca62d','#ce5349','#5cb6c9'][i%3]}"/>`)}
      <path d="M-51 -8H56L66 1H-60Z" fill="url(#hp-gold)"/>
      ${many(8,i=>`<path d="M${-46+i*12} -86h12L${-59+i*16+16} -50q0 16 -16 5Z" fill="url(#hp-${i%2?'fabric':'red'})" stroke="#db6b46"/>`)}
      <path d="M-48 -86H52" stroke="url(#hp-gold)" stroke-width="4"/>
      ${instance('lamp',-48,-38,.84)}${instance('lamp',57,-35,1.25)}
    </g>
  </defs>`


  // Fixed scatter keeps the skyline stable when a player revisits a scene.
  const sky=`<rect width="420" height="300" fill="url(#hp-sky)"/>
    <g class="hp-twinkle">${many(47,i=>instance('star',(i*71+12)%421,(i*37+8)%163,.19+(i%7)*.07))}</g>
    <circle cx="320" cy="73" r="116" fill="url(#hp-halo)"/>
    <circle cx="320" cy="73" r="43" fill="url(#hp-moon)"/>
    <g stroke="#fff3ac" fill="none">
      <ellipse cx="319" cy="71" rx="75" ry="13" transform="rotate(-24 319 71)" opacity=".73"/>
      <path d="M285 48A44 44 0 0 1 362 65" stroke-width="2.4"/>
    </g>
    ${instance('star',376,40,1.45)}${instance('star',285,96,.86)}
    <path d="M0 104Q32 86 40 103Q67 91 76 106L116 114H0ZM243 143Q270 125 288 129Q314 100 331 115Q351 107 364 125L450 130V145Z" fill="#ffc9b5" opacity=".35"/>
    <path d="M0 165L49 118 79 156 99 136 171 212 249 158 268 173 303 139 324 155 375 118 420 149V299H0Z" fill="#754d87"/>
    <path d="M0 174Q54 154 90 189L115 167 159 209 219 187 240 195 320 158 348 191 391 145 420 165V296H0Z" fill="#6962a3"/>
    ${many(26,i=>`<g opacity=".63" transform="translate(${i*17} ${(i*67)%68+174})" fill="#4a3970"><path d="M0 140V0L7 -18 17 -2V140ZM19 -3h-20V3H19Z" />
      <path d="M4 9v9M11 9v9M4 25v5M11 25v5" stroke="#ffc17b" stroke-width="2"/></g>`)}
    <g transform="translate(350 181) rotate(-14)"><path d="M0 0L-350 -26V23Z" fill="#ffdb9323"/><path d="M0 0L-290 -16V12Z" fill="#ffffaf33"/></g>
    <g transform="translate(61 205) rotate(11)"><path d="M0 0L318 -18V19Z" fill="#ffe7992a"/></g>
    <path d="M0 255Q210 350 420 255L420 302H0Z" fill="#443469"/>
    ${instance('tower',62,307,1.05)}${instance('dome',13,294,1.3)}
    ${instance('tower',377,309,1.35)}${instance('dome',328,303,.91)}
    ${many(13,i=>instance(i%4===2?'dome':'house',i*34+2,304,.5+Math.abs(i-6)*.091))}
    <path d="M0 304H420" stroke="#ffca86" stroke-width="4"/>
    ${instance('ship',264,301,.26)}
    <g class="hp-flight">${instance('flyer',91,68,.72)}</g>
    ${instance('flyer',249,135,.19)}
    ${instance('star',178,47)}${instance('star',394,91)}
  `
  const water=`<rect y="305" width="420" height="338" fill="url(#hp-sea)"/>
    <path d="M20 302Q70 315 138 336L15 435ZM420 302L308 331 413 437Z" fill="#122646" opacity=".67"/>
    <path d="M178 306L46 606H387L251 306Z" fill="#a28cdd16"/>
    <g class="hp-reflection">
      ${many(9,j=>`<path d="${many(12,i=>`M${Math.round(8+j*49+Math.cos((i+j)*3)*(i+4))} ${307+i*(i+7)}h${5+(i*j)%24}`)}" fill="none" stroke="${['#ffb679','#ff864f','#ffd495','#e58ddb','#b7e7ff','#ffe48e','#ff9148'][j%7]}" stroke-width="2.2" opacity=".7"/>`)}
      <path d="${many(48,i=>`M${i*53%418} ${320+i*31%255}l${12+i*7%43} -2`)}" stroke="#9ad5ff" opacity=".37" fill="none" stroke-linecap="round" stroke-width="1.5"/>
    </g>`
  const bridge=`<g transform="translate(0 316)">
    <path d="M-10 14Q210 -30 430 14V117H401V89Q379 15 340 72L338 90H313Q304 20 210 17Q123 16 111 88H84Q68 29 29 72V110L-10 115Z" fill="url(#hp-hull)" stroke="#201034" stroke-width="5"/>
    <path d="M315 94Q303 17 211 17Q129 14 109 91M340 89Q351 36 388 72M26 93Q58 41 84 91" fill="none" stroke="#fdae69" stroke-width="5"/>
    <path d="M-10 16Q210 -26 430 16" fill="none" stroke="#ffa359" stroke-width="5"/>
    <path d="M-10 23Q210 -19 430 23" fill="none" stroke="#4d2740" stroke-width="2"/>
    ${many(19,i=>`<path d="M${i*23} ${-23+((i-9)**2)*.244}v14" stroke="#422140" stroke-width="4"/>`)}
    <path d="M-10 -3Q210 -49 430 -3" fill="none" stroke="#f7b863" stroke-width="2.4"/>
    ${many(7,i=>`<g transform="translate(${i*69} ${-25+(i-3)**2*2.1})"><path d="M0 0V-30" stroke="#342238" stroke-width="4"/>${instance('lamp',0,-30,.85)}</g>`)}
  </g>`
  const stalls=`
    <path d="M0 347L56 369 120 512 312 608 420 591V654H0Z" fill="#271833"/>
    <path d="M0 386L37 399 108 524 297 623H0Z" fill="#754035"/>
    ${instance('house',6,424,1.6)}
    ${instance('house',400,400,1.8)}
    ${instance('awning',9,436,1)}
    ${instance('awning',417,437,1.22)}
    ${instance('awning',16,500,1.13)}
    <path d="M88 437L98 486 220 574 332 616M328 417L413 400" fill="none" stroke="#e59661" stroke-width="5"/>
    ${many(8,i=>`<g transform="translate(${88+i*33} ${488+i*20})"><path d="M0 6V-13" fill="none" stroke="#352342" stroke-width="7"/>${instance('lamp',0,-14,.72)}</g>`)}
    ${instance('awning',80,652,1.68)}
    <path d="M0 518Q116 617 233 574T420 566" fill="none" stroke="#271736" stroke-width="3"/>
    ${many(9,i=>instance('lamp',i*52,532+Math.sin((i+1)/9*3.2)*56,.86+i%3*.28))}
    <path d="M412 594L364 598 339 612 315 603 281 611 218 590 199 590 244 631 424 631Z" fill="#182138"/>
    <g class="hp-sail">${instance('ship',317,553,1.03)}</g>
    ${instance('lamp',14,549,2.3)}
    <path d="M204 568l38 7 91 4 45 -4 27 -13M302 584h54" stroke="#ffde92" fill="none" stroke-width="2"/>
    <path d="M245 583l49 7 75 -3 39 -13M243 592h33" stroke="#ff9162" fill="none" stroke-width="3" opacity=".8"/>`
  const svg=(cls,vb,body)=>`<svg class="hp-${cls}" aria-hidden="true" focusable="false" viewBox="0 0 ${vb}" preserveAspectRatio="none">${body}</svg>`
  const map=svg('chart','420 620',begin+sky+water+bridge+stalls)

  const coin=`<g id="hp-coin" stroke="#ffed91" stroke-width="2">
    <circle r="23" fill="url(#hp-rim)"/>
    <circle r="18" fill="#a74821"/><circle r="15" stroke-width="1" fill="#ffb432"/>
    <path d="M0 -12L4 -4 12 0 4 4 0 12 -4 4 -12 0 -4 -4Z" fill="#fffbac"/>
  </g>`
  const volley=svg('attack','420 240',`<defs>${coin}</defs>
    <g transform="translate(99 178)">
      <g class="hp-burst">
        <path d="M-38 -12L-16 -10 -19 -33 0 -15 32 -32 17 -4 38 9 11 10 15 28 2 15 -25 25 -13 7Z" fill="url(#hp-orb)"/>
      </g>
      <g class="hp-path">
        <path d="M0 0Q118 -108 222 -27" stroke="#ff7407" stroke-width="11" opacity=".37"/>
        <path d="M0 0Q118 -108 222 -27" stroke="#ffed8a" stroke-width="3.5"/>
        <path d="M0 0Q118 -85 222 -27" stroke="#fbb353" stroke-width="1.8"/>
      </g>
      <g class="hp-dart"><use href="#hp-coin"/></g>
    </g>
    <g transform="translate(321 151)">
      <g class="hp-impact">
        <circle r="46" fill="url(#hp-orb)"/>
        ${many(8,i=>`<path transform="rotate(${i*45})" d="M0 9L6 26 0 70 -5 27Z" fill="#ffe38e"/>`)}
        <circle r="37" stroke="#fff6b9" stroke-width="3" fill="none"/>
      </g>
      <g class="hp-shower">${many(6,i=>`<g transform="rotate(${i*60+19})">${instance('coin',0,66,.64)}</g>`)}</g>
    </g>`)
  const arena=svg('panorama','420 246',begin+`<g transform="translate(0 -73) scale(1 .79)">
    ${sky}${water}
    ${instance('ship',210,340,.39)}
    ${instance('awning',30,391,1.6)}${instance('awning',394,395,1.65)}
    <path d="M0 158Q190 276 420 156" fill="none" stroke="#24203c" stroke-width="3"/>
    ${many(11,i=>instance('lamp',i*42,222-(i-5)**2*2.24,.91))}
    </g>
    <path d="M0 204Q208 183 420 204V246H0Z" fill="#170f2c" stroke="#f8ad74" stroke-width="3"/>
    <path d="${many(16,i=>`M${i*28} 194l${(i-7.5)*13} 55`)}M0 213H420M0 230H420" stroke="#9d6d70" fill="none" stroke-width="1.5" opacity=".54"/>`)
  window.Harbor=Object.freeze({map:()=>map,scene:()=>arena+volley})
})()
