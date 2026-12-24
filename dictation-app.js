// ═══════════════════════════════════════════════════════════════════
// dictation-app.js — вкладка «🎧 Диктант: услышь и напиши»
// ───────────────────────────────────────────────────────────────────
// Аудирование + письмо в одном упражнении: приложение произносит
// слово / фразу / предложение, ты печатаешь услышанное.
//
// Банки берутся из уже существующих данных — ничего не дублируется:
//   • слова        — dictionary (словарь 1591 слово)
//   • фразы        — commonPhrases (300 фраз)
//   • предложения  — lessonData.all() (примеры к словам)
//   • конструкции  — CONSTRUCTIONS (120 моделей предложения)
//
// Проверка мягкая: слова выравниваются (LCS-подобный DP), опечатка
// отличается от ошибки (Левенштейн), пропущенное и лишнее помечаются.
// Апострофы при сравнении игнорируются: dont = don't.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var STATS_KEY = 'enDictation:v1';
  var banks = null;
  var rootEl = null;

  var state = {
    view: 'setup',          // setup | play | result
    bank: 'phrases',
    size: 10,
    diff: 'any',            // any | short | mid | long
    items: [],              // вопросы сессии
    idx: 0,
    checked: false,
    typed: '',
    hintShown: false,
    results: [],            // {item, correct, acc, statuses, extras, typed}
    session: { words: 0, wordsOk: 0, perfect: 0 }
  };

  /* ── утилиты ────────────────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[’‘`´]/g, "'")
      .replace(/'/g, '')                                   // dont = don't
      .replace(/[.,!?;:…"“”«»()\[\]{}\-—–]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  /* токены: {raw — как написано, key — для сравнения (без пунктуации и апострофов)} */
  function tokens(s) {
    var out = [];
    String(s == null ? '' : s).split(/\s+/).forEach(function (raw) {
      if (!raw) return;
      var keys = norm(raw).split(' ').filter(Boolean);
      keys.forEach(function (k, i) {
        out.push({
          raw: i === 0 ? (raw.replace(/^[^\w'’]+/, '').replace(/[^\w'’]+$/, '') || raw) : k,
          key: k
        });
      });
    });
    return out;
  }
  function words(s) { return tokens(s).map(function (t) { return t.key; }); }
  function plural(n, one, few, many) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }
  function store(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function load(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || 'null');
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function shuffle(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = r[i]; r[i] = r[j]; r[j] = t;
    }
    return r;
  }
  function speak(text, slow) {
    try {
      if (slow && typeof speakSlow === 'function') return speakSlow(text);
      if (typeof speakText === 'function') return speakText(text);
      if (window.ENAudio && ENAudio.speak) return ENAudio.speak(text, slow ? { slow: true } : undefined);
    } catch (e) {}
  }
  function favBtn(item) {
    if (typeof favButtonHtml !== 'function') return '';
    return favButtonHtml({
      id: 'dict:' + norm(item.en).replace(/\s+/g, '-').slice(0, 60),
      type: 'other',
      title: item.en,
      subtitle: item.bankName || 'Диктант',
      translation: item.ru || '',
      speakText: item.en,
      note: 'Диктант'
    }, 'dt-fav');
  }

  /* ── банки ──────────────────────────────────────────────────────── */
  function clean(s) {
    return String(s == null ? '' : s).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function push(list, seen, en, ru, bank) {
    en = clean(en);
    ru = clean(ru);
    if (!en) return;
    if (!/[a-z]/i.test(en)) return;
    if (en.length > 110) return;
    var k = norm(en);
    if (!k || seen[k]) return;
    seen[k] = 1;
    list.push({ en: en, ru: ru, bank: bank, n: words(en).length });
  }

  function buildBanks() {
    if (banks) return banks;
    banks = { words: [], phrases: [], sentences: [], constructions: [] };
    var seen = {};

    // слова: только одиночные, от 3 букв
    try {
      if (typeof dictionary !== 'undefined' && dictionary) {
        dictionary.forEach(function (w) {
          var en = clean(w && w.eng);
          if (!en || /\s/.test(en) || en.replace(/[^a-z]/gi, '').length < 3) return;
          push(banks.words, seen, en, w.ru, 'word');
        });
      }
    } catch (e) {}

    // фразы
    try {
      if (typeof commonPhrases !== 'undefined' && commonPhrases) {
        commonPhrases.forEach(function (p) {
          push(banks.phrases, seen, p.eng || p.en, p.ru, 'phrase');
        });
      }
    } catch (e) {}

    // предложения из словаря (примеры к словам)
    try {
      if (typeof lessonData !== 'undefined' && lessonData && lessonData.all) {
        lessonData.all().forEach(function (w) {
          if (w && w.ex && w.exRu) push(banks.sentences, seen, w.ex, w.exRu, 'sentence');
        });
      }
    } catch (e) {}

    // примеры из вкладки конструкций
    try {
      if (typeof CONSTRUCTIONS !== 'undefined' && CONSTRUCTIONS) {
        CONSTRUCTIONS.forEach(function (c) {
          push(banks.constructions, seen, c.ex, c.ru, 'construction');
        });
      }
    } catch (e) {}

    return banks;
  }

  var BANK_META = {
    words:         { name: 'Слова',        emoji: '🔤', desc: 'по одному слову: чистый звук' },
    phrases:       { name: 'Фразы',        emoji: '💬', desc: '300 бытовых фраз' },
    sentences:     { name: 'Предложения',  emoji: '📖', desc: 'примеры из словаря' },
    constructions: { name: 'Конструкции',  emoji: '🧩', desc: '120 моделей: can have, инверсия…' },
    mixed:         { name: 'Всё вместе',   emoji: '🎲', desc: 'смесь всех банков' }
  };

  function poolOf(bank) {
    var b = buildBanks();
    var list;
    if (bank === 'mixed') {
      list = [];
      ['words', 'phrases', 'sentences', 'constructions'].forEach(function (k) {
        list = list.concat(b[k].slice(0, 400));
      });
    } else {
      list = (b[bank] || []).slice(0);
    }
    if (state.diff !== 'any') {
      list = list.filter(function (it) {
        if (state.diff === 'short') return it.n <= 4;
        if (state.diff === 'mid') return it.n >= 5 && it.n <= 8;
        return it.n >= 9;
      });
    }
    return list;
  }

  /* ── сравнение ──────────────────────────────────────────────────── */
  function lev(a, b) {
    if (a === b) return 0;
    var n = a.length, m = b.length;
    if (!n) return m;
    if (!m) return n;
    var prev = new Array(m + 1), cur = new Array(m + 1), i, j;
    for (j = 0; j <= m; j++) prev[j] = j;
    for (i = 1; i <= n; i++) {
      cur[0] = i;
      for (j = 1; j <= m; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      var t = prev; prev = cur; cur = t;
    }
    return prev[m];
  }
  function tolerance(word) {
    var n = word.length;
    if (n <= 3) return 0;
    if (n <= 7) return 1;
    return 2;
  }
  /* выравнивание слов: ok | typo | wrong | missing + лишние слова */
  function compare(targetText, typedText) {
    var TT = tokens(targetText), UU = tokens(typedText);
    var T = TT.map(function (t) { return t.key; }), U = UU.map(function (t) { return t.key; });
    var n = T.length, m = U.length;
    var D = [], P = [], i, j;
    for (i = 0; i <= n; i++) { D.push(new Array(m + 1)); P.push(new Array(m + 1)); }
    D[0][0] = 0; P[0][0] = '';
    for (i = 1; i <= n; i++) { D[i][0] = i; P[i][0] = 'del'; }
    for (j = 1; j <= m; j++) { D[0][j] = j; P[0][j] = 'ins'; }
    for (i = 1; i <= n; i++) {
      for (j = 1; j <= m; j++) {
        var eq = T[i - 1] === U[j - 1];
        var dist = eq ? 0 : lev(T[i - 1], U[j - 1]);
        var tol = tolerance(T[i - 1]);
        var sub = eq ? 0 : (dist <= tol ? 0.4 : 1);
        var best = D[i - 1][j - 1] + sub, op = eq ? 'ok' : (dist <= tol ? 'typo' : 'sub');
        if (D[i - 1][j] + 1 < best) { best = D[i - 1][j] + 1; op = 'del'; }
        if (D[i][j - 1] + 1 < best) { best = D[i][j - 1] + 1; op = 'ins'; }
        D[i][j] = best; P[i][j] = op;
      }
    }
    var statuses = new Array(n), extras = [];
    i = n; j = m;
    while (i > 0 || j > 0) {
      var op = (i > 0 && j > 0) ? P[i][j] : (i > 0 ? 'del' : 'ins');
      if (op === 'ins') { extras.push(UU[j - 1].raw); j--; continue; }
      if (op === 'del') { statuses[i - 1] = { word: TT[i - 1].raw, st: 'missing' }; i--; continue; }
      statuses[i - 1] = { word: TT[i - 1].raw, st: op, typed: UU[j - 1].raw };
      i--; j--;
    }
    var okWords = 0, typos = 0, wrong = 0, missing = 0;
    statuses.forEach(function (s) {
      if (!s) return;
      if (s.st === 'ok') okWords++;
      else if (s.st === 'typo') { okWords++; typos++; }
      else if (s.st === 'missing') missing++;
      else wrong++;
    });
    var acc = n ? okWords / n : 0;
    return {
      T: T, U: U, statuses: statuses, extras: extras,
      okWords: okWords, typos: typos, wrong: wrong, missing: missing,
      acc: acc,
      correct: wrong === 0 && missing === 0 && extras.length === 0 && n > 0
    };
  }

  /* ── статистика ─────────────────────────────────────────────────── */
  function stats() {
    var s = load(STATS_KEY, null);
    if (!s || typeof s !== 'object') s = {};
    s.sessions = s.sessions || 0;
    s.items = s.items || 0;
    s.perfect = s.perfect || 0;
    s.words = s.words || 0;
    s.wordsOk = s.wordsOk || 0;
    s.best = s.best || 0;
    s.byBank = s.byBank || {};
    return s;
  }
  function saveSession(bank, res) {
    var s = stats();
    s.sessions++;
    s.items += res.length;
    res.forEach(function (r) {
      if (r.correct) s.perfect++;
      s.words += r.statuses.length;
      s.wordsOk += r.okWords;
      var key = bank;
      s.byBank[key] = s.byBank[key] || { items: 0, correct: 0, words: 0, wordsOk: 0 };
      s.byBank[key].items++;
      s.byBank[key].words += r.statuses.length;
      s.byBank[key].wordsOk += r.okWords;
      if (r.correct) s.byBank[key].correct++;
    });
    var acc = s.words ? Math.round(s.wordsOk / s.words * 100) : 0;
    if (res.length) {
      var sessAcc = Math.round(res.reduce(function (a, r) { return a + r.acc; }, 0) / res.length * 100);
      if (sessAcc > s.best) s.best = sessAcc;
    }
    s.lastAcc = acc;
    s.lastAt = new Date().toISOString().slice(0, 10);
    store(STATS_KEY, s);
  }

  /* ── разметка: настройки ────────────────────────────────────────── */
  function statsLine() {
    var s = stats();
    if (!s.sessions) return '<div class="dt-statline">Пока ни одной сессии — самое время начать 👇</div>';
    var acc = s.words ? Math.round(s.wordsOk / s.words * 100) : 0;
    return '<div class="dt-statline">' +
      'Сессий: <b>' + s.sessions + '</b> · ' +
      'слов на слух: <b>' + s.wordsOk + '</b> из ' + s.words + ' · ' +
      'точность: <b>' + acc + '%</b> · ' +
      'лучшая сессия: <b>' + s.best + '%</b>' +
      '</div>';
  }

  function setupHtml() {
    var b = buildBanks();
    var html = '<div class="dt-hero">' +
        '<div class="dt-hero-emoji" aria-hidden="true">🎧</div>' +
        '<div class="dt-hero-txt"><h2>Диктант: услышь и напиши</h2>' +
        '<p>Приложение произносит — ты печатаешь. Проверка мягкая: опечатка не считается ошибкой, ' +
        'а пропущенное и лишнее подсвечиваются. Апострофы можно не ставить: <b>dont</b> = <b>don\'t</b>.</p></div>' +
      '</div>' + statsLine();

    html += '<div class="dt-group"><div class="dt-group-cap">1 · Что слушаем</div><div class="dt-pills">';
    Object.keys(BANK_META).forEach(function (k) {
      var m = BANK_META[k], n = poolCountFor(k);
      html += '<button type="button" class="t-pill dt-pill' + (state.bank === k ? ' on' : '') + '" data-dt-bank="' + k + '" title="' + esc(m.desc) + '">' +
        m.emoji + ' ' + esc(m.name) + ' <b>' + n + '</b></button>';
    });
    html += '</div></div>';

    html += '<div class="dt-group"><div class="dt-group-cap">2 · Длина</div><div class="dt-pills">';
    [['any', 'Любая'], ['short', 'Короткие (≤4 слова)'], ['mid', 'Средние (5–8)'], ['long', 'Длинные (9+)']].forEach(function (d) {
      html += '<button type="button" class="t-pill dt-pill' + (state.diff === d[0] ? ' on' : '') + '" data-dt-diff="' + d[0] + '">' + esc(d[1]) + '</button>';
    });
    html += '</div></div>';

    html += '<div class="dt-group"><div class="dt-group-cap">3 · Сколько за сессию</div><div class="dt-pills">';
    [[10, '10'], [20, '20'], [50, '50'], [999, 'Все']].forEach(function (s) {
      html += '<button type="button" class="t-pill dt-pill' + (state.size === s[0] ? ' on' : '') + '" data-dt-size="' + s[0] + '">' + esc(s[1]) + '</button>';
    });
    html += '</div></div>';

    var n = poolOf(state.bank).length;
    html += '<div class="dt-start">' +
      '<button type="button" class="dt-start-btn" data-dt-go="1"' + (n ? '' : ' disabled') + '>▶ Начать диктант</button>' +
      '<div class="dt-start-note">' + (n
        ? 'Доступно <b>' + n + '</b> ' + plural(n, 'запись', 'записи', 'записей') + ' · будет ' + Math.min(state.size, n)
        : 'Под эти фильтры ничего не подошло — выбери другую длину.') + '</div>' +
      '</div>';
    return html;
  }
  function poolCountFor(bank) {
    var saveBank = state.bank, saveDiff = state.diff;
    state.bank = bank;
    var n = poolOf(bank).length;
    state.bank = saveBank; state.diff = saveDiff;
    return n;
  }

  /* ── разметка: вопрос ───────────────────────────────────────────── */
  function current() { return state.items[state.idx]; }

  function playHtml() {
    var it = current();
    if (!it) return '';
    var total = state.items.length;
    var pct = Math.round((state.idx) / total * 100);
    var html = '<div class="dt-bar"><div class="dt-bar-fill" style="width:' + pct + '%"></div></div>';
    html += '<div class="dt-topline">' +
      '<button type="button" class="dt-back" data-dt-quit="1">← Выйти</button>' +
      '<span class="dt-progress">' + (state.idx + 1) + ' / ' + total + '</span>' +
      '<span class="dt-bank-tag">' + (BANK_META[state.bank] ? BANK_META[state.bank].emoji : '🎧') + ' ' + esc((BANK_META[state.bank] || {}).name || '') + '</span>' +
      '</div>';

    html += '<div class="dt-card">' +
      '<div class="dt-listen">' +
        '<button type="button" class="dt-play" data-dt-play="1" title="Прослушать (пробел)">🔊</button>' +
        '<button type="button" class="dt-play dt-play-slow" data-dt-play-slow="1" title="Медленно">🐢</button>' +
        '<button type="button" class="dt-play dt-play-hint" data-dt-hint="1" title="Подсказка: перевод">💡</button>' +
      '</div>' +
      '<div class="dt-hint ru' + (state.hintShown ? ' dt-hint-on' : '') + '">' + (state.hintShown ? esc(it.ru || '—') : 'Подсказка: перевод спрятан') + '</div>' +
      '<textarea class="dt-input" id="dtInput" rows="2" placeholder="Печатай то, что слышишь…" ' +
        (state.checked ? 'disabled' : '') + ' spellcheck="false" autocapitalize="off" autocomplete="off" ' +
        'aria-label="Введи услышанное">' + esc(state.typed) + '</textarea>';

    if (!state.checked) {
      html += '<div class="dt-actions">' +
        '<button type="button" class="dt-primary" data-dt-check="1">Проверить ⏎</button>' +
        '<button type="button" class="dt-ghost" data-dt-show="1">Показать ответ</button>' +
        '</div>' +
        '<div class="dt-keyhint">Пробел — прослушать ещё раз · Enter — проверить</div>';
    } else {
      var r = state.results[state.results.length - 1];
      // разбор показываем только если было что сравнивать:
      // при пустом поле и «Показать ответ» зачёркивать эталон нельзя
      var showDiff = !!(r && r.typed && String(r.typed).trim());
      html += '<div class="dt-result ' + (r && r.correct ? 'ok' : 'bad') + '">' +
        '<div class="dt-verdict">' + (r && r.correct
          ? '✅ Верно!' + (r.typos ? ' (с опечатками: ' + r.typos + ')' : '')
          : (r && r.revealed && !showDiff ? '👀 Ответ показан — прочитай и запомни'
            : '❌ Разбор: ' + verdictText(r))) + '</div>' +
        (showDiff ? '<div class="dt-diff">' + diffHtml(r) + '</div>' : '') +
        (r && r.extras.length && showDiff ? '<div class="dt-extra">Лишнее: <s>' + r.extras.map(esc).join(' ') + '</s></div>' : '') +
        ((!r || !r.correct) && showDiff && window.AI ? '<button type="button" class="ai-act" data-dt-ai="1" data-ai-need-key="1">🤖 Объяснить ошибку</button>' : '') +
        '<div class="dt-answer"><span class="dt-answer-en">' + esc(it.en) + '</span>' +
          '<span class="dt-answer-btns">' +
            '<button type="button" class="dt-mini" data-dt-play="1" title="Прослушать">🔊</button>' +
            '<button type="button" class="dt-mini" data-dt-play-slow="1" title="Медленно">🐢</button>' +
            favBtn(it) +
          '</span></div>' +
        '<div class="dt-answer-ru ru">' + esc(it.ru || '') + '</div>' +
      '</div>' +
      '<div class="dt-actions">' +
        '<button type="button" class="dt-primary" data-dt-next="1">' +
          (state.idx + 1 >= state.items.length ? 'К результату →' : 'Дальше →') + '</button>' +
      '</div>';
    }
    html += '</div>';
    return html;
  }

  function verdictText(r) {
    if (!r) return '';
    var p = [];
    if (r.wrong) p.push(r.wrong + ' ' + plural(r.wrong, 'слово не то', 'слова не те', 'слов неверных'));
    if (r.missing) p.push('пропущено ' + r.missing);
    if (r.extras && r.extras.length) p.push('лишних ' + r.extras.length);
    if (r.typos) p.push('опечаток ' + r.typos);
    return p.join(', ') || 'почти верно';
  }

  function diffHtml(r) {
    if (!r) return '';
    return r.statuses.map(function (s) {
      if (!s) return '';
      var cls = 'dt-w-' + s.st;
      var inner = esc(s.word);
      if (s.st === 'typo' && s.typed) inner += '<i>' + esc(s.typed) + '</i>';
      return '<span class="' + cls + '">' + inner + '</span>';
    }).join(' ');
  }

  /* ── разметка: итог ─────────────────────────────────────────────── */
  function resultHtml() {
    var res = state.results;
    var total = res.length;
    var perfect = res.filter(function (r) { return r.correct; }).length;
    var accWords = 0, accAll = 0;
    res.forEach(function (r) { accWords += r.okWords; accAll += r.statuses.length; });
    var pct = accAll ? Math.round(accWords / accAll * 100) : 0;
    var misses = res.filter(function (r) { return !r.correct; });

    var html = '<div class="dt-final">' +
      '<div class="dt-final-ring" style="--p:' + pct + '"><b>' + pct + '%</b><span>слов услышано</span></div>' +
      '<div class="dt-final-txt">' +
        '<h2>' + (pct >= 90 ? '🏆 Отличный слух!' : pct >= 70 ? '👍 Хорошо!' : '💪 Есть над чем поработать') + '</h2>' +
        '<p>Без ошибок: <b>' + perfect + '</b> из ' + total + ' · слов: <b>' + accWords + '</b> из ' + accAll + '</p>' +
      '</div>' +
    '</div>';

    if (misses.length) {
      html += '<div class="dt-group-cap" style="margin:14px 2px 8px;">Разбор — нажми 🔊, чтобы услышать ещё раз</div>';
      html += '<div class="dt-misses">';
      misses.forEach(function (r) {
        html += '<div class="dt-miss">' +
          '<div class="dt-miss-en">' + esc(r.item.en) + '</div>' +
          '<div class="dt-miss-ru ru">' + esc(r.item.ru || '') + '</div>' +
          '<div class="dt-miss-typed">Ты: ' + (r.typed ? esc(r.typed) : '<i>пусто</i>') + '</div>' +
          '<div class="dt-miss-btns">' +
            '<button type="button" class="dt-mini" data-dt-say="' + esc(r.item.en) + '" title="Прослушать">🔊</button>' +
            '<button type="button" class="dt-mini" data-dt-sayslow="' + esc(r.item.en) + '" title="Медленно">🐢</button>' +
            favBtn(r.item) +
          '</div>' +
        '</div>';
      });
      html += '</div>';
    } else {
      html += '<div class="dt-allgood">🎉 Ни одной ошибки в этой сессии — можно усложнять: выбери «Длинные» или «Всё вместе».</div>';
    }

    html += '<div class="dt-actions" style="margin-top:14px;">' +
      (misses.length ? '<button type="button" class="dt-primary" data-dt-retry-misses="1">Повторить ошибки (' + misses.length + ')</button>' : '') +
      '<button type="button" class="dt-ghost" data-dt-again="1">Ещё сессия</button>' +
      '<button type="button" class="dt-ghost" data-dt-setup="1">К настройкам</button>' +
      '</div>';
    return html;
  }

  /* ── рендер ─────────────────────────────────────────────────────── */
  function render() {
    if (!rootEl) rootEl = document.getElementById('dictationRoot');
    if (!rootEl) return;
    var html = '';
    if (state.view === 'setup') html = setupHtml();
    else if (state.view === 'play') html = playHtml();
    else html = resultHtml();
    rootEl.innerHTML = html;
    if (state.view === 'play') {
      var ta = document.getElementById('dtInput');
      if (ta) {
        ta.focus();
        ta.setSelectionRange(ta.value.length, ta.value.length);
        ta.addEventListener('keydown', onInputKey);
        ta.addEventListener('input', function () { state.typed = ta.value; });
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function onInputKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();          // иначе тот же Enter поймает document и листнёт дальше
      if (state.checked) next(); else check(false);
    }
  }

  /* ── логика сессии ──────────────────────────────────────────────── */
  function startSession(list) {
    if (!list || !list.length) return;
    state.items = list;
    state.idx = 0;
    state.checked = false;
    state.typed = '';
    state.hintShown = false;
    state.results = [];
    state.session = { words: 0, wordsOk: 0, perfect: 0 };
    state.view = 'play';
    render();
    speak(current().en, false);
  }

  function begin() {
    var pool = shuffle(poolOf(state.bank));
    if (!pool.length) return;
    startSession(pool.slice(0, Math.min(state.size, pool.length)));
  }

  function check(revealed) {
    var it = current();
    if (!it) return;
    // Ввод читаем всегда: если напечатано верно и нажато «Показать ответ»,
    // это не ошибка. «Ответ показан» — только когда поле пустое.
    var typed = (document.getElementById('dtInput') || {}).value || state.typed || '';
    var r = compare(it.en, typed);
    var empty = !String(typed).trim();
    if (revealed) { r.revealed = true; r.empty = empty; }
    if (empty) { r.correct = false; r.acc = 0; }
    r.item = it;
    r.typed = typed;
    state.typed = typed;
    state.results.push(r);
    state.checked = true;
    if (window.Memory) {
      try { Memory.record({ en: it.en, ru: it.ru, type: 'dictation' }, r.correct ? 'ok' : (r.empty ? 'hard' : 'bad')); } catch (e) {}
    }
    state.session.words += r.statuses.length;
    state.session.wordsOk += r.okWords;
    if (r.correct) state.session.perfect++;
    render();
    speak(it.en, false);
  }

  function next() {
    if (state.idx + 1 >= state.items.length) {
      state.view = 'result';
      saveSession(state.bank, state.results);
      render();
      return;
    }
    state.idx++;
    state.checked = false;
    state.typed = '';
    state.hintShown = false;
    render();
    speak(current().en, false);
  }

  function quit() {
    if (state.results.length) saveSession(state.bank, state.results);
    state.view = 'setup';
    state.items = [];
    state.results = [];
    render();
  }

  /* ── события ────────────────────────────────────────────────────── */
  function aiExplain(btn) {
    if (!window.AI || !AI.requireKey()) return;
    var r = state.results[state.results.length - 1];
    var it = current();
    AI.showResult('Разбор ошибки', AI.explainError(it ? it.en : '', r && r.typed ? r.typed : '', 'диктант на слух'), btn);
  }

  function bind() {
    rootEl.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest && t.closest('[data-dt-ai]')) { aiExplain(t.closest('[data-dt-ai]')); return; }
      if (!t.closest) return;
      var el;
      if ((el = t.closest('[data-dt-bank]'))) {
        state.bank = el.getAttribute('data-dt-bank'); render(); return;
      }
      if ((el = t.closest('[data-dt-diff]'))) {
        state.diff = el.getAttribute('data-dt-diff'); render(); return;
      }
      if ((el = t.closest('[data-dt-size]'))) {
        state.size = parseInt(el.getAttribute('data-dt-size'), 10) || 10; render(); return;
      }
      if (t.closest('[data-dt-go]')) { begin(); return; }
      if (t.closest('[data-dt-play]')) { speak(current().en, false); return; }
      if (t.closest('[data-dt-play-slow]')) { speak(current().en, true); return; }
      if (t.closest('[data-dt-hint]')) { state.hintShown = !state.hintShown; render(); return; }
      if (t.closest('[data-dt-check]')) { check(false); return; }
      if (t.closest('[data-dt-show]')) { check(true); return; }
      if (t.closest('[data-dt-next]')) { next(); return; }
      if (t.closest('[data-dt-quit]')) { quit(); return; }
      if (t.closest('[data-dt-again]')) { begin(); return; }
      if (t.closest('[data-dt-setup]')) { state.view = 'setup'; render(); return; }
      if (t.closest('[data-dt-retry-misses]')) {
        var misses = state.results.filter(function (r) { return !r.correct; }).map(function (r) { return r.item; });
        startSession(misses);
        return;
      }
      if ((el = t.closest('[data-dt-say]'))) { speak(el.getAttribute('data-dt-say'), false); return; }
      if ((el = t.closest('[data-dt-sayslow]'))) { speak(el.getAttribute('data-dt-sayslow'), true); return; }
    });

    // пробел в поле ввода = прослушать ещё раз? нет: пробел печатает пробел.
    // Пробел вне поля — озвучка.
    document.addEventListener('keydown', function (e) {
      if (!document.getElementById('dictationRoot')) return;
      var tab = document.getElementById('tab22');
      if (!tab || !tab.classList.contains('active')) return;
      if (state.view !== 'play') return;
      if (e.key === ' ' && document.activeElement && document.activeElement.id !== 'dtInput') {
        e.preventDefault();
        speak(current().en, false);
        return;
      }
      // после проверки поле ввода disabled — Enter листает дальше
      if (e.key === 'Enter' && state.checked) {
        e.preventDefault();
        next();
      }
    });
  }

  function init() {
    rootEl = document.getElementById('dictationRoot');
    if (!rootEl) return;
    rootEl.setAttribute('data-built', '1');
    bind();
    render();
  }

  if (window.Nav) {
    Nav.register('dictationRoot', {
      get: function () { return state.view !== 'setup' ? state.view : null; },
      back: function () { state.view = 'setup'; render(); },
      forward: function () { render(); }
    });
  }

  window.Dictation = {
    // пресет для курса «План»: открыть диктант уже с нужным банком
    preset: function (p) {
      p = p || {};
      if (p.bank) state.bank = p.bank;
      if (p.size) state.size = parseInt(p.size, 10) || state.size;
      if (p.diff) state.diff = p.diff;
      state.view = 'setup';
      render();
    },
    render: function () {
      if (!rootEl) rootEl = document.getElementById('dictationRoot');
      if (!rootEl) return;
      render();
    },
    start: begin,
    banks: buildBanks,
    compare: compare,
    stats: stats,
    state: function () { return state; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
