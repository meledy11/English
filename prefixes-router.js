// ═══════════════════════════════════════════════════════════
// prefixes-router.js — ГЛАВНЫЙ РОУТЕР
// ═══════════════════════════════════════════════════════════

const MEGA_NAV = [
    { id: 'all',        emoji: '📚', label: 'Все' },
    // ↪ перенесено в 📌 Шпаргалки (дубль): { id: 'builder',    emoji: '🏗️', label: 'Конструктор слов' },
    // ↪ перенесено в 📌 Шпаргалки (дубль): { id: 'cheatsheet', emoji: '📋', label: 'Справочник' },
    // ↪ перенесено в 📌 Шпаргалки (дубль): { id: 'chains',     emoji: '🔗', label: 'Цепочки' },
    { id: 'flipcards',  emoji: '🎴', label: 'Карточки' },
    { id: 'rules',      emoji: '📏', label: 'Правила' },
    { id: 'trainer',    emoji: '🎯', label: 'Тренажёр' },
    { id: 'mistakes',   emoji: '🚫', label: 'Ошибки' },
    { id: 'drill',      emoji: '🔊', label: 'Озвучка' },
    { id: 'power',      emoji: '💪', label: 'Топ-100' },
    { id: 'stories',    emoji: '📖', label: 'Мини-истории' },
    // ↪ переехало в 🎯 Проверка (общий раздел): { id: 'dictation',  emoji: '✍️', label: 'Диктант' },
    { id: 'essayb',     emoji: '📝', label: 'Конструктор эссе' },
    // ↪ перенесено в 📌 Шпаргалки (дубль): { id: 'affixmap',   emoji: '🗺️', label: 'Карта аффиксов' },
    // ↪ перенесено в 📌 Шпаргалки (дубль): { id: 'families',   emoji: '👨‍👩‍👧', label: 'Семьи слов' },
    { id: 'opposites',  emoji: '⚖️', label: 'Антонимы' },
    { id: 'converter',  emoji: '🔀', label: 'Конвертер' },
    // ↪ переехало в 🎯 Проверка (общий раздел): { id: 'quizzes',    emoji: '🧩', label: 'Квизы' },
    { id: 'dialogues',  emoji: '💬', label: 'Диалоги' },
    { id: 'hooks',      emoji: '🎨', label: 'Мнемо' },
    { id: 'quicktips',  emoji: '⚡', label: 'Быстро' },
    { id: 'wordofday',  emoji: '📅', label: 'Слово дня' },
    { id: 'path',       emoji: '🗺️', label: 'Маршрут' }
];

function renderMegaNav() {
    const active = MEGA_NAV.find(n => n.id === currentPrefixType);
    let html = `<div class="memory-hack" style="background:#e8f0d4;border-left-color:#6b8e23;margin-bottom:14px;padding:14px;">
        <div style="font-weight:bold;margin-bottom:10px;color:#3d2b1a;">🎓 Мега-пак изучения ${active && active.id !== 'all' ? '· <span style="color:#6b8e23;">' + active.label + '</span>' : ''}</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">`;
    MEGA_NAV.forEach(n => {
        const isAct = n.id === currentPrefixType;
        html += `<button onclick="switchMegaTab('${n.id}')" style="background:${isAct ? '#6b8e23' : '#fff6e8'};color:${isAct ? 'white' : '#3d2b1a'};border:1px solid #c49a6c;padding:6px 12px;border-radius:20px;font-size:.78rem;cursor:pointer;font-family:Georgia,serif;font-weight:${isAct ? 'bold' : 'normal'};">${n.emoji} ${n.label}</button>`;
    });
    html += `</div></div>`;
    return html;
}
function switchMegaTab(id) {
    currentPrefixType = id;
    if (typeof renderPrefixNav === 'function') renderPrefixNav();
    renderPrefixes();
}

function toggleRootLearned(root) {
  const idx = learnedRoots.indexOf(root);
  if (idx >= 0) learnedRoots.splice(idx, 1); else learnedRoots.push(root);
  localStorage.setItem('learnedRoots', JSON.stringify(learnedRoots));
  renderPrefixes();
}

// renderPrefixes(), toggleRootLearned() и весь роутинг живут в index.html —
// здесь была устаревшая копия, которая перезаписывала актуальный рендер.


function searchPrefixes() {
  const clearBtn = document.getElementById('clearPrefixSearchBtn');
  const input = document.getElementById('prefixSearchInput');
  if (clearBtn && input) clearBtn.style.display = input.value ? 'flex' : 'none';
  renderPrefixes();
}
