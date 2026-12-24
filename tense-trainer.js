// ═══════════════════════════════════════════════════════════════════
// tense-trainer.js — тренировка спряжения всех 12 времён ⏳
// ───────────────────────────────────────────────────────────────────
// Глаголы: правильные (подборка частых с правилами -ed/-ing/-s) и
// неправильные (все 136 из verbs.js с готовыми V2/V3, включая be).
// Вопрос: местоимение + глагол + время → выбрать правильную форму.
// Дистракторы: формы того же глагола в других временах и типичные
// ошибки (have/has, was/were, V2 вместо V3, потерянная -s).
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var TENSES_META = [
    { key: 'presentSimple', name: 'Present Simple', ru: 'настоящее простое', formula: 'V1 (+s для he/she/it)' },
    { key: 'presentContinuous', name: 'Present Continuous', ru: 'настоящее длительное', formula: 'am/is/are + Ving' },
    { key: 'presentPerfect', name: 'Present Perfect', ru: 'настоящее совершённое', formula: 'have/has + V3' },
    { key: 'presentPerfectContinuous', name: 'Present Perfect Continuous', ru: 'настоящее совершённое длительное', formula: 'have/has been + Ving' },
    { key: 'pastSimple', name: 'Past Simple', ru: 'прошедшее простое', formula: 'V2' },
    { key: 'pastContinuous', name: 'Past Continuous', ru: 'прошедшее длительное', formula: 'was/were + Ving' },
    { key: 'pastPerfect', name: 'Past Perfect', ru: 'прошедшее совершённое', formula: 'had + V3' },
    { key: 'pastPerfectContinuous', name: 'Past Perfect Continuous', ru: 'прошедшее совершённое длительное', formula: 'had been + Ving' },
    { key: 'futureSimple', name: 'Future Simple', ru: 'будущее простое', formula: 'will + V1' },
    { key: 'futureContinuous', name: 'Future Continuous', ru: 'будущее длительное', formula: 'will be + Ving' },
    { key: 'futurePerfect', name: 'Future Perfect', ru: 'будущее совершённое', formula: 'will have + V3' },
    { key: 'futurePerfectContinuous', name: 'Future Perfect Continuous', ru: 'будущее совершённое длительное', formula: 'will have been + Ving' }
  ];

  var PRONOUNS = [
    { text: 'I', cat: '1s' }, { text: 'you', cat: '2' },
    { text: 'he', cat: '3s' }, { text: 'she', cat: '3s' }, { text: 'it', cat: '3s' },
    { text: 'we', cat: '1pl' }, { text: 'they', cat: '3pl' }
  ];

  var REGULAR_BASE = [
    'work', 'play', 'watch', 'listen', 'like', 'love', 'live', 'cook', 'clean', 'wash',
    'study', 'try', 'cry', 'stop', 'plan', 'drop', 'open', 'close', 'dance', 'use',
    'help', 'want', 'need', 'call', 'ask', 'answer', 'look', 'talk', 'walk', 'jump',
    'smile', 'laugh', 'wait', 'stay', 'rain', 'snow', 'arrive', 'visit', 'enjoy', 'finish',
    'start', 'end', 'change', 'move', 'learn', 'happen', 'believe', 'remember', 'smell', 'hope',
    'wish', 'like', 'invite', 'prepare', 'collect', 'describe', 'explain', 'face', 'notice', 'decide'
  ].filter(function (w) { return /^[a-z]+$/.test(w); });

  function vowelGroups(w) {
    var m = String(w).replace(/e$/, '').match(/[aeiouy]+/g);
    return m ? m.length : 0;
  }
  function shouldDouble(v) {
    if (/[wxy]$/.test(v)) return false;
    if (vowelGroups(v) !== 1) return false;
    return /[bcdfghjklmnpqrstvwxz][aeiou][bcdfghjklmnpqrstvwxz]$/.test(v);
  }
  function ingForm(v) {
    if (/ie$/.test(v)) return v.slice(0, -2) + 'ying';
    if (/[^aeiou]e$/.test(v) && !/ee$/.test(v)) return v.slice(0, -1) + 'ing';
    if (shouldDouble(v)) return v + v.charAt(v.length - 1) + 'ing';
    return v + 'ing';
  }
  function pastRegular(v) {
    if (/e$/.test(v)) return v + 'd';
    if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ied';
    if (shouldDouble(v)) return v + v.charAt(v.length - 1) + 'ed';
    return v + 'ed';
  }
  function sForm(v) {
    if (/(s|x|z|ch|sh|o)$/.test(v)) return v + 'es';
    if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
    return v + 's';
  }

  function dictTransMap() {
    var map = {};
    try {
      if (typeof dictionary !== 'undefined' && dictionary) {
        dictionary.forEach(function (w) { map[String(w.eng).toLowerCase()] = w.ru; });
      }
    } catch (e) {}
    return map;
  }

  function irregularPool() {
    if (typeof verbs === 'undefined' || !verbs) return [];
    return verbs.map(function (v) {
      return { v1: v.v1, v2: v.v2, v3: v.v3, trans: v.trans || '', emoji: v.emoji || '', kind: 'irregular' };
    });
  }
  function regularPool() {
    var tr = dictTransMap();
    return REGULAR_BASE.map(function (v1) {
      var p = pastRegular(v1);
      return { v1: v1, v2: p, v3: p, trans: tr[v1] || '', emoji: '', kind: 'regular' };
    });
  }

  function hasAux(cat) { return cat === '3s' ? 'has' : 'have'; }
  function beAux(cat) { return cat === '1s' ? 'am' : (cat === '3s' ? 'is' : 'are'); }
  function wasAux(cat) { return (cat === '2' || cat === '1pl' || cat === '3pl') ? 'were' : 'was'; }
  function pastSimpleOf(verb, cat) {
    var v2 = String(verb.v2 || '');
    if (v2.indexOf('/') !== -1) {
      var parts = v2.split('/').map(function (s) { return s.trim(); });
      if (parts[0] === 'was') return wasAux(cat);
      return parts[0];
    }
    return v2;
  }

  function formFor(verb, tenseKey, pronoun) {
    var cat = pronoun.cat;
    var v1 = verb.v1;
    if (v1 === 'be') {
      switch (tenseKey) {
        case 'presentSimple': return beAux(cat);
        case 'presentContinuous': return beAux(cat) + ' being';
        case 'presentPerfect': return hasAux(cat) + ' been';
        case 'presentPerfectContinuous': return hasAux(cat) + ' been being';
        case 'pastSimple': return wasAux(cat);
        case 'pastContinuous': return wasAux(cat) + ' being';
        case 'pastPerfect': return 'had been';
        case 'pastPerfectContinuous': return 'had been being';
        case 'futureSimple': return 'will be';
        case 'futureContinuous': return 'will be being';
        case 'futurePerfect': return 'will have been';
        case 'futurePerfectContinuous': return 'will have been being';
      }
    }
    var ing = ingForm(v1);
    var v3 = String(verb.v3 || '').split('/')[0].trim();
    switch (tenseKey) {
      case 'presentSimple': return cat === '3s' ? sForm(v1) : v1;
      case 'presentContinuous': return beAux(cat) + ' ' + ing;
      case 'presentPerfect': return hasAux(cat) + ' ' + v3;
      case 'presentPerfectContinuous': return hasAux(cat) + ' been ' + ing;
      case 'pastSimple': return pastSimpleOf(verb, cat);
      case 'pastContinuous': return wasAux(cat) + ' ' + ing;
      case 'pastPerfect': return 'had ' + v3;
      case 'pastPerfectContinuous': return 'had been ' + ing;
      case 'futureSimple': return 'will ' + v1;
      case 'futureContinuous': return 'will be ' + ing;
      case 'futurePerfect': return 'will have ' + v3;
      case 'futurePerfectContinuous': return 'will have been ' + ing;
    }
    return v1;
  }

  function shuffle(a) {
    var arr = a.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function rnd(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function distractorsFor(verb, pronoun, tenseKey, correct) {
    var set = {};
    var out = [];
    function add(x) {
      x = String(x || '').trim();
      if (!x) return;
      var low = x.toLowerCase();
      if (low === correct.toLowerCase() || set[low]) return;
      set[low] = true; out.push(x);
    }
    // Типичные ошибки: перепутанный вспомогательный глагол
    add(correct.replace(/\bhas\b/, 'have').replace(/\bhave\b/, 'has'));
    add(correct.replace(/\bwas\b/, 'were').replace(/\bwere\b/, 'was'));
    add(correct.replace(/\bis\b/, 'are').replace(/\bare\b/, 'is'));
    // Формы в других временах (тот же глагол и местоимение)
    var others = shuffle(TENSES_META.filter(function (t) { return t.key !== tenseKey; }));
    others.slice(0, 6).forEach(function (t) { add(formFor(verb, t.key, pronoun)); });
    // Голые формы и потерянная -s
    add(verb.v1);
    add(String(verb.v2 || '').split('/')[0]);
    add(String(verb.v3 || '').split('/')[0]);
    add(ingForm(verb.v1));
    add(sForm(verb.v1));
    if (/\bs\b/.test(correct)) add(correct.replace(/s\b/, ''));
    return shuffle(out).slice(0, 3);
  }

  // ── Состояние сессии ──────────────────────────────────────────────
  var questions = [];
  var idx = 0;
  var answeredCurrent = false;
  var chosenCurrent = null;
  var sessionCorrect = 0;
  var sessionAnswered = 0;
  var sessionSkipped = 0;
  var sessionMistakes = [];
  var overall = { answered: 0, correct: 0, byTense: {} };
  try { overall = Object.assign(overall, JSON.parse(localStorage.getItem('enTenseTrainerStats:v1') || '{}')); } catch (e) {}
  if (!overall.byTense || typeof overall.byTense !== 'object') overall.byTense = {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function selectedTenses() {
    var scopeEl = document.getElementById('ttScope');
    var scope = scopeEl ? scopeEl.value : 'all';
    if (scope === 'present') return TENSES_META.slice(0, 4);
    if (scope === 'past') return TENSES_META.slice(4, 8);
    if (scope === 'future') return TENSES_META.slice(8, 12);
    if (scope === 'specific') {
      var sel = document.getElementById('ttTenseSpecific');
      var found = TENSES_META.filter(function (t) { return t.key === (sel ? sel.value : ''); });
      return found.length ? found : TENSES_META.slice(0, 1);
    }
    return TENSES_META;
  }

  function buildQuestions() {
    var typeEl = document.getElementById('ttVerbType');
    var type = typeEl ? typeEl.value : 'mixed';
    var pool = type === 'regular' ? regularPool() : (type === 'irregular' ? irregularPool() : regularPool().concat(irregularPool()));
    if (!pool.length) pool = irregularPool();
    var tenses = selectedTenses();
    var countEl = document.getElementById('ttCount');
    var count = parseInt(countEl ? countEl.value : '10', 10) || 10;
    var seen = {};
    var out = [];
    var guard = 0;
    while (out.length < count && guard < count * 40) {
      guard++;
      var verb = rnd(pool);
      var tense = rnd(tenses);
      var pronoun = rnd(PRONOUNS);
      var combo = verb.v1 + '|' + tense.key + '|' + pronoun.text;
      if (seen[combo]) continue;
      seen[combo] = true;
      var correct = formFor(verb, tense.key, pronoun);
      var wrongs = distractorsFor(verb, pronoun, tense.key, correct);
      if (wrongs.length < 2) continue;
      out.push({
        verb: verb, tenseKey: tense.key, tenseName: tense.name, tenseRu: tense.ru, formula: tense.formula,
        pronoun: pronoun, correct: correct, options: shuffle([correct].concat(wrongs))
      });
    }
    questions = out;
    idx = 0;
    answeredCurrent = false;
    chosenCurrent = null;
    sessionCorrect = 0;
    sessionAnswered = 0;
    sessionSkipped = 0;
    sessionMistakes = [];
  }

  function matrixHtml() {
    var bt = overall.byTense || {};
    var rows = TENSES_META.map(function (t) {
      var s = bt[t.key] || { ok: 0, bad: 0 };
      var total = (s.ok || 0) + (s.bad || 0);
      var pct = total ? Math.round((s.ok || 0) / total * 100) : -1;
      return { t: t, ok: s.ok || 0, bad: s.bad || 0, total: total, pct: pct };
    });
    var strong = rows.filter(function (r) { return r.total >= 3 && r.pct >= 80; }).length;
    var weak = rows.filter(function (r) { return r.total >= 3 && r.pct < 60; }).sort(function (a, b) { return a.pct - b.pct; });
    var untouched = rows.filter(function (r) { return !r.total; }).length;
    var h = '<div class="tt-matrix-wrap"><div class="tt-matrix-title">📊 Матрица «время × уверенность»</div>';
    h += '<div class="tt-matrix-sub">Считается по тренажёру «Спряжение». Сильные: <b>' + strong + '</b>' +
      (weak.length ? ' · проваливается: <b>' + weak.slice(0, 3).map(function (r) { return r.t.name; }).join(', ') + '</b>' : ' · провалов нет') +
      (untouched ? ' · ещё не трогали: <b>' + untouched + '</b>' : '') + '</div>';
    h += '<div class="tt-matrix">';
    rows.forEach(function (r) {
      var cls = r.pct < 0 ? 'none' : r.pct >= 80 ? 'good' : r.pct >= 60 ? 'mid' : 'bad';
      h += '<div class="tt-mx-row ' + cls + '">' +
        '<div class="tt-mx-name">' + esc(r.t.name) + '<span>' + esc(r.t.formula) + '</span></div>' +
        '<div class="tt-mx-bar"><div class="tt-mx-fill" style="width:' + (r.pct < 0 ? 0 : r.pct) + '%"></div></div>' +
        '<div class="tt-mx-num">' + (r.pct < 0 ? '—' : r.pct + '%') + '<span>' + r.ok + '/' + r.total + '</span></div>' +
        '</div>';
    });
    h += '</div>';
    if (weak.length) {
      h += '<button type="button" class="tool-btn" id="ttWeakBtn">😖 Тренировать слабые времена (' + weak.slice(0, 3).map(function (r) { return r.t.name; }).join(', ') + ')</button>';
    }
    return h + '</div>';
  }

  function renderMatrix() {
    var box = document.getElementById('ttMatrix');
    if (!box) return;
    box.innerHTML = matrixHtml();
    var wb = document.getElementById('ttWeakBtn');
    if (wb) wb.addEventListener('click', function () {
      var bt = overall.byTense || {};
      var weak = TENSES_META.filter(function (t) {
        var s = bt[t.key]; if (!s) return false;
        var tot = (s.ok || 0) + (s.bad || 0);
        return tot >= 3 && (s.ok || 0) / tot < 0.6;
      });
      var sel = document.getElementById('ttTenseSelect');
      if (sel && weak.length) {
        // берём самое слабое время и просим тренажёр собрать задания по нему
        var found = Array.prototype.slice.call(sel.options).filter(function (o) { return o.value === weak[0].key; })[0];
        if (found) {
          sel.value = weak[0].key;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      buildQuestions();
      render();
      renderMatrix();
    });
  }

  function overallLine() {
    return 'Всего в тренажёре: ✅ ' + overall.correct + '/' + overall.answered;
  }

  function render() {
    var box = document.getElementById('ttContainer');
    var stat = document.getElementById('ttStats');
    var fill = document.getElementById('ttProgressFill');
    var prog = document.getElementById('ttProgressText');
    if (!box) return;
    if (!questions.length) buildQuestions();
    if (stat) stat.textContent = overallLine();

    if (!questions.length) {
      box.innerHTML = '<div style="text-align:center;padding:30px;">😔 Нет глаголов для тренировки</div>';
      return;
    }

    if (idx >= questions.length) {
      var pct = sessionAnswered ? Math.round(sessionCorrect / sessionAnswered * 100) : 0;
      box.innerHTML = '<div class="q-result ' + (pct < 70 ? 'is-bad' : 'is-ok') + '">'
        + '<div class="q-result-emoji">🏁</div>'
        + '<div class="q-result-title">Сессия завершена</div>'
        + '<div class="q-result-score">✅ ' + sessionCorrect + '/' + sessionAnswered + ' · ' + pct + '%</div>'
        + '<div class="q-result-note">' + esc(overallLine()) + '</div>'
        + '<div class="q-result-actions"><button type="button" class="tool-btn" id="ttRestartBtn">🔄 Новые задания</button></div></div>';
      if (fill) fill.style.width = '100%';
      if (prog) prog.textContent = 'Готово';
      if (sessionMistakes.length) {
        var _card = box.querySelector('.tense-card');
        if (_card) {
          var _d = document.createElement('div');
          _d.style.marginTop = '10px';
          _d.innerHTML = (sessionSkipped ? '⏭ Пропущено: ' + sessionSkipped + '<br>' : '')
            + (pct < 70 ? '⚠️ Результат ниже 70% — лучше повторить ошибки:<br>' : 'Можно повторить только ошибки (' + sessionMistakes.length + '):<br>')
            + '<button type="button" class="tool-btn" id="ttRetryBtn" style="background:#b93a3a;">🔁 Повторить ошибки (' + sessionMistakes.length + ')</button>';
          _card.appendChild(_d);
          var _rtb = document.getElementById('ttRetryBtn');
          if (_rtb) _rtb.addEventListener('click', function () {
            questions = sessionMistakes.slice();
            sessionMistakes = [];
            sessionCorrect = 0; sessionAnswered = 0; sessionSkipped = 0;
            idx = 0; answeredCurrent = false; chosenCurrent = null;
            render();
          });
        }
      }
      var rb = document.getElementById('ttRestartBtn');
      if (rb) rb.addEventListener('click', function () { buildQuestions(); render(); });
      return;
    }

    var q = questions[idx];
    var kindLabel = q.verb.kind === 'irregular' ? 'неправильный' : 'правильный';
    var formsLine = q.verb.kind === 'irregular'
      ? (q.verb.v1 + ' — ' + q.verb.v2 + ' — ' + q.verb.v3)
      : (q.verb.v1 + ' — ' + q.verb.v2 + ' (правильный, +ed)');
    var html = '';
    html += '<div class="q-card tt-card">';
    html += '<div class="tt-meta">⏳ ' + esc(q.tenseName) + ' · ' + esc(q.tenseRu) + ' · глагол — ' + kindLabel + '</div>';
    html += '<div class="q-head"><span class="q-num">' + (idx + 1) + '</span><div class="q-text tt-sentence">' + esc(q.pronoun.text)
      + ' <span class="tt-blank">_____</span> <span class="tt-verb">(' + esc(q.verb.v1) + (q.verb.trans ? ' — ' + esc(q.verb.trans) : '') + ')</span></div></div>';
    html += '<div class="q-opts">';
    q.options.forEach(function (opt, oi) {
      var cls = '';
      var mark = '';
      if (answeredCurrent) {
        if (opt === q.correct) { cls = 'is-correct'; mark = '✅ '; }
        else if (opt === chosenCurrent) { cls = 'is-wrong'; mark = '❌ '; }
        else { cls = 'is-muted'; }
      }
      html += '<button type="button" class="q-opt tt-option ' + cls + '" data-tt-opt="' + oi + '" ' + (answeredCurrent ? 'disabled' : '') + '>'
        + '<span class="q-opt-txt">' + mark + esc(opt) + '</span></button>';
    });
    html += '</div>';
    if (!answeredCurrent) {
      html += '<div class="q-skip"><button type="button" class="tool-btn ghost" id="ttSkipBtn">⏭ Пропустить вопрос</button></div>';
    }
    if (answeredCurrent) {
      var sentence = q.pronoun.text + ' ' + q.correct + '.';
      html += '<div class="q-hint">' + (chosenCurrent === '__skip__' ? '⏭ <b>Пропущено</b> — правильный ответ подсвечен.<br>' : '') + '💡 <b>' + esc(sentence) + '</b>'
        + '<div class="tt-formula">Формула: ' + esc(q.formula) + '</div>'
        + '<div class="tt-forms">' + esc(formsLine) + (q.verb.trans ? ' — ' + esc(q.verb.trans) : '') + '</div></div>';
      html += '<div class="tt-after"><button type="button" class="tool-btn ghost" data-speak="' + esc(sentence) + '">🔊 Послушать</button>'
        + '<button type="button" class="tool-btn" id="ttNextBtn">' + (idx + 1 >= questions.length ? '🏁 К результату' : 'Следующий ➡') + '</button></div>';
    }
    html += '</div>';
    box.innerHTML = html;

    if (fill) fill.style.width = Math.round(idx / questions.length * 100) + '%';
    if (prog) prog.textContent = 'Вопрос ' + (idx + 1) + ' из ' + questions.length + ' · сессия: ✅ ' + sessionCorrect + '/' + sessionAnswered + (sessionSkipped ? ' · ⏭ ' + sessionSkipped : '');

    box.querySelectorAll('[data-tt-opt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (answeredCurrent) return;
        var opt = q.options[parseInt(btn.getAttribute('data-tt-opt'), 10)];
        chosenCurrent = opt;
        answeredCurrent = true;
        sessionAnswered++;
        overall.answered++;
        var _ok = (opt === q.correct);
        if (_ok) { sessionCorrect++; overall.correct++; } else { sessionMistakes.push(q); }
        // статистика по каждому из 12 времён — основа матрицы «время × уверенность»
        var _tk = q.tenseKey || 'other';
        var _bt = overall.byTense[_tk] || { ok: 0, bad: 0 };
        if (_ok) _bt.ok = (_bt.ok || 0) + 1; else _bt.bad = (_bt.bad || 0) + 1;
        overall.byTense[_tk] = _bt;
        if (window.Memory) {
          try {
            Memory.record({
              en: q.pronoun.text + ' ' + q.correct + '.',
              ru: '',
              note: (q.tenseRu || q.tenseName || '') + ' · ' + q.pronoun.text,
              type: 'tense'
            }, opt === q.correct ? 'ok' : 'bad');
          } catch (e) {}
        }
        try { localStorage.setItem('enTenseTrainerStats:v1', JSON.stringify(overall)); } catch (e) {}
        render();
      });
    });
    var nextBtn = document.getElementById('ttNextBtn');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      idx++;
      answeredCurrent = false;
      chosenCurrent = null;
      render();
    });
    var skipBtn = document.getElementById('ttSkipBtn');
    if (skipBtn) skipBtn.addEventListener('click', function () {
      if (answeredCurrent) return;
      chosenCurrent = '__skip__';
      answeredCurrent = true;
      sessionSkipped++;
      sessionMistakes.push(q);
      render();
    });
  }

  function syncSpecificVisibility() {
    var scopeEl = document.getElementById('ttScope');
    var wrap = document.getElementById('ttTenseSpecificWrap');
    if (scopeEl && wrap) wrap.style.display = scopeEl.value === 'specific' ? '' : 'none';
  }

  function bindUI() {
    ['ttVerbType', 'ttScope', 'ttTenseSpecific', 'ttCount'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || el.dataset.bound) return;
      el.dataset.bound = '1';
      el.addEventListener('change', function () {
        syncSpecificVisibility();
        buildQuestions();
        render();
      });
    });
    var startBtn = document.getElementById('ttStartBtn');
    if (startBtn && !startBtn.dataset.bound) {
      startBtn.dataset.bound = '1';
      startBtn.addEventListener('click', function () { buildQuestions(); render(); });
    }
    syncSpecificVisibility();
  }

  function stripTagsText(s) { return String(s == null ? '' : s).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); }

  var ttTheoryDone = false;
  function renderTheory() {
    var box = document.getElementById('ttTheory');
    if (!box || ttTheoryDone) return;
    var pronI = { text: 'I', cat: '1s' };
    var pronHe = { text: 'he', cat: '3s' };
    var pronThey = { text: 'they', cat: '3pl' };
    var models = [
      { label: 'work 📏 правильный', verb: { v1: 'work', v2: 'worked', v3: 'worked' } },
      { label: 'go ⚡ неправильный', verb: { v1: 'go', v2: 'went', v3: 'gone' } },
      { label: 'be ⭐ особый', verb: { v1: 'be', v2: 'was/were', v3: 'been' } }
    ];
    var h = '';
    h += '<details class="card" style="margin-bottom:14px;"><summary style="cursor:pointer;font-weight:800;padding:10px 4px;">📖 Учить сначала: как образуются все 12 времён (нажми, чтобы открыть)</summary>';
    h += '<div style="line-height:1.55;">';
    h += '<div class="memory-hack" style="margin:10px 0;">🪜 <b>По шагам:</b> 1) выбери время · 2) поставь вспомогательный глагол (am/is/are, was/were, have/has, had, will) · 3) добавь основную форму (V1, V2, V3 или Ving) · 4) проверь лицо: для he/she/it в Present Simple — окончание <b>-s</b>, а ещё has/is/was.</div>';
    h += '<div class="table-wrapper"><table class="verbs-table"><thead><tr><th>⏳ Время</th>';
    models.forEach(function (m) { h += '<th>' + esc(m.label) + '</th>'; });
    h += '</tr></thead><tbody>';
    TENSES_META.forEach(function (t) {
      h += '<tr><td><b>' + esc(t.name) + '</b><br><span style="color:#8b6946;">' + esc(t.ru) + ' · ' + esc(t.formula) + '</span></td>';
      models.forEach(function (m) {
        h += '<td>' + esc('I ' + formFor(m.verb, t.key, pronI)) + ' · ' + esc('he ' + formFor(m.verb, t.key, pronHe)) + ' · ' + esc('they ' + formFor(m.verb, t.key, pronThey)) + '</td>';
      });
      h += '</tr>';
    });
    h += '</tbody></table></div>';
    var haveTenses = false;
    try {
      if (typeof tenses !== 'undefined' && tenses && tenses.length) {
        haveTenses = true;
        h += '<h3 style="margin:18px 0 8px;">📚 Каждое время: формула, когда использовать, примеры с озвучкой</h3>';
        tenses.forEach(function (t, i) {
          var meta = TENSES_META[i] || {};
          h += '<div class="tense-card"><div style="font-weight:800;font-size:1.02rem;">' + esc(t.emoji || '') + ' ' + esc(t.name) + '</div>';
          h += '<div style="color:#5f451f;margin:4px 0;"><b>Формула:</b> ' + esc(t.formula || meta.formula || '') + (t.meaning ? ' · ' + esc(t.meaning) : '') + '</div>';
          if (t.explanation) h += '<div style="margin:6px 0;line-height:1.55;">' + esc(t.explanation) + '</div>';
          [1, 2, 3].forEach(function (n) {
            var ex = t['ex' + n], tr = t['trans' + n];
            if (ex) h += '<div style="margin:4px 0;">' + ex + ' <button type="button" class="speak-btn-small" data-speak="' + esc(stripTagsText(ex)) + '" aria-label="Прослушать пример">🔊</button>' + (tr ? '<br><span style="color:#5f451f;">' + esc(tr) + '</span>' : '') + '</div>';
          });
          h += '</div>';
        });
      }
    } catch (e) {}
    h += '<div style="margin:14px 0 6px;text-align:center;"><button type="button" class="tool-btn" data-goto="tab3">⏳ Открыть полный раздел «Времена»</button></div>';
    h += '</div></details>';
    box.innerHTML = h;
    ttTheoryDone = haveTenses;
  }

  function renderTenseTrainer() {
    setTimeout(renderMatrix, 0);
    bindUI();
    renderTheory();
    if (!questions.length) buildQuestions();
    render();
  }
  window.renderTenseTrainer = renderTenseTrainer;
  window.__TenseTrainer = {
    questions: function () { return questions; },
    state: function () { return { idx: idx, answered: sessionAnswered, correct: sessionCorrect, skipped: sessionSkipped, total: questions.length }; },
    formFor: formFor,
    tenseKeys: function () { return TENSES_META.map(function (t) { return t.key; }); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindUI);
  else bindUI();
})();
