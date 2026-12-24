// ═══════════════════════════════════════════════════════════════════
// analyze-app.js — вкладка «🤖 ИИ-разбор»: пишешь любой текст —
// получаешь разбор по полочкам: времена, конструкции, частицы,
// ошибки (было → должно быть → почему) и исправленный вариант.
// Работает на ключе пользователя (DeepSeek). Без ключа вкладка честно
// показывает локальную статистику текста и просит ключ, ничего не ломая.
// Черновик хранится в localStorage `enAnalyze:v1`.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var KEY = 'enAnalyze:v1';
  var root = null;

  var state = {
    text: '',
    busy: false,
    result: null,
    error: '',
    fromCache: false
  };

  var SAMPLE = 'Yesterday I go to the shop with my friend. We buyed a lot of food and then we was '
    + 'cooking dinner. I very like this day because I am agree that weekend is the best time. '
    + 'Next week we will go to the park if the weather will be good.';

  /* ── утилиты ───────────────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function sayAttr(text) {
    return esc(String(text || '').replace(/\s+/g, ' ').trim().slice(0, 220));
  }
  function sayBtn(text, title) {
    var t = String(text || '').trim();
    if (!t) return '';
    return '<button type="button" class="an-say" data-say="' + sayAttr(t) + '" title="' +
      esc(title || 'Прослушать') + '">🔊</button>';
  }
  function store() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!s || typeof s !== 'object') s = {};
    return s;
  }
  function persist() {
    var s = store();
    s.text = state.text;
    s.updated = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }

  /* ── локальная статистика (без ИИ, работает всегда) ────────────── */
  function localCheck(text) {
    var t = String(text || '').trim();
    var words = t ? t.split(/\s+/).filter(Boolean) : [];
    var sentences = t ? t.split(/[.!?]+/).map(function (x) { return x.trim(); }).filter(Boolean) : [];
    var longOnes = sentences.filter(function (s) { return s.split(/\s+/).length > 25; }).length;
    var cyr = (t.match(/[а-яёА-ЯЁ]/g) || []).length;
    var notes = [];
    if (words.length && !/[.!?]/.test(t)) notes.push('Нет ни одной точки в конце — проверь, закончены ли предложения.');
    if (longOnes) notes.push('Слишком длинных предложений: ' + longOnes + ' (больше 25 слов) — лучше разбить на два.');
    if (cyr > 3) notes.push('В тексте есть русские буквы (' + cyr + ') — их не должно быть в английском.');
    if (words.length && cyr === 0 && /[a-z]/.test(t) && /^[a-zа-яё]/.test(t)) notes.push('Текст начинается со строчной буквы — нужно заглавную.');
    return {
      words: words.length,
      sentences: sentences.length,
      notes: notes
    };
  }

  /* ── вёрстка вкладки ───────────────────────────────────────────── */
  function headHtml() {
    return '<div class="an-head">' +
      '<div class="an-head-ico">🤖</div>' +
      '<div><h2>ИИ-разбор текста по полочкам</h2>' +
      '<p>Напиши или вставь <b>любой</b> текст по-английски — свой или из учебника. ' +
      'ИИ разложит его по полочкам: какие времена и конструкции встретились, какие частицы ' +
      'использованы, где ошибки (было → должно быть → почему) и как правильно. ' +
      'Совсем не обязательно писать много: хватит двух-трёх предложений.</p></div>' +
      '</div>';
  }

  function editorHtml() {
    var hasKey = window.AI && AI.hasKey && AI.hasKey();
    var lc = localCheck(state.text);
    return '<div class="an-card an-editor">' +
      '<label class="an-label" for="anText">Твой текст</label>' +
      '<textarea id="anText" class="an-text" rows="6" spellcheck="false" ' +
      'placeholder="Например: Yesterday I go to the shop with my friend. We buyed a lot of food…">' +
      esc(state.text) + '</textarea>' +
      '<div class="an-meta">слов: <b id="anWords">' + lc.words + '</b>' +
      ' · предложений: <b id="anSents">' + lc.sentences + '</b>' +
      ' · символов: <b id="anChars">' + state.text.length + '</b>' +
      '<span class="an-keyhint">' + (hasKey ? '🔑 ключ есть — можно разбирать' : '🔑 ключа нет — кнопка «Разобрать» откроет настройки') + '</span>' +
      (state.fromCache ? '<span class="an-cache">⚡ из кэша — токены не потрачены</span>' : '') +
      '</div>' +
      '<div class="an-btns">' +
      '<button type="button" class="an-btn primary" id="anGo"' + (state.busy ? ' disabled' : '') + '>' +
      (state.busy ? '⏳ Разбираю…' : '🔍 Разобрать по полочкам') + '</button>' +
      '<button type="button" class="an-btn" id="anSample">📋 Пример</button>' +
      '<button type="button" class="an-btn ghost" id="anClear">🧹 Очистить</button>' +
      '</div>' +
      (lc.notes.length ? '<ul class="an-locals">' + lc.notes.map(function (n) {
        return '<li>' + esc(n) + '</li>';
      }).join('') + '</ul>' : '') +
      '</div>';
  }

  function rowsHtml(items, cols, emptyText) {
    if (!items || !items.length) return '<div class="an-empty">' + esc(emptyText) + '</div>';
    var out = '<div class="an-table">';
    items.forEach(function (it) {
      if (!it) return;
      out += '<div class="an-row">';
      cols.forEach(function (c) {
        var v = typeof c.get === 'function' ? c.get(it) : it[c.key];
        if (v == null || v === '') return;
        out += '<div class="an-cell ' + (c.cls || '') + '">' +
          (c.say && typeof c.get === 'function' ? sayBtn(String(v)) : '') + esc(String(v)) + '</div>';
      });
      out += '</div>';
    });
    return out + '</div>';
  }

  function mistakesHtml(list) {
    if (!list || !list.length) {
      return '<div class="an-empty an-good">✅ Серьёзных ошибок не нашлось — так и держать.</div>';
    }
    var out = '<div class="an-mistakes">';
    list.forEach(function (m, i) {
      if (!m) return;
      var was = String(m.was || m.wrong || '');
      var should = String(m.should || m.right || m.correct || '');
      out += '<div class="an-mist">' +
        '<div class="an-mist-n">' + (i + 1) + '</div>' +
        '<div class="an-mist-body">' +
        (m.type ? '<div class="an-mist-type">' + esc(m.type) + '</div>' : '') +
        (was ? '<div class="an-was"><span class="an-lbl">было</span> <s>' + esc(was) + '</s></div>' : '') +
        (should ? '<div class="an-should">' + sayBtn(should) + '<span class="an-lbl an-lbl-ok">стало</span> ✅ ' + esc(should) + '</div>' : '') +
        (m.why ? '<div class="an-why">' + esc(m.why) + '</div>' : '') +
        '</div></div>';
    });
    return out + '</div>';
  }

  function resultHtml(r) {
    if (!r) return '';
    if (r.raw) {
      return '<div class="an-card"><div class="an-sec-title">🤖 Разбор</div>' +
        '<div class="an-raw">' + esc(r.raw).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>') + '</div></div>';
    }
    var h = '<div class="an-card an-sum">';
    if (r.level) h += '<span class="an-level" title="Примерный уровень текста">' + esc(r.level) + '</span>';
    if (r.summary) h += '<div class="an-sum-text">' + esc(r.summary) + '</div>';
    h += '</div>';

    if (r.tenses && r.tenses.length) {
      h += '<div class="an-card"><div class="an-sec-title">⏳ Времена и формы</div>' +
        rowsHtml(r.tenses, [
          { key: 'phrase', cls: 'an-en', say: true, get: function (it) { return it.phrase || it.part || ''; } },
          { key: 'form', cls: 'an-tag', get: function (it) { return it.form || it.tense || ''; } },
          { key: 'why', get: function (it) { return it.why || it.note || ''; } }
        ], 'Времени в тексте не нашлось.') + '</div>';
    }
    if (r.constructions && r.constructions.length) {
      h += '<div class="an-card"><div class="an-sec-title">🧩 Конструкции</div>' +
        rowsHtml(r.constructions, [
          { key: 'phrase', cls: 'an-en', say: true, get: function (it) { return it.phrase || it.example || ''; } },
          { key: 'name', cls: 'an-tag', get: function (it) { return it.name || it.pattern || ''; } },
          { key: 'note', get: function (it) { return it.note || it.why || ''; } }
        ], 'Конструкций не нашлось.') + '</div>';
    }
    if (r.particles && r.particles.length) {
      h += '<div class="an-card"><div class="an-sec-title">🔤 Частицы, предлоги, артикли</div>' +
        rowsHtml(r.particles, [
          { key: 'word', cls: 'an-en', get: function (it) { return it.word || it.phrase || ''; } },
          { key: 'role', cls: 'an-tag', get: function (it) { return it.role || it.type || ''; } },
          { key: 'note', get: function (it) { return it.note || it.why || ''; } }
        ], 'Ничего особенного — частицы обычные.') + '</div>';
    }
    h += '<div class="an-card"><div class="an-sec-title">❗ Что не так и почему</div>' +
      mistakesHtml(r.mistakes) + '</div>';

    if (r.fixed) {
      h += '<div class="an-card an-fixed"><div class="an-sec-title">✅ Как правильно' +
        sayBtn(r.fixed, 'Прослушать исправленный текст') + '</div>' +
        '<div class="an-fixed-en">' + esc(r.fixed) + '</div>' +
        (r.fixed_ru ? '<div class="an-fixed-ru">' + esc(r.fixed_ru) + '</div>' : '') +
        '<div class="an-fixed-btns"><button type="button" class="an-btn" id="anCopy">📋 Скопировать исправленный текст</button>' +
        '<button type="button" class="an-btn ghost" data-resay="' + sayAttr(r.fixed) + '">🔊 Прослушать</button></div>' +
        '</div>';
    }
    if (r.tips && r.tips.length) {
      h += '<div class="an-card"><div class="an-sec-title">💡 Запомнить</div><ul class="an-tips">' +
        r.tips.filter(Boolean).map(function (t) { return '<li>' + esc(typeof t === 'string' ? t : (t.text || '')) + '</li>'; }).join('') +
        '</ul></div>';
    }
    return h;
  }

  function render() {
    if (!root) return;
    root.innerHTML = headHtml() + editorHtml() + '<div id="anResult">' +
      (state.busy ? '' : (state.error ? '<div class="an-card an-err">⚠ ' + esc(state.error) + '</div>' : resultHtml(state.result))) +
      '</div>';
    var ta = root.querySelector('#anText');
    if (ta) {
      ta.addEventListener('input', onInput);
      ta.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); go(); }
      });
    }
    var goBtn = root.querySelector('#anGo');
    if (goBtn && !state.busy) goBtn.addEventListener('click', go);
    var smp = root.querySelector('#anSample');
    if (smp) smp.addEventListener('click', function () {
      state.text = SAMPLE; state.result = null; state.error = ''; state.fromCache = false;
      persist(); render();
    });
    var clr = root.querySelector('#anClear');
    if (clr) clr.addEventListener('click', function () {
      state.text = ''; state.result = null; state.error = ''; state.fromCache = false;
      persist(); render();
      var t2 = root.querySelector('#anText'); if (t2) t2.focus();
    });
    var cp = root.querySelector('#anCopy');
    if (cp) cp.addEventListener('click', function () { copyFixed(cp); });
  }

  function onInput(e) {
    state.text = e.target.value;
    persist();
    var lc = localCheck(state.text);
    var w = root.querySelector('#anWords'), s = root.querySelector('#anSents'), c = root.querySelector('#anChars');
    if (w) w.textContent = lc.words;
    if (s) s.textContent = lc.sentences;
    if (c) c.textContent = state.text.length;
  }

  function copyFixed(btn) {
    var r = state.result || {};
    if (!r.fixed) return;
    var done = function () {
      var old = btn.textContent;
      btn.textContent = '✅ Скопировано';
      setTimeout(function () { btn.textContent = old; }, 1600);
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(r.fixed).then(done, fallback);
      } else fallback();
    } catch (e) { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = r.fixed; ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      ta.remove();
    }
  }

  /* ── запуск разбора ────────────────────────────────────────────── */
  function go() {
    var text = String(state.text || '').trim();
    if (state.busy) return;
    if (text.length < 6) {
      state.error = 'Слишком коротко — напиши хотя бы одно предложение (6+ символов).';
      state.result = null; render(); return;
    }
    if (!(window.AI && AI.hasKey && AI.hasKey())) {
      state.error = 'Для разбора нужен API-ключ DeepSeek — вставь его в панели «🤖 ИИ» в верхней строке и нажми «Сохранить». Текст никуда не пропал.';
      state.result = null; render();
      try { AI.toggle(true); AI.requireKey(); } catch (e) {}
      return;
    }
    state.busy = true; state.error = ''; state.result = null; state.fromCache = false;
    render();
    AI.analyzeText(text).then(function (res) {
      state.busy = false;
      state.result = (res && res.data) || { raw: 'Пустой ответ модели.' };
      state.fromCache = !!(res && res.cached);
      persist();
      render();
      var box = root.querySelector('#anResult');
      if (box) { try { box.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {} }
    }).catch(function (err) {
      state.busy = false;
      state.error = (err && err.message) || 'Не получилось разобрать текст.';
      render();
    });
  }

  /* ── озвучка и прочее по клику ─────────────────────────────────── */
  function onClick(e) {
    var say = e.target.closest ? e.target.closest('[data-say],[data-resay]') : null;
    if (say) {
      var t = say.getAttribute('data-say') || say.getAttribute('data-resay');
      if (t && window.speakText) { e.preventDefault(); speakText(t); }
      return;
    }
  }

  function boot() {
    root = document.getElementById('analyzeRoot');
    if (!root) return;
    var s = store();
    state.text = s.text || '';
    root.addEventListener('click', onClick);
    render();
    if (window.AI && AI.syncButtons) AI.syncButtons();
  }

  window.Analyze = {
    render: function () { if (!root) root = document.getElementById('analyzeRoot'); render(); },
    state: function () { return { text: state.text, busy: state.busy, hasResult: !!state.result }; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
