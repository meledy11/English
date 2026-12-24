/* ═══════════════════════════════════════════════════════════════════
   📈 ИНТОНАЦИЯ И СВЯЗНАЯ РЕЧЬ — данные для вкладки «🗣 Произношение»
   ───────────────────────────────────────────────────────────────────
   1) INTONATION_SCHEMES — 10 схем: куда идёт голос (↗ вверх, ↘ вниз,
      ↗↘ вверх-вниз) и что это меняет по смыслу. Стрелки — не мелодия
      «в герцах», а направление движения тона: его слышно и его можно
      повторить за 🔊.
   2) READING_PARAGRAPHS — 8 коротких абзацев для чтения вслух:
      темп и паузы проверяются по времени записи и числу слов, а
      интонация — по чек-листу самопроверки (мы не врём, что умеем
      оценивать мелодию: микрофон её не измеряет).
   ═══════════════════════════════════════════════════════════════════ */

const INTONATION_SCHEMES = [
  {
    id: 'yesno',
    title: 'Вопрос да/нет',
    glyph: '↗',
    pattern: 'Are you ↗ ready? · Do you ↗ like it?',
    when: 'Общий вопрос — тот, на который отвечают «да» или «нет»',
    examples: [
      { en: 'Are you ready?', ru: 'Ты готов?', note: 'голос вверх на последнем слове' },
      { en: 'Do you like coffee?', ru: 'Ты любишь кофе?', note: 'вверх на coffee' },
      { en: 'Is it far from here?', ru: 'Это далеко отсюда?', note: 'вверх на here' }
    ],
    tip: 'Русские тоже так делают, но в английском подъём заметнее — без него вопрос звучит как утверждение.'
  },
  {
    id: 'wh',
    title: 'Wh-вопрос',
    glyph: '↘',
    pattern: '↗ Where do you ↘ live? · ↗ What is your ↘ name?',
    when: 'Вопрос со словом what · where · when · why · who · how',
    examples: [
      { en: 'Where do you live?', ru: 'Где ты живёшь?', note: 'начало выше, конец вниз' },
      { en: 'What is your name?', ru: 'Как тебя зовут?', note: 'вниз на name' },
      { en: 'Why did you leave?', ru: 'Почему ты ушёл?', note: 'вниз на leave' }
    ],
    tip: 'Главная ошибка — поднимать голос в конце. Тогда звучит переспрос: «Где ты живёшь?!»'
  },
  {
    id: 'choice',
    title: 'Выбор из двух',
    glyph: '↗↘',
    pattern: 'Tea ↗ or ↘ coffee?',
    when: 'Однородные варианты: or',
    examples: [
      { en: 'Tea or coffee?', ru: 'Чай или кофе?', note: 'первый вариант вверх, второй вниз' },
      { en: 'By bus or by train?', ru: 'На автобусе или на поезде?', note: 'вверх … вниз' },
      { en: 'Today or tomorrow?', ru: 'Сегодня или завтра?', note: 'стрелка вниз на последнем' }
    ],
    tip: 'Так англичанин слышит, что ты предлагаешь выбор, а не задаёшь два вопроса подряд.'
  },
  {
    id: 'list',
    title: 'Перечисление',
    glyph: '↗↗↘',
    pattern: 'apples ↗, oranges ↗, bananas ↘',
    when: 'Список из трёх и больше элементов',
    examples: [
      { en: 'I need apples, oranges and bananas.', ru: 'Мне нужны яблоки, апельсины и бананы.', note: 'вверх, вверх, вниз' },
      { en: 'We have tea, coffee, juice and water.', ru: 'У нас есть чай, кофе, сок и вода.', note: 'последний — вниз' },
      { en: 'On Monday, Tuesday and Friday.', ru: 'В понедельник, вторник и пятницу.', note: 'точка — голос вниз' }
    ],
    tip: 'Если всё на одном уровне — список превращается в бормотание, и собеседник теряет конец фразы.'
  },
  {
    id: 'statement',
    title: 'Утверждение',
    glyph: '↘',
    pattern: 'I live in ↗ Moscow ↘ .',
    when: 'Обычное сообщение, точка в конце',
    examples: [
      { en: 'I live in Moscow.', ru: 'Я живу в Москве.', note: 'ровно, конец вниз' },
      { en: 'She works at a bank.', ru: 'Она работает в банке.', note: 'вниз на bank' },
      { en: 'We are leaving tomorrow.', ru: 'Мы уезжаем завтра.', note: 'вниз на tomorrow' }
    ],
    tip: 'Конец вниз — это «я закончил». Ровный или поднятый конец собеседник ждёт продолжения.'
  },
  {
    id: 'tag',
    title: 'Хвостик: …, isn’t it?',
    glyph: '↘↗',
    pattern: 'Nice ↘ weather, ↗ isn’t it?',
    when: 'Tag question — когда ждёшь согласия',
    examples: [
      { en: "It's cold today, isn't it?", ru: 'Сегодня холодно, правда?', note: 'хвост вверх — жду согласия' },
      { en: 'You are coming, aren’t you?', ru: 'Ты придёшь, да?', note: 'вверх = вежливая проверка' },
      { en: 'He is a doctor, isn’t he?', ru: 'Он ведь врач?', note: 'хвост вниз — уверен, просто подтверждаю' }
    ],
    tip: 'Хвост вверх — сомневаюсь и спрашиваю. Хвост вниз — уверен, жду кивка. Разница только в тоне.'
  },
  {
    id: 'polite',
    title: 'Просьба и смягчение',
    glyph: '↗',
    pattern: 'Could you ↗ help me, please?',
    when: 'Просьба, вежливый вопрос, извинение',
    examples: [
      { en: 'Could you help me, please?', ru: 'Не могли бы вы помочь?', note: 'мягко вверх на help' },
      { en: 'Sorry, could I ask you something?', ru: 'Извините, можно спросить?', note: 'вверх — не давим' },
      { en: 'Would you like some tea?', ru: 'Хотите чаю?', note: 'предложение — вверх' }
    ],
    tip: 'Вниз в просьбе звучит как приказ: «Give me the salt.» С «could you» голос должен идти вверх.'
  },
  {
    id: 'surprise',
    title: 'Восклицание',
    glyph: '↘',
    pattern: 'What a ↘ surprise! · That’s ↘ great!',
    when: 'Эмоция, удивление, радость',
    examples: [
      { en: 'What a surprise!', ru: 'Вот так сюрприз!', note: 'резко вниз, громче' },
      { en: 'That’s great!', ru: 'Это здорово!', note: 'ударение на great' },
      { en: 'I can’t believe it!', ru: 'Не могу поверить!', note: 'вниз на believe' }
    ],
    tip: 'Эмоция держится на ударных словах: чем важнее слово, тем сильнее на нём тон и громкость.'
  },
  {
    id: 'intro',
    title: 'Вводное слово',
    glyph: '↗',
    pattern: '↗ Well, ↘ I think so.',
    when: 'Well · Actually · Of course · To be honest',
    examples: [
      { en: 'Well, I think so.', ru: 'Ну, я так думаю.', note: 'вводное — вверх, дальше вниз' },
      { en: 'Actually, I prefer tea.', ru: 'Вообще-то я предпочитаю чай.', note: 'запятая = пауза' },
      { en: 'To be honest, I don’t know.', ru: 'Честно говоря, не знаю.', note: 'после запятой пауза' }
    ],
    tip: 'Вводное слово живёт высоко и отдельно: так речь звучит живо, а не заученно.'
  },
  {
    id: 'doubt',
    title: 'Сомнение и переспрос',
    glyph: '↗↗',
    pattern: '↗ Really? · ↗ Sorry, ↗ what?',
    when: 'Не расслышал, удивился, переспрашиваешь',
    examples: [
      { en: 'Really?', ru: 'Правда?', note: 'два раза вверх' },
      { en: 'Sorry, what did you say?', ru: 'Прости, что ты сказал?', note: 'вверх на what' },
      { en: 'You did what?', ru: 'Ты что сделал?', note: 'подъём в конце даже в wh-вопросе' }
    ],
    tip: 'Это единственный wh-вопрос, где голос идёт вверх: так показывает, что ты не расслышал.'
  }
];

