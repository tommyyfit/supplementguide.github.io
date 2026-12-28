import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read = f => readFileSync(new URL('../'+f, import.meta.url), 'utf8');

test('unreviewed dose and timing cannot leak through display helpers', () => {
  const window = { SG: {state: {lang:'en',stack:[]}} };
  vm.runInNewContext(read('js/shared/helpers.js'),{window,URL,URLSearchParams,console});
  const h=window.SG.helpers;
  const pending={reviewStatus:'needs_review',dosage:'99 g',timing:{en:'Before bed',cs:'Večer'}};
  assert.equal(h.getDosage(pending,'en'),'Pending review');
  assert.equal(h.getTiming(pending,'cs'),'Čeká na kontrolu');
  assert.equal(h.getDosage({...pending,reviewStatus:'reviewed'},'en'),'99 g');
  assert.equal(h.getTiming({...pending,reviewStatus:'reviewed'},'en'),'Before bed');
  for(const file of ['features/ingredient-detail.js','features/comparison.js']) assert.match(read('js/'+file),/SG\.helpers\.getTiming\(item, lang\)/);
  assert.match(read('js/features/export.js'),/item\.reviewStatus === 'reviewed' \? SG\.helpers\.inferTimingSlot\(item\) : 'unassigned'/);
});

function core(locale,saved){
  const map=new Map(saved ? [['supplementGuideStateV43',JSON.stringify(saved)]]:[]);
  const window={navigator:{language:locale},localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)},supplements:[]};
  vm.runInNewContext(read('js/app-core.js'),{window,console});
  window.SG.hydrateState();window.SG.sanitizeState();return window.SG;
}
test('new global users get English, Czech users get Czech and saved preferences win',()=>{
  assert.equal(core('en-US').state.lang,'en');assert.equal(core('de-DE').state.lang,'en');
  assert.equal(core('cs-CZ').state.lang,'cs');assert.equal(core('en-US',{lang:'cs'}).state.lang,'cs');
});

function worker(scope='https://example.test/guide/'){
 const handlers={},opened=[],deleted=[];let networkCalls=0;
 const cache={match:async key=>key==='./index.html'?'cached-index':key==='./products/index.html'?'cached-directory':undefined,addAll:async()=>{},put:async()=>{}};
 const caches={open:async k=>{opened.push(k);return cache},keys:async()=>['supplement-guide-shell-old','supplement-guide-shell-'+encodeURIComponent(scope)+'-old','other-app'],delete:async k=>deleted.push(k)};
 const self={registration:{scope},location:{origin:new URL(scope).origin},clients:{claim:async()=>{}},addEventListener:(k,v)=>handlers[k]=v};
 vm.runInNewContext(read('service-worker.js'),{self,caches,URL,Response,fetch:async()=>{networkCalls++;return {ok:true,clone(){return this}}}});
 function nav(url){let response;handlers.fetch({request:{url,method:'GET',mode:'navigate'},respondWith:r=>response=r});return response;}
 return {nav,opened,deleted,handlers,networkCalls:()=>networkCalls};
}
test('navigation uses the active cached HTML for shared links and ignores unrelated paths',async()=>{
 const w=worker();assert.equal(await w.nav('https://example.test/guide/?stack=abc'),'cached-index');
 assert.equal(await w.nav('https://example.test/guide/index.html'),'cached-index');
 assert.equal(await w.nav('https://example.test/guide/products/'),'cached-directory');
 assert.equal(await w.nav('https://example.test/guide/products/index.html'),'cached-directory');
 assert.equal(w.nav('https://example.test/guide/products/one.html'),undefined);
 assert.equal(w.nav('https://example.test/guide/other.html'),undefined);
 assert.equal(w.nav('https://example.test/another/'),undefined);assert.equal(w.networkCalls(),0);
});
test('cache activation only deletes previous releases under this deployment scope',async()=>{
 const w=worker();let pending;w.handlers.activate({waitUntil:p=>pending=p});await pending;
 assert.deepEqual(w.deleted,['supplement-guide-shell-'+encodeURIComponent('https://example.test/guide/')+'-old']);
});
test('manifest includes 192 and 512 pixel PNG icons and uses first-party cache entries',()=>{
 const m=JSON.parse(read('manifest.webmanifest'));
 for(const size of [192,512]){
  const icon=m.icons.find(i=>i.sizes===`${size}x${size}`);assert.ok(icon);assert.equal(icon.type,'image/png');
  const png=readFileSync(new URL('../'+icon.src,import.meta.url));assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size);assert.ok(read('service-worker.js').includes('./'+icon.src));
 }
});

test('full actual catalog can be encoded in the supported share payload size',()=>{
 const window={SG:{state:{lang:'en',stack:[]}}};
 const context=vm.createContext({window,URL,URLSearchParams,console,TextEncoder,TextDecoder,Uint8Array,btoa,atob});
 vm.runInContext(read('products.js'),context);vm.runInContext(read('supplements.js'),context);
 vm.runInContext(read('js/shared/helpers.js'),context);
 const payload={stack:vm.runInContext('supplements.map(x=>x.id)',context),productStack:window.supplementProducts.map(p=>({productId:p.id,servings:10}))};
 const encoded=window.SG.helpers.encodeSharePayload(payload);
 assert.ok(encoded.length<=8192);assert.equal(JSON.stringify(window.SG.helpers.decodeSharePayload(encoded)),JSON.stringify(payload));
 assert.match(read('js/core/storage.js'),/encoded\.length > 8192/);
});
test('PDF includes unassigned items and uses the guarded timing display',()=>{
 const source=read('js/features/export.js');assert.match(source,/'anytime', 'unassigned'\]\.map\(renderSection\)/);assert.doesNotMatch(source,/item\.timing/);assert.match(source,/SG\.helpers\.esc\(SG\.helpers\.getTiming\(item, lang\)\)/);
});
