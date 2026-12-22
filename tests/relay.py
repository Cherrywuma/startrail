"""Exercise Unit 2 relay controls in an isolated browser, including mistakes and reloads."""
from play import path, click, player, expect
from ink import draw
from unit6 import run

UNIT='yl-2026-5a-2'
def trial(p):
    p.emulate_media(reduced_motion="no-preference")
    def key(action):return p.locator(f'[data-rl="{action}"]')
    def tap(action):key(action).tap()
    def prog():return player(p)['practice'][UNIT]['relay']
    def ready():expect(key('hear')).to_contain_text('再听一次',timeout=18000)
    def snap(name):
        assert p.evaluate('document.body.scrollWidth<=innerWidth')
        p.screenshot(path='tests/u2-'+name+'.png')
    def reload():
        p.reload()
        path(p,'start','relay')
    def drag(a,b):
        def pos(el):
            z=el.bounding_box()
            return (z['x']+z['width']/2,z['y']+z['height']/2)
        p.mouse.move(*pos(a))
        p.mouse.down()
        p.mouse.move(*pos(b),steps=12)
        p.mouse.up()
        p.wait_for_timeout(130)
    def ink(word,pen=False):
        if pen:
            draw(p,word)
            p.locator('.ink-candidates').get_by_text(word,exact=True).tap()
            snap('ink')
        else:
            p.locator('[data-ink=swap]').tap()
            p.locator('.ink-input').fill(word)
        p.locator('[data-ink=commit]').tap()
    def speech(s):
        p.evaluate('s=>window.testSpeech=s',s)
        tap('speak')
    path(p,'direct:3','relay')
    stages=p.evaluate('id=>RelayData[id].stages',UNIT)
    msg=p.locator('.rl-msg')
    for i,r in enumerate(stages[0]['rounds']):
        ready()
        idx=p.locator('.rl-net').all_text_contents().index(r['answer'])
        if i==0:
            snap('kick')
            drag(key('ball'),key('aim:'+str((idx+1)%3)))
            expect(msg).to_contain_text('偏了')
        drag(key('ball'),key('aim:'+str(idx)))
        expect(p.locator('.rl-reward h2')).to_have_text(r['answer'])
        tap('next')
    print('PASS four /kl/ shots and a wrong kick',flush=True)
    ready()
    drag(key('water'),key('hand:L'))
    ready()
    assert prog()['side']=='L'
    reload()
    ready()
    tap('hand:L')
    expect(msg).to_contain_text('另一只')
    snap('hands')
    tap('hand:R')
    ink('woter')
    expect(msg).to_contain_text('再写一次')
    tap('hand:R')
    ink('water',True)
    expect(p.locator('.rl-reward')).to_contain_text('整词手写')
    tap('next')
    print('PASS water, opposite palm, rejected misspelling and whole word ink',flush=True)
    for i,r in enumerate(stages[2]['rounds']):
        ready()
        if i==3:
            snap('grammar')
            tap('write');ink('studies')
            expect(msg).to_contain_text('动词原形')
        tap('write');ink(r['word'])
        tap('next')
    print('PASS 4 inflections including negative sentence',flush=True)
    for i,r in enumerate(stages[3]['rounds']):
        ready()
        idx=p.locator('.rl-face').all_text_contents().index(r['answer'])
        if i==0:
            snap('call')
            tap('feel:'+str((idx+1)%3))
            expect(msg).to_contain_text('再听')
        tap('feel:'+str(idx))
        if i==0:
            reload()
            speech('good morning')
            expect(msg).to_contain_text('听成了')
            tap('show')
            snap('speak')
            speech("You're good at football")
        elif i==1:
            speech("You can practice with me")
        else:
            # Start the clock when the virtual mic is actually recording, not at permission request.
            p.evaluate("""() => {
                const start=MediaRecorder.prototype.start
                MediaRecorder.prototype.start=function(...args) {
                    this.addEventListener('start',()=>window.captureStarted=true,{once:true})
                    return start.apply(this,args)
                }
            }""")
            tap('manual');tap('record')
            p.wait_for_function('window.captureStarted === true')
            p.wait_for_timeout(2700)
            tap('finish');tap('play');tap('self')
        expect(p.locator('.rl-reward')).to_be_visible()
        tap('next')
    reload()
    expect(p.locator('.rl-panel')).to_contain_text('极光接力完成')
    assert prog()['leg']==4 and prog()['errors']>=5
    assert player(p)['stars']==0
    snap('done')
    tap('restart')
    ready()
    assert prog()['leg']==0
    tap('exit')
    expect(p.locator('.mapWrap.aurora')).to_be_visible()
    print('PASS radio, weak response, ASR, recording, saved completion and restart')

if __name__=='__main__':run(trial)
