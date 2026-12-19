(function () {
    const SG = window.SG = window.SG || {};

    function tx(value, lang) {
        return value && typeof value === 'object' ? (value[lang] || value.cs || '') : (value || '');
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
            const rawId = String(entry.productId || entry.id || '');
            const productId = aliases[rawId] || rawId;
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
            const productStatus = product.verification && product.verification.status;
            if (!['manufacturer_page_checked', 'label_checked', 'independently_verified'].includes(productStatus)) return;
            if (!['exact_variant_url', 'page_selected_variant'].includes(product.variantVerificationStatus)) return;
            const sourceIds = new Set((product.sources || []).filter(function (source) {
                return source && source.id && SG.helpers.safeExternalUrl(source.url);
            }).map(function (source) { return source.id; }));
            (product.contributions || []).forEach(function (contribution) {
                if (!contribution || !['manufacturer_page_checked', 'label_checked', 'independently_verified'].includes(contribution.verificationStatus)) return;
                if (contribution.basis !== 'per_manufacturer_serving' || !sourceIds.has(contribution.sourceId)) return;
                const amount = Number(contribution.amount);
                const ingredientRef = Number(contribution.ingredientRef);
                if (!Number.isFinite(amount) || amount <= 0 || !Number.isSafeInteger(ingredientRef)) return;
                if (!(window.supplements || []).some(function (item) { return Number(item.id) === ingredientRef; })) return;
                const componentKey = String(contribution.componentKey || '');
                const unit = String(contribution.unit || '').trim();
                const amountKind = String(contribution.amountKind || '');
                if (!/^[a-z0-9_-]{1,64}$/.test(componentKey) || !unit || !amountKind) return;
                const contributionType = String(contribution.contributionType || '');
                if (!['supplement_active', 'nutrition'].includes(contributionType)) return;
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
            return entry.product.verification && entry.product.verification.status === 'source_conflict';
        });
        if (conflicted.length) {
            warnings.push(lang === 'cs'
                ? 'Některé vybrané produkty mají rozpor v údajích výrobce. Jejich hodnoty nejsou zahrnuty do ověřených součtů; zkontroluj přesnou etiketu.'
                : 'Some selected products have conflicting manufacturer information. Their values are excluded from verified totals; check the exact label.');
        }
        const variantPending = selected.filter(function (entry) {
            return entry.product.verification && entry.product.verification.status !== 'source_conflict' && !['exact_variant_url', 'page_selected_variant'].includes(entry.product.variantVerificationStatus);
        });
        if (variantPending.length) {
            warnings.push(lang === 'cs'
                ? 'U některých produktů není přesně potvrzena konkrétní varianta. Jejich množství proto není zahrnuto do ověřených součtů.'
                : 'Some product variants are not precisely confirmed. Their amounts are therefore excluded from verified totals.');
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

    function formatNumber(value, lang) {
        return Number(value).toLocaleString(lang === 'cs' ? 'cs-CZ' : 'en-US', { maximumFractionDigits: 2 });
    }

    function renderCatalog() {
        const grid = document.getElementById('product-grid');
        if (!grid) return;
        const lang = SG.state.lang;
        const t = window.uiTranslations[lang];
        const brands = window.supplementBrands || [];
        const products = window.supplementProducts || [];
        const brandMap = Object.fromEntries(brands.map(function (brand) { return [brand.id, brand]; }));
        const term = SG.helpers.normalizeText(SG.state.search || '');
        const filter = SG.state.brandFilter || 'all';
        let list = products.filter(function (product) {
            if (filter !== 'all' && product.brandId !== filter) return false;
            const brand = brandMap[product.brandId];
            const haystack = [
                tx(product.name, lang), tx(product.name, 'cs'), tx(product.variant, lang),
                brand && brand.name,
                (product.facts || []).map(function (fact) { return tx(fact.label, lang) + ' ' + fact.amount + ' ' + fact.unit; }).join(' ')
            ].map(SG.helpers.normalizeText).join(' ');
            return !term || haystack.includes(term);
        });
        if (SG.state.sort === 'az') list = list.slice().sort(function (a, b) { return tx(a.name, lang).localeCompare(tx(b.name, lang), lang); });
        const disclaimer = document.getElementById('product-catalog-disclaimer');
        if (disclaimer) disclaimer.textContent = lang === 'cs'
            ? 'Nezávislý projekt. Názvy značek slouží pouze k identifikaci výrobků; Supplement Guide není s výrobci spojen ani jimi schválen. Právní klasifikace a soulad produktů nejsou nezávisle posouzeny.'
            : 'Independent project. Brand names are used only to identify products; Supplement Guide is not affiliated with or endorsed by the manufacturers. Product classification and legal compliance have not been independently assessed.';
        const count = document.getElementById('product-catalog-count');
        if (count) count.innerText = String(list.length);
        if (!list.length) {
            grid.innerHTML = '<p class="col-span-full text-center text-slate-400 py-10">' + SG.helpers.esc(t.notFound) + '</p>';
            return;
        }
        grid.innerHTML = list.map(function (product) {
            const brand = brandMap[product.brandId];
            const productId = /^[a-z0-9][a-z0-9-]{0,79}$/.test(String(product.id)) ? String(product.id) : '';
            const selection = productId ? getSelection(productId) : null;
            const sourceConflict = product.verification && product.verification.status === 'source_conflict';
            const variantConfirmed = ['exact_variant_url', 'page_selected_variant'].includes(product.variantVerificationStatus);
            const status = sourceConflict ? t.productSourceConflict : variantConfirmed ? t.productSourceChecked : (lang === 'cs' ? 'Varianta není přesně potvrzena' : 'Variant not precisely confirmed');
            const typeLabel = product.productType === 'food'
                ? (lang === 'cs' ? 'Potravina · označení výrobce' : 'Food · manufacturer label')
                : product.productType === 'food_supplement'
                    ? (lang === 'cs' ? 'Doplněk stravy · označení výrobce' : 'Food supplement · manufacturer label')
                    : (lang === 'cs' ? 'Klasifikace neověřena' : 'Classification not verified');
            const facts = (product.facts || []).map(function (fact) {
                return '<li class="flex justify-between gap-3 text-xs"><span>' + SG.helpers.esc(tx(fact.label, lang)) + '</span><b>' +
                    (fact.qualifier === 'minimum' ? '≥' : '') + SG.helpers.esc(fact.amount + ' ' + fact.unit) + '</b></li>';
            }).join('');
            let action = '';
            if (selection) {
                action = '<div class="mt-auto flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-white/5">' +
                    '<span class="text-[10px] font-black text-brand-600 dark:text-brand-400">' + (lang === 'cs' ? 'V plánu' : 'In plan') + '</span>' +
                    '<div class="flex items-center gap-1">' +
                    '<button type="button" onclick="changeProductServings(\'' + productId + '\',-0.25)" aria-label="' + (lang === 'cs' ? 'Snížit množství' : 'Decrease servings') + '" class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/10 font-black" ' + (selection.servings <= 0.25 ? 'disabled' : '') + '>−</button>' +
                    '<span class="min-w-[34px] text-center text-xs font-black">' + formatNumber(selection.servings, lang) + '×</span>' +
                    '<button type="button" onclick="changeProductServings(\'' + productId + '\',0.25)" aria-label="' + (lang === 'cs' ? 'Zvýšit množství' : 'Increase servings') + '" class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/10 font-black" ' + (selection.servings >= 10 ? 'disabled' : '') + '>+</button>' +
                    '</div></div>';
            } else if (productId) {
                action = '<button type="button" onclick="addProductToStack(\'' + productId + '\')" class="mt-auto w-full pt-3 border-t border-slate-100 dark:border-white/5 text-xs font-black text-brand-600 dark:text-brand-400 text-left">' +
                    (lang === 'cs' ? '+ Přidat do plánu' : '+ Add to plan') + '</button>';
            }
            const productUrl = SG.helpers.safeExternalUrl(product.productUrl);
            return '<article class="card-hover p-5 flex flex-col bg-white dark:bg-[#1C1C1E] border border-slate-200 dark:border-white/10 rounded-3xl">' +
                '<div class="flex justify-between gap-2 mb-3 flex-wrap">' +
                    '<span class="rounded-full bg-brand-500/10 text-brand-700 px-2.5 py-1 text-[10px] font-black">' + SG.helpers.esc(brand ? brand.name : product.brandId) + '</span>' +
                    '<span class="rounded-full bg-slate-100 dark:bg-white/5 px-2.5 py-1 text-[9px] text-slate-500 font-bold">' + SG.helpers.esc(typeLabel) + '</span>' +
                '</div>' +
                '<div class="text-[9px] font-bold mb-2 ' + (sourceConflict ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400') + '">' + SG.helpers.esc(status) + '</div>' +
                '<h3 class="font-bold text-lg">' + SG.helpers.esc(tx(product.name, lang)) + '</h3>' +
                '<p class="text-xs text-slate-500 mt-1 mb-3">' + SG.helpers.esc(tx(product.variant, lang)) + '</p>' +
                '<div class="rounded-2xl bg-slate-50 dark:bg-white/5 p-3 mb-3">' +
                    '<p class="text-[10px] uppercase font-black text-slate-400">' + SG.helpers.esc(t.productManufacturerServing) + '</p>' +
                    '<p class="text-xs font-bold my-2">' + SG.helpers.esc(tx(product.manufacturerServing && product.manufacturerServing.text, lang)) + '</p>' +
                    '<ul class="space-y-1">' + facts + '</ul>' +
                '</div>' +
                '<p class="text-[10px] text-slate-500 mb-2">' + SG.helpers.esc(t.productManufacturerCategory) + ': ' + SG.helpers.esc(tx(product.manufacturerCategoryLabel, lang)) + '</p>' +
                '<p class="text-[9px] text-slate-400 mb-2">' + (lang === 'cs' ? 'Právní posouzení: neprovedeno' : 'Regulatory review: not assessed') + '</p>' +
                '<p class="text-[10px] leading-relaxed text-slate-500 mb-1">' + SG.helpers.esc(tx(product.verification && product.verification.note, lang)) + '</p>' +
                '<p class="text-[9px] text-slate-400 mb-4">' + SG.helpers.esc((lang === 'cs' ? 'Zdroj zkontrolován: ' : 'Source checked: ') + (product.verification && product.verification.checkedAt || '—')) + '</p>' +
                '<div class="mt-auto flex justify-between gap-3 pt-2">' +
                    (productUrl ? '<a href="' + SG.helpers.esc(productUrl) + '" target="_blank" rel="noopener noreferrer" class="text-xs font-black text-brand-600">' + SG.helpers.esc(t.productOfficialPage) + ' ↗</a>' : '') +
                '</div>' + action +
            '</article>';
        }).join('');
    }

    function renderProductStack() {
        const card = document.getElementById('product-stack-card');
        const list = document.getElementById('product-stack-list');
        if (!card || !list) return;
        const lang = SG.state.lang;
        const title = document.getElementById('ui-product-stack-title');
        if (title) title.textContent = lang === 'cs' ? 'Produkty v plánu' : 'Products in plan';
        const scope = document.getElementById('product-stack-scope');
        if (scope) scope.textContent = lang === 'cs'
            ? 'Součty zahrnují pouze ověřené příspěvky z vybraných produktů. Nejde o kompletní denní příjem ani o posouzení bezpečnosti či právního souladu.'
            : 'Totals include only verified contributions from selected products. They are not a complete daily intake or a safety/legal compliance assessment.';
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
            const status = product.verification && product.verification.status === 'source_conflict'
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
                        '<div class="text-[9px] mt-1 ' + (product.verification && product.verification.status === 'source_conflict' ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400') + '">' + SG.helpers.esc(status) + '</div>' +
                        '<div class="text-[9px] text-slate-400 mt-1">' + (lang === 'cs' ? 'Právní posouzení: neprovedeno' : 'Regulatory review: not assessed') + '</div>' +
                        '<div class="text-[10px] text-slate-500 mt-1">' + SG.helpers.esc(serving) + '</div>' +
                    '</div>' +
                    '<div class="flex items-center gap-1 shrink-0">' +
                        '<button type="button" onclick="changeProductServings(\'' + SG.helpers.esc(id) + '\',-0.25)" aria-label="' + (lang === 'cs' ? 'Snížit množství' : 'Decrease servings') + '" class="w-7 h-7 rounded-lg bg-white dark:bg-white/10 font-black" ' + (selection.servings <= 0.25 ? 'disabled' : '') + '>−</button>' +
                        '<button type="button" onclick="changeProductServings(\'' + SG.helpers.esc(id) + '\',0.25)" aria-label="' + (lang === 'cs' ? 'Zvýšit množství' : 'Increase servings') + '" class="w-7 h-7 rounded-lg bg-white dark:bg-white/10 font-black" ' + (selection.servings >= 10 ? 'disabled' : '') + '>+</button>' +
                        '<button type="button" onclick="removeProductFromStack(\'' + SG.helpers.esc(id) + '\')" aria-label="' + (lang === 'cs' ? 'Odebrat produkt' : 'Remove product') + '" class="w-7 h-7 rounded-lg text-red-500 bg-white dark:bg-white/10 font-black">×</button>' +
                    '</div>' +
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
        if (current.length >= 40) {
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
        normalizeProductStack: normalizeProductStack,
        getSelection: getSelection,
        getSelectedProducts: getSelectedProducts,
        getContributionTotals: getContributionTotals,
        buildWarnings: buildWarnings,
        renderCatalog: renderCatalog,
        renderProductStack: renderProductStack,
        addToStack: addToStack,
        changeServings: changeServings,
        removeFromStack: removeFromStack
    };
})();