import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

function makeStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}

function loadCore(storage, prefersDark = false) {
  const window = {
    localStorage: storage,
    supplements: [{ id: 1 }],
    matchMedia: () => ({ matches: prefersDark })
  };
  const context = vm.createContext({ window, console, URL, URLSearchParams, Object, Array, Set, Number, JSON });
  vm.runInContext(read('js/app-core.js'), context);
  return window.SG;
}

test('new visitors follow the operating-system theme by default', () => {
  const SG = loadCore(makeStorage(), true);
  assert.equal(SG.state.themeMode, 'system');
  SG.hydrateState();
  SG.sanitizeState();
  assert.equal(SG.state.darkMode, true);
});

test('legacy saved dark-mode preferences migrate to an explicit theme mode', () => {
  const storage = makeStorage({
    supplementGuideStateV43: JSON.stringify({ stack: [1], darkMode: true, lang: 'cs' })
  });
  const SG = loadCore(storage, false);
  SG.hydrateState();
  SG.sanitizeState();
  assert.equal(SG.state.themeMode, 'dark');
  assert.equal(SG.state.darkMode, true);
});

test('appearance settings are sanitized without touching saved supplement data', () => {
  const storage = makeStorage({
    supplementGuideStateV43: JSON.stringify({
      stack: [1], themeMode: 'light', darkMode: true, density: 'compact', fontScale: 'large'
    })
  });
  const SG = loadCore(storage, true);
  SG.hydrateState();
  SG.sanitizeState();
  assert.equal(SG.state.themeMode, 'light');
  assert.equal(SG.state.darkMode, false);
  assert.equal(SG.state.density, 'compact');
  assert.equal(SG.state.fontScale, 'large');
  assert.deepEqual(Array.from(SG.state.stack), [1]);
});

test('invalid appearance settings fall back to safe defaults', () => {
  const storage = makeStorage({
    supplementGuideStateV43: JSON.stringify({ stack: [1], themeMode: 'neon', density: 'wide', fontScale: 'tiny' })
  });
  const SG = loadCore(storage);
  SG.hydrateState();
  SG.sanitizeState();
  assert.equal(SG.state.themeMode, 'system');
  assert.equal(SG.state.density, 'comfortable');
  assert.equal(SG.state.fontScale, 'normal');
});

test('settings dialog is accessible, localized and included in the PWA entry point', () => {
  const html = read('index.html');
  const entry = read('js/app-entry.js');
  const css = read('styles/settings.css');
  assert.match(html, /id="settings-toggle"/);
  assert.match(html, /role="dialog" aria-modal="true" aria-labelledby="settings-title"/);
  assert.match(html, /data-theme-mode="system"/);
  assert.match(html, /data-theme-mode="light"/);
  assert.match(html, /data-theme-mode="dark"/);
  assert.match(html, /data-ui-density="compact"/);
  assert.match(html, /data-font-scale="large"/);
  assert.match(entry, /import '\.\/features\/settings\.js';/);
  assert.match(css, /html\.dark/);
  assert.match(css, /prefers-reduced-motion/);
});

test('theme resolution correctly handles explicit and system modes', () => {
  const source = read('js/core/preferences.js');
  const match = source.match(/function resolveTheme\(mode, systemPrefersDark\) \{([\s\S]*?)\n    \}/);
  assert.ok(match);
  const resolve = new Function('mode', 'systemPrefersDark', match[1]);
  assert.equal(resolve('system', true), true);
  assert.equal(resolve('system', false), false);
  assert.equal(resolve('dark', false), true);
  assert.equal(resolve('light', true), false);
});


test('light and dark secondary text tokens meet WCAG AA contrast on their page surfaces', () => {
  const css = read('styles/settings.css');
  const light = css.match(/:root\s*\{([\s\S]*?)\n\}/)[1];
  const dark = css.match(/html\.dark body, body\.dark\s*\{([\s\S]*?)\n\}/)[1];
  const token = (block, name) => block.match(new RegExp('--' + name + ':\\s*(#[0-9a-fA-F]{6})'))[1];
  const luminance = hex => {
    const channels = hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255).map(value =>
      value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4)
    );
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const ratio = (foreground, background) => {
    const a = luminance(foreground), b = luminance(background);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };
  assert.ok(ratio(token(light, 'text-muted'), token(light, 'bg-page')) >= 4.5);
  assert.ok(ratio(token(dark, 'text-muted'), token(dark, 'bg-surface')) >= 4.5);
});
