/* ═══════════════════════════════════════════════════════════════════
   ✍️ ПИСЬМО — связный текст: письмо, эссе, деловое письмо, рассказ
   ───────────────────────────────────────────────────────────────────
   Без языковой модели проверка честная и механическая, но полезная:
   1) WRITING_LINKERS — связки по группам (клик вставляет в текст);
   2) WRITING_COMMON_MISTAKES — 26 типичных русских ошибок: регулярка
      → как правильно → почему (это то, что видно сразу);
   3) WRITING_TASKS — 12 заданий: постановка, обязательные пункты
      (проверяются по ключевым словам), план по абзацам, шаблон,
      образец с переводом и чек-лист самопроверки.
   ═══════════════════════════════════════════════════════════════════ */

const WRITING_LINKERS = [
  { group: 'Дополнение', items: ['also', 'besides', 'moreover', 'in addition', 'what is more'] },
  { group: 'Контраст', items: ['but', 'however', 'although', 'on the other hand', 'whereas'] },
  { group: 'Причина', items: ['because', 'since', 'as', 'due to'] },
  { group: 'Следствие', items: ['so', 'therefore', 'as a result', 'that is why'] },
  { group: 'Пример', items: ['for example', 'for instance', 'such as'] },
  { group: 'Порядок', items: ['first', 'second', 'then', 'finally', 'at last'] },
  { group: 'Вывод', items: ['in conclusion', 'to sum up', 'in short', 'all in all'] },
  { group: 'Мнение', items: ['in my opinion', 'I think', 'to be honest', 'as far as I know'] }
];

const WRITING_COMMON_MISTAKES = [
  { re: '\\bi very (like|want|need|love)\\b', fix: 'I really $1', demo: 'I very like it', demoFix: 'I really like it', why: 'very не ставится перед глаголом — только really' },
  { re: '\\b(i|we|they|you) (am|are|is) agree\\b', fix: '$1 agree', demo: 'I am agree', demoFix: 'I agree', why: 'agree — глагол, «быть» не нужен' },
  { re: "\\bhe said me\\b", fix: 'he told me', demo: 'He said me the news', demoFix: 'He told me the news', why: 'say — без адресата, tell — с адресатом' },
  { re: '\\b(say|said|says) to me\\b', fix: 'tell me / told me', demo: 'She said to me hello', demoFix: 'She told me hello', why: '«сказать мне» — это tell me' },
  { re: '\\bexplain me\\b', fix: 'explain to me', demo: 'Explain me this rule', demoFix: 'Explain this rule to me', why: 'explain требует предлога to' },
  { re: '\\bdiscuss about\\b', fix: 'discuss', demo: 'Let\'s discuss about it', demoFix: 'Let\'s discuss it', why: 'discuss — без about' },
  { re: '\\bdepends? from\\b', fix: 'depends on', demo: 'It depends from the weather', demoFix: 'It depends on the weather', why: 'depend — с предлогом on' },
  { re: '\\bmarried with\\b', fix: 'married to', demo: 'She is married with a doctor', demoFix: 'She is married to a doctor', why: 'женат/замужем за — married to' },
  { re: '\\badvices\\b', fix: 'advice', demo: 'He gave me some advices', demoFix: 'He gave me some advice', why: 'advice — неисчисляемое, без -s' },
  { re: '\\binformations\\b', fix: 'information', demo: 'I need more informations', demoFix: 'I need more information', why: 'information — неисчисляемое' },
  { re: '\\bmany information\\b', fix: 'much information / a lot of information', demo: 'I have many information', demoFix: 'I have a lot of information', why: 'с неисчисляемыми — much / a lot of' },
  { re: '\\bmore better\\b', fix: 'better', demo: 'This is more better', demoFix: 'This is better', why: 'двойное сравнение: better уже сравнительная форма' },
  { re: '\\bmost best\\b', fix: 'the best', demo: 'He is the most best student', demoFix: 'He is the best student', why: 'best — уже превосходная степень' },
  { re: '\\bif it will (rain|be)\\b', fix: 'if it rains / if it is', demo: 'If it will rain, we stay', demoFix: 'If it rains, we will stay', why: 'после if о будущем — настоящее время' },
  { re: '\\bwhen i will\\b', fix: 'when I', demo: 'When I will come, I will call', demoFix: 'When I come, I will call', why: 'после when о будущем — настоящее время' },
  { re: '\\bi feel myself\\b', fix: 'I feel', demo: 'I feel myself tired', demoFix: 'I feel tired', why: 'feel — без myself (это калька с русского)' },
  { re: '\\bi have (\\d+|twenty|thirty) years\\b', fix: 'I am $1 / I am $1 years old', demo: 'I have 25 years', demoFix: 'I am 25 years old', why: 'возраст — через be, не have' },
  { re: '\\bmake a photo\\b', fix: 'take a photo', demo: 'I want to make a photo', demoFix: 'I want to take a photo', why: 'фотографировать — take a photo' },
  { re: '\\bto my mind\\b', fix: 'in my opinion', demo: 'To my mind, it is wrong', demoFix: 'In my opinion, it is wrong', why: '«по-моему» — in my opinion' },
  { re: '\\bon the picture\\b', fix: 'in the picture', demo: 'The people on the picture', demoFix: 'The people in the picture', why: 'на картинке — in the picture' },
  { re: '\\bin the last time\\b', fix: 'lately / recently', demo: 'In the last time I work a lot', demoFix: 'Lately I have been working a lot', why: '«в последнее время» — lately' },
  { re: '\\bpeople is\\b', fix: 'people are', demo: 'People is friendly here', demoFix: 'People are friendly here', why: 'people — множественное число' },
  { re: '\\bnews are\\b', fix: 'news is', demo: 'The news are bad', demoFix: 'The news is bad', why: 'news — единственное число' },
  { re: '\\b(he|she|it) don[\'’]t\\b', fix: '$1 doesn’t', demo: 'He don\'t know', demoFix: 'He doesn\'t know', why: '3-е лицо ед. ч. — doesn’t' },
  { re: '\\bdoesn[\'’]t has\\b', fix: 'doesn’t have', demo: 'She doesn\'t has time', demoFix: 'She doesn\'t have time', why: 'после doesn’t — начальная форма' },
  { re: '\\bthank you for your attention\\b', fix: 'thanks for reading / thank you for your time', demo: 'Thank you for your attention', demoFix: 'Thank you for your time', why: 'калька с русского доклада; в письме так не пишут' }
];

