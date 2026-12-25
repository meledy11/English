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
    adjprep: '🧲 Предлог + прил.', dict: '📖 Словарь', mine: '➕ Моё'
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
    if (!out.length) { try { out = [WordCat.classify(w).cat]; } catch (e) {} }
    out = out.map(function (c) { return c === 'prefixes' ? 'affixes' : c; })
      .filter(function (c) { return c && c !== 'mine'; });
    return out;
  }
  function where(w) {
    var res = { srs: null, myCards: [], fav: false };
    try {
      var cards = (window.Memory && Memory.allCards) ? Memory.allCards() : [];
      for (var i = 0; i < cards.length; i++) {
        if (norm(cards[i].en) === w) { res.srs = cards[i]; break; }
      }
    } catch (e) {}
    try {
      if (window.Cheats && window.Cheats.myWords) {
        Object.keys(window.Cheats.myWords() || {}).forEach(function (sec) {
          (window.Cheats.myWords()[sec] || []).forEach(function (x) {
            if (norm(x && (x.en || x.word)) === w) res.myCards.push(sec);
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
    SEC_INDEX = idx;
    return idx;
  }
  /* совпадения по слову (для выжимки и для поиска) */
  var SEC_CACHE = {};
  function secCards(word) {
    var w = norm(word);
    if (!w) return [];
    if (SEC_CACHE[w]) return SEC_CACHE[w];
    var re = new RegExp('(^|[^a-z])' + w.replace(/[^a-z\- ]/g, '') + '([^a-z]|$)', 'i');
    var out = [];
    buildSecIndex().forEach(function (e) {
      var hay = norm(e.en) + ' ' + norm(e.note) + ' ' + norm(e.ex) + ' ' + norm(e.extra);
      var parts = norm(e.en).split(/[\s\/,]+/);
      var hit = norm(e.en) === w || parts.indexOf(w) !== -1 || re.test(hay);
      if (hit) out.push(e);
    });
    if (Object.keys(SEC_CACHE).length > 500) SEC_CACHE = {};
    SEC_CACHE[w] = out;
    return out;
  }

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
      where: where(w),
      inBase: false
    };
    if (!out.examples.length && out.secs.length) {
      var withEx = out.secs.filter(function (x) { return x.ex; })[0];
      if (withEx) out.examples = [{ en: withEx.ex, ru: withEx.exru || '' }];
    }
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

  function chipList(list, cls) {
    return list.map(function (x) { return '<span class="wd-chip ' + (cls || '') + '">' + x + '</span>'; }).join('');
  }
  /* ➕ добавить всю родню в словарь и разделы (одна кнопка) */
  function famBtn(word) {
    var list = familyWords(word);
    if (!list.length) return '';
    return '<button type="button" class="lab-btn wd-fambtn" data-wd-fam="' + esc(word) + '">' +
      '➕ Добавить ' + list.length + ' ' + plural(list.length) + ' в словарь и разделы</button>';
  }
  function plural(n) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'слово';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'слова';
    return 'слов';
  }

  function sayBtn(word) {
    if (!window.sayText) return '';
    try { return window.sayText(word); } catch (e) { return ''; }
  }

  function html(word, opts) {
    opts = opts || {};
    var d = get(word);
    if (!d) return '<div class="wd-empty">✍️ Впиши слово — покажу про него всё, что есть в базе: перевод, формы, родню, разделы.</div>';
    var h = '<div class="wd" data-wd="' + esc(d.word) + '">';

    /* 1. заголовок: что это */
    h += '<div class="wd-head">' + sayBtn(d.word) + '<b class="wd-word">' + esc(d.word) + '</b>' +
      (d.tr ? '<span class="wd-tr">' + esc(d.tr) + '</span>' : '') +
      (d.ru ? '<span class="wd-ru">— ' + esc(d.ru) + '</span>' : '') +
      (d.pos ? '<span class="wd-pos">' + esc(POS_RU[d.pos] || d.pos) + '</span>' : '') + '</div>';

    /* 2. это форма другого слова? */
    if (d.verb && !d.verb.isBase) {
      h += '<div class="wd-note">🔎 <b>' + esc(d.word) + '</b> — это <b>' + esc(d.verb.form) + '</b> от «' + esc(d.verb.base) + '»' +
        (d.verb.row.trans ? ' (' + esc(d.verb.row.trans) + ')' : '') + '. Ниже — всё про него.</div>';
    }

    /* 3. как меняется */
    if (d.verb) {
      var v = d.verb.row;
      h += '<div class="wd-block"><div class="wd-cap">🔄 Как меняется</div>' +
        '<div class="wd-forms">' +
        '<div class="wd-form' + (d.verb.form.indexOf('V1') === 0 ? ' on' : '') + '"><span>V1</span><b>' + esc(v.v1) + '</b></div>' +
        '<div class="wd-form' + (d.verb.form.indexOf('V2') === 0 ? ' on' : '') + '"><span>V2</span><b>' + esc(v.v2) + '</b></div>' +
        '<div class="wd-form' + (d.verb.form.indexOf('V3') === 0 ? ' on' : '') + '"><span>V3</span><b>' + esc(v.v3) + '</b></div>' +
        '</div></div>';
    }
    if (d.builder && d.builder.forms.length) {
      h += '<div class="wd-block"><div class="wd-cap">🧩 Что образуется от «' + esc(d.builder.base) + '»</div><div class="wd-chips">' +
        d.builder.forms.map(function (f) {
          return '<span class="wd-chip"><b>' + esc(f.word) + '</b>' + (f.affix ? ' <i>' + esc(f.affix) + '</i>' : '') +
            (f.ru ? ' — ' + esc(f.ru) : '') + '</span>';
        }).join('') + '</div>' + famBtn(d.word) + '</div>';
    }
    if (d.chains.length) {
      h += '<div class="wd-block"><div class="wd-cap">🔗 Цепочка словообразования</div>' +
        d.chains.map(function (c) {
          return '<div class="wd-chain">' + c.emoji + ' ' + c.chain.map(function (x, i) {
            return '<span class="' + (norm(x) === d.word ? 'wd-on' : '') + '">' + esc(x) + '</span>' + (i < c.chain.length - 1 ? ' → ' : '');
          }).join('') + (c.ru ? '<div class="wd-sub">' + esc(c.ru) + '</div>' : '') + '</div>';
        }).join('') + '</div>';
    }

    /* 4. разбор по аффиксам */
    if (d.affix.prefix || d.affix.suffix) {
      h += '<div class="wd-block"><div class="wd-cap">🧬 Разбор по частям</div><div class="wd-chips">' +
        (d.affix.prefix ? '<span class="wd-chip">приставка <b>' + esc(d.affix.prefix.affix) + '-</b> — ' + esc(d.affix.prefix.meaning) + '</span>' : '') +
        (d.affix.suffix ? '<span class="wd-chip">суффикс <b>' + esc(d.affix.suffix.affix) + '</b> — ' + esc(d.affix.suffix.name || d.affix.suffix.pos) + '</span>' : '') +
        '</div></div>';
    }

    /* 5. родня */
    var fam = [];
    d.prefixWords.forEach(function (p) { fam.push('<span class="wd-chip">' + p.emoji + ' <b>' + esc(p.affix) + '</b> — ' + esc(p.meaning) + '</span>'); });
    d.roots.forEach(function (r) {
      fam.push('<span class="wd-chip">корень <b>' + esc(r.root) + '</b> — ' + esc(r.meaning) + (r.topic ? ' · ' + esc(r.topic) : '') + '</span>');
    });
    if (fam.length) {
      h += '<div class="wd-block"><div class="wd-cap">🌱 Родня и корень</div><div class="wd-chips">' + fam.join('') + '</div></div>';
    }

    /* 6. связки / ловушки */
    if (d.linkers.length) {
      h += '<div class="wd-block"><div class="wd-cap">🔗 Как связка</div><div class="wd-chips">' +
        d.linkers.map(function (l) {
          return '<span class="wd-chip">' + l.emoji + ' <b>' + esc(l.en) + '</b> — ' + esc(l.ru) +
            (l.usage ? ' <i>' + esc(l.usage) + '</i>' : '') + '</span>';
        }).join('') + '</div></div>';
    }
    if (d.pairs.length) {
      h += '<div class="wd-block"><div class="wd-cap">⚠️ Не путать</div><div class="wd-chips">' +
        d.pairs.map(function (p) {
          return '<span class="wd-chip"><b>' + esc(p.title) + '</b>' + (p.rule ? ' — ' + esc(p.rule) : '') +
            (p.other ? ' · пара: <b>' + esc(p.other) + '</b>' + (p.otherRu ? ' — ' + esc(p.otherRu) : '') : '') + '</span>';
        }).join('') + '</div></div>';
    }

    /* 7. примеры */
    if (d.examples.length) {
      h += '<div class="wd-block"><div class="wd-cap">💬 Примеры</div>' +
        d.examples.map(function (ex) {
          return '<div class="wd-ex">' + esc(ex.en) + (ex.ru ? '<span>' + esc(ex.ru) + '</span>' : '') + '</div>';
        }).join('') +
        (d.question ? '<div class="wd-ex wd-q">❓ ' + esc(d.question.en) + (d.question.ru ? '<span>' + esc(d.question.ru) + '</span>' : '') + '</div>' : '') +
        '</div>';
    }

    /* 6.5 что об этом слове есть в самих разделах */
    if (d.secs && d.secs.length) {
      var bySec = {};
      d.secs.forEach(function (e) { (bySec[e.sec] = bySec[e.sec] || []).push(e); });
      h += '<div class="wd-block"><div class="wd-cap">📚 Что есть в разделах</div>' +
        '<table class="wd-table"><thead><tr><th>раздел</th><th>слово</th><th>перевод · правило · пример</th></tr></thead><tbody>';
      Object.keys(bySec).forEach(function (sec) {
        bySec[sec].slice(0, 3).forEach(function (e) {
          h += '<tr>' +
            '<td class="wd-td-sec">' + esc(CAT_LABEL[sec] || sec) + '</td>' +
            '<td class="wd-td-en">' + esc(e.en || '—') + '</td>' +
            '<td class="wd-td-ru">' + esc(e.ru || '') +
              (e.note ? '<span class="wd-td-note">' + esc(e.note) + '</span>' : '') +
              (e.ex ? '<span class="wd-td-ex">' + esc(e.ex) + (e.exru ? ' — ' + esc(e.exru) : '') + '</span>' : '') +
            '</td></tr>';
        });
      });
      h += '</tbody></table></div>';
    }
    /* 7.5 говорим прямо, куда слово уйдёт по умолчанию */
    if (d.word && !d.inBase) {
      h += '<div class="wd-warn">⚠️ <b>В базе приложения такого слова нет</b> — своих разделов у него нет, ' +
        'родни и примеров тоже. По умолчанию оно уйдёт только в ➕ <b>Мои слова</b>, повторение и словарь. ' +
        'Хотите видеть его и в шпаргалках — включите нужные разделы ниже или нажмите «все».</div>';
    } else if (d.word && !d.cats.length && opts.selectable) {
      h += '<div class="wd-warn wd-warn-soft">ℹ️ Готового раздела в базе для этого слова нет — по умолчанию оно уйдёт ' +
        'только в ➕ <b>Мои слова</b> и повторение. Нужны шпаргалки — включите разделы ниже или нажмите «все».</div>';
    }
    /* 8. куда попадёт (чипсы можно переключать) */
    var sectAll = ['core', 'topics', 'aux', 'hubs', 'phrasal', 'families', 'suffix', 'affixes',
      'synonyms', 'false', 'life', 'adjprep', 'linkers', 'traps'];
    var on = d.cats.slice();
    var chip = function (c, isOn, muted) {
      return '<button type="button" class="wd-chip wd-cat' + (isOn ? ' on' : '') + (muted ? ' wd-cat-off' : '') +
        '" data-wd-cat="' + esc(c) + '" title="' + (isOn ? 'в этот раздел добавится' : 'нажми, чтобы добавить и сюда') + '">' +
        esc(CAT_LABEL[c] || c) + '</button>';
    };
    var suited = on.filter(function (c) { return sectAll.indexOf(c) !== -1; });
    var rest = sectAll.filter(function (c) { return suited.indexOf(c) === -1; });
    h += '<div class="wd-block"><div class="wd-cap">📍 Куда попадёт ' +
      (opts.selectable ? '<span class="wd-hintline">чипсы можно включать и выключать</span>' : '') + '</div><div class="wd-chips wd-cats">' +
      (suited.length ? suited.map(function (c) { return chip(c, true); }).join('') : '') +
      (opts.selectable ? rest.map(function (c) { return chip(c, false, true); }).join('') : '') +
      (!suited.length && !opts.selectable ? '<span class="wd-chip">➕ Мои слова (в базе нет)</span>' : '') +
      '<span class="wd-chip wd-dict">📖 Словарь</span>' +
      (opts.selectable
        ? '<button type="button" class="wd-allbtn" data-wd-all="1">все</button>' +
          '<button type="button" class="wd-allbtn" data-wd-all="0">никуда</button>'
        : '') +
      '</div></div>';

    /* 9. где уже есть */
    var has = [];
    if (d.where.srs) {
      has.push('📌 в повторении' + (typeof d.where.srs.b === 'number' ? ' · бокс ' + d.where.srs.b : ''));
    }
    d.where.myCards.forEach(function (sec) { has.push('➕ ' + (CAT_LABEL[sec] || sec)); });
    if (d.where.fav) has.push('⭐ в избранном');
    if (has.length) h += '<div class="wd-block wd-have"><div class="wd-cap">✅ Где уже есть</div><div class="wd-chips">' + chipList(has, 'wd-have-chip') + '</div></div>';

    h += '</div>';
    return h;
  }

  window.WordDigest = { get: get, html: html, cats: cats, familyWords: familyWords, CAT_LABEL: CAT_LABEL,
    secCards: secCards, secIndex: buildSecIndex };
})();
