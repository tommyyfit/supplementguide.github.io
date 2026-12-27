import * as icons from '../js/shared/icons.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

function makeElement() {
  const classes = new Set();
  return {
    innerHTML: '', textContent: '', attributes: {}, style: {}, listeners: {},
    hidden: false,
    classList: {
      add(value) { classes.add(value); },
      remove(value) { classes.delete(value); },
      contains(value) { return classes.has(value); }
    },
    setAttribute(name, value) { this.attributes[name] = String(value); },
    getAttribute(name) { return this.attributes[name] ?? null; },
    addEventListener(name, callback) { this.listeners[name] = callback; }
  };
}

function makeHarness() {
  const ingredients = [
    { id: 1, name: { cs: 'Kreatin', en: 'Creatine' }, category: 'Síla', icon: '⚡', timing: { cs: 'Ráno', en: 'Morning' }, reviewStatus: 'needs_review', dosage: '5 g' },
    { id: 2, name: { cs: 'Hořčík', en: 'Magnesium' }, category: 'Zdraví', icon: '◈', timing: { cs: 'Před tréninkem', en: 'Pre-workout' }, reviewStatus: 'reviewed', dosage: '200 mg' }
  ];
  const product = {
    id: 'test-product', brandId: 'gymbeam', name: { cs: 'Omega 3', en: 'Omega 3' },
    variant: { cs: '120 kapslí', en: '120 capsules' }, category: 'Zdraví',
    manufacturerServing: { text: { cs: '2 kapsle', en: '2 capsules' } }
  };
  const elements = new Map();
  ['routine-panel', 'routine-groups', 'routine-progress-label', 'routine-progress-percent', 'routine-progress-bar', 'routine-reset-today', 'routine-print', 'routine-title', 'routine-note', 'routine-week-grid', 'routine-week-summary', 'routine-week-title', 'routine-print-date'].forEach(id => elements.set(id, makeElement()));
  const progressTrack = makeElement();
  const window = {
    supplements: ingredients,
    supplementProducts: [product],
    supplementBrands: [{ id: 'gymbeam', name: 'GymBeam' }],
    uiTranslations: {
      cs: {
        routineTitle: 'Denní rutina', routineProgressOne: 'Splněno {done} z {total} položky', routineProgressMany: 'Splněno {done} z {total} položek', routineProgressLabel: 'Průběh dnešní rutiny',
        routineWeekAria: 'Přehled rutiny za posledních sedm dní', routineAuto: 'Dle katalogu', routineUnassigned: 'Neurčeno',
        routineTimeFor: 'Čas pro', routineCurrentTime: 'Aktuální zařazení', routineMark: 'Označit jako splněné', routineUnmark: 'Odebrat označení',
        routineReset: 'Reset dneška', routinePrint: 'Tisk / PDF', routineWeekTitle: 'Posledních 7 dní',
        routineWeekSummaryOne: 'Průměr {percent}% v 1 zaznamenaném dni', routineWeekSummaryMany: 'Průměr {percent}% ve {days} zaznamenaných dnech', routineWeekEmpty: 'Historie se začne tvořit.', routineNoRecord: 'Bez záznamu',
        routineDisclaimer: 'Pouze osobní evidence.', morning: 'Ráno', preWorkout: 'Před tréninkem', intraWorkout: 'Během tréninku', postWorkout: 'Po tréninku', evening: 'Večer', anytime: 'Kdykoliv'
      },
      en: {
        routineTitle: 'Daily routine', routineProgressOne: '{done} of {total} item completed', routineProgressMany: '{done} of {total} items completed', routineProgressLabel: 'Today’s routine progress',
        routineWeekAria: 'Recorded routine over the last seven days', routineAuto: 'Catalogue default', routineUnassigned: 'Unassigned',
        routineTimeFor: 'Time for', routineCurrentTime: 'Current slot', routineMark: 'Mark as complete', routineUnmark: 'Remove completion',
        routineReset: 'Reset today', routinePrint: 'Print / PDF', routineWeekTitle: 'Last 7 days',
        routineWeekSummaryOne: 'Average {percent}% across 1 recorded day', routineWeekSummaryMany: 'Average {percent}% across {days} recorded days', routineWeekEmpty: 'History will build.', routineNoRecord: 'No record',
        routineDisclaimer: 'Personal record only.', morning: 'Morning', preWorkout: 'Pre-workout', intraWorkout: 'Intra-workout', postWorkout: 'Post-workout', evening: 'Evening', anytime: 'Anytime'
      }
    },
    print() {}
  };
  const SG = window.SG = {
    state: {
      lang: 'cs', stack: [1, 2], productStack: [{ productId: 'test-product', servings: 1.5 }],
      routine: { version: 1, entries: Object.create(null), logs: Object.create(null) }
    },
    helpers: {
      getStackItems() { return thisItems(); },
      inferTimingSlot(item) {
        const timing = item.timing?.cs || '';
        if (/před tréninkem/i.test(timing)) return 'pre';
        if (/ráno/i.test(timing)) return 'morning';
        return 'anytime';
      },
      getDosage(item) { return item.dosage || ''; },
      esc(value) { return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); },
      showToast() {}
    },
    products: {
      getSelectedProducts() { return this.stateProductStack(); },
      stateProductStack() { return SG.state.productStack.map(entry => ({ product, servings: entry.servings })); }
    },
    saveCalls: 0,
    saveState() { this.saveCalls += 1; },
    dialogs: { async showConfirm() { return true; } }
  };
  function thisItems() { return SG.state.stack.map(id => ingredients.find(item => item.id === id)).filter(Boolean); }
  const document = {
    getElementById(id) { return elements.get(id) || null; },
    querySelector(selector) { return selector === '#routine-panel .sg-routine-progress' ? progressTrack : null; }
  };
  const context = vm.createContext({ window, document, console, Date, Intl, JSON, Set, Map, Number, Object, Array, Math, String });
  SG.ui = icons;
  const mockHelpers = SG.helpers;
  vm.runInContext(read('js/shared/helpers.js'), context);
  SG.helpers = Object.assign(SG.helpers, mockHelpers);
  vm.runInContext(read('js/features/routine.js'), context);
  return { window, SG, document, elements, progressTrack, product };
}

