/* 📚 Постеры с картинок пользователя — в «🗂 Мои таблицы», обучение для русских:
   у каждого пункта есть русский перевод, а где нужно — русское пояснение правила.
   Формат: window.POSTERS_RU = [{id, level, group, emoji, tone, title, ru, items:[{en,ru,ex,exru,emoji}]}]
   tables-app.js регистрирует каждый постер таблицей kind:'cols'. */
(function () {
  "use strict";
  function it(en, ru, ex, exru, emoji, hl) {
    var o = { en: en, ru: ru, ex: ex || "", exru: exru || "", emoji: emoji || "" };
    if (hl) o.hl = hl;
    return o;
  }
  var P = [];
  function poster(p) { P.push(p); }

  /* ── 1. Take: четыре ветки с картинками ── */
  poster({
    id: "take-colloc", level: "B1", group: "Глаголы", emoji: "🤲", tone: "c-blue",
    title: "Take, take off, take out, take care of",
    ru: "Take — брать / делать действие: take a shower — принять душ (take здесь не «взять»).",
    sections: [
      { name: "Take", emoji: "🚿", n: 3, hint: "take + действие: принять душ, сделать фото, передохнуть" },
      { name: "Take off", emoji: "👟", n: 3, hint: "take off — снимать одежду, обувь" },
      { name: "Take out", emoji: "🗑️", n: 3, hint: "take out — доставать, выносить" },
      { name: "Take care of", emoji: "❤️", n: 3, hint: "take care of — заботиться, ухаживать, следить" }
    ],
    items: [
      it("Take a shower", "принять душ", "", "", "🚿", "Take"),
      it("Take a photo", "сделать фото, сфотографировать", "", "", "📸", "Take"),
      it("Take a break", "сделать перерыв, передохнуть", "", "", "☕", "Take"),
      it("Take off your shoes", "снять обувь (take off — снимать одежду)", "", "", "👟", "Take off"),
      it("Take off your jacket", "снять куртку", "", "", "🧥", "Take off"),
      it("Take off your hat", "снять шляпу", "", "", "🎩", "Take off"),
      it("Take out the trash", "вынести мусор (take out — доставать, выносить)", "", "", "🗑️", "Take out"),
      it("Take out your phone", "достать телефон", "", "", "📱", "Take out"),
      it("Take out your notebook", "достать тетрадь, блокнот", "", "", "📓", "Take out"),
      it("Take care of your family", "заботиться о семье (take care of — ухаживать, следить)", "", "", "👨‍👩‍👧", "Take care of"),
      it("Take care of your health", "следить за здоровьем", "", "", "❤️", "Take care of"),
      it("Take care of your pet", "ухаживать за питомцем", "", "", "🐶", "Take care of")
    ]
  });

  /* ── 2. Fill: пять веток ── */
  (function () {
    var groups = [
      { h: "fill out", e: "📋", hint: "fill out — заполнить бланк целиком: форму, анкету, заявление", rows: [
        ["Fill out a form", "заполнить форму"],
        ["Fill out an application", "заполнить заявление"],
        ["Fill out a survey", "заполнить анкету, опрос"],
        ["Fill out the paperwork", "заполнить документы, бумаги"],
        ["Fill out a questionnaire", "заполнить анкету, опросник"]
      ]},
      { h: "fill up", e: "⛽", hint: "fill up — наполнить доверху: бак, ванну, бутылку", rows: [
        ["Fill up the gas tank", "заправить бак"],
        ["Fill up a water bottle", "наполнить бутылку водой"],
        ["Fill up the bathtub", "наполнить ванну"],
        ["Fill up your cup", "наполнить чашку"],
        ["Fill up the container", "наполнить контейнер"]
      ]},
      { h: "fill in", e: "✏️", hint: "fill in — вписать недостающее: пропуски, слова, детали", rows: [
        ["Fill in the blanks", "заполнить пропуски"],
        ["Fill in the missing words", "вписать недостающие слова"],
        ["Fill in the details", "заполнить детали, данные"],
        ["Fill in the information", "внести информацию"],
        ["Fill in the form", "заполнить форму (вписать данные)"]
      ]},
      { h: "fill with", e: "🥗", hint: "fill with — наполнить чем-то: водой, едой, любовью", rows: [
        ["Fill with water", "наполнить водой"],
        ["Fill with air", "наполнить воздухом: надуть"],
        ["Fill with food", "наполнить едой"],
        ["Fill with love", "наполнить любовью"],
        ["Fill with confidence", "придать уверенности"]
      ]},
      { h: "fill up on", e: "🍔", hint: "fill up on — наесться, набраться: снеков, энергии, сна", rows: [
        ["Fill up on snacks", "перекусить снеками"],
        ["Fill up on fruits", "наесться фруктов"],
        ["Fill up on water", "напиться воды"],
        ["Fill up on energy", "набраться энергии"],
        ["Fill up on sleep", "выспаться"]
      ]}
    ];
    var items = [];
    groups.forEach(function (g) {
      g.rows.forEach(function (r) { items.push(it(r[0], r[1] + " · " + g.h, "", "", g.e, g.h.charAt(0).toUpperCase() + g.h.slice(1))); });
    });
    poster({
      id: "fill-phrasal", level: "B1", group: "Глаголы", emoji: "📝", tone: "c-pink",
      title: "Fill out / fill up / fill in / fill with / fill up on",
      ru: "out — заполнить бланк целиком · up — наполнить доверху · in — вписать · with — наполнить чем-то · up on — наесться, набраться.",
      sections: groups.map(function (g) { return { name: g.h.charAt(0).toUpperCase() + g.h.slice(1), emoji: g.e, n: g.rows.length, hint: g.hint }; }),
      items: items
    });
  })();

  /* ── 3. Артикли: четыре облачка ── */
  poster({
    id: "articles-quick", num: true, level: "A2", group: "Грамматика A2–B1", emoji: "🎈", tone: "c-peach",
    title: "Articles: a / an / the / no article",
    ru: "Смотри на ЗВУК, а не на букву: an hour (h не читается), но a university (звук «ю»).",
    items: [
      it("a", "один, неопределённый предмет · перед согласным звуком", "I have a cat.", "У меня есть кошка.", "🐱"),
      it("an", "один, неопределённый предмет · перед гласным звуком", "She eats an apple.", "Она ест яблоко.", "🍎"),
      it("the", "конкретный, уже известный предмет: the sun — солнце (оно одно)", "The sun is very bright.", "Солнце очень яркое.", "☀️"),
      it("(no article)", "без артикля: общее понятие, а не конкретный предмет", "I love music.", "Я люблю музыку.", "🎵")
    ]
  });

  /* ── 4. Much / many / a lot of / few / little ── */
  (function () {
    var groups = [
      { h: "much", e: "💧", rule: "much + неисчисляемое", hint: "much + неисчисляемое (вода, деньги, время). В утвердительных предложениях чаще a lot of: I have a lot of time.", rows: [
        ["much water", "много воды"], ["much money", "много денег"], ["much time", "много времени"],
        ["much sugar", "много сахара"], ["much information", "много информации"]
      ]},
      { h: "many", e: "📚", rule: "many + исчисляемое (можно посчитать)", hint: "many + исчисляемое во множественном числе: книги, друзья, вопросы — можно посчитать по одному", rows: [
        ["many books", "много книг"], ["many friends", "много друзей"], ["many cars", "много машин"],
        ["many students", "много студентов"], ["many questions", "много вопросов"]
      ]},
      { h: "a lot of", e: "⏳", rule: "a lot of — подходит ко всем", hint: "a lot of — много. Подходит и к считаемым, и к неисчисляемым: a lot of books, a lot of water", rows: [
        ["a lot of work", "много работы"], ["a lot of people", "много людей"], ["a lot of money", "много денег"],
        ["a lot of food", "много еды"], ["a lot of time", "много времени"]
      ]},
      { h: "few", e: "👥", rule: "few + исчисляемое = мало (почти нет)", hint: "few + исчисляемое = мало, почти нет. А a few — немного, но есть: a few friends", rows: [
        ["few friends", "мало друзей"], ["few opportunities", "мало возможностей"], ["few mistakes", "мало ошибок"],
        ["few seats", "мало мест"], ["few options", "мало вариантов"]
      ]},
      { h: "little", e: "🥛", rule: "little + неисчисляемое = мало (чуть-чуть)", hint: "little + неисчисляемое = мало, едва хватает. А a little — немного, но достаточно: a little water", rows: [
        ["little water", "мало воды"], ["little money", "мало денег"], ["little time", "мало времени"],
        ["little knowledge", "мало знаний"], ["little hope", "мало надежды"]
      ]}
    ];
    var items = [];
    groups.forEach(function (g) {
      g.rows.forEach(function (r) { items.push(it(r[0], r[1], "", "", g.e, g.h)); });
    });
    poster({
      id: "much-many", level: "A2", group: "Грамматика A2–B1", emoji: "🥛", tone: "c-mint",
      title: "Much / many / a lot of / few / little",
      ru: "much — неисчисляемое (вода, деньги) · many — считаемое (книги) · a lot of — и то, и другое · few/little — мало, почти нет.",
      sections: groups.map(function (g) { return { name: g.h, emoji: g.e, n: g.rows.length, hint: g.hint }; }),
      items: items
    });
  })();

  /* ── 5–7. Сокращения (contractions): генерируем из матриц плаката ──
     В исходном плакате есть столбик DID с формами на 'd — это ошибка плаката:
     'd = would/had, у did сокращения нет. Мы даём правильные столбики. */
  function contrPoster(id, title, ru, emojiP, tone, rows, rowEmoji, cols) {
    var items = [];
    cols.forEach(function (c) {
      rows.forEach(function (row, i) {
        var f = c.forms[i];
        if (!f) return;
        items.push(it(f, row + " + " + c.hint, "", "", rowEmoji[i] || "👉"));
      });
    });
    var sections = cols.map(function (c) {
      return { name: c.name || c.hint, hint: c.hint, n: c.forms.filter(Boolean).length };
    });
    poster({ id: id, level: "A2", group: "Грамматика A2–B1", emoji: emojiP, tone: tone, title: title, ru: ru, sections: sections, items: items });
  }
  contrPoster("contr-pronouns", "Contractions: pronouns",
    "I'm, you've, he'll… — местоимение + вспомогательный глагол сливаются. 'd = would или had.",
    "🔤", "c-yellow",
    ["I", "you", "he", "she", "it", "we", "they"],
    ["🙋", "👉", "👨", "👩", "📦", "👥", "🧑‍🤝‍🧑"],
    [
      { name: "TO BE", hint: "am/is/are — быть", forms: ["I'm", "You're", "He's", "She's", "It's", "We're", "They're"] },
      { name: "HAVE / HAS", hint: "have/has — «уже сделал» (perfect)", forms: ["I've", "You've", "He's", "She's", "It's", "We've", "They've"] },
      { name: "'D — WOULD / HAD", hint: "would/had — «бы» или «уже»", forms: ["I'd", "You'd", "He'd", "She'd", "It'd", "We'd", "They'd"] },
      { name: "WILL", hint: "will — будущее", forms: ["I'll", "You'll", "He'll", "She'll", "It'll", "We'll", "They'll"] }
    ]);
  contrPoster("contr-questions", "Contractions: question words",
    "Who's, where've, how'll… — вопросительное слово + глагол. Who's = who is И who has — смотри, что дальше.",
    "❓", "c-blue",
    ["who", "what", "when", "where", "which", "why", "how"],
    ["🧑", "🎁", "🕐", "📍", "🔀", "🤷", "⚙️"],
    [
      { name: "IS", hint: "is — есть (ед. число)", forms: ["Who's", "What's", "When's", "Where's", "Which's", "Why's", "How's"] },
      { name: "ARE", hint: "are — есть (мн. число)", forms: ["Who're", "What're", "When're", "Where're", "Which're", "Why're", "How're"] },
      { name: "HAVE", hint: "have — «уже»", forms: ["Who've", "What've", "When've", "Where've", "Which've", "Why've", "How've"] },
      { name: "'D — WOULD / HAD", hint: "would/had — «бы» или «уже»", forms: ["Who'd", "What'd", "When'd", "Where'd", "Which'd", "Why'd", "How'd"] },
      { name: "WILL", hint: "will — будущее", forms: ["Who'll", "What'll", "When'll", "Where'll", "Which'll", "Why'll", "How'll"] }
    ]);
  contrPoster("contr-this-that", "Contractions: this / that / here / there",
    "That's, there's, here'll… — указательные слова и here/there + глагол. There's = there is.",
    "☝️", "c-lav",
    ["this", "these", "that", "those", "here", "there"],
    ["☝️", "✌️", "👉", "👉🏻", "📍", "📌"],
    [
      { name: "IS", hint: "is — есть (ед. число)", forms: ["This's", null, "That's", null, "Here's", "There's"] },
      { name: "ARE", hint: "are — есть (мн. число)", forms: [null, "These're", null, "Those're", "Here're", "There're"] },
      { name: "'D — WOULD / HAD", hint: "would/had — «бы» или «уже»", forms: ["This'd", "These'd", "That'd", "Those'd", "Here'd", "There'd"] },
      { name: "WILL", hint: "will — будущее", forms: ["This'll", "These'll", "That'll", "Those'll", "Here'll", "There'll"] }
    ]);

  /* 📊 this/that/here/there — матрица как aux-таблица: строки × столбики, пример в каждой ячейке */
  P[P.length - 1].matrix = {
    corner: "что · где",
    note: "this / that / here / there + is / are / 'd / will",
    hint: "There's = there is («там есть»). 'd здесь чаще всего would: That'd be lovely — «это было бы чудесно».",
    cols: [
      { name: "IS", hint: "есть (ед. число)" },
      { name: "ARE", hint: "есть (мн. число)" },
      { name: "'D", hint: "would — «бы»" },
      { name: "WILL", hint: "будет" }
    ],
    rows: [
      { label: "this", ru: "этот", cells: [
        { en: "This's", ex: "This's nice.", exru: "Это хорошо." }, null,
        { en: "This'd", ex: "This'd be great.", exru: "Это было бы здорово." },
        { en: "This'll", ex: "This'll be fun.", exru: "Это будет весело." } ] },
      { label: "these", ru: "эти", cells: [
        null, { en: "These're", ex: "These're my books.", exru: "Это мои книги." },
        { en: "These'd", ex: "These'd be perfect.", exru: "Это было бы идеально." },
        { en: "These'll", ex: "These'll help you.", exru: "Это тебе поможет." } ] },
      { label: "that", ru: "тот", cells: [
        { en: "That's", ex: "That's my brother.", exru: "Это мой брат." }, null,
        { en: "That'd", ex: "That'd be lovely.", exru: "Это было бы чудесно." },
        { en: "That'll", ex: "That'll take time.", exru: "Это займёт время." } ] },
      { label: "those", ru: "те", cells: [
        null, { en: "Those're", ex: "Those're your shoes.", exru: "Это твоя обувь." },
        { en: "Those'd", ex: "Those'd be too expensive.", exru: "Это было бы слишком дорого." },
        { en: "Those'll", ex: "Those'll be ready soon.", exru: "Это скоро будет готово." } ] },
      { label: "here", ru: "здесь", cells: [
        { en: "Here's", ex: "Here's your coffee.", exru: "Вот ваш кофе." },
        { en: "Here're", ex: "Here're your keys.", exru: "Вот твои ключи." },
        { en: "Here'd", ex: "Here'd be warmer.", exru: "Здесь было бы теплее." },
        { en: "Here'll", ex: "Here'll be quieter.", exru: "Здесь будет тише." } ] },
      { label: "there", ru: "там", cells: [
        { en: "There's", ex: "There's a shop near here.", exru: "Там рядом есть магазин." },
        { en: "There're", ex: "There're three cats.", exru: "Там три кошки." },
        { en: "There'd", ex: "There'd be a problem.", exru: "Была бы проблема." },
        { en: "There'll", ex: "There'll be a bus soon.", exru: "Скоро будет автобус." } ] }
    ]
  };

  /* ── 8–10. In front of / behind / beside ── */
  function prepPoster(id, prep, emojiP, tone, titleRu, nouns, exc) {
    var items = nouns.map(function (n) {
      var en = prep + " " + n[0];
      return it(en, (exc && exc[en]) || n[1], "", "", emojiP, prep);
    });
    poster({
      id: id, level: "A2", group: "Грамматика A2–B1", emoji: emojiP, tone: tone,
      title: ["In front of", "Behind", "Beside"][id === "prep-front" ? 0 : id === "prep-behind" ? 1 : 2],
      ru: titleRu, items: items
    });
  }
  prepPoster("prep-front", "in front of", "🏠", "c-blue",
    "in front of — перед чем-то (перед домом, перед школой).",
    [["the house", "перед домом"], ["the school", "перед школой"], ["the mirror", "перед зеркалом"],
     ["the building", "перед зданием"], ["the door", "перед дверью"], ["the camera", "перед камерой"],
     ["the shop", "перед магазином"], ["the car", "перед машиной"], ["the office", "перед офисом"],
     ["the hotel", "перед отелем"], ["the hospital", "перед больницей"], ["the classroom", "перед классом"],
     ["the bus", "перед автобусом"], ["the gate", "перед воротами"], ["the station", "перед вокзалом"],
     ["the audience", "перед аудиторией, перед зрителями"], ["the teacher", "перед учителем"],
     ["everyone", "перед всеми"], ["the screen", "перед экраном"], ["the entrance", "перед входом"]]);
  prepPoster("prep-behind", "behind", "🌳", "c-pink",
    "behind — за чем-то (за домом, за дверью). Три последние пары — устойчивые фразы.",
    [["the door", "за дверью"], ["the house", "за домом"], ["the tree", "за деревом"], ["the wall", "за стеной"],
     ["the building", "за зданием"], ["the school", "за школой"], ["the car", "за машиной"], ["the bus", "за автобусом"],
     ["the curtain", "за занавеской"], ["the sofa", "за диваном"], ["the chair", "за стулом"],
     ["the mountain", "за горой"], ["the clouds", "за облаками"], ["the garden", "за садом"], ["the shop", "за магазином"],
     ["the scenes", "за кулисами"], ["schedule", "отставая от графика"], ["the times", "устаревший, отстал от времени"],
     ["the station", "за вокзалом"], ["the window", "за окном"]]);
  prepPoster("prep-beside", "beside", "🏞️", "c-mint",
    "beside — рядом с чем-то, около (около реки, рядом с другом).",
    [["the river", "около реки"], ["the road", "около дороги"], ["the lake", "около озера"],
     ["the window", "около окна"], ["the door", "около двери"], ["the table", "около стола"],
     ["the bed", "около кровати"], ["the chair", "около стула"], ["the sofa", "около дивана"],
     ["the school", "около школы"], ["the hospital", "около больницы"], ["the park", "около парка"],
     ["the church", "около церкви"], ["the garden", "около сада"], ["the house", "около дома"],
     ["the building", "около здания"], ["the teacher", "рядом с учителем"], ["my friend", "рядом с моим другом"],
     ["the fireplace", "около камина"], ["the swimming pool", "около бассейна"]]);

  /* ── 11. Stop saying this — say this instead (два плаката, дубли убраны) ── */
  (function () {
    var rows = [
      ["I'm doing great.", "У меня всё отлично.", "I am very well.", "👍", "doing great"],
      ["I'm exhausted.", "Я вымотался, обессилел.", "I am very tired.", "😴", "exhausted"],
      ["I'm really upset.", "Я очень расстроен.", "I am very upset.", "😢", "really upset"],
      ["I apologize.", "Прошу прощения. Извиняюсь.", "I am very sorry.", "🙏", "apologize"],
      ["I'm swamped.", "Я завален делами.", "I am very busy.", "🌊", "swamped"],
      ["I'm running late.", "Я опаздываю.", "I am very late.", "🏃", "running late"],
      ["I'm on cloud nine.", "Я на седьмом небе от счастья.", "I am very happy.", "☁️", "on cloud nine"],
      ["I'm starving.", "Я умираю с голоду.", "I am very hungry.", "🍽️", "starving"],
      ["I'm parched.", "Меня мучает жажда, очень хочется пить.", "I am very thirsty.", "💧", "parched"],
      ["I'm so bored.", "Мне так скучно.", "I am very bored.", "🥱", "so bored"],
      ["I'm thrilled.", "Я в восторге.", "I am very excited.", "🎉", "thrilled"],
      ["I'm freezing.", "Я замерзаю.", "I am very cold.", "🥶", "freezing"],
      ["I'm broke.", "У меня нет денег, я на мели.", "I am very poor.", "💸", "broke"],
      ["I'm puzzled.", "Я озадачен, не понимаю.", "I am very confused.", "🧩", "puzzled"],
      ["I'm anxious.", "Я тревожусь, нервничаю.", "I am very nervous.", "😬", "anxious"],
      ["I'm furious.", "Я в ярости.", "I am very angry.", "😡", "furious"],
      ["I'm unmotivated.", "У меня нет никакой мотивации.", "I am very lazy.", "🦥", "unmotivated"],
      ["I'm loaded.", "Я богат, при деньгах (разговорно).", "I am very rich.", "💰", "loaded"],
      ["It doesn't matter to me.", "Мне всё равно.", "I don't care.", "🤷", "doesn't matter to me"],
      ["I'm utterly confused.", "Я совершенно запутался.", "I am very confused.", "😵‍💫", "utterly confused"],
      ["I'm amazed.", "Я поражён, приятно удивлён.", "I am very surprised.", "😲", "amazed"],
      ["I'll give it a shot.", "Я попробую, дам этому шанс.", "I will try.", "🎯", "give it a shot"],
      ["I'm over the moon.", "Я счастлив, в полном восторге.", "I am very happy.", "🌙", "over the moon"],
      ["I have no idea.", "Понятия не имею.", "I don't know.", "🤔", "no idea"],
      ["I'm on the same page with you.", "Я с тобой полностью согласен (мы на одной волне).", "I agree with you.", "📄", "on the same page with you"],
      ["It costs an arm and a leg.", "Это стоит целое состояние, очень дорого.", "It is very expensive.", "🦵", "costs an arm and a leg"]
    ];
    poster({
      id: "stop-saying", num: true, level: "B1", group: "Разговорный английский", emoji: "🚫", tone: "c-peach",
      title: "Stop saying this — say this instead",
      ru: "Не «I am very + прилагательное», а живая фраза носителя: I'm exhausted вместо I am very tired.",
      items: rows.map(function (r) { return it(r[0], r[1] + " · не так: " + r[2], "", "", r[3], r[4]); })
    });
  })();

  /* ── 12. Daily Conversations: basic → better (11–20) ── */
  poster({
    id: "daily-conv", num: true, level: "A2", group: "Разговорный английский", emoji: "💬", tone: "c-blue",
    title: "Daily Conversations: basic → better",
    ru: "Basic — короткий простой ответ · Better — как говорят носители: полное предложение + вежливая добавка.",
    items: [
      it("Do you understand?", "Понимаешь? · Basic: Yes, I do.", "Yes, I understand it clearly.", "Да, я всё хорошо понял.", "💡", "understand it clearly"),
      it("What are you looking for?", "Что ты ищешь? · Basic: My phone.", "I'm looking for my phone. Have you seen it?", "Я ищу телефон. Ты его не видел?", "📱", "looking for my phone"),
      it("What happened?", "Что случилось? · Basic: Nothing.", "Nothing serious. Everything is fine.", "Ничего серьёзного. Всё в порядке.", "✅", "Nothing serious"),
      it("Can I ask you something?", "Можно спросить? · Basic: Yes.", "Of course! Go ahead.", "Конечно! Спрашивай.", "💬", "Go ahead"),
      it("See you later.", "Увидимся позже. · Basic: Bye.", "See you later. Take care!", "Увидимся! Береги себя!", "👋", "Take care"),
      it("How are you feeling?", "Как ты себя чувствуешь? · Basic: I'm okay.", "I'm feeling much better now.", "Сейчас чувствую себя намного лучше.", "😊", "much better now"),
      it("Do you have time?", "У тебя есть время? · Basic: Yes, I do.", "Yes, I have some time.", "Да, у меня есть немного времени.", "🕐", "some time"),
      it("Where are you going?", "Куда ты идёшь? · Basic: To the market.", "I'm going to the market.", "Я иду на рынок.", "🏪", "going to the market"),
      it("Would you like to join?", "Хочешь присоединиться? · Basic: Yes, I would.", "Yes, I'd love to join.", "Да, с удовольствием присоединюсь.", "👥", "love to join"),
      it("Do you need any help?", "Тебе нужна помощь? · Basic: No, thanks.", "No, thank you. I'm fine.", "Нет, спасибо. Всё хорошо.", "🤝", "I'm fine")
    ]
  });

  /* ── 13. Polite ways to say no in office emails ── */
  poster({
    id: "polite-no", num: true, level: "B1", group: "Разговорный английский", emoji: "📧", tone: "c-lav",
    title: "Polite ways to say no (office emails)",
    ru: "Вежливый отказ коллеге: «нет» не грубо, а с объяснением или предложением альтернативы.",
    items: [
      it("I'd love to help, but I'm currently at full capacity.", "Хотел бы помочь, но я сейчас полностью загружен.", "Can you take this on as well?", "Можешь взять это ещё на себя?", "📧", "at full capacity"),
      it("I'm unable to share it today, but I can send it by tomorrow.", "Не смогу отправить сегодня, но отправлю к завтрашнему дню.", "Can you share the report today?", "Можешь прислать отчёт сегодня?", "📊", "by tomorrow"),
      it("Unfortunately, I won't be able to join due to a prior commitment.", "К сожалению, не смогу присоединиться из-за ранее запланированной встречи.", "Can you attend this meeting?", "Можешь прийти на эту встречу?", "🗓️", "prior commitment"),
      it("I'm afraid I can't extend it at this time.", "Боюсь, сейчас я не смогу продлить срок.", "Can you extend the deadline?", "Можешь продлить срок?", "⏰", "can't extend it"),
      it("I'm not able to do that right now, but I can suggest an alternative.", "Сейчас не смогу, но могу предложить альтернативу.", "Can you make these changes?", "Можешь внести эти правки?", "🔀", "suggest an alternative"),
      it("I'm not available this weekend.", "Я недоступен в эти выходные.", "Can you work this weekend?", "Можешь поработать в эти выходные?", "🌴", "not available"),
      it("I won't be able to join this project right now.", "Сейчас я не смогу присоединиться к этому проекту.", "Can you join the project?", "Можешь присоединиться к проекту?", "🗂️", "won't be able to join"),
      it("I'm unable to do it ASAP, but I'll get it done as soon as possible.", "Не смогу срочно, но сделаю как можно скорее.", "Can you do it ASAP?", "Можешь сделать это срочно (ASAP)?", "🏃", "as soon as possible")
    ]
  });

  /* ── 14. 13 things I've stopped saying at work ── */
  (function () {
    var rows = [
      ["Sorry for rescheduling.", "Прости, что переношу встречу.", "Thanks for being flexible.", "Спасибо за гибкость.", "🗓️", "being flexible"],
      ["Sorry to bother you.", "Прости, что беспокою.", "Thanks for carving out time.", "Спасибо, что выкроил время.", "⏳", "carving out time"],
      ["Sorry for venting.", "Прости, что выговорился.", "Thanks for listening.", "Спасибо, что выслушал.", "👂", "listening"],
      ["Sorry for running late.", "Прости, что опаздываю.", "Thanks so much for waiting.", "Большое спасибо за ожидание.", "🏃", "so much for waiting"],
      ["Sorry I had to take that.", "Прости, что пришлось это взять (ответить).", "Thanks for your patience.", "Спасибо за терпение.", "🧘", "your patience"],
      ["Sorry for jumping in.", "Прости, что вклинился.", "I have an idea that may help.", "У меня есть идея, которая может помочь.", "💡", "an idea that may help"],
      ["Sorry for the mistake.", "Прости за ошибку.", "Thanks for catching that.", "Спасибо, что заметил ошибку.", "🔍", "catching that"],
      ["Sorry, I don't get it.", "Прости, я не понимаю.", "Could you repeat that?", "Не могли бы вы повторить?", "🔁", "repeat that"],
      ["Sorry, does that make any sense?", "Прости, это вообще понятно?", "I'm happy to answer any questions.", "С удовольствием отвечу на вопросы.", "❓", "happy to answer any questions"],
      ["Sorry for asking so many questions.", "Прости, что задаю столько вопросов.", "I appreciate your guidance.", "Ценю ваши подсказки и руководство.", "🧭", "your guidance"],
      ["Sorry for the delay.", "Прости за задержку.", "Thanks for your understanding.", "Спасибо за понимание.", "🙏", "your understanding"],
      ["Sorry if this is a silly question.", "Прости, если вопрос глупый.", "I'd like to clarify this.", "Хотел бы это уточнить.", "🔎", "clarify this"],
      ["Sorry for taking up your time.", "Прости, что отнимаю твоё время.", "Thanks for the time and support.", "Спасибо за время и поддержку.", "🤲", "time and support"]
    ];
    poster({
      id: "work-no-sorry", num: true, level: "B1", group: "Разговорный английский", emoji: "💼", tone: "c-cream",
      title: "13 things I've stopped saying at work",
      ru: "На работе вместо вечного «sorry» — благодарность: Thanks for… звучит увереннее.",
      items: rows.map(function (r) { return it(r[2], r[3] + " · вместо: " + r[0], r[0], r[1], r[4], r[5]); })
    });
  })();

  /* ── 15. Law, crime & justice: 15 слов ── */
  (function () {
    var rows = [
      ["Witness", "свидетель", "A person who sees an event or gives evidence in court.", "Человек, который видел событие или даёт показания в суде."],
      ["Plaintiff", "истец", "A person who brings a civil case against another person in court.", "Человек, который подаёт гражданский иск против другого в суде."],
      ["Defendant", "подсудимый, ответчик", "A person accused of a crime in court.", "Человек, которого обвиняют в преступлении в суде."],
      ["Convict", "осуждённый", "A person who has been found guilty of a crime.", "Человек, признанный виновным в преступлении."],
      ["Accomplice", "сообщник", "A person who helps another commit a crime.", "Человек, который помогает совершить преступление."],
      ["Arsonist", "поджигатель", "A person who deliberately sets fire to property.", "Человек, который умышленно поджигает имущество."],
      ["Forger", "фальсификатор", "A person who creates fake documents or signatures.", "Человек, который подделывает документы или подписи."],
      ["Perjurer", "лжесвидетель (нарушивший присягу)", "A person who deliberately lies while under oath.", "Человек, который умышленно лжёт под присягой."],
      ["Traitor", "предатель", "A person who betrays their country or cause.", "Человек, который предаёт свою страну или дело."],
      ["Hostage", "заложник", "A person held captive to force another person or authority to meet demands.", "Человек, удерживаемый в плену, чтобы заставить других выполнить требования."],
      ["Smuggler", "контрабандист", "A person who moves goods illegally across a border.", "Человек, который незаконно перевозит товары через границу."],
      ["Poacher", "браконьер", "A person who hunts illegally, especially on protected or private land.", "Человек, который незаконно охотится на охраняемой или чужой земле."],
      ["Trespasser", "нарушитель границ собственности", "A person who enters someone's property without permission.", "Человек, который заходит на чужую собственность без разрешения."],
      ["Bigamist", "двоеженец (бигамист)", "A person who is married to two people at the same time.", "Человек, состоящий в браке сразу с двумя людьми."],
      ["Vagrant", "бродяга", "A person who wanders from place to place without a home or regular employment.", "Человек, который бродит с места на место без дома и постоянной работы."]
    ];
    poster({
      id: "law-words", num: true, exLabel: "Meaning:", level: "B2", group: "Слова и выражения", emoji: "⚖️", tone: "c-yellow",
      title: "15 useful words: law, crime & justice",
      ru: "Слова-представители закона и правопорядка: каждое — англ. определение + перевод.",
      items: rows.map(function (r) { return it(r[0], r[1], r[2], r[3], "⚖️"); })
    });
  })();

  /* ── 16. Advanced vocabulary ── */
  (function () {
    var rows = [
      ["Irreproachable", "безупречный", "Free from blame or criticism.", "Не заслуживающий упрека или критики."],
      ["Quintessential", "воплощение, типичный пример", "Perfect example of a quality.", "Идеальный пример качества."],
      ["Unimpeachable", "безупречный, неоспоримый", "Impossible to question or doubt.", "Такой, что нельзя поставить под вопрос."],
      ["Redoubtable", "грозный, внушающий уважение", "Inspiring respect or fear.", "Вызывающий уважение или страх."],
      ["Resplendent", "блистательный, сияющий", "Shining brightly; very impressive.", "Сияющий; очень впечатляющий."],
      ["Gallant", "храбрый и благородный", "Brave and noble.", "Храбрый и благородный."],
      ["Luminous", "светящийся, яркий", "Bright and full of light.", "Яркий и полный света."],
      ["Magnificent", "великолепный", "Extremely beautiful or impressive.", "Чрезвычайно красивый или впечатляющий."],
      ["Nurturant", "заботливый, поддерживающий", "Caring and supportive.", "Заботливый и поддерживающий."],
      ["Obliging", "услугливый, готовый помочь", "Willing to help.", "Готовый помочь."],
      ["Conscientious", "добросовестный, старательный", "Careful and hardworking.", "Внимательный и трудолюбивый."],
      ["Devout", "набожный; искренний", "Deeply religious or sincere.", "Глубоко религиозный или искренний."],
      ["Exuberant", "полный энергии и энтузиазма", "Full of energy and enthusiasm.", "Полный энергии и энтузиазма."],
      ["Transcendent", "превосходящий обычные пределы", "Beyond ordinary limits.", "За пределами обычных возможностей."],
      ["Seraphic", "ангельски чистый, мирный и добрый", "Extremely pure, peaceful and kind.", "Чрезвычайно чистый, мирный и добрый."]
    ];
    poster({
      id: "adv-vocab", num: true, exLabel: "Meaning:", level: "B2", group: "Слова и выражения", emoji: "✨", tone: "c-lav",
      title: "Advanced vocabulary: words that make you stand out",
      ru: "Красивые «взрослые» слова уровня B2–C1: знать перевод + английское определение.",
      items: rows.map(function (r) { return it(r[0], r[1], r[2], r[3], "✨"); })
    });
  })();

  /* ── 17. Confusing word pairs ── */
  (function () {
    var rows = [
      ["already", "уже (before now)", "I have already finished my homework.", "Я уже закончил домашнюю работу."],
      ["all ready", "полностью готовы (completely prepared)", "We are all ready for the trip.", "Мы все полностью готовы к поездке."],
      ["everyday", "повседневный (ordinary, usual)", "These are my everyday shoes.", "Это мои повседневные ботинки."],
      ["every day", "каждый день (each day)", "I read English every day.", "Я каждый день читаю по-английски."],
      ["maybe", "может быть (perhaps)", "Maybe he will come tomorrow.", "Может быть, он придёт завтра."],
      ["may be", "может быть — глагол may + be (might be)", "She may be at home.", "Она может быть дома."],
      ["sometime", "когда-нибудь, в какое-то время", "Let's meet sometime next week.", "Давай встретимся когда-нибудь на следующей неделе."],
      ["some time", "некоторое время (a period of time)", "I need some time to decide.", "Мне нужно некоторое время, чтобы решить."],
      ["anyone", "любой человек (any person)", "Can anyone answer this question?", "Кто-нибудь может ответить на этот вопрос?"],
      ["any one", "любой один (any single one)", "You can choose any one of these books.", "Ты можешь выбрать любую одну из этих книг."],
      ["apart", "отдельно, врозь (separate)", "The two houses are far apart.", "Эти два дома далеко друг от друга."],
      ["a part", "часть (one piece of something)", "I am a part of this team.", "Я часть этой команды."],
      ["altogether", "в общей сложности (in total)", "There were altogether 50 students.", "Всего было 50 студентов."],
      ["all together", "все вместе (everyone in one group)", "We sang all together.", "Мы пели все вместе."],
      ["awhile", "ненадолго (for a short time)", "Please wait awhile.", "Подожди немного, пожалуйста."],
      ["a while", "некоторое время (a period of time)", "I haven't seen him for a while.", "Я давно его не видел (букв.: некоторое время)."],
      ["among", "среди (в группе)", "She was sitting among her friends.", "Она сидела среди друзей."],
      ["between", "между (двумя предметами)", "The ball is between the chairs.", "Мяч находится между стульями."],
      ["amount", "количество неисчисляемого (quantity)", "A large amount of water was wasted.", "Было зря потрачено много воды."],
      ["number", "количество исчисляемого, число (count)", "A large number of people attended.", "Пришло много людей."]
    ];
    poster({
      id: "confusing-pairs", num: true, level: "B1", group: "Слова и выражения", emoji: "🔀", tone: "c-pink",
      title: "Confusing word pairs",
      ru: "Пишутся одинаково или почти одинаково, а смысл разный: already ≠ all ready. Решает контекст и перевод.",
      items: rows.map(function (r) { return it(r[0], r[1], r[2], r[3], "🔀"); })
    });
  })();

  window.POSTERS_RU = P;
})();
