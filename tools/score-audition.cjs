// Renders the real game's procedural arrangement offline, not an imitation.
// Usage: CHROME_EXECUTABLE=/usr/bin/chromium node tools/score-audition.cjs [base url] [out.wav]
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||undefined,headless:true,args:['--no-sandbox']});
try{
 const p=await b.newPage();
 await p.goto((process.argv[2]||'http://127.0.0.1:8879')+'/world/t/pebble.webp');
 const result=await p.evaluate(async()=>{
   const sampleRate=22050, seconds=54, duration=sampleRate*seconds, offline=new OfflineAudioContext(1,duration,sampleRate);
   let virtual=0;
   // Proxy exposes a scheduler clock while retaining all real WebAudio graph methods.
   const wrapped=new Proxy(offline,{get(t,k){if(k==='currentTime')return virtual;if(k==='state')return 'running';const v=Reflect.get(t,k,t);return typeof v==='function'?v.bind(t):v}});
   window.AudioContext=function(){return wrapped};
   const {S}=await import('/world/snd.js?audition=1');S.unlock();
   for(virtual=.01;virtual<seconds-1;virtual+=.05){
     const mode=virtual<18?'explore':virtual<36?'duel':'boss';S.score(mode,.8);
   }
   const buffer=await offline.startRendering(),samples=buffer.getChannelData(0);
   const view=new DataView(new ArrayBuffer(44+samples.length*2));let at=0;
   const str=s=>{for(let i=0;i<s.length;i++)view.setUint8(at++,s.charCodeAt(i))};
   const u16=n=>{view.setUint16(at,n,true);at+=2},u32=n=>{view.setUint32(at,n,true);at+=4};
   str('RIFF');u32(36+samples.length*2);str('WAVEfmt ');u32(16);u16(1);u16(1);u32(sampleRate);u32(sampleRate*2);u16(2);u16(16);str('data');u32(samples.length*2);
   const measures=[];for(let i=0;i<3;i++){const start=(i*18+1)*sampleRate,end=((i+1)*18-1)*sampleRate;let sum=0,peak=0;for(let j=start;j<end;j++){sum+=samples[j]**2;peak=Math.max(peak,Math.abs(samples[j]))}measures.push({rms:Math.sqrt(sum/(end-start)),peak})}
   for(const sample of samples){view.setInt16(at,Math.max(-32768,Math.min(32767,Math.floor(sample*32767))),true);at+=2}
   const bytes=new Uint8Array(view.buffer);let s='';for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
   return {measures,wav:btoa(s)};
 });
 for(const m of result.measures){assert.ok(m.rms>.006);assert.ok(m.peak<.8)}
 fs.writeFileSync(process.argv[3]||'/tmp/startrail-score-audition.wav',Buffer.from(result.wav,'base64'));console.log('Original score explore/duel/boss RMS & peak',result.measures);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
