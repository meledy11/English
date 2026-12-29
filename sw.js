// ═══════════════════════════════════════════════════════════
// Service Worker — English Cards PWA
// Сеть прежде всего для страниц и скриптов (свежие версии сразу),
// кэш — офлайн-фолбэк и обновление в фоне.
// ═══════════════════════════════════════════════════════════

const CACHE_VERSION = 'english-cards-v169';
const CACHE_NAME = `${CACHE_VERSION}-cache`;

// Файлы для предзагрузки (важно: одного 404 не должно быть —
// раньше здесь не было prefixes-data.js, из-за чего префиксы
// не работали офлайн; теперь список полный)
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './verbs-table.html',
  './manifest.json',
  './audio.js',
  './memory.js',
  './word-srs.js',
  './srs-app.js',
  './srs-style.css',
  './favorites.js',
  './ipa-data.js',
  './ipa.js',
  './study.js',
  './tense-trainer.js',
  './verbs.js',
  './tenses.js',
  './phrases.js',
  './prefixes.js',
  './prefixes-data.js',
  './prefixes-render.js',
  './prefixes-router.js',
  './magicWords.js',
  './quiz.js',
  './builder.js',
  './dictionary.js',
  './lessonData.js',
  './quizgen.js',
  './stories-data.js',
  './stories-quiz.js',
  './stories-quiz.css',
  './dialogues-data.js',
  './dialogs-app.js',
  './dialogs-style.css',
  './posters-data.js',
  './tables-data.js',
  './tables2-data.js',
  './banks-data.js',
  './tables3-data.js',
  './grammar-data.js',
  './posters-ru-data.js',
  './tables-app.js',
  './cheats-data.js',
  './core-data.js',
  './cheats-app.js',
  './word-cat.js',
  './word-digest.js',
  './global-search.js',
  './search-app.js',
  './safe.js',
  './check-app.js',
  './cheats-style.css',
  './numbers-app.js',
  './constructions-data.js',
  './constructions-app.js',
  './constructions-style.css',
  './dictation-app.js',
  './dictation-style.css',
  './course-data.js',
  './course-app.js',
  './course-style.css',
  './speech-data.js',
  './intonation-data.js',
  './writing-data.js',
  './writing-app.js',
  './analyze-app.js',
  './talk-app.js',
  './listen-app.js',
  './mix-app.js',
  './extras-app.js',
  './extras-style.css',
  './analyze-style.css',
  './writing-style.css',
  './ai-app.js',
  './ai-style.css',
  './teacher-data.js',
  './teacher-app.js',
  './teacher-style.css',
  './idioms-data.js',
  './idioms-app.js',
  './idioms-style.css',
  './saves-app.js',
  './saves-style.css',
  './nav.js',
  './my-cards.js',
  './git-sync.js',
  './guard.js',
  './diag.js',
  './dev-app.js',
  './dev-style.css',
  './diag-style.css',
  './guard-style.css',
  './trans-app.js',
  './trans-style.css',
  './speech-app.js',
  './prod-app.js',
  './prod-style.css',
  './placement-data.js',
  './speech-style.css',
  './today-app.js',
  './today-style.css',
  './levels-app.js',
  './word-levels.js',
  './progress-app.js',
  './tables-style.css'
];

self.addEventListener('install', (event) => {
  console.log('[SW] 🔧 Установка...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW] 📦 Кэшируем файлы...');
        // addAll падает, если хотя бы один файл 404 —
        // поэтому кэшируем по отдельности с обработкой ошибок
        return Promise.all(
          PRECACHE_ASSETS.map(url =>
            cache.add(url).catch(err => {
              console.warn(`[SW] ⚠️ Пропущен ${url}:`, err.message);
            })
          )
        );
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  console.log('[SW] ✅ Активация...');
  event.waitUntil(
    caches.keys()
      .then((keys) => {
        return Promise.all(
          keys
            .filter(key => key.startsWith('english-cards-') && key !== CACHE_NAME)
            .map(key => {
              console.log('[SW] 🗑️ Удаляем старый кэш:', key);
              return caches.delete(key);
            })
        );
      })
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Обрабатываем только GET
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Свои файлы приложения — Cache First + обновление в фоне.
  // Внешние домены (DictionaryAPI с записями произношения и т.п.) не трогаем —
  // они работают только онлайн и в кэш приложения не попадают.
  if (url.origin !== self.location.origin) return;

  // Пропускаем data: и blob: (inline иконки, картинки)
  if (url.protocol === 'data:' || url.protocol === 'blob:') return;

  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((response) => {
          // Кэшируем только валидные ответы
          if (response && response.status === 200 && response.type === 'basic') {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return response;
        })
        .catch((err) => {
          console.warn('[SW] ❌ Сеть недоступна:', err.message);

          // Офлайн-фолбэк: сначала кэш этого запроса, потом index.html
          if (cached) return cached;
          if (request.mode === 'navigate') {
            return caches.match('./index.html');
          }

          // Для остального — 503
          return new Response('Offline', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: new Headers({ 'Content-Type': 'text/plain; charset=utf-8' })
          });
        });

      // Важно: HTML и JS — network-first. Иначе после пуша пользователь
      // долго видит старую версию из кэша (Cache First). Кэш при этом
      // обновляется в фоне — офлайн по-прежнему работает.
      const isPageOrScript = request.mode === 'navigate' || /\.(html|js)$/.test(url.pathname) || url.pathname.endsWith('/');
      return isPageOrScript ? fetchPromise : (cached || fetchPromise);
    })
  );
});

// ─── СООБЩЕНИЯ от страницы ─────────────────────────────────
self.addEventListener('message', (event) => {
  console.log('[SW] 📩 Сообщение:', event.data);

  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (event.data === 'CLEAR_CACHE') {
    caches.keys().then(keys => {
      keys.forEach(key => {
        console.log('[SW] 🗑️ Удаляю кэш:', key);
        caches.delete(key);
      });
    });
  }
});

console.log('[SW] 📄 sw.js загружен');
