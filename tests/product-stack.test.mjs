import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function makeContext() {
  const window = {};
  const context = vm.createContext({ window, URL, console });
  vm.runInContext(readFileSync(new URL('../supplements.js', import.meta.url), 'utf8'), context);
  window.supplements = vm.runInContext('supplements', context);
  vm.runInContext(readFileSync(new URL('../brands.js', import.meta.url), 'utf8'), context);
  vm.runInContext(readFileSync(new URL('../products.js', import.meta.url), 'utf8'), context);
  window.SG = {
    state: { productStack: [], stack: [], lang: 'cs' },
    helpers: {
      safeExternalUrl(value) {
        try { const url = new URL(value); return url.protocol === 'https:' ? url.toString() : null; }
        catch { return null; }
      },
      showToast() {}
    },
    syncUI() {}
  };
  vm.runInContext(readFileSync(new URL('../js/app-products.js', import.meta.url), 'utf8'), context);
  return { window, api: window.SG.products };
}

test('product selections reject unknown IDs and duplicates and normalize serving steps', () => {
  const { api } = makeContext();
  const actual = JSON.parse(JSON.stringify(api.normalizeProductStack([
    { productId: 'gb-omega3-240', servings: 1.26 },
    { productId: 'gb-omega3-240', servings: 2 },
    { productId: 'not-a-real-product', servings: 1 },
    { productId: 'vilgain-magnesium-90', servings: -1 }
  ])));
  assert.deepEqual(actual, [{ productId: 'gb-omega3-240', servings: 1.25 }]);
  const migrated = JSON.parse(JSON.stringify(api.normalizeProductStack([{ productId: 'gb-omega3-60', servings: 1 }])));
  assert.deepEqual(migrated, [{ productId: 'gb-omega3-240', servings: 1 }]);
});
test('only source-backed, non-conflicted and precisely identified variants contribute to totals', () => {
  const { window, api } = makeContext();
  window.SG.state.productStack = [
    { productId: 'gb-omega3-240', servings: 2 },
    { productId: 'vilgain-magnesium-90', servings: 0.5 },
    { productId: 'vilgain-whey-unflavoured-1kg', servings: 1 },
    { productId: 'gb-magnesium-90', servings: 1 },
    { productId: 'vilgain-creatine-300', servings: 1 },
    { productId: 'gb-creatine-500g', servings: 1 },
    { productId: 'vilgain-d3k2-30ml', servings: 1 },
    { productId: 'gb-just-whey-choc-1kg', servings: 1 }
  ];
  const totals = JSON.parse(JSON.stringify(api.getContributionTotals()));
  const byComponent = new Map(totals.map((item) => [item.componentKey, item]));
  assert.equal(byComponent.get('epa').amount, 720);
  assert.equal(byComponent.get('dha').amount, 480);
  assert.equal(byComponent.get('elemental_magnesium').amount, 112.5);
  assert.equal(byComponent.get('protein').amount, 22);
  assert.equal(byComponent.get('protein').contributionType, 'nutrition');
  assert.equal(byComponent.get('epa').contributionType, 'supplement_active');
  assert.equal(byComponent.get('creatine_monohydrate').amount, 5);
  assert.equal(totals.some((item) => item.productIds.includes('gb-magnesium-90')), false);
});
test('conflicts and ingredient/product overlap are surfaced instead of silently combined', () => {
  const { window, api } = makeContext();
  window.SG.state.productStack = [
    { productId: 'gb-magnesium-90', servings: 1 },
    { productId: 'vilgain-magnesium-90', servings: 1 }
  ];
  window.SG.state.stack = [24];
  const warnings = api.buildWarnings('cs');
  assert.ok(warnings.some((warning) => warning.includes('rozpor')));
  assert.ok(warnings.some((warning) => warning.includes('současně')));
});


test('product stack accepts the full 60-product catalogue', () => {
  const { window, api } = makeContext();
  for (const product of window.supplementProducts) api.addToStack(product.id);
  assert.equal(window.SG.state.productStack.length, 60);
  assert.equal(new Set(window.SG.state.productStack.map((entry) => entry.productId)).size, 60);
});
