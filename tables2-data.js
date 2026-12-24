// Ещё таблицы в том же стиле: фразовые глаголы (первая сотня из 600), дни недели,
// 100 фраз для кафе и ресторана, плакаты сочетаний, вспомогательные глаголы по лицам, синонимы.
const PHRASAL100 = [
  { pv:'ask out', mean:'invite on a date', ru:'приглашать на свидание', ex:'He asked her out to dinner.', exru:'Он пригласил её на свидание.' },
  { pv:'back down', mean:'give up a position', ru:'отступать, отказываться от позиции', ex:'He backed down after our argument.', exru:'Он отступил после нашего спора.' },
  { pv:'back up', mean:'support / make a copy', ru:'поддерживать; делать копию', ex:'I will back you up.', exru:'Я тебя поддержу.' },
  { pv:'blow up', mean:'explode', ru:'взрываться; лопаться', ex:'The balloon blew up.', exru:'Шарик лопнул.' },
  { pv:'break down', mean:'stop working', ru:'ломаться, переставать работать', ex:'My car broke down yesterday.', exru:'Моя машина вчера сломалась.' },
  { pv:'break in', mean:'enter by force', ru:'вламываться, врываться силой', ex:'Thieves broke in at night.', exru:'Воры вломились ночью.' },
  { pv:'break into', mean:'enter forcibly', ru:'врываться в (помещение)', ex:'They broke into the house.', exru:'Они вломились в дом.' },
  { pv:'break up', mean:'end a relationship', ru:'расставаться; распадаться', ex:'They broke up last month.', exru:'Они расстались в прошлом месяце.' },
  { pv:'bring about', mean:'cause', ru:'вызывать, приводить к', ex:'The storm brought about floods.', exru:'Шторм вызвал наводнения.' },
  { pv:'bring up', mean:'mention / raise a child', ru:'поднимать тему; воспитывать', ex:'Please do not bring up that topic.', exru:'Пожалуйста, не поднимай эту тему.' },
  { pv:'brush up', mean:'improve', ru:'освежить (знания), улучшать', ex:'I need to brush up my English.', exru:'Мне нужно освежить английский.' },
  { pv:'bump into', mean:'meet by chance', ru:'случайно встретить', ex:'I bumped into an old friend.', exru:'Я случайно встретил старого друга.' },
  { pv:'burn out', mean:'get exhausted', ru:'выгорать, переутомляться', ex:'He burned out at work.', exru:'Он выгорел на работе.' },
  { pv:'call back', mean:'return a call', ru:'перезванивать', ex:'I will call you back.', exru:'Я тебе перезвоню.' },
  { pv:'call off', mean:'cancel', ru:'отменять', ex:'They called off the match.', exru:'Они отменили матч.' },
  { pv:'call on', mean:'visit / ask to speak', ru:'посещать; обращаться к', ex:'We called on our neighbours.', exru:'Мы навестили наших соседей.' },
  { pv:'calm down', mean:'relax', ru:'успокаиваться', ex:'Calm down and breathe.', exru:'Успокойся и дыши.' },
  { pv:'carry on', mean:'continue', ru:'продолжать', ex:'Carry on with your work.', exru:'Продолжай свою работу.' },
  { pv:'carry out', mean:'perform', ru:'выполнять, проводить', ex:'They carried out the plan.', exru:'Они выполнили план.' },
  { pv:'catch up', mean:'reach the same level', ru:'догонять; наверстывать', ex:'I need to catch up with the class.', exru:'Мне нужно догнать класс.' },
  { pv:'check in', mean:'register', ru:'регистрироваться', ex:'We checked in at the hotel.', exru:'Мы зарегистрировались в отеле.' },
  { pv:'check out', mean:'leave / examine', ru:'выписываться; проверять, осматривать', ex:'Check out the new cafe.', exru:'Загляни в новое кафе.' },
  { pv:'clean up', mean:'tidy', ru:'прибирать, наводить порядок', ex:'Please clean up your room.', exru:'Пожалуйста, уберись в своей комнате.' },
  { pv:'come across', mean:'find by chance', ru:'случайно находить', ex:'I came across an old photo.', exru:'Я случайно нашёл старое фото.' },
  { pv:'come back', mean:'return', ru:'возвращаться', ex:'Come back soon!', exru:'Возвращайся скорее!' },
  { pv:'come down with', mean:'get sick', ru:'заболевать чем-то', ex:'He came down with flu.', exru:'Он заболел гриппом.' },
  { pv:'come in', mean:'enter', ru:'входить', ex:'Come in, please.', exru:'Входи, пожалуйста.' },
  { pv:'come out', mean:'be released', ru:'выходить (фильм, книга)', ex:'A new film came out.', exru:'Вышел новый фильм.' },
  { pv:'come up', mean:'arise', ru:'возникать, появляться', ex:'A problem came up.', exru:'Возникла проблема.' },
  { pv:'come up with', mean:'suggest / create', ru:'придумывать', ex:'She came up with a great idea.', exru:'Она придумала отличную идею.' },
  { pv:'count on', mean:'rely', ru:'полагаться на', ex:'You can count on me.', exru:'Ты можешь на меня положиться.' },
  { pv:'cut back', mean:'reduce', ru:'сокращать', ex:'We need to cut back on expenses.', exru:'Нам нужно сократить расходы.' },
  { pv:'cut off', mean:'disconnect', ru:'отключать, отрезать', ex:'They cut off the electricity.', exru:'Они отключили электричество.' },
  { pv:'deal with', mean:'manage', ru:'справляться с, иметь дело с', ex:'She deals with problems easily.', exru:'Она легко справляется с проблемами.' },
  { pv:'do without', mean:'manage without', ru:'обходиться без', ex:'We can do without a car.', exru:'Мы можем обойтись без машины.' },
  { pv:'do over', mean:'redo', ru:'делать заново', ex:'I will do it over.', exru:'Я сделаю это заново.' },
  { pv:'dress up', mean:'wear formal clothes', ru:'наряжаться', ex:'She dressed up for the party.', exru:'Она нарядилась на вечеринку.' },
  { pv:'drop by', mean:'visit briefly', ru:'заходить ненадолго', ex:'Drop by my place later.', exru:'Зайди ко мне позже.' },
  { pv:'drop off', mean:'deliver / fall asleep', ru:'завозить, оставлять; засыпать', ex:'I dropped off the package.', exru:'Я оставил посылку.' },
  { pv:'end up', mean:'finally be', ru:'в итоге оказаться', ex:'He ended up in hospital.', exru:'В итоге он оказался в больнице.' },
  { pv:'fall apart', mean:'break into pieces', ru:'разваливаться', ex:'The old chair fell apart.', exru:'Старый стул развалился.' },
  { pv:'fall behind', mean:'lag', ru:'отставать', ex:'He fell behind the others.', exru:'Он отстал от остальных.' },
  { pv:'fall for', mean:'be tricked / fall in love', ru:'влюбляться; попадаться на уловку', ex:'He fell for her smile.', exru:'Он влюбился в её улыбку.' },
  { pv:'figure out', mean:'understand', ru:'понимать, разгадывать', ex:'I cannot figure out this problem.', exru:'Я не могу разгадать эту задачу.' },
  { pv:'fill in', mean:'complete', ru:'заполнять (пропуски)', ex:'Fill in the blanks.', exru:'Заполни пропуски.' },
  { pv:'fill out', mean:'complete (a form)', ru:'заполнять (форму)', ex:'Please fill out the form.', exru:'Пожалуйста, заполни форму.' },
  { pv:'fill up', mean:'make full', ru:'наполнять до краёв', ex:'Fill up the bottle.', exru:'Наполни бутылку.' },
  { pv:'find out', mean:'discover', ru:'узнавать, выяснять', ex:'I found out the truth.', exru:'Я узнал правду.' },
  { pv:'get along', mean:'have good relations', ru:'ладить (с кем-то)', ex:'We get along well.', exru:'Мы хорошо ладим.' },
  { pv:'get away', mean:'escape', ru:'уезжать, убегать', ex:'Let us get away for the weekend.', exru:'Давай уедем на выходные.' },
  { pv:'get back', mean:'return', ru:'возвращаться', ex:'I got back late.', exru:'Я вернулся поздно.' },
  { pv:'get by', mean:'survive', ru:'обходиться, выживать', ex:'We get by on one salary.', exru:'Мы живём на одну зарплату.' },
  { pv:'get in', mean:'enter', ru:'входить, заходить', ex:'Get in the car.', exru:'Садись в машину.' },
  { pv:'get off', mean:'leave (a vehicle)', ru:'выходить (из транспорта)', ex:'Get off at the next stop.', exru:'Выходи на следующей остановке.' },
  { pv:'get on', mean:'board / progress', ru:'садиться (в транспорт)', ex:'Get on the bus.', exru:'Садись в автобус.' },
  { pv:'get out', mean:'leave', ru:'выходить, выбираться', ex:'Get out of here!', exru:'Убирайся отсюда!' },
  { pv:'get over', mean:'recover', ru:'оправляться от', ex:'He got over his illness.', exru:'Он поправился после болезни.' },
  { pv:'get rid of', mean:'remove', ru:'избавляться от', ex:'Get rid of these old papers.', exru:'Избавься от этих старых бумаг.' },
  { pv:'get together', mean:'meet', ru:'встречаться', ex:'Let us get together this weekend.', exru:'Давай встретимся в эти выходные.' },
  { pv:'give away', mean:'donate / reveal', ru:'отдавать даром; выдавать (секрет)', ex:'He gave away his old bike.', exru:'Он отдал свой старый велосипед даром.' },
  { pv:'give back', mean:'return', ru:'возвращать', ex:'Give back my book.', exru:'Верни мою книгу.' },
  { pv:'give in', mean:'surrender', ru:'сдаваться', ex:'Do not give in!', exru:'Не сдавайся!' },
  { pv:'give up', mean:'quit', ru:'бросать, отказываться', ex:'He gave up smoking.', exru:'Он бросил курить.' },
  { pv:'go ahead', mean:'proceed', ru:'продолжать (с разрешения)', ex:'Go ahead, I am listening.', exru:'Продолжай, я слушаю.' },
  { pv:'go away', mean:'leave', ru:'уходить', ex:'Go away!', exru:'Уходи!' },
  { pv:'go back', mean:'return', ru:'возвращаться назад', ex:'Go back to your room.', exru:'Вернись в свою комнату.' },
  { pv:'go on', mean:'continue', ru:'продолжаться', ex:'The meeting went on for hours.', exru:'Совещание длилось часами.' },
  { pv:'go out', mean:'leave home / date', ru:'выходить из дома; встречаться', ex:'We go out every Friday.', exru:'Мы выходим куда-нибудь каждую пятницу.' },
  { pv:'go over', mean:'review', ru:'пересматривать', ex:'Let us go over the text.', exru:'Давай пересмотрим текст.' },
  { pv:'grow up', mean:'become an adult', ru:'вырастать, взрослеть', ex:'Children grow up fast.', exru:'Дети быстро растут.' },
  { pv:'hand in', mean:'submit', ru:'сдавать (работу)', ex:'Hand in your homework.', exru:'Сдай домашнюю работу.' },
  { pv:'hand out', mean:'distribute', ru:'раздавать', ex:'Hand out the tests, please.', exru:'Раздай тесты, пожалуйста.' },
  { pv:'hang out', mean:'spend time', ru:'проводить время, тусоваться', ex:'We hang out together.', exru:'Мы проводим время вместе.' },
  { pv:'hang up', mean:'end a call', ru:'класть трубку', ex:'Hang up the phone.', exru:'Положи трубку.' },
  { pv:'hold on', mean:'wait', ru:'подождать (по телефону)', ex:'Hold on a moment.', exru:'Подожди минутку.' },
  { pv:'hold up', mean:'delay / rob', ru:'задерживать; грабить', ex:'The traffic held us up.', exru:'Пробка нас задержала.' },
  { pv:'hurry up', mean:'move faster', ru:'поторопиться', ex:'Hurry up, we are late!', exru:'Торопись, мы опаздываем!' },
  { pv:'keep on', mean:'continue', ru:'продолжать', ex:'Keep on trying!', exru:'Продолжай стараться!' },
  { pv:'keep up', mean:'maintain', ru:'поддерживать (темп, уровень)', ex:'Keep up with the class.', exru:'Держись на уровне класса.' },
  { pv:'kick out', mean:'force to leave', ru:'выгонять, выкидывать', ex:'They kicked him out.', exru:'Его выгнали.' },
  { pv:'knock out', mean:'make unconscious', ru:'вырубать (ударом)', ex:'The boxer knocked him out.', exru:'Боксёр вырубил его.' },
  { pv:'let down', mean:'disappoint', ru:'подводить, разочаровывать', ex:'Do not let me down.', exru:'Не подведи меня.' },
  { pv:'let in', mean:'allow to enter', ru:'впускать', ex:'Let the cat in.', exru:'Впусти кошку.' },
  { pv:'look after', mean:'take care of', ru:'присматривать за', ex:'I look after my sister.', exru:'Я присматриваю за сестрой.' },
  { pv:'look at', mean:'examine', ru:'смотреть на', ex:'Look at the blackboard.', exru:'Посмотри на доску.' },
  { pv:'look for', mean:'search', ru:'искать', ex:'I am looking for my keys.', exru:'Я ищу свои ключи.' },
  { pv:'look forward to', mean:'anticipate', ru:'с нетерпением ждать', ex:'I look forward to the holidays.', exru:'Я с нетерпением жду каникулы.' },
  { pv:'look into', mean:'investigate', ru:'расследовать, изучать', ex:'We will look into the problem.', exru:'Мы изучим эту проблему.' },
  { pv:'look out', mean:'be careful', ru:'быть осторожным', ex:'Look out! A car is coming!', exru:'Осторожно! Машина едет!' },
  { pv:'look up', mean:'search for info', ru:'искать информацию; искать в словаре', ex:'Look up this word.', exru:'Посмотри это слово в словаре.' },
  { pv:'make up', mean:'invent / reconcile', ru:'придумывать; мириться', ex:'He made up a story.', exru:'Он придумал историю.' },
  { pv:'mix up', mean:'confuse', ru:'путать', ex:'Do not mix up these words.', exru:'Не путай эти слова.' },
  { pv:'move on', mean:'continue', ru:'двигаться дальше', ex:'Let us move on to the next topic.', exru:'Давай перейдём к следующей теме.' },
  { pv:'pass away', mean:'die', ru:'умирать', ex:'His grandfather passed away.', exru:'Его дедушка умер.' },
  { pv:'pass out', mean:'faint', ru:'терять сознание', ex:'She passed out from hunger.', exru:'Она потеряла сознание от голода.' },
  { pv:'pick out', mean:'choose', ru:'выбирать', ex:'Pick out a nice dress.', exru:'Выбери красивое платье.' },
  { pv:'pick up', mean:'collect / lift', ru:'поднимать; забирать', ex:'Pick up the book, please.', exru:'Подними книгу, пожалуйста.' },
  { pv:'point out', mean:'indicate', ru:'указывать на', ex:'He pointed out my mistake.', exru:'Он указал на мою ошибку.' },
  { pv:'put away', mean:'store', ru:'убирать на место', ex:'Put away your toys.', exru:'Убери свои игрушки.' },
  { pv:'put off', mean:'postpone', ru:'откладывать', ex:'Do not put off your homework.', exru:'Не откладывай домашнюю работу.' }
];

