/* Hand-drawn inventory and navigation art. Each inline copy owns its paint IDs. */
(() => {
  'use strict';
  let serial = 0;
  const ink = '#090e23', bronze = '#69310f', sun = '#fff7bf', ice = '#d5ffff';
  const ramps = {
    gold: ['#fff6a8', '#ffcf65', '#ab5814', '#ffdf73', '#fcaa29', '#753512'],
    edge: ['#fffdea', '#fff0a1', '#ffc049', '#cc6314', '#fff09c'],
    brass: ['#873812', '#e48016', '#ffe17a', '#b96117', '#57220e'],
    shine: ['#9f4a0c', '#ffb42c', '#fff8b6', '#ffce54', '#cb6414', '#70331b', '#fcac32'],
    blade: ['#f4ffff', '#8aebff', '#2582ff', '#233fbe', '#112777'],
    glass: ['#f3ffff', '#61f8ff', '#389bff', '#7245ed', '#23125e'],
    cobalt: ['#65d2ff', '#2365d3', '#1d3a97', '#161655', '#274dad'],
    steel: ['#d2ffff', '#7baff4', '#334e9a', '#161c55', '#0f1531'],
    silver: ['#ffffff', '#d7fcff', '#7cace3', '#2b4580', '#a4cfe9'],
    shadow: ['#394679', '#141f45', '#050a1c'],
    sheet: ['#f5bb60', '#fff4bd', '#ffffec', '#ffe597', '#bd6220'],
    paper: ['#dda357', '#ffedb3', '#fff9d9', '#eab063'],
    red: ['#ffae6d', '#fc4532', '#bd112a', '#6c0527'],
    light: ['#ffae23', '#fff88c', '#fffde1'],
  };
  const path = (d, fill, edge, w = 1.6) =>
    '<path d="' + d + '" fill="' + fill + '"' +
    (edge ? ' stroke="' + edge + '" stroke-width="' + w + '"' : '') + '/>';
  const line = (d, color, w) => path(d, 'none', color, w);
  const at = (transform, content) => '<g transform="' + transform + '">' + content + '</g>';
  const pair = (content, center = 40) => content + at('translate(' + (center * 2) + ' 0) scale(-1 1)', content);
  const star = (x, y, s = 1) => at('translate(' + x + ' ' + y + ') scale(' + s + ')',
    path('M0-8 Q.9-1 6 0 Q.9 1 0 8 Q-.9 1-6 0 Q-.9-1 0-8', '#fffde4'));
  function gem(x, y, w, h) {
    return at('translate(' + x + ' ' + y + ') scale(' + w / 20 + ' ' + h / 28 + ')',
      path('M0-14 10-3 8 5 0 14-8 5-10-3Z', '@glass', ink, 1.6) +
      path('M-10-3 0-14-4-3-8 5Z', '#f6ffff') +
      path('M0-14 10-3 4-3Z', '#7dfeff') +
      path('M0-14 4-3-4-3Z', '#27b5ff') +
      path('M4-3 10-3 8 5 0 14Z', '#332598') +
      path('M-4-3 0 14-8 5Z', '#0881ff') +
      path('M-4-3 4-3 0 14Z', '@glass') +
      line('M-8 5 0 14 8 5', '#7bcdff', .9) +
      star(-3, -4, .58));
  }

  function rank() {
    const wing = path('M32 28 15 22 2 10 4 28 11 35 5 34 11 45 17 49 11 49 20 59 34 61Z', '@gold', ink, 2.4) +
      path('M3 12 17 23 32 28 26 38 11 30Z', '@edge') +
      path('M4 20 13 31 29 39 29 44 11 34Z', '@brass') +
      path('M6 35 29 44 30 53 13 44Z', '@edge') +
      path('M13 50 29 54 31 60 21 58Z', '@gold') +
      line('M4 14 16 24 26 28 M8 37 21 43 M14 51 24 54', sun, 1.5);
    return pair(wing) +
      path('M40 4 52 19 64 16 60 31 60 48 51 64 40 75 29 64 20 48 20 31 16 16 28 19Z', '@gold', ink, 2.2) +
      path('M40 6 47 22 40 18 33 22Z', '@edge') +
      path('M40 16 62 25 58 48 49 63 40 71 31 63 22 48 18 25Z', '@brass', sun, 1.2) +
      path('M40 19 58 27 54 48 47 59 40 65 33 59 26 48 22 27Z', '@shadow', ink) +
      pair(path('M24 29 35 24 28 36 34 52 29 47Z', '@cobalt') +
        path('M17 22 31 29 24 28 20 37Z', '@edge') +
        path('M10 56 28 60 39 71 26 67Z', '@gold', ink, 1.1) +
        path('M13 57 27 61 34 67Z', '@edge')) +
      path('M40 15 56 35 50 51 40 65 30 51 24 35Z', '@gold', bronze) +
      gem(40, 39, 24, 38) + star(53, 24, .95);
  }

  function tasks() {
    return at('rotate(11 40 40)',
      path('M12 21 Q9 7 20 7 L60 7 Q70 7 68 21 L61 21 61 58 Q61 71 51 71 L14 71 Q4 70 6 55 L15 55Z', '@gold', ink, 2.5) +
      path('M19 8 59 8 Q53 9 54 23 L56 56 Q57 64 53 69 L15 69 Q20 65 18 55 L14 20 Q12 8 19 8Z', '@sheet', bronze, 1.3) +
      path('M59 9 Q67 9 66 20 L55 20 Q54 13 59 9', '@brass') +
      path('M20 13 49 13 50 52 22 52Z', 'none', '#d39749', 1) +
      line('M25 20H43 M26 27H39 M26 35H46 M27 41H41 M28 47H36', '#8d491e', 2.7) +
      line('M17 11Q13 15 17 31 M20 53 18 33', '#fff8db', 1.6) +
      path('M7 56H47 Q45 70 54 70 H14 Q6 70 7 56Z', '@sheet', bronze) +
      line('M10 58H39', '#fffee4', 1.6)) +
      path('M48 49 36 70 45 68 49 77 56 59 64 73 67 66 76 65 64 46Z', '@red', ink, 1.8) +
      line('M42 67 49 55 M62 56 68 62', '#ff7851') +
      path('M55 31 62 33 69 37 71 45 69 53 64 58 56 61 48 59 42 54 40 47 42 39 48 34Z', '@red', '#6c1225', 1.8) +
      path('M45 46a11 11 0 1 0 22 0a11 11 0 1 0-22 0', '#ab1125', '#ff8950', 1.5) +
      path('M48 45 54 48 64 39 55 54Z', '@edge', bronze, .9) +
      star(47, 36, .8);
  }

  function trophy() {
    const handle = 'M24 17 6 15 Q3 36 25 42 L30 42';
    return pair(line(handle, ink, 9) + line(handle, '@gold', 6) + line('M21 16 5 14 Q4 29 17 36', sun, 1.5)) +
      path('M34 42 32 58 24 63 21 67 21 73 59 73 59 67 56 63 48 58 46 42Z', '@shine', ink, 2.2) +
      path('M24 63 56 63 61 67 61 74 19 74 19 67Z', '@shadow', ink, 2) +
      path('M28 66H52V72H28Z', '@edge') +
      line('M21 73H59 M26 62H54 M34 54H46', '@edge', 2) +
      path('M17 10 Q17 44 36 50 L44 50 Q63 44 63 10Z', '@shine', ink, 2.6) +
      path('M20 17 Q21 38 36 47 Q27 37 27 17Z', '@edge') +
      path('M54 17 61 17 Q58 40 46 45 Q54 27 54 17Z', '#a75615') +
      path('M15 10 Q15 5 40 5 Q65 5 65 10 V15 Q40 22 15 15Z', '@edge', bronze, 1.6) +
      path('M18 10 Q40 5 62 10 Q40 15 18 10', '@brass') +
      line('M16 11 Q40 17 64 11', sun, 2) +
      path('M40 18 52 29 40 44 28 29Z', '@edge', '#a5510d') +
      gem(40, 30, 15, 18) + star(19, 14, 1.35) + star(63, 32, .7);
  }

  function sword() {
    return at('translate(40 40) rotate(45)',
      path('M-6 19 -5 38 -9 41 -5 48 5 48 9 41 5 38 6 19Z', '@gold', ink, 2.4) +
      path('M-5 22H5V38H-5Z', '@shadow') +
      line('M-5 24 5 28 M-5 29 5 33 M-5 34 4 37', '#89b3e0', 2) +
      gem(0, 43, 8, 9) +
      path('M0-50 10-28 8 13 0 24-8 13-10-28Z', '@silver', ink, 2.4) +
      path('M0-49 0 17-8 9-9-28Z', '@blade') +
      path('M0-49 8-26 5 11 0 18Z', '@cobalt') +
      path('M0-49 2-25 0 9-2-25Z', '#80faff') +
      path('M0-48-6-27-6 7-9 12-10-27Z', '#e6ffff') +
      path('M8-28 6 9 9 13 10-28 0-49Z', '#9adcff') +
      path('M0-17 3-10 0 1-3-10Z', ice) +
      pair(path('M0 11-14 4-23-6-21 11-13 18-8 18-4 24 0 24Z', '@gold', ink, 2.2) +
        path('M-22-4-12 10 0 14-9 17-19 10Z', '@edge') +
        path('M-21-2-18 11-8 17-20 10Z', '#ffe999') +
        path('M-14 11-6 13-7 16Z', '#4673df'), 0) +
      path('M0 2 12 14 0 28-12 14Z', '@edge', bronze) +
      gem(0, 15, 15, 18) + star(-7, -22, 1.15));
  }

  function armor() {
    return path('M26 6 40 10 54 6 64 21 58 52 59 66 40 75 21 66 22 52 16 21Z', '@steel', ink, 2.5) +
      path('M26 7 Q40 13 54 7 L49 19 40 25 31 19Z', '@shadow', '@edge', 2) +
      pair(path('M30 7 18 6 7 15 2 31 14 29 20 34 27 24Z', '@silver', ink, 2.3) +
        path('M27 9 17 9 8 17 4 28 14 25 22 28Z', '@cobalt') +
        path('M28 8 16 11 8 19 14 11 18 8Z', '#edffff') +
        path('M4 26 14 20 23 21 20 28 13 26 3 31Z', '@edge', bronze, 1) +
        path('M14 31 25 13 40 24 40 53 24 49 18 45Z', '@steel', ink, 1.8) +
        path('M17 31 25 19 38 27 29 36Z', '@silver') +
        path('M18 34 30 38 39 29 37 48 23 44Z', '@cobalt') +
        path('M21 44 36 49 40 56 25 51Z', '@edge') +
        path('M23 52 36 56 40 62 25 59Z', '@silver') +
        path('M22 60 40 65 40 73 21 66Z', '@edge', bronze, 1) +
        path('M27 8 40 22 40 28 25 17Z', '@edge', bronze, 1.2)) +
      path('M40 16 51 29 40 54 29 29Z', '@edge', bronze, 1.2) +
      gem(40, 32, 14, 22) + gem(40, 65, 11, 13) + star(13, 13);
  }

  function ring() {
    return at('rotate(29 40 40)',
      path('M13 44a27 30 0 1 0 54 0a27 30 0 1 0-54 0 M25 46a15 20 0 1 1 30 0a15 20 0 1 1-30 0', '@shine', ink, 2.6) +
      path('M16 41 C15 9 65 8 64 41 L54 51 Q55 30 40 30 Q25 30 26 51Z', '@brass', bronze, 1.3) +
      path('M18 39 C22 13 58 13 62 39 L57 42 C56 17 24 17 23 42Z', '#843f16') +
      line('M18 29 C4 72 62 96 67 43', '@edge', 2.1) +
      line('M25 52C27 70 51 73 55 51', '#ffc143', 2) +
      pair(path('M13 45 11 30 22 16 32 21 25 36Z', '@gold', bronze, 1.6) +
        path('M13 37 16 29 26 24 21 32Z', '#d4ffff', ink, 1) +
        path('M15 49 24 42 23 46 16 54Z', '@edge')) +
      path('M16 14 27 4 53 4 64 14 57 27 40 38 23 27Z', '@edge', ink, 2.3) +
      path('M21 15 30 7 50 7 59 15 53 25 40 33 27 25Z', '@glass', '#643315', 1.7) +
      path('M21 15 30 7 32 15Z', ice) +
      path('M30 7 50 7 48 15 32 15Z', '#57deff') +
      path('M32 15 48 15 40 33Z', '@glass') +
      path('M21 15 32 15 40 33Z', '#1363ff') +
      path('M59 15 48 15 40 33Z', '#5435d9') +
      line('M21 15H59 M32 15 40 33 48 15', '#a5ffff', 1.1) +
      star(27, 12, 1.5) + star(60, 50));
  }

  function book() {
    return at('rotate(-8 40 40)',
      path('M5 19 35 19 40 24 45 19H75V62L47 66 44 70H36L33 66 5 62Z', '@cobalt', ink, 2.6) +
      pair(path('M5 21H32L40 26V66Q23 60 5 60Z', '@edge', bronze) +
        path('M7 18Q26 16 40 25V63Q26 56 7 57Z', '@paper', bronze, 1.2) +
        line('M9 55Q27 54 38 61 M9 51Q24 51 37 57', '#97502a', 1) +
        path('M9 12Q28 10 40 22V60Q28 49 9 50Z', '@paper', bronze, 1.2) +
        path('M12 10Q30 10 40 21V59Q27 47 12 47Z', '@sheet', '#8a531e', 1) +
        path('M36 19 40 21V58L34 52Z', '#c28b49') +
        line('M13 12Q27 12 36 20M13 13V45', '#ffffe8', 2) +
        line('M17 21Q26 21 32 25 M17 28Q26 28 32 32 M17 35Q26 35 32 39 M17 42Q25 42 29 45', '#a05928', 2.1)) +
      path('M52 51V70L57 66 62 70V48Z', '@red', '#7c2418', 1.1) +
      path('M40 50 48 60 40 71 32 60Z', '@gold', bronze, 1) +
      gem(40, 60, 9, 14) + star(11, 13, .85));
  }

  function chest() {
    return path('M10 39V21Q11 10 23 8H57Q69 10 70 21V39Z', '@cobalt', ink, 2.3) +
      path('M11 24Q14 10 23 10H57Q66 10 69 24L60 22Q57 14 52 14H28Q22 14 20 22Z', '@gold') +
      path('M7 24 18 19H62L73 24 70 39H10Z', '@edge', ink, 2) +
      path('M12 26 20 23H60L68 26 66 37H14Z', '@shadow', bronze) +
      path('M10 40 22 33 22 19 32 33 43 6 47 33 63 18 58 33 75 28 67 45H13Z', '@light') +
      path('M9 37 18 31 30 34 42 28 53 34 64 31 72 37 66 45H14Z', '@edge', '#d57916') +
      path('M6 37 74 37 70 68 60 72H20L10 68Z', '@cobalt', ink, 2.5) +
      path('M7 36H73V44H7Z M10 61H70V68H10Z', '@gold', bronze, 1) +
      pair(path('M6 37H17L20 70 10 68Z', '@edge', bronze, 1) +
        path('M20 46H30V54L21 59Z', '@steel') +
        path('M10 42 14 40 15 44 11 46Z M12 62 16 60 17 64 13 66Z', '#743717')) +
      path('M29 35H51L53 50 40 65 27 50Z', '@edge', bronze, 2) +
      path('M40 36 50 46 40 60 30 46Z', '@brass', sun, 1) +
      gem(40, 47, 15, 18) + star(28, 26, 1.45) + star(64, 15, .85) + star(58, 35, .7);
  }

  const icons = { rank, tasks, trophy, sword, armor, ring, book, chest };
  window.relic = name => {
    const prefix = 'relic-' + (++serial) + '-';
    const used = new Set();
    const draw = Object.prototype.hasOwnProperty.call(icons, name) ? icons[name] : icons.rank;
    const body = draw().replace(/@(\w+)/g, (_, key) => {
      used.add(key);
      return 'url(#' + prefix + key + ')';
    });
    let defs = '';
    for (const key of used) {
      const colors = ramps[key];
      const axis = key === 'shine' || key === 'paper' ? 'x2="100%" y2="0%"' :
        key === 'edge' || key === 'blade' ? 'x2="28%" y2="100%"' : 'x2="0%" y2="100%"';
      defs += '<linearGradient id="' + prefix + key + '" ' + axis + '>' +
        colors.map((c, i) => '<stop offset="' + (i / (colors.length - 1)) + '" stop-color="' + c + '"/>').join('') +
        '</linearGradient>';
    }
    return '<svg class="relic" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" stroke-linejoin="round" stroke-linecap="round"><defs>' +
      defs + '</defs>' + body + '</svg>';
  };
})();
