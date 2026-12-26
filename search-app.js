// ═══════════════════════════════════════════════════════════════════
// search-app.js — ОДИН поиск на всё приложение (v137)
// ───────────────────────────────────────────────────────────────────
// Почему переписан:
//   • раньше поиск в «Шпаргалках» просто прятал куски уже отрисованного
//     раздела → в результатах оставались чужие слова, а телефон каждый
//     раз обходил весь DOM;
//   • одно и то же слово находилось в разных местах по-разному: на
//     главной один список, в шпаргалках другой, в словаре третий.
//
// Теперь: один движок и один вид результата везде (главная, шпаргалки,
// лаборатория). Ищем ТОЛЬКО по слову и его переводу: совпало слово —
// строка в списке; совпало лишь упоминание в примере — отдельная
// свёрнутая строка «🔎 упоминается», чтобы не мешало.
//
// API:  Search.model(q) · Search.panelHtml(q, opts) · Search.go(sec, word)
//       Search.openWord(word) · Search.bind(rootEl)
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var LABEL = {
    core: '⭐ Ядро', topics: '🗂 Темы', aux: '🧩 Вспомогательные', hubs: '🎁 Сочетания',
    phrasal: '📓 Фразовые', families: '🌱 Семьи', suffix: '🏷️ Словообразование',
    affixes: '🧬 Приставки', synonyms: '🔁 Синонимы', false: '⚠️ Ложные друзья',
    life: '🧠 Лайфхаки', adjprep: '🧲 Предлог + прил.', linkers: '🔗 Связки',
    traps: '🇷🇺 Ловушки', dict: '📖 Словарь', mine: '➕ Мои слова',
    verbs: '⚡ Глаголы', srs: '🧠 Повторение', phrases: '💬 Фразы', lab: '🧪 Лаборатория'
  };
  function label(sec) { return LABEL[sec] || sec; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function stem(w) {
    var s = norm(w);
    if (s.length > 5) s = s.replace(/(ies|ing|ed|es|s)$/, '');
    if (s.length > 4) s = s.replace(/(ly|er|est)$/, '');
    if (s.length >= 4) s = s.replace(/y$/, '');        // worry → worr (worried, worries)
    return s.length >= 3 ? s : norm(w);
  }
  function wordsOf(s) { return norm(s).split(' ').filter(Boolean); }

  /* ── индекс: берём готовый общий (разделы + словарь + глаголы + свои) ── */
  function index() {
    try { return (window.GlobalSearch && GlobalSearch.index) ? GlobalSearch.index() : []; }
    catch (e) { return []; }
  }
  function invalidate() { /* GlobalSearch сам сбрасывает индекс по cheatsDictReady */ }

  /* ── оценка совпадения: 0 — не наше, больше — точнее ───────────── */
  function score(e, qs, tokens) {
    var en = norm(e.en), ru = norm(e.ru), note = norm(e.note) + ' ' + norm(e.extra);
    var enWords = en.split(/[\s\-\/,]+/).filter(Boolean);

    /* 1. запрос из нескольких слов: «worry about», «give up» */
    if (tokens.length > 1) {
      var hay = en + ' ' + ru + ' ' + note;
      function hit(h, t) {
        if (h.indexOf(t) !== -1) return true;
        var st = stem(t);
        return st.length >= 3 && new RegExp('(^|[^a-z])' + st).test(h);   // worry → worried
      }
      if (!tokens.every(function (t) { return hit(hay, t); })) return 0;
      if (en.indexOf(qs) === 0) return 90;
      if (tokens.every(function (t) { return hit(en, t); })) return 78;
      return 66;
    }

    /* 2. аффикс: «-ed», «-ness» — ищем именно такую запись в подсказке раздела */
    if (/^-/.test(qs)) {
      var aff = qs.replace(/^-+|-+$/g, '');
      var h2 = note + ' ' + en;
      if (h2.indexOf(qs) !== -1) return 84;
      if (aff.length >= 2 && new RegExp('(^|[^a-z])' + aff + '([^a-z]|$)').test(h2)) return 48;
      return 0;
    }

    /* 3. одно слово */
    var best = 0;
    if (en === qs) best = 100;
    else if (en.indexOf(qs) === 0) best = 88;
    else if (enWords.indexOf(qs) !== -1) best = 82;
    else if (en.indexOf(qs) !== -1) best = 70;
    else if (stem(qs) && stem(qs).length >= 3 && en.indexOf(stem(qs)) === 0) best = 60;
    if (!best || best < 60) {
      if (ru === qs) best = Math.max(best, 92);
      else if (ru.indexOf(qs) === 0) best = Math.max(best, 74);
      else if (ru.indexOf(qs) !== -1) best = Math.max(best, 62);
      else if (wordsOf(ru).some(function (w) { return stem(w) === stem(qs) && stem(qs).length >= 3; })) best = Math.max(best, 58);
    }
    return best;
  }
  function mentionScore(e, qs, tokens) {
    var hay = norm(e.note) + ' ' + norm(e.ex) + ' ' + norm(e.extra) + ' ' + norm(e.ru);
    if (!qs || hay.indexOf(qs) === -1) {
      return tokens.length > 1 && tokens.every(function (t) { return hay.indexOf(t) !== -1; }) ? 1 : 0;
    }
    return 1;
  }

  /* ── модель результатов: одно слово = одна строка ───────────────── */
  function model(q, limit) {
    var qs = norm(q);
    if (qs.length < 2) return { rows: [], mentions: [], q: qs };
    var tokens = wordsOf(qs);
    var idx = index();
    var byWord = {}, order = [], mentions = [], seenMention = {};
    idx.forEach(function (e) {
      if (!e || !e.en) return;
      var s = score(e, qs, tokens);
      if (s) {
        var k = norm(e.en);                       // v137: одно слово = одна строка, без повторов
        var g = byWord[k];
        if (!g) { g = byWord[k] = { en: e.en, rus: [], secs: [], note: '', score: s }; order.push(k); }
        if (s > g.score) g.score = s;
        var ru = norm(e.ru);
        if (ru && g.rus.indexOf(e.ru) === -1 && g.rus.length < 2) g.rus.push(e.ru);
        if (!g.note && e.note) g.note = e.note;
        if (e.sec && g.secs.indexOf(e.sec) === -1) g.secs.push(e.sec);
        return;
      }
      if (mentionScore(e, qs, tokens) && !seenMention[norm(e.en)]) {
        seenMention[norm(e.en)] = 1;
        mentions.push({ en: e.en, ru: e.ru || '', sec: e.sec, note: e.note || '' });
      }
    });
    var rows = order.map(function (k) {
      var g = byWord[k];
      g.ru = (g.rus || []).join(' · ');
      return g;
    });
    rows.sort(function (a, b) { return b.score - a.score || a.en.length - b.en.length; });
    return { rows: rows.slice(0, limit || 30), mentions: mentions.slice(0, 10), q: qs, total: rows.length };
  }

  /* ── вид: одна строка = слово, перевод, в каких разделах есть ───── */
  function rowHtml(r) {
    var badges = r.secs.slice(0, 4).map(function (s) {
      return '<span class="sr-badge">' + esc(label(s)) + '</span>';
    }).join('');
    return '<div class="sr-row gs-row">' +
      '<button type="button" class="sr-main" data-sr-sec="' + esc(r.secs[0] || 'all') + '" data-sr-word="' + esc(r.en) + '"' +
      ' data-gs-sec="' + esc(r.secs[0] || 'all') + '">' +
        '<span class="sr-word">' + esc(r.en) + '</span>' +
        (r.ru ? '<span class="sr-ru">' + esc(r.ru) + '</span>' : '') +
        '<span class="sr-badges">' + badges + (r.secs.length > 4 ? '<span class="sr-badge">+' + (r.secs.length - 4) + '</span>' : '') + '</span>' +
      '</button>' +
      '<button type="button" class="sr-dig" data-sr-digest="' + esc(r.en) + '" title="Показать всю выжимку по слову">📋</button>' +
      '</div>';
  }
  function panelHtml(q, opts) {
    opts = opts || {};
    var m = model(q, opts.limit || 30);
    if (!norm(q)) return '';
    if (!m.rows.length && !m.mentions.length) {
      return '<div class="sr sr-empty">🔎 По «' + esc(q) + '» ничего нет. ' +
        'Если это ваше слово — впишите его в <b>🧪 Лабораторию слова</b>: оно сразу попадёт в поиск.</div>';
    }
    var h = '<div class="sr">';
    h += '<div class="sr-cap">🔎 «' + esc(q) + '» — ' + (m.rows.length ? 'найдено: ' + m.rows.length : 'точных совпадений нет') + '</div>';
    /* v139: результаты сгруппированы по разделам и свёрнуты — открыт только
       тот раздел, где нашлось лучшее совпадение. Никакого «полотна подряд». */
    if (m.rows.length) {
      var groups = {}, order = [];
      m.rows.forEach(function (r) {
        var sec = r.secs[0] || 'mine';
        if (!groups[sec]) { groups[sec] = []; order.push(sec); }
        groups[sec].push(r);
      });
      if (order.length === 1) {
        h += '<div class="sr-list">' + m.rows.map(rowHtml).join('') + '</div>';
      } else {
        order.forEach(function (sec, i) {
          var list = groups[sec];
          h += '<details class="sr-grp"' + (i === 0 ? ' open' : '') + '>' +
            '<summary>' + esc(label(sec)) + ' <span class="sr-grp-n">' + list.length + '</span></summary>' +
            '<div class="sr-list">' + list.map(rowHtml).join('') + '</div></details>';
        });
      }
    }
    if (m.mentions.length) {
      h += '<details class="sr-ment"><summary>🔎 упоминается ещё в ' + m.mentions.length +
        ' — открыть</summary><div class="sr-ment-list">' +
        m.mentions.map(function (e) {
          return '<button type="button" class="sr-ment-row" data-sr-sec="' + esc(e.sec) + '" data-sr-word="' + esc(e.en) + '">' +
            '<b>' + esc(e.en) + '</b>' + (e.ru ? ' — ' + esc(e.ru) : '') +
            '<span class="sr-ment-sec">' + esc(label(e.sec)) + '</span></button>';
        }).join('') + '</div></details>';
    }
    h += '</div>';
    return h;
  }

  /* ── переходы ─────────────────────────────────────────────────── */
  function flash(el) {
    if (!el) return;
    el.classList.add('ch-hit');
    setTimeout(function () { el.classList.remove('ch-hit'); }, 2200);
  }
  function findCard(word) {
    var w = norm(word);
    var cards = document.querySelectorAll('#cheatsRoot .ch-card, #cheatsRoot .ch-topic');
    for (var i = 0; i < cards.length; i++) {
      var t = cards[i].querySelector('.ch-word');
      if (t && norm(t.textContent) === w) return cards[i];
    }
    return null;
  }
  function go(sec, word) {
    try {
      if (typeof switchTab === 'function') switchTab('tab19');
      if (window.Cheats && Cheats.openSection) Cheats.openSection(sec || 'all', word || '');
    } catch (e) {}
    setTimeout(function () {
      var el = findCard(word);
      if (!el) {                       // карточка за листалкой «＋ ещё» — раскрываем
        var more = document.querySelector('#cheatsRoot .ch-page-more');
        var guard = 0;
        while (!el && more && guard++ < 20) { more.click(); more = document.querySelector('#cheatsRoot .ch-page-more'); el = findCard(word); }
      }
      if (!el) return;
      var r = el.getBoundingClientRect();
      window.scrollTo(0, Math.max(0, window.scrollY + r.top - 90));
      flash(el);
    }, 260);
  }
  function openWord(word) {
    try { if (window.GlobalSearch && GlobalSearch.openWord) return GlobalSearch.openWord(word); } catch (e) {}
  }

  /* ── клики в любом контейнере ─────────────────────────────────── */
  function bind(scope) {
    var box = scope || document;
    if (box.getAttribute && box.getAttribute('data-sr-bind') === '1') return;
    if (box.setAttribute) box.setAttribute('data-sr-bind', '1');
    box.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var dig = t.closest('[data-sr-digest]');
      if (dig) { openWord(dig.getAttribute('data-sr-digest')); return; }
      var row = t.closest('[data-sr-word]');
      if (row) { go(row.getAttribute('data-sr-sec'), row.getAttribute('data-sr-word')); return; }
    });
  }
  document.addEventListener('DOMContentLoaded', function () { bind(document); });
  if (document.readyState !== 'loading') bind(document);

  window.Search = {
    model: model, panelHtml: panelHtml, go: go, openWord: openWord,
    bind: bind, label: label, invalidate: invalidate, esc: esc
  };
})();
