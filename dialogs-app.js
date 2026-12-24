// ═══════════════════════════════════════════════════════════════════
// dialogs-app.js — вкладка «💬 Диалоги»
// ───────────────────────────────────────────────────────────────────
// 14 бытовых сцен (кафе, аэропорт, врач, отель, собеседование…),
// 98 реплик с переводом и озвучкой. Два режима:
//   • 👀 Читать    — весь диалог с 🔊 у каждой реплики и «▶ Слушать весь
//                    диалог» (реплики идут подряд, по очереди A → B);
//   • 🎭 Ты за B   — реплики собеседника видны, твои скрыты: говоришь
//                    вслух (🎤 распознавание речи) или пишешь, проверка
//                    мягкая — опечатка не ошибка.
// Результат уходит в память: Memory.record({type:'dialogs'}) → SRS и
// «Слабые места». Прогресс по сценам: localStorage `enDialogs:v1`.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var STORE_KEY = 'enDialogs:v1';
  var root = null;
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || window.mozSpeechRecognition;
  var recognition = null, recActive = false;

  var state = {
    view: 'home',        // home | scene
    id: null,            // id сцены
    mode: 'read',        // read | role
    level: 'all',
    playing: false,
    playToken: 0,
    roleIdx: 0,          // индекс текущей реплики B в режиме «ты за B»
    checked: {},         // индекс реплики → {typed, ok, shown}
    typed: '',
    recText: '',
    recError: ''
  };

  /* ── утилиты ────────────────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function plural(n, one, few, many) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }
  function speak(text) {
    try {
      if (window.ENAudio && ENAudio.speak) return ENAudio.speak(text);
      if (typeof speakText === 'function') return speakText(text);
    } catch (e) {}
    return Promise.resolve();
  }
  function stopSpeak() {
    try { if (window.ENAudio && ENAudio.stop) ENAudio.stop(); } catch (e) {}
  }

  // мягкая проверка: опечатка не ошибка
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[.,!?;:"()\-—]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function lev(a, b) {
    if (a === b) return 0;
    var m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      prev = cur.slice();
    }
    return prev[n];
  }
  function compare(typed, target) {
    var a = norm(typed), b = norm(target);
    if (!a) return { level: 'empty', ratio: 0 };
    var wa = a.split(' '), wb = b.split(' ');
    var hit = 0, used = {};
    wa.forEach(function (w) {
      for (var i = 0; i < wb.length; i++) {
        if (used[i]) continue;
        if (wb[i] === w || (w.length > 3 && lev(w, wb[i]) <= 1) || (w.length > 6 && lev(w, wb[i]) <= 2)) {
          used[i] = 1; hit++; return;
        }
      }
    });
    var ratio = (2 * hit) / (wa.length + wb.length);
    var level = ratio >= 0.92 ? 'ok' : (ratio >= 0.65 ? 'almost' : 'bad');
    return { level: level, ratio: ratio };
  }

  /* ── прогресс ───────────────────────────────────────────────────── */
  function loadStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || 'null') || { done: {}, best: {} }; }
    catch (e) { return { done: {}, best: {} }; }
  }
  function saveStore(db) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); } catch (e) {}
  }
  function markDone(id, ratio) {
    var db = loadStore();
    db.done[id] = true;
    db.best[id] = Math.max(db.best[id] || 0, Math.round(ratio * 100));
    saveStore(db);
  }

  /* ── данные ─────────────────────────────────────────────────────── */
  function all() { return (typeof DIALOGUES !== 'undefined' ? DIALOGUES : []); }
  function byId(id) {
    var list = all();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function totalLines() {
    return all().reduce(function (a, d) { return a + d.lines.length; }, 0);
  }

  /* ── главный экран ──────────────────────────────────────────────── */
  function renderHome() {
    var db = loadStore();
    var list = all().filter(function (d) { return state.level === 'all' || d.level === state.level; });
    var doneCount = all().filter(function (d) { return db.done[d.id]; }).length;
    var html = '';
    html += '<div class="dl-hero">' +
      '<div class="dl-hero-emoji">💬</div>' +
      '<div><div class="dl-hero-title">Диалоги: ' + all().length + ' сцен, ' + totalLines() + ' ' +
      plural(totalLines(), 'реплика', 'реплики', 'реплик') + '</div>' +
      '<div class="dl-hero-sub">Бытовые сцены с озвучкой: читай по ролям, потом говори сам — «🎭 Ты за B». ' +
      'Пройдено: <b>' + doneCount + '</b> из ' + all().length + '.</div></div></div>';

    html += '<div class="dl-filters">';
    var levels = ['all', 'A1', 'A2', 'B1'];
    levels.forEach(function (l) {
      var n = l === 'all' ? all().length : all().filter(function (d) { return d.level === l; }).length;
      html += '<button type="button" class="dl-pill' + (state.level === l ? ' is-on' : '') + '" data-dl-level="' + l + '">' +
        (l === 'all' ? '🌍 Все · ' + n : l + ' · ' + n) + '</button>';
    });
    html += '</div>';

    html += '<div class="dl-grid">';
    list.forEach(function (d) {
      var done = !!db.done[d.id];
      var best = db.best[d.id] || 0;
      html += '<div class="dl-card' + (done ? ' is-done' : '') + '">' +
        '<div class="dl-card-top"><span class="dl-card-emoji">' + d.emoji + '</span>' +
        '<span class="dl-card-level">' + d.level + '</span>' +
        (done ? '<span class="dl-card-done">✔ ' + best + '%</span>' : '') + '</div>' +
        '<div class="dl-card-title">' + esc(d.title_ru) + '</div>' +
        '<div class="dl-card-en">' + esc(d.title_en) + '</div>' +
        '<div class="dl-card-place">' + esc(d.place) + ' · ' + d.lines.length + ' ' +
        plural(d.lines.length, 'реплика', 'реплики', 'реплик') + '</div>' +
        '<button type="button" class="dl-btn dl-btn-main" data-dl-open="' + d.id + '">Открыть диалог →</button>' +
        '</div>';
    });
    html += '</div>';
    return html;
  }

  /* ── экран сцены ────────────────────────────────────────────────── */
  function renderScene() {
    var d = byId(state.id);
    if (!d) { state.view = 'home'; return renderHome(); }
    var html = '';
    html += '<div class="dl-scene-head">' +
      '<button type="button" class="dl-btn dl-btn-ghost" data-dl-home="1">← Все диалоги</button>' +
      '<span class="dl-card-level">' + d.level + '</span>' +
      '<span class="dl-scene-place">' + d.emoji + ' ' + esc(d.place) + '</span>' +
      '</div>';
    html += '<div class="dl-scene-title">' + esc(d.title_ru) + '</div>' +
      '<div class="dl-scene-sub">' + esc(d.title_en) + ' · ' + d.lines.length + ' ' +
      plural(d.lines.length, 'реплика', 'реплики', 'реплик') + '</div>';

    html += '<div class="dl-modes">' +
      '<button type="button" class="dl-pill' + (state.mode === 'read' ? ' is-on' : '') + '" data-dl-mode="read">👀 Читать</button>' +
      '<button type="button" class="dl-pill' + (state.mode === 'role' ? ' is-on' : '') + '" data-dl-mode="role">🎭 Ты за ' + esc(d.b) + '</button>' +
      '</div>';

    html += '<div class="dl-toolbar">' +
      '<button type="button" class="dl-btn dl-btn-play" data-dl-play="1">' + (state.playing ? '⏹ Остановить' : '▶ Слушать весь диалог') + '</button>' +
      '<button type="button" class="dl-btn dl-btn-ghost" data-dl-hide="1">🙈 Скрыть переводы</button>' +
      '</div>';

    if (d.tip) html += '<div class="dl-tip">💡 ' + esc(d.tip) + '</div>';

    html += '<div class="dl-lines' + (state.mode === 'role' ? ' is-role' : '') + '">';
    d.lines.forEach(function (ln, i) {
      var mine = ln.who === 'B';
      if (state.mode === 'role' && mine) { html += roleLine(d, ln, i); return; }
      html += '<div class="dl-line dl-' + (mine ? 'b' : 'a') + '">' +
        '<div class="dl-who">' + esc(mine ? d.b : d.a) + '</div>' +
        '<div class="dl-bubble"><div class="dl-en">' + esc(ln.en) + '</div>' +
        '<div class="dl-ru story-ru">' + esc(ln.ru) + '</div></div>' +
        '<button type="button" class="dl-say" data-dl-say="' + esc(ln.en) + '" onclick="speakText(this.dataset.dlSay)">🔊</button>' +
        '</div>';
    });
    html += '</div>';

    if (state.mode === 'role') {
      var total = d.lines.filter(function (l) { return l.who === 'B'; }).length;
      var checked = Object.keys(state.checked).length;
      html += '<div class="dl-role-bar">Твоих реплик: <b>' + checked + '</b> из ' + total + '</div>';
    }
    return html;
  }

  function roleLine(d, ln, i) {
    var rec = state.checked[i];
    var html = '<div class="dl-line dl-b is-mine">' +
      '<div class="dl-who">Ты · твоя реплика</div>' +
      '<div class="dl-bubble dl-bubble-mine">';
    if (rec) {
      var tag = rec.revealed ? '👁 Смотрел ответ'
        : (rec.level === 'ok' ? '✔ Совпадает' : (rec.level === 'almost' ? '≈ Почти' : '✖ Не то'));
      html += '<div class="dl-check dl-check-' + rec.level + '">' + tag + '</div>';
      if (rec.typed) html += '<div class="dl-typed">Ты: ' + esc(rec.typed) + '</div>';
      html += '<div class="dl-en">' + esc(ln.en) + '</div>' +
        '<div class="dl-ru story-ru">' + esc(ln.ru) + '</div>';
    } else {
      html += '<div class="dl-prompt-line">Скажи или напиши по-английски: <i>' + esc(ln.ru) + '</i></div>' +
        '<textarea class="dl-input" data-dl-input="' + i + '" rows="2" placeholder="Type your line in English…">' + esc(state.roleIdx === i ? state.typed : '') + '</textarea>' +
        '<div class="dl-role-btns">' +
        (SR ? '<button type="button" class="dl-btn dl-btn-mic" data-dl-mic="' + i + '">🎤 Сказать</button>' : '') +
        '<button type="button" class="dl-btn dl-btn-main" data-dl-check="' + i + '">Проверить</button>' +
        '<button type="button" class="dl-btn dl-btn-ghost" data-dl-ai="' + i + '" data-ai-need-key="1" ' +
          'data-ai-scene="' + esc(d.emoji + ' ' + (d.title_en || d.id)) + '" ' +
          'data-ai-said="' + esc(i > 0 ? d.lines[i - 1].en : '') + '" ' +
          'data-ai-saidru="' + esc(i > 0 ? d.lines[i - 1].ru : '') + '" ' +
          'data-ai-need="' + esc(ln.ru) + '" ' +
          'onclick="event.stopPropagation();window.aiDialogBtn(this)" title="🤖 Подсказать, как ответить">🤖 Подсказка</button>' +
        '<button type="button" class="dl-btn dl-btn-ghost" data-dl-reveal="' + i + '">👁 Показать ответ</button>' +
        '</div>' +
        '<div class="dl-rec-status" id="dl-rec-' + i + '">' + (state.roleIdx === i && state.recError ? esc(state.recError) : '') + '</div>';
    }
    html += '</div></div>';
    return html;
  }

  /* ── отрисовка ──────────────────────────────────────────────────── */
  function render() {
    root = document.getElementById('dialogsRoot');
    if (!root) return;
    if (state.view === 'scene') {
      root.innerHTML = renderScene();
      countRoleDone();
    } else {
      root.innerHTML = renderHome();
    }
  }

  function countRoleDone() {
    var d = byId(state.id);
    if (!d || state.mode !== 'role') return;
    var total = d.lines.filter(function (l) { return l.who === 'B'; }).length;
    var checked = Object.keys(state.checked).length;
    if (checked < total) return;
    var okCount = Object.keys(state.checked).filter(function (k) { return state.checked[k].level !== 'bad'; }).length;
    if (!state.finished) {
      state.finished = true;
      markDone(d.id, okCount / total);
      try {
        if (window.Memory && Memory.record) {
          Memory.record({ en: d.title_en, ru: d.title_ru, note: 'диалог: ' + d.place, type: 'dialogs' }, okCount >= total * 0.7 ? 'ok' : 'hard');
        }
      } catch (e) {}
    }
  }

  /* ── действия ───────────────────────────────────────────────────── */
  function openScene(id) {
    state.id = id;
    state.view = 'scene';
    state.mode = 'read';
    state.checked = {};
    state.roleIdx = 0;
    state.typed = '';
    state.finished = false;
    state.playing = false;
    stopSpeak();
    render();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
  }

  function goHome() {
    state.view = 'home';
    state.playing = false;
    state.playToken++;
    stopSpeak();
    render();
  }

  function playAll() {
    var d = byId(state.id);
    if (!d) return;
    if (state.playing) {
      state.playing = false;
      state.playToken++;
      stopSpeak();
      render();
      return;
    }
    state.playing = true;
    var my = ++state.playToken;
    render();
    (async function () {
      for (var i = 0; i < d.lines.length; i++) {
        if (my !== state.playToken) return;
        try { await speak(d.lines[i].en); } catch (e) {}
      }
      if (my === state.playToken) { state.playing = false; render(); }
    })();
  }

  function checkLine(i) {
    var d = byId(state.id);
    if (!d) return;
    var ln = d.lines[i];
    if (!ln) return;
    var input = root.querySelector('[data-dl-input="' + i + '"]');
    var typed = input ? input.value : state.typed;
    var res = compare(typed, ln.en);
    state.checked[i] = { typed: typed, level: res.level === 'empty' ? 'bad' : res.level, ratio: res.ratio };
    state.typed = '';
    try {
      if (window.Memory && Memory.record) {
        Memory.record({ en: ln.en, ru: ln.ru, note: 'диалог: ' + d.place, type: 'dialogs' }, res.level === 'ok' ? 'ok' : (res.level === 'almost' ? 'hard' : 'bad'));
      }
    } catch (e) {}
    render();
  }

  function revealLine(i) {
    var d = byId(state.id);
    if (!d) return;
    var ln = d.lines[i];
    // если своя реплика уже набрана верно — «показать ответ» не делает её ошибкой
    var input = root.querySelector('[data-dl-input="' + i + '"]');
    var typed = input ? input.value : state.typed;
    var res = typed && String(typed).trim() ? compare(typed, ln.en) : null;
    state.checked[i] = res
      ? { typed: typed, level: res.level === 'empty' ? 'bad' : res.level, ratio: res.ratio }
      : { typed: '', level: 'bad', ratio: 0, revealed: true };
    try {
      if (window.Memory && Memory.record) {
        Memory.record({ en: ln.en, ru: ln.ru, note: 'диалог: ' + d.place, type: 'dialogs' }, 'bad');
      }
    } catch (e) {}
    render();
  }

  function resetRole() {
    state.checked = {};
    state.roleIdx = 0;
    state.typed = '';
    state.finished = false;
    render();
  }

  /* ── микрофон ───────────────────────────────────────────────────── */
  function startRec(i) {
    if (!SR) return;
    if (recognition) { try { recognition.abort(); } catch (e) {} recognition = null; }
    var statusEl = document.getElementById('dl-rec-' + i);
    try {
      recognition = new SR();
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;
      recognition.onstart = function () { recActive = true; if (statusEl) statusEl.textContent = '🎤 Говори…'; };
      recognition.onresult = function (e) {
        var text = '';
        for (var k = e.resultIndex; k < e.results.length; k++) text += e.results[k][0].transcript;
        var input = root.querySelector('[data-dl-input="' + i + '"]');
        if (input) { input.value = text.trim(); }
        state.typed = text.trim();
        if (statusEl) statusEl.textContent = '🎤 ' + text.trim();
      };
      recognition.onerror = function (e) {
        recActive = false;
        if (statusEl) statusEl.textContent = e.error === 'not-allowed' ? '🎤 Микрофон запрещён — напиши текстом' : ('🎤 Не расслышал (' + e.error + ') — можно написать');
      };
      recognition.onend = function () { recActive = false; };
      recognition.start();
    } catch (e) {
      if (statusEl) statusEl.textContent = '🎤 Микрофон недоступен — напиши текстом';
    }
  }

  /* ── события ────────────────────────────────────────────────────── */
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-dl-open],[data-dl-home],[data-dl-mode],[data-dl-level],[data-dl-play],[data-dl-hide],[data-dl-check],[data-dl-reveal],[data-dl-mic],[data-dl-reset]') : null;
    if (!t) return;
    if (t.hasAttribute('data-dl-open')) { openScene(t.getAttribute('data-dl-open')); return; }
    if (t.hasAttribute('data-dl-home')) { goHome(); return; }
    if (t.hasAttribute('data-dl-mode')) {
      state.mode = t.getAttribute('data-dl-mode');
      state.playing = false; state.playToken++; stopSpeak();
      state.checked = {}; state.finished = false; state.typed = '';
      render(); return;
    }
    if (t.hasAttribute('data-dl-level')) { state.level = t.getAttribute('data-dl-level'); render(); return; }
    if (t.hasAttribute('data-dl-play')) { playAll(); return; }
    if (t.hasAttribute('data-dl-hide')) {
      document.body.classList.toggle('hide-ru');
      t.textContent = document.body.classList.contains('hide-ru') ? '👁 Показать переводы' : '🙈 Скрыть переводы';
      return;
    }
    if (t.hasAttribute('data-dl-check')) { checkLine(Number(t.getAttribute('data-dl-check'))); return; }
    if (t.hasAttribute('data-dl-reveal')) { revealLine(Number(t.getAttribute('data-dl-reveal'))); return; }
    if (t.hasAttribute('data-dl-mic')) { startRec(Number(t.getAttribute('data-dl-mic'))); return; }
    if (t.hasAttribute('data-dl-reset')) { resetRole(); return; }
  });

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.hasAttribute && t.hasAttribute('data-dl-input')) state.typed = t.value;
  });

  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (!t || !t.hasAttribute || !t.hasAttribute('data-dl-input')) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      checkLine(Number(t.getAttribute('data-dl-input')));
    }
  });

  if (window.Nav) {
    Nav.register('dialogsRoot', {
      get: function () { return state.view === 'scene' ? 'scene' : null; },
      back: function () { state.view = 'home'; render(); },
      forward: function () { state.view = 'scene'; render(); }
    });
  }

  window.Dialogs = {
    render: render,
    openScene: openScene,
    goHome: goHome,
    resetRole: resetRole,
    compare: compare,
    _state: state,
    stats: function () {
      var db = loadStore();
      return { scenes: all().length, lines: totalLines(), done: Object.keys(db.done || {}).length };
    }
  };
  if (typeof window !== 'undefined') window.Dialogs = window.Dialogs;
})();
