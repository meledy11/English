/* ═══════════════════════════════════════════════════════════════
   💬 ДИАЛОГИ — 14 бытовых сцен, 98 реплик
   Каждая сцена: место, двое участников, 6–8 реплик по очереди.
   who: 'A' — собеседник (официант, врач, менеджер…), 'B' — ты.
   Поля: id, emoji, level, place, title_en, title_ru, a, b (имена),
         lines: [{who, en, ru}], tip (заметка о вежливости/лексике).
   ═══════════════════════════════════════════════════════════════ */
const DIALOGUES = [
  {
    id: 'dl-cafe', emoji: '☕', level: 'A2', place: 'Кофейня',
    title_en: 'At the Coffee Shop', title_ru: 'В кофейне',
    a: 'Barista', b: 'You',
    tip: 'Вежливая просьба начинается с «Could I…» или «Can I have…», а «please» ставят в конце.',
    lines: [
      { who: 'A', en: 'Hi! What can I get for you today?', ru: 'Здравствуйте! Что вам сегодня?' },
      { who: 'B', en: 'Hi! Could I have a flat white, please?', ru: 'Здравствуйте! Можно мне флэт уайт, пожалуйста?' },
      { who: 'A', en: 'Sure. Small or large?', ru: 'Конечно. Маленький или большой?' },
      { who: 'B', en: 'Large, please. And do you have any oat milk?', ru: 'Большой, пожалуйста. А у вас есть овсяное молоко?' },
      { who: 'A', en: 'We do. Anything to eat?', ru: 'Есть. Что-нибудь поесть?' },
      { who: 'B', en: 'Just the coffee, thanks. How much is it?', ru: 'Только кофе, спасибо. Сколько с меня?' },
      { who: 'A', en: "That's four fifty. Are you paying by card?", ru: 'Четыре пятьдесят. Картой будете платить?' },
      { who: 'B', en: 'Yes, by card. Thank you!', ru: 'Да, картой. Спасибо!' }
    ]
  },
  {
    id: 'dl-restaurant', emoji: '🍽️', level: 'A2', place: 'Ресторан',
    title_en: 'At the Restaurant', title_ru: 'В ресторане',
    a: 'Waiter', b: 'You',
    tip: 'Бронь — «a table for two», счёт — «the bill», «отдельно» — «together or separately?».',
    lines: [
      { who: 'A', en: 'Good evening! Do you have a reservation?', ru: 'Добрый вечер! У вас есть бронь?' },
      { who: 'B', en: 'No, we don’t. A table for two, please.', ru: 'Нет. Столик на двоих, пожалуйста.' },
      { who: 'A', en: 'Of course. Would you like to sit by the window?', ru: 'Конечно. Хотите сесть у окна?' },
      { who: 'B', en: 'That would be lovely, thank you.', ru: 'Было бы замечательно, спасибо.' },
      { who: 'A', en: 'Here is the menu. Can I get you something to drink?', ru: 'Вот меню. Принести что-нибудь выпить?' },
      { who: 'B', en: 'Two glasses of water, please. And I’d like the chicken, please.', ru: 'Два стакана воды, пожалуйста. И я буду курицу.' },
      { who: 'A', en: 'Great choice. Anything else?', ru: 'Отличный выбор. Что-нибудь ещё?' },
      { who: 'B', en: 'Not for now. Could we have the bill later, please?', ru: 'Пока нет. Можно счёт попозже?' }
    ]
  },
  {
    id: 'dl-airport', emoji: '✈️', level: 'B1', place: 'Аэропорт',
    title_en: 'At the Airport', title_ru: 'В аэропорту',
    a: 'Check-in Agent', b: 'You',
    tip: 'Ручная кладь — «hand luggage», багаж — «bag to check in», выход — «gate».',
    lines: [
      { who: 'A', en: 'Good morning. Passport and booking reference, please.', ru: 'Доброе утро. Паспорт и номер брони, пожалуйста.' },
      { who: 'B', en: 'Here you are. I’m flying to Berlin.', ru: 'Вот, пожалуйста. Я лечу в Берлин.' },
      { who: 'A', en: 'Thank you. Are you checking in any bags?', ru: 'Спасибо. Багаж будете сдавать?' },
      { who: 'B', en: 'Just this one, please. And I have a small hand bag.', ru: 'Только эту сумку. И у меня небольшая ручная кладь.' },
      { who: 'A', en: 'Please put it on the scales. Window or aisle?', ru: 'Поставьте на весы. У окна или у прохода?' },
      { who: 'B', en: 'An aisle seat, if possible.', ru: 'Место у прохода, если можно.' },
      { who: 'A', en: 'Done. Your gate is B12 and boarding starts at ten.', ru: 'Готово. Ваш выход B12, посадка начинается в десять.' },
      { who: 'B', en: 'Sorry, could you repeat the gate number?', ru: 'Извините, не повторите номер выхода?' }
    ]
  },
  {
    id: 'dl-hotel', emoji: '🏨', level: 'A2', place: 'Отель',
    title_en: 'Checking In at a Hotel', title_ru: 'Заселение в отель',
    a: 'Receptionist', b: 'You',
    tip: '«I have a reservation under…» — «у меня бронь на имя…», завтрак включён — «breakfast is included».',
    lines: [
      { who: 'A', en: 'Good afternoon! Welcome to the Riverside Hotel.', ru: 'Добрый день! Добро пожаловать в отель «Риверсайд».' },
      { who: 'B', en: 'Hi, I have a reservation under Ivanov.', ru: 'Здравствуйте, у меня бронь на Иванов.' },
      { who: 'A', en: 'Let me check… Yes, a double room for three nights.', ru: 'Сейчас проверю… Да, двухместный номер на три ночи.' },
      { who: 'B', en: 'That’s right. Is breakfast included?', ru: 'Всё верно. Завтрак включён?' },
      { who: 'A', en: 'It is, from seven to ten. Here is your key card.', ru: 'Да, с семи до десяти. Вот ваша карта-ключ.' },
      { who: 'B', en: 'Thanks. What time is check-out?', ru: 'Спасибо. Во сколько выезд?' },
      { who: 'A', en: 'At eleven. Could I see your passport, please?', ru: 'В одиннадцать. Можно ваш паспорт?' },
      { who: 'B', en: 'Sure, here it is. Is there Wi-Fi in the room?', ru: 'Конечно, вот. В номере есть Wi-Fi?' }
    ]
  },
  {
    id: 'dl-doctor', emoji: '🩺', level: 'A2', place: 'У врача',
    title_en: 'At the Doctor', title_ru: 'У врача',
    a: 'Doctor', b: 'You',
    tip: '«It hurts» — «болит», боль в горле — «a sore throat», заложен нос — «a blocked nose».',
    lines: [
      { who: 'A', en: 'Come in, please. What seems to be the problem?', ru: 'Заходите, пожалуйста. Что вас беспокоит?' },
      { who: 'B', en: 'I have a sore throat and a headache.', ru: 'У меня болит горло и голова.' },
      { who: 'A', en: 'How long have you had these symptoms?', ru: 'Как давно у вас эти симптомы?' },
      { who: 'B', en: 'Since Monday, so about three days.', ru: 'С понедельника, то есть три дня.' },
      { who: 'A', en: 'Do you have a temperature?', ru: 'Температура есть?' },
      { who: 'B', en: 'Yes, thirty-eight in the evening.', ru: 'Да, тридцать восемь вечером.' },
      { who: 'A', en: 'It looks like a cold. Take these pills twice a day.', ru: 'Похоже на простуду. Принимайте эти таблетки дважды в день.' },
      { who: 'B', en: 'Thank you, doctor. Should I stay at home?', ru: 'Спасибо, доктор. Мне остаться дома?' }
    ]
  },
  {
    id: 'dl-shop', emoji: '🛍️', level: 'A2', place: 'Магазин одежды',
    title_en: 'Clothes Shopping', title_ru: 'Покупка одежды',
    a: 'Shop Assistant', b: 'You',
    tip: 'Примерочная — «the fitting room», размер — «size», слишком велико — «too big».',
    lines: [
      { who: 'A', en: 'Hi! Are you looking for anything in particular?', ru: 'Здравствуйте! Ищете что-то конкретное?' },
      { who: 'B', en: 'Yes, I’m looking for a warm jacket.', ru: 'Да, я ищу тёплую куртку.' },
      { who: 'A', en: 'What size are you?', ru: 'Какой у вас размер?' },
      { who: 'B', en: 'Medium, I think. Could I try this one on?', ru: 'Думаю, средний. Можно примерить вот эту?' },
      { who: 'A', en: 'Sure. The fitting room is over there.', ru: 'Конечно. Примерочная вон там.' },
      { who: 'B', en: 'Thanks. This one is a bit too big. Do you have a small?', ru: 'Спасибо. Эта немного велика. У вас есть маленький размер?' },
      { who: 'A', en: 'Yes, here you go. How is it?', ru: 'Да, вот. Как вам?' },
      { who: 'B', en: 'It fits well. I’ll take it. Do you accept card?', ru: 'Сидит хорошо. Беру. Вы принимаете карту?' }
    ]
  },
  {
    id: 'dl-interview', emoji: '💼', level: 'B1', place: 'Собеседование',
    title_en: 'A Job Interview', title_ru: 'Собеседование',
    a: 'Manager', b: 'You',
    tip: 'Опыт — «I’ve been working as… since…», зарплата — «salary», вопросы — «Do you have any questions for us?».',
    lines: [
      { who: 'A', en: 'Thanks for coming. Tell me a little about yourself.', ru: 'Спасибо, что пришли. Расскажите немного о себе.' },
      { who: 'B', en: 'I’m a web developer and I’ve been working in this field for five years.', ru: 'Я веб-разработчик и работаю в этой сфере пять лет.' },
      { who: 'A', en: 'Why do you want to join our company?', ru: 'Почему вы хотите работать у нас?' },
      { who: 'B', en: 'Your team builds products I really admire, and I’d like to grow with them.', ru: 'Ваша команда делает продукты, которые мне очень нравятся, и я хочу расти вместе с ней.' },
      { who: 'A', en: 'What are your strong points?', ru: 'Какие у вас сильные стороны?' },
      { who: 'B', en: 'I’m good at solving problems and I don’t mind working under pressure.', ru: 'Я хорошо решаю проблемы и спокойно работаю под давлением.' },
      { who: 'A', en: 'Great. When could you start?', ru: 'Отлично. Когда вы могли бы начать?' },
      { who: 'B', en: 'In two weeks. And I have one question about the salary, if you don’t mind.', ru: 'Через две недели. И у меня вопрос о зарплате, если вы не против.' }
    ]
  },
  {
    id: 'dl-phone', emoji: '📞', level: 'B1', place: 'Звонок в офис',
    title_en: 'A Phone Call to the Office', title_ru: 'Звонок в офис',
    a: 'Receptionist', b: 'You',
    tip: '«Could I speak to…?» — «можно поговорить с…», «hold on» — «подождите на линии», «call back» — «перезаонить».',
    lines: [
      { who: 'A', en: 'Good morning, Bright Studio. How can I help you?', ru: 'Доброе утро, «Брайт Студио». Чем могу помочь?' },
      { who: 'B', en: 'Hello. Could I speak to Mr Clark, please?', ru: 'Здравствуйте. Можно поговорить с мистером Кларком?' },
      { who: 'A', en: 'Who’s calling, please?', ru: 'Кто его спрашивает?' },
      { who: 'B', en: 'This is Anna Petrova from Metro Design.', ru: 'Это Анна Петрова из «Метро Дизайн».' },
      { who: 'A', en: 'One moment… I’m afraid he’s in a meeting right now.', ru: 'Одну секунду… Боюсь, он сейчас на встрече.' },
      { who: 'B', en: 'No problem. Could he call me back this afternoon?', ru: 'Ничего страшного. Он может перезвонить мне днём?' },
      { who: 'A', en: 'Of course. Could you give me your number?', ru: 'Конечно. Продиктуете ваш номер?' },
      { who: 'B', en: 'Sure, it’s 555 0182. Thank you very much.', ru: 'Конечно, пятьсот пятьдесят пять ноль один восемьдесят два. Большое спасибо.' }
    ]
  },
  {
    id: 'dl-taxi', emoji: '🚕', level: 'A2', place: 'Такси',
    title_en: 'Taking a Taxi', title_ru: 'Поездка на такси',
    a: 'Driver', b: 'You',
    tip: '«How long does it take?» — «сколько ехать», «here is fine» — «здесь нормально остановить».',
    lines: [
      { who: 'A', en: 'Where to?', ru: 'Куда едем?' },
      { who: 'B', en: 'To the train station, please. How much will it cost?', ru: 'На вокзал, пожалуйста. Сколько это будет стоить?' },
      { who: 'A', en: 'About twelve euros. Is that OK?', ru: 'Примерно двенадцать евро. Устраивает?' },
      { who: 'B', en: 'That’s fine. How long does it take?', ru: 'Хорошо. Сколько ехать?' },
      { who: 'A', en: 'Fifteen minutes if there is no traffic.', ru: 'Пятнадцать минут, если нет пробок.' },
      { who: 'B', en: 'Great. Could you stop near the main entrance?', ru: 'Отлично. Можете остановить у главного входа?' },
      { who: 'A', en: 'Here we are. That’s twelve fifty.', ru: 'Приехали. Двенадцать пятьдесят.' },
      { who: 'B', en: 'Here you are. Keep the change, and thank you!', ru: 'Вот, пожалуйста. Сдачу оставьте, и спасибо!' }
    ]
  },
  {
    id: 'dl-bank', emoji: '🏦', level: 'B1', place: 'Банк',
    title_en: 'At the Bank', title_ru: 'В банке',
    a: 'Clerk', b: 'You',
    tip: 'Счёт — «an account», снять деньги — «to withdraw cash», комиссия — «a fee».',
    lines: [
      { who: 'A', en: 'Good afternoon. How can I help you today?', ru: 'Добрый день. Чем могу помочь?' },
      { who: 'B', en: 'I’d like to open a bank account, please.', ru: 'Я хотел бы открыть счёт в банке.' },
      { who: 'A', en: 'Do you live in the city? I’ll need your address.', ru: 'Вы живёте в городе? Мне нужен ваш адрес.' },
      { who: 'B', en: 'Yes, I moved here last month. Here is my passport.', ru: 'Да, я переехал сюда в прошлом месяце. Вот мой паспорт.' },
      { who: 'A', en: 'Thank you. Would you like a card as well?', ru: 'Спасибо. Карту тоже хотите?' },
      { who: 'B', en: 'Yes, please. Is there a fee for the card?', ru: 'Да, пожалуйста. За карту есть комиссия?' },
      { who: 'A', en: 'No, it’s free if you use it once a month.', ru: 'Нет, бесплатно, если пользоваться ею раз в месяц.' },
      { who: 'B', en: 'Perfect. And where can I withdraw cash?', ru: 'Отлично. А где можно снять наличные?' }
    ]
  },
  {
    id: 'dl-ticket', emoji: '🚉', level: 'A2', place: 'Билетная касса',
    title_en: 'Buying a Train Ticket', title_ru: 'Покупка билета на поезд',
    a: 'Ticket Clerk', b: 'You',
    tip: 'В одну сторону — «a single», туда-обратно — «a return», прямой рейс — «a direct train».',
    lines: [
      { who: 'A', en: 'Next, please. Where are you travelling?', ru: 'Следующий, пожалуйста. Куда едете?' },
      { who: 'B', en: 'A single to Oxford, please.', ru: 'Один билет в Оксфорд, в одну сторону.' },
      { who: 'A', en: 'For today? The next train leaves at half past two.', ru: 'На сегодня? Следующий поезд в половине третьего.' },
      { who: 'B', en: 'That’s fine. Is it a direct train?', ru: 'Подходит. Это прямой поезд?' },
      { who: 'A', en: 'Yes, it takes about an hour. That’s fifteen pounds.', ru: 'Да, ехать около часа. Пятнадцать фунтов.' },
      { who: 'B', en: 'Here you are. Which platform does it leave from?', ru: 'Вот, пожалуйста. С какой платформы отправляется?' },
      { who: 'A', en: 'Platform four. Mind the gap, and have a good trip!', ru: 'Платформа четыре. Осторожно, зазор, и хорошей поездки!' },
      { who: 'B', en: 'Thank you very much!', ru: 'Большое спасибо!' }
    ]
  },
  {
    id: 'dl-neighbour', emoji: '🏠', level: 'B1', place: 'Сосед',
    title_en: 'Asking a Neighbour for Help', title_ru: 'Просьба к соседу',
    a: 'Neighbour', b: 'You',
    tip: 'Одолжить — «Could I borrow…?» (взять) и «Could you lend me…?» (дать).',
    lines: [
      { who: 'A', en: 'Oh, hi! Everything all right?', ru: 'О, привет! Всё в порядке?' },
      { who: 'B', en: 'Hi! Sorry to bother you — could I borrow a drill?', ru: 'Привет! Извините за беспокойство — можно одолжить дрель?' },
      { who: 'A', en: 'Of course. What are you fixing?', ru: 'Конечно. Что починяете?' },
      { who: 'B', en: 'A shelf in the kitchen. I’ll bring it back tomorrow.', ru: 'Полку на кухне. Верну завтра.' },
      { who: 'A', en: 'No rush. Do you need any screws?', ru: 'Без спешки. Саморезы нужны?' },
      { who: 'B', en: 'That would be great, thank you. And thanks for the help!', ru: 'Было бы здорово, спасибо. И спасибо за помощь!' },
      { who: 'A', en: 'Any time. Just knock if you need a hand.', ru: 'В любое время. Стучите, если нужна помощь.' }
    ]
  },
  {
    id: 'dl-meeting', emoji: '👋', level: 'A1', place: 'Знакомство',
    title_en: 'Meeting Someone New', title_ru: 'Знакомство',
    a: 'Anna', b: 'You',
    tip: '«Nice to meet you» — при первом знакомстве, «Nice to see you» — при встрече знакомого.',
    lines: [
      { who: 'A', en: 'Hi! I’m Anna. Are you new here?', ru: 'Привет! Я Анна. Ты здесь новенький?' },
      { who: 'B', en: 'Hi, Anna. Yes, I started on Monday. My name is Max.', ru: 'Привет, Анна. Да, я начал в понедельник. Меня зовут Макс.' },
      { who: 'A', en: 'Nice to meet you, Max. Where are you from?', ru: 'Приятно познакомиться, Макс. Откуда ты?' },
      { who: 'B', en: 'I’m from Russia, but I live in Brussels now.', ru: 'Я из России, но сейчас живу в Брюсселе.' },
      { who: 'A', en: 'That’s great. How long have you been learning English?', ru: 'Здорово. Как давно учишь английский?' },
      { who: 'B', en: 'About two years. I still make mistakes, but I’m not afraid to speak.', ru: 'Около двух лет. Я ещё ошибаюсь, но не боюсь говорить.' },
      { who: 'A', en: 'That’s the main thing. See you at lunch?', ru: 'Это главное. Увидимся за обедом?' },
      { who: 'B', en: 'Sure, see you then!', ru: 'Конечно, до встречи!' }
    ]
  },
  {
    id: 'dl-class', emoji: '🎓', level: 'B1', place: 'На курсах',
    title_en: 'Asking the Teacher', title_ru: 'Вопрос преподавателю',
    a: 'Teacher', b: 'You',
    tip: 'Уточнить — «Could you explain… again?», пример — «Could you give an example?».',
    lines: [
      { who: 'A', en: 'So, that’s the difference between the past simple and the present perfect.', ru: 'Итак, это разница между past simple и present perfect.' },
      { who: 'B', en: 'Sorry, could you explain that again, please?', ru: 'Извините, не могли бы вы объяснить ещё раз?' },
      { who: 'A', en: 'Of course. Which part is unclear?', ru: 'Конечно. Какая часть непонятна?' },
      { who: 'B', en: 'When exactly do we use “since” and when “for”?', ru: 'Когда именно мы используем «since», а когда «for»?' },
      { who: 'A', en: '“Since” is a point in time, “for” is a length of time.', ru: '«Since» — момент времени, «for» — длительность.' },
      { who: 'B', en: 'I see. Could you give me one more example?', ru: 'Понял. Можете дать ещё один пример?' },
      { who: 'A', en: 'Sure: “I’ve lived here for five years, since 2021.”', ru: 'Конечно: «I’ve lived here for five years, since 2021».' },
      { who: 'B', en: 'Now it’s clear. Thank you!', ru: 'Теперь понятно. Спасибо!' }
    ]
  }
];

if (typeof window !== 'undefined') window.DIALOGUES = DIALOGUES;
