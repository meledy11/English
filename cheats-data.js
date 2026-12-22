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
    ]
  },
  {
    base: 'glad', emoji: '😊', tone: 'c-mint', ru: 'рад, довольный',
    forms: [
      { word: 'gladly', affix: '-ly', ru: 'охотно, с радостью', emoji: '🙌' },
      { word: 'gladness', affix: '-ness', ru: 'радость', emoji: '🎉' },
      { word: 'gladden', affix: '-en', ru: 'радовать', emoji: '🌞' },
      { word: 'glad tidings', affix: 'phrase', ru: 'радостная весть', emoji: '📨' }
    ]
  }
];

/* ── 4. Синонимы ─────────────────────────────────────────────────── */
const SYNONYM_SETS = [
  { base: 'happy', emoji: '😄', tone: 'c-mint', ru: 'счастливый',
    items: [{ w: 'glad', ru: 'рад' }, { w: 'joyful', ru: 'радостный' }, { w: 'cheerful', ru: 'бодрый' }, { w: 'pleased', ru: 'довольный' }] },
  { base: 'beautiful', emoji: '💗', tone: 'c-pink', ru: 'красивый',
    items: [{ w: 'pretty', ru: 'милый' }, { w: 'lovely', ru: 'прелестный' }, { w: 'attractive', ru: 'привлекательный' }, { w: 'cute', ru: 'симпатичный' }] },
  { base: 'good', emoji: '👍', tone: 'c-blue', ru: 'хороший',
    items: [{ w: 'great', ru: 'отличный' }, { w: 'nice', ru: 'славный' }, { w: 'excellent', ru: 'превосходный' }, { w: 'amazing', ru: 'потрясающий' }] },
  { base: 'big', emoji: '🐘', tone: 'c-yellow', ru: 'большой',
    items: [{ w: 'large', ru: 'крупный' }, { w: 'huge', ru: 'огромный' }, { w: 'enormous', ru: 'громадный' }, { w: 'giant', ru: 'гигантский' }] },
  { base: 'angry', emoji: '😠', tone: 'c-peach', ru: 'злой',
    items: [{ w: 'furious', ru: 'взбешённый' }, { w: 'mad', ru: 'разъярённый' }, { w: 'annoyed', ru: 'раздражённый' }, { w: 'cross', ru: 'сердитый' }] },
  { base: 'tired', emoji: '🥱', tone: 'c-lav', ru: 'усталый',
    items: [{ w: 'exhausted', ru: 'измотанный' }, { w: 'sleepy', ru: 'сонный' }, { w: 'worn out', ru: 'вымотанный' }, { w: 'drained', ru: 'обессиленный' }] }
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
