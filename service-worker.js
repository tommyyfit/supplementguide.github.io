const APP_VERSION = '4.9.0';
const CACHE_PREFIX = 'supplement-guide-shell-' + encodeURIComponent(self.registration.scope) + '-';
const CACHE_NAME = CACHE_PREFIX + APP_VERSION;
const APP_SHELL = [
    './index.html', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png',
    './tailwind.css', './style.css', './ui-v441.css', './ui-v450.css', './ui-v460.css', './release.css', './fx.js', './translations.js', './supplements.js',
    './brands.js', './products.js', './regulatory-rules.js', './updates.js',
    './script.js', './js/app-entry.js', './js/app-pwa.js', './js/app-core.js',
    './js/app-helpers.js', './js/app-dialogs.js', './js/app-storage.js',
    './js/app-actions.js', './js/app-theme-i18n.js', './js/app-settings.js', './js/app-render.js',
    './js/app-analysis.js', './js/app-regulatory.js', './js/app-products.js', './js/app-routine.js',
    './js/app-modal.js', './js/app-compare.js', './js/app-export.js',
    './js/app-mobile.js', './js/app-boot.js'
];

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL.map(path => new Request(new URL(path, self.registration.scope), { cache: 'reload' })))));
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
        const root = new URL('./', self.registration.scope).pathname;
        const index = new URL('./index.html', self.registration.scope).pathname;
        if (url.pathname !== root && url.pathname !== index) return;
        // Serve the same version of HTML and JS until the user accepts an update.
        // Do not cache an arbitrary network navigation as index.html.
        event.respondWith((async () => {
            const cache = await caches.open(CACHE_NAME);
            return (await cache.match('./index.html')) || Response.error();
        })());
        return;
    }
    const isShellAsset = APP_SHELL.some(path => new URL(path, self.registration.scope).pathname === url.pathname);
    if (!isShellAsset) return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        const shellPath = APP_SHELL.find(path => new URL(path, self.registration.scope).pathname === url.pathname);
        const cached = await cache.match(shellPath);
        if (cached) return cached;
        // A missing shell asset must not be fetched from a different deployment.
        return Response.error();
    })());
});
