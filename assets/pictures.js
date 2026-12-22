/* Picture choices are intentionally free of written clues, including SVG titles. */
(() => {
  'use strict';
  let serial = 0;
  const ink = '#0d1029', brown = '#7e2c09', ivory = '#fff1aa';
  const colors = {
    gold: ['#fffabe', '#ffd763', '#fcab2c', '#c7650b', '#ffe579'],
    scarlet: ['#ff7450', '#f8322d', '#cf0e32', '#8c0829'],
    fur: ['#fffdfa', '#fffcde', '#e6f5ff', '#9ab6db'],
    leaf: ['#abef72', '#26ad71', '#056344'],
    oak: ['#ffbf6f', '#d87c34', '#994218', '#753011'],
    plank: ['#9a3913', '#b5551a', '#dc8633', '#ffa844'],
    crust: ['#ffdf7d', '#ffc14b', '#ed8022', '#b44712'],
    side: ['#c24208', '#f18220', '#c44b0b', '#84300e'],
    pearl: ['#fffef6', '#fff8cc', '#fff3ae', '#ffdc7b'],
    cloud: ['#f4faff', '#a2deff', '#4d8ade'],
  };
  const path = (d, fill, stroke, w = 2) =>
    '<path d="' + d + '" fill="' + fill + '"' +
    (stroke ? ' stroke="' + stroke + '" stroke-width="' + w + '"' : '') + '/>';
  const line = (d, stroke, w) => path(d, 'none', stroke, w);
  const at = (t, s) => '<g transform="' + t + '">' + s + '</g>';
  const disc = (x, y, r, color, stroke, w = 2) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '"' +
    (stroke ? ' stroke="' + stroke + '" stroke-width="' + w + '"' : '') + '/>';
  const around = (n, x, y, motif) => Array.from({length:n}, (_, i) =>
    at('rotate(' + (360 * i / n) + ' ' + x + ' ' + y + ')', motif)).join('');
  const spark = (x, y, s) => at('translate(' + x + ' ' + y + ') scale(' + s + ')',
    path('M0-9Q1-1 6 0Q1 1 0 9Q-1 1-6 0Q-1-1 0-9', ivory));

  function mooncake() {
    // A scalloped mould viewed at an angle, with individual flutes along its sides.
    const rim = 'M-47 0 Q-52-10-43-18 Q-43-30-32-32 Q-29-43-18-43 Q-9-52 0-47 ' +
      'Q9-52 18-43 Q29-43 32-32 Q43-30 43-18 Q52-10 47 0 ' +
      'Q52 10 43 18 Q43 30 32 32 Q29 43 18 43 Q9 52 0 47 ' +
      'Q-9 52-18 43 Q-29 43-32 32 Q-43 30-43 18 Q-52 10-47 0Z';
    const face = path(rim, '@crust', '#a6430a', 2.9) +
      at('scale(.931)', line(rim, '#ffe592', 2.6)) +
      disc(0, 0, 38, '@crust', brown, 2.9) +
      disc(0, 0, 34, '#d56919', '#ffdb70', 2.5) +
      around(8, 0, 0, path('M0-7C-12-14-11-23 0-32C11-23 12-14 0-7Z', '@gold', '#97380b', 2.7) +
        line('M0-16V-22', '#bf530b', 2.6)) +
      disc(0, 0, 10, '@gold', brown, 2.4) + disc(0, 0, 4, '#c75810');
    return path('M11 40H109V64Q109 70 103 73Q102 80 93 81Q90 86 78 86Q68 91 60 89Q50 92 42 86Q30 86 27 81Q18 80 17 73Q11 70 11 64Z', '@side', ink, 2.4) +
      [16, 27, 42, 60, 78, 93, 104].map((x,i) => {
        const y = [72, 80, 85, 88, 85, 80, 72][i];
        return line('M' + x + ' ' + y + 'v-21', '#963506', 3) +
          line('M' + (x + (x > 60 ? -4 : 4)) + ' ' + (y - 2) + 'v-18', '#f79229', 2.5);
      }).join('') +
      at('translate(60 40) scale(1 .60)', face);
  }

  function packet() {
    const corner = line('M36 68V80H49 M36 75H41V80 M76 68V80H63 M76 75H71V80', '#ffbd53', 2);
    return at('rotate(12 60 50)',
      path('M33 10H80Q84 10 84 14V85Q84 89 80 89H33Q29 89 29 85V14Q29 10 33 10Z', '@scarlet', ink, 2.6) +
      line('M32 18V85H81', '#ff7553', 2) +
      line('M35 26V81H77V26', '#fbac44', 1.4) +
      path('M30 15H83V28Q56 53 30 28Z', '#970323') +
      path('M30 14Q30 10 34 10H79Q83 10 83 14V24Q56 48 30 24Z', '@scarlet', '#ffbf57', 1.8) +
      line('M32 20Q56 41 81 20', '#ffc04b', 1.5) +
      corner +
      disc(56, 50, 17, '#a30f1d') + disc(56, 48, 17, '@gold', '#ffd466', 1.4) +
      disc(56, 48, 13, 'none', '#c56a0d', 2) +
      path('M51 43H61V53H51Z', '#c52422', '#fff3a9', 1.7) +
      path('M56 68 60 72 56 76 52 72Z', '@gold') + spark(44, 37, .86)) +
      spark(93, 31, .8) + spark(25, 21, .55);
  }

  function stocking() {
    const sprig = path('M42 30Q37 24 28 25Q28 20 22 17Q28 17 29 12Q33 17 39 15Q38 22 42 30Z', '@leaf', '#045340', 1.6);
    return line('M44 24C26 1 47-6 49 20', '#de2235', 4.4) +
      line('M43 18C34 5 44 3 46 10', '#ff8954', 1.5) +
      path('M41 25 82 30 76 60Q104 57 104 74Q104 95 81 95L43 88Q28 86 33 68Z', '@scarlet', ink, 2.8) +
      path('M40 32 46 34 41 66 49 86Q28 84 34 69Z', '#aa0c2a') +
      path('M37 54Q58 60 54 89L43 87Q29 84 34 68Z', '@fur', '#973044', 1.6) +
      path('M85 60Q105 60 104 76Q103 95 80 94Q68 75 85 60Z', '@fur', '#973044', 1.6) +
      line('M79 62Q64 77 75 91 M41 51Q61 57 58 87', '#ffb17b', 2) +
      around(6, 60, 49, line('M60 49V37 M56 41 60 45 64 41', '#ffffdc', 2.2)) +
      at('rotate(10 60 25)',
        path('M35 16Q37 9 44 13Q49 8 55 12Q62 8 67 12Q74 9 79 13Q88 10 88 19Q92 25 86 30Q83 38 76 34Q72 38 66 34Q60 38 54 34Q48 37 44 33Q34 36 33 29Q27 24 35 16Z', '@fur', ink, 2.4) +
        line('M38 19Q42 14 47 18 M55 17Q61 13 67 17', '#ffffff', 3)) +
      sprig + at('rotate(76 42 30)', sprig) +
      disc(40, 29, 4.6, '@scarlet', '#811627', 1.2) +
      disc(46, 33, 4, '@scarlet', '#811627', 1.2);
  }

  function moon() {
    return disc(60, 47, 46, '@halo') +
      disc(60, 47, 36.5, '@pearl', '#fffce6', 2.4) +
      path('M28 60Q57 94 89 27Q105 55 78 77Q46 94 28 60', '#ffe49a') +
      '<g opacity=".54">' +
        disc(42, 35, 7.5, '#fad07f') + disc(54, 25, 4, '#f7cd76') +
        disc(74, 60, 8.5, '#fcc86e') + disc(65, 69, 4, '#efba59') +
        disc(44, 55, 3.6, '#ffda7b') + disc(80, 42, 2.8, '#f2c778') +
        line('M35 35Q36 27 44 28 M66 59Q68 50 77 52', '#e8b15e', 1.4) +
      '</g>' +
      line('M36 25Q48 11 65 14', '#fffffa', 2.6) +
      path('M3 74H12Q16 62 26 66Q33 53 44 66Q51 63 54 71H63Q68 72 63 75H6Z M22 80H47Q51 81 47 83H22Q19 82 22 80', '@cloud') +
      path('M75 82H83Q84 74 92 75Q101 62 109 80H117Q119 84 114 84H76Z', '@cloud') +
      spark(101, 23, .78) + spark(15, 45, .66) + spark(24, 12, .4) + spark(105, 55, .36);
  }

  function door() {
    const panel = (x, y, h) => at('translate(' + x + ' ' + y + ') scale(1 ' + h / 30 + ')',
      path('M0 0H16V30H0Z', '@plank', '#702b12', 1.8) +
      path('M0 0 3 4V26L0 30Z M0 30 3 26H13L16 30Z', '#f8b766') +
      path('M3 4H13V26H3Z', '@oak', '#853713', 1.2));
    return path('M24 5H96V89H100V96H20V89H24Z', '@oak', ink, 2.5) +
      path('M27 9H93V90H85V16H35V90H27Z', '@plank', '#592310', 1.6) +
      line('M28 88V10H92 M86 88V17', '#ffce82', 1.8) +
      path('M36 16H84V90H36Z', '@oak', '#481e13', 2.5) +
      line('M38 87V18H81', '#ffc66d', 1.6) +
      panel(41, 22, 27) + panel(63, 22, 27) + panel(41, 61, 23) + panel(63, 61, 23) +
      path('M33 25H38V36H33Z M33 71H38V82H33Z', '@gold', '#49210b', 1.4) +
      path('M70 48H81V65H70Z', '#542719', '#ffc666', 1.3) +
      disc(75.5, 54, 5.8, '@gold', '#4e200f', 1.8) +
      disc(74, 52, 1.7, '#fffce7') + disc(75.5, 62, 1.7, ink) +
      path('M21 89H99V95H21Z', '@plank', '#502112', 1.6) +
      line('M23 90H97', '#ffce80', 2.1);
  }

  function basket(){
    return line('M27 52 Q32 2 60 10 Q87 6 94 53',ink,13)+line('M27 52 Q32 2 60 10 Q87 6 94 53','@gold',8)+
      path('M18 57Q12 41 21 29Q42 22 56 56M17 46L36 28M24 54L43 37','@leaf',ink,2)+
      path('M50 53L77 18Q87 3 98 16T86 50Z','@crust',ink,3)+line('M77 20l8 7m-16 1 8 7m-15 2 9 6',ivory,4)+
      disc(49,41,14,'@scarlet',ink)+line('M47 30Q51 19 61 20','#5fd3a0',4)+
      path('M13 51L23 85 Q60 98 97 85L107 51Z','@oak',ink,3)+
      line('M20 65Q60 73 100 65M22 74Q60 83 98 74M32 55l6 31M50 55l2 33m18-33-2 33m17-33-4 31','#f7bc60',3)+
      path('M11 47Q60 56 109 47V56Q60 66 11 56Z','@gold',ink)+path('M18 49L55 52 35 79Z','@scarlet',ink)+spark(111,30,.85)
  }
  function letter(){
    return at('rotate(-10 60 50)',path('M10 36L59 5 109 36V86H10Z','@oak',ink,3)+
      path('M23 69V17H96V69Z','@fur',ink)+line('M35 28H83M35 36H69M35 44H80','#396577',3)+
      path('M10 35L60 64 109 35V87H10Z','@pearl',ink,3)+
      path('M10 86L54 56H66L109 86Z','@gold',brown,2)+disc(60,60,13,'@scarlet',brown)+
      disc(60,60,9,'none','#ffab53',1.6)+spark(60,60,.8))+spark(15,15,1)
  }
  function ant(){
    return path('M12 87Q44 45 113 75Q85 105 12 87Z','@leaf',ink,3)+
      line('M13 88L87 79M41 85L57 72M68 81l9 10','#9eee96',2)+
      line('M44 54L33 32 41 12M64 48L69 22 85 11M58 58L70 70 65 81M56 60L45 75 28 71M55 56L38 58 27 47M60 54L68 44 77 48M66 61L83 60 94 77',ink,5)+
      disc(41,12,4,'@gold',ink)+disc(85,11,4,'@gold',ink)+
      at('rotate(-22 87 48)',path('M66 47C72 24 111 16 109 38Q106 66 66 59Z','@oak',ink,3)+
      line('M83 31Q93 40 90 55M94 27Q106 38 102 46','#592542',3))+
      disc(58,56,11,'@crust',ink,3)+disc(36,41,18,'@oak',ink,3)+disc(30,37,4,ink)+disc(30,36,1.4,'white')+
      line('M20 49Q29 55 36 48',brown,2)+spark(102,11,.85)
  }
  const bag = () =>
    line('M46 25V16C46 5 74 5 74 16V25',ink,10)+line('M46 25V16C46 5 74 5 74 16V25','@gold',6)+
    path('M23 38L12 62 14 80 30 79H89L107 81 108 57 95 39Z','@oak',ink,3)+
    path('M19 69L22 34Q24 16 56 15Q93 15 97 35L102 76Q102 91 83 92H34Q15 91 19 69Z','@cloud',ink,3)+
    path('M32 54Q60 48 88 54L90 83H30Z','#235781',ink,2)+
    path('M19 39Q51 54 101 39L97 24Q84 15 58 15Q35 14 23 25Z','@leaf',ink,3)+
    line('M30 32Q61 39 91 32','#c7fcbb',2)+path('M50 42H69V57H50Z','@gold',ink)+
    line('M39 65H81M75 65V74',ivory,3)+spark(104,19,1.35)
  const price = () => at('rotate(-12 60 50)',path('M16 31L79 17 106 40V69L36 88 13 70Z','@crust',ink,3)+
    path('M17 29L75 12 103 29 105 61 33 80 11 63Z','@pearl',ink,3)+
    disc(85,36,7,'@oak',ink)+line('M85 34Q100 8 111 18T95 45','#e45037',5)+
    line('M33 39L50 51 61 31M50 51L54 68M35 54L69 45M38 62L71 53','#a43a13',4))+spark(16,16,1.2)
  const shop = () => path('M16 31H104V90H16Z','@oak',ink,3)+path('M23 47H97V85H23Z','@pearl',ink,3)+
    path('M34 50H56V85H34ZM62 50H90V73H62Z','@cloud',ink)+
    line('M76 51V73M62 61H90','#476077',2)+disc(50,69,2.6,'@gold')+
    Array.from({length:6},(_,i)=>path(`M${20+13*i} 16H${33+13*i}L${24+18*i} 36q-9 20-18 0Z`,i%2?'@scarlet':'@pearl',ink,2)).join('')+
    path('M19 11H99V20H19Z','@gold',ink)+line('M12 90H107','#fedb7b',5)+spark(107,10,1.2)
  const sweater = colour => path('M45 11L27 17 6 67 21 76 36 48 32 89H87L84 46 100 76 114 65 93 17 75 11Q60 24 45 11Z',colour==='gold'?'@gold':'@rose',ink,3)+
    path('M45 11Q60 22 75 11L80 14Q60 36 40 14Z','@pearl',ink,2)+
    line('M35 78H85M35 84H85M11 58L26 67M94 67L110 58',ivory,3)+
    path('M44 39L52 48 60 39 68 48 77 39V51L68 60 60 51 52 60 44 51Z','@fur')+spark(97,10,1.05)
  const bow = () => at('rotate(-8 60 50)',path('M48 45L17 79 38 78 43 93 62 55 83 93 86 75 107 74 71 42Z','@scarlet',ink,3)+
    path('M60 43Q12-9 10 26T22 66L59 52Q106 82 109 51T100 13Q94 8 60 43Z','@rose',ink,3)+
    line('M23 31L53 47 27 48M91 28L68 46 96 45','#b22a60',4)+
    path('M48 35L69 34 74 52 61 63 46 54Z','@gold',ink,2)+disc(59,47,7,'@cloud',ink))+spark(15,12,1)
  const socks = () => [0,1].map(i=>at('translate('+(i*36-15)+' 1) rotate('+(12*i-8)+' 60 50)',
    path('M52 14H82V64C82 81 57 89 42 90Q16 92 22 73Q24 66 51 58Z',i?'@cloud':'@fur',ink,3)+
    path('M50 12H84V28H50Z','@gold',ink)+line('M55 37H78M55 44H78','#147696',4)+
    path('M21 76Q28 66 36 67L48 88Q21 96 21 76Z','@leaf',ink))).join('')
  const skirt=colour=>path('M39 15H80Q87 52 108 77L80 86 62 81 43 88 12 76Q31 51 39 15Z',colour==='rose'?'@rose':'@cloud',ink,3)+
    line('M54 26L43 85M67 26L79 83M24 70L44 78 61 73 80 78 97 71','#2e6298',3)+path('M37 14H82V26H37Z','@gold',ink)
  const shoe=()=>at('rotate(-12 60 50)',path('M18 31Q42 45 53 24Q69 55 102 62L109 75 99 86H20Q9 77 18 31Z','@leaf',ink,3)+
    path('M14 68Q42 81 109 68V82Q46 92 14 81Z','@fur',ink,3)+line('M42 37L57 30M51 45L66 38M61 51L75 45',ivory,4)+spark(29,52,1.6))
  const pencil=()=>at('rotate(40 60 50)',path('M49 6H71V74L60 98 49 74Z','@gold',ink,3)+path('M49 6H71V20H49Z','@scarlet',ink)+
    line('M56 25V68M66 25V68','#a55522',2)+path('M49 73H71L60 97Z','@pearl',ink)+path('M56 88H64L60 98Z',ink))
  colors.rose=['#ffe3ed','#fba8c7','#ec679f','#9c376d']
  const shoes=()=>at('translate(11 -8) scale(.72)',shoe())+at('translate(28 20) scale(.78)',shoe())
  const pens=()=>[0,1].map(i=>at('translate('+(i*25-8)+' 0) rotate(28 60 50)',
    path('M49 11H68V75L58 94 49 75Z',i?'@cloud':'@rose',ink,3)+
    path('M49 10H68V34H49ZM49 67H68V75H49Z','@gold',ink)+
    line('M51 14H44V35M58 80V93',ink,3))).join('')
  // The same original ice scout reacts to the team radio in different ways.
  colors.ice=['#edffff','#6ef6fb','#4186eb','#183386']
  colors.face=['#fff0dc','#ffceae','#ee9178']
  const scout=mood=>{
    const worry=mood==='worried'||mood==='sad',mad=mood==='angry',joy=mood==='happy'||mood==='excited'
    const eyes=joy?line('M35 54Q42 41 49 54M71 54Q78 41 85 54',ink,4):
      disc(43,54,5,ink)+disc(77,54,5,ink)+disc(44,52,1.8,ivory)+disc(78,52,1.8,ivory)
    const brows=joy?'':line(mad?'M32 39L50 47M70 47L88 39':'M33 46Q44 46 50 39M70 39Q76 46 87 46',ink,4)
    const mouth=joy?path('M48 63Q60 68 72 63Q61 87 48 63',ink,ink)+line('M55 71Q60 68 65 71','#ff9694',3):
      line(mad?'M48 70L54 66H66L72 70':'M50 71Q60 62 70 71',ink,3)
    return path('M19 93L33 77H87L101 93L62 99Z','@ice',ink,3)+
      path('M19 53Q14 3 60 3Q105 3 101 53L95 80L77 87H43L24 79Z','@ice',ink,3)+
      path('M27 34Q60 11 93 34V57Q92 76 60 86Q28 76 27 57Z','@face',ink,2)+
      path('M25 42L24 17 39 8 59 5 83 10 97 26 91 41 77 29 67 35 62 23 43 37 43 29Z','@fur',ink,2)+
      path('M26 44L9 25 12 58 29 74ZM94 44L111 25 108 58 91 74Z','@ice',ink,3)+
      path('M60 3L69 14 60 25 51 14Z','@gold',ink)+
      eyes+brows+mouth+
      (mood==='worried'?path('M91 31Q76 51 91 52Q104 51 91 31Z','@cloud',ink,1.6):
       mood==='sad'?line('M44 60L44 71','#3099ff',4):mad?line('M83 11L87 18 95 16M82 22L76 24M89 24L91 31','#ff534b',4):
       spark(15,16,1.2)+spark(101,13,1.05)+(mood==='excited'?spark(10,74,1.6)+spark(106,70,1.5):''))
  }
  const football=()=>disc(60,50,43,'@fur',ink,3)+
    around(5,60,50,path('M47 11L60 8 73 11 67 20H53Z',ink)+line('M60 19V36',ink,2)+line('M47 11L35 28 20 29',ink,1.5))+
    path('M60 33L77 45 70 64 50 64 43 45Z',ink)+line('M33 22L41 17','#fff',4)
  const water=()=>path('M60 4C52 26 24 50 27 67C33 108 92 100 94 63C94 48 77 32 60 4Z','@ice',ink,3)+
    line('M55 33Q28 65 49 78','#efffff',5)+disc(66,79,4,'#96ffff')+spark(86,29,1.2)
  const openBook=()=>path('M8 23Q35 12 60 31Q83 11 112 23V82Q80 76 60 91Q42 77 8 82Z','@ice',ink,3)+
    path('M14 14Q41 9 60 25Q82 7 106 14V74Q79 70 60 84Q40 70 14 74Z','@pearl',ink,2)+
    line('M60 25V84M22 33L49 39M22 43L49 49M22 53L42 57M71 39L97 33M71 49L97 43M71 59L89 54','#834725',2)
  const palm=()=>path('M44 93L43 84 21 58Q15 47 25 46Q29 46 40 57L33 20Q33 13 39 13Q44 12 45 19L50 43 49 10Q49 3 56 4Q61 4 61 11L63 42 67 14Q69 7 74 10Q80 11 78 20L75 45 84 28Q90 21 95 29L89 60Q87 73 79 83V93Z','@face',ink,2.7)+
    line('M41 55Q53 57 55 70M48 48Q63 43 75 51','#bd7161',2)+path('M38 83H85V97H38Z','@ice',ink,3)
  const drawings = { football, water, book:openBook, palm, happy:()=>scout('happy'), angry:()=>scout('angry'),
    worried:()=>scout('worried'), excited:()=>scout('excited'), sad:()=>scout('sad'), mooncake, 'red packet': packet, stocking, moon, door, basket, letter, ant, bag, price,
    shop, sweater, bow, socks, skirt, shoe, shoes, pencil, pens, 'pink skirt':()=>skirt('rose'),
    'pink sweater':()=>sweater('rose'), 'yellow sweater':()=>sweater('gold') };
  window.picture = (id,colour) => {
    if (!Object.prototype.hasOwnProperty.call(drawings, id)) return '';
    const prefix = 'pic-' + (++serial) + '-';
    const used = new Set();
    const body = drawings[id](colour).replace(/@(\w+)/g, (_, key) => {
      used.add(key);
      return 'url(#' + prefix + key + ')';
    });
    let defs = used.delete('halo') ? '<radialGradient id="' + prefix + 'halo">' +
      '<stop offset=".74" stop-color="#ffe787" stop-opacity=".58"/><stop offset="1" stop-color="#ffcd76" stop-opacity="0"/></radialGradient>' : '';
    for (const key of used) {
      const stops = colors[key];
      defs += '<linearGradient id="' + prefix + key + '" x2="28%" y2="100%">' +
        stops.map((c,i) => '<stop offset="' + i / (stops.length-1) + '" stop-color="' + c + '"/>').join('') +
        '</linearGradient>';
    }
    return '<svg class="picture" viewBox="0 0 120 100" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round"><defs>' +
      defs + '</defs>' + body + '</svg>';
  };
})();
