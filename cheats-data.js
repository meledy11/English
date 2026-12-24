// ═══════════════════════════════════════════════════════════════════
// cheats-data.js — короткие таблицы-шпаргалки с переводом на русский
// ───────────────────────────────────────────────────────────────────
// • AUX_CHEATS     — am/is/are, do/does, have/has, was/were, did, had
// • PHRASAL_NOTE   — фразовые глаголы из тетради (bring, buy, catch, press)
// • WORD_FAMILIES  — семьи слов (press, sweat, glad)
// • SYNONYM_SETS   — синонимы с переводом
// • HUB_VERBS      — сочетания слов (give advice, keep quiet, …)
// Всё с картинками-стикерами и озвучкой, как в «Моих таблицах».
// ═══════════════════════════════════════════════════════════════════

/* ── 1. Вспомогательные глаголы: кто, когда, как ─────────────────── */
const AUX_CHEATS = [
  {
    id: 'am', aux: 'am', emoji: '🙋', tone: 'c-mint', group: 'present',
    who: 'I', whoRu: 'только с «я»', sense: 'быть, находиться, чувствовать себя',
    rules: ['Настоящее время — Present Simple', 'Формула: I + am', 'Между «I» и описанием: I am tired'],
    examples: [
      { h: 'I am tired.', hl: 'am', ru: 'Я устал.' },
      { h: 'I am a student.', hl: 'am', ru: 'Я студент.' },
      { h: 'I am ready to go.', hl: 'am', ru: 'Я готов идти.' }
    ]
  },
  {
    id: 'is', aux: 'is', emoji: '🧍', tone: 'c-blue', group: 'present',
    who: 'he · she · it', whoRu: 'он, она, оно', sense: 'быть, являться, быть в состоянии',
    rules: ['Настоящее время — Present Simple', 'Один человек/предмет — is', 'Профессия, состояние, факт: He is a driver'],
    examples: [
      { h: 'He is happy.', hl: 'is', ru: 'Он счастлив.' },
      { h: 'She is a teacher.', hl: 'is', ru: 'Она учитель.' },
      { h: 'The room is clean.', hl: 'is', ru: 'Комната чистая.' }
    ]
  },
  {
    id: 'are', aux: 'are', emoji: '👥', tone: 'c-lav', group: 'present',
    who: 'you · we · they', whoRu: 'ты, мы, они', sense: 'быть, являться (о многих)',
    rules: ['Настоящее время — Present Simple', 'Много людей/предметов — are', 'Вежливое «вы» — тоже are'],
    examples: [
      { h: 'You are very kind.', hl: 'are', ru: 'Ты очень добрый.' },
      { h: 'They are my friends.', hl: 'are', ru: 'Они мои друзья.' },
      { h: 'We are ready.', hl: 'are', ru: 'Мы готовы.' }
    ]
  },
  {
    id: 'do', aux: 'do', emoji: '🛠️', tone: 'c-peach', group: 'present',
    who: 'I · you · we · they', whoRu: 'я, ты, мы, они', sense: 'делать; помогает строить вопрос и отрицание',
    rules: ['Настоящее время — Present Simple', 'Смысловой глагол: do homework', 'Вопрос и «не»: Do you…? · I do not…'],
    examples: [
      { h: 'Do you like tea?', hl: 'Do', ru: 'Ты любишь чай?' },
      { h: 'I do my homework daily.', hl: 'do', ru: 'Я делаю домашку каждый день.' },
      { h: 'We do not watch TV at night.', hl: 'do', ru: 'Мы не смотрим телевизор ночью.' }
    ]
  },
  {
    id: 'does', aux: 'does', emoji: '🧑‍🏫', tone: 'c-yellow', group: 'present',
    who: 'he · she · it', whoRu: 'он, она, оно', sense: 'делает; вопрос и отрицание для одного лица',
    rules: ['Настоящее время — Present Simple', 'Только 3-е лицо единственного числа', 'В вопросе -s уходит в does: Does she live…?'],
    examples: [
      { h: 'Does she live here?', hl: 'Does', ru: 'Она здесь живёт?' },
      { h: 'He does his work carefully.', hl: 'does', ru: 'Он делает работу аккуратно.' },
      { h: 'Does your brother play cricket?', hl: 'Does', ru: 'Твой брат играет в крикет?' }
    ]
  },
  {
    id: 'have', aux: 'have', emoji: '🎒', tone: 'c-cream', group: 'present',
    who: 'I · you · we · they', whoRu: 'я, ты, мы, они', sense: 'иметь; часть Perfect',
    rules: ['Present Perfect: have + V3', 'Владение: I have a car', 'Много людей — have, не has'],
    examples: [
      { h: 'I have a pen.', hl: 'have', ru: 'У меня есть ручка.' },
      { h: 'We have a big house.', hl: 'have', ru: 'У нас большой дом.' },
      { h: 'They have two children.', hl: 'have', ru: 'У них двое детей.' }
    ]
  },
  {
    id: 'has', aux: 'has', emoji: '👜', tone: 'c-pink', group: 'present',
    who: 'he · she · it', whoRu: 'он, она, оно', sense: 'имеет; часть Perfect',
    rules: ['Present Perfect: has + V3', 'Владение для одного лица', 'She has, а не she have'],
    examples: [
      { h: 'She has a new phone.', hl: 'has', ru: 'У неё новый телефон.' },
      { h: 'He has a blue bag.', hl: 'has', ru: 'У него синяя сумка.' },
      { h: 'My brother has a car.', hl: 'has', ru: 'У моего брата есть машина.' }
    ]
  },
  {
    id: 'was', aux: 'was', emoji: '📅', tone: 'c-mint', group: 'past',
    who: 'I · he · she · it', whoRu: 'я, он, она, оно', sense: 'был, была, было',
    rules: ['Прошедшее время — Past Simple', 'Один человек/предмет — was', 'Формула: I/he/she/it + was'],
    examples: [
      { h: 'I was busy yesterday.', hl: 'was', ru: 'Вчера я был занят.' },
      { h: 'He was at home.', hl: 'was', ru: 'Он был дома.' },
      { h: 'She was happy.', hl: 'was', ru: 'Она была счастлива.' }
    ]
  },
  {
    id: 'were', aux: 'were', emoji: '🗓️', tone: 'c-blue', group: 'past',
    who: 'you · we · they', whoRu: 'ты, мы, они', sense: 'были (о многих)',
    rules: ['Прошедшее время — Past Simple', 'Много лиц — were', 'Вежливое «вы» — тоже were'],
    examples: [
      { h: 'You were late.', hl: 'were', ru: 'Ты опоздал.' },
      { h: 'They were at school.', hl: 'were', ru: 'Они были в школе.' },
      { h: 'We were very excited.', hl: 'were', ru: 'Мы были в восторге.' }
    ]
  },
  {
    id: 'did', aux: 'did', emoji: '⏪', tone: 'c-peach', group: 'past',
    who: 'все лица', whoRu: 'и я, и он, и они', sense: 'делал; вопрос и отрицание в прошлом',
    rules: ['Прошедшее время — Past Simple', 'Одинаков для всех лиц', 'После did глагол в 1-й форме: Did you call…?'],
    examples: [
      { h: 'Did you call me yesterday?', hl: 'Did', ru: 'Ты звонил мне вчера?' },
      { h: 'I did my homework.', hl: 'did', ru: 'Я сделал домашку.' },
      { h: 'They did not come to school.', hl: 'did', ru: 'Они не пришли в школу.' }
    ]
  },
  {
    id: 'had', aux: 'had', emoji: '📦', tone: 'c-yellow', group: 'past',
    who: 'все лица', whoRu: 'и я, и он, и они', sense: 'имел; часть Past Perfect',
    rules: ['Past Perfect: had + V3', 'Одинаков для всех лиц', 'Владение в прошлом: I had a bike'],
    examples: [
      { h: 'I had a bicycle.', hl: 'had', ru: 'У меня был велосипед.' },
      { h: 'She had a beautiful dress.', hl: 'had', ru: 'У неё было красивое платье.' },
      { h: 'We had a great time.', hl: 'had', ru: 'Мы отлично провели время.' }
    ]
  }
];

