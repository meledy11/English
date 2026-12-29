// ═══════════════════════════════════════════════════════════════════
// my-cards.js — «мои карточки» в шпаргалках
// ───────────────────────────────────────────────────────────────────
// Пользователь может попросить ИИ сделать новую карточку (семью слов,
// словообразование, синонимы, ложного друга, ловушку) — она сохраняется
// здесь и выглядит как встроенная: тот же вид, та же озвучка, тот же 🤖.
// Отличие одно: у своей карточки есть пометка «моя» и крестик — удалить.
//
// Публичное API (window.MyCards):
//   all(section)        — свои карточки раздела (массив)
//   add(section, item)  — добавить (item — как у встроенных + mine:true)
//   remove(section, id) — удалить
//   count(section)      — сколько своих
//   clear()             — снести все (для тестов)
//
// Разделы: core, topics, aux, hubs, phrasal, families, suffix, synonyms,
//           false, traps, linkers, adjprep, life, affixes (приставки/корни),
//           phrases (фразы — сюда ИИ кладёт карточку целиком).
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var KEY = 'enMyCards:v1';
  var SECTIONS = ['core', 'topics', 'aux', 'hubs', 'phrasal', 'families', 'suffix', 'synonyms', 'false', 'traps', 'linkers', 'adjprep', 'life', 'grammar', 'affixes', 'phrases'];

  function read() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
    if (!d || typeof d !== 'object') d = {};
    SECTIONS.forEach(function (s) { if (!Array.isArray(d[s])) d[s] = []; });
    return d;
  }

  function write(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; }
  }

  function all(section) {
    return read()[section] || [];
  }

  function add(section, item) {
    if (!item || SECTIONS.indexOf(section) === -1) return null;
    var d = read();
    var it = Object.assign({}, item);
    it.mine = true;
    it.id = 'my:' + section + ':' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    d[section].unshift(it);
    write(d);
    try { document.dispatchEvent(new CustomEvent('en-my-cards')); } catch (e) {}
    return it;
  }

  function remove(section, id) {
    var d = read();
    if (!Array.isArray(d[section])) return false;
    var before = d[section].length;
    d[section] = d[section].filter(function (x) { return x.id !== id; });
    write(d);
    try { document.dispatchEvent(new CustomEvent('en-my-cards')); } catch (e) {}
    return d[section].length !== before;
  }

  function count(section) { return all(section).length; }

  function clear() { write({}); }

  window.MyCards = {
    sections: SECTIONS,
    all: all,
    add: add,
    remove: remove,
    count: count,
    clear: clear
  };
})();
