/* ═══════════════════════════════════════════════════════════════════
   word-levels.js — оценка уровня слова (A1 · A2 · B1 · B2)
   ───────────────────────────────────────────────────────────────────
   Уровень считается по форме слова: длина, число слогов, «сложные»
   суффиксы и приставки. Плюс небольшой список исключений для самых
   частых слов, которые формально длинные. Это практическая оценка
   «насколько слово простое», а не официальный CEFR-список.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var LABEL = { 1: 'A1', 2: 'A2', 3: 'B1', 4: 'B2' };
  var TITLE = { 1: 'A1 · самое простое', 2: 'A2 · база', 3: 'B1 · средний', 4: 'B2 · сложнее' };

  // частые слова, которые «выглядят» сложно, но нужны с самого начала
  var EASY = ('because people water happy family school friend mother father little ' +
    'beautiful together yesterday tomorrow morning evening question answer number ' +
    'always never children woman house money time work help love good bad day night ' +
    'week year month place thing world woman child').split(' ');

  // короткие, но непростые по смыслу слова
  var HARD = ('though thus hence ought shall weird vague scarce subtle scarce hence ' +
    'albeit whilst whence thence').split(' ');

  function syllables(word) {
    return (String(word).toLowerCase().match(/[aeiouy]+/g) || []).length;
  }

  function level(word) {
    var w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return 1;
    if (EASY.indexOf(w) !== -1) return 1;
    if (HARD.indexOf(w) !== -1) return 3;

    var len = w.length;
    var syl = syllables(w) || 1;
    var score = len <= 4 ? 1 : len <= 6 ? 2 : len <= 9 ? 3 : 4;

    if (syl >= 4 && score < 4) score += 1;
    else if (syl === 3 && score < 3) score += 1;
    if (syl === 1 && len <= 6) score = Math.min(score, 2);
    if (/^(un|dis|re|pre|mis|over|under|inter|anti|super|counter)/.test(w) && len >= 8) score = Math.max(score, 3);
    if (/(tion|sion|ment|ness|ity|ous|ive|able|ible|ance|ence|ology|graphy|ship|ward)/.test(w)) score = Math.max(score, 3);
    if (/(ly|ed|ing|s)$/.test(w) && len > 6) score = Math.max(score, 2);

    return Math.min(4, Math.max(1, score));
  }

  window.wordLevel = level;
  window.levelLabel = function (n) { return LABEL[n] || 'A1'; };
  window.levelTitle = function (n) { return TITLE[n] || ''; };
  window.levelBadgeHtml = function (word) {
    var n = level(word);
    return '<span class="word-lv word-lv-' + n + '">' + LABEL[n] + '</span>';
  };
  window.WORD_LEVELS = LABEL;
})();
