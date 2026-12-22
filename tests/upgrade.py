"""Exercise an upgrade from the previously deployed learning edition on one origin."""
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import play
from play import preview, expect, sync_playwright, path, active_question, submit, player, INIT
from unit7 import unlock

def verify(site):
    play.ROOT=site
    with preview() as url, sync_playwright() as app:
        browser=app.chromium.launch(executable_path=app.chromium.executable_path)
        p=browser.new_page(viewport={'width':375,'height':812},has_touch=True,is_mobile=True)
        p.set_default_timeout(20000)
        p.add_init_script(INIT)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        p.goto(url)
        assert p.evaluate('COURSES.length') == 1
        path(p,'quick','stage:0','resume')
        old=p.evaluate('COURSES[0]')
        q=active_question(p,old,old['stages'][0])
        submit(p,q,False)
        before=player(p)
        subprocess.run(['git','apply',str(site.parent/'unit7.patch')],cwd=site,check=True)
        p.reload()
        assert p.evaluate('COURSES.length')==3
        after=player(p)
        for key in ['history','stars','name','filter','coins','xp','owned','totals']:
            assert after[key]==before[key],key
        assert after['progress'][old['id']]==before['progress'][old['id']]
        path(p,'start','stage:0')
        expect(p.locator('.response.bad')).to_be_visible()
        print('PASS upgraded from Unit 8 learning version on same origin, retained unfinished question and mistake.',flush=True)
        p.goto('about:blank')
        p.goto(url+'#play=yl-2026-5a-7')
        expect(p.locator('#panel')).to_contain_text('先通关 Unit 6')
        p.locator('#panel [data-act="direct:1"]').tap()
        expect(p.locator('.sky-world')).to_be_visible()
        path(p,'stage:0','resume')
        six=p.evaluate('COURSES[1]')
        submit(p,active_question(p,six,six['stages'][0]))
        expect(p.locator('.strike .sw-attack')).to_have_count(1)
        assert p.locator('.strike .sw-attack').evaluate("e=>getComputedStyle(e).display!=='none'")
        p.screenshot(path='tests/u6-strike.png')
        print('PASS locked deep link and twin guardians attack.',flush=True)
        p.goto('about:blank')
        p.goto(url+'#play=yl-2026-5a-6')
        expect(p.locator('.mapWrap.sky-world')).to_be_visible()
        path(p,'home','players','player:1')
        unlock(p)
        p.goto('about:blank')
        p.goto(url+'#play=yl-2026-5a-7')
        expect(p.locator('.mapWrap.harbor')).to_be_visible()
        path(p,'market')
        expect(p.locator('.mk-shelves')).to_be_visible()
        assert not errors,errors
        print('PASS unlocked deep link and market on second profile, no HTTP/JS errors.')
        browser.close()

if __name__ == '__main__':
    with ZipFile('Unit7-update.zip') as z, TemporaryDirectory(prefix='startrail-site-') as tmp:
        z.extractall(tmp)
        site=Path(tmp)/'site'
        subprocess.run(['git','init','-q'],cwd=site,check=True)
        subprocess.run(['git','apply','-R',str(site.parent/'unit7.patch')],cwd=site,check=True)
        verify(site)
