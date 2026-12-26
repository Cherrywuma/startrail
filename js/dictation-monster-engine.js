// StarTrail Multi-Grade Dictation Boss & Anthropomorphic Error Monster Engine
// 100% pure frontend, grade-isolated storage, non-invasive to existing Grade 5 code.
(() => {
  'use strict';

  const STORAGE_PREFIX = 'st_upgrade_v1_';
  const getKey = (grade, name) => `${STORAGE_PREFIX}g${grade}_${name}`;

  const state = {
    grade: Number(localStorage.getItem(STORAGE_PREFIX + 'active_grade')) || 5,
    timerId: null,
    remaining: 0,
    isSpeaking: false,
    session: null
  };

  // --- Storage Helpers (Isolated by Grade) ---
  function loadMonsters(grade = state.grade) {
    try { return JSON.parse(localStorage.getItem(getKey(grade, 'monsters')) || '{}'); }
    catch { return {}; }
  }
  function saveMonsters(map, grade = state.grade) {
    localStorage.setItem(getKey(grade, 'monsters'), JSON.stringify(map));
    refreshGlobalDebuff();
  }
  function loadArchive(grade = state.grade) {
    try { return JSON.parse(localStorage.getItem(getKey(grade, 'archive')) || '[]'); }
    catch { return []; }
  }
  function saveArchive(list, grade = state.grade) {
    localStorage.setItem(getKey(grade, 'archive'), JSON.stringify(list));
  }

  // --- Monster Persona & Evolution ---
  function getMonsterMeta(subject, totalMisses) {
    const persona = subject === '数学' ? '捣蛋进位妖'
      : subject === '英语' ? '乱序章鱼怪'
      : '偷笔画怪';

    if (totalMisses >= 3) {
      return { tier: 3, title: `顽固大魔王·${persona}`, icon: '👹', maxHp: 3, taunt: '略略略！宝箱归我了，有本事全默对！' };
    }
    if (totalMisses === 2) {
      return { tier: 2, title: `倔强赖皮怪·${persona}`, icon: '👿', maxHp: 2, taunt: '哈哈，又写错了吧！我长出护盾啦！' };
    }
    return { tier: 1, title: `小迷糊虫·${persona}`, icon: '👾', maxHp: 1, taunt: '嘿嘿，这个词被我藏起来咯~' };
  }

  // --- Global Debuff Calculation (Does not lock new units, drags down star yield) ---
  function getGlobalDebuff(grade = state.grade) {
    const monsters = Object.values(loadMonsters(grade)).filter(m => m.hp > 0);
    if (monsters.length === 0) {
      return { activeCount: 0, starMultiplier: 1.0, comboDisabled: false, label: '✨ 满血星光状态 (星星 100%)' };
    }
    const power = monsters.reduce((acc, m) => acc + m.tier, 0);
    const penalty = Math.min(0.5, power * 0.08); // Floor at 50% so game never soft-locks
    const mult = Number((1 - penalty).toFixed(2));
    return {
      activeCount: monsters.length,
      starMultiplier: mult,
      comboDisabled: true,
      label: `⛈️ ${monsters.length}只错题怪作妖中 · 星星收益 ${Math.round(mult * 100)}% (点我清剿)`
    };
  }

  function refreshGlobalDebuff() {
    const debuff = getGlobalDebuff(state.grade);
    const banner = document.getElementById('st-debuff-banner');
    if (debuff.activeCount > 0) {
      document.body.classList.add('st-has-monsters');
      if (banner) {
        banner.style.display = 'flex';
        banner.classList.remove('shine');
        banner.textContent = debuff.label;
      }
    } else {
      document.body.classList.remove('st-has-monsters');
      if (banner) {
        banner.style.display = 'flex';
        banner.classList.add('shine');
        banner.textContent = debuff.label;
      }
    }
    // Expose multiplier for host game integration
    window.StarTrailStarMultiplier = debuff.starMultiplier;
  }

  // --- Speech Helper ---
  function speakText(text, lang = 'zh-CN', onEnd) {
    if (!('speechSynthesis' in window)) { if (onEnd) onEnd(); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = lang === 'en-US' ? 0.85 : 0.9;
    state.isSpeaking = true;
    u.onend = () => { state.isSpeaking = false; if (onEnd) onEnd(); };
    u.onerror = () => { state.isSpeaking = false; if (onEnd) onEnd(); };
    window.speechSynthesis.speak(u);
  }

  // --- Image Compression for Local Storage ---
  function compressImage(file, maxW = 640, quality = 0.65) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxW / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // --- Modal Helper ---
  function openModal(html) {
    closeModal();
    const wrap = document.createElement('div');
    wrap.className = 'st-modal-backdrop';
    wrap.id = 'st-active-modal';
    wrap.innerHTML = `<div class="st-modal">${html}</div>`;
    document.body.appendChild(wrap);
    return wrap;
  }
  function closeModal() {
    clearInterval(state.timerId);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    const old = document.getElementById('st-active-modal');
    if (old) old.remove();
  }

  // --- 1. Dictation Boss Battle ---
  function openDictationSelector() {
    const units = (window.StarTrailDictationBank?.units[state.grade]) || [];
    const listHtml = units.map((u, idx) => `
      <div class="st-grade-item">
        <div>
          <div style="font-weight:700">${u.title}</div>
          <div style="font-size:12px;color:var(--st-muted)">共 ${u.items.length} 题 · 动态倒计时 · 纸笔默写拍照通关</div>
        </div>
        <button class="st-btn gold" data-start-unit="${idx}">挑战 Boss</button>
      </div>
    `).join('');

    const modal = openModal(`
      <div class="st-modal-header">
        <div class="st-modal-title">🐉 终极默写 Boss 关（${state.grade}年级）</div>
        <button class="st-close-btn" id="st-close">×</button>
      </div>
      <p style="font-size:13px;color:var(--st-muted);margin-bottom:12px">
        请准备好纸和笔！Boss 将依次发出默写指令，全部写完后拍照对照批改。
      </p>
      <div class="st-grade-list">${listHtml}</div>
    `);
    modal.querySelector('#st-close').onclick = closeModal;
    modal.querySelectorAll('[data-start-unit]').forEach(btn => {
      btn.onclick = () => startDictationSession(units[Number(btn.dataset.startUnit)], false);
    });
  }

  function startDictationSession(unit, isCleanup = false) {
    state.session = {
      unit,
      isCleanup,
      index: 0,
      photoDataUrl: '',
      grades: {} // itemId -> true/false
    };
    renderDictationStep();
  }

  function renderDictationStep() {
    clearInterval(state.timerId);
    const { unit, index } = state.session;
    const item = unit.items[index];
    const timers = window.StarTrailDictationBank.timers[state.grade] || {};
    state.remaining = timers[item.type] || 25;

    const modal = openModal(`
      <div class="st-modal-header">
        <div class="st-modal-title">🐉 ${unit.title} (${index + 1}/${unit.items.length})</div>
        <div style="display:flex;align-items:center;gap:6px">
          <button class="st-secret-gear" id="st-secret-hw" title="家长工具">⚙</button>
          <button class="st-close-btn" id="st-close">×</button>
        </div>
      </div>
      <div class="st-boss-box">
        <div style="font-size:13px;color:var(--st-gold)">请在纸上按序号写下第 ${index + 1} 题</div>
        <div class="st-timer-badge" id="st-timer">${state.remaining}</div>
        <div class="st-prompt-main">${item.prompt}</div>
        <div class="st-prompt-sub">听写播报中自动暂停倒计时</div>
        <div class="st-btn-row">
          <button class="st-btn" id="st-replay">🔊 再念一遍</button>
          <button class="st-btn primary" id="st-next">写好了，下一题 ➜</button>
        </div>
        <div class="st-handwrite-wrap" id="st-hw-wrap">
          <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--st-gold);margin-bottom:6px">
            <span>外出应急手写板（家长已解锁）</span>
            <button class="st-btn" style="padding:2px 8px;font-size:12px" id="st-hw-clear">清空</button>
          </div>
          <canvas class="st-handwrite-canvas" id="st-hw-canvas" width="600" height="180"></canvas>
        </div>
      </div>
    `);

    modal.querySelector('#st-close').onclick = closeModal;

    // Secret 2-second long press for collapsible handwriting pad
    let pressTimer = null;
    const gear = modal.querySelector('#st-secret-hw');
    const startPress = () => {
      pressTimer = setTimeout(() => {
        const hw = modal.querySelector('#st-hw-wrap');
        hw.classList.toggle('open');
        if (hw.classList.contains('open')) initHandwriteCanvas(modal.querySelector('#st-hw-canvas'));
      }, 2000);
    };
    const cancelPress = () => clearTimeout(pressTimer);
    gear.onmousedown = startPress; gear.ontouchstart = startPress;
    gear.onmouseup = cancelPress; gear.onmouseleave = cancelPress; gear.ontouchend = cancelPress;
    modal.querySelector('#st-hw-clear').onclick = () => {
      const c = modal.querySelector('#st-hw-canvas');
      c.getContext('2d').clearRect(0, 0, c.width, c.height);
    };

    const tick = () => {
      if (state.isSpeaking) return;
      state.remaining = Math.max(0, state.remaining - 1);
      const el = document.getElementById('st-timer');
      if (el) {
        el.textContent = state.remaining;
        el.classList.toggle('urgent', state.remaining <= 5);
      }
      if (state.remaining <= 0) {
        clearInterval(state.timerId);
        goNextDictation();
      }
    };

    speakText(item.speak || item.prompt, item.lang || 'zh-CN');
    state.timerId = setInterval(tick, 1000);

    modal.querySelector('#st-replay').onclick = () => speakText(item.speak || item.prompt, item.lang || 'zh-CN');
    modal.querySelector('#st-next').onclick = goNextDictation;
  }

  function initHandwriteCanvas(canvas) {
    if (canvas.dataset.ready) return;
    canvas.dataset.ready = '1';
    const ctx = canvas.getContext('2d');
    ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.strokeStyle = '#0f172a';
    let drawing = false;
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      const t = e.touches ? e.touches[0] : e;
      return { x: (t.clientX - r.left) * (canvas.width / r.width), y: (t.clientY - r.top) * (canvas.height / r.height) };
    };
    const down = (e) => { drawing = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
    const move = (e) => { if (!drawing) return; e.preventDefault(); const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
    const up = () => { drawing = false; };
    canvas.onmousedown = down; canvas.onmousemove = move; window.addEventListener('mouseup', up);
    canvas.ontouchstart = down; canvas.ontouchmove = move; canvas.ontouchend = up;
  }

  function goNextDictation() {
    clearInterval(state.timerId);
    state.session.index++;
    if (state.session.index < state.session.unit.items.length) {
      renderDictationStep();
    } else {
      renderPhotoAndGrading();
    }
  }

  // --- 2. Photo Capture + Side-by-Side Self/Parent Grading ---
  function renderPhotoAndGrading() {
    const { unit } = state.session;
    const rows = unit.items.map((it, i) => `
      <div class="st-grade-item" data-item-id="${it.id}">
        <div>
          <div style="font-size:12px;color:var(--st-muted)">第 ${i + 1} 题</div>
          <div style="font-size:17px;font-weight:700;color:var(--st-gold)">${it.answer}</div>
        </div>
        <div class="st-judge-btns">
          <button class="st-judge-btn ok" data-judge="ok">✅ 对了</button>
          <button class="st-judge-btn no" data-judge="no">❌ 错了</button>
        </div>
      </div>
    `).join('');

    const modal = openModal(`
      <div class="st-modal-header">
        <div class="st-modal-title">📸 拍照交卷 & 对照批改</div>
        <button class="st-close-btn" id="st-close">×</button>
      </div>
      <div style="margin-bottom:12px">
        <label class="st-btn primary" style="display:inline-block">
          📷 拍下默写纸面
          <input type="file" accept="image/*" capture="environment" id="st-photo-input" style="display:none">
        </label>
        <span style="font-size:12px;color:var(--st-muted);margin-left:8px">照片将自动压缩存入家长永久档案</span>
      </div>
      <img id="st-photo-img" class="st-photo-preview" style="display:none" alt="默写照片">
      <div class="st-grade-list">${rows}</div>
      <div class="st-btn-row">
        <button class="st-btn success" id="st-submit-grade">⚔️ 确认批改，攻击 Boss！</button>
      </div>
    `);

    modal.querySelector('#st-close').onclick = closeModal;
    modal.querySelector('#st-photo-input').onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const dataUrl = await compressImage(file);
      state.session.photoDataUrl = dataUrl;
      const img = modal.querySelector('#st-photo-img');
      img.src = dataUrl;
      img.style.display = 'block';
    };

    modal.querySelectorAll('.st-grade-item').forEach(row => {
      const id = row.dataset.itemId;
      row.querySelectorAll('.st-judge-btn').forEach(btn => {
        btn.onclick = () => {
          row.querySelectorAll('.st-judge-btn').forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          state.session.grades[id] = btn.dataset.judge === 'ok';
        };
      });
    });

    modal.querySelector('#st-submit-grade').onclick = finalizeGrading;
  }

  function finalizeGrading() {
    const { unit, grades, photoDataUrl, isCleanup } = state.session;
    const ungraded = unit.items.filter(it => grades[it.id] === undefined);
    if (ungraded.length > 0) {
      alert(`还有 ${ungraded.length} 题未点 ✅/❌ 批改哦！`);
      return;
    }

    const monsters = loadMonsters(state.grade);
    const archive = loadArchive(state.grade);
    const nowStr = new Date().toLocaleString('zh-CN', { hour12: false });
    let wrongCount = 0;

    unit.items.forEach(it => {
      const isOk = grades[it.id];
      const existing = monsters[it.id];

      if (!isOk) {
        wrongCount++;
        const totalMisses = (existing ? existing.totalMisses : 0) + 1;
        const meta = getMonsterMeta(unit.subject, totalMisses);
        monsters[it.id] = {
          id: it.id,
          unitTitle: unit.title,
          subject: unit.subject,
          prompt: it.prompt,
          speak: it.speak,
          answer: it.answer,
          type: it.type,
          lang: it.lang || 'zh-CN',
          totalMisses,
          tier: meta.tier,
          hp: meta.maxHp,
          maxHp: meta.maxHp,
          title: meta.title,
          icon: meta.icon,
          taunt: meta.taunt
        };
        // Permanent parent archive entry (never deleted)
        archive.unshift({
          date: nowStr,
          unitTitle: unit.title,
          subject: unit.subject,
          answer: it.answer,
          totalMisses,
          status: 'active',
          clearedAt: '',
          photo: photoDataUrl || ''
        });
      } else if (existing && existing.hp > 0) {
        existing.hp = Math.max(0, existing.hp - 1);
        if (existing.hp === 0) {
          // Mark matching archive records as cleared (but NEVER delete!)
          archive.forEach(r => {
            if (r.answer === it.answer && r.status === 'active') {
              r.status = 'cleared';
              r.clearedAt = nowStr;
            }
          });
        }
      }
    });

    saveMonsters(monsters, state.grade);
    saveArchive(archive.slice(0, 120), state.grade);

    const activeLeft = Object.values(monsters).filter(m => m.hp > 0).length;
    openModal(`
      <div class="st-modal-header">
        <div class="st-modal-title">${wrongCount === 0 ? '🎉 默写大捷！' : '⚔️ 战斗结算'}</div>
        <button class="st-close-btn" id="st-close">×</button>
      </div>
      <div class="st-boss-box">
        <div style="font-size:40px;margin-bottom:8px">${wrongCount === 0 ? '🏆' : '👹'}</div>
        <div style="font-size:18px;font-weight:700">
          ${wrongCount === 0
            ? (isCleanup ? '错题怪受到重创！继续清剿直到全部清零！' : '全对通关！终极默写 Boss 已被击碎！')
            : `本次写错 ${wrongCount} 题，已化作错题怪加入通缉令！`}
        </div>
        <p style="font-size:13px;color:var(--st-muted);margin-top:8px">
          ${activeLeft > 0
            ? `当前还有 ${activeLeft} 只错题怪在偷吃你的星星，快去《错题悬赏通缉令》砍光它们！`
            : '✨ 所有错题怪已清零！3D 世界恢复晴空，满血星光状态已开启！'}
        </p>
        <div class="st-btn-row">
          ${activeLeft > 0 ? '<button class="st-btn danger" id="st-go-wanted">去砍错题怪</button>' : ''}
          <button class="st-btn primary" id="st-done">返回游戏</button>
        </div>
      </div>
    `);
    document.getElementById('st-close').onclick = closeModal;
    document.getElementById('st-done').onclick = closeModal;
    const goW = document.getElementById('st-go-wanted');
    if (goW) goW.onclick = openWantedBoard;
  }

  // --- 3. Child View: 《错题悬赏通缉令》 ---
  function openWantedBoard() {
    const active = Object.values(loadMonsters(state.grade)).filter(m => m.hp > 0);
    const body = active.length === 0
      ? `<div class="st-boss-box"><div style="font-size:42px">☀️</div><div style="font-weight:700;margin-top:6px">太棒了！${state.grade}年级当前 0 只错题怪，满血星光状态生效中！</div></div>`
      : `<div class="st-monster-grid">${active.map(m => `
          <div class="st-monster-card tier-${m.tier}">
            <div style="font-size:28px">${m.icon} <span style="font-size:14px;font-weight:700">${m.title}</span></div>
            <div style="font-size:12px;color:var(--st-red)">作案次数：已坑你 ${m.totalMisses} 次</div>
            <div class="st-hp-bar">
              ${Array.from({ length: m.maxHp }).map((_, i) => `<span class="st-hp-pip ${i >= m.hp ? 'lost' : ''}"></span>`).join('')}
            </div>
            <div style="font-size:12px;color:var(--st-muted)">“${m.taunt}”</div>
            <div style="font-size:12px;color:var(--st-blue)">所属：${m.unitTitle}</div>
          </div>
        `).join('')}</div>
        <div class="st-btn-row">
          <button class="st-btn danger" id="st-fight-all">⚔️ 一键开启错题清剿战（重默 ${active.length} 题）</button>
        </div>`;

    const modal = openModal(`
      <div class="st-modal-header">
        <div class="st-modal-title">📜 错题悬赏通缉令（${state.grade}年级）</div>
        <button class="st-close-btn" id="st-close">×</button>
      </div>
      ${body}
    `);
    modal.querySelector('#st-close').onclick = closeModal;
    const fightBtn = modal.querySelector('#st-fight-all');
    if (fightBtn) {
      fightBtn.onclick = () => startDictationSession({
        unitId: 'cleanup',
        subject: active[0].subject,
        title: `${state.grade}年级 · 错题怪清剿战`,
        items: active
      }, true);
    }
  }

  // --- 4. Parent View: 《永久捉妖档案》 (Dual Grade Tabs, Never Deleted) ---
  function openParentArchive(viewGrade = state.grade) {
    const list = loadArchive(viewGrade);
    const rows = list.length === 0
      ? `<div style="text-align:center;padding:24px;color:var(--st-muted)">${viewGrade}年级暂无历史错题记录</div>`
      : list.map(r => `
          <div class="st-archive-row">
            <div style="flex:1">
              <div>
                <b>${r.answer}</b>
                ${r.totalMisses >= 2 ? `<span class="st-badge-stubborn">顽固错题 · 累计错 ${r.totalMisses} 次</span>` : ''}
              </div>
              <div style="font-size:12px;color:var(--st-muted)">${r.date} · ${r.unitTitle}</div>
              <div style="font-size:12px;color:${r.status === 'cleared' ? 'var(--st-green)' : 'var(--st-red)'}">
                ${r.status === 'cleared' ? `✅ 已收服 (${r.clearedAt})` : '❌ 未消化（仍在作妖）'}
              </div>
            </div>
            ${r.photo ? `<img src="${r.photo}" class="st-thumb" data-zoom="${r.photo}" alt="纸面照片">` : ''}
          </div>
        `).join('');

    const modal = openModal(`
      <div class="st-modal-header">
        <div class="st-modal-title">🗂️ 家长永久捉妖档案</div>
        <button class="st-close-btn" id="st-close">×</button>
      </div>
      <div class="st-tabs">
        <button class="st-tab ${viewGrade === 2 ? 'active' : ''}" data-tab-g="2">二年级档案</button>
        <button class="st-tab ${viewGrade === 5 ? 'active' : ''}" data-tab-g="5">五年级档案</button>
      </div>
      <div>${rows}</div>
    `);
    modal.querySelector('#st-close').onclick = closeModal;
    modal.querySelectorAll('[data-tab-g]').forEach(t => {
      t.onclick = () => openParentArchive(Number(t.dataset.tabG));
    });
    modal.querySelectorAll('[data-zoom]').forEach(img => {
      img.onclick = () => {
        const w = window.open('');
        if (w) w.document.write(`<img src="${img.dataset.zoom}" style="max-width:100%">`);
      };
    });
  }

  // --- Grade Switcher & Non-Invasive Dock Mount ---
  function switchGrade(g) {
    state.grade = g;
    localStorage.setItem(STORAGE_PREFIX + 'active_grade', String(g));
    document.querySelectorAll('#st-upgrade-dock [data-grade]').forEach(b => {
      b.classList.toggle('active', Number(b.dataset.grade) === g);
    });
    refreshGlobalDebuff();
    // Notify host app if it listens for grade change
    window.dispatchEvent(new CustomEvent('startrail:grade-change', { detail: { grade: g } }));
  }

  function mountUI() {
    if (document.getElementById('st-upgrade-dock')) return;

    const banner = document.createElement('div');
    banner.id = 'st-debuff-banner';
    banner.onclick = openWantedBoard;
    document.body.appendChild(banner);

    const dock = document.createElement('div');
    dock.id = 'st-upgrade-dock';
    dock.innerHTML = `
      <button class="st-pill ${state.grade === 5 ? 'active' : ''}" data-grade="5">五年级</button>
      <button class="st-pill ${state.grade === 2 ? 'active' : ''}" data-grade="2">二年级</button>
      <button class="st-pill boss" id="st-btn-boss">🐉 终极默写</button>
      <button class="st-pill wanted" id="st-btn-wanted">📜 通缉令</button>
      <button class="st-pill parent" id="st-btn-parent">🗂️ 家长档案</button>
    `;
    document.body.appendChild(dock);

    dock.querySelectorAll('[data-grade]').forEach(b => {
      b.onclick = () => switchGrade(Number(b.dataset.grade));
    });
    dock.querySelector('#st-btn-boss').onclick = openDictationSelector;
    dock.querySelector('#st-btn-wanted').onclick = openWantedBoard;
    dock.querySelector('#st-btn-parent').onclick = () => openParentArchive(state.grade);

    refreshGlobalDebuff();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountUI);
  } else {
    mountUI();
  }

  window.StarTrailUpgrade = Object.freeze({
    switchGrade,
    openDictationSelector,
    openWantedBoard,
    openParentArchive,
    getGlobalDebuff
  });
})();
