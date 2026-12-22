// Постерные карточки в стиле плакатов: слово — перевод — короткий пример.
// Транскрипция подставляется автоматически через ipa.js (window.IPA), если есть.
const POSTER_CARDS = [
  { id:'put', emoji:'🍳', group:'Фразовые глаголы', title_en:'PUT phrasal verbs', title_ru:'Глагол PUT в сочетаниях', grad:'linear-gradient(135deg,#ff9a56,#ff6a6a)', items:[
    { w:'put up with', ru:'терпеть, мириться с', ex:"I can't put up with this noise.", exru:'Я не могу терпеть этот шум.' },
    { w:'put on', ru:'надевать; включать', ex:'Put on your coat.', exru:'Надень пальто.' },
    { w:'put off', ru:'откладывать; отталкивать', ex:"Don't put off your homework.", exru:'Не откладывай домашнюю работу.' },
    { w:'put away', ru:'убирать на место', ex:'Put your toys away.', exru:'Убери свои игрушки.' },
    { w:'put down', ru:'класть вниз; записывать', ex:'Put the book down, please.', exru:'Положи книгу, пожалуйста.' },
    { w:'put out', ru:'тушить; выставлять', ex:'Put out the fire!', exru:'Туши огонь!' },
    { w:'put together', ru:'собирать, соединять', ex:"Let's put the puzzle together.", exru:'Давай соберём пазл.' },
    { w:'put through', ru:'соединять по телефону', ex:'Please put me through to Anna.', exru:'Соедините меня, пожалуйста, с Анной.' },
    { w:'put up', ru:'поднимать; устанавливать; селить', ex:'They put up a tent.', exru:'Они поставили палатку.' },
    { w:'put in', ru:'вкладывать; подавать заявку', ex:'Put the letter in the box.', exru:'Положи письмо в ящик.' }
  ]},
  { id:'freq', emoji:'📊', group:'Наречия', title_en:'Frequency Adverbs', title_ru:'Наречия частоты — как часто?', grad:'linear-gradient(135deg,#4facfe,#00f2fe)', items:[
    { w:'always · 100%', ru:'всегда', ex:'I always drink tea in the morning.', exru:'Я всегда пью чай утром.' },
    { w:'usually · 90%', ru:'обычно', ex:'She usually walks to school.', exru:'Она обычно ходит в школу пешком.' },
    { w:'often · 70%', ru:'часто', ex:'We often play football.', exru:'Мы часто играем в футбол.' },
    { w:'sometimes · 50%', ru:'иногда', ex:'He sometimes reads at night.', exru:'Он иногда читает ночью.' },
    { w:'rarely · 10%', ru:'редко', ex:'They rarely eat pizza.', exru:'Они редко едят пиццу.' },
    { w:'never · 0%', ru:'никогда', ex:'I never smoke.', exru:'Я никогда не курю.' }
  ]},
  { id:'direction', emoji:'🧭', group:'Направления', title_en:'Direction Words', title_ru:'Слова направления', grad:'linear-gradient(135deg,#43e97b,#38f9d7)', items:[
    { w:'go straight ahead', ru:'идти прямо вперёд', ex:'Go straight ahead to the end of the street.', exru:'Иди прямо до конца улицы.' },
    { w:'turn left', ru:'повернуть налево', ex:'Turn left at the corner.', exru:'Поверни налево у угла.' },
    { w:'turn right', ru:'повернуть направо', ex:'Turn right after the shop.', exru:'Поверни направо после магазина.' },
    { w:'go past', ru:'пройти мимо', ex:'Go past the bank.', exru:'Пройди мимо банка.' },
    { w:'next to', ru:'рядом с', ex:'The cafe is next to the park.', exru:'Кафе рядом с парком.' },
    { w:'opposite (across from)', ru:'напротив', ex:'The hotel is opposite the station.', exru:'Отель напротив станции.' },
    { w:'behind', ru:'позади', ex:'The garden is behind the house.', exru:'Сад позади дома.' },
    { w:'in front of', ru:'перед', ex:'Wait in front of the door.', exru:'Подожди перед дверью.' },
    { w:'between', ru:'между', ex:'Sit between Anna and Tom.', exru:'Сядь между Анной и Томом.' },
    { w:'at the end of the street', ru:'в конце улицы', ex:'Our house is at the end of the street.', exru:'Наш дом в конце улицы.' }
  ]},
  { id:'inonatat', emoji:'🎾', group:'Предлоги', title_en:'IN · ON · AT', title_ru:'Предлоги IN, ON, AT', grad:'linear-gradient(135deg,#f6d365,#fda085)', items:[
    { w:'in', ru:'внутри; в (месяц, время года, часть дня)', ex:'The ball is in the box.', exru:'Мяч в коробке.' },
    { w:'on', ru:'на поверхности; в (день недели, дата)', ex:'The book is on the table.', exru:'Книга на столе.' },
    { w:'at', ru:'в точке; в точное время', ex:'Meet me at the door at five.', exru:'Встретимся у двери в пять.' },
    { w:'in the morning', ru:'утром', ex:'I read in the morning.', exru:'Я читаю утром.' },
    { w:'on Monday', ru:'в понедельник', ex:'We have a test on Monday.', exru:'У нас контрольная в понедельник.' },
    { w:'at night', ru:'ночью', ex:'Owls hunt at night.', exru:'Совы охотятся ночью.' },
    { w:'in January', ru:'в январе', ex:'It snows in January.', exru:'В январе идёт снег.' },
    { w:'on the phone', ru:'по телефону', ex:'She is on the phone now.', exru:'Она сейчас говорит по телефону.' }
  ]},
  { id:'preps1', emoji:'🔀', group:'Предлоги', title_en:'Essential Prepositions', title_ru:'Важные предлоги: часть 1', grad:'linear-gradient(135deg,#a18cd1,#fbc2eb)', items:[
    { w:'among', ru:'среди (большой группы)', ex:'She stood among the students.', exru:'Она стояла среди студентов.' },
    { w:'between', ru:'между двумя', ex:'Choose between tea and coffee.', exru:'Выбери между чаем и кофе.' },
    { w:'through', ru:'сквозь, через', ex:'Light came through the window.', exru:'Свет шёл сквозь окно.' },
    { w:'during', ru:'во время', ex:"Don't sleep during the lesson.", exru:'Не спи во время урока.' },
    { w:'without', ru:'без', ex:'He left without his keys.', exru:'Он ушёл без ключей.' },
    { w:'within', ru:'в пределах, внутри', ex:'Finish it within an hour.', exru:'Закончи это в течение часа.' },
    { w:'beyond', ru:'за пределами', ex:'The village is beyond the river.', exru:'Деревня за рекой.' },
    { w:'across', ru:'через, поперёк', ex:'We walked across the bridge.', exru:'Мы перешли через мост.' },
    { w:'around', ru:'вокруг, около', ex:'Children ran around the tree.', exru:'Дети бегали вокруг дерева.' },
    { w:'behind', ru:'позади', ex:'The cat is behind the sofa.', exru:'Кошка за диваном.' }
  ]},
  { id:'preps2', emoji:'🗺️', group:'Предлоги', title_en:'Essential Prepositions', title_ru:'Важные предлоги: часть 2', grad:'linear-gradient(135deg,#84fab0,#8fd3f4)', items:[
    { w:'before', ru:'перед, до', ex:'Wash your hands before lunch.', exru:'Мой руки перед обедом.' },
    { w:'after', ru:'после', ex:'After lunch we went for a walk.', exru:'После обеда мы пошли гулять.' },
    { w:'under', ru:'под', ex:'The ball is under the bed.', exru:'Мяч под кроватью.' },
    { w:'over', ru:'над; через', ex:'The bird flew over the house.', exru:'Птица пролетела над домом.' },
    { w:'to', ru:'к, до', ex:'Go to school now.', exru:'Иди в школу сейчас.' },
    { w:'with', ru:'с', ex:'Tea with lemon, please.', exru:'Чай с лимоном, пожалуйста.' },
    { w:'about', ru:'о, около', ex:'Tell me about your trip.', exru:'Расскажи мне о своей поездке.' },
    { w:'by', ru:'у, рядом; на (транспорте)', ex:'I go to work by bus.', exru:'Я езжу на работу на автобусе.' },
    { w:'for', ru:'для', ex:'This gift is for you.', exru:'Этот подарок для тебя.' },
    { w:'from', ru:'от, из', ex:'The letter is from Anna.', exru:'Письмо от Анны.' }
  ]},
  { id:'family', emoji:'👨‍👩‍👧', group:'Слова', title_en:'Family Words', title_ru:'Слова семьи', grad:'linear-gradient(135deg,#ffecd2,#fcb69f)', items:[
    { w:'parents', ru:'родители', ex:'My parents live in a small town.', exru:'Мои родители живут в маленьком городе.' },
    { w:'grandparents', ru:'бабушка и дедушка', ex:'Grandparents know many stories.', exru:'Бабушка и дедушка знают много историй.' },
    { w:'siblings', ru:'братья и сёстры', ex:'I have two siblings.', exru:'У меня есть двое братьев и сестёр.' },
    { w:'twins', ru:'близнецы', ex:'The twins look the same.', exru:'Близнецы выглядят одинаково.' },
    { w:'relatives', ru:'родственники', ex:'All our relatives came to the party.', exru:'Все наши родственники пришли на вечеринку.' },
    { w:'nephew', ru:'племянник', ex:'My nephew is five years old.', exru:'Моему племяннику пять лет.' },
    { w:'niece', ru:'племянница', ex:'Her niece loves dancing.', exru:'Её племянница любит танцевать.' },
    { w:'cousin', ru:'двоюродный брат / сестра', ex:'My cousin lives in London.', exru:'Мой двоюродный брат живёт в Лондоне.' },
    { w:'only child', ru:'единственный ребёнок', ex:'I am an only child.', exru:'Я единственный ребёнок.' },
    { w:'grandchildren', ru:'внуки', ex:'Grandchildren visited grandmother.', exru:'Внуки навестили бабушку.' }
  ]},
  { id:'aux', emoji:'🧩', group:'Грамматика', title_en:'Auxiliary Verbs', title_ru:'Вспомогательные глаголы DO · HAVE · BE', grad:'linear-gradient(135deg,#667eea,#764ba2)', items:[
    { w:'DO / DOES + question', ru:'вопросы в Present Simple', ex:'Do you like music? — Yes, I do.', exru:'Ты любишь музыку? — Да.' },
    { w:"DON'T / DOESN'T", ru:'отрицания в Present Simple', ex:"He doesn't speak French.", exru:'Он не говорит по-французски.' },
    { w:'DID', ru:'вопросы и отрицания в Past Simple', ex:"Did you see it? — No, I didn't.", exru:'Ты видел это? — Нет.' },
    { w:'HAVE / HAS + V3', ru:'Present Perfect: действие с результатом', ex:'I have just eaten.', exru:'Я только что поел.' },
    { w:'HAD + V3', ru:'Past Perfect: уже было сделано раньше', ex:'She had left before I came.', exru:'Она уже ушла, когда я пришёл.' },
    { w:"HAVE GOT", ru:'иметь (особенно в Британии)', ex:"I've got a new bike.", exru:'У меня новый велосипед.' },
    { w:'AM / IS / ARE', ru:'настоящее: состояние и Continuous', ex:'I am reading now.', exru:'Я сейчас читаю.' },
    { w:'WAS / WERE', ru:'прошедшее: состояние', ex:'They were tired yesterday.', exru:'Они вчера устали.' },
    { w:'CAN / COULD', ru:'умение, возможность', ex:'Can you swim?', exru:'Ты умеешь плавать?' },
    { w:'WILL', ru:'будущее', ex:'I will help you.', exru:'Я помогу тебе.' }
  ]},
  { id:'givekeep', emoji:'🎁', group:'Сочетания', title_en:'Give & Keep', title_ru:'Сочетания с GIVE и KEEP', grad:'linear-gradient(135deg,#f857a6,#ff5858)', items:[
    { w:'give up', ru:'бросать привычку; сдаваться', ex:'He gave up smoking.', exru:'Он бросил курить.' },
    { w:'give out', ru:'раздавать; изнашиваться', ex:'Please give out the books.', exru:'Раздайте, пожалуйста, книги.' },
    { w:'give away', ru:'отдавать даром', ex:'She gave away her old toys.', exru:'Она отдала свои старые игрушки.' },
    { w:'keep on', ru:'продолжать делать', ex:'Keep on trying!', exru:'Продолжай стараться!' },
    { w:'keep up', ru:'поддерживать (темп, уровень)', ex:'Keep up the good work!', exru:'Так держать!' },
    { w:'keep in touch', ru:'поддерживать связь', ex:"Let's keep in touch.", exru:'Давай поддерживать связь.' },
    { w:'keep an eye on', ru:'присматривать за', ex:'Keep an eye on the baby.', exru:'Присмотри за ребёнком.' },
    { w:'keep calm', ru:'сохранять спокойствие', ex:'Keep calm and read again.', exru:'Сохраняй спокойствие и перечитай.' }
  ]},
  { id:'bringturn', emoji:'🔄', group:'Сочетания', title_en:'Bring & Turn', title_ru:'Сочетания с BRING и TURN', grad:'linear-gradient(135deg,#30cfd0,#330867)', items:[
    { w:'bring up', ru:'воспитывать; поднимать тему', ex:"Don't bring up sad topics.", exru:'Не поднимай грустные темы.' },
    { w:'bring back', ru:'приносить обратно; возвращать', ex:'Please bring back my book.', exru:'Верни, пожалуйста, мою книгу.' },
    { w:'bring together', ru:'соединять, объединять', ex:'Music brings people together.', exru:'Музыка объединяет людей.' },
    { w:'turn on', ru:'включать', ex:'Turn on the light.', exru:'Включи свет.' },
    { w:'turn off', ru:'выключать', ex:'Turn off the TV.', exru:'Выключи телевизор.' },
    { w:'turn into', ru:'превращаться в', ex:'The caterpillar turned into a butterfly.', exru:'Гусеница превратилась в бабочку.' },
    { w:'turn around', ru:'разворачиваться', ex:'Turn around and smile!', exru:'Развернись и улыбнись!' },
    { w:'turn down', ru:'убавлять; отклонять', ex:'Turn down the music, please.', exru:'Убавь музыку, пожалуйста.' }
  ]},
  { id:'lookrun', emoji:'🏃', group:'Сочетания', title_en:'Look & Run', title_ru:'Сочетания с LOOK и RUN', grad:'linear-gradient(135deg,#fa709a,#fee140)', items:[
    { w:'look after', ru:'присматривать за', ex:'I look after my little brother.', exru:'Я присматриваю за младшим братом.' },
    { w:'look for', ru:'искать', ex:"I'm looking for my keys.", exru:'Я ищу свои ключи.' },
    { w:'look forward to', ru:'с нетерпением ждать', ex:'We look forward to the holidays.', exru:'Мы с нетерпением ждём каникулы.' },
    { w:'look up', ru:'искать в словаре; навещать', ex:'Look up this word in the dictionary.', exru:'Посмотри это слово в словаре.' },
    { w:'run away', ru:'убегать', ex:'The thief ran away.', exru:'Вор убежал.' },
    { w:'run out of', ru:'заканчиваться (ресурс)', ex:'We ran out of milk.', exru:'У нас закончилось молоко.' },
    { w:'run into', ru:'случайно встретить; врезаться', ex:'I ran into an old friend.', exru:'Я случайно встретил старого друга.' },
    { w:'run over', ru:'переезжать (машиной)', ex:'The car ran over a puddle.', exru:'Машина проехала через лужу.' }
  ]},
  { id:'setbreakcall', emoji:'📞', group:'Сочетания', title_en:'Set · Break · Call', title_ru:'Сочетания с SET, BREAK и CALL', grad:'linear-gradient(135deg,#89f7fe,#66a6ff)', items:[
    { w:'set up', ru:'создавать; устанавливать', ex:'They set up a new company.', exru:'Они создали новую компанию.' },
    { w:'set off', ru:'отправляться', ex:'We set off at sunrise.', exru:'Мы отправились на рассвете.' },
    { w:'set goals', ru:'ставить цели', ex:'Set goals and follow them.', exru:'Ставь цели и иди к ним.' },
    { w:'break down', ru:'ломаться', ex:'My bike broke down.', exru:'Мой велосипед сломался.' },
    { w:'break up', ru:'расставаться; начинаться (каникулы)', ex:'School breaks up in June.', exru:'Каникулы в школе начинаются в июне.' },
    { w:'break the ice', ru:'разрядить обстановку', ex:'A joke broke the ice.', exru:'Шутка разрядила обстановку.' },
    { w:'call off', ru:'отменять', ex:'They called off the game.', exru:'Они отменили игру.' },
    { w:'call back', ru:'перезванивать', ex:"I'll call you back later.", exru:'Я перезвоню тебе позже.' }
  ]},
  { id:'spoken', emoji:'🗣️', group:'Разговорный английский', title_en:'Spoken English', title_ru:'Разговорные формы: gonna, wanna…', grad:'linear-gradient(135deg,#d4fc79,#96e6a1)', note:'⚠️ Это разговорная речь из фильмов и песен. В деловой переписке и на экзамене пиши полные формы: going to, want to, have to.', items:[
    { w:'gonna', ru:'собираюсь (going to)', ex:"I'm gonna help you.", exru:'Я собираюсь помочь тебе.' },
    { w:'wanna', ru:'хочу (want to)', ex:'I wanna go home.', exru:'Я хочу домой.' },
    { w:'gotta', ru:'должен (have got to)', ex:'I gotta go now.', exru:'Мне пора идти.' },
    { w:'kinda', ru:'вроде, типа (kind of)', ex:"It's kinda cold today.", exru:'Сегодня вроде холодно.' },
    { w:'sorta', ru:'вроде того (sort of)', ex:"I'm sorta tired.", exru:'Я вроде устал.' },
    { w:'yeah', ru:'да, ага', ex:'Yeah, I know!', exru:'Да, я знаю!' },
    { w:'nah', ru:'нет', ex:'Nah, thanks.', exru:'Нет, спасибо.' },
    { w:'gimme', ru:'дай мне (give me)', ex:'Gimme that book.', exru:'Дай мне ту книгу.' },
    { w:'lemme', ru:'позволь мне (let me)', ex:'Lemme see.', exru:'Дай посмотреть.' },
    { w:'dunno', ru:"не знаю (don't know)", ex:'I dunno.', exru:'Не знаю.' }
  ]},
  { id:'linking', emoji:'🔗', group:'Связки (IELTS)', title_en:'Linking Words', title_ru:'Связки для сочинений и IELTS', grad:'linear-gradient(135deg,#ebc0fd,#d9ded8)', items:[
    { w:'First of all', ru:'прежде всего', ex:"First of all, let's make a plan.", exru:'Прежде всего, давай составим план.' },
    { w:'In addition', ru:'вдобавок, кроме того', ex:"In addition, it's cheap.", exru:'Кроме того, это дёшево.' },
    { w:'Moreover', ru:'более того', ex:'Moreover, it saves time.', exru:'Более того, это экономит время.' },
    { w:'However', ru:'однако', ex:'However, it is not easy.', exru:'Однако это нелегко.' },
    { w:'On the other hand', ru:'с другой стороны', ex:'On the other hand, books are expensive.', exru:'С другой стороны, книги дорогие.' },
    { w:'As a result', ru:'в результате', ex:'As a result, we were late.', exru:'В результате мы опоздали.' },
    { w:'For example', ru:'например', ex:'For example, apples are healthy.', exru:'Например, яблоки полезны.' },
    { w:'In other words', ru:'другими словами', ex:'In other words, I agree.', exru:'Другими словами, я согласен.' },
    { w:'Finally', ru:'наконец', ex:"Finally, let's summarise.", exru:'Наконец, подведём итог.' },
    { w:'In conclusion', ru:'в заключение', ex:'In conclusion, reading is useful.', exru:'В заключение: чтение полезно.' }
  ]}
];
