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
  const drawings = { mooncake, 'red packet': packet, stocking, moon, door, basket, letter, ant };
  window.picture = id => {
    if (!Object.prototype.hasOwnProperty.call(drawings, id)) return '';
    const prefix = 'pic-' + (++serial) + '-';
    const used = new Set();
    const body = drawings[id]().replace(/@(\w+)/g, (_, key) => {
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
