// ═══════════════════════════════════════════════════════════════════
// constructions-data.js — данные вкладки «🧩 Конструкции»
// ───────────────────────────────────────────────────────────────────
// 120 моделей английского предложения: от S + V до инверсии и
// reported speech. Для каждой строки: группа, схема (конструкция),
// значение по-русски, пример и перевод.
//
// Схема (pat) намеренно записана через « + » — рендер режет её по
// этому разделителю и рисует мини-картинку: цветные блоки-кирпичики
// (подлежащее · глагол · дополнение · комплемент) со стрелками.
// ═══════════════════════════════════════════════════════════════════

/* Группы A–N: цвет, эмодзи-стикер и полное название для колонки. */
const CONSTRUCTION_GROUPS = [
  { code:'A', name:'A. Базовые',                      short:'Базовые',      emoji:'🧱', tone:'c-mint'   },
  { code:'B', name:'B. Can have',                     short:'Can have',     emoji:'🎁', tone:'c-yellow' },
  { code:'C', name:'C. Модальные',                    short:'Модальные',    emoji:'⏳', tone:'c-pink'   },
  { code:'D', name:'D. Be able to / have to / used to', short:'be able to', emoji:'💪', tone:'c-blue'   },
  { code:'E', name:'E. There is/are, it is + adj + to', short:'there is',    emoji:'📍', tone:'c-lav'    },
  { code:'F', name:'F. Каузативные',                  short:'Каузативные',  emoji:'🔨', tone:'c-peach'  },
  { code:'G', name:'G. Инфинитив и герундий',         short:'Inf / -ing',   emoji:'🌱', tone:'c-aqua'   },
  { code:'H', name:'H. Условные и сравнительные',     short:'Условные',     emoji:'🔀', tone:'c-sand'   },
  { code:'I', name:'I. Пассивные и безличные',        short:'Пассив',       emoji:'🪞', tone:'c-steel'  },
  { code:'J', name:'J. Прочие полезные',              short:'Прочие',       emoji:'🧰', tone:'c-cream'  },
  { code:'K', name:'K. Инверсия',                     short:'Инверсия',     emoji:'🔄', tone:'c-terra'  },
  { code:'L', name:'L. Cleft sentences',              short:'Cleft',        emoji:'✂️', tone:'c-olive'  },
  { code:'M', name:'M. Participle clauses',           short:'Participle',   emoji:'🔗', tone:'c-violet' },
  { code:'N', name:'N. Reported speech',              short:'Reported',     emoji:'💬', tone:'c-green'  }
];

