(function () {
    const SG = window.SG = window.SG || {};

    function getItemPriority(item) { return -Number(item.id || 0); }

    function sortItems(items) {
        const sorted = items.slice();
        const lang = SG.state.lang;
        if (SG.state.sort === 'az') {
            return sorted.sort(function (a, b) {
                return ((a.name && (a.name[lang] || a.name.cs)) || '').localeCompare((b.name && (b.name[lang] || b.name.cs)) || '', lang);
            });
        }
        return sorted.sort(function (a, b) {
            return (getItemPriority(b) - getItemPriority(a)) || (((a.name && (a.name[lang] || a.name.cs)) || '').localeCompare((b.name && (b.name[lang] || b.name.cs)) || '', lang));
        });
    }

    function getFilteredIngredients() {
        const lang = SG.state.lang;
        const term = SG.helpers.normalizeText(SG.state.search || '');
        const category = SG.state.category || 'All';
        const filtered = (window.supplements || []).filter(function (item) {
            if (category !== 'All' && item.category !== category) return false;
            if (!term) return true;
            const haystack = []
                .concat([item.name && item.name[lang], item.name && item.name.cs, item.name && item.name.en])
                .concat(item.reviewStatus === 'reviewed' ? [item.description && item.description[lang], item.description && item.description.cs, item.description && item.description.en] : [])
                .concat(item.reviewStatus === 'reviewed' && item.benefits ? (item.benefits[lang] || []).concat(item.benefits.cs || [], item.benefits.en || []) : [])
                .concat(item.contains || [])
                .concat(item.category)
                .concat((((window.uiTranslations || {})[lang] || {}).cats || {})[item.category])
                .filter(Boolean)
                .map(SG.helpers.normalizeText)
                .join(' ');
            return haystack.includes(term);
        });
        return sortItems(filtered);
    }

    function getLibraryCategories() {
        const source = SG.state.catalogView === 'products'
            ? (window.supplementProducts || [])
            : (window.supplements || []);
        return Array.from(new Set(source.map(function (item) {
            return String(item && item.category || '').trim();
        }).filter(Boolean)));
    }

    function renderCategoryFilters() {
        const container = document.getElementById('category-filters');
        if (!container) return;
        const lang = SG.state.lang;
        const t = (window.uiTranslations || {})[lang] || {};
        const labels = Object.assign({}, t.cats || {}, t.productCats || {});
        const categories = getLibraryCategories();
        if (SG.state.category !== 'All' && !categories.includes(SG.state.category)) {
            SG.state.category = 'All';
        }
        const entries = [{ value: 'All', label: (t.cats && t.cats.All) || (lang === 'cs' ? 'Vše' : 'All') }]
            .concat(categories.map(function (category) {
                return { value: category, label: labels[category] || category };
            }));
        const signature = JSON.stringify(entries);
        if (container.dataset.categorySignature !== signature) {
            container.innerHTML = entries.map(function (entry) {
                return '<button type="button" class="filter-btn" data-cat="' + SG.helpers.esc(entry.value) +
                    '" aria-pressed="' + String(SG.state.category === entry.value) + '">' +
                    SG.helpers.esc(entry.label) + '</button>';
            }).join('');
            container.dataset.categorySignature = signature;
        }
        container.querySelectorAll('[data-cat]').forEach(function (button) {
            button.setAttribute('aria-pressed', String(button.dataset.cat === SG.state.category));
        });
    }

    function updateLibraryChrome() {
        const lang = SG.state.lang;
        const isProducts = SG.state.catalogView === 'products';
        const layout = SG.state.catalogLayout === 'list' ? 'list' : 'grid';
        const root = document.documentElement;
        if (root) root.dataset.catalogLayout = layout;

        const categoryFilters = document.getElementById('category-filters');
        const brandFilters = document.getElementById('brand-filters');
        const productNote = document.getElementById('product-catalog-note');
        if (categoryFilters) {
            categoryFilters.classList.remove('hidden');
            renderCategoryFilters();
        }
        if (brandFilters) brandFilters.classList.toggle('hidden', !isProducts);
        if (productNote) productNote.classList.toggle('hidden', !isProducts);

        document.querySelectorAll('[data-catalog-view]').forEach(function (button) {
            button.setAttribute('aria-pressed', String(button.dataset.catalogView === SG.state.catalogView));
        });
        document.querySelectorAll('[data-catalog-layout]').forEach(function (button) {
            button.setAttribute('aria-pressed', String(button.dataset.catalogLayout === layout));
        });
        document.querySelectorAll('[data-brand-filter]').forEach(function (button) {
            button.setAttribute('aria-pressed', String(button.dataset.brandFilter === (SG.state.brandFilter || 'all')));
        });
        document.querySelectorAll('[data-cat]').forEach(function (button) {
            button.setAttribute('aria-pressed', String(button.dataset.cat === (SG.state.category || 'All')));
        });

        const searchInput = document.getElementById('search-input');
        const clearButton = document.getElementById('search-clear');
        if (clearButton) clearButton.hidden = !(searchInput && searchInput.value);

        const ingredientCount = document.getElementById('library-ingredient-count');
        const productCount = document.getElementById('library-product-count');
        const brandCount = document.getElementById('library-brand-count');
        if (ingredientCount) ingredientCount.textContent = String((window.supplements || []).length);
        if (productCount) productCount.textContent = String((window.supplementProducts || []).length);
        if (brandCount) brandCount.textContent = String((window.supplementBrands || []).length);
    }

    function updateCatalogResults(count, total) {
        const lang = SG.state.lang;
        const result = document.getElementById('catalog-results-count');
        if (result) {
            const label = lang === 'cs' ? 'záznamů' : 'records';
            result.textContent = count + ' / ' + total + ' ' + label;
        }
    }

    function emptyStateMarkup(t) {
        const title = t.libraryEmptyTitle || t.notFound;
        const description = t.libraryEmptyDescription || (SG.state.lang === 'cs'
            ? 'Zkus změnit hledaný výraz nebo upravit filtry.'
            : 'Try another search or adjust your filters.');
        const reset = t.libraryResetFilters || (SG.state.lang === 'cs' ? 'Vymazat filtry' : 'Clear filters');
        return '<div class="sg-empty-state">' +
            '<span class="sg-empty-state__icon" aria-hidden="true">⌕</span>' +
            '<h3>' + SG.helpers.esc(title) + '</h3>' +
            '<p>' + SG.helpers.esc(description) + '</p>' +
            '<button type="button" class="sg-secondary-button" data-reset-library-filters>' + SG.helpers.esc(reset) + '</button>' +
        '</div>';
    }

    function renderCatalog() {
        updateLibraryChrome();
        const grid = document.getElementById('catalog-grid');
        const productGrid = document.getElementById('product-grid');
        const isProducts = SG.state.catalogView === 'products';
        if (grid) grid.classList.toggle('hidden', isProducts);
        if (productGrid) productGrid.classList.toggle('hidden', !isProducts);
        if (isProducts) {
            if (SG.products) SG.products.renderCatalog();
            return;
        }
        if (!grid || !window.supplements || !window.uiTranslations) return;
        const lang = SG.state.lang;
        const t = window.uiTranslations[lang];
        const categoryLabels = t.cats || {};
        const filtered = getFilteredIngredients();
        updateCatalogResults(filtered.length, (window.supplements || []).length);

        if (!filtered.length) {
            grid.innerHTML = emptyStateMarkup(t);
            return;
        }

        grid.innerHTML = filtered.map(function (item) {
            const id = Number(item.id);
            const active = (SG.state.stack || []).includes(id);
            const inCompare = (SG.state.compareList || []).includes(id);
            const nameText = (item.name && (item.name[lang] || item.name.cs)) || '';
            const descText = item.reviewStatus === 'reviewed'
                ? ((item.description && (item.description[lang] || item.description.cs)) || '')
                : t.legacyPendingDescription;
            const category = categoryLabels[item.category] || item.category || '';
            const statusText = item.reviewStatus === 'reviewed' ? t.reviewedShort : t.reviewPendingShort;
            const detailLabel = t.detail || (lang === 'cs' ? 'Detail' : 'Details');
            const compareLabel = t.compareBtn || (lang === 'cs' ? 'Porovnat' : 'Compare');
            const addLabel = active ? (t.removeStack || 'Remove from plan') : (t.addStack || 'Add to plan');
            return '<article class="sg-ingredient-card card-hover">' +
                '<button type="button" class="sg-ingredient-card__main" onclick="openModal(' + id + ')" aria-label="' +
                    SG.helpers.esc((lang === 'cs' ? 'Otevřít detail: ' : 'Open details: ') + nameText) + '">' +
                    '<div class="sg-card-topline">' +
                        '<span class="sg-ingredient-icon icon-bg-' + SG.helpers.esc(item.category || 'default') + '">' + SG.helpers.esc(item.icon || '◈') + '</span>' +
                        '<span class="sg-category-pill">' + SG.helpers.esc(category) + '</span>' +
                    '</div>' +
                    '<span class="sg-ingredient-card__name">' + SG.helpers.esc(nameText) + '</span>' +
                    '<span class="sg-ingredient-card__description">' + SG.helpers.esc(descText) + '</span>' +
                    '<span class="sg-review-state ' + (item.reviewStatus === 'reviewed' ? 'is-reviewed' : 'is-pending') + '">' +
                        '<span class="sg-review-state__dot" aria-hidden="true"></span>' + SG.helpers.esc(statusText) +
                    '</span>' +
                '</button>' +
                '<div class="sg-ingredient-card__footer">' +
                    '<button type="button" class="sg-text-button" onclick="openModal(' + id + ')">' + SG.helpers.esc(detailLabel) + '</button>' +
                    '<div class="sg-card-actions">' +
                        '<button type="button" class="sg-icon-action ' + (inCompare ? 'is-active' : '') + '" onclick="toggleCompare(' + id + ')" aria-label="' + SG.helpers.esc(compareLabel) + '" aria-pressed="' + String(inCompare) + '" title="' + SG.helpers.esc(compareLabel) + '">⇄</button>' +
                        '<button type="button" class="sg-icon-action sg-icon-action--primary ' + (active ? 'is-active' : '') + '" onclick="toggleItem(' + id + ')" aria-label="' + SG.helpers.esc(addLabel) + '" aria-pressed="' + String(active) + '" title="' + SG.helpers.esc(addLabel) + '">' + (active ? '✓' : '+') + '</button>' +
                    '</div>' +
                '</div>' +
            '</article>';
        }).join('');
    }

    function renderStackScore(count, flags, pairings, t) {
        const element = document.getElementById('stack-score-widget');
        if (!element) return;
        if (!count) {
            element.classList.add('hidden');
            element.innerHTML = '';
            return;
        }
        element.classList.remove('hidden');
        const lang = SG.state.lang;
        const itemLabel = lang === 'cs'
            ? (count === 1 ? 'položka' : count >= 2 && count <= 4 ? 'položky' : 'položek')
            : (count === 1 ? 'item' : 'items');
        const flagLabel = lang === 'cs' ? 'upozornění k ověření' : (flags === 1 ? 'note to review' : 'notes to review');
        const pairingLabel = lang === 'cs'
            ? (pairings === 1 ? 'katalogová vazba' : 'katalogových vazeb')
            : (pairings === 1 ? 'catalogue pairing' : 'catalogue pairings');
        element.innerHTML = '' +
            '<div class="space-y-2">' +
                '<div class="flex items-center justify-between gap-3">' +
                    '<p class="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">' + SG.helpers.esc(t.stackOverviewTitle) + '</p>' +
                    '<strong class="text-sm font-black text-slate-900 dark:text-white">' + count + ' ' + itemLabel + '</strong>' +
                '</div>' +
                '<div class="flex flex-wrap gap-2 text-[10px] font-bold">' +
                    '<span class="px-2.5 py-1 rounded-lg bg-yellow-500/10 text-yellow-700 dark:text-yellow-300">' + flags + ' ' + SG.helpers.esc(flagLabel) + '</span>' +
                    '<span class="px-2.5 py-1 rounded-lg bg-brand-500/10 text-brand-700 dark:text-brand-300">' + pairings + ' ' + SG.helpers.esc(pairingLabel) + '</span>' +
                '</div>' +
                '<p class="text-[10px] leading-relaxed text-slate-400 dark:text-slate-500">' + SG.helpers.esc(t.stackOverviewNote) + '</p>' +
            '</div>';
    }

    SG.emptyCatalogState = emptyStateMarkup;
    SG.getLibraryCategories = getLibraryCategories;
    SG.renderCategoryFilters = renderCategoryFilters;
    SG.getFilteredIngredients = getFilteredIngredients;
    SG.updateCatalogResults = updateCatalogResults;
    SG.getItemPriority = getItemPriority;
    SG.sortItems = sortItems;
    SG.renderCatalog = renderCatalog;
    SG.renderStackScore = renderStackScore;
})();
