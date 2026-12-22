"""Exercise three matching checks, a missed word, persistence and battle cosmetics."""
from playwright.sync_api import expect, sync_playwright
from play import preview, INIT, path, player, active_question, submit


def arm(page, key):
    page.locator(f'[data-ar="{key}"]').tap()


def lab(page, key):
    page.locator(f'[data-lab="{key}"]').tap()


def write(page, word):
    lab(page, "ink")
    page.locator('[data-ink="swap"]').tap()
    page.locator('.ink-input').fill(word)
    page.locator('[data-ink="commit"]').tap()
    lab(page, "next")
    lab(page, "weapons")


def learn(page, idx, word, *, miss=False):
    arm(page, "word:0" if idx else "practice")
    expect(page.locator(".lb-board h1")).to_have_text(word)
    lab(page, 'choose:'+str(idx))
    lab(page, 'choose:'+str(idx))
    lab(page, "next")
    page.evaluate("word=>window.testSpeech=word", word)
    lab(page, "speak")
    lab(page, "next")
    write(page, word[:-1] if miss else word)


def battle(page, weapon, unit):
    arm(page, "exit")
    path(page, "stage:0")
    if page.locator('[data-act="resume"]').count():
        path(page, "resume")
    expect(page.locator(".hero .ar-grip.ar-"+weapon)).to_be_visible()
    expect(page.locator(".hero .sf-sword")).to_be_hidden()
    q=active_question(page, unit, unit["stages"][0])
    submit(page, q)
    expect(page.locator(".ar-fx.ar-"+weapon)).to_have_count(1)
    expect(page.locator(".slash")).to_be_hidden()
    path(page, "next", "map", "arsenal")


def test(page):
    unit=page.evaluate("COURSES.find(u=>u.rush)")
    # Reject partial knowledge, strangers from another unit and stale equipped state.
    assert page.evaluate("""() => {
        const unit=COURSES.find(u=>u.rush)
        const lab={words:{May:{seen:true,written:true},June:{spoken:true},
          bogus:{seen:true,written:true,spoken:true}}}
        return !Arsenal.equipped(unit,lab,{equipped:'ray'})
    }""")
    path(page, "quick", "stage:0", "resume")
    expect(page.locator(".hero .sf-sword")).to_be_hidden()
    expect(page.locator(".hero .ar-grip")).to_have_count(0)
    path(page, "map", "arsenal")
    expect(page.locator('[data-ar="wear"]')).to_have_count(0)
    page.set_viewport_size({"width":320,"height":640})
    for kind in ("bow","blade","ray"):
        arm(page, kind)
        assert page.evaluate("document.body.scrollWidth <= innerWidth")
    page.set_viewport_size({"width":390,"height":844})
    learn(page, 0, unit["vocab"][0][0], miss=True)
    expect(page.locator('[data-ar="wear"]')).to_have_count(0)
    expect(page.locator(".ar-evidence").first.locator(".ar-done")).to_have_count(2)
    arm(page, "practice")
    write(page, unit["vocab"][0][0])
    arm(page, "wear")
    page.reload()
    path(page, "start", "arsenal")
    expect(page.locator('[data-ar="remove"]')).to_be_visible()
    arm(page, "bow")
    expect(page.locator('[data-ar="wear"]')).to_have_count(0)
    battle(page, "ray", unit)
    print("PASS word gate, correction, save and ray attack", flush=True)

    for index in [1,2]:
        learn(page, index, unit['vocab'][index][0])
    arm(page, "bow")
    arm(page, "wear")
    battle(page, "bow", unit)
    for index in [3,4,5]:
        learn(page, index, unit['vocab'][index][0])
    arm(page, "blade")
    arm(page, "wear")
    battle(page, "blade", unit)
    p=player(page)
    assert p["stars"]==0 and not p["history"]
    assert p["practice"][unit["id"]]["arsenal"]["equipped"]=="blade"
    arm(page, "exit")
    path(page, "home", "players", "player:1", "quick", "arsenal")
    expect(page.locator('[data-ar="wear"]')).to_have_count(0)
    expect(page.locator('[data-ar="remove"]')).to_have_count(0)
    arm(page, "exit")
    path(page, "home", "players", "player:0", "start", "arsenal")
    arm(page, "remove")
    arm(page, "exit")
    path(page, "stage:0")
    expect(page.locator(".hero .sf-sword")).to_be_visible()
    expect(page.locator('.ar-grip')).to_have_count(0)
    print("PASS bow, sword, separate players and unequip", flush=True)


if __name__ == "__main__":
    with preview() as url, sync_playwright() as api:
        browser=api.chromium.launch(headless=True,executable_path=api.chromium.executable_path)
        page=browser.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True)
        page.set_default_timeout(8500)
        page.add_init_script(INIT)
        errors=[]
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(url)
        try:
            test(page)
            assert not errors,errors
        except Exception:
            print(errors,page.locator('body').inner_text()[:700].encode('unicode_escape'))
            raise
        finally:
            browser.close()
