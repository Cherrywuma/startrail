"""A save from the version now online keeps stars, gear, mistakes and cleared stages. Usage: python tests/keep_save.py <folder of the online site>"""
import json, sys
import play
from playwright.sync_api import sync_playwright
from play import phone, player, preview
MAKE = """()=>{const s=JSON.parse(localStorage.getItem('startrail.v1')),p=s.players[0]
for(const id of ['yl-2026-5a-1','sj-2026-5a-m1','tb-2026-5a-c2','yl-2026-5a-9']){const u=COURSES.find(u=>u.id===id);for(let i=0;i<3;i++)Game.settleQuest(p,u,i,{win:true,right:5,total:6,hurts:1,coins:9})}
Game.questMiss(p,'yl-2026-5a-1','l:8:1',false);Game.questMiss(p,'sj-2026-5a-m1','0-1-77',false);p.filter={grade:5,term:'上册',subject:'数学',unit:1}
localStorage.setItem('startrail.v1',JSON.stringify(s))}"""
site = {'root': sys.argv[1]}
class Switch(play.SilentHandler):
    def translate_path(self, path): self.directory = str(site['root']); return super().translate_path(path)
play.SilentHandler = Switch
with preview() as url, sync_playwright() as app, phone(app, url, '') as p:
    old = p.evaluate('COURSES.length'); p.evaluate(MAKE); p.goto('about:blank'); p.goto(url); a = player(p); assert a['quest'] and a['stars'] and a['owned']
    site['root'] = play.ROOT; p.goto('about:blank'); p.goto(url); p.wait_for_selector('.lobby'); assert p.evaluate('COURSES.length') > old
    if len(sys.argv) > 2: p.screenshot(path=sys.argv[2] + '/swap-a.png')
    p.locator('[data-act="volume:下册"]').click(); p.locator('[data-act="direct:%d"]' % p.evaluate("COURSES.findIndex(u=>u.id==='sj-old-5b-m4')")).click(); p.locator('[data-act=home]').first.click(); p.wait_for_selector('.swaps')
    if len(sys.argv) > 2: p.screenshot(path=sys.argv[2] + '/swap-b.png')
    p.locator('[data-act="volume:上册"]').click(); b = player(p)
    for k in ('stars', 'coins', 'xp', 'owned', 'equip', 'totals', 'name', 'skin', 'peak'): assert json.dumps(a.get(k), sort_keys=True) == json.dumps(b.get(k), sort_keys=True), k
    for k in ('quest', 'progress'):
        for uid, was in a[k].items(): assert was == b[k][uid], (k, uid)
print('PASS the online save is kept')