const DAYS_DATA = [
  { day:'Monday', ru:'Понедельник', emoji:'🌙', grad:'linear-gradient(135deg,#9db89a,#5f7a54)', origin:'Monday происходит от древнеанглийского Mōnandæg — «день Луны».',
    exprs:[['on Monday','в понедельник'],['this Monday','в этот понедельник'],['next Monday','в следующий понедельник'],['last Monday','в прошлый понедельник'],['every Monday','каждый понедельник'],['by Monday','к понедельнику'],['from Monday','с понедельника'],['a Monday morning','в понедельник утром'],['a case of the Mondays','хандра, упадок сил в начале недели']],
    examples:[['I have a meeting on Monday.','У меня встреча в понедельник.'],['Let’s start the new project next Monday.','Давай начнём новый проект в следующий понедельник.'],['I always feel a bit tired on Mondays.','По понедельникам я всегда немного устаю.']],
    vocab:[['Monday blues','хандра в начале недели'],['a fresh start','новый старт'],['to get back to work','вернуться к работе'],['to set the week’s goals','поставить цели на неделю'],['a busy Monday','загруженный понедельник'],['a productive Monday','продуктивный понедельник']] },
  { day:'Tuesday', ru:'Вторник', emoji:'♂️', grad:'linear-gradient(135deg,#d98c8c,#8f4f4f)', origin:'Tuesday происходит от древнеанглийского Tīwesdæg — «день Тюра» (Tiw/Týr — бог войны, как римский Марс).',
    exprs:[['on Tuesday','во вторник'],['by Tuesday','к вторнику'],['from Tuesday','со вторника'],['every Tuesday','каждый вторник'],['next Tuesday','в следующий вторник'],['last Tuesday','в прошлый вторник'],['a typical Tuesday','обычный вторник'],['Tuesday meeting','встреча во вторник']],
    examples:[['I have a meeting on Tuesday.','У меня встреча во вторник.'],['We go to the gym every Tuesday.','Мы ходим в зал каждый вторник.'],['Let’s catch up next Tuesday.','Давай увидимся в следующий вторник.']],
    vocab:[['Tuesday routine','вторничная рутина'],['Tuesday mood','настроение во вторник'],['a busy Tuesday','загруженный вторник'],['a productive Tuesday','продуктивный вторник'],['to look forward to Tuesday','ждать вторника с нетерпением']] },
  { day:'Wednesday', ru:'Среда', emoji:'🦉', grad:'linear-gradient(135deg,#9db89a,#6b7f5e)', origin:'Wednesday происходит от древнеанглийского Wōdnesdæg — «день Одина», бога мудрости, знаний, путешествий и общения.',
    exprs:[['on Wednesday','в среду'],['by Wednesday','к среде'],['from Wednesday','со среды'],['every Wednesday','каждую среду'],['next Wednesday','в следующую среду'],['last Wednesday','в прошлую среду'],['a midweek meeting','встреча в середине недели (в среду)'],['a Wednesday slot','временной слот в среду']],
    examples:[['I have a meeting on Wednesday.','У меня встреча в среду.'],['Let’s meet this Wednesday.','Давай увидимся в эту среду.'],['The project is due by Wednesday.','Проект нужно сдать к среде.']],
    vocab:[['midweek','середина недели'],['hump day','«перевалочный день» (середина рабочей недели)'],['midweek motivation','поддержка и энергия в середине недели'],['the midweek slump','спад сил в середине недели']] },
  { day:'Thursday', ru:'Четверг', emoji:'⚡', grad:'linear-gradient(135deg,#9db89a,#5f7a54)', origin:'Thursday происходит от древнеанглийского Þūnresdæg — «день Тора». Thor — бог грома и молний в германо-скандинавской мифологии.',
    exprs:[['on Thursday','в четверг'],['by Thursday','к четвергу'],['from Thursday','с четверга'],['until Thursday','до четверга (включительно)'],['every Thursday','каждый четверг'],['next Thursday','в следующий четверг'],['last Thursday','в прошлый четверг'],['a Thursday evening','вечер четверга'],['a typical Thursday','обычный четверг']],
    examples:[['I have a meeting on Thursday.','У меня встреча в четверг.'],['We’re leaving on Thursday.','Мы уезжаем в четверг.'],['Let’s meet this Thursday.','Давай встретимся в этот четверг.']],
    vocab:[['Thursday routine','четверговая рутина'],['midweek','середина недели (ср–чт)'],['the coming Thursday','предстоящий четверг'],['a busy Thursday','загруженный четверг'],['a relaxed Thursday','спокойный четверг']] },
  { day:'Friday', ru:'Пятница', emoji:'🌸', grad:'linear-gradient(135deg,#e8a2b8,#b85c7e)', origin:'Friday происходит от древнеанглийского Frigedæg — «день богини Фригг». Фригг — богиня любви, красоты и плодородия (соответствует Венере).',
    exprs:[['on Friday','в пятницу'],['by Friday','к пятнице'],['from Friday','с пятницы'],['every Friday','каждую пятницу'],['next Friday','в следующую пятницу'],['last Friday','в прошлую пятницу'],['a case of the Fridays','предвкушение выходных, расслабленное настроение'],['TGIF (Thank God It’s Friday!)','Слава Богу, пятница!']],
    examples:[['I have a meeting on Friday.','У меня встреча в пятницу.'],['Let’s meet up this Friday.','Давай увидимся в эту пятницу.'],['I’m so happy it’s Friday!','Я так рад(а), что сегодня пятница!']],
    vocab:[['Friday feeling','радостное предвкушение выходных'],['Friday night','вечер пятницы'],['casual Friday','неформальный дресс-код (обычно на работе)'],['Friday treat','небольшое вознаграждение в конце недели'],['Friday vibes','«пятничное настроение», ощущение свободы']] },
  { day:'Saturday', ru:'Суббота', emoji:'🪐', grad:'linear-gradient(135deg,#b8a6d9,#7a68a6)', origin:'Saturday происходит от древнеанглийского Sæturnesdæg — «день Сатурна». Он связан с планетой Saturn (Сатурн) и римским богом Сатурном.',
    exprs:[['on Saturday','в субботу'],['this Saturday','в эту субботу'],['next Saturday','в следующую субботу'],['last Saturday','в прошлую субботу'],['every Saturday','каждую субботу'],['by Saturday','к субботе'],['a Saturday plan','планы на субботу'],['a lazy Saturday','спокойная, расслабленная суббота'],['a busy Saturday','насыщенная суббота']],
    examples:[['I’m meeting friends on Saturday.','Я встречаюсь с друзьями в субботу.'],['We’re going on a trip this Saturday.','Мы едем в поездку в эту субботу.'],['I usually take it easy on Saturdays.','Обычно я расслабляюсь по субботам.']],
    vocab:[['weekend','выходные'],['to sleep in','подольше поспать'],['a day off','выходной'],['to unwind','расслабиться, отдохнуть'],['leisure time','свободное время'],['to recharge','восстановить силы'],['house chores','домашние дела']] },
  { day:'Sunday', ru:'Воскресенье', emoji:'☀️', grad:'linear-gradient(135deg,#d9b26a,#a67c3a)', origin:'Sunday происходит от древнеанглийского Sunnandæg — «день Солнца». Он связан с Солнцем (англ. the Sun).',
    exprs:[['on Sunday','в воскресенье'],['this Sunday','в это воскресенье'],['next Sunday','в следующее воскресенье'],['last Sunday','в прошлое воскресенье'],['every Sunday','каждое воскресенье'],['by Sunday','к воскресенью'],['until Sunday','до воскресенья (включительно)'],['from Sunday','с воскресенья'],['a lazy Sunday','ленивое воскресенье (день отдыха)'],['a Sunday stroll','воскресная прогулка']],
    examples:[['We’re having a family dinner on Sunday.','В воскресенье у нас семейный ужин.'],['Let’s go for a walk this Sunday.','Давай сходим на прогулку в это воскресенье.'],['I usually do nothing special on Sundays.','Обычно по воскресеньям я не делаю ничего особенного.']],
    vocab:[['a day off','выходной'],['a weekend','выходные'],['rest','отдых'],['relaxation','расслабление'],['recharge','восстановление сил'],['a fresh start','новый старт']] }
];

