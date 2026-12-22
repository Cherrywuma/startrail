"""Play the previous release, patch it in place, and check both saves and the parent PIN on the same origin."""
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import subprocess
import play
from play import path, click, preview, expect, submit, active_question, saved, sync_playwright, INIT
from unit7 import unlock
from parent_main import set_pin, approve, U8

IDB = """write=>new Promise((ok,no)=>{const r=indexedDB.open('startrail.textbook',1);r.onerror=()=>no(r.error)
  r.onupgradeneeded=()=>r.result.createObjectStore('pages')
  r.onsuccess=()=>{const db=r.result,t=db.transaction('pages','readwrite'),s=t.objectStore('pages')
    if(write)s.put(new Blob(['my own textbook page']),'test/98')
    const g=s.get('test/98');t.oncomplete=()=>{db.close();g.result.text().then(ok)}}})"""


def upgrade(site):
    play.ROOT = site
    with preview() as url, sync_playwright() as app:
        browser = app.chromium.launch(executable_path=app.chromium.executable_path)
        p = browser.new_page(viewport={'width':375,'height':812}, has_touch=True, is_mobile=True)
        p.set_default_timeout(30000); p.add_init_script(INIT)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
        p.goto(url)
        assert not p.evaluate("'Guardian' in window"), 'baseline must be the old release'
        unlock(p)
        path(p, 'direct:2', 'market'); p.locator('[data-mk="item:pink"]').tap(); p.locator('[data-mk=exit]').tap()
        # Earn real rank and gear for player one through the engine.
        p.evaluate("""()=>{const k='startrail.v1',db=JSON.parse(localStorage.getItem(k)),me=db.players[0],u=%s
          Game.begin(me,u,0);let s=Game.state(me,u,0)
          while(s.run){const q=Game.current(s,u.stages[0]);Game.answer(me,u,0,q.answer);Game.advance(me,u,0)}
          me.equip.blade=true;localStorage.setItem(k,JSON.stringify(db))}""" % U8)
        p.reload()
        path(p, 'players', 'player:1', 'quick', 'stage:0', 'resume')
        unit = p.evaluate(U8)
        submit(p, active_question(p, unit, unit['stages'][0]), False)
        assert p.evaluate(IDB, True) == 'my own textbook page'
        before = saved(p)
        assert before['players'][0]['stars'] and before['players'][0]['owned'] and before['players'][1]['history']
        patch = str(site.parent/'family.patch')
        subprocess.run(['git','apply','--check',patch], cwd=site, check=True)
        subprocess.run(['git','apply',patch], cwd=site, check=True)
        p.reload()
        assert p.evaluate("'Guardian' in window")
        after = saved(p)
        for old, new in zip(before['players'], after['players']):
            for k in old:
                if k != 'studyClock': assert new.get(k) == old[k], k
        assert p.evaluate(IDB, False) == 'my own textbook page'
        path(p, 'start', 'stage:0'); expect(p.locator('.response.bad')).to_be_visible()
        path(p, 'map', 'home', 'players', 'player:0'); set_pin(p)
        path(p, 'start', 'market'); expect(p.locator('[data-mk="remove:pink"]')).to_be_visible()
        p.locator('[data-mk=exit]').tap()
        path(p, 'home', 'unit', 'setUnit:8', 'start', 'stage:1', 'resume'); approve(p)
        expect(p.locator('.response.good')).to_be_visible()
        assert not errors, errors
        print('PASS old rank, gear, mistakes, basket, own textbook page and open round kept after family.patch. Parent approval works.')
        browser.close()


if __name__ == '__main__':
    with TemporaryDirectory(prefix='startrail-family-') as tmp:
        with ZipFile('Unit2-update.zip') as z:
            for k in z.namelist():
                if k.startswith('site/'): z.extract(k, tmp)
        site = Path(tmp)/'site'
        with ZipFile('Family-update.zip') as z:
            z.extract('family.patch', tmp)
            want = {k[5:]: z.read(k) for k in z.namelist() if k.startswith('site/')}
            for line in z.read('SHA256SUMS.txt').decode().splitlines():
                digest, name = line.split('  ', 1)
                assert sha256(z.read(name)).hexdigest() == digest, name
        subprocess.run(['git','init','-q'], cwd=site, check=True)
        subprocess.run(['git','config','core.autocrlf','false'], cwd=site, check=True)
        upgrade(site)
        got = {f.relative_to(site).as_posix(): f.read_bytes() for f in site.rglob('*')
               if f.is_file() and '.git' not in f.relative_to(site).parts}
        assert got == want, 'patched folder differs from site/'
        print('PASS checksums, and the patched site matches the full site byte for byte.', len(want), 'files')
