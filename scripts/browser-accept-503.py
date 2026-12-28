#!/usr/bin/env python3
"""Read-only acceptance against a local checkout, with independent checks and synthetic browser data.
Requires Python 3.10+, Playwright, Chromium. Usage: python accept-503.py . [--executable <path>]
Serves only this checkout over loopback, uses fresh temporary browser contexts and never publishes.
"""
import argparse, functools, json, threading
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from xml.etree import ElementTree as ET
from playwright.sync_api import sync_playwright, expect
p = argparse.ArgumentParser(description=__doc__)
p.add_argument('root', type=Path)
p.add_argument('--executable')
p.add_argument('--only', nargs='+', choices=['index', 'search', 'filters', 'sort', 'a11y', 'backup', 'offline', 'seo', 'facts'])
a = p.parse_args()
root = a.root.resolve()
base = 'https://tommyyfit.github.io/supplementguide.github.io/'
products = json.loads((root / 'products.js').read_text().partition('=')[2].strip().rstrip(';'))
ids = {p['id'] for p in products}
held = {p['id'] for p in products if p['verification']['status'] == 'source_conflict' or p['variantVerificationStatus'] not in ['exact_variant_url', 'page_selected_variant']} | {'gb-zinc-bisglycinate-100tabs', 'gb-l-carnitine-tabs', 'gb-beta-alanine-unflavoured'}
assert len(ids) == len(products) == 60 and len(held) == 7

class Quiet(SimpleHTTPRequestHandler):

    def log_message(self, *a):
        pass
s = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=s.serve_forever, daemon=True).start()
url = 'http://127.0.0.1:%s/' % s.server_port
cards = '#product-grid > article[data-record]'
F = 'gb-omega3-240'
failed = []
checked = []

def ids_on(page):
    return page.locator(cards).evaluate_all('(rows)=>rows.map(e=>e.dataset.record)')

def require(ok, msg):
    if not ok:
        raise AssertionError(msg)

@contextmanager
def page_for(**kw):
    c = browser.new_context(**{'locale': 'en-US', 'viewport': {'width': 1280, 'height': 800}, 'reduced_motion': 'reduce', 'service_workers': 'block'} | kw)
    pg = c.new_page()
    pg.set_default_timeout(4000)
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    try:
        yield pg
        assert not errs, errs
    finally:
        c.close()

def load(pg):
    pg.goto(url)
    expect(pg.locator(cards)).to_have_count(60)
    return pg.locator

def index():
    with page_for() as pg:
        el = load(pg)
        assert set(ids_on(pg)) == ids
        expect(el('#catalog-grid')).to_be_hidden()
        expect(el('#library-ingredient-stat')).to_be_hidden()
        assert not el('.sg-ingredient-card:visible').count()
        card = el(f'[data-record="{F}"]')
        card.locator('details > summary').first.click()
        ct = card.inner_text()
        assert 'EPA' in ct and 'DHA' in ct and ('360 mg' in ct) and ('240 mg' in ct), ct
        assert card.locator('a[href*="gymbeam.cz/omega-3-gym-beam.html"]').count() > 0
        ref = el('[data-record="gb-creatine-500g"]')
        ref.locator('details > summary').first.click()
        rb = ref.locator('[data-action="detail"]').first
        rb.click()
        expect(el('#m-review-note')).to_be_visible()
        expect(el('#m-close-btn')).to_be_focused()
        assert el('#m-studies a').count() == 0
        pg.keyboard.press('Escape')
        expect(rb).to_be_focused()
        el('[data-language=cs]').click()
        expect(el('html')).to_have_attribute('lang', 'cs')
        expect(el(cards)).to_have_count(60)

