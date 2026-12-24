// ═══════════════════════════════════════════════════════════════════
// mix-app.js — вкладка «🎯 Микс 5 минут»
// ───────────────────────────────────────────────────────────────────
// Одна кнопка — и приложение само собирает подход из 10 разных заданий:
// слово, фраза, перевод RU→EN, диктант на слух и реплика диалога.
// Сначала подставляются карточки, которые пора повторить (SRS),
// поэтому подход всегда «про то, что забывается», а не случайный.
// Все ответы пишутся в память (Memory.record) — стрик и ошибки как везде.
// Работает без ключа и без интернета. Статистика: `enMix:v1`.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var KEY = 'enMix:v1';
  var root = null;
  var TOTAL = 10;

  var state = {
    on: false,
    queue: [],
    idx: 0,
    ok: 0,
    bad: 0,
    picked: null,
    typed: '',
    revealed: false,
    wrongs: [],
    startedAt: 0,
    seconds: 300
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clean(t) {
    return String(t || '').replace(/\[\[[a-z]+:([^\]]*)\]\]/g, '$1').replace(/\s+/g, ' ').trim();
  }
  function norm(t) {
    return String(t || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[.,!?;:"]/g, '')
      .replace(/\s+/g, ' ').trim();
  }
  function shuffle(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = r[i];
      r[i] = r[j]; r[j] = t;
    }
    return r;
  }
  function uniq(a) {
    var s = {}, o = [];
    a.forEach(function (x) { if (x && !s[x]) { s[x] = 1; o.push(x); } });
    return o;
  }
  function lev(a, b) {
    a = norm(a); b = norm(b);
    if (a === b) return 0;
    var m = a.length, n = b.length, prev = [], cur = [], i, j;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur.slice();
    }
    return prev[n];
  }
  function softOk(answer, typed) {
    var d = lev(answer, typed);
    var len = norm(answer).length;
    if (d === 0) return 'exact';
    if (len >= 8 && d <= 2) return 'near';
    return 'no';
  }
  function speak(text, slow) {
    try {
      if (slow && window.ENAudio && ENAudio.speak) { ENAudio.speak(text, { slow: true }); return; }
      if (typeof speakText === 'function') { speakText(text); return; }
      if (window.ENAudio && ENAudio.speak) ENAudio.speak(text);
    } catch (e) {}
  }
  function store() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    s = s && typeof s === 'object' ? s : {};
    s.sessions = Number(s.sessions) || 0;
    s.ok = Number(s.ok) || 0;
    s.bad = Number(s.bad) || 0;
    return s;
  }
  function persist(patch) {
    var s = store();
    Object.keys(patch || {}).forEach(function (k) { s[k] = patch[k]; });
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }

  /* ── источники ─────────────────────────────────────────────────── */
  function words() {
    var out = [];
    try {
      if (typeof RAW !== 'undefined') {
        RAW.forEach(function (row) {
          var p = String(row).split('|');
          if (p[0] && p[1]) out.push({ en: p[0], ru: p[1], tr: p[2] || '' });
        });
      }
    } catch (e) {}
    return out;
  }
  function phrases() {
    var out = [];
    try {
      if (typeof commonPhrases !== 'undefined') {
        commonPhrases.forEach(function (p) { if (p && p.eng && p.ru) out.push({ en: clean(p.eng), ru: clean(p.ru) }); });
      }
    } catch (e) {}
    return out;
  }
  function sentences() {
    var out = [];
    try {
      if (typeof LESSON_DATA !== 'undefined') {
        LESSON_DATA.forEach(function (l) { if (l && l.ex && l.exRu) out.push({ en: clean(l.ex), ru: clean(l.exRu) }); });
      }
    } catch (e) {}
    return out;
  }
  function dialogPairs() {
    var pairs = [];
    try {
      if (typeof DIALOGUES !== 'undefined') {
        DIALOGUES.forEach(function (d) {
          var lines = d.lines || [];
          for (var i = 0; i < lines.length - 1; i++) {
            var a = lines[i], b = lines[i + 1];
            if (a.who === 'A' && b.who === 'B') {
              pairs.push({ prompt: clean(a.en), answer: clean(b.en), scene: d.place });
            }
          }
        });
      }
    } catch (e) {}
    return pairs;
  }

  /* ── сборка подхода ────────────────────────────────────────────── */
  function buildQueue() {
    var q = [];
    var ws = words(), ps = phrases(), ss = sentences(), dp = dialogPairs();

    // 1. сначала — то, что пора повторить (SRS)
    try {
      if (window.Memory && Memory.due) {
        Memory.due(3).forEach(function (c) {
          var ru = c.ru || '';
          if (!c.en || !ru) return;
          var pool = uniq(ws.map(function (w) { return w.ru; })).filter(function (r) { return r !== ru; });
          q.push({
            kind: 'word', prompt: c.en, promptRu: '',
            answer: ru, options: shuffle([ru].concat(shuffle(pool).slice(0, 3))),
            en: c.en, ru: ru, type: c.type || 'word', fromSrs: true
          });
        });
      }
    } catch (e) {}

    // 2. слово EN → RU (4 варианта)
    var wr = shuffle(ws).slice(0, 2);
    var allRu = uniq(ws.map(function (w) { return w.ru; }));
    wr.forEach(function (w) {
      var wrongs = shuffle(allRu.filter(function (r) { return r !== w.ru; })).slice(0, 3);
      q.push({ kind: 'word', prompt: w.en, answer: w.ru, options: shuffle([w.ru].concat(wrongs)), en: w.en, ru: w.ru, type: 'word' });
    });

    // 3. фраза RU → EN (3 варианта)
    var pr = shuffle(ps).slice(0, 2);
    var allEnPhr = uniq(ps.map(function (p) { return p.en; }));
    pr.forEach(function (p) {
      var wrongs = shuffle(allEnPhr.filter(function (e) { return e !== p.en; })).slice(0, 2);
      q.push({ kind: 'phrase', prompt: p.ru, answer: p.en, options: shuffle([p.en].concat(wrongs)), en: p.en, ru: p.ru, type: 'phrase' });
    });

    // 4. перевод RU → EN руками (мягкая проверка)
    shuffle(ss).slice(0, 2).forEach(function (s) {
      q.push({ kind: 'type', prompt: s.ru, answer: s.en, en: s.en, ru: s.ru, type: 'sentence', hint: s.en.split(' ').length });
    });

    // 5. диктант: послушать и напечатать
    shuffle(ps).slice(0, 2).forEach(function (p) {
      q.push({ kind: 'dictation', prompt: '🔊 Слушай и напиши по-английски', answer: p.en, en: p.en, ru: p.ru, type: 'phrase' });
    });

    // 6. реплика диалога: выбрать, что ответить
    shuffle(dp).slice(0, 2).forEach(function (p) {
      var wrongs = shuffle(dp.filter(function (x) { return x.answer !== p.answer; }).map(function (x) { return x.answer; })).slice(0, 2);
      q.push({
        kind: 'reply', prompt: p.prompt, answer: p.answer,
        options: shuffle([p.answer].concat(wrongs)), en: p.answer, ru: '', type: 'phrase', note: p.scene
      });
    });

    return shuffle(q).slice(0, TOTAL);
  }

  /* ── вёрстка ───────────────────────────────────────────────────── */
  function headHtml() {
    var s = store();
    return '<div class="mx-head"><div class="mx-head-ico">🎯</div><div>' +
      '<h2>Микс на 5 минут</h2>' +
      '<p>Один подход — 10 разных заданий: слово, фраза, перевод с русского, диктант на слух и реплика диалога. ' +
      'Сначала подставляются карточки, которые пора повторить, потом добор из базы. ' +
      'Никакого выбора настроек — просто нажми и делай.' +
      (s.sessions ? ' Подходов сделано: <b>' + s.sessions + '</b>, верных ответов: <b>' + s.ok + '</b> из <b>' + (s.ok + s.bad) + '</b>.' : '') +
      '</p></div></div>';
  }

  function introHtml() {
    var due = 0;
    try { due = window.Memory && Memory.dueCount ? Memory.dueCount() : 0; } catch (e) {}
    return '<div class="mx-card mx-intro">' +
      '<div class="mx-intro-emoji">🎯</div>' +
      '<div class="mx-intro-title">10 заданий · примерно 5 минут</div>' +
      '<div class="mx-intro-sub">' + (due ? 'Из них ' + Math.min(3, due) + ' — карточки, которые пора повторить.' : 'Повторять пока нечего — возьму материал из базы.') + '</div>' +
      '<button type="button" class="mx-start" id="mxStart">▶ Начать микс</button>' +
      '</div>';
  }

  function qHtml() {
    var it = state.queue[state.idx];
    if (!it) return finalHtml();
    var h = '<div class="mx-bar">' +
      '<div class="mx-progress"><div class="mx-progress-in" style="width:' + Math.round(state.idx / state.queue.length * 100) + '%"></div></div>' +
      '<div class="mx-counter">' + (state.idx + 1) + ' / ' + state.queue.length + ' · ✅ ' + state.ok + ' · ❌ ' + state.bad + '</div>' +
      '</div>';

    var kindLabel = {
      word: '🔤 Слово', phrase: '💬 Фраза', type: '✍️ Перевод', dictation: '🎧 Диктант', reply: '🎭 Что ответить'
    }[it.kind] || '';

    h += '<div class="mx-card">';
    h += '<div class="mx-kind">' + kindLabel + (it.fromSrs ? ' · 🔁 из повторения' : '') + '</div>';

    if (it.kind === 'word') {
      h += '<div class="mx-prompt">' + esc(it.prompt) + '</div><div class="mx-ask">выбери перевод</div>';
    } else if (it.kind === 'phrase') {
      h += '<div class="mx-prompt ru">' + esc(it.prompt) + '</div><div class="mx-ask">как это сказать по-английски?</div>';
    } else if (it.kind === 'type') {
      h += '<div class="mx-prompt ru">' + esc(it.prompt) + '</div><div class="mx-ask">напиши по-английски (слов примерно ' + (it.hint || 5) + ')</div>';
    } else if (it.kind === 'dictation') {
      h += '<div class="mx-prompt">🎧 Слушай и напиши</div>' +
        '<div class="mx-audio"><button type="button" class="mx-play" id="mxPlay">▶ Слушать</button>' +
        '<button type="button" class="mx-play ghost" id="mxSlow">🐢 Медленно</button></div>';
    } else if (it.kind === 'reply') {
      h += '<div class="mx-prompt">' + esc(it.prompt) + '</div>' +
        '<div class="mx-ask">' + (it.note ? 'сцена: ' + esc(it.note) + ' · ' : '') + 'что ответить?</div>';
    }

    if (it.options) {
      h += '<div class="mx-options">';
      it.options.forEach(function (opt, i) {
        var cls = 'mx-opt';
        if (state.revealed) {
          if (opt === it.answer) cls += ' right';
          else if (opt === state.picked) cls += ' wrong';
        }
        h += '<button type="button" class="' + cls + '" data-mx-opt="' + i + '"' + (state.revealed ? ' disabled' : '') + '>' +
          esc(opt) + '</button>';
      });
      h += '</div>';
    } else {
      h += '<div class="mx-typerow"><input type="text" class="mx-input" id="mxInput" autocomplete="off" spellcheck="false" ' +
        'placeholder="по-английски…" value="' + esc(state.typed) + '"' + (state.revealed ? ' disabled' : '') + '>' +
        (state.revealed ? '' : '<button type="button" class="mx-send" id="mxCheck">Проверить</button>') + '</div>';
    }

    if (state.revealed) {
      var ok = state.resultOk;
      h += '<div class="mx-feedback ' + (ok ? 'ok' : 'bad') + '">' +
        (ok === 'near' ? '✅ Почти — опечатка не считается ошибкой.' : ok ? '✅ Верно!' : '❌ Правильно: ' + esc(it.answer)) + '</div>';
      h += '<div class="mx-reveal">🔊 <button type="button" class="mx-say" data-say="' + esc(it.en) + '">послушать</button> ' +
        '<b>' + esc(it.en) + '</b>' + (it.ru ? ' — ' + esc(it.ru) : '') + '</div>';
      h += '<div class="mx-nextrow"><button type="button" class="mx-next" id="mxNext">' +
        (state.idx + 1 >= state.queue.length ? 'Результат →' : 'Дальше →') + '</button></div>';
    }
    h += '</div>';
    return h;
  }

  function finalHtml() {
    var total = state.ok + state.bad;
    var pct = total ? Math.round(state.ok / total * 100) : 0;
    var h = '<div class="mx-card mx-final">' +
      '<div class="mx-final-emoji">' + (pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪') + '</div>' +
      '<h3>' + state.ok + ' из ' + total + ' · ' + pct + '%</h3>' +
      '<p>' + (pct >= 80 ? 'Сильный подход. Завтра те же 5 минут — и так каждый день.'
        : pct >= 50 ? 'Половина и больше — нормальный темп. Ошибки уже в повторении.'
          : 'Пока тяжело, и это нормально: первые подходы всегда такие. Ошибки вернутся в «🔥 Сегодня».') + '</p>';
    if (state.wrongs.length) {
      h += '<div class="mx-wrongs"><div class="mx-wrongs-title">Что не получилось</div>' +
        state.wrongs.map(function (w) {
          return '<div class="mx-wrong"><s>' + esc(w.prompt) + '</s> → <b>' + esc(w.answer) + '</b></div>';
        }).join('') + '</div>';
    }
    h += '<div class="mx-final-btns">' +
      '<button type="button" class="mx-next" id="mxAgain">🔁 Ещё микс</button>' +
      '<button type="button" class="mx-next ghost" data-goto="tab23">🔥 В «Сегодня»</button>' +
      '</div></div>';
    return h;
  }

  function render() {
    if (!root) return;
    root.innerHTML = headHtml() + (state.on ? qHtml() : introHtml());
    wire();
  }

  /* ── логика ────────────────────────────────────────────────────── */
  function start() {
    state.queue = buildQueue();
    state.on = true; state.idx = 0; state.ok = 0; state.bad = 0;
    state.picked = null; state.typed = ''; state.revealed = false; state.wrongs = [];
    state.startedAt = Date.now();
    render();
    var it = state.queue[0];
    if (it && it.kind === 'dictation') setTimeout(function () { speak(it.answer); }, 400);
  }

  // ok: 'exact' | 'near' | 'no' | true | false  (важно: 'no' — это НЕ верно)
  function grade(ok) {
    var it = state.queue[state.idx];
    if (!it) return;
    var good = (ok === true || ok === 'exact' || ok === 'near');
    state.resultOk = good ? (ok === 'near' ? 'near' : true) : false;
    state.revealed = true;
    if (good) state.ok++;
    else { state.bad++; state.wrongs.push({ prompt: it.prompt, answer: it.answer }); }
    try {
      if (window.Memory) Memory.record({ en: it.en, ru: it.ru, type: it.type || 'word' }, good ? (ok === 'near' ? 'hard' : 'ok') : 'bad');
    } catch (e) {}
    render();
  }

  function pickOpt(i) {
    if (state.revealed) return;
    var it = state.queue[state.idx];
    state.picked = it.options[i];
    grade(state.picked === it.answer ? 'exact' : 'no');
  }

  function checkTyped() {
    if (state.revealed) return;
    var it = state.queue[state.idx];
    var inp = root.querySelector('#mxInput');
    var val = inp ? inp.value : state.typed;
    state.typed = val;
    grade(softOk(it.answer, val));
  }

  function next() {
    if (state.idx + 1 >= state.queue.length) {
      state.idx = state.queue.length;
      var s = store();
      persist({ sessions: s.sessions + 1, ok: s.ok + state.ok, bad: s.bad + state.bad });
      state.revealed = false;
      render();
      return;
    }
    state.idx++;
    state.picked = null; state.typed = ''; state.revealed = false;
    render();
    var it = state.queue[state.idx];
    if (it && it.kind === 'dictation') setTimeout(function () { speak(it.answer); }, 300);
  }

  function wire() {
    var st = root.querySelector('#mxStart');
    if (st) st.addEventListener('click', start);
    var again = root.querySelector('#mxAgain');
    if (again) again.addEventListener('click', start);
    root.querySelectorAll('[data-mx-opt]').forEach(function (b) {
      b.addEventListener('click', function () { pickOpt(Number(b.getAttribute('data-mx-opt'))); });
    });
    var chk = root.querySelector('#mxCheck');
    if (chk) chk.addEventListener('click', checkTyped);
    var inp = root.querySelector('#mxInput');
    if (inp) {
      inp.addEventListener('input', function () { state.typed = inp.value; });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); checkTyped(); } });
      try { inp.focus(); } catch (e) {}
    }
    var nx = root.querySelector('#mxNext');
    if (nx) nx.addEventListener('click', next);
    var play = root.querySelector('#mxPlay');
    if (play) play.addEventListener('click', function () {
      var it = state.queue[state.idx]; if (it) speak(it.answer);
    });
    var slow = root.querySelector('#mxSlow');
    if (slow) slow.addEventListener('click', function () {
      var it = state.queue[state.idx]; if (it) speak(it.answer, true);
    });
    root.querySelectorAll('[data-say]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        speak(b.getAttribute('data-say'));
      });
    });
  }

  function boot() {
    root = document.getElementById('mixRoot');
    if (!root) return;
    render();
  }

  window.Mix = {
    render: function () { if (!root) root = document.getElementById('mixRoot'); render(); },
    start: start,
    state: function () { return { on: state.on, idx: state.idx, ok: state.ok, bad: state.bad, total: state.queue.length }; },
    kinds: function () { return buildQueue().map(function (q) { return q.kind; }); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
