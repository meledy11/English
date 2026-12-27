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
    dupPreview: null,   // { ids: [...], n } — предпросмотр «убрать дубли»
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
      '<span class="sv-stat" data-sv-est>💡 это только твои тексты; потолок ~5 МБ ≈ 20 000 записей</span>' +
      archiveStatHtml(all) +
      '</div>' +
      (kb > 3500 ? '<div class="sv-warn">⚠ Место в браузере почти закончилось. Выгрузи JSON (📥 Экспорт) и удали то, что уже не нужно — иначе новые сохранения могут не влезть.</div>' : '');
  }

  /* ── 🧹 дубли: наработка, все слова которой уже есть в базе/связках/словаре ──
     Смысл: эти тексты ничего не добавляют — слово уже лежит в своём разделе
     (или в памяти/повторении). Письмо, разборы, диалоги и уроки не трогаем:
     там уникальный разбор вашего текста, его нигде больше нет. */
  var DUP_ALLOWED = { trans: 1, words: 1, cards: 1, cheats: 1 };
  // разборы, письмо, диалоги, уроки, лаборатория и ручные записи не трогаем никогда
  var STOP = ('the a an and or but if then than that this these those there here of to in on at by for with without from as is are was were be been being ' +
    'do does did done have has had not no yes you your yours i me my mine we our us he she it its they them their his her ' +
    'what which who whom whose when where why how all any some more most much many very can could will would shall should may might must ' +
    'about into over under out up down off again also just only so such too both each other another one two three ' +
    'значение значит перевод слово слова фраза формы форма пример примеры правило правила тема раздел разделы ' +
    'англ anglais английский русский рус по-английски переводе употребление').split(/\s+/);
  var STOP_SET = {}; STOP.forEach(function (w) { if (w) STOP_SET[w] = 1; });
  var _existsCache = {};
  function existsCached(w) {
    if (_existsCache[w] != null) return _existsCache[w];
    var res = false;
    try { if (window.WordCat && WordCat.exists) res = !!WordCat.exists(w).found; } catch (e) {}
    if (!res) { try { if (window.Memory && Memory.knows && Memory.knows(w)) res = true; } catch (e) {} }
    _existsCache[w] = res;
    return res;
  }
  // ключевые слова берём из заголовка после метки («Перевод: mother» → mother),
  // а не из тела: в примерах полно служебных слов, которых в базе нет
  function headOf(a) {
    var t = String((a && a.title) || '');
    var i = t.indexOf(':');
    if (i === -1) i = t.indexOf('·');
    return i >= 0 ? t.slice(i + 1) : t;
  }
  function wordsIn(a) {
    var txt = headOf(a);
    var found = txt.match(/[A-Za-z][A-Za-z'’\-]{2,}/g) || [];
    var seen = {}, out = [];
    for (var i = 0; i < found.length && out.length < 14; i++) {
      var w = found[i].toLowerCase().replace(/[’]/g, "'");
      if (STOP_SET[w]) continue;
      if (seen[w]) continue;
      seen[w] = 1;
      if (existsCached(w)) out.push(w); else return null;   // есть слово вне базы → не дубль
    }
    return out;
  }
  function isDupe(a) {
    if (!a || !a.id) return false;
    if (!DUP_ALLOWED[kindOf(a)]) return false;
    if (a.type === 'user') return false;
    var w = wordsIn(a);
    return !!(w && w.length);
  }
  function dupIds() {
    var all = list();
    if (all.length > 800) all = all.slice(0, 800);
    var out = [];
    all.forEach(function (a) { if (isDupe(a)) out.push(a.id); });
    return out;
  }
  function dupPanelHtml() {
    var p = state.dupPreview;
    if (!p) return '';
    if (!p.n) return '<div class="sv-dupbox ok">✅ Чистых дублей нет — все наработки содержат что-то своё.</div>' +
      '<div class="sv-dupbox-acts"><button type="button" class="sv-btn" data-sv="dup-cancel">Понятно</button></div>';
    return '<div class="sv-dupbox">🧹 <b>Дублей: ' + p.n + '</b> из ' + list().length + '. ' +
      'Их слова уже есть в словаре, связках или разделах — сами тексты ничего не добавляют. ' +
      'Письмо, разборы, диалоги, уроки и ваши ручные записи <b>не тронем</b>.' +
      '<div class="sv-dupbox-acts">' +
      '<button type="button" class="sv-btn danger" data-sv="dup-do">🗑 Удалить ' + p.n + '</button>' +
      '<button type="button" class="sv-btn" data-sv="dup-cancel">Отмена</button>' +
      '</div></div>';
  }
  function dupPreview() {
    _existsCache = {};
    var ids = dupIds();
    state.dupPreview = { ids: ids, n: ids.length };
    render();
  }
  function dupDo() {
    var p = state.dupPreview;
    if (!p || !p.ids.length) return;
    try { if (window.AI && AI.removeArtifacts) AI.removeArtifacts(p.ids); } catch (e) {}
    var n = p.ids.length;
    state.dupPreview = null;
    state.checked = {};
    if (p.ids.indexOf(state.viewId) !== -1) { state.view = 'list'; state.viewId = null; }
    if (p.ids.indexOf(state.editId) !== -1) { state.view = 'list'; state.editId = null; }
    render();
    toast('Убрано дублей: ' + n);
  }

  /* ☁️ что реально лежит в архиве git и не отстаёт ли он от телефона */
  function versionHtml() {
    var v = (window.Safe && Safe.version) ? Safe.version() : '';
    return '<span class="sv-stat">🏷️ версия приложения: ' + (v || 'проверяю…') + '</span>';
  }

  function archiveStatHtml(all) {
    var st = (window.GitSync && GitSync.state) ? GitSync.state() : {};
    var rem = st.remote;
    if (!st.token) {
      var p = state.pub;
      if (!p) { loadPublicSummary(); return '<span class="sv-stat">☁️ архив в репозитории: проверяю…</span>'; }
      if (!p.at) return '<span class="sv-stat warn">☁️ архив в репозитории: пока пусто — нажми «💾 Сохранить сейчас» (нужен токен)</span>';
      var pd = new Date(p.at);
      var pwhen = isNaN(pd) ? p.at : pd.toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
      return '<span class="sv-stat">☁️ в архиве репозитория: <b>' + p.artifacts + '</b> наработок · <b>' +
        (p.myCards || 0) + '</b> ' + plural(p.myCards || 0, 'карточка шпаргалок', 'карточки шпаргалок', 'карточек шпаргалок') + ' · <b>' +
        p.lessons + '</b> ' + plural(p.lessons, 'свой урок', 'своих урока', 'своих уроков') + ' · <b>' + p.words + '</b> ' + plural(p.words, 'слово', 'слова', 'слов') + ' · обновлён ' + pwhen +
        ' · вернуть можно без токена («⬇️ Вернуть из архива»)</span>';
    }
    if (!rem || typeof rem.artifacts !== 'number') {
      return '<span class="sv-stat">☁️ архив в git: нажми «⬇️ Забрать» или «⬆️ Отправить», чтобы увидеть состояние</span>';
    }
    var when = '';
    if (rem.at) {
      var d = new Date(rem.at);
      if (!isNaN(d)) when = ' · обновлён ' + d.toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    }
    var diff = all.length - rem.artifacts;
    var cls = diff > 0 ? ' warn' : '';
    var extra = diff > 0
      ? ' · ⚠ локально больше на ' + diff + ' — нажми «⬆️ Отправить в git»'
      : (diff < 0 ? ' · в архиве больше на ' + (-diff) + ' — нажми «⬇️ Забрать»' : ' · совпадает');
    return '<span class="sv-stat' + cls + '">☁️ в архиве git: <b>' + rem.artifacts + '</b> наработок' + when + extra + '</span>' +
      progressStatHtml(st);
  }

  /* 📦 снимок прогресса (уроки, диалоги, выражения, избранное) */
  function progressStatHtml(st) {
    if (!st || !st.token) return '';
    if (st.autoProgress === false) {
      return '<span class="sv-stat">📦 снимок прогресса: авто выключено — жми «☁️ Загрузить в гит» в «Мой прогресс»</span>';
    }
    var at = '';
    if (st.lastProgressAt) {
      var d = new Date(st.lastProgressAt);
      if (!isNaN(d)) at = ' · последний ' + d.toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    }
    return '<span class="sv-stat">📦 снимок прогресса: авто каждые 6 часов' + (at || ' · ещё не делался') + '</span>';
  }

  function plural(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
  }
  var pubAsked = false;
  function loadPublicSummary() {
    if (pubAsked || !(window.GitSync && GitSync.remoteSummary)) return;
    pubAsked = true;
    GitSync.remoteSummary().then(function (p) {
      state.pub = p || { at: '' };
      render();
    }, function () { state.pub = { at: '' }; render(); });
  }

  /* ── 🔑 токен — только для записи; вернуть можно и без него ────── */
  function tokenBoxHtml() {
    var st = (window.GitSync && GitSync.state) ? GitSync.state() : {};
    return '<details class="sv-more sv-token-box"' + (st.token ? '' : ' open') + '>' +
      '<summary>🔑 Токен GitHub ' + (st.token ? '· подключён ✓' : '· нужен только для записи в архив') + '</summary>' +
      '<div class="sv-bulk">' +
      '<input type="password" id="svToken" class="sv-search" autocomplete="off" spellcheck="false" ' +
      'placeholder="' + (st.token ? 'токен сохранён — вставь новый, чтобы заменить' : 'github_pat_…') + '">' +
      '<button type="button" class="sv-btn primary" data-sv="token-save">Сохранить токен</button>' +
      '<button type="button" class="sv-btn" data-sv="token-test">Проверить</button>' +
      (st.token ? '<button type="button" class="sv-btn ghost" data-sv="token-forget">Забыть</button>' : '') +
      '</div>' +
      '<div class="sv-autosave">Где взять: <b>github.com/settings/tokens/new</b> → галочка <b>repo</b> ' +
      '(или fine-grained: только этот репозиторий, право <b>Contents: Read and write</b>). ' +
      'Токен остаётся только в этом браузере и никогда не попадает в архив.</div>' +
      '</details>';
  }

  /* ── панель инструментов ───────────────────────────────────────── */
  /* v133: версия и кнопка обновления — вверху, до прокрутки (раньше уезжали ниже экрана) */
  function updateStripHtml() {
    var v = (window.Safe && Safe.version) ? Safe.version() : '';
    return '<div class="sv-update-strip">' +
      '<span class="sv-ver">🏷️ версия приложения: <b>' + (v || 'проверяю…') + '</b></span>' +
      '<button type="button" class="sv-btn primary sv-update-btn" data-sv="app-update" title="Проверить новую версию и загрузить её">🔄 Обновить приложение</button>' +
      '</div>';
  }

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
    /* v137: две понятные кнопки сверху — сохранить и забрать. Остальное — в «⋯ Ещё». */
    h += '<div class="sv-bulk sv-bulk-main">' +
      '<button type="button" class="sv-btn primary" data-sv="git-push" title="Сохранить всё в архив на GitHub одним нажатием">💾 Сохранить в архив</button>' +
      '<button type="button" class="sv-btn git" data-sv="git-pull" title="Забрать историю из GitHub — все наработки и свои карточки">⬇️ Вернуть из архива</button>' +
      (state.msg ? '<span class="sv-msg">' + esc(state.msg) + '</span>' : '') +
      '</div>' +
      '<div class="sv-autosave">🔄 Автосохранение работает само: как только появляется новая наработка или слово, архив обновляется. ' +
        'Кнопка «💾 Сохранить в архив» — если хочешь сохранить немедленно.</div>' +
      tokenBoxHtml() +
      '<details class="sv-more"><summary>⋯ Ещё: новая запись, экспорт, импорт, вернуть слова, удаление</summary>' +
      '<div class="sv-bulk">' +
      '<button type="button" class="sv-btn primary" data-sv="new">➕ Новая запись</button>' +
      '<button type="button" class="sv-btn" data-sv="export">📥 Экспорт в JSON</button>' +
      '<button type="button" class="sv-btn" data-sv="import" title="Загрузить архив файлом — работает без токена и без Vercel">📤 Импорт JSON</button>' +
      '<button type="button" class="sv-btn" data-sv="restore-cards" title="Найти свои карточки в наработках и вернуть их в разделы и в повторение">🛟 Вернуть слова из наработок</button>' +
      '<button type="button" class="sv-btn" data-sv="check-all">☑️ Выбрать все</button>' +
      '<button type="button" class="sv-btn danger" data-sv="delete-checked"' + (checkedCount ? '' : ' disabled') + '>🗑 Удалить выбранные' + (checkedCount ? ' (' + checkedCount + ')' : '') + '</button>' +
      '<button type="button" class="sv-btn" data-sv="dup-preview" title="Удаляет только наработки, все слова которых уже есть в словаре, связках или разделах">🧹 Убрать дубли</button>' +
      '<button type="button" class="sv-btn danger ghost" data-sv="delete-all">🧨 Удалить всё</button>' +
      '</div></details>' +
      '<input type="file" id="svImportFile" accept="application/json,.json" style="display:none">' +
      dupPanelHtml();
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
    root.innerHTML = updateStripHtml() + headHtml() + toolsHtml() + body;
    if (window.Guard && Guard.estimate) {
      Guard.estimate().then(function (e) {
        var el = root.querySelector('[data-sv-est]');
        if (!el) return;
        el.textContent = e
          ? '💡 браузер: занято ' + e.mb + ' МБ, свободно ' + e.freeMb + ' МБ — запас огромный'
          : '💡 это только твои тексты; потолок ~5 МБ ≈ 20 000 записей';
      });
    }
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
  /* 🛟 слова из наработок: своя карточка исчезла из раздела, а запись осталась */
  function restoreCards() {
    if (!window.Memory || !Memory.restoreFromArtifacts) { state.msg = 'модуль памяти не загружен'; render(); return; }
    var n = Memory.restoreFromArtifacts();
    state.msg = n
      ? '✅ вернул ' + n + ' слов из наработок — они снова в повторении и в своих разделах'
      : '✅ всё на месте: все слова из наработок уже есть в повторении';
    render();
    try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
  }

  /* ☁️ архив: одна кнопка, без вопросов */
  function gitPush() {
    if (!window.GitSync) { state.msg = 'модуль архива не загружен'; render(); return; }
    if (!GitSync.state().token) {
      state.msg = '⚠ для записи в архив нужен токен GitHub: открой ниже «🔑 Токен GitHub». Вернуть данные из архива можно и без токена — кнопка «⬇️ Вернуть из архива».';
      render();
      if (window.Guard) Guard.toast('Для записи нужен токен — поле «🔑 Токен GitHub» ниже. Читать архив можно и без него', { action: 'Как это?', onAction: function () { try { switchTab('tab35'); } catch (e) {} } });
      return;
    }
    state.msg = '⏳ отправляю в git…';
    render();
    GitSync.push({ force: true }).then(function (r) {
      state.msg = r.ok
        ? '✅ в git: ' + r.count + ' наработок · ' + r.myCards + ' своих карточек' +
          (r.guard ? ' · ветка-архив защищена от сборок' : '')
        : '⚠ ' + r.error;
      render();
    });
  }

  function gitPull() {
    if (!window.GitSync) { state.msg = 'модуль архива не загружен'; render(); return; }
    var noToken = !GitSync.state().token;
    state.msg = '⏳ читаю архив из репозитория…';
    render();
    // без токена читаем публичный архив: вернуть данные можно и после чистки кэша
    var job = (noToken && GitSync.pullPublic) ? GitSync.pullPublic() : GitSync.pull();
    job.then(function (r) {
      if (!r.ok) { state.msg = '⚠ ' + r.error; render(); return; }
      var br = r.broke || {};
      var parts = [];
      try { if (window.Memory && Memory.restoreFromArtifacts && br.artifacts) {
        var back = Memory.restoreFromArtifacts();
        if (back) parts.push('слов из наработок +' + back);
      } } catch (e) {}
      if (br.lessons) parts.push('своих уроков +' + br.lessons);
      if (br.state) parts.push('записей прогресса +' + br.state);
      if (br.artifacts) parts.push('наработок +' + br.artifacts);
      if (br.cards) parts.push('своих карточек +' + br.cards);
      if (br.words) parts.push('слов в повторение +' + br.words);
      if (r.progress) parts.push('прогресс: ' + r.progress);
      state.msg = parts.length
        ? '✅ вернул из архива — ' + parts.join(' · ')
        : '✅ архив прочитан — всё уже было на месте';
      render();
      // прогресс живёт в других вкладках — без перезагрузки его не увидеть
      if (r.progress) setTimeout(function () { location.reload(); }, 1300);
    });
  }

  /* ➕ своя запись: пустая карточка, которую можно заполнить руками */
  function newRecord() {
    var item = null;
    try { item = AI.saveArtifact({ type: 'user', title: 'Моя запись', body: '', tab: 'tab35' }); } catch (e) { item = null; }
    if (!item) { state.msg = 'не удалось создать запись'; render(); return; }
    state.view = 'edit';
    state.editId = item.id;
    state.editTitle = item.title;
    state.editBody = item.body || '';
    render();
    var t = document.getElementById('svEditTitle');
    if (t) { t.focus(); t.select(); }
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
  /* 📤 импорт архива файлом: без токена, без Vercel — на случай аварий */
  function importJson() {
    var inp = document.getElementById('svImportFile');
    if (!inp) { state.msg = 'не нашла поле файла — обнови страницу'; render(); return; }
    inp.value = '';
    inp.click();
  }
  function applyImport(file) {
    if (!file) return;
    var fr = new FileReader();
    fr.onload = function () {
      var obj = null;
      try { obj = JSON.parse(String(fr.result || '')); } catch (e) { obj = null; }
      if (!obj) { state.msg = '⚠ это не JSON-архив'; render(); return; }
      var r = null;
      try { r = (window.GitSync && GitSync.applyArchive) ? GitSync.applyArchive(obj) : null; } catch (e) { r = { ok: false, error: e.message }; }
      if (!r || !r.ok) { state.msg = '⚠ ' + ((r && r.error) || 'не удалось прочитать архив'); render(); return; }
      var br = r.broke || {};
      state.msg = '✅ из файла: наработок +' + (br.artifacts || 0) +
        ' · карточек +' + (br.cards || 0) + ' · слов +' + (br.words || 0);
      _existsCache = {};
      state.dupPreview = null;
      render();
      try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
    };
    fr.readAsText(file);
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
      if (act === 'import') importJson();
      if (act === 'new') newRecord();
      if (act === 'token-save') {
        var tv = document.getElementById('svToken');
        var tok = tv ? String(tv.value || '').trim() : '';
        if (!tok) { state.msg = '⚠ вставь токен в поле выше'; render(); return; }
        GitSync.setToken(tok);
        state.msg = '✅ токен сохранён — теперь «💾 Сохранить в архив» запишет данные в репозиторий';
        state.pub = null; pubAsked = false;
        render();
        return;
      }
      if (act === 'token-test') {
        var tv2 = document.getElementById('svToken');
        var tok2 = tv2 ? String(tv2.value || '').trim() : '';
        if (tok2) GitSync.setToken(tok2);
        var cur = GitSync.getToken ? GitSync.getToken() : '';
        if (!cur) { state.msg = '⚠ сначала вставь токен'; render(); return; }
        state.msg = '⏳ проверяю токен…'; render();
        fetch('https://api.github.com/user', { headers: { 'Authorization': 'Bearer ' + cur, 'Accept': 'application/vnd.github+json' } })
          .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, s: r.status, j: j }; }); })
          .then(function (res) {
            state.msg = (res.ok && res.j && res.j.login)
              ? '✅ токен работает — GitHub: ' + res.j.login
              : (res.s === 401 ? '❌ токен не принят (401) — выпусти новый' : '❌ ошибка ' + res.s);
            render();
          })
          .catch(function (e) { state.msg = '❌ нет связи с GitHub: ' + (e && e.message); render(); });
        return;
      }
      if (act === 'token-forget') {
        GitSync.setToken('');
        state.msg = '🧹 токен удалён с этого устройства (архив в репозитории остался)';
        render();
        return;
      }
      if (act === 'git-push') gitPush();
      if (act === 'git-pull') gitPull();
      if (act === 'restore-cards') restoreCards();
      if (act === 'app-update') {
        if (window.Safe && Safe.update) { state.msg = '🔄 Проверяю обновление…'; render(); Safe.update(); }
        return;
      }
      else if (act === 'check-all') {
        var all = filtered();
        var anyOff = all.some(function (a) { return !state.checked[a.id]; });
        state.checked = {};
        if (anyOff) all.forEach(function (a) { state.checked[a.id] = true; });
        render();
      }
      else if (act === 'dup-preview') dupPreview();
      else if (act === 'dup-cancel') { state.dupPreview = null; render(); }
      else if (act === 'dup-do') dupDo();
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
    var kd = t.closest('[data-sv-kind]');
    if (kd) { state.kind = kd.getAttribute('data-sv-kind'); state.limit = 50; render(); return; }
    var so = t.closest('[data-sv-sort]');
    if (so) { state.sort = so.getAttribute('data-sv-sort'); state.limit = 50; render(); return; }
  }

  function onChange(e) {
    if (e.target && e.target.id === 'svImportFile') { applyImport(e.target.files && e.target.files[0]); return; }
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