test('routine state normalization rejects unknown IDs, invalid slots and malformed dates', () => {
  const { SG } = makeHarness();
  const normalized = SG.routine.normalizeState({
    entries: {
      'i:1': { slot: 'evening' },
      'i:2': { slot: 'not-a-slot' },
      'p:test-product': { slot: 'morning' },
      'i:999': { slot: 'morning' },
      '__proto__': { slot: 'evening' }
    },
    logs: {
      '2026-12-19': { planned: ['i:1', 'p:test-product', 'i:999'], completed: ['i:1', 'i:999'] },
      '2026-13-40': { planned: ['i:1'], completed: ['i:1'] },
      'bad-date': { planned: ['i:1'], completed: ['i:1'] }
    }
  });
  const plain = JSON.parse(JSON.stringify(normalized));
  assert.deepEqual(plain.entries, { 'i:1': { slot: 'evening' }, 'p:test-product': { slot: 'morning' } });
  assert.deepEqual(plain.logs['2026-12-19'], { planned: ['i:1', 'p:test-product'], completed: ['i:1'] });
  assert.equal(Object.keys(plain.logs).length, 1);
});

test('only reviewed ingredient timing defaults are retained; unreviewed ingredients and products start unassigned', () => {
  const { SG } = makeHarness();
  const items = SG.routine.getPlanItems();
  assert.deepEqual(JSON.parse(JSON.stringify(items.map(item => [item.key, item.defaultSlot]))), [
    ['i:1', 'unassigned'], ['i:2', 'pre'], ['p:test-product', 'unassigned']
  ]);
  assert.equal(SG.routine.getEffectiveSlot(items[0]), 'unassigned');
  assert.equal(SG.routine.getEffectiveSlot(items[2]), 'unassigned');
  assert.equal(SG.routine.setSlot('p:test-product', 'evening'), true);
  assert.equal(SG.routine.getEffectiveSlot(items[2]), 'evening');
  assert.equal(SG.routine.setSlot('p:test-product', 'auto'), true);
  assert.equal(SG.routine.getEffectiveSlot(items[2]), 'unassigned');
});