/* ── 2. Фразовые глаголы из тетради ──────────────────────────────── */
const PHRASAL_NOTE = [
  {
    id: 'bring', verb: 'bring', emoji: '🧳', tone: 'c-peach',
    ru: 'приносить · brought · brought', ipa: 'brɪŋ',
    items: [
      { pv: 'bring about', ru: 'вызывать, влечь за собой', ex: 'The internet brought about big changes.', exru: 'Интернет вызвал большие перемены.' },
      { pv: 'bring along', ru: 'брать с собой', ex: 'Bring your friend along.', exru: 'Возьми друга с собой.' },
      { pv: 'bring around', ru: 'переубедить; привести в сознание', ex: 'She brought him around to her idea.', exru: 'Она убедила его в своей идее.' },
      { pv: 'bring away', ru: 'увозить, уносить с собой', ex: 'He brought away good memories.', exru: 'Он увёз с собой добрые воспоминания.' },
      { pv: 'bring back', ru: 'возвращать; вызывать воспоминания', ex: 'This song brings back my childhood.', exru: 'Эта песня возвращает меня в детство.' },
      { pv: 'bring down', ru: 'снижать, сбивать; свергать', ex: 'They brought down the price.', exru: 'Они снизили цену.' },
      { pv: 'bring forward', ru: 'выдвигать (идею); переносить раньше', ex: 'She brought forward a new plan.', exru: 'Она выдвинула новый план.' },
      { pv: 'bring in', ru: 'вводить; приносить доход', ex: 'The shop brings in good money.', exru: 'Магазин приносит хорошие деньги.' },
      { pv: 'bring off', ru: 'успешно провернуть, довести до конца', ex: 'They brought off a difficult deal.', exru: 'Они провернули сложную сделку.' },
      { pv: 'bring out', ru: 'выпускать (продукт); выявлять', ex: 'They brought out a new phone.', exru: 'Они выпустили новый телефон.' },
      { pv: 'bring over', ru: 'привозить, приводить к себе', ex: 'Bring your sister over tonight.', exru: 'Приведи сестру сегодня вечером.' },
      { pv: 'bring round', ru: 'переубедить; привести в сознание', ex: 'Fresh air brought her round.', exru: 'Свежий воздух привёл её в себя.' },
      { pv: 'bring through', ru: 'вытащить, помочь пережить', ex: 'The doctor brought him through.', exru: 'Врач вытащил его.' },
      { pv: 'bring to', ru: 'привести в сознание', ex: 'They brought him to after the fall.', exru: 'После падения его привели в себя.' },
      { pv: 'bring together', ru: 'объединять, сближать', ex: 'Sport brings people together.', exru: 'Спорт объединяет людей.' },
      { pv: 'bring under', ru: 'подчинять, брать под контроль', ex: 'They brought the fire under control.', exru: 'Они взяли огонь под контроль.' },
      { pv: 'bring up', ru: 'воспитывать; поднимать тему', ex: 'She brought up three children.', exru: 'Она вырастила троих детей.' }
    ]
  },
  {
    id: 'buy', verb: 'buy', emoji: '🛒', tone: 'c-mint',
    ru: 'покупать · bought · bought', ipa: 'baɪ',
    items: [
      { pv: 'buy in', ru: 'закупать, делать запасы', ex: 'We bought in food for the week.', exru: 'Мы закупили еду на неделю.' },
      { pv: 'buy off', ru: 'откупаться от кого-то', ex: 'He tried to buy off the witness.', exru: 'Он попытался откупиться от свидетеля.' },
      { pv: 'buy out', ru: 'выкупать (долю, бизнес)', ex: 'They bought out their partner.', exru: 'Они выкупили долю партнёра.' },
      { pv: 'buy over', ru: 'подкупать, склонять на свою сторону', ex: 'They bought over two voters.', exru: 'Они подкупили двух избирателей.' },
      { pv: 'buy up', ru: 'скупать всё', ex: 'Investors bought up the flats.', exru: 'Инвесторы скупили квартиры.' }
    ]
  },
  {
    id: 'catch', verb: 'catch', emoji: '🥎', tone: 'c-blue',
    ru: 'ловить · caught · caught', ipa: 'kætʃ',
    items: [
      { pv: 'catch in', ru: 'застать (дома, за делом)', ex: 'I caught her in the kitchen.', exru: 'Я застал её на кухне.' },
      { pv: 'catch off', ru: 'застать врасплох', ex: 'The question caught me off guard.', exru: 'Вопрос застал меня врасплох.' },
      { pv: 'catch on', ru: 'понять; стать популярным', ex: 'The idea caught on quickly.', exru: 'Идея быстро прижилась.' },
      { pv: 'catch out', ru: 'поймать на ошибке, уличить', ex: 'They caught him out in a lie.', exru: 'Они уличили его во лжи.' },
      { pv: 'catch up', ru: 'догнать, наверстать', ex: 'Go ahead, I will catch up.', exru: 'Иди, я догоню.' }
    ]
  },
  {
    id: 'come', verb: 'come', emoji: '🚪', tone: 'c-mint',
    ru: 'приходить · came · come', ipa: 'kʌm',
    items: [
      { pv: 'come about', ru: 'происходить, случаться', ex: 'How did it come about?', exru: 'Как это произошло?' },
      { pv: 'come across', ru: 'случайно наткнуться; производить впечатление', ex: 'I came across an old photo.', exru: 'Я случайно наткнулся на старое фото.' },
      { pv: 'come along', ru: 'пойти вместе; продвигаться', ex: 'Come along with us.', exru: 'Пойдём с нами.' },
      { pv: 'come apart', ru: 'разваливаться на части', ex: 'The book came apart.', exru: 'Книга развалилась.' },
      { pv: 'come around', ru: 'заходить в гости; передумать', ex: 'He came around to our idea.', exru: 'Он согласился с нашей идеей.' },
      { pv: 'come back', ru: 'возвращаться', ex: 'Come back soon!', exru: 'Возвращайся скорее!' },
      { pv: 'come down', ru: 'спускаться; снижаться (о цене)', ex: 'Prices came down last month.', exru: 'Цены снизились в прошлом месяце.' },
      { pv: 'come forward', ru: 'откликаться, выходить вперёд', ex: 'Two witnesses came forward.', exru: 'Двое свидетелей откликнулись.' },
      { pv: 'come in', ru: 'входить; поступать (о новостях)', ex: 'Come in, the door is open.', exru: 'Входи, дверь открыта.' },
      { pv: 'come off', ru: 'отваливаться; удаваться', ex: 'The plan came off perfectly.', exru: 'План отлично сработал.' },
      { pv: 'come out', ru: 'выходить (о книге); обнаруживаться', ex: 'Her book came out in May.', exru: 'Её книга вышла в мае.' },
      { pv: 'come over', ru: 'заходить в гости', ex: 'Come over for tea.', exru: 'Заходи на чай.' },
      { pv: 'come through', ru: 'выдержать, пройти через', ex: 'She came through the operation.', exru: 'Она перенесла операцию.' },
      { pv: 'come to', ru: 'приходить в себя; доходить до (суммы)', ex: 'The bill came to 40 euros.', exru: 'Счёт вышел на 40 евро.' },
      { pv: 'come up', ru: 'возникать (о теме); приближаться', ex: 'A new problem came up.', exru: 'Возникла новая проблема.' },
      { pv: 'come up with', ru: 'придумать (идею, решение)', ex: 'She came up with a great idea.', exru: 'Она придумала отличную идею.' }
    ]
  },
  {
    id: 'go', verb: 'go', emoji: '🚶', tone: 'c-blue',
    ru: 'идти · went · gone', ipa: 'ɡəʊ',
    items: [
      { pv: 'go on', ru: 'продолжать; происходить', ex: 'Go on, I am listening.', exru: 'Продолжай, я слушаю.' },
      { pv: 'go off', ru: 'уходить; взрываться; выключаться (о сигнализации)', ex: 'The alarm went off at six.', exru: 'Будильник сработал в шесть.' },
      { pv: 'go out', ru: 'выходить (в свет); гаснуть', ex: 'We went out for dinner.', exru: 'Мы пошли поужинать.' },
      { pv: 'go up', ru: 'подниматься; расти (о ценах)', ex: 'Prices went up again.', exru: 'Цены снова выросли.' },
      { pv: 'go down', ru: 'спускаться; снижаться; тонуть', ex: 'The sun goes down at eight.', exru: 'Солнце садится в восемь.' },
      { pv: 'go over', ru: 'просматривать, проверять', ex: 'Go over your answers.', exru: 'Проверь свои ответы.' },
      { pv: 'go through', ru: 'проходить через; просматривать', ex: 'She went through a hard time.', exru: 'Она пережила тяжёлое время.' },
      { pv: 'go back', ru: 'возвращаться', ex: 'I want to go back home.', exru: 'Я хочу вернуться домой.' },
      { pv: 'go away', ru: 'уходить, уезжать', ex: 'Go away, please.', exru: 'Уходи, пожалуйста.' },
      { pv: 'go in', ru: 'входить', ex: 'Let us go in.', exru: 'Давай войдём.' },
      { pv: 'go along with', ru: 'соглашаться с', ex: 'I go along with your plan.', exru: 'Я согласен с твоим планом.' },
      { pv: 'go ahead', ru: 'начинать, продолжать', ex: 'Go ahead, start without me.', exru: 'Начинайте без меня.' },
      { pv: 'go by', ru: 'проходить (о времени); руководствоваться', ex: 'Time goes by too fast.', exru: 'Время идёт слишком быстро.' },
      { pv: 'go for', ru: 'выбирать; набрасываться', ex: 'I will go for the blue one.', exru: 'Я выберу синий.' },
      { pv: 'go with', ru: 'подходить, сочетаться', ex: 'This tie goes with your suit.', exru: 'Этот галстук подходит к костюму.' }
    ]
  },
  {
    id: 'look', verb: 'look', emoji: '👀', tone: 'c-yellow',
    ru: 'смотреть · looked', ipa: 'lʊk',
    items: [
      { pv: 'look after', ru: 'заботиться, присматривать', ex: 'She looks after her sister.', exru: 'Она заботится о сестре.' },
      { pv: 'look for', ru: 'искать', ex: 'I am looking for my keys.', exru: 'Я ищу ключи.' },
      { pv: 'look forward to', ru: 'с нетерпением ждать', ex: 'I look forward to your reply.', exru: 'Жду с нетерпением твоего ответа.' },
      { pv: 'look up', ru: 'искать (в словаре); навещать', ex: 'Look up this word.', exru: 'Посмотри это слово в словаре.' },
      { pv: 'look up to', ru: 'уважать, равняться на', ex: 'Kids look up to their parents.', exru: 'Дети равняются на родителей.' },
      { pv: 'look down on', ru: 'смотреть свысока', ex: 'Do not look down on others.', exru: 'Не смотри на других свысока.' },
      { pv: 'look into', ru: 'изучать, разбираться', ex: 'We will look into the case.', exru: 'Мы разберёмся с этим делом.' },
      { pv: 'look out', ru: 'остерегаться, беречься', ex: 'Look out, the floor is wet!', exru: 'Осторожно, пол мокрый!' },
      { pv: 'look over', ru: 'просматривать, проверять', ex: 'Look over the report.', exru: 'Просмотри отчёт.' },
      { pv: 'look through', ru: 'просматривать (бегло)', ex: 'I looked through the magazine.', exru: 'Я пролистал журнал.' },
      { pv: 'look at', ru: 'смотреть на', ex: 'Look at this photo.', exru: 'Посмотри на это фото.' },
      { pv: 'look like', ru: 'быть похожим, выглядеть как', ex: 'It looks like rain.', exru: 'Похоже, будет дождь.' },
      { pv: 'look around', ru: 'осматриваться', ex: 'Look around the room.', exru: 'Осмотрись в комнате.' },
      { pv: 'look back', ru: 'оглядываться; вспоминать', ex: 'He looked back at his youth.', exru: 'Он вспоминал свою молодость.' }
    ]
  },
  {
    id: 'run', verb: 'run', emoji: '🏃', tone: 'c-pink',
    ru: 'бежать · ran · run', ipa: 'rʌn',
    items: [
      { pv: 'run out of', ru: 'исчерпать, закончиться', ex: 'We ran out of milk.', exru: 'У нас закончилось молоко.' },
      { pv: 'run into', ru: 'случайно встретить; натолкнуться', ex: 'I ran into an old friend.', exru: 'Я случайно встретил старого друга.' },
      { pv: 'run over', ru: 'переехать; переливаться через край', ex: 'A car ran over his bike.', exru: 'Машина переехала его велосипед.' },
      { pv: 'run away', ru: 'убегать', ex: 'The dog ran away.', exru: 'Собака убежала.' },
      { pv: 'run off', ru: 'удрать, сбежать', ex: 'The kids ran off to the park.', exru: 'Дети убежали в парк.' },
      { pv: 'run across', ru: 'случайно встретить, наткнуться', ex: 'I ran across an interesting article.', exru: 'Я наткнулся на интересную статью.' },
      { pv: 'run through', ru: 'быстро просмотреть; проходить', ex: 'Let us run through the plan.', exru: 'Давай быстро пройдёмся по плану.' },
      { pv: 'run up', ru: 'набегать (о долге); подбегать', ex: 'He ran up a big bill.', exru: 'Он набежал на большой счёт.' },
      { pv: 'run up against', ru: 'сталкиваться с (трудностями)', ex: 'They ran up against new rules.', exru: 'Они столкнулись с новыми правилами.' },
      { pv: 'run after', ru: 'гнаться за', ex: 'The dog ran after the cat.', exru: 'Собака погналась за кошкой.' },
      { pv: 'run on', ru: 'работать на (топливе); продолжаться', ex: 'This car runs on electricity.', exru: 'Эта машина работает на электричестве.' },
      { pv: 'run behind', ru: 'отставать (по времени)', ex: 'We are running behind schedule.', exru: 'Мы отстаём от графика.' }
    ]
  },
  {
    id: 'put', verb: 'put', emoji: '🍳', tone: 'c-cream',
    ru: 'класть, ставить · put · put', ipa: 'pʊt',
    items: [
      { pv: 'put off', ru: 'откладывать (на потом)', ex: 'They put off the meeting till Friday.', exru: 'Они отложили встречу до пятницы.' },
      { pv: 'put on', ru: 'надевать; включать', ex: 'Put on your coat, it is cold.', exru: 'Надень пальто, холодно.' },
      { pv: 'put out', ru: 'тушить (огонь); выносить', ex: 'Firefighters put out the fire.', exru: 'Пожарные потушили огонь.' },
      { pv: 'put up', ru: 'поднимать; устанавливать', ex: 'They put up a new fence.', exru: 'Они поставили новый забор.' },
      { pv: 'put up with', ru: 'терпеть, мириться с чем-то', ex: 'I cannot put up with the noise.', exru: 'Я не могу терпеть этот шум.' },
      { pv: 'put down', ru: 'класть; записывать; унижать', ex: 'Put down your phone, please.', exru: 'Положи телефон, пожалуйста.' },
      { pv: 'put away', ru: 'убирать на место', ex: 'Put away your toys.', exru: 'Убери свои игрушки.' },
      { pv: 'put back', ru: 'возвращать на место', ex: 'Put the book back on the shelf.', exru: 'Верни книгу на полку.' },
      { pv: 'put forward', ru: 'предлагать, выдвигать (идею)', ex: 'She put forward a good plan.', exru: 'Она предложила хороший план.' },
      { pv: 'put in', ru: 'вставлять; вкладывать (усилия)', ex: 'He put in a lot of effort.', exru: 'Он вложил много усилий.' },
      { pv: 'put across', ru: 'объяснять, доносить (мысль)', ex: 'She put her idea across clearly.', exru: 'Она ясно донесла свою мысль.' },
      { pv: 'put aside', ru: 'откладывать (в сторону, деньги)', ex: 'I put aside 100 euros a month.', exru: 'Я откладываю 100 евро в месяц.' },
      { pv: 'put through', ru: 'соединить по телефону', ex: 'I will put you through.', exru: 'Я вас соединю.' },
      { pv: 'put together', ru: 'собирать, монтировать', ex: 'We put together the desk.', exru: 'Мы собрали стол.' },
      { pv: 'put off (кого-то)', ru: 'отпугивать; сбивать с толку', ex: 'The smell put me off.', exru: 'Запах меня отпугнул.' }
    ]
  },
  {
    id: 'take', verb: 'take', emoji: '✋', tone: 'c-peach',
    ru: 'брать · took · taken', ipa: 'teɪk',
    items: [
      { pv: 'take off', ru: 'снимать; взлетать', ex: 'The plane took off on time.', exru: 'Самолёт взлетел вовремя.' },
      { pv: 'take on', ru: 'брать на себя; нанимать', ex: 'She took on a new project.', exru: 'Она взяла новый проект.' },
      { pv: 'take up', ru: 'начинать (хобби); занимать (место)', ex: 'He took up swimming.', exru: 'Он начал заниматься плаванием.' },
      { pv: 'take out', ru: 'вынимать; выводить (куда-то)', ex: 'Take out the rubbish.', exru: 'Вынеси мусор.' },
      { pv: 'take in', ru: 'понимать; обманывать; ушивать', ex: 'I could not take it in.', exru: 'Я не мог это осознать.' },
      { pv: 'take over', ru: 'перенимать, захватывать', ex: 'A big firm took over the company.', exru: 'Крупная фирма поглотила компанию.' },
      { pv: 'take after', ru: 'быть похожим на (родственника)', ex: 'She takes after her mother.', exru: 'Она похожа на маму.' },
      { pv: 'take back', ru: 'брать слова назад; возвращать', ex: 'I take back what I said.', exru: 'Я забираю свои слова назад.' },
      { pv: 'take down', ru: 'записывать; снимать, разбирать', ex: 'Take down the notes.', exru: 'Запиши это.' },
      { pv: 'take apart', ru: 'разбирать на части', ex: 'He took the engine apart.', exru: 'Он разобрал двигатель.' },
      { pv: 'take to', ru: 'привязаться, полюбить', ex: 'The kids took to her at once.', exru: 'Дети сразу к ней привязались.' },
      { pv: 'take away', ru: 'забирать, убирать', ex: 'Take away these plates.', exru: 'Убери эти тарелки.' }
    ]
  },
  {
    id: 'get', verb: 'get', emoji: '🎯', tone: 'c-yellow',
    ru: 'получать · got · got/gotten', ipa: 'ɡet',
    items: [
      { pv: 'get up', ru: 'вставать (с постели)', ex: 'I get up at seven.', exru: 'Я встаю в семь.' },
      { pv: 'get on', ru: 'садиться (в транспорт); ладить', ex: 'Get on the bus quickly.', exru: 'Быстрее садись в автобус.' },
      { pv: 'get off', ru: 'выходить (из транспорта)', ex: 'Get off at the next stop.', exru: 'Выйди на следующей остановке.' },
      { pv: 'get in', ru: 'попадать внутрь; приезжать', ex: 'Get in the car.', exru: 'Садись в машину.' },
      { pv: 'get out', ru: 'выходить; выбираться', ex: 'Get out of the rain.', exru: 'Уйди от дождя.' },
      { pv: 'get over', ru: 'пережить, преодолеть', ex: 'She got over the flu.', exru: 'Она пережила грипп.' },
      { pv: 'get along', ru: 'ладить (с кем-то)', ex: 'We get along well.', exru: 'Мы хорошо ладим.' },
      { pv: 'get through', ru: 'дозвониться; справиться', ex: 'I could not get through to you.', exru: 'Я не мог до тебя дозвониться.' },
      { pv: 'get by', ru: 'сводить концы с концами', ex: 'They get by on little money.', exru: 'Они перебиваются малыми деньгами.' },
      { pv: 'get away', ru: 'удрать; выбраться (отдохнуть)', ex: 'The thief got away.', exru: 'Вор сбежал.' },
      { pv: 'get back', ru: 'возвращаться; вернуть', ex: 'I got back late.', exru: 'Я вернулся поздно.' },
      { pv: 'get together', ru: 'собираться (вместе)', ex: 'We get together every Sunday.', exru: 'Мы собираемся каждое воскресенье.' }
    ]
  },
  {
    id: 'press', verb: 'press', emoji: '🖐️', tone: 'c-lav',
    ru: 'давить, нажимать · pressed', ipa: 'pres',
    items: [
      { pv: 'press down', ru: 'нажимать, давить вниз', ex: 'Press down on the button.', exru: 'Нажми на кнопку.' },
      { pv: 'press for', ru: 'настойчиво требовать', ex: 'They pressed for an answer.', exru: 'Они настойчиво требовали ответа.' },
      { pv: 'press on', ru: 'продолжать, не сдаваться', ex: 'We pressed on despite the rain.', exru: 'Мы шли дальше, несмотря на дождь.' },
      { pv: 'press out', ru: 'выдавливать', ex: 'Press out the juice.', exru: 'Выдави сок.' },
      { pv: 'press ahead', ru: 'упорно продвигаться вперёд', ex: 'They pressed ahead with the plan.', exru: 'Они упорно шли к цели по плану.' }
    ]
  }
];

