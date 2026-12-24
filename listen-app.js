// ═══════════════════════════════════════════════════════════════════
// listen-app.js — вкладка «👂 Аудирование»
// ───────────────────────────────────────────────────────────────────
// То, чего не хватало: понимание на слух, а не печать услышанного.
// Приложение говорит, а ты показываешь, что ПОНЯЛ:
//   1) «Что ты услышал?» — фраза/предложение без текста → 3 перевода;
//   2) «Где это происходит?» — 2–3 реплики диалога → место/ситуация;
//   3) «О чём речь?» — реплики из рассказов → тема.
// Никакого ИИ и интернета: всё из уже существующих баз (фразы,
// примеры, рассказы, диалоги). Ответы идут в SRS (Memory.record).
// Настройки и результат — в localStorage `enListen:v1`.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var KEY = 'enListen:v1';
  var root = null;
  var TOTAL = 10;

  var state = {
    mode: null,        // phrases | sentences | scenes
    queue: [],
    idx: 0,
    picked: null,      // выбранный вариант
    revealed: false,
    ok: 0,
    bad: 0,
    done: false,
    src: 'all'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clean(t) {
    return String(t || '').replace(/\[\[[a-z]+:([^\]]*)\]\]/g, '$1').replace(/\s+/g, ' ').trim();
  }
  function shuffle(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = r[i];
      r[i] = r[j]; r[j] = t;
    }
    return r;
  }
  function uniq(arr) {
    var seen = {}, out = [];
    arr.forEach(function (x) { if (x && !seen[x]) { seen[x] = 1; out.push(x); } });
    return out;
  }
  function speak(text, slow) {
    try {
      if (slow && window.ENAudio && ENAudio.speak) { ENAudio.speak(text, { slow: true }); return; }
      if (typeof speakText === 'function') { speakText(text); return; }
      if (window.ENAudio && ENAudio.speak) ENAudio.speak(text);
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ ok: state.ok, bad: state.bad })); } catch (e) {}
  }
  function loadStats() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (s && typeof s === 'object') { state.ok = Number(s.ok) || 0; state.bad = Number(s.bad) || 0; }
    state.ok = 0; state.bad = 0;   // в сессии считаем заново, общий счёт — в Memory
  }

  /* ── пул вопросов ──────────────────────────────────────────────── */
  function phrasePool() {
    var out = [];
    try {
      if (typeof commonPhrases !== 'undefined') {
        commonPhrases.forEach(function (p) { if (p && p.eng && p.ru) out.push({ en: clean(p.eng), ru: clean(p.ru), type: 'phrase' }); });
      }
    } catch (e) {}
    return out;
  }
  function sentencePool() {
    var out = [];
    try {
      if (typeof LESSON_DATA !== 'undefined') {
        LESSON_DATA.forEach(function (l) {
          if (l && l.ex && l.exRu) out.push({ en: clean(l.ex), ru: clean(l.exRu), type: 'sentence' });
          if (l && l.q && l.qRu) out.push({ en: clean(l.q), ru: clean(l.qRu), type: 'sentence' });
        });
      }
    } catch (e) {}
    try {
      if (typeof STORIES300 !== 'undefined') {
        STORIES300.forEach(function (s) {
          (s.sents || []).forEach(function (x) {
            var en = clean(x.en);
            if (en.split(' ').length >= 4 && x.ru) out.push({ en: en, ru: clean(x.ru), type: 'sentence' });
          });
        });
      }
    } catch (e) {}
    return out;
  }

  function buildQuiz(mode) {
    var pool, items = [];
    if (mode === 'phrases') pool = phrasePool();
    else if (mode === 'sentences') pool = sentencePool();
    else pool = [];

    if (mode === 'scenes') {
      var scenes = [];
      try { if (typeof DIALOGUES !== 'undefined') scenes = DIALOGUES.filter(function (d) { return d && d.lines && d.lines.length >= 4; }); } catch (e) {}
      var places = uniq(scenes.map(function (d) { return d.place; }));
      var picked = shuffle(scenes).slice(0, TOTAL);
      picked.forEach(function (d) {
        // 2–3 реплики подряд — этого хватает, чтобы понять ситуацию
        var start = Math.floor(Math.random() * Math.max(1, d.lines.length - 3));
        var lines = d.lines.slice(start, start + 3).map(function (l) { return clean(l.en); });
        var wrongs = shuffle(places.filter(function (p) { return p !== d.place; })).slice(0, 3);
        items.push({
          audio: lines.join(' … '),
          lines: lines,
          answer: d.place,
          options: shuffle([d.place].concat(wrongs)),
          question: 'Где происходит разговор?',
          note: d.title_ru + ' · ' + d.title_en
        });
      });
      return items;
    }

    if (!pool.length) return [];
    pool = shuffle(pool);
    var translations = uniq(pool.map(function (x) { return x.ru; }));
    var pickedItems = pool.slice(0, TOTAL);
    pickedItems.forEach(function (x) {
      var wrongs = shuffle(translations.filter(function (r) { return r !== x.ru; })).slice(0, 2);
      items.push({
        audio: x.en,
        answer: x.ru,
        options: shuffle([x.ru].concat(wrongs)),
        question: 'Что ты услышал?',
        type: x.type,
        note: ''
      });
    });
    return items;
  }

  /* ── вёрстка ───────────────────────────────────────────────────── */
  function headHtml() {
    return '<div class="ls-head"><div class="ls-head-ico">👂</div><div>' +
      '<h2>Аудирование — понимание на слух</h2>' +
      '<p>Приложение говорит — ты показываешь, что <b>понял</b>, а не то, что запомнил. ' +
      'Никакого текста на экране до ответа: слушай, выбирай смысл, потом проверяй себя. ' +
      'Работает без ключа и без интернета — материал берётся из базы приложения.</p></div></div>';
  }

  function pickerHtml() {
    var s = state.ok + state.bad;
    var h = '';
    h += '<div class="ls-modes">' +
      modeCard('phrases', '💬', 'Фразы', '300 бытовых фраз: приветствия, просьбы, работа, путешествия') +
      modeCard('sentences', '📜', 'Предложения', 'Примеры и вопросы из словаря и рассказов — длиннее и сложнее') +
      modeCard('scenes', '🎭', 'Ситуации', '2–3 реплики диалога без текста: где это происходит и о чём речь') +
      '</div>';
    h += '<div class="ls-note">💡 Каждый ответ уходит в память приложения: что не понял на слух — вернётся в повторение (SRS) ' +
      'и будет всплывать в «🔥 Сегодня».' + (s ? ' За прошедшие подходы: ' + state.ok + ' верно / ' + state.bad + ' мимо.' : '') + '</div>';
    return h;
  }

  function modeCard(id, ico, title, desc) {
    return '<button type="button" class="ls-mode" data-ls-mode="' + id + '">' +
      '<span class="ls-mode-ico">' + ico + '</span>' +
      '<span class="ls-mode-title">' + title + '</span>' +
      '<span class="ls-mode-desc">' + desc + '</span>' +
      '<span class="ls-mode-go">Начать · ' + TOTAL + ' заданий →</span></button>';
  }

  function quizHtml() {
    var it = state.queue[state.idx];
    if (!it) return endingHtml();
    var h = '<div class="ls-bar">' +
      '<button type="button" class="ls-back" id="lsExit" title="Выйти к выбору">⬅</button>' +
      '<div class="ls-progress"><div class="ls-progress-in" style="width:' + Math.round(state.idx / state.queue.length * 100) + '%"></div></div>' +
      '<div class="ls-counter">' + (state.idx + 1) + ' / ' + state.queue.length + ' · ✅ ' + state.ok + ' · ❌ ' + state.bad + '</div>' +
      '</div>';

    h += '<div class="ls-card">';
    h += '<div class="ls-question">' + esc(it.question) + '</div>';
    h += '<div class="ls-audio"><button type="button" class="ls-play" id="lsPlay">▶ Слушать</button>' +
      '<button type="button" class="ls-play ghost" id="lsSlow">🐢 Медленно</button>' +
      '<span class="ls-hint">можно слушать сколько нужно</span></div>';

    h += '<div class="ls-options">';
    it.options.forEach(function (opt, i) {
      var cls = 'ls-opt';
      if (state.revealed) {
        if (opt === it.answer) cls += ' right';
        else if (opt === state.picked) cls += ' wrong';
      }
      h += '<button type="button" class="' + cls + '" data-ls-opt="' + i + '"' + (state.revealed ? ' disabled' : '') + '>' +
        '<span class="ls-opt-n">' + String.fromCharCode(65 + i) + '</span>' + esc(opt) + '</button>';
    });
    h += '</div>';

    if (state.revealed) {
      var ok = state.picked === it.answer;
      h += '<div class="ls-feedback ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✅ Верно!' : '❌ Правильный ответ: ' + esc(it.answer)) + '</div>';
      h += '<div class="ls-reveal">' +
        '<div class="ls-en">🔊 <span>' + esc(it.audio) + '</span></div>' +
        (it.lines ? '<ul class="ls-lines">' + it.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '') +
        (it.note ? '<div class="ls-note-line">' + esc(it.note) + '</div>' : '') +
        '</div>';
      h += '<div class="ls-nextrow"><button type="button" class="ls-next" id="lsNext">' +
        (state.idx + 1 >= state.queue.length ? 'Показать результат →' : 'Дальше →') + '</button></div>';
    }
    h += '</div>';
    return h;
  }

  function endingHtml() {
    var total = state.ok + state.bad;
    var pct = total ? Math.round(state.ok / total * 100) : 0;
    return '<div class="ls-card ls-final">' +
      '<div class="ls-final-emoji">' + (pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪') + '</div>' +
      '<h3>Понято ' + state.ok + ' из ' + total + ' (' + pct + '%)</h3>' +
      '<p>' + (pct >= 80 ? 'Отличный слух — можно усложнять: попробуй «Предложения» или «Ситуации».'
        : pct >= 50 ? 'Нормально, но часть фраз ускользает. Ошибки уже в повторении — они вернутся в «🔥 Сегодня».'
          : 'Пока тяжело. Начни с «Фраз» и слушай по два раза медленно — это нормальный этап.') + '</p>' +
      '<div class="ls-final-btns">' +
      '<button type="button" class="ls-next" id="lsAgain">🔁 Ещё подход</button>' +
      '<button type="button" class="ls-next ghost" id="lsExit">← Выбрать другое</button>' +
      '</div></div>';
  }

  function render() {
    if (!root) return;
    root.innerHTML = headHtml() + (state.mode ? quizHtml() : pickerHtml());
    wire();
  }

  /* ── логика ────────────────────────────────────────────────────── */
  function start(mode) {
    state.mode = mode;
    state.queue = buildQuiz(mode);
    state.idx = 0; state.picked = null; state.revealed = false;
    state.ok = 0; state.bad = 0;
    render();
    var it = state.queue[0];
    if (it) setTimeout(function () { speak(it.audio); }, 350);
  }

  function pick(i) {
    if (state.revealed) return;
    var it = state.queue[state.idx];
    if (!it) return;
    state.picked = it.options[i];
    state.revealed = true;
    var ok = state.picked === it.answer;
    if (ok) state.ok++; else state.bad++;
    save();
    if (window.Memory) {
      try { Memory.record({ en: it.audio, ru: it.answer, type: it.type || 'phrase' }, ok ? 'ok' : 'bad'); } catch (e) {}
    }
    render();
  }

  function next() {
    if (state.idx + 1 >= state.queue.length) {
      state.idx = state.queue.length;
      state.revealed = false; state.picked = null;
      render();
      return;
    }
    state.idx++;
    state.revealed = false; state.picked = null;
    render();
    var it = state.queue[state.idx];
    if (it) setTimeout(function () { speak(it.audio); }, 250);
  }

  function wire() {
    root.querySelectorAll('[data-ls-mode]').forEach(function (b) {
      b.addEventListener('click', function () { start(b.getAttribute('data-ls-mode')); });
    });
    var exit = root.querySelector('#lsExit');
    if (exit) exit.addEventListener('click', function () { state.mode = null; render(); });
    var play = root.querySelector('#lsPlay');
    if (play) play.addEventListener('click', function () {
      var it = state.queue[state.idx]; if (it) speak(it.audio);
    });
    var slow = root.querySelector('#lsSlow');
    if (slow) slow.addEventListener('click', function () {
      var it = state.queue[state.idx]; if (it) speak(it.audio, true);
    });
    root.querySelectorAll('[data-ls-opt]').forEach(function (b) {
      b.addEventListener('click', function () { pick(Number(b.getAttribute('data-ls-opt'))); });
    });
    var nx = root.querySelector('#lsNext');
    if (nx) nx.addEventListener('click', next);
    var again = root.querySelector('#lsAgain');
    if (again) again.addEventListener('click', function () { start(state.mode); });
  }

  function boot() {
    root = document.getElementById('listenRoot');
    if (!root) return;
    loadStats();
    render();
  }

  window.Listen = {
    render: function () { if (!root) root = document.getElementById('listenRoot'); render(); },
    state: function () { return { mode: state.mode, idx: state.idx, ok: state.ok, bad: state.bad, total: state.queue.length }; },
    pools: function () { return { phrases: phrasePool().length, sentences: sentencePool().length }; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
