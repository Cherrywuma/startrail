"""Festival workshop regression in a fresh mobile profile. No test state is injected."""
from playwright.sync_api import sync_playwright, expect
from play import click, path, player, preview


def tap(page, key):
    page.locator(f'[data-fw="{key}"]').tap()


def solve_board(page):
    # Read the visible chips and slot labels, then match to the published facts.
    assignments = page.evaluate("""() => {
        const f=FestivalData[COURSES.find(u=>u.id==='yl-2026-5a-8').id]
        const board=document.querySelector('.fw-board')
        if(board.classList.contains('fw-sort')) {
            const n=[...document.querySelectorAll('.fw-rounds button')]
              .findIndex(el=>el.classList.contains('fw-current'))
            return f.festivals.map(item=>[item.facts[n].text,item.name])
        }
        if(board.classList.contains('fw-story'))
            return f.stories.periods.flatMap(period=>period.items.map(a=>[a.text,a.when]))
        return f.bridge.map(a=>[a.answer,a.before])
    }""")
    for label, destination in assignments:
        token = page.locator('.fw-tray .fw-token').filter(has_text=label)
        if not token.count():
            continue
        token.tap()
        target = page.locator('.fw-drop:not(.fw-filled)').filter(has_text=destination)
        target.tap()
    expect(page.locator('.fw-filled')).to_have_count(len(assignments))
    assert page.evaluate("document.body.scrollWidth <= innerWidth")


def activity(page):
    path(page, "quick", "festival")
    expect(page.locator('.fw-tabs button').nth(1)).to_be_disabled()
    tap(page, "piece:0")
    tap(page, "drop:1")
    expect(page.locator(".fw-miss")).to_contain_text("P99")
    expect(page.locator(".fw-filled")).to_have_count(0)
    page.locator('[data-piece="0"]').drag_to(page.locator('[data-slot="0"]'))
    expect(page.locator(".fw-filled")).to_have_count(1)
    page.reload()
    path(page, "start", "festival")
    expect(page.locator(".fw-filled")).to_have_count(1)
    print("PASS wrong drop, real pointer drag, refresh and stage gate", flush=True)
    for destination in ['sort1', 'sort2', 'story', 'bridge', 'create']:
        solve_board(page)
        tap(page, 'next:'+destination)
    print("PASS three rounds, parallel timelines and three prepositions", flush=True)

    tap(page, "festival:autumn")
    tap(page, "save")
    expect(page.locator('.fw-miss')).to_be_visible()
    page.locator('#fw-why').fill('I like mooncakes')
    tap(page, "save")
    expect(page.locator('.fw-letter')).to_contain_text("I like mooncakes.")
    tap(page, "mask")
    expect(page.locator('.fw-letter')).not_to_contain_text("I like mooncakes.")
    tap(page, "record")
    page.wait_for_timeout(1000)
    tap(page, "finish")
    tap(page, "play")
    expect(page.locator('[data-fw="play"]')).to_be_visible()
    tap(page, "riddle")
    expect(page.locator('.fw-riddle')).not_to_contain_text("Mid-Autumn")
    tap(page, "clue")
    tap(page, "clue")
    tap(page, "reveal")
    expect(page.locator('.fw-riddle')).to_contain_text("Mid-Autumn")
    print("PASS custom card, hidden cues, microphone playback and guessing", flush=True)

    page.locator('.fw-riddle [data-fw="album"]').tap()
    tap(page, "next:create")
    tap(page, "festival:christmas")
    tap(page, "reason:1")
    tap(page, "save")
    expect(page.locator('.fw-album')).to_contain_text('2')
    tap(page, "exit")
    path(page, "home", "players", "player:1", "quick", "festival")
    expect(page.locator('.fw-album')).to_contain_text('0')
    tap(page, "exit")
    path(page, "home", "players", "player:0", "start", "festival")
    tap(page, "festival:autumn")
    expect(page.locator('.fw-letter')).to_contain_text('I like mooncakes.')
    p=player(page)
    assert p['stars']==0 and not p['history'] and p['xp']==0
    assert p['practice']['yl-2026-5a-8']['festival']['cards']['autumn']['reason']=='I like mooncakes'
    print('PASS two cards, return to map, isolated players and unchanged campaign', flush=True)


if __name__ == "__main__":
    with preview() as url, sync_playwright() as api:
        browser = api.chromium.launch(headless=True, executable_path=api.chromium.executable_path,
            args=["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"])
        page = browser.new_page(viewport={"width":390,"height":844},has_touch=True,
                                is_mobile=True,permissions=["microphone"])
        errors=[]
        page.on('pageerror', lambda e:errors.append(str(e)))
        page.set_default_timeout(7000)
        page.goto(url)
        try:
            activity(page)
            assert not errors,errors
        except Exception:
            print(errors,page.locator('body').inner_text()[:700].encode('unicode_escape'))
            raise
        finally:
            browser.close()
