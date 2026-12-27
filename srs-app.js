// ═══════════════════════════════════════════════════════════════════
// srs-app.js — вкладка «🔁 Повторение» (интервальное повторение, SRS)
// ───────────────────────────────────────────────────────────────────
// Одно место, где видно ВСЁ, что учится по интервалам:
//   · слова и фразы из повторения (Memory), с боксами 0→1→3→7→16→35 дней;
//   · избранное ⭐ (Favorites) — с кнопкой ➕ «в повторение»;
//   · правка ✏️, удаление 🗑, очистка 🧹, поиск и фильтры.
//
// Публичное API (window.Srs): render(), state()
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var CAT_LABEL = {
    families: 'Семьи слов', synonyms: 'Синонимы', suffix: 'Словообразование',
    prefixes: 'Приставки', ai: 'ИИ', mine: 'Мои слова', core: 'Ядро'
  };
  var BOX_DAYS = [0, 1, 3, 7, 16, 35];

  var SORT_KEY = 'enSrsSort:v1';
  function loadSort() { try { return localStorage.getItem(SORT_KEY) || 'due'; } catch (e) { return 'due'; } }
  function saveSort(v) { try { localStorage.setItem(SORT_KEY, v); } catch (e) {} }
  var state = { view: 'all', q: '', editId: null, msg: '', err: '', sort: loadSort(), shown: 0 };
  var root = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function M() { return window.Memory || null; }
  function mem(fn, def) {
    try { var m = M(); return m && m[fn] ? m[fn]() : def; } catch (e) { return def; }
  }
  function say(t) { try { if (window.speakText) speakText(t); } catch (e) {} }
  function plural(n, a, b, c) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return a;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return b;
    return c;
  }

  function cards() {
    var list = mem('allCards', []) || [];
    return list.map(function (c) {
      return {
        id: c.id, en: c.en, ru: c.ru || '', note: c.note || '', type: c.type || 'word',
        cat: c.cat || '', box: c.box || 0, due: c.due || '', isDue: !!c.isDue,
        overdue: c.overdue || 0, seen: c.seen || 0, ok: c.ok || 0
      };
    });
  }

  function favs() {
    try { return (window.Favorites && Favorites.list) ? Favorites.list() : []; } catch (e) { return []; }
  }

  function match(c, q) {
    if (!q) return true;
    var s = (c.en + ' ' + c.ru + ' ' + c.note).toLowerCase();
    return s.indexOf(q) !== -1;
  }

  function filteredCards() {
    var q = state.q.trim().toLowerCase();
    return cards().filter(function (c) {
      if (!match(c, q)) return false;
      if (state.view === 'word') return c.type === 'word' || c.type === 'new';
      if (state.view === 'phrase') return c.type !== 'word' && c.type !== 'new';
      return true;
    }).sort(function (a, b) {
      var s2 = state.sort;
      if (s2 === 'az') return String(a.en).localeCompare(String(b.en));
      if (s2 === 'box') return (a.box - b.box) || String(a.en).localeCompare(String(b.en));
      if (s2 === 'new') return String(b.seen - a.seen) || String(a.en).localeCompare(String(b.en));
      // по дате повторения: сначала просроченные и сегодняшние
      if (a.isDue !== b.isDue) return a.isDue ? -1 : 1;
      return String(a.due).localeCompare(String(b.due)) || (a.box - b.box);
    });
  }

  function filteredFavs() {
    var q = state.q.trim().toLowerCase();
    return favs().filter(function (f) {
      if (!q) return true;
      return ((f.title || '') + ' ' + (f.subtitle || '') + ' ' + (f.translation || '')).toLowerCase().indexOf(q) !== -1;
    });
  }

  /* ── верхняя часть: шапка, цифры, кнопки ─────────────────────────── */
  function heroHtml() {
    var all = cards(), due = all.filter(function (c) { return c.isDue; }).length;
    var boxes = [0, 0, 0, 0, 0, 0];
    all.forEach(function (c) { boxes[Math.min(5, c.box)]++; });
    var streak = mem('streak', 0), goal = mem('goal', 20), today = mem('todayCount', 0);
    var h = '<div class="srs-hero"><div class="srs-hero-emoji">🔁</div><div class="srs-hero-txt">' +
      '<h2>Интервальное повторение</h2>' +
      '<p>Всё, что вы учите, возвращается через 1 · 3 · 7 · 16 · 35 дней — ровно тогда, когда начинает забываться. ' +
      'Здесь же избранное ⭐: из него любое слово можно отправить в повторение.</p></div></div>';

    h += '<div class="srs-stats">' +
      '<div class="srs-stat is-hot"><b>' + due + '</b><span>к повторению</span></div>' +
      '<div class="srs-stat"><b>' + all.length + '</b><span>всего карточек</span></div>' +
      '<div class="srs-stat"><b>' + favs().length + '</b><span>в избранном</span></div>' +
      '<div class="srs-stat"><b>' + today + '/' + goal + '</b><span>сегодня · серия ' + streak + '</span></div>' +
      '</div>';

    h += '<div class="srs-boxes">' + boxes.map(function (n, i) {
      return '<span class="srs-box' + (i === 0 && n ? ' hot' : '') + '" title="Бокс ' + i + ': повтор через ' + BOX_DAYS[i] + ' дн.">' +
        '<b>' + n + '</b><i>' + BOX_DAYS[i] + 'д</i></span>';
    }).join('') + '</div>';

    h += '<div class="srs-actions">' +
      (due ? '<button type="button" class="srs-btn primary" data-srs-act="train">▶ Повторить ' + due + '</button>' : '') +
      (due ? '<button type="button" class="srs-btn" data-srs-act="train10">▶ 10 штук</button>' : '') +
      '<button type="button" class="srs-btn ghost" data-srs-act="mistakes">🎯 Слабые места</button>' +
      '<button type="button" class="srs-btn ghost" data-srs-act="today">🔥 Сегодня</button>' +
      '</div>';
    return h;
  }

  function tabsHtml() {
    var defs = [['all', '📚 Всё'], ['word', '🔤 Слова'], ['phrase', '💬 Фразы'], ['fav', '⭐ Избранное']];
    return '<div class="srs-tabs">' + defs.map(function (d) {
      var n = d[0] === 'fav' ? favs().length : (d[0] === 'all' ? cards().length
        : cards().filter(function (c) { return d[0] === 'word' ? (c.type === 'word' || c.type === 'new') : (c.type !== 'word' && c.type !== 'new'); }).length);
      return '<button type="button" class="srs-tab' + (state.view === d[0] ? ' on' : '') + '" data-srs-view="' + d[0] + '">' +
        d[1] + ' <span>' + n + '</span></button>';
    }).join('') + '</div>' +
      '<div class="srs-search"><span>🔍</span><input type="text" id="srsSearch" class="srs-search-input" ' +
      'placeholder="найти слово или перевод" value="' + esc(state.q) + '" autocomplete="off">' +
      (state.q ? '<button type="button" class="srs-search-clear" data-srs-act="qclear">✕</button>' : '') + '</div>' +
      '<div class="srs-tools">' +
        '<label class="srs-sort-lbl">сортировка <select id="srsSort" class="srs-sort">' +
          [['due', 'по дате повторения'], ['box', 'по боксу (слабые сверху)'], ['az', 'по алфавиту A→Z'], ['new', 'сначала часто спрашиваемые']]
            .map(function (o) { return '<option value="' + o[0] + '"' + (state.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
        '</select></label>' +
        '<button type="button" class="srs-mini" data-srs-act="csv" title="Скачать список в CSV">⬇️ CSV</button>' +
        '<button type="button" class="srs-mini" data-srs-act="json" title="Скачать список в JSON">⬇️ JSON</button>' +
      '</div>';
  }

  /* ── строка карточки ─────────────────────────────────────────────── */
  function rowHtml(c) {
    if (state.editId === c.id) {
      return '<div class="srs-row is-edit">' +
        '<input type="text" class="srs-in srs-in-en" value="' + esc(c.en) + '" spellcheck="false">' +
        '<input type="text" class="srs-in srs-in-ru" value="' + esc(c.ru) + '" placeholder="перевод">' +
        '<button type="button" class="srs-ok" data-srs-save="' + esc(c.id) + '" title="Сохранить">✓</button>' +
        '<button type="button" class="srs-del" data-srs-cancel="1" title="Отменить">✕</button></div>';
    }
    var when = c.isDue ? (c.overdue ? 'просрочено ' + c.overdue + ' дн.' : 'сегодня') : ('через ' + dueIn(c.due));
    return '<div class="srs-row' + (c.isDue ? ' is-due' : '') + '">' +
      '<button type="button" class="srs-say" data-srs-say="' + esc(c.en) + '" title="Прослушать">🔊</button>' +
      '<b class="srs-en">' + esc(c.en) + '</b>' +
      (c.ru ? '<span class="srs-ru ru">' + esc(c.ru) + '</span>' : '') +
      (c.cat && CAT_LABEL[c.cat] ? '<span class="srs-cat">' + esc(CAT_LABEL[c.cat]) + '</span>' : '') +
      '<span class="srs-when" title="Бокс ' + c.box + ' · повтор ' + (BOX_DAYS[c.box] || 0) + ' дн.">b' + c.box + ' · ' + when + '</span>' +
      '<button type="button" class="srs-del srs-edit" data-srs-edit="' + esc(c.id) + '" title="Изменить">✏️</button>' +
      '<button type="button" class="srs-del" data-srs-del="' + esc(c.id) + '" title="Убрать из повторения">🗑</button>' +
      '</div>';
  }

  function dueIn(dueStr) {
    if (!dueStr) return '0 дн.';
    try {
      var p = String(dueStr).split('-');
      var d = new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1);
      var now = new Date();
      var diff = Math.round((d - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
      if (diff <= 0) return '0 дн.';
      return diff + ' ' + plural(diff, 'день', 'дня', 'дней');
    } catch (e) { return '—'; }
  }

  function favRowHtml(f) {
    var label = (window.Favorites && Favorites.typeLabels && Favorites.typeLabels[f.type]) || f.type || '';
    var inSrs = false;
    try { inSrs = !!(window.Memory && Memory.knows && Memory.knows(f.speakText || f.title)); } catch (e) {}
    return '<div class="srs-row srs-fav">' +
      '<button type="button" class="srs-say" data-srs-say="' + esc(f.speakText || f.title) + '" title="Прослушать">🔊</button>' +
      '<b class="srs-en">' + esc(f.title) + '</b>' +
      (f.translation ? '<span class="srs-ru ru">' + esc(f.translation).slice(0, 80) + '</span>' : '') +
      (label ? '<span class="srs-cat">' + esc(label) + '</span>' : '') +
      '<button type="button" class="srs-add' + (inSrs ? ' is-in' : '') + '" data-srs-favadd="' + esc(f.id) + '" title="' +
      (inSrs ? 'Уже в повторении' : 'Добавить в повторение') + '">' + (inSrs ? '✓' : '➕') + '</button>' +
      '<button type="button" class="srs-del" data-srs-favdel="' + esc(f.id) + '" title="Убрать из избранного">🗑</button>' +
      '</div>';
  }

  /* ── сборка ──────────────────────────────────────────────────────── */
  var SRS_CAP = 40;

  function render() {
    root = document.getElementById('srsRoot');
    if (!root) return;
    var h = heroHtml() + tabsHtml();
    if (state.msg) h += '<div class="srs-msg ok">✅ ' + esc(state.msg) + '</div>';
    if (state.err) h += '<div class="srs-msg err">⚠ ' + esc(state.err) + '</div>';

    if (state.view === 'fav') {
      var fl = filteredFavs();
      if (!fl.length) {
        h += '<div class="srs-empty">⭐ В избранном пока пусто. Жми ☆ у любого слова, фразы или карточки — и оно появится здесь, ' +
          'откуда его можно отправить в повторение одной кнопкой.</div>';
      } else {
        h += '<div class="srs-list-cap">⭐ Избранное · ' + fl.length + '</div><div class="srs-list">' + fl.map(favRowHtml).join('') + '</div>';
      }
    } else {
      var list = filteredCards();
      var dueN = list.filter(function (c) { return c.isDue; }).length;
      if (!list.length) {
        h += '<div class="srs-empty">' + (state.q ? 'Ничего не нашлось — попробуй другое слово.' :
          'Пока пусто. Жми ➕ у любого слова в шпаргалках, ИИ-уроке или ответе учителя — оно попадёт сюда и будет возвращаться по интервалам.') + '</div>';
      } else {
        /* список рисуем порциями: со 100+ словами страница иначе листается бесконечно */
        var shown = state.q ? list.length : Math.min(list.length, (state.shown || SRS_CAP));
        h += '<div class="srs-list-cap">' + (dueN ? '🔔 К повторению сейчас: ' + dueN + ' · ' : '') + 'Всего: ' + list.length +
          '<button type="button" class="srs-clear" data-srs-act="clear">🧹 очистить слова</button></div>' +
          '<div class="srs-list">' + list.slice(0, shown).map(rowHtml).join('') + '</div>' +
          (shown < list.length ? '<button type="button" class="my-more" data-srs-more="1">＋ показать ещё ' +
            Math.min(SRS_CAP, list.length - shown) + ' · показано ' + shown + ' из ' + list.length + '</button>' : '');
      }
    }
    h += '<div class="srs-foot">Боксы: b0 — новое, b1 — через день, b2 — 3 дня, b3 — неделя, b4 — 16 дней, b5 — 35 дней. ' +
      'Правка ✏️ меняет слово или перевод, история повторений сохраняется.</div>';
    root.innerHTML = h;
    wire();
  }

  function exportList(kind) {
    var rows = state.view === 'fav' ? filteredFavs() : filteredCards();
    var stamp = new Date().toISOString().slice(0, 10);
    var text, name;
    if (kind === 'csv') {
      var head = state.view === 'fav' ? ['title', 'translation', 'type'] : ['en', 'ru', 'cat', 'box', 'due'];
      var lines = [head.join(';')].concat(rows.map(function (r) {
        var cells = state.view === 'fav'
          ? [r.title, r.translation, r.type]
          : [r.en, r.ru, r.cat, 'b' + r.box, r.due];
        return cells.map(function (x) { return '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"'; }).join(';');
      }));
      text = '\ufeff' + lines.join('\r\n');
      name = 'povtorenie-' + stamp + '.csv';
    } else {
      text = JSON.stringify({
        date: stamp, view: state.view, count: rows.length,
        items: rows.map(function (r) {
          return state.view === 'fav'
            ? { title: r.title, translation: r.translation, type: r.type, speakText: r.speakText }
            : { en: r.en, ru: r.ru, cat: r.cat, box: r.box, due: r.due, seen: r.seen, ok: r.ok };
        })
      }, null, 2);
      name = 'povtorenie-' + stamp + '.json';
    }
    try {
      var blob = new Blob([text], { type: kind === 'csv' ? 'text/csv;charset=utf-8' : 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      state.msg = 'Скачано: ' + name + ' · ' + rows.length + ' шт.'; state.err = '';
    } catch (e) { state.err = 'Не получилось выгрузить файл.'; state.msg = ''; }
    render();
  }

  function wire() {
    var sortEl = document.getElementById('srsSort');
    if (sortEl) sortEl.addEventListener('change', function () { state.sort = sortEl.value; saveSort(state.sort); render(); });
    var qEl = document.getElementById('srsSearch');
    if (qEl) {
      qEl.addEventListener('input', function () {
        state.q = qEl.value;
        var caret = qEl.selectionStart;
        render();
        var again = document.getElementById('srsSearch');
        if (again) { again.focus(); try { again.setSelectionRange(caret, caret); } catch (e) {} }
      });
    }
  }

  /* ── действия ────────────────────────────────────────────────────── */
  function onClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var el, id;

    if ((el = t.closest('[data-srs-say]'))) { say(el.getAttribute('data-srs-say')); return; }

    if ((el = t.closest('[data-srs-more]'))) {
      state.shown = (state.shown || SRS_CAP) + SRS_CAP;
      render(); return;
    }
    if ((el = t.closest('[data-srs-view]'))) {
      state.view = el.getAttribute('data-srs-view'); state.editId = null; state.msg = ''; state.err = ''; render(); return;
    }
    if ((el = t.closest('[data-srs-act]'))) {
      var act = el.getAttribute('data-srs-act');
      if (act === 'train') { goTrain(0); return; }
      if (act === 'train10') { goTrain(10); return; }
      if (act === 'mistakes') { goMistakes(); return; }
      if (act === 'today') { try { switchTab('tab23'); } catch (err) {} return; }
      if (act === 'qclear') { state.q = ''; render(); return; }
      if (act === 'csv') { exportList('csv'); return; }
      if (act === 'json') { exportList('json'); return; }
      if (act === 'clear') {
        if (window.confirm('Убрать из повторения все слова и фразы? Наработки и избранное останутся.')) {
          var n = 0;
          try { n = Memory.clearWords ? Memory.clearWords() : 0; } catch (err2) {}
          try { Memory.allCards().forEach(function (c) { if (c.type !== 'word' && c.type !== 'new') Memory.forget(c.id); }); } catch (err3) {}
          state.msg = 'Убрано карточек: ' + n; state.err = ''; render();
          fireRefresh();
        }
        return;
      }
      return;
    }

    if ((el = t.closest('[data-srs-edit]'))) {
      id = el.getAttribute('data-srs-edit');
      state.editId = id; state.msg = ''; state.err = ''; render();
      var inp = document.querySelector('.srs-row.is-edit .srs-in-en');
      if (inp) { try { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } catch (err4) {} }
      return;
    }
    if (t.closest('[data-srs-cancel]')) { state.editId = null; render(); return; }
    if ((el = t.closest('[data-srs-save]'))) {
      var row = el.closest('.srs-row');
      var en = row && row.querySelector('.srs-in-en') ? row.querySelector('.srs-in-en').value : '';
      var ru = row && row.querySelector('.srs-in-ru') ? row.querySelector('.srs-in-ru').value : '';
      var okUpd = false;
      try { okUpd = Memory.update(el.getAttribute('data-srs-save'), { en: en, ru: ru }); } catch (err5) {}
      state.editId = null;
      if (okUpd) { state.msg = 'Слово обновлено.'; state.err = ''; }
      else { state.msg = ''; state.err = 'Не сохранил: такое слово уже есть или английское поле пустое.'; }
      render(); fireRefresh(); return;
    }
    if ((el = t.closest('[data-srs-del]'))) {
      id = el.getAttribute('data-srs-del');
      try { Memory.forget(id); } catch (err6) {}
      state.msg = 'Карточка убрана из повторения.'; render(); fireRefresh(); return;
    }
    if ((el = t.closest('[data-srs-favadd]'))) {
      id = el.getAttribute('data-srs-favadd');
      var f = null;
      try { f = Favorites.find(id); } catch (err7) {}
      if (f) {
        var res = { added: 0 };
        try {
          res = Memory.addWords([{ en: f.speakText || f.title, ru: f.translation || f.subtitle || '', type: 'word' }],
            { type: 'word', grade: 'new' });
        } catch (err8) {}
        state.msg = res && res.added ? '➕ «' + (f.title || '') + '» в повторении' : '✓ Уже было в повторении';
        state.err = ''; render(); fireRefresh();
      }
      return;
    }
    if ((el = t.closest('[data-srs-favdel]'))) {
      id = el.getAttribute('data-srs-favdel');
      var fav = null;
      try { fav = Favorites.find(id); } catch (err9) {}
      if (fav) { try { Favorites.toggle(fav); } catch (err10) {} state.msg = 'Убрано из избранного.'; render(); }
      return;
    }
  }

  function goTrain(n) {
    try {
      switchTab('tab23');
      if (window.Today && Today.startDue) Today.startDue(n || 0);
    } catch (e) {}
  }
  function goMistakes() {
    try {
      switchTab('tab23');
      if (window.Today && Today.startMistakes) Today.startMistakes(0);
    } catch (e) {}
  }
  function fireRefresh() {
    try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
  }

  function init() {
    root = document.getElementById('srsRoot');
    if (!root) return;
    if (root.getAttribute('data-srs-bound') !== '1') {
      root.setAttribute('data-srs-bound', '1');
      root.addEventListener('click', onClick);
    }
    render();
  }

  window.Srs = { render: init, state: function () { return state; } };

  document.addEventListener('en-progress-refresh', function () {
    var tab = document.getElementById('tab38');
    if (tab && tab.classList.contains('active') && root) render();
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
