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

    index = out.map(function (e) {
      e.s = (e.title + ' ' + (e.sub || '')).toLowerCase();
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
      '<input type="text" id="enSearchInput" class="sq-input" placeholder="Ищи слово, фразу, конструкцию, реплику, вкладку…" ' +
      'autocomplete="off" spellcheck="false">' +
      '<button type="button" class="sq-close" id="enSearchClose" title="Закрыть (Esc)">✕</button></div>' +
      '<div class="sq-list" id="enSearchList"></div>' +
      '<div class="sq-foot">↑↓ — выбрать · Enter — открыть · Esc — закрыть · ищет по словарю, фразам, конструкциям, диалогам, рассказам и вкладкам</div>' +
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
          if (pos < 0) { ok = false; break; }
          sc += pos === 0 ? 3 : (pos < 12 ? 2 : 1);
        }
        if (ok) scored.push({ e: e, sc: sc + (e.t === 'слово' ? 1 : (e.t === 'наработка' ? 2 : 0)) });
        if (scored.length > 4000) break;
      }
      scored.sort(function (a, b) { return b.sc - a.sc; });
      list = scored.slice(0, 100).map(function (x) { return x.e; });
    }
    results = list;
    sel = 0;
    if (!list.length) {
      listBox.innerHTML = '<div class="sq-empty">Ничего не нашлось. Попробуй короче: «used to», «предлог», «кофейня».</div>';
      return;
    }
    // группируем по типу
    var order = ['раздел', 'наработка', 'слово', 'выражение', 'фраза', 'конструкция', 'реплика', 'диалог', 'пример', 'рассказ'];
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
    input.setAttribute('placeholder', '🔍 найти вкладку…');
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
      if (q && found === 0) {
        input.classList.add('none');
        input.setAttribute('placeholder', 'ничего не нашлось — Esc, чтобы сбросить');
      } else {
        input.classList.remove('none');
        input.setAttribute('placeholder', '🔍 найти вкладку…');
      }
    }
    input.addEventListener('input', filter);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { input.value = ''; filter(); input.blur(); }
      if (e.key === 'Enter') {
        var first = Array.prototype.slice.call(document.querySelectorAll('.tab-btn'))
          .filter(function (b) { return b.style.display !== 'none'; })[0];
        if (first) { window.switchTab(first.getAttribute('data-tab')); input.value = ''; filter(); }
      }
    });
  }

  /* ── плашка «доступно обновление» ──────────────────────────────── */
  function showUpdateBar(reg) {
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
