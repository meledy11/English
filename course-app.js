// ═══════════════════════════════════════════════════════════════════
// course-app.js — вкладка «🚀 План»: структурное обучение
// ───────────────────────────────────────────────────────────────────
// Отвечает на вопрос «за что хвататься». Курс = 6 этапов × 4 шага;
// каждый шаг — 2–3 задания, которые открывают уже существующие
// тренажёры с нужными настройками (пресетами).
//
// Прогресс: `enCourse:v1` = { done:{stepId:1}, taskDone:{'s1:0':1}, current:'s1' }
// Курс ничего не дублирует: слова, фразы, таблицы, конструкции,
// диктант и произношение остаются своими модулями.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var KEY = 'enCourse:v1';
  var rootEl = null;
  var db = load();

  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') s = {};
    s.done = s.done || {};
    s.taskDone = s.taskDone || {};
    s.current = s.current || (COURSE_STEPS[0] && COURSE_STEPS[0].id);
    return s;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {}
  }

  /* ── утилиты ────────────────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function plural(n, one, few, many) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }
  function stepById(id) {
    for (var i = 0; i < COURSE_STEPS.length; i++) if (COURSE_STEPS[i].id === id) return COURSE_STEPS[i];
    return null;
  }
  function stepIndex(id) {
    for (var i = 0; i < COURSE_STEPS.length; i++) if (COURSE_STEPS[i].id === id) return i;
    return 0;
  }
  function stageOf(n) {
    for (var i = 0; i < COURSE_STAGES.length; i++) if (COURSE_STAGES[i].n === n) return COURSE_STAGES[i];
    return { n: n, title: 'Этап ' + n, emoji: '•', note: '' };
  }
  function stepsOfStage(n) {
    return COURSE_STEPS.filter(function (s) { return s.stage === n; });
  }
  function taskKey(step, i) { return step.id + ':' + i; }
  function stepDone(step) { return !!db.done[step.id]; }
  function tasksDoneCount(step) {
    var n = 0;
    step.tasks.forEach(function (t, i) { if (db.taskDone[taskKey(step, i)]) n++; });
    return n;
  }
  function doneCount() {
    return COURSE_STEPS.filter(stepDone).length;
  }
  function currentStep() {
    var s = stepById(db.current);
    if (s && !stepDone(s)) return s;
    for (var i = 0; i < COURSE_STEPS.length; i++) {
      if (!stepDone(COURSE_STEPS[i])) {
        db.current = COURSE_STEPS[i].id;
        save();
        return COURSE_STEPS[i];
      }
    }
    return COURSE_STEPS[COURSE_STEPS.length - 1];
  }
  function nextUndoneStep(fromId) {
    var start = stepIndex(fromId) + 1;
    for (var i = start; i < COURSE_STEPS.length; i++) if (!stepDone(COURSE_STEPS[i])) return COURSE_STEPS[i];
    for (var j = 0; j < COURSE_STEPS.length; j++) if (!stepDone(COURSE_STEPS[j])) return COURSE_STEPS[j];
    return null;
  }
  function totalMinutes() {
    return COURSE_STEPS.reduce(function (a, s) { return a + (s.min || 0); }, 0);
  }

  /* ── запуск задания ─────────────────────────────────────────────── */
  function run(task, step, i) {
    try {
      switch (task.action) {
        case 'study':
          switchTab('tab16');
          if (window.studyApplyPreset) studyApplyPreset(task.preset || {});
          break;
        case 'dictation':
          switchTab('tab22');
          if (window.Dictation && Dictation.preset) Dictation.preset(task.preset || {});
          break;
        case 'speech':
          switchTab('tab25');
          if (window.Speech && Speech.preset) Speech.preset(task.preset || {});
          break;
        case 'constructions':
          switchTab('tab21');
          if (window.Constructions) Constructions.filter(task.group || 'all');
          break;
        case 'table':
          switchTab('tab18');
          if (window.TablesApp) TablesApp.open(task.id);
          break;
        case 'quiz':
          switchTab('tab11');
          if (task.cat && window.openQuizCategory) openQuizCategory(task.cat);
          break;
        case 'today':
          switchTab('tab23');
          if (window.Today && Memory && Memory.dueCount()) Today.startDue(task.n || 10);
          break;
        case 'cheats-train':
          switchTab('tab19');
          setTimeout(function () {
            var btn = document.querySelector('[data-ch-act="train"]');
            if (btn) btn.click();
          }, 220);
          break;
        default:
          if (task.goto) switchTab(task.goto);
      }
    } catch (e) {}
    // задание считается просмотренным
    db.taskDone[taskKey(step, i)] = 1;
    if (tasksDoneCount(step) >= step.tasks.length) db.done[step.id] = db.done[step.id] || Date.now();
    save();
    render();
  }

  /* ── разметка ───────────────────────────────────────────────────── */
  function heroHtml(step) {
    var done = doneCount(), total = COURSE_STEPS.length;
    var pct = Math.round(done / total * 100);
    var idx = stepIndex(step.id) + 1;
    var stage = stageOf(step.stage);
    return '<div class="cr-hero">' +
        '<div class="cr-hero-badge">' + stage.emoji + '<span>этап ' + stage.n + '</span></div>' +
        '<div class="cr-hero-txt">' +
          '<h2>' + (done >= total ? 'Курс пройден 🏆' : 'Шаг ' + idx + ' из ' + total + ' · ' + esc(step.title)) + '</h2>' +
          '<p>' + (done >= total
            ? 'Все 24 шага отмечены. Дальше — свободная практика: слабые места, рассказы и диктант.'
            : 'Пройдено <b>' + done + '</b> из ' + total + ' шагов (' + pct + '%). Этап: <b>' + esc(stage.title) + '</b> — ' + esc(stage.note) + '.</p>') +
        '</div>' +
        '<div class="cr-ring" style="--p:' + pct + '"><b>' + pct + '%</b><span>курса</span></div>' +
      '</div>' +
      '<div class="cr-bar"><div class="cr-bar-fill" style="width:' + pct + '%"></div></div>';
  }

  function stepCardHtml(step) {
    var tasksDone = tasksDoneCount(step);
    var done = stepDone(step);
    var html = '<div class="cr-card' + (done ? ' is-done' : '') + '">';
    html += '<div class="cr-card-head">' +
      '<div class="cr-card-title"><span class="cr-step-num">' + (stepIndex(step.id) + 1) + '</span>' + esc(step.title) + '</div>' +
      '<div class="cr-card-meta">≈ ' + (step.min || 8) + ' мин · ' + tasksDone + '/' + step.tasks.length + ' заданий' + (done ? ' · ✓ готово' : '') + '</div>' +
    '</div>';
    html += '<div class="cr-why">💡 ' + esc(step.why) + '</div>';
    html += '<div class="cr-tasks">';
    step.tasks.forEach(function (t, i) {
      var key = taskKey(step, i);
      html += '<div class="cr-task' + (db.taskDone[key] ? ' is-done' : '') + '">' +
        '<button type="button" class="cr-check" data-cr-task-done="' + key + '" title="Отметить выполненным">' + (db.taskDone[key] ? '✓' : '○') + '</button>' +
        '<span class="cr-task-label">' + esc(t.label) + '</span>' +
        '<button type="button" class="cr-go" data-cr-run="' + step.id + '|' + i + '">▶ Открыть</button>' +
      '</div>';
    });
    html += '</div>';
    html += '<div class="cr-card-actions">' +
      '<button type="button" class="cr-primary" data-cr-primary="1">' + (done ? '▶ Первое задание' : '▶ Начать шаг') + '</button>' +
      (done ? '<button type="button" class="cr-ghost" data-cr-next="1">Следующий шаг →</button>'
            : '<button type="button" class="cr-ghost" data-cr-done="1">Отметить шаг готовым</button>') +
      '</div>';
    html += '</div>';
    return html;
  }

  function mapHtml() {
    var html = '<div class="cr-group-cap">Весь путь — 6 этапов · ' + COURSE_STEPS.length + ' шагов · ≈' + totalMinutes() + ' мин</div>';
    var cur = currentStep();
    COURSE_STAGES.forEach(function (stage) {
      var steps = stepsOfStage(stage.n);
      html += '<div class="cr-stage">' +
        '<div class="cr-stage-head"><span class="cr-stage-emoji">' + stage.emoji + '</span>' +
          '<b>' + esc(stage.title) + '</b><span class="cr-stage-note">' + esc(stage.note) + '</span></div>' +
        '<div class="cr-stage-steps">';
      steps.forEach(function (s) {
        var done = stepDone(s);
        var isCur = cur && s.id === cur.id;
        html += '<button type="button" class="cr-chip' + (done ? ' is-done' : '') + (isCur ? ' is-current' : '') +
          '" data-cr-step="' + s.id + '" title="' + esc(s.why) + '">' +
          (done ? '✓' : isCur ? '▶' : '○') + ' ' + esc(s.title) + '</button>';
      });
      html += '</div></div>';
    });
    html += '</div>';
    return html;
  }

  /* полоска на Главной: какой шаг сейчас и кнопка «продолжить» */
  function renderHomeStrip() {
    var box = document.getElementById('homeCourseStrip');
    if (!box || typeof COURSE_STEPS === 'undefined') return;
    var step = currentStep();
    var done = doneCount(), total = COURSE_STEPS.length;
    var stage = stageOf(step.stage);
    box.innerHTML = '<div class="cr-home">' +
      '<div class="cr-home-ico">' + stage.emoji + '</div>' +
      '<div class="cr-home-txt">' +
        '<b>Шаг ' + (stepIndex(step.id) + 1) + ' из ' + total + ': ' + esc(step.title) + '</b>' +
        '<span>' + esc(stage.title) + ' · ≈' + (step.min || 8) + ' мин · пройдено ' + done + '/' + total + '</span>' +
      '</div>' +
      '<button type="button" class="cr-home-go" data-cr-home="1">▶ Продолжить</button>' +
      '</div>';
  }

  function render() {
    renderHomeStrip();
    if (!rootEl) rootEl = document.getElementById('courseRoot');
    if (!rootEl) return;
    if (typeof COURSE_STEPS === 'undefined') {
      rootEl.innerHTML = '<div class="cr-note">Не загрузились данные курса (course-data.js).</div>';
      return;
    }
    var step = currentStep();
    var html = heroHtml(step) + stepCardHtml(step) + mapHtml();
    html += '<div class="cr-footer">' +
      '<button type="button" class="cr-ghost" data-cr-reset="1">Сбросить прогресс курса</button>' +
      '<span class="cr-note">Курс выстраивает порядок и ведёт от шага к шагу; чек-лист по уровням A1–B2 на Главной — это отдельный список «что уже умею». Задания открываются в своих вкладках, ответы идут в общую память и в «Слабые места».</span>' +
      '</div>';
    rootEl.innerHTML = html;
  }

  /* ── события ───────────────────────────────────────────────────── */
  function bind() {
    rootEl.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest) return;
      var el;
      if ((el = t.closest('[data-cr-run]'))) {
        var parts = el.getAttribute('data-cr-run').split('|');
        var st = stepById(parts[0]);
        var idx = parseInt(parts[1], 10);
        if (st && st.tasks[idx]) run(st.tasks[idx], st, idx);
        return;
      }
      if ((el = t.closest('[data-cr-task-done]'))) {
        var key = el.getAttribute('data-cr-task-done');
        if (db.taskDone[key]) delete db.taskDone[key]; else db.taskDone[key] = 1;
        var sid = key.split(':')[0];
        var s2 = stepById(sid);
        if (s2) {
          if (tasksDoneCount(s2) >= s2.tasks.length) db.done[sid] = db.done[sid] || Date.now();
          else delete db.done[sid];
        }
        save(); render();
        return;
      }
      if (t.closest('[data-cr-primary]')) {
        var step = currentStep();
        for (var i = 0; i < step.tasks.length; i++) {
          if (!db.taskDone[taskKey(step, i)]) { run(step.tasks[i], step, i); return; }
        }
        run(step.tasks[0], step, 0);
        return;
      }
      if (t.closest('[data-cr-done]')) {
        var cur = currentStep();
        db.done[cur.id] = Date.now();
        cur.tasks.forEach(function (tt, k) { db.taskDone[taskKey(cur, k)] = 1; });
        var nx = nextUndoneStep(cur.id);
        if (nx) db.current = nx.id;
        save(); render();
        return;
      }
      if (t.closest('[data-cr-next]')) {
        var nx2 = nextUndoneStep(currentStep().id) || currentStep();
        db.current = nx2.id;
        save(); render();
        return;
      }
      if ((el = t.closest('[data-cr-step]'))) {
        db.current = el.getAttribute('data-cr-step');
        save(); render();
        return;
      }
      if (t.closest('[data-cr-reset]')) {
        if (confirm('Сбросить прогресс курса? Тренажёры, память и слабые места не тронем.')) {
          db = { done: {}, taskDone: {}, current: COURSE_STEPS[0].id };
          save(); render();
        }
      }
    });
  }

  function bindHome() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest) return;
      if (t.closest('[data-cr-home]')) {
        switchTab('tab24');
        var step = currentStep();
        for (var i = 0; i < step.tasks.length; i++) {
          if (!db.taskDone[taskKey(step, i)]) { run(step.tasks[i], step, i); return; }
        }
      }
    });
  }

  function init() {
    bindHome();
    rootEl = document.getElementById('courseRoot');
    if (!rootEl) return;
    bind();
    render();
  }

  window.Course = {
    render: render,
    go: function (id) { if (stepById(id)) { db.current = id; save(); render(); } },
    next: function () {
      var nx = nextUndoneStep(currentStep().id);
      if (nx) { db.current = nx.id; save(); render(); }
    },
    done: doneCount,
    total: function () { return COURSE_STEPS.length; },
    state: function () { return db; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
