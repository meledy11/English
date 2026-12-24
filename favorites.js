// ═══════════════════════════════════════════════════════════════════
// favorites.js — избранное ⭐
// ───────────────────────────────────────────────────────────────────
// • Кнопка ☆/★ у глаголов (карточки и таблица), слов словаря, фраз,
//   примеров времён и магических слов, предложений и статики главной.
// • Всё хранится в localStorage (enFavorites:v1) — не пропадает после
//   перезагрузки и работает офлайн.
// • Раздел «⭐ Избранное» (tab15): поиск, фильтр по типам, сортировки,
//   озвучка, копирование списка, переход в проверку знаний.
// Использование в шаблонах: favButtonHtml({id,type,title,subtitle,translation,speakText,note})
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var KEY = 'enFavorites:v1';
  var items = [];
  try { items = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { items = []; }
  if (!Array.isArray(items)) items = [];

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { /* приватный режим */ }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isFav(id) { return items.some(function (x) { return x.id === id; }); }
  function findItem(id) {
    for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
    return null;
  }
  function slug(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[’‘]/g, "'")
      .replace(/[^a-z0-9а-яё]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64) || 'item';
  }

  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById('favToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'favToast';
      t.className = 'fav-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  function updateCount() {
    var n = document.getElementById('favNavCount');
    if (n) { n.textContent = items.length ? String(items.length) : ''; n.style.display = items.length ? '' : 'none'; }
    var h = document.getElementById('favHomeCount');
    if (h) h.textContent = items.length ? ' · в избранном: ' + items.length : '';
  }

  function syncButtons() {
    document.querySelectorAll('[data-fav-toggle]').forEach(function (btn) {
      var item = payloadFromElement(btn);
      var fav = item && item.id ? isFav(item.id) : false;
      btn.classList.toggle('active', fav);
      btn.textContent = fav ? '★' : '☆';
      btn.setAttribute('aria-pressed', fav ? 'true' : 'false');
      btn.title = fav ? 'Убрать из избранного' : 'Добавить в избранное';
    });
    updateCount();
  }

  function fireProgress() {
    try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
  }

  function toggle(item) {
    if (!item || !item.id) return false;
    var now = isFav(item.id);
    if (now) {
      items = items.filter(function (x) { return x.id !== item.id; });
      toast('Удалено из избранного');
    } else {
      items.unshift({
        id: item.id,
        type: item.type || 'other',
        title: item.title || item.id,
        subtitle: item.subtitle || '',
        translation: item.translation || '',
        speakText: item.speakText || item.title || '',
        note: item.note || '',
        addedAt: Date.now()
      });
      toast('Добавлено в избранное ⭐');
    }
    save();
    syncButtons();
    var tab = document.getElementById('tab15');
    if (tab && tab.classList.contains('active') && window.renderFavorites) window.renderFavorites();
    fireProgress();
    return !now;
  }

  function itemFromDataset(d) {
    if (!d.favId) return null;
    return {
      id: d.favId,
      type: d.favType || 'other',
      title: d.favTitle || d.favId,
      subtitle: d.favSubtitle || '',
      translation: d.favTranslation || '',
      speakText: d.favSpeak || d.favTitle || '',
      note: d.favNote || ''
    };
  }

  function payloadFromElement(btn) {
    if (!btn) return null;
    var raw = btn.getAttribute('data-fav-payload');
    if (raw) {
      try { return JSON.parse(decodeURIComponent(raw)); } catch (e) { /* ниже — dataset */ }
    }
    return itemFromDataset(btn.dataset || {});
  }

  function favButtonHtml(item, cls) {
    if (!item || !item.id) return '';
    var payload = encodeURIComponent(JSON.stringify(item));
    var fav = isFav(item.id);
    return '<button type="button" class="fav-btn ' + (cls || '') + (fav ? ' active' : '') + '" data-fav-toggle="'
      + esc(item.id) + '" data-fav-payload="' + payload + '" title="' + (fav ? 'Убрать из избранного' : 'Добавить в избранное')
      + '" aria-pressed="' + (fav ? 'true' : 'false') + '" aria-label="В избранное: ' + esc(item.title || item.id) + '">'
      + (fav ? '★' : '☆') + '</button>';
  }

  function makeFavButton(item, cls) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'fav-btn ' + (cls || '');
    var fav = isFav(item.id);
    b.classList.toggle('active', fav);
    b.textContent = fav ? '★' : '☆';
    b.title = fav ? 'Убрать из избранного' : 'Добавить в избранное';
    b.setAttribute('aria-pressed', fav ? 'true' : 'false');
    b.setAttribute('aria-label', 'В избранное: ' + (item.title || item.id));
    b.setAttribute('data-fav-toggle', item.id);
    b.dataset.favId = item.id;
    b.dataset.favType = item.type || 'other';
    b.dataset.favTitle = item.title || '';
    b.dataset.favSubtitle = item.subtitle || '';
    b.dataset.favTranslation = item.translation || '';
    b.dataset.favSpeak = item.speakText || item.title || '';
    b.dataset.favNote = item.note || '';
    return b;
  }

  // ── Клик по любой звезде (capture — раньше родительских onclick) ──
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-fav-toggle]') : null;
    if (btn) {
      e.preventDefault(); e.stopPropagation();
      var item = payloadFromElement(btn);
      if (item) toggle(item);
      return;
    }
    var rm = e.target.closest ? e.target.closest('[data-fav-remove]') : null;
    if (rm) {
      e.preventDefault(); e.stopPropagation();
      var ex = findItem(rm.getAttribute('data-fav-remove'));
      if (ex) toggle(ex);
      if (window.renderFavorites) window.renderFavorites();
    }
  }, true);

  // ── Автодобавление звёзд к карточкам без явной кнопки ─────────────
  function cleanText(s) {
    return String(s == null ? '' : s)
      .replace(/\[[^\]]*\]/g, ' ')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function textOf(el, sel) {
    var n = el.querySelector ? el.querySelector(sel) : null;
    return n ? cleanText(n.textContent) : '';
  }
  function derive(el) {
    if (el.classList.contains('preposition-row')) {
      var word = textOf(el, '.preposition-word');
      var ex = textOf(el, '.preposition-example').replace(/^📖\s*/, '');
      var mean = textOf(el, '.preposition-meaning');
      if (!word) return null;
      return { id: 'prep:' + slug(word), type: 'preposition', title: word, subtitle: mean, translation: mean, speakText: ex || word, note: 'Предлог' };
    }
    if (el.classList.contains('story-sentence')) {
      var en = textOf(el, '.story-eng');
      if (!en) return null;
      return { id: 'story:' + slug(en), type: 'story', title: en, subtitle: '', translation: textOf(el, '.story-ru'), speakText: en, note: 'Рассказ «Мой день»' };
    }
    if (el.classList.contains('phrase-card')) {
      var title = textOf(el, '.eng');
      if (!title) return null;
      var inDict = !!el.closest('#dictContainer');
      var inPhrases = !!el.closest('#phrasesContainer');
      var type = inDict ? 'dictionary' : (inPhrases ? 'phrase' : 'example');
      var sub = textOf(el, '.category-tag');
      return { id: type + ':' + slug(title), type: type, title: title, subtitle: sub, translation: textOf(el, '.ru'), speakText: title, note: sub };
    }
    if (el.classList.contains('tense-example')) {
      var en2 = textOf(el, '.tense-example-eng').split(/\s—\s/)[0].trim();
      if (!en2) return null;
      var tab = el.closest('[id^="tab"]');
      var t = 'example';
      if (tab && tab.id === 'tab10') t = 'magic';
      else if (tab && tab.id === 'tab3') t = 'tense';
      return { id: t + ':' + slug(en2), type: t, title: en2, subtitle: '', translation: textOf(el, '.tense-example-ru'), speakText: en2, note: '' };
    }
    if (el.classList.contains('generated-item')) {
      var en3 = textOf(el, '.eng').replace(/^\d+\.\s*/, '');
      if (!en3) return null;
      return { id: 'example:' + slug(en3), type: 'example', title: en3, subtitle: '', translation: textOf(el, '.ru'), speakText: en3, note: '' };
    }
    return null;
  }

  function decorateEl(el) {
    if (!el || el.dataset.favDecorated) return;
    if (el.querySelector && el.querySelector('.fav-btn')) { el.dataset.favDecorated = '1'; return; }
    if (el.closest && el.closest('#tab9')) { el.dataset.favDecorated = '1'; return; } // там сотни примеров — без звёзд, чтобы не тонуло
    var item = derive(el);
    el.dataset.favDecorated = '1';
    if (!item) return;
    var btn = makeFavButton(item);
    var speakBtn = el.querySelector('.speak-btn-small');
    var host = el;
    if (el.classList.contains('preposition-row')) {
      var content = el.querySelector('.preposition-content') || el;
      content.appendChild(btn);
    } else if (speakBtn && speakBtn.parentNode) {
      speakBtn.parentNode.insertBefore(btn, speakBtn);
    } else {
      host.appendChild(btn);
    }
  }

  var CANDIDATES = '.phrase-card, .tense-example, .generated-item, .story-sentence, .preposition-row';
  function decorate(root) {
    var scope = root && root.querySelectorAll ? root : document;
    if (scope !== document && scope.matches && scope.matches(CANDIDATES)) decorateEl(scope);
    scope.querySelectorAll(CANDIDATES).forEach(decorateEl);
    syncButtons();
  }

  var timer = null;
  function schedule() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { decorate(document); }, 140);
  }
  if (typeof MutationObserver !== 'undefined' && document.body) {
    var mo = new MutationObserver(function (muts) {
      var need = false;
      muts.forEach(function (m) {
        m.addedNodes.forEach(function (n) {
          if (n.nodeType !== 1) return;
          if ((n.matches && n.matches(CANDIDATES)) || (n.querySelector && n.querySelector(CANDIDATES))) need = true;
        });
      });
      if (need) schedule();
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  // ── Раздел «Избранное» (tab15) ────────────────────────────────────
  var TYPE_LABELS = {
    verb: '⚡ Глаголы', dictionary: '📖 Словарь', phrase: '💬 Фразы', example: '📝 Примеры',
    tense: '⏳ Времена', magic: '🎩 Магия', preposition: '🧭 Предлоги', story: '📖 Рассказы', other: '📦 Прочее'
  };

  function sortedFiltered() {
    var q = '';
    var inp = document.getElementById('favSearchInput');
    if (inp) q = inp.value.toLowerCase().trim();
    var type = 'all';
    var active = document.querySelector('#favTypeFilters .filter-btn.active');
    if (active) type = active.getAttribute('data-fav-type') || 'all';
    var list = items.filter(function (x) {
      if (type !== 'all' && x.type !== type) return false;
      if (!q) return true;
      return (x.title + ' ' + x.translation + ' ' + x.subtitle + ' ' + x.note).toLowerCase().indexOf(q) !== -1;
    });
    var sortEl = document.getElementById('favSort');
    var mode = sortEl ? sortEl.value : 'newest';
    list = list.slice();
    if (mode === 'oldest') list.sort(function (a, b) { return (a.addedAt || 0) - (b.addedAt || 0); });
    else if (mode === 'az') list.sort(function (a, b) { return String(a.title).localeCompare(String(b.title)); });
    else if (mode === 'za') list.sort(function (a, b) { return String(b.title).localeCompare(String(a.title)); });
    else if (mode === 'type') list.sort(function (a, b) { return String(a.type).localeCompare(String(b.type)) || String(a.title).localeCompare(String(b.title)); });
    else list.sort(function (a, b) { return (b.addedAt || 0) - (a.addedAt || 0); });
    return list;
  }

  function renderFavorites() {
    var container = document.getElementById('favContainer');
    var counter = document.getElementById('favCounter');
    if (!container) return;
    var list = sortedFiltered();
    if (counter) counter.textContent = items.length
      ? 'Показано: ' + list.length + ' из ' + items.length + ' · хранится в этом браузере'
      : 'Избранное пусто';
    if (!items.length) {
      container.innerHTML = '<div class="t-empty-card" style="text-align:center;line-height:1.55;">⭐ Пока пусто.<br>Нажимай звёздочку ☆ у слов, глаголов, фраз и примеров — они появятся здесь.<br><br><button type="button" class="speak-btn-small" data-goto="tab8">💬 Выбрать фразы</button> <button type="button" class="speak-btn-small" data-goto="tab13">📖 Словарь</button> <button type="button" class="speak-btn-small" data-goto="tab6">📋 Таблица глаголов</button></div>';
      return;
    }
    if (!list.length) {
      container.innerHTML = '<div class="t-empty-card" style="text-align:center;">😔 Ничего не найдено по запросу</div>';
      return;
    }
    var html = '<div class="fav-list">';
    list.forEach(function (x, i) {
      var ipa = (window.IPA && x.type !== 'dictionary') ? IPA.html(x.title) : '';
      var date = x.addedAt ? new Date(x.addedAt).toLocaleDateString('ru-RU') : '';
      var meta = [];
      if (x.subtitle) meta.push(x.subtitle);
      if (x.note && x.note !== x.subtitle) meta.push(x.note);
      if (date) meta.push(date);
      html += '<div class="fav-row">'
        + '<span class="fav-num">' + (i + 1) + '</span>'
        + '<div class="fav-body"><div class="fav-word">' + esc(x.title) + ' ' + ipa + '</div>'
        + (x.translation ? '<div class="fav-ru">' + esc(x.translation) + '</div>' : '')
        + '<div class="fav-meta"><span class="tag-type">' + esc(TYPE_LABELS[x.type] || x.type) + '</span>'
        + (meta.length ? '<span class="tag-meta">' + esc(meta.join(' · ')) + '</span>' : '')
        + '</div></div>'
        + '<div class="fav-actions">'
        + '<button type="button" class="t-say-btn" data-speak="' + esc(x.speakText || x.title) + '" title="Озвучить">🔊</button>'
        + '<button type="button" class="t-say-btn" data-speak="' + esc(x.speakText || x.title) + '" data-speak-slow="1" title="Медленно">🐢</button>'
        + '<button type="button" class="fav-btn active" data-fav-remove="' + esc(x.id) + '" title="Убрать из избранного">★</button>'
        + '</div></div>';
    });
    html += '</div>';
    container.innerHTML = html;
  }
  window.renderFavorites = renderFavorites;

  function bindUI() {
    var wrap = document.getElementById('favTypeFilters');
    if (wrap && !wrap.dataset.bound) {
      wrap.dataset.bound = '1';
      wrap.querySelectorAll('.filter-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          wrap.querySelectorAll('.filter-btn').forEach(function (x) { x.classList.remove('active'); });
          b.classList.add('active');
          renderFavorites();
        });
      });
    }
    var search = document.getElementById('favSearchInput');
    if (search && !search.dataset.bound) {
      search.dataset.bound = '1';
      search.addEventListener('input', renderFavorites);
    }
    var clearBtn = document.getElementById('clearFavSearchBtn');
    if (clearBtn && !clearBtn.dataset.bound) {
      clearBtn.dataset.bound = '1';
      clearBtn.addEventListener('click', function () { if (search) { search.value = ''; search.focus(); } renderFavorites(); });
    }
    var sort = document.getElementById('favSort');
    if (sort && !sort.dataset.bound) {
      sort.dataset.bound = '1';
      sort.addEventListener('change', renderFavorites);
    }
    var copyBtn = document.getElementById('favCopyBtn');
    if (copyBtn && !copyBtn.dataset.bound) {
      copyBtn.dataset.bound = '1';
      copyBtn.addEventListener('click', function () {
        var text = items.map(function (x) {
          return (x.title || '') + (x.translation ? ' — ' + x.translation : '') + (x.subtitle ? ' (' + x.subtitle + ')' : '');
        }).join('\n');
        function done(ok) { toast(ok ? 'Избранное скопировано 📋' : 'Не получилось скопировать'); }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
        } else done(false);
      });
    }
    var clearAll = document.getElementById('favClearBtn');
    if (clearAll && !clearAll.dataset.bound) {
      clearAll.dataset.bound = '1';
      clearAll.addEventListener('click', function () {
        if (!items.length) return;
        if (!window.confirm('Удалить всё из избранного?')) return;
        items = [];
        save(); syncButtons(); renderFavorites();
        toast('Избранное очищено');
      });
    }
    decorate(document);
    syncButtons();
    if (document.getElementById('favContainer')) renderFavorites();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindUI);
  else bindUI();

  window.Favorites = {
    list: function () { return items.slice(); },
    isFavorite: isFav,
    find: findItem,
    toggle: toggle,
    slug: slug,
    render: renderFavorites,
    decorate: decorate,
    typeLabels: TYPE_LABELS
  };
  window.favButtonHtml = favButtonHtml;
  window.makeFavButton = makeFavButton;
})();
