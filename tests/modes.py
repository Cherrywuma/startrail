"""Plays the six side modes with a synthetic voice. No typing, handwriting or parent password may appear.
Usage: python tests/modes.py [rush lab relay lane market festival]"""
import sys
from playwright.sync_api import expect, sync_playwright
from play import CLIPS, UID, VOICE, open_unit, path, phone, player, preview

def fits(p): assert p.evaluate('document.body.scrollWidth<=innerWidth')
def clean(p): assert not p.locator('[data-parent],#guardian,.ink-input,#ink,input[type=text],input[type=password]').count()
def practice(p, n, k): return player(p)['practice'][UID[n]][k]

def rush(p, url):
    open_unit(p, url, 8); path(p, 'rush'); hp = p.locator('[data-rush-hp]')
    p.locator('[data-rush=start]').click()
    word = lambda: p.evaluate("Object.keys(VoiceFiles).find(k=>VoiceFiles[k]===heard.at(-1))")
    def wave(n):
        for i in range(3):
            p.locator('.rush-game[data-phase=pick]').wait_for(); w = word()
            want = w if n == 0 else p.evaluate("w=>COURSES.find(u=>u.id==='yl-2026-5a-8').vocab.find(v=>v[0].toLowerCase()===w)[1]", w)
            p.evaluate("t=>[...document.querySelectorAll('.rush-word')].find(e=>e.textContent.toLowerCase()===t.toLowerCase()).click()", want)
            p.locator('.rush-game[data-phase=pick]').wait_for(state='hidden')
        p.wait_for_function("['voice','dodge','speak'].includes(document.querySelector('.rush-game').dataset.phase)")
        z = p.locator('.rush-zone').bounding_box()
        for turn in range(6):
            if p.locator('.rush-game[data-phase=dodge]').count() == 0: break
            h = p.locator('.rush-hero').bounding_box(); x = h['x'] + h['width'] / 2; y = h['y'] + h['height'] / 2
            p.mouse.move(x, y); p.mouse.down(); p.mouse.move(z['x'] + z['width'] * (.85 if x < z['x'] + z['width'] / 2 else .15), y, steps=5)
            now = p.locator('.rush-hero').bounding_box(); assert abs(now['x'] + now['width'] / 2 - x) > 80, 'the hero follows the finger'
            p.wait_for_timeout(1700); p.mouse.up()
    wave(0)
    # Silence costs nothing and offers a way on. A voice passes.
    p.evaluate('talk=false'); p.locator('[data-rush=speak]').click(); p.wait_for_timeout(300); before = hp.inner_text()
    expect(p.locator('[data-rush=yes]')).to_be_visible(timeout=12000); assert hp.inner_text() == before; clean(p)
    p.evaluate('talk=true'); p.locator('[data-rush=speak]').click()
    expect(p.locator('.rush-goal')).to_contain_text('破盾 1/2')
    wave(1)
    # The microphone is open now, so listening starts without a tap, and the closing sentence too.
    expect(p.locator('.rush-result')).to_contain_text('试炼胜利', timeout=25000); fits(p)
    r = practice(p, 8, 'rush'); assert r['totals']['win'] == 1 and any('line' in w for w in r['words'].values())

def lab(p, url):
    open_unit(p, url, 8); path(p, 'lab'); p.locator('[data-lab^="pick:"]').first.click()
    def know():
        for _ in range(2):
            i = p.evaluate("""()=>{const v=COURSES.find(u=>u.id==='yl-2026-5a-8').vocab,h=document.querySelector('.lb-board h1').textContent;return v.findIndex(x=>x[0]===h||x[1]===h)}""")
            p.locator(f'[data-lab="choose:{i}"]').click()
        p.locator('[data-lab=next]').click()
    know(); p.locator('[data-lab=speak]').click(); expect(p.locator('[data-lab=next]')).to_be_visible(); p.locator('[data-lab=next]').click()
    # The sentence is heard and then answered without another tap.
    expect(p.locator('h1.lb-sentence')).to_be_visible(); expect(p.locator('[data-lab=next]')).to_be_visible(); fits(p); clean(p)
    w = practice(p, 8, 'lab')['words']; assert len(w) == 1 and all(x['seen'] and x['spoken'] and x['said'] for x in w.values()), w
    p.locator('[data-lab=next]').click(); p.locator('[data-lab=weapons]').first.click()
    p.locator('[data-ar=wear]').click(); assert practice(p, 8, 'arsenal')['equipped'] == 'ray'
    p.locator('[data-ar=exit]').click(); path(p, 'stage:0', 'questtap:0'); expect(p.locator('.qs-hero .ar-grip')).to_be_visible()
    p.locator('[data-qs=pause]').click(); p.locator('[data-qs=exit]').click()
    path(p, 'lab'); p.locator('[data-lab=hard]').click()
    p.evaluate('mic=false'); p.locator('[data-lab=speak]').click(); expect(p.locator('.lb-mic')).to_contain_text('麦克风没有打开')
    p.locator('[data-lab=accept]').click(); expect(p.locator('[data-lab=next]')).to_be_visible()

