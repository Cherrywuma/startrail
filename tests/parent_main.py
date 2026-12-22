"""Parent approval in the campaign, boss, revival, word lab and rush. Pass a part name, or run all in order."""
import sys
from play import path, click, player, saved, active_question, submit, expect
from unit6 import run
from ink import draw

PIN, NEW = '0471', '8052'
U8 = "COURSES.find(u=>u.id==='yl-2026-5a-8')"


def log(p): return player(p).get('approvals', [])


def send(p, **values):
    for name, value in values.items():
        p.locator(f'#guardian [name={name}]').fill(value)
    p.locator('#guardian [type=submit]').tap()


def error(p, text): expect(p.locator('#guardian .gd-error')).to_contain_text(text, timeout=15000)


def set_pin(p):
    path(p, 'settings', 'guardian')
    send(p, pin=PIN, confirm=PIN)
    expect(p.locator('#guardian [data-g=change]')).to_be_visible(timeout=15000)
    p.locator('#guardian [data-g=close]').first.tap()
    click(p, 'close')


def ask(p, key='battle'): p.locator(f'[data-parent={key}]').tap()


def approve(p, key='battle', pin=PIN):
    count = len(log(p))
    ask(p, key)
    send(p, pin=pin)
    expect(p.locator('#guardian')).to_have_count(0, timeout=15000)
    assert len(log(p)) == count+1


def jump(p, stage, kinds=None, skill=None, wrong=0):
    """Use the real engine to clear earlier stages, then stop at the wanted kind of question."""
    p.evaluate("""([i,kinds,skill,wrong])=>{
      const db=JSON.parse(localStorage.getItem('startrail.v1')),me=db.players[db.active],u=%s
      me.filter={grade:u.grade,term:u.term,subject:u.subject,unit:u.unit}
      const right=q=>q.type==='echo'?100:q.fields?q.fields.map(f=>f[1]):q.answer
      for(let n=0;n<=i;n++){
        const s=Game.state(me,u,n)
        if(n<i&&s.clear)continue
        // Earlier stages may still owe a revival round before they clear.
        do{Game.begin(me,u,n)
        while(s.run){
          const q=Game.current(s,u.stages[n])
          if(n===i&&(!kinds||kinds.includes(q.type))&&(!skill||q.skill===skill)&&!wrong)break
          const miss=n===i&&wrong&&q.skill===skill
          if(miss)wrong--
          Game.answer(me,u,n,miss?q.type==='echo'?0:q.fields?q.fields.map(()=>'x'):'x':right(q));Game.advance(me,u,n)
        }}while(n<i&&!s.clear)
      }
      localStorage.setItem('startrail.v1',JSON.stringify(db))}""" % U8, [stage, kinds, skill, wrong])
    p.reload()
    path(p, 'start', f'stage:{stage}')
    if not p.locator('.question').count(): click(p, 'resume')


def state(p, stage):
    unit = p.evaluate(U8)
    return player(p)['progress'][unit['id']][unit['stages'][stage]['id']]


def now(p, stage):
    unit = p.evaluate(U8)
    return active_question(p, unit, unit['stages'][stage])


def misread(p, q):
    """The recogniser mishears twice: the first is free, the second costs health."""
    if q.get('audio') and not q.get('recall'):
        before = p.evaluate('testEnded'); click(p, 'hear')
        p.wait_for_function('n=>testEnded>n', arg=before, timeout=15000)
    p.evaluate("testSpeech='purple elephant'")
    click(p, 'speak'); expect(p.locator('#micro .amber')).to_contain_text('不扣血')
    click(p, 'speak'); expect(p.locator('.response.bad')).to_be_visible()