def facts():
    with page_for() as pg:
        el = load(pg)
        for lang in ('en', 'cs'):
            if lang == 'cs':
                el('[data-language=cs]').click()
            rows = el(cards).evaluate_all("cards=>Object.fromEntries(cards.map(c=>[c.dataset.record,{facts:[...c.querySelectorAll('.sg-product-facts li:has(strong)')].map(e=>[e.querySelector('span').textContent,e.querySelector('strong').textContent]), preview:c.querySelector('.sg-product-preview')?.textContent||'', warning:c.querySelector('.sg-product-warning')?.textContent||'',refs:c.querySelectorAll('details [data-action=detail]').length,title:c.querySelector('h3 a')?.getAttribute('href')||''}]))")
            for prod in products:
                i = prod['id']
                r = rows[i]
                supported = {src['id']: src['supports'] for src in prod['sources']}
                fs = [f for f in prod['facts'] if f['sourceField'] in supported.get(f['sourceId'], [])]
                assert len(r['facts']) == len(fs), (i, 'fact count')
                assert bool(r['preview']) == bool(fs), (i, 'empty invented preview')
                assert r['title'].split('#')[0] == 'products/' + i + '.html', (i, r['title'])
                if i in held:
                    assert r['warning'] and (not r['refs']), (i, 'unmarked held reference')
                for f, (label, display) in zip(fs, r['facts']):
                    unit = 'billion CFU' if lang == 'en' and f['unit'] == 'mld. CFU' and display.endswith('billion CFU') else f['unit']
                    assert label == f['label'][lang] and display.endswith(' ' + unit), (i, f, display)
                    number = display[:-len(unit) - 1].lstrip('≥').replace('\xa0', '').replace('\u202f', '').replace(' ', '')
                    number = number.replace(',', '.') if lang == 'cs' else number.replace(',', '')
                    assert float(number) == f['amount'] and display.startswith('≥') == (f.get('qualifier') == 'minimum'), (i, f, display)
        print('  all 60 product cards × 2 locales: 164 recorded label amounts, units, minimums, empty data, review holds and links per locale')

def search():
    with page_for() as pg:
        el = load(pg)
        q = el('#search-input')
        pg.keyboard.press('Control+k')
        expect(q).to_be_focused()
        expect(q).to_have_attribute('role', 'combobox')
        q.fill('horcik')
        expect(el(cards).first).to_be_visible()
        pg.wait_for_function("n=>document.querySelectorAll('#product-grid > article').length<n", arg=60)
        assert any(('magnesium' in x for x in ids_on(pg))), ids_on(pg)
        q.fill('citrulline')
        opts = el('#product-search-suggestions [role=option]')
        expect(opts.first).to_be_visible()
        expect(q).to_have_attribute('aria-expanded', 'true')
        pg.keyboard.press('ArrowDown')
        active = q.get_attribute('aria-activedescendant')
        assert active and el('#' + active).count() == 1
        pg.keyboard.press('Escape')
        expect(q).to_be_focused()
        expect(q).to_have_attribute('aria-expanded', 'false')
        assert q.input_value() == 'citrulline'
        q.fill('not-in-the-index-xyz')
        expect(el(cards)).to_have_count(0)
        el('#product-grid [data-reset-library-filters]').click()
        expect(el(cards)).to_have_count(60)

def filters():
    with page_for() as pg:
        el = load(pg)
        el('[data-brand-filter=vilgain]').click()
        expect(el(cards)).to_have_count(30)
        el('[data-cat="Zdraví"]').click()
        f = el('#product-form-filter')
        expect(f).to_be_visible()
        f.select_option('capsule')
        returned = ids_on(pg)
        required = {'vilgain-vitamin-c-90caps', 'vilgain-magnesium-malate-90caps', 'vilgain-zinc-bisglycinate-90caps'}
        assert required <= set(returned), returned
        for x in returned:
            record = next((p for p in products if p['id'] == x))
            assert record['brandId'] == 'vilgain' and record['category'] == 'Zdraví'
            assert 'capsul' in (record['variant']['en'] + ' ' + record['manufacturerServing']['text']['en']).lower(), x
        el('#catalog-reset').click()
        expect(el(cards)).to_have_count(60)
        expect(f).to_have_value('all')
        f.select_option('unknown')
        assert 'gb-true-whey-chocolate-1kg' in ids_on(pg), 'Unspecified form must not be inferred solely from package weight'
        el('#catalog-reset').click()
        el('#product-source-filter').select_option('conflict')
        assert set(ids_on(pg)) == held, ids_on(pg)

