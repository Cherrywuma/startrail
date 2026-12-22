"""A separate browser process reopens a real save, then exercises the remaining gates."""
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright, expect
from play import active_question, preview, saved, player, click, path, submit, INIT, game_snapshot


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
    unit = page.evaluate("COURSES.find(u => u.id === 'yl-2026-5a-8')")
    q = active_question(page, unit, unit["stages"][0])
    submit(page, q, False)
    before = game_snapshot(page)
    ctx.close()
    ctx, page = start()
    assert game_snapshot(page) == before
    path(page, "start", "stage:0")
    expect(page.locator(".response.bad")).to_be_visible()
    print("PASS persistent profile, browser process restart and exact round recovery", flush=True)

    # Fast-forward ONLY in the temporary test profile via the real engine.
    # All four earlier stages have already been tested from scratch in play.py.
    page.evaluate("""() => {
      const db=JSON.parse(localStorage.getItem("startrail.v1"))
      db.active=1
      const p=db.players[1], u=COURSES.find(x=>x.id==='yl-2026-5a-8')
      p.filter={grade:u.grade,term:u.term,subject:u.subject,unit:u.unit}
      for(let i=0;i<5;i++){
        const stage=u.stages[i]
        const run=Game.begin(p,u,i)
        const count=i===4 ? run.order.length-2 : run.order.length
        for(let n=0;n<count;n++){
          const q=Game.current(Game.state(p,u,i),stage)
          Game.answer(p,u,i,q.type==='echo'?100:q.fields?q.fields.map(f=>f[1]):q.answer)
          Game.advance(p,u,i)
        }
      }
      localStorage.setItem("startrail.v1",JSON.stringify(db))
    }""")
    page.reload()
    path(page, "start", "stage:4")
    expect(page.locator(".seal.broken")).to_have_count(3)
    boss = unit["stages"][-1]
    order = active_question(page, unit, boss)
    assert order["type"] == "order" and order["skill"] == "写"
    parts = page.locator('[data-act^="add:"]')
    for text in reversed(order["parts"]):
        parts.filter(has_text=text).tap()
    path(page, "submit", "next")
    paragraph = active_question(page, unit, boss)
    assert paragraph["type"] == "paragraph" and paragraph["skill"] == "写"
    expect(page.locator(".field")).to_have_count(len(paragraph["fields"]))
    for field in page.locator(".field").all():
        field.fill("wrong")
    page.locator("#writing button").tap()
    expect(page.locator(".response.bad")).to_be_visible()
    click(page, "next")
    expect(page.locator(".summary h1")).to_contain_text("挑战未通过")
    expect(page.locator(".report .amber")).to_contain_text("需补练")
    p=player(page)
    assert p["stars"]==3 and "violet" not in p["owned"]
    last=p["progress"][unit["id"]][boss["id"]]
    assert not last["clear"] and last["last"]["pct"]==90
    assert last["errors"] == {order["id"]: 0, paragraph["id"]: 0}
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
    # Finish just the two revivals and check the fresh BOSS variant reaches the UI.
    path(page, "close", "start", "stage:4", "resume")
    revivals = []
    for _ in range(4):
        task = active_question(page, unit, boss)
        revivals.append(task["id"])
        submit(page, task)
        click(page, "next")
    assert sorted(revivals) == sorted([order["id"], paragraph["id"]]*2)
    expect(page.locator(".summary h1")).to_contain_text("弱项已补齐")
    click(page, "resume")
    variant = active_question(page, unit, boss)
    assert variant["id"] == boss["variants"][0]["id"]
    submit(page, variant)
    page.reload()
    path(page, "start", "stage:4")
    expect(page.locator(".response.good")).to_be_visible()
    expect(page.locator(".question")).to_have_attribute("data-qid", variant["id"])
    print("PASS original misses revived, alternate BOSS set, persisted variant answer", flush=True)
    ctx.close()


if __name__=="__main__":
    with preview() as base, TemporaryDirectory(prefix="startrail-") as folder, sync_playwright() as pw:
        run(pw.chromium, str(Path(folder).resolve()), base)