const READING_PARAGRAPHS = [
  {
    id: 'morning',
    emoji: '☀️',
    title: 'Утро',
    text: "I get up at seven. I open the window and make coffee. Then I have a quick shower and get dressed. I leave home at eight and walk to the bus stop. The bus is usually on time, and I read the news on the way.",
    ru: 'Я встаю в семь. Открываю окно и варю кофе. Потом быстро принимаю душ и одеваюсь. Выхожу из дома в восемь и иду к автобусной остановке. Автобус обычно приходит вовремя, и по дороге я читаю новости.',
    focus: ['конец каждой фразы — голос вниз', 'после точки — короткая пауза', 'usually и quick — ударные']
  },
  {
    id: 'cafe',
    emoji: '☕',
    title: 'В кофейне',
    text: "Good morning! Could I have a large latte, please? And could you add a croissant? How much is it? Thank you. No, I don't need a bag. Have a nice day!",
    ru: 'Доброе утро! Можно большой латте, пожалуйста? И добавьте круассан. Сколько с меня? Спасибо. Нет, пакет не нужен. Хорошего дня!',
    focus: ['вопросы — голос вверх', 'please — мягко, без нажима', 'Have a nice day — вниз, тепло']
  },
  {
    id: 'directions',
    emoji: '🗺️',
    title: 'Как пройти',
    text: "Excuse me, where is the station? Go straight and turn left at the traffic lights. Is it far? No, it's about five minutes on foot. Thank you very much! You're welcome.",
    ru: 'Извините, где вокзал? Идите прямо и поверните налево на светофоре. Это далеко? Нет, минут пять пешком. Большое спасибо! Пожалуйста.',
    focus: ['where is — голос вниз, wh-вопрос', 'Is it far? — вверх', 'перечисление действий — пауза между ними']
  },
  {
    id: 'weather',
    emoji: '🌦️',
    title: 'Погода',
    text: "It's cold today, isn't it? It was sunny yesterday, but now it's raining. I think we should take an umbrella. The forecast says it will be warmer at the weekend.",
    ru: 'Сегодня холодно, правда? Вчера было солнечно, а сейчас идёт дождь. Думаю, нужно взять зонт. По прогнозу на выходных будет теплее.',
    focus: ['isn’t it? — хвост вверх', 'but — пауза перед ним', 'at the weekend — вниз, конец фразы']
  },
  {
    id: 'plans',
    emoji: '📅',
    title: 'Планы',
    text: "On Saturday I'm meeting a friend. We are going to a small restaurant near the park. After lunch we might walk around the city, and in the evening I will study English for an hour.",
    ru: 'В субботу я встречаюсь с другом. Мы идём в маленький ресторан рядом с парком. После обеда, может быть, погуляем по городу, а вечером я час позанимаюсь английским.',
    focus: ['перечисление планов — вверх, вверх, вниз', 'might — тише, это неуверенность', 'an hour — без паузы внутри']
  },
  {
    id: 'work',
    emoji: '💼',
    title: 'На работе',
    text: "Sorry, I'm late. The metro was delayed. Could we start the meeting in ten minutes? I need to print two documents. Also, I sent you the report yesterday — did you get it?",
    ru: 'Извините, я опоздал. Метро задержалось. Можем начать встречу через десять минут? Мне нужно распечатать два документа. И ещё: я отправил вам отчёт вчера — вы его получили?',
    focus: ['Sorry — вверх, извинение', 'Could we — просьба вверх', 'did you get it? — вверх (да/нет)']
  },
  {
    id: 'story',
    emoji: '📖',
    title: 'Короткая история',
    text: "Last summer we went to the sea. The train took six hours, and the children were very happy. We swam every morning, ate fish in a small cafe and watched the sun go down. It was the best week of the year.",
    ru: 'Прошлым летом мы поехали на море. Поезд шёл шесть часов, и дети были очень счастливы. Мы плавали каждое утро, ели рыбу в маленьком кафе и смотрели, как садится солнце. Это была лучшая неделя года.',
    focus: ['прошлое — ударные глаголы', 'перечисление — вверх-вверх-вниз', 'the best week — сильнее, это вывод']
  },
  {
    id: 'opinion',
    emoji: '💭',
    title: 'Мнение',
    text: "In my opinion, learning English is easier when you speak every day. Of course, grammar matters, but practice matters more. To be honest, ten minutes a day is better than two hours once a month.",
    ru: 'По-моему, английский учится легче, когда говоришь каждый день. Конечно, грамматика важна, но практика важнее. Честно говоря, десять минут в день лучше, чем два часа раз в месяц.',
    focus: ['In my opinion — вводное, вверх', 'but — пауза и контраст', 'better than — ударение на better']
  }
];

if (typeof window !== 'undefined') {
  window.INTONATION_SCHEMES = INTONATION_SCHEMES;
  window.READING_PARAGRAPHS = READING_PARAGRAPHS;
}
