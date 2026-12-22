"""Unit 2 on mobile Chromium. Exercises the real reader and handwriting model with synthetic paths."""
from ink import draw, points
from play import ROOT, click, expect, path, player
from reader import jump, tap
from unit6 import run


UNIT = 'yl-2026-5a-2'


def reader(p):
    pages = p.evaluate('id => ReaderData[id].pages', UNIT)
    assert [card['page'] for card in pages] == list(range(20, 32))
    expected = set()
    for index, card in enumerate(pages):
        if index:
            tap(p, 'next')
        expect(p.locator('.rd-cover')).to_contain_text(card['title'])
        expect(p.locator('.rd-en')).to_have_count(len(card['lines']))
        expect(p.locator('.rd-emblem svg')).to_have_count(1)
        assert p.evaluate('document.body.scrollWidth <= innerWidth')
        for line, (en, zh) in enumerate(card['lines'], 1):
            assert zh and en.count('[') == en.count(']') == 1
            expected.add(f"u2r-{card['page']}-{line}.mp3")
    clips = {f.name for f in (ROOT / 'assets' / 'voice').glob('u2r-*.mp3')
             if f.stat().st_size > 5000}
    assert clips == expected and len(clips) == 72
    jump(p, 6)
    expect(p.locator('.rd-cover')).to_contain_text('P26')
    tap(p, 'zh')
    expect(p.locator('.rd-line p')).to_have_count(6)
    tap(p, 'slow')
    with p.expect_response('**/u2r-26-2.mp3*') as audio:
        tap(p, 'hear:1')
    assert audio.value.ok
    p.wait_for_function('testEnded >= 1')
    tap(p, 'mask')
    expect(p.locator('.rd-gap')).to_have_count(6)
    expect(p.locator('.rd-en').nth(1)).not_to_contain_text('water')
    tap(p, 'show:1')
    expect(p.locator('.rd-en').nth(1)).to_contain_text('water')
    tap(p, 'tell')
    expect(p.locator('.rd-en')).to_have_count(0)
    tap(p, 'check')
    tap(p, 'yes')
    p.reload()
    path(p, 'start', 'reader')
    expect(p.locator('.rd-cover')).to_contain_text('P26')
    expect(p.locator('.rd-status')).to_contain_text('已复述')
    tap(p, 'exit')
    print('PASS P20–31, 72 MP3s, slow playback, translation, recall and saved rating', flush=True)


def handwriting(p):
    click(p, 'lab')
    vocab = p.evaluate('id => COURSES.find(u => u.id === id).vocab.map(v => v[0])', UNIT)
    parts = sorted({part for word in vocab for part in word.split()})
    guesses = p.evaluate("""async sets => Promise.all(sets.map(async strokes =>
        (await Ink.read(strokes)).map(x => x.value)))""", [points(part) for part in parts])
    misses = [(part, choices) for part, choices in zip(parts, guesses) if part not in choices]
    assert len(vocab) == 25 and not misses, misses
    print('PASS synthetic candidate check for all', len(parts), 'written parts', flush=True)

    def lab(action):
        p.locator(f'[data-lab="{action}"]').last.tap()

    def write(*words):
        lab('ink')
        for i, token in enumerate(words, 1):
            if len(words) > 1:
                expect(p.locator('.ink-clue')).to_contain_text(f'第 {i} / {len(words)} 个词')
            expect(p.locator('[data-ink=commit]')).to_be_disabled()
            draw(p, token)
            p.locator('.ink-candidates').get_by_text(token, exact=True).tap()
            p.locator('[data-ink=commit]').tap()

    for word, spoken in [('the high jump', 'the high jump'), ('write', 'right')]:
        slot = str(vocab.index(word))
        lab('pick:' + slot)
        lab('choose:' + slot)
        lab('choose:' + slot)
        lab('next')
        p.evaluate('s => window.testSpeech = s', spoken)
        lab('speak')
        lab('next')
        if word == 'the high jump':
            write('the', 'high', 'hand')
            expect(p.locator('.lb-board')).to_contain_text('the high hand')
            expect(p.locator('.lb-board')).to_contain_text('第 3 个词')
            assert not player(p)['practice'][UNIT]['lab']['words'][word]['written']
            lab('list')
            lab('pick:' + slot)
        write(*word.split())
        expect(p.locator('.lb-board')).to_contain_text('三项通过')
        lab('list')
    p.reload()
    words = player(p)['practice'][UNIT]['lab']['words']
    for word in ['the high jump', 'write']:
        assert all(words[word][key] for key in ('seen', 'spoken', 'written'))
        assert words[word]['writing'] == '手写'
    print('PASS third word error rejected, three-word phrase and homophone ASR, handwritten passes persisted')


def practice(p):
    path(p, 'direct:3', 'reader')
    before = player(p)
    reader(p)
    handwriting(p)
    after = player(p)
    for key in ('stars', 'coins', 'xp', 'progress', 'history'):
        assert before[key] == after[key], key


if __name__ == '__main__':
    run(practice)