const RESTAURANT_GROUPS = [
  { title:'📅 Бронирование столика', items:[
    ['I’d like to book a table.','Я хотела бы забронировать столик.'],['I have a reservation.','У меня забронирован столик.'],['Do you have a table available?','У вас есть свободный столик?'],['How long is the wait?','Сколько нужно ждать?'],['What time do you close?','Во сколько вы закрываетесь?'] ] },
  { title:'🪑 Выбор столика', items:[
    ['A table for two, please.','Столик на двоих, пожалуйста.'],['There are four of us.','Нас четверо.'],['Can we sit outside?','Можно сесть на улице?'],['Can we sit inside?','Можно сесть внутри?'],['Could we sit by the window?','Можно сесть у окна?'],['Is this table taken?','Этот столик занят?'],['Can we move to another table?','Можно пересесть за другой столик?'] ] },
  { title:'📖 Меню и удобства', items:[
    ['Can I see the menu?','Можно посмотреть меню?'],['Do you have a menu in English?','У вас есть меню на английском?'],['Could we have another menu?','Можно ещё одно меню?'],['Is the kitchen still open?','Кухня ещё работает?'],['Do you serve breakfast?','Вы подаёте завтраки?'],['We’re waiting for someone.','Мы кое-кого ждём.'],['I’m on my own.','Я одна.'],['Do you have Wi-Fi?','У вас есть Wi-Fi?'] ] },
  { title:'👨‍🍳 Рекомендации и выбор', items:[
    ['What do you recommend?','Что вы рекомендуете?'],['What’s today’s special?','Какое сегодня блюдо дня?'],['What’s your most popular dish?','Какое у вас самое популярное блюдо?'],['What’s in this dish?','Что входит в состав этого блюда?'] ] },
  { title:'🍽 Особенности блюда', items:[
    ['Is it spicy?','Это острое?'],['Is it served hot or cold?','Это подаётся горячим или холодным?'],['Is this a large portion?','Это большая порция?'],['Do you have vegetarian options?','У вас есть вегетарианские блюда?'] ] },
  { title:'📝 Оформление заказа', items:[
    ['I’m ready to order.','Я готова сделать заказ.'],['I need a few more minutes.','Мне нужно ещё несколько минут.'],['I’ll have this, please.','Мне вот это, пожалуйста.'],['I’d like the chicken.','Я бы хотела курицу.'],['I’ll have the same.','Мне то же самое.'] ] },
  { title:'🧅 Пожелания и ограничения', items:[
    ['Can I have it without onions?','Можно без лука?'],['Could I have the sauce on the side?','Можно соус отдельно?'],['Can I have extra cheese?','Можно побольше сыра?'],['I’m allergic to nuts.','У меня аллергия на орехи.'],['Does this contain dairy?','Здесь есть молочные продукты?'],['Could you make it less salty?','Можно сделать менее солёным?'],['That’s all for now.','Пока это всё.'] ] },
  { title:'🔍 Уточнения заказа', items:[
    ['I’d like to order now.','Я готов(а) сделать заказ сейчас.'],['Could we have a few more minutes?','Можно нам ещё несколько минут?'],['What is this dish made of?','Из чего это блюдо?'],['Is it homemade?','Это домашнее блюдо?'],['Can I have it spicy?','Можно поострее?'],['Can I have it less spicy?','Можно менее острое?'],['Could I have extra cheese on top?','Можно побольше сыра сверху?'],['Can I have the dressing on the side?','Можно заправку отдельно?'],['Do you have sugar-free options?','У вас есть варианты без сахара?'],['Could I see the wine list?','Можно карту вин?'],['I’d like a small portion.','Я бы хотел(а) маленькую порцию.'],['Could I have it grilled instead of fried?','Можно это на гриле, а не жареное?'],['Is breakfast served all day?','Завтраки подают весь день?'],['Do you have children’s portions?','У вас есть детские порции?'],['Can I order it without garlic?','Можно без чеснока?'],['Could I have more time to decide?','Можно ещё время подумать?'],['Could you suggest a good dessert?','Что вы посоветуете на десерт?'],['I’d like to book a table for tomorrow.','Я бы хотел(а) забронировать столик на завтра.'],['Is the terrace open?','Терраса открыта?'],['Could we have one bill, please?','Можно один счёт, пожалуйста?'] ] },
  { title:'😋 Во время еды', items:[
    ['It’s delicious!','Это очень вкусно!'],['This is really good.','Это действительно вкусно.'],['I’m really enjoying it.','Мне очень нравится.'],['It tastes amazing.','Это потрясающе на вкус.'],['The portion is perfect.','Порция идеальная.'] ] },
  { title:'🍞 Попросить что-то ещё', items:[
    ['Could I have some more bread, please?','Можно ещё немного хлеба?'],['Could I get some extra sauce?','Можно ещё соуса?'],['Can I have some more water?','Можно ещё воды?'],['Could you bring some napkins, please?','Не могли бы вы принести салфетки?'],['Can we have some cutlery, please?','Можно нам столовые приборы?'] ] },
  { title:'⚠️ Если что-то не так', items:[
    ['Excuse me, there seems to be a mistake.','Извините, кажется, здесь ошибка.'],['It’s a bit too salty.','Это немного пересолено.'],['It’s not hot enough.','Это недостаточно горячее.'],['I didn’t order this.','Я это не заказывала.'],['Could I have it without…?','Можно это без…?'],['I’d like to exchange this, please.','Я бы хотела заменить это, пожалуйста.'],['I’m allergic to…','У меня аллергия на…'],['Can you remove this ingredient?','Можете убрать этот ингредиент?'],['This isn’t what I ordered.','Это не то, что я заказывала.'],['Could you check my order?','Не могли бы вы проверить мой заказ?'] ] },
  { title:'💳 Оплата', items:[
    ['Could we have the bill, please?','Можно счёт, пожалуйста?'],['Can I pay by card?','Можно оплатить картой?'],['Can I pay in cash?','Можно оплатить наличными?'],['Do you accept contactless payments?','Вы принимаете бесконтактную оплату?'],['Can we split the bill?','Можно разделить счёт?'],['Is service included?','Обслуживание включено в счёт?'],['Keep the change.','Сдачи не нужно.'],['Could I have a receipt?','Можно чек?'] ] },
  { title:'☕ Напитки', items:[
    ['Could I have some water?','Можно воды?'],['Still or sparkling water?','Воду без газа или с газом?'],['Could I have a cup of coffee?','Можно чашку кофе?'],['Do you have decaf?','У вас есть кофе без кофеина?'],['Could I have a glass of wine?','Можно бокал вина?'] ] },
  { title:'🍰 Десерты', items:[
    ['What desserts do you have?','Какие у вас есть десерты?'],['Could I see the dessert menu?','Можно меню десертов?'],['I’ll have a piece of cake.','Мне кусочек торта.'],['Can we share a dessert?','Можно один десерт на двоих?'] ] },
  { title:'🛍 Еда на вынос', items:[
    ['Can I get this to go?','Можно это с собой?'],['Could you pack this up for me?','Не могли бы вы упаковать это с собой?'],['For here, please.','Я буду есть здесь.'] ] }
];

