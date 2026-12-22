"""Build the second-unit release without modifying the previous archive."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED
from hashlib import sha256
from package_unit7 import ROOT, git, write, snapshot, build_patch

OUT = ROOT / 'Unit2-update.zip'

def package():
    with TemporaryDirectory(dir=ROOT) as d:
        tmp = Path(d)
        with ZipFile(ROOT/'Unit7-update.zip') as z:
            seven = {k[5:]:z.read(k) for k in z.namelist() if k.startswith('site/')}
            old = tmp/'legacy'
            old.mkdir()
            git(old,'init','-q')
            for k,v in seven.items():
                write(old,k,v)
            write(tmp,'unit7.patch',z.read('unit7.patch'))
            git(old,'apply','-R',str(tmp/'unit7.patch'))
            eight = snapshot(old)
        files=[ROOT/k for k in ('.nojekyll','app.js','index.html','style.css','engine.js')]
        for sub in ('assets','content'):
            files.extend(p for p in (ROOT/sub).rglob('*')
                         if p.suffix in ('.js','.css','.webp','.mp3','.svg'))
        site={}
        for f in sorted(files):
            key=f.relative_to(ROOT).as_posix()
            src=f.read_bytes()
            if f.suffix in ('.js','.css','.html'):
                src=src.replace(b'\r\n',b'\n')
                if src!=seven.get(key):
                    src=b'\n'.join(l.rstrip() for l in src.splitlines()).rstrip()+b'\n'
            site[key]=src
        contents={'site/'+k:v for k,v in site.items()}
        contents['unit2.patch']=build_patch(tmp,'unit2',seven,site)
        contents['from-unit8.patch']=build_patch(tmp,'from-unit8',eight,site)
        contents['DEPLOY.md']=(ROOT/'docs/Unit2部署.md').read_bytes()
        contents['UNIT2.md']=(ROOT/'docs/unit2.md').read_bytes()
        contents['SHA256SUMS.txt']=''.join(
            f'{sha256(v).hexdigest()}  {k}\n' for k,v in contents.items()).encode()
        with ZipFile(tmp/OUT.name,'w',ZIP_DEFLATED,compresslevel=6) as z:
            for k,v in contents.items():
                z.writestr(k,v)
        with ZipFile(tmp/OUT.name) as z:
            assert z.testzip() is None
            assert all(z.read(k)==v for k,v in contents.items())
        (tmp/OUT.name).replace(OUT)
        print(OUT.name,len(site),'files',OUT.stat().st_size,sha256(OUT.read_bytes()).hexdigest())

if __name__=='__main__':
    package()
