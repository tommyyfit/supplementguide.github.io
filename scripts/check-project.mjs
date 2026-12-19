import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const root = process.cwd();
function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === '.git' || entry.name === 'node_modules') return [];
    const path = join(directory, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}
function loadScript(path) {
  const context = vm.createContext({ window: {}, URL, console });
  vm.runInContext(readFileSync(join(root, path), 'utf8'), context, { filename: path });
  return context;
}

const allFiles = walk(root);
const jsFiles = allFiles.filter((path) => ['.js', '.mjs'].includes(extname(path)));
for (const path of jsFiles) {
  const result = spawnSync(process.execPath, ['--check', path], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, 'Syntax ' + path + ': ' + result.stderr);
}

const legacyContext = loadScript('supplements.js');
const legacy = vm.runInContext('supplements', legacyContext);
const brands = loadScript('brands.js').window.supplementBrands;
const products = loadScript('products.js').window.supplementProducts;
const rules = loadScript('regulatory-rules.js').window.supplementRegulatoryRules;
const brandMap = new Map(brands.map((brand) => [brand.id, brand]));
const ingredientIds = new Set(legacy.map((item) => Number(item.id)));
const variantStates = new Set(['exact_variant_url', 'page_selected_variant', 'family_page_only', 'ambiguous_variant', 'source_unavailable']);
const productStates = new Set(['manufacturer_page_checked', 'label_checked', 'independently_verified', 'source_conflict', 'pending', 'not_verified']);
const sourceTypes = new Set(['manufacturer_product_page', 'manufacturer_label', 'manufacturer_product_discussion', 'research_publication', 'regulatory_primary_source', 'other']);

assert.ok(legacy.length > 0);
assert.ok(legacy.every((item) => item.reviewStatus === 'needs_review' || item.reviewStatus === 'reviewed'));
assert.ok(legacy.every((item) => !Object.prototype.hasOwnProperty.call(item, 'confidence')));
assert.ok(legacy.every((item) => !Object.prototype.hasOwnProperty.call(item, 'synergy') && !Object.prototype.hasOwnProperty.call(item, 'conflict')));
for (const item of legacy) {
  if (item.reviewStatus === 'reviewed') {
    assert.ok(item.reviewedAt && item.reviewerRole && Array.isArray(item.evidenceSources) && item.evidenceSources.length > 0, 'Reviewed ingredient lacks evidence metadata: ' + item.id);
  }
  for (const field of ['pairings', 'interactions']) {
    for (const relation of item[field] || []) {
      if (relation.status === 'reviewed') {
        assert.ok(relation.reviewedAt && relation.reviewerRole && Array.isArray(relation.targetItemIds) && relation.targetItemIds.length && Array.isArray(relation.sourceIds) && relation.sourceIds.length, 'Reviewed relation lacks provenance: ' + item.id);
      }
    }
  }
}
assert.equal(new Set(brands.map((brand) => brand.id)).size, brands.length);

for (const brand of brands) {
  assert.ok(brand.name && brand.officialDomain);
  assert.equal(new URL(brand.officialSite).protocol, 'https:');
  assert.equal(new URL(brand.catalogUrl).protocol, 'https:');
  assert.ok(brand.trademarkNotice && brand.trademarkNotice.cs && brand.trademarkNotice.en);
}
for (const product of products) {
  const brand = brandMap.get(product.brandId);
  assert.ok(brand, 'Unknown brand for ' + product.id);
  assert.ok(variantStates.has(product.variantVerificationStatus), 'Missing variant status for ' + product.id);
  assert.ok(productStates.has(product.verification.status), 'Unknown verification status for ' + product.id);
  assert.ok(['food', 'food_supplement', 'unknown'].includes(product.productType));
  assert.ok(['manufacturer_label', 'conflicting_manufacturer_fields', 'independently_reviewed', 'not_assessed'].includes(product.classificationStatus));
  const productUrl = new URL(product.productUrl);
  assert.equal(productUrl.protocol, 'https:');
  assert.ok(productUrl.hostname === brand.officialDomain || productUrl.hostname.endsWith('.' + brand.officialDomain));
  assert.ok(Array.isArray(product.sources) && product.sources.length > 0);
  const sourceIds = new Set();
  for (const source of product.sources) {
    assert.ok(source.id && !sourceIds.has(source.id), 'Duplicate source ID in ' + product.id);
    sourceIds.add(source.id);
    assert.equal(new URL(source.url).protocol, 'https:');
    assert.ok(sourceTypes.has(source.type), 'Unknown source type in ' + product.id);
    assert.ok(source.publisher && source.accessedAt && Array.isArray(source.supports));
  }
  assert.ok(product.ingredientRefs.every((id) => ingredientIds.has(Number(id))));
  assert.ok(product.facts.every((fact) => Number.isFinite(Number(fact.amount)) && Number(fact.amount) > 0 && fact.unit && fact.basis));
  assert.equal(product.regulatoryReviewStatus, 'not_independently_assessed');
  assert.equal(product.imagePolicy.status, 'not_used');
  const contributions = product.contributions || [];
  if (product.verification.status === 'source_conflict') assert.equal(contributions.length, 0, 'Conflicted products must not auto-contribute: ' + product.id);
  for (const contribution of contributions) {
    assert.ok(ingredientIds.has(Number(contribution.ingredientRef)), 'Unknown ingredient ref in ' + product.id);
    assert.ok(sourceIds.has(contribution.sourceId), 'Missing source provenance in ' + product.id);
    assert.ok(Number.isFinite(Number(contribution.amount)) && Number(contribution.amount) > 0);
    assert.ok(contribution.unit && contribution.amountKind && contribution.contributionType);
    assert.equal(contribution.basis, 'per_manufacturer_serving');
    assert.ok(['manufacturer_page_checked', 'label_checked', 'independently_verified'].includes(contribution.verificationStatus));
  }
}
assert.equal(rules.jurisdiction, 'CZ');
assert.equal(rules.validFrom, '2025-07-01');
assert.equal(rules.rules.length, 20);
assert.ok(rules.rules.every((rule) => rule.maxAmount > 0 && rule.unit && rule.amountBasis));
assert.ok(rules.sourceUrls.some((url) => new URL(url).hostname === 'e-sbirka.gov.cz'));
assert.ok(rules.sourceUrls.some((url) => new URL(url).hostname === 'mze.gov.cz'));

const schema = JSON.parse(readFileSync(join(root, 'schemas/catalog-v2.schema.json'), 'utf8'));
assert.equal(schema.properties.schemaVersion.const, '2.0.0');
assert.ok(schema.$defs && schema.$defs.product && schema.$defs.contribution);

const html = readFileSync(join(root, 'index.html'), 'utf8');
for (const match of html.matchAll(/<script[^>]+src=["']([^"']+)["']/g)) {
  if (!/^https?:/.test(match[1])) assert.ok(existsSync(join(root, match[1])), 'Missing local script ' + match[1]);
}
const loader = readFileSync(join(root, 'script.js'), 'utf8');
const moduleBlock = loader.match(/const modules = \[([\s\S]*?)\];/);
assert.ok(moduleBlock, 'Missing dynamic module manifest in script.js');
for (const match of moduleBlock[1].matchAll(/["'](js\/[^"']+\.js)["']/g)) {
  assert.ok(existsSync(join(root, match[1])), 'Missing dynamically loaded module ' + match[1]);
}
console.log('Checks passed: ' + legacy.length + ' ingredient records, ' + products.length + ' product records, ' + rules.rules.length + ' Czech screening rules, ' + jsFiles.length + ' JS files.');
