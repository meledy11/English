// ═══════════════════════════════════════════════════════════════════
// memory.js — «память о тебе»: SRS + стрик/цель + банк ошибок
// ───────────────────────────────────────────────────────────────────
// Один слой поверх всех тренажёров. Тренер ничего не знает про
// расписание — он просто сообщает результат:
//
//   Memory.record({ en:'…', ru:'…', note:'…', type:'word' }, 'ok' | 'hard' | 'bad');
//
// Что происходит дальше:
//   • активность за сегодня +1  → стрик и дневная цель;
//   • карточка уходит в SRS (боксы Лейтнера 0·1·3·7·16·35 дней);
//   • при ошибке карточка попадает в единый банк ошибок,
//     при верном ответе — счётчик ошибки уменьшается и она исчезает.
//
// Всё в одном ключе localStorage `enMemory:v1` — он автоматически
// попадает в бэкап прогресса (progress-app.js перебирает localStorage).
//
// Публичное API (window.Memory):
//   record(item, grade)        — записать ответ
//   due(n) / dueCount()        — что пора повторить (SRS)
//   mistakes() / mistakeCount()— слабые места
//   streak() / todayCount() / goal() / setGoal(n)
//   calendar(weeks)            — история активности по дням
//   reminder() / setReminder() / requestPermission() / notifyNow()
//   clearMistakes() / forget(id) / reset()
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var KEY = 'enMemory:v1';
  var BOX_DAYS = [0, 1, 3, 7, 16, 35];   // бокс → через сколько дней повтор
  var MAX_BOX = BOX_DAYS.length - 1;
  var MAX_MISTAKE = 99;
  var listeners = [];

  /* ── даты ───────────────────────────────────────────────────────── */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayStr() { return ymd(new Date()); }
  function parseDay(s) {
    var p = String(s || '').split('-');
    return new Date(parseInt(p[0], 10) || 1970, (parseInt(p[1], 10) || 1) - 1, parseInt(p[2], 10) || 1);
  }
  function addDays(dayStr, n) {
    var d = parseDay(dayStr);
    d.setDate(d.getDate() + n);
    return ymd(d);
  }
  function daysBetween(aStr, bStr) {
    return Math.round((parseDay(bStr) - parseDay(aStr)) / 86400000);
  }

  /* ── хранилище ──────────────────────────────────────────────────── */
  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') s = {};
    s.srs = s.srs || {};
    s.mistakes = s.mistakes || {};
    s.activity = s.activity || {};
    if (typeof s.goal !== 'number' || !(s.goal > 0)) s.goal = 20;
    s.reminder = s.reminder || { on: false, hour: 19, min: 0, last: '' };
    if (typeof s.reminder.hour !== 'number') s.reminder.hour = 19;
    if (typeof s.reminder.min !== 'number') s.reminder.min = 0;
    return s;
  }
  var db = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {}
    emit();
  }
  function emit() {
    listeners.forEach(function (fn) { try { fn(db); } catch (e) {} });
  }

  /* ── утилиты ────────────────────────────────────────────────────── */
  function slug(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[^a-z0-9а-яё']+/g, '-')
      .replace(/^-+|-+$/g, '').slice(0, 70);
  }
  function itemId(item) {
    if (item && item.id) return item.id;
    return 'en:' + slug(item && item.en);
  }
  function clean(s) {
    return String(s == null ? '' : s).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /* ── запись ответа ──────────────────────────────────────────────── */
  function record(item, grade) {
    if (!item || !item.en) return;
    var en = clean(item.en);
    if (!en) return;
    var id = itemId(item);
    var day = todayStr();

    // 1. активность дня (стрик + цель)
    db.activity[day] = Math.min(999, (db.activity[day] || 0) + 1);

    // 2. SRS-бокс
    var card = db.srs[id] || { b: 0, d: day, seen: 0, ok: 0 };
    card.en = en;
    card.ru = clean(item.ru || card.ru || '');
    card.note = clean(item.note || card.note || '');
    // содержимое своей карточки: пример, часть речи, аффикс, родня — чтобы она
    // выглядела как встроенная и не зависела от ключа ИИ после создания
    ['ex', 'exRu', 'affix', 'pos', 'ipa', 'emoji', 'section'].forEach(function (f) {
      if (item[f] != null && item[f] !== '') card[f] = typeof item[f] === 'string' ? clean(item[f]) : item[f];
    });
    if (item.family && item.family.length) {
      card.family = item.family.slice(0, 24).map(function (x) {
        return { word: clean(x.word || x.en || ''), ru: clean(x.ru || ''), affix: clean(x.affix || '') };
      }).filter(function (x) { return x.word; });
    }
    card.type = item.type || card.type || 'word';
    // 4. куда положить — решает локальный классификатор (0 токенов ИИ)
    if (!item.catLock && /^(word|new|phrase)$/.test(String(card.type)) && window.WordCat) {
      try {
        var guess = WordCat.classify(en);
        var many = (guess.cats && guess.cats.length) ? guess.cats : [guess.cat];
        if (!item.cat && !card.cat) card.cat = guess.cat;
        if (!card.cats || !card.cats.length) card.cats = many.slice(0, 6);
        if (guess.kind === 'phrase' || guess.kind === 'text') {
          if (card.type === 'word' || card.type === 'new') card.type = 'phrase';
        } else if (card.type === 'phrase' && item.type !== 'phrase' && guess.kind === 'word' && !item.keepType) {
          card.type = 'word';
        }
        card.kind = guess.kind;
        // слово не из готовых разделов — значит «моё» и живёт в «➕ Мои слова»
        if (guess.cat === 'mine' && grade === 'new') card.own = 1;
      } catch (e) {}
    }
    if (item.cat && !card.cat) card.cat = String(item.cat).slice(0, 20);
    if (item.cat && item.catLock) { card.cat = String(item.cat).slice(0, 20); card.cats = [card.cat]; }
    if (item.cats && item.cats.length) card.cats = item.cats.slice(0, 20);
    // пользователь сам выбрал разделы (в т.ч. «никуда») — авто-раскладку не применяем
    if (item.catsLock) {
      if (item.cat) card.cat = String(item.cat).slice(0, 20);
      card.cats = (item.cats || []).slice(0, 20);
      if (!card.cats.length) {          // «никуда» — только мои слова, повторение и словарь
        card.cat = 'mine';
        card.cats = ['mine'];
        card.own = 1;
      }
    }
    // раздел «Приставки и корни» в шпаргалках называется affixes
    if (card.cat === 'prefixes') card.cat = 'affixes';
    if (card.cats) card.cats = card.cats.map(function (c) { return c === 'prefixes' ? 'affixes' : c; });
    if (item.own) card.own = 1;
    card.seen = (card.seen || 0) + 1;
    card.at = day;
    if (grade === 'ok') {
      card.b = Math.min(MAX_BOX, (card.b || 0) + 1);
      card.ok = (card.ok || 0) + 1;
    } else if (grade === 'hard') {
      card.b = Math.max(1, card.b || 0);
    } else if (grade === 'new') {
      // новое слово, добавленное вручную или через ИИ: сегодня же в повторение, но это не ошибка
      card.b = 0;
      card.fresh = true;
    } else {
      card.b = 0;
    }
    card.d = addDays(day, BOX_DAYS[card.b] || 0);
    db.srs[id] = card;

    // 3. банк ошибок
    if (grade === 'bad') {
      var m = db.mistakes[id] || { en: en, ru: card.ru, note: card.note, type: card.type, count: 0, at: day, first: day };
      m.en = en;
      m.ru = card.ru || m.ru;
      m.note = card.note || m.note;
      m.type = card.type || m.type;
      m.count = Math.min(MAX_MISTAKE, (m.count || 0) + 1);
      m.at = day;
      db.mistakes[id] = m;
    } else if (db.mistakes[id]) {
      db.mistakes[id].count = (db.mistakes[id].count || 0) - 1;
      db.mistakes[id].at = day;
      if (db.mistakes[id].count <= 0) delete db.mistakes[id];
    }

    prune();
    save();
    return card;
  }

  /* ── пачка слов от ИИ: без дублей, одним вызовом ────────────────────
     Возвращает {added, skipped}. Уже знакомые слова не сбрасывают бокс —
     только дописываем перевод, если его не было. */
  function addWords(list, opts) {
    opts = opts || {};
    var added = 0, skipped = 0;
    (list || []).forEach(function (w) {
      var en = clean(w && typeof w === 'object' ? (w.en || '') : w);
      if (!en) return;
      var it = {
        en: en,
        ru: clean(w && typeof w === 'object' ? (w.ru || '') : ''),
        note: clean(w && typeof w === 'object' ? (w.note || w.example || '') : '') || clean(opts.note || ''),
        type: (w && typeof w === 'object' && w.type) || opts.type || 'word',
        cat: (w && typeof w === 'object' && w.cat) || opts.cat || '',
        own: (w && typeof w === 'object' && w.own) || opts.own || 0
      };
      var id = itemId(it);
      if (db.srs[id]) {
        skipped++;
        if (!db.srs[id].ru && it.ru) db.srs[id].ru = it.ru;
        if (!db.srs[id].note && it.note) db.srs[id].note = it.note;
        return;
      }
      record(it, opts.grade || 'new');
      added++;
    });
    save(); emit();
    return { added: added, skipped: skipped };
  }
  /** есть ли уже слово в повторении */
  function knows(en) {
    var t = clean(en);
    return !!(t && db.srs['en:' + slug(t)]);
  }

  /* держим память компактной: не больше ~3000 карточек,
     первыми уходят нулевые боксы с самой старой датой ответа */
  var PRUNE_AT = 3000, PRUNE_TO = 2800;
  function prune() {
    var ids = Object.keys(db.srs);
    if (ids.length <= PRUNE_AT) return;
    ids.sort(function (a, b) {
      var A = db.srs[a], B = db.srs[b];
      return ((A.b || 0) - (B.b || 0)) || String(A.at || '').localeCompare(String(B.at || ''));
    });
    ids.slice(0, ids.length - PRUNE_TO).forEach(function (id) { delete db.srs[id]; });
  }

  /* ── очереди ────────────────────────────────────────────────────── */
  function srsList() {
    var day = todayStr();
    return Object.keys(db.srs).map(function (id) {
      var c = db.srs[id];
      return {
        id: id, en: c.en, ru: c.ru, note: c.note, type: c.type, cat: c.cat || '',
        cats: (c.cats && c.cats.length) ? c.cats.slice() : (c.cat ? [c.cat] : []), own: c.own || 0,
        box: c.b, due: c.d, seen: c.seen || 0, ok: c.ok || 0,
        // содержимое своей карточки — чтобы она выглядела как встроенная и без ключа ИИ
        ex: c.ex || '', exRu: c.exRu || '', affix: c.affix || '', pos: c.pos || '',
        ipa: c.ipa || '', emoji: c.emoji || '', family: (c.family || []).slice(),
        overdue: Math.max(0, daysBetween(c.d, day)),
        isDue: !c.d || c.d <= day
      };
    });
  }
  function due(n) {
    var list = srsList().filter(function (c) { return c.isDue; })
      .sort(function (a, b) { return (b.overdue - a.overdue) || String(a.due).localeCompare(String(b.due)); });
    return n ? list.slice(0, n) : list;
  }
  function dueCount() { return due().length; }

  function mistakes() {
    return Object.keys(db.mistakes).map(function (id) {
      var m = db.mistakes[id];
      return {
        id: id, en: m.en, ru: m.ru, note: m.note, type: m.type,
        count: m.count || 1, at: m.at, first: m.first
      };
    }).sort(function (a, b) { return (b.count - a.count) || String(b.at).localeCompare(String(a.at)); });
  }
  function mistakeCount() { return mistakes().length; }
  function clearMistakes() { db.mistakes = {}; save(); }
  function forget(id) { delete db.srs[id]; delete db.mistakes[id]; save(); }

  /* правка слова из списка: перевод и/или само слово (id пересчитывается) */
  function update(id, patch) {
    if (!db.srs[id]) return false;
    patch = patch || {};
    var en = clean(patch.en != null ? patch.en : db.srs[id].en);
    var ru = clean(patch.ru != null ? patch.ru : db.srs[id].ru);
    if (!en) return false;
    var newId = itemId({ en: en, type: db.srs[id].type });
    if (newId !== id && db.srs[newId]) return false;          // такое слово уже есть
    var it = db.srs[id];
    delete db.srs[id];
    it.en = en; it.ru = ru;
    if (patch.note != null) it.note = clean(patch.note);
    if (patch.cat != null) { it.cat = String(patch.cat).slice(0, 20); it.cats = [it.cat]; }
    /* patch.cats раньше молча терялся — метки разделов надо уметь обновлять */
    if (Array.isArray(patch.cats) && patch.cats.length) {
      it.cats = patch.cats.map(function (c) {
        var s = String(c || '').slice(0, 20);
        return s === 'prefixes' ? 'affixes' : s;
      }).filter(Boolean);
    }
    if (patch.type === 'word' || patch.type === 'phrase') it.type = patch.type;
    db.srs[newId] = it;
    save(); emit();
    return true;
  }
  /* убрать из повторения сразу все слова/фразы */

  /* ═══ 🛟 вернуть слова из наработок ═══════════════════════════════
     Каждая своя карточка из раздела оставляет наработку
     «Моя карточка · <раздел>: <слово>». Даже если карточка почему-то
     исчезла из повторения (новая версия, чистка, другое устройство),
     слово можно поднять обратно — ровно в свой раздел. */
  var SEC_BY_NAME = {
    core: 'core', topics: 'topics', aux: 'aux', hubs: 'hubs', phrasal: 'phrasal',
    families: 'families', suffix: 'suffix', affixes: 'affixes', prefixes: 'affixes',
    synonyms: 'synonyms', false: 'false', life: 'life', adjprep: 'adjprep',
    linkers: 'linkers', traps: 'traps', mine: 'mine', dict: 'mine'
  };
  /* слово из раздела → в свой раздел по смыслу (0 токенов ИИ) */
  function autoSection(en) {
    try {
      if (window.WordCat && WordCat.classify) {
        var r = WordCat.classify(en) || {};
        var c = r.cat || (r.cats && r.cats[0]) || '';
        if (c) return { cat: c, cats: (r.cats && r.cats.length ? r.cats : [c]) };
      }
    } catch (e) {}
    return { cat: 'mine', cats: ['mine'] };
  }
  /* из тела урока: раздел «## Слова» / «## Фразы вслух» → пары «слово — перевод» */
  function lessonWordsFromBody(body) {
    var out = [];
    var inWords = false;
    String(body || '').split('\n').forEach(function (ln) {
      var t = String(ln).trim();
      if (/^##\s/.test(t)) { inWords = /^##\s*(слова|фразы вслух)/i.test(t); return; }
      if (!inWords) return;
      var m = t.match(/^[-•*]\s*(.+?)\s+[—–-]\s+(.+)$/);
      if (!m) return;
      var en = m[1].replace(/[*_]/g, '').trim();
      var ru = m[2].replace(/[*_]/g, '').trim();
      if (!/^[a-zA-Z][a-zA-Z'’\- \/]{1,40}$/.test(en)) return;
      out.push({ en: en, ru: ru });
    });
    return out;
  }
  function restoreFromArtifacts() {
    var arts = [];
    try {
      if (window.AI && AI.artifacts) arts = AI.artifacts() || [];
      else arts = JSON.parse(localStorage.getItem('enAI:saved:v1') || '[]');
    } catch (e) { arts = []; }
    if (!Array.isArray(arts)) arts = [];
    db.srs = db.srs || {};
    var n = 0, seen = {};

    function put(en, ru, sec, cats, note) {
      en = String(en || '').replace(/\s+/g, ' ').trim();
      if (!en) return;
      var id = itemId({ en: en, type: 'word' });
      if (seen[id]) return;
      seen[id] = 1;
      var cur = db.srs[id];
      if (cur) {
        cur.cats = cur.cats || [];
        var add = (cats && cats.length ? cats : [sec]).filter(function (c) { return c && cur.cats.indexOf(c) === -1; });
        if (add.length) { cur.cats = cur.cats.concat(add); cur.cat = cur.cat || sec; n++; }
        if (!cur.ru && ru) cur.ru = clean(ru);
        return;
      }
      db.srs[id] = {
        en: en, ru: clean(ru || ''), note: note || 'вернула из наработок', type: 'word',
        cat: sec, cats: (cats && cats.length) ? cats.slice() : [sec], own: 1,
        b: 0, d: todayStr(), seen: 1, ok: 0, fresh: true
      };
      n++;
    }

    arts.forEach(function (a) {
      var t = String((a && a.title) || '');
      /* 1. карточка, созданная в разделе: «Моя карточка · связки: however» */
      var m = t.match(/Моя карточка\s*[·:]\s*([\wа-яё\-]+)\s*:\s*(.+)$/i);
      if (m) {
        var sec = SEC_BY_NAME[String(m[1]).toLowerCase()] || 'mine';
        put(String(m[2]).trim(), '', sec, [sec]);
        return;
      }
      /* 2. урок/ответ ИИ: слова из «## Слова», «## Фразы вслух» → настоящие карточки */
      if (/^(Урок|Слова урока|Новые слова|Учитель|Примеры|Проще|Разбор урока)/i.test(t)) {
        lessonWordsFromBody(a && a.body).forEach(function (w) {
          var s2 = autoSection(w.en);
          put(w.en, w.ru, s2.cat, s2.cats, 'вернула из урока: ' + t.slice(0, 56));
        });
      }
    });
    if (n) save();
    return n;
  }

  function clearWords() {
    var n = 0;
    Object.keys(db.srs).forEach(function (id) {
      var c = db.srs[id];
      // слова и свои фразы (то, что добавлено руками) — но не свои карточки внутри разделов
      if (!c) return;
      var isWord = (c.type === 'word' || c.type === 'new');
      var isOwnPhrase = (c.type === 'phrase' && (c.own || c.cat === 'ai' || !c.cat));
      if (isWord || isOwnPhrase) { delete db.srs[id]; n++; }
    });
    save(); emit();
    return n;
  }

  /* ── стрик, цель, календарь ─────────────────────────────────────── */
  function todayCount() { return db.activity[todayStr()] || 0; }
  function streak() {
    var day = todayStr();
    if (!db.activity[day]) {
      // сегодня ещё ничего: смотрим, жива ли вчерашняя серия
      day = addDays(day, -1);
      if (!db.activity[day]) return 0;
    }
    var n = 0, guard = 0;
    while (db.activity[day] && guard++ < 4000) { n++; day = addDays(day, -1); }
    return n;
  }
  function bestStreak() {
    var days = Object.keys(db.activity).filter(function (d) { return db.activity[d]; }).sort();
    var best = 0, cur = 0, prev = null;
    days.forEach(function (d) {
      if (prev && daysBetween(prev, d) === 1) cur++; else cur = 1;
      if (cur > best) best = cur;
      prev = d;
    });
    return best;
  }
  function goal() { return db.goal; }
  function setGoal(n) {
    n = parseInt(n, 10);
    if (!(n > 0)) return;
    db.goal = Math.max(1, Math.min(500, n));
    save();
  }
  function calendar(weeks) {
    weeks = weeks || 5;
    var total = weeks * 7;
    var today = new Date();
    var dow = (today.getDay() + 6) % 7;          // 0 = понедельник
    var end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    var start = new Date(end);
    start.setDate(start.getDate() - dow - (weeks - 1) * 7);
    var out = [];
    for (var i = 0; i < total; i++) {
      var d = new Date(start);
      d.setDate(start.getDate() + i);
      var key = ymd(d);
      var c = db.activity[key] || 0;
      out.push({
        day: key,
        date: d,
        count: c,
        level: c === 0 ? 0 : c < 5 ? 1 : c < 10 ? 2 : c < 20 ? 3 : 4,
        isToday: key === todayStr(),
        isFuture: key > todayStr()
      });
    }
    return out;
  }
  function activeDays() {
    return Object.keys(db.activity).filter(function (d) { return db.activity[d]; }).length;
  }
  function totalAnswers() {
    var n = 0;
    Object.keys(db.activity).forEach(function (d) { n += db.activity[d] || 0; });
    return n;
  }

  /* ── напоминания ────────────────────────────────────────────────── */
  function reminder() {
    return { on: !!db.reminder.on, hour: db.reminder.hour, min: db.reminder.min || 0, last: db.reminder.last };
  }
  function setReminder(patch) {
    patch = patch || {};
    if (typeof patch.on === 'boolean') db.reminder.on = patch.on;
    if (typeof patch.hour === 'number') db.reminder.hour = Math.max(0, Math.min(23, Math.round(patch.hour)));
    if (typeof patch.min === 'number') db.reminder.min = Math.max(0, Math.min(59, Math.round(patch.min)));
    save();
    if (db.reminder.on && permission() === 'default') requestPermission();
  }
  function supported() { return typeof Notification !== 'undefined'; }
  function permission() { return supported() ? Notification.permission : 'denied'; }
  function requestPermission() {
    if (!supported()) return Promise.resolve('denied');
    try {
      var p = Notification.requestPermission();
      if (p && p.then) return p;
      return Promise.resolve(Notification.permission);
    } catch (e) { return Promise.resolve(permission()); }
  }
  function showNotification(title, body) {
    var opts = { body: body, tag: 'en-reminder', badge: 'icons/icon-192.png' };
    // без разрешения браузер отклоняет showNotification — раньше это сыпало
    // в консоль «unhandled rejection»
    if (!supported() || permission() !== 'granted') {
      try { if (window.Guard && Guard.toast) Guard.toast('🔔 Напоминание не покажется: браузер не дал разрешение на уведомления'); } catch (e) {}
      return false;
    }
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(function (reg) {
          if (reg && reg.showNotification) reg.showNotification(title, opts);
          else throw new Error('no showNotification');
        }).catch(function () {
          try { new Notification(title, opts); } catch (e) {}
        });
        return true;
      }
    } catch (e) {}
    try { new Notification(title, opts); return true; } catch (e) { return false; }
  }
  function goalReached() { return todayCount() >= db.goal; }
  function checkReminder(force) {
    var r = db.reminder;
    if (!r.on && !force) return false;
    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var setMin = (typeof r.hour === 'number' ? r.hour : 19) * 60 + (r.min || 0);
    if (!force && nowMin < setMin) return false;
    if (goalReached() && !force) return false;
    if (r.last === todayStr() && !force) return false;
    var left = Math.max(0, db.goal - todayCount());
    var ok = showNotification('🔥 Не теряй серию — ' + streak() + ' ' +
      (streak() % 10 === 1 && streak() % 100 !== 11 ? 'день' : 'дня'),
      left ? ('Сегодня осталось ' + left + ' из ' + db.goal + ' ответов до цели.') : 'Цель дня уже закрыта — отличная работа!');
    if (ok) { r.last = todayStr(); save(); }
    return ok;
  }
  // Пока вкладка открыта — проверяем напоминание каждые 5 минут
  try {
    setInterval(function () { try { checkReminder(false); } catch (e) {} }, 5 * 60 * 1000);
    setTimeout(function () { try { checkReminder(false); } catch (e) {} }, 4000);
  } catch (e) {}

  /* ── сброс ──────────────────────────────────────────────────────── */
  function reset(what) {
    if (what === 'activity') { db.activity = {}; }
    else if (what === 'srs') { db.srs = {}; }
    else if (what === 'mistakes') { db.mistakes = {}; }
    else { db = load(); db.srs = {}; db.mistakes = {}; db.activity = {}; db.goal = 20; db.reminder = { on: false, hour: 19, min: 0, last: '' }; }
    save();
  }

  /* ── экспорт ────────────────────────────────────────────────────── */
  /* перечитать хранилище после восстановления из архива */
  function reload() {
    db = load();
    try { listeners.forEach(function (f) { try { f(db); } catch (e) {} }); } catch (e) {}
    return db;
  }

  window.Memory = {
    reload: reload,
    record: record,
    addWords: addWords,
    knows: knows,
    itemId: itemId,
    // очереди
    due: due,
    dueCount: dueCount,
    allCards: srsList,
    mistakes: mistakes,
    mistakeCount: mistakeCount,
    clearMistakes: clearMistakes,
    forget: forget,
    update: update,
    clearWords: clearWords,
    restoreFromArtifacts: restoreFromArtifacts,
    // стрик и цель
    streak: streak,
    bestStreak: bestStreak,
    todayCount: todayCount,
    goal: goal,
    setGoal: setGoal,
    goalReached: goalReached,
    calendar: calendar,
    activeDays: activeDays,
    totalAnswers: totalAnswers,
    // напоминания
    reminder: reminder,
    setReminder: setReminder,
    permission: permission,
    requestPermission: requestPermission,
    checkReminder: checkReminder,
    notifyNow: function () { return checkReminder(true); },
    // прочее
    reset: reset,
    today: todayStr,
    on: function (fn) { if (typeof fn === 'function') listeners.push(fn); },
    off: function (fn) { listeners = listeners.filter(function (x) { return x !== fn; }); }
  };
})();