const VOCAB_POSTERS = [
  { id:'vocab-give', emoji:'🎁', group:'Сочетания слов', title_en:'Give', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#5aa9e6,#3f7fbf)', items:[
    { w:'give advice', ru:'давать совет', ex:'Ask a teacher to give you advice.', exru:'Попроси учителя дать тебе совет.' },
    { w:'give permission', ru:'давать разрешение', ex:'Mum gave permission to go out.', exru:'Мама разрешила выйти.' },
    { w:'give a chance', ru:'давать шанс', ex:'Give him a chance!', exru:'Дай ему шанс!' },
    { w:'give an answer', ru:'давать ответ', ex:'Give a short answer.', exru:'Дай короткий ответ.' },
    { w:'give a reason', ru:'называть причину', ex:'Give a good reason.', exru:'Назови вескую причину.' },
    { w:'give a smile', ru:'улыбаться, дарить улыбку', ex:'She gave a smile and waved.', exru:'Она улыбнулась и помахала.' }
  ]},
  { id:'vocab-make', emoji:'🔨', group:'Сочетания слов', title_en:'Make', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#e8a33d,#c47a1c)', items:[
    { w:'make a decision', ru:'принимать решение', ex:'It was hard to make a decision.', exru:'Было трудно принять решение.' },
    { w:'make a mistake', ru:'совершать ошибку', ex:'Everybody makes mistakes.', exru:'Все совершают ошибки.' },
    { w:'make money', ru:'зарабатывать деньги', ex:'He makes money online.', exru:'Он зарабатывает в интернете.' },
    { w:'make friends', ru:'заводить друзей', ex:'She makes friends easily.', exru:'Она легко заводит друзей.' },
    { w:'make a difference', ru:'иметь значение, менять к лучшему', ex:'Your help made a difference.', exru:'Твоя помощь всё изменила.' },
    { w:'make sense', ru:'иметь смысл', ex:'That makes sense now.', exru:'Теперь это имеет смысл.' },
    { w:'make sure', ru:'убедиться', ex:'Make sure the door is locked.', exru:'Убедись, что дверь заперта.' },
    { w:'make an effort', ru:'прилагать усилие', ex:'Make an effort to be on time.', exru:'Постарайся приходить вовремя.' }
  ] },
  { id:'vocab-do', emoji:'🛠️', group:'Сочетания слов', title_en:'Do', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#7ac74f,#4c956c)', items:[
    { w:'do homework', ru:'делать домашнее задание', ex:'I do my homework after dinner.', exru:'Я делаю домашку после ужина.' },
    { w:'do the dishes', ru:'мыть посуду', ex:'Can you do the dishes?', exru:'Можешь помыть посуду?' },
    { w:'do the shopping', ru:'ходить за покупками', ex:'We do the shopping on Sunday.', exru:'Мы ходим за покупками в воскресенье.' },
    { w:'do sports', ru:'заниматься спортом', ex:'I do sports twice a week.', exru:'Я занимаюсь спортом дважды в неделю.' },
    { w:'do your best', ru:'делать всё возможное', ex:'Just do your best.', exru:'Просто сделай всё, что можешь.' },
    { w:'do harm', ru:'вредить', ex:'Too much sugar does harm.', exru:'Слишком много сахара вредит.' },
    { w:'do a favour', ru:'оказывать услугу', ex:'Could you do me a favour?', exru:'Не мог бы ты оказать мне услугу?' },
    { w:'do research', ru:'проводить исследование', ex:'They do research on sleep.', exru:'Они исследуют сон.' }
  ] },
  { id:'vocab-take', emoji:'✋', group:'Сочетания слов', title_en:'Take', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#b07cc6,#7d5590)', items:[
    { w:'take a shower', ru:'принимать душ', ex:'I take a shower every morning.', exru:'Я принимаю душ каждое утро.' },
    { w:'take a break', ru:'сделать перерыв', ex:'Let us take a short break.', exru:'Давай сделаем короткий перерыв.' },
    { w:'take part', ru:'участвовать', ex:'She took part in the contest.', exru:'Она участвовала в конкурсе.' },
    { w:'take care of', ru:'заботиться о', ex:'Take care of your health.', exru:'Заботься о своём здоровье.' },
    { w:'take notes', ru:'записывать, конспектировать', ex:'Take notes during the lesson.', exru:'Записывай во время урока.' },
    { w:'take a photo', ru:'фотографировать', ex:'He took a photo of the sea.', exru:'Он сфотографировал море.' },
    { w:'take your time', ru:'не спешить', ex:'Take your time, no rush.', exru:'Не спеши, время есть.' },
    { w:'take place', ru:'происходить', ex:'The meeting takes place on Friday.', exru:'Встреча проходит в пятницу.' }
  ] },
  { id:'vocab-have', emoji:'🤲', group:'Сочетания слов', title_en:'Have', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#e07a5f,#b5563c)', items:[
    { w:'have breakfast', ru:'завтракать', ex:'I have breakfast at eight.', exru:'Я завтракаю в восемь.' },
    { w:'have a rest', ru:'отдыхать', ex:'Have a rest after work.', exru:'Отдохни после работы.' },
    { w:'have a look', ru:'взглянуть', ex:'Have a look at this photo.', exru:'Взгляни на эту фотографию.' },
    { w:'have fun', ru:'веселиться', ex:'We had fun at the party.', exru:'Мы повеселились на вечеринке.' },
    { w:'have a problem', ru:'иметь проблему', ex:'I have a problem with my phone.', exru:'У меня проблема с телефоном.' },
    { w:'have a talk', ru:'поговорить', ex:'Let us have a talk about it.', exru:'Давай поговорим об этом.' },
    { w:'have an idea', ru:'иметь идею', ex:'I have an idea!', exru:'У меня есть идея!' },
    { w:'have a cold', ru:'простудиться', ex:'She has a cold this week.', exru:'Она простужена на этой неделе.' }
  ] },
  { id:'vocab-get', emoji:'🎯', group:'Сочетания слов', title_en:'Get', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#5aa9e6,#3f7fbf)', items:[
    { w:'get ready', ru:'готовиться', ex:'Get ready for school.', exru:'Собирайся в школу.' },
    { w:'get married', ru:'жениться, выходить замуж', ex:'They got married in June.', exru:'Они поженились в июне.' },
    { w:'get lost', ru:'заблудиться', ex:'We got lost in the old town.', exru:'Мы заблудились в старом городе.' },
    { w:'get used to', ru:'привыкать к', ex:'I got used to the noise.', exru:'Я привык к шуму.' },
    { w:'get in touch', ru:'связываться', ex:'Get in touch next week.', exru:'Свяжись на следующей неделе.' },
    { w:'get better', ru:'становиться лучше, выздоравливать', ex:'She is getting better.', exru:'Она поправляется.' },
    { w:'get a job', ru:'найти работу', ex:'He got a job in a cafe.', exru:'Он нашёл работу в кафе.' },
    { w:'get rid of', ru:'избавляться от', ex:'Get rid of old clothes.', exru:'Избавься от старой одежды.' }
  ] },
  { id:'vocab-pay', emoji:'💸', group:'Сочетания слов', title_en:'Pay', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#c9a227,#8f6f0e)', items:[
    { w:'pay attention', ru:'быть внимательным', ex:'Pay attention to the details.', exru:'Обращай внимание на детали.' },
    { w:'pay a visit', ru:'наносить визит', ex:'We paid a visit to my aunt.', exru:'Мы навестили мою тётю.' },
    { w:'pay in cash', ru:'платить наличными', ex:'Can I pay in cash?', exru:'Можно заплатить наличными?' },
    { w:'pay by card', ru:'платить картой', ex:'I always pay by card.', exru:'Я всегда плачу картой.' },
    { w:'pay the bill', ru:'оплачивать счёт', ex:'Let me pay the bill.', exru:'Позволь мне оплатить счёт.' },
    { w:'pay back', ru:'вернуть долг', ex:'I will pay you back on Friday.', exru:'Я верну тебе в пятницу.' },
    { w:'pay respect', ru:'проявлять уважение', ex:'We paid respect to the teacher.', exru:'Мы выразили уважение учителю.' }
  ] },
  { id:'vocab-go', emoji:'🚶', group:'Сочетания слов', title_en:'Go', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#5aa9e6,#3f7fbf)', items:[
    { w:'go shopping', ru:'ходить за покупками', ex:'We go shopping on Saturdays.', exru:'Мы ходим за покупками по субботам.' },
    { w:'go for a walk', ru:'идти гулять', ex:'Let us go for a walk.', exru:'Давай пойдём гулять.' },
    { w:'go on holiday', ru:'ехать в отпуск', ex:'They go on holiday in July.', exru:'Они едут в отпуск в июле.' },
    { w:'go to bed', ru:'ложиться спать', ex:'I go to bed at eleven.', exru:'Я ложусь спать в одиннадцать.' },
    { w:'go out', ru:'выходить из дома, гулять', ex:'We went out last night.', exru:'Мы гуляли вчера вечером.' },
    { w:'go by bus', ru:'ехать на автобусе', ex:'I go to work by bus.', exru:'Я езжу на работу на автобусе.' },
    { w:'go wrong', ru:'пойти не так', ex:'Something went wrong.', exru:'Что-то пошло не так.' },
    { w:'go on', ru:'продолжать', ex:'Please go on with your story.', exru:'Продолжай свой рассказ.' }
  ] },
  { id:'vocab-come', emoji:'🚪', group:'Сочетания слов', title_en:'Come', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#7ac74f,#4c956c)', items:[
    { w:'come back', ru:'возвращаться', ex:'Come back soon!', exru:'Возвращайся скорее!' },
    { w:'come in', ru:'входить', ex:'Come in, please.', exru:'Входите, пожалуйста.' },
    { w:'come from', ru:'быть родом из', ex:'I come from Russia.', exru:'Я из России.' },
    { w:'come true', ru:'сбываться (о мечте)', ex:'Her dream came true.', exru:'Её мечта сбылась.' },
    { w:'come across', ru:'случайно наткнуться', ex:'I came across an old photo.', exru:'Я случайно наткнулся на старое фото.' },
    { w:'come over', ru:'заходить в гости', ex:'Come over for tea.', exru:'Заходи на чай.' },
    { w:'come up with', ru:'придумать (идею)', ex:'He came up with a good plan.', exru:'Он придумал хороший план.' },
    { w:'come along', ru:'идти вместе', ex:'Why don’t you come along?', exru:'Почему бы тебе не пойти с нами?' }
  ] },
  { id:'vocab-catch', emoji:'🧤', group:'Сочетания слов', title_en:'Catch', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#e8a33d,#c47a1c)', items:[
    { w:'catch a bus', ru:'успеть на автобус', ex:'We caught the last bus.', exru:'Мы успели на последний автобус.' },
    { w:'catch a cold', ru:'простудиться', ex:'Wear a coat or you will catch a cold.', exru:'Надень куртку, а то простудишься.' },
    { w:'catch up with', ru:'догнать; наверстать', ex:'I need to catch up with my work.', exru:'Мне нужно наверстать работу.' },
    { w:'catch your eye', ru:'привлечь внимание', ex:'The red dress caught my eye.', exru:'Красное платье привлекло моё внимание.' },
    { w:'catch fire', ru:'загореться', ex:'The car caught fire.', exru:'Машина загорелась.' },
    { w:'catch a glimpse', ru:'мельком увидеть', ex:'I caught a glimpse of the sea.', exru:'Я мельком увидел море.' },
    { w:'catch someone’s attention', ru:'привлечь чьё-то внимание', ex:'The headline caught my attention.', exru:'Заголовок привлёк моё внимание.' }
  ] },
  { id:'vocab-hold', emoji:'🤲', group:'Сочетания слов', title_en:'Hold', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#b07cc6,#7d5590)', items:[
    { w:'hold a meeting', ru:'проводить встречу', ex:'We hold a meeting every Monday.', exru:'Мы проводим встречу каждый понедельник.' },
    { w:'hold on', ru:'подождать (на линии)', ex:'Hold on a moment, please.', exru:'Подождите минутку, пожалуйста.' },
    { w:'hold your breath', ru:'затаить дыхание', ex:'Hold your breath and count to ten.', exru:'Задержи дыхание и сосчитай до десяти.' },
    { w:'hold hands', ru:'держаться за руки', ex:'They held hands all evening.', exru:'Они весь вечер держались за руки.' },
    { w:'hold a record', ru:'удерживать рекорд', ex:'She holds the world record.', exru:'Она держит мировой рекорд.' },
    { w:'hold a competition', ru:'проводить соревнование', ex:'The school holds a competition in May.', exru:'Школа проводит соревнование в мае.' },
    { w:'hold true', ru:'оставаться верным', ex:'The rule still holds true.', exru:'Правило по-прежнему верно.' }
  ] },
  { id:'vocab-lose', emoji:'💨', group:'Сочетания слов', title_en:'Lose', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#e07a5f,#b5563c)', items:[
    { w:'lose weight', ru:'худеть', ex:'He wants to lose weight.', exru:'Он хочет похудеть.' },
    { w:'lose your way', ru:'заблудиться', ex:'We lost our way in the woods.', exru:'Мы заблудились в лесу.' },
    { w:'lose your temper', ru:'выйти из себя', ex:'Do not lose your temper.', exru:'Не выходи из себя.' },
    { w:'lose time', ru:'терять время', ex:'Do not lose time on it.', exru:'Не теряй на это время.' },
    { w:'lose a match', ru:'проиграть матч', ex:'Our team lost the match.', exru:'Наша команда проиграла матч.' },
    { w:'lose interest', ru:'потерять интерес', ex:'He lost interest in chess.', exru:'Он потерял интерес к шахматам.' },
    { w:'lose touch with', ru:'потерять связь с', ex:'I lost touch with my classmates.', exru:'Я потерял связь с одноклассниками.' }
  ] },
  { id:'vocab-miss', emoji:'🎯', group:'Сочетания слов', title_en:'Miss', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#c9a227,#8f6f0e)', items:[
    { w:'miss the bus', ru:'опоздать на автобус', ex:'I missed the bus this morning.', exru:'Я опоздал на автобус утром.' },
    { w:'miss a chance', ru:'упустить шанс', ex:'Do not miss this chance.', exru:'Не упусти этот шанс.' },
    { w:'miss the point', ru:'не понять суть', ex:'You are missing the point.', exru:'Ты не понимаешь сути.' },
    { w:'miss someone', ru:'скучать по кому-то', ex:'I miss my family.', exru:'Я скучаю по семье.' },
    { w:'miss a class', ru:'пропустить занятие', ex:'She missed two classes.', exru:'Она пропустила два занятия.' },
    { w:'miss your stop', ru:'проехать остановку', ex:'I missed my stop.', exru:'Я проехал свою остановку.' },
    { w:'miss a goal', ru:'промахнуться по воротам', ex:'He missed an easy goal.', exru:'Он промахнулся по пустым воротам.' }
  ] },
  { id:'vocab-keep', emoji:'🔒', group:'Сочетания слов', title_en:'Keep', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#6bbf8a,#3f8f5f)', items:[
    { w:'keep quiet', ru:'молчать, держать в тайне', ex:'Keep quiet during the lesson.', exru:'Молчи во время урока.' },
    { w:'keep smiling', ru:'продолжать улыбаться', ex:'Keep smiling!', exru:'Улыбайся дальше!' },
    { w:'keep a secret', ru:'хранить секрет', ex:'I can keep a secret.', exru:'Я умею хранить секреты.' },
    { w:'keep in touch', ru:'поддерживать связь', ex:'Let’s keep in touch.', exru:'Давай поддерживать связь.' },
    { w:'keep your promise', ru:'сдерживать обещание', ex:'Always keep your promise.', exru:'Всегда сдерживай обещание.' },
    { w:'keep trying', ru:'продолжать стараться', ex:'Keep trying and you will win.', exru:'Продолжай стараться — и победишь.' }
  ]},
  { id:'vocab-bring', emoji:'🧳', group:'Сочетания слов', title_en:'Bring', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#f2a65a,#d97742)', items:[
    { w:'bring water', ru:'приносить воду', ex:'Bring some water, please.', exru:'Принеси немного воды, пожалуйста.' },
    { w:'bring food', ru:'приносить еду', ex:'Can you bring food for the picnic?', exru:'Можешь принести еду для пикника?' },
    { w:'bring good news', ru:'приносить хорошие новости', ex:'I bring good news!', exru:'У меня хорошие новости!' },
    { w:'bring your phone', ru:'взять телефон с собой', ex:'Bring your phone to school.', exru:'Возьми телефон в школу.' },
    { w:'bring it back', ru:'принести обратно, вернуть', ex:'Bring it back tomorrow.', exru:'Верни это завтра.' },
    { w:'bring a friend', ru:'привести друга', ex:'Can I bring a friend?', exru:'Можно привести друга?' }
  ]},
  { id:'vocab-turn', emoji:'🔄', group:'Сочетания слов', title_en:'Turn', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#9b8cf2,#6f5fd0)', items:[
    { w:'turn left', ru:'поворачивать налево', ex:'Turn left at the corner.', exru:'Поверни налево у угла.' },
    { w:'turn right', ru:'поворачивать направо', ex:'Turn right after the shop.', exru:'Поверни направо после магазина.' },
    { w:'turn around', ru:'разворачиваться', ex:'Turn around and look at me.', exru:'Развернись и посмотри на меня.' },
    { w:'turn on the light', ru:'включать свет', ex:'Turn on the light, please.', exru:'Включи свет, пожалуйста.' },
    { w:'turn off the TV', ru:'выключать телевизор', ex:'Turn off the TV and read.', exru:'Выключи телевизор и почитай.' },
    { w:'turn back', ru:'возвращаться назад', ex:'We turned back home.', exru:'Мы вернулись домой.' }
  ]},
  { id:'vocab-look', emoji:'🔎', group:'Сочетания слов', title_en:'Look', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#f28bb4,#d15c8a)', items:[
    { w:'look at me', ru:'смотреть на меня', ex:'Look at me, please.', exru:'Посмотри на меня, пожалуйста.' },
    { w:'look carefully', ru:'смотреть внимательно', ex:'Look carefully at the picture.', exru:'Внимательно посмотри на картинку.' },
    { w:'look for a job', ru:'искать работу', ex:'He is looking for a job.', exru:'Он ищет работу.' },
    { w:'look after children', ru:'присматривать за детьми', ex:'She looks after children.', exru:'Она присматривает за детьми.' },
    { w:'look beautiful', ru:'выглядеть красиво', ex:'You look beautiful today!', exru:'Ты сегодня красиво выглядишь!' },
    { w:'look forward to it', ru:'ждать с нетерпением', ex:'I look forward to it.', exru:'Я с нетерпением этого жду.' }
  ]},
  { id:'vocab-run', emoji:'🏃', group:'Сочетания слов', title_en:'Run', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#f2d65a,#d9a441)', items:[
    { w:'run fast', ru:'бегать быстро', ex:'He runs fast.', exru:'Он бегает быстро.' },
    { w:'run away', ru:'убегать', ex:'The cat ran away.', exru:'Кошка убежала.' },
    { w:'run out of time', ru:'не успевать, заканчиваться время', ex:'Hurry, we ran out of time!', exru:'Торопись, у нас вышло время!' },
    { w:'run a business', ru:'вести бизнес', ex:'She runs a small business.', exru:'Она ведёт малый бизнес.' },
    { w:'run a company', ru:'управлять компанией', ex:'He runs a company.', exru:'Он управляет компанией.' },
    { w:'run smoothly', ru:'работать гладко', ex:'Everything runs smoothly.', exru:'Всё работает гладко.' }
  ]},
  { id:'vocab-set', emoji:'🎯', group:'Сочетания слов', title_en:'Set', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#7fd1c0,#3fa08f)', items:[
    { w:'set an alarm', ru:'ставить будильник', ex:'Set an alarm for seven.', exru:'Поставь будильник на семь.' },
    { w:'set a goal', ru:'ставить цель', ex:'Set a goal and reach it.', exru:'Поставь цель и достичь её.' },
    { w:'set a date', ru:'назначать дату', ex:'Let’s set a date for the party.', exru:'Давай назначим дату вечеринки.' },
    { w:'set the table', ru:'сервировать стол', ex:'Please set the table.', exru:'Пожалуйста, накрой на стол.' },
    { w:'set an example', ru:'показывать пример', ex:'Set a good example.', exru:'Показывай хороший пример.' },
    { w:'set a reminder', ru:'ставить напоминание', ex:'Set a reminder on your phone.', exru:'Поставь напоминание в телефоне.' }
  ]},
  { id:'vocab-break', emoji:'💔', group:'Сочетания слов', title_en:'Break', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#f28b8b,#d15c5c)', items:[
    { w:'break a rule', ru:'нарушать правило', ex:'Do not break the rules.', exru:'Не нарушай правила.' },
    { w:'break a promise', ru:'нарушать обещание', ex:'He broke his promise.', exru:'Он нарушил своё обещание.' },
    { w:'break the silence', ru:'нарушать тишину', ex:'He broke the silence with a joke.', exru:'Он нарушил тишину шуткой.' },
    { w:'break the news', ru:'сообщать новость (обычно плохую)', ex:'I hate to break the news.', exru:'Мне жаль сообщать эту новость.' },
    { w:'break a record', ru:'устанавливать рекорд', ex:'She broke the world record.', exru:'Она установила мировой рекорд.' },
    { w:'break into tears', ru:'расплакаться', ex:'She broke into tears.', exru:'Она расплакалась.' }
  ]},
  { id:'vocab-call', emoji:'📞', group:'Сочетания слов', title_en:'Call', title_ru:'Important English Vocabulary', grad:'linear-gradient(135deg,#8bb8f2,#5c86d1)', items:[
    { w:'call me back', ru:'перезвони мне', ex:'Call me back later.', exru:'Перезвони мне позже.' },
    { w:'call a doctor', ru:'вызывать врача', ex:'Call a doctor now!', exru:'Вызови врача сейчас!' },
    { w:'call your parents', ru:'звонить родителям', ex:'Call your parents today.', exru:'Позвони родителям сегодня.' },
    { w:'call for help', ru:'звать на помощь', ex:'Call for help!', exru:'Зови на помощь!' },
    { w:'call it a day', ru:'заканчивать работу на сегодня', ex:'Let’s call it a day.', exru:'Давай закончим на сегодня.' },
    { w:'call someone names', ru:'обзываться', ex:'Do not call people names.', exru:'Не обзывай людей.' }
  ]}
];