/* ── 3. Семьи слов ───────────────────────────────────────────────── */
const WORD_FAMILIES = [
  {
    base: 'press', emoji: '🖐️', tone: 'c-lav', ru: 'давить, нажимать',
    forms: [
      { word: 'impress', affix: 'im-', ru: 'впечатлить', emoji: '🤩' },
      { word: 'express', affix: 'ex-', ru: 'выражать', emoji: '🗣️' },
      { word: 'compress', affix: 'com-', ru: 'сжимать', emoji: '🗜️' },
      { word: 'depress', affix: 'de-', ru: 'угнетать', emoji: '😞' },
      { word: 'pressing', affix: '-ing', ru: 'неотложный', emoji: '⏰' },
      { word: 'pressure', affix: '-ure', ru: 'давление', emoji: '🌡️' }
    ],
    examples: [
      { en: 'The film impressed me a lot.', ru: 'Фильм произвёл на меня большое впечатление.' },
      { en: 'I need to check my blood pressure.', ru: 'Мне нужно измерить давление.' }
    ]
  },
  {
    base: 'sweat', emoji: '💧', tone: 'c-blue', ru: 'пот, потеть',
    forms: [
      { word: 'sweaty', affix: '-y', ru: 'потный', emoji: '🥵' },
      { word: 'sweating', affix: '-ing', ru: 'потеющий, потоотделение', emoji: '💦' },
      { word: 'sweatiness', affix: '-iness', ru: 'потливость', emoji: '🧴' },
      { word: 'sweater', affix: '-er', ru: 'свитер (не «потель»!)', emoji: '🧶' },
      { word: 'sweatshirt', affix: '-shirt', ru: 'толстовка', emoji: '👕' }
    ],
    examples: [
      { en: 'It is hot and I am sweating.', ru: 'Жарко, и я потею.' },
      { en: 'Take a sweater, it is cold outside.', ru: 'Возьми свитер, на улице холодно.' }
    ]
  },
  {
    base: 'happy', emoji: '😄', tone: 'c-yellow', ru: 'счастливый',
    forms: [
      { word: 'unhappy', affix: 'un-', ru: 'несчастный', emoji: '😢' },
      { word: 'happiness', affix: '-ness', ru: 'счастье', emoji: '💠' },
      { word: 'happily', affix: '-ly', ru: 'счастливо', emoji: '🌞' },
      { word: 'happier', affix: '-er', ru: 'счастливее', emoji: '⬆️' },
      { word: 'happiest', affix: '-est', ru: 'самый счастливый', emoji: '🏆' }
    ],
    examples: [
      { en: 'Money does not always bring happiness.', ru: 'Деньги не всегда приносят счастье.' },
      { en: 'She smiled happily.', ru: 'Она счастливо улыбнулась.' }
    ]
  },
  {
    base: 'glad', emoji: '😊', tone: 'c-mint', ru: 'рад, довольный',
    forms: [
      { word: 'gladly', affix: '-ly', ru: 'охотно', emoji: '🙌' },
      { word: 'gladness', affix: '-ness', ru: 'радость', emoji: '🌟' },
      { word: 'gladden', affix: '-en', ru: 'радовать', emoji: '🎈' },
      { word: 'unglad', affix: 'un-', ru: 'недовольный (редко)', emoji: '😐' }
    ],
    examples: [
      { en: 'I am glad to meet you.', ru: 'Рад познакомиться.' },
      { en: 'He gladly helped us.', ru: 'Он охотно нам помог.' }
    ]
  },
  {
    base: 'act', emoji: '🎬', tone: 'c-peach', ru: 'действовать',
    forms: [
      { word: 'action', affix: '-ion', ru: 'действие', emoji: '⚡' },
      { word: 'actor', affix: '-or', ru: 'актёр', emoji: '🎭' },
      { word: 'active', affix: '-ive', ru: 'активный', emoji: '🏃' },
      { word: 'activity', affix: '-ity', ru: 'деятельность', emoji: '📋' },
      { word: 'react', affix: 're-', ru: 'реагировать', emoji: '↩️' },
      { word: 'inactive', affix: 'in-', ru: 'неактивный', emoji: '💤' }
    ],
    examples: [
      { en: 'We need action, not words.', ru: 'Нужны действия, а не слова.' },
      { en: 'He reacted calmly.', ru: 'Он отреагировал спокойно.' }
    ]
  },
  {
    base: 'care', emoji: '❤️', tone: 'c-pink', ru: 'заботиться',
    forms: [
      { word: 'careful', affix: '-ful', ru: 'осторожный', emoji: '⚠️' },
      { word: 'careless', affix: '-less', ru: 'небрежный', emoji: '🙈' },
      { word: 'caring', affix: '-ing', ru: 'заботливый', emoji: '🤗' },
      { word: 'carefully', affix: '-fully', ru: 'внимательно', emoji: '🔍' },
      { word: 'carer', affix: '-er', ru: 'опекун, сиделка', emoji: '🧑\u200d⚕️' }
    ],
    examples: [
      { en: 'Be careful with hot water.', ru: 'Будь осторожен с горячей водой.' },
      { en: 'She carefully read the letter.', ru: 'Она внимательно прочитала письмо.' }
    ]
  },
  {
    base: 'help', emoji: '🤝', tone: 'c-mint', ru: 'помогать',
    forms: [
      { word: 'helper', affix: '-er', ru: 'помощник', emoji: '🧑\u200d🔧' },
      { word: 'helpful', affix: '-ful', ru: 'полезный', emoji: '✅' },
      { word: 'helpless', affix: '-less', ru: 'беспомощный', emoji: '😔' },
      { word: 'unhelpful', affix: 'un-', ru: 'бесполезный', emoji: '🚫' },
      { word: 'helpfully', affix: '-fully', ru: 'услужливо', emoji: '🙂' }
    ],
    examples: [
      { en: 'Your advice was very helpful.', ru: 'Твой совет был очень полезен.' },
      { en: 'He felt helpless without his phone.', ru: 'Без телефона он чувствовал себя беспомощным.' }
    ]
  },
  {
    base: 'hope', emoji: '🌅', tone: 'c-lav', ru: 'надеяться',
    forms: [
      { word: 'hopeful', affix: '-ful', ru: 'обнадёживающий', emoji: '🙏' },
      { word: 'hopeless', affix: '-less', ru: 'безнадёжный', emoji: '🕳' },
      { word: 'hopefully', affix: '-fully', ru: 'надеюсь, что', emoji: '🤞' },
      { word: 'hopelessness', affix: '-lessness', ru: 'безнадёжность', emoji: '😶' },
      { word: 'hoped', affix: '-ed', ru: 'надеялся', emoji: '📆' }
    ],
    examples: [
      { en: 'I hope you will come.', ru: 'Надеюсь, ты придёшь.' },
      { en: 'The situation looks hopeless.', ru: 'Ситуация выглядит безнадёжной.' }
    ]
  },
  {
    base: 'use', emoji: '🔧', tone: 'c-yellow', ru: 'использовать',
    forms: [
      { word: 'useful', affix: '-ful', ru: 'полезный', emoji: '✅' },
      { word: 'useless', affix: '-less', ru: 'бесполезный', emoji: '🚫' },
      { word: 'user', affix: '-er', ru: 'пользователь', emoji: '🧑\u200d💻' },
      { word: 'usage', affix: '-age', ru: 'использование', emoji: '📊' },
      { word: 'reuse', affix: 're-', ru: 'использовать повторно', emoji: '♻️' },
      { word: 'misuse', affix: 'mis-', ru: 'неправильно применять', emoji: '⚠️' }
    ],
    examples: [
      { en: 'This app is very useful.', ru: 'Это приложение очень полезное.' },
      { en: 'Reuse the bag instead of buying a new one.', ru: 'Используй пакет повторно, а не покупай новый.' }
    ]
  },
  {
    base: 'move', emoji: '🚶', tone: 'c-blue', ru: 'двигаться',
    forms: [
      { word: 'movement', affix: '-ment', ru: 'движение', emoji: '🏃' },
      { word: 'movable', affix: '-able', ru: 'передвижной', emoji: '🛞' },
      { word: 'mover', affix: '-er', ru: 'грузчик, перевозчик', emoji: '📦' },
      { word: 'immovable', affix: 'im-', ru: 'неподвижный', emoji: '🗿' },
      { word: 'moving', affix: '-ing', ru: 'трогательный; переезд', emoji: '🥲' },
      { word: 'remove', affix: 're-', ru: 'убирать', emoji: '🧽' }
    ],
    examples: [
      { en: 'The film was very moving.', ru: 'Фильм был очень трогательным.' },
      { en: 'Please remove your shoes.', ru: 'Пожалуйста, снимите обувь.' }
    ]
  },
  {
    base: 'create', emoji: '🎨', tone: 'c-peach', ru: 'создавать',
    forms: [
      { word: 'creative', affix: '-ive', ru: 'творческий', emoji: '💡' },
      { word: 'creation', affix: '-ion', ru: 'создание', emoji: '🖼' },
      { word: 'creator', affix: '-or', ru: 'создатель', emoji: '🧑\u200d🎨' },
      { word: 'creativity', affix: '-ity', ru: 'креативность', emoji: '✨' },
      { word: 'recreate', affix: 're-', ru: 'воссоздавать', emoji: '🔁' }
    ],
    examples: [
      { en: 'She is a very creative person.', ru: 'Она очень творческий человек.' },
      { en: 'The creator of the app is a student.', ru: 'Создатель приложения — студент.' }
    ]
  },
  {
    base: 'decide', emoji: '🧭', tone: 'c-lav', ru: 'решать',
    forms: [
      { word: 'decision', affix: '-ion', ru: 'решение', emoji: '✅' },
      { word: 'decisive', affix: '-ive', ru: 'решительный', emoji: '⚡' },
      { word: 'indecisive', affix: 'in-', ru: 'нерешительный', emoji: '🤔' },
      { word: 'decidedly', affix: '-ly', ru: 'решительно', emoji: '❗' },
      { word: 'undecided', affix: 'un-', ru: 'нерешённый', emoji: '❓' }
    ],
    examples: [
      { en: 'It was a difficult decision.', ru: 'Это было трудное решение.' },
      { en: 'He is too indecisive to choose.', ru: 'Он слишком нерешителен, чтобы выбрать.' }
    ]
  },
  {
    base: 'write', emoji: '✍️', tone: 'c-blue', ru: 'писать',
    forms: [
      { word: 'writer', affix: '-er', ru: 'писатель', emoji: '🧑\u200d💻' },
      { word: 'writing', affix: '-ing', ru: 'письмо, письменность', emoji: '📄' },
      { word: 'rewrite', affix: 're-', ru: 'переписывать', emoji: '🔁' },
      { word: 'unwritten', affix: 'un-…-en', ru: 'неписаный', emoji: '📜' },
      { word: 'writable', affix: '-able', ru: 'доступный для записи', emoji: '💾' }
    ],
    examples: [
      { en: 'She is a famous writer.', ru: 'Она известная писательница.' },
      { en: 'Please rewrite this sentence.', ru: 'Перепиши это предложение.' }
    ]
  },
  {
    base: 'teach', emoji: '🧑\u200d🏫', tone: 'c-mint', ru: 'учить, преподавать',
    forms: [
      { word: 'teacher', affix: '-er', ru: 'учитель', emoji: '🧑\u200d🏫' },
      { word: 'teaching', affix: '-ing', ru: 'преподавание', emoji: '📚' },
      { word: 'teachable', affix: '-able', ru: 'обучаемый', emoji: '🙂' },
      { word: 'unteachable', affix: 'un-', ru: 'необучаемый', emoji: '🙃' },
      { word: 'taught', affix: '(V3)', ru: 'научил (третья форма)', emoji: '✅' }
    ],
    examples: [
      { en: 'My teacher explains everything twice.', ru: 'Мой учитель всё объясняет дважды.' },
      { en: 'He has taught English for ten years.', ru: 'Он преподаёт английский десять лет.' }
    ]
  },
  {
    base: 'build', emoji: '🏗️', tone: 'c-peach', ru: 'строить',
    forms: [
      { word: 'builder', affix: '-er', ru: 'строитель', emoji: '👷' },
      { word: 'building', affix: '-ing', ru: 'здание', emoji: '🏢' },
      { word: 'rebuild', affix: 're-', ru: 'отстраивать', emoji: '🔁' },
      { word: 'built-up', affix: '-up', ru: 'застроенный', emoji: '🏙' },
      { word: 'well-built', affix: 'well-', ru: 'крепкого телосложения', emoji: '💪' }
    ],
    examples: [
      { en: 'They are building a new school.', ru: 'Они строят новую школу.' },
      { en: 'The bridge was rebuilt last year.', ru: 'Мост отстроили в прошлом году.' }
    ]
  },
  {
    base: 'work', emoji: '⚙️', tone: 'c-lav', ru: 'работать',
    forms: [
      { word: 'worker', affix: '-er', ru: 'рабочий, сотрудник', emoji: '🧑\u200d🏭' },
      { word: 'working', affix: '-ing', ru: 'работающий', emoji: '🕘' },
      { word: 'overwork', affix: 'over-', ru: 'перерабатывать', emoji: '😵' },
      { word: 'rework', affix: 're-', ru: 'переделывать', emoji: '🔁' },
      { word: 'workable', affix: '-able', ru: 'осуществимый', emoji: '✅' }
    ],
    examples: [
      { en: 'He is a hard worker.', ru: 'Он работяга.' },
      { en: 'Do not overwork yourself.', ru: 'Не перерабатывай.' }
    ]
  },
  {
    base: 'think', emoji: '💭', tone: 'c-yellow', ru: 'думать',
    forms: [
      { word: 'thinker', affix: '-er', ru: 'мыслитель', emoji: '🧠' },
      { word: 'thinking', affix: '-ing', ru: 'мышление', emoji: '💡' },
      { word: 'rethink', affix: 're-', ru: 'переосмыслить', emoji: '🔄' },
      { word: 'thoughtful', affix: '-ful', ru: 'внимательный, задумчивый', emoji: '🤔' },
      { word: 'thoughtless', affix: '-less', ru: 'бездумный', emoji: '🙈' }
    ],
    examples: [
      { en: 'That is a thoughtful present.', ru: 'Это внимательный подарок.' },
      { en: 'We need to rethink the plan.', ru: 'Нам нужно переосмыслить план.' }
    ]
  },
  {
    base: 'close', emoji: '🚪', tone: 'c-blue', ru: 'закрывать',
    forms: [
      { word: 'closed', affix: '-ed', ru: 'закрытый', emoji: '🔒' },
      { word: 'closing', affix: '-ing', ru: 'закрытие', emoji: '⏳' },
      { word: 'closure', affix: '-ure', ru: 'закрытие (учреждения)', emoji: '🏚' },
      { word: 'disclose', affix: 'dis-', ru: 'раскрывать', emoji: '🔍' },
      { word: 'enclose', affix: 'en-', ru: 'прилагать, огораживать', emoji: '📎' }
    ],
    examples: [
      { en: 'The shop is closed on Sunday.', ru: 'Магазин закрыт в воскресенье.' },
      { en: 'Please enclose a photo.', ru: 'Приложите фотографию.' }
    ]
  },
  {
    base: 'agree', emoji: '🤝', tone: 'c-mint', ru: 'соглашаться',
    forms: [
      { word: 'agreement', affix: '-ment', ru: 'соглашение', emoji: '📝' },
      { word: 'disagree', affix: 'dis-', ru: 'не соглашаться', emoji: '🙅' },
      { word: 'agreeable', affix: '-able', ru: 'приятный, приемлемый', emoji: '😊' },
      { word: 'disagreement', affix: 'dis- + -ment', ru: 'разногласие', emoji: '⚡' },
      { word: 'agreed', affix: '-ed', ru: 'согласованный', emoji: '✅' }
    ],
    examples: [
      { en: 'We signed the agreement.', ru: 'Мы подписали соглашение.' },
      { en: 'I disagree with this plan.', ru: 'Я не согласен с этим планом.' }
    ]
  },
  {
    base: 'strong', emoji: '💪', tone: 'c-peach', ru: 'сильный',
    forms: [
      { word: 'strongly', affix: '-ly', ru: 'настоятельно, сильно', emoji: '❗' },
      { word: 'strength', affix: '(особая форма)', ru: 'сила', emoji: '🏋️' },
      { word: 'strengthen', affix: '-en', ru: 'усиливать', emoji: '⬆️' },
      { word: 'strong-willed', affix: '-willed', ru: 'волевой', emoji: '🧭' },
      { word: 'stronger', affix: '-er', ru: 'сильнее', emoji: '🔝' }
    ],
    examples: [
      { en: 'I strongly recommend this book.', ru: 'Настоятельно рекомендую эту книгу.' },
      { en: 'Exercise strengthens the heart.', ru: 'Спорт укрепляет сердце.' }
    ]
  }
];


