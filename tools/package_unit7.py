"""Build a static release plus two mutually exclusive, verified binary patches."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED
from hashlib import sha256
import subprocess

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT/'Unit7-update.zip'

def write(folder, name, data):
    f = folder/name
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_bytes(data)

def git(folder, *args):
    return subprocess.check_output(['git', '-c', 'core.autocrlf=false', '-c', 'core.safecrlf=false',
                                    *args], cwd=folder)

def snapshot(folder):
    return {f.relative_to(folder).as_posix():f.read_bytes() for f in sorted(folder.rglob('*'))
            if f.is_file() and '.git' not in f.relative_to(folder).parts}

def build_patch(parent, name, before, site):
    assert set(before) <= set(site)
    workspace = parent/name
    workspace.mkdir()
    git(workspace, 'init','-q')
    for k,v in before.items():
        write(workspace, k,v)
    git(workspace, 'add','.')
    for k,v in site.items():
        if before.get(k) != v:
            write(workspace, k,v)
    git(workspace,'add','-N','.')
    git(workspace,'diff','--check')
    patch = git(workspace,'diff','--no-ext-diff','--binary','--full-index')
    patch_file = parent/(name+'.patch')
    patch_file.write_bytes(patch)
    verify=parent/(name+'-trial')
    verify.mkdir()
    git(verify,'init','-q')
    for k,v in before.items():
        write(verify,k,v)
    git(verify,'apply','--check',str(patch_file))
    git(verify,'apply',str(patch_file))
    assert snapshot(verify) == site, name
    print(name,'passed trial merge',patch.count(b'diff --git '),'changes')
    return patch

def package():
    with TemporaryDirectory(dir=ROOT) as d:
        temp = Path(d)
        original = temp/'original'
        original.mkdir()
        git(original, 'init', '-q')
        with ZipFile(ROOT/'Unit6-update.zip') as z:
            six = {k[5:]:z.read(k) for k in z.namelist() if k.startswith('site/')}
            for k,v in six.items():
                write(original,k,v)
            old_patch=temp/'unit6.patch'
            old_patch.write_bytes(z.read('unit6.patch'))
            git(original,'apply','-R',str(old_patch))
        baseline = snapshot(original)
        with ZipFile(ROOT/'Unit8-learning-update.zip') as z:
            for k in z.namelist():
                if k.startswith('site/'):
                    assert baseline[k[5:]] == z.read(k),k
        files = [ROOT/k for k in ('.nojekyll','app.js','index.html','style.css','engine.js')]
        for sub in ('assets','content'):
            files += [p for p in (ROOT/sub).rglob('*')
                      if p.suffix in ('.js','.css','.webp','.mp3','.svg')]
        site = {}
        for file in sorted(files):
            key = file.relative_to(ROOT).as_posix()
            data = file.read_bytes()
            if file.suffix in ('.js','.css','.html'):
                data=data.replace(b'\r\n',b'\n')
                if data!=six.get(key):
                    data = b'\n'.join(line.rstrip() for line in data.splitlines()).rstrip()+b'\n'
            site[key]=data
        zfiles = {'site/'+k:v for k,v in site.items()}
        zfiles['after-unit6.patch'] = build_patch(temp, 'after-unit6', six, site)
        zfiles['unit7.patch'] = build_patch(temp, 'unit7', baseline, site)
        zfiles['DEPLOY.md'] = (ROOT/'docs/Unit7部署.md').read_bytes()
        zfiles['SHA256SUMS.txt'] = ''.join(
            f'{sha256(data).hexdigest()}  {key}\n' for key,data in zfiles.items()).encode()
        tempzip = temp/OUT.name
        with ZipFile(tempzip,'w',ZIP_DEFLATED,compresslevel=6) as z:
            for key,data in zfiles.items():
                z.writestr(key,data)
        with ZipFile(tempzip) as z:
            assert z.testzip() is None
            assert all(z.read(k)==data for k,data in zfiles.items())
        tempzip.replace(OUT)
        print(OUT.name,len(site),'site files',OUT.stat().st_size,sha256(OUT.read_bytes()).hexdigest())

if __name__ == '__main__':
    package()
