import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
import { icon, itemIcon, paths } from '../js/shared/icons.js';
import { button, stepper, ingredientCard } from '../js/shared/components.js';
import { changeLogData } from '../updates.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const scripts = readdirSync('js', { recursive: true }).filter(f => f.endsWith('.js')).map(f => join('js', f));
const window = {};
const context = vm.createContext({ window });
for (const file of ['supplements.js', 'translations.js', 'brands.js', 'products.js']) vm.runInContext(read(file), context);

test('entry reaches every application module, with no cycles or offline omissions', () => {
    const visiting = new Set(), done = new Set();
    function visit(file) {
        assert.ok(!visiting.has(file), 'Cycle via ' + file);
        if (done.has(file)) return;
        assert.ok(read('service-worker.js').includes("'./" + file + "'"), file);
        visiting.add(file);
        for (const [, path] of read(file).matchAll(/^import\s+(?:.*?from\s+)?['"]([^'"]+)['"]/gm)) {
            assert.match(path, /^\./);
            visit(join(dirname(file), path));
        }
        visiting.delete(file);
        done.add(file);
    }
    visit('js/app-entry.js');
    visit('js/core/appearance.js');
    for (const file of scripts) assert.ok(done.has(file), file);
    assert.equal(changeLogData[0].version, JSON.parse(read('package.json')).version);
});

test('shell only executes local scripts and has no inline event handlers', () => {
    const html = read('index.html');
    assert.match(html, /script-src 'self';/);
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc="(?:js\/)?[a-z0-9./-]+\.js")/i);
    for (const file of ['index.html', ...scripts]) assert.doesNotMatch(read(file), /\son[a-z]+=["']/i);
});

test('all local symbols resolve to unique, inert stroked geometry', () => {
    assert.equal(new Set(Object.values(paths)).size, Object.keys(paths).length);
    for (const [name, path] of Object.entries(paths)) {
        assert.match(path, /^[Mm][MmAaCcHhLlQqSsTtVvZz0-9, .-]+$/);
        const svg = icon(name, 16);
        for (const attr of ['viewBox="0 0 24 24"', 'stroke="currentColor"', 'aria-hidden="true"', 'width="16"', 'height="16"']) {
            assert.ok(svg.includes(attr), name);
        }
    }
    for (const file of ['index.html', ...scripts]) {
        if (file !== 'js/shared/icons.js') assert.doesNotMatch(read(file), /<svg\b/i, file);
        for (const [, name] of read(file).matchAll(/(?:data-icon="|\bicon\('|'[^']*?',\s*id,\s*')([\w-]+)['"]/g)) icon(name);
    }
    for (const item of window.supplements) icon(itemIcon(item));
    for (const bad of ['__proto__', 'toString', '" onload="x', null]) assert.throws(() => icon(bad));
    for (const bad of [-1, 200, NaN, '24']) assert.throws(() => icon('search', bad));
});

test('shared controls escape text and reflect selection and serving limits', () => {
    const unsafe = '"><script>1</script>';
    const html = button('compare', unsafe, 'compare', unsafe, { pressed: true, text: unsafe });
    assert.doesNotMatch(html, /<script>/);
    assert.match(html, /aria-pressed="true"/);
    const t = window.uiTranslations.cs;
    assert.match(stepper(1, 'x', 0.25, 'cs', t), /data-action="decrease"[^>]+disabled/);
    assert.match(stepper(1, 'x', 10, 'cs', t), /data-action="increase"[^>]+disabled/);
    for (const item of window.supplements) {
        const card = ingredientCard(item, {lang:'cs', stack:[item.id], compareList:[]}, t);
        assert.match(card, /data-action="toggle"[^>]*aria-pressed="true"/);
        assert.doesNotMatch(card, /undefined/);
    }
});

test('English and Czech dictionaries expose matching keys', () => {
    const {cs, en} = window.uiTranslations;
    assert.deepEqual(Object.keys(cs).sort(), Object.keys(en).sort());
    for (const key of ['cats', 'productCats']) assert.deepEqual(Object.keys(cs[key]).sort(), Object.keys(en[key]).sort());
});

