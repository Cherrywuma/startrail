/* Original animated sprites. All paint servers are private to one SVG instance. */
(() => {
  'use strict';
  let instance = 0;
  const ink = '#090d24';
  const p = (d, fill, edge, w = 2) =>
    '<path d="' + d + '" fill="' + fill + '"' +
    (edge ? ' stroke="' + edge + '" stroke-width="' + w + '"' : '') + '/>';
  const line = (d, edge, w = 1.5) => p(d, 'none', edge, w);
  const g = (name, svg) => '<g class="sf-' + name + '">' + svg + '</g>';
  const at = (transform, svg) => '<g transform="' + transform + '">' + svg + '</g>';
  const glow = (x, y, r, color = '@glow') =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>';
  function star(x, y, r, color = '#fff') {
    return at('translate(' + x + ' ' + y + ') scale(' + r / 10 + ')',
      p('M0-12Q1-1 8 0Q1 1 0 12Q-1 1-8 0Q-1-1 0-12', color));
  }
  function gem(x, y, r, color = '@light') {
    return at('translate(' + x + ' ' + y + ') scale(' + r / 10 + ')',
      p('M0-14L9 0L0 14L-9 0Z', color, ink, 1.2) +
      p('M0-14L-9 0L-2 3Z', '#fff') + p('M-2 3L0 14L9 0Z', '#13113069'));
  }
  function gradient(name, palette) {
    const colors = palette.split(' ');
    const halo = name.startsWith('glow');
    if (halo) return '<radialGradient id="~' + name + '">' +
      '<stop stop-color="#' + colors[0] + '" stop-opacity=".95"/>' +
      '<stop offset=".38" stop-color="#' + colors[1] + '" stop-opacity=".5"/>' +
      '<stop offset="1" stop-color="#' + colors[1] + '" stop-opacity="0"/></radialGradient>';
    const vertical = name.startsWith('v');
    return '<linearGradient id="~' + name + '" x1="25%" x2="' + (vertical ? 25 : 64) +
      '%" y1="0%" y2="100%">' +
      colors.map((c, i) => '<stop offset="' + i / (colors.length - 1) +
        '" stop-color="#' + c + '"/>').join('') + '</linearGradient>';
  }
  const shared = {
    gold: 'fffbd2 ffdd86 b66522 ffe6a1 683519',
    rim: 'ffffea f3ce69 b56825 542e29',
    steel: 'f7ffff b7d5ee 6276a2 1c2849',
    black: '485982 171e3e 0a0d24 202341',
    vHair: 'ffffff e4f3ff abc8ec 53699f',
    skin: 'fff1d8 ffc79d c96d50',
    glowSun: 'fffbe4 ff991c'
  };
  const uniforms = [
    { cloak:'47f1ff 119ae8 2954b8 161d68 100f39', cloth:'13408b 0d183c 090c24',
      armor:'85c9ed 38509a 182653 080e29', light:'ffffff 86fcff 04bdfc 0953ff',
      glow:'deffff 00bfff', accent:'65f6ff 00a8ff' },
    { cloak:'fff092 ff7e2d e0212e 85113b 380f2c', cloth:'861b39 381029 100b21',
      armor:'fff4bc be832e 763a35 2e1432', light:'ffffff ffe682 ff9a21 ff3211',
      glow:'fffcee ff7224', accent:'ffe283 ff5833' },
    { cloak:'ffffff d4dfff aa7bff 6538b4 402360', cloth:'7550be 39185e 1d0f37',
      armor:'ffffff dddfff 9e97ee 4b427f', light:'ffffff f5aaff c365ff 6621fd',
      glow:'fbeaff ad44ff', accent:'ffffff f792ff' }
  ];

  function sword() {
    // Blade, fuller, swept hilt, pommel. The hand stays on the rotation pivot.
    return g('sword',
      p('M180 108L222 38L249 10L239 48L196 120Z', '@glow') +
      p('M171 112L179 92L184 92L223 33L245 13L237 45L200 103L202 109L185 122Z',
        '@light', '#c8ffff', 1.4) +
      p('M180 113L236 33L245 13L224 35Z', '#fff') +
      p('M185 115L237 42L245 13L233 43L178 116Z', '@accent') +
      p('M197 102L237 45L202 109L185 119Z', '#fff') +
      p('M172 113L131 171L136 175L179 119Z', '@black', '@gold', 2.4) +
      line('M148 148L151 156M144 154L147 162M139 160L143 167', '@gold', 2) +
      gem(133, 173, 6, '@gold') +
      p('M151 87L168 103L178 105L192 94L187 111L207 118L217 114L204 129L182 124L166 128L166 116L157 110Z',
        '@gold', ink, 1.6) +
      p('M154 95L170 109L184 103L180 116L211 122L183 121L170 126L170 117Z', '@armor') +
      line('M151 87L168 103L178 105L192 94M187 111L207 118L217 114', '#fff6bb') +
      gem(176, 115, 8) + g('glint', glow(176, 115, 17) + star(176, 115, 8) +
        glow(229, 40, 23) + star(229, 40, 11)));
  }

  function knight() {
    const cape = g('cape',
      p('M119 85C69 89 55 131 12 108Q16 135 46 139Q21 146 7 129Q4 188 32 195L24 210Q58 214 87 195L74 206Q109 203 134 157Z', '@cloak', ink) +
      p('M9 144Q18 176 40 172Q73 168 105 115Q50 151 9 144M41 205Q46 188 92 158Q71 199 41 205M14 112Q51 139 89 105Q54 148 14 112', '@cloth') +
      p('M16 117Q34 135 62 125L92 106Q43 150 16 117M8 133Q17 169 57 144Q26 157 8 133', '@accent') +
      line('M10 149Q24 185 52 167Q22 194 12 163M30 202Q56 206 80 187', '@gold', 2));
    const legs =
      p('M114 148L132 163L101 194L82 200L61 232L74 237L77 244L32 244L32 234L42 229L53 193L49 185L67 184L86 163Z', '@black', ink, 3) +
      p('M53 188L77 184L89 194L77 204L65 226L44 230L56 202Z', '@armor', ink) +
      p('M58 188L80 192L69 198L55 219Z', '@steel') +
      line('M51 185L62 195L82 202M46 224L65 222L65 227M33 240H73', '@gold', 2.6) +
      p('M107 148L137 141Q159 147 175 167L177 184L173 195L181 226L199 234L204 244L152 244L151 227L144 192L134 183L107 175L92 160Z', '@black', ink, 3) +
      p('M111 158L139 151Q146 152 169 166L142 169L134 179L123 169Z', '@armor') +
      p('M100 138L125 139L118 161L84 186L67 184L90 158Z', '@armor', ink) +
      p('M101 148L121 142L112 157L78 178Z', '@cloth') +
      line('M71 182L86 182L118 159M92 156L106 157L115 152', '@gold', 2) +
      p('M140 172L169 161L183 174L174 194L184 225L155 232L144 203Z', '@armor', ink, 2.5) +
      p('M143 174L167 165L172 178L161 192Z', '@steel') +
      p('M146 187L159 195L158 207L173 228L154 225Z', '@black') +
      p('M166 191L177 183L171 200L179 222L166 212Z', '@steel') +
      line('M142 175L166 163L182 173M146 186L161 196L178 182M154 228L183 222M154 240H201', '@gold', 2.4) +
      gem(161, 185, 4) +
      p('M179 229L196 234L200 239H184L170 236Z', '@steel');
    const scarf = g('scarf',
      p('M129 96C86 98 67 58 14 65L31 56L18 41C69 39 83 82 126 81Z', '@cloak', ink, 1.6) +
      p('M21 43Q56 38 88 72Q56 49 31 56Z', '@accent') +
      p('M121 91C70 102 58 68 7 86Q32 89 23 98C68 83 73 123 121 91Z', '@cloak', ink, 1.5) +
      line('M32 62Q54 59 87 81M12 86Q40 79 71 94', '@gold'));
    const armor =
      p('M132 90L153 93L173 125L157 144L120 132Z', '@armor', ink) +
      p('M94 95L131 83L151 99L142 141L106 151L84 129Z', '@armor', ink, 3) +
      p('M108 95L134 93L150 101L145 118L124 116Z', '@steel') +
      p('M130 95L140 100L145 117L131 113Z', '@armor') +
      line('M112 118L143 125M108 125L141 132M110 133L135 139', '@gold', 2) +
      p('M101 133L142 141L141 152L97 144Z', '#592938', ink) +
      line('M101 134L140 142M98 144L140 152', '@rim', 2) +
      gem(117, 143, 8, '@gold') + gem(117, 143, 4) +
      p('M99 137Q93 163 55 168L87 168L69 178Q102 177 112 142Z', '@cloak', ink) +
      line('M99 144Q93 160 80 163', '@accent') +
      p('M88 99L109 94L122 110L128 125L149 131L151 149L116 151Q101 141 88 109Z', '@black', ink, 2.5) +
      p('M73 114L88 92L109 87L129 99L114 108L111 122L96 119L84 126Z', '@armor', ink) +
      p('M77 112L94 95L109 92L123 98L102 99Z', '@steel') +
      p('M88 117L105 111L112 101L98 105Z', '@cloth') +
      line('M75 114L90 94L109 89L127 99M84 123L94 117L110 120L115 106', '@gold', 2.6) +
      gem(99, 109, 5) +
      p('M112 119L126 117L135 127L151 125L157 145L129 152L111 144L105 131Z', '@armor', ink) +
      p('M112 121L127 128L148 128L141 136L117 135Z', '@steel') +
      line('M106 130L115 143L130 149L152 144M135 128L146 148M143 125L154 145', '@gold', 2.3);
    const head =
      p('M105 63L136 39L157 48L155 64L159 72L154 74L150 86L138 86L130 98L108 88L115 72Z', '@skin', ink) +
      p('M128 74L139 85L150 86L138 87L128 95L115 80Z', '#a0514d') +
      p('M136 58L155 52L146 67L125 78Z', '#e38865') +
      p('M140 61L153 63L149 69L142 68Z', 'white') +
      p('M145 61L151 63L149 68L146 68Z', '@accent', '#131a3b', 1) +
      line('M138 60L151 63L154 61M148 79L153 78', '#512538', 1.5) +
      g('hair',
        p('M154 60L150 47L137 64L138 57L126 78L120 70L115 85L102 76L89 79L96 70L79 63L90 60L73 45L93 47L79 31L104 37L98 20L111 27Q121 31 127 30L128 14L138 28L152 22L151 31L166 32L158 38L169 49L160 49L163 63Z', '@vHair', ink, 1.8) +
        p('M150 38L148 50L136 64L142 48L124 66L128 55L108 61L120 50L89 48L119 43L103 28L131 43Z', '#fff') +
        p('M113 52L98 58L117 66L110 60L130 54L109 75L96 66L86 63L97 61L83 50L106 55Z', '#6383b5') +
        p('M131 70L127 79L121 70L134 57L127 70L143 48Z', '#6680aa') +
        line('M104 37L127 42M130 18L132 30L145 36M153 35L166 34M81 46L108 50', 'white', 2)) +
      p('M121 72Q107 59 113 73L121 79Z', '@skin', '#583042', 1) +
      gem(118, 79, 3, '@gold') +
      p('M103 78Q119 89 148 86L139 103L107 94L95 88Z', '@cloak', ink, 2) +
      line('M103 80Q121 91 147 87M120 93L138 97', '@accent', 2);
    const glove =
      p('M147 132L151 122L159 119L166 122L171 130L166 138L162 142L150 143Z', '@black', ink) +
      p('M150 128L156 120L165 123L159 128L156 139Z', '@steel') +
      line('M160 126L169 130M158 131L166 135M157 136L163 139', '@gold', 2);
    return cape + legs + g('breathe', scarf + armor + head + sword() + glove);
  }

  function icicle(x, y, s, rotate) {
    return at('translate(' + x + ' ' + y + ') rotate(' + rotate + ') scale(' + s + ')',
      p('M0-19L8-2L5 10L-1 16L-7 5L-6-5Z', '@light', '#c4faff', 1.2) +
      p('M0-19L2-1L-1 16L8-2Z', '@scale') + p('M0-19L-3-1L-7 5L-6-5Z', 'white'));
  }

  function drake() {
    const wing =
      p('M117 126Q114 85 146 24L176 8L162 37L228 23Q198 60 221 82L239 97Q201 81 183 101L181 118Q158 106 144 143Z', '@scale', ink, 2.5) +
      p('M135 99L153 45L213 30Q190 66 210 79Q175 75 173 103Q152 101 138 127Z', '@wing') +
      p('M156 40L207 30Q183 49 183 79Z M153 45L179 82Q168 90 168 100Z M150 48L162 97L139 113Z', '@light') +
      p('M154 43L219 85L201 70Z M151 44L178 108L173 75Z M152 44L147 117L156 98Z', '@scale') +
      p('M117 123L130 71L146 24L176 8L151 41L149 59Z M152 43L174 28L236 14L217 34L184 44Z M199 70L218 72L243 98L215 83Z M161 89L183 100L183 120Z', '@light', '#a8edff', 1) +
      p('M147 25L132 69L151 41L176 8Z M151 42L202 34L236 14L183 34Z', '#fff') +
      line('M152 43L195 62L219 85M153 47L173 78L180 112M138 89L150 45', '#94ffff', 1.8);
    const tail = g('tail',
      p('M139 128Q182 103 209 145Q226 166 235 138Q249 186 214 184Q191 183 173 163L143 171Z', '@scale', ink, 2.5) +
      p('M180 136Q211 156 224 173L212 151L193 126Z', '@wing') +
      p('M188 152Q234 194 235 145Q249 211 188 152', '@light') +
      p('M220 161L224 128L231 137L242 107L247 149L235 141Z', '@light', '#93efff', 1) +
      icicle(187,122,.85,51) + icicle(204,134,.72,63) + icicle(239,139,.6,12));
    const legs =
      p('M106 140Q112 165 104 179L117 195L123 184L122 201L100 207L107 198L86 181L85 162Z M153 157L170 189L185 185L179 196L160 212L166 195L146 170Z', '@scale', ink) +
      p('M166 143Q145 148 146 168L171 193L147 213L138 208L124 220L137 217L131 228L149 221L154 228L184 203L192 184L175 166L183 146Z', '@scale', ink) +
      p('M155 153L171 148L162 166L182 188L154 173Z M186 186L185 195L157 217L160 207Z', '@wing') +
      p('M127 220L138 208L146 212Z M134 226L146 214L151 219Z M154 228L156 218L165 219Z', '#faffff') +
      p('M122 143L105 156L126 174L114 196L95 211L78 209L70 220L80 199L73 186L90 189L103 182L88 164L84 142Z', '@scale', ink, 2.4) +
      p('M99 163L118 173L96 196L79 199L86 192L109 181Z', '@wing') +
      p('M78 200L63 213L65 199L76 191L68 185L53 197L58 183L70 176L85 193L101 193L76 218Z', '@scale', ink, 2) +
      p('M53 197L58 183L65 180Z M63 213L65 199L73 196Z M76 218L82 203L89 206Z', '#fff') +
      icicle(118,165, .86, 84) + icicle(117,179,.57,91);
    const torso =
      p('M51 111Q89 76 114 116L142 115L165 110L193 131L199 151L180 160L163 151L152 176L118 173L102 159L89 150L80 124L68 120Z', '@scale', ink, 2.6) +
      p('M55 119Q77 93 87 113Q115 154 153 164L147 175L117 175L94 155L79 126Z', '@wing') +
      line('M84 132L100 125M91 145L108 136M101 158L118 147M114 168L127 155M130 173L138 160', '#2465a1', 2.5) +
      p('M89 99L96 84L104 102L115 96L112 108L133 86L125 115L159 95L150 120L180 100L171 133L196 120L182 145L157 141L145 148L117 133Z', '@scale', ink) +
      p('M104 112L132 86L114 120Z M119 120L159 95L139 123L166 112L145 141Z M157 134L180 100L171 133L196 120L178 145Z', '@light') +
      p('M114 120L133 86L127 110Z M141 128L159 95L154 115Z M170 132L180 100L175 129Z', '#fff') +
      line('M89 102L98 110L98 122L109 120L120 132L126 128L138 144L150 143L158 151', '#55e2ff', 1.6);
    const head =
      p('M16 126L33 121L51 100L76 99L65 133L36 158L20 150L37 145L47 131L26 140Z', '#171742', ink, 3) +
      p('M17 150L36 145L58 123L70 129L39 161L32 162Z', '@scale', ink) +
      p('M24 146L23 133L32 141L38 134L41 142L50 132L52 137L34 154Z', '@light') +
      p('M15 127L28 114L43 92L53 91L86 65L81 84L111 66L95 97L104 98L82 117L86 128L54 124L27 134L10 135Z', '@scale', ink, 2.6) +
      p('M9 124L32 113L43 92L67 90L104 64L75 97L54 100L46 114L12 132Z', '@wing') +
      p('M11 128L14 119L39 109L49 94L72 89L78 95L51 101L41 116L23 118Z', '@light') +
      p('M20 123L33 119L28 125Z M41 103L69 94L61 108L48 111Z', ink) +
      p('M47 104L63 99L57 106L49 108Z', '#edff75') +
      p('M53 101L56 102L53 107Z', '#0b0c28') +
      p('M16 134L28 130L21 145Z M28 130L34 128L30 137Z M37 126L45 124L39 134Z M46 124L53 120L47 132Z', '#fff') +
      p('M51 94L61 79L93 51L78 85L116 59L95 94L73 101L98 101L75 116L80 127L54 121L81 104L66 104L80 90Z', '@light', '#9cf4ff', 1) +
      p('M52 94L93 51L67 89Z M77 95L116 59L95 86Z M65 115L97 101L78 113Z', '#fff') +
      p('M69 93L93 51L78 85Z M82 99L114 62L95 94Z M65 118L95 104L77 120Z', '@scale') +
      g('glint', glow(52,104,12, '@glowSun') + glow(88,69,21) + star(88,69,9));
    return g('float', icicle(49,221,.55,-31) + icicle(204,204,.6,30) + icicle(224,184,.24,45)) +
      g('hover', tail + g('wing', at('translate(-41 20) scale(.82 .83)', wing)) +
        legs + g('wing', at('translate(0 11)', wing)) + torso + head) +
      g('glint', star(86,55,7) + star(205,62,6) + star(136,232,4));
  }

  function mage() {
    const sigil = g('halo',
      '<circle cx="135" cy="93" r="80" fill="#7332e424" stroke="#c376ff" stroke-width="1.8" stroke-dasharray="64 3 7 11"/>' +
      '<circle cx="135" cy="93" r="74" fill="none" stroke="#ca8cff" stroke-width="1.2"/>' +
      Array.from({length:12}, (_,i) => at('rotate(' + (30*i) + ' 135 93)',
        p('M119 22L135 7L151 22L135 16Z', '@gold') +
        p('M126 21L135 26L144 21L135 35Z', '@light'))).join(''));
    const robe =
      p('M116 89Q100 121 99 158L84 180L90 168L57 198L67 193L41 221Q100 209 129 182L132 212L125 204L119 235L105 245Q174 231 195 197L192 216Q215 205 209 184L245 206L227 166L232 170Q184 106 168 90Z', '@cloth', ink, 2.5) +
      p('M104 136Q103 179 64 211L99 193L103 184L107 190L126 165L111 198L149 159L157 211L139 232Q185 211 185 145L172 118Z', '@black') +
      p('M193 137L244 206L215 182L223 196L199 176L200 194L190 178L172 131Z', '@cloak') +
      line('M235 190L193 157L191 174L180 169M117 240Q177 212 164 128M54 215Q105 197 118 148', '@rim', 2.5) +
      p('M90 186L116 155L112 179L135 147L119 190L125 182L120 204L149 169L136 213L148 206L155 158L167 186L175 157L184 177Q178 201 169 218Q214 189 165 113L120 116Z', '@cloak', ink) +
      p('M114 159L125 116L136 144L161 116Q169 146 173 173L161 154L141 202L147 149L111 179Z', '@black') +
      line('M119 132L132 144L147 124L144 147L152 149L135 177L140 155L128 165', '@gold', 2.4) +
      gem(133,138,8) +
      p('M70 211L100 188L99 202L110 187L102 208L113 200L100 226L101 216L77 232L83 220L66 227L93 201Z M143 224L162 190L154 227L151 217L132 236Z M209 195L230 219L219 198L244 211L226 194L209 182Z', '@light');
    const hood =
      p('M99 84Q102 34 149 22L145 31Q182 23 198 70L176 60L190 95L160 116L123 123L104 103L92 108Z', '@cloak', ink, 3) +
      p('M105 66L117 40L148 22L132 43L152 33L135 50L167 42L158 57L132 86L103 88Z', '@cloth') +
      p('M101 88L117 58L144 61L156 79L142 108L115 111Z', '#070419', '@gold', 3.5) +
      p('M110 74L120 82L141 72L133 90L121 100L112 91Z', '@cloth') +
      p('M108 76L120 83L115 85Z M124 84L143 74L131 85Z', '#fff') +
      p('M92 78L105 51L115 54L147 42L141 53L160 49L151 60L166 75L139 67L118 61Z', '@gold', ink, 1.4) +
      p('M101 67L116 47L125 55L150 50L143 59L156 68L119 59Z', '@black') +
      gem(118,54,9,'@gold') + gem(118,54,6) +
      p('M146 45Q187 38 197 72L178 60L185 85L173 75L163 87L166 64Z', '@cloak') +
      g('glint', glow(122,81,21) + star(133,80,6) + glow(117,54,12));
    const arms =
      p('M105 94L70 115L56 109L38 119L39 137L56 136L59 160L80 142L59 176L93 154L108 128L114 113Z', '@cloth', ink) +
      p('M75 115L94 100L107 114L73 136Z', '@cloak') +
      line('M61 113L72 131L61 151M73 116L86 135L76 144', '@gold', 2.5) +
      p('M87 86L115 99L126 107L153 92L194 79L185 99L202 121L195 137L208 165L177 148L154 126L132 136L100 119Z', '@cloth', ink, 2.4) +
      p('M86 84L122 103L152 96L198 77L181 102L197 110L163 115L130 129L104 116Z', '@cloak', ink) +
      p('M88 85L116 108L123 120L127 106L165 94L154 110L181 96L129 125L103 114Z', '@black') +
      line('M88 85L120 104L150 98L197 78L162 110L126 129L103 116Z', '@gold', 2.5) +
      gem(125,115,11,'@gold') + gem(125,115,7) +
      p('M181 110L207 126L206 151L224 177L196 167L205 177L156 155L153 132Z', '@cloak', ink, 2.6) +
      p('M179 126L201 133L195 150L215 169L170 150Z', '@black') +
      p('M155 132L180 121L193 156L158 159Z', '@black', '@gold', 2.5) +
      p('M173 136L157 128L146 128L136 120L137 130L141 134L130 132L116 123L120 135L129 144L144 150L163 149L177 154Z', '@steel', ink) +
      line('M142 135L153 136L163 143M137 141L150 144M156 129L160 137', ink, 2) +
      gem(168,143,4);
    const staff = g('claw',
      p('M33 66L46 69L55 202L49 221L42 205Z', '@black', '@gold', 2.4) +
      line('M40 70L49 197', '@light', 2.5) +
      p('M12 25L26 40L18 44L28 59L43 65L59 53L54 35L66 25L73 54L49 80L42 102L29 77L8 60Z', '@gold', ink) +
      p('M11 40L24 62L42 70L67 42L63 60L40 82L24 70Z', '@cloth') +
      p('M46 20L54 43L40 61L24 43L36 13L37 32Z', '@light', '#f3ffff', 1.5) +
      gem(40,43,12) + gem(41,74,5) +
      g('flare', glow(39,42,39) + star(39,42,17) + star(23,33,6)) +
      p('M53 110L41 106L32 112L34 128L47 132L59 121Z', '@steel', ink) +
      line('M33 115L46 118M34 121L45 124M41 107L48 116', ink, 2));
    return sigil + g('hover', robe + hood + arms + staff) +
      g('float', gem(207,103,8) + gem(78,55,5) + gem(104,226,6) + gem(231,164,4)) +
      g('glint', glow(207,103,19) + star(207,103,8) + star(183,32,8) + star(97,212,8));
  }

  function golem() {
    // The fingers and leg plates share the same chiselled basalt facets.
    function block(x, y, sx, sy, a = 0) {
      return at('translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + sx + ' ' + sy + ')',
        p('M-18-10L-9-20L13-17L20-4L16 15L3 20L-15 15L-20 4Z', '@rock', ink, 2.4) +
        p('M-18-10L-7-19L13-17L2-11L0-4L-9 1Z', '@stone') +
        p('M-9 1L0-4L13-17L19-5L17 7L6 12L-6 8Z', '@slate') +
        p('M-14 14L-8 9L4 16L16 11L15 15L2 20Z', '@black'));
    }
    const leg =
      block(-4,5,.96,1.1,-29) + block(-13,26,1.08,1.14,-25) +
      p('M-39 28L-22 19L4 28L3 62L-52 62L-55 43Z', '@rock', ink, 3) +
      p('M-53 42L-24 26L-9 32L-18 45L-46 48Z', '@stone') +
      p('M-50 51L-41 44L-32 49L-28 42L-15 42L-13 37L-4 36L-1 54L-26 57L-49 57Z', '@slate') +
      line('M-40 48L-38 60M-23 47L-22 60M-10 42L-8 58', ink, 3) +
      line('M-29 9L-17 15L-7 13L-12 24L0 31L-8 32', '@light', 3);
    const legs =
      p('M88 132L176 126L187 172L159 191L89 179L65 158Z', '@rock', ink, 3) +
      at('translate(91 178)', leg) + at('translate(160 180) scale(-1 1)', leg) +
      block(118,159,1.14,.85,12) + block(152,158,1.05,.9,-20);
    const fist =
      block(0,0,1.47,1.15,25) +
      p('M-29-7L-20-19L1-8L18-20L29-8L19 23L-23 23Z', '@rock', ink, 2.5) +
      line('M-29-9L-6-2L10-11L5-3L22 1L25 8', '@light', 3) +
      block(-23,7,.51,.87,14) +
      Array.from({length:3}, (_,i)=>block(-11 + i * 16,16-i * 2,.46,.67,-9)).join('');
    const shoulder =
      p('M154 54L181 29L192 41L217 38L216 59L242 78L231 91L236 112L195 116L166 94Z', '@slate', ink, 3) +
      p('M159 54L181 29L192 41L217 38L207 59L191 62L177 85Z', '@stone') +
      p('M175 70L190 46L201 43L184 57L198 64L219 62L241 78L219 80L197 73Z', '@rock') +
      p('M188 92L207 73L229 77L209 86L207 106Z', '@stone') +
      line('M166 60L182 72L195 69L189 78L201 94L213 91L226 106M192 42L205 55L202 63', '@light', 3.2);
    const body =
      p('M56 70L99 47L160 42L190 92L174 129L154 147L106 152L72 135Z', '@rock', ink, 3) +
      p('M69 78L94 62L164 58L180 86L149 131L133 138L107 137L76 121Z', '@light') +
      p('M74 57L102 87L136 76L161 45L180 53L193 91L154 112L127 128L99 122L55 104L42 81Z', '@slate', ink, 3) +
      p('M49 85L78 86L80 100L102 112L101 122L58 105Z M121 93L148 66L168 69L164 89L137 95L124 106Z', '@stone') +
      p('M121 113L150 92L169 93L182 71L193 91L158 118L126 128Z', '@rock') +
      line('M52 87L75 93L85 109L103 110M113 113L131 94L158 86L153 79L170 78L177 63M112 129L134 127L142 135L154 121', '@light', 3.3) +
      p('M92 104L107 97L130 111L109 139L87 116Z', '@rock', ink) +
      gem(107,116,13) + gem(107,116,7,'@rim') +
      g('glint', glow(107,116,30) + star(107,116,9));
    const head =
      p('M73 81L69 51L80 30L100 18L128 24L141 43L136 76L113 96L87 92Z', '@slate', ink, 3) +
      p('M69 51L80 30L100 18L126 24L109 34L91 36L85 50L100 59L116 54L109 68L80 69Z', '@stone') +
      p('M72 51L96 63L119 53L135 39L128 68L111 74L103 84L80 80Z', '#100e1d', ink) +
      p('M76 57L89 65L87 70L80 68Z M97 66L117 58L111 67L98 70Z', '@light') +
      p('M76 72L95 77L111 71L124 76L102 95L83 91Z', '@rock', ink) +
      p('M79 75L98 80L113 74L103 85L86 85Z', '@slate') +
      line('M95 22L89 34L95 39L93 54L100 39L107 33', '@light', 2.6) +
      g('flare', glow(101,66,23) + glow(82,65,17) + star(105,65,7));
    const arm =
      block(205,130,1.05,1.56,34) + block(212,155,1.8,1.3,12) +
      p('M173 129L203 116L213 127L232 125L249 148L235 162L209 151L194 164L176 160Z', '@slate', ink, 3) +
      p('M174 130L204 117L215 131L230 125L238 137L220 140L200 133L186 140L193 162L176 160Z', '@stone') +
      line('M181 148L199 136L215 146L227 139L225 149L241 158', '@light', 3) +
      at('translate(209 184) rotate(9) scale(1.22 1.15)', fist);
    const rocks = g('float', block(150,23,.32,.32,53) + block(24,74,.39,.34,20) +
      block(238,46,.28,.25,22) + block(44,192,.27,.34,30));
    return legs + rocks + g('breathe',
      at('translate(223 18) scale(-.8 .8)', shoulder) + block(62,113,.91,1.2,-25) +
      body + head + shoulder + arm +
      g('claw', at('translate(48 127) rotate(-25) scale(1.27 1.39)', fist))) +
      g('glint', star(54,36,6,'#ffdc6a') + star(239,114,6,'#ffdc6a') + glow(219,143,17));
  }

  function griffin() {
    const wing =
      p('M75 122Q93 80 135 62L175 18L173 38L215 14L211 29L243 15Q238 43 218 58L244 50L220 81L242 76Q229 90 216 93L228 95L215 106L233 108Q182 131 157 119L181 134L149 130L163 147L109 145Z', '@ember', ink, 2.5) +
      p('M110 111L135 64L175 18L163 48L215 14L196 42L243 15Q221 55 181 67L227 55L197 78L242 76Q202 107 164 100L208 114L153 113L171 128Z', '@plume') +
      p('M99 101L165 34L147 62L204 26L158 74Q189 67 230 31Q210 66 160 85L220 65L188 88L226 81L169 107Z', '@fire') +
      p('M130 103Q206 78 241 52L161 100L216 88Q188 112 151 111L180 120L109 134L131 108L100 114Z', '@ember') +
      p('M92 92L135 67L122 82L178 53L143 87L202 61Q178 90 138 104L184 93L156 114L120 118L110 128L87 121Z', '@plume', ink, 2) +
      p('M90 102L170 58L136 90L185 74L159 93L121 100L107 112L154 106L133 119L101 130Z', '@fire') +

      line('M144 60L171 32M175 60L230 26M145 107Q177 97 207 77M116 119L169 104', '#fff3a3', 2);

    const tail = g('tail',
      p('M168 138Q217 123 226 156Q241 204 252 153Q249 220 215 176Q203 139 175 153Z', '@coat', ink, 2) +
      p('M234 171Q218 164 222 141L231 149L224 122L237 134L244 109Q244 131 253 143Q258 166 234 171Z', '@fire', ink) +
      p('M235 169L230 150L239 156L239 134L249 145Q253 161 235 169Z', '@plume'));
    const paw =
      p('M0 0L33 0Q48 18 24 37L36 54L31 82L1 82L-7 79L-3 68L16 64L-2 44L-9 23Z', '@coat', ink, 3) +
      p('M9 4L28 0Q35 19 11 31L20 51L3 39L-3 24Z', '@rim') +
      p('M19 38L31 55L26 63L18 57L7 46Z', '@ember') +
      p('M21 61L29 68L31 81L-7 80L0 68L17 66Z', '@gold', ink, 1.6) +
      line('M2 71L-3 80M12 71L8 80M22 71L20 80', ink, 2.2);
    const body =
      p('M70 89Q95 79 143 119L189 126L207 148L193 184L167 177L118 165L87 186L58 160L56 126Z', '@coat', ink, 2.5) +
      p('M95 108L169 135L131 140L154 145L111 163L116 148L96 149L85 140Z', '@ember') +
      at('translate(176 153) scale(1 1.01)', paw);
    const leg =
      p('M0 0L18 12L24 36L15 30L19 55L8 45L-1 61L-6 48L-13 53L-11 27L-21 36L-19 5Z', '@vHair', ink, 2.5) +
      p('M-16 16L4 10L15 31L9 27L10 42L3 36L-6 48L-2 27L-13 29Z', '#fff') +
      p('M-10 47L9 43L14 71L11 84L-3 83L-9 75Z', '@gold', ink, 2.4) +
      line('M-8 55L9 51M-8 62L11 58M-7 69L10 65', '#81371f', 2) +
      p('M-6 71L11 75L18 84L14 91L4 90L-4 93L-16 88L-26 90L-24 80Z', '@rim', ink, 2) +
      p('M-26 81L-34 86L-35 96L-23 90L-15 85L-20 90L-17 99L-7 88L-4 85L-5 96L6 91L5 81Z', '@steel', ink, 2);
    const mane =
      p('M54 90L109 76L121 94L151 90L130 109L148 112L131 129L139 147L121 138L112 160L77 176L53 161L42 174L46 150L32 154Z', '@vHair', ink, 2.5) +
      p('M44 148L62 102L98 101L122 99L96 127L114 123L75 151L77 142L51 161L55 139Z', '#fff') +
      p('M63 134L95 105L84 122L123 102L109 119L124 118L99 136L111 134L82 156L87 136Z', '@steel') +
      p('M85 107L118 89L145 87L124 104L151 103L128 124L144 127L115 151L111 142L101 160L79 153L71 137Z', '@gold', ink, 2) +
      p('M82 119L106 104L132 97L110 110L140 107L117 125L130 128L115 137L101 127L94 138L81 133Z', '@ember') +
      gem(93,137,12,'@gold') + gem(93,137,8) + glow(93,137,17);
    const head =
      p('M26 85Q33 55 58 51L105 31L91 49L130 42L105 65L124 63L90 84L111 85L79 101L92 107L57 118L61 108L37 120L47 100L34 98Z', '@vHair', ink, 2.5) +
      p('M40 75L54 56L95 39L75 57L119 46L87 73L101 67L68 95L96 87L57 114L69 94L46 104Z', '#fff') +
      p('M27 83L52 77L56 89L40 105L21 114L37 96L25 96L13 112Q6 94 27 83Z', '@gold', ink, 2.5) +
      p('M13 109Q12 85 41 83L36 89L23 92Z', '@rim') +
      p('M22 100L40 91L52 88L48 95Z', '#781723') +
      p('M32 68L49 77L76 62L60 85L37 89Z', '#431526', ink, 1.5) +
      p('M40 75L51 79L64 73L54 84L45 83Z', '#ffe456') +
      line('M50 79L49 84', ink, 2) +
      p('M28 62L50 38L46 52L79 31L63 53L102 48L51 77Z', '@fire', ink) +
      p('M35 65L54 51L53 58L75 54L54 67L93 51L52 74Z', '@plume') +
      p('M51 96L88 76L64 99L70 91Z', '@steel') +
      g('glint', glow(52,80,13));
    return at('translate(-4 0)', tail) + at('translate(152 145) scale(.87 1.05)', paw) +
      g('wing', at('translate(8 -4) scale(.65 .88)', wing)) +
      body + at('translate(97 145)', leg) +
      g('breathe', g('flame', at('translate(0 4)', wing)) + g('claw', at('translate(68 126) rotate(23) scale(.83 .77)', leg)) +
        mane + head) + g('flare', glow(175,53,24) + star(175,53,8) + star(220,39,4) +
          glow(228,91,12) + star(208,91,5) + star(146,25,5));
  }

  function abyss() {
    const wing =
      p('M130 121L178 72L193 31L229 8L221 28Q246 53 236 84L248 129L232 119L228 151L198 119L165 136L166 156Z', '@deep', ink, 3) +
      p('M147 117L204 51L209 38Q231 42 226 71L244 119L219 100L223 139L198 112L165 127L163 145Z', '@wing') +
      p('M161 101L207 46L220 52L210 67L218 95L196 72L210 102L193 98L192 110L184 100L181 110Z', '@light') +
      p('M145 107L183 54L191 31L209 20L203 53L227 103L204 84L221 135L185 90L183 120L172 110L163 152L156 123Z', '@armor') +
      p('M158 111L188 60L194 45L198 62L193 66L206 102L185 80L174 106L179 84Z', '@deep') +
      p('M188 53L193 31L229 8L215 24L201 49L219 38L232 69L229 83L221 58L209 54L225 88L198 51Z', '@rim') +
      p('M193 31L229 8L215 24L197 38Z', '#fff5ad') +
      line('M159 101L185 60L193 38M200 58L213 81L205 79L213 110M226 74L238 107', '#e992ff', 1.6) +
      gem(198,44,7);
    const paw =
      p('M-18-20L15-27L33-10L40 17L20 13L17 25L-20 27L-32 6Z', '@deep', ink, 3) +
      p('M-26 13L-16-6L-4-9L5-16L19-11L26 0L11-2L1 2L-4-2Z', '@armor') +
      p('M-29 7L-22 7L-16 1L-9 10L-14 15L-17 28L-23 18L-22 14L-34 23Z M-5 6L4-1L9 7L3 14L0 28L-6 21Z M11 4L23 2L27 10L20 25L18 14Z', '@steel', ink, 2) +
      line('M-17-9L-4-15L3-13L8-19L24-15', '@light', 2);
    const haunches =
      p('M77 124L169 118L194 141L208 178L193 202L157 220L94 220L56 202L58 167Z', '@deep', ink, 3) +
      p('M63 161L105 154L90 192L61 193Z M149 150L186 146L199 173L177 200L152 196Z', '@armor') +
      at('translate(77 218) scale(.96 .94)', paw) + at('translate(169 218) scale(-1 .94)', paw);
    const body =
      p('M71 115L56 88L90 101L86 71L172 66L164 96L191 85L184 114L197 108L172 150L154 193L125 219L89 191L79 154L57 129Z', '@armor', ink, 3) +
      p('M68 111L100 135L129 145L159 133L184 108L175 144L150 185L125 213L96 188L73 142Z', '@deep') +
      p('M94 150L126 160L157 149L152 175L127 213L100 184Z', '@wing') +
      p('M84 148L123 166L161 144L148 167L124 177L98 166Z M98 177L124 185L155 170L147 182L125 194Z M108 194L127 201L142 192L126 211Z', '@armor', ink, 1.6) +
      line('M82 150L123 169L160 145M102 179L125 188L153 172M117 200L126 205L142 193', '@rim', 2.5) +
      p('M77 118L106 125L120 113L138 126L170 115L148 146L141 165L123 181L100 157L93 137Z', '@gold', ink, 2.5) +
      p('M90 126L116 138L125 128L140 137L157 123L142 145L124 171L106 157Z', '@deep') +
      gem(124,149,16) +
      g('glint', glow(124,148,28) + star(124,148,15));
    const claw =
      p('M155 116L187 95L214 97L202 109L228 115L220 124L238 135L226 144L235 162L219 178L201 182L185 168L174 144Z', '@armor', ink, 3) +
      p('M168 128L187 117L214 113L202 119L218 131L194 131L212 148L200 176L183 160Z', '@deep') +
      p('M173 115L194 81L194 103L216 88L206 106L234 111L215 120L199 112L177 133Z', '@gold', ink, 2) +
      p('M176 124L190 95L190 111L211 96L200 107L222 112L202 111L191 116Z', '@armor') +
      line('M187 124L205 119L213 127L223 129M209 144L219 146L224 155', '@light', 2.5) +
      at('translate(216 176) rotate(-20) scale(.92 1.13)', paw) +
      gem(199,114,7);
    const horns =
      p('M102 95L69 75L51 41L53 12L67 39L94 56L105 53L137 57L160 34L173 7L175 40L155 73L135 98Z', '@gold', ink, 2.5) +
      p('M54 22L62 54L78 74L99 78L84 66L76 53L64 43Z M172 17L159 47L142 64L122 63L134 82L158 63L169 43Z', '@deep') +
      p('M62 72L49 52L79 67L139 69L174 49L162 75L183 74L151 97L173 95L146 111L78 111L51 91L68 90L48 72Z', '@armor', ink, 2) +
      p('M48 72L83 82L64 81L80 95Z M138 82L174 50L160 74L180 74L146 91L157 78Z', '@light') +
      line('M64 47L74 46M70 58L81 53M77 68L87 61M162 39L172 42M157 47L166 54M149 55L158 62', '@rim', 2.5);
    const face =
      p('M75 74L99 51L132 55L150 76L136 101L140 124L127 122L120 139L111 133L100 144L85 131L74 131L65 111Z', '@deep', ink, 3) +
      p('M69 101L73 122L96 129L122 111L137 100L131 116L108 138L92 138L76 131Z', '@armor') +
      p('M72 103L101 95L132 96L120 115L97 130L78 119Z', '#741443', ink, 2) +
      p('M79 116L96 122L118 111L104 128L90 129Z', '@light') +
      p('M79 121L82 112L88 123L92 117L99 125L105 116L109 119L121 103L117 119L99 131Z', '@steel') +
      p('M76 71L100 60L140 69L150 84L133 83L126 99L110 103L96 117L65 111L56 104L76 87Z', '@armor', ink, 2) +
      p('M70 71L90 86L86 94L74 89Z M105 86L142 68L128 87L106 95Z', '#150625', ink, 2) +
      p('M76 80L88 87L85 91L81 90Z M111 87L135 75L124 86L114 90Z', '#fff576') +
      p('M88 87L97 77L103 91L97 98L116 92L102 107L78 114L57 104L69 98Z', '@armor', ink, 1.5) +
      p('M65 103L77 97L90 104L96 100L93 111L80 113Z', '@deep') +
      p('M70 99L76 101L76 106Z M86 102L95 98L91 105Z', '#ff88e4') +
      p('M62 109L69 111L69 121Z M76 113L83 115L79 122Z M91 112L100 107L93 125Z M103 106L113 102L106 115Z', '#fff') +
      p('M61 59L94 74L106 73L159 50L133 73L116 76L103 87L97 80L91 85L74 73Z', '@armor', ink, 2) +
      line('M75 74L92 85M102 87L112 77L138 69', '@rim', 2.2) +
      g('flare', glow(84,88,16,'@glowSun') + glow(119,85,19,'@glowSun') + star(120,85,7));
    const crown =
      p('M83 66L67 29L92 46L105 6L118 45L150 24L132 64L105 79Z', '@gold', ink, 2) +
      p('M83 57L74 39L97 52L105 18L113 52L143 32L127 57L109 70L100 70Z', '@deep') +
      p('M74 53L97 62L105 34L116 59L141 48L133 65L105 80L83 68Z', '@gold', ink, 1.5) +
      gem(105,57,12) + gem(83,61,4) + gem(127,60,4) +
      g('glint', glow(105,57,22) + star(105,57,10) + star(106,12,6));
    return g('wing', at('translate(242 20) scale(-.94 .83)', wing) + at('translate(0 5)', wing)) +
      haunches + g('breathe', body +
        g('claw', at('translate(233 15) scale(-.88 .88)', claw)) +
        claw + horns + face + crown) +
      g('float', gem(38,134,4) + gem(218,74,5) + gem(235,223,7) + gem(26,219,6)) +
      g('glint', star(26,219,6) + star(224,27,9) + star(177,31,6));
  }

  const scenes = {
    drake: ['冰晶飞龙', drake, {
      scale:'59d6ff 1676cc 123a91 181854', wing:'ffffff 97fcff 50d7ff 1a5bbb',
      light:'ffffff 8cffff 1fcbff 0784ff', glow:'ffffff 00cdff' }],
    mage: ['魅影法师', mage, {
      cloak:'f3b5ff 9a4dff 582194 280b54', cloth:'6552a5 35196f 190d36 0e0925',
      light:'ffffff 77fff9 3aceff 8746ff', glow:'e8ffff 00edff' }],
    golem: ['磐岩巨像', golem, {
      rock:'795355 452638 281e31 141224', stone:'f4c899 c58f79 765777 5d5269',
      slate:'a3858e 6b576c 45405b 2a2137', light:'ffffce ffd441 ff9b00 ff4700',
      glow:'ffffd6 ff6800' }],
    griffin: ['炎羽狮鹫', griffin, {
      coat:'ffb03b dd6321 8d301e 3b1421', plume:'fffedd ffe047 ffb319 f74b14',
      ember:'ffaf21 fc4514 ab1120 491028', fire:'fff68a ff7221 f92312 8b1620',
      light:'ffffff ffb217 f7270c c70625', glow:'ffffb6 ff7e00' }],
    boss: ['蚀月魔龙', abyss, {
      armor:'dda2ff 9352e4 4d2b87 231547', deep:'783cb9 311551 150c27 090622',
      wing:'ff79ff cf24cc 871f97 3e0c63', light:'ffffff ffa1fa ff1baa 931de0',
      glow:'ffffff ff0080' }],
    hero: ['星辉剑士', knight, uniforms[0]],
  };

  // Cache geometry across UI refreshes. The final ID substitution stays per instance.
  const templates = new Map();
  function template([title, build], palette) {
    const drawing = build();
    const colors = { ...shared, ...palette };
    const defs = Object.keys(colors).filter(name => drawing.includes('@' + name))
      .map(name => gradient(name, colors[name])).join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" class="star-fighter" viewBox="0 0 256 256" role="img" aria-label="' +
      title + '" stroke-linejoin="round" stroke-linecap="round">' +
      '<defs>' + defs + '</defs><ellipse cx="124" cy="242" rx="92" ry="8" fill="#00041866"/>' +
      drawing.replace(/@(\w+)/g, 'url(#~$1)') + '</svg>';
  }
  function draw(kind, skin = 0) {
    const scene = Object.prototype.hasOwnProperty.call(scenes, kind) ? scenes[kind] : scenes.hero;
    const palette = scene === scenes.hero ? (uniforms[Number(skin)] || uniforms[0]) : scene[2];
    if (!templates.has(palette)) templates.set(palette, template(scene, palette));
    return templates.get(palette).replace(/~/g, 'sf' + (++instance) + '-');
  }
  window.Fighters = { draw };
})();

