"""A separate browser process reopens a real save, then exercises the remaining gates."""
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright, expect
from play import preview, saved, player, click, path, submit, INIT


def run(browser, folder, url):
    def start():
        ctx = browser.launch_persistent_context(
            folder, executable_path=browser.executable_path, headless=True,
            viewport={"width":360,"height":740}, is_mobile=True, has_touch=True,
        )
        page = ctx.pages[0]
        page.add_init_script(INIT)
        page.set_default_timeout(10000)
        page.goto(url)
        return ctx, page

    ctx, page = start()
    path(page, "quick", "stage:0", "resume")
    q = page.evaluate("COURSES[0].stages[0].questions[0]")
    submit(page, q, False)
    before = saved(page)
    ctx.close()
    ctx, page = start()
    assert saved(page) == before
    path(page, "start", "stage:0")
    expect(page.locator(".response.bad")).to_be_visible()
    print("PASS persistent profile, browser process restart and exact round recovery", flush=True)

    # Fast-forward ONLY in the temporary test profile via the real engine.
    # All four earlier stages have already been tested from scratch in play.py.
    page.evaluate("""() => {
      const db=JSON.parse(localStorage.getItem("startrail.v1"))
      db.active=1
      const p=db.players[1], u=COURSES[0]
      p.filter={grade:u.grade,term:u.term,subject:u.subject,unit:u.unit}
      for(let i=0;i<5;i++){
        const stage=u.stages[i]
        Game.begin(p,u,i)
        for(const q of stage.questions.slice(0,i===4?18:stage.questions.length)){
          Game.answer(p,u,i,q.type==='echo'?100:q.fields?q.fields.map(f=>f[1]):q.answer)
          Game.advance(p,u,i)
        }
      }
      localStorage.setItem("startrail.v1",JSON.stringify(db))
    }""")
    page.reload()
    path(page, "start", "stage:4")
    expect(page.locator(".seal.broken")).to_have_count(3)
    parts = page.locator('[data-act^="add:"]')
    for text in ["Open gifts.", "Hang stockings.", "Buy a Christmas tree."]:
        parts.filter(has_text=text).tap()
    path(page, "submit", "next")
    for field in page.locator(".field").all():
        field.fill("wrong")
    page.locator("#writing button").tap()
    expect(page.locator(".response.bad")).to_be_visible()
    click(page, "next")
    expect(page.locator(".summary h1")).to_contain_text("挑战未通过")
    expect(page.locator(".report .amber")).to_contain_text("需补练")
    p=player(page)
    assert p["stars"]==3 and "violet" not in p["owned"]
    last=p["progress"]["yl-2026-5a-8"]["void"]
    assert not last["clear"] and last["last"]["pct"]==90 and len(last["errors"])==2
    path(page, "map", "train")
    expect(page.locator("#panel")).to_contain_text("2 道待补")
    print("PASS browser boss at 90% with 3/5 writing, lost star and blocked unit", flush=True)
    path(page, "close", "home", "daily", "claim:daily:0")
    expect(page.locator("#panel")).to_contain_text("已领取")
    path(page, "close", "medals", "claim:medals:0")
    expect(page.locator("#panel")).to_contain_text("已领取")
    path(page, "close", "board")
    expect(page.locator("#panel")).to_contain_text("3 星")
    print("PASS daily and achievement claims, ranking", flush=True)
    ctx.close()


if __name__=="__main__":
    with preview() as base, TemporaryDirectory(prefix="startrail-") as folder, sync_playwright() as pw:
        run(pw.chromium, str(Path(folder).resolve()), base)

