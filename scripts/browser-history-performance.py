"""Measure cold boot and verify on-demand, offline release notes on a local Chromium origin."""
import argparse
import gzip
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--root', type=Path, default=Path('.'))
parser.add_argument('--executable', help='Optional installed Chromium executable')
parser.add_argument('--measure-only', action='store_true', help='Also works on the previous release')
args = parser.parse_args()
root = args.root.resolve()


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def app_ready(page, url):
    page.goto(url, wait_until='load')
    expect(page.locator('.sg-product-card').first).to_be_visible()


def measure(page):
    # These are actual JS, CSS and document paths seen on this cold navigation.
    paths = sorted({'index.html', *[unquote(urlsplit(url).path).lstrip('/') for url in page.evaluate(
        "() => performance.getEntriesByType('resource').map(e => e.name)"
    ) if urlsplit(url).path.endswith(('.js', '.css'))]})
    files = [(root / path).read_bytes() for path in paths]
    return {
        'scope': 'one local navigation, HTML + fetched CSS/JS, no images or worker',
        'requests': len(files), 'source_bytes': sum(map(len, files)),
        'gzip6_reference_bytes': sum(len(gzip.compress(data, compresslevel=6, mtime=0)) for data in files),
        'eager_history': 'updates.js' in paths,
    }


with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=root)) as origin, sync_playwright() as pw:
    Thread(target=origin.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{origin.server_port}/'
    browser = pw.chromium.launch(executable_path=args.executable)
    try:
        # Keep worker installation traffic separate from the page's actual boot graph.
        context = browser.new_context(service_workers='block', locale='en-US')
        page = context.new_page()
        app_ready(page, url)
        result = measure(page)
        print(json.dumps(result, indent=2))
        if not args.measure_only:
            assert not result['eager_history'], 'Release archive fetched before interaction'
            seen = lambda: page.evaluate("localStorage.getItem('sgSeenVersion')")
            version = page.evaluate('SG.constants.VERSION')
            badge = page.locator('#updates-toggle > span:last-child')
            expect(badge).to_be_visible()
            # Hold the single dynamic request until after we inspect the loading UI.
            held = []
            page.route(url + 'updates.js', lambda route: held.append(route))
            page.locator('#updates-toggle').click()
            expect(page.locator('#updates-title')).to_have_text('Release notes')
            expect(page.locator('#updates-body')).to_have_attribute('aria-busy', 'true')
            assert seen() != version and len(held) == 1
            held.pop().continue_()
            expect(page.locator('#updates-body h3').first).to_be_visible()
            expect(badge).to_be_hidden()
            assert seen() == version
            page.reload()
            expect(badge).to_be_hidden()
            context.close()

            # An unavailable history file must not block first render or consume the badge.
            context = browser.new_context(service_workers='block', locale='cs-CZ')
            page = context.new_page()
            page.route(url + 'updates.js', lambda route: route.abort())
            app_ready(page, url)
            page.locator('#updates-toggle').click()
            expect(page.locator('#updates-title')).to_have_text('Historie verzí')
            expect(page.locator('#updates-body')).to_contain_text('Historii se nepodařilo načíst')
            assert seen() != version
            expect(page.locator('#updates-toggle > span:last-child')).to_be_visible()
            context.close()

            # Fresh profile, no prior open: install normally, then open notes on an offline reload.
            context = browser.new_context(locale='cs-CZ')
            page = context.new_page()
            app_ready(page, url)
            page.wait_for_function('!!navigator.serviceWorker.controller')
            context.set_offline(True)
            app_ready(page, url)
            page.locator('#updates-toggle').click()
            expect(page.locator('#updates-body h3').first).to_be_visible()
            assert seen() == version
            context.close()
            print('PASS: cold graph; loading, seen badge, failure localization and installed offline history.')
    finally:
        browser.close()
        origin.shutdown()
