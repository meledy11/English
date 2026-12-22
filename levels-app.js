/* ═══════════════════════════════════════════════════════════════════
   levels-app.js — «Учебный путь»: весь дом приложения по уровням
   ───────────────────────────────────────────────────────────────────
   • 4 уровня: A1 старт → A2 база → B1 средний → B2 продвинутый
   • в каждом — упорядоченные шаги (что открыть и в каком порядке)
   • у шага галочка «пройдено», прогресс по уровню и общий
   • всё, что не входит в путь, остаётся доступным в разделах ниже
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var KEY = 'levelProgress:v1';

  var LEVELS = [
    {
      id: 'a1', code: 'A1', emoji: '🟢', tone: 'lv-a1',
      name: 'Старт',
      ru: 'Первые слова и формы: числа, am/is/are, базовые глаголы, простые модели фраз.',
      steps: [
        { t: 'Числа 0–20 и порядковые', d: '🔢 вкладка «Числа»: цифры, десятки, first / second / third', go: 'tab20' },
        { t: 'am · is · are · do · does', d: '📌 Шпаргалки: кто с кем дружит и три примера в каждой карточке', go: 'tab19' },
        { t: 'Базовые глаголы V1 → V2 → V3', d: '⚡ карточки глаголов: форма, перевод, 🔊', go: 'tab2' },
        { t: 'Словарь: самые частые слова', d: '📖 1591 слово с транскрипцией, поиск и озвучка', go: 'tab13' },
        { t: 'Модели «I eat rice · I go by bus»', d: '🗂 Мои таблицы → «I do · I eat · I wear»: 10 тем × 12 фраз', go: 'tab18' },
        { t: 'Разговорные фразы, стр. 1', d: '🗣 «Разговорные фразы» — 1–20: I\'m in, It\'s up to you, Take your time', go: 'tab18' },
        { t: 'Проверка себя без перевода', d: '🎓 «Проверка знаний»: вспомнил — открой ответ', go: 'tab16' },
        { t: 'Мини-тест', d: '🧠 Тест: вопросы с вариантами и подсказками', go: 'tab11' }
      ]
    },
    {
      id: 'a2', code: 'A2', emoji: '🔵', tone: 'lv-a2',
      name: 'База',
      ru: 'Предлоги, 12 времён, живая лексика: то, без чего не заговорить.',
      steps: [
        { t: 'IN · ON · AT — в чём разница', d: '🧭 таблица «IN · ON · AT»: 8 базовых случаев', go: 'tab18' },
        { t: 'Essential Prepositions: 18 × 20', d: '📐 360 предложений, предлог подсвечен, перевод и 🔊', go: 'tab18' },
        { t: '12 времён простыми словами', d: '⏳ формула + пример + когда употреблять', go: 'tab3' },
        { t: '100 Fixed Prepositions', d: '🧷 устойчивые пары: afraid of, depend on, good at…', go: 'tab18' },
        { t: '300 фраз на каждый день', d: '💬 фразы по темам с поиском и озвучкой', go: 'tab8' },
        { t: 'Вопросы Who …? с ответами', d: '❓ 12 готовых диалогов: кто будит, кто готовит…', go: 'tab18' },
        { t: 'Разговорные фразы 21–100', d: '🗣 вся тетрадь: 5 страниц по 20 фраз', go: 'tab18' },
        { t: 'Задания из словаря', d: '🎯 предложения и вопросы собираются сами', go: 'tab14' }
      ]
    },
    {
      id: 'b1', code: 'B1', emoji: '🟡', tone: 'lv-b1',
      name: 'Средний',
      ru: 'Фразовые глаголы, словообразование, связки — время говорить длиннее.',
      steps: [
        { t: '100 Phrasal Verbs', d: '⚡ ask out · back down · put off — с переводом и примерами', go: 'tab18' },
        { t: 'Глагол + частица: 163 сочетания', d: '🔤 Приставки → «⚡ Глагол + частица»: как up/down/out меняют смысл', go: 'tab9' },
        { t: 'Фразовые из тетради (128)', d: '📌 Шпаргалки → «Фразовые глаголы из тетради», «Прослушать всё»', go: 'tab19' },
        { t: 'Словообразование и семьи слов', d: '🌱 -ness, -ly, -er, un-: happy → unhappy → happiness', go: 'tab19' },
        { t: 'Word Swap и Linking Words', d: '🗂 чем заменить простое слово и как связать мысли', go: 'tab18' },
        { t: '300 рассказов A1–B2', d: '📖 чтение по уровням с подсветкой и переводом', go: 'tab4' },
        { t: 'Конструктор предложений', d: '🏗️ собери утверждение, вопрос и диалог', go: 'tab12' }
      ]
    },
    {
      id: 'b2', code: 'B2', emoji: '🟠', tone: 'lv-b2',
      name: 'Продвинутый',
      ru: 'Связки, тонкости, письмо: чтобы звучать естественно.',
      steps: [
        { t: 'Conjunctions', d: '🔗 причина, следствие, условие, время', go: 'tab18' },
        { t: 'Linking Words', d: '🧷 связки для сочинений и IELTS', go: 'tab18' },
        { t: 'Магия слов', d: '🎩 универсальные глаголы-спасалки', go: 'tab10' },
        { t: 'Спряжение во всех 12 временах', d: '🔀 выбирай форму для любого местоимения', go: 'tab17' },
        { t: 'Пример с любым глаголом', d: '🎲 одно слово — предложения во всех временах', go: 'tab7' },
        { t: 'Финальный тест', d: '🧠 проверь себя целиком', go: 'tab11' }
      ]
    }
  ];

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function save(obj) {
    try { localStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) {}
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function render() {
    var host = document.getElementById('homeLevels');
    if (!host) return;
    var done = load();
    var totalSteps = 0, totalDone = 0;

    var html = '<div class="lv-top">' +
      '<div class="lv-top-head"><span class="lv-top-ico">🧭</span>' +
      '<div><b>Учебный путь по уровням</b>' +
      '<span>Иди сверху вниз: каждый шаг — один раздел. Галочка ✅ отмечает пройденное, прогресс сохраняется в браузере. ' +
      'Нужно просто посмотреть всё — разделы ниже остаются на месте.</span></div></div>';

    LEVELS.forEach(function (lv) {
      totalSteps += lv.steps.length;
      lv.steps.forEach(function (s, i) { if (done[lv.id + ':' + i]) totalDone++; });
    });
    var pctAll = totalSteps ? Math.round(totalDone / totalSteps * 100) : 0;
    html += '<div class="lv-progress"><div class="lv-progress-bar"><i style="width:' + pctAll + '%"></i></div>' +
      '<span class="lv-progress-num">' + totalDone + ' / ' + totalSteps + ' шагов · ' + pctAll + '%</span></div>';
    html += '</div>';

    LEVELS.forEach(function (lv) {
      var d = 0;
      lv.steps.forEach(function (s, i) { if (done[lv.id + ':' + i]) d++; });
      var pct = Math.round(d / lv.steps.length * 100);
      html += '<div class="lv-card ' + lv.tone + '">';
      html += '<div class="lv-head"><div class="lv-code">' + lv.emoji + ' ' + lv.code + '</div>' +
        '<div class="lv-head-txt"><b>' + esc(lv.name) + '</b><span>' + esc(lv.ru) + '</span></div>' +
        '<div class="lv-count">' + d + '/' + lv.steps.length + '</div></div>';
      html += '<div class="lv-bar"><i style="width:' + pct + '%"></i></div>';
      html += '<div class="lv-steps">';
      lv.steps.forEach(function (s, i) {
        var key = lv.id + ':' + i;
        var isDone = !!done[key];
        html += '<div class="lv-step' + (isDone ? ' is-done' : '') + '">' +
          '<button type="button" class="lv-check" data-lv-check="' + key + '" title="' + (isDone ? 'Снять отметку' : 'Отметить как пройденное') + '" aria-pressed="' + (isDone ? 'true' : 'false') + '">' + (isDone ? '✓' : '') + '</button>' +
          '<button type="button" class="lv-body" data-goto="' + esc(s.go) + '">' +
          '<span class="lv-num">' + (i + 1) + '</span>' +
          '<span class="lv-step-txt"><b>' + esc(s.t) + '</b><span>' + esc(s.d) + '</span></span>' +
          '<span class="lv-go">→</span></button></div>';
      });
      html += '</div></div>';
    });

    html += '<div class="lv-foot">👀 <b>Хочешь посмотреть всё?</b> Ниже — «Учим базу», «Справочники» и «Практика»: там все разделы без всякого порядка, ' +
      'а в «🗂 Моих таблицах» есть фильтр по уровням A1 / A2 / B1 / B2.</div>';

    host.innerHTML = html;

    host.querySelectorAll('[data-lv-check]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var k = btn.getAttribute('data-lv-check');
        var store = load();
        if (store[k]) delete store[k]; else store[k] = true;
        save(store);
        render();
        if (window.Progress && Progress.render) Progress.render();
      });
    });
  }

  window.Levels = { render: render, levels: LEVELS, reset: function () { save({}); render(); } };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
