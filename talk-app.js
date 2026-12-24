// ═══════════════════════════════════════════════════════════════════
// talk-app.js — вкладка «🗣 ИИ-собеседник»
// ───────────────────────────────────────────────────────────────────
// ИИ играет роль (бариста, врач, HR, стойка отеля, коллега, полиция),
// ведёт живой разговор по-английски и мягко правит твои реплики.
// В конце — разбор: уровень, ошибки (можно сразу отправить в повторение),
// полезные фразы из диалога и советы.
// Нужен ключ DeepSeek (панель «🤖 ИИ»). Без ключа вкладка показывает,
// из чего состоит диалог, и просит ключ — ничего не ломается.
// Диалог хранится в localStorage `enTalk:v1`.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var KEY = 'enTalk:v1';
  var root = null;
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || window.mozSpeechRecognition;

  var SCENES = [
    { id: 'cafe', emoji: '☕', title: 'В кофейне', role: 'бариста', goal: 'Закажи напиток и что-нибудь поесть, спроси про размер и оплату' },
    { id: 'doctor', emoji: '🩺', title: 'У врача', role: 'врач', goal: 'Расскажи, что болит, как давно и на что жалуешься' },
    { id: 'job', emoji: '💼', title: 'Собеседование', role: 'HR-менеджер', goal: 'Расскажи о себе, опыте и почему хочешь эту работу' },
    { id: 'hotel', emoji: '🏨', title: 'Стойка отеля', role: 'администратор отеля', goal: 'Заселись: бронь, номер, завтрак, поздний выезд' },
    { id: 'smalltalk', emoji: '🤝', title: 'Small talk с коллегой', role: 'коллега', goal: 'Поболтай о выходных, погоде и планах' },
    { id: 'airport', emoji: '✈️', title: 'В аэропорту', role: 'сотрудник стойки регистрации', goal: 'Зарегистрируйся, сдай багаж, спроси про гейт' },
    { id: 'free', emoji: '💬', title: 'Свободный диалог', role: 'друг-собеседник', goal: 'О чём угодно: впиши свою тему (или выбери подсказку) — ИИ подстроится и будет говорить с тобой именно об этом' }
  ];

  // подсказки тем для свободного диалога
  var FREE_TOPICS = [
    'мои выходные', 'путешествия и страны', 'кино и сериалы', 'работа и карьера',
    'еда и готовка', 'спорт и тренировки', 'музыка', 'мечты и планы на год',
    'гаджеты и техника', 'семья и друзья', 'учёба и английский', 'погода и времена года'
  ];

  var state = { scene: null, level: 'A2', topic: '', msgs: [], busy: false, review: null, err: '', listening: false };

  function escD(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function sayAttr(t) { return esc(String(t || '').replace(/\s+/g, ' ').trim().slice(0, 240)); }
  function sayBtn(t) {
    if (!t) return '';
    return '<button type="button" class="tk-say" data-say="' + sayAttr(t) + '" title="Прослушать">🔊</button>';
  }
  function sceneById(id) {
    for (var i = 0; i < SCENES.length; i++) if (SCENES[i].id === id) return SCENES[i];
    return null;
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ scene: state.scene, level: state.level, topic: state.topic, msgs: state.msgs.slice(-40), review: state.review }));
    } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
  }
  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!s || typeof s !== 'object') return;
    state.scene = s.scene || null;
    state.level = s.level || 'A2';
    state.topic = s.topic || '';
    state.msgs = Array.isArray(s.msgs) ? s.msgs : [];
    state.review = s.review || null;
  }
  function hasKey() { return !!(window.AI && AI.hasKey && AI.hasKey()); }

  /* ── вёрстка ───────────────────────────────────────────────────── */
  function pickerHtml() {
    var h = '<div class="tk-head"><div class="tk-head-ico">🗣</div><div>' +
      '<h2>ИИ-собеседник — говори по-английски</h2>' +
      '<p>Выбери ситуацию — ИИ сыграет вторую роль: будет отвечать по-английски, задавать вопросы ' +
      'и мягко править твои реплики. Или включи <b>свободный диалог</b> и говори на любую тему: ' +
      'моя работа, сериалы, планы на лето — ИИ подстроится. Можно печатать или говорить 🎤. ' +
      'В конце — разбор диалога, а ошибки одной кнопкой уходят в повторение (SRS).</p></div></div>';
    h += '<div class="tk-scenes">';
    SCENES.forEach(function (s) {
      h += '<button type="button" class="tk-scene" data-scene="' + s.id + '">' +
        '<span class="tk-scene-ico">' + s.emoji + '</span>' +
        '<span class="tk-scene-title">' + esc(s.title) + '</span>' +
        '<span class="tk-scene-goal">' + esc(s.goal) + '</span></button>';
    });
    h += '</div>';
    h += '<div class="tk-freetopic"><div class="tk-freetopic-h">💬 Свободный диалог — о чём поговорим?</div>' +
      '<div class="tk-freetopic-row"><input type="text" id="tkTopic" class="tk-topic-input" autocomplete="off" ' +
      'placeholder="любая тема: «моя работа», «сериалы», «планы на лето»…" value="' + escD(state.topic) + '">' +
      '<button type="button" class="tk-btn primary" data-free-start="1">Начать диалог →</button></div>' +
      '<div class="tk-topic-chips">' + FREE_TOPICS.map(function (t) {
        return '<button type="button" class="tk-topic-chip" data-topic="' + escD(t) + '">' + escD(t) + '</button>';
      }).join('') + '</div>' +
      '<div class="tk-freetopic-hint">ИИ будет говорить с тобой по-английски на эту тему, поправлять реплики и задавать вопросы. Без темы — просто начнёт с вопроса о тебе.</div></div>';
    h += '<div class="tk-levels"><span>Уровень: </span>';
    ['A1', 'A2', 'B1', 'B2'].forEach(function (l) {
      h += '<button type="button" class="tk-lvl' + (state.level === l ? ' on' : '') + '" data-lvl="' + l + '">' + l + '</button>';
    });
    h += '</div>';
    if (!hasKey()) {
      h += '<div class="tk-note">🔑 Для собеседника нужен API-ключ DeepSeek — он вставляется в панели ' +
        '«🤖 ИИ» в верхней строке и хранится только в этом браузере.</div>';
    }
    return h;
  }

  function chatHtml() {
    var sc = sceneById(state.scene) || { emoji: '🗣', title: 'Диалог', role: 'собеседник' };
    var h = '<div class="tk-bar">' +
      '<button type="button" class="tk-back" id="tkBack" title="Выбрать другую ситуацию">⬅</button>' +
      '<div class="tk-bar-title">' + sc.emoji + ' ' + esc(sc.title) +
      ' <span class="tk-bar-role">· я ' + esc(sc.role) + '</span>' +
      (sc.id === 'free' && state.topic ? ' <span class="tk-bar-topic">· тема: ' + esc(state.topic) + '</span>' : '') + '</div>' +
      '<button type="button" class="tk-btn ghost" id="tkReset">🔄 Заново</button>' +
      '<button type="button" class="tk-btn ghost" id="tkSave"' + (state.msgs.length < 2 ? ' disabled' : '') + ' title="Диалог уйдёт в наработки: его можно найти поиском (Ctrl/⌘ + K) и удалить">💾 В наработки</button>' +
      '<button type="button" class="tk-btn primary" id="tkReview"' + (state.msgs.length < 2 ? ' disabled' : '') + '>📊 Разбор диалога</button>' +
      '</div>';

    h += '<div class="tk-chat" id="tkChat">';
    if (!state.msgs.length) {
      h += '<div class="tk-loading">🤖 Собеседник собирается с мыслями…</div>';
    }
    state.msgs.forEach(function (m) {
      if (m.who === 'me') {
        h += '<div class="tk-m tk-mine"><div class="tk-bubble">' + esc(m.en) + '</div>' +
          (m.fix && m.fix.should ? '<div class="tk-fix">✅ <b>' + esc(m.fix.should) + '</b>' +
            (m.fix.why ? '<span> — ' + esc(m.fix.why) + '</span>' : '') + '</div>' : '') +
          '</div>';
      } else {
        h += '<div class="tk-m"><div class="tk-bubble">' + sayBtn(m.en) + esc(m.en) + '</div>' +
          (m.ru ? '<div class="tk-ru">' + esc(m.ru) + '</div>' : '') +
          (m.task ? '<div class="tk-task">💬 ' + esc(m.task) + '</div>' : '') +
          '</div>';
      }
    });
    if (state.busy) h += '<div class="tk-m"><div class="tk-bubble tk-typing">…</div></div>';
    h += '</div>';

    h += '<div class="tk-inputrow">' +
      '<textarea id="tkInput" class="tk-input" rows="2" placeholder="Твоя реплика по-английски… (Ctrl+Enter — отправить)"></textarea>' +
      (SR ? '<button type="button" class="tk-mic" id="tkMic" title="Сказать голосом">🎤</button>' : '') +
      '<button type="button" class="tk-send" id="tkSend"' + (state.busy ? ' disabled' : '') + '>Отправить</button>' +
      '</div>';
    if (state.err) h += '<div class="tk-err">⚠ ' + esc(state.err) + '</div>';

    if (state.review) h += reviewHtml(state.review);
    return h;
  }

  function reviewHtml(r) {
    if (!r) return '';
    if (r.raw) return '<div class="tk-card"><div class="tk-sec">📊 Разбор</div><div class="tk-raw">' + esc(r.raw).replace(/\n/g, '<br>') + '</div></div>';
    var h = '<div class="tk-card"><div class="tk-sec">📊 Разбор диалога</div>';
    if (r.level) h += '<span class="tk-lvl-badge">' + esc(r.level) + '</span> ';
    if (r.summary) h += '<span class="tk-sum-text">' + esc(r.summary) + '</span>';
    h += '</div>';

    if (r.mistakes && r.mistakes.length) {
      h += '<div class="tk-card"><div class="tk-sec">❗ Ошибки — можно сразу в повторение</div>';
      r.mistakes.forEach(function (m) {
        if (!m || !m.should) return;
        h += '<div class="tk-mist"><div class="tk-mist-top">' +
          (m.was ? '<s>' + esc(m.was) + '</s> → ' : '') + '✅ <b>' + esc(m.should) + '</b></div>' +
          (m.why ? '<div class="tk-mist-why">' + esc(m.why) + '</div>' : '') +
          '<div class="tk-mist-btns">' + sayBtn(m.should) +
          '<button type="button" class="tk-btn tiny" data-tk-srs="' + sayAttr(m.should) + '" data-tk-srs-why="' + sayAttr(m.why || '') + '">📌 В повтор</button>' +
          '</div></div>';
      });
      h += '</div>';
    } else {
      h += '<div class="tk-card"><div class="tk-sec">✅ Ошибок не нашлось</div></div>';
    }
    if (r.useful && r.useful.length) {
      h += '<div class="tk-card"><div class="tk-sec">💎 Фразы из диалога</div>';
      r.useful.forEach(function (u) {
        if (!u || !u.en) return;
        h += '<div class="tk-useful">' + sayBtn(u.en) + '<b>' + esc(u.en) + '</b>' +
          (u.ru ? ' — ' + esc(u.ru) : '') + '</div>';
      });
      h += '</div>';
    }
    if (r.advice && r.advice.length) {
      h += '<div class="tk-card"><div class="tk-sec">💡 Что тренировать</div><ul class="tk-tips">' +
        r.advice.filter(Boolean).map(function (a) { return '<li>' + esc(typeof a === 'string' ? a : (a.text || '')) + '</li>'; }).join('') +
        '</ul></div>';
    }
    if (state.reviewArtId) {
      h += '<div class="tk-card tk-savebar">💾 <b>Разбор сохранён</b>' +
        '<button type="button" class="vault-btn is-saved" data-saved-id="' + esc(state.reviewArtId) + '">открыть</button>' +
        '<span class="tk-savehint">он в «💾 Моих сохранениях» вместе с диалогом</span></div>';
    }
    return h;
  }

  function render() {
    if (!root) return;
    root.innerHTML = state.scene ? chatHtml() : pickerHtml();
    wire();
  }

  /* ── действия ──────────────────────────────────────────────────── */
  // описание роли для ИИ: в свободном диалоге — тема ученика
  function sceneContext(sc) {
    if (!sc) return 'собеседник';
    if (sc.id === 'free') {
      var t = String(state.topic || '').trim();
      return 'дружелюбный собеседник для свободного разговора на любую тему' +
        (t ? '. Тема, выбранная учеником: «' + t + '» — держись её, задавай открытые вопросы по теме'
           : '. Тему пусть ученик предложит сам: начни с простого вопроса о нём и подхвати его тему');
    }
    return sc.role + ' — ' + sc.title + ' (цель ученика: ' + sc.goal + ')';
  }

  function start(sceneId, topic) {
    if (typeof topic === 'string') state.topic = topic;
    state.scene = sceneId;
    state.msgs = [];
    state.review = null;
    state.err = '';
    if (sceneId !== 'free') state.topic = state.topic || '';
    render();
    if (!hasKey()) {
      state.msgs = [];
      state.scene = sceneId;
      save();
      try { AI.askKey ? AI.askKey() : (AI.toggle(true), AI.requireKey()); } catch (e) {}
      render();
      return;
    }
    state.busy = true; render(); save();
    var sc = sceneById(sceneId);
    AI.talkStart(sceneContext(sc), state.level).then(function (d) {
      var data = (d && d.data) || d || {};
      state.busy = false;
      if (data.raw) { state.msgs.push({ who: 'ai', en: String(data.raw).trim(), ru: '' }); }
      else state.msgs.push({ who: 'ai', en: data.en || 'Hello! How can I help you?', ru: data.ru || '', task: data.task || '' });
      save(); render();
    }).catch(function (e) {
      state.busy = false; state.err = e.message; render();
    });
  }

  function send() {
    var ta = root.querySelector('#tkInput');
    var text = ta ? String(ta.value || '').trim() : '';
    if (!text || state.busy) return;
    state.err = '';
    state.msgs.push({ who: 'me', en: text });
    if (ta) ta.value = '';
    state.busy = true; render();
    var sc = sceneById(state.scene) || { role: 'собеседник' };
    var hist = state.msgs.slice(0, -1);
    AI.talkReply(hist, text, sceneContext(sc), state.level).then(function (d) {
      var data = (d && d.data) || d || {};
      state.busy = false;
      var last = state.msgs[state.msgs.length - 1];
      if (last && last.who === 'me' && data.fix && data.fix.should) last.fix = data.fix;
      if (data.raw) state.msgs.push({ who: 'ai', en: String(data.raw).trim(), ru: '' });
      else state.msgs.push({ who: 'ai', en: data.reply_en || '…', ru: data.reply_ru || '', task: data.tip || '' });
      save(); render();
    }).catch(function (e) {
      state.busy = false; state.err = e.message; render();
    });
  }

  function review() {
    if (state.busy) return;
    var mine = state.msgs.filter(function (m) { return m.who === 'me'; });
    if (!mine.length) { state.err = 'Скажи хотя бы одну реплику — тогда будет что разбирать.'; render(); return; }
    state.busy = true; state.err = ''; render();
    var sc = sceneById(state.scene) || { title: 'диалог' };
    AI.talkReview(state.msgs, sc.title).then(function (d) {
      state.busy = false;
      state.review = (d && d.data) || d || null;
      if (window.AI && AI.saveArt && state.review) {
        var revBody = (window.AI.objToText ? AI.objToText(state.review) : '') ||
          ('Диалог: ' + state.msgs.map(function (m) { return (m.who === 'me' ? '— ' : 'AI: ') + m.en; }).join('\n'));
        var artRev = AI.saveArt('ai', 'Разбор диалога: ' + (sc.title || 'разговор'), revBody + '\n\n**Диалог:**\n' +
          state.msgs.map(function (m) { return (m.who === 'me' ? '— ' : 'AI: ') + m.en; }).join('\n'), 'tab30');
        state.reviewArtId = artRev && artRev.id || '';
      }
      save(); render();
      var el = root.querySelector('.tk-card');
      if (el) { try { el.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {} }
    }).catch(function (e) {
      state.busy = false; state.err = e.message; render();
    });
  }

  var rec = null;
  function mic() {
    if (!SR) return;
    if (state.listening && rec) { try { rec.stop(); } catch (e) {} return; }
    rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    state.listening = true;
    var micBtn = root.querySelector('#tkMic');
    if (micBtn) { micBtn.classList.add('on'); micBtn.textContent = '⏹'; }
    rec.onresult = function (e) {
      var txt = '';
      for (var i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript + ' ';
      var ta = root.querySelector('#tkInput');
      if (ta) ta.value = (ta.value + ' ' + txt).trim();
    };
    rec.onerror = function (e) {
      state.err = 'Микрофон не сработал (' + (e.error || 'ошибка') + '). Можно просто напечатать.';
      render();
    };
    rec.onend = function () {
      state.listening = false;
      var b = root.querySelector('#tkMic');
      if (b) { b.classList.remove('on'); b.textContent = '🎤'; }
    };
    try { rec.start(); } catch (e) {}
  }

  function toSrs(en, why) {
    if (!window.Memory || !en) return;
    Memory.record({ en: en, ru: why || '', type: 'phrase' }, 'bad');
    var b = root.querySelector('[data-tk-srs="' + en.replace(/"/g, '&quot;') + '"]');
    if (b) { b.textContent = '✅ В повторении'; b.disabled = true; }
  }

  function wire() {
    root.querySelectorAll('[data-scene]').forEach(function (b) {
      b.addEventListener('click', function () { start(b.getAttribute('data-scene')); });
    });
    var ti = root.querySelector('#tkTopic');
    if (ti) {
      ti.addEventListener('input', function () { state.topic = ti.value; });
      ti.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); start('free', ti.value); }
      });
    }
    root.querySelectorAll('[data-free-start]').forEach(function (b) {
      b.addEventListener('click', function () {
        var inp = root.querySelector('#tkTopic');
        start('free', inp ? inp.value : state.topic);
      });
    });
    root.querySelectorAll('[data-topic]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-topic') || '';
        state.topic = t;
        var inp = root.querySelector('#tkTopic');
        if (inp) inp.value = t;
        start('free', t);
      });
    });
    root.querySelectorAll('[data-lvl]').forEach(function (b) {
      b.addEventListener('click', function () { state.level = b.getAttribute('data-lvl'); save(); render(); });
    });
    var back = root.querySelector('#tkBack');
    if (back) back.addEventListener('click', function () { state.scene = null; save(); render(); });
    var reset = root.querySelector('#tkReset');
    if (reset) reset.addEventListener('click', function () { start(state.scene); });
    var rv = root.querySelector('#tkReview');
    if (rv) rv.addEventListener('click', review);
    var sv = root.querySelector('#tkSave');
    if (sv) sv.addEventListener('click', saveDialogArt);

    function saveDialogArt() {
      if (!state.msgs.length) return;
      if (sv.getAttribute('data-saved-id')) { if (window.AI && AI.openSaved) AI.openSaved(sv.getAttribute('data-saved-id')); return; }
      var sc = sceneById(state.scene) || { title: 'разговор' };
      var body = (state.topic ? '**Тема:** ' + state.topic + '\n' : '') +
        state.msgs.map(function (m) {
          return (m.who === 'me' ? '— ' : 'AI: ') + m.en +
            (m.ru ? ' — ' + m.ru : '') +
            (m.fix && m.fix.should ? '\n  ✅ ' + m.fix.should + (m.fix.why ? ' — ' + m.fix.why : '') : '');
        }).join('\n');
      if (window.AI && AI.saveArt) {
        var artDlg = AI.saveArt('ai', 'Диалог: ' + (state.topic || sc.title || 'разговор'), body, 'tab30');
        if (artDlg && artDlg.id) {
          sv.setAttribute('data-saved-id', artDlg.id);
          sv.textContent = '💾 сохранено · открыть';
          sv.setAttribute('title', 'Уже в «Моих сохранениях» — нажми, чтобы открыть');
        }
      }
    }
    var sendBtn = root.querySelector('#tkSend');
    if (sendBtn) sendBtn.addEventListener('click', send);
    var micBtn = root.querySelector('#tkMic');
    if (micBtn) micBtn.addEventListener('click', mic);
    var ta = root.querySelector('#tkInput');
    if (ta) {
      ta.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); send(); }
      });
      ta.focus();
    }
    root.querySelectorAll('[data-tk-srs]').forEach(function (b) {
      b.addEventListener('click', function () { toSrs(b.getAttribute('data-tk-srs'), b.getAttribute('data-tk-srs-why')); });
    });
  }

  function onClick(e) {
    var s = e.target.closest ? e.target.closest('[data-say]') : null;
    if (s) {
      e.preventDefault();
      var t = s.getAttribute('data-say');
      if (t && window.speakText) speakText(t);
    }
  }

  function boot() {
    root = document.getElementById('talkRoot');
    if (!root) return;
    load();
    root.addEventListener('click', onClick);
    render();
  }

  // ⬅ из диалога возвращает к выбору ситуации/темы
  if (window.Nav) {
    Nav.register('talkRoot', {
      get: function () { return state.scene ? 'chat' : null; },
      back: function () { state.scene = null; save(); render(); },
      forward: function () { if (state.msgs.length) { render(); } }
    });
  }

  window.Talk = {
    render: function () { if (!root) root = document.getElementById('talkRoot'); render(); },
    state: function () { return { scene: state.scene, topic: state.topic, msgs: state.msgs.length, busy: state.busy }; },
    topics: FREE_TOPICS,
    startFree: function (topic) { start('free', topic || ''); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
