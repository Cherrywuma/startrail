// 声音全部现场合成：枪声、爆炸、刀光、脚步和环境声
let ac,out,nb,amb=null;const rnd=(a=1,b=0)=>b+Math.random()*(a-b)
let last=null,dead=false,lt=-1,stall=0
// 告诉手机这是“播放”类声音：静音键开着也能听见，听写停了也不会把枪声一起关掉
const sess=()=>{try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch{}}
function make(){const old=ac;ac=new(window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=6;out=ac.createGain();out.gain.value=reading===true?.035:reading==="guidance"?.20:.8;out.connect(c).connect(ac.destination);scoreBus=ac.createGain();scoreBus.gain.value=reading===true?0:reading==="guidance"?level*.16:level;scoreBus.connect(c);nextBeat=0;nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;dead=false;stall=0;lt=-1;if(amb){clearInterval(amb.h);amb=null}if(old&&old.state!=='closed')old.close().catch(()=>{})}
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
// 原创「星野远征」动态配乐：宽阔柔和弦乐、低音脉冲和木质拨弦；随情境变奏。
let scoreBus,reading=false,level=0,nextBeat=0,beat=0
function fade(bus,value){
  if(!bus||!ac||ac.state==='closed')return
  const t=ac.currentTime
  bus.gain.cancelScheduledValues(t)
  bus.gain.setTargetAtTime(value,t,.035)
}
export function quietForVoice(active,kind="lesson"){
  reading=active?(kind==="guidance"?"guidance":true):false
  fade(out,reading===true?.035:reading==="guidance"?.20:.8)
  fade(scoreBus,reading===true?0:reading==="guidance"?level*.16:level)
}
// Original 16-bar modal orchestration. No borrowed melodies or samples.
// A slow woodland journey gathers rhythmic layers for encounters and a brighter final cadence.
const chords=[
 [50,57,60,65],[46,53,57,62],[53,60,64,69],[48,55,60,64],
 [50,57,60,65],[43,50,58,62],[46,53,60,65],[45,52,57,64],
 [53,60,65,69],[48,55,60,67],[50,57,62,65],[46,53,57,65],
 [43,50,58,65],[46,53,57,62],[48,55,64,67],[50,57,62,65]
]
const melody=[
 [null,65,null,null,69,null,67,null],[null,null,65,null,62,null,null,null],
 [69,null,null,72,null,70,null,null],[67,null,65,null,null,64,null,null],
 [null,62,null,65,null,null,69,null],[67,null,null,65,null,62,null,null],
 [null,null,65,null,67,null,69,null],[64,null,null,67,null,null,69,null],
 [72,null,null,null,69,null,65,null],[67,null,69,null,null,64,null,null],
 [null,65,67,null,69,null,72,null],[70,null,null,69,null,65,null,null],
 [null,62,null,65,null,67,null,null],[69,null,65,null,null,62,null,null],
 [64,null,67,null,69,null,null,null],[65,null,null,62,null,null,null,null]
]
function note(pitch,time,duration,volume,wave='sine',drop=0,atk=.028){
  const o=ac.createOscillator(),g=ac.createGain(),hz=440*2**((pitch-69)/12)
  o.type=wave
  o.frequency.setValueAtTime(hz,time)
  if(drop)o.frequency.exponentialRampToValueAtTime(drop,time+duration)
  g.gain.setValueAtTime(.0001,time)
  g.gain.linearRampToValueAtTime(volume,time+Math.min(atk,duration*.6))
  g.gain.exponentialRampToValueAtTime(.0001,time+duration)
  o.connect(g).connect(scoreBus)
  o.start(time);o.stop(time+duration+.025)
}
function lyre(pitch,time,duration,vol){
  note(pitch,time,duration,vol,'triangle',0,.025)
  note(pitch+12,time,duration*.38,vol*.11,'sine',0,.012)
}
function strings(chord,time,duration,volume){
  for(let k=1;k<chord.length;k++){
    const p=chord[k]
    note(p,time+k*.016,duration,volume,'sine',0,.18)
    note(p+12,time+k*.017,duration*.82,volume*.14,'triangle',0,.22)
  }
}
function score(mode,volume=1){
  if(!scoreBus)return
  const target=mode&&mode!=='pause'?Math.max(0,Math.min(1,volume))*.45:0
  if(level!==target){level=target;fade(scoreBus,reading===true?0:reading==="guidance"?level*.16:level)}
  if(!mode){beat=0;nextBeat=0;return}
  if(!target||ac.state!=='running'||reading===true)return
  const now=ac.currentTime
  if(nextBeat<now)nextBeat=now+.025
  while(nextBeat<now+.18){
    const bar=(beat>>3)%chords.length,j=beat%8,t=nextBeat
    const boss=mode==='boss',danger=mode==='duel'||boss
    const step=boss?.24:danger?.30:.38, chord=chords[bar],root=chord[0]
    if(!j){
      note(root-12,t,step*7.7,.19,'sine',0,.12)
      strings(chord,t,step*7.7,danger?.091:.112)
    }
    if(j===0||j===3||j===6)lyre(chord[1+(j===6?2:j===3?1:0)],t,step*2.7,.075)
    const p=melody[bar][j]
    if(p!=null)lyre(p,t,step*2.45,danger?.145:.134)
    if(!danger&&j===4)note(root,t,step*3,.09,'sine',0,.10)
    if(danger){
      // Soft cinematic percussion; avoid the old bright rapidly repeating beeps.
      if(j===0||j===4||(boss&&(j===2||j===6)))note(36,t,.22,boss?.32:.22,'sine',28,.008)
      if(j===2||j===6)note(45,t,.13,.115,'triangle',35,.012)
      if(j%2===0||boss)note(root-12+(j===6?7:0),t,step*.87,boss?.16:.11,'triangle',0,.035)
      if(boss&&j%2===1)lyre(chord[2]+12,t,step*.85,.068)
    }
    beat=(beat+1)%(chords.length*8)
    nextBeat+=step
  }
}
const PENTA=[523,587,659,784,880,1047,1175,1319,1568]
export const S={
score,unlock,health,
gun(){const k=rnd(1.06,.94);noise(2400*k,.75,.68,.05,{type:'highpass'});noise(880*k,.85,.95,.085,{to:280});tone(220*k,58,.82,.085,'triangle');noise(420,1,.18,.2,{at:.025,to:170})},
shot(){noise(1400,.42,1.4,.17,{type:'lowpass',to:220});tone(135,34,1.35,.25,'triangle');noise(3100,.65,.46,.075,{type:'highpass'});noise(480,.7,.38,.45,{at:.045,to:130});noise(2600,3,.26,.045,{at:.32});noise(1700,3,.3,.055,{at:.45})},
rocket(){noise(520,.6,.85,.65,{to:1750});tone(92,245,.38,.48,'sawtooth')},
boom(k=1){noise(860,.42,1.55*k,.85*k,{type:'lowpass',to:65});tone(98,24,1.55*k,.68*k);noise(2300,.55,.36*k,.28,{at:.02,to:460})},
staff(){for(let i=0;i<4;i++)noise(rnd(4800,2400),2,.46,.05,{at:i*.035+rnd(.02)});tone(1500,130,.22,.22,'sawtooth');noise(700,.6,.45,.38,{at:.05,to:160})},
bow(){tone(1280,2650,.15,.15);noise(3600,1.5,.38,.12,{to:1400});tone(195,92,.38,.08,'triangle')},
blade(){noise(rnd(2600,1900),1.4,.62,.16,{a:.025,to:5200});tone(rnd(2300,1900),3000,.06,.19,'triangle')},
sword(c=1){
  if(c>=3){
    noise(1200,.8,.85,.34,{a:.03,to:4800});noise(420,.9,.75,.38,{a:.04,to:160})
    ;[587,880,1175].forEach((f,i)=>tone(f,f*1.12,.14,.32,'triangle',i*.035))
  }else if(c===2){
    noise(2400,1.3,.72,.18,{a:.02,to:5800});tone(1950,3600,.11,.18,'triangle');tone(680,1120,.14,.14,'sine')
  }else{
    noise(1900,1.2,.68,.17,{a:.02,to:4600});tone(1580,2750,.10,.16,'triangle');tone(460,240,.16,.12,'triangle')
  }
},
slam(){noise(2400,.9,.55,.16,{to:320});noise(760,.45,1.55,.68,{type:'lowpass',to:55,at:.04});tone(130,28,1.5,.55,'sine',.04);[523,784,1047].forEach((f,i)=>tone(f,f*.96,.12,.36,'triangle',.06+i*.025))},
jump(){tone(310,740,.14,.15,'sine');noise(1400,1.4,.22,.12,{a:.015,to:3200})},
doubleJump(){tone(480,1180,.15,.16,'sine');tone(720,1480,.10,.18,'triangle',.03);noise(2200,1.5,.24,.14,{a:.01,to:4600})},
slide(){noise(960,.8,.56,.34,{a:.02,to:280});noise(2200,1.6,.28,.24,{at:.04,to:900});tone(340,120,.16,.24,'triangle')},
chargeWave(){noise(1400,.9,.92,.44,{a:.03,to:5600});tone(220,760,.24,.28,'sawtooth');[659,988,1319,1760].forEach((f,i)=>tone(f,f*1.06,.14,.36,'triangle',i*.03))},
perfectDodge(){tone(120,48,.52,.18,'sine');[1047,1319,1568,2093].forEach((f,i)=>tone(f,f*1.02,.15,.30,'triangle',.02+i*.035))},
land(){tone(140,56,.26,.10,'triangle');noise(520,.9,.24,.09,{type:'lowpass',to:180})},
crouch(dn=true){tone(dn?360:240,dn?190:420,.10,.09,'triangle');noise(dn?900:1300,1.2,.20,.09,{to:dn?420:1900})},
roll(){noise(820,.9,.48,.22,{a:.02,to:240});noise(1700,1.4,.32,.18,{at:.06,to:620});tone(240,110,.20,.18,'triangle')},
crate(){noise(1200,.8,.68,.16,{to:320});tone(220,90,.36,.12,'triangle');[880,1175,1568].forEach((f,i)=>tone(f,f,.12,.22,'triangle',.04+i*.045))},
combo(n=1){const f=PENTA[Math.min(PENTA.length-1,Math.max(0,(n|0)-1))];tone(f,f*1.01,.11,.18,'triangle');tone(f*2,f*2,.035,.12,'sine',.02)},
warn(){tone(988,988,.14,.11,'triangle');tone(1319,1319,.16,.14,'triangle',.11)},
dodgeOk(){[784,1047,1568].forEach((f,i)=>tone(f,f*1.01,.15,.26,'triangle',i*.045))},
eye(){tone(2600,420,.28,.16,'sawtooth');noise(5200,1.2,.56,.07,{type:'highpass'});tone(880,1760,.12,.28,'triangle',.03)},
xbow(){noise(3000,1.4,.48,.07);tone(420,160,.42,.08,'triangle');[1568,1976,2349].forEach((f,i)=>tone(f,f*.98,.07,.22,'sine',i*.03))},
qin(){const L=[523,587,659,784,880,1047],k=Math.random()*3|0;for(let i=0;i<4;i++)tone(L[k+i>5?5:k+i],L[k+i>5?5:k+i]*.995,.2,.55,'triangle',i*.045);noise(1800,3,.12,.1)},
book(){[1319,1760,2093].forEach((f,i)=>tone(f,f,.1,.5,'sine',i*.05));noise(2600,.8,.28,.16,{a:.04,to:900})},
fan(){noise(700,.6,1.05,.44,{a:.08,to:2600});noise(240,.8,.65,.48,{a:.05,to:90});tone(700,1500,.14,.35,'sawtooth',.05)},up(){[523,659,784,1047,1319,1568].forEach((f,i)=>{tone(f,f,.22,.7,'triangle',i*.08);tone(f*2,f*2,.06,.5,'sine',i*.08+.04)})},
slash(){noise(3400,2.5,.68,.09);tone(1900,720,.18,.12,'triangle');noise(520,1,.58,.12)},
hit(c){noise(c?3600:1500,2,c?.55:.3,.06);if(c){tone(2100,3100,.14,.10,'triangle');tone(1047,1568,.08,.12,'sine',.02)}},
stone(){noise(330,1.2,1,.25,{to:120});noise(1500,1,.35,.15,{at:.03})},
shield(){tone(720,1500,.16,.24,'sine');noise(5200,5,.24,.18)},shbreak(){for(let i=0;i<6;i++)tone(rnd(3400,1500),rnd(900,400),.13,rnd(.5,.2),'triangle',i*.03);noise(4500,.8,.68,.4,{to:1300});tone(1047,1568,.16,.38,'sine',.05)},
hurt(){noise(420,.8,.95,.22,{to:110});tone(170,60,.55,.25,'sawtooth')},warp(){tone(1700,260,.16,.3);noise(3200,2,.3,.3,{to:700})},step(k){k==='sea'?noise(300,.7,.13,.24,{to:150}):k==='sand'||k==='moon'?noise(1500,.5,.15,.12,{to:700}):k==='snow'?noise(2600,.6,.2,.13,{to:1500}):k==='lake'||k==='ship'?(noise(260,1.4,.3,.07),tone(130,80,.1,.06)):['forest','meadow','bamboo'].includes(k)?noise(1100,.5,.13,.11,{to:500}):noise(780,.9,.2,.07)},
clack(){noise(2900,4,.5,.03);noise(1400,3,.46,.05,{at:.06});tone(480,260,.12,.05,'triangle',.06)},bad(){tone(230,105,.32,.32,'triangle')},ui(){tone(880,1220,.085,.055,'triangle')},
get(){[523,659,784,1047].forEach((f,i)=>{tone(f,f,.19,.30,'triangle',i*.065);tone(f*2,f*2,.04,.22,'sine',i*.065+.02)})},
win(){[392,523,659,784,1047,1319,1568].forEach((f,i)=>{tone(f,f,.22,.65,'triangle',i*.095);if(i%2===0)tone(f*.5,f*.5,.12,.55,'sine',i*.095)})},
ult(){tone(72,580,.68,.9,'sawtooth');noise(320,.6,.78,1,{a:.45,to:4200});[523,784,1047].forEach((f,i)=>tone(f,f*1.04,.14,.55,'triangle',.2+i*.08))},
portal(){tone(240,1400,.28,1.1);noise(700,.5,.48,1.2,{a:.4,to:4600})},
roar(k=1){noise(210,1.6,1.45*k,.9,{a:.12,to:90});tone(84/k,40,.95*k,.9,'sawtooth')},freeze(){tone(2600,900,.14,.6);noise(6200,2,.38,.7,{to:2200})}}
// 环境声：风、水、雨、岩浆打底，再随机来几声鸟叫、虫鸣、滴水、烟花
const BASE={sand:[620,.17,330,.9,1],sea:[260,.32,90],lava:[150,.36,50],forest:[900,.06,400,.6,1],meadow:[700,.08,350,.7,1],snow:[480,.15,260,1,1],cave:[120,.2,30],ruins:[560,.1,280,.8,1],moon:[90,.13,20],city:[210,.16,60],town:[500,.05,200,.7,1],library:[160,.05,30],cloud:[640,.15,330,.8,1],lake:[340,.13,120],bamboo:[1300,.08,600,.7,1],ship:[300,.4,170],wall:[600,.17,330,.9,1]}
const chirp=()=>{const f=rnd(4200,2600),n=2+Math.random()*3|0;for(let i=0;i<n;i++)tone(f*rnd(1.1,.92),f*rnd(1.35,.8),.022,rnd(.1,.05),'sine',i*rnd(.17,.1))},cricket=()=>{for(let i=0;i<5;i++)tone(4300,4350,.012,.035,'sine',i*.06)},drip=()=>tone(rnd(1500,900),rnd(2600,1900),.05,.09),pop=()=>{noise(700,.5,.25,.5,{type:'lowpass',to:90});for(let i=0;i<5;i++)noise(4200,2,.03,.05,{at:.25+rnd(.5)})},thunder=()=>noise(150,.5,.7,2.6,{type:'lowpass',a:.1,to:45}),gull=()=>tone(1500,950,.03,.35,'triangle'),wave=()=>noise(500,.5,.3,1.6,{type:'lowpass',a:.7,to:180}),hum=()=>noise(300,.7,.12,1.5,{a:.6,to:160})
export function ambience(k,m){last=k?[k,m]:null;if(!ac)return;if(amb){const a=amb;clearInterval(a.h);a.g.gain.linearRampToValueAtTime(0,ac.currentTime+1.2);setTimeout(()=>a.n.forEach(n=>n.stop()),1500);amb=null}if(!k)return;const B=[...(BASE[k]||BASE.forest)],rainy=m==='storm';if(rainy)B[0]=1500,B[1]=.3,B[2]=300,B[4]=1;const g=ac.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(B[1]*.54,ac.currentTime+2);g.connect(out);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),l=ac.createOscillator(),lg=ac.createGain();s.buffer=nb;s.loop=true;f.type=B[4]?'bandpass':'lowpass';f.frequency.value=B[0];f.Q.value=rainy?.3:B[3]||.6;l.frequency.value=.11;lg.gain.value=B[2];l.connect(lg).connect(f.frequency);s.connect(f).connect(g);s.start();l.start()
 const nt=m==='night'||m==='dusk',E=[];if(['forest','meadow','bamboo','lake','town','ruins','wall'].includes(k)&&!rainy)E.push(nt?cricket:chirp,nt?cricket:chirp);if(k==='cave')E.push(drip);if(k==='ship'){E.push(wave,wave);if(!rainy)E.push(gull)}if(rainy)E.push(thunder);if(k==='city')E.push(hum);if(k==='town'&&m==='night')E.push(pop,pop);if(k==='sea')E.push(()=>tone(rnd(190,120),rnd(330,90),.06,rnd(2.4,1.2)));const h=E.length?setInterval(()=>{if(Math.random()<.34&&!document.hidden)E[Math.random()*E.length|0]()},900):0;amb={g,n:[s,l],h}}