/* ── 4. Синонимы ─────────────────────────────────────────────────── */
const SYNONYM_SETS = [
  {
    base: 'happy', emoji: '😄', tone: 'c-mint', ru: 'счастливый',
    items: [
      { w: 'glad', ru: 'рад', ex: 'I am glad to see you.' },
      { w: 'joyful', ru: 'радостный', ex: 'It was a joyful day.' },
      { w: 'cheerful', ru: 'бодрый', ex: 'She has a cheerful voice.' },
      { w: 'pleased', ru: 'довольный', ex: 'I am pleased with the result.' }
    ]
  },
  {
    base: 'beautiful', emoji: '🌸', tone: 'c-pink', ru: 'красивый',
    items: [
      { w: 'pretty', ru: 'хорошенькая, милая', ex: 'What a pretty dress!' },
      { w: 'lovely', ru: 'чудесный', ex: 'We had a lovely evening.' },
      { w: 'attractive', ru: 'привлекательный', ex: 'It is an attractive offer.' },
      { w: 'gorgeous', ru: 'великолепный', ex: 'You look gorgeous today.' }
    ]
  },
  {
    base: 'good', emoji: '👍', tone: 'c-yellow', ru: 'хороший',
    items: [
      { w: 'great', ru: 'отличный', ex: 'That is a great idea.' },
      { w: 'nice', ru: 'приятный', ex: 'Nice to meet you.' },
      { w: 'excellent', ru: 'превосходный', ex: 'Your work is excellent.' },
      { w: 'decent', ru: 'приличный', ex: 'We found a decent hotel.' }
    ]
  },
  {
    base: 'big', emoji: '🐘', tone: 'c-blue', ru: 'большой',
    items: [
      { w: 'large', ru: 'крупный', ex: 'A large pizza, please.' },
      { w: 'huge', ru: 'огромный', ex: 'They live in a huge house.' },
      { w: 'enormous', ru: 'громадный', ex: 'An enormous dog ran in.' },
      { w: 'giant', ru: 'гигантский', ex: 'It was a giant mistake.' }
    ]
  },
  {
    base: 'angry', emoji: '😠', tone: 'c-peach', ru: 'злой',
    items: [
      { w: 'furious', ru: 'в ярости', ex: 'He was furious about it.' },
      { w: 'mad', ru: 'злой (разг.)', ex: 'She got mad at me.' },
      { w: 'annoyed', ru: 'раздражённый', ex: 'I am a bit annoyed.' },
      { w: 'cross', ru: 'сердитый (брит.)', ex: 'Mum was cross with us.' }
    ]
  },
  {
    base: 'tired', emoji: '😴', tone: 'c-lav', ru: 'уставший',
    items: [
      { w: 'exhausted', ru: 'измотанный', ex: 'I am absolutely exhausted.' },
      { w: 'sleepy', ru: 'сонный', ex: 'The kids are sleepy.' },
      { w: 'worn out', ru: 'вымотанный', ex: 'He looked worn out.' },
      { w: 'drained', ru: 'опустошённый', ex: 'I feel drained after work.' }
    ]
  },
  {
    base: 'bad', emoji: '👎', tone: 'c-blue', ru: 'плохой',
    items: [
      { w: 'poor', ru: 'слабый, плохой', ex: 'The sound quality is poor.' },
      { w: 'awful', ru: 'ужасный', ex: 'The weather is awful.' },
      { w: 'terrible', ru: 'страшный, ужасный', ex: 'It was a terrible mistake.' },
      { w: 'horrible', ru: 'отвратительный', ex: 'What a horrible smell!' }
    ]
  },
  {
    base: 'small', emoji: '🐜', tone: 'c-mint', ru: 'маленький',
    items: [
      { w: 'little', ru: 'маленький, милый', ex: 'A little cat sat on the step.' },
      { w: 'tiny', ru: 'крошечный', ex: 'There is a tiny bug on the screen.' },
      { w: 'slight', ru: 'небольшой', ex: 'There is a slight delay.' },
      { w: 'minor', ru: 'незначительный', ex: 'It is a minor problem.' }
    ]
  },
  {
    base: 'fast', emoji: '💨', tone: 'c-yellow', ru: 'быстрый',
    items: [
      { w: 'quick', ru: 'быстрый, скорый', ex: 'Let us have a quick break.' },
      { w: 'rapid', ru: 'стремительный', ex: 'There was a rapid change.' },
      { w: 'swift', ru: 'быстрый, чёткий', ex: 'He made a swift decision.' },
      { w: 'speedy', ru: 'скорый', ex: 'Get well soon — speedy recovery!' }
    ]
  },
  {
    base: 'smart', emoji: '🧠', tone: 'c-lav', ru: 'умный',
    items: [
      { w: 'clever', ru: 'сообразительный', ex: 'That is a clever answer.' },
      { w: 'bright', ru: 'способный', ex: 'She is a bright student.' },
      { w: 'intelligent', ru: 'интеллектуальный', ex: 'He is an intelligent man.' },
      { w: 'wise', ru: 'мудрый', ex: 'It was a wise choice.' }
    ]
  },
  {
    base: 'scared', emoji: '😨', tone: 'c-pink', ru: 'испуганный',
    items: [
      { w: 'afraid', ru: 'боящийся', ex: 'I am afraid of spiders.' },
      { w: 'frightened', ru: 'напуганный', ex: 'The child looked frightened.' },
      { w: 'terrified', ru: 'в ужасе', ex: 'She was terrified of exams.' },
      { w: 'fearful', ru: 'опасливый', ex: 'He was fearful of changes.' }
    ]
  },
  {
    base: 'interesting', emoji: '🤩', tone: 'c-peach', ru: 'интересный',
    items: [
      { w: 'exciting', ru: 'захватывающий', ex: 'It was an exciting match.' },
      { w: 'fascinating', ru: 'увлекательный', ex: 'A fascinating story!' },
      { w: 'absorbing', ru: 'поглощающий внимание', ex: 'It is an absorbing book.' },
      { w: 'engaging', ru: 'увлекающий', ex: 'She gave an engaging talk.' }
    ]
  },
  {
    base: 'difficult', emoji: '🧩', tone: 'c-blue', ru: 'трудный',
    items: [
      { w: 'hard', ru: 'тяжёлый', ex: 'That was a hard question.' },
      { w: 'tough', ru: 'жёсткий, нелёгкий', ex: 'It was a tough week.' },
      { w: 'challenging', ru: 'требующий усилий', ex: 'This is a challenging task.' },
      { w: 'tricky', ru: 'с подвохом', ex: 'The rule is tricky.' }
    ]
  },
  {
    base: 'important', emoji: '🎯', tone: 'c-yellow', ru: 'важный',
    items: [
      { w: 'significant', ru: 'значимый', ex: 'There was a significant change.' },
      { w: 'crucial', ru: 'ключевой', ex: 'Timing is crucial here.' },
      { w: 'essential', ru: 'необходимый', ex: 'Water is essential for life.' },
      { w: 'vital', ru: 'жизненно важный', ex: 'Sleep is vital for health.' }
    ]
  },
  {
    base: 'say', emoji: '💬', tone: 'c-mint', ru: 'говорить',
    items: [
      { w: 'state', ru: 'заявлять', ex: 'Please state your name.' },
      { w: 'mention', ru: 'упоминать', ex: 'He mentioned your name.' },
      { w: 'remark', ru: 'заметить', ex: 'She remarked on my accent.' },
      { w: 'declare', ru: 'объявлять', ex: 'They declared the winner.' }
    ]
  },
  {
    base: 'look', emoji: '👀', tone: 'c-lav', ru: 'смотреть',
    items: [
      { w: 'glance', ru: 'взглянуть', ex: 'He glanced at his watch.' },
      { w: 'stare', ru: 'пристально смотреть', ex: 'Do not stare at people.' },
      { w: 'gaze', ru: 'любоваться взглядом', ex: 'She gazed at the sea.' },
      { w: 'peek', ru: 'подглядывать', ex: 'No peeking at the answers!' }
    ]
  },
  {
    base: 'make', emoji: '🔨', tone: 'c-peach', ru: 'делать, создавать',
    items: [
      { w: 'create', ru: 'создавать', ex: 'She created a new design.' },
      { w: 'produce', ru: 'производить', ex: 'The plant produces paper.' },
      { w: 'build', ru: 'строить, собирать', ex: 'They built a house.' },
      { w: 'manufacture', ru: 'изготавливать', ex: 'The factory manufactures parts.' }
    ]
  },
  {
    base: 'quiet', emoji: '🤫', tone: 'c-blue', ru: 'тихий',
    items: [
      { w: 'silent', ru: 'безмолвный', ex: 'The street was silent.' },
      { w: 'calm', ru: 'спокойный', ex: 'Stay calm, please.' },
      { w: 'still', ru: 'неподвижный, тихий', ex: 'The lake was still.' },
      { w: 'peaceful', ru: 'мирный', ex: 'It is a peaceful village.' }
    ]
  }
];



