/* ═══════════════════════════════════════════════════════════════
   🎓 ИИ-УЧИТЕЛЬ · вкладка «🎓 Учитель» (tab33)
   Методика «ЛЕСЕНКА» — 5 ступенек урока:
   🧠 Разбери → 🔊 Послушай и повтори (микрофон) → ✍️ Диктант
   → 🧪 Практика → 🏆 Итог (ИИ-разбор + SRS)
   Уроки — в teacher-data.js (TEACHER_LESSONS), ИИ-усиление — AI.*
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var STORE = 'enTeacher:v1';
  // быстрые темы для «Своего урока» и для свободного общения
  var GEN_TOPICS = ['Present Perfect', 'Present Perfect vs Past Simple', 'Артикли a / the', 'since и for',
    'Фразовые глаголы get', 'Герундий и инфинитив', 'Условные предложения', 'Пассивный залог'];
  var TALK_TOPICS = ['since или for?', 'когда -ing, а когда to?', 'a или the?', 'do или make?',
    'much или many?', 'used to — как работает?'];
  var CUSTOM = 'enTeacherCustom:v1';        // сгенерированные уроки «✏️ Свой урок»
  var STEPS = [
    { ico: '🧠', name: 'Разбери' },
    { ico: '🔊', name: 'Повтори' },
    { ico: '✍️', name: 'Диктант' },
    { ico: '🧪', name: 'Практика' },
    { ico: '🏆', name: 'Итог' }
  ];

  var root = null;
  var recog = null;

  /* ── свои уроки (сгенерированные ИИ) ─────────────────────────── */
  function loadCustom() {
    try {
      var a = JSON.parse(localStorage.getItem(CUSTOM) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  // возвращает true/false: переполнение хранилища больше не проглатывается молча
  function saveCustom(a) {
    try { localStorage.setItem(CUSTOM, JSON.stringify(a)); return true; }
    catch (e) { return false; }
  }
  // сообщить архиву, что уроки изменились (уйдёт в git сам, через ~10 сек)
  function archiveSoon() {
    try { if (window.GitSync && GitSync.markDirty) GitSync.markDirty(); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
  }
  function toast(msg, act, onAct) {
    if (window.Guard && Guard.toast) { Guard.toast(msg, act ? { action: act, onAction: onAct } : {}); return; }
    try { console.log(msg); } catch (e) {}
  }
  var custom = loadCustom();
  function allLessons() { return TEACHER_LESSONS.concat(custom); }

  /* ── хранилище прогресса ─────────────────────────────────────── */
  function loadDb() {
    try {
      var d = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (d && typeof d === 'object') return d;
    } catch (e) {}
    return { xp: 0, done: {} };
  }
  function saveDb() { try { localStorage.setItem(STORE, JSON.stringify(db)); } catch (e) {} }
  var db = loadDb();

  function fresh() {
    return {
      view: 'home', lessonId: null, step: 0, mineOpen: false,
      micIdx: 0,
      mic: { listening: false, heard: '', score: null, err: '', scores: {} },
      dict: { idx: 0, val: '', checked: false, correct: false, revealed: false, results: [], items: null, aiUsed: false, busy: false, msg: '' },
      drill: { idx: 0, val: '', picked: null, checked: false, correct: false, revealed: false, results: [], extra: [], aiBusy: false, msg: '' },
      ai: { simple: '', examples: '', busy: '', err: '' },
      ask: { q: '', busy: false, answer: null },
      gen: { topic: '', busy: false, msg: '', err: false },
      talk: { q: '', busy: false, msgs: [], err: '' },
      final: { text: '', busy: false, asked: false, savedWords: false, saved: false }
    };
  }
  var S = fresh();

  /* После восстановления из архива (или «⬇️ Вернуть») модуль держал старый
     список уроков в памяти — уроки появлялись только после перезагрузки.
     Теперь перечитываем хранилище по событию архива. */
  /* свои уроки: открыто/свёрнуто запоминаем */
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (d && d.getAttribute && d.hasAttribute('data-tc-mine')) {
      S.mineOpen = !!d.open;
      var lbl = d.querySelector('.tc-mine-i');
      if (lbl) lbl.textContent = d.open ? 'свернуть' : 'открыть';
    }
  }, true);

  function reloadFromStore() {
    var before = custom.length;
    custom = loadCustom();
    db = loadDb();
    if (custom.length !== before && window.Guard && Guard.toast) {
      try { Guard.toast('☁️ Из архива подтянулись свои уроки: ' + custom.length); } catch (e) {}
    }
    try { if (root && S.view === 'home') render(); } catch (e) {}
  }
  ['en-progress-refresh', 'en-public-restored', 'en-memory-restored'].forEach(function (ev) {
    document.addEventListener(ev, function () { setTimeout(reloadFromStore, 60); });
  });

  function lesson() {
    var all = allLessons();
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === S.lessonId) return all[i];
    }
    return TEACHER_LESSONS[0];
  }

  /* ── утилиты текста ──────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function md(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  }
  /* ── 💾 где живут свои уроки (и почему чистка кэша их стирает) ──── */
  function agoText(iso) {
    var t = 0;
    try { t = Date.parse(iso || '') || 0; } catch (e) { t = 0; }
    if (!t) return 'ещё не отправлялся';
    var m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return 'только что';
    if (m < 60) return m + ' мин назад';
    var h2 = Math.round(m / 60);
    if (h2 < 24) return h2 + ' ч назад';
    return Math.round(h2 / 24) + ' дн назад';
  }
  function saveNoteHtml() {
    var gs = { token: false, lastPush: '' };
    try { if (window.GitSync && GitSync.state) gs = GitSync.state(); } catch (e) {}
    var n = custom.length;
    var state = gs.token
      ? '☁️ архив git: включён · последняя отправка ' + esc(agoText(gs.lastPush))
      : '☁️ архив git не подключён — уроки пока живут только в этом браузере';
    return '<div class="tc-save-note">' +
      '<div class="tc-save-row"><b>💾 Свои уроки: ' + n + ' · хранятся все</b>' +
      '<span class="tc-save-btns">' +
      '<button type="button" class="tc-btn tc-btn-ghost tc-btn-sm" data-tc="push">☁️ В архив</button>' +
      '<button type="button" class="tc-btn tc-btn-ghost tc-btn-sm" data-tc="pull-public">⬇️ Вернуть</button>' +
      '</span></div>' +
      '<div class="tc-save-state">' + state + '</div>' +
      '<div class="tc-save-hint">Свои уроки хранятся в браузере, поэтому <b>чистка кэша их стирает</b>. ' +
      'Кнопка «☁️ В архив» кладёт их в репозиторий — оттуда «⬇️ Вернуть» поднимет их на любом устройстве, ' +
      'даже без токена. Автоархив включается в «💾 Мои сохранения».</div>' +
      '</div>';
  }

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[’‘`´]/g, "'").replace(/'/g, '')
      .replace(/[.,!?;:…"“”«»()\[\]{}\-—–]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function lev(a, b) {
    var m = a.length, n = b.length, d = [];
    if (!m) return n; if (!n) return m;
    for (var i = 0; i <= m; i++) { d[i] = [i]; }
    for (var j = 0; j <= n; j++) { d[0][j] = j; }
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
    }
    return d[m][n];
  }
  // мягкая проверка фразы: норма + допускаем 1–2 опечатки в длинных словах
  function phraseOk(expected, typed) {
    var e = norm(expected), t = norm(typed);
    if (!t) return false;
    if (e === t) return true;
    var ew = e.split(' '), tw = t.split(' ');
    if (ew.length !== tw.length) {
      return lev(e, t) <= Math.max(2, Math.round(e.length * 0.08));
    }
    var bad = 0;
    for (var i = 0; i < ew.length; i++) {
      var tol = ew[i].length >= 5 ? 2 : 1;
      if (lev(ew[i], tw[i]) > tol) bad++;
    }
    return bad === 0;
  }
  function micScore(target, heard) {
    var tw = norm(target).split(' ').filter(Boolean);
    var hw = norm(heard).split(' ').filter(Boolean);
    if (!hw.length) return { score: 0, matched: 0, total: tw.length };
    var matched = 0;
    tw.forEach(function (t) {
      var best = 99;
      hw.forEach(function (h) { best = Math.min(best, lev(t, h)); });
      if (best <= (t.length >= 5 ? 2 : 1)) matched++;
    });
    var cov = matched / tw.length;
    var dist = lev(norm(target), norm(heard));
    var sim = 1 - dist / Math.max(norm(target).length, norm(heard).length, 1);
    var score = Math.round(100 * Math.max(cov, sim * 0.85));
    return { score: Math.max(0, Math.min(100, score)), matched: matched, total: tw.length };
  }
  function say(t) { if (t && window.speakText) { try { speakText(t); } catch (e) {} } }
  function memory(en, ru, grade) {
    try { if (window.Memory && Memory.record) Memory.record({ en: en, ru: ru || '', type: 'sentence' }, grade); } catch (e) {}
  }
  // всё, что делает ИИ на этой вкладке, попадает в наработки (enAI:saved:v1)
  function saveArt(type, title, body) {
    try {
      if (window.AI && AI.saveArtifact && body) {
        AI.saveArtifact({ type: type || 'ai', title: title, body: String(body), tab: 'tab33' });
      }
    } catch (e) {}
  }

  function hasAI() { return !!(window.AI && AI.hasKey && AI.hasKey()); }
  /* ── слова от ИИ → в общую память (SRS): «Новые слова», повторения, стрик ── */
  function wordKnown(en) {
    try { return !!(window.Memory && Memory.knows && Memory.knows(en)); } catch (e) { return false; }
  }
  function addWordsToMemory(list, note) {
    if (!window.Memory) return { added: 0, skipped: 0 };
    var prepared = (list || []).map(function (w) {
      return { en: plain(w && w.en), ru: plain(w && w.ru), note: note || '', cat: 'ai' };
    }).filter(function (w) { return w.en; });
    if (!prepared.length) return { added: 0, skipped: 0 };
    var r = Memory.addWords(prepared, { type: 'word', grade: 'new', cat: 'ai' });
    // слова урока становятся настоящими карточками своих разделов
    try {
      if (window.Cheats && Cheats.addOwnCards) {
        var made = Cheats.addOwnCards(prepared, note || '');
        if (made && made.added) { r.cards = made.added; r.places = made.places || []; }
      }
    } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
    try { if (window.Guard && Guard.toast) {
      Guard.toast(r.added
        ? '➕ В повторение: ' + r.added + (r.skipped ? ' · уже было: ' + r.skipped : '')
        : '✓ Эти слова уже в повторении');
    } } catch (e) {}
    return r;
  }
  function aiNeed() {
    if (window.AI && AI.requireKey) AI.requireKey();
  }

  /* ══════════════════════════════════════════════════════════════
     ГЛАВНАЯ ПРОГРАММА
     ══════════════════════════════════════════════════════════════ */
  function doneCount() { return Object.keys(db.done || {}).length; }
  function totalStars() {
    return Object.keys(db.done || {}).reduce(function (s, id) { return s + (db.done[id].stars || 0); }, 0);
  }
  function firstUndone() {
    var all = allLessons();
    for (var i = 0; i < all.length; i++) {
      if (!db.done[all[i].id]) return all[i];
    }
    return null;
  }

  function homeHtml() {
    var next = firstUndone();
    var h = '';
    h += '<div class="tc-hero">' +
      '<div class="tc-hero-left">' +
      '<div class="tc-hero-badge">🎓 ИИ-УЧИТЕЛЬ · МЕТОД «ЛЕСЕНКА»</div>' +
      '<h2 class="tc-hero-title">Английский по ступенькам — от «Hello» до свободной фразы</h2>' +
      '<p class="tc-hero-sub">Каждый урок — это понятное объяснение с таблицей и лайфхаками, живая озвучка, проверка произношения микрофоном, диктант, тренировка и личный разбор от ИИ. Идём от простого к сложному: 12 уроков A1 → B1.</p>' +
      '<div class="tc-hero-stats">' +
      '<span class="tc-stat">📚 Уроков: <b>' + allLessons().length + '</b>' + (custom.length ? ' <i>(+🤖 ' + custom.length + ')</i>' : '') + '</span>' +
      '<span class="tc-stat">✅ Пройдено: <b>' + doneCount() + '</b></span>' +
      '<span class="tc-stat">⭐ Звёзд: <b>' + totalStars() + ' / ' + (allLessons().length * 3) + '</b></span>' +
      '<span class="tc-stat tc-stat-ai">' + (hasAI() ? '🤖 ИИ подключён' : '🔑 ИИ-разбор — по ключу') + '</span>' +
      '</div>' +
      (next ? '<button type="button" class="tc-btn tc-btn-big tc-btn-amber" data-tc="open" data-id="' + next.id + '">🚀 Продолжить: ' + esc(next.emoji + ' ' + next.title) + '</button>'
        : '<button type="button" class="tc-btn tc-btn-big tc-btn-amber" data-tc="open" data-id="' + TEACHER_LESSONS[0].id + '">🚀 Начать сначала: ' + esc(TEACHER_LESSONS[0].title) + '</button>') +
      '</div>' +
      '<div class="tc-hero-stairs" aria-hidden="true">' +
      STEPS.map(function (st, i) {
        return '<div class="tc-stair tc-stair-' + i + '"><span>' + st.ico + '</span><b>' + (i + 1) + '. ' + st.name + '</b></div>';
      }).join('') +
      '</div></div>';

    h += '<div class="tc-method">' +
      '<div class="tc-method-card"><span>🧠</span><b>1. Разбери</b><p>Объяснение человеческим языком, таблица, якорь-образ и лайфхаки. Без зубрёжки.</p></div>' +
      '<div class="tc-method-card"><span>🔊</span><b>2. Послушай и повтори</b><p>Каждую фразу читает нейроголос, а микрофон проверит твоё произношение.</p></div>' +
      '<div class="tc-method-card"><span>✍️</span><b>3. Напиши диктант</b><p>Услышал → напечатал. Мягкая проверка: одна опечатка не считается ошибкой.</p></div>' +
      '<div class="tc-method-card"><span>🧪</span><b>4. Закрепи</b><p>5 заданий разного типа с объяснением каждой ошибки + свежие задания от ИИ.</p></div>' +
      '<div class="tc-method-card"><span>🏆</span><b>5. Забери в память</b><p>Итог, звёзды, личный ИИ-разбор и отправка слов в интервальное повторение.</p></div>' +
      '</div>';

    // ✏️ свой урок по любой теме + 💬 свободное общение
    if (!GEN_TOPICS.length) { /* темы заданы ниже константой */ }
    h += '<div class="tc-gen">' +
      '<div class="tc-gen-head"><span class="tc-gen-ico">✏️</span><div>' +
      '<b>Свой урок по любой теме</b>' +
      '<p>12 уроков — это база, но собрать можно любой: напиши тему, и ИИ сделает полный урок по методике «Лесенка» — ' +
      'объяснение, таблица, примеры, словá с подсветкой приставок и суффиксов, диктант и 5 заданий. ' +
      'Один запрос, ответ кэшируется: повторно та же тема не тратит токены.</p></div></div>' +
      '<div class="tc-chips">' + GEN_TOPICS.map(function (t) {
        return '<button type="button" class="tc-chip" data-tc="gen-chip" data-q="' + esc(t) + '">' + esc(t) + '</button>';
      }).join('') + '</div>' +
      '<div class="tc-gen-row">' +
      '<input id="tcTopic" class="tc-input" type="text" placeholder="любая грамматика: Present Perfect, артикли, since/for, get…" value="' + esc(S.gen.topic || '') + '">' +
      '<button type="button" class="tc-btn tc-btn-ai tc-btn-big' + (S.gen.busy ? ' is-busy' : '') + '" data-tc="gen"' + (S.gen.busy ? ' disabled' : '') + '>' +
      (S.gen.busy ? '⏳ Собираю урок…' : '🎓 Собрать урок') + '</button></div>' +
      (S.gen.msg ? '<div class="tc-gen-msg' + (S.gen.err ? ' is-err' : '') + '">' + esc(S.gen.msg) + '</div>' : '') +
      (hasAI() ? '' : '<div class="tc-ai-hint">нужен ключ DeepSeek — 🛠 → «🔌 Подключение»</div>') +
      '</div>';

    h += '<div class="tc-gen tc-gen-talk">' +
      '<div class="tc-gen-head"><span class="tc-gen-ico">💬</span><div>' +
      '<b>Свободное общение</b>' +
      '<p>Спроси что угодно про английский: «в чём разница since и for», «когда -ing, а когда to», «зачем вообще артикли». ' +
      'Ответ короткий и по делу: правило, примеры с озвучкой, ловушка и мнемоника — примерно 90 слов, чтобы не жечь токены.</p></div></div>' +
      '<div class="tc-chips">' + TALK_TOPICS.map(function (t) {
        return '<button type="button" class="tc-chip" data-tc="talk-chip" data-q="' + esc(t) + '">' + esc(t) + '</button>';
      }).join('') + '</div>' +
      '<div class="tc-gen-row"><button type="button" class="tc-btn tc-btn-amber tc-btn-big" data-tc="talk">💬 Открыть чат' +
      (S.talk.msgs.length ? ' (' + S.talk.msgs.length + ')' : '') + '</button></div>' +
      '</div>';

    h += saveNoteHtml();

    function lessonCard(l, i, mine) {
      var rec = db.done[l.id];
      var stars = rec ? rec.stars : 0;
      var card = '<button type="button" class="tc-lesson' + (rec ? ' is-done' : '') + (mine ? ' is-custom' : '') + '" data-tc="open" data-id="' + l.id + '">' +
        '<div class="tc-lesson-top"><span class="tc-lesson-emoji">' + l.emoji + '</span>' +
        '<span class="tc-level tc-level-' + String(l.level || 'A1').toLowerCase() + '">' + esc(l.level || 'A1') + '</span></div>' +
        '<div class="tc-lesson-no">' + (mine ? '🤖 Свой урок' : 'Урок ' + (i + 1)) + ' · ' + esc(l.tag) + ' · ~' + (l.mins || 10) + ' мин</div>' +
        '<div class="tc-lesson-title">' + esc(l.title) + '</div>' +
        '<div class="tc-lesson-goal">' + esc(l.goal) + '</div>' +
        '<div class="tc-lesson-foot">' +
        '<span class="tc-stars">' + [1, 2, 3].map(function (n) { return n <= stars ? '⭐' : '<i>☆</i>'; }).join('') + '</span>' +
        '<span class="tc-lesson-cta">' + (rec ? 'Повторить →' : 'Начать →') + '</span>' +
        '</div></button>';
      return mine ? '<div class="tc-lesson-wrap">' + card +
        '<button type="button" class="tc-lesson-del" data-tc="gen-del" data-id="' + esc(l.id) + '" title="Удалить свой урок">🗑</button></div>' : card;
    }
    /* свои уроки — отдельной свёрнутой полосой сверху, чтобы не искать их
       в конце длинного списка (и чтобы не оттеснять готовые уроки) */
    if (custom.length) {
      h += '<details class="tc-mine-box"' + (S.mineOpen ? ' open' : '') + ' data-tc-mine="1">' +
        '<summary class="tc-mine-sum"><span>🤖 Мои уроки</span><span class="tc-mine-n">' + custom.length + '</span>' +
        '<span class="tc-mine-i">открыть</span></summary>' +
        '<div class="tc-grid">' + custom.map(function (l) { return lessonCard(l, 0, true); }).join('') + '</div></details>';
    }
    h += '<div class="tc-grid">' + TEACHER_LESSONS.map(function (l, i) { return lessonCard(l, i, false); }).join('') + '</div>';

    h += '<div class="tc-note">🔑 Без ключа уроки работают полностью: теория, озвучка, микрофон, диктанты и упражнения. Ключ DeepSeek добавляет кнопки «🤖 Объясни проще», «🤖 Свежие задания» и личный разбор в конце урока. Ключ вводится в «💾 Мой прогресс».</div>';
    return h;
  }

  /* ══════════════════════════════════════════════════════════════
     УРОК: КАРКАС + СТЕППЕР
     ══════════════════════════════════════════════════════════════ */
  function lessonHtml() {
    var l = lesson();
    var rec = db.done[l.id];
    var h = '<div class="tc-lesson-head">' +
      '<button type="button" class="tc-btn tc-btn-ghost" data-tc="home">← Все уроки</button>' +
      '<div class="tc-lh-meta"><span class="tc-lesson-emoji-big">' + l.emoji + '</span>' +
      '<span class="tc-level tc-level-' + l.level.toLowerCase() + '">' + l.level + '</span>' +
      '<span class="tc-lh-tag">' + esc(l.tag) + '</span>' +
      (rec ? '<span class="tc-lh-stars">' + [1, 2, 3].map(function (n) { return n <= rec.stars ? '⭐' : '☆'; }).join('') + '</span>' : '') +
      '</div></div>';

    h += '<div class="tc-title-card"><h2>' + esc(l.title) + '</h2>' +
      '<div class="tc-goal">🎯 <b>Цель урока:</b> ' + esc(l.goal) + '</div>' +
      '<div class="tc-anchor">' + l.anchor + '</div></div>';

    h += '<div class="tc-stepper">' + STEPS.map(function (st, i) {
      var cls = 'tc-step';
      if (i === S.step) cls += ' current';
      if (i < S.step || (i === 4 && rec)) cls += ' passed';
      return '<button type="button" class="' + cls + '" data-tc="step" data-n="' + i + '">' +
        '<span class="tc-step-ico">' + st.ico + '</span><span class="tc-step-name">' + (i + 1) + '. ' + st.name + '</span></button>';
    }).join('') + '</div>';

    h += '<div class="tc-stage">' + stepHtml(S.step, l) + '</div>';

    h += '<div class="tc-nav">' +
      (S.step > 0 ? '<button type="button" class="tc-btn tc-btn-ghost" data-tc="prev">← Назад</button>' : '<span></span>') +
      (S.step < 4
        ? '<button type="button" class="tc-btn tc-btn-primary" data-tc="next">' + (S.step === 3 ? 'К итогу 🏆' : 'Дальше: ' + STEPS[S.step + 1].name + ' →') + '</button>'
        : '<button type="button" class="tc-btn tc-btn-primary" data-tc="home">К списку уроков 📚</button>') +
      '</div>';
    return h;
  }

  function stepHtml(n, l) {
    if (n === 0) return stepExplain(l);
    if (n === 1) return stepSpeak(l);
    if (n === 2) return stepDict(l);
    if (n === 3) return stepDrill(l);
    return stepFinal(l);
  }

  /* ── СТУПЕНЬ 1: ОБЪЯСНЕНИЕ ──────────────────────────────────── */
  function stepExplain(l) {
    var h = '<div class="tc-h3">🧠 Разбираем тему по кусочкам</div>';
    (l.blocks || []).forEach(function (b) {
      h += '<div class="tc-block"><div class="tc-block-h">' + esc(b.h) + '</div><div class="tc-block-p">' + b.p + '</div></div>';
    });

    if (l.table) {
      h += '<div class="tc-table-wrap"><div class="tc-table-cap">📋 ' + esc(l.table.cap) + '</div>' +
        '<table class="tc-table"><thead><tr>' + l.table.head.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        l.table.rows.map(function (r) {
          return '<tr>' + r.map(function (c, ci) { return '<td' + (ci === 0 ? ' class="tc-td-first"' : '') + '>' + c + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>';
    }

    h += '<div class="tc-two-col"><div class="tc-rules"><div class="tc-col-h">✅ Запомни правила</div><ul>' +
      l.rules.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul></div>' +
      '<div class="tc-traps"><div class="tc-col-h">⚠️ Ловушки русскоязычного</div><ul>' +
      l.traps.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul></div></div>';

    if (l.links && l.links.length) {
      h += '<div class="tc-links"><span class="tc-links-lbl">🔗 Закрепить в других разделах:</span>' +
        l.links.map(function (x) {
          if (x.tab) return '<button type="button" class="tc-link-chip" data-tc="link-tab" data-tab="' + esc(x.tab) + '">' + esc(x.label) + ' →</button>';
          return '<button type="button" class="tc-link-chip" data-tc="link-cheat" data-cheat="' + esc(x.cheat) + '">' + esc(x.label) + ' →</button>';
        }).join('') + '</div>';
    }

    h += '<div class="tc-ai-row">' +
      '<button type="button" class="tc-btn tc-btn-ai' + (S.ai.busy === 'simple' ? ' is-busy' : '') + '" data-tc="ai-simple">' +
      (S.ai.busy === 'simple' ? '⏳ Объясняю…' : '🤖 Объясни ещё проще') + '</button>' +
      '<button type="button" class="tc-btn tc-btn-ai' + (S.ai.busy === 'examples' ? ' is-busy' : '') + '" data-tc="ai-examples">' +
      (S.ai.busy === 'examples' ? '⏳ Подбираю…' : '💡 Больше живых примеров') + '</button>' +
      (!hasAI() ? '<span class="tc-ai-hint">нужен ключ DeepSeek · «Мой прогресс»</span>' : '') +
      '</div>';
    if (S.ai.err) h += '<div class="tc-ai-err">⚠️ ' + esc(S.ai.err) + '</div>';
    if (S.ai.simple) h += '<div class="tc-ai-panel"><div class="tc-ai-panel-h">🤖 Учитель объясняет ещё проще</div><div class="tc-ai-panel-b">' + md(S.ai.simple) + '</div></div>';
    if (S.ai.examples) h += '<div class="tc-ai-panel"><div class="tc-ai-panel-h">💡 Свежие примеры</div><div class="tc-ai-panel-b tc-ai-lines">' +
      S.ai.examples.split('\n').filter(Boolean).map(function (line) {
        var parts = line.split('—');
        var en = parts[0].replace(/^[\d\.\)\-\s]+/, '').trim();
        return '<div class="tc-ex-line"><button type="button" class="tc-say" data-tc="say" data-text="' + esc(en) + '" title="Прослушать">🔊</button><span>' + md(line.replace(/^[\d\.\)\-\s]+/, '')) + '</span></div>';
      }).join('') + '</div></div>';

    h += askBlockHtml();
    return h;
  }

  /* ── ❓ ВОПРОС УЧИТЕЛЮ: структурный ответ (кратко + таблица + пример + подсказка) ── */
  function askTableHtml(t) {
    if (!t || !t.head || !t.head.length || !t.rows || !t.rows.length) return '';
    return '<table class="ai-tbl"><thead><tr>' +
      t.head.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + t.rows.map(function (row) {
        return '<tr>' + (row || []).map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
  }

  function askBlockHtml() {
    var a = S.ask, l = lesson();
    var h = '<div class="tc-ai-panel tc-ask"><div class="tc-ai-panel-h">❓ Спросить учителя</div>' +
      '<div class="tc-ask-row"><input type="text" id="tcAskInput" class="tc-ask-input" autocomplete="off" ' +
      'placeholder="что непонятно? спроси: «зачем нужен артикль a»" value="' + esc(a.q) + '">' +
      '<button type="button" class="tc-btn tc-btn-ai' + (a.busy ? ' is-busy' : '') + '" data-tc="ask">' +
      (a.busy ? '⏳ Думаю…' : 'Спросить →') + '</button></div>' +
      (a.savedMsg ? '<div class="tc-ask-saved">' + esc(a.savedMsg) + '</div>' : '') +
      '<div class="tc-ask-hint">Отвечу коротко, по-русски и таблицей — с примером и подсказкой' +
      (!hasAI() ? ' · нужен ключ DeepSeek «💾 Мой прогресс»' : '') + '</div>';

    if (a.answer) {
      var r = a.answer;
      if (r.raw) {
        h += '<div class="tc-ask-answer"><div class="tc-ask-short">' +
          (window.AI && AI.renderText ? AI.renderText(r.raw) : md(r.raw)) + '</div></div>';
      } else {
        h += '<div class="tc-ask-answer">';
        if (r.short) h += '<div class="tc-ask-short">' + esc(r.short) + '</div>';
        h += askTableHtml(r.table);
        if (r.example) h += '<div class="tc-ask-ex">📝 ' + esc(r.example) + '</div>';
        if (r.tip) h += '<div class="tc-ask-tip">💡 ' + esc(r.tip) + '</div>';
        if ((r.words || []).length) {
          h += '<div class="tc-ask-words"><div class="tc-h3">➕ Слова из ответа</div><div class="tc-chip-row">' +
            r.words.map(function (w) {
              var inSrs = wordKnown(w.en);
              return '<button type="button" class="tc-chip tc-word-chip-mini' + (inSrs ? ' is-in-srs' : '') + '" ' +
                'data-tc="word-srs" data-en="' + esc(w.en) + '" data-ru="' + esc(w.ru) + '" title="' +
                (inSrs ? 'Уже в повторении' : 'Добавить в повторение') + '">' +
                (inSrs ? '✓ ' : '➕ ') + esc(w.en) + (w.ru ? ' — ' + esc(w.ru) : '') + '</button>';
            }).join('') + '</div></div>';
        }
        h += '<div class="tc-ask-tools">' +
          (window.favButtonHtml ? favButtonHtml({
            id: 'thq:' + norm(a.q).slice(0, 40), type: 'other', title: a.q,
            subtitle: 'Вопрос учителю ИИ', translation: (r.short || '').slice(0, 200), speakText: '', note: l.id
          }) : '') +
          '<button type="button" class="tc-btn tc-btn-ghost" data-tc="ask-save">💾 В наработки</button></div>';
        h += '</div>';
      }
    }
    return h + '</div>';
  }

  function askTeacher() {
    var inp = document.getElementById('tcAskInput');
    var q = inp ? String(inp.value || '').trim() : S.ask.q;
    S.ask.q = q;
    if (!q) return;
    if (!hasAI()) { aiNeed(); return; }
    S.ask.busy = true; S.ask.answer = null;
    render();
    AI.lessonAsk(q, lesson().title).then(function (d) {
      S.ask.busy = false;
      S.ask.answer = (d && d.data) ? d.data : d;
      var r = S.ask.answer || {};
      var body = (r.short || r.raw || '');
      if (r.table && r.table.head && r.table.rows) {
        body += '\n\n| ' + r.table.head.join(' | ') + ' |\n|' + r.table.head.map(function () { return '---'; }).join('|') + '|';
        r.table.rows.forEach(function (row) { body += '\n| ' + (row || []).join(' | ') + ' |'; });
      }
      if (r.example) body += '\n\n📝 ' + r.example;
      if (r.tip) body += '\n\n💡 ' + r.tip;
      saveArt('ai', 'Вопрос учителю: ' + q, body);
      render();
    }).catch(function (e) {
      S.ask.busy = false;
      S.ask.answer = { raw: '⚠ ' + e.message };
      render();
    });
  }

  /* ── 💾 сохранить весь урок в наработки + ⭐ в избранное ───────── */
  function plain(s) {
    return String(s == null ? '' : s).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/\s+/g, ' ').trim();
  }
  function lessonBody(l) {
    var p = [];
    p.push('# ' + l.emoji + ' ' + l.title + ' · ' + l.level);
    if (l.goal) p.push('**Цель:** ' + l.goal);
    if (l.anchor) p.push('**Якорь:** ' + plain(l.anchor));
    (l.blocks || []).forEach(function (b) { p.push('## ' + plain(b.h)); p.push(plain(b.p)); });
    if (l.table) {
      p.push('## ' + plain(l.table.cap || 'Таблица'));
      p.push('| ' + l.table.head.join(' | ') + ' |');
      p.push('| ' + l.table.head.map(function () { return '---'; }).join(' | ') + ' |');
      l.table.rows.forEach(function (r) { p.push('| ' + r.map(plain).join(' | ') + ' |'); });
    }
    if (l.rules && l.rules.length) { p.push('## Правила'); l.rules.forEach(function (r) { p.push('- ' + plain(r)); }); }
    if (l.traps && l.traps.length) { p.push('## Ловушки'); l.traps.forEach(function (r) { p.push('- ' + plain(r)); }); }
    if (l.words && l.words.length) { p.push('## Слова'); l.words.forEach(function (w) { p.push('- ' + w.en + ' — ' + w.ru); }); }
    if (l.speak && l.speak.length) { p.push('## Фразы вслух'); l.speak.forEach(function (w) { p.push('- ' + w.en + ' — ' + w.ru); }); }
    if (l.dictation && l.dictation.length) { p.push('## Диктант'); l.dictation.forEach(function (x) { p.push('- ' + x); }); }
    if (S.final.text) p.push('## Разбор от ИИ\n' + S.final.text);
    return p.join('\n');
  }
  function saveLessonArt() {
    var l = lesson();
    saveArt('lesson', 'Урок: ' + l.title, lessonBody(l));
    try {
      if (window.Favorites) {
        var item = {
          id: 'tc-lesson:' + l.id, type: 'other', title: 'Урок: ' + l.title,
          subtitle: 'ИИ-Учитель · Лесенка', translation: (l.goal || '').slice(0, 200),
          speakText: '', note: l.level || ''
        };
        if (!Favorites.isFavorite || !Favorites.isFavorite(item.id)) Favorites.toggle(item);
      }
    } catch (e) {}
    S.final.saved = true;
    render();
  }

  /* ── СТУПЕНЬ 2: ОЗВУЧКА + МИКРОФОН ──────────────────────────── */
  function stepSpeak(l) {
    var phrases = l.speak || [];
    var cur = phrases[S.micIdx] || phrases[0] || { en: '', ru: '' };
    var micOk = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    var m = S.mic;

    var h = '<div class="tc-h3-row"><div class="tc-h3">🔊 Слушаем слова</div>' +
      ((l.words || []).length ? '<button type="button" class="tc-btn tc-btn-ghost tc-words-all" data-tc="words-srs-all">➕ Все слова в повторение</button>' : '') +
      '</div>' +
      (hasMorph(l) ? '<div class="tc-mf-legend">🟪 приставка &nbsp;·&nbsp; 🟩 суффикс или окончание — подсвечены прямо в слове</div>' : '') +
      '<div class="tc-word-grid">' +
      (l.words || []).map(function (w) {
        var inSrs = wordKnown(w.en);
        return '<div class="tc-word-chip' + (inSrs ? ' is-in-srs' : '') + '">' +
          '<button type="button" class="tc-say tc-say-big" data-tc="say" data-text="' + esc(w.en) + '" title="Прослушать">🔊</button>' +
          '<button type="button" class="tc-word-add" data-tc="word-srs" data-en="' + esc(w.en) + '" data-ru="' + esc(w.ru) + '" title="' +
          (inSrs ? 'Уже в повторении' : 'Добавить в повторение') + '">' + (inSrs ? '✓' : '➕') + '</button>' +
          '<div class="tc-word-en">' + morphHtml(w.en, w.pre, w.suf) + '</div><div class="tc-word-ru">' + esc(w.ru) + '</div></div>';
      }).join('') + '</div>';

    h += '<div class="tc-h3" style="margin-top:18px;">🎤 Фразы для произношения</div>';
    h += '<div class="tc-speak-layout"><div class="tc-phrase-list">' +
      phrases.map(function (p, i) {
        var sc = m.scores[i];
        return '<button type="button" class="tc-phrase-row' + (i === S.micIdx ? ' active' : '') + '" data-tc="mic-pick" data-i="' + i + '">' +
          '<span class="tc-phrase-en">' + esc(p.en) + '</span>' +
          '<span class="tc-phrase-ru">' + esc(p.ru) + '</span>' +
          '<span class="tc-phrase-right"><span class="tc-say" data-tc="say" data-text="' + esc(p.en) + '">🔊</span>' +
          (typeof sc === 'number' ? '<span class="tc-mic-dot ' + (sc >= 70 ? 'good' : sc >= 40 ? 'mid' : 'bad') + '">' + sc + '</span>' : '<span class="tc-mic-dot none">🎤</span>') +
          '</span></button>';
      }).join('') + '</div>';

    h += '<div class="tc-mic-card">' +
      '<div class="tc-mic-target">' +
      '<button type="button" class="tc-say tc-say-big" data-tc="say" data-text="' + esc(cur.en) + '">🔊</button>' +
      '<div><div class="tc-mic-en">' + esc(cur.en) + '</div><div class="tc-mic-ru">' + esc(cur.ru) + '</div></div></div>';

    if (!micOk) {
      h += '<div class="tc-mic-unsupported">🎙 В этом браузере распознавание речи недоступно (лучше всего работает Chrome/Edge). Просто слушай и повторяй фразу вслух — это уже тренировка.</div>';
    } else {
      h += '<div class="tc-mic-actions">' +
        '<button type="button" class="tc-btn tc-btn-mic' + (m.listening ? ' listening' : '') + '" data-tc="mic-start"' + (m.listening ? ' disabled' : '') + '>' +
        (m.listening ? '<span class="tc-pulse"></span> Слушаю… говори' : '🎤 Проверить произношение') + '</button>' +
        '<button type="button" class="tc-btn tc-btn-ghost" data-tc="say" data-text="' + esc(cur.en) + '">🔊 Ещё раз послушать</button></div>';
      if (m.err) h += '<div class="tc-ai-err">⚠️ ' + esc(m.err) + '</div>';
      if (m.heard) {
        var sc = m.score || 0;
        var cls = sc >= 70 ? 'good' : sc >= 40 ? 'mid' : 'bad';
        var verdict = sc >= 85 ? 'Отлично! Почти как носитель 🌟' : sc >= 70 ? 'Хорошо! Ещё пара повторений — и идеально 👍'
          : sc >= 40 ? 'Похоже! Послушай ещё раз и повтори медленнее 🐢' : 'Пока сложно — разбей фразу на слова и повтори за голосом 🔊';
        h += '<div class="tc-mic-result ' + cls + '"><div class="tc-mic-score-ring">' + sc + '<small>%</small></div>' +
          '<div class="tc-mic-detail"><div>Ты сказал: <b>«' + esc(m.heard) + '»</b></div><div>' + verdict + '</div>' +
          '<div class="tc-mic-bar"><i style="width:' + sc + '%"></i></div></div></div>';
      }
    }
    h += '<div class="tc-mic-tip">💡 Совет: сначала прослушай фразу 2–3 раза, потом произнеси хором с голосом, и только потом нажми «Проверить». Микрофон слушает один короткий дубль.</div>';
    h += '</div></div>';
    return h;
  }

  /* ── СТУПЕНЬ 3: ДИКТАНТ ─────────────────────────────────────── */
  function dictItems(l) {
    if (S.dict.items && S.dict.items.length) return S.dict.items;
    S.dict.items = (l.dictation || []).slice();
    S.dict.results = new Array(S.dict.items.length).fill(null);
    return S.dict.items;
  }

  function stepDict(l) {
    var items = dictItems(l);
    var i = Math.min(S.dict.idx, items.length - 1);
    var text = items[i];
    var d = S.dict;
    var done = d.results.filter(function (r) { return r === true; }).length;

    var h = '<div class="tc-h3">✍️ Диктант: слушай и печатай</div>';
    h += '<div class="tc-progress"><div class="tc-progress-bar"><i style="width:' + Math.round((i) / items.length * 100) + '%"></i></div>' +
      '<span class="tc-progress-txt">' + (i + 1) + ' / ' + items.length + ' · верно: ' + done + '</span></div>';

    h += '<div class="tc-dict-card">' +
      '<button type="button" class="tc-dict-play" data-tc="dict-play"><span>🔊</span> Слушать предложение ещё раз</button>' +
      '<div class="tc-dict-hint">Нажми «Слушать», запомни и напечатай то, что услышал. Одна-две опечатки — не страшно.</div>' +
      '<textarea class="tc-input tc-dict-input" id="tcDictInput" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Напечатай английское предложение здесь…">' + esc(d.val) + '</textarea>';

    if (!d.checked) {
      h += '<div class="tc-answer-row"><button type="button" class="tc-btn tc-btn-primary" data-tc="dict-check">✅ Проверить</button>' +
        '<button type="button" class="tc-btn tc-btn-ghost" data-tc="dict-reveal">👀 Подглядеть ответ</button></div>';
    } else {
      var ok = d.correct;
      h += '<div class="tc-feedback ' + (ok ? 'ok' : 'bad') + '">' +
        (ok ? '✅ <b>Верно!</b> Отличный слух и орфография.' : (d.revealed ? '👀 Вот правильный вариант:' : '❌ <b>Почти!</b> Сравни:')) +
        '<div class="tc-correct-line"><button type="button" class="tc-say" data-tc="say" data-text="' + esc(text) + '">🔊</button><b>' + esc(text) + '</b></div>';
      if (!ok && d.val) h += '<div class="tc-your-line">Твой вариант: ' + esc(d.val) + '</div>';
      h += '</div>';
      h += '<div class="tc-answer-row"><button type="button" class="tc-btn tc-btn-primary" data-tc="dict-next">' +
        (i + 1 < items.length ? 'Дальше →' : 'К практике 🧪') + '</button></div>';
    }
    h += '</div>';

    h += '<div class="tc-ai-row">' +
      '<button type="button" class="tc-btn tc-btn-ai' + (d.busy ? ' is-busy' : '') + '" data-tc="dict-ai">' +
      (d.busy ? '⏳ ИИ сочиняет…' : '🤖 Свой диктант от ИИ по этой теме') + '</button>' +
      (d.aiUsed ? '<span class="tc-ai-hint">ИИ-набор · 5 предложений</span>' : '') +
      (!hasAI() ? '<span class="tc-ai-hint">нужен ключ</span>' : '') +
      '</div>';
    if (d.msg) h += '<div class="tc-ai-err">⚠️ ' + esc(d.msg) + '</div>';

    h += '<div class="tc-dots">' + items.map(function (_, k) {
      var r = d.results[k];
      return '<span class="tc-dot ' + (r === true ? 'ok' : r === false ? 'bad' : k === i ? 'cur' : '') + '"></span>';
    }).join('') + '</div>';
    return h;
  }

  /* ── СТУПЕНЬ 4: ПРАКТИКА ────────────────────────────────────── */
  function allDrills(l) {
    return (l.drills || []).concat(S.drill.extra || []);
  }
  // текст вопроса: у ruen хранится русская фраза в поле ru
  function qText(q) {
    if (!q) return '';
    if (q.k === 'ruen') return '🇷🇺 Переведи на английский: ' + (q.ru || q.q || '');
    return q.q || '';
  }

  function stepDrill(l) {
    var items = allDrills(l);
    var d = S.drill;
    if (d.idx >= items.length) d.idx = items.length - 1;
    if (d.idx < 0) d.idx = 0;
    var q = items[d.idx];
    var res = d.results[d.idx];
    var answered = !!d.checked;
    var correct = d.correct;

    var doneN = d.results.filter(function (r) { return r && r.correct; }).length;
    var h = '<div class="tc-h3">🧪 Тренировка: 5 заданий урока' + (d.extra.length ? ' + ' + d.extra.length + ' от ИИ' : '') + '</div>';
    h += '<div class="tc-progress"><div class="tc-progress-bar"><i style="width:' + Math.round(d.idx / items.length * 100) + '%"></i></div>' +
      '<span class="tc-progress-txt">' + (d.idx + 1) + ' / ' + items.length + ' · верно: ' + doneN + '</span></div>';

    h += '<div class="tc-quiz-card' + (q._ai ? ' tc-quiz-ai' : '') + '">';
    if (q._ai) h += '<div class="tc-ai-tag">🤖 задание от ИИ</div>';
    h += '<div class="tc-quiz-q">' + esc(qText(q)).replace(/___/g, '<span class="tc-blank">______</span>') + '</div>';

    if (q.k === 'choose') {
      h += '<div class="tc-opts">' + (q.opts || []).map(function (op, oi) {
        var cls = 'tc-opt';
        if (answered) {
          if (oi === q.a) cls += ' right';
          else if (oi === d.picked) cls += ' wrong';
        }
        return '<button type="button" class="' + cls + '" data-tc="pick" data-i="' + oi + '"' + (answered ? ' disabled' : '') + '>' +
          '<span class="tc-opt-key">' + 'ABCD'[oi] + '</span><span>' + esc(op) + '</span></button>';
      }).join('') + '</div>';
    } else {
      var ph = q.k === 'ruen' ? 'Напиши по-английски…' : 'Впиши слово или форму…';
      h += '<textarea class="tc-input" id="tcDrillInput" rows="' + (q.k === 'ruen' ? 2 : 1) + '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + ph + '">' + esc(d.val) + '</textarea>';
      if (!answered) {
        h += '<div class="tc-answer-row"><button type="button" class="tc-btn tc-btn-primary" data-tc="drill-check">✅ Проверить</button>' +
          '<button type="button" class="tc-btn tc-btn-ghost" data-tc="drill-reveal">👀 Не знаю — показать</button></div>';
      }
    }

    if (answered) {
      h += '<div class="tc-feedback ' + (correct ? 'ok' : 'bad') + '">' +
        (correct ? '✅ <b>Верно!</b>' : '❌ <b>Не совсем.</b> Правильный ответ:') +
        '<div class="tc-correct-line"><button type="button" class="tc-say" data-tc="say" data-text="' + esc(Array.isArray(q.a) ? q.a[0] : q.a) + '">🔊</button><b>' + esc(Array.isArray(q.a) ? q.a[0] : q.a) + '</b></div>' +
        (q.why ? '<div class="tc-why">💡 ' + esc(q.why) + '</div>' : '') +
        '</div>';
      var last = d.idx + 1 >= items.length;
      h += '<div class="tc-answer-row"><button type="button" class="tc-btn tc-btn-primary" data-tc="drill-next">' +
        (last ? 'К итогу урока 🏆' : 'Следующее задание →') + '</button></div>';
    }
    h += '</div>';

    h += '<div class="tc-ai-row">' +
      '<button type="button" class="tc-btn tc-btn-ai' + (d.aiBusy ? ' is-busy' : '') + '" data-tc="drill-ai">' +
      (d.aiBusy ? '⏳ ИИ готовит задания…' : '🤖 Добавить свежие задания от ИИ') + '</button>' +
      (!hasAI() ? '<span class="tc-ai-hint">нужен ключ</span>' : '') +
      '</div>';
    if (d.msg) h += '<div class="tc-ai-err">⚠️ ' + esc(d.msg) + '</div>';

    h += '<div class="tc-dots">' + items.map(function (_, k) {
      var r = d.results[k];
      return '<span class="tc-dot ' + (r && r.correct ? 'ok' : r ? 'bad' : k === d.idx ? 'cur' : '') + '"></span>';
    }).join('') + '</div>';
    return h;
  }

  /* ── СТУПЕНЬ 5: ИТОГ ─────────────────────────────────────────── */
  function computeSummary(l) {
    var d = S.dict, dr = S.drill;
    var dictTotal = (d.items || l.dictation || []).length;
    var dictOk = d.results.filter(function (r) { return r === true; }).length;
    var drills = allDrills(l);
    var drillOk = dr.results.filter(function (r) { return r && r.correct; }).length;
    var micScores = Object.keys(S.mic.scores).map(function (k) { return S.mic.scores[k]; });
    var micAvg = micScores.length ? Math.round(micScores.reduce(function (a, b) { return a + b; }, 0) / micScores.length) : null;
    var graded = dictTotal + drills.length;
    var got = dictOk + drillOk;
    var pct = graded ? Math.round(100 * got / graded) : 0;
    var stars = pct >= 90 ? 3 : pct >= 60 ? 2 : 1;
    return { dictTotal: dictTotal, dictOk: dictOk, drillTotal: drills.length, drillOk: drillOk, micAvg: micAvg, pct: pct, stars: stars };
  }

  function saveProgress(l, sum) {
    var prev = db.done[l.id];
    var rec = {
      stars: Math.max(prev ? prev.stars || 0 : 0, sum.stars),
      bestPct: Math.max(prev ? prev.bestPct || 0 : 0, sum.pct),
      date: new Date().toISOString().slice(0, 10),
      dict: sum.dictOk + '/' + sum.dictTotal,
      drills: sum.drillOk + '/' + sum.drillTotal,
      mic: sum.micAvg
    };
    db.done[l.id] = rec;
    var xp = 0;
    Object.keys(db.done).forEach(function (id) { xp += (db.done[id].stars || 0) * 10; });
    db.xp = xp;
    saveDb();
  }

  function stepFinal(l) {
    var sum = computeSummary(l);
    if (!S.final.asked) { saveProgress(l, sum); S.final.asked = true; }
    var nextLesson = TEACHER_LESSONS[TEACHER_LESSONS.indexOf(l) + 1];

    var h = '<div class="tc-final-hero">' +
      '<div class="tc-final-stars">' + [1, 2, 3].map(function (n) {
        return '<span class="' + (n <= sum.stars ? 'lit' : '') + '">⭐</span>';
      }).join('') + '</div>' +
      '<div class="tc-final-pct"><b>' + sum.pct + '%</b><span>точность в диктанте и практике</span></div>' +
      '<div class="tc-final-title">Урок «' + esc(l.title) + '» пройден!</div></div>';

    h += '<div class="tc-final-grid">' +
      '<div class="tc-final-stat"><span>✍️ Диктант</span><b>' + sum.dictOk + ' / ' + sum.dictTotal + '</b></div>' +
      '<div class="tc-final-stat"><span>🧪 Практика</span><b>' + sum.drillOk + ' / ' + sum.drillTotal + '</b></div>' +
      '<div class="tc-final-stat"><span>🎤 Микрофон</span><b>' + (sum.micAvg == null ? '—' : sum.micAvg + '%') + '</b></div>' +
      '<div class="tc-final-stat"><span>⭐ Звёзды</span><b>' + sum.stars + ' / 3</b></div>' +
      '</div>';

    h += '<div class="tc-final-actions">' +
      '<button type="button" class="tc-btn tc-btn-ai tc-btn-big' + (S.final.busy ? ' is-busy' : '') + '" data-tc="final-ai">' +
      (S.final.busy ? '⏳ Учитель пишет разбор…' : (S.final.text ? '🔄 Обновить разбор от ИИ' : '🤖 Получить личный разбор учителя')) + '</button>' +
      '<button type="button" class="tc-btn tc-btn-primary" data-tc="final-srs"' + (S.final.savedWords ? ' disabled' : '') + '>' +
      (S.final.savedWords ? '✅ Слова добавлены в повтор' : '📌 Забрать все слова урока в повтор') + '</button>' +
      '<button type="button" class="tc-btn tc-btn-ghost" data-tc="final-save">' +
      (S.final.saved ? '✅ Урок в наработках и в избранном' : '💾 Сохранить урок в наработки и ⭐') + '</button>' +
      '<button type="button" class="tc-btn tc-btn-ghost" data-tc="final-retry">🔁 Пройти урок ещё раз</button>' +
      (nextLesson ? '<button type="button" class="tc-btn tc-btn-amber" data-tc="open" data-id="' + nextLesson.id + '">➡️ Следующий урок: ' + esc(nextLesson.emoji) + '</button>' : '') +
      '<button type="button" class="tc-btn tc-btn-ghost" data-tc="home">📚 К списку уроков</button>' +
      '</div>';

    if (S.final.text) h += '<div class="tc-ai-panel tc-final-review"><div class="tc-ai-panel-h">🎓 Личный разбор учителя</div><div class="tc-ai-panel-b">' + md(S.final.text) + '</div></div>';
    else if (!hasAI()) h += '<div class="tc-note">🔑 С ключом DeepSeek учитель напишет, что получилось хорошо, что повторить и даст 5-минутное домашнее задание. Ключ — в «💾 Мой прогресс».</div>';

    h += '<div class="tc-final-cheat"><div class="tc-col-h">📋 Шпаргалка урока — забери с собой</div><ul>' +
      l.rules.slice(0, 4).map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul></div>';
    return h;
  }

  /* ══════════════════════════════════════════════════════════════
     ДЕЙСТВИЯ
     ══════════════════════════════════════════════════════════════ */
  function gotoStep(n) {
    S.step = n;
    render();
    if (n === 2) { var l = lesson(); setTimeout(function () { say((S.dict.items || l.dictation)[S.dict.idx] || ''); }, 250); }
    window.scrollTo({ top: root.getBoundingClientRect().top + window.pageYOffset - 80, behavior: 'smooth' });
  }

  function resetLessonState(id) {
    var keepId = id || S.lessonId;
    S = fresh();
    S.view = 'lesson';
    S.lessonId = keepId;
  }

  function openLesson(id) {
    resetLessonState(id);
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ── ИИ-действия ─────────────────────────────────────────────── */
  function aiSimple() {
    if (!hasAI()) { aiNeed(); return; }
    S.ai.busy = 'simple'; S.ai.err = ''; render();
    AI.teacherSimple(lesson()).then(function (txt) {
      S.ai.busy = ''; S.ai.simple = txt || 'Пустой ответ.';
      saveArt('ai', 'Проще: ' + lesson().title, txt);
      render();
    }).catch(function (e) {
      S.ai.busy = ''; S.ai.err = e.message; render();
    });
  }
  function aiExamples() {
    if (!hasAI()) { aiNeed(); return; }
    S.ai.busy = 'examples'; S.ai.err = ''; render();
    AI.teacherExamples(lesson()).then(function (txt) {
      S.ai.busy = ''; S.ai.examples = txt || 'Пустой ответ.';
      saveArt('ai', 'Примеры: ' + lesson().title, txt);
      render();
    }).catch(function (e) {
      S.ai.busy = ''; S.ai.err = e.message; render();
    });
  }
  function aiDict() {
    if (!hasAI()) { aiNeed(); return; }
    var d = S.dict;
    d.busy = true; d.msg = ''; render();
    AI.teacherGenDrills(lesson()).then(function (data) {
      d.busy = false;
      if (data && data.raw) { d.msg = 'ИИ ответил не в том формате — попробуй ещё раз.'; render(); return; }
      var arr = data && data.dictation;
      if (!Array.isArray(arr) || arr.length < 3) { d.msg = 'Не удалось получить предложения — попробуй ещё раз.'; render(); return; }
      d.items = arr.slice(0, 6).map(function (x) { return String(x); });
      d.results = new Array(d.items.length).fill(null);
      d.idx = 0; d.val = ''; d.checked = false; d.correct = false; d.revealed = false; d.aiUsed = true;
      saveArt('ai', 'Диктант ИИ: ' + lesson().title, d.items.map(function (x) { return '- ' + x; }).join('\n'));
      render();
      setTimeout(function () { say(d.items[0]); }, 250);
    }).catch(function (e) { d.busy = false; d.msg = e.message; render(); });
  }
  function aiDrills() {
    if (!hasAI()) { aiNeed(); return; }
    var d = S.drill;
    d.aiBusy = true; d.msg = ''; render();
    AI.teacherGenDrills(lesson()).then(function (data) {
      d.aiBusy = false;
      if (data && data.raw) { d.msg = 'ИИ ответил не в том формате — попробуй ещё раз.'; render(); return; }
      var arr = data && data.drills;
      if (!Array.isArray(arr) || !arr.length) { d.msg = 'Не удалось получить задания — попробуй ещё раз.'; render(); return; }
      var valid = arr.filter(function (q) {
        var hasQ = q && (q.q || q.ru);
        return hasQ && (q.k === 'choose' ? Array.isArray(q.opts) && q.opts.length >= 2 && typeof q.a === 'number' : q.a);
      }).map(function (q) { q._ai = true; return q; });
      if (!valid.length) { d.msg = 'Задания пришли, но их не удалось разобрать.'; render(); return; }
      d.extra = (d.extra || []).concat(valid.slice(0, 5));
      d.results = d.results.concat(new Array(valid.length).fill(null));
      d.msg = '';
      saveArt('ai', 'Задания ИИ: ' + lesson().title, valid.map(function (q, i) {
        return (i + 1) + '. ' + (q.q || q.ru) + ' → ' + (q.k === 'choose' ? (q.opts || [])[q.a] : (Array.isArray(q.a) ? q.a[0] : q.a)) + (q.why ? ' — ' + q.why : '');
      }).join('\n'));
      render();
    }).catch(function (e) { d.aiBusy = false; d.msg = e.message; render(); });
  }
  function finalAi() {
    if (!hasAI()) { aiNeed(); return; }
    var f = S.final;
    f.busy = true; f.text = ''; render();
    AI.teacherReview(lesson(), computeSummary(lesson())).then(function (txt) {
      f.busy = false; f.text = txt || 'Пустой ответ.';
      saveArt('ai', 'Разбор урока: ' + lesson().title, txt);
      render();
    }).catch(function (e) { f.busy = false; f.text = '⚠️ ' + e.message; render(); });
  }
  function finalSrs() {
    var l = lesson();
    addWordsToMemory(l.words || [], 'урок: ' + l.title);
    (l.speak || []).forEach(function (p) { memory(p.en, p.ru, 'hard'); });
    S.final.savedWords = true;
    render();
  }

  /* ── диктант: проверка ──────────────────────────────────────── */
  function dictCheck(reveal) {
    var l = lesson(), d = S.dict;
    var items = dictItems(l);
    var text = items[d.idx];
    d.revealed = !!reveal;
    d.checked = true;
    d.correct = !reveal && phraseOk(text, d.val);
    d.results[d.idx] = d.correct;
    memory(text, 'Диктант · ' + l.title, d.correct ? 'ok' : 'bad');
    render();
  }
  function dictNext() {
    var l = lesson(), d = S.dict;
    var items = dictItems(l);
    if (d.idx + 1 < items.length) {
      d.idx++; d.val = ''; d.checked = false; d.correct = false; d.revealed = false;
      render();
      setTimeout(function () { say(items[d.idx]); }, 200);
    } else {
      gotoStep(3);
    }
  }

  /* ── упражнения ─────────────────────────────────────────────── */
  function drillPick(oi) {
    var d = S.drill, q = allDrills(lesson())[d.idx];
    if (d.checked || q.k !== 'choose') return;
    d.picked = oi; d.checked = true; d.correct = (oi === q.a);
    d.results[d.idx] = { correct: d.correct };
    memory(Array.isArray(q.a) ? q.a[0] : (q.opts ? q.opts[q.a] : q.a), qText(q), d.correct ? 'ok' : 'bad');
    render();
  }
  function drillCheck(reveal) {
    var d = S.drill, q = allDrills(lesson())[d.idx];
    if (q.k === 'choose') return;
    var alts = [].concat(q.a || []).concat(q.alts || []);
    var ok = false;
    if (!reveal) {
      ok = alts.some(function (a) { return phraseOk(a, d.val); });
    }
    d.checked = true; d.revealed = !!reveal; d.correct = ok;
    d.results[d.idx] = { correct: ok };
    memory(Array.isArray(q.a) ? q.a[0] : q.a, qText(q), ok ? 'ok' : 'bad');
    render();
  }
  function drillNext() {
    var d = S.drill;
    var items = allDrills(lesson());
    if (d.idx + 1 < items.length) {
      d.idx++; d.val = ''; d.picked = null; d.checked = false; d.correct = false; d.revealed = false;
      render();
    } else {
      gotoStep(4);
    }
  }

  /* ── микрофон ───────────────────────────────────────────────── */
  function micStart() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { S.mic.err = 'Распознавание речи не поддерживается этим браузером.'; render(); return; }
    var phrases = lesson().speak || [];
    var target = phrases[S.micIdx] || phrases[0];
    if (!target) return;
    try { if (recog) { recog.onresult = null; recog.onend = null; recog.onerror = null; try { recog.abort(); } catch (e) {} } } catch (e) {}
    recog = new SR();
    recog.lang = 'en-US';
    recog.interimResults = false;
    recog.maxAlternatives = 3;
    recog.continuous = false;
    S.mic.listening = true; S.mic.err = ''; S.mic.heard = ''; S.mic.score = null;
    render();
    recog.onresult = function (e) {
      var res = e.results && e.results[0];
      if (!res) return;
      var heard = res[0] ? res[0].transcript : '';
      var r = micScore(target.en, heard);
      S.mic.heard = heard;
      S.mic.score = r.score;
      S.mic.scores[S.micIdx] = r.score;
      memory(target.en, target.ru, r.score >= 70 ? 'ok' : 'bad');
    };
    recog.onerror = function (e) {
      var code = e && e.error ? e.error : '';
      if (code === 'not-allowed' || code === 'service-not-allowed') S.mic.err = 'Доступ к микрофону запрещён. Разреши микрофон в адресной строке браузера и попробуй снова.';
      else if (code === 'no-speech') S.mic.err = 'Тишина — микрофон не услышал речь. Попробуй ещё раз и говори громче.';
      else S.mic.err = 'Ошибка распознавания: ' + code;
    };
    recog.onend = function () { S.mic.listening = false; render(); };
    try { recog.start(); } catch (e) { S.mic.listening = false; S.mic.err = String(e.message || e); render(); }
  }

  /* ── навигация в другие разделы ─────────────────────────────── */
  function openTab(tab) {
    if (window.switchTab) switchTab(tab);
  }
  function openCheat(cheatId) {
    if (window.switchTab) switchTab('tab19');
    try {
      if (window.Cheats && Cheats.state) { Cheats.state().section = cheatId; Cheats.render(); }
      else {
        var b = document.querySelector('[data-ch-sec="' + cheatId + '"]');
        if (b) b.click();
      }
    } catch (e) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ══════════════════════════════════════════════════════════════
     РЕНДЕР + ДЕЛЕГИРОВАНИЕ
     ══════════════════════════════════════════════════════════════ */
  function render() {
    root = document.getElementById('teacherRoot');
    if (!root) return;
    if (S.view === 'home') root.innerHTML = homeHtml();
    else if (S.view === 'talk') root.innerHTML = talkHtml();
    else root.innerHTML = lessonHtml();
    bindInputs();
    // на мобильном степпер прокручивается — активная ступень должна быть видна
    var curStep = root.querySelector('.tc-step.current');
    if (curStep && curStep.scrollIntoView) {
      try { curStep.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {}
    }
  }

  function bindInputs() {
    var ti = document.getElementById('tcTopic');
    if (ti) {
      ti.addEventListener('input', function () { S.gen.topic = ti.value; });
      ti.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); genLesson(); }
      });
    }
    var talkIn = document.getElementById('tcTalkInput');
    if (talkIn) {
      talkIn.addEventListener('input', function () { S.talk.q = talkIn.value; });
      talkIn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); talkAsk(''); }
      });
      try { talkIn.focus(); } catch (e) {}
    }
    // значения полей храним в state без перерисовки (чтобы не терять фокус)
    var di = document.getElementById('tcDictInput');
    if (di) {
      di.addEventListener('input', function () { S.dict.val = di.value; });
      di.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!S.dict.checked) dictCheck(false); else dictNext(); }
      });
      try { di.focus(); } catch (e) {}
    }
    var ai2 = document.getElementById('tcAskInput');
    if (ai2) {
      ai2.addEventListener('input', function () { S.ask.q = ai2.value; });
      ai2.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); askTeacher(); }
      });
    }
    var qi = document.getElementById('tcDrillInput');
    if (qi) {
      qi.addEventListener('input', function () { S.drill.val = qi.value; });
      qi.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); if (!S.drill.checked) drillCheck(false); else drillNext(); }
      });
      try { qi.focus(); } catch (e) {}
    }
  }

  /* ══════════════════════════════════════════════════════════════
     МОРФЕМЫ НАГЛЯДНО: приставка 🟪 + корень + суффикс 🟩
     ══════════════════════════════════════════════════════════════ */
  var DICT_SET = null;
  function dictSet() {
    if (DICT_SET) return DICT_SET;
    DICT_SET = {};
    try {
      (window.dictionary || []).forEach(function (d) {
        if (d && d.eng) DICT_SET[String(d.eng).toLowerCase()] = 1;
      });
    } catch (e) {}
    return DICT_SET;
  }
  // приставки и суффиксы, которые не жалко подсветить (без «in» в interesting и т. п.)
  var PREF = ['under', 'inter', 'super', 'anti', 'over', 'post', 'non', 'pre', 'mis', 'dis', 're', 'un', 'im', 'il', 'ir', 'sub', 'co'];
  var SUF = ['lessness', 'fulness', 'ation', 'ition', 'ness', 'ment', 'able', 'ible', 'ful', 'less', 'ous', 'ive', 'ity', 'tion', 'sion', 'ance', 'ence', 'ing', 'ed', 'er', 'est', 'ly', 'ize', 'ise'];
  /** разбор слова по словарю: подсвечиваем приставку/суффикс только если остаток — известное слово */
  function splitMorph(en) {
    var w = String(en || '').toLowerCase();
    if (!/^[a-z\-']{5,}$/.test(w)) return null;
    var pre = '', suf = '', rest = w, i, j;
    for (i = 0; i < PREF.length; i++) {
      var pf = PREF[i];
      if (rest.indexOf(pf) === 0) {
        var tail = rest.slice(pf.length);
        if (tail.length >= 4 && (dictSet()[tail] || dictSet()[tail.replace(/e$/, '')])) { pre = pf; rest = tail; break; }
      }
    }
    for (j = 0; j < SUF.length; j++) {
      var f = SUF[j];
      if (rest.length - f.length >= 4 && rest.slice(-f.length) === f) { suf = f; rest = rest.slice(0, -f.length); break; }
    }
    if (!pre && !suf) return null;
    return { pre: pre, suf: suf };
  }
  /** HTML слова с подсветкой: сначала верим полям pre/suf от ИИ, иначе — словарю */
  function morphHtml(en, pre, suf) {
    var src = String(en == null ? '' : en);
    var lo = src.toLowerCase();
    var p = String(pre || '').toLowerCase().trim();
    var f = String(suf || '').toLowerCase().trim();
    var sp = (p && lo.indexOf(p) === 0 && lo.length - p.length >= 2) ? src.slice(0, p.length) : '';
    var sf = (f && lo.length - f.length >= 3 && lo.slice(-f.length) === f) ? src.slice(-f.length) : '';
    if (!sp && !sf) {
      var g = splitMorph(src);
      if (g) { sp = g.pre ? src.slice(0, g.pre.length) : ''; sf = g.suf ? src.slice(-g.suf.length) : ''; }
    }
    if (!sp && !sf) return esc(src);
    var mid = src.slice(sp.length, src.length - sf.length);
    return (sp ? '<span class="tc-mf-p" title="приставка">' + esc(sp) + '</span>' : '') + esc(mid) +
      (sf ? '<span class="tc-mf-s" title="суффикс / окончание">' + esc(sf) + '</span>' : '');
  }
  function hasMorph(l) {
    return (l.words || []).some(function (w) {
      return (w && (w.pre || w.suf)) || !!splitMorph(w && w.en);
    });
  }

  /* ══════════════════════════════════════════════════════════════
     ✏️ СВОЙ УРОК: нормализация ответа ИИ в схему «Лесенки»
     ══════════════════════════════════════════════════════════════ */
  function richText(x) {                       // разрешаем только <b> и <br>
    var t = esc(x == null ? '' : x);
    t = t.replace(/&lt;br\s*\/?&gt;/gi, '<br>')
      .replace(/&lt;b&gt;/gi, '<b>').replace(/&lt;\/b&gt;/gi, '</b>')
      .replace(/&lt;strong&gt;/gi, '<b>').replace(/&lt;\/strong&gt;/gi, '</b>')
      .replace(/&lt;i&gt;/gi, '<i>').replace(/&lt;\/i&gt;/gi, '</i>');
    t = t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|\s)\*(?!\s)([^*]{2,60})\*/g, '$1<i>$2</i>');
    return t.trim();
  }
  function txt(x) { return plain(x); }

  function normalizeGenerated(raw, topic) {
    var rawText = (raw && typeof raw === 'object' && raw.raw) ? String(raw.raw) : '';
    var o = (raw && typeof raw === 'object' && !raw.raw) ? raw : {};
    var blocks = (Array.isArray(o.blocks) ? o.blocks : []).map(function (b) {
      return { h: richText(b && (b.h || b.title)), p: richText(b && (b.p || b.body)) };
    }).filter(function (b) { return b.h || b.p; }).slice(0, 4);

    var table = null;
    if (o.table && Array.isArray(o.table.head) && Array.isArray(o.table.rows) && o.table.head.length) {
      var head = o.table.head.map(txt).filter(Boolean).slice(0, 5);
      var rows = o.table.rows.filter(function (r) { return Array.isArray(r) && r.length; })
        .map(function (r) { return r.map(richText).slice(0, head.length); }).slice(0, 6);
      if (head.length && rows.length) table = { cap: txt(o.table.cap) || 'Таблица', head: head, rows: rows };
    }

    var words = (Array.isArray(o.words) ? o.words : []).map(function (w) {
      return { en: txt(w && w.en), ru: txt(w && w.ru), pre: txt(w && w.pre), suf: txt(w && w.suf) };
    }).filter(function (w) { return w.en; }).slice(0, 8);

    var speak = (Array.isArray(o.speak) ? o.speak : []).map(function (x) {
      return { en: txt(x && x.en), ru: txt(x && x.ru) };
    }).filter(function (x) { return x.en; }).slice(0, 5);

    var dict = (Array.isArray(o.dictation) ? o.dictation : []).map(txt).filter(Boolean).slice(0, 6);

    var drills = (Array.isArray(o.drills) ? o.drills : []).map(function (d) {
      if (!d || typeof d !== 'object') return null;
      var why = txt(d.why);
      if (d.k === 'choose' && Array.isArray(d.opts) && d.opts.length) {
        var opts = d.opts.map(txt).filter(Boolean).slice(0, 4);
        var ai = typeof d.a === 'number' ? d.a : parseInt(d.a, 10);
        if (!opts.length || isNaN(ai)) return null;
        return { k: 'choose', q: txt(d.q), opts: opts, a: Math.max(0, Math.min(opts.length - 1, ai)), why: why };
      }
      if (d.k === 'ruen') return { k: 'ruen', ru: txt(d.ru || d.q), a: txt(d.a), why: why };
      if (d.a) return { k: 'fill', q: txt(d.q), a: txt(d.a), why: why };
      return null;
    }).filter(Boolean).slice(0, 6);

    var looksJson = /^[\s\uFEFF]*[\[{]/.test(rawText);          // похоже на обрезанный JSON
    if (!blocks.length && rawText.length > 60 && !looksJson) {
      // ответ не влез в лимит или пришёл не по схеме — не выбрасываем его, показываем как есть
      blocks = [{
        h: 'Урок от ИИ — текст как есть',
        p: '<div class="tc-raw-p">' + esc(rawText.slice(0, 4000)).replace(/\n/g, '<br>') + '</div>'
      }];
    }
    if (!blocks.length) {
      var bad = new Error('ИИ ответил не по формату'); bad.format = true; throw bad;
    }
    if (!words.length) words = [{ en: '', ru: '' }].filter(function () { return false; });
    if (!speak.length) speak = [];
    if (!dict.length) dict = speak.map(function (x) { return x.en; }).filter(Boolean).slice(0, 5);
    if (!dict.length) dict = [txt(o.title)].filter(Boolean);
    if (!drills.length && words[0] && words[0].en) {
      drills = [{ k: 'ruen', ru: words[0].ru || 'переведи', a: words[0].en, why: '', _ai: true }];
    }
    if (!drills.length) drills = [{ k: 'fill', q: 'Напиши пример по теме', a: '', why: '' }];

    var id = 'gen-' + (hashStr(topic) + '-' + Date.now().toString(36)).slice(0, 14);
    return {
      id: id,
      emoji: txt(o.emoji) || '🤖',
      level: /^(A1|A2|B1|B2)$/.test(String(o.level || '').toUpperCase()) ? String(o.level).toUpperCase() : 'A2',
      mins: Math.max(5, Math.min(25, parseInt(o.mins, 10) || 10)),
      tag: txt(o.tag) || 'своя тема',
      title: txt(o.title) || topic,
      goal: txt(o.goal) || ('Разобрать тему «' + topic + '»'),
      anchor: richText(o.anchor),
      blocks: blocks,
      table: table,
      rules: (Array.isArray(o.rules) ? o.rules : []).map(richText).filter(Boolean).slice(0, 6),
      traps: (Array.isArray(o.traps) ? o.traps : []).map(richText).filter(Boolean).slice(0, 4),
      links: [],
      words: words,
      speak: speak,
      dictation: dict,
      drills: drills,
      topic: topic,
      made: new Date().toISOString()
    };
  }
  function hashStr(s) {
    var h = 5381, i = 0;
    s = String(s || '');
    for (; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  function genLesson() {
    var inp = document.getElementById('tcTopic');
    var topic = (inp ? inp.value : S.gen.topic) || S.gen.topic || '';
    topic = String(topic).trim();
    S.gen.topic = topic;
    if (!topic) { S.gen.msg = 'Напиши тему — например «Present Perfect»'; S.gen.err = true; render(); return; }
    if (!hasAI()) { aiNeed(); return; }
    S.gen.busy = true; S.gen.msg = '⏳ ИИ собирает урок: объяснение, таблица, примеры, диктант и 5 заданий…'; S.gen.err = false;
    render();
    AI.genLadder(topic).then(function (raw) {
      return normalizeGenerated(raw, topic);
    }).catch(function (e) {
      if (!(e && e.format)) throw e;
      S.gen.msg = '⏳ Ответ не влез целиком — собираю короткую версию…';
      render();
      return AI.genLadder(topic, true).then(function (raw2) { return normalizeGenerated(raw2, topic); });
    }).then(function (l) {
      /* Ничего не перезаписываем и не выкидываем: каждый урок остаётся навсегда.
         Если тема повторяется — это отдельный урок (другая версия объяснения),
         а лишнее всегда можно удалить вручную кнопкой 🗑. */
      custom.unshift(l);
      var okSaved = saveCustom(custom);
      if (okSaved) archiveSoon();
      S.gen.busy = false;
      S.gen.msg = okSaved ? '✅ Готово: «' + l.title + '» — сохранил и открываю урок'
        : '⚠ Место в браузере закончилось — урок не сохранится после перезагрузки. Открой «💾 Мои сохранения» и отправь архив в git';
      S.gen.err = !okSaved;
      if (okSaved) toast('💾 Урок «' + l.title + '» сохранён · всего своих уроков: ' + custom.length);
      openLesson(l.id);
    }).catch(function (e) {
      S.gen.busy = false; S.gen.err = true;
      S.gen.msg = '⚠ ' + ((e && e.message) || 'не получилось собрать урок');
      render();
    });
  }

  /* ══════════════════════════════════════════════════════════════
     💬 СВОБОДНОЕ ОБЩЕНИЕ: короткие ответы по любой грамматике
     ══════════════════════════════════════════════════════════════ */
  function freeAnswerHtml(a) {
    if (!a) return '';
    if (a.raw) return '<div class="tc-talk-raw">' + esc(a.raw) + '</div>';
    var h = '';
    if (a.rule) h += '<div class="tc-talk-rule">' + esc(a.rule) + '</div>';
    if (a.table && Array.isArray(a.table.head) && Array.isArray(a.table.rows) && a.table.rows.length) {
      h += '<table class="ai-tbl"><thead><tr>' + a.table.head.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') +
        '</tr></thead><tbody>' + a.table.rows.map(function (r) {
          return '<tr>' + (r || []).map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table>';
    }
    if (Array.isArray(a.examples) && a.examples.length) {
      h += '<div class="tc-talk-ex">' + a.examples.map(function (x) {
        var line = String(x || '');
        var en = line.split('—')[0].trim();
        return '<div class="tc-ex-line"><button type="button" class="tc-say" data-tc="say" data-text="' + esc(en) + '">🔊</button>' +
          '<span>' + esc(line) + '</span></div>';
      }).join('') + '</div>';
    }
    if (Array.isArray(a.words) && a.words.length) {
      h += '<div class="tc-talk-words-lbl">➕ слова из ответа — в повторение:</div><div class="tc-chips tc-talk-words">' +
        a.words.map(function (w) {
          var en = txt(w && w.en), ru = txt(w && w.ru);
          if (!en) return '';
          var inSrs = wordKnown(en);
          return '<button type="button" class="tc-chip tc-word-chip-mini' + (inSrs ? ' is-in-srs' : '') + '" data-tc="talk-words" data-en="' + esc(en) + '" data-ru="' + esc(ru) + '">' +
            (inSrs ? '✓ ' : '➕ ') + esc(en) + (ru ? ' — ' + esc(ru) : '') + '</button>';
        }).join('') + '</div>';
    }
    if (a.trap) h += '<div class="tc-talk-trap">⚠️ ' + esc(a.trap) + '</div>';
    if (a.tip) h += '<div class="tc-talk-tip">💡 ' + esc(a.tip) + '</div>';
    return h || '<div class="tc-talk-raw">ИИ не дал ответа — спроси иначе.</div>';
  }

  function talkAsk(q) {
    var inp = document.getElementById('tcTalkInput');
    var question = String(q || (inp ? inp.value : '') || S.talk.q || '').trim();
    if (!question) return;
    if (!hasAI()) { aiNeed(); return; }
    S.talk.q = '';
    var t = S.talk;
    t.msgs.push({ role: 'q', text: question });
    var lastPair = null;
    for (var i = t.msgs.length - 1; i >= 0; i--) {
      if (t.msgs[i].role === 'a') { lastPair = { a: (t.msgs[i].answer && t.msgs[i].answer.rule) || '', q: '' }; break; }
    }
    if (lastPair) {
      for (var j = t.msgs.length - 1; j >= 0; j--) {
        if (t.msgs[j].role === 'q') { lastPair.q = t.msgs[j].text; break; }
      }
    }
    t.busy = true; t.err = '';
    render();
    AI.freeAsk(question, lastPair).then(function (d) {
      t.busy = false;
      var ans = (d && d.data) ? d.data : d;
      t.msgs.push({ role: 'a', answer: ans || { raw: '' }, text: question });
      saveArt('ai', 'Учитель: ' + question, (ans && (ans.rule || ans.raw)) || question);
      render();
      var list = root && root.querySelector('.tc-talk-list');
      if (list) { try { list.lastElementChild.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
    }).catch(function (e) {
      t.busy = false;
      t.msgs.push({ role: 'a', answer: { raw: '⚠ ' + ((e && e.message) || 'ошибка') }, text: question });
      render();
    });
  }

  function talkHtml() {
    var t = S.talk;
    var h = '<div class="tc-talk">' +
      '<div class="tc-talk-head">' +
      '<button type="button" class="tc-btn tc-btn-ghost" data-tc="talk-back">← К урокам</button>' +
      '<div class="tc-talk-ttl">💬 Свободное общение · ИИ-учитель</div>' +
      (t.msgs.some(function (m) { return m.answer && Array.isArray(m.answer.words) && m.answer.words.length; })
        ? '<button type="button" class="tc-btn tc-btn-ghost" data-tc="talk-words" data-scope="all">➕ Все слова в повторение</button>' : '') +
      (t.msgs.length ? '<button type="button" class="tc-btn tc-btn-ghost" data-tc="talk-clear">🧹 Очистить</button>' : '') +
      '</div>' +
      '<div class="tc-note">Спроси про любую грамматику — ответ будет коротким: правило → примеры → ловушка → мнемоника. ' +
      'Каждый ответ ≈90 слов, повторный вопрос берётся из кэша и не тратит токены.</div>';

    h += '<div class="tc-talk-list">';
    if (!t.msgs.length) {
      h += '<div class="tc-talk-empty">Пока пусто. Начни с одного из вопросов:</div>';
      h += '<div class="tc-chips">' + TALK_TOPICS.map(function (q) {
        return '<button type="button" class="tc-chip" data-tc="talk-chip" data-q="' + esc(q) + '">' + esc(q) + '</button>';
      }).join('') + '</div>';
    }
    t.msgs.forEach(function (m, i) {
      if (m.role === 'q') {
        h += '<div class="tc-talk-q"><span>' + esc(m.text) + '</span></div>';
      } else {
        h += '<div class="tc-talk-a">' + freeAnswerHtml(m.answer) +
          '<div class="tc-talk-actions">' +
          (window.favButtonHtml ? favButtonHtml({
            id: 'thtalk:' + hashStr(m.text), type: 'other', title: m.text,
            subtitle: 'Свободное общение с учителем',
            translation: ((m.answer && m.answer.rule) || '').slice(0, 200), speakText: '', note: 'teacher'
          }) : '') +
          '<button type="button" class="tc-btn tc-btn-ghost" data-tc="talk-save" data-i="' + i + '">💾 В наработки</button>' +
          '</div></div>';
      }
    });
    if (t.busy) h += '<div class="tc-talk-a tc-talk-wait">⏳ Учитель печатает…</div>';
    h += '</div>';

    h += '<div class="tc-gen-row">' +
      '<input id="tcTalkInput" class="tc-input" type="text" placeholder="спроси что угодно: «в чём разница since и for»…" value="' + esc(t.q || '') + '">' +
      '<button type="button" class="tc-btn tc-btn-primary tc-btn-big" data-tc="talk-ask"' + (t.busy ? ' disabled' : '') + '>' +
      (t.busy ? '⏳…' : 'Спросить') + '</button></div>' +
      (hasAI() ? '' : '<div class="tc-ai-hint">нужен ключ DeepSeek — 🛠 → «🔌 Подключение»</div>') +
      '</div>';
    return h;
  }

  function onClick(e) {
    var el = e.target.closest ? e.target.closest('[data-tc]') : null;
    if (!el || !root.contains(el)) return;
    var act = el.getAttribute('data-tc');
    switch (act) {
      case 'home': S.view = 'home'; S.lessonId = null; render(); window.scrollTo({ top: 0 }); break;
      case 'open': openLesson(el.getAttribute('data-id')); break;
      case 'step': gotoStep(parseInt(el.getAttribute('data-n'), 10)); break;
      case 'next':
        if (S.step === 2 && !S.dict.checked) { dictCheck(false); }
        else if (S.step === 3 && !S.drill.checked) {
          var q = allDrills(lesson())[S.drill.idx];
          if (q && q.k === 'choose' && S.drill.picked == null) { /* ждём выбор */ }
          else if (q && q.k !== 'choose') { drillCheck(false); }
        }
        else gotoStep(Math.min(4, S.step + 1));
        break;
      case 'prev': gotoStep(Math.max(0, S.step - 1)); break;
      case 'say': e.preventDefault(); say(el.getAttribute('data-text')); break;
      case 'link-tab': openTab(el.getAttribute('data-tab')); break;
      case 'link-cheat': openCheat(el.getAttribute('data-cheat')); break;

      case 'ai-simple': aiSimple(); break;
      case 'ai-examples': aiExamples(); break;
      case 'dict-ai': aiDict(); break;
      case 'drill-ai': aiDrills(); break;
      case 'final-ai': finalAi(); break;
      case 'final-srs': finalSrs(); break;
      case 'final-retry': openLesson(S.lessonId); break;
      case 'final-save': saveLessonArt(); break;
      case 'ask': askTeacher(); break;
      case 'gen': genLesson(); break;
      case 'push': {
        if (!window.GitSync || !GitSync.push) { toast('Архив недоступен'); break; }
        toast('☁️ Отправляю уроки в архив…');
        GitSync.push({ force: true }).then(function (r) {
          if (r && r.ok) toast('✅ В архиве: уроков ' + custom.length + ', наработок ' + (r.count || 0));
          else toast('⚠ ' + ((r && r.error) || 'не получилось отправить'));
          render();
        });
        break;
      }
      case 'pull-public': {
        if (!window.GitSync || !GitSync.pullPublic) { toast('Архив недоступен'); break; }
        toast('⬇️ Читаю архив из репозитория…');
        GitSync.pullPublic().then(function (r) {
          custom = loadCustom();
          if (r && r.ok) toast('✅ Из архива добавлено: ' + (r.lessons ? ('уроков ' + r.lessons + ' · ') : '') + (r.added || 0) + ' записей');
          else toast('⚠ ' + ((r && r.error) || 'в архиве пусто'));
          render();
        });
        break;
      }
      case 'word-srs': {
        addWordsToMemory([{ en: el.getAttribute('data-en'), ru: el.getAttribute('data-ru') }], 'урок: ' + lesson().title);
        render();
        break;
      }
      case 'words-srs-all': {
        addWordsToMemory(lesson().words || [], 'урок: ' + lesson().title);
        render();
        break;
      }
      case 'talk-words': {
        var tw = el.getAttribute('data-scope');
        var pool = [];
        S.talk.msgs.forEach(function (m) {
          if (m.role === 'a' && m.answer && Array.isArray(m.answer.words)) pool = pool.concat(m.answer.words);
        });
        addWordsToMemory(tw === 'all' ? pool : [{ en: el.getAttribute('data-en'), ru: el.getAttribute('data-ru') }], 'свободное общение');
        render();
        break;
      }
      case 'gen-chip': {
        var chipQ = el.getAttribute('data-q') || '';
        S.gen.topic = chipQ;
        var ti = document.getElementById('tcTopic');
        if (ti) ti.value = chipQ;
        genLesson();
        break;
      }
      case 'gen-del': {
        var gid = el.getAttribute('data-id');
        var gl = null;
        custom.forEach(function (c) { if (c.id === gid) gl = c; });
        if (!gl) break;
        if (window.confirm('Удалить свой урок «' + gl.title + '»? Прогресс по нему тоже уйдёт.')) {
          custom = custom.filter(function (c) { return c.id !== gid; });
          saveCustom(custom);
          archiveSoon();
          try { delete db.done[gid]; saveDb(); } catch (e) {}
          if (S.lessonId === gid) { S.view = 'home'; S.lessonId = null; }
          render();
        }
        break;
      }
      case 'talk': S.view = 'talk'; render(); window.scrollTo({ top: 0 }); break;
      case 'talk-back': S.view = 'home'; render(); window.scrollTo({ top: 0 }); break;
      case 'talk-ask': talkAsk(''); break;
      case 'talk-chip': talkAsk(el.getAttribute('data-q') || ''); break;
      case 'talk-clear': S.talk.msgs = []; render(); break;
      case 'talk-save': {
        var mi = parseInt(el.getAttribute('data-i'), 10) || 0;
        var mm = S.talk.msgs[mi] || {};
        var aa = mm.answer || {};
        var body3 = (aa.rule || aa.raw || '') +
          (Array.isArray(aa.examples) && aa.examples.length ? '\n\n📝 ' + aa.examples.join('\n') : '') +
          (aa.trap ? '\n\n⚠️ ' + aa.trap : '') + (aa.tip ? '\n\n💡 ' + aa.tip : '');
        saveArt('ai', 'Учитель: ' + (mm.text || 'вопрос'), body3 || mm.text || '');
        S.talk.savedMsg = '💾 Ответ в наработках — найдёшь поиском (Ctrl/⌘ + K)';
        render();
        break;
      }
      case 'ask-save': {
        var an = S.ask.answer || {};
        var body2 = (an.short || an.raw || '') + (an.tip ? '\n\n💡 ' + an.tip : '');
        saveArt('ai', 'Вопрос учителю: ' + (S.ask.q || 'вопрос'), body2 || S.ask.q);
        S.ask.savedMsg = '💾 Ответ в наработках — найдёшь поиском (Ctrl/⌘ + K), оттуда можно удалить 🗑';
        render();
        break;
      }

      case 'mic-pick':
        S.micIdx = parseInt(el.getAttribute('data-i'), 10) || 0;
        S.mic.heard = ''; S.mic.score = null; S.mic.err = '';
        render();
        break;
      case 'mic-start': micStart(); break;

      case 'dict-play': {
        var items = dictItems(lesson());
        say(items[S.dict.idx]);
        break;
      }
      case 'dict-check': dictCheck(false); break;
      case 'dict-reveal': dictCheck(true); break;
      case 'dict-next': dictNext(); break;

      case 'pick': drillPick(parseInt(el.getAttribute('data-i'), 10)); break;
      case 'drill-check': drillCheck(false); break;
      case 'drill-reveal': drillCheck(true); break;
      case 'drill-next': drillNext(); break;
    }
  }

  function init() {
    root = document.getElementById('teacherRoot');
    if (!root) return;
    if (root.getAttribute('data-tc-bound') !== '1') {
      root.setAttribute('data-tc-bound', '1');
      root.addEventListener('click', onClick);
    }
    render();
  }

  // ⬅ из урока возвращает к списку уроков, ➡ — снова в урок
  if (window.Nav) {
    Nav.register('teacherRoot', {
      get: function () { return S.view === 'lesson' ? 'lesson' : null; },
      back: function () { S.view = 'home'; render(); try { window.scrollTo({ top: 0 }); } catch (e) {} },
      forward: function () { S.view = 'lesson'; render(); }
    });
  }

  window.Teacher = {
    render: init,
    open: function (id) { S.view = 'lesson'; S.lessonId = id || TEACHER_LESSONS[0].id; render(); },
    state: function () { return S; },
    db: function () { return db; },
    lessons: allLessons(),
    custom: function () { return custom; },
    gen: function (t) { S.gen.topic = t || ''; genLesson(); },
    talk: function (q) { S.view = 'talk'; if (q) talkAsk(q); else render(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
