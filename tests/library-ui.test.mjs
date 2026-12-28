import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

function makeStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}

test('library layout preference is restored and invalid values safely fall back to grid', () => {
  const window = {
    localStorage: makeStorage({
      supplementGuideStateV43: JSON.stringify({ catalogLayout: 'list', productIndexLayout: true, search: 'must not persist' })
    }),
    supplements: [{ id: 1 }],
    matchMedia: () => ({ matches: false })
  };
  const context = vm.createContext({ window, console, URL, URLSearchParams, Object, Array, Set, Number, JSON });
  vm.runInContext(read('js/app-core.js'), context);
  window.SG.hydrateState();
  window.SG.sanitizeState();
  assert.equal(window.SG.state.catalogLayout, 'list');
  assert.equal(window.SG.state.search, '');
  const saved = JSON.parse(window.localStorage.getItem('supplementGuideStateV43'));
  assert.equal(saved.catalogLayout, 'list');
  assert.equal(Object.hasOwn(saved, 'search'), false);

  window.SG.state.catalogLayout = 'masonry';
  window.SG.sanitizeState();
  assert.equal(window.SG.state.catalogLayout, 'grid');
});

test('product library filters by brand, category and normalized full-text search', () => {
  const window = {};
  const context = vm.createContext({ window, console, URL });
  vm.runInContext(read('brands.js'), context);
  vm.runInContext(read('products.js'), context);
  window.SG = {
    state: { lang: 'cs', search: '', category: 'All', brandFilter: 'all', sort: 'recommended', productStack: [] },
    helpers: {
      normalizeText(value) {
        return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
      }
    }
  };
  vm.runInContext(read('js/features/products.js'), context);
  const api = window.SG.products;
  assert.equal(api.getFilteredProducts().length, 60);

  window.SG.state.brandFilter = 'gymbeam';
  assert.equal(api.getFilteredProducts().length, 30);
  assert.ok(api.getFilteredProducts().every(item => item.brandId === 'gymbeam'));

  window.SG.state.brandFilter = 'all';
  const firstCategory = api.getFilteredProducts()[0].category;
  window.SG.state.category = firstCategory;
  const categoryResults = api.getFilteredProducts();
  assert.ok(categoryResults.length > 0);
  assert.ok(categoryResults.every(item => item.category === firstCategory));

  window.SG.state.category = 'All';
  window.SG.state.search = 'omega';
  assert.ok(api.getFilteredProducts().some(item => /omega/i.test(item.name.cs)));

  window.SG.state.catalogView = 'products';
  window.SG.state.search = '';
  vm.runInContext(read('js/features/catalogue.js'), context);
  const productCategories = window.SG.getLibraryCategories();
  assert.equal(productCategories.length, 10);
  assert.ok(productCategories.includes('Hydratace'));
  assert.ok(productCategories.includes('Výživa'));
});

test('ingredient library filters by category and diacritic-insensitive search', () => {
  const window = {};
  const context = vm.createContext({ window, console, URL });
  vm.runInContext(read('supplements.js'), context);
  window.supplements = vm.runInContext('supplements', context);
  window.SG = {
    state: { lang: 'cs', search: '', category: 'All', sort: 'recommended', stack: [], compareList: [] },
    helpers: {
      normalizeText(value) {
        return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
      }
    }
  };
  vm.runInContext(read('js/features/catalogue.js'), context);
  assert.equal(window.SG.getFilteredIngredients().length, 57);
  window.SG.state.category = 'Síla';
  const strength = window.SG.getFilteredIngredients();
  assert.ok(strength.length > 0);
  assert.ok(strength.every(item => item.category === 'Síla'));
  window.SG.state.category = 'All';
  window.SG.state.search = 'kreatin';
  assert.ok(window.SG.getFilteredIngredients().some(item => /kreatin/i.test(item.name.cs)));
});