/* ── 5. Словообразование: суффиксы и приставки ───────────────────── */
const SUFFIX_SETS = [
  {
    id: 'ness', badge: '-ness', emoji: '🌫️', tone: 'c-blue',
    title: 'прилагательное → существительное',
    ru: 'состояние или качество',
    pairs: [
      { from: 'happy', to: 'happiness', ru: 'счастье' },
      { from: 'dark', to: 'darkness', ru: 'темнота' },
      { from: 'kind', to: 'kindness', ru: 'доброта' },
      { from: 'tired', to: 'tiredness', ru: 'усталость' },
      { from: 'weak', to: 'weakness', ru: 'слабость' }
    ]
  },
  {
    id: 'ity', badge: '-ity', emoji: '📐', tone: 'c-lav',
    title: 'прилагательное → существительное',
    ru: 'свойство, способность',
    pairs: [
      { from: 'active', to: 'activity', ru: 'активность' },
      { from: 'real', to: 'reality', ru: 'реальность' },
      { from: 'possible', to: 'possibility', ru: 'возможность' },
      { from: 'creative', to: 'creativity', ru: 'креативность' },
      { from: 'electric', to: 'electricity', ru: 'электричество' }
    ]
  },
  {
    id: 'tion', badge: '-tion / -sion', emoji: '📄', tone: 'c-cream',
    title: 'глагол → существительное',
    ru: 'процесс или результат',
    pairs: [
      { from: 'inform', to: 'information', ru: 'информация' },
      { from: 'create', to: 'creation', ru: 'создание' },
      { from: 'decide', to: 'decision', ru: 'решение' },
      { from: 'educate', to: 'education', ru: 'образование' },
      { from: 'invite', to: 'invitation', ru: 'приглашение' }
    ]
  },
  {
    id: 'ment', badge: '-ment', emoji: '🧱', tone: 'c-mint',
    title: 'глагол → существительное',
    ru: 'действие или итог',
    pairs: [
      { from: 'develop', to: 'development', ru: 'развитие' },
      { from: 'agree', to: 'agreement', ru: 'соглашение' },
      { from: 'improve', to: 'improvement', ru: 'улучшение' },
      { from: 'move', to: 'movement', ru: 'движение' },
      { from: 'enjoy', to: 'enjoyment', ru: 'удовольствие' }
    ]
  },
  {
    id: 'eror', badge: '-er / -or', emoji: '🧑‍🔧', tone: 'c-peach',
    title: 'глагол → человек',
    ru: 'профессия или тот, кто делает',
    pairs: [
      { from: 'teach', to: 'teacher', ru: 'учитель' },
      { from: 'drive', to: 'driver', ru: 'водитель' },
      { from: 'act', to: 'actor', ru: 'актёр' },
      { from: 'sing', to: 'singer', ru: 'певец' },
      { from: 'translate', to: 'translator', ru: 'переводчик' }
    ]
  },
  {
    id: 'ful', badge: '-ful / -less', emoji: '⚖️', tone: 'c-yellow',
    title: 'есть качество / нет качества',
    ru: 'с суффиксом и без',
    pairs: [
      { from: 'use', to: 'useful / useless', ru: 'полезный / бесполезный' },
      { from: 'help', to: 'helpful / helpless', ru: 'отзывчивый / беспомощный' },
      { from: 'care', to: 'careful / careless', ru: 'осторожный / небрежный' },
      { from: 'hope', to: 'hopeful / hopeless', ru: 'с надеждой / безнадёжный' },
      { from: 'end', to: 'endless', ru: 'бесконечный' }
    ]
  }
];

