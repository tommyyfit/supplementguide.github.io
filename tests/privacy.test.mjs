import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
function makeStorage() {
  const data = new Map();
  return { data, getItem(key) { return data.has(key) ? data.get(key) : null; }, setItem(key, value) { data.set(key, String(value)); }, removeItem(key) { data.delete(key); } };
}
function loadCore(storage) {
  const window = { localStorage: storage, supplements: [{ id: 1 }] };
  const context = vm.createContext({ window, console, URL, URLSearchParams });
  vm.runInContext(readFileSync(new URL('../js/app-core.js', import.meta.url), 'utf8'), context);
  window.SG.products = { normalizeProductStack: (items) => Array.isArray(items) ? items : [] };
  window.SG.helpers = { showToast() {} };
  return window.SG;
}
function loadStorageModule() {
  const storage = makeStorage(), copied = [], downloads = [];
  const location = { href: 'https://example.test/?keep=1', search: '', protocol: 'https:', pathname: '/', hash: '' };
  const history = { replaceState() {} };
  const window = { supplements: [{ id: 1 }], history, uiTranslations: { cs: { stackEmpty: 'Prázdný stack', backupReady: 'Záloha připravena', linkCopied: 'Odkaz zkopírován', importReady: 'Import hotov', importInvalid: 'Neplatný import', invalidLink: 'Neplatný odkaz' } } };
  const SG = window.SG = {
    state: { stack: [1], productStack: [{ productId: 'test-product', servings: 1 }], lang: 'cs', savedStacks: { Legacy: { stack: [1], productStack: [{ productId: 'test-product', servings: 1 }], weight: 91, gender: 'female', date: '2026-12-18T00:00:00.000Z' } } },
    constants: { VERSION: '4.3.0', SAVED_KEY: 'saved-v43', LEGACY_SAVED_KEYS: ['saved-v42'] },
    safeStorage: { get(key) { return storage.getItem(key); }, set(key, value) { storage.setItem(key, value); return true; }, remove(key) { storage.removeItem(key); return true; } },
    products: { normalizeProductStack(items) { return (Array.isArray(items) ? items : []).filter((item) => item && typeof item.productId === 'string').slice(0, 60).map((item) => ({ productId: item.productId, servings: item.servings || 1 })); } },
    helpers: {
      showToast() {}, formatSavedDate() { return ''; }, esc(value) { return String(value); }, getFileName(ext) { return 'stack.' + ext; },
      downloadFile(name, content, type) { downloads.push({ name, content, type }); },
      copyToClipboard(value, onSuccess) { copied.push(value); if (onSuccess) onSuccess(); },
      encodeSharePayload(payload) { return JSON.stringify(payload); }, decodeSharePayload(value) { return JSON.parse(value); }
    },
    dialogs: { showConfirm: async () => true }, saveState() {}, syncUI() {}
  };
  const context = vm.createContext({ window, location, history, URL, URLSearchParams, console, Date, JSON, Set, Array, Object });
  vm.runInContext(readFileSync(new URL('../js/core/storage.js', import.meta.url), 'utf8'), context);
  return { window, SG, storage, copied, downloads, location };
}
test('legacy local state migration drops demographics and removes old keys', () => {
  const storage = makeStorage();
  storage.setItem('supplementGuideStateV42', JSON.stringify({ stack: [1], weight: 91, gender: 'female', savedStacks: { Legacy: { stack: [1], productStack: [], weight: 91, gender: 'female', date: '2026-12-18' } } }));
  const SG = loadCore(storage);
  SG.hydrateState(); SG.sanitizeState();
  assert.equal('weight' in SG.state, false); assert.equal('gender' in SG.state, false);
  assert.equal(storage.getItem('supplementGuideStateV42'), null);
  const saved = JSON.parse(storage.getItem('supplementGuideStateV43'));
  assert.equal('weight' in saved, false); assert.equal('gender' in saved, false);
  assert.equal('weight' in saved.savedStacks.Legacy, false); assert.equal('gender' in saved.savedStacks.Legacy, false);
});
test('saved profile cleanup strips legacy demographics and purges the old profile key', () => {
  const { SG, storage } = loadStorageModule();
  storage.setItem('saved-v42', JSON.stringify({ Legacy: { stack: [1], productStack: [{ productId: 'test-product', servings: 1 }], weight: 91, gender: 'female' } }));
  SG.storage.cleanupSavedStacks();
  const saved = JSON.parse(storage.getItem('saved-v43'));
  assert.equal('weight' in saved.Legacy, false); assert.equal('gender' in saved.Legacy, false);
  assert.equal(storage.getItem('saved-v42'), null);
});
test('JSON backups contain only the selected stack and product plan, not demographics', () => {
  const { SG, downloads } = loadStorageModule(); SG.storage.exportStackJSON();
  const payload = JSON.parse(downloads[0].content);
  assert.equal('weight' in payload, false); assert.equal('gender' in payload, false);
  assert.deepEqual(payload.stack, [1]); assert.deepEqual(payload.productStack, [{ productId: 'test-product', servings: 1 }]);
});
test('new share links do not encode demographics', () => {
  const { SG, copied } = loadStorageModule(); SG.storage.shareStack();
  const payload = JSON.parse(new URLSearchParams(new URL(copied[0]).hash.slice(1)).get('stack'));
  assert.equal('weight' in payload, false); assert.equal('gender' in payload, false);
  assert.deepEqual(payload.stack, [1]); assert.deepEqual(payload.productStack, [{ productId: 'test-product', servings: 1 }]);
});
test('legacy imports and shared links ignore previously exported demographics', async () => {
  const { SG, location, window } = loadStorageModule();
  const oldPayload = JSON.stringify({ stack: [1], productStack: [{ productId: 'test-product', servings: 1 }], weight: 91, gender: 'female' });
  await SG.storage.handleImportJSON({ target: { files: [{ size: oldPayload.length, text: async () => oldPayload }], value: '' } });
  assert.equal('weight' in SG.state, false); assert.equal('gender' in SG.state, false);
  location.search = '?stack=' + encodeURIComponent(oldPayload); SG.storage.loadSharedStack();
  assert.equal('weight' in SG.state, false); assert.equal('gender' in SG.state, false);
  assert.equal(window.SG.state.stack.length, 1);
});


