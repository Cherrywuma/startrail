import {sayClip,stopSay,unlock,quietForVoice} from './snd.js'

let seq=0, cancelSpeech
export function hush(){
  seq++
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
export async function say(x,rate=1,systemFirst=false){
  hush()
  const id=seq
  try{unlock()}catch{}
  quietForVoice(true)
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
    if(id===seq)quietForVoice(false)
  }
}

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
