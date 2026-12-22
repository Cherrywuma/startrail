"""Play through the harbour on a temporary phone profile. Only ASR is simulated."""
from play import click, path, player, active_question, game_snapshot, submit, expect
from unit6 import run


def unlock(p):
    """Finish Unit 6 in the test browser via the engine. Leave the selector empty."""
    p.evaluate("""() => {
        const key='startrail.v1', db=JSON.parse(localStorage.getItem(key))
        const profile=db.players[db.active], prior=COURSES.find(c=>c.id==='yl-2026-5a-6')
        for(const [i,stage] of prior.stages.entries()){
            const state=Game.state(profile,prior,i)
            if(state.clear)continue
            const run=Game.begin(profile,prior,i)
            for(const id of run.order){
                const q=Game.current(state,stage)
                if(q.id!==id)throw Error('Unexpected Unit 6 prompt')
                const reply=q.type==='echo'?100:q.fields?q.fields.map(row=>row[1]):q.answer
                if(!Game.answer(profile,prior,i,reply).ok)throw Error('Rejected: '+q.id)
                Game.advance(profile,prior,i)
            }
            if(!state.clear)throw Error('Unit 6 stage did not clear: '+stage.id)
        }
        profile.filter={}
        localStorage.setItem(key,JSON.stringify(db))
    }""")
    p.reload()
    assert not player(p)['filter']
    expect(p.locator('[data-act="direct:2"]')).to_be_visible()


def check_locked(p):
    click(p, 'direct:2')
    expect(p.locator('#panel')).to_contain_text('地图尚未解锁')
    expect(p.locator('#panel')).to_contain_text('Unit 6')
    expect(p.locator('.mapWrap')).to_have_count(0)
    click(p, 'close')


def test(p):
    u = p.evaluate("COURSES.find(u=>u.id==='yl-2026-5a-7')")
    check_locked(p)
    unlock(p)
    click(p, 'direct:2')
    expect(p.locator('.mapWrap.harbor')).to_be_visible()
    expect(p.locator('[data-act=market]')).to_be_visible()
    expect(p.locator('[data-act=festival],[data-act=lane]')).to_have_count(0)
    expect(p.locator('.node.locked')).to_have_count(4)
    p.screenshot(path='tests/u7-map.png')
    print('PASS direct shortcut blocked until Unit 6 victory, harbour map open', flush=True)

    for i, stage in enumerate(u['stages']):
        path(p, f'stage:{i}', 'resume')
        if i == 0:
            p.screenshot(path='tests/u7-battle.png')
            click(p, 'answer:0')
            expect(p.locator('#toast')).to_contain_text('先完整听')
            expect(p.locator('.response')).to_have_count(0)
        seen = []
        for j in range(len(stage['questions'])):
            q = active_question(p, u, stage)
            seen.append(q['id'])
            submit(p, q)
            if (i,j) in ((0,2),(4,14)):
                before = game_snapshot(p)
                p.reload()
                assert game_snapshot(p) == before
                path(p, 'start', f'stage:{i}')
                expect(p.locator('.response.good')).to_be_visible()
                expect(p.locator('.question')).to_have_attribute('data-qid', q['id'])
                if i == 4:
                    expect(p.locator('.seal.broken')).to_have_count(3)
            click(p, 'next')
        assert sorted(seen) == sorted(q['id'] for q in stage['questions'])
        expect(p.locator('.summary h1')).to_contain_text('远征胜利')
        profile = player(p)
        assert profile['stars'] == 6+i
        assert profile['progress'][u['id']][stage['id']]['clear']
        print('PASS Unit 7 stage', i+1, len(seen), 'rounds', flush=True)

    expect(p.locator('.report .mint')).to_have_count(4)
    expect(p.locator('.summary')).to_contain_text('本单元已通关')
    click(p, 'home')
    p.reload()
    expect(p.locator('.chapter')).to_contain_text('5/5')
    path(p, 'players', 'player:1')
    assert player(p)['stars'] == 0 and not player(p)['filter']
    check_locked(p)
    path(p, 'players', 'player:0')
    expect(p.locator('.chapter')).to_contain_text('Shopping smart')
    expect(p.locator('.chapter')).to_contain_text('5/5')
    assert player(p)['progress'][u['id']] == profile['progress'][u['id']]
    print('PASS resume after reload, boss shields, isolated saves and ranks', flush=True)


if __name__ == '__main__':
    run(test)