// ⚠️ Ложные друзья переводчика: слово, как тянет перевести, и что оно значит
const FALSE_FRIENDS = [
  { w: 'magazine', ru: 'журнал', note: 'не «магазин», а журнал', emoji: '📖', ex: 'I buy a car magazine every month.', exru: 'Я каждый месяц покупаю автомобильный журнал.' },
  { w: 'accurate', ru: 'точный', note: 'не «аккуратный», а точный', emoji: '🎯', ex: 'The report is accurate.', exru: 'Отчёт точный.' },
  { w: 'actual', ru: 'фактический, реальный', note: 'не «актуальный», а фактический', emoji: '📊', ex: 'The actual cost was higher.', exru: 'Фактическая стоимость оказалась выше.' },
  { w: 'artist', ru: 'художник', note: 'не «артист», а художник', emoji: '🎨', ex: 'She is a young artist.', exru: 'Она молодая художница.' },
  { w: 'baton', ru: 'палочка, жезл', note: 'не «батон», а палочка, жезл', emoji: '🥖', ex: 'The conductor raised his baton.', exru: 'Дирижёр поднял палочку.' },
  { w: 'chef', ru: 'шеф-повар', note: 'не «шеф», а шеф-повар', emoji: '👨\u200d🍳', ex: 'The chef made a great soup.', exru: 'Шеф-повар сварил отличный суп.' },
  { w: 'conductor', ru: 'дирижёр / кондуктор', note: 'дирижёр, кондуктор, проводник', emoji: '🚋', ex: 'The conductor checked our tickets.', exru: 'Кондуктор проверил наши билеты.' },
  { w: 'intelligence', ru: 'интеллект; разведка', note: 'не «интеллигенция», а интеллект; разведка', emoji: '🧠', ex: 'Artificial intelligence is growing fast.', exru: 'Искусственный интеллект быстро развивается.' },
  { w: 'journal', ru: 'научный журнал, дневник', note: 'не «журнал вообще», а научный журнал, дневник', emoji: '📔', ex: 'The study was published in a journal.', exru: 'Исследование опубликовали в научном журнале.' },
  { w: 'mayor', ru: 'мэр', note: 'не «майор», а мэр', emoji: '🏛', ex: 'The mayor opened the new park.', exru: 'Мэр открыл новый парк.' },
  { w: 'patron', ru: 'покровитель, постоянный клиент', note: 'не «патрон», а покровитель, постоянный клиент', emoji: '🤝', ex: 'He is a patron of the arts.', exru: 'Он покровитель искусства.' },
  { w: 'physician', ru: 'врач', note: 'не «физик», а врач', emoji: '🩺', ex: 'You should see a physician.', exru: 'Тебе стоит обратиться к врачу.' },
  { w: 'prospect', ru: 'перспектива, вид', note: 'не «проспект», а перспектива, вид', emoji: '🔭', ex: 'Job prospects look good.', exru: 'Перспективы трудоустройства выглядят хорошо.' },
  { w: 'replica', ru: 'точная копия', note: 'не «реплика», а точная копия', emoji: '🗿', ex: 'This is a replica of the statue.', exru: 'Это точная копия статуи.' },
  { w: 'spectacles', ru: 'очки', note: 'не «спектакли», а очки', emoji: '👓', ex: 'He took off his spectacles.', exru: 'Он снял очки.' },
  { w: 'sympathy', ru: 'сочувствие', note: 'не «симпатия», а сочувствие', emoji: '💐', ex: 'We offer our deepest sympathy.', exru: 'Мы выражаем глубокое сочувствие.' },
  { w: 'technique', ru: 'методика', note: 'не «техника» как устройство, а методика', emoji: '🛠', ex: 'This technique helps you relax.', exru: 'Эта методика помогает расслабиться.' },
  { w: 'wagon', ru: 'товарный вагон, тележка', note: 'не «вагон» (поезда), но товарный вагон, тележка', emoji: '🛒', ex: 'He pushed the shopping wagon.', exru: 'Он толкал тележку для покупок.' },
  { w: 'cabinet', ru: 'шкаф; кабинет министров', note: 'не «кабинет» президента, но шкаф; кабинет министров', emoji: '🗄', ex: 'The cups are in the cabinet.', exru: 'Чашки в шкафу.' },
  { w: 'clay', ru: 'глина', note: 'не «клей», а глина', emoji: '🏺', ex: 'The children played with clay.', exru: 'Дети играли с глиной.' },
  { w: 'family', ru: 'семья', note: 'не «фамилия», а семья', emoji: '👨\u200d👩\u200d👧', ex: 'My family is big.', exru: 'Моя семья большая.' },
  { w: 'decade', ru: 'десятилетие', note: 'не «декада» (10 дней), а десятилетие', emoji: '📆', ex: 'Prices rose over the last decade.', exru: 'Цены выросли за последнее десятилетие.' }
];

// 🧠 Лайфхаки: короткие правила-подсказки с примером
const LIFEHACKS = [
  { id: 'b1', emoji: '🔊', tone: 'c-mint', tag: 'произношение', title: 'Как звучит -ed', text: 'После глухих — «т» (worked → уоркт), после звонких — «д» (played → плейд), а после t/d — «ид» (wanted → уонтид).', ex: 'worked, played, wanted' },
  { id: 'b2', emoji: '💬', tone: 'c-blue', tag: 'произношение', title: 'Как звучит -s', text: 'После глухих — «с» (works), после звонких — «з» (plays), а после s/x/ch/sh — «из» (watches).', ex: 'works, plays, watches' },
  { id: 'b3', emoji: '🎨', tone: 'c-peach', tag: 'грамматика', title: 'Порядок прилагательных', text: 'Мнение → размер → возраст → цвет → происхождение → материал: a lovely big old brown wooden table.', ex: 'a nice small new white dress' },
  { id: 'b4', emoji: '🔨', tone: 'c-yellow', tag: 'грамматика', title: 'make или do', text: 'make — когда создаёшь результат (make a cake, make a decision); do — про процесс и рутину (do homework, do the dishes).', ex: 'make a mistake · do your best' },
  { id: 'b5', emoji: '🗣', tone: 'c-lav', tag: 'грамматика', title: 'say или tell', text: 'tell всегда требует адресата: tell me; say идёт с тем, что сказано: say hello. Исключения — tell the truth, say nothing.', ex: 'Tell me the truth. · Say hello to her.' },
  { id: 'b6', emoji: '⏱', tone: 'c-blue', tag: 'грамматика', title: 'since или for', text: 'since + точка старта (since 2020, since Monday); for + отрезок (for two years, for ten minutes).', ex: 'I have lived here for five years / since 2019.' },
  { id: 'b7', emoji: '📅', tone: 'c-mint', tag: 'грамматика', title: 'at · on · in по времени', text: 'at — час (at 7), on — день и дата (on Monday), in — месяц и год (in July, in 2020).', ex: 'at 8 · on Friday · in spring' },
  { id: 'b8', emoji: '🔁', tone: 'c-peach', tag: 'грамматика', title: 'used to и be used to', text: 'used to do — раньше делал (а теперь нет); be used to doing — привык сейчас.', ex: 'I used to smoke. · I am used to waking up early.' },
  { id: 'b9', emoji: '❓', tone: 'c-lav', tag: 'грамматика', title: 'Где живёт -s в вопросе', text: 'В вопросе Present Simple -s переезжает в does: She lives → Does she live?', ex: 'Does she live here?' },
  { id: 'b10', emoji: '🚫', tone: 'c-blue', tag: 'грамматика', title: 'Куда ставить not', text: 'not идёт к вспомогательному: I do not like, а не I like not. С be — сразу после: I am not tired.', ex: "I don't like it. · I am not ready." },
  { id: 'b11', emoji: '🅰️', tone: 'c-yellow', tag: 'грамматика', title: 'a/an или the', text: 'a/an — первое упоминание и профессии (I am a driver); the — уже известный конкретный предмет (the driver we met).', ex: 'There is a cat. The cat is sleeping.' },
  { id: 'b12', emoji: '🐱', tone: 'c-mint', tag: 'грамматика', title: 'Категория без «the»', text: 'О категории вообще артикль не нужен: I like cats, Life is short.', ex: 'I like coffee. · Books are useful.' },
  { id: 'b13', emoji: '📦', tone: 'c-peach', tag: 'грамматика', title: 'some и any', text: 'some — утверждение и вежливая просьба (Can I have some water?); any — вопрос и отрицание (Do you have any time?).', ex: 'some money · any questions?' },
  { id: 'b14', emoji: '🔢', tone: 'c-blue', tag: 'грамматика', title: 'much и many', text: 'many — для считаемых (many books), much — для несчитаемых (much water); a lot of — везде и всегда безопасно.', ex: 'many friends · much time' },
  { id: 'b15', emoji: '🥄', tone: 'c-lav', tag: 'грамматика', title: 'few и a few', text: 'a few / a little — «немного, но есть»; few / little — «мало, почти нет».', ex: 'a few minutes · few chances' },
  { id: 'b16', emoji: '🕰', tone: 'c-yellow', tag: 'грамматика', title: 'Маркеры Present Perfect', text: 'just, already, yet, ever, never, since, for → have/has + V3. Видишь их — почти наверняка Perfect.', ex: 'I have just finished.' },
  { id: 'b17', emoji: '📆', tone: 'c-mint', tag: 'грамматика', title: 'Маркеры Past Simple', text: 'yesterday, ago, last week, in 2010 → вторая форма глагола, без have.', ex: 'I saw him yesterday.' },
  { id: 'b18', emoji: '🎯', tone: 'c-peach', tag: 'грамматика', title: 'will или going to', text: 'will — решение сейчас и обещание; going to — заранее запланированное и предсказание по факту.', ex: 'I will help you. · I am going to move.' },
  { id: 's1', emoji: '🧩', tone: 'c-blue', tag: 'слова', title: 'Учи слово блоками', text: 'Не «take», а take a shower, take a break, take part — так слово живёт в контексте и вспоминается быстрее.', ex: 'take a shower · take a break' },
  { id: 's2', emoji: '🗂', tone: 'c-lav', tag: 'слова', title: 'Один корень — пятёрка слов', text: 'Выучил care — забери с собой careful, careless, caring, carefully: одно усилие, пять слов.', ex: 'care → careful → carefully' },
  { id: 's3', emoji: '✍️', tone: 'c-yellow', tag: 'слова', title: 'Правило трёх предложений', text: 'Новое слово → предложение о себе → вслух. Своя история запоминается в разы лучше чужого примера.', ex: 'I booked a table for two.' },
  { id: 's4', emoji: '🇷🇺', tone: 'c-peach', tag: 'слова', title: 'Не переводи слово в слово', text: 'Ищи английскую конструкцию, а не русскую кальку: «мне холодно» → I am cold, а не «to me is cold».', ex: 'I am cold. · It is raining.' },
  { id: 'p1', emoji: '🔂', tone: 'c-mint', tag: 'память', title: 'Интервальное повторение', text: 'Повторяй через 1 → 3 → 7 → 16 → 35 дней. Это уже делает вкладка «🔥 Сегодня» — не пропускай её.', ex: 'боксы 0д · 1д · 3д · 7д · 16д · 35д' },
  { id: 'p2', emoji: '🎧', tone: 'c-blue', tag: 'память', title: 'Тень за диктором', text: 'Повторяй вслух за озвучкой с той же интонацией (shadowing). Две минуты в день заметнее, чем час чтения.', ex: 'слушай → повторяй в унисон' },
  { id: 'p3', emoji: '🐢', tone: 'c-lav', tag: 'память', title: 'Сначала медленно', text: 'Слушай на медленной скорости 🐢, пока не поймал ритм, — потом включай обычную. Понимание растёт от повторения, а не от скорости.', ex: '🐢 → 🔊' },
  { id: 'p4', emoji: '📝', tone: 'c-peach', tag: 'память', title: 'Тренируй только ошибки', text: 'Не повторяй всё подряд: «🎯 Мои слабые места» собирает именно твои ошибки, а повторение по SRS — только то, что пора вспомнить.', ex: 'Слабые места · Повторить N' },
  { id: 'p5', emoji: '🗣', tone: 'c-yellow', tag: 'память', title: 'Сначала скажи, потом проверь', text: 'Сначала произнеси фразу сам, только потом слушай эталон: иначе мозг узнаёт, а не вспоминает.', ex: 'скажи → проверь' }
];

