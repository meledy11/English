/* ═══════════════════════════════════════════════════════════════════
   saves-app.js — вкладка «💾 Мои сохранения»
   Управление всеми наработками ИИ (ключ enAI:saved:v1):
     • список с поиском, фильтром по типу и сортировкой
     • 👁 открыть целиком (таблицы рендерятся)
     • ✏️ редактировать заголовок и текст (правка руками)
     • 🗑 удалить одну / выбранные / все
     • ⭐ в избранное, 📌 в повторение
     • 📥 экспорт наработок в JSON-файл
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var root = null;
  var state = {
    q: '',
    type: 'all',
    kind: 'all',
    sort: 'new',
    view: 'list',     // list | edit | view
    editId: null,
    editTitle: '',
    editBody: '',
    viewId: null,
    checked: {},
    msg: '',
    gitMsg: '',
    gitErr: false,
    limit: 50
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function list() {
    try { return (window.AI && AI.artifacts) ? AI.artifacts() : []; } catch (e) { return []; }
  }
  function byId(id) {
    var a = list();
    for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
    return null;
  }
  function kindOf(a) { return (window.AI && AI.kindOf) ? AI.kindOf(a) : 'other'; }
  function kindLabel(k) { return (window.AI && AI.kindLabel) ? AI.kindLabel(k) : '🤖 Другое'; }
  function typeLabel(a) {
    if (!a) return '';
    return kindLabel(kindOf(a));
  }
  function when(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    if (isNaN(d)) return '';
    return d.toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
  function plain(s) { return String(s || '').replace(/[#*`>|\-]/g, ' ').replace(/\s+/g, ' ').trim(); }

  function filtered() {
    var q = state.q.toLowerCase().trim();
    var arr = list().filter(function (a) {
      if (state.kind !== 'all' && kindOf(a) !== state.kind) return false;
      if (state.type !== 'all' && (a.type || 'ai') !== state.type) return false;
      if (!q) return true;
      return ((a.title || '') + ' ' + (a.body || '')).toLowerCase().indexOf(q) !== -1;
    });
    var order = (window.AI && AI.kindOrder) || ['other'];
    arr.sort(function (x, y) {
      var dx = (x.editedAt || x.at || 0), dy = (y.editedAt || y.at || 0);
      if (state.sort === 'old') return dx - dy;
      if (state.sort === 'az') return String(x.title || '').localeCompare(String(y.title || ''), 'ru');
      if (state.sort === 'kind') {
        var kx = order.indexOf(kindOf(x)), ky = order.indexOf(kindOf(y));
        if (kx !== ky) return kx - ky;
        return dy - dx;
      }
      return dy - dx;
    });
    return arr;
  }

  // какие виды вообще есть в сохранениях и сколько их
  function kindCounts() {
    var all = list(), m = {}, order = [];
    all.forEach(function (a) {
      var k = kindOf(a);
      if (!m[k]) { m[k] = 0; order.push(k); }
      m[k]++;
    });
    var base = (window.AI && AI.kindOrder) || [];
    order.sort(function (x, y) {
      var ix = base.indexOf(x), iy = base.indexOf(y);
      return (ix < 0 ? 99 : ix) - (iy < 0 ? 99 : iy);
    });
    return { map: m, order: order, total: all.length };
  }

  /* ── шапка со счётчиками ───────────────────────────────────────── */
  function headHtml() {
    var all = list();
    var bytes = (window.AI && AI.savedBytes) ? AI.savedBytes() : 0;
    var kb = Math.round(bytes / 1024); // КБ в единицах квоты браузера (~5 МБ = 5120 КБ)
    var kbLabel = kb >= 1024 ? (kb / 1024).toFixed(1) + ' МБ' : kb + ' КБ';
    var ai = all.filter(function (a) { return (a.type || 'ai') === 'ai'; }).length;
    var lessons = all.filter(function (a) { return a.type === 'lesson'; }).length;
    return '<div class="sv-head"><div class="sv-head-ico">💾</div><div>' +
      '<h2>Мои сохранения — всё, что сделал ИИ</h2>' +
      '<p>Здесь лежат все наработки: разборы, лаборатория слова, уроки учителя, диалоги и ответы на вопросы. ' +
      'Можно открыть, <b>отредактировать</b> текст, <b>удалить</b> лишнее и выгрузить в JSON. ' +
      'Эти же сохранения ищутся общим поиском (Ctrl/⌘ + K) и попадают в снимок для гита.</p></div></div>' +
      '<div class="sv-stats">' +
      '<span class="sv-stat">💾 всего: <b>' + all.length + '</b></span>' +
      '<span class="sv-stat">🤖 ответов ИИ: <b>' + ai + '</b></span>' +
      '<span class="sv-stat">📚 видов: <b>' + kindCounts().order.length + '</b></span>' +
      '<span class="sv-stat">📦 лимита нет: хранится всё, что ты сохранила</span>' +
      '<span class="sv-stat' + (kb > 3000 ? ' warn' : '') + '">💽 занято: <b>' + kbLabel + '</b> из ~5 МБ браузера</span>' +
      '<span class="sv-stat">💡 это только твои тексты — сама программа (~4 МБ офлайн-кэша) считается отдельно</span>' +
      '</div>' +
      (kb > 3500 ? '<div class="sv-warn">⚠ Место в браузере почти закончилось. Выгрузи JSON (📥 Экспорт) и удали то, что уже не нужно — иначе новые сохранения могут не влезть.</div>' : '');
  }

  /* ── ☁️ архив в git ────────────────────────────────────────────── */
  function gitHtml() {
    var st = (window.GitSync && GitSync.state) ? GitSync.state() : { token: false, auto: false, lastPush: '', lastPull: '' };
    var push = st.lastPush ? new Date(st.lastPush).toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    var pull = st.lastPull ? new Date(st.lastPull).toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    return '<div class="sv-git">' +
      '<div class="sv-git-head">☁️ Архив в git — сохранения в репозитории' +
        '<span class="sv-git-badge' + (st.token ? ' on' : '') + '">' + (st.token ? 'токен есть' : 'нужен токен') + '</span>' +
        '<span class="sv-git-badge' + (st.auto && st.token ? ' on' : '') + '">' + (st.auto ? 'авто' : 'вручную') + '</span>' +
      '</div>' +
      (st.isPublicRisk ? '<div class="sv-git-warn">🔐 <b>Внимание.</b> Архив лежит в том же <b>публичном</b> репозитории, что и само приложение, — ' +
        'значит письма, эссе и разборы сможет прочитать любой, кто знает ссылку. Сделай отдельный <b>закрытый</b> репозиторий ' +
        '(например <code>meledy11/English-archive</code>, Private) и впиши его в поле выше — данные останутся только у тебя.</div>' : '') +
      '<div class="sv-git-note"><b>Зачем вторая копия.</b> В браузере (localStorage) — <b>рабочая</b> копия: её читает приложение, ' +
        'и она работает без интернета. JSON-файл — снимок руками. Git — <b>архив навсегда</b>: бесплатно, с историей, ' +
        'открывается с любого устройства. Файл в репозитории: <code>' + esc((window.GitSync && GitSync.path) || 'data/my-saves.json') + '</code></div>' +
      '<div class="sv-git-row">' +
        '<input type="password" id="svGitToken" class="sv-git-token" placeholder="github_pat_… (тот же, что в «Мой прогресс»)" ' +
          'autocomplete="off" spellcheck="false" value="' + (st.token ? '••••••••' : '') + '">' +
        '<input type="text" id="svGitRepo" class="sv-git-repo" placeholder="meledy11/English" ' +
          'autocomplete="off" spellcheck="false" value="' + esc(st.repo || '') + '" title="Репозиторий для архива: owner/name. Лучше отдельный ЗАКРЫТЫЙ">' +
        '<button type="button" class="sv-btn" data-sv-git="token">🔑 Сохранить</button>' +
        (st.token ? '<button type="button" class="sv-btn" data-sv-git="forget">🚪 Забыть токен</button>' : '') +
      '</div>' +
      '<div class="sv-git-actions">' +
        '<button type="button" class="sv-btn primary" data-sv-git="push">⬆️ Отправить в git</button>' +
        '<button type="button" class="sv-btn" data-sv-git="pull">⬇️ Забрать из git</button>' +
        '<button type="button" class="sv-btn" data-sv-git="auto">' + (st.auto ? '🔕 Выключить авто' : '🔔 Включить авто') + '</button>' +
        '<span class="sv-git-status' + (state.gitErr ? ' err' : '') + '" data-sv-git-status="1">' + esc(state.gitMsg || '') + '</span>' +
      '</div>' +
      (push || pull ? '<div class="sv-git-when">' +
        (push ? '⬆️ отправка: ' + esc(push) : '') + (push && pull ? ' · ' : '') +
        (pull ? '⬇️ получение: ' + esc(pull) : '') + '</div>' : '') +
      '</div>';
  }

  function gitStatus(msg, err) {
    state.gitMsg = msg || '';
    state.gitErr = !!err;
    var el = document.querySelector('[data-sv-git-status]');
    if (el) {
      el.textContent = state.gitMsg;
      el.className = 'sv-git-status' + (err ? ' err' : '');
    }
  }

  function gitAction(what) {
    if (!window.GitSync) { gitStatus('модуль не подключён', true); return; }
    if (what === 'token') {
      var inp = document.getElementById('svGitToken');
      var val = inp ? String(inp.value || '').trim() : '';
      var masked = !val || val.indexOf('•') === 0;
      var hasTok = GitSync.state().token;
      if (masked && !hasTok) { gitStatus('вставь токен целиком (github_pat_…)', true); return; }
      var rp = document.getElementById('svGitRepo');
      var newRepo = rp ? String(rp.value || '').trim() : '';
      if (!masked) GitSync.setToken(val);
      if (newRepo && newRepo !== GitSync.state().repo) GitSync.setRepo(newRepo);
      if (inp) inp.value = '••••••••';
      var st2 = GitSync.state();
      gitStatus('✅ сохранено: ' + (masked ? 'репозиторий ' + st2.repo : 'токен и репозиторий ' + st2.repo));
      render();
      return;
    }
    if (what === 'forget') {
      GitSync.setToken('');
      var i2 = document.getElementById('svGitToken'); if (i2) i2.value = '';
      gitStatus('🚪 токен удалён из этого браузера');
      render();
      return;
    }
    if (what === 'auto') {
      var now = GitSync.state().auto;
      GitSync.setAuto(!now);
      render();
      gitStatus(!now ? '🔔 авто включено: после каждого сохранения архив обновится сам' : '🔕 авто выключено');
      return;
    }
    if (what === 'push') {
      gitStatus('⏳ отправляю…');
      GitSync.push().then(function (r) {
        if (r.ok) { GitSync.allowPublic(false); gitStatus('✅ в git: ' + r.count + ' наработок · ' + r.myCards + ' своих карточек'); render(); return; }
        if (r.needsConfirm) { GitSync.allowPublic(true); gitStatus('🔐 ' + r.error, true); return; }
        gitStatus('⚠ ' + r.error, true);
      });
      return;
    }
    if (what === 'pull') {
      gitStatus('⏳ забираю…');
      GitSync.pull().then(function (r) {
        if (r.ok) {
          state.limit = 50;
          gitStatus(r.added ? '✅ добавлено из git: ' + r.added : '✅ всё уже на месте');
          render();
        } else { gitStatus('⚠ ' + r.error, true); }
      });
    }
  }

  /* ── панель инструментов ───────────────────────────────────────── */
  function toolsHtml() {
    var kc = kindCounts();
    var h = '<div class="sv-tools">' +
      '<input type="text" id="svSearch" class="sv-search" autocomplete="off" ' +
      'placeholder="🔍 найти сохранение: слово, тема, часть текста…" value="' + esc(state.q) + '">' +
      '<div class="sv-chips">' +
      '<button type="button" class="sv-chip' + (state.kind === 'all' ? ' on' : '') + '" data-sv-kind="all">Все · ' + kc.total + '</button>' +
      kc.order.map(function (k) {
        return '<button type="button" class="sv-chip' + (state.kind === k ? ' on' : '') + '" data-sv-kind="' + esc(k) + '">' +
          kindLabel(k) + ' · ' + kc.map[k] + '</button>';
      }).join('') +
      '</div>' +
      '<div class="sv-sortrow">' +
      '<span class="sv-sortcap">Сортировка:</span>' +
      [['new', '↓ новые'], ['old', '↑ старые'], ['az', 'А→Я'], ['kind', 'по видам']].map(function (pr) {
        return '<button type="button" class="sv-chip' + (state.sort === pr[0] ? ' on' : '') + '" data-sv-sort="' + pr[0] + '">' + pr[1] + '</button>';
      }).join('') +
      '</div></div>';

    var checkedCount = Object.keys(state.checked).filter(function (k) { return state.checked[k]; }).length;
    h += '<div class="sv-bulk">' +
      '<button type="button" class="sv-btn" data-sv="export">📥 Экспорт в JSON</button>' +
      '<button type="button" class="sv-btn" data-sv="check-all">☑️ Выбрать все</button>' +
      '<button type="button" class="sv-btn danger" data-sv="delete-checked"' + (checkedCount ? '' : ' disabled') + '>🗑 Удалить выбранные' + (checkedCount ? ' (' + checkedCount + ')' : '') + '</button>' +
      '<button type="button" class="sv-btn danger ghost" data-sv="delete-all">🧨 Удалить всё</button>' +
      (state.msg ? '<span class="sv-msg">' + esc(state.msg) + '</span>' : '') +
      '</div>';
    return h;
  }

  /* ── список ────────────────────────────────────────────────────── */
  function rowHtml(a) {
    var on = !!state.checked[a.id];
    return '<div class="sv-row' + (on ? ' on' : '') + '" data-sv-row="' + esc(a.id) + '">' +
      '<label class="sv-check"><input type="checkbox" data-sv-check="' + esc(a.id) + '"' + (on ? ' checked' : '') + ' aria-label="Выбрать"></label>' +
      '<div class="sv-row-body">' +
      '<div class="sv-row-top"><b class="sv-row-title">' + esc(a.title) + '</b>' +
      '<span class="sv-row-type kind-' + esc(kindOf(a)) + '">' + typeLabel(a) + '</span>' +
      '<span class="sv-row-date">' + esc(when(a.editedAt || a.at)) + (a.editedAt ? ' · правка' : '') + '</span></div>' +
      '<div class="sv-row-prev">' + esc(plain(a.body).slice(0, 160)) + (plain(a.body).length > 160 ? '…' : '') + '</div>' +
      '</div>' +
      '<div class="sv-row-btns">' +
      '<button type="button" class="sv-btn" data-sv-view="' + esc(a.id) + '" title="Открыть целиком">👁</button>' +
      '<button type="button" class="sv-btn" data-sv-edit="' + esc(a.id) + '" title="Редактировать">✏️</button>' +
      '<button type="button" class="sv-btn" data-sv-fav="' + esc(a.id) + '" title="В избранное">⭐</button>' +
      '<button type="button" class="sv-btn" data-sv-srs="' + esc(a.id) + '" title="В повторение">📌</button>' +
      '<button type="button" class="sv-btn danger" data-sv-del="' + esc(a.id) + '" title="Удалить">🗑</button>' +
      '</div></div>';
  }

  function listHtml() {
    var all = filtered();
    var arr = all.slice(0, state.limit || 50);
    if (!all.length) {
      return '<div class="sv-empty">Пока пусто. Как только попросишь ИИ что-то разобрать — ответ появится здесь сам. ' +
        'Сохранений ищутся и в общем поиске (Ctrl/⌘ + K).</div>';
    }
    var h = '<div class="sv-list">' + arr.map(rowHtml).join('') + '</div>';
    if (all.length > arr.length) {
      h += '<div class="sv-more"><button type="button" class="sv-btn" data-sv="more">Показать ещё ' +
        Math.min(50, all.length - arr.length) + ' из ' + (all.length - arr.length) + '</button>' +
        '<span class="sv-more-note">показано ' + arr.length + ' из ' + all.length + '</span></div>';
    }
    return h;
  }

  /* ── просмотр целиком ──────────────────────────────────────────── */
  function viewHtml() {
    var a = byId(state.viewId);
    if (!a) { state.view = 'list'; return listHtml(); }
    var body = (window.AI && AI.renderText) ? AI.renderText(a.body || '') : esc(a.body || '');
    return '<div class="sv-panel">' +
      '<div class="sv-panel-head"><b>👁 ' + esc(a.title) + '</b>' +
      '<span class="sv-row-type kind-' + esc(kindOf(a)) + '">' + typeLabel(a) + '</span>' +
      '<span class="sv-row-date">' + esc(when(a.editedAt || a.at)) + '</span>' +
      '<span class="sv-panel-tools">' +
      '<button type="button" class="sv-btn" data-sv-fav="' + esc(a.id) + '" title="В избранное">⭐</button>' +
      '<button type="button" class="sv-btn" data-sv-srs="' + esc(a.id) + '" title="В повторение">📌</button>' +
      '<button type="button" class="sv-btn" data-sv-edit="' + esc(a.id) + '">✏️ Править</button>' +
      '<button type="button" class="sv-btn" data-sv="back">✕ Закрыть</button>' +
      '</span></div>' +
      '<div class="sv-panel-body">' + body + '</div></div>';
  }

  /* ── редактирование ────────────────────────────────────────────── */
  function editHtml() {
    var a = byId(state.editId);
    if (!a) { state.view = 'list'; return listHtml(); }
    return '<div class="sv-panel">' +
      '<div class="sv-panel-head"><b>✏️ Редактирование</b>' +
      '<span class="sv-row-type kind-' + esc(kindOf(a)) + '">' + typeLabel(a) + '</span>' +
      '<span class="sv-row-date">' + esc(when(a.at)) + '</span></div>' +
      '<label class="sv-label">Заголовок' +
      '<input type="text" id="svEditTitle" class="sv-input" value="' + esc(state.editTitle) + '" maxlength="160"></label>' +
      '<label class="sv-label">Текст (можно править руками; markdown-таблицы сохраняются)' +
      '<textarea id="svEditBody" class="sv-textarea" rows="14">' + esc(state.editBody) + '</textarea></label>' +
      '<div class="sv-panel-btns">' +
      '<button type="button" class="sv-btn primary" data-sv="save-edit">💾 Сохранить</button>' +
      '<button type="button" class="sv-btn" data-sv="cancel-edit">Отмена</button>' +
      '<button type="button" class="sv-btn danger" data-sv-del="' + esc(a.id) + '">🗑 Удалить</button>' +
      '</div></div>';
  }

  /* ── рендер ────────────────────────────────────────────────────── */
  function render() {
    root = root || document.getElementById('savesRoot');
    if (!root) return;
    var body = state.view === 'view' ? viewHtml() : (state.view === 'edit' ? editHtml() : listHtml());
    root.innerHTML = headHtml() + toolsHtml() + gitHtml() + body;
    if (state.view === 'edit') {
      var t = root.querySelector('#svEditTitle');
      var b = root.querySelector('#svEditBody');
      if (t) t.addEventListener('input', function () { state.editTitle = t.value; });
      if (b) b.addEventListener('input', function () { state.editBody = b.value; });
    }
  }

  /* ── действия ──────────────────────────────────────────────────── */
  function toast(msg) {
    state.msg = msg;
    render();
    setTimeout(function () { state.msg = ''; if (root) render(); }, 3200);
  }
  function openEdit(id) {
    var a = byId(id);
    if (!a) return;
    state.view = 'edit'; state.editId = id;
    state.editTitle = a.title || '';
    state.editBody = a.body || '';
    render();
    try { root.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
  }
  function saveEdit() {
    if (!state.editId) return;
    var t = state.editTitle.trim();
    var b = state.editBody;
    if (!t) { toast('Заголовок не может быть пустым'); return; }
    var res = (window.AI && AI.updateArtifact) ? AI.updateArtifact(state.editId, { title: t, body: b }) : null;
    state.view = res ? 'view' : 'list';
    state.viewId = res ? res.id : null;
    render();
    toast('Сохранено');
  }
  function del(id) {
    var a = byId(id);
    if (!a) return;
    if (!window.confirm('Удалить сохранение «' + a.title + '»? Это действие не отменить.')) return;
    try { if (window.AI && AI.removeArtifact) AI.removeArtifact(id); } catch (e) {}
    delete state.checked[id];
    if (state.viewId === id) { state.view = 'list'; state.viewId = null; }
    if (state.editId === id) { state.view = 'list'; state.editId = null; }
    render();
    toast('Удалено');
  }
  function delChecked() {
    var ids = Object.keys(state.checked).filter(function (k) { return state.checked[k]; });
    if (!ids.length) return;
    if (!window.confirm('Удалить ' + ids.length + ' сохранени(й)?')) return;
    try { if (window.AI && AI.removeArtifacts) AI.removeArtifacts(ids); } catch (e) {}
    state.checked = {};
    render();
    toast('Удалено: ' + ids.length);
  }
  function delAll() {
    var n = list().length;
    if (!n) return;
    if (!window.confirm('Удалить ВСЕ сохранения (' + n + ')? Избранное и прогресс уроков останутся.')) return;
    try { if (window.AI && AI.clearArtifacts) AI.clearArtifacts(); } catch (e) {}
    state.checked = {}; state.view = 'list';
    render();
    toast('Все сохранения удалены');
  }
  function exportJson() {
    try { localStorage.setItem('enBackup:v1', JSON.stringify({ exportedAt: new Date().toISOString(), count: list().length })); } catch (e) {}
    var data = { app: 'english-cards', kind: 'ai-saves', savedAt: new Date().toISOString(), count: list().length, items: list() };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    var d = new Date();
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    a.href = URL.createObjectURL(blob);
    a.download = 'ai-saves-' + d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('Экспортировано: ' + list().length);
  }
  function toFav(id) {
    var a = byId(id);
    if (!a || !window.Favorites) return;
    try {
      Favorites.toggle({
        id: 'save:' + a.id, type: 'other', title: a.title,
        subtitle: 'Моё сохранение ИИ', translation: plain(a.body).slice(0, 200),
        speakText: '', note: when(a.at)
      });
    } catch (e) {}
    render();
  }
  function toSrs(id) {
    var a = byId(id);
    if (!a || !window.Memory) return;
    try { Memory.record({ en: a.title, ru: plain(a.body).slice(0, 160), type: 'phrase' }, 'hard'); } catch (e) {}
    toast('Отправлено в повторение');
  }

  function onClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest('[data-sv]');
    if (b) {
      var act = b.getAttribute('data-sv');
      if (act === 'export') exportJson();
      else if (act === 'check-all') {
        var all = filtered();
        var anyOff = all.some(function (a) { return !state.checked[a.id]; });
        state.checked = {};
        if (anyOff) all.forEach(function (a) { state.checked[a.id] = true; });
        render();
      }
      else if (act === 'delete-checked') delChecked();
      else if (act === 'delete-all') delAll();
      else if (act === 'save-edit') saveEdit();
      else if (act === 'cancel-edit') { state.view = 'list'; render(); }
      else if (act === 'back') { state.view = 'list'; state.viewId = null; render(); }
      else if (act === 'more') { state.limit = (state.limit || 50) + 50; render(); }
      return;
    }
    var view = t.closest('[data-sv-view]');
    if (view) { state.view = 'view'; state.viewId = view.getAttribute('data-sv-view'); render(); try { root.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (err) {} return; }
    var ed = t.closest('[data-sv-edit]');
    if (ed) { openEdit(ed.getAttribute('data-sv-edit')); return; }
    var dl = t.closest('[data-sv-del]');
    if (dl) { del(dl.getAttribute('data-sv-del')); return; }
    var fav = t.closest('[data-sv-fav]');
    if (fav) { toFav(fav.getAttribute('data-sv-fav')); return; }
    var srs = t.closest('[data-sv-srs]');
    if (srs) { toSrs(srs.getAttribute('data-sv-srs')); return; }
    var ty = t.closest('[data-sv-type]');
    if (ty) { state.type = ty.getAttribute('data-sv-type'); state.limit = 50; render(); return; }
    var gt = t.closest('[data-sv-git]');
    if (gt) { gitAction(gt.getAttribute('data-sv-git')); return; }
    var kd = t.closest('[data-sv-kind]');
    if (kd) { state.kind = kd.getAttribute('data-sv-kind'); state.limit = 50; render(); return; }
    var so = t.closest('[data-sv-sort]');
    if (so) { state.sort = so.getAttribute('data-sv-sort'); state.limit = 50; render(); return; }
  }

  function onChange(e) {
    var c = e.target.closest ? e.target.closest('[data-sv-check]') : null;
    if (!c) return;
    var id = c.getAttribute('data-sv-check');
    state.checked[id] = c.checked;
    render();
  }

  function onInput(e) {
    if (e.target && e.target.id === 'svSearch') {
      state.q = e.target.value;
      var pos = e.target.selectionStart;
      render();
      var inp = root.querySelector('#svSearch');
      if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (err) {} }
    }
  }

  function boot() {
    root = document.getElementById('savesRoot');
    if (!root) return;
    if (root.getAttribute('data-sv-bound') !== '1') {
      root.setAttribute('data-sv-bound', '1');
      root.addEventListener('click', onClick);
      root.addEventListener('change', onChange);
      root.addEventListener('input', onInput);
    }
    render();
  }

  // ⬅ из правки/просмотра возвращает к списку сохранений
  if (window.Nav) {
    Nav.register('savesRoot', {
      get: function () { return state.view !== 'list' ? state.view : null; },
      back: function () { state.view = 'list'; state.viewId = null; state.editId = null; render(); },
      forward: function () { if (state.viewId) { state.view = 'view'; } render(); }
    });
  }

  window.Saves = {
    render: function () { root = document.getElementById('savesRoot'); render(); },
    state: function () { return state; },
    list: list,
    count: function () { return list().length; },
    edit: function (id) { state.view = 'edit'; openEdit(id); },
    view: function (id) { state.view = 'view'; state.viewId = id; render(); },
    exportJson: exportJson
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
