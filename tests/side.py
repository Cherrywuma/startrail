"""Opens the word camp, the rush and the armoury in the units written in the compact format. Usage: python tests/side.py [1 3 x1 x8]"""
import sys
from playwright.sync_api import sync_playwright
from play import CLIPS, VOICE, open_unit, path, phone, player, preview, UID
with preview() as url, sync_playwright() as app:
    for n in [int(x) if x.isdigit() else x for x in sys.argv[1:]] or (1, 3, 4, 5):
        with phone(app, url, VOICE + CLIPS, size=(360, 640)) as p:
            open_unit(p, url, n); uid = UID[n]
            path(p, 'lab'); p.locator('[data-lab=list]').first.click() if p.locator('[data-lab=list]').count() else None; p.locator('[data-lab^="pick:"]').first.wait_for()
            words = p.evaluate("n=>COURSES.find(u=>u.id===n).vocab.map(v=>v[0])", uid); assert p.locator('[data-lab^="pick:"]').count() == len(words)
            p.locator('[data-lab=leave]').first.click(); path(p, 'arsenal'); assert f'/ {len(words)}' in p.locator('#game').inner_text()
            p.locator('[data-ar=exit]').click(); path(p, 'rush'); p.locator('[data-rush=start]').click()
            p.locator('.rush-game[data-phase=pick]').wait_for(); w = p.evaluate("Object.keys(VoiceFiles).find(k=>VoiceFiles[k]===heard.at(-1))")
            assert w in [x.lower() for x in words], w
            p.evaluate("t=>[...document.querySelectorAll('.rush-word')].find(e=>e.textContent.toLowerCase()===t).click()", w)
            p.locator('.rush-game[data-phase=pick]').wait_for(state='hidden')
            assert p.evaluate('document.body.scrollWidth<=innerWidth'); print('PASS side modes unit', n, flush=True)
