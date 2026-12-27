// ═══════════════════════════════════════════════════════════════════
// extras-app.js — мелочи, которые делают приложение удобнее:
//   1. 🌙 ночной режим (мягкое затемнение поверх всего, ничего не ломает);
//   2. A− / A+ — размер текста (масштаб всей страницы, запоминается);
//   3. 🔍 поиск по всему приложению (Ctrl/⌘ + K): слова, фразы,
//      конструкции, реплики диалогов, рассказы, примеры, сами вкладки;
//   4. плашка «доступно обновление» — чтобы новая версия не ждала в кэше.
// Настройки лежат в localStorage `enUI:v1`.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var KEY = 'enUI:v1';
  var FS_DEFAULT = 16, FS_MIN = 13, FS_MAX = 20;
  var st = { night: false, fs: FS_DEFAULT };
  var index = null, open = false;

  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    s = s && typeof s === 'object' ? s : {};
    st.night = !!s.night;
    st.fs = Math.min(FS_MAX, Math.max(FS_MIN, Number(s.fs) || FS_DEFAULT));
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ── ночной режим и размер текста ──────────────────────────────── */
  function applyUI() {
    var layer = document.getElementById('enNightLayer');
    if (st.night) {
      if (!layer) {
        layer = document.createElement('div');
        layer.id = 'enNightLayer';
        document.body.appendChild(layer);
      }
    } else if (layer) layer.remove();
    document.documentElement.style.fontSize = st.fs + 'px';
    var btn = document.getElementById('uiNightBtn');
    if (btn) {
      btn.classList.toggle('on', st.night);
      btn.title = st.night ? 'Ночной режим включён — выключить' : 'Ночной режим (мягкое затемнение для вечера)';
    }
  }
  function toggleNight() { st.night = !st.night; save(); applyUI(); }
  function bumpFont(d) {
    st.fs = Math.min(FS_MAX, Math.max(FS_MIN, st.fs + d));
    save(); applyUI();
  }

  /* ── поиск по всему приложению ─────────────────────────────────── */
  function tabLabel(tabId) {
    var b = document.querySelector('.tab-btn[data-tab="' + tabId + '"]');
    return b ? b.textContent.trim() : '';
  }

  /* грубый стеммер: «worry» находит «worried», «study» — «studies» */
  function stem(w) {
    w = String(w == null ? '' : w).toLowerCase();
    if (w.length > 4) {
      if (/(ied|ies)$/.test(w)) w = w.slice(0, -3) + 'y';
      else if (/ing$/.test(w)) w = w.slice(0, -3);
      else if (/ed$/.test(w)) w = w.slice(0, -2);
      else if (/ly$/.test(w)) w = w.slice(0, -2);
      else if (/sses$/.test(w)) w = w.slice(0, -2);
      else if (/s$/.test(w) && !/(ss|us|is)$/.test(w)) w = w.slice(0, -1);
      w = w.replace(/([bdfglmnprt])\1$/, '$1');
    }
    return w;
  }

  function buildIndex() {
    if (index) return index;
    var out = [];

    // вкладки
    document.querySelectorAll('.tab-btn').forEach(function (b) {
      out.push({
        t: 'раздел', title: b.textContent.replace(/\s+/g, ' ').trim(),
        sub: (b.getAttribute('title') || 'Открыть вкладку').slice(0, 90),
        tab: b.getAttribute('data-tab'), q: ''
      });
    });

    // словарь: RAW = "eng|ru|транскрипция|часть речи"
    try {
      if (typeof RAW !== 'undefined' && RAW.length) {
        RAW.forEach(function (row) {
          var p = String(row).split('|');
          if (!p[0]) return;
          out.push({ t: 'слово', title: p[0], sub: (p[1] || '') + (p[2] ? ' · ' + p[2] : ''), tab: 'tab13', q: p[0] });
        });
      }
    } catch (e) {}

    // фразы
    try {
      if (typeof commonPhrases !== 'undefined') {
        commonPhrases.forEach(function (p) {
          out.push({ t: 'фраза', title: p.eng, sub: p.ru || '', tab: 'tab8', q: p.eng });
        });
      }
    } catch (e) {}

    // конструкции
    try {
      if (typeof CONSTRUCTIONS !== 'undefined') {
        CONSTRUCTIONS.forEach(function (c) {
          out.push({ t: 'конструкция', title: c.pat, sub: c.mean + ' · ' + (c.ex || ''), tab: 'tab21', q: c.pat });
        });
      }
    } catch (e) {}

    // диалоги: название, место и все реплики
    try {
      if (typeof DIALOGUES !== 'undefined') {
        DIALOGUES.forEach(function (d) {
          out.push({ t: 'диалог', title: d.title_ru + ' · ' + d.place, sub: d.title_en, tab: 'tab27', q: d.title_ru });
          (d.lines || []).slice(0, 12).forEach(function (ln) {
            out.push({ t: 'реплика', title: ln.en, sub: ln.ru + ' · ' + d.place, tab: 'tab27', q: d.title_ru });
          });
        });
      }
    } catch (e) {}

    // рассказы — только названия (иначе индекс слишком большой)
    try {
      if (typeof STORIES300 !== 'undefined') {
        var seen = {};
        STORIES300.forEach(function (s) {
          var k = s.title_ru + '|' + s.cat;
          if (seen[k]) return;
          seen[k] = 1;
          out.push({ t: 'рассказ', title: s.title_ru, sub: s.title_en + ' · ' + (s.level || ''), tab: 'tab4', q: '' });
        });
      }
    } catch (e) {}

    // устойчивые выражения: выражение + живой перевод
    try {
      if (window.IDIOMS) {
        window.IDIOMS.forEach(function (x) {
          out.push({ t: 'выражение', title: x.en, sub: x.ru + (x.literal ? ' · дословно: ' + x.literal : ''), tab: 'tab34', q: x.en });
        });
      }
    } catch (e) {}

    // наработки ИИ: ответы, разборы, уроки — их можно найти и удалить
    try {
      if (window.AI && AI.artifacts) {
        AI.artifacts().forEach(function (a) {
          var plain = String(a.body || '').replace(/[#*`>|]/g, ' ').replace(/\s+/g, ' ').trim();
          var kl = (AI.kindLabel && AI.kindOf) ? AI.kindLabel(AI.kindOf(a)) : '';
          out.push({
            t: 'наработка', title: a.title, sub: (kl ? kl + ' · ' : '') + plain.slice(0, 110),
            tab: a.tab || '', q: '', artId: a.id, kind: (AI.kindOf ? AI.kindOf(a) : 'other')
          });
        });
      }
    } catch (e) {}

    // примеры и вопросы из «Пояснений»
    try {
      if (typeof LESSON_DATA !== 'undefined') {
        LESSON_DATA.forEach(function (l) {
          if (l.ex) out.push({ t: 'пример', title: l.ex, sub: (l.exRu || '') + ' · ' + (l.eng || ''), tab: 'tab5', q: l.eng || '' });
        });
      }
    } catch (e) {}

    /* ═══ шпаргалки (📌): семьи слов, синонимы, суффиксы, ложные друзья,
           лайфхаки, связки, ловушки, предлоги, вспомогательные, фразовые ═══ */
    try {
      if (typeof WORD_FAMILIES !== 'undefined' && WORD_FAMILIES) {
        WORD_FAMILIES.forEach(function (f) {
          var forms = (f.forms || []).map(function (x) { return x.word; }).join(', ');
          out.push({ t: 'семья', title: f.base, sub: f.ru + (forms ? ' · ' + forms : ''), tab: 'tab19', q: f.base });
          (f.forms || []).forEach(function (x) {
            out.push({ t: 'слово семьи', title: x.word,
              sub: (x.affix ? x.affix + ' · ' : '') + x.ru + ' · семья «' + f.base + '»', tab: 'tab19', q: x.word });
          });
          (f.examples || []).forEach(function (ex) {
            out.push({ t: 'пример', title: ex.en, sub: (ex.ru || '') + ' · семья «' + f.base + '»', tab: 'tab19', q: f.base });
          });
        });
      }
    } catch (e) {}

    try {
      if (typeof CORE_WORDS !== 'undefined' && CORE_WORDS) {
        CORE_WORDS.forEach(function (w) {
          out.push({ t: 'ядро', title: w.en, sub: (w.ru || '') + ' · частотное ядро', tab: 'tab19', q: w.en });
        });
      }
    } catch (e) {}

    try {
      if (typeof TOPIC_SETS !== 'undefined' && TOPIC_SETS) {
        TOPIC_SETS.forEach(function (t2) {
          out.push({ t: 'тема', title: (t2.emoji ? t2.emoji + ' ' : '') + t2.title,
            sub: 'тема словаря · ' + (t2.items || []).length + ' слов', tab: 'tab19', q: t2.title });
          (t2.items || []).forEach(function (w) {
            out.push({ t: 'слово темы', title: w.en, sub: (w.ru || '') + ' · тема «' + t2.title + '»', tab: 'tab19', q: w.en });
          });
        });
      }
    } catch (e) {}

    try {
      if (typeof SYNONYM_SETS !== 'undefined' && SYNONYM_SETS) {
        SYNONYM_SETS.forEach(function (x) {
          out.push({ t: 'синонимы', title: x.base, sub: x.ru + ' · ' + (x.items || []).map(function (i) { return i.w; }).join(', '), tab: 'tab19', q: x.base });
          (x.items || []).forEach(function (i) {
            out.push({ t: 'синоним', title: i.w, sub: (i.ru || '') + ' · к «' + x.base + '»', tab: 'tab19', q: i.w });
          });
        });
      }
    } catch (e) {}

    try {
      if (typeof SUFFIX_SETS !== 'undefined' && SUFFIX_SETS) {
        SUFFIX_SETS.forEach(function (x) {
          out.push({ t: 'суффикс', title: x.badge, sub: (x.title || '') + ' · ' + (x.ru || ''), tab: 'tab19', q: x.badge.replace(/^-/, '') });
          (x.pairs || []).forEach(function (p) {
            out.push({ t: 'словообразование', title: p.to, sub: p.from + ' → ' + p.to + ' · ' + (p.ru || '') + ' (' + x.badge + ')', tab: 'tab19', q: p.to });
          });
        });
      }
    } catch (e) {}

    try {
      if (typeof FALSE_FRIENDS !== 'undefined' && FALSE_FRIENDS) {
        FALSE_FRIENDS.forEach(function (f) {
          out.push({ t: 'ложный друг', title: f.w, sub: (f.ru || '') + ' · ' + (f.note || ''), tab: 'tab19', q: f.w });
        });
      }
    } catch (e) {}

    try {
      if (typeof LIFEHACKS !== 'undefined' && LIFEHACKS) {
        LIFEHACKS.forEach(function (h) {
          out.push({ t: 'лайфхак', title: h.title, sub: (h.tag ? h.tag + ' · ' : '') + String(h.text || '').slice(0, 110), tab: 'tab19', q: h.title });
        });
      }
    } catch (e) {}

    try {
      if (typeof LINKERS !== 'undefined' && LINKERS) {
        LINKERS.forEach(function (g) {
          (g.items || []).forEach(function (i) {
            out.push({ t: 'связка', title: i.en, sub: (i.ru || '') + (g.fn ? ' · ' + g.fn : ''), tab: 'tab19', q: i.en });
          });
        });
      }
    } catch (e) {}

    try {
      if (typeof RU_TRAPS !== 'undefined' && RU_TRAPS) {
        RU_TRAPS.forEach(function (t3) {
          out.push({ t: 'ловушка', title: t3.right, sub: 'вместо «' + t3.wrong + '» · ' + (t3.ru || ''), tab: 'tab19', q: t3.right });
        });
      }
    } catch (e) {}

    try {
      if (typeof ADJ_PREP !== 'undefined' && ADJ_PREP) {
        ADJ_PREP.forEach(function (g) {
          (g.items || []).forEach(function (i) {
            out.push({ t: 'предлог+прил.', title: i.adj, sub: (i.ru || '') + ' · ' + (i.ex || ''), tab: 'tab19', q: i.adj });
          });
        });
      }
    } catch (e) {}

    try {
      if (typeof AUX_CHEATS !== 'undefined' && AUX_CHEATS) {
        AUX_CHEATS.forEach(function (a) {
          out.push({ t: 'вспомогательный', title: a.aux, sub: (a.sense || '') + ' · ' + (a.whoRu || ''), tab: 'tab19', q: a.aux });
        });
      }
    } catch (e) {}

    try {
      if (typeof PHRASAL_NOTE !== 'undefined' && PHRASAL_NOTE) {
        PHRASAL_NOTE.forEach(function (g) {
          (g.items || []).forEach(function (i) {
            out.push({ t: 'фразовый', title: i.pv, sub: (i.ru || '') + ' · ' + (i.ex || ''), tab: 'tab19', q: i.pv });
          });
        });
      }
    } catch (e) {}

    // ── мои карточки в шпаргалках ───────────────────────────────────
    try {
      if (window.MyCards && MyCards.sections && MyCards.all) {
        MyCards.sections.forEach(function (sec) {
          (MyCards.all(sec.id) || []).forEach(function (c) {
            var title = c.base || c.badge || c.w || c.en || c.adj || c.aux || c.verb || c.title || c.title_en || c.pv || c.wrong || 'моя карточка';
            var sub = c.ru || c.note || c.mean || '';
            out.push({ t: 'моя карточка', title: String(title), sub: 'раздел «' + sec.title + '»' + (sub ? ' · ' + sub : ''), tab: 'tab19', q: String(title) });
          });
        });
      }
    } catch (e) {}

    /* ═══ остальные вкладки: глаголы, времена, приставки, магия,
           таблицы и постеры, письмо, произношение, план, уроки ═══ */
    try {
      if (typeof verbs !== 'undefined' && verbs) {
        verbs.forEach(function (v) {
          out.push({ t: 'глагол', title: v.v1, sub: (v.trans || '') + ' · ' + (v.v2 || '') + ' · ' + (v.v3 || ''), tab: 'tab2', q: v.v1 });
        });
      }
    } catch (e) {}

    try {
      if (typeof tenses !== 'undefined' && tenses) {
        tenses.forEach(function (t4) {
          out.push({ t: 'время', title: t4.name, sub: (t4.emoji ? t4.emoji + ' ' : '') + (t4.formula || '') + ' · ' + String(t4.meaning || '').slice(0, 70), tab: 'tab3', q: String(t4.name || '').split(' ')[0] });
        });
      }
    } catch (e) {}

    try {
      if (typeof prefixes !== 'undefined' && prefixes) {
        prefixes.forEach(function (p) {
          out.push({ t: p.type === 'root' ? 'корень' : 'приставка', title: p.affix || p.id,
            sub: (p.meaning || '') + (p.assoc ? ' · ' + p.assoc : ''), tab: 'tab9', q: p.affix || p.id });
          (p.words || p.examples || []).slice(0, 12).forEach(function (w) {
            var en = typeof w === 'string' ? w : (w.word || w.en || '');
            var ru = typeof w === 'string' ? '' : (w.ru || '');
            if (!en) return;
            out.push({ t: 'слово с приставкой', title: en, sub: (ru ? ru + ' · ' : '') + (p.affix || '') + ' (' + String(p.meaning || '').slice(0, 40) + ')', tab: 'tab9', q: en });
          });
        });
      }
    } catch (e) {}

    try {
      if (typeof magicWords !== 'undefined' && magicWords) {
        magicWords.forEach(function (w) {
          out.push({ t: 'магия слова', title: w.word, sub: (w.ru || '') + ' · ' + String(w.note || '').slice(0, 70), tab: 'tab10', q: w.word });
        });
      }
    } catch (e) {}

    try {
      if (typeof survivalPhrases !== 'undefined' && survivalPhrases) {
        survivalPhrases.forEach(function (p) {
          out.push({ t: 'фраза выживания', title: p.en, sub: p.ru || '', tab: 'tab10', q: p.en });
        });
      }
    } catch (e) {}

    try {
      if (typeof PHRASES50 !== 'undefined' && PHRASES50) {
        PHRASES50.forEach(function (p) { out.push({ t: 'фраза', title: p.en, sub: p.ru || '', tab: 'tab8', q: p.en }); });
      }
      if (typeof NB_PHRASES !== 'undefined' && NB_PHRASES) {
        NB_PHRASES.forEach(function (p) { out.push({ t: 'фраза', title: p.en, sub: p.ru || '', tab: 'tab8', q: p.en }); });
      }
      if (typeof WHO_QA !== 'undefined' && WHO_QA) {
        WHO_QA.forEach(function (q2) { out.push({ t: 'вопрос-ответ', title: q2.q, sub: q2.a || '', tab: 'tab8', q: '' }); });
      }
      if (typeof IDO_BANK !== 'undefined' && IDO_BANK) {
        IDO_BANK.forEach(function (b) {
          out.push({ t: 'диалог-образец', title: b.q, sub: b.ru || '', tab: 'tab8', q: '' });
          (b.items || []).slice(0, 6).forEach(function (it) {
            if (!it || !it[0]) return;
            out.push({ t: 'реплика', title: it[0], sub: it[1] || '', tab: 'tab8', q: '' });
          });
        });
      }
    } catch (e) {}

    try {
      if (typeof PREP_BANK !== 'undefined' && PREP_BANK) {
        PREP_BANK.forEach(function (p) {
          out.push({ t: 'предлог', title: p.prep, sub: (p.ru || '') + ' · ' + String(p.rule || '').slice(0, 80), tab: 'tab1', q: p.prep });
        });
      }
      if (typeof FIXED_PREPS !== 'undefined' && FIXED_PREPS) {
        FIXED_PREPS.forEach(function (f) {
          out.push({ t: 'предлог+слово', title: f.word + ' ' + f.prep, sub: (f.ru || '') + ' · ' + (f.ex || ''), tab: 'tab1', q: f.word });
        });
      }
    } catch (e) {}

    try {
      var posters = [];
      if (typeof POSTER_CARDS !== 'undefined' && POSTER_CARDS) posters = posters.concat(POSTER_CARDS);
      if (typeof CONJ_POSTERS !== 'undefined' && CONJ_POSTERS) posters = posters.concat(CONJ_POSTERS);
      if (typeof VOCAB_POSTERS !== 'undefined' && VOCAB_POSTERS) posters = posters.concat(VOCAB_POSTERS);
      if (typeof SYNONYM_POSTERS !== 'undefined' && SYNONYM_POSTERS) posters = posters.concat(SYNONYM_POSTERS);
      if (typeof AUX_MATRIX_POSTER !== 'undefined' && AUX_MATRIX_POSTER && AUX_MATRIX_POSTER.items) posters.push(AUX_MATRIX_POSTER);
      posters.forEach(function (p) {
        out.push({ t: 'таблица', title: p.title_ru || p.title_en || p.id, sub: (p.group || '') + ' · ' + (p.title_en || ''), tab: 'tab18', q: p.title_ru || p.title_en || '' });
        (p.items || []).forEach(function (i) {
          if (!i || !i.w) return;
          out.push({ t: 'сочетание', title: i.w, sub: (i.ru || '') + ' · ' + (p.title_ru || ''), tab: 'tab18', q: i.w });
        });
      });
    } catch (e) {}

    try {
      if (typeof PHRASAL100 !== 'undefined' && PHRASAL100) {
        PHRASAL100.forEach(function (p) {
          out.push({ t: 'фразовый', title: p.pv, sub: (p.ru || '') + ' · ' + (p.ex || ''), tab: 'tab18', q: p.pv });
        });
      }
    } catch (e) {}

    try {
      if (typeof DAYS_DATA !== 'undefined' && DAYS_DATA) {
        DAYS_DATA.forEach(function (d) {
          out.push({ t: 'день недели', title: d.day, sub: (d.ru || '') + ' · ' + (d.origin || ''), tab: 'tab18', q: d.day });
        });
      }
      if (typeof RESTAURANT_GROUPS !== 'undefined' && RESTAURANT_GROUPS) {
        RESTAURANT_GROUPS.forEach(function (g1) {
          (g1.items || []).forEach(function (i) {
            if (!i || !i[0]) return;
            out.push({ t: 'в ресторане', title: i[0], sub: (i[1] || '') + ' · ' + (g1.title || ''), tab: 'tab18', q: '' });
          });
        });
      }
    } catch (e) {}

    try {
      if (typeof WRITING_TASKS !== 'undefined' && WRITING_TASKS) {
        WRITING_TASKS.forEach(function (w) {
          out.push({ t: 'задание письма', title: w.title, sub: String(w.task || '').slice(0, 110), tab: 'tab28', q: '' });
        });
      }
      if (typeof WRITING_LINKERS !== 'undefined' && WRITING_LINKERS) {
        WRITING_LINKERS.forEach(function (g2) {
          (g2.items || []).forEach(function (it) {
            out.push({ t: 'связка для письма', title: it, sub: 'группа: ' + (g2.group || ''), tab: 'tab28', q: '' });
          });
        });
      }
      if (typeof WRITING_COMMON_MISTAKES !== 'undefined' && WRITING_COMMON_MISTAKES) {
        WRITING_COMMON_MISTAKES.forEach(function (m) {
          out.push({ t: 'ошибка письма', title: m.demo || m.fix || '', sub: (m.why || '') + (m.demoFix ? ' · правильно: ' + m.demoFix : ''), tab: 'tab28', q: '' });
        });
      }
    } catch (e) {}

    try {
      if (typeof INTONATION_SCHEMES !== 'undefined' && INTONATION_SCHEMES) {
        INTONATION_SCHEMES.forEach(function (x) {
          out.push({ t: 'интонация', title: x.title, sub: (x.glyph ? x.glyph + ' · ' : '') + String(x.pattern || '').slice(0, 90), tab: 'tab25', q: '' });
        });
      }
      if (typeof READING_PARAGRAPHS !== 'undefined' && READING_PARAGRAPHS) {
        READING_PARAGRAPHS.forEach(function (x) {
          out.push({ t: 'текст для чтения', title: x.title, sub: String(x.text || '').slice(0, 100), tab: 'tab25', q: '' });
        });
      }
      if (typeof HARD_SOUNDS !== 'undefined' && HARD_SOUNDS) {
        HARD_SOUNDS.forEach(function (x) {
          out.push({ t: 'звук', title: x.ipa, sub: x.name + ' · ' + String(x.how || '').slice(0, 80), tab: 'tab25', q: '' });
        });
      }
      if (typeof MINIMAL_PAIRS !== 'undefined' && MINIMAL_PAIRS) {
        MINIMAL_PAIRS.forEach(function (x) {
          out.push({ t: 'минимальная пара', title: x.a + ' / ' + x.b, sub: (x.ruA || '') + ' / ' + (x.ruB || ''), tab: 'tab25', q: '' });
        });
      }
    } catch (e) {}

    try {
      if (typeof COURSE_STEPS !== 'undefined' && COURSE_STEPS) {
        COURSE_STEPS.forEach(function (st) {
          out.push({ t: 'шаг плана', title: st.title, sub: String(st.why || '').slice(0, 110), tab: 'tab24', q: '' });
        });
      }
      if (typeof TEACHER_LESSONS !== 'undefined' && TEACHER_LESSONS) {
        TEACHER_LESSONS.forEach(function (l) {
          out.push({ t: 'урок', title: l.title, sub: (l.level ? l.level + ' · ' : '') + String(l.goal || '').slice(0, 100), tab: 'tab33', q: '' });
        });
      }
    } catch (e) {}

    index = out.map(function (e) {
      e.s = (e.title + ' ' + (e.sub || '')).toLowerCase();
      e.st = e.s.split(/[^a-zа-яё]+/).filter(function (w) { return w.length > 3; }).slice(0, 20).map(stem);
      return e;
    });
    return index;
  }

  var overlay = null, input = null, listBox = null, sel = 0, results = [];

  function buildOverlay() {
    overlay = document.createElement('div');
    overlay.id = 'enSearchOverlay';
    overlay.className = 'sq-overlay';
    overlay.innerHTML =
      '<div class="sq-box" role="dialog" aria-label="Поиск по приложению">' +
      '<div class="sq-head"><span class="sq-ico">🔍</span>' +
      '<input type="text" id="enSearchInput" class="sq-input" placeholder="Ищи везде: слово, семью слов, суффикс, глагол, время, фразу, урок, вкладку…" ' +
      'autocomplete="off" spellcheck="false">' +
      '<button type="button" class="sq-close" id="enSearchClose" title="Закрыть (Esc)">✕</button></div>' +
      '<div class="sq-list" id="enSearchList"></div>' +
      '<div class="sq-foot">↑↓ — выбрать · Enter — открыть · Esc — закрыть · ищет везде: словарь, шпаргалки и семьи слов, глаголы, времена, приставки, таблицы, письмо, произношение, уроки, вкладки</div>' +
      '</div>';
    document.body.appendChild(overlay);
    input = overlay.querySelector('#enSearchInput');
    listBox = overlay.querySelector('#enSearchList');
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeSearch(); });
    overlay.querySelector('#enSearchClose').addEventListener('click', closeSearch);
    input.addEventListener('input', function () { renderResults(input.value); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(results.length - 1, sel + 1); paintSel(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); paintSel(); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(results[sel]); }
      else if (e.key === 'Escape') { e.preventDefault(); closeSearch(); }
    });
  }

  function openSearch() {
    if (!overlay) buildOverlay();
    buildIndex();
    overlay.classList.add('open');
    open = true;
    input.value = '';
    renderResults('');
    setTimeout(function () { input.focus(); }, 30);
  }
  function closeSearch() {
    if (!overlay) return;
    overlay.classList.remove('open');
    open = false;
  }

  function renderResults(q) {
    var query = String(q || '').trim().toLowerCase();
    var pool = index || [];
    var list;
    if (!query) {
      // на старте — только разделы и самые полезные подсказки
      list = pool.filter(function (e) { return e.t === 'раздел'; }).slice(0, 40);
    } else {
      var words = query.split(/\s+/).filter(Boolean);
      var scored = [];
      for (var i = 0; i < pool.length; i++) {
        var e = pool[i], ok = true, sc = 0;
        for (var w = 0; w < words.length; w++) {
          var pos = e.s.indexOf(words[w]);
          if (pos < 0) {
            var qs = stem(words[w]);
            if (qs.length > 3 && e.st && e.st.indexOf(qs) !== -1) { sc += 0.5; continue; }
            ok = false; break;
          }
          sc += pos === 0 ? 3 : (pos < 12 ? 2 : 1);
        }
        if (ok) scored.push({ e: e, sc: sc + (e.t === 'слово' ? 1 : (e.t === 'наработка' ? 2 : 0)) });
        if (scored.length > 20000) break;
      }
      scored.sort(function (a, b) { return b.sc - a.sc; });
      list = scored.slice(0, 100).map(function (x) { return x.e; });
    }
    results = list;
    sel = 0;
    if (!list.length) {
      listBox.innerHTML = '<div class="sq-empty">Ничего не нашлось. Попробуй короче: «used to», «семья», «-ness», «магазин».</div>';
      return;
    }
    // группируем по типу
    var order = ['раздел', 'наработка', 'слово', 'слово семьи', 'семья', 'синоним', 'синонимы', 'словообразование', 'суффикс',
      'ядро', 'слово темы', 'тема', 'ложный друг', 'ловушка', 'связка', 'связка для письма', 'предлог+прил.', 'предлог+слово', 'предлог',
      'вспомогательный', 'фразовый', 'моя карточка', 'глагол', 'время', 'приставка', 'корень', 'слово с приставкой', 'магия слова',
      'выражение', 'фраза', 'фраза выживания', 'вопрос-ответ', 'диалог-образец', 'реплика', 'диалог', 'конструкция',
      'таблица', 'сочетание', 'день недели', 'в ресторане', 'задание письма', 'ошибка письма', 'интонация', 'текст для чтения',
      'звук', 'минимальная пара', 'шаг плана', 'урок', 'пример', 'рассказ', 'лайфхак'];
    var groups = {};
    list.forEach(function (e) { (groups[e.t] = groups[e.t] || []).push(e); });
    var html = '';
    order.forEach(function (t) {
      if (!groups[t]) return;
      html += '<div class="sq-group">' + esc(t) + ' · ' + groups[t].length + '</div>';
      groups[t].slice(0, 14).forEach(function (e) {
        var idx = list.indexOf(e);
        html += '<div class="sq-wrap' + (idx === sel ? ' sel' : '') + '">' +
          '<button type="button" class="sq-item" data-sq-i="' + idx + '">' +
          '<span class="sq-title">' + esc(e.title) + '</span>' +
          '<span class="sq-sub">' + esc(e.sub || '') + '</span>' +
          '<span class="sq-go">' + esc((tabLabel(e.tab) || 'открыть').slice(0, 22)) + ' →</span></button>' +
          (e.artId ? '<button type="button" class="sq-del" data-sq-del="' + esc(e.artId) + '" title="Удалить наработку">🗑</button>' : '') +
          '</div>';
      });
    });
    listBox.innerHTML = html;
    listBox.querySelectorAll('[data-sq-i]').forEach(function (b) {
      b.addEventListener('click', function () { pick(results[Number(b.getAttribute('data-sq-i'))]); });
    });
    listBox.querySelectorAll('[data-sq-del]').forEach(function (b) {
      b.addEventListener('click', function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        var id = b.getAttribute('data-sq-del');
        try { if (window.AI && AI.removeArtifact) AI.removeArtifact(id); } catch (e) {}
        index = null;          // пересобрать индекс без удалённой записи
        renderResults(input ? input.value : '');
      });
    });
  }

  function paintSel() {
    listBox.querySelectorAll('.sq-item').forEach(function (b) {
      b.classList.toggle('sel', Number(b.getAttribute('data-sq-i')) === sel);
    });
    var cur = listBox.querySelector('.sq-item.sel');
    if (cur) cur.scrollIntoView({ block: 'nearest' });
  }

  function pick(e) {
    if (!e) return;
    closeSearch();
    if (e.artId) {
      var art = null;
      try {
        (window.AI.artifacts() || []).forEach(function (a) { if (a.id === e.artId) art = a; });
      } catch (err) {}
      if (art) showArtifact(art);
      return;
    }
    try {
      window.switchTab(e.tab);
    } catch (err) {}
    if (!e.q) return;
    setTimeout(function () {
      var host = document.getElementById(e.tab);
      if (!host) return;
      var field = host.querySelector('#dictSearchInput, input.search-input, input[type="search"], input[type="text"]');
      if (field) {
        field.value = e.q;
        field.dispatchEvent(new Event('input', { bubbles: true }));
        try { field.focus(); } catch (err) {}
      }
    }, 260);
  }

  // показать наработку ИИ (найденную поиском)
  function showArtifact(a) {
    var old = document.getElementById('enArtifactBox');
    if (old) old.remove();
    var box = document.createElement('div');
    box.id = 'enArtifactBox';
    var body = (window.AI && AI.renderText) ? AI.renderText(a.body || '') : String(a.body || '');
    box.innerHTML = '<div class="ar-card"><div class="ar-head"><b>💾 ' + esc(a.title) + '</b>' +
      '<button type="button" class="ar-close" aria-label="Закрыть">✕</button></div>' +
      '<div class="ar-body">' + body + '</div>' +
      '<div class="ar-foot">Наработка ИИ · ' + new Date((a.editedAt || a.at) || Date.now()).toLocaleString('ru-RU') +
      '<span class="ar-foot-btns">' +
      '<button type="button" class="ar-more" data-ar-edit="' + esc(a.id) + '">✏️ Править</button>' +
      '<button type="button" class="ar-more" data-ar-all="1">💾 Все сохранения</button>' +
      '</span></div></div>';
    document.body.appendChild(box);
    box.querySelector('.ar-close').addEventListener('click', function () { box.remove(); });
    var editBtn = box.querySelector('[data-ar-edit]');
    if (editBtn) editBtn.addEventListener('click', function () {
      box.remove();
      try {
        window.switchTab('tab35');
        if (window.Saves && Saves.edit) setTimeout(function () { Saves.edit(editBtn.getAttribute('data-ar-edit')); }, 60);
      } catch (e) {}
    });
    var allBtn = box.querySelector('[data-ar-all]');
    if (allBtn) allBtn.addEventListener('click', function () {
      box.remove();
      try { window.switchTab('tab35'); if (window.Saves) setTimeout(function () { Saves.render(); }, 60); } catch (e) {}
    });
    box.addEventListener('click', function (e) { if (e.target === box) box.remove(); });
    document.addEventListener('keydown', function esc2(e) {
      if (e.key === 'Escape') { box.remove(); document.removeEventListener('keydown', esc2); }
    });
  }

  /* ── поиск по вкладкам: поле в полосе вкладок ──────────────────── */
  function tabSearch() {
    var strip = document.querySelector('.tabs');
    if (!strip || document.getElementById('tabSearch')) return;
    var input = document.createElement('input');
    input.type = 'text';
    input.id = 'tabSearch';
    input.className = 'tab-search';
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('placeholder', '🔍 фильтр вкладок… Enter — искать по словам');
    input.setAttribute('aria-label', 'Поиск по вкладкам');
    strip.parentNode.insertBefore(input, strip);
    function filter() {
      var q = String(input.value || '').trim().toLowerCase();
      var found = 0;
      document.querySelectorAll('.tab-btn').forEach(function (b) {
        var txt = (b.textContent + ' ' + (b.getAttribute('title') || '')).toLowerCase();
        var show = !q || txt.indexOf(q) !== -1;
        b.style.display = show ? '' : 'none';
        if (show) found++;
      });
      strip.classList.toggle('filtering', !!q);
      /* v143: раньше при «ничего не нашлось» все вкладки прятались и оставалась
         пустая белая полоса — выглядело как сломанный поиск по словам.
         Теперь вкладки остаются на месте, а рядом появляется живая
         подсказка «искать это слово по всему приложению». */
      var hint = document.getElementById('tabSearchHint');
      if (q && found === 0) {
        if (!hint) {
          hint = document.createElement('button');
          hint.type = 'button';
          hint.id = 'tabSearchHint';
          hint.className = 'tab-search-hint';
          strip.parentNode.insertBefore(hint, strip);
          hint.addEventListener('click', function () { goSearch(); });
        }
        hint.innerHTML = '🔎 Вкладки с таким названием нет — искать <b>«' + input.value.replace(/[<>&]/g, '') + '»</b> по словам?';
        hint.hidden = false;
        document.querySelectorAll('.tab-btn').forEach(function (b) { b.style.display = ''; });
      } else if (hint) {
        hint.hidden = true;
      }
      if (q) input.setAttribute('placeholder', '🔍 фильтр вкладок… Enter — искать по словам');
      else input.setAttribute('placeholder', '🔍 фильтр вкладок… Enter — искать по словам');

      function goSearch() {
        var q0 = String(input.value || '').trim();
        if (!q0) return;
        openSearch();
        input.value = '';
        filter();
        var f = document.getElementById('enSearchInput') || document.getElementById('chSearch');
        if (f) { f.value = q0; f.dispatchEvent(new Event('input', { bubbles: true })); try { f.focus(); } catch (e) {} }
      }
    }
    input.addEventListener('input', filter);
    input.addEventListener('keydown', function (e) {
      function found4() {
        var n = 0;
        document.querySelectorAll('.tab-btn').forEach(function (b) { if (b.style.display !== 'none') n++; });
        return n > 0;
      }
      function input2() { return document.getElementById('enSearchInput'); }
      if (e.key === 'Escape') { input.value = ''; filter(); input.blur(); }
      if (e.key === 'Enter') {
        var first = Array.prototype.slice.call(document.querySelectorAll('.tab-btn'))
          .filter(function (b) { return b.style.display !== 'none'; })[0];
        if (first && found4()) { window.switchTab(first.getAttribute('data-tab')); input.value = ''; filter(); }
        else if (String(input.value || '').trim()) {
          // вкладки не нашлось — ищем по всему приложению, запрос не теряем
          var q0 = input.value;
          openSearch();
          input.value = ''; filter();
          if (input2()) { input2().value = q0; input2().dispatchEvent(new Event('input', { bubbles: true })); }
        }
      }
    });
  }

  /* ── плашка «доступно обновление» ──────────────────────────────── */
  function showUpdateBar(reg) {
    // вторая плашка об обновлении не нужна: safe.js уже показывает свою
    if (window.Safe && Safe.checkForUpdate) return;
    if (document.getElementById('enUpdateBar')) return;
    var bar = document.createElement('div');
    bar.id = 'enUpdateBar';
    bar.innerHTML = '<span>🔄 Приложение обновилось</span>' +
      '<button type="button" id="enUpdateGo">Обновить</button>' +
      '<button type="button" id="enUpdateLater" title="Позже">✕</button>';
    document.body.appendChild(bar);
    bar.querySelector('#enUpdateGo').addEventListener('click', function () {
      try { location.reload(); } catch (e) {}
    });
    bar.querySelector('#enUpdateLater').addEventListener('click', function () { bar.remove(); });
  }

  function watchSW() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.ready.then(function (reg) {
      if (reg.waiting) showUpdateBar(reg);
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', function () {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) showUpdateBar(reg);
        });
      });
      // раз в полчаса проверяем обновление, чтобы не ждать перезапуска
      setInterval(function () { try { reg.update(); } catch (e) {} }, 30 * 60 * 1000);
    }).catch(function () {});
  }

  /* ── кнопки в шапке и горячие клавиши ──────────────────────────── */
  function wire() {
    var night = document.getElementById('uiNightBtn');
    var down = document.getElementById('uiFsDown');
    var up = document.getElementById('uiFsUp');
    var search = document.getElementById('uiSearchBtn');
    if (night) night.addEventListener('click', toggleNight);
    if (down) down.addEventListener('click', function () { bumpFont(-1); });
    if (up) up.addEventListener('click', function () { bumpFont(1); });
    if (search) search.addEventListener('click', openSearch);

    document.addEventListener('keydown', function (e) {
      var k = (e.key || '').toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); open ? closeSearch() : openSearch(); }
      else if (k === 'escape' && open) { e.preventDefault(); closeSearch(); }
    });
  }

  window.UIExtras = {
    search: openSearch,
    showArtifact: showArtifact,
    artifactsCount: function () { try { return (window.AI && AI.artifacts ? AI.artifacts().length : 0); } catch (e) { return 0; } },
    night: toggleNight,
    font: bumpFont,
    state: function () { return { night: st.night, fs: st.fs }; },
    indexSize: function () { return (index || buildIndex()).length; }
  };

  function boot() {
    load();
    applyUI();
    wire();
    tabSearch();
    watchSW();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