test('daily completion creates a local-day snapshot and updates only the selected item', () => {
  const { SG } = makeHarness();
  const today = SG.routine.localDateKey(new Date());
  assert.equal(SG.routine.toggleCompleted('i:1', true), true);
  const log = SG.state.routine.logs[today];
  assert.deepEqual(Array.from(log.planned), ['i:1', 'i:2', 'p:test-product']);
  assert.deepEqual(Array.from(log.completed), ['i:1']);
  assert.equal(SG.routine.toggleCompleted('p:test-product', true), true);
  assert.deepEqual(Array.from(log.completed), ['i:1', 'p:test-product']);
  assert.equal(SG.routine.toggleCompleted('i:1', false), true);
  assert.deepEqual(Array.from(log.completed), ['p:test-product']);
  assert.ok(SG.saveCalls >= 3);
});

test('seven-day history distinguishes unrecorded days from recorded zero-progress days', () => {
  const { SG } = makeHarness();
  const twoDaysAgo = new Date();
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
  const key = SG.routine.localDateKey(twoDaysAgo);
  SG.state.routine.logs[key] = { planned: ['i:1', 'i:2'], completed: [] };
  const week = SG.routine.getWeekData();
  const past = week.find(day => day.key === key);
  const today = week.at(-1);
  assert.equal(past.planned, 2);
  assert.equal(past.completed, 0);
  assert.equal(past.percent, 0);
  assert.equal(today.planned, 0);
  assert.equal(today.percent, null);
});

test('render exposes progress, editable time slots and bilingual item labels', () => {
  const { SG, elements, progressTrack } = makeHarness();
  SG.routine.render();
  assert.equal(elements.get('routine-progress-label').textContent, 'Splněno 0 z 3 položek');
  assert.equal(elements.get('routine-progress-percent').textContent, '0%');
  assert.equal(progressTrack.attributes['aria-valuenow'], '0');
  const markup = elements.get('routine-groups').innerHTML;
  assert.match(markup, /Kreatin/);
  assert.match(markup, /Omega 3/);
  assert.match(markup, /data-routine-toggle="i:1"/);
  assert.match(markup, /data-routine-slot="p:test-product"/);
  assert.match(markup, /data-routine-open="1"/);
  assert.match(markup, /data-routine-remove="p:test-product"/);
  assert.match(markup, /value="auto" selected/);
  SG.state.lang = 'en';
  SG.routine.render();
  assert.equal(elements.get('routine-title').textContent, 'Daily routine');
  assert.match(elements.get('routine-groups').innerHTML, /Creatine/);
});

