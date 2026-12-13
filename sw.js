const CACHE_NAME = 'our-memory-wall-v8';
const CORE_ASSETS = [
    './',
    './index.html',
    './style.css?v=5',
    './surat.js?v=2',
    './script.js?v=10',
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

    // Video dan lagu tetap dialirkan langsung tanpa membebani cache
    if (req.method !== 'GET' || req.url.includes('/lagu/') || req.url.includes('/video/')) {
        return;
    }

    // Simpan foto galeri & strip fotobox ke cache setelah pertama kali dimuat
    if (req.url.includes('/foto/') || req.url.includes('/fotobox/')) {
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
