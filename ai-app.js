// ═══════════════════════════════════════════════════════════════════
// ai-app.js — 🤖 ИИ-помощник на DeepSeek
// ───────────────────────────────────────────────────────────────────
// Здесь только то, что нужно приложению:
//   1) настройки: API-ключ, модель, адрес — ключ лежит в localStorage
//      этого браузера и никуда, кроме выбранного API, не уходит;
//   2) запрос к API (OpenAI-совместимый /chat/completions) с таймаутом,
//      понятными ошибками и кэшем ответов (чтобы не платить дважды);
//   3) панель «🤖 ИИ» в верхней строке: ключ, проверка, быстрый вопрос;
//   4) универсальные хелперы для вкладок: explainError, reviewText,
//      wordExamples, storyTasks — их вызывают кнопки «🤖» в заданиях.
// Если ключа нет — кнопки честно говорят, что нужен ключ, и ничего не
// ломают: всё остальное приложение работает как раньше.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var KEY = 'enAI:v1';
  var CACHE = 'enAI:cache:v1';
  var STATS = 'enAI:stats:v1';
  var DEFAULTS = { key: '', model: 'deepseek-chat', base: 'https://api.deepseek.com' };
  var CACHE_MAX = 600;
  var BUDGET = 'enAI:budget:v1';

  /* ── ключи не уходят никуда: ни в кэш, ни в журнал, ни в промпт ── */
  var SECRET_RX = /(sk-[A-Za-z0-9_\-]{16,}|sk-ant-[A-Za-z0-9_\-]{16,}|github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{20,})/;
  function scrub(t) { return String(t == null ? '' : t).replace(SECRET_RX, '[ключ удалён]'); }
  function norm(t) { return String(t == null ? '' : t).replace(/\s+/g, ' ').trim().toLowerCase(); }
  function hash(s) {                      // короткий ключ кэша вместо километрового текста
    var str = String(s), h = 5381, i;
    for (i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36) + 'x' + str.length.toString(36);
  }
  var inflight = Object.create(null);     // такой запрос уже в пути — второй раз не платим
  var TAG = {
    ex: 'разбор ошибки', wr: 'проверка письма', w: 'примеры слова', st: 'задания по тексту',
    an: 'ИИ-разбор текста', tx: 'упражнения из текста', fam: 'семья слов', syn: 'синонимы',
    aff: 'аффикс', lab: 'лаборатория слова', card: 'карточка в шпаргалки', tr: 'перевод',
    wc: 'карточка слова', tf: 'превращения слова', id: 'идиома', ls: 'урок', lsn: 'урок-тема',
    ask: 'быстрый вопрос', cons: 'конструкция', dl: 'диалог', talk: 'собеседник',
    gen: 'новый урок', fr: 'свободный вопрос',
    json: 'ИИ-ответ', chk: 'проверка ключа', misc: 'другое'
  };

  var root = null, panel = null;
  var state = { busy: false, answer: '', error: '', status: '', showKey: false };
  var settingsHost = null;      // куда смонтирована карточка настроек («Мой прогресс»)
  var uiOpen = false;           // раскрыта ли карточка прямо сейчас
  var UI_KEY = 'enAI:ui';

  /* ── настройки ─────────────────────────────────────────────────── */
  function settings() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    s = s && typeof s === 'object' ? s : {};
    return {
      key: String(s.key || ''),
      model: String(s.model || DEFAULTS.model),
      base: String(s.base || DEFAULTS.base).replace(/\/+$/, ''),
      eco: s.eco === undefined ? true : !!s.eco
    };
  }
  function save(patch) {
    var s = settings();
    Object.keys(patch || {}).forEach(function (k) { s[k] = patch[k]; });
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    /* ключ вставили/убрали — формы с кнопкой «🤖 Карточка с ИИ» должны перерисоваться сами */
    try {
      if (patch && Object.prototype.hasOwnProperty.call(patch, 'key')) {
        document.dispatchEvent(new CustomEvent('en-ai-key', { detail: { has: !!s.key } }));
      }
    } catch (e) {}
    return s;
  }
  function hasKey() { return !!settings().key; }
  function mask(key) {
    key = String(key || '');
    if (!key) return '';
    if (key.length <= 12) return key.slice(0, 3) + '…';
    return key.slice(0, 8) + '…' + key.slice(-4);
  }

  /* ── кэш ответов ───────────────────────────────────────────────── */
  function cacheGet(k) {
    var c = null;
    try { c = JSON.parse(localStorage.getItem(CACHE) || 'null'); } catch (e) {}
    return (c && typeof c === 'object' && c[k]) ? c[k] : null;
  }
  function cacheSet(k, v) {
    var c = null;
    try { c = JSON.parse(localStorage.getItem(CACHE) || 'null'); } catch (e) {}
    if (!c || typeof c !== 'object') c = {};
    c[k] = scrub(v);
    var keys = Object.keys(c);
    if (keys.length > CACHE_MAX) {
      keys.slice(0, keys.length - CACHE_MAX).forEach(function (x) { delete c[x]; });
    }
    var tries = 0;
    while (tries < 4) {
      try { localStorage.setItem(CACHE, JSON.stringify(c)); return; }
      catch (e) {                                   // мало места — выбрасываем половину и пробуем снова
        var ks = Object.keys(c);
        if (ks.length <= 2) return;
        ks.slice(0, Math.ceil(ks.length / 2)).forEach(function (x) { delete c[x]; });
        tries++;
      }
    }
  }

  /* ── счётчик запросов ──────────────────────────────────────────── */
  function usage(patch) {
    var u = null;
    try { u = JSON.parse(localStorage.getItem(STATS) || 'null'); } catch (e) {}
    if (!u || typeof u !== 'object') u = {};
    ['calls', 'tokens', 'prompt', 'out', 'hit', 'reused'].forEach(function (k) { if (typeof u[k] !== 'number') u[k] = 0; });
    if (!Array.isArray(u.log)) u.log = [];
    if (!u.byTag || typeof u.byTag !== 'object') u.byTag = {};
    if (patch) {
      u.calls += patch.calls || 0;
      u.tokens += patch.tokens || 0;
      u.prompt += patch.prompt || 0;
      u.out += patch.out || 0;
      u.hit += patch.hit || 0;
      u.reused += patch.reused || 0;
      var tagName = (patch.tag && (TAG[patch.tag] || patch.tag)) || 'другое';
      if (!u.byTag[tagName]) u.byTag[tagName] = { calls: 0, tokens: 0, reused: 0 };
      u.byTag[tagName].calls += patch.calls || 0;
      u.byTag[tagName].tokens += patch.tokens || 0;
      u.byTag[tagName].reused += patch.reused || 0;
      if (patch.log) { u.log.unshift(patch.log); u.log = u.log.slice(0, 25); }
      try { localStorage.setItem(STATS, JSON.stringify(u)); } catch (e) {}
    }
    return u;
  }

  /** ответ взяли из сохранённого — денег не потратили */
  function bumpReuse(tag) { usage({ reused: 1, tag: tag || 'misc' }); }

  /* ── дневной лимит запросов: страховка от «сайт накрутил счёт» ──── */
  function budgetState() {
    var b = null, today = new Date().toISOString().slice(0, 10);
    try { b = JSON.parse(localStorage.getItem(BUDGET) || 'null'); } catch (e) {}
    if (!b || typeof b !== 'object' || b.day !== today) {
      b = { day: today, used: 0, limit: (b && typeof b.limit === 'number') ? b.limit : 80 };
      try { localStorage.setItem(BUDGET, JSON.stringify(b)); } catch (e) {}
    }
    if (typeof b.limit !== 'number') b.limit = 80;
    return b;
  }
  function budgetBump() {
    var b = budgetState();
    b.used += 1;
    try { localStorage.setItem(BUDGET, JSON.stringify(b)); } catch (e) {}
  }
  function budgetSet(limit) {
    var b = budgetState();
    b.limit = Math.max(0, Math.round(Number(limit) || 0));
    try { localStorage.setItem(BUDGET, JSON.stringify(b)); } catch (e) {}
    return b;
  }

  function clearUsage() {
    try { localStorage.setItem(STATS, JSON.stringify({ calls: 0, tokens: 0, prompt: 0, out: 0, hit: 0, log: [] })); } catch (e) {}
  }

  /** грубая оценка стоимости в юанях по тарифу deepseek-chat — для ориентира */
  function costCny(u) {
    var miss = Math.max(0, (u.prompt || 0) - (u.hit || 0));
    return Math.round((miss / 1e6 * 2 + (u.hit || 0) / 1e6 * 0.2 + (u.out || 0) / 1e6 * 3) * 100) / 100;
  }

  /* ── запрос к API ──────────────────────────────────────────────── */
  function friendlyError(status, text) {
    if (status === 401) return 'Ключ не принят (401). Проверь, что скопирован весь ключ и он активен.';
    if (status === 402) return 'На балансе DeepSeek закончились средства (402). Пополни счёт или используй другой ключ.';
    if (status === 429) return 'Слишком много запросов (429). Подожди минуту и повтори.';
    if (status === 403) return 'Доступ запрещён (403). Ключ без прав на эту модель?';
    if (status >= 500) return 'Сервер DeepSeek ответил ошибкой ' + status + '. Попробуй ещё раз через минуту.';
    return 'Ошибка API ' + status + (text ? ': ' + String(text).slice(0, 160) : '');
  }

  function callOnce(messages, opts) {
    opts = opts || {};
    var s = settings();
    if (!s.key) return Promise.reject(new Error('Нет API-ключа. Открой «🤖 ИИ» в верхней строке и вставь ключ DeepSeek.'));
    var url = s.base + '/chat/completions';
    if (!/^https:\/\//i.test(url)) {
      return Promise.reject(new Error('Адрес API должен начинаться с https:// — по открытому каналу ключ отправлять нельзя.'));
    }
    var bud = budgetState();
    if (bud.limit && bud.used >= bud.limit) {
      return Promise.reject(new Error('На сегодня лимит запросов исчерпан (' + bud.used + ' из ' + bud.limit +
        '). Это защита от больших счетов — увеличь лимит в 🛠 → «📊 Расход ИИ».'));
    }
    // ключей в текстах быть не должно, даже если их вставили руками
    messages = (messages || []).map(function (m) {
      return { role: (m && m.role) || 'user', content: scrub(m && m.content) };
    });
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, opts.timeout || 45000);
    var body = {
      model: s.eco ? 'deepseek-chat' : (opts.model || s.model),
      messages: messages,
      temperature: typeof opts.temperature === 'number' ? opts.temperature : 0,
      max_tokens: s.eco ? Math.min(opts.maxTokens || 800, opts.ecoCap || 1600) : (opts.maxTokens || 800),
      stream: false
    };
    // там, где ответ обязан быть JSON (новый урок, свободный вопрос) — просим у модели JSON-режим:
    // он не даёт «болтовни» вокруг объекта и реже ломает разбор
    if (opts.json) body.response_format = { type: 'json_object' };
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + s.key },
      signal: ctrl.signal,
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) throw new Error(friendlyError(r.status, t));
        var data;
        try { data = JSON.parse(t); } catch (e) { throw new Error('API вернул не JSON — возможно, неверный адрес.'); }
        var content = data && data.choices && data.choices[0] && data.choices[0].message
          ? String(data.choices[0].message.content || '') : '';
        if (!content) throw new Error('Пустой ответ от модели. Попробуй переформулировать запрос.');
        var us = data.usage || {};
        var head = '';
        for (var i = messages.length - 1; i >= 0; i--) {
          if (messages[i] && messages[i].role === 'user') { head = String(messages[i].content || '').replace(/\s+/g, ' ').slice(0, 70); break; }
        }
        var chars = 0;
        messages.forEach(function (m) { chars += String((m && m.content) || '').length; });
        budgetBump();
        usage({
          calls: 1,
          tag: opts.tag || 'misc',
          tokens: us.total_tokens || 0,
          prompt: us.prompt_tokens || 0,
          out: us.completion_tokens || 0,
          hit: us.prompt_cache_hit_tokens || 0,
          log: { at: new Date().toISOString(),
            model: s.eco ? 'deepseek-chat (эконом)' : (opts.model || s.model),
            chars: chars, tokens: us.total_tokens || 0,
            hit: us.prompt_cache_hit_tokens || 0, head: head, tag: TAG[opts.tag] || opts.tag || '' }
        });
        return content.trim();
      });
    }).catch(function (err) {
      if (err && err.name === 'AbortError') throw new Error('Превышено время ожидания (45 с). Проверь интернет и повтори.');
      if (err instanceof TypeError) throw new Error('Не удалось связаться с API: сеть или CORS. Проверь интернет и адрес API.');
      throw err;
    }).finally(function () { clearTimeout(timer); });
  }

  /** вызов модели: если она не понимает response_format — повторяем без него */
  function call(messages, opts) {
    opts = opts || {};
    return callOnce(messages, opts).catch(function (err) {
      var msg = String((err && err.message) || '');
      if (opts.json && !opts.__noJson && /response_format|json_object|400|неверн|Bad Request/i.test(msg)) {
        var o2 = {};
        Object.keys(opts).forEach(function (k) { o2[k] = opts[k]; });
        o2.json = false; o2.__noJson = true;
        return callOnce(messages, o2);
      }
      throw err;
    });
  }

  /** сначала смотрим в сохранённое, и только потом идём в сеть */
  function memoRaw(tag, keyParts, messages, opts) {
    opts = opts || {};
    tag = tag || 'misc';
    if (!opts.tag) opts.tag = tag;
    var k = tag + '|' + hash(norm(keyParts));
    var hit = cacheGet(k);
    if (hit) { bumpReuse(tag); return Promise.resolve(hit); }
    if (inflight[k]) { bumpReuse(tag); return inflight[k]; }   // такой же запрос уже летит
    var p = call(messages, opts).then(function (txt) {
      cacheSet(k, txt);
      delete inflight[k];
      return txt;
    }, function (err) { delete inflight[k]; throw err; });
    inflight[k] = p;
    return p;
  }

  /** старые ключи вида 'fam|слово' — тоже через общий вход */
  function cached(cacheKey, messages, opts) {
    var parts = String(cacheKey).split('|');
    return memoRaw(parts[0], parts.slice(1).join('|'), messages, opts);
  }

  function askJson(messages, opts) {
    opts = opts || {};
    if (!opts.fresh) {
      var tg = opts.tag || 'json';
      var k = tg + '|' + hash(norm((messages || []).map(function (m) {
        return (m && m.role) + ':' + (m && m.content);
      }).join('\n') + '|t' + (typeof opts.temperature === 'number' ? opts.temperature : 0) +
        '|m' + (opts.maxTokens || 0)));
      var hitj = cacheGet(k);
      if (hitj) { bumpReuse(tg); return Promise.resolve(parseJsonLoose(hitj)); }
      if (inflight[k]) { bumpReuse(tg); return inflight[k].then(parseJsonLoose); }
      var pj = call(messages, opts).then(function (txt) {
        cacheSet(k, txt);
        delete inflight[k];
        return txt;
      }, function (err) { delete inflight[k]; throw err; });
      inflight[k] = pj;
      return pj.then(parseJsonLoose);
    }
    return call(messages, opts).then(function (txt) {
      var raw = txt.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
      var m = raw.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
      if (m) raw = m[0];
      try { return JSON.parse(raw); } catch (e) { return { raw: txt }; }
    });
  }

  function checkKey() {
    return call([
      { role: 'system', content: 'Ты проверяешь соединение. Ответь одним словом: ok' },
      { role: 'user', content: 'ping' }
    ], { maxTokens: 10, timeout: 20000, tag: 'chk', fresh: true }).then(function (t) {
      return { ok: true, text: t };
    }).catch(function (e) {
      return { ok: false, text: e.message };
    });
  }

  /* ── защита от космических счетов: длинный текст режем ─────────── */
  var TEXT_MAX = 4000;                 // ~1000 токенов на текст ученика — дешевле и хватает
  function cut(text) {
    var t = String(text == null ? '' : text);
    if (t.length <= TEXT_MAX) return t;
    return t.slice(0, TEXT_MAX) + '\n…[текст обрезан до ' + TEXT_MAX + ' символов, чтобы не тратить токены]';
  }

  /* ── хелперы для вкладок ───────────────────────────────────────── */
  var SYS_TEACHER = 'Ты — внимательный преподаватель английского для русскоязычного ученика. ' +
    'Объясняй по-русски, коротко и по делу, без воды и без похвалы. Примеры — по-английски с переводом. ' +
    'Не выдумывай правил: если сомневаешься, скажи об этом.';

  function explainError(target, typed, context) {
    var key = 'ex|' + target + '|' + typed + '|' + (context || '');
    return cached(key, [
      { role: 'system', content: SYS_TEACHER },
      { role: 'user', content:
        'Ученик должен был написать: "' + target + '"\nОн написал: "' + typed + '"\n' +
        (context ? 'Задание: ' + context + '\n' : '') +
        'Разбери ошибку: 1) что именно не так, 2) как правильно и почему, 3) одно короткое правило или подсказка на будущее. ' +
        'Максимум 120 слов, без списков длиннее трёх пунктов.' }
    ], { maxTokens: 350, tag: 'ex' });
  }

  function reviewText(text, task, minWords) {
    var key = 'wr|' + (task || '') + '|' + hash(norm(text));
    return cached(key, [
      { role: 'system', content: SYS_TEACHER + ' Сейчас ты проверяешь письменную работу.' },
      { role: 'user', content:
        'Задание: ' + (task || 'написать текст') + '\nМинимум слов: ' + (minWords || 0) + '\n\nТекст ученика:\n"""\n' + cut(text) + '\n"""\n\n' +
        'Дай разбор в таком порядке и коротко:\n' +
        '1) Оценка одной строкой (получилось ли задание).\n' +
        '2) Ошибки: не больше 6 самых важных, формат «было → стало — почему» (по-русски).\n' +
        '3) Что улучшить в содержании и связках (2 пункта).\n' +
        '4) Исправленный вариант текста целиком (по-английски, сохрани стиль и длину).' }
    ], { maxTokens: 1200, tag: 'wr' });
  }

  function wordExamples(word, ru, hint) {
    var key = 'w|' + word + '|' + (ru || '');
    return cached(key, [
      { role: 'system', content: SYS_TEACHER },
      { role: 'user', content:
        'Слово: "' + word + '"' + (ru ? ' (перевод: ' + ru + ')' : '') + (hint ? ' — ' + hint : '') + '\n' +
        'Дай: 3 коротких живых примера с этим словом (английский + перевод), 1 типичную ошибку русскоязычных с ним и 1 синоним. ' +
        'Максимум 110 слов.' }
    ], { maxTokens: 350, tag: 'w' });
  }

  function constructionHelp(pat, mean, ex, ru) {
    var key = 'cs|' + pat + '|' + mean;
    return cached(key, [
      { role: 'system', content: SYS_TEACHER },
      { role: 'user', content:
        'Конструкция: «' + pat + '» (значение: ' + mean + '). Пример: "' + ex + '"' + (ru ? ' — ' + ru : '') + '.\n' +
        'Объясни по-русски: 1) как она устроена и в каком порядке идут части, 2) два своих примера с переводом ' +
        '(разные ситуации), 3) когда так говорят и с чем её часто путают. Максимум 130 слов.' }
    ], { maxTokens: 420, tag: 'cons' });
  }

  function dialogHint(scene, saidEn, saidRu, needRu) {
    var key = 'dl|' + (saidEn || '') + '|' + (needRu || '');
    return cached(key, [
      { role: 'system', content: SYS_TEACHER },
      { role: 'user', content:
        'Сцена: ' + (scene || 'бытовой разговор') + '.\n' +
        (saidEn ? 'Собеседник сказал: "' + saidEn + '"' + (saidRu ? ' (' + saidRu + ')' : '') + '\n' : '') +
        'Ученику нужно ответить по смыслу: «' + needRu + '».\n' +
        'Дай 2–3 естественных варианта ответа по-английски (A2–B1) с переводом, отметь, какой самый живой, ' +
        'и одну фразу-предупреждение, чего в этой ситуации не говорят. Максимум 120 слов.' }
    ], { maxTokens: 400, tag: 'dl' });
  }

  // ── полный разбор произвольного текста (вкладка «🤖 ИИ-разбор») ──
  // Возвращает { data, cached }, где data — разобранный JSON или { raw }.
  function parseJsonLoose(txt) {
    var raw = String(txt || '').replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    var m = raw.match(/\{[\s\S]*\}/);
    if (m) raw = m[0];
    try { return JSON.parse(raw); } catch (e) { return { raw: String(txt || '') }; }
  }

  function analyzeText(text) {
    var clean = String(text || '').replace(/\s+/g, ' ').trim();
    var key = 'an|' + hash(norm(clean));
    var hit = cacheGet(key);
    if (hit) { bumpReuse('an'); return Promise.resolve({ data: parseJsonLoose(hit), cached: true }); }
    var prompt = 'Текст ученика:\n"""\n' + String(text || '').trim() + '\n"""\n\n' +
      'Разбери этот текст по полочкам и ответь ТОЛЬКО валидным JSON без пояснений и без markdown:\n' +
      '{"summary":"1–2 предложения по-русски: о чём текст и главная проблема",' +
      '"level":"A1|A2|B1|B2|C1 — примерный уровень",' +
      '"tenses":[{"phrase":"фраза из текста","form":"время или форма (Present Simple, Past Simple, to be, -ing-форма…)","why":"почему здесь именно это время, коротко"}],' +
      '"constructions":[{"phrase":"фраза из текста","name":"конструкция (there is, used to, going to, have to…)","note":"что она делает и как строится"}],' +
      '"particles":[{"word":"артикль/предлог/частица/союз из текста","role":"артикль|предлог|частица|союз|вспомогательный глагол","note":"зачем он здесь нужен и что будет без него"}],' +
      '"mistakes":[{"was":"как в тексте","should":"как правильно","why":"почему так, по-русски, 1 фраза","type":"время|порядок слов|артикль|предлог|лексика|орфография"}],' +
      '"fixed":"весь текст исправленным вариантом, естественный английский, тот же смысл",' +
      '"fixed_ru":"перевод исправленного варианта по-русски",' +
      '"tips":["2–4 коротких правила или фразы-заготовки, чтобы не повторять ошибку"]}\n' +
      'Требования: времена, конструкции и частицы — только те, что реально есть в тексте (2–6 пунктов в каждом ' +
      'разделе, если их нет — пустой массив); ошибки — все реальные (если ошибок нет — пустой массив); ' +
      'никакой похвалы и воды; объяснения по-русски, примеры по-английски.';
    return call([
      { role: 'system', content: SYS_TEACHER + ' Сейчас ты разбираешь текст ученика по полочкам и отвечаешь строго в JSON.' },
      { role: 'user', content: prompt }
    ], { maxTokens: 1500, temperature: 0, tag: 'an' }).then(function (txt) {
      cacheSet(key, txt);
      return { data: parseJsonLoose(txt), cached: false };
    });
  }

  // ── ИИ-собеседник (вкладка «🗣 ИИ-собеседник») ─────────────────
  function talkStart(scene, level) {
    return askJson([
      { role: 'system', content: SYS_TEACHER + ' Сейчас ты играешь роль в диалоге и отвечаешь строго в JSON.' },
      { role: 'user', content:
        'Сцена: ' + scene + '. Ты начинаешь разговор в этой роли. Ученик — уровень ' + (level || 'A2') + '.\n' +
        'Ответь ТОЛЬКО JSON: {"en":"первая реплика по-английски, 1–2 коротких предложения, с вопросом ученику",' +
        '"ru":"перевод реплики по-русски","task":"что ученику нужно сделать в ответ, по-русски, до 10 слов"}' }
    ], { maxTokens: 300, temperature: 0.7, tag: 'talk' });
  }

  function talkReply(history, userText, scene, level) {
    var tail = (history || []).slice(-8).map(function (m) {
      return (m.who === 'me' ? 'УЧЕНИК: ' : 'ТЫ: ') + String(m.en || '').slice(0, 180);
    }).join('\n');
    return askJson([
      { role: 'system', content: SYS_TEACHER + ' Сейчас ты ведёшь живой диалог и отвечаешь строго в JSON.' },
      { role: 'user', content:
        'Сцена: ' + scene + '. Ученик — уровень ' + (level || 'A2') + '.\nДиалог до сих пор:\n' + tail + '\n\n' +
        'Новая реплика ученика: "' + userText + '"\n\n' +
        'Ответь ТОЛЬКО JSON: {"reply_en":"твой ответ в роли собеседника, 1–2 предложения, естественно и с вопросом дальше",' +
        '"reply_ru":"перевод","fix":{"was":"как сказал ученик","should":"как правильно","why":"почему, по-русски, 1 фраза"},"tip":"подсказка на будущее или пустая строка"}\n' +
        'Правила: fix — только если в реплике ученика есть настоящая ошибка (грамматика, порядок слов, не то слово); ' +
        'если всё нормально — "fix":null. Не хвали. Не выходи из роли.' }
    ], { maxTokens: 500, temperature: 0.7, tag: 'talk' });
  }

  function talkReview(history, scene) {
    var all = (history || []).map(function (m) {
      return (m.who === 'me' ? 'УЧЕНИК: ' : 'СОБЕСЕДНИК: ') + String(m.en || '').slice(0, 200);
    }).join('\n');
    if (all.length > 6000) all = all.slice(-6000);   // не отправляем километровый диалог
    return askJson([
      { role: 'system', content: SYS_TEACHER + ' Сейчас ты разбираешь диалог ученика и отвечаешь строго в JSON.' },
      { role: 'user', content:
        'Сцена: ' + scene + '.\nДиалог:\n' + all + '\n\n' +
        'Ответь ТОЛЬКО JSON: {"level":"A1|A2|B1|B2 — как говорил ученик",' +
        '"summary":"1–2 предложения: как прошёл разговор",' +
        '"mistakes":[{"was":"фраза ученика","should":"как правильно","why":"почему","type":"время|порядок слов|артикль|предлог|лексика"}],' +
        '"useful":[{"en":"фраза из диалога, которая пригодится","ru":"перевод"}],' +
        '"advice":["1–3 коротких совета, что тренировать"]}\n' +
        'Ошибки — только реальные из реплик ученика; если их нет — пустой массив.' }
    ], { maxTokens: 700, temperature: 0, tag: 'talk' });
  }

  // ── упражнения из своего текста (вкладка «🤖 ИИ-разбор») ────────
  function textExercises(text) {
    var clean = String(text || '').replace(/\s+/g, ' ').trim();
    var key = 'tx|' + hash(norm(clean));
    var hit = cacheGet(key);
    if (hit) { bumpReuse('tx'); return Promise.resolve({ data: parseJsonLoose(hit), cached: true }); }
    return call([
      { role: 'system', content: SYS_TEACHER + ' Сейчас ты делаешь упражнения из текста ученика и отвечаешь строго в JSON.' },
      { role: 'user', content:
        'Текст: "' + String(text || '').trim() + '"\n\n' +
        'Сделай по этому тексту упражнения и ответь ТОЛЬКО JSON без markdown:\n' +
        '{"cloze":[{"sentence":"предложение из текста с ___ вместо одного слова","answer":"пропущенное слово","hint":"подсказка по-русски"}],' +
        '"questions":[{"q":"вопрос по тексту по-английски","options":["вариант 1","вариант 2","вариант 3","вариант 4"],"correct":0,"why":"почему этот ответ, по-русски"}],' +
        '"words":[{"en":"полезное слово или выражение из текста","ru":"перевод"}]}\n' +
        'Требования: 5 пропусков (ответ — одно слово), 4 вопроса (correct — индекс 0–3), 5 слов. ' +
        'Использовать только то, что реально есть в тексте. По-английски — примеры, по-русски — объяснения.' }
    ], { maxTokens: 1200, temperature: 0, tag: 'tx' }).then(function (txt) {
      cacheSet(key, txt);
      return { data: parseJsonLoose(txt), cached: false };
    });
  }

  // ── словообразование: семьи слов, синонимы, суффиксы, лаборатория ──
  function familyMap(base, ru, forms) {
    return cached('fam|' + base, [
      { role: 'system', content: SYS_TEACHER },
      { role: 'user', content:
        'Английское слово «' + base + '» (' + (ru || '') + '), в базе такие родственные формы: ' + (forms || '—') + '.\n' +
        'Объясни по-русски, до 160 слов:\n' +
        '1) из чего собирается семья — какие приставки/суффиксы и что именно они добавляют (часть речи + смысл);\n' +
        '2) как по приставке угадать смысл незнакомого слова с этим корнем (2–3 правила);\n' +
        '3) два слова с этим же корнем, которых нет в списке, с переводом;\n' +
        '4) одна ловушка или исключение. Держи короткие строки, без воды.' }
    ], { maxTokens: 520 });
  }

  function synonymNuance(base, ru, items) {
    return cached('syn|' + base + '|' + (items || ''), [
      { role: 'system', content: SYS_TEACHER },
      { role: 'user', content:
        'Русское «' + ru + '» — это английские ' + (items || base) + ' (ядро: ' + base + ').\n' +
        'Разбери разницу по-русски, до 170 слов:\n' +
        '1) по каждому слову одной строкой: оттенок смысла, сила (слабее/сильнее), когда так говорят + очень короткий пример;\n' +
        '2) какое слово выбрать в нейтральной речи и какое — в письме;\n' +
        '3) одна типичная ошибка русскоязычного с этой группой. Без похвалы и воды.' }
    ], { maxTokens: 520 });
  }

  function affixDeep(badge, title, ru, pairs) {
    return cached('aff|' + badge + '|' + title, [
      { role: 'system', content: SYS_TEACHER },
      { role: 'user', content:
        'Аффикс «' + badge + '» (' + title + ', значение: ' + ru + '). Примеры из базы: ' + (pairs || '—') + '.\n' +
        'Объясни по-русски, до 150 слов:\n' +
        '1) что делает аффикс и какая часть речи получается;\n' +
        '2) правило написания/присоединения (удвоение, выпадение e, y→i) с 2 примерами;\n' +
        '3) когда этот аффикс НЕ используют — что берут вместо него;\n' +
        '4) три своих примера с переводом.' }
    ], { maxTokens: 520 });
  }

  // лаборатория слова: проверка слова, которое собрал пользователь
  function wordLabCheck(word, base, prefix, suffix) {
    return askJson([
      { role: 'system', content: SYS_TEACHER + ' Сейчас ты проверяешь слово, собранное учеником, и отвечаешь строго в JSON.' },
      { role: 'user', content:
        'Ученик собрал слово: «' + word + '» (основа: ' + (base || '—') + ', приставка: ' + (prefix || 'нет') +
        ', суффикс: ' + (suffix || 'нет') + ').\n' +
        'Ответь ТОЛЬКО JSON: {"real":true|false — существует ли такое английское слово,' +
        '"correct":"как пишется правильно (если ученик ошибся в написании, иначе то же слово)",' +
        '"pos":"часть речи",' +
        '"meaning":"значение по-русски",' +
        '"example":"короткий пример по-английски с переводом через —",' +
        '"why":"почему так: что сделала приставка/суффикс, 1–2 фразы по-русски",' +
        '"close":[{"word":"похожее реальное слово","ru":"перевод"}] — до 3 штук, если слово не существует или есть лучший вариант;' +
        '"note":"подсказка на будущее, до 12 слов"}'
      }
    ], { maxTokens: 600, temperature: 0, tag: 'lab' });
  }

  /* ── своя карточка в шпаргалки: ИИ собирает её в форме встроенной ── */
  var MY_CARD_SPEC = {
    families: '{"base":"корень/база","emoji":"один эмодзи","ru":"перевод базы по-русски",' +
      '"forms":[{"word":"слово семьи","affix":"приставка/суффикс или «корень»","ru":"перевод","emoji":"эмодзи"}] — 5–7 штук,' +
      '"examples":[{"en":"пример по-английски","ru":"перевод"}] — 2 штуки}',
    suffix: '{"badge":"-tion","emoji":"эмодзи","title":"глагол → существительное",' +
      '"ru":"что делает суффикс по-русски","pairs":[{"from":"слово","to":"слово с суффиксом","ru":"перевод"}] — 5–7 штук}',
    synonyms: '{"base":"ядро группы","emoji":"эмодзи","ru":"перевод ядра",' +
      '"items":[{"w":"синоним","ru":"оттенок по-русски","ex":"пример по-английски"}] — 4–5 штук}',
    false: '{"w":"английское слово","ru":"что оно значит на самом деле","note":"чего русский ждёт и почему" ,' +
      '"emoji":"эмодзи","ex":"пример по-английски","exru":"перевод примера"}',
    traps: '{"wrong":"как говорят по-русски по-английски","right":"как правильно","ru":"что хотели сказать",' +
      '"why":"почему так — 1 фраза по-русски","emoji":"эмодзи"}',
    linkers: '{"en":"связка","ru":"перевод","note":"когда её берут","ex":"пример по-английски","exru":"перевод примера",' +
      '"emoji":"эмодзи","fn":"группа: добавить мысль / контраст / причина / пример"}',
    adjprep: '{"adj":"прилагательное с предлогом","prep":"предлог","ru":"перевод","ex":"пример по-английски",' +
      '"exru":"перевод примера","emoji":"эмодзи"}',
    core: '{"en":"слово или короткая фраза","ru":"перевод по-русски, до 4 слов"}',
    topics: '{"title":"название темы","emoji":"эмодзи","items":[{"en":"слово","ru":"перевод"}] — 8–12 слов темы}',
    aux: '{"aux":"вспомогательный глагол","emoji":"эмодзи","who":"кто так говорит: I / he / they",' +
      '"whoRu":"по-русски, с кем согласуется","sense":"когда нужен этот глагол, 1 фраза",' +
      '"rules":["правило или форма"] — 2–3 штуки,"examples":[{"h":"предложение с этим глаголом",' +
      '"hl":"сам вспомогательный глагол в этом предложении","ru":"перевод"}] — 2 штуки}',
    hubs: '{"title_en":"ядро, например get","emoji":"эмодзи","items":[{"w":"сочетание с ядром",' +
      '"ru":"перевод","ex":"пример по-английски"}] — 5–6 сочетаний}',
    phrasal: '{"verb":"базовый глагол","ipa":"транскрипция базового глагола","ru":"перевод глагола",' +
      '"emoji":"эмодзи","items":[{"pv":"фразовый глагол целиком","ru":"перевод",' +
      '"ex":"пример по-английски","exru":"перевод примера"}] — 5–6 штук}',
    life: '{"title":"короткое название лайфхака","tag":"Произношение / Грамматика / Учёба / Письмо",' +
      '"emoji":"эмодзи","text":"правило-лайфхак по-русски, 2–3 фразы","ex":"пример по-английски"}',
    affixes: '{"kind":"prefix|suffix|root — приставка, суффикс или латинский корень",' +
      '"affix":"как пишется: re- (приставка, дефис справа), -ness (суффикс, дефис слева), -port- (корень, оба дефиса)",' +
      '"emoji":"один эмодзи","meaning":"что это значит по-русски, коротко",' +
      '"note":"подсказка: как с этим образуются слова, когда так НЕ говорят, или яркая ассоциация — 1 фраза",' +
      '"words":[{"word":"слово с этим аффиксом или корнем","trans":"перевод слова",' +
      '"ex":"пример по-английски"}] — 5–6 штук}',
    phrases: '{"en":"фраза целиком по-английски, как её говорят носители","ru":"перевод по-русски",' +
      '"note":"когда так говорят, 1 фраза","ex":"пример по-английски с этой фразой",' +
      '"exru":"перевод примера","emoji":"один эмодзи"}',
    grammar: '{"title":"название грамматического правила","formula":"формула: S + will + V1 (коротко)","ru":"когда используем, по-русски 1 фраза","ex":"пример по-английски","exru":"перевод примера","note":"мини-подсказка: отрицание, вопрос или частая ошибка","emoji":"один эмодзи"}'
  };

  function customCard(section, word, hint) {
    var spec = MY_CARD_SPEC[section];
    if (!spec) return Promise.reject(new Error('Этот раздел пока не умеет свои карточки.'));
    return askJson([
      { role: 'system', content: SYS_TEACHER + ' Сейчас ты делаешь карточку для шпаргалок и отвечаешь строго в JSON.' },
      { role: 'user', content:
        'Раздел шпаргалок: «' + section + '». Материал: «' + word + '»' + (hint ? ' (' + hint + ')' : '') + '.\n' +
        'Сделай одну карточку, как будто она уже была в приложении. Ответь ТОЛЬКО JSON: ' + spec + '\n' +
        'Только реальный английский: никаких выдуманных слов и форм. Всё по-русски, коротко, без воды.' }
    ], { maxTokens: 900, temperature: 0, tag: 'card' });
  }

  /* ── письмо и эссе: глубокий разбор и анализ ───────────────────── */
  function reviewWriting(text, ctx) {
    ctx = ctx || {};
    return askJson([
      { role: 'system', content: SYS_TEACHER + ' Сейчас ты проверяешь письменную работу ученика и отвечаешь строго в JSON.' },
      { role: 'user', content:
        'Работа: ' + (ctx.kind || 'письмо') + '. Задание: ' + (ctx.task || 'свободная тема — оценить как связный текст') + '.\n' +
        'Минимум слов: ' + (ctx.minWords || 0) + '.\n\nТекст ученика:\n"""\n' + cut(text) + '\n"""\n\n' +
        'Отвечай ТОЛЬКО JSON: {"score":"7/10","level":"A2|B1|B2|C1 — уровень текста",' +
        '"verdict":"получилось ли задание, 1–2 фразы по-русски",' +
        '"errors":[{"was":"как написано","should":"как правильно","why":"почему, по-русски"}] — до 8 самых важных,' +
        '"fixed":"исправленный текст целиком по-английски, тот же стиль и объём",' +
        '"fixed_ru":"перевод исправленного текста по-русски",' +
        '"structure":["что в структуре хорошо или чего не хватает"] — 2–3 пункта,' +
        '"stronger":[{"was":"слабая фраза ученика","better":"как сказать сильнее"}] — 2–3 пары,' +
        '"phrases":["полезная фраза для такого письма или эссе"] — 3 штуки,' +
        '"next":"что сделать в следующий раз, 1 фраза"}'
      }
    ], { maxTokens: 1600, temperature: 0, tag: 'wr' });
  }

  function analyzeWriting(text, ctx) {
    ctx = ctx || {};
    return askJson([
      { role: 'system', content: SYS_TEACHER + ' Сейчас ты анализируешь текст ученика как экзаменатор и отвечаешь строго в JSON.' },
      { role: 'user', content:
        'Тип работы: ' + (ctx.kind || 'свободный текст') + '.\n\nТекст:\n"""\n' + cut(text) + '\n"""\n\n' +
        'Отвечай ТОЛЬКО JSON: {"level":"уровень CEFR с обоснованием в 1 фразе",' +
        '"tone":"тон текста: нейтральный / дружеский / формальный — и уместен ли он",' +
        '"structure":["как устроен текст: вступление, абзацы, вывод — по пункту"] — 3–4 пункта,' +
        '"cohesion":"как связаны мысли: какие связки есть, каких не хватает — 1–2 фразы",' +
        '"vocabulary":"лексика: что уже сильно, какие слова повторяются и чем заменить — 1–2 фразы",' +
        '"grammar":"грамматика: что стабильно, а что плывёт — 1–2 фразы",' +
        '"length":"объём: слов, предложений, средняя длина фразы, вывод",' +
        '"strengths":["2–3 сильные стороны"],' +
        '"gaps":["2–3 слабые места"],' +
        '"plan":["что добавить или убрать по шагам"] — 3 пункта,' +
        '"next":"одно упражнение на неделю"}'
      }
    ], { maxTokens: 1200, temperature: 0, tag: 'wr' });
  }

  /* ── переводчик: перевод, транскрипция, разбор, примеры ─────────── */
  function translate(text, dir) {
    var toRu = dir !== 'ru-en';
    return askJson([
      { role: 'system', content: SYS_TEACHER + ' Сейчас ты переводчик и разборщик и отвечаешь строго в JSON.' },
      { role: 'user', content:
        'Запрос: «' + cut(text) + '». Направление: ' + (toRu ? 'английский → русский' : 'русский → английский') + '.\n' +
        'Ответь ТОЛЬКО JSON: {"src":"как правильно пишется исходное",' +
        '"en":"английский вариант (слово или фраза)","ru":"перевод по-русски",' +
        '"ipa":"транскрипция английского в квадратных скобках",' +
        '"pos":"часть речи / тип фразы",' +
        '"kind":"word|phrase|sentence",' +
        '"meaning":"подробный разбор по-русски, 2–3 предложения: точный смысл и оттенок",' +
        '"usage":"когда так говорят и когда не говорят, 1–2 предложения по-русски",' +
        '"forms":"формы: прошедшее, -ing, множественное или «—»",' +
        '"collocations":["устойчивое сочетание с переводом"] — 3–4 штуки,' +
        '"synonyms":["синоним — оттенок"] — 2–3 штуки,' +
        '"examples":[{"en":"живой пример","ru":"перевод"}] — 3 штуки,' +
        '"trap":"типичная ошибка русскоязычного с этим словом, 1 предложение"}'
      }
    ], { maxTokens: 1100, temperature: 0, tag: 'tr' });
  }

  // карточка нового слова для повторения: перевод, транскрипция, пример, родня
  function wordCard(word, ru) {
    return askJson([
      { role: 'system', content: SYS_TEACHER + ' Сейчас ты делаешь карточку слова для повторения и отвечаешь строго в JSON.' },
      { role: 'user', content:
        'Слово или фраза: «' + word + '»' + (ru ? ' (мой перевод: ' + ru + ')' : '') + '.\n' +
        'Ответь ТОЛЬКО JSON: {"en":"как правильно пишется","ru":"перевод по-русски, до 4 слов",' +
        '"pos":"часть речи","ipa":"транскрипция в квадратных скобках",' +
        '"example":"короткий живой пример по-английски","example_ru":"перевод примера",' +
        '"note":"одна подсказка: предлог, форма или ловушка, до 12 слов",' +
        '"family":[{"word":"родственное слово","ru":"перевод"}] — до 3 штук}' }
    ], { maxTokens: 420, temperature: 0, tag: 'wc' });
  }

  // сразу несколько слов одной карточкой: один запрос вместо пяти
  function wordCards(words, ru) {
    var list = (words || []).map(function (w) { return String(w == null ? '' : w).trim(); }).filter(Boolean);
    if (!list.length) return Promise.resolve([]);
    if (list.length === 1) {
      return wordCard(list[0], ru).then(function (d) { return [d && d.data ? d.data : d]; });
    }
    return memoRaw('wc', 'batch|' + list.join('|') + '|' + (ru || ''), [
      { role: 'system', content: SYS_TEACHER + ' Сейчас ты делаешь карточки слов для повторения и отвечаешь строго в JSON.' },
      { role: 'user', content:
        'Слова: ' + list.join(', ') + (ru ? ' (мой перевод первого: ' + ru + ')' : '') + '.\n' +
        'Сделай карточку для каждого слова и ответь ТОЛЬКО JSON-массивом, по одному объекту на слово, в том же порядке:\n' +
        '[{"en":"как правильно пишется","ru":"перевод по-русски, до 4 слов","pos":"часть речи",' +
        '"ipa":"транскрипция в квадратных скобках","example":"короткий живой пример по-английски",' +
        '"example_ru":"перевод примера","note":"одна подсказка, до 12 слов",' +
        '"family":[{"word":"родственное слово","ru":"перевод"}] — до 3 штук}]\n' +
        'Кроме массива — ничего.' }
    ], { maxTokens: Math.min(2600, 260 + 240 * list.length), temperature: 0, tag: 'wc' }).then(function (txt) {
      var t = String(txt || '').replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
      var arr = null;
      try { arr = JSON.parse(t); } catch (e) {
        var m = t.match(/\[[\s\S]*\]/);
        if (m) { try { arr = JSON.parse(m[0]); } catch (e2) { arr = null; } }
      }
      if (!Array.isArray(arr)) throw new Error('ИИ ответил не списком — попробую по одному слову.');
      return arr;
    });
  }

  // все превращения слова: корень → существительное / прилагательное / глагол / наречие
  function wordTransforms(word) {
    return askJson([
      { role: 'system', content: SYS_TEACHER + ' Сейчас ты показываешь превращения слова и отвечаешь строго в JSON.' },
      { role: 'user', content:
        'Слово: «' + word + '».\n' +
        'Ответь ТОЛЬКО JSON: {"root":"корень или база","pos":"часть речи исходного слова",' +
        '"meaning":"значение по-русски",' +
        '"family":[{"word":"родственное слово","pos":"сущ|прил|глаг|нареч","ru":"перевод","affix":"приставка/суффикс, который это сделал"}] — 5–8 самых полезных,' +
        '"rule":"как работает эта цепочка: что прибавляется, чтобы получить существительное, прилагательное, глагол, наречие — 1–2 фразы по-русски",' +
        '"trap":"одна ловушка или исключение"}'
      }
    ], { maxTokens: 700, temperature: 0, tag: 'tf' });
  }

  // ── 👨‍🏫 Учитель ИИ: урок по схеме (суть → таблица → примеры → диктант →
  //    микрофон → проверка → лайфхак) и ответы на вопросы таблицей ──────
  var TEACHER_SYS = SYS_TEACHER + ' Сейчас ты ведёшь урок как методист: объясняешь от простого к сложному, ' +
    'любую структуру показываешь таблицей, каждое правило сразу применяешь. Отвечаешь строго в JSON.';

  function lesson(topicId, title, level, focus) {
    return cached('lsn|' + topicId + '|' + level, [
      { role: 'system', content: TEACHER_SYS },
      { role: 'user', content:
        'Сделай урок по теме «' + title + '» для русскоязычного ученика. Уровень: ' + level + '. ' +
        (focus ? 'Особый упор: ' + focus + '. ' : '') +
        '\nОтветь ТОЛЬКО JSON без markdown-обёрток:\n' +
        '{"title":"' + title + '","level":"A1|A2|B1","goal":"одна фраза: что ученик будет уметь после урока",' +
        '"steps":[' +
        '{"kind":"idea","title":"Суть за минуту","body":"3–4 коротких абзаца по-русски, максимально просто, можно с одной таблицей-markdown"},' +
        '{"kind":"table","title":"Таблица","body":"markdown-таблица: шапка + 3–5 строк (форма/когда/пример)"},' +
        '{"kind":"examples","title":"Примеры","items":[{"en":"пример","ru":"перевод","note":"что за форма"}]},' +
        '{"kind":"dictation","title":"Диктант","items":["фраза 1","фраза 2","фраза 3"]},' +
        '{"kind":"speak","title":"Скажи вслух","items":[{"en":"фраза","ru":"перевод","tip":"на что смотреть в произношении"}]},' +
        '{"kind":"quiz","title":"Проверка","items":[{"q":"вопрос","options":["a","b","c","d"],"correct":0,"why":"почему"}]},' +
        '{"kind":"lifehack","title":"Лайфхак","body":"мнемоника или правило, которое экономит месяцы"}],' +
        '"homework":["2 задания на дом, коротко"],' +
        '"cheats":"какая секция шпаргалок подходит: core|aux|phrasal|families|suffix|synonyms|traps|linkers|adjprep"}\n' +
        'Требования: idea/table/lifehack — по-русски и коротко; examples 4 штуки; dictation 3 фразы уровня ' + level + '; ' +
        'speak 2 фразы; quiz 4 вопроса, correct — индекс 0–3; таблицы — только markdown-таблицы с |. ' +
        'Никакой воды и похвалы.' }
    ], { maxTokens: 2300, temperature: 0, tag: 'ls' }).then(function (txt) {
      return parseJsonLoose(txt);
    });
  }

  function lessonAsk(question, context) {
    return askJson([
      { role: 'system', content: TEACHER_SYS },
      { role: 'user', content:
        'Ученик на уроке' + (context ? ' (тема: ' + context + ')' : '') + ' спрашивает: «' + question + '»\n' +
        'Ответь ТОЛЬКО JSON: {"short":"ответ в 1–2 фразах по-русски, понятно",' +
        '"table":{"head":["левая колонка","правая колонка"],"rows":[["…","…"]]} — таблица 2–3 колонки и 2–5 строк, если это уместно (иначе пустые массивы),' +
        '"example":"один пример по-английски с переводом через —",' +
        '"tip":"короткая подсказка-мнемоника или правило, до 15 слов",' +
        '"words":[{"en":"слово или короткая фраза из ответа","ru":"перевод"} ВСЕГО 2–4]}\n' +
        'Кратко, структурно, без похвалы. Если вопрос не про английский — мягко верни к теме.' }
    ], { maxTokens: 700, temperature: 0, tag: 'ls' });
  }

  /* ── ✏️ НОВЫЙ УРОК ПО ЛЮБОЙ ТЕМЕ (схема «Лесенки») ──────────────── */
  // Один запрос, компактный JSON ровно в той схеме, что рисует вкладка учителя,
  // поэтому сгенерированный урок проходит все 5 ступенек: разбор → микрофон → диктант → практика → итог.
  var LADDER_SCHEMA =
    '{"title":"…","emoji":"🎯","level":"A1|A2|B1","mins":10,"tag":"2–3 слова",' +
    '"goal":"что ученик будет уметь",' +
    '"anchor":"🪝 <b>Якорь:</b> образ-мнемоника в 1 фразе",' +
    '"blocks":[{"h":"Шаг 1. …","p":"до 200 символов, главное в <b>…</b>"},ВСЕГО 3]' +
    '"table":{"cap":"…","head":["",""],"rows":[["",""],ВСЕГО 4]}' +
    '"rules":["ВСЕГО 3 правила, главное в <b>…</b>"],' +
    '"traps":["ВСЕГО 2 ловушки"],' +
    '"words":[{"en":"word","ru":"перевод","pre":"приставка или пусто","suf":"суффикс или пусто"} ВСЕГО 5],' +
    '"speak":[{"en":"фраза","ru":"перевод"} ВСЕГО 3],' +
    '"dictation":["ВСЕГО 4 коротких фразы"],' +
    '"drills":[ВСЕГО 4: {"k":"choose","q":"… ___ …","opts":["a","b","c"],"a":1,"why":"кратко"},' +
    '{"k":"fill","q":"… ___ …","a":"ответ","why":"кратко"},' +
    '{"k":"ruen","ru":"русская фраза","a":"English answer","why":"кратко"}]}';

  var LADDER_SIMPLE =
    '{"title":"…","level":"A1|A2|B1","blocks":[{"h":"Шаг 1. …","p":"до 180 символов"},ВСЕГО 3],' +
    '"table":{"cap":"…","head":["",""],"rows":[["",""],ВСЕГО 3]},' +
    '"words":[{"en":"word","ru":"перевод"} ВСЕГО 4],' +
    '"drills":[ВСЕГО 3: {"k":"fill","q":"… ___ …","a":"ответ","why":"кратко"}]}';

  function genLadder(topic, simple) {
    var t = String(topic || '').trim().slice(0, 120);
    var schema = simple ? LADDER_SIMPLE : LADDER_SCHEMA;
    var tail = simple
      ? 'Это сокращённый урок: только объяснение, таблица, 4 слова и 3 задания. Отвечай ТОЛЬКО JSON.'
      : 'Требования: объяснения по-русски, примеры по-английски с переводом через «—»; ' +
        'в полях pre/suf — реальные приставка и суффикс слова (или пустая строка); ' +
        'разрешены только теги <b> и <br>; никакой воды, похвалы и длинных переводов; ' +
        'держи каждое значение коротким, чтобы JSON целиком уложился в ответ.';
    return askJson([
      { role: 'system', content: TEACHER_SYS },
      { role: 'user', content:
        'Собери урок по теме «' + t + '» для русскоязычного ученика. Отвечай ТОЛЬКО JSON без markdown:\n' + schema + '\n' + tail }
    ], { maxTokens: simple ? 900 : 2000, ecoCap: simple ? 1200 : 2400, temperature: 0.3, tag: 'gen', json: true });
  }

  /* ── 💬 СВОБОДНОЕ ОБЩЕНИЕ: любой вопрос по грамматике ───────────── */
  // Дешёвый короткий ответ: правило + 2 примера + ловушка + мнемоника (~90 слов).
  function freeAsk(question, lastPair) {
    var msgs = [{ role: 'system', content: SYS_TEACHER + ' Отвечай кратко и структурно, строго в JSON.' }];
    if (lastPair && lastPair.q) {
      msgs.push({ role: 'user', content: String(lastPair.q).slice(0, 200) });
      msgs.push({ role: 'assistant', content: String(lastPair.a || '').slice(0, 300) });
    }
    msgs.push({ role: 'user', content:
      'Вопрос: «' + String(question || '').slice(0, 220) + '»\n' +
      'Ответь ТОЛЬКО JSON: {"rule":"правило в 1–2 фразах по-русски",' +
      '"table":{"head":["",""],"rows":[["",""]]} — если уместно, иначе пустые массивы,' +
      '"examples":["English — перевод","English — перевод"],' +
      '"words":[{"en":"ключевое слово из темы","ru":"перевод"} — ровно 3],' +
      '"trap":"одна типичная ошибка русскоязычного",' +
      '"tip":"мнемоника до 12 слов"}\n' +
      'Всего до 90 слов. Если вопрос не про английский — коротко верни к теме.' });
    return askJson(msgs, { maxTokens: 640, ecoCap: 900, temperature: 0.2, tag: 'fr', json: true });
  }

  /* ── 🧩 разбор устойчивого выражения ───────────────────────────── */
  function idiomBreakdown(it) {
    var en = (it && it.en) || '';
    var ru = (it && it.ru) || '';
    var lit = (it && it.literal) || '';
    var key = 'idm|' + en + '|' + ru;
    return cached(key, [
      { role: 'system', content: TEACHER_SYS },
      { role: 'user', content:
        'Английское выражение: «' + en + '». Живой перевод: «' + ru + '». Дословно: «' + lit + '».\n' +
        'Разбери его для русскоязычного ученика СТРУКТУРНО, только markdown, без воды:\n' +
        '1) одна строка: почему дословный перевод не работает;\n' +
        '2) таблица ровно в таком виде: || Часть | Что значит | Зачем она тут || на 2–4 строки по кускам оборота;\n' +
        '3) строка «**Когда так говорят:**» — ситуация, тон (дружеский/деловой), формально или нет;\n' +
        '4) «**Примеры:**» — 3 строки формата `English — русский перевод`, короткие и из жизни;\n' +
        '5) «**Похожее:**» — 2 близких оборота (английских или русских) с переводом;\n' +
        '6) «**Лайфхак:**» — одна мнемоника, до 15 слов, чтобы запомнить образ.\n' +
        'Всего до 180 слов, по-русски (примеры — по-английски с переводом).' }
    ], { maxTokens: 700, temperature: 0, tag: 'id' });
  }

  function storyTasks(text) {
    var key = 'st|' + text.length + '|' + text.slice(0, 120);
    return cached(key, [
      { role: 'system', content: SYS_TEACHER },
      { role: 'user', content:
        'Текст: """\n' + cut(text) + '\n"""\n\n' +
        'Сделай три вещи, коротко и по-русски: 1) пересказ в 2 предложениях по-английски (уровень A2), ' +
        '2) три вопроса по тексту по-английски с переводом, 3) два полезных слова или выражения из текста с переводом.' }
    ], { maxTokens: 600, tag: 'st' });
  }

  /* ── панель «🤖 ИИ» ───────────────────────────────────────────── */
  function statusLine() {
    var s = settings(), u = usage();
    if (!s.key) return '🔑 Ключ не задан — ИИ-кнопки спрячутся, остальное приложение работает как обычно.';
    return '🔑 Ключ сохранён в этом браузере (' + mask(s.key) + ') · модель ' + s.model +
      ' · запросов: ' + u.calls + (u.tokens ? ' · токенов: ' + u.tokens : '');
  }

  function panelHtml() {
    var s = settings();
    var html = '<div class="ai-head"><b>🤖 ИИ-помощник (DeepSeek)</b>' +
      '<span class="ai-note">ключ хранится только в localStorage этого браузера и отправляется только в выбранный API</span></div>';
    // один экран для ключей: здесь только статус и переход в него
    html += '<div class="ai-row">' +
      (s.key
        ? '<button type="button" class="ai-btn ghost" data-ai-goto-dev="1">🔑 Ключ и токен — в разделе 🛠</button>' +
          '<button type="button" class="ai-btn ghost" data-ai-check="1">Проверить ключ</button>'
        : '<button type="button" class="ai-btn" data-ai-key="1">🔑 Вставить ключ</button>' +
          '<button type="button" class="ai-btn ghost" data-ai-goto-dev="1">🛠 Все подключения</button>') +
      '<label class="ai-lbl">Модель <select id="aiModelSelect" class="ai-input">' +
        ['deepseek-chat', 'deepseek-reasoner'].map(function (m) {
          return '<option value="' + m + '"' + (s.model === m ? ' selected' : '') + '>' + m + '</option>';
        }).join('') + '</select></label>' +
      '</div>' +
      '<div class="ai-hint">Расход токенов и стоимости — 🛠 → «📊 Расход ИИ». Там же «экономный режим».</div>';
    html += '<div class="ai-status">' + esc(state.status || statusLine()) + '</div>';
    if (s.model === 'deepseek-reasoner') {
      html += '<div class="ai-error" style="background:#fff8e6;border-color:#f0e0b8;color:#7a5a12">💸 <b>deepseek-reasoner</b> считает ещё и цепочку рассуждений — такие запросы в 10–30 раз дороже. ' +
        'Для проверки слов и разборов хватает <b>deepseek-chat</b>. Подробный расход — 🛠 → «📊 Расход ИИ».</div>';
    }
    html += '<div class="ai-ask">' +
      '<textarea id="aiAskInput" class="ai-ask-input" rows="2" placeholder="Спроси про английский: «чем differ отличается от different», «проверь фразу I look forward to meet you»"></textarea>' +
      '<div class="ai-row"><button type="button" class="ai-btn" data-ai-ask="1">Спросить</button>' +
        '<span class="ai-hint">Ответы кэшируются: повторный вопрос не тратит токены</span></div>' +
      '</div>';
    if (state.error) html += '<div class="ai-error">⚠ ' + esc(state.error) + '</div>';
    if (state.busy) html += '<div class="ai-answer ai-loading">🤖 Думаю…</div>';
    else if (state.answer) html += '<div class="ai-answer">' + renderText(state.answer) + '</div>';
    html += '<div class="ai-note ai-foot">Ключ выдаётся на <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener">platform.deepseek.com → API keys</a>. Без ключа все вкладки работают как раньше, ' +
      'а кнопки «🤖» подскажут, что его надо добавить.<br>' +
      'Нужен полный разбор своего текста? Вкладка <a href="#" data-goto="tab29" class="ai-foot-link">🤖 ИИ-разбор</a> — ' +
      'времена, конструкции, частицы, ошибки «было → стало → почему» и исправленный вариант.</div>';
    return html;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // очень простой рендер: переносы строк + **жирный** + `код`
  // строчный рендер: **жирный** и `код`
  function inline(t) {
    return esc(t)
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');
  }
  // таблица из строк вида | a | b |
  function tableHtml(rows) {
    var body = rows.filter(function (r) {
      return !/^[\s|:\-]+$/.test(r);            // выкидываем |---|---|
    }).map(function (r) {
      return r.replace(/^\s*\||\|\s*$/g, '').split('|').map(function (c) { return c.trim(); });
    });
    if (!body.length) return '';
    var head = body.shift();
    var h = '<table class="ai-tbl"><thead><tr>' +
      head.map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
    body.forEach(function (cells) {
      h += '<tr>' + cells.map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>';
    });
    return h + '</tbody></table>';
  }
  // рендер ответа: переносы + таблицы (модель просят отвечать структурно)
  function renderText(t) {
    var lines = String(t == null ? '' : t).split('\n');
    var out = [], tbl = [];
    function flush() {
      if (!tbl.length) return;
      out.push(tableHtml(tbl));
      tbl = [];
    }
    lines.forEach(function (ln) {
      if (/^\s*\|.*\|\s*$/.test(ln)) { tbl.push(ln); return; }
      flush();
      out.push(inline(ln));
    });
    flush();
    return out.join('<br>')
      .replace(/(<br>\s*)+(<table)/g, '$2')
      .replace(/(<\/table>)(\s*<br>)+/g, '$1');
  }

  // панель живёт не в шапке, а карточкой в «Мой прогресс» (рядом с JSON)
  function renderPanel() {
    if (!settingsHost) return;
    var body = settingsHost.querySelector('#aiPanel');
    if (body) body.innerHTML = panelHtml();
  }

  function settingsCardHtml() {
    var s = settings();
    var status = s.key ? 'ключ сохранён · ' + mask(s.key) : 'ключ не задан';
    return '<div class="pg-card ai-settings-card">' +
      '<button type="button" class="ai-settings-toggle" data-ai-open="1" aria-expanded="' + (uiOpen ? 'true' : 'false') + '">' +
        '<span class="ai-settings-ico">🔑</span>' +
        '<span class="ai-settings-title">Ключ и настройки ИИ (DeepSeek)</span>' +
        '<span class="ai-settings-state' + (s.key ? ' on' : '') + '">' + esc(status) + '</span>' +
        '<span class="ai-settings-arrow">' + (uiOpen ? '▾' : '▸') + '</span>' +
      '</button>' +
      '<button type="button" class="ai-settings-hide" data-ai-hide="1" title="Скрыть настройки — на странице ничего не останется">✕</button>' +
      '<div class="ai-settings-body ai-panel ai-embed" id="aiPanel"' + (uiOpen ? '' : ' hidden') + '>' +
        panelHtml() +
      '</div>' +
      '</div>';
  }

  function mountSettings(host) {
    host = host || document.getElementById('aiSettingsHost');
    if (!host) return false;
    settingsHost = host;
    host.innerHTML = settingsCardHtml();
    // слушатели вешаем ОДИН раз: карточка перерисовывается, а элемент тот же
    if (host.getAttribute('data-ai-bound') !== '1') {
      host.setAttribute('data-ai-bound', '1');
      host.addEventListener('click', function (e) { handleClick(e); });
      host.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target && e.target.id === 'aiAskInput') {
          e.preventDefault(); doAsk();
        }
      });
    }
    syncHeaderDot();
    return true;
  }

  function syncHeaderDot() {
    var btn = document.getElementById('aiToggleBtn');
    if (!btn) return;
    btn.classList.toggle('ai-key-on', hasKey());
    btn.setAttribute('aria-expanded', uiOpen ? 'true' : 'false');
  }

  // ключ нужен здесь и сейчас: простое окно «вставь ключ» — без всей панели настроек
  function openKeyModal() {
    var old = document.getElementById('aiKeyModal');
    if (old) old.remove();
    var m = document.createElement('div');
    m.id = 'aiKeyModal';
    m.innerHTML =
      '<div class="ai-key-modal-card" role="dialog" aria-label="Ключ DeepSeek">' +
        '<div class="ai-key-modal-head"><b>🔑 Вставь ключ DeepSeek</b>' +
        '<button type="button" class="ai-key-modal-close" aria-label="Закрыть">✕</button></div>' +
        '<div class="ai-key-modal-text">Ключ нужен для ИИ-кнопок: разборы, диалоги, лаборатория слова. ' +
        'Он хранится только в этом браузере и никуда больше не отправляется.</div>' +
        '<input id="aiKeyModalInput" type="password" class="ai-input ai-key-modal-input" autocomplete="off" spellcheck="false" placeholder="sk-…">' +
        '<div class="ai-key-modal-row">' +
          '<button type="button" class="ai-btn" id="aiKeyModalSave">Сохранить</button>' +
          '<button type="button" class="ai-btn ghost" id="aiKeyModalCheck">Проверить</button>' +
        '</div>' +
        '<div class="ai-key-modal-status" id="aiKeyModalStatus"></div>' +
        '<div class="ai-key-modal-hint">Где взять: <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener">platform.deepseek.com → API keys → Create new key</a>. ' +
        'Сначала пополни баланс (Billing) — без денег ключ не работает.</div>' +
      '</div>';
    document.body.appendChild(m);
    var inp = m.querySelector('#aiKeyModalInput');
    var st = m.querySelector('#aiKeyModalStatus');
    function close() { m.remove(); }
    function say(msg, err) { st.textContent = msg || ''; st.className = 'ai-key-modal-status' + (err ? ' err' : ''); }
    function doSave() {
      var v = inp ? String(inp.value || '').trim() : '';
      if (!v) { say('Вставь ключ целиком (sk-…)', true); return false; }
      save({ key: v });
      syncHeaderDot();
      syncAiButtons();
      say('✅ Ключ сохранён');
      return true;
    }
    m.querySelector('#aiKeyModalSave').addEventListener('click', function () {
      if (doSave()) setTimeout(close, 700);
    });
    m.querySelector('#aiKeyModalCheck').addEventListener('click', function () {
      var v = inp ? String(inp.value || '').trim() : '';
      if (v) save({ key: v });
      if (!hasKey()) { say('Сначала вставь ключ', true); return; }
      say('⏳ Проверяю…');
      checkKey().then(function (r) {
        if (r.ok) { say('✅ Ключ работает'); syncHeaderDot(); syncAiButtons(); }
        else say('⚠ ' + r.text, true);
      });
    });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); m.querySelector('#aiKeyModalSave').click(); }
    });
    m.querySelector('.ai-key-modal-close').addEventListener('click', close);
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    document.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); }
    });
    if (inp) { try { inp.focus(); } catch (e) {} }
  }

  // единая точка «нужен ключ»: тост + карточка поверх страницы
  function askKey() {
    requireKey();
    if (!hasKey()) openKeyModal();
    return false;
  }

  // открыть настройки: перейти на «Главную», раскрыть карточку и подвести к ней
  function openSettings() {
    uiOpen = true;
    try { localStorage.setItem(UI_KEY, '1'); } catch (e) {}
    try { if (window.switchTab) window.switchTab('tab0'); } catch (e) {}
    setTimeout(function () {
      var host = document.getElementById('aiSettingsHost');
      if (host) { host.hidden = false; mountSettings(host); }
      if (!settingsHost) {
        // на всякий случай: если карточки ещё нет, ставим её в блок прогресса
        var home = document.getElementById('homeProgress');
        if (home) {
          var d = document.createElement('div');
          d.id = 'aiSettingsHost';
          home.appendChild(d);
          mountSettings(d);
        }
      }
      if (settingsHost) {
        var card = settingsHost.querySelector('.ai-settings-card') || settingsHost;
        try { card.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
        var inp = document.getElementById('aiKeyInput');
        if (inp) { try { inp.focus(); } catch (e) {} }
      }
    }, 140);
  }

  function toggle(force) {
    var want = typeof force === 'boolean' ? force : !uiOpen;
    if (want) openSettings();
    else closeSettings();
  }
  // полностью убрать карточку со страницы — остаётся только кнопка 🤖 ИИ в шапке
  function closeSettings() {
    uiOpen = false;
    var modal = document.getElementById('aiKeyModal');
    if (modal) modal.remove();
    try { localStorage.removeItem(UI_KEY); } catch (e) {}
    if (settingsHost) {
      settingsHost.innerHTML = '';
      settingsHost.hidden = true;
    }
    syncHeaderDot();
  }

  function openSettingsClosed() {
    if (!settingsHost) return;
    settingsHost.innerHTML = settingsCardHtml();
    syncHeaderDot();
  }

  // маленькая неубиваемая подсказка вместо большой панели
  function keyToast() {
    var old = document.getElementById('aiKeyToast');
    if (old) old.remove();
    var t = document.createElement('div');
    t.id = 'aiKeyToast';
    t.innerHTML = '<span>🔑 Для ИИ-кнопок нужен ключ DeepSeek</span>' +
      '<button type="button" id="aiKeyToastGo">Вставить ключ</button>' +
      '<button type="button" id="aiKeyToastClose" aria-label="Закрыть">✕</button>';
    document.body.appendChild(t);
    t.querySelector('#aiKeyToastGo').addEventListener('click', function () { t.remove(); openKeyModal(); });
    t.querySelector('#aiKeyToastClose').addEventListener('click', function () { t.remove(); });
    setTimeout(function () { if (t.parentNode) t.remove(); }, 9000);
  }

  function doAsk() {
    var ta = document.getElementById('aiAskInput');
    var q = ta ? String(ta.value || '').trim() : '';
    if (!q) { if (ta) ta.focus(); return; }
    if (!hasKey()) { state.error = 'Сначала вставь API-ключ DeepSeek и нажми «Сохранить».'; renderPanel(); return; }
    state.busy = true; state.error = ''; state.answer = ''; renderPanel();
    cached('ask|' + q.toLowerCase(), [
      { role: 'system', content: SYS_TEACHER },
      { role: 'user', content: q + '\n\nОтветь по-русски, коротко (до 120 слов). Если это английская фраза — сначала исправь её, потом объясни.' }
    ], { maxTokens: 500, tag: 'ask' }).then(function (txt) {
      state.busy = false; state.answer = txt; renderPanel();
    }).catch(function (e) {
      state.busy = false; state.error = e.message; renderPanel();
    });
  }

  function bind() {
    var btn = document.getElementById('aiToggleBtn');
    if (btn) btn.addEventListener('click', function () { openSettings(); });
    syncHeaderDot();
  }

  function handleClick(e) {
    var t = e.target;
    if (!t.closest) return;
    if (t.closest('[data-ai-hide]')) { closeSettings(); return; }
    if (t.closest('[data-ai-open]')) {
      uiOpen = !uiOpen;
      try { localStorage.setItem(UI_KEY, uiOpen ? '1' : '0'); } catch (err) {}
      openSettingsClosed();
      if (uiOpen) {
        var host2 = document.getElementById('aiSettingsHost');
        if (host2) mountSettings(host2);
        renderPanel();
      }
      return;
    }
      if (t.closest('[data-ai-show]')) { state.showKey = !state.showKey; renderPanel(); return; }
      if (t.closest('[data-ai-save]')) {
        var k = document.getElementById('aiKeyInput');
        var m = document.getElementById('aiModelSelect');
        var b = document.getElementById('aiBaseInput');
        var patch = {};
        if (k && String(k.value).trim()) patch.key = String(k.value).trim();
        if (m) patch.model = m.value;
        if (b && String(b.value).trim()) patch.base = String(b.value).trim().replace(/\/+$/, '');
        save(patch);
        state.status = hasKey() ? '✅ Ключ сохранён: ' + mask(settings().key) : '⚠ Ключ пустой — ничего не сохранено';
        state.error = '';
        renderPanel();
        syncAiButtons();
        syncHeaderDot();
        if (uiOpen && settingsHost) { var _h = settingsHost; settingsHost = null; mountSettings(_h); }
        return;
      }
      if (t.closest('[data-ai-clear]')) {
        save({ key: '' });
        try { localStorage.removeItem(CACHE); } catch (e) {}
        state.status = 'Ключ удалён из этого браузера, кэш ответов очищен.';
        state.answer = ''; state.error = '';
        renderPanel();
        syncAiButtons();
        syncHeaderDot();
        if (uiOpen && settingsHost) { var _h2 = settingsHost; settingsHost = null; mountSettings(_h2); }
        return;
      }
      if (t.closest('[data-ai-key]')) { openKeyModal(); return; }
      if (t.closest('[data-ai-goto-dev]')) {
        try { switchTab('tab37'); } catch (e) {}
        return;
      }
      if (t.closest('[data-ai-check]')) {
        state.status = '⏳ Проверяю ключ…'; state.error = ''; renderPanel();
        checkKey().then(function (r) {
          state.status = r.ok ? '✅ Ключ работает, модель ответила: «' +
            r.text.replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40) + '»'
            : '⚠ ' + r.text;
          renderPanel();
        });
        return;
      }
      if (t.closest('[data-ai-ask]')) { doAsk(); return; }
  }

  // кнопки «🤖» в разных вкладках: скрываем, если ключа нет? Нет — показываем и подсказываем.
  function syncAiButtons() {
    document.querySelectorAll('[data-ai-need-key]').forEach(function (el) {
      el.setAttribute('title', hasKey() ? 'Спросить у ИИ' : 'Нужен API-ключ — открой «🤖 ИИ» в верхней строке');
      el.classList.toggle('ai-no-key', !hasKey());
    });
  }

  /* ── общий диалог для ошибок: используется вкладками ───────────── */
  function showResult(title, promise, targetEl) {
    var box = document.createElement('div');
    box.className = 'ai-block';
    box.innerHTML = '<div class="ai-block-head"><b>🤖 ' + esc(title) + '</b>' +
      '<span class="ai-block-tools"></span>' +
      '<button type="button" class="ai-block-close" aria-label="Закрыть">✕</button></div>' +
      '<div class="ai-block-body ai-loading">🤖 Думаю…</div>';
    if (targetEl && targetEl.parentNode) targetEl.parentNode.insertBefore(box, targetEl.nextSibling);
    else document.body.appendChild(box);
    try { box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
    box.querySelector('.ai-block-close').addEventListener('click', function () { box.remove(); });
    box.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-ai-saves]') : null;
      if (!t) return;
      e.preventDefault();
      try {
        window.switchTab('tab35');
        if (window.Saves && Saves.edit) setTimeout(function () { Saves.edit(t.getAttribute('data-ai-saves')); }, 60);
      } catch (err) {}
    });
    promise.then(function (txt) {
      var body = box.querySelector('.ai-block-body');
      body.classList.remove('ai-loading');
      body.innerHTML = renderText(txt);
      // всё, что сделал ИИ, попадает в наработки (поиск + JSON) и в избранное
      var art = saveArtifact({ type: 'ai', title: title, body: txt, tab: (document.querySelector('.tab-content.active') || {}).id || '' });
      var tools = box.querySelector('.ai-block-tools');
      if (tools) {
        var plain = String(txt).replace(/[#*`>|]/g, ' ').replace(/\s+/g, ' ').trim();
        var favItem = {
          id: 'ai:' + title.toLowerCase().replace(/[^a-zа-яё0-9]+/g, '-').slice(0, 60),
          type: 'other', title: title, subtitle: 'Ответ ИИ',
          translation: plain.slice(0, 140), speakText: '', note: 'ИИ · ' + new Date().toLocaleDateString('ru-RU')
        };
        var favHtml = window.favButtonHtml ? window.favButtonHtml(favItem, 'ai-fav') : '';
        tools.innerHTML = favHtml + (art ? '<button type="button" class="ai-saved-note" data-ai-saves="' + esc(art.id) + '" title="Открыть «Мои сохранения»: там можно отредактировать или удалить">💾 сохранено</button>' : '');
      }
    }).catch(function (e) {
      var body = box.querySelector('.ai-block-body');
      body.classList.remove('ai-loading');
      body.classList.add('ai-block-error');
      body.innerHTML = '⚠ ' + esc(e.message);
    });
    return box;
  }

  /* ── ответ ИИ (объект) → читаемый markdown для наработок ───────── */
  var FIELD_RU = {
    was: 'Было', should: 'Нужно', why: 'Почему', type: 'Тип', phrase: 'Фраза',
    form: 'Форма', name: 'Конструкция', note: 'Заметка', word: 'Слово', role: 'Роль',
    sentence: 'Предложение', answer: 'Ответ', hint: 'Подсказка', q: 'Вопрос',
    correct: 'Верно', en: 'Английский', ru: 'Перевод', options: 'Варианты',
    short: 'Коротко', example: 'Пример', tip: 'Подсказка', title: 'Тема', body: 'Суть',
    en_text: 'Английский', ru_text: 'Русский', fix: 'Как лучше', tips: 'Советы',
    meaning: 'Значение', exists: 'Существует', pos: 'Часть речи', parts: 'Части',
    forms: 'Формы', steps: 'Ступени', rule: 'Правило', from: 'Из', to: 'В',
    kind: 'Тип', mean: 'Что значит', mins: 'Минут', tag: 'Метка', part: 'Кусок',
    score: 'Оценка', count: 'Сколько', variants: 'Варианты', level_ru: 'Уровень'
  };
  var SECTION_RU = {
    summary: 'Кратко', level: 'Уровень', mistakes: 'Ошибки', tenses: 'Времена',
    constructions: 'Конструкции', particles: 'Частицы', tips: 'Советы', cloze: 'Пропуски',
    questions: 'Вопросы', words: 'Слова', fixed: 'Исправленный текст',
    fixed_ru: 'Перевод исправленного', useful: 'Полезное', advice: 'Что улучшить',
    dictation: 'Диктант', drills: 'Задания', steps: 'Шаги', homework: 'Домашка'
  };

  function valText(v) {
    if (v == null || v === '') return '';
    if (v === true) return 'да';
    if (v === false) return 'нет';
    if (Array.isArray(v)) return v.map(valText).filter(Boolean).join(' / ');
    if (typeof v === 'object') return itemLine(v);
    return String(v);
  }
  function itemLine(x) {
    var parts = [];
    Object.keys(x).forEach(function (k) {
      if (k === 'raw') return;
      var t = valText(x[k]);
      if (!t) return;
      parts.push('**' + (FIELD_RU[k] || k) + ':** ' + t);
    });
    return parts.join(' · ');
  }
  // превращает любой ответ ИИ в текст, который потом читается в наработках
  function objToText(o) {
    if (o == null) return '';
    if (typeof o === 'string') return o;
    if (Array.isArray(o)) return o.map(function (x) {
      return typeof x === 'object' ? '- ' + itemLine(x) : '- ' + String(x);
    }).join('\n');
    if (typeof o !== 'object') return String(o);
    var out = [];
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (v == null || v === '' || (Array.isArray(v) && !v.length)) return;
      var head = SECTION_RU[k] || FIELD_RU[k] || k;
      if (typeof v === 'boolean') {
        out.push('**' + head + ':** ' + (v ? 'да' : 'нет'));
      } else if (typeof v === 'string' || typeof v === 'number') {
        out.push('**' + head + ':** ' + v);
      } else if (Array.isArray(v)) {
        out.push('\n**' + head + ':**');
        v.forEach(function (x) {
          out.push(typeof x === 'object' ? '- ' + itemLine(x) : '- ' + String(x));
        });
      } else {
        out.push('**' + head + ':** ' + itemLine(v));
      }
    });
    return out.join('\n');
  }

  /* ── наработки ИИ: всё, что ответил ИИ, можно найти поиском и удалить ── */
  var SAVED = 'enAI:saved:v1';
  // лимита по количеству нет: сохраняем всё, удаляет только пользователь
  // (в «💾 Мои сохранения» или в поиске). Ограничение только по размеру текста.
  var BODY_MAX = 30000;

  // сколько места занимают наработки — показываем в «Моих сохранениях»
  // «занято» считаем в тех же единицах, в которых браузер меряет квоту (~5 МБ на сайт)
  function savedBytes() {
    var raw = '';
    try { raw = localStorage.getItem(SAVED) || ''; } catch (e) {}
    return raw.length;
  }
  // запись с защитой от переполнения localStorage
  var lastPersistOk = true;
  function persist(list) {
    try {
      localStorage.setItem(SAVED, JSON.stringify(list));
      lastPersistOk = true;
      return true;
    } catch (e) {
      lastPersistOk = false;
      storageToast('Место в браузере закончилось — открой «💾 Мои сохранения»: выгрузи JSON (📥 Экспорт) и удали лишнее. Только что сделанный ответ остался на экране, но в список не попал.');
      return false;
    }
  }
  var storageMsgTimer = null;
  function storageToast(msg) {
    var el = document.getElementById('aiSavedToast');
    if (!el) { el = document.createElement('div'); el.id = 'aiSavedToast'; document.body.appendChild(el); }
    el.classList.add('warn');
    el.textContent = '⚠ ' + msg;
    if (storageMsgTimer) clearTimeout(storageMsgTimer);
    storageMsgTimer = setTimeout(function () { el.classList.remove('on', 'warn'); }, 9000);
    el.classList.add('on');
  }

  function artifacts() {
    var a = null;
    try { a = JSON.parse(localStorage.getItem(SAVED) || 'null'); } catch (e) {}
    return Array.isArray(a) ? a : [];
  }
  function notifyProgress() {
    try { document.dispatchEvent(new CustomEvent('en-progress-refresh')); } catch (e) {}
  }

  /* ── вид наработки: по нему работает сортировка и фильтр ────────── */
  var KIND_LABEL = {
    razbor: '📖 Разбор',
    dialog: '🗣 Диалог',
    lab: '🧪 Лаборатория',
    trans: '🔤 Перевод',
    words: '➕ Мои слова',
    cards: '✨ Карточка',
    lesson: '🎓 Урок',
    cheats: '🌱 Шпаргалки',
    writing: '✍️ Письмо',
    other: '🤖 Другое'
  };
  var KIND_ORDER = ['razbor', 'writing', 'dialog', 'lab', 'trans', 'words', 'cards', 'lesson', 'cheats', 'other'];

  function inferKind(title) {
    var t = String(title || '');
    if (/^Перевод: /.test(t)) return 'trans';
    if (/^Новые слова: /.test(t)) return 'words';
    if (/^(ИИ-разбор письма|ИИ-анализ текста): /.test(t)) return 'writing';
    if (/^Моя карточка · /.test(t)) return 'cards';
    if (/^(Урок|Диктант ИИ|Задания ИИ|Разбор урока|Проще|Примеры|Вопрос учителю): /.test(t)) return 'lesson';
    if (/^(Диалог|Разбор диалога): /.test(t)) return 'dialog';
    if (/^(Лаборатория слова|Все превращения слова): /.test(t)) return 'lab';
    if (/^(Разбор текста|Упражнения по моему тексту): /.test(t)) return 'razbor';
    if (/^(Семья слова|Словообразование|Синонимы|Аффикс|Слово|Конструкция|Выражение|Что ответить|Связка|Коллокация|Фразовый глагол|Предлог с|Прилагательное)/.test(t)) return 'cheats';
    return 'other';
  }
  function kindOf(a) {
    if (!a) return 'other';
    return a.kind && KIND_LABEL[a.kind] ? a.kind : inferKind(a.title);
  }
  function kindLabel(k) { return KIND_LABEL[k] || KIND_LABEL.other; }

  function saveArtifact(a) {
    if (!a || !a.title) return null;
    var list = artifacts();
    var body = String(a.body || '').slice(0, BODY_MAX);
    // не дублируем один и тот же ответ
    for (var i = 0; i < list.length; i++) {
      if (list[i].title === a.title && String(list[i].body || '').slice(0, 200) === body.slice(0, 200)) return list[i];
    }
    var item = {
      id: 'ai:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      type: a.type || 'ai',
      title: String(a.title).slice(0, 160),
      kind: a.kind || inferKind(a.title),
      tab: a.tab || '',
      body: body,
      at: Date.now()
    };
    list.unshift(item);
    persist(list);
    notifyProgress();
    return item;
  }
  /* ── 💾 «сохранить это» для любого блока приложения ──────────────
     Кнопка с классом .vault-btn сохраняет текст того блока, в котором лежит:
     текст берётся с экрана, служебные кнопки (🔊, 🤖, 📌, ☆) вырезаются.
     Второй клик открывает уже сохранённую запись. */
  function vaultText(el) {
    if (!el) return '';
    var clone = el.cloneNode(true);
    clone.querySelectorAll('button, .fav-btn, .vault-btn, .ai-mini, svg, script, style').forEach(function (n) { n.remove(); });
    var raw = clone.innerText || clone.textContent || '';
    return raw.replace(/\u00a0/g, ' ')
      .split('\n').map(function (x) { return x.replace(/\s+$/, '').trim(); })
      .filter(function (x, i, a) { return x || (a[i - 1] || '').trim(); })
      .join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  function openSaved(id) {
    try {
      window.switchTab('tab35');
      setTimeout(function () {
        if (window.Saves && Saves.view) Saves.view(id);
        else if (window.Saves && Saves.edit) Saves.edit(id);
      }, 60);
    } catch (e) {}
  }
  function vaultSave(btn, opts) {
    opts = opts || {};
    if (!btn) return null;
    var have = btn.getAttribute('data-saved-id');
    if (have) { openSaved(have); return null; }
    var sel = btn.getAttribute('data-vault-host');
    var host = opts.host || (sel ? document.querySelector(sel) : null) ||
      (btn.closest ? (btn.closest('[data-vault]') || btn.closest('.ch-card')) : null);
    var title = opts.title || btn.getAttribute('data-vault-title') ||
      (host && host.getAttribute('data-vault-title')) || 'Сохранено из приложения';
    var key = btn.getAttribute('data-vault-key');
    var body = opts.body ||
      (key && window.vaultBodies && window.vaultBodies[key]) || vaultText(host);
    if (!body) return null;
    var tab = btn.getAttribute('data-vault-tab') ||
      (document.querySelector('.tab-content.active') || {}).id || '';
    var item = saveArtifact({ type: opts.type || 'ai', title: title, body: body, tab: tab });
    if (!item) return null;
    btn.classList.add('is-saved');
    btn.setAttribute('data-saved-id', item.id);
    btn.innerHTML = '💾 сохранено · открыть';
    btn.setAttribute('title', 'Лежит в «💾 Мои сохранения» — нажми, чтобы открыть');
    if (lastPersistOk) savedToast(title);
    return item;
  }
  // один обработчик на всё приложение: работает и после перерисовок
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('.vault-btn') : null;
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    vaultSave(t);
  }, true);
  window.vaultSave = vaultSave;
  window.vaultText = vaultText;

  // короткое всплывающее подтверждение, что ответ ушёл в наработки
  var savedToastTimer = null;
  function savedToast(title) {
    var el = document.getElementById('aiSavedToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'aiSavedToast';
      document.body.appendChild(el);
    }
    el.textContent = '💾 «' + String(title || 'ответ ИИ').slice(0, 46) + '» — в наработках · поиск Ctrl/⌘+K';
    el.classList.add('on');
    if (savedToastTimer) clearTimeout(savedToastTimer);
    savedToastTimer = setTimeout(function () { el.classList.remove('on'); }, 2800);
  }

  // единая точка сохранения: строку сохраняем как есть, объект — в читаемый текст
  function saveArt(type, title, data, tab) {
    var body = (data && typeof data === 'object') ? objToText(data) : String(data == null ? '' : data);
    if (!String(body).trim()) return null;
    var item = saveArtifact({
      type: type || 'ai',
      title: String(title || 'Ответ ИИ').slice(0, 160),
      body: body,
      tab: tab || (document.querySelector('.tab-content.active') || {}).id || ''
    });
    if (item && lastPersistOk) savedToast(title);
    return item;
  }

  function removeArtifact(id) {
    var list = artifacts().filter(function (x) { return x.id !== id; });
    setTimeout(notifyProgress, 0);
    persist(list);
    return list;
  }

  // правка наработки: заголовок и текст (можно поправить руками)
  function updateArtifact(id, patch) {
    var list = artifacts();
    var found = null;
    list = list.map(function (x) {
      if (x.id !== id) return x;
      found = {
        id: x.id,
        type: (patch && patch.type) || x.type,
        title: String((patch && patch.title != null ? patch.title : x.title) || '').slice(0, 160),
        tab: x.tab,
        body: String((patch && patch.body != null ? patch.body : x.body) || '').slice(0, BODY_MAX),
        at: x.at,
        editedAt: Date.now()
      };
      return found;
    });
    if (!found) return null;
    persist(list);
    setTimeout(notifyProgress, 0);
    return found;
  }

  // массовые операции: удалить всё / только выбранные / очистить старые
  function removeArtifacts(ids) {
    var kill = {};
    (ids || []).forEach(function (i) { kill[i] = 1; });
    var list = artifacts().filter(function (x) { return !kill[x.id]; });
    persist(list);
    setTimeout(notifyProgress, 0);
    return list;
  }
  function clearArtifacts() {
    try { localStorage.removeItem(SAVED); } catch (e) {}
    setTimeout(notifyProgress, 0);
    return [];
  }

  function requireKey() {
    if (hasKey()) return true;
    state.error = 'Для кнопок «🤖» нужен API-ключ DeepSeek: вставь его в открывшемся окне.';
    keyToast();
    return false;
  }

  function init() {
    root = document.getElementById('aiWrap');
    uiOpen = false;
    try { localStorage.removeItem(UI_KEY); } catch (e) {}
    var host0 = document.getElementById('aiSettingsHost');
    if (host0) { host0.innerHTML = ''; host0.hidden = true; }
    bind();
    syncAiButtons();
    renderPanel();
  }

  /* ── кнопки «🤖» из других вкладок (вызываются из атрибута onclick) ── */
  // блок ответа ставим максимально близко к тому, по чему нажали
  function anchorFor(btn, cls) {
    if (!btn || !btn.closest) return null;
    return (cls ? btn.closest(cls) : null) ||
      btn.closest('.dict-row') || btn.closest('.ch-word') || btn;
  }

  /* ── 🎓 ИИ-Учитель: функции урока ─────────────────────────────── */
  function teacherBrief(lesson) {
    return 'Тема урока: «' + lesson.title + '» (уровень ' + lesson.level + '). ' +
      'Ученик должен научиться: ' + lesson.goal + ' ' +
      'Ключевые слова: ' + (lesson.words || []).map(function (w) { return w.en; }).join(', ') + '.';
  }

  // Ступень 1: объяснить ещё проще, с ярким образным якорем
  function teacherSimple(lesson) {
    var key = 'tsim|' + lesson.id;
    return cached(key, [
      { role: 'system', content: SYS_TEACHER + ' Ты ведёшь урок по методике «Лесенка»: сначала образ-якорь, потом правило на пальцах, потом примеры.' },
      { role: 'user', content:
        teacherBrief(lesson) + '\nОбъясни тему ЕЩЁ ПРОЩЕ для новичка: 1) начни с короткой запоминающейся аналогии или смешного образа (1–2 предложения); ' +
        '2) правило на пальцах без терминов; 3) три примера «английский — русский»; 4) один лайфхак, который помогает не ошибаться. ' +
        'Формат: простой текст с абзацами, без markdown-таблиц, до 220 слов по-русски.' }
    ], { maxTokens: 650, temperature: 0, tag: 'ls' });
  }

  // Ступень 1: живые примеры к уроку
  function teacherExamples(lesson) {
    var key = 'tex|' + lesson.id;
    return cached(key, [
      { role: 'system', content: SYS_TEACHER },
      { role: 'user', content:
        teacherBrief(lesson) + '\nДай 6 свежих примеров на тему урока, от самых простых к чуть сложнее. ' +
        'Каждый пример — строка формата: English sentence — русский перевод. Предложения короткие, из жизни (знакомство, работа, кафе, учёба, семья). ' +
        'Без нумерации и без лишних пояснений, только 6 строк.' }
    ], { maxTokens: 550, temperature: 0, tag: 'ls' });
  }

  // Ступень 4/3: свежие задания и диктант по теме урока (строгий JSON, свой JSON-кэш)
  function teacherGenDrills(lesson) {
    var key = 'tgenj|' + lesson.id;
    var hit = cacheGet(key);
    if (hit) {
      try { return Promise.resolve(JSON.parse(hit)); } catch (e) {}
    }
    return askJson([
      { role: 'system', content: SYS_TEACHER + ' Ты генерируешь задания урока и отвечаешь строго в JSON.' },
      { role: 'user', content:
        teacherBrief(lesson) + '\nСгенерируй материал для практики. Ответь ТОЛЬКО JSON: ' +
        '{"dictation":["4 коротких предложения для диктанта по теме, 4–7 слов, только английский"],' +
        '"drills":[{"k":"choose","q":"вопрос или предложение с пропуском ___","opts":["4 варианта ответа"],"a":0,"why":"почему это правильно, коротко по-русски"},' +
        ' затем 2 задания "choose", 2 задания "fill" (поля q с пропуском ___, a — правильный ответ строкой, alts — массив допустимых альтернатив, why), ' +
        '1 задание "ruen" (ru — русская фраза, a — английский ответ, alts — альтернативы, why)]}. ' +
        'Всего 5 drills. Уровень строго ' + lesson.level + ', без слов сложнее темы урока.' }
    ], { maxTokens: 1100, temperature: 0, tag: 'ls' }).then(function (obj) {
      try { cacheSet(key, JSON.stringify(obj)); } catch (e) {}
      return obj;
    });
  }

  // Ступень 6: итоговый разбор урока по результатам
  function teacherReview(lesson, summary) {
    return call([
      { role: 'system', content: SYS_TEACHER + ' Ты подводишь итог урока по методике «Лесенка» и ведёшь ученика дальше.' },
      { role: 'user', content:
        teacherBrief(lesson) + '\nРезультаты ученика по ступенькам урока (JSON): ' + JSON.stringify(summary) + '\n' +
        'Напиши короткий итог: 1) что получилось хорошо (конкретно); 2) две темы, которые стоит повторить, и как именно (упражнение/приём); ' +
        '3) домашнее задание на 5 минут (конкретные слова или фразы); 4) одна подбадривающая фраза без лести. ' +
        'Простой текст с абзацами, до 200 слов.' }
    ], { maxTokens: 600, temperature: 0, tag: 'ls' });
  }

  window.aiIdiomBtn = function (btn, item) {
    if (!btn) return;
    if (!requireKey()) return;
    var it = item || {};
    showResult('Выражение: ' + (it.en || ''), idiomBreakdown(it), btn.closest('.idi-card') || btn);
  };

  window.aiFamilyBtn = function (btn) {
    if (!btn) return;
    if (!requireKey()) return;
    var base = btn.getAttribute('data-base') || '';
    var ru = btn.getAttribute('data-ru') || '';
    var forms = btn.getAttribute('data-forms') || '';
    showResult('Семья слова «' + base + '»', familyMap(base, ru, forms), anchorFor(btn, '.ch-card'));
  };

  window.aiSynBtn = function (btn) {
    if (!btn) return;
    if (!requireKey()) return;
    var base = btn.getAttribute('data-base') || '';
    var ru = btn.getAttribute('data-ru') || '';
    var items = btn.getAttribute('data-items') || '';
    showResult('Синонимы «' + base + '»: в чём разница', synonymNuance(base, ru, items), anchorFor(btn, '.ch-card'));
  };

  window.aiSuffBtn = function (btn) {
    if (!btn) return;
    if (!requireKey()) return;
    var badge = btn.getAttribute('data-badge') || '';
    var title = btn.getAttribute('data-title') || '';
    var ru = btn.getAttribute('data-ru') || '';
    var pairs = btn.getAttribute('data-pairs') || '';
    showResult('Аффикс ' + badge, affixDeep(badge, title, ru, pairs), anchorFor(btn, '.ch-card'));
  };

  window.aiWordBtn = function (btn) {
    if (!btn) return;
    if (!requireKey()) return;
    var w = btn.getAttribute('data-ai-word') || '';
    var ru = btn.getAttribute('data-ai-ru') || '';
    showResult('Слово: ' + w, wordExamples(w, ru), anchorFor(btn));
  };

  window.aiConstBtn = function (btn) {
    if (!btn) return;
    if (!requireKey()) return;
    var pat = btn.getAttribute('data-ai-pat') || '';
    showResult('Конструкция: ' + pat,
      constructionHelp(pat, btn.getAttribute('data-ai-mean') || '', btn.getAttribute('data-ai-ex') || '',
        btn.getAttribute('data-ai-ru') || ''), anchorFor(btn, '.cs-tablewrap'));
  };

  window.aiDialogBtn = function (btn) {
    if (!btn) return;
    if (!requireKey()) return;
    showResult('Что ответить в диалоге',
      dialogHint(btn.getAttribute('data-ai-scene') || '', btn.getAttribute('data-ai-said') || '',
        btn.getAttribute('data-ai-saidru') || '', btn.getAttribute('data-ai-need') || ''),
      anchorFor(btn, '.dl-line'));
  };

  window.AI = {
    hasKey: hasKey,
    settings: settings,
    save: save,
    call: call,
    cached: cached,
    memo: memoRaw,
    scrub: scrub,
    budget: budgetState,
    budgetSet: budgetSet,
    cacheInfo: function () {
      var c = null;
      try { c = JSON.parse(localStorage.getItem(CACHE) || 'null'); } catch (e) {}
      var n = c && typeof c === 'object' ? Object.keys(c).length : 0;
      var kb = 0;
      try { kb = Math.round((localStorage.getItem(CACHE) || '').length / 1024); } catch (e) {}
      return { entries: n, kb: kb, max: CACHE_MAX };
    },
    askJson: askJson,
    checkKey: checkKey,
    usage: usage,
    clearUsage: clearUsage,
    costCny: costCny,
    explainError: explainError,
    reviewText: reviewText,
    wordExamples: wordExamples,
    storyTasks: storyTasks,
    constructionHelp: constructionHelp,
    dialogHint: dialogHint,
    analyzeText: analyzeText,
    talkStart: talkStart,
    talkReply: talkReply,
    talkReview: talkReview,
    textExercises: textExercises,
    familyMap: familyMap,
    synonymNuance: synonymNuance,
    affixDeep: affixDeep,
    wordLabCheck: wordLabCheck,
    wordCard: wordCard,
    wordCards: wordCards,
    customCard: customCard,
    translate: translate,
    reviewWriting: reviewWriting,
    analyzeWriting: analyzeWriting,
    wordTransforms: wordTransforms,
    idiomBreakdown: idiomBreakdown,
    teacherSimple: teacherSimple,
    teacherExamples: teacherExamples,
    teacherGenDrills: teacherGenDrills,
    teacherReview: teacherReview,
    lesson: lesson,
    genLadder: genLadder,
    freeAsk: freeAsk,
    lessonAsk: lessonAsk,
    artifacts: artifacts,
    kindOf: kindOf,
    kindLabel: kindLabel,
    kindOrder: KIND_ORDER,
    savedBytes: savedBytes,
    vaultSave: vaultSave,
    vaultText: vaultText,
    openSaved: openSaved,
    saveArtifact: saveArtifact,
    updateArtifact: updateArtifact,
    removeArtifacts: removeArtifacts,
    clearArtifacts: clearArtifacts,
    saveArt: saveArt,
    objToText: objToText,
    removeArtifact: removeArtifact,
    renderText: renderText,
    showResult: showResult,
    requireKey: requireKey,
    toggle: toggle,
    openSettings: openSettings,
    openKeyModal: openKeyModal,
    askKey: askKey,
    closeSettings: closeSettings,
    mountSettings: mountSettings,
    settingsOpen: function () { return !!uiOpen; },
    syncButtons: syncAiButtons,
    cacheClear: function () { try { localStorage.removeItem(CACHE); } catch (e) {} },
    mask: mask
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
