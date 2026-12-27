// ═══════════════════════════════════════════════════════════════════
// global-search.js — один поиск на всё приложение (без ИИ и без ключа)
// ───────────────────────────────────────────────────────────────────
// Что раньше было не так: поле «🔎 Поиск по всему приложению» на главной
// было, а обработчика к нему не было вообще — ничего не находилось.
// Поиск внутри шпаргалок искал только тот раздел, который открыт.
//
// Теперь: единый индекс из всех разделов (связки, лайфхаки, семьи,
// синонимы, словообразование, приставки, ложные друзья, ловушки,
// предлог+прил., фразовые, сочетания), словаря, глаголов и всех
// своих карточек. Клик по результату открывает нужный раздел.
//
// API: GlobalSearch.search(q), GlobalSearch.html(q), GlobalSearch.where(q)
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var LABEL = {
    core: '⭐ Ядро', topics: '🗂 Темы словаря', aux: '🧩 Вспомогательные', hubs: '🎁 Сочетания',
    phrasal: '📓 Фразовые', families: '🌱 Семьи слов', suffix: '🏷️ Словообразование',
    affixes: '🧬 Приставки и корни', synonyms: '🔁 Синонимы', false: '⚠️ Ложные друзья',
    life: '🧠 Лайфхаки', adjprep: '🧲 Предлог + прил.', linkers: '🔗 Связки',
    traps: '🇷🇺 Русские ловушки', dict: '📖 Словарь', mine: '➕ Мои слова',
    verbs: '⚡ Глаголы', srs: '🧠 Повторение', phrases: '💬 Фразы'
  };
  function label(sec) { return LABEL[sec] || sec; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function data(name) {
    try { return (new Function('try { return typeof ' + name + ' !== "undefined" ? ' + name + ' : null; } catch (e) { return null; }'))(); }
    catch (e) { return null; }
  }

  var INDEX = null;
  function build() {
    if (INDEX) return INDEX;
    var out = [], seen = {};
    function add(en, ru, sec, note, extra) {
      var e = norm(en);
      if (!e) return;
      var key = sec + '|' + e;
      if (seen[key]) return;
      seen[key] = 1;
      out.push({ en: String(en), ru: ru || '', sec: sec, note: note || '', extra: extra || '' });
    }
    /* 1. всё, что есть в разделах шпаргалок */
    try {
      (window.WordDigest && WordDigest.secIndex ? WordDigest.secIndex() : []).forEach(function (e) {
        add(e.en, e.ru, e.sec, e.note);
      });
    } catch (err) {}
    /* 2. словарь */
    try {
      (window.Cheats && Cheats.dictWords ? Cheats.dictWords() : []).forEach(function (w) {
        add(w.en, w.ru, 'dict', w.cat ? label(w.cat) : '');
      });
    } catch (err) {}
    /* 3. глаголы V1 → V2 → V3 */
    (data('verbs') || []).forEach(function (v) {
      add(v.v1, v.trans, 'verbs', 'V2 ' + (v.v2 || '') + ' · V3 ' + (v.v3 || ''));
    });
    /* 4. приставки и корни */
    (data('PREFIXES') || data('PREFIX_DATA') || []).forEach(function (p) {
      if (p && (p.prefix || p.root)) add(p.prefix || p.root, p.ru || p.meaning || '', 'affixes', p.meaning || '');
    });
    /* 5. мои слова и свои карточки — всегда находимы */
    try {
      (window.Memory && Memory.allCards ? Memory.allCards() : []).forEach(function (c) {
        add(c.en, c.ru || '', c.cat === 'mine' || !c.cat ? 'mine' : (c.cat || 'mine'), c.type === 'phrase' ? 'фраза' : 'моё слово');
      });
    } catch (err) {}
    /* 5б. свои карточки разделов (включая ИИ-комплекты из лаборатории) —
       иначе созданная карточка видна только внутри своего раздела */
    try {
      if (window.MyCards && MyCards.all && MyCards.sections) {
        MyCards.sections.forEach(function (sec) {
          (MyCards.all(sec) || []).forEach(function (x) {
            if (!x) return;
            /* forWord — слово, для которого собрана карточка (у лайфхака поля
               со словом нет): по нему карточка находится поиском сразу */
            var en = x.forWord || x.base || x.en || x.w || x.adj || x.aux || x.verb || x.badge || x.title_en || x.title || x.affix || x.root || '';
            add(en, x.ru || x.meaning || x.right || '', sec, 'моя карточка');
            ['items', 'pairs', 'words'].forEach(function (k) {
              (x[k] || []).forEach(function (it) {
                if (!it) return;
                add(it.w || it.word || it.en || it.to || it.pv || '', it.ru || it.trans || '', sec, 'моя карточка');
              });
            });
          });
        });
      }
    } catch (err) {}
    INDEX = out;
    return out;
  }

  /* поиск: точное → начало слова → вхождение; по английскому и по русскому */
  function search(q, limit) {
    var s = norm(q);
    if (!s) return [];
    var words = s.split(' ');
    var res = [];
    build().forEach(function (e) {
      var en = norm(e.en), ru = norm(e.ru), note = norm(e.note);
      var hay = en + ' ' + ru + ' ' + note;
      var ok = true;
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (hay.indexOf(w) !== -1) continue;
        // мягкое совпадение по основе: worry → worried, study → studying
        var stem = w.replace(/(ies|es|s|ed|ing|y)$/, '');
        if (stem.length >= 3 && hay.indexOf(stem) !== -1) continue;
        ok = false; break;
      }
      if (!ok) return;
      var rank = 0;
      if (en === s) rank = 100;
      else if (en.indexOf(s) === 0) rank = 80;
      else if (en.split(/[\s\-]+/).indexOf(s) !== -1) rank = 70;
      else if (en.indexOf(s) !== -1) rank = 60;
      else if (ru.indexOf(s) === 0) rank = 50;
      else rank = 30;
      res.push({ e: e, rank: rank });
    });
    res.sort(function (a, b) { return b.rank - a.rank || a.e.en.length - b.e.en.length; });
    return res.slice(0, limit || 24).map(function (r) { return r.e; });
  }

  /* в каких разделах слово вообще есть (для подсказки в поиске шпаргалок) */
  function where(q) {
    var secs = [];
    search(q, 60).forEach(function (e) { if (secs.indexOf(e.sec) === -1) secs.push(e.sec); });
    return secs;
  }

  function html(q, limit) {
    var list = search(q, limit);
    if (!norm(q)) return '';
    if (!list.length) {
      return '<div class="gs-empty">Ничего не нашлось по «' + esc(q) + '». Попробуйте одно слово: <b>however</b>, ' +
        '«вообще», <b>-ness</b>, <b>worry about</b>, <b>give up</b>. Если это ваше слово — добавьте его в ' +
        '«➕ Новое слово», и оно сразу будет искаться.</div>';
    }
    var groups = {};
    list.forEach(function (e) { (groups[e.sec] = groups[e.sec] || []).push(e); });
    var h = '<div class="gs-cap">🔎 Найдено: ' + list.length + '</div>';
    Object.keys(groups).forEach(function (sec) {
      h += '<div class="gs-group"><div class="gs-group-cap">' + esc(label(sec)) + ' · ' + groups[sec].length + '</div>';
      groups[sec].slice(0, 8).forEach(function (e) {
        h += '<button type="button" class="gs-row" data-gs-sec="' + esc(sec) + '" data-gs-word="' + esc(e.en) + '">' +
          '<b class="gs-en">' + esc(e.en) + '</b>' +
          (e.ru ? '<span class="gs-ru">' + esc(e.ru) + '</span>' : '') +
          (e.note ? '<span class="gs-note">' + esc(e.note) + '</span>' : '') +
          '</button>';
      });
      h += '</div>';
    });
    return h;
  }

  /* ── переходы ─────────────────────────────────────────────────── */
  function openSection(sec) {
    try {
      if (typeof switchTab === 'function') switchTab('tab19');
      if (window.Cheats && Cheats.openSection) Cheats.openSection(sec);
    } catch (e) {}
  }
  /* v138: выжимка открывается шторкой на весь экран, но с ВИДИМОЙ кнопкой
     закрытия (снизу и сверху), закрытием по фону, по Esc и с блокировкой
     прокрутки страницы под ней. Раньше ✕ уезжал под шапку и его не было. */
  function closeWord() {
    var d = document.getElementById('gsDigest');
    if (d) d.classList.remove('on');
    document.body.classList.remove('gs-lock');
  }
  function openWord(word) {
    var d = document.getElementById('gsDigest');
    if (!d) {
      d = document.createElement('div');
      d.id = 'gsDigest';
      d.className = 'gs-digest';
      document.body.appendChild(d);
    }
    var inner = '';
    try { inner = window.WordDigest ? WordDigest.html(word, { selectable: false }) : ''; } catch (e) {}
    if (!inner) inner = 'Нет данных по слову «' + esc(word) + '».';
    d.innerHTML =
      '<div class="gs-digest-box" role="dialog" aria-modal="true" aria-label="Выжимка по слову">' +
        '<div class="gs-digest-top">' +
          '<span class="gs-digest-title">📋 ' + esc(word) + '</span>' +
          '<button type="button" class="gs-digest-x" data-gs-close="1" aria-label="Закрыть выжимку">✕</button>' +
        '</div>' +
        '<div class="gs-digest-body">' + inner + '</div>' +
        '<div class="gs-digest-foot">' +
          '<button type="button" class="gs-digest-done" data-gs-close="1">Закрыть</button>' +
        '</div>' +
      '</div>';
    d.classList.add('on');
    document.body.classList.add('gs-lock');
    try { var b = d.querySelector('.gs-digest-body'); if (b) b.scrollTop = 0; } catch (e) {}
  }
  function openWordMeta(word) { return word; }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var close = t.closest('[data-gs-close]');
    if (close) { closeWord(); return; }
    var ov = t.closest('#gsDigest');
    if (ov && !t.closest('.gs-digest-box')) { closeWord(); return; }   // тап по фону закрывает
    var row = t.closest('[data-gs-word]');
    if (row) {
      var sec = row.getAttribute('data-gs-sec');
      if (sec === 'mine' || sec === 'srs') { openWord(row.getAttribute('data-gs-word')); return; }
      openSection(sec);
      return;
    }
  }, true);

  /* ── поле на главной ──────────────────────────────────────────── */
  function bindHome() {
    var input = document.getElementById('homeGlobalSearch');
    var box = document.getElementById('homeGlobalResults');
    if (!input || !box || input.getAttribute('data-gs') === '1') return;
    input.setAttribute('data-gs', '1');
    var tmr = null;
    function render() {
      var q = input.value;
      /* v137: тот же список, что в шпаргалках — слово · перевод · где есть */
      box.innerHTML = norm(q).length >= 2
        ? ((window.Search && Search.panelHtml) ? Search.panelHtml(q, { limit: 20 }) : html(q))
        : '';
    }
    input.addEventListener('input', function () {
      if (tmr) clearTimeout(tmr);
      tmr = setTimeout(render, 130);
    });
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { render(); }
    });
  }
  function bindSoon() {
    bindHome();
    setTimeout(bindHome, 600);
    setTimeout(bindHome, 2200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindSoon);
  else bindSoon();
  document.addEventListener('en-tab-shown', bindSoon);
  document.addEventListener('click', function () { setTimeout(bindHome, 200); }, true);

  /* v130: словарь шпаргалок собирается порциями в простое → индекс надо пересобрать */
  try { window.addEventListener('cheatsDictReady', function () { INDEX = null; }); } catch (e) {}
  /* новые слова и карточки (вкл. ИИ-комплекты лаборатории) — индекс сбрасываем,
     перестроится лениво при следующем поиске */
  document.addEventListener('en-progress-refresh', function () { INDEX = null; });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var d = document.getElementById('gsDigest');
      if (d && d.classList.contains('on')) closeWord();
    }
  });

  window.GlobalSearch = {
    index: build, search: search, html: html, where: where, label: label,
    openSection: openSection, openWord: openWord, closeWord: closeWord
  };
})();
