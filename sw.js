const CACHE_NAME = 'myfichebilan-mfb-v131';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/logo-mfb.png', './icons/logo-512.png', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then(res => { if (res.ok) caches.open(CACHE_NAME).then(c => c.put(req, res.clone())); return res; }).catch(() => caches.match(req).then(c => c || caches.match('./index.html'))));
  } else {
    event.respondWith(caches.match(req).then(c => c || fetch(req).then(res => { if (res.ok) caches.open(CACHE_NAME).then(cache => cache.put(req, res.clone())); return res; })));
  }
});
