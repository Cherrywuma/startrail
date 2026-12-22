"""Optional development utility. Runtime needs only the exported weights and plain JS.
Run from the repository root with Python 3.12, numpy, Pillow and torch 2.10 CPU.
The training alphabet is independent of the game and contains no child handwriting.
"""
import base64,json,random,string,time,sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
import torch
from torch import nn
from ink_glyphs import SAMPLES

ABC='_'+string.ascii_letters
R=random.uniform
random.seed(29)
torch.manual_seed(29)
torch.set_num_threads(4)
H=24
W=128
B=40
N=int(sys.argv[1]) if len(sys.argv)>1 else 6200
def sample():
    size=random.randint(3,8)
    target=''.join(random.choices(string.ascii_lowercase,k=size))
    if random.random()<.53:target=target.capitalize()
    if random.random()<.12:target=target.upper()
    x=0
    slant=R(-.14,.21)
    jitter=R(.08,.53)
    paths=[]
    for c in target:
        strokes=random.choice(SAMPLES[c])
        wid=max(p[0] for s in strokes for p in s)
        kx=R(.76,1.25)
        ky=R(.89,1.10)
        dy=R(-.63,.63)
        tilt=slant+R(-.08,.08)
        for s in strokes:
            line=[]
            for a,b in s:
                px=x+(a+(9-b)*tilt)*kx+R(-jitter,jitter)
                py=9+(b-9)*ky+dy+R(-jitter,jitter)
                if line and random.random()<.60:
                    last=line[-1]
                    line.append(((last[0]+px)/2+R(-.48,.48),(last[1]+py)/2+R(-.48,.48)))
                line.append((px,py))
            paths.append(line)
        x+=wid*kx+R(1.05,3.7)
    xs,ys=zip(*(v for p in paths for v in p))
    lo,top=min(xs),min(ys)
    dh=max(ys)-top
    sy=R(17,20)/dh
    sx=min((W-13)/(max(xs)-lo),sy*R(.61,1.12))
    image=Image.new('L',(W*2,H*2))
    draw=ImageDraw.Draw(image)
    stroke=random.choice([2,3,3,4,4,5,6])
    cx,cy=R(3,8),R(1.9,3.7)
    for path in paths:
        pts=[(round(2*(cx+(x-lo)*sx)),round(2*(cy+(y-top)*sy))) for x,y in path]
        if len(pts)==1:
            a,b=pts[0];r=stroke*.58
            draw.ellipse((a-r,b-r,a+r,b+r),fill=255)
        else:draw.line(pts,fill=255,width=stroke,joint='curve')
    return np.asarray(image.resize((W,H),Image.Resampling.BOX)),[ABC.index(c) for c in target]

def batch(n=B):
    x,t=zip(*(sample() for _ in range(n)))
    return (torch.from_numpy(np.stack(x)).float()/255,torch.tensor([i for y in t for i in y]),
            torch.tensor(list(map(len,t))))

blocks=[]
k=H
for i,(c,width,dilation) in enumerate([(64,5,1),(72,3,1),(72,3,2),(72,3,3),(72,3,1),(64,3,1)]):
    blocks.extend([nn.Conv1d(k,c,width,stride=2 if i==0 else 1,padding=width//2*dilation,dilation=dilation,bias=False),nn.BatchNorm1d(c),nn.ReLU()])
    k=c
net=nn.Sequential(*blocks,nn.Conv1d(k,len(ABC),1))
opt=torch.optim.AdamW(net.parameters(),lr=.0025)
loss_fn=nn.CTCLoss(zero_infinity=True)
def publish():
    net.eval()
    out=[]
    for i in range(0,len(net),3):
        layer=net[i]
        if i+1<len(net):
            layer=nn.utils.fusion.fuse_conv_bn_eval(layer,net[i+1])
        w=layer.weight.detach().numpy()
        s=np.maximum(np.max(np.abs(w),axis=(1,2)),.00001)/127
        quant=np.rint(w.transpose(0,2,1)/s[:,None,None]).astype('int8')
        out.append(dict(k=layer.kernel_size[0],d=layer.dilation[0],s=layer.stride[0],b=layer.bias.detach().tolist(),
                        scale=s.tolist(),w=base64.b64encode(quant.tobytes()).decode()))
    Path('assets/ink-weights.js').write_text('// Original synthetic pen stroke classifier. See tools/train_ink.py.\nwindow.InkWeights='+json.dumps(dict(abc=ABC,layers=out),separators=(',',':'))+';\n',encoding='utf-8')
    net.train()
start=time.time()
val,y,lens=batch(160)
ref=torch.split(y,lens.tolist())
def report(step,loss):
    net.eval()
    with torch.no_grad():
        res=net(val).argmax(dim=1)
        correct=0
        for i,row in enumerate(res):
            ids=torch.unique_consecutive(row);ids=ids[ids!=0]
            correct+=int(torch.equal(ids,ref[i]))
        print(step,'loss %.3f'%loss.item(),'synthetic word accuracy %d/160'%correct,'elapsed %.1fs'%(time.time()-start),flush=True)
    net.train()
for step in range(1,N+1):
    if step==int(N*.73) or step==int(N*.91):
        opt.param_groups[0]['lr']*=.32
    x,y,lens=batch()
    out=net(x).log_softmax(dim=1).permute(2,0,1)
    loss=loss_fn(out,y,torch.full((B,),out.shape[0]),lens)
    opt.zero_grad()
    loss.backward()
    torch.nn.utils.clip_grad_norm_(net.parameters(),5)
    opt.step()
    if step in [10,100] or step%400==0 or step==N:
        report(step,loss)
        if step>=800:publish()