def sort():
    with page_for() as pg:
        'All recorded check dates coincide; the three altered dates exist only in this browser context, never on disk.'
        changed = json.loads(json.dumps(products))
        changed[0]['verification']['checkedAt'] = '2025-01-03'
        changed[1]['verification']['checkedAt'] = '2027-01-07'
        changed[2]['verification']['checkedAt'] = 'invalid'
        pg.route(url + 'products.js', lambda route: route.fulfill(status=200, content_type='application/javascript', body='window.supplementProducts=' + json.dumps(changed) + ';'))
        el = load(pg)
        sorter = el('#sort-select')
        opts = sorter.locator('option').all_text_contents()
        assert any(('categor' in o.lower() for o in opts)), opts
        for val, sel in [('recommended', '.sg-category-pill'), ('brand', '.sg-brand-pill')]:
            sorter.select_option(val)
            values = el(cards + ' ' + sel).all_text_contents()
            assert len(values) == 60
            assert pg.evaluate("vs=>vs.every((v,i)=>!i||vs[i-1].localeCompare(v,'en')<=0)", values), (val, values)
        sorter.select_option('checked')
        order = ids_on(pg)
        assert order[0] == changed[1]['id'] and order[-2:] == [changed[0]['id'], changed[2]['id']], order

def a11y():
    with page_for(viewport={'width': 360, 'height': 800}) as pg:
        el = load(pg)
        pg.keyboard.press('Tab')
        expect(el('#skip-link')).to_be_focused()
        pg.keyboard.press('Enter')
        expect(el('#library-section')).to_be_focused()
        d = el('#product-filters')
        summary = d.locator('summary')
        assert not d.evaluate('e=>e.open')
        summary.focus()
        pg.keyboard.press('Space')
        assert d.evaluate('e=>e.open')
        expect(el('#product-form-filter')).to_be_visible()
        pg.keyboard.press('Enter')
        assert not d.evaluate('e=>e.open')
        assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        pg.set_viewport_size({'width': 1024, 'height': 768})
        expect(el('#product-form-filter')).to_be_visible()
        el('[data-language=cs]').click()
        expect(el('html')).to_have_attribute('lang', 'cs')
        forbidden = el('button:visible,input:not([type=file]):visible,select:visible').evaluate_all("es=>es.filter(e=>!(e.labels?.length||e.textContent.trim()||e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.getAttribute('title'))).map(e=>e.outerHTML.slice(0,200))")
        assert not forbidden, forbidden

def backup():
    with page_for(accept_downloads=True) as pg:
        el = load(pg)
        el(f'[data-record="{F}"] [data-action=addProduct]').click()
        el('#settings-toggle').click()
        el('button[data-ui-density=compact]').click()
        with pg.expect_download() as dl:
            el('#settings-backup').click()
        data = json.loads(Path(dl.value.path()).read_text())
        assert data['backupVersion'] == 1 and data['productStack'] == [{'productId': F, 'servings': 1}]
        assert data['preferences']['density'] == 'compact' and 'savedStacks' in data and ('routine' in data)
        el('button[data-ui-density=comfortable]').click()
        payload = {'name': 'local-qa.json', 'mimeType': 'application/json', 'buffer': json.dumps(data).encode()}
        el('#json-import-input').set_input_files(payload)
        el('#dialog-cancel').click()
        expect(el('html')).to_have_attribute('data-ui-density', 'comfortable')
        el('#json-import-input').set_input_files(payload)
        el('#dialog-confirm').click()
        expect(el('html')).to_have_attribute('data-ui-density', 'compact')
        pg.reload()
        expect(el(f'[data-record="{F}"] [data-action=increase]')).to_be_visible()

def offline():
    with page_for(service_workers='allow') as pg:
        el = load(pg)
        el(f'[data-record="{F}"] [data-action=addProduct]').click()
        pg.wait_for_function('Boolean(navigator.serviceWorker.controller)', timeout=20000)
        pg.context.set_offline(True)
        r = pg.reload()
        assert r.ok and r.from_service_worker
        expect(el(cards)).to_have_count(60)
        expect(el(f'[data-record="{F}"] [data-action=increase]')).to_be_visible()
        el('#search-input').fill('citrulline')
        pg.wait_for_function("()=>{const n=document.querySelectorAll('#product-grid > article').length;return n>0&&n<60}")
        assert 'gb-citrulline-malate-unflavoured' in ids_on(pg)