def pin(p):
    jump(p, 1, ['echo'])
    ask(p); expect(p.locator('#guardian')).to_contain_text('还没有设置密码')
    p.locator('#guardian [data-g=close]').first.tap()
    path(p, 'map', 'home'); set_pin(p); path(p, 'start', 'stage:1')
    before = saved(p)
    ask(p); send(p, pin='12'); error(p, '四位数字')
    send(p, pin='9999'); error(p, '不正确')
    assert log(p) == [] and state(p, 1)['run']['feedback'] is None
    p.locator('.gd-cancel').tap(); expect(p.locator('#guardian')).to_have_count(0)
    assert state(p, 1)['run'] == before['players'][0]['progress']['yl-2026-5a-8'][p.evaluate(U8)['stages'][1]['id']]['run']
    approve(p); expect(p.locator('.response.good')).to_be_visible()
    assert p.locator('[data-parent]').count() == 0
    path(p, 'next'); assert state(p, 1)['run']['feedback'] is None, 'one PIN approves one question'
    path(p, 'map', 'home', 'settings', 'guardian'); send(p, pin=PIN)
    p.locator('#guardian [data-g=change]').tap(timeout=15000)
    send(p, old='1111', pin=NEW, confirm=NEW); error(p, '不正确')
    send(p, old=PIN, pin=NEW, confirm='0000'); error(p, '两次密码不一致')
    send(p, old=PIN, pin=NEW, confirm=NEW)
    expect(p.locator('#guardian article')).to_have_count(1, timeout=15000)
    p.locator('#guardian [data-g=close]').first.tap(); click(p, 'close')
    path(p, 'start', 'stage:1'); ask(p); send(p, pin=PIN); error(p, '不正确')
    send(p, pin=NEW); expect(p.locator('.response.good')).to_be_visible(timeout=15000)
    click(p, 'next'); ask(p)
    for _ in range(5): send(p, pin='1234'); p.wait_for_function("!document.querySelector('#guardian [type=submit]').disabled")
    error(p, '30 秒'); send(p, pin=NEW); error(p, '秒后重试')
    assert PIN not in p.evaluate("localStorage.getItem('startrail.guardian.v1')")
    assert NEW not in p.evaluate("localStorage.getItem('startrail.guardian.v1')")
    print('PASS no PIN yet, short, wrong, cancel, correct, one use only, change PIN, lockout', flush=True)


def recover(p):
    set_pin(p); jump(p, 1, ['echo'])
    clean = state(p, 1); hist = player(p)['history']
    misread(p, now(p, 1))
    hurt = state(p, 1); assert hurt['run']['hp'] < clean['run']['hp'] and hurt['errors'] and player(p)['history'] != hist
    p.reload(); path(p, 'start', 'stage:1'); expect(p.locator('.response.bad')).to_be_visible()
    approve(p); expect(p.locator('.response.good')).to_be_visible()
    after = state(p, 1)
    assert after['run']['hp'] >= clean['run']['hp'] and after['errors'] == clean['errors'] and player(p)['history'] == hist
    assert after['run']['combo'] == clean['run']['combo']+1 and after['run']['right'] == clean['run']['right']+1
    print('PASS misheard speech restored after a reload: health, combo, mistakes', flush=True)
    click(p, 'next'); misread(p, now(p, 1)); click(p, 'next')
    expect(p.locator('.response')).to_have_count(0); assert state(p, 1)['errors'], 'too late once the next round starts'
    # Writing, including the ink pad button.
    jump(p, 3, ['input']); q = now(p, 3); hist = player(p)['history']; hp = state(p, 3)['run']['hp']
    path(p, 'keyboard'); p.locator('.field').fill('zzz'); p.locator('#writing button').tap()
    expect(p.locator('.response.bad')).to_be_visible(); approve(p); expect(p.locator('.response.good')).to_be_visible()
    assert player(p)['history'] == hist and state(p, 3)['run']['hp'] >= hp and not state(p, 3)['errors']
    click(p, 'next')
    while now(p, 3)['type'] != 'input': approve(p); click(p, 'next')
    path(p, 'handwrite'); draw(p, 'xz'); approve(p, 'ink')
    expect(p.locator('.ink-pad')).to_have_count(0); expect(p.locator('.response.good')).to_be_visible()
    # Reading and listening never offer the button.
    for stage, kinds in ((0, None), (2, None)):
        jump(p, stage, kinds); assert p.locator('[data-parent]').count() == 0
    print('PASS writing, ink pad, no button for listening or reading', flush=True)


