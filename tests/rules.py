"""Hearts, timeouts, hands-free listening, dragging, pausing and the mistakes book.
Usage: python tests/rules.py [handsfree silent wrong drag refused]"""
import sys, time
from playwright.sync_api import expect, sync_playwright
from play import CLIPS, VOICE, open_unit, path, phone, player, preview
from quest_bot import ANSWER, WARP, play
HEARTS = "document.querySelectorAll('.qs-hearts .on').length"
quest = lambda p: player(p)['quest']['yl-2026-5a-8']

def handsfree(p, url):
    """One tap starts the stage. After that a voice alone carries the talk, in real time."""
    open_unit(p, url, 8); path(p, 'stage:0', 'quest:0'); done = []
    for _ in range(600):
        s = p.evaluate(ANSWER)
        assert not p.locator('[data-qs=spoke]').count()
        if s['at'] == 'say' and (not done or done[-1] != s['zh']): done.append(s['zh'])
        if s['at'] == 'pick': p.evaluate("i=>document.querySelector(`[data-qs=\"pick:${i}\"]:enabled`)?.click()", s['i'])
        if len(done) >= 6: break
        p.wait_for_timeout(100)
    assert len(done) >= 6 and p.evaluate(HEARTS) == 3, done
    # Hiding the page pauses, keeps the heart and closes the microphone. Resuming carries on.
    p.evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))")
    expect(p.locator('.qs-card')).to_contain_text('战斗暂停'); assert p.evaluate('micOpen') == 0
    p.evaluate("Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))")
    p.locator('[data-qs=resume]').click(); p.wait_for_timeout(2500); assert p.evaluate(HEARTS) == 3 and p.evaluate('micOpen') == 1
    # The microphone goes away in mid-sentence: a pause, never a lost heart.
    p.evaluate('talk=false'); p.wait_for_function("document.querySelector('.qs-mic.open')", timeout=20000)
    p.evaluate("()=>{micTrack.onended?.()}"); expect(p.locator('.qs-card')).to_contain_text('麦克风断开'); assert p.evaluate(HEARTS) == 3
    p.locator('[data-qs=exit]').click(); expect(p.locator('.mapWrap')).to_be_visible(); assert p.evaluate('micOpen') == 0

def silent(p, url):
    """Nobody speaks: demo again after the first miss, three misses fail, one tap retries."""
    open_unit(p, url, 8); path(p, 'stage:0'); p.evaluate('talk=false'); t0 = time.time(); path(p, 'quest:0')
    p.wait_for_function(HEARTS + '===2', timeout=12000); took = time.time() - t0; assert 5 < took < 9, took
    expect(p.locator('.qs-card')).to_contain_text('挑战失败', timeout=30000); expect(p.locator('.qs-card')).to_contain_text('不扣段位星')
    q = quest(p); assert not q['clear'] and sum(m['times'] for m in q['miss'].values()) == 3, q
    p.locator('[data-qs=again]').click(); expect(p.locator('.qs-layer')).to_be_hidden(); assert p.evaluate(HEARTS) == 3
    p.locator('[data-qs=pause]').click(); p.locator('[data-qs=exit]').click()
    path(p, 'mistakes'); expect(p.locator('#panel')).to_contain_text('待练'); p.evaluate('talk=true'); path(p, 'redo')
    expect(p.locator('.qs-card')).to_contain_text('错题练完了', timeout=20000); assert all(m['fixed'] for m in quest(p)['miss'].values())

def wrong(p, url):
    """Wrong meanings show the answer, come back before the finishing move and enter the mistakes book. No heart is lost."""
    open_unit(p, url, 8); path(p, 'stage:0', 'questtap:0'); end, log = play(p, wrong=2, silent=1)
    assert '成功' in end['text'], end; q = quest(p); assert q['clear']['0'] == 2, q; assert len(q['miss']) == 3, q; assert log['pick'] >= 5, log
    path_after = p.locator('[data-qs=next]'); path_after.evaluate('e=>e.click()'); p.wait_for_selector('.qs-line')

def drag(p, url):
    open_unit(p, url, 8); path(p, 'stage:0', 'questtap:0'); h = p.locator('.qs-hero'); f = p.locator('.qs-field').bounding_box()
    b = h.bounding_box(); x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
    p.mouse.move(x, y); p.mouse.down(); p.mouse.move(f['x'] + f['width'] * .7, f['y'] + f['height'] * .6, steps=6); p.mouse.up(); p.wait_for_timeout(300)
    n = h.bounding_box(); assert abs(n['x'] + n['width'] / 2 - f['x'] - f['width'] * .7) < 8, 'the hero stays where it is dropped'
    # Stand still in the first attack, then keep moving in the second.
    for _ in range(900):
        s = p.evaluate(ANSWER)
        if s['at'] == 'act': break
        if s['at'] == 'say' and s['ready']: p.evaluate("document.querySelector('[data-qs=spoke]:enabled')?.click()")
        if s['at'] == 'pick': p.evaluate("i=>document.querySelector(`[data-qs=\"pick:${i}\"]:enabled`)?.click()", s['i'])
        p.wait_for_timeout(60)
    expect(p.locator('.qs-aim').first).to_be_attached(); assert p.evaluate(HEARTS) == 3
    p.wait_for_selector('.qs-act', state='detached'); assert p.evaluate(HEARTS) == 3 and not p.locator('.qs-aim:not(.boom)').count()

def refused(p, url):
    p.evaluate('mic=false'); p.add_init_script('window.mic=false'); open_unit(p, url, 8); path(p, 'stage:0', 'quest:0')
    expect(p.locator('#mic-note')).to_contain_text('麦克风没有打开'); path(p, 'questtap:0'); expect(p.locator('[data-qs=spoke]')).to_be_visible()

if __name__ == '__main__':
    with preview() as url, sync_playwright() as app:
        for name in sys.argv[1:] or ['handsfree', 'silent', 'wrong', 'drag', 'refused']:
            with phone(app, url, VOICE + (WARP if name == 'wrong' else CLIPS)) as p: globals()[name](p, url); print('PASS', name, flush=True)
