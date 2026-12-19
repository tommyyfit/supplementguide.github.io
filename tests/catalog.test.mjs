import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function load(path) {
  const context = vm.createContext({ window: {}, URL, console });
  vm.runInContext(readFileSync(new URL('../' + path, import.meta.url), 'utf8'), context, { filename: path });
  return context;
}
const legacy = vm.runInContext('supplements', load('supplements.js'));
const brands = load('brands.js').window.supplementBrands;
const products = load('products.js').window.supplementProducts;

test('legacy ingredient records retain an explicit review status', () => {
  assert.ok(legacy.length > 0);
  assert.ok(legacy.every((item) => item.reviewStatus === 'needs_review' || item.reviewStatus === 'reviewed'));
});
test('brand identifiers and official domains are unique and explicit', () => {
  assert.equal(new Set(brands.map((brand) => brand.id)).size, brands.length);
  assert.ok(brands.every((brand) => brand.officialDomain && brand.trademarkNotice));
});
test('every product has an explicit brand, variant verification and field-level provenance', () => {
  const ids = new Set(legacy.map((item) => Number(item.id)));
  for (const product of products) {
    assert.ok(brands.some((brand) => brand.id === product.brandId));
    assert.ok(product.productUrl.startsWith('https://'));
    assert.ok(['exact_variant_url', 'page_selected_variant', 'family_page_only', 'ambiguous_variant', 'source_unavailable'].includes(product.variantVerificationStatus));
    assert.ok(product.sources.length > 0);
    assert.equal(product.regulatoryReviewStatus, 'not_independently_assessed');
    assert.equal(product.imagePolicy.status, 'not_used');
    assert.ok(product.ingredientRefs.every((id) => ids.has(Number(id))));
    assert.ok(product.manufacturerServing.sourceId && product.manufacturerServing.sourceField);
    for (const fact of product.facts) {
      const source = product.sources.find((item) => item.id === fact.sourceId);
      assert.ok(source && source.supports.includes(fact.sourceField));
    }
    assert.ok(product.facts.every((fact) => fact.amount > 0 && fact.unit && fact.basis));
    for (const contribution of product.contributions || []) {
      assert.ok(ids.has(Number(contribution.ingredientRef)));
      assert.ok(product.sources.some((source) => source.id === contribution.sourceId));
      assert.equal(contribution.basis, 'per_manufacturer_serving');
    }
    if (product.verification.status === 'source_conflict') assert.equal((product.contributions || []).length, 0);
  }
});
test('product classifications and nutrition contributions remain distinct', () => {
  assert.ok(products.some((item) => item.productType === 'food_supplement'));
  assert.ok(products.some((item) => item.productType === 'unknown'));
  assert.ok(products.every((item) => ['food', 'food_supplement', 'unknown'].includes(item.productType)));
  const nutrition = products.flatMap((item) => item.contributions || []).filter((item) => item.contributionType === 'nutrition');
  assert.ok(nutrition.length > 0);
  assert.ok(products.flatMap((item) => item.contributions || []).filter((item) => item.contributionType === 'supplement_active').every((item) => item.amountKind !== 'protein_nutrient_amount'));
});

test('legacy confidence and text-only relations remain unverified metadata', () => {
  assert.ok(legacy.every((item) => item.reviewStatus === 'needs_review'));
  for (const item of legacy) {
    assert.equal(Object.prototype.hasOwnProperty.call(item, 'confidence'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(item, 'synergy'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(item, 'conflict'), false);
    if (item.legacyConfidenceUncalibrated != null) assert.ok(['high', 'medium', 'low'].includes(item.legacyConfidenceUncalibrated));
  }
});

test('Vilgain whey classification conflict stays separate from its nutrition fact', () => {
  const product = products.find((item) => item.id === 'vilgain-whey-unflavoured-1kg');
  assert.equal(product.productType, 'unknown');
  assert.equal(product.classificationStatus, 'conflicting_manufacturer_fields');
  assert.equal(product.verification.status, 'manufacturer_page_checked');
  assert.ok(product.contributions.every((item) => item.contributionType === 'nutrition'));
});


test('V4.4.0 product catalogue contains exactly 30 GymBeam and 30 Vilgain products', () => {
  assert.equal(products.length, 60);
  assert.equal(new Set(products.map((item) => item.id)).size, 60);
  assert.equal(products.filter((item) => item.brandId === 'gymbeam').length, 30);
  assert.equal(products.filter((item) => item.brandId === 'vilgain').length, 30);
});

test('product pages, serving values, facts and contributions have official field-level provenance', () => {
  for (const product of products) {
    const brand = brands.find((item) => item.id === product.brandId);
    const host = new URL(product.productUrl).hostname;
    assert.ok(host === brand.officialDomain || host.endsWith('.' + brand.officialDomain));
    const servingSource = product.sources.find((source) => source.id === product.manufacturerServing.sourceId);
    assert.ok(servingSource && servingSource.supports.includes(product.manufacturerServing.sourceField));
    for (const fact of product.facts) {
      const source = product.sources.find((item) => item.id === fact.sourceId);
      assert.ok(source && source.supports.includes(fact.sourceField));
    }
    for (const contribution of product.contributions || []) {
      const source = product.sources.find((item) => item.id === contribution.sourceId);
      assert.ok(source && source.supports.includes(contribution.sourceField));
      assert.equal(contribution.verificationStatus, 'manufacturer_page_checked');
    }
    for (const source of product.sources) {
      const sourceHost = new URL(source.url).hostname;
      assert.ok(sourceHost === brand.officialDomain || sourceHost.endsWith('.' + brand.officialDomain));
    }
  }
});
