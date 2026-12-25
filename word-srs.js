/* ═══════════════════════════════════════════════════════════════════
   word-srs.js — кнопка «➕ в повторение» для любого слова в приложении
   ───────────────────────────────────────────────────────────────────
   Одна кнопка работает везде: шпаргалки (семьи слов, синонимы,
   словообразование), вкладка приставок и корней, любые ИИ-ответы.

   Использование:
     WordSrs.btn('happy', 'счастливый')      → HTML кнопки ➕ (или ✓)
     WordSrs.add('happy', 'счастливый')      → добавить в SRS
     WordSrs.known('happy')                  → true/false

   Клик ловится на уровне документа в фазе перехвата, поэтому
   кнопка внутри кликабельной строки не запускает озвучку строки.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function known(en) {
    try { return !!(window.Memory && Memory.knows && Memory.knows(en)); } catch (e) { return false; }
  }

  /** HTML кнопки: ➕ если слова нет в повторении, ✓ если уже есть */
  function btn(en, ru, cls, cat) {
    var w = String(en == null ? '' : en).trim();
    if (!w) return '';
    var k = known(w);
    return '<button type="button" class="wsr-btn' + (cls ? ' ' + cls : '') + (k ? ' is-in' : '') + '"' +
      ' data-wsr="1" data-en="' + esc(w) + '" data-ru="' + esc(ru || '') + '"' +
      (cat ? ' data-cat="' + esc(cat) + '"' : '') +
      ' title="' + (k ? 'Уже в повторении' : 'Добавить в повторение') + '"' +
      ' aria-label="' + (k ? 'уже в повторении' : 'в повторение') + '">' + (k ? '✓' : '➕') + '</button>';
  }

  /** добавить слово в общую память (SRS) */
  function add(en, ru, el, cat) {
    var w = String(en == null ? '' : en).trim();
    if (!w) return 0;
    if (!cat && el && el.getAttribute) cat = el.getAttribute('data-cat') || '';
    var res = { added: 0, skipped: 0 };
    try {
      if (window.Memory && Memory.addWords) res = Memory.addWords([{ en: w, ru: ru || '', type: 'word', cat: cat || '' }], { type: 'word', grade: 'new', cat: cat || '' });
    } catch (e) {}
    if (el) { el.classList.add('is-in'); el.textContent = '✓'; el.setAttribute('title', 'Уже в повторении'); }
    try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
    try {
      if (window.Guard && Guard.toast) {
        Guard.toast(res.added ? '➕ «' + w + '» в повторении' : '✓ «' + w + '» уже было');
      }
    } catch (e) {}
    return res.added;
  }

  // перехват клика: работает и внутри строк, где вся строка озвучивает слово
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-wsr]') : null;
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    var en = el.getAttribute('data-en');
    if (known(en) || el.classList.contains('is-in')) {          // ✓ → убрать из повторения
      try {
        var id = null;
        var all = window.Memory && Memory.allCards ? Memory.allCards() : [];
        var k = String(en).toLowerCase().replace(/\s+/g, ' ').trim();
        for (var i = 0; i < all.length; i++) {
          if (String(all[i].en).toLowerCase().replace(/\s+/g, ' ').trim() === k) { id = all[i].id; break; }
        }
        if (id && Memory.forget) Memory.forget(id);
      } catch (e) {}
      el.classList.remove('is-in');
      el.textContent = '➕';
      el.setAttribute('title', 'Добавить в повторение');
      try { if (window.Guard && Guard.toast) Guard.toast('✕ «' + en + '» убрано из повторения'); } catch (e) {}
      try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
      return;
    }
    add(en, el.getAttribute('data-ru'), el);
  }, true);

  /* ── украшаем готовые списки слов ────────────────────────────────
     Работает в любом разделе: ищем строку, где есть английское слово
     и русский перевод, и аккуратно добавляем ➕ в конец строки.
     Опорные точки: кнопка озвучки рядом со словом, классы строк,
     жирное слово внутри примера (на<b>pre</b>view → preview). */
  var ROW_SEL = '.t-ex, .tense-example, .ch-fam-item, .ch-syn-row, .ch-row, .word-row, .word-item, .flash-card, .pf-word, .prefix-word';
  var SAY_SEL = '.t-ex-say, .speak-btn-small, .tc-say, .ch-say, .say-btn, [onclick*="speakText"]';

  function textOf(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }

  function speakWordOf(anchor) {
    var oc = anchor.getAttribute && anchor.getAttribute('onclick');
    if (!oc) return '';
    var m = oc.match(/speakText\(\s*['"](.+?)['"]\s*\)/);
    if (!m) return '';
    var t = m[1].replace(/\\'/g, "'").trim();
    if (!t || t.indexOf(',') !== -1) return '';                 // «care, careful» — это цепочка, пропускаем
    if (/^-|-$/.test(t)) return '';                             // приставка/суффикс — не слово
    var words = t.split(/\s+/);
    if (words.length > 3 || /[.!?]$/.test(t)) return '';         // длинная фраза — слово возьмём из строки
    return t.replace(/[^A-Za-z'’\- ]/g, '').trim();
  }

  function boldWord(row) {
    var b = row.querySelector('b');
    if (!b) return '';
    var bold = textOf(b);
    if (!bold || !/[A-Za-z]/.test(bold)) return '';
    var host = b.parentElement || row;
    var txt = textOf(host);
    var idx = txt.indexOf(bold);
    if (idx < 0) return bold.replace(/[^A-Za-z'’\-]/g, '');
    var st = idx, en = idx + bold.length;
    while (st > 0 && /[A-Za-z'’\-]/.test(txt.charAt(st - 1))) st--;
    while (en < txt.length && /[A-Za-z'’\-]/.test(txt.charAt(en))) en++;
    var w = txt.slice(st, en).replace(/[^A-Za-z'’\-]/g, '');
    return w.length > 1 ? w : '';
  }

  function longWord(row) {
    var m = textOf(row).match(/[A-Za-z][A-Za-z'’\-]{2,24}/g) || [];
    var best = '';
    for (var i = 0; i < m.length; i++) {
      if (/^(the|and|for|you|with|this|that|have|let|me|is|are|a|an|to|of|in|on|it)$/i.test(m[i])) continue;
      if (m[i].length > best.length) best = m[i];
    }
    return best;
  }

  function ruOf(row) {
    var cells = row.querySelectorAll('td');
    if (cells.length >= 3) {
      var t = textOf(cells[2]);
      if (/[А-Яа-яЁё]/.test(t) && t.length < 80) return t;
    }
    var cands = row.querySelectorAll('.ru, [class*="-ru"], .tr, .tense-example-ru');
    for (var i = 0; i < cands.length; i++) {
      var t2 = textOf(cands[i]);
      if (/[А-Яа-яЁё]/.test(t2) && t2.length < 90) return t2;
    }
    var m = textOf(row).match(/[—–]\s*([А-Яа-яЁё][^—–]{0,70})$/);
    return m ? m[1].trim() : '';
  }

  function enOf(row) {
    var anchor = row.querySelector(SAY_SEL);
    var spoken = anchor ? speakWordOf(anchor) : '';
    if (spoken) return spoken;
    var bw = boldWord(row);
    if (bw) return bw;
    return longWord(row);
  }

  /** добавить кнопки ➕ в списки слов внутри root; возвращает сколько добавили */
  function decorate(root, cat) {
    if (!root || !root.querySelectorAll) return 0;
    var n = 0, seen = [];

    function tryRow(row) {
      if (!row || seen.indexOf(row) !== -1) return;
      // v134: таблица своих слов уже со своими кнопками — не добавляем в неё ➕/✓
      if (row.closest && row.closest('.own-table, [data-no-wsr]')) return;
      seen.push(row);
      if (row.querySelector && row.querySelector('.wsr-btn, [data-lab-srs], .lab-srs')) return;
      var all = textOf(row);
      if (!/[А-Яа-яЁё]/.test(all) || all.length > 300) return;    // без перевода или слишком длинно
      var en = enOf(row);
      if (!en || en.length < 2) return;
      try { row.insertAdjacentHTML('beforeend', btn(en, ruOf(row), 'wsr-in-line', cat)); n++; } catch (e) {}
    }

    // 1. строки-слова по классам
    var rows = root.querySelectorAll(ROW_SEL);
    for (var i = 0; i < rows.length; i++) tryRow(rows[i]);

    // 2. строки, найденные по кнопке озвучки (таблицы «Семьи слов», «Карта аффиксов» и т. п.)
    var says = root.querySelectorAll(SAY_SEL);
    for (var j = 0; j < says.length; j++) {
      var row = says[j].closest('tr, li, .t-ex, .tense-example, .ch-fam-item, .ch-syn-row, .ch-row') || says[j].parentElement;
      tryRow(row);
    }
    return n;
  }

  window.WordSrs = { btn: btn, add: add, known: known, decorate: decorate };
})();
