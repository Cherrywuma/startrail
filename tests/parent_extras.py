"""Parent approval is per output task, never a shortcut around listening or puzzles."""
from play import path, click, player, expect
from unit6 import run
from unit7 import unlock
from festival import solve_board

PIN = '0471'


def exercise(p):
    def log():
        return player(p).get('approvals', [])

    def tap(group, step):
        p.locator(f'[data-{group}="{step}"]').tap()

    def blocked():
        expect(p.locator('[data-parent]')).to_have_count(0)

    def send_pin(value):
        p.locator('#guardian [name=pin]').fill(value)
        p.locator('#guardian [type=submit]').tap()

    def approve(word, key='pass', wrong=False):
        old = log()
        tap('parent', key)
        expect(p.locator('#guardian .gd-target')).to_contain_text(word)
        if wrong:
            send_pin('6632')
            expect(p.locator('.gd-error')).to_contain_text('不正确')
            assert log() == old
        send_pin(PIN)
        expect(p.locator('#guardian')).to_have_count(0, timeout=15000)
        history = log()
        assert len(history) == len(old)+1 and history[1:] == old
        assert word in history[0]['label'] and history[0]['unit'] and history[0]['time']

    def go(n, action):
        path(p, 'home', 'unit', f'setUnit:{n}', 'start', action)

    path(p, 'settings', 'guardian')
    p.locator('#guardian [name=confirm]').fill(PIN)
    send_pin(PIN)
    expect(p.locator('#guardian [data-g=change]')).to_be_visible(timeout=15000)
    p.locator('#guardian [data-g=close]').first.tap()
    click(p, 'close')
    unlock(p)
    before = player(p)

    path(p, 'direct:1', 'lane')
    for scene in range(2):
        approve('拼句', wrong=not scene)
        expect(p.locator('.ln-note')).to_contain_text('家长确认')
        if not scene:
            tap('lane', 'manual')
            tap('lane', 'record')
            expect(p.locator('[data-lane=finish]')).to_be_visible()
            tap('parent', 'pass')
            p.locator('#guardian [data-g=close]').first.tap()
            expect(p.locator('[data-lane=speak]')).to_be_visible()
            assert len(log()) == 1
        approve('口语')
        expect(p.locator('.ln-panel')).to_contain_text('家长确认')
        blocked()
        tap('lane', 'next')
    blocked()
    expect(p.locator('[data-lane=seal]')).to_be_visible()
    tap('lane', 'leave')
    print('PASS U6 separate sentence & speech PINs, wrong PIN, stopped recorder and wall gate', flush=True)

    go(7, 'market')
    blocked()
    tap('mk', 'item:pink')
    tap('mk', 'buy')
    blocked()
    tap('mk', 'right')
    approve('问价')
    blocked()
    expect(p.locator('#mk-amount')).to_be_visible()
    assert player(p)['practice']['yl-2026-5a-7']['market']['method']=='家长确认'
    tap('mk', 'exit')
    print('PASS U7 product, grammar and amount still required', flush=True)

    go(8, 'festival')
    for step in ['sort1', 'sort2', 'story', 'bridge', 'create']:
        blocked()
        solve_board(p)
        tap('fw', 'next:'+step)
    tap('fw', 'festival:autumn')
    p.locator('#fw-why').fill('because I like mooncakes')
    tap('fw', 'save')
    expect(p.locator('.fw-miss')).to_be_visible()
    approve('仿写')
    expect(p.locator('.fw-letter')).to_contain_text('because I like mooncakes.')
    approve('贺卡口述')
    expect(p.locator('.fw-feedback')).to_contain_text('口述已由家长确认')
    blocked()
    tap('fw', 'riddle')
    approve('口述线索')
    expect(p.locator('.fw-riddle')).to_contain_text('Mid-Autumn')
    blocked()
    tap('fw', 'exit')
    print('PASS U8 card, oral presentation & hints with independent logs', flush=True)

    go(2, 'relay')
    def ready():
        expect(p.locator('[data-rl=hear]')).to_contain_text('再听一次', timeout=20000)
    stages = p.evaluate("RelayData['yl-2026-5a-2'].stages")
    for r in stages[0]['rounds']:
        blocked()
        ready()
        p.locator('.rl-net').filter(has_text=r['answer']).tap()
        tap('rl', 'next')
    blocked()
    ready()
    tap('rl', 'hand:L')
    tap('rl', 'hand:R')
    approve('掌心的水', key='ink')
    expect(p.locator('.ink-pad')).to_have_count(0)
    expect(p.locator('.rl-reward')).to_contain_text('家长确认')
    tap('rl', 'next')
    for i in range(4):
        ready()
        if i==0:
            tap('rl', 'write')
            approve('动词接棒', key='ink')
        else:
            approve('动词接棒')
        tap('rl', 'next')
    blocked()
    ready()
    p.locator('.rl-face').filter(has_text='sad').tap()
    approve('队友来电')
    expect(p.locator('.rl-reward')).to_contain_text('家长确认')
    blocked()
    tap('rl', 'exit')
    count = len(log())
    p.reload()
    assert len(log())==count==14
    for key in ('stars','coins','xp','history'):
        assert player(p)[key]==before[key]
    path(p, 'players', 'player:1')
    assert log()==[]
    print('PASS U2 ink, transfer, speech, reload, player separation and unchanged stars', flush=True)

if __name__ == '__main__':
    run(exercise)
