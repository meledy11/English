// ═══════════════════════════════════════════════════════════════════
// numbers-app.js — вкладка «🔢 Числа»
// ───────────────────────────────────────────────────────────────────
// • база 0–20 и десятки
// • сотни, тысячи, 100 000, миллион — как формируется
// • порядковые: первый, второй, третий…
// • живой переводчик чисел (0 … 999 999 999) и порядковых
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var root = null;
  var state = { section: 'all' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ipa(word) {
    try { return (window.IPA && IPA.get) ? (IPA.get(word) || '') : ''; } catch (e) { return ''; }
  }
  function say(text, label) {
    var t = String(text || '').replace(/'/g, "\\'");
    return '<button type="button" class="t-say-btn" onclick="event.stopPropagation();speakText(\'' + t + '\')" title="Прослушать">' + (label || '🔊') + '</button>';
  }

  /* ── 1. кардинальные числа ─────────────────────────────────────── */
  var UNITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var ORD_UNITS = ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth',
    'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth'];
  var ORD_TENS = ['', '', 'twentieth', 'thirtieth', 'fortieth', 'fiftieth', 'sixtieth', 'seventieth', 'eightieth', 'ninetieth'];

  var RU_UNITS = ['ноль', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять',
    'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать', 'девятнадцать', 'двадцать'];
  var RU_TENS = ['', '', 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'шестьдесят', 'семьдесят', 'восемьдесят', 'девяносто'];
  var RU_ORD = ['нулевой', 'первый', 'второй', 'третий', 'четвёртый', 'пятый', 'шестой', 'седьмой', 'восьмой', 'девятый', 'десятый',
    'одиннадцатый', 'двенадцатый', 'тринадцатый', 'четырнадцатый', 'пятнадцатый', 'шестнадцатый', 'семнадцатый', 'восемнадцатый', 'девятнадцатый'];

  function under100(n) {
    if (n < 20) return UNITS[n];
    var t = Math.floor(n / 10), u = n % 10;
    return u ? TENS[t] + '-' + UNITS[u] : TENS[t];
  }
  function under100Ru(n) {
    if (n < 20) return RU_UNITS[n];
    var t = Math.floor(n / 10), u = n % 10;
    return u ? RU_TENS[t] + ' ' + RU_UNITS[u] : RU_TENS[t];
  }
  function under1000(n) {
    var h = Math.floor(n / 100), r = n % 100;
    var out = '';
    if (h) out += UNITS[h] + ' hundred';
    if (r) out += (h ? ' and ' : '') + under100(r);
    return out;
  }
  function under1000Ru(n) {
    var h = Math.floor(n / 100), r = n % 100;
    var hund = ['', 'сто', 'двести', 'триста', 'четыреста', 'пятьсот', 'шестьсот', 'семьсот', 'восемьсот', 'девятьсот'];
    var out = h ? hund[h] : '';
    if (r) out += (out ? ' ' : '') + under100Ru(r);
    return out;
  }

  /** Число словами по-английски (0 … 999 999 999). */
  function numberToEnglish(n) {
    n = Math.floor(Math.abs(n));
    if (n === 0) return 'zero';
    var parts = [];
    var millions = Math.floor(n / 1000000);
    var thousands = Math.floor((n % 1000000) / 1000);
    var rest = n % 1000;
    if (millions) parts.push(under1000(millions) + ' million');
    if (thousands) parts.push(under1000(thousands) + ' thousand');
    if (rest) parts.push(under1000(rest));
    return parts.join(' ');
  }
  function numberToRussian(n) {
    n = Math.floor(Math.abs(n));
    if (n === 0) return 'ноль';
    var parts = [];
    var millions = Math.floor(n / 1000000);
    var thousands = Math.floor((n % 1000000) / 1000);
    var rest = n % 1000;
    function plural(num, one, few, many) {
      var m10 = num % 10, m100 = num % 100;
      if (m10 === 1 && m100 !== 11) return one;
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
      return many;
    }
    if (millions) parts.push(under1000Ru(millions) + ' ' + plural(millions, 'миллион', 'миллиона', 'миллионов'));
    if (thousands) parts.push(under1000Ru(thousands) + ' ' + plural(thousands, 'тысяча', 'тысячи', 'тысяч'));
    if (rest) parts.push(under1000Ru(rest));
    return parts.join(' ');
  }

  /** Порядковое числительное по-английски. */
  function numberToOrdinal(n) {
    n = Math.floor(Math.abs(n));
    if (n < 20) return ORD_UNITS[n];
    if (n < 100) {
      var t = Math.floor(n / 10), u = n % 10;
      return u ? TENS[t] + '-' + ORD_UNITS[u] : ORD_TENS[t];
    }
    if (n < 1000) {
      var h = Math.floor(n / 100), r = n % 100;
      var hw = UNITS[h] + ' hundredth';
      return r ? UNITS[h] + ' hundred and ' + numberToOrdinal(r) : hw;
    }
    if (n < 1000000) {
      var th = Math.floor(n / 1000), r2 = n % 1000;
      return r2 ? numberToEnglish(th) + ' thousand ' + numberToOrdinal(r2) : numberToEnglish(th) + ' thousandth';
    }
    var m = Math.floor(n / 1000000), r3 = n % 1000000;
    return r3 ? numberToEnglish(m) + ' million ' + numberToOrdinal(r3) : numberToEnglish(m) + ' millionth';
  }
  function numberToOrdinalRu(n) {
    n = Math.floor(Math.abs(n));
    if (n < 20) return RU_ORD[n];
    if (n < 100) {
      var t = Math.floor(n / 10), u = n % 10;
      var tRu = ['', '', 'двадцатый', 'тридцатый', 'сороковой', 'пятидесятый', 'шестидесятый', 'семидесятый', 'восьмидесятый', 'девяностый'];
      return u ? tRu[t].replace(/ый$|ой$/, 'о') + RU_ORD[u] : tRu[t];
    }
    return RU_ORD[0] ? numberToRussian(n) + ' (порядковое)' : '';
  }
  function ordinalSuffix(n) {
    var m100 = n % 100, m10 = n % 10;
    if (m100 >= 11 && m100 <= 13) return 'th';
    if (m10 === 1) return 'st';
    if (m10 === 2) return 'nd';
    if (m10 === 3) return 'rd';
    return 'th';
  }

  /* ── 2. содержимое разделов ────────────────────────────────────── */
  function numRow(en, ru, big) {
    var ip = ipa(en);
    return '<div class="num-row' + (big ? ' is-big' : '') + '">' +
      '<span class="num-word">' + esc(en) + '</span>' +
      (ip ? '<span class="num-ipa">[' + esc(ip) + ']</span>' : '') +
      '<span class="num-ru ru">' + esc(ru) + '</span>' +
      say(en, '🔈') + '</div>';
  }

  function secBase() {
    var html = '<h3 class="t-group-title">🔢 База: 0 – 20 <span class="count">21</span></h3>' +
      '<div class="t-note">📌 <b>С этого всё начинается.</b> Запомни 0–12 — дальше почти всё строится по модели <b>thirteen, fourteen…</b> (кроме eleven, twelve).</div>' +
      '<div class="num-card"><div class="num-rows">';
    for (var i = 0; i <= 20; i++) {
      html += numRow(UNITS[i], RU_UNITS[i], i % 10 === 0);
    }
    html += '</div></div>';
    return html;
  }

  function secTens() {
    var html = '<h3 class="t-group-title">🔟 Десятки: 20 – 100 <span class="count">8</span></h3>' +
      '<div class="t-note">✂️ <b>twenty-one, thirty-five</b> — десяток и единицу соединяем <b>дефисом</b>. Если единицы нет — просто <b>twenty</b>.</div>' +
      '<div class="num-card"><div class="num-rows">';
    for (var t = 2; t <= 9; t++) {
      html += numRow(TENS[t], RU_TENS[t], true);
    }
    html += numRow('one hundred', 'сто', true) + '</div></div>';
    html += '<div class="num-card num-examples"><div class="num-ex-title">🗣 Как звучит</div><div class="num-rows">' +
      numRow('twenty-one', 'двадцать один') +
      numRow('thirty-five', 'тридцать пять') +
      numRow('forty-seven', 'сорок семь') +
      numRow('ninety-nine', 'девяносто девять') + '</div></div>';
    return html;
  }

  function secHundreds() {
    var html = '<h3 class="t-group-title">💯 Сотни <span class="count">9</span></h3>' +
      '<div class="t-note">💯 <b>100 = one hundred</b> (или просто <b>a hundred</b>). Дальше: <b>two hundred, three hundred…</b> — без -s, даже если их много: <i>five hundred people</i>.</div>' +
      '<div class="num-card"><div class="num-rows">';
    html += numRow('one hundred', 'сто', true);
    for (var h = 2; h <= 9; h++) {
      html += numRow(UNITS[h] + ' hundred', ['', '', 'двести', 'триста', 'четыреста', 'пятьсот', 'шестьсот', 'семьсот', 'восемьсот', 'девятьсот'][h], false);
    }
    html += '</div></div>';
    html += '<div class="num-card num-examples"><div class="num-ex-title">🧩 Сотни с остатком (через <b>and</b>)</div><div class="num-rows">' +
      numRow('one hundred and one', 'сто один') +
      numRow('one hundred and thirty-five', 'сто тридцать пять') +
      numRow('two hundred and fifty', 'двести пятьдесят') +
      numRow('nine hundred and ninety-nine', 'девятьсот девяносто девять') + '</div></div>';
    return html;
  }

  function secThousands() {
    var html = '<h3 class="t-group-title">🏔️ Тысячи, 100 000 и миллион <span class="count">5</span></h3>' +
      '<div class="t-note">🏔️ После слова <b>thousand</b> и <b>million</b> в английском <b>запятая не нужна</b>, а <b>hundred/thousand/million не получают -s</b>: ' +
      '<i>ten thousand</i>, <i>one hundred thousand</i>, <i>two million</i>. Разряды разделяем пробелом или запятой при письме: <b>100,000</b>.</div>' +
      '<div class="num-card"><div class="num-rows">' +
      numRow('one thousand', 'тысяча', true) +
      numRow('ten thousand', 'десять тысяч') +
      numRow('one hundred thousand', 'сто тысяч', true) +
      numRow('one million', 'миллион', true) +
      numRow('one billion', 'миллиард', true) +
      '</div></div>';
    html += '<div class="num-card num-examples"><div class="num-ex-title">🔍 Читаем большое число</div><div class="num-rows">' +
      numRow('twelve thousand three hundred and forty-five', '12 345 — двенадцать тысяч триста сорок пять') +
      numRow('one hundred thousand', '100 000') +
      numRow('seven hundred and eighty-nine thousand', '789 000') +
      numRow('one million two hundred thousand', '1 200 000') +
      '</div></div>';
    html += '<div class="num-card num-tip"><b>Порядок чтения:</b> делим число на тройки справа налево → ' +
      '<code>100 000</code> → <span>100</span> + <span>thousand</span> → <b>one hundred thousand</b>.</div>';
    return html;
  }

  function secOrdinals() {
    var html = '<h3 class="t-group-title">🥇 Порядковые: первый, второй, третий <span class="count">12</span></h3>' +
      '<div class="t-note">🥇 Порядковые отвечают на «который по счёту»: <b>the first day</b> — первый день. ' +
      'К большинству добавляем <b>-th</b>, но 1 → first, 2 → second, 3 → third, а ещё меняются <b>fifth</b> (five), <b>eighth</b> (eight, без t), <b>ninth</b> (nine, без e), <b>twelfth</b> (twelve).</div>' +
      '<div class="num-card"><div class="num-rows">';
    for (var i = 1; i <= 12; i++) {
      html += numRow(i + ordinalSuffix(i) + ' · ' + ORD_UNITS[i], RU_ORD[i], i <= 3);
    }
    html += '</div></div>';
    html += '<div class="num-card num-examples"><div class="num-ex-title">🔁 Дальше по правилу</div><div class="num-rows">' +
      numRow('13th · thirteenth', 'тринадцатый') +
      numRow('20th · twentieth', 'двадцатый') +
      numRow('21st · twenty-first', 'двадцать первый') +
      numRow('32nd · thirty-second', 'тридцать второй') +
      numRow('100th · hundredth', 'сотый') +
      numRow('1000th · thousandth', 'тысячный') +
      numRow('1000000th · millionth', 'миллионный') +
      '</div></div>';
    html += '<div class="num-card num-tip"><b>Тонкость:</b> в составном порядковом меняется только последнее слово — ' +
      '<code>21st</code> = <b>twenty-first</b> (не «twentieth-first»), <code>35th</code> = <b>thirty-fifth</b>.</div>';
    return html;
  }

  function secRules() {
    return '<h3 class="t-group-title">📏 Правила одной карточкой <span class="count">6</span></h3>' +
      '<div class="num-card num-rules">' +
      '<div class="num-rule"><b>1–12</b><span>учить наизусть: one, two … twelve</span></div>' +
      '<div class="num-rule"><b>13–19</b><span>-teen: thirteen, fourteen, fifteen…</span></div>' +
      '<div class="num-rule"><b>20–90</b><span>-ty: twenty, thirty, forty, fifty…</span></div>' +
      '<div class="num-rule"><b>21</b><span>twenty-one — через дефис</span></div>' +
      '<div class="num-rule"><b>100+</b><span>one hundred and five (and перед остатком)</span></div>' +
      '<div class="num-rule"><b>1000+</b><span>two thousand, one hundred thousand, one million — без -s</span></div>' +
      '</div>';
  }

  function secConverter() {
    return '<h3 class="t-group-title">🔄 Переводчик чисел <span class="count">до 999 999 999</span></h3>' +
      '<div class="num-card num-conv">' +
      '<label class="num-conv-label" for="numInput">Введи число — покажу, как оно звучит</label>' +
      '<input id="numInput" class="num-conv-input" type="number" inputmode="numeric" min="0" max="999999999" placeholder="например, 100000" value="100000">' +
      '<div class="num-conv-actions">' +
      '<button type="button" class="tool-btn" id="numSayBtn">🔊 Прослушать</button>' +
      '<button type="button" class="tool-btn ghost" id="numOrdBtn">🥇 Порядковое</button>' +
      '</div>' +
      '<div class="num-conv-out" id="numOut"></div>' +
      '</div>';
  }

  var SECTIONS = [
    { id: 'base', emoji: '🔢', title: 'База 0–20', render: secBase },
    { id: 'tens', emoji: '🔟', title: 'Десятки', render: secTens },
    { id: 'hundreds', emoji: '💯', title: 'Сотни', render: secHundreds },
    { id: 'thousands', emoji: '🏔️', title: '100 000 и миллион', render: secThousands },
    { id: 'ordinals', emoji: '🥇', title: 'Порядковые', render: secOrdinals },
    { id: 'rules', emoji: '📏', title: 'Правила', render: secRules }
  ];

  function toolbar() {
    var html = '<div class="ch-hero">' +
      '<div class="ch-hero-emoji">🔢</div>' +
      '<div class="ch-hero-txt"><h2>Числа</h2>' +
      '<p>От нуля до миллиона: как формируются числа, как читать 100 000 и как сказать «первый», «второй», «двадцать первый».</p></div></div>';
    html += '<div class="filters ch-filters">';
    html += '<button type="button" class="filter-btn ' + (state.section === 'all' ? 'active' : '') + '" data-num-sec="all">📚 Все</button>';
    SECTIONS.forEach(function (s) {
      html += '<button type="button" class="filter-btn ' + (state.section === s.id ? 'active' : '') + '" data-num-sec="' + s.id + '">' + s.emoji + ' ' + s.title + '</button>';
    });
    html += '</div>';
    return html;
  }

  function updateConverter() {
    var inp = document.getElementById('numInput');
    var out = document.getElementById('numOut');
    if (!inp || !out) return;
    var raw = String(inp.value || '').replace(/[^0-9]/g, '');
    if (!raw) { out.innerHTML = '<div class="num-conv-hint">Введи число — покажу словами 👆</div>'; return; }
    var n = Math.min(parseInt(raw, 10) || 0, 999999999);
    var en = numberToEnglish(n);
    var ord = numberToOrdinal(n);
    var ru = numberToRussian(n);
    var ip = ipa(en);
    var withSpaces = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    out.innerHTML = '<div class="num-conv-num">' + withSpaces + '</div>' +
      '<div class="num-conv-main">' + esc(en) + '</div>' +
      (ip ? '<div class="num-conv-ipa">[' + esc(ip) + ']</div>' : '') +
      '<div class="num-conv-ru ru">' + esc(ru) + '</div>' +
      '<div class="num-conv-ord">🥇 ' + esc(ord) + ' · ' + n + ordinalSuffix(n) + '</div>';
    out.setAttribute('data-say', en);
    out.setAttribute('data-ord', ord);
  }

  function render() {
    root = document.getElementById('numbersRoot');
    if (!root) return;
    var html = toolbar();
    if (state.section === 'all') {
      SECTIONS.forEach(function (s) { html += s.render(); });
    } else {
      var found = SECTIONS.find(function (s) { return s.id === state.section; });
      if (found) html += found.render();
    }
    html += secConverter();
    root.innerHTML = html;

    root.querySelectorAll('[data-num-sec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.section = btn.getAttribute('data-num-sec');
        render();
        var t = root.getBoundingClientRect().top + window.pageYOffset - 70;
        window.scrollTo({ top: Math.max(t, 0), behavior: 'smooth' });
      });
    });

    var inp = document.getElementById('numInput');
    if (inp) {
      inp.addEventListener('input', updateConverter);
      updateConverter();
      var sayBtn = document.getElementById('numSayBtn');
      if (sayBtn) sayBtn.addEventListener('click', function () {
        var out = document.getElementById('numOut');
        if (out && out.getAttribute('data-say') && window.speakText) speakText(out.getAttribute('data-say'));
      });
      var ordBtn = document.getElementById('numOrdBtn');
      if (ordBtn) ordBtn.addEventListener('click', function () {
        var out = document.getElementById('numOut');
        if (out && out.getAttribute('data-ord') && window.speakText) speakText(out.getAttribute('data-ord'));
      });
    }
  }

  window.Numbers = {
    render: render,
    toEnglish: numberToEnglish,
    toOrdinal: numberToOrdinal,
    toRussian: numberToRussian
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { if (location.hash === '#tab20') render(); });
  } else if (location.hash === '#tab20') {
    render();
  }
})();
