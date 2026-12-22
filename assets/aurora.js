// Polar sky, glacial valley and guardian of the snow. SVG art in local coordinates.
(() => {
  'use strict'
  const series=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  const svg=(key,h,body)=>`<svg class="au-${key}" viewBox="0 0 420 ${h}" preserveAspectRatio="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
  const use=(id,x,y,k=1)=>`<use href="#au-${id}" transform="translate(${x} ${y}) scale(${k})"/>`
  const ramp=(id,colors,x=0,y=1)=>{
    const list=colors.split(' ')
    return `<linearGradient id="au-${id}" x2="${x}" y2="${y}">${list.map((color,i)=>{
      const [tone,alpha]=color.split('/')
      return `<stop offset="${(i/(list.length-1)).toFixed(3)}" stop-color="${tone.startsWith('--')?'var('+tone+')':'#'+tone}"${alpha?' stop-opacity="'+alpha+'"':''}/>`
    }).join('')}</linearGradient>`
  }
  const colorDefs=`
    ${ramp('sky','070b32 171951 30338e 3959c3 5790e3 80e3ef')}
    ${ramp('snow','fff7f1 a9f8ff 66beff 397dd9 302f83')}
    ${ramp('shadow','7479e4 4043ac 292972 0d2148')}
    ${ramp('ice','d5ffff 57daff 3b7ade 293d9f 151553')}
    ${ramp('lake','448dcb 45a4e4 2658b4 19377f 091541')}
    ${ramp('flow','fff 6dffff 218fee 6beaff c6faff')}
    ${ramp('crest','fffded 9ceaff 6791ff 5058e9 1c155e',.3,1)}
    ${ramp('fur','fffffe d6fafa 94d8ff 84a2fd 5093d2',.6,1)}
    ${ramp('mint','3affef/0 55ffbe/.1 49ffc8/.4 50ffe1/.62 b9fff2/.98')}
    ${ramp('lilac','6b28ef/0 3539eb/.16 6a74fe/.55 e887ff/.74 f5bbff/.96')}
    ${ramp('arc','73e7ff/0 77fff9/.75 fff 73ffff 2e60c0/0',1,0)}
    ${ramp('flare','fffdc7 ffd271 f78336 db4750')}
    ${ramp('timber','b83738 642439 35203f')}
    ${ramp('flash','94e7ff/0 95eeff 61ffff fff',1,0)}
    <radialGradient id="au-halo">
      <stop stop-color="#fff"/><stop offset=".09" stop-color="#edffff" stop-opacity=".97"/>
      <stop offset=".26" stop-color="#5dbbff" stop-opacity=".66"/><stop offset=".64" stop-color="#32adff" stop-opacity=".24"/>
      <stop offset="1" stop-color="#6a50ff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="au-warm">
      <stop stop-color="#fffaca"/><stop offset=".15" stop-color="#ffaa44" stop-opacity=".96"/>
      <stop offset=".54" stop-color="#ff8b36" stop-opacity=".47"/><stop offset="1" stop-color="#f33c69" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="au-shade">
      <stop offset=".5" stop-color="#020c38" stop-opacity="0"/><stop offset="1" stop-color="#0b0d3f" stop-opacity=".5"/>
    </radialGradient>
    <path id="au-star" d="M0-9Q.8-1 6 0Q.8 1 0 9Q-1 1-6 0Q-1-1 0-9Z" fill="#fff"/>
    <g id="au-flake" stroke="#dbfcff" stroke-linecap="round" fill="none">
      ${series(6,i=>`<path transform="rotate(${i*60})" d="M0 0V-12M-3-9L0-6 3-9M-1.8-11L0-9 1.8-11"/>`)}
    </g>`
  const shapes=`
    <g id="au-mountain">
      <path fill="url(#au-shadow)" d="M-123 124L-62 57-47 55-22 15-16 17 0 0 33 44 42 52 57 52 121 124Z"/>
      <path fill="url(#au-snow)" d="M-123 124L-62 57-47 55-22 15-16 17 0 0-4 20 7 36-5 36-18 56-17 43-32 68-43 73-73 111-68 89-92 103Z"/>
      <path fill="#fffaff" d="M-53 61L-24 21-20 21 0 0 21 31 5 19-1 9-22 35-16 22Z"/>
      <path fill="#3051a9" d="M-69 81L-54 59-57 71-39 55-53 76-61 74-80 93ZM-7 70L-19 82-10 58-26 70-16 44-18 56-5 36-12 55Z"/>
      <path fill="#84a9e8" d="M4 24L20 44 30 48 44 75 67 102 49 70 58 73 77 83 57 52 42 52 33 44 20 39 24 43Z"/>
      <path fill="#ddeeff" d="M28 57L42 52 57 52 67 65 53 57 41 65 47 56Z"/>
      <path fill="#251f6f" d="M17 60L14 37 39 86 44 87 50 104ZM57 63L82 91 106 111 82 101Z"/>
      <path d="M-40 75L-55 103-25 77M7 17L22 35M23 67L48 109M-75 73L-61 60-55 59" stroke="#c8f5ff" fill="none" stroke-width="1.2"/>
    </g>
    <g id="au-fir">
      <path fill="#101844" d="M-2 0L-1-55 2-55 4 0Z"/>
      <path fill="#122752" d="M0-74L10-50 7-51 16-36 10-38 20-20 12-21 23-6 5-10 0-8-19-6-12-19-22-16-13-36-16-35-6-53-11-50Z"/>
      <path fill="#2c4c8b" d="M0-74L1-55 6-47-1-50 0-43-11-39-4-53-11-50ZM0-38L-3-30 4-25-10-27-3-17-18-17-11-35ZM-8-16L-1-13 10-12-18-7Z"/>
      <path d="M0-74L9-53 0-58-7-54ZM-4-49L-6-44 0-47 12-41 3-42 7-40-6-41-15-36ZM-9-34L-2-37 3-34-4-32-13-27ZM6-33L15-26 7-29ZM-13-23L0-26-4-22 2-22-15-17-22-16ZM11-20L20-10 9-14 1-13-6-14 6-17Z" fill="url(#au-snow)"/>
      <path d="M1-73L-8-54M-14-37L-4-43M-20-17L-8-23" stroke="#c6ffff" stroke-width="1.3"/>
    </g>
    <g id="au-shard">
      <path d="M0 0L-9-31-4-61 6-52 10-25Z" fill="url(#au-ice)" stroke="#bbffff" stroke-width="1.1"/>
      <path d="M0 0L-4-61 5-51 9-23Z" fill="#2836a6" opacity=".65"/>
      <path d="M-9-31L-4-61-2-28ZM-4-61L6-52 9-28Z" fill="#d1faff"/>
    </g>
    <g id="au-lantern">
      <circle r="29" fill="url(#au-warm)"/>
      <path fill="#271a3d" d="M-2 2H2V30H-2ZM-8-5L0-12 8-5Z"/>
      <path d="M-6-5H6L4 6H-4Z" fill="url(#au-flare)" stroke="#87443e"/>
      <path d="M0-4V4" stroke="#fffece" stroke-width="3"/>
    </g>
    <g id="au-lodge">
      <path d="M-42-8V-43L-14-72 44-41V-7L2 3Z" fill="url(#au-timber)" stroke="#351e4e" stroke-width="2"/>
      <path d="M6-48L45-44V-9L6-3Z" fill="#222352"/>
      <path d="M-41-26H5M-40-19H6M-40-12H6M-38-33H5M-36-40H5" fill="none" stroke="#fcc479" stroke-opacity=".4"/>
      <path d="M23-69V-83H32V-63Z" fill="#764153" stroke="#372344" stroke-width="2"/>
      <path d="M19-81L20-87 34-86 36-82Z" fill="#ebf7ff"/>
      <path d="M-51-40L-17-81 23-77 53-39 8-36-19-69-41-39Z" fill="#522344"/>
      <path d="M-54-43L-21-86 22-80 56-45 8-42-20-78-45-44Z" fill="url(#au-snow)" stroke="#ebfeff" stroke-width="2"/>
      <path d="M-20-81L17-77 48-48 12-44Z" fill="#699bed"/>
      <path d="M-50-42L-48-35-46-42M12-44L14-36 16-44 19-37 22-45 36-46 40-38 43-45Z" fill="#c2faff"/>
      <circle cx="-19" cy="-34" r="49" fill="url(#au-warm)" opacity=".9"/>
      <path d="M-33-35H-22V-21H-33ZM-15-36H-1V-6H-15ZM13-33H23V-17H13ZM29-33H39V-17H29Z" fill="url(#au-flare)" stroke="#552045" stroke-width="2"/>
      <circle cx="-18" cy="-52" r="6" fill="#fffabb" stroke="#dd7132" stroke-width="2"/>
      <path d="M-18-57V-46M-23-52H-13M-28-35V-21M-33-28H-22M13-26H23M29-26H39M-15-26H-1" stroke="#963830" stroke-width="1.2"/>
      <path d="M-50-11L-20-8-15-5H0L48-13 53-4 3 4-48 1Z" fill="url(#au-snow)"/>
    </g>`
  // Structured light curtains: irregular slivers of colour share a continuous horizon.
  const lights=(tone,y,shift,peak)=>{
    const height=x=>Math.round(y-peak*Math.sin(x/70+shift)-17*Math.sin(x/35+shift*2)-5*Math.cos(x/12))
    const outline=series(51,i=>`${i?'L':'M'}${i*10-40} ${height(i*10-40)}`)
    return `<g class="au-${tone}">
      <path d="${outline}L500 -40H-40Z" fill="url(#au-${tone})" opacity=".62"/>
      ${series(119,i=>{
        const x=i*4-30,k=height(x),h=50+(i*29)%89
        return `<path d="M${x} ${k}l${i%3+2} ${height(x+3)-k} 30 -${h}h-2Z" fill="url(#au-${tone})" opacity=".${i*3%5+1}"/>`
      })}
      <path d="${outline}" stroke="url(#au-arc)" opacity=".79" fill="none" stroke-width="1.5"/>
    </g>`
  }
  const sky=`
    <rect width="420" height="305" fill="url(#au-sky)"/>
    <g opacity=".83">${lights('lilac',93,2.6,48)}</g>
    ${lights('mint',99,-1.3,58)}
    <g fill="#fff">${series(82,i=>`<circle cx="${(i*67+39)%423}" cy="${(i*i*3+49*i+5)%187}" r="${i%3===1?1:.55}" opacity=".${i*3%8+2}"/>`)}</g>
    <g stroke="#abefff" stroke-width=".8" opacity=".45" fill="none">
      <path d="M-23 26Q60 140 217 53T448 69"/><path d="M-48 53Q37 138 178 65T427 32" stroke-dasharray="1 5"/>
      <path d="M126 53L147 24 178 32 194 12 227 24 262 11" stroke="#d6ecff"/>
    </g>
    <g class="au-glints">
      ${[[126,53],[147,24],[178,32],[194,12],[227,24],[262,11],[33,80],[106,133],[305,95],[374,24],[394,89]].map(([x,y],i)=>use('star',x,y,i%3===0?.95:.46)).join('')}
    </g>
    <g transform="translate(67 62)">
      <circle r="66" fill="url(#au-halo)"/>
      <g class="au-orbit" fill="none" stroke="#fff6c6">
        <circle r="23" stroke-width=".9" stroke-dasharray="24 12"/>
        <circle r="29" stroke-width="1.6" stroke-dasharray=".8 4.25"/>
        <path d="M0-34L34 0 0 34-34 0Z" opacity=".7" stroke-width=".7"/>
      </g>
      <path fill="#fff4c3" d="M-17-17L0-6 17-17 6 0 17 17 0 5-17 17-6 0Z"/>
      <path fill="#fff" stroke="#ffffd8" d="M0-45Q2-8 8-5L39 0Q7 2 5 6L0 47-5 6Q-8 2-39 0L-8-5Q-3-8 0-45Z"/>
      <path d="M0-11L6 0 0 11-6 0Z" fill="#9ae6ff"/>
    </g>
    <g transform="translate(351 64)"><circle r="54" fill="url(#au-halo)" opacity=".6"/>
      <path d="M13-29A31 31 0 1 0 31 2A27 27 0 1 1 13-29Z" fill="#fffce2"/>
      ${use('star',11,-5,1.25)}${use('star',26,-21,.6)}
    </g>`
  const ridge=`
    <g opacity=".75">${use('mountain',38,155,1.3)}${use('mountain',175,122,1.68)}${use('mountain',270,151,1.35)}</g>
    ${use('mountain',382,102,1.84)}${use('mountain',73,129,1.61)}
    ${use('mountain',-5,202,1.3)}${use('mountain',234,224,.83)}
    <path fill="#2652a2" d="M0 208L63 247 106 261 165 266 243 285 332 234 420 201V354H0Z"/>
    <path fill="#6b93ea" d="M0 228L47 246 70 265 163 273 247 285 145 284 42 276Z"/>
    <path fill="#c5edff" d="M0 248L38 262 66 261 104 271 157 277 120 281 7 268Z"/>
    <g fill="#103269">${series(40,i=>`<path d="M${i*11-4} ${230+Math.round(53*Math.sin(i*.08))-i*7%11}l-7 29h13Z"/>`)}</g>
    <path d="M0 248Q65 271 161 299L258 299 343 267 420 245V341H0Z" fill="url(#au-ice)"/>
    <path d="M0 259L157 301 240 303 356 267 388 260 247 307 146 306Z" fill="#b5feff"/>
    <g opacity=".9">${series(10,i=>use('fir',i*15-6,291+2*i,(8+i*17%14)/30))}</g>
    ${use('fir',27,286,1.6)}${use('fir',3,282,1.13)}
    <path d="M-6 275Q58 268 112 296T259 315L413 280 429 365H0Z" fill="#192b66"/>
    <path d="M-9 273Q60 265 122 297L202 312 305 300 292 318 168 327 37 305-10 303Z" fill="url(#au-snow)"/>`
  const lake=`
    <path d="M0 341L175 309 285 316 420 320V620H0Z" fill="url(#au-lake)"/>
    <path d="M80 330L170 345 193 339 267 358 382 369 246 371 167 353Z" fill="#dafeff" opacity=".34"/>
    <path d="M120 311L262 333 427 307 342 379 208 386Z" fill="#5786e1" opacity=".47"/>
    <path d="M155 327L219 330 173 361 265 355 199 375 144 362Z" fill="#9bfcff" opacity=".4"/>
    <path d="M175 403Q191 439 273 458T347 569H121Q119 531 152 513T90 470Z" fill="url(#au-mint)" opacity=".51"/>
    <ellipse cx="104" cy="456" rx="104" ry="30" fill="url(#au-warm)" opacity=".46"/>
    <g stroke-linecap="round" class="au-ripples">
      ${series(66,i=>`<path d="M${(i*117)%416-14} ${336+(i*47)%242}h${5+(i*i*7)%53}" stroke="${i%3?'#91fdff':'#d4c9ff'}" opacity=".${i*11%6+1}" stroke-width="${i%3===0?2:1}"/>`)}
    </g>
    <path d="M-8 451L143 461 187 451 244 466 270 462 230 479 198 477 141 487M123 555L169 519 192 515 228 489 247 490M66 529L136 520 145 527 169 519M192 515L210 538 244 545 253 558" stroke="#96f5ff" stroke-width="1.2" fill="none" opacity=".77"/>
    <path d="M229 506L327 482 409 445 451 508 420 620H0V601L91 566Z" fill="url(#au-shadow)"/>`
  const falls=`
    <path d="M280 275L311 250 344 253 420 201V372L382 373 350 355 306 368 263 329Z" fill="url(#au-shadow)"/>
    <path d="M258 276L352 245 416 205 449 240 390 260 264 294Z" fill="url(#au-snow)"/>
    <path d="M318 267Q323 306 298 361L362 363Q353 296 371 251Z" fill="url(#au-flow)"/>
    <g fill="none" stroke="#c9fcff" stroke-width="1.55">
      ${series(9,i=>`<path d="M${320+i*6} ${266-i*2}Q${327+i*4} 308 ${301+i*7} 362" opacity=".${(i*23)%6+3}"/>`)}
    </g>
    <path fill="#defeff" d="M312 265L371 247 364 264 362 256 351 294 354 264 342 270 335 289 332 267 326 284 322 269Z"/>
    <path fill="#132668" d="M364 328L383 257 432 237V370L392 371 343 356Z"/>
    <path fill="url(#au-snow)" d="M375 313L387 267 428 249 429 270 406 282 382 322 392 284ZM369 324L406 304 421 310 429 344 391 339Z"/>
    <g transform="translate(374 356) rotate(12)">${use('shard',0,0,1.13)}${use('shard',-12,4,.63)}</g>
    ${use('fir',407,355,1.26)}${use('fir',398,234,.98)}${use('fir',378,246,.51)}
    <g fill="#dcffff">${series(12,i=>`<ellipse cx="${297+i*9}" cy="${358+i*9%7}" rx="${8+i%5}" ry="${4+i%6}"/>`)}</g>
    <ellipse cx="342" cy="364" rx="81" ry="12" fill="url(#au-halo)"/>
    <path d="M244 370Q289 359 336 372T438 371" stroke="#a4fcff" fill="none" stroke-width="2"/>
    ${use('star',350,280,1.43)}${use('star',298,347,.85)}`
  const town=`
    <path d="M0 294L74 330 110 374 175 400 160 421 97 446 0 464Z" fill="url(#au-shadow)"/>
    <path d="M0 311L43 359 106 361 154 398 200 411 137 421 110 441 28 456-1 441Z" fill="url(#au-snow)"/>
    ${use('fir',17,349,1.74)}${use('fir',128,391,1.14)}${use('fir',109,372,.93)}
    ${use('lodge',39,385,.67)}
    <path d="M109 359q-14-22 4-31T123 301" stroke="#c9eeff" stroke-width="6" opacity=".43" fill="none"/>
    ${use('lodge',81,420,.94)}
    <path d="M47 411L88 419 156 403 150 416 79 433 45 423Z" fill="#ecfcff"/>
    <path d="M85 418Q120 430 82 443T115 451" fill="none" stroke="#ffcf91" stroke-width="5"/>
    ${use('fir',6,413,1.39)}${use('fir',22,440,1.1)}${use('lantern',134,392,.85)}
    <path d="M0 399L55 456 37 499 0 528Z" fill="url(#au-ice)"/>
    ${use('fir',6,497,1.14)}${use('star',63,339,.86)}`
  const wolf=`<g class="au-wolf" transform="translate(242 452)" stroke-linejoin="round">
    <ellipse cx="73" cy="81" rx="124" ry="86" fill="url(#au-halo)" opacity=".77"/>
    <path d="M40 77L30 122 22 131 37 132 57 84ZM96 80L79 115 83 122 68 132H91L114 91Z" fill="url(#au-crest)" stroke="#568aca" stroke-width="1.6"/>
    <g class="au-tail">
      <path d="M108 67C150 79 146 26 185 14Q167 34 168 53L178 42Q172 72 155 77L166 76Q144 97 116 85Z" fill="url(#au-fur)" stroke="#d6fcff" stroke-width="1.5"/>
      <path d="M111 74Q145 69 160 44L152 60 166 49Q152 72 135 76L153 73Q134 85 110 82Z" fill="#648cf1"/>
      <path d="M127 75Q152 67 156 47" stroke="#bbfdff" fill="none" stroke-width="2"/>
    </g>
    <path d="M44 19L65 8 56 29Q69 44 74 39L71 47Q90 61 112 59L106 62Q139 64 128 96L124 91 127 100 122 97Q121 111 131 116L130 132 111 132Q109 127 121 124L105 111 96 89Q73 104 53 96L48 122 49 134H30Q29 130 38 127L38 88 25 79 30 78 19 61 26 63Q21 54 24 46L6 22 8 17 23 24Z" fill="url(#au-fur)" stroke="#b8fcff" stroke-width="1.5"/>
    <path fill="url(#au-crest)" d="M50 24L62 11 50 36 70 49 58 48Q76 61 84 58L78 62Q101 63 117 66L107 68 119 74Q98 72 91 80L88 77Q78 95 61 90L69 83 53 86 58 72 49 76Z"/>
    <path fill="#4f72c3" d="M104 78Q95 93 112 105L124 119 120 111 128 118 124 131H112Q111 126 121 124L104 112 96 90 87 95Q91 86 104 78M39 89L45 93 41 121 39 126Z"/>
    <path d="M20 37L27 36 50 14 70 4 60 24 55 34Q68 36 72 45L58 42 70 58 52 53 55 63 45 58Q44 74 49 82L38 77 41 90Q26 84 21 67L17 68Q20 49 14 39L3 23 8 17Z" fill="url(#au-fur)" stroke="#e0ffff" stroke-width="1.6"/>
    <path d="M34 20L39 1 46 20Z" fill="#9ad8ff" stroke="#dcffff" stroke-width="2"/>
    <path d="M17 39L5 25 20 31 7 20 2 15 5 9 23 17Q29 12 43 13L61 4 52 24 57 30 48 28 53 42 44 39 47 51 37 47 33 67 23 48Z" fill="#f6fffe"/>
    <path d="M14 33L3 21 9 16 20 27 25 27 21 32 14 31Z" fill="#203a86"/>
    <path d="M6 24L8 22 10 28ZM12 28L16 29 16 34Z" fill="#e6fff9"/>
    <path d="M5 8L12 12 4 17 1 13Z" fill="#141a50"/>
    <path d="M22 19L39 14 34 24 40 21 36 30 28 29Z" fill="#91ccfa"/>
    <path d="M22 20L28 22 33 19Q31 27 26 23Z" fill="#0a2465"/>
    <path d="M27 22L30 22" stroke="#35feff" stroke-width="1.5"/>
    <path d="M44 15L58 7 50 23 46 19 40 24Z" fill="#4a66bf"/>
    <path d="M45 17L52 13 48 19Z" fill="#e2a6fb"/>
    <path d="M44 28L57 35 45 33 62 50 46 44 38 58 37 43 31 38Z" fill="#93dfff"/>
    <path d="M28 52Q44 62 59 39L69 46 54 54 39 64Z" fill="#2537aa"/>
    <path d="M58 43Q53 56 36 58" fill="none" stroke="#ffdd87" stroke-width="2.5"/>
    <path d="M37 56L46 64 37 79 30 64Z" fill="#1c78b3" stroke="#ffe694" stroke-width="2"/>
    <path d="M37 59L42 64 37 73 33 64Z" fill="#7ffff4"/>
    ${use('star',37,64,1.1)}${use('star',108,65,.78)}${use('star',84,99,.7)}
  </g>`
  const shore=`
    <g transform="translate(392 562) rotate(9)">${use('shard',-18,8,.83)}${use('shard',2,0,1.62)}${use('shard',18,-4,1.2)}</g>
    <path d="M208 567L289 571 327 560 366 566 423 534 428 630H191L153 594Z" fill="url(#au-shadow)"/>
    <path d="M204 565L311 573 345 564 368 566 429 541V576L382 587 362 600 321 590 294 596 286 589 262 599 237 593 224 604Z" fill="url(#au-snow)"/>
    <ellipse cx="320" cy="584" rx="65" ry="7" fill="#29529b" opacity=".72"/>
    <path d="M212 578L259 590 256 599 243 597 251 610 208 629 133 615Z" fill="url(#au-ice)"/>
    <path d="M-10 513L72 555 110 555 139 582 202 590 243 620H0Z" fill="url(#au-ice)"/>
    <path d="M0 503L90 546 120 543 103 556 138 579 174 578 172 591 209 586 153 600 126 587 105 563 91 568 75 551 6 551Z" fill="#cfffff"/>
    ${use('fir',84,590,.92)}${use('fir',41,609,1.41)}${use('fir',-3,615,1.92)}
    ${use('lantern',131,537,1.36)}${use('lantern',176,556,1.4)}
    <path d="M96 555Q137 548 176 568T243 587" fill="none" stroke="#291e4a" stroke-width="2.4"/>
    <path d="M113 561L132 571 130 589 159 594 175 582 218 619H29Z" fill="#18265c" opacity=".83"/>
    <g transform="translate(60 648) rotate(-16)">${use('shard',48,0,.77)}${use('shard',0,0,1.33)}${use('shard',24,-5,1.75)}</g>
    <path d="M-10 603Q105 599 148 625L0 633Z" fill="url(#au-snow)"/>
    <path fill="url(#au-shade)" d="M0 405H420V620H0Z" opacity=".65"/>
    ${wolf}
    <g fill="none">
      <path d="M224 469Q202 438 242 422M231 467Q214 441 249 429" stroke="#85eeff" stroke-width="1.25" stroke-dasharray="7 3" opacity=".78"/>
    </g>
    <g class="au-glints">${use('star',243,423,.76)}${use('star',227,429,.93)}${use('star',212,455,1.23)}${use('star',392,459,.79)}${use('star',266,563,1.11)}</g>`
  const snow=`<g class="au-snow">${series(56,i=>`<circle cx="${(i*113+11)%445-15}" cy="${(i*67+7)%710-95}" r="${i%3===0?1.75:1.15}" opacity=".${i%7+2}" fill="#fff"/>`)}
    ${use('flake',60,172,.8)}${use('flake',37,505,.55)}${use('flake',275,270,.73)}${use('flake',357,403,.5)}
  </g>`
  const defs=`<defs>${colorDefs}${shapes}</defs>`
  const map=svg('chart',620,defs+sky+ridge+lake+falls+town+shore+snow)

  // Rings of glacial crystal catch the colour of each opponent.
  const arena=svg('arena',246,defs+`
    <g transform="translate(0 31) scale(1 .49)">${sky}${ridge}${lake}${falls}${town}</g>
    <g fill="none" stroke="var(--au-tint)" stroke-width="1.3">
      <circle cx="210" cy="124" r="80" stroke-dasharray="12 6 1 3" opacity=".46"/>
      <circle cx="210" cy="124" r="74" opacity=".23"/>
      <g class="au-crown">${series(12,i=>`<path transform="rotate(${i*30} 210 124)" d="M210 39L213 54 210 60 207 54Z" fill="var(--au-tint)"/>`)}</g>
    </g>
    ${use('shard',401,193,1.62)}${use('shard',416,203,1.41)}
    ${use('shard',22,197,1.41)}${use('shard',-3,199,1.81)}
    <path d="M-20 207Q210 176 442 207V248H-20Z" fill="url(#au-ice)" stroke="#e9ffff" stroke-width="2"/>
    <ellipse cx="210" cy="226" rx="201" ry="27" stroke="var(--au-tint)" fill="#11245d" opacity=".58"/>
    <ellipse cx="210" cy="226" rx="192" ry="22" stroke="var(--au-tint)" fill="none" stroke-dasharray="14 7 2"/>
    <path d="M116 246L175 230 194 231 218 216 245 216 256 202M212 219L223 227 215 235 256 247M179 229L161 221 161 197" stroke="#99dbff" fill="none"/>
    ${snow}`)
  const volley=svg('strike',246,`
    <g class="au-icebow">
      <path d="M74 165Q162 100 334 151" fill="none" stroke="#5c6fff" stroke-width="23" opacity=".5"/>
      <path d="M74 165Q162 100 334 151" fill="none" stroke="#53fff2" stroke-width="8"/>
      <path d="M74 165Q162 100 334 151" fill="none" stroke="#fff" stroke-width="3.3"/>
    </g>
    <g class="au-spear">
      <path d="M-98 0L-32-7-50-16 18 0-50 16-32 7Z" fill="url(#au-flash)"/>
      <path d="M-42 0L-19-6 17 0-19 6Z" fill="#fff"/>
      <path d="M-38 0L-22-4 2 0-22 4Z" fill="#36ffff"/>
    </g>
    <g transform="translate(330 147)">
      <g class="au-impact">
        <circle r="83" fill="url(#au-halo)"/>
        <circle r="35" fill="none" stroke="#a5fff6" stroke-width="2.5"/>
        ${series(8,i=>`<path transform="rotate(${i*45})" d="M0 5L5 31 0 69-5 31Z" fill="#e5ffff"/>`)}
      </g>
      <g class="au-nova">
        ${use('flake',0,0,5)}
        ${series(6,i=>`<g transform="rotate(${i*60+30})">${use('shard',0,-22,.77)}${use('star',0,-79,1.61)}</g>`)}
      </g>
    </g>`)
  window.Aurora=Object.freeze({map:()=>map,scene:()=>arena+volley})
})()
