"""Exercise the actual phone UI in a clean, temporary Chromium profile.

Run from the repository root:
    python -m pip install playwright
    python -m playwright install chromium
    python tests/play.py

No special app route or seeded save data. The microphone transcription service
is simulated. The game still runs its own scoring, native MP3 playback and UI.
"""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class SilentHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@contextmanager
def preview():
    handler = partial(SilentHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            thread.join()


# Leave all game logic intact. Capture ended events on detached audio elements.
# A recognizer mock supplies transcripts only, never scores or pass/fail flags.
INIT = """
window.testEnded = 0;
const OriginalAudio = window.Audio;
window.Audio = function (...args) {
    const audio = new OriginalAudio(...args);
    audio.addEventListener('ended', () => window.testEnded++);
    return audio;
};
window.SpeechRecognition = class {
    start() {
        this.timer = setTimeout(() => {
            this.onresult?.({ results: [[{ transcript: window.testSpeech }]] });
        }, 100);
    }
    abort() { clearTimeout(this.timer); }
};
"""


def button(page, action):
    return page.locator(f'[data-act="{action}"]:visible').first


def click(page, action):
    button(page, action).tap()


def hear(page):
    before = page.evaluate("testEnded")
    click(page, "hear")
    page.wait_for_function("n => window.testEnded > n", arg=before, timeout=15000)


def choose(page, question, correct):
    choices = page.locator('[data-act^="answer:"]')
    expected = question["answer"]
    if question.get("picture"):
        # Compare paths, never randomly generated gradient IDs or choice order.
        index = choices.evaluate_all("""(buttons,answer) => {
            const el = document.createElement('div');
            el.innerHTML = window.picture(answer);
            const paths = node => Array.from(node.querySelectorAll('svg.picture path'),
                path => path.getAttribute('d')).join('|');
            if (!paths(el)) return -1;
            return buttons.findIndex(b => paths(b) === paths(el));
        }""", expected)
    else:
        labels = [s.strip() for s in choices.all_text_contents()]
        index = next((i for i,s in enumerate(labels) if s.endswith(expected)), -1)
    assert index >= 0, f"No matching choice for {question['id']}"
    if not correct:
        index = (index + 1) % choices.count()
    choices.nth(index).tap()


def write(page, question):
    if question["type"] == "order":
        for part in question["parts"]:
            parts = page.locator('[data-act^="add:"]:enabled')
            index = [s.strip() for s in parts.all_text_contents()].index(part)
            parts.nth(index).tap()
    else:
        answers = [f[1] for f in question["fields"]] if question.get("fields") else [question["answer"]]
        for i, value in enumerate(answers):
            page.locator(".field").nth(i).fill(value)
    if question["type"] == "order":
        click(page, "submit")
    else:
        page.locator('#writing button[type="submit"]').tap()


def saved(page):
    return page.evaluate("JSON.parse(localStorage.getItem('startrail.v1'))")


def player(page):
    db = saved(page)
    return db["players"][db["active"]]


def path(page, *actions):
    for action in actions:
        click(page, action)


def submit(page, q, correct=True, manual=False):
    expect(page.locator(".question")).to_have_attribute("data-qid", q["id"])
    if q.get("audio"):
        hear(page)
    if q["type"] == "choice":
        choose(page, q, correct)
    elif q["type"] == "echo":
        if manual:
            path(page, "manual", "record")
            # Give Chromium's virtual microphone time to produce a real recording.
            page.wait_for_timeout(1050)
            path(page, "finish", "playback", "self:1")
        else:
            page.evaluate("t => window.testSpeech = t", q["answer"])
            click(page, "speak")
            expect(page.locator(".response")).to_contain_text("100 分")
    else:
        write(page, q)
    expect(page.locator(".response.good" if correct else ".response.bad")).to_be_visible()


def adventure(page):
    unit = page.evaluate("COURSES.find(u => u.id === 'yl-2026-5a-8')")
    stages = unit["stages"]
    first = stages[0]["questions"]
    assert not player(page)["filter"]
    path(page, "grade", "setGrade:1", "setSubject:语文", "setUnit:1")
    expect(page.locator(".closed")).to_have_text("即将开放")
    assert page.locator(".question").count() == 0
    path(page, "grade", "setGrade:5", "setSubject:英语", "setUnit:8", "start", "stage:0", "resume")
    print("PASS unopened course and selection", flush=True)

    # A premature tap must not submit a listening question.
    click(page, "answer:0")
    expect(page.locator("#toast")).to_contain_text("先完整听")
    assert page.locator(".response").count() == 0
    submit(page, first[0], False)
    before = saved(page)
    page.reload()
    assert saved(page) == before
    path(page, "start", "stage:0")
    expect(page.locator(".response.bad")).to_be_visible()
    click(page, "next")
    submit(page, first[1], False)
    click(page, "next")
    expect(page.locator(".summary h1")).to_contain_text("挑战未通过")
    p = player(page)
    assert len(p["history"]) == 2 and p["stars"] == 0 and not p["owned"]
    assert not p["progress"][unit["id"]][stages[0]["id"]]["clear"]
    click(page, "map")
    expect(page.locator(".node.locked")).to_have_count(4)
    click(page, "stage:1")
    expect(page.locator("#toast")).to_contain_text("先通过上一关")
    path(page, "home", "mistakes")
    expect(page.locator('#panel [data-act^="review:"]')).to_have_count(2)
    path(page, "close", "players", "player:1")
    assert saved(page)["active"] == 1
    assert not player(page)["history"] and not player(page)["filter"]
    path(page, "grade", "setGrade:5", "setSubject:英语", "setUnit:7")
    expect(page.locator(".closed")).to_have_text("即将开放")
    page.reload()
    assert saved(page)["active"] == 1 and player(page)["filter"]["unit"] == 7
    path(page, "players", "player:0")
    assert player(page)["filter"]["unit"] == 8 and len(player(page)["history"]) == 2
    print("PASS early tap blocked, two wrong answers, stage locked, reload, isolated saves", flush=True)

    path(page, "start", "stage:0", "resume")
    # Both errors need two consecutive successes. Miss the first on its second visit.
    for n, (index, correct) in enumerate([(0,True),(1,True),(0,False),(1,True),(0,True),(0,True)]):
        submit(page, first[index], correct)
        click(page, "next")
        if n == 2:
            stage = player(page)["progress"][unit["id"]][stages[0]["id"]]
            assert stage["errors"] == {first[0]["id"]:0, first[1]["id"]:1}
    expect(page.locator(".summary h1")).to_contain_text("弱项已补齐")
    assert not player(page)["stars"] and all(x["fixed"] for x in player(page)["history"].values())
    print("PASS repeat-until-mastered and mandatory rematch", flush=True)

    for i, stage in enumerate(stages):
        if i:
            click(page, f"stage:{i}")
        click(page, "resume")
        for j, q in enumerate(stage["questions"]):
            if i == 0 and j == 2:
                click(page, "skill:burst")
            submit(page, q, manual=(i == 1 and j == 0))
            click(page, "next")
        expect(page.locator(".summary h1")).to_contain_text("远征胜利")
        p = player(page)
        assert p["stars"] == i+1 and stage["loot"] in p["owned"]
        assert p["progress"][unit["id"]][stage["id"]]["clear"]
        print(f"PASS stage {i+1}: {len(stage['questions'])} rounds, {stage['loot']} unlocked", flush=True)

    expect(page.locator(".report .mint")).to_have_count(4)
    expect(page.locator(".summary")).to_contain_text("本单元已通关")
    path(page, "home", "board")
    expect(page.locator("#panel")).to_contain_text("秩序白银")
    path(page, "close", "gear", "wear:blade", "boost:blade", "skin:2", "close")
    p = player(page)
    assert p["equip"]["blade"] and p["owned"]["blade"] == 1 and p["skin"] == 2
    page.reload()
    assert player(page) == p
    expect(page.locator(".chapter")).to_contain_text("5/5")
    path(page, "players", "player:1")
    assert not player(page)["stars"] and not player(page)["progress"] and not player(page)["owned"]
    print("PASS boss shields, ranking, gear upgrade, skin and persisted victory", flush=True)


def main():
    with preview() as url, sync_playwright() as app:
        browser = app.chromium.launch(
            executable_path=app.chromium.executable_path,
            headless=True,
            args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
        )
        page = browser.new_page(
            viewport={"width":390,"height":844}, is_mobile=True, has_touch=True,
            device_scale_factor=2, permissions=["microphone"],
        )
        page.set_default_timeout(12000)
        issues = []
        page.on("pageerror", lambda e: issues.append(str(e)))
        page.on("response", lambda r: issues.append(f"{r.status} {r.url}") if r.status >= 400 else None)
        page.add_init_script(INIT)
        page.goto(url)
        try:
            adventure(page)
            assert not issues, issues
            print("PASS no JavaScript or HTTP errors", flush=True)
        except Exception:
            print("UI state:", page.locator("body").inner_text()[:900].encode("unicode_escape"), flush=True)
            print("Page issues:", issues, flush=True)
            raise
        finally:
            browser.close()


if __name__ == "__main__":
    main()
