(function () {
    const SG = window.SG = window.SG || {};

    function buildWarnings(items, lang) {
        const warnings = [];
        const helpers = SG.helpers;

        function name(item) {
            return (item.name && (item.name[lang] || item.name.cs)) || '';
        }

        for (let i = 0; i < items.length; i += 1) {
            for (let j = i + 1; j < items.length; j += 1) {
                if (!helpers.hasConflict(items[i], items[j])) continue;
                warnings.push(lang === 'cs'
                    ? 'Databáze obsahuje odborně posouzený záznam možné interakce mezi ' + name(items[i]) + ' a ' + name(items[j]) + '. Ověř konkrétní formu a dávky; seznam není úplný.'
                    : 'The database contains an evidence-reviewed possible interaction between ' + name(items[i]) + ' and ' + name(items[j]) + '. Verify the exact forms and amounts; the list is not comprehensive.');
            }
        }

        return Array.from(new Set(warnings));
    }

    function buildInsights(items, warnings, lang) {
        const t = window.uiTranslations[lang];
        const insights = [];
        const pairings = SG.helpers.countSynergies(items);
        const overlapPairs = SG.helpers.countSharedIngredientReferences(items);

        if (warnings.length) insights.push({ type: 'caution', text: t.insightConflict });
        if (pairings > 0) insights.push({ type: 'balanced', text: t.insightSynergy });
        if (overlapPairs > 0) insights.push({ type: 'caution', text: t.insightValue });
        if (items.length <= 2) insights.push({ type: 'balanced', text: t.insightMinimal });

        const seen = new Set();
        return insights.filter(function (insight) {
            if (seen.has(insight.text)) return false;
            seen.add(insight.text);
            return true;
        }).slice(0, 2);
    }

    function renderWarnings(warnings) {
        const container = document.getElementById('warnings-container');
        const list = document.getElementById('warnings-list');
        if (!container || !list) return;
        if (!warnings.length) {
            container.classList.add('hidden');
            list.innerHTML = '';
            return;
        }
        container.classList.remove('hidden');
        list.innerHTML = warnings.map(function (warning) {
            return '<li class="flex gap-2 items-start"><span class="shrink-0 mt-0.5">•</span><span>' + SG.helpers.esc(warning) + '</span></li>';
        }).join('');
    }

    function renderInsights(insights, t) {
        const wrap = document.getElementById('stack-insights');
        const list = document.getElementById('insights-list');
        const pill = document.getElementById('insight-pill');
        if (!wrap || !list || !pill) return;
        if (!insights.length) {
            wrap.classList.add('hidden');
            list.innerHTML = '';
            return;
        }
        wrap.classList.remove('hidden');
        list.innerHTML = insights.map(function (insight) {
            const icon = insight.type === 'caution' ? '⚠️' : '💡';
            return '<li class="flex gap-2 items-start"><span class="shrink-0 mt-0.5">' + icon + '</span><span>' + SG.helpers.esc(insight.text) + '</span></li>';
        }).join('');
        if (insights.some(function (item) { return item.type === 'caution'; })) {
            pill.className = 'text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-yellow-500/10 text-yellow-700 dark:text-yellow-300 border border-yellow-500/20';
            pill.innerText = t.insightCaution;
            return;
        }
        pill.className = 'text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20';
        pill.innerText = t.insightBalanced;
    }

    function analyze() {
        const items = SG.helpers.getStackItems();
        const lang = SG.state.lang;
        const t = window.uiTranslations[lang];
        const selectedProducts = SG.products ? SG.products.getSelectedProducts() : [];
        if (SG.products) SG.products.renderProductStack();
        const totalCount = items.length + selectedProducts.length;
        const countEl = document.getElementById('stack-count');
        if (countEl) countEl.innerText = String(totalCount);
        const emptyEl = document.getElementById('stack-empty');
        const analysisEl = document.getElementById('stack-analysis');

        if (!totalCount) {
            ['morning', 'pre', 'intra', 'post', 'evening', 'anytime'].forEach(function (slot) {
                const target = document.getElementById('schedule-' + slot);
                if (target) target.innerHTML = '<span class="text-[10px] text-slate-400 italic pl-1">—</span>';
            });
            if (emptyEl) emptyEl.classList.remove('hidden');
            if (analysisEl) analysisEl.classList.add('hidden');
            if (SG.renderStackScore) SG.renderStackScore(0, 0, 0, t);
            renderWarnings([]);
            renderInsights([], t);
            return;
        }

        if (emptyEl) emptyEl.classList.add('hidden');
        if (analysisEl) analysisEl.classList.remove('hidden');

        const slots = { morning: [], pre: [], intra: [], post: [], evening: [], anytime: [] };
        items.forEach(function (item) {
            const slot = SG.helpers.inferTimingSlot(item);
            if (slots[slot]) slots[slot].push(SG.helpers.buildScheduleBadge(item, lang));
        });
        const empty = '<span class="text-[10px] text-slate-400 italic pl-1">—</span>';
        ['morning', 'pre', 'intra', 'post', 'evening', 'anytime'].forEach(function (slot) {
            const target = document.getElementById('schedule-' + slot);
            if (target) target.innerHTML = slots[slot].join('') || empty;
        });

        document.querySelectorAll('[data-remove-id]').forEach(function (button) {
            button.addEventListener('click', function (event) {
                event.stopPropagation();
                SG.actions.removeFromStack(Number(button.dataset.removeId));
            }, { once: true });
        });

        const warnings = buildWarnings(items, lang).concat(SG.products ? SG.products.buildWarnings(lang) : []);
        const insights = items.length ? buildInsights(items, warnings, lang) : [];
        const pairings = SG.helpers.countSynergies(items);
        renderWarnings(warnings);
        renderInsights(insights, t);
        if (SG.renderStackScore) SG.renderStackScore(totalCount, warnings.length, pairings, t);
    }

    SG.buildWarnings = buildWarnings;
    SG.buildInsights = buildInsights;
    SG.renderWarnings = renderWarnings;
    SG.renderInsights = renderInsights;
    SG.analyze = analyze;
})();