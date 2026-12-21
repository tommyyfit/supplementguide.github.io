(function () {
    const SG = window.SG = window.SG || {};
    let deferredInstallPrompt = null;
    let registration = null;
    let updateRequested = false;
    let hadController = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
    let reloading = false;
    const installButton = document.getElementById('install-app-btn');
    const installLabel = document.getElementById('install-app-label');
    const networkStatus = document.getElementById('network-status');
    const updateNotice = document.getElementById('app-update-notice');
    const updateMessage = document.getElementById('app-update-message');
    const updateButton = document.getElementById('app-update-button');

    function refreshUI() {
        const lang = SG.state && SG.state.lang === 'en' ? 'en' : 'cs';
        if (installLabel) installLabel.textContent = lang === 'cs' ? 'Nainstalovat' : 'Install';
        if (installButton) installButton.setAttribute('aria-label', lang === 'cs' ? 'Nainstalovat Supplement Guide' : 'Install Supplement Guide');
        if (networkStatus) {
            networkStatus.hidden = navigator.onLine !== false;
            networkStatus.textContent = 'Offline';
            networkStatus.setAttribute('aria-label', lang === 'cs' ? 'Aplikace je offline' : 'Application is offline');
        }
        if (updateMessage) updateMessage.textContent = lang === 'cs' ? 'Je připravena nová verze aplikace.' : 'A new app version is ready.';
        if (updateButton) updateButton.textContent = lang === 'cs' ? 'Aktualizovat' : 'Update';
    }
    function showUpdateNotice() { if (updateNotice) updateNotice.hidden = false; refreshUI(); }

    if (installButton) installButton.addEventListener('click', async function () {
        if (!deferredInstallPrompt) return;
        const promptEvent = deferredInstallPrompt;
        deferredInstallPrompt = null;
        installButton.hidden = true;
        try { await promptEvent.prompt(); await promptEvent.userChoice; }
        catch (error) { console.warn('Supplement Guide install prompt was not completed.', error); }
    });
    window.addEventListener('beforeinstallprompt', function (event) {
        event.preventDefault();
        deferredInstallPrompt = event;
        if (installButton) installButton.hidden = false;
        refreshUI();
    });
    window.addEventListener('appinstalled', function () {
        deferredInstallPrompt = null;
        if (installButton) installButton.hidden = true;
    });
    window.addEventListener('online', refreshUI);
    window.addEventListener('offline', refreshUI);

    if (updateButton) updateButton.addEventListener('click', function () {
        if (!registration || !registration.waiting) return;
        updateRequested = true;
        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    });

    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
        const scopeUrl = new URL('../', import.meta.url);
        const workerUrl = new URL('../service-worker.js', import.meta.url);
        navigator.serviceWorker.register(workerUrl.href, { scope: scopeUrl.href })
            .then(function (activeRegistration) {
                registration = activeRegistration;
                if (registration.waiting && navigator.serviceWorker.controller) showUpdateNotice();
                registration.addEventListener('updatefound', function () {
                    const installing = registration.installing;
                    if (!installing) return;
                    installing.addEventListener('statechange', function () {
                        if (installing.state === 'installed' && navigator.serviceWorker.controller) showUpdateNotice();
                    });
                });
                registration.update().catch(function () {});
            })
            .catch(function (error) { console.warn('Supplement Guide offline support could not be registered.', error); });
        navigator.serviceWorker.addEventListener('controllerchange', function () {
            const shouldReload = updateRequested || hadController;
            hadController = !!navigator.serviceWorker.controller;
            updateRequested = false;
            if (shouldReload && !reloading) { reloading = true; window.location.reload(); }
        });
    }
    SG.pwa = { refreshUI: refreshUI };
    refreshUI();
})();
