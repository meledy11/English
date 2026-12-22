// ═══════════════════════════════════════════════════════════════════
// ipa.js — транскрипция IPA везде, где есть английский текст
// ───────────────────────────────────────────────────────────────────
// Источники (все бесплатные/открытые):
//  • ipa-data.js — CMU Pronouncing Dictionary (открытая база, CMU Sphinx),
//    конвертирована в IPA скриптом при сборке приложения;
//  • словарь приложения (dictionary.js / lessonData.js) — их транскрипции
//    имеют приоритет для своих слов, чтобы словарь не противоречил остальным разделам.
// Фразы транскрибируются пословно. Если у слова нет записи — пропуск,
// а не выдуманная транскрипция.
// Использование: IPA.get('goes to school'), IPA.html('hello'), IPA.decorate(root)
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var overrides = {};
  var overridesBuilt = false;

  function buildOverrides() {
    if (overridesBuilt) return;
    overridesBuilt = true;
    try {
      var sources = [];
      if (typeof dictionary !== 'undefined' && dictionary) sources.push(dictionary);
      if (typeof window !== 'undefined' && window.dictionary && window.dictionary !== (typeof dictionary !== 'undefined' ? dictionary : null)) sources.push(window.dictionary);
      if (typeof lessonData !== 'undefined' && lessonData && lessonData.all) sources.push(lessonData.all());
      sources.forEach(function (arr) {
        (arr || []).forEach(function (w) {
          if (w && w.eng && w.tr) {
            overrides[String(w.eng).toLowerCase().trim()] = String(w.tr).replace(/^\[/, '').replace(/\]$/, '');
          }
        });
      });
    } catch (e) { /* словарь может быть не загружен (отдельная страница таблицы) */ }
  }

  function cleanWord(w) {
    return String(w == null ? '' : w)
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/^[^a-z]+/, '')
      .replace(/[^a-z'-]+$/, '')
      .replace(/'$/, '');
  }

  // Ручные дополнения: частые формы, которых нет в CMUdict (проверено по verbs.js)
  var EXTRA = {
    'awoken': 'əˈwoʊkən', 'mown': 'moʊn', 'slink': 'slɪŋk', 'slunk': 'slʌŋk',
    'spelt': 'spɛlt', 'spoilt': 'spɔɪlt', 'stridden': 'ˈstrɪdən'
  };

  function getWord(raw) {
    var w = cleanWord(raw);
    if (!w) return '';
    buildOverrides();
    if (overrides[w]) return overrides[w];
    if (EXTRA[w]) return EXTRA[w];
    var cmu = (typeof window !== 'undefined' && window.IPA_CMU) ? window.IPA_CMU : {};
    if (cmu[w]) return cmu[w];
    if (w.indexOf("'s") === w.length - 2) {
      var stem = w.slice(0, -2);
      if (overrides[stem]) return overrides[stem];
      if (cmu[stem]) return cmu[stem];
    }
    if (w.indexOf('-') !== -1) {
      var parts = w.split('-').filter(Boolean).map(getWord);
      if (parts.length && parts.every(Boolean)) return parts.join('-');
    }
    return '';
  }

  function stripHtml(s) {
    return String(s == null ? '' : s)
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Транскрипция текста/фразы без квадратных скобок. '' — если не знаем.
  function get(text) {
    var t = stripHtml(text);
    if (!t) return '';
    t = t.replace(/[«»“”„]/g, '"');
    // В магических фразах формата «phrase — перевод» берём только английскую часть
    var dash = t.split(/\s—\s/);
    if (dash.length > 1 && /[A-Za-z]/.test(dash[0])) {
      var first = dash[0];
      var firstWords = first.split(/\s+/).filter(Boolean);
      var firstKnown = firstWords.filter(function (w) { return !!getWord(w); }).length;
      if (firstWords.length && firstKnown / firstWords.length >= 0.5) t = first;
    }
    var normalized = t.toLowerCase().replace(/[’‘]/g, "'");
    buildOverrides();
    if (overrides[normalized]) return overrides[normalized];

    var tokens = t.split(/\s+/).filter(Boolean);
    var total = 0, known = 0, parts = [];
    tokens.forEach(function (tok) {
      if (/^\d+([:.,]\d+)?$/.test(tok)) return; // числа пропускаем
      var words = tok.split('/').map(function (s) { return cleanWord(s); }).filter(function (s) { return /[a-z]/.test(s); });
      if (!words.length) return;
      words.forEach(function (word) {
        total++;
        var ipa = getWord(word);
        if (ipa) { known++; parts.push(ipa); }
      });
    });
    if (!total || !known) return '';
    // Показываем транскрипцию, только если распознали почти все слова:
    // иначе получается обрубок вроде «[hɑ:d tu: pri]» вместо целой фразы.
    if (known / total < 0.85) return '';
    return parts.join(' ').trim();
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function html(text, cls) {
    var ipa = get(text);
    if (!ipa) return '';
    return '<span class="ipa ' + (cls || '') + '">[' + esc(ipa) + ']</span>';
  }

  var SELECTORS = '.eng, .tense-example-eng, .story-eng';

  function decorateEl(el) {
    if (!el || el.dataset.ipaDone) return;
    if (el.querySelector && el.querySelector('.ipa')) { el.dataset.ipaDone = '1'; return; }
    if (el.closest && el.closest('#dictContainer')) { el.dataset.ipaDone = '1'; return; }
    var text = el.textContent || '';
    var ipa = get(text);
    el.dataset.ipaDone = '1';
    if (!ipa) return;
    var span = document.createElement('span');
    span.className = 'ipa ipa-auto';
    span.textContent = ' [' + ipa + ']';
    el.appendChild(span);
  }

  function decorate(root) {
    var scope = root && root.querySelectorAll ? root : document;
    if (scope !== document && scope.matches && scope.matches(SELECTORS)) decorateEl(scope);
    scope.querySelectorAll(SELECTORS).forEach(decorateEl);
  }

  var timer = null;
  function schedule(root) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { decorate(root || document); }, 120);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { decorate(document); });
    } else {
      decorate(document);
    }
    if (typeof MutationObserver !== 'undefined' && document.body) {
      var mo = new MutationObserver(function (muts) {
        var need = false;
        muts.forEach(function (m) {
          m.addedNodes.forEach(function (n) {
            if (n.nodeType !== 1) return;
            if ((n.matches && n.matches(SELECTORS)) || (n.querySelector && n.querySelector(SELECTORS))) need = true;
          });
        });
        if (need) schedule(document);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  window.IPA = { get: get, getWord: getWord, html: html, decorate: decorate, cleanText: stripHtml };
  window.ipaFor = get;
  window.ipaHtml = html;
})();
