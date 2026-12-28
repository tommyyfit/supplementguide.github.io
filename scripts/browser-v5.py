"""Additional Chromium checks against a local test instance. Uses synthetic data."""
from argparse import ArgumentParser
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

parser = ArgumentParser()
parser.add_argument("url")
parser.add_argument("--executable")
parser.add_argument("--pdf", type=Path, help="Optional path for print-to-PDF output")
args = parser.parse_args()


def assert_layout(page, label):
    sizes = page.evaluate("() => [document.documentElement.scrollWidth,innerWidth]")
    assert sizes[0] <= sizes[1] + 1, (label, sizes)
    assert not page.evaluate("""() => [...document.querySelectorAll('button:enabled,select,input:not([type=hidden])')]
        .filter(el => el.getClientRects().length && !el.closest('[inert]'))
        .filter(el => !el.textContent.trim() && !el.labels?.length &&
                !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby'))
        .map(el => el.outerHTML.slice(0,100))""")


def compare(page, action):
    buttons = page.locator(f'button[data-action="{action}"]')
    buttons.nth(0).click()
    buttons.nth(1).click()
    page.locator('[data-action="openCompare"]').click()
    overlay = page.locator("#compare-modal-overlay")
    expect(overlay.locator("th[scope=col]")).to_have_count(2)
    assert "undefined" not in overlay.inner_text()
    page.keyboard.press("Shift+Tab")
    expect(overlay.locator("button").last).to_be_focused()
    page.keyboard.press("Escape")
    expect(overlay).to_have_count(0)
    expect(page.locator('[data-action="openCompare"]')).to_be_focused()
    page.locator('[data-action="clearCompare"]').click()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.executable)
    page = browser.new_page(viewport={"width": 1440, "height": 900}, locale="en-US", reduced_motion="reduce")
    page.set_default_timeout(10000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto(args.url)
    el = page.locator
    expect(el(".sg-product-card")).to_have_count(60)
    page.evaluate("SG.state.catalogView='ingredients'; SG.state.category='All'; SG.renderCatalog(); SG.renderCompareBar()")
    expect(el(".sg-ingredient-card")).to_have_count(57)
    for mode in ("light", "dark"):
        page.emulate_media(color_scheme=mode)
        page.wait_for_function("dark => document.documentElement.classList.contains('dark') === dark", arg=mode == "dark")
        count = page.evaluate("""async () => {
            const {paths, icon} = await import('./js/shared/icons.js');
            const host = document.createElement('div');
            document.body.append(host);
            for (const id of Object.keys(paths)) {
                host.innerHTML = icon(id);
                const path = host.querySelector('path');
                const b = path.getBBox();
                if (b.x < 0 || b.y < 0 || b.x+b.width > 24 || b.y+b.height > 24 ||
                    !b.width || (id !== 'minus' && !b.height) || !path.getTotalLength() || getComputedStyle(path).stroke === 'none')
                    throw new Error('Bad geometry ' + id + ' ' + JSON.stringify(b));
            }
            host.remove();
            return Object.keys(paths).length;
        }""")
        print(mode, count, "SVG paths")
    page.keyboard.press("Control+k")
    expect(el("#search-input")).to_be_focused()
    el("#search-input").fill("zzzzz-zero")
    expect(el(".sg-ingredient-card")).to_have_count(0)
    el("#search-clear").click()
    el("#category-filters button").nth(1).click()
    assert 0 < el(".sg-ingredient-card").count() < 57
    el('[data-cat="All"]').click()
    el("#sort-select").select_option("az")
    assert page.evaluate("""() => {
        const labels = [...document.querySelectorAll('.sg-ingredient-card__name')].map(e=>e.textContent);
        return labels.length === 57 && labels.every((v,i)=>!i || labels[i-1].localeCompare(v,'en')<=0);
    }""")
    el("#sort-select").select_option("recommended")
    el("button[data-catalog-layout=list]").click()
    expect(el("button[data-catalog-layout=list]")).to_have_attribute("aria-pressed", "true")
    el("[data-action=detail]").first.click()
    expect(el("#m-close-btn")).to_be_focused()
    page.keyboard.press("Escape")
    expect(el("[data-action=detail]").first).to_be_focused()
    el("[data-action=detail]").first.click()
    el("#m-toggle-btn").click()
    expect(el("[data-action=detail]").first).to_be_focused()
    el("[data-action=toggle]").first.click()
    compare(page, "compare")
    el("[data-action=toggle]").first.click()
    el("button[data-catalog-layout=grid]").click()
    page.evaluate("SG.state.catalogView='products'; SG.state.category='All'; SG.renderCatalog(); SG.renderCompareBar()")
    el("[data-brand-filter=vilgain]").click()
    expect(el(".sg-product-card")).to_have_count(30)
    el("[data-brand-filter=all]").click()
    compare(page, "compareProduct")
    card = el('.sg-product-card[data-record="gb-creatine-500g"]')
    card.locator("summary").click()
    card.locator("[data-action=addProduct]").click()
    card.locator("[data-action=increase]").click()
    expect(card.locator("details")).to_have_attribute("open", "")
    expect(card.locator("output")).to_contain_text("1.25")
    expect(el(".sg-product-status.is-conflict")).to_have_count(7)
    expect(el("#stack-count")).to_have_text("2")
    print("PASS search, sorting, filters, keyboard, dialogs, comparisons, serving step")
    el("[data-action=saveStackProfile]").click()
    el("#dialog-input").fill("A & B <test>")
    page.keyboard.press("Enter")
    expect(el("#saved-profiles-list")).to_contain_text("A & B <test>")
    page.reload()
    expect(el("#saved-profiles-list")).to_contain_text("A & B <test>")
    assert page.evaluate("SG.state.productStack[0].servings") == 1.25
    page.evaluate("""() => {
        Object.defineProperty(navigator,'share',{value:undefined});
        Object.defineProperty(navigator,'clipboard',{value:{writeText: async t => {window.copied=t}}});
    }""")
    el("[data-action=shareStack]").click()
    page.wait_for_function("() => window.copied?.includes('#stack=')")
    shared = page.evaluate("window.copied")
    fresh = browser.new_page(locale="en-US")
    fresh.goto(shared)
    expect(fresh.locator("#stack-count")).to_have_text("2")
    assert fresh.evaluate("Object.keys(SG.state.savedStacks).length") == 0
    fresh.close()
    el("[data-action=exportStackText]").click()
    with page.expect_download() as downloaded:
        el("#btn-export-txt").click()
    txt = Path(downloaded.value.path()).read_text()
    assert "Creatine" in txt and "GymBeam" in txt
    page.evaluate("() => {window.print=()=>{window.printed=document.querySelector('#pdf-print-root').cloneNode(true)}}")
    el("[data-action=exportStackText]").click()
    el("#btn-export-pdf").click()
    page.wait_for_function("() => !!window.printed")
    page.evaluate("document.body.appendChild(window.printed)")
    page.emulate_media(media="print")
    expect(el("#pdf-print-root")).to_be_visible()
    expect(el("#pdf-print-root")).to_contain_text("GymBeam")
    assert len(page.pdf(path=args.pdf, format="A4")) > 10000
    page.evaluate("window.printed.remove()")
    page.emulate_media(media="screen")
    print("PASS profile, reload, shared URL, TXT, print content and PDF rendering")
    el("#lang-toggle [data-language=en]").press("Home")
    expect(el("html")).to_have_attribute("lang", "cs")
    expect(el("#lang-toggle [data-language=cs]")).to_be_focused()
    el("#settings-toggle").click()
    el("button[data-font-scale=large]").click()
    el("#settings-close").click()
    for width in (320,390,430,768,1024,1280,1440,1920):
        page.set_viewport_size({"width":width,"height":800})
        for view in ("ingredients","products"):
            page.evaluate("view => {SG.state.catalogView=view; SG.state.category='All'; SG.renderCatalog(); SG.renderCompareBar()}", view)
            assert_layout(page, view)
        el("#settings-toggle").click()
        assert_layout(page, "settings")
        page.keyboard.press("Escape")
        page.evaluate("document.querySelector('#app-update-notice').hidden=false")
        el("#app-update-button").click(trial=True)
        page.evaluate("document.querySelector('#app-update-notice').hidden=true")
        print("PASS large text layout and update hit target", width)
    page.set_viewport_size({"width":390,"height":844})
    el("#mobile-stack-fab").click()
    el("[data-routine-toggle]").first.click()
    expect(el("#routine-progress-percent")).to_have_text("50%")
    page.evaluate("() => {window.print = () => {window.didPrint = true}}")
    el("#routine-print").click()
    assert page.evaluate("window.didPrint")
    page.emulate_media(media="print")
    expect(el("#routine-panel")).to_be_visible()
    expect(el("#catalog-toolbar")).to_be_hidden()
    assert len(page.pdf(format="A4")) > 10000
    page.emulate_media(media="screen")
    el("#mobile-stack-fab").click()
    el("#routine-reset-today").click()
    el("#dialog-confirm").click()
    expect(el("#routine-progress-percent")).to_have_text("0%")
    el("#clear-stack").click()
    el("#dialog-confirm").click()
    expect(el("#stack-count")).to_have_text("0")
    el("#saved-profiles-list button").first.click()
    el("#dialog-confirm").click()
    expect(el("#stack-count")).to_have_text("2")
    el("#saved-profiles-list button").last.click()
    el("#dialog-confirm").click()
    expect(el("#saved-profiles-area")).to_be_hidden()
    print("PASS mobile routine print, reset, clear, profile restore and deletion")
    assert not errors, errors
    browser.close()
