/* Original procedural score, combat sounds and one-at-a-time speech sessions. */
(() => {
  'use strict';

  const voiceDir = new URL('voice/', document.currentScript?.src || document.baseURI);
  const manifest = document.createElement('script');
  manifest.src = new URL('index.js?v=u2', voiceDir).href;
  document.head.append(manifest);

  let ctx, master, music, effects, wave, randomNoise;
  let enabled = true, inBattle = false, step = 0, nextTime = 0;
  let timer, fanfareEnd = 0, session = null;
  const midi = key => 440 * 2 ** ((key - 69) / 12);

  function gain(output, volume) {
    const bus = ctx.createGain();
    bus.gain.value = volume;
    bus.connect(output);
    return bus;
  }

  function initialize() {
    const AudioDevice = window.AudioContext || window.webkitAudioContext;
    if (!AudioDevice) return;
    ctx = new AudioDevice();
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -13;
    compressor.knee.value = 11;
    compressor.ratio.value = 5;
    compressor.attack.value = .003;
    compressor.release.value = .18;
    compressor.connect(ctx.destination);
    master = gain(compressor, 0);
    music = gain(master, .72);
    effects = gain(master, .94);

    // A small stereo hall. Compute the impulse and noise pool just once.
    const sr = ctx.sampleRate;
    const hall = ctx.createConvolver();
    const impulse = ctx.createBuffer(2, Math.floor(sr * 1.75), sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = Math.floor(sr * .022); i < data.length; i++)
        data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    }
    hall.buffer = impulse;
    hall.connect(master);
    music.connect(gain(hall, .43));
    effects.connect(gain(hall, .28));
    randomNoise = ctx.createBuffer(1, sr, sr);
    const data = randomNoise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const timbres = {
      lute: [1, .33, .17, .07, .04, .05, .02, .015],
      flute: [1, .08, .16, .018, .028],
      strings: [1, .36, .24, .11, .083, .051, .028, .018, .009],
      horn: [1, .65, .34, .23, .1, .04, .023, .01],
      bell: [1, .072, .38, .04, .015, .05]
    };
    wave = {};
    for (const [name, partials] of Object.entries(timbres))
      wave[name] = ctx.createPeriodicWave(new Float32Array(partials.length + 1), new Float32Array([0, ...partials]));
  }

  function mix() {
    if (!ctx) return;
    const t = ctx.currentTime;
    for (const [bus, volume] of [
      [master, !enabled || document.hidden || session?.mic ? 0 : session ? .14 : 1],
      [music, t < fanfareEnd ? .20 : .72]
    ]) {
      bus.gain.cancelScheduledValues(t);
      bus.gain.setTargetAtTime(volume, t, .035);
    }
  }

  function runClock() {
    clearInterval(timer);
    if (!ctx) return;
    mix();
    if (document.hidden || !enabled) {
      // Let the mute envelope finish before suspending.
      timer = setTimeout(() => {
        if (document.hidden || !enabled) ctx.suspend().catch(() => {});
      }, 140);
      return;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    schedule();
    timer = setInterval(schedule, 90);
  }

  function unlock() {
    if (!enabled || document.hidden) return;
    if (ctx) {
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      return;
    }
    try {
      initialize();
      runClock();
    } catch {
      // Unsupported Web Audio should never stop an answer from being submitted.
      ctx?.close().catch(() => {});
      ctx = null;
    }
  }

  function setEnabled(value) {
    enabled = !!value;
    if (enabled && !ctx) unlock();
    else runClock();
  }

  function battle(value) {
    if (inBattle === !!value) return;
    inBattle = !!value;
    step = 0;
  }

  function envelope(source, bus, time, length, volume, attack, pan, hold) {
    const env = ctx.createGain();
    const peak = time + attack;
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(volume, peak);
    if (hold) env.gain.linearRampToValueAtTime(volume * .78, peak + hold);
    env.gain.exponentialRampToValueAtTime(.00001, time + length);
    source.connect(env);
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      env.connect(p);
      p.connect(bus);
    } else env.connect(bus);
  }

  function tone(bus, time, instrument, hz, duration, level, attack = .006, pan = 0, to = 0, hold = 0) {
    const src = ctx.createOscillator();
    if (wave[instrument]) src.setPeriodicWave(wave[instrument]);
    else src.type = instrument;
    src.frequency.setValueAtTime(hz, time);
    if (to) src.frequency.exponentialRampToValueAtTime(to, time + duration * .8);
    envelope(src, bus, time, duration, level, attack, pan, hold);
    src.start(time);
    src.stop(time + duration + .012);
  }

  function air(bus, time, from, to, duration, level, q = .8, pan = 0, attack = .005) {
    const src = ctx.createBufferSource();
    src.buffer = randomNoise;
    const shape = ctx.createBiquadFilter();
    shape.type = 'bandpass';
    shape.Q.value = q;
    shape.frequency.setValueAtTime(from, time);
    shape.frequency.exponentialRampToValueAtTime(to, time + duration * .78);
    src.connect(shape);
    envelope(shape, bus, time, duration, level, attack, pan);
    src.start(time, Math.random() * .18, duration);
  }

  function drum(bus, time, hz, level) {
    tone(bus, time, 'sine', hz * 1.8, .63, level, .006, 0, hz * .68);
    tone(bus, time, 'triangle', hz * 2.4, .22, level * .46, .003, .06, hz * 1.24);
    air(bus, time, 860, 130, .21, level * .9);
  }

  // Eight eighth-notes per bar. Each chord has bass, three string parts, then upper colour.
  const chords = [
    [38, 50, 57, 65, 69, 76], [34, 50, 53, 62, 69, 72], [41, 48, 57, 60, 65, 72],
    [36, 48, 55, 64, 67, 74], [31, 50, 58, 62, 67, 69], [33, 52, 57, 61, 69, 76],
    [33, 52, 57, 60, 67, 72]
  ];
  const travel = [0, 1, 2, 3, 4, 0, 1, 6, 0, 3, 2, 1, 4, 6, 1, 5];
  const duel   = [0, 0, 1, 3, 0, 4, 1, 5, 0, 1, 4, 3, 1, 4, 5, 5];
  const song = [
    [74, 0, 0, 76, 77, 0, 81, 0], [79, 0, 77, 0, 74, 0, 0, 0],
    [0, 0, 72, 74, 77, 0, 76, 0], [74, 0, 0, 0, 72, 0, 0, 69],
    [70, 0, 0, 74, 79, 0, 81, 0], [77, 0, 76, 0, 74, 0, 0, 0],
    [0, 0, 69, 72, 74, 0, 77, 0], [76, 0, 0, 0, 0, 0, 0, 0],
    [81, 0, 0, 84, 86, 0, 0, 0], [84, 0, 79, 0, 76, 0, 0, 0],
    [77, 0, 0, 79, 81, 0, 84, 0], [81, 0, 77, 0, 74, 0, 0, 0],
    [79, 0, 0, 77, 74, 0, 70, 0], [72, 0, 0, 0, 76, 0, 0, 0],
    [74, 0, 0, 0, 0, 0, 0, 0], [73, 0, 0, 0, 0, 0, 69, 0]
  ];

  function score(t, eighth) {
    const bar = step >> 3, i = step % 8;
    const c = chords[(inBattle ? duel : travel)[bar]];
    if (!i) {
      tone(music, t, 'triangle', midi(c[0]), 11 * eighth, .127, .12, 0, 0, 5 * eighth);
      for (let j = 1; j <= 3; j++) {
        const h = midi(c[j]);
        tone(music, t, 'strings', h, 13 * eighth, .047, .46, j === 2 ? -.45 : .4, h * 1.002, 5 * eighth);
      }
    }
    if (inBattle) {
      const low = c[[1, 1, 2, 1, 3, 2, 1, 2][i]];
      tone(music, t, 'strings', midi(low), .52, i % 2 ? .046 : .084, .022, -.18);
      if ([0, 3, 4, 6].includes(i)) drum(music, t, i === 0 ? 61 : 76, i % 4 ? .11 : .19);
      if (i === 2 || i === 6) air(music, t, 2300, 450, .29, .085);
      if (i % 2) air(music, t, 8200, 3300, .13, .027, .85, .42);
      if (i === 7 && bar % 4 === 3) drum(music, t + eighth / 2, 93, .1);
      if (!i || (i === 4 && bar % 2)) {
        const key = i ? c[4] : c[3];
        tone(music, t, 'horn', midi(key), 2.35, .059, .16, .26, 0, .4);
        tone(music, t, 'horn', midi(key - 12), 1.9, .041, .15, -.23, 0, .37);
      }
    } else {
      const j = [1, 2, 3, 4, 2, 3, 5, 4][i];
      if ((bar % 4 !== 3 || i < 5) && (bar < 12 || i % 2 === 0))
        tone(music, t, 'lute', midi(c[j]), 1.63, i % 2 ? .046 : .068, .006, i % 2 ? -.38 : .23);
      if (!(bar % 4) && i === 0)
        tone(music, t, 'bell', midi(c[4] + 12), 3.1, .036, .008, -.48);
      const key = song[bar][i];
      if (key) {
        const duration = song[bar][i + 1] ? .26 : song[bar][i + 2] ? .47 : .87;
        tone(music, t, 'flute', midi(key), duration + 1, .071, .106, .12, midi(key) * 1.003, duration * .67);
        tone(music, t + eighth * 1.5, 'sine', midi(key), 1.28, .016, .065, -.43);
      }
    }
    step = (step + 1) % 128;
  }

  function schedule() {
    if (!enabled || document.hidden || !ctx) return;
    const t = ctx.currentTime;
    if (fanfareEnd && t >= fanfareEnd) {
      fanfareEnd = 0;
      mix();
    }
    if (nextTime < t) nextTime = t + .035;
    const eighth = 30 / (inBattle ? 112 : 78);
    while (nextTime < t + .23) {
      score(nextTime, eighth);
      nextTime += eighth;
    }
  }

  function fx(name) {
    if (!enabled || document.hidden || session?.mic) return;
    unlock();
    if (!ctx) return;
    const t = ctx.currentTime + .006;
    const hit = (delay, hz, end, length, amount, kind = 'sine', pan = 0) =>
      tone(effects, t + delay, kind, hz, length, amount, .004, pan, end);
    const shine = (delay, key, amount = .16, length = 1) => {
      hit(delay, midi(key), 0, length, amount, 'bell', .17);
      hit(delay + .012, 2.014 * midi(key), 0, length * .64, amount * .34, 'sine', -.27);
    };
    switch (name) {
      case 'click':
        hit(0, 960, 610, .075, .085);
        hit(.009, 1570, 1564, .14, .046);
        break;
      case 'attack':
      case 'crit': {
        const heavy = name === 'crit';
        air(effects, t, 390, 6200, .25, .54, 1.8, -.48, .082);
        air(effects, t + .075, 5300, 280, .28, .34, .8, .44);
        hit(.055, 760, 141, .17, .15, 'triangle', .22);
        drum(effects, t + .108, heavy ? 72 : 95, heavy ? .56 : .37);
        hit(.115, 1440, 1120, .42, .112, 'bell', .38);
        hit(.118, 2390, 2240, .38, .068, 'sine', .31);
        if (heavy) {
          air(effects, t + .17, 2000, 62, .76, .58, .64, .08);
          hit(.16, 108, 34, .8, .45);
          [74, 81, 86, 93].forEach((key, i) => shine(.17 + i * .045, key, .138, .92));
        }
        break;
      }
      case 'hurt':
        drum(effects, t, 88, .50);
        air(effects, t, 1250, 76, .52, .53, .75, -.28);
        hit(.023, 260, 57, .48, .21, 'horn', -.2);
        hit(.035, 132, 36, .60, .39);
        break;
      case 'break':
        air(effects, t, 7600, 440, .51, .34, .67);
        drum(effects, t + .022, 68, .43);
        [87, 95, 90, 100, 84, 91, 88, 81].forEach((key, i) =>
          hit(.01 + i * i * .008, midi(key), midi(key - 2), .65, .134 - i * .012, 'bell', i % 2 ? .47 : -.47));
        break;
      case 'win':
      case 'level':
      case 'lose': {
        const theme = name === 'win' ? [62, 69, 74, 78, 81, 86] :
          name === 'lose' ? [69, 65, 64, 57] : [69, 74, 78, 81, 86, 90];
        const pace = name === 'win' ? .124 : name === 'lose' ? .24 : .073;
        const end = pace * (theme.length - 1);
        fanfareEnd = t + end + .93;
        mix();
        theme.forEach((key, i) => {
          const d = i * pace;
          shine(d, key, name === 'lose' ? .098 : .145, 1.74);
          if (name !== 'level')
            tone(effects, t + d, 'horn', midi(key - 12), 1.08, .144, .042, -.2);
        });
        if (name !== 'level') drum(effects, t + end, 69, .34);
        const chord = name === 'lose' ? [38, 53, 57, 64] : [50, 57, 66, 74];
        chord.forEach((key, i) => tone(effects, t + end, 'strings', midi(key), 2.45, .113, .075, i % 2 ? -.4 : .4, 0, .3));
        break;
      }
    }
  }

  // All speech and microphone interactions are mutually exclusive. Late callbacks
  // from the previous question cannot change the active score or keep a mic open.
  function stopVoice() {
    session?.abort();
  }

  function runVoice(mic, start) {
    stopVoice();
    return new Promise((resolve, reject) => {
      const job = {
        mic,
        abort: () => end(null, new DOMException('已取消', 'AbortError'))
      };
      session = job;
      mix();
      function end(value, error) {
        if (session !== job) return;
        session = null;
        clearTimeout(job.timeout);
        try { job.release?.(); } catch {}
        mix();
        if (error) reject(error);
        else resolve(value);
      }
      try { start(job, end); } catch (err) { end(null, err); }
    });
  }

  function systemVoice(job, end, text, slow) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return end(false);
    const synth = window.speechSynthesis;
    const voice = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang));
    const chosen = voices.find(v => v.localService && /^en[-_]US/i.test(v.lang))
      || voices.find(v => v.localService) || voices[0];
    voice.lang = chosen?.lang || 'en-US';
    if (chosen) voice.voice = chosen;
    voice.rate = slow ? .68 : .88;
    voice.onend = () => end(true);
    voice.onerror = () => end(false);
    job.release = () => {
      voice.onend = voice.onerror = null;
      if (synth.speaking || synth.pending) synth.cancel();
    };
    job.timeout = setTimeout(() => end(false), Math.max(12000, text.length * 215));
    synth.speak(voice);
  }

  // Phone browsers only let an element start by itself after a tap has played it.
  // Keep one element for every clip, and open it with silence on the first touch.
  let player, primed = false;
  const gestures = ['touchend', 'pointerup', 'click', 'keydown'];
  const silence = (() => {
    const rate = 8000, bytes = new Uint8Array(44 + rate).fill(128), view = new DataView(bytes.buffer);
    [[0, 'RIFF'], [8, 'WAVE'], [12, 'fmt '], [36, 'data']].forEach(([at, s]) =>
      [...s].forEach((c, i) => { bytes[at + i] = c.charCodeAt(0); }));
    view.setUint32(4, 36 + rate, true); view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, rate, true); view.setUint32(28, rate, true);
    view.setUint16(32, 1, true); view.setUint16(34, 8, true); view.setUint32(40, rate, true);
    return 'data:audio/wav;base64,' + btoa(String.fromCharCode(...bytes));
  })();
  function prime() {
    if (primed || session) return;
    player ??= new Audio();
    player.src = silence;
    try {
      player.play()?.then(() => { primed = true; if (!session) player.pause(); }, () => {});
    } catch {}
  }
  gestures.forEach(name => document.addEventListener(name, prime, true));

  function media(job, end, url, rate, fallback) {
    const audio = player ??= new Audio();
    let detached = false, watch;
    job.release = () => {
      detached = true;
      clearInterval(watch);
      gestures.forEach(name => document.removeEventListener(name, attempt, true));
      audio.onended = audio.onerror = null;
      audio.pause();
      if (url.startsWith('blob:')) URL.revokeObjectURL(url);
    };
    const fail = () => {
      if (session !== job || detached) return;
      if (!fallback) return end(false);
      clearTimeout(job.timeout);
      job.release();
      try { fallback(); } catch { end(false); }
    };
    audio.onended = () => end(true);
    audio.onerror = fail;
    audio.src = url;
    audio.defaultPlaybackRate = audio.playbackRate = rate;
    audio.preservesPitch = true;
    job.timeout = setTimeout(fail, 60000);
    // Recordings carry no length, and a browser may never report their end.
    // Finish once the sound has stood still, so self-assessment cannot get stuck.
    if (url.startsWith('blob:')) {
      let last = 0, still = 0;
      watch = setInterval(() => {
        still = audio.currentTime === last ? still + 1 : 0;
        last = audio.currentTime;
        if (still >= 8) end(last > 0);
      }, 400);
    }
    attempt();
    function attempt() {
      try {
        audio.play()?.then(() => { primed = true; }, err => {
          if (session !== job || detached) return;
          if (err?.name !== 'NotAllowedError') return fail();
          // Refused before any touch: start on the very next one instead of giving up.
          clearTimeout(job.timeout);
          job.timeout = setTimeout(() => end(false), 6000);
          gestures.forEach(name => document.addEventListener(name, attempt, {capture: true, once: true}));
        });
      } catch { fail(); }
    }
  }

  function say(text, slow = false) {
    text = (Array.isArray(text) ? text.join(' ') : String(text || '')).trim();
    if (!text) return Promise.resolve(false);
    return runVoice(false, (job, end) => {
      const fallback = () => systemVoice(job, end, text, slow);
      const key = text.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ');
      const clip = window.VoiceFiles?.[key];
      if (typeof clip === 'string') media(job, end, new URL(clip, voiceDir).href, slow ? .8 : 1, fallback);
      else fallback();
    }).catch(() => false);
  }

  function play(blob) {
    return runVoice(false, (job, end) =>
      media(job, end, URL.createObjectURL(blob), 1)).catch(() => false);
  }

  const singles = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  const tens = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  const numerals = new Set([...singles,...tens]);
  function numberWords(s) {
    const n=Number(s);
    return n<20?singles[n]:tens[Math.floor(n/10)]+(n%10?' '+singles[n%10]:'');
  }
  function words(text) {
    return String(text ?? '').toLowerCase().replace(/[’‘]/g, "'")
      .replace(/\b\d{1,2}\b/g,numberWords)
      .replace(/\bits\b/g, 'it is')
      .replace(/\b(it|that|what|there|he|she)'s\b/g, '$1 is')
      .replace(/\b(i)'m\b/g, '$1 am')
      .replace(/\b(i|you|we|they|she|he)'d\b/g, '$1 would')
      .replace(/\b(i|you|we|they|she|he)'ll\b/g, '$1 will')
      .replace(/\b(we|you|they)'re\b/g, '$1 are')
      .replace(/\b(can)'t\b/g, '$1 not')
      .replace(/\bcannot\b/g, 'can not')
      .replace(/\b([a-z]+)n't\b/g, '$1 not')
      .replace(/'/g, '').match(/[a-z0-9]+/g) || [];
  }

  // The recognizer supplies text, not phonemes. Give soft credit for likely
  // spelling variants of the same sound, never for an arbitrary length match.
  function distance(expected, actual) {
    let row = Array.from({length: actual.length + 1}, (_, i) => i);
    for (let i = 0; i < expected.length; i++) {
      const next = [i + 1];
      for (let j = 0; j < actual.length; j++)
        next.push(Math.min(row[j + 1] + 1, next[j] + 1, row[j] + Number(expected[i] !== actual[j])));
      row = next;
    }
    return row[actual.length];
  }
  const weak = new Set(('a an the my our your his her it this that these those i you we they he she ' +
    'do does did am is are was were and or in on at of for to lets us').split(' '));
  const content = list => list.filter(w => !weak.has(w));
  const plural = word => /[^aeiou]y$/.test(word) ? word.slice(0, -1) + 'ies' :
    /(?:s|x|z|sh|ch)$/.test(word) ? word + 'es' : word + 's';
  const same = (a, b) => a === b || (Math.min(a.length, b.length) >= 3 &&
    (plural(a) === b || plural(b) === a));
  function soundKey(word) {
    return word.replace(/^wr/, 'r').replace(/^kn/, 'n').replace(/ph/g, 'f')
      .replace(/ck|c(?=[aou])/g, 'k').replace(/ee|ea/g, 'i')
      .replace(/oo/g, 'u').replace(/oar/g, 'or').replace(/ey$/, 'ay')
      .replace(/([^aeiou])e$/, '$1').replace(/(.)\1+/g, '$1');
  }
  // A second, coarser key for common ASR spellings of a child's pronunciation.
  // Use only for longer words, after excluding other vocabulary and numbers.
  function nearKey(word) {
    return soundKey(word).replace(/ing$/, 'in').replace(/igh/g, 'i')
      .replace(/ou?r/g, 'or').replace(/ph/g, 'f').replace(/th/g, 's')
      .replace(/[vw]/g, 'v').replace(/[lr]/g, 'l').replace(/[sz]/g, 's')
      .replace(/(.)\1+/g, '$1');
  }
  // Protect actual contrasts from the current course, even when their spelling
  // is close. The evaluator contains no list of unit answers.
  let loaded, vocabulary;
  function lexicon() {
    if (!vocabulary || loaded !== window.COURSES) {
      loaded = window.COURSES;
      vocabulary = new Set((loaded || []).flatMap(unit =>
        (unit.vocab || []).map(([term]) => words(term).join(' '))));
    }
    return vocabulary;
  }
  function credit(a, b) {
    if (a === b) return 100;
    if (numerals.has(a) || numerals.has(b)) return 0;
    if (same(a, b)) return 96;
    if (lexicon().has(b)) return 0;
    const one = soundKey(a), two = soundKey(b);
    if (one === two && one.length >= 2) return 94;
    if (a.length >= 4 && b.length >= 3) {
      const x=nearKey(a), y=nearKey(b);
      if (x.length >= 3 && x===y) return 90;
      // Permit one more uncertain sound in longer words, but keep the onset.
      if (x.length >= 6 && y.length >= 5 && x[0]===y[0] &&
          Math.abs(x.length-y.length)<=1 && distance(x,y)<=1) return 83;
    }
    if (a.length === 3 && b.length === 3 && nearKey(a) === nearKey(b)) return 86;
    if (a.length < 4 || b.length < 3 || one[0] !== two[0]) return 0;
    const limit = a.length >= 8 && one[1] === two[1] ? 2 : 1;
    if (Math.abs(a.length - b.length) > limit) return 0;
    return distance(a, b) <= limit ? 84 : 0;
  }

  // Only transcriptions get sound-alike handling. Keep the raw transcript
  // for feedback, and keep every written answer out of this path.
  function spokenWords(text, expected) {
    let input = text.replace(/\b(do|does|did|is|are|was|were|would|could|should)nt\b/gi, '$1 not')
      .replace(/\bcant\b/gi, 'can not').replace(/\bim\b/gi,'i am')
      .replace(/\b(you|they)re\b/gi,'$1 are');
    if(expected.includes('yuan'))input=input.replace(/(?:¥|￥)\s*(\d{1,2})\b(?!\s*yuan)/g,'$1 yuan');
    if(expected.includes('ms'))input=input.replace(/\b(?:miz|miss|mis|m\s+s)\b/gi,'ms');
    if(expected.includes('bow'))input=input.replace(/\bbeau\b/gi,'bow');
    if(expected.includes('bows'))input=input.replace(/\b(?:beaus|beaux)\b/gi,'bows');
    if(expected.includes('pair'))input=input.replace(/\bpear\b/gi,'pair');
    if (expected.includes('their') && !expected.includes('they'))
      input = input.replace(/\bthey['’]re\b/gi, 'their');
    const result = words(input).filter(w => !/^(u+h+|u+m+|e+r+m*|h+m+|a+h+|m{2,}|eh+)$/.test(w));
    // In "too close to", only one of the two /tuː/ sounds is an intensifier.
    const too = expected.indexOf('too');
    if (too >= 0 && !result.includes('too')) {
      const isToo = w => w === 'to' || w === 'two' || w === '2';
      let at = result.findIndex((w, i) => isToo(w) && result[i+1] === expected[too+1]);
      if (at < 0 && !expected.includes('to') && !expected.includes('two')) at = result.findIndex(isToo);
      if (at >= 0) result[at] = 'too';
    }
    return result.map(w => {
      if (!expected.includes(w)) {
        const alt = aliases.get(w);
        if (alt && expected.includes(alt)) return alt;
        if ((w === 'to' || w === 'too') && expected.includes('two')) return 'two';
        if (w === 'for' && expected.includes('four')) return 'four';
      }
      if (w === 'there' && expected.includes('their') && !expected.includes('there')) return 'their';
      if (w === 'sum' && expected.includes('some')) return 'some';
      if (w === 'here' && expected.includes('hear') && !expected.includes('here')) return 'hear';
      if (w === 'right' && expected.includes('write') && !expected.includes('right')) return 'write';
      if (w === 'no' && expected.length===1 && expected[0]==='know') return 'know';
      if (w === '3' && expected.includes('three')) return 'three';
      if (w === '6' && expected.includes('six')) return 'six';
      if ((w === 'chee' || w === 'qi') && expected.includes('chi')) return 'chi';
      if (w === 'y' && expected.includes('why')) return 'why';
      if (w === 'knot' && expected.includes('not')) return 'not';
      return w;
    });
  }

  const aliases = new Map([
    ['nayber','neighbour'], ['naybor','neighbour'], ['rite','write'], ['hi','high'],
    ['bee','be'], ['sea','see'], ['eye','i'], ['dun','done'], ['yea','yeah'],
    ['oar','or'], ['fourty','forty'], ['ate','eight'], ['ewe','you'],
    ['shoo','shoe'], ['tale','tail'], ['yooan','yuan'], ['won','one'],
    ['folty','forty'], ['foul','four'], ['sweeter','sweater'], ['festivul','festival']
  ]);
  // Unstressed words often disappear from short utterances. Never ignore
  // them in isolation, when explicitly practised, or in a negative contrast.
  const light = new Set('can could would should will me him them please very really also just be with'.split(' '));
  const polarity = new Set(['not','never','no']);
  function trimRestarts(tokens,expected) {
    const out=[];
    for (let i=0; i<tokens.length; i++) {
      // ASR may keep a false start such as "fea... feel".
      if (tokens[i].length>=2 && !expected.includes(tokens[i]) && !polarity.has(tokens[i]) &&
          !lexicon().has(tokens[i]) && !numerals.has(tokens[i]) &&
          expected.includes(tokens[i+1]) && tokens[i+1].startsWith(tokens[i])) continue;
      out.push(tokens[i]);
      for (let n=Math.min(8,Math.floor(out.length/2)); n>0; n--) {
        const tail=out.slice(-n);
        if (tail.every((w,j)=>out[out.length-2*n+j]===w) &&
            !tail.some(w=>expected.indexOf(w)!==expected.lastIndexOf(w))) {
          out.splice(-n);
          break;
        }
      }
    }
    return out;
  }

  // "se moon", "wis me", "fol a rest": an accent on a small word should not
  // read as an extra, unrelated word. Only small words from the target qualify.
  const accent = w => w.replace(/^d(?!o)/,'th').replace(/th/g,'s').replace(/z/g,'s')
    .replace(/r/g,'l').replace(/v/g,'w').replace(/^sa$/,'se').replace(/f$/,'s');
  function smallWord(w, expected) {
    if (expected.includes(w) || polarity.has(w) || numerals.has(w) || lexicon().has(w)) return w;
    return expected.find(v => (weak.has(v) || light.has(v)) && accent(v) === accent(w)) || w;
  }

  function evaluate(target, transcript, focus) {
    const text = String(transcript ?? '').trim();
    const expected = words(target);
    const spoken = spokenWords(text, expected).map(w => smallWord(w, expected));
    const tokens = [];
    for (let i = 0; i < spoken.length; i++) {
      let w = spoken[i];
      // Some devices split a compound into two words. Join only if the
      // expected form or course lexicon supports the full compound.
      const pair = w + spoken[i + 1];
      if (i + 1 < spoken.length && (expected.some(v => same(v, pair)) || lexicon().has(pair))) {
        w = pair;
        i++;
      } else if (!expected.includes(w) && !lexicon().has(w) &&
                 expected.some((v,j)=>j && expected[j-1]+v===w)) {
        const j=expected.findIndex((v,k)=>k && expected[k-1]+v===w);
        tokens.push(expected[j-1]);
        w=expected[j];
      }
      if (w !== tokens.at(-1) || expected.indexOf(w) !== expected.lastIndexOf(w)) tokens.push(w);
    }
    const keys = new Set(content(words(Array.isArray(focus) ? focus.join(' ') : focus)));
    const important = content(expected);
    const amount = important.some(w=>numerals.has(w));
    const skip = w => (light.has(w) || (amount && w==='yuan')) && !keys.has(w);
    const core = important.filter(w=>!skip(w));
    const need = core.length ? core : important.length ? important : expected;
    const spokenCore = important.length ? content(tokens) : tokens;
    const heard = trimRestarts(core.length ? spokenCore.filter(w=>!skip(w)) : spokenCore,need);
    if (!need.length || !heard.length) return {ok:false, score:0, text, missing:need[0]};
    // "Why don't we …?" and "Why not …?" both suggest an action.
    // Omitting "not" turns that suggestion into a different question.
    const suggestion = need[0] === 'why' && need[1] === 'not';
    if (suggestion) {
      keys.add('why');
      keys.add('not');
      if (need[2]) keys.add(need[2]);
      const object = need.slice(3).find(w=>!['some','our','more','a'].includes(w));
      if (object) keys.add(object);
    }
    if (need.includes('chi')) {
      keys.add('chi');
      for (const number of ['three', 'six']) if (need.includes(number)) keys.add(number);
    }
    for(const n of need)if(numerals.has(n)||polarity.has(n)||['before','after','earlier','later'].includes(n))keys.add(n);
    const priceQuestion=expected[0]==='how'&&expected[1]==='much';
    if (priceQuestion) {
      keys.add('how'); keys.add('much');
      if (need[2]) keys.add(need[2]);
    }
    let total = 0, hits = 0, next = 0, missing, missedKey = false;
    for (const word of need) {
      let best = 0, index;
      for (let i = next; i < heard.length; i++) {
        const value = credit(word, heard[i]);
        if (value > best) { index = i; best = value; }
        if (best === 100) break;
      }
      if (best) {
        next = index + 1;
        total += best;
        hits++;
      } else {
        missing ??= word;
        if (keys.has(word)) missedKey = true;
      }
    }
    // Keep the phrase ending on short prompts (e.g. "watch a lion dance").
    // A dropped word is much less concerning than replacing it with a
    // different content word. Don't allow a substitution as two omissions.
    const maxOmissions = Math.min(need.length-1,Math.floor(need.length*0.4));
    const incomplete = hits<need.length && (heard.length>hits ||
      (need.length<=3 && missing===need.at(-1)));
    const wrongSuggestion = suggestion && (heard[0] !== 'why' || heard[1] !== 'not' ||
      heard.slice(2).includes('not') || (hits < need.length && heard.length > hits));
    const priceReply=expected.includes('yuan') && ['it','they'].includes(expected[0]);
    const wrongForm=(priceQuestion || priceReply) && (expected.includes('is') && tokens.some(w=>w==='are'||w==='they') ||
      expected.includes('are') && tokens.some(w=>w==='is'||w==='it'));
    const conflict = wrongForm || wrongSuggestion || heard.some(w => (polarity.has(w) || numerals.has(w) || lexicon().has(w)) &&
      !need.some(v => same(v,w)));
    const ok = !conflict && !missedKey && !incomplete && hits >= need.length - maxOmissions &&
      heard.length - hits <= maxOmissions && !(expected.length >= 3 && tokens.length === 1);
    const percent = Math.round(total / Math.max(need.length, heard.length));
    const exact = expected.join(' ') === words(text).join(' ');
    const score=ok ? exact ? 100 : Math.min(98,Math.max(80,percent)) : Math.min(79,percent);
    return {ok, score, text, missing, conflict};
  }

  const Recognizer = window.SpeechRecognition || window.webkitSpeechRecognition;
  let serviceDown = false;
  function canRecognize() {
    return !!(window.isSecureContext && Recognizer && !serviceDown);
  }
  function canRecord() {
    return !!(window.isSecureContext && navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  }

  const insecure = '请从 HTTPS 网页或本机 localhost 打开，才能使用麦克风。';
  const denied = '未获麦克风权限，请在浏览器或系统设置中允许本站使用麦克风。';
  const unavailable = '没有可用麦克风，请检查设备和系统权限。';
  const recognitionErrors = {
    'not-allowed': denied,
    'service-not-allowed': '浏览器未授权语音识别服务，可改用录音自评。',
    'network': '语音识别服务连接失败，可改用录音自评。',
    'language-not-supported': '设备未安装英文识别服务，可改用录音自评。',
    'audio-capture': unavailable,
    'no-speech': '没有听清，请靠近麦克风再试一次。'
  };
  function recognize(target, focus) {
    return runVoice(true, (job, end) => {
      if (!canRecognize()) return end(null, new Error(window.isSecureContext ? '此设备无法识别语音，可改用录音自评。' : insecure));
      const recognizer = new Recognizer();
      recognizer.lang = 'en-US';
      recognizer.interimResults = false;
      recognizer.continuous = false;
      recognizer.maxAlternatives = 3;
      const fail = type => {
        if (session !== job) return;
        if (type !== 'no-speech' && type !== 'aborted') serviceDown = true;
        end(null, new Error(recognitionErrors[type] || '语音识别不可用，可改用录音自评。'));
      };
      recognizer.onresult = event => {
        const results = Array.from(event.results);
        const primary = results.map(result => result[0]?.transcript || '').join(' ').trim();
        if (!words(primary).length) return fail('no-speech');
        const first = evaluate(target, primary, focus);
        // A clearly recognized different vocabulary item is meaningful.
        // Don't override it with a weak guess further down the ASR list.
        if (!first.ok && !first.conflict && results.length === 1 && !lexicon().has(words(primary).join(' '))) {
          const [best, ...others] = Array.from(results[0]);
          for (const alternative of others.slice(0, 2)) {
            if (best.confidence && alternative.confidence &&
                best.confidence - alternative.confidence > .22) continue;
            const retry = evaluate(target, alternative.transcript, focus);
            if (retry.ok) return end(retry);
          }
        }
        end(first);
      };
      recognizer.onerror = event => fail(event.error);
      recognizer.onend = () => fail('no-speech');
      job.release = () => {
        recognizer.onresult = recognizer.onerror = recognizer.onend = null;
        recognizer.abort();
      };
      job.timeout = setTimeout(() => fail('network'), 18000);
      try { recognizer.start(); } catch (err) { fail(err.name === 'NotAllowedError' ? 'not-allowed' : 'unknown'); }
    });
  }

  function record() {
    return runVoice(true, (job, end) => {
      if (!canRecord()) return end(null, new Error(window.isSecureContext ? '浏览器不支持录音，请更换系统浏览器。' : insecure));
      job.finish = () => end(null, new Error('麦克风尚未就绪，请允许录音后重试。'));
      job.timeout = setTimeout(job.finish, 30000);
      navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}}).then(stream => {
        const close = () => stream.getTracks().forEach(track => track.stop());
        if (session !== job) return close();
        job.release = close;
        const chunks = [];
        // The browser default is intentional: iOS can record MP4, Chromium commonly uses WebM.
        const recorder = new MediaRecorder(stream);
        recorder.ondataavailable = event => { if (event.data?.size) chunks.push(event.data); };
        recorder.onerror = () => end(null, new Error('录音失败，请检查麦克风后重试。'));
        recorder.onstop = () => {
          if (!chunks.length) return end(null, new Error('录音为空，请重新录制。'));
          end(new Blob(chunks, {type: recorder.mimeType || chunks[0].type}));
        };
        job.finish = () => {
          if (recorder.state === 'recording') recorder.stop();
        };
        job.release = () => {
          recorder.ondataavailable = recorder.onerror = recorder.onstop = null;
          try { job.finish(); } finally { close(); }
        };
        recorder.start();
        clearTimeout(job.timeout);
        job.timeout = setTimeout(job.finish, 12000);
      }).catch(err => {
        const blocked = ['NotAllowedError', 'SecurityError'].includes(err.name);
        end(null, new Error(blocked ? denied : unavailable));
      });
    });
  }

  function finishRecord() {
    session?.finish?.();
  }

  // Reject empty recordings when the local codec supports decoding. A codec
  // error alone is inconclusive, so still allow playback-based self-review.
  async function silent(blob) {
    if (!blob?.size) return true;
    try {
      const ctx = new OfflineAudioContext(1, 1, 16000);
      const audio = await ctx.decodeAudioData(await blob.arrayBuffer());
      const samples = audio.getChannelData(0);
      let audible = 0;
      for (let i = 0; i < samples.length; i += 320) {
        let sum = 0;
        for (let j = i; j < Math.min(i + 320, samples.length); j++) sum += samples[j] * samples[j];
        if (sum / 320 > .000012 && ++audible >= 4) return false;
      }
      return true;
    } catch { return false; }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopVoice();
    runClock();
  });
  window.addEventListener('pagehide', stopVoice);
  window.Sound = Object.freeze({
    unlock, setEnabled, battle, fx, say, recognize, record, finishRecord, play,
    canRecognize, canRecord, stopVoice, evaluate, silent
  });
})();
