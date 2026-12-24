/* ═══════════════════════════════════════════════════════════════════
   idioms-data.js — устойчивые выражения (идиомы и разговорные обороты)
   Каждое выражение: как звучит → что значит по-русски → дословно →
   короткое пояснение → пример из жизни.

   Поля:
     id      — стабильный ключ (для ⭐ избранного и повторения)
     en      — выражение так, как его говорят
     ru      — живой перевод (смысл, а не слова)
     literal — дословный перевод (чтобы было видно, откуда образ)
     note    — короткое пояснение по-русски: когда так говорят
     group   — группа (feel / work / talk / money / time / people / trouble / everyday)
     level   — уровень
     ex      — пример: { en, ru }
   ═══════════════════════════════════════════════════════════════════ */

var IDIOM_GROUPS = [
  { id: 'feel',    emoji: '😮‍💨', title: 'Самочувствие и настроение', hint: 'как я себя чувствую' },
  { id: 'work',    emoji: '💼', title: 'Работа и дела',              hint: 'успевать, справляться, закругляться' },
  { id: 'talk',    emoji: '💬', title: 'Разговор и общение',         hint: 'начать разговор, проговориться' },
  { id: 'money',   emoji: '💸', title: 'Деньги и покупки',           hint: 'дорого, дёшево, платить' },
  { id: 'time',    emoji: '⏰', title: 'Время и планы',              hint: 'успеть, отложить, передумать' },
  { id: 'people',  emoji: '🤝', title: 'Люди и отношения',           hint: 'поддержать, договориться' },
  { id: 'trouble', emoji: '🆘', title: 'Проблемы и решения',         hint: 'трудности, сдаться, взять себя в руки' },
  { id: 'everyday',emoji: '🧺', title: 'Каждый день',                hint: 'бытовые обороты, без которых никуда' }
];

