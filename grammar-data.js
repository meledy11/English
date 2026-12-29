/* ═══════════════════════════════════════════════════════════════════
   grammar-data.js — «Вся грамматика A2–B1»: 60 правил, 9 тем.
   Источник: серия карточек Silverstone English (01/10–09/10).
   Используется и в «🗂 Мои таблицы» (постеры тем), и в «📌 Шпаргалки»
   (раздел «Грамматика A2–B1» — карточки с формулами и подсказками).
   ─────────────────────────────────────────────────────────────────── */
window.GRAMMAR_THEMES = [
  {
    id: 'tenses6', emoji: '🕰️', tone: 'c-lav', grad: 'linear-gradient(135deg,#274156,#5b84ae)',
    title_en: 'The 6 Tenses', title_ru: 'Вся грамматика A2–B1', sub: '60 правил · 9 тем · начни с 6 времён',
    hint: 'S — подлежащее; V1 — начальная форма; V2 — прошедшая форма; V3 — третья форма.',
    rules: [
      { n: 1, title: 'Present Simple', emoji: '🗓️', formula: 'S + V1 / V-s', ru: 'Привычки, факты, расписание.', ex: 'She works every day.', exru: 'Она работает каждый день.', extra: ["− don't/doesn't + V1", '? Do/Does + S + V1?'] },
      { n: 2, title: 'Present Continuous', emoji: '⏳', formula: 'S + am/is/are + V-ing', ru: 'Сейчас или временная ситуация.', ex: 'She is working now.', exru: 'Она сейчас работает.', extra: ['− am/is/are not + V-ing', '? Am/Is/Are + S + V-ing?'] },
      { n: 3, title: 'Past Simple', emoji: '📅', formula: 'S + V2 / V-ed', ru: 'Законченное действие в прошлом.', ex: 'We met last year.', exru: 'Мы познакомились в прошлом году.', extra: ["− didn't + V1", '? Did + S + V1?'] },
      { n: 4, title: 'Past Continuous', emoji: '🎬', formula: 'S + was/were + V-ing', ru: 'Действие в процессе в прошлом.', ex: 'I was reading at 8.', exru: 'Я читал в восемь.', extra: ["− wasn't/weren't + V-ing", '? Was/Were + S + V-ing?'] },
      { n: 5, title: 'Present Perfect', emoji: '🔑', formula: 'S + have/has + V3', ru: 'Опыт или результат к настоящему.', ex: 'I have lost my keys.', exru: 'Я потерял ключи.', extra: ["− haven't/hasn't + V3", '? Have/Has + S + V3?'] },
      { n: 6, title: 'Future Simple', emoji: '🚀', formula: 'S + will + V1', ru: 'Решение сейчас, прогноз, обещание.', ex: "I'll call you later.", exru: 'Я позвоню тебе позже.', extra: ["− won't + V1", '? Will + S + V1?'] }
    ]
  },
  {
    id: 'future', emoji: '🚀', tone: 'c-peach', grad: 'linear-gradient(135deg,#6d3b2e,#b0724f)',
    title_en: 'Future & Experience', title_ru: 'Будущее и опыт', sub: 'Когда одного времени уже мало',
    hint: 'Не подставляй время по одному слову-маркеру: сначала определи смысл действия.',
    rules: [
      { n: 7, title: 'Be going to', emoji: '🎯', formula: 'am/is/are + going to + V1', ru: 'Намерение или прогноз по признакам.', ex: "I'm going to study tonight.", exru: 'Я собираюсь заниматься вечером.', extra: ['Посмотри на небо:', "It's going to rain."] },
      { n: 8, title: 'Present Continuous: будущее', emoji: '📌', formula: 'am/is/are + V-ing', ru: 'Уже согласованная договорённость.', ex: "I'm meeting her tomorrow.", exru: 'Я встречаюсь с ней завтра.', extra: ['Расписание → Present Simple.', 'The train leaves at 9.'] },
      { n: 9, title: 'Past Perfect', emoji: '⏮️', formula: 'had + V3', ru: 'Событие до другого момента в прошлом.', ex: 'She had left before I arrived.', exru: 'Она ушла до моего прихода.', extra: ['Первое по времени — had + V3.', 'Второе — Past Simple.'] },
      { n: 10, title: 'Present Perfect Continuous', emoji: '⏱️', formula: 'have/has been + V-ing', ru: 'Процесс начался раньше и связан с сейчас.', ex: "I've been studying for an hour.", exru: 'Я занимаюсь уже час.', extra: ['Длительность: for / since.', "I've been waiting for 20 minutes."] },
      { n: 11, title: 'For / since', emoji: '🕑', formula: 'for + период; since + точка', ru: 'For — как долго; since — с какого момента.', ex: "I've lived here since 2020.", exru: 'Я живу здесь с 2020 года.', extra: ['for two days · since Monday', 'for a year · since 2020'] },
      { n: 12, title: 'Perfect или Past Simple?', emoji: '⚖️', formula: 'have/has + V3 / V2', ru: 'Опыт сейчас или конкретное прошлое.', ex: "I've been there. I went in May.", exru: 'Я там бывал. Я ездил в мае.', extra: ['Без точной даты — опыт.', 'С yesterday → Past Simple.'] }
    ]
  },
  {
    id: 'questions', emoji: '❓', tone: 'c-sky', grad: 'linear-gradient(135deg,#2e5e4e,#6fa287)',
    title_en: 'Questions & Negations', title_ru: 'Вопросы и отрицания', sub: 'Как построить предложение без ошибок',
    hint: 'S = подлежащее; V = глагол. После do/does/did всегда V1.',
    rules: [
      { n: 13, title: 'Be: вопрос и отрицание', emoji: '❓', formula: 'Is/Are + S? · S + be + not', ru: 'Be сам становится перед подлежащим.', ex: "Is she ready? She isn't ready.", exru: 'Она готова? Она не готова.', extra: ['Were you at home?', "I wasn't at home."] },
      { n: 14, title: 'Do / does', emoji: '🙋', formula: 'Do/Does + S + V1?', ru: 'Вопрос к обычному глаголу в настоящем.', ex: 'Does he work here?', exru: 'Он здесь работает?', extra: ["She doesn't work here.", 'He: Does he works? — так нельзя'] },
      { n: 15, title: 'Did', emoji: '🔙', formula: 'Did + S + V1?', ru: 'Вопрос к действию в прошлом.', ex: 'Did you see him?', exru: 'Ты видел его?', extra: ["I didn't see him.", 'He: Did you saw him? — так нельзя'] },
      { n: 16, title: 'Have / has, can, will', emoji: '🎚️', formula: 'Have/Has + S + V3? · Can/Will + S + V1?', ru: 'Выносим имеющийся вспомогательный.', ex: 'Have you finished? Can you help?', exru: 'Ты закончил? Можешь помочь?', extra: ["She hasn't finished.", "They won't come."] },
      { n: 17, title: 'Wh-вопросы', emoji: '🔍', formula: 'Wh + помощник + S + V?', ru: 'What, where, when, why, how.', ex: 'Where do you live?', exru: 'Где ты живёшь?', extra: ['Who called you? — Кто звонил?', 'Who did you call? — Кому ты звонил?'] },
      { n: 18, title: 'Порядок слов', emoji: '➡️', formula: 'S + V + дополнение', ru: 'Обычно: место, затем время.', ex: 'I often meet her at school.', exru: 'Я часто встречаю её в школе.', extra: ['usually go · is usually late', 'Наречие частоты после be.'] }
    ]
  },
  {
    id: 'articles', emoji: '🅰️', tone: 'c-mint', grad: 'linear-gradient(135deg,#5b3a68,#9775b5)',
    title_en: 'Articles & Quantity', title_ru: 'Артикли и количество', sub: 'Существительные, местоимения, числа',
    hint: 'A/an выбираем по звуку, а не по букве: an hour, a university.',
    rules: [
      { n: 19, title: 'A / an', emoji: '🅰️', formula: 'a/an + ед. исчисляемое', ru: 'Один неопределённый предмет.', ex: 'I need a pen.', exru: 'Мне нужна ручка.', extra: [] },
      { n: 20, title: 'The', emoji: '👉', formula: 'the + существительное', ru: 'Конкретный, известный предмет.', ex: 'The pen is on the desk.', exru: 'Эта ручка на столе.', extra: [] },
      { n: 21, title: 'Без артикля', emoji: '🌫️', formula: 'Books / water / music', ru: 'Общее значение, мн. или неисчисляемое.', ex: 'I love music.', exru: 'Я люблю музыку.', extra: [] },
      { n: 22, title: 'Множественное число', emoji: '🍎', formula: 'book → books; child → children', ru: 'Один или несколько предметов.', ex: 'Two children are outside.', exru: 'Двое детей на улице.', extra: [] },
      { n: 23, title: 'Some / any / no', emoji: '🤔', formula: 'some, any, no + noun', ru: 'Some — обычно утв.; any — вопрос/нет.', ex: 'Do you have any questions?', exru: 'У тебя есть вопросы?', extra: [] },
      { n: 24, title: 'Much / many / a lot of', emoji: '🧮', formula: 'many + plural; much + uncountable', ru: 'A lot of подходит к обоим типам.', ex: 'How much time do we have?', exru: 'Сколько у нас времени?', extra: [] },
      { n: 25, title: 'Few / little', emoji: '🤏', formula: 'a few + plural; a little + uncountable', ru: 'С a — немного есть; без a — мало.', ex: "I've got a little time.", exru: 'У меня есть немного времени.', extra: [] },
      { n: 26, title: 'Местоимения', emoji: '👤', formula: 'I/me/my/mine; she/her/hers', ru: 'Подлежащее, объект, принадлежность.', ex: "This is my bag. It's mine.", exru: 'Это моя сумка. Она моя.', extra: [] }
    ]
  },
  {
    id: 'compare', emoji: '⚖️', tone: 'c-rose', grad: 'linear-gradient(135deg,#27506b,#5f97a3)',
    title_en: 'Comparisons & Prepositions', title_ru: 'Сравнения и предлоги', sub: 'Детали, которые делают речь точнее',
    hint: 'Прилагательное описывает предмет, наречие часто описывает действие.',
    rules: [
      { n: 27, title: 'Сравнительная степень', emoji: '📈', formula: 'adj-er / more + adj + than', ru: 'Сравниваем два предмета.', ex: 'This book is more useful.', exru: 'Эта книга полезнее.', extra: [] },
      { n: 28, title: 'Превосходная степень', emoji: '🏆', formula: 'the adj-est / the most + adj', ru: 'Самый среди группы.', ex: "It's the best answer.", exru: 'Это лучший ответ.', extra: [] },
      { n: 29, title: 'As...as', emoji: '👯', formula: 'as + adj/adv + as', ru: 'Такой же по признаку.', ex: "She's as tall as her sister.", exru: 'Она такого же роста, как сестра.', extra: [] },
      { n: 30, title: 'Too / enough', emoji: '🌡️', formula: 'too + adj; adj + enough', ru: 'Слишком / достаточно.', ex: "It's too cold to swim.", exru: 'Слишком холодно, чтобы плавать.', extra: [] },
      { n: 31, title: 'Прилагательное / наречие', emoji: '✍️', formula: 'careful → carefully', ru: 'Какой? / Как?', ex: 'He speaks slowly.', exru: 'Он говорит медленно.', extra: [] },
      { n: 32, title: 'Предлоги времени', emoji: '🕖', formula: 'at 7 · on Monday · in June', ru: 'At — время; on — день; in — период.', ex: "I'll see you on Friday.", exru: 'Увидимся в пятницу.', extra: [] },
      { n: 33, title: 'Предлоги места', emoji: '📍', formula: 'at a point · on a surface · in a space', ru: 'At — точка; on — поверхность; in — внутри.', ex: "She's at the station.", exru: 'Она на вокзале.', extra: [] },
      { n: 34, title: 'Зависимые предлоги', emoji: '🔗', formula: 'listen to · wait for · depend on', ru: 'Учи глагол вместе с предлогом.', ex: 'It depends on the price.', exru: 'Это зависит от цены.', extra: [] }
    ]
  },
  {
    id: 'modals', emoji: '💪', tone: 'c-cream', grad: 'linear-gradient(135deg,#7a4a21,#c08a3e)',
    title_en: 'Modal Verbs', title_ru: 'Модальные глаголы', sub: 'Возможности, правила, советы и просьбы',
    hint: 'После can, could, must, should, may, might, will, would — V1 без to.',
    rules: [
      { n: 35, title: 'Can / could', emoji: '💪', formula: 'can/could + V1', ru: 'Умение сейчас / в прошлом; просьба.', ex: 'Could you help me?', exru: 'Не могли бы вы мне помочь?', extra: ['I can swim. — Я умею плавать.', 'I could swim at six. — Я умел плавать в шесть лет.'] },
      { n: 36, title: 'Must / have to', emoji: '📋', formula: 'must + V1; have to + V1', ru: 'Необходимость, обязанность.', ex: 'I have to leave now.', exru: 'Мне нужно уйти сейчас.', extra: ['В прошлом: had to.', 'В будущем: will have to.'] },
      { n: 37, title: "Mustn't / don't have to", emoji: '🚫', formula: "mustn't + V1; don't have to + V1", ru: 'Запрещено / необязательно.', ex: "You don't have to come.", exru: 'Тебе необязательно приходить.', extra: ["You mustn't touch it. — Нельзя.", "You don't have to. — Не нужно."] },
      { n: 38, title: "Should / shouldn't", emoji: '💡', formula: 'should + V1', ru: 'Совет или рекомендация.', ex: 'You should check the address.', exru: 'Тебе стоит проверить адрес.', extra: ["You shouldn't worry.", 'Тебе не стоит волноваться.'] },
      { n: 39, title: 'May / might', emoji: '🌦️', formula: 'may/might + V1', ru: 'Возможно, но не точно.', ex: 'It might rain later.', exru: 'Возможно, позже пойдёт дождь.', extra: ['May I come in? — Можно войти?', 'It may rain. — Возможно, дождь.'] },
      { n: 40, title: 'Would / would like', emoji: '🙏', formula: 'would + V1; would like + to V1', ru: 'Вежливые желания и предложения.', ex: "I'd like to order, please.", exru: 'Я хотел бы сделать заказ.', extra: ['Would you like some tea?', "I'd like to = I would like to."] }
    ]
  },
  {
    id: 'gerund', emoji: '🔗', tone: 'c-lav', grad: 'linear-gradient(135deg,#3d5a80,#7f9cc4)',
    title_en: 'Infinitive & -ing', title_ru: 'Инфинитив и форма -ing', sub: 'Как правильно соединить два глагола',
    hint: 'После предлога — V-ing. После модальных — V1. Остальные сочетания лучше учить целиком.',
    rules: [
      { n: 41, title: 'To + V1', emoji: '🧭', formula: 'want / decide / hope + to V1', ru: 'Цель, решение или намерение.', ex: 'I decided to stay.', exru: 'Я решил остаться.', extra: ['Также: plan, hope, need, refuse.', 'Цель: I came to help.'] },
      { n: 42, title: 'V-ing', emoji: '📖', formula: 'enjoy / avoid / finish + V-ing', ru: 'Действие как занятие или процесс.', ex: 'I enjoy reading.', exru: 'Мне нравится читать.', extra: ['Также: mind, suggest, keep.', 'Thanks for helping!'] },
      { n: 43, title: 'Stop / remember', emoji: '🛑', formula: 'stop doing / stop to do', ru: 'Форма меняет значение.', ex: 'I stopped to answer the phone.', exru: 'Я остановился, чтобы ответить.', extra: ['stop doing — прекратить', 'stop to do — остановиться, чтобы…'] },
      { n: 44, title: 'Make / let / help', emoji: '👋', formula: 'make/let + object + V1', ru: 'Заставить / позволить.', ex: 'Let me explain.', exru: 'Позволь мне объяснить.', extra: ['They made me wait.', 'Help me (to) carry it.'] },
      { n: 45, title: 'Used to', emoji: '🕰️', formula: 'used to + V1', ru: 'Привычка или состояние в прошлом.', ex: 'I used to live in London.', exru: 'Раньше я жил в Лондоне.', extra: ['Вопрос: Did you use to…?', "Отрицание: didn't use to."] },
      { n: 46, title: 'Be / get used to', emoji: '🔄', formula: 'be/get used to + noun / V-ing', ru: 'Привыкнуть или быть привыкшим.', ex: "I'm used to getting up early.", exru: 'Я привык рано вставать.', extra: ['get used to — привыкать', 'be used to — быть привыкшим'] }
    ]
  },
  {
    id: 'conditions', emoji: '🌦️', tone: 'c-mint', grad: 'linear-gradient(135deg,#6b2737,#b05a6e)',
    title_en: 'Conditions & Complex Sentences', title_ru: 'Условия и сложные фразы', sub: 'If, when, who, because и although',
    hint: 'В обычных условиях и придаточных времени о будущем после if/when — Present Simple.',
    rules: [
      { n: 47, title: 'Zero Conditional', emoji: '❄️', formula: 'If + Present Simple, Present Simple', ru: 'Факт или закономерность.', ex: 'If you heat ice, it melts.', exru: 'Если нагревать лёд, он тает.', extra: [] },
      { n: 48, title: 'First Conditional', emoji: '☂️', formula: 'If + Present Simple, will + V1', ru: 'Реальная возможность в будущем.', ex: "If it rains, we'll stay home.", exru: 'Если пойдёт дождь, мы останемся дома.', extra: [] },
      { n: 49, title: 'Second Conditional', emoji: '💭', formula: 'If + Past Simple, would + V1', ru: 'Воображаемая ситуация сейчас/в будущем.', ex: "If I had time, I'd travel.", exru: 'Если бы у меня было время, я бы путешествовал.', extra: [] },
      { n: 50, title: 'Unless / when', emoji: '🚪', formula: 'unless = if not; when + Present', ru: 'Условие «если не» / момент в будущем.', ex: "I'll call you when I arrive.", exru: 'Я позвоню, когда приеду.', extra: [] },
      { n: 51, title: 'Who / which / that', emoji: '🧩', formula: 'noun + who/which/that + clause', ru: 'Добавляем информацию о предмете.', ex: 'The book that I bought is new.', exru: 'Книга, которую я купил, новая.', extra: [] },
      { n: 52, title: 'Where / whose', emoji: '🗺️', formula: 'place + where; noun + whose', ru: 'Где / чей.', ex: 'This is the café where we met.', exru: 'Это кафе, где мы познакомились.', extra: [] },
      { n: 53, title: 'Because / so', emoji: '🌧️', formula: 'because + причина; so + результат', ru: 'Причина и следствие.', ex: 'I was tired, so I went home.', exru: 'Я устал, поэтому пошёл домой.', extra: [] },
      { n: 54, title: 'Although / however', emoji: '🌓', formula: 'although + clause; however + comma', ru: 'Уступка / противопоставление.', ex: 'Although it rained, we went out.', exru: 'Хотя шёл дождь, мы вышли.', extra: [] }
    ]
  },
  {
    id: 'passive', emoji: '🎭', tone: 'c-sky', grad: 'linear-gradient(135deg,#37424a,#75828a)',
    title_en: 'Passive & Reported Speech', title_ru: 'Пассив и косвенная речь', sub: 'Когда важнее действие, а не исполнитель',
    hint: 'В пассиве меняется форма be, но V3 сохраняется. В косвенном вопросе порядок слов прямой.',
    rules: [
      { n: 55, title: 'Present / Past Passive', emoji: '🏗️', formula: 'am/is/are / was/were + V3', ru: 'Действие совершают над предметом.', ex: 'The bridge was built in 1894.', exru: 'Мост построили в 1894 году.', extra: ['English is spoken here.', 'The letters were sent yesterday.'] },
      { n: 56, title: 'Future / Perfect Passive', emoji: '🔮', formula: 'will be / have/has been + V3', ru: 'Будущее действие / результат.', ex: 'The work will be finished soon.', exru: 'Работу скоро закончат.', extra: ['The windows have been cleaned.', 'It must be done.'] },
      { n: 57, title: 'Say / tell', emoji: '💬', formula: 'say (that) · tell + person (that)', ru: 'Передаём чужие слова.', ex: 'She told me she was busy.', exru: 'Она сказала мне, что занята.', extra: ['She said that she was busy.', 'He: She said me. — так нельзя'] },
      { n: 58, title: 'Сдвиг времени', emoji: '⏪', formula: 'am/is → was; will → would', ru: 'После said/told часто меняем время.', ex: 'He said he would come.', exru: 'Он сказал, что придёт.', extra: ['Present → Past; can → could.', 'Сдвиг не обязателен для факта.'] },
      { n: 59, title: 'Косвенные вопросы', emoji: '❔', formula: 'ask + if/whether или wh + S + V', ru: 'Без вопросительного порядка внутри.', ex: 'She asked where I lived.', exru: 'Она спросила, где я живу.', extra: ['Where do you live? →', 'She asked where I lived.'] },
      { n: 60, title: 'Просьбы и команды', emoji: '📣', formula: 'ask/tell + person + (not) to V1', ru: 'Передаём просьбу или указание.', ex: 'He asked me to wait.', exru: 'Он попросил меня подождать.', extra: ["Don't open it. →", 'He told me not to open it.'] }
    ]
  }
];
