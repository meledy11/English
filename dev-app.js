// ═══════════════════════════════════════════════════════════════════
// dev-app.js — «🛠 Для разработчика»: служебная вкладка
// ───────────────────────────────────────────────────────────────────
// Сюда убрано всё, что не нужно в обычной учёбе:
//   • 🩺 Проверка приложения (35 автотестов, отчёт для копирования)
//   • 🔐 Доступы: ключ DeepSeek, GitHub-токен, репозиторий архива,
//     отправка/получение архива, авто-режим
//   • 🔊 Озвучка и размер шрифта — открывают те же панели, что и сверху
//   • 🐞 Журнал ошибок: показать, скопировать, очистить
//   • ℹ️ О системе: версия, кэш, размер данных, обновление
//
// Вкладка не висит в меню: вход — кнопка «🛠» в шапке.
//
// Публичное API (window.Dev):
//   render()  — нарисовать вкладку (и прогнать проверку)
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(msg, err) {
    if (window.Guard && Guard.toast) Guard.toast(msg, { kind: err ? 'warn' : '' });
  }
  function status(msg, err) {
    var el = document.querySelector('[data-dv-status]');
    if (el) { el.textContent = msg || ''; el.className = 'dv-status' + (err ? ' err' : ''); }
  }

  /* ── 🔐 доступы: ключи, токен, архив ──────────────────────────── */
  function gitBlock() {
    var st = (window.GitSync && GitSync.state) ? GitSync.state() : { token: false, auto: false, repo: '', appRepo: '' };
    var hasKey = window.AI && AI.hasKey ? AI.hasKey() : false;
    var push = st.lastPush ? new Date(st.lastPush).toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    var pull = st.lastPull ? new Date(st.lastPull).toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';

    return '<div class="dv-card">' +
      '<div class="dv-card-head">🔐 Доступы и архив' +
        '<span class="dv-badge' + (hasKey ? ' on' : '') + '">' + (hasKey ? 'ключ ИИ есть' : 'ключа ИИ нет') + '</span>' +
        '<span class="dv-badge' + (st.token ? ' on' : '') + '">' + (st.token ? 'токен GitHub есть' : 'токена GitHub нет') + '</span>' +
      '</div>' +
      '<div class="dv-note"><b>Ключ DeepSeek</b> нужен для разборов и ИИ-заданий. Хранится только в этом браузере, в репозиторий не попадает.</div>' +
      '<div class="dv-row">' +
        '<button type="button" class="dv-btn" data-dv="aikey">🤖 Ввести ключ ИИ</button>' +
        (hasKey ? '<button type="button" class="dv-btn ghost" data-dv="aidel">🗑 Забыть ключ ИИ</button>' : '') +
      '</div>' +
      '<div class="dv-sep"></div>' +
      '<div class="dv-note"><b>GitHub-токен</b> — для архива сохранений в репозитории. Тот же токен, что в «Мой прогресс». ' +
        'Правильный токен: <b>fine-grained</b>, доступ только к <b>одному закрытому</b> репозиторию, право <b>Contents: Read and write</b>.</div>' +
      '<div class="dv-row">' +
        '<input type="password" id="dvToken" class="dv-inp" placeholder="github_pat_…" autocomplete="off" spellcheck="false" value="' + (st.token ? '••••••••' : '') + '">' +
        '<button type="button" class="dv-btn primary" data-dv="token">🔑 Сохранить</button>' +
        (st.token ? '<button type="button" class="dv-btn ghost" data-dv="forget">🚪 Забыть токен</button>' : '') +
      '</div>' +
      '<div class="dv-row">' +
        '<input type="text" id="dvRepo" class="dv-inp" placeholder="owner/репозиторий" autocomplete="off" spellcheck="false" value="' + esc(st.repo || '') + '" title="Репозиторий архива: owner/name">' +
        '<button type="button" class="dv-btn" data-dv="repo">📦 Сменить репозиторий</button>' +
      '</div>' +
      (st.isPublicRisk ? '<div class="dv-warn">🔐 <b>Архив в публичном репозитории.</b> Письма, эссе и разборы сможет прочитать любой, ' +
        'кто знает ссылку. Сделай отдельный <b>закрытый</b> репозиторий и впиши его выше — данные останутся только у тебя. ' +
        'Авто-отправка в публичный репозиторий выключена.</div>' : '') +
      '<div class="dv-row">' +
        '<button type="button" class="dv-btn primary" data-dv="push">⬆️ Отправить архив</button>' +
        '<button type="button" class="dv-btn" data-dv="pull">⬇️ Забрать из git</button>' +
        '<button type="button" class="dv-btn" data-dv="auto">' + (st.auto ? '🔕 Выключить авто' : '🔔 Включить авто') + '</button>' +
      '</div>' +
      '<div class="dv-when">' + (push ? '⬆️ отправка: ' + esc(push) : '') + (push && pull ? ' · ' : '') +
        (pull ? '⬇️ получение: ' + esc(pull) : '') + (push || pull ? '' : 'обмена ещё не было') + '</div>' +
      '<div class="dv-status" data-dv-status="1"></div>' +
      '</div>';
  }

  /* ── 🔊 озвучка и шрифт ───────────────────────────────────────── */
  function speechBlock() {
    return '<div class="dv-card">' +
      '<div class="dv-card-head">🔊 Озвучка, переводы, шрифт</div>' +
      '<div class="dv-note">Это те же настройки, что кнопка «🔊 Озвучка и настройки» наверху страницы — открываются тем же окном.</div>' +
      '<div class="dv-row">' +
        '<button type="button" class="dv-btn" data-dv="speech">🔊 Озвучка и настройки</button>' +
        '<button type="button" class="dv-btn" data-dv="font-up">A+ крупнее</button>' +
        '<button type="button" class="dv-btn" data-dv="font-down">A− мельче</button>' +
      '</div>' +
      '<div class="dv-note" style="margin-top:8px">Голос и скорость озвучки берутся из браузера: если слово звучит странно — выбери другой голос в настройках.</div>' +
      '</div>';
  }

  /* ── 🐞 журнал ошибок ─────────────────────────────────────────── */
  function errorsBlock() {
    if (!window.Guard) return '';
    var n = Guard.errors().length;
    return '<div class="dv-card">' +
      '<div class="dv-card-head">🐞 Журнал ошибок' + '<span class="dv-badge' + (n ? ' bad' : ' on') + '">' + (n ? n + ' записей' : 'пусто') + '</span></div>' +
      '<div class="dv-note">Если что-то сломалось — здесь последние 30 ошибок. Их можно скопировать и прислать: по тексту сразу видно причину.</div>' +
      '<div class="dv-row">' +
        '<button type="button" class="dv-btn" data-dv="errs">👁 Показать ошибки</button>' +
        '<button type="button" class="dv-btn ghost" data-dv="errc">🧹 Очистить журнал</button>' +
      '</div></div>';
  }

  /* ── ℹ️ о системе ─────────────────────────────────────────────── */
  function aboutBlock() {
    var u = window.Guard ? Guard.usage() : { kb: 0, pct: 0 };
    var cache = '';
    return '<div class="dv-card">' +
      '<div class="dv-card-head">ℹ️ О системе</div>' +
      '<div class="dv-info">' +
        '<div><span>мои записи (localStorage)</span><b>' + u.kb + ' КБ · потолок ~5 МБ</b></div>' +
        '<div><span>всего занято браузером</span><b data-dv-est>проверяю…</b></div>' +
        '<div><span>офлайн-кэш</span><b data-dv-cache>проверяю…</b></div>' +
        '<div><span>защита от автоочистки</span><b data-dv-persist>проверяю…</b></div>' +
        '<div><span>браузер</span><b>' + esc((navigator.userAgent.match(/(Chrome|Firefox|Safari|Edg)\/[\d.]+/) || ['—'])[0]) + '</b></div>' +
      '</div>' +
      '<div class="dv-note" style="margin-top:8px"><b>Как это работает.</b> Записи лежат в localStorage — это ~5 МБ на сайт, ' +
        'примерно <b>20 000 записей</b>. Само хранилище не чистится, но браузер может вытеснить данные, если сайт давно не открывали ' +
        '(Safari — через 7 дней) или на устройстве мало места. Кнопка ниже просит браузер этого не делать, а архив в git — страховка.</div>' +
      '<div class="dv-row">' +
        '<button type="button" class="dv-btn" data-dv="protect">🔒 Защитить данные от автоочистки</button>' +
        '<button type="button" class="dv-btn" data-dv="reload">🔄 Обновить приложение</button>' +
        '<button type="button" class="dv-btn ghost" data-dv="clear-cache">🧹 Пересоздать кэш</button>' +
      '</div></div>';
  }

  /* ── действия ─────────────────────────────────────────────────── */
  function act(what) {
    if (what === 'aikey') { if (window.AI && AI.askKey) AI.askKey(); return; }
    if (what === 'aidel') {
      try { localStorage.removeItem('enAI:v1'); } catch (e) {}
      toast('🗑 Ключ ИИ удалён из этого браузера');
      render();
      return;
    }
    if (what === 'token') {
      var inp = document.getElementById('dvToken');
      var val = inp ? String(inp.value || '').trim() : '';
      var masked = !val || val.indexOf('•') === 0;
      var hasTok = GitSync.state().token;
      if (masked && !hasTok) { status('вставь токен целиком (github_pat_…)', true); return; }
      var rp = document.getElementById('dvRepo');
      var newRepo = rp ? String(rp.value || '').trim() : '';
      if (!masked) GitSync.setToken(val);
      if (newRepo && newRepo !== GitSync.state().repo) GitSync.setRepo(newRepo);
      if (inp) inp.value = '••••••••';
      status('✅ сохранено: ' + GitSync.state().repo);
      return;
    }
    if (what === 'repo') {
      var r2 = document.getElementById('dvRepo');
      var v = r2 ? String(r2.value || '').trim() : '';
      if (!v) { status('впиши репозиторий вида owner/name', true); return; }
      GitSync.setRepo(v);
      status('📦 репозиторий архива: ' + GitSync.state().repo + (GitSync.state().isPublicRisk ? ' (публичный — с предупреждением)' : ''));
      return;
    }
    if (what === 'forget') {
      GitSync.setToken('');
      GitSync.allowPublic && GitSync.allowPublic(false);
      var i2 = document.getElementById('dvToken'); if (i2) i2.value = '';
      toast('🚪 Токен удалён из этого браузера');
      render();
      return;
    }
    if (what === 'push') {
      status('⏳ отправляю…');
      GitSync.push().then(function (r) {
        if (r.ok) { GitSync.allowPublic(false); status('✅ в git: ' + r.count + ' наработок · ' + r.myCards + ' карточек'); render(); return; }
        if (r.needsConfirm) { GitSync.allowPublic(true); status('🔐 ' + r.error, true); return; }
        status('⚠ ' + r.error, true);
      });
      return;
    }
    if (what === 'pull') {
      status('⏳ забираю…');
      GitSync.pull().then(function (r) {
        if (r.ok) { status(r.added ? '✅ добавлено из git: ' + r.added : '✅ всё уже на месте'); render(); }
        else { status('⚠ ' + r.error, true); }
      });
      return;
    }
    if (what === 'auto') {
      var now = GitSync.state().auto;
      GitSync.setAuto(!now);
      render();
      toast(!now ? '🔔 авто включено' : '🔕 авто выключено');
      return;
    }
    if (what === 'speech') {
      var b = document.getElementById('audioSettingsBtn');
      if (b) { b.click(); b.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      else toast('Панель озвучки не найдена', true);
      return;
    }
    if (what === 'font-up' || what === 'font-down') {
      var btn = document.getElementById(what === 'font-up' ? 'fontPlusBtn' : 'fontMinusBtn');
      if (btn) btn.click();
      else {
        var root = document.documentElement;
        var cur = parseFloat(getComputedStyle(root).fontSize) || 16;
        root.style.fontSize = (cur + (what === 'font-up' ? 1 : -1)) + 'px';
      }
      return;
    }
    if (what === 'errs') { if (window.Guard) Guard.showErrors(); return; }
    if (what === 'errc') { if (window.Guard) { Guard.clearErrors(); toast('🧹 Журнал ошибок очищен'); render(); } return; }
    if (what === 'protect') {
      if (!window.Guard || !Guard.persist) { toast('браузер не умеет', true); return; }
      Guard.persist().then(function (ok) {
        toast(ok ? '🔒 Готово: браузер не будет вытеснять данные' : '⚠ Браузер отказал — добавь приложение на главный экран', !ok);
        render();
      });
      return;
    }
    if (what === 'reload') { location.reload(); return; }
    if (what === 'clear-cache') {
      if (!('caches' in window)) { toast('Кэш не поддерживается', true); return; }
      caches.keys().then(function (keys) {
        return Promise.all(keys.map(function (k) { return caches.delete(k); }));
      }).then(function () { location.reload(); });
      return;
    }
  }

  /* ── рендер ───────────────────────────────────────────────────── */
  function render() {
    var root = document.getElementById('devRoot');
    if (!root) return;
    root.innerHTML =
      '<div class="dv-head">🛠 Для разработчика' +
        '<div class="dv-sub">Служебный раздел: проверка приложения, ключи и архив, озвучка, журнал ошибок. ' +
        'В обычном меню его нет — вход по кнопке <b>🛠</b> в шапке.</div>' +
      '</div>' +
      speechBlock() +
      errorsBlock() +
      aboutBlock() +
      '<div class="dv-card dv-card-clean"><div id="diagRoot"></div></div>' +
      gitBlock();

    if (window.Guard && Guard.estimate) {
      Guard.estimate().then(function (e) {
        var el = root.querySelector('[data-dv-est]');
        if (el && e) el.textContent = e.mb + ' МБ занято · ' + e.freeMb + ' МБ свободно';
        else if (el) el.textContent = 'браузер не сообщает';
      });
      Guard.persist().then(function (ok) {
        var el = root.querySelector('[data-dv-persist]');
        if (el) el.textContent = ok ? 'да — браузер не вытеснит' : 'нет — включи кнопкой ниже';
      });
    }
    // кэш: какое имя
    if ('caches' in window) {
      caches.keys().then(function (keys) {
        var mine = keys.filter(function (k) { return k.indexOf('english-cards-') === 0; });
        var el = root.querySelector('[data-dv-cache]');
        if (el) el.textContent = mine.length ? mine[0].replace('english-cards-', '').replace('-cache', '') : 'нет';
      });
    }

    if (window.Diag && Diag.render) Diag.render();
  }

  function wire(e) {
    var b = e.target.closest ? e.target.closest('[data-dv]') : null;
    if (!b) return;
    e.preventDefault();
    act(b.getAttribute('data-dv'));
  }

  document.addEventListener('click', wire);

  window.Dev = { render: render, act: act };
})();
