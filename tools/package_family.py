"""Build Family-update.zip against the untouched Unit 2 release."""
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED
from package_unit7 import ROOT, build_patch

BASE = ROOT / 'Unit2-update.zip'
OUT = ROOT / 'Family-update.zip'

def package():
    baseline = sha256(BASE.read_bytes()).hexdigest()
    with ZipFile(BASE) as z:
        old = {k[5:]: z.read(k) for k in z.namelist() if k.startswith('site/')}
    files = [ROOT/k for k in ('.nojekyll','app.js','index.html','style.css','engine.js')]
    for sub in ('assets','content'):
        files.extend(p for p in (ROOT/sub).rglob('*') if p.suffix in ('.js','.css','.webp','.mp3','.svg'))
    site = {}
    for f in sorted(files):
        key, data = f.relative_to(ROOT).as_posix(), f.read_bytes()
        if f.suffix in ('.js','.css','.html'):
            data = data.replace(b'\r\n', b'\n')
            if data != old.get(key):
                data = b'\n'.join(l.rstrip() for l in data.splitlines()).rstrip()+b'\n'
                # Whitespace alone is not a change.
                if key in old and data == b'\n'.join(l.rstrip() for l in old[key].splitlines()).rstrip()+b'\n':
                    data = old[key]
        site[key] = data
    with TemporaryDirectory(dir=ROOT) as d:
        tmp = Path(d)
        contents = {'site/'+k: v for k, v in site.items()}
        contents['family.patch'] = build_patch(tmp, 'family', old, site)
        contents['DEPLOY.md'] = (ROOT/'docs/Family部署.md').read_bytes()
        contents['SHA256SUMS.txt'] = ''.join(
            f'{sha256(v).hexdigest()}  {k}\n' for k, v in contents.items()).encode()
        with ZipFile(tmp/OUT.name, 'w', ZIP_DEFLATED, compresslevel=6) as z:
            for k, v in contents.items():
                z.writestr(k, v)
        with ZipFile(tmp/OUT.name) as z:
            assert z.testzip() is None
            assert all(z.read(k) == v for k, v in contents.items())
        (tmp/OUT.name).replace(OUT)
    assert sha256(BASE.read_bytes()).hexdigest() == baseline
    print('changed:', *sorted(k for k in site if site[k] != old.get(k)))
    print(OUT.name, len(site), 'site files', OUT.stat().st_size, sha256(OUT.read_bytes()).hexdigest())

if __name__ == '__main__':
    package()
