import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
function loadHelpers() {
  const window = { SG: { state: { lang: 'cs', stack: [] } } };
  const context = vm.createContext({ window, URL, URLSearchParams, console });
  vm.runInContext(readFileSync(new URL('../js/shared/helpers.js', import.meta.url), 'utf8'), context);
  return window.SG.helpers;
}
test('unknown or vague timing defaults to anytime, not morning', () => {
  const helpers = loadHelpers();
  assert.equal(helpers.inferTimingSlot({ timing: { cs: '' } }), 'anytime');
  assert.equal(helpers.inferTimingSlot({ timing: { cs: 'Podle potřeby' } }), 'anytime');
  assert.equal(helpers.inferTimingSlot({ timing: { cs: 'Ráno' } }), 'morning');
  assert.equal(helpers.inferTimingSlot({ timing: { cs: 'Před tréninkem' } }), 'pre');
});
test('legacy text labels never create a reviewed synergy', () => {
  const helpers = loadHelpers();
  const a = { id: 1, name: { cs: 'Kreatin' }, legacyUnverifiedPairingLabels: ['Beta-alanin'], synergy: ['Beta-alanin'] };
  const b = { id: 2, name: { cs: 'Beta-alanin' } };
  assert.equal(helpers.hasSynergy(a, b), false);
  assert.equal(helpers.countSynergies([a, b]), 0);
});
test('only explicit reviewed, sourced relations count as pairings or interactions', () => {
  const helpers = loadHelpers();
  const a = { id: 1, pairings: [{ status: 'pending', targetItemIds: [2], sourceIds: ['study-1'] }] };
  const b = { id: 2 };
  assert.equal(helpers.hasSynergy(a, b), false);
  a.pairings = [{ status: 'reviewed', reviewedAt: '2026-12-19', reviewerRole: 'qualified reviewer', targetItemIds: [2], sourceIds: ['study-1'] }];
  assert.equal(helpers.hasSynergy(a, b), true);
  assert.equal(helpers.countSynergies([a, b]), 1);
  a.interactions = [{ status: 'reviewed', reviewedAt: '2026-12-19', reviewerRole: 'qualified reviewer', targetItemIds: [2], sourceIds: ['study-2'] }];
  assert.equal(helpers.hasConflict(a, b), true);
});
test('shared ingredient overlap requires a canonical ingredient reference, not matching names', () => {
  const helpers = loadHelpers();
  const a = { id: 1, name: { cs: 'Hořčík bisglycinát' } };
  const b = { id: 2, name: { cs: 'Hořčík malát' } };
  assert.equal(helpers.hasSharedIngredientReference(a, b), false);
  a.ingredientRefs = [24];
  b.ingredientRefs = [24];
  assert.equal(helpers.hasSharedIngredientReference(a, b), true);
  assert.equal(helpers.countSharedIngredientReferences([a, b]), 1);
});
