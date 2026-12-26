"""Plays mathematics (UNIT) or Chinese (cUNIT) in a phone-sized browser. Usage: python tests/maths.py 1 c1 ...   "wrong" / "cwrong" test mistakes and explanations."""
import sys
from playwright.sync_api import sync_playwright, expect
from play import preview, phone, saved, player, click

# The answer comes from rebuilding the question: the page is only given what a child can press.
WATCH = """addEventListener('DOMContentLoaded',()=>{const m=Object.values(window.MathData||{});for(const l of m)l.forEach(s=>{const f=s.make;s.make=k=>window.now=f(k)})})"""
STEP = """()=>{const $=s=>document.querySelector(s),go=s=>{const e=$(s);if(e&&!e.disabled){e.click();return 1}}
if($('.qs-layer:not([hidden])'))return 'end'
if(go('.qs-panel [data-mx="1"]'))return 'learn'
if(go('[data-qs=on]'))return 'on'
const q=window.now;if(!$('.mq-answer')||$('.mq-answer button:disabled:not([data-qs=send])'))return ''
if(q.type==='num'){for(const c of String(q.ans))go(`[data-qs="key:${c}"]`)}
else if(q.type==='frac'){const [a,b]=q.ans.split('/');for(const c of a)go(`[data-qs="key:${c}"]`);if(b!=='1'){go('[data-qs="key:/"]');for(const c of b)go(`[data-qs="key:${c}"]`)}}
else if(q.type==='multi'){const a=q.ans.split(',');q.options.forEach((o,i)=>a.includes(o)&&go(`[data-qs="chip:${i}"]`))}
else if(q.type==='order'){const used=[];for(const v of q.ans.split('|')){const i=q.options.findIndex((o,n)=>o===v&&!used.includes(n));used.push(i);go(`[data-qs="chip:${i}"]`)}}
else if(q.type==='pick'){go(`[data-qs="pick:${q.options.indexOf(q.ans)}"]`);return 'ask'}
else{const s=$('.mq-board svg'),[x,y]=q.ans.split(',').map(Number),pt=new DOMPoint(10+x*25,8+y*25).matrixTransform(s.getScreenCTM());s.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:pt.x,clientY:pt.y}))}
return go('[data-qs=send]')?'ask':''}"""

# x1, xc1: unit 1 of the second volume. j1, jc1: grade 2.
def cid(n):
    n = str(n)
    if n[0] == 'j': return f'tb-new-2a-{n[1:]}' if n[1] == 'c' else f'sj-new-2a-m{n[1:]}'
    if n[0] == 'x': return f'tb-old-5b-{n[1:]}' if n[1] == 'c' else f'sj-old-5b-m{n[1:]}'
    return f'tb-2026-5a-{n}' if str(n).startswith('c') else f'sj-2026-5a-m{n}'

def start(p, url, n, reduced=True):
    p.goto('about:blank'); p.goto(f'{url}#play={cid(n)}'); expect(p.locator('.mapWrap')).to_be_visible()

def clear(p):
    log = []
    for _ in range(600):
        r = p.evaluate(STEP)
        if r: log.append(r)
        if r == 'end': return log
        p.wait_for_timeout(25)
    raise AssertionError(log[-20:])

def campaign(app, url, n):
    with phone(app, url, WATCH, reduced_motion='reduce') as p:
        start(p, url, n); size = p.evaluate(f"MathData['{cid(n)}'].length")
        for i in range(size + 1):
            p.evaluate(f"document.querySelector('[data-act=\"stage:{i}\"]').click()"); click(p, f'quest:{i}'); log = clear(p)
            assert log.count('ask') >= (size + 3 if i == size else 7), log
            q = player(p)['quest'][cid(n)]; assert q['clear'][str(i)] == 3 and not q['miss'], q
            assert p.evaluate("Game.unitClear(JSON.parse(localStorage['startrail.v1']).players[0],COURSES.find(u=>u.id==='%s'))" % cid(n)) == (i == size), 'unit must finish with the boss only'
            p.locator('.qs-layer [data-qs=exit]').click(); expect(p.locator('.mapWrap')).to_be_visible()
        print(f'PASS unit {n}: {size} lessons and the boss', flush=True)

