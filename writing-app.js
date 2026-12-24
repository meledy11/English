// ═══════════════════════════════════════════════════════════════════
// writing-app.js — вкладка «✍️ Письмо»: связный текст, а не одна фраза
// ───────────────────────────────────────────────────────────────────
// Без языковой модели, поэтому проверка честная и механическая:
//   • объём и структура (слова, предложения, приветствие/прощание);
//   • обязательные пункты задания — по ключевым словам;
//   • связки, которые реально использованы;
//   • 26 типичных русских ошибок (I very like, I am agree, advices…);
//   • механика: заглавные буквы, точки в конце, слишком длинные фразы;
//   • повторы одного слова.
// Плюс образец с переводом и 🔊 — но показывается только по кнопке.
// Черновики хранятся в localStorage `enWriting:v1`.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var KEY = 'enWriting:v1';
  var root = null;

  var state = {
    view: 'list',        // list | write
    type: 'all',         // all | letter | essay | email | story
    taskId: null,
    checked: false,
    result: null,
    showModel: false,
    showTemplate: false,
    aiBusy: false,
    aiData: null,
    aiErr: ''
  };

  var TYPES = {
    all:    { label: 'Все', emoji: '🗂' },
    letter: { label: 'Письма другу', emoji: '📨' },
    essay:  { label: 'Эссе', emoji: '💬' },
    email:  { label: 'Деловые письма', emoji: '💼' },
    story:  { label: 'Рассказы и описания', emoji: '📖' },
    free:   { label: 'Свободное письмо', emoji: '✍️' }
  };

  // «Свободное письмо»: без задания — пишешь что хочешь, ИИ разбирает
  var FREE_TASK = {
    id: 'free', type: 'free', emoji: '✍️', title: 'Свободное письмо',
    task: 'Пиши что хочешь: письмо, эссе, заметку, кусок дневника. ИИ разберёт ошибки, оценит уровень ' +
      'и покажет, как сказать сильнее.',
    minWords: 20, plan: [], bullets: [], template: '', model: '', modelRu: ''
  };

  var STOP = ('a an the and or but if of to in on at for with from by as is are was were be been am i you he she it we they my your his her its our their me him us them this that these those '
    + 'do does did have has had will would can could shall should may might must not no so very just also there here what which who whom when where why how all any some many much more most '
    + 'about into over under than then them too only own same such both each other again once').split(' ');

  /* ── утилиты ───────────────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function say(text) {
    var t = String(text || '').replace(/'/g, "\\'").replace(/\n/g, ' ');
    return '<button type="button" class="wr-say" onclick="event.stopPropagation();speakText(\'' + t + '\')" title="Прослушать">🔊</button>';
  }
  function store() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!s || typeof s !== 'object') s = {};
    s.drafts = s.drafts || {};
    s.done = s.done || {};
    return s;
  }
  function persist(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }
  function draftOf(id) { return store().drafts[id] || ''; }
  function doneOf(id) { return store().done[id] || null; }
  function tasksAll() {
    var base = (typeof WRITING_TASKS !== 'undefined') ? WRITING_TASKS.slice() : [];
    return [FREE_TASK].concat(base);
  }

  function taskById(id) {
    var list = tasksAll();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function words(text) {
    return String(text || '').replace(/[^A-Za-z'’\- ]/g, ' ').split(/\s+/).filter(Boolean).length;
  }
  function splitSentences(text) {
    return String(text || '').replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  /* ── проверка текста ───────────────────────────────────────────── */
  function checkWriting(text, task) {
    text = String(text || '');
    task = task || { bullets: [], minWords: 0 };
    var low = ' ' + text.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, ' ') + ' ';
    var w = words(text);
    var sents = splitSentences(text);

    // обязательные пункты — по ключевым словам
    var bullets = (task.bullets || []).map(function (b) {
      var hit = (b.keys || []).some(function (k) { return low.indexOf(String(k).toLowerCase()) !== -1; });
      return { ru: b.ru, ok: hit };
    });

    // связки
    var connectors = [];
    (typeof WRITING_LINKERS !== 'undefined' ? WRITING_LINKERS : []).forEach(function (g) {
      g.items.forEach(function (it) {
        if (low.indexOf(' ' + it.toLowerCase() + ' ') !== -1 && connectors.indexOf(it) === -1) connectors.push(it);
      });
    });

    // русские ловушки
    var mistakes = [];
    (typeof WRITING_COMMON_MISTAKES !== 'undefined' ? WRITING_COMMON_MISTAKES : []).forEach(function (m) {
      var re;
      try { re = new RegExp(m.re, 'gi'); } catch (e) { return; }
      var mm;
      while ((mm = re.exec(text)) !== null) {
        var fixed = '';
        try { fixed = mm[0].replace(new RegExp(m.re, 'i'), m.fix); } catch (e) { fixed = ''; }
        mistakes.push({ found: mm[0], fix: fixed, why: m.why });
        if (mistakes.length >= 12) break;
        if (mm.index === re.lastIndex) re.lastIndex++;
      }
    });

    // структура письма
    var trimmed = text.trim();
    var greeting = /^(dear|hi|hello|good (morning|afternoon|evening))\b/i.test(trimmed);
    var closing = /(best wishes|kind regards|yours (sincerely|faithfully)|see you|take care|with love|regards|sincerely|cheers)/i.test(text);
    var needsLetter = task.type === 'letter' || task.type === 'email';

    // механика
    var capsBad = 0, noFinalDot = 0;
    sents.forEach(function (s) {
      var first = s.replace(/^["'«(\s]+/, '').charAt(0);
      if (first && first === first.toLowerCase() && /[a-zа-я]/i.test(first)) capsBad++;
      if (!/[.!?…]$/.test(s)) noFinalDot++;
    });
    var longSents = sents.filter(function (s) { return words(s) > 28; }).length;
    // «i» вместо «I» — самая частая механика в письме
    var lowerI = (text.match(/(^|[^A-Za-z'’])i(?=[^A-Za-z'’]|$)/g) || []).length;

    // повторы (без служебных слов)
    var freq = {}, top = null;
    String(text).toLowerCase().replace(/[’]/g, "'").replace(/[^a-z'\- ]/g, ' ').split(/\s+/).forEach(function (x) {
      if (!x || x.length < 3 || STOP.indexOf(x) !== -1) return;
      freq[x] = (freq[x] || 0) + 1;
      if (!top || freq[x] > freq[top]) top = x;
    });
    var repeat = (top && freq[top] >= 4) ? { word: top, count: freq[top] } : null;

    var okBullets = bullets.filter(function (b) { return b.ok; }).length;
    var minOk = w >= (task.minWords || 0);
    var structureOk = !needsLetter || (greeting && closing);
    var avgLen = sents.length ? Math.round(w / sents.length * 10) / 10 : 0;

    var verdict = (minOk && okBullets === bullets.length && !mistakes.length && structureOk && !capsBad && !lowerI)
      ? 'done'
      : (okBullets >= Math.max(2, bullets.length - 1) && w >= Math.round((task.minWords || 0) * 0.7))
        ? 'almost' : 'work';

    return {
      words: w, sentences: sents.length, avgLen: avgLen,
      minWords: task.minWords || 0, minOk: minOk,
      bullets: bullets, okBullets: okBullets,
      connectors: connectors, mistakes: mistakes,
      greeting: greeting, closing: closing, needsLetter: needsLetter, structureOk: structureOk,
      capsBad: capsBad, noFinalDot: noFinalDot, longSents: longSents, lowerI: lowerI,
      repeat: repeat, verdict: verdict
    };
  }

  /* ── список заданий ────────────────────────────────────────────── */
  function listHtml() {
    var tasks = tasksAll();
    var done = store().done;
    var html = '<div class="wr-hero">' +
        '<div class="wr-hero-emoji" aria-hidden="true">✍️</div>' +
        '<div class="wr-hero-txt"><h2>Письмо: связный текст</h2>' +
        '<p>12 заданий: письма другу, эссе, деловые письма и рассказы. Проверка без языковой модели, но честная: ' +
        'объём, обязательные пункты, связки, структура и <b>26 русских ловушек</b> вроде «I very like» и «I am agree». ' +
        'Есть план, шаблон и образец — но образец открывается только по кнопке.</p></div></div>';

    var total = tasks.length, written = 0;
    Object.keys(done).forEach(function (k) { if (done[k]) written++; });
    html += '<div class="wr-statline">Заданий: <b>' + total + '</b> · есть проверенный текст: <b>' + written + '</b>' +
      (written ? ' · лучшее: <b>' + Math.max.apply(null, Object.keys(done).map(function (k) { return done[k].words || 0; })) + ' слов</b>' : '') + '</div>';

    html += '<div class="filters wr-filters">';
    Object.keys(TYPES).forEach(function (k) {
      html += '<button type="button" class="filter-btn' + (state.type === k ? ' active' : '') + '" data-wr-type="' + k + '">' +
        TYPES[k].emoji + ' ' + TYPES[k].label + '</button>';
    });
    html += '</div>';

    html += '<div class="wr-grid">';
    tasks.forEach(function (t) {
      if (state.type !== 'all' && t.type !== state.type) return;
      var d = done[t.id];
      html += '<button type="button" class="wr-card' + (t.type === 'free' ? ' wr-card-free' : '') + '" data-wr-task="' + t.id + '">' +
        '<span class="wr-card-emoji">' + t.emoji + '</span>' +
        '<span class="wr-card-body">' +
          '<b class="wr-card-title">' + esc(t.title) + '</b>' +
          '<span class="wr-card-meta">' + TYPES[t.type].emoji + ' ' + esc(TYPES[t.type].label) + ' · от ' + t.minWords + ' слов</span>' +
          (d ? '<span class="wr-card-done">' + (d.verdict === 'done' ? '✅ готово' : d.verdict === 'almost' ? '👍 почти' : '💪 в работе') +
            ' · ' + d.words + ' слов · ' + d.okBullets + '/' + t.bullets.length + ' пунктов</span>' : '') +
        '</span>' +
        '<span class="wr-card-go">→</span></button>';
    });
    html += '</div>';

    // справочник ловушек
    if (typeof WRITING_COMMON_MISTAKES !== 'undefined' && WRITING_COMMON_MISTAKES.length) {
      html += '<div class="wr-mistakes"><b>' + WRITING_COMMON_MISTAKES.length + ' ошибок, которые видно сразу</b>' +
        '<div class="wr-mistakes-list">' + WRITING_COMMON_MISTAKES.map(function (m) {
          return '<div class="wr-mistake"><s>' + esc(m.demo || '') + '</s> → <b>' + esc(m.demoFix || '') + '</b>' +
            '<i>' + esc(m.why) + '</i></div>';
        }).join('') + '</div></div>';
    }
    return html;
  }

  /* ── редактор задания ──────────────────────────────────────────── */
  function editorHtml() {
    var t = taskById(state.taskId);
    if (!t) return listHtml();
    var text = state.text;
    var w = words(text);
    var r = state.result;
    var html = '<div class="wr-topline">' +
      '<button type="button" class="wr-back" data-wr-back="1">← К заданиям</button>' +
      '<span class="wr-taskname">' + t.emoji + ' ' + esc(t.title) + '</span>' +
      '<span class="wr-badge">' + TYPES[t.type].label + '</span></div>';

    html += '<div class="wr-task"><b>Задание.</b> ' + esc(t.task) + '</div>';

    if (t.plan && t.plan.length) {
      html += '<div class="wr-plan"><b>План по абзацам</b><ol>' +
        t.plan.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol>' +
        ((t.bullets && t.bullets.length) ? '<div class="wr-bullets"><b>Обязательно упомянуть</b><ul>' +
        t.bullets.map(function (b, i) {
          var mark = '';
          if (r && r.bullets[i]) mark = r.bullets[i].ok ? '<span class="wr-ok">✅</span>' : '<span class="wr-no">⚠</span>';
          return '<li>' + mark + esc(b.ru) + '</li>';
        }).join('') + '</ul></div>' : '') +
        '</div>';
    }

    // связки — по клику вставляются в текст
    html += '<div class="wr-linkers"><b>Связки</b> <span class="wr-linkers-hint">нажми, чтобы вставить</span>';
    WRITING_LINKERS.forEach(function (g) {
      html += '<div class="wr-linkgroup"><span class="wr-linkgroup-name">' + esc(g.group) + '</span>' +
        g.items.map(function (it) {
          return '<button type="button" class="wr-chip" data-wr-link="' + esc(it) + '">' + esc(it) + '</button>';
        }).join('') + '</div>';
    });
    html += '</div>';

    html += '<button type="button" class="wr-toggle" data-wr-template="1">' +
      (state.showTemplate ? '▲ Скрыть шаблон' : '📐 Показать шаблон-каркас') + '</button>';
    if (state.showTemplate) html += '<pre class="wr-template">' + esc(t.template) + '</pre>';

    html += '<div class="wr-editor">' +
      '<textarea id="wrText" class="wr-textarea" spellcheck="false" placeholder="Пиши здесь. Черновик сохраняется сам.">' + esc(text) + '</textarea>' +
      '<div class="wr-counter"><span id="wrWords">' + w + '</span> / ' + t.minWords + ' слов' +
        (w >= t.minWords ? ' <span class="wr-ok">✅</span>' : '') +
        ' · предложений: <span id="wrSents">' + splitSentences(text).length + '</span></div>' +
      '<div class="wr-actions">' +
        '<button type="button" class="wr-primary" data-wr-check="1">Проверить текст</button>' +
        '<button type="button" class="ai-act" data-wr-ai="1" data-ai-need-key="1">🤖 Разбор от ИИ</button>' +
        '<button type="button" class="ai-act ghost" data-wr-analyze="1" data-ai-need-key="1">📊 Проанализировать</button>' +
        '<button type="button" class="wr-ghost" data-wr-model="1">' + (state.showModel ? 'Скрыть образец' : '👀 Показать образец') + '</button>' +
        '<button type="button" class="wr-ghost" data-wr-clear="1">Очистить</button>' +
      '</div></div>';

    if (r) html += resultHtml(r, t);
    if (state.aiBusy || state.aiErr || state.aiData) html += aiPanelHtml();

    if (state.showModel) {
      html += '<div class="wr-model"><div class="wr-model-head"><b>Образец ответа</b>' + say(t.model) +
        '<span class="wr-model-meta">' + words(t.model) + ' слов</span></div>' +
        '<div class="wr-model-text">' + esc(t.model).replace(/\n/g, '<br>') + '</div>' +
        '<div class="wr-model-ru ru">' + esc(t.modelRu) + '</div></div>';
    }
    return html;
  }

  /* ── 🤖 ИИ-разбор и 📊 анализ письма ──────────────────────────── */
  function aiPanelHtml() {
    var h = '<div class="wr-ai">';
    var d = state.aiData;
    if (state.aiBusy) {
      return '<div class="wr-ai"><div class="wr-ai-head">🤖 ИИ читает текст…</div>' +
        '<div class="wr-ai-busy">⏳ Обычно 5–15 секунд.</div></div>';
    }
    if (state.aiErr) {
      return '<div class="wr-ai"><div class="wr-ai-head">⚠ Не получилось</div>' +
        '<div class="wr-ai-err">' + esc(state.aiErr) + '</div>' +
        '<button type="button" class="wr-ghost" data-wr-aiclose="1">✕ Закрыть</button></div>';
    }
    if (!d) return '';
    var data = d.data || {};

    if (d.mode === 'analyze') {
      h += '<div class="wr-ai-head">📊 Анализ текста' +
        (data.level ? '<span class="wr-ai-score">' + esc(data.level) + '</span>' : '') +
        '<button type="button" class="wr-ai-x" data-wr-aiclose="1" title="Закрыть">✕</button></div>';
      if (data.tone) h += aiLine('🎭 Тон', data.tone);
      if (data.structure && data.structure.length) h += aiList('🧱 Структура', data.structure);
      if (data.cohesion) h += aiLine('🔗 Связность', data.cohesion);
      if (data.vocabulary) h += aiLine('📚 Лексика', data.vocabulary);
      if (data.grammar) h += aiLine('🧩 Грамматика', data.grammar);
      if (data.length) h += aiLine('📏 Объём', data.length);
      if (data.strengths && data.strengths.length) h += aiList('✅ Сильное', data.strengths, 'good');
      if (data.gaps && data.gaps.length) h += aiList('⚠ Слабое', data.gaps, 'bad');
      if (data.plan && data.plan.length) h += aiList('🗺 Что делать', data.plan);
      if (data.next) h += '<div class="wr-ai-next">🎯 ' + esc(data.next) + '</div>';
      h += '<div class="wr-ai-foot"><span class="wr-ai-saved">💾 сохранено в «Мои сохранения»</span></div>';
      return h + '</div>';
    }

    // разбор
    h += '<div class="wr-ai-head">🤖 ИИ-разбор письма' +
      (data.score ? '<span class="wr-ai-score">' + esc(data.score) + '</span>' : '') +
      (data.level ? '<span class="wr-ai-lvl">' + esc(data.level) + '</span>' : '') +
      '<button type="button" class="wr-ai-x" data-wr-aiclose="1" title="Закрыть">✕</button></div>';
    if (data.verdict) h += '<div class="wr-ai-verdict ru">' + esc(data.verdict) + '</div>';

    if (data.errors && data.errors.length) {
      h += '<div class="wr-ai-block"><div class="wr-ai-cap">❗ Ошибки — можно сразу в повторение</div>';
      data.errors.forEach(function (m) {
        if (!m) return;
        h += '<div class="wr-ai-mist"><div class="wr-ai-mist-top">' +
          (m.was ? '<s>' + esc(m.was) + '</s> → ' : '') + '<b>' + esc(m.should || '') + '</b></div>' +
          (m.why ? '<div class="wr-ai-why ru">' + esc(m.why) + '</div>' : '') + '</div>';
      });
      h += '<button type="button" class="wr-ghost" data-wr-aisrs="1">📌 Все ошибки в повторение</button></div>';
    } else {
      h += '<div class="wr-ai-block"><div class="wr-ai-ok">✅ Ошибок не нашлось — чисто.</div></div>';
    }

    if (data.stronger && data.stronger.length) {
      h += '<div class="wr-ai-block"><div class="wr-ai-cap">💪 Сказать сильнее</div>';
      data.stronger.forEach(function (x) {
        if (!x) return;
        h += '<div class="wr-ai-strong"><s>' + esc(x.was || '') + '</s> → <b>' + esc(x.better || '') + '</b></div>';
      });
      h += '</div>';
    }
    if (data.structure && data.structure.length) h += aiList('🧱 Структура', data.structure);
    if (data.phrases && data.phrases.length) {
      h += '<div class="wr-ai-block"><div class="wr-ai-cap">💎 Фразы на будущее</div><div class="wr-ai-chips">' +
        data.phrases.filter(Boolean).map(function (p) {
          return '<button type="button" class="wr-chip" data-wr-link="' + esc(p) + '" title="Вставить в текст">' + esc(p) + '</button>';
        }).join('') + '</div></div>';
    }
    if (data.fixed) {
      h += '<div class="wr-ai-block"><div class="wr-ai-cap">✅ Исправленный текст ' + say(data.fixed) + '</div>' +
        '<div class="wr-ai-fixed">' + esc(data.fixed).replace(/\n/g, '<br>') + '</div>' +
        (data.fixed_ru ? '<div class="wr-ai-fixed-ru ru">' + esc(data.fixed_ru) + '</div>' : '') + '</div>';
    }
    if (data.next) h += '<div class="wr-ai-next">🎯 ' + esc(data.next) + '</div>';
    h += '<div class="wr-ai-foot"><span class="wr-ai-saved">💾 сохранено в «Мои сохранения»</span></div>';
    return h + '</div>';
  }

  function aiLine(cap, text) {
    return '<div class="wr-ai-line"><b>' + esc(cap) + '</b><span class="ru">' + esc(text) + '</span></div>';
  }
  function aiList(cap, arr, cls) {
    return '<div class="wr-ai-block"><div class="wr-ai-cap">' + esc(cap) + '</div><ul class="wr-ai-list ' + (cls || '') + '">' +
      arr.filter(Boolean).map(function (x) { return '<li>' + esc(typeof x === 'string' ? x : JSON.stringify(x)) + '</li>'; }).join('') + '</ul></div>';
  }

  function aiRun(mode) {
    saveDraft();
    var ta = document.getElementById('wrText');
    var txt = ta ? String(ta.value || '').trim() : String(state.text || '').trim();
    if (!txt) { if (ta) ta.focus(); return; }
    if (words(txt) < 5) {
      state.aiErr = 'Слишком коротко для разбора — напиши хотя бы одно предложение (5+ слов).';
      state.aiData = null; render(); return;
    }
    if (!window.AI || !(AI.hasKey && AI.hasKey())) {
      state.aiErr = 'Нужен ключ DeepSeek — он вставляется в панели «🤖 ИИ» в верхней строке. Текст никуда не пропал.';
      state.aiData = null; render();
      try { if (AI.askKey) AI.askKey(); } catch (e) {}
      return;
    }
    var t = taskById(state.taskId) || FREE_TASK;
    state.aiBusy = true; state.aiErr = ''; state.aiData = null;
    render();
    var ctx = { kind: TYPES[t.type] ? TYPES[t.type].label : 'письмо', task: t.task, minWords: t.minWords };
    var pr = mode === 'analyze' ? AI.analyzeWriting(txt, ctx) : AI.reviewWriting(txt, ctx);
    pr.then(function (d) {
      state.aiBusy = false;
      var data = d && d.data ? d.data : d;
      if (!data || data.raw) {
        state.aiErr = 'ИИ ответил не по форме — нажми ещё раз.';
        render();
        return;
      }
      state.aiData = { mode: mode, data: data, at: Date.now() };
      var title = (mode === 'analyze' ? 'ИИ-анализ текста: ' : 'ИИ-разбор письма: ') + t.title;
      if (window.AI && AI.saveArt) {
        AI.saveArt('ai', title, (window.AI.objToText ? AI.objToText(data) : JSON.stringify(data)) +
          '\n\n**Текст:**\n' + txt, 'tab23');
      }
      render();
      var box = root.querySelector('.wr-ai');
      if (box) { try { box.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} }
    }).catch(function (e) {
      state.aiBusy = false;
      state.aiErr = (e && e.message) || 'ИИ не ответил.';
      render();
    });
  }

  function aiToSrs() {
    var d = state.aiData && state.aiData.data;
    if (!d || !d.errors || !d.errors.length || !window.Memory) return;
    d.errors.forEach(function (m) {
      if (m && m.should) {
        Memory.record({ en: m.should, ru: m.why || '', note: (m.was ? m.was + ' → ' : '') + m.should, type: 'word' }, 'bad');
      }
    });
    var box = root.querySelector('.wr-ai-block');
    if (box) {
      var note = document.createElement('div');
      note.className = 'wr-ai-ok';
      note.textContent = '📌 ' + d.errors.length + ' ошибок ушли в повторение — они появятся в «🧠 Сегодня».';
      box.appendChild(note);
    }
  }

  function resultHtml(r, t) {
    var verdicts = {
      done:   { cls: 'ok',   txt: '✅ Текст готов по всем пунктам' },
      almost: { cls: 'warn', txt: '👍 Почти — осталось докрутить детали' },
      work:   { cls: 'bad',  txt: '💪 Ещё работа: смотри, чего не хватает' }
    };
    var v = verdicts[r.verdict] || verdicts.work;
    var html = '<div class="wr-result ' + v.cls + '">' +
      '<div class="wr-verdict">' + v.txt + '</div>' +
      '<div class="wr-stats">' +
        '<div class="wr-statcell"><b>' + r.words + '</b><span>слов (нужно ' + r.minWords + ')</span></div>' +
        '<div class="wr-statcell"><b>' + r.sentences + '</b><span>предложений · ' + r.avgLen + ' сл. в среднем</span></div>' +
        '<div class="wr-statcell"><b>' + r.okBullets + '/' + r.bullets.length + '</b><span>обязательных пунктов</span></div>' +
        '<div class="wr-statcell"><b>' + r.connectors.length + '</b><span>связок использовано</span></div>' +
      '</div>' +
      '<div class="wr-checks">' +
        checkLine(r.minOk, 'объём: ' + r.words + ' из ' + r.minWords + ' слов') +
        checkLine(r.okBullets === r.bullets.length, 'все обязательные пункты упомянуты (' + r.okBullets + '/' + r.bullets.length + ')') +
        (r.needsLetter ? checkLine(r.structureOk, 'есть приветствие и прощание (' +
          (r.greeting ? 'приветствие ✅' : 'приветствия нет ⚠') + ' · ' + (r.closing ? 'прощание ✅' : 'прощания нет ⚠') + ')') : '') +
        checkLine(r.mistakes.length === 0, 'нет типичных русских ошибок' + (r.mistakes.length ? ' (найдено ' + r.mistakes.length + ')' : '')) +
        checkLine(r.capsBad === 0, 'каждое предложение с большой буквы' + (r.capsBad ? ' (проблем: ' + r.capsBad + ')' : '')) +
        checkLine(r.lowerI === 0, 'местоимение I — всегда с большой буквы' + (r.lowerI ? ' (i строчных: ' + r.lowerI + ')' : '')) +
        checkLine(r.longSents === 0, 'нет фраз длиннее 28 слов' + (r.longSents ? ' (таких: ' + r.longSents + ')' : '')) +
        checkLine(!r.repeat, r.repeat ? 'слово «' + esc(r.repeat.word) + '» повторяется ' + r.repeat.count + ' раз' : 'нет навязчивых повторов') +
        (r.connectors.length ? checkLine(true, 'связки: ' + r.connectors.slice(0, 8).map(esc).join(', ')) : checkLine(false, 'связок нет — добавь 3–4 (however, also, so, in conclusion)')) +
      '</div>' +
      (r.mistakes.length ? '<div class="wr-founds"><b>Исправить:</b>' + r.mistakes.map(function (m) {
        return '<div class="wr-found"><s>' + esc(m.found) + '</s> → <b>' + esc(m.fix) + '</b><i>' + esc(m.why) + '</i></div>';
      }).join('') + '</div>' : '') +
      '</div>';
    return html;
  }
  function checkLine(ok, text) {
    return '<div class="wr-check' + (ok ? ' is-ok' : ' is-bad') + '"><span>' + (ok ? '✅' : '⚠') + '</span>' + text + '</div>';
  }

  /* ── рендер и события ──────────────────────────────────────────── */
  function render() {
    if (!root) root = document.getElementById('writingRoot');
    if (!root) return;
    if (typeof WRITING_TASKS === 'undefined') {
      root.innerHTML = '<div class="t-empty-card" style="text-align:center;">⏳ <b>Загружаю задания…</b></div>';
      return;
    }
    root.innerHTML = state.view === 'list' ? listHtml() : editorHtml();
    var ta = document.getElementById('wrText');
    if (ta) ta.focus({ preventScroll: true });
  }

  function openTask(id) {
    var t = taskById(id);
    if (!t) return;
    state.view = 'write';
    state.taskId = id;
    state.text = draftOf(id);
    state.checked = false;
    state.result = null;
    state.showModel = false;
    state.showTemplate = false;
    state.aiBusy = false; state.aiData = null; state.aiErr = '';
    render();
    window.scrollTo({ top: Math.max((root ? root.getBoundingClientRect().top : 0) + window.pageYOffset - 70, 0), behavior: 'smooth' });
  }

  function saveDraft() {
    var ta = document.getElementById('wrText');
    if (!ta || !state.taskId) return;
    state.text = ta.value;
    var s = store();
    s.drafts[state.taskId] = state.text;
    persist(s);
  }

  function insertAtCursor(text) {
    var ta = document.getElementById('wrText');
    if (!ta) return;
    var start = ta.selectionStart || 0, end = ta.selectionEnd || 0;
    var val = ta.value;
    var before = val.slice(0, start), after = val.slice(end);
    var needSpace = before && !/\s$/.test(before) ? ' ' : '';
    ta.value = before + needSpace + text + ' ' + after.replace(/^\s+/, ' ');
    ta.focus();
    var pos = (before + needSpace + text + ' ').length;
    ta.setSelectionRange(pos, pos);
    saveDraft();
    updateCounter();
  }

  function updateCounter() {
    var ta = document.getElementById('wrText');
    if (!ta) return;
    var wc = document.getElementById('wrWords'), sc = document.getElementById('wrSents');
    if (wc) wc.textContent = words(ta.value);
    if (sc) sc.textContent = splitSentences(ta.value).length;
  }

  function bind() {
    root.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest) return;
      var el;
      if ((el = t.closest('[data-wr-type]'))) { state.type = el.getAttribute('data-wr-type'); render(); return; }
      if ((el = t.closest('[data-wr-task]'))) { openTask(el.getAttribute('data-wr-task')); return; }
      if (t.closest('[data-wr-back]')) { saveDraft(); state.view = 'list'; render(); return; }
      if ((el = t.closest('[data-wr-link]'))) { insertAtCursor(el.getAttribute('data-wr-link')); return; }
      if (t.closest('[data-wr-template]')) { state.showTemplate = !state.showTemplate; render(); return; }
      if (t.closest('[data-wr-model]')) { saveDraft(); state.showModel = !state.showModel; render(); return; }
      if (t.closest('[data-wr-clear]')) {
        var ta = document.getElementById('wrText');
        if (ta) { ta.value = ''; saveDraft(); updateCounter(); }
        state.checked = false; state.result = null;
        var box = root.querySelector('.wr-result');
        if (box) box.remove();
        return;
      }
      if (t.closest('[data-wr-ai]')) { aiRun('review'); return; }
      if (t.closest('[data-wr-analyze]')) { aiRun('analyze'); return; }
      if (t.closest('[data-wr-aiclose]')) { state.aiData = null; state.aiErr = ''; state.aiBusy = false; render(); return; }
      if (t.closest('[data-wr-aisrs]')) { aiToSrs(); return; }
      if (t.closest('[data-wr-check]')) {
        saveDraft();
        var task = taskById(state.taskId);
        state.result = checkWriting(state.text, task);
        state.checked = true;
        var s = store();
        s.done[state.taskId] = {
          words: state.result.words, okBullets: state.result.okBullets,
          verdict: state.result.verdict, at: Date.now()
        };
        persist(s);
        render();
        var res = root.querySelector('.wr-result');
        if (res) res.scrollIntoView({ block: 'center', behavior: 'smooth' });
        return;
      }
    });
    root.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'wrText') {
        state.text = e.target.value;
        updateCounter();
        clearTimeout(bind._t);
        bind._t = setTimeout(saveDraft, 500);
      }
    });
  }

  function init() {
    root = document.getElementById('writingRoot');
    if (!root) return;
    bind();
    render();
  }

  if (window.Nav) {
    Nav.register('writingRoot', {
      get: function () { return state.view === 'write' ? 'write' : null; },
      back: function () { try { saveDraft(); } catch (e) {} state.view = 'list'; render(); },
      forward: function () { state.view = 'write'; render(); }
    });
  }

  window.Writing = {
    render: render,
    tasks: function () { return (typeof WRITING_TASKS !== 'undefined') ? WRITING_TASKS : []; },
    check: checkWriting,
    openTask: openTask,
    state: function () { return state; },
    storage: store
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
