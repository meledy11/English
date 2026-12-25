// ═══════════════════════════════════════════════════════════════════
// today-app.js — вкладка «🔥 Сегодня»: серия, цель, повторение, слабые места
// ───────────────────────────────────────────────────────────────────
// Три вещи в одном месте, потому что они про одно и то же —
// «что мне делать сегодня»:
//   1. стрик и дневная цель (данные пишет memory.js из всех тренажёров);
//   2. календарь активности за 5 недель;
//   3. очередь повторения по SRS + единый банк ошибок с тренировкой.
//
// Тренажёр повторения: карточка → показать → «Не знаю / Трудно / Знаю».
// «Трудно» оставляет карточку в том же боксе, «Не знаю» — в нулевой,
// «Знаю» — двигает на день дальше (1 · 3 · 7 · 16 · 35).
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var rootEl = null;
  var state = {
    view: 'home',        // home | train | done
    queue: [],           // карточки текущей тренировки
    idx: 0,
    revealed: false,
    dir: 'enru',         // enru | ruen
    source: 'due',       // due | mistakes
    session: { ok: 0, hard: 0, bad: 0, badItems: [] }
  };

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
  function say(text, label, cls) {
    return '<button type="button" class="td-say ' + (cls || '') + '" data-td-say="' + esc(text) + '" title="Прослушать">' + (label || '🔊') + '</button>';
  }
  function speak(text) {
    try {
      if (typeof speakText === 'function') speakText(text);
      else if (window.ENAudio && ENAudio.speak) ENAudio.speak(text);
    } catch (e) {}
  }
  function M() { return window.Memory || null; }
  function shuffle(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = r[i];
      r[i] = r[j]; r[j] = t;
    }
    return r;
  }
  var TYPE_LABEL = {
    word: 'слово', phrase: 'фраза', sentence: 'предложение',
    verb: 'глагол', prefix: 'приставка', suffix: 'суффикс',
    tense: 'спряжение', quiz: 'тест', table: 'таблица',
    cheats: 'шпаргалка', dictation: 'диктант', speech: 'произношение', course: 'курс', translate: 'перевод', other: 'карточка'
  };
  function typeLabel(t) { return TYPE_LABEL[t] || 'карточка'; }

  /* ── главный экран ─────────────────────────────────────────────── */
  function ringHtml(now, goal) {
    var pct = Math.max(0, Math.min(100, Math.round(now / goal * 100)));
    return '<div class="td-ring" style="--p:' + pct + '">' +
      '<b>' + now + '<i>/' + goal + '</i></b>' +
      '<span>цель дня</span>' +
      '</div>';
  }

  function calendarHtml() {
    var mem = M();
    var cells = mem.calendar(5);
    var wd = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    var html = '<div class="td-group-cap">Календарь — 5 недель</div>';
    html += '<div class="td-cal">';
    wd.forEach(function (d) { html += '<div class="td-cal-wd">' + d + '</div>'; });
    cells.forEach(function (c) {
      var title = c.day + ' · ' + (c.count ? c.count + ' ' + plural(c.count, 'ответ', 'ответа', 'ответов') : 'нет занятий');
      html += '<div class="td-cal-cell lvl-' + c.level + (c.isToday ? ' today' : '') + (c.isFuture ? ' future' : '') +
        '" title="' + esc(title) + '" aria-label="' + esc(title) + '">' +
        (c.count ? '<span>' + c.count + '</span>' : '') + '</div>';
    });
    html += '</div>';
    html += '<div class="td-cal-legend">меньше <i class="lvl-0"></i><i class="lvl-1"></i><i class="lvl-2"></i><i class="lvl-3"></i><i class="lvl-4"></i> больше</div>';
    return html;
  }

  function pad2(n) { n = parseInt(n, 10) || 0; return (n < 10 ? '0' : '') + n; }

  function reminderHtml() {
    var mem = M();
    var r = mem.reminder();
    var perm = mem.permission();
    var html = '<div class="td-group-cap">Напоминание</div><div class="td-rem">';
    html += '<button type="button" class="t-pill' + (r.on ? ' on' : '') + '" data-td-rem-toggle="1">' +
      (r.on ? '🔔 Включено' : '🔕 Выключено') + '</button>';
    html += '<div class="td-rem-hours">' + [17, 18, 19, 20, 21].map(function (h) {
      return '<button type="button" class="t-pill' + (r.hour === h && !r.min ? ' on' : '') + '" data-td-rem-hour="' + h + '">' + h + ':00</button>';
    }).join('') + '</div>';
    html += '<div class="td-rem-own">' +
      '<label class="td-rem-lbl">своё время <input type="time" id="tdRemTime" class="td-rem-time" value="' +
      pad2(r.hour) + ':' + pad2(r.min || 0) + '"></label>' +
      '<span class="td-rem-now">' + (r.on ? '🔔 стоит на ' : '🔕 выключено · время ') + pad2(r.hour) + ':' + pad2(r.min || 0) + '</span>' +
      '</div>';
    if (r.on) {
      html += '<div class="td-rem-note">' +
        (perm === 'granted'
          ? 'Напомним, если к ' + r.hour + ':00 цель дня ещё не закрыта (пока вкладка открыта).'
          : perm === 'denied'
            ? 'Браузер запретил уведомления — разреши их в настройках сайта.'
            : '<button type="button" class="t-pill ghost" data-td-rem-ask="1">Разрешить уведомления</button>') +
        ' <button type="button" class="t-pill ghost" data-td-rem-test="1">Проверить</button></div>';
    }
    html += '</div>';
    return html;
  }

  function dueBlockHtml() {
    var mem = M();
    var all = mem.allCards();
    var due = mem.due();
    var boxes = [0, 0, 0, 0, 0, 0];
    all.forEach(function (c) { boxes[Math.min(5, c.box || 0)] = (boxes[Math.min(5, c.box || 0)] || 0) + 1; });
    var html = '<div class="td-group-cap">Повторить сейчас · SRS</div>';
    html += '<div class="td-due">' +
      '<div class="td-due-num">' + due.length + '</div>' +
      '<div class="td-due-txt"><b>' + (due.length
        ? 'К повторению: ' + due.length
        : 'На сегодня всё повторено') + '</b>' +
        '<span>В памяти приложения: ' + all.length + ' ' + plural(all.length, 'карточка', 'карточки', 'карточек') + '</span>' +
      '</div>' +
      '</div>';
    if (all.length) {
      var boxDays = [0, 1, 3, 7, 16, 35];
      html += '<div class="td-boxes">' + boxes.map(function (n, i) {
        return '<span class="td-box' + (i === 0 && n ? ' hot' : '') + '" title="Бокс ' + i + ' — повтор через ' + boxDays[i] + ' дн.">' +
          '<b>' + n + '</b><i>' + boxDays[i] + 'д</i></span>';
      }).join('') + '</div>';
    }
    if (due.length) {
      var opts = due.length <= 10 ? [due.length] : [10, 20, 50, 0];
      html += '<div class="td-pills">' + opts.map(function (n) {
        return '<button type="button" class="t-pill' + (opts.length === 1 ? ' on' : '') + '" data-td-start-due="' + n + '">▶ Повторить ' +
          (n === 0 ? 'все' : n) + '</button>';
      }).join('') + '</div>';
    } else {
      html += '<div class="td-note">Сделай любую тренировку — карточки появятся здесь и будут возвращаться через 1 · 3 · 7 · 16 · 35 дней.</div>';
    }
    html += '<div class="td-pills"><button type="button" class="t-pill ghost" data-td-mywords="1">📚 Мои слова — посмотреть, изменить, удалить</button></div>';
    return html;
  }

  function mistakesHtml() {
    var mem = M();
    var list = mem.mistakes();
    var html = '<div class="td-group-cap">🎯 Мои слабые места — банк ошибок</div>';
    if (!list.length) {
      html += '<div class="td-allgood">Пока пусто: ошибок нет. Как только любой тренажёр (таблицы, шпаргалки, тест, спряжение, диктант) отметит промах — карточка появится здесь.</div>';
      return html;
    }
    var shown = list.slice(0, 40);
    var missOpts = list.length <= 10 ? [list.length] : [10, 20, 0];
    html += '<div class="td-miss-tools"><div class="td-pills">' +
      missOpts.map(function (n) {
        return '<button type="button" class="t-pill' + (missOpts.length === 1 ? ' on' : '') + '" data-td-start-miss="' + n + '">▶ Тренировать ' +
          (n === 0 ? 'все ' + list.length : n) + '</button>';
      }).join('') +
      '</div><button type="button" class="t-pill ghost" data-td-clear-miss="1">Очистить</button></div>';
    html += '<div class="td-misses">';
    shown.forEach(function (m) {
      html += '<div class="td-miss">' +
        '<span class="td-miss-count" title="Сколько раз ошибался">×' + m.count + '</span>' +
        '<div class="td-miss-en">' + esc(m.en) + '</div>' +
        (m.ru ? '<div class="td-miss-ru ru">' + esc(m.ru) + '</div>' : '') +
        '<div class="td-miss-foot"><span class="td-miss-type">' + esc(typeLabel(m.type)) + '</span>' +
          say(m.en) + '</div>' +
        '</div>';
    });
    html += '</div>';
    if (list.length > shown.length) {
      html += '<div class="td-note">Показаны первые ' + shown.length + ' из ' + list.length + '.</div>';
    }
    return html;
  }

  function homeHtml() {
    var mem = M();
    if (!mem) return '<div class="td-note">Модуль памяти не загрузился — проверьте memory.js.</div>';
    var streak = mem.streak();
    var best = mem.bestStreak();
    var now = mem.todayCount();
    var goal = mem.goal();

    var html = '<div class="td-hero">' +
      '<div class="td-flame"><b>' + streak + '</b><span>' + plural(streak, 'день', 'дня', 'дней') + '</span></div>' +
      '<div class="td-hero-txt">' +
        '<h2>' + (streak === 0 ? 'Начни серию сегодня' : 'Серия ' + streak + ' ' + plural(streak, 'день', 'дня', 'дней') + ' 🔥') + '</h2>' +
        '<p>' + (now >= goal
          ? 'Цель дня закрыта — ' + now + ' из ' + goal + '. Загляни в «Слабые места», чтобы закрепить.'
          : 'Осталось ' + (goal - now) + ' ' + plural(goal - now, 'ответ', 'ответа', 'ответов') + ' до цели дня.') +
          ' Лучшая серия: ' + best + ' · активных дней: ' + mem.activeDays() + '.</p>' +
      '</div>' +
      ringHtml(now, goal) +
      '</div>';

    html += '<div class="td-group"><div class="td-group-cap">Дневная цель</div><div class="td-pills">' +
      [10, 20, 30, 50].map(function (n) {
        return '<button type="button" class="t-pill' + (goal === n ? ' on' : '') + '" data-td-goal="' + n + '">' + n + '</button>';
      }).join('') + '</div></div>';

    html += calendarHtml();
    html += '<div class="td-group">' + reminderHtml() + '</div>';
    html += '<div class="td-group">' + dueBlockHtml() + '</div>';
    html += '<div class="td-group">' + mistakesHtml() + '</div>';
    return html;
  }

  /* ── тренажёр ──────────────────────────────────────────────────── */
  function current() { return state.queue[state.idx]; }

  function trainHtml() {
    var it = current();
    if (!it) return '';
    var total = state.queue.length;
    var front = state.dir === 'enru' ? it.en : (it.ru || it.en);
    var back = state.dir === 'enru' ? (it.ru || it.note || '—') : it.en;
    var pct = Math.round(state.idx / total * 100);

    var html = '<div class="td-bar"><div class="td-bar-fill" style="width:' + pct + '%"></div></div>';
    html += '<div class="td-topline">' +
      '<button type="button" class="td-back" data-td-quit="1">← Выйти</button>' +
      '<span class="td-progress">' + (state.idx + 1) + ' / ' + total + '</span>' +
      '<span class="td-bank-tag">' + (state.source === 'due' ? '🔁 Повторение' : '🎯 Слабые места') + '</span>' +
      '</div>';

    html += '<div class="td-card">' +
      '<div class="td-dir">' +
        '<button type="button" class="t-pill' + (state.dir === 'enru' ? ' on' : '') + '" data-td-dir="enru">EN → RU</button>' +
        '<button type="button" class="t-pill' + (state.dir === 'ruen' ? ' on' : '') + '" data-td-dir="ruen">RU → EN</button>' +
      '</div>' +
      '<div class="td-front' + (state.dir === 'ruen' ? ' ru' : '') + '">' + esc(front) + '</div>' +
      '<div class="td-front-btns">' +
        say(it.en) +
        '<span class="td-type">' + esc(typeLabel(it.type)) + '</span>' +
        (it.note ? '<span class="td-note-inline">' + esc(it.note) + '</span>' : '') +
      '</div>';

    if (!state.revealed) {
      html += '<button type="button" class="td-primary" data-td-reveal="1">Показать ответ</button>';
    } else {
      html += '<div class="td-back-side">' +
        '<div class="td-back-label">Ответ</div>' +
        '<div class="td-back-text' + (state.dir === 'enru' ? ' ru' : '') + '">' + esc(back) + '</div>' +
        (state.dir === 'enru' && it.note ? '<div class="td-back-note">' + esc(it.note) + '</div>' : '') +
      '</div>';
      html += '<div class="td-grades">' +
        '<button type="button" class="td-grade bad" data-td-grade="bad">Не знаю</button>' +
        '<button type="button" class="td-grade hard" data-td-grade="hard">Трудно</button>' +
        '<button type="button" class="td-grade ok" data-td-grade="ok">Знаю</button>' +
      '</div>';
    }
    html += '</div>';
    html += '<div class="td-sessionline">' +
      '✅ ' + state.session.ok + ' · 🤔 ' + state.session.hard + ' · ❌ ' + state.session.bad +
      '</div>';
    return html;
  }

  function doneHtml() {
    var s = state.session;
    var total = state.queue.length;
    var html = '<div class="td-final">' +
      '<div class="td-final-emoji">' + (s.bad === 0 ? '🏆' : s.bad <= total / 3 ? '👍' : '💪') + '</div>' +
      '<div><h2>' + (s.bad === 0 ? 'Все карточки вспомнил!' : 'Готово: ' + (total - s.bad) + ' из ' + total) + '</h2>' +
      '<p>✅ знаю: <b>' + s.ok + '</b> · 🤔 трудно: <b>' + s.hard + '</b> · ❌ не знаю: <b>' + s.bad + '</b></p>' +
      '<p class="td-note">Карточки, которые ты знал, вернутся через 3–35 дней. Ошибки — уже завтра и в «Слабых местах».</p></div>' +
      '</div>';
    if (s.badItems.length) {
      html += '<div class="td-misses">';
      s.badItems.forEach(function (it) {
        html += '<div class="td-miss">' +
          '<div class="td-miss-en">' + esc(it.en) + '</div>' +
          (it.ru ? '<div class="td-miss-ru ru">' + esc(it.ru) + '</div>' : '') +
          '<div class="td-miss-foot"><span class="td-miss-type">' + esc(typeLabel(it.type)) + '</span>' + say(it.en) + '</div>' +
          '</div>';
      });
      html += '</div>';
    }
    html += '<div class="td-actions">' +
      (s.badItems.length ? '<button type="button" class="td-primary" data-td-retry="1">Повторить ошибки (' + s.badItems.length + ')</button>' : '') +
      '<button type="button" class="td-ghost" data-td-home="1">На главную вкладки</button>' +
      '</div>';
    return html;
  }

  /* ── рендер ────────────────────────────────────────────────────── */
  function render() {
    if (!rootEl) rootEl = document.getElementById('todayRoot');
    if (!rootEl) return;
    if (state.view === 'train') rootEl.innerHTML = trainHtml();
    else if (state.view === 'done') rootEl.innerHTML = doneHtml();
    else rootEl.innerHTML = homeHtml();
    renderHomeStrip();
  }

  function renderHomeStrip() {
    var box = document.getElementById('homeStreakStrip');
    if (!box || !M()) return;
    var mem = M();
    var streak = mem.streak(), now = mem.todayCount(), goal = mem.goal();
    var due = mem.dueCount(), miss = mem.mistakeCount();
    box.innerHTML = '<div class="hs-strip">' +
      '<div class="hs-item"><b>🔥 ' + streak + '</b><span>' + plural(streak, 'день', 'дня', 'дней') + ' подряд</span></div>' +
      '<div class="hs-item"><b>' + now + '/' + goal + '</b><span>цель дня</span></div>' +
      '<div class="hs-item"><b>' + due + '</b><span>на повторение</span></div>' +
      '<div class="hs-item"><b>' + miss + '</b><span>слабых мест</span></div>' +
      '<button type="button" class="hs-go" data-goto="tab23">Открыть →</button>' +
      '</div>';
  }

  /* ── старт тренировки ──────────────────────────────────────────── */
  function startDue(n) {
    var mem = M();
    var list = mem.due(n || 0);
    if (!list.length) return;
    state.queue = (n ? list.slice(0, n) : list).map(function (c) {
      return { id: c.id, en: c.en, ru: c.ru, note: c.note, type: c.type };
    });
    state.idx = 0; state.revealed = false; state.source = 'due';
    state.session = { ok: 0, hard: 0, bad: 0, badItems: [] };
    state.view = 'train';
    render();
  }
  function startMistakes(n) {
    var mem = M();
    var list = mem.mistakes();
    if (!list.length) return;
    var picked = shuffle(n ? list.slice(0, n) : list);
    state.queue = picked.map(function (m) {
      return { id: m.id, en: m.en, ru: m.ru, note: m.note, type: m.type };
    });
    state.idx = 0; state.revealed = false; state.source = 'mistakes';
    state.session = { ok: 0, hard: 0, bad: 0, badItems: [] };
    state.view = 'train';
    render();
  }

  function grade(g) {
    var it = current();
    if (!it) return;
    var mem = M();
    try { mem.record({ id: it.id, en: it.en, ru: it.ru, note: it.note, type: it.type }, g); } catch (e) {}
    if (g === 'ok') state.session.ok++;
    else if (g === 'hard') state.session.hard++;
    else { state.session.bad++; state.session.badItems.push(it); }
    state.idx++;
    state.revealed = false;
    if (state.idx >= state.queue.length) { state.view = 'done'; render(); return; }
    render();
  }

  /* ── события ───────────────────────────────────────────────────── */
  function bind() {
    rootEl.addEventListener('change', function (e) {
      var inp = e.target && e.target.id === 'tdRemTime' ? e.target : null;
      if (!inp) return;
      var parts = String(inp.value || '').split(':');
      var h = parseInt(parts[0], 10), m = parseInt(parts[1], 10);
      if (isNaN(h)) return;
      M().setReminder({ hour: h, min: isNaN(m) ? 0 : m });
      render();
    });
    rootEl.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest) return;
      var el;
      if ((el = t.closest('[data-td-say]'))) { speak(el.getAttribute('data-td-say')); return; }
      if ((el = t.closest('[data-td-goal]'))) { M().setGoal(parseInt(el.getAttribute('data-td-goal'), 10)); render(); return; }
      if (t.closest('[data-td-rem-toggle]')) {
        var r = M().reminder();
        M().setReminder({ on: !r.on });
        if (!r.on && M().permission() === 'default') M().requestPermission().then(function () { render(); });
        render();
        return;
      }
      if ((el = t.closest('[data-td-rem-hour]'))) { M().setReminder({ hour: parseInt(el.getAttribute('data-td-rem-hour'), 10), min: 0 }); render(); return; }
      if (t.closest('[data-td-rem-ask]')) { M().requestPermission().then(function () { render(); }); return; }
      if (t.closest('[data-td-rem-test]')) {
        var ok = M().notifyNow();
        if (!ok) alert('Уведомление не отправлено: разреши уведомления для сайта в настройках браузера.');
        return;
      }
      if ((el = t.closest('[data-td-start-due]'))) { startDue(parseInt(el.getAttribute('data-td-start-due'), 10) || 0); return; }
      if (t.closest('[data-td-mywords]')) {
        try { if (window.switchTab) switchTab('tab19'); } catch (err) {}
        setTimeout(function () { try { if (window.Cheats && Cheats.openMyWords) Cheats.openMyWords(); } catch (err2) {} }, 150);
        return;
      }
      if ((el = t.closest('[data-td-start-miss]'))) { startMistakes(parseInt(el.getAttribute('data-td-start-miss'), 10) || 0); return; }
      if (t.closest('[data-td-clear-miss]')) {
        if (confirm('Очистить банк ошибок? Карточки останутся в повторении.')) { M().clearMistakes(); render(); }
        return;
      }
      if (t.closest('[data-td-reveal]')) { state.revealed = true; render(); return; }
      if ((el = t.closest('[data-td-grade]'))) { grade(el.getAttribute('data-td-grade')); return; }
      if ((el = t.closest('[data-td-dir]'))) { state.dir = el.getAttribute('data-td-dir'); render(); return; }
      if (t.closest('[data-td-quit]')) { state.view = 'home'; render(); return; }
      if (t.closest('[data-td-home]')) { state.view = 'home'; render(); return; }
      if (t.closest('[data-td-retry]')) {
        var bad = state.session.badItems.slice();
        if (!bad.length) return;
        state.queue = bad;
        state.idx = 0; state.revealed = false;
        state.session = { ok: 0, hard: 0, bad: 0, badItems: [] };
        state.view = 'train';
        render();
        return;
      }
    });

    document.addEventListener('keydown', function (e) {
      var tab = document.getElementById('tab23');
      if (!tab || !tab.classList.contains('active') || state.view !== 'train') return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (!state.revealed) { state.revealed = true; render(); }
        else {
          var map = { '1': 'bad', '2': 'hard', '3': 'ok' };
          grade(map[e.key] || 'ok');
        }
      } else if (e.key === '1' || e.key === '2' || e.key === '3') {
        if (state.revealed) grade({ '1': 'bad', '2': 'hard', '3': 'ok' }[e.key]);
      }
    });
  }

  function init() {
    rootEl = document.getElementById('todayRoot');
    if (!rootEl) return;
    bind();
    render();
    if (M()) M().on(function () {
      renderHomeStrip();
      // если открыт главный экран вкладки — обновляем и его (например, после ответа в другом тренажёре)
      if (state.view === 'home') render();
    });
  }

  if (window.Nav) {
    Nav.register('todayRoot', {
      get: function () { return state.view !== 'home' ? state.view : null; },
      back: function () { state.view = 'home'; render(); },
      forward: function () { render(); }
    });
  }

  window.Today = {
    render: render,
    startDue: startDue,
    startMistakes: startMistakes,
    home: function () { state.view = 'home'; render(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
