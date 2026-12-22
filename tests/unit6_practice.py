"""Check the independent English units, the campaign artwork and Unit 6 practice modes."""
from unit6 import run
from play import path,click,player,expect
from ink import points,draw


def practice(p):
    p.screenshot(path='tests/u6-home.png')
    path(p,'direct:1','reader')
    for page in range(70,82):
        expect(p.locator('.rd-cover')).to_contain_text('P'+str(page))
        assert p.evaluate('document.body.scrollWidth<=innerWidth')
        if page==75:
            p.locator('[data-rd=zh]').first.tap()
            p.screenshot(path='tests/u6-reader.png')
            p.locator('[data-rd="hear:0"]').tap()
            p.wait_for_function("testEnded>=1")
        if page!=81:p.locator('[data-rd=next]').tap()
    p.locator('[data-rd=exit]').first.tap()
    click(p,'lab')
    def tap(id):p.locator('[data-lab="'+id+'"]').last.tap()
    vocab=p.evaluate('COURSES.find(u=>u.unit===6).vocab.map(v=>v[0])')
    items=sorted(set(part for word in vocab for part in word.split()))
    guesses=p.evaluate("async sets=>Promise.all(sets.map(async s=>(await Ink.read(s)).map(x=>x.value)))",[points(w) for w in items])
    misses=[(w,g) for w,g in zip(items,guesses) if w not in g]
    print('Unit 6 synthetic glyphs:',len(items),'words, unrecognized:', misses,flush=True)
    slot=str(vocab.index("wall"))
    tap('pick:'+slot)
    tap('choose:'+slot)
    tap('choose:'+slot)
    tap('next')
    p.evaluate("window.testSpeech='wall'")
    tap('speak')
    tap('next')
    tap('ink')
    draw(p,'wall')
    p.locator('.ink-candidates').get_by_text('wall',exact=True).tap()
    p.screenshot(path='tests/u6-ink.png')
    p.locator('[data-ink=commit]').tap()
    tap('next')
    tap('weapons')
    expect(p.locator('[data-ar=wear]')).to_be_visible()
    p.locator('[data-ar=wear]').tap()
    p.locator('[data-ar=exit]').tap()
    path(p,'stage:0','resume')
    expect(p.locator('.ar-grip')).to_have_count(1)
    path(p,'map','home','unit','setUnit:8','start','arsenal')
    expect(p.locator('[data-ar=wear]')).to_have_count(0)
    assert not player(p)['stars']
    print('PASS P70–81, local audio, independent wall recognition, speech, handwritten word, unit-bound weapon',flush=True)


if __name__=='__main__':
    run(practice)