test('60-product plans can be imported and loaded from shared links', async () => {
  const productStack = Array.from({ length: 60 }, (_, index) => ({
    productId: 'product-' + String(index + 1).padStart(2, '0'),
    servings: 1
  }));
  const payload = JSON.stringify({ stack: [], productStack });

  const imported = loadStorageModule();
  await imported.SG.storage.handleImportJSON({
    target: { files: [{ size: payload.length, text: async () => payload }], value: '' }
  });
  assert.equal(imported.SG.state.productStack.length, 60);

  const shared = loadStorageModule();
  shared.location.search = '?stack=' + encodeURIComponent(payload);
  await shared.SG.storage.loadSharedStack();
  assert.equal(shared.SG.state.productStack.length, 60);

  const exported = loadStorageModule();
  exported.SG.state.stack = [];
  exported.SG.state.productStack = productStack;
  await exported.SG.storage.shareStack();
  const url = new URL(exported.copied[0]);
  const sharedPayload = JSON.parse(new URLSearchParams(url.hash.slice(1)).get('stack'));
  assert.equal(sharedPayload.productStack.length, 60);
});

test('routine settings and local history are included in JSON backups but excluded from share links', async () => {
  const { SG, downloads, copied } = loadStorageModule();
  const routineBackup = {
    version: 1,
    entries: { 'i:1': { slot: 'evening' } },
    logs: { '2026-12-19': { planned: ['i:1'], completed: ['i:1'] } }
  };
  SG.routine = {
    exportData() { return routineBackup; },
    normalizeState(value) { return value; }
  };

  SG.storage.exportStackJSON();
  const backup = JSON.parse(downloads[0].content);
  assert.deepEqual(backup.routine, routineBackup);

  await SG.storage.shareStack();
  const shared = JSON.parse(new URLSearchParams(new URL(copied[0]).hash.slice(1)).get('stack'));
  assert.equal(Object.hasOwn(shared, 'routine'), false);

  const importPayload = JSON.stringify({ stack: [1], productStack: [{ productId: 'test-product', servings: 1 }], routine: routineBackup });
  await SG.storage.handleImportJSON({ target: { files: [{ size: importPayload.length, text: async () => importPayload }], value: '' } });
  assert.deepEqual(SG.state.routine, routineBackup);
});