def boss(p):
    set_pin(p); jump(p, 4, ['echo'], '说'); before = state(p, 4)['run']['score'].get('说', {'right': 0})['right']
    misread(p, now(p, 4)); approve(p); expect(p.locator('.response.good')).to_be_visible()
    assert state(p, 4)['run']['score']['说']['right'] == before+1; click(p, 'next')
    while state(p, 4)['run']:
        q = now(p, 4)
        if p.locator('[data-parent=battle]').count(): approve(p)
        else: submit(p, q)
        click(p, 'next')
    expect(p.locator('.summary h1')).to_contain_text('远征胜利')
    me = player(p); assert 'violet' in me['owned'] and me['stars'] == 5 and state(p, 4)['clear']
    assert all('蚀月王庭' in x['label'] for x in me['approvals'])
    print('PASS boss speech and writing by parent, normal stars and loot', flush=True)


def revive(p):
    set_pin(p); jump(p, 3, None, '写', wrong=3)
    s = state(p, 3); assert s['run']['revive'] and len(s['errors']) == 3, s
    q = now(p, 3); approve(p); assert state(p, 3)['errors'][q['id']] == 1
    click(p, 'next')
    # A misjudged second attempt must not reset the streak.
    while now(p, 3)['id'] != q['id']: approve(p); click(p, 'next')
    if q['type'] == 'input':
        path(p, 'keyboard'); p.locator('.field').fill('zzz'); p.locator('#writing button').tap()
        expect(p.locator('.response.bad')).to_be_visible(); assert state(p, 3)['errors'][q['id']] == 0
    approve(p); assert q['id'] not in state(p, 3)['errors']; click(p, 'next')
    while state(p, 3)['run']: approve(p); click(p, 'next')
    expect(p.locator('.summary h1')).to_contain_text('弱项已补齐')
    assert all(h['fixed'] for h in player(p)['history'].values()) and '复活战' in log(p)[0]['label']
    first = saved(p)['players'][0]
    path(p, 'home', 'players', 'player:1'); assert log(p) == [] and not player(p)['stars']
    jump(p, 1, ['echo']); approve(p); assert len(log(p)) == 1
    assert saved(p)['players'][0]['approvals'] == first['approvals'] and saved(p)['players'][0]['stars'] == first['stars']
    p.reload(); assert len(log(p)) == 1
    print('PASS revival streaks, shared PIN, separate logs for both players', flush=True)


def lab(p):
    set_pin(p); jump(p, 0); path(p, 'map', 'lab')
    tap = lambda a: p.locator(f'[data-lab="{a}"]').last.tap()
    word = lambda: player(p)['practice']['yl-2026-5a-8']['lab']
    tap('pick:0'); assert p.locator('[data-parent]').count() == 0
    tap('choose:0'); tap('choose:0'); tap('next'); clean = word()
    p.evaluate("testSpeech='purple elephant'"); tap('speak'); expect(p.locator('.lb-mic .amber')).to_be_visible()
    tap('speak'); expect(p.locator('[data-lab=next]')).to_be_visible()
    assert 'misses' in str(word()) and 'misses' not in str(clean)
    approve(p, 'lab'); assert 'misses' not in str(word()) and '家长确认' in str(word()); tap('next')
    tap('ink'); p.locator('[data-ink=swap]').tap(); p.locator('.ink-input').fill('Mxy'); p.locator('[data-ink=commit]').tap()
    assert 'misses' in str(word()); approve(p, 'lab'); assert 'misses' not in str(word())
    expect(p.locator('.lb-board')).to_contain_text('三项通过')
    tap('next'); p.locator('[data-lab=list]').last.tap()
    slot = p.evaluate(U8+".vocab.findIndex(v=>v[0]==='lion dance')")
    tap(f'pick:{slot}'); tap(f'choose:{slot}'); tap(f'choose:{slot}'); tap('next'); approve(p, 'lab'); tap('next')
    tap('whole'); approve(p, 'ink'); expect(p.locator('.lb-board')).to_contain_text('三项通过')
    print('PASS word lab speech, spelling, whole phrase in the ink pad, misses undone', flush=True)


