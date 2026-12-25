// ═══════════════════════════════════════════════════════════
// check-app.js — 🎯 ПРОВЕРКА: один проверочный раздел по ВСЕМУ приложению
// ───────────────────────────────────────────────────────────
// Берёт данные из всех баз: словарь, шпаргалки (семьи, синонимы, связки,
// фразовые, ложные друзья, ловушки, суффиксы), приставки и корни,
// банк грамматических вопросов (quiz.js) и ваши собственные слова.
// Фильтры по тематике, сортировка, режимы «квиз» и «диктант».
// Каждый ответ пишется в SRS → влияет на «Повторение» и «Сегодня».
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';

  var state = {
    topic: 'all', sort: 'mix', mode: 'quiz',
    items: [], i: 0, right: 0, done: false,
    picked: '', feedback: '', typed: '', total: 12, msg: ''
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function pick(arr, n, skip) {
    return shuffle(arr.filter(function (x) { return x !== skip; })).slice(0, n);
  }
  /* правдоподобные варианты: тот же тип слова и похожая длина ответа */
  function near(list, item, key, n) {
    var target = String(item[key] || '');
    var same = list.filter(function (x) {
      if (!x || x === item) return false;
      var v = String(x[key] || '');
      if (!v || v === target) return false;
      if (item.pos && x.pos && item.pos !== x.pos) return false;
      return Math.abs(v.length - target.length) <= 6;
    });
    if (same.length >= n) return shuffle(same).slice(0, n).map(function (x) { return x[key]; });
    var loose = list.filter(function (x) { return x && x !== item && x[key] && x[key] !== target; });
    var out = same.map(function (x) { return x[key]; });
    shuffle(loose).forEach(function (x) { if (out.length < n && out.indexOf(x[key]) === -1) out.push(x[key]); });
    return out.slice(0, n);
  }
  function say(text) { try { if (typeof speakText === 'function') speakText(text); } catch (e) {} }
  function dataReady() {
    return typeof dictionary !== 'undefined' && typeof LINKERS !== 'undefined'
      && typeof prefixes !== 'undefined' && typeof wordBuilderKit !== 'undefined';
  }

  /* значение аффикса покороче: «ДО, ПЕРЕД, ЗАРАНЕЕ» → «до, перед» */
  function shortMeaning(m) {
    var t = String(m || '').replace(/\s+/g, ' ').trim();
    if (!t) return '';
    t = t.split('—')[0].split('·')[0].trim();
    if (t.length > 26) t = t.slice(0, 26).replace(/[,;:]$/, '').trim();
    if (t.length < 3) return '';
    return t;
  }

  /* ── сбор данных со всего приложения ─────────────────────────── */
  var CACHE = null;
  function pools() {
    if (CACHE && dataReady()) return CACHE;
    var P = {
      dict: [], mine: [], cheats: [], affixes: [], families: [], linkers: [],
      falseFriends: [], traps: [], grammar: [], affixFacts: []
    };
    var seen = {};
    function put(bucket, en, ru, extra) {
      var e = String(en == null ? '' : en).trim(), r = String(ru == null ? '' : ru).trim();
      if (!e || !r || r.length > 34) return;
      if (!/^[a-zA-Z][a-zA-Z' -]*$/.test(e)) return;
      var k = norm(e);
      if (!k || seen[bucket + '|' + k]) return;
      seen[bucket + '|' + k] = 1;
      var o = { en: e, ru: r, kind: 'word' };
      if (extra) for (var p in extra) if (Object.prototype.hasOwnProperty.call(extra, p)) o[p] = extra[p];
      P[bucket].push(o);
    }

    try {
      (typeof dictionary !== 'undefined' ? dictionary : []).forEach(function (w) {
        put('dict', w.eng, w.ru, { tr: w.tr || '', pos: w.pos || '' });
      });
    } catch (e) {}
    try {
      if (window.Memory && Memory.allCards) {
        Memory.allCards().forEach(function (c) {
          if (!c || !c.en || c.type === 'phrase') return;
          put('mine', c.en, c.ru, { pos: c.cat || 'моё' });
        });
      }
    } catch (e) {}
    try {
      (typeof WORD_FAMILIES !== 'undefined' ? WORD_FAMILIES : []).forEach(function (f) {
        (f.forms || []).forEach(function (x) { put('cheats', x.word, x.ru, { pos: 'семьи' }); });
        put('cheats', f.base, f.ru, { pos: 'семьи' });
      });
      (typeof wordBuilderKit !== 'undefined' ? wordBuilderKit : []).forEach(function (g) {
        (g.forms || []).forEach(function (f) { put('cheats', f.word, f.meaning, { pos: 'словообразование' }); });
      });
      (typeof SYNONYM_SETS !== 'undefined' ? SYNONYM_SETS : []).forEach(function (s) {
        put('cheats', s.base, s.ru, { pos: 'синонимы' });
        (s.items || []).forEach(function (i) { put('cheats', i.w || i.en, i.ru, { pos: 'синонимы' }); });
      });
      (typeof PHRASAL_NOTE !== 'undefined' ? PHRASAL_NOTE : []).forEach(function (g) {
        (g.items || []).forEach(function (i) { put('cheats', i.pv, i.ru, { pos: 'фразовые' }); });
      });
      (typeof LINKERS !== 'undefined' ? LINKERS : []).forEach(function (g) {
        (g.items || []).forEach(function (i) { put('linkers', i.en, i.ru, { pos: 'связки' }); });
      });
      (typeof FALSE_FRIENDS !== 'undefined' ? FALSE_FRIENDS : []).forEach(function (f) {
        put('falseFriends', f.w, f.ru, { note: f.note || '' });
      });
      (typeof RU_TRAPS !== 'undefined' ? RU_TRAPS : []).forEach(function (t) {
        if (t && t.right && t.wrong) P.traps.push({ right: t.right, wrong: t.wrong, ru: t.ru || '', why: t.why || '', kind: 'trap' });
      });
      (typeof ADJ_PREP !== 'undefined' ? ADJ_PREP : []).forEach(function (g) {
        (g.items || []).forEach(function (i) { put('cheats', i.adj, i.ru, { pos: 'предлог + прил.' }); });
      });
    } catch (e) {}
    try {
      (typeof prefixes !== 'undefined' ? prefixes : []).forEach(function (p) {
        if (!p || !p.words || !p.words.length) return;
        (p.words || []).forEach(function (w) { put('affixes', w.word, w.trans, { pos: p.type === 'suffix' ? 'суффикс' : 'приставка' }); });
        var mean = String(p.meaning || p.explanation || '').trim();
        mean = shortMeaning(mean);
        if (mean) P.affixFacts.push({ affix: String(p.affix || p.id), mean: mean,
          factKind: p.type === 'suffix' ? 'суффикс' : 'приставка',
          ex: p.words[0].word, exRu: p.words[0].trans || '' });
      });
      (typeof wordRoots !== 'undefined' ? wordRoots : []).forEach(function (r) {
        (r.words || []).forEach(function (w) { put('affixes', w.word, w.trans, { pos: 'корень' }); });
        if (r.meaning) P.affixFacts.push({ affix: r.root, mean: shortMeaning(String(r.meaning)), factKind: 'корень',
          ex: (r.words[0] || {}).word || '', exRu: (r.words[0] || {}).trans || '' });
      });
    } catch (e) {}
    try {
      (typeof quizQuestions !== 'undefined' ? quizQuestions : []).forEach(function (q) {
        if (!q || !q.q || !q.options || typeof q.correct !== 'number') return;
        P.grammar.push({
          kind: 'grammar', q: q.q, options: q.options.slice(),
          correct: q.options[q.correct], hint: q.hint || '', topic: q.category || ''
        });
      });
    } catch (e) {}
    CACHE = P;
    return P;
  }

  /* ── какие темы / сколько вопросов ───────────────────────────── */
  var TOPICS = [
    { id: 'all', emoji: '📚', title: 'Всё вместе' },
    { id: 'dict', emoji: '📖', title: 'Словарь' },
    { id: 'mine', emoji: '➕', title: 'Мои слова' },
    { id: 'cheats', emoji: '📌', title: 'Шпаргалки' },
    { id: 'linkers', emoji: '🔗', title: 'Связки' },
    { id: 'affixes', emoji: '🧬', title: 'Приставки и корни' },
    { id: 'falseFriends', emoji: '⚠️', title: 'Ложные друзья' },
    { id: 'traps', emoji: '🇷🇺', title: 'Русские ловушки' },
    { id: 'grammar', emoji: '📏', title: 'Грамматика' }
  ];

  function counts() {
    var P = pools(), c = {};
    TOPICS.forEach(function (t) {
      if (t.id === 'all') {
        c.all = P.dict.length + P.mine.length + P.cheats.length + P.linkers.length + P.affixes.length
          + P.falseFriends.length + P.traps.length + P.grammar.length;
      } else c[t.id] = (P[t.id] || []).length;
    });
    return c;
  }

  /* ── сортировка: «сначала слабые» по SRS ────────────────────── */
  function boxOf(en) {
    try {
      var all = window.Memory && Memory.allCards ? Memory.allCards() : [];
      var k = norm(en);
      for (var i = 0; i < all.length; i++) if (norm(all[i].en) === k) return all[i].box || 0;
    } catch (e) {}
    return 9;   // не встречалось — считаем «слабым» последним
  }
  function order(list) {
    if (state.sort === 'weak') return list.slice().sort(function (a, b) {
      var ba = boxOf(a.en || a.correct || ''), bb = boxOf(b.en || b.correct || '');
      return ba - bb;
    });
    if (state.sort === 'az') return list.slice().sort(function (a, b) {
      return String(a.en || a.correct || '').localeCompare(String(b.en || b.correct || ''));
    });
    return shuffle(list);
  }

  /* ── генератор вопросов ──────────────────────────────────────── */
  function wordPool() {
    var P = pools(), out = [];
    if (state.topic === 'all') out = P.dict.concat(P.mine, P.cheats, P.linkers, P.affixes);
    else if (state.topic === 'dict') out = P.dict.concat(P.mine);
    else if (state.topic === 'cheats') out = P.cheats.concat(P.linkers);
    else out = (P[state.topic] || []).slice();
    return out;
  }

  function build() {
    state.items = []; state.i = 0; state.right = 0; state.done = false;
    state.picked = ''; state.feedback = ''; state.typed = '';
    var P = pools(), items = [], guard = 0, used = {};
    var n = state.total;
    var words = wordPool().filter(function (w) { return w && w.en && w.ru && w.kind !== 'grammar'; });

    // темы из одного источника собираем напрямую — так не бывает «пустых» вопросов
    if (state.topic === 'grammar') {
      items = shuffle(P.grammar).slice(0, n).map(function (q) { return Object.assign({}, q, { options: q.options.slice() }); });
      state.items = items;
      return;
    }
    if (state.topic === 'traps') {
      items = shuffle(P.traps).slice(0, n).map(function (t) {
        return { kind: 'trap', q: 'Как сказать правильно?', options: [t.right, t.wrong], correct: t.right,
          hint: t.ru || '', en: t.right, ru: t.ru || '', pos: 'ловушки' };
      });
      state.items = items;
      return;
    }
    if (state.topic === 'falseFriends') {
      items = shuffle(P.falseFriends).slice(0, n).map(function (ff) {
        return { kind: 'false', q: '<b>' + esc(ff.en) + '</b> — это…',
          options: [ff.ru].concat(near(P.falseFriends, ff, 'ru', 3)),
          correct: ff.ru, hint: 'ложный друг', en: ff.en, ru: ff.ru, pos: 'ложные друзья' };
      });
      state.items = items;
      return;
    }
    if (state.topic === 'linkers') {
      items = shuffle(P.linkers).slice(0, n).map(function (lk) {
        return { kind: 'linker', q: 'Какая связка значит «' + esc(lk.ru) + '»?',
          options: [lk.en].concat(near(P.linkers, lk, 'en', 3)),
          correct: lk.en, hint: 'связка', en: lk.en, ru: lk.ru, pos: 'связки' };
      });
      state.items = items;
      return;
    }

    if (state.mode === 'dictation') {
      var poolD = words.filter(function (w) { return /^[a-zA-Z][a-zA-Z'-]*$/.test(w.en); });
      while (items.length < Math.min(n, poolD.length) && guard++ < 500) {
        var w = poolD[Math.floor(Math.random() * poolD.length)];
        if (used['d' + w.en]) continue;
        used['d' + w.en] = 1;
        items.push({ kind: 'dictation', q: 'Напиши слово, которое слышишь', correct: w.en, hint: w.ru, en: w.en, ru: w.ru, pos: w.pos });
      }
      state.items = items;
      return;
    }

    while (items.length < n && guard++ < n * 20) {
      var roll = items.length % 6;
      // аффиксы
      if ((state.topic === 'all' || state.topic === 'affixes') && roll === 3 && P.affixFacts.length > 4) {
        var af = P.affixFacts[Math.floor(Math.random() * P.affixFacts.length)];
        if (used['a' + af.affix]) continue;
        used['a' + af.affix] = 1;
        var sameKind = P.affixFacts.filter(function (x) { return x.factKind === af.factKind; });
        items.push({ kind: 'affix', q: 'Что значит <b>' + esc(af.affix) + '</b>?',
          options: [af.mean].concat(near(sameKind.length > 4 ? sameKind : P.affixFacts, af, 'mean', 3)),
          correct: af.mean, hint: af.ex ? af.ex + ' — ' + af.exRu : '',
          en: af.ex || af.affix, ru: af.exRu || af.mean, pos: af.factKind });
        continue;
      }
      // связки
      if ((state.topic === 'all' || state.topic === 'linkers' || state.topic === 'cheats') && roll === 1 && P.linkers.length > 4) {
        var lk = P.linkers[Math.floor(Math.random() * P.linkers.length)];
        if (used['l' + lk.en]) continue;
        used['l' + lk.en] = 1;
        items.push({ kind: 'linker', q: 'Какая связка значит «' + esc(lk.ru) + '»?',
          options: [lk.en].concat(near(P.linkers, lk, 'en', 3)),
          correct: lk.en, hint: 'связка', en: lk.en, ru: lk.ru, pos: 'связки' });
        continue;
      }
      // ложные друзья
      if ((state.topic === 'all' || state.topic === 'falseFriends') && roll === 4 && P.falseFriends.length > 4) {
        var ff = P.falseFriends[Math.floor(Math.random() * P.falseFriends.length)];
        if (used['f' + ff.en]) continue;
        used['f' + ff.en] = 1;
        items.push({ kind: 'false', q: '<b>' + esc(ff.en) + '</b> — это…',
          options: [ff.ru].concat(near(P.falseFriends, ff, 'ru', 3)),
          correct: ff.ru, hint: 'ложный друг', en: ff.en, ru: ff.ru, pos: 'ложные друзья' });
        continue;
      }
      // русские ловушки
      if ((state.topic === 'all' || state.topic === 'traps') && roll === 5 && P.traps.length > 2) {
        var tr = P.traps[Math.floor(Math.random() * P.traps.length)];
        if (used['t' + tr.right]) continue;
        used['t' + tr.right] = 1;
        items.push({ kind: 'trap', q: 'Как сказать правильно?',
          options: [tr.right, tr.wrong], correct: tr.right, hint: tr.ru || '', en: tr.right, ru: tr.ru || '', pos: 'ловушки' });
        continue;
      }
      // грамматика из банка тестов
      if ((state.topic === 'all' || state.topic === 'grammar') && roll === 2 && P.grammar.length > 3) {
        var gq = P.grammar[Math.floor(Math.random() * P.grammar.length)];
        if (used['g' + gq.q]) continue;
        used['g' + gq.q] = 1;
        items.push(gq);
        continue;
      }
      // обычные слова
      if (!words.length) continue;
      var w2 = words[Math.floor(Math.random() * words.length)];
      if (used['w' + w2.en]) continue;
      used['w' + w2.en] = 1;
      var ru2en = Math.random() < 0.35;
      items.push(ru2en
        ? { kind: 'ru2en', q: 'Как по-английски «<b>' + esc(w2.ru) + '</b>»?',
            options: [w2.en].concat(near(words, w2, 'en', 3)),
            correct: w2.en, hint: w2.pos || '', en: w2.en, ru: w2.ru, pos: w2.pos }
        : { kind: 'en2ru', q: 'Как переводится <b>' + esc(w2.en) + '</b>?',
            options: [w2.ru].concat(near(words, w2, 'ru', 3)),
            correct: w2.ru, hint: (w2.tr ? '[' + String(w2.tr).replace(/[\[\]]/g, '') + '] ' : '') + (w2.pos || ''),
            en: w2.en, ru: w2.ru, pos: w2.pos });
    }

    items.forEach(function (it) {
      if (!it.options) return;
      var uniq = [];
      it.options.forEach(function (o) { if (o && uniq.indexOf(o) === -1) uniq.push(o); });
      if (uniq.indexOf(it.correct) === -1) uniq[0] = it.correct;
      it.options = shuffle(uniq).slice(0, 4);
      if (it.options.indexOf(it.correct) === -1) it.options[0] = it.correct;
    });
    state.items = order(items);
  }

  function record(it, ok) {
    try {
      if (!window.Memory || !Memory.record) return;
      var grade = ok ? 'ok' : 'bad';
      if (it.kind === 'grammar') {
        // правило: в SRS кладём сам правильный ответ, чтобы он вернулся на повторение
        Memory.record({ en: String(it.correct).slice(0, 60), ru: '', note: String(it.q || '').replace(/<[^>]+>/g, ' ').slice(0, 80), type: 'cheats' }, grade);
        return;
      }
      var en = it.en && /^[a-zA-Zа-яА-Я]/.test(String(it.en).trim()) ? it.en : '';
      if (!en && it.kind === 'affix') en = it.correct;               // значение аффикса
      if (!en) return;
      var isPhrase = /\s/.test(String(en).trim());
      Memory.record({ en: en, ru: it.ru || '', type: isPhrase ? 'phrase' : 'word' }, grade);
      try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e2) {}
    } catch (e) {}
  }

  /* ── разметка ────────────────────────────────────────────────── */
  function html() {
    var P = pools(), c = counts();
    var total = state.items.length;
    var h = '<div class="ck-hero"><div class="ck-hero-emoji">🎯</div><div>' +
      '<h2>Проверка</h2><p>Один раздел для проверки <b>по всему приложению</b>: словарь, шпаргалки, ' +
      'связки, приставки и корни, ложные друзья, русские ловушки, грамматика и ваши слова. ' +
      'Каждый ответ уходит в повторение.</p></div></div>';

    h += '<div class="ck-block"><div class="ck-cap">Тема — что проверяем</div><div class="filters ck-filters">';
    TOPICS.forEach(function (t) {
      var n = c[t.id] || 0;
      if (!n) return;
      h += '<button type="button" class="filter-btn' + (state.topic === t.id ? ' active' : '') +
        '" data-ck-topic="' + t.id + '">' + t.emoji + ' ' + t.title + ' · ' + n + '</button>';
    });
    h += '</div></div>';

    h += '<div class="ck-block"><div class="ck-cap">Формат и порядок</div><div class="filters ck-filters">' +
      '<button type="button" class="filter-btn' + (state.mode === 'quiz' ? ' active' : '') + '" data-ck-mode="quiz">🧩 Выбор ответа</button>' +
      '<button type="button" class="filter-btn' + (state.mode === 'dictation' ? ' active' : '') + '" data-ck-mode="dictation">✍️ Диктант</button>' +
      '<button type="button" class="filter-btn' + (state.sort === 'mix' ? ' active' : '') + '" data-ck-sort="mix">🎲 Вперемешку</button>' +
      '<button type="button" class="filter-btn' + (state.sort === 'weak' ? ' active' : '') + '" data-ck-sort="weak">🔥 Сначала слабые</button>' +
      '<button type="button" class="filter-btn' + (state.sort === 'az' ? ' active' : '') + '" data-ck-sort="az">🔤 A → Z</button>' +
      '<button type="button" class="filter-btn" data-ck-new="1">🔄 Новая порция</button>' +
      '</div></div>';

    if (!total) {
      return h + '<div class="ck-card"><div class="ck-empty">Собираю данные… нажми «🔄 Новая порция» через секунду.</div></div>';
    }
    if (state.done) {
      var pct = Math.round(state.right / total * 100);
      h += '<div class="ck-card"><div class="ck-result">' +
        '<div class="ck-score">' + state.right + ' / ' + total + '</div>' +
        '<div class="ck-pct">' + pct + '% верно</div>' +
        '<div class="ck-note">' + (pct >= 80 ? '🔥 Отлично! Слова уходят в следующий бокс повторения.' :
          pct >= 50 ? '👍 Нормально. Ошибки вернутся в «🔁 Повторение» завтра.' :
          '💪 Пока тяжело — эти вопросы вернутся раньше. Так и надо.') + '</div>' +
        '<button type="button" class="ck-btn" data-ck-new="1">🔄 Ещё ' + state.total + '</button>' +
        '</div></div>';
      return h;
    }

    var it = state.items[state.i];
    h += '<div class="ck-card"><div class="ck-progress">Вопрос ' + (state.i + 1) + ' из ' + total +
      ' · верно ' + state.right + (it.pos ? ' · <span class="ck-tag">' + esc(it.pos) + '</span>' : '') + '</div>';

    if (state.mode === 'dictation') {
      h += '<div class="ck-q">✍️ ' + esc(it.q) + '</div>' +
        '<div class="ck-dict">' +
          '<button type="button" class="ck-say" data-ck-say="' + esc(it.en) + '" title="Прослушать">🔊</button>' +
          '<input type="text" id="ckInput" class="ck-input" autocomplete="off" spellcheck="false" placeholder="напиши по-английски" value="' + esc(state.typed) + '">' +
          '<button type="button" class="ck-btn" data-ck-check="1">Проверить</button>' +
        '</div>' +
        (state.feedback ? '<div class="ck-fb ' + (state.feedback === 'ok' ? 'ok' : 'bad') + '">' +
          (state.feedback === 'ok' ? '✅ Верно!' : '❌ Правильно: <b>' + esc(it.correct) + '</b>') +
          ' <span class="ck-ru">— ' + esc(it.hint) + '</span></div>' : '');
    } else {
      h += '<div class="ck-q">' + it.q + (it.hint ? ' <span class="ck-hint">' + esc(it.hint) + '</span>' : '') + '</div>' +
        '<div class="ck-opts">' + it.options.map(function (o, idx) {
          var cls = 'ck-opt';
          if (state.picked) {
            if (o === it.correct) cls += ' ok';
            else if (o === state.picked) cls += ' bad';
          }
          return '<button type="button" class="' + cls + '" data-ck-opt="' + idx + '">' + esc(o) + '</button>';
        }).join('') + '</div>' +
        (state.picked ? '<div class="ck-fb ' + (state.picked === it.correct ? 'ok' : 'bad') + '">' +
          (state.picked === it.correct ? '✅ Верно!' : '❌ Правильный ответ: <b>' + esc(it.correct) + '</b>') + '</div>' : '');
    }
    if (state.picked || state.feedback) {
      h += '<button type="button" class="ck-btn" data-ck-next="1">' +
        (state.i + 1 >= total ? 'Показать результат →' : 'Дальше →') + '</button>';
    }
    h += '</div>';
    return h;
  }

  function bind(root) {
    root.querySelectorAll('[data-ck-topic]').forEach(function (b) {
      b.addEventListener('click', function () { state.topic = b.getAttribute('data-ck-topic'); build(); render(); });
    });
    root.querySelectorAll('[data-ck-mode]').forEach(function (b) {
      b.addEventListener('click', function () { state.mode = b.getAttribute('data-ck-mode'); build(); render(); });
    });
    root.querySelectorAll('[data-ck-sort]').forEach(function (b) {
      b.addEventListener('click', function () { state.sort = b.getAttribute('data-ck-sort'); state.items = order(state.items); state.i = 0; state.done = false; state.picked = ''; state.feedback = ''; render(); });
    });
    root.querySelectorAll('[data-ck-new]').forEach(function (b) {
      b.addEventListener('click', function () { build(); render(); });
    });
    root.querySelectorAll('[data-ck-say]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); say(b.getAttribute('data-ck-say')); });
    });
    root.querySelectorAll('[data-ck-opt]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (state.picked) return;
        var it = state.items[state.i];
        var val = it.options[Number(b.getAttribute('data-ck-opt'))];
        state.picked = val;
        if (val === it.correct) state.right++;
        record(it, val === it.correct);
        render();
      });
    });
    var inp = document.getElementById('ckInput');
    if (inp) {
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); var c = root.querySelector('[data-ck-check]'); if (c) c.click(); } });
    }
    root.querySelectorAll('[data-ck-check]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (state.feedback) return;
        var it = state.items[state.i];
        var el = document.getElementById('ckInput');
        var typed = el ? el.value : '';
        state.typed = typed;
        var okT = norm(typed) === norm(it.correct);
        state.feedback = okT ? 'ok' : 'bad';
        if (okT) state.right++;
        record(it, okT);
        render();
      });
    });
    root.querySelectorAll('[data-ck-next]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.picked = ''; state.feedback = ''; state.typed = '';
        if (state.i + 1 >= state.items.length) state.done = true;
        else state.i++;
        render();
        if (state.mode === 'dictation' && !state.done) {
          var it = state.items[state.i];
          if (it) say(it.en);
        }
      });
    });
  }

  function render() {
    var root = document.getElementById('checkRoot');
    if (!root) return;
    if (!state.items.length) {
      if (!dataReady()) {
        root.innerHTML = '<div class="ck-card"><div class="ck-empty">⏳ Загружаю данные приложения…</div></div>';
        setTimeout(render, 400);
        return;
      }
      build();
    }
    root.innerHTML = html();
    bind(root);
  }

  /* пересобрать, когда догрузились данные приставок / появились новые слова */
  try {
    window.addEventListener('prefixesReady', function () { CACHE = null; state.items = []; });
    document.addEventListener('en-progress-refresh', function () { CACHE = null; });
  } catch (e) {}

  window.Check = {
    render: render,
    start: function (mode, topic) {
      if (mode) state.mode = mode;
      if (topic) state.topic = topic;
      CACHE = null;
      state.items = [];
      render();
    },
    state: state,
    pools: pools,
    counts: counts
  };
})();
