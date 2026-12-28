// Build-time only: the published catalogue works as plain HTML, without JavaScript.
import { readFileSync, mkdirSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';

export const site = 'https://tommyyfit.github.io/supplementguide.github.io/';
const root = fileURLToPath(new URL('../', import.meta.url));
const esc = value => String(value).replace(/[&<>"']/g, ch =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const json = value => JSON.stringify(value).replace(/[<>&]/g, ch =>
    ({ '<': '\\u003c', '>': '\\u003e', '&': '\\u0026' })[ch]);
const absolute = path => new URL(path, site).href;
const read = path => readFileSync(join(root, path), 'utf8');
const copy = {
    cs: { variant: 'Varianta v katalogu', note: 'Co uvádí zdroj', serving: 'Porce podle výrobce', facts: 'Údaje na tuto porci', missing: 'Číselné údaje pro tuto porci v katalogu nejsou uvedeny.', uncertain: 'Údaje vyžadují kontrolu. Číselnou tabulku nezobrazujeme; porovnej etiketu svého balení se zdrojem.', sources: 'Zdroje záznamu', accessed: 'datum kontroly', id: 'ID v katalogu', medical: 'Deklarace výrobce není osobní doporučení dávky ani potvrzení účinnosti, bezpečnosti nebo právní klasifikace.' },
    en: { variant: 'Variant in the catalogue', note: 'About the source', serving: 'Serving stated by the manufacturer', facts: 'Amounts per stated serving', missing: 'The catalogue lists no numeric values for this serving.', uncertain: 'This record needs a label check. We omit the amounts table; compare your own label with the source.', sources: 'Sources for this record', accessed: 'accessed', id: 'Catalogue ID', medical: 'Manufacturer label information is not a personal dose recommendation or confirmation of efficacy, safety or legal classification.' }
};
const sourceLabels = {
    cs: { manufacturer_product_page: 'Produktová stránka', manufacturer_product_discussion: 'Dotaz u výrobce', other: 'Další zdroj' },
    en: { manufacturer_product_page: 'Product page', manufacturer_product_discussion: 'Manufacturer discussion', other: 'Additional source' }
};

function catalogue() {
    // All three files are project code, not user input. Share the live UI's
    // calculation holds and corrected notes instead of copying a second list.
    const context = vm.createContext({ window: {} });
    for (const file of ['products.js', 'brands.js', 'js/features/products.js']) {
        vm.runInContext(read(file), context, { filename: file });
    }
    const { supplementProducts: products, supplementBrands: brands, SG } = context.window;
    return { products, brands, policy: SG.products };
}

function head(title, description, path, product) {
    return `<!doctype html>
<html lang="cs"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(absolute(path))}">
<link rel="icon" href="../icons/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../styles/product-sheet.css">
${product ? '<script type="application/ld+json">' + json(product) + '</script>\n' : ''}</head>`;
}

function section(p, policy, lang, held) {
    const t = copy[lang], tag = lang === 'cs' ? 'h2' : 'h3';
    const sources = [...p.sources];
    for (const s of sources) {
        const u = new URL(s.url);
        assert.equal(u.protocol, 'https:');
        assert.ok(!u.username && !u.password);
    }
    const sourceById = new Map(sources.map((s, i) => [s.id, { s, i }]));
    function citation(record) {
        const found = sourceById.get(record.sourceId);
        assert.ok(found?.s.supports.includes(record.sourceField), p.id + ': unmatched source field');
        return `<a href="#src-${lang}-${found.i + 1}" aria-label="${lang === 'cs' ? 'Zdroj' : 'Source'} ${found.i + 1}">[${found.i + 1}]</a>`;
    }
    const note = policy.sourceNote(p, lang);
    const amounts = held ? '' : p.facts.map(f => {
        assert.equal(f.basis, 'per_manufacturer_serving');
        assert.ok(f.qualifier === undefined || f.qualifier === 'minimum');
        assert.ok(typeof f.amount === 'number' && Number.isFinite(f.amount) && f.amount > 0);
        const unit = lang === 'en' && f.unit === 'mld. CFU' ? 'billion CFU' : f.unit;
        const amount = String(f.amount).replace('.', lang === 'cs' ? ',' : '.');
        return `<div><dt>${esc(f.label[lang])}</dt><dd>${f.qualifier === 'minimum' ? '≥ ' : ''}${esc(amount)} ${esc(unit)} ${citation(f)}</dd></div>`;
    }).join('\n');
    return `${held ? '<p class="notice"><strong>' + esc(t.uncertain) + '</strong></p>' : ''}
<p><strong>${t.variant}:</strong> ${esc(p.variant[lang])}</p>
${held ? '' : `<${tag}>${t.serving}</${tag}>
<p>${esc(p.manufacturerServing.text[lang])} ${citation(p.manufacturerServing)}</p>
<${tag}>${t.facts}</${tag}>\n${amounts ? '<dl>' + amounts + '</dl>' : '<p>' + t.missing + '</p>'}`}
<${tag}>${t.note}</${tag}>
<p>${esc(note)}</p>
<p>${t.medical}</p>
<${tag}>${t.sources}</${tag}>
<ol>${sources.map((s,i) => `<li id="src-${lang}-${i + 1}"><a href="${esc(s.url)}" rel="external noreferrer">${esc(s.publisher)}: ${esc(sourceLabels[lang][s.type] || t.sources)}</a> · ${t.accessed} <time datetime="${esc(s.accessedAt)}">${esc(s.accessedAt)}</time></li>`).join('\n')}</ol>
<p class="catalogue-id">${t.id}: <code>${esc(p.id)}</code></p>`;
}

function productPage(p, brand, policy) {
    const name = p.name.cs, held = policy.hasConflict(p) ||
        !['exact_variant_url', 'page_selected_variant'].includes(p.variantVerificationStatus) ||
        !['manufacturer_page_checked', 'label_checked', 'independently_verified'].includes(p.verification.status);
    const names = brand.name + ' ' + name;
    const desc = names + ': ' + (held ? 'katalogový záznam s rozporem nebo nepotvrzenou variantou. Před použitím údajů zkontroluj etiketu konkrétního balení.' : p.variant.cs + '. Porce podle výrobce, evidované údaje a odkazy na zdroje.');
    const data = { '@context': 'https://schema.org', '@type': 'Product', name, brand: { '@type': 'Brand', name: brand.name }, identifier: p.id };
    // These are catalogue identifiers, not GTINs or manufacturer SKUs. Never
    // advertise a disputed variant as the product description.
    if (!held) data.description = p.variant.cs;
    return head(names + ' | Supplement Guide', desc, 'products/' + p.id + '.html', data) + `
<body><a class="skip" href="#main">Přeskočit na obsah</a>
<nav aria-label="Navigace"><a href="../">Supplement Guide</a><a href="./">Seznam produktů</a><a href="#en" lang="en">English</a></nav>
<main id="main"><div class="eyebrow">${esc(brand.name)} · Supplement Guide</div><h1>${esc(name)}</h1>
${section(p, policy, 'cs', held)}
<section lang="en" id="en"><div class="eyebrow">English · ${esc(brand.name)}</div><h2>${esc(p.name.en)}</h2>
${section(p, policy, 'en', held)}</section></main>
<footer><a href="./">Zpět na seznam produktů</a><a href="../privacy.html">Soukromí a podmínky</a></footer>
</body></html>
`;
}

function directory(products, brands) {
    const groups = brands.map(b => {
        const rows = products.filter(p => p.brandId === b.id).sort((a,b) => a.name.cs.localeCompare(b.name.cs, 'cs', {numeric:true}) || a.id.localeCompare(b.id));
        return `<section class="directory-brand" id="brand-${esc(b.id)}"><header><h2>${esc(b.name)}</h2><span>${rows.length} produktů</span></header><ul class="directory">${rows.map(p => `<li><a href="${esc(p.id)}.html"><span class="directory-name">${esc(p.name.cs)}</span><span class="directory-meta"><span class="directory-category" data-category="${esc(p.category)}">${esc(p.category)}</span><span>${esc(p.variant.cs)}</span></span><span class="directory-arrow" aria-hidden="true">›</span></a></li>`).join('\n')}</ul></section>`;
    }).join('\n');
    return head('Seznam produktů podle značek | Supplement Guide', 'Statický seznam produktů podle značek. Každý záznam uvádí evidovanou variantu, zdroje a omezení údajů v češtině i angličtině.', 'products/') + `
<body class="directory-page"><a class="skip" href="#main">Přeskočit na obsah</a><nav aria-label="Navigace"><a href="../">← Supplement Guide</a></nav>
<main id="main"><div class="directory-intro"><div class="eyebrow">SUPPLEMENT GUIDE · REJSTŘÍK</div><h1>Seznam produktů</h1><p>${products.length} konkrétních produktů · ${brands.length} značky. Vyber produkt podle značky; každý detail má také anglickou verzi.</p><div class="directory-nav"><a class="directory-primary" href="../#library-section">Otevřít interaktivní katalog</a>${brands.map(b=>`<a href="#brand-${esc(b.id)}">${esc(b.name)}</a>`).join('')}</div><p class="directory-note">Offline? Podrobnosti najdeš v aplikaci. <span lang="en">Use the interactive catalogue for product details when offline.</span></p></div>
<div class="directory-groups">${groups}</div></main><footer><a href="../#library-section">Otevřít aplikaci</a><a href="../privacy.html">Soukromí a podmínky</a></footer></body></html>
`;
}

export function artifacts() {
    const { products, brands, policy } = catalogue(), files = new Map();
    const byId = new Map(brands.map(b => [b.id, b]));
    const paths = ['', 'privacy.html', 'products/'];
    for (const p of [...products].sort((a,b) => a.id < b.id ? -1 : 1)) {
        assert.match(p.id, /^[a-z0-9][a-z0-9-]{0,79}$/);
        assert.notEqual(p.id, 'index');
        const path = 'products/' + p.id + '.html';
        assert.ok(!files.has(path) && byId.has(p.brandId));
        files.set(path, productPage(p, byId.get(p.brandId), policy));
        paths.push(path);
    }
    files.set('products/index.html', directory(products, brands));
    files.set('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + paths.map(path => '  <url><loc>' + esc(absolute(path)) + '</loc></url>').join('\n') + '\n</urlset>\n');
    files.set('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + absolute('sitemap.xml') + '\n');
    return files;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    assert.ok(process.argv.length === 2 || (process.argv.length === 3 && process.argv[2] === '--check'), 'Usage: node scripts/generate-product-pages.mjs [--check]');
    const files = artifacts(), check = process.argv[2] === '--check';
    for (const [path, content] of files) {
        if (check) assert.equal(existsSync(join(root,path)) && read(path) === content, true, 'Missing or stale: ' + path);
        else { mkdirSync(dirname(join(root,path)), { recursive: true }); writeFileSync(join(root,path), content); }
    }
    for (const path of readdirSync(join(root, 'products')).filter(p => p.endsWith('.html'))) {
        assert.ok(files.has('products/' + path), 'Orphan page not in catalogue; review manually: ' + path);
    }
    console.log(`${check ? 'Verified' : 'Generated'} ${files.size - 3} product pages, one directory, sitemap and robots.txt.`);
}