def relay(p, url):
    open_unit(p, url, 2); path(p, 'relay'); k = lambda a: p.locator(f'[data-rl="{a}"]'); data = p.evaluate("RelayData['yl-2026-5a-2'].stages")
    for r in data[0]['rounds']:
        k('aim:' + str(p.locator('.rl-net').all_text_contents().index(r['answer']))).click(); k('next').click()
    k('hand:L').click(); k('hand:L').click(); expect(p.locator('.rl-msg')).to_contain_text('另一只'); k('hand:R').click()
    expect(p.locator('.rl-model')).to_have_text('water'); k('speak').click(); k('next').click()
    for i, r in enumerate(data[2]['rounds']):
        t = p.locator('.rl-forms button').all_text_contents(); j = t.index(r['word'])
        if i == 0: k(f'form:{1 - j}').click(); expect(p.locator('.rl-msg')).to_contain_text('再选一次')
        k(f'form:{j}').click(); expect(p.locator('.rl-reward h2')).to_have_text(r['line'].replace('___', r['word'])); fits(p); clean(p); k('next').click()
    for r in data[3]['rounds']:
        k('feel:' + str(p.locator('.rl-face').all_text_contents().index(r['answer']))).click(); expect(p.locator('.rl-reward')).to_be_visible(); k('next').click()
    expect(p.locator('.rl-panel')).to_contain_text('极光接力完成'); assert practice(p, 2, 'relay')['leg'] == 4

def lane(p, url):
    open_unit(p, url, 6); path(p, 'lane'); q = lambda a: p.locator(f'[data-lane="{a}"]').first
    for i, r in enumerate(p.evaluate("LaneData['yl-2026-5a-6'].rounds")):
        for w in r['chunks']: p.locator('.ln-pot').get_by_text(w, exact=True).first.click()
        clean(p); q('check').click()
        if i == 0:
            p.evaluate('talk=false'); q('speak').click(); expect(q('self')).to_be_visible(timeout=12000); p.evaluate('talk=true'); q('speak').click()
        expect(p.locator('.ln-panel')).to_contain_text(r['reply']); fits(p); q('next').click()
        if i == 1:
            for s in (0, 1):
                for _ in range(3): q(f'inc:{s}').click()
            q('seal').click()
    expect(p.locator('.ln-panel h2')).to_contain_text('巷通了')

def market(p, url):
    open_unit(p, url, 7); path(p, 'market'); m = lambda a: p.locator(f'[data-mk="{a}"]').first
    for i, r in enumerate(p.evaluate("MarketData['yl-2026-5a-7'].rounds")):
        for x in r['buy']: m('item:' + x).click()
        m('buy').click(); m('right').click()
        if i == 0: m('speak').click()
        p.locator('#mk-amount').fill(str(r['cash'] if r.get('listenForCash') else r['price'])); m('match').click()
        if r.get('negotiate'): m('speak').click()
        left = r['cash'] - (r.get('deal') or r['price'])
        expect(m('pay')).to_be_visible()
        for c in (20, 10, 5, 2, 1):
            while left >= c: m(f'coin:{c}').click(); left -= c
        assert not p.locator('[data-parent]').count(); fits(p); m('pay').click(); m('next').click()
    expect(p.locator('.mk-card h2')).to_contain_text('4 笔')

def festival(p, url):
    open_unit(p, url, 8)
    # Cards made with the former free text stay on the shelf.
    p.evaluate("""()=>{const s=JSON.parse(localStorage.getItem('startrail.v1'));for(const p of s.players){p.practice??={};const u=p.practice['yl-2026-5a-8']??={},f=u.festival??={}
      f.boards={};for(const k of ['sort0','sort1','sort2','story','bridge'])f.boards[k]={solved:[],clear:true};f.cards={autumn:{reason:'I like mooncakes'}}}localStorage.setItem('startrail.v1',JSON.stringify(s))}""")
    p.goto('about:blank'); p.goto(url + '#play=' + UID[8]); path(p, 'festival'); f = lambda a: p.locator(f'[data-fw="{a}"]').first
    p.locator('.fw-album').first.click(); expect(p.locator('.fw-letter')).to_contain_text('I like mooncakes.')
    f('record').click(); expect(p.locator('.fw-feedback')).to_contain_text('亲口介绍过'); clean(p)
    f('next:create').click(); f('festival:christmas').click(); f('save').click(); expect(p.locator('.fw-miss')).to_be_visible(); clean(p)
    f('reason:1').click(); f('save').click(); expect(p.locator('.fw-album')).to_contain_text('2'); f('riddle').click(); f('clue').click(); f('reveal').click(); fits(p); clean(p)

if __name__ == '__main__':
    with preview() as url, sync_playwright() as app:
        for name in sys.argv[1:] or ['rush', 'lab', 'relay', 'lane', 'market', 'festival']:
            with phone(app, url) as p: globals()[name](p, url); print('PASS', name, flush=True)
