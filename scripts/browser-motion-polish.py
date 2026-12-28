"""Isolated motion regression: run with local Python Playwright and Chromium. Synthetic state only."""
from playwright.sync_api import sync_playwright
import threading, http.server
from functools import partial
from argparse import ArgumentParser
from pathlib import Path
parser = ArgumentParser(description="Exercise actual animation behavior against this isolated checkout")
parser.add_argument("--executable", help="Optional local Chromium executable")
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=args.executable)
 page=b.new_page(viewport={'width':1360,'height':900})
 errors=[]
 page.on('pageerror', lambda e: errors.append(str(e)))
 page.add_init_script("""(() => {
     const a=Element.prototype.animate;
     window.animLog=[]; window.nOrbit=0;
     Element.prototype.animate=function(frames, opts){
       const anim=a.call(this,frames,opts);
       animLog.push({id:this.id,cls:this.className,frames,start:performance.now(),anim});return anim;
     };
     const clear=CanvasRenderingContext2D.prototype.clearRect;
     CanvasRenderingContext2D.prototype.clearRect=function(...args){
       if (this.canvas.className==='sg-orbit') nOrbit++;
       return clear.apply(this,args);
     };
   })()""")
 page.goto(f'http://127.0.0.1:{server.server_port}')
 page.evaluate("SG.state.catalogView='ingredients'; SG.renderCatalog()"); page.wait_for_selector('.sg-ingredient-card')
 l=page.locator
 assert l('.sg-orbit').is_hidden()
 l('[data-action=toggle]').first.click()
 assert l('#stack-count').inner_text()=='1' and not l('.sg-orbit').get_attribute('hidden')
 l('.hero-art').scroll_into_view_if_needed()
 page.wait_for_timeout(120)
 # Second plan change in visible hero without focus moving the viewport.
 l('[data-action=toggle]').nth(1).evaluate('(b)=>b.click()')
 assert l('#stack-count').inner_text()=='2'
 page.wait_for_timeout(480); drawn=page.evaluate('nOrbit'); assert drawn>3, drawn
 page.wait_for_timeout(450); assert page.evaluate('nOrbit')==drawn
 assert l('.sg-fly').count()==0
 print('interactive orbit settles; no idle redraw. frames:',drawn)
 l('[data-action=toggle]').nth(2).evaluate('(b)=>b.click()')
 page.evaluate("window.scrollTo(0,document.documentElement.scrollHeight)")
 page.wait_for_timeout(125); offscreen=page.evaluate('nOrbit'); page.wait_for_timeout(230)
 assert offscreen==page.evaluate('nOrbit')
 l('.hero-art').scroll_into_view_if_needed()
 # Inertial drag is bounded; exercise actual pointer capture.
 box=l('.sg-orbit').bounding_box(); cx=box['x']+box['width']/2; cy=box['y']+box['height']/2
 page.mouse.move(cx,cy); page.mouse.down(); page.mouse.move(cx+28,cy,steps=4); page.mouse.up()
 page.wait_for_timeout(260); stillFrames=page.evaluate('nOrbit'); page.wait_for_timeout(210); assert stillFrames==page.evaluate('nOrbit')
 print('offscreen plan update stops drawing; pointer drag releases and settles')
 l('[data-catalog-layout=list]').click()
 page.wait_for_timeout(30)
 assert page.evaluate("animLog.some(x=>x.cls.includes('sg-ingredient-card'))")
 page.emulate_media(reduced_motion='reduce')
 page.wait_for_timeout(40)
 page.wait_for_function("animLog.filter(x=>x.cls.includes('sg-ingredient-card')).every(x=>x.anim.playState==='idle')", timeout=1500)
 baseline=page.evaluate("animLog.length")
 l('[data-catalog-layout=grid]').click()
 l('[data-language=en]').click()
 page.wait_for_timeout(250)
 assert baseline==page.evaluate("animLog.length")
 print('catalogue reveals canceled mid-transition; reduced-motion never reanimates')
 page.set_viewport_size({'width':390,'height':844})
 fab=l('#mobile-stack-fab'); fab.click()
 assert fab.get_attribute('aria-expanded')=='true'
 assert page.evaluate("getComputedStyle(document.querySelector('#mobile-stack-overlay .stack-inner')).animationName")=='none'
 page.keyboard.press('Escape'); assert fab.get_attribute('aria-expanded')=='false'
 page.emulate_media(reduced_motion='no-preference')
 fab.click()
 assert page.evaluate("getComputedStyle(document.querySelector('#mobile-stack-overlay .stack-inner')).animationName")=='sg-sheet-enter'
 page.keyboard.press('Escape')
 assert not l('#mobile-stack-overlay').is_visible()
 assert not errors, errors
 print('sheet keyboard, reduced-motion bypass, non-blank close and no pageerrors: OK')
 b.close()

server.shutdown()
server.server_close()
