// ═══════════════════════════════════════════════════════════════════
// course-data.js — структура курса «🚀 План» (что за чем учить)
// ───────────────────────────────────────────────────────────────────
// Курс не добавляет новых данных: он только выстраивает уже
// существующие блоки приложения в понятную последовательность.
// Каждый шаг — 2–4 задания, которые открывают нужную вкладку
// с нужными настройками (см. RUN в course-app.js).
//
// Типы заданий (action):
//   study         → «Проверка знаний» с пресетом источника
//   dictation     → «Диктант» с пресетом банка
//   speech        → «Произношение» с пресетом режима
//   constructions → «Конструкции» с фильтром по группе A–N
//   table         → «Мои таблицы» → конкретная таблица
//   quiz          → «Тест» (можно с категорией)
//   today         → «Сегодня»: повторение по SRS
//   goto          → просто открыть вкладку
// ═══════════════════════════════════════════════════════════════════

const COURSE_STAGES = [
  { n:1, title:'Фундамент', emoji:'🧱', note:'слова, порядок слов, am/is/are · do/does' },
  { n:2, title:'Каркас: времена', emoji:'⏳', note:'Present, Past, вопросы, спряжение' },
  { n:3, title:'Быт и слова', emoji:'💬', note:'фразы, числа, предлоги, there is' },
  { n:4, title:'Модальные и конструкции', emoji:'🎁', note:'can have, could have, to / -ing, каузатив' },
  { n:5, title:'Точность', emoji:'🎯', note:'пассив, условные, косвенная речь, фразовые' },
  { n:6, title:'Свобода', emoji:'🚀', note:'инверсия, cleft, аудирование, рассказы' }
];

