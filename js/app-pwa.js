(function () {
    const SG = window.SG = window.SG || {};
    let deferredInstallPrompt = null;
    let installing = false;
    let installedThisSession = false;
    let lastInstallOutcome = '';
    let registrationFailed = false;
    const standalone = window.matchMedia && window.matchMedia('(display-mode: standalone)');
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

    const installStatus = document.getElementById('settings-install-status');
    const installHelp = document.getElementById('settings-install-help');
    const appTitle = document.getElementById('settings-app-title');
    const helpTitle = document.getElementById('settings-install-help-title');
    const instructions = document.getElementById('settings-install-instructions');
    const offlineStatus = document.getElementById('settings-offline-status');

    function isInstalled() {
        return installedThisSession || !!(standalone && standalone.matches) || navigator.standalone === true;
    }

    function refreshUI() {
        const lang = SG.state && SG.state.lang === 'en' ? 'en' : 'cs';
        const cs = lang === 'cs';
        const installed = isInstalled();
        const canPrompt = !!deferredInstallPrompt && !installed && !installing;
        if (appTitle) appTitle.textContent = cs ? 'Aplikace' : 'Application';
        if (helpTitle) helpTitle.textContent = cs ? 'Jak nainstalovat' : 'How to install';
        if (installLabel) installLabel.textContent = cs ? 'Nainstalovat aplikaci' : 'Install app';
        if (installButton) {
            installButton.hidden = !canPrompt;
            installButton.disabled = !canPrompt;
            installButton.setAttribute('aria-label', cs ? 'Nainstalovat Supplement Guide' : 'Install Supplement Guide');
        }
        if (installStatus) installStatus.textContent = installed
            ? (cs ? 'Aplikace je nainstalovaná.' : 'The app is installed.')
            : installing
                ? (cs ? 'Probíhá instalace…' : 'Installation in progress…')
                : canPrompt
                    ? (cs ? 'Otevři aplikaci přímo z plochy nebo nabídky Start.' : 'Open the app directly from your home screen or app launcher.')
                    : lastInstallOutcome === 'accepted'
                        ? (cs ? 'Instalaci dokonči v prohlížeči.' : 'Finish installation in your browser.')
                        : (cs ? 'Instalace závisí na prohlížeči. Návod je níže.' : 'Installation depends on your browser. See instructions below.');
        if (installHelp) installHelp.hidden = installed;
        if (instructions) instructions.textContent = cs
            ? 'Na iPhonu nebo iPadu otevři stránku v Safari, klepni na Sdílet a Přidat na plochu. V Chrome nebo Edge použij nabídku prohlížeče a možnost instalace aplikace, pokud je dostupná. V Safari na Macu hledej Přidat do Docku v nabídce Soubor.'
            : 'On iPhone or iPad, open this page in Safari, tap Share, then Add to Home Screen. In Chrome or Edge, use the browser menu and its install option, if available. In Safari on Mac, look for Add to Dock in the File menu.';
        if (offlineStatus) offlineStatus.textContent = navigator.serviceWorker && navigator.serviceWorker.controller
            ? (cs ? 'Offline režim je připravený.' : 'Offline mode is ready.')
            : registrationFailed || !('serviceWorker' in navigator) || location.protocol === 'file:'
                ? (cs ? 'Offline režim není v tomto prostředí dostupný.' : 'Offline mode is unavailable in this environment.')
                : (cs ? 'Offline režim se připravuje.' : 'Offline mode is preparing.');
        if (networkStatus) {
            networkStatus.hidden = navigator.onLine !== false;
            networkStatus.textContent = 'Offline';
            networkStatus.setAttribute('aria-label', lang === 'cs' ? 'Aplikace je offline' : 'Application is offline');
        }
        if (updateMessage) updateMessage.textContent = lang === 'cs' ? 'Je připravena nová verze aplikace.' : 'A new app version is ready.';
        if (updateButton) updateButton.textContent = lang === 'cs' ? 'Aktualizovat' : 'Update';
    }
    function syncUpdateNotice() {
        const waiting = registration?.waiting;
        const controller = navigator.serviceWorker.controller;
        // First installation can acquire control before its final statechange is delivered.
        const ready = waiting && controller && waiting !== controller && waiting.state === 'installed';
        if (updateNotice) updateNotice.hidden = !ready;
        refreshUI();
    }

    if (installButton) installButton.addEventListener('click', async function () {
        if (!deferredInstallPrompt || installing || isInstalled()) return;
        const promptEvent = deferredInstallPrompt;
        deferredInstallPrompt = null;
        installing = true;
        lastInstallOutcome = '';
        refreshUI();
        try {
            await promptEvent.prompt();
            const choice = await promptEvent.userChoice;
            lastInstallOutcome = choice && choice.outcome === 'accepted' ? 'accepted' : 'dismissed';
        } catch (error) {
            lastInstallOutcome = 'error';
            console.warn('Supplement Guide install prompt was not completed.', error);
        } finally {
            installing = false;
            refreshUI();
            if (!isInstalled() && installHelp) {
                installHelp.open = true;
                const summary = installHelp.querySelector('summary');
                if (summary && summary.getClientRects().length) summary.focus({ preventScroll: true });
            }
        }
    });
    window.addEventListener('beforeinstallprompt', function (event) {
        event.preventDefault();
        deferredInstallPrompt = event;
        lastInstallOutcome = '';
        refreshUI();
    });
    window.addEventListener('appinstalled', function () {
        deferredInstallPrompt = null;
        installedThisSession = true;
        refreshUI();
    });
    if (standalone) {
        if (standalone.addEventListener) standalone.addEventListener('change', refreshUI);
        else if (standalone.addListener) standalone.addListener(refreshUI);
    }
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
                syncUpdateNotice();
                // Attach to in-progress updates too. Navigation may have started one already.
                function observeInstall(installing) {
                    if (!installing) return;
                    installing.addEventListener('statechange', syncUpdateNotice);
                }
                observeInstall(registration.installing);
                registration.addEventListener('updatefound', () => observeInstall(registration.installing));
            })
            .catch(function (error) { registrationFailed = true; refreshUI(); console.warn('Supplement Guide offline support could not be registered.', error); });
        navigator.serviceWorker.addEventListener('controllerchange', function () {
            const shouldReload = updateRequested || hadController;
            hadController = !!navigator.serviceWorker.controller;
            updateRequested = false;
            syncUpdateNotice();
            if (shouldReload && !reloading) { reloading = true; window.location.reload(); }
        });
    }
    SG.pwa = { refreshUI: refreshUI };
    refreshUI();
})();
