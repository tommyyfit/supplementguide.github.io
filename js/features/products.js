(function () {
    const SG = window.SG = window.SG || {};

    function tx(value, lang) {
        return value && typeof value === 'object' ? (value[lang] || value.cs || '') : (value || '');
    }

    // Hold calculations without changing the historical label or its provenance.
    const reviewHolds = new Map([
        ['gb-zinc-bisglycinate-100tabs', {
            cs: 'Na stránce jsou jiné velikosti balení a kapsle. Obal se 100 tabletami vyžaduje kontrolu.',
            en: 'The page lists other pack sizes and capsules. Check the 100-tablet label.'
        }],
        ['gb-beta-alanine-unflavoured', {
            cs: 'Tabulka uvádí více velikostí porce. Množství beta-alaninu nelze jednoznačně přiřadit.',
            en: 'Multiple serving sizes appear in the table. The amount of beta-alanine per serving is unclear.'
        }],
        ['gb-l-carnitine-tabs', {
            cs: 'Pokyny uvádějí jednu tabletu na užití. Uložená porce obsahuje dvě. Ověř přesné balení.',
            en: 'Directions mention one tablet at a time. The recorded serving is two. Check the exact pack.'
        }]
    ]);

    function hasConflict(product) {
        return reviewHolds.has(product.id) || product.verification?.status === 'source_conflict';
    }

    function sourceNote(product, lang) {
        if (product.id === 'gb-vegan-blend-chocolate-1kg') {
            return lang === 'cs'
                ? 'Bílkoviny jsou nutriční údaj. Původní vazba na syrovátkový protein není potvrzená, proto se nepoužívá.'
                : 'Protein is a nutrition fact. The original link to whey protein is unconfirmed and is ignored.';
        }
        return tx(reviewHolds.get(product.id) || product.verification?.note, lang);
    }

    function getProductMap() {
        return new Map((window.supplementProducts || []).map(function (product) {
            return [String(product.id), product];
        }));
    }

    function normalizeProductStack(input) {
        const products = getProductMap();
        const aliases = { 'gb-omega3-60': 'gb-omega3-240' };
        const seen = new Set();
        const result = [];
        (Array.isArray(input) ? input : []).slice(0, 60).forEach(function (entry) {
            if (!entry || typeof entry !== 'object') return;
            const rawId = entry.productId || entry.id;
            if (typeof rawId !== 'string' || !['number', 'string'].includes(typeof entry.servings)) return;
            const productId = Object.hasOwn(aliases, rawId) ? aliases[rawId] : rawId;
            if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(productId) || !products.has(productId) || seen.has(productId)) return;
            const servings = Number(entry.servings);
            if (!Number.isFinite(servings) || servings <= 0) return;
            seen.add(productId);
            result.push({ productId: productId, servings: Math.min(10, Math.max(0.25, Math.round(servings * 4) / 4)) });
        });
        return result;
    }

    function getSelection(productId) {
        return normalizeProductStack(SG.state.productStack).find(function (entry) {
            return entry.productId === String(productId);
        }) || null;
    }

    function getSelectedProducts() {
        const products = getProductMap();
        return normalizeProductStack(SG.state.productStack).map(function (entry) {
            return { product: products.get(entry.productId), servings: entry.servings };
        }).filter(function (entry) { return !!entry.product; });
    }

    function getContributionTotals() {
        const totals = new Map();
        getSelectedProducts().forEach(function (selection) {
            const product = selection.product;
            if (hasConflict(product)) return;
            const productStatus = product.verification && product.verification.status;
            if (!['manufacturer_page_checked', 'label_checked', 'independently_verified'].includes(productStatus)) return;
            if (!['exact_variant_url', 'page_selected_variant'].includes(product.variantVerificationStatus)) return;
            const sourceIds = new Set((product.sources || []).filter(function (source) {
                return source && source.id && SG.helpers.safeExternalUrl(source.url);
            }).map(function (source) { return source.id; }));
            (product.contributions || []).forEach(function (contribution) {
                if (!contribution || !['manufacturer_page_checked', 'label_checked', 'independently_verified'].includes(contribution.verificationStatus)) return;
                if (contribution.basis !== 'per_manufacturer_serving' || !sourceIds.has(contribution.sourceId)) return;
                const fields = ['sourceId', 'sourceField', 'basis', 'unit', 'amount'];
                if (!product.facts?.some(fact => fields.every(field => fact[field] === contribution[field]))) return;
                const amount = Number(contribution.amount);
                const reference = Number(contribution.ingredientRef);
                if (!Number.isFinite(amount) || amount <= 0 || !Number.isSafeInteger(reference)) return;
                if (!(window.supplements || []).some(function (item) { return Number(item.id) === reference; })) return;
                const componentKey = String(contribution.componentKey || '');
                const unit = String(contribution.unit || '').trim();
                const amountKind = String(contribution.amountKind || '');
                if (!/^[a-z0-9_-]{1,64}$/.test(componentKey) || !unit || !amountKind) return;
                const contributionType = String(contribution.contributionType || '');
                if (!['supplement_active', 'nutrition'].includes(contributionType)) return;
                // A nutrition label can specify protein without identifying whey.
                const ingredientRef = product.ingredientRefs?.includes(reference) ? reference : null;
                if (ingredientRef === null && contributionType !== 'nutrition') return;
                const key = [ingredientRef, componentKey, unit, amountKind, contributionType].join('|');
                const current = totals.get(key) || {
                    ingredientRef: ingredientRef, componentKey: componentKey, label: contribution.label || {},
                    amount: 0, unit: unit, amountKind: amountKind, contributionType: contributionType, productIds: [], sourceIds: []
                };
                current.amount += amount * selection.servings;
                if (!current.productIds.includes(product.id)) current.productIds.push(product.id);
                if (!current.sourceIds.includes(contribution.sourceId)) current.sourceIds.push(contribution.sourceId);
                totals.set(key, current);
            });
        });
        return Array.from(totals.values());
    }

    function buildWarnings(lang) {
        const selected = getSelectedProducts();
        const warnings = [];
        const conflicted = selected.filter(function (entry) {
            return hasConflict(entry.product);
        });
        if (conflicted.length) {
            warnings.push(lang === 'cs'
                ? 'Některé vybrané produkty mají rozpor v údajích výrobce. Jejich hodnoty nejsou zahrnuty do součtů z evidovaných etiket; zkontroluj přesnou etiketu.'
                : 'Some selected products have conflicting manufacturer information. Their values are excluded from label-based totals; check the exact label.');
        }
        const variantPending = selected.filter(function (entry) {
            return !hasConflict(entry.product) && !['exact_variant_url', 'page_selected_variant'].includes(entry.product.variantVerificationStatus);
        });
        if (variantPending.length) {
            warnings.push(lang === 'cs'
                ? 'U některých produktů není přesně potvrzena konkrétní varianta. Jejich množství proto není zahrnuto do součtů z evidovaných etiket.'
                : 'Some product variants are not precisely confirmed. Their amounts are therefore excluded from label-based totals.');
        }
        const totals = getContributionTotals();
        const manualIds = new Set((SG.state.stack || []).map(Number));
        if (totals.some(function (item) { return manualIds.has(item.ingredientRef); })) {
            warnings.push(lang === 'cs'
                ? 'Některé látky máš současně vybrané jako samostatnou složku i jako produkt. Množství z těchto dvou částí se automaticky nesčítají, protože dávka samostatné složky není strukturovaná.'
                : 'Some ingredients are selected both as standalone entries and inside products. These amounts are not automatically combined because standalone doses are not structured.');
        }
        return warnings;
    }

    const formatters = new Map();
    function formatNumber(value, lang) {
        if (!formatters.has(lang)) {
            formatters.set(lang, new Intl.NumberFormat(lang, { maximumFractionDigits: 10 }));
        }
        return formatters.get(lang).format(value);
    }

    function getFilteredProducts() {
        const lang = SG.state.lang;
        const brands = window.supplementBrands || [];
        const products = window.supplementProducts || [];
        const brandMap = new Map(brands.map(function (brand) { return [brand.id, brand]; }));
        const term = SG.helpers.normalizeText(SG.state.search || '');
        const brandFilter = SG.state.brandFilter || 'all';
        const categoryFilter = SG.state.category || 'All';
        const translation = ((window.uiTranslations || {})[lang] || {});
        const categoryLabels = Object.assign({}, translation.cats || {}, translation.productCats || {});
        const filters = SG.state.productFilters || {};
        const selected = new Set(normalizeProductStack(SG.state.productStack).map(entry => entry.productId));
        let list = products.filter(function (product) {
            if (filters.type && filters.type !== 'all') {
                const type = ['food','food_supplement'].includes(product.productType) ? product.productType : 'unknown';
                if (type !== filters.type) return false;
            }
            const status = hasConflict(product) ? 'conflict' : ['exact_variant_url','page_selected_variant'].includes(product.variantVerificationStatus) ? 'confirmed' : 'pending';
            if (filters.source && filters.source !== 'all' && filters.source !== status) return false;
            if (filters.plan === 'selected' && !selected.has(product.id)) return false;
            if (filters.plan === 'unselected' && selected.has(product.id)) return false;
            if (brandFilter !== 'all' && product.brandId !== brandFilter) return false;
            if (categoryFilter !== 'All' && product.category !== categoryFilter) return false;
            if (!term) return true;
            const brand = brandMap.get(product.brandId);
            const typeLabel = product.productType === 'food'
                ? (lang === 'cs' ? 'potravina' : 'food')
                : product.productType === 'food_supplement'
                    ? (lang === 'cs' ? 'doplněk stravy' : 'food supplement')
                    : (lang === 'cs' ? 'klasifikace neověřena' : 'classification unresolved');
            const facts = (product.facts || []).map(function (fact) {
                return tx(fact.label, lang) + ' ' + fact.amount + ' ' + fact.unit;
            }).join(' ');
            const haystack = [
                tx(product.name, lang), tx(product.name, 'cs'), tx(product.name, 'en'),
                tx(product.variant, lang), tx(product.variant, 'cs'), tx(product.variant, 'en'),
                brand && brand.name, product.category, categoryLabels[product.category], typeLabel,
                tx(product.manufacturerCategoryLabel, lang),
                sourceNote(product, lang),
                facts
            ].filter(Boolean).map(SG.helpers.normalizeText).join(' ');
            return haystack.includes(term);
        });
        if (['az','za'].includes(SG.state.sort)) {
            list = list.slice().sort(function (a, b) {
                return (SG.state.sort === 'za' ? -1 : 1) * tx(a.name, lang).localeCompare(tx(b.name, lang), lang);
            });
        }
        return list;
    }

    function renderCatalog() {
        const grid = document.getElementById('product-grid');
        if (!grid) return;
        const lang = SG.state.lang;
        const t = window.uiTranslations[lang];
        const brands = window.supplementBrands || [];
        const products = window.supplementProducts || [];
        const brandMap = new Map(brands.map(function (brand) { return [brand.id, brand]; }));
        const list = getFilteredProducts();
        const disclaimer = document.getElementById('product-catalog-disclaimer');
        if (disclaimer) disclaimer.textContent = lang === 'cs'
            ? 'Nezávislý projekt. Názvy značek slouží pouze k identifikaci výrobků; Supplement Guide není s výrobci spojen ani jimi schválen. Právní klasifikace a soulad produktů nejsou nezávisle posouzeny.'
            : 'Independent project. Brand names are used only to identify products; Supplement Guide is not affiliated with or endorsed by the manufacturers. Product classification and legal compliance have not been independently assessed.';
        const count = document.getElementById('product-catalog-count');
        if (count) count.textContent = String(list.length);
        if (SG.updateCatalogResults) SG.updateCatalogResults(list.length, products.length);

        if (!list.length) {
            grid.innerHTML = '<div class="col-span-full">' + (SG.emptyCatalogState ? SG.emptyCatalogState(t) : '<p class="sg-empty-state">' + SG.helpers.esc(t.notFound) + '</p>') + '</div>';
            return;
        }

        const selections = new Map(normalizeProductStack(SG.state.productStack).map(entry => [entry.productId, entry]));
        SG.ui.reconcile(grid, list, function (product) {
            const brand = brandMap.get(product.brandId);
            const productId = /^[a-z0-9][a-z0-9-]{0,79}$/.test(String(product.id)) ? String(product.id) : '';
            const selection = selections.get(productId);
            const sourceConflict = hasConflict(product);
            const variantConfirmed = ['exact_variant_url', 'page_selected_variant'].includes(product.variantVerificationStatus);
            const status = sourceConflict
                ? t.productSourceConflict
                : variantConfirmed
                    ? t.productSourceChecked
                    : (t.productVariantPending || (lang === 'cs' ? 'Varianta nepotvrzena' : 'Variant not confirmed'));
            const typeLabel = product.productType === 'food'
                ? (t.productTypeFood || (lang === 'cs' ? 'Potravina' : 'Food'))
                : product.productType === 'food_supplement'
                    ? (t.productTypeSupplement || (lang === 'cs' ? 'Doplněk stravy' : 'Food supplement'))
                    : (t.productTypeUnknown || (lang === 'cs' ? 'Klasifikace neověřena' : 'Classification unresolved'));
            const categoryLabel = Object.assign({}, t.cats || {}, t.productCats || {})[product.category] || product.category || '';
            const facts = (product.facts || []).map(function (fact) {
                return '<li><span>' + SG.helpers.esc(tx(fact.label, lang)) + '</span><strong>' +
                    (fact.qualifier === 'minimum' ? '≥' : '') + SG.helpers.esc(formatNumber(fact.amount, lang) + ' ' + fact.unit) + '</strong></li>';
            });
            const factsPreview = facts.join('') || '<li class="sg-fact-empty">' + SG.helpers.esc(t.productNoFacts || (lang === 'cs' ? 'Číselné údaje nejsou uvedeny.' : 'No numeric facts listed.')) + '</li>';
            const serving = tx(product.manufacturerServing && product.manufacturerServing.text, lang);
            const manufacturerCategory = tx(product.manufacturerCategoryLabel, lang);
            const verificationNote = sourceNote(product, lang);
            const checkedAt = product.verification && product.verification.checkedAt || '';
            const productUrl = SG.helpers.safeExternalUrl(product.productUrl);
            const sourceLinks = (product.sources || []).map(function (source) {
                const url = SG.helpers.safeExternalUrl(source.url);
                if (!url) return '';
                return '<a href="' + SG.helpers.esc(url) + '" target="_blank" rel="noopener noreferrer">' +
                    SG.helpers.esc(source.publisher || source.type || (lang === 'cs' ? 'Zdroj výrobce' : 'Manufacturer source')) + ' ' + SG.ui.icon('external') + '</a>';
            }).filter(Boolean).join('');
            const regulatoryNote = t.regulatoryNotAssessed || (lang === 'cs' ? 'Právní posouzení nebylo nezávisle provedeno.' : 'Regulatory review has not been independently assessed.');
            const detailsLabel = t.productDetails || (lang === 'cs' ? 'Podrobnosti a zdroje' : 'Details & sources');
            const servingLabel = t.productManufacturerServing || (lang === 'cs' ? 'Porce výrobce' : 'Manufacturer serving');
            const officialLabel = t.productOfficialPage || (lang === 'cs' ? 'Stránka výrobce' : 'Manufacturer page');
            const name = tx(product.name, lang);
            // Reference links expose the underlying legacy record only for a matching
            // confirmed label contribution. They are not medical or efficacy claims.
            const refs = sourceConflict || !variantConfirmed ? [] : [...new Set((product.contributions || [])
                .filter(c => c.contributionType === 'supplement_active' && product.ingredientRefs?.includes(c.ingredientRef)
                    && product.facts?.some(f => ['sourceId','sourceField','basis','unit','amount'].every(k => f[k] === c[k])))
                .map(c => Number(c.ingredientRef)))];
            const referenceLinks = refs.map(id => (window.supplements || []).find(item => Number(item.id) === id)).filter(Boolean)
                .map(item => '<button type="button" class="sg-reference-detail" data-action="detail" data-id="' + Number(item.id) + '">' +
                    SG.ui.icon('book') + SG.helpers.esc(tx(item.name, lang)) + '</button>').join('');
            const compare = SG.ui.button('compareProduct', productId, 'compare', t.compareBtn + ' · ' + name,
                { pressed: SG.state.productCompare.includes(productId) });
            const action = selection
                ? SG.ui.stepper(productId, name, selection.servings, lang, t, true)
                : SG.ui.button('addProduct', productId, 'plus', t.addToPlan + ' · ' + name, { primary: true, text: t.addToPlan });
            return '<article class="sg-product-card">' +
                '<div class="sg-product-card__top">' +
                    '<div class="sg-product-card__labels">' +
                        '<span class="sg-brand-pill">' + SG.helpers.esc(brand ? brand.name : product.brandId) + '</span>' +
                        '<span class="sg-category-pill">' + SG.helpers.esc(categoryLabel) + '</span>' +
                    '</div>' +
                    '<span class="sg-product-status ' + (sourceConflict ? 'is-conflict' : variantConfirmed ? 'is-checked' : 'is-pending') + '">' +
                        '<span class="sg-product-status__dot" aria-hidden="true"></span>' + SG.helpers.esc(status) +
                    '</span>' +
                '</div>' +
                '<div class="sg-product-card__identity">' +
                    '<span class="sg-product-card__type">' + SG.helpers.esc(typeLabel) + '</span>' +
                    '<h3>' + SG.helpers.esc(tx(product.name, lang)) + '</h3>' +
                    '<p>' + SG.helpers.esc(tx(product.variant, lang)) + '</p>' +
                '</div>' +
                '<details class="sg-product-details">' +
                    '<summary>' + SG.helpers.esc(detailsLabel) + SG.ui.icon('down') + '</summary>' +
                    '<div class="sg-product-details__body">' +
                        '<div class="sg-product-card__serving">' +
                            '<div class="sg-section-label">' + SG.helpers.esc(servingLabel) + '</div>' +
                            '<p class="sg-serving-description">' + SG.helpers.esc(serving || '—') + '</p>' +
                            '<div class="sg-section-label sg-facts-label">' + SG.helpers.esc(t.productAmountsPerServing || (lang === 'cs' ? 'Množství na porci' : 'Amounts per serving')) + '</div>' +
                            '<ul class="sg-product-facts">' + factsPreview + '</ul>' +
                        '</div>' +
                        (referenceLinks ? '<div class="sg-reference-links"><span class="sg-section-label">' + (lang === 'cs' ? 'Referenční složky · odborně neověřeno' : 'Ingredient reference · scientific review pending') + '</span>' + referenceLinks + '</div>' : '') +
                        '<div><span class="sg-section-label">' + SG.helpers.esc(t.productManufacturerCategory || (lang === 'cs' ? 'Kategorie výrobce' : 'Manufacturer category')) + '</span><p>' + SG.helpers.esc(manufacturerCategory || '—') + '</p></div>' +
                        '<p class="sg-regulatory-note">' + SG.helpers.esc(regulatoryNote) + '</p>' +
                        (verificationNote ? '<p>' + SG.helpers.esc(verificationNote) + '</p>' : '') +
                        (checkedAt ? '<p class="sg-checked-date">' + SG.helpers.esc((lang === 'cs' ? 'Kontrola stránky: ' : 'Page checked: ') + checkedAt) + '</p>' : '') +
                        (sourceLinks ? '<div class="sg-source-links">' + sourceLinks + '</div>' : '') +
                    '</div>' +
                '</details>' +
                '<div class="sg-product-card__footer">' +
                    (productUrl ? '<a class="sg-official-link" href="' + SG.helpers.esc(productUrl) + '" target="_blank" rel="noopener noreferrer">' + SG.helpers.esc(officialLabel) + ' ' + SG.ui.icon('external') + '</a>' : '<span></span>') +
                    '<div class="sg-card-actions">' + compare + action + '</div>' +
                '</div>' +
            '</article>';
        });
    }

    function renderProductStack() {
        const t = window.uiTranslations[SG.state.lang];
        const card = document.getElementById('product-stack-card');
        const list = document.getElementById('product-stack-list');
        if (!card || !list) return;
        const lang = SG.state.lang;
        const title = document.getElementById('ui-product-stack-title');
        if (title) title.textContent = lang === 'cs' ? 'Produkty v plánu' : 'Products in plan';
        const scope = document.getElementById('product-stack-scope');
        if (scope) scope.textContent = lang === 'cs'
            ? 'Součty zahrnují pouze množství podle údajů výrobců z vybraných produktů. Nejde o kompletní denní příjem ani o posouzení bezpečnosti či právního souladu.'
            : 'Totals include recorded label-based contributions from selected products. They are not a complete daily intake or a safety/legal compliance assessment.';
        const selected = getSelectedProducts();
        if (!selected.length) {
            card.classList.add('hidden');
            list.innerHTML = '';
            const totalsEl = document.getElementById('product-stack-totals');
            if (totalsEl) { totalsEl.classList.add('hidden'); totalsEl.innerHTML = ''; }
            const noteEl = document.getElementById('product-stack-note');
            if (noteEl) { noteEl.classList.add('hidden'); noteEl.textContent = ''; }
            return;
        }
        card.classList.remove('hidden');
        list.innerHTML = selected.map(function (selection) {
            const product = selection.product;
            const brand = (window.supplementBrands || []).find(function (item) { return item.id === product.brandId; });
            const id = product.id;
            const typeLabel = product.productType === 'food'
                ? (lang === 'cs' ? 'Potravina · označení výrobce' : 'Food · manufacturer label')
                : product.productType === 'food_supplement'
                    ? (lang === 'cs' ? 'Doplněk stravy · označení výrobce' : 'Food supplement · manufacturer label')
                    : (lang === 'cs' ? 'Klasifikace neověřena' : 'Classification not verified');
            const variantConfirmed = ['exact_variant_url', 'page_selected_variant'].includes(product.variantVerificationStatus);
            const status = hasConflict(product)
                ? (lang === 'cs' ? 'Rozpor ve zdrojích · nezapočítáno' : 'Source conflict · excluded')
                : variantConfirmed
                    ? (lang === 'cs' ? 'Údaj výrobce' : 'Manufacturer data')
                    : (lang === 'cs' ? 'Varianta nepotvrzena · nezapočítáno' : 'Variant not confirmed · excluded');
            const serving = tx(product.manufacturerServing && product.manufacturerServing.text, lang);
            return '<div class="rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 p-3">' +
                '<div class="flex justify-between items-start gap-2">' +
                    '<div class="min-w-0">' +
                        '<div class="text-[9px] font-black text-brand-600 dark:text-brand-400">' + SG.helpers.esc(brand ? brand.name : product.brandId) + ' · ' + SG.helpers.esc(typeLabel) + '</div>' +
                        '<div class="text-xs font-black text-slate-800 dark:text-white mt-1">' + SG.helpers.esc(tx(product.name, lang)) + '</div>' +
                        '<div class="text-[10px] text-slate-500 mt-0.5">' + SG.helpers.esc(tx(product.variant, lang)) + '</div>' +
                        '<div class="text-[10px] text-slate-500 mt-1">' + SG.helpers.esc(formatNumber(selection.servings, lang) + '× ' + (lang === 'cs' ? 'porce výrobce' : 'manufacturer serving')) + '</div>' +
                        '<div class="text-[9px] mt-1 ' + (hasConflict(product) ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400') + '">' + SG.helpers.esc(status) + '</div>' +
                        '<div class="text-[9px] text-slate-400 mt-1">' + (lang === 'cs' ? 'Právní posouzení: neprovedeno' : 'Regulatory review: not assessed') + '</div>' +
                        '<div class="text-[10px] text-slate-500 mt-1">' + SG.helpers.esc(serving) + '</div>' +
                    '</div>' +
                    SG.ui.stepper(id, tx(product.name, lang), selection.servings, lang, t, true) +
                '</div>' +
            '</div>';
        }).join('');

        const totals = getContributionTotals();
        const totalsEl = document.getElementById('product-stack-totals');
        if (totalsEl) {
            if (totals.length) {
                totalsEl.classList.remove('hidden');
                totalsEl.innerHTML = '<div class="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-2">' +
                    (lang === 'cs' ? 'Známá množství z vybraných produktů' : 'Known amounts from selected products') +
                    '</div><ul class="space-y-1">' + totals.map(function (item) {
                        const amount = formatNumber(item.amount, lang) + ' ' + item.unit;
                        const label = tx(item.label, lang) || item.componentKey;
                        const origin = item.productIds.length > 1
                            ? (lang === 'cs' ? ' · součet z ' + item.productIds.length + ' produktů' : ' · combined from ' + item.productIds.length + ' products')
                            : '';
                        const kind = item.contributionType === 'nutrition'
                            ? (lang === 'cs' ? 'Výživa' : 'Nutrition')
                            : (lang === 'cs' ? 'Doplněk' : 'Supplement');
                        return '<li class="flex justify-between items-start gap-2 text-xs"><span><span class="text-[9px] uppercase tracking-wide text-slate-400 mr-1">' + SG.helpers.esc(kind) + '</span>' + SG.helpers.esc(label) + SG.helpers.esc(origin) + '</span><b class="whitespace-nowrap">' + SG.helpers.esc(amount) + '</b></li>';
                    }).join('') + '</ul>';
            } else {
                totalsEl.classList.add('hidden');
                totalsEl.innerHTML = '';
            }
        }
        const noteEl = document.getElementById('product-stack-note');
        if (noteEl) {
            const warnings = buildWarnings(lang);
            noteEl.classList.toggle('hidden', !warnings.length);
            noteEl.textContent = warnings.join(' ');
        }
    }

    function addToStack(productId) {
        const product = getProductMap().get(String(productId));
        if (!product) return;
        const current = normalizeProductStack(SG.state.productStack);
        if (current.some(function (entry) { return entry.productId === String(productId); })) return;
        if (current.length >= 60) {
            SG.helpers.showToast(langText('The product plan is full.', 'Plán produktů je plný.'), 'warn');
            return;
        }
        current.push({ productId: String(productId), servings: 1 });
        SG.state.productStack = current;
        SG.syncUI();
    }

    function langText(en, cs) {
        return SG.state.lang === 'cs' ? cs : en;
    }

    function changeServings(productId, delta) {
        const current = normalizeProductStack(SG.state.productStack);
        const entry = current.find(function (item) { return item.productId === String(productId); });
        if (!entry) return;
        const next = Math.round((entry.servings + Number(delta)) * 4) / 4;
        entry.servings = Math.min(10, Math.max(0.25, next));
        SG.state.productStack = current;
        SG.syncUI();
    }

    function removeFromStack(productId) {
        SG.state.productStack = normalizeProductStack(SG.state.productStack).filter(function (entry) {
            return entry.productId !== String(productId);
        });
        SG.syncUI();
    }

    SG.products = {
        hasConflict, sourceNote,
        normalizeProductStack: normalizeProductStack,
        getSelection: getSelection,
        getSelectedProducts: getSelectedProducts,
        getContributionTotals: getContributionTotals,
        buildWarnings: buildWarnings,
        getFilteredProducts: getFilteredProducts,
        renderCatalog: renderCatalog,
        renderProductStack: renderProductStack,
        addToStack: addToStack,
        changeServings: changeServings,
        removeFromStack: removeFromStack
    };
})();