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
        const suggestions = document.getElementById('product-search-suggestions');
        let choices = [], activeChoice = -1;
        function closeSuggestions() {
            choices = [];
            activeChoice = -1;
            if (suggestions) {
                suggestions.hidden = true;
                suggestions.replaceChildren();
            }
            searchInput?.setAttribute('aria-expanded', 'false');
            searchInput?.removeAttribute('aria-activedescendant');
        }
        function showSuggestions() {
            closeSuggestions();
            if (!suggestions || !searchInput?.value.trim() || !SG.products || SG.state.catalogView !== 'products') return;
            const lang = SG.state.lang;
            const brands = new Map((window.supplementBrands || []).map(brand => [brand.id, brand.name]));
            choices = SG.products.getFilteredProducts(true).slice(0,5).map((product, index) => {
                const name = product.name?.[lang] || product.name?.cs || '';
                const brand = brands.get(product.brandId) || '';
                const option = document.createElement('li');
                const variant = product.variant?.[lang] || product.variant?.cs || '';
                option.id = 'product-suggestion-' + index;
                option.setAttribute('role','option');
                option.setAttribute('aria-selected','false');
                option.dataset.index = String(index);
                const title = document.createElement('strong');
                title.textContent = name;
                const detail = document.createElement('span');
                detail.textContent = [brand, variant].filter(Boolean).join(' · ');
                option.append(title, detail);
                suggestions.append(option);
                return {id: product.id, label: [brand, name].filter(Boolean).join(' ')};
            });
            suggestions.hidden = !choices.length;
            searchInput.setAttribute('aria-expanded', String(Boolean(choices.length)));
        }
        function acceptSuggestion(index) {
            const choice = choices[index];
            if (!choice) return;
            SG.productSearchChoice = choice; // UI-only: never persisted or shared.
            SG.state.search = searchInput.value = choice.label;
            closeSuggestions();
            if (SG.renderCatalog) SG.renderCatalog();
        }
        if (searchInput) {
            const renderSearch = debounce(function () {
                if (SG.renderCatalog) SG.renderCatalog();
            }, 120);
            searchInput.addEventListener('input', function (event) {
                SG.productSearchChoice = null;
                SG.state.search = event.target.value || '';
                if (searchClear) searchClear.hidden = !SG.state.search;
                if (event.isComposing) closeSuggestions(); else showSuggestions();
                renderSearch();
            });
            searchInput.addEventListener('blur', closeSuggestions);
            searchInput.addEventListener('keydown', function (event) {
                if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
                if (['ArrowDown','ArrowUp'].includes(event.key)) {
                    if (!choices.length) showSuggestions();
                    if (!choices.length) return;
                    event.preventDefault();
                    const step = event.key === 'ArrowDown' ? 1 : -1;
                    activeChoice = activeChoice === -1 && step === -1 ? choices.length - 1
                        : (activeChoice + step + choices.length) % choices.length;
                    const option = suggestions.children[activeChoice];
                    for (const child of suggestions.children) child.setAttribute('aria-selected', String(child === option));
                    searchInput.setAttribute('aria-activedescendant', option.id);
                    option.scrollIntoView({block:'nearest'});
                } else if (choices.length && event.key === 'Enter') {
                    event.preventDefault();
                    if (activeChoice !== -1) acceptSuggestion(activeChoice);
                    else closeSuggestions();
                } else if (choices.length && event.key === 'Escape') {
                    event.preventDefault(); // Keep the search; Escape only dismisses this popup.
                    closeSuggestions();
                } else if (event.key === 'Tab') {
                    closeSuggestions(); // Keep ordinary focus navigation.
                }
            });
        }
        suggestions?.addEventListener('pointerdown', event => {
            if (event.button === 0) event.preventDefault(); // Input retains combobox focus.
        });
        suggestions?.addEventListener('click', event => {
            const option = event.target.closest('[role="option"]');
            if (option) acceptSuggestion(Number(option.dataset.index));
        });
        if (searchClear) {
            searchClear.addEventListener('click', function () {
                if (searchInput) {
                    searchInput.value = '';
                    searchInput.focus();
                }
                SG.productSearchChoice = null;
                closeSuggestions();
                SG.state.search = '';
                searchClear.hidden = true;
                if (SG.renderCatalog) SG.renderCatalog();
            });
        }

        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', function (event) {
                SG.state.sort = ['recommended', 'az', 'za', 'brand', 'checked'].includes(event.target.value) ? event.target.value : 'recommended';
                event.target.value = SG.state.sort;
                SG.saveState();
                if (SG.renderCompareBar) SG.renderCompareBar();
                if (SG.renderCatalog) SG.renderCatalog();
            });
        }

        for (const [key, id, allowed] of [
            ['form','product-form-filter',['all','capsule','tablet','powder','spray','liquid','multiple','unknown']],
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
            const clearFilter = event.target.closest && event.target.closest('[data-clear-filter]');
            if (clearFilter) {
                const key = clearFilter.dataset.clearFilter;
                if (key === 'search') {
                    SG.state.search = '';
                    SG.productSearchChoice = null;
                    closeSuggestions();
                    if (searchInput) searchInput.value = '';
                    if (searchClear) searchClear.hidden = true;
                } else if (key === 'category') SG.state.category = 'All';
                else if (key === 'brand') SG.state.brandFilter = 'all';
                else if (['type','form','source','plan'].includes(key)) {
                    SG.state.productFilters = Object.assign({}, SG.state.productFilters, { [key]: 'all' });
                } else return;
                const focused = document.activeElement === clearFilter;
                SG.saveState();
                if (SG.renderCatalog) SG.renderCatalog();
                if (focused && !clearFilter.isConnected) {
                    const next = document.querySelector('#active-catalog-filters button') ||
                        (key === 'search' ? searchInput : document.querySelector('#category-filters [data-cat="All"]'));
                    next?.focus({ preventScroll: true });
                }
                return;
            }
            const resetButton = event.target.closest && event.target.closest('[data-reset-library-filters]');
            if (resetButton) {
                SG.productSearchChoice = null;
                closeSuggestions();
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