/* ═══════════════════════════════════════════════════════════════
   🔗 СВЯЗКИ ДЛЯ ПИСЬМА И РЕЧИ — 8 функций, 30 связок
   Одно и то же «и», «но», «поэтому» по-английски звучит по-разному:
   для письма формально (moreover, therefore, whereas), для речи просто
   (also, so, but). Внутри каждой группы — когда какую брать.
   ═══════════════════════════════════════════════════════════════ */
const LINKERS = [
  { fn: 'Добавить мысль', emoji: '➕', tone: 'c-mint', items: [
    { en: 'in addition', ru: 'кроме того', note: 'ставится в начале предложения, после него — запятая', ex: 'In addition, the app works offline.', exru: 'Кроме того, приложение работает офлайн.' },
    { en: 'moreover', ru: 'более того', note: 'сильнее, чем in addition — для важного аргумента', ex: 'Moreover, it is completely free.', exru: 'Более того, оно полностью бесплатное.' },
    { en: 'what is more', ru: 'и что важнее', note: 'разговорнее, хорошо для устной части', ex: 'What is more, you can study on the bus.', exru: 'И что важнее, можно учиться в автобусе.' },
    { en: 'also', ru: 'также', note: 'внутри предложения, не в начале', ex: 'It is also available on the phone.', exru: 'Оно также доступно на телефоне.' }
  ] },
  { fn: 'Контраст', emoji: '↔️', tone: 'c-peach', items: [
    { en: 'however', ru: 'однако', note: 'в начале предложения или после точки с запятой', ex: 'However, the price is quite high.', exru: 'Однако цена довольно высокая.' },
    { en: 'on the other hand', ru: 'с другой стороны', note: 'когда сравниваешь два варианта', ex: 'On the other hand, it saves a lot of time.', exru: 'С другой стороны, это экономит много времени.' },
    { en: 'although', ru: 'хотя', note: 'перед целым предложением: although it was late', ex: 'Although it was late, she kept working.', exru: 'Хотя было поздно, она продолжала работать.' },
    { en: 'whereas', ru: 'тогда как', note: 'сравнение двух фактов в одном предложении', ex: 'I like tea, whereas my brother prefers coffee.', exru: 'Я люблю чай, тогда как мой брат предпочитает кофе.' },
    { en: 'in spite of', ru: 'несмотря на', note: 'перед существительным: in spite of the rain', ex: 'In spite of the rain, we went out.', exru: 'Несмотря на дождь, мы вышли.' }
  ] },
  { fn: 'Причина', emoji: '🎯', tone: 'c-blue', items: [
    { en: 'because', ru: 'потому что', note: 'самое обычное, между частями предложения', ex: 'I stayed at home because I was ill.', exru: 'Я остался дома, потому что заболел.' },
    { en: 'since', ru: 'поскольку', note: 'причина уже известна читателю', ex: 'Since you are here, let us start.', exru: 'Поскольку ты здесь, давай начнём.' },
    { en: 'due to', ru: 'из-за', note: 'перед существительным: due to bad weather', ex: 'The flight was cancelled due to bad weather.', exru: 'Рейс отменили из-за плохой погоды.' },
    { en: 'that is why', ru: 'поэтому', note: 'следствие сразу после причины', ex: 'That is why I always check my work.', exru: 'Поэтому я всегда проверяю свою работу.' }
  ] },
  { fn: 'Следствие', emoji: '➡️', tone: 'c-yellow', items: [
    { en: 'therefore', ru: 'следовательно', note: 'формально, для письма и экзаменов', ex: 'Therefore, we need a new plan.', exru: 'Следовательно, нам нужен новый план.' },
    { en: 'as a result', ru: 'в результате', note: 'история: что случилось в итоге', ex: 'As a result, sales grew by ten per cent.', exru: 'В результате продажи выросли на десять процентов.' },
    { en: 'so', ru: 'так что', note: 'разговорный вариант, между частями', ex: 'It was raining, so we stayed inside.', exru: 'Шёл дождь, так что мы остались внутри.' },
    { en: 'consequently', ru: 'вследствие этого', note: 'очень формально, для эссе', ex: 'Consequently, the project was delayed.', exru: 'Вследствие этого проект задержали.' }
  ] },
  { fn: 'Пример', emoji: '🧾', tone: 'c-lav', items: [
    { en: 'for example', ru: 'например', note: 'начало предложения или после запятой', ex: 'For example, take the verb «get».', exru: 'Например, возьми глагол «get».' },
    { en: 'for instance', ru: 'к примеру', note: 'то же, но чуть формальнее', ex: 'For instance, English is spoken everywhere.', exru: 'К примеру, на английском говорят везде.' },
    { en: 'such as', ru: 'такие как', note: 'перед перечислением, не перед целым предложением', ex: 'I read authors such as Orwell and Hemingway.', exru: 'Я читаю таких авторов, как Оруэлл.' }
  ] },
  { fn: 'Порядок', emoji: '1️⃣', tone: 'c-mint', items: [
    { en: 'first of all', ru: 'прежде всего', note: 'первый пункт списка', ex: 'First of all, let us check the facts.', exru: 'Прежде всего, давай проверим факты.' },
    { en: 'then', ru: 'затем', note: 'следующий шаг', ex: 'Then we can discuss the price.', exru: 'Затем мы можем обсудить цену.' },
    { en: 'after that', ru: 'после этого', note: 'то же, но подчёркивает последовательность', ex: 'After that, we went home.', exru: 'После этого мы пошли домой.' },
    { en: 'finally', ru: 'наконец', note: 'последний пункт', ex: 'Finally, I would like to thank you.', exru: 'Наконец, я хотел бы поблагодарить вас.' }
  ] },
  { fn: 'Вывод', emoji: '🏁', tone: 'c-peach', items: [
    { en: 'in conclusion', ru: 'в заключение', note: 'начало последнего абзаца эссе', ex: 'In conclusion, the plan works well.', exru: 'В заключение, план хорошо работает.' },
    { en: 'to sum up', ru: 'подводя итог', note: 'короткое резюме сказанного', ex: 'To sum up, we need more time.', exru: 'Подводя итог, нам нужно больше времени.' },
    { en: 'all in all', ru: 'в целом', note: 'разговорно и мягко', ex: 'All in all, it was a good day.', exru: 'В целом это был хороший день.' }
  ] },
  { fn: 'Мнение', emoji: '💬', tone: 'c-blue', items: [
    { en: 'in my opinion', ru: 'по-моему', note: 'не «по моему мнению» — так не говорят', ex: 'In my opinion, this book is better.', exru: 'По-моему, эта книга лучше.' },
    { en: 'personally', ru: 'лично я', note: 'подчёркивает именно твою позицию', ex: 'Personally, I prefer the short version.', exru: 'Лично я предпочитаю короткую версию.' },
    { en: 'as far as I know', ru: 'насколько я знаю', note: 'когда не уверен на сто процентов', ex: 'As far as I know, the shop is closed.', exru: 'Насколько я знаю, магазин закрыт.' }
  ] }
];

/* ═══════════════════════════════════════════════════════════════
   🇷🇺 РУССКИЕ ЛОВУШКИ — 30 фраз, которые мы говорим «по-русски»
   wrong → right, с объяснением почему. Это не «мелочи»: именно
   эти конструкции слышны сразу.
   ═══════════════════════════════════════════════════════════════ */
const RU_TRAPS = [
  { emoji: '😀', wrong: 'I very like it', right: 'I really like it', ru: 'Мне это очень нравится', why: '«very» не ставится перед глаголом — только перед прилагательным или наречием' },
  { emoji: '🎂', wrong: 'I have 20 years', right: 'I am 20 years old', ru: 'Мне 20 лет', why: 'возраст — через «be», а не «have»' },
  { emoji: '✅', wrong: 'I am agree with you', right: 'I agree with you', ru: 'Я согласен с тобой', why: 'agree — глагол, ему не нужен am/is/are' },
  { emoji: '✍️', wrong: 'He said me the truth', right: 'He told me the truth', ru: 'Он сказал мне правду', why: 'say — без адресата, tell — с адресатом: tell me' },
  { emoji: '🎵', wrong: 'I listen music every day', right: 'I listen to music every day', ru: 'Я слушаю музыку каждый день', why: 'listen требует «to» перед объектом' },
  { emoji: '🙏', wrong: 'Please explain me the rule', right: 'Please explain the rule to me', ru: 'Объясни мне правило, пожалуйста', why: 'explain — без «me» сразу после себя: explain to me' },
  { emoji: '🧥', wrong: 'It depends of the weather', right: 'It depends on the weather', ru: 'Это зависит от погоды', why: 'depend + on (не of)' },
  { emoji: '💍', wrong: 'She is married with a doctor', right: 'She is married to a doctor', ru: 'Она замужем за врачом', why: 'married to, не with' },
  { emoji: '😨', wrong: 'I am afraid from dogs', right: 'I am afraid of dogs', ru: 'Я боюсь собак', why: 'afraid + of' },
  { emoji: '📅', wrong: 'I will meet you in the weekend', right: 'I will meet you at the weekend', ru: 'Я встречусь с тобой на выходных', why: 'at the weekend (BrE) / on the weekend (AmE)' },
  { emoji: '❌', wrong: 'I did not went there', right: 'I did not go there', ru: 'Я туда не ходил', why: 'после did — только начальная форма' },
  { emoji: '💡', wrong: 'I am interesting in art', right: 'I am interested in art', ru: 'Мне интересно искусство', why: 'interested = мне интересно, interesting = интересный' },
  { emoji: '😴', wrong: 'The film was boring for me', right: 'The film was boring', ru: 'Мне было скучно на фильме', why: 'I was bored, the film was boring — не путай' },
  { emoji: '🤔', wrong: 'How do you think?', right: 'What do you think?', ru: 'Как ты думаешь?', why: 'по-английски спрашивают «what do you think»' },
  { emoji: '🍽️', wrong: 'On the picture I see a cat', right: 'In the picture I see a cat', ru: 'На картинке я вижу кота', why: 'in the picture, не on' },
  { emoji: '📚', wrong: 'Can you give me an advice?', right: 'Can you give me some advice?', ru: 'Можешь дать мне совет?', why: 'advice неисчисляемое: нет «an advice» и «advices»' },
  { emoji: '📨', wrong: 'I got many informations', right: 'I got a lot of information', ru: 'Я получил много информации', why: 'information не имеет множественного числа' },
  { emoji: '🏠', wrong: 'We bought new furnitures', right: 'We bought new furniture', ru: 'Мы купили новую мебель', why: 'furniture — неисчисляемое' },
  { emoji: '🎯', wrong: 'This is the most easiest task', right: 'This is the easiest task', ru: 'Это самая лёгкая задача', why: 'нельзя «most» и «-est» вместе' },
  { emoji: '⭐', wrong: 'This one is more better', right: 'This one is better', ru: 'Эта лучше', why: 'better уже сравнительная степень' },
  { emoji: '⏳', wrong: 'I am living here since 2020', right: 'I have been living here since 2020', ru: 'Я живу здесь с 2020 года', why: 'since требует Perfect' },
  { emoji: '📆', wrong: 'Yesterday I have seen him', right: 'Yesterday I saw him', ru: 'Вчера я видел его', why: 'с yesterday — Past Simple, не Perfect' },
  { emoji: '🌧️', wrong: 'If it will rain, we will stay', right: 'If it rains, we will stay', ru: 'Если пойдёт дождь, мы останемся', why: 'после if будущее не ставится' },
  { emoji: '✉️', wrong: 'I look forward to see you', right: 'I look forward to seeing you', ru: 'Жду встречи с тобой', why: 'look forward to + -ing' },
  { emoji: '🚫', wrong: 'Despite of the rain we walked', right: 'Despite the rain we walked', ru: 'Несмотря на дождь, мы гуляли', why: 'despite без of, in spite of с of' },
  { emoji: '🧑\u200d💼', wrong: "He don't know the answer", right: "He doesn't know the answer", ru: 'Он не знает ответа', why: "he/she/it → doesn't" },
  { emoji: '🗣️', wrong: "I didn't said anything", right: "I didn't say anything", ru: 'Я ничего не сказал', why: "после didn't — начальная форма" },
  { emoji: '🕐', wrong: 'I am living in Brussels from 2019', right: 'I have lived in Brussels since 2019', ru: 'Я живу в Брюсселе с 2019 года', why: 'from — для периода в прошлом, since — до сейчас' },
  { emoji: '🎓', wrong: 'I passed my exam on the university', right: 'I passed my exam at university', ru: 'Я сдал экзамен в университете', why: 'at university / at the university' },
  { emoji: '📞', wrong: 'Call to me tomorrow', right: 'Call me tomorrow', ru: 'Позвони мне завтра', why: 'call — без «to» перед человеком' }
];

