import {sayClip,stopSay,unlock,quietForVoice} from './snd.js'

let seq=0, cancelSpeech, voiceKind=null, lastCueText="", lastCueAt=0
export function hush(){
  seq++
  voiceKind=null
  stopSay()
  cancelSpeech?.()
  quietForVoice(false)
}
export const canHear=x=>Boolean(x.tts||x.c?.some(Boolean))
function speak(text,lang,rate){
  return new Promise(resolve=>{
    const synth=globalThis.speechSynthesis
    if(!synth||!text)return resolve(false)
    let timer,done=false
    const finish=ok=>{
      if(done)return
      done=true;clearTimeout(timer);cancelSpeech=null
      if(!ok)try{synth.cancel()}catch{}
      resolve(ok)
    }
    try{
      const u=new SpeechSynthesisUtterance(text)
      u.lang=lang;u.rate=.85*rate
      const voices=synth.getVoices?.()||[]
      const match=voices.filter(v=>v.lang.replace('_','-').toLowerCase()===lang.toLowerCase())
      const voice=match.find(v=>v.localService)||match[0]
      if(voice)u.voice=voice
      cancelSpeech=()=>finish(false)
      u.onend=()=>finish(true);u.onerror=()=>finish(false)
      timer=setTimeout(()=>finish(false),6000)
      u.onstart=()=>{clearTimeout(timer);timer=setTimeout(()=>finish(false),15000+text.length*700)}
      if(synth.paused)synth.resume()
      synth.speak(u)
    }catch{finish(false)}
  })
}
export async function say(x,rate=1,systemFirst=false,kind="lesson"){
  hush()
  voiceKind=kind
  const id=seq
  try{unlock()}catch{}
  quietForVoice(true,kind)
  try{
    const clips=(x.c||[]).filter(Boolean)
    for(const url of clips.length?clips:[null]){
      if(id!==seq)return false
      const text=url===x.zc&&url?x.zh:x.tts||x.spoken
      const lang=url===x.zc&&url?'zh-CN':x.ttsLang||'en-US'
      if(systemFirst&&text&&await speak(text,lang,rate))continue
      if(id!==seq)return false
      if(url&&await sayClip(url,rate).catch(()=>false))continue
      if(id!==seq||systemFirst||!await speak(text,lang,rate))return false
    }
    return id===seq
  }finally{
    if(id===seq){voiceKind=null;quietForVoice(false)}
  }
}

// Short, fast and non-blocking game instructions. Academic listening always wins.
// Calls from animation loops are deduplicated, and callers can manually replay.
export function announce(text,{force=false,rate=1.65,lang="zh-CN"}={}){
  text=String(text??"").replace(/<[^>]*>/g,"").replace(/[·→]/g,"，").replace(/BOSS/gi,"首领").replace(/\s+/g," ").trim()
  if(!text||voiceKind==="lesson")return Promise.resolve(false)
  const now=Date.now()
  if(!force&&text===lastCueText&&now-lastCueAt<8500)return Promise.resolve(false)
  lastCueText=text;lastCueAt=now
  return say({tts:text,ttsLang:lang==="en-US"?"en-US":"zh-CN"},Math.max(1.25,Math.min(1.9,rate)),true,"guidance")
}
export function stopAnnouncement(){if(voiceKind==="guidance")hush()}
export function resetAnnouncements(){stopAnnouncement();lastCueText="";lastCueAt=0}

// Retrying from a tap also satisfies mobile browsers that block autoplay.
export function attachListening(x,normal,slow,gate=()=>{},status=normal,failed=()=>{}){
  let attempt=0,heard=false
  async function run(rate){
    const current=++attempt
    if(!heard)gate(true)
    status.textContent='正在播放…'
    const ok=await say(x,rate,current>1)
    if(current!==attempt||!normal.isConnected||normal.disabled)return
    if(ok){heard=true;gate(false)}else if(!heard)failed()
    status.textContent=ok?(status===normal?'再听一遍':'播放完毕'):'播放失败，点此重听'
  }
  normal.onclick=()=>run(1);slow.onclick=()=>run(.72)
  if(status!==normal)status.onclick=normal.onclick
  run(1)
}