def wrong(app, url):
    with phone(app, url, WATCH, reduced_motion='reduce') as p:
        start(p, url, 4); click(p, 'stage:0'); click(p, 'quest:0')
        assert 'questOpen' not in p.inner_text('body')
        def answer(v):
            for c in v: p.locator(f'[data-qs="key:{c}"]').click()
            p.locator('[data-qs=send]').click()
        def study():
            expect(p.locator('.mx-say')).to_be_visible(); n = p.locator('.mx-dots i').count()
            for _ in range(n): p.locator('[data-mx="1"]').click()
        study(); expect(p.locator('.mq-num')).to_be_visible(); ans = p.evaluate('now.ans'); trap = p.evaluate('now.traps[0]')
        answer(str(trap[0])); expect(p.locator('.mx-why')).to_contain_text(trap[1]); q1 = p.evaluate('now.q')
        m = player(p)['quest']['sj-2026-5a-m4']['miss']; assert m['m0k0']['times'] == 1 and 'seed' in m['m0k0'], m
        study(); expect(p.locator('.mq-gate')).to_have_text('连对 0 / 2'); assert p.evaluate('now.q') != q1
        # One right answer after a slip is not enough.
        p.evaluate(STEP); p.wait_for_function("document.querySelector('[data-qs=on]')"); p.evaluate(STEP); expect(p.locator('.mq-gate')).to_have_text('连对 1 / 2')
        p.locator('[data-qs=hint]').click(); study(); expect(p.locator('.mq-gate')).to_have_text('连对 1 / 2')
        # Play to the final gate, fail its third question, and start the count again.
        for _ in range(300):
            if p.locator('.mq-gate').inner_text() == '连对 2 / 3' and p.locator('[data-qs="key:9"]:enabled').count(): break
            p.evaluate(STEP); p.wait_for_timeout(25)
        assert p.locator('[data-qs=hint]').count() == 0; answer('999'); study()
        expect(p.locator('.mq-gate')).to_have_text('连对 0 / 3'); assert '0' not in player(p)['quest']['sj-2026-5a-m4']['clear']
        clear(p); p.locator('.qs-layer [data-qs=exit]').click(); q = player(p)['quest']['sj-2026-5a-m4']; assert q['clear']['0'] == 1, q
        assert q['miss']['m0k0']['fixed'] is not None
        # Book of mistakes: the same question again, with its explanation; then practise what is left.
        click(p, 'mistakes'); row = p.locator('#panel .row').first; text = row.inner_text(); row.locator('button').click()
        expect(p.locator('#panel .mx-ask')).to_be_visible(); assert p.locator('#panel .mx-ask').inner_text().replace('\n', '') in text.replace('\n', ''), text
        for _ in range(p.locator('#panel .mx-dots i').count()): p.locator('#panel [data-mx="1"]').click()
        expect(p.locator('#panel-title')).to_contain_text('错题本')
        if p.locator('#panel [data-act=redo]').count():
            click(p, 'redo'); clear(p); p.locator('.qs-layer [data-qs=exit]').click(); assert all(m['fixed'] for m in player(p)['quest']['sj-2026-5a-m4']['miss'].values())
        click(p, 'train'); expect(p.locator('#panel')).to_contain_text('母题图解'); click(p, 'teach:2:train'); expect(p.locator('#panel .mx-say')).to_be_visible()
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        print('PASS mistakes: reason, picture explanation, two in a row, final gate of three, saved question, practice', flush=True)