const WRITING_TASKS = [
  {
    id: 'letter-news', type: 'letter', emoji: '📨',
    title: 'Письмо другу: новости',
    task: 'Напиши другу письмо о том, что изменилось в твоей жизни за последние месяцы: новая работа или учёба, новое место, новые привычки.',
    bullets: [
      { ru: 'как дела и почему давно не писали', keys: ['how are you', 'sorry', 'long time', 'hi', 'hello'] },
      { ru: 'что изменилось (работа / учёба / переезд)', keys: ['new job', 'work', 'study', 'university', 'moved', 'move'] },
      { ru: 'как ты к этому относишься', keys: ['happy', 'difficult', 'like', 'enjoy', 'hard', 'great'] },
      { ru: 'вопрос другу и приглашение ответить', keys: ['you', 'write back', 'reply', 'hope'] }
    ],
    minWords: 70,
    plan: ['Приветствие + как дела', 'Что изменилось (2–3 предложения)', 'Твои чувства и детали', 'Вопрос другу', 'Прощание'],
    template: 'Hi ___,\n\nHow are you? Sorry I haven\'t written for so long. ...\n\nGuess what — ...\n\nWhat about you? ...\n\nWrite back soon!\nBest wishes,\n___',
    model: "Hi Anna,\n\nHow are you? Sorry I haven't written for so long — the last two months have been really busy.\n\nGuess what: I have a new job! I work in a small office near the park and I really enjoy it. The team is friendly, but the days are long, so I get home quite late. I also moved to a new flat, so now I walk to work instead of taking the bus.\n\nWhat about you? Are you still studying French? Write back soon and tell me everything.\n\nBest wishes,\nKate",
    modelRu: 'Привет, Анна! Как ты? Прости, что так долго не писала — последние два месяца были очень занятыми. Представляешь: у меня новая работа! Я работаю в маленьком офисе рядом с парком, и мне очень нравится. Команда дружелюбная, но дни длинные, поэтому домой я прихожу довольно поздно. Ещё я переехала в новую квартиру, так что теперь хожу на работу пешком вместо автобуса. А ты? Ты всё ещё учишь французский? Ответь поскорее и расскажи всё.',
    checklist: ['приветствие и прощание есть', 'есть 2–3 детали, а не только «всё хорошо»', 'есть вопрос другу', 'использованы связки (but, so, also)', 'нет русских калек (I very like, I am agree)']
  },
  {
    id: 'letter-invite', type: 'letter', emoji: '🎉',
    title: 'Приглашение на праздник',
    task: 'Пригласи друга на день рождения: когда и где, что будет, что взять с собой и почему тебе важно, чтобы он пришёл.',
    bullets: [
      { ru: 'приглашение и повод', keys: ['birthday', 'invite', 'party', 'celebrate'] },
      { ru: 'когда и где', keys: ['saturday', 'sunday', 'friday', 'at', 'home', 'cafe', 'restaurant', 'o\'clock'] },
      { ru: 'что будет происходить', keys: ['food', 'music', 'cake', 'games', 'dinner'] },
      { ru: 'просьба ответить, придёт ли', keys: ['let me know', 'can you come', 'reply', 'tell me'] }
    ],
    minWords: 60,
    plan: ['Приветствие', 'Приглашение + детали', 'Что будет', 'Просьба ответить', 'Прощание'],
    template: 'Hi ___,\n\nI\'m having a party on ___ at ___. ...\n\nWe are going to ...\n\nCan you come? Let me know by ___.\n\nSee you soon,\n___',
    model: "Hi Tom,\n\nNext Saturday is my birthday, and I'm having a small party at home. I really hope you can come!\n\nWe will start at seven. My sister is going to make a big cake, and we will order pizza. After dinner we can listen to music and play some games. You don't need to bring anything — just yourself and a good mood.\n\nCan you come? Please let me know by Thursday, because I need to buy enough food.\n\nSee you soon,\nMax",
    modelRu: 'Привет, Том! В следующую субботу у меня день рождения, и я устраиваю небольшую вечеринку дома. Очень надеюсь, что ты сможешь прийти! Начнём в семь. Моя сестра сделает большой торт, а пиццу мы закажем. После ужина можно послушать музыку и поиграть. Приносить ничего не нужно — только себя и хорошее настроение. Сможешь прийти? Пожалуйста, дай знать до четверга, мне нужно купить достаточно еды. До скорого, Макс',
    checklist: ['есть дата и время', 'есть место', 'есть просьба ответить', 'тон дружеский, а не официальный']
  },
  {
    id: 'letter-advice', type: 'letter', emoji: '🤝',
    title: 'Совет другу',
    task: 'Друг пишет, что не успевает учить английский. Ответь: поддержи, дай два конкретных совета и расскажи, что помогло тебе.',
    bullets: [
      { ru: 'поддержка и понимание', keys: ['understand', 'i know', 'don\'t worry', 'it\'s normal', 'difficult'] },
      { ru: 'совет 1 (регулярность / маленькие порции)', keys: ['every day', 'minutes', 'short', 'regular', 'habit'] },
      { ru: 'совет 2 (практика речи / сериалы / приложение)', keys: ['speak', 'listen', 'series', 'app', 'podcast', 'practice'] },
      { ru: 'свой опыт и результат', keys: ['i started', 'helped me', 'my advice', 'i tried'] }
    ],
    minWords: 70,
    plan: ['Приветствие', 'Поддержка', 'Совет 1', 'Совет 2', 'Свой опыт', 'Прощание'],
    template: 'Hi ___,\n\nI got your message and I understand how you feel. ...\n\nFirst, try to ...\nSecond, ...\n\nWhen I started, ...\n\nDon\'t give up!\n___',
    model: "Hi Dan,\n\nI got your message and I understand how you feel. Everyone has weeks like that, so don't worry.\n\nFirst, try to study a little every day instead of two hours once a week. Ten minutes in the morning is enough to keep the habit. Second, add speaking: even five minutes with a podcast or a language app makes new words active, not just passive.\n\nWhen I started, I wrote three sentences about my day every evening. It felt silly, but after a month I could speak without translating in my head.\n\nDon't give up — you are doing better than you think.\n\nTake care,\nAlex",
    modelRu: 'Привет, Дэн! Получил твоё сообщение и понимаю, как ты себя чувствуешь. У всех бывают такие недели, так что не переживай. Во-первых, попробуй заниматься понемногу каждый день вместо двух часов раз в неделю. Десяти минут утром достаточно, чтобы держать привычку. Во-вторых, добавь говорение: даже пять минут с подкастом или приложением делают новые слова активными, а не пассивными. Когда я начинал, я писал три предложения о своём дне каждый вечер. Выглядело глупо, но через месяц я уже говорил не переводя в голове. Не сдавайся — у тебя получается лучше, чем ты думаешь. Береги себя, Алекс',
    checklist: ['есть два разных совета, а не один', 'советы конкретные (минуты, действия)', 'есть свой опыт', 'есть поддерживающая фраза']
  },
  {
    id: 'letter-thanks', type: 'letter', emoji: '🙏',
    title: 'Благодарность за гостеприимство',
    task: 'Ты гостил у друга/родственников. Напиши письмо-благодарность: за что именно, что запомнилось, предложи ответный визит.',
    bullets: [
      { ru: 'спасибо за приём', keys: ['thank you', 'thanks', 'grateful', 'lovely'] },
      { ru: 'за что именно (еда, прогулки, помощь)', keys: ['dinner', 'food', 'walk', 'help', 'showed me', 'city'] },
      { ru: 'что запомнилось больше всего', keys: ['remember', 'best', 'favourite', 'most'] },
      { ru: 'ответное приглашение', keys: ['come and visit', 'you are welcome', 'visit me', 'invite'] }
    ],
    minWords: 60,
    plan: ['Приветствие', 'Спасибо в целом', 'Конкретика', 'Самое яркое', 'Приглашение в ответ', 'Прощание'],
    template: 'Dear ___,\n\nThank you so much for ...\n\nI especially liked ...\n\nNow it is my turn: ...\n\nWith love,\n___',
    model: "Dear Mary,\n\nThank you so much for last weekend. It was the first time I felt at home in a new city, and it is all because of you.\n\nI especially liked our walk along the river and the dinner you cooked on Saturday. The apple pie was the best I have ever tried — could you send me the recipe?\n\nNow it is my turn: come and visit me in spring. I will show you my favourite places, and I promise to cook something as good as your pie.\n\nWith love,\nOlga",
    modelRu: 'Дорогая Мэри! Огромное спасибо за прошлые выходные. Я впервые почувствовала себя как дома в новом городе, и это всё благодаря тебе. Особенно мне понравилась наша прогулка по реке и ужин, который ты приготовила в субботу. Яблочный пирог был лучшим из всех, что я пробовала — можешь прислать рецепт? Теперь моя очередь: приезжай ко мне весной. Я покажу любимые места и обещаю приготовить что-нибудь не хуже твоего пирога. С любовью, Ольга',
    checklist: ['спасибо сказано за конкретные вещи', 'есть деталь, которая запомнилась', 'есть ответное приглашение', 'нет повторов «thank you» в каждом предложении']
  },
  {
    id: 'essay-online', type: 'essay', emoji: '💻',
    title: 'Эссе: учёба онлайн или в классе',
    task: 'Что эффективнее — учиться онлайн или в классе? Выскажи мнение, приведи два аргумента и короткий вывод.',
    bullets: [
      { ru: 'мнение сформулировано в первом абзаце', keys: ['in my opinion', 'i think', 'i believe', 'to my mind'] },
      { ru: 'аргумент за / о плюсах', keys: ['because', 'advantage', 'flexible', 'cheaper', 'save time'] },
      { ru: 'аргумент против / о минусах', keys: ['however', 'disadvantage', 'but', 'problem'] },
      { ru: 'вывод', keys: ['in conclusion', 'to sum up', 'all in all', 'in short'] }
    ],
    minWords: 90,
    plan: ['Введение + мнение', 'Аргумент 1', 'Аргумент 2 или контраргумент', 'Вывод'],
    template: 'Nowadays ___ is a popular topic. In my opinion, ...\n\nFirst, ... For example, ...\n\nOn the other hand, ... However, ...\n\nIn conclusion, ...',
    model: "Nowadays many people study online, and some say it is better than a real classroom. In my opinion, both ways work, but the classroom gives more in the long run.\n\nFirst, a class makes you speak. When you sit with other students, you have to answer, ask and react, and mistakes are corrected at once. For example, in my speaking club I began to talk in three weeks, while with an app I only clicked buttons.\n\nOn the other hand, online lessons save time and money: you do not travel, and you can study with a teacher from another country. However, it is easy to get distracted at home — the phone is always there.\n\nIn conclusion, online study is a useful tool, but real lessons give the habit of speaking that no app can replace.",
    modelRu: 'Сегодня многие учатся онлайн, и кто-то говорит, что это лучше настоящего класса. По-моему, оба способа работают, но класс в итоге даёт больше. Во-первых, в классе ты говоришь. Когда сидишь с другими студентами, приходится отвечать, спрашивать и реагировать, а ошибки исправляют сразу. Например, в моём разговорном клубе я начал говорить через три недели, а с приложением только нажимал кнопки. С другой стороны, онлайн экономит время и деньги: не нужно ездить, можно заниматься с преподавателем из другой страны. Однако дома легко отвлечься — телефон всегда под рукой. В заключение: онлайн — полезный инструмент, но настоящие занятия дают привычку говорить, которую не заменит ни одно приложение.',
    checklist: ['мнение есть в первой трети текста', 'минимум два разных аргумента', 'аргументы подкреплены примером', 'вывод не повторяет введение слово в слово', 'есть 3–4 связки']
  },
  {
    id: 'essay-city', type: 'essay', emoji: '🏙️',
    title: 'Эссе: город или деревня',
    task: 'Где лучше жить — в большом городе или в деревне? Мнение + два аргумента + вывод.',
    bullets: [
      { ru: 'мнение', keys: ['in my opinion', 'i think', 'i would', 'i prefer'] },
      { ru: 'плюсы города (работа, транспорт, сервис)', keys: ['job', 'transport', 'shops', 'metro', 'opportunities'] },
      { ru: 'плюсы деревни (воздух, тишина, природа)', keys: ['quiet', 'nature', 'air', 'calm', 'slow'] },
      { ru: 'вывод', keys: ['in conclusion', 'to sum up', 'all in all'] }
    ],
    minWords: 90,
    plan: ['Введение + мнение', 'Плюсы одной стороны', 'Плюсы другой стороны', 'Что перевешивает и почему', 'Вывод'],
    template: 'People often argue about ___. In my opinion, ...\n\nOn the one hand, ...\n\nOn the other hand, ...\n\nFor me, ... In conclusion, ...',
    model: "People often argue about the best place to live. In my opinion, a big city is better for people who are building a career, and a village is better for families with small children.\n\nOn the one hand, the city gives opportunities. There are more jobs, good hospitals and evening courses, and public transport works until midnight. When I lived in a city, I could meet friends after work and study at a language school nearby.\n\nOn the other hand, the village gives health. The air is clean, food is fresh, and life is much calmer. My grandmother lives in a village and never complains about noise or traffic.\n\nFor me, the choice depends on age and plans: while I am studying and working, I prefer the city. In conclusion, there is no single answer — there is a question of what you need now.",
    modelRu: 'Люди часто спорят, где лучше жить. По-моему, большой город лучше для тех, кто строит карьеру, а деревня — для семей с маленькими детьми. С одной стороны, город даёт возможности: больше работы, хорошие больницы, вечерние курсы, транспорт до полуночи. Когда я жил в городе, мог встретиться с друзьями после работы и учиться в языковой школе рядом. С другой стороны, деревня даёт здоровье: чистый воздух, свежая еда, жизнь гораздо спокойнее. Моя бабушка живёт в деревне и никогда не жалуется на шум и пробки. Для меня выбор зависит от возраста и планов: пока я учусь и работаю, предпочитаю город. В заключение: единственного правильного ответа нет — есть вопрос, что нужно тебе сейчас.',
    checklist: ['в введении есть вопрос и мнение', 'обе стороны описаны честно', 'есть личный пример', 'вывод отвечает на вопрос темы']
  },
  {
    id: 'essay-phones', type: 'essay', emoji: '📱',
    title: 'Эссе: телефоны в школе',
    task: 'Нужно ли запрещать телефоны в школе? Мнение, два аргумента, вывод.',
    bullets: [
      { ru: 'мнение', keys: ['in my opinion', 'i think', 'i believe'] },
      { ru: 'аргумент «за запрет»', keys: ['distract', 'focus', 'attention', 'lesson', 'cheat'] },
      { ru: 'аргумент «против запрета»', keys: ['however', 'but', 'safety', 'call', 'parents', 'learning'] },
      { ru: 'вывод с компромиссом', keys: ['in conclusion', 'to sum up', 'balance', 'rule'] }
    ],
    minWords: 90,
    plan: ['Введение + мнение', 'За запрет', 'Против запрета', 'Компромисс', 'Вывод'],
    template: 'Many schools have started to ban ___. In my opinion, ...\n\nFirst, ...\n\nHowever, ...\n\nIn conclusion, ...',
    model: "Many schools have started to ban phones during lessons. In my opinion, a total ban is too strict, but clear rules are necessary.\n\nFirst, phones really distract. One message breaks attention for several minutes, and it is hard to come back to the task. Teachers also say that phones make cheating easier during tests.\n\nHowever, a phone is also a safety tool. If something happens on the way home, a child must be able to call parents. Besides, phones help with learning: a dictionary, a translator or a quick search can save a lesson.\n\nIn conclusion, the best answer is a balance: phones stay in bags during lessons and come out at breaks. It keeps both the attention and the safety.",
    modelRu: 'Многие школы начали запрещать телефоны на уроках. По-моему, полный запрет слишком строг, но чёткие правила нужны. Во-первых, телефоны действительно отвлекают: одно сообщение разрывает внимание на несколько минут, и вернуться к задаче трудно. Учителя ещё говорят, что с телефонами легче списывать на контрольных. Однако телефон — это и средство безопасности: если что-то случится по дороге домой, ребёнок должен иметь возможность позвонить родителям. Кроме того, телефоны помогают учиться: словарь, переводчик или быстрый поиск могут спасти урок. В заключение лучший ответ — баланс: на уроках телефоны в сумках, на переменах — в руках. Так сохраняются и внимание, и безопасность.',
    checklist: ['есть чёткое мнение (не «и так, и так»)', 'есть аргументы обеих сторон', 'вывод предлагает решение, а не повторяет введение', 'есть слова-связки however, besides']
  },
  {
    id: 'essay-reading', type: 'essay', emoji: '📚',
    title: 'Эссе: книга или фильм',
    task: 'Что лучше — прочитать книгу или посмотреть экранизацию? Мнение + аргументы + вывод.',
    bullets: [
      { ru: 'мнение', keys: ['in my opinion', 'i think', 'i prefer', 'better'] },
      { ru: 'плюсы книги (воображение, детали, язык)', keys: ['imagination', 'details', 'words', 'language', 'character'] },
      { ru: 'плюсы фильма (время, атмосфера, доступность)', keys: ['fast', 'time', 'music', 'visual', 'easy'] },
      { ru: 'вывод', keys: ['in conclusion', 'to sum up', 'all in all'] }
    ],
    minWords: 80,
    plan: ['Введение + мнение', 'Книга', 'Фильм', 'Вывод'],
    template: 'When a new film based on a book appears, people ask ... In my opinion, ...\n\nA book gives ...\n\nA film, however, ...\n\nIn conclusion, ...',
    model: "When a new film based on a book appears, people always ask which one is better. In my opinion, they are two different experiences, and the book usually wins.\n\nA book gives you time and imagination. You build the faces, the voices and the weather yourself, and you can stop to think about a sentence. That is why the characters stay with you for years.\n\nA film, however, is faster and sometimes more emotional. Music and pictures can show a feeling in three seconds, and you need only two hours instead of two weeks. For a busy person this is a real advantage.\n\nIn conclusion, watch the film if you want a story tonight, but read the book if you want it to stay.",
    modelRu: 'Когда выходит фильм по книге, люди всегда спрашивают, что лучше. По-моему, это два разных опыта, и книга обычно побеждает. Книга даёт время и воображение: лица, голоса и погоду ты придумываешь сам и можешь остановиться, чтобы подумать над фразой. Поэтому герои остаются с тобой на годы. Фильм же быстрее и иногда эмоциональнее: музыка и картинка показывают чувство за три секунды, а нужно всего два часа вместо двух недель. Для занятого человека это реальное преимущество. В заключение: смотри фильм, если нужна история на сегодня, но читай книгу, если хочешь, чтобы она осталась.',
    checklist: ['мнение есть и оно одно', 'у каждой стороны свой аргумент', 'есть пример или объяснение', 'вывод короткий, 1–2 предложения']
  },
  {
    id: 'email-hotel', type: 'email', emoji: '🏨',
    title: 'Деловое письмо: отель',
    task: 'Напиши письмо в отель: забронировать номер на три ночи, уточнить цену и завтрак, спросить про парковку.',
    bullets: [
      { ru: 'вежливое обращение и цель письма', keys: ['dear', 'i am writing', 'i would like', 'booking'] },
      { ru: 'даты и тип номера', keys: ['nights', 'june', 'july', 'room', 'double', 'single', 'from', 'to'] },
      { ru: 'вопрос про цену и завтрак', keys: ['price', 'cost', 'breakfast', 'include'] },
      { ru: 'вопрос про парковку и просьба ответить', keys: ['parking', 'car', 'look forward', 'reply', 'confirm'] }
    ],
    minWords: 70,
    plan: ['Dear Sir or Madam,', 'Цель письма', 'Детали брони', 'Вопросы', 'Вежливое завершение + подпись'],
    template: 'Dear Sir or Madam,\n\nI am writing to ...\n\nWe would like a ___ room from ___ to ___ (___ nights).\n\nCould you tell me ...?\n\nI look forward to your reply.\n\nKind regards,\n___',
    model: "Dear Sir or Madam,\n\nI am writing to book a room in your hotel. My wife and I are coming to Prague for a short holiday.\n\nWe would like a double room with a view of the river from 12 to 15 June — three nights. Could you tell me the price per night and whether breakfast is included? We would also like to know if you have parking, because we are travelling by car.\n\nIf the room is available, please send me a confirmation by email. I look forward to your reply.\n\nKind regards,\nIvan Petrov",
    modelRu: 'Уважаемые дамы и господа! Пишу, чтобы забронировать номер в вашем отеле. Мы с женой приезжаем в Прагу на короткий отпуск. Нам нужен двухместный номер с видом на реку с 12 по 15 июня — три ночи. Подскажите, пожалуйста, цену за ночь и входит ли завтрак. Ещё хотели бы узнать, есть ли у вас парковка, потому что мы едем на машине. Если номер свободен, пришлите, пожалуйста, подтверждение по электронной почте. Жду ответа. С уважением, Иван Петров',
    checklist: ['есть Dear … и Kind regards / Yours sincerely', 'все три вопроса заданы вежливо (Could you tell me…)', 'есть даты и число ночей', 'нет сокращений и сленга (нет gonna, wanna)', 'нет русского «I very want»']
  },
  {
    id: 'email-complaint', type: 'email', emoji: '📦',
    title: 'Деловое письмо: жалоба',
    task: 'Заказ пришёл повреждённым. Напиши письмо в магазин: номер заказа, что не так, что ты хочешь (замена или возврат).',
    bullets: [
      { ru: 'цель письма и номер заказа', keys: ['order', 'number', 'i am writing', 'complain'] },
      { ru: 'что именно не так', keys: ['broken', 'damaged', 'wrong', 'missing', 'late', 'cracked'] },
      { ru: 'что ты хочешь', keys: ['refund', 'replace', 'replacement', 'return', 'money back'] },
      { ru: 'срок ответа и вежливое завершение', keys: ['within', 'days', 'look forward', 'kind regards', 'yours'] }
    ],
    minWords: 70,
    plan: ['Dear …,', 'Цель + номер заказа', 'Проблема по факту', 'Требование', 'Срок + завершение'],
    template: 'Dear Sir or Madam,\n\nI am writing about order ___ , which I received on ___.\n\nUnfortunately, ...\n\nI would like ...\n\nI look forward to your answer within ___ days.\n\nYours faithfully,\n___',
    model: "Dear Sir or Madam,\n\nI am writing about order number 4821, which I received on 3 May.\n\nUnfortunately, the coffee machine arrived damaged: the glass jug is cracked and the box was open. I sent you two photos yesterday. Because of this I cannot use the machine at all.\n\nI would like a replacement or a full refund. Please let me know which option is possible and how I should return the item.\n\nI look forward to your answer within five days.\n\nYours faithfully,\nOlga Ivanova",
    modelRu: 'Уважаемые дамы и господа! Пишу по поводу заказа № 4821, который получила 3 мая. К сожалению, кофемашина пришла повреждённой: стеклянный кувшин треснул, коробка была открыта. Вчера я отправила два фото. Из-за этого я вообще не могу пользоваться машиной. Я хотела бы замену или полный возврат денег. Сообщите, пожалуйста, какой вариант возможен и как мне вернуть товар. Жду ответа в течение пяти дней. С уважением, Ольга Иванова',
    checklist: ['указан номер заказа и дата', 'проблема описана фактами, без эмоций', 'есть конкретное требование', 'есть срок ответа', 'тон вежливый, но твёрдый']
  },
  {
    id: 'story-trip', type: 'story', emoji: '🧳',
    title: 'Рассказ о поездке',
    task: 'Расскажи историю о поездке: куда, с кем, что случилось неожиданного и чем всё закончилось. Всё в прошедшем времени.',
    bullets: [
      { ru: 'когда и куда поехал', keys: ['last', 'went', 'travelled', 'trip', 'summer', 'year'] },
      { ru: 'с кем и как добирался', keys: ['with', 'friend', 'family', 'train', 'car', 'plane', 'bus'] },
      { ru: 'что неожиданное случилось', keys: ['suddenly', 'but', 'however', 'lost', 'late', 'rain', 'problem'] },
      { ru: 'чем закончилось и что запомнил', keys: ['in the end', 'finally', 'remember', 'best', 'never forget'] }
    ],
    minWords: 80,
    plan: ['Когда и куда', 'С кем и как', 'Что случилось', 'Развязка', 'Чувство / вывод'],
    template: 'Last ___, I went to ___ with ___. We travelled by ___.\n\nEverything was fine until ...\n\nIn the end, ...\n\nI will never forget ...',
    model: "Last August I went to the mountains with two friends. We travelled by train, and the journey took almost a day.\n\nEverything was fine until the second evening. We decided to walk to a small lake, but the path was not on the map, and suddenly the fog came down. We could not see more than five metres ahead, and our phones had no signal.\n\nWe stayed on the path and waited for an hour, and then a local farmer found us. He took us to his house, gave us hot tea and drove us back to the village.\n\nIn the end, we laughed about it, but I will never forget that tea and the sound of the fog.",
    modelRu: 'В прошлом августе я поехал в горы с двумя друзьями. Мы ехали на поезде, и дорога заняла почти сутки. Всё было хорошо до второго вечера. Мы решили дойти до маленького озера, но тропы не было на карте, и вдруг опустился туман. Мы не видели дальше пяти метров, а телефоны не ловили сеть. Мы остались на тропе и ждали час, а потом нас нашёл местный фермер. Он отвёл нас к себе, дал горячий чай и отвёз в деревню. В итоге мы над этим смеялись, но я никогда не забуду тот чай и звук тумана.',
    checklist: ['все глаголы в прошедшем времени', 'есть завязка, поворот и развязка', 'есть 2–3 детали (время, место, ощущение)', 'есть связки suddenly, in the end']
  },
  {
    id: 'story-place', type: 'story', emoji: '🏡',
    title: 'Описание места',
    task: 'Опиши место, где тебе спокойно: где оно, как выглядит, что там делают люди и почему тебе там хорошо.',
    bullets: [
      { ru: 'где это и как туда попасть', keys: ['near', 'in the', 'street', 'park', 'walk', 'minutes'] },
      { ru: 'как выглядит (2–3 детали)', keys: ['trees', 'benches', 'river', 'building', 'windows', 'flowers'] },
      { ru: 'что там делают люди', keys: ['people', 'children', 'walk', 'read', 'sit', 'play', 'run'] },
      { ru: 'почему тебе там хорошо', keys: ['feel', 'calm', 'quiet', 'relax', 'like', 'love'] }
    ],
    minWords: 70,
    plan: ['Где это', 'Как выглядит', 'Люди и звуки', 'Твоё чувство'],
    template: 'My favourite place is ... It is ...\n\nWhen you come there, you see ...\n\nPeople usually ...\n\nI go there when ... because ...',
    model: "My favourite place is a small park behind the library, ten minutes from my house. Most people walk past it because the gate is almost hidden.\n\nWhen you come in, you see old trees, six wooden benches and a narrow path to the river. In summer there are flowers near the fence, and the air smells of grass after rain.\n\nPeople usually sit with books, children run to the river, and an old man feeds pigeons every morning at nine. There is no music and no traffic — only birds and the sound of water.\n\nI go there when I am tired of noise, because ten minutes on that bench feels like a short holiday.",
    modelRu: 'Моё любимое место — маленький парк за библиотекой, в десяти минутах от дома. Большинство проходит мимо, потому что калитка почти незаметна. Когда входишь, видишь старые деревья, шесть деревянных скамеек и узкую дорожку к реке. Летом у забора цветы, а после дождя пахнет травой. Люди обычно сидят с книгами, дети бегут к реке, а пожилой мужчина каждое утро в девять кормит голубей. Там нет музыки и машин — только птицы и звук воды. Я иду туда, когда устаю от шума, потому что десять минут на этой скамейке — как маленький отпуск.',
    checklist: ['есть география (где, сколько идти)', 'есть 3+ сенсорные детали (звук, запах, цвет)', 'есть люди в описании', 'есть связь места и чувства']
  }
];

if (typeof window !== 'undefined') {
  window.WRITING_LINKERS = WRITING_LINKERS;
  window.WRITING_COMMON_MISTAKES = WRITING_COMMON_MISTAKES;
  window.WRITING_TASKS = WRITING_TASKS;
}
