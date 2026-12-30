// Una copia per installazione, senza toccare le cache degli altri cabinati.
const SCOPE = self.registration.scope;
const CACHE_NAME = 'octacore:' + SCOPE + ':v14';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];
const GAME_PATHS = new Set(urlsToCache.map(path => new URL(path, SCOPE).pathname));

self.addEventListener('install', event => {
  const requests = urlsToCache.map(path => new Request(new URL(path, SCOPE), { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(requests)));
});

// Attivazione naturale alla chiusura delle vecchie schede. Nessuna pulizia globale.
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || request.headers.has('Range') ||
      url.origin !== self.location.origin || !GAME_PATHS.has(url.pathname)) return;

  event.respondWith((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      const saved = await cache.match(request, { ignoreSearch: true });
      if (saved) return saved;
    } catch {
      // Se il browser limita la memoria locale, resta disponibile la rete.
    }
    return fetch(request);
  })());
});
