/* ═══════════════════════════════════════════════════════════════════
   progress-app.js — сохранение прогресса в JSON
   ───────────────────────────────────────────────────────────────────
   • «Сохранить в файл» — выгружает весь прогресс браузера в один JSON
   • «Загрузить из файла» — восстанавливает из выбранного JSON
   • «Восстановить из снимка» — берёт progress/latest.json из репозитория
     (там хранятся 3 последних снимка, их обновляет scripts/save_progress.py)
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var APP = 'english-cards';
  var FORMAT = 1;
  var SNAPSHOT_URL = 'progress/latest.json';
  var INDEX_URL = 'progress/index.json';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ── собрать всё из localStorage ─────────────────────────────────── */
  // 🔐 ключи и токены никогда не выгружаются: ни в файл, ни в git
  var SECRET_KEYS = ['ghProgressToken:v1', 'enKeysCheck:v1'];
  var AI_SETTINGS = 'enAI:v1';
  var SECRET_RX = /\bsk-[A-Za-z0-9_\-]{20,}|github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{20,}/g;

  // настройки ИИ выгружаем без самого ключа; любые ключи в текстах вырезаем
  function clean(k, v) {
    if (k === AI_SETTINGS) {
      try { var s = JSON.parse(v) || {}; delete s.key; v = JSON.stringify(s); }
      catch (e) { return null; }
    }
    return String(v).replace(SECRET_RX, '[ключ удалён]');
  }

  function collect() {
    var data = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || SECRET_KEYS.indexOf(k) !== -1) continue;
        var v = clean(k, localStorage.getItem(k));
        if (v !== null) data[k] = v;
      }
    } catch (e) {}
    return data;
  }

  function summary(data) {
    var out = { steps: 0, stepsTotal: 0, favorites: 0, artifacts: 0, lessons: 0, idioms: 0, talkMsgs: 0, keys: Object.keys(data).length };
    try {
      var idm = JSON.parse(data['enIdioms:v1'] || '{}');
      out.idioms = idm && idm.done ? Object.keys(idm.done).length : 0;
    } catch (e) {}
    try {
      var tk = JSON.parse(data['enTalk:v1'] || '{}');
      out.talkMsgs = tk && Array.isArray(tk.msgs) ? tk.msgs.length : 0;
    } catch (e) {}
    try {
      var art = JSON.parse(data['enAI:saved:v1'] || '[]');
      out.artifacts = Array.isArray(art) ? art.length : 0;
    } catch (e) {}
    try {
      var th = JSON.parse(data['enTeacher:v1'] || '{}');
      out.lessons = th && th.done ? Object.keys(th.done).length : 0;
    } catch (e) {}
    try {
      var lp = JSON.parse(data['levelProgress:v1'] || '{}');
      out.steps = Object.keys(lp).length;
    } catch (e) {}
    if (window.Levels && Levels.levels) Levels.levels.forEach(function (l) { out.stepsTotal += l.steps.length; });
    try {
      var fav = JSON.parse(data['enFavorites:v1'] || '[]');
      out.favorites = Array.isArray(fav) ? fav.length : (fav && fav.items ? fav.items.length : 0);
    } catch (e) {}
    return out;
  }

  function buildPayload() {
    var data = collect();
    return {
      app: APP,
      format: FORMAT,
      savedAt: new Date().toISOString(),
      summary: summary(data),
      data: data
    };
  }

  function stamp() {
    var d = new Date();
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
  }

  /* ── сохранить в файл ────────────────────────────────────────────── */
  function saveToFile() {
    var payload = buildPayload();
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'english-progress-' + stamp() + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    toast('💾 Файл сохранён. Пришли его в чат — и он уедет в гит.');
  }

  /* ── применить данные ────────────────────────────────────────────── */
  function apply(payload) {
    if (!payload || payload.app !== APP || !payload.data) {
      toast('❌ Это не файл прогресса этого приложения');
      return false;
    }
    var n = 0;
    Object.keys(payload.data).forEach(function (k) {
      if (SECRET_KEYS.indexOf(k) !== -1) return;          // ключи из файлов не принимаем
      var v = payload.data[k];
      if (k === AI_SETTINGS) {                            // ключ на этом устройстве не трогаем
        try {
          var inc = JSON.parse(v) || {};
          var cur = JSON.parse(localStorage.getItem(k) || '{}') || {};
          if (cur.key) inc.key = cur.key; else delete inc.key;
          v = JSON.stringify(inc);
        } catch (e) { return; }
      }
      try { localStorage.setItem(k, v); n++; } catch (e) {}
    });
    toast('✅ Восстановлено ' + n + ' записей. Обновляю страницу…');
    setTimeout(function () { location.reload(); }, 900);
    return true;
  }

  function loadFromFile(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try { apply(JSON.parse(String(reader.result))); }
      catch (e) { toast('❌ Файл повреждён или это не JSON'); }
    };
    reader.readAsText(file);
  }

  /* ── последний снимок из репозитория ─────────────────────────────── */
  var lastInfo = null;
  function loadIndex() {
    if (!document.getElementById('pgLast')) return Promise.resolve(null);   // блок снимков убран с Главной
    var idxUrl = 'https://raw.githubusercontent.com/' + REPO + '/' + BRANCH + '/' + INDEX_URL;
    return fetch(idxUrl + '?cb=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  /* Снимок лежит в ветке saves репозитория. Относительный путь на сайте
     не работает (это не адрес репозитория), поэтому читаем напрямую с
     raw.githubusercontent.com — без токена, репозиторий публичный. */
  function rawUrls() {
    var list = [];
    [BRANCH, BRANCH_FALLBACK].forEach(function (b) {
      list.push('https://raw.githubusercontent.com/' + REPO + '/' + b + '/' + SNAPSHOT_URL);
      list.push('https://raw.githubusercontent.com/' + REPO + '/' + b + '/data/my-saves.json');
    });
    return list;
  }
  function restoreFromRepo() {
    var urls = rawUrls();
    var i = 0;
    function next() {
      if (i >= urls.length) { toast('😔 Снимка в репозитории пока нет — сначала нажми «⬆️ Отправить в git»'); return; }
      var u = urls[i++];
      fetch(u + '?cb=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('нет'); return r.json(); })
        .then(function (payload) {
          if (payload && payload.data) { apply(payload); return; }         // progress/latest.json
          if (payload && (payload.artifacts || payload.lessons)) {          // data/my-saves.json
            if (window.GitSync && GitSync.merge) {
              var n = GitSync.merge(payload);
              toast('☁️ Из архива вернул ' + n + ' записей — перезагружаю');
              setTimeout(function () { location.reload(); }, 900);
              return;
            }
          }
          throw new Error('формат');
        })
        .catch(function () { next(); });
    }
    next();
  }

  /* ── безопасное восстановление снимка из ветки с архивом ─────────── */
  // Кнопка «⬇️ Забрать» зовёт это, чтобы на новом устройстве подтянулся и прогресс
  // (стрик, шаги курса, избранное, идиомы). Правило простое: ничего не удаляем —
  // только добавляем то, чего в браузере нет, у чисел берём большее, у объектов объединяем ключи.
  function mergeAny(l, r) {
    if (l === undefined || l === null) return r;
    if (r === undefined || r === null) return l;
    if (Array.isArray(l) && Array.isArray(r)) {
      var out = l.slice(), seen = {};
      out.forEach(function (x) { seen[typeof x === 'object' ? JSON.stringify(x) : String(x)] = 1; });
      r.forEach(function (x) {
        var k = (x && typeof x === 'object') ? JSON.stringify(x) : String(x);
        if (!seen[k]) { seen[k] = 1; out.push(x); }
      });
      return out;
    }
    if (l && r && typeof l === 'object' && typeof r === 'object') {
      var o = {};
      Object.keys(l).forEach(function (k) { o[k] = l[k]; });
      Object.keys(r).forEach(function (k) { o[k] = (k in o) ? mergeAny(o[k], r[k]) : r[k]; });
      return o;
    }
    if (typeof l === 'number' && typeof r === 'number') return Math.max(l, r);
    if (typeof l === 'boolean' || typeof r === 'boolean') return !!l || !!r;
    return l;                                   // строки — местные главнее
  }
  function mergeVal(localRaw, remoteRaw) {
    if (localRaw == null || localRaw === '') return remoteRaw;
    var l, r;
    try { l = JSON.parse(localRaw); } catch (e) { return localRaw; }
    try { r = JSON.parse(remoteRaw); } catch (e) { return localRaw; }
    try { return JSON.stringify(mergeAny(l, r)); } catch (e) { return localRaw; }
  }
  /** вернуть прогресс из progress/latest.json (ветка saves, фолбэк main) */
  function restoreFromGit(token) {
    var t = token || getToken();
    if (!t) return Promise.resolve({ ok: false, error: 'нет токена', applied: 0 });
    return ghGet(SNAPSHOT_URL, t, BRANCH)
      .then(function (f) { return f || ghGet(SNAPSHOT_URL, t, BRANCH_FALLBACK); })
      .then(function (f) {
        if (!f || !f.text) return { ok: false, error: 'снимка в git ещё нет', applied: 0 };
        var payload = JSON.parse(f.text);
        if (!payload || payload.app !== APP || !payload.data) return { ok: false, error: 'это не снимок прогресса', applied: 0 };
        var n = 0;
        Object.keys(payload.data).forEach(function (k) {
          if (SECRET_KEYS.indexOf(k) !== -1 || k === AI_SETTINGS) return;   // ключи и токены не трогаем
          var cur = null;
          try { cur = localStorage.getItem(k); } catch (e) { return; }
          var merged = mergeVal(cur, payload.data[k]);
          if (merged === cur) return;
          try { localStorage.setItem(k, merged); n++; } catch (e) {}
        });
        return { ok: true, applied: n };
      })
      .catch(function (e) { return { ok: false, error: (e && e.message) || 'не получилось', applied: 0 }; });
  }

  function toast(msg) {
    var host = document.getElementById('homeProgressToast');
    if (!host) { console.log(msg); return; }
    host.textContent = msg;
    host.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { host.hidden = true; }, 4000);
  }

  /* ── отправка в GitHub по токену ─────────────────────────────────── */
  var REPO = 'meledy11/English';
  // снимки прогресса — в ветку saves, чтобы не пересобирать сайт на каждый коммит
  var BRANCH = 'saves';
  var BRANCH_FALLBACK = 'main';
  var branchReady = false;
  var TOKEN_KEY = 'ghProgressToken:v1';
  var API = 'https://api.github.com/repos/' + REPO + '/contents/';

  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; }
  }
  function setToken(t) {
    try { if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); } catch (e) {}
  }

  function ghHeaders(token) {
    return {
      'Authorization': 'Bearer ' + token,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    };
  }
  function b64(str) {
    return btoa(unescape(encodeURIComponent(str)));
  }
  function b64decode(str) {
    return decodeURIComponent(escape(atob(String(str).replace(/\s/g, ''))));
  }

  /** GET содержимого файла в репозитории → {text, sha} или null (404). */
  function ghGet(path, token, branch) {
    return fetch(API + path + '?ref=' + (branch || BRANCH) + '&cb=' + Date.now(), { headers: ghHeaders(token), cache: 'no-store' })
      .then(function (r) {
        if (r.status === 404) return null;
        if (!r.ok) throw new Error('GET ' + path + ' → ' + r.status);
        return r.json().then(function (j) {
          return { text: j.content ? b64decode(j.content) : '', sha: j.sha };
        });
      });
  }
  /** PUT файла; token нужен с правом Contents: write. */
  function repoApi() { return 'https://api.github.com/repos/' + REPO; }
  /** ветки saves может не быть — создаём её от main один раз */
  function ensureBranch(token) {
    if (branchReady) return Promise.resolve(true);
    return fetch(repoApi() + '/branches/' + BRANCH, { headers: ghHeaders(token), cache: 'no-store' })
      .then(function (r) {
        if (r.ok) { branchReady = true; return true; }
        return fetch(repoApi() + '/git/ref/heads/' + BRANCH_FALLBACK, { headers: ghHeaders(token), cache: 'no-store' })
          .then(function (r2) { return r2.ok ? r2.json() : null; })
          .then(function (j) {
            var sha = j && j.object && j.object.sha;
            if (!sha) throw new Error('нет ветки ' + BRANCH_FALLBACK);
            return fetch(repoApi() + '/git/refs', {
              method: 'POST',
              headers: Object.assign({ 'Content-Type': 'application/json' }, ghHeaders(token)),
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
            branchReady = true; return true;
          });
      });
  }

  function ghPut(path, text, message, token, sha) {
    return ensureBranch(token).then(function () { return ghPutRaw(path, text, message, token, sha); });
  }
  function ghPutRaw(path, text, message, token, sha) {
    var body = { message: message, content: b64(text), branch: BRANCH };
    if (sha) body.sha = sha;
    return fetch(API + path, {
      method: 'PUT',
      headers: Object.assign({ 'Content-Type': 'application/json' }, ghHeaders(token)),
      body: JSON.stringify(body)
    }).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (t) {
          var msg = '';
          try { msg = JSON.parse(t).message || ''; } catch (e) {}
          throw new Error('PUT ' + path + ' → ' + r.status + (msg ? ' · ' + msg : ''));
        });
      }
      return r.json();
    });
  }
  function ghDelete(path, message, token, sha) {
    return fetch(API + path, {
      method: 'DELETE',
      headers: Object.assign({ 'Content-Type': 'application/json' }, ghHeaders(token)),
      body: JSON.stringify({ message: message, sha: sha, branch: BRANCH })
    }).then(function (r) { return r.ok; });
  }

  /**
   * Полный цикл: положить снимок, обновить latest.json и index.json,
   * удалить снимки старше трёх последних.
   */
  function pushToGit(token, onStep) {
    onStep = onStep || function () {};
    var payload = buildPayload();
    var name = 'progress-' + stamp() + '.json';
    var idxPath = 'progress/index.json';
    var oldIndex = { snapshots: [] };

    return ghGet(idxPath, token)
      .then(function (idxFile) {
        if (idxFile && idxFile.text) {
          try { oldIndex = JSON.parse(idxFile.text); } catch (e) {}
          oldIndex._sha = idxFile.sha;
        }
        onStep('1/4 · снимок ' + name);
        return ghPut('progress/' + name, JSON.stringify(payload, null, 2),
          'progress: снимок ' + name, token, null);
      })
      .then(function () {
        onStep('2/4 · latest.json');
        return ghGet('progress/latest.json', token, BRANCH)
          .then(function (f) { return f || ghGet('progress/latest.json', token, BRANCH_FALLBACK); })
          .then(function (f) {
          return ghPut('progress/latest.json', JSON.stringify(payload, null, 2),
            'progress: latest → ' + name, token, f ? f.sha : null);
        });
      })
      .then(function () {
        onStep('3/4 · index.json');
        var snaps = (oldIndex.snapshots || []).filter(function (s) { return s.file !== name; });
        snaps.unshift({ file: name, savedAt: payload.savedAt, summary: payload.summary });
        var keep = snaps.slice(0, 3);
        var drop = snaps.slice(3);
        var index = { updatedAt: new Date().toISOString(), keep: 3, snapshots: keep };
        return ghPut(idxPath, JSON.stringify(index, null, 2), 'progress: index (' + keep.length + ')', token, oldIndex._sha)
          .then(function () { return drop; });
      })
      .then(function (drop) {
        if (!drop.length) { onStep('4/4 · удалять нечего'); return; }
        onStep('4/4 · удаляю старые: ' + drop.length);
        return drop.reduce(function (chain, s) {
          return chain.then(function () {
            return ghGet('progress/' + s.file, token).then(function (f) {
              if (f && f.sha) return ghDelete('progress/' + s.file, 'progress: удалён старый ' + s.file, token, f.sha);
            });
          });
        }, Promise.resolve());
      })
      .then(function () { return payload; });
  }

  /* ── полоска «архив» в самом верху Главной ─────────────────────── */
  function renderStrip() {
    var host = document.getElementById('homeArchiveStrip');
    if (!host) return;
    var s = summary(collect());
    var st = {};
    try { st = (window.GitSync && GitSync.state) ? GitSync.state() : {}; } catch (e) { st = {}; }
    var when = '';
    if (st.lastPush) {
      var d = new Date(st.lastPush);
      if (!isNaN(d)) when = ' · сохранено ' + d.toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    }
    var own = 0;
    try { own = (window.GitSync && GitSync.lessonsCount) ? GitSync.lessonsCount() : 0; } catch (e) { own = 0; }
    var ownWord = (own % 10 === 1 && own % 100 !== 11) ? 'свой урок'
      : ((own % 10 >= 2 && own % 10 <= 4 && (own % 100 < 10 || own % 100 >= 20)) ? 'своих урока' : 'своих уроков');
    var aWord = (s.artifacts % 10 === 1 && s.artifacts % 100 !== 11) ? 'наработка'
      : ((s.artifacts % 10 >= 2 && s.artifacts % 10 <= 4 && (s.artifacts % 100 < 10 || s.artifacts % 100 >= 20)) ? 'наработки' : 'наработок');
    host.innerHTML = '<span class="pg-strip-txt">☁️ Архив: <b>' + s.artifacts + '</b> ' + aWord + ' · <b>' +
      own + '</b> ' + ownWord + ' · <b>' + s.keys + '</b> записей в браузере' + when + '</span>' +
      '<button type="button" class="primary" id="pgStripArchive">☁️ Открыть архив</button>' +
      '<button type="button" id="pgStripRestore">⬇️ Вернуть</button>';
    var go = document.getElementById('pgStripArchive');
    if (go) go.addEventListener('click', function () { try { switchTab('tab35'); } catch (e) {} });
    var back = document.getElementById('pgStripRestore');
    if (back) back.addEventListener('click', function () {
      host.querySelector('.pg-strip-txt').innerHTML = '⏳ Читаю архив из репозитория…';
      var job = (window.GitSync && GitSync.pullPublic) ? GitSync.pullPublic() : Promise.resolve({ ok: false, error: 'архив недоступен' });
      job.then(function (r) {
        if (r && r.ok) {
          toast('☁️ Из архива вернул: ' + (r.added || 0) + ' записей' + (r.lessons ? ' · уроков: ' + r.lessons : ''));
          setTimeout(function () { location.reload(); }, 900);
        } else {
          toast('⚠ ' + ((r && r.error) || 'в архиве пусто'));
          renderStrip();
        }
      });
    });
  }

  /* ── рендер блока на Главной ─────────────────────────────────────── */
  function render() {
    renderStrip();
    var host = document.getElementById('homeProgress');
    if (!host) return;
    var s = summary(collect());
    var html = '<div class="pg-card">' +
      '<div class="pg-head"><span class="pg-ico">💾</span><div>' +
      '<b>Мой прогресс</b>' +
      '<span>Отметки пути, избранное, <b>все наработки ИИ</b>, уроки учителя, диалоги с собеседником, ' +
      'разобранные выражения, статистика тестов и настроек — всё в одном JSON. ' +
      'Файл можно отдать в чат: в репозитории хранятся <b>3 последних снимка</b>.</span></div></div>' +
      '<div class="pg-stats">' +
      '<span class="pg-stat"><b>' + s.steps + '/' + (s.stepsTotal || '—') + '</b> шагов пути</span>' +
      '<span class="pg-stat"><b>' + s.favorites + '</b> в избранном</span>' +
      '<span class="pg-stat"><b>' + s.artifacts + '</b> наработок ИИ</span>' +
      '<span class="pg-stat"><b>' + s.lessons + '/12</b> уроков учителя</span>' +
      '<span class="pg-stat"><b>' + s.idioms + '</b> выражений разобрано</span>' +
      (s.talkMsgs ? '<span class="pg-stat"><b>' + s.talkMsgs + '</b> реплик в диалогах</span>' : '') +
      '<span class="pg-stat"><b>' + s.keys + '</b> записей в браузере</span>' +
      '</div>' +
      '<div class="pg-actions">' +
      '<button type="button" class="t-pill on" id="pgSave">💾 Сохранить в файл</button>' +
      '<label class="t-pill pg-file">📥 Загрузить из файла<input type="file" id="pgLoad" accept="application/json,.json" hidden></label>' +
      '<button type="button" class="t-pill" id="pgRestore">☁️ Из последнего снимка</button>' +
      '</div>' +
      '<div class="pg-git pg-archive-link">' +
      '<div class="pg-git-head">☁️ <b>Архив — в одном месте</b>' +
      '<span>Сохранить и вернуть всё (наработки, <b>свои уроки</b>, слова, прогресс) — раздел «💾 Мои сохранения». ' +
      'Там же токен и автосохранение. Копия из архива читается <b>без токена</b>, поэтому после чистки кэша всё вернётся само.</span></div>' +
      '<div class="pg-git-row"><button type="button" class="t-pill on" id="pgGoArchive">☁️ Открыть архив</button></div>' +
      '</div>' +
      '<div class="pg-toast" id="homeProgressToast" hidden></div>' +
      '</div>' +
      '<div id="aiSettingsHost"></div>';   // 🔑 ключ и настройки ИИ — рядом с JSON
    host.innerHTML = html;

    // карточка ИИ появляется здесь только когда её открыли (кнопка «🤖 ИИ» или подсказка)
    var aiHost = document.getElementById('aiSettingsHost');
    if (aiHost) {
      var openAI = function () {
        if (!window.AI || !AI.mountSettings) return;
        if (AI.settingsOpen) { if (AI.settingsOpen()) { aiHost.hidden = false; AI.mountSettings(aiHost); } else { aiHost.innerHTML = ''; aiHost.hidden = true; } }
        else { aiHost.innerHTML = ''; aiHost.hidden = true; }
      };
      openAI();
      setTimeout(openAI, 60);
    }

    document.getElementById('pgSave').addEventListener('click', saveToFile);
    document.getElementById('pgRestore').addEventListener('click', restoreFromRepo);
    document.getElementById('pgLoad').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (f) loadFromFile(f);
    });

    var goArch = document.getElementById('pgGoArchive');
    if (goArch) goArch.addEventListener('click', function () {
      try { switchTab('tab35'); } catch (e) {}
    });

    var tokenInput = document.getElementById('pgToken');
    if (tokenInput && getToken()) tokenInput.value = getToken();
    var statusEl = document.getElementById('pgGitStatus');

    var pgPushBtn = document.getElementById('pgPush');
    if (pgPushBtn) pgPushBtn.addEventListener('click', function () {
      var token = (tokenInput.value || '').trim();
      if (!token) { statusEl.textContent = '⚠️ Сначала вставь токен GitHub'; return; }
      if (document.getElementById('pgRemember').checked) setToken(token);
      var btn = this;
      btn.disabled = true;
      statusEl.textContent = '⏳ отправляю…';
      pushToGit(token, function (step) { statusEl.textContent = '⏳ ' + step; })
        .then(function (payload) {
          var s2 = payload.summary || {};
          statusEl.innerHTML = '✅ Снимок в гите · шагов: <b>' + (s2.steps || 0) + '</b> · файл <code>' +
            'progress/progress-' + stamp() + '.json</code>';
          toast('☁️ Прогресс загружен в гит');
          loadIndex().then(function (idx) { renderLast(idx); });
        })
        .catch(function (err) {
          var m = String(err.message || err);
          if (/401|403/.test(m)) statusEl.innerHTML = '❌ Токен не подошёл (401/403). Проверь права <b>Contents: write</b> и что он не истёк.';
          else if (/409/.test(m)) statusEl.innerHTML = '❌ Конфликт версий (409) — нажми ещё раз.';
          else statusEl.innerHTML = '❌ ' + esc(m);
        })
        .then(function () { btn.disabled = false; });
    });
    var forget = document.getElementById('pgForget');
    if (forget) forget.addEventListener('click', function () {
      setToken('');
      if (tokenInput) tokenInput.value = '';
      statusEl.textContent = '🧹 Токен удалён с этого устройства';
    });

    loadIndex().then(function (idx) {
      renderLast(idx);
    });
  }

  function renderLast(idx) {
      var el = document.getElementById('pgLast');
      if (!el) return;
      if (!idx || !idx.snapshots || !idx.snapshots.length) {
        el.textContent = '📭 В репозитории пока нет снимков — сделай первый файл кнопкой «Сохранить в файл».';
        return;
      }
      lastInfo = idx;
      var list = idx.snapshots.map(function (s) {
        var d = new Date(s.savedAt);
        var when = isNaN(d) ? s.savedAt : d.toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
        return '<li>' + esc(when) + (s.summary && s.summary.steps ? ' · шагов: ' + s.summary.steps : '') + '</li>';
      }).join('');
      el.innerHTML = '🗂 Последние снимки в гит (хранится 3):<ul class="pg-list">' + list + '</ul>';
  }

  // счётчики на Главной должны оживать, когда наработки/уроки поменялись
  document.addEventListener('en-progress-refresh', function () { try { render(); } catch (e) {} });

  window.Progress = {
    render: render,
    build: buildPayload,
    apply: apply,
    saveToFile: saveToFile,
    pushToGit: pushToGit,
    restoreFromGit: restoreFromGit,
    getToken: getToken,
    setToken: setToken
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
