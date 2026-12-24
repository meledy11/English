/* ═══════════════════════════════════════════════════════════════
   🎓 ИИ-УЧИТЕЛЬ · программа «Лесенка»
   12 уроков от полного нуля (A1) к уверенной базе (B1).
   Каждый урок — самодостаточный: объяснение, таблица, лайфхаки,
   ловушки, слова, фразы для микрофона, диктант и упражнения.
   ═══════════════════════════════════════════════════════════════ */
var TEACHER_LESSONS = [

/* ── УРОК 1 ─────────────────────────────────────────────────── */
{
  id: "l1", emoji: "👋", level: "A1", mins: 12, tag: "Первые фразы",
  title: "Я есть! Местоимения и am / is / are",
  goal: "Здороваться, представляться и строить первые фразы: I am…, You are…, He is…",
  anchor: "🪝 <b>Якорь:</b> глагол <b>be</b> (быть) — как хамелеон: для каждого героя надевает свою маску: <b>I → am, he/she/it → is, you/we/they → are</b>. Русский «есть» мы чаще пропускаем («Я студент»), а англичанин без этой связки фразу не построит.",
  blocks: [
    { h: "Шаг 1. Герои предложения — местоимения", p: "Чтобы сказать «я, ты, он…», нужны личные местоимения:<br><b>I</b> [ай] — я &nbsp;·&nbsp; <b>you</b> [ю] — ты/вы &nbsp;·&nbsp; <b>he</b> [хи] — он &nbsp;·&nbsp; <b>she</b> [ши] — она &nbsp;·&nbsp; <b>it</b> [ит] — оно (предмет/животное) &nbsp;·&nbsp; <b>we</b> [ви] — мы &nbsp;·&nbsp; <b>they</b> [зей] — они." },
    { h: "Шаг 2. Три маски глагола be", p: "У be в настоящем времени всего три формы: <b>am / is / are</b>. Запомни пару герой → маска — и предложения собираются как конструктор." },
    { h: "Шаг 3. Как это звучит в жизни", p: "В быстрой речи формы сливаются и сокращаются: <b>I am = I’m</b> [айм], <b>you are = you’re</b> [юа], <b>he is = he’s</b> [хиз]. Эти сокращения — норма в разговоре и письме друзьям." }
  ],
  table: {
    cap: "Таблица: местоимение + be + пример",
    head: ["Кто", "be", "Сокращение", "Пример", "Перевод"],
    rows: [
      ["I", "am", "I’m", "I am Alex.", "Я Алекс."],
      ["you", "are", "you’re", "You are my friend.", "Ты мой друг."],
      ["he", "is", "he’s", "He is a doctor.", "Он врач."],
      ["she", "is", "she’s", "She is happy.", "Она счастлива."],
      ["it", "is", "it’s", "It is a cat.", "Это кот."],
      ["we", "are", "we’re", "We are students.", "Мы студенты."],
      ["they", "are", "they’re", "They are at home.", "Они дома."]
    ]
  },
  rules: [
    "Порядок железный: <b>Кто → be → что/кто</b>: She is a teacher. (Нельзя «Is she a teacher» в обычном утверждении — это уже вопрос.)",
    "Отрицание: добавь <b>not</b>: I am <b>not</b> tired. He <b>isn’t</b> here. We <b>aren’t</b> late.",
    "Вопрос: be выезжает вперёд: <b>Are</b> you ready? — Yes, I am. / No, I’m not.",
    "Короткий ответ повторяет be: Yes, she <b>is</b>. (Нельзя: Yes, she does — это будет из другого времени.)"
  ],
  traps: [
    "Русское «я студент» без глагола → по-английски обязательно <b>I am a student</b> (артикль a тоже нужен про профессию).",
    "it — не только «оно»: так говорят про погоду и время: <b>It is cold. It is 5 o’clock.</b>",
    "you переводится и «ты», и «вы» — форма be от этого не меняется: you are."
  ],
  links: [
    { tab: "tab6", label: "📋 Таблица глаголов" },
    { tab: "tab30", label: "🗣 ИИ-собеседник: поздороваться в кофейне" }
  ],
  words: [
    { en: "hello", ru: "привет" }, { en: "name", ru: "имя" }, { en: "friend", ru: "друг" },
    { en: "student", ru: "студент" }, { en: "teacher", ru: "учитель" }, { en: "today", ru: "сегодня" }
  ],
  speak: [
    { en: "Hello! My name is Alex.", ru: "Привет! Меня зовут Алекс." },
    { en: "I am from Russia.", ru: "Я из России." },
    { en: "Nice to meet you.", ru: "Приятно познакомиться." },
    { en: "How are you today?", ru: "Как ты сегодня?" }
  ],
  dictation: [
    "I am a student.",
    "She is my friend.",
    "We are at home.",
    "It is a big cat.",
    "They are happy today."
  ],
  drills: [
    { k: "choose", q: "My name ___ Tom.", opts: ["am", "is", "are", "be"], a: 1, why: "My name = оно (it), поэтому is: My name is Tom." },
    { k: "fill", q: "I ___ from Moscow.", a: "am", alts: ["'m"], why: "С I всегда используется am." },
    { k: "fill", q: "They ___ my parents.", a: "are", alts: ["'re"], why: "They (они) → are." },
    { k: "ruen", ru: "Она учитель.", a: "She is a teacher", alts: ["she's a teacher"], why: "she → is; про профессию нужен артикль a." },
    { k: "choose", q: "Выбери правильный вопрос:", opts: ["You are ready?", "Are you ready?", "Is you ready?", "Be you ready?"], a: 1, why: "В вопросе be встаёт перед подлежащим: Are you ready?" }
  ]
},

/* ── УРОК 2 ─────────────────────────────────────────────────── */
{
  id: "l2", emoji: "🎩", level: "A1", mins: 12, tag: "Артикли и мой/твой",
  title: "Волшебные a / an / the и my / your",
  goal: "Говорить «это книга / книга интересная», «мой друг / твой дом» без страха артиклей",
  anchor: "🪝 <b>Якорь:</b> <b>a/an</b> — это палец, показывающий «один из многих, любой» (a cat = какой-то кот). <b>the</b> — палец, тыкающий точно в известный предмет («тот самый кот, про которого мы говорим»).",
  blocks: [
    { h: "Шаг 1. a или an — решает звук, а не буква", p: "<b>a</b> — перед согласным звуком: a dog, a teacher, a university (университет звучит как <b>ю</b> — согласный!). <b>an</b> — перед гласным звуком: an apple, an hour (час — h не произносится!), an honest boy." },
    { h: "Шаг 2. the — когда предмет известен", p: "the ставится, когда собеседник понимает, о каком именно предмете речь: ты уже упоминал его или он единственный в мире: <b>I have a bag. The bag is black.</b> (Сначала «какая-то сумка», потом «эта сумка».) <b>The sun</b>, <b>the Moon</b> — единственные." },
    { h: "Шаг 3. Мой / твой / его — притяжательные", p: "У каждого героя есть свой «хозяин»: <b>I → my</b> (мой), <b>you → your</b> (твой/ваш), <b>he → his</b> (его), <b>she → her</b> (её), <b>we → our</b> (наш), <b>they → their</b> (их). После них артикль НЕ нужен: my book (не «the my book»)." }
  ],
  table: {
    cap: "Таблица: притяжательные местоимения",
    head: ["Кто", "Притяжательное", "Пример", "Перевод"],
    rows: [
      ["I", "my", "my phone", "мой телефон"],
      ["you", "your", "your idea", "твоя идея"],
      ["he", "his", "his brother", "его брат"],
      ["she", "her", "her bag", "её сумка"],
      ["we", "our", "our city", "наш город"],
      ["they", "their", "their children", "их дети"]
    ]
  },
  rules: [
    "a/an считай переводом слова «один»: a cup of tea = чашка чая (одна).",
    "the не переводится, но показывает «конкретный, известный» предмет.",
    "Притяжательное и артикль вместе не живут: <b>my friend</b>, а не «the my friend».",
    "Перед именами, странами, городами артикль обычно не нужен: London, Anna, Russia."
  ],
  traps: [
    "an hour, an honour — h молчит, ориентируйся на звук.",
    "a university, a European — буква гласная, а звук начинается с [j] (согласный).",
    "his = его, her = её; не путай: <b>his</b> book (он), <b>her</b> book (она).",
    "their (их) звучит как there (там) — на письме разные слова."
  ],
  links: [
    { cheat: "core", label: "📌 Шпаргалки: ядро языка" }
  ],
  words: [
    { en: "book", ru: "книга" }, { en: "apple", ru: "яблоко" }, { en: "phone", ru: "телефон" },
    { en: "hour", ru: "час" }, { en: "friend", ru: "друг" }, { en: "city", ru: "город" }
  ],
  speak: [
    { en: "This is an apple.", ru: "Это яблоко." },
    { en: "I have a book. The book is interesting.", ru: "У меня есть книга. Книга интересная." },
    { en: "What is your name?", ru: "Как тебя зовут?" },
    { en: "Their children are small.", ru: "Их дети маленькие." }
  ],
  dictation: [
    "I have a cat.",
    "An apple a day.",
    "My name is Anna.",
    "The sun is yellow.",
    "Her bag is new."
  ],
  drills: [
    { k: "choose", q: "She is ___ doctor.", opts: ["a", "an", "the", "—"], a: 0, why: "Профессия впервые, согласный звук → a doctor." },
    { k: "choose", q: "I wait for ___ hour.", opts: ["a", "an", "the", "—"], a: 1, why: "hour начинается с гласного звука (h немая) → an." },
    { k: "fill", q: "I have a pen. ___ pen is blue.", a: "The", alts: ["the"], why: "Второе упоминание конкретного предмета → the." },
    { k: "ruen", ru: "Это мой друг.", a: "This is my friend", alts: ["it is my friend"], why: "this is — «это»; притяжательное my без артикля." },
    { k: "choose", q: "Выбери правильное:", opts: ["She is my sister.", "She is the my sister.", "She is a my sister.", "She my is sister."], a: 0, why: "Притяжательное my не требует артикля, порядок слов прямой." }
  ]
},

/* ── УРОК 3 ─────────────────────────────────────────────────── */
{
  id: "l3", emoji: "🔢", level: "A1", mins: 11, tag: "Множественное число",
  title: "Один — много: -s / -es и this → these",
  goal: "Образовывать множественное число и показывать предметы: this book → these books",
  anchor: "🪝 <b>Якорь:</b> англичанин к «множеству» почти всегда прицепляет хвостик <b>-s</b>. Как попугай: один cat — много cat<b>s</b>. Особые компании получают хвостик <b>-es</b> (после шипящих), а некоторые слова — собственные странные формы (их просто запоминаем).",
  blocks: [
    { h: "Шаг 1. Правило большинства", p: "Просто добавь <b>-s</b>: book → books, cat → cats, friend → friends. После глухих звуков -s читается как [s] (books), после звонких и гласных — как [z] (dogs, pens)." },
    { h: "Шаг 2. Особые хвостики", p: "После <b>s, ss, x, ch, sh, o</b> добавляем <b>-es</b>: bus → buses, box → boxes, watch → watches, day? Нет — day → days (гласная+y). Но: city → cit<b>ies</b> (согласная + y: y меняется на i + es)." },
    { h: "Шаг 3. Неправильные братцы", p: "Эти слова не любят -s, у них свои формы:<br>man → m<b>e</b>n (мужчина → мужчины), woman → wom<b>e</b>n, child → childr<b>en</b>, person → p<b>e</b>ople, tooth → t<b>ee</b>th, foot → f<b>ee</b>t, mouse → m<b>i</b>ce." },
    { h: "Шаг 4. Этот → эти", p: "<b>this</b> (этот, рядом) → <b>these</b> (эти); <b>that</b> (тот, далеко) → <b>those</b> (те). Согласуй с существительным: this book — these books; that cat — those cats." }
  ],
  table: {
    cap: "Таблица: множественное число",
    head: ["Правило", "Единственное", "Множественное"],
    rows: [
      ["обычно + -s", "cat / table", "cats / tables"],
      ["после s/x/ch/sh + -es", "bus / box / watch", "buses / boxes / watches"],
      ["согласная + y → ies", "city / baby", "cities / babies"],
      ["f/fe → ves", "knife / leaf", "knives / leaves"],
      ["особые формы", "man / child / person", "men / children / people"]
    ]
  },
  rules: [
    "this/that + единственное число (<b>this is</b>), these/those + множественное (<b>these are</b>).",
    "После these/those сам хвостик -s тоже нужен: these book<b>s</b>.",
    "Неисчисляемые слова (water, money, information, advice) -s не получают и считаются как единственное: The information <b>is</b> useful."
  ],
  traps: [
    "people уже множественное! «peoples» — только про народы.",
    "child → children (а не childs).",
    "homework и advice не имеют множественного: two pieces of advice (два совета).",
    "Новости news выглядят как множественное, но это единственное: The news <b>is</b> good."
  ],
  links: [
    { tab: "tab8", label: "💬 300 фраз с числами" },
    { tab: "tab20", label: "🔢 Числа: двадцать первый и т.д." }
  ],
  words: [
    { en: "book", ru: "книга" }, { en: "box", ru: "коробка" }, { en: "city", ru: "город" },
    { en: "child", ru: "ребёнок" }, { en: "man", ru: "мужчина" }, { en: "knife", ru: "нож" }
  ],
  speak: [
    { en: "These are my books.", ru: "Это мои книги." },
    { en: "There are two boxes on the table.", ru: "На столе две коробки." },
    { en: "Children like toys.", ru: "Дети любят игрушки." },
    { en: "Those men are doctors.", ru: "Те мужчины — врачи." }
  ],
  dictation: [
    "These are red apples.",
    "I have two boxes.",
    "The children are at school.",
    "There are five cities.",
    "Those knives are sharp."
  ],
  drills: [
    { k: "fill", q: "I see three ___ (cat).", a: "cats", why: "Три кота → обычное множественное: cat + s." },
    { k: "choose", q: "There are two ___ in the room.", opts: ["boxs", "boxes", "boxies", "box"], a: 1, why: "После x добавляется -es: boxes." },
    { k: "fill", q: "The ___ (child) are playing.", a: "children", why: "Неправильная форма: child → children." },
    { k: "ruen", ru: "Эти города большие.", a: "These cities are big", alts: ["these cities are large"], why: "these + cities (y→i+es), множественное are." },
    { k: "choose", q: "Выбери правильное:", opts: ["This books are interesting.", "These books are interesting.", "These book is interesting.", "This book are interesting."], a: 1, why: "Множественное: these books + are." }
  ]
},

/* ── УРОК 4 ─────────────────────────────────────────────────── */
{
  id: "l4", emoji: "🏃", level: "A1", mins: 13, tag: "Привычки и факты",
  title: "Present Simple: я работаю, он работает",
  goal: "Говорить о регулярных действиях и фактах: I work, she works, do you work?",
  anchor: "🪝 <b>Якорь:</b> Present Simple — это режим «всегда так». Факт (Water boils), привычка (I drink coffee every morning), расписание (The train leaves at 8). Единственная хитрость: для <b>he/she/it</b> глагол надевает хвостик <b>-s/-es</b> — как отличительный знак.",
  blocks: [
    { h: "Шаг 1. Утверждение", p: "Для I/you/we/they глагол в начальной форме: <b>I live in Moscow. They play football.</b> Для he/she/it добавляем -s/-es: <b>He live<b>s</b></b> in Moscow. She watch<b>es</b> TV. It rain<b>s</b>." },
    { h: "Шаг 2. Отрицание — помощник do/does", p: "Англичанин не говорит «I not work». Он зовёт помощника <b>do</b> (для he/she/it — <b>does</b>) и частицу not: I <b>don’t</b> work here. She <b>doesn’t</b> like coffee. ВАЖНО: после doesn’t глагол возвращается в начальную форму без -s: She doesn’t like (не «likes»)."},
    { h: "Шаг 3. Вопрос", p: "Тот же помощник выезжает вперёд: <b>Do</b> you speak English? — Yes, I do. <b>Does</b> he work? — No, he doesn’t. Вопросительное слово ставится перед помощником: Where <b>do</b> you live? What <b>does</b> she do?" },
    { h: "Шаг 4. Сигнальные слова", p: "always (всегда), usually (обычно), often (часто), sometimes (иногда), never (никогда), every day/week (каждый день/неделю), on Mondays (по понедельникам) — верные маркеры Present Simple." }
  ],
  table: {
    cap: "Таблица: Present Simple на примере work",
    head: ["Герой", "Утверждение", "Отрицание", "Вопрос"],
    rows: [
      ["I / you / we / they", "I work", "I don’t work", "Do I work?"],
      ["he / she / it", "He works", "He doesn’t work", "Does he work?"]
    ]
  },
  rules: [
    "-es после шипящих и o: go → goes, watch → watches, study → studies (согласная+y → ies).",
    "have особенный: he/she <b>has</b> (не «haves»).",
    "Частотные наречия встают перед смысловым глаголом, но после be: I <b>always drink</b> tea. She <b>is always</b> late.",
    "Короткий ответ строится на do/does: Yes, I do. / No, she doesn’t."
  ],
  traps: [
    "После does и doesn’t -s исчезает: Does he <b>live</b>? (не lives).",
    "Have → has для he/she/it: She has a car.",
    "Present Simple не для действий «прямо сейчас» — для этого есть Present Continuous (следующий урок).",
    "know, love, want, believe обычно не используются в длительной форме: I know (не «I am knowing»)."
  ],
  links: [
    { tab: "tab17", label: "🔀 Тренажёр времён" },
    { tab: "tab26", label: "✍️ Перевод RU→EN" }
  ],
  words: [
    { en: "work", ru: "работать" }, { en: "live", ru: "жить" }, { en: "like", ru: "нравиться" },
    { en: "usually", ru: "обычно" }, { en: "every day", ru: "каждый день" }, { en: "sometimes", ru: "иногда" }
  ],
  speak: [
    { en: "I work from nine to five.", ru: "Я работаю с девяти до пяти." },
    { en: "She speaks English very well.", ru: "Она очень хорошо говорит по-английски." },
    { en: "Do you drink coffee in the morning?", ru: "Ты пьёшь кофе утром?" },
    { en: "He doesn’t eat meat.", ru: "Он не ест мясо." }
  ],
  dictation: [
    "I live in a big city.",
    "She works every day.",
    "We don’t watch TV.",
    "Does he speak English?",
    "The train leaves at eight."
  ],
  drills: [
    { k: "fill", q: "My sister ___ (work) in a hospital.", a: "works", why: "she → глагол + s: works." },
    { k: "choose", q: "He ___ like fish.", opts: ["don’t", "doesn’t", "isn’t", "not"], a: 1, why: "he/she/it в отрицании → doesn’t + глагол." },
    { k: "fill", q: "___ you play the guitar?", a: "Do", alts: ["do"], why: "you → вспомогательный Do в вопросе." },
    { k: "ruen", ru: "Я не знаю ответа.", a: "I don't know the answer", alts: ["i do not know the answer"], why: "отрицание I → don’t + know; answer — с артиклем the (конкретный)." },
    { k: "choose", q: "Выбери правильное:", opts: ["Does she lives here?", "Does she live here?", "Do she live here?", "Is she live here?"], a: 1, why: "После Does основной глагол без -s: live." }
  ]
},

/* ── УРОК 5 ─────────────────────────────────────────────────── */
{
  id: "l5", emoji: "⏳", level: "A1", mins: 12, tag: "Действие сейчас",
  title: "Прямо сейчас: Present Continuous (-ing)",
  goal: "Описывать, что происходит в момент речи: I am reading, they are talking",
  anchor: "🪝 <b>Якорь:</b> Present Simple — «обычно», а Present Continuous — «прямо сейчас, процесс идёт». Формула как фото-репортаж: <b>кто + am/is/are + глагол-ING</b>. Два кадра рядом: I work (я вообще работаю) vs I am working (я сейчас за работой).",
  blocks: [
    { h: "Шаг 1. Собираем форму", p: "Берём be из Урока 1 и добавляем смысловой глагол с хвостиком <b>-ing</b>: I <b>am reading</b>. She <b>is sleeping</b>. They <b>are playing</b>." },
    { h: "Шаг 2. Как добавляется -ing (орфография)", p: "Обычно просто -ing: go → going, read → reading. Но: 1) глагол заканчивается на <b>-e</b> — e убегает: make → making, write → writing (НО see → seeing); 2) короткий глагол «гласная+согласная» удваивает последнюю букву: run → running, sit → sitting, swim → swimming; 3) ie → y: lie → lying." },
    { h: "Шаг 3. Вопрос и отрицание", p: "be двигается сам — помощник do не нужен: <b>Are</b> you working? — Yes, I am. She <b>isn’t sleeping</b>. Что ты делаешь? — What <b>are</b> you <b>doing</b>?" },
    { h: "Шаг 4. Маркеры времени", p: "now (сейчас), right now (прямо сейчас), at the moment (в данный момент), Look! / Listen! (Смотри! / Слушай!) — сигналы Continuous: <b>Look! The bus is coming!</b>" }
  ],
  table: {
    cap: "Таблица: Present Continuous",
    head: ["Форма", "Пример", "Перевод"],
    rows: [
      ["утверждение", "I am reading now.", "Я сейчас читаю."],
      ["отрицание", "He isn’t reading.", "Он не читает (сейчас)."],
      ["вопрос", "Are they reading?", "Они читают?"],
      ["спец. вопрос", "What are you doing?", "Что ты делаешь?"]
    ]
  },
  rules: [
    "Формула: <b>am/is/are + V-ing</b>. Без be нельзя: «I reading» — ошибка.",
    "Удвоение согласной: один слог, короткая гласная: sit→sitting, run→running, stop→stopping.",
    "Глаголы чувств и состояния (know, want, like, love, need, understand) обычно НЕ имеют -ing.",
    "Continuous также описывает будущие договорённости: I’m meeting Tom tomorrow (я встречаюсь с Томом завтра)."
  ],
  traps: [
    "I am agree ❌ — agree — глагол состояния: I agree ✅.",
    "Write → writing (без e), но see → seeing (две e не выкидываем).",
    "Не путай: I live in Moscow (факт) и I am living in Moscow these days (временная ситуация).",
    "How do you do? — это «здравствуйте», а не вопрос «как ты делаешь»."
  ],
  links: [
    { tab: "tab17", label: "🔀 Спряжение: Present Continuous" },
    { tab: "tab25", label: "🗣 Произношение: -ing" }
  ],
  words: [
    { en: "now", ru: "сейчас" }, { en: "reading", ru: "читающий" }, { en: "running", ru: "бегущий" },
    { en: "doing", ru: "делающий" }, { en: "watching", ru: "смотрящий" }, { en: "rain", ru: "дождь" }
  ],
  speak: [
    { en: "I am learning English now.", ru: "Я сейчас учу английский." },
    { en: "Listen! The birds are singing.", ru: "Слушай! Поют птицы." },
    { en: "We are watching a good film.", ru: "Мы смотрим хороший фильм." },
    { en: "What are you doing this evening?", ru: "Что ты делаешь сегодня вечером?" }
  ],
  dictation: [
    "I am reading a book.",
    "She is writing a letter.",
    "They are playing football.",
    "It is raining outside.",
    "We are meeting at six."
  ],
  drills: [
    { k: "fill", q: "Look! The children ___ (run) in the park.", a: "are running", alts: ["'re running"], why: "Look! — процесс сейчас; children = they → are; run удваивает n." },
    { k: "choose", q: "I ___ dinner at the moment.", opts: ["cook", "am cooking", "cooks", "cooking"], a: 1, why: "at the moment → Present Continuous: am cooking." },
    { k: "fill", q: "She is ___ (write) an email.", a: "writing", why: "write теряет e перед -ing: writing." },
    { k: "ruen", ru: "Что ты сейчас слушаешь?", a: "What are you listening to now", alts: ["what are you listening to"], why: "вопрос: вопрос.слово + are + подлеж. + V-ing; listen to — с предлогом." },
    { k: "choose", q: "Выбери правильное:", opts: ["I am knowing the answer.", "I know the answer.", "I knowing the answer.", "I is know the answer."], a: 1, why: "know — глагол состояния, Continuous не использует." }
  ]
},

/* ── УРОК 6 ─────────────────────────────────────────────────── */
{
  id: "l6", emoji: "🕰", level: "A2", mins: 14, tag: "Прошедшее время",
  title: "Вчера: Past Simple и 252 глагола",
  goal: "Рассказывать о вчерашнем дне: I worked, I went, did you see?",
  anchor: "🪝 <b>Якорь:</b> Past Simple — «законченный кадр в прошлом». У правильных глаголов есть универсальный значок прошлого — <b>-ed</b> (work → worked). А неправильные — как фамилии: их формы нужно знать в лицо (go → went, see → saw, buy → bought). Справочник всех 252 — во вкладке «📋 Таблица».",
  blocks: [
    { h: "Шаг 1. Правильные глаголы: +ed", p: "work → worked, watch → watched, live → lived (e уже есть, добавляем d), study → studied (согласная+y → ied). Чтение -ed: после глухих — [t] (worked), после звонких — [d] (played), после t/d — [ɪd] (wanted, needed)." },
    { h: "Шаг 2. Неправильные — топ для жизни", p: "go → <b>went</b> (ходить/ехать), be → <b>was/were</b> (был), have → <b>had</b> (имел), do → <b>did</b> (делал), see → <b>saw</b> (видел), say → <b>said</b> (сказал), take → <b>took</b> (взял), make → <b>made</b> (сделал), come → <b>came</b> (пришёл), buy → <b>bought</b> (купил), think → <b>thought</b> (думал), give → <b>gave</b> (дал)." },
    { h: "Шаг 3. Отрицание и вопрос — did", p: "В прошлом помощник <b>did</b> одинаков для всех лиц: I/you/he/she/we/they <b>didn’t</b> go. <b>Did</b> you watch the film? После did основной глагол ВОЗВРАЩАЕТСЯ в начальную форму: Did you <b>see</b> (не saw)?" },
    { h: "Шаг 4. Маркеры прошлого", p: "yesterday (вчера), last week/year (на прошлой неделе/в прошлом году), two days ago (два дня назад), in 2010, when I was a child (когда я был ребёнком)." }
  ],
  table: {
    cap: "Таблица: Past Simple",
    head: ["Форма", "Правильный", "Неправильный"],
    rows: [
      ["утверждение", "I worked yesterday.", "I went home."],
      ["отрицание", "I didn’t work.", "I didn’t go."],
      ["вопрос", "Did you work?", "Did you go?"],
      ["краткий ответ", "Yes, I did.", "No, I didn’t."]
    ]
  },
  rules: [
    "Формула утверждения: <b>V2</b> (вторая форма из таблицы): worked / went.",
    "did + начальная форма: <b>Did you buy</b> milk? (buy, не bought).",
    "be в прошлом: I/he/she/it → <b>was</b>; you/we/they → <b>were</b>.",
    "Could — прошлое от can: I could swim at five (я умел плавать в пять)."
  ],
  traps: [
    "«I didn’t went» ❌ → I didn’t <b>go</b> ✅.",
    "«Did you saw?» ❌ → Did you <b>see</b>? ✅.",
    "read в прошлом пишется так же, но читается [red] — как red (красный).",
    "was/were не нуждаются в did в вопросе: Were you at home? (не «Did you be»).",
    "used to + глагол — привычка в прошлом: I used to smoke (раньше курил, сейчас нет)."
  ],
  links: [
    { tab: "tab6", label: "📋 Таблица 252 глаголов" },
    { tab: "tab17", label: "🔀 Тренажёр: Past Simple" }
  ],
  words: [
    { en: "went", ru: "ходил/поехал" }, { en: "saw", ru: "видел" }, { en: "bought", ru: "купил" },
    { en: "yesterday", ru: "вчера" }, { en: "was", ru: "был" }, { en: "did", ru: "делал (вспом.)" }
  ],
  speak: [
    { en: "Yesterday I got up at seven.", ru: "Вчера я встал в семь." },
    { en: "We went to the cinema last night.", ru: "Вчера вечером мы ходили в кино." },
    { en: "I didn’t watch TV yesterday.", ru: "Я вчера не смотрел телевизор." },
    { en: "Did you have a good weekend?", ru: "У тебя были хорошие выходные?" }
  ],
  dictation: [
    "I worked yesterday.",
    "She went to London.",
    "We saw a great film.",
    "He bought a new phone.",
    "They were very happy."
  ],
  drills: [
    { k: "fill", q: "Yesterday I ___ (go) to the museum.", a: "went", why: "go — неправильный: go → went." },
    { k: "choose", q: "She ___ a beautiful dress.", opts: ["buyed", "bought", "buys", "buy"], a: 1, why: "buy → bought (не buyed)." },
    { k: "fill", q: "___ you see the news last night?", a: "Did", alts: ["did"], why: "Вопрос Past Simple → Did + подлежащее + V1." },
    { k: "ruen", ru: "Я не знал ответа.", a: "I didn't know the answer", alts: ["i did not know the answer"], why: "отрицание с didn’t + начальная форма know." },
    { k: "choose", q: "Выбери правильное:", opts: ["Did you went home?", "Did you go home?", "Did you goed home?", "You did go home?"], a: 1, why: "После Did — начальная форма go." }
  ]
},

/* ── УРОК 7 ─────────────────────────────────────────────────── */
{
  id: "l7", emoji: "🔮", level: "A2", mins: 12, tag: "Планы и решения",
  title: "Завтра: will, going to и Present Continuous",
  goal: "Говорить о планах, прогнозах и спонтанных решениях тремя способами",
  anchor: "🪝 <b>Якорь:</b> будущее в английском — это три разных инструмента: <b>will</b> — мгновенное решение и обещание («Я заплачу!»); <b>be going to</b> — уже созрел план или есть видимый признак («Смотри, упадёт!»); <b>Present Continuous</b> — договорённость с временем и местом («В 18:00 встречаюсь с врачом»).",
  blocks: [
    { h: "Шаг 1. will + глагол", p: "Форма для всех лиц одинакова: I <b>will call</b> you. She will be late. Отрицание: <b>won’t</b> (= will not): I won’t forget. Вопрос: <b>Will</b> you help me? Коротко: Yes, I will." },
    { h: "Шаг 2. be going to — план/намерение", p: "Формула: am/is/are + <b>going to</b> + глагол. I’m going to learn English (я собираюсь учить — план). Look at those clouds! It <b>is going to rain</b> (видимый признак)." },
    { h: "Шаг 3. Present Continuous — договорённости", p: "I’m meeting the dentist tomorrow at 10 (я записан, есть договорённость). Часто с глаголами движения: I’m leaving on Monday." },
    { h: "Шаг 4. Как выбрать", p: "Решение принимаешь прямо сейчас → <b>will</b> (The phone is ringing. — I’ll answer!). План был раньше → <b>going to</b>. Точная договорённость → <b>Continuous</b>. Расписание (поезда, магазины) → Present Simple: The train arrives at 6." }
  ],
  table: {
    cap: "Таблица: три способа говорить о будущем",
    head: ["Конструкция", "Когда", "Пример"],
    rows: [
      ["will + V", "спонтанное решение, обещание, прогноз-мнение", "I’ll help you. / I think it will rain."],
      ["be going to + V", "намерение, план; признак в настоящем", "We are going to move. / Watch out! You’re going to fall!"],
      ["Present Continuous", "твёрдая договорённость", "I’m flying to Berlin on Friday."],
      ["Present Simple", "расписание", "The shop opens at 9 tomorrow."]
    ]
  },
  rules: [
    "will с I часто сокращается до <b>I’ll</b> [aɪl], won’t — [wəʊnt].",
    "После will/to частица to перед смысловым глаголом НЕ ставится: I can <b>swim</b>; I will <b>call</b>.",
    "В придаточных времени и условия будущее заменяется настоящим: When I <b>arrive</b>, I’ll call you (не «will arrive»). If it <b>rains</b>, we’ll stay home.",
    "going to в разговорной речи звучит как «gonna» — но пишем going to."
  ],
  traps: [
    "If I will have time ❌ → If I <b>have</b> time ✅.",
    "will не используют для уже существующих планов: для них going to / Continuous естественнее.",
    "Не путай: I’ll do it (сейчас решил) vs I’m going to do it (давно планирую).",
    "maybe (наречие) и may (модальный глагол) — разные: Maybe he will come. / He may come."
  ],
  links: [
    { tab: "tab17", label: "🔀 Future Simple в тренажёре" },
    { tab: "tab30", label: "🗣 ИИ-собеседник: планируем выходные" }
  ],
  words: [
    { en: "tomorrow", ru: "завтра" }, { en: "will", ru: "буду (вспом.)" }, { en: "plan", ru: "план" },
    { en: "soon", ru: "скоро" }, { en: "maybe", ru: "возможно" }, { en: "next week", ru: "на следующей неделе" }
  ],
  speak: [
    { en: "I will call you tomorrow.", ru: "Я позвоню тебе завтра." },
    { en: "We are going to travel next summer.", ru: "Мы собираемся путешествовать следующим летом." },
    { en: "Look out! You are going to fall!", ru: "Осторожно! Ты сейчас упадёшь!" },
    { en: "I am meeting my friends at seven.", ru: "Я встречаюсь с друзьями в семь." }
  ],
  dictation: [
    "I will help you.",
    "It is going to rain.",
    "We are meeting tomorrow.",
    "The train leaves at six.",
    "I won’t be late."
  ],
  drills: [
    { k: "choose", q: "The phone is ringing. — OK, I ___ it.", opts: ["am going to answer", "will answer", "answer", "am answering"], a: 1, why: "Спонтанное решение в момент речи → will." },
    { k: "fill", q: "Look at the sky! It ___ (rain).", a: "is going to rain", alts: ["'s going to rain"], why: "Видимый признак → be going to." },
    { k: "choose", q: "When I ___ home, I’ll text you.", opts: ["will get", "get", "am getting", "got"], a: 1, why: "В придаточном времени после when будущее → Present Simple." },
    { k: "ruen", ru: "Я не опоздаю.", a: "I won't be late", alts: ["i will not be late"], why: "отрицание will = won’t + be." },
    { k: "choose", q: "У меня куплен билет, я лечу в Рим в пятницу. Скажи естественно:", opts: ["I will fly to Rome on Friday.", "I’m flying to Rome on Friday.", "I fly Rome Friday.", "I going fly Rome."], a: 1, why: "Твёрдая договорённость с билетом → Present Continuous." }
  ]
},

/* ── УРОК 8 ─────────────────────────────────────────────────── */
{
  id: "l8", emoji: "💪", level: "A2", mins: 13, tag: "Возможность и долг",
  title: "can, must, should: могу, должен, следует",
  goal: "Просить разрешение, говорить об умениях и советовать модальными глаголами",
  anchor: "🪝 <b>Якорь:</b> модальные глаголы — это «режимы» перед обычным глаголом: <b>can</b> — мощность/разрешение («могу/можно»), <b>must</b> — суровый долг («обязан»), <b>should</b> — мягкий совет («следовало бы»). После них глагол стоит ГОЛЫМ: без to, без -s, без -ed.",
  blocks: [
    { h: "Шаг 1. can / can’t — умение и возможность", p: "I <b>can swim</b>. She can speak three languages. Вопрос: <b>Can</b> you help me? Разрешение: Can I open the window? (Можно открыть?). Прошлое — could: I <b>could</b> run fast as a child." },
    { h: "Шаг 2. must / mustn’t — долг и запрет", p: "You <b>must wear</b> a seatbelt (обязан). You <b>mustn’t smoke</b> here (категорически нельзя). Для советов «не обязательно» есть <b>don’t have to</b>: You don’t have to pay (не обязан, но можно)." },
    { h: "Шаг 3. should / shouldn’t — совет", p: "You look tired. You <b>should sleep</b> more. You <b>shouldn’t drink</b> so much coffee. should = «следовало бы», но не приказ." },
    { h: "Шаг 4. Вежливые формы", p: "Could you…? — вежливее, чем Can you…? <b>Could you repeat</b>, please? Would you like…? — предложение: Would you like some tea? I would like (I’d like) — вежливо «я бы хотел»." }
  ],
  table: {
    cap: "Таблица: модальные глаголы",
    head: ["Глагол", "Значение", "Пример", "Перевод"],
    rows: [
      ["can", "могу / можно", "I can drive.", "Я умею водить."],
      ["can’t", "не могу / нельзя", "I can’t hear you.", "Я тебя не слышу."],
      ["must", "обязан", "You must stop.", "Ты должен остановиться."],
      ["mustn’t", "строго нельзя", "You mustn’t lie.", "Лгать нельзя."],
      ["should", "следует (совет)", "You should rest.", "Тебе следует отдохнуть."],
      ["don’t have to", "не обязан", "You don’t have to come.", "Можешь не приходить."]
    ]
  },
  rules: [
    "Модальный + <b>голый инфинитив</b>: She can <b>dance</b> (не dances/to dance).",
    "Вопрос без do: <b>Can</b> she swim? (не «Does she can»).",
    "Краткий ответ: Yes, I can. / No, I can’t.",
    "must для выводов: You’ve worked all night — you <b>must be</b> tired (должно быть, устал)."
  ],
  traps: [
    "mustn’t (нельзя) ≠ don’t have to (не обязательно): You mustn’t go = запрещено; You don’t have to go = можешь остаться.",
    "«He can swims» ❌ → He can <b>swim</b> ✅.",
    "can не имеет будущего — используй will be able to: I’ll be able to help you tomorrow.",
    "Could you…? — просьба, а не вопрос о прошлом умении."
  ],
  links: [
    { tab: "tab21", cheat: "modal", label: "🧩 Конструкции с модальными" },
    { tab: "tab22", label: "🎧 Диктант: вежливые просьбы" }
  ],
  words: [
    { en: "can", ru: "мочь/уметь" }, { en: "must", ru: "должен" }, { en: "should", ru: "следует" },
    { en: "maybe", ru: "может быть" }, { en: "help", ru: "помогать" }, { en: "please", ru: "пожалуйста" }
  ],
  speak: [
    { en: "Can you help me, please?", ru: "Ты не поможешь мне, пожалуйста?" },
    { en: "I can speak a little English.", ru: "Я немного говорю по-английски." },
    { en: "You should drink more water.", ru: "Тебе следует пить больше воды." },
    { en: "Could you repeat that, please?", ru: "Не могли бы вы повторить?" }
  ],
  dictation: [
    "I can swim very well.",
    "You must wear a mask.",
    "We should leave now.",
    "Can I use your phone?",
    "You shouldn’t eat so much sugar."
  ],
  drills: [
    { k: "choose", q: "She ___ play the piano.", opts: ["can", "cans", "can to", "is can"], a: 0, why: "После модального can глагол без изменений, -s не нужна." },
    { k: "fill", q: "You look sick. You ___ see a doctor.", a: "should", alts: ["should to"], why: "Совет → should + голый глагол see." },
    { k: "choose", q: "Тебе НЕ обязательно идти: You ___ come.", opts: ["mustn’t", "don’t have to", "can’t", "shouldn’t"], a: 1, why: "«Не обязан» = don’t have to; mustn’t — запрет." },
    { k: "ruen", ru: "Можно мне войти?", a: "Can I come in", alts: ["may i come in"], why: "Просьба/разрешение: Can/May I + V." },
    { k: "choose", q: "Выбери правильное:", opts: ["He must to go now.", "He must goes now.", "He must go now.", "He must going now."], a: 2, why: "must + инфинитив без to и без -s." }
  ]
},

/* ── УРОК 9 ─────────────────────────────────────────────────── */
{
  id: "l9", emoji: "📍", level: "A2", mins: 12, tag: "Предлоги места и времени",
  title: "in / on / at: где и когда",
  goal: "Не путать in the morning, on Monday, at 5 o’clock и in the room / on the table / at the door",
  anchor: "🪝 <b>Якорь — три масштаба:</b> <b>at</b> — точка (адрес, час, конкретное место-точка: at the bus stop); <b>on</b> — поверхность/линия и дни (on the table, on Monday); <b>in</b> — коробка/объём и длинный отрезок (in the room, in May, in 2026).",
  blocks: [
    { h: "Шаг 1. Время", p: "<b>at</b> + точное время: at 7 o’clock, at noon, at night, at the weekend (брит.). <b>on</b> + дни и даты: on Monday, on June 5th, on my birthday. <b>in</b> + части суток, месяцы, годы, сезоны: in the morning/afternoon/evening, in July, in winter, in 2026. Исключение: <b>at night</b>." },
    { h: "Шаг 2. Место", p: "<b>at</b> — точка: at home, at work, at the station, at the door. <b>on</b> — поверхность: on the table, on the wall, on the floor; а также транспорт и этажи: on the bus/train/plane, on the second floor. <b>in</b> — внутри: in the room, in the box, in London/France (город/страна как «контейнер»)."},
    { h: "Шаг 3. Движение", p: "to — направление: go <b>to</b> school; into — внутрь: come <b>into</b> the room; out of — наружу; under — под; behind — за; between — между (двумя); among — среди (многих)." },
    { h: "Шаг 4. Устойчивые связки", p: "good <b>at</b> (хорош в), interested <b>in</b> (заинтересован в), listen <b>to</b>, wait <b>for</b>, look <b>at</b>, depend <b>on</b>, afraid <b>of</b> — предлог учится вместе с прилагательным/глаголом." }
  ],
  table: {
    cap: "Таблица: in / on / at",
    head: ["", "Время", "Место"],
    rows: [
      ["at", "at 5 pm, at night, at Christmas", "at home, at the bus stop"],
      ["on", "on Monday, on March 8", "on the desk, on the wall"],
      ["in", "in May, in 2026, in the morning", "in the kitchen, in Paris"]
    ]
  },
  rules: [
    "Правило «коробки»: больше пространство → in, поверхность → on, точка → at.",
    "Дни всегда on: on Fridays (по пятницам), но в выходные — at the weekend (UK) / on the weekend (US).",
    "После last/next/every предлог не нужен: <b>last Monday</b>, <b>every day</b>, <b>next week</b>.",
    "Домой: go home БЕЗ to (I go home), но go to school/work (цель-учреждение)."
  ],
  traps: [
    "in the morning, НО at night — исключение, его просто запоминают.",
    "on the tree (плод на ветках) vs in the tree (кот залез внутрь кроны).",
    "in time (вовремя, успел) vs on time (по расписанию, точно).",
    "«at Monday» ❌ — дни требуют on."
  ],
  links: [
    { cheat: "adjprep", label: "📌 Шпаргалка: прилагательные + предлоги" },
    { tab: "tab8", label: "💬 Фразы с местом и временем" }
  ],
  words: [
    { en: "Monday", ru: "понедельник" }, { en: "morning", ru: "утро" }, { en: "table", ru: "стол" },
    { en: "home", ru: "дом" }, { en: "station", ru: "станция" }, { en: "between", ru: "между" }
  ],
  speak: [
    { en: "The meeting is on Monday at ten.", ru: "Встреча в понедельник в десять." },
    { en: "My keys are on the table in the kitchen.", ru: "Мои ключи на столе на кухне." },
    { en: "I was born in May 1998.", ru: "Я родился в мае 1998 года." },
    { en: "She is waiting for me at the station.", ru: "Она ждёт меня на станции." }
  ],
  dictation: [
    "I get up at seven.",
    "We met on Friday.",
    "The book is on the shelf.",
    "He lives in a small town.",
    "See you in the morning."
  ],
  drills: [
    { k: "choose", q: "The film starts ___ 8 o’clock.", opts: ["in", "on", "at", "—"], a: 2, why: "Точное время → at." },
    { k: "fill", q: "My birthday is ___ July.", a: "in", why: "Месяц — длинный отрезок → in." },
    { k: "choose", q: "There is a picture ___ the wall.", opts: ["in", "at", "on", "to"], a: 2, why: "На поверхности стены → on." },
    { k: "ruen", ru: "Мы встречаемся в понедельник утром.", a: "We are meeting on Monday morning", alts: ["we meet on monday morning"], why: "конкретное утро дня → on Monday morning." },
    { k: "choose", q: "Выбери правильное:", opts: ["I go to home at five.", "I go home at five.", "I go home in five.", "I go at home five."], a: 1, why: "home после go без to; точное время — at five." }
  ]
},

/* ── УРОК 10 ────────────────────────────────────────────────── */
{
  id: "l10", emoji: "⚖️", level: "B1", mins: 13, tag: "Сравнение",
  title: "Быстрее, выше, сильнее: -er / more / the best",
  goal: "Сравнивать предметы и людей: bigger than, more interesting, the biggest",
  anchor: "🪝 <b>Якорь:</b> короткие слова (1–2 слога) сравниваются хвостиками: <b>-er</b> (чем?) и <b>-est</b> (самый). Длинные — словами-помощниками <b>more / most</b>. А хороший и плохой вообще ведут себя хулиганами: good → better → best, bad → worse → worst.",
  blocks: [
    { h: "Шаг 1. Сравнительная степень (чем?)", p: "short → short<b>er</b>; big → bi<b>gger</b> (удвоение); happy → happ<b>ier</b> (y→i); nice → nic<b>er</b>. Длинные (3+ слога): interesting → <b>more</b> interesting; expensive → more expensive. Связка сравнения — <b>than</b>: A cat is smaller <b>than</b> an elephant." },
    { h: "Шаг 2. Превосходная степень (самый)", p: "the + прил + <b>-est</b>: the tallest; the biggest; the happiest. Длинные: <b>the most</b> beautiful. Перед превосходной обязательно <b>the</b>." },
    { h: "Шаг 3. Особые формы", p: "good → <b>better</b> → <b>the best</b>; bad → <b>worse</b> → <b>the worst</b>; far → farther/further → the farthest/furthest; little → less → least; much/many → more → most." },
    { h: "Шаг 4. Полезные конструкции", p: "<b>as … as</b> — такой же … как: as fast as (такой же быстрый, как); <b>not as … as</b> — не такой … как. <b>the + сравн…, the + сравн…</b>: the more, the better (чем больше, тем лучше). Ещё: much/a little + сравнительная: much better (намного лучше), a bit cheaper (чуть дешевле)." }
  ],
  table: {
    cap: "Таблица: степени сравнения",
    head: ["Прилагательное", "Сравнительная", "Превосходная"],
    rows: [
      ["tall (высокий)", "taller", "the tallest"],
      ["big (большой)", "bigger", "the biggest"],
      ["happy (счастливый)", "happier", "the happiest"],
      ["interesting", "more interesting", "the most interesting"],
      ["good (хороший)", "better", "the best"],
      ["bad (плохой)", "worse", "the worst"]
    ]
  },
  rules: [
    "Короткое прилагательное → -er/-est; длинное → more/most.",
    "Сравнение требует <b>than</b>: faster than me.",
    "В превосходной не забывай <b>the</b>: the best film.",
    "Удвоение: big→bigger, hot→hotter, thin→thinner; y→i: easy→easier."
  ],
  traps: [
    "«more better» ❌ — достаточно better (double comparative).",
    "«the most fastest» ❌ — либо fastest, либо most fast.",
    "than (чем) ≠ then (потом): bigger <b>than</b>.",
    "less + неисчисляемое (less time), fewer + исчисляемое во мн. числе (fewer mistakes).",
    "best с притяжательным теряет the: my best friend (а не «the my best friend»)."
  ],
  links: [
    { cheat: "traps", label: "📌 Ловушки перевода" },
    { tab: "tab11", label: "🧠 Тест по грамматике" }
  ],
  words: [
    { en: "bigger", ru: "больше" }, { en: "better", ru: "лучше" }, { en: "best", ru: "лучший" },
    { en: "more", ru: "более" }, { en: "most", ru: "самый" }, { en: "than", ru: "чем" }
  ],
  speak: [
    { en: "A plane is faster than a train.", ru: "Самолёт быстрее поезда." },
    { en: "This is the best day of my life.", ru: "Это лучший день в моей жизни." },
    { en: "My English is getting better.", ru: "Мой английский становится лучше." },
    { en: "This book is more interesting than that one.", ru: "Эта книга интереснее той." }
  ],
  dictation: [
    "Tom is taller than Jerry.",
    "It is the biggest city.",
    "This coffee is better.",
    "She is the most beautiful girl.",
    "Today is worse than yesterday."
  ],
  drills: [
    { k: "fill", q: "A lion is ___ (strong) than a cat.", a: "stronger", why: "односложное → +er, сравнение через than." },
    { k: "choose", q: "This is ___ film I have ever seen.", opts: ["the more good", "the best", "the most good", "best"], a: 1, why: "good → the best (неправильная форма + the)." },
    { k: "fill", q: "My bag is ___ expensive than yours. (более дорогой)", a: "more", why: "длинное expensive → more expensive." },
    { k: "ruen", ru: "Чем больше практики, тем лучше результат.", a: "The more practice, the better the result", alts: ["the more you practice the better"], why: "конструкция the + сравн., the + сравн." },
    { k: "choose", q: "Выбери правильное:", opts: ["She is more smarter than me.", "She is smarter than me.", "She is most smart than me.", "She smarter than me."], a: 1, why: "smart → smarter; more с -er не сочетается." }
  ]
},

/* ── УРОК 11 ────────────────────────────────────────────────── */
{
  id: "l11", emoji: "❓", level: "B1", mins: 13, tag: "Вопросы",
  title: "Допрос с пристрастием: who / what / where / when / why / how",
  goal: "Задавать любые вопросы: общие, специальные, к подлежащему и разделительные",
  anchor: "🪝 <b>Якорь:</b> вопрос в английском — это конструктор из трёх деталей: <b>Вопросительное слово + помощник (do/does/did/be/модальный) + кто + что делает</b>. Порядок слов — главная боль русскоязычных: в английском вопросе помощник ВСЕГДА выезжает перед героем.",
  blocks: [
    { h: "Шаг 1. Вопросительные слова", p: "<b>What</b> — что/какой, <b>Who</b> — кто, <b>Where</b> — где/куда, <b>When</b> — когда, <b>Why</b> — почему (ответ Because…), <b>How</b> — как. Плюс: how much (сколько, неисч.), how many (сколько, счётное), how long (как долго), how often (как часто), how old (сколько лет), which (который из), whose (чей)." },
    { h: "Шаг 2. Общие вопросы (да/нет)", p: "<b>Do/Does/Did</b> + подлежащее + V1: Do you like pizza? — Yes, I do. <b>Be</b> выезжает сам: Are you ready? Was he at home? Модальный — тоже: Can you swim?" },
    { h: "Шаг 3. Специальные вопросы", p: "Вопрос.слово → помощник → подлежащее → глагол: <b>Where do you live?</b> <b>What does she do?</b> (Кто она по профессии?) <b>When did they arrive?</b> <b>How often do you exercise?</b>" },
    { h: "Шаг 4. Вопрос к подлежащему — без помощника!", p: "Если спрашиваем «КТО сделал?», порядок как в утверждении: <b>Who broke the cup?</b> (кто сломал?) — Tom broke it. <b>What happened?</b> НЕ «Who did break?». Сравни: Who <b>did you see</b>? (кого ты видел — помощник есть) vs Who <b>saw you</b>? (кто тебя увидел — помощника нет)." },
    { h: "Шаг 5. Хвостики (tag questions)", p: "В конце фразы — короткий вопрос-сомнение: You are ready, <b>aren’t you</b>? She likes tea, <b>doesn’t she</b>? They came, <b>didn’t they</b>? Правило: утверждение → отрицательный хвостик, и наоборот." }
  ],
  table: {
    cap: "Таблица: порядок слов в вопросе",
    head: ["Тип", "Формула", "Пример"],
    rows: [
      ["общий", "Do/Be/Mod + кто + V?", "Do you work? / Are you OK?"],
      ["специальный", "Wh-слово + do + кто + V?", "Where do you work?"],
      ["к подлежащему", "Who/What + V?", "Who works here?"],
      ["разделительный", "утверждение + хвостик", "You work here, don’t you?"]
    ]
  },
  rules: [
    "После does/did смысловой глагол — в первой форме: Where does he <b>work</b>?",
    "Why спрашивает, Because отвечает.",
    "how many + множественное (how many books), how much + неисчисляемое (how much water/money).",
    "В косвенном вопросе порядок утверждения: I don’t know <b>where he lives</b> (не «where does he live»)."
  ],
  traps: [
    "«Where you live?» ❌ — Where <b>do</b> you live? ✅.",
    "Who vs Whom: в современной речи Who вместо whom: Who did you call? (формально — Whom).",
    "What time vs When: What time is it? (часы), When is the party? (дата/день).",
    "How old are you? — не «How years you?».",
    "I don’t know where is the station ❌ → where the station <b>is</b> (косвенный вопрос)."
  ],
  links: [
    { tab: "tab12", label: "🏗️ Конструктор: строй вопросы" },
    { tab: "tab21", label: "🧩 Конструкции с вопросами" }
  ],
  words: [
    { en: "what", ru: "что" }, { en: "where", ru: "где" }, { en: "when", ru: "когда" },
    { en: "why", ru: "почему" }, { en: "how", ru: "как" }, { en: "which", ru: "который" }
  ],
  speak: [
    { en: "What is your name?", ru: "Как тебя зовут?" },
    { en: "Where do you work?", ru: "Где ты работаешь?" },
    { en: "How long have you been here?", ru: "Как долго ты здесь?" },
    { en: "You like coffee, don’t you?", ru: "Ты любишь кофе, не так ли?" }
  ],
  dictation: [
    "Where do you live?",
    "What time is it?",
    "Who called you yesterday?",
    "Why are you late?",
    "How much is this shirt?"
  ],
  drills: [
    { k: "choose", q: "___ do you come from? — Spain.", opts: ["What", "Where", "When", "Who"], a: 1, why: "Ответ — страна/место → Where." },
    { k: "fill", q: "___ she speak French? (вопрос в Present Simple)", a: "Does", alts: ["does"], why: "she → вспомогательный Does." },
    { k: "choose", q: "Кто разбил окно?", opts: ["Who did break the window?", "Who broke the window?", "Who breaks the window?", "Who break window?"], a: 1, why: "Вопрос к подлежащему: Who + V2 без did." },
    { k: "ruen", ru: "Сколько стоит эта куртка?", a: "How much is this jacket", alts: ["how much does this jacket cost"], why: "цена → how much; порядок слов вопроса." },
    { k: "choose", q: "You are coming tomorrow, ___?", opts: ["are you", "aren’t you", "don’t you", "do you"], a: 1, why: "Утверждение с are → отрицательный хвостик aren’t you." }
  ]
},

/* ── УРОК 12 ────────────────────────────────────────────────── */
{
  id: "l12", emoji: "🏷️", level: "B1", mins: 14, tag: "Словообразование",
  title: "Собери слово из деталей: приставки, корень, суффиксы",
  goal: "Понимать незнакомые слова по кусочкам и собирать свои: happy → happiness → unhappy",
  anchor: "🪝 <b>Якорь:</b> английское слово — конструктор LEGO. <b>Приставка</b> спереди меняет смысл (un- = НЕ), <b>корень</b> несёт значение (happy = радостный), <b>суффикс</b> сзади меняет часть речи (-ness = существительное). Разобрал на детали — понял даже то, чего раньше не видел.",
  blocks: [
    { h: "Шаг 1. Приставки — направление и отрицание", p: "<b>un-/in-/im-/dis-/non-</b> = «не/против»: happy → unhappy, possible → impossible (im перед m/p/b), agree → disagree. <b>re-</b> = снова: redo, rewrite. <b>pre-</b> = до: preview; <b>post-</b> = после: postwar. <b>over-</b> = слишком: overcook; <b>under-</b> = недо-: underpaid." },
    { h: "Шаг 2. Суффиксы — часть речи", p: "Сущ.: <b>-er/-or/-ist</b> (человек: teacher, actor, artist), <b>-ness/-ity</b> (качество: happiness, reality), <b>-tion/-ment/-ance</b> (действие/результат: creation, movement, importance). Прил.: <b>-ful</b> (полный: useful), <b>-less</b> (без: hopeless), <b>-able</b> (можно: readable), <b>-ous</b> (опасный: dangerous), <b>-al</b> (natural). Наречие: <b>-ly</b>: quickly. Глагол: <b>-ize/-en</b>: modernize, widen." },
    { h: "Шаг 3. Орфография на стыках", p: "y → i перед -ness/-ly/-ful: happy → happiness, happy → happily. Немое e выпадает перед гласным суффиксом: create → creation, make → making. Удвоение: big → bigger, run → runner." },
    { h: "Шаг 4. Семьи слов", p: "Один корень даёт целую семью: <b>create</b> (глагол) → <b>creation</b> (создание) → <b>creator</b> (создатель) → <b>creative</b> (творческий) → <b>creatively</b> (творчески). Выучил семью — получил 5 слов за раз. Потренируйся собирать свои слова в 🧪 Лаборатории слова во вкладке «📌 Шпаргалки»." }
  ],
  table: {
    cap: "Таблица: детали слова",
    head: ["Деталь", "Значение", "Пример"],
    rows: [
      ["un-", "не / обратно", "unhappy, unlock"],
      ["re-", "снова", "replay, restart"],
      ["-er / -or", "кто делает", "teacher, actor"],
      ["-ness / -ity", "качество (сущ.)", "kindness, activity"],
      ["-ful / -less", "полный / без", "helpful, helpless"],
      ["-ly", "как? (наречие)", "slowly, carefully"]
    ]
  },
  rules: [
    "Сначала найди корень, потом приставку и суффикс — так слово раскрывается.",
    "Суффикс показывает часть речи: -tion почти всегда существительное, -ly — наречие.",
    "Два одинаковых согласных на стыке морфем сохраняются: un + necessary = unnecessary.",
    "Используй «Семьи слов» в шпаргалках: учи не одно слово, а всю семью."
  ],
  traps: [
    "in- не всегда «не»: inside (внутри), include (включать) — смотри на корень.",
    "-er может быть и сравнительной степенью (bigger), и человеком (teacher) — решает контекст.",
    "friendly, lovely — прилагательные, несмотря на -ly.",
    "information — неисчисляемое и без -s, хотя кончается на -tion."
  ],
  links: [
    { cheat: "families", label: "🌱 Семьи слов (20 карт)" },
    { cheat: "suffix", label: "🏷️ Словообразование" },
    { cheat: "lab", label: "🧪 Лаборатория слова — собери и проверь" }
  ],
  words: [
    { en: "happiness", ru: "счастье" }, { en: "teacher", ru: "учитель" }, { en: "creative", ru: "творческий" },
    { en: "unhappy", ru: "несчастный" }, { en: "quickly", ru: "быстро" }, { en: "rebuild", ru: "перестроить" }
  ],
  speak: [
    { en: "She is a creative designer.", ru: "Она творческий дизайнер." },
    { en: "Happiness is important for everyone.", ru: "Счастье важно для каждого." },
    { en: "He quickly rebuilt the house.", ru: "Он быстро перестроил дом." },
    { en: "This word is unreadable.", ru: "Это слово неразборчиво." }
  ],
  dictation: [
    "She is a good teacher.",
    "Money is not happiness.",
    "He works quickly and carefully.",
    "It was an impossible task.",
    "We need creative ideas."
  ],
  drills: [
    { k: "choose", q: "happy + ness = ?", opts: ["happyness", "happiness", "happines", "happyness"], a: 1, why: "согласная + y → i перед -ness: happiness." },
    { k: "fill", q: "create + ive = ___ (творческий)", a: "creative", why: "create теряет e перед -ive: creative." },
    { k: "choose", q: "Приставка re- в слове rewrite означает:", opts: ["не", "снова", "до", "слишком"], a: 1, why: "re- = снова: rewrite = написать заново." },
    { k: "ruen", ru: "Он быстро бегает.", a: "He runs quickly", alts: ["he runs fast"], why: "quick + ly → наречие quickly; runs — -s для he." },
    { k: "choose", q: "Какое слово — существительное?", opts: ["dangerous", "dangerously", "danger", "endanger"], a: 2, why: "danger — корень-существительное; -ous прил., -ly нареч., en- глагол." }
  ]
}
];
