"""Regression tests for unconstrained synthetic pen paths. No real handwriting collected."""
from ink import draw, points
from play import expect
from unit6 import run


def word_paths(text, *, slant=0, tilt=0, jitter=0, gap=60, split=False, uneven=0, join=False):
    strokes=[]
    x=y=0
    for j,word in enumerate(text.replace('-', ' ').split(' ')):
        if j:
            if split:
                x=0
                y+=165
            else:
                x+=gap
        for i,stroke in enumerate(points(word)):
            xy=[]
            for a,b in stroke:
                px=x+a+slant*(90-b)
                py=y+90+(b-90)*(1+uneven*((i%3)-1))+tilt*px+((i%3)-1)*jitter
                xy.append([px,py])
            if join and strokes and 0 < xy[0][0]-strokes[-1][-1][0] < 45 and abs(strokes[-1][-1][1]-xy[0][1])<45:
                strokes[-1].extend(xy)
            else:
                strokes.append(xy)
        x+=max(a for line in points(word) for a,b in line)
    return strokes


def check(p):
    cases=[
      ('the high jump', {}), ('feel good', {'split':True}),
      ('twenty-eight', {'gap':80}),('pocket money', {'split':True}),
      ('the high jump', {'split':True}), ('water', {'tilt':.23}),
      ('letter', {'slant':.38}),('study',{'uneven':.18}),
      ('water', {'join':True}), ('understand',{'tilt':-.24}),
      ('football', {'jitter':7}), ('twenty-eight', {'split':True}),
    ]
    bad=[('woter','water'),('watter','water'),('studies','study'),('the high hand','the high jump'),
         ('write','right'),('fast','last'),('moom','moon'),('Mayy','May'),('Jun','June'),
         ('Juen','June'),('mon','moon'), ('pocket monkey','pocket money')]
    controls=[[],[[[0,0],[400,0]]],[[[5,5],[205,165]]],[[[200,35],[40,80],[100,160],[10,20],[80,130]]]]
    paths=[(word_paths(w,**variant),w) for w,variant in cases]+[(word_paths(s),w) for s,w in bad]+[(s,'water') for s in controls]
    rows=p.evaluate('''async paths=>{
      const out=[]
      for(const [s,word] of paths)out.push((await Ink.read(s,word)).map(r=>r.value))
      return out
    }''',paths)
    errors=[]
    for i,((s,word),reads) in enumerate(zip(paths,rows)):
        intended=i<len(cases)
        if intended!=(word in reads):errors.append((cases[i] if intended else i,word,reads))
        print(i,word,reads,flush=True)
    assert not errors,errors
    print('PASS tilted, uneven, connected and multiline writing. Incorrect spellings and stray marks rejected.')
    p.evaluate("""() => Ink.open({word:'water',hint:'水',listen:false,onResult:r=>window.result=r,onParent:()=>{}})""")
    canvas=p.locator('.ink-write canvas')
    assert canvas.bounding_box()['height']>230
    assert p.evaluate("getComputedStyle(document.querySelector('.ink-write'),'::after').content==='none'")
    expect(p.locator('[data-parent=ink]')).to_be_visible()
    expect(p.locator('[data-ink=commit]')).to_be_disabled()
    draw(p,'water')
    p.locator('.ink-candidates').get_by_text('water',exact=True).tap()
    p.screenshot(path='tests/freeink.png')
    p.locator('[data-ink=commit]').tap()
    assert p.evaluate('window.result.ok')
    p.evaluate("""() => Ink.open({word:'the high jump',hint:'跳高',listen:false,onResult:r=>window.result=r,onParent:()=>{}})""")
    p.locator('[data-ink=swap]').tap()
    p.locator('.ink-input').fill('the high hand')
    p.locator('[data-ink=commit]').tap()
    assert not p.evaluate('window.result.ok')
    print('PASS blank paper, UI inference, parent entry and strict keyboard.')


if __name__=='__main__':run(check)