const AUX_MATRIX_POSTER = { id:'aux-matrix', emoji:'🧩', group:'Грамматика', title_en:'Auxiliary Verbs by Subject', title_ru:'Вспомогательные глаголы по лицам', grad:'linear-gradient(135deg,#667eea,#764ba2)', items:[
  { w:'I am', ru:'я (есть, сейчас)', ex:'I am at home now.', exru:'Я сейчас дома.' },
  { w:'he / she / it is', ru:'он / она / оно', ex:'She is my sister.', exru:'Она моя сестра.' },
  { w:'you / we / they are', ru:'ты / мы / они', ex:'They are ready.', exru:'Они готовы.' },
  { w:'I was', ru:'я был/была', ex:'I was tired yesterday.', exru:'Я вчера устал(а).' },
  { w:'he / she / it was', ru:'он / она / оно был(а)', ex:'It was cold.', exru:'Было холодно.' },
  { w:'you / we / they were', ru:'ты / мы / они были', ex:'You were right.', exru:'Ты был(а) прав(а).' },
  { w:'I / you / we / they do', ru:'я / ты / мы / они делают', ex:'I do my homework.', exru:'Я делаю домашнюю работу.' },
  { w:'he / she / it does', ru:'он / она / оно делает', ex:'She does exercises every day.', exru:'Она делает зарядку каждый день.' },
  { w:'did (all subjects)', ru:'для всех лиц в прошлом', ex:'Did you see it?', exru:'Ты это видел?' },
  { w:'I / you / we / they have', ru:'я / ты / мы / они имеют', ex:'We have a car.', exru:'У нас есть машина.' },
  { w:'he / she / it has', ru:'он / она / оно имеет', ex:'He has a dog.', exru:'У него есть собака.' },
  { w:'had (all subjects)', ru:'для всех лиц раньше / в прошлом', ex:'She had finished before I came.', exru:'Она закончила раньше, чем я пришёл.' }
]};

