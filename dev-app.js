// ═══════════════════════════════════════════════════════════════════
// dev-app.js — «🛠 Для разработчика»: служебная вкладка
// ───────────────────────────────────────────────────────────────────
// Сюда убрано всё, что не нужно в обычной учёбе:
//   • 🩺 Проверка приложения (35 автотестов, отчёт для копирования)
//   • 🔌 Подключение: ключ DeepSeek и GitHub-токен одним экраном —
//     статус, «как получить», кнопка «Проверить», репозиторий архива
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
  // результат последней проверки ключей — переживает перерисовку экрана
  var testState = { ai: null, gh: null };
  function testHtml(which, attr) {
    var t = testState[which];
    return '<div class="dv-test' + (t && t.err ? ' err' : '') + '" ' + attr + '>' + (t ? esc(t.text) : '') + '</div>';
  }

  /* ── 🔌 подключение: два ключа одним экраном ──────────────────── */
  function aiSettings() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem('enAI:v1') || '{}') || {}; } catch (e) {}
    return s;
  }
  function aiSaveKey(key) {
    var s = aiSettings();
    s.key = key;
    try { localStorage.setItem('enAI:v1', JSON.stringify(s)); } catch (e) {}
  }

  function gitBlock() {
    var st = (window.GitSync && GitSync.state) ? GitSync.state() : { token: false, auto: false, repo: '', appRepo: '' };
    var hasKey = !!(aiSettings().key);
    var push = st.lastPush ? new Date(st.lastPush).toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    var pull = st.lastPull ? new Date(st.lastPull).toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';

    return '<div class="dv-card">' +
      '<div class="dv-card-head">🔌 Подключение</div>' +
      '<div class="dv-conn-status">' +
        '<span>🤖 ИИ: <b class="' + (hasKey ? 'ok' : 'no') + '">' + (hasKey ? '✅ подключён' : '❌ не подключён') + '</b></span>' +
        '<span>☁️ Архив: <b class="' + (st.token ? 'ok' : 'no') + '">' + (st.token ? '✅ подключён' : '❌ не подключён') + '</b></span>' +
      '</div>' +
      '<div class="dv-note">Два ключа — для двух разных вещей. Оба хранятся <b>только в этом браузере</b> ' +
        'и отправляются только в свои сервисы (DeepSeek и GitHub).</div>' +

      '<div class="dv-sub-card">' +
        '<div class="dv-sub-head">🤖 Ключ ИИ (DeepSeek)' +
          '<span class="dv-badge' + (hasKey ? ' on' : '') + '">' + (hasKey ? 'подключён' : 'не подключён') + '</span></div>' +
        '<div class="dv-note"><b>Зачем:</b> чтобы ИИ отвечал, разбирал слова, писал диалоги.<br>' +
          '<b>Без него:</b> приложение работает как обычно, но ИИ-кнопки молчат.</div>' +
        '<div class="dv-row">' +
          '<input type="password" id="dvAiKey" class="dv-inp" autocomplete="off" spellcheck="false" placeholder="' + (hasKey ? 'ключ сохранён — вставь новый, чтобы заменить' : 'sk-…') + '">' +
          '<button type="button" class="dv-btn primary" data-dv="ai-save">Сохранить</button>' +
          '<button type="button" class="dv-btn" data-dv="ai-test">Проверить</button>' +
          (hasKey ? '<button type="button" class="dv-btn ghost" data-dv="ai-del">Забыть</button>' : '') +
        '</div>' +
        testHtml('ai', 'data-dv-aitest') +
        '<div class="dv-steps"><b>Как получить ключ:</b>' +
          '<span>1. Открой <a class="dv-link" href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener">platform.deepseek.com → API keys</a></span>' +
          '<span>2. Пополни баланс (Billing) — без денег ключ не работает</span>' +
          '<span>3. Create new key → скопируй и вставь выше</span>' +
        '</div>' +
      '</div>' +

      '<div class="dv-sub-card">' +
        '<div class="dv-sub-head">☁️ Токен GitHub (архив)' +
          '<span class="dv-badge' + (st.token ? ' on' : '') + '">' + (st.token ? 'подключён' : 'не подключён') + '</span></div>' +
        '<div class="dv-note"><b>Зачем:</b> чтобы сохранения отправлялись в git и не терялись.<br>' +
          '<b>Без него:</b> всё хранится только в браузере этого устройства.</div>' +
        '<div class="dv-row">' +
          '<input type="password" id="dvToken" class="dv-inp" autocomplete="off" spellcheck="false" placeholder="' + (st.token ? 'токен сохранён — вставь новый, чтобы заменить' : 'github_pat_…') + '">' +
          '<button type="button" class="dv-btn primary" data-dv="gh-save">Сохранить</button>' +
          '<button type="button" class="dv-btn" data-dv="gh-test">Проверить</button>' +
          (st.token ? '<button type="button" class="dv-btn ghost" data-dv="gh-del">Забыть</button>' : '') +
        '</div>' +
        testHtml('gh', 'data-dv-ghtest') +
        '<div class="dv-steps"><b>Как получить токен:</b>' +
          '<span>1. Открой <a class="dv-link" href="https://github.com/settings/tokens/new" target="_blank" rel="noopener">github.com/settings/tokens/new</a></span>' +
          '<span>2. Note: <b>English</b> · Expiration: <b>90 days</b></span>' +
          '<span>3. Отметь галочку <b>repo</b></span>' +
          '<span>4. Generate token → скопируй и вставь выше</span>' +
        '</div>' +
        '<div class="dv-row">' +
          '<input type="text" id="dvRepo" class="dv-inp" autocomplete="off" spellcheck="false" value="' + esc(st.repo || '') + '" title="Репозиторий архива: owner/name">' +
          '<button type="button" class="dv-btn" data-dv="repo">📦 Сменить</button>' +
        '</div>' +
        '<div class="dv-row">' +
          '<button type="button" class="dv-btn primary" data-dv="push">⬆️ Отправить архив</button>' +
          '<button type="button" class="dv-btn" data-dv="pull">⬇️ Забрать из git</button>' +
          '<button type="button" class="dv-btn" data-dv="auto">' + (st.auto ? '🔕 Выключить авто' : '🔔 Включить авто') + '</button>' +
        '</div>' +
        '<div class="dv-when">' + (push ? '⬆️ отправка: ' + esc(push) : '') + (push && pull ? ' · ' : '') +
          (pull ? '⬇️ получение: ' + esc(pull) : '') + (push || pull ? '' : 'обмена ещё не было') + '</div>' +
        '<div class="dv-note" style="margin-top:6px">🗂 Архив лежит в отдельной ветке <b>saves</b> ' +
          '(файл <code>data/my-saves.json</code>), а сайт собирается из <b>main</b>. Поэтому сохранения больше не ' +
          'запускают пересборку сайта. Если в ветке <b>saves</b> файла ещё нет, приложение возьмёт старый из <b>main</b> ' +
          'и перенесёт его само. Перед записью архив объединяется с тем, что уже в git — чужие записи не затираются.</div>' +
      '</div>' +
      '<div class="dv-status" data-dv-status="1"></div>' +
      '</div>';
  }

  /* ── 📊 расход ИИ ─────────────────────────────────────────────── */
  function aiBlock() {
    var u = (window.AI && AI.usage) ? AI.usage()
      : { calls: 0, tokens: 0, prompt: 0, out: 0, hit: 0, reused: 0, log: [], byTag: {} };
    var st = (window.AI && AI.settings) ? AI.settings() : { eco: true, model: '' };
    var bud = (window.AI && AI.budget) ? AI.budget() : { used: 0, limit: 0 };
    var ci = (window.AI && AI.cacheInfo) ? AI.cacheInfo() : { entries: 0, kb: 0, max: 0 };
    var cny = (window.AI && AI.costCny) ? AI.costCny(u) : 0;
    var avg = u.calls ? Math.round(u.tokens / u.calls) : 0;
    var log = (u.log || []).slice(0, 5);
    var tags = Object.keys(u.byTag || {}).map(function (k) {
      return { name: k, d: u.byTag[k] };
    }).sort(function (a, b) { return (b.d.tokens || 0) - (a.d.tokens || 0); }).slice(0, 6);
    var num = function (n) { return (n || 0).toLocaleString('ru-RU'); };
    return '<div class="dv-card">' +
      '<div class="dv-card-head">📊 Расход ИИ' +
        '<span class="dv-badge' + (st.eco ? ' on' : '') + '">' + (st.eco ? 'экономный режим' : 'обычный режим') + '</span>' +
      '</div>' +
      '<div class="dv-info">' +
        '<div><span>запросов оплачено</span><b>' + num(u.calls) + '</b></div>' +
        '<div><span>взято из сохранённого — бесплатно</span><b>' + num(u.reused) + '</b></div>' +
        '<div><span>токенов всего</span><b>' + num(u.tokens) + '</b></div>' +
        '<div><span>из них промпт / ответ</span><b>' + num(u.prompt) + ' / ' + num(u.out) + '</b></div>' +
        '<div><span>в среднем на запрос</span><b>' + num(avg) + ' токенов</b></div>' +
        '<div><span>≈ стоимость</span><b>¥' + cny.toFixed(2) + '</b></div>' +
        '<div><span>сегодня запросов</span><b>' + num(bud.used) + (bud.limit ? ' из ' + num(bud.limit) : ' · без лимита') + '</b></div>' +
        '<div><span>сохранённых ответов в кэше</span><b>' + num(ci.entries) + ' · ' + num(ci.kb) + ' КБ</b></div>' +
      '</div>' +
      (tags.length
        ? '<div class="dv-card-head" style="margin-top:10px;font-size:13px">Куда уходят токены</div>' +
          '<div class="dv-info">' + tags.map(function (t) {
            return '<div><span>' + esc(t.name) + '</span><b>' + num(t.d.calls) + ' запр. · ' + num(t.d.tokens) + ' т' +
              (t.d.reused ? ' · ' + num(t.d.reused) + ' из кэша' : '') + '</b></div>';
          }).join('') + '</div>'
        : '') +
      (log.length
        ? '<div class="dv-log">' + log.map(function (r) {
            var t = new Date(r.at);
            var hh = ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2);
            return '<div class="dv-log-row"><span class="dv-log-time">' + hh + '</span>' +
              '<span class="dv-log-head">' + esc(r.head || '') + '</span>' +
              '<span class="dv-log-num">' + num(r.tokens) + ' т</span></div>';
          }).join('') + '</div>'
        : '<div class="dv-note">Запросов ещё не было — здесь появится журнал: время, начало запроса и сколько токенов он съел.</div>') +
      '<div class="dv-row">' +
        '<button type="button" class="dv-btn" data-dv="eco">' + (st.eco ? '🪙 Выключить экономный режим' : '🪙 Включить экономный режим') + '</button>' +
        '<button type="button" class="dv-btn" data-dv="budget">🎚 Лимит запросов в день</button>' +
        '<button type="button" class="dv-btn ghost" data-dv="cache-clear">🧹 Очистить кэш ответов</button>' +
        '<button type="button" class="dv-btn ghost" data-dv="stats-clear">🧹 Очистить статистику</button>' +
      '</div>' +
      '<div class="dv-note" style="margin-top:6px"><b>Почему теперь дешевле:</b> приложение сначала ищет ответ в сохранённом ' +
        '(кэш на 600 ответов, ключ по всему тексту, а не по огрызку) и только потом идёт в сеть; одинаковые запросы, ' +
        'запущенные дважды, оплачиваются один раз; температура 0 — ответы повторяемы и попадают в кэш DeepSeek; ' +
        'тексты ученика режутся до 4000 символов; собеседник получает 8 последних реплик, а не весь диалог.</div>' +
      '<div class="dv-note" style="margin-top:6px"><b>Если на platform.deepseek.com больше, чем здесь</b> — этим ключом пользуется ' +
        'что-то ещё (другой браузер, другой сайт) или там другой период. Ключ живёт в одном браузере: ' +
        '«🗑 Забыть ключ ИИ» → выпустить новый.</div>' +
      '<div class="dv-note" style="margin-top:6px">Экономный режим: всегда <b>deepseek-chat</b> (не reasoner), ответы до 1600 токенов. ' +
        'Ключ уходит только на api.deepseek.com по https — адрес с http приложение не примет.</div>' +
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
    if (what === 'ai-save') {
      var inp = document.getElementById('dvAiKey');
      var val = inp ? String(inp.value || '').trim() : '';
      if (!val) { status('вставь ключ целиком (sk-…)', true); return; }
      aiSaveKey(val);
      if (window.AI && AI.syncButtons) AI.syncButtons();
      render();
      status('✅ ключ ИИ сохранён');
      return;
    }
    if (what === 'ai-del') {
      aiSaveKey('');
      try { localStorage.removeItem('enAI:cache:v1'); } catch (e) {}
      if (window.AI && AI.syncButtons) AI.syncButtons();
      toast('🗑 Ключ ИИ удалён из этого браузера');
      render();
      return;
    }
    if (what === 'ai-test') {
      var inpT = document.getElementById('dvAiKey');
      var typed = inpT ? String(inpT.value || '').trim() : '';
      var s = aiSettings();
      var key = typed || String(s.key || '');
      if (!key) { status('сначала вставь ключ', true); return; }
      if (typed) aiSaveKey(typed);
      var base = String(s.base || 'https://api.deepseek.com').replace(/\/+$/, '');
      testState.ai = { text: '⏳ проверяю…', err: false };
      render();
      fetch(base + '/models', { headers: { 'Authorization': 'Bearer ' + key } })
        .then(function (r) {
          if (r.ok) {
            testState.ai = { text: '✅ Ключ работает — DeepSeek отвечает', err: false };
            render();
            status('✅ ключ ИИ работает');
          } else {
            var msg = r.status === 401 ? 'ключ не принят (401) — проверь, что скопировала целиком'
              : r.status === 402 ? 'на балансе нет денег (402) — пополни Billing'
              : 'ошибка ' + r.status;
            testState.ai = { text: '⚠ ' + msg, err: true };
            render();
            status('⚠ ' + msg, true);
          }
        })
        .catch(function (e) {
          testState.ai = { text: '⚠ нет связи: ' + e.message, err: true };
          render();
          status('⚠ нет связи с DeepSeek', true);
        });
      return;
    }
    if (what === 'gh-save') {
      var inp2 = document.getElementById('dvToken');
      var val2 = inp2 ? String(inp2.value || '').trim() : '';
      var rp = document.getElementById('dvRepo');
      var newRepo = rp ? String(rp.value || '').trim() : '';
      if (val2) GitSync.setToken(val2);
      if (newRepo && newRepo !== GitSync.state().repo) GitSync.setRepo(newRepo);
      render();
      status('✅ сохранено: ' + GitSync.state().repo);
      return;
    }
    if (what === 'gh-test') {
      var inp3 = document.getElementById('dvToken');
      var typed3 = inp3 ? String(inp3.value || '').trim() : '';
      var tok = typed3 || (window.GitSync && GitSync.getToken ? GitSync.getToken() : '');
      if (!tok) { status('сначала вставь токен', true); return; }
      if (typed3) GitSync.setToken(typed3);
      testState.gh = { text: '⏳ проверяю…', err: false };
      render();
      fetch('https://api.github.com/user', { headers: { 'Authorization': 'Bearer ' + tok, 'Accept': 'application/vnd.github+json' } })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); })
        .then(function (res) {
          if (res.ok && res.j && res.j.login) {
            testState.gh = { text: '✅ Токен работает — GitHub: ' + res.j.login, err: false };
            render();
            status('✅ токен GitHub работает');
          } else {
            var msg = res.status === 401 ? 'токен не принят (401) — выпусти новый' : 'ошибка ' + res.status;
            testState.gh = { text: '⚠ ' + msg, err: true };
            render();
            status('⚠ ' + msg, true);
          }
        })
        .catch(function (e) {
          testState.gh = { text: '⚠ нет связи: ' + e.message, err: true };
          render();
          status('⚠ нет связи с GitHub', true);
        });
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
    if (what === 'gh-del') {
      GitSync.setToken('');
      GitSync.allowPublic && GitSync.allowPublic(false);
      toast('🚪 Токен удалён из этого браузера');
      render();
      return;
    }
    if (what === 'push') {
      status('⏳ отправляю…');
      GitSync.push().then(function (r) {
        if (r.ok) { GitSync.allowPublic(false); status('✅ в git: ' + r.count + ' наработок · ' + r.myCards + ' карточек'); render(); return; }
        status('⚠ ' + r.error, true);
      });
      return;
    }
    if (what === 'pull') {
      status('⏳ забираю…');
      GitSync.pull().then(function (r) {
        if (r.ok) {
          var bits = [];
          if (r.added) bits.push('наработок: ' + r.added);
          if (r.progress) bits.push('прогресс: ' + r.progress);
          status(bits.length ? '✅ вернул из git — ' + bits.join(', ') : '✅ всё уже на месте');
          render();
          if (r.progress) setTimeout(function () { location.reload(); }, 1300);
        }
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
    if (what === 'eco') {
      if (!window.AI) return;
      var cur = AI.settings().eco;
      AI.save({ eco: !cur });
      toast(!cur ? '🪙 Экономный режим включён: deepseek-chat, ответы до 1600 токенов' : 'Экономный режим выключен');
      render();
      return;
    }
    if (what === 'budget') {
      if (!window.AI) return;
      var cur = AI.budget ? AI.budget().limit : 0;
      var v = window.prompt('Сколько запросов к ИИ разрешить за день?\n0 — без лимита (не советую: счёт никто не остановит)', String(cur));
      if (v === null) return;
      var b = AI.budgetSet(v);
      toast(b.limit ? '🎚 Лимит: ' + b.limit + ' запросов в день' : '🎚 Лимита нет — следи за расходом сам');
      render();
      return;
    }
    if (what === 'cache-clear') {
      if (window.AI && AI.cacheClear) {
        AI.cacheClear();
        toast('🧹 Кэш ответов ИИ очищен — сохранённые наработки остались');
        render();
      }
      return;
    }
    if (what === 'stats-clear') {
      if (window.AI && AI.clearUsage) { AI.clearUsage(); toast('🧹 Статистика расхода очищена'); render(); }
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
  /* ── v137: проверка приложения — по кнопке и не на весь экран ───── */
  function diagBlock() {
    var on = false;
    try { on = localStorage.getItem('enDiagOnBoot') === '1'; } catch (e) {}
    return '<div class="dv-card" data-dv-diagcard>' +
      '<div class="dv-card-title">🩺 Проверка приложения</div>' +
      '<div class="dv-sub">Отчёт для тестов: 36 автотестов. По умолчанию не показывается — ни при запуске приложения, ни при открытии этого раздела.</div>' +
      '<label class="dv-check" style="display:flex;gap:8px;align-items:center;font-size:.85rem;margin:8px 0;">' +
        '<input type="checkbox" data-dv-diagboot ' + (on ? 'checked' : '') + '> ' +
        'показывать краткий итог проверки при запуске (маленькой плашкой, не на весь экран)</label>' +
      '<div class="lab-btns"><button type="button" class="lab-btn primary" data-dv-diag="1">🩺 Прогнать проверку</button>' +
        '<button type="button" class="lab-btn ghost" data-dv-diag="0" hidden>✕ Свернуть отчёт</button></div>' +
      '<div id="diagRoot" hidden></div>' +
      '</div>';
  }

  function render() {
    var root = document.getElementById('devRoot');
    if (!root) return;
    root.innerHTML =
      '<div class="dv-head">🛠 Для разработчика' +
        '<div class="dv-sub">Служебный раздел: проверка приложения, ключи и архив, озвучка, журнал ошибок. ' +
        'В обычном меню его нет — вход по кнопке <b>🛠</b> в шапке.</div>' +
      '</div>' +
      aiBlock() +
      errorsBlock() +
      aboutBlock() +
      diagBlock() +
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

    /* v137: отчёт сами не запускаем — только по кнопке или если так задано в настройке */
    if (window.Diag && Diag.render && localStorage.getItem('enDiagOnBoot') === '1') Diag.render();
  }

  function wire(e) {
    /* v137: отчёт проверки — по кнопке, сворачиваемый */
    var dg = e.target.closest ? e.target.closest('[data-dv-diag]') : null;
    if (dg) {
      e.preventDefault();
      var root = document.getElementById('diagRoot');
      var run = dg.getAttribute('data-dv-diag') === '1';
      var back = document.querySelector('[data-dv-diag="0"]');
      var go = document.querySelector('[data-dv-diag="1"]');
      if (!run) {
        if (root) { root.hidden = true; root.innerHTML = ''; }
        if (back) back.hidden = true;
        if (go) go.hidden = false;
        return;
      }
      if (root) { root.hidden = false; try { if (window.Diag && Diag.render) Diag.render(); } catch (err) {} }
      if (back) back.hidden = false;
      if (go) go.hidden = true;
      return;
    }
    var b = e.target.closest ? e.target.closest('[data-dv]') : null;
    if (!b) return;
    e.preventDefault();
    act(b.getAttribute('data-dv'));
  }

  document.addEventListener('click', wire);
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || !t.matches || !t.matches('[data-dv-diagboot]')) return;
    try { localStorage.setItem('enDiagOnBoot', t.checked ? '1' : '0'); } catch (err) {}
  });

  /* если в настройке включено — при запуске короткая плашка, а не отчёт на весь экран */
  function bootReport() {
    try { if (localStorage.getItem('enDiagOnBoot') !== '1') return; } catch (e) { return; }
    setTimeout(function () {
      if (!window.Diag || !Diag.run) return;
      Promise.resolve(Diag.run()).then(function (res) {
        var bad = 0, warn = 0;
        (res || []).forEach(function (r) {
          var x = r && r.res ? r.res : r;
          if (x && x.ok) return;
          if (x && x.warn) warn++; else bad++;
        });
        var msg = bad ? '🩺 Проверка: ' + bad + ' поломок — открой 🛠'
          : (warn ? '🩺 Проверка: всё работает, ' + warn + ' совет(ов)' : '🩺 Проверка: всё в порядке');
        try { if (window.Guard && Guard.toast) Guard.toast(msg); else console.log(msg); } catch (err) {}
      }).catch(function () {});
    }, 2600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootReport);
  else bootReport();

  window.Dev = { render: render, act: act };
})();
