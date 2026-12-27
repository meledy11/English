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
  // архив живёт в отдельной ветке: коммиты сохранений не заставляют Vercel
  // пересобирать сайт (main = только код, saves = только данные)
  var BRANCH = 'saves';
  var BRANCH_FALLBACK = 'main';       // откуда взять архив, если в saves ещё пусто
  var branchReady = false;
  var PATH = 'data/my-saves.json';
  // ветка-архив не должна собираться на Vercel: иначе каждый коммит сохранений
  // съедает дневной лимит сборок. На main это правило уже есть в vercel.json,
  // но ветка saves могла быть создана раньше — поэтому дописываем файл и туда.
  var GUARD_PATH = 'vercel.json';
  // «*» не матчит имена со слэшем, поэтому нужны оба catch-all: * и **
  var GUARD_TEXT = JSON.stringify({
    '$schema': 'https://openapi.vercel.sh/vercel.json',
    git: { deploymentEnabled: { '*': false, '**': false, main: true } }
  }, null, 2) + '\n';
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
      remote: s.remote || null,
      autoProgress: s.autoProgress !== false,
      lastProgressAt: s.lastProgressAt || '',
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

  function ghGet(path, token, branch) {
    return fetch(api(path) + '?ref=' + (branch || BRANCH) + '&cb=' + Date.now(), { headers: headers(token), cache: 'no-store' })
      .then(function (r) {
        if (r.status === 404) return null;
        if (r.status === 401 || r.status === 403) throw new Error('токен не подошёл или нет прав Contents: write');
        if (!r.ok) throw new Error('чтение ' + path + ' → ' + r.status);
        return r.json().then(function (j) {
          return { text: j.content ? b64dec(j.content) : '', sha: j.sha, size: j.size };
        });
      });
  }
  /** ветки saves может не быть — создаём её от main один раз */
  function ghBranchApi() { return 'https://api.github.com/repos/' + repoName(); }
  function ensureBranch(token) {
    if (branchReady) return Promise.resolve(true);
    return fetch(ghBranchApi() + '/branches/' + BRANCH, { headers: headers(token), cache: 'no-store' })
      .then(function (r) {
        if (r.ok) { branchReady = true; return true; }
        return fetch(ghBranchApi() + '/git/ref/heads/' + BRANCH_FALLBACK, { headers: headers(token), cache: 'no-store' })
          .then(function (r2) { return r2.ok ? r2.json() : null; })
          .then(function (j) {
            var sha = j && j.object && j.object.sha;
            if (!sha) throw new Error('нет ветки ' + BRANCH_FALLBACK + ' — не от чего создать ' + BRANCH);
            return fetch(ghBranchApi() + '/git/refs', {
              method: 'POST',
              headers: Object.assign({ 'Content-Type': 'application/json' }, headers(token)),
              body: JSON.stringify({ ref: 'refs/heads/' + BRANCH, sha: sha })
            });
          })
          .then(function (r3) {
            if (r3 && !r3.ok) {
              return r3.text().then(function (t) {
                if (/already exists/i.test(t)) { branchReady = true; return true; }
                throw new Error('не смог создать ветку ' + BRANCH + ': ' + t.slice(0, 120));
              });
            }
            branchReady = true;
            return true;
          });
      });
  }

  function ghPut(path, text, message, token, sha) {
    return ensureBranch(token).then(function () { return ghPutRaw(path, text, message, token, sha); });
  }
  function ghPutRaw(path, text, message, token, sha) {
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

  /* ветка-архив: один раз кладём в неё vercel.json с запретом сборок.
     Одна общая операция на всю сессию — параллельные отправки не подерутся за файл. */
  /* ── защита ключей: ни один токен не должен уехать в git ───────────
     Чистим текст архива перед коммитом и, если что-то похожее на ключ
     всё-таки осталось, отправку не делаем вовсе. */
  var SECRET_RX = /(sk-ant-[A-Za-z0-9_\-]{16,}|sk-[A-Za-z0-9_\-]{20,}|github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|Bearer\s+[A-Za-z0-9._\-]{20,})/;
  function hasSecret(str) { return SECRET_RX.test(String(str || '')); }
  function scrub(str) {
    return String(str || '').replace(
      /(sk-ant-[A-Za-z0-9_\-]{16,}|sk-[A-Za-z0-9_\-]{20,}|github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|Bearer\s+[A-Za-z0-9._\-]{20,})/g,
      '[ключ удалён]');
  }

  /* правило считается рабочим, только если закрыты ВСЕ ветки, кроме main */
  function guardOk(text) {
    try {
      var j = JSON.parse(text) || {};
      var d = (j.git && j.git.deploymentEnabled) || (j.github && j.github.deploymentEnabled);
      if (!d || typeof d !== 'object') return false;
      return d['*'] === false && d['**'] === false && d.main === true;
    } catch (e) { return false; }
  }

  var guardPromise = null;
  function guardBranch(token) {
    if (guardPromise) return guardPromise;
    guardPromise = ensureBranch(token).then(function () {
      return ghGet(GUARD_PATH, token, BRANCH).then(function (f) {
        if (f && f.text && guardOk(f.text)) return false;   // уже закрыто правильно
        return ghPutRaw(GUARD_PATH, GUARD_TEXT,
          'ci: не собирать ветку-архив (vercel.json)', token, f ? f.sha : undefined)
          .then(function () { return true; });
      });
    }).catch(function (e) { try { console.warn('[guard]', e && e.message); } catch (x) {} guardPromise = null; return false; });
    return guardPromise;
  }

  /* ── что именно уезжает в git ───────────────────────────────────── */
  /* Свои уроки (🎓 ИИ-Учитель → «✏️ Свой урок») и прогресс по разделам.
     Раньше архив знал только наработки ИИ, карточки и слова — уроки жили
     исключительно в localStorage и исчезали вместе с чисткой кэша. */
  var LESSON_KEY = 'enTeacherCustom:v1';
  var STATE_KEYS = ['enTeacherCustom:v1', 'enTeacher:v1', 'enFavorites:v1', 'enCheatsNotes:v1',
    'enCheatsShelves:v1', 'enCourse:v1', 'enWriting:v1', 'enSpeech:v1', 'enListen:v1',
    'enDialogs:v1', 'enMix:v1', 'enTrans:v1', 'enIdioms:v1', 'enStudyStats:v1',
    'enStudySettings:v1', 'enErrors:v1', 'levelProgress:v1', 'enDictation:v1',
    'enAnalyze:v1', 'enTalk:v1', 'enProd:v1', 'tablesErrors:v1', 'particleVerb:v1',
    'enSrsSort:v1', 'enAddWordCats:v1', 'cheatsStats:v1', 'enAudioAccent', 'enAudioRate',
    'enAudioSource', 'enTenseTrainerStats:v1',
    'learnedRoots', 'learnedTimeWords', 'enUI:v1'];
  // сюда не должен попасть ни один секрет
  var STATE_NEVER = ['ghProgressToken:v1', 'enKeysCheck:v1', 'enAI:v1', 'enAI:cache:v1',
    'enAudioMp3Cache:v1', 'enGitSync:v1', 'enGitSync:pullAt', 'enGitSync:publicOk',
    'enPersist:v1', 'enDedup:v142', 'enDiagOnBoot', 'enMemory:beforeMerge'];
  function stateBundle() {
    var out = {};
    STATE_KEYS.forEach(function (k) {
      if (STATE_NEVER.indexOf(k) !== -1) return;
      var v = null;
      try { v = localStorage.getItem(k); } catch (e) { v = null; }
      if (v != null && v !== '') out[k] = scrub(v).slice(0, 600000);
    });
    /* вкладка «Приставки»: шаги маршрута лежат под динамическими ключами pathStep_* */
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k2 = localStorage.key(i);
        if (k2 && k2.indexOf('pathStep_') === 0 && STATE_NEVER.indexOf(k2) === -1) {
          var v2 = localStorage.getItem(k2);
          if (v2 != null && v2 !== '') out[k2] = scrub(v2).slice(0, 600000);
        }
      }
    } catch (e) {}
    return out;
  }
  function lessonsList() {
    var a = [];
    try { a = JSON.parse(localStorage.getItem(LESSON_KEY) || '[]'); } catch (e) { a = []; }
    return Array.isArray(a) ? a.filter(function (l) { return l && l.id; }) : [];
  }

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
    var memory = null;
    try { memory = JSON.parse(localStorage.getItem('enMemory:v1') || 'null'); } catch (e) { memory = null; }
    if (!memory || typeof memory !== 'object') memory = {};
    var lessons = lessonsList();
    var state = stateBundle();
    return {
      app: 'english-cards',
      format: 'my-saves/v1',
      savedAt: new Date().toISOString(),
      summary: {
        srs: Object.keys(memory.srs || {}).length,
        artifacts: artifacts.length,
        myCards: cards ? Object.keys(cards).reduce(function (n, k) { return n + (Array.isArray(cards[k]) ? cards[k].length : 0); }, 0) : 0,
        words: words.length,
        lessons: lessons.length
      },
      artifacts: artifacts,
      myCards: cards || {},
      words: words,
      lessons: lessons,         // 🎓 свои уроки целиком — их больше не теряет чистка кэша
      state: state,             // прогресс по разделам (избранное, выражения, курс…)
      memory: memory            // весь enMemory: SRS-карточки, ошибки, активность
    };
  }

  /* ── отправка ──────────────────────────────────────────────────── */
  var OK_KEY = 'enGitSync:publicOk';
  // отпечаток содержимого: метку времени savedAt не учитываем — она новая при каждом вызове
  function canon(v) {
    return JSON.stringify(v, function (k, val) { return k === 'savedAt' ? undefined : val; });
  }
  function hashOf(str) {
    var h = 5381, i = 0, n = str.length;
    for (; i < n; i++) { h = ((h * 33) ^ str.charCodeAt(i)) >>> 0; }
    return n + ':' + h.toString(36);
  }

  function push(opts) {
    opts = opts || {};
    var token = getToken();
    if (!token) return Promise.resolve({ ok: false, error: 'Нет токена — вставь его в «☁️ Архив в git».' });

    if (busy && !opts.force) return Promise.resolve({ ok: false, error: 'уже идёт отправка' });
    busy = true;
    var data, text, skipped = false, didPush = false;
    function build() {
      data = payload();
      // если ключ случайно попал в текст вопроса или ответа — в git он не уедет
      text = scrub(JSON.stringify(data, null, 2));
    }
    // ВАЖНО: сначала подтягиваем архив из репозитория и объединяем с местным,
    // иначе браузер «с нуля» затёр бы чужие сохранения своей пустой копией
    var remoteHash = '';
    var guarded = false;
    return guardBranch(token)
      .then(function (g) { guarded = !!g; return ghGet(PATH, token, BRANCH); })
      .then(function (file) {
        var sha = file ? file.sha : null;
        if (file && file.text) {
          try { merge(JSON.parse(file.text), { quiet: true }); } catch (e) {}
          try { remoteHash = hashOf(canon(JSON.parse(file.text))); } catch (e) {}
        }
        if (file) return sha;
        return ghGet(PATH, token, BRANCH_FALLBACK).then(function (old) {
          if (old && old.text) { try { merge(JSON.parse(old.text), { quiet: true }); } catch (e) {} }
          return null;                     // в saves файла ещё нет → sha не нужен
        });
      })
      .then(function (sha) {
        build();
        if (hasSecret(text)) {                 // подстраховка: ключ в git не уедет
          busy = false;
          return { ok: false, error: 'в тексте есть что-то похожее на ключ — отправка остановлена, чтобы ключ не утёк в git' };
        }
        var h = hashOf(canon(data));
        if (!opts.force && (h === remoteHash || h === readState().lastHash)) {
          busy = false;
          skipped = true;                      // в git уже ровно это — коммит не нужен
          writeState({ lastHash: h });
          return { ok: true, skipped: true, count: data.summary.artifacts };
        }
        didPush = true;                        // архив реально уходит в git
        return ghPut(PATH, text,
          'saves: ' + data.summary.artifacts + ' наработок · ' + new Date().toLocaleString('ru-RU'),
          token, sha).then(function (r) {
            writeState({ lastHash: h });   // тот же самый архив второй раз не отправляем
            return r;
          });
      })
      .then(function () {
        busy = false;
        if (didPush) autoProgressSnapshot(token);   // не ждём: архив уже сохранён
        writeState({ lastPush: new Date().toISOString(),
          remote: { artifacts: data.summary.artifacts, myCards: data.summary.myCards,
                    words: data.summary.words, at: data.savedAt } });
        return { ok: true, skipped: skipped, count: data.summary.artifacts,
                 guard: guarded,
                 myCards: data.summary.myCards, words: data.summary.words };
      })
      .catch(function (e) {
        busy = false;
        return { ok: false, error: (e && e.message) || 'не получилось отправить' };
      });
  }

  /* ── авто-снимок прогресса (уроки, диалоги, выражения, избранное) ──
     Раньше его приходилось жать руками, и всё, что не входит в архив
     наработок, могло потеряться. Теперь раз в 6 часов он уходит сам. */
  var PROGRESS_EVERY_MS = 6 * 60 * 60 * 1000;
  function progressDue() {
    var s = readState();
    if (s.autoProgress === false) return false;
    var last = 0;
    try { last = Date.parse(s.lastProgressAt || '') || 0; } catch (e) { last = 0; }
    return !last || (Date.now() - last) > PROGRESS_EVERY_MS;
  }
  function autoProgressSnapshot(token) {
    if (!progressDue()) return Promise.resolve(false);
    if (!(window.Progress && window.Progress.pushToGit)) return Promise.resolve(false);
    return window.Progress.pushToGit(token).then(function () {
      writeState({ lastProgressAt: new Date().toISOString() });
      return true;
    }, function () { return false; });
  }

  /* отложенное обновление интерфейса: не в тот же кадр, что и приём */
  var refreshTimer = null;
  function refreshSoon(detail) {
    if (refreshTimer) clearTimeout(refreshTimer);
    var run = function () {
      refreshTimer = null;
      try { document.dispatchEvent(new CustomEvent('en-progress-refresh', { detail: detail || { fromPull: true } })); } catch (e) {}
      try { document.dispatchEvent(new CustomEvent('en-memory-restored')); } catch (e) {}
    };
    refreshTimer = setTimeout(run, 250);
  }

  /* ── приём и объединение ───────────────────────────────────────── */
  function pull() {
    var token = getToken();
    if (!token) return Promise.resolve({ ok: false, error: 'Нет токена — вставь его в «☁️ Архив в git».' });
    if (busy) return Promise.resolve({ ok: false, error: 'уже идёт обмен' });
    busy = true;
    return ghGet(PATH, token, BRANCH)
      .then(function (file) { return file || ghGet(PATH, token, BRANCH_FALLBACK); })   // старый архив мог остаться в main
      .then(function (file) {
        if (!file || !file.text) throw new Error('в репозитории ещё нет архива — сначала отправь');
        var remote = JSON.parse(file.text);
        writeState({ remote: { artifacts: (remote.artifacts || []).length,
          myCards: remote.summary ? remote.summary.myCards || 0 : 0,
          at: remote.savedAt || '' } });
        var n = merge(remote, { quiet: true });
        return { ok: true, added: n, broke: mergeLast };
      })
      // заодно прогресс (стрик, шаги курса, избранное): «⬇️ Забрать» = одно нажатие на новом устройстве
      .then(function (res) {
        if (!(window.Progress && window.Progress.restoreFromGit)) { res.progress = 0; return res; }
        var lastP = 0;
        try { lastP = Date.parse(readState().lastProgressPull || '') || 0; } catch (e2) { lastP = 0; }
        if (lastP && (Date.now() - lastP) < 6 * 3600 * 1000) { res.progress = 0; return res; }
        writeState({ lastProgressPull: new Date().toISOString() });
        return window.Progress.restoreFromGit(token).then(function (p) {
          res.progress = (p && p.applied) || 0;
          return res;
        }, function () { res.progress = 0; return res; });
      })
      .then(function (res) {
        busy = false;
        writeState({ lastPull: new Date().toISOString() });
        if (res && res.added) refreshSoon({ fromPull: true });   // один раз и в простое
        return res;
      })
      .catch(function (e) {
        busy = false;
        return { ok: false, error: (e && e.message) || 'не получилось забрать' };
      });
  }

  /* Слияние двух JSON-значений одного ключа: массивы объединяем по id
     (или по содержимому), объекты — рекурсивно, числа берём максимумом,
     строки/флаги — непустые. Нужно, чтобы «Забрать» не затирало прогресс. */
  function mergeJsonText(localText, remoteText) {
    var a, b;
    try { a = JSON.parse(localText); } catch (e) { return localText; }
    try { b = JSON.parse(remoteText); } catch (e) { return localText; }
    function keyOf(x) {
      if (x && typeof x === 'object') {
        if (x.id != null) return 'id:' + x.id;
        if (x.en) return 'en:' + String(x.en).toLowerCase();
        if (x.k != null) return 'k:' + x.k;
      }
      return 'j:' + JSON.stringify(x);
    }
    function mix(x, y) {
      if (Array.isArray(x) && Array.isArray(y)) {
        var seen = {}, out = [];
        x.concat(y).forEach(function (it) {
          var k = keyOf(it);
          if (seen[k]) return;
          seen[k] = 1; out.push(it);
        });
        return out;
      }
      if (x && y && typeof x === 'object' && typeof y === 'object' && !Array.isArray(x) && !Array.isArray(y)) {
        var o = {};
        Object.keys(x).forEach(function (k) { o[k] = x[k]; });
        Object.keys(y).forEach(function (k) {
          if (!(k in o)) { o[k] = y[k]; return; }
          o[k] = mix(o[k], y[k]);
        });
        return o;
      }
      if (typeof x === 'number' && typeof y === 'number') return Math.max(x, y);
      if (typeof x === 'boolean' && typeof y === 'boolean') return x || y;
      if (x == null || x === '' || (typeof x === 'object' && !Object.keys(x || {}).length)) return y;
      if (y == null || y === '' || (typeof y === 'object' && !Object.keys(y || {}).length)) return x;
      if (typeof x === 'object' && typeof y !== 'object') return x;
      if (typeof y === 'object' && typeof x !== 'object') return y;
      return x;                       // два разных значения — остаётся местное
    }
    try { return JSON.stringify(mix(a, b)); } catch (e) { return localText; }
  }

  // объединяем: одинаковые id — берём более свежую версию, остальное добавляем
  var mergeLast = { artifacts: 0, cards: 0, words: 0, lessons: 0, state: 0 };
  function merge(remote, opts) {
    opts = opts || {};
    var added = 0;
    try {                                   // страховочная копия памяти перед слиянием
      if (!localStorage.getItem('enMemory:beforeMerge')) {
        localStorage.setItem('enMemory:beforeMerge', localStorage.getItem('enMemory:v1') || '{}');
      }
    } catch (e) {}
    var stat = { artifacts: 0, cards: 0, words: 0, lessons: 0, state: 0 };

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
      if (!cur) { local.push(a); byId[a.id] = a; added++; stat.artifacts++; }
      else if (newer) { byId[a.id] = a; added++; stat.artifacts++; }
    });
    var merged = Object.keys(byId).map(function (k) { return byId[k]; })
      .sort(function (x, y) { return (y.editedAt || y.at || 0) - (x.editedAt || x.at || 0); });
    try { localStorage.setItem(key, JSON.stringify(merged)); } catch (e) {}

    // 2. свои карточки шпаргалок
    try {
      var mine = JSON.parse(localStorage.getItem('enMyCards:v1') || '{}') || {};
      /* карточка, созданная на двух устройствах офлайн, придёт с разными id —
         сверяем ещё и по «подписи» заголовка, чтобы не плодить дубли */
      var cardSig = function (x) {
        if (!x || typeof x !== 'object') return '';
        /* главный заголовок карточки — первое непустое поле, дефисы по краям срезаем:
           un- из одного архива и un- с root из другого должны совпасть */
        var fields = [x.title_en, x.base, x.verb, x.badge, x.affix, x.root, x.title, x.en, x.w, x.adj, x.aux];
        for (var ci = 0; ci < fields.length; ci++) {
          var v = String(fields[ci] || '').trim().toLowerCase().replace(/^-+|-+$/g, '');
          if (/[a-zа-яё]/.test(v)) return v;
        }
        return '';
      };
      Object.keys(remote.myCards || {}).forEach(function (sec) {
        var list = Array.isArray(mine[sec]) ? mine[sec] : [];
        var ids = {}, sigs = {};
        list.forEach(function (x) { ids[x.id] = 1; var s = cardSig(x); if (s) sigs[s] = 1; });
        (remote.myCards[sec] || []).forEach(function (x) {
          if (!x || !x.id || ids[x.id]) return;
          var s2 = cardSig(x);
          if (s2 && sigs[s2]) return;    // та же карточка, только с другим id — не добавляем
          list.push(x); ids[x.id] = 1; if (s2) sigs[s2] = 1; added++; stat.cards++;
        });
        mine[sec] = list;
      });
      localStorage.setItem('enMyCards:v1', JSON.stringify(mine));
    } catch (e) {}

    // 3. повторение и свои слова: весь enMemory (SRS, ошибки, активность)
    try {
      var MKEY = 'enMemory:v1';
      var loc = null;
      try { loc = JSON.parse(localStorage.getItem(MKEY) || 'null'); } catch (e) { loc = null; }
      if (!loc || typeof loc !== 'object') loc = {};
      loc.srs = loc.srs || {};
      loc.mistakes = loc.mistakes || {};
      loc.activity = loc.activity || {};
      var rem = (remote.memory && typeof remote.memory === 'object') ? remote.memory : {};
      var putCard = function (id, card) {
        if (!id || !card || !card.en) return;
        var cur = loc.srs[id];
        if (!cur) { loc.srs[id] = card; added++; stat.words++; return; }
        // что «дальше» по прогрессу, то и оставляем; пустые поля дозаполняем
        if (!cur.family && card.family) cur.family = card.family;
        var better = (card.b || 0) > (cur.b || 0) ||
          ((card.b || 0) === (cur.b || 0) && String(card.d || '') > String(cur.d || ''));
        if (better) { loc.srs[id] = card; added++; stat.words++; return; }
        ['ru', 'note', 'cat', 'cats', 'type', 'own', 'kind', 'ex', 'exRu', 'affix', 'pos', 'ipa', 'emoji', 'section'].forEach(function (f) {
          if ((cur[f] == null || cur[f] === '' || (f === 'cats' && !(cur.cats || []).length)) && card[f] != null) cur[f] = card[f];
        });
      };
      Object.keys(rem.srs || {}).forEach(function (id) { putCard(id, rem.srs[id]); });
      // старые архивы знали только список слов — их тоже возвращаем в повторение
      (Array.isArray(remote.words) ? remote.words : []).forEach(function (w) {
        if (!w || !w.en) return;
        var id = 'en:' + String(w.en).toLowerCase().replace(/[^a-zа-яё0-9]+/g, '-').replace(/^-+|-+$/g, '');
        if (loc.srs[id]) return;
        loc.srs[id] = { en: w.en, ru: w.ru || '', note: w.note || '', type: 'word',
          b: typeof w.box === 'number' ? w.box : 0, d: w.due || '', seen: 1, ok: 0 };
        added++; stat.words++;
      });
      // ошибки: берём большее число повторений; активность — максимум по дню
      Object.keys(rem.mistakes || {}).forEach(function (id) {
        var r = rem.mistakes[id], c = loc.mistakes[id];
        if (!r) return;
        if (!c) { loc.mistakes[id] = r; return; }
        if ((r.count || 0) > (c.count || 0)) { loc.mistakes[id] = r; }
      });
      Object.keys(rem.activity || {}).forEach(function (day) {
        var r = Number(rem.activity[day]) || 0;
        if (r > (Number(loc.activity[day]) || 0)) loc.activity[day] = r;
      });
      if (typeof rem.goal === 'number' && !(loc.goal > 0)) loc.goal = rem.goal;
      if (rem.reminder && !loc.reminder) loc.reminder = rem.reminder;
      localStorage.setItem(MKEY, JSON.stringify(loc));
      try { if (window.Memory && Memory.reload) Memory.reload(); } catch (e) {}
    } catch (e) {}

    // 4. 🎓 свои уроки: объединяем по id, одинаковые темы не дублируем
    try {
      var locL = [];
      try { locL = JSON.parse(localStorage.getItem(LESSON_KEY) || '[]'); } catch (e4) { locL = []; }
      if (!Array.isArray(locL)) locL = [];
      var remL = Array.isArray(remote.lessons) ? remote.lessons : [];
      // на старых архивах уроки лежали внутри state
      if (!remL.length && remote.state && remote.state[LESSON_KEY]) {
        try { remL = JSON.parse(remote.state[LESSON_KEY]) || []; } catch (e5) { remL = []; }
        if (!Array.isArray(remL)) remL = [];
      }
      if (remL.length) {
        /* Уроки не удаляем никогда: объединяем строго по id, без «дублей по теме»
           и без ограничения количества. Порядок — новые сверху. */
        var byL = {};
        locL.forEach(function (l) { if (l && l.id) byL[l.id] = l; });
        remL.forEach(function (l) {
          if (!l || !l.id) return;
          var cur = byL[l.id];
          if (!cur) { locL.push(l); byL[l.id] = l; added++; stat.lessons++; return; }
          var newer = Date.parse(l.made || '') > Date.parse(cur.made || '');
          if (newer) { byL[l.id] = l; added++; stat.lessons++; }
        });
        locL.sort(function (a, b) { return (Date.parse(b.made || '') || 0) - (Date.parse(a.made || '') || 0); });
        localStorage.setItem(LESSON_KEY, JSON.stringify(locL));
      }
    } catch (e) {}

    // 5. прогресс по разделам (избранное, выражения, курс, письмо, произношение…)
    try {
      var remS = (remote.state && typeof remote.state === 'object') ? remote.state : {};
      Object.keys(remS).forEach(function (k) {
        if (STATE_NEVER.indexOf(k) !== -1) return;
        var rv = remS[k];
        if (typeof rv !== 'string' || !rv) return;
        var lv = null;
        try { lv = localStorage.getItem(k); } catch (e) { lv = null; }
        if (lv == null || lv === '' || lv === 'null' || lv === '{}' || lv === '[]') {
          localStorage.setItem(k, rv); added++; stat.state++;
          return;
        }
        if (lv === rv) return;
        var mergedText = mergeJsonText(lv, rv);
        if (mergedText && mergedText !== lv) { localStorage.setItem(k, mergedText); added++; stat.state++; }
      });
    } catch (e) {}

    mergeLast = stat;
    // события — только когда действительно что-то пришло и только если не «тихий» режим.
    // Иначе получался вечный цикл: merge → refresh → авто-отправка → merge → …
    if (added > 0 && !opts.quiet) {
      try { document.dispatchEvent(new CustomEvent('en-progress-refresh', { detail: { fromPull: true } })); } catch (e) {}
      try { document.dispatchEvent(new CustomEvent('en-memory-restored')); } catch (e) {}
    }
    return added;
  }

  /* ── авто-отправка после изменений ─────────────────────────────── */
  // Раз в 1,5 минуты: ветка-архив больше не вызывает сборок Vercel (v115+),
  // поэтому частые коммиты бесплатны. Раньше было 10 минут, и свежие ответы ИИ
  // успевали остаться только в телефоне.
  var AUTO_MIN_MS = 90 * 1000;
  var lastAutoMs = 0;
  var dirty = false;            // есть ли неотправленные изменения
  var pushWarned = false;       // один раз за сессию предупреждаем о неудавшейся авто-отправке
  function markDirty() { dirty = true; }
  function schedule() {
    var s = readState();
    if (!s.auto || !getToken()) return;
    if (busy) return;            // идёт обмен — не наслаиваем
    if (timer) clearTimeout(timer);
    var wait = 9000;
    if (lastAutoMs) {
      var left = AUTO_MIN_MS - (Date.now() - lastAutoMs);
      if (left > wait) wait = left;
    }
    timer = setTimeout(function () {
      timer = null;
      if (busy || !dirty) return;       // нечего отправлять — не дёргаем сеть
      lastAutoMs = Date.now();
      push().then(function (r) {
        if (r && r.ok) { dirty = false; return; }
        /* v155: молчаливые фейлы авто-отправки выглядели как «не сохраняется» —
           один раз за сессию честно показываем причину (обычно токен) */
        if (r && !r.skipped && !pushWarned) {
          pushWarned = true;
          try {
            if (window.Guard && Guard.toast) {
              Guard.toast('⚠️ Архив git не обновился: ' + (r.error || 'неизвестная ошибка') +
                ' — проверь токен в «☁️ Сохранения». Новые карточки пока только в этом браузере.', { ms: 12000 });
            }
          } catch (e) {}
        }
      });
    }, wait);
  }

  document.addEventListener('en-progress-refresh', function (e) {
    if (e && e.detail && e.detail.fromPull) return;   // это не наше изменение
    markDirty(); schedule();
  });
  document.addEventListener('en-my-cards', function () { markDirty(); schedule(); });
  window.addEventListener('online', function () { if (readState().auto && getToken()) schedule(); });
  // уходим из приложения (свернули, закрыли, переключили вкладку) — сразу отправляем,
  // чтобы наработки не жили только в этом браузере
  function pushNow() {
    if (!readState().auto || !getToken() || busy) return;
    if (!dirty) return;
    lastAutoMs = Date.now();
    push().then(function () {});
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') pushNow();
  });
  window.addEventListener('pagehide', pushNow);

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
    // тянем всегда, когда есть токен: архив — источник правды, а слова не должны
    // пропадать ни на новом устройстве, ни после обновления
    // не чаще раза в 15 минут за сессию
    if (busy) return;
    var last = 0;
    try { last = Number(localStorage.getItem(PULL_KEY) || sessionStorage.getItem(PULL_KEY) || 0); } catch (e) {}
    if (Date.now() - last < 60 * 60 * 1000) return;   // тяжёлый приём — не чаще раза в час
    try { localStorage.setItem(PULL_KEY, String(Date.now())); sessionStorage.setItem(PULL_KEY, String(Date.now())); } catch (e) {}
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

  /* восстановление из файла (📤 Импорт JSON) — тот же merge, что и «Забрать» */
  function applyArchive(obj) {
    if (!obj || typeof obj !== 'object') return { ok: false, error: 'это не похоже на архив' };
    var data = obj;
    if (Array.isArray(obj.items) && !Array.isArray(obj.artifacts)) {   // файл из «📥 Экспорт»
      data = { artifacts: obj.items.map(function (a) {
        return { id: a.id || ('imp:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)),
          type: a.type || 'ai', title: a.title || 'Импорт', body: a.body || '',
          kind: a.kind, at: a.at || Date.now() };
      }), myCards: {}, memory: {} };
    }
    var n = merge(data);
    return { ok: true, added: n, broke: mergeLast };
  }

  /* ── чтение архива БЕЗ токена ──────────────────────────────────────
     Репозиторий публичный, поэтому архив можно просто прочитать с
     raw.githubusercontent.com. Это спасает после чистки кэша: токен
     вместе с ним тоже стирается, а данные в репозитории остаются. */
  function rawUrl(path, branch) {
    return 'https://raw.githubusercontent.com/' + repoName() + '/' + (branch || BRANCH) + '/' + path;
  }
  function fetchRaw(path, branch) {
    return fetch(rawUrl(path, branch) + '?cb=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : null; })
      .catch(function () { return null; });
  }
  /* сколько всего своих записей локально и в архиве — для сравнения «кто полнее».
     Раньше автовосстановление срабатывало только на полностью пустом браузере:
     если приложение успело что-то записать (хоть пустую память), архив молча
     не подтягивался — и после чистки кэша всё выглядело пропавшим. */
  function countMyCards(o) {
    var n = 0;
    try { Object.keys(o || {}).forEach(function (k) { if (Array.isArray(o[k])) n += o[k].length; }); } catch (e) {}
    return n;
  }
  function countLocal() {
    var n = 0;
    try { n += (JSON.parse(localStorage.getItem('enAI:saved:v1') || '[]') || []).length; } catch (e) {}
    try { n += countMyCards(JSON.parse(localStorage.getItem('enMyCards:v1') || '{}')); } catch (e) {}
    try { n += Object.keys((JSON.parse(localStorage.getItem('enMemory:v1') || '{}') || {}).srs || {}).length; } catch (e) {}
    try { n += lessonsList().length; } catch (e) {}
    return n;
  }
  function countRemote(r) {
    if (!r || typeof r !== 'object') return 0;
    var n = 0;
    try { n += (r.artifacts || []).length; } catch (e) {}
    try { n += countMyCards(r.myCards); } catch (e) {}
    try { n += Object.keys((r.memory || {}).srs || {}).length; } catch (e) {}
    try { n += (r.lessons || []).length; } catch (e) {}
    return n;
  }
  function pullPublic(opts) {
    opts = opts || {};
    if (busy) return Promise.resolve({ ok: false, error: 'уже идёт обмен' });
    busy = true;
    return fetchRaw(PATH, BRANCH)
      .then(function (t) { return t || fetchRaw(PATH, BRANCH_FALLBACK); })
      .then(function (t) {
        if (!t) throw new Error('в репозитории ещё нет архива');
        var remote;
        try { remote = JSON.parse(t); } catch (e) { throw new Error('архив в репозитории повреждён'); }
        /* авто-режим при загрузке: тянем, только если в архиве записей БОЛЬШЕ,
           чем локально (чистый браузер, новое устройство, чистка кэша) */
        if (opts.onlyIfRemoteBigger && countRemote(remote) <= countLocal()) {
          /* записей не больше — но вдруг на этом устройстве нет целых кусков
             архива (диалоги, уроки, избранное): их тоже надо вернуть */
          var needState = false;
          try {
            var rs = (remote.state && typeof remote.state === 'object') ? remote.state : {};
            Object.keys(rs).forEach(function (k) {
              if (!needState && STATE_NEVER.indexOf(k) === -1 && rs[k] && !localStorage.getItem(k)) needState = true;
            });
          } catch (e) {}
          if (!needState) return { ok: true, skipped: true, added: 0, at: remote.savedAt || '' };
        }
        var n = merge(remote, { quiet: true });
        return { ok: true, added: n, lessons: mergeLast.lessons, state: mergeLast.state,
          cards: mergeLast.cards, artifacts: mergeLast.artifacts, words: mergeLast.words, at: remote.savedAt || '' };
      })
      .then(function (res) {
        busy = false;
        writeState({ lastPublicPull: new Date().toISOString() });
        if (res.added) refreshSoon({ fromPull: true });
        return res;
      })
      .catch(function (e) { busy = false; return { ok: false, error: (e && e.message) || 'не получилось' }; });
  }

  /* насколько «пусто» в браузере: после чистки кэша тут ноль по всем фронтам */
  function storageLooksEmpty() {
    var checks = ['enAI:saved:v1', LESSON_KEY, 'enMemory:v1', 'enMyCards:v1'];
    for (var i = 0; i < checks.length; i++) {
      var v = null;
      try { v = localStorage.getItem(checks[i]); } catch (e) { v = null; }
      if (v && v !== 'null' && v !== '{}' && v !== '[]') return false;
    }
    return true;
  }
  function chip(res) {
    var parts = [];
    if (res.lessons) parts.push('уроков: ' + res.lessons);
    if (res.artifacts) parts.push('наработок: ' + res.artifacts);
    if (res.cards) parts.push('карточек шпаргалок: ' + res.cards);
    if (res.words) parts.push('слов: ' + res.words);
    return parts.join(' · ');
  }
  /* восстановление при загрузке: если в публичном архиве записей больше,
     чем в браузере (чистка кэша, новое устройство, браузер обновился и сбросил
     данные сайта), тихо подтягиваем недостающее — без токена, merge ничего не трёт.
     Один раз за сессию браузера, чтобы не качать архив при каждой перезагрузке. */
  function bootRestore() {
    try {
      if (sessionStorage.getItem('enGitSync:bootChecked')) return;
      sessionStorage.setItem('enGitSync:bootChecked', '1');
    } catch (e) {}
    pullPublic({ onlyIfRemoteBigger: true }).then(function (r) {
      if (!r.ok || r.skipped || !r.added) return;
      var msg = '☁️ Вернул из архива недостающее: ' + (chip(r) || (r.added + ' записей'));
      if (window.Guard && Guard.toast) {
        Guard.toast(msg, { action: 'Открыть сохранения', onAction: function () { try { switchTab('tab35'); } catch (e) {} }, ms: 14000 });
      }
      try { document.dispatchEvent(new CustomEvent('en-public-restored', { detail: r })); } catch (e) {}
    });
  }
  window.addEventListener('load', function () { setTimeout(bootRestore, 1500); });

  /* краткая сводка того, что лежит в публичном архиве (для подписи на экране) */
  function remoteSummary() {
    return fetchRaw(PATH, BRANCH)
      .then(function (t) { return t || fetchRaw(PATH, BRANCH_FALLBACK); })
      .then(function (t) {
        if (!t) return null;
        var d = JSON.parse(t);
        var lessons = (d.lessons || []).length;
        return {
          at: d.savedAt || '',
          artifacts: (d.artifacts || []).length,
          words: (d.words || []).length,
          lessons: lessons,
          myCards: d.summary ? d.summary.myCards || 0 : 0
        };
      })
      .catch(function () { return null; });
  }
  window.GitSync = {
    state: state,
    pullPublic: pullPublic,
    remoteSummary: remoteSummary,
    lessonsCount: function () { return lessonsList().length; },
    markDirty: function () { markDirty(); schedule(); },
    storageLooksEmpty: storageLooksEmpty,
    applyArchive: applyArchive,
    hasSecret: hasSecret,
    scrub: scrub,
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
