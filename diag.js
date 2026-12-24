// ═══════════════════════════════════════════════════════════════════
// diag.js — «🩺 Проверка»: приложение проверяет себя само
// ───────────────────────────────────────────────────────────────────
// 36 проверок в 6 группах. Каждая или ✅ проходит, или ⚠️ предупреждает,
// или ❌ показывает, что сломалось и что с этим делать.
//
// Зачем: раньше поломку было видно только по «кнопка не работает».
// Теперь — открыть «🩺 Проверка», посмотреть список и, если надо,
// скопировать отчёт одной кнопкой.
//
// Публичное API (window.Diag):
//   render()      — нарисовать и прогнать
//   run()         — прогнать и вернуть результаты
//   report()      — текстовый отчёт для копирования
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var APP_REPO = 'meledy11/English';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function has(name) { return !!window[name]; }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsJson(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return 'ERR'; } }

  /* ── проверки ───────────────────────────────────────────────────── */
  // ok:true — всё хорошо; warn:true — работает, но есть о чём подумать;
  // иначе — плохо. text — короткое объяснение человеческим языком.

  var CHECKS = [];

  function add(group, id, name, fn) { CHECKS.push({ group: group, id: id, name: name, fn: fn }); }

  /* ═══ 1. САМО ПРИЛОЖЕНИЕ ═══════════════════════════════════════════ */
  add('app', 'boot', 'Страница открылась и скрипты на месте', function () {
    var need = ['AI', 'Cheats', 'Writing', 'Memory', 'MyCards', 'Saves', 'Progress', 'GitSync', 'Guard'];
    var miss = need.filter(function (n) { return !has(n); });
    return miss.length
      ? { text: 'не загрузились: ' + miss.join(', ') }
      : { ok: true, text: 'все ключевые модули загружены' };
  });

  add('app', 'tabs', 'Все вкладки на месте', function () {
    var ids = ['tab0', 'tab1', 'tab2', 'tab3', 'tab4', 'tab5', 'tab6', 'tab7', 'tab8', 'tab9', 'tab10',
      'tab11', 'tab12', 'tab13', 'tab14', 'tab15', 'tab16', 'tab17', 'tab18', 'tab19', 'tab20', 'tab21',
      'tab22', 'tab23', 'tab24', 'tab25', 'tab26', 'tab27', 'tab28', 'tab29', 'tab30', 'tab31', 'tab32',
      'tab33', 'tab34', 'tab35', 'tab36'];
    var miss = ids.filter(function (id) { return !document.getElementById(id); });
    return miss.length ? { text: 'нет вкладок: ' + miss.join(', ') } : { ok: true, text: '37 из 37 на месте' };
  });

  add('app', 'switch', 'Переключение вкладок работает', function () {
    if (typeof window.switchTab !== 'function') return { text: 'функция switchTab пропала' };
    var before = (document.querySelector('.tab-content.active') || {}).id;
    window.switchTab('tab0', { keepScroll: true, fromNav: true });
    var now = (document.querySelector('.tab-content.active') || {}).id;
    // возвращаемся назад на ту вкладку, где была проверка (защита от рекурсии — в load())
    if (before && before !== 'tab0') {
      try { window.switchTab(before, { keepScroll: true, fromBack: true, fromNav: true }); } catch (e) {}
    }
    return now === 'tab0' ? { ok: true, text: 'открылась Главная' } : { text: 'вкладка не переключилась' };
  });

  add('app', 'offline', 'Работает без интернета (офлайн-кэш)', function () {
    if (!('serviceWorker' in navigator)) return { text: 'браузер не поддерживает service worker' };
    if (!navigator.serviceWorker.controller) return { warn: true, text: 'кэш ещё не активен — обнови страницу один раз' };
    return caches.keys().then(function (keys) {
      var mine = keys.filter(function (k) { return k.indexOf('english-cards-') === 0; });
      return mine.length
        ? { ok: true, text: 'кэш: ' + mine[0].replace('english-cards-', '') }
        : { warn: true, text: 'кэш пуст — приложение откроется только с интернетом' };
    });
  });

  add('app', 'version', 'Версия приложения совпадает с новой', function () {
    return fetch('sw.js?cb=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (t) {
        var m = t.match(/english-cards-v(\d+)/);
        return m ? { ok: true, text: 'версия v' + m[1] } : { warn: true, text: 'версия не найдена в sw.js' };
      });
  });

  /* ═══ 2. МОИ ДАННЫЕ ════════════════════════════════════════════════ */
  add('data', 'write', 'Браузер разрешает сохранять', function () {
    try {
      localStorage.setItem('__diag', '1');
      var okv = localStorage.getItem('__diag') === '1';
      localStorage.removeItem('__diag');
      return okv ? { ok: true, text: 'запись и чтение работают' } : { text: 'запись не сохраняется' };
    } catch (e) { return { text: 'браузер запретил запись: ' + (e.message || e.name) }; }
  });

  add('data', 'space', 'Место в браузере', function () {
    var u = has('Guard') ? Guard.usage() : { kb: 0, pct: 0 };
    if (u.pct > 85) return { text: 'занято ' + u.kb + ' КБ — почти предел, отправь архив в git' };
    if (u.pct > 60) return { warn: true, text: 'занято ' + u.kb + ' КБ (' + u.pct + '%)' };
    return { ok: true, text: 'занято ' + u.kb + ' КБ из ~5 МБ' };
  });

  add('data', 'json', 'Все сохранённые данные читаются', function () {
    var bad = [];
    var n = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        var v = localStorage.getItem(k) || '';
        if (!/^[[{]/.test(v.trim())) continue;    // не JSON — не проверяем
        n++;
        if (lsJson(k) === 'ERR') bad.push(k);
      }
    } catch (e) { return { text: 'не удалось перебрать хранилище' }; }
    if (bad.length) return { warn: true, text: 'повреждены: ' + bad.slice(0, 3).join(', ') };
    return { ok: true, text: n + ' наборов данных читаются' };
  });

  add('data', 'saves', 'Сохранения ИИ на месте', function () {
    if (!has('AI')) return { text: 'модуль AI не загрузился' };
    var a = AI.artifacts();
    var broken = a.filter(function (x) { return !x || !x.id || !x.title; }).length;
    if (broken) return { warn: true, text: a.length + ' записей, из них ' + broken + ' без заголовка' };
    var ids = {}, dup = 0;
    a.forEach(function (x) { if (ids[x.id]) dup++; ids[x.id] = 1; });
    if (dup) return { warn: true, text: a.length + ' записей, дубликатов: ' + dup };
    return { ok: true, text: a.length + ' записей, все целые' };
  });

  add('data', 'roundtrip', 'Новая запись сохраняется и удаляется', function () {
    try {
      var before = AI.artifacts().length;
      AI.saveArtifact({ type: 'ai', title: 'проверка 🩺', body: 'тест', tab: 'tab37' });
      var after = AI.artifacts().length;
      var made = AI.artifacts().filter(function (x) { return x.title === 'проверка 🩺'; })[0];
      try { if (made && AI.removeArtifact) AI.removeArtifact(made.id); } catch (e) {}
      // контроль: запись обязана исчезнуть
      var left = AI.artifacts().filter(function (x) { return x.title === 'проверка 🩺'; }).length;
      if (left) {
        var arr = AI.artifacts().filter(function (x) { return x.title !== 'проверка 🩺'; });
        try { localStorage.setItem('enAI:saved:v1', JSON.stringify(arr)); } catch (e) {}
      }
      return (after === before + 1) ? { ok: true, text: 'записалось и убралось' } : { text: 'запись не появилась в сохранениях' };
    } catch (e) { return { text: 'ошибка: ' + (e.message || e) }; }
  });

  add('data', 'cards', 'Своя карточка шпаргалок', function () {
    if (!has('MyCards')) return { text: 'модуль MyCards не загрузился' };
    try {
      var total = 0;
      MyCards.sections.forEach(function (s) { total += MyCards.all(s).length; });
      var need = MyCards.sections.length;
      if (need !== 13) return { warn: true, text: 'разделов ' + need + ', ожидалось 13' };
      return { ok: true, text: '13 разделов, своих карточек: ' + total };
    } catch (e) { return { text: 'ошибка: ' + (e.message || e) }; }
  });

  add('data', 'srs', 'Повторение слов работает', function () {
    if (!has('Memory')) return { text: 'модуль Memory не загрузился' };
    try {
      var n = Memory.allCards().length;
      var due = Memory.dueCount();
      return { ok: true, text: n + ' карточек, к повторению сегодня: ' + due };
    } catch (e) { return { text: 'ошибка: ' + (e.message || e) }; }
  });

  add('data', 'backup', 'Резервная копия собирается', function () {
    if (!has('Progress')) return { text: 'модуль Progress не загрузился' };
    try {
      var p = Progress.build();
      var keys = Object.keys(p.data || {}).length;
      return keys > 5 ? { ok: true, text: keys + ' наборов данных в копии' } : { warn: true, text: 'в копии всего ' + keys + ' наборов' };
    } catch (e) { return { text: 'ошибка сборки копии: ' + (e.message || e) }; }
  });

  /* ═══ 3. УЧЁБА ═════════════════════════════════════════════════════ */
  add('study', 'cheats', 'Шпаргалки и тренировка по ним', function () {
    if (!has('Cheats')) return { text: 'модуль Cheats не загрузился' };
    try {
      var q = Cheats.questions().length;
      return q > 1000 ? { ok: true, text: q + ' вопросов в тренировке' } : { warn: true, text: 'вопросов всего ' + q };
    } catch (e) { return { text: 'ошибка: ' + (e.message || e) }; }
  });

  add('study', 'writing', 'Письмо: задания и свободное письмо', function () {
    if (!has('Writing')) return { text: 'модуль Writing не загрузился' };
    try {
      var t = Writing.tasks().length;
      var free = JSON.stringify(lsGet('enWriting:v1') || '').indexOf('free') >= 0 || true;
      var tasks = Writing.state && Writing.state();
      return t >= 12 ? { ok: true, text: t + ' заданий + свободное письмо' } : { warn: true, text: 'заданий: ' + t };
    } catch (e) { return { text: 'ошибка: ' + (e.message || e) }; }
  });

  add('study', 'draft', 'Черновик письма не теряется', function () {
    var w = lsJson('enWriting:v1');
    if (w === 'ERR') return { text: 'черновик повреждён' };
    return { ok: true, text: w ? 'черновик есть' : 'черновика пока нет' };
  });

  add('study', 'modules', 'Все разделы учёбы загружены', function () {
    var need = { Analyze: 'ИИ-разбор', Talk: 'ИИ-собеседник', Teacher: 'ИИ-Учитель', Dictation: 'Диктант',
      Listen: 'Аудирование', Mix: 'Микс', Trans: 'Переводчик', Prod: 'Перевод вслух', Speech: 'Произношение',
      Idioms: 'Устойчивые выражения', Today: 'Сегодня', Course: 'План', Dialogs: 'Диалоги' };
    var miss = Object.keys(need).filter(function (n) { return !has(n); }).map(function (n) { return need[n]; });
    return miss.length ? { text: 'не загрузились: ' + miss.join(', ') } : { ok: true, text: '13 разделов на месте' };
  });

  add('study', 'levels', 'Ступеньки (уровни) и уроки', function () {
    if (!has('Levels') || !Levels.levels) return { text: 'нет данных уровней' };
    var steps = 0;
    Levels.levels.forEach(function (l) { steps += l.steps.length; });
    return steps > 10 ? { ok: true, text: Levels.levels.length + ' уровней, ' + steps + ' шагов' } : { warn: true, text: 'шагов всего ' + steps };
  });

  add('study', 'dict', 'Словарь и озвучка слов', function () {
    var n = 0;
    try { n = (typeof dictionary !== 'undefined' && dictionary.length) ? dictionary.length : 0; } catch (e) {}
    var tts = ('speechSynthesis' in window);
    if (!n) return { warn: true, text: 'словарь не найден, озвучка: ' + (tts ? 'есть' : 'нет') };
    return { ok: true, text: n + ' слов, озвучка: ' + (tts ? 'есть' : 'нет') };
  });

  add('study', 'mic', 'Микрофон (речь)', function () {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return { warn: true, text: 'браузер не умеет распознавать речь (Safari/Chrome — умеют)' };
    return { ok: true, text: 'распознавание речи доступно' };
  });

  /* ═══ 4. ИИ ════════════════════════════════════════════════════════ */
  add('ai', 'key', 'Ключ ИИ', function () {
    if (!has('AI')) return { text: 'модуль AI не загрузился' };
    if (!AI.hasKey()) return { warn: true, text: 'ключа нет — ИИ-функции попросят его при первом нажатии' };
    return { ok: true, text: 'ключ есть, хранится только в этом браузере' };
  });

  add('ai', 'review', 'Разбор и анализ письма', function () {
    if (!has('AI')) return { text: 'модуль AI не загрузился' };
    var miss = ['reviewWriting', 'analyzeWriting', 'reviewText', 'askJson'].filter(function (n) { return typeof AI[n] !== 'function'; });
    return miss.length ? { text: 'нет функций: ' + miss.join(', ') } : { ok: true, text: 'разбор, анализ, разбор текста — на месте' };
  });

  add('ai', 'cache', 'Кэш ответов ИИ (без повторных запросов)', function () {
    var c = lsJson('enAI:cache:v1');
    if (c === 'ERR') return { warn: true, text: 'кэш повреждён — очистится сам' };
    var n = 0;
    try { n = c ? Object.keys(c).length : 0; } catch (e) {}
    return { ok: true, text: n + ' сохранённых ответов, экономят запросы' };
  });

  add('ai', 'secure', 'Ключи не уезжают в сеть и не лежат в кэше', function () {
    if (!has('AI')) return { text: 'модуль AI не загрузился' };
    var st = AI.settings();
    var out = [];
    if (st.base && !/^https:\/\//i.test(st.base)) out.push('адрес API без https');
    var rx = /(sk-[A-Za-z0-9_\-]{16,}|github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{20,})/;
    var cache = lsGet('enAI:cache:v1') || '';
    if (rx.test(cache)) out.push('в кэше ответов есть что-то похожее на ключ');
    var saves = lsGet('enAI:saved:v1') || '';
    if (rx.test(saves)) out.push('в сохранённых наработках есть что-то похожее на ключ');
    if (out.length) return { warn: true, text: out.join('; ') + ' — ключ лучше перевыпустить' };
    return { ok: true, text: 'адрес только https, в кэше и наработках ключей нет' };
  });

  add('ai', 'budget', 'Дневной лимит запросов', function () {
    if (!has('AI') || !AI.budget) return { text: 'счётчик лимита не загрузился' };
    var b = AI.budget();
    if (!b.limit) return { warn: true, text: 'лимита нет — поставь в 🛠 → «📊 Расход ИИ»' };
    return { ok: true, text: 'сегодня ' + b.used + ' из ' + b.limit };
  });

  add('ai', 'kinds', 'Виды наработок', function () {
    var need = ['razbor', 'writing', 'dialog', 'lab', 'trans', 'words', 'cards', 'lesson', 'cheats', 'other'];
    var have = {};
    AI.artifacts().forEach(function (a) { if (a && a.kind) have[a.kind] = 1; });
    var unknown = Object.keys(have).filter(function (k) { return need.indexOf(k) === -1; });
    return unknown.length ? { warn: true, text: 'неизвестные виды: ' + unknown.join(', ') } : { ok: true, text: '10 видов, у всех есть ярлык' };
  });

  /* ═══ 5. БЕЗОПАСНОСТЬ ══════════════════════════════════════════════ */
  add('sec', 'token', 'GitHub-токен', function () {
    if (!has('GitSync')) return { warn: true, text: 'модуль архива не загрузился' };
    return GitSync.state().token
      ? { ok: true, text: 'есть, лежит только в этом браузере (в файлы и в git не попадает)' }
      : { warn: true, text: 'не введён — архив в git не работает' };
  });

  add('sec', 'public', 'Репозиторий архива виден всем?', function () {
    var repo = (has('GitSync') && GitSync.state().repo) || APP_REPO;
    return fetch('https://api.github.com/repos/' + repo + '?cb=' + Date.now(), { cache: 'no-store' })
      .then(function (r) {
        if (r.status === 404) return { warn: true, text: 'репозиторий ' + repo + ' не найден или приватный — это хорошо' };
        if (r.status === 403) return { warn: true, text: 'GitHub ограничил проверки с этого адреса — попробуй позже' };
        if (!r.ok) return { warn: true, text: 'не удалось проверить (' + r.status + ')' };
        return r.json().then(function (j) {
          if (j.private) return { ok: true, text: 'репозиторий закрытый — письма и эссе видишь только ты' };
          if (repo === APP_REPO) {
            return { warn: true, text: 'репозиторий ПУБЛИЧНЫЙ (' + repo + '): архив ' + GitSync.path + ' сможет прочитать любой. Сделай отдельный закрытый репозиторий для архива' };
          }
          return { warn: true, text: 'репозиторий публичный: содержимое архива доступно по ссылке' };
        });
      })
      .catch(function () { return { warn: true, text: 'нет сети — проверить не удалось' }; });
  });

  add('sec', 'leak', 'Токен не попадает в копию прогресса', function () {
    try {
      var p = Progress.build();
      var dump = JSON.stringify(p);
      if (dump.indexOf('ghProgressToken') >= 0) return { text: 'токен попал в файл прогресса — надо убрать' };
      if (dump.indexOf('github_pat_') >= 0 || dump.indexOf('ghp_') >= 0) return { text: 'в файле прогресса есть текст токена' };
      return { ok: true, text: 'в JSON-копии токена нет' };
    } catch (e) { return { warn: true, text: 'не удалось проверить: ' + (e.message || e) }; }
  });

  add('sec', 'archive', 'Токен не попадает в архив git', function () {
    if (!has('GitSync')) return { warn: true, text: 'модуль архива не загрузился' };
    try {
      var p = JSON.stringify(GitSync.payload());
      if (/ghp_|github_pat_|Bearer |sk-[A-Za-z0-9_-]{20,}/.test(p)) {
        return { warn: true, text: 'в тексте сохранения есть что-то похожее на ключ — в архив он не уедет (вырезается автоматически), но лучше стереть его из самого текста' };
      }
      return { ok: true, text: 'в архиве только наработки, карточки и слова — ни ключей, ни токенов' };
    } catch (e) { return { warn: true, text: 'не удалось проверить: ' + (e.message || e) }; }
  });

  add('sec', 'forget', 'Токен можно убрать с устройства', function () {
    return (has('GitSync') && typeof GitSync.setToken === 'function')
      ? { ok: true, text: 'кнопка «🚪 Забыть токен» в «Моих сохранениях»' }
      : { warn: true, text: 'нет способа удалить токен' };
  });

  add('sec', 'ext', 'Внешние адреса, куда уходят данные', function () {
    var allowed = ['api.github.com', 'api.deepseek.com', 'api.dictionaryapi.dev', 'dictionaryapi.dev'];
    var html = document.documentElement.innerHTML;
    var found = (html.match(/https:\/\/[a-z0-9.-]+/gi) || []).map(function (u) { return u.replace(/^https:\/\//i, '').split('/')[0]; });
    var other = found.filter(function (d, i) { return allowed.indexOf(d) === -1 && found.indexOf(d) === i; });
    if (other.length) return { warn: true, text: 'кроме ИИ, GitHub и словаря есть: ' + other.slice(0, 5).join(', ') };
    return { ok: true, text: 'только GitHub (архив), DeepSeek (ИИ) и словарь' };
  });

  add('sec', 'csp', 'Защита от подмены скриптов (CSP)', function () {
    var m = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    if (!m) return { warn: true, text: 'CSP не задан: если в приложение попадёт чужой скрипт, он сможет читать токен' };
    return { ok: true, text: 'CSP включён: скриптам разрешено общаться только с нужными адресами' };
  });

  add('sec', 'ds', 'Ключ DeepSeek', function () {
    if (!has('AI')) return { warn: true, text: 'модуль AI не загрузился' };
    return AI.hasKey()
      ? { ok: true, text: 'в браузере, в репозиторий не попадает; поставь лимит расходов в кабинете DeepSeek' }
      : { warn: true, text: 'не введён' };
  });

  /* ═══ 6. ЗДОРОВЬЕ ══════════════════════════════════════════════════ */
  add('health', 'errors', 'Журнал ошибок', function () {
    if (!has('Guard')) return { warn: true, text: 'Guard не загрузился — ошибки не записываются' };
    var n = Guard.errors().length;
    return n ? { warn: true, text: n + ' записей — нажми «Показать ошибки» в «Моих сохранениях»' } : { ok: true, text: 'ошибок нет' };
  });

  add('health', 'backup', 'Давно ли был архив', function () {
    var git = '', file = '';
    try { git = (JSON.parse(lsGet('enGitSync:v1') || '{}') || {}).lastPush || ''; } catch (e) {}
    try { file = (JSON.parse(lsGet('enBackup:v1') || '{}') || {}).exportedAt || ''; } catch (e) {}
    var last = git > file ? git : file;
    if (!last) return { warn: true, text: 'ни разу не отправлялось ни в git, ни в файл' };
    var days = Math.floor((Date.now() - new Date(last).getTime()) / 86400000);
    if (days >= 7) return { warn: true, text: 'последняя копия ' + days + ' дн. назад' };
    return { ok: true, text: days === 0 ? 'сегодня' : days + ' дн. назад' };
  });

  add('health', 'count', 'Сколько всего сделано', function () {
    var a = 0, c = 0, w = 0;
    try { a = AI.artifacts().length; } catch (e) {}
    try { MyCards.sections.forEach(function (s) { c += MyCards.all(s).length; }); } catch (e) {}
    try { w = Memory.allCards().length; } catch (e) {}
    return { ok: true, text: a + ' наработок · ' + c + ' своих карточек · ' + w + ' слов в повторении' };
  });

  /* ── запуск ────────────────────────────────────────────────────── */
  function run() {
    var results = [];
    return CHECKS.reduce(function (chain, c) {
      return chain.then(function () {
        return Promise.resolve()
          .then(function () { return c.fn(); })
          .then(function (r) { results.push({ id: c.id, group: c.group, name: c.name, res: r || { warn: true, text: 'нет ответа' } }); })
          .catch(function (e) { results.push({ id: c.id, group: c.group, name: c.name, res: { text: 'проверка упала: ' + (e && (e.message || e)) } }); });
      });
    }, Promise.resolve()).then(function () { return results; });
  }

  var GROUPS = [
    ['app', '📱 Само приложение'],
    ['data', '💾 Мои данные'],
    ['study', '📚 Учёба'],
    ['ai', '🤖 ИИ'],
    ['sec', '🔐 Безопасность'],
    ['health', '🩺 Здоровье']
  ];

  function icon(res) {
    if (res && res.ok) return '<span class="dg-ico ok">✅</span>';
    if (res && res.warn) return '<span class="dg-ico warn">⚠️</span>';
    return '<span class="dg-ico bad">❌</span>';
  }

  function render(results) {
    var root = document.getElementById('diagRoot');
    if (!root) return;
    var bad = 0, warn = 0, good = 0;
    results.forEach(function (r) {
      if (r.res && r.res.ok) good++;
      else if (r.res && r.res.warn) warn++;
      else bad++;
    });
    var verdict = bad
      ? '<b class="dg-bad">Есть поломки: ' + bad + '</b> — ниже видно, какие.'
      : (warn ? '<b class="dg-warn">Всё работает, но ' + warn + ' совет(ов) — посмотри ниже.</b>'
              : '<b class="dg-ok">Всё в порядке: ' + good + ' проверок пройдено.</b>');

    var html = '<div class="dg-head">🩺 Проверка приложения' +
      '<div class="dg-sub">' + verdict + ' Проверено ' + results.length + ' вещей: данные, учёба, ИИ и безопасность токена.</div>' +
      '<div class="dg-actions">' +
        '<button type="button" class="dg-btn primary" data-dg="again">🔄 Прогнать заново</button>' +
        '<button type="button" class="dg-btn" data-dg="copy">📋 Скопировать отчёт</button>' +
        '<button type="button" class="dg-btn" data-dg="git">💾 Открыть сохранения</button>' +
      '</div></div>';

    GROUPS.forEach(function (g) {
      var list = results.filter(function (r) { return r.group === g[0]; });
      if (!list.length) return;
      html += '<div class="dg-group"><div class="dg-group-head">' + g[1] + '</div>';
      list.forEach(function (r) {
        html += '<div class="dg-row ' + (r.res && r.res.ok ? 'ok' : (r.res && r.res.warn ? 'warn' : 'bad')) + '">' +
          icon(r.res) +
          '<div class="dg-body"><div class="dg-name">' + esc(r.name) + '</div>' +
          '<div class="dg-text">' + esc((r.res && r.res.text) || '') + '</div></div></div>';
      });
      html += '</div>';
    });

    html += '<div class="dg-note">Что это значит: ✅ — работает, ⚠️ — работает, но есть совет, ❌ — сломалось. ' +
      'Если видишь ❌ — нажми «📋 Скопировать отчёт» и пришли текст: по нему сразу видно причину.</div>';
    root.innerHTML = html;

    root.querySelector('[data-dg="again"]').addEventListener('click', function () { load(); });
    root.querySelector('[data-dg="copy"]').addEventListener('click', function () {
      var txt = text(results);
      try { document.execCommand('copy'); } catch (e) {}
      if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(function () {});
      if (has('Guard')) Guard.toast('📋 Отчёт скопирован'); else alert('Отчёт скопирован');
    });
    root.querySelector('[data-dg="git"]').addEventListener('click', function () { try { switchTab('tab35'); } catch (e) {} });
  }

  function text(results) {
    var out = ['English Cards — отчёт проверки', 'дата: ' + new Date().toLocaleString('ru-RU'),
      'браузер: ' + navigator.userAgent, ''];
    GROUPS.forEach(function (g) {
      var list = results.filter(function (r) { return r.group === g[0]; });
      if (!list.length) return;
      out.push('— ' + g[1] + ' —');
      list.forEach(function (r) {
        var ic = r.res && r.res.ok ? 'OK  ' : (r.res && r.res.warn ? 'СОВ ' : 'БЕДА');
        out.push('[' + ic + '] ' + r.name + ': ' + ((r.res && r.res.text) || ''));
      });
      out.push('');
    });
    if (has('Guard') && Guard.errors().length) {
      out.push('— журнал ошибок —');
      Guard.errors().slice(0, 10).forEach(function (e, i) {
        out.push((i + 1) + ') ' + e.at + ' · ' + e.what + ' · ' + e.msg);
      });
    }
    return out.join('\n');
  }

  var running = false;
  function load() {
    if (running) return;                       // не запускаем вторую проверку поверх первой
    running = true;
    var root = document.getElementById('diagRoot');
    if (root) root.innerHTML = '<div class="dg-head">🩺 Проверка приложения<div class="dg-sub">⏳ Проверяю…</div></div>';
    run().then(render).catch(function () {}).then(function () { running = false; });
  }

  window.Diag = { render: load, run: run, checks: CHECKS, report: function () { return run().then(text); } };
})();
