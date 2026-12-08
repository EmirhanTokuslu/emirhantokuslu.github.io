const CACHE_NAME = "emirhan-site-v4";

const CORE_ASSETS = [
    "/",
    "/index.html",
    "/manifest.json",
    "/images/favicon-32.png",
    "/images/apple-touch-icon.png",
    "/images/main_bg.webp",
    "/pages/css/style.css?v=20261208-4",
    "/pages/css/hakkimda.css?v=20261208-4",
    "/pages/css/sertifika.css?v=20261208-4",
    "/pages/css/iletisim.css?v=20261208-4",
    "/pages/css/cv.css?v=20261208-4",
    "/pages/css/404.css?v=20261208-4",
    "/pages/js/index.js?v=20261208-4",
    "/pages/js/hakkimda.js?v=20261208-4",
    "/pages/js/sertifika.js?v=20261208-4",
    "/pages/js/iletisim.js?v=20261208-4",
    "/pages/js/cv.js?v=20261208-4",
    "/pages/js/sw-register.js?v=20261208-4"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) =>
            Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))
        )
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", (event) => {
    const request = event.request;
    if (request.method !== "GET") return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    if (response && response.ok) {
                        const copy = response.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                    }
                    return response;
                })
                .catch(() => caches.match(request).then((cached) => cached || caches.match("/index.html")))
        );
        return;
    }

    event.respondWith(
        caches.match(request).then((cached) => {
            const network = fetch(request)
                .then((response) => {
                    if (response && response.ok) {
                        const copy = response.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                    }
                    return response;
                })
                .catch(() => cached);
            return cached || network;
        })
    );
});
