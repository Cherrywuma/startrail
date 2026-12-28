// 声音全部现场合成：枪声、爆炸、刀光、脚步和环境声
let ac,out,nb,amb=null;const rnd=(a=1,b=0)=>b+Math.random()*(a-b)
let last=null,dead=false,lt=-1,stall=0
// 告诉手机这是“播放”类声音：静音键开着也能听见，听写停了也不会把枪声一起关掉
const sess=()=>{try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch{}}
function make(){const old=ac;ac=new(window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=6;out=ac.createGain();out.gain.value=reading?.035:.8;out.connect(c).connect(ac.destination);scoreBus=ac.createGain();scoreBus.gain.value=reading?0:level;scoreBus.connect(c);nextBeat=0;nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;dead=false;stall=0;lt=-1;if(amb){clearInterval(amb.h);amb=null}if(old&&old.state!=='closed')old.close().catch(()=>{})}
export function unlock(){sess();if(!ac||dead||ac.state==='closed'){make();if(last)ambience(...last)}if(ac.state!=='running')ac.resume().catch(()=>{})}
// 每次手指抬起都看一眼：声音断了就接上，接不上就重建一条
for(const e of['touchend','click','keydown'])addEventListener(e,()=>{if(ac&&(dead||ac.state!=='running'))unlock()},{capture:true,passive:true})
setInterval(()=>{if(!ac||document.hidden)return;if(ac.state==='running'){if(ac.currentTime===lt){if(++stall>1)dead=true}else stall=0;lt=ac.currentTime}},900)
// 用过麦克风以后，苹果手机的声音通道常常会哑掉，直接换一条新的
export function afterMic(){dead=true;setTimeout(unlock,350)}
export const health=()=>({state:ac?.state,dead,t:ac?.currentTime})
// 听写录音也走同一条通道
const buf=new Map;async function clip(u){if(buf.has(u))return buf.get(u);const p=(async()=>{const r=await fetch(u);if(!r.ok)throw 0;const a=await r.arrayBuffer();return await new Promise((ok,no)=>{const q=(ac||(make(),ac)).decodeAudioData(a,ok,no);q?.catch?.(no)})})();buf.set(u,p);p.catch(()=>buf.delete(u));if(buf.size>90)buf.delete(buf.keys().next().value);return p}
export const prefetch=L=>L.filter(Boolean).forEach(u=>clip(u).catch(()=>{}))
// 放慢但不变调：切成小片重叠着排开
function stretch(b,r){const x=b.getChannelData(0),R=b.sampleRate,W=Math.floor(R*.036),H=W>>1,S=Math.floor(R*.009),n=Math.floor(x.length/r)+W,o=ac.createBuffer(1,n,R),y=o.getChannelData(0),w=new Float32Array(W);for(let i=0;i<W;i++)w[i]=.5-.5*Math.cos(2*Math.PI*i/W);let prev=0;for(let k=0,t=0;t+W<n;k++,t+=H){let p=Math.floor(k*H*r);if(k){let best=-1e9,bp=p;const a=prev+H;for(let d=-S;d<=S;d+=2){const q=p+d;if(q<0||q+W>x.length)continue;let c=0;for(let i=0;i<H;i+=4)c+=x[q+i]*(x[a+i]||0);if(c>best){best=c;bp=q}}p=bp}if(p<0||p+W>x.length)break;for(let i=0;i<W;i++)y[t+i]+=x[p+i]*w[i];prev=p}return o}
let voice=null,clipId=0
export function stopSay(){
  clipId++
  voice?.finish(false)
}
export async function sayClip(u,r=1,vol=1.5){
  stopSay()
  const id=clipId
  let b,timeout
  try{
    unlock()
    b=await Promise.race([clip(u),new Promise(resolve=>{timeout=setTimeout(resolve,4500)})])
  }catch{return false}finally{clearTimeout(timeout)}
  if(!b||id!==clipId||ac?.state!=='running')return false
  if(r<.97)b=stretch(b,r)
  return new Promise(resolve=>{
    const source=ac.createBufferSource(),gain=ac.createGain()
    gain.gain.value=vol;source.buffer=b;source.connect(gain).connect(ac.destination)
    const current=voice={finish(ok){
      if(voice!==current)return
      voice=null;clearTimeout(timer)
      if(!ok)try{source.stop()}catch{}
      resolve(ok)
    }}
    const timer=setTimeout(()=>current.finish(false),b.duration*1000+1500)
    source.onended=()=>current.finish(true)
    try{source.start()}catch{current.finish(false)}
  })
}
const env=(v,a,d,t)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(out);return g}
function noise(f,q,v,d,o={}){if(!ac)return;const t=ac.currentTime+(o.at||0),s=ac.createBufferSource(),b=ac.createBiquadFilter();s.buffer=nb;s.loop=true;s.playbackRate.value=o.r||rnd(1.1,.9);b.type=o.type||'bandpass';b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+d);b.Q.value=q;s.connect(b).connect(env(v,o.a||.002,d,t));s.start(t,rnd(1.5));s.stop(t+d+.1)}
function tone(f,to,v,d,type='sine',at=0){if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);o.connect(env(v,.002,d,t));o.start(t);o.stop(t+d+.1)}
// 长城配乐。利用已有的 Web Audio 通道，在对战时钟上调度，退出后不留定时器。
let scoreBus,reading=false,level=0,nextBeat=0,beat=0
function fade(bus,value){
  if(!bus||!ac||ac.state==='closed')return
  const t=ac.currentTime
  bus.gain.cancelScheduledValues(t)
  bus.gain.setTargetAtTime(value,t,.035)
}
export function quietForVoice(active){
  reading=active
  fade(out,active?.035:.8)
  fade(scoreBus,active?0:level)
}
const bass=[45,41,48,43,45,50,41,43]
const bells=[
  [76,null,72,74,null,69,72,null],[69,null,76,null,72,null,67,69],
  [72,76,null,79,null,74,72,null],[71,null,67,null,74,76,null,null],
  [81,null,76,72,null,74,76,null],[77,null,74,null,69,72,74,null],
  [72,null,69,67,null,65,69,null],[74,71,null,67,69,null,null,null]
]
function note(pitch,time,duration,volume,wave='sine',drop=0){
  const o=ac.createOscillator(),g=ac.createGain(),hz=440*2**((pitch-69)/12)
  o.type=wave
  o.frequency.setValueAtTime(hz,time)
  if(drop)o.frequency.exponentialRampToValueAtTime(drop,time+duration)
  g.gain.setValueAtTime(.0001,time)
  g.gain.linearRampToValueAtTime(volume,time+.018)
  g.gain.exponentialRampToValueAtTime(.0001,time+duration)
  o.connect(g).connect(scoreBus)
  o.start(time);o.stop(time+duration+.01)
}
function score(mode,volume=1){
  if(!scoreBus)return
  const target=mode&&mode!=="pause"?volume*.34:0
  if(level!==target){level=target;fade(scoreBus,reading?0:level)}
  if(!mode){beat=0;nextBeat=0;return}
  if(!target||ac.state!=='running'||reading)return
  const now=ac.currentTime
  if(nextBeat<now)nextBeat=now+.025
  while(nextBeat<now+.18){
    const bar=(beat>>3)%8,j=beat%8,root=bass[bar],t=nextBeat
    const danger=mode==='duel'
    if(!j){
      note(root,t,2,.32,'triangle')
      note(root+7,t,1.7,.11)
    }
    const pitch=bells[bar][j]
    if(pitch!=null&&(danger||j%2===0||beat%128>=64)){
      note(pitch,t,.82,.17)
      note(pitch+12,t,.24,.036)
    }
    if(danger){
      if(j===0||j===3||j===6)note(47,t,.17,.38,'sine',44)
      if(j%2)note(root+12,t,.18,.1,'triangle')
    }
    beat=(beat+1)%128
    nextBeat+=danger?.26:.34
  }
}
export const S={
score,unlock,health,
gun(){const k=rnd(1.08,.92);noise(2300*k,.7,.75,.055,{type:'highpass'});noise(900*k,.8,1.1,.09,{to:300});tone(210*k,55,.85,.09,'triangle');noise(420,1,.22,.24,{at:.03,to:180})},
shot(){noise(1500,.4,1.5,.16,{type:'lowpass',to:260});tone(130,34,1.4,.24,'triangle');noise(3000,.6,.5,.08,{type:'highpass'});noise(500,.7,.4,.5,{at:.05,to:140});noise(2600,3,.3,.05,{at:.34});noise(1700,3,.34,.06,{at:.47})},
rocket(){noise(500,.6,.9,.7,{to:1700});tone(90,240,.4,.5,'sawtooth')},
boom(k=1){noise(900,.4,1.6*k,.9*k,{type:'lowpass',to:70});tone(95,24,1.6*k,.7*k);noise(2400,.5,.4*k,.3,{at:.02,to:500})},
staff(){for(let i=0;i<4;i++)noise(rnd(4800,2400),2,.5,.05,{at:i*.035+rnd(.02)});tone(1500,130,.22,.22,'sawtooth');noise(700,.6,.5,.4,{at:.05,to:160})},
bow(){tone(1250,2600,.16,.16);noise(3600,1.5,.4,.12,{to:1400});tone(190,90,.4,.08,'triangle')},
blade(){noise(rnd(2600,1900),1.4,.65,.17,{a:.03,to:5200});tone(rnd(2300,1900),3000,.05,.2)},
eye(){tone(2600,420,.3,.16,'sawtooth');noise(5200,1.2,.6,.07,{type:'highpass'});tone(880,1760,.12,.3,'triangle',.03)},
xbow(){noise(3000,1.4,.5,.07);tone(420,160,.45,.08,'triangle');[1568,1976,2349].forEach((f,i)=>tone(f,f*.98,.07,.22,'sine',i*.03))},
qin(){const L=[523,587,659,784,880,1047],k=Math.random()*3|0;for(let i=0;i<4;i++)tone(L[k+i>5?5:k+i],L[k+i>5?5:k+i]*.995,.2,.55,'triangle',i*.045);noise(1800,3,.12,.1)},
book(){[1319,1760,2093].forEach((f,i)=>tone(f,f,.1,.5,'sine',i*.05));noise(2600,.8,.3,.16,{a:.04,to:900})},
fan(){noise(700,.6,1.1,.45,{a:.08,to:2600});noise(240,.8,.7,.5,{a:.05,to:90});tone(700,1500,.14,.35,'sawtooth',.05)},up(){[523,659,784,1047,1319,1568].forEach((f,i)=>{tone(f,f,.22,.7,'triangle',i*.08);tone(f*2,f*2,.06,.5,'sine',i*.08+.04)})},
slash(){noise(3400,2.5,.7,.09);tone(1900,700,.18,.12,'square');noise(500,1,.6,.12)},
hit(c){noise(c?3600:1500,2,c?.55:.3,.06);if(c)tone(2100,3100,.13,.09,'triangle')},
stone(){noise(330,1.2,1,.25,{to:120});noise(1500,1,.35,.15,{at:.03})},
shield(){tone(720,1500,.16,.24,'sine');noise(5200,5,.24,.18)},shbreak(){for(let i=0;i<6;i++)tone(rnd(3400,1500),rnd(900,400),.12,rnd(.5,.2),'triangle',i*.03);noise(4500,.8,.7,.4,{to:1300})},
hurt(){noise(420,.8,1,.22,{to:110});tone(170,60,.6,.25,'sawtooth')},warp(){tone(1700,260,.16,.3);noise(3200,2,.3,.3,{to:700})},step(k){k==='sea'?noise(300,.7,.13,.24,{to:150}):k==='sand'||k==='moon'?noise(1500,.5,.15,.12,{to:700}):k==='snow'?noise(2600,.6,.2,.13,{to:1500}):k==='lake'||k==='ship'?(noise(260,1.4,.3,.07),tone(130,80,.1,.06)):['forest','meadow','bamboo'].includes(k)?noise(1100,.5,.13,.11,{to:500}):noise(780,.9,.2,.07)},
clack(){noise(2900,4,.55,.03);noise(1400,3,.5,.05,{at:.06});tone(480,260,.13,.05,'square',.06)},bad(){tone(230,105,.35,.32,'triangle')},ui(){tone(880,1200,.09,.06)},
get(){[523,659,784,1047].forEach((f,i)=>tone(f,f,.2,.28,'triangle',i*.07))},win(){[392,523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.24,.6,'triangle',i*.11))},ult(){tone(70,560,.7,.9,'sawtooth');noise(300,.6,.8,1,{a:.5,to:4200})},portal(){tone(240,1400,.3,1.1);noise(700,.5,.5,1.2,{a:.4,to:4600})},
roar(k=1){noise(210,1.6,1.5*k,.9,{a:.12,to:90});tone(84/k,40,1*k,.9,'sawtooth')},freeze(){tone(2600,900,.14,.6);noise(6200,2,.4,.7,{to:2200})}}
// 环境声：风、水、雨、岩浆打底，再随机来几声鸟叫、虫鸣、滴水、烟花
const BASE={sand:[620,.17,330,.9,1],sea:[260,.32,90],lava:[150,.36,50],forest:[900,.06,400,.6,1],meadow:[700,.08,350,.7,1],snow:[480,.15,260,1,1],cave:[120,.2,30],ruins:[560,.1,280,.8,1],moon:[90,.13,20],city:[210,.16,60],town:[500,.05,200,.7,1],library:[160,.05,30],cloud:[640,.15,330,.8,1],lake:[340,.13,120],bamboo:[1300,.08,600,.7,1],ship:[300,.4,170],wall:[600,.17,330,.9,1]}
const chirp=()=>{const f=rnd(4200,2600),n=2+Math.random()*3|0;for(let i=0;i<n;i++)tone(f*rnd(1.1,.92),f*rnd(1.35,.8),.022,rnd(.1,.05),'sine',i*rnd(.17,.1))},cricket=()=>{for(let i=0;i<5;i++)tone(4300,4350,.012,.035,'sine',i*.06)},drip=()=>tone(rnd(1500,900),rnd(2600,1900),.05,.09),pop=()=>{noise(700,.5,.25,.5,{type:'lowpass',to:90});for(let i=0;i<5;i++)noise(4200,2,.03,.05,{at:.25+rnd(.5)})},thunder=()=>noise(150,.5,.7,2.6,{type:'lowpass',a:.1,to:45}),gull=()=>tone(1500,950,.03,.35,'triangle'),wave=()=>noise(500,.5,.3,1.6,{type:'lowpass',a:.7,to:180}),hum=()=>noise(300,.7,.12,1.5,{a:.6,to:160})
export function ambience(k,m){last=k?[k,m]:null;if(!ac)return;if(amb){const a=amb;clearInterval(a.h);a.g.gain.linearRampToValueAtTime(0,ac.currentTime+1.2);setTimeout(()=>a.n.forEach(n=>n.stop()),1500);amb=null}if(!k)return;const B=[...(BASE[k]||BASE.forest)],rainy=m==='storm';if(rainy)B[0]=1500,B[1]=.3,B[2]=300,B[4]=1;const g=ac.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(B[1],ac.currentTime+2);g.connect(out);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),l=ac.createOscillator(),lg=ac.createGain();s.buffer=nb;s.loop=true;f.type=B[4]?'bandpass':'lowpass';f.frequency.value=B[0];f.Q.value=rainy?.3:B[3]||.6;l.frequency.value=.11;lg.gain.value=B[2];l.connect(lg).connect(f.frequency);s.connect(f).connect(g);s.start();l.start()
 const nt=m==='night'||m==='dusk',E=[];if(['forest','meadow','bamboo','lake','town','ruins','wall'].includes(k)&&!rainy)E.push(nt?cricket:chirp,nt?cricket:chirp);if(k==='cave')E.push(drip);if(k==='ship'){E.push(wave,wave);if(!rainy)E.push(gull)}if(rainy)E.push(thunder);if(k==='city')E.push(hum);if(k==='town'&&m==='night')E.push(pop,pop);if(k==='sea')E.push(()=>tone(rnd(190,120),rnd(330,90),.06,rnd(2.4,1.2)));const h=E.length?setInterval(()=>{if(Math.random()<.34&&!document.hidden)E[Math.random()*E.length|0]()},900):0;amb={g,n:[s,l],h}}

