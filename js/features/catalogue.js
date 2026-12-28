(function () {
    const SG = window.SG = window.SG || {};

    function getItemPriority(item) { return -Number(item.id || 0); }

    function sortItems(items) {
        const sorted = items.slice();
        const lang = SG.state.lang;
        if (['az','za'].includes(SG.state.sort)) {
            return sorted.sort(function (a, b) {
                return (SG.state.sort === 'za' ? -1 : 1) * ((a.name && (a.name[lang] || a.name.cs)) || '').localeCompare((b.name && (b.name[lang] || b.name.cs)) || '', lang);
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
        const categories = getLibraryCategories().sort((a,b) => (labels[a] || a).localeCompare(labels[b] || b, lang));
        if (SG.state.category !== 'All' && !categories.includes(SG.state.category)) {
            SG.state.category = 'All';
        }
        const records = SG.state.catalogView === 'products' ? (window.supplementProducts || []) : (window.supplements || []);
        const counts = new Map();
        for (const record of records) counts.set(record.category, (counts.get(record.category) || 0) + 1);
        const entries = [{ value: 'All', label: (t.cats && t.cats.All) || (lang === 'cs' ? 'Vše' : 'All'), count: records.length }]
            .concat(categories.map(function (category) {
                return { value: category, label: labels[category] || category, count: counts.get(category) || 0 };
            }));
        const signature = JSON.stringify([lang, SG.state.catalogView, entries]);
        if (container.dataset.categorySignature !== signature) {
            container.innerHTML = entries.map(function (entry) {
                const symbol = entry.value === 'All' ? 'grid' : SG.products?.categoryIcon(entry.value) || 'box';
                const label = SG.helpers.esc(entry.label);
                const countLabel = lang === 'cs'
                    ? (entry.count === 1 ? 'položka v katalogu' : entry.count < 5 ? 'položky v katalogu' : 'položek v katalogu')
                    : (entry.count === 1 ? 'catalogue item' : 'catalogue items');
                return '<button type="button" class="filter-btn sg-category-tile" data-cat="' + SG.helpers.esc(entry.value) +
                    '" aria-pressed="' + String(SG.state.category === entry.value) + '" aria-label="' + label + ' · ' + entry.count + ' ' + countLabel + '">' +
                    '<span class="sg-category-tile__icon">' + SG.ui.icon(symbol,20) + '</span>' +
                    '<span class="sg-category-tile__name">' + label + '</span><span class="sg-category-tile__count" aria-hidden="true">' + entry.count + '</span></button>';
            }).join('');
            container.dataset.categorySignature = signature;
        }
        container.querySelectorAll('[data-cat]').forEach(function (button) {
            button.setAttribute('aria-pressed', String(button.dataset.cat === SG.state.category));
        });
    }

    function renderActiveFilters() {
        const host = document.getElementById('active-catalog-filters');
        if (!host) return;
        const cs = SG.state.lang === 'cs';
        const criteria = [];
        const labels = Object.assign({}, window.uiTranslations[SG.state.lang].cats, window.uiTranslations[SG.state.lang].productCats);
        if (SG.state.search) criteria.push(['search', SG.state.search]);
        if (SG.state.category && SG.state.category !== 'All') criteria.push(['category', labels[SG.state.category] || SG.state.category]);
        if (SG.state.brandFilter && SG.state.brandFilter !== 'all') {
            const brand = (window.supplementBrands || []).find(b => b.id === SG.state.brandFilter);
            if (brand) criteria.push(['brand', brand.name]);
        }
        for (const [key,id] of [['form','product-form-filter'],['type','product-type-filter'],['source','product-source-filter'],['plan','product-plan-filter']]) {
            if (SG.state.productFilters?.[key] && SG.state.productFilters[key] !== 'all') {
                const select = document.getElementById(id);
                const label = select?.selectedOptions?.[0]?.textContent;
                const field = document.getElementById(id.replace('-filter','-label'))?.textContent;
                if (label) criteria.push([key, (field ? field + ': ' : '') + label]);
            }
        }
        const esc = SG.helpers.esc;
        const signature = JSON.stringify([cs,criteria]);
        host.hidden = criteria.length === 0;
        if (host.dataset.signature === signature) return;
        host.dataset.signature = signature;
        host.innerHTML = '<strong>' + (cs ? 'Aktivní filtry' : 'Active filters') + '</strong>' +
            criteria.map(([key,label]) => '<button type="button" class="sg-active-filter" data-clear-filter="' + key +
              '" aria-label="' + esc((cs ? 'Odstranit filtr: ' : 'Remove filter: ') + label) + '">' +
              '<span>' + esc(label) + '</span>' + SG.ui.icon('close',16) + '</button>').join('');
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
        const advanced = document.getElementById('product-filters');
        if (advanced) advanced.hidden = !isProducts;
        const filters = SG.state.productFilters || {};
        for (const [key, id] of [['form','product-form-filter'],['type','product-type-filter'],['source','product-source-filter'],['plan','product-plan-filter']]) {
            const control = document.getElementById(id);
            if (control) control.value = filters[key] || 'all';
        }
        const extraCount = Object.values(filters).filter(value => value && value !== 'all').length;
        const filterCount = extraCount + Number(Boolean(SG.state.brandFilter && SG.state.brandFilter !== 'all')) + Number(Boolean(SG.state.category && SG.state.category !== 'All'));
        const badge = document.getElementById('product-filter-count');
        if (badge) { badge.textContent = String(filterCount); badge.hidden = !filterCount; }
        const reset = document.getElementById('catalog-reset');
        if (reset) reset.hidden = !(SG.state.search || SG.state.category !== 'All' || (isProducts && (SG.state.brandFilter !== 'all' || filterCount)));
        const cs = lang === 'cs';
        const categoryTitle = document.getElementById('category-nav-title');
        if (categoryTitle) categoryTitle.textContent = cs ? 'Vyber kategorii' : 'Explore categories';
        const categoryNote = document.getElementById('category-nav-note');
        if (categoryNote) categoryNote.textContent = cs ? 'Počty v katalogu · barvy označují kategorii, ne účinnost.' : 'Catalogue counts · colors identify categories, not effectiveness.';
        const legend = document.getElementById('catalog-status-legend');
        if (legend) {
            legend.innerHTML = '<span class="sg-legend-item is-source-conflict">' + SG.ui.icon('alert',16) +
                (cs ? 'Rozpor ve zdrojích · vyloučeno ze součtů' : 'Source conflict · excluded from totals') + '</span>' +
                '<span class="sg-legend-item is-classification">' + SG.ui.icon('info',16) +
                (cs ? 'Nejasná klasifikace nebo varianta · ověř etiketu' : 'Classification or variant unresolved · check label') + '</span>';
        }
        renderActiveFilters();
        const title = document.getElementById('library-title');
        const desc = document.getElementById('library-description');
        if (title) title.textContent = isProducts ? (cs ? 'Rejstřík produktů' : 'Product index') : (cs ? 'Rejstřík složek' : 'Ingredient reference');
        if (desc) desc.textContent = isProducts ? (cs ? 'Vyber konkrétní produkty a sestav si vlastní přehled.' : 'Explore real products and build your own plan.') : (cs ? 'Samostatná referenční databáze; původní údaje čekají na odbornou kontrolu.' : 'Separate reference library; legacy evidence awaits scientific review.');
        for (const [id, hidden] of [['library-ingredient-stat',isProducts],['library-product-stat',!isProducts],['library-brand-stat',!isProducts]]) {
            const el = document.getElementById(id);
            if (el) el.hidden = hidden;
        }

        document.querySelectorAll('[data-catalog-view]').forEach(function (button) {
            button.setAttribute('aria-pressed', String(button.dataset.catalogView === SG.state.catalogView));
        });
        document.querySelectorAll('button[data-catalog-layout]').forEach(function (button) {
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
        const label = SG.state.catalogView === 'products' ? (lang === 'cs' ? 'produktů' : 'products') : (lang === 'cs' ? 'složek' : 'ingredients');
        if (result) result.textContent = count + ' / ' + total + ' ' + label;
        const jump = document.getElementById('category-results-jump');
        if (jump) {
            jump.textContent = count + ' / ' + total + ' ↓';
            jump.setAttribute('aria-label',(lang === 'cs' ? 'Přejít na výsledky: ' : 'Jump to results: ') + count + ' / ' + total + ' ' + label);
            jump.setAttribute('href',SG.state.catalogView === 'products' ? '#product-grid' : '#catalog-grid');
        }
    }

    function emptyStateMarkup(t) {
        const title = t.libraryEmptyTitle || t.notFound;
        const description = t.libraryEmptyDescription || (SG.state.lang === 'cs'
            ? 'Zkus změnit hledaný výraz nebo upravit filtry.'
            : 'Try another search or adjust your filters.');
        const reset = t.libraryResetFilters || (SG.state.lang === 'cs' ? 'Vymazat filtry' : 'Clear filters');
        return '<div class="sg-empty-state">' +
            '<span class="sg-empty-state__icon" aria-hidden="true">' + SG.ui.icon('search') + '</span>' +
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

        const filtered = getFilteredIngredients();
        updateCatalogResults(filtered.length, (window.supplements || []).length);

        if (!filtered.length) {
            grid.innerHTML = emptyStateMarkup(t);
            return;
        }

        SG.ui.reconcile(grid, filtered, item => SG.ui.ingredientCard(item, SG.state, t));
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
