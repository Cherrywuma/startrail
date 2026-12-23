"""Shared helpers: a local copy of the site, a phone page, and a synthetic voice for the microphone."""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]

class SilentHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()

@contextmanager
def preview(root=None):
    handler = partial(SilentHandler, directory=str(root or ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True); thread.start()
        try: yield f"http://127.0.0.1:{server.server_port}/"
        finally: server.shutdown(); thread.join()

# A buzzing tone that glides like speech. talk=false is a silent room, mic=false refuses permission.
VOICE = """window.talk=true;window.mic=true;window.micOpen=0;if(navigator.mediaDevices)
navigator.mediaDevices.getUserMedia=async()=>{if(!mic)throw new DOMException('no','NotAllowedError')
 const c=new AudioContext(),o=c.createOscillator(),v=c.createOscillator(),d=c.createGain(),g=c.createGain(),out=c.createMediaStreamDestination()
 o.type='sawtooth';o.frequency.value=230;v.frequency.value=2.3;d.gain.value=55;v.connect(d).connect(o.frequency);o.connect(g).connect(out);g.gain.value=0;o.start();v.start()
 let n=0;const t=setInterval(()=>{g.gain.value=talk&&n++%20<13?.25:0},100)
 const tr=out.stream.getTracks()[0],stop=tr.stop.bind(tr);micOpen++;window.micTrack=tr;tr.stop=()=>{if(tr.readyState==='live')micOpen--;clearInterval(t);stop()};return out.stream}
"""
# Clips finish at once, but still go through the game's own player.
CLIPS = """window.heard=[];HTMLMediaElement.prototype.play=function(){const s=this.src;if(s.startsWith('data:'))return Promise.resolve();heard.push(s.split('/').pop());setTimeout(()=>this.onended?.(),60);return Promise.resolve()};HTMLMediaElement.prototype.pause=function(){}
"""

@contextmanager
def phone(app, url, script=VOICE + CLIPS, size=(390, 844), **options):
    b = app.chromium.launch(executable_path=app.chromium.executable_path, args=['--autoplay-policy=no-user-gesture-required'])
    p = b.new_page(viewport=dict(width=size[0], height=size[1]), has_touch=True, is_mobile=True, **options)
    errors = []; p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('response', lambda r: errors.append(r.url) if r.status >= 400 and 'favicon' not in r.url else None)
    p.set_default_timeout(12000); expect.set_options(timeout=12000); p.add_init_script(script); p.goto(url); p.wait_for_function("localStorage.getItem('startrail.v1')")
    try: yield p
    except Exception: print('page says:', p.locator('body').inner_text()[:500].encode('unicode_escape').decode(), errors); raise
    finally: b.close()
    assert not errors, errors

UID = {n: f'yl-2026-5a-{n}' for n in range(1, 9)} | {f'x{n}': f'yl-old-5b-{n}' for n in range(1, 9)}
def open_unit(p, url, n):
    """Marks the earlier units as finished, as a real save would, then follows the unit link."""
    p.evaluate("""uid=>{const s=JSON.parse(localStorage.getItem('startrail.v1')),at=COURSES.findIndex(u=>u.id===uid)
      for(const p of s.players)for(const u of COURSES.slice(0,at))Game.state(p,u,u.stages.length-1).clear=true;localStorage.setItem('startrail.v1',JSON.stringify(s))}""", UID[n])
    p.goto('about:blank'); p.goto(url + '#play=' + UID[n]); expect(p.locator('.mapWrap')).to_be_visible()

def click(p, action): p.locator(f'[data-act="{action}"]:visible').first.click()
def path(p, *actions):
    for a in actions: click(p, a)
def saved(p): return p.evaluate("JSON.parse(localStorage.getItem('startrail.v1'))")
def player(p): s = saved(p); return s['players'][s['active']]
