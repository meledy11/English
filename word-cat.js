// ═══════════════════════════════════════════════════════════
// word-cat.js — куда положить новое слово? Решает локально, без ИИ.
// Стоимость: 0 токенов. Словари приложения уже содержат всё нужное.
//   WordCat.classify('as soon as')      → { kind:'phrase', cat:'linkers', why:'связка' }
//   WordCat.classify('give up')         → { kind:'phrase', cat:'phrasal' }
//   WordCat.classify('unhappy')         → { kind:'word',   cat:'prefixes' }
//   WordCat.classify('She is at work.') → { kind:'phrase', cat:'sentences' }
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';

  var IDX = {};                       // вид → Set нормализованных строк
  var SUFFIXES = [
    'tion', 'sion', 'ment', 'ness', 'ity', 'ence', 'ance', 'able', 'ible', 'ful', 'less',
    'ous', 'ive', 'ally', 'ly', 'ist', 'ism', 'ise', 'ize', 'ify', 'ing', 'ed', 'er', 'est',
    'ic', 'al', 'ary', 'ory', 'ship', 'hood', 'ward', 'dom'
  ];
  var PREFIXES = [
    'counter', 'under', 'inter', 'super', 'trans', 'extra', 'ultra', 'multi', 'mono',
    'over', 'anti', 'auto', 'semi', 'post', 'fore', 'dis', 'mis', 'non', 'pre', 'sub',
    'un', 're', 'out'
  ];
  var EXTRA_LINKERS = [
    'as soon as', 'as long as', 'as well as', 'in spite of', 'due to', 'owing to', 'so that',
    'even though', 'even if', 'in case', 'in order to', 'rather than', 'instead of',
    'on the other hand', 'in addition to', 'apart from', 'except for', 'according to',
    'because of', 'as a result', 'in fact', 'at least', 'in general', 'by the way',
    'that is why', 'in other words', 'on the whole', 'to sum up', 'first of all',
    'after that', 'in the end', 'at the same time', 'for example', 'for instance'
  ];
  var PARTICLES = ('up down out off on in over back away through around about along across '
    + 'after for to with by into onto from aside apart ahead behind forward').split(' ');
  var PARTICLES_SET = {};
  PARTICLES.forEach(function (p) { PARTICLES_SET[p] = 1; });
  var VERBS = ('take get give look make put come go turn run bring break call carry cut '
    + 'drop fall find hold keep let pass pay pick pull push set show sit stand stay '
    + 'work write walk talk think throw try wear keep deal figure fill hang hold').split(' ');
  var VERBS_SET = {};
  VERBS.forEach(function (v) { VERBS_SET[v] = 1; });

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[’']/g, "'").replace(/[^a-z'\- ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function add(kind, s) {
    var k = norm(s);
    if (!k) return;
    (IDX[kind] || (IDX[kind] = {}))[k] = 1;
  }
  function has(kind, s) { return !!(IDX[kind] && IDX[kind][norm(s)]); }

  var built = false;
  function build() {
    if (built) return; built = true;
    try {
      // 🎁 сочетания / фразовые / связки / ложные друзья / ловушки
      if (typeof PHRASAL_NOTE !== 'undefined' && Array.isArray(PHRASAL_NOTE)) {
        PHRASAL_NOTE.forEach(function (g) {
          (g.items || []).forEach(function (it) { add('phrasal', it.pv); });
          add('phrasal', g.verb);
        });
      }
      if (typeof LINKERS !== 'undefined' && Array.isArray(LINKERS)) {
        LINKERS.forEach(function (g) { (g.items || []).forEach(function (it) { add('linkers', it.en); }); });
      }
      ['discourseMarkers', 'essayLinkers', 'usefulLinkers'].forEach(function (n) {
        try {
          var arr = eval(n);
          if (typeof arr === 'undefined' || !Array.isArray(arr)) return;
          arr.forEach(function (it) { if (it && (it.en || it.word)) add('linkers', it.en || it.word); });
        } catch (e) {}
      });
      EXTRA_LINKERS.forEach(function (l) { add('linkers', l); });
      if (typeof FALSE_FRIENDS !== 'undefined' && Array.isArray(FALSE_FRIENDS)) {
        FALSE_FRIENDS.forEach(function (f) { add('false', f.w); });
      }
      if (typeof RU_TRAPS !== 'undefined' && Array.isArray(RU_TRAPS)) {
        RU_TRAPS.forEach(function (t) { add('traps', t.wrong); add('traps', t.right); });
      }
      if (typeof trapPairs !== 'undefined' && Array.isArray(trapPairs)) {
        trapPairs.forEach(function (t) {
          if (typeof t === 'string') add('traps', t);
          else if (t) { add('traps', t.wrong); add('traps', t.right || t.ok); }
        });
      }
      if (typeof twinWords !== 'undefined' && Array.isArray(twinWords)) {
        twinWords.forEach(function (t) {
          if (!t) return;
          add('traps', t.a); add('traps', t.b);
          (t.items || []).forEach(function (i) { add('traps', i.en || i.w); });
        });
      }
      if (typeof SYNONYM_SETS !== 'undefined' && Array.isArray(SYNONYM_SETS)) {
        SYNONYM_SETS.forEach(function (s) {
          add('synonyms', s.base);
          (s.items || []).forEach(function (i) { add('synonyms', i.en || i.w || i.word); });
        });
      }
      if (typeof WORD_FAMILIES !== 'undefined' && Array.isArray(WORD_FAMILIES)) {
        WORD_FAMILIES.forEach(function (f) {
          add('families', f.base);
          (f.forms || []).forEach(function (x) { add('families', x.w || x.word || x); });
        });
      }
      if (typeof wordBuilderKit !== 'undefined' && Array.isArray(wordBuilderKit)) {
        wordBuilderKit.forEach(function (g) {
          add('families', g.base);
          (g.forms || []).forEach(function (f) { add('families', f.word); });
        });
      }
      if (typeof SUFFIX_SETS !== 'undefined' && Array.isArray(SUFFIX_SETS)) {
        SUFFIX_SETS.forEach(function (set) {
          (set.items || []).forEach(function (i) { add('suffix', i.en || i.w || i.word); });
        });
      }
      if (typeof ADJ_PREP !== 'undefined' && Array.isArray(ADJ_PREP)) {
        ADJ_PREP.forEach(function (g) { (g.items || []).forEach(function (i) { add('adjprep', i.adj); }); });
      }
      if (typeof CORE_WORDS !== 'undefined' && Array.isArray(CORE_WORDS)) {
        CORE_WORDS.forEach(function (c) { add('core', c.en); });
      }
      if (typeof TOPIC_SETS !== 'undefined' && Array.isArray(TOPIC_SETS)) {
        TOPIC_SETS.forEach(function (g) { (g.items || []).forEach(function (i) { add('topics', i.en); }); });
      }
      if (typeof dictionary !== 'undefined' && Array.isArray(dictionary)) {
        dictionary.forEach(function (d) {
          add('topics', d.eng || d.en || d.word);
          if (d.cat) add('topics', d.eng || d.en || d.word);
        });
      }
      // корни приставок для морфологии
      if (typeof prefixes !== 'undefined' && Array.isArray(prefixes)) {
        prefixes.forEach(function (p) {
          if (!p) return;
          (p.words || []).forEach(function (w) {
            var word = w.word || w.en || w;
            add(p.type === 'suffix' ? 'suffix' : 'prefixes', word);
            add('families', word);          // цепочки приставок = семьи слов
          });
        });
      }
      if (typeof wordRoots !== 'undefined' && Array.isArray(wordRoots)) {
        wordRoots.forEach(function (r) {
          (r.words || []).forEach(function (w) {
            var word = w.word || w.en || w;
            add('prefixes', word);
            add('families', word);
          });
        });
      }
    } catch (e) { /* тихо: классификатор не должен ломать приложение */ }
  }

  var RU_HINT = {
    linkers: 'связка — стоит в начале мысли',
    phrasal: 'фразовый глагол',
    hubs: 'сочетание слов',
    adjprep: 'прилагательное + предлог',
    false: 'ложный друг переводчика',
    traps: 'русская ловушка',
    synonyms: 'есть в синонимах',
    families: 'есть в семьях слов',
    suffix: 'словообразование (суффикс)',
    prefixes: 'приставка или корень',
    core: 'ядро — частотное слово',
    topics: 'тема словаря',
    sentences: 'целое предложение',
    text: 'текст — несколько предложений',
    mine: 'своё слово — без готового раздела'
  };

  // основа известна приложению? (manage → management, но kettlemaker — нет)
  function knownStem(st) {
    if (!st || st.length < 3) return false;
    var kinds = ['core', 'topics', 'families', 'synonyms', 'suffix', 'prefixes', 'phrasal'];
    for (var i = 0; i < kinds.length; i++) if (has(kinds[i], st)) return true;
    if (has(kinds[0], st + 'e') || has(kinds[0], st + 'y')) return true;
    /* v143: частотный список слов (47 000) — иначе normal words вроде
       liable / tract / rely не считались известными основой */
    try {
      if (window.WordList && window.WordList.has) {
        if (window.WordList.has(st) || window.WordList.has(st + 'e') || window.WordList.has(st + 'y')) return true;
      }
    } catch (e) {}
    return false;
  }
  function byMorphology(w) {
    // суффикс проверяем первым: reliable → -able, а не «re-»
    for (var j = 0; j < SUFFIXES.length; j++) {
      var sf = SUFFIXES[j];
      if (w.length > sf.length + 3 && w.slice(-sf.length) === sf) {
        var stem = w.slice(0, w.length - sf.length);
        if (knownStem(stem)) return 'suffix';
        if (sf === 'tion' && (knownStem(stem + 't') || knownStem(stem + 'te'))) return 'suffix';
      }
    }
    for (var i = 0; i < PREFIXES.length; i++) {
      var p = PREFIXES[i];
      if (w.length > p.length + 3 && w.indexOf(p) === 0 && knownStem(w.slice(p.length))) return 'prefixes';
    }
    return '';
  }

  /* все места, где слово уже есть в базе (для распределения сразу в несколько вкладок) */
  function allCats(n, single) {
    var order = single
      ? ['linkers', 'false', 'traps', 'adjprep', 'synonyms', 'families', 'suffix', 'prefixes', 'phrasal', 'core', 'topics']
      : ['linkers', 'traps', 'adjprep', 'phrasal', 'false', 'hubs', 'synonyms', 'families', 'suffix', 'prefixes', 'core', 'topics'];
    var out = [];
    order.forEach(function (k) { if (has(k, n)) out.push(k); });
    return out;
  }

  function classify(text, opts) {
    build();
    var raw = String(text == null ? '' : text).trim();
    var n = norm(raw);
    if (!n) return { kind: 'word', cat: 'mine', why: 'пусто' };
    var toks = n.split(' ').filter(Boolean);
    var words = toks.length;
    var looksSentence = /[.!?]$/.test(raw) || toks.length >= 5;
    var looksText = /\.\s+\S/.test(raw) || toks.length >= 12;

    if (words === 1) {
      var found = allCats(n, true);
      if (found.length) return { kind: 'word', cat: found[0], cats: found, why: RU_HINT[found[0]] };
      var m = byMorphology(n);
      if (m) return { kind: 'word', cat: m, cats: [m], why: RU_HINT[m] };
      /* v143: слово есть в частотном списке → оно реальное:
         кладём хотя бы в семьи и словообразование, а не «просто моё» */
      try {
        if (window.WordList && window.WordList.has(n)) {
          var extra = [];
          for (var q = 0; q < SUFFIXES.length; q++) {
            var sfx = SUFFIXES[q];
            if (n.length > sfx.length + 3 && n.slice(-sfx.length) === sfx) { extra.push('suffix'); break; }
          }
          for (var q2 = 0; q2 < PREFIXES.length; q2++) {
            var pf = PREFIXES[q2];
            if (n.length > pf.length + 3 && n.indexOf(pf) === 0) { extra.push('prefixes'); break; }
          }
          extra.unshift('families');
          return { kind: 'word', cat: extra[0], cats: extra, why: 'есть в словаре английских слов' };
        }
      } catch (e2) {}
      return { kind: 'word', cat: 'mine', cats: ['mine'], why: RU_HINT.mine };
    }

    // несколько слов: сначала точные попадания в готовые данные
    var mfound = allCats(n, false).filter(function (k) { return k !== 'hubs'; });
    if (mfound.length) return { kind: 'phrase', cat: mfound[0], cats: mfound, why: RU_HINT[mfound[0]] };
    if (looksText) return { kind: 'text', cat: 'text', cats: ['text'], why: RU_HINT.text };
    if (looksSentence) return { kind: 'phrase', cat: 'sentences', cats: ['sentences'], why: RU_HINT.sentences };
    // глагол + частица = фразовый глагол (give up, look after)
    if (words === 2 && VERBS_SET[toks[0]] && (PARTICLES_SET[toks[1]] || PARTICLES_SET[toks[0]])) {
      return { kind: 'phrase', cat: 'phrasal', cats: ['phrasal'], why: 'похоже на фразовый глагол' };
    }
    if (words <= 3) return { kind: 'phrase', cat: 'hubs', cats: ['hubs'], why: RU_HINT.hubs };
    return { kind: 'phrase', cat: 'sentences', cats: ['sentences'], why: RU_HINT.sentences };
  }

  /* есть ли слово в базе приложения: {found, cats, kind, why} */
  function exists(text) {
    var r = classify(text);
    var found = (r.cats || [r.cat]).filter(function (c) { return c !== 'mine'; });
    return { found: found.length > 0, cats: found, kind: r.kind, why: found.length ? RU_HINT[found[0]] : 'в базе нет' };
  }

  /* карточка готова к сохранению: дозаполняем kind/cat, если не заданы */
  function fill(card) {
    if (!card || !card.en) return card;
    if (card.cat && card.kind) return card;
    var r = classify(card.en);
    if (!card.cat) card.cat = r.cat;
    if (!card.kind) card.kind = r.kind;
    return card;
  }

  var G = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : {});
  G.WordCat = { classify: classify, fill: fill, build: build, hint: RU_HINT, exists: exists, allCats: allCats };
})();
