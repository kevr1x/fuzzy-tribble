// Увеличивайте версию при каждом выпуске с изменёнными офлайн-ресурсами.
const BUILD_VERSION = '2026-12-20-1';
const CACHE_PREFIX = 'schedule-timer-';
const CACHE_NAME = CACHE_PREFIX + BUILD_VERSION;

const ASSETS = [
  './',
  './index.html',
  './color-cards.html',
  './tailwind.css',
  './manifest.json',
  './icon.png',
  './icon-fg.png',
  './JetBrainsMono-Regular.ttf',
  './JetBrainsMono-Bold.ttf'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        ASSETS.map((url) =>
          cache.add(url).catch((err) => {
            console.warn('[SW] Не удалось закэшировать:', url, err);
          })
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(new Request(event.request, { cache: 'no-store' }))
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
