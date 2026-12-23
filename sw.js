const CACHE_NAME = 'nayade-salud-v4';

const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/variables.css',
  './css/base.css',
  './css/components.css',
  './css/print.css',
  './js/app.js',
  './js/config.js',
  './js/services/storage.js',
  './js/services/githubSync.js',
  './js/utils/calculations.js',
  './js/utils/mealEvaluator.js',
  './js/utils/shoppingHelper.js',
  './js/utils/sportEvaluator.js',
  './js/data/defaultData.js',
  './js/views/dashboard.js',
  './js/views/menuShopping.js',
  './js/views/foodDiary.js',
  './js/views/sport.js',
  './js/views/growth.js',
  './js/views/settings.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Cache what exists so partial development builds never fail install
      return Promise.allSettled(
        APP_SHELL_ASSETS.map((url) =>
          cache.add(url).catch(() => null)
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Never cache GitHub API calls or non-GET requests
  if (request.method !== 'GET' || url.hostname === 'api.github.com') {
    return;
  }

  // Network-first for same-origin app files so updates arrive quickly, fallback to cache offline
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Stale-while-revalidate for CDN resources (Chart.js, fonts)
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
