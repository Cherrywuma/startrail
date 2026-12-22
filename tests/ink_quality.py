"""Measure tolerant handwriting: messy, joined, two-line and font-shaped words against misspellings and scribbles.

Synthetic paths, not children's writing. Needs numpy, Pillow and opencv-python for the
handwriting-font half, which is skipped where those or the Windows fonts are missing.
"""
import json,math,random,sys,time
from pathlib import Path
from play import preview,sync_playwright
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
from ink_glyphs import SAMPLES
try:
    import numpy as np, cv2
    from PIL import Image,ImageDraw,ImageFont
except ImportError: np=None
FOLDER=Path('C:/Windows/Fonts')
ALL_FONTS={'inkfree':'Inkfree.ttf','print':'segoepr.ttf','comic':'comic.ttf','cursive':'segoesc.ttf'}
FONTS={k:v for k,v in ALL_FONTS.items() if np is not None and (FOLDER/v).exists()}
R=random.uniform
K=np is not None and np.array([[128,1,2],[64,0,4],[32,16,8]],np.float32)
LUT=[]
for step in (0,1) if np is not None else ():
    t=np.zeros(256,np.uint8)
    for v in range(256):
        n=[v>>i&1 for i in range(8)]; b=sum(n); a=sum(n[i]==0 and n[(i+1)%8]==1 for i in range(8))
        c=(n[0]*n[2]*n[4]==0 and n[2]*n[4]*n[6]==0) if step==0 else (n[0]*n[2]*n[6]==0 and n[0]*n[4]*n[6]==0)
        t[v]=2<=b<=6 and a==1 and c
    LUT.append(t)
def thin(img):
    img=(img>0).astype(np.uint8)
    while True:
        before=int(img.sum())
        for t in LUT:
            code=cv2.filter2D(img,cv2.CV_32F,K,borderType=cv2.BORDER_CONSTANT).astype(np.uint8)
            img[(t[code]==1)&(img==1)]=0
        if int(img.sum())==before:return img
def trace(img):
    pts=set(map(tuple,np.argwhere(img))); N=[(0,1),(1,0),(0,-1),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)]
    nb=lambda p:[(p[0]+a,p[1]+b) for a,b in N if (p[0]+a,p[1]+b) in pts]
    left=set(pts); out=[]
    ends=sorted([p for p in pts if len(nb(p))==1],key=lambda p:p[1])
    while left:
        st=next((e for e in ends if e in left),None) or min(left,key=lambda p:p[1])
        line=[st]; left.discard(st); d=None
        while True:
            c=[q for q in nb(line[-1]) if q in left]
            if not c: 
                break
            if len(line)>4: d=(line[-1][0]-line[-5][0],line[-1][1]-line[-5][1])
            q=max(c,key=lambda q:((q[0]-line[-1][0])*d[0]+(q[1]-line[-1][1])*d[1]) if d else -abs(q[0]-line[-1][0])-abs(q[1]-line[-1][1]))
            line.append(q); left.discard(q)
        # bridge to neighbouring drawn pixel so junctions stay joined
        for e,at in((line[0],0),(line[-1],len(line))):
            j=[q for q in nb(e) if q not in left and q not in line]
            if j: line.insert(at,j[0])
        if len(line)>5 or len(nb(st))==0: out.append([[float(x),float(y)] for y,x in line[::3]+[line[-1]]])
    return out
cache={}
def fontpaths(word,f):
    if (word,f) in cache:return cache[word,f]
    ft=ImageFont.truetype('C:/Windows/Fonts/'+FONTS[f],110); w=int(ft.getlength(word))+80
    im=Image.new('L',(w,230)); ImageDraw.Draw(im).text((40,20),word,font=ft,fill=255)
    cache[word,f]=trace(thin(np.asarray(im)>120)); return cache[word,f]
def template(word,j):
    x=0;out=[]
    for c in word:
        if c in ' -':
            if c=='-': out.append([[x+5,60],[x+40,60]]); x+=60
            else: x+=60
            continue
        g=random.choice(SAMPLES[c]); kx,ky,dy=R(.75,1.3),R(1-.22*j,1+.22*j),R(-9,9)*j
        for s in g:
            line=[]
            for a,b in s:
                p=(x+a*10*kx+R(-5,5)*j,90+(b*10-90)*ky+dy+R(-5,5)*j)
                if line:
                    q=line[-1]; line+= [((q[0]*(4-t)+p[0]*t)/4,(q[1]*(4-t)+p[1]*t)/4) for t in(1,2,3)]
                line.append(p)
            out.append([list(p) for p in line])
        x+=max(a for s in g for a,_ in s)*10*kx+R(9,38)
    return out
def join(st,p=.7):
    out=[]
    for s in st:
        if out and random.random()<p and 0<s[0][0]-out[-1][-1][0]<50 and abs(s[0][1]-out[-1][-1][1])<62: out[-1]=out[-1]+s
        else: out.append(list(s))
    return out
