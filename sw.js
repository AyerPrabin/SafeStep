const CACHE_NAME = 'safestep-v2';
const ASSETS = ['./shield.svg', './index.html', './styles.css', './script.js', './manifest.json', './haha.ogg', './timer.ogg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('fetch', (e) => {
  e.respondWith(caches.match(e.request, {cacheName: CACHE_NAME}).then((res) => res || fetch(e.request)));
});