var IDIOMS = [

  /* ── самочувствие и настроение ──────────────────────────────── */
  {
    id: 'feel-so-hot', en: "I don't feel so hot", ru: 'я неважно себя чувствую',
    literal: 'мне не так жарко', group: 'feel', level: 'A2',
    note: 'Разговорно и мягко: про болезнь, усталость или плохое настроение. so hot здесь = «отлично», поэтому отрицание даёт «не очень хорошо».',
    ex: { en: "I don't feel so hot today — I think I'll stay home.", ru: 'Я сегодня неважно себя чувствую — пожалуй, останусь дома.' }
  },
  {
    id: 'under-weather', en: "I'm feeling under the weather", ru: 'я приболел, мне нехорошо',
    literal: 'я под погодой', group: 'feel', level: 'B1',
    note: 'Смягчённый способ сказать, что болеешь или разбит. Часто так пишут на работу: «I’m a bit under the weather».',
    ex: { en: "She's a bit under the weather, so she won't come.", ru: 'Она приболела, поэтому не придёт.' }
  },
  {
    id: 'keep-your-chin-up', en: 'Keep your chin up!', ru: 'не вешай нос!',
    literal: 'держи подбородок вверх', group: 'feel', level: 'A2',
    note: 'Поддержка в трудный момент. Дружелюбно, не официально.',
    ex: { en: 'Keep your chin up — the exam will go fine.', ru: 'Не вешай нос — экзамен пройдёт нормально.' }
  },
  {
    id: 'pull-yourself-together', en: 'Pull yourself together', ru: 'соберись, возьми себя в руки',
    literal: 'собери себя вместе', group: 'feel', level: 'B1',
    note: 'Говорят, когда человек расстроен и ему надо успокоиться и действовать. Может звучать резко — с близкими нормально.',
    ex: { en: 'Pull yourself together, we have ten minutes left.', ru: 'Соберись, у нас осталось десять минут.' }
  },
  {
    id: 'take-it-easy', en: 'Take it easy', ru: 'не напрягайся, отдохни',
    literal: 'возьми это легко', group: 'feel', level: 'A2',
    note: 'Два значения: «расслабься, не переживай» и «пока, до встречи». Понимается по ситуации.',
    ex: { en: 'Take it easy this weekend — you look tired.', ru: 'Отдохни на выходных — выглядишь уставшим.' }
  },
  {
    id: 'get-carried-away', en: 'I got carried away', ru: 'я увлёкся, перегнул',
    literal: 'меня унесло', group: 'feel', level: 'B1',
    note: 'Когда увлёкся разговором, покупками или спором и не заметил, как зашёл слишком далеко.',
    ex: { en: 'Sorry, I got carried away and talked for an hour.', ru: 'Извини, я увлёкся и говорил целый час.' }
  },

  /* ── работа и дела ──────────────────────────────────────────── */
  {
    id: 'keep-up', en: "I haven't been able to keep up", ru: 'я не успеваю, не справляюсь с темпом',
    literal: 'мне не удавалось держаться на уровне', group: 'work', level: 'B1',
    note: 'keep up (with) = не отставать: от работы, новостей, скорости речи. «I can’t keep up with the news» — не успеваю следить за новостями.',
    ex: { en: "Work has been crazy — I haven't been able to keep up with my emails.", ru: 'На работе завал — я не успеваю разбирать почту.' }
  },
  {
    id: 'call-it-a-day', en: "Let's call it a day", ru: 'на сегодня хватит, заканчиваем',
    literal: 'назовём это днём', group: 'work', level: 'B1',
    note: 'Когда работу на сегодня пора прекращать. Звучит по-деловому, но дружелюбно.',
    ex: { en: "It's 7 p.m. — let's call it a day.", ru: 'Уже 7 вечера — давайте на сегодня закончим.' }
  },
  {
    id: 'get-the-hang-of', en: "I'm getting the hang of it", ru: 'я осваиваюсь, начинаю понимать',
    literal: 'ловлю, как это висит', group: 'work', level: 'B1',
    note: 'Про новое дело, которое сначала не получалось, а теперь пошло.',
    ex: { en: 'The new app was confusing, but I’m getting the hang of it.', ru: 'Новое приложение было непонятным, но я уже осваиваюсь.' }
  },
  {
    id: 'learn-the-ropes', en: 'learn the ropes', ru: 'освоить азы, разобраться в работе',
    literal: 'изучить верёвки', group: 'work', level: 'B1',
    note: 'Про новую работу или задачу: понять, как тут всё устроено.',
    ex: { en: 'Give him a month to learn the ropes.', ru: 'Дайте ему месяц, чтобы освоиться.' }
  },
  {
    id: 'get-down-to-business', en: "Let's get down to business", ru: 'переходим к делу',
    literal: 'спустимся к делу', group: 'work', level: 'B1',
    note: 'Когда закончили с приветствиями и начинается работа.',
    ex: { en: 'Coffee first, then let’s get down to business.', ru: 'Сначала кофе, потом перейдём к делу.' }
  },
  {
    id: 'up-to-speed', en: 'bring you up to speed', ru: 'ввести в курс дела',
    literal: 'поднять тебя до скорости', group: 'work', level: 'B2',
    note: 'Коротко рассказать, что произошло, чтобы человек был в курсе и мог работать.',
    ex: { en: 'Let me bring you up to speed on the project.', ru: 'Дай я введу тебя в курс по проекту.' }
  },
  {
    id: 'wrap-up', en: "Let's wrap up", ru: 'закругляемся, завершаем',
    literal: 'заворачиваем', group: 'work', level: 'B1',
    note: 'Заканчиваем встречу, задачу или день. Часто в письмах: «Let’s wrap up by Friday».',
    ex: { en: "We'll wrap up the meeting in five minutes.", ru: 'Закончим встречу через пять минут.' }
  },
  {
    id: 'call-the-shots', en: 'She calls the shots', ru: 'она здесь решает, она главная',
    literal: 'она называет выстрелы', group: 'work', level: 'B2',
    note: 'О том, кто принимает решения и командует.',
    ex: { en: 'Ask Maria — she calls the shots here.', ru: 'Спроси Марию — здесь решает она.' }
  },
  {
    id: 'burn-midnight-oil', en: 'burn the midnight oil', ru: 'работать допоздна, засиживаться',
    literal: 'жечь полуночное масло', group: 'work', level: 'B2',
    note: 'Нейтрально-книжный оборот: работать поздно ночью.',
    ex: { en: 'We burned the midnight oil before the launch.', ru: 'Перед запуском мы работали до ночи.' }
  },
  {
    id: 'go-extra-mile', en: 'go the extra mile', ru: 'сделать больше, чем требуется',
    literal: 'пройти лишнюю милю', group: 'work', level: 'B1',
    note: 'Похвала: человек не формально сделал, а постарался.',
    ex: { en: 'Our support team always goes the extra mile.', ru: 'Наша поддержка всегда делает больше, чем нужно.' }
  },

  /* ── разговор и общение ─────────────────────────────────────── */
  {
    id: 'break-the-ice', en: 'break the ice', ru: 'растопить лёд, начать разговор',
    literal: 'сломать лёд', group: 'talk', level: 'B1',
    note: 'Первая фраза в незнакомой компании или на встрече, когда все молчат.',
    ex: { en: 'I told a joke to break the ice.', ru: 'Я рассказал шутку, чтобы растопить лёд.' }
  },
  {
    id: 'cut-to-the-chase', en: 'Cut to the chase', ru: 'ближе к делу',
    literal: 'перережь к погоне', group: 'talk', level: 'B2',
    note: 'Просьба убрать прелюдии и сказать главное. Разговорно, в переписке тоже.',
    ex: { en: "Cut to the chase — do you want the job or not?", ru: 'Ближе к делу — тебе нужна эта работа или нет?' }
  },
  {
    id: 'beat-around-bush', en: "Don't beat around the bush", ru: 'не ходи вокруг да около',
    literal: 'не бей вокруг куста', group: 'talk', level: 'B1',
    note: 'Когда человек не решается сказать прямо.',
    ex: { en: 'Stop beating around the bush and tell me the price.', ru: 'Хватит ходить вокруг да около, скажи цену.' }
  },
  {
    id: 'spill-the-beans', en: 'spill the beans', ru: 'проговориться, выдать секрет',
    literal: 'рассыпать бобы', group: 'talk', level: 'B1',
    note: 'Случайно или по слабости рассказать то, что было секретом.',
    ex: { en: 'Tom spilled the beans about the surprise party.', ru: 'Том проговорился про вечеринку-сюрприз.' }
  },
  {
    id: 'ring-a-bell', en: 'That name rings a bell', ru: 'это имя мне знакомо',
    literal: 'это имя звенит колокольчиком', group: 'talk', level: 'B1',
    note: 'Слышал, но не помню точно. Очень частая фраза в разговоре.',
    ex: { en: 'Her face rings a bell — maybe we met before.', ru: 'Её лицо мне знакомо — может, мы встречались.' }
  },
  {
    id: 'pull-someones-leg', en: "I'm just pulling your leg", ru: 'я просто тебя разыгрываю',
    literal: 'тяну тебя за ногу', group: 'talk', level: 'B1',
    note: 'Дружеская шутка, розыгрыш. Не обидно — если это правда шутка.',
    ex: { en: "Relax, I'm just pulling your leg.", ru: 'Расслабься, я просто пошутил.' }
  },
  {
    id: 'in-a-nutshell', en: 'in a nutshell', ru: 'в двух словах, если совсем коротко',
    literal: 'в ореховой скорлупе', group: 'talk', level: 'B1',
    note: 'Перед очень кратким итогом длинной истории.',
    ex: { en: "In a nutshell: we're late and we need a new plan.", ru: 'Если кратко: мы опаздываем и нужен новый план.' }
  },
  {
    id: 'long-story-short', en: 'Long story short', ru: 'короче говоря',
    literal: 'длинную историю — коротко', group: 'talk', level: 'B1',
    note: 'Пропускаешь подробности и сразу говоришь итог.',
    ex: { en: 'Long story short, we missed the train.', ru: 'Короче, мы опоздали на поезд.' }
  },
  {
    id: 'speak-of-the-devil', en: 'Speak of the devil!', ru: 'лёгок на помине!',
    literal: 'говори о дьяволе', group: 'talk', level: 'B1',
    note: 'Когда говорили о человеке, а он именно в этот момент появился.',
    ex: { en: 'Speak of the devil — we were just talking about you!', ru: 'Лёгок на помине — мы как раз о тебе говорили!' }
  },
  {
    id: 'food-for-thought', en: 'food for thought', ru: 'пища для размышлений',
    literal: 'еда для мысли', group: 'talk', level: 'B2',
    note: 'Когда разговор или текст заставил задуматься.',
    ex: { en: 'The talk gave me food for thought.', ru: 'Лекция дала мне пищу для размышлений.' }
  },

  /* ── деньги и покупки ───────────────────────────────────────── */
  {
    id: 'cost-arm-leg', en: 'It cost an arm and a leg', ru: 'это стоило очень дорого',
    literal: 'стоило руки и ноги', group: 'money', level: 'A2',
    note: 'Про большие траты. Часто шутливо: про телефон, ремонт, билеты.',
    ex: { en: 'The new phone cost me an arm and a leg.', ru: 'Новый телефон обошёлся мне очень дорого.' }
  },
  {
    id: 'rip-off', en: "That's a rip-off", ru: 'это грабёж, за это дерут три шкуры',
    literal: 'это отрывание', group: 'money', level: 'B1',
    note: 'Очень дорого и несправедливо — про цену или продавца.',
    ex: { en: 'Ten euros for a coffee? That’s a rip-off!', ru: 'Десять евро за кофе? Это грабёж!' }
  },
  {
    id: 'on-me', en: "It's on me", ru: 'я угощаю, за мой счёт',
    literal: 'это на мне', group: 'money', level: 'A2',
    note: 'В кафе и баре: я плачу. Вежливо и по-дружески.',
    ex: { en: "Put your wallet away — it's on me.", ru: 'Уберите кошелёк — я угощаю.' }
  },
  {
    id: 'save-for-rainy-day', en: 'save for a rainy day', ru: 'откладывать на чёрный день',
    literal: 'копить на дождливый день', group: 'money', level: 'B1',
    note: 'Про сбережения на всякий случай.',
    ex: { en: 'She saves a little for a rainy day.', ru: 'Она понемногу откладывает на чёрный день.' }
  },
  {
    id: 'tight-on-money', en: 'We are a bit tight on money', ru: 'у нас сейчас с деньгами туго',
    literal: 'мы немного тесны по деньгам', group: 'money', level: 'B1',
    note: 'Вежливо о финансовых трудностях.',
    ex: { en: 'We’re tight on money this month, so no trip.', ru: 'В этом месяце с деньгами туго, так что без поездки.' }
  },

  /* ── время и планы ──────────────────────────────────────────── */
  {
    id: 'run-out-of-time', en: 'We ran out of time', ru: 'у нас закончилось время',
    literal: 'мы выбежали из времени', group: 'time', level: 'A2',
    note: 'run out of — закончилось что-то: время, деньги, сахар, бензин.',
    ex: { en: 'We ran out of time before the last question.', ru: 'Мы не успели до последнего вопроса.' }
  },
  {
    id: 'once-in-blue-moon', en: 'once in a blue moon', ru: 'очень редко, раз в сто лет',
    literal: 'раз в голубую луну', group: 'time', level: 'B1',
    note: 'О чём-то, что бывает совсем нечасто.',
    ex: { en: 'He calls me once in a blue moon.', ru: 'Он звонит мне раз в сто лет.' }
  },
  {
    id: 'out-of-the-blue', en: 'It came out of the blue', ru: 'это случилось внезапно, как гром среди ясного неба',
    literal: 'пришло из синевы', group: 'time', level: 'B1',
    note: 'Неожиданное событие или сообщение без предупреждения.',
    ex: { en: 'She called me out of the blue yesterday.', ru: 'Вчера она вдруг мне позвонила.' }
  },
  {
    id: 'against-the-clock', en: 'We were working against the clock', ru: 'мы работали в спешке, к сроку',
    literal: 'против часов', group: 'time', level: 'B2',
    note: 'Времени мало, а сделать нужно много — итог подгоняет время.',
    ex: { en: 'We finished the report against the clock.', ru: 'Мы доделали отчёт в последний момент.' }
  },
  {
    id: 'take-rain-check', en: 'Can I take a rain check?', ru: 'давай перенесём на другой раз',
    literal: 'можно мне взять дождевой чек', group: 'time', level: 'B1',
    note: 'Вежливый отказ от приглашения сейчас, с готовностью прийти позже.',
    ex: { en: "Let's take a rain check on dinner — I'm swamped.", ru: 'Давай перенесём ужин — у меня завал.' }
  },
  {
    id: 'on-second-thought', en: 'On second thought, let’s stay', ru: 'если подумать, давай останемся',
    literal: 'на второй мысли', group: 'time', level: 'B1',
    note: 'Ты только что передумал и меняешь решение вслух.',
    ex: { en: 'On second thought, I’ll take the soup.', ru: 'Если подумать, возьму суп.' }
  },
  {
    id: 'better-late', en: 'Better late than never', ru: 'лучше поздно, чем никогда',
    literal: 'лучше поздно, чем никогда', group: 'time', level: 'A2',
    note: 'Оборот совпадает с русским — легко запомнить.',
    ex: { en: 'You’re here! Better late than never.', ru: 'Ты здесь! Лучше поздно, чем никогда.' }
  },

  /* ── люди и отношения ───────────────────────────────────────── */
  {
    id: 'same-boat', en: "We're in the same boat", ru: 'мы в одной лодке',
    literal: 'мы в одной лодке', group: 'people', level: 'B1',
    note: 'У нас одна и та же проблема.',
    ex: { en: "Don't worry — we're in the same boat.", ru: 'Не переживай — мы в одной лодке.' }
  },
  {
    id: 'on-same-page', en: 'Are we on the same page?', ru: 'мы одинаково понимаем ситуацию?',
    literal: 'мы на одной странице', group: 'people', level: 'B1',
    note: 'Проверка в работе и переговорах: все поняли одинаково?',
    ex: { en: 'Before we start, let’s make sure we’re on the same page.', ru: 'Прежде чем начать, убедимся, что понимаем всё одинаково.' }
  },
  {
    id: 'touch-base', en: "Let's touch base tomorrow", ru: 'давай свяжемся завтра, сверимся',
    literal: 'соприкоснёмся основанием', group: 'people', level: 'B2',
    note: 'Деловое «пересечёмся и обсудим коротко».',
    ex: { en: "I'll touch base with you after the meeting.", ru: 'Свяжусь с тобой после встречи.' }
  },
  {
    id: 'pull-strings', en: 'He pulled some strings', ru: 'он использовал связи',
    literal: 'потянул за верёвочки', group: 'people', level: 'B2',
    note: 'Помог через знакомства, а не по официальному пути.',
    ex: { en: 'She pulled some strings and got us tickets.', ru: 'Она через знакомых достала нам билеты.' }
  },
  {
    id: 'cut-some-slack', en: 'Cut him some slack', ru: 'будь с ним помягче, дай послабление',
    literal: 'отрежь ему немного слабины', group: 'people', level: 'B2',
    note: 'Просьба не требовать слишком много от человека в трудной ситуации.',
    ex: { en: 'He’s new — cut him some slack.', ru: 'Он новенький — будь помягче.' }
  },
  {
    id: 'look-forward-to', en: "I'm looking forward to it", ru: 'жду этого с нетерпением',
    literal: 'смотрю вперёд на это', group: 'people', level: 'A2',
    note: 'После look forward to идёт -ing или существительное: looking forward to meeting you.',
    ex: { en: "I'm looking forward to the weekend.", ru: 'Жду выходных с нетерпением.' }
  },
  {
    id: 'no-big-deal', en: "It's no big deal", ru: 'ничего страшного, ерунда',
    literal: 'не большое дело', group: 'people', level: 'A2',
    note: 'Успокоить: проблема несерьёзная.',
    ex: { en: 'You forgot my name? No big deal.', ru: 'Забыл моё имя? Ничего страшного.' }
  },

  /* ── проблемы и решения ─────────────────────────────────────── */
  {
    id: 'put-up-with', en: "I can't put up with it anymore", ru: 'я больше не могу это терпеть',
    literal: 'я не могу это поднимать вместе с этим', group: 'trouble', level: 'B1',
    note: 'put up with = терпеть неприятное: шум, характер, условия.',
    ex: { en: "I can't put up with this noise.", ru: 'Я больше не могу терпеть этот шум.' }
  },
  {
    id: 'last-straw', en: 'That was the last straw', ru: 'это была последняя капля',
    literal: 'это была последняя соломинка', group: 'trouble', level: 'B1',
    note: 'После этого терпение закончилось.',
    ex: { en: 'He was late again — that was the last straw.', ru: 'Он снова опоздал — это была последняя капля.' }
  },
  {
    id: 'bite-the-bullet', en: 'I had to bite the bullet', ru: 'пришлось сцепить зубы и сделать',
    literal: 'укусить пулю', group: 'trouble', level: 'B2',
    note: 'Сделать неприятное, потому что иначе нельзя.',
    ex: { en: 'I bit the bullet and called the dentist.', ru: 'Я собрался и позвонил стоматологу.' }
  },
  {
    id: 'throw-in-towel', en: "Don't throw in the towel", ru: 'не сдавайся',
    literal: 'не бросай полотенце', group: 'trouble', level: 'B1',
    note: 'Из бокса: сдаться, прекратить попытки.',
    ex: { en: 'One bad week is no reason to throw in the towel.', ru: 'Одна плохая неделя — не повод сдаваться.' }
  },
  {
    id: 'get-cold-feet', en: 'He got cold feet', ru: 'он струсил, передумал в последний момент',
    literal: 'у него стали холодные ноги', group: 'trouble', level: 'B1',
    note: 'Испугался и отказался прямо перед важным шагом.',
    ex: { en: 'She got cold feet before the interview.', ru: 'Перед собеседованием она струсила.' }
  },
  {
    id: 'blessing-in-disguise', en: 'It was a blessing in disguise', ru: 'не было бы счастья, да несчастье помогло',
    literal: 'благословение в маскировке', group: 'trouble', level: 'B2',
    note: 'Сначала казалось плохим, а вышло к лучшему.',
    ex: { en: 'Losing that job was a blessing in disguise.', ru: 'Потеря той работы оказалась к лучшему.' }
  },
  {
    id: 'hands-are-tied', en: 'My hands are tied', ru: 'я ничего не могу сделать',
    literal: 'мои руки связаны', group: 'trouble', level: 'B1',
    note: 'Вежливое «не могу помочь» из-за правил или обстоятельств.',
    ex: { en: "I'd love to help, but my hands are tied.", ru: 'Я бы помог, но связан по рукам.' }
  },
  {
    id: 'get-act-together', en: 'Get your act together', ru: 'возьми себя в руки, организуйся',
    literal: 'собери свой номер', group: 'trouble', level: 'B2',
    note: 'Строже, чем pull yourself together: человек распустился и надо навести порядок в делах.',
    ex: { en: 'You need to get your act together before the exam.', ru: 'Тебе надо собраться до экзамена.' }
  },
  {
    id: 'out-of-hand', en: 'The situation got out of hand', ru: 'ситуация вышла из-под контроля',
    literal: 'вышла из руки', group: 'trouble', level: 'B1',
    note: 'Стало неуправляемо: шум, ссора, расходы.',
    ex: { en: 'The party got out of hand.', ru: 'Вечеринка вышла из-под контроля.' }
  },
  {
    id: 'bottom-line', en: 'The bottom line is money', ru: 'суть в деньгах / главное — деньги',
    literal: 'нижняя строка', group: 'trouble', level: 'B2',
    note: 'Итог, главное. В бизнесе ещё и «итоговая прибыль».',
    ex: { en: 'The bottom line is we can’t afford it.', ru: 'Суть в том, что мы не можем это себе позволить.' }
  },

  /* ── каждый день ────────────────────────────────────────────── */
  {
    id: 'hit-the-sack', en: "I'm going to hit the sack", ru: 'я иду спать',
    literal: 'ударить мешок', group: 'everyday', level: 'A2',
    note: 'Разговорное «я спать». В США также hit the hay.',
    ex: { en: "It's late — I'm going to hit the sack.", ru: 'Поздно — я иду спать.' }
  },
  {
    id: 'piece-of-cake', en: "That's a piece of cake", ru: 'это проще простого',
    literal: 'это кусок торта', group: 'everyday', level: 'A2',
    note: 'О лёгкой задаче. Не про еду.',
    ex: { en: 'The test was a piece of cake.', ru: 'Тест был проще простого.' }
  },
  {
    id: 'run-out-of', en: 'We ran out of milk', ru: 'у нас закончилось молоко',
    literal: 'мы выбежали из молока', group: 'everyday', level: 'A2',
    note: 'Универсальный оборот: закончилось что угодно — сахар, время, терпение.',
    ex: { en: 'We ran out of milk, can you buy some?', ru: 'У нас закончилось молоко, купишь?' }
  },
  {
    id: 'get-rid-of', en: 'I want to get rid of it', ru: 'хочу от этого избавиться',
    literal: 'получить освобождение от этого', group: 'everyday', level: 'A2',
    note: 'Выбросить, продать или просто убрать ненужное.',
    ex: { en: 'Let’s get rid of this old sofa.', ru: 'Давай избавимся от этого старого дивана.' }
  },
  {
    id: 'keep-an-eye-on', en: 'Keep an eye on my bag', ru: 'присмотри за моей сумкой',
    literal: 'держи глаз на этом', group: 'everyday', level: 'A2',
    note: 'Посмотреть/последить за чем-то недолго.',
    ex: { en: 'Could you keep an eye on my bag for a minute?', ru: 'Присмотришь за моей сумкой минуту?' }
  },
  {
    id: 'figure-out', en: "I can't figure it out", ru: 'не могу понять, разобраться',
    literal: 'вычислить это', group: 'everyday', level: 'A2',
    note: 'Понять после усилий: как работает, почему так.',
    ex: { en: "I can't figure out this app.", ru: 'Не могу разобраться в этом приложении.' }
  },
  {
    id: 'turn-out', en: 'It turned out fine', ru: 'в итоге всё оказалось хорошо',
    literal: 'вывернулось хорошо', group: 'everyday', level: 'A2',
    note: 'turn out = оказаться в итоге. It turned out that… — оказалось, что…',
    ex: { en: 'The meeting turned out to be short.', ru: 'Встреча оказалась короткой.' }
  },
  {
    id: 'come-up-with', en: 'Can you come up with an idea?', ru: 'можешь придумать идею?',
    literal: 'прийти вверх с идеей', group: 'everyday', level: 'A2',
    note: 'Придумать решение, план, отговорку.',
    ex: { en: 'She came up with a great plan.', ru: 'Она придумала отличный план.' }
  },
  {
    id: 'safe-side', en: 'Just to be on the safe side', ru: 'на всякий случай',
    literal: 'быть на безопасной стороне', group: 'everyday', level: 'B1',
    note: 'Перестраховаться, когда не уверен.',
    ex: { en: 'Take an umbrella, just to be on the safe side.', ru: 'Возьми зонт, на всякий случай.' }
  },
  {
    id: 'by-the-way', en: 'By the way, I moved', ru: 'кстати, я переехал',
    literal: 'по дороге', group: 'everyday', level: 'A2',
    note: 'Вводная фраза для новой темы. В переписке сокращают до BTW.',
    ex: { en: 'By the way, the class starts at nine.', ru: 'Кстати, занятие начинается в девять.' }
  },
  {
    id: 'no-way', en: 'No way!', ru: 'да ладно! не может быть!',
    literal: 'нет пути', group: 'everyday', level: 'A2',
    note: 'Сильное удивление или отказ — зависит от интонации.',
    ex: { en: 'No way! You met him?', ru: 'Да ладно! Ты с ним познакомился?' }
  },
  {
    id: 'up-to-you', en: "It's up to you", ru: 'решай сам',
    literal: 'это до тебя', group: 'everyday', level: 'A2',
    note: 'Отдаёшь выбор собеседнику.',
    ex: { en: 'Pizza or sushi? It’s up to you.', ru: 'Пицца или суши? Решай сам.' }
  }
];

if (typeof window !== 'undefined') {
  window.IDIOMS = IDIOMS;
  window.IDIOM_GROUPS = IDIOM_GROUPS;
}
