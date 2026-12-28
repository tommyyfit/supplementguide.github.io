import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function catalogue(records) {
    const window = {SG:{state:{catalogView:'products', lang:'en', search:'', brandFilter:'all',
        category:'All', sort:'recommended', productStack:[], productFilters:{}}}};
    const context = vm.createContext({window, console});
    for (const file of ['brands.js','translations.js','products.js','js/shared/helpers.js','js/features/products.js']) {
        vm.runInContext(readFileSync(new URL('../'+file,import.meta.url),'utf8'),context);
    }
    if (records) window.supplementProducts = records;
    const state = window.SG.state;
    const list = (query='', forSuggestions=false) => {
        state.search = query;
        return Array.from(window.SG.products.getFilteredProducts(forSuggestions));
    };
    return {window, state, list, ids:(query,suggest) => list(query,suggest).map(p=>p.id)};
}

test('product terms can be partial, reordered and drawn from both languages, brand, variant and distinct recorded facts', () => {
    const {state,ids}=catalogue();
    for (const lang of ['en','cs']) {
        state.lang = lang;
        assert.deepEqual(ids('  POTASSIUM   GymBeAm sodík  '), ['gb-electrolytes-tabs-90']);
        assert.deepEqual(ids('sodik gymb potass'), ['gb-electrolytes-tabs-90']);
        assert.deepEqual(ids('immun zinek vilgain'), ['vilgain-immunity-booster-90caps']);
        assert.ok(ids('hořčík Vilgain').includes('vilgain-magnesium-90'));
        assert.deepEqual(ids('omega3'), ids('ÓMEGA-3'));
        assert.deepEqual(ids('omega 3'), ids('omega3'));
        assert.deepEqual(ids('1000mg GymBeam vitamín C'), ['gb-vitamin-c-1000-90tabs']);
        assert.deepEqual(ids('K2 D3 pumpička'), ['vilgain-d3k2-30ml']);
        assert.ok(!ids('whey').includes('gb-vegan-blend-chocolate-1kg'), 'negated source note is not a product ingredient');
        assert.equal(ids('---').length,0);
        assert.equal(ids('  ').length,60);
    }
});

test('recorded forms do not guess from ingredients, product names, a scoop, weight or mixing instructions', () => {
    const {state,ids} = catalogue();
    const counts = {};
    for (const key of ['capsule','tablet','powder','spray','liquid','multiple','unknown']) {
        state.productFilters={form:key};
        counts[key]=ids().length;
    }
    assert.equal(Object.values(counts).reduce((a,b)=>a+b),60);
    state.productFilters={form:'unknown'};
    for (const id of ['gb-creatine-500g','gb-zinc-bisglycinate-100tabs','vilgain-pure-electrolytes-360g']) assert.ok(ids().includes(id));
    state.productFilters={form:'spray'};
    assert.deepEqual(new Set(ids()),new Set(['vilgain-d3k2-30ml','vilgain-vitamin-k2-30ml']));
    state.productFilters={form:'capsule',source:'confirmed'};
    state.brandFilter='vilgain';
    assert.deepEqual(ids('magnesium malate'), ['vilgain-magnesium-malate-90caps']);
    state.category='Hydratace';
    assert.equal(ids('magnesium malate').length,0);
    const fixture = catalogue([{id:'two',name:{en:'Example'},variant:{cs:'Tablety a kapsle'}},
        {id:'none',name:{en:'Powder'},variant:{cs:'sáček 50 g'},manufacturerServing:{text:{en:'1 g in 50 ml of water'}}}]);
    fixture.state.productFilters={form:'multiple'};
    assert.deepEqual(fixture.ids(), ['two']);
    fixture.state.productFilters={form:'unknown'};
    assert.deepEqual(fixture.ids(), ['none']);
});

test('category-default and brand use localized labels; last-checked is descending, stable, and puts missing/invalid dates last', () => {
    const rec=(id,name,brandId,category,checkedAt) => ({id,name:{en:name,cs:name},brandId,category,verification:{checkedAt}});
    const input=[rec('a','Zulu','vilgain','Síla','2024-02-29'),rec('b','Alpha','gymbeam','Hydratace',null),
        rec('c','Beta','vilgain','Hydratace','2026-01-03'),rec('d','Gamma','gymbeam','Síla','2026-02-30')];
    const {ids,state}=catalogue(input);
    assert.deepEqual(ids(),['b','c','d','a']);
    state.sort='az'; assert.deepEqual(ids(),['b','c','d','a']);
    state.sort='za'; assert.deepEqual(ids(),['a','d','c','b']);
    state.sort='brand'; assert.deepEqual(ids(),['b','d','c','a']);
    state.sort='checked'; assert.deepEqual(ids(),['c','a','b','d']);
    assert.deepEqual(input.map(p=>p.id),['a','b','c','d']);
});

test('suggestions favor identity matches, obey the current filters and resolve an exact product rather than a near-name', () => {
    const {state,ids,window}=catalogue();
    assert.ok(ids('omega',true).includes('gb-omega3-240'));
    state.brandFilter='gymbeam';
    assert.ok(ids('omega',true).every(id=>id.startsWith('gb-')));
    window.SG.productSearchChoice={id:'gb-omega3-240', label:'GymBeam Omega 3'};
    assert.deepEqual(ids('GymBeam Omega 3'), ['gb-omega3-240']);
    assert.ok(ids('GymBeam Omega 3',true).includes('gb-omega3-forte-90caps'));
    assert.ok(ids('omega').length>1);
});
