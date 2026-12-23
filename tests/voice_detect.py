"""The microphone check accepts a voice and ignores silence, knocks and steady noise.
Usage: python tests/voice_detect.py <folder with wav files>. File names decide the expected result."""
import sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
from play import preview
EXPECT = dict(child=True, quiet=True, noisy=True, silence=False, noise=False, fan=False, knock=False)
def one(args):
    url, wav = args
    with sync_playwright() as app:
        b = app.chromium.launch(executable_path=app.chromium.executable_path, args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', f'--use-file-for-fake-audio-capture={wav}%noloop', '--autoplay-policy=no-user-gesture-required'])
        p = b.new_page(); p.goto(url)
        # "favourite" is one word, the others are sentences.
        text = 'favourite' if wav.stem.endswith('0') else 'How much is it?' if wav.stem.endswith('4') else 'Can I use your pen?'
        r = p.evaluate("async t=>{await Sound.openMic();const seen=[],t0=performance.now();const r=await Sound.hearVoice({need:Sound.needFor(t),wait:8,onLevel:x=>seen.push(x.level)});return {ok:r.ok,spoken:+r.spoken.toFixed(2),time:Math.round(performance.now()-t0),peak:+Math.max(...seen).toFixed(2),need:+Sound.needFor(t).toFixed(2),flat:+(r.flat||0).toFixed(2)}}", text)
        b.close()
    return wav.stem, r
if __name__ == '__main__':
    files = sorted(Path(sys.argv[1]).resolve().glob('*.wav')); bad = []
    with preview() as url, ThreadPoolExecutor(4) as pool:
        for name, r in pool.map(one, [(url, f) for f in files]):
            want = EXPECT[name.rstrip('0123456789')]; ok = r['ok'] == want
            print('PASS' if ok else 'FAIL', name, r, flush=True)
            if not ok: bad.append(name)
    assert not bad, bad
