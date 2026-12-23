"""Builds assets/voice from the game content with two American voices.
Usage: python tools/build_voice.py [output folder]. Clips that already exist are kept.
Only textbook and practice English is sent to the read-aloud service."""
import asyncio, hashlib, json, re, subprocess, sys
from pathlib import Path
import edge_tts
ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'assets/voice'
MAIN, PARTNER = 'en-US-JennyNeural', 'en-US-AndrewNeural'
# Words with two readings are given a spelling that has only the textbook reading.
SAY = [(r'\bbows\b', 'beaus'), (r'\bbow\b', 'beau'), (r'\bBow\b', 'Beau'), (r'\bchi\b', 'chee'), (r'^use$', 'yews'), (r'\bMs\b', 'Miz')]

key = lambda t: re.sub(r'\s+', ' ', re.sub('[\u2018\u2019]', "'", t.lower())).strip()
def spoken(t):
    for a, b in SAY: t = re.sub(a, b, t)
    return t.replace('\u2018', "'").replace('\u2019', "'").replace('___', '')
def run(*a): return subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-y', *map(str, a)], capture_output=True, text=True, encoding='utf-8', errors='replace')

async def fetch(text, voice, raw):
    """Saves the audio and returns the words the service reports having spoken."""
    for turn in range(5):
        try:
            heard, data = [], b''
            async with asyncio.timeout(30):
                async for c in edge_tts.Communicate(text, voice, rate='-8%', boundary='WordBoundary').stream():
                    if c['type'] == 'audio': data += c['data']
                    else: heard.append(c['text'])
            if data: raw.write_bytes(data); return heard
        except Exception as e: error = e
        await asyncio.sleep(1 + 2 * turn)
    raise RuntimeError(f'{text}: {error!r}')

def finish(raws, target):
    """Trims the silence, joins the turns and brings every clip to the same loudness."""
    trim = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.06,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.16,areverse'
    n = len(raws)
    graph = ''.join(f'[{i}]{trim}{",apad=pad_dur=0.35" if i < n - 1 else ""}[s{i}];' for i in range(n)) + ''.join(f'[s{i}]' for i in range(n)) + f'concat=n={n}:v=0:a=1[j];[j]'
    inputs = [x for r in raws for x in ('-i', r)]
    probe = run(*inputs, '-filter_complex', graph + 'volumedetect[o]', '-map', '[o]', '-f', 'null', '-').stderr
    mean, peak = (float(re.search(k + r': (-?[\d.]+) dB', probe)[1]) for k in ('mean_volume', 'max_volume'))
    gain = min(-19 - mean, 9 - peak)
    out = run(*inputs, '-filter_complex', graph + f'volume={gain:.2f}dB,alimiter=limit=0.89:level=0[o]', '-map', '[o]', '-ac', 1, '-ar', 24000, '-b:a', '48k', target)
    if not target.exists() or not target.stat().st_size: raise RuntimeError(out.stderr[-400:])

async def main():
    texts = json.loads(subprocess.run(['node', str(ROOT / 'tools/voice_texts.cjs')], capture_output=True, text=True, encoding='utf-8', check=True).stdout)
    OUT.mkdir(exist_ok=True); tmp = OUT / 'raw'; tmp.mkdir(exist_ok=True)
    jobs = {}
    for t in texts['a']: jobs.setdefault(key(t), [(t, MAIN)])
    for t in texts['b']: jobs.setdefault('b|' + key(t), [(t, PARTNER)])
    for k, turns in texts['talk'].items(): jobs[key(k)] = [(t, [MAIN, PARTNER][i % 2]) for i, t in enumerate(turns)]
    gate, index, problems, made = asyncio.Semaphore(8), {}, [], 0
    async def one(k, turns):
        nonlocal made
        said = [(spoken(t), v) for t, v in turns]
        name = hashlib.sha1(json.dumps(said).encode()).hexdigest()[:12] + '.mp3'
        index[k] = name
        if (OUT / name).exists(): return
        async with gate:
            raws = []
            for i, (t, v) in enumerate(said):
                raw = tmp / f'{name}-{i}.mp3'
                heard = await fetch(t, v, raw)
                want = re.sub(r"[^a-z0-9]", '', t.lower()); got = re.sub(r"[^a-z0-9]", '', ''.join(heard).lower())
                if want != got: problems.append((t, ' '.join(heard)))
                raws.append(raw)
            await asyncio.to_thread(finish, raws, OUT / name)
            made += 1
            if made % 100 == 0: print(made, 'clips', flush=True)
    results = await asyncio.gather(*(one(k, t) for k, t in jobs.items()), return_exceptions=True)
    failed = [r for r in results if isinstance(r, Exception)]
    print(len(jobs), 'texts', made, 'new', len(failed), 'failed', [repr(f)[:160] for f in failed[:4]])
    print('word check:', problems)
    if failed: sys.exit(1)
    (OUT / 'index.js').write_text('// Two American voices. Keys starting with "b|" belong to the partner. Built by tools/build_voice.py.\nwindow.VoiceFiles = ' + json.dumps(index, ensure_ascii=False, indent=0) + ';\n', encoding='utf-8', newline='\n')
    for r in list(tmp.iterdir()): r.unlink()
    tmp.rmdir()
if __name__ == '__main__': asyncio.run(main())
