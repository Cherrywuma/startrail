"""A save made by the previous published version opens in this one with everything kept.
Usage: python tests/old_save.py <folder of the previous site>"""
import json, sys
import play
from playwright.sync_api import expect, sync_playwright
from play import CLIPS, VOICE, path, phone, player, preview, saved
OLD = """()=>{const db=JSON.parse(localStorage.getItem('startrail.v1')),p=db.players[0],u=COURSES[0]
p.filter={grade:u.grade,term:u.term,subject:u.subject,unit:u.unit}
for(const [v,to] of [[COURSES[0],5],[COURSES[1],2]])for(let i=0;i<to;i++){const s=v.stages[i],run=Game.begin(p,v,i);for(let n=0;n<run.order.length;n++){const q=Game.current(Game.state(p,v,i),s);Game.answer(p,v,i,q.type==='echo'?100:q.fields?q.fields.map(f=>f[1]):q.answer);Game.advance(p,v,i)}}
Game.begin(p,COURSES[1],2);const w=COURSES[0].vocab;p.practice={[u.id]:{lab:{words:{[w[0][0]]:{seen:true,spoken:true,written:true,last:1,due:9e15,step:1},[w[1][0]]:{seen:true,last:1}}},arsenal:{equipped:'ray'}}}
p.history??={};localStorage.setItem('startrail.v1',JSON.stringify(db));localStorage.setItem('startrail.guardian.v1','{"check":"x"}')
return new Promise(r=>{const o=indexedDB.open('startrail.textbook',1);o.onupgradeneeded=()=>o.result.createObjectStore('keep');o.onsuccess=()=>{o.result.close();r(1)};o.onerror=()=>r(0)})}"""
site = {'root': sys.argv[1]}
class Switch(play.SilentHandler):
    def translate_path(self, path): self.directory = str(site['root']); return super().translate_path(path)
play.SilentHandler = Switch
with preview() as url, sync_playwright() as app, phone(app, url, VOICE + CLIPS) as p:
    assert p.evaluate('typeof Guardian') == 'object'; p.evaluate(OLD); p.goto('about:blank'); p.goto(url); a = player(p)
    assert a['stars'] and a['coins'] and a['owned']
    site['root'] = play.ROOT; p.goto('about:blank'); p.goto(url); p.wait_for_function("window.Quest&&!window.Guardian"); b = player(p)
    for k in ('stars', 'coins', 'xp', 'owned', 'totals', 'name', 'history', 'practice', 'skin', 'peak'): assert a.get(k) == b.get(k), k
    for u, stages in a['progress'].items():
        for st, was in stages.items(): assert was == b['progress'][u][st], (u, st, was, b['progress'][u][st])
    assert p.evaluate("localStorage.getItem('startrail.guardian.v1')") == '{"check":"x"}'
    assert 'startrail.textbook' in p.evaluate("indexedDB.databases().then(d=>d.map(x=>x.name))")
    # A finished unit stays open from end to end, and so does the unit after it.
    p.goto('about:blank'); p.goto(url + '#play=yl-2026-5a-8'); assert p.locator('.node.locked').count() == 0
    path(p, 'arsenal'); expect(p.locator('[data-ar=remove]')).to_be_visible(); p.locator('[data-ar=exit]').click()
    path(p, 'stage:12', 'questtap:12'); expect(p.locator('.qs-hero .ar-grip')).to_be_visible(); p.locator('[data-qs=pause]').click(); p.locator('[data-qs=exit]').click()
    for screen in ('train', 'mistakes', 'gear'): path(p, screen); expect(p.locator('#panel')).to_be_visible(); path(p, 'close')
    path(p, 'home'); path(p, 'settings'); assert '密码' not in p.locator('#panel').inner_text(); path(p, 'close')
    p.goto('about:blank'); p.goto(url + '#play=yl-2026-5a-6'); expect(p.locator('.mapWrap')).to_be_visible(); assert p.locator('.node.locked').count() == 12
    print('PASS old save kept: stars', b['stars'], 'coins', b['coins'], 'gear', list(b['owned']))