def chinese_wrong(app, url):
    with phone(app, url, WATCH, reduced_motion='reduce') as p:
        start(p, url, 'c1'); click(p, 'stage:0'); expect(p.locator('#panel')).to_contain_text('连续答对 3 题才通关'); click(p, 'quest:0')
        def study():
            expect(p.locator('.mx-say')).to_be_visible(); n = p.locator('.mx-dots i').count()
            for _ in range(n): p.locator('[data-mx="1"]').click()
        assert p.locator('.zh-road').count() == 1; study()
        ask = lambda: p.wait_for_function("document.querySelector('.mq-answer button:enabled[data-qs^=pick],.mq-answer button:enabled[data-qs^=chip]')")
        ask(); q1 = p.evaluate('now.q'); p.locator('[data-qs="pick:%d"]' % p.evaluate('now.options.findIndex(o=>o!==now.ans)')).click()
        expect(p.locator('.mx-why')).to_contain_text('想一想'); study(); expect(p.locator('.mq-gate')).to_have_text('连对 0 / 2'); assert p.evaluate('now.q') != q1
        # Play until a question asks for an order, and answer it backwards.
        for _ in range(4000):
            if p.evaluate("now.type==='order'&&!!document.querySelector('.mq-slots')&&!document.querySelector('.mq-chips button:disabled')"): break
            r = p.evaluate(STEP)
            if r == 'end': p.locator('.qs-layer [data-qs=again]').click()
            p.wait_for_timeout(20)
        else: raise AssertionError('no order question')
        assert p.locator('[data-qs=send]').is_disabled(); a = p.evaluate("now.ans.split('|')"); opt = p.evaluate('now.options')
        for v in a[::-1]: p.locator(f'[data-qs="chip:{opt.index(v)}"]').click()
        expect(p.locator('.mq-slots')).to_contain_text(a[0]); p.locator('[data-qs=send]').click(); expect(p.locator('.mx-why')).to_contain_text(f'第 1 个应该是“{a[0]}”')
        miss = player(p)['quest'][cid('c1')]['miss']; assert miss, miss
        p.locator('[data-qs=exit]').first.click(); click(p, 'mistakes'); p.locator('#panel .row button').first.click(); expect(p.locator('#panel .mx-ask')).to_be_visible(); assert p.locator('#panel .zh-card').count() == 1
        for _ in range(3): p.locator('#panel [data-mx="1"]').click()
        click(p, 'redo'); clear(p); p.locator('.qs-layer [data-qs=exit]').click(); assert all(m['fixed'] for m in player(p)['quest'][cid('c1')]['miss'].values())
        click(p, 'train'); expect(p.locator('#panel')).to_contain_text('课文讲解'); click(p, 'teach:2:train'); expect(p.locator('#panel .mx-say')).to_be_visible(); assert p.locator('#panel .mx-ask').count() == 0
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        print('PASS Chinese mistakes: explanation, two in a row, wrong order, saved question, practice', flush=True)

def review_wrong(app, url):
    # A mistake made in unit 3 comes back in the review and is settled there.
    with phone(app, url, WATCH, reduced_motion='reduce') as p:
        for unit, lesson, stage in (('3', 1, 2), ('c2', 1, 2)):
            uid, rid = cid(unit), cid('c9' if unit[0] == 'c' else '9')
            start(p, url, rid[-2:] if unit[0] == 'c' else '9')
            p.evaluate("([u,r,m,n])=>{const s=JSON.parse(localStorage.getItem('startrail.v1'));for(const p of s.players){for(let k=0;k<4;k++)Game.questMiss(p,u,'m'+m+'k'+k,false);const q=Game.quest(p,r);for(let i=0;i<n;i++)q.clear[i]=3}localStorage.setItem('startrail.v1',JSON.stringify(s))}", [uid, rid, lesson, stage])
            p.goto('about:blank'); p.goto(f'{url}#play={rid}'); p.wait_for_selector('.mapWrap')
            click(p, f'stage:{stage}'); click(p, f'quest:{stage}'); seen = set()
            for _ in range(4000):
                src = p.evaluate("()=>window.now?.from&&document.querySelector('.mq-q')?now.from.u+':'+now.from.m:''")
                if src: seen.add(src)
                if p.evaluate(STEP) == 'end': break
                p.wait_for_timeout(15)
            fixed = [m['fixed'] for m in player(p)['quest'][uid]['miss'].values()]
            assert f'{uid}:{lesson}' in seen and any(fixed), (seen, fixed)
            p.locator('.qs-layer [data-qs=exit]').click()
    print('PASS review: old mistakes come first and are settled in their own unit', flush=True)

if __name__ == '__main__':
    with preview() as url, sync_playwright() as app:
        for a in sys.argv[1:]: wrong(app, url) if a == 'wrong' else chinese_wrong(app, url) if a == 'cwrong' else review_wrong(app, url) if a == 'rwrong' else campaign(app, url, a)
