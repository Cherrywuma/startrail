// Review station. Keep recognition transcripts and optional recordings in memory only.
const clean=(s,en)=>s.normalize('NFKC').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9\u3400-\u9fff]+/g,en?' ':'').trim()
const aliases={
 '热心助人':['热心帮助别人','乐于助人','喜欢帮助别人','愿意帮助别人'],
 '舍己为人':['舍已为人','牺牲自己','舍己救人','为了救乡亲们变成石头','为了救乡亲们自己变成了石头'],
 '顾全大局':['以大局为重'],'不畏强权':['不怕强权'],'知错就改':['知错能改'],
 '思念故乡':['想念家乡','思念家乡'],'怀念童年':['怀念小时候']
}
export function matches(task,raw){
 const t=clean(raw,task.en)
 if(!t||task.en&&!/[a-z]/.test(t))return false
 if(!task.parts)return t===clean(task.answer,task.en)
 let pos=0,rest=t
 for(const group of task.parts){
  const options=group.flatMap(k=>[k,...(aliases[k]||[])]).map(k=>clean(k,false)).filter(Boolean).sort((a,b)=>b.length-a.length)
  const hit=options.find(k=>rest.indexOf(k,pos)>=0)
  if(!hit)return false
  let i=rest.indexOf(hit,pos)
  if(task.ordered)pos=i+hit.length
  rest=rest.slice(0,i)+'#'.repeat(hit.length)+rest.slice(i+hit.length)
 }
 return !/不|没|并非|毫无|错误|相反|无关|才怪|谈不上/.test(rest)
}
export function oralTask(items,sub,n){
 const en=sub==='en'
 const focus=items.filter(e=>e.mode==='focus'&&e.item.parts?.length&&e.item.parts.length<=3&&e.item.parts.every(a=>a[0].length<=12))
 if(!en&&focus.length){
  const x=focus[n%focus.length].item
  return {...x,prompt:'《'+x.title+'》'+x.q}
 }
 const rows=items.filter(e=>e.mode==='recall').map(e=>e.get(0)).filter(x=>en?x.zh&&/^[a-zA-Z ’'.!?-]+$/.test(x.t):x.k==='t'&&x.spoken)
 if(!rows.length)throw Error('本单元缺少口述材料')
 const x=rows[n%rows.length]
 return {en,answer:x.t,prompt:en?'用英语说出「'+x.zh+'」'+(x.t.split(' ').length>1?'（课本短语或句子）':'（课本单词）'):('请补出教材中对应的下句或出处「'+x.spoken+'」')}
}
export function batch(items,sub,seed){
 const valid=x=>x?.ch?.w==='pick'&&x.ch.L.filter(o=>o.ok).length===1&&!x.c?.length&&!x.tts&&(!x.rd||x.ps)
 const pool=items.filter(e=>e.mode==='bank').map(e=>{
  const x=e.get(seed%6)
  return valid(x)?x:e.get(0)
 }).filter(valid)
 const count=sub==='math'?5:4
 if(pool.length<count)throw Error('可用单选题不足')
 return Array.from({length:count},(_,k)=>pool[(seed*count+k)%pool.length])
}
export function listenOnce(lang,signal){
 return new Promise(resolve=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!SR||signal.aborted)return resolve('')
  let sr,timer,done=false
  const finish=(s='')=>{
   if(done)return
   done=true;clearTimeout(timer);signal.removeEventListener('abort',cancel)
   try{sr?.abort()}catch{}
   resolve(s)
  }
  const cancel=()=>finish()
  try{
   sr=new SR();sr.lang=lang;sr.interimResults=false;sr.continuous=false
   sr.onresult=e=>{const r=e.results[e.resultIndex||0];if(r?.isFinal)finish(r[0]?.transcript?.trim()||'')}
   sr.onend=sr.onerror=cancel;signal.addEventListener('abort',cancel)
   timer=setTimeout(cancel,15000);sr.start()
  }catch{cancel()}
 })
}
// Parent review requires a local replay of a new attempt. No recording is persisted.
async function sample(signal){
 let stream
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true})
  if(signal.aborted)return
  const r=new MediaRecorder(stream),chunks=[]
  return await new Promise(resolve=>{
   let timer
   const stop=()=>{clearTimeout(timer);if(r.state==='recording')r.stop()}
   r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   r.onerror=()=>resolve(null)
   r.onstop=()=>{signal.removeEventListener('abort',stop);clearTimeout(timer);resolve(chunks.length?new Blob(chunks,{type:r.mimeType}):null)}
   r.start();signal.addEventListener('abort',stop);timer=setTimeout(stop,8000)
  })
 }catch{return null}finally{stream?.getTracks().forEach(t=>t.stop())}
}
export function voicePanel(box,task,resting){
 return new Promise(resolve=>{
  const controller=new AbortController(),signal=controller.signal
  let step=0,split=false,misses=0,url='',audio,busy=false,heard=false,utterance
  box.innerHTML='<div class="tt"><b>补给站 · 口述</b><span>5 / 5</span></div><div class="card q tx"><p></p></div><p class="nt" aria-live="polite"></p><button class="gold">按下后说话</button><button class="dim" hidden>听示范</button><button class="dim" hidden>请家长复核 · 另录 8 秒</button><div></div><button class="dim">暂回现场 · 不领取</button>'
  const [mic,demo,parent,leave]=box.querySelectorAll('button'),msg=box.querySelector('.nt'),review=parent.nextElementSibling
  box.querySelector('p').textContent=task.prompt
  msg.textContent='请亲口回答。识别可能使用设备的在线语音服务。'
  const lang=task.en?'en-US':'zh-CN'
  function clear(){audio?.pause();if(url)URL.revokeObjectURL(url);url='';review.replaceChildren()}
  function exit(ok){if(signal.aborted)return;clearInterval(watch);controller.abort();clear();if(utterance)window.speechSynthesis?.cancel();resolve(ok)}
  const watch=setInterval(()=>{if(resting()||document.hidden)exit(false)},400)
  leave.onclick=()=>exit(false)
  function lock(b){busy=b;mic.disabled=demo.disabled=parent.disabled=b}
  mic.onclick=async()=>{
   if(busy||resting())return
   clear();lock(true);msg.textContent='正在听，请说完整。'
   const value=await listenOnce(lang,signal)
   if(signal.aborted||resting())return exit(false)
   lock(false)
   if(matches(task,value)){msg.textContent='听到了「'+value+'」 · 已通过';lock(true);return setTimeout(()=>exit(!resting()),650)}
   if(value&&split&&matches({parts:[task.parts[step]]},value)){
    step++
    if(step===task.parts.length){lock(true);msg.textContent='各个要点都说到了！';return setTimeout(()=>exit(!resting()),650)}
    msg.textContent='这一点说对了！请说第 '+(step+1)+' 个要点。'
    mic.textContent='说下一点';return
   }
   misses++;heard ||= !!clean(value,task.en)
   msg.textContent=value?'听到了「'+value+'」。请补全关键内容，再说一次。参考答案：'+task.answer:'未听清，不计错。请检查麦克风权限或换支持语音识别的浏览器。'
   if(value&&misses>=2&&task.parts?.length>1){
    split=true
    msg.textContent+=' 可以分开说，现在说第 '+(step+1)+' 个要点。'
   }
   mic.textContent='重新回答'
   demo.hidden=!value||!window.speechSynthesis
   parent.hidden=misses<3||!heard||!window.MediaRecorder
  }
  demo.onclick=()=>{
   if(busy)return
   utterance=new SpeechSynthesisUtterance(task.answer);utterance.lang=lang;utterance.rate=.8
   lock(true);utterance.onend=utterance.onerror=()=>lock(false);try{window.speechSynthesis.speak(utterance)}catch{lock(false)}
  }
  parent.onclick=async()=>{
   if(busy||!heard||resting())return
   clear();lock(true);msg.textContent='请再回答一次。录音仅供家长本次回听，离开即清除。'
   const blob=await sample(signal)
   if(signal.aborted||resting())return exit(false)
   lock(false)
   let audible=false
   if(blob){
    let ctx
    try{
     ctx=new AudioContext()
     const data=(await ctx.decodeAudioData(await blob.arrayBuffer())).getChannelData(0)
     let active=0
     for(const v of data)if(Math.abs(v)>.012)active++
     audible=active>500
    }catch{}finally{ctx?.close()}
   }
   if(signal.aborted||resting())return exit(false)
   if(!audible){msg.textContent='录音失败，请重试。';return}
   msg.textContent='请交给家长，完整听完后核对。参考答案：'+task.answer
   audio=document.createElement('audio');url=URL.createObjectURL(blob);audio.src=url
   const play=document.createElement('button');play.className='gold';play.textContent='播放本次录音'
   play.onclick=()=>audio.play().catch(()=>{msg.textContent='无法回放，请重录。'})
   audio.onended=()=>{
    if(signal.aborted||!review.contains(play))return
    play.textContent='家长确认已亲口答对（长按 2 秒）'
    play.onclick=null
    let start
    play.onpointerdown=()=>{start=Date.now()}
    play.onpointercancel=play.onpointerleave=()=>{start=null}
    play.onpointerup=()=>{if(start&&Date.now()-start>=2000&&!resting()&&review.contains(play))exit(true);start=null}
   }
   review.append(play)
  }
 })
}
