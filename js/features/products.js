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

    function displayUnit(unit, lang) {
        return lang === 'en' && unit === 'mld. CFU' ? 'billion CFU' : unit;
    }

    // Index only product records. Notes about conflicts, legacy links and descriptions
    // of standalone ingredients are not evidence of an ingredient in a product.
    function searchWords(value) {
        return SG.helpers.normalizeText(String(value ?? ''))
            .replace(/[µμ]/g, 'u')
            .replace(/\bomega[\s-]*([369])\b/g, 'omega $1')
            .replace(/(\d)(?=(?:ug|mg|kg|g|ml|iu|cfu)\b)/g, '$1 ')
            .replace(/(\d)[,.](?=\d)/g, '$1.')
            .match(/[\p{L}\p{N}]+(?:\.\d+)?/gu) || [];
    }

    function bilingual(value) {
        return typeof value === 'string' ? value : [value?.cs, value?.en].filter(Boolean).join(' ');
    }

    function recordedForm(product) {
        // This entry has an explicit, existing hold for a tablet/capsule mismatch.
        if (product.id === 'gb-zinc-bisglycinate-100tabs') return 'unknown';
        const serving = product.manufacturerServing || {};
        const words = searchWords([bilingual(product.variant), serving.unit, bilingual(serving.text)].join(' '));
        const forms = [
            ['capsule', /^(?:capsules?|softgels?|kapsl(?:e|i|ich|emi)?|tobolk(?:a|y|u|ach|ami)?)$/],
            ['tablet', /^(?:tablets?|tablet(?:a|y|u|e|ach|ami)?)$/],
            ['powder', /^(?:powder(?:ed)?|prasek|prask(?:u|em))$/],
            ['spray', /^(?:spray|sprej|pump|pumpick(?:a|y|ou))$/],
            ['liquid', /^(?:liquid|drops|kapky|kapek|tekutina|tekuty|tekuta)$/]
        ].filter(([, pattern]) => words.some(word => pattern.test(word))).map(([key]) => key);
        // A spray can be explicitly described as liquid; this is one delivery form.
        if (forms.includes('spray') && forms.includes('liquid')) forms.splice(forms.indexOf('liquid'), 1);
        return forms.length === 1 ? forms[0] : forms.length ? 'multiple' : 'unknown';
    }

    function getFilteredProducts(forSuggestions = false) {
        const lang = SG.state.lang;
        const products = window.supplementProducts || [];
        const brands = new Map((window.supplementBrands || []).map(brand => [brand.id, brand.name]));
        const translations = window.uiTranslations || {};
        const categoryLabel = (category, language) => translations[language]?.productCats?.[category]
            || translations[language]?.cats?.[category] || category || '';
        const query = String(SG.state.search || '').trim();
        const terms = [...new Set(searchWords(query))];
        const brandFilter = SG.state.brandFilter || 'all';
        const categoryFilter = SG.state.category || 'All';
        const filters = SG.state.productFilters || {};
        const selected = new Set(normalizeProductStack(SG.state.productStack).map(entry => entry.productId));
        const scores = new Map();
        const compareText = new Intl.Collator(lang).compare;
        const brandName = product => brands.get(product.brandId) || product.brandId || '';
        const byName = (a, b) => compareText(tx(a.name, lang), tx(b.name, lang));
        const byBrand = (a, b) => compareText(brandName(a), brandName(b));
        const sort = SG.state.sort;
        const matches = (word, term) => word === term || (term.length > 1 && !/^\d/.test(term) && word.startsWith(term));
        const list = products.filter(function (product) {
            if (filters.type && filters.type !== 'all') {
                const type = ['food','food_supplement'].includes(product.productType) ? product.productType : 'unknown';
                if (type !== filters.type) return false;
            }
            const status = hasConflict(product) ? 'conflict' : ['exact_variant_url','page_selected_variant'].includes(product.variantVerificationStatus) ? 'confirmed' : 'pending';
            if (filters.source && filters.source !== 'all' && filters.source !== status) return false;
            if (filters.form && filters.form !== 'all' && filters.form !== recordedForm(product)) return false;
            if (filters.plan === 'selected' && !selected.has(product.id)) return false;
            if (filters.plan === 'unselected' && selected.has(product.id)) return false;
            if (brandFilter !== 'all' && product.brandId !== brandFilter) return false;
            if (categoryFilter !== 'All' && product.category !== categoryFilter) return false;
            if (!forSuggestions && query && SG.productSearchChoice?.label === query) {
                return product.id === SG.productSearchChoice.id;
            }
            if (!query) return true;
            if (!terms.length) return false;
            const identity = searchWords([bilingual(product.name), brandName(product)].join(' '));
            const words = identity.concat(searchWords([
                bilingual(product.variant), categoryLabel(product.category, 'cs'), categoryLabel(product.category, 'en'),
                bilingual(product.manufacturerCategoryLabel),
                ...(product.facts || []).map(fact => [bilingual(fact.label), fact.amount, fact.unit, displayUnit(fact.unit, 'en')].join(' '))
            ].join(' ')));
            if (!terms.every(term => words.some(word => matches(word, term)))) return false;
            if (forSuggestions) scores.set(product, terms.reduce((sum, term) =>
                sum + (identity.includes(term) ? 2 : identity.some(word => matches(word, term)) ? 1 : 0), 0));
            return true;
        });
        // ISO calendar dates sort lexically. Invalid/missing dates are not "recent".
        const dateKey = product => {
            const value = product.verification?.checkedAt;
            if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
            const date = new Date(value + 'T00:00:00Z');
            return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : '';
        };
        return list.sort(function (a, b) {
            const rank = forSuggestions ? (scores.get(b) || 0) - (scores.get(a) || 0) : 0;
            if (rank) return rank;
            let order;
            if (sort === 'az' || sort === 'za') order = byName(a,b) * (sort === 'za' ? -1 : 1);
            else if (sort === 'brand') order = byBrand(a,b);
            else if (sort === 'checked') order = dateKey(b).localeCompare(dateKey(a), 'en');
            else order = compareText(categoryLabel(a.category,lang), categoryLabel(b.category,lang));
            return order || byName(a,b) || byBrand(a,b) || compareText(String(a.id),String(b.id));
        });
    }

    // Presentation only. These are existing catalogue categories, not efficacy ratings.
    const categoryIcons = Object.freeze({
        'Síla':'strength', 'Výkon':'bolt', 'Zdraví':'shield', 'Bílkoviny':'scoop',
        'Hydratace':'drop', 'Regenerace':'clock', 'Trávení':'leaf',
        'Soustředění':'brain', 'Spánek':'moon', 'Výživa':'bottle'
    });

    function categoryIcon(category) {
        return Object.hasOwn(categoryIcons, category) ? categoryIcons[category] : 'box';
    }

    function categoryRows(list, sort) {
        if (sort && sort !== 'recommended') return list;
        const counts = new Map();
        for (const product of list) counts.set(product.category, (counts.get(product.category) || 0) + 1);
        // Keep the existing localized category sort and all alternate sort modes.
        const rows = [];
        const seen = new Set();
        for (const product of list) {
            if (!seen.has(product.category)) {
                seen.add(product.category);
                rows.push({ id: 'group:' + product.category, isCategoryHeading: true,
                    category: product.category, count: counts.get(product.category) });
            }
            rows.push(product);
        }
        return rows;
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

        const cs = lang === 'cs';
        const esc = SG.helpers.esc;
        const copy = cs ? {
            label: 'V záznamu', details: 'Porce, složení a zdroje', sources: 'Zdroje',
            conflict: 'Rozpor ve zdrojích', excluded: 'Množství se do součtů nezapočítává.',
            classification: 'Klasifikace neověřena', divergent: 'Zdroj označuje produkt jako potravinu i doplněk stravy.',
            unknown: 'Z dostupných údajů nelze určit typ produktu.',
            variant: 'Varianta nepotvrzena', recorded: 'Údaje z produktového záznamu', historical: 'Zaznamenané hodnoty, nikoli potvrzené množství pro tuto variantu.',
            page: 'produktová stránka', discussion: 'produktová diskuze', document: 'dokument', other: 'zdroj',
            serving: 'Porce uvedená ve zdroji', empty: 'Porce není v záznamu uvedena.'
        } : {
            label: 'Label record', details: 'Serving, composition & sources', sources: 'Sources',
            conflict: 'Source conflict', excluded: 'Amounts are excluded from totals.',
            classification: 'Classification unresolved', divergent: 'The source describes this product as both a food and a food supplement.',
            unknown: 'Available information does not establish the product type.',
            variant: 'Variant not confirmed', recorded: 'Recorded product facts', historical: 'Recorded figures, not confirmed amounts for this variant.',
            page: 'product page', discussion: 'product discussion', document: 'document', other: 'source',
            serving: 'Serving in the source', empty: 'No serving recorded.'
        };
        const grouped = !SG.state.sort || SG.state.sort === 'recommended';
        const selections = new Map(normalizeProductStack(SG.state.productStack).map(entry => [entry.productId, entry]));
        SG.ui.reconcile(grid, categoryRows(list, SG.state.sort), function (product) {
            if (product.isCategoryHeading) {
                const label = Object.assign({}, t.cats || {}, t.productCats || {})[product.category] || product.category || '';
                const n = product.count;
                const countLabel = cs ? (n === 1 ? 'produkt' : n < 5 ? 'produkty' : 'produktů') : (n === 1 ? 'product' : 'products');
                return '<div class="sg-category-heading" data-category="' + esc(product.category) + '">' +
                    '<span class="sg-category-heading__icon">' + SG.ui.icon(categoryIcon(product.category)) + '</span>' +
                    '<h3>' + esc(label) + '</h3><span class="sg-category-heading__count">' +
                    n + ' ' + countLabel + '</span></div>';
            }
            const brand = brandMap.get(product.brandId);
            const productId = /^[a-z0-9][a-z0-9-]{0,79}$/.test(String(product.id)) ? String(product.id) : '';
            const selection = selections.get(productId);
            const sourceConflict = hasConflict(product);
            const variantConfirmed = ['exact_variant_url', 'page_selected_variant'].includes(product.variantVerificationStatus);
            const classificationConflict = product.classificationStatus === 'conflicting_manufacturer_fields';
            const unresolved = !['manufacturer_label', 'independently_reviewed'].includes(product.classificationStatus)
                || !['food', 'food_supplement'].includes(product.productType);
            const categoryLabel = Object.assign({}, t.cats || {}, t.productCats || {})[product.category] || product.category || '';
            const sources = (product.sources || []).map(source => ({ source, url: SG.helpers.safeExternalUrl(source.url) }))
                .filter(row => row.url);
            const backed = (product.facts || []).filter(fact => typeof fact.amount === 'number' && Number.isFinite(fact.amount)
                && fact.unit && tx(fact.label, lang) && sources.some(({source}) => source.id && source.id === fact.sourceId
                    && source.supports?.includes(fact.sourceField)));
            // Source order is a display order, never an assertion of ingredient dominance.
            // Nutrition labels may only identify "protein", not a specific protein source.
            const facts = backed.map(fact => '<li><span>' + esc(tx(fact.label, lang)) + '</span><strong>' +
                (fact.qualifier === 'minimum' ? '≥' : '') + esc(formatNumber(fact.amount, lang) + ' ' + displayUnit(fact.unit, lang)) + '</strong></li>');
            const factsPreview = facts.join('') || '<li class="sg-fact-empty">' + esc(t.productNoFacts || (cs ? 'Číselné údaje nejsou uvedeny.' : 'No numeric facts listed.')) + '</li>';
            const serving = tx(product.manufacturerServing && product.manufacturerServing.text, lang);
            const gridView = SG.state.catalogLayout === 'grid';
            // Source-listed per-serving facts only, never recommendations. Hold disputed records.
            const allowedSource = ['manufacturer_page_checked','label_checked','independently_verified'].includes(product.verification?.status);
            const cardFacts = !sourceConflict && variantConfirmed && allowedSource
                ? backed.filter(fact => fact.basis === 'per_manufacturer_serving').slice(0, 2) : [];
            const servingRecord = product.manufacturerServing || {};
            const servingAmount = Number(servingRecord.amount);
            const servingUnit = servingRecord.unit;
            const validServing = Number.isFinite(servingAmount) && servingAmount > 0 &&
                sources.some(({source}) => source.id === servingRecord.sourceId && source.supports?.includes(servingRecord.sourceField));
            const shortUnit = ['capsules','kapsle'].includes(servingUnit)
                ? (cs ? (servingAmount > 4 ? 'kapslí' : 'kapsle') : (servingAmount === 1 ? 'capsule' : 'capsules'))
                : ['tableta','tablety','tablets'].includes(servingUnit)
                  ? (cs ? (servingAmount === 1 ? 'tableta' : servingAmount < 5 ? 'tablety' : 'tablet') : (servingAmount === 1 ? 'tablet' : 'tablets'))
                  : ['g','ml'].includes(servingUnit) ? servingUnit : '';
            const shortServing = validServing && shortUnit ? formatNumber(servingAmount, lang) + ' ' + shortUnit : '';
            const perServingLabel = (cs ? 'Na porci' : 'Per serving') + (shortServing ? ' · ' + shortServing : '');
            const cardMetrics = !gridView ? '' : cardFacts.length
                ? '<section class="sg-product-metrics"><span class="sg-metrics-kicker">' + esc(perServingLabel) + '</span>' +
                    '<div class="sg-metrics-values">' + cardFacts.map(fact =>
                      '<div class="sg-metric-value"><strong>' + (fact.qualifier === 'minimum' ? '≥' : '') +
                      esc(formatNumber(fact.amount, lang)) + ' <small>' + esc(displayUnit(fact.unit, lang)) +
                      '</small></strong><span>' + esc(tx(fact.label, lang)) + '</span></div>').join('') + '</div>' +
                  '</section>'
                : sourceConflict || !variantConfirmed
                  ? '' : '<section class="sg-product-metrics is-unavailable"><p>' +
                    esc(cs ? 'Množství není uvedeno.' : 'Amount not recorded.') + '</p></section>';
            const compactPreview = gridView ? '' : cardFacts.length
                ? '<p class="sg-product-preview sg-compact-metrics"><span>' + esc(perServingLabel) + '</span> ' +
                    cardFacts.map(fact => esc((fact.qualifier === 'minimum' ? '≥' : '') + formatNumber(fact.amount, lang) + ' ' + displayUnit(fact.unit,lang) + ' ' + tx(fact.label,lang))).join(' · ') + '</p>'
                : '';
            const manufacturerCategory = tx(product.manufacturerCategoryLabel, lang);
            const verificationNote = sourceNote(product, lang);
            const checkedAt = product.verification && product.verification.checkedAt || '';
            const productUrl = SG.helpers.safeExternalUrl(product.productUrl);
            const variantLink = productUrl && !sources.some(row => row.url === productUrl)
                ? '<a href="' + esc(productUrl) + '" target="_blank" rel="noopener noreferrer">' +
                    esc(cs ? 'Stránka varianty' : 'Variant page') + ' ' + SG.ui.icon('external') + '</a>' : '';
            const sourceLinks = variantLink + sources.map(({source, url}) => {
                const kind = source.type === 'manufacturer_product_page' ? copy.page : source.type === 'manufacturer_product_discussion'
                    ? copy.discussion : source.type === 'other' ? copy.document : copy.other;
                return '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' +
                    esc(source.publisher ? source.publisher + ' · ' + kind : kind) + ' ' + SG.ui.icon('external') + '</a>';
            }).join('');
            const regulatoryNote = t.regulatoryNotAssessed || (cs ? 'Právní posouzení nebylo nezávisle provedeno.' : 'Regulatory review has not been independently assessed.');
            const name = tx(product.name, lang);
            const notices = [];
            if (sourceConflict || !variantConfirmed) notices.push({ tone: sourceConflict ? 'is-source-conflict' : 'is-classification', text: '<strong class="sg-product-status ' + (sourceConflict ? 'is-conflict' : 'is-pending') + '">' +
                esc(sourceConflict ? copy.conflict : copy.variant) + '.</strong> ' + esc(copy.excluded) });
            if (unresolved) notices.push({ tone: 'is-classification', text: '<strong>' + esc(copy.classification) + '.</strong> ' + esc(classificationConflict ? copy.divergent : copy.unknown) });
            const warning = notices.length ? '<div class="sg-product-warning" id="note-' + productId + '">' + SG.ui.icon('alert') +
                '<div>' + notices.map(note => '<p class="' + note.tone + '">' + SG.ui.icon(note.tone === 'is-source-conflict' ? 'alert' : 'info',16) + '<span>' + note.text + '</span></p>').join('') + '</div></div>' : '';
            // Reference links expose the underlying legacy record only for a matching
            // confirmed label contribution. They are not medical or efficacy claims.
            const refs = sourceConflict || !variantConfirmed ? [] : [...new Set((product.contributions || [])
                .filter(c => c.contributionType === 'supplement_active' && product.ingredientRefs?.includes(c.ingredientRef)
                    && backed.some(f => ['sourceId','sourceField','basis','unit','amount'].every(k => f[k] === c[k])))
                .map(c => Number(c.ingredientRef)))];
            const referenceLinks = refs.map(id => (window.supplements || []).find(item => Number(item.id) === id)).filter(Boolean)
                .map(item => '<button type="button" class="sg-reference-detail" data-action="detail" data-id="' + Number(item.id) + '">' +
                    SG.ui.icon('book') + SG.helpers.esc(tx(item.name, lang)) + '</button>').join('');
            const compare = SG.ui.button('compareProduct', productId, 'compare', t.compareBtn + ' · ' + name,
                { pressed: SG.state.productCompare.includes(productId), text: SG.state.catalogLayout === 'grid' ? (cs ? 'Porovnat' : 'Compare') : undefined });
            const action = selection
                ? SG.ui.stepper(productId, name, selection.servings, lang, t, true)
                : SG.ui.button('addProduct', productId, 'plus', t.addToPlan + ' · ' + name, { primary: true, text: SG.state.catalogLayout === 'grid' ? (cs ? 'Přidat' : 'Add') : t.addToPlan });
            return '<article class="sg-product-card" data-category="' + esc(product.category) + '">' +
                '<div class="sg-product-card__identity">' +
                    (gridView ? '<div class="sg-card-hero"><span class="sg-card-watermark">' + SG.ui.icon(categoryIcon(product.category), 96) + '</span>' +
                      '<div class="sg-card-visual-header"><span class="sg-card-visual-icon">' + SG.ui.icon(categoryIcon(product.category), 26) + '</span>' +
                      '<div>' + (!grouped ? '<span class="sg-card-visual-category">' + esc(categoryLabel) + '</span>' : '') +
                      '<strong>' + esc(brand ? brand.name : product.brandId) + '</strong></div></div>' : '') +
                    '<h3' + (grouped ? ' aria-level="4"' : '') + '>' + (productId ? '<a class="sg-product-title" href="products/' + productId + (cs ? '.html' : '.html#en') + '">' +
                        esc(name) + SG.ui.icon('right') + '</a>' : esc(name)) + '</h3>' +
                    (gridView ? '</div>' : '<div class="sg-product-card__top"><div class="sg-product-card__labels">' +
                        '<span class="sg-brand-pill">' + esc(brand ? brand.name : product.brandId) + '</span>' +
                        '<span class="sg-category-pill">' + esc(categoryLabel) + '</span></div></div>') +
                    compactPreview + cardMetrics + warning +
                '</div>' +
                '<details class="sg-product-details">' +
                    '<summary' + (warning ? ' aria-describedby="note-' + productId + '"' : '') + ' aria-label="' + esc(copy.details) + '">' + '<span class="sg-detail-short">' + (cs ? 'Detail' : 'Details') + '</span>' + SG.ui.icon('down') + '</summary>' +
                    '<div class="sg-product-details__body">' +
                        '<p class="sg-variant-record"><strong>' + (cs ? 'Evidovaná varianta: ' : 'Recorded variant: ') + '</strong>' + esc(tx(product.variant,lang)) + '</p>' +
                        (checkedAt ? '<p class="sg-checked-date">' + esc((cs ? 'Kontrola stránky: ' : 'Page checked: ') + checkedAt) + '</p>' : '') +
                        (verificationNote ? '<p>' + esc(verificationNote) + '</p>' : '') +
                        '<div class="sg-product-card__serving">' +
                            '<div class="sg-section-label">' + esc(copy.serving) + '</div>' +
                            '<p class="sg-serving-description">' + esc(serving || copy.empty) + '</p>' +
                            '<div class="sg-section-label sg-facts-label">' + esc(copy.recorded) + '</div>' +
                            (sourceConflict || !variantConfirmed ? '<p>' + esc(copy.historical) + '</p>' : '') +
                            '<ul class="sg-product-facts">' + factsPreview + '</ul>' +
                        '</div>' +
                        (referenceLinks ? '<div class="sg-reference-links"><span class="sg-section-label">' + (lang === 'cs' ? 'Referenční složky · odborně neověřeno' : 'Ingredient reference · scientific review pending') + '</span>' + referenceLinks + '</div>' : '') +
                        '<div><span class="sg-section-label">' + SG.helpers.esc(t.productManufacturerCategory || (lang === 'cs' ? 'Kategorie výrobce' : 'Manufacturer category')) + '</span><p>' + SG.helpers.esc(manufacturerCategory || '—') + '</p></div>' +
                        '<p class="sg-regulatory-note">' + SG.helpers.esc(regulatoryNote) + '</p>' +
                        (sourceLinks ? '<div><span class="sg-section-label">' + esc(copy.sources) + '</span><div class="sg-source-links">' + sourceLinks + '</div></div>' : '') +
                    '</div>' +
                '</details>' +
                '<div class="sg-product-card__footer">' +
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
                        const amount = formatNumber(item.amount, lang) + ' ' + displayUnit(item.unit, lang);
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
        hasConflict, sourceNote, displayUnit, categoryIcon, categoryRows,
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