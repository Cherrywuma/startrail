"""Audio starts on arrival and never gates an answer. No play button is pressed anywhere in this test."""
from play import path, player, active_question, choose, expect
from unit6 import run
from unit7 import unlock
from parent_main import U8, jump

SPY = """window.starts=[];window.ends=0;const go=HTMLMediaElement.prototype.play
HTMLMediaElement.prototype.play=function(...a){starts.push(this.src);this.addEventListener('ended',()=>ends++);return go.apply(this,a)}"""


def test(p):
    p.add_init_script(SPY); unlock(p)
    counts = lambda: p.evaluate('[starts.length,ends]')
    unit = p.evaluate(U8)
    jump(p, 0)
    p.wait_for_function('starts.length>=1')
    n, ended = counts()
    choose(p, active_question(p, unit, unit['stages'][0]), True)
    expect(p.locator('.response.good')).to_be_visible(timeout=2000)
    assert p.evaluate('ends') == 0, 'answered before the clip finished'
    path(p, 'next'); p.wait_for_function('n=>starts.length>n', arg=n)
    n = counts()[0]; path(p, 'hear'); p.wait_for_function('n=>starts.length>n', arg=n)
    jump(p, 1, ['echo']); p.wait_for_function('starts.length>=1')
    q = active_question(p, unit, unit['stages'][1])
    p.evaluate('t=>testSpeech=t', q['answer']); path(p, 'speak')
    expect(p.locator('.response.good')).to_be_visible(timeout=3000)
    print('PASS campaign listening and speaking start by themselves and accept an early answer', flush=True)
    # A question answered from memory must not read its own answer aloud.
    jump(p, 1); found = False
    if p.locator('.response').count(): path(p, 'next')
    for _ in range(12):
        q = active_question(p, unit, unit['stages'][1])
        if q.get('recall'):
            p.wait_for_timeout(400); assert not p.evaluate("a=>starts.slice(-1)[0]?.includes(VoiceFiles[a.toLowerCase()]||'none')", q['answer']); found = True; break
        p.evaluate('t=>testSpeech=t', q['answer']); path(p, 'speak'); expect(p.locator('.response.good')).to_be_visible(); path(p, 'next')
    print('PASS recall prompts stay silent' if found else 'NOTE no recall prompt in this stage', flush=True)
    path(p, 'map', 'home', 'unit', 'setUnit:2', 'start', 'relay')
    answer = p.evaluate("RelayData['yl-2026-5a-2'].stages[0].rounds[0].answer"); p.evaluate('ends=0')
    p.locator('.rl-net').filter(has_text=answer).tap(); expect(p.locator('.rl-reward')).to_be_visible(timeout=3000)
    p.locator('[data-rl=exit]').tap()
    path(p, 'home', 'unit', 'setUnit:7', 'start', 'market')
    for a in ('item:pink', 'buy', 'right'): p.locator(f'[data-mk="{a}"]').tap()
    p.evaluate("testSpeech=MarketData['yl-2026-5a-7'].rounds?.[0]?.target||document.querySelector('.mk-line').innerText")
    p.locator('[data-mk=speak]').tap(); expect(p.locator('#mk-amount')).to_be_visible()
    price = p.evaluate("Object.values(MarketData['yl-2026-5a-7']).flat().find(r=>r?.buy)?.price")
    p.locator('#mk-amount').fill(str(price)); p.locator('[data-mk=match]').tap()
    expect(p.locator('#mk-amount')).to_have_count(0, timeout=2000)
    p.locator('[data-mk=exit]').tap(); path(p, 'home', 'unit', 'setUnit:8', 'start', 'rush')
    p.locator('[data-rush=start]').tap(); p.wait_for_function("document.querySelector('.rush-game').dataset.phase==='pick'", timeout=700)
    print('PASS relay, market and rush do not wait for the clip', flush=True)


if __name__ == '__main__': run(test)