const COURSE_STEPS = [
  /* ── Этап 1 · Фундамент ─────────────────────────────────────────── */
  { id:'s1', stage:1, title:'50 самых нужных слов', min:8,
    why:'Без словарного запаса не работает ничего. Начинаем с частотных слов A1 — их видно и слышно везде.',
    tasks:[
      { label:'Карточки: словарь A1', action:'study', preset:{ source:'dictionary', view:'trainer', direction:'enru', sort:'az', count:'20' } },
      { label:'Диктант: слова', action:'dictation', preset:{ bank:'words', size:10 } },
      { label:'Произношение: слова', action:'speech', preset:{ mode:'words' } }
    ]},
  { id:'s2', stage:1, title:'Порядок слов: S + V + O', min:7,
    why:'Английское предложение держится на порядке слов. Пять базовых схем закрывают половину бытовых фраз.',
    tasks:[
      { label:'Конструкции: базовые (A)', action:'constructions', group:'A' },
      { label:'Диктант: предложения', action:'dictation', preset:{ bank:'constructions', size:10 } },
      { label:'Конструктор предложений', action:'goto', goto:'tab12' },
      { label:'Перевод: скажи по-английски', action:'translate', preset:{ mode:'phrases', size:5 } }
    ]},
  { id:'s3', stage:1, title:'am · is · are и do · does', min:8,
    why:'Это два «двигателя» английского: связка be и вспомогательный do. Без них не будет ни вопросов, ни отрицаний.',
    tasks:[
      { label:'Шпаргалки: вспомогательные глаголы', action:'goto', goto:'tab19' },
      { label:'Тренировка по шпаргалкам', action:'cheats-train' },
      { label:'Произношение: фразы', action:'speech', preset:{ mode:'phrases' } }
    ]},
  { id:'s4', stage:1, title:'Проверка фундамента', min:10,
    why:'Закрепляем: повторяем то, что уже всплывало в памяти, и проверяем себя тестом.',
    tasks:[
      { label:'Повторить по SRS', action:'today', n:10 },
      { label:'Тест', action:'quiz' }
    ]},

  /* ── Этап 2 · Времена ──────────────────────────────────────────── */
  { id:'s5', stage:2, title:'Present Simple', min:8,
    why:'Самое частое время: привычки, факты, расписания. Основа всех остальных времён.',
    tasks:[
      { label:'12 времён: Present Simple', action:'goto', goto:'tab3' },
      { label:'Карточки: времена', action:'study', preset:{ source:'tenses', view:'trainer', count:'15' } },
      { label:'Диктант: предложения', action:'dictation', preset:{ bank:'sentences', size:10 } }
    ]},
  { id:'s6', stage:2, title:'Past Simple и V2', min:9,
    why:'Рассказ о вчерашнем дне требует второй формы глагола — самой частой ошибки новичков.',
    tasks:[
      { label:'Глаголы V1 → V2 → V3', action:'goto', goto:'tab2' },
      { label:'Карточки: глаголы', action:'study', preset:{ source:'verbs', view:'trainer', direction:'enru', count:'20' } },
      { label:'Диктант: предложения', action:'dictation', preset:{ bank:'sentences', size:10 } },
      { label:'Перевод: предложения', action:'translate', preset:{ mode:'sentences', size:5 } }
    ]},
  { id:'s7', stage:2, title:'Вопрос и отрицание', min:8,
    why:'Уметь спросить — половина общения. Схема: вспомогательный → подлежащее → глагол.',
    tasks:[
      { label:'Конструктор: построй вопрос', action:'goto', goto:'tab12' },
      { label:'Тест', action:'quiz' },
      { label:'Избранное: повтори свои фразы', action:'goto', goto:'tab15' }
    ]},
  { id:'s8', stage:2, title:'Спряжение во всех 12 временах', min:10,
    why:'Один глагол — двенадцать форм. Тренажёр показывает систему целиком, а не по кусочкам.',
    tasks:[
      { label:'Спряжение: тренажёр', action:'goto', goto:'tab17' },
      { label:'Повторить по SRS', action:'today', n:15 },
      { label:'Произношение: предложения', action:'speech', preset:{ mode:'sentences' } }
    ]},

  /* ── Этап 3 · Быт и слова ──────────────────────────────────────── */
  { id:'s9', stage:3, title:'300 фраз: приветствия и просьбы', min:9,
    why:'Готовые фразы дают быстрый результат: сказал — тебя поняли. Учим целиком, а не по словам.',
    tasks:[
      { label:'Фразы', action:'goto', goto:'tab8' },
      { label:'Карточки: фразы', action:'study', preset:{ source:'phrases', view:'trainer', direction:'enru', count:'20' } },
      { label:'Диктант: фразы', action:'dictation', preset:{ bank:'phrases', size:10 } },
      { label:'Перевод: фразы про быт', action:'translate', preset:{ mode:'phrases', size:5 } }
    ]},
  { id:'s10', stage:3, title:'Числа, время, даты', min:7,
    why:'Цены, телефоны, время встречи — числа нужны каждый день и звучат не так, как пишутся.',
    tasks:[
      { label:'Числа: как формируются', action:'goto', goto:'tab20' },
      { label:'Диктант: слова', action:'dictation', preset:{ bank:'words', size:10 } }
    ]},
  { id:'s11', stage:3, title:'25 базовых предлогов', min:8,
    why:'at / on / in / for / by — самая частая точка ошибок. Одна таблица закрывает 80% случаев.',
    tasks:[
      { label:'Таблица: 25 предлогов', action:'table', id:'preps25' },
      { label:'Карточки: предлоги', action:'study', preset:{ source:'preps', view:'trainer', count:'15' } },
      { label:'Предлоги: сценки', action:'goto', goto:'tab1' }
    ]},
  { id:'s12', stage:3, title:'there is / there are, it is', min:7,
    why:'«Есть ли…», «находится…», «легко сделать…» — это отдельные конструкции, а не перевод слов.',
    tasks:[
      { label:'Конструкции: there is / it is (E)', action:'constructions', group:'E' },
      { label:'Диктант: предложения', action:'dictation', preset:{ bank:'sentences', size:10 } }
    ]},

  /* ── Этап 4 · Модальные и конструкции ─────────────────────────── */
  { id:'s13', stage:4, title:'can, can\'t, have to', min:8,
    why:'Умение, разрешение, обязанность. Дальше из этого вырастает вся группа «can have» — 20 моделей.',
    tasks:[
      { label:'Конструкции: can have (B)', action:'constructions', group:'B' },
      { label:'Карточки: глаголы', action:'study', preset:{ source:'verbs', view:'trainer', count:'15' } },
      { label:'Произношение: фразы', action:'speech', preset:{ mode:'phrases' } },
      { label:'Перевод: свои варианты', action:'translate', preset:{ mode:'sentences', size:5 } }
    ]},
  { id:'s14', stage:4, title:'Догадки о прошлом: could / must / should have', min:9,
    why:'«Мог бы», «должно быть», «не может быть» — то, что делает речь живой, а не учебной.',
    tasks:[
      { label:'Конструкции: модальные (C)', action:'constructions', group:'C' },
      { label:'Диктант: предложения', action:'dictation', preset:{ bank:'constructions', size:10 } }
    ]},
  { id:'s15', stage:4, title:'Инфинитив и -ing', min:9,
    why:'want to go / enjoy reading — самая частая развилка после глагола.',
    tasks:[
      { label:'Конструкции: инфинитив и герундий (G)', action:'constructions', group:'G' },
      { label:'Карточки: предложения', action:'study', preset:{ source:'sentences', view:'trainer', count:'20' } }
    ]},
  { id:'s16', stage:4, title:'Каузатив: have / get / make / let', min:8,
    why:'«Подстригся», «заставил», «позволил» — по-русски одно слово, по-английски другая схема.',
    tasks:[
      { label:'Конструкции: каузативные (F)', action:'constructions', group:'F' },
      { label:'Произношение: предложения', action:'speech', preset:{ mode:'sentences' } }
    ]},
  { id:'s17', stage:4, title:'Проверка этапа', min:10,
    why:'Смешанная проверка: всё, что прошли, должно всплывать без подсказки.',
    tasks:[
      { label:'Повторить по SRS', action:'today', n:20 },
      { label:'Тест', action:'quiz' },
      { label:'Мои слабые места', action:'goto', goto:'tab23' }
    ]},

  /* ── Этап 5 · Точность ─────────────────────────────────────────── */
  { id:'s18', stage:5, title:'Пассив: be + V3', min:8,
    why:'«Дом строится», «письмо отправлено» — без пассива не прочитать ни новости, ни инструкцию.',
    tasks:[
      { label:'Конструкции: пассив (I)', action:'constructions', group:'I' },
      { label:'Диктант: предложения', action:'dictation', preset:{ bank:'sentences', size:10 } }
    ]},
  { id:'s19', stage:5, title:'Условные и wish', min:9,
    why:'if + present / past / past perfect — три степени нереальности, которые нужны в любом разговоре.',
    tasks:[
      { label:'Конструкции: условные (H)', action:'constructions', group:'H' },
      { label:'Карточки: предложения', action:'study', preset:{ source:'sentences', view:'trainer', count:'20' } },
      { label:'Перевод: условные по-русски', action:'translate', preset:{ mode:'stories', size:5 } }
    ]},
  { id:'s20', stage:5, title:'Косвенная речь', min:8,
    why:'Пересказать чужой вопрос или просьбу — навык, который сразу заметен в речи.',
    tasks:[
      { label:'Конструкции: reported speech (N)', action:'constructions', group:'N' },
      { label:'Произношение: фразы', action:'speech', preset:{ mode:'phrases' } }
    ]},
  { id:'s21', stage:5, title:'Фразовые глаголы и фиксированные предлоги', min:10,
    why:'take off, depend on, afraid of — то, что отличает «правильно» от «естественно».',
    tasks:[
      { label:'Шпаргалки: фразовые глаголы', action:'goto', goto:'tab19' },
      { label:'Карточки: фиксированные предлоги', action:'study', preset:{ source:'fixedpreps', view:'trainer', count:'20' } },
      { label:'Таблицы: подборка', action:'goto', goto:'tab18' }
    ]},

  /* ── Этап 6 · Свобода ──────────────────────────────────────────── */
  { id:'s22', stage:6, title:'Инверсия и cleft sentences', min:9,
    why:'Never have I… / It was Tom who… — эмфаза для уровня B1+. Нужна в письме и на экзаменах.',
    tasks:[
      { label:'Конструкции: инверсия (K)', action:'constructions', group:'K' },
      { label:'Конструкции: cleft (L)', action:'constructions', group:'L' },
      { label:'Произношение: предложения', action:'speech', preset:{ mode:'sentences' } }
    ]},
  { id:'s23', stage:6, title:'Аудирование: длинные фразы', min:10,
    why:'Понимать на слух длинное — отдельный навык. Диктант по длинным предложениям тренирует именно его.',
    tasks:[
      { label:'Диктант: длинные (9+ слов)', action:'dictation', preset:{ bank:'sentences', size:10, diff:'long' } },
      { label:'Диктант: фразы', action:'dictation', preset:{ bank:'phrases', size:10 } }
    ]},
  { id:'s24', stage:6, title:'Рассказы и финальный тест', min:12,
    why:'Финальная проверка: читаем настоящий текст и проверяем себя по всему курсу.',
    tasks:[
      { label:'Рассказы A1–B2', action:'goto', goto:'tab4' },
      { label:'Повторить по SRS', action:'today', n:20 },
      { label:'Тест', action:'quiz' },
      { label:'Перевод: микс на прощание', action:'translate', preset:{ mode:'mixed', size:10 } }
    ]}
];
