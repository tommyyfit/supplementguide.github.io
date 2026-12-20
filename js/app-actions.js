(function () {
    const SG = window.SG = window.SG || {};

    const presetStacks = {
        sleep: [41, 42, 43, 24, 47],
        strength: [1, 2, 4, 5, 10],
        energy: [13, 14, 15, 18, 20],
        focus: [16, 17, 21, 22, 14],
        health: [26, 27, 28, 24, 35]
    };

    function toggleItem(id) {
        id = Number(id);
        if (!Number.isSafeInteger(id) || !(window.supplements || []).some(function (item) { return Number(item.id) === id; })) return;
        if (!Array.isArray(SG.state.stack)) SG.state.stack = [];
        const t = window.uiTranslations[SG.state.lang];
        const idx = SG.state.stack.indexOf(id);
        if (idx > -1) {
            SG.state.stack.splice(idx, 1);
            SG.helpers.showToast(t.toastRemoved);
        } else {
            SG.state.stack.push(id);
            SG.helpers.showToast(t.toastAdded);
        }
        SG.syncUI();
        if (SG.currentModalId) SG.modal.openModal(SG.currentModalId);
    }

    function removeFromStack(id) {
        SG.state.stack = (SG.state.stack || []).filter(function (value) { return Number(value) !== Number(id); });
        SG.helpers.showToast(window.uiTranslations[SG.state.lang].toastRemoved);
        SG.syncUI();
    }

    async function clearStack() {
        const t = window.uiTranslations[SG.state.lang];
        const ok = await SG.dialogs.showConfirm({
            title: t.confirmClearTitle,
            message: t.clearConfirm,
            confirmText: t.dialogConfirm
        });
        if (!ok) return;
        SG.state.stack = [];
        SG.state.productStack = [];
        SG.syncUI();
    }

    function loadPreset(key) {
        const ids = presetStacks[key];
        if (!ids) return;
        const valid = new Set((window.supplements || []).map(function (item) { return Number(item.id); }));
        SG.state.stack = ids.filter(function (id) { return valid.has(Number(id)); });
        SG.syncUI();
        const t = window.uiTranslations[SG.state.lang];
        SG.helpers.showToast(t.presetLoaded + ': ' + t['preset' + SG.helpers.capitalize(key)]);
    }

    function setupEvents() {
        if (SG.eventsBound) return;
        SG.eventsBound = true;

        function debounce(fn, delay) {
            let timer = null;
            return function () {
                const args = arguments;
                clearTimeout(timer);
                timer = setTimeout(function () {
                    fn.apply(null, args);
                }, delay || 150);
            };
        }

        const searchInput = document.getElementById('search-input');
        const searchClear = document.getElementById('search-clear');
        if (searchInput) {
            const renderSearch = debounce(function () {
                if (SG.renderCatalog) SG.renderCatalog();
            }, 120);
            searchInput.addEventListener('input', function (event) {
                SG.state.search = event.target.value || '';
                if (searchClear) searchClear.hidden = !SG.state.search;
                renderSearch();
            });
        }
        if (searchClear) {
            searchClear.addEventListener('click', function () {
                if (searchInput) {
                    searchInput.value = '';
                    searchInput.focus();
                }
                SG.state.search = '';
                searchClear.hidden = true;
                if (SG.renderCatalog) SG.renderCatalog();
            });
        }

        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', function (event) {
                SG.state.sort = ['recommended', 'az'].includes(event.target.value) ? event.target.value : 'recommended';
                event.target.value = SG.state.sort;
                SG.saveState();
                if (SG.renderCatalog) SG.renderCatalog();
            });
        }

        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) themeToggle.addEventListener('click', SG.toggleDarkMode);
        document.querySelectorAll('[data-catalog-view]').forEach(function (button) {
            button.addEventListener('click', function () {
                SG.state.catalogView = button.dataset.catalogView === 'products' ? 'products' : 'ingredients';
                SG.saveState();
                if (SG.renderCatalog) SG.renderCatalog();
            });
        });
        document.querySelectorAll('[data-brand-filter]').forEach(function (button) {
            button.addEventListener('click', function () {
                SG.state.brandFilter = ['gymbeam', 'vilgain'].includes(button.dataset.brandFilter) ? button.dataset.brandFilter : 'all';
                SG.saveState();
                if (SG.renderCatalog) SG.renderCatalog();
            });
        });
        document.querySelectorAll('[data-catalog-layout]').forEach(function (button) {
            button.addEventListener('click', function () {
                SG.state.catalogLayout = button.dataset.catalogLayout === 'list' ? 'list' : 'grid';
                SG.saveState();
                if (SG.applyTheme) SG.applyTheme(true);
                if (SG.renderCatalog) SG.renderCatalog();
            });
        });
        const langToggle = document.getElementById('lang-toggle');
        if (langToggle) langToggle.addEventListener('click', SG.toggleLanguage);

        document.addEventListener('click', function (event) {
            const resetButton = event.target.closest && event.target.closest('[data-reset-library-filters]');
            if (resetButton) {
                SG.state.search = '';
                SG.state.category = 'All';
                SG.state.brandFilter = 'all';
                if (searchInput) searchInput.value = '';
                const sortSelect = document.getElementById('sort-select');
                if (sortSelect) sortSelect.value = SG.state.sort || 'recommended';
                if (searchClear) searchClear.hidden = true;
                if (SG.renderCatalog) SG.renderCatalog();
                return;
            }
            const button = event.target.closest && event.target.closest('.filter-btn');
            if (!button) return;
            SG.state.category = button.dataset.cat || 'All';
            if (SG.renderCatalog) SG.renderCatalog();
        });

        const modal = document.getElementById('modal-backdrop');
        if (modal) {
            modal.addEventListener('click', function (event) {
                if (event.target === modal) SG.modal.closeModal();
            });
        }

        const jsonInput = document.getElementById('json-import-input');
        if (jsonInput) jsonInput.addEventListener('change', SG.storage.handleImportJSON);

        const dialogBackdrop = document.getElementById('app-dialog-backdrop');
        if (dialogBackdrop) {
            dialogBackdrop.addEventListener('click', function (event) {
                if (event.target === dialogBackdrop) SG.dialogs.resolveDialog(false);
            });
        }
        const cancelBtn = document.getElementById('dialog-cancel');
        if (cancelBtn) cancelBtn.addEventListener('click', function () { SG.dialogs.resolveDialog(false); });
        const confirmBtn = document.getElementById('dialog-confirm');
        if (confirmBtn) confirmBtn.addEventListener('click', function () { SG.dialogs.resolveDialog(true); });

        function trapTabFocus(container, event) {
            const focusable = Array.from(container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
                .filter(function (element) { return element.getClientRects().length > 0 && !element.closest('[hidden], .hidden'); });
            if (!focusable.length) { event.preventDefault(); if (container.focus) container.focus(); return; }
            const first = focusable[0], last = focusable[focusable.length - 1];
            if (event.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && (document.activeElement === last || !container.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
        }
        document.addEventListener('keydown', function (event) {
            const target = event.target;
            const editing = target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
            if (!editing && event.key === '/' && searchInput) {
                event.preventDefault();
                searchInput.focus();
                return;
            }
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                if (searchInput) { searchInput.focus(); searchInput.select(); }
                return;
            }
            const dialogBackdrop = document.getElementById('app-dialog-backdrop');
            const dialogOpen = dialogBackdrop && !dialogBackdrop.classList.contains('hidden');
            const modalBackdrop = document.getElementById('modal-backdrop');
            const modalOpen = modalBackdrop && !modalBackdrop.classList.contains('hidden');
            if (event.key === 'Tab' && dialogOpen) { trapTabFocus(dialogBackdrop, event); return; }
            if (event.key === 'Tab' && modalOpen) { trapTabFocus(modalBackdrop, event); return; }
            if (event.key !== 'Escape') return;
            if (dialogOpen) { SG.dialogs.resolveDialog(false); return; }
            if (modalOpen) SG.modal.closeModal();
            if (SG.exporter) SG.exporter.closeExportModal();
        });
    }

    SG.actions = {
        toggleItem: toggleItem,
        removeFromStack: removeFromStack,
        clearStack: clearStack,
        loadPreset: loadPreset
    };
    SG.setupEvents = setupEvents;
})();
