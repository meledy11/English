// ═══════════════════════════════════════════════════════════════════
// study.js — проверка знаний 🎓 (раздел tab16)
// ───────────────────────────────────────────────────────────────────
// Режим со скрытым переводом: слово/фраза показывается без перевода,
// по кнопке «Показать» открывается ответ с транскрипцией и озвучкой.
// Источники: глаголы, словарь, фразы, предложения из lessonData,
// избранное и смешанный набор по всем источникам.
// Сортировки колоды: вперемешку / A→Z / Z→A / сначала ошибки и новое /
// сначала знакомое. Оценка «Знаю / Учу / Повторить» пишется в
// localStorage (enStudyStats:v1) и влияет на сортировку «сначала ошибки».
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var STATS_KEY = 'enStudyStats:v1';
  var SETTINGS_KEY = 'enStudySettings:v1';

  function loadJSON(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key) || 'null'); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ }
  }

  var stats = loadJSON(STATS_KEY, {});
  var settings = Object.assign(
    { source: 'mixed', direction: 'enru', sort: 'shuffle', count: '20', view: 'trainer' },
    loadJSON(SETTINGS_KEY, {})
  );

  var deck = [];
  var idx = 0;
  var revealed = false;
  var session = { again: {}, learning: {}, know: {}, skipped: {} };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function slug(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[’‘]/g, "'")
      .replace(/[^a-z0-9а-яё]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64) || 'item';
  }
  function shuffle(a) {
    var arr = a.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function levelOf(id) {
    var s = stats[id];
    return s ? (s.level || 0) : 0;
  }
  window.getStudyLevel = levelOf;
  window.getStudyStats = function () { return stats; };

  function grade(id, level) {
    var s = stats[id] || { level: 0, seen: 0, ok: 0, bad: 0 };
    s.level = level;
    s.seen = (s.seen || 0) + 1;
    if (level === 2) s.ok = (s.ok || 0) + 1;
    if (level === 0) s.bad = (s.bad || 0) + 1;
    s.updated = Date.now();
    stats[id] = s;
    saveJSON(STATS_KEY, stats);
  }
  window.studyGradeItem = grade;

  // ── Адаптеры источников → единый формат карточки ─────────────────
  function fromVerbs() {
    if (typeof verbs === 'undefined' || !verbs) return [];
    return verbs.map(function (v) {
      return {
        id: 'verb:' + v.v1, source: 'verbs',
        en: v.v1, ru: v.trans || '',
        note: (v.v1 + ' — ' + v.v2 + ' — ' + v.v3) + (v.emoji ? ' ' + v.emoji : ''),
        speakEn: v.v1 + ', ' + v.v2 + ', ' + v.v3
      };
    });
  }
  function fromDictionary() {
    if (typeof dictionary === 'undefined' || !dictionary) return [];
    return dictionary.map(function (w) {
      return {
        id: 'dict:' + slug(w.eng), source: 'dictionary',
        en: w.eng, ru: w.ru || '', note: w.pos || '', speakEn: w.eng
      };
    });
  }
  function fromPhrases() {
    if (typeof commonPhrases === 'undefined' || !commonPhrases) return [];
    return commonPhrases.map(function (p) {
      return {
        id: 'phrase:' + slug(p.eng), source: 'phrases',
        en: p.eng, ru: p.ru || '', note: p.category || '', speakEn: p.eng
      };
    });
  }
  function fromSentences() {
    try {
      if (typeof lessonData === 'undefined' || !lessonData || !lessonData.all) return [];
      return lessonData.all().filter(function (w) { return w.ex && w.exRu; }).map(function (w) {
        return {
          id: 'sentence:' + slug(w.ex), source: 'sentences',
          en: w.ex, ru: w.exRu,
          note: w.eng ? (w.eng + (w.ru ? ' — ' + w.ru : '')) : '',
          speakEn: w.ex
        };
      });
    } catch (e) { return []; }
  }
  function fromFavorites() {
    if (!window.Favorites) return [];
    return Favorites.list().map(function (x) {
      return {
        id: x.id, source: 'favorites',
        en: x.title, ru: x.translation || x.subtitle || '',
        note: (Favorites.typeLabels[x.type] || x.type) + (x.subtitle ? ' · ' + x.subtitle : ''),
        speakEn: x.speakText || x.title
      };
    });
  }

  function stripTagsHtml(s) { return String(s == null ? '' : s).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); }

  function fromPrefixes() {
    try {
      if (typeof prefixes === 'undefined' || !prefixes) return [];
      return prefixes.filter(function (p) { return p && p.affix && (p.type === 'prefix' || String(p.affix).endsWith('-')); }).map(function (p) {
        var w = (p.words && p.words[0]) ? p.words[0] : null;
        return {
          id: 'prefix:' + slug(p.affix), source: 'prefixes',
          en: p.affix, ru: p.meaning || '',
          note: w ? (w.word + (w.trans ? ' — ' + w.trans : '')) : (p.assoc || ''),
          speakEn: w ? w.word : p.affix
        };
      });
    } catch (e) { return []; }
  }

  function fromSuffixes() {
    var out = []; var seen = {};
    function add(en, ru, note, speak) {
      if (!en) return; var key = slug(en); if (!key || seen[key]) return; seen[key] = 1;
      out.push({ id: 'suffix:' + key, source: 'suffixes', en: en, ru: ru || '', note: note || '', speakEn: speak || en });
    }
    try {
      if (typeof flipCards !== 'undefined' && flipCards) flipCards.forEach(function (c) {
        if (c && String(c.front || '').trim().charAt(0) === '-') add(c.front, c.back, c.example, c.example ? String(c.example).split('=')[0].trim() : c.front);
      });
    } catch (e) {}
    try {
      if (typeof prefixes !== 'undefined' && prefixes) prefixes.forEach(function (p) {
        if (p && p.type === 'suffix' && p.affix) {
          var w = (p.words && p.words[0]) ? p.words[0] : null;
          add(p.affix, p.meaning, w ? (w.word + (w.trans ? ' — ' + w.trans : '')) : (p.assoc || ''), w ? w.word : p.affix);
        }
      });
    } catch (e) {}
    try {
      if (typeof suffixCheatsheet !== 'undefined' && suffixCheatsheet) suffixCheatsheet.forEach(function (g) {
        (g.suffixes || []).forEach(function (s) { add(s, g.name || '', g.hint || '', s); });
      });
    } catch (e) {}
    return out;
  }

  function fromRoots() {
    try {
      if (typeof wordRoots === 'undefined' || !wordRoots) return [];
      return wordRoots.filter(function (r) { return r && r.root; }).map(function (r) {
        var words = (r.words || []).slice(0, 3).map(function (w) { return w.word + (w.trans ? ' — ' + w.trans : ''); }).join(', ');
        return {
          id: 'root:' + slug(r.root), source: 'roots',
          en: String(r.root).endsWith('-') ? r.root : r.root + '-',
          ru: r.meaning || '', note: words || r.note || '', speakEn: (r.words && r.words[0]) ? r.words[0].word : r.root
        };
      });
    } catch (e) { return []; }
  }

  function fromTenses() {
    try {
      if (typeof tenses === 'undefined' || !tenses) return [];
      return tenses.map(function (t) {
        var name = String(t.name || '');
        var open = name.indexOf('(');
        var enPart = open > 0 ? name.slice(0, open).trim() : name;
        var ruPart = open > 0 ? name.slice(open + 1, name.lastIndexOf(')')).trim() : '';
        var ex = stripTagsHtml(t.ex1 || '');
        return {
          id: 'tense:' + slug(enPart), source: 'tenses',
          en: enPart, ru: (ruPart ? ruPart + ' · ' : '') + (t.formula || ''),
          note: ex + (t.trans1 ? ' — ' + t.trans1 : ''), speakEn: ex || enPart
        };
      });
    } catch (e) { return []; }
  }

  function fromFixedPreps() {
    if (typeof FIXED_PREPS === 'undefined' || !FIXED_PREPS) return [];
    return FIXED_PREPS.map(function (f) {
      return { id: 'fixedprep:' + slug(f.word + ' ' + f.prep), source: 'fixedpreps', en: f.word + ' ' + f.prep, ru: f.ru, note: f.ex + ' — ' + f.exru, speakEn: f.ex };
    });
  }
  function fromPreps() {
    try {
      if (typeof dictionary === 'undefined' || !dictionary) return [];
      return dictionary.filter(function (w) { return w.pos === 'preposition'; }).map(function (w) {
        return { id: 'prep:' + slug(w.eng), source: 'preps', en: w.eng, ru: w.ru || '', note: w.tr || '', speakEn: w.eng };
      });
    } catch (e) { return []; }
  }

  function frontText(item) { return settings.direction === 'ruen' ? item.ru : item.en; }
  function backText(item) { return settings.direction === 'ruen' ? item.en : item.ru; }

  function sortPool(pool) {
    var mode = settings.sort;
    var arr = pool.slice();
    if (mode === 'shuffle') return shuffle(arr);
    if (mode === 'az') return arr.sort(function (a, b) { return String(frontText(a)).localeCompare(String(frontText(b))); });
    if (mode === 'za') return arr.sort(function (a, b) { return String(frontText(b)).localeCompare(String(frontText(a))); });
    if (mode === 'hard') {
      return arr.sort(function (a, b) {
        function rank(x) {
          var s = stats[x.id];
          if (s && s.bad > 0 && s.level === 0) return 0;
          if (!s) return 1;
          if (s.level === 1) return 2;
          return 3;
        }
        var d = rank(a) - rank(b);
        if (d) return d;
        return ((stats[b.id] || {}).bad || 0) - ((stats[a.id] || {}).bad || 0);
      });
    }
    if (mode === 'known') {
      return arr.sort(function (a, b) { return levelOf(b.id) - levelOf(a.id); });
    }
    return arr;
  }

  function buildDeck() {
    var count = settings.count === 'all' ? Infinity : (parseInt(settings.count, 10) || 20);
    var pools = [];
    if (settings.source === 'verbs') pools = [fromVerbs()];
    else if (settings.source === 'dictionary') pools = [fromDictionary()];
    else if (settings.source === 'phrases') pools = [fromPhrases()];
    else if (settings.source === 'sentences') pools = [fromSentences()];
    else if (settings.source === 'prefixes') pools = [fromPrefixes()];
    else if (settings.source === 'suffixes') pools = [fromSuffixes()];
    else if (settings.source === 'roots') pools = [fromRoots()];
    else if (settings.source === 'tenses') pools = [fromTenses()];
    else if (settings.source === 'preps') pools = [fromPreps()];
    else if (settings.source === 'fixedpreps') pools = [fromFixedPreps()];
    else if (settings.source === 'favorites') pools = [fromFavorites()];
    else pools = [fromVerbs(), fromDictionary(), fromPhrases(), fromSentences(), fromPrefixes(), fromSuffixes(), fromRoots(), fromTenses(), fromPreps(), fromFixedPreps(), fromFavorites()];

    pools = pools.map(sortPool).filter(function (p) { return p.length; });
    var out = [];
    if (pools.length === 1) {
      out = pools[0].slice(0, count);
    } else {
      // Смешанная колода: равномерно берём из каждого источника
      var added = true;
      while (out.length < count && added) {
        added = false;
        for (var i = 0; i < pools.length; i++) {
          if (pools[i].length) { out.push(pools[i].shift()); added = true; }
          if (out.length >= count) break;
        }
      }
    }
    deck = out;
    idx = 0;
    revealed = false;
    session = { again: {}, learning: {}, know: {}, skipped: {} };
    return deck;
  }

  function statsLine() {
    var vals = Object.keys(stats).map(function (k) { return stats[k]; });
    var know = vals.filter(function (s) { return s.level === 2; }).length;
    var learning = vals.filter(function (s) { return s.level === 1; }).length;
    var again = vals.filter(function (s) { return s.level === 0 && (s.bad || 0) > 0; }).length;
    return '📊 Прогресс: знаю — ' + know + ' · учу — ' + learning + ' · повторить — ' + again;
  }

  function ipaOf(text) {
    return (window.IPA && text) ? IPA.get(text) : '';
  }

  function renderTrainer() {
    var card = document.getElementById('studyCard');
    var wrap = document.getElementById('studyTrainer');
    if (!card || !wrap) return;
    var fill = document.getElementById('studyProgressFill');
    var prog = document.getElementById('studyProgressText');
    var grades = document.getElementById('studyGrades');
    var actions = document.getElementById('studyActions');

    if (settings.view !== 'trainer') { wrap.style.display = 'none'; return; }
    wrap.style.display = '';

    if (!deck.length) {
      card.innerHTML = '<div style="text-align:center;padding:28px 16px;line-height:1.55;">🎓 Колода пустая.<br>'
        + (settings.source === 'favorites' ? 'Добавь что-нибудь в ⭐ Избранное и возвращайся сюда.' : 'Выбери другой источник выше.')
        + '<br><br><button type="button" class="speak-btn-small" data-goto="tab15">⭐ Избранное</button></div>';
      if (fill) fill.style.width = '0%';
      if (prog) prog.textContent = statsLine();
      if (grades) grades.style.display = 'none';
      if (actions) actions.style.display = 'none';
      return;
    }

    if (idx >= deck.length) {
      var againN = Object.keys(session.again).length;
      var skipN = Object.keys(session.skipped || {}).length;
      var learnN = Object.keys(session.learning).length;
      var knowN = Object.keys(session.know).length;
      card.innerHTML = '<div style="text-align:center;padding:26px 16px;line-height:1.6;">'
        + '<div style="font-size:2.2rem;">🏁</div><b>Сессия завершена</b><br>'
        + '✅ Знаю: ' + knowN + ' · 📘 Учу: ' + learnN + ' · 🔁 Повторить: ' + againN + (skipN ? ' · ⏭ Пропущено: ' + skipN : '') + '<br>'
        + '<span style="font-size:.88rem;color:#5f451f;">' + esc(statsLine()) + '</span><br><br>'
        + '<button type="button" class="speak-btn-small" id="studyRestartBtn">🔄 Новая сессия</button>'
        + ((againN + skipN) ? ' <button type="button" class="speak-btn-small" id="studyAgainBtn" style="background:#8b6946;">🔁 Только повтор (' + (againN + skipN) + ')</button>' : '')
        + '</div>';
      if (fill) fill.style.width = '100%';
      if (prog) prog.textContent = 'Готово: ' + deck.length + ' карточек · ' + statsLine();
      if (grades) grades.style.display = 'none';
      if (actions) actions.style.display = 'none';
      var rb = document.getElementById('studyRestartBtn');
      if (rb) rb.addEventListener('click', function () { buildDeck(); renderAll(); });
      var ab = document.getElementById('studyAgainBtn');
      if (ab) ab.addEventListener('click', function () {
        var ids = Object.keys(session.again).concat(Object.keys(session.skipped || {}));
        deck = deck.filter(function (x) { return ids.indexOf(x.id) !== -1; });
        idx = 0; revealed = false;
        session = { again: {}, learning: {}, know: {}, skipped: {} };
        renderAll();
      });
      return;
    }

    var item = deck[idx];
    var frontIsEn = settings.direction !== 'ruen';
    var front = frontText(item);
    var back = backText(item);
    var frontIpa = frontIsEn ? ipaOf(item.en) : '';
    var backIpa = !frontIsEn ? ipaOf(item.en) : '';

    card.innerHTML = ''
      + (revealed && item.note ? '<div class="study-meta">' + esc(item.note) + '</div>' : '')
      + '<div class="study-front">' + esc(front) + '</div>'
      + (frontIpa ? '<div class="ipa study-ipa-inline">[' + esc(frontIpa) + ']</div>' : '')
      + '<div class="study-back' + (revealed ? '' : ' is-hidden') + '">'
      +   '<div class="study-back-label">' + (frontIsEn ? 'Перевод' : 'English') + '</div>'
      +   '<div class="study-back-text">' + esc(back) + '</div>'
      +   (backIpa ? '<div class="ipa study-ipa-inline">[' + esc(backIpa) + ']</div>' : '')
      +   ''
      + '</div>';

    if (fill) fill.style.width = Math.round((idx / deck.length) * 100) + '%';
    if (prog) prog.textContent = 'Карточка ' + (idx + 1) + ' из ' + deck.length + ' · ' + statsLine();
    if (grades) grades.style.display = revealed ? '' : 'none';
    if (actions) actions.style.display = '';
    var revealBtn = document.getElementById('studyRevealBtn');
    if (revealBtn) revealBtn.textContent = revealed ? '🙈 Скрыть перевод' : '👀 Показать перевод';
    var speakFront = document.getElementById('studySpeakFrontBtn');
    if (speakFront) {
      speakFront.style.display = frontIsEn ? '' : 'none';
      speakFront.setAttribute('data-speak', item.en || '');
    }
    var speakBack = document.getElementById('studySpeakBackBtn');
    if (speakBack) {
      speakBack.style.display = revealed ? '' : 'none';
      speakBack.setAttribute('data-speak', item.speakEn || item.en || '');
    }
  }

  function renderList() {
    var box = document.getElementById('studyList');
    if (!box) return;
    if (settings.view !== 'list') { box.style.display = 'none'; return; }
    box.style.display = '';
    if (!deck.length) {
      box.innerHTML = '<div style="text-align:center;padding:30px;">🎓 Колода пустая — выбери источник выше.</div>';
      return;
    }
    var frontIsEn = settings.direction !== 'ruen';
    var CAP = 500;
    var shown = deck.slice(0, CAP);
    var html = '';
    if (deck.length > CAP) html += '<div class="memory-hack" style="margin-bottom:12px;">Показаны первые ' + CAP + ' из ' + deck.length + ' карточек. Для всей колоды используй режим «Одна карточка».</div>';
    shown.forEach(function (item, i) {
      var lvl = levelOf(item.id);
      var label = lvl === 2 ? '✅ знаю' : (lvl === 1 ? '📘 учу' : ((stats[item.id] || {}).bad ? '🔁 повторить' : '🆕 новое'));
      var ipa = frontIsEn ? ipaOf(item.en) : ipaOf(item.en);
      html += '<div class="study-row" data-study-row="' + i + '">'
        + '<div class="study-row-main"><div class="study-row-front">' + esc(frontText(item))
        + (ipa ? ' <span class="ipa">[' + esc(ipa) + ']</span>' : '') + '</div>'
        + '<div class="study-row-meta">' + label + '</div>'
        + '<div class="study-trans is-hidden" data-study-trans>' + esc(backText(item)) + (item.note ? '<div class="study-row-note">' + esc(item.note) + '</div>' : '') + '</div></div>'
        + '<div class="study-row-actions">'
        +   '<button type="button" class="speak-btn-small" data-study-reveal="' + i + '" title="Показать/скрыть перевод">👀 Перевод</button>'
        +   '<button type="button" class="speak-btn-small" data-speak="' + esc(item.speakEn || item.en) + '" title="Озвучить по-английски">🔊</button>'
        +   '<button type="button" class="speak-btn-small grade-btn" data-study-grade="0" data-study-id="' + esc(item.id) + '" title="Повторить">🔁</button>'
        +   '<button type="button" class="speak-btn-small grade-btn" data-study-grade="1" data-study-id="' + esc(item.id) + '" title="Учу">📘</button>'
        +   '<button type="button" class="speak-btn-small grade-btn" data-study-grade="2" data-study-id="' + esc(item.id) + '" title="Знаю">✅</button>'
        + '</div></div>';
    });
    box.innerHTML = html;
  }

  function renderAll() {
    renderTrainer();
    renderList();
    var line = document.getElementById('studyStatsLine');
    if (line) line.textContent = statsLine();
  }

  function next(step) {
    idx = Math.max(0, Math.min(deck.length, idx + step));
    revealed = false;
    renderTrainer();
  }

  function applyGrade(level) {
    if (idx >= deck.length) return;
    var item = deck[idx];
    grade(item.id, level);
    if (window.Memory) {
      try {
        Memory.record({ en: item.en, ru: item.ru, note: item.note, type: item.source || 'word' },
          level === 2 ? 'ok' : level === 1 ? 'hard' : 'bad');
      } catch (e) {}
    }
    if (level === 0) {
      session.again[item.id] = true;
      deck.push(item); // «повторить» — карточка вернётся в конец сессии
    } else if (level === 1) session.learning[item.id] = true;
    else session.know[item.id] = true;
    idx++;
    revealed = false;
    renderAll();
  }

  function syncControls() {
    var ids = { studySource: 'source', studyDirection: 'direction', studySort: 'sort', studyCount: 'count' };
    Object.keys(ids).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = String(settings[ids[id]]);
    });
    document.querySelectorAll('[data-study-view]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-study-view') === settings.view);
    });
  }

  function bindUI() {
    ['studySource', 'studyDirection', 'studySort', 'studyCount'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || el.dataset.bound) return;
      el.dataset.bound = '1';
      el.addEventListener('change', function () {
        var map = { studySource: 'source', studyDirection: 'direction', studySort: 'sort', studyCount: 'count' };
        settings[map[id]] = el.value;
        saveJSON(SETTINGS_KEY, settings);
        buildDeck();
        renderAll();
      });
    });

    document.querySelectorAll('[data-study-view]').forEach(function (b) {
      if (b.dataset.bound) return;
      b.dataset.bound = '1';
      b.addEventListener('click', function () {
        settings.view = b.getAttribute('data-study-view');
        saveJSON(SETTINGS_KEY, settings);
        syncControls();
        renderAll();
      });
    });

    function on(id, ev, fn) {
      var el = document.getElementById(id);
      if (el && !el.dataset.bound) { el.dataset.bound = '1'; el.addEventListener(ev, fn); }
    }
    on('studyRevealBtn', 'click', function () { revealed = !revealed; renderTrainer(); });
    on('studyPrevBtn', 'click', function () { next(-1); });
    on('studySkipBtn', 'click', function () { if (idx < deck.length) { session.skipped[deck[idx].id] = true; } next(1); });
    on('studyStartBtn', 'click', function () { buildDeck(); renderAll(); });
    on('studyResetBtn', 'click', function () {
      if (!window.confirm('Сбросить весь прогресс проверки знаний?')) return;
      stats = {};
      saveJSON(STATS_KEY, stats);
      buildDeck();
      renderAll();
    });
    document.querySelectorAll('[data-study-grade-main]').forEach(function (b) {
      if (b.dataset.bound) return;
      b.dataset.bound = '1';
      b.addEventListener('click', function () { applyGrade(parseInt(b.getAttribute('data-study-grade-main'), 10)); });
    });

    var list = document.getElementById('studyList');
    if (list && !list.dataset.bound) {
      list.dataset.bound = '1';
      list.addEventListener('click', function (e) {
        var reveal = e.target.closest ? e.target.closest('[data-study-reveal]') : null;
        if (reveal) {
          var row = reveal.closest('.study-row');
          var tr = row ? row.querySelector('[data-study-trans]') : null;
          if (tr) tr.classList.toggle('is-hidden');
          return;
        }
        var g = e.target.closest ? e.target.closest('[data-study-grade]') : null;
        if (g) {
          grade(g.getAttribute('data-study-id'), parseInt(g.getAttribute('data-study-grade'), 10));
          renderList();
          var line = document.getElementById('studyStatsLine');
          if (line) line.textContent = statsLine();
        }
      });
    }
    syncControls();
  }

  function renderStudy() {
    bindUI();
    syncControls();
    if (!deck.length) buildDeck();
    renderAll();
  }
  window.renderStudy = renderStudy;

  // Пресеты тренировки (кнопки в разделе «Избранное» и на главной)
  window.studyApplyPreset = function (preset) {
    Object.assign(settings, preset || {});
    saveJSON(SETTINGS_KEY, settings);
    syncControls();
    buildDeck();
    renderAll();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindUI);
  else bindUI();
})();
