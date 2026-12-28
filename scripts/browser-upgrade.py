"""Upgrade an isolated loopback origin from a previous release to this tree."""
import json
from argparse import ArgumentParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect

parser = ArgumentParser()
parser.add_argument("baseline", type=Path)
parser.add_argument("--executable")
args = parser.parse_args()
current = Path(__file__).resolve().parents[1]
assert (args.baseline / "index.html").is_file()
baseline_version = json.loads((args.baseline / "package.json").read_text())["version"]
assert baseline_version in {"4.9.0", "5.0.0", "5.0.1", "5.0.2", "5.0.3", "5.0.4", "5.0.5"}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, request, address, server):
        super().__init__(request, address, server, directory=str(server.root))

    def do_GET(self):
        if self.path != "/service-worker.js" or not self.server.test_update:
            return super().do_GET()
        # A distinct test cache lets V5 receive an update without changing files on disk.
        worker = (current / "service-worker.js").read_text().replace("'5.0.6'", "'5.0.6-test'")
        data = worker.encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/javascript")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, fmt, *values):
        if "404" in str(values):
            print(fmt, values)


with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server, sync_playwright() as pw:
    server.test_update = False
    server.root = args.baseline.resolve()
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"
    context = pw.chromium.launch_persistent_context("", executable_path=args.executable, viewport={"width": 1440, "height": 900}, locale="cs-CZ")
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append((m.text,m.location)) if m.type == "error" else None)
    page.goto(url)
    page.wait_for_function("() => !!navigator.serviceWorker.controller")
    assert page.evaluate("SG.constants.VERSION") == baseline_version
    if baseline_version in {"5.0.2", "5.0.3", "5.0.4", "5.0.5"}:
        first = page.locator('.sg-product-card[data-record="gb-creatine-500g"]')
        first.locator('summary').click()
        first.locator('.sg-reference-detail[data-id="1"]').click()
        page.locator('#m-toggle-btn').click()
    else:
        page.locator(".sg-ingredient-card .sg-icon-action--primary").first.click()
        page.locator("#ui-view-products").click()
    page.locator("[data-action=addProduct]").first.click()
    page.locator("[data-routine-toggle]").first.click()
    page.locator("#btn-txt-save").click()
    page.locator("#dialog-input").fill("Plán A")
    page.locator("#dialog-confirm").click()
    expect(page.locator("#saved-profiles-list")).to_contain_text("Plán A")
    snapshot = "() => [SG.state.stack, SG.state.productStack, SG.state.routine, SG.state.savedStacks, SG.state.lang]"
    before = page.evaluate(snapshot)
    server.root = current
    page.evaluate("async () => { const r = await navigator.serviceWorker.ready; await r.update() }")
    expect(page.locator("#app-update-button")).to_be_visible(timeout=30000)
    assert page.evaluate("SG.constants.VERSION") == baseline_version
    with page.expect_navigation():
        page.locator("#app-update-button").press("Enter")  # 4.9 banner can sit below the stack.
    page.wait_for_function("() => window.SG?.constants?.VERSION === '5.0.6'")
    assert page.evaluate(snapshot) == before
    expect(page.locator("#stack-count")).to_have_text("2")
    expect(page.locator("#saved-profiles-list")).to_contain_text("Plán A")
    caches = page.evaluate("caches.keys()")
    assert len(caches) == 1 and caches[0].endswith("5.0.6-compact"), caches
    cdp = context.new_cdp_session(page)
    cdp.send("Page.enable")
    manifest = cdp.send("Page.getAppManifest")
    assert not manifest["errors"], manifest["errors"]
    checks = cdp.send("Page.getInstallabilityErrors")
    print("Chromium installability", checks)
    assert not checks["installabilityErrors"]
    page.set_viewport_size({"width": 320, "height": 700})
    expect(page.locator("#app-update-notice")).to_be_hidden()
    server.test_update = True
    page.evaluate("async () => { const r = await navigator.serviceWorker.ready; await r.update() }")
    expect(page.locator("#app-update-button")).to_be_visible(timeout=30000)
    page.locator("#mobile-stack-fab").click(trial=True)
    with page.expect_navigation():
        page.locator("#app-update-button").click()
    page.wait_for_function("() => window.SG?.state?.productStack?.length === 1")
    assert page.evaluate(snapshot) == before
    expect(page.locator("#app-update-notice")).to_be_hidden()
    caches = page.evaluate("caches.keys()")
    assert len(caches) == 1 and caches[0].endswith("5.0.6-test-compact"), caches
    print("PASS V5 mobile update notice and click with a synthetic successor worker")
    server.shutdown()
    server.server_close()
    page.reload()
    assert page.evaluate(snapshot) == before
    assert page.goto(url + "privacy.html").ok
    assert page.locator("body").inner_text().strip()
    assert not errors, errors
    print(f"PASS {baseline_version} to 5.0.6-compact, plan, routine, profile, cache cleanup, offline reload and privacy")
    context.close()
