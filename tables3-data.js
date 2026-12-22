// Patch15: новые таблицы в существующий стиль плакатов (без отдельного экрана).
// Дополняет уже загруженные POSTER_CARDS: расширяет частотность/направления/
// разговорные формы/PUT/связки/синонимы и добавляет два недостающих плаката:
// «25 предлогов» и «Auxiliary words DO/DOES/DID…». Картинки — уменьшенные
// оригиналы со скринов пользователя + Family tree.svg с Wikimedia Commons
// (CC BY-SA 3.0, автор Josef Sábl cz / Mysid; см. README и подпись на плакате).
(function () {
  if (typeof POSTER_CARDS === 'undefined') return;

  function byId(id) {
    for (var i = 0; i < POSTER_CARDS.length; i++) if (POSTER_CARDS[i].id === id) return POSTER_CARDS[i];
    return null;
  }
  function addItems(id, items) {
    var p = byId(id);
    if (!p) return;
    var seen = {};
    p.items.forEach(function (it) { seen[String(it.w).toLowerCase()] = 1; });
    items.forEach(function (it) {
      var k = String(it.w).toLowerCase();
      if (!seen[k]) { p.items.push(it); seen[k] = 1; }
    });
  }
  function setImg(id, img, credit) {
    var p = byId(id);
    if (!p) return;
    p.img = img;
    if (credit) p.imgCredit = credit;
  }

  // Частотность: дополнить до 9 градаций и отсортировать по убыванию %.
  addItems('freq', [
    { w:'frequently · 80%', ru:'часто, нередко', ex:'We frequently visit this museum.', exru:'Мы часто бываем в этом музее.' },
    { w:'occasionally · 30%', ru:'изредка, иногда', ex:'She occasionally plays tennis.', exru:'Она изредка играет в теннис.' },
    { w:'seldom · 5%', ru:'редко, почти никогда', ex:'He seldom eats fast food.', exru:'Он почти никогда не ест фастфуд.' }
  ]);
  var freq = byId('freq');
  if (freq) freq.items.sort(function (a, b) {
    var pa = parseInt(a.w, 10) || 0, pb = parseInt(b.w, 10) || 0;
    return (b.w.match(/(\d+)%/) ? +b.w.match(/(\d+)%/)[1] : pb) - (a.w.match(/(\d+)%/) ? +a.w.match(/(\d+)%/)[1] : pa);
  });

  // Направления: добавить отсутствующие подсказки со скриншота.
  addItems('direction', [
    { w:'cross the street', ru:'переходить улицу', ex:'Cross the street carefully.', exru:'Переходи улицу осторожно.' },
    { w:'on the left', ru:'слева', ex:'The bank is on the left.', exru:'Банк слева.' },
    { w:'on the right', ru:'справа', ex:'The park is on the right.', exru:'Парк справа.' },
    { w:'at the corner', ru:'на углу', ex:'Meet me at the corner.', exru:'Встретимся на углу.' },
    { w:'around the corner', ru:'за углом, рядом', ex:'The shop is around the corner.', exru:'Магазин за углом.' }
  ]);

  // Разговорные формы: ещё несколько частых сокращений из фильмов/песен.
  addItems('spoken', [
    { w:'hafta', ru:'надо, должен (have to)', ex:'I hafta go now.', exru:'Мне надо идти.' },
    { w:'gotcha', ru:'понял! (got you)', ex:'Gotcha! I understand now.', exru:'Понял! Теперь я понял.' },
    { w:'cuz', ru:'потому что (because)', ex:'I stayed home cuz I was ill.', exru:'Я остался дома, потому что заболел.' },
    { w:'til', ru:'до, пока (until)', ex:'Wait til tomorrow.', exru:'Подожди до завтра.' }
  ]);

  // PUT: недостающие сочетания до 15.
  addItems('put', [
    { w:'put aside', ru:'откладывать в сторону; копить', ex:'Put aside some money for a trip.', exru:'Отложи немного денег на поездку.' },
    { w:'put back', ru:'возвращать на место; откладывать', ex:'Put the book back on the shelf.', exru:'Верни книгу на полку.' },
    { w:'put across', ru:'ясно объяснять (идею)', ex:'He put his idea across clearly.', exru:'Он ясно изложил свою идею.' },
    { w:'put forward', ru:'предлагать, выдвигать', ex:'She put forward a new plan.', exru:'Она предложила новый план.' },
    { w:'put up at', ru:'останавливаться у кого-то / в отеле', ex:'We put up at a small hotel.', exru:'Мы остановились в маленьком отеле.' }
  ]);

  // Связки: расширить набор для сочинений/IELTS.
  addItems('linking', [
    { w:'Firstly', ru:'во-первых', ex:'Firstly, we need a plan.', exru:'Во-первых, нам нужен план.' },
    { w:'Secondly', ru:'во-вторых', ex:'Secondly, check the ticket.', exru:'Во-вторых, проверь билет.' },
    { w:'In contrast', ru:'в отличие от этого, напротив', ex:'In contrast, the train was fast.', exru:'Напротив, поезд был быстрым.' },
    { w:'Nevertheless', ru:'тем не менее', ex:'Nevertheless, we went out.', exru:'Тем не менее мы вышли.' },
    { w:'Therefore', ru:'поэтому, следовательно', ex:'Therefore, we left early.', exru:'Поэтому мы ушли рано.' },
    { w:'For instance', ru:'например', ex:'For instance, apples are healthy.', exru:'Например, яблоки полезны.' },
    { w:'In summary', ru:'вкратце, подводя итог', ex:'In summary, reading is useful.', exru:'Вкратце: чтение полезно.' },
    { w:'To sum up', ru:'подводя итог', ex:'To sum up, we agree.', exru:'Подводя итог, мы согласны.' }
  ]);

  // Синонимы: по два сильных дополнения к каждому плакату.
  addItems('syn-happy', [
    { w:'delighted', ru:'в восторге', ex:'I am delighted to see you.', exru:'Я в восторге от встречи с тобой.' },
    { w:'thrilled', ru:'взволнован, на седьмом небе', ex:'She was thrilled with the news.', exru:'Она была в восторге от новости.' }
  ]);
  addItems('syn-beautiful', [
    { w:'gorgeous', ru:'великолепный, шикарный', ex:'What a gorgeous dress!', exru:'Какое шикарное платье!' },
    { w:'stunning', ru:'потрясающий (о внешности)', ex:'She looks stunning today.', exru:'Она сегодня потрясающе выглядит.' }
  ]);
  addItems('syn-good', [
    { w:'wonderful', ru:'замечательный', ex:'We had a wonderful day.', exru:'У нас был замечательный день.' },
    { w:'fantastic', ru:'фантастический, отличный', ex:'That is fantastic news!', exru:'Это фантастическая новость!' }
  ]);

  // Новый плакат: 25 базовых предлогов одной таблицей.
  POSTER_CARDS.push({
    id:'preps25', emoji:'🧭', group:'Предлоги', title_en:'25 Prepositions', title_ru:'25 предлогов — база одной таблицей',
    grad:'linear-gradient(135deg,#a8d8ff,#d9f2d9,#ffe3e3)',
    items:[
      { w:'at', ru:'в точке; в точное время', ex:'Meet me at the door.', exru:'Встретимся у двери.' },
      { w:'on', ru:'на поверхности; в день, дату', ex:'The book is on the table.', exru:'Книга на столе.' },
      { w:'in', ru:'внутри; в месяц, город', ex:'She is in the room.', exru:'Она в комнате.' },
      { w:'to', ru:'к, до', ex:'Go to school now.', exru:'Иди в школу сейчас.' },
      { w:'for', ru:'для', ex:'This gift is for you.', exru:'Этот подарок для тебя.' },
      { w:'with', ru:'с', ex:'Tea with lemon, please.', exru:'Чай с лимоном, пожалуйста.' },
      { w:'about', ru:'о; около', ex:'Tell me about your trip.', exru:'Расскажи мне о своей поездке.' },
      { w:'by', ru:'у, рядом; на (транспорте)', ex:'I go to work by bus.', exru:'Я езжу на работу на автобусе.' },
      { w:'from', ru:'от, из', ex:'The letter is from Anna.', exru:'Письмо от Анны.' },
      { w:'of', ru:'принадлежащий; из', ex:'Paris is the capital of France.', exru:'Париж — столица Франции.' },
      { w:'under', ru:'под', ex:'The cat is under the bed.', exru:'Кошка под кроватью.' },
      { w:'over', ru:'над; через', ex:'The bird flew over the house.', exru:'Птица пролетела над домом.' },
      { w:'between', ru:'между двумя', ex:'Choose between tea and coffee.', exru:'Выбери между чаем и кофе.' },
      { w:'among', ru:'среди (группы)', ex:'She stood among the students.', exru:'Она стояла среди студентов.' },
      { w:'through', ru:'сквозь, через', ex:'Light came through the window.', exru:'Свет шёл сквозь окно.' },
      { w:'during', ru:'во время', ex:"Don't sleep during the lesson.", exru:'Не спи во время урока.' },
      { w:'before', ru:'перед, до', ex:'Wash your hands before lunch.', exru:'Мой руки перед обедом.' },
      { w:'after', ru:'после', ex:'After lunch we went for a walk.', exru:'После обеда мы пошли гулять.' },
      { w:'without', ru:'без', ex:'He left without his keys.', exru:'Он ушёл без ключей.' },
      { w:'within', ru:'в пределах', ex:'Finish it within an hour.', exru:'Закончи это в течение часа.' },
      { w:'beyond', ru:'за пределами', ex:'The village is beyond the river.', exru:'Деревня за рекой.' },
      { w:'across', ru:'через, поперёк', ex:'We walked across the bridge.', exru:'Мы перешли через мост.' },
      { w:'around', ru:'вокруг, около', ex:'Children ran around the tree.', exru:'Дети бегали вокруг дерева.' },
      { w:'behind', ru:'позади', ex:'The cat is behind the sofa.', exru:'Кошка за диваном.' },
      { w:'beside', ru:'рядом с', ex:'Sit beside me, please.', exru:'Сядь рядом со мной, пожалуйста.' }
    ]
  });

  // Новый плакат: вспомогательные слова по одному (как на скриншоте DO/DOES/DID…).
  POSTER_CARDS.push({
    id:'aux-words', emoji:'🔧', group:'Грамматика', title_en:'Auxiliary Words', title_ru:'DO · DOES · DID · HAVE · BE — по одному слову',
    grad:'linear-gradient(135deg,#667eea,#764ba2)',
    items:[
      { w:'DO', ru:'вопросы и отрицания (I/you/we/they)', ex:'Do you speak English?', exru:'Ты говоришь по-английски?' },
      { w:'DOES', ru:'вопросы и отрицания для he/she/it', ex:'Does he live here?', exru:'Он живёт здесь?' },
      { w:'DID', ru:'вопросы и отрицания в Past Simple', ex:'Did you see it?', exru:'Ты это видел?' },
      { w:'HAS', ru:'Present Perfect с he/she/it + V3; имеет', ex:'She has finished.', exru:'Она закончила.' },
      { w:'HAVE', ru:'Present Perfect с I/you/we/they + V3; иметь', ex:'We have won.', exru:'Мы победили.' },
      { w:'HAD', ru:'Past Perfect: было раньше другого', ex:'I had eaten before he came.', exru:'Я поел до того, как он пришёл.' },
      { w:'IS', ru:'настоящее для he/she/it', ex:'She is at home.', exru:'Она дома.' },
      { w:'ARE', ru:'настоящее для you/we/they', ex:'They are ready.', exru:'Они готовы.' },
      { w:'AM', ru:'настоящее для I', ex:'I am tired.', exru:'Я устал.' },
      { w:'WAS', ru:'прошедшее для I/he/she/it', ex:'He was ill yesterday.', exru:'Он вчера болел.' },
      { w:'WERE', ru:'прошедшее для you/we/they', ex:'We were at home.', exru:'Мы были дома.' }
    ]
  });

  // Картинки-объяснялки на карточках (уменьшенные оригиналы; клик открывает файл полностью).
  setImg('freq', 'table-images/frequency.jpg');
  setImg('direction', 'table-images/directions.jpg');
  setImg('linking', 'table-images/linking-ielts.jpg');
  setImg('spoken', 'table-images/spoken-forms.jpg');
  setImg('put', 'table-images/put-phrasal.jpg');
  setImg('preps25', 'table-images/prepositions-25.jpg');
  setImg('aux-words', 'table-images/aux-words.jpg');
  setImg('family', 'table-images/family-tree.png', 'Wikimedia Commons: «Family tree.svg», CC BY-SA 3.0 (Josef Sábl cz / Mysid)');
})();
