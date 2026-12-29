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
  var state = { section: 'all', view: 'list' , q: '', secQ: '' };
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
    var html = '<article class="ch-card ch-aux' + (a.mine ? ' my-card' : '') + '">';
    html += '<div class="ch-head">' + sticker(a.emoji, a.tone) +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(a.aux) + '</h3>' +
      '<div class="ch-sub"><span class="ch-who">' + esc(a.who) + '</span> <span class="ch-ru ru">' + esc(a.whoRu) + '</span></div></div>' +
      '<div class="ch-headbtns">' + (a.mine ? myDelChip('aux', a.id) : '') +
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
    var mineHead = p.mine ? myDelChip('hubs', p.id) : '';
    var emoji = p.emoji || EMOJI_BY_HUB[title.toLowerCase()] || '🎁';
    var items = p.items || [];
    var html = '<article class="ch-card ch-hub' + (p.mine ? ' my-card' : '') + '">';
    html += '<div class="ch-head">' + sticker(emoji, 'c-cream') +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(title) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru">сочетания слов</span></div></div>' +
      '<div class="ch-headbtns">' + mineHead + fav({ id: 'cheat:hub:' + slug(title), type: 'other', title: title, subtitle: 'Сочетания слов', translation: title, speakText: title, note: 'Сочетания слов' }) + say(title) + '</div></div>';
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
    var html = '<article class="ch-card ch-pv' + (g.mine ? ' my-card' : '') + '">';
    html += '<div class="ch-head">' + sticker(g.emoji, g.tone) +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(g.verb) + '</h3>' +
      '<div class="ch-sub">' + (g.ipa ? '<span class="ch-ipa">[' + esc(g.ipa) + ']</span> ' : '') +
        '<span class="ch-ru ru">' + esc(g.ru) + '</span></div></div>' +
      '<div class="ch-headbtns">' + (g.mine ? myDelChip('phrasal', g.id) : '') +
        '<span class="ch-badge">' + g.items.length + '</span>' + say(g.verb) + '</div></div>';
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

  /* ── 🧪 Лаборатория слова ─────────────────────────────────────── */
  var LAB_PREFIXES = [
    { a: 'un-', hi: 'не / обратное действие', ex: 'happy → unhappy' },
    { a: 're-', hi: 'снова, заново', ex: 'do → redo' },
    { a: 'dis-', hi: 'раз-/отрицание', ex: 'agree → disagree' },
    { a: 'mis-', hi: 'неправильно', ex: 'understand → misunderstand' },
    { a: 'over-', hi: 'слишком, сверх', ex: 'work → overwork' },
    { a: 'under-', hi: 'недо-, под-', ex: 'estimate → underestimate' },
    { a: 'pre-', hi: 'до, заранее', ex: 'view → preview' },
    { a: 'post-', hi: 'после', ex: 'war → postwar' },
    { a: 'in-/im-', hi: 'не (in- перед согласной, im- перед m/p/b)', ex: 'possible → impossible' },
    { a: 'non-', hi: 'не-, без-', ex: 'stop → non-stop' },
    { a: 'de-', hi: 'снять, убрать', ex: 'value → devalue' },
    { a: 'co-', hi: 'вместе', ex: 'worker → co-worker' }
  ];
  var LAB_SUFFIXES = [
    { a: '-er', hi: 'тот, кто делает · сущ.', ex: 'teach → teacher' },
    { a: '-or', hi: 'деятель · сущ.', ex: 'act → actor' },
    { a: '-ist', hi: 'специалист · сущ.', ex: 'art → artist' },
    { a: '-ness', hi: 'качество · сущ.', ex: 'happy → happiness' },
    { a: '-ity', hi: 'качество · сущ.', ex: 'real → reality' },
    { a: '-tion', hi: 'процесс · сущ.', ex: 'create → creation' },
    { a: '-ment', hi: 'результат · сущ.', ex: 'move → movement' },
    { a: '-ance', hi: 'состояние · сущ.', ex: 'important → importance' },
    { a: '-ship', hi: 'связь, статус · сущ.', ex: 'friend → friendship' },
    { a: '-able', hi: 'который можно · прил.', ex: 'read → readable' },
    { a: '-ful', hi: 'полный чего-то · прил.', ex: 'use → useful' },
    { a: '-less', hi: 'без чего-то · прил.', ex: 'home → homeless' },
    { a: '-ous', hi: 'обладающий · прил.', ex: 'danger → dangerous' },
    { a: '-ish', hi: 'слегка, похожий · прил.', ex: 'child → childish' },
    { a: '-ly', hi: 'как? · наречие', ex: 'quick → quickly' },
    { a: '-ing', hi: 'процесс / причастие', ex: 'read → reading' },
    { a: '-ed', hi: 'сделанный / прошедшее', ex: 'close → closed' },
    { a: '-en', hi: 'сделать (глагол)', ex: 'wide → widen' },
    { a: '-al', hi: 'относящийся к · прил.', ex: 'nation → national' },
    { a: '-ize', hi: 'делать таким · глагол', ex: 'modern → modernize' }
  ];

  var lab = { base: '', prefix: '', suffix: '', res: null, chain: null, busy: false, err: '' };

  // черновое склеивание (ИИ всё равно проверит написание)
  function joinWord(base, prefix, suffix) {
    var b = String(base || '').trim().toLowerCase().replace(/[^a-z-]/g, '');
    if (!b) return '';
    var p = String(prefix || '').replace(/-+$/, '');
    var s = String(suffix || '').replace(/^-+/, '');
    var Y_TO_I = ['ness', 'ly', 'ful', 'ous', 'ity', 'er', 'est', 'ment'];
    if (b.charAt(b.length - 1) === 'y' && 'aeiou'.indexOf(b.charAt(b.length - 2)) === -1 &&
      Y_TO_I.indexOf(s) !== -1) b = b.slice(0, -1) + 'i';
    var DROP_E = ['ing', 'able', 'ous', 'ity', 'er', 'ance', 'ence', 'ive', 'ize'];
    if (b.charAt(b.length - 1) === 'e' && b.charAt(b.length - 2) !== 'e' && DROP_E.indexOf(s) !== -1) b = b.slice(0, -1);
    return p + b + s;
  }

  function labPreview() {
    var w = joinWord(lab.base, lab.prefix, lab.suffix);
    return w;
  }

  function chipRow(list, kind) {
    return list.map(function (x) {
      var sel = (kind === 'p' ? lab.prefix : lab.suffix) === x.a;
      return '<button type="button" class="lab-chip' + (sel ? ' on' : '') + '" data-lab-' + kind + '="' + esc(x.a) + '" ' +
        'title="' + esc(x.hi + ' · ' + x.ex) + '">' + esc(x.a) + '</button>';
    }).join('');
  }

  /* ➕ из выжимки: добавить всю родню сразу */
  /* ── v139: добавляем НАБОР, а не одно слово ──────────────────────
     Вписал «happy» → набор: unhappy, happily, happiness, unhappiness…
     Каждое слово раскладывается в СВОИ разделы (семьи, приставки,
     словообразование, ядро/темы…), все попадают в повторение. */
  function addFamily(word, only) {
    if (!window.WordDigest || !window.Memory) return;
    var base = String(word || '').trim();
    var famCatSel = (document.getElementById('addWordCat') || {}).value || '';   // до render() — форма перерисуется и сбросит селект
    var list = (WordDigest.set ? WordDigest.set(base) : []).slice();
    /* галочки из выжимки: база остаётся всегда, остальное — только отмеченное */
    if (only && only.length) {
      var keep = {};
      only.forEach(function (x) { keep[normEn(x)] = 1; });
      list = list.filter(function (x) { return x.kind === 'base' || keep[normEn(x.en)]; });
    }
    if (!list.length) return;
    /* цели ИИ-комплекта фиксируем ДО render(): после перерисовки формы
       включённые в выжимке разделы ещё не применены к новым чипсам.
       touchedNow снимаем ДО labAiTargets: он сбрасывает выборы, а нам надо
       запомнить кликнутые в выжимке разделы в сохранённый набор (ниже) */
    var touchedNow = (addw.touchedCats || []).slice();
    var famTargets = labAiTargets(famCatSel);
    var added = 0, skipped = 0, places = [], addedNames = [];
    list.forEach(function (x) {
      var en = x.en;
      if (Memory.knows && Memory.knows(en)) {
        skipped++;
        return;
      }
      var cats = wordPlaces(en).cats.filter(function (c) { return c && c !== 'dict'; });
      Memory.record({
        en: en, ru: x.ru || '', type: 'word', cats: cats.length ? cats : null,
        own: 1, keepType: true,
        note: x.en === base ? '' : ('в наборе «' + base + '»' + (x.affix ? ' · ' + x.affix : ''))
      }, 'new');
      added++;
      addedNames.push(en);
      cats.forEach(function (c) { if (places.indexOf(c) === -1) places.push(c); });
    });
    addw.done = { word: base, added: added, skipped: skipped, names: addedNames, places: places, total: list.length };
    addw.err = ''; addw.msg = '';
    /* метки разделов и сохранённый набор — ДО render(): перерисовка выжимки
       внутри render() должна уже видеть новые категории слова.
       Раньше эта пометка стояла после render() и к тому же терялась в
       Memory.update (поле cats там не применялось) — категории не появлялись */
    if (famTargets.length) {
      try {
        if (window.Memory && Memory.allCards && Memory.update) {
          var bc = Memory.allCards().filter(function (c) { return c && normEn(c.en) === normEn(base); })[0];
          if (bc && bc.id) {
            var mc = (bc.cats || []).slice(), grew = false;
            famTargets.forEach(function (tc) { if (mc.indexOf(tc) === -1) { mc.push(tc); grew = true; } });
            if (grew) Memory.update(bc.id, { cats: mc });
          }
        }
      } catch (e) {}
      /* кликнутые в выжимке разделы запоминаем надолго: путь набора раньше
         saveCats не вызывал вовсе — после перезахода выбор терялся и
         повторное нажатие ничего не создавало */
      if (touchedNow.length) {
        try {
          var prevLock = savedCats();
          var mergedCats = (prevLock && prevLock.cats ? prevLock.cats.slice() : []);
          touchedNow.forEach(function (tc) { if (mergedCats.indexOf(tc) === -1) mergedCats.push(tc); });
          saveCats(mergedCats);
        } catch (e) {}
      }
    }
    try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
    try { if (window.WordDigest.invalidateSet) WordDigest.invalidateSet(); } catch (e) {}
    render();
    /* render() пересобирает форму с пустым полем ввода — возвращаем слово и
       перерисовываем выжимку, иначе после нажатия оставалась пустая форма */
    try {
      var awEl = document.getElementById('addWordEn');
      if (awEl && !awEl.value) awEl.value = base;
      updateAddWordInfo();
    } catch (e) {}
    var msg = '✅ Набор «' + base + '»: добавлено ' + added + ' из ' + list.length +
      (skipped ? ' · уже было: ' + skipped : '') +
      (places.length ? ' · ' + places.map(function (c) { return CAT_LABEL[c] || c; }).join(' · ') : '');
    try { if (window.Guard && Guard.toast) Guard.toast(msg); } catch (e) {}
    /* v152: если раздел выбран сама (категория или включён в выжимке) — карточка
       раздела для базового слова соберётся с ИИ сразу; уже есть — не вызываем */
    if (famTargets.length && addw.done) {
      /* даже если все слова набора уже были (added === 0): выбранные сейчас
         категории достраиваем — sectionHasCard отсекает существующие без ИИ */
      addw.done.aiNote = '🤖 Собираю карточку в выбранный раздел…';
      addRenderOnly();
      /* после создания карточек выжимку на экране перерисовываем заново:
         раньше обновлялся только блок результата, и новые категории в
         видимой выжимке не появлялись, пока слово не вводили ещё раз */
      var refreshDigest = function () {
        try { digestInto('addWordDigest', base, true); applySavedCats(); } catch (e) {}
      };
      labSectionCards(base, famTargets).then(function (notes) {
        if (addw.done) addw.done.aiNote = notes.join(' · ');
        addRenderOnly();
        refreshDigest();
      }, function () {
        if (addw.done) addw.done.aiNote = '';
        addRenderOnly();
        refreshDigest();
      });
    }
  }
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-wd-fam]') : null;
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    var box = t.closest('.wd-block') || t.closest('.lab-add') || document;
    var marks = box.querySelectorAll('[data-wd-pick]');
    var picks = [];
    marks.forEach(function (inp) { if (inp.checked) picks.push(inp.getAttribute('data-wd-pick')); });
    addFamily(t.getAttribute('data-wd-fam'), marks.length ? picks : null);
  }, true);

  /* «все» / «никуда» для галочек набора + живой счётчик на кнопке */
  function syncFamBtn(box) {
    var btn = box.querySelector('.wd-fambtn');
    if (!btn) return;
    var all = box.querySelectorAll('[data-wd-pick]');
    if (!all.length) return;
    var on = 0;
    all.forEach(function (i) { if (i.checked) on++; });
    btn.textContent = on ? ('➕ Добавить выбранное — ' + on + ' из ' + all.length)
      : '➕ Ничего не отмечено — поставь галочки';
    if ('disabled' in btn) btn.disabled = !on;
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-wd-pickall]') : null;
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    var on = b.getAttribute('data-wd-pickall') === '1';
    var box = b.closest('.wd-block') || document;
    box.querySelectorAll('[data-wd-pick]').forEach(function (i) { i.checked = on; });
    syncFamBtn(box);
  }, true);
  document.addEventListener('change', function (e) {
    var i = e.target;
    if (!i || !i.getAttribute || !i.getAttribute('data-wd-pick')) return;
    syncFamBtn(i.closest('.wd-block') || document);
  }, true);

  /* 📋 выжимка по слову — локально, без ключа ИИ */
  function digestHtml(word, selectable) {
    if (!window.WordDigest) return '';
    try { return WordDigest.html(word, { selectable: !!selectable }); } catch (e) { return ''; }
  }
  function digestInto(id, word, selectable) {
    var box = document.getElementById(id);
    if (!box) return;
    box.innerHTML = digestHtml(word, selectable);
  }
  var digestTimer = null;
  function digestSoon(id, word, selectable) {
    if (digestTimer) clearTimeout(digestTimer);
    digestTimer = setTimeout(function () { digestInto(id, word, selectable); }, 140);
  }
  /* «⚙️ изменить» — раскрыть полный список разделов */
  document.addEventListener('click', function (e) {
    var m = e.target && e.target.closest ? e.target.closest('#addWordDigest [data-wd-more]') : null;
    if (!m) return;
    e.preventDefault(); e.stopPropagation();
    var box = m.closest('.wd-block').querySelector('.wd-cats-more');
    if (box) { box.hidden = !box.hidden; m.textContent = box.hidden ? '⚙️ изменить' : 'скрыть лишнее'; }
  }, true);
  /* «все» / «никуда» — разом включить или снять все разделы */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#addWordDigest [data-wd-all]') : null;
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    var on = b.getAttribute('data-wd-all') === '1';
    document.querySelectorAll('#addWordDigest .wd-cat[data-wd-cat]').forEach(function (c) {
      c.classList.toggle('on', on);
      c.classList.toggle('wd-cat-off', !on);
      noteCatChoice(c.getAttribute('data-wd-cat'), on);   // «все»/«никуда» — тоже заданные категории
    });
  }, true);

  /* «показать ещё N семей» — без перерисовки всех 330 */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-fam-more]') : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    famShown['families'] = (famShown['families'] || FAM_CAP) + FAM_CAP;
    render();
  }, true);

  /* «показать все» свои карточки раздела */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-own-more]') : null;
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    ownExpanded[b.getAttribute('data-own-more')] = 1;
    render();
  }, true);

  /* ✏️ у своей карточки: открыть её в «Мои слова» для правки */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-own-edit]') : null;
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    mine.editId = b.getAttribute('data-own-edit');
    mine.msg = ''; mine.err = '';
    if (Cheats.openSection) Cheats.openSection('mine');
  }, true);

  /* переход из подсказки поиска в нужный раздел */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#chSearchInfo [data-gs-sec]') : null;
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    var sec = b.getAttribute('data-gs-sec');
    if (sec && Cheats.openSection) Cheats.openSection(sec);
  }, true);

  /* включить/выключить раздел прямо в выжимке */
  document.addEventListener('click', function (e) {
    var c = e.target && e.target.closest ? e.target.closest('#addWordDigest [data-wd-cat]') : null;
    if (!c) return;
    e.preventDefault();
    e.stopPropagation();
    var wasOn = c.classList.contains('on');
    c.classList.toggle('on', !wasOn);
    c.classList.toggle('wd-cat-off', wasOn);
    /* v152: раздел, который пользователь САМ включил в выжимке, запоминаем —
       при добавлении ИИ соберёт туда карточку (авто-включённые разделы не в счёт) */
    var wdId = c.getAttribute('data-wd-cat');
    if (wdId) noteCatChoice(wdId, !wasOn);
  }, true);
  /* ── выбор разделов в выжимке: что пользователь включила/выключила САМА ──
     touchedCats — включила кликом; catVeto — выключила кликом (сильнее сохранённого
     набора); choiceWord — слово, к которому выбор относится: повторный input того же
     слова (автодополнение) выбор не сбрасывает, а вот genuinely новое слово — да. */
  function curAddWord() {
    var el = document.getElementById('addWordEn');
    return String((el && el.value) || '').trim().toLowerCase().split(/[,;\n]/)[0].trim();
  }
  function noteCatChoice(id, on) {
    if (!id) return;
    if (!addw.catVeto) addw.catVeto = {};
    if (!addw.touchedCats) addw.touchedCats = [];
    addw.choiceWord = curAddWord();
    var i = addw.touchedCats.indexOf(id);
    if (on) {
      if (i === -1) addw.touchedCats.push(id);
      delete addw.catVeto[id];
    } else {
      if (i !== -1) addw.touchedCats.splice(i, 1);
      addw.catVeto[id] = 1;
    }
  }
  function resetCatChoices() { addw.touchedCats = []; addw.catVeto = {}; addw.choiceWord = ''; }

  /* выбранные разделы запоминаются: настроила один раз — дальше все слова туда */
  var CATS_KEY = 'enAddWordCats:v1';
  function savedCats() {
    try {
      var raw = localStorage.getItem(CATS_KEY);
      if (!raw) return null;
      var v = JSON.parse(raw);
      return (v && v.lock) ? v : null;
    } catch (e) { return null; }
  }
  function saveCats(cats) {
    try { localStorage.setItem(CATS_KEY, JSON.stringify({ lock: true, cats: cats || [] })); } catch (e) {}
  }
  function applySavedCats() {
    var saved = savedCats();
    var box = document.getElementById('addWordDigest');
    if (!box) return;
    if (saved) {
      box.querySelectorAll('.wd-cat[data-wd-cat]').forEach(function (c) {
        var id = c.getAttribute('data-wd-cat');
        // запомненный набор ДОБАВЛЯЕТСЯ к подходящим по базе, а не заменяет их
        if (saved.cats.indexOf(id) !== -1) {
          c.classList.add('on');
          c.classList.remove('wd-cat-off');
        }
      });
    }
    /* ручные включения/отключения ЭТОГО слова сильнее сохранённого набора:
       перерисовка выжимки не должна их терять и «воскрешать» снятые разделы */
    box.querySelectorAll('.wd-cat[data-wd-cat]').forEach(function (c) {
      var id = c.getAttribute('data-wd-cat');
      if (addw.catVeto && addw.catVeto[id]) {
        c.classList.remove('on');
        c.classList.add('wd-cat-off');
      } else if (addw.touchedCats && addw.touchedCats.indexOf(id) !== -1) {
        c.classList.add('on');
        c.classList.remove('wd-cat-off');
      }
    });
  }

  /* какие разделы выбраны в выжимке (пусто → авто) */
  function pickedCats() {
    var out = [];
    document.querySelectorAll('#addWordDigest .wd-cat.on').forEach(function (c) {
      var v = c.getAttribute('data-wd-cat');
      if (v && out.indexOf(v) === -1) out.push(v);
    });
    return out;
  }

  function labResultHtml() {
    if (lab.err) return '<div class="lab-err">⚠ ' + esc(lab.err) + '</div>';
    var out = '';
    if (lab.res) {
      var r = lab.res;
      if (r.raw) {
        out += '<div class="lab-card"><div class="lab-card-title">🤖 Проверка слова</div>' +
          '<div class="lab-raw">' + esc(r.raw).replace(/\n/g, '<br>') + '</div></div>';
      } else {
        var ok = r.real !== false;
        out += '<div class="lab-card ' + (ok ? 'lab-ok' : 'lab-no') + '">' +
          '<div class="lab-verdict">' + (ok ? '✅ Слово существует' : '⚠️ Такого слова в английском нет') + '</div>' +
          '<div class="lab-wordline">' + sayText(r.correct || labPreview()) + ' <b>' + esc(r.correct || labPreview()) + '</b>' +
          (r.pos ? ' <span class="lab-pos">' + esc(r.pos) + '</span>' : '') + '</div>' +
          (r.meaning ? '<div class="lab-meaning">' + esc(r.meaning) + '</div>' : '') +
          (r.example ? '<div class="lab-ex">' + esc(r.example) + '</div>' : '') +
          (r.why ? '<div class="lab-why">💡 ' + esc(r.why) + '</div>' : '') +
          '<div class="lab-actions">' +
          (r.correct ? '<button type="button" class="lab-btn" data-lab-srs="' + esc(r.correct) + '" data-lab-srs-ru="' + esc(r.meaning || '') + '">📌 В повторение</button>' : '') +
          (r.correct ? '<button type="button" class="lab-btn" data-lab-my="' + esc(r.correct) + '" data-lab-my-ru="' + esc(r.meaning || '') + '">➕ В мои слова</button>' : '') +
          (r.correct && (lab.prefix || lab.suffix) ? '<button type="button" class="lab-btn" data-lab-affix="' + esc(r.correct) + '" data-lab-affix-ru="' + esc(r.meaning || '') + '">🧬 В «Приставки и корни»</button>' : '') +
          '</div>' +
          (r.correct ? '<div class="lab-hint">📌 — слово пойдёт в повторение («Сегодня»), ➕ — появится в шпаргалках, раздел «⭐ Ядро» → «Мои слова», и его найдёт поиск. 🧬 — карточка приставки/суффикса с этим словом в «🧬 Приставки и корни».</div>' : '') +
          (r.close && r.close.length ? '<div class="lab-close"><div class="lab-sub">Похожие настоящие слова</div>' +
            r.close.filter(function (c) { return c && c.word; }).map(function (c) {
              return '<button type="button" class="lab-close-item" data-lab-srs="' + esc(c.word) + '" data-lab-srs-ru="' + esc(c.ru || '') + '">' +
                sayText(c.word) + '<b>' + esc(c.word) + '</b>' + (c.ru ? ' — ' + esc(c.ru) : '') + ' <span class="lab-plus">📌</span></button>';
            }).join('') + '</div>' : '') +
          (r.note ? '<div class="lab-note">📝 ' + esc(r.note) + '</div>' : '') +
          '</div>';
      }
    }
    var savedIds = [lab.savedId, lab.chainSavedId].filter(Boolean);
    if (savedIds.length) {
      out += '<div class="lab-savebar">💾 <b>Результат уже в «Моих сохранениях»</b>' +
        '<button type="button" class="vault-btn is-saved" data-saved-id="' + esc(savedIds[savedIds.length - 1]) + '">открыть</button>' +
        '<span class="lab-savehint">его видно поиском (Ctrl/⌘ + K) и без ключа ИИ</span></div>';
    }
    if (lab.chain) {
      var c = lab.chain;
      if (c.raw) {
        out += '<div class="lab-card"><div class="lab-card-title">🔗 Превращения слова</div>' +
          '<div class="lab-raw">' + esc(c.raw).replace(/\n/g, '<br>') + '</div></div>';
      } else {
        out += '<div class="lab-card lab-chain">' +
          '<div class="lab-card-title">🔗 Превращения слова «' + esc(c.root || lab.base) + '»' +
          (c.pos ? ' <span class="lab-pos">' + esc(c.pos) + '</span>' : '') + '</div>' +
          (c.meaning ? '<div class="lab-meaning">' + esc(c.meaning) + '</div>' : '') +
          '<div class="lab-chain-list">' +
          (c.family || []).filter(function (f) { return f && f.word; }).map(function (f) {
            return '<div class="lab-chain-row">' +
              '<span class="lab-chain-pos">' + esc(f.pos || '') + '</span>' +
              '<span class="lab-chain-word">' + sayText(f.word) + '<b>' + esc(f.word) + '</b></span>' +
              '<span class="lab-chain-ru">' + esc(f.ru || '') + '</span>' +
              (f.affix ? '<span class="lab-chain-affix">' + esc(f.affix) + '</span>' : '') +
              '<button type="button" class="lab-btn tiny" data-lab-srs="' + esc(f.word) + '" data-lab-srs-ru="' + esc(f.ru || '') + '" title="В повторение">📌</button>' +
              '<button type="button" class="lab-btn tiny" data-lab-my="' + esc(f.word) + '" data-lab-my-ru="' + esc(f.ru || '') + '" title="В мои слова">➕</button>' +
              '</div>';
          }).join('') + '</div>' +
          (c.rule ? '<div class="lab-why">💡 ' + esc(c.rule) + '</div>' : '') +
          (c.trap ? '<div class="lab-note">⚠️ ' + esc(c.trap) + '</div>' : '') +
          '</div>';
      }
    }
    return out;
  }

  function sayText(t) {
    return '<button type="button" class="lab-say" data-lab-say="' + esc(String(t || '').replace(/"/g, '')) + '" title="Прослушать">🔊</button>';
  }

  /* ── ➕ новое слово: с ИИ или вручную → в повторение ───────────── */
  var addw = { busy: false, err: '', items: [], list: false, msg: '', editId: null, touchedCats: [], catVeto: {}, choiceWord: '' };
  var MY_LIST_CAP = 60;          // сколько своих слов рисуем за раз
  var addwShown = 0;             // «＋ показать ещё»

  function myWordsRaw() {
    if (!window.Memory || !Memory.allCards) return [];
    return Memory.allCards().filter(function (c) { return c && (c.type === 'word' || c.type === 'new'); });
  }
  /* v142: одно слово/фраза — одна строка (дубли не показываем) */
  function normEn(x) { return String(x || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function myWords() {
    var seen = {}, out = [];
    myWordsRaw().forEach(function (c) {
      var k = normEn(c.en);
      if (!k || seen[k]) return;
      seen[k] = 1;
      out.push(c);
    });
    return out;
  }
  /* Карточки не удаляются автоматически никогда: раньше при первом открытии
     лаборатория молча стирала «точные копии». Теперь только вручную —
     кнопкой «♻️ убрать дубли» в «📚 Мои слова». */
  function autoDedupeMyWords() {
    return 0;
    var seen = {}, exact = [];
    myWordsRaw().forEach(function (c) {
      var k = normEn(c.en) + '\u0001' + normEn(c.ru);
      if (!normEn(c.en)) return;
      if (seen[k]) { exact.push(c.id); return; }
      seen[k] = c;
    });
    if (!exact.length) return 0;
    exact.forEach(function (id) { try { Memory.forget(id); } catch (e2) {} });
    return exact.length;
  }
  /* id лишних копий (оставляем ту, что дальше в повторении) */
  function myWordDupIds() {
    var best = {}, dups = [];
    myWordsRaw().forEach(function (c) {
      var k = normEn(c.en);
      if (!k) return;
      if (!best[k]) { best[k] = c; return; }
      var a = best[k], b = c;
      var keep = ((b.box || 0) > (a.box || 0)) ? b : a;
      var drop = (keep === a) ? b : a;
      best[k] = keep;
      dups.push(drop.id);
    });
    return dups;
  }

  /* ── v137: один блок «слово → выжимка → добавить» ───────────────
     Всё лишнее (категория, «что это», ИИ-разбор) спрятано в «⚙️ уточнить». */
  function addWordHtml() {
    var n = myWords().length;
    var hasKey = !!(window.AI && AI.hasKey && AI.hasKey());
    var h = '<div class="lab-card lab-add">' +
      '<div class="lab-card-title">✍️ Слово</div>' +
      '<label class="lab-lbl lab-lbl-big">Впиши слово или фразу' +
        '<input type="text" id="addWordEn" class="lab-input lab-input-big" autocomplete="off" spellcheck="false" ' +
        'placeholder="care · take a nap · apply for"></label>' +
      '<div id="addWordInfo" class="lab-info">✍️ Начни вписывать — сразу покажу всё, что известно об этом слове, и куда его можно положить.</div>' +
      '<div class="lab-digest lab-digest-main" id="addWordDigest">' + digestHtml('', true) + '</div>' +
      '<div class="lab-btns lab-btns-main">' +
        '<button type="button" class="lab-btn primary lab-btn-big" id="addWordSet">➕ Добавить весь набор</button>' +
        '<button type="button" class="lab-btn" id="addWordManual">➕ только это слово</button>' +
        '<button type="button" class="lab-btn ghost" id="addWordList">📚 Мои слова: ' + n + '</button>' +
      '</div>' +
      '<div class="lab-addhint">Слово уйдёт в 🧠 повторение (сегодня → завтра → через 3 дня…) и в бэкап прогресса. ' +
      'Выберешь категорию в «⚙️ Уточнить» — ИИ сразу сделает карточку и в том разделе (если её ещё нет). ' +
      'Найти и удалить — «📚 Мои слова».</div>' +
      '<details class="lab-more"><summary>⚙️ Уточнить: перевод, разделы, свой вариант</summary>' +
        '<div class="lab-addrow">' +
          '<label class="lab-lbl">Перевод (можно пусто)<input type="text" id="addWordRu" class="lab-input" autocomplete="off" placeholder="забота"></label>' +
        '</div>' +
        '<label class="lab-addall"><input type="checkbox" id="addWordAll" checked> ' +
          '<b>сразу во все подходящие разделы</b> — связки, синонимы, темы, семьи… (можно снять и выбрать свой ниже)</label>' +
        '<div class="lab-addrow">' +
          '<label class="lab-lbl">Что это<select id="addWordKind" class="lab-input">' +
            '<option value="">🎯 авто — приложение разберётся</option>' +
            '<option value="word">🔤 это слово</option>' +
            '<option value="phrase">💬 это фраза</option>' +
            '<option value="text">📄 это текст / предложение</option>' +
          '</select></label>' +
          '<label class="lab-lbl">Категория<select id="addWordCat" class="lab-input">' +
            '<option value="">🎯 авто (по базе)</option>' +
            '<option value="families">🌱 семьи слов</option>' +
            '<option value="synonyms">🔁 синонимы</option>' +
            '<option value="linkers">🔗 связки</option>' +
            '<option value="core">⭐ ядро</option>' +
            '<option value="topics">🗂 темы</option>' +
            '<option value="phrasal">📓 фразовые</option>' +
            '<option value="hubs">🎁 сочетания</option>' +
            '<option value="suffix">🏷️ словообразование</option>' +
            '<option value="affixes">🧬 приставки и корни</option>' +
            '<option value="mine">➕ моё</option>' +
          '</select></label>' +
        '</div>' +
        '<div class="t-note" style="margin:6px 0 0;">🎯 Выбирать не обязательно: слово → 📖 Словарь, фраза → 💬 Фразы, ' +
          'связка → 🔗 Связки, фразовый глагол → 📓 Фразовые. Своя категория главнее: если раздел выбран здесь ' +
          '(или сама включила его в выжимке «куда попадёт») — ИИ сразу соберёт там карточку; карточка уже есть — ' +
          'ИИ не вызываем. В авто-режиме карточки раздела сами не создаются — только повторение.</div>' +
        '<div class="lab-btns">' +
          '<button type="button" class="lab-btn" id="addWordGo"' + (addw.busy ? ' disabled' : '') + '>' +
            (addw.busy ? '⏳ Добавляю…'
              : (hasKey ? '🤖 Разобрать с ИИ и добавить' : '🤖 Разобрать с ИИ (нужен ключ)')) + '</button>' +
        '</div>' +
      '</details>' +
      '<div class="lab-addresult">' + addResultHtml() + '</div>' +
      '</div>';
    return h;
  }

  /* 🧾 что именно легло и куда — с переходом в раздел одним нажатием */
  /* «🌱 семьи» → «🌱 Семьи»: поднимаем первую букву, даже если перед ней эмодзи */
  function cap1(x) { return String(x || '').replace(/([а-яёa-z])/, function (m) { return m.toUpperCase(); }); }
  function labDoneHtml() {
    var d = addw.done;
    if (!d) return '';
    var places = (d.places || []).filter(function (c) { return CAT_LABEL[c]; });
    var names = (d.names || []).filter(Boolean);
    var h = '<div class="lab-done">' +
      '<div class="lab-done-top">✅ <b>' + esc(d.word) + '</b> — ' +
      (d.added ? 'добавлено слов: <b>' + d.added + '</b>' + (d.total > d.added ? ' из ' + d.total : '')
        : 'новых слов нет — всё уже было') +
      (d.skipped ? ' · уже было: ' + d.skipped : '') + '</div>' +
      (names.length ? '<div class="lab-done-names">' + names.slice(0, 12).map(function (x) { return esc(x); }).join(' · ') +
        (names.length > 12 ? ' …' : '') + '</div>' : '') +
      '<div class="lab-done-where">' + (places.length
        ? 'Лежит в: ' + places.map(function (c) { return '<b>' + esc(cap1(CAT_LABEL[c])) + '</b>'; }).join(' · ')
        : 'Слово в повторении и в «📚 Мои слова»') + '</div>' +
      (d.aiNote ? '<div class="lab-done-ai">' + esc(d.aiNote) + '</div>' : '') +
      '<div class="lab-done-btns">' +
      '<button type="button" class="lab-btn primary" data-lab-go="mine">📚 Мои слова</button>' +
      places.slice(0, 3).map(function (c) {
        return '<button type="button" class="lab-btn" data-lab-go="' + esc(c) + '">' + esc(cap1(CAT_LABEL[c])) + '</button>';
      }).join('') +
      '<button type="button" class="lab-btn ghost" data-lab-done-x="1">✕</button>' +
      '</div></div>';
    return h;
  }

  function addResultHtml() {
    var autoRemoved = autoDedupeMyWords();
    var h = labDoneHtml();
    if (autoRemoved) h += '<div class="lab-saved-msg">♻️ Убрала ' + autoRemoved + ' точных повтор' + (autoRemoved === 1 ? '' : 'а') + ' — по одному слову на карточку.</div>';
    if (addw.msg) h += '<div class="lab-saved-msg">✅ ' + esc(addw.msg) + '</div>';
    if (addw.err) h += '<div class="lab-err">⚠ ' + esc(addw.err) + '</div>';
    if (addw.items.length) {
      h += '<div class="addw-cards">' + addw.items.map(function (w) {
        return '<div class="addw-card">' +
          '<div class="addw-top"><b>' + esc(w.en) + '</b>' +
          (w.ipa ? ' <span class="addw-ipa">' + esc(w.ipa) + '</span>' : '') +
          (w.pos ? ' <span class="lab-pos">' + esc(w.pos) + '</span>' : '') + '</div>' +
          '<div class="addw-ru ru">' + esc(w.ru || '') + '</div>' +
          (w.example ? '<div class="addw-ex">' + esc(w.example) + (w.example_ru ? ' — ' + esc(w.example_ru) : '') + '</div>' : '') +
          (w.note ? '<div class="addw-note">💡 ' + esc(w.note) + '</div>' : '') +
          ((w.family && w.family.length) ? '<div class="addw-fam">Родня: ' + w.family.filter(function (x) { return x && x.word; })
            .map(function (x) { return '<b>' + esc(x.word) + '</b>' + (x.ru ? ' — ' + esc(x.ru) : ''); }).join(' · ') + '</div>' : '') +
          '<div class="addw-btns">' + sayText(w.en) +
            '<span class="addw-ok">📌 в повторении</span></div>' +
          '</div>';
      }).join('') + '</div>';
    }
    if (addw.list) {
      var arr = myWords();
      var dupIds = myWordDupIds();
      var arrAll = arr.length;
      var q = String(addw.q || '').toLowerCase().trim();
      if (q) {
        arr = arr.filter(function (w) {
          return (String(w.en || '') + ' ' + String(w.ru || '') + ' ' + String(w.note || '')).toLowerCase().indexOf(q) !== -1;
        });
      }
      var cap = q ? 999 : (addwShown || MY_LIST_CAP);
      h += '<div class="addw-list"><div class="addw-list-cap">📚 Мои слова в повторении · ' + arr.length +
        (arr.length ? '<button type="button" class="addw-clear" data-addw-clear="1" title="Убрать все слова из повторения">🧹 очистить всё</button>' : '') +
        (dupIds.length ? '<button type="button" class="addw-clear" data-addw-dedup="1" title="Убрать повторы: останется одна карточка">♻️ убрать дубли · ' + dupIds.length + '</button>' : '') +
        (arrAll > 12 ? '<input type="search" id="addwFind" class="addw-find" placeholder="🔍 найти своё слово" autocomplete="off" value="' + esc(addw.q || '') + '">' : '') +
        '<span class="addw-found">' + (q ? 'найдено: ' + arr.length + ' из ' + arrAll : '') + '</span>' +
        '</div>' +
        (arr.length ? arr.slice(0, cap).map(function (w) {
          if (addw.editId === w.id) {
            return '<div class="addw-row is-edit">' +
              '<input type="text" class="addw-in addw-in-en" value="' + esc(w.en) + '" spellcheck="false" placeholder="английский">' +
              '<input type="text" class="addw-in addw-in-ru" value="' + esc(w.ru || '') + '" placeholder="перевод">' +
              '<button type="button" class="addw-ok-btn" data-addw-save="' + esc(w.id) + '" title="Сохранить">✓</button>' +
              '<button type="button" class="addw-del" data-addw-cancel="1" title="Отменить">✕</button></div>';
          }
          var isLong = String(w.en || '').length > 26 || String(w.ru || '').length > 34;
          return '<div class="addw-row' + (isLong ? ' is-long' : '') + '">' + sayText(w.en) +
            '<span class="addw-row-txt">' +
              '<span class="addw-row-en">' + esc(w.en) + '</span>' +
              '<span class="addw-row-ru ru">' + esc(w.ru || '') + '</span>' +
            '</span>' +
            '<span class="addw-row-box" title="Бокс повторения: чем больше, тем крепче знание">' + (w.box != null ? 'b' + w.box : '') + '</span>' +
            '<button type="button" class="addw-del addw-edit" data-addw-edit="' + esc(w.id) + '" title="Изменить слово или перевод">✏️</button>' +
            '<button type="button" class="addw-del" data-addw-del="' + esc(w.id) + '" title="Убрать из повторения">🗑</button>' +
            '</div>';
        }).join('') : '<div class="addw-empty">Пока пусто — добавь первое слово выше.</div>') +
        (arrAll > cap && !q ? '<button type="button" class="my-more" data-addw-more="1">＋ показать ещё ' +
          Math.min(MY_LIST_CAP, arrAll - cap) + ' · показано ' + cap + ' из ' + arrAll + '</button>' : '') +
        '</div>';
    }
    return h;
  }

  /* «＋ показать ещё» в списке своих слов */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-addw-more]') : null;
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    addwShown = (addwShown || MY_LIST_CAP) + MY_LIST_CAP;
    addRenderOnly();
  }, true);
  /* поиск по своим словам — фильтр прямо в списке, без перерисовки */
  /* переход в раздел из любых блоков лаборатории (в т.ч. из результата списка) */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-lab-go]') : null;
    if (!b || (b.closest && b.closest('.lab-addresult'))) return;   // этот случай уже обработан
    e.preventDefault();
    e.stopPropagation();
    var to = b.getAttribute('data-lab-go');
    addw.done = null; bulk.res = null;
    state.section = to === 'mine' ? 'mine' : to;
    state.view = 'list'; state.q = ''; state.secQ = '';
    render();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (er) {}
  }, true);

  var findTimer = null;
  document.addEventListener('input', function (e) {
    var inp = e.target;
    if (!inp || inp.id !== 'addwFind') return;
    var val = inp.value;
    if (findTimer) clearTimeout(findTimer);
    findTimer = setTimeout(function () {
      addw.q = val;
      addRenderOnly();
      var again = document.getElementById('addwFind');
      if (again) {
        again.focus();
        try { again.setSelectionRange(val.length, val.length); } catch (er) {}
      }
    }, 170);
  }, true);

  function addRenderOnly() {
    var box = document.querySelector('.lab-addresult');
    if (box) box.innerHTML = addResultHtml();
    var cnt = document.getElementById('addWordList');
    if (cnt) cnt.textContent = '📚 Мои слова: ' + myWords().length;
  }

  function normList(raw) {
    return String(raw || '').split(/[,\n;]+/).map(function (x) { return x.trim(); })
      .filter(Boolean).slice(0, 20);
  }

  /* тип и категория: что выбрала пользовательница, иначе решает ИИ/правило */
  var CAT_SET = ['families', 'synonyms', 'linkers', 'core', 'topics', 'phrasal', 'hubs', 'suffix',
    'prefixes', 'affixes', 'aux', 'life', 'grammar', 'adjprep', 'false', 'traps', 'mine', 'sentences', 'text'];
  function readWordKind(first) {
    var sel = document.getElementById('addWordKind');
    var v = sel ? sel.value : '';
    if (v === 'word' || v === 'phrase' || v === 'text') return v;
    // авто: локальный классификатор, без токенов ИИ
    if (window.WordCat) { try { return WordCat.classify(first).kind; } catch (e) {} }
    return (String(first || '').trim().split(/\s+/).length >= 2) ? 'phrase' : 'word';
  }
  function autoCat(en) {
    if (!window.WordCat) return '';
    try { return WordCat.classify(en).cat || ''; } catch (e) { return ''; }
  }
  function normCat(c) {
    var v = normCat0(c);
    return v === 'prefixes' ? 'affixes' : v;
  }
  function normCat0(c) { c = String(c || '').trim(); return CAT_SET.indexOf(c) !== -1 ? c : ''; }

  /* наполняем карточку тем, что знает база: перевод, пример, аффикс, родня.
     После создания всё это хранится в самой карточке — ключ ИИ больше не нужен. */
  function enrichCard(card) {
    if (!card || !card.en) return card;
    try {
      if (!window.WordDigest) return card;
      var d = WordDigest.get(card.en);
      if (!d) return card;
      if (!card.ru) {
        card.ru = d.ru || '';
        if (!card.ru && d.secs && d.secs.length) {
          for (var _i = 0; _i < d.secs.length; _i++) {
            if (d.secs[_i] && d.secs[_i].ru) { card.ru = d.secs[_i].ru; break; }
          }
        }
      }
      if (!card.ex && d.examples && d.examples.length) {
        card.ex = d.examples[0].en || '';
        card.exRu = d.examples[0].ru || '';
      }
      if (!card.affix && d.affix) {
        var sf = d.affix.suffix, pf = d.affix.prefix;
        card.affix = (sf && sf.affix) || (pf && pf.affix) || '';
      }
      if (!card.pos && d.pos) card.pos = d.pos;
      if ((!card.family || !card.family.length) && WordDigest.familyWords) {
        var fam = WordDigest.familyWords(card.en).slice(0, 8);
        if (fam.length) card.family = fam;
      }
      if (!card.note) {
        var s0 = (d.secs && d.secs[0]) || null;
        if (s0 && s0.note) card.note = s0.note;
      }
    } catch (e) {}
    return card;
  }

  function addWordRecord(w) {
    if (!window.Memory || !Memory.record) return null;
    var kind = (w.kind === 'phrase' || w.kind === 'text' || w.kind === 'word') ? (w.kind === 'text' ? 'phrase' : w.kind) : readWordKind(w.en);
    var manualCat = normCat(w.cat);          // раздел, выбранный руками в селекте
    var cats = null, catsLock = false;
    if (w.catsLock) {                         // явный выбор в выжимке (даже «никуда»)
      cats = (w.cats || []).slice();
      catsLock = true;
      if (manualCat && cats.indexOf(manualCat) === -1) cats.unshift(manualCat);
    } else if (w.cats && w.cats.length) {     // разделы, отмеченные в выжимке
      cats = w.cats.slice();
      if (manualCat && cats.indexOf(manualCat) === -1) cats.unshift(manualCat);
    } else if (w.all) {                       // «сразу во все подходящие разделы»
      cats = wordPlaces(w.en).cats.filter(function (c) { return c && c !== 'dict'; });
      if (manualCat && cats.indexOf(manualCat) === -1) cats.unshift(manualCat);
    }
    var cat = manualCat || (cats && cats.length ? cats[0] : autoCat(w.en));
    Memory.record({
      en: w.en, ru: w.ru || '', note: w.note || '',
      ex: w.ex || '', exRu: w.exRu || '', affix: w.affix || '', pos: w.pos || '',
      ipa: w.ipa || '', emoji: w.emoji || '', family: w.family || [],
      type: kind, cat: cat, cats: cats, catsLock: catsLock, own: 1, catLock: !!normCat(w.cat), keepType: !!w.kind
    }, 'new');
    return w;
  }

  /* ── v152: карточка раздела — прямо из Лаборатории, без похода в раздел ──
     Раньше слово из лаборатории уходило только в повторение (SRS) с метками
     разделов, и настоящую карточку ИИ приходилось собирать отдельно в самом
     разделе. Теперь: если пользователь САМ выбрал раздел (категория в селекте
     или включил его в выжимке), ИИ собирает карточку сразу при добавлении.
     Если карточка уже есть — своя или встроенная — ИИ не вызываем вовсе:
     дубли не нужны, токены не тратим. Авто-режим карточек не плодит. */
  function labAiTargets(explicitCat) {
    var out = [];
    function push(c) {
      c = normCat(c);
      if (!c || c === 'mine' || c === 'dict' || c === 'sentences' || c === 'text' || c === 'phrases') return;
      if (window.MyCards && MyCards.sections && MyCards.sections.indexOf(c) === -1) return;
      if (out.indexOf(c) === -1) out.push(c);
    }
    push(explicitCat);
    (addw.touchedCats || []).forEach(push);
    /* сохранённый набор («настроила один раз — дальше все слова туда») —
       тоже заданные категории, кроме вручную снятых. Раньше требовали ещё и
       включённый чип в DOM, но applySavedCats работает по таймеру ~200мс:
       быстрое нажатие кнопки теряло сохранённый выбор целиком */
    var savedCatsNow = savedCats();
    if (savedCatsNow && savedCatsNow.cats) {
      savedCatsNow.cats.forEach(function (id) {
        if (addw.catVeto && addw.catVeto[id]) return;
        push(id);
      });
    }
    resetCatChoices();                    // выбор потреблён — для следующего слова заново
    return out.slice(0, 6);               // не больше шести карточек ИИ за одно добавление
  }

  function sectionHasCard(en, sec) {
    var nw = normWord(en);
    if (!nw) return false;
    var strip = function (v) { return normWord(String(v || '').replace(/^-+|-+$/g, '')); };
    var nwt = strip(en);
    try {
      if (window.MyCards && MyCards.all) {
        var lst = MyCards.all(sec) || [];
        for (var i = 0; i < lst.length; i++) {
          var x = lst[i];
          var heads = [x.forWord, x.base, x.en, x.w, x.adj, x.aux, x.verb, x.badge, x.title_en, x.title, x.affix, x.root];
          for (var j = 0; j < heads.length; j++) {
            if (heads[j] && strip(heads[j]) && strip(heads[j]) === nwt) return true;
          }
          /* карточки без штампа (до исправления): у лайфхака поля со словом нет —
             ищем слово целиком в примере/тексте, иначе создастся дубль */
          try {
            var rxSec = new RegExp('\\b' + String(nwt).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
            if (rxSec.test([x.ex, x.text, x.title, x.note, x.meaning].join(' '))) return true;
          } catch (e) {}
        }
      }
    } catch (e) {}
    /* встроенная карточка: слово — заголовок или пункт именно этого раздела */
    try {
      if (window.WordDigest && WordDigest.secCards) {
        var hit = WordDigest.secCards(en).some(function (e) { return normCat(e.sec) === sec; });
        if (hit) return true;
      }
    } catch (e) {}
    /* аффиксы: карточка по самому аффиксу уже есть в базе приставок */
    if (sec === 'affixes') {
      try {
        if (typeof prefixes !== 'undefined' && prefixes) {
          var dup = prefixes.some(function (p) { return p && strip(p.affix || p.id) === nwt; });
          if (dup) return true;
        }
      } catch (e) {}
    }
    return false;
  }

  /* одна карточка раздела с ИИ: 'created' | 'exists' | 'nokey' | 'skip' | 'fail' */
  function labSectionCard(en, sec) {
    sec = normCat(sec);
    if (!en || !sec || sec === 'phrases' || !(window.MyCards && MyCards.add)) return Promise.resolve('skip');
    if (sectionHasCard(en, sec)) return Promise.resolve('exists');   // дубль не нужен — токен не тратим
    if (!(window.AI && AI.hasKey && AI.hasKey())) return Promise.resolve('nokey');
    if (!AI.customCard) return Promise.resolve('skip');
    return AI.customCard(sec, en).then(function (d) {
      var data = d && d.data ? d.data : d;
      if (sec === 'affixes' && data && typeof data === 'object') fixAffixData(data);
      var hasField = data && ['base', 'badge', 'w', 'right', 'en', 'adj', 'aux', 'verb', 'title', 'title_en', 'tag', 'affix', 'root']
        .some(function (k) { return data[k]; });
      if (!data || data.raw || !hasField || !cardFits(sec, data)) return 'fail';
      data.emoji = data.emoji || '✨';
      data.tone = data.tone || 'c-lav';
      /* штамп: для какого слова собрана карточка. У лайфхаков/синонимов поля со
         словом может не быть — без штампа выжимка и поиск карточку не находили,
         а повторное нажатие создавало дубль */
      if (!data.forWord) data.forWord = en;
      var added = MyCards.add(sec, data);
      if (!added) return 'fail';
      if (window.AI && AI.saveArt) {
        AI.saveArt('ai', 'Моя карточка · ' + sec + ': ' + en, AI.objToText ? AI.objToText(data) : JSON.stringify(data), 'tab19');
      }
      try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
      return 'created';
    }).catch(function () { return 'fail'; });
  }

  function labSectionCards(en, targets) {
    var notes = [];
    var chain = Promise.resolve();
    (targets || []).forEach(function (sec) {
      chain = chain.then(function () {
        return labSectionCard(en, sec).then(function (st) {
          var lbl = CAT_LABEL[sec] || (sec === 'affixes' ? '🧬 приставки и корни' : sec);
          if (st === 'created') notes.push('🤖 карточка в «' + lbl + '» создана');
          else if (st === 'exists') notes.push('🤖 карточка в «' + lbl + '» уже есть — ИИ не вызывал');
          else if (st === 'nokey') notes.push('🤖 карточка в «' + lbl + '» — нужен ключ ИИ (вверху)');
          else if (st === 'fail') notes.push('🤖 карточку в «' + lbl + '» собрать не вышло');
        });
      });
    });
    return chain.then(function () { return notes; });
  }

  /* 🧬 карточка приставки/суффикса из конструктора лаборатории:
     слово, которое собрали (dis + drink), гарантированно попадает в карточку
     своего аффикса; если карточка аффикса уже есть — слово добавляется в неё,
     а не плодит вторую. Без ИИ и без токенов. */
  function labAffixCardUpsert(builtWord, builtRu) {
    var word = String(builtWord || '').trim();
    if (!word || !(window.MyCards && MyCards.add)) return null;
    var kind = lab.prefix ? 'prefix' : (lab.suffix ? 'suffix' : '');
    if (!kind) return null;
    var rawAff = String(kind === 'prefix' ? lab.prefix : lab.suffix || '').trim();
    var affixStr = kind === 'prefix'
      ? (rawAff.replace(/^-+/, '').replace(/-+$/, '') + '-')
      : ('-' + rawAff.replace(/^-+/, ''));
    var strip = function (v) { return normWord(String(v || '').replace(/^-+|-+$/g, '')); };
    var list = { a: LAB_PREFIXES, b: LAB_SUFFIXES }[kind === 'prefix' ? 'a' : 'b'] || [];
    var known = null;
    list.forEach(function (x) { if (x && strip(x.a) === strip(affixStr)) known = x; });
    var mine = MyCards.all('affixes') || [];
    var found = null;
    mine.forEach(function (x) { if (x && affKindOf(x) === kind && strip(x.affix || x.root) === strip(affixStr)) found = x; });
    var wordItem = { word: word, trans: String(builtRu || ''), ex: '' };
    if (found) {
      var words = (found.words || []).map(function (w) {
        return { word: String((w && (w.word || w.en)) || ''), trans: String((w && (w.trans || w.ru)) || ''), ex: (w && w.ex) || '' };
      }).filter(function (w) { return w.word; });
      var has = words.some(function (w) { return strip(w.word) === strip(word); });
      if (has) return { status: 'exists', kind: kind, affix: affixStr };
      words.unshift(wordItem);
      var merged = Object.assign({}, found, { words: words });
      delete merged.id;
      var reAdded = MyCards.add('affixes', merged);
      if (reAdded) MyCards.remove('affixes', found.id);
      return reAdded ? { status: 'updated', kind: kind, affix: affixStr } : null;
    }
    var created = MyCards.add('affixes', {
      kind: kind, affix: affixStr, emoji: '🧬',
      meaning: known ? known.hi : '',
      note: known ? ('пример сборки: ' + known.ex) : '',
      words: [wordItem]
    });
    return created ? { status: 'created', kind: kind, affix: affixStr } : null;
  }

  // слова всегда попадают и в наработки — их найдёт поиск, они уедут в JSON
  function saveWordsArtifact(made) {
    if (!made || !made.length || !(window.AI && AI.saveArt)) return;
    AI.saveArt('ai', 'Новые слова: ' + made.map(function (x) { return x.en; }).join(', ').slice(0, 60),
      made.map(function (x) {
        return '**' + x.en + '**' + (x.ipa ? ' ' + x.ipa : '') + ' — ' + (x.ru || '') +
          (x.pos ? ' · ' + x.pos : '') +
          (x.example ? '\n- ' + x.example + (x.example_ru ? ' — ' + x.example_ru : '') : '') +
          (x.note ? '\n- 💡 ' + x.note : '') +
          ((x.family && x.family.length) ? '\n- Родня: ' + x.family.map(function (f) { return f.word + (f.ru ? ' (' + f.ru + ')' : ''); }).join(', ') : '');
      }).join('\n\n'), 'tab19');
  }

  function addWordsWithAI() {
    if (addw.busy) return;
    var enEl = document.getElementById('addWordEn'), ruEl = document.getElementById('addWordRu');
    var words = normList(enEl && enEl.value);
    var ru = (ruEl && ruEl.value || '').trim();
    addw.err = ''; addw.msg = '';
    if (!words.length) { addw.err = 'Напиши слово или фразу — можно несколько через запятую.'; addRenderOnly(); return; }
    if (!(window.AI && AI.hasKey && AI.hasKey())) {
      // Раньше кнопка просто ничего не делала — выглядело как «лаборатория не работает».
      // Теперь без ключа сразу создаём карточку локально (перевод, пример, аффикс, родня из базы).
      addWordsManual();
      addw.msg = (addw.msg || 'Слово добавлено') +
        ' Ключа ИИ нет — всё сделано без него: слово в повторении и в выбранных разделах.' +
        ' С ключом добавятся ещё примеры и родня от ИИ.';
      addw.err = '';
      addRenderOnly();
      return;
    }
    /* v152: выбранный раздел виден и кнопке ИИ — карточка соберётся сразу,
       а слово ляжет именно туда, куда выбрали (раньше ИИ-путь выбор игнорировал) */
    var explicitCatNow = (document.getElementById('addWordCat') || {}).value || '';
    var pickedNow = pickedCats();
    var pickedAnyNow = document.querySelectorAll('#addWordDigest .wd-cat[data-wd-cat]').length > 0;
    var allNowEl = document.getElementById('addWordAll');
    var allNow = allNowEl ? !!allNowEl.checked : true;
    var aiTargets = (words.length === 1) ? labAiTargets(explicitCatNow) : [];
    function stampCard(card) {
      card.cat = explicitCatNow || card.cat || '';
      card.cats = pickedNow; card.catsLock = pickedAnyNow; card.all = allNow;
      return card;
    }
    addw.busy = true; addw.items = []; addRenderOnly();
    var btn = document.getElementById('addWordGo');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Разбираю…'; }
    var i = 0, made = [];
    function cardFrom(data, w, idx) {
      var card = {
        en: (data && data.en) || w,
        ru: (data && data.ru) || '',
        pos: (data && data.pos) || '',
        ipa: (data && data.ipa) || '',
        example: (data && data.example) || '',
        example_ru: (data && data.example_ru) || '',
        note: (data && data.note) || '',
        family: (data && data.family) || [],
        cat: (data && data.cat) || '',
        kind: (data && data.kind) || ''
      };
      if (data && data.raw) { card.ru = idx === 0 ? ru : ''; card.note = 'ИИ не ответил — добавлено как есть'; }
      return card;
    }
    function finish() {
      addw.items = made;
      addw.msg = made.length === 1 ? 'Слово добавлено в повторение.' :
        'Добавлено слов: ' + made.length + '. Каждое уже в «🧠 повторении».';
      saveWordsArtifact(made);
      if (enEl) enEl.value = '';
      if (ruEl) ruEl.value = '';
      function unbusy() {
        addw.busy = false;
        var b2 = document.getElementById('addWordGo');
        if (b2) { b2.disabled = false; b2.textContent = '🤖 Разобрать с ИИ и добавить'; }
      }
      if (made.length === 1 && aiTargets.length) {
        var collectingA = ' 🤖 Собираю карточку в выбранный раздел…';
        addw.msg += collectingA;
        addRenderOnly();
        labSectionCards(made[0].en, aiTargets).then(function (notes) {
          unbusy();
          addw.msg = addw.msg.split(collectingA).join('') + (notes.length ? ' ' + notes.join(' · ') + '.' : '');
          addRenderOnly();
        }, function () {
          unbusy();
          addw.msg = addw.msg.split(collectingA).join('');
          addRenderOnly();
        });
        return;
      }
      unbusy();
      addRenderOnly();
    }
    function next() {
      if (i >= words.length) { finish(); return; }
      var idx = i;
      var w = words[i++];
      AI.wordCard(w, idx === 0 ? ru : '').then(function (d) {
        var data = d && d.data ? d.data : d;
        var card = stampCard(cardFrom(data, w, idx));
        addWordRecord(card);
        made.push(card);
        addw.items = made.slice();
        addRenderOnly();
        next();
      }).catch(function (e) {
        addw.err = (e && e.message) || 'ИИ не ответил — добавь слово кнопкой «📌 Добавить без ИИ».';
        addw.busy = false;
        var b3 = document.getElementById('addWordGo');
        if (b3) { b3.disabled = false; b3.textContent = '🤖 Разобрать с ИИ и добавить'; }
        addRenderOnly();
      });
    }
    // несколько слов — одним запросом (дешевле и быстрее), по одному — как раньше
    if (words.length > 1 && AI.wordCards) {
      AI.wordCards(words, ru).then(function (arr) {
        made = arr.map(function (data, idx) { return stampCard(cardFrom(data, words[idx] || '', idx)); });
        made.forEach(addWordRecord);
        finish();
      }).catch(function () {
        next();          // не получилось списком — идём по одному слову
      });
      return;
    }
    next();
  }

  /* проверка слова по базе приложения — без ключа и без ИИ */
  function wordPlaces(en) {
    if (!window.WordCat) return { found: false, cats: [], kind: 'word' };
    var r = WordCat.exists(en);
    var cats = (r.cats || []).slice();
    // плюс разделы, в которых слово реально есть (связки, лайфхаки, предлог+прил. …)
    try {
      if (window.WordDigest && WordDigest.secCards) {
        WordDigest.secCards(en).forEach(function (e) { if (cats.indexOf(e.sec) === -1) cats.push(e.sec); });
      }
    } catch (e2) {}
    /* v143: морфология — re-/un- → приставки, -able/-ment → словообразование,
       есть родня → семьи. Работает и для слов, которых нет в разделах. */
    try {
      if (window.WordDigest && WordDigest.places) {
        WordDigest.places(en).forEach(function (c) {
          var cc = c === 'prefixes' ? 'affixes' : c;
          if (cats.indexOf(cc) === -1 && cats.indexOf(c) === -1) cats.push(cc);
        });
      }
    } catch (e3) {}
    /* в списке — только реальные разделы шпаргалок, без служебных id */
    cats = cats.filter(function (c, i) {
      return c && cats.indexOf(c) === i && (c === 'dict' || !!CAT_LABEL[c] || c === 'prefixes');
    });
    var known = r.found;
    try { if (!known && window.WordDigest && WordDigest.known) known = WordDigest.known(en); } catch (e4) {}
    if (known && cats.indexOf('dict') === -1) cats.push('dict');
    return { found: known, cats: cats, kind: r.kind, why: r.why };
  }
  function updateAddWordInfo() {
    var box = document.getElementById('addWordInfo');
    if (!box) return;
    var el = document.getElementById('addWordEn');
    var raw = el ? String(el.value || '') : '';
    var first = raw.split(/[,\n]/)[0].trim();
    if (!first) {
      box.className = 'lab-info';
      box.innerHTML = '✍️ Начни вписывать слово — сразу соберу <b>весь набор</b>: happy → unhappy, happiness, happily… ' +
        'и покажу, куда что ляжет (без ключа и без ИИ).';
      var setBtn0 = document.getElementById('addWordSet');
      if (setBtn0) setBtn0.textContent = '➕ Добавить весь набор';
      return;
    }
    digestSoon('addWordDigest', first, true);
    /* подпись главной кнопки = сколько слов в наборе */
    try {
      var setList = (window.WordDigest && WordDigest.set) ? WordDigest.set(first) : [];
      var extra = setList.filter(function (x) { return x.kind !== 'base'; });
      var setBtn = document.getElementById('addWordSet');
      if (setBtn) {
        setBtn.textContent = extra.length
          ? '➕ Добавить весь набор — ' + (extra.length + 1) + ' слов'
          : '➕ Добавить слово в разделы';
      }
    } catch (e) {}
    setTimeout(applySavedCats, 200);
    var p = wordPlaces(first);
    var inSrs = false;
    try { inSrs = !!(window.Memory && Memory.knows && Memory.knows(first)); } catch (e) {}
    if (p.found) {
      box.className = 'lab-info ok';
      box.innerHTML = '✅ <b>' + esc(first) + '</b> уже есть в базе — ' +
        p.cats.map(function (c) { return esc(CAT_LABEL[c] || c); }).join(' · ') +
        '.' + (inSrs ? ' <b>И уже в повторении ✓</b> — второй раз не добавится.' :
          ' Добавим в повторение, дубля в разделах не будет.');
    } else {
      box.className = 'lab-info new';
      box.innerHTML = '🆕 <b>' + esc(first) + '</b> в базе нет — создам <b>свою карточку</b>: ➕ Мои слова · 📖 Словарь' +
        (p.cats.length ? ' · ' + p.cats.map(function (c) { return esc(CAT_LABEL[c] || c); }).join(' · ') : '') +
        (p.kind === 'phrase' ? ' · 💬 Фразы' : '') + '. Категорию можно поправить ниже.';
    }
  }

  function addWordsManual() {
    var enEl = document.getElementById('addWordEn'), ruEl = document.getElementById('addWordRu');
    var words = normList(enEl && enEl.value);
    var ru = (ruEl && ruEl.value || '').trim();
    addw.err = ''; addw.msg = '';
    if (!words.length) { addw.err = 'Напиши слово или фразу.'; addRenderOnly(); return; }
    var kind = readWordKind(words[0]);
    var cat = (document.getElementById('addWordCat') || {}).value || '';
    var allEl = document.getElementById('addWordAll');
    var all = allEl ? !!allEl.checked : true;
    var picked = pickedCats();
    var pickedAny = document.querySelectorAll('#addWordDigest .wd-cat[data-wd-cat]').length > 0;
    /* v152: выбрала раздел сама (категория или включила в выжимке) — ИИ соберёт
       карточку сразу здесь; авто-наборы и несколько слов ИИ-карточек не получают.
       Цели считаем ДО saveCats: иначе только что сохранённые авто-чипы этого же
       слова тут же примут за «сохранённый набор» и получат ИИ-карточки сами собой. */
    var aiTargets = (words.length === 1) ? labAiTargets(cat) : [];
    if (pickedAny) saveCats(picked);   // запомнили набор для следующих слов
    addw.items = words.map(function (w) {
      var card = { en: w, ru: ru, pos: '', ipa: '', example: '', example_ru: '', note: '', family: [], kind: kind, cat: cat, all: all,
        cats: picked, catsLock: pickedAny };
      enrichCard(card);
      addWordRecord(card);
      return card;
    });
    var places = [], onlyMine = 0;
    var stored = {};
    try { Memory.allCards().forEach(function (c) { stored[String(c.en || '').toLowerCase()] = c; }); } catch (e) {}
    addw.items.forEach(function (c) {
      var card = stored[String(c.en || '').toLowerCase()];
      var got = ((card && card.cats) || []).filter(function (x) { return x !== 'dict'; });
      if (!got.length || (got.length === 1 && got[0] === 'mine')) onlyMine++;
      got.forEach(function (cat) { if (cat !== 'dict' && places.indexOf(cat) === -1) places.push(cat); });
    });
    addw.done = { word: words[0], added: addw.items.length, skipped: 0, places: places,
      names: addw.items.map(function (c) { return c.en; }), total: addw.items.length };
    addw.msg = (addw.items.length === 1 ? 'Добавлено в повторение' : 'Добавлено слов: ' + addw.items.length) +
      (places.length ? ' · ' + places.map(function (x) { return CAT_LABEL[x] || x; }).join(' · ') : '') + '.';
    if (onlyMine) {
      addw.msg += ' В базе такого слова нет — оно в «➕ Мои слова» и в повторении. ' +
        'Нужно ещё и в шпаргалках — включите разделы в «📍 Куда попадёт» (или «все») и добавьте ещё раз.';
    }
    // «Наработки» — только для ответов ИИ, ручное добавление туда не пишем
    if (kind !== 'phrase' && !cat) { /* ничего */ }
    if (aiTargets.length) {
      var collectingM = ' 🤖 Собираю карточку в выбранный раздел…';
      addw.msg += collectingM;
      addRenderOnly();
      labSectionCards(words[0], aiTargets).then(function (notes) {
        addw.msg = addw.msg.split(collectingM).join('') + (notes.length ? ' ' + notes.join(' · ') + '.' : '');
        addRenderOnly();
      }, function () {
        addw.msg = addw.msg.split(collectingM).join('');
        addRenderOnly();
      });
    }
    if (enEl) enEl.value = '';
    if (ruEl) ruEl.value = '';
    addRenderOnly();
  }

  /* ── ➕ свои карточки в шпаргалках (выглядят как встроенные) ────── */
  function myWordChip(w) {
    return '<span class="ch-word my-word">' +
      '<b class="ch-word-en">' + esc(w.en) + '</b>' +
      '<span class="ch-word-ru">' + esc(w.ru || '') + '</span>' +
      say(w.en) +
      '<button type="button" class="my-del tiny" data-my-del="core|' + esc(w.id) + '" title="Убрать моё слово">✕</button>' +
      '</span>';
  }

  function myAll(sec) {
    return (window.MyCards && MyCards.all) ? MyCards.all(sec) : [];
  }
  function myDelChip(sec, id) {
    if (!id) return '';
    return '<button type="button" class="my-del" data-my-del="' + esc(sec + '|' + id) +
      '" title="Это моя карточка — удалить">✕ моя</button>';
  }

  var MY_SECTION_HINT = {
    families: 'одно слово-корень, например: care, light, work',
    suffix: 'суффикс или пример, например: -tion, -ful, -less',
    synonyms: 'русское или английское слово, например: быстрый, say',
    false: 'английское слово, например: pathetic, cabinet',
    traps: 'фраза «по-русски», например: «я делаю фото»',
    linkers: 'связка или мысль, например: however, «причина»',
    adjprep: 'прилагательное, например: proud, afraid',
    core: 'слово, например: although, borrow',
    topics: 'тема, например: аэропорт, собеседование',
    aux: 'вспомогательный глагол, например: do, have',
    hubs: 'ядро сочетаний, например: get, make',
    phrasal: 'глагол, например: take, look',
    affixes: 'приставка, суффикс или корень: re-, -ness, port',
    phrases: 'фраза целиком, например: take a nap, as soon as',
    life: 'тема лайфхака, например: произношение -ed',
    grammar: 'правило или время, например: Present Perfect, will + V1'
  };
  var MY_SECTION_TIP = {
    families: 'ИИ соберёт семью: приставки, суффиксы, перевод каждой формы и примеры.',
    suffix: 'ИИ покажет, из чего растёт слово и что добавляет суффикс.',
    synonyms: 'ИИ подберёт синонимы с оттенками и примерами.',
    false: 'ИИ объяснит, чем слово похоже на русское и что оно значит на самом деле.',
    traps: 'ИИ перепишет фразу так, как её реально говорят англичане.',
    linkers: 'ИИ подберёт связку с примером и скажет, когда её берут.',
    adjprep: 'ИИ покажет предлог, который нужен после прилагательного.',
    core: 'ИИ добавит слово в частотное ядро — с переводом и озвучкой.',
    topics: 'ИИ соберёт 8–12 слов по теме.',
    aux: 'ИИ объяснит, где нужен этот глагол, с правилами и примерами.',
    hubs: 'ИИ соберёт 5–6 сочетаний с этим ядром.',
    phrasal: 'ИИ соберёт 5–6 фразовых глаголов от этого глагола.',
    affixes: 'ИИ сделает карточку: что значит, с какими словами живёт, примеры.',
    phrases: 'ИИ добавит фразу с переводом и примером — в «Фразы» и в повторение.',
    life: 'ИИ сформулирует правило-лайфхак с примером.',
    grammar: 'ИИ соберёт карточку правила: формулу, пример и мини-подсказку.'
  };

  function myCardBar(sec) {
    var n = myAll(sec).length;
    var hasKey = !!(window.AI && AI.hasKey && AI.hasKey());
    var h = '<div class="my-add" data-my-sec="' + esc(sec) + '">' +
      '<div class="my-add-head">➕ Своё слово в этот раздел' +
        (n ? ' <span class="my-add-count">своих: ' + n + '</span>' : '') + '</div>' +
      '<div class="my-add-row">' +
        '<input type="text" class="lab-input my-add-input" id="myAddInput_' + esc(sec) + '" autocomplete="off" ' +
          'placeholder="' + esc(MY_SECTION_HINT[sec] || 'слово или фраза') + '">' +
        '<input type="text" class="lab-input my-add-input" id="myAddRu_' + esc(sec) + '" autocomplete="off" placeholder="перевод">' +
      '</div>' +
      '<label class="my-addall"><input type="checkbox" id="myAddAll_' + esc(sec) + '" checked> сразу во все подходящие разделы</label>' +
      '<div class="my-add-row">' +
        '<button type="button" class="lab-btn primary my-add-manual" data-my-manual="' + esc(sec) + '">📌 Добавить без ИИ</button>' +
        (hasKey ? '<button type="button" class="lab-btn my-add-go" data-my-go="' + esc(sec) + '">🤖 Карточка с ИИ</button>' :
          '<button type="button" class="lab-btn my-add-go" data-my-nokey="' + esc(sec) + '">🤖 Сначала ключ ИИ — вставить</button>') +
      '</div>' +
      '<div class="my-addmsg" data-my-msg="' + esc(sec) + '"></div>' +
      '</div>';
    return h;
  }

  /* ручное добавление слова прямо в раздел — работает без ключа ИИ */
  function myAddManual(sec) {
    var enEl = document.getElementById('myAddInput_' + sec);
    var ruEl = document.getElementById('myAddRu_' + sec);
    var msg = document.querySelector('[data-my-msg="' + sec + '"]');
    var en = enEl ? String(enEl.value || '').trim() : '';
    var ru = ruEl ? String(ruEl.value || '').trim() : '';
    if (!en) { if (msg) msg.innerHTML = '⚠ Напиши слово или фразу.'; return; }
    /* 🧬 приставки/корни руками: своя карточка аффикса, а не слово в повторение.
       Вид угадываем по дефисам: -ness → суффикс, re- → приставка, port → корень. */
    if (sec === 'affixes') {
      var cleanAff = en.replace(/^-+|-+$/g, '');
      var kindA = (en.charAt(0) === '-') ? 'suffix'
        : (en.charAt(en.length - 1) === '-' ? 'prefix' : 'root');
      var addedA = null;
      if (window.MyCards && MyCards.add) {
        addedA = MyCards.add('affixes', {
          kind: kindA,
          affix: kindA === 'root' ? ('-' + cleanAff + '-') : en,
          root: kindA === 'root' ? cleanAff : '',
          meaning: ru, words: [], emoji: kindA === 'root' ? '🌿' : '🔤'
        });
      }
      if (enEl) enEl.value = '';
      if (ruEl) ruEl.value = '';
      /* сразу показываем карточку: переключаем подвкладку на её вид */
      try { affState.tab = kindA; } catch (e) {}
      render();
      var msgA = document.querySelector('[data-my-msg="affixes"]');
      if (msgA) msgA.innerHTML = addedA
        ? '✅ Карточка «' + esc(en) + '» добавлена — она ниже, в подвкладке «' +
          esc({ prefix: 'Приставки', suffix: 'Суффиксы', root: 'Корни' }[kindA] || kindA) + '».'
        : '⚠ Не получилось сохранить карточку.';
      return;
    }
    var kind = 'word';
    if (window.WordCat) { try { kind = WordCat.classify(en).kind; } catch (e) {} }
    if (kind === 'text') kind = 'phrase';
    if (sec === 'phrases') kind = 'phrase';   // во «Фразах» всё — фразы, хоть из одного слова
    var allEl = document.getElementById('myAddAll_' + sec);
    var cats = [sec];
    if (!allEl || allEl.checked) {
      wordPlaces(en).cats.forEach(function (c) { if (c && c !== 'dict' && cats.indexOf(c) === -1) cats.push(c); });
    }
    if (window.Memory && Memory.record) {
      var mcard = enrichCard({ en: en, ru: ru, cat: sec, cats: cats, family: [] });
      Memory.record({ en: en, ru: ru, type: kind === 'phrase' ? 'phrase' : 'word', cat: sec,
        ex: mcard.ex || '', exRu: mcard.exRu || '', affix: mcard.affix || '', pos: mcard.pos || '',
        family: mcard.family || [], note: mcard.note || '',
        catLock: true, cats: cats, own: 1, keepType: true }, 'new');
    }
    if (enEl) enEl.value = '';
    if (ruEl) ruEl.value = '';
    if (msg) {
      msg.innerHTML = '✅ «' + esc(en) + '» в повторении · ' +
        cats.map(function (c) { return esc(CAT_LABEL[c] || c); }).join(' · ') +
        ' · 📖 словарь' + (kind === 'phrase' ? ' · 💬 фразы' : '');
    }
    try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
    render();
    try { if (window.Guard && Guard.toast) Guard.toast('➕ «' + en + '» в повторении'); } catch (e) {}
  }

  var myBusy = {};

  /* какие поля обязательны, чтобы карточка «легла» в раздел */
  var MY_CARD_REQ = {
    families: ['base'], suffix: ['badge', 'pairs'], synonyms: ['base', 'items'],
    false: ['w', 'ru'], traps: ['wrong', 'right'], linkers: ['en', 'ru'],
    adjprep: ['adj', 'prep'], core: ['en', 'ru'], topics: ['title', 'items'],
    aux: ['aux'], hubs: ['title_en', 'items'], phrasal: ['verb', 'items'], life: ['title', 'text'],
    grammar: ['title', 'formula'],
    affixes: ['affix', 'words']
  };
  /* 🧬 аффиксы от ИИ: приводим слова/корень к общему виду карточки */
  function fixAffixData(data) {
    if (!data || typeof data !== 'object') return data;
    if (!data.affix && data.root) { data.affix = '-' + String(data.root).replace(/^-+|-+$/g, '') + '-'; data.kind = 'root'; }
    if (!data.root && data.affix) data.root = String(data.affix).replace(/^-+|-+$/g, '');
    if (Array.isArray(data.words)) {
      data.words = data.words.map(function (w) {
        return { word: (w && (w.word || w.en)) || '', trans: (w && (w.trans || w.ru)) || '', ex: (w && w.ex) || '' };
      }).filter(function (w) { return w.word; });
    }
    return data;
  }
  function cardFits(sec, d) {
    var req = MY_CARD_REQ[sec] || [];
    if (!d || typeof d !== 'object') return false;
    for (var i = 0; i < req.length; i++) {
      var k = req[i], v = d[k];
      if (v == null) return false;
      if (typeof v === 'string' && !v.trim()) return false;
      if (Array.isArray(v) && !v.length) return false;
    }
    return req.length > 0;
  }

  /* слова-заголовки, которые уже есть в разделе (встроенные + свои карточки) */
  var _secIdx = null;
  var WORD_SEL = '.wsr-btn[data-en], .ch-word, .ch-fam-item b, .ch-syn-head b, .ch-words b, .tense-name b, .ch-linker b';
  function sectionIndex() {
    if (_secIdx) return _secIdx;
    var idx = {};
    if (!root) return idx;
    var cur = null;
    Array.prototype.forEach.call(root.children, function (el) {
      if (el.classList && el.classList.contains('my-add')) {
        cur = el.getAttribute('data-my-sec');
        if (cur) idx[cur] = idx[cur] || {};
        return;
      }
      if (!cur || !el.querySelectorAll) return;
      idx[cur] = idx[cur] || {};
      el.querySelectorAll(WORD_SEL).forEach(function (w) {
        var v = w.getAttribute('data-en') || w.textContent;
        var n = normWord(v);
        if (n) idx[cur][n] = 1;
      });
    });
    _secIdx = idx;
    return idx;
  }
  function secHas(sec, word) {
    var nw = normWord(word);
    if (!nw) return false;
    var m = sectionIndex()[sec];
    return !!(m && m[nw]);
  }
  function normWord(x) {
    return String(x || '').toLowerCase().replace(/[’']/g, "'").replace(/[^a-z'\- ]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  function myCardMake(sec) {
    if (myBusy[sec]) return;
    var inp = document.getElementById('myAddInput_' + sec);
    var msg = document.querySelector('[data-my-msg="' + sec + '"]');
    var word = (inp && inp.value || '').trim();
    function say(t, err) {
      if (!msg) return;
      msg.className = 'my-addmsg' + (err ? ' err' : ' ok');
      msg.textContent = t;
    }
    if (!word) { say('Напиши слово, суффикс или фразу.', true); return; }
    // уже есть в разделе — карточку не плодим, слово уходит в повторение (словарь)
    var nw = normWord(word);
    var inMine = myAll(sec).some(function (x) {
      return [x.base, x.en, x.w, x.adj, x.aux, x.verb, x.badge, x.title_en, x.title].some(function (v) {
        return v && normWord(v) === nw;
      });
    });
    if (nw && (secHas(sec, word) || inMine)) {
      var addedSrs = 0;
      try {
        if (window.WordSrs && WordSrs.add) addedSrs = WordSrs.add(word, '', null, sec);
        else if (window.Memory && Memory.addWords) addedSrs = Memory.addWords([{ en: word, type: 'word', cat: sec }], { type: 'word', grade: 'new', cat: sec }).added;
      } catch (e) {}
      say(addedSrs ? '➕ «' + word + '» уже есть в этом разделе — карточку не создаю, добавил в повторение.'
                   : '✓ «' + word + '» уже есть и в разделе, и в повторении.', false);
      return;
    }
    if (!(window.AI && AI.hasKey && AI.hasKey())) {
      say('Нужен ключ ИИ — он вставляется в «🤖 ИИ» в верхней строке.', true);
      try { if (AI.askKey) AI.askKey(); } catch (e) {}
      return;
    }
    if (!(window.AI && AI.customCard)) { say('ИИ не подключён.', true); return; }
    myBusy[sec] = true;
    say('⏳ ИИ собирает карточку…');
    AI.customCard(sec, word).then(function (d) {
      myBusy[sec] = false;
      var data = d && d.data ? d.data : d;
      /* 🧬 аффиксы: ИИ мог прислать корень отдельным полем — приводим к общему виду */
      if (sec === 'affixes' && data && typeof data === 'object') {
        if (!data.affix && data.root) { data.affix = '-' + String(data.root).replace(/^-+|-+$/g, '') + '-'; data.kind = 'root'; }
        if (!data.root && data.affix) data.root = String(data.affix).replace(/^-+|-+$/g, '');
        if (Array.isArray(data.words)) {
          data.words = data.words.map(function (w) {
            return { word: (w && (w.word || w.en)) || '', trans: (w && (w.trans || w.ru)) || '', ex: (w && w.ex) || '' };
          }).filter(function (w) { return w.word; });
        }
      }
      var hasField = data && ['base', 'badge', 'w', 'right', 'en', 'adj', 'aux', 'verb', 'title', 'title_en', 'tag', 'affix', 'root']
        .some(function (k) { return data[k]; });
      if (!data || data.raw || !hasField) {
        say('ИИ ответил непонятно — попробуй другое слово.', true);
        return;
      }
      /* 💬 фразы с ИИ: карточка-строка в повторение (тип phrase) — так она сразу
         видна во вкладке «Фразы», уходит в архив вместе с памятью и не дублируется */
      if (sec === 'phrases') {
        var phEn = String((data && data.en) || word || '').trim();
        if (!phEn) { say('ИИ не прислал фразу — попробуй ещё раз.', true); return; }
        if (window.Memory && Memory.record) {
          Memory.record({ en: phEn, ru: String(data.ru || '').trim(), type: 'phrase', cat: 'phrases',
            ex: data.ex || '', exRu: data.exru || '', note: data.note || '', emoji: data.emoji || '💬',
            pos: 'фраза', own: 1, keepType: true }, 'new');
        }
        var phSaved = true;
        try { phSaved = !!(window.Memory && Memory.knows && Memory.knows(phEn)); } catch (e) { phSaved = true; }
        if (window.AI && AI.saveArt) {
          AI.saveArt('ai', 'Моя фраза: ' + phEn, AI.objToText ? AI.objToText(data) : JSON.stringify(data), 'tab19');
        }
        render();
        var phAgain = document.querySelector('[data-my-msg="phrases"]');
        if (phAgain) {
          phAgain.className = 'my-addmsg' + (phSaved ? ' ok' : ' err');
          phAgain.textContent = phSaved
            ? '✅ Фраза добавлена — она в списке «Фразы» ниже и в повторении.'
            : '⚠️ Фраза НЕ сохранилась в браузере (нет места?). Экспортируй архив в «☁️ Сохранения» и попробуй ещё раз.';
        }
        try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
        return;
      }
      if (!cardFits(sec, data)) {
        say('В разделе «' + sec + '» из этого не собрать карточку — не хватает нужных полей. ' +
            'Попробуй другое слово (для связок — саму связку: however, therefore).', true);
        return;
      }
      data.emoji = data.emoji || '✨';
      data.tone = data.tone || 'c-lav';
      var added = MyCards.add(sec, data);
      if (!added) { say('Не получилось сохранить карточку — возможно, нет места в браузере.', true); return; }
      if (window.AI && AI.saveArt) {
        AI.saveArt('ai', 'Моя карточка · ' + sec + ': ' + word, AI.objToText ? AI.objToText(data) : JSON.stringify(data), 'tab19');
      }
      /* 🧬 аффиксы: сразу открываем подвкладку созданного вида — иначе карточка
         «теряется» на другой подвкладке, и кажется, что её не создали */
      if (sec === 'affixes') { try { affState.tab = affKindOf(data); } catch (e) {} }
      render();
      var again = document.querySelector('[data-my-msg="' + sec + '"]');
      if (again) {
        again.className = 'my-addmsg ok';
        /* честно про архив: с токеном карточка сама уедет в git (ветка saves),
           без токена она пока только в этом браузере */
        var hasTok = false;
        try { hasTok = !!(window.GitSync && GitSync.state && GitSync.state().token); } catch (e) {}
        again.textContent = '✅ Карточка добавлена — она ниже, вместе со встроенными.' +
          (sec === 'affixes' ? ' Подвкладка открыта автоматически: «' +
            esc({ prefix: 'Приставки', suffix: 'Суффиксы', root: 'Корни' }[affKindOf(data)] || affKindOf(data)) + '».' : '') +
          (hasTok ? ' В архив git отправится автоматически.'
                  : ' ⚠️ В архив git не уедет, пока не вставишь токен в «☁️ Сохранения» — пока карточка только в этом браузере.');
      }
      try {
        var card = document.querySelector('.ch-card.my-card');
        if (card) card.scrollIntoView({ block: 'center', behavior: 'smooth' });
      } catch (e) {}
    }).catch(function (e) {
      myBusy[sec] = false;
      say((e && e.message) || 'ИИ не ответил — попробуй позже.', true);
    });
  }

  function myCardWire() {
    /* ключа нет — кнопка сама открывает ввод ключа, а не висит мёртвой подсказкой */
    document.querySelectorAll('[data-my-nokey]').forEach(function (b) {
      if (b.getAttribute('data-bound') === '1') return;
      b.setAttribute('data-bound', '1');
      b.addEventListener('click', function () {
        try { if (window.AI && AI.askKey) AI.askKey(); } catch (e) {}
      });
    });
    document.querySelectorAll('[data-my-go]').forEach(function (b) {
      if (b.getAttribute('data-bound') === '1') return;
      b.setAttribute('data-bound', '1');
      b.addEventListener('click', function () { myCardMake(b.getAttribute('data-my-go')); });
    });
    document.querySelectorAll('.my-add-input').forEach(function (inp) {
      if (inp.getAttribute('data-bound') === '1') return;
      inp.setAttribute('data-bound', '1');
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          var bar = inp.closest('.my-add');
          if (bar) myCardMake(bar.getAttribute('data-my-sec'));
        }
      });
    });
    document.querySelectorAll('[data-my-del]').forEach(function (b) {
      if (b.getAttribute('data-bound') === '1') return;
      b.setAttribute('data-bound', '1');
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var p = String(b.getAttribute('data-my-del') || '').split('|');
        if (p[0] && p[1] && window.MyCards) { MyCards.remove(p[0], p[1]); render(); }
      });
    });
  }

  /* ── v137: лаборатория перестроена ───────────────────────────────
     Было: сверху конструктор из приставок/суффиксов и три кнопки с ИИ,
     выжимка — где-то ниже, кнопка добавления — в другом блоке. Понять,
     что делать по шагам, было нельзя.
     Стало: один вход — «впиши слово» → сразу вся выжимка → одна большая
     кнопка «Добавить». Конструктор аффиксов и ИИ-проверка — свёрнуты
     в «⚙️ По желанию», чтобы не мешали. */
  function labHtml() {
    var prev = labPreview();
    var hasKey = !!(window.AI && AI.hasKey && AI.hasKey());
    var h = sectionHead('🧪', 'Лаборатория слова', '') +
      '<div class="lab-steps">' +
        '<span class="lab-step">1️⃣ впиши слово</span>' +
        '<span class="lab-step">2️⃣ посмотри выжимку</span>' +
        '<span class="lab-step">3️⃣ нажми «Добавить»</span>' +
      '</div>';

    h += addWordHtml();   // главный блок: слово → выжимка → одна кнопка
    h += bulkHtml();      // 📋 список слов → красивая карточка по каждому

    /* по желанию: собрать слово из приставки/суффикса + проверка ИИ */
    h += '<details class="lab-card lab-optional"><summary>⚙️ По желанию: собрать слово из приставки и суффикса' +
      (hasKey ? '' : ' <span class="lab-hint">— проверка ИИ требует ключ</span>') + '</summary>' +
      '<div class="lab-row">' +
      '<label class="lab-lbl">Основа<input type="text" id="labBase" class="lab-input" autocomplete="off" spellcheck="false" ' +
      'placeholder="например: create, happy, use, read" value="' + esc(lab.base) + '"></label>' +
      '<div class="lab-preview"><span class="lab-preview-lbl">получится</span>' +
      '<span class="lab-preview-word' + (prev ? '' : ' empty') + '">' + (prev ? esc(prev) : '—') + '</span>' +
      (prev ? sayText(prev) : '') + '</div>' +
      '</div>' +
      '<div class="lab-chips-block"><div class="lab-chips-cap">Приставки <span>смысл — в подсказке при наведении</span></div>' +
      '<div class="lab-chips">' + chipRow(LAB_PREFIXES, 'p') + '</div></div>' +
      '<div class="lab-chips-block"><div class="lab-chips-cap">Суффиксы <span>сразу видно, какая получится часть речи</span></div>' +
      '<div class="lab-chips">' + chipRow(LAB_SUFFIXES, 's') + '</div></div>' +
      '<div class="lab-btns">' +
      '<button type="button" class="lab-btn primary" id="labCheck"' + (lab.busy ? ' disabled' : '') + '>' +
      (lab.busy ? '⏳ Проверяю…' : '🤖 Проверить слово') + '</button>' +
      '<button type="button" class="lab-btn" id="labChain">🔗 Все превращения слова</button>' +
      '<button type="button" class="lab-btn ghost" id="labReset">🧹 Сброс</button>' +
      '</div>' +
      '<div class="lab-digest" id="labDigest">' + digestHtml(prev || lab.base) + '</div>' +
      '<div class="lab-result" id="labResult">' + labResultHtml() + '</div>' +
      '</details>';

    /* по желанию: шпаргалка по суффиксам */
    h += '<details class="lab-card lab-optional"><summary>📖 Что делает каждый суффикс и приставка (без ключа)</summary>' +
      '<div class="lab-cheat-grid">' +
      LAB_SUFFIXES.map(function (x) {
        return '<div class="lab-cheat-row"><b>' + esc(x.a) + '</b><span>' + esc(x.hi) + '</span><i> ' + esc(x.ex) + '</i></div>';
      }).join('') +
      '</div><div class="lab-cheat-grid">' +
      LAB_PREFIXES.map(function (x) {
        return '<div class="lab-cheat-row"><b>' + esc(x.a) + '</b><span>' + esc(x.hi) + '</span><i> ' + esc(x.ex) + '</i></div>';
      }).join('') +
      '</div></details>';
    return h;
  }

  /* ── 📋 список слов: красивая карточка по каждому ────────────────
     Вставила 10–20 слов (из тетради, из текста) → видно перевод, что это,
     семью, куда ляжет и что уже в повторении. Отмечаешь нужное — одна кнопка. */
  var bulk = { items: [], sel: {}, msg: '', err: '', res: null };

  function bulkHtml() {
    var h = '<div class="lab-card lab-bulk">' +
      '<div class="lab-card-title">📋 Проверить список слов</div>' +
      '<div class="t-note">Вставь слова через запятую или с новой строки — покажу <b>карточку по каждому</b>: ' +
        'перевод, что это, семью, куда ляжет и что уже в повторении. Работает без ключа ИИ.</div>' +
      '<textarea id="bulkList" class="lab-input lab-bulk-ta" rows="3" spellcheck="false" ' +
        'placeholder="care, careful, happiness\nserendipity\napply for"></textarea>' +
      '<div class="lab-btns">' +
        '<button type="button" class="lab-btn primary" id="bulkGo">🔎 Показать карточки</button>' +
        '<button type="button" class="lab-btn" id="bulkAdd">➕ Добавить отмеченные</button>' +
        '<button type="button" class="lab-btn ghost" id="bulkX">✕</button>' +
      '</div>' +
      '<div id="bulkOut" class="bulk-out">' + bulkOutHtml() + '</div>' +
      '</div>';
    return h;
  }

  function bulkParse(raw) {
    var seen = {}, out = [];
    String(raw || '').split(/[,\n;]+/).forEach(function (x) {
      var w = x.replace(/\s+/g, ' ').trim();
      if (!w || w.length < 2 || w.length > 40) return;
      var k = w.toLowerCase();
      if (seen[k]) return;
      seen[k] = 1; out.push(w);
    });
    return out.slice(0, 60);
  }

  function bulkWordInfo(en) {
    var d = null, set = [], places = [], inSrs = false;
    try { d = (window.WordDigest && WordDigest.get) ? WordDigest.get(en) : null; } catch (e) { d = null; }
    try { set = (window.WordDigest && WordDigest.set) ? WordDigest.set(en) : []; } catch (e) { set = []; }
    try { places = (wordPlaces(en).cats || []).filter(function (c) { return c && c !== 'dict'; }); } catch (e) { places = []; }
    try { inSrs = !!(window.Memory && Memory.knows && Memory.knows(en)); } catch (e) { inSrs = false; }
    return { en: en, ru: (d && d.ru) || '', pos: (d && d.pos) || '', ipa: (d && (d.ipa || d.tr)) || '',
      set: set.filter(function (x) { return x && x.kind !== 'base'; }).slice(0, 6), all: set.length,
      places: places, known: !!d, inSrs: inSrs };
  }

  function bulkOutHtml() {
    var h = '';
    if (bulk.err) h += '<div class="lab-err">⚠ ' + esc(bulk.err) + '</div>';
    /* 🧾 результат: что именно легло и в какие разделы — карточкой */
    if (bulk.res) {
      h += '<div class="lab-done bulk-done">' +
        '<div class="lab-done-top">✅ Добавлено слов: <b>' + bulk.res.added + '</b> — ' +
        bulk.res.names.slice(0, 10).map(function (x) { return esc(x); }).join(' · ') +
        (bulk.res.names.length > 10 ? ' …' : '') + '</div>' +
        '<div class="bulk-done-groups">' + bulk.res.groups.map(function (g) {
          return '<div class="bulk-done-row"><span class="bulk-done-sec">' + esc(cap1(CAT_LABEL[g.sec] || g.sec)) + '</span>' +
            '<span class="bulk-done-words">' + g.words.map(function (w) { return esc(w); }).join(' · ') + '</span>' +
            '<button type="button" class="lab-btn tiny" data-lab-go="' + esc(g.sec) + '">открыть</button></div>';
        }).join('') + '</div>' +
        '<div class="lab-done-btns">' +
          '<button type="button" class="lab-btn primary" data-lab-go="mine">📚 Мои слова</button>' +
          '<button type="button" class="lab-btn ghost" data-bulk-resx="1">✕</button>' +
        '</div></div>';
    }
    if (bulk.msg) h += '<div class="lab-saved-msg">' + esc(bulk.msg) + '</div>';
    if (!bulk.items.length) return h;
    var newN = bulk.items.filter(function (x) { return !x.inSrs; }).length;
    var onN = bulk.items.filter(function (x) { return bulk.sel[x.en]; }).length;
    h += '<div class="bulk-cap">Слов: <b>' + bulk.items.length + '</b> · новых: <b>' + newN +
      '</b> · уже в повторении: <b>' + (bulk.items.length - newN) + '</b> · отмечено: <b>' + onN + '</b>' +
      '<button type="button" class="wd-allbtn" data-bulk-all="1">все</button>' +
      '<button type="button" class="wd-allbtn" data-bulk-all="0">никуда</button></div>';
    h += '<div class="bulk-cards">' + bulk.items.map(function (x) {
      var on = !!bulk.sel[x.en];
      return '<article class="bulk-card' + (on ? ' on' : '') + (x.known ? '' : ' unknown') + '">' +
        '<label class="bulk-head">' +
          '<input type="checkbox" data-bulk-sel="' + esc(x.en) + '"' + (on ? ' checked' : '') + '>' +
          '<span class="bulk-w">' + esc(x.en) + '</span>' +
          (x.ipa ? '<span class="bulk-ipa">' + esc(x.ipa) + '</span>' : '') +
          (x.pos ? '<span class="bulk-pos">' + esc(x.pos) + '</span>' : '') +
          '<span class="bulk-badge' + (x.inSrs ? ' in' : '') + '">' + (x.inSrs ? '✅ в повторении' : '🆕 новое') + '</span>' +
        '</label>' +
        '<div class="bulk-ru ru">' + (x.ru ? esc(x.ru) : (x.known ? '— перевода нет' : 'нет в базе — станет своей карточкой')) + '</div>' +
        (x.set.length ? '<div class="bulk-fam">🌱 ' + x.set.map(function (f) {
          return '<b>' + esc(f.en) + '</b>' + (f.ru ? ' — ' + esc(f.ru) : '');
        }).join(' · ') + (x.all > x.set.length + 1 ? ' · +' + (x.all - x.set.length - 1) : '') + '</div>' : '') +
        '<div class="bulk-where">' + (x.places.length
          ? x.places.map(function (c) { return '<span class="bulk-tag">' + esc(CAT_LABEL[c] || c) + '</span>'; }).join('')
          : '<span class="bulk-tag">➕ Мои слова</span>') + '</div>' +
        '<div class="bulk-btns">' + sayText(x.en) +
          '<button type="button" class="lab-btn tiny" data-bulk-one="' + esc(x.en) + '">➕ добавить это</button>' +
        '</div></article>';
    }).join('') + '</div>';
    return h;
  }

  function bulkRerender() {
    var box = document.getElementById('bulkOut');
    if (box) box.innerHTML = bulkOutHtml();
  }

  function bulkBuild() {
    var ta = document.getElementById('bulkList');
    var words = bulkParse(ta && ta.value);
    bulk.err = ''; bulk.msg = ''; bulk.res = null;
    if (!words.length) { bulk.err = 'Вставь слова — по одному в строке или через запятую.'; bulk.items = []; bulkRerender(); return; }
    bulk.items = words.map(bulkWordInfo);
    bulk.sel = {};
    bulk.items.forEach(function (x) { if (!x.inSrs) bulk.sel[x.en] = 1; });  // новые отмечены заранее
    bulkRerender();
  }

  function bulkAddOne(en) {
    if (!window.Memory) return 0;
    var info = null;
    for (var i = 0; i < bulk.items.length; i++) if (bulk.items[i].en === en) info = bulk.items[i];
    if (!info) info = bulkWordInfo(en);
    try {
      Memory.record({ en: info.en, ru: info.ru || '', type: 'word', own: 1, keepType: true,
        cats: info.places.length ? info.places : null }, 'new');
    } catch (e) { return 0; }
    return 1;
  }

  function bulkAddSelected() {
    var sel = bulk.items.filter(function (x) { return bulk.sel[x.en]; });
    bulk.err = ''; bulk.msg = '';
    if (!sel.length) { bulk.err = 'Ничего не отмечено — поставь галочки.'; bulkRerender(); return; }
    var added = 0, places = [], groups = {}, order = [], names = [];
    sel.forEach(function (x) {
      if (window.Memory && Memory.knows && Memory.knows(x.en)) { x.inSrs = true; return; }
      added += bulkAddOne(x.en);
      x.inSrs = true;
      names.push(x.en);
      var cats = x.places.length ? x.places : ['mine'];
      cats.forEach(function (c) {
        if (!groups[c]) { groups[c] = []; order.push(c); }
        if (groups[c].indexOf(x.en) === -1) groups[c].push(x.en);
        if (places.indexOf(c) === -1) places.push(c);
      });
    });
    bulk.res = added ? { added: added, names: names, groups: order.map(function (c) { return { sec: c, words: groups[c] }; }) } : null;
    bulk.msg = '✅ Добавлено слов: ' + added +
      (places.length ? ' · лежит в: ' + places.map(function (c) { return cap1(CAT_LABEL[c] || c); }).join(' · ') : '') +
      (added < sel.length ? ' · остальные уже были' : '');
    bulk.items.forEach(function (x) { if (x.inSrs) bulk.sel[x.en] = 0; });
    try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
    try { if (window.Guard && Guard.toast) Guard.toast(bulk.msg); } catch (e) {}
    bulkRerender();
    var cnt = document.getElementById('addWordList');
    if (cnt) cnt.textContent = '📚 Мои слова: ' + myWords().length;
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-bulk-resx]')) { e.preventDefault(); bulk.res = null; bulkRerender(); return; }
    if (t.closest('#bulkGo')) { e.preventDefault(); bulkBuild(); return; }
    if (t.closest('#bulkX')) {
      e.preventDefault();
      bulk.items = []; bulk.sel = {}; bulk.msg = ''; bulk.err = '';
      var ta = document.getElementById('bulkList'); if (ta) ta.value = '';
      bulkRerender(); return;
    }
    if (t.closest('#bulkAdd')) { e.preventDefault(); bulkAddSelected(); return; }
    var one = t.closest('[data-bulk-one]');
    if (one) {
      e.preventDefault();
      var en = one.getAttribute('data-bulk-one');
      if (window.Memory && Memory.knows && Memory.knows(en)) {
        bulk.err = '«' + en + '» уже в повторении.'; bulkRerender(); return;
      }
      bulkAddOne(en);
      bulk.msg = '✅ «' + en + '» — в повторении';
      bulk.err = '';
      try { if (window.Guard && Guard.toast) Guard.toast(bulk.msg); } catch (er) {}
      bulkRerender(); return;
    }
    var all = t.closest('[data-bulk-all]');
    if (all) {
      e.preventDefault();
      var on = all.getAttribute('data-bulk-all') === '1';
      bulk.items.forEach(function (x) { bulk.sel[x.en] = on ? 1 : 0; });
      bulkRerender(); return;
    }
  }, true);
  document.addEventListener('change', function (e) {
    var i = e.target;
    if (!i || !i.getAttribute || !i.getAttribute('data-bulk-sel')) return;
    var en = i.getAttribute('data-bulk-sel');
    if (i.checked) bulk.sel[en] = 1; else delete bulk.sel[en];
    var card = i.closest('.bulk-card');
    if (card) card.classList.toggle('on', !!i.checked);
    var cap = document.querySelector('.bulk-cap b:last-of-type');
    var onN = bulk.items.filter(function (x) { return bulk.sel[x.en]; }).length;
    if (cap) cap.textContent = onN;
  }, true);

  function labRenderResult() {
    var box = document.getElementById('labResult');
    if (box) box.innerHTML = labResultHtml();
    var prev = document.querySelector('.lab-preview-word');
    var w = labPreview();
    if (prev) { prev.textContent = w || '—'; prev.classList.toggle('empty', !w); }
    var prevSay = document.querySelector('.lab-preview [data-lab-say]');
    if (prevSay) {
      if (w) prevSay.setAttribute('data-lab-say', w);
      prevSay.style.display = w ? '' : 'none';
    }
  }

  function labCheck() {
    var w = labPreview();
    if (!w || w.length < 2) { lab.err = 'Сначала впиши слово и выбери приставку или суффикс.'; labRenderResult(); return; }
    if (!(window.AI && AI.hasKey && AI.hasKey())) {
      lab.err = 'Проверка слова делает ИИ — нужен ключ DeepSeek (он в «Мой прогресс» → «Ключ и настройки ИИ»).';
      labRenderResult();
      try { AI.requireKey(); } catch (e) {}
      return;
    }
    lab.busy = true; lab.err = ''; lab.res = null;
    labRenderResult();
    var btn = document.getElementById('labCheck');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Проверяю…'; }
    AI.wordLabCheck(w, lab.base, lab.prefix, lab.suffix).then(function (d) {
      lab.busy = false;
      var payload = d && d.data ? d.data : d;
      lab.res = (payload && typeof payload === 'object') ? payload : { raw: 'Пустой ответ модели.' };
      if (!lab.res.raw && window.AI && AI.saveArt) {
        var artRes = AI.saveArt('ai', 'Лаборатория слова: ' + w, lab.res, 'tab19');
        lab.savedId = artRes && artRes.id || '';
      }
      labRenderResult();
      if (btn) { btn.disabled = false; btn.textContent = '🤖 Проверить слово'; }
    }).catch(function (e) {
      lab.busy = false; lab.err = e.message; labRenderResult();
      if (btn) { btn.disabled = false; btn.textContent = '🤖 Проверить слово'; }
    });
  }

  function labChain() {
    var base = String(lab.base || '').trim() || labPreview();
    if (!base || base.length < 2) { lab.err = 'Впиши слово — покажу все его превращения.'; labRenderResult(); return; }
    if (!(window.AI && AI.hasKey && AI.hasKey())) {
      lab.err = 'Цепочку превращений строит ИИ — нужен ключ DeepSeek (он в «Мой прогресс» → «Ключ и настройки ИИ»).';
      labRenderResult();
      try { AI.requireKey(); } catch (e) {}
      return;
    }
    lab.err = ''; lab.chain = null;
    var btn = document.getElementById('labChain');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Строю цепочку…'; }
    AI.wordTransforms(base).then(function (d) {
      var payload2 = d && d.data ? d.data : d;
      lab.chain = (payload2 && typeof payload2 === 'object') ? payload2 : { raw: 'Пустой ответ модели.' };
      if (!lab.chain.raw && window.AI && AI.saveArt) {
        var artChain = AI.saveArt('ai', 'Все превращения слова: ' + base, lab.chain, 'tab19');
        lab.chainSavedId = artChain && artChain.id || '';
      }
      labRenderResult();
      if (btn) { btn.disabled = false; btn.textContent = '🔗 Все превращения слова'; }
    }).catch(function (e) {
      lab.err = e.message; labRenderResult();
      if (btn) { btn.disabled = false; btn.textContent = '🔗 Все превращения слова'; }
    });
  }

  function labWire() {
    var inp = document.getElementById('labBase');
    if (inp) {
      inp.addEventListener('input', function () {
        lab.base = inp.value;
        digestSoon('labDigest', labPreview() || lab.base);
        labRenderResult();
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); labCheck(); }
      });
    }
    document.querySelectorAll('[data-lab-p]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-lab-p');
        lab.prefix = lab.prefix === a ? '' : a;
        digestSoon('labDigest', labPreview() || lab.base);
        labRenderResult();
        document.querySelectorAll('[data-lab-p]').forEach(function (x) {
          x.classList.toggle('on', x.getAttribute('data-lab-p') === lab.prefix);
        });
      });
    });
    document.querySelectorAll('[data-lab-s]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-lab-s');
        lab.suffix = lab.suffix === a ? '' : a;
        digestSoon('labDigest', labPreview() || lab.base);
        labRenderResult();
        document.querySelectorAll('[data-lab-s]').forEach(function (x) {
          x.classList.toggle('on', x.getAttribute('data-lab-s') === lab.suffix);
        });
      });
    });
    var awGo = document.getElementById('addWordGo');
    if (awGo) awGo.addEventListener('click', addWordsWithAI);
    var awMan = document.getElementById('addWordManual');
    if (awMan) awMan.addEventListener('click', addWordsManual);
    var awSet = document.getElementById('addWordSet');
    if (awSet) awSet.addEventListener('click', function () {
      var el = document.getElementById('addWordEn');
      var w = String((el && el.value) || '').trim().split(/[,\n;]/)[0].trim();
      if (!w) { addw.err = 'Сначала впиши слово — соберу весь набор: unhappy, happiness, happily…'; addRenderOnly(); return; }
      addFamily(w);
    });
    var awEn = document.getElementById('addWordEn');
    if (awEn) {
      var tmr = null;
      awEn.addEventListener('input', function () {
        if (addw.choiceWord && curAddWord() !== addw.choiceWord) resetCatChoices();   // новое слово сбрасывает выбор; повторный input того же — нет
        if (tmr) clearTimeout(tmr);
        tmr = setTimeout(updateAddWordInfo, 160);
      });
      updateAddWordInfo();
    }
    var awCat = document.getElementById('addWordCat');
    if (awCat) awCat.addEventListener('change', updateAddWordInfo);
    var awList = document.getElementById('addWordList');
    if (awList) awList.addEventListener('click', function () { addw.list = !addw.list; addRenderOnly(); });
    var awEn = document.getElementById('addWordEn');
    if (awEn) awEn.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      /* Enter — самое частое действие: добавить набор/слово из базы.
         Ctrl/⌘+Enter — разбор через ИИ (нужен ключ). */
      if (e.ctrlKey || e.metaKey) { addWordsWithAI(); return; }
      var fam = document.querySelector('.lab-add .wd-fambtn, #addWordDigest .wd-fambtn');
      if (fam && !fam.disabled) { fam.click(); return; }
      addWordsManual();
    });
    var awBox = document.querySelector('.lab-addresult');
    if (awBox && awBox.getAttribute('data-bound') !== '1') {
      awBox.setAttribute('data-bound', '1');
      awBox.addEventListener('click', function (e) {
        var goBtn = e.target.closest ? e.target.closest('[data-lab-go]') : null;
        if (goBtn) {
          var to = goBtn.getAttribute('data-lab-go');
          addw.done = null;
          state.section = to === 'mine' ? 'mine' : to;
          state.view = 'list'; state.q = ''; state.secQ = '';
          render();
          try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (er) {}
          return;
        }
        var doneX = e.target.closest ? e.target.closest('[data-lab-done-x]') : null;
        if (doneX) { addw.done = null; addRenderOnly(); return; }
        var dd = e.target.closest ? e.target.closest('[data-addw-dedup]') : null;
        if (dd && window.Memory) {
          var ids = myWordDupIds();
          ids.forEach(function (id) { try { Memory.forget(id); } catch (e2) {} });
          addw.msg = '♻️ Убрала дубли: ' + ids.length + ' — осталось по одной карточке.';
          addRenderOnly();
          return;
        }
        var del = e.target.closest ? e.target.closest('[data-addw-del]') : null;
        if (del && window.Memory) { Memory.forget(del.getAttribute('data-addw-del')); addw.msg = 'Слово убрано из повторения.'; addRenderOnly(); return; }
        var ed = e.target.closest ? e.target.closest('[data-addw-edit]') : null;
        if (ed) {
          addw.editId = ed.getAttribute('data-addw-edit'); addw.msg = ''; addw.err = ''; addRenderOnly();
          var inp = document.querySelector('.addw-row.is-edit .addw-in-en');
          if (inp) { try { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e2) {} }
          return;
        }
        var sv = e.target.closest ? e.target.closest('[data-addw-save]') : null;
        if (sv) {
          var row = sv.closest('.addw-row');
          var en = row && row.querySelector('.addw-in-en') ? row.querySelector('.addw-in-en').value : '';
          var ru = row && row.querySelector('.addw-in-ru') ? row.querySelector('.addw-in-ru').value : '';
          var okUpd = window.Memory && Memory.update ? Memory.update(sv.getAttribute('data-addw-save'), { en: en, ru: ru }) : false;
          addw.editId = null;
          if (okUpd) { addw.msg = 'Слово обновлено.'; addw.err = ''; }
          else { addw.msg = ''; addw.err = 'Не сохранил: такое слово уже есть или английское поле пустое.'; }
          addRenderOnly(); return;
        }
        var cn = e.target.closest ? e.target.closest('[data-addw-cancel]') : null;
        if (cn) { addw.editId = null; addRenderOnly(); return; }
        var cl = e.target.closest ? e.target.closest('[data-addw-clear]') : null;
        if (cl) {
          if (window.confirm('Убрать из повторения все слова (' + myWords().length + ')? Карточки исчезнут, наработки и прогресс останутся.')) {
            var removed = window.Memory && Memory.clearWords ? Memory.clearWords() : 0;
            addw.editId = null;
            addw.msg = 'Убрано слов: ' + removed + '.';
            addRenderOnly();
          }
          return;
        }
      });
    }
    var chk = document.getElementById('labCheck');
    if (chk) chk.addEventListener('click', labCheck);
    var ch = document.getElementById('labChain');
    if (ch) ch.addEventListener('click', labChain);
    var rs = document.getElementById('labReset');
    if (rs) rs.addEventListener('click', function () {
      lab = { base: '', prefix: '', suffix: '', res: null, chain: null, busy: false, err: '' };
      Cheats.render();
    });
    // результат перерисовывается — поэтому слушаем клики на контейнере
    var resBox = document.getElementById('labResult');
    if (resBox && resBox.getAttribute('data-lab-bound') !== '1') {
      resBox.setAttribute('data-lab-bound', '1');
      resBox.addEventListener('click', function (e) {
        var sayBtn = e.target.closest ? e.target.closest('[data-lab-say]') : null;
        if (sayBtn) {
          e.preventDefault();
          var t = sayBtn.getAttribute('data-lab-say');
          if (t && window.speakText) speakText(t);
          return;
        }
        var myBtn = e.target.closest ? e.target.closest('[data-lab-my]') : null;
        if (myBtn) {
          var mw = myBtn.getAttribute('data-lab-my');
          var mru = myBtn.getAttribute('data-lab-my-ru') || '';
          if (!mw || !window.MyCards) return;
          var existed = MyCards.all('core').filter(function (x) { return String(x.en || '').toLowerCase() === mw.toLowerCase(); }).length;
          if (!existed) MyCards.add('core', { en: mw, ru: mru });
          myBtn.textContent = existed ? '✅ уже в моих словах' : '✅ Добавлено';
          myBtn.disabled = true;
          if (window.Guard) Guard.toast('➕ ' + mw + ' — в шпаргалках, раздел «⭐ Ядро» → «Мои слова»', {
            action: 'Открыть', onAction: function () { try { switchTab('tab19'); } catch (er) {} }
          });
          return;
        }
        var srsBtn = e.target.closest ? e.target.closest('[data-lab-srs]') : null;
        if (srsBtn) {
          var en = srsBtn.getAttribute('data-lab-srs');
          if (!en || !window.Memory) return;
          Memory.record({ en: en, ru: srsBtn.getAttribute('data-lab-srs-ru') || '', type: 'word' }, 'new');
          srsBtn.textContent = '✅ В повторении';
          srsBtn.disabled = true;
          if (window.Guard) Guard.toast('📌 ' + en + ' — в повторении, появится в «🔥 Сегодня»');
          return;
        }
        var affBtn = e.target.closest ? e.target.closest('[data-lab-affix]') : null;
        if (affBtn) {
          var bw = affBtn.getAttribute('data-lab-affix');
          var bru = affBtn.getAttribute('data-lab-affix-ru') || '';
          if (!bw) return;
          var up = labAffixCardUpsert(bw, bru);
          if (!up) { affBtn.textContent = '⚠ Сначала выбери приставку/суффикс'; return; }
          if (window.Memory && Memory.record) {
            Memory.record({ en: bw, ru: bru, type: 'word', cat: 'affixes', cats: ['affixes', 'families'], own: 1, keepType: true }, 'new');
          }
          affBtn.textContent = up.status === 'exists' ? '✅ уже в карточке' : '✅ В «Приставки и корни»';
          affBtn.disabled = true;
          try { affState.tab = up.kind; } catch (e) {}
          if (window.Guard) Guard.toast('🧬 ' + bw + ' — в карточке «' + up.affix + '» («Приставки и корни»)', {
            action: 'Открыть', onAction: function () {
              try { switchTab('tab19'); } catch (er) {}
              try { if (window.Cheats && Cheats.openSection) Cheats.openSection('affixes'); } catch (er) {}
            }
          });
          return;
        }
      });
    }
    var prevBox = document.querySelector('.lab-preview');
    if (prevBox && prevBox.getAttribute('data-lab-bound') !== '1') {
      prevBox.setAttribute('data-lab-bound', '1');
      prevBox.addEventListener('click', function (e) {
        var sayBtn = e.target.closest ? e.target.closest('[data-lab-say]') : null;
        if (sayBtn) {
          e.preventDefault();
          var t = sayBtn.getAttribute('data-lab-say');
          if (t && window.speakText) speakText(t);
        }
      });
    }
  }

  // 💾 в наработки и ☆ в избранное — для статических карточек (семьи слов, словообразование)
  var vaultBodies = window.vaultBodies = window.vaultBodies || {};
  function vaultPut(key, text) { vaultBodies[key] = text; return key; }
  function vaultBtn(title, key, cls) {
    return '<button type="button" class="vault-btn ' + (cls || '') + '" data-vault-title="' + esc(title) +
      '"' + (key ? ' data-vault-key="' + esc(key) + '"' : '') +
      '" title="Сохранить в «💾 Мои сохранения» — можно будет открыть и без ИИ">💾</button>';
  }
  function favBtn(item) {
    if (!window.favButtonHtml) return '';
    return window.favButtonHtml(item, 'ch-fav');
  }

  function familyCard(f) {
    var html = '<article class="ch-card ch-fam' + (f.mine ? ' my-card' : '') + '" data-vault="1">';
    html += '<div class="ch-head">' + sticker(f.emoji, f.tone) +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(f.base) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru ru">' + esc(f.ru) + '</span></div></div>' +
      '<div class="ch-headbtns"><span class="ch-badge">' + f.forms.length + '</span>' +
        (f.ownCard ? '' :
        '<button type="button" class="ai-mini" data-ai-family data-base="' + esc(f.base) + '" data-ru="' + esc(f.ru) + '" ' +
        'data-forms="' + esc(f.forms.map(function (x) { return x.word + ' (' + x.affix + ')'; }).join(', ')) + '" ' +
        'title="ИИ: как из корня собирается вся семья" onclick="event.stopPropagation();window.aiFamilyBtn(this)">🤖</button>') +
        (f.ownCard && (f.ownWords ? f.ownWords.length === 1 : true)
          ? '<button type="button" class="addw-del addw-edit" data-own-edit="' + esc(f.id) + '" title="Изменить перевод или раздел">✏️</button>' +
            '<button type="button" class="ch-x" data-own-move="' + esc(f.id) + '" title="Убрать из этого раздела — останется в «Мои слова»">✕</button>'
          : (!f.ownCard && f.mine ? myDelChip('families', f.id) : '')) +
        (f.ownCard ? '' :
        vaultBtn('Семья слова «' + f.base + '»', vaultPut('family:' + f.base.toLowerCase(),
          '**Семья слова «' + f.base + '»** — ' + (f.ru || '') + '\n\n' +
          f.forms.map(function (x) {
            return '- **' + x.word + '** (' + x.affix + ') — ' + (x.ru || '');
          }).join('\n') +
          ((f.examples && f.examples.length) ? '\n\n**Примеры:**\n' + f.examples.map(function (e2) {
            return '- ' + e2.en + (e2.ru ? ' — ' + e2.ru : '');
          }).join('\n') : '')))) +
        favBtn({ id: 'family:' + f.base.toLowerCase(), type: 'other', title: f.base,
          subtitle: 'семья слов: ' + f.forms.map(function (x) { return x.word; }).join(', '),
          translation: f.ru, speakText: f.base, note: 'Семья слов' }) +
        say(f.base) + '</div></div>';
    html += '<div class="ch-fam-grid">';
    f.forms.forEach(function (x) {
      var w = String(x.word).replace(/'/g, "\\'");
      var own = null;
      (f.ownWords || []).forEach(function (o) {
        if (String(o.en).toLowerCase() === String(x.word).toLowerCase()) own = o;
      });
      html += '<div class="ch-fam-item' + (own ? ' ch-fam-own' : '') + '" onclick="speakText(\'' + w + '\')" title="Прослушать">' +
        '<span class="ch-fam-emoji">' + (x.emoji || '•') + '</span>' +
        '<div class="ch-fam-body"><div class="ch-fam-word"><span class="ch-fam-txt">' + esc(x.word) + '</span>' +
          (own ? '<span class="ch-fam-mine">моё</span>' : '') + '</div>' +
        '<div class="ch-fam-affix">' + esc(x.affix) + '</div>' +
        '<div class="ch-fam-ru ru">' + esc(x.ru) + '</div>' +
        (own ? '<div class="ch-fam-ownbtns">' +
          '<button type="button" class="addw-del addw-edit" data-own-edit="' + esc(own.id) + '" title="Изменить перевод или раздел">✏️</button>' +
          '<button type="button" class="ch-x" data-own-move="' + esc(own.id) + '" title="Убрать из этого раздела — останется в «Мои слова»">✕</button>' +
        '</div>' : '') +
        '</div>' +
        (window.WordSrs ? WordSrs.btn(x.word, x.ru, 'wsr-in-card', 'families') : '') + '</div>';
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
    var html = '<article class="ch-card ch-suf' + (set.mine ? ' my-card' : '') + '" data-vault="1">';
    html += '<div class="ch-head">' + sticker(set.emoji, set.tone) +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(set.badge) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru ru">' + esc(set.title) + ' · ' + esc(set.ru) + '</span></div></div>' +
      '<div class="ch-headbtns"><span class="ch-badge">' + set.pairs.length + '</span>' +
        '<button type="button" class="ai-mini" data-ai-suff data-badge="' + esc(set.badge) + '" data-title="' + esc(set.title) + '" ' +
        'data-ru="' + esc(set.ru) + '" data-pairs="' + esc(set.pairs.slice(0, 6).map(function (p) { return p.from + '→' + p.to; }).join(', ')) + '" ' +
        'title="ИИ: правило аффикса и когда его не используют" onclick="event.stopPropagation();window.aiSuffBtn(this)">🤖</button>' +
        (set.mine ? myDelChip('suffix', set.id) : '') +
        vaultBtn('Словообразование ' + set.badge + ' — ' + set.title, vaultPut('suffix:' + String(set.badge).toLowerCase(),
          '**Словообразование ' + set.badge + '** — ' + (set.title || '') + ' · ' + (set.ru || '') + '\n\n' +
          set.pairs.map(function (p2) {
            return '- ' + p2.from + ' + ' + set.badge + ' → **' + p2.to + '**' + (p2.ru ? ' — ' + p2.ru : '');
          }).join('\n'))) +
        favBtn({ id: 'suffix:' + String(set.badge).toLowerCase(), type: 'other', title: set.badge,
          subtitle: set.title + ' · ' + set.ru,
          translation: set.pairs.slice(0, 8).map(function (x) { return x.from + ' → ' + x.to; }).join(', '),
          speakText: '', note: 'Словообразование' }) +
        '</div></div>';
    html += '<div class="ch-list">';
    set.pairs.forEach(function (p) {
      var w = String(p.to).replace(/'/g, "\\'");
      html += '<div class="ch-row" onclick="speakText(\'' + w + '\')" title="Прослушать">' +
        '<div class="ch-row-main"><div class="ch-row-head"><b>' + esc(p.from) + '</b>' +
        ' <span class="ch-plus">+</span> <span class="ch-fam-affix">' + esc(set.badge) + '</span>' +
        ' <span class="ch-plus">→</span> <b class="ch-part">' + esc(p.to) + '</b></div>' +
        '<div class="ch-row-ex ru">' + esc(p.ru) + '</div></div>' +
        (window.WordSrs ? WordSrs.btn(p.to, p.ru, 'wsr-in-card', 'suffix') : '') + '</div>';
    });
    html += '</div></article>';
    return html;
  }

  function synonymCard(s) {
    var html = '<article class="ch-card ch-syn' + (s.mine ? ' my-card' : '') + '">';
    html += '<div class="ch-head">' + sticker(s.emoji, s.tone) +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(s.base) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru ru">' + esc(s.ru) + '</span></div></div>' +
      '<div class="ch-headbtns">' +
        '<button type="button" class="ai-mini" data-ai-syn data-base="' + esc(s.base) + '" data-ru="' + esc(s.ru) + '" ' +
        'data-items="' + esc(s.items.map(function (x) { return x.w + ' (' + x.ru + ')'; }).join(', ')) + '" ' +
        'title="ИИ: оттенки смысла — когда какое слово" onclick="event.stopPropagation();window.aiSynBtn(this)">🤖</button>' +
        (s.mine ? myDelChip('synonyms', s.id) : '') +
        fav({ id: 'cheat:syn:' + slug(s.base), type: 'other', title: s.base, subtitle: 'Синонимы', translation: s.ru, speakText: s.base, note: 'Синонимы' }) + say(s.base) + '</div></div>';
    html += '<div class="ch-syn-list">';
    s.items.forEach(function (it) {
      var w = String(it.w).replace(/'/g, "\\'");
      html += '<div class="ch-syn-row" onclick="speakText(\'' + w + '\')" title="Прослушать">' +
        '<span class="ch-syn-num">•</span>' +
        '<div class="ch-syn-body"><div class="ch-syn-head"><b>' + esc(it.w) + '</b> <span class="ru">— ' + esc(it.ru) + '</span></div>' +
        (it.ex ? '<div class="ch-syn-ex">' + esc(it.ex) + '</div>' : '') +
        '</div>' + (window.WordSrs ? WordSrs.btn(it.w, it.ru, 'wsr-in-card', 'synonyms') : '') + '</div>';
    });
    html += '</div></article>';
    return html;
  }


  function falseCard(f) {
    var html = '<article class="ch-card ch-false' + (f.mine ? ' my-card' : '') + '">';
    html += '<div class="ch-head">' + sticker(f.emoji, 'c-peach') +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(f.w) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru ru">' + esc(f.ru) + '</span></div></div>' +
      '<div class="ch-headbtns">' +
      (f.mine ? myDelChip('false', f.id) : '') +
      fav({ id: 'cheat:false:' + slug(f.w), type: 'other', title: f.w, subtitle: 'Ложный друг', translation: f.ru, speakText: f.w, note: 'Ложные друзья' }) +
      say(f.w) + '</div></div>';
    html += '<div class="ch-false-trap">⚠ ' + esc(f.note) + '</div>';
    html += '<div class="ch-ex"><div class="ch-ex-main"><span class="ch-en">' + esc(f.ex) + '</span>' +
      '<span class="ch-ex-ru ru">' + esc(f.exru) + '</span></div>' + say(f.ex) + '</div>';
    html += '</article>';
    return html;
  }

  function hackCard(h) {
    var html = '<article class="ch-card ch-life' + (h.mine ? ' my-card' : '') + '">';
    html += '<div class="ch-head">' + sticker(h.emoji, h.tone) +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(h.title) + '</h3>' +
      '<div class="ch-sub"><span class="ch-tag">' + esc(h.tag) + '</span></div></div>' +
      '<div class="ch-headbtns">' + (h.mine ? myDelChip('life', h.id) : '') +
      fav({ id: 'cheat:life:' + slug(h.title), type: 'other', title: h.title, subtitle: 'Лайфхак · ' + h.tag, translation: h.text, speakText: h.ex, note: 'Лайфхак' }) +
      '</div></div>';
    html += '<div class="ch-life-text">' + esc(h.text) + '</div>';
    if (h.ex) html += '<div class="ch-life-ex">' + esc(h.ex) + ' ' + say(h.ex) + '</div>';
    html += '</article>';
    return html;
  }

  function linkerCard(l, fn, emoji) {
    var html = '<article class="ch-card ch-linker' + (l.mine ? ' my-card' : '') + '">';
    html += '<div class="ch-head">' + sticker(emoji || '🔗', 'c-mint') +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(l.en) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru ru">' + esc(l.ru) + '</span>' +
      (fn ? ' <span class="ch-tag">' + esc(fn) + '</span>' : '') +
      ((l.ownCard || l.ownMark) ? ' <span class="ch-tag ch-tag-mine">моё</span>' : '') + '</div></div>' +
      '<div class="ch-headbtns">' +
      ((l.ownCard || l.ownMark)
        ? '<button type="button" class="addw-del addw-edit" data-own-edit="' + esc(l.ownCard ? l.id : l.ownMark) + '" title="Изменить">✏️</button>' +
          '<button type="button" class="ch-x" data-own-move="' + esc(l.ownCard ? l.id : l.ownMark) + '" title="Убрать из этого раздела">✕</button>'
        : (l.mine ? myDelChip('linkers', l.id) : '')) +
      fav({ id: 'cheat:linker:' + slug(l.en), type: 'other', title: l.en, subtitle: 'Связка · ' + l.ru, translation: l.ru, speakText: l.en, note: 'Связки' }) +
      say(l.en) + '</div></div>';
    if (l.note) html += '<div class="ch-linker-note">📌 ' + esc(l.note) + '</div>';
    if (String(l.ex || '').trim() || !l.ownCard) {          // своя связка без примера — без пустой плашки
      html += '<div class="ch-ex"><div class="ch-ex-main"><span class="ch-en">' + esc(l.ex) + '</span>' +
        '<span class="ch-ex-ru ru">' + esc(l.exru) + '</span></div>' + say(l.ex) + '</div>';
    }
    html += '</article>';
    return html;
  }

  function trapCard(t) {
    var html = '<article class="ch-card ch-trap' + (t.mine ? ' my-card' : '') + '">';
    html += '<div class="ch-head">' + sticker(t.emoji || '🇷🇺', 'c-peach') +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(t.ru) + '</h3>' +
      '<div class="ch-sub"><span class="ch-tag">русская ловушка</span></div></div>' +
      '<div class="ch-headbtns">' +
      (t.mine ? myDelChip('traps', t.id) : '') +
      fav({ id: 'cheat:trap:' + slug(t.right), type: 'other', title: t.right, subtitle: 'Русская ловушка', translation: t.wrong, speakText: t.right, note: 'Русские ловушки' }) +
      say(t.right) + '</div></div>';
    html += '<div class="ch-trap-wrong"><span class="ch-trap-mark">✖</span>' + esc(t.wrong) + '</div>';
    html += '<div class="ch-trap-right"><span class="ch-trap-mark">✔</span>' + esc(t.right) + '</div>';
    html += '<div class="ch-trap-why">💡 ' + esc(t.why) + '</div>';
    html += '</article>';
    return html;
  }

  function adjPrepCard(g) {
    var html = '<article class="ch-card ch-adjprep' + ((g.items[0] && g.items[0].mine) ? ' my-card' : '') + '">';
    html += '<div class="ch-head">' + sticker(g.emoji || '🧲', g.tone || 'c-blue') +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(g.prep) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru ru">' + esc(g.ru) + '</span> ' +
      '<span class="ch-tag">' + g.items.length + ' ' + plural(g.items.length, 'слово', 'слова', 'слов') + '</span></div></div>' +
      '<div class="ch-headbtns">' + ((g.items[0] && g.items[0].mine) ? myDelChip('adjprep', g.items[0].id) : '') + '</div>' +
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

  /* 🧭 грамматика A2–B1: формула подсвечена, пример с озвучкой, мини-подсказки списком */
  function grammarCard(r, tone) {
    var mine = !!r.mine;
    var num = r.n ? ('0' + r.n).slice(-2) : '✎';
    var html = '<article class="ch-card gram-card' + (mine ? ' my-card' : '') + '">';
    html += '<div class="ch-head">' + sticker(r.emoji || '🧭', r.tone || tone || 'c-lav') +
      '<div class="ch-headtxt"><h3 class="ch-word"><span class="gram-num">' + num + '</span>' + esc(r.title || '') + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru ru">грамматика A2–B1</span>' +
      (mine ? ' <span class="ch-tag ch-tag-mine">моё</span>' : '') + '</div></div>' +
      '<div class="ch-headbtns">' + (mine ? myDelChip('grammar', r.id) : '') +
      fav({ id: 'cheat:gram:' + (r.n || slug(r.title || '')), type: 'other', title: r.title, subtitle: r.formula, translation: r.ru, speakText: r.ex || r.title, note: 'Грамматика A2–B1' }) +
      say(r.ex || r.title) + '</div></div>';
    if (r.formula) html += '<div class="gram-formula">' + esc(r.formula) + '</div>';
    if (r.ru) html += '<div class="gram-ru ru">' + esc(r.ru) + '</div>';
    if (r.ex) {
      html += '<div class="ch-ex"><div class="ch-ex-main"><span class="ch-en">' + esc(r.ex) + '</span>' +
        (r.exru ? '<span class="ch-ex-ru ru">' + esc(r.exru) + '</span>' : '') + '</div>' + say(r.ex) + '</div>';
    }
    var extra = r.extra || (r.note ? [r.note] : []);
    if (extra.length) {
      html += '<ul class="ch-rules gram-extra">' + extra.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    }
    html += '</article>';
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
    WORD_FAMILIES.concat(myAll('families')).forEach(function (f) {
      var pool = (f.forms || []).map(function (x) { return x.word; });
      (f.forms || []).forEach(function (x) {
        var q = makeQuestion('«' + x.ru + '» — это какое слово от «' + f.base + '»?',
          shuffle(pool).slice(0, 4), x.word, x.word + ' = ' + f.base + ' + ' + x.affix);
        if (q) { q.speak = x.word; out.push(q); }
      });
    });

    /* 5. словообразование */
    (typeof SUFFIX_SETS !== 'undefined' ? SUFFIX_SETS : []).concat(myAll('suffix')).forEach(function (set) {
      var pool = (set.pairs || []).map(function (p) { return p.to; });
      (set.pairs || []).forEach(function (p) {
        var q = makeQuestion('«' + p.ru + '» — ' + p.from + ' + ' + set.badge + ' = ?',
          shuffle(pool).slice(0, 4), p.to, p.from + ' + ' + set.badge + ' → ' + p.to);
        if (q) { q.speak = p.to; out.push(q); }
      });
    });

    /* 6. синонимы */
    SYNONYM_SETS.concat(myAll('synonyms')).forEach(function (st) {
      var pool = (st.items || []).map(function (x) { return x.w; });
      (st.items || []).forEach(function (x) {
        var q = makeQuestion('Синоним к «' + st.base + '»: «' + x.ru + '»',
          shuffle(pool).slice(0, 4), x.w, st.base + ' = ' + x.w + ' — ' + x.ru);
        if (q) { q.speak = x.w; out.push(q); }
      });
    });

    /* 7. ложные друзья: «что значит слово?» */
    if (typeof FALSE_FRIENDS !== 'undefined' && FALSE_FRIENDS.length) {
      var ffAll2 = FALSE_FRIENDS.concat(myAll('false'));
      var ffPool = ffAll2.map(function (x) { return x.ru; });
      ffAll2.forEach(function (x) {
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
    var h = '<div class="q-trainbar"><button type="button" class="tool-btn ghost" data-ch-act="list">← К шпаргалкам</button>' +
      '<span class="q-trainbar-note">Esc — выйти из тренировки</span></div>' +
      '<div class="q-stats"><div class="q-stats-top"><b>🎯 Тренировка по шпаргалкам</b>' +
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
  /* ➕ свои слова, которым классификатор назначил этот раздел */
  var OWN_SKIP = { mine: 1, phrases: 1, dict: 1, lab: 1, all: 1 };
  var CHECK_TOPIC = {
    linkers: 'linkers', affixes: 'affixes', false: 'falseFriends', traps: 'traps',
    dict: 'dict', mine: 'mine', core: 'dict', topics: 'dict', phrases: 'cheats',
    suffix: 'cheats', families: 'cheats', synonyms: 'cheats', phrasal: 'cheats',
    hubs: 'cheats', aux: 'cheats', adjprep: 'cheats', life: 'cheats'
  };
  function openCheckFor(sectionId) {
    var topic = CHECK_TOPIC[sectionId] || 'cheats';
    try {
      if (typeof switchTab === 'function') switchTab('tab39');
      if (window.Check) Check.start('quiz', topic);
    } catch (e) {}
  }

  function countsAll() {
    try { if (window.Check && Check.counts) return Check.counts().all || 0; } catch (e) {}
    return 0;
  }

  /* ── свои слова как настоящие карточки раздела (единый стиль) ───── */
  var SEC_LOOK = {
    core: { emoji: '⭐', tone: 'c-yellow', tag: 'ядро' },
    topics: { emoji: '🗂', tone: 'c-blue', tag: 'тема' },
    aux: { emoji: '🧩', tone: 'c-mint', tag: 'вспомогательный' },
    hubs: { emoji: '🎁', tone: 'c-peach', tag: 'сочетание' },
    phrasal: { emoji: '📓', tone: 'c-lav', tag: 'фразовый' },
    families: { emoji: '🌱', tone: 'c-mint', tag: 'семья слов' },
    suffix: { emoji: '🏷️', tone: 'c-blue', tag: 'словообразование' },
    affixes: { emoji: '🧬', tone: 'c-lav', tag: 'приставка' },
    synonyms: { emoji: '🔁', tone: 'c-blue', tag: 'синоним' },
    false: { emoji: '⚠️', tone: 'c-peach', tag: 'ложный друг' },
    life: { emoji: '🧠', tone: 'c-peach', tag: 'лайфхак' },
    adjprep: { emoji: '🧲', tone: 'c-lav', tag: 'предлог + прил.' },
    linkers: { emoji: '🔗', tone: 'c-mint', tag: 'связка' },
    traps: { emoji: '🇷🇺', tone: 'c-peach', tag: 'русская ловушка' },
    mine: { emoji: '➕', tone: 'c-mint', tag: 'моё слово' }
  };
  function secLook(id) { return SEC_LOOK[id] || SEC_LOOK.mine; }
  document.addEventListener('en-memory-restored', function () { OWN_CACHE = {}; });
  document.addEventListener('en-progress-refresh', function () { OWN_CACHE = {}; });
  /* архив только что что-то принёс (восстановление после чистки / «Забрать») —
     перерисовать раздел, иначе свои карточки появятся лишь после перезагрузки */
  document.addEventListener('en-progress-refresh', function (e) {
    if (e && e.detail && e.detail.fromPull) { try { render(); } catch (err) {} }
  });
  /* ключ ИИ вставили/убрали — кнопка «🤖 Карточка с ИИ» в формах должна обновиться сама */
  document.addEventListener('en-ai-key', function () {
    try {
      var tab = document.querySelector('.tab-content.active');
      if (tab && tab.id === 'tab19') render();
    } catch (e) {}
  });

  /* одна своя карточка: тот же вид, что у встроенных */
  var OWN_CACHE = {};
  var OWN_SHOW = 10;              // свои карточки — по 10, дальше кнопкой
  var ownExpanded = {};
  function ownCacheKey(sec, w) {
    return sec + '|' + w.id + '|' + (w.en || '') + '|' + (w.ru || '') + '|' + (w.ex || '') +
      '|' + (w.note || '') + '|' + (w.affix || '') + '|' + ((w.family || []).length);
  }
  function ownCardCached(sec, w) {
    var k = ownCacheKey(sec, w);
    if (OWN_CACHE[k]) return OWN_CACHE[k];
    var out = ownCard(sec, w);
    if (Object.keys(OWN_CACHE).length > 400) OWN_CACHE = {};
    OWN_CACHE[k] = out;
    return out;
  }
  function ownCard(sec, w) {
    var look = secLook(sec);
    var dg = null;
    try { dg = (window.WordDigest ? WordDigest.get(w.en) : null); } catch (e) { dg = null; }
    var emoji = w.emoji || look.emoji;
    var ru = w.ru || (dg && dg.ru) || '';
    if (!ru && dg && dg.secs) {
      for (var _j = 0; _j < dg.secs.length; _j++) {
        if (dg.secs[_j] && dg.secs[_j].ru) { ru = dg.secs[_j].ru; break; }
      }
    }
    var affix = w.affix || '';
    if (!affix && dg && dg.affix) {
      var sfx = dg.affix.suffix, pfx = dg.affix.prefix;
      affix = (sfx && (sfx.affix || sfx.name)) || (pfx && (pfx.affix || pfx.name)) || '';
    }
    var ex = w.ex || (dg && dg.examples && dg.examples[0] ? dg.examples[0].en : '');
    var exRu = w.exRu || (dg && dg.examples && dg.examples[0] ? dg.examples[0].ru : '');
    var fam = (w.family && w.family.length) ? w.family
      : (window.WordDigest && WordDigest.familyWords ? WordDigest.familyWords(w.en).slice(0, 6) : []);
    var h = '<article class="ch-card my-card ch-own">';
    h += '<div class="ch-head">' + sticker(emoji, look.tone) +
      '<div class="ch-headtxt"><h3 class="ch-word">' + esc(w.en) + '</h3>' +
      '<div class="ch-sub"><span class="ch-ru ru">' + esc(ru) + '</span>' +
      (affix ? ' <span class="ch-tag">' + esc(affix) + '</span>' : '') +
      ' <span class="ch-tag ch-tag-mine">' + esc(look.tag) + ' · моё</span></div></div>' +
      '<div class="ch-headbtns">' +
        say(w.en) +
        '<button type="button" class="addw-del addw-edit" data-own-edit="' + esc(w.id) + '" title="Изменить перевод или раздел">✏️</button>' +
        '<button type="button" class="ch-x" data-own-move="' + esc(w.id) + '" title="Убрать из этого раздела — останется в «Мои слова»">✕</button>' +
      '</div></div>';
    if (ex) {
      h += '<div class="ch-ex"><div class="ch-ex-main"><span class="ch-en">' + esc(ex) + '</span>' +
        (exRu ? '<span class="ch-ex-ru ru">' + esc(exRu) + '</span>' : '') + '</div>' + say(ex) + '</div>';
    }
    if (fam && fam.length) {
      h += '<div class="ch-own-fam">🌱 ' + fam.map(function (f) {
        return say(f.word || f) + '<b>' + esc(f.word || f) + '</b>' + (f.ru ? ' — ' + esc(f.ru) : '');
      }).join(' · ') + '</div>';
    }
    if (w.note) h += '<div class="ch-own-note">💡 ' + esc(w.note) + '</div>';
    h += '</article>';
    return h;
  }

  function ownForCat(id) {
    if (!window.Memory || !Memory.allCards) return [];
    return Memory.allCards().filter(function (c) {
      if (!c || !c.en) return false;
      var cats = c.cats && c.cats.length ? c.cats : [c.cat];
      return cats.indexOf(id) !== -1;
    });
  }
  /* ── свои слова — ТАБЛИЦЕЙ (как в «Семьях») и с полной выжимкой ─────
     В строке: слово + транскрипция, перевод, часть речи / аффикс, пример
     с переводом, родня, где ещё встречается и действия. Всё, что знает
     база, дополняется из WordDigest — ничего не остаётся «пустым». */
  var _ownRowMemo = {};
  /* аффикс по слову: ищем самый длинный суффикс/приставку из шпаргалок */
  function guessAffix(en) {
    var w = String(en || '').toLowerCase();
    if (!w) return '';
    var best = '';
    try {
      (typeof SUFFIX_SETS !== 'undefined' ? SUFFIX_SETS : []).forEach(function (set) {
        var badge = String(set.badge || '').replace(/^-+/, '-');
        var forms = (set.pairs || []).map(function (p) { return String(p.to || '').toLowerCase(); });
        var hit = forms.indexOf(w) !== -1;
        if (!hit) {
          var tail = badge.replace(/^-/, '');
          hit = tail && w.length > tail.length + 2 && w.slice(-tail.length) === tail;
        }
        if (hit && (!best || badge.length > best.length)) best = badge;
      });
      (typeof prefixes !== 'undefined' ? prefixes : []).forEach(function (p) {
        var af = String((p && (p.affix || p.id)) || '').replace(/-+$/, '');
        if (!af || af.length < 3) return;
        var ws = (p.words || []).map(function (x) { return String(x.word || '').toLowerCase(); });
        var hit = ws.indexOf(w) !== -1 || (w.slice(0, af.length) === af && w.length > af.length + 2);
        if (hit && (!best || af.length > best.length)) best = af;
      });
    } catch (e) {}
    return best;
  }
  /* часть речи по аффиксу — грубо, но честно («-tion → существительное») */
  function guessPos(en, affix) {
    var a = String(affix || '').toLowerCase();
    if (!a) return '';
    if (/tion|sion|ment|ness|ity|ance|ence|ship|hood|ism/.test(a)) return 'существительное';
    if (/ous|ful|less|able|ible|ive|al|ic/.test(a)) return 'прилагательное';
    if (/ize|ise|ify|en$/.test(a)) return 'глагол';
    if (/ly/.test(a)) return 'наречие';
    return '';
  }
  function ownRowData(w) {
    var k = normWord(w.en);
    if (_ownRowMemo[k]) return _ownRowMemo[k];
    var d = null;
    try { d = (window.WordDigest && WordDigest.get) ? WordDigest.get(w.en) : null; } catch (e) { d = null; }
    var ex0 = (d && d.examples && d.examples[0]) || null;
    var ru = w.ru || (d && d.ru) || '';
    if (!ru && d && d.secs) {
      for (var i = 0; i < d.secs.length; i++) { if (d.secs[i] && d.secs[i].ru) { ru = d.secs[i].ru; break; } }
    }
    var ipa = w.ipa || (d && d.tr) || '';
    var pos = w.pos || (d && d.pos) || '';
    var affix = w.affix || '';
    if (!affix && d && d.affix) {
      var sf = d.affix.suffix, pf = d.affix.prefix;
      affix = (sf && (sf.affix || sf.name)) || (pf && (pf.affix || pf.name)) || '';
    }
    if (!affix) affix = guessAffix(w.en);
    if (!pos) pos = guessPos(w.en, affix);
    var ex = w.ex || (ex0 && ex0.en) || '';
    var exRu = w.exRu || (ex0 && ex0.ru) || '';
    var fam = (w.family && w.family.length) ? w.family
      : (window.WordDigest && WordDigest.familyWords ? WordDigest.familyWords(w.en).slice(0, 6) : []);
    var note = w.note || (d && d.secs && d.secs[0] && d.secs[0].note) || '';
    var where = (w.cats && w.cats.length ? w.cats : [w.cat || '']).filter(function (c) { return c && c !== 'dict'; })
      .map(function (c) { return CAT_LABEL[c] || c; }).join(' · ');
    var out = { ru: ru, ipa: ipa, pos: pos, affix: affix, ex: ex, exRu: exRu, fam: fam, note: note, where: where };
    if (Object.keys(_ownRowMemo).length > 600) _ownRowMemo = {};
    _ownRowMemo[k] = out;
    return out;
  }

  /* ключ склейки: если в разделе УЖЕ есть готовая семья с таким корнем
     (happy, care, press…), свои слова помечаются внутри неё, а не рисуют
     вторую такую же карточку */
  var _famBaseCache = null, _famBaseLen = -1;
  /* «unhappily» → unhappy → happy: снимаем известные приставки и суффиксы,
     чтобы своё слово приклеилось к готовой семье, а не открыло новую карточку */
  var FAM_PRE = ['un', 're', 'dis', 'mis', 'over', 'under', 'pre', 'post', 'non', 'de', 'co',
    'in', 'im', 'il', 'ir', 'inter', 'anti', 'auto', 'semi', 'sub', 'super', 'trans', 'out'];
  var FAM_SUF = ['ness', 'lessly', 'ously', 'fully', 'ation', 'ition', 'ment', 'ship', 'hood',
    'less', 'ful', 'ous', 'ive', 'able', 'ible', 'ally', 'ity', 'tion', 'sion', 'ism', 'ist',
    'ize', 'ise', 'ing', 'est', 'ers', 'er', 'ed', 'ly', 'al', 'ic', 'ies', 'ied', 's'];
  function morphCands(w) {
    if (!w || w.length < 5) return [];
    var out = [];
    FAM_PRE.forEach(function (pre) {
      if (w.indexOf(pre) !== 0 || w.length - pre.length < 3) return;
      var rest = w.slice(pre.length);
      out.push(rest);
      FAM_SUF.forEach(function (sfx) {
        if (rest.length - sfx.length >= 3 && rest.slice(-sfx.length) === sfx) {
          var cut = rest.slice(0, rest.length - sfx.length);
          out.push(cut, cut + 'e', cut.replace(/i$/, 'y'));
        }
      });
    });
    FAM_SUF.forEach(function (sfx) {
      if (w.length - sfx.length < 3 || w.slice(-sfx.length) !== sfx) return;
      var cut = w.slice(0, w.length - sfx.length);
      out.push(cut, cut + 'e', cut.replace(/i$/, 'y'));
      FAM_PRE.forEach(function (pre) {
        if (cut.indexOf(pre) === 0 && cut.length - pre.length >= 3) out.push(cut.slice(pre.length));
      });
    });
    return out;
  }
  function famBaseKey(word, setBase, dictBase) {
    try {
      var list = famAll();
      if (!_famBaseCache || _famBaseLen !== list.length) {
        _famBaseCache = {}; 
        list.forEach(function (f) { var b = String((f && f.base) || '').toLowerCase(); if (b) _famBaseCache[b] = 1; });
        _famBaseLen = list.length;
      }
    } catch (e) { _famBaseCache = _famBaseCache || {}; }
    var w = String(word || '').toLowerCase();
    var cands = [String(setBase || '').toLowerCase(), String(dictBase || '').toLowerCase(), w]
      .concat(morphCands(w), morphCands(String(setBase || '').toLowerCase()));
    var best = '';
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      if (c && _famBaseCache[c] && c.length > best.length) best = c;
    }
    return best || w || '';
  }

  /* своё слово → карточка семьи ровно в том же виде, что встроенные:
     корень + формы с аффиксами и переводами + примеры */
  var _ownFamMemo = {};
  function ownFamObj(w) {
    /* кэш: у каждой своей карточки разбор по базе стоит дорого,
       а «🌱 Семьи» перерисовывается часто */
    var ck = [w.id || '', w.en || '', w.ru || '', w.note || '', String(_famBaseLen)].join('|');
    if (_ownFamMemo[ck]) return _ownFamMemo[ck];
    var d = null;
    try { d = (window.WordDigest && WordDigest.get) ? WordDigest.get(w.en) : null; } catch (e) { d = null; }
    var ru = w.ru || (d && d.ru) || (d && d.secs && d.secs[0] && d.secs[0].ru) || '';
    var forms = [{ word: w.en, affix: guessAffix(w.en), ru: ru }];
    var fw = (window.WordDigest && WordDigest.familyWords) ? WordDigest.familyWords(w.en) : [];
    fw.forEach(function (x) {
      forms.push({ word: x.word, ru: x.ru || '', affix: guessAffix(x.word) });
    });
    var exs = [];
    if (d && d.examples) {
      d.examples.slice(0, 2).forEach(function (e) { if (e && e.en) exs.push({ en: e.en, ru: e.ru || '' }); });
    }
    if (!ru && d && d.secs && d.secs[0] && d.secs[0].ex) exs.push({ en: d.secs[0].ex, ru: d.secs[0].exru || '' });
    /* набор из лаборатории = одна семья: у всех слов набора общий ключ,
       поэтому в «🌱 Семьи» они собираются в ОДНУ карточку, а не в шесть */
    var setBase = /^в наборе «([^»]+)»/.exec(String(w.note || ''));
    var root = famBaseKey(w.en, setBase ? setBase[1] : '', (d && d.base) || '');
    var res = { base: w.en, root: root, emoji: w.emoji || '🌱', ru: ru, tone: 'c-mint', forms: forms,
      examples: exs, ownCard: 1, mine: 1, id: w.id };
    if (Object.keys(_ownFamMemo).length > 500) _ownFamMemo = {};
    _ownFamMemo[ck] = res;
    return res;
  }
  /* своё слово в «Связках» → родная карточка связки (слово · перевод · когда
     использовать · пример), как у встроенных, только с ✏️ и ✕ */
  function ownLinkerList() {
    if (!window.Memory || !Memory.allCards) return [];
    return Memory.allCards().filter(function (c) {
      if (!c || !c.en) return false;
      var cats = (c.cats && c.cats.length) ? c.cats : [c.cat];
      return cats.indexOf('linkers') !== -1;
    }).map(function (w) {
      var d = null;
      try { d = (window.WordDigest && WordDigest.get) ? WordDigest.get(w.en) : null; } catch (e) { d = null; }
      var ru = w.ru || (d && d.ru) || (d && d.secs && d.secs[0] && d.secs[0].ru) || '';
      var note = w.note || (d && d.secs && d.secs[0] && d.secs[0].note) ||
        (d && d.linkers && d.linkers[0] && d.linkers[0].usage) || '';
      var ex = w.ex || (d && d.examples && d.examples[0] && d.examples[0].en) || '';
      var exru = w.exRu || (d && d.examples && d.examples[0] && d.examples[0].ru) || '';
      return { en: w.en, ru: ru, note: note, ex: ex, exru: exru, mine: 1, ownCard: 1, id: w.id, emoji: w.emoji || '🔗' };
    });
  }
  function ownFamilyCards() {
    if (!window.Memory || !Memory.allCards) return [];
    return Memory.allCards().filter(function (c) {
      if (!c || !c.en) return false;
      var cats = (c.cats && c.cats.length) ? c.cats : [c.cat];
      return cats.indexOf('families') !== -1;
    }).map(ownFamObj);
  }

  /* v136: одно слово семьи = одна карточка.
     Если семья уже есть в разделе (встроенная или «моя») — своё слово помечаем
     внутри неё (✏️ ✕ на форме), а не рисуем вторую такую же карточку. */
  var FAM_CAP = 24;             // сколько карточек семей рисуем за раз (первый экран — быстрее)
  var famShown = {};            // сколько уже показали по кнопке

  function ownFamilyPlan(famMain, myFam) {
    var marks = {}, extra = [], seen = {};
    var known = {};
    famMain.concat(myFam).forEach(function (f) {
      var b = String((f && f.base) || '').toLowerCase();
      if (b) known[b] = 1;
    });
    ownFamilyCards().forEach(function (o) {
      var k = String(o.root || o.base || '').toLowerCase();
      if (known[k]) {                                   // семья уже нарисована — только пометка
        (marks[k] = marks[k] || []).push({ en: o.base, id: o.id, ru: o.ru });
        return;
      }
      var tgt = seen[k];                                // вторая своя карточка той же семьи
      if (tgt) {
        tgt.ownWords.push({ en: o.base, id: o.id, ru: o.ru });
        o.forms.forEach(function (f2) {                 // добираем формы, которых не было
          var has = tgt.forms.some(function (x) { return String(x.word).toLowerCase() === String(f2.word).toLowerCase(); });
          if (!has) tgt.forms.push(f2);
        });
        if (!tgt.ru && o.ru) tgt.ru = o.ru;
        (o.examples || []).forEach(function (e2) {
          var has = tgt.examples.some(function (x) { return x.en === e2.en; });
          if (!has && tgt.examples.length < 2) tgt.examples.push(e2);
        });
        return;
      }
      o.ownWords = [{ en: o.base, id: o.id, ru: o.ru }];
      seen[k] = o; extra.push(o);
    });
    return { extra: extra, marks: marks };
  }

  function ownTableRows(sec, arr) {
    var look = secLook(sec);
    return arr.map(function (w) {
      var d = ownRowData(w);
      var act = say(w.en) +
        '<button type="button" class="addw-del addw-edit" data-own-edit="' + esc(w.id) + '" title="Изменить перевод или раздел">✏️</button>' +
        '<button type="button" class="ch-x" data-own-move="' + esc(w.id) + '" title="Убрать из этого раздела — останется в «Мои слова»">✕</button>';
      var extra = [];
      if (d.pos || d.affix) extra.push('<span class="ot-cap">что это:</span> ' + esc([d.pos, d.affix].filter(Boolean).join(' · ')));
      if (d.ex) extra.push('<span class="ot-cap">пример:</span> <i>' + esc(d.ex) + '</i>' + (d.exRu ? ' — ' + esc(d.exRu) : ''));
      if (d.fam && d.fam.length) extra.push('<span class="ot-cap">родня:</span> 🌱 ' + d.fam.map(function (f) {
        return '<b>' + esc(f.word || f) + '</b>' + (f.ru ? ' — ' + esc(f.ru) : '');
      }).join(' · '));
      if (d.note) extra.push('<span class="ot-cap">💡</span> ' + esc(d.note));
      if (d.where) extra.push('<span class="ot-cap">где:</span> ' + esc(d.where));
      var h = '<tr class="ot-main">' +
        '<td class="ot-word"><b>' + esc(w.en) + '</b>' +
          (d.ipa ? '<span class="ot-ipa">' + esc(d.ipa) + '</span>' : '') +
          '<span class="ot-tag">' + esc(look.tag) + ' · моё</span></td>' +
        '<td class="ot-ru ru">' + (d.ru ? esc(d.ru) : '<span class="ot-miss">перевода нет — впиши ✏️</span>') + '</td>' +
        '<td class="ot-pos">' + esc([d.pos, d.affix].filter(Boolean).join(' · ') || '—') + '</td>' +
        '<td class="ot-ex">' + (d.ex ? '<i>' + esc(d.ex) + '</i>' + (d.exRu ? '<span class="ot-exru">' + esc(d.exRu) + '</span>' : '') : '—') + '</td>' +
        '<td class="ot-fam">' + (d.fam && d.fam.length ? '🌱 ' + d.fam.map(function (f) {
          return '<b>' + esc(f.word || f) + '</b>' + (f.ru ? ' — ' + esc(f.ru) : '');
        }).join(' · ') : '—') + '</td>' +
        '<td class="ot-act">' + act + '</td></tr>' +
        '<tr class="ot-extra"><td colspan="6"><div class="ot-extra-in">' + extra.join('<br>') +
          '<div class="ot-act-m">' + act + '</div></div></td></tr>';
      return h;
    }).join('');
  }

  /* мои слова в разделе: свёрнуты в одну строку, чтобы форма «добавить своё
     слово» была на виду без прокрутки (просьба: сначала создание, потом список) */
  var ownStripOpen = {};
  function ownCatStrip(id) {
    if (OWN_SKIP[id] || !window.WordCat) return '';
    if (id === 'families' || id === 'linkers') return '';   // эти разделы рисуют свои слова родными карточками
    var arr = ownForCat(id);
    if (!arr.length) return '';
    /* при поиске по разделу показываем всех своих — иначе слова за порцией
       полосы поиск не находит */
    var shown = (ownExpanded[id] || state.secQ) ? arr : arr.slice(0, OWN_SHOW);
    return '<details class="own-strip-box"' + (ownStripOpen[id] ? ' open' : '') + ' data-own-strip="' + esc(id) + '">' +
      '<summary class="own-strip-sum"><span class="own-strip-t">➕ Мои слова в этом разделе</span>' +
      '<span class="own-strip-n">' + arr.length + '</span>' +
      '<span class="own-strip-i">открыть</span></summary>' +
      '<div class="own-strip" data-no-wsr="1">' +
      sectionHead('➕', 'Мои слова в этом разделе', arr.length) +
      '<div class="own-table-wrap"><table class="own-table">' +
        '<thead><tr><th>слово</th><th>перевод</th><th>что это</th><th>пример</th><th>родня</th><th></th></tr></thead>' +
        '<tbody>' + ownTableRows(id, shown) + '</tbody></table></div>' +
      (arr.length > OWN_SHOW && !ownExpanded[id] && !state.secQ
        ? '<button type="button" class="my-more" data-own-more="' + esc(id) + '">＋ ещё ' +
          Math.min(OWN_SHOW, arr.length - OWN_SHOW) + ' своих · показано ' + OWN_SHOW + ' из ' + arr.length + '</button>'
        : '') +
      '</div></details>';
  }

  function renderSection(id) {
    var html = renderSectionRaw(id);
    var strip = ownCatStrip(id);
    return strip ? (strip + html) : html;
  }

  /* данные приставок грузятся отдельным лоадером (prefixes.js) — кэш только когда они уже есть */
  function prefixesDataReady() {
    return typeof wordRoots !== 'undefined' && typeof prefixes !== 'undefined'
      && typeof essayLinkers !== 'undefined' && typeof usefulLinkers !== 'undefined';
  }

  /* ── 🌱 Семьи: шпаргалки + цепочки слов из приставок и корней ──── */
  var _famAll = null;
  function famAll() {
    if (_famAll && prefixesDataReady()) return _famAll;
    var out = (typeof WORD_FAMILIES !== 'undefined' ? WORD_FAMILIES.slice() : []);
    var seen = {};
    out.forEach(function (f) { seen[normWord(f.base)] = 1; });
    function addChain(base, emoji, ru, note, forms, src) {
      var k = normWord(String(base).replace(/-+$/, ''));
      if (!k || seen[k] || !forms || !forms.length) return;
      seen[k] = 1;
      out.push({ base: String(base).replace(/-+$/, '') + (/[-]$/.test(base) ? '' : ''), emoji: emoji || '🌱',
        ru: ru || '', tone: 'c-mint', forms: forms, note: note || '', source: src || '' });
    }
    try {
      (typeof wordRoots !== 'undefined' ? wordRoots : []).forEach(function (r) {
        addChain(r.root, r.emoji, r.meaning, r.note, (r.words || []).map(function (w) {
          return { word: w.word, affix: w.pre || '', ru: w.trans || '', ex: w.ex || '', exru: w.exRu || '' };
        }), 'корень');
      });
      (typeof wordBuilderKit !== 'undefined' ? wordBuilderKit : []).forEach(function (g) {
        addChain(g.base, g.emoji, g.ru, '', (g.forms || []).map(function (f) {
          return { word: f.word, affix: f.affix || '', ru: f.meaning || '' };
        }), 'сборка');
      });
      (typeof prefixes !== 'undefined' ? prefixes : []).forEach(function (p) {
        if (!p || !p.words || !p.words.length) return;
        addChain(String(p.affix || p.id || '').replace(/-+$/, ''), p.emoji,
          p.meaning || p.explanation || '', p.assoc || '', p.words.map(function (w) {
            return { word: w.word, affix: p.affix || '', ru: w.trans || '', ex: w.ex || '', exru: w.exRu || '' };
          }), p.type === 'suffix' ? 'суффикс' : 'приставка');
      });
    } catch (e) {}
    if (prefixesDataReady()) _famAll = out;
    return out;
  }

  /* ── 🔗 Связки: шпаргалки + связки из вкладки приставок ────────── */
  var _linkAll = null;
  function linkerAll() {
    if (_linkAll && prefixesDataReady()) return _linkAll;
    var seen = {}, groups = [];
    function pushGroup(fn, emoji, items) {
      var arr = [];
      (items || []).forEach(function (it) {
        var en = it && (it.en || it.word);
        var k = normWord(en);
        if (!k || seen[k]) return;
        seen[k] = 1;
        arr.push({ en: en, ru: it.ru || '', note: it.usage || it.note || '',
          ex: (it.example && it.example.en) ? String(it.example.en).replace(/<[^>]+>/g, '') : (it.ex || ''),
          exru: (it.example && it.example.ru) ? it.example.ru : (it.exru || '') });
      });
      if (arr.length) groups.push({ fn: fn, emoji: emoji, items: arr });
    }
    try {
      (typeof LINKERS !== 'undefined' ? LINKERS : []).forEach(function (g) { pushGroup(g.fn, g.emoji, g.items); });
      pushGroup('Ещё связки для письма', '📝', typeof essayLinkers !== 'undefined' ? essayLinkers : []);
      pushGroup('Связки для речи', '💬', typeof usefulLinkers !== 'undefined' ? usefulLinkers : []);
      pushGroup('Вводные слова', '🍀', typeof discourseMarkers !== 'undefined' ? discourseMarkers : []);
    } catch (e) {}
    if (prefixesDataReady()) _linkAll = groups;
    return groups;
  }

  function sectionHead(emoji, title, n, extra) {
    var hasN = n !== '' && n !== null && n !== undefined;
    return '<h3 class="t-group-title">' + emoji + ' ' + title +
      (hasN ? ' <span class="count">' + n + '</span>' : '') +
      (extra ? ' <span class="ch-head-note">' + extra + '</span>' : '') + '</h3>';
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

  function renderSectionRaw(id) {
    if (id === 'mine') return '<div id="chMine" class="ch-mine-wrap"></div>';
    if (id === 'dict') return '<div id="chDict" class="ch-dict-wrap"></div>';
    if (id === 'affixes') return myCardBar('affixes') + '<div id="chAffixes" class="ch-aff-wrap"></div>';
    if (id === 'phrases') return myCardBar('phrases') + '<div id="chPhrases" class="ch-mine-wrap"></div>';
    if (id === 'quiz') {
      return sectionHead('🎯', 'Проверка знаний', countsAll())
        + '<div class="t-note">🎯 <b>Тесты переехали в общий раздел «🎯 Проверка»</b> — там проверка ' +
        'по всему приложению: словарь, шпаргалки, связки, приставки и корни, ложные друзья, ' +
        'русские ловушки, грамматика и ваши слова. С фильтрами по тематике и сортировкой.</div>'
        + '<div class="filters ch-filters">'
        + '<button type="button" class="filter-btn" data-check-go="quiz">🧩 Открыть проверку</button>'
        + '<button type="button" class="filter-btn" data-check-go="dictation">✍️ Открыть диктант</button>'
        + '</div>';
    }
    if (id === 'core' && typeof CORE_WORDS !== 'undefined') {
      var bands = (typeof CORE_BANDS !== 'undefined' && CORE_BANDS.length) ? CORE_BANDS
        : [{ n: 1, emoji: '⭐', title: 'Ядро', note: '' }];
      var myCore = myAll('core');
      var html = sectionHead('⭐', 'Частотное ядро — 1000 слов', CORE_WORDS.length + myCore.length) +
        '<div class="ch-whereto">📍 Это <b>часть словаря</b>: те же слова лежат в «📖 Все слова» вместе с остальными. ' +
        'Ищешь одно конкретное слово — 🔍 поиск сверху или 📖 Все слова.</div>' +
        '<div class="t-note">⭐ <b>Сначала — эти 1000 слов, а не случайные из списка.</b> ' +
        'Пять групп по 200: от служебных (<b>the, be, of</b>) до абстракций (<b>knowledge, experience, freedom</b>). ' +
        'Ядро покрывает примерно 80% бытовой речи — остальное добирается темами ниже.</div>' +
        myCardBar('core');
      if (myCore.length) {
        html += '<details class="ch-core-band my-band" open><summary><span class="ch-core-title">✨ Мои слова</span>' +
          '<span class="ch-core-count">' + myCore.length + '</span></summary>' +
          '<div class="ch-words">' + myCore.map(function (w) { return myWordChip(w); }).join('') + '</div></details>';
      }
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
      var topicsAll = TOPIC_SETS.concat(myAll('topics'));
      var totalT = topicsAll.reduce(function (n, t) { return n + t.items.length; }, 0);
      var h = sectionHead('🗂', 'Темы словаря', totalT) +
        '<div class="t-note">🗂 <b>Лексика по темам:</b> дом, еда, город, здоровье, техника. ' +
        'Тема даёт готовый набор для разговора: выучил 20 слов — можешь говорить на тему. ' +
        'Нажми 🔊 у слова, чтобы услышать произношение.</div>';
      h += myCardBar('topics');
      topicsAll.forEach(function (t) {
        h += '<div class="ch-topic' + (t.mine ? ' my-card' : '') + '">' +
          '<div class="ch-topic-head"><span class="ch-topic-title">' + t.emoji + ' ' + esc(t.title) + '</span>' +
          (t.mine ? myDelChip('topics', t.id) : '') +
          '<span class="ch-core-count">' + t.items.length + ' слов</span></div>' +
          '<div class="ch-words">' + t.items.map(wordChip).join('') + '</div>' +
          '</div>';
      });
      return h;
    }
    if (id === 'aux') {
      var auxAll = AUX_CHEATS.concat(myAll('aux').map(function (a) { return Object.assign({ group: 'present' }, a); }));
      var present = auxAll.filter(function (a) { return a.group !== 'past'; });
      var past = auxAll.filter(function (a) { return a.group === 'past'; });
      return myCardBar('aux') + sectionHead('🧩', 'Вспомогательные глаголы', auxAll.length) +
        '<div class="t-note">🟢 <b>Настоящее:</b> am · is · are · do · does · have · has &nbsp;·&nbsp; 🔵 <b>Прошедшее:</b> was · were · did · had. В каждом примере нужный глагол выделен.</div>' +
        '<div class="ch-grid">' + present.map(auxCard).join('') + past.map(auxCard).join('') + '</div>';
    }
    if (id === 'hubs') {
      var myHubs = myAll('hubs');
      var myHubKeys = {};
      myHubs.forEach(function (m) { myHubKeys[normWord(m.title_en || m.title)] = 1; });
      /* свои — ПЕРВЫМИ и без дублей со встроенными: иначе новая карточка
         тонет в конце длинного списка, и кажется, что её «не добавилось» */
      var hubs = myHubs.concat(hubList().filter(function (h) { return !myHubKeys[normWord(h.title_en || h.id)]; }));
      return myCardBar('hubs') + sectionHead('🎁', 'Сочетания слов', hubs.length) +
        '<div class="t-note">🔗 <b>Глагол + слово</b> — так английский запоминается быстрее: одно ядро и 6 готовых фраз. Нажми 🔊, чтобы услышать.</div>' +
        '<div class="ch-grid">' + hubs.map(hubCard).join('') + '</div>';
    }
    if (id === 'phrasal') {
      var pvAll = PHRASAL_NOTE.concat(myAll('phrasal'));
      var total = pvAll.reduce(function (s, g) { return s + g.items.length; }, 0);
      return myCardBar('phrasal') + sectionHead('📓', 'Фразовые глаголы из тетради', total) +
        '<div class="t-note">📓 <b>Тетрадь, страница 1–2.</b> Глагол + частица меняет смысл целиком: bring up — воспитывать, buy up — скупать. У каждого — перевод и живой пример.</div>' +
        '<div class="ch-grid">' + pvAll.map(phrasalCard).join('') + '</div>';
    }
    if (id === 'families') {
      var famAllList = famAll();
      var famMain = famAllList.filter(function (f) { return f.source !== 'приставка' && f.source !== 'суффикс'; });
      var famAffix = famAllList.filter(function (f) { return f.source === 'приставка' || f.source === 'суффикс'; });
      var myFam = myAll('families');
      var plan = ownFamilyPlan(famMain, myFam);          // v136: без дублей семей
      var withMarks = function (f) {
        var m = plan.marks[String((f && f.base) || '').toLowerCase()];
        if (!m) return f;
        var forms = (f.forms || []).slice();
        m.forEach(function (o) {                       // своё слово может не входить в формы встроенной семьи
          var has = forms.some(function (x) { return String(x.word).toLowerCase() === String(o.en).toLowerCase(); });
          if (!has) forms.unshift({ word: o.en, affix: guessAffix(o.en), ru: o.ru || '' });
        });
        return Object.assign({}, f, { ownWords: m, forms: forms });
      };
      var markOf = function (f) {
        return plan.marks[String((f && (f.base || f.en)) || '').toLowerCase()];
      };
      var famCards = plan.extra.concat(famMain.map(withMarks), myFam.map(withMarks));
      famCards.forEach(function (f) { if (markOf(f)) f.mineMarked = 1; });
      famCards.sort(function (a, b) {                    // семьи с моими словами — первыми
        var an = (a.ownWords || a.mineMarked) ? 1 : 0, bn = (b.ownWords || b.mineMarked) ? 1 : 0;
        return bn - an;
      });
      /* v137: рисуем порциями. НО: при активном поиске по разделу — всё (иначе
         поиск не находит карточки за порцией), а свои карточки — всегда в DOM:
         раньше своя карточка семьи была в конце списка за порцией и поиск по
         разделу её «не видел» вовсе */
      var cap = (famShown['families'] === 'all' || state.secQ) ? famCards.length : (famShown['families'] || FAM_CAP);
      var capCards = famCards.slice(0, cap);
      if (capCards.length < famCards.length) {
        var ownFamSet = {};
        plan.extra.concat(myFam).forEach(function (f) { ownFamSet[f] = 1; });
        famCards.forEach(function (f) {
          if (ownFamSet[f] && capCards.indexOf(f) === -1) capCards.push(f);
        });
      }
      var htmlF = sectionHead('🌱', 'Семьи слов и цепочки', famAffix.length + famCards.length) +
        '<div class="t-note">🌱 <b>Одно ядро — вся семья:</b> press → impress, compress, pressure; port → export, import, portable. ' +
        'Здесь <b>всё вместе и без дублей</b>: семьи из шпаргалок + цепочки слов из латинских корней. ' +
        'Цепочки приставок и суффиксов — в блоке ниже (они же разобраны в 🧬 «Приставки и корни»).</div>' +
        myCardBar('families') +
        '<div class="ch-grid">' + capCards.map(familyCard).join('') + '</div>' +
        (famCards.length > capCards.length
          ? '<button type="button" class="my-more" data-fam-more="1">＋ показать ещё ' +
              Math.min(FAM_CAP, famCards.length - capCards.length) + ' семей · показано ' + capCards.length + ' из ' + famCards.length + '</button>'
          : '');
      if (famAffix.length) {
        htmlF += '<details class="ch-core-band"><summary><span class="ch-core-title">🧬 Цепочки приставок и суффиксов</span>' +
          '<span class="ch-core-count">' + famAffix.length + '</span></summary>' +
          '<div class="ch-grid">' + famAffix.map(familyCard).join('') + '</div></details>';
      }
      return htmlF;
    }
    if (id === 'suffix') {
      var sufAll = SUFFIX_SETS.concat(myAll('suffix'));
      var totalS = sufAll.reduce(function (n, x) { return n + ((x.pairs || []).length); }, 0);
      return sectionHead('🏷️', 'Словообразование', totalS) +
        '<div class="t-note">🏷️ <b>Один суффикс — другая часть речи:</b> -ness и -ity дают существительное от прилагательного, -tion и -ment — от глагола. Внутри карточки видно, из чего выросло слово.</div>' +
        myCardBar('suffix') +
        '<div class="ch-grid">' + sufAll.map(suffixCard).join('') + '</div>';
    }
    if (id === 'lab') {
      return '<div class="ch-lab-wrap">' + labHtml() + '</div>';
    }
    if (id === 'synonyms') {
      var synAll = SYNONYM_SETS.concat(myAll('synonyms'));
      var totalSyn = synAll.reduce(function (n, x) { return n + ((x.items || []).length); }, 0);
      return sectionHead('🔁', 'Синонимы', totalSyn) +
        '<div class="t-note">🔁 <b>Одно слово — четыре оттенка.</b> У каждого синонима теперь свой пример: видно, когда какое слово уместно. Нажми на строку, чтобы услышать.</div>' +
        myCardBar('synonyms') +
        '<div class="ch-grid">' + synAll.map(synonymCard).join('') + '</div>';
    }
    if (id === 'false' && typeof FALSE_FRIENDS !== 'undefined') {
      var ffAll = FALSE_FRIENDS.concat(myAll('false'));
      return sectionHead('⚠️', 'Ложные друзья переводчика', ffAll.length) +
        '<div class="t-note">⚠️ <b>Слово похоже на русское, но значит другое.</b> magazine — это журнал, а не магазин; accurate — точный, а не аккуратный. Ошибаются все — запоминай парами.</div>' +
        myCardBar('false') +
        '<div class="ch-grid">' + ffAll.map(falseCard).join('') + '</div>';
    }
    if (id === 'life' && typeof LIFEHACKS !== 'undefined') {
      var lifeAll = LIFEHACKS.concat(myAll('life').map(function (x) { return Object.assign({ tag: x.tag || '✨ Мои' }, x); }));
      var tags = [];
      lifeAll.forEach(function (h) { if (tags.indexOf(h.tag) === -1) tags.push(h.tag); });
      var html = myCardBar('life') + sectionHead('🧠', 'Лайфхаки', lifeAll.length) +
        '<div class="t-note">🧠 <b>Правила, которые экономят месяцы:</b> как звучат окончания, где живёт -s в вопросе, чем make отличается от do, как учить слова, чтобы они не забывались.</div>';
      tags.forEach(function (tag) {
        var list = lifeAll.filter(function (h) { return h.tag === tag; });
        html += '<div class="ch-life-group"><div class="ch-life-cap">' + esc(tag) + ' · ' + list.length + '</div>' +
          '<div class="ch-grid">' + list.map(hackCard).join('') + '</div></div>';
      });
      return html;
    }
    if (id === 'linkers') {
      var LK = linkerAll();
      var ownLAll = ownLinkerList();                     // v136: без дублей связок
      var ownLinkMap = {};
      ownLAll.forEach(function (o) { ownLinkMap[String(o.en || '').trim().toLowerCase()] = o.id; });
      var totalL = LK.reduce(function (n, g) { return n + g.items.length; }, 0);
      var htmlL = sectionHead('🔗', 'Связки для письма и речи', totalL) +
        '<div class="t-note">🔗 <b>Одна мысль — разные связки.</b> Эссе: moreover, therefore, whereas. Речь: also, so, but. ' +
        'Сюда же <b>добавлены связки из вкладки «Приставки»</b> (эссе, речь, вводные слова) — те, которых тут не было.</div>';
      LK.forEach(function (g) {
        htmlL += '<div class="ch-life-group"><div class="ch-life-cap">' + g.emoji + ' ' + esc(g.fn) + ' · ' + g.items.length + '</div>' +
          '<div class="ch-grid">' + g.items.map(function (l) {
            var k = String(l.en || '').trim().toLowerCase();
            return linkerCard(ownLinkMap[k] ? Object.assign({}, l, { ownMark: ownLinkMap[k] }) : l, g.fn, g.emoji);
          }).join('') + '</div></div>';
      });
      var ownL = ownLAll.filter(function (o) {
        var k = String(o.en || '').trim().toLowerCase();
        var dup = LK.some(function (g) {
          return (g.items || []).some(function (x) { return String(x.en || '').trim().toLowerCase() === k; });
        });
        return !dup;
      });
      if (ownL.length) {
        htmlL += '<div class="ch-life-group"><div class="ch-life-cap">➕ Мои связки · ' + ownL.length + '</div>' +
          '<div class="ch-grid">' + ownL.map(function (l) { return linkerCard(l, 'моя связка', l.emoji); }).join('') + '</div></div>';
      }
      var myL = myAll('linkers');
      if (myL.length) {
        htmlL += '<div class="ch-life-group"><div class="ch-life-cap">✍️ Мои связки · ' + myL.length + '</div>' +
          '<div class="ch-grid">' + myL.map(function (l) { return linkerCard(l, l.fn || 'моя связка', l.emoji || '✍️'); }).join('') + '</div></div>';
      }
      return myCardBar('linkers') + htmlL;
    }
    if (id === 'adjprep' && typeof ADJ_PREP !== 'undefined') {
      var totalA = ADJ_PREP.reduce(function (n, g) { return n + g.items.length; }, 0);
      return sectionHead('🧲', 'Предлог после прилагательного', totalA) +
        '<div class="t-note">🧲 <b>У каждого прилагательного свой предлог:</b> afraid <b>of</b>, good <b>at</b>, interested <b>in</b>, married <b>to</b>, angry <b>with</b>. По-русски предлог один — по-английски свой. Учи парами: цепочка «прилагательное + предлог + пример».</div>' +
        myCardBar('adjprep') +
        '<div class="ch-grid">' + ADJ_PREP.concat(myAll('adjprep').map(function (x) {
          return { prep: x.prep || 'мои', emoji: x.emoji || '🧲', tone: 'c-lav', ru: x.ru || '',
            items: [{ adj: x.adj, ru: x.ru || '', ex: x.ex || '', exru: x.exru || '', mine: x.mine, id: x.id }] };
        })).map(adjPrepCard).join('') + '</div>';
    }
    if (id === 'grammar' && typeof GRAMMAR_THEMES !== 'undefined') {
      var gThemes = GRAMMAR_THEMES || [];
      var gTotal = gThemes.reduce(function (s, t) { return s + (t.rules || []).length; }, 0);
      var myGram = myAll('grammar');
      var htmlG = sectionHead('🧭', 'Грамматика A2–B1', gTotal + myGram.length) +
        '<div class="t-note">🧭 <b>60 правил в 9 темах — от шести времён до пассива и косвенной речи.</b> ' +
        'Формула подсвечена, под ней — когда употребляем и пример с озвучкой 🔊; ниже — мини-подсказки: отрицание, вопрос или типичная ошибка.</div>' +
        myCardBar('grammar');
      if (myGram.length) {
        htmlG += '<details class="ch-core-band my-band" open><summary><span class="ch-core-title">➕ Мои правила</span>' +
          '<span class="ch-core-count">' + myGram.length + '</span></summary>' +
          '<div class="ch-band-list">' + myGram.map(function (r) { return grammarCard(Object.assign({}, r, { mine: true }), 'c-cream'); }).join('') + '</div></details>';
      }
      gThemes.forEach(function (t, ti) {
        htmlG += '<details class="ch-core-band gram-band"' + (ti === 0 ? ' open' : '') + '>' +
          '<summary><span class="ch-core-title">' + (t.emoji || '🧭') + ' ' + esc(t.title_ru) + '</span>' +
          '<span class="ch-core-count">' + (t.rules || []).length + ' правил</span></summary>' +
          '<div class="ch-core-note">' + esc(t.title_en) + (t.sub ? ' · ' + esc(t.sub) : '') + '</div>' +
          (t.hint ? '<div class="t-note gram-hint">💡 ' + esc(t.hint) + '</div>' : '') +
          '<div class="ch-band-list">' + (t.rules || []).map(function (r) { return grammarCard(r, t.tone); }).join('') + '</div>' +
          '</details>';
      });
      return htmlG;
    }
    if (id === 'traps' && typeof RU_TRAPS !== 'undefined') {
      var trAll = RU_TRAPS.concat(myAll('traps'));
      return sectionHead('🇷🇺', 'Русские ловушки', trAll.length) +
        '<div class="t-note">🇷🇺 <b>Так говорят по-русски, но не по-английски.</b> Слева — как получается «с русского», справа — как правильно, снизу — почему. Именно эти фразы слышны сразу.</div>' +
        myCardBar('traps') +
        '<div class="ch-grid">' + trAll.map(trapCard).join('') + '</div>';
    }
    return '';
  }

  var SECTIONS = [
    { id: 'core', emoji: '⭐', title: 'Ядро: 1000 частых' },
    { id: 'topics', emoji: '🗂', title: 'Темы словаря' },
    { id: 'aux', emoji: '🧩', title: 'Вспомогательные' },
    { id: 'hubs', emoji: '🎁', title: 'Сочетания' },
    { id: 'phrasal', emoji: '📓', title: 'Фразовые' },
    { id: 'families', emoji: '🌱', title: 'Семьи слов' },
    { id: 'suffix', emoji: '🏷️', title: 'Словообразование' },
    { id: 'affixes', emoji: '🧬', title: 'Приставки и корни' },
    { id: 'synonyms', emoji: '🔁', title: 'Синонимы' },
    { id: 'false', emoji: '⚠️', title: 'Ложные друзья' },
    { id: 'life', emoji: '🧠', title: 'Лайфхаки' },
    { id: 'adjprep', emoji: '🧲', title: 'Предлог + прил.' },
    { id: 'linkers', emoji: '🔗', title: 'Связки' },
    { id: 'traps', emoji: '🇷🇺', title: 'Русские ловушки' },
    { id: 'grammar', emoji: '🧭', title: 'Грамматика A2–B1' },
    /* полка «мои инструменты» — всегда в конце, чтобы не искать */
    { id: 'dict', emoji: '📖', title: 'Все слова' },
    { id: 'mine', emoji: '➕', title: 'Мои слова' },
    { id: 'phrases', emoji: '💬', title: 'Фразы' },
    { id: 'quiz', emoji: '🧩', title: 'Квизы и диктант' },
    { id: 'lab', emoji: '🧪', title: 'Лаборатория слова' }
  ];

  function toolbar() {
    var html = '<div class="ch-hero">' +
      '<div class="ch-hero-emoji">📌</div>' +
      '<div class="ch-hero-txt"><h2>Шпаргалки</h2>' +
      '<p>Короткие таблицы с переводом на русский: кто с кем дружит, что за чем идёт и что это значит. Всё в карточках, с озвучкой и ☆.</p></div></div>';
    if (state.view !== 'train' && state.section !== 'lab') {
      /* 🧪 лаборатория — главный инструмент раздела, вход в один клик */
      html += '<button type="button" class="ch-lab-entry" data-ch-goto="lab">' +
        '<span style="font-size:1.35rem;">🧪</span>' +
        '<span>Лаборатория слова' +
        '<small>впиши слово → увидишь семью, приставки, суффиксы и куда всё ляжет → «Добавить»</small></span></button>';
    }
    if (state.view !== 'train') {
      html += '<div class="ch-searchbar ch-searchbar-top">' +
        '<span class="ch-search-ico" aria-hidden="true">🔍</span>' +
        '<input type="text" id="chSearch" class="ch-search" autocomplete="off" spellcheck="false" ' +
          'placeholder="Найти по шпаргалкам: press, давление, -ness, magazine, worry about…" ' +
          'aria-label="Поиск по шпаргалкам" title="Ищет сразу по всем разделам: набери слово и попадёшь туда, где оно есть" value="' + esc(state.q || '') + '">' +
        '<button type="button" class="ch-search-clear" data-ch-qclear="1" title="Очистить" aria-label="Очистить поиск"' +
          (state.q ? '' : ' hidden') + '>✕</button>' +
        '<span class="ch-search-info" id="chSearchInfo"></span>' +
        '</div>' +
        '<div id="chResults" class="ch-results" hidden></div>';
      // подсказка о поиске живёт в title поля, а не отдельной строкой (не занимает место)
      html += '<details class="ch-shelf" data-shelf="words"' + (shelfOpen('words') ? ' open' : '') + '>' +
        '<summary><span class="ch-shelf-t">Слова и лексика</span>' + shelfHint('words') + '</summary>';
      html += '<div class="filters ch-filters">';
      html += '<button type="button" class="filter-btn ' + (state.section === 'all' ? 'active' : '') + '" data-ch-sec="all">📚 Все</button>';
      SECTIONS.forEach(function (s) {
        if (['dict', 'mine', 'lab', 'quiz'].indexOf(s.id) !== -1) return;
        html += '<button type="button" class="filter-btn ' + (state.section === s.id ? 'active' : '') + '" data-ch-sec="' + s.id + '">' + s.emoji + ' ' + s.title + '</button>';
      });
      html += '</div>';
      html += '</details>';
      html += '<details class="ch-shelf" data-shelf="tools"' + (shelfOpen('tools') ? ' open' : '') + '>' +
        '<summary><span class="ch-shelf-t">Мои инструменты</span>' + shelfHint('tools') + '</summary>';
      html += '<div class="filters ch-filters">';
      ['dict', 'mine'].forEach(function (id) {
        var sec = SECTIONS.filter(function (x) { return x.id === id; })[0];
        if (!sec) return;
        html += '<button type="button" class="filter-btn' + (state.section === sec.id ? ' active' : '') + '" data-ch-sec="' + sec.id + '">' +
          sec.emoji + ' ' + sec.title + '</button>';
      });
      html += '</div>';
      html += '</details>';
      html += '<details class="ch-shelf" data-shelf="practice"' + (shelfOpen('practice') ? ' open' : '') + '>' +
        '<summary><span class="ch-shelf-t">Тренажёры и разборы</span>' + shelfHint('practice') + '</summary>';
      html += '<div class="filters ch-filters ch-goto-row">' +
        '<button type="button" class="filter-btn" data-ch-goto="trainer">🎯 Тренажёр аффиксов</button>' +
        '<button type="button" class="filter-btn" data-ch-goto="flipcards">🎴 Карточки</button>' +
        '<button type="button" class="filter-btn" data-check-go="quiz">🧩 Проверка знаний</button>' +
        '<button type="button" class="filter-btn" data-check-go="dictation">✍️ Диктант</button>' +
        '<button type="button" class="filter-btn" data-ch-goto="lab">🧪 Лаборатория слова</button>' +
        '</div></details>';
      html += '<div class="ch-toolbar-mini">' +
        '<button type="button" class="ch-mini-btn" data-shelf-all="open">▾ Развернуть всё</button>' +
        '<button type="button" class="ch-mini-btn" data-shelf-all="close">▸ Свернуть всё</button>' +
        '<button type="button" class="ch-mini-btn" data-notes-all="open">ℹ️ Показать пояснения</button>' +
        '<button type="button" class="ch-mini-btn" data-notes-all="close">ℹ️ Скрыть пояснения</button>' +
        '<button type="button" class="ch-mini-btn" data-check-here="1">🎯 Проверить эту тему</button>' +
        '</div>';
    }
    // сколько слов из открытого раздела уже ушло в повторение (не дублируем их в «Мои слова»)
    if (state.view !== 'train' && state.section !== 'mine') {
      html += '<div class="ch-sec-srs" id="chSecSrs" data-sec="' + esc(state.section || 'all') + '" hidden></div>';
    }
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

  /* ── сворачивание: полки навигации и пояснения ─────────────────── */
  var SHELF_KEY = 'enCheatsShelves:v1', NOTE_KEY = 'enCheatsNotes:v1';
  function shelfState() {
    try { return JSON.parse(localStorage.getItem(SHELF_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function shelfOpen(id) {
    var st = shelfState();
    if (typeof st[id] === 'boolean') return st[id];
    return id !== 'tools';                 // по умолчанию «Мои инструменты» свёрнуты
  }
  function setShelf(id, val) {
    var st = shelfState(); st[id] = val;
    try { localStorage.setItem(SHELF_KEY, JSON.stringify(st)); } catch (e) {}
  }
  function shelfHint(id) {
    var st = shelfState();
    if (typeof st[id] === 'boolean') return st[id] ? '' : ' <span class="ch-shelf-i">развернуть</span>';
    return id !== 'tools' ? '' : ' <span class="ch-shelf-i">свёрнуто</span>';
  }
  function notesOpen() {
    try { return localStorage.getItem(NOTE_KEY) === '1'; } catch (e) { return false; }   // по умолчанию свёрнуто
  }
  function setNotes(open) { try { localStorage.setItem(NOTE_KEY, open ? '1' : '0'); } catch (e) {} }

  /* пояснения превращаем в сворачиваемые блоки: читать — по желанию */
  function wrapNotes(root) {
    var open = notesOpen();
    root.querySelectorAll('.t-note').forEach(function (n) {
      if (n.getAttribute('data-wrapped') === '1') return;
      var d = document.createElement('details');
      d.className = 'ch-note';
      d.open = open;
      var sm = document.createElement('summary');
      sm.innerHTML = 'ℹ️ Пояснение';
      var body = document.createElement('div');
      body.className = 'ch-note-body';
      body.innerHTML = n.innerHTML;
      d.appendChild(sm); d.appendChild(body);
      n.setAttribute('data-wrapped', '1');
      n.innerHTML = '';
      n.appendChild(d);
    });
  }

  /* ── по 10 карточек за раз: «＋ ещё 10» вместо простыни ─────────── */
  var PAGE_STEP = 10;
  var pageShown = {};
  function pagingKey() { return state.section + '|' + (state.q || ''); }
  /* ── v143: поиск ВНУТРИ раздела ───────────────────────────────────
     Пишешь слово — все неподходящие карточки сворачиваются, остаётся
     найденное. Ничего не грузим и не перерисовываем: только показ/скрытие. */
  function secFilterHtml() {
    /* в лаборатории поля «поиск по разделу» нет: там своё поле ввода слова —
       прежнее поле только сбивало с толку и всегда отвечало «ничего не нашлось» */
    if (state.section === 'lab') return '';
    var q = String(state.secQ || '');
    return '<div class="ch-secfilter">' +
      '<span class="ch-secfilter-ico" aria-hidden="true">🔎</span>' +
      '<input type="text" id="chSecFilter" class="ch-secfilter-in" autocomplete="off" spellcheck="false" ' +
        'placeholder="искать здесь: слово, перевод, -ness, re-…" aria-label="Поиск по этому разделу" value="' + esc(q) + '">' +
      '<button type="button" class="ch-secfilter-x" data-secfilter-clear="1" aria-label="Показать все карточки"' + (q ? '' : ' hidden') + '>✕</button>' +
      '<span class="ch-secfilter-info" id="chSecFilterInfo"></span>' +
      '</div>';
  }
  function secFilterCards() {
    var body = root && root.querySelector('#chSectionBody');
    if (!body) return [];
    var out = [];
    body.querySelectorAll('.ch-grid > *, .ch-band-list > *, details.ch-core-band .ch-card, .aff-card, .ch-mine-list > *, .ch-topic, .my-card, details.ch-core-band .ch-word, .own-table tbody tr').forEach(function (c) {
      if (c.classList.contains('my-add') || c.tagName === 'BUTTON') return;
      out.push(c);
    });
    return out;
  }
  function applySecFilter() {
    if (!root) return;
    var body = root.querySelector('#chSectionBody');
    if (!body) return;
    var q = normEn(state.secQ || '');
    var cards = secFilterCards();
    var info = body.querySelector('#chSecFilterInfo');
    var x = body.querySelector('[data-secfilter-clear]');
    if (x) x.hidden = !q;
    if (!q) {
      cards.forEach(function (c) { c.classList.remove('ch-sec-hide'); });
      if (info) { info.textContent = ''; info.classList.remove('none'); }
      try { applyPaging(); } catch (e) {}
      return;
    }
    var shown = 0;
    cards.forEach(function (c) {
      var hit = normEn(c.textContent).indexOf(q) !== -1;
      c.classList.toggle('ch-sec-hide', !hit);
      c.classList.remove('ch-page-hidden');
      if (hit) shown++;
    });
    /* если совпало внутри свёрнутого блока — раскрываем его */
    body.querySelectorAll('details').forEach(function (d) {
      if (d.classList.contains('ch-secfilter-wrap')) return;
      var any = d.querySelector('.ch-grid > *:not(.ch-sec-hide), .ch-band-list > *:not(.ch-sec-hide), .ch-card:not(.ch-sec-hide), .aff-card:not(.ch-sec-hide), .ch-mine-list > *:not(.ch-sec-hide), .ch-topic:not(.ch-sec-hide), .my-card:not(.ch-sec-hide), .ch-core-band .ch-word:not(.ch-sec-hide), .own-table tbody tr:not(.ch-sec-hide)');
      if (any) d.open = true;
    });
    if (info) {
      info.textContent = shown ? 'найдено ' + shown + ' из ' + cards.length : 'ничего не нашлось';
      info.classList.toggle('none', false);
    }
    /* листалку «＋ ещё» при поиске убираем */
    root.querySelectorAll('.ch-page-more').forEach(function (b) { b.remove(); });
  }
  function bindSecFilter() {
    if (!root) return;
    var inp = root.querySelector('#chSecFilter');
    if (!inp) return;
    var tmr = null;
    inp.addEventListener('input', function () {
      state.secQ = inp.value;
      if (tmr) clearTimeout(tmr);
      tmr = setTimeout(function () {
        applySecFilter();
        /* поиск не находит то, чего нет в DOM: «Семьи» и полосы своих слов
           рендерятся порциями. При непустом запросе раскрываем порции один раз
           и перерисовываем раздел, возвращая фокус в поле поиска */
        if (!String(state.secQ || '').trim() || !root) return;
        var famMore = root.querySelector('[data-fam-more]');
        var ownMores = root.querySelectorAll('[data-own-more]');
        if (!famMore && !ownMores.length) return;
        if (famMore) famShown['families'] = 'all';
        ownMores.forEach(function (b) { ownExpanded[b.getAttribute('data-own-more')] = 1; });
        render();
        var inp2 = root.querySelector('#chSecFilter');
        if (inp2) {
          inp2.focus();
          try { inp2.setSelectionRange(inp2.value.length, inp2.value.length); } catch (e) {}
        }
        applySecFilter();
      }, 120);
    });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { inp.value = ''; state.secQ = ''; applySecFilter(); inp.blur(); }
    });
    var x = root.querySelector('[data-secfilter-clear]');
    if (x) x.addEventListener('click', function () {
      state.secQ = ''; inp.value = ''; applySecFilter(); inp.focus();
    });
    applySecFilter();
  }

  function applyPaging() {
    if (!root) return;
    root.querySelectorAll('.ch-page-more').forEach(function (b) { b.remove(); });
    // v135: свои карточки (и таблица своих слов) не прячем — они всегда видны
    var cards = Array.prototype.slice.call(root.querySelectorAll('.ch-card')).filter(function (c) {
      return !(c.classList.contains('my-card') || c.classList.contains('ch-own') ||
        c.closest('.own-strip') || c.querySelector('[data-own-edit],[data-own-move]'));
    });
    if (!cards.length) return;
    if (String(state.q || '').trim()) {          // при поиске показываем всё найденное
      cards.forEach(function (c) { c.classList.remove('ch-page-hidden'); });
      return;
    }
    var k = pagingKey();
    var limit = pageShown[k] || PAGE_STEP;
    cards.forEach(function (c, i) { c.classList.toggle('ch-page-hidden', i >= limit); });
    if (cards.length > limit) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ch-page-more';
      btn.textContent = '＋ Ещё ' + Math.min(PAGE_STEP, cards.length - limit) + ' · показано ' +
        limit + ' из ' + cards.length;
      btn.addEventListener('click', function () {
        pageShown[k] = (pageShown[k] || PAGE_STEP) + PAGE_STEP;
        applyPaging();
      });
      (root.querySelector('.ch-grid') || root).appendChild(btn);
    }
  }

  /* оглавление вместо всех разделов подряд */
  function sectionIndexHtml() {
    var h = '<div class="ch-secindex"><div class="ch-secindex-cap">📚 Все разделы — нажмите, чтобы открыть</div><div class="ch-secindex-grid">';
    SECTIONS.forEach(function (sec) {
      var n = 0;
      try { n = (renderCount(sec.id) || 0); } catch (e) { n = 0; }
      h += '<button type="button" class="ch-secindex-btn" data-ch-sec="' + sec.id + '">' +
        '<span class="ch-secindex-emoji">' + sec.emoji + '</span>' +
        '<span class="ch-secindex-name">' + esc(sec.title) + '</span>' +
        (n ? '<span class="ch-secindex-n">' + n + '</span>' : '') +
        '</button>';
    });
    h += '</div></div>';
    return h;
  }
  /* сколько карточек в разделе — считаем без рендера всего раздела */
  function renderCount(id) {
    try {
      if (id === 'mine') return mineList().length;
      // v130: не запускаем тяжёлую сборку словаря ради счётчика — показываем собранное
      if (id === 'dict') return (window.Cheats && Cheats.dictCount) ? Cheats.dictCount() : 0;
      var html = renderSectionRaw(id) || '';
      return (html.match(/class="ch-card/g) || []).length;
    } catch (e) { return 0; }
  }

  /* ➕ плавающая кнопка «добавить своё слово в этот раздел»:
     всегда под рукой, пока листаешь длинный раздел */
  function syncFab() {
    var btn = document.getElementById('secAddFab');
    if (!btn) return;
    var tab = document.querySelector('.tab-content.active');
    var onCheats = !!(tab && tab.id === 'tab19');
    var ok = onCheats && state.view === 'list' && state.section !== 'all'
      && state.section !== 'lab' && !!document.querySelector('.my-add');
    btn.hidden = !ok;
    btn.setAttribute('data-sec', state.section || '');
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#secAddFab') : null;
    if (!b) return;
    e.preventDefault();
    var box = document.querySelector('.my-add');
    if (!box) return;
    box.scrollIntoView({ block: 'center', behavior: 'smooth' });
    box.classList.add('my-add-flash');
    setTimeout(function () { box.classList.remove('my-add-flash'); }, 1400);
    var sec = box.getAttribute('data-my-sec') || state.section;
    setTimeout(function () {
      var inp = document.getElementById('myAddInput_' + sec);
      if (inp) { try { inp.focus({ preventScroll: true }); } catch (er) { inp.focus(); } }
    }, 320);
  }, true);

  /* подсветка в баре: когда открыта лаборатория, активна именно её кнопка */
  function syncLabTab() {
    try {
      var main = document.querySelector('.tabs .tab-btn[data-tab="tab19"]:not([data-lab-jump])');
      var labBtn = document.querySelector('.tabs .tab-btn[data-lab-jump]');
      if (!main || !labBtn) return;
      var isLab = state.section === 'lab';
      main.classList.toggle('active', !isLab);
      labBtn.classList.toggle('active', isLab);
    } catch (e) {}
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
    var body = (state.section === 'all')
      // «📚 Все» — это оглавление, а не 19 разделов сразу в DOM.
      // Иначе страница раздувается до 34 000 узлов, и телефон (особенно Safari)
      // падает по памяти, как только архив что-то перерисовал.
      ? sectionIndexHtml()
      : renderSection(state.section);
    if (state.section !== 'all') body = secFilterHtml() + body;
    html += '<div id="chSectionBody">' + body + '</div>';
    root.innerHTML = html;
    _secIdx = null;
    // ➕ «в повторение» у всех строк со словами (примеры, формы, синонимы)
    try { if (window.WordSrs && WordSrs.decorate) WordSrs.decorate(root, state.section === 'all' ? '' : state.section); } catch (e) {}

    try { wrapNotes(root); } catch (e) {}
    try { applyPaging(); } catch (e) {}
    try { bindSecFilter(); } catch (e) {}
    syncLabTab();
    try { syncFab(); } catch (e) {}

    root.querySelectorAll('[data-own-strip]').forEach(function (d) {
      d.addEventListener('toggle', function () {
        ownStripOpen[d.getAttribute('data-own-strip')] = d.open;
        var lbl = d.querySelector('.own-strip-i');
        if (lbl) lbl.textContent = d.open ? 'свернуть' : 'открыть';
      });
    });
    root.querySelectorAll('.ch-shelf').forEach(function (d) {
      d.addEventListener('toggle', function () { setShelf(d.getAttribute('data-shelf'), d.open); });
    });
    root.querySelectorAll('[data-shelf-all]').forEach(function (b) {
      b.addEventListener('click', function () {
        var open = b.getAttribute('data-shelf-all') === 'open';
        root.querySelectorAll('.ch-shelf').forEach(function (d) { d.open = open; setShelf(d.getAttribute('data-shelf'), open); });
      });
    });
    root.querySelectorAll('[data-notes-all]').forEach(function (b) {
      b.addEventListener('click', function () {
        var open = b.getAttribute('data-notes-all') === 'open';
        setNotes(open);
        root.querySelectorAll('.ch-note').forEach(function (d) { d.open = open; });
      });
    });
    root.querySelectorAll('[data-check-here]').forEach(function (b) {
      if (b.getAttribute('data-bound') === '1') return;
      b.setAttribute('data-bound', '1');
      b.addEventListener('click', function () { openCheckFor(state.section); });
    });

    root.querySelectorAll('[data-own-move]').forEach(function (btn) {
      if (btn.getAttribute('data-bound') === '1') return;
      btn.setAttribute('data-bound', '1');
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = btn.getAttribute('data-own-move');
        if (window.Memory && Memory.update) Memory.update(id, { cat: 'mine' });
        render();
      });
    });

    // кнопки на полке «Тренажёры и разборы» → открывают квиз/диктант прямо здесь
    root.querySelectorAll('[data-quiz-mode]').forEach(function (btn) {
      if (btn.closest('#chQuiz')) return;         // внутренние кнопки привязаны в fillQuiz
      if (btn.getAttribute('data-bound') === '1') return;
      btn.setAttribute('data-bound', '1');
      btn.addEventListener('click', function () {
        quiz.mode = btn.getAttribute('data-quiz-mode');
        quiz.items = [];
        state.section = 'quiz';
        render();
      });
    });

    root.querySelectorAll('[data-my-manual]').forEach(function (btn) {
      if (btn.getAttribute('data-bound') === '1') return;
      btn.setAttribute('data-bound', '1');
      btn.addEventListener('click', function () { myAddManual(btn.getAttribute('data-my-manual')); });
    });

    root.querySelectorAll('[data-check-go]').forEach(function (btn) {
      if (btn.getAttribute('data-bound') === '1') return;
      btn.setAttribute('data-bound', '1');
      btn.addEventListener('click', function () {
        try {
          if (typeof switchTab === 'function') switchTab('tab39');
          if (window.Check) Check.start(btn.getAttribute('data-check-go') === 'dictation' ? 'dictation' : 'quiz');
        } catch (e) {}
      });
    });

    root.querySelectorAll('[data-ch-goto]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var to = btn.getAttribute('data-ch-goto');
        if (to === 'lab') { state.section = 'lab'; state.view = 'list'; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
        try { switchTab('tab9'); } catch (e) {}
        setTimeout(function () { try { if (window.switchMegaTab) switchMegaTab(to); } catch (e2) {} }, 120);
      });
    });
    root.querySelectorAll('[data-ch-sec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.section = btn.getAttribute('data-ch-sec');
        state.q = '';
        state.secQ = '';
        render();
        var t = root.getBoundingClientRect().top + window.pageYOffset - 70;
        window.scrollTo({ top: Math.max(t, 0), behavior: 'smooth' });
      });
    });
    var qEl = root.querySelector('#chSearch');
    if (qEl) {
      var qTmr = null;
      qEl.addEventListener('input', function () {
        state.q = qEl.value;
        if (qTmr) clearTimeout(qTmr);
        qTmr = setTimeout(applyCheatsFilter, 90);   // поиск по всем разделам, без перерисовки
      });
      qEl.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { qEl.value = ''; state.q = ''; applyCheatsFilter(); qEl.blur(); }
      });
    }
    var qClear = root.querySelector('[data-ch-qclear]');
    if (qClear) qClear.addEventListener('click', function () {
      state.q = '';
      var el = root.querySelector('#chSearch');
      if (el) { el.value = ''; el.focus(); }
      applyCheatsFilter();
    });
    applyCheatsFilter();
    bindActions();
    myCardWire();
    fillMine();
    fillDict();
    fillAffixes();
    fillPhrases();
    fillQuiz();
    updateSecSrs();
    if (state.section === 'lab' || state.section === 'all') {
      if (state.section === 'lab') labWire();
    }
  }

  /* «✓ из этого раздела в повторении» — обновляется живьём после каждого ➕ */
  function updateSecSrs() {
    var el = document.getElementById('chSecSrs');
    if (!el || !window.Memory || !Memory.allCards) return;
    var sec = el.getAttribute('data-sec') || 'all';
    var cards = Memory.allCards();
    var n = sec === 'all'
      ? cards.filter(function (c) { return c && c.cat && c.cat !== 'ai'; }).length
      : cards.filter(function (c) { return c && c.cat === sec; }).length;
    if (!n) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    el.innerHTML = (sec === 'all' ? '✓ Из шпаргалок в повторении: ' : '✓ Из этого раздела в повторении: ') +
      '<b>' + n + '</b> · такие слова здесь не дублируются';
  }
  document.addEventListener('en-progress-refresh', function () { try { updateSecSrs(); } catch (e) {} });

  /* ── 🌱 ПРИСТАВКИ И КОРНИ: слова из вкладки «Приставки» — теперь и здесь ──
     Берём ровно те же данные (prefixes + wordRoots), ничего не урезая:
     приставки, суффиксы и латинские корни со словами, переводом и ➕. */
  var affState = { tab: 'prefix', q: '' };

  /* вид своей карточки аффикса: по полю kind, иначе по дефисам в написании */
  function affKindOf(x) {
    var k = String((x && (x.kind || x.type)) || '');
    if (k === 'suffix' || k === 'root' || k === 'prefix') return k;
    var a = String((x && (x.affix || x.root)) || '').trim();
    if (a.charAt(0) === '-') return 'suffix';
    if (a.charAt(a.length - 1) === '-') return 'prefix';
    return 'root';
  }

  function affItems() {
    var out = { prefix: [], suffix: [], root: [] };
    try {
      if (typeof prefixes !== 'undefined' && prefixes) {
        prefixes.forEach(function (p) {
          if (!p || !p.type) return;
          (out[p.type === 'suffix' ? 'suffix' : 'prefix'] || out.prefix).push(p);
        });
      }
    } catch (e) {}
    try {
      if (typeof wordRoots !== 'undefined' && wordRoots) out.root = wordRoots.slice();
    } catch (e) {}
    /* ➕ свои карточки (руками и с ИИ) — в те же списки, первыми в своём виде;
       если аффикс уже есть встроенный, свою копию не показываем (дубль) */
    try {
      var taken = { prefix: {}, suffix: {}, root: {} };
      out.prefix.forEach(function (p) { taken.prefix[String(p.affix || '').toLowerCase()] = 1; });
      out.suffix.forEach(function (p) { taken.suffix[String(p.affix || '').toLowerCase()] = 1; });
      out.root.forEach(function (r) { taken.root[String(r.root || '').toLowerCase()] = 1; });
      var mineAff = myAll('affixes');
      var normWords = function (ws) {
        return (Array.isArray(ws) ? ws : []).map(function (w) {
          return { word: String((w && (w.word || w.en)) || ''), trans: String((w && (w.trans || w.ru)) || ''), ex: (w && w.ex) || '' };
        }).filter(function (w) { return w.word; });
      };
      var prepended = { prefix: [], suffix: [], root: [] };
      mineAff.forEach(function (x) {
        if (!x) return;
        var kind = affKindOf(x);
        var affixStr = String(x.affix || '');
        var rootName = String(x.root || affixStr).replace(/^-+|-+$/g, '');
        if (!affixStr && kind === 'root') affixStr = '-' + rootName + '-';
        var key = String(kind === 'root' ? rootName : affixStr).toLowerCase();
        if (!key || taken[kind][key]) return;
        taken[kind][key] = 1;
        prepended[kind].push({
          kind: kind, type: kind === 'root' ? '' : kind, mine: true, id: x.id,
          affix: affixStr, root: rootName, emoji: x.emoji || (kind === 'root' ? '🌿' : '🔤'),
          meaning: x.meaning || x.ru || '', assoc: x.note || '', explanation: x.explanation || '',
          note: x.note || '', words: normWords(x.words)
        });
      });
      ['prefix', 'suffix', 'root'].forEach(function (k) { out[k] = prepended[k].concat(out[k]); });
    } catch (e) {}
    return out;
  }

  function affMatch(txt, q) { return !q || String(txt || '').toLowerCase().indexOf(q) !== -1; }

  function affHtml() {
    var data = affItems();
    var q = affState.q.trim().toLowerCase();
    var tab = affState.tab;
    var list = data[tab] || [];
    var total = (data.prefix.length + data.suffix.length + data.root.length);
    var wordsCount = 0;
    ['prefix', 'suffix', 'root'].forEach(function (k) {
      (data[k] || []).forEach(function (x) { wordsCount += (x.words || []).length; });
    });

    var h = sectionHead('🧬', 'Приставки, суффиксы и корни — со словами', total) +
      '<div class="t-note">🌱 <b>Те же слова, что во вкладке «🌱 Приставки», но в шпаргалках:</b> ' +
      'приставки, суффиксы и латинские корни с переводом и примером. Жми ➕ у слова — оно уйдёт в повторение. ' +
      'Всего здесь ' + wordsCount + ' слов.</div>';

    h += '<div class="filters ch-filters">' +
      [['prefix', '🔤 Приставки', data.prefix.length], ['suffix', '🏷️ Суффиксы', data.suffix.length], ['root', '🌿 Корни', data.root.length]]
        .map(function (t) {
          return '<button type="button" class="filter-btn' + (tab === t[0] ? ' active' : '') + '" data-aff-tab="' + t[0] + '">' +
            t[1] + ' · ' + t[2] + '</button>';
        }).join('') + '</div>';

    h += '<div class="dict-tools"><input type="text" id="affSearch" class="dict-search" ' +
      'placeholder="найти приставку, корень или слово" value="' + esc(affState.q) + '" autocomplete="off"></div>';

    var shown = 0;
    var body = '';
    list.forEach(function (item) {
      var head = tab === 'root' ? ('-' + (item.root || '') + '-') : (item.affix || '');
      var mean = item.meaning || '';
      var note = tab === 'root' ? (item.note || '') : (item.assoc || '');
      var ws = (item.words || []).filter(function (w) {
        return affMatch(w.word, q) || affMatch(w.trans, q) || affMatch(head, q) || affMatch(mean, q);
      });
      if (q && !ws.length && !affMatch(head, q) && !affMatch(mean, q) && !affMatch(note, q)) return;
      shown++;
      body += '<div class="aff-card' + (item.mine ? ' my-card' : '') + '">' +
        '<div class="aff-head"><span class="aff-emoji">' + esc(item.emoji || (tab === 'root' ? '🌿' : '🔤')) + '</span>' +
        '<div><b class="aff-title">' + esc(head) + '</b>' +
        (mean ? ' <span class="aff-mean">' + esc(mean) + '</span>' : '') +
        (note ? '<div class="aff-note">' + esc(note) + '</div>' : '') +
        (item.explanation ? '<div class="aff-note">' + esc(item.explanation) + '</div>' : '') +
        '</div>' + (item.mine ? myDelChip('affixes', item.id) : '') + '</div>' +
        '<div class="aff-words">' + ws.map(function (w) {
          return '<span class="aff-word">' +
            '<button type="button" class="aff-say" data-aff-say="' + esc(w.word) + '" title="Прослушать">🔊</button>' +
            '<b>' + esc(w.word) + '</b>' +
            (w.trans ? '<i class="ru">' + esc(w.trans) + '</i>' : '') +
            (window.WordSrs ? WordSrs.btn(w.word, w.trans || '', 'wsr-in-line', 'prefixes') : '') +
            '</span>';
        }).join('') + '</div></div>';
    });

    if (!shown) h += '<div class="ch-mine-empty">Ничего не нашлось — попробуй другой корень или слово.</div>';
    else h += body;
    return h;
  }

  function fillAffixes() {
    var box = document.getElementById('chAffixes');
    if (!box) return;
    box.innerHTML = affHtml();
    var qEl = document.getElementById('affSearch');
    if (qEl) qEl.addEventListener('input', function () {
      affState.q = qEl.value; fillAffixes();
      var again = document.getElementById('affSearch');
      if (again) { again.focus(); try { again.setSelectionRange(again.value.length, again.value.length); } catch (e) {} }
    });
    box.querySelectorAll('[data-aff-tab]').forEach(function (b) {
      b.addEventListener('click', function () { affState.tab = b.getAttribute('data-aff-tab'); fillAffixes(); });
    });
    box.querySelectorAll('[data-aff-say]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); try { speakText(b.getAttribute('data-aff-say')); } catch (err) {} });
    });
    /* блок перерисовывается при поиске/вкладках уже ПОСЛЕ общего myCardWire() —
       привязываем крестики своих карточек заново (повторно не привяжутся) */
    try { myCardWire(); } catch (e) {}
  }

  /* ── 💬 ФРАЗЫ: предложения и словосочетания живут отдельно от словаря ── */
  function phraseChip(w) {
    if (mine.editId === w.id) {
      return '<div class="mine-chip is-edit">' +
        '<input type="text" class="addw-in mine-in-en" value="' + esc(w.en) + '" spellcheck="false">' +
        '<input type="text" class="addw-in mine-in-ru" value="' + esc(w.ru || '') + '" placeholder="перевод">' +
        '<button type="button" class="addw-ok-btn" data-mine-save="' + esc(w.id) + '" title="Сохранить">✓</button>' +
        '<button type="button" class="addw-del" data-mine-cancel="1">✕</button></div>';
    }
    return '<div class="mine-chip">' +
      '<button type="button" class="mine-say" data-mine-say="' + esc(w.en) + '" title="Прослушать">🔊</button>' +
      '<b class="mine-en">' + esc(w.en) + '</b>' +
      (w.ru ? '<span class="mine-ru ru">' + esc(w.ru) + '</span>' : '') +
      (w.cat && CAT_LABEL[w.cat] ? '<span class="mine-cat">' + esc(CAT_LABEL[w.cat]) + '</span>' : '') +
      '<button type="button" class="addw-del addw-edit" data-mine-edit="' + esc(w.id) + '" title="Изменить">✏️</button>' +
      '<button type="button" class="addw-del" data-mine-del="' + esc(w.id) + '" title="Убрать из повторения">🗑</button></div>';
  }

  function fillPhrases() {
    var box = document.getElementById('chPhrases');
    if (!box) return;
    var arr = phraseList();
    var h = sectionHead('💬', 'Фразы и предложения', arr.length) +
      '<div class="t-note">💬 <b>Здесь только фразы и предложения.</b> Отдельно от словаря: в «📖 Все слова» ' +
      'попадают только отдельные слова, а фразы (take a nap, as soon as) живут тут — со 🔊, правкой и 🗑.</div>';
    if (mine.msg) h += '<div class="lab-saved-msg">✅ ' + esc(mine.msg) + '</div>';
    if (mine.err) h += '<div class="lab-err">⚠ ' + esc(mine.err) + '</div>';
    if (!arr.length) h += '<div class="ch-mine-empty">Пока пусто. Добавь фразу в 🧪 Лаборатория слова → «Что это: 💬 фраза / предложение».</div>';
    else h += '<div class="ch-mine-list">' + arr.map(phraseChip).join('') + '</div>';
    box.innerHTML = h;
    // те же обработчики, что у «Мои слова»
    box.querySelectorAll('[data-mine-edit],[data-mine-save],[data-mine-cancel],[data-mine-del],[data-mine-say]').forEach(function (b) {
      if (b.getAttribute('data-bound') === '1') return;
      b.setAttribute('data-bound', '1');
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var id;
        if (b.hasAttribute('data-mine-say')) { try { speakText(b.getAttribute('data-mine-say')); } catch (err) {} return; }
        if ((id = b.getAttribute('data-mine-edit'))) { mine.editId = id; fillPhrases(); return; }
        if (b.hasAttribute('data-mine-cancel')) { mine.editId = null; fillPhrases(); return; }
        if ((id = b.getAttribute('data-mine-save'))) {
          var row = b.closest('.mine-chip');
          var en = row && row.querySelector('.mine-in-en') ? row.querySelector('.mine-in-en').value : '';
          var ru = row && row.querySelector('.mine-in-ru') ? row.querySelector('.mine-in-ru').value : '';
          var okS = window.Memory && Memory.update ? Memory.update(id, { en: en, ru: ru, type: 'phrase' }) : false;
          mine.editId = null;
          if (okS) { mine.msg = 'Фраза обновлена.'; mine.err = ''; } else { mine.err = 'Не сохранил.'; mine.msg = ''; }
          fillPhrases(); return;
        }
        if ((id = b.getAttribute('data-mine-del'))) {
          if (window.Memory) Memory.forget(id);
          mine.msg = 'Фраза убрана из повторения.';
          fillPhrases();
          try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (err2) {}
          return;
        }
      });
    });
  }

  /* ── 🧩 КВИЗЫ И ДИКТАНТ: на объединённых данных (словарь + свои слова) ── */
  var quiz = { mode: 'choice', items: [], i: 0, right: 0, done: false, picked: '', typed: '', feedback: '', seed: 0, total: 10 };

  function quizPool() {
    var out = [], seen = {};
    function push(en, ru, cat, emoji) {
      var e = String(en == null ? '' : en).trim(), r = String(ru == null ? '' : ru).trim();
      if (!e || !r) return;
      if (!/^[a-zA-Z][a-zA-Z'-]*$/.test(e)) return;      // только отдельные слова
      if (r.length > 30) return;
      var k = normWord(e);
      if (!k || seen[k]) return;
      seen[k] = 1;
      out.push({ en: e, ru: r, cat: cat || '', emoji: emoji || '🔤' });
    }
    try { dictIndex().words.forEach(function (w) { push(w.en, w.ru, w.cat, (w.emojis || [w.emoji])[0]); }); } catch (e) {}
    try { ownDictWords().forEach(function (w) { push(w.en, w.ru, w.cat, '➕'); }); } catch (e) {}
    return out;
  }

  function pickN(arr, n, skip) {
    var copy = arr.filter(function (x) { return x !== skip; }).slice();
    for (var i = copy.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = copy[i]; copy[i] = copy[j]; copy[j] = t; }
    return copy.slice(0, n);
  }

  function affixFacts() {
    var out = [];
    try {
      (typeof prefixes !== 'undefined' ? prefixes : []).forEach(function (p) {
        if (!p || !p.words || !p.words.length) return;
        var mean = String(p.meaning || p.explanation || '').trim();
        if (!mean) return;
        out.push({ affix: String(p.affix || p.id), mean: mean, word: p.words[0].word, ru: p.words[0].trans || '' });
      });
    } catch (e) {}
    return out;
  }

  function linkerFacts() {
    var out = [];
    try {
      linkerAll().forEach(function (g) {
        (g.items || []).forEach(function (it) {
          if (it.en && it.ru && String(it.en).split(' ').length === 1) out.push({ en: it.en, ru: it.ru });
        });
      });
    } catch (e) {}
    return out;
  }

  function buildQuiz(n) {
    quiz.items = []; quiz.i = 0; quiz.right = 0; quiz.done = false; quiz.feedback = ''; quiz.picked = ''; quiz.typed = '';
    var pool = quizPool();
    if (pool.length < 8) return;
    var affixesQ = affixFacts(), linkersQ = linkerFacts();
    var used = {}, items = [], guard = 0;
    while (items.length < n && guard++ < n * 12) {
      var roll = items.length % 5;
      if (roll === 3 && affixesQ.length > 3) {
        var af = affixesQ[Math.floor(Math.random() * affixesQ.length)];
        var wrongAf = pickN(affixesQ, 3, af).map(function (a) { return a.mean; });
        items.push({
          kind: 'affix', q: 'Что значит <b>' + esc(af.affix) + '</b>?',
          options: [af.mean].concat(wrongAf), correct: af.mean,
          hint: af.word ? af.word + ' — ' + af.ru : '', en: af.word || '', ru: af.ru || '', cat: 'prefixes'
        });
        continue;
      }
      if (roll === 1 && linkersQ.length > 3) {
        var lk = linkersQ[Math.floor(Math.random() * linkersQ.length)];
        if (used['l:' + lk.en]) continue;
        used['l:' + lk.en] = 1;
        items.push({
          kind: 'linker', q: 'Какая связка значит «' + esc(lk.ru) + '»?',
          options: [lk.en].concat(pickN(linkersQ, 3, lk).map(function (x) { return x.en; })), correct: lk.en,
          hint: 'связка', en: lk.en, ru: lk.ru, cat: 'linkers'
        });
        continue;
      }
      var w = pool[Math.floor(Math.random() * pool.length)];
      if (used['w:' + w.en]) continue;
      used['w:' + w.en] = 1;
      var ru2en = Math.random() < 0.35;
      if (ru2en) {
        items.push({
          kind: 'ru2en', q: 'Как по-английски «<b>' + esc(w.ru) + '</b>»?',
          options: [w.en].concat(pickN(pool, 3, w).map(function (x) { return x.en; })), correct: w.en,
          hint: w.cat || 'слово', en: w.en, ru: w.ru, cat: w.cat
        });
      } else {
        items.push({
          kind: 'en2ru', q: 'Как переводится <b>' + esc(w.en) + '</b>?',
          options: [w.ru].concat(pickN(pool, 3, w).map(function (x) { return x.ru; })), correct: w.ru,
          hint: w.cat || 'слово', en: w.en, ru: w.ru, cat: w.cat
        });
      }
    }
    quiz.items = items.map(function (it) {
      var opts = [];
      it.options.forEach(function (o) { if (opts.indexOf(o) === -1) opts.push(o); });
      it.options = opts.slice(0, 4);
      if (it.options.indexOf(it.correct) === -1) it.options[0] = it.correct;
      // перемешать
      for (var i = it.options.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = it.options[i]; it.options[i] = it.options[j]; it.options[j] = t; }
      return it;
    });
    if (quiz.mode === 'dictation') buildDictation();
  }

  function buildDictation() {
    var pool = quizPool();
    var items = [];
    for (var k = 0; k < quiz.total && pool.length; k++) {
      var w = pool[Math.floor(Math.random() * pool.length)];
      if (items.some(function (x) { return x.en === w.en; })) { k--; if (items.length >= Math.min(quiz.total, pool.length)) break; continue; }
      items.push({ kind: 'dictation', q: 'Напиши слово, которое слышишь', options: [], correct: w.en, hint: w.ru, en: w.en, ru: w.ru, cat: w.cat });
    }
    quiz.items = items;
  }

  function qzRecord(it, ok) {
    try {
      if (window.Memory && Memory.record && it.en) {
        Memory.record({ en: it.en, ru: it.ru || '', type: 'word', cat: it.cat || '' }, ok ? 'ok' : 'bad');
      }
    } catch (e) {}
  }

  function qzHtml() {
    var n = quiz.items.length;
    var head = sectionHead('🧩', quiz.mode === 'dictation' ? 'Диктант по словам базы' : 'Квиз по словам базы', n) +
      '<div class="t-note">🧩 <b>Вопросы собираются из общей базы:</b> словарь + семьи + синонимы + цепочки из ' +
      'приставок + связки + ваши слова. Каждый ответ уходит в повторение (SRS), поэтому квиз работает как тренировка.</div>' +
      '<div class="filters ch-filters">' +
        '<button type="button" class="filter-btn' + (quiz.mode === 'choice' ? ' active' : '') + '" data-quiz-mode="choice">🧩 Выбор ответа</button>' +
        '<button type="button" class="filter-btn' + (quiz.mode === 'dictation' ? ' active' : '') + '" data-check-go="dictation">✍️ Диктант</button>' +
        '<button type="button" class="filter-btn" data-quiz-new="1">🔄 Новая порция</button>' +
      '</div>';

    if (!n) return head + '<div class="ch-mine-empty">Собираю слова… открой раздел ещё раз через секунду.</div>';
    if (quiz.done) {
      return head + '<div class="lab-saved-msg">✅ Готово: <b>' + quiz.right + ' из ' + n + '</b> верно</div>' +
        '<button type="button" class="lab-btn" data-quiz-new="1">🔄 Ещё ' + quiz.total + '</button>';
    }
    var it = quiz.items[quiz.i];
    var h = head + '<div class="qz-card">' +
      '<div class="qz-progress">Вопрос ' + (quiz.i + 1) + ' из ' + n + ' · верно ' + quiz.right + '</div>';
    if (quiz.mode === 'dictation') {
      h += '<div class="qz-q">✍️ ' + esc(it.q) + '</div>' +
        '<div class="qz-dict">' +
          '<button type="button" class="tz-say" data-quiz-say="' + esc(it.en) + '" title="Прослушать">🔊</button>' +
          '<input type="text" id="qzInput" class="addw-in" autocomplete="off" spellcheck="false" placeholder="напиши по-английски" value="' + esc(quiz.typed) + '">' +
          '<button type="button" class="lab-btn" data-quiz-check="1">Проверить</button>' +
        '</div>' +
        (quiz.feedback ? '<div class="qz-fb ' + (quiz.feedback === 'ok' ? 'ok' : 'bad') + '">' +
          (quiz.feedback === 'ok' ? '✅ Верно!' : '❌ Правильно: <b>' + esc(it.en) + '</b>') +
          ' <span class="ru">— ' + esc(it.ru) + '</span></div>' : '');
    } else {
      h += '<div class="qz-q">' + it.q + (it.hint ? ' <span class="qz-hint">(' + esc(it.hint) + ')</span>' : '') + '</div><div class="qz-opts">' +
        it.options.map(function (o, idx) {
          var cls = 'qz-opt';
          if (quiz.picked) {
            if (o === it.correct) cls += ' ok';
            else if (o === quiz.picked) cls += ' bad';
          }
          return '<button type="button" class="' + cls + '" data-quiz-opt="' + idx + '">' + esc(o) + '</button>';
        }).join('') + '</div>' +
        (quiz.picked ? '<div class="qz-fb ' + (quiz.picked === it.correct ? 'ok' : 'bad') + '">' +
          (quiz.picked === it.correct ? '✅ Верно!' : '❌ Правильный ответ: <b>' + esc(it.correct) + '</b>') + '</div>' : '');
    }
    if (quiz.picked || quiz.feedback) {
      h += '<button type="button" class="lab-btn" data-quiz-next="1">' +
        (quiz.i + 1 >= n ? 'Показать результат →' : 'Дальше →') + '</button>';
    }
    h += '</div>';
    return h;
  }

  function fillQuiz() {
    var box = document.getElementById('chQuiz');
    if (!box) return;
    if (!quiz.items.length) buildQuiz(quiz.total);
    box.innerHTML = qzHtml();
    box.querySelectorAll('[data-quiz-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        quiz.mode = b.getAttribute('data-quiz-mode');
        buildQuiz(quiz.total); fillQuiz();
      });
    });
    box.querySelectorAll('[data-quiz-new]').forEach(function (b) {
      b.addEventListener('click', function () { buildQuiz(quiz.total); fillQuiz(); });
    });
    box.querySelectorAll('[data-quiz-say]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); try { speakText(b.getAttribute('data-quiz-say')); } catch (err) {} });
    });
    box.querySelectorAll('[data-quiz-opt]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (quiz.picked) return;
        var it = quiz.items[quiz.i];
        var val = it.options[Number(b.getAttribute('data-quiz-opt'))];
        quiz.picked = val;
        if (val === it.correct) quiz.right++;
        qzRecord(it, val === it.correct);
        fillQuiz();
      });
    });
    var inp = document.getElementById('qzInput');
    if (inp) {
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); var b = box.querySelector('[data-quiz-check]'); if (b) b.click(); } });
    }
    box.querySelectorAll('[data-quiz-check]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (quiz.feedback) return;
        var it = quiz.items[quiz.i];
        var el = document.getElementById('qzInput');
        var typed = el ? el.value : '';
        var okT = String(typed).trim().toLowerCase().replace(/[’']/g, "'") === String(it.en).toLowerCase();
        quiz.feedback = okT ? 'ok' : 'bad';
        if (okT) quiz.right++;
        qzRecord(it, okT);
        fillQuiz();
      });
    });
    box.querySelectorAll('[data-quiz-next]').forEach(function (b) {
      b.addEventListener('click', function () {
        quiz.picked = ''; quiz.feedback = ''; quiz.typed = '';
        if (quiz.i + 1 >= quiz.items.length) quiz.done = true;
        else quiz.i++;
        fillQuiz();
        try { if (quiz.mode === 'dictation' && !quiz.done) { var s = document.getElementById('chQuiz'); var say = s && s.querySelector('[data-quiz-say]'); if (say) say.click(); } } catch (e) {}
      });
    });
    try {
      if (quiz.mode === 'dictation' && !quiz.done && !quiz.feedback) {
        var say2 = box.querySelector('[data-quiz-say]');
        if (say2 && !box.getAttribute('data-said')) { box.setAttribute('data-said', '1'); }
      }
    } catch (e) {}
  }

  /* ── 📖 СЛОВАРЬ: все слова шпаргалок одним списком, по категориям ──
     Собираем слова из отрисованных разделов (тот же детектор, что у ➕),
     чтобы работало с любыми формами данных. */
  var _dict = null;
  var dictState = { cat: 'all', letter: 'all', q: '', sort: 'az', page: 0 };

  // приставки догрузились → индекс надо собрать заново (иначе их слов в словаре не будет)
  try {
    window.addEventListener('prefixesReady', function () {
      if (_dictQueue) return;
      _dict = null;
      // перерисовываем только если пользователь не печатает и шпаргалки открыты
      try {
        var a = document.activeElement;
        var typing = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
        var t19 = document.getElementById('tab19');
        if (!typing && t19 && t19.classList.contains('active') && window.Cheats && Cheats.render) Cheats.render();
      } catch (e) {}
    });
  } catch (e) {}

  function dictSections() {
    return SECTIONS.filter(function (x) {
      return ['dict', 'mine', 'lab'].indexOf(x.id) === -1;
    });
  }

  /* v130: индекс словаря строим порциями в простое (idle) — раньше одна
     синхронная сборка держала телефон ~1 с и грела его на старте */
  var _dictQueue = null;

  function dictNow() {
    return (window.performance && performance.now) ? performance.now() : Date.now();
  }

  function dictCollect(sec, d) {
    var html = '';
    try { html = renderSection(sec.id) || ''; } catch (e) { return; }
    if (!html) return;
    var box = document.createElement('div');
    box.innerHTML = html;
    function push(en, ru) {
      var n = normWord(en);
      if (!n || n.length < 2) return;
      var clean0 = String(en).replace(/\s+/g, ' ').trim();
      if (d.seen[n]) {
        if (!d.seen[n].ru && ru) d.seen[n].ru = ru;
        if (d.seen[n].cats.indexOf(sec.id) === -1) { d.seen[n].cats.push(sec.id); d.seen[n].emojis.push(sec.emoji); }
        return;
      }
      var item = { en: clean0, ru: ru || '', cats: [sec.id], emojis: [sec.emoji], cat: sec.id, emoji: sec.emoji };
      d.seen[n] = item; d.words.push(item);
    }
    box.querySelectorAll('.ch-word-en').forEach(function (b) {
      var chip = b.closest('.ch-word');
      var ru = chip && chip.querySelector('.ch-word-ru') ? chip.querySelector('.ch-word-ru').textContent : '';
      push(b.textContent, ru);
    });
    box.querySelectorAll('h3.ch-word').forEach(function (h) {
      var head = h.closest('.ch-headtxt');
      var ru = head && head.querySelector('.ch-ru') ? head.querySelector('.ch-ru').textContent : '';
      push(h.textContent, ru);
    });
    box.querySelectorAll('.wsr-btn[data-en]').forEach(function (b) {
      push(b.getAttribute('data-en'), b.getAttribute('data-ru') || '');
    });
    box.querySelectorAll('.ch-fam-item b, .ch-syn-head b').forEach(function (b) {
      push(b.textContent, '');
    });
    box.querySelectorAll('.ch-row-head').forEach(function (el) {
      var parts = [];
      el.querySelectorAll('b').forEach(function (b) { parts.push(b.textContent.trim()); });
      if (parts.length) {
        var ru = el.querySelector('.ru');
        push(parts.join(' '), ru ? String(ru.textContent).replace(/^—\s*/, '').trim() : '');
      }
    });
    box.querySelectorAll('.ch-adj-main').forEach(function (el) {
      var b = el.querySelector('b');
      var ru = el.querySelector('.ch-adj-ru');
      if (b) push(b.textContent, ru ? ru.textContent : '');
    });
    box.querySelectorAll('.ch-row-main, .ch-arrow-main, .ch-adj-main, .ch-pv-main').forEach(function (el) {
      var txt = String(el.textContent || '').replace(/\s+/g, ' ').trim();
      if (txt && txt.length <= 40) push(txt, '');
    });
    box.innerHTML = '';
  }

  function dictStep() {
    var d = _dictQueue;
    if (!d) return;
    var t0 = dictNow();
    while (d.queue.length) {
      var sec = d.queue.shift();
      try { dictCollect(sec, d); } catch (e) {}
      if (dictNow() - t0 > 6) break;              // не держим поток дольше ~6 мс
    }
    if (d.queue.length) { setTimeout(dictStep, 24); return; }
    d.words.sort(function (a, b) { return a.en.localeCompare(b.en); });
    d.built = true;
    if (prefixesDataReady()) _dict = d;
    _dictQueue = null;
    try { window.dispatchEvent(new CustomEvent('cheatsDictReady')); } catch (e) {}
  }

  function scheduleDictBuild() {
    if (!_dictQueue) return;
    if (window.requestIdleCallback) requestIdleCallback(function () { dictStep(); }, { timeout: 400 });
    else setTimeout(dictStep, 24);
  }

  function dictIndex() {
    if (_dict && prefixesDataReady()) return _dict;
    if (_dictQueue) return _dictQueue;                      // ещё собираем — отдаём что есть
    if (_dict) return _dict;                                // полный индекс уже есть
    _dictQueue = { words: [], seen: {}, secs: dictSections(), queue: dictSections().slice(), built: false };
    scheduleDictBuild();
    return _dictQueue;
  }

  /* общий список слов шпаргалок — для большой вкладки «📚 Словарь» */
  function dictWordsAll() {
    var d = dictIndex();
    return d.words.concat(ownDictWords()).map(function (w) {
      return { en: w.en, ru: w.ru || '', cats: w.cats || [w.cat], emoji: (w.emojis || [w.emoji])[0] || '🔤', cat: w.cat, mine: !!w.mine };
    });
  }

  function ownDictWords() {
    if (!window.Memory || !Memory.allCards) return [];
    var known = {};
    try { dictIndex().words.forEach(function (w) { known[normWord(w.en)] = 1; }); } catch (e) {}
    return Memory.allCards()
      .filter(function (c) {
        if (!c || !c.en) return false;
        if (c.type === 'phrase' || /\s/.test(String(c.en).trim())) return false;
        if (known[normWord(c.en)]) return false;      // уже есть в разделе — не дублируем
        return true;
      })
      .map(function (c) {
        var cat = c.cat || 'mine';
        return { en: c.en, ru: c.ru || '', cats: [cat], emojis: ['➕'], cat: cat, emoji: '➕', mine: true };
      });
  }

  function dictFiltered() {
    var d = dictIndex();
    var q = dictState.q.trim().toLowerCase();
    var base = d.words.concat(ownDictWords());
    return base.filter(function (w) {
      if (dictState.cat !== 'all' && (w.cats || [w.cat]).indexOf(dictState.cat) === -1) return false;
      if (dictState.letter !== 'all') {
        var l = w.en.charAt(0).toUpperCase();
        if (!/[A-ZА-ЯЁ]/.test(l) || l !== dictState.letter) return false;
      }
      if (q && (w.en + ' ' + w.ru).toLowerCase().indexOf(q) === -1) return false;
      return true;
    }).sort(function (a, b) {
      if (dictState.sort === 'cat') return (a.cat || '').localeCompare(b.cat || '') || a.en.localeCompare(b.en);
      if (dictState.sort === 'len') return a.en.length - b.en.length || a.en.localeCompare(b.en);
      return a.en.localeCompare(b.en);
    });
  }

  function dictHtml() {
    var d = dictIndex();
    var list = dictFiltered();
    var per = 150;
    var shown = list.slice(0, (dictState.page + 1) * per);
    var h = sectionHead('📖', 'Словарь шпаргалок', d.words.length) +
      '<div class="t-note">📖 <b>Все слова из всех разделов — одним списком.</b> Здесь же и «⭐ Ядро: 1000 частых», ' +
      'и семьи, и синонимы, и сочетания. Выбери категорию или букву, отсортируй и жми ➕, чтобы отправить слово ' +
      'в повторение.</div>';

    // категории
    h += '<div class="dict-cats">' +
      '<button type="button" class="dict-cat' + (dictState.cat === 'all' ? ' on' : '') + '" data-dict-cat="all">📚 Все <span>' + d.words.length + '</span></button>' +
      d.secs.map(function (sec) {
        var n = d.words.filter(function (w) { return (w.cats || [w.cat]).indexOf(sec.id) !== -1; }).length;
        try {
          if (window.Memory && Memory.allCards) {
            n += Memory.allCards().filter(function (c) {
              return c && c.cat === sec.id && c.type !== 'phrase' && !/\s/.test(String(c.en || '').trim());
            }).length;
          }
        } catch (e) {}
        if (!n) return '';
        return '<button type="button" class="dict-cat' + (dictState.cat === sec.id ? ' on' : '') + '" data-dict-cat="' + sec.id + '">' +
          sec.emoji + ' ' + esc(sec.title) + ' <span>' + n + '</span></button>';
      }).join('') + '</div>';

    // буквы
    var letters = {};
    d.words.forEach(function (w) { var l = w.en.charAt(0).toUpperCase(); if (/[A-Z]/.test(l)) letters[l] = (letters[l] || 0) + 1; });
    h += '<div class="dict-letters">' +
      '<button type="button" class="dict-l' + (dictState.letter === 'all' ? ' on' : '') + '" data-dict-letter="all">Все</button>' +
      Object.keys(letters).sort().map(function (l) {
        return '<button type="button" class="dict-l' + (dictState.letter === l ? ' on' : '') + '" data-dict-letter="' + l + '">' + l + '</button>';
      }).join('') + '</div>';

    // поиск + сортировка
    h += '<div class="dict-tools">' +
      '<input type="text" id="dictSearch" class="dict-search" placeholder="найти слово или перевод" value="' + esc(dictState.q) + '" autocomplete="off">' +
      '<select id="dictSort" class="srs-sort">' +
        [['az', 'A → Z'], ['cat', 'по категориям'], ['len', 'по длине слова']].map(function (o) {
          return '<option value="' + o[0] + '"' + (dictState.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
        }).join('') + '</select>' +
      '<span class="dict-found">найдено: <b>' + list.length + '</b></span></div>';

    if (!list.length) {
      h += '<div class="ch-mine-empty">Ничего не нашлось — сбрось букву или категорию.</div>';
      return h;
    }

    h += '<div class="dict-grid">' + shown.map(function (w) {
      return '<span class="dict-chip">' +
        '<button type="button" class="dict-say" data-dict-say="' + esc(w.en) + '" title="Прослушать">🔊</button>' +
        '<b>' + esc(w.en) + '</b>' +
        (w.ru ? '<i class="ru">' + esc(w.ru) + '</i>' : '') +
        '<em title="' + esc((w.cats || []).join(', ')) + '">' + esc((w.emojis || [w.emoji]).join('')) + '</em>' +
        (window.WordSrs ? WordSrs.btn(w.en, w.ru, 'wsr-in-line', w.cat) : '') +
        '</span>';
    }).join('') + '</div>';

    if (list.length > shown.length) {
      h += '<button type="button" class="dict-more" data-dict-more="1">Показать ещё ' + Math.min(per, list.length - shown.length) + ' из ' + (list.length - shown.length) + '</button>';
    }
    return h;
  }

  function fillDict() {
    var box = document.getElementById('chDict');
    if (!box) return;
    box.innerHTML = dictHtml();
    var qEl = document.getElementById('dictSearch');
    if (qEl) qEl.addEventListener('input', function () {
      dictState.q = qEl.value; dictState.page = 0;
      fillDict();
      var again = document.getElementById('dictSearch');
      if (again) { again.focus(); try { again.setSelectionRange(again.value.length, again.value.length); } catch (e) {} }
    });
    var sEl = document.getElementById('dictSort');
    if (sEl) sEl.addEventListener('change', function () { dictState.sort = sEl.value; dictState.page = 0; fillDict(); });
    box.querySelectorAll('[data-dict-cat]').forEach(function (b) {
      b.addEventListener('click', function () { dictState.cat = b.getAttribute('data-dict-cat'); dictState.page = 0; fillDict(); });
    });
    box.querySelectorAll('[data-dict-letter]').forEach(function (b) {
      b.addEventListener('click', function () { dictState.letter = b.getAttribute('data-dict-letter'); dictState.page = 0; fillDict(); });
    });
    box.querySelectorAll('[data-dict-more]').forEach(function (b) {
      b.addEventListener('click', function () { dictState.page++; fillDict(); });
    });
    box.querySelectorAll('[data-dict-say]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        try { speakText(b.getAttribute('data-dict-say')); } catch (err) {}
      });
    });
  }

  /* ── ➕ МОИ СЛОВА: то, что пришло из ИИ-ответов и добавлено руками ──
     Слова, которые взяты ➕ прямо из шпаргалок, здесь НЕ дублируются:
     у них в карточке уже стоит ✓. Здесь только то, чего в шпаргалках нет. */
  var mine = { editId: null, msg: '', err: '' };

  var CAT_LABEL = {
    families: '🌱 семьи', synonyms: '🔁 синонимы', linkers: '🔗 связки', core: '⭐ ядро',
    topics: '🗂 темы', phrasal: '📓 фразовые', hubs: '🎁 сочетания', suffix: '🏷️ словообразование',
    prefixes: '🧬 приставки', affixes: '🧬 приставки и корни', phrases: '💬 фразы',
    traps: '🇷🇺 ловушки', ai: '🎓 от ИИ', mine: '➕ моё',
    sentences: '💬 предложение', text: '📄 текст', adjprep: '🧲 предлог + прил.', false: '⚠️ ложный друг',
    life: '🧠 лайфхаки', aux: '🧩 вспомогательные', grammar: '🧭 грамматика',
    dict: '📖 словарь', hubs: '🎁 сочетания'
  };
  function isOwn(c) { return !!(c && (c.own || c.cat === 'ai' || !c.cat)); }

  /* слова: то, что добавили вы (любая категория) — но только слова, не фразы */
  function mineList() {
    if (!window.Memory || !Memory.allCards) return [];
    return Memory.allCards().filter(function (c) {
      if (!c || !c.en) return false;
      if (c.type === 'phrase') return false;
      return isOwn(c);
    }).sort(function (a, b) { return String(a.en).localeCompare(String(b.en)); });
  }
  /* фразы и предложения — отдельный раздел */
  function phraseList() {
    if (!window.Memory || !Memory.allCards) return [];
    return Memory.allCards().filter(function (c) {
      if (!c || !c.en) return false;
      return c.type === 'phrase';
    }).sort(function (a, b) { return String(a.en).localeCompare(String(b.en)); });
  }

  function mineChip(w) {
    if (mine.editId === w.id) {
      return '<div class="mine-chip is-edit">' +
        '<input type="text" class="addw-in mine-in-en" value="' + esc(w.en) + '" spellcheck="false" placeholder="английский">' +
        '<input type="text" class="addw-in mine-in-ru" value="' + esc(w.ru || '') + '" placeholder="перевод">' +
        '<select class="addw-in mine-in-cat">' +
          '<option value="">— без категории —</option>' +
          CAT_SET.map(function (c) {
            return '<option value="' + c + '"' + (w.cat === c ? ' selected' : '') + '>' + (CAT_LABEL[c] || c) + '</option>';
          }).join('') +
        '</select>' +
        '<button type="button" class="addw-ok-btn" data-mine-save="' + esc(w.id) + '" title="Сохранить">✓</button>' +
        '<button type="button" class="addw-del" data-mine-cancel="1" title="Отменить">✕</button></div>';
    }
    return '<div class="mine-chip">' +
      '<button type="button" class="mine-say" data-mine-say="' + esc(w.en) + '" title="Прослушать">🔊</button>' +
      '<b class="mine-en">' + esc(w.en) + '</b>' +
      (w.ru ? '<span class="mine-ru ru">' + esc(w.ru) + '</span>' : '') +
      (w.cat && CAT_LABEL[w.cat] ? '<span class="mine-cat">' + esc(CAT_LABEL[w.cat]) + '</span>' : '') +
      '<span class="mine-box" title="Бокс повторения">' + (w.box != null ? 'b' + w.box : '') + '</span>' +
      '<button type="button" class="addw-del addw-edit" data-mine-edit="' + esc(w.id) + '" title="Изменить слово или перевод">✏️</button>' +
      '<button type="button" class="addw-del" data-mine-del="' + esc(w.id) + '" title="Убрать из повторения">🗑</button>' +
      '</div>';
  }

  function mineHtml() {
    var arr = mineList();
    var h = sectionHead('➕', 'Мои слова', arr.length) +
      '<div class="t-note">➕ <b>Слова из ответов ИИ, из «➕ в повторение» и добавленные руками.</b> ' +
      'Те, что уже есть в шпаргалках, здесь не повторяются — у них просто ✓ в своей карточке. ' +
      'Полный список вместе со шпаргалочными — в 🧪 Лаборатория слова → «📚 Мои слова».</div>';
    if (mine.msg) h += '<div class="lab-saved-msg">✅ ' + esc(mine.msg) + '</div>';
    if (mine.err) h += '<div class="lab-err">⚠ ' + esc(mine.err) + '</div>';
    if (!arr.length) {
      h += '<div class="ch-mine-empty">Пока пусто. Жми ➕ у любого слова в шпаргалках, ИИ-уроке или ответе учителя — оно появится здесь.</div>';
      return h;
    }
    var bar = '<div class="ch-mine-bar"><b>' + arr.length + '</b> ' + (arr.length === 1 ? 'слово' : 'слов') +
      '<button type="button" class="addw-clear" data-mine-clear="1">🧹 очистить всё</button></div>';
    if (arr.length > 6) {
      // длинный список не мешает добраться до остальных функций: свёрнут по умолчанию
      h += '<details class="ch-mine-fold"><summary>' + bar + '</summary>' +
        '<div class="ch-mine-list">' + arr.map(mineChip).join('') + '</div></details>';
    } else {
      h += bar + '<div class="ch-mine-list">' + arr.map(mineChip).join('') + '</div>';
    }
    return h;
  }

  function fillMine() {
    var box = document.getElementById('chMine');
    if (!box) return;
    box.innerHTML = mineHtml();
    box.querySelectorAll('[data-mine-edit],[data-mine-save],[data-mine-cancel],[data-mine-del],[data-mine-clear],[data-mine-say]')
      .forEach(function (b) {
        if (b.getAttribute('data-bound') === '1') return;
        b.setAttribute('data-bound', '1');
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          var id;
          if (b.hasAttribute('data-mine-say')) { try { speakText(b.getAttribute('data-mine-say')); } catch (err) {} return; }
          if ((id = b.getAttribute('data-mine-edit'))) { mine.editId = id; mine.msg = ''; mine.err = ''; fillMine(); return; }
          if (b.hasAttribute('data-mine-cancel')) { mine.editId = null; fillMine(); return; }
          if ((id = b.getAttribute('data-mine-save'))) {
            var row = b.closest('.mine-chip');
            var en = row && row.querySelector('.mine-in-en') ? row.querySelector('.mine-in-en').value : '';
            var ru = row && row.querySelector('.mine-in-ru') ? row.querySelector('.mine-in-ru').value : '';
            var cat = row && row.querySelector('.mine-in-cat') ? row.querySelector('.mine-in-cat').value : null;
            var okS = window.Memory && Memory.update ? Memory.update(id, { en: en, ru: ru, cat: cat || '' }) : false;
            mine.editId = null;
            if (okS) { mine.msg = 'Слово обновлено.'; mine.err = ''; }
            else { mine.msg = ''; mine.err = 'Не сохранил: такое слово уже есть или английское поле пустое.'; }
            fillMine(); return;
          }
          if ((id = b.getAttribute('data-mine-del'))) {
            if (window.Memory) Memory.forget(id);
            mine.msg = 'Слово убрано из повторения.';
            fillMine();
            try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (err2) {}
            return;
          }
          if (b.hasAttribute('data-mine-clear')) {
            if (window.confirm('Убрать из повторения все слова из этого списка (' + mineList().length + ')?')) {
              var n = 0;
              mineList().forEach(function (w) { if (window.Memory) { Memory.forget(w.id); n++; } });
              mine.msg = 'Убрано: ' + n + '.';
              fillMine();
              try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (err3) {}
            }
            return;
          }
        });
      });
  }

  /* ── поиск по шпаргалкам (v137): один движок Search на всё приложение ──
     Раньше здесь прятались куски уже нарисованного раздела: в результатах
     оставались чужие слова, а телефон каждый раз обходил весь DOM.
     Теперь показываем отдельный список найденных СЛОВ: слово · перевод ·
     в каких разделах есть · кнопка 📋 выжимка. Раздел прячется целиком. */
  function applyCheatsFilter() {
    if (!root) return;
    var q = String(state.q || '').replace(/\s+/g, ' ').trim();
    var panel = root.querySelector('#chResults');
    var body = root.querySelector('#chSectionBody');
    var info = root.querySelector('#chSearchInfo');
    var clearBtn = root.querySelector('[data-ch-qclear]');
    if (clearBtn) clearBtn.hidden = !q;
    if (!panel) return;
    if (!q) {
      panel.hidden = true; panel.innerHTML = '';
      if (body) body.hidden = false;
      if (info) { info.textContent = ''; info.classList.remove('none'); }
      try { applyPaging(); } catch (e) {}
      return;
    }
    panel.hidden = false;
    if (body) body.hidden = true;
    var html = '';
    try {
      html = (window.Search && Search.panelHtml) ? Search.panelHtml(q, { limit: 30 }) : '';
    } catch (e) { html = ''; }
    panel.innerHTML = html || '<div class="sr sr-empty">🔎 По «' + esc(q) + '» ничего нет.</div>';
    if (info) { info.textContent = ''; info.classList.remove('none'); }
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
        if (act === 'train') { state.view = 'train'; state.q = ''; startSession(); render(); }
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

  // ⬅ из тренировки возвращает к шпаргалкам, ➡ — снова в тренировку
  if (window.Nav) {
    Nav.register('cheatsRoot', {
      get: function () { return state.view === 'train' ? 'train' : null; },
      syncFab: syncFab,
    back: function () { state.view = 'list'; try { stopAll(); } catch (e) {} render(); },
      forward: function () { state.view = 'train'; render(); }
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var tab19 = document.getElementById('tab19');
    if (!tab19 || !tab19.classList.contains('active')) return;
    if (state.view === 'train') { state.view = 'list'; try { stopAll(); } catch (err) {} render(); }
  });

  try {
    window.addEventListener('prefixesReady', function () {
      _famAll = null; _linkAll = null; _dict = null;
      try { if (document.getElementById('cheatsRoot')) render(); } catch (e) {}
    });
  } catch (e) {}

  /* сколько слов в словаре уже собрано (без запуска сборки) */
  function dictCount() {
    if (_dict) return _dict.words.length;
    if (_dictQueue) return _dictQueue.words.length;
    return 0;
  }
  /* ═══ слова от ИИ и уроков → настоящие карточки разделов ═══════════ */
  function addOwnCards(list, note) {
    if (!window.Memory || !Memory.record) return { added: 0, skipped: 0, places: [] };
    var added = 0, skipped = 0, places = [];
    (list || []).forEach(function (raw) {
      var en = String((raw && (raw.en || raw.word)) || '').replace(/\s+/g, ' ').trim();
      if (!en) return;
      try { if (Memory.knows && Memory.knows(en)) { skipped++; return; } } catch (e) {}
      var card = { en: en, ru: String((raw && raw.ru) || ''), cat: '', kind: readWordKind(en) };
      try {
        if (window.WordCat && WordCat.classify) {
          var r = WordCat.classify(en) || {};
          card.cat = r.cat || (r.cats && r.cats[0]) || '';
          if (r.cats && r.cats.length) { card.cats = r.cats; card.catsLock = true; }
        }
      } catch (e) {}
      if (!card.cat) card.cat = autoCat(en);
      enrichCard(card);
      addWordRecord(card);
      added++;
      (card.cats || [card.cat]).forEach(function (c) { if (c && c !== 'dict' && places.indexOf(c) === -1) places.push(c); });
    });
    if (added && note) { try { if (window.AI && AI.saveArt) AI.saveArt('ai', 'Слова урока → карточки: ' + note, String(added)); } catch (e) {} }
    try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
    return { added: added, skipped: skipped, places: places };
  }

  window.Cheats = { addOwnCards: addOwnCards, dictCount: dictCount, dictWords: dictWordsAll,
    quizDebug: function () { return { pool: quizPool().length, affixes: affixFacts().length, linkers: linkerFacts().length,
      kinds: quiz.items.map(function (x) { return x.kind; }) }; },
    render: render,
    questions: function () { return buildQuestions(); },
    addWordsWithAI: addWordsWithAI,
    addWordsManual: addWordsManual,
    myWords: myWords,
    openMyWords: function () {
      state.section = 'lab'; state.view = 'list'; addw.list = true; addw.editId = null; addw.msg = ''; addw.err = '';
      render();
      try {
        var el = document.querySelector('.lab-add');
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 70, behavior: 'smooth' });
      } catch (e) {}
    },
    back: function () { state.view = 'list'; try { stopAll(); } catch (e) {} render(); },
    view: function () { return state.view; },
    openSection: function (sec, word) {
      var exists = SECTIONS.some(function (x) { return x.id === sec; });
      state.section = exists ? sec : 'core';
      state.view = 'list';
      state.q = '';                 // v137: открыли раздел — строка поиска и результаты убираются
      state.secQ = word ? String(word) : '';   // v143: пришли за словом — остальное свернётся
      render();
      try {
        var el = document.getElementById('cheatsRoot');
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 70, behavior: 'smooth' });
      } catch (e) {}
    },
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
