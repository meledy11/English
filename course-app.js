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
  // входной тест живёт в этой же вкладке: plan | test | testResult
  var quiz = { on: false, idx: 0, answers: [], picked: -1 };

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
  function firstUndone() {
    for (var i = 0; i < COURSE_STEPS.length; i++) {
      if (!stepDone(COURSE_STEPS[i])) return COURSE_STEPS[i];
    }
    return COURSE_STEPS[COURSE_STEPS.length - 1];
  }
  function currentStep() {
    var s = stepById(db.current);
    if (s && (db.pinned || !stepDone(s))) return s;
    var next = firstUndone();
    if (next && db.current !== next.id) { db.current = next.id; save(); }
    return next;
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
        case 'translate':
          switchTab('tab26');
          if (window.Prod && Prod.preset) Prod.preset(task.preset || {});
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

  /* ── входной тест (placement) ──────────────────────────────────── */
  function qList() {
    return (typeof PLACEMENT !== 'undefined' && PLACEMENT) ? PLACEMENT : [];
  }
  function startTest() {
    quiz = { on: true, idx: 0, answers: [], picked: -1 };
    render();
  }
  function testScore() {
    var qs = qList(), byLevel = {}, score = 0;
    qs.forEach(function (q, i) {
      var ok = quiz.answers[i] === q.a;
      if (ok) score++;
      byLevel[q.level] = byLevel[q.level] || { ok: 0, total: 0 };
      byLevel[q.level].total++;
      if (ok) byLevel[q.level].ok++;
    });
    var level = 'A1';
    if ((byLevel.A1 ? byLevel.A1.ok : 0) >= 3) level = 'A2';
    if (level === 'A2' && (byLevel.A2 ? byLevel.A2.ok : 0) >= 3) level = 'B1';
    if (level === 'B1' && (byLevel.B1 ? byLevel.B1.ok : 0) >= 3) level = 'B2';
    return { score: score, total: qs.length, byLevel: byLevel, level: level };
  }

  function testHtml() {
    var qs = qList();
    var q = qs[quiz.idx];
    if (!q) return '';
    var pct = Math.round(quiz.idx / qs.length * 100);
    var answered = quiz.picked > -1;
    var html = '<div class="cr-bar"><div class="cr-bar-fill" style="width:' + pct + '%"></div></div>';
    html += '<div class="cr-test-top">' +
      '<span class="cr-test-cap">🎓 Входной тест · ' + (quiz.idx + 1) + ' / ' + qs.length + '</span>' +
      '<button type="button" class="cr-ghost cr-test-quit" data-cr-t-quit="1">Выйти</button>' +
      '</div>';
    html += '<div class="cr-card cr-test-card">' +
      '<div class="cr-test-lvl">' + q.level + '</div>' +
      '<div class="cr-test-q">' + esc(q.q) + '</div>' +
      '<div class="cr-test-opts">';
    q.opts.forEach(function (o, i) {
      var cls = 'cr-opt';
      if (answered) {
        if (i === q.a) cls += ' is-ok';
        else if (i === quiz.picked) cls += ' is-bad';
      }
      html += '<button type="button" class="' + cls + '" data-cr-t-pick="' + i + '">' + esc(o) + '</button>';
    });
    html += '</div>';
    if (answered) {
      html += '<div class="cr-test-why ' + (quiz.picked === q.a ? 'ok' : 'bad') + '">' +
        (quiz.picked === q.a ? '✅ Верно. ' : '❌ Правильно: «' + esc(q.opts[q.a]) + '». ') + esc(q.why) + '</div>' +
        '<div class="cr-card-actions"><button type="button" class="cr-primary" data-cr-t-next="1">' +
        (quiz.idx + 1 >= qs.length ? 'Показать результат →' : 'Дальше →') + '</button></div>';
    }
    html += '</div>';
    return html;
  }

  function testResultHtml() {
    var r = testScore();
    var st = (typeof PLACEMENT_START !== 'undefined' && PLACEMENT_START[r.level]) || null;
    var step = st ? stepById(st.step) : null;
    var pct = Math.round(r.score / r.total * 100);
    var html = '<div class="cr-result">' +
      '<div class="cr-ring cr-ring-lg" style="--p:' + pct + '"><b>' + r.level + '</b><span>уровень</span></div>' +
      '<div class="cr-result-txt">' +
        '<h2>Правильно ' + r.score + ' из ' + r.total + ' (' + pct + '%)</h2>' +
        '<p>' + (st ? esc(st.text) : '') + '</p>' +
        (step ? '<p class="cr-result-rec">Рекомендованный старт: <b>шаг ' + (stepIndex(step.id) + 1) + ' — ' + esc(step.title) + '</b></p>' : '') +
      '</div>' +
    '</div>';
    html += '<div class="cr-levelbars">';
    ['A1', 'A2', 'B1', 'B2'].forEach(function (lv) {
      var b = r.byLevel[lv] || { ok: 0, total: 0 };
      var w = b.total ? Math.round(b.ok / b.total * 100) : 0;
      html += '<div class="cr-levelbar"><span class="cr-lv">' + lv + '</span>' +
        '<span class="cr-lv-bar"><i style="width:' + w + '%"></i></span>' +
        '<span class="cr-lv-num">' + b.ok + '/' + b.total + '</span></div>';
    });
    html += '</div>';
    html += '<div class="cr-card-actions">' +
      (step ? '<button type="button" class="cr-primary" data-cr-t-apply="' + step.id + '|' + r.level + '|' + r.score + '">▶ Начать с шага ' + (stepIndex(step.id) + 1) + '</button>' : '') +
      '<button type="button" class="cr-ghost" data-cr-t-restart="1">Пройти заново</button>' +
      '<button type="button" class="cr-ghost" data-cr-t-quit="1">К плану</button>' +
    '</div>';
    html += '<div class="cr-note" style="margin-top:10px">Тест ничего не блокирует: шаги можно проходить в любом порядке, а прогресс курса останется прежним.</div>';
    return html;
  }

  function testBannerHtml() {
    if (quiz.on) return '';
    var has = db.level;
    return '<div class="cr-testbanner">' +
      '<div class="cr-testbanner-txt"><b>🎓 Не знаешь, с чего начать?</b>' +
      '<span>' + (has
        ? 'Уровень по тесту: <b>' + esc(db.level) + '</b>' + (db.placement ? ' · ' + db.placement.score + ' из ' + (qList().length || 16) + ' верно' : '')
        : 'Входной тест: 16 вопросов, ~4 минуты — поставит курс на нужный шаг.') +
      '</span></div>' +
      '<button type="button" class="cr-ghost" data-cr-t-start="1">' + (has ? 'Пройти заново' : 'Пройти тест') + '</button>' +
      '</div>';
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
    var step = firstUndone();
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
    if (quiz.on) {
      rootEl.innerHTML = quiz.idx >= qList().length ? testResultHtml() : testHtml();
      return;
    }
    var step = currentStep();
    var html = heroHtml(step) + testBannerHtml() + stepCardHtml(step) + mapHtml();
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
      // входной тест
      if (t.closest('[data-cr-t-start]')) { startTest(); return; }
      if (t.closest('[data-cr-t-quit]')) { quiz.on = false; render(); return; }
      if (t.closest('[data-cr-t-restart]')) { startTest(); return; }
      if ((el = t.closest('[data-cr-t-pick]'))) {
        if (quiz.picked > -1) return;
        quiz.picked = parseInt(el.getAttribute('data-cr-t-pick'), 10);
        quiz.answers[quiz.idx] = quiz.picked;
        render();
        return;
      }
      if (t.closest('[data-cr-t-next]')) {
        quiz.idx++;
        quiz.picked = -1;
        render();
        return;
      }
      if ((el = t.closest('[data-cr-t-apply]'))) {
        var parts = el.getAttribute('data-cr-t-apply').split('|');
        db.current = parts[0];
        db.level = parts[1];
        db.placement = { score: parseInt(parts[2], 10), at: Date.now() };
        quiz.on = false;
        save(); render();
        return;
      }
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
        db.pinned = false;
        var nx = nextUndoneStep(cur.id);
        if (nx) db.current = nx.id;
        save(); render();
        return;
      }
      if (t.closest('[data-cr-next]')) {
        var nx2 = nextUndoneStep(currentStep().id) || currentStep();
        db.current = nx2.id;
        db.pinned = false;
        save(); render();
        return;
      }
      if ((el = t.closest('[data-cr-step]'))) {
        db.current = el.getAttribute('data-cr-step');
        db.pinned = true;
        save(); render();
        return;
      }
      if (t.closest('[data-cr-reset]')) {
        if (confirm('Сбросить прогресс курса? Тренажёры, память и слабые места не тронем.')) {
          db = { done: {}, taskDone: {}, current: COURSE_STEPS[0].id, level: null, placement: null };
          quiz.on = false;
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
        var step = firstUndone();
        db.current = step.id;
        db.pinned = false;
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
    go: function (id) { if (stepById(id)) { db.current = id; db.pinned = true; save(); render(); } },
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
