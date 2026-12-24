// ═══════════════════════════════════════════════════════════════════
// speech-app.js — вкладка «🗣 Произношение»: микрофон + проверка
// ───────────────────────────────────────────────────────────────────
// Три вещи, которых не хватало:
//   1) запись своего голоса (MediaRecorder) и сравнение с эталоном;
//   2) распознавание речи (Web Speech API): сказал → увидел текст →
//      пословный разбор и % совпадения;
//   3) минимальные пары (speech-data.js): «услышь и выбери» +
//      «скажи и проверь» — ship/sheep, thin/tin, west/vest…
//
// Результаты уходят в общую память (Memory.record → SRS + слабые места).
// Если браузер не умеет распознавание — остаётся запись и самооценка.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var STATS_KEY = 'enSpeech:v1';
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || window.mozSpeechRecognition;

  var rootEl = null;
  var state = {
    view: 'setup',       // setup | play | result
    mode: 'words',       // words | phrases | sentences | pairs
    size: 10,
    queue: [],
    idx: 0,
    round: null,         // для пар: {pair, kind:'listen'|'say', played}
    checked: false,
    transcript: '',
    result: null,
    session: { ok: 0, bad: 0, nohear: 0, miss: [] },
    micError: '',
    noHear: false,      // микрофон ничего не разобрал — это не ошибка
    typing: false,      // клавиатурная подстраховка, если распознавание молчит
    startedAt: 0,       // время старта записи (для темпа чтения)
    readInfo: null,     // { words, seconds, wpm, heard, heardPct, zone }
    sub: 'all',         // тема фраз (категория из phrases.js)
    scene: 'all',       // сцена диалогов
    textSource: 'paragraphs', // paragraphs | stories
    level: 'all'        // уровень рассказов A1/A2/B1/B2
  };

  // микрофон
  var stream = null, recorder = null, chunks = [], audioUrl = null;
  var recognition = null, recActive = false, recStopped = false, finalText = '';
  var autoStopTimer = null;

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
  function speak(text, slow) {
    try {
      if (slow && typeof speakSlow === 'function') return speakSlow(text);
      if (typeof speakText === 'function') return speakText(text);
      if (window.ENAudio && ENAudio.speak) return ENAudio.speak(text, slow ? { slow: true } : undefined);
    } catch (e) {}
  }
  function ipaOf(text) {
    try {
      if (typeof ipaText === 'function') return ipaText(text) || '';
      if (typeof ipa === 'function') return ipa(text) || '';
    } catch (e) {}
    return '';
  }
  function rcSupported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  }
  function stats() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(STATS_KEY) || 'null'); } catch (e) {}
    if (!s || typeof s !== 'object') s = {};
    s.rounds = s.rounds || 0;
    s.ok = s.ok || 0;
    s.best = s.best || 0;
    s.byMode = s.byMode || {};
    return s;
  }
  function saveRound(mode, ok, pct) {
    var s = stats();
    s.rounds++;
    if (ok) s.ok++;
    if (pct > s.best) s.best = pct;
    s.byMode[mode] = s.byMode[mode] || { rounds: 0, ok: 0 };
    s.byMode[mode].rounds++;
    if (ok) s.byMode[mode].ok++;
    try { localStorage.setItem(STATS_KEY, JSON.stringify(s)); } catch (e) {}
  }
  function remember(item, ok) {
    if (!window.Memory) return;
    try {
      Memory.record({ en: item.en || item, ru: item.ru || '', type: 'speech' }, ok ? 'ok' : 'bad');
    } catch (e) {}
  }

  /* ── банки заданий ──────────────────────────────────────────────── */
  function buildPool(mode) {
    var out = [];
    function push(en, ru, hint) {
      en = String(en || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      if (!en || !/[a-z]/i.test(en)) return;
      if (en.length > 120) return;
      out.push({
        en: en,
        ru: String(ru || '').replace(/<[^>]*>/g, ' ').trim(),
        hint: String(hint || '').trim(),
        ipa: ipaOf(en)
      });
    }
    try {
      if (mode === 'words' && typeof dictionary !== 'undefined' && dictionary) {
        dictionary.forEach(function (w) {
          var en = String(w && w.eng || '').trim();
          if (!en || /\s/.test(en) || en.replace(/[^a-z]/gi, '').length < 3) return;
          push(en, w.ru);
        });
      } else if (mode === 'phrases' && typeof commonPhrases !== 'undefined' && commonPhrases) {
        commonPhrases.forEach(function (p) {
          if (state.sub !== 'all' && p.category !== state.sub) return;
          push(p.eng || p.en, p.ru);
        });
      } else if (mode === 'phrasal' && typeof PHRASAL_NOTE !== 'undefined' && PHRASAL_NOTE) {
        PHRASAL_NOTE.forEach(function (g) {
          (g.items || []).forEach(function (it) {
            if (it && it.ex) push(it.ex, it.exru, it.pv + ' — ' + (it.ru || ''));
          });
        });
      } else if (mode === 'dialogues' && typeof DIALOGUES !== 'undefined' && DIALOGUES) {
        DIALOGUES.forEach(function (d) {
          if (state.scene !== 'all' && d.id !== state.scene) return;
          (d.lines || []).forEach(function (l) {
            if (l && l.en) push(l.en, l.ru, (d.emoji || '🎭') + ' ' + (d.title_en || d.place || d.id));
          });
        });
      } else if (mode === 'sentences') {
        if (typeof CONSTRUCTIONS !== 'undefined' && CONSTRUCTIONS) {
          CONSTRUCTIONS.forEach(function (c) { push(c.ex, c.ru); });
        }
        if (out.length < 20 && typeof lessonData !== 'undefined' && lessonData && lessonData.all) {
          lessonData.all().forEach(function (w) { if (w && w.ex) push(w.ex, w.exRu); });
        }
      }
    } catch (e) {}
    return out;
  }
  /* ── тексты для чтения вслух ───────────────────────────────────── */
  function plainStory(en) { return String(en || '').replace(/\[\[(\w):([^\]]+)\]\]/g, '$2'); }
  var READ_FOCUS_STORY = ['читай по предложениям, пауза на точке',
    'ударные слова — громче и чётче', 'не глотай окончания (-s, -ed, -ing)'];

  function readTexts() {
    if (state.textSource === 'dialogues') {
      if (typeof DIALOGUES === 'undefined' || !DIALOGUES) return [];
      return DIALOGUES.map(function (d) {
        var en = (d.lines || []).map(function (l) { return plainStory(l.en); }).join(' ');
        var ru = (d.lines || []).map(function (l) { return l.ru; }).join(' ');
        return {
          id: 'dl-' + d.id, emoji: d.emoji || '🎭',
          title: (d.title_en || d.id) + ' · диалог целиком',
          text: en, ru: ru,
          focus: ['две роли одного разговора', 'вопросы — голос вверх', 'пауза между репликами']
        };
      }).filter(function (x) { return x.text; });
    }
    if (state.textSource === 'stories') {
      if (typeof STORIES300 === 'undefined' || !STORIES300) return [];
      return STORIES300.filter(function (st) {
        return state.level === 'all' || st.level === state.level;
      }).map(function (st) {
        var en = st.sents.map(function (x) { return plainStory(x.en); }).join(' ').replace(/\s+/g, ' ').trim();
        var ru = st.sents.map(function (x) { return x.ru; }).join(' ');
        return {
          id: st.id, emoji: '📚',
          title: st.title_en + ' · ' + st.level,
          text: en, ru: st.title_ru + '. ' + ru,
          focus: READ_FOCUS_STORY
        };
      }).filter(function (x) { return x.text; });
    }
    var pars = (typeof READING_PARAGRAPHS !== 'undefined' && READING_PARAGRAPHS) ? READING_PARAGRAPHS : [];
    return pars.map(function (p) {
      return { id: p.id, emoji: p.emoji, title: p.title, text: p.text, ru: p.ru, focus: p.focus };
    });
  }

  function countWords(text) {
    return String(text || '').replace(/[^A-Za-z' ]/g, ' ').split(/\s+/).filter(Boolean).length;
  }
  function shuffle(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = r[i];
      r[i] = r[j]; r[j] = t;
    }
    return r;
  }
  function pair() {
    var list = (typeof MINIMAL_PAIRS !== 'undefined' && MINIMAL_PAIRS) ? MINIMAL_PAIRS : [];
    return list[Math.floor(Math.random() * list.length)] || null;
  }

  /* ── сравнение (переиспользуем диктант, если он есть) ───────────── */
  function compare(target, said) {
    if (window.Dictation && Dictation.compare) {
      try { return Dictation.compare(target, said); } catch (e) {}
    }
    var t = String(target || '').toLowerCase().replace(/[^a-z' ]/g, '').split(/\s+/).filter(Boolean);
    var u = String(said || '').toLowerCase().replace(/[^a-z' ]/g, '').split(/\s+/).filter(Boolean);
    var ok = 0;
    t.forEach(function (w, i) { if (u[i] === w) ok++; });
    return { statuses: t.map(function (w, i) { return { word: w, st: u[i] === w ? 'ok' : 'wrong' }; }), okWords: ok, acc: t.length ? ok / t.length : 0, extras: [], correct: ok === t.length };
  }

  /* ── чтение вслух: темп и паузы ────────────────────────────────── */
  // Мелодию микрофон не измеряет, поэтому честно оцениваем то, что
  // измеримо: сколько слов в минуту и сколько слов разобрало распознавание.
  function scoreReading(o) {
    o = o || {};
    var words = parseInt(o.words, 10) || 0;
    var seconds = Math.max(1, Math.round(o.seconds || 0));
    var heard = parseInt(o.heard, 10) || 0;
    var wpm = words ? Math.round(words / (seconds / 60)) : 0;
    var zone = wpm === 0 ? 'none'
      : wpm < 80 ? 'slow'
      : wpm <= 170 ? 'good'
      : 'fast';
    var heardPct = words ? Math.round(Math.min(heard, words) / words * 100) : 0;
    var good = zone === 'good' && (!o.sr || heardPct >= 60);
    return {
      words: words, seconds: seconds, heard: Math.min(heard, words), heardPct: heardPct,
      wpm: wpm, zone: zone, good: good, slowSec: Math.round(words / 130 * 60)
    };
  }
  function zoneText(z) {
    if (z === 'slow') return '🐢 медленновато';
    if (z === 'good') return '✅ хороший темп';
    if (z === 'fast') return '⚡ быстро';
    return '—';
  }

  /* ── микрофон и распознавание ──────────────────────────────────── */
  function stopTracks() {
    try {
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    } catch (e) {}
    stream = null;
  }
  function startRecording() {
    return new Promise(function (resolve) {
      if (!rcSupported()) return resolve(false);
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
        stream = s;
        chunks = [];
        try {
          recorder = new MediaRecorder(s);
          recorder.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
          recorder.onstop = function () {
            try {
              if (audioUrl) URL.revokeObjectURL(audioUrl);
              audioUrl = URL.createObjectURL(new Blob(chunks, { type: chunks[0] ? chunks[0].type : 'audio/webm' }));
            } catch (e) { audioUrl = null; }
            // запись готова уже после проверки — дорисовать плеер «Мой голос»
            if (state.checked && state.view === 'play') render();
          };
          recorder.start();
        } catch (e) { recorder = null; }
        resolve(true);
      }).catch(function (err) {
        state.micError = (err && err.name === 'NotAllowedError')
          ? 'Браузер не дал доступ к микрофону. Разреши его в настройках сайта.'
          : 'Микрофон недоступен: ' + ((err && err.name) || 'ошибка');
        resolve(false);
      });
    });
  }
  function stopRecording() {
    try {
      if (recorder && recorder.state !== 'inactive') recorder.stop();
    } catch (e) {}
    stopTracks();
  }
  function startRecognition() {
    if (!SR) return false;
    try {
      finalText = '';
      recActive = true; recStopped = false;
      recognition = new SR();
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;
      recognition.onresult = function (e) {
        var txt = '';
        for (var i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript + ' ';
        finalText = txt.trim();
      };
      recognition.onerror = function (e) {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') state.micError = 'Распознавание запрещено — разреши микрофон в настройках сайта.';
        else if (e.error === 'network') state.micError = 'Распознаванию нужен интернет — проверь соединение (в Chrome это сервис Google).';
        else if (e.error === 'no-speech') state.micError = 'Ничего не услышал — попробуй ещё раз ближе к микрофону.';
      };
      recognition.onend = function () {
        recActive = false;
        if (!recStopped) finishRound();   // распознавание закончилось само
      };
      recognition.start();
      return true;
    } catch (e) { return false; }
  }
  function stopAll() {
    clearTimeout(autoStopTimer);
    recStopped = true;
    try { if (recognition) recognition.stop(); } catch (e) {}
    recActive = false;
    stopRecording();
  }

  /* ── разметка: настройки ───────────────────────────────────────── */
  var MODES = {
    words:     { label:'Слова', emoji:'🔤', hint:'одно слово: чистые звуки' },
    phrases:   { label:'Фразы по темам', emoji:'💬', hint:'бытовые фразы целиком, 7 тем' },
    phrasal:   { label:'Фразовые', emoji:'🔧', hint:'предложения с фразовыми глаголами' },
    dialogues: { label:'Реплики', emoji:'🎭', hint:'живые реплики из 14 сцен диалогов' },
    sentences: { label:'Предложения', emoji:'📖', hint:'примеры конструкций' },
    pairs:     { label:'Минимальные пары', emoji:'👂', hint:'ship / sheep — услышь и скажи' },
    text:      { label:'Чтение', emoji:'📜', hint:'целые тексты: темп, паузы, интонация' }
  };

  function setupHtml() {
    var s = stats();
    var acc = s.rounds ? Math.round(s.ok / s.rounds * 100) : 0;
    var html = '<div class="sp-hero">' +
        '<div class="sp-hero-emoji" aria-hidden="true">🗣</div>' +
        '<div class="sp-hero-txt"><h2>Произношение: скажи и проверь</h2>' +
        '<p>Микрофон записывает твой голос, распознавание показывает, что услышалось, и сравнивает с эталоном по словам. ' +
        'Хочешь чистые звуки — начни с минимальных пар: <b>ship / sheep</b>, <b>thin / tin</b>. ' +
        'Есть фразы по темам, фразовые глаголы, живые реплики из диалогов и <b>целые тексты</b> — ' +
        'свои абзацы и 300 рассказов из базы: темп, паузы, интонация.</p></div>' +
      '</div>';
    html += '<div class="sp-statline">' + (s.rounds
      ? 'Попыток: <b>' + s.rounds + '</b> · удачных: <b>' + s.ok + '</b> (' + acc + '%) · лучший результат: <b>' + s.best + '%</b>'
      : 'Пока ни одной попытки — микрофон ждёт 👇') + '</div>';

    html += '<div class="sp-group"><div class="sp-group-cap">Что тренируем</div><div class="sp-pills">';
    Object.keys(MODES).forEach(function (k) {
      html += '<button type="button" class="t-pill sp-pill' + (state.mode === k ? ' on' : '') + '" data-sp-mode="' + k + '" title="' + esc(MODES[k].hint) + '">' +
        MODES[k].emoji + ' ' + MODES[k].label + '</button>';
    });
    html += '</div></div>';

    // тема фраз: категории из phrases.js
    if (state.mode === 'phrases' && typeof commonPhrases !== 'undefined') {
      var cats = [];
      commonPhrases.forEach(function (p) { if (p.category && cats.indexOf(p.category) === -1) cats.push(p.category); });
      var catEmoji = { 'Приветствие': '👋', 'Повседневные': '🏠', 'Работа': '💼', 'Путешествия': '✈️', 'Покупки': '🛍️', 'Эмоции': '😊', 'Еда': '🍽️' };
      html += '<div class="sp-group"><div class="sp-group-cap">Тема фраз</div><div class="sp-pills">' +
        '<button type="button" class="t-pill sp-pill' + (state.sub === 'all' ? ' on' : '') + '" data-sp-sub="all">📚 Все темы</button>' +
        cats.map(function (c) {
          return '<button type="button" class="t-pill sp-pill' + (state.sub === c ? ' on' : '') + '" data-sp-sub="' + esc(c) + '">' +
            (catEmoji[c] || '📌') + ' ' + esc(c) + '</button>';
        }).join('') + '</div></div>';
    }

    // сцена диалогов
    if (state.mode === 'dialogues' && typeof DIALOGUES !== 'undefined') {
      html += '<div class="sp-group"><div class="sp-group-cap">Сцена</div><div class="sp-pills">' +
        '<button type="button" class="t-pill sp-pill' + (state.scene === 'all' ? ' on' : '') + '" data-sp-scene="all">🎭 Все сцены</button>' +
        DIALOGUES.map(function (d) {
          return '<button type="button" class="t-pill sp-pill' + (state.scene === d.id ? ' on' : '') + '" data-sp-scene="' + esc(d.id) + '">' +
            (d.emoji || '🎭') + ' ' + esc(d.title || d.id) + '</button>';
        }).join('') + '</div></div>';
    }

    // источник текстов для чтения
    if (state.mode === 'text') {
      var srcs = [['paragraphs', '✍️ Абзацы (8)'], ['stories', '📚 Рассказы из базы (300)'],
        ['dialogues', '🎭 Диалоги целиком (14)']];
      html += '<div class="sp-group"><div class="sp-group-cap">Что читаем</div><div class="sp-pills">' +
        srcs.map(function (x) {
          return '<button type="button" class="t-pill sp-pill' + (state.textSource === x[0] ? ' on' : '') +
            '" data-sp-src="' + x[0] + '">' + x[1] + '</button>';
        }).join('') + '</div></div>';
      if (state.textSource === 'stories') {
        html += '<div class="sp-group"><div class="sp-group-cap">Уровень рассказа</div><div class="sp-pills">' +
          [['all', 'Все'], ['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2']].map(function (x) {
            return '<button type="button" class="t-pill sp-pill' + (state.level === x[0] ? ' on' : '') + '" data-sp-level="' + x[0] + '">' + x[1] + '</button>';
          }).join('') + '</div></div>';
      }
    }

    if (state.mode !== 'pairs') {
      html += '<div class="sp-group"><div class="sp-group-cap">Сколько за сессию</div><div class="sp-pills">' +
        [5, 10, 20].map(function (n) {
          return '<button type="button" class="t-pill sp-pill' + (state.size === n ? ' on' : '') + '" data-sp-size="' + n + '">' + n + '</button>';
        }).join('') + '</div></div>';
    }

    if (state.mode === 'pairs' && !SR) {
      html += '<div class="sp-start-note">Распознавания речи нет — пары пойдут в режиме «услышь и выбери» (выбор из двух слов).</div>';
    }
    var n = state.mode === 'pairs' ? ((typeof MINIMAL_PAIRS !== 'undefined') ? MINIMAL_PAIRS.length : 0)
      : state.mode === 'text' ? readTexts().length
      : buildPool(state.mode).length;
    var willDo = state.mode === 'pairs' ? 10 : Math.min(state.size, n || state.size);
    html += '<button type="button" class="sp-start" data-sp-go="1"' + (n ? '' : ' disabled') + '>▶ Начать</button>';
    html += '<div class="sp-start-note">' + (n
      ? 'Доступно <b>' + n + '</b> ' + (state.mode === 'text' ? plural(n, 'текст', 'текста', 'текстов') : plural(n, 'запись', 'записи', 'записей')) +
        ' · будет ' + willDo
      : 'Для этого режима нет данных') + '</div>';

    if (state.mode === 'text') {
      html += '<div class="sp-start-note">📜 Читаешь текст вслух: приложение замеряет время и темп (слов в минуту), ' +
        'показывает, что разобрало распознавание, и даёт чек-лист интонации. Оценки мелодии нет — её слышишь ты сам. ' +
        'Источники: <b>8 авторских абзацев</b>, <b>300 рассказов из базы</b> (30–68 слов, A1–B2 — это наборы ' +
        'предложений уровня, как во вкладке «Рассказы») и <b>14 диалогов целиком</b> — связный разговор двух людей.</div>';
    }

    // справочник трудных звуков
    if (typeof HARD_SOUNDS !== 'undefined' && HARD_SOUNDS.length) {
      html += '<div class="sp-sounds-wrap">' +
        '<button type="button" class="sp-sounds-toggle" data-sp-sounds="1">🔎 Трудные звуки — ' + HARD_SOUNDS.length + ' подсказок ' +
        (state.soundsOpen ? '▲' : '▼') + '</button>';
      if (state.soundsOpen) {
        html += '<div class="sp-sounds">';
        HARD_SOUNDS.forEach(function (x) {
          html += '<div class="sp-sound">' +
            '<div class="sp-sound-top"><b class="sp-sound-sign">' + esc(x.s) + '</b>' +
            '<span class="sp-sound-ipa">' + esc(x.ipa) + '</span>' +
            '<span class="sp-sound-words">' + esc(x.name) + '</span>' +
            '<button type="button" class="sp-mini" data-sp-say="' + esc(x.name.split(',')[0].trim()) + '">🔊</button></div>' +
            '<div class="sp-sound-how">' + esc(x.how) + '</div>' +
            '<div class="sp-sound-err"><span>⚠</span> ' + esc(x.err) + '</div>' +
            '<div class="sp-sound-fix"><span>→</span> ' + esc(x.fix) + '</div>' +
          '</div>';
        });
        html += '</div>';
      }
      html += '</div>';
    }

    // 📈 справочник интонации: 10 схем со стрелками и примерами
    if (typeof INTONATION_SCHEMES !== 'undefined' && INTONATION_SCHEMES.length) {
      html += '<div class="sp-sounds-wrap">' +
        '<button type="button" class="sp-sounds-toggle" data-sp-into="1">📈 Интонация — ' + INTONATION_SCHEMES.length + ' схем ' +
        (state.intoOpen ? '▲' : '▼') + '</button>';
      if (state.intoOpen) {
        html += '<div class="sp-sounds">';
        INTONATION_SCHEMES.forEach(function (x) {
          html += '<div class="sp-sound sp-into">' +
            '<div class="sp-sound-top"><b class="sp-sound-sign">' + esc(x.glyph) + '</b>' +
            '<span class="sp-sound-words">' + esc(x.title) + '</span>' +
            '<button type="button" class="sp-mini" data-sp-say="' + esc(x.examples[0].en) + '">🔊</button></div>' +
            '<div class="sp-into-pattern">' + esc(x.pattern) + '</div>' +
            '<div class="sp-sound-how">' + esc(x.when) + '</div>' +
            x.examples.map(function (e) {
              return '<div class="sp-into-ex"><button type="button" class="sp-mini" data-sp-say="' + esc(e.en) + '">🔊</button>' +
                '<b>' + esc(e.en) + '</b><span>' + esc(e.ru) + '</span><i>' + esc(e.note) + '</i></div>';
            }).join('') +
            '<div class="sp-sound-fix"><span>→</span> ' + esc(x.tip) + '</div>' +
          '</div>';
        });
        html += '</div>';
      }
      html += '</div>';
    }

    html += '<div class="sp-support">' +
      '<div class="sp-support-row"><b>Запись голоса:</b> ' + (rcSupported() ? '✅ поддерживается' : '❌ браузер не умеет MediaRecorder') + '</div>' +
      '<div class="sp-support-row"><b>Распознавание речи:</b> ' + (SR ? '✅ поддерживается (Chrome / Edge / Safari)' : '❌ недоступно — останется запись и самооценка') + '</div>' +
      (state.micError ? '<div class="sp-support-row sp-warn">⚠ ' + esc(state.micError) + '</div>' : '') +
      '</div>';
    return html;
  }

  /* ── разметка: задание ─────────────────────────────────────────── */
  function micBlockHtml() {
    if (state.checked) return '';
    var html = '<div class="sp-mic">' +
      '<button type="button" class="sp-mic-btn' + (recActive ? ' is-rec' : '') + '" data-sp-talk="1">' +
        '<span class="sp-mic-ico">🎤</span><span>' + (recActive ? 'Слушаю… нажми, чтобы закончить'
          : (state.mode === 'text' ? 'Читать вслух' : 'Говорить')) + '</span>' +
      '</button>' +
      (recActive ? '<div class="sp-live">' + (state.transcript ? esc(state.transcript) : '…') + '</div>' : '') +
      '<button type="button" class="sp-type-toggle" data-sp-type="1">⌨️ ' +
        (state.typing ? 'Скрыть ввод' : 'Напечатать, если микрофон не слышит') + '</button>';
    if (state.typing) {
      html += '<div class="sp-typebox">' +
        '<input type="text" id="spTypeInput" class="sp-type-input" autocomplete="off" autocapitalize="off" ' +
          'placeholder="набери то, что сказал" value="">' +
        '<button type="button" class="sp-mini ok" data-sp-type-check="1">Проверить</button>' +
      '</div>';
    }
    return html + '</div>';
  }

  /* ── режим «📖 Абзац»: чтение вслух ────────────────────────────── */
  function paragraphHtml() {
    var p = state.queue[state.idx];
    if (!p) return '';
    var total = state.queue.length;
    var info = state.readInfo;
    var html = '<div class="sp-bar"><div class="sp-bar-fill" style="width:' + Math.round(state.idx / total * 100) + '%"></div></div>';
    html += '<div class="sp-topline">' +
      '<button type="button" class="sp-back" data-sp-quit="1">← Выйти</button>' +
      '<span class="sp-progress">' + (state.idx + 1) + ' / ' + total + '</span>' +
      '<span class="sp-tag">📜 Чтение</span></div>';

    html += '<div class="sp-card">' +
      '<div class="sp-para-head"><b>' + p.emoji + ' ' + esc(p.title) + '</b>' +
        '<span class="sp-para-meta">' + countWords(p.text) + ' слов · цель ~' +
        Math.round(countWords(p.text) / 130 * 60) + ' с</span></div>' +
      '<div class="sp-para">' + esc(p.text) + '</div>' +
      '<div class="sp-para-btns">' +
        '<button type="button" class="sp-play" data-sp-say="' + esc(p.text) + '" title="Прочитать эталон">🔊</button>' +
        '<button type="button" class="sp-play sp-play-slow" data-sp-say-slow="' + esc(p.text) + '" title="Медленно">🐢</button>' +
        '<button type="button" class="sp-play" data-sp-para-ru="1" title="Перевод">🇷🇺</button>' +
      '</div>' +
      (state.showRu ? '<div class="sp-para-ru ru">' + esc(p.ru) + '</div>' : '');

    if (!state.checked) {
      var focusList = p.focus || READ_FOCUS_STORY;
      html += '<div class="sp-focus"><b>На что смотреть:</b><ul>' +
        focusList.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>';
      html += micBlockHtml();
      html += '<div class="sp-help">Прочитай текст целиком: 120–150 слов в минуту — нормальный учебный темп. ' +
        'Запись проверит время и то, что разобрало распознавание; мелодию проверяешь ты сам по чек-листу.</div>';
    } else {
      var noHear = !!(state.result && state.result.noHear);
      var good = !!(info && info.good);
      html += '<div class="sp-result ' + (noHear ? 'neutral' : good ? 'ok' : 'bad') + '">' +
        '<div class="sp-verdict">' + (noHear
          ? '🤷 Не расслышал — это не ошибка'
          : good ? '✅ Темп и полнота в норме' : '⚠ Есть над чем поработать') + '</div>' +
        (info ? '<div class="sp-readgrid">' +
          '<div class="sp-readcell"><b>' + info.seconds + ' с</b><span>записано</span></div>' +
          '<div class="sp-readcell"><b>' + (info.zone === 'none' ? '—' : info.wpm) + '</b><span>' +
            (info.zone === 'none' ? 'темп без речи не считается' : 'слов/мин · ' + zoneText(info.zone)) + '</span></div>' +
          '<div class="sp-readcell"><b>' + info.heardPct + '%</b><span>разобрало распознавание</span></div>' +
        '</div>' : '') +
        (state.transcript ? '<div class="sp-said"><b>Услышалось:</b> ' + esc(state.transcript) + '</div>' : '') +
        (info && info.zone === 'fast' ? '<div class="sp-tip">⚡ ' + info.wpm + ' слов/мин — быстро: делай паузы на точках, не глотай окончания.</div>' : '') +
        (info && info.zone === 'slow' ? '<div class="sp-tip">🐢 ' + info.wpm + ' слов/мин — медленно: попробуй ближе к ' + info.slowSec + ' с на этот абзац.</div>' : '') +
        (noHear ? '<div class="sp-tip">Распознавание молчит не из-за тебя: говори ближе к микрофону и без фонового шума, ' +
          'либо нажми ⌨️ и напечатай фразу — проверка будет по тексту.</div>' : '') +
        '</div>';
      // чек-лист самопроверки по интонации — честная замена «оценки мелодии»
      html += '<div class="sp-focus sp-check"><b>Прослушай себя и отметь:</b><ul>' +
        (p.focus || READ_FOCUS_STORY).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') +
        '<li>вопросы (если есть) — голос вверх, утверждения — вниз</li></ul></div>';
      if (audioUrl) html += '<div class="sp-mine"><b>Мой голос:</b> <audio controls src="' + esc(audioUrl) + '"></audio></div>';
      html += '<div class="sp-actions">' +
        '<button type="button" class="sp-primary" data-sp-next="1">' + (state.idx + 1 >= total ? 'К результату →' : 'Дальше →') + '</button>' +
        '<button type="button" class="sp-ghost" data-sp-again="1">Ещё раз</button></div>';
    }
    html += '</div>';
    html += '<div class="sp-sessionline">' + sessionLine() + '</div>';
    return html;
  }

  function sessionLine() {
    var s = state.session;
    return '✅ ' + s.ok + ' · ❌ ' + s.bad + (s.nohear ? ' · 🤷 не расслышано: ' + s.nohear : '');
  }

  function playHtml() {
    if (state.mode === 'pairs') return pairsHtml();
    if (state.mode === 'text') return paragraphHtml();
    var it = state.queue[state.idx];
    if (!it) return '';
    var total = state.queue.length;
    var pct = Math.round(state.idx / total * 100);
    var html = '<div class="sp-bar"><div class="sp-bar-fill" style="width:' + pct + '%"></div></div>';
    html += '<div class="sp-topline">' +
      '<button type="button" class="sp-back" data-sp-quit="1">← Выйти</button>' +
      '<span class="sp-progress">' + (state.idx + 1) + ' / ' + total + '</span>' +
      '<span class="sp-tag">' + MODES[state.mode].emoji + ' ' + esc(MODES[state.mode].label) + '</span>' +
      '</div>';

    html += '<div class="sp-card">' +
      '<div class="sp-listen">' +
        '<button type="button" class="sp-play" data-sp-say="1" title="Эталон">🔊</button>' +
        '<button type="button" class="sp-play sp-play-slow" data-sp-say-slow="1" title="Медленно">🐢</button>' +
      '</div>' +
      '<div class="sp-target">' + esc(it.en) + '</div>' +
      (it.ipa ? '<div class="sp-ipa">[' + esc(it.ipa) + ']</div>' : '') +
      (it.ru ? '<div class="sp-ru ru">' + esc(it.ru) + '</div>' : '') +
      (it.hint ? '<div class="sp-ctx">' + esc(it.hint) + '</div>' : '');

    if (!state.checked) {
      html += micBlockHtml();
      html += '<div class="sp-help">Нажми «Говорить», скажи фразу и нажми ещё раз (или подожди 6 секунд).</div>';
      if (!SR) {
        html += '<div class="sp-selfmark"><span>Оцени себя сам:</span>' +
          '<button type="button" class="sp-mini ok" data-sp-self="1">✅ Похоже</button>' +
          '<button type="button" class="sp-mini bad" data-sp-self="0">❌ Нет</button></div>';
      }
    } else {
      var r = state.result || { statuses: [], acc: 0, correct: false };
      var pctAcc = Math.round((r.acc || 0) * 100);
      var noHear = !!(r.noHear || state.noHear);
      var verdict = noHear
        ? '🤷 Не расслышал — это не ошибка'
        : state.selfMarked
          ? (r.correct ? '✅ Отмечено: похоже' : '❌ Отмечено: не похоже')
          : (r.correct ? '✅ Чисто!' : pctAcc >= 70 ? '👍 Почти: ' + pctAcc + '%' : '❌ ' + pctAcc + '% совпадения');
      html += '<div class="sp-result ' + (noHear ? 'neutral' : (r.correct || pctAcc >= 70 ? 'ok' : 'bad')) + '">' +
        '<div class="sp-verdict">' + verdict + '</div>' +
        '<div class="sp-said"><b>Услышалось:</b> ' + (state.transcript ? esc(state.transcript) : '<i>ничего не распознано</i>') + '</div>' +
        // разбор цветом строим только когда было что сравнивать:
        // иначе эталон выглядит зачёркнутым «неверным»
        (r.statuses && r.statuses.length && String(state.transcript || '').trim() ? '<div class="sp-diff">' + r.statuses.map(function (x) {
          return '<span class="sp-w-' + x.st + '">' + esc(x.word) + '</span>';
        }).join(' ') + '</div>' : '') +
        (noHear ? '<div class="sp-tip">Скажи ещё раз ближе к микрофону и без фонового шума. Микрофон может не слышать сам по себе — ' +
          'тогда нажми ⌨️ и напечатай фразу: проверка будет по тексту.</div>' : '') +
      '</div>';
      if (audioUrl) {
        html += '<div class="sp-mine"><b>Мой голос:</b> <audio controls src="' + esc(audioUrl) + '"></audio></div>';
      }
      html += '<div class="sp-actions">' +
        '<button type="button" class="sp-primary" data-sp-next="1">' + (state.idx + 1 >= total ? 'К результату →' : 'Дальше →') + '</button>' +
        '<button type="button" class="sp-ghost" data-sp-again="1">Ещё раз</button>' +
      '</div>';
    }
    html += '</div>';
    html += '<div class="sp-sessionline">' + sessionLine() + '</div>';
    return html;
  }

  function pairsHtml() {
    var r = state.round;
    if (!r) return '';
    var p = r.pair;
    var html = '<div class="sp-bar"><div class="sp-bar-fill" style="width:' + Math.round(state.idx / state.queue.length * 100) + '%"></div></div>';
    html += '<div class="sp-topline">' +
      '<button type="button" class="sp-back" data-sp-quit="1">← Выйти</button>' +
      '<span class="sp-progress">' + (state.idx + 1) + ' / ' + state.queue.length + '</span>' +
      '<span class="sp-tag">👂 Минимальные пары</span>' +
      '</div>';

    html += '<div class="sp-card">';
    if (r.kind === 'listen') {
      html += '<div class="sp-hintline">Какой из двух звуков ты слышишь?</div>' +
        '<div class="sp-listen"><button type="button" class="sp-play" data-sp-say="' + esc(r.played) + '" title="Ещё раз">🔊</button>' +
        '<button type="button" class="sp-play sp-play-slow" data-sp-say-slow="' + esc(r.played) + '" title="Медленно">🐢</button></div>';
      html += '<div class="sp-pairbtns">' + [['a', p.a, p.ipaA, p.ruA], ['b', p.b, p.ipaB, p.ruB]].map(function (x) {
        return '<button type="button" class="sp-pairbtn' + (state.checked ? (state.picked === x[0] ? (x[1] === r.played ? ' ok' : ' bad') : '') : '') + '" data-sp-pick="' + x[0] + '">' +
          '<b>' + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span><i>' + esc(x[3]) + '</i></button>';
      }).join('') + '</div>';
    } else {
      html += '<div class="sp-hintline">Скажи это слово — и я определю, какое из двух ты сказал</div>' +
        '<div class="sp-target">' + esc(r.target) + '</div>' +
        '<div class="sp-ipa">' + esc(r.target === p.a ? p.ipaA : p.ipaB) + '</div>' +
        '<div class="sp-hint">' + esc(p.hint) + '</div>';
      html += micBlockHtml();
    }
    if (state.checked) {
      html += '<div class="sp-result ' + (state.result && state.result.ok ? 'ok' : 'bad') + '">' +
        '<div class="sp-verdict">' + (state.result && state.result.ok ? '✅ Верно!' : '❌ Мимо') + '</div>' +
        '<div class="sp-said">Правильно: <b>' + esc(r.answer) + '</b> · ' + esc(p.hint) + '</div>' +
        (state.transcript ? '<div class="sp-said"><b>Услышалось:</b> ' + esc(state.transcript) + '</div>' : '') +
      '</div>';
      if (audioUrl) html += '<div class="sp-mine"><b>Мой голос:</b> <audio controls src="' + esc(audioUrl) + '"></audio></div>';
      html += '<div class="sp-actions"><button type="button" class="sp-primary" data-sp-next="1">' +
        (state.idx + 1 >= state.queue.length ? 'К результату →' : 'Дальше →') + '</button>' +
        '<button type="button" class="sp-ghost" data-sp-again="1">Ещё раз</button></div>';
    }
    html += '</div>';
    html += '<div class="sp-sessionline">' + sessionLine() + '</div>';
    return html;
  }

  function resultHtml() {
    var s = state.session;
    var total = state.queue.length;
    var pct = total ? Math.round(s.ok / total * 100) : 0;
    var html = '<div class="sp-final">' +
      '<div class="sp-final-ring" style="--p:' + pct + '"><b>' + pct + '%</b><span>удачных</span></div>' +
      '<div><h2>' + (pct >= 80 ? '🏆 Отличное произношение!' : pct >= 50 ? '👍 Есть прогресс' : '💪 Тренируйся ещё') + '</h2>' +
      '<p>Правильно: <b>' + s.ok + '</b> из ' + total + '</p>' +
      '<p class="sp-help">Результаты ушли в общую память: то, что не получилось, вернётся в повторении и в «Слабых местах».</p></div>' +
      '</div>';
    if (s.miss.length) {
      html += '<div class="sp-group-cap" style="margin:12px 2px 8px;">Разбор</div><div class="sp-misses">';
      s.miss.forEach(function (m) {
        html += '<div class="sp-miss"><b>' + esc(m.en) + '</b>' + (m.ru ? '<span class="ru">' + esc(m.ru) + '</span>' : '') +
          '<button type="button" class="sp-mini" data-sp-say="' + esc(m.en) + '">🔊</button></div>';
      });
      html += '</div>';
    }
    html += '<div class="sp-actions">' +
      '<button type="button" class="sp-primary" data-sp-go="1">Ещё сессия</button>' +
      '<button type="button" class="sp-ghost" data-sp-setup="1">К настройкам</button></div>';
    return html;
  }

  /* ── рендер ────────────────────────────────────────────────────── */
  function render() {
    if (!rootEl) rootEl = document.getElementById('speechRoot');
    if (!rootEl) return;
    if (state.view === 'play') rootEl.innerHTML = playHtml();
    else if (state.view === 'result') rootEl.innerHTML = resultHtml();
    else rootEl.innerHTML = setupHtml();
  }

  /* ── сессии ────────────────────────────────────────────────────── */
  function begin() {
    state.session = { ok: 0, bad: 0, nohear: 0, miss: [] };
    state.checked = false; state.transcript = ''; state.result = null; state.micError = '';
    if (state.mode === 'pairs') {
      state.queue = [];
      for (var i = 0; i < 10; i++) {
        var p = pair();
        if (p) state.queue.push(p);
      }
    } else if (state.mode === 'text') {
      var texts = readTexts();
      if (!texts.length) return;
      state.queue = shuffle(texts).slice(0, Math.min(texts.length, state.size));
    } else {
      var pool = buildPool(state.mode);
      if (!pool.length) return;
      state.queue = shuffle(pool).slice(0, Math.min(state.size, pool.length));
    }
    state.idx = 0;
    prepareRound();
    state.view = 'play';
    render();
  }
  function prepareRound() {
    state.checked = false;
    state.transcript = '';
    state.result = null;
    state.selfMarked = false;
    state.noHear = false;
    state.readInfo = null;
    state.startedAt = 0;
    audioUrl = null;
    state.micError = '';
    if (state.mode === 'text') {
      var para = state.queue[state.idx];
      if (para) setTimeout(function () { speak(para.text); }, 250);
    } else if (state.mode === 'pairs') {
      var p = state.queue[state.idx];
      if (!p) return;
      // без распознавания «скажи и проверь» проверить нельзя — не даём тупик
      var kind = (SR && Math.random() < 0.5) ? 'say' : 'listen';
      state.picked = null;
      state.round = {
        pair: p,
        kind: kind,
        played: kind === 'listen' ? (Math.random() < 0.5 ? p.a : p.b) : '',
        target: kind === 'say' ? (Math.random() < 0.5 ? p.a : p.b) : '',
        answer: ''
      };
      state.round.answer = state.round.kind === 'listen' ? state.round.played : state.round.target;
      if (kind === 'listen') setTimeout(function () { speak(state.round.played); }, 250);
    } else {
      var it = state.queue[state.idx];
      if (it) setTimeout(function () { speak(it.en); }, 200);
    }
  }

  /* ── проверка ──────────────────────────────────────────────────── */
  function finishRound() {
    if (state.checked) return;
    state.transcript = finalText || state.transcript;
    state.checked = true;
    var heard = String(state.transcript || '').trim();

    // ничего не разобрали — это не «неверно», это «не расслышал»:
    // эталон не зачёркиваем, в ошибки и в память не пишем
    if (!heard) {
      state.noHear = true;
      state.session.nohear++;
      state.result = { statuses: [], acc: 0, correct: false, ok: false, noHear: true };
      if (state.mode === 'text') {
        var par = state.queue[state.idx];
        var secs = state.startedAt ? Math.max(1, Math.round((Date.now() - state.startedAt) / 1000)) : 0;
        var info0 = scoreReading({
          words: countWords(par && par.text), seconds: secs, heard: 0,
          sr: !!SR
        });
        info0.wpm = 0; info0.zone = 'none';   // речи не было — темп считать не из чего
        state.readInfo = info0;
      }
      stopAll();
      render();
      return;
    }

    if (state.mode === 'pairs') {
      var r = state.round;
      var ok = false;
      if (r.kind === 'listen') {
        ok = state.picked === (r.played === r.pair.a ? 'a' : 'b');
        r.answer = r.played;
      } else {
        // какое из двух слов ближе к тому, что услышалось
        var pa = compare(r.pair.a, state.transcript).acc || 0;
        var pb = compare(r.pair.b, state.transcript).acc || 0;
        var said = pa >= pb ? r.pair.a : r.pair.b;
        ok = said === r.target && (Math.max(pa, pb) > 0);
        r.answer = r.target;
      }
      state.result = { ok: ok };
      if (ok) { state.session.ok++; } else { state.session.bad++; state.session.miss.push({ en: r.pair.a + ' / ' + r.pair.b, ru: r.pair.hint }); }
      saveRound('pairs', ok, ok ? 100 : 0);
      remember({ en: r.pair.a + ' / ' + r.pair.b, ru: r.pair.hint }, ok);
    } else if (state.mode === 'text') {
      var para = state.queue[state.idx];
      var secs2 = state.startedAt ? Math.max(1, Math.round((Date.now() - state.startedAt) / 1000)) : 0;
      var heardWords = String(state.transcript || '').split(/\s+/).filter(function (w) { return /[a-z]/i.test(w); }).length;
      var info = scoreReading({
        words: countWords(para && para.text), seconds: secs2, heard: heardWords, sr: !!SR
      });
      state.readInfo = info;
      state.result = { statuses: [], acc: info.heardPct / 100, correct: info.good, ok: info.good };
      if (info.good) state.session.ok++; else state.session.bad++;
      saveRound('text', info.good, info.heardPct);
    } else {
      var it = state.queue[state.idx];
      var res = compare(it.en, state.transcript);
      var pct = Math.round((res.acc || 0) * 100);
      var good = res.correct || pct >= 70;
      state.result = res;
      state.result.ok = good;
      if (good) state.session.ok++; else { state.session.bad++; state.session.miss.push(it); }
      saveRound(state.mode, good, pct);
      remember(it, good);
    }
    stopAll();
    render();
  }

  function startTalk() {
    state.micError = '';
    audioUrl = null;
    state.transcript = '';
    startRecording().then(function (okRec) {
      var okRecog = startRecognition();
      if (!okRec && !okRecog) {
        state.micError = rcSupported() ? 'Не удалось начать запись.' : 'Браузер не даёт доступ к микрофону.';
        render();
        return;
      }
      render();
      // обновляем «живой» текст распознавания
      var tick = setInterval(function () {
        if (!recActive) { clearInterval(tick); return; }
        if (finalText && finalText !== state.transcript) { state.transcript = finalText; if (state.view === 'play') render(); }
      }, 400);
      state.startedAt = Date.now();
      // окно записи: слова и фразы — 6 секунд, абзац — по числу слов
      var ms = 6000;
      if (state.mode === 'text') {
        var par = state.queue[state.idx];
        ms = Math.max(8000, Math.round(countWords(par && par.text) / 90 * 60 * 1000) + 5000);
      }
      autoStopTimer = setTimeout(function () { stopTalk(); }, ms);
    });
  }
  function stopTalk() {
    clearTimeout(autoStopTimer);
    state.transcript = finalText || state.transcript;
    stopRecording();
    if (recognition && recActive) {
      try { recognition.stop(); } catch (e) {}
      // onend вызовет finishRound
      setTimeout(function () { if (!state.checked) finishRound(); }, 700);
    } else {
      setTimeout(function () { if (!state.checked) finishRound(); }, 250);
    }
  }

  function next() {
    if (state.idx + 1 >= state.queue.length) {
      state.view = 'result';
      render();
      return;
    }
    state.idx++;
    prepareRound();
    render();
  }

  /* ── события ───────────────────────────────────────────────────── */
  function bind() {
    rootEl.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest) return;
      var el;
      if ((el = t.closest('[data-sp-mode]'))) { state.mode = el.getAttribute('data-sp-mode'); render(); return; }
      if ((el = t.closest('[data-sp-size]'))) { state.size = parseInt(el.getAttribute('data-sp-size'), 10) || 10; render(); return; }
      if ((el = t.closest('[data-sp-sub]'))) { state.sub = el.getAttribute('data-sp-sub'); render(); return; }
      if ((el = t.closest('[data-sp-scene]'))) { state.scene = el.getAttribute('data-sp-scene'); render(); return; }
      if ((el = t.closest('[data-sp-src]'))) { state.textSource = el.getAttribute('data-sp-src'); render(); return; }
      if ((el = t.closest('[data-sp-level]'))) { state.level = el.getAttribute('data-sp-level'); render(); return; }
      if (t.closest('[data-sp-sounds]')) { state.soundsOpen = !state.soundsOpen; render(); return; }
      if (t.closest('[data-sp-into]')) { state.intoOpen = !state.intoOpen; render(); return; }
      if (t.closest('[data-sp-go]')) { begin(); return; }
      if (t.closest('[data-sp-setup]')) { state.view = 'setup'; render(); return; }
      if (t.closest('[data-sp-quit]')) { stopAll(); state.view = 'setup'; render(); return; }
      if ((el = t.closest('[data-sp-say]'))) { speak(el.getAttribute('data-sp-say')); return; }
      if ((el = t.closest('[data-sp-say-slow]'))) { speak(el.getAttribute('data-sp-say-slow'), true); return; }
      if (t.closest('[data-sp-talk]')) {
        if (recActive) stopTalk(); else startTalk();
        return;
      }
      if (t.closest('[data-sp-type]')) { state.typing = !state.typing; render(); return; }
      if (t.closest('[data-sp-type-check]')) {
        var inp = document.getElementById('spTypeInput');
        var typed = inp ? String(inp.value || '').trim() : '';
        if (!typed) { if (inp) inp.focus(); return; }
        state.transcript = typed;
        state.noHear = false;
        state.checked = false;
        finishRound();
        return;
      }
      if (t.closest('[data-sp-para-ru]')) { state.showRu = !state.showRu; render(); return; }
      if ((el = t.closest('[data-sp-self]'))) {
        var ok = el.getAttribute('data-sp-self') === '1';
        var it2 = state.queue[state.idx];
        state.result = { statuses: [], acc: ok ? 1 : 0, correct: ok, ok: ok };
        state.transcript = '';
        state.checked = true;
        state.selfMarked = true;
        if (ok) state.session.ok++; else { state.session.bad++; state.session.miss.push(it2); }
        saveRound(state.mode, ok, ok ? 100 : 0);
        remember(it2, ok);
        render();
        return;
      }
      if ((el = t.closest('[data-sp-pick]'))) {
        if (state.checked) return;
        state.picked = el.getAttribute('data-sp-pick');
        finishRound();
        speak(state.round.played);
        return;
      }
      if (t.closest('[data-sp-next]')) { stopAll(); next(); return; }
      if (t.closest('[data-sp-again]')) { stopAll(); prepareRound(); render(); return; }
    });
  }

  function init() {
    rootEl = document.getElementById('speechRoot');
    if (!rootEl) return;
    bind();
    render();
  }

  if (window.Nav) {
    Nav.register('speechRoot', {
      get: function () { return state.view !== 'setup' ? state.view : null; },
      back: function () { state.view = 'setup'; render(); },
      forward: function () { render(); }
    });
  }

  window.Speech = {
    render: render,
    preset: function (p) {
      p = p || {};
      if (p.mode) state.mode = p.mode;
      if (p.size) state.size = p.size;
      state.view = 'setup';
      render();
    },
    supported: function () { return { record: rcSupported(), recognition: !!SR }; },
    // проверяемая отдельно логика темпа (используется тестами и UI)
    scoreReading: scoreReading,
    paragraphs: function () { return (typeof READING_PARAGRAPHS !== 'undefined') ? READING_PARAGRAPHS : []; },
    readTexts: readTexts,
    poolSize: function (mode, opts) {
      var keep = { sub: state.sub, scene: state.scene, textSource: state.textSource, level: state.level };
      if (opts) { if (opts.sub) state.sub = opts.sub; if (opts.scene) state.scene = opts.scene;
        if (opts.textSource) state.textSource = opts.textSource; if (opts.level) state.level = opts.level; }
      var n = (mode === 'text') ? readTexts().length : buildPool(mode).length;
      state.sub = keep.sub; state.scene = keep.scene; state.textSource = keep.textSource; state.level = keep.level;
      return n;
    },
    schemes: function () { return (typeof INTONATION_SCHEMES !== 'undefined') ? INTONATION_SCHEMES : []; },
    stats: stats,
    state: function () { return state; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
