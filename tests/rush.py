"""Unit 8 (default), or pass --unit2, --unit6 or --unit7. Audio, movement, recording and dictation."""
import sys
from playwright.sync_api import expect, sync_playwright
from play import INIT, click, player, preview
UNIT = 2 if '--unit2' in sys.argv else 7 if '--unit7' in sys.argv else 6 if '--unit6' in sys.argv else 8
UNIT_ID = f'yl-2026-5a-{UNIT}'


def center(el):
    box = el.bounding_box()
    assert box, "Missing hit target"
    return box["x"] + box["width"]/2, box["y"] + box["height"]/2


def steer(page):
    hero = page.locator(".rush-hero")
    x, y = center(page.locator(".rush-stick"))
    page.mouse.move(x, y)
    page.mouse.down()
    for direction in (-1, 1):
        before = center(hero)[0]
        page.mouse.move(x + 40*direction, y, steps=3)
        page.wait_for_function("""([x,dir]) => {
          const b = document.querySelector('.rush-hero').getBoundingClientRect()
          return (b.x+b.width/2-x)*dir > 6
        }""", arg=[before, direction], timeout=2500)
    page.mouse.up()
    print("PASS joystick left and right", flush=True)


def tap_word(page, correct=True, meanings=False):
    page.locator('.rush-game[data-phase="pick"]').wait_for()
    # Use the word that was actually played. Never patch the trial or scoring.
    word = page.evaluate("window.heard")
    targets = page.locator(".rush-word:visible")
    labels = [s.strip().lower() for s in targets.all_text_contents()]
    expected = word
    if meanings:
        expected = page.evaluate("""w=> COURSES.find(u=>u.id===window.testUnit)
          .vocab.find(([s])=>s.toLowerCase()===w)[1]""",word)
        assert word not in labels, "Meaning wave gave away the English spelling"
    assert expected in labels, (expected, labels)
    i = next(i for i, label in enumerate(labels) if (label == expected) == correct)
    page.touchscreen.tap(*center(targets.nth(i)))
    return word


def dodge(page):
    page.wait_for_function("""() => ['voice','dodge'].includes(
       document.querySelector('.rush-game').dataset.phase)""")
    if page.locator('.rush-game[data-phase="dodge"]').count():
        x, y = center(page.locator(".rush-stick"))
        start = center(page.locator(".rush-hero"))[0]
        mid = center(page.locator(".rush-zone"))[0]
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + (52 if start <= mid else -52), y, steps=4)
        page.wait_for_timeout(1800)
        page.mouse.up()
    page.locator('.rush-game[data-phase="voice"]').wait_for()


def submit_dictation(page, value):
    page.locator('[data-rush="ink"]').tap()
    page.locator('[data-ink="swap"]').tap()
    page.locator('.ink-input').fill(value)
    page.locator('[data-ink="commit"]').tap()


