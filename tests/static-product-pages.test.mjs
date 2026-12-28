import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { artifacts, site } from '../scripts/generate-product-pages.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const env = { window: {} };
for (const file of ['products.js','brands.js','js/features/products.js']) vm.runInNewContext(read(file), env);
const { supplementProducts: products, supplementBrands: brands, SG } = env.window;

test('committed static files are deterministic and there are no orphan products', () => {
    const generated = artifacts();
    for (const [path, content] of generated) assert.equal(read(path), content, path);
    assert.deepEqual(readdirSync(new URL('products/', root)).filter(p=>p.endsWith('.html')).sort(),
        ['index.html', ...products.map(p => p.id + '.html')].sort());
});

test('sitemap contains only real, canonical pages in the project path; no-JS directory reaches each record', () => {
    const paths = ['', 'privacy.html', 'products/', ...products.map(p => 'products/' + p.id + '.html')];
    const urls = Array.from(read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g), m => m[1]);
    assert.deepEqual(urls.sort(), paths.map(p => new URL(p, site).href).sort());
    assert.match(read('robots.txt'), /Sitemap: https:\/\/tommyyfit\.github\.io\/supplementguide\.github\.io\/sitemap\.xml\n/);
    const dir = read('products/index.html'), home = read('index.html');
    assert.match(home, /<noscript>[\s\S]*?href="products\/"[\s\S]*?<\/noscript>/);
    assert.ok(home.includes('rel="canonical" href="' + site + '"'));
    for (const p of products) assert.ok(dir.includes('href="' + p.id + '.html"'), p.id);
    for (const p of paths) assert.ok(existsSync(new URL((!p || p.endsWith('/')) ? p+'index.html' : p, root)));
});

test('each product has its own canonical, title, H1, bilingual sections and truthful semantic metadata', () => {
    const titles = new Set(), descriptions = new Set();
    for (const p of products) {
        const path = 'products/' + p.id + '.html', html = read(path);
        assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length, 1, p.id);
        assert.equal((html.match(/rel="canonical"/g)||[]).length, 1, p.id);
        assert.ok(html.includes('rel="canonical" href="' + new URL(path, site).href + '"'));
        const title = html.match(/<title>(.*?)<\/title>/)[1], description = html.match(/<meta name="description" content="([^"]+)">/)[1];
        assert.ok(!titles.has(title) && !descriptions.has(description), p.id); titles.add(title); descriptions.add(description);
        assert.match(html, /<html lang="cs">/); assert.match(html, /<section lang="en" id="en">/);
        const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
        assert.equal(scripts.length, 1); assert.equal(scripts[0][1].trim(), 'type="application/ld+json"');
        const data = JSON.parse(scripts[0][2]), brand = brands.find(x=>x.id === p.brandId).name;
        const expected = { '@context':'https://schema.org','@type':'Product',name:p.name.cs,brand:{'@type':'Brand',name:brand},identifier:p.id };
        if (!SG.products.hasConflict(p)) expected.description=p.variant.cs;
        assert.deepEqual(data, expected);
        for (const link of [...html.matchAll(/href="#([^"]+)"/g)]) assert.ok(html.includes('id="' + link[1] + '"'));
    }
});

test('label pages preserve effective review holds, source dates, minimums and empty facts without importing legacy clinical content', () => {
    for (const p of products) {
        const html = read('products/' + p.id + '.html');
        for (const s of p.sources) {
            assert.ok(html.includes(s.accessedAt));
            assert.ok(html.includes(s.url.replaceAll('&','&amp;')));
        }
        if (SG.products.hasConflict(p)) { assert.match(html,/class="notice"/); assert.doesNotMatch(html,/<dl>/); }
        else if (!p.facts.length) assert.match(html,/lists no numeric values/);
        else {
            assert.equal((html.match(/<dd>/g)||[]).length, p.facts.length*2);
            assert.equal((html.match(/<dd>≥ /g)||[]).length, p.facts.filter(f=>f.qualifier==='minimum').length*2);
        }
        assert.doesNotMatch(html, /pubmed\.ncbi|examine\.com|MedicalEntity|MedicalTherapy|MedicalStudy|aggregateRating|ratingValue/);
    }
});
