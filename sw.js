const CACHE_NAME = 'safestep-v5';
const ASSETS = [
  './', './index.html', './styles.css?v=5', './script.js?v=5',
  './shield.svg?v=5', './favicon.svg?v=5', './manrope.woff2',
  './manifest.json?v=5', './haha.ogg', './timer.ogg'
];
const scope = self.registration.scope;
const urls = new Set(ASSETS.map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll([...urls].map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => /^safestep-v\d+$/.test(key) && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const url = new URL(request.url);
  if (request.mode === 'navigate') {
    url.search = '';
    if (url.href !== scope && url.href !== scope + 'index.html') return;
  } else if (!urls.has(url.href)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request, {cache: 'no-cache'});
      if (response.ok) {
        await cache.put(url.href, response.clone()).catch(() => {});
        return response;
      }
      return (await cache.match(url.href)) || response;
    } catch (error) {
      const saved = await cache.match(url.href);
      if (saved) return saved;
      throw error;
    }
  })());
});
