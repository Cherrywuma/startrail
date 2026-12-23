"""Plays the English review of the whole volume and checks the review button. Usage: python tests/review.py FROM TO   (4 = final paper), or: home"""
import sys
from playwright.sync_api import sync_playwright
from play import preview
from quest_bot import WARP, play
OLD = sys.argv[1][0] == 'x'  # x0 x4: the second volume
UID = 'yl-old-5b-9' if OLD else 'yl-2026-5a-9'
PLAYER = "()=>JSON.parse(localStorage.getItem('startrail.v1')).players.sort((a,b)=>b.played-a.played)[0]"

def home(app, url, shot):
    b = app.chromium.launch(executable_path=app.chromium.executable_path)
    for w, h in ((390, 844), (360, 640), (320, 568)):
        p = b.new_page(viewport=dict(width=w, height=h)); errors = []; p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(url); p.wait_for_selector('.lobby')
        for s in ('数学', '语文', '英语'):
            if p.locator(f'[data-act="near:{s}"]').count(): p.locator(f'[data-act="near:{s}"]').click()
            r = p.locator('.quick.review'); assert r.inner_text().strip() == s + '综合复习', r.inner_text()
            a, c = r.bounding_box(), p.locator('.filters').bounding_box(); assert a['y'] > 0 and a['y'] + a['height'] <= c['y'] and a['x'] >= 0 and a['x'] + a['width'] <= w, (w, s, a, c)
            if shot: p.screenshot(path=f'{shot}/home-{w}-{s}.png')
            r.click(); p.wait_for_selector('.mapWrap'); assert '综合复习' in p.locator('.bar').inner_text()
            if shot: p.wait_for_timeout(250); p.screenshot(path=f'{shot}/map-{w}-{s}.png')
            p.locator('[data-act=train]').first.click(); assert '综合复习' in p.locator('#panel').inner_text(); p.locator('[data-act=close]').first.click()
            p.locator('[data-act="stage:0"]').first.click()
            if shot: p.wait_for_timeout(200); p.screenshot(path=f'{shot}/stage-{w}-{s}.png')
            p.locator('[data-act=close]').first.click(); p.locator('[data-act=home]').first.click(); p.wait_for_selector('.lobby')
            p.evaluate("()=>{const s=JSON.parse(localStorage.getItem('startrail.v1'));for(const x of s.players)x.filter={grade:5,subject:'英语'};localStorage.setItem('startrail.v1',JSON.stringify(s))}"); p.reload(); p.wait_for_selector('.lobby')
        assert not errors, errors
    print('PASS review button on three screens', flush=True); b.close()

def main(app, url, first, last):
    b = app.chromium.launch(executable_path=app.chromium.executable_path)
    p = b.new_page(viewport=dict(width=390, height=844), has_touch=True, is_mobile=True); errors = []
    p.on('pageerror', lambda e: errors.append(str(e))); p.add_init_script(WARP); p.goto(url); p.wait_for_function("localStorage.getItem('startrail.v1')")
    p.evaluate("([id,n])=>{const s=JSON.parse(localStorage.getItem('startrail.v1'));for(const p of s.players){const q=Game.quest(p,id);for(let i=0;i<n;i++)q.clear[i]=3}localStorage.setItem('startrail.v1',JSON.stringify(s))}", [UID, first])
    p.goto('about:blank'); p.goto(f'{url}#play={UID}'); p.wait_for_selector('.mapWrap')
    for i in range(first, last + 1):
        p.locator(f'[data-act="stage:{i}"]').first.evaluate('e=>e.click()'); p.locator(f'[data-act="questtap:{i}"]').evaluate('e=>e.click()')
        end, log = play(p, wrong=1 if i == first else 0); q = p.evaluate(PLAYER)['quest']
        assert '成功' in end['text'] or '全册通关' in end['text'], end
        assert q[UID]['clear'].get(str(i)) and not q[UID]['miss'], q[UID]
        if i == first: assert any(m['fixed'] is False or m['times'] for k, v in q.items() if k != UID for m in v['miss'].values()), 'the mistake was not kept in its unit'
        assert len(log['say']) >= (10 if i < 4 else 20) and log['deck'] >= 4 and log['pick'] >= 6, log
        print(f"PASS review {i}: said {len(log['say'])}, chose {log['pick']}, built {log['deck']}", flush=True)
        p.locator('[data-qs=exit]').last.evaluate('e=>e.click()'); p.wait_for_selector('.mapWrap')
    assert not errors, errors; b.close()

if __name__ == '__main__':
    with preview() as url, sync_playwright() as app:
        if sys.argv[1] == 'home': home(app, url, sys.argv[2] if len(sys.argv) > 2 else None)
        else: main(app, url, int(sys.argv[1].lstrip('x')), int(sys.argv[2].lstrip('x')))
