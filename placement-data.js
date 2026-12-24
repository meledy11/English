// ═══════════════════════════════════════════════════════════════════
// placement-data.js — входной тест «где я сейчас» (A1 → B2)
// ───────────────────────────────────────────────────────────────────
// 16 вопросов: по 4 на уровень. Нужен, чтобы курс не начинался
// с шага 1 у того, кто уже знает базу: тест ставит «🚀 План»
// на подходящий шаг (см. PLACEMENT_START в course-app.js).
//
// opts — 4 варианта, a — индекс верного, why — объяснение по-русски.
// ═══════════════════════════════════════════════════════════════════

const PLACEMENT = [
  /* ── A1 ─────────────────────────────────────────────────────────── */
  { level:'A1', q:'I ___ a student.', opts:['am','is','are','be'], a:0,
    why:'С «I» всегда am: I am / I’m.' },
  { level:'A1', q:'She ___ to school every day.', opts:['go','goes','going','gone'], a:1,
    why:'He / she / it в Present Simple получают -s: she goes.' },
  { level:'A1', q:'There ___ two cats on the sofa.', opts:['is','are','be','was'], a:1,
    why:'There are — с множественным числом (two cats).' },
  { level:'A1', q:'___ you like coffee?', opts:['Do','Does','Are','Is'], a:0,
    why:'Вопрос в Present Simple с you строится через Do.' },

  /* ── A2 ─────────────────────────────────────────────────────────── */
  { level:'A2', q:'Yesterday I ___ to the cinema.', opts:['go','went','gone','going'], a:1,
    why:'Yesterday → Past Simple: go → went.' },
  { level:'A2', q:'She is ___ than her sister.', opts:['tall','taller','the tallest','most tall'], a:1,
    why:'Сравниваем двоих → сравнительная степень: taller.' },
  { level:'A2', q:'I ___ my homework already.', opts:['do','did','have done','doing'], a:2,
    why:'Already — маркер Present Perfect: have done.' },
  { level:'A2', q:'Look! It ___.', opts:['rains','is raining','rained','rain'], a:1,
    why:'«Look!» — действие прямо сейчас → Present Continuous.' },

  /* ── B1 ─────────────────────────────────────────────────────────── */
  { level:'B1', q:'If it ___ tomorrow, we’ll stay at home.', opts:['rains','will rain','rained','raining'], a:0,
    why:'1st conditional: после if — Present Simple, не will.' },
  { level:'B1', q:'He asked me where I ___.', opts:['live','lived','do live','living'], a:1,
    why:'Косвенная речь: время сдвигается назад → lived.' },
  { level:'B1', q:'The letter ___ yesterday.', opts:['sent','was sent','is sent','sends'], a:1,
    why:'Пассив в прошлом: was + V3 → was sent.' },
  { level:'B1', q:'I’m looking forward to ___ you.', opts:['see','seeing','saw','be seen'], a:1,
    why:'look forward to + -ing: to здесь предлог.' },

  /* ── B2 ─────────────────────────────────────────────────────────── */
  { level:'B2', q:'She must ___ the news already.', opts:['hear','have heard','heard','hearing'], a:1,
    why:'Догадка о прошлом: must have + V3.' },
  { level:'B2', q:'Hardly ___ when the phone rang.', opts:['I had sat down','had I sat down','I sat down','did I sit down'], a:1,
    why:'После hardly в начале — инверсия: had I sat down.' },
  { level:'B2', q:'___ harder, he would have passed the exam.', opts:['If he studied','Had he studied','If he studies','He had studied'], a:1,
    why:'3rd conditional без if: Had he studied… = If he had studied…' },
  { level:'B2', q:'It was in Paris ___ we first met.', opts:['that','where','which','what'], a:0,
    why:'Cleft sentence: It was … that … — выделяем обстоятельство.' }
];

// с какого шага курса начинать при каждом уровне
const PLACEMENT_START = {
  A1: { step:'s1',  text:'Стартуем с самого начала: слова, порядок слов, am/is/are.' },
  A2: { step:'s5',  text:'База есть — идём в времена: Present Simple, Past Simple, вопросы.' },
  B1: { step:'s13', text:'Основы уверенные — переходим к модальным и конструкциям.' },
  B2: { step:'s18', text:'Сильный уровень — берём точность: пассив, условные, косвенная речь.' }
};