def rush(p):
    from rush import tap_word, dodge
    p.add_init_script("""testUnit='yl-2026-5a-8';const playAudio=HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play=function(...a){const k=Object.keys(window.VoiceFiles||{}).find(k=>this.src.endsWith('/'+VoiceFiles[k]))
        if(k)window.heard=k;return playAudio.apply(this,a)}""")
    set_pin(p); jump(p, 0); path(p, 'map', 'rush')
    hp = lambda: int(p.locator('[data-rush-hp]').inner_text())
    def wave(second):
        for _ in range(3):
            tap_word(p, meanings=second); p.locator('.rush-game[data-phase=pick]').wait_for(state='hidden')
        dodge(p)
    def mishear(n):
        for _ in range(n):
            p.locator('[data-rush=speak]').tap(); p.locator('.rush-game[data-phase=voice]').wait_for(state='hidden')
            p.wait_for_function("['voice','end'].includes(document.querySelector('.rush-game').dataset.phase)")
    p.locator('[data-rush=start]').tap(); wave(False); p.evaluate("testSpeech='purple elephant'")
    start = hp(); book = lambda: player(p)['practice']['yl-2026-5a-8']['rush']
    mishear(3); assert hp() == start-20; approve(p, 'rush')
    p.locator('.rush-goal').filter(has_text='1/2').wait_for(); assert hp() == start, (hp(), start)
    p.evaluate("testSpeech=''"); wave(True); p.evaluate("testSpeech='purple elephant'"); start = hp()
    mishear(1+-(-start//10)); expect(p.locator('.rush-result')).to_be_visible(); assert book()['totals']['played'] == 1
    approve(p, 'rush'); expect(p.locator('[data-rush=ink]')).to_be_visible(timeout=5000)
    assert book()['totals']['played'] == 0
    p.locator('[data-rush=ink]').tap(); p.locator('[data-ink=swap]').tap()
    p.locator('.ink-input').fill('zz'); p.locator('[data-ink=commit]').tap()
    expect(p.locator('.rush-layer')).to_contain_text('你的拼写'); approve(p, 'rush')
    expect(p.locator('.rush-result')).to_contain_text('试炼胜利'); expect(p.locator('.rush-result')).to_contain_text('家长确认 2 次')
    t = book()['totals']; assert t['played'] == t['win'] == 1 and t['writing'] == 0
    assert all(k.get('misses', 0) == 0 for w in book()['words'].values() for k in w.values()), book()['words']
    print('PASS rush health, a defeat by mishearing and dictation all reversible', flush=True)


def layout(p):
    set_pin(p); issues = []
    for size in ((320, 568), (360, 640), (390, 844), (430, 932), (844, 390)):
        p.set_viewport_size({'width': size[0], 'height': size[1]})
        jump(p, 3, ['input']); q = now(p, 3)
        def box(sel): return p.locator(sel).first.bounding_box()
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'), size
        parent = box('[data-parent=battle]')
        assert parent['height'] >= 40 and parent['x'] >= 0 and parent['x']+parent['width'] <= size[0]
        path(p, 'handwrite'); c, k, g, d = box('.ink-pad canvas'), box('[data-parent=ink]'), box('[data-ink=commit]'), box('.ink-pad')
        p.screenshot(path=f'tests/family-ink{size[0]}.png')
        fits = all(b['y']+b['height'] <= size[1] for b in (c, k, g))
        hit = p.evaluate("""()=>['[data-parent=ink]','[data-ink=commit]','.ink-pad canvas','[data-ink=clear]'].every(s=>{
          const b=document.querySelector(s).getBoundingClientRect();return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest(s)})""")
        print(size, 'canvas %dx%d, %.0f%% of height' % (c['width'], c['height'], 100*c['height']/size[1]), 'fits', fits, 'unobstructed', hit, flush=True)
        if not (fits and hit and c['width'] >= size[0]*(.8 if size[0] < 500 else .4)): issues.append(size)
        p.locator('[data-ink=close]').tap()
        ask(p); m = box('#guardian'); assert m['y'] >= 0 and m['y']+m['height'] <= size[1]
        p.locator('#guardian [data-g=close]').first.tap()
        jump(p, 1, ['echo']); p.screenshot(path=f'tests/family-speak{size[0]}.png')
    assert not issues, issues
    print('PASS phone layouts from 320 to 430 wide plus landscape', flush=True)


PARTS = dict(pin=pin, recover=recover, boss=boss, revive=revive, lab=lab, rush=rush, layout=layout)
if __name__ == '__main__':
    for name in sys.argv[1:] or PARTS: run(PARTS[name])
