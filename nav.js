/* ═══════════════════════════════════════════════════════════════════
   nav.js — единая навигация «назад / вперёд» внутри приложения

   Зачем: раньше кнопка ⬅ знала только про вкладки, поэтому из
   «Тренировки по шпаргалкам», из урока учителя или из правки
   сохранения она выкидывала на Главную. Теперь:
     • сначала закрывается внутренний экран вкладки (тренировка → список,
       урок → курс, правка → список сохранений и т.д.);
     • если внутренних экранов нет — идём по истории вкладок;
     • кнопка ➡ возвращает туда, откуда вернулись.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var regs = [];      // {root, get, back, forward}
  var hist = [];      // история вкладок
  var idx = -1;
  var pending = null; // {tab, root, sub} — что можно вернуть кнопкой «вперёд»

  function activeTab() {
    var el = document.querySelector('.tab-content.active');
    return el ? el.id : null;
  }

  function tabOf(rootId) {
    var el = document.getElementById(rootId);
    if (!el || !el.closest) return null;
    var box = el.closest('.tab-content');
    return box ? box.id : null;
  }

  function regFor(tabId) {
    if (!tabId) return null;
    for (var i = 0; i < regs.length; i++) {
      if (tabOf(regs[i].root) === tabId) return regs[i];
    }
    return null;
  }

  function register(rootId, h) {
    if (!rootId || !h) return;
    for (var i = 0; i < regs.length; i++) if (regs[i].root === rootId) { regs[i] = { root: rootId, get: h.get, back: h.back, forward: h.forward }; update(); return; }
    regs.push({ root: rootId, get: h.get, back: h.back, forward: h.forward });
    update();
  }

  function record(tabId) {
    if (!tabId) return;
    if (hist[idx] === tabId) { pending = null; update(); return; }
    hist = hist.slice(0, idx + 1);
    hist.push(tabId);
    if (hist.length > 40) hist.shift();
    idx = hist.length - 1;
    pending = null;
    update();
  }

  function canBack() {
    var r = regFor(activeTab());
    if (r && r.get && r.get()) return true;
    return idx > 0;
  }
  function canForward() {
    if (pending) return true;
    return idx < hist.length - 1;
  }

  function paint(tab) {
    if (window.switchTab) {
      try { window.switchTab(tab, { fromNav: true }); } catch (e) {}
    }
  }

  function back() {
    var cur = activeTab();
    var r = regFor(cur);
    if (r && r.get && r.get()) {
      var sub = r.get();
      try { r.back(); } catch (e) {}
      pending = { tab: cur, root: r.root, sub: sub };
      update();
      return true;
    }
    if (idx > 0) {
      idx--;
      pending = null;
      paint(hist[idx]);
      update();
      return true;
    }
    return false;
  }

  function forward() {
    if (pending) {
      var r = null;
      for (var i = 0; i < regs.length; i++) if (regs[i].root === pending.root) r = regs[i];
      pending = null;
      try { if (r && r.forward) r.forward(); } catch (e) {}
      update();
      return true;
    }
    if (idx < hist.length - 1) {
      idx++;
      paint(hist[idx]);
      update();
      return true;
    }
    return false;
  }

  // кнопки не отключаем жёстко (disabled не даёт обновлять состояние вовремя),
  // а приглушаем и подсвечиваем, если идти некуда
  function update() {
    var b = document.getElementById('quickBackBtn');
    var f = document.getElementById('quickFwdBtn');
    if (b) {
      var off = !canBack();
      b.classList.toggle('is-off', off);
      b.setAttribute('aria-disabled', off ? 'true' : 'false');
    }
    if (f) {
      var off2 = !canForward();
      f.classList.toggle('is-off', off2);
      f.setAttribute('aria-disabled', off2 ? 'true' : 'false');
    }
  }

  function flash(el) {
    if (!el) return;
    el.classList.add('nav-flash');
    setTimeout(function () { el.classList.remove('nav-flash'); }, 420);
  }

  // клики по плавающим кнопкам (делегирование — кнопки могут перерисоваться)
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var bb = t.closest('#quickBackBtn');
    if (bb) { e.preventDefault(); if (!back()) flash(bb); update(); return; }
    var ff = t.closest('#quickFwdBtn');
    if (ff) { e.preventDefault(); if (!forward()) flash(ff); update(); return; }
  });

  // клавиши: Alt+← / Alt+→ как в браузере (Backspace не трогаем)
  document.addEventListener('keydown', function (e) {
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); back(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); forward(); }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { record(activeTab()); });
  } else {
    record(activeTab());
  }

  window.Nav = {
    register: register,
    record: record,
    back: back,
    forward: forward,
    canBack: canBack,
    canForward: canForward,
    update: update,
    activeTab: activeTab,
    history: function () { return hist.slice(); },
    debug: function () { return { idx: idx, len: hist.length, pending: pending, regs: regs.map(function (r) { return r.root; }) }; }
  };
})();
