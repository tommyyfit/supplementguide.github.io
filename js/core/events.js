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
        // Legacy presets are not published recommendations. Do not change a user's plan.
        SG.helpers.showToast(SG.state.lang === 'cs' ? 'Předvolby čekají na odbornou kontrolu.' : 'Presets are awaiting review.', 'warn');
        return false;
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
                SG.state.sort = ['recommended', 'az', 'za'].includes(event.target.value) ? event.target.value : 'recommended';
                event.target.value = SG.state.sort;
                SG.saveState();
                if (SG.renderCompareBar) SG.renderCompareBar();
                if (SG.renderCatalog) SG.renderCatalog();
            });
        }

        for (const [key, id, allowed] of [
            ['type','product-type-filter',['all','food','food_supplement','unknown']],
            ['source','product-source-filter',['all','confirmed','pending','conflict']],
            ['plan','product-plan-filter',['all','selected','unselected']]
        ]) {
            document.getElementById(id)?.addEventListener('change', function (event) {
                SG.state.productFilters = Object.assign({}, SG.state.productFilters, { [key]: allowed.includes(event.target.value) ? event.target.value : 'all' });
                SG.renderCatalog();
            });
        }
        document.getElementById('footer-top')?.addEventListener('click', () => document.getElementById('home-top')?.click());
        document.getElementById('footer-settings')?.addEventListener('click', () => SG.settings.open());
        document.getElementById('footer-updates')?.addEventListener('click', () => document.getElementById('updates-toggle')?.click());
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) themeToggle.addEventListener('click', SG.toggleDarkMode);
        document.querySelectorAll('[data-catalog-view]').forEach(function (button) {
            button.addEventListener('click', function () {
                if (button.dataset.catalogView === SG.state.catalogView) return;
                SG.state.category = 'All';
                SG.state.catalogView = button.dataset.catalogView === 'products' ? 'products' : 'ingredients';
                SG.saveState();
                if (SG.renderCompareBar) SG.renderCompareBar();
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
        langToggle.addEventListener('click', event => {
            const button = event.target.closest('button[data-language]');
            if (button) SG.setLanguage(button.dataset.language);
        });
        langToggle.addEventListener('keydown', event => {
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            if (!['Home', 'End', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
            event.preventDefault();
            const lang = ['Home', 'ArrowLeft'].includes(event.key) ? 'cs' : 'en';
            langToggle.querySelector('[data-language="' + lang + '"]').focus();
            SG.setLanguage(lang);
        });

        document.addEventListener('click', function (event) {
            const resetButton = event.target.closest && event.target.closest('[data-reset-library-filters]');
            if (resetButton) {
                SG.state.search = '';
                SG.state.category = 'All';
                SG.state.brandFilter = 'all';
                SG.state.productFilters = {};
                SG.saveState();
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

        window.addEventListener('hashchange', async () => {
            if (!location.hash.startsWith('#stack=')) return;
            await SG.storage.loadSharedStack();
            SG.syncUI(false);
        });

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

        document.addEventListener('keydown', function (event) {
            const target = event.target;
            if (event.defaultPrevented) return;
            if (event.key === 'Enter' && target.id === 'dialog-input' && !event.isComposing) {
                event.preventDefault();
                SG.dialogs.resolveDialog(true);
                return;
            }
            const overlayOpen = Array.from(document.querySelectorAll('[aria-modal=true]'))
                .some(el => !el.closest('[hidden],.hidden,[aria-hidden=true]'));
            const editing = target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
            if (!overlayOpen && !editing && event.key === '/' && searchInput) {
                event.preventDefault();
                searchInput.focus();
                return;
            }
            if (!overlayOpen && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                if (searchInput) { searchInput.focus(); searchInput.select(); }
                return;
            }
            const dialogBackdrop = document.getElementById('app-dialog-backdrop');
            const dialogOpen = dialogBackdrop && !dialogBackdrop.classList.contains('hidden');
            const modalBackdrop = document.getElementById('modal-backdrop');
            const modalOpen = modalBackdrop && !modalBackdrop.classList.contains('hidden');
            if (event.key === 'Tab') {
                const top = ['app-dialog-backdrop', 'modal-backdrop', 'export-modal-overlay', 'compare-modal-overlay', 'updates-modal']
                    .map(id => document.getElementById(id))
                    .find(el => el && !el.hidden && !el.classList.contains('hidden'));
                if (top) SG.ui.trapTabFocus(top, event);
                return;
            }
            if (event.key !== 'Escape') return;
            if (dialogOpen) { event.preventDefault(); SG.dialogs.resolveDialog(false); return; }
            if (modalOpen) { event.preventDefault(); SG.modal.closeModal(); }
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
