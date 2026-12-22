"""Synthetic pen paths through the real local model. No estimate of children's handwriting accuracy."""
import sys
from pathlib import Path
from play import INIT, path, player, preview, click, expect, sync_playwright
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from ink_glyphs import SAMPLES


def points(word):
    x, paths=0,[]
    for char in word:
        glyph=SAMPLES[char][0]
        for stroke in glyph:
            paths.append([[(x+a)*10, b*10] for a,b in stroke])
        x+=max(a for stroke in glyph for a,b in stroke)+2.25
    return paths


def draw(page, word):
    paper=page.locator('.ink-write canvas')
    box=paper.bounding_box()
    paths=points(word)
    scale=min(box['width']*.85/max(x for stroke in paths for x,_ in stroke),box['height']*.52/90)
    for stroke in paths:
        for i,(x,y) in enumerate(stroke):
            page.mouse.move(box["x"]+box['width']*.08+x*scale,box['y']+box['height']*.18+y*scale)
            if i==0: page.mouse.down()
        page.mouse.up()


def trial(page):
    path(page,'quick','stage:0','lesson:0:0:intro')
    expect(page.locator('.lesson-count')).to_contain_text('1 / 6')
    click(page,'lesson:0:5:intro')
    page.locator('#panel [data-act="stage:0"]').tap()
    path(page,'close','lab')
    def tap(action):
        page.locator('[data-lab="'+action+'"]').last.tap()
    def pad(button):
        page.locator('[data-ink="'+button+'"]').tap()
    words=page.evaluate("COURSES[0].vocab.map(r=>r[0]).filter(w=>!w.includes(' '))")
    wrong=['moom','Mayy','Jun','Juen','june','mon']
    guesses=page.evaluate('async sets=>Promise.all(sets.map(async s=>(await Ink.read(s)).map(x=>x.value)))',
        [points(x) for x in words+wrong]+[[],[[[0,0],[120,0]]],[[[1,1],[2,4]]]])
    print([(w,g) for w,g in zip(words+wrong,guesses) if w not in g],flush=True)
    assert all(w in g for w,g in zip(words,guesses)),guesses
    assert guesses[-3:]==[[],[],[]]
    assert all(not g or g[0]!=target for g,target in zip(guesses[len(words):],['moon','May','June','June','June','moon']))
    print('PASS synthetic whole-word candidates and negative controls',flush=True)
    tap('pick:0')
    for i in range(2): tap('choose:0')
    tap('next')
    page.evaluate("window.testSpeech='June'")
    tap('speak')
    expect(page.locator('.lb-mic .amber')).to_contain_text('June')
    page.evaluate("window.testSpeech='May'")
    tap('speak')
    tap('next')
    tap('ink')
    expect(page.locator('[data-ink=commit]')).to_be_disabled()
    expect(page.locator('.ink-input')).to_be_hidden()
    draw(page,'M')
    pad('undo')
    pad('room')
    expect(page.locator('.ink-write canvas')).to_have_attribute('width','1620')
    pad('clear')
    draw(page,'May')
    page.locator('.ink-candidates').get_by_text("May",exact=True).tap()
    page.screenshot(path='tests/ink-real.png')
    pad('commit')
    expect(page.locator('.lb-board')).to_contain_text('三项通过')
    tap('next')
    page.reload()
    path(page,'start','lab')
    assert player(page)['practice']['yl-2026-5a-8']['lab']['words']['May']['writing']=='手写'
    tap('pick:11')
    tap('choose:11')
    tap('choose:11')
    tap('next')
    page.evaluate("window.testSpeech='lion dances'")
    tap('speak')
    tap('next')
    tap('ink')
    for token in ['lion','dance']:
        pad('swap')
        page.locator('.ink-input').fill(token)
        pad('commit')
    expect(page.locator('.lb-board')).to_contain_text('三项通过')
    tap('list')
    tap('batch')
    for idx in [1,2,3]:
        tap('choose:'+str(idx))
        tap('choose:'+str(idx))
        tap('next')
    expect(page.locator('.lb-mic')).to_be_visible()
    tap('list')
    tap('hard')
    keys=page.evaluate("""()=>{
        const clues=RecallClues[COURSES[0].id]
        return Object.fromEntries(COURSES[0].vocab.map(([en],i)=>[clues[en],[i,en]]))
    }""")
    assert len(keys)==25 and all(t for t in keys)
    group=[]
    for _ in range(3):
        clue=page.locator('.lb-riddle').inner_text()
        index,answer=keys[clue]
        group.append([clue,index,answer])
        assert not page.locator('.lb-board h1, .lb-board [data-lab^="hear:"]').count()
        page.evaluate("s=>window.testSpeech=s",answer)
        tap('speak')
        tap('next')
    for clue,index,answer in group:
        expect(page.locator('.lb-riddle')).to_have_text(clue)
        tap('ink')
        for token in answer.split():
            expect(page.locator('[data-ink=hear]')).to_be_hidden()
            pad('swap')
            page.locator('.ink-input').fill(token)
            pad('commit')
        assert not page.locator('.lb-board h1').count()
        tap('next')
    for clue,index,answer in group:
        expect(page.locator('.lb-board h1')).to_have_text(answer)
        tap('choose:'+str(index))
        tap('choose:'+str(index))
        tap('next')
    passed=player(page)['practice']['yl-2026-5a-8']['lab']['words']
    assert all(passed[answer]['challenge'] for _,_,answer in group)
    print('PASS all retrieval clues defined, no answer leak before final recognition',flush=True)
    tap('leave')
    print('PASS double recognition, speech retry, pen input, phrase, batch and reload',flush=True)
    # Put the local session just over budget. Already completed questions are safe.
    page.evaluate("""()=>{
        const data=JSON.parse(localStorage.getItem('startrail.v1'))
        data.players[0].studyClock={elapsed:901000,last:Date.now()}
        localStorage.setItem('startrail.v1',JSON.stringify(data))
    }""")
    # Restore the persisted time before another app script runs.
    page.add_init_script("""if(!sessionStorage.getItem('clock')){
      const data=JSON.parse(localStorage.getItem('startrail.v1'))
      data.players[0].studyClock={elapsed:901000,last:Date.now()}
      localStorage.setItem('startrail.v1',JSON.stringify(data))
      sessionStorage.setItem('clock','true')
    }""")
    page.reload()
    path(page,'start','stage:0','resume')
    expect(page.locator('dialog.take-break')).to_be_visible()
    page.locator('dialog.take-break button').tap()
    path(page,'close','lab')
    tap('batch')
    expect(page.locator('dialog.take-break')).to_be_visible()
    page.locator('dialog.take-break button').tap()
    page.evaluate("()=>{let now=Date.now();Date.now=()=>now+122000}")
    tap('batch')
    expect(page.locator('.lb-board')).to_be_visible()
    print('PASS break across activities and timed recovery',flush=True)


if __name__=='__main__':
    with preview() as url, sync_playwright() as app:
        b=app.chromium.launch(executable_path=app.chromium.executable_path)
        p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
        p.set_default_timeout(5200)
        errors=[]
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.add_init_script(INIT)
        p.goto(url)
        try:
            trial(p)
            assert not errors,errors
        except Exception:
            print(errors,p.locator('body').inner_text()[-180:].encode('unicode_escape'))
            raise
        finally:
            b.close()
