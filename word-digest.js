// ═══════════════════════════════════════════════════════════════════
// word-digest.js — «📋 Выжимка по слову» (полностью локально, без ИИ и без ключа)
// ───────────────────────────────────────────────────────────────────
// Зачем: по одному слову видно ВСЁ, что приложение знает —
//   • что это (перевод, транскрипция, часть речи);
//   • как меняется (V1 → V2 → V3, цепочки словообразования, формы);
//   • родня и разбор по аффиксам (приставка / суффикс);
//   • связки, ловушки, слова-близнецы, если слово из них;
//   • в какие разделы попадёт и где уже лежит (повторение, свои карточки, избранное).
//
// Публичное API (window.WordDigest):
//   get(word)   — объект со всеми найденными сведениями
//   html(word)  — готовая разметка блока
//   cats(word)  — все подходящие разделы (для «добавить во все»)
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var CAT_LABEL = {
    core: '⭐ Ядро', families: '🌱 Семьи слов', synonyms: '🔁 Синонимы', linkers: '🔗 Связки',
    topics: '🗂 Темы словаря', phrasal: '📓 Фразовые', hubs: '🎁 Сочетания', suffix: '🏷️ Словообразование',
    affixes: '🧬 Приставки и корни', prefixes: '🧬 Приставки и корни', false: '⚠️ Ложные друзья',
    traps: '🇷🇺 Русские ловушки', aux: '🧩 Вспомогательные', life: '🧠 Лайфхаки',
    adjprep: '🧲 Предлог + прил.', grammar: '🧭 Грамматика', dict: '📖 Словарь', mine: '➕ Моё'
  };
  var POS_RU = {
    verb: 'глагол', noun: 'существительное', adjective: 'прилагательное', adverb: 'наречие',
    preposition: 'предлог', pronoun: 'местоимение', conjunction: 'союз', numeral: 'числительное',
    interjection: 'междометие', phrase: 'фраза'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(w) { return String(w == null ? '' : w).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function arr(name) { try { return (typeof window !== 'undefined' && typeof window[name] !== 'undefined') ? window[name] : null; } catch (e) { return null; } }
  // глобальные const из data-файлов не попадают в window — читаем через typeof
  function data(name) {
    try { return (new Function('try { return typeof ' + name + ' !== "undefined" ? ' + name + ' : null; } catch (e) { return null; }'))(); }
    catch (e) { return null; }
  }

  /* ── части словаря ──────────────────────────────────────────────── */
  function fromLesson(w) {
    var L = window.lessonData;
    if (!L || !L.find) return null;
    var r = null;
    try { r = L.find(w); } catch (e) { r = null; }
    if (!r) return null;
    return { ru: r.ru || '', tr: r.tr || '', pos: r.pos || '', ex: r.ex || '', exRu: r.exRu || '', q: r.q || '', qRu: r.qRu || '' };
  }
  function fromDict(w) {
    try {
      if (window.Cheats && window.Cheats.dictWords) {
        var list = window.Cheats.dictWords() || [];
        for (var i = 0; i < list.length; i++) {
          if (norm(list[i].en) === w) return { ru: list[i].ru || '', tr: list[i].tr || '', cat: list[i].cat || '' };
        }
      }
    } catch (e) {}
    return null;
  }

  /* ── глагол: forgot → forget (Past Simple) ──────────────────────── */
  function findVerb(w) {
    var verbs = data('verbs');
    if (!verbs || !verbs.length) return null;
    var forms = ['v1', 'v2', 'v3'];
    for (var i = 0; i < verbs.length; i++) {
      var v = verbs[i];
      for (var f = 0; f < forms.length; f++) {
        var val = String(v[forms[f]] || '').toLowerCase();
        var parts = val.split('/');
        for (var p = 0; p < parts.length; p++) {
          if (parts[p].trim() === w) {
            return { row: v, form: f === 0 ? 'V1 (инфинитив)' : (f === 1 ? 'V2 (прошедшее время)' : 'V3 (причастие)'), base: String(v.v1), isBase: f === 0 };
          }
        }
      }
    }
    return null;
  }

  /* ── родня и формы ──────────────────────────────────────────────── */
  function chains(w) {
    var out = [];
    var list = data('wordChains') || [];
    list.forEach(function (c) {
      if (!c || !c.chain) return;
      var hit = c.chain.some(function (x) { return norm(x) === w; });
      if (hit) out.push({ emoji: c.emoji || '🔗', chain: c.chain.slice(), ru: c.ru || '' });
    });
    return out;
  }
  function builderForms(w) {
    var lists = [data('wordBuilderNotebook') || [], data('wordBuilderKit') || []];
    for (var l = 0; l < lists.length; l++) {
      for (var i = 0; i < lists[l].length; i++) {
        var b = lists[l][i];
        if (!b) continue;
        var base = norm(b.base || b.word || '');
        var forms = Array.isArray(b.forms) ? b.forms : [];
        var pick = function (f, i) {
          if (Array.isArray(f)) return f[i] || '';
          if (!f || typeof f !== 'object') return '';
          return [f.word || f.w, f.affix || f.pre || f.prefix || f.suffix, f.ru || f.trans || f.meaning, f.emoji][i] || '';
        };
        var hitBase = base === w;
        var hitForm = forms.some(function (f) { return norm(pick(f, 0)) === w; });
        if (hitBase || hitForm) {
          return {
            base: b.base || b.word || '', emoji: b.emoji || '', ru: b.ru || '',
            forms: forms.map(function (f) {
              return { word: pick(f, 0), affix: pick(f, 1), ru: pick(f, 2), emoji: pick(f, 3) };
            }).filter(function (f) { return !!f.word; })
          };
        }
      }
    }
    return null;
  }
  function roots(w) {
    var out = [];
    (data('wordRoots') || []).forEach(function (r) {
      if (!r || !r.words) return;
      var mine = r.words.filter(function (x) { return x && norm(x.word) === w; })[0];
      if (mine) out.push({ root: r.root, meaning: r.meaning || '', topic: r.topic || '', word: mine });
    });
    return out;
  }
  function prefixWords(w) {
    var out = [];
    (data('prefixes') || []).forEach(function (p) {
      if (!p || !p.words) return;
      p.words.forEach(function (x) {
        if (x && norm(x.word) === w) out.push({ affix: p.affix || p.id, meaning: p.meaning || '', emoji: p.emoji || '🧬' });
      });
    });
    return out;
  }

  /* ── разбор по аффиксам ────────────────────────────────────────── */
  function splitAffix(w) {
    var res = { prefix: null, suffix: null };
    var pref = (data('prefixes') || []).filter(function (p) { return p && p.type !== 'suffix' && p.affix; })
      .map(function (p) { return { affix: String(p.affix).replace(/-+$/, ''), meaning: p.meaning || '', emoji: p.emoji || '🧬' }; })
      .filter(function (p) { return p.affix.length >= 2 && w.indexOf(p.affix) === 0 && w.length > p.affix.length + 2; })
      .sort(function (a, b) { return b.affix.length - a.affix.length; });
    if (pref.length) res.prefix = pref[0];
    var suf = [];
    (data('suffixCheatsheet') || []).forEach(function (g) {
      (g.suffixes || []).forEach(function (s) {
        var clean = String(s).replace(/^-+/, '');
        if (clean.length >= 2 && w.length > clean.length + 2 && w.slice(-clean.length) === clean) {
          suf.push({ affix: '-' + clean, pos: g.pos || '', name: g.name || '' });
        }
      });
    });
    suf.sort(function (a, b) { return b.affix.length - a.affix.length; });
    if (suf.length) res.suffix = suf[0];
    return res;
  }

  /* ── связки / ловушки / близнецы ───────────────────────────────── */
  function linkers(w) {
    var out = [];
    ['usefulLinkers', 'essayLinkers', 'discourseMarkers'].forEach(function (n) {
      (data(n) || []).forEach(function (l) {
        if (l && norm(l.en) === w) out.push({ en: l.en, ru: l.ru || '', usage: l.usage || l.group || '', emoji: l.emoji || '🔗' });
      });
    });
    return out;
  }
  function pairs(w) {
    var out = [];
    ['trapPairs', 'twinWords', 'confusingVerbs'].forEach(function (n) {
      (data(n) || []).forEach(function (p) {
        if (!p) return;
        var L = p.left || {}, R = p.right || {};
        if (norm(L.word) === w || norm(R.word) === w) {
          var other = norm(L.word) === w ? R : L;
          out.push({ title: p.title || (L.word + ' vs ' + R.word), rule: p.rule || '', other: other.word || '', otherRu: other.meaning || '' });
        }
      });
    });
    return out;
  }

  /* ── разделы и «где уже есть» ──────────────────────────────────── */
  function cats(w) {
    var out = [];
    try { out = (window.WordCat && WordCat.allCats) ? WordCat.allCats(w) : []; } catch (e) { out = []; }
    if (!out.length) { try { var cc = WordCat.classify(w); out = (cc.cats || [cc.cat]).slice(); } catch (e) {} }
    /* v143: даже если слова нет в разделах — морфология говорит,
       куда оно годится: re- → приставки, -able → словообразование,
       rely/reliably/reliability → семьи. Без ИИ. */
    try { placesOf(w).forEach(function (c) { if (out.indexOf(c) === -1) out.push(c); }); } catch (e) {}
    out = out.map(function (c) { return c === 'prefixes' ? 'affixes' : c; })
      .filter(function (c) { return c && c !== 'mine'; });
    /* убираем повторы после преобразования */
    var seen = {};
    return out.filter(function (c) { if (seen[c]) return false; seen[c] = 1; return true; });
  }
  function where(w) {
    var res = { srs: null, myCards: [], fav: false };
    function pushSec(sec) {
      sec = String(sec || '');
      if (sec && sec !== 'mine' && res.myCards.indexOf(sec) === -1) res.myCards.push(sec);
    }
    try {
      var cards = (window.Memory && Memory.allCards) ? Memory.allCards() : [];
      for (var i = 0; i < cards.length; i++) {
        if (norm(cards[i].en) === w) {
          res.srs = cards[i];
          pushSec(cards[i].cat);
          (cards[i].cats || []).forEach(pushSec);
          break;
        }
      }
    } catch (e) {}
    /* свои карточки разделов: совпадение по заголовку карточки ИЛИ слово внутри
       её пунктов (items/pairs/words) — и то и другое «где уже есть» */
    try {
      if (window.MyCards && MyCards.all && MyCards.sections) {
        var stripH = function (v) { return norm(String(v || '').replace(/^-+|-+$/g, '')); };
        MyCards.sections.forEach(function (sec) {
          if (res.myCards.indexOf(sec) !== -1) return;
          (MyCards.all(sec) || []).forEach(function (x) {
            if (res.myCards.indexOf(sec) !== -1 || !x) return;
            var heads = [x.forWord, x.base, x.en, x.aux, x.verb, x.w, x.adj, x.badge, x.title_en, x.title, x.affix, x.root];
            for (var i = 0; i < heads.length; i++) {
              if (heads[i] && stripH(heads[i]) === w) { pushSec(sec); return; }
            }
            var hit = false;
            ['items', 'pairs', 'words'].forEach(function (k) {
              (x[k] || []).forEach(function (it) {
                if (it && norm(it.w || it.word || it.en || it.to || it.pv || '') === w) hit = true;
              });
            });
            if (!hit) {
              /* карточки без штампа forWord: слово целиком в примере/тексте (лайфхаки) */
              try {
                var rx = new RegExp('\\b' + String(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
                if (rx.test([x.ex, x.text, x.title, x.note, x.meaning].join(' '))) hit = true;
              } catch (e) {}
            }
            if (hit) pushSec(sec);
          });
        });
      }
    } catch (e) {}
    try {
      if (window.Favorites && window.Favorites.list) {
        res.fav = (Favorites.list() || []).some(function (f) { return norm(f && (f.title || f.en)) === w; });
      }
    } catch (e) {}
    return res;
  }

  /* ═══ что об этом слове есть в самих разделах шпаргалок ═══════════
     Раньше выжимка смотрела только темы и сноски — из-за этого связки,
     лайфхаки, предлог+прил., ложные друзья в неё не попадали. */
  var SEC_INDEX = null;
  /* v130: после порционной сборки словаря пересобираем индекс разделов */
  try { window.addEventListener('cheatsDictReady', function () { try { SEC_INDEX = null; } catch (e) {} }); } catch (e) {}

  function buildSecIndex() {
    if (SEC_INDEX) return SEC_INDEX;
    var idx = [];
    function push(sec, en, ru, note, ex, exru, extra) {
      if (!en && !note) return;
      idx.push({ sec: sec, en: String(en || ''), ru: ru || '', note: note || '', ex: ex || '', exru: exru || '', extra: extra || '' });
    }
    (data('LINKERS') || []).forEach(function (g) {
      (g.items || []).forEach(function (it) {
        push('linkers', it.en, it.ru, (g.fn || '') + (it.note ? ' · ' + it.note : ''), it.ex, it.exru);
      });
    });
    (data('ADJ_PREP') || []).forEach(function (g) {
      (g.items || []).forEach(function (it) {
        push('adjprep', it.adj, it.ru, 'предлог ' + g.prep, it.ex, it.exru);
      });
    });
    (data('PHRASAL_NOTE') || []).forEach(function (g) {
      (g.items || []).forEach(function (it) {
        push('phrasal', it.pv, it.ru, 'от ' + g.verb, it.ex, it.exru);
      });
    });
    (data('SYNONYM_SETS') || []).forEach(function (g) {
      (g.items || []).forEach(function (it) {
        push('synonyms', it.w, it.ru, 'синоним к «' + g.base + '»', it.ex, '');
      });
    });
    (data('WORD_FAMILIES') || []).forEach(function (g) {
      /* сам корень семьи тоже индексируем — иначе «care» не находился, а «careful» находился */
      if (g.base) push('families', g.base, g.ru || '', 'корень семьи', '', '', g.base);
      (g.forms || []).forEach(function (f) {
        push('families', f.word, f.ru, (f.affix ? f.affix + ' от ' : 'от ') + g.base, '', '', g.base);
      });
    });
    (data('SUFFIX_SETS') || []).forEach(function (g) {
      (g.pairs || []).forEach(function (pr) {
        push('suffix', pr.to, pr.ru, (g.badge || '') + ' · ' + (g.title || ''), '', '', pr.from);
      });
    });
    (data('FALSE_FRIENDS') || []).forEach(function (f) {
      push('false', f.w, f.ru, f.note, f.ex, f.exru);
    });
    (data('AUX_CHEATS') || []).forEach(function (a) {
      var ex0 = (a.examples && a.examples[0]) || {};
      push('aux', a.aux, a.sense, a.whoRu, ex0.h || '', ex0.ru || '');
    });
    (data('LIFEHACKS') || []).forEach(function (h) {
      push('life', h.ex || h.title || '', h.text || '', h.title || '', h.ex || '', '', h.tag || '');
    });
    (data('RU_TRAPS') || []).forEach(function (t) {
      push('traps', t.right || '', t.ru || '', t.why || '', t.wrong || '', '', '');
    });
    (data('PHRASAL100') || []).forEach(function (x) {
      if (x && x.w) push('phrasal', x.w, x.ru || '', '', x.ex || '', x.exru || '');
    });
    (data('GRAMMAR_THEMES') || []).forEach(function (t) {
      (t.rules || []).forEach(function (r) {
        push('grammar', r.title || '', r.ru || '', r.formula || '', r.ex || '', r.exru || '', (r.extra || []).join(' '));
      });
    });
    SEC_INDEX = idx;
    return idx;
  }
  /* совпадения по слову (для выжимки и для поиска) */
  var SEC_CACHE = {};
  /* v137: разделяем «само слово» и «упоминается в примере» —
     иначе в выжимку попадали чужие слова и она превращалась в кашу. */
  function secSplit(word) {
    var w = norm(word);
    if (!w) return { exact: [], mentions: [] };
    if (SEC_CACHE[w]) return SEC_CACHE[w];
    var out = { exact: [], mentions: [] };
    buildSecIndex().forEach(function (e) {
      var parts = norm(e.en).split(/[\s\/,]+/);
      if (norm(e.en) === w || parts.indexOf(w) !== -1) { out.exact.push(e); return; }
      var hay = norm(e.note) + ' ' + norm(e.ex) + ' ' + norm(e.extra) + ' ' + norm(e.ru);
      var re = new RegExp('(^|[^a-zа-я])' + w.replace(/[^a-zа-я\- ]/g, '') + '([^a-zа-я]|$)', 'i');
      if (re.test(hay)) out.mentions.push(e);
    });
    if (Object.keys(SEC_CACHE).length > 500) SEC_CACHE = {};
    SEC_CACHE[w] = out;
    return out;
  }
  function secCards(word) { return secSplit(word).exact; }

  /* ── сборка ────────────────────────────────────────────────────── */
  function mergeCats(list, w) {
    var out = (list || []).slice();
    secCards(w).forEach(function (e) {
      if (out.indexOf(e.sec) === -1) out.push(e.sec);
    });
    return out;
  }

  function get(word) {
    var w = norm(word);
    if (!w) return null;
    var verb = findVerb(w);
    var base = verb ? verb.base : (builderForms(w) ? norm(builderForms(w).base) : w);
    var lesson = fromLesson(w) || (base !== w ? fromLesson(base) : null);
    var dict = fromDict(w) || (base !== w ? fromDict(base) : null);
    var out = {
      word: w,
      base: base,
      verb: verb,
      lesson: lesson,
      dict: dict,
      ru: (lesson && lesson.ru) || (dict && dict.ru) || (verb && verb.row.trans) || '',
      tr: (lesson && lesson.tr) || (dict && dict.tr) || '',
      pos: (lesson && lesson.pos) || '',
      examples: verb ? [
        { en: verb.row.ex1 || '', ru: verb.row.tr1 || '' },
        { en: verb.row.ex2 || '', ru: verb.row.tr2 || '' },
        { en: verb.row.ex3 || '', ru: verb.row.tr3 || '' }
      ].filter(function (x) { return x.en; }) : (lesson && lesson.ex ? [{ en: lesson.ex, ru: lesson.exRu || '' }] : []),
      question: lesson && lesson.q ? { en: lesson.q, ru: lesson.qRu || '' } : null,
      chains: chains(w),
      builder: builderForms(w),
      roots: roots(w),
      prefixWords: prefixWords(w),
      affix: splitAffix(w),
      linkers: linkers(w),
      pairs: pairs(w),
      // у формы слова (forgot) своих разделов нет — показываем разделы базового (forget)
      cats: mergeCats((cats(w).length ? cats(w) : (base !== w ? cats(base) : [])), w),
      secs: secCards(w),
      mentions: secSplit(w).mentions,
      where: where(w),
      inBase: false
    };
    /* свои размещения (память + свои карточки разделов) — тоже «куда попадёт»:
       раздел, куда слово положила сама пользователь, в выжимке виден наравне
       со встроенными (раньше aux и прочие свои места терялись) */
    try {
      (out.where.myCards || []).forEach(function (c) {
        if (out.cats.indexOf(c) === -1) out.cats.push(c);
      });
    } catch (e) {}
    if (!out.ru && out.secs.length) {                 // v137: перевод из разделов
      var withRu = out.secs.filter(function (x) { return x.ru; })[0];
      if (withRu) out.ru = withRu.ru;
    }
    if (!out.examples.length && out.secs.length) {
      /* берём настоящий пример, а не цепочку «care → careful → carefully» */
      var withEx = out.secs.filter(function (x) { return x.ex && !/→/.test(x.ex); })[0];
      if (withEx) out.examples = [{ en: withEx.ex, ru: withEx.exru || '' }];
    }
    out.examples = (out.examples || []).filter(function (x) { return x.en && !/→/.test(x.en); });
    out.inBase = !!(out.lesson || out.dict || out.verb || out.builder || out.chains.length ||
      out.linkers.length || out.pairs.length || out.cats.length || out.prefixWords.length ||
      out.roots.length || out.secs.length);
    return out;
  }

  /* родня слова: формы от корня + члены цепочки (без самого слова) */
  function familyWords(word) {
    var d = get(word);
    if (!d) return [];
    var seen = {}, out = [];
    function push(w, ru) {
      var k = norm(w);
      if (!k || k === d.word || seen[k]) return;
      seen[k] = 1;
      out.push({ word: w, ru: ru || '' });
    }
    if (d.builder) d.builder.forms.forEach(function (f) { push(f.word, f.ru); });
    d.chains.forEach(function (c) { c.chain.forEach(function (x) { push(x, ''); }); });
    return out;
  }

  /* ── v139: НАБОР СЛОВА ────────────────────────────────────────────
     Лаборатория должна не «добавить одно слово», а собрать всю семью:
     happy → unhappy, happiness, happily, unhappiness…  Работает без ИИ:
     генерируем формы по приставкам/суффиксам и ОСТАВЛЯЕМ ТОЛЬКО те,
     что реально есть в словаре приложения. */
  var _dictSet = null, SET_CACHE = {}, _known = null;
  function dictSet() {
    if (_dictSet) return _dictSet;
    var m = {};
    try {
      (window.Cheats && Cheats.dictWords ? Cheats.dictWords() : []).forEach(function (w) {
        var k = norm(w && w.en);
        if (k) m[k] = w.ru || '';
      });
    } catch (e) {}
    _dictSet = m;
    return m;
  }
  /* большой список слов: словарь приложения + таблица произношения (8253 слова)
     → понимаем, существует ли сгенерированная форма вообще */
  function knownSet() {
    if (_known) return _known;
    var m = {};
    try {
      (window.dictionary || []).forEach(function (row) {
        var parts = String(row).split('|');
        var k = norm(parts[0]);
        if (k) m[k] = parts[1] || '';
      });
    } catch (e) {}
    var d = dictSet();
    Object.keys(d).forEach(function (k) { if (!m[k]) m[k] = d[k]; });
    try {
      var ipa = window.IPA_CMU || {};
      Object.keys(ipa).forEach(function (k) { if (m[k] === undefined) m[k] = ''; });
    } catch (e) {}
    /* v143: частотный список (47 000 слов) — иначе «reliable», «distraction»
       считались несуществующими и семья не собиралась */
    try {
      if (window.WordList && window.WordList.all) {
        var wl = window.WordList.all();
        Object.keys(wl).forEach(function (k) { if (m[k] === undefined) m[k] = ''; });
      }
    } catch (e) {}
    _known = m;
    return m;
  }
  function exists(w) { var m = knownSet(); return m[norm(w)] !== undefined; }
  function invalidateSet() { _dictSet = null; _known = null; SET_CACHE = {}; }

  var SUF = [
    ['-er', 'сущ.: тот, кто делает'], ['-or', 'сущ.: деятель'], ['-ist', 'сущ.: специалист'],
    ['-ness', 'сущ.: качество'], ['-ity', 'сущ.: качество'], ['-ance', 'сущ.: состояние'],
    ['-ment', 'сущ.: результат'], ['-ship', 'сущ.: связь/статус'], ['-tion', 'сущ.: процесс'],
    ['-able', 'прил.: который можно'], ['-ably', 'наречие от -able'], ['-ability', 'сущ.: способность'],
    ['-ance', 'сущ.: состояние'], ['-ant', 'сущ./прил.: действующий'],
    ['-ful', 'прил.: полный чего-то'], ['-less', 'прил.: без чего-то'],
    ['-ous', 'прил.: обладающий'], ['-ish', 'прил.: слегка такой'], ['-al', 'прил.: относящийся'],
    ['-ly', 'наречие'], ['-ing', 'причастие / -ние'], ['-ed', 'причастие: сделанный'],
    ['-en', 'глагол: сделать таким']
  ];
  var PRE = ['un', 're', 'dis', 'mis', 'over', 'under', 'pre', 'post', 'non', 'de', 'co', 'in', 'im'];

  /* варианты написания при прибавлении суффикса */
  function sufCands(stem, sfx) {
    var core = String(sfx).replace(/^-+/, '');
    var out = [stem + core];
    if (/y$/.test(stem)) out.push(stem.slice(0, -1) + 'i' + core);          // happy → happiness
    if (/e$/.test(stem) && /^[aeiou]/.test(core)) out.push(stem.slice(0, -1) + core); // create → creation (не carly)
    if (/[^aeiou][aeiou][bdgklmnprt]$/.test(stem)) out.push(stem + stem.slice(-1) + core); // big → bigger
    if (/tion$/.test(core)) {
      out.push(stem + 't' + core);                                         // act → action
      if (/e$/.test(stem)) out.push(stem.slice(0, -1) + 'at' + core);       // create → creation
    }
    if (/able$/.test(core) && /e$/.test(stem)) out.push(stem.slice(0, -1) + 'able');
    return out;
  }

  /* набор: само слово + родня из базы + сгенерированные и ПРОВЕРЕННЫЕ формы */
  function wordSet(word) {
    var w = norm(word);
    if (!w) return [];
    if (SET_CACHE[w]) return SET_CACHE[w];
    var dict = knownSet();
    var seen = {}, list = [];
    function push(en, affix, kind, ru) {
      var k = norm(en);
      if (!k || seen[k]) return;
      seen[k] = 1;
      list.push({ en: en, affix: affix || '', kind: kind || 'form', ru: ru || dict[k] || '', inDict: dict[k] !== undefined });
    }
    push(w, '', 'base', dict[norm(w)] || '');
    /* 1. родня из базы приложения */
    familyWords(w).forEach(function (f) { push(f.word, '', 'family', f.ru); });
    /* 2. корень: following → follow, unhappy → happy, distraction → distract */
    var root = rootOf(w);
    if (root !== w) push(root, '', 'root');
    /* 3. формы от корня — только реально существующие слова */
    var stem = root;
    SUF.forEach(function (pr) {
      var sfx = pr[0], hint = pr[1];
      sufCands(stem, sfx).forEach(function (cand) {
        if (dict[cand] !== undefined) push(cand, sfx, 'suffix', dict[cand]);
      });
    });
    /* 4. приставки от корня */
    PRE.forEach(function (pre) {
      var cand = pre + stem;
      var alt = pre === 'in' ? 'im' + stem : (pre === 'im' ? 'in' + stem : '');
      if (dict[cand] !== undefined) push(cand, pre + '-', 'prefix', dict[cand]);
      if (alt && dict[alt] !== undefined) push(alt, pre + '-', 'prefix', dict[alt]);
    });
    /* 5. приставка + суффикс: unhappiness */
    PRE.slice(0, 6).forEach(function (pre) {
      list.slice(1).forEach(function (f) {
        if (f.kind === 'base' || f.kind === 'root') return;      // приставка + форма
        var cand = pre + f.en;
        if (dict[cand] !== undefined) push(cand, pre + '- + ' + f.affix, 'both', dict[cand]);
      });
    });
    list.sort(function (a, b) {
      var rank = { base: 0, root: 1, family: 2, suffix: 3, prefix: 3, both: 4, form: 5 };
      return (rank[a.kind] || 5) - (rank[b.kind] || 5) || a.en.length - b.en.length;
    });
    var res = list.slice(0, 16);
    if (Object.keys(SET_CACHE).length > 200) SET_CACHE = {};
    SET_CACHE[w] = res;
    return res;
  }

  function chipList(list, cls) {
    return list.map(function (x) { return '<span class="wd-chip ' + (cls || '') + '">' + x + '</span>'; }).join('');
  }
  /* ➕ добавить всю родню в словарь и разделы (одна кнопка) */
  function famBtn(word, selectable) {
    var list = wordSet(word).filter(function (x) { return x.kind !== 'base'; });
    if (!list.length) return '';
    if (selectable) {
      /* в лаборатории набор можно проверить: каждое слово с галочкой,
         кнопка считает только отмеченные */
      return '<div class="wd-picks">' +
        '<div class="wd-picks-cap">Проверь набор: сними галочку — слово не добавится' +
          '<button type="button" class="wd-allbtn" data-wd-pickall="1">все</button>' +
          '<button type="button" class="wd-allbtn" data-wd-pickall="0">никуда</button></div>' +
        list.map(function (x) {
          return '<label class="wd-pick"><input type="checkbox" data-wd-pick="' + esc(x.en) + '" checked>' +
            '<span class="wd-pick-w">' + sayBtn(x.en) + '<b>' + esc(x.en) + '</b>' +
            (x.affix ? ' <i>' + esc(x.affix) + '</i>' : (x.kind === 'root' ? ' <i>основа</i>' : '')) + '</span>' +
            '<span class="wd-pick-ru ru">' + esc(x.ru || '') + '</span></label>';
        }).join('') + '</div>' +
        '<button type="button" class="lab-btn wd-fambtn" data-wd-fam="' + esc(word) + '">' +
        '➕ Добавить выбранное — ' + list.length + ' ' + plural(list.length) + '</button>';
    }
    return '<button type="button" class="lab-btn wd-fambtn" data-wd-fam="' + esc(word) + '">' +
      '➕ Добавить весь набор — ' + list.length + ' ' + plural(list.length) + ' в словарь и разделы</button>';
  }
  function plural(n) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'слово';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'слова';
    return 'слов';
  }

  /* озвучка: кнопка 🔊 у слова — раньше sayBtn смотрел в window.sayText,
     которого нет (аудио даёт window.speakText), поэтому кнопка не рендерилась
     вовсе. Теперь кнопка — data-wd-say + один делегированный обработчик */
  function sayBtn(word) {
    var w = String(word || '').trim();
    if (!w) return '';
    return '<button type="button" class="wd-say lab-say" data-wd-say="' + esc(w) + '" title="Прослушать">🔊</button>';
  }
  function sayable(en) {
    var s = String(en || '').trim();
    return !!s && s.length <= 80 && s.indexOf('→') === -1 && /[A-Za-z]/.test(s);
  }
  try {
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-wd-say]') : null;
      if (!b) return;
      e.preventDefault(); e.stopPropagation();
      try { if (window.speakText) window.speakText(b.getAttribute('data-wd-say')); } catch (err) {}
    }, true);
  } catch (e) {}

  /* ── полная информация по разделам: карточка КАЖДОГО раздела, где слово есть ──
     Раньше выжимка показывала свёрнутую таблицу (один пример, часть заметок),
     а разделы вне secIndex (темы, ядро, сочетания, приставки) не попадали вовсе. */
  function wdLine(en, ru, note, ex, exru, hot) {
    return '<div class="wd-sec-line' + (hot ? ' wd-sec-hot' : '') + '">' +
      (en ? '<b>' + esc(en) + '</b>' + (sayable(en) ? sayBtn(en) : '') : '') + (ru ? ' — ' + esc(ru) : '') +
      (note ? ' <span class="wd-sec-note">' + esc(note) + '</span>' : '') +
      (ex ? '<div class="wd-sec-ex">' + esc(ex) + (exru ? ' <span>' + esc(exru) + '</span>' : '') + '</div>' : '') + '</div>';
  }
  function wdHead(txt) { return txt ? '<div class="wd-sec-head">' + esc(txt) + '</div>' : ''; }
  function wdMore(n) { return n > 0 ? '<div class="wd-sec-note">…и ещё ' + n + '</div>' : ''; }
  function wdLines(arr, make, cap) {
    var a = arr || [], lim = Math.min(a.length, cap || 14), out = '';
    for (var i = 0; i < lim; i++) out += make(a[i]);
    return out + wdMore(a.length - lim);
  }
  function wdStrip(v) { return norm(String(v || '').replace(/^-+|-+$/g, '')); }
  function cardHitsWord(x, w) {
    if (!x) return false;
    /* forWord — слово, для которого карточку собрали в лаборатории: у лайфхака
       и синонимов своего поля со словом может не быть (title по-русски, base — ядро
       группы), без штампа выжимка такую карточку не узнавала */
    var heads = [x.forWord, x.base, x.en, x.aux, x.verb, x.w, x.adj, x.badge, x.title_en, x.title, x.affix, x.root];
    for (var i = 0; i < heads.length; i++) { if (heads[i] && wdStrip(heads[i]) === w) return true; }
    var hit = false;
    ['items', 'pairs', 'words'].forEach(function (k) {
      (x[k] || []).forEach(function (it) {
        if (it && norm(it.w || it.word || it.en || it.to || it.pv || '') === w) hit = true;
      });
    });
    if (hit) return true;
    /* фолбэк для карточек, созданных до штампа: слово целиком внутри примера/текста */
    try {
      var rx = new RegExp('\\b' + String(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
      var t = [x.ex, x.text, x.title, x.note, x.meaning].join(' ');
      if (t && rx.test(t)) return true;
    } catch (e) {}
    return false;
  }
  function ownCardLines(x) {
    var head = x.base || x.en || x.aux || x.verb || x.w || x.adj || x.badge || x.title_en || x.title || x.affix || x.root || '';
    var out = wdLine(head, x.ru || x.meaning || x.right || x.sense || '', x.note || '', x.ex || '', x.exru || '', false);
    ['items', 'pairs', 'words'].forEach(function (k) {
      out += wdLines(x[k] || [], function (it) {
        /* у карточек тем пункты — {en, ru}: без it.en выжимка показывала только перевод */
        return wdLine(it.w || it.word || it.en || it.pv || it.to || '', it.ru || it.trans || '', '', it.ex || '', it.exru || '', false);
      }, 14);
    });
    return out;
  }
  function richSynonyms(w) {
    var out = '';
    (data('SYNONYM_SETS') || []).forEach(function (g) {
      if (!g || !((g.base && norm(g.base) === w) || (g.items || []).some(function (it) { return norm(it.w) === w; }))) return;
      out += wdHead((g.emoji ? g.emoji + ' ' : '') + 'база: ' + (g.base || '') + (g.ru ? ' — ' + g.ru : ''));
      out += wdLines(g.items || [], function (it) {
        return wdLine(it.w, it.ru || '', '', it.ex || '', '', norm(it.w) === w);
      }, 14);
    });
    return out;
  }
  function richSuffix(w) {
    var out = '';
    (data('SUFFIX_SETS') || []).forEach(function (g) {
      if (!g || !(g.pairs || []).some(function (pr) { return norm(pr.to) === w; })) return;
      out += wdHead(((g.badge || '') + ' · ' + (g.title || '')).replace(/^ · | · $/g, ''));
      out += wdLines(g.pairs || [], function (pr) {
        return wdLine(pr.from + ' → ' + pr.to, pr.ru || '', '', '', '', norm(pr.to) === w);
      }, 14);
    });
    return out;
  }
  function richPhrasal(w) {
    var out = '';
    (data('PHRASAL_NOTE') || []).forEach(function (g) {
      if (!g) return;
      var hitVerb = norm(g.verb) === w;
      var hitItem = (g.items || []).some(function (it) { return norm(it.pv) === w; });
      if (!hitVerb && !hitItem) return;
      out += wdHead((g.emoji ? g.emoji + ' ' : '') + (g.verb || '') + (g.ru ? ' — ' + g.ru : '') + (g.ipa ? ' · ' + g.ipa : ''));
      out += wdLines(g.items || [], function (it) {
        return wdLine(it.pv, it.ru || '', '', it.ex || '', it.exru || '', norm(it.pv) === w);
      }, 14);
    });
    (data('PHRASAL100') || []).forEach(function (x) {
      if (!x || norm(x.w) !== w) return;
      out += wdLine(x.w, x.ru || '', '', x.ex || '', x.exru || '', true);
    });
    return out;
  }
  function richFamilies(w) {
    var out = '';
    (data('WORD_FAMILIES') || []).forEach(function (g) {
      if (!g || !((g.base && norm(g.base) === w) || (g.forms || []).some(function (f) { return norm(f.word) === w; }))) return;
      out += wdHead((g.emoji ? g.emoji + ' ' : '') + 'семья «' + (g.base || '') + '»' + (g.ru ? ' — ' + g.ru : ''));
      out += wdLines(g.forms || [], function (f) {
        return wdLine(f.word, f.ru || '', f.affix || '', '', '', norm(f.word) === w);
      }, 16);
    });
    return out;
  }
  function richLinkers(w) {
    var out = '';
    (data('LINKERS') || []).forEach(function (g) {
      if (!g) return;
      (g.items || []).forEach(function (it) {
        if (!it || norm(it.en) !== w) return;
        out += wdLine(it.en, it.ru || '', ((g.emoji || '🔗') + ' ' + (g.fn || '') + (it.note ? ' · ' + it.note : '')).trim(), it.ex || '', it.exru || '', true);
      });
    });
    ['usefulLinkers', 'essayLinkers', 'discourseMarkers'].forEach(function (n) {
      (data(n) || []).forEach(function (it) {
        if (!it || norm(it.en) !== w) return;
        out += wdLine(it.en, it.ru || '', it.usage || it.group || it.note || '', it.ex || it.example || '', it.exru || '', true);
      });
    });
    return out;
  }
  function richAdjPrep(w) {
    var out = '';
    (data('ADJ_PREP') || []).forEach(function (g) {
      if (!g) return;
      (g.items || []).forEach(function (it) {
        if (!it || norm(it.adj) !== w) return;
        out += wdLine(it.adj + (it.part ? ' ' + it.part : ''), it.ru || '', 'предлог ' + (g.prep || ''), it.ex || '', it.exru || '', true);
      });
    });
    return out;
  }
  function richFalse(w) {
    var out = '';
    (data('FALSE_FRIENDS') || []).forEach(function (f) {
      if (!f || norm(f.w) !== w) return;
      out += wdLine(f.w, f.ru || '', f.note || '', f.ex || '', f.exru || '', true);
    });
    return out;
  }
  function richTraps(w) {
    var out = '';
    (data('RU_TRAPS') || []).forEach(function (t) {
      if (!t || norm(t.right) !== w) return;
      out += wdLine(t.right, t.ru || '', t.why || '', t.wrong ? ('не «' + t.wrong + '»') : '', '', true);
    });
    return out;
  }
  function richLife(w) {
    var out = '';
    (data('LIFEHACKS') || []).forEach(function (h) {
      if (!h) return;
      var en0 = h.ex || h.title || '';
      var parts = norm(en0).split(/[\s\/,]+/);
      if (norm(en0) !== w && parts.indexOf(w) === -1) return;
      out += wdHead((h.emoji ? h.emoji + ' ' : '') + (h.title || '') + (h.tag ? ' · ' + h.tag : ''));
      out += wdLine(en0, h.text || '', '', '', '', true);
    });
    return out;
  }
  function richGrammar(w) {
    var out = '', hits = 0, rx;
    try { rx = new RegExp('(^|[^a-z\u0430-\u044f])' + String(w).replace(/[^a-z\u0430-\u044f ]/g, '') + '([^a-z\u0430-\u044f]|$)', 'i'); } catch (e) { rx = null; }
    if (!rx) return '';
    (data('GRAMMAR_THEMES') || []).forEach(function (t) {
      (t.rules || []).forEach(function (r) {
        var hay = [r.title, r.formula, r.ex, (r.extra || []).join(' ')].join(' ');
        if (!rx.test(hay) && norm(r.title) !== w) return;
        if (hits >= 4) { hits++; return; }
        hits++;
        out += wdHead((r.emoji ? r.emoji + ' ' : '') + (r.n ? (('0' + r.n).slice(-2) + ' · ') : '') + (r.title || '') +
          (t.title_ru ? ' · ' + t.title_ru : ''));
        out += wdLine(r.formula || r.title || '', r.ru || '', (r.extra || []).join(' · '), r.ex || '', r.exru || '', false);
      });
    });
    return out + (hits > 4 ? wdMore(hits - 4) : '');
  }
  function richAux(w) {
    var out = '';
    (data('AUX_CHEATS') || []).forEach(function (a) {
      if (!a || norm(a.aux) !== w) return;
      out += wdHead((a.emoji ? a.emoji + ' ' : '') + 'вспомогательный «' + (a.aux || '') + '»' + (a.sense ? ' — ' + a.sense : ''));
      if (a.whoRu) out += wdLine('', a.whoRu, '', '', '', false);
      out += wdLines(a.examples || [], function (ex) {
        return wdLine('', '', '', ex.h || ex.en || '', ex.ru || '', false);
      }, 8);
    });
    return out;
  }
  function richTopics(w) {
    var out = '';
    (data('TOPIC_SETS') || []).forEach(function (t) {
      if (!t || !(t.items || []).some(function (it) { return norm(it.en || it) === w; })) return;
      out += wdHead((t.emoji ? t.emoji + ' ' : '') + (t.title || ''));
      out += wdLines(t.items || [], function (it) {
        var en = it.en || it || '', ru = it.ru || '';
        return wdLine(en, ru, '', '', '', norm(en) === w);
      }, 30);
    });
    return out;
  }
  function richCore(w) {
    var out = '';
    (data('CORE_WORDS') || []).forEach(function (x) {
      if (!x || norm(x.en) !== w) return;
      var band = ((data('CORE_BANDS') || []).filter(function (b) { return b && b.n === x.band; })[0]) || null;
      out += wdLine(x.en, x.ru || '', band ? ((band.emoji || '') + ' ' + (band.title || '')).trim() : '', '', '', true);
    });
    return out;
  }
  function richHubs(w) {
    var out = '';
    var posters = data('VOCAB_POSTERS') || data('POSTER_CARDS') || [];
    (posters || []).forEach(function (p) {
      if (!p || !(p.items || []).some(function (it) { return norm(it.w || it.en || '') === w; })) return;
      out += wdHead((p.emoji ? p.emoji + ' ' : '') + (p.title_en || p.title || '') + (p.title_ru ? ' — ' + p.title_ru : ''));
      out += wdLines(p.items || [], function (it) {
        var en = it.w || it.en || '';
        return wdLine(en, it.ru || '', '', it.ex || '', it.exru || '', norm(en) === w);
      }, 14);
    });
    return out;
  }
  function richAffixes(w, d) {
    var out = '';
    var pre = d && d.affix ? d.affix.prefix : null;
    var suf = d && d.affix ? d.affix.suffix : null;
    (data('prefixes') || []).forEach(function (p) {
      if (!p) return;
      var aff = wdStrip(p.affix || p.id || '');
      var hitWord = (p.words || []).some(function (x) { return x && norm(x.word) === w; });
      var hitAff = (pre && wdStrip(pre.affix) === aff) || (suf && p.type === 'suffix' && wdStrip(suf.affix) === aff);
      if (!hitWord && !hitAff) return;
      out += wdHead((p.emoji || '🧬') + ' ' + (p.affix || p.id || '') + (p.meaning ? ' — ' + p.meaning : ''));
      out += wdLines(p.words || [], function (x) {
        return wdLine(x.word, x.trans || x.ru || '', '', x.ex || '', '', norm(x.word) === w);
      }, 8);
    });
    (data('wordRoots') || []).forEach(function (r) {
      if (!r) return;
      var hitWord = (r.words || []).some(function (x) { return x && norm(x.word) === w; });
      if (!hitWord && norm(r.root) !== w) return;
      out += wdHead((r.emoji || '🧬') + ' корень -' + (r.root || '') + '-' + (r.meaning ? ' — ' + r.meaning : ''));
      out += wdLines(r.words || [], function (x) {
        return wdLine(x.word, x.trans || x.ru || '', '', x.ex || '', '', norm(x.word) === w);
      }, 8);
    });
    if (suf) {
      (data('suffixCheatsheet') || []).forEach(function (g) {
        if (!g || !(g.suffixes || []).some(function (x) { return wdStrip(x) === wdStrip(suf.affix); })) return;
        out += wdLine(suf.affix, '', ((g.pos || '') + ' ' + (g.name || '')).trim(), '', '', true);
      });
    }
    return out;
  }
  function secRichBlocks(d) {
    var w = d.word;
    var order = [], seen = {};
    function mark(sec) { if (sec && !seen[sec]) { seen[sec] = 1; order.push(sec); } }
    (d.secs || []).forEach(function (e) { mark(e.sec); });
    var rich = {
      synonyms: richSynonyms, suffix: richSuffix, phrasal: richPhrasal, families: richFamilies,
      linkers: richLinkers, adjprep: richAdjPrep, false: richFalse, traps: richTraps,
      life: richLife, aux: richAux, topics: richTopics, core: richCore, hubs: richHubs, affixes: richAffixes,
      grammar: richGrammar
    };
    var built = {};
    Object.keys(rich).forEach(function (sec) {
      var b = '';
      try { b = rich[sec](w, d) || ''; } catch (e) { b = ''; }
      if (b) { built[sec] = b; mark(sec); }
    });
    var ownBySec = {};
    try {
      (d.where.myCards || []).forEach(function (sec) {
        if (!window.MyCards || !MyCards.all) return;
        (MyCards.all(sec) || []).forEach(function (x) {
          if (!cardHitsWord(x, w)) return;
          (ownBySec[sec] = ownBySec[sec] || []).push(x);
        });
        if (ownBySec[sec]) mark(sec);
      });
    } catch (e) {}
    if (!order.length) return '';
    var out = '';
    order.forEach(function (sec) {
      var body = built[sec] || '';
      if (!body) {
        body = (d.secs || []).filter(function (e) { return e.sec === sec; }).map(function (e) {
          return wdLine(e.en, e.ru, [e.note, e.extra].filter(Boolean).join(' · '), e.ex, e.exru, norm(e.en) === w);
        }).join('');
      }
      if (ownBySec[sec]) {
        body += ownBySec[sec].map(function (x) {
          return '<div class="wd-sec-own">' + wdHead('➕ моя карточка') + ownCardLines(x) + '</div>';
        }).join('');
      }
      if (!body) return;
      var headWord = '';
      var ent = (d.secs || []).filter(function (e) { return e.sec === sec; })[0];
      if (ent && ent.en) headWord = ent.en;
      else if (ownBySec[sec] && ownBySec[sec][0]) {
        var x0 = ownBySec[sec][0];
        headWord = x0.base || x0.en || x0.aux || x0.verb || x0.w || x0.adj || x0.badge || x0.title_en || x0.title || x0.affix || x0.root || '';
      }
      out += '<details class="wd-block wd-sec-src" open><summary class="wd-cap">' +
        esc(CAT_LABEL[sec] || sec) + (headWord ? ' · «' + esc(headWord) + '»' : '') + '</summary>' + body + '</details>';
    });
    return out;
  }

  /* ── v137: выжимка по слову ───────────────────────────────────────
     Задача: вся информация про ОДНО слово из всех разделов, но без каши.
     Порядок блоков фиксированный, у каждого блока источник в заголовке:
       что это → где слово есть (таблица) → семья → примеры → правила →
       куда попадёт → где уже есть. Чужие слова — в свёрнутом «упоминается». */
  function html(word, opts) {
    opts = opts || {};
    var d = get(word);
    if (!d) return '<div class="wd-empty">✍️ Впиши слово — покажу про него всё, что есть в базе: перевод, формы, родню, разделы.</div>';
    var h = '<div class="wd" data-wd="' + esc(d.word) + '">';

    /* 1. ШАПКА: слово · произношение · перевод · часть речи — одной строкой */
    h += '<div class="wd-head">' + sayBtn(d.word) + '<b class="wd-word">' + esc(d.word) + '</b>' +
      (d.ipa || d.tr ? '<span class="wd-ipa-w">' + esc(d.ipa || d.tr) + '</span>' : '') +
      (d.ru ? '<span class="wd-ru">' + esc(d.ru) + '</span>' : '') +
      (d.pos ? '<span class="wd-pos">' + esc(POS_RU[d.pos] || d.pos) + '</span>' : '') +
      '</div>';

    /* 2. форма другого слова */
    if (d.verb && !d.verb.isBase) {
      h += '<div class="wd-note">🔎 <b>' + esc(d.word) + '</b> — это <b>' + esc(d.verb.form) + '</b> от «' + esc(d.verb.base) + '»' +
        (d.verb.row.trans ? ' (' + esc(d.verb.row.trans) + ')' : '') + '</div>';
    }

    /* 3. ПО ВСЕМ РАЗДЕЛАМ: полная карточка каждого раздела, где слово есть */
    h += secRichBlocks(d);

    /* 4. СЕМЬЯ / НАБОР: что образуется от этого слова — с аффиксами и переводом.
       Если в базе готовой семьи нет — собираем набор сами (v139). */
    var famChips = [];
    var usedSet = false;
    if (d.builder && d.builder.forms.length) {
      d.builder.forms.slice(0, 8).forEach(function (f) {
        famChips.push('<span class="wd-chip wd-chip-set">' + sayBtn(f.word) + '<b>' + esc(f.word) + '</b>' + (f.affix ? ' <i>' + esc(f.affix) + '</i>' : '') +
          (f.ru ? ' — ' + esc(f.ru) : '') + '</span>');
      });
    }
    /* добираем сгенерированные формы, которых нет в готовой семье базы */
    var have = {};
    famChips.forEach(function (h) {
      var m = /<b>([^<]+)<\/b>/.exec(h);
      if (m) have[norm(m[1])] = 1;
    });
    try {
      wordSet(d.word).forEach(function (x) {
        if (x.kind === 'base' || have[norm(x.en)]) return;
        usedSet = true;
        famChips.push('<span class="wd-chip wd-chip-set">' + sayBtn(x.en) + '<b>' + esc(x.en) + '</b>' +
          (x.affix ? ' <i>' + esc(x.affix) + '</i>' : (x.kind === 'root' ? ' <i>основа</i>' : '')) +
          (x.ru ? ' — ' + esc(x.ru) : '') + '</span>');
      });
    } catch (e) {}
    var chainHtml = '';
    if (d.chains.length) {
      chainHtml = d.chains.map(function (c) {
        return '<div class="wd-chain">' + c.emoji + ' ' + c.chain.map(function (x, i) {
          return '<span class="' + (norm(x) === d.word ? 'wd-on' : '') + '">' + sayBtn(x) + esc(x) + '</span>' + (i < c.chain.length - 1 ? ' → ' : '');
        }).join('') + (c.ru ? '<div class="wd-sub">' + esc(c.ru) + '</div>' : '') + '</div>';
      }).join('');
    }
    if (famChips.length || chainHtml) {
      h += '<details class="wd-block" open><summary class="wd-cap">🌱 Семья слова' +
        (d.builder ? ' <span class="wd-hintline">от «' + esc(d.builder.base) + '»</span>'
          : (usedSet ? ' <span class="wd-hintline">что образуется от «' + esc(d.word) + '» — без ИИ</span>' : '')) + '</summary>' +
        (chainHtml ? chainHtml : '') +
        (famChips.length ? '<div class="wd-chips">' + famChips.join('') + '</div>' : '') +
        famBtn(d.word, opts.selectable) + '</details>';
    }

    /* 5. КАК МЕНЯЕТСЯ (глагол) */
    if (d.verb) {
      var v = d.verb.row;
      h += '<details class="wd-block" open><summary class="wd-cap">🔄 Как меняется</summary><div class="wd-forms">' +
        '<div class="wd-form' + (d.verb.form.indexOf('V1') === 0 ? ' on' : '') + '"><span>V1</span><b>' + esc(v.v1) + '</b></div>' +
        '<div class="wd-form' + (d.verb.form.indexOf('V2') === 0 ? ' on' : '') + '"><span>V2</span><b>' + esc(v.v2) + '</b></div>' +
        '<div class="wd-form' + (d.verb.form.indexOf('V3') === 0 ? ' on' : '') + '"><span>V3</span><b>' + esc(v.v3) + '</b></div>' +
        '</div></details>';
    }

    /* 6. ПРАВИЛА И РАЗБОР: приставка/суффикс/корень + как связка + не путать */
    var rules = [];
    if (d.affix.prefix) rules.push('<span class="wd-chip">приставка <b>' + esc(d.affix.prefix.affix) + '-</b> — ' + esc(d.affix.prefix.meaning) + '</span>');
    if (d.affix.suffix) rules.push('<span class="wd-chip">суффикс <b>' + esc(d.affix.suffix.affix) + '</b> — ' + esc(d.affix.suffix.name || d.affix.suffix.pos) + '</span>');
    d.roots.forEach(function (r) { rules.push('<span class="wd-chip">корень <b>' + esc(r.root) + '</b> — ' + esc(r.meaning) + '</span>'); });
    d.linkers.forEach(function (l) {
      rules.push('<span class="wd-chip">🔗 связка — ' + esc(l.ru) + (l.usage ? ' <i>' + esc(l.usage) + '</i>' : '') + '</span>');
    });
    d.pairs.forEach(function (pp) {
      rules.push('<span class="wd-chip">⚠️ не путать с <b>' + esc(pp.other || pp.title) + '</b>' +
        (pp.otherRu ? ' — ' + esc(pp.otherRu) : '') + (pp.rule ? ' <i>' + esc(pp.rule) + '</i>' : '') + '</span>');
    });
    (d.secs || []).filter(function (e) { return e && e.sec === 'aux'; }).forEach(function (a) {
      rules.push('<span class="wd-chip">🧩 всп.: <b>' + esc(a.en) + '</b>' + (a.note ? ' — ' + esc(a.note) : '') + (a.ru ? ' · ' + esc(a.ru) : '') + (a.ex ? '<br>' + esc(a.ex) + (a.exru ? ' <span>' + esc(a.exru) + '</span>' : '') : '') + '</span>');
    });
    if (rules.length) {
      h += '<details class="wd-block" open><summary class="wd-cap">🧬 Разбор и правила</summary><div class="wd-chips">' + rules.join('') + '</div></details>';
    }

    /* 7. ПРИМЕРЫ — не больше трёх, самый нужный первым */
    var exs = (d.examples || []).slice(0, 3);
    if (exs.length) {
      h += '<details class="wd-block" open><summary class="wd-cap">💬 Примеры</summary>' +
        exs.map(function (ex) {
          return '<div class="wd-ex">' + sayBtn(ex.en) + esc(ex.en) + (ex.ru ? '<span>' + esc(ex.ru) + '</span>' : '') + '</div>';
        }).join('') +
        (d.question ? '<div class="wd-ex wd-q">❓ ' + sayBtn(d.question.en) + esc(d.question.en) + (d.question.ru ? '<span>' + esc(d.question.ru) + '</span>' : '') + '</div>' : '') +
        '</details>';
    }

    /* 8. предупреждение, если слова нет в базе */
    if (d.word && !(d.cats || []).length) {
      h += '<div class="wd-warn wd-warn-soft">ℹ️ Для этого слова не нашлось раздела — уйдёт в ➕ <b>Мои слова</b>, ' +
        'повторение и словарь. Нужны шпаргалки — нажмите «⚙️ изменить» и включите разделы.</div>';
    }

    /* 9. КУДА ПОПАДЁТ (переключаемые чипсы — только в лаборатории) */
    var sectAll = ['core', 'topics', 'aux', 'hubs', 'phrasal', 'families', 'suffix', 'affixes',
      'synonyms', 'false', 'life', 'grammar', 'adjprep', 'linkers', 'traps'];
    var on = (d.cats || []).slice();
    function chip(c, isOn, muted) {
      return '<button type="button" class="wd-chip wd-cat' + (isOn ? ' on' : '') + (muted ? ' wd-cat-off' : '') +
        '" data-wd-cat="' + esc(c) + '" title="' + (isOn ? 'в этот раздел добавится' : 'нажми, чтобы добавить и сюда') + '">' +
        esc(CAT_LABEL[c] || c) + '</button>';
    }
    var suited = on.filter(function (c) { return sectAll.indexOf(c) !== -1; });
    var rest = sectAll.filter(function (c) { return suited.indexOf(c) === -1; });
    if (suited.length || opts.selectable) {
      /* v137: по умолчанию — только те разделы, куда слово реально подходит.
         Полный список разделов — по кнопке, чтобы выжимка не раздувалась. */
      h += '<details class="wd-block" open><summary class="wd-cap">📍 Куда попадёт</summary>' +
        '<div class="wd-chips wd-cats">' +
        (suited.length ? suited.map(function (c) { return chip(c, true); }).join('') : '<span class="wd-chip">➕ только «Мои слова»</span>') +
        '<span class="wd-chip wd-dict">📖 Словарь</span>' +
        (opts.selectable ? '<button type="button" class="wd-allbtn" data-wd-more="1">⚙️ изменить</button>' : '') +
        '</div>' +
        (opts.selectable
          ? '<div class="wd-cats-more" hidden><div class="wd-chips wd-cats">' +
              rest.map(function (c) { return chip(c, false, true); }).join('') +
              '<button type="button" class="wd-allbtn" data-wd-all="1">все</button>' +
              '<button type="button" class="wd-allbtn" data-wd-all="0">никуда</button>' +
            '</div></div>'
          : '') +
        '</details>';
    }

    /* 10. ГДЕ УЖЕ ЕСТЬ */
    var has = [];
    if (d.where.srs) has.push('📌 в повторении' + (typeof d.where.srs.b === 'number' ? ' · бокс ' + d.where.srs.b : ''));
    d.where.myCards.forEach(function (sec) { has.push('➕ ' + (CAT_LABEL[sec] || sec)); });
    if (d.where.fav) has.push('⭐ в избранном');
    if (has.length) h += '<details class="wd-block wd-have" open><summary class="wd-cap">✅ Где уже есть</summary><div class="wd-chips">' + chipList(has, 'wd-have-chip') + '</div></details>';

    /* 11. прочие упоминания — свёрнуты, чтобы не мешали */
    if (d.mentions && d.mentions.length) {
      var seenM = {}, mm = [];
      d.mentions.forEach(function (e) {
        var k = e.sec + '|' + norm(e.en);
        if (seenM[k]) return;
        seenM[k] = 1; mm.push(e);
      });
      h += '<details class="wd-ment"><summary>🔎 упоминается ещё в ' + mm.length +
        ' — открыть</summary><div class="wd-ment-list">' +
        mm.slice(0, 8).map(function (e) {
          return '<div class="wd-ment-row"><b>' + esc(e.en) + '</b>' + (e.ru ? ' — ' + esc(e.ru) : '') +
            '<span class="sr-badge">' + esc(CAT_LABEL[e.sec] || e.sec) + '</span></div>';
        }).join('') + '</div></details>';
    }

    h += '</div>';
    return h;
  }

  window.WordDigest = { get: get, html: html, cats: cats, familyWords: familyWords, CAT_LABEL: CAT_LABEL,
    secCards: secCards, secIndex: buildSecIndex, set: wordSet, invalidateSet: invalidateSet,
    known: function (w) { return exists(w); }, root: rootOf, places: placesOf };

  /* ── v143: куда положить слово, если его нет в разделах ────────────
     Решает по морфологии и частотному списку, без ИИ:
     reliable → 🌱 семьи (rely, reliably, reliability…), 🧬 приставки (re-),
     словообразование (-able), ➕ мои слова, 📖 словарь. */
  function rootOf(word) {
    var w = norm(word);
    if (!w) return '';
    var tries = [];
    SUF.forEach(function (pr) {
      var core = String(pr[0]).replace(/^-+/, '');
      if (w.length > core.length + 2 && w.slice(-core.length) === core) {
        var cut = w.slice(0, w.length - core.length);
        tries.push(cut, cut + 'e', cut.replace(/i$/, 'y'), cut + cut.slice(-1));
        if (core === 'tion') tries.push(cut + 't', cut + 'te');   // distraction → distract
      }
    });
    var preM = w.match(/^(un|re|dis|mis|over|under|pre|post|non|de|co|in|im|il|ir|inter|anti|auto|semi|sub|super|trans|out)/);
    if (preM) tries.push(w.slice(preM[1].length));
    /* приставочное слово: корень ищем уже у остатка (distraction → dis+tract) */
    if (preM) {
      var rest = w.slice(preM[1].length);
      SUF.forEach(function (pr) {
        var core2 = String(pr[0]).replace(/^-+/, '');
        if (rest.length > core2.length + 2 && rest.slice(-core2.length) === core2) {
          var cut2 = rest.slice(0, rest.length - core2.length);
          tries.push(cut2, cut2 + 'e', cut2 + 't', cut2.replace(/i$/, 'y'));
        }
      });
    }
    if (/i/.test(w)) tries.push(w.replace(/i/g, 'y'));
    for (var i = 0; i < tries.length; i++) {
      var c = tries[i];
      if (c && c !== w && c.length >= 3 && exists(c)) return c;
    }
    return w;
  }
  function placesOf(word) {
    /* ВАЖНО: не зовём wordSet — он зовёт familyWords → get → cats → сюда,
       получалась бесконечная рекурсия. Проверяем семью дешёвыми кандидатами. */
    var w = norm(word);
    var out = [];
    if (!w) return out;
    var preM = w.match(/^(un|re|dis|mis|over|under|pre|post|non|de|co|in|im|il|ir|inter|anti|auto|semi|sub|super|trans|out)/);
    var sufHit = '';
    SUF.forEach(function (pr) {
      var core = String(pr[0]).replace(/^-+/, '');
      if (!sufHit && w.length > core.length + 2 && w.slice(-core.length) === core) {
        var cut = w.slice(0, w.length - core.length);
        if (exists(cut) || exists(cut + 'e') || exists(cut + 't') || exists(cut.replace(/i$/, 'y'))) sufHit = pr[0];
      }
    });
    if (preM) out.push('prefixes');
    if (sufHit) out.push('suffix');
    /* есть ли родня: пара сгенерированных форм, которые реально существуют */
    var root = rootOf(w);
    var fam = 0;
    SUF.forEach(function (pr) {
      var sfx = pr[0];
      sufCands(root, sfx).forEach(function (cand) {
        if (cand !== w && exists(cand)) fam++;
      });
    });
    if (fam >= 2 || root !== w) out.push('families');
    if (preM || sufHit) out.push('affixes');
    return out;
  }
})();
