"""Exercise all four shop scenes, drag gestures, audio gates, pricing, and saved receipts."""
from unit7 import unlock, run
from play import click, path, player, expect

def test(p):
    def el(a):return p.locator(f'[data-mk="{a}"]').first
    def tap(a):el(a).tap()
    def prog():return player(p)['practice']['yl-2026-5a-7']['market']
    def snap(n):p.screenshot(path='tests/u7-'+n+'.png')
    def drag(id):
        a,b=el('item:'+id).bounding_box(),p.locator('.mk-cart').bounding_box()
        p.mouse.move(a['x']+a['width']/2,a['y']+a['height']/2)
        p.mouse.down()
        p.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2,steps=8)
        p.mouse.up()
        expect(el('remove:'+id)).to_be_visible()
    def speech(text,fail=False):
        p.evaluate('s=>window.testSpeech=s',text)
        tap('speak')
        if fail:
            expect(p.locator('.mk-msg')).to_contain_text('听成了')
            expect(el('speak')).to_be_visible()
    def reload():
        p.reload()
        path(p,'start','market')
    def bid(n):
        p.locator('#mk-amount').fill(str(n))
        tap('match')
    snap('home')
    unlock(p)
    path(p,'direct:2','market')
    for width,height in [(320,640),(360,720),(390,844)]:
        p.set_viewport_size({'width':width,'height':height})
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        snap('shop'+str(width))
    rounds=p.evaluate("MarketData['yl-2026-5a-7'].rounds")
    for i,r in enumerate(rounds):
        # Reject an unneeded garment or an unnecessary bulk purchase.
        if i<2:
            wrong=['yellow','four'][i]
            tap('item:'+wrong)
            tap('buy')
            expect(p.locator('.mk-msg')).to_contain_text('再对照')
            tap('remove:'+wrong)
        for id in r['buy']:drag(id)
        if i==0:
            reload()
            expect(el('remove:pink')).to_be_visible()
        tap('buy')
        tap('wrong')
        expect(p.locator('.mk-msg')).to_have_text(r['hintForm'])
        tap('right')
        if i==1:
            tap('manual')
            tap('record')
            p.wait_for_timeout(1500)
            tap('finish')
            tap('play')
            tap('self')
        else:
            speech(r['wrong'],True)
            if i==3:speech("They're 38 yuan",True)
            speech("They're 28 yuan" if i==3 else r['target'])
        expect(el('match')).to_be_visible()
        if not i:
            bid(68)
            expect(p.locator('.mk-msg')).to_contain_text('请先完整')
        expect(p.locator('.mk-msg')).to_contain_text('听到了',timeout=13000)
        bid(11)
        expect(p.locator('.mk-msg')).to_contain_text('不一致')
        bid(r['cash'] if i==3 else r['price'])
        if i==2:
            reload()
            expect(el('speak')).to_be_visible()
            speech('How about 28 yuan?',True)
            speech('How about 20 yuan?')
        expect(el('pay')).to_be_visible()
        if i==3:snap('cash')
        tap('coin:1')
        tap('pay')
        expect(p.locator('.mk-msg')).to_contain_text('还不够')
        tap('clear')
        for amount in [[10,2],[10,5,1],[10],[20,2]][i]:
            tap('coin:'+str(amount))
        tap('pay')
        expect(el('next')).to_be_visible()
        if i==1:
            reload()
            expect(p.locator('.mk-card')).to_contain_text('录音自评')
        tap('next')
        print('PASS shop round',i+1,flush=True)
    expect(p.locator('.mk-card h2')).to_contain_text('4 笔')
    assert [v['balance'] for v in prog()['records']]==[12,16,10,22]
    reload()
    snap('summary')
    tap('exit')
    assert player(p)['stars']==5
    print('PASS persistent receipts. No extra ranked stars in practice.',flush=True)

if __name__=='__main__':run(test)

