// ═══════════════════════════════════════════════════════════════════
// trans-app.js — «🔤 Переводчик» с ИИ
// ───────────────────────────────────────────────────────────────────
// Что умеет:
//   • перевод слова, фразы или предложения в обе стороны (EN ⇄ RU);
//   • транскрипция, часть речи, подробный разбор смысла и оттенка;
//   • формы слова, устойчивые сочетания, синонимы с оттенками;
//   • три живых примера с переводом и озвучкой;
//   • 🔊 озвучка каждого примера и слова;
//   • 🎤 микрофон: повтори вслух — приложение сравнит с оригиналом и покажет,
//     что услышало и совпало ли;
//   • 📌 в повторение, 💾 в сохранения, ➕ в семьи слов (шпаргалки);
//   • история последних запросов — открывается и без ключа ИИ.
//
// Ключ хранится только в localStorage (ai-app.js), в репозиторий не попадает.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var KEY = 'enTrans:v1';
  var MAX_HIST = 20;
  var root = null;

  var state = {
    dir: 'en-ru',        // en-ru | ru-en
    text: '',
    busy: false,
    err: '',
    res: null,           // {en, ru, ipa, ...}
    cachedNote: false,
    heard: '',
    score: null,
    listening: false
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function sayAttr(s) { return esc(String(s || '').replace(/"/g, '')); }
  function sayBtn(t, cls) {
    if (!t) return '';
    return '<button type="button" class="tr-say' + (cls ? ' ' + cls : '') + '" data-tr-say="' + sayAttr(t) +
      '" title="Прослушать">🔊</button>';
  }

  /* ── история / хранилище ───────────────────────────────────────── */
  function hist() {
    var a = null;
    try { a = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { a = null; }
    return Array.isArray(a) ? a : [];
  }
  function saveHist(a) {
    try { localStorage.setItem(KEY, JSON.stringify(a.slice(0, MAX_HIST))); } catch (e) {}
  }
  function remember(q, dir, data) {
    var a = hist().filter(function (x) { return !(x.q === q && x.dir === dir); });
    a.unshift({ at: Date.now(), q: q, dir: dir, data: data });
    saveHist(a);
  }
  function findHist(q, dir) {
    var f = hist().filter(function (x) { return x.q === q && x.dir === dir; });
    return f.length ? f[0] : null;
  }
  function hasKey() { return !!(window.AI && AI.hasKey && AI.hasKey()); }

  /* ── рендер ────────────────────────────────────────────────────── */
  function headHtml() {
    var h = '<div class="tr-head">' +
      '<div class="tr-title">🔤 Переводчик с ИИ' +
        '<span class="tr-badge">' + (hasKey() ? 'ключ есть' : 'без ключа — только мои записи') + '</span></div>' +
      '<div class="tr-sub">Слово, фраза или целое предложение. Перевод, транскрипция, подробный разбор, формы, ' +
        'сочетания, синонимы, три примера и озвучка. Микрофон 🎤 — повторить вслух и сравнить.</div>' +
      '</div>';

    h += '<div class="tr-card">' +
      '<div class="tr-dir">' +
        '<button type="button" class="tr-dir-btn' + (state.dir === 'en-ru' ? ' on' : '') + '" data-tr-dir="en-ru">🇬🇧 → 🇷🇺</button>' +
        '<button type="button" class="tr-swap" data-tr-swap="1" title="Поменять направление">⇄</button>' +
        '<button type="button" class="tr-dir-btn' + (state.dir === 'ru-en' ? ' on' : '') + '" data-tr-dir="ru-en">🇷🇺 → 🇬🇧</button>' +
      '</div>' +
      '<div class="tr-inrow">' +
        '<input type="text" id="trInput" class="tr-input" autocomplete="off" spellcheck="false" ' +
          'placeholder="' + (state.dir === 'en-ru' ? 'например: commute, take a nap' : 'например: ездить на работу') + '" ' +
          'value="' + esc(state.text) + '">' +
        '<button type="button" class="tr-go" id="trGo"' + (state.busy ? ' disabled' : '') + '>' +
          (state.busy ? '⏳ Перевожу…' : '🤖 Перевести') + '</button>' +
      '</div>' +
      '<div class="tr-hint">Enter — перевести. Определяется само: слово, фраза или предложение.</div>' +
      '</div>';

    if (state.err) h += '<div class="tr-err">⚠ ' + esc(state.err) + '</div>';
    return h;
  }

  function exHtml(e, i) {
    return '<div class="tr-ex">' + sayBtn(e.en) +
      '<div class="tr-ex-body"><div class="tr-ex-en">' + esc(e.en) + '</div>' +
      (e.ru ? '<div class="tr-ex-ru ru">' + esc(e.ru) + '</div>' : '') + '</div></div>';
  }

  function chipsHtml(arr, cls) {
    if (!arr || !arr.length) return '';
    return '<div class="tr-chips">' + arr.filter(Boolean).map(function (x) {
      var t = typeof x === 'string' ? x : (x.en || x.w || '');
      return '<span class="tr-chip ' + (cls || '') + '">' + esc(t) + '</span>';
    }).join('') + '</div>';
  }

  function resultHtml() {
    var r = state.res;
    var h = '';
    if (h && false) return h;
    if (!r) {
      h += histHtml();
      return h;
    }
    var word = r.en || r.src || state.text;
    h += '<div class="tr-card tr-res">';
    if (state.cachedNote) h += '<div class="tr-fromcache">💾 Из моих записей — ИИ не вызывался</div>';
    h += '<div class="tr-wordline">' + sayBtn(word) +
      '<b class="tr-word">' + esc(word) + '</b>' +
      (r.ipa ? '<span class="tr-ipa">' + esc(r.ipa) + '</span>' : '') +
      (r.pos ? '<span class="tr-pos">' + esc(r.pos) + '</span>' : '') +
      (r.kind ? '<span class="tr-kind">' + esc(kindRu(r.kind)) + '</span>' : '') + '</div>';

    h += '<div class="tr-ru-big ru">' + esc(r.ru || '') + '</div>';
    if (r.meaning) h += '<div class="tr-block"><div class="tr-block-cap">📖 Разбор</div><div class="tr-text ru">' + esc(r.meaning) + '</div></div>';
    if (r.usage) h += '<div class="tr-block"><div class="tr-block-cap">🗣 Когда так говорят</div><div class="tr-text ru">' + esc(r.usage) + '</div></div>';
    if (r.forms && r.forms !== '—') h += '<div class="tr-block"><div class="tr-block-cap">🧬 Формы</div><div class="tr-text">' + esc(r.forms) + '</div></div>';
    if (r.collocations && r.collocations.length) {
      h += '<div class="tr-block"><div class="tr-block-cap">🧲 Сочетания</div>' + chipsHtml(r.collocations, 'tr-chip-coll') + '</div>';
    }
    if (r.synonyms && r.synonyms.length) {
      h += '<div class="tr-block"><div class="tr-block-cap">🔁 Синонимы и оттенки</div>' + chipsHtml(r.synonyms, 'tr-chip-syn') + '</div>';
    }
    if (r.examples && r.examples.length) {
      h += '<div class="tr-block"><div class="tr-block-cap">💬 Примеры</div>' +
        r.examples.filter(function (e) { return e && e.en; }).map(exHtml).join('') + '</div>';
    }
    if (r.trap) h += '<div class="tr-trap">⚠ ' + esc(r.trap) + '</div>';

    // микрофон
    h += '<div class="tr-mic-block">' +
      '<button type="button" class="tr-mic' + (state.listening ? ' on' : '') + '" id="trMic"' +
        (state.listening ? ' disabled' : '') + '>🎤 ' + (state.listening ? 'Слушаю…' : 'Повторить вслух') + '</button>' +
      (state.heard ? '<div class="tr-heard">🎤 услышала: <b>' + esc(state.heard) + '</b>' +
        (state.score != null ? ' · совпадение <b>' + state.score + '%</b> ' + (state.score >= 80 ? '✅' : (state.score >= 50 ? '🟡' : '🔁')) : '') +
        '</div>' : '<div class="tr-heard-hint">Скажи слово вслух — сравню с оригиналом и покажу, что услышала.</div>') +
      '</div>';

    // действия
    h += '<div class="tr-actions">' +
      '<button type="button" class="tr-act" id="trSrs">📌 В повторение</button>' +
      '<button type="button" class="tr-act vault-btn" data-vault-title="Перевод: ' + esc(word) + '">💾 В сохранения</button>' +
      '<button type="button" class="tr-act" id="trToCheats">➕ В семьи слов</button>' +
      '<button type="button" class="tr-act ghost" id="trAgain">🔄 Другой перевод</button>' +
      '</div>';

    h += '<div class="tr-vaultbody" hidden id="trVaultBody">' + esc(plainText(r)) + '</div>';
    h += '</div>';
    h += histHtml();
    return h;
  }

  function kindRu(k) {
    return ({ word: 'слово', phrase: 'фраза', sentence: 'предложение' })[k] || '';
  }

  // текст для сохранений/поиска
  function plainText(r) {
    var out = [];
    out.push('**' + (r.en || r.src || '') + '**' + (r.ipa ? ' ' + r.ipa : '') + ' — ' + (r.ru || ''));
    if (r.pos) out.push('Часть речи: ' + r.pos);
    if (r.meaning) out.push('Разбор: ' + r.meaning);
    if (r.usage) out.push('Когда говорят: ' + r.usage);
    if (r.forms && r.forms !== '—') out.push('Формы: ' + r.forms);
    if (r.collocations && r.collocations.length) out.push('Сочетания: ' + r.collocations.join('; '));
    if (r.synonyms && r.synonyms.length) out.push('Синонимы: ' + r.synonyms.join('; '));
    if (r.examples && r.examples.length) {
      out.push('Примеры:');
      r.examples.forEach(function (e) { if (e && e.en) out.push('- ' + e.en + (e.ru ? ' — ' + e.ru : '')); });
    }
    if (r.trap) out.push('Ловушка: ' + r.trap);
    return out.join('\n');
  }

  function histHtml() {
    var a = hist().slice(0, 8);
    if (!a.length) return '';
    return '<div class="tr-card tr-hist"><div class="tr-block-cap">🕘 Последние переводы</div>' +
      '<div class="tr-hist-chips">' + a.map(function (x) {
        return '<button type="button" class="tr-hist-chip" data-tr-hist="' + esc(x.q) + '" data-tr-histdir="' + esc(x.dir) + '">' +
          (x.dir === 'ru-en' ? '🇷🇺 ' : '🇬🇧 ') + esc(x.q) + '</button>';
      }).join('') + '</div>' +
      '<div class="tr-hint">Открываются и без ключа — результат уже записан.</div></div>';
  }

  function render() {
    root = root || document.getElementById('transRoot');
    if (!root) return;
    root.innerHTML = headHtml() + '<div id="trResult">' + resultHtml() + '</div>';
    wire();
    var body = document.getElementById('trVaultBody');
    if (body && window.AI && AI.saveArt === undefined) body.remove();
  }

  /* ── действия ──────────────────────────────────────────────────── */
  function go(fresh) {
    var inp = document.getElementById('trInput');
    var text = String((inp && inp.value) || state.text || '').trim();
    state.text = text;
    state.err = '';
    state.heard = '';
    state.score = null;
    if (!text) { state.err = 'Напиши слово, фразу или предложение.'; render(); return; }
    var memo = fresh ? null : findHist(text, state.dir);
    if (memo && memo.data) {
      state.res = memo.data;
      state.cachedNote = true;
      render();
      return;
    }
    if (!hasKey()) {
      state.err = 'Для нового перевода нужен ключ DeepSeek. Мои прошлые переводы открываются и без него — они внизу списком.';
      state.res = null;
      render();
      try { if (AI.askKey) AI.askKey(); } catch (e) {}
      return;
    }
    state.busy = true; state.res = null; state.cachedNote = false;
    render();
    AI.translate(text, state.dir).then(function (d) {
      state.busy = false;
      var data = d && d.data ? d.data : d;
      if (!data || data.raw) {
        state.err = 'ИИ ответил не по форме — попробуй другое слово или ещё раз.';
        render();
        return;
      }
      state.res = data;
      remember(text, state.dir, data);
      if (window.AI && AI.saveArt) {
        AI.saveArt('ai', 'Перевод: ' + (data.en || text).slice(0, 60), plainText(data), 'tab36');
      }
      render();
    }).catch(function (e) {
      state.busy = false;
      state.err = (e && e.message) || 'ИИ не ответил.';
      render();
    });
  }

  function srs() {
    var r = state.res;
    if (!r || !window.Memory) return;
    Memory.record({ en: r.en || r.src, ru: r.ru || '', note: (r.usage || r.meaning || '').slice(0, 120), type: 'word' }, 'new');
    toast('📌 Слово в повторении — оно появится в «🧠 Сегодня»');
  }

  function toCheats() {
    var r = state.res;
    if (!r) return;
    if (!hasKey()) { toast('Для новой карточки нужен ключ ИИ'); try { AI.askKey(); } catch (e) {} return; }
    if (!window.MyCards || !AI.customCard) { toast('Шпаргалки не подключены'); return; }
    toast('⏳ Собираю карточку в «Семьи слов»…');
    AI.customCard('families', r.en || state.text, r.ru).then(function (d) {
      var data = d && d.data ? d.data : d;
      if (!data || data.raw) { toast('ИИ ответил не по форме — попробуй ещё раз'); return; }
      data.emoji = data.emoji || '✨';
      data.tone = data.tone || 'c-lav';
      var it = MyCards.add('families', data);
      if (!it) { toast('Не получилось сохранить карточку'); return; }
      toast('✅ Карточка в «Шпаргалки → 🌱 Семьи слов»', function () {
        switchTab('tab19');
        setTimeout(function () {
          try {
            if (window.Cheats && Cheats.openSection) Cheats.openSection('families');
          } catch (e) {}
        }, 80);
      });
    }).catch(function (e) { toast((e && e.message) || 'ИИ не ответил'); });
  }

  function toast(msg, onClick) {
    var el = document.getElementById('trToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'trToast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.toggle('click', typeof onClick === 'function');
    el.onclick = typeof onClick === 'function' ? function () { el.classList.remove('on'); onClick(); } : null;
    el.classList.add('on');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('on'); }, 4200);
  }

  /* ── микрофон: повторить и сравнить ────────────────────────────── */
  var rec = null;
  // берём распознавание в момент клика: некоторые браузеры объявляют его позже
  function srClass() { return window.SpeechRecognition || window.webkitSpeechRecognition || null; }

  function normWords(s) {
    return String(s || '').toLowerCase()
      .replace(/[^a-zа-яё0-9' ]/gi, ' ')
      .replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  }
  function lev(a, b) {
    a = String(a); b = String(b);
    var m = a.length, n = b.length, i, j, prev = [], cur = [];
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      prev = cur.slice();
    }
    return prev[n];
  }
  function similarity(target, heard) {
    var t = String(target || '').toLowerCase().replace(/[^a-zа-яё0-9' ]/gi, ' ').replace(/\s+/g, ' ').trim();
    var h = String(heard || '').toLowerCase().replace(/[^a-zа-яё0-9' ]/gi, ' ').replace(/\s+/g, ' ').trim();
    if (!t || !h) return 0;
    var d = lev(t, h);
    var byLev = Math.round(100 * (1 - d / Math.max(t.length, h.length)));
    var tw = normWords(t), hw = normWords(h), hit = 0;
    tw.forEach(function (w) { if (hw.indexOf(w) !== -1) hit++; });
    var byWords = tw.length ? Math.round(100 * hit / tw.length) : 0;
    return Math.max(5, Math.min(100, Math.max(byLev, byWords)));
  }

  function mic() {
    var SR = srClass();
    if (!SR) { toast('Микрофон не поддерживается этим браузером — озвучка 🔊 работает'); return; }
    var target = (state.res && (state.res.en || state.res.src)) || state.text;
    if (state.listening && rec) { try { rec.stop(); } catch (e) {} return; }
    rec = new SR();
    rec.lang = state.dir === 'ru-en' ? 'en-US' : (state.dir === 'en-ru' ? 'en-US' : 'en-US');
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    state.listening = true;
    render();
    var btn = document.getElementById('trMic');
    if (btn) btn.classList.add('on');
    rec.onresult = function (e) {
      var txt = '';
      try { txt = String(e.results[0][0].transcript || '').trim(); } catch (err) {}
      state.listening = false;
      state.heard = txt || '—';
      state.score = similarity(target, txt);
      render();
      if (state.score >= 80) toast('✅ Отлично: ' + state.score + '% совпадения');
    };
    rec.onerror = function (e) {
      state.listening = false;
      state.err = e && e.error === 'not-allowed'
        ? 'Браузер не дал доступ к микрофону — разреши его в настройках сайта.'
        : 'Микрофон не сработал: ' + ((e && e.error) || 'ошибка') + '. Попробуй ещё раз.';
      render();
    };
    rec.onend = function () { state.listening = false; render(); };
    try { rec.start(); } catch (e) { state.listening = false; render(); }
  }

  /* ── проводка ──────────────────────────────────────────────────── */
  function wire() {
    var inp = document.getElementById('trInput');
    if (inp) {
      inp.addEventListener('input', function () { state.text = inp.value; });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); go(); }
      });
    }
    var goBtn = document.getElementById('trGo');
    if (goBtn && !state.busy) goBtn.addEventListener('click', function () { go(); });
    root.querySelectorAll('[data-tr-dir]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.dir = b.getAttribute('data-tr-dir');
        state.res = null; state.cachedNote = false; state.err = ''; state.heard = ''; state.score = null;
        render();
      });
    });
    var sw = root.querySelector('[data-tr-swap]');
    if (sw) sw.addEventListener('click', function () {
      state.dir = state.dir === 'en-ru' ? 'ru-en' : 'en-ru';
      state.res = null; state.cachedNote = false; state.err = ''; state.heard = ''; state.score = null;
      render();
    });
    root.querySelectorAll('[data-tr-hist]').forEach(function (b) {
      b.addEventListener('click', function () {
        var q = b.getAttribute('data-tr-hist');
        var dir = b.getAttribute('data-tr-histdir') || 'en-ru';
        state.dir = dir; state.text = q; state.err = ''; state.heard = '';
        state.score = null;
        var h = findHist(q, dir);
        state.res = h ? h.data : null;
        state.cachedNote = !!h;
        render();
      });
    });
    root.querySelectorAll('[data-tr-say]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var t = b.getAttribute('data-tr-say');
        if (t && window.speakText) speakText(t);
      });
    });
    var micBtn = document.getElementById('trMic');
    if (micBtn) micBtn.addEventListener('click', mic);
    var srsBtn = document.getElementById('trSrs');
    if (srsBtn) srsBtn.addEventListener('click', srs);
    var tc = document.getElementById('trToCheats');
    if (tc) tc.addEventListener('click', toCheats);
    var ag = document.getElementById('trAgain');
    if (ag) ag.addEventListener('click', function () { go(true); });
  }

  function boot() {
    root = document.getElementById('transRoot');
    if (!root) return;
    render();
  }

  window.Trans = {
    render: render,
    go: function (q, dir) { if (dir) state.dir = dir; if (q) state.text = q; go(); },
    state: function () { return { dir: state.dir, busy: state.busy, hasResult: !!state.res, heard: state.heard, score: state.score }; },
    similarity: similarity,
    clear: function () { state.res = null; state.text = ''; state.err = ''; state.heard = ''; state.score = null; render(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
