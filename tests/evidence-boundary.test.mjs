import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { escapeText } from '../js/shared/components.js';
import { icon, itemIcon } from '../js/shared/icons.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

function fixture() {
    // Exercise the real render/aggregation paths; this fixture does not test viewport or CSS.
    const nodes = new Map();
    function node(id) {
        if (!nodes.has(id)) {
            const names = new Set();
            nodes.set(id, {
                classList: {
                    contains: n => names.has(n), add: n => names.add(n), remove: n => names.delete(n),
                    toggle(n, on) { if (on ?? !names.has(n)) names.add(n); else names.delete(n); }
                },
                innerHTML: '', innerText: '', _text: '',
                set textContent(value) { this._text = String(value); this.innerHTML = escapeText(this._text); },
                get textContent() { return this._text; },
                setAttribute() {}, focus() {},
                replaceChildren() { this.innerHTML = ''; this.textContent = ''; }
            });
        }
        return nodes.get(id);
    }
    const document = { body: {style:{}}, getElementById:node };
    const window = { SG: {ui: { icon, itemIcon, escapeText }, dom:{}, state:{stack:[], compareList:[], productStack:[]}} };
    const ctx = vm.createContext({window, document, URL, requestAnimationFrame: f => f()});
    for (const f of ['supplements.js','products.js','translations.js','js/shared/helpers.js','js/features/products.js','js/features/ingredient-detail.js']) {
        vm.runInContext(read(f), ctx, {filename:f});
    }
    return {window, node};
}

test('pending ingredient details never expose historical references as clickable evidence, in either language', () => {
    const {window, node} = fixture(), {SG} = window;
    for (const lang of ['cs','en']) {
        SG.state.lang = lang;
        for (const item of window.supplements.filter(r => r.reviewStatus !== 'reviewed')) {
            // Previous item may have left links in a reused modal; reopen must clear them.
            node('m-studies').innerHTML = '<a href="https://invalid.example/">stale</a>';
            SG.modal.openModal(item.id);
            assert.equal(node('m-desc').innerText, window.uiTranslations[lang].legacyPendingDescription);
            assert.equal(node('m-dosage').innerText, lang === 'cs' ? 'Čeká na kontrolu' : 'Pending review');
            assert.equal(node('m-timing').innerText, lang === 'cs' ? 'Čeká na kontrolu' : 'Pending review');
            assert.equal(node('m-studies').textContent, window.uiTranslations[lang].archivedReferencesNote);
            assert.ok(node('m-studies').textContent.trim());
            assert.doesNotMatch(node('m-studies').innerHTML, /<a\b|https?:\/\//i, lang + ':' + item.id);
        }
    }
});

test('a record-wide status alone cannot validate a bare reference; empty lists clear the prior notice', () => {
    const {window, node} = fixture(), {SG} = window;
    SG.state.lang = 'en';
    const sample = window.supplements[0]; // disposable, isolated in-memory test fixture
    sample.reviewStatus = 'reviewed';
    SG.modal.openModal(sample.id);
    assert.equal(node('m-studies').textContent, window.uiTranslations.en.archivedReferencesNote);
    assert.doesNotMatch(node('m-studies').innerHTML, /<a\b|https?:\/\//i);
    sample.studies = [];
    SG.modal.openModal(sample.id);
    assert.equal(node('m-studies').textContent, '');
    assert.equal(node('m-studies-container').classList.contains('hidden'), true);
});

test('each held SKU actually contributes nothing; other missing amounts are not fabricated', () => {
    const {window} = fixture(), {SG} = window;
    let held = 0, withTotals = 0, noMappedTotal = 0;
    for (const p of window.supplementProducts) {
        SG.state.productStack = [{productId:p.id, servings:1}];
        const totals = SG.products.getContributionTotals();
        if (SG.products.hasConflict(p)) {
            held++;
            assert.equal(totals.length, 0, p.id);
        } else if (totals.length) {
            withTotals++;
            assert.ok(totals.every(t => Number.isFinite(t.amount) && t.amount > 0 && t.sourceIds.length), p.id);
        } else {
            noMappedTotal++;
        }
    }
    // This is a fixed release fixture, not a rule forbidding future documented reviews.
    assert.deepEqual({held, withTotals, noMappedTotal}, {held:7, withTotals:42, noMappedTotal:11});
});
