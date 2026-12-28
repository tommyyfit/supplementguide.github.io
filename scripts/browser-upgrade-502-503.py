#!/usr/bin/env python3
"""Exercise the actual PWA upgrade between two supplied, unmodified checkouts on one loopback origin."""
from argparse import ArgumentParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import json
p = ArgumentParser(description=__doc__)
p.add_argument('baseline', type=Path)
p.add_argument('candidate', type=Path)
p.add_argument('--executable')
a = p.parse_args()
old, new = (a.baseline.resolve(), a.candidate.resolve())
assert [json.loads((d / 'package.json').read_text())['version'] for d in [old, new]] == ['5.0.2', '5.0.3']

class Source(SimpleHTTPRequestHandler):

    def __init__(self, req, addr, server):
        super().__init__(req, addr, server, directory=str(server.tree))

    def log_message(self, *args):
        pass
with ThreadingHTTPServer(('127.0.0.1', 0), Source) as s, sync_playwright() as pw:
    s.tree = old
    Thread(target=s.serve_forever, daemon=True).start()
    b = pw.chromium.launch(**{'executable_path': a.executable} if a.executable else {})
    c = b.new_context(viewport={'width': 1400, 'height': 920}, locale='cs-CZ', reduced_motion='reduce')
    pg = c.new_page()
    pg.set_default_timeout(12000)
    pg.goto('http://127.0.0.1:%s/' % s.server_port)
    pg.wait_for_function('!!navigator.serviceWorker.controller')
    assert pg.evaluate('SG.constants.VERSION') == '5.0.2'
    card = pg.locator('[data-record="gb-creatine-500g"]')
    card.locator('[data-action=addProduct]').click()
    card.locator('details > summary').click()
    card.locator('[data-action=detail]').first.click()
    pg.locator('#m-toggle-btn').click()
    pg.locator('[data-routine-toggle]').first.click()
    pg.locator('#btn-txt-save').click()
    pg.locator('#dialog-input').fill('Independent QA fixture')
    pg.locator('#dialog-confirm').click()
    expect(pg.locator('#saved-profiles-list')).to_contain_text('Independent QA fixture')
    snap = '() => [SG.state.stack,SG.state.productStack,SG.state.routine,SG.state.savedStacks,SG.state.lang]'
    before = pg.evaluate(snap)
    assert len(before[0]) == len(before[1]) == 1 and before[2]['logs'] and before[3]
    s.tree = new
    pg.evaluate('async()=>{const r=await navigator.serviceWorker.ready;await r.update()}')
    button = pg.locator('#app-update-button')
    expect(button).to_be_visible(timeout=30000)
    assert pg.evaluate('SG.constants.VERSION') == '5.0.2'
    with pg.expect_navigation():
        button.press('Enter')
    pg.wait_for_function("window.SG?.constants?.VERSION==='5.0.3'")
    assert pg.evaluate(snap) == before
    expect(pg.locator('#saved-profiles-list')).to_contain_text('Independent QA fixture')
    expect(pg.locator('#stack-count')).to_have_text('2')
    c.set_offline(True)
    r = pg.reload()
    assert r.ok and r.from_service_worker
    expect(pg.locator('.sg-product-card')).to_have_count(60)
    assert pg.evaluate(snap) == before
    print('PASS real 5.0.2 → 5.0.3 PWA: waiting update and user confirmation, saved product + ingredient plan, routine history, profile, language, offline reload.', b.version)
    b.close()
    s.shutdown()
