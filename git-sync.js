// ═══════════════════════════════════════════════════════════════════
// git-sync.js — «☁️ Архив в git»: сохранения уезжают в репозиторий
// ───────────────────────────────────────────────────────────────────
// Зачем: localStorage — это рабочая копия в браузере (быстро, но живёт
// только в этом браузере), а JSON-файл — снимок руками. Git — это архив:
// бесплатно, с историей версий, открывается с любого устройства.
//
// Что делает модуль:
//   • ⬆️ Отправить — кладёт сохранения, свои карточки шпаргалок и метку
//     времени в data/my-saves.json репозитория (через GitHub API);
//   • ⬇️ Забрать — читает файл из репозитория и объединяет с локальными
//     (по id: что новее, то и остаётся — ничего не теряется);
//   • авто-режим: после каждого нового сохранения тихо обновляет файл.
//
// Токен тот же, что у «Мой прогресс» (ключ ghProgressToken:v1) и хранится
// только в localStorage этого браузера.
//
// Публичное API (window.GitSync):
//   state()            — {token:bool, auto, lastPush, lastPull, busy}
//   push() / pull()    — обе возвращают Promise с {ok, added, error}
//   setAuto(bool)      — включить/выключить авто-отправку
//   setToken(str)      — сохранить токен (пустая строка — удалить)
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var REPO = 'meledy11/English';
  var BRANCH = 'main';
  var PATH = 'data/my-saves.json';
  var TOKEN_KEY = 'ghProgressToken:v1';
  var STATE_KEY = 'enGitSync:v1';
  function repoName() {
    var s = readState();
    var r = String(s.repo || REPO).trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/$/, '');
    return /^[\w.-]+\/[\w.-]+$/.test(r) ? r : REPO;
  }
  function api(path) { return 'https://api.github.com/repos/' + repoName() + '/contents/' + path; }

  var busy = false;
  var timer = null;

  /* ── состояние ─────────────────────────────────────────────────── */
  function readState() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(STATE_KEY) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') s = {};
    if (typeof s.auto !== 'boolean') s.auto = true;
    return s;
  }
  function writeState(patch) {
    var s = readState();
    Object.keys(patch || {}).forEach(function (k) { s[k] = patch[k]; });
    try { localStorage.setItem(STATE_KEY, JSON.stringify(s)); } catch (e) {}
    return s;
  }
  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; }
  }
  function setToken(t) {
    try {
      if (t) localStorage.setItem(TOKEN_KEY, String(t).trim());
      else localStorage.removeItem(TOKEN_KEY);
    } catch (e) {}
  }
  function state() {
    var s = readState();
    return { token: !!getToken(), auto: !!s.auto, lastPush: s.lastPush || '', lastPull: s.lastPull || '', busy: busy,
      repo: repoName(), appRepo: REPO, isPublicRisk: repoName() === REPO };
  }

  /* ── GitHub API ────────────────────────────────────────────────── */
  function headers(token) {
    return {
      'Authorization': 'Bearer ' + token,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    };
  }
  function b64(str) { return btoa(unescape(encodeURIComponent(str))); }
  function b64dec(str) { return decodeURIComponent(escape(atob(String(str).replace(/\s/g, '')))); }

  function ghGet(path, token) {
    return fetch(api(path) + '?ref=' + BRANCH + '&cb=' + Date.now(), { headers: headers(token), cache: 'no-store' })
      .then(function (r) {
        if (r.status === 404) return null;
        if (r.status === 401 || r.status === 403) throw new Error('токен не подошёл или нет прав Contents: write');
        if (!r.ok) throw new Error('чтение ' + path + ' → ' + r.status);
        return r.json().then(function (j) {
          return { text: j.content ? b64dec(j.content) : '', sha: j.sha, size: j.size };
        });
      });
  }
  function ghPut(path, text, message, token, sha) {
    var body = { message: message, content: b64(text), branch: BRANCH };
    if (sha) body.sha = sha;
    return fetch(api(path), {
      method: 'PUT',
      headers: Object.assign({ 'Content-Type': 'application/json' }, headers(token)),
      body: JSON.stringify(body)
    }).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (t) {
          var msg = '';
          try { msg = JSON.parse(t).message || ''; } catch (e) {}
          throw new Error('запись → ' + r.status + (msg ? ' · ' + msg : ''));
        });
      }
      return r.json();
    });
  }

  /* ── что именно уезжает в git ───────────────────────────────────── */
  function payload() {
    var artifacts = [];
    try { artifacts = (window.AI && AI.artifacts) ? AI.artifacts() : []; } catch (e) {}
    var cards = null;
    try { cards = JSON.parse(localStorage.getItem('enMyCards:v1') || 'null'); } catch (e) { cards = null; }
    var words = [];
    try {
      if (window.Memory && Memory.allCards) {
        words = Memory.allCards().filter(function (c) { return c && (c.type === 'word' || c.type === 'new'); })
          .map(function (c) { return { en: c.en, ru: c.ru, note: c.note, box: c.box, due: c.due }; });
      }
    } catch (e) {}
    return {
      app: 'english-cards',
      format: 'my-saves/v1',
      savedAt: new Date().toISOString(),
      summary: {
        artifacts: artifacts.length,
        myCards: cards ? Object.keys(cards).reduce(function (n, k) { return n + (Array.isArray(cards[k]) ? cards[k].length : 0); }, 0) : 0,
        words: words.length
      },
      artifacts: artifacts,
      myCards: cards || {},
      words: words
    };
  }

  /* ── отправка ──────────────────────────────────────────────────── */
  var OK_KEY = 'enGitSync:publicOk';
  function push(opts) {
    opts = opts || {};
    var token = getToken();
    if (!token) return Promise.resolve({ ok: false, error: 'Нет токена — вставь его в «☁️ Архив в git».' });
    // публичный репозиторий приложения: письма и эссе станут доступны по ссылке
    if (repoName() === REPO && !opts.force) {
      var ok = '';
      try { ok = sessionStorage.getItem(OK_KEY) || ''; } catch (e) {}
      if (!ok) {
        return Promise.resolve({
          ok: false, needsConfirm: true,
          error: 'Архив попадёт в ПУБЛИЧНЫЙ репозиторий ' + REPO + ' — его сможет прочитать любой. ' +
                 'Лучше закрытый репозиторий. Нажми ещё раз, если всё равно хочешь отправить сюда.'
        });
      }
    }
    if (busy && !opts.force) return Promise.resolve({ ok: false, error: 'уже идёт отправка' });
    busy = true;
    var data = payload();
    var text = JSON.stringify(data, null, 2);
    return ghGet(PATH, token)
      .then(function (file) {
        return ghPut(PATH, text,
          'saves: ' + data.summary.artifacts + ' наработок · ' + new Date().toLocaleString('ru-RU'),
          token, file ? file.sha : null);
      })
      .then(function () {
        busy = false;
        writeState({ lastPush: new Date().toISOString() });
        return { ok: true, count: data.summary.artifacts, myCards: data.summary.myCards, words: data.summary.words };
      })
      .catch(function (e) {
        busy = false;
        return { ok: false, error: (e && e.message) || 'не получилось отправить' };
      });
  }

  /* ── приём и объединение ───────────────────────────────────────── */
  function pull() {
    var token = getToken();
    if (!token) return Promise.resolve({ ok: false, error: 'Нет токена — вставь его в «☁️ Архив в git».' });
    if (busy) return Promise.resolve({ ok: false, error: 'уже идёт обмен' });
    busy = true;
    return ghGet(PATH, token)
      .then(function (file) {
        if (!file || !file.text) throw new Error('в репозитории ещё нет архива — сначала отправь');
        var remote = JSON.parse(file.text);
        var added = merge(remote);
        busy = false;
        writeState({ lastPull: new Date().toISOString() });
        return { ok: true, added: added };
      })
      .catch(function (e) {
        busy = false;
        return { ok: false, error: (e && e.message) || 'не получилось забрать' };
      });
  }

  // объединяем: одинаковые id — берём более свежую версию, остальное добавляем
  function merge(remote) {
    var added = 0;

    // 1. наработки
    var key = 'enAI:saved:v1';
    var local = [];
    try { local = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { local = []; }
    if (!Array.isArray(local)) local = [];
    var byId = {};
    local.forEach(function (a) { if (a && a.id) byId[a.id] = a; });
    (remote.artifacts || []).forEach(function (a) {
      if (!a || !a.id) return;
      var cur = byId[a.id];
      var newer = (a.editedAt || a.at || 0) > (cur ? (cur.editedAt || cur.at || 0) : 0);
      if (!cur) { local.push(a); byId[a.id] = a; added++; }
      else if (newer) { byId[a.id] = a; added++; }
    });
    var merged = Object.keys(byId).map(function (k) { return byId[k]; })
      .sort(function (x, y) { return (y.editedAt || y.at || 0) - (x.editedAt || x.at || 0); });
    try { localStorage.setItem(key, JSON.stringify(merged)); } catch (e) {}

    // 2. свои карточки шпаргалок
    try {
      var mine = JSON.parse(localStorage.getItem('enMyCards:v1') || '{}') || {};
      Object.keys(remote.myCards || {}).forEach(function (sec) {
        var list = Array.isArray(mine[sec]) ? mine[sec] : [];
        var ids = {};
        list.forEach(function (x) { ids[x.id] = 1; });
        (remote.myCards[sec] || []).forEach(function (x) {
          if (x && x.id && !ids[x.id]) { list.push(x); added++; }
        });
        mine[sec] = list;
      });
      localStorage.setItem('enMyCards:v1', JSON.stringify(mine));
    } catch (e) {}

    try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
    return added;
  }

  /* ── авто-отправка после изменений ─────────────────────────────── */
  function schedule() {
    var s = readState();
    if (!s.auto || !getToken()) return;
    if (repoName() === REPO) return;          // в публичный репозиторий сами не отправляем
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { timer = null; push().then(function () {}); }, 9000);
  }

  document.addEventListener('en-progress-refresh', schedule);
  document.addEventListener('en-my-cards', schedule);
  window.addEventListener('online', function () { if (readState().auto && getToken()) schedule(); });

  function setAuto(v) { writeState({ auto: !!v }); return !!v; }
  function setRepo(r) {
    var clean = String(r || '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/$/, '');
    writeState({ repo: /^[\w.-]+\/[\w.-]+$/.test(clean) ? clean : REPO });
    return repoName();
  }

  /* ── авто-приём при открытии (новое устройство / после чистки) ───── */
  var PULL_KEY = 'enGitSync:pullAt';
  function autoPull() {
    var token = getToken();
    if (!token) return;
    var s = readState();
    var localCount = 0;
    try { localCount = (window.AI && AI.artifacts) ? AI.artifacts().length : 0; } catch (e) {}
    // тянем, если включено авто ИЛИ локально пусто (значит, устройство новое)
    if (!s.auto && localCount > 0) return;
    // не чаще раза в 6 часов за сессию
    var last = 0;
    try { last = Number(sessionStorage.getItem(PULL_KEY) || 0); } catch (e) {}
    if (Date.now() - last < 6 * 3600 * 1000) return;
    try { sessionStorage.setItem(PULL_KEY, String(Date.now())); } catch (e) {}
    pull().then(function (r) {
      if (!r.ok || !r.added) return;
      if (window.Guard && Guard.toast) {
        Guard.toast('☁️ Из архива git добавлено: ' + r.added, { action: 'Открыть сохранения',
          onAction: function () { try { switchTab('tab35'); } catch (e) {} } });
      } else {
        try { document.dispatchEvent(new CustomEvent('en-git-pulled', { detail: r })); } catch (e) {}
      }
    });
  }
  window.addEventListener('load', function () { setTimeout(autoPull, 3500); });

  window.GitSync = {
    state: state,
    push: push,
    pull: pull,
    setAuto: setAuto,
    setRepo: setRepo,
    allowPublic: function (v) {
      try {
        if (v) sessionStorage.setItem(OK_KEY, '1');
        else sessionStorage.removeItem(OK_KEY);
      } catch (e) {}
    },
    repoName: repoName,
    autoPull: autoPull,
    setToken: setToken,
    getToken: getToken,
    merge: merge,
    payload: payload,
    path: PATH,
    repo: REPO
  };
})();
