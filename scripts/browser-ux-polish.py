"""Run the Supplement Guide mobile UX acceptance test on a local checkout.

Requires Python Playwright and an installed browser; no hosted endpoint or live data.
Example (from the checkout root):
  python scripts/browser-ux-polish.py . --out /tmp/sg-ux-results
Use --browser chromium|firefox|webkit and optionally --executable PATH.
Outputs PNG screenshots and a JSON report. Any failed assertion exits nonzero.
The specified output directory is for temporary artifacts, not for tracked files.
"""
import argparse, functools, json, re, threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
class Silent(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("root",type=Path); parser.add_argument("--browser",default="chromium",choices=["chromium","firefox","webkit"])
    parser.add_argument("--executable"); parser.add_argument("--out",required=True,type=Path)
    args=parser.parse_args(); assert (args.root/'index.html').is_file()
    args.out.mkdir(exist_ok=True,parents=True)
    srv=ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Silent,directory=str(args.root.resolve())))
    threading.Thread(target=srv.serve_forever,daemon=True).start(); origin=f"http://127.0.0.1:{srv.server_port}"
    rows=[]; failures=[]
    def record(label,ok,details):
        rows.append(dict(label=label,ok=bool(ok),details=details))
        if not ok: failures.append(label)
    try:
        with sync_playwright() as pw:
            browser=getattr(pw,args.browser).launch(executable_path=args.executable)
            data={"engine":args.browser,"version":browser.version,"checks":rows}
            for w,h in ((320,700),(390,844),(430,932)):
                ctx=browser.new_context(viewport={"width":w,"height":h},locale="cs-CZ",reduced_motion="reduce",has_touch=True)
                p=ctx.new_page(); p.set_default_timeout(5000); errors=[]
                p.on("pageerror",lambda e: errors.append(str(e)))
                # Track real WAAPI effects from the app; do not mock animation results.
                p.add_init_script("""(() => {window.__qaEffects=[];const a=Element.prototype.animate;if(a){Element.prototype.animate=function(...args){window.__qaEffects.push(this.id || this.className);return a.apply(this,args)}}})();""")
                def result(key,ok,details): record(f"{w}/{key}",ok,details)
                def layout(key):
                    v=p.evaluate("() => [document.documentElement.clientWidth,document.documentElement.scrollWidth,innerWidth]")
                    result("layout-"+key,v[0]==v[2] and v[1]<=v[0]+1,v)
                def rect(selector): return p.locator(selector).first.bounding_box()
                try:
                    p.goto(origin); p.evaluate("SG.state.catalogView='ingredients'; SG.renderCatalog()"); expect(p.locator('.sg-ingredient-card')).to_have_count(57)
                    expect(p.locator('html')).to_have_attribute('lang','cs')
                    layout('initial'); p.screenshot(path=str(args.out/f"{w}-library.png"))
                    result('reduce-detected',p.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"),'reduce')
                    csbtn=p.locator('#lang-toggle button[data-language=cs]')
                    btnRect=rect('#lang-toggle button[data-language=cs]')
                    result("language-touch-44", min(btnRect['width'],btnRect['height'])>=44, btnRect)
                    p.locator('[data-action=toggle]').first.click(); expect(p.locator('#stack-count')).to_have_text('1')
                    p.locator('#mobile-stack-fab').click(); expect(p.locator('#mobile-stack-overlay')).to_have_attribute("aria-hidden","false")
                    expect(p.locator('#btn-txt-backup')).to_be_visible()
                    txt=p.locator('#btn-txt-backup').inner_text(); result("backup-cs",bool(re.search("záloh",txt,re.I)),txt)
                    layout('stack'); p.screenshot(path=str(args.out/f"{w}-stack.png"))
                    p.locator('#mobile-stack-overlay .stack-close-btn').click(); expect(p.locator('#mobile-stack-fab')).to_be_focused()
                    p.locator('#settings-toggle').click(); expect(p.locator('#settings-dialog')).to_be_visible()
                    expect(p.locator('#settings-title')).to_contain_text('Nastavení'); expect(p.locator('#settings-backup')).to_contain_text(re.compile("záloh",re.I))
                    p.locator('button[data-font-scale=large]').click(); layout('settings-large'); p.screenshot(path=str(args.out/f"{w}-settings.png"))
                    p.locator('#settings-close').click(); layout('library-large')
                    p.locator("#lang-toggle button[data-language=en]").click(); expect(p.locator('html')).to_have_attribute('lang','en')
                    p.locator("#settings-toggle").click(); expect(p.locator('#settings-title')).to_have_text('Settings'); expect(p.locator('#settings-backup')).to_contain_text('backup',ignore_case=True); p.locator("#settings-close").click()
                    p.locator('#mobile-stack-fab').click(); entxt=p.locator('#btn-txt-backup').inner_text()
                    result('backup-en',bool(re.search('back.?up',entxt,re.I)),entxt)
                    close=p.locator('#mobile-stack-overlay .stack-close-btn'); result('stack-en-close',bool(re.search('close',close.get_attribute('aria-label') or '',re.I)),close.get_attribute('aria-label')); close.click()
                    p.evaluate("SG.state.catalogView='products'; SG.state.category='All'; SG.renderCatalog(); SG.renderCompareBar()"); expect(p.locator('.sg-product-card')).to_have_count(60); layout('products-large')
                    p.evaluate("SG.state.catalogView='ingredients'; SG.state.category='All'; SG.renderCatalog(); SG.renderCompareBar()"); expect(p.locator('.sg-ingredient-card')).to_have_count(57)
                    p.reload(); expect(p.locator('html')).to_have_attribute('lang','en'); expect(p.locator('#stack-count')).to_have_text('1')
                    p.locator('#settings-toggle').click(); expect(p.locator('button[data-font-scale=large]')).to_have_attribute("aria-pressed","true"); p.locator('#settings-close').click()
                    result('preferences-reload',True,{'lang':'en','large':True,'stack':'1'})
                    p.locator('#lang-toggle button[data-language=cs]').click(); expect(csbtn).to_have_attribute('aria-pressed','true')
                    p.evaluate("SG.state.catalogView='products'; SG.state.category='All'; SG.renderCatalog(); SG.renderCompareBar()"); expect(p.locator('.sg-product-card')).to_have_count(60)
                    p.wait_for_timeout(250)
                    rv=p.evaluate("() => ({waapi:window.__qaEffects,css:document.getAnimations().filter(a=>a.playState==='running' && +(a.effect?.getTiming().duration||0)>10).map(a=>a.id||a.effect.target?.id||a.animationName||'unknown')})")
                    result('reduce-swap-no-effect',not rv['waapi'] and not rv['css'],rv)
                    result('page-errors',not errors,errors)
                except Exception as e: result('interaction',False,str(e).split('Call log:')[0].strip())
                finally: ctx.close()
            # Second context exercises conditional feedback in standard motion mode.
            normal=browser.new_page(viewport={"width":390,"height":844},locale="cs-CZ",reduced_motion="no-preference")
            normal.add_init_script("""(() => {window.__qa=[];const a=Element.prototype.animate;Element.prototype.animate=function(k,o){window.__qa.push({target:this.id||this.className,duration:o?.duration});return a.call(this,k,o)}})();""")
            try:
                normal.goto(origin); normal.evaluate("SG.state.catalogView='ingredients'; SG.renderCatalog()"); expect(normal.locator('.sg-ingredient-card')).to_have_count(57)
                normal.locator('[data-action=toggle]').first.click(); expect(normal.locator('#stack-count')).to_have_text('1')
                normal.wait_for_timeout(250)
                pulse=normal.evaluate('window.__qa'); record('motion/plan-no-flying-decoy',not any(x['target']=='sg-fly' for x in pulse),pulse)
                normal.evaluate('window.__qa=[]'); normal.locator('#lang-toggle button[data-language=en]').click()
                expect(normal.locator('html')).to_have_attribute('lang','en'); normal.wait_for_timeout(250)
                lng=normal.evaluate('window.__qa'); record('motion/language-content-still',not lng,lng)
                normal.evaluate('window.__qa=[]'); normal.evaluate("SG.state.catalogView='products'; SG.state.category='All'; SG.renderCatalog(); SG.renderCompareBar()")
                expect(normal.locator('.sg-product-card')).to_have_count(60); normal.wait_for_timeout(350)
                fx=normal.evaluate('window.__qa.filter(x=>x.target.includes("sg-product-card"))')
                record('motion/real-and-finite-catalogue',0<len(fx)<=6 and all(0<x['duration']<=250 for x in fx),fx)
                still=normal.evaluate('document.getAnimations().filter(a=>a.playState==="running" && a.effect?.target?.closest(".sg-product-card")).length')
                record('motion/cards-settle',still==0,still)
            except Exception as e: record('motion/interaction',False,str(e).split('Call log:')[0].strip())
            finally: normal.close()
            browser.close()
    finally: srv.shutdown(); srv.server_close()
    (args.out/'report.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
    print(json.dumps({"engine":data["version"],"passed":len(rows)-len(failures),"failed":failures},ensure_ascii=False))
    return bool(failures)
if __name__=="__main__": raise SystemExit(main())
