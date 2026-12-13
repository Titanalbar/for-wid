const CACHE_NAME = 'our-memory-wall-pro-v1';
const CORE_ASSETS = [
    './',
    './index.html',
    './css/style.css?v=1',
    './js/data/letters.js?v=1',
    './js/main.js?v=1',
    './js/gallery.js?v=1',
    './js/audio.js?v=1',
    './js/letters.js?v=1',
    './js/games.js?v=1',
    './manifest.json'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
            )
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    const req = event.request;

    // Audio dan video tetap dialirkan langsung tanpa membebani cache
    if (req.method !== 'GET' || req.url.includes('/assets/audio/') || req.url.includes('/assets/video/')) {
        return;
    }

    // Simpan gambar galeri & photobooth ke cache setelah pertama kali dimuat
    if (req.url.includes('/assets/images/')) {
        event.respondWith(
            caches.match(req).then((cachedPhoto) => {
                if (cachedPhoto) return cachedPhoto;
                return fetch(req).then((networkRes) => {
                    if (networkRes && networkRes.status === 200) {
                        const copy = networkRes.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
                    }
                    return networkRes;
                });
            })
        );
        return;
    }

    // Untuk file kode (HTML/CSS/JS): ambil versi terbaru dulu, pakai cache jika offline
    event.respondWith(
        fetch(req)
            .then((networkRes) => {
                if (networkRes && networkRes.status === 200) {
                    const copy = networkRes.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
                }
                return networkRes;
            })
            .catch(() => caches.match(req))
    );
});
