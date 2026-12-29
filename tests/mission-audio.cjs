const {test}=require('node:test'),assert=require('node:assert/strict');
global.addEventListener=()=>{};
const interval=global.setInterval;global.setInterval=()=>{};
const {announce,stopAnnouncement,resetAnnouncements,say,hush}=require('../world/listen.js');
global.setInterval=interval;
let calls=[],current;
global.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
global.speechSynthesis={getVoices:()=>[],speak(u){current=u;calls.push(u);u.onstart()},cancel(){}};
test('任务口令快速读出，同一文字不刷屏，可重听，新的任务替换旧任务',async()=>{
 resetAnnouncements();calls=[];
 const first=announce('守护星灯 · 阻挡怪物');
 assert.equal(current.text,'守护星灯 ， 阻挡怪物');assert.equal(current.lang,'zh-CN');assert.ok(current.rate>1.3);
 assert.equal(await announce('守护星灯 · 阻挡怪物'),false);assert.equal(calls.length,1);
 const old=current,newCue=announce('寻找新的路');assert.equal(await first,false);old.onend();
 current.onend();assert.equal(await newCue,true);
 const replay=announce('寻找新的路',{force:true});assert.equal(calls.length,3);
 stopAnnouncement();assert.equal(await replay,false);
});
test('读题有绝对优先权：口令不能中断听写，进入听力取消旧口令',async()=>{
 resetAnnouncements();const cue=announce('去前面探索');const old=current;
 const lesson=say({tts:'Good morning!',ttsLang:'en-US'});assert.equal(await cue,false);
 assert.equal(current.lang,'en-US');assert.equal(await announce('别打断听写'),false);
 stopAnnouncement();assert.equal(current.text,'Good morning!');old.onend();
 current.onend();assert.equal(await lesson,true);
 const newCue=announce('继续前进');hush();assert.equal(await newCue,false);
});
