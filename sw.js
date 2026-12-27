const CACHE_NAME = 'tools-v7';
const ASSETS = [
    '/',
    '/index.html',
    '/manifest.json',
    '/emoji.html'
];

self.addEventListener('install', event => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
        event.respondWith(
            fetch(req).then(res => {
                const copy = res.clone();
                caches.open(CACHE_NAME).then(cache => cache.put(req, copy)).catch(() => {});
                return res;
            }).catch(() => caches.match(req))
        );
        return;
    }
    event.respondWith(
        caches.match(req).then(response => response || fetch(req))
    );
});
