// ═══════════════════════════════════════════════════════════════════
// cheats-app.js — вкладка «📌 Шпаргалки»
// ───────────────────────────────────────────────────────────────────
// Короткие таблицы с переводом на русский и выделением:
// вспомогательные глаголы, сочетания слов, фразовые глаголы из тетради,
// семьи слов и синонимы. Карточки с картинками-стикерами, озвучкой и ☆.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var root = null;
  var state = { section: 'all', view: 'list' };
  var opened = {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function slug(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[’‘]/g, "'")
      .replace(/[^a-z0-9а-яё]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64) || 'item';
  }
  function say(text, label) {
    var t = String(text || '').replace(/'/g, "\\'");
    return '<button type="button" class="t-say-btn" onclick="event.stopPropagation();speakText(\'' + t + '\')" title="Прослушать">' +
      (label || '🔊') + '</button>';
  }
  function fav(item) {
    return (typeof favButtonHtml === 'function') ? favButtonHtml(item) : '';
  }
  function hlSentence(sent, word) {
    var s = String(sent || '');
    if (!word) return esc(s);
    var w = String(word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var re = new RegExp('\\b(' + w + ')\\b', 'i');
    if (!re.test(s)) return esc(s);
    return esc(s).replace(new RegExp('\\b(' + w + ')\\b', 'i'), '<em>$1</em>');
  }
  function sticker(emoji, tone) {
    return '<span class="ch-sticker ' + (tone || '') + '" aria-hidden="true">' + (emoji || '📌') + '</span>';
  }

  /* ── сочетания слов: берём готовые данные плакатов ─────────────── */
  function hubList() {
    if (typeof VOCAB_POSTERS !== 'undefined' && VOCAB_POSTERS && VOCAB_POSTERS.length) {
      return VOCAB_POSTERS.filter(function (p) { return p && p.items && p.items.length; });
    }
    return [];
  }

  var EMOJI_BY_HUB = {
    give: '🎁', keep: '🔒', bring: '🧳', turn: '🔄', look: '👀', run: '🏃',
    set: '⚙️', break: '💔', call: '📞', take: '✋', get: '🎯', make: '🔨'
  };

  /* ── «прослушать всё» по карточке ──────────────────────────────── */
  var playMap = {};
  var playToken = 0;
  function playAllTexts(texts, btn) {
    if (!texts || !texts.length) return;
    var my = ++playToken;
    var label = btn.textContent;
    btn.textContent = '⏹ Остановить';
    btn.classList.add('playing');
    btn.setAttribute('data-playing', '1');
    (function step(i) {
      if (my !== playToken) return;
      if (i >= texts.length) {
        btn.textContent = label;
        btn.classList.remove('playing');
        btn.removeAttribute('data-playing');
        return;
      }
      var p = (window.ENAudio && ENAudio.speak) ? ENAudio.speak(texts[i]) : Promise.resolve();
      Promise.resolve(p).catch(function () {}).then(function () {
        setTimeout(function () { step(i + 1); }, 220);
      });
    })(0);
  }
  function stopAll() {
    playToken++;
    if (window.ENAudio && ENAudio.stop) ENAudio.stop();
    if (!root) return;
    root.querySelectorAll('[data-ch-play]').forEach(function (b) {
      if (b.hasAttribute('data-playing')) {
        b.removeAttribute('data-playing');
        b.classList.remove('playing');
        b.textContent = '🔊 Прослушать всё';
      }
    });
  }

  /* ── блоки ──────────────────────────────────────────────────────── */
  function auxCard(a) {
    var html = '<article class="ch-card ch-aux">';
    html += '<div class="ch-head">' + sticker(a.emoji, a.tone) +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(a.aux) + '</h3>' +
      '<div class="ch-sub"><span class="ch-who">' + esc(a.who) + '</span> <span class="ch-ru ru">' + esc(a.whoRu) + '</span></div></div>' +
      '<div class="ch-headbtns">' +
      fav({ id: 'cheat:' + slug(a.aux), type: 'other', title: a.aux, subtitle: a.who, translation: a.whoRu, speakText: a.aux, note: 'Вспомогательный глагол' }) +
      say(a.aux) + '</div></div>';
    html += '<div class="ch-sense ru">💡 ' + esc(a.sense) + '</div>';
    html += '<ul class="ch-rules">' + a.rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>';
    html += '<div class="ch-exs">';
    a.examples.forEach(function (ex) {
      html += '<div class="ch-ex"><div class="ch-ex-main"><span class="ch-en">' + hlSentence(ex.h, ex.hl) + '</span>' +
        '<span class="ch-ex-ru ru">' + esc(ex.ru) + '</span></div>' + say(ex.h) + '</div>';
    });
    html += '</div></article>';
    return html;
  }

  function hubCard(p) {
    var title = String(p.title_en || p.id || '');
    var emoji = p.emoji || EMOJI_BY_HUB[title.toLowerCase()] || '🎁';
    var items = p.items || [];
    var html = '<article class="ch-card ch-hub">';
    html += '<div class="ch-head">' + sticker(emoji, 'c-cream') +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(title) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru">сочетания слов</span></div></div>' +
      '<div class="ch-headbtns">' + fav({ id: 'cheat:hub:' + slug(title), type: 'other', title: title, subtitle: 'Сочетания слов', translation: title, speakText: title, note: 'Сочетания слов' }) + say(title) + '</div></div>';
    playMap['hub:' + slug(title)] = items.map(function (it) { return String(it.w); });
    html += '<button type="button" class="ch-play" data-ch-play="hub:' + slug(title) + '">🔊 Прослушать всё</button>';
    html += '<div class="ch-arrows">';
    items.forEach(function (it) {
      html += '<div class="ch-arrow-row"><span class="ch-arrow">↳</span><div class="ch-arrow-body">' +
        '<div class="ch-arrow-main"><b>' + esc(it.w) + '</b> <span class="ru">' + esc(it.ru) + '</span></div>' +
        (it.ex ? '<div class="ch-arrow-ex">' + hlSentence(it.ex, String(it.w).split(' ').pop()) + '</div>' : '') +
        '</div>' + say(it.w) + '</div>';
    });
    html += '</div></article>';
    return html;
  }

  function phrasalCard(g) {
    var html = '<article class="ch-card ch-pv">';
    html += '<div class="ch-head">' + sticker(g.emoji, g.tone) +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(g.verb) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ipa">[' + esc(g.ipa) + ']</span> <span class="ch-ru ru">' + esc(g.ru) + '</span></div></div>' +
      '<div class="ch-headbtns"><span class="ch-badge">' + g.items.length + '</span>' + say(g.verb) + '</div></div>';
    playMap['pv:' + g.id] = g.items.map(function (it) { return String(it.ex); });
    html += '<button type="button" class="ch-play" data-ch-play="pv:' + g.id + '">🔊 Прослушать всё</button>';
    html += '<div class="ch-list">';
    g.items.forEach(function (it) {
      var base = g.verb;
      var head = '<b>' + esc(base) + '</b> <b class="ch-part">' + esc(String(it.pv).replace(base, '')) + '</b>';
      html += '<div class="ch-row">' +
        '<div class="ch-row-main"><div class="ch-row-head">' + head +
        ' <span class="ru">— ' + esc(it.ru) + '</span></div>' +
        '<div class="ch-row-ex">' + esc(it.ex) + '<span class="ch-row-exru ru">' + esc(it.exru) + '</span></div></div>' +
        '<div class="ch-row-btns">' +
        fav({ id: 'cheat:pv:' + slug(it.pv), type: 'other', title: it.pv, subtitle: g.verb, translation: it.ru, speakText: it.pv, note: 'Фразовый глагол' }) +
        say(it.ex) + '</div></div>';
    });
    html += '</div></article>';
    return html;
  }

  function familyCard(f) {
    var html = '<article class="ch-card ch-fam">';
    html += '<div class="ch-head">' + sticker(f.emoji, f.tone) +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(f.base) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru ru">' + esc(f.ru) + '</span></div></div>' +
      '<div class="ch-headbtns"><span class="ch-badge">' + f.forms.length + '</span>' + say(f.base) + '</div></div>';
    html += '<div class="ch-fam-grid">';
    f.forms.forEach(function (x) {
      var w = String(x.word).replace(/'/g, "\\'");
      html += '<div class="ch-fam-item" onclick="speakText(\'' + w + '\')" title="Прослушать">' +
        '<span class="ch-fam-emoji">' + (x.emoji || '•') + '</span>' +
        '<div class="ch-fam-body"><div class="ch-fam-word">' + esc(x.word) + '</div>' +
        '<div class="ch-fam-affix">' + esc(x.affix) + '</div>' +
        '<div class="ch-fam-ru ru">' + esc(x.ru) + '</div></div></div>';
    });
    html += '</div>';
    if (f.examples && f.examples.length) {
      html += '<div class="ch-fam-exwrap">';
      f.examples.forEach(function (e) {
        html += '<div class="ch-ex"><div class="ch-ex-main"><span class="ch-en">' + esc(e.en) + '</span>' +
          '<span class="ch-ex-ru ru">' + esc(e.ru) + '</span></div>' + say(e.en) + '</div>';
      });
      html += '</div>';
    }
    html += '</article>';
    return html;
  }

  function suffixCard(set) {
    var html = '<article class="ch-card ch-suf">';
    html += '<div class="ch-head">' + sticker(set.emoji, set.tone) +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(set.badge) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru ru">' + esc(set.title) + ' · ' + esc(set.ru) + '</span></div></div>' +
      '<div class="ch-headbtns"><span class="ch-badge">' + set.pairs.length + '</span></div></div>';
    html += '<div class="ch-list">';
    set.pairs.forEach(function (p) {
      var w = String(p.to).replace(/'/g, "\\'");
      html += '<div class="ch-row" onclick="speakText(\'' + w + '\')" title="Прослушать">' +
        '<div class="ch-row-main"><div class="ch-row-head"><b>' + esc(p.from) + '</b>' +
        ' <span class="ch-plus">+</span> <span class="ch-fam-affix">' + esc(set.badge) + '</span>' +
        ' <span class="ch-plus">→</span> <b class="ch-part">' + esc(p.to) + '</b></div>' +
        '<div class="ch-row-ex ru">' + esc(p.ru) + '</div></div></div>';
    });
    html += '</div></article>';
    return html;
  }

  function synonymCard(s) {
    var html = '<article class="ch-card ch-syn">';
    html += '<div class="ch-head">' + sticker(s.emoji, s.tone) +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(s.base) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru ru">' + esc(s.ru) + '</span></div></div>' +
      '<div class="ch-headbtns">' + fav({ id: 'cheat:syn:' + slug(s.base), type: 'other', title: s.base, subtitle: 'Синонимы', translation: s.ru, speakText: s.base, note: 'Синонимы' }) + say(s.base) + '</div></div>';
    html += '<div class="ch-syn-list">';
    s.items.forEach(function (it) {
      var w = String(it.w).replace(/'/g, "\\'");
      html += '<div class="ch-syn-row" onclick="speakText(\'' + w + '\')" title="Прослушать">' +
        '<span class="ch-syn-num">•</span>' +
        '<div class="ch-syn-body"><div class="ch-syn-head"><b>' + esc(it.w) + '</b> <span class="ru">— ' + esc(it.ru) + '</span></div>' +
        (it.ex ? '<div class="ch-syn-ex">' + esc(it.ex) + '</div>' : '') +
        '</div></div>';
    });
    html += '</div></article>';
    return html;
  }


  function falseCard(f) {
    var html = '<article class="ch-card ch-false">';
    html += '<div class="ch-head">' + sticker(f.emoji, 'c-peach') +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(f.w) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru ru">' + esc(f.ru) + '</span></div></div>' +
      '<div class="ch-headbtns">' +
      fav({ id: 'cheat:false:' + slug(f.w), type: 'other', title: f.w, subtitle: 'Ложный друг', translation: f.ru, speakText: f.w, note: 'Ложные друзья' }) +
      say(f.w) + '</div></div>';
    html += '<div class="ch-false-trap">⚠ ' + esc(f.note) + '</div>';
    html += '<div class="ch-ex"><div class="ch-ex-main"><span class="ch-en">' + esc(f.ex) + '</span>' +
      '<span class="ch-ex-ru ru">' + esc(f.exru) + '</span></div>' + say(f.ex) + '</div>';
    html += '</article>';
    return html;
  }

  function hackCard(h) {
    var html = '<article class="ch-card ch-life">';
    html += '<div class="ch-head">' + sticker(h.emoji, h.tone) +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(h.title) + '</h3>' +
      '<div class="ch-sub"><span class="ch-tag">' + esc(h.tag) + '</span></div></div>' +
      '<div class="ch-headbtns">' +
      fav({ id: 'cheat:life:' + slug(h.title), type: 'other', title: h.title, subtitle: 'Лайфхак · ' + h.tag, translation: h.text, speakText: h.ex, note: 'Лайфхак' }) +
      '</div></div>';
    html += '<div class="ch-life-text">' + esc(h.text) + '</div>';
    if (h.ex) html += '<div class="ch-life-ex">' + esc(h.ex) + ' ' + say(h.ex) + '</div>';
    html += '</article>';
    return html;
  }

  function linkerCard(l, fn, emoji) {
    var html = '<article class="ch-card ch-linker">';
    html += '<div class="ch-head">' + sticker(emoji || '🔗', 'c-mint') +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(l.en) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru ru">' + esc(l.ru) + '</span>' +
      (fn ? ' <span class="ch-tag">' + esc(fn) + '</span>' : '') + '</div></div>' +
      '<div class="ch-headbtns">' +
      fav({ id: 'cheat:linker:' + slug(l.en), type: 'other', title: l.en, subtitle: 'Связка · ' + l.ru, translation: l.ru, speakText: l.en, note: 'Связки' }) +
      say(l.en) + '</div></div>';
    if (l.note) html += '<div class="ch-linker-note">📌 ' + esc(l.note) + '</div>';
    html += '<div class="ch-ex"><div class="ch-ex-main"><span class="ch-en">' + esc(l.ex) + '</span>' +
      '<span class="ch-ex-ru ru">' + esc(l.exru) + '</span></div>' + say(l.ex) + '</div>';
    html += '</article>';
    return html;
  }

  function trapCard(t) {
    var html = '<article class="ch-card ch-trap">';
    html += '<div class="ch-head">' + sticker(t.emoji || '🇷🇺', 'c-peach') +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(t.ru) + '</h3>' +
      '<div class="ch-sub"><span class="ch-tag">русская ловушка</span></div></div>' +
      '<div class="ch-headbtns">' +
      fav({ id: 'cheat:trap:' + slug(t.right), type: 'other', title: t.right, subtitle: 'Русская ловушка', translation: t.wrong, speakText: t.right, note: 'Русские ловушки' }) +
      say(t.right) + '</div></div>';
    html += '<div class="ch-trap-wrong"><span class="ch-trap-mark">✖</span>' + esc(t.wrong) + '</div>';
    html += '<div class="ch-trap-right"><span class="ch-trap-mark">✔</span>' + esc(t.right) + '</div>';
    html += '<div class="ch-trap-why">💡 ' + esc(t.why) + '</div>';
    html += '</article>';
    return html;
  }

  function adjPrepCard(g) {
    var html = '<article class="ch-card ch-adjprep">';
    html += '<div class="ch-head">' + sticker(g.emoji || '🧲', g.tone || 'c-blue') +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(g.prep) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru ru">' + esc(g.ru) + '</span> ' +
      '<span class="ch-tag">' + g.items.length + ' ' + plural(g.items.length, 'слово', 'слова', 'слов') + '</span></div></div>' +
      '</div>';
    html += '<div class="ch-adj-list">';
    g.items.forEach(function (it) {
      html += '<div class="ch-adj-row" data-ch-say="' + esc(it.ex) + '">' +
        '<div class="ch-adj-main"><b>' + esc(it.adj) + '</b> <span class="ch-adj-ru ru">' + esc(it.ru) + '</span>' +
        '<div class="ch-adj-ex">' + esc(it.ex) + '</div>' +
        '<div class="ch-ex-ru ru">' + esc(it.exru) + '</div></div>' +
        say(it.adj) + '</div>';
    });
    html += '</div></article>';
    return html;
  }

  function plural(n, one, few, many) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }

  /* ── тренировка по шпаргалкам ──────────────────────────────────── */
  var STATS_KEY = 'cheatsStats:v1';
  var overall = { answered: 0, correct: 0 };
  try {
    var saved = JSON.parse(localStorage.getItem(STATS_KEY) || 'null');
    if (saved && typeof saved.answered === 'number') overall = saved;
  } catch (e) {}
  var sess = { list: [], idx: 0, chosen: -1, answered: 0, correct: 0, mistakes: [], mode: 'all' };

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function uniq(arr) {
    var seen = {}, out = [];
    arr.forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } });
    return out;
  }

  function makeQuestion(q, options, correct, hint) {
    options = uniq(options);
    if (options.indexOf(correct) === -1) options.push(correct);
    if (options.length < 2) return null;
    return { q: q, options: shuffle(options).slice(0, 4), correct: correct, hint: hint };
  }

  function buildQuestions() {
    var out = [];
    var allAux = AUX_CHEATS.map(function (a) { return a.aux; });

    /* 1. вспомогательный глагол в предложении */
    AUX_CHEATS.forEach(function (a) {
      var ex = a.examples[0];
      var blank = ex.h.replace(new RegExp('\\b' + ex.hl + '\\b', 'i'), '___');
      if (blank.indexOf('___') === -1) return;
      var q = makeQuestion(blank, shuffle(allAux).slice(0, 4), a.aux,
        a.aux + ' — ' + a.who + ' · ' + a.rules[0]);
      if (q) { q.ru = ex.ru; q.speak = ex.h; out.push(q); }
    });

    /* 2. фразовые глаголы: перевод → глагол */
    PHRASAL_NOTE.forEach(function (g) {
      var pool = g.items.map(function (it) { return it.pv; });
      g.items.forEach(function (it) {
        var q = makeQuestion('«' + it.ru + '» — какой фразовый глагол?',
          shuffle(pool).slice(0, 4), it.pv, it.pv + ' — ' + it.ru);
        if (q) { q.speak = it.ex; q.ru = it.exru; out.push(q); }
      });
    });

    /* 3. сочетания слов: глагол + слово */
    hubList().forEach(function (p) {
      var pool = p.items.map(function (it) { return it.w; });
      p.items.forEach(function (it) {
        var q = makeQuestion('«' + it.ru + '» — как правильно?',
          shuffle(pool).slice(0, 4), it.w, p.title_en + ' — ' + it.ru);
        if (q) { q.speak = it.w; out.push(q); }
      });
    });

    /* 4. семьи слов: что значит форма */
    WORD_FAMILIES.forEach(function (f) {
      var pool = f.forms.map(function (x) { return x.word; });
      f.forms.forEach(function (x) {
        var q = makeQuestion('«' + x.ru + '» — это какое слово от «' + f.base + '»?',
          shuffle(pool).slice(0, 4), x.word, x.word + ' = ' + f.base + ' + ' + x.affix);
        if (q) { q.speak = x.word; out.push(q); }
      });
    });

    /* 5. словообразование */
    (typeof SUFFIX_SETS !== 'undefined' ? SUFFIX_SETS : []).forEach(function (set) {
      var pool = set.pairs.map(function (p) { return p.to; });
      set.pairs.forEach(function (p) {
        var q = makeQuestion('«' + p.ru + '» — ' + p.from + ' + ' + set.badge + ' = ?',
          shuffle(pool).slice(0, 4), p.to, p.from + ' + ' + set.badge + ' → ' + p.to);
        if (q) { q.speak = p.to; out.push(q); }
      });
    });

    /* 6. синонимы */
    SYNONYM_SETS.forEach(function (st) {
      var pool = st.items.map(function (x) { return x.w; });
      st.items.forEach(function (x) {
        var q = makeQuestion('Синоним к «' + st.base + '»: «' + x.ru + '»',
          shuffle(pool).slice(0, 4), x.w, st.base + ' = ' + x.w + ' — ' + x.ru);
        if (q) { q.speak = x.w; out.push(q); }
      });
    });

    /* 7. ложные друзья: «что значит слово?» */
    if (typeof FALSE_FRIENDS !== 'undefined' && FALSE_FRIENDS.length) {
      var ffPool = FALSE_FRIENDS.map(function (x) { return x.ru; });
      FALSE_FRIENDS.forEach(function (x) {
        var q = makeQuestion('Что значит «' + x.w + '»?', shuffle(ffPool).slice(0, 4), x.ru,
          x.note + ' · ' + x.ex);
        if (q) { q.speak = x.w; q.ru = x.ru; q.prompt = 'ложный друг'; out.push(q); }
      });
    }

    /* 8. связки: вставь пропущенную связку */
    if (typeof LINKERS !== 'undefined') {
      var allLinkers = [];
      LINKERS.forEach(function (g) { g.items.forEach(function (it) { allLinkers.push({ it: it, g: g }); }); });
      allLinkers.forEach(function (pair) {
        var it = pair.it;
        var blank = it.ex.replace(new RegExp(it.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '___');
        if (blank.indexOf('___') === -1) return;
        var others = allLinkers.filter(function (p2) { return p2.g.fn !== pair.g.fn; })
          .map(function (p2) { return p2.it.en; });
        var q = makeQuestion('Вставь связку: ' + blank, shuffle(others).slice(0, 3), it.en,
          it.en + ' — ' + it.ru + ' · ' + (it.note || pair.g.fn));
        if (q) { q.ru = it.exru; q.speak = it.ex; q.prompt = 'связка'; out.push(q); }
      });
    }

    /* 9. русские ловушки: как сказать правильно */
    if (typeof RU_TRAPS !== 'undefined' && RU_TRAPS.length) {
      RU_TRAPS.forEach(function (t) {
        var wrongPool = RU_TRAPS.filter(function (x) { return x.right !== t.right; }).map(function (x) { return x.wrong; });
        var q = makeQuestion('«' + t.ru + '» — как правильно по-английски?',
          uniq([t.wrong].concat(shuffle(wrongPool).slice(0, 3))), t.right,
          'не «' + t.wrong + '», а «' + t.right + '» — ' + t.why);
        if (q) { q.ru = t.ru; q.speak = t.right; q.prompt = 'русская ловушка'; out.push(q); }
      });
    }

    /* 10. предлог после прилагательного */
    if (typeof ADJ_PREP !== 'undefined') {
      var allPreps = ADJ_PREP.map(function (g) { return g.prep; });
      ADJ_PREP.forEach(function (g) {
        g.items.forEach(function (it) {
          var rest = it.adj.replace(new RegExp('\\s+' + g.prep + '$', 'i'), '');
          var q = makeQuestion('«' + it.ru + '» — ' + rest + ' ___ ?',
            shuffle(allPreps).slice(0, 4), g.prep,
            it.adj + ' — ' + it.ru + ' · ' + it.ex);
          if (q) { q.speak = it.adj; q.ru = it.ru; q.prompt = 'предлог после прилагательного'; out.push(q); }
        });
      });
    }

    /* ядро: что значит слово (дистракторы — из той же группы) */
    if (typeof CORE_WORDS !== 'undefined' && CORE_WORDS.length) {
      CORE_WORDS.forEach(function (w) {
        // дистракторы — из той же группы; словарные пометки в скобках не берём,
        // иначе варианты выглядят как «(предлог) из, от» и подсказывают ответ
        var pool = CORE_WORDS.filter(function (x) {
          return x.band === w.band && x.ru !== w.ru && x.ru.indexOf('(') === -1;
        }).map(function (x) { return x.ru; });
        var q = makeQuestion('«' + w.en + '» — что значит?', shuffle(pool).slice(0, 3), w.ru,
          w.en + ' — ' + w.ru);
        if (q) { q.speak = w.en; q.prompt = 'ядро 1000'; out.push(q); }
      });
    }

    /* темы: перевод слова в контексте темы */
    if (typeof TOPIC_SETS !== 'undefined' && TOPIC_SETS.length) {
      TOPIC_SETS.forEach(function (t) {
        var pool = t.items.map(function (it) { return it.ru; });
        t.items.forEach(function (it) {
          var others = pool.filter(function (r) { return r !== it.ru; });
          var q = makeQuestion('«' + it.en + '» — что значит?', shuffle(others).slice(0, 3), it.ru,
            t.title + ' · ' + it.en + ' — ' + it.ru);
          if (q) { q.speak = it.en; q.prompt = 'темы словаря'; out.push(q); }
        });
      });
    }

    return shuffle(out);
  }

  // сессия из 12 вопросов: ядро и темы в приоритете, остальное — для разнообразия
  function pickSession(all) {
    var core = [], top = [], rest = [];
    all.forEach(function (q) {
      if (q.prompt === 'ядро 1000') core.push(q);
      else if (q.prompt === 'темы словаря') top.push(q);
      else rest.push(q);
    });
    var out = shuffle(core.slice()).slice(0, 4)
      .concat(shuffle(top.slice()).slice(0, 2), shuffle(rest.slice()).slice(0, 6));
    return shuffle(out);
  }

  function startSession(list, mode) {
    if (list && list.length) {
      sess = { list: list.slice(), idx: 0, chosen: -1, answered: 0, correct: 0, mistakes: [], mode: mode || 'retry' };
    } else {
      var all = buildQuestions();
      sess = { list: pickSession(all), idx: 0, chosen: -1, answered: 0, correct: 0, mistakes: [], mode: 'all' };
    }
  }

  function answer(optIdx) {
    if (sess.chosen >= 0) return;
    var q = sess.list[sess.idx];
    if (!q) return;
    sess.chosen = optIdx;
    sess.answered++;
    overall.answered++;
    var ok = q.options[optIdx] === q.correct;
    if (ok) { sess.correct++; overall.correct++; }
    else { sess.mistakes.push(q); }
    if (window.Memory) {
      try {
        Memory.record({ en: q.correct, ru: q.ru || '', note: q.prompt || '', type: 'cheats' },
          ok ? 'ok' : 'bad');
      } catch (e) {}
    }
    try { localStorage.setItem(STATS_KEY, JSON.stringify(overall)); } catch (e) {}
    render();
  }
  function nextQuestion() {
    sess.idx++;
    sess.chosen = -1;
    render();
  }

  function renderTrainer() {
    if (!sess.list.length) startSession();
    var q = sess.list[sess.idx];
    var total = sess.list.length;
    if (!total) {
      return '<div class="t-empty-card" style="text-align:center;">😔 Не из чего собрать вопросы</div>';
    }
    if (!q) {
      var pct = sess.answered ? Math.round(sess.correct / sess.answered * 100) : 0;
      var low = pct < 70;
      var html = '<div class="q-result ' + (low ? 'is-bad' : 'is-ok') + '">' +
        '<div class="q-result-emoji">' + (low ? '⚠️' : '🎉') + '</div>' +
        '<div class="q-result-title">' + (low ? 'Пока ниже 70%' : 'Сессия пройдена!') + '</div>' +
        '<div class="q-result-score">✅ ' + sess.correct + '/' + sess.answered + ' · ' + pct + '%</div>' +
        '<div class="q-result-note">Всего за всё время: ' + overall.correct + ' из ' + overall.answered + '</div>' +
        '<div class="q-result-actions">' +
        (sess.mistakes.length ? '<button type="button" class="tool-btn" data-ch-act="retry">🔁 Повторить ошибки (' + sess.mistakes.length + ')</button>' : '') +
        '<button type="button" class="tool-btn' + (sess.mistakes.length ? ' ghost' : '') + '" data-ch-act="again">🎲 Ещё сессия</button>' +
        '<button type="button" class="tool-btn ghost" data-ch-act="list">📋 К шпаргалкам</button>' +
        '</div></div>';
      return html;
    }
    var donePct = Math.round(sess.idx / total * 100);
    var h = '<div class="q-stats"><div class="q-stats-top"><b>🎯 Тренировка по шпаргалкам</b>' +
      '<span>' + (sess.idx + 1) + ' / ' + total + '</span></div>' +
      '<div class="progress-bar"><div class="progress-fill" style="width:' + donePct + '%"></div></div>' +
      '<div class="q-chips"><span class="q-chip ok">✅ ' + sess.correct + '/' + sess.answered + '</span>' +
      (sess.mistakes.length ? '<span class="q-chip bad">⚠️ ошибок: ' + sess.mistakes.length + '</span>' : '') +
      '<span class="q-chip">📊 за всё время: ' + overall.correct + '/' + overall.answered + '</span></div></div>';

    h += '<div class="q-card ' + (sess.chosen < 0 ? 'is-new' : (q.options[sess.chosen] === q.correct ? 'is-ok' : 'is-bad')) + '">';
    h += '<div class="q-head"><span class="q-num">' + (sess.idx + 1) + '</span><div class="q-text">' + esc(q.q) + '</div></div>';
    h += '<div class="q-opts">';
    q.options.forEach(function (opt, i) {
      var cls = '';
      if (sess.chosen >= 0) {
        if (opt === q.correct) cls = 'is-correct';
        else if (i === sess.chosen) cls = 'is-wrong';
        else cls = 'is-muted';
      }
      var mark = sess.chosen >= 0 ? (opt === q.correct ? '✅ ' : (i === sess.chosen ? '❌ ' : '')) : '';
      h += '<div class="q-opt ' + cls + '" data-ch-opt="' + i + '">' +
        '<span class="q-opt-txt">' + mark + esc(opt) + '</span>' +
        (sess.chosen >= 0 ? '<span class="q-speak" data-ch-say="' + esc(q.speak || opt) + '">🔊</span>' : '') +
        '</div>';
    });
    h += '</div>';
    if (sess.chosen < 0) {
      h += '<div class="q-skip"><button type="button" class="tool-btn ghost" data-ch-act="skip">⏭ Пропустить</button></div>';
    } else {
      h += '<div class="q-hint">💡 ' + esc(q.hint) + (q.ru ? '<br><span class="ru">' + esc(q.ru) + '</span>' : '') + '</div>';
      h += '<div class="q-result-actions" style="margin-top:10px;">' +
        '<button type="button" class="tool-btn" data-ch-act="next">' +
        (sess.idx + 1 >= total ? '🏁 К результату' : 'Следующий ➡') + '</button></div>';
    }
    h += '</div>';
    return h;
  }

  /* ── секции ─────────────────────────────────────────────────────── */
  function sectionHead(emoji, title, n, extra) {
    return '<h3 class="t-group-title">' + emoji + ' ' + title +
      ' <span class="count">' + n + '</span>' + (extra ? ' <span class="ch-head-note">' + extra + '</span>' : '') + '</h3>';
  }

  function wordChip(w) {
    return '<span class="ch-word">' +
      '<b class="ch-word-en">' + esc(w.en) + '</b>' +
      '<span class="ch-word-ru">' + esc(w.ru) + '</span>' +
      (say(w.en) || '') +
      '<button type="button" class="ai-mini" data-ai-need-key="1" data-ai-word="' + esc(w.en) +
        '" data-ai-ru="' + esc(w.ru) + '" onclick="event.stopPropagation();window.aiWordBtn(this)" ' +
        'title="🤖 Примеры и объяснение слова">🤖</button>' +
      '</span>';
  }

  function renderSection(id) {
    if (id === 'core' && typeof CORE_WORDS !== 'undefined') {
      var bands = (typeof CORE_BANDS !== 'undefined' && CORE_BANDS.length) ? CORE_BANDS
        : [{ n: 1, emoji: '⭐', title: 'Ядро', note: '' }];
      var html = sectionHead('⭐', 'Частотное ядро — 1000 слов', CORE_WORDS.length) +
        '<div class="t-note">⭐ <b>Сначала — эти 1000 слов, а не случайные из списка.</b> ' +
        'Пять групп по 200: от служебных (<b>the, be, of</b>) до абстракций (<b>knowledge, experience, freedom</b>). ' +
        'Ядро покрывает примерно 80% бытовой речи — остальное добирается темами ниже.</div>';
      bands.forEach(function (b) {
        var words = CORE_WORDS.filter(function (w) { return w.band === b.n; });
        if (!words.length) return;
        html += '<details class="ch-core-band"' + (b.n === 1 ? ' open' : '') + '>' +
          '<summary><span class="ch-core-title">' + (b.emoji || '⭐') + ' ' + esc(b.title) + '</span>' +
          '<span class="ch-core-count">' + words.length + ' слов</span></summary>' +
          (b.note ? '<div class="ch-core-note">' + esc(b.note) + '</div>' : '') +
          '<div class="ch-words">' + words.map(wordChip).join('') + '</div>' +
          '</details>';
      });
      return html;
    }
    if (id === 'topics' && typeof TOPIC_SETS !== 'undefined') {
      var totalT = TOPIC_SETS.reduce(function (n, t) { return n + t.items.length; }, 0);
      var h = sectionHead('🗂', 'Темы словаря', totalT) +
        '<div class="t-note">🗂 <b>Лексика по темам:</b> дом, еда, город, здоровье, техника. ' +
        'Тема даёт готовый набор для разговора: выучил 20 слов — можешь говорить на тему. ' +
        'Нажми 🔊 у слова, чтобы услышать произношение.</div>';
      TOPIC_SETS.forEach(function (t) {
        h += '<div class="ch-topic">' +
          '<div class="ch-topic-head"><span class="ch-topic-title">' + t.emoji + ' ' + esc(t.title) + '</span>' +
          '<span class="ch-core-count">' + t.items.length + ' слов</span></div>' +
          '<div class="ch-words">' + t.items.map(wordChip).join('') + '</div>' +
          '</div>';
      });
      return h;
    }
    if (id === 'aux') {
      var present = AUX_CHEATS.filter(function (a) { return a.group === 'present'; });
      var past = AUX_CHEATS.filter(function (a) { return a.group === 'past'; });
      return sectionHead('🧩', 'Вспомогательные глаголы', AUX_CHEATS.length) +
        '<div class="t-note">🟢 <b>Настоящее:</b> am · is · are · do · does · have · has &nbsp;·&nbsp; 🔵 <b>Прошедшее:</b> was · were · did · had. В каждом примере нужный глагол выделен.</div>' +
        '<div class="ch-grid">' + present.map(auxCard).join('') + past.map(auxCard).join('') + '</div>';
    }
    if (id === 'hubs') {
      var hubs = hubList();
      if (!hubs.length) return '';
      return sectionHead('🎁', 'Сочетания слов', hubs.length) +
        '<div class="t-note">🔗 <b>Глагол + слово</b> — так английский запоминается быстрее: одно ядро и 6 готовых фраз. Нажми 🔊, чтобы услышать.</div>' +
        '<div class="ch-grid">' + hubs.map(hubCard).join('') + '</div>';
    }
    if (id === 'phrasal') {
      var total = PHRASAL_NOTE.reduce(function (s, g) { return s + g.items.length; }, 0);
      return sectionHead('📓', 'Фразовые глаголы из тетради', total) +
        '<div class="t-note">📓 <b>Тетрадь, страница 1–2.</b> Глагол + частица меняет смысл целиком: bring up — воспитывать, buy up — скупать. У каждого — перевод и живой пример.</div>' +
        '<div class="ch-grid">' + PHRASAL_NOTE.map(phrasalCard).join('') + '</div>';
    }
    if (id === 'families') {
      return sectionHead('🌱', 'Семьи слов', WORD_FAMILIES.length) +
        '<div class="t-note">🌱 <b>Знаешь корень — понимаешь всю семью:</b> press → impress, compress, pressure; sweat → sweaty, sweatiness; glad → gladly, gladness.</div>' +
        '<div class="ch-grid">' + WORD_FAMILIES.map(familyCard).join('') + '</div>';
    }
    if (id === 'suffix') {
      var totalS = SUFFIX_SETS.reduce(function (n, x) { return n + x.pairs.length; }, 0);
      return sectionHead('🏷️', 'Словообразование', totalS) +
        '<div class="t-note">🏷️ <b>Один суффикс — другая часть речи:</b> -ness и -ity дают существительное от прилагательного, -tion и -ment — от глагола. Внутри карточки видно, из чего выросло слово.</div>' +
        '<div class="ch-grid">' + SUFFIX_SETS.map(suffixCard).join('') + '</div>';
    }
    if (id === 'synonyms') {
      var totalSyn = SYNONYM_SETS.reduce(function (n, x) { return n + x.items.length; }, 0);
      return sectionHead('🔁', 'Синонимы', totalSyn) +
        '<div class="t-note">🔁 <b>Одно слово — четыре оттенка.</b> У каждого синонима теперь свой пример: видно, когда какое слово уместно. Нажми на строку, чтобы услышать.</div>' +
        '<div class="ch-grid">' + SYNONYM_SETS.map(synonymCard).join('') + '</div>';
    }
    if (id === 'false' && typeof FALSE_FRIENDS !== 'undefined') {
      return sectionHead('⚠️', 'Ложные друзья переводчика', FALSE_FRIENDS.length) +
        '<div class="t-note">⚠️ <b>Слово похоже на русское, но значит другое.</b> magazine — это журнал, а не магазин; accurate — точный, а не аккуратный. Ошибаются все — запоминай парами.</div>' +
        '<div class="ch-grid">' + FALSE_FRIENDS.map(falseCard).join('') + '</div>';
    }
    if (id === 'life' && typeof LIFEHACKS !== 'undefined') {
      var tags = [];
      LIFEHACKS.forEach(function (h) { if (tags.indexOf(h.tag) === -1) tags.push(h.tag); });
      var html = sectionHead('🧠', 'Лайфхаки', LIFEHACKS.length) +
        '<div class="t-note">🧠 <b>Правила, которые экономят месяцы:</b> как звучат окончания, где живёт -s в вопросе, чем make отличается от do, как учить слова, чтобы они не забывались.</div>';
      tags.forEach(function (tag) {
        var list = LIFEHACKS.filter(function (h) { return h.tag === tag; });
        html += '<div class="ch-life-group"><div class="ch-life-cap">' + esc(tag) + ' · ' + list.length + '</div>' +
          '<div class="ch-grid">' + list.map(hackCard).join('') + '</div></div>';
      });
      return html;
    }
    if (id === 'linkers' && typeof LINKERS !== 'undefined') {
      var totalL = LINKERS.reduce(function (n, g) { return n + g.items.length; }, 0);
      var htmlL = sectionHead('🔗', 'Связки для письма и речи', totalL) +
        '<div class="t-note">🔗 <b>Одна мысль — разные связки.</b> Для эссе: moreover, therefore, whereas. Для разговора: also, so, but. Внутри каждой группы — когда какую брать, с примером и 🔊.</div>';
      LINKERS.forEach(function (g) {
        htmlL += '<div class="ch-life-group"><div class="ch-life-cap">' + g.emoji + ' ' + esc(g.fn) + ' · ' + g.items.length + '</div>' +
          '<div class="ch-grid">' + g.items.map(function (l) { return linkerCard(l, g.fn, g.emoji); }).join('') + '</div></div>';
      });
      return htmlL;
    }
    if (id === 'adjprep' && typeof ADJ_PREP !== 'undefined') {
      var totalA = ADJ_PREP.reduce(function (n, g) { return n + g.items.length; }, 0);
      return sectionHead('🧲', 'Предлог после прилагательного', totalA) +
        '<div class="t-note">🧲 <b>У каждого прилагательного свой предлог:</b> afraid <b>of</b>, good <b>at</b>, interested <b>in</b>, married <b>to</b>, angry <b>with</b>. По-русски предлог один — по-английски свой. Учи парами: цепочка «прилагательное + предлог + пример».</div>' +
        '<div class="ch-grid">' + ADJ_PREP.map(adjPrepCard).join('') + '</div>';
    }
    if (id === 'traps' && typeof RU_TRAPS !== 'undefined') {
      return sectionHead('🇷🇺', 'Русские ловушки', RU_TRAPS.length) +
        '<div class="t-note">🇷🇺 <b>Так говорят по-русски, но не по-английски.</b> Слева — как получается «с русского», справа — как правильно, снизу — почему. Именно эти фразы слышны сразу.</div>' +
        '<div class="ch-grid">' + RU_TRAPS.map(trapCard).join('') + '</div>';
    }
    return '';
  }

  var SECTIONS = [
    { id: 'core', emoji: '⭐', title: 'Ядро 1000' },
    { id: 'topics', emoji: '🗂', title: 'Темы словаря' },
    { id: 'aux', emoji: '🧩', title: 'Вспомогательные' },
    { id: 'hubs', emoji: '🎁', title: 'Сочетания' },
    { id: 'phrasal', emoji: '📓', title: 'Фразовые' },
    { id: 'families', emoji: '🌱', title: 'Семьи слов' },
    { id: 'suffix', emoji: '🏷️', title: 'Словообразование' },
    { id: 'synonyms', emoji: '🔁', title: 'Синонимы' },
    { id: 'false', emoji: '⚠️', title: 'Ложные друзья' },
    { id: 'life', emoji: '🧠', title: 'Лайфхаки' },
    { id: 'adjprep', emoji: '🧲', title: 'Предлог + прил.' },
    { id: 'linkers', emoji: '🔗', title: 'Связки' },
    { id: 'traps', emoji: '🇷🇺', title: 'Русские ловушки' }
  ];

  function toolbar() {
    var html = '<div class="ch-hero">' +
      '<div class="ch-hero-emoji">📌</div>' +
      '<div class="ch-hero-txt"><h2>Шпаргалки</h2>' +
      '<p>Короткие таблицы с переводом на русский: кто с кем дружит, что за чем идёт и что это значит. Всё в карточках, с озвучкой и ☆.</p></div></div>';
    if (state.view === 'train') return html;
    html += '<div class="filters ch-filters">';
    html += '<button type="button" class="filter-btn ' + (state.section === 'all' ? 'active' : '') + '" data-ch-sec="all">📚 Все</button>';
    SECTIONS.forEach(function (s) {
      html += '<button type="button" class="filter-btn ' + (state.section === s.id ? 'active' : '') + '" data-ch-sec="' + s.id + '">' + s.emoji + ' ' + s.title + '</button>';
    });
    html += '</div>';
    html += '<div class="ch-viewbar">';
    if (state.view === 'train') {
      html += '<button type="button" class="tool-btn ghost" data-ch-act="list">📋 К шпаргалкам</button>';
      html += '<button type="button" class="tool-btn" data-ch-act="again">🎲 Новая сессия</button>';
      if (sess.mistakes.length) html += '<button type="button" class="tool-btn ghost" data-ch-act="retry">🔁 Только ошибки (' + sess.mistakes.length + ')</button>';
    } else {
      html += '<button type="button" class="tool-btn" data-ch-act="train">🎯 Тренировка по шпаргалкам</button>';
    }
    html += '</div>';
    return html;
  }

  function render() {
    root = document.getElementById('cheatsRoot');
    if (!root) return;
    if (typeof AUX_CHEATS === 'undefined') {
      root.innerHTML = '<div class="t-empty-card" style="text-align:center;">⏳ <b>Загружаю шпаргалки…</b></div>';
      return;
    }
    var html = toolbar();
    if (state.view === 'train') {
      html += '<div id="chTrainer">' + renderTrainer() + '</div>';
      root.innerHTML = html;
      bindTrainer();
      bindActions();
      return;
    }
    if (state.section === 'all') {
      SECTIONS.forEach(function (sec) { html += renderSection(sec.id); });
    } else {
      html += renderSection(state.section);
    }
    root.innerHTML = html;

    root.querySelectorAll('[data-ch-sec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.section = btn.getAttribute('data-ch-sec');
        render();
        var t = root.getBoundingClientRect().top + window.pageYOffset - 70;
        window.scrollTo({ top: Math.max(t, 0), behavior: 'smooth' });
      });
    });
    bindActions();
  }

  function bindActions() {
    if (!root) return;
    root.querySelectorAll('[data-ch-play]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.hasAttribute('data-playing')) { stopAll(); return; }
        playAllTexts(playMap[btn.getAttribute('data-ch-play')] || [], btn);
      });
    });
    root.querySelectorAll('[data-ch-act]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.getAttribute('data-ch-act');
        if (act === 'train') { state.view = 'train'; startSession(); render(); }
        else if (act === 'list') { state.view = 'list'; stopAll(); render(); }
        else if (act === 'again') { startSession(); render(); }
        else if (act === 'retry') { startSession(sess.mistakes, 'retry'); render(); }
        else if (act === 'next') { nextQuestion(); }
        else if (act === 'skip') { nextQuestion(); }
        window.scrollTo({ top: Math.max(root.getBoundingClientRect().top + window.pageYOffset - 70, 0), behavior: 'smooth' });
      });
    });
  }

  function bindTrainer() {
    if (!root) return;
    root.querySelectorAll('[data-ch-opt]').forEach(function (el) {
      el.addEventListener('click', function () {
        if (sess.chosen >= 0) return;
        answer(parseInt(el.getAttribute('data-ch-opt'), 10));
      });
    });
    root.querySelectorAll('[data-ch-say]').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (typeof speakText === 'function') speakText(el.getAttribute('data-ch-say'));
      });
    });
  }

  window.Cheats = {
    render: render,
    sections: SECTIONS,
    questionStats: function () {
      var all = buildQuestions();
      var by = {};
      all.forEach(function (q) { var k = q.prompt || 'обычный'; by[k] = (by[k] || 0) + 1; });
      by.total = all.length;
      return by;
    },
    state: function () { return state; },
    session: function () { return sess; },
    stats: function () { return overall; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      if (location.hash === '#tab19') render();
    });
  } else if (location.hash === '#tab19') {
    render();
  }
})();
