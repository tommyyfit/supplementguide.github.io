"""Browser acceptance against a local or preview HTTP(S) URL. Uses only synthetic data."""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser()
parser.add_argument('url')
parser.add_argument('--browser', choices=['chromium','firefox','webkit'], default='chromium')
parser.add_argument('--screenshots', default='browser-smoke-output')
args = parser.parse_args()
output = Path(args.screenshots)
output.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = getattr(p, args.browser).launch()
    for width, height, locale in [(1440,900,'en-US'),(390,844,'cs-CZ'),(320,700,'en-US')]:
        context = browser.new_context(viewport={'width': width, 'height': height}, locale=locale, accept_downloads=True)
        page = context.new_page()
        page.set_default_timeout(15000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(args.url, wait_until='load')
        cards = page.locator('.sg-ingredient-card')
        expect(cards).to_have_count(57)
        expect(page.locator('html')).to_have_attribute('lang','cs' if locale.startswith('cs') else 'en')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), 'Horizontal overflow'
        page.screenshot(path=str(output / f'library-{width}.png'))
        page.locator('#lang-toggle').click()
        page.locator('#search-input').fill('creatine')
        page.wait_for_function("document.querySelectorAll('.sg-ingredient-card').length > 0 && document.querySelectorAll('.sg-ingredient-card').length < 57")
        cards.first.locator('.sg-icon-action--primary').click()
        page.locator('#search-clear').click()
        expect(cards).to_have_count(57)
        page.locator('#ui-view-products').click()
        expect(page.locator('.sg-product-card')).to_have_count(60)
        page.locator('.sg-add-plan-button').first.click()
        page.wait_for_function('SG.state.stack.length === 1 && SG.state.productStack.length === 1')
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
        page.wait_for_function('SG.state.stack.length === 1')
        if width < 1024:
            page.locator('.stack-close-btn').click()
        page.locator('#settings-toggle').click()
        expect(page.locator('#settings-dialog')).to_be_visible()
        page.locator('#settings-close').click()
        # The app shell must survive an offline reload after installation.
        page.wait_for_function('!!navigator.serviceWorker.controller')
        context.set_offline(True)
        page.reload(wait_until='load')
        page.wait_for_function('window.SG && SG.state.stack.length === 1 && SG.state.productStack.length === 1')
        assert page.evaluate('Object.values(SG.state.routine.logs).some(x => x.completed.length === 1)')
        assert page.evaluate('Object.values(SG.state.routine.entries).some(x => x.slot === "evening")')
        assert not errors, errors
        context.close()
        print(f'PASS {args.browser} {width}x{height} {locale}: catalogue, locale, search, stack, routine, backup, cancel import, settings, offline')
    browser.close()
