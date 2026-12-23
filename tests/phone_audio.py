"""With the phone rule that audio needs a tap first, one tap must be enough for the whole stage."""
from playwright.sync_api import sync_playwright
from play import UID, VOICE, open_unit, path, preview
SPY = """window.ended=[];window.blocked=0;const go=HTMLMediaElement.prototype.play
HTMLMediaElement.prototype.play=function(){const s=this.src,r=go.call(this);if(!s.startsWith('data:'))this.addEventListener('ended',()=>ended.push(s),{once:true});r.catch(e=>{if(e.name==='NotAllowedError')blocked++});return r}
Object.defineProperty(window,'speechSynthesis',{value:undefined})"""
with preview() as url, sync_playwright() as app:
    b = app.chromium.launch(executable_path=app.chromium.executable_path, args=['--autoplay-policy=user-gesture-required'])
    p = b.new_page(viewport=dict(width=390, height=844), has_touch=True, is_mobile=True); p.add_init_script(VOICE + SPY); p.goto(url); p.wait_for_timeout(500); open_unit(p, url, 8)
    p.locator('[data-act="stage:0"]:visible').first.tap(); p.locator('[data-act="quest:0"]').tap()
    p.wait_for_function('ended.length>=2', timeout=25000); assert p.evaluate('blocked') == 0
    assert p.evaluate("document.querySelectorAll('.qs-hearts .on').length") == 3
    print('PASS two clips and two spoken replies after one tap'); b.close()
