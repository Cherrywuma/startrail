"""Phone browsers let an audio element start only after a tap has played it. Prove audio still starts alone."""
from playwright.sync_api import sync_playwright, expect
from play import path, preview, choose, active_question

SPY = """window.heardClips=[];window.blocked=0;const go=HTMLMediaElement.prototype.play
HTMLMediaElement.prototype.play=function(){const src=this.src,r=go.call(this);r.then(()=>{if(!src.startsWith('data:'))heardClips.push(src)},e=>{if(e.name==='NotAllowedError')blocked++});return r}
delete window.speechSynthesis;Object.defineProperty(window,'speechSynthesis',{value:undefined})
window.SpeechRecognition=undefined;window.webkitSpeechRecognition=undefined"""


def clips(p, n, what):
    try: p.wait_for_function('n=>heardClips.length>=n', arg=n, timeout=9000)
    except Exception: raise AssertionError(f"{what}: {p.evaluate('[heardClips.length,blocked]')}")
    print('PASS', what, flush=True)


with preview() as url, sync_playwright() as app:
    b = app.chromium.launch(executable_path=app.chromium.executable_path, args=['--autoplay-policy=user-gesture-required'])
    def fresh():
        p = b.new_page(viewport=dict(width=390, height=844), has_touch=True, is_mobile=True)
        p.set_default_timeout(15000); p.add_init_script(SPY); p.goto(url); return p
    bad = []
    def check(name, go):
        p = fresh()
        try: go(p)
        except Exception as e: bad.append(name); print('FAIL', name, str(e)[:160], flush=True)
        p.close()
    def battle(p):
        path(p, 'quick', 'stage:0', 'resume'); clips(p, 1, 'battle question')
        u = p.evaluate("COURSES.find(u=>u.id==='yl-2026-5a-8')")
        choose(p, active_question(p, u, u['stages'][0]), True); path(p, 'next'); clips(p, 2, 'next battle question')
    def reader(p):
        path(p, 'quick'); p.locator('[data-act^="reader"]:visible').first.tap(); clips(p, 2, 'reader page, sentence after sentence')
    def lesson(p):
        path(p, 'quick', 'train'); p.locator('[data-act^="lesson"]:visible').first.tap(); clips(p, 1, 'lesson card')
    def rush(p):
        path(p, 'quick', 'rush'); p.locator('[data-rush=start]').tap(); clips(p, 1, 'rush word')
        p.wait_for_function("document.querySelector('.rush-game').dataset.phase==='pick'")
        word = p.evaluate("Object.keys(VoiceFiles).find(k=>heardClips[0].endsWith(VoiceFiles[k]))")
        n = p.evaluate('heardClips.length')
        p.locator('.rush-word').filter(has_text=word).first.dispatch_event('click'); clips(p, n + 1, 'rush, started by a timer')
    def stale(p):
        path(p, 'quick'); save = p.evaluate("localStorage.getItem('startrail.v1')")
        loads = []; p.on('framenavigated', lambda f: loads.append(f.url))
        p.route('**/?check=*', lambda r: r.fulfill(body='<script src="app.js?v=newer"></script>', content_type='text/html'))
        p.evaluate("window.dispatchEvent(new Event('pageshow'))")
        p.wait_for_url('**/?v=newer'); p.wait_for_timeout(1500)
        assert len(loads) == 1, loads
        old, new = p.evaluate("s=>[JSON.parse(s).players.map(x=>x.name+x.coins),JSON.parse(localStorage.getItem('startrail.v1')).players.map(x=>x.name+x.coins)]", save)
        assert old == new
        print('PASS an old page refreshes once and keeps the save', flush=True)
    for name, go in dict(stale=stale, battle=battle, reader=reader, lesson=lesson, rush=rush).items(): check(name, go)
    b.close()
    assert not bad, bad
