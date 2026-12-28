"""Browser acceptance against a local or preview HTTP(S) URL. Uses only synthetic data."""
import argparse
import atexit
import json
import subprocess
import sys
import time
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import urlopen
from urllib.error import URLError
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser()
parser.add_argument('url')
parser.add_argument('--executable', help='Optional path to an installed browser executable')
parser.add_argument('--browser', choices=['chromium','firefox','webkit'], default='chromium')
parser.add_argument('--screenshots', default='browser-smoke-output')
parser.add_argument('--local-root', type=Path, help='Serve this directory on the loopback URL and stop its origin for the offline test.')
args = parser.parse_args()
output = Path(args.screenshots)
output.mkdir(parents=True, exist_ok=True)
def stop_origin(process):
    if process.poll() is None:
        process.terminate()
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait(timeout=5)

def start_origin():
    address = urlsplit(args.url)
    if address.scheme != 'http' or address.hostname != '127.0.0.1' or not address.port or address.path not in ('', '/'):
        parser.error('--local-root requires http://127.0.0.1:PORT/')
    process = subprocess.Popen(
        [sys.executable, '-m', 'http.server', str(address.port), '--bind', '127.0.0.1',
         '--directory', str(args.local_root.resolve())],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    atexit.register(stop_origin, process)
    for _ in range(100):
        if process.poll() is not None:
            raise RuntimeError('Local origin exited before startup')
        try:
            with urlopen(args.url, timeout=1) as response:
                if response.status == 200 and process.poll() is None:
                    return process
        except (URLError, OSError):
            pass
        time.sleep(0.1)
    stop_origin(process)
    raise RuntimeError('Local origin did not start')

with sync_playwright() as p:
    browser = getattr(p, args.browser).launch(executable_path=args.executable)
    for width, height, locale in [(1440,900,'en-US'),(390,844,'cs-CZ'),(320,700,'en-US')]:
        origin = start_origin() if args.local_root else None
        context = browser.new_context(viewport={'width': width, 'height': height}, locale=locale, accept_downloads=True)
        page = context.new_page()
        page.set_default_timeout(15000)
        errors = []
        page.on('console', lambda msg: errors.append((msg.text, msg.location)) if msg.type == 'error' else None)
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('requestfailed', lambda req: print('Request failed', req.url, req.failure))
        page.goto(args.url, wait_until='load')
        expect(page.locator('.sg-product-card')).to_have_count(60)
        # Category discovery stays visible even when the remaining mobile filters
        # are collapsed. Each group covers exactly its own matching products.
        expect(page.locator('.sg-category-heading')).to_have_count(10)
        expect(page.locator('#category-filters .sg-category-tile')).to_have_count(11)
        assert page.evaluate('''() => [...document.querySelectorAll('#category-filters .sg-category-tile')].every(button => {
            const count = button.dataset.cat === 'All' ? window.supplementProducts.length :
                window.supplementProducts.filter(p=>p.category === button.dataset.cat).length;
            return parseInt(button.querySelector('.sg-category-tile__count').textContent, 10) === count;
        })'''), 'Incorrect catalogue category counts'
        expect(page.locator('#category-filters [data-cat="Síla"]')).to_be_visible()
        assert page.evaluate('''() => {
            const rows = [...document.querySelector('#product-grid').children];
            let current = null, count = 0, expected = 0;
            for (const row of rows) {
                if (row.classList.contains('sg-category-heading')) {
                    if (current && count !== expected) return false;
                    current = row.dataset.category;
                    expected = parseInt(row.querySelector('.sg-category-heading__count').textContent, 10);
                    count = 0;
                } else {
                    if (row.dataset.category !== current) return false;
                    count++;
                }
            }
            return count === expected;
        }'''), 'Incorrect category grouping'
        page.locator('#category-filters [data-cat="Síla"]').click()
        expect(page.locator('.sg-category-heading')).to_have_count(1)
        expect(page.locator('.sg-category-heading')).to_have_attribute('data-category','Síla')
        assert page.evaluate("SG.products.getFilteredProducts().every(p => p.category === 'Síla')")
        expect(page.locator('#category-results-jump')).to_have_text('4 / 60 ↓')
        expect(page.locator('#category-results-jump')).to_have_attribute('href','#product-grid')
        expect(page.locator('#active-catalog-filters [data-clear-filter="category"]')).to_be_visible()
        page.locator('#active-catalog-filters [data-clear-filter="category"]').click()
        expect(page.locator('#active-catalog-filters')).to_be_hidden()
        expect(page.locator('.sg-product-card')).to_have_count(60)
        expect(page.locator('.sg-category-heading')).to_have_count(10)
        assert page.evaluate("new Set([...document.querySelectorAll('.sg-category-heading')].map(e=>getComputedStyle(e).color)).size === 10"), 'Categories are not visually differentiated'
        expect(page.locator('#library-ingredient-stat')).to_be_hidden()
        assert page.evaluate("document.querySelector('#catalog-toolbar').getBoundingClientRect().bottom <= document.querySelector('.sg-product-card').getBoundingClientRect().top + 1"), 'Toolbar overlaps products'
        if width < 768:
            page.locator('#product-filters summary').click()
        else:
            expect(page.locator('#product-filters')).to_have_attribute('open','')
        page.locator('#product-source-filter').select_option('conflict')
        expect(page.locator('.sg-product-card')).to_have_count(7)
        expect(page.locator('#product-filter-count')).to_have_text('1')
        expect(page.locator('#active-catalog-filters [data-clear-filter="source"]')).to_be_visible()
        assert page.locator('.sg-product-warning p.is-source-conflict').count() == 7
        page.locator('#active-catalog-filters [data-clear-filter="source"]').click()
        expect(page.locator('.sg-product-card')).to_have_count(60)
        expect(page.locator('#product-source-filter')).to_have_value('all')
        page.locator('#product-type-filter').select_option('food')
        assert page.evaluate("SG.products.getFilteredProducts().length > 0 && SG.products.getFilteredProducts().every(p => p.productType === 'food')")
        page.locator('#catalog-reset').click()
        page.locator('#sort-select').select_option('za')
        expect(page.locator('.sg-category-heading')).to_have_count(0)
        assert page.evaluate("SG.products.getFilteredProducts().map(p=>p.name[SG.state.lang]).every((v,i,a)=>!i||a[i-1].localeCompare(v,SG.state.lang)>=0)")
        page.locator('#sort-select').select_option('recommended')
        expect(page.locator('.sg-category-heading')).to_have_count(10)
        if width < 768:
            page.locator('#product-filters summary').click()
        else:
            expect(page.locator('#product-filters')).to_have_attribute('open','')
        page.screenshot(path=str(output / f'products-{width}.png'))
        expect(page.locator('#ui-view-ingredients')).to_have_count(0)
        expect(page.locator('.sg-ingredient-card')).to_have_count(0)
        expect(page.locator('html')).to_have_attribute('data-catalog-layout','grid')
        expect(page.locator('.sg-card-hero')).to_have_count(60)
        page.locator('button[data-catalog-layout="list"]').click()
        expect(page.locator('html')).to_have_attribute('data-catalog-layout','list')
        expect(page.locator('.sg-card-hero')).to_have_count(0)
        page.locator('button[data-catalog-layout="grid"]').click()
        expect(page.locator('html')).to_have_attribute('data-catalog-layout','grid')
        expect(page.locator('html')).to_have_attribute('lang','cs' if locale.startswith('cs') else 'en')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), 'Horizontal overflow'
        page.screenshot(path=str(output / f'library-{width}.png'))
        assert page.locator('header.glass-header').inner_text().find('V4.6.4') == -1
        if width >= 1024:
            page.evaluate("window.scrollTo(0,document.documentElement.scrollHeight)")
            expect(page.locator('#stack-return')).to_be_visible()
            page.locator('#stack-return').click()
            page.wait_for_function('() => window.scrollY < 10')
        target_lang = 'en' if locale.startswith('cs') else 'cs'
        language = page.locator(f'#lang-toggle button[data-language="{target_lang}"]')
        language.click()
        expect(language).to_have_attribute('aria-pressed', 'true')
        expect(page.locator('html')).to_have_attribute('lang', target_lang)
        language.press('ArrowLeft' if target_lang == 'en' else 'ArrowRight')
        expect(language).to_have_attribute('aria-pressed', 'false')
        language.click()
        page.reload()
        expect(page.locator('html')).to_have_attribute('lang', target_lang)
        expect(language).to_have_attribute('aria-pressed', 'true')
        page.locator('#search-input').fill('creatine')
        page.wait_for_function("() => document.querySelectorAll('.sg-product-card').length > 0 && document.querySelectorAll('.sg-product-card').length < 60")
        page.locator('#search-clear').click()
        expect(page.locator('.sg-product-card')).to_have_count(60)
        # Legacy ingredient detail remains available from an eligible product;
        # verify a real legacy plan can still be saved, not an artificial fixture.
        first = page.locator('.sg-product-card[data-record="gb-creatine-500g"]')
        first.locator('summary').click()
        expect(first.locator('.sg-product-card__serving')).to_be_visible()
        first.locator('.sg-reference-detail[data-id="1"]').click()
        expect(page.locator('#m-toggle-btn')).to_be_visible()
        page.locator('#m-toggle-btn').click()
        page.wait_for_function('() => SG.state.stack.length === 1')
        expect(page.locator('#product-grid')).to_be_visible()
        page.locator('[data-action=addProduct]').first.click()
        page.wait_for_function('() => SG.state.stack.length === 1 && SG.state.productStack.length === 1')
        expect(page.locator('#stack-count')).to_have_text('2')
        expect(page.locator('#product-stack-list > div')).to_have_count(1)
        page.wait_for_function('() => !!navigator.serviceWorker.controller')
        expect(page.locator('#app-update-notice')).to_be_hidden()
        if width < 1024:
            page.locator('#mobile-stack-fab').click()
        check = page.locator('[data-routine-toggle]').first
        check.click()
        expect(page.locator('#routine-progress-percent')).to_have_text('50%')
        key = check.get_attribute('data-routine-toggle')
        page.locator(f'[data-routine-slot="{key}"]').select_option('evening')
        expect(page.locator(f'[data-routine-slot="{key}"]')).to_have_value('evening')
        page.screenshot(path=str(output / f'routine-{width}.png'))
        with page.expect_download() as downloaded:
            page.locator('#btn-txt-backup').click()
        backup = json.loads(Path(downloaded.value.path()).read_text())
        assert len(backup['stack']) == 1 and len(backup['productStack']) == 1
        assert any(len(x['completed']) == 1 for x in backup['routine']['logs'].values())
        # Importing a different plan must offer cancellation without changing the existing list.
        changed = {'stack': [], 'productStack': backup['productStack']}
        page.locator('#json-import-input').set_input_files({'name':'changed.json','mimeType':'application/json','buffer':json.dumps(changed).encode()})
        expect(page.locator('#dialog-confirm')).to_be_visible()
        page.locator('#dialog-cancel').click()
        page.wait_for_function('() => SG.state.stack.length === 1')
        if width < 1024:
            page.locator('.stack-close-btn').click()
        page.locator('#settings-toggle').click()
        expect(page.locator('#settings-dialog')).to_be_visible()
        expect(page.locator('#settings-version')).to_have_text('V5.0.6')
        assert page.evaluate("document.querySelector('#settings-version').getBoundingClientRect().bottom <= document.querySelector('.sg-settings-header').getBoundingClientRect().bottom"), 'Version is not in the settings heading'
        expect(page.locator('.sg-setting-section .sg-setting-icon svg')).to_have_count(5)
        expect(page.locator('button[data-theme-mode="system"] svg')).to_have_count(1)
        page.screenshot(path=str(output / f'settings-{width}.png'))
        assert page.locator('header #install-app-btn').count() == 0
        expect(page.locator('#settings-app-section #install-app-btn')).to_have_count(1)
        expect(page.locator('#settings-app-title')).to_have_text('Application' if locale.startswith('cs') else 'Aplikace')
        page.locator('#settings-install-help summary').click()
        expect(page.locator('#settings-install-instructions')).to_be_visible()
        # Exercise the event-driven install UI without claiming an OS installation.
        page.evaluate("""() => {
            const event = new Event('beforeinstallprompt', {cancelable: true});
            event.prompt = async () => {};
            event.userChoice = Promise.resolve({outcome: 'dismissed'});
            window.dispatchEvent(event);
        }""")
        expect(page.locator('#install-app-btn')).to_be_visible()
        page.locator('#install-app-btn').click()
        expect(page.locator('#install-app-btn')).to_be_hidden()
        expect(page.locator('#settings-install-instructions')).to_be_visible()
        page.locator('button[data-ui-density="compact"]').click()
        expect(page.locator('html')).to_have_attribute('data-ui-density', 'compact')
        page.locator('button[data-font-scale="large"]').click()
        expect(page.locator('html')).to_have_attribute('data-font-scale', 'large')
        assert page.evaluate("parseFloat(getComputedStyle(document.documentElement).fontSize)") >= 18
        with page.expect_download() as full_download:
            page.locator('#settings-backup').click()
        full_backup = json.loads(Path(full_download.value.path()).read_text())
        assert full_backup['backupVersion'] == 1 and full_backup['preferences']['density'] == 'compact'
        assert 'savedStacks' in full_backup
        page.locator('button[data-font-scale="normal"]').click()
        page.locator('button[data-ui-density="comfortable"]').click()
        page.locator('#json-import-input').set_input_files({'name':'full.json','mimeType':'application/json','buffer':json.dumps(full_backup).encode()})
        expect(page.locator('#dialog-confirm')).to_be_visible()
        page.locator('#dialog-cancel').click()
        expect(page.locator('html')).to_have_attribute('data-ui-density', 'comfortable')
        page.locator('#json-import-input').set_input_files({'name':'full.json','mimeType':'application/json','buffer':json.dumps(full_backup).encode()})
        expect(page.locator('#dialog-confirm')).to_be_visible()
        page.locator('#dialog-confirm').click()
        expect(page.locator('html')).to_have_attribute('data-ui-density', 'compact')
        expect(page.locator('html')).to_have_attribute('data-font-scale', 'large')
        page.locator('button[data-font-scale="normal"]').click()
        page.locator('button[data-ui-density="comfortable"]').click()
        page.locator('button[data-theme-mode="dark"]').click()
        expect(page.locator('html')).to_have_class(__import__('re').compile(r'\bdark\b'))
        page.locator('button[data-theme-mode="system"]').click()
        page.locator('#settings-close').click()
        page.locator('#footer-settings').click()
        expect(page.locator('#settings-dialog')).to_be_visible()
        page.locator('#settings-close').click()
        expect(page.locator('#footer-settings')).to_be_focused()
        if width >= 1024:
            page.evaluate("window.scrollTo(0,document.documentElement.scrollHeight)")
            expect(page.locator('#stack-return')).to_be_visible()
            assert page.evaluate("""() => {
                const a=document.querySelector('.sg-footer-bottom a').getBoundingClientRect();
                const b=document.querySelector('#stack-return').getBoundingClientRect();
                return a.right<=b.left || a.left>=b.right || a.bottom<=b.top || a.top>=b.bottom;
            }"""), 'Floating plan button covers footer link'
        page.screenshot(path=str(output / f'footer-{width}.png'))
        page.locator('#footer-updates').click()
        expect(page.locator('#updates-content')).to_be_visible()
        expect(page.locator('#updates-body h3').first).not_to_contain_text('4.6.4')
        page.locator('#updates-close').click()
        expect(page.locator('#updates-modal')).to_be_hidden()
        # Footer opens the dedicated static list, not a fragile relative folder route.
        page.locator('#footer-product-list').click()
        expect(page.locator('.directory-brand .directory a')).to_have_count(60)
        expect(page.locator('.directory-category')).to_have_count(60)
        expect(page.locator('.directory-brand')).to_have_count(2)
        page.locator('.directory-primary').click()
        expect(page.locator('.sg-product-card')).to_have_count(60)
        assert page.evaluate('SG.state.stack.length === 1 && SG.state.productStack.length === 1')
        # The app shell must survive an offline reload after installation.
        page.wait_for_function('() => !!navigator.serviceWorker.controller')
        # WebKit's setOffline emulation breaks service-worker responses:
        # https://github.com/microsoft/playwright/issues/42775
        # Stop the actual origin instead in CI, for every engine. A direct
        # network request must fail before reloading the controlled page.
        if origin is not None:
            stop_origin(origin)
            try:
                with urlopen(args.url, timeout=2):
                    raise AssertionError('Origin still reachable')
            except (URLError, OSError):
                pass
        else:
            context.set_offline(True)
        page.reload(wait_until='load')
        page.wait_for_function('() => window.SG && SG.state.stack.length === 1 && SG.state.productStack.length === 1')
        assert page.evaluate('Object.values(SG.state.routine.logs).some(x => x.completed.length === 1)')
        assert page.evaluate('Object.values(SG.state.routine.entries).some(x => x.slot === "evening")')
        # The exact footer link still opens the dedicated directory offline.
        page.locator('#footer-product-list').click()
        expect(page.locator('.directory-brand .directory a')).to_have_count(60)
        expect(page.locator('.directory-category')).to_have_count(60)
        expect(page.locator('.directory-brand')).to_have_count(2)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
        # Playwright's screenshot helper injects inline styles in WebKit.
        # Keep the directory's strict CSP and all functional/console assertions.
        if args.browser == 'chromium':
            page.screenshot(path=str(output / f'directory-{width}.png'))
        page.locator('.directory-primary').click()
        expect(page.locator('.sg-product-card')).to_have_count(60)
        assert page.evaluate('SG.state.stack.length === 1 && SG.state.productStack.length === 1')
        assert not errors, errors
        context.close()
        print(f'PASS {args.browser} {width}x{height} {locale}: catalogue, locale, search, stack, routine, backup, cancel import, settings, offline')
    browser.close()
