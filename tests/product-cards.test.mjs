import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { escapeText, button, stepper } from '../js/shared/components.js';
import { icon } from '../js/shared/icons.js';

function fixtures(lang, layout = 'list') {
    const cards = new Map(), headings = new Map(), grid = {};
    const window = { SG: {
        state: { lang, catalogLayout:layout, sort:'recommended', productStack: [], productCompare: [], stack: [] },
        ui: { icon, button, stepper, escapeText,
            reconcile(_grid, list, draw) { cards.clear(); headings.clear(); list.forEach(p => (p.isCategoryHeading ? headings : cards).set(p.id, draw(p))); }
        }
    }};
    const context = vm.createContext({ window, document: { getElementById: name => name === 'product-grid' ? grid : null }, URL });
    for (const f of ['products.js','supplements.js','brands.js','translations.js','js/shared/helpers.js','js/features/products.js']) {
        vm.runInContext(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), context, {filename: f});
    }
    const render = () => window.SG.products.renderCatalog();
    render();
    return { cards, headings, products: window.supplementProducts, render, state:window.SG.state, api:window.SG.products };
}

test('each product has a distinct navigable title and provenance only in a native disclosure, in both languages', () => {
    for (const lang of ['cs','en']) {
        const { cards, products } = fixtures(lang);
        assert.equal(cards.size,60);
        for (const p of products) {
            const [front, detail] = cards.get(p.id).split('<details class="sg-product-details">');
            assert.ok(front.includes('href="products/' + p.id + (lang === 'cs' ? '.html' : '.html#en') + '">' + escapeText(p.name[lang])), p.id);
            assert.match(front, /sg-brand-pill[^>]*>[^<]+/);
            assert.match(front, /sg-category-pill[^>]*>[^<]+/);
            const canPreview = !/sg-product-status (?:is-conflict|is-pending)/.test(front)
                && ['manufacturer_page_checked','label_checked','independently_verified'].includes(p.verification.status)
                && p.facts.some(f => f.basis === 'per_manufacturer_serving');
            assert.equal(front.includes('sg-product-preview'),canPreview,p.id);
            if (canPreview) assert.ok(front.includes(escapeText(p.facts.find(f => f.basis === 'per_manufacturer_serving').label[lang])),p.id);
            assert.doesNotMatch(front, /sg-variant-record|sg-checked-date|Label record:|Údaje podle výrobce/);
            assert.match(detail, /sg-variant-record/);
            assert.doesNotMatch(front, /sg-product-facts|sg-serving-description|href="https?:/);
            assert.ok(detail.includes(escapeText(p.manufacturerServing.text[lang])),p.id);
            for (const f of p.facts) assert.ok(detail.includes(escapeText(f.label[lang])),p.id);
            for (const url of new Set([p.productUrl, ...p.sources.map(s => s.url)])) assert.ok(detail.includes(escapeText(url)),p.id);
            assert.ok(detail.includes(p.verification.checkedAt),p.id);
        }
    }
});

test('visible amber notices distinguish product holds from unresolved classification alone', () => {
    const { cards } = fixtures('en');
    const beforeDetails = id => cards.get(id).split('<details')[0];
    assert.equal([...cards.values()].filter(html => html.includes('class="sg-product-warning"')).length,8);
    assert.equal([...cards.values()].filter(html => html.includes('class="sg-product-status is-conflict"')).length,7);
    for (const [id, html] of cards) {
        if (html.includes('class="sg-product-warning"')) {
            assert.ok(beforeDetails(id).includes('id="note-' + id + '"'));
            assert.ok(html.includes('<summary aria-describedby="note-' + id + '"'));
        }
    }
    assert.match(beforeDetails('gb-just-whey-choc-1kg'),/Source conflict.*Amounts are excluded.*Classification unresolved/);
    const whey = beforeDetails('vilgain-whey-unflavoured-1kg');
    assert.match(whey,/Classification unresolved.*both a food and a food supplement/);
    assert.doesNotMatch(whey,/excluded from totals|Source conflict/);
    assert.doesNotMatch(beforeDetails('gb-vitamin-b-complex-120tabs'),/sg-product-preview/);
    assert.match(beforeDetails('gb-vegan-blend-chocolate-1kg'),/Per serving · 30 g<\/span> 22 g Protein/);
    assert.doesNotMatch(beforeDetails('gb-vegan-blend-chocolate-1kg'),/whey/i);
});

test('product previews cannot infer components from names, categories, mismatched source fields or unsafe source URLs', () => {
    const { cards, products, render } = fixtures('en');
    const product = products.find(p => p.id === 'gb-creatine-500g');
    product.facts[0].sourceField = 'unlisted';
    render();
    assert.doesNotMatch(cards.get(product.id),/sg-product-preview|sg-reference-detail/);
    product.facts[0].sourceField = 'active_amount';
    product.sources[0].url = 'javascript:void(0)';
    render();
    assert.doesNotMatch(cards.get(product.id),/sg-product-preview|sg-reference-detail|javascript:/i);
});

test('CFU magnitude labels are localized for display, not altered in source records', () => {
    const en = fixtures('en'), cs = fixtures('cs');
    const ids = en.products.filter(p => p.facts.some(f => f.unit === 'mld. CFU')).map(p => p.id);
    assert.equal(ids.length,3);
    for (const id of ids) {
        assert.match(en.cards.get(id), /billion CFU/);
        assert.doesNotMatch(en.cards.get(id), /mld\. CFU/);
        assert.match(cs.cards.get(id), /mld\. CFU/);
    }
});

test('category sections have exactly one heading per matching category, accurate counts and preserve sort alternatives', () => {
    for (const lang of ['cs','en']) {
        const { cards, headings, products, render, state, api } = fixtures(lang);
        assert.equal(cards.size,60);
        assert.equal(headings.size,10);
        const counts = new Map();
        for (const p of products) {
            counts.set(p.category,(counts.get(p.category)||0)+1);
            assert.ok(cards.get(p.id).includes('data-category="' + escapeText(p.category) + '"'),p.id);
        }
        for (const [category, count] of counts) {
            const heading = headings.get('group:' + category);
            assert.match(heading, new RegExp('class="sg-category-heading__count">' + count + ' '));
            assert.ok(heading.includes('data-category="' + escapeText(category) + '"'));
        }
        state.category='Síla'; render();
        assert.equal(headings.size,1);
        assert.equal(cards.size,counts.get('Síla'));
        assert.ok(headings.has('group:Síla'));
        state.category='All'; state.sort='az'; render();
        assert.equal(headings.size,0);
        assert.equal(cards.size,60);
        assert.equal(api.categoryRows(api.getFilteredProducts(),'az').length,60);
        state.sort='recommended'; state.search='nonexistent-do-not-match'; render();
        // Empty markup bypasses reconcile, so verify filtered model directly.
        assert.equal(api.categoryRows(api.getFilteredProducts(),'recommended').length,0);
    }
});

test('Atlas grid is concise, holds disputed amounts, and keeps provenance accessible', () => {
    for (const lang of ['cs','en']) {
        const { cards, products } = fixtures(lang, 'grid');
        assert.equal(cards.size,60);
        for (const p of products) {
            const [front, detail] = cards.get(p.id).split('<details class="sg-product-details">');
            assert.match(front, /sg-card-hero/);
            assert.match(front, /sg-card-visual-header/);
            assert.doesNotMatch(front, /sg-variant-record|sg-checked-date|sg-card-visual-category|sg-product-preview|Label record:|Údaje podle výrobce/);
            const count = (front.match(/class="sg-metric-value"/g)||[]).length;
            assert.ok(count <= 2,p.id);
            if (/sg-product-status (?:is-conflict|is-pending)/.test(front)) assert.equal(count,0,p.id);
            if (count) assert.match(front, /Na porci|Per serving/);
            assert.ok(detail.includes(escapeText(p.manufacturerServing.text[lang])),p.id);
            assert.ok(detail.includes(p.verification.checkedAt),p.id);
            assert.match(detail,/sg-variant-record/);
            assert.match(detail,/data-action="compareProduct"/);
            assert.match(detail,/data-action="addProduct"/);
        }
    }
});
