// ═══════════════════════════════════════════════════════════════════
// guard.js — страховка приложения (v76)
// ───────────────────────────────────────────────────────────────────
// 1. 🐞 Ошибки не проглатываются: любая поломка в любом модуле даёт
//    заметное сообщение и попадает в журнал (последние 30), который
//    можно показать и скопировать. Раньше ошибка в одном файле тихо
//    ломала кнопку — и об этом можно было узнать только случайно.
// 2. 🧯 Переполнение хранилища: если браузер отказался сохранять
//    (квота ~5 МБ), приложение честно скажет об этом и предложит
//    отправить архив в git — вместо тихой потери записи.
// 3. ☁️ Напоминание об архиве: если наработок много, а в git они
//    ни разу не уезжали (или прошла неделя) — мягкое напоминание.
// 4. 🔄 «Обновилось»: когда service worker привёз новую версию,
//    появляется кнопка «Обновить» — не нужно чистить кэш руками.
//
// Публичное API (window.Guard):
//   toast(msg, {action, onAction, ms, kind})
//   errors()  / clearErrors()
//   usage()   — {bytes, kb, pct}
//   remind()  — проверить и, если надо, напомнить про архив
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var LOG_KEY = 'enErrors:v1';
  var BUDGET = 5 * 1024 * 1024;   // типичная квота браузера для localStorage
  var MAX_LOG = 30;
  var quotaHit = false;

  /* ── журнал ошибок ─────────────────────────────────────────────── */
  function readLog() {
    try {
      var a = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function writeLog(arr) {
    try { localStorage.setItem(LOG_KEY, JSON.stringify(arr.slice(0, MAX_LOG))); } catch (e) {}
  }
  function logError(what, err) {
    var e = {
      at: new Date().toISOString(),
      what: String(what || '').slice(0, 200),
      msg: String((err && (err.message || err.reason || err)) || '').slice(0, 400),
      stack: String((err && err.stack) || '').slice(0, 900)
    };
    var arr = readLog();
    arr.unshift(e);
    writeLog(arr);
    return e;
  }
  function errors() { return readLog(); }
  function clearErrors() { try { localStorage.removeItem(LOG_KEY); } catch (e) {} }

  /* ── уведомление ───────────────────────────────────────────────── */
  function host() {
    var el = document.getElementById('gdToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'gdToast';
      el.className = 'gd-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    return el;
  }

  function toast(msg, opts) {
    opts = opts || {};
    var el = host();
    el.innerHTML = '';
    el.className = 'gd-toast on' + (opts.kind ? ' ' + opts.kind : '');
    var span = document.createElement('span');
    span.className = 'gd-msg';
    span.textContent = msg;
    el.appendChild(span);
    if (opts.action) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gd-act';
      btn.textContent = opts.action;
      btn.addEventListener('click', function () {
        hide();
        if (typeof opts.onAction === 'function') opts.onAction();
      });
      el.appendChild(btn);
    }
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'gd-x';
    x.setAttribute('aria-label', 'Закрыть');
    x.textContent = '✕';
    x.addEventListener('click', hide);
    el.appendChild(x);
    clearTimeout(el._t);
    el._t = setTimeout(hide, opts.ms || 6000);
  }
  function hide() {
    var el = document.getElementById('gdToast');
    if (el) el.classList.remove('on');
  }

  /* ── панель с текстом ошибки ───────────────────────────────────── */
  function showErrorPanel(err) {
    var old = document.getElementById('gdErrPanel');
    if (old) old.remove();
    var box = document.createElement('div');
    box.id = 'gdErrPanel';
    box.className = 'gd-err-panel';
    var list = errors();
    box.innerHTML =
      '<div class="gd-err-head">🐞 Что-то сломалось — вот текст для починки' +
        '<button type="button" class="gd-x" aria-label="Закрыть">✕</button></div>' +
      '<div class="gd-err-note">Ничего не потеряно: сохранения лежат в браузере и в архиве git. ' +
        'Нажми «Скопировать» и пришли этот текст.</div>' +
      '<textarea class="gd-err-text" readonly spellcheck="false"></textarea>' +
      '<div class="gd-err-actions">' +
        '<button type="button" class="gd-act" data-gd="copy">📋 Скопировать</button>' +
        '<button type="button" class="gd-act" data-gd="close">Понятно</button>' +
        '<button type="button" class="gd-act ghost" data-gd="clear">Очистить журнал</button>' +
      '</div>';
    document.body.appendChild(box);
    var ta = box.querySelector('.gd-err-text');
    ta.value = list.map(function (e, i) {
      return (i + 1) + ') ' + e.at + ' · ' + e.what + '\n' + e.msg + (e.stack ? '\n' + e.stack : '');
    }).join('\n\n') || (err ? String(err) : 'пока пусто');
    var close = function () { box.remove(); };
    box.querySelector('.gd-x').addEventListener('click', close);
    box.querySelector('[data-gd="copy"]').addEventListener('click', function () {
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      if (navigator.clipboard) navigator.clipboard.writeText(ta.value).catch(function () {});
      toast('📋 Скопировано — вставь в чат');
    });
    box.querySelector('[data-gd="close"]').addEventListener('click', close);
    box.querySelector('[data-gd="clear"]').addEventListener('click', function () {
      clearErrors(); ta.value = 'журнал очищен'; box.remove(); toast('🧹 Журнал ошибок очищен');
    });
  }

  /* ── перехват ошибок ───────────────────────────────────────────── */
  var reportTimer = null;
  function report(what, err) {
    logError(what, err);
    if (reportTimer) return;               // не спамим: одна плашка на 8 секунд
    reportTimer = setTimeout(function () { reportTimer = null; }, 8000);
    toast('⚠️ Что-то сломалось — но данные целы', {
      action: 'Показать',
      onAction: function () { showErrorPanel(err); },
      kind: 'warn',
      ms: 9000
    });
  }

  window.addEventListener('error', function (ev) {
    // игнорируем падения сторонних (расширения, внешние API)
    if (ev && ev.message && /Script error\.?/.test(ev.message)) return;
    report('ошибка на странице', ev && (ev.error || ev.message));
  });
  window.addEventListener('unhandledrejection', function (ev) {
    report('необработанный промис', ev && ev.reason);
  });

  /* ── защита от переполнения хранилища ──────────────────────────── */
  function usage() {
    var bytes = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        var v = localStorage.getItem(k) || '';
        bytes += (k.length + v.length) * 2;     // UTF-16
      }
    } catch (e) {}
    return { bytes: bytes, kb: Math.round(bytes / 1024), pct: Math.min(100, Math.round(bytes / BUDGET * 100)) };
  }

  try {
    var origSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      try {
        origSet.call(this, k, v);
      } catch (e) {
        var quota = /quota|exceed|full/i.test(String(e && (e.name + ' ' + e.message)));
        if (quota) {
          if (!quotaHit) {
            quotaHit = true;
            logError('хранилище переполнено', e);
            var u = usage();
            toast('🧯 Место в браузере закончилось (' + u.kb + ' КБ). Отправь архив в git и освободи место', {
              action: 'Открыть сохранения',
              onAction: function () {
                try { switchTab && switchTab('tab35'); } catch (er) {}
                quotaHit = false;
              },
              kind: 'warn',
              ms: 12000
            });
          }
        } else {
          logError('ошибка записи в хранилище', e);
        }
        throw e;
      }
    };
  } catch (e) {}

  /* ── 🔒 постоянное хранилище: просим браузер не вытеснять данные ── */
  var persisted = null;
  function isPersisted() { return persisted; }
  function persist() {
    if (!navigator.storage || !navigator.storage.persist) return Promise.resolve(false);
    if (navigator.storage.persisted) {
      return navigator.storage.persisted().then(function (already) {
        if (already) { persisted = true; return true; }
        return navigator.storage.persist().then(function (ok) { persisted = !!ok; return persisted; });
      }).catch(function () { return false; });
    }
    return navigator.storage.persist().then(function (ok) { persisted = !!ok; return persisted; }).catch(function () { return false; });
  }

  /** реальные цифры квоты браузера: {usage, quota, mb, freeMb, pct} или null */
  function estimate() {
    if (!navigator.storage || !navigator.storage.estimate) return Promise.resolve(null);
    return navigator.storage.estimate().then(function (e) {
      var usage = e.usage || 0, quota = e.quota || 0;
      return { usage: usage, quota: quota, free: Math.max(0, quota - usage),
        mb: Math.round(usage / 1048576 * 10) / 10, freeMb: Math.round((quota - usage) / 1048576 * 10) / 10,
        pct: quota ? Math.min(100, Math.round(usage / quota * 100)) : 0 };
    }).catch(function () { return null; });
  }

  /* ── напоминание об архиве ─────────────────────────────────────── */
  var REMIND_KEY = 'enBackupRemind:v1';

  function lastStamp() {
    var git = '', file = '';
    try {
      var s = JSON.parse(localStorage.getItem('enGitSync:v1') || '{}');
      git = s.lastPush || '';
    } catch (e) {}
    try {
      var b = JSON.parse(localStorage.getItem('enBackup:v1') || '{}');
      file = b.exportedAt || '';
    } catch (e) {}
    return { git: git, file: file, last: git > file ? git : file };
  }

  function remind(force) {
    if (!force) {
      var today = new Date().toISOString().slice(0, 10);
      try {
        if (JSON.parse(localStorage.getItem(REMIND_KEY) || 'null') === today) return;
      } catch (e) {}
    }
    var count = 0;
    try { count = (window.AI && AI.artifacts) ? AI.artifacts().length : 0; } catch (e) {}
    if (count < 5) return;                                  // мало данных — не пристаём
    var st = lastStamp();
    var days = st.last ? (Date.now() - new Date(st.last).getTime()) / 86400000 : 999;
    if (days < 7) return;
    probeThen();
  }

  /* ⚠️ Ложная тревога после чистки кэша: отметка «когда отправляли» стирается
     вместе с кэшем, и приложение пугало «N наработок ещё не в архиве», хотя
     всё давно лежит в репозитории. Сначала спрашиваем сам архив (без токена). */
  function probeThen() {
    var count = 0;
    try { count = (window.AI && AI.artifacts) ? AI.artifacts().length : 0; } catch (e) {}
    var done = function () { try { localStorage.setItem(REMIND_KEY, new Date().toISOString().slice(0, 10)); } catch (e) {} };
    var show = function (st) {
      done();
      toast('☁️ ' + count + ' наработок ещё не в архиве git' + (st.last ? ' · последний раз ' + Math.floor(days) + ' дн. назад' : ''), {
        action: 'Отправить',
        onAction: function () {
          if (!window.GitSync) return;
          if (!GitSync.state().token) {
            try { switchTab && switchTab('tab35'); } catch (e) {}
            toast('Вставь токен в карточке «🔑 Токен GitHub» раздела «💾 Мои сохранения»');
            return;
          }
          GitSync.push().then(function (r) {
            toast(r.ok ? '✅ В git: ' + r.count + ' наработок' : '⚠ ' + r.error, { kind: r.ok ? '' : 'warn' });
          });
        },
        ms: 14000
      });
    };
    var st = lastStamp();
    var days = st.last ? (Date.now() - new Date(st.last).getTime()) / 86400000 : 999;
    if (window.GitSync && GitSync.remoteSummary) {
      GitSync.remoteSummary().then(function (p) {
        var rc = p ? p.artifacts || 0 : 0;
        var at = p ? (Date.parse(p.at || '') || 0) : 0;
        var fresh = at && (Date.now() - at) < 7 * 86400000;
        if (fresh && rc >= count) { done(); return; }         // всё уже в архиве — не пугаем
        show(st);
      }, function () { show(st); });
      return;
    }
    show(st);
  }

  /* ── «приложение обновилось» ───────────────────────────────────── */
  if ('serviceWorker' in navigator) {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) { hadController = true; return; }   // первая установка
      toast('🔄 Приложение обновилось', {
        action: 'Обновить страницу',
        onAction: function () { location.reload(); },
        ms: 15000
      });
    });
  }

  /* ── место кончается: тихо обновляем архив в git ──────────────── */
  var spillTimer = null, spillDone = '';
  function guardSpace() {
    var u = usage();
    if (u.pct < 80) return;
    if (!window.GitSync || !GitSync.state().token) return;
    if (spillDone === String(u.kb)) return;                   // уже отправляли на этом объёме
    spillDone = String(u.kb);
    GitSync.push().then(function (r) {
      if (!r.ok) return;
      toast('☁️ Место в браузере на ' + u.pct + '% — архив обновлён в git (' + r.count + ' наработок)', { ms: 9000 });
    });
  }
  document.addEventListener('en-progress-refresh', function (e) {
    if (e && e.detail && e.detail.fromPull) return;   // пришло из архива — не наша запись
    clearTimeout(spillTimer);
    spillTimer = setTimeout(guardSpace, 6000);
  });

  /* ── запуск ────────────────────────────────────────────────────── */
  function start() {
    persist().then(function (ok) {
      try { localStorage.setItem('enPersist:v1', ok ? 'yes' : 'no'); } catch (e) {}
    });
    setTimeout(function () { remind(false); }, 12000);       // не мешаем загрузке
    setTimeout(function () { guardSpace(); }, 20000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  window.Guard = {
    toast: toast,
    hide: hide,
    errors: errors,
    clearErrors: clearErrors,
    showErrors: showErrorPanel,
    usage: usage,
    estimate: estimate,
    persist: persist,
    isPersisted: isPersisted,
    remind: remind,
    logError: logError
  };
})();
