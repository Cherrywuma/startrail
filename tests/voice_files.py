"""Every text has a clip with a natural length, an even loudness and no cut-off end."""
import json, re, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]; V = ROOT / 'assets/voice'
index = json.loads((V / 'index.js').read_text(encoding='utf-8').split('=', 1)[1].rstrip().rstrip(';'))
t = json.loads(subprocess.run(['node', str(ROOT / 'tools/voice_texts.cjs')], capture_output=True, text=True, encoding='utf-8').stdout)
key = lambda s: re.sub(r'\s+', ' ', re.sub('[\u2018\u2019]', "'", s.lower())).strip()
missing = [x for x in t['a'] + list(t['talk']) if key(x) not in index] + [x for x in t['b'] if 'b|' + key(x) not in index]
assert not missing, missing[:9]
assert {p.name for p in V.glob('*.mp3')} == set(index.values()), 'unused or missing files'
def look(item):
    k, f = item
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-i', str(V / f), '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True, errors='replace').stderr
    d = re.findall(r'time=(\d+):(\d+):([\d.]+)', e)[-1]
    return k, int(d[1]) * 60 + float(d[2]), float(re.search(r'mean_volume: (-?[\d.]+)', e)[1]), float(re.search(r'max_volume: (-?[\d.]+)', e)[1])
with ThreadPoolExecutor(4) as pool: rows = list(pool.map(look, index.items()))
text = lambda k: k.removeprefix('b|')
rate = [(len(re.sub('[^a-z0-9]', '', text(k))) / d, k, round(d, 2)) for k, d, *_ in rows]
print('clips', len(rows), 'letters per second', min(rate), max(rate)); print('mean dB', min((m, k) for k, _, m, _ in rows), max((m, k) for k, _, m, _ in rows), 'peak', max(r[3] for r in rows))
odd = [r for r in rate if len(r[1]) > 12 and not 4 < r[0] < 21] + [r for r in rate if r[2] < .25]
assert not odd, odd
loud = [r for r in rows if not -24 < r[2] < -15]; assert not loud, loud
print('PASS voice files')
