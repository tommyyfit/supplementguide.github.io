const APP_VERSION = '4.5.0';
const CACHE_PREFIX = 'supplement-guide-shell-';
const CACHE_NAME = CACHE_PREFIX + APP_VERSION;
const APP_SHELL = [
    './index.html', './manifest.webmanifest', './icons/icon.svg',
    './tailwind.css', './style.css', './ui-v441.css', './ui-v450.css', './translations.js', './supplements.js',
    './brands.js', './products.js', './regulatory-rules.js', './updates.js',
    './script.js', './js/app-entry.js', './js/app-pwa.js', './js/app-core.js',
    './js/app-helpers.js', './js/app-dialogs.js', './js/app-storage.js',
    './js/app-actions.js', './js/app-theme-i18n.js', './js/app-settings.js', './js/app-render.js',
    './js/app-analysis.js', './js/app-regulatory.js', './js/app-products.js',
    './js/app-modal.js', './js/app-compare.js', './js/app-export.js',
    './js/app-mobile.js', './js/app-boot.js'
];

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
});
self.addEventListener('activate', event => {
    event.waitUntil(caches.keys().then(keys => Promise.all(
        keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key))
    )).then(() => self.clients.claim()));
});
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    if (request.mode === 'navigate') {
        event.respondWith((async () => {
            try {
                const response = await fetch(request);
                if (response && response.ok) {
                    const cache = await caches.open(CACHE_NAME);
                    await cache.put('./index.html', response.clone());
                }
                return response;
            } catch (error) {
                const cache = await caches.open(CACHE_NAME);
                return (await cache.match('./index.html')) || Response.error();
            }
        })());
        return;
    }
    const isShellAsset = APP_SHELL.some(path => new URL(path, self.registration.scope).pathname === url.pathname);
    if (!isShellAsset) return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response && response.ok) await cache.put(request, response.clone());
        return response;
    })());
});