test('library shell exposes accessible controls and places the plan beside the primary library', () => {
  const html = read('index.html');
  assert.match(html, /id="library-section"/);
  assert.match(html, /id="library-title"/);
  assert.match(html, /id="catalog-results-count" aria-live="polite"/);
  assert.match(html, /id="search-clear"/);
  assert.doesNotMatch(html, /data-catalog-view="ingredients"/);
  assert.match(html, /id="catalog-index-heading"/);
  assert.match(html, /data-catalog-layout="grid"/);
  assert.match(html, /data-catalog-layout="list"/);
  assert.match(html, /id="category-filters"/);
  assert.match(html, /id="brand-filters"/);
  assert.match(html, /id="stack-sidebar" class="hidden lg:block lg:col-span-4 order-2/);
  const version = JSON.parse(read('package.json')).version;
  assert.ok(html.includes('V' + version));
  assert.ok(read('js/app-core.js').includes("VERSION: '" + version + "'"));
  assert.ok(read('service-worker.js').includes("APP_VERSION = '" + version + "'"));
});

test('ingredient cards remain semantic and product provenance stays available in disclosures', () => {
  const render = read('js/features/catalogue.js') + read('js/shared/components.js');
  const products = read('js/features/products.js');
  assert.match(render, /<article class="sg-ingredient-card/);
  assert.match(render, /sg-ingredient-card__main/);
  assert.match(render, /aria-pressed=/);
  assert.match(render, /function getLibraryCategories/);
  assert.match(render, /function renderCategoryFilters/);
  assert.match(render, /container\.dataset\.categorySignature/);
  assert.match(products, /<details class="sg-product-details">/);
  assert.match(products, /product\.sources/);
  assert.match(products, /regulatoryNote/);
  assert.match(products, /categoryFilter !== 'All'/);
});

test('new visual layer covers dark mode, list mode, mobile and reduced motion', () => {
  const css = read('styles/catalogue.css');
  assert.match(css, /html\.dark/);
  assert.match(css, /data-catalog-layout="list"/);
  assert.match(css, /@media \(max-width:767px\)/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /sg-library-hero/);
  assert.match(css, /sg-product-card/);
});

test('installation is a settings-only action with an accessible fallback', () => {
  const html = read('index.html');
  const header = html.slice(html.indexOf('<!-- HEADER -->'), html.indexOf('</header>'));
  assert.ok(!header.includes('id="install-app-btn"'));
  assert.equal((html.match(/id="install-app-btn"/g) || []).length, 1);
  assert.ok(html.indexOf('id="settings-dialog"') < html.indexOf('id="install-app-btn"'));
  assert.match(html, /<details id="settings-install-help"/);
  assert.match(html, /id="settings-install-status" role="status"/);
  assert.match(read('styles/routine.css'), /#install-app-btn\[hidden\]/);
});

test('current release number is confined to settings, and display controls use button selectors', () => {
    const html = read('index.html');
    const version = JSON.parse(read('package.json')).version;
    assert.equal((html.match(new RegExp('V' + version.replaceAll('.', '\\.'), 'g')) || []).length, 2); // settings and source comment
    assert.ok(!html.slice(html.indexOf('<!-- HEADER -->'),html.indexOf('</header>')).includes('V'+version));
    assert.match(read('js/features/settings.js'), /closest\('button\[data-ui-density\]'\)/);
    assert.match(read('js/features/settings.js'), /closest\('button\[data-font-scale\]'\)/);
});

test('product-first initial state keeps the legacy ingredient plan and ignores old catalogue view preference', () => {
  const window = { localStorage: makeStorage({supplementGuideStateV43: JSON.stringify({catalogView:'ingredients', stack:[1]})}), supplements:[{id:1}], matchMedia:()=>({matches:false}) };
  const ctx=vm.createContext({window,console,URL,URLSearchParams,Object,Array,Set,Number,JSON});
  vm.runInContext(read('js/app-core.js'),ctx);
  window.SG.hydrateState();
  window.SG.sanitizeState();
  assert.equal(window.SG.state.catalogView,'products');
  assert.equal(window.SG.state.stack.length,1);
  assert.equal(window.SG.state.stack[0],1);
  assert.equal(Object.hasOwn(JSON.parse(window.localStorage.getItem('supplementGuideStateV43')),'catalogView'),false);
});

test('advanced product filters intersect real type, brand, source-conflict state, selected plan and Z–A ordering', () => {
  const window={};
  const ctx=vm.createContext({window,console,URL});
  vm.runInContext(read('brands.js'),ctx);
  vm.runInContext(read('products.js'),ctx);
  window.SG={state:{lang:'en',search:'',category:'All',brandFilter:'all',sort:'recommended',productStack:[],productFilters:{}},helpers:{normalizeText:v=>String(v||'').toLowerCase()}};
  vm.runInContext(read('js/features/products.js'),ctx);
  const {state,products}=window.SG;
  const all=products.getFilteredProducts();
  assert.equal(all.length,60);
  state.productFilters={type:'food'};
  assert.ok(products.getFilteredProducts().length>0);
  assert.ok(products.getFilteredProducts().every(item=>item.productType==='food'));
  state.productFilters={source:'conflict'};
  assert.equal(products.getFilteredProducts().length,7);
  state.brandFilter='gymbeam';
  assert.ok(products.getFilteredProducts().every(item=>item.brandId==='gymbeam'));
  state.brandFilter='all';
  state.productStack=[{productId:all[0].id,servings:1}];
  state.productFilters={plan:'selected'};
  assert.equal(products.getFilteredProducts().length,1);
  assert.equal(products.getFilteredProducts()[0].id,all[0].id);
  state.productFilters={plan:'unselected'};
  assert.equal(products.getFilteredProducts().length,59);
  state.sort='za';
  const names=products.getFilteredProducts().map(item=>item.name.en);
  assert.ok(names.every((value,i)=>!i||names[i-1].localeCompare(value,'en')>=0));
});
