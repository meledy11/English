/* ═══════════════════════════════════════════════════════════════════
   idioms-app.js — вкладка «🧩 Устойчивые выражения»
   • карточки выражений: как говорят → что значит → дословно → когда так говорят
   • 🔊 озвучка, ⭐ в избранное, 📌 в повторение (SRS)
   • 🤖 Разбор от ИИ: из чего состоит оборот, почему так говорят, примеры
   • 🎯 Проверь себя: выбрать правильный смысл из трёх
   Хранилище: enIdioms:v1 (изученные, статистика мини-теста)
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var KEY = 'enIdioms:v1';
  var root = null;

  function load() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!d || typeof d !== 'object') d = {};
    if (!d.done || typeof d.done !== 'object') d.done = {};
    if (typeof d.quizOk !== 'number') d.quizOk = 0;
    if (typeof d.quizBad !== 'number') d.quizBad = 0;
    return d;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
  }
  var db = load();

  var state = { q: '', group: 'all', view: 'list', open: {}, quiz: null, err: '' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function sayAttr(s) { return esc(String(s || '').replace(/\s+/g, ' ').trim().slice(0, 240)); }

  function list() { return (window.IDIOMS || []); }
  function groups() { return (window.IDIOM_GROUPS || []); }
  function byId(id) {
    var a = list();
    for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
    return null;
  }
  function groupMeta(id) {
    var g = groups();
    for (var i = 0; i < g.length; i++) if (g[i].id === id) return g[i];
    return { emoji: '🧩', title: 'Выражения' };
  }

  function filtered() {
    var q = state.q.toLowerCase().trim();
    return list().filter(function (it) {
      if (state.group !== 'all' && it.group !== state.group) return false;
      if (!q) return true;
      return (it.en + ' ' + it.ru + ' ' + it.literal + ' ' + it.note).toLowerCase().indexOf(q) !== -1;
    });
  }

  /* ── шапка ─────────────────────────────────────────────────────── */
  function headHtml() {
    var done = Object.keys(db.done).length;
    var total = list().length;
    return '<div class="idi-head"><div class="idi-head-ico">🧩</div><div>' +
      '<h2>Устойчивые выражения — говори как живой англичанин</h2>' +
      '<p>Обороты, которые нельзя перевести по словам: <b>I don’t feel so hot</b> — «я неважно себя чувствую», ' +
      '<b>I haven’t been able to keep up</b> — «я не успеваю». У каждого: живой перевод, дословный смысл, ' +
      'объяснение, когда так говорят, пример, озвучка и <b>🤖 разбор от ИИ</b>.</p></div></div>' +
      '<div class="idi-stats">' +
      '<span class="idi-stat">🧩 <b>' + total + '</b> выражений</span>' +
      '<span class="idi-stat">✅ <b>' + done + '</b> разобрано</span>' +
      '<span class="idi-stat">🎯 тест: <b>' + db.quizOk + '</b> верно / ' + db.quizBad + ' мимо</span>' +
      '</div>';
  }

  /* ── фильтры ───────────────────────────────────────────────────── */
  function toolsHtml() {
    var h = '<div class="idi-tools">' +
      '<input type="text" id="idiSearch" class="idi-search" autocomplete="off" placeholder="🔍 найти выражение: keep up, не успеваю, деньги…" value="' + esc(state.q) + '">' +
      '<button type="button" class="idi-btn primary" data-idi="quiz">🎯 Проверь себя</button>' +
      '</div>';
    h += '<div class="idi-groups">' +
      '<button type="button" class="idi-chip' + (state.group === 'all' ? ' on' : '') + '" data-idi-group="all">Все · ' + list().length + '</button>' +
      groups().map(function (g) {
        var n = list().filter(function (x) { return x.group === g.id; }).length;
        return '<button type="button" class="idi-chip' + (state.group === g.id ? ' on' : '') + '" data-idi-group="' + g.id + '" title="' + esc(g.hint) + '">' +
          g.emoji + ' ' + esc(g.title) + ' · ' + n + '</button>';
      }).join('') + '</div>';
    return h;
  }

  /* ── карточка ──────────────────────────────────────────────────── */
  function cardHtml(it) {
    var g = groupMeta(it.group);
    var learn = !!db.done[it.id];
    var favItem = {
      id: 'idiom:' + it.id, type: 'phrase', title: it.en,
      subtitle: g.emoji + ' ' + g.title, translation: it.ru,
      speakText: it.en, note: 'дословно: ' + it.literal
    };
    var fav = window.favButtonHtml ? window.favButtonHtml(favItem, 'idi-fav') : '';
    return '<div class="idi-card' + (learn ? ' learn' : '') + '" data-idi-card="' + esc(it.id) + '">' +
      '<div class="idi-card-top">' +
      '<span class="idi-card-group">' + g.emoji + ' ' + esc(g.title) + '</span>' +
      '<span class="idi-lvl">' + esc(it.level || '') + '</span>' +
      '<span class="idi-card-btns">' + fav + '</span>' +
      '</div>' +
      '<div class="idi-en"><button type="button" class="idi-say" data-idi-say="' + sayAttr(it.en) + '" title="Прослушать">🔊</button>' +
      '<b>' + esc(it.en) + '</b></div>' +
      '<div class="idi-ru">' + esc(it.ru) + '</div>' +
      '<div class="idi-literal">дословно: <i>' + esc(it.literal) + '</i></div>' +
      '<div class="idi-note">' + esc(it.note) + '</div>' +
      '<div class="idi-ex"><button type="button" class="idi-say" data-idi-say="' + sayAttr(it.ex && it.ex.en) + '" title="Прослушать пример">🔊</button>' +
      '<span class="idi-ex-en">' + esc(it.ex && it.ex.en) + '</span>' +
      '<span class="idi-ex-ru">' + esc(it.ex && it.ex.ru) + '</span></div>' +
      '<div class="idi-actions">' +
      '<button type="button" class="idi-btn ai" data-ai-idiom="' + esc(it.id) + '">🤖 Разбор от ИИ</button>' +
      '<button type="button" class="idi-btn" data-idi-srs="' + esc(it.id) + '">📌 В повтор</button>' +
      '<button type="button" class="idi-btn ghost" data-idi-learn="' + esc(it.id) + '">' + (learn ? '✅ Разобрано' : '☑️ Отметить разобранным') + '</button>' +
      '</div></div>';
  }

  function listHtml() {
    var arr = filtered();
    if (!arr.length) return '<div class="idi-empty">Ничего не нашлось. Попробуй короче: «keep», «деньги», «спать».</div>';
    var out = '', lastGroup = null;
    arr.forEach(function (it) {
      if (it.group !== lastGroup) {
        var g = groupMeta(it.group);
        out += '<div class="idi-sec"><span>' + g.emoji + ' ' + esc(g.title) + '</span>' +
          '<i>' + esc(g.hint || '') + '</i></div>';
        lastGroup = it.group;
      }
      out += cardHtml(it);
    });
    return out;
  }

  /* ── мини-тест: выбрать правильный смысл ──────────────────────── */
  function buildQuiz(n) {
    var pool = list().slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    var items = pool.slice(0, n || 8).map(function (it) {
      var others = pool.filter(function (x) { return x.id !== it.id; });
      var opts = [it.ru];
      while (opts.length < 3 && others.length) {
        var k = Math.floor(Math.random() * others.length);
        var cand = others[k].ru;
        others.splice(k, 1);
        if (opts.indexOf(cand) === -1) opts.push(cand);
      }
      for (var m = opts.length - 1; m > 0; m--) {
        var q = Math.floor(Math.random() * (m + 1));
        var tmp = opts[m]; opts[m] = opts[q]; opts[q] = tmp;
      }
      return { id: it.id, en: it.en, ru: it.ru, opts: opts, picked: null };
    });
    return { items: items, idx: 0, right: 0, wrong: 0, done: false };
  }

  function quizHtml() {
    var z = state.quiz;
    if (!z) return '';
    var h = '<div class="idi-quiz"><div class="idi-quiz-head">' +
      '<b>🎯 Проверь себя</b>' +
      '<span>вопрос ' + Math.min(z.idx + 1, z.items.length) + ' из ' + z.items.length + ' · ✅ ' + z.right + ' · ❌ ' + z.wrong + '</span>' +
      '<button type="button" class="idi-btn ghost" data-idi="quiz-close">✕ Закрыть</button></div>';

    if (z.done) {
      var pct = Math.round(100 * z.right / z.items.length);
      h += '<div class="idi-quiz-done">' +
        '<div class="idi-quiz-pct">' + pct + '%</div>' +
        '<div>' + (pct >= 80 ? '🏆 Отлично! Эти обороты ты уже узнаёшь на слух.' :
          pct >= 50 ? '👍 Нормально. Прокрути карточки, где ошибся, и пройди ещё раз.' :
            '💪 Пока трудно — это нормально: идиомы учат порциями по 5–7 штук.') + '</div>' +
        '<div class="idi-quiz-btns"><button type="button" class="idi-btn primary" data-idi="quiz">🔄 Ещё раз</button>' +
        '<button type="button" class="idi-btn" data-idi="quiz-close">К списку</button></div></div></div>';
      return h;
    }

    var it = z.items[z.idx];
    h += '<div class="idi-quiz-q">Что значит <b>' + esc(it.en) + '</b>?</div>' +
      '<div class="idi-quiz-opts">' + it.opts.map(function (o, i) {
        var cls = 'idi-opt';
        if (it.picked != null) {
          if (o === it.ru) cls += ' right';
          else if (i === it.picked) cls += ' wrong';
        }
        return '<button type="button" class="' + cls + '" data-idi-opt="' + i + '"' + (it.picked != null ? ' disabled' : '') + '>' + esc(o) + '</button>';
      }).join('') + '</div>' +
      (it.picked != null ? '<div class="idi-quiz-next"><button type="button" class="idi-btn primary" data-idi="quiz-next">' +
        (z.idx + 1 < z.items.length ? 'Дальше →' : 'Итог 🏁') + '</button></div>' : '') +
      '</div>';
    return h;
  }

  /* ── рендер ────────────────────────────────────────────────────── */
  function render() {
    root = root || document.getElementById('idiomsRoot');
    if (!root) return;
    root.innerHTML = headHtml() + toolsHtml() + (state.quiz ? quizHtml() : '') +
      (state.view === 'quiz' && !state.quiz ? '' : listHtml());
  }

  /* ── действия ──────────────────────────────────────────────────── */
  function markLearn(id) {
    if (db.done[id]) delete db.done[id];
    else db.done[id] = Date.now();
    save();
    render();
  }
  function toSrs(id) {
    var it = byId(id);
    if (!it || !window.Memory) return;
    var ok = false;
    try { Memory.record({ en: it.en, ru: it.ru, note: 'выражение: ' + groupMeta(it.group).title, type: 'phrase' }, 'hard'); ok = true; } catch (e) {}
    if (ok) {
      var b = root.querySelector('[data-idi-srs="' + id + '"]');
      if (b) { b.textContent = '✅ В повторении'; b.disabled = true; }
    }
  }
  function quizPick(pos) {
    var z = state.quiz;
    if (!z || z.done) return;
    var it = z.items[z.idx];
    if (it.picked != null) return;
    it.picked = pos;
    if (it.opts[pos] === it.ru) { z.right++; db.quizOk++; }
    else { z.wrong++; db.quizBad++; }
    save();
    render();
  }
  function quizNext() {
    var z = state.quiz;
    if (!z) return;
    if (z.idx + 1 < z.items.length) { z.idx++; }
    else { z.done = true; }
    save();
    render();
  }

  function onClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;

    var say = t.closest('[data-idi-say]');
    if (say) {
      e.preventDefault();
      var txt = say.getAttribute('data-idi-say');
      if (txt && window.speakText) { try { speakText(txt); } catch (err) {} }
      return;
    }
    var grp = t.closest('[data-idi-group]');
    if (grp) { state.group = grp.getAttribute('data-idi-group'); render(); return; }

    var act = t.closest('[data-idi]');
    if (act) {
      var a = act.getAttribute('data-idi');
      if (a === 'quiz') { state.quiz = buildQuiz(8); state.view = 'quiz'; render(); }
      else if (a === 'quiz-close') { state.quiz = null; state.view = 'list'; render(); }
      else if (a === 'quiz-next') { quizNext(); }
      return;
    }
    var opt = t.closest('[data-idi-opt]');
    if (opt) { quizPick(Number(opt.getAttribute('data-idi-opt'))); return; }

    var ai = t.closest('[data-ai-idiom]');
    if (ai) {
      var it2 = byId(ai.getAttribute('data-ai-idiom'));
      if (!it2) return;
      if (window.aiIdiomBtn) { window.aiIdiomBtn(ai, it2); return; }
      return;
    }
    var srs = t.closest('[data-idi-srs]');
    if (srs) { toSrs(srs.getAttribute('data-idi-srs')); return; }

    var learn = t.closest('[data-idi-learn]');
    if (learn) { markLearn(learn.getAttribute('data-idi-learn')); return; }
  }

  function onInput(e) {
    if (e.target && e.target.id === 'idiSearch') {
      state.q = e.target.value;
      var pos = e.target.selectionStart;
      render();
      var inp = root.querySelector('#idiSearch');
      if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (err) {} }
    }
  }

  function boot() {
    root = document.getElementById('idiomsRoot');
    if (!root) return;
    if (root.getAttribute('data-idi-bound') !== '1') {
      root.setAttribute('data-idi-bound', '1');
      root.addEventListener('click', onClick);
      root.addEventListener('input', onInput);
    }
    render();
  }

  // ⬅ закрывает мини-тест и возвращает к списку выражений
  if (window.Nav) {
    Nav.register('idiomsRoot', {
      get: function () { return state.quiz ? 'quiz' : null; },
      back: function () { state.quiz = null; state.view = 'list'; render(); },
      forward: function () { state.quiz = buildQuiz(8); state.view = 'quiz'; render(); }
    });
  }

  window.Idioms = {
    render: function () { root = document.getElementById('idiomsRoot'); render(); },
    state: function () { return state; },
    db: function () { return db; },
    list: list,
    groups: groups,
    count: function () { return list().length; }
  };

  /* v131: тяжёлую вкладку строим при открытии */
  var _bootLazy = function () {
    if (window.whenTab) window.whenTab('tab34', boot); else boot();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _bootLazy);
  else _bootLazy();
})();