/* ═══════════════════════════════════════════════════════════════
   🧲 ПРЕДЛОГ ПОСЛЕ ПРИЛАГАТЕЛЬНОГО — 10 предлогов, 50 прилагательных
   «afraid of», «good at», «interested in»: по-русски предлог один,
   по-английски — свой у каждого слова. Учим парами, с примером.
   ═══════════════════════════════════════════════════════════════ */
const ADJ_PREP = [
  { prep: 'about', emoji: '💭', tone: 'c-lav', ru: 'о чём', items: [
    { adj: 'worried about', ru: 'обеспокоенный чем-то', ex: 'I am worried about the exam.', exru: 'Я волнуюсь из-за экзамена.' },
    { adj: 'excited about', ru: 'в восторге от', ex: 'She is excited about the trip.', exru: 'Она в восторге от поездки.' },
    { adj: 'sure about', ru: 'уверенный в', ex: 'Are you sure about that?', exru: 'Ты в этом уверен?' },
    { adj: 'sorry about', ru: 'сожалеющий о', ex: 'I am sorry about the noise.', exru: 'Извините за шум.' },
    { adj: 'curious about', ru: 'любопытный насчёт', ex: 'He is curious about space.', exru: 'Ему любопытен космос.' },
    { adj: 'confused about', ru: 'сбитый с толку насчёт', ex: 'I am confused about the rules.', exru: 'Я запутался в правилах.' }
  ] },
  { prep: 'at', emoji: '🎯', tone: 'c-blue', ru: 'в чём', items: [
    { adj: 'good at', ru: 'хороший в', ex: 'She is good at maths.', exru: 'Она хорошо разбирается в математике.' },
    { adj: 'bad at', ru: 'плохой в', ex: 'I am bad at remembering names.', exru: 'Я плохо запоминаю имена.' },
    { adj: 'surprised at', ru: 'удивлённый чему-то', ex: 'We were surprised at the price.', exru: 'Мы удивились цене.' },
    { adj: 'disappointed at', ru: 'разочарованный в', ex: 'He was disappointed at the result.', exru: 'Он был разочарован результатом.' },
    { adj: 'shocked at', ru: 'шокированный чем-то', ex: 'I was shocked at the news.', exru: 'Я был шокирован новостью.' },
    { adj: 'brilliant at', ru: 'блестящий в', ex: 'She is brilliant at drawing.', exru: 'Она блестяще рисует.' }
  ] },
  { prep: 'by', emoji: '😮', tone: 'c-peach', ru: 'чем-то', items: [
    { adj: 'surprised by', ru: 'удивлённый чем-то', ex: 'I was surprised by his answer.', exru: 'Я удивился его ответу.' },
    { adj: 'impressed by', ru: 'впечатлённый чем-то', ex: 'We were impressed by the view.', exru: 'Мы были впечатлены видом.' },
    { adj: 'shocked by', ru: 'шокированный чем-то', ex: 'They were shocked by the film.', exru: 'Они были шокированы фильмом.' },
    { adj: 'fascinated by', ru: 'очарованный чем-то', ex: 'He is fascinated by history.', exru: 'Он очарован историей.' }
  ] },
  { prep: 'for', emoji: '⏰', tone: 'c-yellow', ru: 'для, за', items: [
    { adj: 'famous for', ru: 'известный чем-то', ex: 'Paris is famous for its museums.', exru: 'Париж известен своими музеями.' },
    { adj: 'responsible for', ru: 'ответственный за', ex: 'I am responsible for the budget.', exru: 'Я отвечаю за бюджет.' },
    { adj: 'ready for', ru: 'готовый к', ex: 'Are you ready for the test?', exru: 'Ты готов к тесту?' },
    { adj: 'late for', ru: 'опоздавший на', ex: 'Sorry, I am late for the meeting.', exru: 'Извините, я опоздал на встречу.' },
    { adj: 'good for', ru: 'полезный для', ex: 'Vegetables are good for you.', exru: 'Овощи полезны для тебя.' },
    { adj: 'sorry for', ru: 'виноватый за', ex: 'Sorry for being late.', exru: 'Извини за опоздание.' }
  ] },
  { prep: 'from', emoji: '🚧', tone: 'c-mint', ru: 'от, из', items: [
    { adj: 'different from', ru: 'отличающийся от', ex: 'This version is different from the old one.', exru: 'Эта версия отличается от старой.' },
    { adj: 'far from', ru: 'далёкий от', ex: 'The hotel is far from the centre.', exru: 'Отель далеко от центра.' },
    { adj: 'safe from', ru: 'защищённый от', ex: 'The village is safe from floods.', exru: 'Деревня защищена от наводнений.' },
    { adj: 'tired from', ru: 'уставший от', ex: 'I am tired from work.', exru: 'Я устал от работы.' }
  ] },
  { prep: 'in', emoji: '💡', tone: 'c-blue', ru: 'в чём', items: [
    { adj: 'interested in', ru: 'интересующийся', ex: 'I am interested in design.', exru: 'Мне интересен дизайн.' },
    { adj: 'involved in', ru: 'вовлечённый в', ex: 'He is involved in a new project.', exru: 'Он участвует в новом проекте.' },
    { adj: 'successful in', ru: 'успешный в', ex: 'She is successful in her job.', exru: 'Она успешна в работе.' },
    { adj: 'weak in', ru: 'слабый в', ex: 'I am weak in grammar.', exru: 'Я слаб в грамматике.' },
    { adj: 'experienced in', ru: 'опытный в', ex: 'He is experienced in sales.', exru: 'Он опытен в продажах.' }
  ] },
  { prep: 'of', emoji: '😨', tone: 'c-peach', ru: 'чего', items: [
    { adj: 'afraid of', ru: 'боящийся чего-то', ex: 'I am afraid of heights.', exru: 'Я боюсь высоты.' },
    { adj: 'proud of', ru: 'гордящийся', ex: 'We are proud of you.', exru: 'Мы гордимся тобой.' },
    { adj: 'full of', ru: 'полный чего-то', ex: 'The room was full of people.', exru: 'Комната была полна людей.' },
    { adj: 'tired of', ru: 'уставший от', ex: 'I am tired of waiting.', exru: 'Я устал ждать.' },
    { adj: 'capable of', ru: 'способный на', ex: 'She is capable of better work.', exru: 'Она способна на лучшую работу.' },
    { adj: 'fond of', ru: 'любящий что-то', ex: 'He is fond of jazz.', exru: 'Он любит джаз.' },
    { adj: 'jealous of', ru: 'завидующий', ex: 'He is jealous of her success.', exru: 'Он завидует её успеху.' },
    { adj: 'sure of', ru: 'уверенный в', ex: 'Are you sure of it?', exru: 'Ты в этом уверен?' }
  ] },
  { prep: 'on', emoji: '⚓', tone: 'c-mint', ru: 'на, по', items: [
    { adj: 'keen on', ru: 'увлечённый чем-то', ex: 'She is keen on photography.', exru: 'Она увлекается фотографией.' },
    { adj: 'based on', ru: 'основанный на', ex: 'The film is based on a book.', exru: 'Фильм основан на книге.' },
    { adj: 'focused on', ru: 'сосредоточенный на', ex: 'Stay focused on your goal.', exru: 'Держи фокус на цели.' },
    { adj: 'hard on', ru: 'строгий к', ex: 'Do not be hard on yourself.', exru: 'Не будь к себе строг.' }
  ] },
  { prep: 'to', emoji: '💍', tone: 'c-lav', ru: 'к, кому', items: [
    { adj: 'married to', ru: 'женатый на / замужем за', ex: 'She is married to a doctor.', exru: 'Она замужем за врачом.' },
    { adj: 'similar to', ru: 'похожий на', ex: 'This word is similar to that one.', exru: 'Это слово похоже на то.' },
    { adj: 'kind to', ru: 'добрый к', ex: 'Be kind to animals.', exru: 'Будь добр к животным.' },
    { adj: 'polite to', ru: 'вежливый с', ex: 'He is polite to everyone.', exru: 'Он вежлив со всеми.' },
    { adj: 'addicted to', ru: 'зависимый от', ex: 'He is addicted to his phone.', exru: 'Он зависим от телефона.' },
    { adj: 'allergic to', ru: 'с аллергией на', ex: 'I am allergic to nuts.', exru: 'У меня аллергия на орехи.' },
    { adj: 'grateful to', ru: 'благодарный кому-то', ex: 'I am grateful to my teacher.', exru: 'Я благодарен своему учителю.' }
  ] },
  { prep: 'with', emoji: '🤝', tone: 'c-yellow', ru: 'с, чем', items: [
    { adj: 'happy with', ru: 'довольный чем-то', ex: 'I am happy with the result.', exru: 'Я доволен результатом.' },
    { adj: 'angry with', ru: 'злой на кого-то', ex: 'She is angry with her brother.', exru: 'Она злится на брата.' },
    { adj: 'satisfied with', ru: 'удовлетворённый', ex: 'We are satisfied with the service.', exru: 'Мы довольны обслуживанием.' },
    { adj: 'busy with', ru: 'занятый чем-то', ex: 'He is busy with work.', exru: 'Он занят работой.' },
    { adj: 'familiar with', ru: 'знакомый с', ex: 'Are you familiar with the rules?', exru: 'Ты знаком с правилами?' },
    { adj: 'disappointed with', ru: 'разочарованный в', ex: 'I am disappointed with the film.', exru: 'Я разочарован фильмом.' }
  ] }
];