test('daily reset clears only the current day and history is bounded to 30 days', () => {
  const { SG } = makeHarness();
  const today = SG.routine.localDateKey(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = SG.routine.localDateKey(yesterday);
  SG.state.routine.logs[yesterdayKey] = { planned: ['i:1'], completed: ['i:1'] };
  SG.routine.toggleCompleted('i:1', true);
  assert.equal(SG.routine.resetToday(), true);
  assert.deepEqual(Array.from(SG.state.routine.logs[today].completed), []);
  assert.deepEqual(Array.from(SG.state.routine.logs[yesterdayKey].completed), ['i:1']);

  const manyLogs = {};
  for (let day = 1; day <= 40; day += 1) {
    const date = new Date(2026, 0, day);
    manyLogs[SG.routine.localDateKey(date)] = { planned: ['i:1'], completed: [] };
  }
  const trimmed = SG.routine.normalizeState({ logs: manyLogs });
  assert.equal(Object.keys(trimmed.logs).length, 30);
  assert.equal(Object.keys(trimmed.logs).at(-1), '2026-02-09');
});

test('routine configuration and history survive reload through the existing local-state key', () => {
  const values = new Map();
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
  const makeWindow = () => ({
    localStorage: storage,
    supplements: [{ id: 1, name: { cs: 'Kreatin', en: 'Creatine' } }],
    supplementProducts: [{ id: 'test-product' }],
    matchMedia: () => ({ matches: false })
  });
  const firstWindow = makeWindow();
  const firstContext = vm.createContext({ window: firstWindow, console, URL, URLSearchParams });
  vm.runInContext(read('js/app-core.js'), firstContext);
  firstWindow.SG.products = { normalizeProductStack: value => Array.isArray(value) ? value : [] };
  firstWindow.SG.helpers = { showToast() {} };
  vm.runInContext(read('js/features/routine.js'), firstContext);
  firstWindow.SG.state.stack = [1];
  firstWindow.SG.state.routine = {
    version: 1,
    entries: { 'i:1': { slot: 'evening' }, 'p:test-product': { slot: 'morning' } },
    logs: { '2026-12-19': { planned: ['i:1'], completed: ['i:1'] } }
  };
  firstWindow.SG.saveState();
  const savedMainState = JSON.parse(storage.getItem('supplementGuideStateV43'));
  assert.equal(Object.hasOwn(savedMainState, 'routine'), false);
  assert.ok(storage.getItem('supplementGuideRoutineV1'));

  const secondWindow = makeWindow();
  const secondContext = vm.createContext({ window: secondWindow, console, URL, URLSearchParams });
  vm.runInContext(read('js/app-core.js'), secondContext);
  secondWindow.SG.products = { normalizeProductStack: value => Array.isArray(value) ? value : [] };
  secondWindow.SG.helpers = { showToast() {} };
  vm.runInContext(read('js/features/routine.js'), secondContext);
  secondWindow.SG.hydrateState();
  secondWindow.SG.sanitizeState();
  const restored = JSON.parse(JSON.stringify(secondWindow.SG.state.routine));
  assert.deepEqual(restored.entries, { 'i:1': { slot: 'evening' }, 'p:test-product': { slot: 'morning' } });
  assert.deepEqual(restored.logs['2026-12-19'], { planned: ['i:1'], completed: ['i:1'] });
});

test('routine controls preserve ingredient details and allow removing either item type', () => {
  const { SG, elements } = makeHarness();
  const removed = [];
  const opened = [];
  SG.actions = { removeFromStack(id) { removed.push('i:' + id); } };
  SG.products.removeFromStack = id => removed.push('p:' + id);
  SG.modal = { openModal(id) { opened.push(id); } };
  SG.routine.init();
  const panel = elements.get('routine-panel');
  assert.equal(typeof panel.listeners.click, 'function');
  const click = selectorMap => panel.listeners.click({ target: { closest(selector) { return selectorMap[selector] || null; } } });
  click({ '[data-routine-open]': { getAttribute() { return '1'; } } });
  click({ '[data-routine-remove]': { getAttribute() { return 'i:1'; } } });
  click({ '[data-routine-remove]': { getAttribute() { return 'p:test-product'; } } });
  assert.deepEqual(opened, [1]);
  assert.deepEqual(removed, ['i:1', 'p:test-product']);
});

test('seven-day summary averages recorded days equally and ignores unrecorded days', () => {
  const { SG, elements } = makeHarness();
  const completedDay = new Date();
  completedDay.setDate(completedDay.getDate() - 1);
  const zeroProgressDay = new Date();
  zeroProgressDay.setDate(zeroProgressDay.getDate() - 2);
  SG.state.routine.logs[SG.routine.localDateKey(completedDay)] = { planned: ['i:1'], completed: ['i:1'] };
  SG.state.routine.logs[SG.routine.localDateKey(zeroProgressDay)] = { planned: ['i:1'], completed: [] };
  SG.routine.render();
  assert.equal(elements.get('routine-week-summary').textContent, 'Průměr 50% ve 2 zaznamenaných dnech');
});
