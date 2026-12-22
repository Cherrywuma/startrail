"""Touch the whole five-stage Unit 6 campaign, without seeding a player's scores."""
from play import preview, path, click, player, active_question, submit, INIT, expect, sync_playwright


def test(p):
    u=p.evaluate('COURSES.find(x=>x.unit===6)')
    path(p,'grade','setGrade:5','setSubject:英语','setUnit:6','start')
    expect(p.locator('.mapWrap.sky-world')).to_be_visible()
    expect(p.locator('[data-act=lane]')).to_be_visible()
    expect(p.locator('[data-act=festival]')).to_have_count(0)
    p.screenshot(path='tests/u6-map.png')
    path(p,'stage:0','resume')
    p.screenshot(path='tests/u6-battle.png')
    for q in u['stages'][0]['questions'][:3]:
        submit(p,q,False)
        click(p,'next')
    expect(p.locator('.summary h1')).to_contain_text('挑战未通过')
    click(p,'map')
    expect(p.locator('.node.locked')).to_have_count(4)
    assert len(player(p)['history'])==3
    p.reload()
    path(p,'start','stage:0','resume')
    for _ in range(6):
        submit(p,active_question(p,u,u['stages'][0]))
        click(p,'next')
    expect(p.locator('.summary h1')).to_contain_text('弱项已补齐')
    print('PASS three misses stopped the fight, reload, mandatory double correction',flush=True)
    for i,stage in enumerate(u['stages']):
        if i: click(p,'stage:'+str(i))
        click(p,'resume')
        for j in range(len(stage['questions'])):
            q=active_question(p,u,stage)
            if j==2 and i==0:
                p.reload()
                path(p,'start','stage:0')
            if i==3 and j==0:
                click(p,'handwrite')
                expect(p.locator('.ink-clue')).to_contain_text('围墙')
                p.locator('[data-ink=close]').tap()
            submit(p,q)
            click(p,'next')
        expect(p.locator('.summary h1')).to_contain_text('远征胜利')
        print('PASS stage', i+1, len(stage['questions']), flush=True)
    path(p,'home','unit','setUnit:8','start')
    expect(p.locator('[data-act=festival]')).to_be_visible()
    expect(p.locator('[data-act=lane]')).to_have_count(0)
    path(p,'home','unit','setUnit:7')
    expect(p.locator('.chapter')).to_contain_text('Shopping smart')
    path(p,'start')
    expect(p.locator('.mapWrap.harbor')).to_be_visible()
    path(p,'home','unit','setUnit:5')
    expect(p.locator('.closed')).to_have_text('即将开放')
    path(p,'unit','setUnit:6')
    expect(p.locator('.chapter')).to_contain_text('5/5')
    path(p,'players','player:1','direct:1')
    expect(p.locator('.node.locked')).to_have_count(4)
    assert not player(p)['stars']
    print('PASS U6 persisted, U8 accessible, U7 unlocked, U5 placeholder, two players isolated',flush=True)


def run(check,device=(390,844)):
    with preview() as url, sync_playwright() as app:
        browser=app.chromium.launch(executable_path=app.chromium.executable_path,
            args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
        p=browser.new_page(viewport=dict(width=device[0],height=device[1]),has_touch=True,is_mobile=True,permissions=['microphone'])
        p.set_default_timeout(20000)
        if check!=test:
            p.emulate_media(reduced_motion="reduce")
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        p.add_init_script(INIT)
        p.goto(url)
        try:
            check(p)
            assert not errors,errors
        except Exception:
            print(errors,p.locator('body').inner_text()[-450:])
            p.screenshot(path='tests/u6-error.png')
            raise
        finally:
            browser.close()

if __name__=='__main__': run(test)
