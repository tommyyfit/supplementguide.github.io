import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const repoRoot = process.cwd();

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === '.git' || entry.name === 'node_modules') return [];
    const filePath = join(directory, entry.name);
    return entry.isDirectory() ? walk(filePath) : [filePath];
  });
}

function loadScript(filePath) {
  const context = vm.createContext({ window: {}, URL, console });
  vm.runInContext(readFileSync(join(repoRoot, filePath), 'utf8'), context, { filename: filePath });
  return context;
}

function validateSchema(value, node, rootSchema, path) {
  const currentPath = path || 'catalog';
  const refKey = String.fromCharCode(36) + 'ref';
  if (node[refKey]) {
    const target = node[refKey].slice(2).split('/').map((part) => part.replace(/~1/g, '/').replace(/~0/g, '~')).reduce((current, key) => current[key], rootSchema);
    return validateSchema(value, target, rootSchema, currentPath);
  }
  if (node.oneOf) {
    const matches = node.oneOf.filter((candidate) => validateSchema(value, candidate, rootSchema, currentPath).length === 0).length;
    return matches === 1 ? [] : [currentPath + ' must match exactly one oneOf branch'];
  }
  const errors = [];
  if (Object.prototype.hasOwnProperty.call(node, 'const') && value !== node.const) errors.push(currentPath + ' must equal its const value');
  if (node.enum && !node.enum.includes(value)) errors.push(currentPath + ' is not in the allowed enum');
  if (node.type) {
    const types = Array.isArray(node.type) ? node.type : [node.type];
    const valid = types.some((type) => {
      if (type === 'null') return value === null;
      if (type === 'array') return Array.isArray(value);
      if (type === 'object') return value !== null && typeof value === 'object' && !Array.isArray(value);
      if (type === 'integer') return Number.isInteger(value);
      if (type === 'number') return typeof value === 'number' && Number.isFinite(value);
      return typeof value === type;
    });
    if (!valid) return [currentPath + ' has the wrong type'];
  }
  if (node.required && value && typeof value === 'object' && !Array.isArray(value)) {
    for (const key of node.required) if (!Object.prototype.hasOwnProperty.call(value, key)) errors.push(currentPath + '.' + key + ' is required');
  }
  if (node.properties && value && typeof value === 'object' && !Array.isArray(value)) {
    for (const [key, child] of Object.entries(node.properties)) {
      if (Object.prototype.hasOwnProperty.call(value, key)) errors.push(...validateSchema(value[key], child, rootSchema, currentPath + '.' + key));
    }
  }
  if (node.additionalProperties === false && value && typeof value === 'object' && !Array.isArray(value)) {
    for (const key of Object.keys(value)) if (!node.properties || !Object.prototype.hasOwnProperty.call(node.properties, key)) errors.push(currentPath + '.' + key + ' is not allowed');
  }
  if (node.items && Array.isArray(value)) value.forEach((item, index) => errors.push(...validateSchema(item, node.items, rootSchema, currentPath + '[' + index + ']')));
  if (node.minItems && Array.isArray(value) && value.length < node.minItems) errors.push(currentPath + ' has too few items');
  if (node.uniqueItems && Array.isArray(value) && new Set(value.map((item) => JSON.stringify(item))).size !== value.length) errors.push(currentPath + ' contains duplicate items');
  if (node.minLength && typeof value === 'string' && value.length < node.minLength) errors.push(currentPath + ' is too short');
  if (node.pattern && typeof value === 'string' && !new RegExp(node.pattern).test(value)) errors.push(currentPath + ' does not match pattern');
  if (node.minimum != null && typeof value === 'number' && value < node.minimum) errors.push(currentPath + ' is below minimum');
  if (node.exclusiveMinimum != null && typeof value === 'number' && value <= node.exclusiveMinimum) errors.push(currentPath + ' is not above exclusive minimum');
  if (node.format === 'uri' && typeof value === 'string') {
    try { new URL(value); } catch { errors.push(currentPath + ' is not an absolute URI'); }
  }
  if (node.format === 'date' && typeof value === 'string' && !/^\d{4}-\d{2}-\d{2}$/.test(value)) errors.push(currentPath + ' is not an ISO date');
  return errors;
}

