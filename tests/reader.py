"""Touch through the bilingual reader and local bookshelf, without test state."""
from playwright.sync_api import sync_playwright, expect
from play import ROOT, path, player, preview, INIT


def rd(page,key):
    return page.locator(f'[data-rd="{key}"]').first


def tap(page,key):
    rd(page,key).tap()


def jump(page,index):
    tap(page,'menu')
    tap(page,f'jump:{index}')


def read(page):
    path(page,'quick','reader')
    data=page.evaluate('ReaderData[COURSES[0].id]')
    pages=data['pages']
    assert [p['page'] for p in pages]==list(range(94,106))
    expected=set()
    for card in pages:
        for n,(en,zh) in enumerate(card['lines'],1):
            assert zh and en.count('[')==en.count(']')==1
            expected.add(f"u8r-{card['page']}-{n}.mp3")
    clips={f.name for f in (ROOT/'assets'/'voice').glob('u8r-*.mp3') if f.stat().st_size>5000}
    assert clips==expected and len(clips)==69
    # The page reads itself aloud on arrival; the same button stops it.
    expect(rd(page,'all')).to_have_text('停止')
    page.wait_for_function('testEnded>=1',timeout=20000)
    tap(page,'all')
    expect(rd(page,'all')).to_have_text('连听')
    page.evaluate('testEnded=0')
    tap(page,'slow')
    tap(page,'hear:0')
    page.wait_for_function('testEnded>=1',timeout=14000)
    tap(page,'slow')
    tap(page,'all')
    expect(rd(page,'all')).to_have_text('停止')
    tap(page,'all')
    expect(rd(page,'all')).to_have_text('连听')
    for i,card in enumerate(pages):
        if i:
            tap(page,'next')
        expect(page.locator('.rd-cover')).to_contain_text(card['title'])
        expect(page.locator('.rd-en')).to_have_count(len(card['lines']))
        assert page.evaluate("document.body.scrollWidth<=innerWidth")
    print('PASS 12 page sequence, 69 local audio files, slow MP3 and continuous play controls',flush=True)
    jump(page,5)
    tap(page,'zh')
    expect(page.locator('.rd-line p')).to_have_count(9)
    tap(page,'mask')
    expect(page.locator('.rd-gap')).to_have_count(9)
    expect(page.locator('.rd-en').first).not_to_contain_text('Chinese New Year')
    tap(page,'show:0')
    expect(page.locator('.rd-en').first).to_contain_text('Chinese New Year')
    tap(page,'tell')
    expect(page.locator('.rd-en')).to_have_count(0)
    tap(page,'check')
    tap(page,'yes')
    page.reload()
    path(page,'start','reader')
    expect(page.locator('.rd-cover')).to_contain_text('P99')
    expect(page.locator('.rd-status')).to_contain_text('已复述')
    expect(page.locator('.rd-line p')).to_have_count(9)
    print('PASS translation, recall, oral self-check, page and rating persisted',flush=True)


def personal(page):
    records=[]
    page.on('request',lambda r:records.append(r.url))
    tap(page,'own')
    text='This is a sentence.\nA <b>book</b> is mine!'
    pic=page.screenshot(type='png')
    page.locator('#rd-pics').set_input_files([
        {'name':name,'mimeType':'image/png','buffer':pic}
        for name in ['99.png','100.png']])
    page.locator('#rd-text').fill(text)
    tap(page,'save')
    expect(page.locator('.rd-photo img')).to_be_visible()
    assert page.locator('.rd-photo img').get_attribute('src').startswith('blob:')
    expect(page.locator('.rd-en')).to_have_count(2)
    expect(page.locator('.rd-en').last).to_contain_text('<b>book</b>')
    expect(page.locator('.rd-en b')).to_have_count(0)
    tap(page,'zoom')
    assert page.locator('.rd-photo').evaluate('e=>e.scrollWidth>e.clientWidth')
    tap(page,'mask')
    expect(page.locator('.rd-gap')).to_have_count(2)
    tap(page,'next')
    expect(page.locator('.rd-photo img')).to_be_visible()
    tap(page,'prev')
    expect(page.locator('.rd-en')).to_have_count(2)
    assert all(url.startswith(('blob:','data:')) for url in records),records
    assert 'sentence' not in page.evaluate('JSON.stringify(localStorage)')
    page.reload()
    path(page,'start','reader')
    expect(page.locator('.rd-photo img')).to_be_visible()
    expect(page.locator('.rd-en').first).to_have_text('This is a sentence.')
    tap(page,'exit')
    path(page,'home','players','player:1','quick','reader')
    jump(page,5)
    tap(page,'own')
    expect(page.locator('#rd-text')).to_have_value('')
    expect(page.locator('.rd-photo')).to_have_count(0)
    tap(page,'exit')
    path(page,'home','players','player:0','start','reader')
    expect(page.locator('.rd-photo img')).to_be_visible()
    tap(page,'edit')
    page.once('dialog',lambda dialog:dialog.accept())
    tap(page,'delete')
    expect(page.locator('#rd-text')).to_have_value('')
    tap(page,'next')
    expect(page.locator('.rd-photo img')).to_be_visible()
    tap(page,'edit')
    page.once('dialog',lambda dialog:dialog.accept())
    tap(page,'delete')
    expect(page.locator('#rd-text')).to_have_value('')
    tap(page,'game')
    expect(page.locator('.rd-en')).to_have_count(8)
    tap(page,'exit')
    stats=player(page)
    assert not stats['stars'] and not stats['xp'] and not stats['history']
    print('PASS multi-page import, mask, zoom, escaping, private storage, player isolation, deletion and unchanged scores',flush=True)


if __name__=='__main__':
    with preview() as url,sync_playwright() as api:
        browser=api.chromium.launch(headless=True,executable_path=api.chromium.executable_path)
        page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.add_init_script(INIT)
        page.goto(url)
        page.set_default_timeout(10000)
        try:
            read(page)
            page.set_viewport_size({'width':320,'height':640})
            personal(page)
            assert not errors,errors
        except Exception:
            print('Page errors',errors,page.locator('body').inner_text()[:500].encode('unicode_escape'))
            raise
        finally:
            browser.close()

