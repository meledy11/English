/* ═══════════════════════════════════════════════════════════════════
   tables-app.js — вкладка «🗂 Мои таблицы»
   ───────────────────────────────────────────────────────────────────
   Всё про таблицы/плакаты в одном месте, отдельно от «📖 Рассказов»:
     • каталог карточек по группам (пастельные карточки, как на макете);
     • экран таблицы: «📖 Таблица» + «✏️ Тренировка» + переключатели
       «🙈 Скрыть перевод», «[ə] Транскрипция», «📷 Мой скрин»;
     • разные виды рендера: две колонки, карточки с картинками,
       карточки фразовых глаголов, пончики частотности, бумажная таблица
       100 Fixed Prepositions, блоки DO/DOES/DID, разделы словаря;
     • тренировка: вставь слово / EN→RU / RU→EN / вперемешку,
       10–20–50–все, случайно или по порядку, «сначала ошибки».
   Данные берутся из уже загруженных файлов: POSTER_CARDS (posters-data.js +
   tables3-data.js), FIXED_PREPS / PHRASES50 / CONJ_POSTERS (tables-data.js),
   PHRASAL100 / DAYS_DATA / RESTAURANT_GROUPS / VOCAB_POSTERS /
   SYNONYM_POSTERS (tables2-data.js). Ничего не дублируется.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ────────────────────────── мелкие помощники ────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function ipa(text) {
    try { return window.IPA ? (IPA.get(text) || '') : ''; } catch (e) { return ''; }
  }
  function ipaTag(text, cls) {
    var v = ipa(text);
    return v ? '<span class="t-ipa ' + (cls || '') + '">[' + esc(v) + ']</span>' : '';
  }
  function speak(text) {
    try {
      if (window.ENAudio && ENAudio.speak) ENAudio.speak(text);
      else if (window.speakText) speakText(text);
    } catch (e) {}
  }
  function sayBtn(text, label) {
    return '<button type="button" class="t-say-btn" data-t-action="speak" data-text="' + esc(text) +
      '" title="Прослушать" aria-label="Прослушать: ' + esc(text) + '">' + (label || '🔊') + '</button>';
  }
  function pick(arr, n) {
    var copy = arr.slice(), out = [];
    while (copy.length && out.length < n) out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    return out;
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function store(key, val) {
    try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) { return null; }
  }
  function highlightWord(sentence, word) {
    var safe = esc(sentence);
    var w = String(word || '').trim();
    if (!w) return safe;
    var escW = esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      var re = new RegExp(escW, 'i');
      if (re.test(safe)) return safe.replace(re, function (m) { return '<u>' + m + '</u>'; });
    } catch (e) {}
    var first = w.split(/\s+/)[0];
    if (first && first.length > 2) {
      try {
        var re2 = new RegExp('\\b' + esc(first).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
        if (re2.test(safe)) return safe.replace(re2, function (m) { return '<u>' + m + '</u>'; });
      } catch (e) {}
    }
    return safe;
  }

  /* ────────────────────────── SVG-иллюстрации ─────────────────────── */
  var INK = '#3a2817';
  function arrow(x1, y1, x2, y2, color, w) {
    color = color || '#e0202c'; w = w || 4.5;
    var a = Math.atan2(y2 - y1, x2 - x1), L = 12;
    var bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
    var p1 = x2 + ',' + y2;
    var p2 = (bx + L * 0.62 * Math.sin(a)) + ',' + (by - L * 0.62 * Math.cos(a));
    var p3 = (bx - L * 0.62 * Math.sin(a)) + ',' + (by + L * 0.62 * Math.cos(a));
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + bx + '" y2="' + by + '" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round"/>' +
      '<polygon points="' + p1 + ' ' + p2 + ' ' + p3 + '" fill="' + color + '"/>';
  }
  function dotLine(x1, y1, x2, y2, color) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (color || '#8b7a63') +
      '" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7"/>';
  }
  var P = {
    ball: function (x, y, r) { r = r || 12; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#e33434" stroke="#a81f1f" stroke-width="2.5"/>'; },
    ballPale: function (x, y, r) { r = r || 12; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#7b8cff" stroke="#4a5bd0" stroke-width="2.5"/>'; },
    ballGreen: function (x, y, r) { r = r || 12; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#39b54a" stroke="#227a2e" stroke-width="2.5"/>'; },
    ballYellow: function (x, y, r) { r = r || 12; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#f7c948" stroke="#c99b13" stroke-width="2.5"/>'; },
    box: function (x, y, w, h) {
      w = w || 66; h = h || 46;
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="#e8b96a" stroke="#a97d3f" stroke-width="3"/>' +
        '<line x1="' + x + '" y1="' + (y + h * 0.32) + '" x2="' + (x + w) + '" y2="' + (y + h * 0.32) + '" stroke="#c99350" stroke-width="2"/>';
    },
    openBox: function (x, y, w, h) {
      w = w || 74; h = h || 44;
      return '<polygon points="' + (x + w * 0.12) + ',' + y + ' ' + (x + w * 0.3) + ',' + (y - 16) + ' ' + (x + w * 0.36) + ',' + (y - 16) + ' ' + (x + w * 0.22) + ',' + y + '" fill="#f0c780" stroke="#a97d3f" stroke-width="2.5"/>' +
        '<polygon points="' + (x + w * 0.88) + ',' + y + ' ' + (x + w * 0.7) + ',' + (y - 16) + ' ' + (x + w * 0.64) + ',' + (y - 16) + ' ' + (x + w * 0.78) + ',' + y + '" fill="#f0c780" stroke="#a97d3f" stroke-width="2.5"/>' +
        '<path d="M' + x + ' ' + y + ' L' + (x + w) + ' ' + y + ' L' + (x + w * 0.92) + ' ' + (y + h) + ' L' + (x + w * 0.08) + ' ' + (y + h) + ' Z" fill="#e8b96a" stroke="#a97d3f" stroke-width="3"/>';
    },
    table: function (cx, cy, w) {
      w = w || 104;
      var x = cx - w / 2;
      return '<rect x="' + x + '" y="' + cy + '" width="' + w + '" height="12" rx="3" fill="#c98b4b" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<rect x="' + (x + 10) + '" y="' + (cy + 12) + '" width="9" height="34" fill="#b1743a" stroke="#8d5a24" stroke-width="2"/>' +
        '<rect x="' + (x + w - 19) + '" y="' + (cy + 12) + '" width="9" height="34" fill="#b1743a" stroke="#8d5a24" stroke-width="2"/>';
    },
    tree: function (x, y, s) {
      s = s || 1;
      return '<rect x="' + (x - 6 * s) + '" y="' + (y + 6 * s) + '" width="' + 12 * s + '" height="' + 26 * s + '" fill="#a9743f" stroke="#7d5327" stroke-width="2"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + 27 * s + '" fill="#57b95c" stroke="#2f7f38" stroke-width="2.5"/>' +
        '<circle cx="' + (x - 18 * s) + '" cy="' + (y + 9 * s) + '" r="' + 15 * s + '" fill="#6ecb72" stroke="#2f7f38" stroke-width="2"/>' +
        '<circle cx="' + (x + 18 * s) + '" cy="' + (y + 9 * s) + '" r="' + 15 * s + '" fill="#6ecb72" stroke="#2f7f38" stroke-width="2"/>';
    },
    person: function (x, y, color) {
      color = color || '#d62828';
      return '<circle cx="' + x + '" cy="' + (y - 22) + '" r="9" fill="#f7d9b6" stroke="' + color + '" stroke-width="3"/>' +
        '<line x1="' + x + '" y1="' + (y - 13) + '" x2="' + x + '" y2="' + (y + 16) + '" stroke="' + color + '" stroke-width="5" stroke-linecap="round"/>' +
        '<line x1="' + x + '" y1="' + (y - 4) + '" x2="' + (x - 15) + '" y2="' + (y + 6) + '" stroke="' + color + '" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="' + x + '" y1="' + (y - 4) + '" x2="' + (x + 15) + '" y2="' + (y + 6) + '" stroke="' + color + '" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="' + x + '" y1="' + (y + 16) + '" x2="' + (x - 12) + '" y2="' + (y + 36) + '" stroke="' + color + '" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="' + x + '" y1="' + (y + 16) + '" x2="' + (x + 12) + '" y2="' + (y + 36) + '" stroke="' + color + '" stroke-width="4" stroke-linecap="round"/>';
    },
    house: function (x, y, w, h) {
      w = w || 60; h = h || 46;
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#fff5e0" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<polygon points="' + (x - 8) + ',' + y + ' ' + (x + w / 2) + ',' + (y - 26) + ' ' + (x + w + 8) + ',' + y + '" fill="#e04a3a" stroke="#a8261a" stroke-width="2.5"/>' +
        '<rect x="' + (x + w / 2 - 9) + '" y="' + (y + h - 26) + '" width="18" height="26" fill="#3f7fbf" stroke="#28597f" stroke-width="2"/>' +
        '<rect x="' + (x + 8) + '" y="' + (y + 9) + '" width="14" height="13" fill="#ffe9a8" stroke="#8d5a24" stroke-width="2"/>';
    },
    school: function (x, y, w, h) {
      w = w || 66; h = h || 48;
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#ffe9a8" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<polygon points="' + (x - 6) + ',' + y + ' ' + (x + w / 2) + ',' + (y - 20) + ' ' + (x + w + 6) + ',' + y + '" fill="#e07a3a" stroke="#a8541a" stroke-width="2.5"/>' +
        '<rect x="' + (x + w / 2 - 10) + '" y="' + (y + h - 24) + '" width="20" height="24" fill="#7fb3e0" stroke="#28597f" stroke-width="2"/>' +
        '<text x="' + (x + w / 2) + '" y="' + (y + 15) + '" font-size="9" font-family="Arial" font-weight="bold" text-anchor="middle" fill="#6d4c2f">SCHOOL</text>';
    },
    city: function (x, y) {
      return '<rect x="' + x + '" y="' + (y + 18) + '" width="30" height="52" fill="#cfe2f5" stroke="#28597f" stroke-width="2"/>' +
        '<rect x="' + (x + 34) + '" y="' + (y + 4) + '" width="26" height="66" fill="#e3eef9" stroke="#28597f" stroke-width="2"/>' +
        '<rect x="' + (x + 64) + '" y="' + (y + 28) + '" width="22" height="42" fill="#cfe2f5" stroke="#28597f" stroke-width="2"/>' +
        '<text x="' + (x + 45) + '" y="' + (y + 96) + '" font-size="9" font-family="Arial" text-anchor="middle" fill="#28597f">CITY</text>';
    },
    hospital: function (x, y) {
      return '<rect x="' + x + '" y="' + y + '" width="54" height="52" fill="#eaf4ff" stroke="#28597f" stroke-width="2.5"/>' +
        '<rect x="' + (x + 21) + '" y="' + (y + 8) + '" width="12" height="32" fill="#e0202c"/>' +
        '<rect x="' + (x + 12) + '" y="' + (y + 17) + '" width="30" height="12" fill="#e0202c"/>' +
        '<text x="' + (x + 27) + '" y="' + (y + 62) + '" font-size="8" font-family="Arial" text-anchor="middle" fill="#28597f">HOSP.</text>';
    },
    door: function (x, y, w, h) {
      w = w || 54; h = h || 84;
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#8a5a2b" stroke="#4d2f13" stroke-width="3" rx="2"/>' +
        '<rect x="' + (x + 8) + '" y="' + (y + 10) + '" width="' + (w - 16) + '" height="' + (h - 34) + '" fill="#a6713a" stroke="#4d2f13" stroke-width="2"/>' +
        '<circle cx="' + (x + w - 11) + '" cy="' + (y + h / 2) + '" r="3.5" fill="#ffd84d" stroke="#a8862a" stroke-width="1.5"/>';
    },
    roadV: function (x, y, w, h) {
      w = w || 46; h = h || 120;
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#9aa0a6"/>' +
        '<line x1="' + (x + w / 2) + '" y1="' + (y + 4) + '" x2="' + (x + w / 2) + '" y2="' + (y + h - 4) + '" stroke="#fff" stroke-width="3" stroke-dasharray="12 10"/>';
    },
    roadH: function (x, y, w, h) {
      w = w || 200; h = h || 46;
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#9aa0a6"/>' +
        '<line x1="' + (x + 4) + '" y1="' + (y + h / 2) + '" x2="' + (x + w - 4) + '" y2="' + (y + h / 2) + '" stroke="#fff" stroke-width="3" stroke-dasharray="12 10"/>';
    },
    crosswalk: function (x, y) {
      var s = '';
      for (var i = 0; i < 5; i++) s += '<rect x="' + (x + i * 14) + '" y="' + y + '" width="9" height="40" fill="#fff"/>';
      return s;
    },
    trafficLight: function (x, y) {
      return '<rect x="' + x + '" y="' + y + '" width="18" height="42" rx="4" fill="#2f3a45" stroke="#1b232b" stroke-width="2"/>' +
        '<circle cx="' + (x + 9) + '" cy="' + (y + 10) + '" r="5" fill="#e0202c"/>' +
        '<circle cx="' + (x + 9) + '" cy="' + (y + 21) + '" r="5" fill="#f7c948"/>' +
        '<circle cx="' + (x + 9) + '" cy="' + (y + 32) + '" r="5" fill="#39b54a"/>';
    },
    book: function (x, y) {
      return '<rect x="' + x + '" y="' + y + '" width="96" height="20" rx="5" fill="#2f7fd6" stroke="#1b4f8f" stroke-width="2.5"/>' +
        '<rect x="' + (x + 6) + '" y="' + (y + 4) + '" width="84" height="4" rx="2" fill="#a9cdf5"/>';
    },
    tunnel: function (cx, cy) {
      return '<path d="M' + (cx - 46) + ' ' + (cy + 46) + ' L' + (cx - 46) + ' ' + (cy - 6) + ' A46 46 0 0 1 ' + (cx + 46) + ' ' + (cy - 6) + ' L' + (cx + 46) + ' ' + (cy + 46) + ' Z" fill="#8e98a3" stroke="#5b6670" stroke-width="3"/>' +
        '<path d="M' + (cx - 26) + ' ' + (cy + 46) + ' L' + (cx - 26) + ' ' + (cy - 4) + ' A26 26 0 0 1 ' + (cx + 26) + ' ' + (cy - 4) + ' L' + (cx + 26) + ' ' + (cy + 46) + ' Z" fill="#2f3a45"/>';
    },
    window: function (x, y) {
      return '<rect x="' + x + '" y="' + y + '" width="86" height="70" fill="#dceafc" stroke="#8d5a24" stroke-width="3"/>' +
        '<line x1="' + (x + 43) + '" y1="' + y + '" x2="' + (x + 43) + '" y2="' + (y + 70) + '" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<line x1="' + x + '" y1="' + (y + 35) + '" x2="' + (x + 86) + '" y2="' + (y + 35) + '" stroke="#8d5a24" stroke-width="2.5"/>';
    }
  };

  function svg(inner) {
    return '<svg viewBox="0 0 220 130" role="img" aria-hidden="true">' + inner + '</svg>';
  }

  /* Готовые сценки: ключ → разметка */
  var SCENES = {
    on: function () { return svg(P.table(110, 78) + P.ball(110, 64)); },
    under: function () { return svg(P.table(110, 52) + P.ball(110, 106)); },
    at: function () { return svg(P.table(122, 70, 96) + P.ball(50, 96)); },
    over: function () { return svg(dotLine(110, 40, 110, 74) + P.table(110, 80) + P.ball(110, 28)); },
    in: function () { return svg(P.openBox(74, 62) + P.ball(111, 84, 11)); },
    inside: function () { return svg(P.openBox(74, 62) + P.ball(111, 84, 11)); },
    into: function () { return svg('<path d="M40 46 Q74 18 104 52" fill="none" stroke="#e0202c" stroke-width="4.5" stroke-linecap="round"/>' +
      '<polygon points="106,58 96,42 112,42" fill="#e0202c"/>' + P.openBox(104, 58) + P.ball(44, 50, 11)); },
    between: function () { return svg(P.box(24, 62, 62, 46) + P.box(136, 62, 62, 46) + P.ball(111, 92, 12)); },
    among: function () { return svg(P.ballPale(64, 44) + P.ballGreen(130, 40) + P.ballYellow(76, 92) + P.ball(140, 92) + P.ballPale(104, 66, 10)); },
    around: function () { return svg(P.tree(110, 56) + '<path d="M58 96 A52 44 0 0 1 162 96" fill="none" stroke="#e0202c" stroke-width="4.5" stroke-linecap="round"/>' +
      '<polygon points="58,96 68,82 46,84" fill="#e0202c"/><polygon points="162,96 152,82 174,84" fill="#e0202c"/>'); },
    upon: function () { return svg(P.book(62, 96) + P.ball(110, 38) + arrow(110, 56, 110, 88)); },
    towards: function () { return svg(P.person(52, 74) + arrow(76, 74, 146, 74) + P.hospital(150, 42)); },
    through: function () { return svg(P.tunnel(110, 62) + arrow(110, 104, 110, 52)); },
    along: function () { return svg(P.roadV(88, 8, 44, 116) + P.tree(48, 46, 0.72) + P.tree(174, 62, 0.72) + arrow(110, 104, 110, 26)); },
    across: function () { return svg(P.roadH(10, 46) + P.crosswalk(80, 49) + P.person(108, 62, '#2f7fd6') + arrow(126, 68, 196, 68)); },
    fromto: function () { return svg(P.house(18, 62, 54, 42) + arrow(84, 84, 138, 84) + P.school(142, 60)); },
    before: function () { return svg(P.ball(56, 82) + P.box(96, 62, 76, 46)); },
    behind: function () { return svg(P.ball(150, 82, 13) + P.box(84, 60, 78, 48)); },
    below: function () { return svg(P.box(76, 34, 72, 48) + dotLine(112, 88, 112, 100) + P.ball(112, 112)); },
    near: function () { return svg(P.tree(140, 62) + P.ball(58, 92)); },
    away: function () { return svg(P.house(20, 62, 54, 42) + P.person(96, 74) + arrow(120, 80, 196, 80)); },
    awayfrom: function () { return svg(P.person(54, 74) + arrow(78, 74, 22, 74) + P.city(120, 30)); },
    outof: function () { return svg(P.door(94, 26) + P.person(178, 76) + arrow(140, 76, 84, 76)); },
    intobuilding: function () { return svg(P.door(96, 26) + P.person(44, 76) + arrow(66, 76, 138, 76)); },
    straight: function () { return svg(P.house(20, 66, 46, 36) + P.roadV(100, 6, 42, 118) + P.house(166, 66, 46, 36) + arrow(121, 108, 121, 24)); },
    turnleft: function () { return svg(P.roadH(12, 46, 196, 42) + P.roadV(88, 8, 44, 118) +
      '<path d="M110 108 L110 66 Q110 52 92 52 L46 52" fill="none" stroke="#e0202c" stroke-width="4.5" stroke-linecap="round"/>' +
      '<polygon points="38,52 54,44 54,60" fill="#e0202c"/>'); },
    turnright: function () { return svg(P.roadH(12, 46, 196, 42) + P.roadV(88, 8, 44, 118) +
      '<path d="M110 108 L110 66 Q110 52 128 52 L176 52" fill="none" stroke="#e0202c" stroke-width="4.5" stroke-linecap="round"/>' +
      '<polygon points="184,52 168,44 168,60" fill="#e0202c"/>'); },
    crossstreet: function () { return svg(P.roadH(8, 44, 178, 44) + P.crosswalk(58, 47) + P.person(96, 62, '#d62828') + P.trafficLight(190, 30)); },
    past: function () { return svg(P.box(120, 54, 62, 44) + P.person(52, 74) + arrow(76, 74, 108, 74)); },
    nextto: function () { return svg(P.ball(58, 88) + P.box(88, 62, 76, 46)); },
    opposite: function () { return svg(P.house(18, 62, 52, 40) + P.house(148, 62, 52, 40) + arrow(78, 82, 142, 82)); },
    corner: function () { return svg(P.roadH(8, 52, 130, 40) + P.roadV(96, 8, 40, 116) + P.ball(160, 76)); },
    frontof: function () { return svg(P.box(120, 56, 66, 46) + P.person(82, 78)); },
    window: function () { return svg(P.window(66, 20) + arrow(52, 96, 92, 60)); },
    atdoor: function () { return svg(P.door(94, 26) + P.person(56, 76)); },
    toschool: function () { return svg(P.person(40, 74) + arrow(64, 74, 112, 74) + P.school(116, 56)); },
    talk: function () { return svg(P.person(60, 78) + P.person(154, 78, '#2f7fd6') +
      '<circle cx="110" cy="40" r="22" fill="#fff" stroke="#8d5a24" stroke-width="2.5"/>' +
      '<text x="110" y="47" font-size="18" text-anchor="middle" fill="#8d5a24">?</text>'); },
    bus: function () { return svg('<rect x="46" y="36" width="128" height="58" rx="12" fill="#f7c948" stroke="#a8862a" stroke-width="3"/>' +
      '<rect x="58" y="46" width="30" height="22" fill="#cfe2f5" stroke="#28597f" stroke-width="2"/>' +
      '<rect x="96" y="46" width="30" height="22" fill="#cfe2f5" stroke="#28597f" stroke-width="2"/>' +
      '<rect x="134" y="46" width="30" height="22" fill="#cfe2f5" stroke="#28597f" stroke-width="2"/>' +
      '<circle cx="76" cy="100" r="11" fill="#2f3a45"/><circle cx="146" cy="100" r="11" fill="#2f3a45"/>'); },
    gift: function () { return svg('<rect x="62" y="52" width="96" height="62" rx="6" fill="#f2758f" stroke="#b5354f" stroke-width="3"/>' +
      '<rect x="100" y="52" width="20" height="62" fill="#ffd84d" stroke="#b5354f" stroke-width="2"/>' +
      '<rect x="52" y="40" width="116" height="20" rx="4" fill="#f7a4b6" stroke="#b5354f" stroke-width="3"/>' +
      '<circle cx="110" cy="34" r="12" fill="#ffd84d" stroke="#b5354f" stroke-width="2"/>'); },
    cup: function () { return svg('<path d="M68 52 L146 52 L138 100 Q107 112 76 100 Z" fill="#fff" stroke="#8d5a24" stroke-width="3"/>' +
      '<ellipse cx="107" cy="52" rx="39" ry="10" fill="#c98b4b" stroke="#8d5a24" stroke-width="3"/>' +
      '<circle cx="134" cy="66" r="10" fill="#f7c948" stroke="#a8862a" stroke-width="2"/>' +
      '<ellipse cx="107" cy="112" rx="42" ry="6" fill="#e8dcc4"/>'); },
    letter: function () { return svg('<rect x="52" y="40" width="116" height="74" rx="6" fill="#fff8e5" stroke="#a97d3f" stroke-width="3"/>' +
      '<path d="M52 44 L110 84 L168 44" fill="none" stroke="#a97d3f" stroke-width="3"/>' +
      '<circle cx="110" cy="84" r="9" fill="#e0202c" opacity=".85"/>'); },
    key: function () { return svg('<circle cx="86" cy="62" r="22" fill="none" stroke="#c9a227" stroke-width="7"/>' +
      '<line x1="106" y1="76" x2="160" y2="106" stroke="#c9a227" stroke-width="7" stroke-linecap="round"/>' +
      '<line x1="146" y1="106" x2="158" y2="92" stroke="#c9a227" stroke-width="6" stroke-linecap="round"/>'); },
    clock: function () { return svg('<circle cx="110" cy="66" r="44" fill="#fff" stroke="#28597f" stroke-width="4"/>' +
      '<line x1="110" y1="66" x2="110" y2="38" stroke="#28597f" stroke-width="4" stroke-linecap="round"/>' +
      '<line x1="110" y1="66" x2="132" y2="78" stroke="#28597f" stroke-width="4" stroke-linecap="round"/>'); },
    river: function () { return svg('<path d="M8 96 Q60 66 110 96 T212 96" fill="none" stroke="#5aa9e6" stroke-width="14" stroke-linecap="round"/>' +
      '<rect x="66" y="30" width="40" height="30" fill="#ffe9a8" stroke="#8d5a24" stroke-width="2"/>' +
      '<rect x="126" y="26" width="34" height="26" fill="#ffe9a8" stroke="#8d5a24" stroke-width="2"/>'); },
    bridge: function () { return svg('<path d="M8 92 L212 92" stroke="#5aa9e6" stroke-width="16"/>' +
      '<path d="M20 92 Q110 30 200 92" fill="none" stroke="#8d5a24" stroke-width="6"/>' +
      '<line x1="20" y1="92" x2="200" y2="92" stroke="#8d5a24" stroke-width="7"/>'); },
    tower: function () { return svg('<polygon points="110,22 132,60 128,104 92,104 88,60" fill="#cfe2f5" stroke="#28597f" stroke-width="2.5"/>' +
      '<line x1="110" y1="22" x2="110" y2="104" stroke="#28597f" stroke-width="2"/>' +
      '<line x1="92" y1="70" x2="128" y2="70" stroke="#28597f" stroke-width="2"/>'); },
    phone: function () { return svg('<rect x="72" y="22" width="76" height="96" rx="12" fill="#2f3a45"/>' +
      '<rect x="80" y="34" width="60" height="66" rx="6" fill="#cfe2f5"/>' +
      '<circle cx="110" cy="108" r="5" fill="#cfe2f5"/>'); },
    students: function () { return svg(P.person(62, 76) + P.person(104, 70, '#2f7fd6') + P.person(146, 76, '#39b54a')); },
  };

  /* Какая сценка для какой фразы (точное совпадение или по ключевому слову) */
  var SCENE_MAP = {
    'in': 'in', 'on': 'on', 'at': 'atdoor', 'to': 'toschool', 'for': 'gift', 'with': 'cup',
    'about': 'talk', 'by': 'bus', 'from': 'letter', 'of': 'tower', 'under': 'under',
    'over': 'over', 'between': 'between', 'among': 'among', 'through': 'through',
    'during': 'clock', 'before': 'before', 'after': 'clock', 'without': 'key',
    'within': 'clock', 'beyond': 'river', 'across': 'across', 'around': 'around',
    'behind': 'behind', 'beside': 'nextto', 'below': 'below', 'near': 'near',
    'inside': 'inside', 'into': 'into', 'upon': 'upon', 'towards': 'towards',
    'along': 'along', 'out of': 'outof', 'away': 'away', 'away from': 'awayfrom',
    'from … to': 'fromto', 'from ... to': 'fromto', 'next to': 'nextto',
    'opposite': 'opposite', 'opposite (across from)': 'opposite',
    'in front of': 'frontof', 'go past': 'past', 'go straight ahead': 'straight',
    'turn left': 'turnleft', 'turn right': 'turnright', 'cross the street': 'crossstreet',
    'at the corner': 'corner', 'around the corner': 'corner', 'on the left': 'turnleft',
    'on the right': 'turnright', 'at the end of the street': 'straight',
    'in the morning': 'clock', 'at night': 'clock', 'on monday': 'clock',
    'in january': 'clock', 'on the phone': 'phone',
    'behind (2)': 'behind'
  };

  /* Если сценки нет — показываем эмодзи-картинку */
  var EMOJI_MAP = {
    'for': '🎁', 'with': '🍵', 'about': '💬', 'by': '🚌', 'from': '✉️', 'of': '🗼', 'to': '🏫',
    'during': '⏰', 'without': '🔑', 'within': '⏳', 'beyond': '🏞️', 'after': '🌇',
    'next to': '↔️', 'opposite': '🔀', 'in front of': '🧍', 'at the corner': '🚏',
    'on the left': '⬅️', 'on the right': '➡️', 'at the end of the street': '🏁',
    'in the morning': '🌅', 'on monday': '📅', 'at night': '🌙', 'in january': '❄️',
    'on the phone': '📞', 'beside': '👥'
  };

  function sceneFor(word, fallbackEmoji) {
    var key = String(word || '').toLowerCase().trim();
    var name = SCENE_MAP[key];
    if (name && SCENES[name]) return SCENES[name]();
    var em = EMOJI_MAP[key] || fallbackEmoji;
    if (em) return '<span class="emoji-art">' + em + '</span>';
    return '<span class="emoji-art">🔤</span>';
  }

  /* Эмодзи-подсказка для устойчивых предлогов (когда сценки нет) */
  var PREP_EMOJI = {
    'of': '🗼', 'in': '📦', 'on': '🔛', 'at': '📍', 'to': '➡️', 'for': '🎁',
    'with': '🍵', 'from': '✉️', 'about': '💬', 'by': '🚌', 'as': '🟰',
    'into': '📥', 'on/to': '🎯', 'than': '⚖️', 'that': '🧷', 'if': '❓',
    'whether': '🤔', 'when': '⏰', 'while': '↔️', 'like': '🪞', 'up': '⬆️'
  };

  /* Эмодзи-акцент у слова: маленькая подсказка перед английским словом */
  var EMOJI_ACCENT = {
    'parents': '👫', 'grandparents': '👴👵', 'siblings': '🧑‍🤝‍🧑', 'twins': '👯',
    'relatives': '👨‍👩‍👧‍👦', 'nephew': '👦', 'niece': '👧', 'cousin': '🧒',
    'only child': '🧍', 'grandchildren': '👶'
  };
  var DONUT_EMOJI = {
    'always': '💯', 'usually': '👍', 'often': '🔄',
    'sometimes': '🤔', 'rarely': '🕐', 'never': '🚫'
  };

  /* ── ☕ Café & Restaurant: по сценке на каждую группу ───────────────── */
  var RESTO_SCENES = [
    function () { /* 1. Бронирование */
      return svg('<rect x="40" y="20" width="74" height="62" rx="8" fill="#fffdf7" stroke="#28597f" stroke-width="2.5"/>' +
        '<line x1="40" y1="38" x2="114" y2="38" stroke="#28597f" stroke-width="5"/>' +
        '<line x1="56" y1="12" x2="56" y2="28" stroke="#28597f" stroke-width="3" stroke-linecap="round"/>' +
        '<line x1="98" y1="12" x2="98" y2="28" stroke="#28597f" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="56" cy="52" r="3.5" fill="#c49a6c"/><circle cx="74" cy="52" r="3.5" fill="#c49a6c"/><circle cx="92" cy="52" r="3.5" fill="#c49a6c"/>' +
        '<circle cx="56" cy="68" r="3.5" fill="#c49a6c"/><circle cx="74" cy="68" r="3.5" fill="#d94f4f"/>' +
        '<path d="M84 66 l6 6 11 -13" fill="none" stroke="#d94f4f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<ellipse cx="164" cy="88" rx="30" ry="9" fill="#f6ead2" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<rect x="156" y="62" width="16" height="26" rx="3" fill="#fffdf7" stroke="#8d5a24" stroke-width="2"/>' +
        '<path d="M120 64 q16 -10 32 0" fill="none" stroke="#d94f4f" stroke-width="2.5" stroke-dasharray="5 4"/>'); },function () { /* 2. Выбор столика */
      return svg('<rect x="16" y="18" width="60" height="44" rx="6" fill="#cfe2f5" stroke="#28597f" stroke-width="2.5"/>' +
        '<circle cx="46" cy="36" r="8" fill="#ffe9a8" stroke="#8d5a24" stroke-width="2"/>' +
        '<line x1="16" y1="52" x2="76" y2="52" stroke="#28597f" stroke-width="2"/>' +
        '<ellipse cx="46" cy="88" rx="26" ry="7" fill="#f6ead2" stroke="#8d5a24" stroke-width="2"/>' +
        '<rect x="40" y="66" width="12" height="22" rx="3" fill="#fffdf7" stroke="#8d5a24" stroke-width="2"/>' +
        '<ellipse cx="152" cy="98" rx="30" ry="8" fill="#f6ead2" stroke="#8d5a24" stroke-width="2"/>' +
        '<rect x="144" y="72" width="16" height="26" rx="3" fill="#fffdf7" stroke="#8d5a24" stroke-width="2"/>' +
        '<path d="M88 60 q26 -22 52 -6" fill="none" stroke="#d94f4f" stroke-width="2.5"/>' +
        '<path d="M134 50 l10 4 -6 9" fill="none" stroke="#d94f4f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'); },
    function () { /* 3. Меню и удобства */
      return svg('<path d="M36 34 q22 -8 44 0 q22 -8 44 0 v62 q-22 -8 -44 0 q-22 -8 -44 0 z" fill="#fffdf7" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<line x1="80" y1="34" x2="80" y2="96" stroke="#8d5a24" stroke-width="2"/>' +
        '<line x1="46" y1="52" x2="72" y2="48" stroke="#c49a6c" stroke-width="2"/>' +
        '<line x1="46" y1="64" x2="72" y2="60" stroke="#c49a6c" stroke-width="2"/>' +
        '<line x1="88" y1="48" x2="112" y2="52" stroke="#d94f4f" stroke-width="2.5"/>' +
        '<line x1="88" y1="60" x2="112" y2="64" stroke="#c49a6c" stroke-width="2"/>' +
        '<path d="M144 66 q14 -14 28 0" fill="none" stroke="#28597f" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path d="M152 76 q7 -7 14 0" fill="none" stroke="#28597f" stroke-width="2.5" stroke-linecap="round"/>' +
        '<circle cx="159" cy="86" r="2.6" fill="#28597f"/>' +
        '<text x="158" y="104" font-size="8.5" text-anchor="middle" fill="#7a5e3d" font-family="Verdana">Wi-Fi</text>'); },function () { /* 4. Рекомендации */
      return svg('<path d="M46 66 q-14 0 -14 -14 q0 -12 12 -13 q2 -13 16 -13 q10 0 14 8 q6 -6 14 -4 q12 3 12 15 q10 3 10 12 q0 9 -12 9 z" fill="#fffdf7" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<rect x="46" y="66" width="64" height="16" rx="4" fill="#f6ead2" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<path d="M120 40 h64 a8 8 0 0 1 8 8 v20 a8 8 0 0 1 -8 8 h-38 l-10 10 v-10 h-16 a8 8 0 0 1 -8 -8 v-20 a8 8 0 0 1 8 -8 z" fill="#ffe9a8" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<path d="M152 46 l4 9 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1 z" fill="#d94f4f" stroke="#8d5a24" stroke-width="1.5"/>'); },function () { /* 5. Особенности блюда */
      return svg('<ellipse cx="110" cy="76" rx="56" ry="26" fill="#fffdf7" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<ellipse cx="110" cy="76" rx="40" ry="17" fill="none" stroke="#ecdcbd" stroke-width="1.5"/>' +
        '<path d="M92 74 q10 -10 24 -6 q14 4 12 12 q-2 8 -18 6 q-16 -2 -18 -12 z" fill="#c98a63" stroke="#8d5a24" stroke-width="2"/>' +
        '<path d="M60 46 q8 -14 16 -6 q2 -12 12 -10 q-2 14 -12 18 q-10 4 -16 -2 z" fill="#d94f4f" stroke="#8d5a24" stroke-width="2"/>' +
        '<path d="M150 34 q-6 12 2 18 q10 6 14 -4 q4 -10 -16 -14 z" fill="#7aa86a" stroke="#28597f" stroke-width="2"/>' +
        '<path d="M152 40 q6 8 2 14" fill="none" stroke="#28597f" stroke-width="1.5"/>'); },
    function () { /* 6. Оформление заказа */
      return svg('<circle cx="72" cy="30" r="13" fill="#f6ead2" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<path d="M52 94 q4 -36 20 -36 q16 0 20 36 z" fill="#cfe2f5" stroke="#28597f" stroke-width="2.5"/>' +
        '<path d="M92 64 q16 -8 26 -14" fill="none" stroke="#28597f" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="128" cy="44" rx="24" ry="5" fill="#f6ead2" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<ellipse cx="128" cy="39" rx="10" ry="3.5" fill="#fffdf7" stroke="#8d5a24" stroke-width="1.8"/>' +
        '<rect x="160" y="62" width="38" height="46" rx="4" fill="#fffdf7" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<line x1="168" y1="74" x2="190" y2="74" stroke="#c49a6c" stroke-width="1.8"/>' +
        '<line x1="168" y1="84" x2="190" y2="84" stroke="#c49a6c" stroke-width="1.8"/>' +
        '<line x1="168" y1="94" x2="182" y2="94" stroke="#d94f4f" stroke-width="2.5"/>' +
        '<line x1="203" y1="42" x2="211" y2="58" stroke="#b52a1f" stroke-width="3.5" stroke-linecap="round"/>'); },function () { /* 7. Пожелания и ограничения */
      return svg('<path d="M54 44 q-8 6 -8 16 q0 20 22 22 q22 2 30 -14 q6 -14 -4 -24 q-10 -10 -22 -6 q-8 2 -18 6 z" fill="#f0dcc0" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<path d="M74 40 q2 12 -4 20 M92 44 q-2 14 -14 20" fill="none" stroke="#c49a6c" stroke-width="1.8"/>' +
        '<circle cx="152" cy="56" r="24" fill="none" stroke="#d94f4f" stroke-width="4"/>' +
        '<line x1="136" y1="40" x2="168" y2="72" stroke="#d94f4f" stroke-width="4" stroke-linecap="round"/>' +
        '<text x="110" y="112" font-size="9" text-anchor="middle" fill="#7a5e3d" font-family="Verdana">без лука / аллергия</text>'); },
    function () { /* 8. Уточнения заказа */
      return svg('<ellipse cx="92" cy="82" rx="46" ry="22" fill="#fffdf7" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<path d="M72 82 q8 -14 26 -10 q16 4 14 12" fill="none" stroke="#c98a63" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="150" cy="46" r="22" fill="none" stroke="#28597f" stroke-width="4"/>' +
        '<line x1="166" y1="62" x2="186" y2="82" stroke="#28597f" stroke-width="5" stroke-linecap="round"/>' +
        '<text x="150" y="53" font-size="18" text-anchor="middle" fill="#d94f4f" font-family="Georgia">?</text>'); },
    function () { /* 9. Во время еды */
      return svg('<circle cx="110" cy="34" r="20" fill="#ffe9a8" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<circle cx="103" cy="30" r="2.5" fill="#2d1f10"/><circle cx="117" cy="30" r="2.5" fill="#2d1f10"/>' +
        '<path d="M101 40 q9 8 18 0" fill="none" stroke="#b52a1f" stroke-width="2.5" stroke-linecap="round"/>' +
        '<ellipse cx="110" cy="92" rx="50" ry="20" fill="#fffdf7" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<ellipse cx="110" cy="92" rx="34" ry="12" fill="none" stroke="#ecdcbd" stroke-width="1.5"/>' +
        '<line x1="38" y1="72" x2="38" y2="112" stroke="#28597f" stroke-width="3" stroke-linecap="round"/>' +
        '<line x1="31" y1="72" x2="31" y2="86" stroke="#28597f" stroke-width="2.5" stroke-linecap="round"/>' +
        '<line x1="38" y1="72" x2="38" y2="86" stroke="#28597f" stroke-width="2.5" stroke-linecap="round"/>' +
        '<line x1="45" y1="72" x2="45" y2="86" stroke="#28597f" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path d="M182 72 q6 8 0 16 v24" fill="none" stroke="#28597f" stroke-width="3" stroke-linecap="round"/>'); },function () { /* 10. Попросить ещё */
      return svg('<path d="M56 62 h56 l-8 34 h-40 z" fill="#f6ead2" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<path d="M62 62 q10 -22 22 -22 q12 0 22 22" fill="none" stroke="#8d5a24" stroke-width="3"/>' +
        '<line x1="70" y1="74" x2="98" y2="74" stroke="#c49a6c" stroke-width="2"/>' +
        '<path d="M136 78 h40" stroke="#d94f4f" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M168 70 l10 8 -10 8" fill="none" stroke="#d94f4f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<text x="156" y="62" font-size="9" fill="#d94f4f" font-family="Verdana">ещё</text>'); },
    function () { /* 11. Если что-то не так */
      return svg('<ellipse cx="104" cy="86" rx="52" ry="22" fill="#fffdf7" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<path d="M84 86 q10 -12 26 -8" fill="none" stroke="#c98a63" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M168 26 l20 34 h-40 z" fill="#ffe9a8" stroke="#b52a1f" stroke-width="2.5"/>' +
        '<line x1="168" y1="40" x2="168" y2="50" stroke="#b52a1f" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="168" cy="55" r="2" fill="#b52a1f"/>' +
        '<text x="92" y="118" font-size="9" fill="#7a5e3d" font-family="Verdana">не то блюдо</text>'); },
    function () { /* 12. Оплата */
      return svg('<rect x="20" y="40" width="72" height="46" rx="7" fill="#cfe2f5" stroke="#28597f" stroke-width="2.5"/>' +
        '<line x1="20" y1="54" x2="92" y2="54" stroke="#28597f" stroke-width="5"/>' +
        '<rect x="30" y="66" width="20" height="6" rx="2" fill="#ffe9a8" stroke="#8d5a24" stroke-width="1.5"/>' +
        '<rect x="116" y="34" width="56" height="62" rx="9" fill="#fffdf7" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<rect x="126" y="44" width="36" height="20" rx="4" fill="#f6ead2" stroke="#8d5a24" stroke-width="1.5"/>' +
        '<circle cx="132" cy="76" r="4" fill="#8d5a24"/><circle cx="144" cy="76" r="4" fill="#8d5a24"/><circle cx="156" cy="76" r="4" fill="#d94f4f"/>' +
        '<path d="M100 62 h12" stroke="#d94f4f" stroke-width="3" stroke-linecap="round"/>'); },
    function () { /* 13. Напитки */
      return svg('<rect x="52" y="52" width="44" height="42" rx="6" fill="#fffdf7" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<path d="M96 60 q14 6 0 26" fill="none" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<ellipse cx="74" cy="52" rx="22" ry="6" fill="#f6ead2" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<path d="M66 34 q6 -8 0 -14 M82 34 q6 -8 0 -14" fill="none" stroke="#c49a6c" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M132 44 h34 l-5 50 h-24 z" fill="#cfe2f5" stroke="#28597f" stroke-width="2.5"/>' +
        '<path d="M132 58 h34" stroke="#28597f" stroke-width="2"/>' +
        '<circle cx="149" cy="70" r="3" fill="#d94f4f"/>'); },
    function () { /* 14. Десерты */
      return svg('<path d="M70 88 l40 -34 l40 34 z" fill="#fffdf7" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<path d="M78 88 l32 -27 l32 27 z" fill="#f3c9a1" stroke="#8d5a24" stroke-width="2"/>' +
        '<path d="M78 88 h64" stroke="#8d5a24" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="110" cy="48" r="6" fill="#d94f4f" stroke="#8d5a24" stroke-width="1.8"/>' +
        '<line x1="110" y1="42" x2="114" y2="32" stroke="#7aa86a" stroke-width="2" stroke-linecap="round"/>' +
        '<line x1="54" y1="96" x2="166" y2="96" stroke="#c49a6c" stroke-width="2" stroke-dasharray="6 5"/>'); },
    function () { /* 15. Еда на вынос */
      return svg('<path d="M46 58 h56 l-6 46 h-44 z" fill="#f6ead2" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<path d="M46 58 l8 -16 h40 l8 16" fill="#fffdf7" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<path d="M66 58 q0 -12 8 -12 q8 0 8 12" fill="none" stroke="#d94f4f" stroke-width="2.5"/>' +
        '<rect x="128" y="52" width="36" height="46" rx="5" fill="#fffdf7" stroke="#28597f" stroke-width="2.5"/>' +
        '<path d="M128 52 h36" stroke="#28597f" stroke-width="4"/>' +
        '<line x1="136" y1="66" x2="156" y2="66" stroke="#c49a6c" stroke-width="2"/>' +
        '<line x1="74" y1="74" x2="96" y2="74" stroke="#c49a6c" stroke-width="2"/>'); }
  ];

  /* Эмодзи-акцент к каждой фразе — по порядку внутри группы */
  var RESTO_EMOJI = [
    ['📞', '✅', '🪑', '⏳', '🕘'],
    ['✌️', '4️⃣', '🌤️', '🏠', '🪟', '❓', '↔️'],
    ['📖', '🇬🇧', '📄', '🍳', '🥐', '⏰', '🧍', '📶'],
    ['🤔', '⭐', '🔥', '❓'],
    ['🌶️', '🌡️', '🍽️', '🥗'],
    ['✅', '⏳', '👉', '🍗', '🙂'],
    ['🧅', '🥫', '🧀', '🥜', '🥛', '🧂', '✋'],
    ['📝', '⏳', '❓', '🏡', '🌶️', '🧊', '🧀', '🥗', '🚫🍬', '🍷',
     '🍽️', '🔥', '🥐', '🧒', '🧄', '🤔', '🍰', '🔜', '🌳', '🧾'],
    ['😋', '👍', '😍', '⭐', '🍽️'],
    ['🍞', '🥫', '💧', '🧻', '🍴'],
    ['🙋', '🧂', '🌡️', '❌', '🚫', '🔄', '🥜', '🌿', '🧾', '🔍'],
    ['🧾', '💳', '💵', '📱', '➗', '💁', '🪙', '📄'],
    ['💧', '🫧', '☕', '🌙', '🍷'],
    ['🍰', '📋', '🍫', '🥄'],
    ['🥡', '📦', '🍽️']
  ];

  /* ── ведущие схемы: одна картинка на всю таблицу ──────────────────── */
  var LEAD_ART = {
    family: function () {
      return svg(
        '<rect x="66" y="6" width="88" height="22" rx="11" fill="#f6ead2" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<text x="110" y="21" font-size="9.5" text-anchor="middle" fill="#8d5a24" font-family="Verdana">grandparents</text>' +
        '<line x1="110" y1="28" x2="110" y2="42" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<rect x="70" y="42" width="80" height="22" rx="11" fill="#fffdf7" stroke="#28597f" stroke-width="2.5"/>' +
        '<text x="110" y="57" font-size="9.5" text-anchor="middle" fill="#28597f" font-family="Verdana">parents</text>' +
        '<line x1="110" y1="64" x2="110" y2="78" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<line x1="44" y1="78" x2="176" y2="78" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<line x1="44" y1="78" x2="44" y2="94" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<line x1="110" y1="78" x2="110" y2="94" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<line x1="176" y1="78" x2="176" y2="94" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<circle cx="44" cy="103" r="9" fill="#ffe9a8" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<circle cx="110" cy="103" r="9" fill="#ffe9a8" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<circle cx="176" cy="103" r="9" fill="#ffe9a8" stroke="#8d5a24" stroke-width="2.5"/>' +
        '<text x="44" y="124" font-size="9" text-anchor="middle" fill="#7a5e3d" font-family="Verdana">sister</text>' +
        '<text x="110" y="124" font-size="9" text-anchor="middle" fill="#b52a1f" font-family="Verdana">me</text>' +
        '<text x="176" y="124" font-size="9" text-anchor="middle" fill="#7a5e3d" font-family="Verdana">brother</text>' +
        '<circle cx="110" cy="78" r="3.5" fill="#d94f4f"/>'
      );
    },
    days: function () {
      var names = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], g = '';
      for (var i = 0; i < 7; i++) {
        var x = 8 + i * 30;
        g += '<rect x="' + x + '" y="30" width="24" height="30" rx="6" fill="' + (i > 4 ? '#ffe9a8' : '#fffdf7') + '" stroke="#8d5a24" stroke-width="2"/>';
        g += '<text x="' + (x + 12) + '" y="49" font-size="9.5" text-anchor="middle" fill="#8d5a24" font-family="Verdana">' + names[i] + '</text>';
      }
      return svg(g +
        '<line x1="8" y1="80" x2="200" y2="80" stroke="#d94f4f" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path d="M193 74 l9 6 -9 6" fill="none" stroke="#d94f4f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<text x="8" y="100" font-size="9" fill="#7a5e3d" font-family="Verdana">on Monday</text>' +
        '<text x="140" y="100" font-size="9" fill="#7a5e3d" font-family="Verdana">at the weekend</text>'
      );
    },
    freq: function () {
      var pts = [[0, 0], [10, 'rarely'], [50, 'sometimes'], [70, 'often'], [90, 'usually'], [100, 'always']], g = '';
      g += '<line x1="26" y1="62" x2="194" y2="62" stroke="#8d5a24" stroke-width="3" stroke-linecap="round"/>';
      pts.forEach(function (p) {
        var x = 26 + p[0] * 1.68;
        g += '<circle cx="' + x + '" cy="62" r="5.5" fill="#fdf6e8" stroke="#d94f4f" stroke-width="2.5"/>';
      });
      return svg(g +
        '<text x="26" y="40" font-size="9" text-anchor="middle" fill="#9b7b52" font-family="Verdana">0%</text>' +
        '<text x="110" y="40" font-size="9" text-anchor="middle" fill="#9b7b52" font-family="Verdana">50%</text>' +
        '<text x="194" y="40" font-size="9" text-anchor="middle" fill="#9b7b52" font-family="Verdana">100%</text>' +
        '<text x="26" y="86" font-size="9" text-anchor="middle" fill="#7a5e3d" font-family="Verdana">never</text>' +
        '<text x="194" y="86" font-size="9" text-anchor="middle" fill="#7a5e3d" font-family="Verdana">always</text>' +
        '<text x="110" y="106" font-size="8.5" text-anchor="middle" fill="#9b7b52" font-family="Verdana">чем дальше вправо — тем чаще действие</text>'
      );
    }
  };
  /* Fixed Prepositions: девять предлогов — и все 100 пар */
  LEAD_ART.fixedpreps = function () {
    var counts = {}, order = [];
    (typeof FIXED_PREPS !== 'undefined' ? FIXED_PREPS : []).forEach(function (it) {
      var p = String(it.prep || '').toLowerCase();
      if (!counts[p]) { counts[p] = 0; order.push(p); }
      counts[p]++;
    });
    order.sort(function (a, b) { return counts[b] - counts[a]; });
    var chips = order.map(function (p) {
      return '<div class="prep-chip"><div class="prep-art">' +
        sceneFor(p, PREP_EMOJI[p]) + '</div>' +
        '<b>' + esc(p) + '</b><span>' + counts[p] + '</span></div>';
    }).join('');
    return '<div class="prep-strip">' + chips + '</div>';
  };

  var LEAD_CAPTION = {
    fixedpreps: 'Девять предлогов — и все 100 пар: цифра под предлогом = сколько пар',
    family: 'Кто кому кем приходится — сверху вниз',
    days: 'Неделя одной полосой: on + день, at + the weekend',
    freq: 'Шкала частоты: от 0% до 100%'
  };
  /* ── 🔥 Мини-картинки для фразовых глаголов ────────────────────────
     Логика: слева коричневая пиктограмма глагола («что делаем»),
     справа красная отметка частицы («куда / как»). 52×34, чистый SVG.  */
  var PV_BR = '#8d5a24', PV_RD = '#d94f4f', PV_BL = '#28597f';
  function pvStroke(d, c, w) {
    return '<path d="' + d + '" fill="none" stroke="' + (c || PV_BR) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function pvTip(x, y, dir) { /* треугольник-наконечник */
    var d = { r: 'M' + x + ' ' + (y - 4) + ' l6 4 -6 4 z', l: 'M' + x + ' ' + (y - 4) + ' l-6 4 6 4 z',
              u: 'M' + (x - 4) + ' ' + y + ' l4 -6 4 6 z', d: 'M' + (x - 4) + ' ' + y + ' l4 6 4 -6 z' }[dir];
    return '<path d="' + d + '" fill="' + PV_RD + '"/>';
  }

  /* Базовые пиктограммы: x 2…26, y 5…30 */
  var PV_BASE = {
    hand: function () { return '<circle cx="10" cy="12" r="3" fill="' + PV_BR + '"/>' +
      '<path d="M6 30 q1 -10 6 -12 q5 2 6 12 z" fill="#f6ead2" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<path d="M18 18 q6 -3 6 2 q0 4 -5 5" fill="none" stroke="' + PV_BR + '" stroke-width="2" stroke-linecap="round"/>'; },
    eye: function () { return '<path d="M3 17 q11 -12 22 0 q-11 12 -22 0 z" fill="#fffdf7" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<circle cx="14" cy="17" r="4.5" fill="' + PV_BR + '"/>'; },
    phone: function () { return '<rect x="8" y="5" width="13" height="24" rx="3" fill="#fffdf7" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<line x1="8" y1="10" x2="21" y2="10" stroke="' + PV_BR + '" stroke-width="1.5"/>' +
      '<circle cx="14.5" cy="24" r="1.8" fill="' + PV_BR + '"/>'; },
    crack: function () { return '<rect x="4" y="8" width="19" height="18" rx="3" fill="#fffdf7" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<path d="M13 8 l-4 7 6 3 -3 8" fill="none" stroke="' + PV_RD + '" stroke-width="2" stroke-linecap="round"/>'; },
    fall: function () { return '<circle cx="14" cy="9" r="3" fill="' + PV_BR + '"/>' +
      '<path d="M14 13 v9 M14 22 l-4 6 M14 22 l4 6 M9 16 l-4 3 M19 16 l4 3" fill="none" stroke="' + PV_BR + '" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M3 30 h22" stroke="' + PV_BR + '" stroke-width="2" stroke-dasharray="4 3"/>'; },
    cup: function () { return '<path d="M6 12 h14 v11 a4 4 0 0 1 -4 4 h-6 a4 4 0 0 1 -4 -4 z" fill="#fffdf7" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<path d="M20 15 q5 1 5 5 q0 4 -5 4" fill="none" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<path d="M8 20 h10" stroke="' + PV_BL + '" stroke-width="4" stroke-linecap="round"/>'; },
    box: function () { return '<path d="M4 12 h19 v14 a3 3 0 0 1 -3 3 h-13 a3 3 0 0 1 -3 -3 z" fill="#f6ead2" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<path d="M4 12 l3 -5 h13 l3 5" fill="#fffdf7" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<line x1="13.5" y1="7" x2="13.5" y2="16" stroke="' + PV_BR + '" stroke-width="1.5"/>'; },
    away: function () { return '<circle cx="9" cy="10" r="3" fill="' + PV_BR + '"/>' +
      '<path d="M5 30 q0 -11 4 -13 q4 2 4 13 z" fill="#f6ead2" stroke="' + PV_BR + '" stroke-width="2"/>' +
      pvStroke('M18 20 h8', PV_RD, 2) + pvTip(26, 20, 'r'); },
    toward: function () { return '<circle cx="9" cy="10" r="3" fill="' + PV_BR + '"/>' +
      '<path d="M5 30 q0 -11 4 -13 q4 2 4 13 z" fill="#f6ead2" stroke="' + PV_BR + '" stroke-width="2"/>' +
      pvStroke('M26 20 h-8', PV_RD, 2) + pvTip(18, 20, 'l'); },
    gift: function () { return '<rect x="4" y="15" width="19" height="13" rx="2" fill="#f6ead2" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<rect x="2" y="10" width="23" height="6" rx="2" fill="#fffdf7" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<line x1="13.5" y1="10" x2="13.5" y2="28" stroke="' + PV_RD + '" stroke-width="2"/>'; },
    gear: function () { return '<circle cx="14" cy="18" r="7" fill="#fffdf7" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<circle cx="14" cy="18" r="2.5" fill="' + PV_BR + '"/>' +
      '<path d="M14 6 v4 M14 26 v4 M2 18 h4 M22 18 h4" stroke="' + PV_BR + '" stroke-width="2" stroke-linecap="round"/>'; },
    scissors: function () { return '<circle cx="8" cy="26" r="3.5" fill="none" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<circle cx="19" cy="26" r="3.5" fill="none" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<path d="M10 23 L21 7 M17 23 L6 7" fill="none" stroke="' + PV_RD + '" stroke-width="2" stroke-linecap="round"/>'; },
    door: function () { return '<path d="M6 6 h14 v24 h-14 z" fill="#fffdf7" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<path d="M18 6 l4 3 v18 l-4 3" fill="#f6ead2" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<circle cx="15" cy="18" r="1.6" fill="' + PV_RD + '"/>'; },
    check: function () { return '<rect x="4" y="7" width="20" height="21" rx="3" fill="#fffdf7" stroke="' + PV_BR + '" stroke-width="2"/>' +
      '<path d="M8 16 l4 5 8 -9" fill="none" stroke="' + PV_RD + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'; },
    hook: function () { return '<path d="M14 6 v6 a5 5 0 1 0 5 5" fill="none" stroke="' + PV_BR + '" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="5" y="17" width="12" height="12" rx="2" fill="#f6ead2" stroke="' + PV_BR + '" stroke-width="2"/>'; },
    person: function () { return '<circle cx="14" cy="9" r="3.5" fill="' + PV_BR + '"/>' +
      '<path d="M7 30 q1 -12 7 -14 q6 2 7 14 z" fill="#f6ead2" stroke="' + PV_BR + '" stroke-width="2"/>'; },
    broom: function () { return '<path d="M20 5 L11 18" stroke="' + PV_BR + '" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M11 17 q-6 4 -7 12 q8 1 13 -7 z" fill="#f6ead2" stroke="' + PV_BR + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M6 26 l4 2 M9 22 l4 2" stroke="' + PV_BR + '" stroke-width="1.5"/>'; },
    wind: function () { return pvStroke('M4 12 h13 q4 0 4 -4 q0 -3 -3 -3', PV_BL, 2) +
      pvStroke('M4 19 h18', PV_BL, 2) + pvStroke('M4 26 h11 q4 0 4 3', PV_BL, 2); }
  };
  var PV_ROOT = {
    get: 'hand', take: 'hand', pick: 'hand', catch: 'hand', hold: 'hand', hand: 'hand', grab: 'hand',
    look: 'eye', watch: 'eye', see: 'eye',
    call: 'phone', ring: 'phone',
    break: 'crack', cut: 'scissors', mix: 'gear',
    fall: 'fall', drop: 'fall', blow: 'fall', burn: 'fall',
    fill: 'cup', drink: 'cup',
    put: 'box', keep: 'box', set: 'box', pack: 'box', hang: 'hook',
    go: 'away', run: 'away', move: 'away', hurry: 'away', count: 'away', point: 'away',
    grow: 'away', end: 'away', kick: 'away', knock: 'away', rid: 'away',
    come: 'toward', bring: 'toward', carry: 'toward',
    give: 'gift',
    do: 'gear', work: 'gear', make: 'gear', deal: 'gear', figure: 'gear', find: 'gear', bump: 'gear',
    let: 'door',
    clean: 'broom', brush: 'broom', sweep: 'broom',
    blow: 'wind',
    back: 'toward',
    check: 'check', turn: 'check'
  };

  /* Отметки частиц: x 28…50 */
  var PV_MARK = {
    up: function () { return pvStroke('M39 27 V10', PV_RD, 2) + pvTip(39, 9, 'u'); },
    down: function () { return pvStroke('M39 7 V24', PV_RD, 2) + pvTip(39, 26, 'd'); },
    out: function () { return '<rect x="28" y="18" width="11" height="11" rx="2" fill="none" stroke="' + PV_RD + '" stroke-width="2"/>' +
      pvStroke('M33 23 L45 11', PV_RD, 2) + pvTip(47, 9, 'r'); },
    in: function () { return '<rect x="28" y="18" width="11" height="11" rx="2" fill="none" stroke="' + PV_RD + '" stroke-width="2"/>' +
      pvStroke('M48 9 L34 22', PV_RD, 2) + pvTip(32, 24, 'd'); },
    into: function () { return '<rect x="28" y="18" width="11" height="11" rx="2" fill="none" stroke="' + PV_RD + '" stroke-width="2"/>' +
      pvStroke('M48 9 L34 22', PV_RD, 2) + pvTip(32, 24, 'd'); },
    on: function () { return pvStroke('M31 18 l5 6 11 -13', PV_RD, 2.5); },
    off: function () { return pvStroke('M31 12 L45 26', PV_RD, 2.5) + pvStroke('M45 12 L31 26', PV_RD, 2.5); },
    back: function () { return pvStroke('M47 14 q-12 -9 -16 4', PV_RD, 2) + pvTip(30, 20, 'l'); },
    away: function () { return '<path d="M30 18 h13" fill="none" stroke="' + PV_RD + '" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 3"/>' + pvTip(46, 18, 'r'); },
    over: function () { return pvStroke('M29 26 q10 -20 20 0', PV_RD, 2) + pvTip(49, 24, 'r'); },
    by: function () { return '<circle cx="33" cy="18" r="3" fill="' + PV_RD + '"/>' + pvStroke('M38 18 h5', PV_RD, 2) + pvTip(46, 18, 'r'); },
    past: function () { return '<circle cx="33" cy="18" r="3" fill="' + PV_RD + '"/>' + pvStroke('M38 18 h5', PV_RD, 2) + pvTip(46, 18, 'r'); },
    for: function () { return '<circle cx="42" cy="18" r="5" fill="none" stroke="' + PV_RD + '" stroke-width="2"/>' +
      '<circle cx="42" cy="18" r="1.8" fill="' + PV_RD + '"/>' + pvStroke('M30 18 h6', PV_RD, 2); },
    about: function () { return '<text x="39" y="26" font-size="20" font-family="Georgia" fill="' + PV_RD + '">?</text>'; },
    across: function () { return pvStroke('M40 6 V30', PV_BR, 2) + pvStroke('M29 18 h15', PV_RD, 2) + pvTip(47, 18, 'r'); },
    through: function () { return pvStroke('M40 6 V30', PV_BR, 2.5) + pvStroke('M29 18 h15', PV_RD, 2) + pvTip(47, 18, 'r'); },
    with: function () { return '<circle cx="34" cy="18" r="3.5" fill="' + PV_RD + '"/><circle cx="44" cy="18" r="3.5" fill="' + PV_RD + '"/>' +
      pvStroke('M37 18 h4', PV_RD, 2); },
    without: function () { return '<circle cx="34" cy="18" r="3.5" fill="' + PV_RD + '"/><circle cx="44" cy="18" r="3.5" fill="' + PV_RD + '"/>' +
      pvStroke('M32 12 L46 24', PV_BR, 2); },
    apart: function () { return '<rect x="29" y="12" width="7" height="12" rx="2" fill="none" stroke="' + PV_RD + '" stroke-width="2"/>' +
      '<rect x="41" y="12" width="7" height="12" rx="2" fill="none" stroke="' + PV_RD + '" stroke-width="2"/>'; },
    behind: function () { return '<circle cx="33" cy="18" r="3.5" fill="' + PV_RD + '"/>' +
      '<rect x="39" y="9" width="9" height="20" rx="2" fill="#f6ead2" stroke="' + PV_RD + '" stroke-width="2"/>'; },
    along: function () { return pvStroke('M29 26 h18', PV_BR, 2) + pvStroke('M30 16 h11', PV_RD, 2) + pvTip(45, 16, 'r'); },
    together: function () { return '<rect x="29" y="12" width="9" height="12" rx="2" fill="none" stroke="' + PV_RD + '" stroke-width="2"/>' +
      '<rect x="39" y="12" width="9" height="12" rx="2" fill="none" stroke="' + PV_RD + '" stroke-width="2"/>'; },
    ahead: function () { return pvStroke('M30 18 h12', PV_RD, 2.5) + pvTip(45, 18, 'r') + pvStroke('M30 12 h10', PV_RD, 1.5) + pvTip(45, 12, 'r'); },
    forward: function () { return pvStroke('M29 18 h15', PV_RD, 2.5) + pvTip(47, 18, 'r'); },
    after: function () { return '<circle cx="33" cy="18" r="3.5" fill="none" stroke="' + PV_BR + '" stroke-width="2"/>' +
      pvStroke('M39 18 h5', PV_RD, 2) + pvTip(46, 18, 'r'); },
    at: function () { return '<circle cx="40" cy="18" r="7" fill="none" stroke="' + PV_RD + '" stroke-width="2"/>' +
      '<circle cx="40" cy="18" r="2.2" fill="' + PV_RD + '"/>'; },
    rid: function () { return '<circle cx="40" cy="18" r="7.5" fill="none" stroke="' + PV_RD + '" stroke-width="2"/>' +
      pvStroke('M35 13 L45 23', PV_RD, 2.5); },
    _default: function () { return pvStroke('M30 18 h13', PV_RD, 2) + pvTip(46, 18, 'r'); }
  };

  /* Где две частицы (up with, out of, forward to) смысл задаёт последняя */
  var PV_OVERRIDE = {
    'put up with': 'with', 'keep up with': 'with', 'come up with': 'with', 'catch up with': 'with',
    'put up at': 'at', 'run out of': 'out', 'get rid of': 'rid', 'look forward to': 'forward',
    'look after': 'after', 'get along with': 'together', 'go through with': 'through',
    'cut down on': 'down', 'look back on': 'back', 'hold on to': 'on'
  };

  function pvMini(phrase) {
    var clean = String(phrase || '').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();
    var parts = clean.split(' ');
    var root = PV_ROOT[parts[0]] || 'person';
    var mark = (PV_OVERRIDE[clean] && PV_MARK[PV_OVERRIDE[clean]]) ||
      PV_MARK[parts[1]] || PV_MARK[parts.slice(1).join(' ')] || PV_MARK._default;
    return '<svg class="pv-svg" viewBox="0 0 56 34" role="img" aria-hidden="true">' +
      '<g>' + PV_BASE[root]() + '</g>' + mark() + '</svg>';
  }

  /* → три таблицы фраз: spoken-формы, 50 фраз мнения, вежливая лестница */
  function arrowDown(label) {
    return '<div class="sch-down">' + (label ? '<i>' + esc(label) + '</i>' : '') +
      '<span class="sch-dline"></span><span class="sch-dtip"></span></div>';
  }

  LEAD_ART.spoken = function () {
    return '<div class="sch-grid sch-spoken">' +
      arrowBox('going to', 'sch-plain') + arrowRight('в речи') + arrowBox('<b>gonna</b>', 'sch-strong') +
      arrowBox('want to', 'sch-plain') + arrowRight('в речи') + arrowBox('<b>wanna</b>', 'sch-strong') +
      arrowBox('give me', 'sch-plain') + arrowRight('в речи') + arrowBox('<b>gimme</b>', 'sch-strong') +
      arrowBox("don't know", 'sch-plain') + arrowRight('в речи') + arrowBox('<b>dunno</b>', 'sch-strong') +
      '</div>';
  };
  LEAD_CAPTION.spoken = 'Два слова сливаются в одно: пиши полную форму, говори короткую';

  LEAD_ART.phrases50 = function () {
    return '<div class="sch-grid sch-reaction">' +
      arrowBox('<b>Согласие</b>', 'sch-q') + arrowRight('') + arrowBox('Absolutely! · Exactly!', 'sch-a') +
      arrowBox('<b>Несогласие</b>', 'sch-q') + arrowRight('') + arrowBox("No way! · I disagree.", 'sch-strong') +
      arrowBox('<b>Эмоция</b>', 'sch-q') + arrowRight('') + arrowBox('I love it! · That sounds awful.', 'sch-a') +
      '</div>';
  };
  LEAD_CAPTION.phrases50 = 'Три реакции на слова собеседника — выбери по смыслу';

  LEAD_ART.phrases100 = function () {
    return '<div class="sch-ladder">' +
      arrowBox('Give me the salt.', 'sch-plain') + arrowDown('просто') +
      arrowBox('Can I have the salt?', 'sch-q') + arrowDown('вежливо') +
      arrowBox('<b>Could I have the salt, please?</b>', 'sch-a') +
      '</div>';
  };
  LEAD_CAPTION.phrases100 = 'Лестница вежливости: чем ниже — тем мягче и уместнее с незнакомыми';

  /* ── схемы со стрелками: Who…?, I do, Word Swap, Linking, Conjunctions ── */
  function arrowBox(text, cls) {
    return '<div class="sch-box' + (cls ? ' ' + cls : '') + '">' + text + '</div>';
  }
  function arrowRight(label) {
    return '<div class="sch-arrow"><span class="sch-line"></span>' +
      (label ? '<i>' + esc(label) + '</i>' : '') +
      '<span class="sch-tip"></span></div>';
  }

  LEAD_ART.whoqa = function () {
    return '<div class="sch-grid sch-who">' +
      arrowBox('<b>Who</b> teaches you?', 'sch-q') + arrowRight('ответ') +
      arrowBox('<b>My mother</b> does.', 'sch-a') +
      arrowBox('<b>Who</b> is your friend?', 'sch-q') + arrowRight('ответ') +
      arrowBox('<b>Rohan</b> is.', 'sch-a') +
      '</div>';
  };
  LEAD_CAPTION.whoqa = 'Who + глагол → в ответе называем человека; вместо повтора — do / does / is';

  LEAD_ART.idobank = function () {
    return '<div class="sch-grid sch-ido">' +
      arrowBox('I <b>work</b>.', 'sch-q') + arrowRight('+ s') +
      arrowBox('He <b>works</b>.', 'sch-a') +
      arrowBox('I <b>go</b> by bus.', 'sch-q') + arrowRight('+ es') +
      arrowBox('He <b>goes</b> by bus.', 'sch-a') +
      '</div>';
  };
  LEAD_CAPTION.idobank = 'Модель «I + глагол» → у he / she / it к глаголу прибавляется -s или -es';

  LEAD_ART.synonyms = function () {
    return '<div class="sch-grid sch-swap">' +
      arrowBox('very good', 'sch-plain') + arrowRight('сильнее') +
      arrowBox('<b>excellent</b>', 'sch-strong') +
      arrowBox('very tired', 'sch-plain') + arrowRight('сильнее') +
      arrowBox('<b>exhausted</b>', 'sch-strong') +
      '</div>';
  };
  LEAD_CAPTION.synonyms = 'Слева — простое слово, справа — то, что звучит сильнее и точнее';

  LEAD_ART.linking = function () {
    return '<div class="sch-grid sch-link">' +
      arrowBox('<b>because</b><span>потому что</span>', 'sch-q') + arrowRight('') +
      arrowBox('<b>so</b><span>поэтому</span>', 'sch-a') +
      arrowBox('<b>although</b><span>хотя</span>', 'sch-q') + arrowRight('') +
      arrowBox('<b>however</b><span>однако</span>', 'sch-a') +
      '</div>';
  };
  LEAD_CAPTION.linking = 'Связки работают как стрелки: одна часть ведёт к другой';

  LEAD_ART.conjunctions = function () {
    return '<div class="sch-grid sch-conj">' +
      arrowBox('It was raining…', 'sch-plain') + arrowRight('because') +
      arrowBox('…we stayed at home.', 'sch-plain') +
      arrowBox('<b>If</b> you come early…', 'sch-plain') + arrowRight('then') +
      arrowBox('…we can talk.', 'sch-plain') +
      '</div>';
  };
  LEAD_CAPTION.conjunctions = 'Союз соединяет две части: причина, условие, время, следствие';


  /* ─────────── данные для «PUT» и «вспомогательных глаголов» ──────── */
  var PUT_META = {
    'put on': { emoji: '👗', en: 'Wear something' },
    'put off': { emoji: '📅', en: 'Postpone something' },
    'put out': { emoji: '🧯', en: 'Extinguish a fire' },
    'put away': { emoji: '🧸', en: 'Return something to its place' },
    'put down': { emoji: '📝', en: 'Place something on a surface' },
    'put back': { emoji: '📚', en: 'Return something to its original place' },
    'put up': { emoji: '🖼️', en: 'Hang something on a wall' },
    'put together': { emoji: '🚲', en: 'Assemble or join parts' },
    'put aside': { emoji: '🫙', en: 'Save something for later' },
    'put forward': { emoji: '💡', en: 'Suggest an idea' },
    'put in': { emoji: '💻', en: 'Spend time or effort' },
    'put up with': { emoji: '😤', en: 'Tolerate, accept' },
    'put through': { emoji: '☎️', en: 'Connect by phone' },
    'put across': { emoji: '🗣️', en: 'Explain an idea clearly' },
    'put up at': { emoji: '🏨', en: 'Stay at a hotel' }
  };

  var AUX_DETAILS = [
    {
      title: 'DO', emoji: '🧩', rules: ['С I, you, we, they', 'Present Simple', 'Вопросы и отрицания'], examples: [
        { h: '<em>Do</em> you like tea?', ru: 'Ты любишь чай?' },
        { h: 'I <em>do</em> my homework daily.', ru: 'Я делаю домашнее задание каждый день.' },
        { h: 'We <em>do</em> not watch TV at night.', ru: 'Мы не смотрим телевизор по ночам.' }
      ]
    },
    {
      title: 'DOES', emoji: '🧩', rules: ['С he, she, it', 'Present Simple', 'Вопросы и отрицания'], examples: [
        { h: '<em>Does</em> she live here?', ru: 'Она здесь живёт?' },
        { h: 'He <em>does</em> his homework in the evening.', ru: 'Он делает домашнее задание вечером.' },
        { h: 'She <em>does</em> not like coffee.', ru: 'Она не любит кофе.' }
      ]
    },
    {
      title: 'DID', emoji: '🕰️', rules: ['Прошедшее время (Past Simple)', 'С любым лицом', 'Вопросы и отрицания'], examples: [
        { h: '<em>Did</em> you see it?', ru: 'Ты это видел?' },
        { h: 'I <em>did</em> my best.', ru: 'Я сделал всё возможное.' },
        { h: 'They <em>did</em> not come.', ru: 'Они не пришли.' }
      ]
    },
    {
      title: 'HAS', emoji: '✅', rules: ['С he, she, it', 'Present Perfect: has + V3', 'Ещё: «иметь»'], examples: [
        { h: 'She <em>has</em> finished her work.', ru: 'Она закончила работу.' },
        { h: '<em>Has</em> he called you?', ru: 'Он тебе позвонил?' },
        { h: 'It <em>has</em> rained all day.', ru: 'Дождь шёл весь день.' }
      ]
    },
    {
      title: 'HAVE', emoji: '✅', rules: ['С I, you, we, they', 'Present Perfect: have + V3', 'Ещё: «иметь»'], examples: [
        { h: 'We <em>have</em> won the match.', ru: 'Мы выиграли матч.' },
        { h: '<em>Have</em> you eaten?', ru: 'Ты поел?' },
        { h: 'They <em>have</em> not arrived yet.', ru: 'Они ещё не приехали.' }
      ]
    },
    {
      title: 'HAD', emoji: '⏮️', rules: ['Past Perfect: had + V3', 'Действие раньше другого', 'С любым лицом'], examples: [
        { h: 'I <em>had</em> eaten before he came.', ru: 'Я поел до того, как он пришёл.' },
        { h: '<em>Had</em> she left before noon?', ru: 'Она ушла до полудня?' },
        { h: 'We <em>had</em> not finished the task.', ru: 'Мы не закончили задание.' }
      ]
    },
    {
      title: 'BE', emoji: '🅱️', rules: ['am / is / are — настоящее', 'was / were — прошедшее', 'will be — будущее', 'Continuous и пассив'], examples: [
        { h: 'She <em>is</em> at home.', ru: 'Она дома.' },
        { h: 'I <em>am</em> tired today.', ru: 'Я сегодня устал.' },
        { h: 'They <em>were</em> at home yesterday.', ru: 'Вчера они были дома.' }
      ]
    },
    {
      title: 'WILL', emoji: '🔮', rules: ['Будущее время: will + V1', 'Одинаков для всех лиц', 'После will глагол без -s и без -ed'], examples: [
        { h: 'I <em>will</em> help you.', ru: 'Я тебе помогу.' },
        { h: 'She <em>will</em> come tomorrow.', ru: 'Она придёт завтра.' },
        { h: '<em>Will</em> they win?', ru: 'Они выиграют?' }
      ]
    }
  ];

  /* ─────────────────────────── каталог таблиц ─────────────────────── */
  function posterById(id) {
    if (typeof POSTER_CARDS === 'undefined') return null;
    for (var i = 0; i < POSTER_CARDS.length; i++) if (POSTER_CARDS[i].id === id) return POSTER_CARDS[i];
    return null;
  }
  function postersOf(list) {
    var out = [];
    (list || []).forEach(function (p) { if (p && p.items) out.push(p); });
    return out;
  }
  function posterItems(p) {
    if (!p) return [];
    return p.items.map(function (it) {
      return { en: it.w, ru: it.ru, ex: it.ex, exru: it.exru };
    });
  }

  var TABLES = [];
  function register(entry) { TABLES.push(entry); }

  function buildRegistry() {
    TABLES = [];

    /* ── Глаголы ── */
    var put = posterById('put');
    register({
      id: 'put', level: 'B1', group: 'Глаголы', emoji: '🍳', tone: 'c-lav',
      title: '15 “Put” Phrasal Verbs', ru: 'Фразовые глаголы с PUT',
      kind: 'phrasal', img: put && put.img,
      items: function () { return posterItems(put); }
    });

    register({
      id: 'aux', level: 'A1', group: 'Глаголы', emoji: '🧩', tone: 'c-pink',
      title: 'DO · DOES · DID · HAS · HAVE · HAD · BE · WILL', ru: 'Вспомогательные глаголы: правила и примеры',
      kind: 'aux',
      items: function () {
        var out = [];
        AUX_DETAILS.forEach(function (b) {
          b.examples.forEach(function (ex) {
            out.push({ en: ex.h.replace(/<\/?em>/g, ''), ru: ex.ru, ex: ex.h.replace(/<\/?em>/g, '') });
          });
        });
        return out;
      }
    });

    if (typeof PHRASAL100 !== 'undefined') {
      register({
        id: 'phrasal100', level: 'B1', group: 'Глаголы', emoji: '🔥', tone: 'c-peach',
        title: '100 Phrasal Verbs', ru: 'Фразовые глаголы: первая сотня',
        kind: 'cols',
        items: function () {
          return PHRASAL100.map(function (p) { return { en: p.pv, ru: p.ru, ex: p.ex, exru: p.exru, note: p.mean, mini: true }; });
        }
      });
    }

    /* ── Слова и выражения ── */
    var vocabPosters = postersOf(typeof VOCAB_POSTERS !== 'undefined' ? VOCAB_POSTERS : []);
    if (vocabPosters.length) {
      register({
        id: 'vocab', level: 'B1', hidden: true, group: 'Слова и выражения', emoji: '🎁', tone: 'c-blue',
        title: 'Important English Vocabulary', ru: 'Give, Make, Do, Take, Have, Get, Pay, Go, Come, Catch, Hold, Lose, Miss, Keep, Bring, Turn, Look, Run, Set, Break, Call',
        kind: 'vocabgrid', sections: vocabPosters,
        items: function () { var out = []; vocabPosters.forEach(function (p) { out = out.concat(posterItems(p)); }); return out; }
      });
    }

    var direction = posterById('direction');
    register({
      id: 'direction', level: 'A2', group: 'Слова и выражения', emoji: '🗺️', tone: 'c-yellow',
      title: 'Direction Words', ru: 'Как объяснить дорогу',
      kind: 'scenes', img: direction && direction.img,
      items: function () { return posterItems(direction); }
    });

    var freq = posterById('freq');
    register({
      id: 'freq', level: 'A2', group: 'Слова и выражения', emoji: '🍊', tone: 'c-mint',
      title: 'Frequency Adverbs', ru: 'Наречия частоты: как часто?',
      kind: 'donut', img: freq && freq.img,
      items: function () { return posterItems(freq); }
    });

    var spoken = posterById('spoken');
    register({
      id: 'spoken', level: 'B1', group: 'Слова и выражения', emoji: '💬', tone: 'c-lav',
      title: 'Common Spoken English Forms', ru: 'Разговорные сокращения: gonna, wanna, gotta…',
      kind: 'cols', img: spoken && spoken.img,
      items: function () { return posterItems(spoken); }
    });

    var family = posterById('family');
    register({
      id: 'family', level: 'A1', group: 'Слова и выражения', emoji: '👨‍👩‍👧', tone: 'c-peach',
      title: 'Family Words', ru: 'Слова семьи',
      kind: 'cols', img: family && family.img,
      items: function () { return posterItems(family); }
    });

    var synPosters = postersOf(typeof SYNONYM_POSTERS !== 'undefined' ? SYNONYM_POSTERS : []);
    if (synPosters.length) {
      register({
        id: 'synonyms', level: 'B1', group: 'Слова и выражения', emoji: '🔁', tone: 'c-cream',
        title: 'Word Swap', ru: 'Слова-связки: чем заменить простые слова',
        kind: 'vocabgrid', sections: synPosters,
        items: function () { var out = []; synPosters.forEach(function (p) { out = out.concat(posterItems(p)); }); return out; }
      });
    }

    var linking = posterById('linking');
    if (linking) {
      register({
        id: 'linking', level: 'B2', group: 'Слова и выражения', emoji: '🔗', tone: 'c-mint',
        title: 'Linking Words', ru: 'Связки для сочинений и IELTS',
        kind: 'cols', img: linking.img,
        items: function () { return posterItems(linking); }
      });
    }

    var conj = postersOf(typeof CONJ_POSTERS !== 'undefined' ? CONJ_POSTERS : []);
    if (conj.length) {
      register({
        id: 'conjunctions', level: 'B2', group: 'Слова и выражения', emoji: '🧷', tone: 'c-yellow',
        title: 'Conjunctions', ru: 'Союзы: причина, следствие, условие, время',
        kind: 'vocab', sections: conj,
        items: function () {
          var out = [];
          conj.forEach(function (p) {
            (p.items || []).forEach(function (it) {
              out.push({ en: it.w, ru: it.ru, ex: it.ex, exru: it.exru });
            });
          });
          return out;
        }
      });
    }

    /* ── Предлоги ── */
    var preps25 = posterById('preps25');
    if (preps25) {
      register({
        id: 'preps25', level: 'A2', group: 'Предлоги', emoji: '🧭', tone: 'c-cream',
        title: '25 Prepositions', ru: '25 предлогов — база одной таблицей',
        kind: 'scenes', img: preps25.img,
        items: function () { return posterItems(preps25); }
      });
    }
    if (typeof FIXED_PREPS !== 'undefined') {
      register({
        id: 'fixedpreps', level: 'A2', group: 'Предлоги', emoji: '📌', tone: 'c-blue',
        title: '100 Fixed Prepositions', ru: 'Устойчивые пары «слово + предлог»',
        kind: 'fixed',
        items: function () {
          return FIXED_PREPS.map(function (f) {
            return { en: f.word + ' ' + f.prep, ru: f.ru, ex: f.ex, exru: f.exru, word: f.word, prep: f.prep };
          });
        }
      });
    }
    ['inonatat', 'preps1', 'preps2'].forEach(function (id) {
      var p = posterById(id);
      if (!p) return;
      var titles = { inonatat: ['IN · ON · AT', 'Базовые предлоги места и времени'], preps1: ['Essential Prepositions · 1', 'Важные предлоги: часть 1'], preps2: ['Essential Prepositions · 2', 'Важные предлоги: часть 2'] };
      var lvlMap = { inonatat: 'A1', preps1: 'B1', preps2: 'A2' };
      var hideMap = { preps1: true, preps2: true };
      register({
        id: id, group: 'Предлоги', emoji: p.emoji, tone: 'c-yellow',
        title: titles[id][0], ru: titles[id][1],
        level: lvlMap[id], hidden: !!hideMap[id],
        kind: 'scenes',
        items: function () { return posterItems(p); }
      });
    });

    /* ── Фразы и диалоги ── */
    if (typeof PHRASES50 !== 'undefined') {
      register({
        id: 'phrases50', level: 'A2', group: 'Фразы и диалоги', emoji: '💬', tone: 'c-pink',
        title: '50 фраз мнения', ru: 'Согласие, несогласие, эмоции',
        kind: 'cols',
        items: function () { return PHRASES50.map(function (p) { return { en: p.en, ru: p.ru, ex: '' }; }); }
      });
    }
    if (typeof PREP_BANK !== 'undefined') {
      register({
        id: 'prepbank', level: 'B1', group: 'Предлоги', emoji: '📐', tone: 'c-blue',
        title: 'Essential Prepositions', ru: '23 предлога · 365 фраз с переводом',
        kind: 'prepbank',
        items: function () {
          var out = [];
          PREP_BANK.forEach(function (p) { p.items.forEach(function (it) { out.push({ en: it[0], ru: it[1], ex: '' }); }); });
          return out;
        }
      });
    }
    if (typeof IDO_BANK !== 'undefined') {
      register({
        id: 'idobank', level: 'A1', group: 'Фразы и диалоги', emoji: '🎯', tone: 'c-mint',
        title: 'I do · I eat · I wear', ru: '10 тем × 12 фраз — простые модели',
        kind: 'idobank',
        items: function () {
          var out = [];
          IDO_BANK.forEach(function (g) { g.items.forEach(function (it) { out.push({ en: it[0], ru: it[1], ex: '' }); }); });
          return out;
        }
      });
    }
    if (typeof WHO_QA !== 'undefined') {
      register({
        id: 'whoqa', level: 'A1', group: 'Фразы и диалоги', emoji: '❓', tone: 'c-lav',
        title: 'Who …?', ru: '12 вопросов с ответами',
        kind: 'whoqa',
        items: function () { return WHO_QA.map(function (w) { return { en: w.q, ru: w.ru, ex: w.a }; }); }
      });
    }
    if (typeof NB_PHRASES !== 'undefined') {
      register({
        id: 'phrases100', level: 'A2', group: 'Фразы и диалоги', emoji: '🗣️', tone: 'c-yellow',
        title: 'Разговорные фразы', ru: '100 живых фраз из тетради',
        kind: 'phrasebook',
        items: function () { return NB_PHRASES.map(function (p) { return { n: p.n, en: p.en, ru: p.ru, ex: '' }; }); }
      });
    }
    if (typeof DAYS_DATA !== 'undefined') {
      register({
        id: 'days', level: 'A1', group: 'Фразы и диалоги', emoji: '📅', tone: 'c-mint',
        title: 'Days of the Week', ru: 'Дни недели: откуда слово и как сказать',
        kind: 'days',
        items: function () {
          var out = [];
          DAYS_DATA.forEach(function (d) {
            d.exprs.forEach(function (e) { out.push({ en: e[0], ru: e[1], ex: '' }); });
          });
          return out;
        }
      });
    }
    if (typeof RESTAURANT_GROUPS !== 'undefined') {
      register({
        id: 'restaurant', level: 'A2', group: 'Фразы и диалоги', emoji: '🍽️', tone: 'c-peach',
        title: 'Café & Restaurant', ru: '100 фраз в кафе и ресторане',
        kind: 'vocab',
        sections: RESTAURANT_GROUPS.map(function (g, gi) {
          return {
            id: 'r-' + g.title, title_en: g.title, title_ru: '', emoji: '',
            items: g.items.map(function (it, ii) {
              return { w: it[0], ru: it[1], ex: '', emoji: (RESTO_EMOJI[gi] || [])[ii] || '' };
            })
          };
        }),
        items: function () {
          var out = [];
          RESTAURANT_GROUPS.forEach(function (g) { g.items.forEach(function (it) { out.push({ en: it[0], ru: it[1], ex: '' }); }); });
          return out;
        }
      });
    }
    /* 🧭 Грамматика A2–B1: 60 правил в 9 темах (grammar-data.js) */
    if (typeof GRAMMAR_THEMES !== 'undefined' && GRAMMAR_THEMES.length) {
      GRAMMAR_THEMES.forEach(function (t) {
        register({
          id: 'gram-' + t.id, level: 'A2', group: 'Грамматика A2–B1', emoji: t.emoji || '🧭', tone: t.tone || 'c-lav',
          title: t.title_en, ru: t.title_ru + (t.sub ? ' · ' + t.sub : ''),
          kind: 'rich',
          items: function () {
            return (t.rules || []).map(function (r) {
              return { en: r.title, ru: r.ru, formula: r.formula, ex: r.ex, exru: r.exru,
                emoji: r.emoji || '', badge: ('0' + r.n).slice(-2), note: (r.extra || []).join(' · ') };
            });
          }
        });
      });
    }
    /* 📚 Постеры с картинок с русским переводом (posters-ru-data.js) */
    if (typeof POSTERS_RU !== 'undefined' && POSTERS_RU.length) {
      POSTERS_RU.forEach(function (p) {
        register({
          id: p.id, level: p.level, group: p.group, emoji: p.emoji || '📚', tone: p.tone || 'c-cream',
          title: p.title, ru: p.ru || '', kind: p.matrix ? 'matrix' : 'rich', num: !!p.num, sections: p.sections || null, matrix: p.matrix || null,
          exLabel: (typeof p.exLabel !== 'undefined' ? p.exLabel : undefined),
          items: function () { return p.items || []; }
        });
      });
    }
  }

  function tableById(id) {
    for (var i = 0; i < TABLES.length; i++) if (TABLES[i].id === id) return TABLES[i];
    return null;
  }
  function countOf(t) {
    try { return (t.items() || []).length; } catch (e) { return 0; }
  }

  /* ───────────────────────── состояние + утилиты ──────────────────── */
  var state = {
    view: 'home',      // home | table | train | shots
    tableId: null,
    page: 0,           // для 100 Fixed Prepositions
    limit: 40,         // «показать ещё» для длинных списков
    shot: false,
    train: null,
    level: 'all',   // фильтр каталога: all | A1 | A2 | B1 | B2
    setup: { mode: 'blank', count: 10, order: 'shuffle', hard: false }
  };

  function syncTranslatePill() {
    var on = document.body.classList.contains('hide-ru');
    var pill = document.querySelector('[data-t-action="toggle-translate"]');
    if (pill) {
      pill.classList.toggle('on', on);
      pill.textContent = on ? '👁 Показать перевод' : '🙈 Скрыть перевод';
    }
  }
  function syncIpaPill() {
    var on = document.body.classList.contains('hide-ipa');
    var pill = document.querySelector('[data-t-action="toggle-ipa"]');
    if (pill) {
      pill.classList.toggle('on', !on);
      pill.textContent = '[ə] Транскрипция';
      pill.setAttribute('aria-pressed', on ? 'false' : 'true');
    }
  }

  /* ─────────────────────────── главный экран ──────────────────────── */
  function renderHome() {
    state.view = 'home'; state.tableId = null;
    var box = document.getElementById('tablesHome');
    var detail = document.getElementById('tablesDetail');
    if (!box) return;
    if (detail) { detail.hidden = true; detail.innerHTML = ''; }
    box.hidden = false;

    var visible = TABLES.filter(function (t) { return !t.hidden; });
    var byLevel = state.level === 'all' ? visible : visible.filter(function (t) { return t.level === state.level; });
    var groups = [];
    byLevel.forEach(function (t) {
      if (!groups.some(function (g) { return g.name === t.group; })) groups.push({ name: t.group, list: [] });
      groups.filter(function (g) { return g.name === t.group; })[0].list.push(t);
    });

    var shots = TABLES.filter(function (t) { return t.img; });
    var html = '<div class="t-head"><h2>🗂 Мои таблицы</h2>' +
      '<p>Все плакаты и таблицы собраны здесь — отдельно от рассказов. ' +
      'Выбери таблицу: внутри есть режим тренировки, скрытие перевода и транскрипция.</p></div>';
    var LV = [['all', '📚 Все', ''], ['A1', '🟢 A1', 'Старт'], ['A2', '🔵 A2', 'База'], ['B1', '🟡 B1', 'Средний'], ['B2', '🟠 B2', 'Продвинутый']];
    html += '<div class="filter-row t-level-row">';
    LV.forEach(function (l) {
      html += '<button type="button" class="filter-btn' + (state.level === l[0] ? ' active' : '') + '" data-t-action="level" data-id="' + l[0] + '"' +
        (l[2] ? ' title="' + l[2] + '"' : '') + '>' + l[1] + '</button>';
    });
    html += '</div>';
    if (state.level !== 'all') {
      html += '<div class="t-note" style="margin:0 0 14px;">' + esc(state.level) + ' — ' + byLevel.length +
        ' ' + plural(byLevel.length, 'таблица', 'таблицы', 'таблиц') + '. <button type="button" class="t-pill" data-t-action="level" data-id="all">Показать все</button></div>';
    }
    if (shots.length) {
      html += '<div class="t-toolbar"><button type="button" class="t-pill" data-t-action="shots">📷 Мои скрины (' + shots.length + ')</button></div>';
    }

    groups.forEach(function (g) {
      html += '<h3 class="t-group-title">' + esc(groupEmoji(g.name)) + ' ' + esc(g.name) +
        ' <span class="count">' + g.list.length + '</span></h3>';
      html += '<div class="t-grid">';
      g.list.forEach(function (t) {
        var n = countOf(t);
        html += '<button type="button" class="t-card ' + (t.tone || 'c-cream') + '" data-t-action="open" data-id="' + esc(t.id) + '">' +
          '<span class="tc-emoji">' + t.emoji + '</span>' +
          '<span class="tc-title">' + esc(t.title) + '</span>' +
          '<span class="tc-desc">' + esc(t.ru) + '</span>' +
          (t.level ? '<span class="tc-level lv-' + t.level.toLowerCase() + '">' + t.level + '</span>' : '') +
          '<span class="tc-meta">' + n + ' ' + plural(n, 'строка', 'строки', 'строк') + '</span>' +
          '<span class="tc-bar"><i style="width:' + Math.min(96, 30 + Math.round(Math.log2(n + 1) * 12)) + '%"></i></span>' +
          '</button>';
      });
      html += '</div>';
    });

    html += '<div class="t-note" style="margin-top:18px;">💡 Совет: включи «🙈 Скрыть перевод» — и таблица превращается в проверку себя. ' +
      'А «✏️ Тренировка» соберёт вопросы по этой же таблице.</div>';

    box.innerHTML = html;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function plural(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
  }
  function groupEmoji(name) {
    return { 'Глаголы': '⚡', 'Слова и выражения': '🧺', 'Предлоги': '🧭', 'Фразы и диалоги': '💬' }[name] || '📚';
  }

  /* ───────────────────── «📷 Мои скрины» — галерея ─────────────────── */
  function renderShots() {
    state.view = 'shots'; state.tableId = null;
    var home = document.getElementById('tablesHome');
    var detail = document.getElementById('tablesDetail');
    if (!detail || !home) return;
    home.hidden = true; detail.hidden = false;
    var shots = TABLES.filter(function (t) { return t.img; });
    var html = '<button type="button" class="t-back" data-t-action="home">← Все таблицы</button>';
    html += '<div class="t-table-head"><h2>📷 Мои скрины</h2>' +
      '<p class="sub">Оригинальные плакаты, с которых собраны таблицы: ' + shots.length + ' шт. ' +
      'Нажми на карточку — откроется таблица, на картинку — оригинал.</p></div>';
    html += '<div class="t-shots">';
    shots.forEach(function (t) {
      html += '<div class="t-shot">' +
        '<button type="button" class="t-shot-open" data-t-action="open" data-id="' + esc(t.id) + '">' +
        '<img src="' + esc(t.img) + '" alt="' + esc(t.title) + '" loading="lazy">' +
        '<span class="t-shot-title">' + t.emoji + ' ' + esc(t.title) + '</span>' +
        '</button>' +
        '<a class="t-shot-link" href="' + esc(t.img) + '" target="_blank" rel="noopener">🔍 Открыть оригинал</a>' +
        '</div>';
    });
    html += '</div>';
    detail.innerHTML = html;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ─────────────────────── экран одной таблицы ────────────────────── */
  function openTable(id) {
    var t = tableById(id);
    if (!t) return;
    state.tableId = id; state.view = 'table'; state.page = 0; state.limit = 40; state.shot = false;
    state.prep = null; state.ido = null;
    state.train = null;
    renderDetail();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toolbarHtml(t) {
    var v = state.view;
    var html = '<div class="t-toolbar">';
    html += '<button type="button" class="t-pill' + (v === 'table' ? ' on' : '') + '" data-t-action="view" data-view="table">📖 Таблица</button>';
    html += '<button type="button" class="t-pill' + (v === 'train' ? ' on' : '') + '" data-t-action="view" data-view="train">✏️ Тренировка</button>';
    html += '</div><div class="t-toolbar">';
    html += '<button type="button" class="t-pill" data-t-action="toggle-translate">🙈 Скрыть перевод</button>';
    html += '<button type="button" class="t-pill' + (document.body.classList.contains('hide-ipa') ? '' : ' on') + '" data-t-action="toggle-ipa" aria-pressed="true">[ə] Транскрипция</button>';
    if (t.img) html += '<button type="button" class="t-pill" data-t-action="screenshot">📷 Мой скрин</button>';
    html += '</div>';
    if (state.shot && t.img) {
      html += '<div class="t-screenshot-wrap"><a class="t-screenshot-btn" href="' + esc(t.img) + '" target="_blank" rel="noopener">🔍 Открыть оригинал</a>' +
        '<img class="t-screenshot-img" src="' + esc(t.img) + '" alt="Оригинальный скрин: ' + esc(t.title) + '" loading="lazy"></div>';
    }
    return html;
  }

  function renderDetail() {
    var t = tableById(state.tableId);
    var home = document.getElementById('tablesHome');
    var detail = document.getElementById('tablesDetail');
    if (!t || !detail) return;
    if (home) home.hidden = true;
    detail.hidden = false;

    var html = '<button type="button" class="t-back" data-t-action="home">← Все таблицы</button>';
    html += '<div class="t-table-head"><h2>' + esc(t.title) + '</h2><p class="sub">' + esc(t.ru) + '</p></div>';
    html += toolbarHtml(t);
    if (state.view === 'table') html += '<div class="t-view">' + viewTableHtml(t) + '</div>';
    else if (state.view === 'train') html += renderTrainer(t);

    detail.innerHTML = html;
    syncTranslatePill(); syncIpaPill();
  }

  /* ───────────────────────── виды таблиц ─────────────────────────── */
  function viewTableHtml(t) {
    var lead = '';
    if (LEAD_ART[t.id]) {
      lead = '<div class="t-lead-art">' + LEAD_ART[t.id]() +
        (LEAD_CAPTION[t.id] ? '<div class="lead-cap">' + esc(LEAD_CAPTION[t.id]) + '</div>' : '') + '</div>';
    }
    return lead + kindHtml(t);
  }

  function kindHtml(t) {
    switch (t.kind) {
      case 'phrasal': return viewPhrasal(t);
      case 'rich': return viewRich(t);
      case 'matrix': return viewMatrix(t);
      case 'scenes': return viewScenes(t);
      case 'donut': return viewDonuts(t);
      case 'fixed': return viewFixed(t);
      case 'phrasebook': return viewPhrasebook(t);
      case 'prepbank': return viewPrepBank(t);
      case 'idobank': return viewIdoBank(t);
      case 'whoqa': return viewWhoQa(t);
      case 'aux': return auxGridHtml() + '<div class="t-section"><h3>📋 Подробно по формам</h3></div>' + viewAux(t);
      case 'vocab': return viewVocabSections(t);
      case 'vocabgrid': return viewVocabGrid(t);
      case 'days': return viewDays(t);
      default: return viewCols(t);
    }
  }

  /* Две колонки (как Give / Keep) */
  function viewCols(t, itemsOverride) {
    var items = (itemsOverride || t.items()).slice(0, state.limit);
    var all = itemsOverride || t.items();
    var half = Math.ceil(items.length / 2);
    var cols = [items.slice(0, half), items.slice(half)];
    var html = '<div class="t-cols">';
    cols.forEach(function (col, ci) {
      if (!col.length) return;
      var from = ci * half + 1, to = ci * half + col.length;
      html += '<div class="t-col">' +
        '<div class="t-col-head"><b>' + from + '–' + to + '</b><span>' + col.length + ' ' + plural(col.length, 'выражение', 'выражения', 'выражений') + '</span></div>';
      col.forEach(function (it) {
        html += itemHtml(it);
      });
      html += '</div>';
    });
    html += '</div>';
    if (all.length > items.length) {
      html += '<div style="text-align:center;margin:14px 0;"><button type="button" class="t-pill" data-t-action="more">⬇ Показать ещё (' + (all.length - items.length) + ')</button></div>';
    }
    return html;
  }


  /* 📚 Богатые карточки новых плакатов (kind 'rich'): секции, номера, выделение ключевой фразы */

  /* 📊 Матрица сокращений (kind 'matrix') — как aux-таблица be/do/have */
  function viewMatrix(t) {
    var m = t.matrix;
    if (!m) return '';
    var html = '<div class="t-section aux-block"><h3>' + esc(t.emoji || '') + ' ' + esc(t.title) + '</h3>';
    if (m.note) html += '<div class="t-note">➕ ' + esc(m.note) + '</div>';
    html += '<div class="aux-grid mx4">';
    html += '<div class="aux-cell aux-head aux-head-who">' + esc(m.corner || 'что · где') + '</div>';
    (m.cols || []).forEach(function (c) {
      html += '<div class="aux-cell aux-head"><b>' + esc(c.name) + '</b><span>' + esc(c.hint) + '</span></div>';
    });
    (m.rows || []).forEach(function (row) {
      html += '<div class="aux-cell aux-who"><b>' + esc(row.label) + '</b>' +
        (row.ru ? '<span class="mx-who-ru ru">' + esc(row.ru) + '</span>' : '') + '</div>';
      (row.cells || []).forEach(function (cell) {
        if (!cell) {
          html += '<div class="aux-cell aux-form-cell mx-empty">—</div>';
        } else {
          html += '<div class="aux-cell aux-form-cell mx-cell" data-t-action="speak" data-text="' + esc(cell.en) +
            '" title="Прослушать: ' + esc(cell.en) + '">' + auxArrow() +
            '<div class="aux-form">' + esc(cell.en) + '</div>' +
            (cell.ex ? '<div class="aux-ex">' + esc(cell.ex) + '</div>' : '') +
            (cell.exru ? '<div class="aux-ex mx-exru ru">' + esc(cell.exru) + '</div>' : '') +
            '</div>';
        }
      });
    });
    html += '</div>';
    if (m.hint) html += '<div class="t-note aux-hint">💡 ' + esc(m.hint) + '</div>';
    html += '</div>';
    return html;
  }

  function hlRich(escapedText, hl) {
    var h = String(hl || '').trim();
    if (!h) return escapedText;
    try {
      var re = new RegExp(esc(h).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      return escapedText.replace(re, function (m) { return '<b class="t-rich-hl">' + m + '</b>'; });
    } catch (e) { return escapedText; }
  }
  function exLabelOf(t, it) {
    if (typeof it.exLabel !== 'undefined') return it.exLabel;
    if (typeof t.exLabel !== 'undefined') return t.exLabel;
    return 'Example:';
  }
  function viewRich(t) {
    var all = t.items() || [];
    var groups = [];
    if (t.sections && t.sections.length) {
      var idx = 0;
      t.sections.forEach(function (s) {
        var n = Math.max(0, s.n || 0);
        groups.push({ name: s.name || '', emoji: s.emoji || '', hint: s.hint || '', items: all.slice(idx, idx + n) });
        idx += n;
      });
      if (idx < all.length) groups.push({ name: '', emoji: '', hint: '', items: all.slice(idx) });
    } else {
      groups.push({ name: '', emoji: '', hint: '', items: all });
    }
    var html = '', gnum = 0;
    groups.forEach(function (g) {
      if (g.name) {
        html += '<div class="t-section"><h3>' + (g.emoji ? esc(g.emoji) + ' ' : '') + esc(g.name) +
          ' <span class="badge">' + g.items.length + '</span></h3></div>' +
          (g.hint ? '<div class="t-note">' + esc(g.hint) + '</div>' : '');
      }
      html += '<div class="t-ph-grid">';
      g.items.forEach(function (it) {
        gnum++;
        var badge = it.badge || (t.num ? String(gnum) : '');
        var art = it.emoji ? '<div class="art">' + esc(it.emoji) + '</div>' :
          '<div class="art pv-art">' + pvMini(it.en) + '</div>';
        html += '<div class="t-ph t-rich-card">' +
          (badge ? '<div class="t-rich-num">' + esc(badge) + '</div>' : '') +
          art +
          '<div class="bar">' + hlRich(esc(cap(it.en)), it.hl) + '</div>' +
          (it.formula ? '<div class="t-rich-formula">' + esc(it.formula) + '</div>' : '') +
          (ipa(it.en) ? '<div class="ipa t-ipa">[' + esc(ipa(it.en)) + ']</div>' : '') +
          (it.sub ? '<div class="en">' + esc(it.sub) + '</div>' : '') +
          (it.ru ? '<div class="t-ph-ru ru">' + esc(it.ru) + '</div>' : '');
        if (it.ex) {
          var lbl = exLabelOf(t, it);
          var exHl = (it.hl && String(it.ex).toLowerCase().indexOf(String(it.hl).toLowerCase()) !== -1) ? it.hl : it.en;
          html += '<div class="exbox">' + (lbl ? '<b>' + esc(lbl) + '</b> ' : '') + hlRich(esc(it.ex), exHl) +
            (it.exru ? '<div class="ru" style="margin-top:4px;">' + esc(it.exru) + '</div>' : '') + '</div>';
        }
        if (it.note) html += '<div class="t-rich-note">💡 ' + esc(it.note) + '</div>';
        html += '<div class="say">' + sayBtn(it.en, '🔊') + (it.ex ? sayBtn(it.ex, '🔈') : '') + '</div>' +
          '</div>';
      });
      html += '</div>';
    });
    return html;
  }

  function accentOf(word) {
    var k = String(word || '').toLowerCase().replace(/\s*·.*$/, '').trim();
    return EMOJI_ACCENT[k] || '';
  }

  function itemHtml(it) {
    var acc = it.emoji || accentOf(it.en);
    var mini = it.mini ? '<span class="pv-inline" aria-hidden="true">' + pvMini(it.en) + '</span>' : '';
    var html = '<div class="t-item"><div class="w">' + mini +
      (acc ? '<span class="emo-acc" aria-hidden="true">' + acc + '</span>' : '') + esc(it.en) + '</div>';
    html += ipaTag(it.en);
    if (it.ru) html += '<div class="ru">' + esc(it.ru) + '</div>';
    if (it.ex) html += '<div class="ex">“' + esc(it.ex) + '”' + (it.exru ? '<span class="ru">' + esc(it.exru) + '</span>' : '') + '</div>';
    html += '<div style="margin-top:6px;">' + sayBtn(it.en, '🔊') + (it.ex ? ' ' + sayBtn(it.ex, '🔈') : '') + '</div>';
    html += '</div>';
    return html;
  }

  /* Карточки с иллюстрациями (предлоги, направления) */
  function viewScenes(t) {
    var items = t.items();
    var html = '<div class="t-scene-grid">';
    items.forEach(function (it, i) {
      var word = String(it.en || '').replace(/ · .*$/, '');
      html += '<div class="t-scene"><div class="num">' + (i + 1) + '</div>' +
        '<h4>' + esc(word) + '</h4>' +
        '<div class="art">' + sceneFor(word, t.emoji) + '</div>' +
        '<div class="sent">' + highlightWord(it.ex || it.en, word) + '</div>' +
        (ipa(it.ex || it.en) ? '<div class="ipa">[' + esc(ipa(it.ex || it.en)) + ']</div>' : '') +
        '<div class="t-scene-ru ru">' + esc(it.exru || it.ru) + '</div>' +
        '<div class="say">' + sayBtn(it.ex || it.en, '🔊') + sayBtn(word, '🔈') + '</div>' +
        '</div>';
    });
    html += '</div>';
    return html;
  }

  /* Карточки фразовых глаголов (PUT) */
  function viewPhrasal(t) {
    var items = t.items();
    var html = '<div class="t-ph-grid">';
    items.forEach(function (it) {
      var meta = PUT_META[String(it.en).toLowerCase()] || { emoji: '🔹', en: '' };
      var ex = it.ex || '';
      var exHtml = esc(ex);
      var key = String(it.en);
      if (key) {
        var re = new RegExp(esc(key).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        exHtml = exHtml.replace(re, function (m) { return '<b>' + m + '</b>'; });
      }
      html += '<div class="t-ph">' +
        '<div class="art pv-art">' + pvMini(it.en) + '</div>' +
        '<div class="bar">' + esc(cap(it.en)) + '</div>' +
        (ipa(it.en) ? '<div class="ipa">[' + esc(ipa(it.en)) + ']</div>' : '') +
        (meta.en ? '<div class="en">' + esc(meta.en) + '</div>' : '') +
        '<div class="t-ph-ru ru">' + esc(it.ru) + '</div>' +
        (it.ex ? '<div class="exbox"><b>Example:</b> ' + exHtml + (it.exru ? '<div class="ru" style="margin-top:4px;">' + esc(it.exru) + '</div>' : '') + '</div>' : '') +
        '<div class="say">' + sayBtn(it.en, '🔊') + (it.ex ? sayBtn(it.ex, '🔈') : '') + '</div>' +
        '</div>';
    });
    html += '</div>';
    return html;
  }

  /* Наречия частоты — пончики с процентами */
  function viewDonuts(t) {
    var items = t.items();
    var html = '<div class="t-donut-grid">';
    items.forEach(function (it, i) {
      var m = String(it.en).match(/(\d+)\s*%/);
      var pct = m ? Math.min(100, parseInt(m[1], 10)) : 50;
      var word = String(it.en).replace(/\s*·\s*.*$/, '');
      var donEm = DONUT_EMOJI[String(word).toLowerCase().replace(/\s*·.*$/, '').trim()] || '';
      html += '<div class="t-donut"><div class="num">' + (i + 1) + '</div>' +
        (donEm ? '<div class="donut-emo" aria-hidden="true">' + donEm + '</div>' : '') +
        '<h4>' + esc(word) + '</h4>' +
        '<div class="ring" style="--p:' + pct + '" data-p="' + pct + '%"></div>' +
        '<div class="t-donut-ru ru">' + esc(it.ru) + '</div>' +
        (it.ex ? '<div class="ex">“' + highlightWord(it.ex, word) + '”' + (it.exru ? '<div class="ru" style="font-size:.82rem;margin-top:3px;">' + esc(it.exru) + '</div>' : '') + '</div>' : '') +
        (ipa(it.ex || word) ? '<div class="ipa">[' + esc(ipa(it.ex || word)) + ']</div>' : '') +
        '<div class="say" style="margin-top:8px;">' + sayBtn(it.ex || word, '🔊') + '</div>' +
        '</div>';
    });
    html += '</div>';
    return html;
  }

  /* 100 Fixed Prepositions — «бумажная» таблица с постранично */
  var FIXED_PAGE = 25;
  /* ── Essential Prepositions: 18 предлогов × 20 фраз ─────────────── */
  function hlPrep(text, prep) {
    var safe = esc(text);
    try {
      return safe.replace(new RegExp('\\b(' + prep + ')\\b', 'i'), '<b class="pb-hl">$1</b>');
    } catch (err) { return safe; }
  }
  function viewPrepBank(t) {
    if (!state.prep) state.prep = PREP_BANK[0].id;
    var cur = PREP_BANK.filter(function (p) { return p.id === state.prep; })[0] || PREP_BANK[0];
    var html = '<div class="pb-note">📐 <b>Essential Prepositions</b> — 23 предлога: 18 основных по 20 фраз плюс 5 редких ' +
      '(within, beyond, across, around, behind). Предлог подсвечен в предложении, у каждой фразы перевод и 🔊.</div>';
    html += '<div class="pb-pills">';
    PREP_PAGES.forEach(function (pg) {
      html += '<div class="pb-pill-group"><span class="pb-pill-title">' + esc(pg.title) + '</span>';
      pg.ids.forEach(function (id) {
        var p = PREP_BANK.filter(function (x) { return x.id === id; })[0];
        if (!p) return;
        html += '<button type="button" class="filter-btn' + (id === cur.id ? ' active' : '') + '" data-t-action="prep" data-id="' + esc(id) + '">' + p.emoji + ' ' + esc(p.prep) + '</button>';
      });
      html += '</div>';
    });
    html += '</div>';
    html += '<div class="pb-head ' + (cur.tone || '') + '"><div class="pb-big">' + esc(cur.prep) + '</div>' +
      '<div class="pb-head-txt"><div class="pb-ru ru">' + esc(cur.ru) + '</div><div class="pb-rule">' + esc(cur.rule) + '</div></div>' +
      '<div class="pb-count">' + cur.items.length + '</div></div>';
    html += '<div class="np-sheet"><div class="np-rows">';
    cur.items.forEach(function (it, i) {
      html += '<div class="np-row">' +
        '<div class="np-n">' + (i + 1) + '</div>' +
        '<div class="np-body"><div class="pb-en">' + hlPrep(it[0], cur.prep) + '</div>' +
        '<div class="np-ru ru">' + esc(it[1]) + '</div></div>' +
        '<div class="np-say">' + sayBtn(it[0], '🔊') + '</div></div>';
    });
    html += '</div></div>';
    return html;
  }

  /* ── «I + глагол + слово» ───────────────────────────────────────── */
  function viewIdoBank(t) {
    if (!state.ido) state.ido = IDO_BANK[0].id;
    var cur = IDO_BANK.filter(function (g) { return g.id === state.ido; })[0] || IDO_BANK[0];
    var html = '<div class="pb-note">🎯 Простые модели на каждый день: <b>I eat rice · I go by bus · I wear a shirt</b>. ' +
      'Выбери тему — 12 готовых фраз с переводом и 🔊.</div>';
    html += '<div class="pb-pills"><div class="pb-pill-group">';
    IDO_BANK.forEach(function (g) {
      html += '<button type="button" class="filter-btn' + (g.id === cur.id ? ' active' : '') + '" data-t-action="ido" data-id="' + esc(g.id) + '">' + g.emoji + ' ' + esc(g.q.replace('?', '')) + '</button>';
    });
    html += '</div></div>';
    html += '<div class="pb-head ' + (cur.tone || '') + '"><div class="pb-big pb-big-q">' + esc(cur.q) + '</div>' +
      '<div class="pb-head-txt"><div class="pb-ru ru">' + esc(cur.ru) + '</div></div>' +
      '<div class="pb-count">' + cur.items.length + '</div></div>';
    html += '<div class="np-sheet"><div class="np-rows">';
    cur.items.forEach(function (it, i) {
      var en = it[0];
      var m = en.match(/^I\s+([A-Za-z-]+)\s+(.+?)\.$/);
      var body = m ? ('I ' + m[1] + ' <b class="pb-hl">' + esc(m[2]) + '</b>.') : esc(en);
      html += '<div class="np-row">' +
        '<div class="np-n">' + (i + 1) + '</div>' +
        '<div class="np-body"><div class="pb-en">' + body + '</div>' +
        '<div class="np-ru ru">' + esc(it[1]) + '</div></div>' +
        '<div class="np-say">' + sayBtn(en, '🔊') + '</div></div>';
    });
    html += '</div></div>';
    return html;
  }

  /* ── Who …? вопросы и ответы ────────────────────────────────────── */
  function viewWhoQa(t) {
    var html = '<div class="pb-note">❓ Вопросы <b>Who …?</b> и готовые ответы. Вопрос подсвечен, ответ — зелёным, оба можно послушать.</div>';
    html += '<div class="who-grid">';
    WHO_QA.forEach(function (w, i) {
      html += '<div class="who-card">' +
        '<div class="who-n">' + (i + 1) + '</div>' +
        '<div class="who-q"><b class="pb-hl">Who</b> ' + esc(w.q.replace(/^Who\s*/, '')) + '</div>' +
        '<div class="who-down" aria-hidden="true"><span></span></div>' +
        '<div class="who-a">' + esc(w.a) + '</div>' +
        '<div class="who-ru ru">' + esc(w.ru) + '</div>' +
        '<div class="who-say">' + sayBtn(w.q, '🔊') + ' ' + sayBtn(w.a, '🔈') + '</div>' +
        '</div>';
    });
    html += '</div>';
    return html;
  }

  /* Разговорные фразы из тетради: номер в кружке, курсив, перевод */
  var NB_PAGE = 20;
  function viewPhrasebook(t) {
    var all = t.items();
    var pages = Math.ceil(all.length / NB_PAGE);
    var html = '<div class="np-note">📓 Фразы записаны как в тетради, со своими номерами. ' +
      'Всего <b>' + all.length + '</b> — пять страниц по 20 фраз, как в тетради.</div>';
    if (state.page === 'all') {
      html += pagerHtml(pages) + npListHtml(all);
      return html;
    }
    var start = state.page * NB_PAGE;
    html += pagerHtml(pages) + npListHtml(all.slice(start, start + NB_PAGE));
    return html;
  }
  function npListHtml(items) {
    var html = '<div class="np-sheet"><div class="np-rows">';
    items.forEach(function (it) {
      var ip = ipa(it.en);
      html += '<div class="np-row">' +
        '<div class="np-n">' + it.n + '</div>' +
        '<div class="np-body"><div class="np-en">' + esc(it.en) + '</div>' +
        (ip ? '<div class="np-ipa">[' + esc(ip) + ']</div>' : '') +
        '<div class="np-ru ru">' + esc(it.ru) + '</div></div>' +
        '<div class="np-say">' + sayBtn(it.en, '🔊') + '</div>' +
        '</div>';
    });
    html += '</div></div>';
    return html;
  }

  function viewFixed(t) {
    var items = t.items();
    var pages = Math.ceil(items.length / FIXED_PAGE);
    if (state.page === 'all') {
      var htmlAll = fixedTableHtml(items, 0, true);
      return pagerHtml(pages) + htmlAll;
    }
    var start = state.page * FIXED_PAGE;
    return pagerHtml(pages) + fixedTableHtml(items.slice(start, start + FIXED_PAGE), start, false);
  }
  function pagerHtml(pages) {
    var html = '<div class="t-pager">';
    html += '<button type="button" class="t-pill' + (state.page === 'all' ? ' on' : '') + '" data-t-action="page" data-page="all">Все</button>';
    for (var i = 0; i < pages; i++) {
      html += '<button type="button" class="t-pill' + (state.page === i ? ' on' : '') + '" data-t-action="page" data-page="' + i + '">Стр. ' + (i + 1) + '</button>';
    }
    html += '</div>';
    return html;
  }
  function fixedTableHtml(items, offset, showTitle) {
    var html = '<div class="tf-wrap">';
    if (showTitle) html += '<div class="tf-title">100 Fixed Prepositions</div>';
    html += '<table class="tf-table"><thead><tr><th>No.</th><th>Word</th><th>Prep.</th><th>Example</th></tr></thead><tbody>';
    items.forEach(function (it, i) {
      var exHtml = esc(it.ex || '').replace(new RegExp('\\b' + esc(it.prep || '') + '\\b', 'i'),
        function (m) { return '<b style="color:#b52a1f;">' + m + '</b>'; });
      html += '<tr>' +
        '<td class="n">' + (offset + i + 1) + '.</td>' +
        '<td class="w"><b>' + esc(it.word) + '</b>' +
        (ipa(it.word) ? '<span class="ipa">[' + esc(ipa(it.word)) + ']</span>' : '') +
        '<div class="tf-ru ru">' + esc(it.ru) + '</div></td>' +
        '<td class="p">' + (PREP_EMOJI[String(it.prep || '').toLowerCase()] ? '<span class="emo-acc" aria-hidden="true">' + PREP_EMOJI[String(it.prep || '').toLowerCase()] + '</span>' : '') + esc(it.prep) + '</td>' +
        '<td>' + exHtml + '<div class="tf-ru ru">' + esc(it.exru || '') + '</div>' +
        '<div class="say">' + sayBtn((it.word || '') + ' ' + (it.prep || ''), '🔊') + ' ' + sayBtn(it.ex || '', '🔈') + '</div></td>' +
        '</tr>';
    });
    html += '</tbody></table></div>';
    return html;
  }

  /* DO / DOES / DID … — большие блоки */
  /* ── 🧩 Вспомогательные глаголы: таблица «кто → форма» + примеры ──── */
  var AUX_GRID = [
    {
      key: 'present',
      title: 'Настоящее время · Present Simple',
      note: 'I do / he does · I am / she is · I have / she has',
      cols: [
        { head: 'be', ru: 'быть', forms: ['am', 'is', 'are'] },
        { head: 'do', ru: 'делать (вопрос, «не»)', forms: ['do', 'does', 'do'] },
        { head: 'have', ru: 'иметь', forms: ['have', 'has', 'have'] }
      ],
      rows: [
        { who: ['I'], ex: ['I am tired.', 'I do my homework.', 'I have a pen.'] },
        { who: ['he', 'she', 'it'], ex: ['She is a teacher.', 'He does his work.', 'She has a new phone.'] },
        { who: ['you', 'we', 'they'], ex: ['They are my friends.', 'We do it together.', 'They have two children.'] }
      ]
    },
    {
      key: 'past',
      title: 'Прошедшее время · Past Simple',
      note: 'was / were · did (для всех лиц) · had (для всех лиц)',
      cols: [
        { head: 'be', ru: 'был, была, были', forms: ['was', 'was', 'were'] },
        { head: 'do', ru: 'делал (вопрос, «не»)', forms: ['did', 'did', 'did'] },
        { head: 'have', ru: 'имел', forms: ['had', 'had', 'had'] }
      ],
      rows: [
        { who: ['I'], ex: ['I was late.', 'I did it yesterday.', 'I had breakfast at seven.'] },
        { who: ['he', 'she', 'it'], ex: ['He was at home.', 'She did her best.', 'He had a cold last week.'] },
        { who: ['you', 'we', 'they'], ex: ['We were happy.', 'They did nothing.', 'We had a good time.'] }
      ]
    },
    {
      key: 'future',
      title: 'Будущее время · Future Simple',
      note: 'will be / will do / will have · will одинаков для всех лиц',
      cols: [
        { head: 'be', ru: 'будет (will be)', forms: ['will be', 'will be', 'will be'] },
        { head: 'do', ru: 'будет делать (will do)', forms: ['will do', 'will do', 'will do'] },
        { head: 'have', ru: 'будет иметь (will have)', forms: ['will have', 'will have', 'will have'] }
      ],
      rows: [
        { who: ['I'], ex: ['I will be at home.', 'I will do my homework.', 'I will have time.'] },
        { who: ['he', 'she', 'it'], ex: ['She will be a teacher.', 'He will do his work.', 'She will have a new phone.'] },
        { who: ['you', 'we', 'they'], ex: ['They will be my friends.', 'We will do it together.', 'They will have two children.'] }
      ]
    },
    {
      key: 'present-perfect',
      title: 'Настоящее завершённое · Present Perfect',
      note: 'have / has + V3: have been · have done · have had',
      cols: [
        { head: 'be', ru: 'был когда-то (have been)', forms: ['have been', 'has been', 'have been'] },
        { head: 'do', ru: 'сделал (have done)', forms: ['have done', 'has done', 'have done'] },
        { head: 'have', ru: 'имел (have had)', forms: ['have had', 'has had', 'have had'] }
      ],
      rows: [
        { who: ['I'], ex: ['I have been to London.', 'I have done my homework.', 'I have had breakfast.'] },
        { who: ['he', 'she', 'it'], ex: ['She has been a teacher for ten years.', 'He has done his work.', 'She has had a cold.'] },
        { who: ['you', 'we', 'they'], ex: ['They have been my friends for years.', 'We have done it together.', 'They have had two children.'] }
      ]
    },
    {
      key: 'past-perfect',
      title: 'Прошедшее завершённое · Past Perfect',
      note: 'had + V3 для всех лиц: had been · had done · had had',
      cols: [
        { head: 'be', ru: 'был раньше (had been)', forms: ['had been', 'had been', 'had been'] },
        { head: 'do', ru: 'сделал раньше (had done)', forms: ['had done', 'had done', 'had done'] },
        { head: 'have', ru: 'имел раньше (had had)', forms: ['had had', 'had had', 'had had'] }
      ],
      rows: [
        { who: ['I'], ex: ['I had been to London before.', 'I had done my homework before dinner.', 'I had had breakfast before seven.'] },
        { who: ['he', 'she', 'it'], ex: ['She had been a teacher before 2020.', 'He had done his work before noon.', 'She had had a cold before the trip.'] },
        { who: ['you', 'we', 'they'], ex: ['They had been friends before school.', 'We had done it together before.', 'They had had two children before moving.'] }
      ]
    },
    {
      key: 'future-perfect',
      title: 'Будущее завершённое · Future Perfect',
      note: 'will have + V3 для всех лиц: will have been · will have done · will have had',
      cols: [
        { head: 'be', ru: 'побывал к тому времени (will have been)', forms: ['will have been', 'will have been', 'will have been'] },
        { head: 'do', ru: 'сделает к тому времени (will have done)', forms: ['will have done', 'will have done', 'will have done'] },
        { head: 'have', ru: 'будет иметь к тому времени (will have had)', forms: ['will have had', 'will have had', 'will have had'] }
      ],
      rows: [
        { who: ['I'], ex: ['I will have been to London by June.', 'I will have done my homework by evening.', 'I will have had breakfast by eight.'] },
        { who: ['he', 'she', 'it'], ex: ['She will have been a teacher for ten years by May.', 'He will have done his work by noon.', 'She will have had lunch by two.'] },
        { who: ['you', 'we', 'they'], ex: ['They will have been friends for years by then.', 'We will have done it together by Friday.', 'They will have had two children by then.'] }
      ]
    }
  ];

  /* Примеры: три формы × три лица */
  var AUX_EXAMPLES = [
    { head: 'be · настоящее', emoji: '🅱️', items: [
      ['I am tired.', 'Я устал.'],
      ['She is a teacher.', 'Она учитель.'],
      ['They are my friends.', 'Они мои друзья.']
    ] },
    { head: 'be · прошедшее', emoji: '⏮️', items: [
      ['I was late.', 'Я опоздал.'],
      ['He was at home.', 'Он был дома.'],
      ['We were happy.', 'Мы были счастливы.']
    ] },
    { head: 'do · настоящее', emoji: '🛠️', items: [
      ['I do my homework every day.', 'Я делаю домашнее задание каждый день.'],
      ['She does the shopping on Fridays.', 'Она ходит за продуктами по пятницам.'],
      ['Do you like tea?', 'Ты любишь чай?']
    ] },
    { head: 'do · прошедшее', emoji: '🕰️', items: [
      ['I did it yesterday.', 'Я сделал это вчера.'],
      ['She did her best.', 'Она сделала всё возможное.'],
      ['Did they call you?', 'Они тебе позвонили?']
    ] },
    { head: 'have · настоящее', emoji: '🎒', items: [
      ['I have a pen.', 'У меня есть ручка.'],
      ['She has a new phone.', 'У неё новый телефон.'],
      ['They have two children.', 'У них двое детей.']
    ] },
    { head: 'have · прошедшее', emoji: '✅', items: [
      ['I had breakfast at seven.', 'Я позавтракал в семь.'],
      ['He had a cold last week.', 'На прошлой неделе он простудился.'],
      ['We had a good time.', 'Мы хорошо провели время.']
    ] },
    { head: 'be · будущее', emoji: '🔮', items: [
      ['I will be at home.', 'Я буду дома.'],
      ['She will be a teacher.', 'Она будет учителем.'],
      ['They will be my friends.', 'Они будут моими друзьями.']
    ] },
    { head: 'do · будущее', emoji: '🔮', items: [
      ['I will do my homework.', 'Я сделаю домашнее задание.'],
      ['He will do his work.', 'Он сделает свою работу.'],
      ['We will do it together.', 'Мы сделаем это вместе.']
    ] },
    { head: 'have · будущее', emoji: '🔮', items: [
      ['I will have a car.', 'У меня будет машина.'],
      ['She will have a new phone.', 'У неё будет новый телефон.'],
      ['They will have two children.', 'У них будет двое детей.']
    ] }
  ];

  /* Вопрос и отрицание: три колонки × три строки */
  var AUX_QA = [
    { head: 'be', ru: 'am · is · are', plus: 'She is happy.', q: 'Is she happy?', minus: "She isn't happy." },
    { head: 'do', ru: 'do · does', plus: 'She works here.', q: 'Does she work here?', minus: "She doesn't work here." },
    { head: 'have', ru: 'have · has', plus: 'She has a car.', q: 'Does she have a car?', minus: "She doesn't have a car." }
  ];

  function auxArrow() {
    return '<svg class="aux-arr" viewBox="0 0 18 10" aria-hidden="true">' +
      '<path d="M1 5h12" stroke="#d94f4f" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M11 1l5 4-5 4" fill="none" stroke="#d94f4f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function auxGridHtml() {
    var html = '';
    AUX_GRID.forEach(function (block) {
      html += '<div class="t-section aux-block"><h3>🧩 ' + esc(block.title) + '</h3>' +
        '<div class="t-note">➕ ' + esc(block.note) + '</div>' +
        '<div class="aux-grid">';
      html += '<div class="aux-cell aux-head aux-head-who">кто</div>';
      block.cols.forEach(function (c) {
        html += '<div class="aux-cell aux-head"><b>' + esc(c.head) + '</b><span>' + esc(c.ru) + '</span></div>';
      });
      block.rows.forEach(function (row) {
        html += '<div class="aux-cell aux-who">' + row.who.map(function (w) { return '<b>' + esc(w) + '</b>'; }).join('') + '</div>';
        block.cols.forEach(function (c, ci) {
          var form = c.forms[block.rows.indexOf(row)];
          html += '<div class="aux-cell aux-form-cell">' + auxArrow() +
            '<div class="aux-form">' + esc(form) + '</div>' +
            '<div class="aux-ex">' + esc(row.ex[ci]) + '</div></div>';
        });
      });
      html += '</div></div>';
    });

    /* правило-плашка */
    html += '<div class="t-note aux-hint">💡 После <b>does</b> и <b>did</b> у глагола нет <b>-s</b> и нет <b>-ed</b>: ' +
      'Does she <b>work</b>? · Did she <b>work</b>? А <b>am · is · are · was · were</b> в вопросе идут вперёд сами: ' +
      'Is she…? · Were they…? В будущем везде <b>will</b> + глагол без изменений: <b>will be · will do · will have</b> — одинаково для всех лиц (she will, they will). ' +
      'Perfect — это <b>have / has / had + V3</b>: <b>has done</b>, <b>had been</b>, <b>will have done</b>. Continuous — это <b>be + V-ing</b>: <b>is doing</b> · <b>was doing</b> · <b>will be doing</b>.</div>';

    /* вопрос и отрицание */
    html += '<div class="t-section aux-block"><h3>❓ Вопрос и отрицание</h3><div class="aux-qa">';
    AUX_QA.forEach(function (q) {
      html += '<div class="aux-qa-col"><h4>' + esc(q.head) + ' <span>' + esc(q.ru) + '</span></h4>' +
        '<div class="aux-qa-row"><b class="sign">+</b>' + esc(q.plus) + '</div>' +
        '<div class="aux-qa-row"><b class="sign">?</b>' + esc(q.q) + '</div>' +
        '<div class="aux-qa-row"><b class="sign">−</b>' + esc(q.minus) + '</div></div>';
    });
    html += '</div></div>';

    /* примеры */
    var exCount = 0;
    AUX_EXAMPLES.forEach(function (b) { exCount += (b.items || []).length; });
    html += '<div class="t-section"><h3>📚 Примеры к таблице <span class="badge">' + exCount + '</span></h3><div class="aux-ex-grid">';
    AUX_EXAMPLES.forEach(function (b) {
      html += '<div class="aux-ex-card"><h4>' + b.emoji + ' ' + esc(b.head) + '</h4>';
      b.items.forEach(function (it) {
        html += '<div class="aux-ex-item"><div class="en">' + esc(it[0]) + '</div>' +
          (ipa(it[0]) ? '<div class="ipa">[' + esc(ipa(it[0])) + ']</div>' : '') +
          '<div class="ru">' + esc(it[1]) + '</div>' +
          '<div style="margin-top:4px;">' + sayBtn(it[0], '🔊') + '</div></div>';
      });
      html += '</div>';
    });
    html += '</div></div>';
    return html;
  }

  function viewAux() {
    var html = '';
    AUX_DETAILS.forEach(function (b) {
      html += '<div class="t-aux"><h3>' + b.emoji + ' ' + esc(b.title) + sayBtn(b.title, '🔊') + '</h3>' +
        '<div class="rules"><ul>' + b.rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="exs">';
      b.examples.forEach(function (ex, i) {
        var plain = ex.h.replace(/<\/?em>/g, '');
        html += '<div class="ex"><div class="en">' + (i + 1) + '. ' + ex.h + '</div>' +
          (ipa(plain) ? '<div class="ipa">[' + esc(ipa(plain)) + ']</div>' : '') +
          '<div class="t-card-ru ru">' + esc(ex.ru) + '</div>' +
          '<div style="margin-top:4px;">' + sayBtn(plain, '🔊') + '</div></div>';
      });
      html += '</div></div>';
    });
    return html;
  }

  /* Разделы (Important English Vocabulary, союзы, кафе) */
  function viewVocabSections(t) {
    var html = '';
    var scenes = (t.id === 'restaurant') ? RESTO_SCENES : null;
    (t.sections || []).forEach(function (sec, si) {
      var items = (sec.items || []).map(function (it) {
        return { en: it.w, ru: it.ru, ex: it.ex, exru: it.exru, emoji: it.emoji };
      });
      var half = Math.ceil(items.length / 2);
      html += '<div class="t-section"><h3>' + (sec.emoji || '') + ' ' + esc(sec.title_en || sec.id) +
        ' <span class="badge">' + items.length + '</span></h3>';
      if (scenes && scenes[si]) html += '<div class="sec-art">' + scenes[si]() + '</div>';
      html += '<div class="t-cols">';
      [items.slice(0, half), items.slice(half)].forEach(function (col, ci) {
        if (!col.length) return;
        html += '<div class="t-col"><div class="t-col-head"><b>' + esc(colHeadTitle(sec, ci, col)) + '</b>' +
          '<span>' + col.length + ' ' + plural(col.length, 'строка', 'строки', 'строк') + '</span></div>';
        col.forEach(function (it) { html += itemHtml(it); });
        html += '</div>';
      });
      html += '</div></div>';
    });
    return html;
  }
  function colHeadTitle(sec, ci, col) {
    var base = String(sec.title_en || sec.id || '');
    if (sec.title_ru === 'Important English Vocabulary') {
      /* Give & Keep: первая колонка — первое слово из списка, вторая — второе */
      var first = String(col[0] && col[0].en || '').split(' ')[0];
      var lower = first.toLowerCase();
      if (base.toLowerCase().indexOf(lower) === 0 || base.toLowerCase() === lower) return cap(first);
      return base;
    }
    return ci === 0 ? base : base + ' · 2';
  }

  /* Сетка колонок: одна колонка = одно слово (Give | Keep | Bring …) */
  function viewVocabGrid(t) {
    var html = '<div class="t-cols t-cols-verbs">';
    (t.sections || []).forEach(function (sec) {
      var items = (sec.items || []).map(function (it) {
        return { en: it.w, ru: it.ru, ex: it.ex, exru: it.exru };
      });
      var head = String(sec.title_en || sec.id || '');
      var sub = sec.title_ru && sec.title_ru !== 'Important English Vocabulary' ? sec.title_ru : '';
      html += '<div class="t-col"><div class="t-col-head"><b>' + esc(head) + '</b>' +
        (sub ? '<span>' + esc(sub) + '</span>' : '<span>' + items.length + ' ' + plural(items.length, 'строка', 'строки', 'строк') + '</span>') +
        '</div>';
      items.forEach(function (it) { html += itemHtml(it); });
      html += '</div>';
    });
    html += '</div>';
    return html;
  }

  /* Дни недели */
  function viewDays() {
    var html = '';
    DAYS_DATA.forEach(function (d) {
      html += '<div class="t-section"><h3>' + d.emoji + ' ' + esc(d.day) + ' — ' + esc(d.ru) + '</h3>';
      html += '<div class="t-note">ℹ️ ' + esc(d.origin) + '</div>';
      html += '<div class="t-cols"><div class="t-col"><div class="t-col-head"><b>💬 Выражения</b><span>' + d.exprs.length + ' шт.</span></div>';
      d.exprs.forEach(function (e) {
        html += '<div class="t-item"><div class="w">' + esc(e[0]) + '</div>' + ipaTag(e[0]) +
          '<div class="ru">' + esc(e[1]) + '</div><div style="margin-top:6px;">' + sayBtn(e[0], '🔊') + '</div></div>';
      });
      html += '</div><div class="t-col"><div class="t-col-head"><b>✔ Примеры</b><span>' + d.examples.length + ' шт.</span></div>';
      d.examples.forEach(function (ex) {
        html += '<div class="t-item"><div class="w">' + highlightWord(ex[0], d.day) + '</div>' + ipaTag(ex[0]) +
          '<div class="ru">' + esc(ex[1]) + '</div><div style="margin-top:6px;">' + sayBtn(ex[0], '🔊') + '</div></div>';
      });
      html += '</div></div></div>';
    });
    return html;
  }

  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ─────────────────────────── тренировка ─────────────────────────── */
  var ERR_KEY = 'tablesErrors:v1';
  function errorsMap() {
    try { return JSON.parse(store(ERR_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveError(tableId, en) {
    var m = errorsMap();
    var list = m[tableId] || [];
    if (list.indexOf(en) === -1) list.push(en);
    m[tableId] = list.slice(-200);
    store(ERR_KEY, JSON.stringify(m));
  }
  function clearErrors(tableId, en) {
    var m = errorsMap();
    var list = (m[tableId] || []).filter(function (x) { return x !== en; });
    m[tableId] = list;
    store(ERR_KEY, JSON.stringify(m));
  }

  function renderTrainer(t) {
    if (!state.train) return trainerSetupHtml(t);
    var tr = state.train;
    if (tr.done) return trainerResultHtml(t);
    return trainerQuestionHtml(t);
  }

  function trainerSetupHtml(t) {
    var s = state.setup;
    function pill(action, val, label, cur) {
      return '<button type="button" class="t-pill' + (cur === val ? ' on' : '') +
        '" data-t-action="' + action + '" data-val="' + esc(val) + '">' + label + '</button>';
    }
    var html = '<div class="t-train-setup">';
    html += '<div class="lbl">Режим</div><div class="t-toolbar">' +
      pill('t-mode', 'blank', '⌨️ Вставь слово', s.mode) +
      pill('t-mode', 'enru', 'EN → RU', s.mode) +
      pill('t-mode', 'ruen', 'RU → EN', s.mode) +
      pill('t-mode', 'mix', '🎲 Вперемешку', s.mode) + '</div>';
    html += '<div class="lbl">Сколько вопросов</div><div class="t-toolbar">' +
      [10, 20, 50, 'all'].map(function (c) {
        return pill('t-count', String(c), c === 'all' ? 'все' : String(c), String(s.count));
      }).join('') + '</div>';
    html += '<div class="lbl">Порядок</div><div class="t-toolbar">' +
      pill('t-order', 'shuffle', '🔀 Случайно', s.order) +
      pill('t-order', 'seq', '↕️ По порядку', s.order) +
      pill('t-hard', '1', '😖 Сначала ошибки', s.hard ? '1' : '0') + '</div>';
    html += '<button type="button" class="t-train-start" data-t-action="start">▶ Начать тренировку</button>';
    html += '</div>';
    html += '<div class="t-note">Вопросы собираются из этой же таблицы. Ошибки запоминаются — потом можно начать с них.</div>';
    return html;
  }

  function buildTrainItems(t) {
    var items = (t.items() || []).filter(function (it) { return it && it.en && it.ru; });
    var s = state.setup;
    var errs = errorsMap()[t.id] || [];
    if (s.order === 'shuffle') items = shuffle(items);
    if (s.hard) {
      var hard = items.filter(function (it) { return errs.indexOf(it.en) !== -1; }),
        easy = items.filter(function (it) { return errs.indexOf(it.en) === -1; });
      items = hard.concat(easy);
    }
    var n = s.count === 'all' ? items.length : Math.min(parseInt(s.count, 10) || 10, items.length);
    return items.slice(0, n);
  }

  function startTrainer(t) {
    var items = buildTrainItems(t);
    if (!items.length) return;
    var questions = items.map(function (it) {
      var mode = state.setup.mode === 'mix' ? ['blank', 'enru', 'ruen'][Math.floor(Math.random() * 3)] : state.setup.mode;
      if (mode === 'blank' && !it.ex) mode = 'enru';
      return buildQuestion(t, it, mode, items);
    });
    state.train = { items: items, qs: questions, i: 0, right: 0, wrong: [], answered: false, done: false, tableId: t.id };
    renderDetail();
  }

  function buildQuestion(t, it, mode, pool) {
    var q = { mode: mode, item: it, options: [], correct: 0 };
    if (mode === 'blank') {
      var ex = String(it.ex || '');
      var word = String(it.en).split(/\s+/)[0];
      var re = new RegExp(esc(word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      var prompt = esc(ex).replace(re, '<span class="blank">____</span>');
      q.prompt = prompt;
      q.ipaText = '';
      q.answer = word;
      var others = pool.filter(function (o) { return o.en !== it.en; })
        .map(function (o) { return String(o.en).split(/\s+/)[0]; })
        .filter(function (w, i, arr) { return w && w.toLowerCase() !== word.toLowerCase() && arr.indexOf(w) === i; });
      q.options = shuffle([word].concat(pick(others, 3)));
      q.correct = q.options.indexOf(word);
    } else if (mode === 'enru') {
      q.prompt = esc(it.en);
      q.ipaText = it.en;
      q.answer = it.ru;
      var ruPool = pool.filter(function (o) { return o.ru !== it.ru; }).map(function (o) { return o.ru; });
      q.options = shuffle([it.ru].concat(pick(ruPool, 3)));
      q.correct = q.options.indexOf(it.ru);
    } else {
      q.prompt = esc(it.ru);
      q.ipaText = '';
      q.answer = it.en;
      var enPool = pool.filter(function (o) { return o.en !== it.en; }).map(function (o) { return o.en; });
      q.options = shuffle([it.en].concat(pick(enPool, 3)));
      q.correct = q.options.indexOf(it.en);
    }
    return q;
  }

  function trainerQuestionHtml(t) {
    var tr = state.train, q = tr.qs[tr.i];
    if (!q) return trainerResultHtml(t);
    var pct = Math.round((tr.i / tr.qs.length) * 100);
    var labels = { blank: 'Вставь пропущенное слово', enru: 'Как переводится?', ruen: 'Как сказать по-английски?' };
    var html = '<div class="t-q-card">';
    html += '<div class="t-q-progress"><i style="width:' + pct + '%"></i></div>';
    html += '<div class="t-q-topic">Вопрос ' + (tr.i + 1) + ' из ' + tr.qs.length + ' · ' + labels[q.mode] + '</div>';
    html += '<div class="t-q-prompt">' + q.prompt + '</div>';
    if (q.ipaText && ipa(q.ipaText)) html += '<div class="t-q-ipa">[' + esc(ipa(q.ipaText)) + ']</div>';
    html += '<div class="t-answers">';
    q.options.forEach(function (opt, idx) {
      html += '<button type="button" class="t-answer" data-t-action="answer" data-idx="' + idx + '">' + esc(opt) + '</button>';
    });
    html += '</div><div class="t-feedback" id="tFeedback"></div></div>';
    html += '<div class="t-toolbar" style="margin-top:12px;">' +
      '<button type="button" class="t-pill" data-t-action="speak" data-text="' + esc(q.ipaText || q.answer) + '">🔊 Прослушать</button>' +
      '<button type="button" class="t-pill" data-t-action="stop">⏹ Закончить</button></div>';
    return html;
  }

  function answerQuestion(idx) {
    var tr = state.train, t = tableById(state.tableId);
    if (!tr || tr.answered) return;
    var q = tr.qs[tr.i];
    tr.answered = true;
    var ok = idx === q.correct;
    if (ok) { tr.right++; clearErrors(t.id, q.item.en); }
    else { tr.wrong.push(q); saveError(t.id, q.item.en); }
    if (window.Memory) {
      try { Memory.record({ en: q.item.en, ru: q.item.ru, type: 'table' }, ok ? 'ok' : 'bad'); } catch (e) {}
    }
    var buttons = document.querySelectorAll('#tablesDetail .t-answer');
    buttons.forEach(function (b, i) {
      b.disabled = true;
      if (i === q.correct) b.classList.add('correct');
      if (i === idx && !ok) b.classList.add('wrong');
    });
    var fb = document.getElementById('tFeedback');
    if (fb) {
      fb.className = 't-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = ok ? '✅ Верно!' : '❌ Правильно: ' + q.options[q.correct];
    }
    setTimeout(function () {
      tr.i++; tr.answered = false;
      if (tr.i >= tr.qs.length) { tr.done = true; renderDetail(); }
      else renderDetail();
    }, ok ? 650 : 1400);
  }

  function trainerResultHtml(t) {
    var tr = state.train;
    var total = tr.qs.length, right = tr.right;
    var pct = total ? Math.round((right / total) * 100) : 0;
    var html = '<div class="t-result"><div class="big">' + right + ' / ' + total + '</div>' +
      '<p>' + (pct >= 90 ? '🏆 Отлично! Ты знаешь эту таблицу.' : pct >= 60 ? '👍 Хорошо! Осталось закрепить.' : '💪 Есть над чем поработать — повтори таблицу.') +
      ' Результат: ' + pct + '%.</p>' +
      '<div class="row">' +
      '<button type="button" class="t-pill on" data-t-action="again">🔁 Заново</button>' +
      (tr.wrong.length ? '<button type="button" class="t-pill" data-t-action="only-errors">😖 Только ошибки</button>' : '') +
      '<button type="button" class="t-pill" data-t-action="view" data-view="table">📖 К таблице</button>' +
      '</div>';
    if (tr.wrong.length) {
      html += '<div class="t-errors-list"><b>Ошибки:</b><ul>';
      tr.wrong.forEach(function (q) {
        html += '<li><b>' + esc(q.item.en) + '</b> — ' + esc(q.item.ru) + '</li>';
      });
      html += '</ul></div>';
    }
    html += '</div>';
    return html;
  }

  /* ─────────────────────── обработка нажатий ──────────────────────── */
  function onClick(e) {
    var el = e.target.closest('[data-t-action]');
    if (!el) return;
    var action = el.getAttribute('data-t-action');
    var t = tableById(state.tableId);

    if (action === 'open') { e.preventDefault(); openTable(el.getAttribute('data-id')); return; }
    if (action === 'home') { e.preventDefault(); renderHome(); return; }
    if (action === 'shots') { e.preventDefault(); renderShots(); return; }
    if (action === 'speak') {
      e.preventDefault();
      var text = el.getAttribute('data-text');
      if (text) speak(text);
      return;
    }
    if (action === 'view') {
      e.preventDefault();
      state.view = el.getAttribute('data-view');
      if (state.view === 'table') { state.train = null; state.limit = 40; }
      renderDetail(); return;
    }
    if (action === 'toggle-translate') {
      e.preventDefault();
      var globalBtn = document.getElementById('hideRuToggle');
      if (globalBtn) globalBtn.click(); else document.body.classList.toggle('hide-ru');
      syncTranslatePill(); return;
    }
    if (action === 'toggle-ipa') {
      e.preventDefault();
      var off = document.body.classList.toggle('hide-ipa');
      store('tablesHideIpa', off ? '1' : '0');
      syncIpaPill(); return;
    }
    if (action === 'screenshot') {
      e.preventDefault();
      state.shot = !state.shot; renderDetail(); return;
    }
    if (action === 'level') { e.preventDefault(); state.level = el.getAttribute('data-id'); renderHome(); return; }
    if (action === 'prep') { e.preventDefault(); state.prep = el.getAttribute('data-id'); renderDetail(); return; }
    if (action === 'ido') { e.preventDefault(); state.ido = el.getAttribute('data-id'); renderDetail(); return; }
    if (action === 'page') {
      e.preventDefault();
      var p = el.getAttribute('data-page');
      state.page = p === 'all' ? 'all' : parseInt(p, 10);
      renderDetail(); return;
    }
    if (action === 'more') {
      e.preventDefault();
      state.limit += 40; renderDetail(); return;
    }
    /* тренировка */
    if (action === 't-mode') { state.setup.mode = el.getAttribute('data-val'); renderDetail(); return; }
    if (action === 't-count') { state.setup.count = el.getAttribute('data-val'); renderDetail(); return; }
    if (action === 't-order') { state.setup.order = el.getAttribute('data-val'); renderDetail(); return; }
    if (action === 't-hard') { state.setup.hard = !state.setup.hard; renderDetail(); return; }
    if (action === 'start') { e.preventDefault(); if (t) startTrainer(t); return; }
    if (action === 'answer') { e.preventDefault(); answerQuestion(parseInt(el.getAttribute('data-idx'), 10)); return; }
    if (action === 'stop') { e.preventDefault(); state.train = null; renderDetail(); return; }
    if (action === 'again') {
      e.preventDefault(); if (t) startTrainer(t); return;
    }
    if (action === 'only-errors') {
      e.preventDefault();
      if (t) { state.setup.hard = true; state.setup.count = 'all'; startTrainer(t); }
      return;
    }
  }

  /* ───────────────────────────── старт ────────────────────────────── */
  function init() {
    if (!document.getElementById('tablesHome')) return;
    buildRegistry();
    if (store('tablesHideIpa') === '1') document.body.classList.add('hide-ipa');
    var root = document.getElementById('tab18');
    if (root) root.addEventListener('click', onClick);
    renderHome();
  }

  if (window.Nav) {
    Nav.register('tablesHome', {
      get: function () { return state.view !== 'home' ? state.view : null; },
      back: function () { state.view = 'home'; state.tableId = null; render(); },
      forward: function () { render(); }
    });
  }

  window.TablesApp = {
    home: function () { renderHome(); },
    shots: function () { renderShots(); },
    open: function (id) { openTable(id); },
    refresh: function () { buildRegistry(); renderHome(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