const allFiles = walk(repoRoot);
const jsFiles = allFiles.filter((filePath) => ['.js', '.mjs'].includes(extname(filePath)));
for (const filePath of jsFiles) {
  const result = spawnSync(process.execPath, ['--check', filePath], { cwd: repoRoot, encoding: 'utf8' });
  assert.equal(result.status, 0, 'Syntax ' + filePath + ': ' + result.stderr);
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
  const sourceById = new Map();
  for (const source of product.sources) {
    assert.ok(source.id && !sourceIds.has(source.id), 'Duplicate source ID in ' + product.id);
    sourceIds.add(source.id);
    sourceById.set(source.id, source);
    assert.equal(new URL(source.url).protocol, 'https:');
    assert.ok(sourceTypes.has(source.type), 'Unknown source type in ' + product.id);
    assert.ok(source.publisher && source.accessedAt && Array.isArray(source.supports));
  }
  function assertSourceField(sourceId, sourceField, context) {
    const source = sourceById.get(sourceId);
    assert.ok(source, 'Missing source provenance for ' + context + ' in ' + product.id);
    assert.ok(typeof sourceField === 'string' && sourceField.length > 0, 'Missing source field for ' + context + ' in ' + product.id);
    assert.ok(source.supports.includes(sourceField), 'Source does not support ' + sourceField + ' for ' + context + ' in ' + product.id);
  }
  assertSourceField(product.manufacturerServing.sourceId, product.manufacturerServing.sourceField, 'manufacturer serving');
  assert.ok(product.ingredientRefs.every((id) => ingredientIds.has(Number(id))));
  assert.ok(product.facts.every((fact) => Number.isFinite(Number(fact.amount)) && Number(fact.amount) > 0 && fact.unit && fact.basis));
  for (const fact of product.facts) assertSourceField(fact.sourceId, fact.sourceField, 'fact ' + (fact.label && (fact.label.cs || fact.label.en) || fact.unit));
  assert.equal(product.regulatoryReviewStatus, 'not_independently_assessed');
  assert.equal(product.imagePolicy.status, 'not_used');
  const contributions = product.contributions || [];
  if (product.verification.status === 'source_conflict') assert.equal(contributions.length, 0, 'Conflicted products must not auto-contribute: ' + product.id);
  for (const contribution of contributions) {
    assert.ok(ingredientIds.has(Number(contribution.ingredientRef)), 'Unknown ingredient ref in ' + product.id);
    assert.ok(sourceIds.has(contribution.sourceId), 'Missing source provenance in ' + product.id);
    assertSourceField(contribution.sourceId, contribution.sourceField, 'contribution ' + contribution.componentKey);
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

const schema = JSON.parse(readFileSync(join(repoRoot, 'schemas/catalog-v2.schema.json'), 'utf8'));
assert.equal(schema.properties.schemaVersion.const, '2.0.0');
const schemaDefsKey = String.fromCharCode(36) + 'defs';
assert.ok(schema[schemaDefsKey] && schema[schemaDefsKey].product && schema[schemaDefsKey].contribution);
const catalogDocument = {
  schemaVersion: '2.0.0',
  metadata: {
    jurisdiction: ['CZ'],
    independentProject: true,
    nonAffiliationNotice: {
      cs: 'Nezávislý projekt; značky jsou uvedeny pouze pro identifikaci výrobků.',
      en: 'Independent project; brands are named only to identify products.'
    }
  },
  brands,
  products
};
const schemaErrors = validateSchema(catalogDocument, schema, schema);
assert.deepEqual(schemaErrors, [], 'Product catalogue fails JSON Schema validation: ' + schemaErrors.join('; '));

const html = readFileSync(join(repoRoot, 'index.html'), 'utf8');
for (const match of html.matchAll(/<script[^>]+src=["']([^"']+)["']/g)) {
  if (!/^https?:/.test(match[1])) assert.ok(existsSync(join(repoRoot, match[1])), 'Missing local script ' + match[1]);
}
const loader = readFileSync(join(repoRoot, 'script.js'), 'utf8');
assert.match(loader, /import\('\.\/js\/app-entry\.js'\)/);
const shell = readFileSync(join(repoRoot, 'service-worker.js'), 'utf8');
for (const path of jsFiles.filter(path => path.includes('/js/'))) {
  assert.ok(shell.includes("'" + path.replace(repoRoot, '.') + "'"), 'Module missing from offline cache: ' + path);
}
for (const [tag, path] of html.matchAll(/<link[^>]*href="([^"]+)"/g)) {
  // A canonical link identifies this document; it is not an offline dependency.
  if (/\brel="canonical"/.test(tag)) {
    assert.equal(path, 'https://tommyyfit.github.io/supplementguide.github.io/');
    continue;
  }
  assert.ok(existsSync(join(repoRoot, path)) && shell.includes("'./" + path + "'"), 'Missing local asset: ' + path);
}

console.log('Checks passed: ' + legacy.length + ' ingredient records, ' + products.length + ' product records, ' + rules.rules.length + ' Czech screening rules, ' + jsFiles.length + ' JS files.');