def distort(st,k):
    ph=[R(0,6.3) for _ in range(4)]; A=R(1,4)*k; L=R(60,140); sl=R(-.2,.35)*k; ti=R(-.16,.16)*k; sx=R(.8,1.25)
    return [[[round(sx*(x+A*math.sin(y/L*4+ph[0])+(90-y)*sl),1),round(y+A*math.sin(x/L*3+ph[1])+x*sx*ti,1)] for x,y in s] for s in st]
def miss(w):
    i=random.choice([k for k in range(1,len(w)) if w[k].isalpha()]); V='aeiou'; r=[]
    r.append(('drop',w[:i]+w[i+1:]))
    if i+1<len(w) and w[i]!=w[i+1] and ' ' not in w[i:i+2] and '-' not in w[i:i+2]: r.append(('swap',w[:i]+w[i+1]+w[i]+w[i+2:]))
    r.append(('double',w[:i]+w[i-1]+w[i:] if w[i-1].isalpha() else w+w[-1]))
    v=[k for k,c in enumerate(w) if c in V]
    if v: k=random.choice(v); r.append(('vowel',w[:k]+random.choice([c for c in V if c!=w[k]])+w[k+1:]))
    c=[k for k,ch in enumerate(w) if ch.isalpha() and ch.islower() and ch not in V]
    if c: k=random.choice(c); r.append(('cons',w[:k]+random.choice([x for x in 'bdfghklmnprstvwyz' if x!=w[k]])+w[k+1:]))
    return [(n,x) for n,x in r if x!=w]
def corpus(words):
    rows=[]
    def add(kind,want,word,st): rows.append(dict(kind=kind,ok=want,word=word,strokes=st))
    for w in words:
        for k in (.5,1): add(f'tmpl{k}',1,w,distort(template(w,k),k))
        add('joined',1,w,distort(join(template(w,.4)),.5))
        if ' ' in w or '-' in w:
            parts=w.replace('-',' ').split(' ');c=random.randrange(1,len(parts));a=distort(template(' '.join(parts[:c]),.6),.5);b=distort(template(' '.join(parts[c:]),.6),.5);add('twolines',1,w,a+[[[x,y+190] for x,y in q] for q in b])
        for f in FONTS: add(f,1,w,distort(fontpaths(w,f),.6))
        for n,x in miss(w):
            add('neg-'+n,0,w,distort(template(x,.5),.5)); 
            if FONTS: add('negfont-'+n,0,w,distort(fontpaths(x,random.choice(list(FONTS))),.4))
        o=random.choice([v for v in words if v!=w]); add('neg-other',0,w,distort(template(o,.5),.5))
        n=random.randint(1,6); add('neg-scribble',0,w,[[[R(0,300),R(0,140)] for _ in range(random.randint(3,25))] for _ in range(n)])
        n=len(w); add('neg-loops',0,w,[[[30*i+12*math.cos(t/3),50+20*math.sin(t/3)] for t in range(20)] for i in range(n)])
    return rows

def main():
    seed=int(sys.argv[1]) if len(sys.argv)>1 else 21
    random.seed(seed)
    with preview() as url,sync_playwright() as app:
        b=app.chromium.launch(executable_path=app.chromium.executable_path); p=b.new_page(); p.goto(url)
        words=p.evaluate("[...new Set(COURSES.flatMap(u=>u.vocab.map(v=>v[0])).filter(w=>/^[A-Za-z]+([ -][A-Za-z]+)*$/.test(w)))]")
        rows=corpus(random.sample(words,40)); t=time.time()
        # Real workers, so this also proves the off-thread path loads.
        got=p.evaluate("""async rows=>{const out=[];let i=0
          await Promise.all(Array.from({length:4},async()=>{const w=new Worker('assets/ink.js')
            while(i<rows.length){const k=i++;const r=await new Promise(ok=>{w.onmessage=e=>ok(e.data);w.onerror=()=>ok({error:1});w.postMessage({id:k,strokes:rows[k].strokes,word:rows[k].word})})
              if(r.error)throw Error('worker failed');out[k]=r.result.map(x=>x.value)}
            w.terminate()}));return out}""",rows); b.close()
    tally={}
    for r,g in zip(rows,got):
        a=tally.setdefault(r['kind'],[0,0]); a[0]+=1; a[1]+=r['word'] in g
    for k,(n,h) in sorted(tally.items()): print(f'{k:18}{h:4}/{n}')
    def rate(test): x=[v for k,v in tally.items() if test(k)]; return sum(h for _,h in x)/max(1,sum(n for n,_ in x))
    good=rate(lambda k:not k.startswith('neg') and k!='cursive')
    slips=rate(lambda k:k.startswith('neg'))
    wild=rate(lambda k:k in('neg-scribble','neg-loops','neg-other'))
    print(f'{len(rows)} reads {time.time()-t:.0f}s. Accepted {good:.1%}, misspellings let through {slips:.1%}, scribbles or other words {wild:.1%}')
    assert good>=.88 and slips<=.05 and wild==0
    print('PASS tolerant handwriting without unconditional passes. Fully cursive fonts are reported only.')

if __name__=='__main__': main()