test('4.9 catalogue bytes, variant identities and review status remain intact', () => {
    const snapshot = {
        products: 'ddb00c38eff7b3653479e426a1f8626608072e215426f7ccf654b077553f016b',
        supplements: '1bc3fcf22ac22a036efc18abb6ae80046240582515b68d3ca505262fa30ff11a',
        brands: '48d253250c0c1db1ee7c38246149e049b819636d3c2581aba361847a2a8c0908',
        'regulatory-rules': 'd5634c8f601b8f3bfa703addfcbb0d5e7edc3f995a5b9f33927eabc3ead313f5'
    };
    for (const [key, hash] of Object.entries(snapshot)) {
        assert.equal(createHash('sha256').update(read(key + '.js')).digest('hex'), hash, key);
    }
    assert.equal(window.supplements.filter(i => i.reviewStatus === 'needs_review').length, 57);
    assert.equal(new Set(window.supplementProducts.map(p => p.id)).size, 60);
});

test('each mapped amount has a matching manufacturer fact and source', () => {
    let count = 0;
    for (const p of window.supplementProducts) {
        for (const contribution of p.contributions || []) {
            const keys = ['sourceId', 'sourceField', 'unit', 'amount', 'basis'];
            assert.ok(p.facts.some(f => keys.every(k => f[k] === contribution[k])), p.id);
            assert.ok(p.sources.some(s => s.id === contribution.sourceId), p.id);
            count++;
        }
    }
    assert.equal(count, 83);
});

test('regulatory limits reject coercible objects and booleans', () => {
    vm.runInContext(read('regulatory-rules.js'), context);
    vm.runInContext(read('js/features/regulatory.js'), context);
    const input = {
        regulatoryKey: 'taurine', plantPart: 'compound', standardization: null,
        amountBasis: 'active_substance_mass', unit: 'mg', basis: 'per_daily_dose'
    };
    for (const amount of [true, [10], { toString:null }]) {
        assert.equal(window.SG.regulatory.evaluateIngredient({...input, amount}).status,'manual_review_required');
    }
});

test('PWA shows an update only for a distinct waiting worker and reloads once', async () => {
    const current = new EventTarget();
    const registration = Object.assign(new EventTarget(), { installing: current });
    const worker = Object.assign(new EventTarget(), { register: async () => registration });
    const notice = { hidden: true };
    const button = new EventTarget();
    let reloads = 0;
    const location = { protocol:'https:', reload: () => reloads++ };
    const scope = {
        window: Object.assign(new EventTarget(), {location}),
        navigator: { serviceWorker: worker },
        document: { getElementById: id => ({'app-update-notice': notice, 'app-update-button': button})[id] },
        location, URL, console
    };
    const src = read('js/app-pwa.js').replaceAll('import.meta.url', "'https://example.test/guide/js/app-pwa.js'");
    vm.runInNewContext(src, scope);
    await new Promise(resolve => setImmediate(resolve));
    worker.controller = current;
    worker.dispatchEvent(new Event('controllerchange'));
    current.state = 'installed';
    current.dispatchEvent(new Event('statechange'));
    assert.equal(notice.hidden, true);
    assert.equal(reloads, 0);
    let request;
    const next = Object.assign(new EventTarget(), { postMessage: message => { request = message.type; } });
    registration.installing = next;
    registration.dispatchEvent(new Event('updatefound'));
    registration.waiting = next;
    next.state = 'installed';
    next.dispatchEvent(new Event('statechange'));
    assert.equal(notice.hidden, false);
    button.dispatchEvent(new Event('click'));
    assert.equal(request, 'SKIP_WAITING');
    registration.waiting = null;
    worker.controller = next;
    worker.dispatchEvent(new Event('controllerchange'));
    worker.dispatchEvent(new Event('controllerchange'));
    assert.equal(notice.hidden, true);
    assert.equal(reloads, 1);
});
