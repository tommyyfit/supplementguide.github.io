import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

function liveControls() {
  const elements = new Map(), selectors = new Map();
  function element(map, key) {
    if (!map.has(key)) map.set(key, {
      setAttribute(k,v) { this[k] = v; }, removeAttribute(k) { delete this[k]; }, options: []
    });
    return map.get(key);
  }
  const document = {
    documentElement: {}, getElementById: id => element(elements,id),
    querySelector: key => element(selectors,key), querySelectorAll: () => [], dispatchEvent() {}
  };
  const window = { SG: {state: {lang:'cs'}, helpers: {esc:value=>value}, syncUI() {}} };
  const ctx=vm.createContext({window,document,CustomEvent:class{}});
  for (const file of ['translations.js','js/core/preferences.js']) vm.runInContext(read(file),ctx);
  return {SG:window.SG,document,translations:window.uiTranslations};
}

test('Czech first paint and switched controls use the same localised backup and import actions', () => {
  const {SG,document}=liveControls();
  const html=read('index.html');
  assert.match(html, /<html lang="cs"/);
  assert.match(html, /id="btn-txt-backup">Zálohovat</);
  assert.match(html, /id="btn-txt-import">Načíst ze souboru</);
  function check(lang, backup, load, hint, byline) {
    assert.equal(document.documentElement.lang,lang);
    assert.equal(document.getElementById('btn-txt-backup').innerText,backup);
    assert.equal(document.getElementById('btn-txt-import').innerText,load);
    assert.equal(document.querySelector('button[data-action="triggerImportJSON"]').title,hint);
    assert.equal(document.getElementById('footer-byline').innerText,byline);
  }
  const cs=()=>check('cs','Zálohovat','Načíst ze souboru','Vybrat soubor JSON s plánem nebo zálohou','Autor:');
  SG.updateLanguageUI(); cs();
  SG.setLanguage('en'); check('en','Backup','Import','Choose a plan or backup JSON file','Created by');
  SG.setLanguage('cs'); cs();
});

test('plan import and full overwrite have separate localised confirmation copy', () => {
  const {translations}=liveControls();
  for (const t of Object.values(translations)) {
    assert.notEqual(t.loadPlanAction,t.restoreAction);
    assert.notEqual(t.loadPlanTitle,t.restoreTitle);
    assert.notEqual(t.loadPlanMessage,t.restoreMessage);
    for (const key of ['backupHint','importHint','loadPlanAction','restoreAction','loadPlanTitle','restoreTitle','loadPlanMessage','restoreMessage','restoreDone']) assert.ok(t[key]?.trim());
  }
});

test('current release is consistent across the settings, application, offline worker and history', async () => {
  const version=JSON.parse(read('package.json')).version;
  const {changeLogData}=await import('../updates.js');
  assert.equal(version, '5.0.2');
  assert.equal(changeLogData[0].version,version);
  assert.equal(changeLogData[1].version,'5.0.1');
  for (const [file,needle] of [['index.html',`V${version}</span>`],['js/app-core.js',`VERSION: '${version}'`],['js/features/settings.js',`|| '${version}'`],['service-worker.js',`APP_VERSION = '${version}'`]]) {
    assert.ok(read(file).includes(needle),file);
  }
  assert.ok(changeLogData[0].titleCs && changeLogData[0].descriptionCs);
});