const SYNONYM_POSTERS = [
  { id:'syn-happy', emoji:'😊', group:'Синонимы', title_en:'Happy', title_ru:'Синонимы: счастливый, радостный', grad:'linear-gradient(135deg,#7ac74f,#4c956c)', items:[
    { w:'glad', ru:'рад', ex:'I am glad to see you!', exru:'Я рад тебя видеть!' },
    { w:'joyful', ru:'радостный', ex:'It was a joyful day.', exru:'Это был радостный день.' },
    { w:'cheerful', ru:'весёлый, жизнерадостный', ex:'She is a cheerful girl.', exru:'Она весёлая девушка.' },
    { w:'pleased', ru:'довольный', ex:'I am pleased with the result.', exru:'Я доволен результатом.' }
  ]},
  { id:'syn-beautiful', emoji:'💖', group:'Синонимы', title_en:'Beautiful', title_ru:'Синонимы: красивый', grad:'linear-gradient(135deg,#f28bb4,#d15c8a)', items:[
    { w:'pretty', ru:'хорошенькая, милая', ex:'What a pretty dress!', exru:'Какое хорошенькое платье!' },
    { w:'lovely', ru:'прекрасный, милый', ex:'Lovely weather today!', exru:'Прекрасная погода сегодня!' },
    { w:'attractive', ru:'привлекательный', ex:'He is an attractive man.', exru:'Он привлекательный мужчина.' },
    { w:'cute', ru:'милый (о внешности)', ex:'The puppy is cute.', exru:'Щенок такой милый.' }
  ]},
  { id:'syn-good', emoji:'👍', group:'Синонимы', title_en:'Good', title_ru:'Синонимы: хороший', grad:'linear-gradient(135deg,#5aa9e6,#3f7fbf)', items:[
    { w:'great', ru:'отличный', ex:'Great job!', exru:'Отличная работа!' },
    { w:'nice', ru:'хороший, приятный', ex:'Have a nice day!', exru:'Хорошего дня!' },
    { w:'excellent', ru:'превосходный', ex:'An excellent answer!', exru:'Превосходный ответ!' },
    { w:'amazing', ru:'потрясающий', ex:'An amazing story!', exru:'Потрясающая история!' }
  ]}
];