test('routine history can be backed up and restored even after the active stack is cleared', async () => {
  const { SG, downloads } = loadStorageModule();
  const routineOnly = { version: 1, entries: {}, logs: { '2026-12-19': { planned: ['i:1'], completed: ['i:1'] } } };
  SG.state.stack = [];
  SG.state.productStack = [];
  SG.routine = {
    exportData() { return routineOnly; },
    normalizeState(value) { return value; }
  };
  SG.storage.exportStackJSON();
  const payload = JSON.parse(downloads[0].content);
  assert.deepEqual(payload.stack, []);
  assert.deepEqual(payload.productStack, []);
  assert.deepEqual(payload.routine, routineOnly);

  const importPayload = JSON.stringify({ stack: [], productStack: [], routine: routineOnly });
  await SG.storage.handleImportJSON({ target: { files: [{ size: importPayload.length, text: async () => importPayload }], value: '' } });
  assert.deepEqual(SG.state.routine, routineOnly);
});

test('shared URLs omit unrelated query parameters and fragments', () => {
  const {SG, copied, location} = loadStorageModule();
  location.href='https://example.test/guide/?keep=1&private=secret#local';
  SG.storage.shareStack();
  const url=new URL(copied[0]);
  assert.equal(url.search, '');
  assert.deepEqual([...new URLSearchParams(url.hash.slice(1)).keys()], ['stack']);
  assert.ok(!url.href.includes('secret') && !url.href.includes('local'));
});

test('opening a different shared stack cannot silently replace an existing plan', async () => {
  const {SG,location}=loadStorageModule();
  location.search='?stack='+encodeURIComponent(JSON.stringify({stack:[],productStack:[{productId:'new-product',servings:2}]}));
  let prompts=0;SG.dialogs={showConfirm:async()=>{prompts++;return false;}};
  await SG.storage.loadSharedStack();assert.equal(prompts,1);assert.deepEqual(SG.state.stack,[1]);
  SG.dialogs.showConfirm=async()=>true;
  await SG.storage.loadSharedStack();assert.equal(SG.state.stack.length,0);assert.equal(SG.state.productStack[0].productId,'new-product');
});


test('a different backup cannot replace an existing plan without confirmation', async () => {
  const {SG}=loadStorageModule();
  const raw=JSON.stringify({stack:[],productStack:[{productId:'new-product',servings:2}]});
  let prompts=0;SG.dialogs.showConfirm=async()=>{prompts++;return false;};
  await SG.storage.handleImportJSON({target:{files:[{size:raw.length,text:async()=>raw}],value:''}});
  assert.equal(prompts,1);assert.deepEqual(SG.state.stack,[1]);assert.equal(SG.state.productStack[0].productId,'test-product');
  SG.dialogs.showConfirm=async()=>true;
  await SG.storage.handleImportJSON({target:{files:[{size:raw.length,text:async()=>raw}],value:''}});
  assert.equal(SG.state.stack.length,0);assert.equal(SG.state.productStack[0].productId,'new-product');
});

test('a later quota failure rolls back preceding storage writes', () => {
  const storage = makeStorage(), SG = loadCore(storage);
  storage.setItem('plan', 'old');
  const write = storage.setItem.bind(storage);
  storage.setItem = (key, value) => {
    if (key === 'profiles') throw new Error('quota');
    write(key, value);
  };
  assert.equal(SG.safeStorage.writeBatch([['plan','new'],['log','changed'],['profiles','fail']]), false);
  assert.deepEqual([...storage.data], [['plan','old']]);
});

test('corrupt local state survives hydration and ordinary autosave', () => {
  const storage = makeStorage(), SG = loadCore(storage);
  storage.setItem(SG.constants.STATE_KEY, '{broken');
  SG.hydrateState();
  SG.sanitizeState();
  assert.equal(SG.safeStorage.recoveryNeeded, true);
  assert.equal(SG.saveState(), false);
  assert.equal(storage.getItem(SG.constants.STATE_KEY), '{broken');
});

test('invalid plans and future backup versions are rejected before confirmation', async () => {
  const {SG} = loadStorageModule();
  let asked = 0, rejected = 0;
  SG.helpers.showToast = () => rejected++;
  SG.dialogs.showConfirm = () => { asked++; return true; };
  const original = JSON.stringify(SG.state);
  for (const source of ['{', '{"stack":[999]}', '{"stack":[1],"backupVersion":2}',
    '{"productStack":[{"productId":"test-product","servings":0.1}]}',
    '{"productStack":[{"productId":"test-product","servings":11}]}']) {
    await SG.storage.handleImportJSON({target:{files:[{size:source.length,text:async()=>source}]}});
    assert.equal(JSON.stringify(SG.state), original);
  }
  assert.equal(asked, 0);
  assert.equal(rejected, 5);
});
