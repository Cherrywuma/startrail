"""Use the exact Unit 7 release and update it through the binary patch on the same origin."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import subprocess
import play
from play import path, click, preview, expect, submit, active_question, saved, sync_playwright, INIT
from unit7 import unlock


def upgrade(site):
    play.ROOT = site
    with preview() as url, sync_playwright() as app:
        browser=app.chromium.launch(executable_path=app.chromium.executable_path)
        p=browser.new_page(viewport={'width':375,'height':812},has_touch=True,is_mobile=True)
        p.set_default_timeout(30000)
        p.add_init_script(INIT)
        errors=[]
        p.on('pageerror', lambda e:errors.append(str(e)))
        p.on('response', lambda r:errors.append(r.url) if r.status>=400 else None)
        p.goto(url)
        assert p.evaluate('COURSES.length') == 3
        unlock(p)
        path(p,'direct:2','market')
        p.locator('[data-mk="item:pink"]').tap()
        p.locator('[data-mk=exit]').tap()
        path(p,'home','players','player:1','quick','stage:0','resume')
        old=p.evaluate("COURSES.find(c=>c.unit===8)")
        submit(p,active_question(p,old,old['stages'][0]), False)
        before=saved(p)
        assert before['players'][0]['practice']['yl-2026-5a-7']['market']['basket']==['pink']
        assert len(before['players'][1]['history'])==1
        subprocess.run(['git','apply',str(site.parent/'unit2.patch')],cwd=site,check=True)
        p.reload()
        assert p.evaluate('COURSES.length')==4
        after=saved(p)
        for i,profile in enumerate(before['players']):
            for k in ['history','stars','coins','xp','owned','practice','filter','totals']:
                assert after['players'][i].get(k)==profile.get(k),k
            for unit,state in profile['progress'].items():
                assert after['players'][i]['progress'][unit]==state,unit
        path(p,'start','stage:0')
        expect(p.locator('.response.bad')).to_be_visible()
        p.goto('about:blank')
        p.goto(url+'#play=yl-2026-5a-2')
        expect(p.locator('.mapWrap.aurora')).to_be_visible()
        path(p,'relay')
        expect(p.locator('[data-rl=hear]')).to_contain_text('重听',timeout=15000)
        p.locator('[data-rl=exit]').tap()
        path(p,'home','players','player:0','start','market')
        expect(p.locator('[data-mk="remove:pink"]')).to_be_visible()
        assert not errors,errors
        print('PASS packaged patch preserves Unit 6 completion, U7 basket, U8 mistake, both players. U2 direct and audio OK.')
        browser.close()


if __name__=='__main__':
    with TemporaryDirectory(prefix='startrail-update-') as tmp:
        with ZipFile('Unit7-update.zip') as before:
            for k in before.namelist():
                if k.startswith('site/'):before.extract(k,tmp)
        with ZipFile('Unit2-update.zip') as release:
            release.extract('unit2.patch',tmp)
        site=Path(tmp)/'site'
        subprocess.run(['git','init','-q'],cwd=site,check=True)
        upgrade(site)
