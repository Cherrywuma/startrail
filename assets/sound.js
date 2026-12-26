/* Original procedural score, combat sounds and one-at-a-time speech sessions. */
(() => {
  'use strict';

  const voiceDir = new URL('voice/', document.currentScript?.src || document.baseURI);
  const manifest = document.createElement('script');
  manifest.src = new URL('index.js?v=xie5', voiceDir).href;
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

  let brisk = false; // battles read a little faster than the textbook pages
  function battle(value) {
    brisk = !!value;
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
    calls++;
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

  function systemVoice(job, end, text, slow, lang = 'en-US') {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return end(false);
    const synth = window.speechSynthesis;
    const voice = new SpeechSynthesisUtterance(text);
    const chinese = lang === 'zh-CN';
    const voices = synth.getVoices().filter(v => chinese ? /^(zh[-_](CN|Hans)|cmn)/i.test(v.lang) : /^en([-_]|$)/i.test(v.lang));
    const chosen = voices.find(v => v.localService && v.lang.replace("_", "-") === lang)
      || voices.find(v => v.localService) || voices[0];
    voice.lang = chosen?.lang || lang;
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
    let detached = false;
    job.release = () => {
      detached = true;
      gestures.forEach(name => document.removeEventListener(name, attempt, true));
      audio.onended = audio.onerror = null;
      audio.pause();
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

  function readPrompt(text) {
    return runVoice(false, (job, end) => systemVoice(job, end, text, false, 'zh-CN'));
  }

  function say(text, slow = false, partner = false) {
    text = (Array.isArray(text) ? text.join(' ') : String(text || '')).trim();
    if (!text) return Promise.resolve(false);
    return runVoice(false, (job, end) => {
      const fallback = () => systemVoice(job, end, text, slow);
      const key = text.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ');
      const clip = partner && window.VoiceFiles?.['b|' + key] || window.VoiceFiles?.[key];
      if (typeof clip === 'string') media(job, end, new URL(clip, voiceDir).href, slow ? .8 : brisk ? 1.12 : 1, fallback);
      else fallback();
    }).catch(() => false);
  }

  // Speech is a yes or no: is somebody speaking now? Sound is measured on this
  // device only. Nothing is transcribed or sent. Only the speaking task records, so a
  // parent can play it back once. That recording stays in memory and goes with the page.
  let micContext, micStream, analyser, samples, meter, noise = .004, lost = false, opening = 0, calls = 0;
  const insecure = '请从 HTTPS 网页打开，才能使用麦克风。';
  const denied = '麦克风没有打开。请在浏览器设置里允许本站使用麦克风。';
  const canListen = () => !!(window.isSecureContext && navigator.mediaDevices?.getUserMedia);
  const micReady = () => !!micStream?.getAudioTracks().some(t => t.readyState === 'live') && !lost;

  async function openMic() {
    if (micReady()) { micContext.resume().catch(() => {}); return true; }
    if (!canListen()) throw new Error(insecure);
    closeMic();
    const turn = ++opening;
    const Device = window.AudioContext || window.webkitAudioContext;
    micContext ??= new Device();
    micContext.resume().catch(() => {});
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch {}
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}});
    } catch (err) {
      throw new Error(['NotAllowedError', 'SecurityError'].includes(err.name) ? denied : '没有找到可用的麦克风。');
    }
    if (turn !== opening) {
      stream.getTracks().forEach(track => track.stop());
      const gone = new Error('已停止'); gone.name = 'AbortError'; throw gone;
    }
    micStream = stream; lost = false; noise = .004;
    stream.getAudioTracks().forEach(track => { track.onended = () => { if (micStream === stream) lost = true; }; });
    analyser = micContext.createAnalyser();
    analyser.fftSize = 2048;
    samples = new Float32Array(analyser.fftSize);
    const mute = micContext.createGain();
    mute.gain.value = 0;
    micContext.createMediaStreamSource(stream).connect(analyser);
    analyser.connect(mute); mute.connect(micContext.destination);
    // Learn the room while nobody has been asked to speak and no clip is playing.
    meter = setInterval(() => { if (!session) { const {rms} = measure(); if (rms) noise += (rms - noise) * (rms < noise ? .3 : .04); } }, 60);
    return true;
  }

  let recorder = null;
  function startRec() {
    recorder = null;
    if (!micReady() || typeof MediaRecorder !== 'function') return false;
    try {
      const kind = ['audio/mp4', 'audio/webm'].find(t => MediaRecorder.isTypeSupported?.(t)), parts = [];
      const r = new MediaRecorder(micStream, kind ? {mimeType: kind, audioBitsPerSecond: 48000} : undefined);
      r.ondataavailable = e => { if (e.data?.size) parts.push(e.data); };
      r.start();
      recorder = {r, parts};
      return true;
    } catch { return false; }
  }
  // Resolves a Blob, or null when this phone cannot record.
  function stopRec() {
    const job = recorder;
    recorder = null;
    if (!job) return Promise.resolve(null);
    return new Promise(done => {
      const end = () => done(job.parts.length ? new Blob(job.parts, {type: job.r.mimeType || 'audio/mp4'}) : null);
      // The phone may have cut the microphone off already. Keep what it caught.
      if (job.r.state === 'inactive') return end();
      job.r.onstop = end; setTimeout(end, 1500);
      try { job.r.stop(); } catch { end(); }
    });
  }

  function closeMic() {
    opening++;
    clearInterval(meter);
    micStream?.getTracks().forEach(track => { track.onended = null; track.stop(); });
    micStream = analyser = null;
    micContext?.suspend().catch(() => {});
    try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch {}
  }

  // Loudness, and whether the sound has the steady pitch of a voice (75 to 500 Hz).
  // A clap, a knock or rustling is loud but has no pitch.
  function measure() {
    if (!analyser) return {rms: 0, pitch: 0, voiced: false};
    analyser.getFloatTimeDomainData(samples);
    const jump = Math.max(1, Math.round(micContext.sampleRate / 8000)), rate = micContext.sampleRate / jump;
    const x = [];
    for (let i = 0; i + jump <= samples.length; i += jump) {
      let sum = 0;
      for (let j = 0; j < jump; j++) sum += samples[i + j];
      x.push(sum / jump);
    }
    const mean = x.reduce((a, b) => a + b, 0) / x.length;
    let power = 0;
    for (let i = 0; i < x.length; i++) { x[i] -= mean; power += x[i] * x[i]; }
    const rms = Math.sqrt(power / x.length);
    let best = 0, pitch = 0;
    const from = Math.floor(rate / 500), to = Math.min(Math.ceil(rate / 75), Math.floor(x.length * .6));
    for (let lag = from; lag <= to && power; lag++) {
      let cross = 0, a = 0, b = 0;
      for (let i = 0; i + lag < x.length; i++) { cross += x[i] * x[i + lag]; a += x[i] * x[i]; b += x[i + lag] * x[i + lag]; }
      const match = cross / Math.sqrt(a * b || 1);
      if (match > best) { best = match; pitch = lag; }
    }
    return {rms, pitch, voiced: best > .55};
  }

  // Resolves {ok}. "wait" is the time allowed to begin; a started sentence may finish.
  function hearVoice({need = .3, wait = 8, onLevel} = {}) {
    return runVoice(true, (job, end) => {
      const began = performance.now();
      let last = began, spoken = 0, lastVoice = 0, lastPitch = 0, peak = 0, run = 0, burst = 0, top = 0;
      // The vowel in "six" lasts about a tenth of a second.
      const hold = need < .2 ? .1 : .15;
      const pitches = [];
      const tick = setInterval(() => {
        const now = performance.now(), dt = Math.min(.12, (now - last) / 1000);
        last = now;
        if (!micReady()) return end(null, new Error('麦克风断开了，请重新开始听。'));
        if (micContext.state !== 'running') micContext.resume().catch(() => {});
        const {rms, voiced, pitch} = measure();
        peak = Math.max(peak, rms);
        const gate = Math.max(.007, noise * 2.6);
        if (rms > gate && voiced) { lastPitch = now; top = Math.max(top, rms); if (rms > top * .3) run += dt; pitches.push(pitch); }
        const speaking = rms > gate && now - lastPitch < 170;
        // A knock dies away at once. Only a sound that holds its pitch joins the total.
        if (speaking) {
          burst += dt;
          if (run >= hold) { spoken += burst; burst = 0; lastVoice = now; }
        } else {
          run = burst = top = 0;
          noise += (rms - noise) * (rms < noise ? .2 : .015);
        }
        const elapsed = (now - began) / 1000, quiet = lastVoice ? (now - lastVoice) / 1000 : elapsed;
        onLevel?.({level: Math.min(1, rms / (gate * 4)), left: Math.max(0, 1 - elapsed / wait), started: spoken >= .1, share: Math.min(1, spoken / need)});
        if (spoken >= need && (quiet > .42 || spoken > need * 3 + 2)) {
          // A machine holds one note. A voice moves, even in a short sentence.
          const middle = [...pitches].sort((a, b) => a - b)[pitches.length >> 1];
          const flat = pitches.filter(v => Math.abs(v - middle) <= 1).length / pitches.length;
          if (spoken < 1.2 || flat < .92) return end({ok: true, spoken, flat});
          spoken = 0; pitches.length = 0;
        }
        if (elapsed > wait && (quiet > .6 || elapsed > wait + 7)) end({ok: spoken >= need * .75, spoken, dead: peak < 1e-5});
      }, 40);
      job.release = () => clearInterval(tick);
    });
  }

  // Practice scenes ask with one tap. Opening the microphone needs that tap on phones.
  const needFor = text => {
    const count = String(text || '').trim().split(/\s+/).length;
    return count < 2 ? .13 : Math.min(.8, .16 + count * .09);
  };
  async function recognize(target) {
    const call = ++calls;
    await openMic();
    if (call !== calls) { const gone = new Error('已停止'); gone.name = 'AbortError'; throw gone; }
    const result = await hearVoice({need: needFor(target), wait: 8});
    if (!result.ok) throw new Error('没有听到声音。靠近一点，大声再读一次。');
    return result;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stopVoice(); closeMic(); }
    runClock();
  });
  window.addEventListener('pagehide', () => { stopVoice(); closeMic(); });
  window.Sound = Object.freeze({
    unlock, setEnabled, battle, fx, say, readPrompt, stopVoice,
    openMic, closeMic, startRec, stopRec, micReady, canListen, hearVoice, recognize, needFor
  });
})();
