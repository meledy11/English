// ═══════════════════════════════════════════════════════════════════
// safe.js — приложение не должно «умирать молча»
// ───────────────────────────────────────────────────────────────────
// Что было: любая ошибка в обработчике (например, во время приёма архива)
// оставляла экран полупустым — выглядело как «приложение сломалось»,
// и перезагрузить его можно было только вручную.
//
// Теперь:
//   • ошибки перехватываются и записываются в enErrors:v1 (последние 20);
//   • внизу появляется мягкая плашка «Вернуть приложение» — она перерисовывает
//     текущий экран, а если не помогло, перезагружает страницу с обходом кэша;
//   • перед рискованными операциями (приём архива) память сохраняется,
//     и кнопкой можно откатиться к копии;
//   • при обновлении версии приложения появляется подсказка «обновить».
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var ERR_KEY = 'enErrors:v1';
  var MAX = 20;

  function log(kind, msg) {
    try {
      var arr = JSON.parse(localStorage.getItem(ERR_KEY) || '[]');
      if (!Array.isArray(arr)) arr = [];
      arr.push({ at: new Date().toISOString(), kind: kind, msg: String(msg).slice(0, 300) });
      localStorage.setItem(ERR_KEY, JSON.stringify(arr.slice(-MAX)));
    } catch (e) {}
  }

  /* ── плашка восстановления ──────────────────────────────────────── */
  var banner = null;
  function showBanner(text) {
    if (document.getElementById('safeBanner')) {
      document.getElementById('safeBanner').querySelector('.safe-txt').textContent = text;
      return;
    }
    banner = document.createElement('div');
    banner.id = 'safeBanner';
    banner.className = 'safe-banner';
    banner.innerHTML = '<span class="safe-txt">' + (text || 'Что-то пошло не так') + '</span>' +
      '<button type="button" class="safe-btn" data-safe="fix">Вернуть приложение</button>' +
      '<button type="button" class="safe-x" data-safe="hide" aria-label="Скрыть">✕</button>';
    document.body.appendChild(banner);
  }
  function hideBanner() {
    var b = document.getElementById('safeBanner');
    if (b) b.remove();
  }

  /* мягкое восстановление: перерисовать текущий экран, иначе перезагрузить */
  function recover() {
    try {
      var active = document.querySelector('.tab-content.active');
      var id = active ? active.id : '';
      if (window.Cheats && typeof Cheats.render === 'function') { try { Cheats.render(); } catch (e) {} }
      if (id && typeof window.switchTab === 'function') { try { window.switchTab(id); } catch (e) {} }
      try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
      var still = active && active.innerText.trim().length < 200 && active.querySelectorAll('*').length < 40;
      if (still) reloadHard();
      else hideBanner();
    } catch (e) {
      reloadHard();
    }
  }
  function reloadHard() {
    try {
      var u = location.href.split('#')[0];
      var sep = u.indexOf('?') === -1 ? '?' : '&';
      location.replace(u + sep + 'fix=' + Date.now() + location.hash);
    } catch (e) { location.reload(); }
  }

  /* откат памяти к копии «до слияния» */
  function rollbackMemory() {
    try {
      var bak = localStorage.getItem('enMemory:beforeMerge');
      if (!bak) return false;
      localStorage.setItem('enMemory:v1', bak);
      localStorage.removeItem('enMemory:beforeMerge');
      if (window.Memory && Memory.reload) Memory.reload();
      try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
      return true;
    } catch (e) { return false; }
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-safe="fix"]')) { e.preventDefault(); recover(); return; }
    if (t.closest('[data-safe="hide"]')) { e.preventDefault(); hideBanner(); return; }
    if (t.closest('[data-safe="rollback"]')) {
      e.preventDefault();
      var ok = rollbackMemory();
      showBanner(ok ? 'Память восстановлена из копии' : 'Копии нет — откатывать нечего');
      setTimeout(hideBanner, 2500);
      return;
    }
  }, true);

  /* ── перехват ошибок ───────────────────────────────────────────── */
  var shownAt = 0;
  window.addEventListener('error', function (ev) {
    var msg = ev && (ev.message || (ev.error && ev.error.message)) || 'ошибка';
    log('error', msg + ' @ ' + (ev && ev.filename ? ev.filename.split('/').pop() : ''));
    if (Date.now() - shownAt < 8000) return;      // не спамим плашками
    shownAt = Date.now();
    showBanner('Что-то пошло не так — ' + String(msg).slice(0, 80));
  });
  window.addEventListener('unhandledrejection', function (ev) {
    var r = ev && ev.reason;
    var msg = (r && (r.message || r)) || 'ошибка';
    log('promise', msg);
    if (Date.now() - shownAt < 8000) return;
    shownAt = Date.now();
    showBanner('Не получилось: ' + String(msg).slice(0, 80));
  });

  /* ── подсказка об обновлении версии ────────────────────────────── */
  function checkVersion() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      showBanner('Приложение обновилось — нажмите, чтобы загрузить новую версию');
    });
  }

  window.Safe = {
    recover: recover,
    rollback: rollbackMemory,
    log: log,
    errors: function () { try { return JSON.parse(localStorage.getItem(ERR_KEY) || '[]'); } catch (e) { return []; } }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', checkVersion);
  else checkVersion();
})();