def seo():
    sm = ET.parse(root / 'sitemap.xml')
    urls = [e.text for e in sm.findall('.//{*}loc')]
    expected = {base, base + 'privacy.html', base + 'products/'} | {base + 'products/' + i + '.html' for i in ids}
    assert len(urls) == len(set(urls)) and set(urls) == expected
    assert base + 'sitemap.xml' in (root / 'robots.txt').read_text()
    with page_for(java_script_enabled=False) as pg:
        pg.goto(url)
        links = pg.locator('noscript a,footer a').evaluate_all('as=>as.map(a=>a.href)')
        assert any((x.rstrip('/') == (url + 'products').rstrip('/') for x in links)), links
        pg.goto(url + 'products/')
        assert {x.split('/')[-1][:-5] for x in pg.locator('main a[href$=".html"]').evaluate_all('as=>as.map(a=>a.href)')} == ids
        titles = set()
        descriptions = set()
        for p in products:
            i = p['id']
            rel = 'products/' + i + '.html'
            r = pg.goto(url + rel, wait_until='domcontentloaded')
            assert r.status == 200
            el = pg.locator
            title = pg.title()
            desc = el('meta[name=description]').get_attribute('content')
            assert title and desc and (title not in titles) and (desc not in descriptions), i
            titles.add(title)
            descriptions.add(desc)
            assert el('link[rel=canonical]').get_attribute('href') == base + rel
            assert p['name']['cs'] in el('h1').inner_text()
            eng = el('[lang=en]#en')
            assert p['name']['en'] in eng.inner_text()
            metadata = json.loads(el('script[type="application/ld+json"]').text_content())
            assert metadata['identifier'] == i and metadata['@type'] == 'Product' and (not {'offers', 'aggregateRating', 'review'} & metadata.keys())
            if i in held:
                assert not eng.locator('dl dt').count(), i
                assert 'check' in eng.inner_text().lower() or 'conflict' in eng.inner_text().lower(), i
            else:
                for lang, table in [('cs', el('main > dl')), ('en', eng.locator('dl'))]:
                    cells = table.locator('dt').evaluate_all("es=>es.map(dt=>{const dd=dt.nextElementSibling;const a=dd.querySelector('a');return [dt.textContent,dd.childNodes[0].textContent.trim(),document.getElementById(a.hash.slice(1))?.querySelector('a')?.href]})")
                    assert len(cells) == len(p['facts']), (i, lang)
                    for f,(label,amount,href) in zip(p['facts'], cells):
                        unit = 'billion CFU' if lang == 'en' and f['unit'] == 'mld. CFU' else f['unit']
                        assert label == f['label'][lang] and amount.endswith(' ' + unit), (i,f,amount)
                        number = amount[:-len(unit)-1].lstrip('≥ ').replace(',', '.')
                        assert float(number)==f['amount'] and amount.startswith('≥')==(f.get('qualifier')=='minimum'), (i,f,amount)
                        source = next(src for src in p['sources'] if src['id']==f['sourceId'])
                        assert href==source['url'] and f['sourceField'] in source['supports'], (i,f,href)

            sources = eng.locator('a[href^=https]').evaluate_all('as=>as.map(a=>a.href)')
            assert {s['url'] for s in p['sources']} <= set(sources), (i, sources)
        print('  no-JS directory + 60 distinct bilingual label pages; canonical, sitemap, sources, JSON-LD, 7 holds, 155 source-linked label facts × 2 locales')
with sync_playwright() as pw:
    browser = pw.chromium.launch(**{'executable_path': a.executable} if a.executable else {})
    print('Chromium', browser.version, flush=True)
    for run in (index, facts, search, filters, sort, a11y, backup, offline, seo):
        if a.only and run.__name__ not in a.only:
            continue
        try:
            run()
            print('PASS', run.__name__, flush=True)
            checked.append(run.__name__)
        except Exception as e:
            print('FAIL', run.__name__, str(e)[:800], flush=True)
            failed.append(run.__name__)
    browser.close()
    s.shutdown()
    s.server_close()
print(f"{len(checked)} passed; {len(failed)} failed: {', '.join(failed) or 'none'}")
raise SystemExit(bool(failed))
