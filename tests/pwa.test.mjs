import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

test('PWA manifest is installable and uses the first-party icon', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.name, 'Supplement Guide');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some(icon => icon.src === 'icons/icon.svg' && icon.sizes === 'any'));
  assert.ok(existsSync(new URL('icons/icon.svg', root)));
});

test('service worker cache list contains existing first-party assets and matches app version', () => {
  const worker = read('service-worker.js');
  const match = worker.match(/const APP_SHELL = \[([\s\S]*?)\];/);
  assert.ok(match);
  const assets = Array.from(match[1].matchAll(/['"]([^'"]+)['"]/g), item => item[1]);
  assert.ok(assets.includes('./index.html'));
  assert.ok(assets.includes('./js/app-entry.js'));
  assert.ok(assets.includes('./js/app-pwa.js'));
  assert.ok(assets.includes('./js/features/settings.js'));
  assert.ok(assets.includes('./styles/settings.css'));
  assert.ok(assets.includes('./styles/catalogue.css'));
  assert.ok(assets.includes('./styles/routine.css'));
  assert.ok(assets.includes('./js/features/routine.js'));
  assert.equal(new Set(assets).size, assets.length);
  for (const asset of assets) assert.ok(existsSync(new URL(asset.replace(/^\.\//,'').split('?')[0], root)), 'Missing cached asset: ' + asset);
  const workerVersion = worker.match(/const APP_VERSION = '([^']+)'/);
  const coreVersion = read('js/app-core.js').match(/VERSION: '([^']+)'/);
  assert.ok(workerVersion && coreVersion);
  assert.equal(workerVersion[1], coreVersion[1]);
});

test('native module entry preserves the established dependency order', () => {
  const entry = read('js/app-entry.js');
  const imports = Array.from(entry.matchAll(/^import (?:.* from )?['"]\.\/([^'"]+)['"];$/gm), item => item[1]);
  assert.deepEqual(imports, [
    'app-core.js','shared/helpers.js','shared/dialogs.js','core/storage.js','core/events.js',
    'core/preferences.js','features/settings.js','features/catalogue.js','features/analysis.js','features/regulatory.js',
    'features/products.js','features/routine.js','features/ingredient-detail.js','features/export.js','features/mobile-stack.js',
    'bootstrap.js','app-pwa.js','features/motion.js'
  ]);
  for (const path of imports) assert.ok(existsSync(new URL('js/' + path, root)));
  assert.ok(read('js/bootstrap.js').includes("from './features/comparison.js'"));
  const html = read('index.html');
  assert.match(html, /<script type="module" src="js\/app-entry\.js"><\/script>/);
  assert.doesNotMatch(html, /<script src="script\.js"><\/script>/);
});

test('first paint no longer depends on remote fonts or an eager PDF script', () => {
  const html = read('index.html');
  assert.match(html, /rel="manifest" href="manifest\.webmanifest"/);
  assert.doesNotMatch(html, /fonts\.googleapis\.com/);
  assert.doesNotMatch(html, /cdnjs\.cloudflare\.com\/ajax\/libs\/html2pdf/);
});
