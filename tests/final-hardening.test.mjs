import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read = f => readFileSync(new URL('../'+f, import.meta.url), 'utf8');

test('unreviewed claims are not searchable and legacy presets do not replace a plan', () => {
  const item = {id: 1,name:{en:'Sample',cs:'Vzorek'},category:'Other',reviewStatus:'needs_review',description:{en:'unreviewed claim'},benefits:{en:['magic benefit']}};
  const window = {supplements:[item],SG:{state:{lang:'en',stack:[1],sort:'az',category:'All',search:'magic benefit'},helpers:{normalizeText:s=>String(s||'').toLowerCase(),showToast(){}}}};
  vm.runInNewContext(read('js/features/catalogue.js'),{window});
  assert.equal(window.SG.getFilteredIngredients().length,0);
  window.SG.state.search='unreviewed claim'; assert.equal(window.SG.getFilteredIngredients().length,0);
  item.reviewStatus='reviewed'; assert.equal(window.SG.getFilteredIngredients().length,1);
  window.SG.state.search='sample'; assert.equal(window.SG.getFilteredIngredients().length,1);
  vm.runInNewContext(read('js/core/events.js'),{window});
  assert.equal(window.SG.actions.loadPreset('sleep'),false);
  assert.deepEqual(window.SG.state.stack,[1]);
  assert.doesNotMatch(read('index.html'),/onclick="loadPreset/);
});

test('shell install bypasses stale HTTP cache and query variants resolve to the installed asset',async()=>{
  const handlers={};let requests;let matched;let network=0;
  const cache={addAll:async r=>{requests=r},match:async path=>{matched=path;return path==='./js/app-entry.js'?'cached-module':undefined}};
  const self={registration:{scope:'https://example.test/guide/'},location:{origin:'https://example.test'},addEventListener:(k,fn)=>handlers[k]=fn};
  vm.runInNewContext(read('service-worker.js'),{self,URL,Request,Response,caches:{open:async()=>cache},fetch:async()=>{network++;return new Response('network')}});
  let work;handlers.install({waitUntil:p=>work=p});await work;
  assert.ok(requests.length>30);assert.ok(requests.every(r=>r.cache==='reload'));
  handlers.fetch({request:{method:'GET',mode:'cors',url:'https://example.test/guide/js/app-entry.js?v=old'},respondWith:p=>work=p});
  assert.equal(await work,'cached-module');assert.equal(matched,'./js/app-entry.js');
  handlers.fetch({request:{method:'GET',mode:'cors',url:'https://example.test/guide/js/app-core.js'},respondWith:p=>work=p});
  assert.equal((await work).type,'error');assert.equal(network,0);
});

test('release metadata matches and no medical presets are marketed',()=>{
  const version=JSON.parse(read('package.json')).version;
  assert.match(read('js/app-core.js'),new RegExp(`VERSION: '${version}'`));
  assert.match(read('service-worker.js'),new RegExp(`APP_VERSION = '${version}'`));
  assert.match(read('index.html'),new RegExp('V'+version.replaceAll('.','\\.')));
  assert.match(read('index.html'),/catalog-review-note/);
  assert.equal((read('index.html').match(/rel="apple-touch-icon"/g)||[]).length,1);
});
