// ═══════════════════════════════════════════════════════════════════
// audio.js — единая озвучка English Cards
// ───────────────────────────────────────────────────────────────────
// 1) Одиночные слова: настоящие аудиозаписи произношения с бесплатного
//    API DictionaryAPI (https://dictionaryapi.dev), файлы лежат на
//    Wikimedia Commons (открытые лицензии CC BY / CC BY-SA).
// 2) Фразы и всё остальное: нейроголос браузера (Web Speech API) —
//    выбирается лучший английский голос: Microsoft Neural / Google.
// 3) Настройки (акцент US/GB, скорость, источник) сохраняются и
//    применяются ко ВСЕМ кнопкам 🔊 в приложении автоматически.
// ───────────────────────────────────────────────────────────────────
// Использование:  speakText('Hello'), speakSlow('...'),
//                 speakVerbForms(v1, v2, v3), ENAudio.speak(text)
// Кнопки без инлайн-обработчиков: <button data-speak="word">,
//                                 <button data-speak-verbs="go|went|gone">
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var LS = { accent: 'enAudioAccent', rate: 'enAudioRate', source: 'enAudioSource', cache: 'enAudioMp3Cache:v1' };

  function loadSettings() {
    var s = { accent: 'en-US', rate: 0.92, source: 'auto' };
    try {
      if (localStorage.getItem(LS.accent)) s.accent = localStorage.getItem(LS.accent);
      var r = parseFloat(localStorage.getItem(LS.rate));
      if (r >= 0.55 && r <= 1.15) s.rate = r;
      if (localStorage.getItem(LS.source)) s.source = localStorage.getItem(LS.source);
    } catch (e) { /* приватный режим */ }
    return s;
  }
  var settings = loadSettings();

  function saveSettings() {
    try {
      localStorage.setItem(LS.accent, settings.accent);
      localStorage.setItem(LS.rate, String(settings.rate));
      localStorage.setItem(LS.source, settings.source);
    } catch (e) { /* ignore */ }
  }

  // ── Кэш MP3-ссылок: слово → url ('' = записи нет, не дёргать API снова)
  var mp3Cache = {};
  try { mp3Cache = JSON.parse(localStorage.getItem(LS.cache) || '{}'); } catch (e) { mp3Cache = {}; }
  var mp3Pending = {}; // слово → Promise (защита от параллельных запросов)
  function saveMp3Cache() {
    try {
      var keys = Object.keys(mp3Cache);
      if (keys.length > 300) keys.slice(0, keys.length - 300).forEach(function (k) { delete mp3Cache[k]; });
      localStorage.setItem(LS.cache, JSON.stringify(mp3Cache));
    } catch (e) { /* ignore */ }
  }

  // ── Состояние воспроизведения
  var token = 0;          // каждый новый запрос отменяет предыдущий
  var currentAudio = null;
  var speakingEl = null;

  function clearSpeakingMark() {
    if (speakingEl) speakingEl.classList.remove('is-speaking');
    speakingEl = null;
    document.body.classList.remove('is-speaking');
  }
  function markSpeaking(el) {
    clearSpeakingMark();
    speakingEl = el || null;
    if (speakingEl) speakingEl.classList.add('is-speaking');
    document.body.classList.add('is-speaking');
  }

  function stop() {
    token++;
    if (currentAudio) { try { currentAudio.pause(); } catch (e) {} currentAudio = null; }
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    clearSpeakingMark();
  }

  function cleanText(text) {
    return String(text == null ? '' : text)
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;|&amp;|&lt;|&gt;|&quot;|&#39;/g, ' ')
      .replace(/[«»“”‘’]/g, '"')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isSingleWord(text) {
    // MP3-запись имеет смысл только для одного слова (без пробелов-фраз)
    return /^[A-Za-z][A-Za-z'\-]*$/.test(text) && text.length <= 24;
  }

  // ── Выбор лучшего английского нейроголоса ────────────────────────
  var VOICE_HINTS = ['aria', 'jenny', 'guy', 'ana', 'christopher', 'eric', 'michelle', 'roger', 'ryan', 'sonya', 'steffan', 'emma', 'brian', 'ava', 'andrew'];
  function pickVoice(accent) {
    if (!('speechSynthesis' in window)) return null;
    var voices = window.speechSynthesis.getVoices().filter(function (v) { return /^en/i.test(v.lang || ''); });
    if (!voices.length) return null;
    function score(v) {
      var name = (v.name || '').toLowerCase();
      var lang = (v.lang || '').toLowerCase().replace('_', '-');
      var s = 0;
      if (lang === accent.toLowerCase()) s += 50;
      else if (lang.indexOf(accent.slice(0, 2).toLowerCase()) === 0) s += 20;
      if (name.indexOf('neural') !== -1) s += 60;                       // Microsoft Neural (Edge)
      if (name.indexOf('natural') !== -1) s += 25;
      if (name.indexOf('online') !== -1) s += 12;
      if (accent === 'en-US' && name.indexOf('google us english') !== -1) s += 55;
      if (accent === 'en-GB' && name.indexOf('google uk english') !== -1) s += 55;
      if (name.indexOf('google') !== -1) s += 20;
      if (name.indexOf('microsoft') !== -1) s += 15;
      for (var i = 0; i < VOICE_HINTS.length; i++) if (name.indexOf(VOICE_HINTS[i]) !== -1) { s += 12; break; }
      if (!v.localService) s += 5;                                       // сетевые = обычно качественнее
      return s;
    }
    voices.sort(function (a, b) { return score(b) - score(a); });
    return voices[0];
  }

  function voiceStatusText() {
    var v = pickVoice(settings.accent);
    var accentName = settings.accent === 'en-GB' ? '🇬🇧 British' : '🇺🇸 American';
    var voiceName = v ? v.name.replace(/\s*-\s*English.*$/i, '') : '(голос подгрузится… нажми 🔊)';
    return 'Акцент: ' + accentName + ' · Нейроголос: ' + voiceName +
      (settings.source === 'auto' ? ' · Слова: 🎧 записи Wikimedia' : ' · Только нейроголос');
  }

  // ── TTS одним куском (фраза / предложение) ────────────────────────
  function speakTTS(text, opts) {
    return new Promise(function (resolve) {
      if (!('speechSynthesis' in window)) { resolve(false); return; }
      var u = new SpeechSynthesisUtterance(text);
      var accent = (opts && opts.accent) || settings.accent;
      var voice = pickVoice(accent);
      if (voice) u.voice = voice;
      u.lang = accent;
      u.rate = (opts && opts.slow) ? 0.55 : ((opts && opts.rate) || settings.rate);
      u.pitch = 1;
      var done = false;
      function finish(ok) { if (!done) { done = true; resolve(ok); } }
      u.onend = function () { finish(true); };
      u.onerror = function () { finish(false); };
      try { window.speechSynthesis.speak(u); } catch (e) { finish(false); }
      // Страховка: если событие onend не придёт (известный глюк Chrome)
      setTimeout(function () { finish(true); }, Math.max(2500, text.length * 140));
    });
  }

  // ── MP3 с DictionaryAPI → Wikimedia Commons ───────────────────────
  function fetchMp3Url(word) {
    var key = settings.accent + ':' + word.toLowerCase();
    if (key in mp3Cache) return Promise.resolve(mp3Cache[key] || null);
    if (mp3Pending[key]) return mp3Pending[key];
    var code = settings.accent === 'en-GB' ? '-uk' : '-us';
    var p = fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(word.toLowerCase()))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        var url = null;
        if (data && data[0] && data[0].phonetics) {
          var bestScore = -1;
          data[0].phonetics.forEach(function (ph) {
            if (!ph || !ph.audio) return;
            var a = String(ph.audio).toLowerCase();
            var sc = 0;
            if (a.indexOf(code) !== -1) sc += 3;
            if (a.indexOf('-us') !== -1 || a.indexOf('-uk') !== -1) sc += 0; // чужой акцент не штрафуем жёстко
            if (a.indexOf('-au') !== -1) sc -= 1;
            if (sc > bestScore) { bestScore = sc; url = ph.audio; }
          });
        }
        mp3Cache[key] = url || '';
        saveMp3Cache();
        return url;
      })
      .catch(function () { return null; })
      .then(function (url) { delete mp3Pending[key]; return url; });
    // Жёсткий таймаут: дольше ~1.6 c ждать нельзя — звук должен быть сразу
    var timed = Promise.race([
      p,
      new Promise(function (res) { setTimeout(function () { res(null); }, 1600); })
    ]);
    mp3Pending[key] = timed;
    return timed;
  }

  function playMp3(url, rate) {
    return new Promise(function (resolve) {
      var a = new Audio(url);
      a.playbackRate = rate || 1;
      currentAudio = a;
      var done = false;
      function finish(ok) {
        if (done) return; done = true;
        if (currentAudio === a) currentAudio = null;
        resolve(ok);
      }
      a.onended = function () { finish(true); };
      a.onerror = function () { finish(false); };
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () { finish(false); });
      setTimeout(function () { finish(false); }, 6000);
    });
  }

  // ── Публичный speak(): слово / фраза / список форм ────────────────
  async function speak(text, opts) {
    opts = opts || {};
    text = cleanText(text);
    if (!text) return;
    stop();
    var my = token;
    markSpeaking(opts.el);
    try {
      if (isSingleWord(text) && !opts.slow) {
        if (settings.source === 'auto') {
          var url = await fetchMp3Url(text);
          if (my !== token) return;
          if (url && (await playMp3(url, settings.rate))) return;
          if (my !== token) return;
        }
        await speakTTS(text, opts);
      } else {
        // Фразы и медленный режим — всегда нейроголос (естественно и без задержек сети)
        await speakTTS(text, opts);
      }
    } finally {
      if (my === token) clearSpeakingMark();
    }
  }

  async function speakForms(forms, opts) {
    opts = opts || {};
    stop();
    var my = token;
    markSpeaking(opts.el);
    try {
      for (var i = 0; i < forms.length; i++) {
        if (my !== token) return;
        // was/were → два отдельных куска с паузой
        var variants = String(forms[i]).split('/').map(function (s) { return cleanText(s); }).filter(Boolean);
        for (var j = 0; j < variants.length; j++) {
          if (my !== token) return;
          var w = variants[j];
          if (settings.source === 'auto' && isSingleWord(w) && !opts.slow) {
            var url = await fetchMp3Url(w);
            if (my !== token) return;
            if (url && (await playMp3(url, settings.rate))) continue;
            if (my !== token) return;
          }
          await speakTTS(w, opts);
        }
      }
    } finally {
      if (my === token) clearSpeakingMark();
    }
  }

  function speakVerbsArg(v1, v2, v3) {
    return speakForms([v1, v2, v3], {});
  }

  // ── Делегирование кликов по data-speak / data-speak-verbs ─────────
  document.addEventListener('click', function (e) {
    var btnV = e.target.closest ? e.target.closest('[data-speak-verbs]') : null;
    if (btnV) {
      e.preventDefault(); e.stopPropagation();
      var parts = (btnV.getAttribute('data-speak-verbs') || '').split('|');
      speakForms(parts, { el: btnV });
      return;
    }
    var btn = e.target.closest ? e.target.closest('[data-speak]') : null;
    if (btn) {
      e.preventDefault(); e.stopPropagation();
      speak(btn.getAttribute('data-speak') || '', {
        el: btn,
        slow: btn.hasAttribute('data-speak-slow')
      });
    }
  }, true); // capture — перехватываем раньше родительских onclick

  // ── Панель настроек (если есть в разметке) ────────────────────────
  function refreshSettingsUI() {
    var status = document.getElementById('audioVoiceStatus');
    if (status) status.textContent = voiceStatusText();
    document.querySelectorAll('[data-audio-accent]').forEach(function (b) {
      var on = b.getAttribute('data-audio-accent') === settings.accent;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var rateSel = document.getElementById('audioRateSelect');
    if (rateSel) rateSel.value = String(settings.rate);
    var srcSel = document.getElementById('audioSourceSelect');
    if (srcSel) srcSel.value = settings.source;
  }

  function bindSettingsUI() {
    document.querySelectorAll('[data-audio-accent]').forEach(function (b) {
      b.addEventListener('click', function () {
        settings.accent = b.getAttribute('data-audio-accent');
        saveSettings(); refreshSettingsUI();
        speak(settings.accent === 'en-GB' ? 'Hello! Turn left at the corner.' : 'Hello! Turn left at the corner.', {});
      });
    });
    var rateSel = document.getElementById('audioRateSelect');
    if (rateSel) rateSel.addEventListener('change', function () {
      settings.rate = parseFloat(rateSel.value) || 0.92;
      saveSettings(); refreshSettingsUI();
    });
    var srcSel = document.getElementById('audioSourceSelect');
    if (srcSel) srcSel.addEventListener('change', function () {
      settings.source = srcSel.value === 'neural' ? 'neural' : 'auto';
      saveSettings(); refreshSettingsUI();
    });
    var testBtn = document.getElementById('audioTestBtn');
    if (testBtn) testBtn.addEventListener('click', function () { speak('Hello! Turn left at the corner.', { el: testBtn }); });
    var stopBtn = document.getElementById('audioStopBtn');
    if (stopBtn) stopBtn.addEventListener('click', stop);
    refreshSettingsUI();
  }

  // Голоса в Chrome/Edge подгружаются асинхронно
  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = function () { refreshSettingsUI(); };
    setTimeout(refreshSettingsUI, 400);
    setTimeout(refreshSettingsUI, 1500);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindSettingsUI);
  } else {
    bindSettingsUI();
  }

  // ── Экспорт ────────────────────────────────────────────────────────
  window.ENAudio = {
    speak: speak,
    speakSlow: function (text, opts) { opts = opts || {}; opts.slow = true; return speak(text, opts); },
    speakWord: function (word, opts) { return speak(word, opts || {}); },
    speakForms: speakForms,
    speakVerbForms: speakVerbsArg,
    stop: stop,
    getSettings: function () { return Object.assign({}, settings); },
    pickVoice: function () { return pickVoice(settings.accent); }
  };
  // Совместимость со старыми вызовами во всех файлах приложения
  window.speakText = function (text) { return speak(text, {}); };
  window.speakSlow = function (text) { return speak(text, { slow: true }); };
  window.speakVerbForms = function (v1, v2, v3) { return speakForms([v1, v2, v3], {}); };
  window.speakWord = function (text, lang, rate) {
    return speak(text, { accent: lang || settings.accent, rate: rate || settings.rate });
  };
})();