// Новые постеры добавляются в общую сетку (posters-data.js и tables-data.js грузятся раньше).
if (typeof POSTER_CARDS !== 'undefined') {
  VOCAB_POSTERS.forEach(function (p) { POSTER_CARDS.push(p); });
  POSTER_CARDS.push(AUX_MATRIX_POSTER);
  SYNONYM_POSTERS.forEach(function (p) { POSTER_CARDS.push(p); });
}

// Точные первые 10 фраз «выразить мнение» с плаката (остальные 11–50 уже были).
if (typeof PHRASES50 !== 'undefined') {
  PHRASES50.splice(0, 10,
    { en:'I think…', ru:'Я думаю…' },
    { en:'I believe…', ru:'Я считаю…' },
    { en:'In my opinion…', ru:'По моему мнению…' },
    { en:'I feel that…', ru:'Мне кажется, что…' },
    { en:'To me…', ru:'На мой взгляд…' },
    { en:'Personally, I think…', ru:'Лично я считаю…' },
    { en:'From my point of view…', ru:'С моей точки зрения…' },
    { en:'As I see it…', ru:'Как я это вижу…' },
    { en:'It seems to me that…', ru:'Мне кажется, что…' },
    { en:'The way I see it…', ru:'Как по мне…' }
  );
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PHRASAL100: PHRASAL100, DAYS_DATA: DAYS_DATA, RESTAURANT_GROUPS: RESTAURANT_GROUPS, VOCAB_POSTERS: VOCAB_POSTERS };
}
