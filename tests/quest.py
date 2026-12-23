"""Clears units from the map with the shipped rules, two plays per page, and proves every textbook line is spoken.
Usage: python tests/quest.py UNIT FROM TO   e.g. python tests/quest.py 6 0 12   (stage 12 is the boss)
Units of the old second volume: python tests/quest.py x3 0 10   (stage 10 is the boss)"""
import sys, time
from playwright.sync_api import sync_playwright
from play import preview
from quest_bot import WARP, play
IDS = {str(n): f'yl-2026-5a-{n}' for n in range(1, 9)} | {f'x{n}': f'yl-old-5b-{n}' for n in range(1, 9)}
SEED = """([uid,from])=>{const s=JSON.parse(localStorage.getItem('startrail.v1')),at=COURSES.findIndex(u=>u.id===uid)
for(const p of s.players){for(const u of COURSES.slice(0,at))Game.state(p,u,u.stages.length-1).clear=true;const q=Game.quest(p,uid);for(let i=0;i<from;i++)q.clear[i]=3}
localStorage.setItem('startrail.v1',JSON.stringify(s))}"""
SAVED = "uid=>{const s=JSON.parse(localStorage.getItem('startrail.v1')),p=s.players.sort((a,b)=>b.played-a.played)[0];return {q:p.quest[uid],coins:p.coins,xp:p.xp,stars:p.stars,played:p.played,owned:Object.keys(p.owned),old:p}}"

def start(p, i):
    p.locator(f'[data-act="stage:{i}"]').first.evaluate('e=>e.click()')
    p.locator(f'[data-act="questtap:{i}"]').evaluate('e=>e.click()')

def main(n, first, last, shot=None):
    uid = IDS[n]; boss = 10 if n[0] == 'x' else 12  # the old second volume has ten pages a unit
    with preview() as url, sync_playwright() as app:
        b = app.chromium.launch(executable_path=app.chromium.executable_path)
        p = b.new_page(viewport=dict(width=390, height=844), has_touch=True, is_mobile=True); errors = []
        p.on('pageerror', lambda e: errors.append(str(e))); p.add_init_script(WARP)
        p.goto(url); p.wait_for_function("localStorage.getItem('startrail.v1')"); p.evaluate(SEED, [uid, first])
        p.goto('about:blank'); p.goto(f'{url}#play={uid}'); p.wait_for_selector('.mapWrap')
        for i in range(first, last + 1):
            for turn in range(2 if i < boss else 1):
                t0 = time.time(); start(p, i); end, log = play(p); q = p.evaluate(SAVED, uid)
                assert '成功' in end['text'] or '通关' in end['text'], end
                # The sped-up clock may cost the player a heart on a busy computer. Clearing the stage is what counts.
                assert q['q']['clear'].get(str(i)) and q['q']['plays'][str(i)] == turn + 1, q['q']
                if i < boss:
                    want = p.evaluate("([u,i])=>{const s=QuestData[u].stages[i];return {all:s.lines.map(l=>l.zh),words:s.words.flatMap(w=>[QuestData[u].meaning[w],...['phrase','swap','more'].map(k=>QuestData[u].bank[w][k].zh)])}}", [uid, i])
                    missing = [z for z in want['all'] + want['words'] if z not in log['say']]
                    assert not missing, (i, missing)
                    assert log['deck'] >= 2 and log['pick'] >= 3, log
                print(f"PASS U{n} stage {i} play {turn + 1}: said {len(log['say'])}, chose {log['pick']}, built {log['deck']}, dodged {log['act']}, {time.time() - t0:.0f}s", flush=True)
                p.locator('[data-qs=exit]').last.evaluate('e=>e.click()'); p.wait_for_selector('.mapWrap')
        q = p.evaluate(SAVED, uid)
        want = p.evaluate("([u,a,b])=>QuestData[u].stages.slice(a,b+1).reduce((n,s)=>n+s.lines.length,0)", [uid, first, last])
        said = [k for k in q['q']['said']]; assert len(said) >= want, (len(said), want)
        assert not errors, errors
        print(f"PASS U{n} {first}-{last}: {len(said)} lines spoken, coins {q['coins']}, gear {q['owned']}", flush=True); b.close()
if __name__ == '__main__': main(sys.argv[1], int(sys.argv[2]), int(sys.argv[3]))
