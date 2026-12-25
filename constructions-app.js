// ═══════════════════════════════════════════════════════════════════
// constructions-app.js — вкладка «🧩 Конструкции»
// ───────────────────────────────────────────────────────────────────
// Одна большая таблица из 120 моделей: № · Группа · Конструкция ·
// Значение · Пример · Перевод.
//
// «Мини-картинки-разъяснения» — это цветные кирпичики схемы:
//   🟦 подлежащее (S, sb, X)      🟩 глагол (V, V3, V-ing, be, модальные)
//   🟧 дополнение (O, obj, noun)  🟪 комплемент (C, OC, adj, clause)
//   ⬜ служебный маркер (if, that, to, as, So, Never…)
// Плюсики между блоками — порядок слов.
//
// Переводы подчиняются общему режиму «🙈 Скрыть переводы»:
// ячейка перевода помечена data-label="Перевод" (см. index.html).
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var state = { group: 'all', q: '' };
  var rootEl = null;

  /* ── утилиты ────────────────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) { return String(s == null ? '' : s).toLowerCase(); }
  function sayBtn(text, label, cls) {
    return '<button type="button" class="cs-say ' + (cls || '') + '" data-cs-say="' + esc(text) +
      '" title="Прослушать" aria-label="Прослушать: ' + esc(text) + '">' + (label || '🔊') + '</button>';
  }
  function favBtn(c, grp) {
    if (typeof favButtonHtml !== 'function') return '';
    return favButtonHtml({
      id: 'constr:' + c.n,
      type: 'other',
      title: c.pat,
      subtitle: c.mean,
      translation: c.ru,
      speakText: c.ex,
      note: 'Конструкция № ' + c.n + ' · ' + grp.short
    }, 'cs-fav');
  }

  /* ── роль блока в схеме (цвет кирпичика) ────────────────────────── */
  var ROLE_LISTS = {
    subj: ['s', 'sb', 'x', 'all', 'what'],
    verb: [
      'v', 'v3', 'v-ing', 'v-ing (passive)', '(to) v', 'to-infinitive', 'been', 'be', 'aux', 'is',
      'have', 'have been', 'will', 'would', 'would have',
      'can have', "can't have", 'could have', "couldn't have", 'may have', 'might have',
      'must have', 'should have', 'can be',
      'be able to', 'have to', 'used to', 'be used to', 'get used to', 'be going to', 'be about to',
      'had better', 'would rather', "can't help", 'be worth', 'look forward to',
      'it is no use', 'there is no', 'it takes',
      'get', 'make', 'let', 'help', 'asked', 'said (that)', 'told', 'suggested',
      'there is/are', 'there was/were', 'there will be', 'it is', 'it is said that…',
      'having', 'having been', 'wish', 'past', 'past perfect', 'present'
    ],
    obj: ['o', 'do', 'io', 'obj', 'noun', 'time', 'agent'],
    comp: ['c', 'oc', 'adj', 'comparative', 'clause', 'prep phrase'],
    marker: [
      'if', 'if/whether', 'that', '(that)', 'that/who', 'as', 'not as', 'than', 'by', 'for', 'to',
      'when', 'wh-', 'but also', 'no sooner… than', 'hardly… when',
      'not only', 'no sooner', 'hardly', 'never', 'rarely/seldom', 'only after',
      'so', 'such', 'too', 'enough', 'the', '…'
    ]
  };
  var ROLE_OF = {};
  Object.keys(ROLE_LISTS).forEach(function (role) {
    ROLE_LISTS[role].forEach(function (t) { ROLE_OF[t] = role; });
  });

  function roleOf(tok) {
    var k = norm(tok).replace(/\s+/g, ' ').trim();
    if (ROLE_OF[k]) return ROLE_OF[k];
    if (/^v(3|-ing)?$/.test(k) || /v3|v-ing/.test(k)) return 'verb';
    if (/^s$|^sb$/.test(k)) return 'subj';
    return 'marker';
  }

  /* ── мини-картинка схемы ────────────────────────────────────────── */
  function flow(pat) {
    var toks = String(pat).split(/\s+\+\s+/);
    var html = '<div class="cs-flow">';
    toks.forEach(function (t, i) {
      if (i) html += '<span class="cs-plus" aria-hidden="true">+</span>';
      html += '<span class="cs-tok r-' + roleOf(t) + '">' + esc(t) + '</span>';
    });
    html += '</div>';
    return html;
  }

  /* ── фильтрация ─────────────────────────────────────────────────── */
  function haystack(c, grp) {
    if (!c._h) {
      c._h = norm([c.n, c.pat, c.mean, c.ex, c.ru, grp.name, grp.short].join(' '));
    }
    return c._h;
  }
  function groupOf(code) {
    for (var i = 0; i < CONSTRUCTION_GROUPS.length; i++) {
      if (CONSTRUCTION_GROUPS[i].code === code) return CONSTRUCTION_GROUPS[i];
    }
    return { code: code, name: code, short: code, emoji: '•', tone: '' };
  }
  function filtered() {
    var q = norm(state.q).trim();
    return CONSTRUCTIONS.filter(function (c) {
      if (state.group !== 'all' && c.g !== state.group) return false;
      if (!q) return true;
      return haystack(c, groupOf(c.g)).indexOf(q) >= 0;
    });
  }
  function countOf(code) {
    if (code === 'all') return CONSTRUCTIONS.length;
    return CONSTRUCTIONS.filter(function (c) { return c.g === code; }).length;
  }

  /* ── разметка ───────────────────────────────────────────────────── */
  function legendHtml() {
    var items = [
      { r: 'subj', t: 'подлежащее', e: 'S · sb · X' },
      { r: 'verb', t: 'глагол', e: 'V · V3 · V-ing · be · can' },
      { r: 'obj', t: 'дополнение', e: 'O · obj · noun · DO' },
      { r: 'comp', t: 'комплемент', e: 'C · OC · adj · clause' },
      { r: 'marker', t: 'маркер', e: 'if · that · to · So' }
    ];
    return '<div class="cs-legend" aria-label="Как читать схемы">' +
      '<div class="cs-legend-cap">Как читать мини-схему:</div>' +
      '<div class="cs-legend-row">' +
      items.map(function (i) {
        return '<span class="cs-tok r-' + i.r + '">' + esc(i.t) + '<i>' + esc(i.e) + '</i></span>';
      }).join('') +
      '</div></div>';
  }

  function groupsHtml() {
    var html = '<div class="cs-groups" role="group" aria-label="Фильтр по группам">';
    html += '<button type="button" class="t-pill cs-gpill' + (state.group === 'all' ? ' on' : '') +
      '" data-cs-group="all">Все <b>' + countOf('all') + '</b></button>';
    CONSTRUCTION_GROUPS.forEach(function (g) {
      html += '<button type="button" class="t-pill cs-gpill' + (state.group === g.code ? ' on' : '') +
        '" data-cs-group="' + g.code + '" data-g="' + g.code + '" title="' + esc(g.name) + '">' +
        '<span class="cs-gdot" aria-hidden="true"></span>' + esc(g.short) + ' <b>' + countOf(g.code) + '</b></button>';
    });
    html += '</div>';
    return html;
  }

  function rowHtml(c) {
    var g = groupOf(c.g);
    return '<tr class="cs-row" data-g="' + c.g + '" data-n="' + c.n + '">' +
      '<td class="cs-num" data-label="№"><span class="cs-num-b">' + c.n + '</span></td>' +
      '<td class="cs-grp" data-label="Группа">' +
        '<span class="cs-gchip" data-g="' + c.g + '"><span class="cs-gemoji" aria-hidden="true">' + (g.emoji || '•') + '</span>' + esc(g.name) + '</span>' +
      '</td>' +
      '<td class="cs-pat" data-label="Конструкция">' + flow(c.pat) + '</td>' +
      '<td class="cs-mean" data-label="Значение">' + esc(c.mean) + '</td>' +
      '<td class="cs-ex" data-label="Пример"><span class="cs-ex-en">' + esc(c.ex) + '</span>' +
        '<span class="cs-exbtns">' + sayBtn(c.ex) + favBtn(c, g) +
          '<button type="button" class="ai-mini" data-ai-need-key="1" data-ai-pat="' + esc(c.pat) +
            '" data-ai-mean="' + esc(c.mean) + '" data-ai-ex="' + esc(c.ex) + '" data-ai-ru="' + esc(c.ru || '') +
            '" onclick="event.stopPropagation();window.aiConstBtn(this)" title="🤖 Объяснить конструкцию">🤖</button>' +
        '</span></td>' +
      '<td class="cs-ru ru" data-label="Перевод">' + esc(c.ru) + '</td>' +
      '</tr>';
  }

  function shell() {
    return '<div class="cs-hero">' +
        '<div class="cs-hero-emoji" aria-hidden="true">🧩</div>' +
        '<div class="cs-hero-txt">' +
          '<h2>120 конструкций английского</h2>' +
          '<p>Все модели предложения в одной таблице: <b>№ · Группа · Конструкция · Значение · Пример · Перевод</b>. ' +
          'Схема нарисована цветными блоками — по ней сразу видно порядок слов.</p>' +
        '</div>' +
      '</div>' +
      legendHtml() +
      '<div class="cs-tools">' +
        '<label class="cs-search"><span aria-hidden="true">🔎</span>' +
          '<input type="search" id="csSearch" placeholder="Найти: can have, инверсия, «Я люблю пиццу»…" autocomplete="off">' +
        '</label>' +
        '<button type="button" class="t-pill" id="csHideRu">🙈 Скрыть перевод</button>' +
      '</div>' +
      groupsHtml() +
      '<div class="cs-count" id="csCount"></div>' +
      '<div class="cs-tablewrap">' +
        '<table class="cs-table">' +
          '<thead><tr>' +
            '<th class="cs-th-num">№</th>' +
            '<th>Группа</th>' +
            '<th>Конструкция</th>' +
            '<th>Значение</th>' +
            '<th>Пример</th>' +
            '<th>Перевод</th>' +
          '</tr></thead>' +
          '<tbody id="csBody"></tbody>' +
        '</table>' +
      '</div>' +
      '<div class="cs-empty" id="csEmpty" hidden>😔 Ничего не найдено. Попробуйте другое слово или сбросьте фильтр.</div>';
  }

  function rowsHtml() {
    var list = filtered();
    var body = document.getElementById('csBody');
    if (body) body.innerHTML = list.map(rowHtml).join('');
    var cnt = document.getElementById('csCount');
    if (cnt) {
      var g = state.group === 'all' ? null : groupOf(state.group);
      cnt.innerHTML = 'Показано <b>' + list.length + '</b> из ' + CONSTRUCTIONS.length +
        (g ? ' · группа ' + esc(g.name) : '') +
        (state.q ? ' · поиск: «' + esc(state.q) + '»' : '');
    }
    var empty = document.getElementById('csEmpty');
    if (empty) empty.hidden = list.length > 0;
    var wrap = document.querySelector('.cs-tablewrap');
    if (wrap) wrap.hidden = list.length === 0;
  }

  function syncPills() {
    if (!rootEl) return;
    rootEl.querySelectorAll('[data-cs-group]').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-cs-group') === state.group);
    });
    var hide = document.getElementById('csHideRu');
    if (hide) {
      var on = document.body.classList.contains('hide-ru');
      hide.classList.toggle('on', on);
      hide.textContent = on ? '👁 Показать перевод' : '🙈 Скрыть перевод';
    }
  }

  function render() {
    if (!rootEl) rootEl = document.getElementById('constructionsRoot');
    if (!rootEl) return;
    if (!CONSTRUCTION_GROUPS || !CONSTRUCTIONS) return;
    if (!rootEl.getAttribute('data-built')) {
      rootEl.innerHTML = shell();
      rootEl.setAttribute('data-built', '1');
      bind();
    }
    rowsHtml();
    syncPills();
  }

  /* ── события ────────────────────────────────────────────────────── */
  function bind() {
    var input = document.getElementById('csSearch');
    if (input) {
      input.addEventListener('input', function () {
        state.q = input.value || '';
        rowsHtml();
        syncPills();
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { input.value = ''; state.q = ''; rowsHtml(); }
      });
    }
    rootEl.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest) return;
      var say = t.closest('[data-cs-say]');
      if (say) {
        e.preventDefault(); e.stopPropagation();
        var txt = say.getAttribute('data-cs-say');
        if (typeof speakText === 'function') speakText(txt);
        else if (window.ENAudio && ENAudio.speak) ENAudio.speak(txt);
        return;
      }
      var gb = t.closest('[data-cs-group]');
      if (gb) {
        e.preventDefault();
        state.group = gb.getAttribute('data-cs-group');
        rowsHtml(); syncPills();
        return;
      }
      if (t.closest('#csHideRu')) {
        e.preventDefault();
        var globalBtn = document.getElementById('hideRuToggle');
        if (globalBtn) globalBtn.click();
        else document.body.classList.toggle('hide-ru');
        syncPills();
      }
    });
  }

  /* ── запуск ─────────────────────────────────────────────────────── */
  function init() {
    rootEl = document.getElementById('constructionsRoot');
    if (!rootEl) return;
    render();
  }

  window.Constructions = {
    render: render,
    filter: function (group, q) {
      state.group = group || 'all';
      state.q = q || '';
      var input = document.getElementById('csSearch');
      if (input) input.value = state.q;
      render();
    },
    state: function () { return state; },
    all: function () { return CONSTRUCTIONS; },
    roleOf: function (tok) { return roleOf(tok); },
    groups: function () { return CONSTRUCTION_GROUPS; }
  };

  /* v130: 2,6 тыс. узлов строим только при открытии вкладки */
  var _boot = function () {
    if (window.whenTab) window.whenTab('tab21', init); else init();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _boot);
  else _boot();
})();
