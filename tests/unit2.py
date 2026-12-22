"""Exercise the whole second-unit story in an isolated mobile browser."""
from play import click, path, player, active_question, game_snapshot, submit, expect
from unit6 import run


def campaign(p):
    u = p.evaluate('COURSES.find(u=>u.unit===2)')
    assert not player(p)['filter']
    for w,h in [(320,640),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        btn=p.locator('.jump-unit')
        expect(btn).to_have_count(4)
        for b in btn.all():
            box=b.bounding_box()
            assert box['x']>=0 and box['x']+box['width']<=w
        p.screenshot(path=f'tests/u2-home{w}.png')
    path(p,'grade','setGrade:5','setSubject:英语','setUnit:2','start')
    expect(p.locator('.mapWrap.aurora')).to_be_visible()
    expect(p.locator('[data-act=relay]')).to_be_visible()
    expect(p.locator('[data-act=market],[data-act=lane]')).to_have_count(0)
    p.screenshot(path='tests/u2-map.png')
    path(p,'stage:0','resume')
    p.screenshot(path='tests/u2-battle.png')
    click(p,'answer:0')
    expect(p.locator('#toast')).to_contain_text('先完整听')
    first=u['stages'][0]
    for q in first['questions'][:3]:
        submit(p,q,False)
        click(p,'next')
    expect(p.locator('.summary h1')).to_contain_text('挑战未通过')
    click(p,'map')
    expect(p.locator('.node.locked')).to_have_count(4)
    p.reload()
    path(p,'start','stage:0','resume')
    for _ in range(6):
        submit(p,active_question(p,u,first))
        click(p,'next')
    expect(p.locator('.summary h1')).to_contain_text('弱项已补齐')
    print('PASS U2 forced failure, progress restored, all three mistakes corrected twice',flush=True)
    for i,stage in enumerate(u['stages']):
        if i:click(p,'stage:'+str(i))
        click(p,'resume')
        for j in range(len(stage['questions'])):
            q=active_question(p,u,stage)
            if i==3 and j==0:
                click(p,'handwrite')
                expect(p.locator('.ink-clue')).to_be_visible()
                p.locator('[data-ink=close]').tap()
            submit(p,q)
            if (i,j) in ((0,4),(4,14)):
                before=game_snapshot(p)
                p.reload()
                assert game_snapshot(p)==before
                path(p,'start','stage:'+str(i))
                expect(p.locator('.response.good')).to_be_visible()
                if i==4:expect(p.locator('.seal.broken')).to_have_count(3)
            click(p,'next')
        expect(p.locator('.summary h1')).to_contain_text('远征胜利')
        print('PASS U2 stage',i+1,len(stage['questions']),flush=True)
    assert player(p)['stars']==5
    path(p,'home','unit','setUnit:1')
    expect(p.locator('.closed')).to_have_text('即将开放')
    path(p,'unit','setUnit:2')
    expect(p.locator('.chapter')).to_contain_text('5/5')
    path(p,'players','player:1','direct:3')
    expect(p.locator('.node.locked')).to_have_count(4)
    assert not player(p)['stars']
    path(p,'home','unit','setUnit:6','start')
    expect(p.locator('.mapWrap.sky-world')).to_be_visible()
    path(p,'home','unit','setUnit:7')
    expect(p.locator('[data-act=locked]')).to_contain_text('Unit 6')
    path(p,'unit','setUnit:8','start')
    expect(p.locator('[data-act=festival]')).to_be_visible()
    print('PASS U2 double saves, U1 closed and old maps still follow their original rules')

if __name__=='__main__':run(campaign)
