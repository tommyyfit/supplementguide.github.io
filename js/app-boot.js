(function () {
    const SG = window.SG = window.SG || {};

    window.openModal = function (id) { return SG.modal.openModal(id); };
    window.closeModal = function () { return SG.modal.closeModal(); };
    window.toggleItem = function (id) { return SG.actions.toggleItem(id); };
    window.removeFromStack = function (id) { return SG.actions.removeFromStack(id); };
    window.clearStack = function () { return SG.actions.clearStack(); };
    window.loadPreset = function (key) { return SG.actions.loadPreset(key); };
    window.toggleCompare = function (id) { return SG.compare.toggleCompare(id); };
    window.clearCompare = function () { return SG.compare.clearCompare(); };
    window.openCompareModal = function () { return SG.compare.openCompareModal(); };
    window.saveStackProfile = function () { return SG.storage.saveStackProfile(); };
    window.exportStackText = function () { return SG.exporter.exportStackText(); };
    window.copyStackToClipboard = function () { return SG.exporter.copyStackToClipboard(); };
    window.shareStack = function () { return SG.storage.shareStack(); };
    window.exportStackJSON = function () { return SG.storage.exportStackJSON(); };
    window.triggerImportJSON = function () { return SG.storage.triggerImportJSON(); };
    window.addProductToStack = function (id) { return SG.products.addToStack(id); };
    window.changeProductServings = function (id, delta) { return SG.products.changeServings(id, delta); };
    window.removeProductFromStack = function (id) { return SG.products.removeFromStack(id); };

    function boot() {
        if (!window.supplements && typeof supplements !== 'undefined') window.supplements = supplements;
        if (!window.uiTranslations && typeof uiTranslations !== 'undefined') window.uiTranslations = uiTranslations;
        if (!window.changeLogData && typeof changeLogData !== 'undefined') window.changeLogData = changeLogData;

        if (!Array.isArray(window.supplements) || !window.uiTranslations || !window.uiTranslations.cs || !window.uiTranslations.en) {
            console.error('Supplement Guide boot failed: base data or translations are unavailable.');
            const grid = document.getElementById('catalog-grid');
            if (grid) grid.textContent = 'Supplement Guide could not start because its data files are unavailable.';
            return;
        }
        SG.init();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot, { once: true });
    } else {
        boot();
    }
})();