/* 120 конструкций. Поле g — код группы. */
const CONSTRUCTIONS = [
  /* ── A. Базовые ───────────────────────────────────────────────── */
  { n:1,   g:'A', pat:'S + V',                          mean:'подлежащее + глагол',                       ex:'Birds fly.',                                     ru:'Птицы летают.' },
  { n:2,   g:'A', pat:'S + V + O',                      mean:'подлежащее + глагол + дополнение',          ex:'I love pizza.',                                  ru:'Я люблю пиццу.' },
  { n:3,   g:'A', pat:'S + V + C',                      mean:'подлежащее + глагол + комплемент',          ex:'She is a doctor.',                               ru:'Она врач.' },
  { n:4,   g:'A', pat:'S + V + IO + DO',                mean:'подлежащее + глагол + косв. + прямое дополнение', ex:'I gave her a gift.',                       ru:'Я подарил ей подарок.' },
  { n:5,   g:'A', pat:'S + V + O + OC',                 mean:'подлежащее + глагол + дополнение + комплемент', ex:'She made me happy.',                          ru:'Она сделала меня счастливым.' },

  /* ── B. Can have ──────────────────────────────────────────────── */
  { n:6,   g:'B', pat:'can have + noun',                mean:'разрешение / получить',                     ex:'Can I have a coffee?',                           ru:'Можно мне кофе?' },
  { n:7,   g:'B', pat:'can have + noun',                mean:'обладание',                                 ex:'She can have the day off.',                      ru:'Она может взять выходной.' },
  { n:8,   g:'B', pat:'can have + obj + V3',            mean:'каузатив (организовать)',                   ex:'I can have it fixed.',                           ru:'Я могу организовать ремонт.' },
  { n:9,   g:'B', pat:'can have + obj + V3',            mean:'каузатив',                                  ex:'You can have your car repaired here.',           ru:'Здесь можно отремонтировать машину.' },
  { n:10,  g:'B', pat:"can't have + V3",                mean:'недоверие к прошлому',                      ex:"He can't have done it.",                         ru:'Не может быть, чтобы он это сделал.' },
  { n:11,  g:'B', pat:"can't have + V3",                mean:'недоверие к прошлому',                      ex:"She can't have forgotten.",                      ru:'Не может быть, чтобы она забыла.' },
  { n:12,  g:'B', pat:'can have + been + V-ing',        mean:'предположение о процессе',                  ex:'He can have been waiting for hours.',            ru:'Он возможно ждёт уже несколько часов.' },
  { n:13,  g:'B', pat:'can have + been + V-ing',        mean:'предположение о процессе',                  ex:'She can have been working all night.',           ru:'Возможно она работала всю ночь.' },
  { n:14,  g:'B', pat:'can have + noun + adj',          mean:'состояние',                                 ex:'You can have it ready by noon.',                 ru:'Ты можешь подготовить это к полудню.' },
  { n:15,  g:'B', pat:'can have + noun + V3',           mean:'состояние / результат',                     ex:'I can have everything organized.',               ru:'Я могу всё организовать.' },
  { n:16,  g:'B', pat:'can have + noun + V-ing',        mean:'действие в процессе',                       ex:'I can have the team working by Monday.',         ru:'Я могу запустить команду в работу к понедельнику.' },
  { n:17,  g:'B', pat:'can have + noun + prep phrase',  mean:'местонахождение',                           ex:'You can have the keys on the table.',            ru:'Можешь оставить ключи на столе.' },
  { n:18,  g:'B', pat:'can have + noun + to-infinitive', mean:'цель / задача',                            ex:'I can have someone to help you.',                ru:'Я могу найти кого-то кто тебе поможет.' },
  { n:19,  g:'B', pat:'can have + noun + V',            mean:'побуждение',                                ex:'I can have him call you.',                       ru:'Я могу попросить его позвонить тебе.' },
  { n:20,  g:'B', pat:'can have + noun + V-ing',        mean:'длящееся состояние',                        ex:'She can have the kids playing outside.',         ru:'Она может отпустить детей играть на улицу.' },
  { n:21,  g:'B', pat:'can have + noun + V3',           mean:'результат к сроку',                         ex:'We can have the report finished by Friday.',     ru:'Мы можем закончить отчёт к пятнице.' },
  { n:22,  g:'B', pat:'can have + noun + adj',          mean:'характеристика',                            ex:'You can have the room clean in an hour.',        ru:'Ты можешь убрать комнату за час.' },
  { n:23,  g:'B', pat:'can have + noun + V-ing',        mean:'процесс',                                   ex:'He can have the engine running.',                ru:'Он может завести двигатель.' },
  { n:24,  g:'B', pat:'can have + noun + V3',           mean:'пассивный результат',                       ex:'They can have the house built by summer.',       ru:'Они могут построить дом к лету.' },
  { n:25,  g:'B', pat:'can have + noun + V',            mean:'каузатив (заставить)',                      ex:'I can have him wait outside.',                   ru:'Я могу попросить его подождать снаружи.' },

  /* ── C. Модальные ────────────────────────────────────────────── */
  { n:26,  g:'C', pat:'could have + V3',                mean:'упущенная возможность',                     ex:'I could have helped you.',                       ru:'Я мог бы тебе помочь (но не помог).' },
  { n:27,  g:'C', pat:'could have + V3',                mean:'предположение о прошлом',                   ex:'She could have missed the bus.',                 ru:'Возможно она опоздала на автобус.' },
  { n:28,  g:'C', pat:"couldn't have + V3",             mean:'невозможность в прошлом',                   ex:"He couldn't have known.",                        ru:'Он не мог знать.' },
  { n:29,  g:'C', pat:'may have + V3',                  mean:'вероятность в прошлом',                     ex:'They may have left already.',                    ru:'Возможно они уже ушли.' },
  { n:30,  g:'C', pat:'might have + V3',                mean:'меньшая вероятность',                       ex:'She might have forgotten.',                      ru:'Она может быть забыла.' },
  { n:31,  g:'C', pat:'must have + V3',                 mean:'уверенность в прошлом',                     ex:'You must have been tired.',                      ru:'Ты должно быть устал.' },
  { n:32,  g:'C', pat:'should have + V3',               mean:'сожаление / упрёк',                         ex:'You should have called me.',                     ru:'Тебе следовало позвонить мне.' },
  { n:33,  g:'C', pat:'can be + V-ing',                 mean:'возможность в процессе',                    ex:'He can be working now.',                         ru:'Возможно он сейчас работает.' },
  { n:34,  g:'C', pat:'can have + noun + V3 + by + time', mean:'срок выполнения',                         ex:'We can have it done by 5.',                      ru:'Мы можем сделать это к 5.' },
  { n:35,  g:'C', pat:'can have + noun + V-ing + for + time', mean:'длительность',                        ex:'I can have it running for hours.',               ru:'Я могу держать это включённым часами.' },

  /* ── D. Be able to / have to / used to ───────────────────────── */
  { n:36,  g:'D', pat:'be able to + V',                 mean:'способность',                               ex:'She is able to swim.',                           ru:'Она умеет плавать.' },
  { n:37,  g:'D', pat:'be able to + V',                 mean:'возможность',                               ex:'We will be able to come.',                       ru:'Мы сможем прийти.' },
  { n:38,  g:'D', pat:'have to + V',                    mean:'обязанность',                               ex:'I have to go now.',                              ru:'Мне нужно идти.' },
  { n:39,  g:'D', pat:'have to + V',                    mean:'вынужденность',                             ex:'She has to work on Sundays.',                    ru:'Ей приходится работать по воскресеньям.' },
  { n:40,  g:'D', pat:'used to + V',                    mean:'привычка в прошлом',                        ex:'He used to smoke.',                              ru:'Он раньше курил.' },
  { n:41,  g:'D', pat:'used to + V',                    mean:'состояние в прошлом',                       ex:'There used to be a shop here.',                  ru:'Здесь раньше был магазин.' },
  { n:42,  g:'D', pat:'be used to + V-ing',             mean:'привычка (сейчас)',                         ex:"I'm used to getting up early.",                  ru:'Я привык рано вставать.' },
  { n:43,  g:'D', pat:'get used to + V-ing',            mean:'привыкание',                                ex:"She's getting used to the cold.",                ru:'Она привыкает к холоду.' },

  /* ── E. There is/are, it is + adj + to ───────────────────────── */
  { n:44,  g:'E', pat:'there is/are + noun',            mean:'наличие',                                   ex:'There is a book on the table.',                  ru:'На столе есть книга.' },
  { n:45,  g:'E', pat:'there is/are + noun + prep phrase', mean:'местонахождение',                        ex:'There are cats under the car.',                  ru:'Под машиной есть кошки.' },
  { n:46,  g:'E', pat:'there was/were + noun',          mean:'наличие в прошлом',                         ex:'There was a party yesterday.',                   ru:'Вчера была вечеринка.' },
  { n:47,  g:'E', pat:'there will be + noun',           mean:'наличие в будущем',                         ex:'There will be rain tomorrow.',                   ru:'Завтра будет дождь.' },
  { n:48,  g:'E', pat:'it is + adj + to + V',           mean:'оценка действия',                           ex:'It is easy to learn.',                           ru:'Легко учиться.' },
  { n:49,  g:'E', pat:'it is + adj + for + sb + to + V', mean:'оценка для кого-то',                       ex:'It is hard for me to decide.',                   ru:'Мне трудно решить.' },
  { n:50,  g:'E', pat:'it is + noun + to + V',          mean:'оценка',                                    ex:'It is a pleasure to help.',                      ru:'Помогать — удовольствие.' },
  { n:51,  g:'E', pat:'it takes + time + to + V',       mean:'затраты времени',                           ex:'It takes an hour to get there.',                 ru:'Дорога занимает час.' },

  /* ── F. Каузативные ──────────────────────────────────────────── */
  { n:52,  g:'F', pat:'have + obj + V3',                mean:'организовать действие',                     ex:'I had my hair cut.',                             ru:'Я подстригся.' },
  { n:53,  g:'F', pat:'have + obj + V3',                mean:'неприятность',                              ex:'He had his car stolen.',                         ru:'У него угнали машину.' },
  { n:54,  g:'F', pat:'get + obj + V3',                 mean:'организовать (разг.)',                      ex:'I got my phone repaired.',                       ru:'Я починил телефон.' },
  { n:55,  g:'F', pat:'get + obj + V3',                 mean:'добиться результата',                       ex:'She got the work done.',                         ru:'Она добилась чтобы работу сделали.' },
  { n:56,  g:'F', pat:'make + obj + V',                 mean:'заставить',                                 ex:'He made me laugh.',                              ru:'Он заставил меня смеяться.' },
  { n:57,  g:'F', pat:'make + obj + adj',               mean:'сделать каким-то',                          ex:'The news made her sad.',                         ru:'Новость расстроила её.' },
  { n:58,  g:'F', pat:'let + obj + V',                  mean:'позволить',                                 ex:'Let me help you.',                               ru:'Позволь мне помочь.' },
  { n:59,  g:'F', pat:'let + obj + V',                  mean:'разрешить',                                 ex:'She let him go.',                                ru:'Она отпустила его.' },
  { n:60,  g:'F', pat:'help + obj + (to) V',            mean:'помочь',                                    ex:'He helped me (to) carry it.',                    ru:'Он помог мне нести это.' },

  /* ── G. Инфинитив и герундий ─────────────────────────────────── */
  { n:61,  g:'G', pat:'V + to-infinitive',              mean:'цель / намерение',                          ex:'I want to go.',                                  ru:'Я хочу пойти.' },
  { n:62,  g:'G', pat:'V + sb + to-infinitive',         mean:'побуждение',                                ex:'I want you to go.',                              ru:'Я хочу чтобы ты пошёл.' },
  { n:63,  g:'G', pat:'V + V-ing',                      mean:'действие',                                  ex:'I enjoy reading.',                               ru:'Я люблю читать.' },
  { n:64,  g:'G', pat:'V + sb + V-ing',                 mean:'действие',                                  ex:'I saw him running.',                             ru:'Я видел как он бежал.' },
  { n:65,  g:'G', pat:'V + sb + V',                     mean:'действие (без to)',                         ex:'I saw him run.',                                 ru:'Я видел как он побежал.' },
  { n:66,  g:'G', pat:'too + adj + to + V',             mean:'слишком… чтобы',                            ex:'He is too tired to walk.',                       ru:'Он слишком устал чтобы идти.' },
  { n:67,  g:'G', pat:'adj + enough + to + V',          mean:'достаточно… чтобы',                         ex:'She is old enough to drive.',                    ru:'Она достаточно взрослая чтобы водить.' },
  { n:68,  g:'G', pat:'so + adj + that',                mean:'настолько… что',                            ex:'It was so hot that we stayed inside.',           ru:'Было так жарко что мы остались дома.' },
  { n:69,  g:'G', pat:'such + noun + that',             mean:'такой… что',                                ex:'It was such a hot day that we stayed inside.',   ru:'Был такой жаркий день что мы остались дома.' },

  /* ── H. Условные и сравнительные ─────────────────────────────── */
  { n:70,  g:'H', pat:'if + present + will + V',        mean:'реальное условие',                          ex:'If it rains I will stay home.',                  ru:'Если пойдёт дождь я останусь дома.' },
  { n:71,  g:'H', pat:'if + past + would + V',          mean:'нереальное условие',                        ex:'If I had time I would help.',                    ru:'Если бы у меня было время я бы помог.' },
  { n:72,  g:'H', pat:'if + past perfect + would have + V3', mean:'нереальное прошлое',                    ex:'If I had known I would have called.',            ru:'Если бы я знал я бы позвонил.' },
  { n:73,  g:'H', pat:'wish + past',                    mean:'сожаление о настоящем',                     ex:'I wish I knew.',                                 ru:'Жаль что я не знаю.' },
  { n:74,  g:'H', pat:'wish + past perfect',            mean:'сожаление о прошлом',                       ex:'I wish I had known.',                            ru:'Жаль что я не знал.' },
  { n:75,  g:'H', pat:'as + adj + as',                  mean:'сравнение',                                 ex:'He is as tall as me.',                           ru:'Он такой же высокий как я.' },
  { n:76,  g:'H', pat:'not as + adj + as',              mean:'сравнение (меньше)',                        ex:'She is not as fast as him.',                     ru:'Она не такая быстрая как он.' },
  { n:77,  g:'H', pat:'the + comparative + the + comparative', mean:'чем… тем…',                          ex:'The more you practice the better you get.',       ru:'Чем больше практикуешься тем лучше становишься.' },

  /* ── I. Пассивные и безличные ────────────────────────────────── */
  { n:78,  g:'I', pat:'be + V3',                        mean:'пассив',                                    ex:'The book was written in 1990.',                  ru:'Книга была написана в 1990 году.' },
  { n:79,  g:'I', pat:'be + V3 + by + agent',           mean:'пассив с агентом',                          ex:'The letter was sent by Tom.',                    ru:'Письмо было отправлено Томом.' },
  { n:80,  g:'I', pat:'be + V3 + to + V',               mean:'пассив + инфинитив',                        ex:'He is said to be rich.',                         ru:'Говорят он богат.' },
  { n:81,  g:'I', pat:'it is said that…',               mean:'безличный пассив',                          ex:'It is said that he is rich.',                    ru:'Говорят что он богат.' },
  { n:82,  g:'I', pat:'be + V-ing (passive)',           mean:'пассивный процесс',                         ex:'The house is being built.',                      ru:'Дом строится.' },
  { n:83,  g:'I', pat:'have been + V3',                 mean:'пассивный перфект',                         ex:'The work has been done.',                        ru:'Работа сделана.' },

  /* ── J. Прочие полезные ──────────────────────────────────────── */
  { n:84,  g:'J', pat:'there is no + V-ing',            mean:'невозможно',                                ex:'There is no telling what will happen.',          ru:'Невозможно предсказать что случится.' },
  { n:85,  g:'J', pat:'it is no use + V-ing',           mean:'бесполезно',                                ex:'It is no use crying.',                           ru:'Плакать бесполезно.' },
  { n:86,  g:'J', pat:'be worth + V-ing',               mean:'стоит того',                                ex:'The film is worth watching.',                    ru:'Фильм стоит посмотреть.' },
  { n:87,  g:'J', pat:"can't help + V-ing",             mean:'не могу не',                                ex:"I can't help laughing.",                         ru:'Я не могу не смеяться.' },
  { n:88,  g:'J', pat:'look forward to + V-ing',        mean:'ждать с нетерпением',                       ex:'I look forward to seeing you.',                  ru:'Я с нетерпением жду встречи.' },
  { n:89,  g:'J', pat:'be going to + V',                mean:'намерение / прогноз',                       ex:"I'm going to travel.",                           ru:'Я собираюсь путешествовать.' },
  { n:90,  g:'J', pat:'be about to + V',                mean:'вот-вот',                                   ex:'She is about to leave.',                         ru:'Она вот-вот уйдёт.' },
  { n:91,  g:'J', pat:'had better + V',                 mean:'лучше бы',                                  ex:'You had better see a doctor.',                   ru:'Тебе лучше сходить к врачу.' },
  { n:92,  g:'J', pat:'would rather + V',               mean:'предпочёл бы',                              ex:'I would rather stay home.',                      ru:'Я предпочёл бы остаться дома.' },
  { n:93,  g:'J', pat:'would rather + sb + V',          mean:'предпочёл бы чтобы',                        ex:"I would rather you didn't smoke.",                ru:'Я предпочёл бы чтобы ты не курил.' },
  { n:94,  g:'J', pat:'no sooner… than',                mean:'как только… так',                           ex:'No sooner had he arrived than it started raining.', ru:'Как только он приехал начался дождь.' },
  { n:95,  g:'J', pat:'hardly… when',                   mean:'едва… как',                                 ex:'Hardly had I sat down when the phone rang.',     ru:'Едва я сел как зазвонил телефон.' },

  /* ── K. Инверсия ─────────────────────────────────────────────── */
  { n:96,  g:'K', pat:'Never + aux + S + V',            mean:'никогда (эмфаза)',                          ex:'Never have I seen such a thing.',                ru:'Никогда я не видел такого.' },
  { n:97,  g:'K', pat:'Rarely/Seldom + aux + S + V',    mean:'редко',                                     ex:'Rarely does he complain.',                       ru:'Он редко жалуется.' },
  { n:98,  g:'K', pat:'Not only + aux + S + V + but also', mean:'не только… но и',                        ex:'Not only did she sing but she also danced.',     ru:'Она не только пела но и танцевала.' },
  { n:99,  g:'K', pat:'No sooner + aux + S + V + than', mean:'как только… так',                           ex:'No sooner had he left than it rained.',          ru:'Как только он ушёл пошёл дождь.' },
  { n:100, g:'K', pat:'Hardly + aux + S + V + when',    mean:'едва… как',                                 ex:'Hardly had I arrived when she called.',          ru:'Едва я приехал как она позвонила.' },
  { n:101, g:'K', pat:'Only after + clause + aux + S + V', mean:'только после',                           ex:'Only after he left did I relax.',                ru:'Только после его ухода я расслабился.' },
  { n:102, g:'K', pat:'So + adj + aux + S + V + that',  mean:'так… что',                                  ex:"So loud was the music that we couldn't talk.",    ru:'Музыка была так громка что мы не могли говорить.' },
  { n:103, g:'K', pat:'Such + be + S + that',           mean:'таков… что',                                ex:'Such was his anger that he left.',               ru:'Гнев его был таков что он ушёл.' },

  /* ── L. Cleft sentences ──────────────────────────────────────── */
  { n:104, g:'L', pat:'It is + X + that/who + …',       mean:'именно X',                                  ex:'It was Tom who called.',                         ru:'Именно Том позвонил.' },
  { n:105, g:'L', pat:'It is + X + that + …',           mean:'именно X (вещь)',                           ex:'It is money that he wants.',                     ru:'Именно деньги ему нужны.' },
  { n:106, g:'L', pat:'What + S + V + is + X',          mean:'то что… — это',                             ex:'What I need is rest.',                           ru:'То что мне нужно — это отдых.' },
  { n:107, g:'L', pat:'What + S + V + is + to + V',     mean:'то что… — это',                             ex:'What he did was to apologize.',                  ru:'То что он сделал — извинился.' },
  { n:108, g:'L', pat:'All + S + V + is + X',           mean:'всё что… — это',                            ex:'All I want is peace.',                           ru:'Всё что я хочу — это покой.' },

  /* ── M. Participle clauses ───────────────────────────────────── */
  { n:109, g:'M', pat:'V-ing + … + S + V',              mean:'одновременное действие',                    ex:'Walking home I met Tom.',                        ru:'Идя домой я встретил Тома.' },
  { n:110, g:'M', pat:'V3 + … + S + V',                 mean:'пассивное действие',                        ex:'Written in 1990 the book is famous.',            ru:'Написанная в 1990 году книга известна.' },
  { n:111, g:'M', pat:'Having + V3 + … + S + V',        mean:'предшествующее действие',                   ex:'Having finished work she went home.',            ru:'Закончив работу она пошла домой.' },
  { n:112, g:'M', pat:'Having been + V3 + … + S + V',   mean:'пассивное предшествующее',                  ex:'Having been told the news he left.',             ru:'Услышав новость он ушёл.' },
  { n:113, g:'M', pat:'S + V + V-ing',                  mean:'сопутствующее действие',                    ex:'He sat there reading a book.',                   ru:'Он сидел там читая книгу.' },

  /* ── N. Reported speech ──────────────────────────────────────── */
  { n:114, g:'N', pat:'S + said (that) + clause',       mean:'утверждение',                               ex:'He said (that) he was tired.',                   ru:'Он сказал что устал.' },
  { n:115, g:'N', pat:'S + told + sb + (that) + clause', mean:'утверждение с адресатом',                  ex:'She told me she would come.',                    ru:'Она сказала мне что придёт.' },
  { n:116, g:'N', pat:'S + asked + if/whether + clause', mean:'вопрос да/нет',                            ex:'He asked if I was ready.',                       ru:'Он спросил готов ли я.' },
  { n:117, g:'N', pat:'S + asked + wh- + clause',       mean:'специальный вопрос',                        ex:'She asked where I lived.',                       ru:'Она спросила где я живу.' },
  { n:118, g:'N', pat:'S + asked + sb + to + V',        mean:'просьба / приказ',                          ex:'He asked me to wait.',                           ru:'Он попросил меня подождать.' },
  { n:119, g:'N', pat:'S + told + sb + to + V',         mean:'приказ',                                    ex:'She told him to leave.',                         ru:'Она велела ему уйти.' },
  { n:120, g:'N', pat:'S + suggested + V-ing',          mean:'предложение',                               ex:'He suggested going out.',                        ru:'Он предложил пойти куда-нибудь.' }
];
