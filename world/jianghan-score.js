import {say,hush} from './listen.js'
import {isResting} from './rest.js'
export function orchestra(level){
 const song=new Audio()
 song.preload='auto'
 let theme='',voice=true,line='',closed=false,blocked=false,reading=false,stamp=0,battle=0,paused=false
 function play(){
  if(!theme||closed||paused||!level()||document.hidden||isResting())return
  song.volume=reading?.032:.35*level()
  song.play().then(()=>blocked=false).catch(()=>blocked=true)
 }
 function cue(name){
  if(closed||name===theme)return
  theme=name;song.src='audio/jh-'+name+'.mp3?v=jh1';song.loop=name!=='dawn';play()
 }
 function pause(on){
  if(on===paused)return
  paused=on
  if(on){song.pause();stamp++;reading=false;hush()}else play()
 }
 function update(active,fighting,dt){
  if(theme==='dawn'||closed)return
  pause(!active||document.hidden||isResting()||!level())
  if(paused)return
  battle=fighting?4:Math.max(0,battle-dt)
  cue(battle?'drums':'river')
  song.volume=reading?.032:.35*level()
 }
 async function speak(text=line){
  line=text
  if(closed||!voice||isResting()||!line)return
  const id=++stamp;reading=true;song.volume=.032
  const ok=await say({tts:line,ttsLang:'zh-CN'},1.33,true).catch(()=>false)
  if(id===stamp){reading=false;song.volume=.35*level();return ok}
 }
 function quiet(){voice=!voice;if(!voice){stamp++;reading=false;hush()}return voice}
 function resume(){if(blocked&&!paused)play()}
 function visibility(){if(document.hidden||isResting())pause(true)}
 document.addEventListener('pointerdown',resume)
 document.addEventListener('visibilitychange',visibility)
 const watch=setInterval(visibility,500)
 cue('river')
 return {speak,quiet,pause,update,win(){pause(false);cue('dawn')},close(){closed=true;stamp++;hush();song.pause();song.removeAttribute('src');song.load();clearInterval(watch);document.removeEventListener('pointerdown',resume);document.removeEventListener('visibilitychange',visibility)}}
}
