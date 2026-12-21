/* Compatibility loader. Application logic lives in /js/app-*.js. */
(function () {
    if (window.__SG_MODULES_LOADING__) return;
    window.__SG_MODULES_LOADING__ = true;

    const currentScript = document.currentScript;
    const baseUrl = currentScript && currentScript.src
        ? new URL('.', currentScript.src)
        : new URL('.', window.location.href);
    const modules = [
        'js/app-core.js',
        'js/app-helpers.js',
        'js/app-dialogs.js',
        'js/app-storage.js',
        'js/app-actions.js',
        'js/app-theme-i18n.js',
        'js/app-render.js',
        'js/app-analysis.js','js/app-regulatory.js','js/app-products.js','js/app-routine.js',
        'js/app-modal.js',
        'js/app-compare.js',
        'js/app-export.js',
        'js/app-mobile.js',
        'js/app-boot.js'
    ];
    let index = 0;

    function loadNext() {
        if (index >= modules.length) return;
        const path = modules[index++];
        const script = document.createElement('script');
        script.src = new URL(path + '?v=4.9.0', baseUrl).href;
        script.async = false;
        script.onload = loadNext;
        script.onerror = function () {
            console.error('Supplement Guide could not load module:', path);
            const grid = document.getElementById('catalog-grid');
            if (grid) {
                grid.textContent = 'Supplement Guide could not load. Check that all files in the js folder are available, then refresh.';
            }
        };
        document.head.appendChild(script);
    }

    loadNext();
})();