def trial(page):
    # Validate all instructional notes and local speech assets, including paths the
    # random draw may not exercise on this run.
    assert page.evaluate("""()=>{
      const u=COURSES.find(u=>u.id===window.testUnit),notes=RushLessons[u.id]
      return u.vocab.every(([w])=>{
        const n=notes[w]
        return n?.tip && n.page && n.group && VoiceFiles[w.toLowerCase()] &&
          (!n.phrase || n.cue && n.focus && VoiceFiles[n.phrase.toLowerCase().replace(/[‘’]/g,"'")])
      })
    }""")
    if UNIT == 7:
        from unit7 import unlock
        unlock(page)
    click(page, {2: "direct:3", 6: "direct:1", 7: "direct:2", 8: "quick"}[UNIT])
    # Enter and leave a formal stage. The application creates its empty map state
    # lazily, so compare an actual saved run, not the pre-map filter snapshot.
    click(page, "stage:0")
    click(page, "resume")
    click(page, "map")
    original = player(page)
    click(page, "rush")
    page.locator('[data-rush="start"]').tap()
    page.locator('.rush-game[data-phase="pick"]').wait_for()
    steer(page)
    hp = page.locator("[data-rush-hp]")
    before = int(hp.inner_text())
    missed=tap_word(page, False)
    page.wait_for_function("n => Number(document.querySelector('[data-rush-hp]').innerText) < n",
                           arg=before, timeout=2000)
    expect(page.locator(".hearTarget b")).to_be_visible()
    assert page.locator(".hearTarget b").inner_text().lower()==missed
    assert page.locator(".hearChoice b").inner_text().lower()!=missed
    page.locator('[data-rush="retry"]').tap()
    print("PASS incorrect word costs health and opens a contrast card", flush=True)

    wave_words=[]
    for wave in range(2):
        for _ in range(3):
            wave_words.append(tap_word(page,meanings=wave==1))
            page.locator('.rush-game[data-phase="pick"]').wait_for(state="hidden")
        dodge(page)
        target = page.locator(".rush-target").inner_text().strip()
        if wave == 0:
            # Neither a wrong transcript nor a mere button press may break a shield.
            voice_hp = int(hp.inner_text())
            page.evaluate("window.testSpeech='incorrect'")
            page.locator('[data-rush="speak"]').tap()
            expect(page.locator(".rush-layer")).to_contain_text("再试一次")
            expect(page.locator(".rush-layer")).to_contain_text("首次不扣血")
            assert int(hp.inner_text()) == voice_hp
            expect(page.locator(".rush-goal")).to_contain_text("破盾 0/2")
            page.evaluate("s => window.testSpeech='um '+s+' uh'", target)
            page.locator('[data-rush="speak"]').tap()
        else:
            assert missed in wave_words[3:]
            assert target=="请用英语说"
            assert page.locator(".rush-cue").inner_text()
            page.locator('[data-rush="record"]').tap()
            page.wait_for_timeout(1250)
            page.locator('[data-rush="finish"]').tap()
            page.locator('[data-rush="play"]').tap()
            page.locator('[data-rush="yes"]').tap()
        page.locator('.rush-game[data-phase="voice"]').wait_for(state="hidden")
        print(f"PASS wave {wave+1} taps and shadowing", flush=True)

    page.locator('[data-rush="ink"]').tap()
    hint=page.locator(".ink-clue strong").inner_text()
    ink=page.evaluate("""hint=> COURSES.find(u=>u.id===window.testUnit)
        .vocab.find(([w,m])=>m===hint)[0]""",hint)
    assert ink.lower() in wave_words[:3] and " " not in ink
    page.locator('[data-ink="close"]').tap()
    submit_dictation(page, ink[1:])
    expect(page.locator(".rush-layer")).to_contain_text("少了一个")
    assert not page.locator(".rush-result").count()
    submit_dictation(page, ink)
    expect(page.locator(".rush-result")).to_contain_text("试炼胜利")
    expect(page.locator(".rush-result")).to_contain_text("订正成功")
    expect(page.locator(".rush-result")).to_contain_text("键盘")
    expect(page.locator(".rush-result .gold")).to_have_text("返回地图")
    expect(page.locator(".rush-scores strong").first).to_have_text("2/3")
    page.locator('[data-rush="journal"]').tap()
    expect(page.locator(".rush-journal")).to_contain_text(ink)
    page.locator('[data-rush="results"]').tap()
    page.locator('[data-rush="exit"]:visible').last.tap()
    expect(page.locator(".mapWrap")).to_be_visible()
    after = player(page)
    for key in ("progress", "history", "stars", "xp", "coins", "owned"):
        assert after[key] == original[key], key
    saved=after["practice"][UNIT_ID]["rush"]
    assert saved["words"][ink]["write"]["due"] and not saved["totals"]["writing"]
    assert saved["words"][ink]["write"]["tried"]==1
    print("PASS delayed recall, correction and campaign progress intact")
    page.reload()
    click(page,"start")
    click(page,"rush")
    expect(page.locator('[data-rush="journal"]')).to_be_visible()
    page.locator('[data-rush="start"]').tap()
    page.locator('.rush-game[data-phase="pick"]').wait_for()
    assert page.evaluate("window.heard")==ink.lower()
    print("PASS incorrect dictation is queued first on return")
    page.locator('[data-rush="pause"]').tap()
    page.locator('[data-rush="resume"]').tap()
    for wave in range(2):
        for _ in range(3):
            tap_word(page,meanings=wave==1)
            page.locator('.rush-game[data-phase="pick"]').wait_for(state="hidden")
        dodge(page)
        if wave:
            cue=page.locator(".rush-cue").inner_text()
            key=page.evaluate("""cue=>Object.values(RushLessons[window.testUnit])
                .find(n=>n.cue===cue)""", cue)
            target=key["phrase"]
            # Even a nearly perfect sentence cannot substitute another key word.
            page.evaluate("s=>window.testSpeech=s",target.lower().replace(key["focus"][0], "other"))
            page.locator('[data-rush="speak"]').tap()
            expect(page.locator(".rush-layer")).to_contain_text("再试一次")
            expect(page.locator(".rush-goal")).to_contain_text("破盾 1/2")
        else:
            target=page.locator(".rush-target").inner_text()
        # Omitted articles and a misplaced hesitation should not cost a turn.
        page.evaluate(r"s=>window.testSpeech='um '+s.replace(/\b(the|a|our)\b/gi,'')",target)
        page.locator('[data-rush="speak"]').tap()
        page.locator('.rush-game[data-phase="voice"]').wait_for(state="hidden")
    page.locator('[data-rush="defer"]').tap()
    expect(page.locator(".rush-result")).to_contain_text("听写待练")
    deferred=player(page)["practice"][UNIT_ID]["rush"]
    assert deferred["words"][ink]["write"]==saved["words"][ink]["write"]
    assert deferred["totals"]["win"]==1 and not deferred["totals"]["writing"]
    print("PASS missing spoken keyword blocked, deferred dictation gives no win or mastery")


if __name__ == "__main__":
    with preview() as url, sync_playwright() as app:
        browser = app.chromium.launch(
            executable_path=app.chromium.executable_path, headless=True,
            args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
        page = browser.new_page(viewport={"width":390, "height":844}, is_mobile=True,
                                has_touch=True, permissions=["microphone"])
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.set_default_timeout(12000)
        page.add_init_script(INIT + "window.testUnit='"+UNIT_ID+"';" + """
          const playAudio = HTMLMediaElement.prototype.play;
          HTMLMediaElement.prototype.play = function(...args) {
            const key = Object.keys(window.VoiceFiles || {}).find(
              k => this.src.endsWith('/'+VoiceFiles[k]));
            if (key) window.heard = key;
            return playAudio.apply(this,args);
          };
        """)
        page.goto(url)
        try:
            trial(page)
            assert not errors, errors
        except Exception:
            print("Page errors:", errors, page.locator("body").inner_text()[:700].encode("unicode_escape"))
            raise
        finally:
            browser.close()
