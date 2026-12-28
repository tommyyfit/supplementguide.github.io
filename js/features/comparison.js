import { button, escapeText as esc } from '../shared/components.js';
import { present, dismiss } from '../shared/overlays.js';

function productRows(SG, lang, t) {
    const numbers = new Intl.NumberFormat(lang, { maximumFractionDigits: 10 });
    const cs = lang === 'cs';
    const local = field => field?.[lang] || field?.cs || '—';
    return [
        [cs ? 'Značka' : 'Brand', p => window.supplementBrands.find(b => b.id === p.brandId)?.name],
        [cs ? 'Varianta' : 'Variant', p => local(p.variant)],
        [t.productManufacturerServing, p => local(p.manufacturerServing.text)],
        [t.productAmountsPerServing, p => p.facts.map(f =>
            local(f.label) + ' · ' + (f.qualifier === 'minimum' ? '≥' : '') + numbers.format(f.amount) + ' ' + SG.products.displayUnit(f.unit, lang)
        ).join('\n') || t.productNoFacts],
        [t.productManufacturerCategory, p => local(p.manufacturerCategoryLabel)],
        [t.reviewStatusLabel, p => SG.products.hasConflict(p) ? t.productSourceConflict :
            ['exact_variant_url', 'page_selected_variant'].includes(p.variantVerificationStatus) ? t.productSourceChecked : t.productVariantPending],
        [cs ? 'Poznámka ke zdroji' : 'Source note', p => SG.products.sourceNote(p, lang) || '—']
    ];
}

function ingredientRows(SG, lang, t) {
    const pending = t.reviewPendingShort;
    const relations = (item, key) => item.reviewStatus === 'reviewed'
        ? SG.modal.getReviewedRelationLabels(item, key, lang).join(', ') || '—'
        : pending;
    return [
        [t.compareDosage, item => SG.helpers.getDosage(item, lang)],
        [t.compareTiming, item => SG.helpers.getTiming(item, lang)],
        [t.compareBenef, item => item.reviewStatus === 'reviewed' ? item.benefits?.[lang]?.join(', ') || '—' : pending],
        [t.compareSyn, item => relations(item, 'pairings')],
        [t.compareCon, item => relations(item, 'interactions')],
        [t.reviewStatusLabel, item => item.reviewStatus === 'reviewed' ? t.reviewedShort : pending]
    ];
}

export function comparison(SG) {
    const products = () => SG.state.catalogView === 'products';
    const selected = () => products() ? SG.state.productCompare : SG.state.compareList;
    const records = () => products() ? window.supplementProducts : window.supplements;
    const items = () => selected().map(id => records().find(item => item.id === id)).filter(Boolean);
    const title = () => products() ? (SG.state.lang === 'cs' ? 'Porovnat produkty' : 'Compare products')
        : window.uiTranslations[SG.state.lang].compareTitle;

    function sync() {
        SG.saveState();
        SG.renderCatalog();
        renderCompareBar();
        if (SG.currentModalId) SG.modal.openModal(SG.currentModalId);
    }

    function toggleCompare(id) {
        if (!products()) id = Number(id);
        if (!records().some(item => item.id === id)) return;
        const list = selected();
        if (list.includes(id)) list.splice(list.indexOf(id), 1);
        else if (list.length === 3) return SG.helpers.showToast(window.uiTranslations[SG.state.lang].compareMax, 'warn');
        else list.push(id);
        sync();
    }

    function clearCompare() {
        selected().length = 0;
        sync();
        SG.dom.searchInput.focus();
    }

    function renderCompareBar() {
        const bar = SG.dom.compareBar;
        const lang = SG.state.lang, t = window.uiTranslations[lang];
        const list = items();
        bar.classList.toggle('hidden', !list.length);
        if (!list.length) return bar.replaceChildren();
        const chips = list.map(item => esc(item.name[lang])).join(' · ');
        const action = list.length > 1 ? `<button data-action="openCompare">${esc(title())}</button>` : esc(t.compareAddOne);
        bar.innerHTML = `<div class="compare-selection"><strong>${list.length}/3</strong><span>${chips}</span>
            <div>${action}<button data-action="clearCompare">${esc(t.compareClear)}</button></div></div>`;
    }

    function openCompareModal() {
        const list = items();
        if (list.length < 2) return;
        const lang = SG.state.lang, t = window.uiTranslations[lang];
        const overlay = document.createElement('div');
        overlay.id = 'compare-modal-overlay';
        const rows = products() ? productRows(SG, lang, t) : ingredientRows(SG, lang, t);
        overlay.innerHTML = `<section class="compare-sheet">
            <header><h2>${esc(title())}</h2>${button('dismiss', '', 'close', t.compareClose)}</header>
            <div tabindex="0" role="region" aria-label="${esc(title())}">
                <table><thead><tr><td></td>${list.map(item => '<th scope="col">' + esc(item.name[lang]) + '</th>').join('')}</tr></thead>
                <tbody>${rows.map(([label, render]) => `<tr><th scope="row">${esc(label)}</th>${list.map(item => '<td>' + esc(render(item)) + '</td>').join('')}</tr>`).join('')}</tbody></table>
            </div><p>${esc(products() ? t.regulatoryNotAssessed : t.legalDisclaimer)}</p>
            <button type="button" class="sg-secondary-button">${esc(t.compareClose)}</button></section>`;
        const close = () => dismiss(overlay);
        overlay.addEventListener('click', event => {
            if (event.target === overlay || event.target.closest('button')) close();
        });
        present(overlay, title(), close);
    }
    return { toggleCompare, clearCompare, renderCompareBar, openCompareModal };
}
