// Browser integration verifies actual cue triggers, speed, replay and toggle.
// Device speech is stubbed to observe the requests; true phone audio remains a manual check.
const {chromium}=require('playwright'),a=require('node:assert/strict')
;(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.voiceCalls=[];let t;
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],speak(u){window.voiceCalls.push({text:u.text,rate:u.rate,lang:u.lang});u.onstart?.();t=setTimeout(()=>u.onend?.(),100)},cancel(){clearTimeout(t)}},configurable:true});
  localStorage.setItem('world.v1',JSON.stringify({seen:{pro:1},music:1,voiceGuide:true,mic:false,gfx:0}));
 })
 await p.goto((process.env.BASE_URL||'http://127.0.0.1:8882')+'/world/?g=5a&v=campaign1#campaign/m3');
 await p.locator('#cmdStart').click();await p.waitForFunction(()=>__w.mode==='play'&&window.voiceCalls.length>0,null,{timeout:60000});
 let first=await p.evaluate(()=>window.voiceCalls.at(-1));a.equal(first.lang,'zh-CN');a.ok(first.rate>=1.3);a.ok(first.text.length>3);console.log('first cue:',first);
 let n=await p.evaluate(()=>window.voiceCalls.length);await p.locator('#cmdSound').click();await p.waitForFunction(n=>voiceCalls.length>n,n,{timeout:8000});
 await p.locator('#ps').click();await p.locator('#voiceToggle').click();a.match(await p.locator('#voiceToggle').textContent(),/关/);await p.locator('#go').click();n=await p.evaluate(()=>voiceCalls.length);await p.locator('#cmdSound').click();await p.waitForTimeout(650);a.equal(await p.evaluate(()=>voiceCalls.length),n);
 await p.locator('#ps').click();await p.locator('#voiceToggle').click();a.match(await p.locator('#voiceToggle').textContent(),/开/);await p.locator('#go').click();await p.locator('#cmdSound').click();await p.waitForFunction(n=>voiceCalls.length>n,n,{timeout:8000});
 a.deepEqual(errs,[]);console.log('Fast cue, repeat, independent off/on toggle verified in browser (speech stub, not phone sound).')
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
