/* ═══════════════════════════════════════════════════════════════
   🎧 ВОПРОСЫ ПО РАССКАЗАМ (аудирование)
   Для каждого рассказа из STORIES300 собираются 3 вопроса:
     1) «Что ты услышал?»   — 🔊 предложение → выбрать перевод (RU)
     2) «Верно или неверно?» — 🔊 предложение → сравнить с фразой на экране
     3) «Вставь слово»      — 🔊 предложение → выбрать пропущенное слово
   Вопросы строятся из разметки предложений [[p:…]] [[v:…]] [[a:…]] [[x:…]] [[l:…]],
   поэтому они всегда соответствуют тексту рассказа. Выбор вариантов
   детерминирован (seed = id рассказа), чтобы вопросы не «прыгали».
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── сид + генератор случайных чисел ─────────────────────────── */
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
  }
  function makeRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(rnd, arr) { return arr[Math.floor(rnd() * arr.length) % arr.length]; }
  function shuffle(rnd, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function uniq(arr) {
    var seen = {}, out = [];
    arr.forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } });
    return out;
  }

  /* ── разбор предложения с разметкой ──────────────────────────── */
  function plain(en) { return String(en).replace(/\[\[(\w):([^\]]+)\]\]/g, '$2'); }

  // возвращает { plain, slots:[{type,word,at}], text } где text — строка без скобок
  function parse(en) {
    var src = String(en);
    var slots = [];
    var re = /\[\[(\w):([^\]]+)\]\]/g, m;
    while ((m = re.exec(src))) slots.push({ type: m[1], word: m[2], at: m.index, len: m[0].length });
    return { source: src, plain: plain(src), slots: slots };
  }

  /* ── классы слов: подменяем слово только на «родственника»,
        иначе ложная фраза звучит как грамматическая ошибка ──────── */
  var CLASSES = {
    a: {
      freq: ['always', 'never', 'usually', 'sometimes', 'often', 'seldom', 'rarely', 'already', 'yet', 'still', 'ever', 'twice', 'once'],
      time: ['yesterday', 'tomorrow', 'today', 'soon', 'now', 'again', 'then', 'later', 'finally', 'tonight'],
      when: ['early', 'late'],
      manner: ['fluently', 'quickly', 'slowly', 'well', 'badly', 'carefully', 'hard', 'easily', 'politely', 'loudly', 'quietly', 'happily']
    },
    p: {
      place: ['in', 'at', 'on', 'near', 'under', 'behind', 'between', 'by', 'around', 'inside', 'outside', 'above', 'below', 'across', 'through', 'along', 'against', 'over', 'next to', 'in front of', 'opposite'],
      time: ['after', 'before', 'since', 'until', 'during', 'for'],
      dir: ['to', 'into', 'from', 'towards', 'out of'],
      comit: ['with', 'without']
    },
    v: {}
  };
  function kindOf(type, word) {
    var w = String(word).toLowerCase();
    if (type === 'a') {
      if (CLASSES.a.freq.indexOf(w) !== -1) return 'a/freq';
      if (CLASSES.a.time.indexOf(w) !== -1) return 'a/time';
      if (CLASSES.a.when.indexOf(w) !== -1) return 'a/when';
      if (CLASSES.a.manner.indexOf(w) !== -1) return 'a/manner';
      return null;
    }
    if (type === 'p') {
      if (CLASSES.p.time.indexOf(w) !== -1) return 'p/time';
      if (CLASSES.p.dir.indexOf(w) !== -1) return 'p/dir';
      if (CLASSES.p.comit.indexOf(w) !== -1) return 'p/comit';
      if (CLASSES.p.place.indexOf(w) !== -1) return 'p/place';
      return null;
    }
    if (type === 'v') {
      // форму подменяем только такой же формой: -ing / -ed / -s / словарная
      if (/ing$/.test(w)) return 'v/ing';
      if (/ed$/.test(w)) return 'v/ed';
      if (/s$/.test(w) && !/ss$/.test(w)) return 'v/s';
      return 'v/base';
    }
    return null;   // x: и l: не подменяем — получится неверная грамматика
  }

  /* ── пул значений для вариантов ──────────────────────────────── */
  var POOLS = null;
  function pools() {
    if (POOLS) return POOLS;
    var stories = (typeof STORIES300 !== 'undefined' ? STORIES300 : []);
    var byType = { p: [], v: [], a: [], x: [], l: [] };
    var byKind = {};
    var sentences = [];
    stories.forEach(function (st) {
      st.sents.forEach(function (sn) {
        var p = parse(sn.en);
        sentences.push({ en: sn.en, plain: p.plain, ru: sn.ru, level: st.level });
        p.slots.forEach(function (sl) {
          if (!byType[sl.type] || sl.word.length >= 40) return;
          byType[sl.type].push(sl.word);
          var k = kindOf(sl.type, sl.word);
          if (k) { (byKind[k] = byKind[k] || []).push(sl.word); }
        });
      });
    });
    Object.keys(byType).forEach(function (k) { byType[k] = uniq(byType[k]); });
    Object.keys(byKind).forEach(function (k) { byKind[k] = uniq(byKind[k]); });
    POOLS = { byType: byType, byKind: byKind, sentences: sentences };
    return POOLS;
  }

  function distractors(rnd, pool, correct, n) {
    var out = [];
    var guard = 0;
    while (out.length < n && guard++ < 200) {
      var w = pick(rnd, pool);
      if (!w || w === correct || out.indexOf(w) !== -1) continue;
      out.push(w);
    }
    return out;
  }

  /* ── сборка вопросов ─────────────────────────────────────────── */
  function build(story) {
    if (!story || !story.sents || !story.sents.length) return [];
    var rnd = makeRng(hash('sq:' + story.id));
    var P = pools();
    var questions = [];
    var sentences = story.sents.slice();
    var order = shuffle(rnd, sentences);   // у каждого вопроса свой пример

    /* 1. понимание на слух: выбрать перевод */
    var target = order[0];
    var tParsed = parse(target.en);
    var wrongRu = [];
    var guard = 0;
    while (wrongRu.length < 2 && guard++ < 300) {
      var cand = P.sentences[Math.floor(rnd() * P.sentences.length)];
      if (!cand) continue;
      if (cand.ru === target.ru || cand.plain === tParsed.plain) continue;
      if (Math.abs(cand.ru.length - target.ru.length) > Math.max(18, target.ru.length * 0.9)) continue;
      if (wrongRu.indexOf(cand.ru) !== -1) continue;
      wrongRu.push(cand.ru);
    }
    var listenOpts = shuffle(rnd, [{ text: target.ru, ok: true }].concat(wrongRu.map(function (r) { return { text: r, ok: false }; })));
    questions.push({
      kind: 'listen',
      tag: '🎧 Понимание',
      prompt: 'Послушай предложение и выбери перевод.',
      audio: tParsed.plain,
      options: listenOpts,
      answerText: target.ru,
      reveal: tParsed.plain,
      revealRu: target.ru,
      note: 'Слушай целиком: смысл складывается из слов, а не из отдельных звуков.'
    });

    /* 2. верно / неверно
       подменяем только предлог или наречие и только на слово того же класса —
       иначе ложная фраза выглядит как грамматическая ошибка. Если в рассказе
       нет ни одного такого слота, фраза остаётся дословной (ответ «верно»). */
    function swappable(sn) {
      var p = parse(sn.en);
      var slots = p.slots.filter(function (s) { return s.type === 'p' || s.type === 'a'; });
      var res = [];
      slots.forEach(function (sl) {
        var k = kindOf(sl.type, sl.word);
        if (!k) return;
        var pool = P.byKind[k] || [];
        if (pool.filter(function (w) { return w !== sl.word; }).length) res.push({ slot: sl, kind: k });
      });
      return { parsed: p, cands: res };
    }
    var tfPick = null, tfIdx = 1;
    for (var ti = 1; ti < order.length; ti++) {
      var cand = swappable(order[ti]);
      if (cand.cands.length) { tfPick = { sn: order[ti], parsed: cand.parsed, cands: cand.cands }; tfIdx = ti; break; }
    }
    if (!tfPick) {
      var plainParsed = parse(order[1].en);
      tfPick = { sn: order[1], parsed: plainParsed, cands: [] };
      tfIdx = 1;
    }
    var tfSent = tfPick.sn;
    var tfParsed = tfPick.parsed;
    var truthy = !tfPick.cands.length || rnd() < 0.45;
    var shown = tfParsed.plain;
    var changed = null;
    if (!truthy) {
      var chosen = pick(rnd, tfPick.cands);
      var pool2 = P.byKind[chosen.kind] || [];
      var repl = distractors(rnd, pool2, chosen.slot.word, 1)[0];
      if (repl) {
        var tok = '[[' + chosen.slot.type + ':' + chosen.slot.word + ']]';
        shown = plain(tfParsed.source.replace(tok, repl));
        changed = { type: chosen.slot.type, from: chosen.slot.word, to: repl };
      } else {
        truthy = true;
      }
    }
    questions.push({
      kind: 'tf',
      tag: '✅ Верно / неверно',
      prompt: 'Послушай предложение. На экране — фраза из рассказа?',
      audio: tfParsed.plain,
      shown: shown,
      options: [{ text: '✅ Верно, так и сказано', ok: truthy }, { text: '✖ Неверно, сказано иначе', ok: !truthy }],
      answerText: truthy ? 'Верно — фраза совпадает с рассказом' : 'Неверно — в рассказе другая фраза',
      reveal: tfParsed.plain,
      revealRu: tfSent.ru,
      note: truthy ? 'Сравнивай фразу с тем, что слышишь, слово в слово.' : ('Подмена: «' + (changed ? changed.to : '') + '» вместо «' + (changed ? changed.from : '') + '».')
    });

    /* 3. вставь пропущенное слово (на слух) */
    var gapQ = null;
    var rest = order.filter(function (sn, i) { return i !== 0 && i !== tfIdx; });
    var gapOrder = rest.concat([order[tfIdx], order[0]]);
    for (var gi = 0; gi < gapOrder.length && !gapQ; gi++) {
      var gapSent = gapOrder[gi];
      var gapParsed = parse(gapSent.en);
      var gapCandidates = gapParsed.slots.filter(function (s) { return !!kindOf(s.type, s.word); });
      if (!gapCandidates.length) continue;
      var gSlot = pick(rnd, gapCandidates);
      var gKind = kindOf(gSlot.type, gSlot.word);
      var gPool = (P.byKind[gKind] || []).concat(P.byType[gSlot.type] || []);
      var wrongs = distractors(rnd, P.byKind[gKind] || [], gSlot.word, 2);
      if (wrongs.length < 2) wrongs = distractors(rnd, gPool, gSlot.word, 2);
      if (wrongs.length >= 2) {
        var token = '[[' + gSlot.type + ':' + gSlot.word + ']]';
        var firstAt = gapParsed.source.indexOf(token);
        var blanked = plain(gapParsed.source.slice(0, firstAt)) + ' ______ ' + plain(gapParsed.source.slice(firstAt + token.length));
        gapQ = {
          kind: 'gap',
          tag: '✍️ Слово на слух',
          prompt: 'Послушай и выбери слово, которое пропущено.',
          audio: gapParsed.plain,
          shown: blanked.replace(/\s+/g, ' ').trim(),
          options: shuffle(rnd, [{ text: gSlot.word, ok: true }].concat(wrongs.map(function (w) { return { text: w, ok: false }; }))),
          answerText: gSlot.word,
          reveal: gapParsed.plain,
          revealRu: gapSent.ru,
          note: 'Слушай не только смысл, но и окончания: они подсказывают форму.'
        };
      }
    }
    if (!gapQ) {
      // запасной вариант: второй вопрос на понимание
      var alt = sentences[Math.floor(rnd() * sentences.length)];
      var altParsed = parse(alt.en);
      var altWrong = [];
      var g2 = 0;
      while (altWrong.length < 2 && g2++ < 300) {
        var c2 = P.sentences[Math.floor(rnd() * P.sentences.length)];
        if (!c2 || c2.ru === alt.ru || c2.plain === altParsed.plain) continue;
        if (altWrong.indexOf(c2.ru) !== -1) continue;
        altWrong.push(c2.ru);
      }
      gapQ = {
        kind: 'listen',
        tag: '🎧 Понимание',
        prompt: 'Ещё одно предложение из рассказа — выбери перевод.',
        audio: altParsed.plain,
        options: shuffle(rnd, [{ text: alt.ru, ok: true }].concat(altWrong.map(function (r) { return { text: r, ok: false }; }))),
        answerText: alt.ru,
        reveal: altParsed.plain,
        revealRu: alt.ru,
        note: 'Не переводи слово в слово — лови общий смысл.'
      };
    }
    questions.push(gapQ);

    return questions;
  }

  /* ── состояние и отрисовка ───────────────────────────────────── */
  var state = {};   // id → { qs, i, answered, correct, picked, done }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function q(s) { return "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"; }

  function getState(story) {
    var st = state[story.id];
    if (!st) { st = state[story.id] = { qs: build(story), i: 0, answered: false, correct: 0, picked: -1, done: false }; }
    return st;
  }
  function findStory(id) {
    var list = (typeof STORIES300 !== 'undefined' ? STORIES300 : []);
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function render(id) {
    var box = document.getElementById('sq-box-' + id);
    var story = findStory(id);
    if (!box || !story) return;
    var st = getState(story);
    if (!st.qs.length) { box.innerHTML = '<div class="sq-empty">😔 Для этого рассказа вопросы не собрались</div>'; return; }

    if (st.done) {
      var pct = Math.round(st.correct / st.qs.length * 100);
      var low = pct < 70;
      box.innerHTML = '<div class="sq-done ' + (low ? 'is-bad' : 'is-ok') + '">' +
        '<div class="sq-done-emoji">' + (low ? '⚠️' : '🎉') + '</div>' +
        '<div class="sq-done-title">' + (low ? 'Ниже 70% — послушай ещё раз' : 'Всё верно!') + '</div>' +
        '<div class="sq-done-sub">' + st.correct + ' из ' + st.qs.length + ' (' + pct + '%)</div>' +
        '<div class="sq-done-actions">' +
        '<button type="button" class="sq-btn sq-btn-main" data-sq-restart="' + id + '">🔁 Ещё раз</button>' +
        '<button type="button" class="sq-btn" onclick="speakText(' + q(story.sents.map(function (s) { return plain(s.en); }).join(' ')) + ')">🔊 Весь рассказ</button>' +
        '</div></div>';
      return;
    }

    var item = st.qs[st.i];
    var html = '<div class="sq-head">' +
      '<span class="sq-tag">' + esc(item.tag) + '</span>' +
      '<span class="sq-step">Вопрос ' + (st.i + 1) + ' из ' + st.qs.length + '</span>' +
      '<span class="sq-score">✔ ' + st.correct + '</span></div>' +
      (window.AI ? '<div class="sq-airow"><button type="button" class="ai-act" data-sq-ai="' + id + '" data-ai-need-key="1">' +
        '🤖 Пересказ, вопросы и слова по рассказу</button></div>' : '') +
      '<div class="sq-prompt">' + esc(item.prompt) + '</div>' +
      '<div class="sq-audio"><button type="button" class="sq-btn sq-btn-play" onclick="speakText(' + q(item.audio) + ')">🔊 Послушать</button>' +
      '<button type="button" class="sq-btn sq-btn-ghost" onclick="StoryQuiz.slow(' + q(item.audio) + ')">🐢 Медленно</button></div>';

    if (item.shown) {
      html += '<div class="sq-shown">' + esc(item.shown) + '</div>';
    }

    html += '<div class="sq-opts">';
    item.options.forEach(function (o, oi) {
      var cls = 'sq-opt';
      if (st.answered) {
        if (o.ok) cls += ' is-ok';
        else if (oi === st.picked) cls += ' is-bad';
        cls += ' is-locked';
      }
      html += '<button type="button" class="' + cls + '" data-sq-answer="' + id + '" data-sq-opt="' + oi + '">' +
        '<span class="sq-opt-mark">' + String.fromCharCode(1040 + oi) + '</span><span class="sq-opt-txt">' + esc(o.text) + '</span></button>';
    });
    html += '</div>';

    if (st.answered) {
      var right = st.qs[st.i].options[st.picked] && st.qs[st.i].options[st.picked].ok;
      html += '<div class="sq-fb ' + (right ? 'is-ok' : 'is-bad') + '">' +
        '<div class="sq-fb-title">' + (right ? '✔ Верно' : '✖ Не совсем') + '</div>' +
        '<div class="sq-fb-line"><b>Правильно:</b> ' + esc(item.answerText) + '</div>' +
        '<div class="sq-fb-text">' + esc(item.reveal) + '</div>' +
        '<div class="sq-fb-ru story-ru">' + esc(item.revealRu) + '</div>' +
        '<div class="sq-fb-note">💡 ' + esc(item.note) + '</div>' +
        '<button type="button" class="sq-btn sq-btn-main" data-sq-next="' + id + '">' +
        (st.i + 1 < st.qs.length ? 'Следующий вопрос →' : 'Показать результат →') + '</button>' +
        '</div>';
    }
    box.innerHTML = html;
  }

  function open(id) {
    var box = document.getElementById('sq-box-' + id);
    if (!box) return;
    var st = state[id];
    if (!st) { st = state[id] = null; }
    box.hidden = false;
    render(id);
    var btn = document.querySelector('[data-sq-open="' + id + '"]');
    if (btn) { btn.classList.add('is-open'); btn.textContent = '🙈 Скрыть вопросы'; }
    try { box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
  }

  function close(id) {
    var box = document.getElementById('sq-box-' + id);
    if (box) box.hidden = true;
    var btn = document.querySelector('[data-sq-open="' + id + '"]');
    if (btn) { btn.classList.remove('is-open'); btn.textContent = '🎧 Вопросы по рассказу'; }
  }

  function toggle(id) {
    var box = document.getElementById('sq-box-' + id);
    if (!box) return;
    if (box.hidden) open(id); else close(id);
  }

  function answer(id, oi) {
    var story = findStory(id);
    if (!story) return;
    var st = getState(story);
    if (st.answered || !st.qs[st.i]) return;
    var item = st.qs[st.i];
    var opt = item.options[oi];
    if (!opt) return;
    st.answered = true;
    st.picked = oi;
    if (opt.ok) st.correct++;
    try {
      if (window.Memory && Memory.record && item.reveal) {
        Memory.record({ en: item.reveal, ru: item.revealRu, type: 'stories' }, opt.ok ? 'ok' : 'bad');
      }
    } catch (e) {}
    render(id);
  }

  function next(id) {
    var story = findStory(id);
    if (!story) return;
    var st = getState(story);
    if (!st.answered) return;
    if (st.i + 1 >= st.qs.length) { st.done = true; }
    else { st.i++; st.answered = false; st.picked = -1; }
    render(id);
  }

  function restart(id) {
    delete state[id];
    render(id);
  }

  function slow(text) {
    if (typeof window.speakSlow === 'function') {
      try { window.speakSlow(text); return; } catch (e) {}
    }
    if (typeof window.speakText === 'function') {
      try { window.speakText(text); return; } catch (e) {}
    }
    try {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US'; u.rate = 0.65;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ── обработчик клика (делегирование) ────────────────────────── */
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-sq-open],[data-sq-answer],[data-sq-next],[data-sq-restart],[data-sq-ai]') : null;
    if (!t) return;
    if (t.hasAttribute('data-sq-ai')) {
      if (!window.AI || !AI.requireKey()) return;
      var storyAi = findStory(t.getAttribute('data-sq-ai'));
      if (!storyAi) return;
      var textAi = storyAi.sents.map(function (x) { return plain(x.en); }).join(' ');
      AI.showResult('Пересказ и вопросы по рассказу', AI.storyTasks(textAi), t);
      return;
    }
    if (t.hasAttribute('data-sq-open')) { toggle(t.getAttribute('data-sq-open')); return; }
    if (t.hasAttribute('data-sq-answer')) { answer(t.getAttribute('data-sq-answer'), Number(t.getAttribute('data-sq-opt'))); return; }
    if (t.hasAttribute('data-sq-next')) { next(t.getAttribute('data-sq-next')); return; }
    if (t.hasAttribute('data-sq-restart')) { restart(t.getAttribute('data-sq-restart')); return; }
  });

  window.StoryQuiz = {
    build: build,
    toggle: toggle,
    open: open,
    close: close,
    answer: answer,
    next: next,
    restart: restart,
    slow: slow,
    _state: state
  };
})();
