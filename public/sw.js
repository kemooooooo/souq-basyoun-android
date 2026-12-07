const CACHE = 'souq-basyoun-v11';
const SHELL = ['./', './index.html', './app.js', './app.css', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;
    if (new URL(request.url).origin !== self.location.origin) return;
    // live data is never served from the cache (vendor edits must show up at once); only photos are cached
    const u = new URL(request.url);
    if (u.pathname.startsWith('/api/') && !u.pathname.startsWith('/api/photo/')) return;
    // Pages are network-first: each address (/shops, /shop/<id>, ...) has its own HTML with its own
    // title and starting route, so a stale copy would open the wrong screen. Assets stay cache-first.
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).then((response) => {
                if (response && response.ok) {
                    const copy = response.clone();
                    caches.open(CACHE).then((cache) => cache.put(request, copy));
                }
                return response;
            }).catch(() => caches.match(request).then((cached) => cached || caches.match('./index.html')))
        );
        return;
    }
    event.respondWith(
        caches.match(request).then((cached) => {
            const network = fetch(request).then((response) => {
                if (response && response.ok) {
                    const copy = response.clone();
                    caches.open(CACHE).then((cache) => cache.put(request, copy));
                }
                return response;
            }).catch(() => cached || caches.match('./index.html'));
            return cached || network;
        })
    );
});
