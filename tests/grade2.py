"""Phone checks for the second-grade shortcuts, progress, and lantern workshops."""
import os
from playwright.sync_api import sync_playwright, expect
from play import preview, click, player
from maths import WATCH, clear

def run(b, url):
    for w, h in ((320,568), (360,640), (390,844), (1280,800)):
        page=b.new_page(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,reduced_motion='reduce')
        page.set_default_timeout(5000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.add_init_script(WATCH)
        page.goto(url)
        p=page
        def action(a): click(p,a)
        def lit(a): p.locator('[data-lit="'+a+'"]').click()
        def check_home(count):
            expect(p.locator('.jump-unit')).to_have_count(count)
            assert p.evaluate("""()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.jump-unit')].every(e=>{
              const r=e.getBoundingClientRect()
              return r.y>0&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
            })"""),(w,h)
        def route(*keys):
            for key in keys: p.locator('#trail-entry [data-route="'+key+'"]').click()
        route('2','en')
        expect(p.locator('[data-route=classic]')).to_have_count(0)
        route('back','zh','classic');check_home(8)
        expect(p.locator('[data-act="near:英语"]')).to_have_count(0)
        action('lantern:word')
        lit('check')
        assert '再想想' in p.locator('.lantern-table p[role=status]').inner_text()
        for i,slot in enumerate(p.locator('.lit-slot').all_text_contents()):
            part=next(c for k,c in [('河水','氵'),('心','忄'),('雨过','日')] if k in slot)
            p.locator('.lit-piece').filter(has_text=part).click()
            lit('slot:'+str(i))
        lit('check')
        assert player(p)['lantern']['word']==1
        lit('exit')
        action('lantern:share')
        lit('slot:1');lit('check')
        assert '有的灯多' in p.locator('.lantern-table p[role=status]').inner_text()
        lit('undo')
        for i in range(3):
            while p.locator('[data-lit=all]').is_enabled(): lit('all')
            lit('check')
            assert player(p)['lantern']['share']==i+1
            if i<2: lit('next')
        assert '不够' in p.locator('.lit-note').inner_text()
        lit('exit')
        action('near:数学');check_home(6)
        p.locator('.chapter:not(.dictate) .review').click()
        assert player(p)['filter']=={'grade':2,'subject':'数学','unit':9,'term':'上册'}
        action('home');action('entrance');route('5','math','classic');check_home(8)
        action('volume:下册');check_home(6)
        action('grade');action('setGrade:2');action('setSubject:语文');action('setUnit:1')
        action('start')
        assert '二上' in p.locator('.mapWrap .bar').inner_text()
        if w==390:
            for uid in ('tb-new-2a-c1','sj-new-2a-m1','sj-new-2a-m3','tb-new-2a-c9','sj-new-2a-m9'):
                p.goto('about:blank');p.goto(url+'#play='+uid)
                action('stage:0');action('quest:0')
                assert clear(p).count('ask')>=7
                assert player(p)['quest'][uid]['clear']['0']==3
                assert player(p)['lantern']=={'word':1,'share':3}
                p.locator('.qs-layer [data-qs=exit]').click()
            # Repeat a missed direction task on a small screen. Seed the matching
            # fifth-grade entry too, and check that its record is untouched.
            p.evaluate('''()=>{
                const db=JSON.parse(localStorage['startrail.v1']), who=db.players[0]
                for(const uid of ['sj-new-2a-m3','sj-2026-5a-m3'])
                    Game.questMiss(who,uid,'m6k0',false)
                localStorage['startrail.v1']=JSON.stringify(db)
            }''')
            p.set_viewport_size({'width':320,'height':568})
            p.goto('about:blank');p.goto(url+'#play=sj-new-2a-m3')
            action('mistakes')
            expect(p.locator('#panel .row')).to_have_count(1)
            action('redo')
            expect(p.locator('.mq-board svg')).to_be_visible()
            assert p.evaluate('now.type')=='tap'
            assert 'end' in clear(p)
            records=player(p)['quest']
            assert records['sj-new-2a-m3']['miss']['m6k0']['fixed']
            assert not records['sj-2026-5a-m3']['miss']['m6k0']['fixed']
            p.locator('.qs-layer [data-qs=exit]').click()
            action('home');action('players');action('player:1')
            assert 'lantern' not in player(p)
            assert not player(p).get('quest',{}).get('sj-new-2a-m1',{}).get('clear')
        assert not errors,errors
        p.close()
        print('PASS',w,h,flush=True)

if __name__=='__main__':
    with preview() as url, sync_playwright() as app:
        browser=app.chromium.launch(executable_path=os.getenv('CHROMIUM',app.chromium.executable_path))
        try: run(browser,url)
        finally: browser.close()
