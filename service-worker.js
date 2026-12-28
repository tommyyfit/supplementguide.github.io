const APP_VERSION = '5.0.4';
const CACHE_PREFIX = 'supplement-guide-shell-' + encodeURIComponent(self.registration.scope) + '-';
const CACHE_NAME = CACHE_PREFIX + APP_VERSION + '-compact';
const APP_SHELL = [
    './index.html',
    './manifest.webmanifest',
    './icons/icon.svg',
    './icons/icon-192.png',
    './icons/icon-512.png',
    './icons/library.svg',
    './privacy.html',
    './products/index.html',
    './styles/product-sheet.css',
    './tailwind.css',
    './script.js',
    './translations.js',
    './supplements.js',
    './brands.js',
    './products.js',
    './regulatory-rules.js',
    './updates.js',
    './styles/base.css',
    './styles/catalogue.css',
    './styles/routine.css',
    './styles/settings.css',
    './styles/tokens.css',
    './styles/workspace.css',
    './js/app-core.js',
    './js/app-entry.js',
    './js/app-pwa.js',
    './js/bootstrap.js',
    './js/core/appearance.js',
    './js/core/commands.js',
    './js/core/events.js',
    './js/core/preferences.js',
    './js/core/storage.js',
    './js/features/analysis.js',
    './js/features/catalogue.js',
    './js/features/comparison.js',
    './js/features/export.js',
    './js/features/ingredient-detail.js',
    './js/features/mobile-stack.js',
    './js/features/motion.js',
    './js/features/products.js',
    './js/features/regulatory.js',
    './js/features/routine.js',
    './js/features/settings.js',
    './js/features/updates.js',
    './js/shared/components.js',
    './js/shared/dialogs.js',
    './js/shared/helpers.js',
    './js/shared/icons.js',
    './js/shared/overlays.js',
];

const paths = new Map(APP_SHELL.map(path => [new URL(path, self.registration.scope).pathname, path]));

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
        if (paths.get(url.pathname) === './privacy.html') {
            event.respondWith(caches.open(CACHE_NAME).then(async cache => await cache.match('./privacy.html') || Response.error()));
            return;
        }
        const directory = new URL('./products/', self.registration.scope).pathname;
        const directoryIndex = new URL('./products/index.html', self.registration.scope).pathname;
        if (url.pathname === directory || url.pathname === directoryIndex) {
            event.respondWith(caches.open(CACHE_NAME).then(async cache => await cache.match('./products/index.html') || Response.error()));
            return;
        }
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
    const shellPath = paths.get(url.pathname);
    if (!shellPath) return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(shellPath);
        if (cached) return cached;
        // A missing shell asset must not be fetched from a different deployment.
        return Response.error();
    })());
});
