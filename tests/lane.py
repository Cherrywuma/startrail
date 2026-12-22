"""Exercise actual drag gestures, sentence feedback, speech and wall position constraints."""
from unit6 import run
from play import path,player,expect,click


def trail(p):
    def q(id):return p.locator('[data-lane="'+id+'"]').first
    def tap(id):q(id).tap()
    def drag(el,x,y):
        b=el.bounding_box()
        p.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2)
        p.mouse.down()
        p.mouse.move(x,y,steps=9)
        p.mouse.up()
    def shift(i,n):
        el=p.locator('.ln-wall').nth(i)
        b=el.bounding_box()
        x=b['x']+(b['width']-20 if i==0 else 20)
        y=b['y']+b['height']*.32
        p.mouse.move(x,y)
        p.mouse.down()
        p.mouse.move(x+(-1 if i==0 else 1)*n*p.locator('.ln-view').bounding_box()['width']/10,y,steps=18)
        p.mouse.up()
    uid='yl-2026-5a-6'
    def state():return player(p)['practice'][uid]['lane']
    path(p,'direct:1','lane')
    scenes=p.evaluate("LaneData['yl-2026-5a-6'].rounds")
    for i,r in enumerate(scenes):
        if i==0:
            p.screenshot(path='tests/u6-lane.png')
            p.get_by_text("writing",exact=True).tap()
            tap('check')
            expect(p.locator('.ln-note')).to_contain_text('检查')
            tap('undo:0')
        for j,word in enumerate(r['chunks']):
            el=p.locator('.ln-pot').get_by_text(word,exact=True)
            if j==0:
                b=p.locator('.ln-answer').bounding_box()
                drag(el,b['x']+20,b['y']+20)
            else:el.tap()
            expect(p.locator('.ln-answer button')).to_have_count(j+1)
        tap('check')
        expect(p.locator('.ln-saying')).to_have_text(r['target'])
        if i==0:
            p.evaluate("window.testSpeech='I love apples.'")
            tap('speak')
            expect(p.locator('.ln-note')).to_contain_text('留意')
            tap('hide')
            expect(p.locator('.ln-saying')).not_to_have_text(r['target'])
        if i==3:
            tap('manual')
            tap('record')
            p.wait_for_timeout(1300)
            tap('finish')
            tap('play')
            tap('self')
        else:
            p.evaluate("s=>window.testSpeech=s",r['target'])
            tap('speak')
        expect(q('next')).to_be_visible()
        tap('next')
        if i==1:
            shift(0,2)
            shift(1,4)
            assert state()['walls']==[2,4],state()
            tap('seal')
            expect(p.locator('.ln-note')).to_contain_text('总宽对了')
            p.reload()
            path(p,'start','lane')
            assert state()['walls']==[2,4]
            tap('inc:0')
            tap('dec:1')
            p.screenshot(path='tests/u6-walls.png')
            tap('seal')
            assert state()['step']==2
            print('PASS dragged 2+4 was rejected, refreshed and fixed to 3+3',flush=True)
    assert state()['step']==4
    assert not player(p)['stars']
    expect(p.locator('.ln-panel h2')).to_contain_text('巷通了')
    tap('leave')
    path(p,'home','players','player:1','direct:1','lane')
    expect(q('check')).to_be_disabled()
    assert p.evaluate('document.body.scrollWidth<=innerWidth')
    print('PASS 4 scenes, real dragging, errors, voice matching, recording and separate saves')

if __name__=='__main__':run(trail,(375,812))
