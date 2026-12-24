// ═══════════════════════════════════════════════════════════════════
// prod-app.js — вкладка «✍️ Перевод»: продукция RU → EN
// ───────────────────────────────────────────────────────────────────
// Закрывает главный пробел обучения: «понять» ≠ «сказать сам».
// Показываем русскую фразу — ты пишешь английскую, проверка мягкая
// (та же, что в диктанте: опечатка не ошибка, порядок слов и пропуски
// видно цветом).
//
// Данные не дублируются:
//   • фразы        — commonPhrases (300)
//   • предложения  — примеры CONSTRUCTIONS (120) + lessonData (760)
//   • рассказы     — 1800 предложений STORIES300
//   • микс         — понемногу из всех
//
// Результат уходит в память: Memory.record({type:'translate'}) → SRS
// и «Слабые места». Статистика: `enProd:v1`.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var STATS_KEY = 'enProd:v1';
  var rootEl = null;

  var state = {
    view: 'setup',        // setup | play | result
    mode: 'phrases',      // phrases | sentences | stories | mixed
    size: 10,
    queue: [],
    idx: 0,
    checked: false,
    revealed: false,
    typed: '',
    hintLevel: 0,
    results: [],
    session: { ok: 0, bad: 0, miss: [] }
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
    try { if (typeof speakText === 'function') return speakText(text); } catch (e) {}
  }
  function ipaOf(text) {
    try { if (typeof ipaText === 'function') return ipaText(text) || ''; } catch (e) {}
    return '';
  }
  function shuffle(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = r[i];
      r[i] = r[j]; r[j] = t;
    }
    return r;
  }
  function clean(s) {
    var out = String(s == null ? '' : s);
    // разметка рассказов [[p:at]] → at
    if (typeof storyPlain === 'function') { try { out = storyPlain(out); } catch (e) {} }
    else out = out.replace(/\[\[(\w):([^\]]+)\]\]/g, '$2');
    out = out.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    // обрезаем слишком длинные «рассказы»
    return out;
  }
  function stats() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(STATS_KEY) || 'null'); } catch (e) {}
    if (!s || typeof s !== 'object') s = {};
    s.rounds = s.rounds || 0;
    s.ok = s.ok || 0;
    s.best = s.best || 0;
    s.byMode = s.byMode || {};
    return s;
  }
  function saveRound(mode, ok, pct) {
    var s = stats();
    s.rounds++;
    if (ok) s.ok++;
    if (pct > s.best) s.best = pct;
    s.byMode[mode] = s.byMode[mode] || { rounds: 0, ok: 0 };
    s.byMode[mode].rounds++;
    if (ok) s.byMode[mode].ok++;
    try { localStorage.setItem(STATS_KEY, JSON.stringify(s)); } catch (e) {}
  }
  function remember(item, ok) {
    if (!window.Memory) return;
    try { Memory.record({ en: item.en, ru: item.ru, type: 'translate' }, ok ? 'ok' : 'bad'); } catch (e) {}
  }

  /* ── банки ──────────────────────────────────────────────────────── */
  function poolPhrases() {
    var out = [];
    try {
      (typeof commonPhrases !== 'undefined' ? commonPhrases : []).forEach(function (p) {
        var en = clean(p.eng || p.en), ru = clean(p.ru);
        if (en && ru && en.split(' ').length >= 2) out.push({ en: en, ru: ru, cat: p.category || '' });
      });
    } catch (e) {}
    return out;
  }
  function poolSentences() {
    var out = [], seen = {};
    function push(en, ru) {
      en = clean(en); ru = clean(ru);
      if (!en || !ru) return;
      if (en.split(' ').length < 3 || en.length > 90) return;
      var k = en.toLowerCase();
      if (seen[k]) return;
      seen[k] = 1;
      out.push({ en: en, ru: ru });
    }
    try {
      (typeof CONSTRUCTIONS !== 'undefined' ? CONSTRUCTIONS : []).forEach(function (c) { push(c.ex, c.ru); });
    } catch (e) {}
    try {
      if (typeof lessonData !== 'undefined' && lessonData.all) {
        lessonData.all().forEach(function (w) { if (w && w.ex) push(w.ex, w.exRu); });
      }
    } catch (e) {}
    return out;
  }
  function poolStories() {
    var out = [];
    try {
      (typeof STORIES300 !== 'undefined' ? STORIES300 : []).forEach(function (st) {
        (st.sents || []).forEach(function (sn) {
          var en = clean(sn.en), ru = clean(sn.ru);
          if (!en || !ru) return;
          if (en.split(' ').length < 4 || en.length > 95) return;
          out.push({ en: en, ru: ru, cat: st.title_ru || '' });
        });
      });
    } catch (e) {}
    return out;
  }
  function poolOf(mode) {
    if (mode === 'phrases') return poolPhrases();
    if (mode === 'sentences') return poolSentences();
    if (mode === 'stories') return poolStories();
    // mixed — по трети, чтобы сессия была разнообразной
    var m = poolPhrases().slice(0, 40).concat(poolSentences().slice(0, 40), poolStories().slice(0, 40));
    return shuffle(m);
  }

  /* ── проверка ──────────────────────────────────────────────────── */
  function compare(target, typed) {
    if (window.Dictation && Dictation.compare) {
      try { return Dictation.compare(target, typed); } catch (e) {}
    }
    var n = function (s) { return String(s || '').toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean); };
    var t = n(target), u = n(typed), ok = 0;
    t.forEach(function (w, i) { if (u[i] === w) ok++; });
    return {
      statuses: t.map(function (w, i) { return { word: w, st: u[i] === w ? 'ok' : 'wrong' }; }),
      okWords: ok, acc: t.length ? ok / t.length : 0, extras: [], correct: ok === t.length
    };
  }

  /* ── разметка: настройки ───────────────────────────────────────── */
  var MODES = {
    phrases: { label: 'Фразы', emoji: '💬', hint: '300 бытовых фраз' },
    sentences: { label: 'Предложения', emoji: '📖', hint: 'примеры конструкций и словаря' },
    stories: { label: 'Из рассказов', emoji: '📚', hint: 'живые фразы из 300 рассказов' },
    mixed: { label: 'Микс', emoji: '🎲', hint: 'всё понемногу' }
  };

  function setupHtml() {
    var s = stats();
    var acc = s.rounds ? Math.round(s.ok / s.rounds * 100) : 0;
    var html = '<div class="pr-hero">' +
        '<div class="pr-hero-emoji" aria-hidden="true">✍️</div>' +
        '<div class="pr-hero-txt"><h2>Перевод: скажи сам</h2>' +
        '<p>Показана русская фраза — напиши её по-английски. Мягкая проверка: опечатка не ошибка, ' +
        'а вот пропущенное слово или не тот порядок слов видно сразу. Это единственное упражнение, ' +
        'где английский строит <b>твоя голова</b>, а не подсказка.</p></div>' +
      '</div>';
    html += '<div class="pr-statline">' + (s.rounds
      ? 'Фраз переведено: <b>' + s.rounds + '</b> · чисто: <b>' + s.ok + '</b> (' + acc + '%) · лучший результат: <b>' + s.best + '%</b>'
      : 'Пока ни одной попытки. Начни с 5 фраз — это две минуты.') + '</div>';

    html += '<div class="pr-group"><div class="pr-group-cap">Что переводим</div><div class="pr-pills">';
    Object.keys(MODES).forEach(function (k) {
      var n = 0;
      try { n = poolOf(k).length; } catch (e) {}
      html += '<button type="button" class="t-pill pr-pill' + (state.mode === k ? ' on' : '') + '" data-pr-mode="' + k + '" title="' + esc(MODES[k].hint) + '">' +
        MODES[k].emoji + ' ' + MODES[k].label + ' <b>' + n + '</b></button>';
    });
    html += '</div></div>';

    html += '<div class="pr-group"><div class="pr-group-cap">Сколько за сессию</div><div class="pr-pills">' +
      [5, 10, 20].map(function (n) {
        return '<button type="button" class="t-pill pr-pill' + (state.size === n ? ' on' : '') + '" data-pr-size="' + n + '">' + n + '</button>';
      }).join('') + '</div></div>';

    var pool = 0;
    try { pool = poolOf(state.mode).length; } catch (e) {}
    html += '<button type="button" class="pr-start" data-pr-go="1"' + (pool ? '' : ' disabled') + '>▶ Начать</button>';
    html += '<div class="pr-start-note">' + (pool
      ? 'Доступно <b>' + pool + '</b> ' + plural(pool, 'фраза', 'фразы', 'фраз') + ' · будет ' + Math.min(state.size, pool)
      : 'Для этого режима нет данных') + '</div>';

    html += '<div class="pr-tips">' +
      '<div class="pr-tip">⌨️ <b>Enter</b> — проверить, второй Enter — дальше.</div>' +
      '<div class="pr-tip">💡 <b>Подсказка</b> покажет первое слово и длину — попробуй сначала сам.</div>' +
      '<div class="pr-tip">🎤 Сказать вслух можно во вкладке «🗣 Произношение» — она рядом.</div>' +
      '</div>';
    return html;
  }

  /* ── разметка: задание ─────────────────────────────────────────── */
  function hintText(it) {
    if (!state.hintLevel) return '';
    var words = it.en.split(/\s+/).filter(Boolean);
    if (state.hintLevel === 1) return 'Слов: ' + words.length + ' · начинается с «' + words[0] + '»';
    if (state.hintLevel === 2) return 'Начало: «' + words.slice(0, Math.min(3, words.length)).join(' ') + '…»';
    return 'Первый и последний: «' + words[0] + ' … ' + words[words.length - 1] + '»';
  }

  function playHtml() {
    var it = state.queue[state.idx];
    if (!it) return '';
    var total = state.queue.length;
    var pct = Math.round(state.idx / total * 100);
    var html = '<div class="pr-bar"><div class="pr-bar-fill" style="width:' + pct + '%"></div></div>';
    html += '<div class="pr-topline">' +
      '<button type="button" class="pr-back" data-pr-quit="1">← Выйти</button>' +
      '<span class="pr-progress">' + (state.idx + 1) + ' / ' + total + '</span>' +
      '<span class="pr-tag">' + MODES[state.mode].emoji + ' ' + esc(MODES[state.mode].label) + '</span>' +
      '</div>';

    html += '<div class="pr-card">' +
      '<div class="pr-ru-label">Скажи по-английски</div>' +
      '<div class="pr-ru ru">' + esc(it.ru) + '</div>' +
      (it.cat ? '<div class="pr-cat">' + esc(it.cat) + '</div>' : '');

    if (!state.checked) {
      if (state.hintLevel) html += '<div class="pr-hint">💡 ' + esc(hintText(it)) + '</div>';
      html += '<textarea class="pr-input" id="prInput" rows="2" placeholder="Type in English…" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">' + esc(state.typed) + '</textarea>';
      html += '<div class="pr-actions">' +
        '<button type="button" class="pr-primary" data-pr-check="1">Проверить</button>' +
        '<button type="button" class="pr-ghost" data-pr-hint="1">💡 Подсказка</button>' +
        '<button type="button" class="pr-ghost" data-pr-reveal="1">Показать эталон</button>' +
        '</div>';
    } else {
      var r = state.results[state.results.length - 1] || { statuses: [], acc: 0, correct: false };
      var pctAcc = Math.round((r.acc || 0) * 100);
      var hadTyped = String(state.typed || r.typed || '').trim().length > 0;
      // «Эталон показан» — только если писать было нечего; верный ввод не промах
      var verdict = (!hadTyped && state.revealed)
        ? '👀 Эталон показан — прочитай и запомни'
        : (r.correct ? '✅ Чисто!' : pctAcc >= 70 ? '👍 Почти: ' + pctAcc + '%' : '❌ ' + pctAcc + '%');
      var goodNow = hadTyped && (r.correct || (r.acc || 0) >= 0.7);
      html += '<div class="pr-result ' + (goodNow ? 'ok' : 'bad') + '">' +
        '<div class="pr-verdict">' + verdict + '</div>' +
        '<div class="pr-etlon"><b>Эталон:</b> ' + esc(it.en) +
          (ipaOf(it.en) ? ' <span class="pr-ipa">[' + esc(ipaOf(it.en)) + ']</span>' : '') +
          ' <button type="button" class="pr-mini" data-pr-say="1">🔊</button></div>' +
        (hadTyped ? '<div class="pr-mine"><b>Твой вариант:</b> ' + esc(r.typed || state.typed) + '</div>' : '') +
        (r.statuses && r.statuses.length && String(state.typed || r.typed || '').trim() ? '<div class="pr-diff">' + r.statuses.map(function (x) {
          return '<span class="pr-w-' + x.st + '">' + esc(x.word) +
            (x.st !== 'ok' && x.typed ? '<i>' + esc(x.typed) + '</i>' : '') + '</span>';
        }).join(' ') + '</div>' : '') +
        (r.extras && r.extras.length ? '<div class="pr-extras"><b>Лишнее:</b> ' + esc(r.extras.join(' ')) + '</div>' : '') +
        (!goodNow && hadTyped && window.AI ? '<button type="button" class="ai-act" data-pr-ai="1" data-ai-need-key="1">🤖 Объяснить ошибку</button>' : '') +
        '</div>';
      html += '<div class="pr-actions">' +
        '<button type="button" class="pr-primary" data-pr-next="1">' + (state.idx + 1 >= total ? 'К результату →' : 'Дальше →') + '</button>' +
        '<button type="button" class="pr-ghost" data-pr-again="1">Ещё раз</button>' +
        '</div>';
    }
    html += '</div>';
    html += '<div class="pr-sessionline">✅ ' + state.session.ok + ' · ❌ ' + state.session.bad + '</div>';
    return html;
  }

  function resultHtml() {
    var s = state.session;
    var total = state.results.length;
    var pct = total ? Math.round(s.ok / total * 100) : 0;
    var html = '<div class="pr-final">' +
      '<div class="pr-final-ring" style="--p:' + pct + '"><b>' + pct + '%</b><span>чисто</span></div>' +
      '<div><h2>' + (pct >= 80 ? '🏆 Строишь фразы сам!' : pct >= 50 ? '👍 Есть прогресс' : '💪 Пока тяжело — это нормально') + '</h2>' +
      '<p>Чисто переведено: <b>' + s.ok + '</b> из ' + total + '</p>' +
      '<p class="pr-help">Всё, что не получилось, ушло в память: вернётся в повторении и в «Слабых местах».</p></div>' +
      '</div>';
    if (s.miss.length) {
      html += '<div class="pr-group-cap" style="margin:12px 2px 8px;">Разбор</div><div class="pr-misses">';
      s.miss.forEach(function (m) {
        html += '<div class="pr-miss"><div class="pr-miss-txt"><b>' + esc(m.ru) + '</b><span>' + esc(m.en) + '</span></div>' +
          '<button type="button" class="pr-mini" data-pr-say-text="' + esc(m.en) + '">🔊</button></div>';
      });
      html += '</div>';
    }
    html += '<div class="pr-actions">' +
      '<button type="button" class="pr-primary" data-pr-go="1">Ещё сессия</button>' +
      '<button type="button" class="pr-ghost" data-pr-setup="1">К настройкам</button></div>';
    return html;
  }

  /* ── рендер ────────────────────────────────────────────────────── */
  function render() {
    if (!rootEl) rootEl = document.getElementById('prodRoot');
    if (!rootEl) return;
    if (state.view === 'play') rootEl.innerHTML = playHtml();
    else if (state.view === 'result') rootEl.innerHTML = resultHtml();
    else rootEl.innerHTML = setupHtml();
    if (state.view === 'play' && !state.checked) {
      var ta = document.getElementById('prInput');
      if (ta) {
        ta.focus();
        ta.setSelectionRange(ta.value.length, ta.value.length);
        ta.addEventListener('keydown', onKey);
        ta.addEventListener('input', function () { state.typed = ta.value; });
      }
    }
  }

  function onKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();          // иначе тот же Enter поймает document и листнёт вкладку
      if (state.checked) next(); else check(false);
    }
  }

  /* ── сессия ────────────────────────────────────────────────────── */
  function begin() {
    var pool = poolOf(state.mode);
    if (!pool.length) return;
    state.queue = shuffle(pool).slice(0, Math.min(state.size, pool.length));
    state.idx = 0;
    state.results = [];
    state.session = { ok: 0, bad: 0, miss: [] };
    state.checked = false; state.revealed = false; state.typed = ''; state.hintLevel = 0;
    state.view = 'play';
    render();
  }

  function current() { return state.queue[state.idx]; }

  function check(revealed) {
    var it = current();
    if (!it) return;
    // ввод читаем всегда: верный текст не становится промахом из-за «показать эталон»
    var typed = (document.getElementById('prInput') || {}).value || state.typed || '';
    var emptyTyped = !String(typed).trim();
    var r = compare(it.en, typed);
    if (emptyTyped) { r.correct = false; r.acc = 0; }
    r.typed = typed;
    r.ru = it.ru;
    state.typed = typed;
    state.revealed = !!revealed;
    state.results.push(r);
    state.checked = true;
    var good = r.correct || (r.acc || 0) >= 0.7;
    if (good) state.session.ok++;
    else { state.session.bad++; state.session.miss.push(it); }
    saveRound(state.mode, good, Math.round((r.acc || 0) * 100));
    remember(it, good);
    render();
  }

  function next() {
    if (state.idx + 1 >= state.queue.length) { state.view = 'result'; render(); return; }
    state.idx++;
    state.checked = false; state.revealed = false; state.typed = ''; state.hintLevel = 0;
    render();
  }

  /* ── события ───────────────────────────────────────────────────── */
  function bind() {
    rootEl.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest) return;
      var el;
      if ((el = t.closest('[data-pr-mode]'))) { state.mode = el.getAttribute('data-pr-mode'); render(); return; }
      if ((el = t.closest('[data-pr-size]'))) { state.size = parseInt(el.getAttribute('data-pr-size'), 10) || 10; render(); return; }
      if (t.closest('[data-pr-go]')) { begin(); return; }
      if (t.closest('[data-pr-setup]')) { state.view = 'setup'; render(); return; }
      if (t.closest('[data-pr-quit]')) { state.view = 'setup'; render(); return; }
      if (t.closest('[data-pr-hint]')) { state.hintLevel = Math.min(3, state.hintLevel + 1); render(); return; }
      if (t.closest('[data-pr-check]')) { check(false); return; }
      if (t.closest('[data-pr-reveal]')) { check(true); return; }
      if (t.closest('[data-pr-ai]')) {
        if (!window.AI || !AI.requireKey()) return;
        var r0 = state.results[state.results.length - 1] || {};
        var it0 = current() || {};
        AI.showResult('Разбор ошибки', AI.explainError(it0.en || '', r0.typed || state.typed || '',
          'перевод с русского на английский'), t.closest('[data-pr-ai]'));
        return;
      }
      if (t.closest('[data-pr-next]')) { next(); return; }
      if (t.closest('[data-pr-again]')) {
        state.checked = false; state.revealed = false; state.typed = ''; state.hintLevel = 0;
        if (state.results.length) state.results.pop();
        render();
        return;
      }
      if (t.closest('[data-pr-say]')) { speak((current() || {}).en || ''); return; }
      if ((el = t.closest('[data-pr-say-text]'))) { speak(el.getAttribute('data-pr-say-text')); return; }
    });
  }

  function init() {
    rootEl = document.getElementById('prodRoot');
    if (!rootEl) return;
    bind();
    render();
  }

  if (window.Nav) {
    Nav.register('prodRoot', {
      get: function () { return state.view !== 'setup' ? state.view : null; },
      back: function () { state.view = 'setup'; render(); },
      forward: function () { render(); }
    });
  }

  window.Prod = {
    // отладочный доступ к пулу источника (используется проверками целостности)
    debugPool: function (mode) { return poolOf(mode || state.mode); },
    render: render,
    preset: function (p) {
      p = p || {};
      if (p.mode) state.mode = p.mode;
      if (p.size) state.size = p.size;
      state.view = 'setup';
      render();
    },
    pools: function () {
      return { phrases: poolPhrases().length, sentences: poolSentences().length, stories: poolStories().length };
    },
    stats: stats,
    state: function () { return state; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
