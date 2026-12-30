// Review station. Keep recognition transcripts and optional recordings in memory only.
const clean=(s,en)=>String(s??'').normalize('NFKC').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9\u3400-\u9fff]+/g,en?' ':'').trim()
const aliases={
 '热心助人':['热心帮助别人','乐于助人','喜欢帮助别人','愿意帮助别人'],
 '舍己为人':['舍已为人','牺牲自己','舍己救人','为了救乡亲们变成石头','为了救乡亲们自己变成了石头'],
 '顾全大局':['以大局为重'],'不畏强权':['不怕强权'],'知错就改':['知错能改'],
 '思念故乡':['想念家乡','思念家乡'],'怀念童年':['怀念小时候'],
 '距离地球远':['离地球很远','离我们很远','距离很远','距离远'],'距离远':['离地球很远','离我们很远','距离很远'],
 '体积大':['体积很大','体积巨大'],'温度高':['温度很高','温度极高']
}
export function matches(task,raw){
 const t=clean(raw,task.en)
 if(!t||task.en&&!/[a-z]/.test(t))return false
 if(!task.parts){
  if(!task.en)return t===clean(task.answer,false)
  const expand=v=>clean(v,true).replace(/\b(cant|cannot)\b/g,'can not').replace(/\b(dont|doesnt|didnt|isnt|arent|wasnt|werent|havent|hasnt|shouldnt|couldnt|wouldnt|mustnt)\b/g,m=>m.slice(0,-2)+' not')
  // Only expand explicit contractions, not ordinary words such as 'its' or 'were'.
  const contraction=v=>String(v??'').normalize('NFKC').replace(/[’]/g,"'").replace(/\b(i'm|you're|we're|they're|it's|he's|she's|that's|what's)\b/gi,m=>m.replace(/'m$/i,' am').replace(/'re$/i,' are').replace(/'s$/i,' is'))
  const hobby=v=>expand(contraction(v))
   .replace(/\b(i|you|we|they) (love|enjoy) ([a-z]+ing)\b/g,'$1 like $3')
   .replace(/\b(he|she) (loves|enjoys) ([a-z]+ing)\b/g,'$1 likes $3')
  return hobby(raw)===hobby(task.answer)
 }
 // A concrete event may express both character qualities without reciting their labels.
 if(task.parts.length===2&&task.parts.some(g=>g.includes('热心助人'))&&task.parts.some(g=>g.includes('舍己为人'))&&
   !/不|没|并非|毫无|错误|相反/.test(t)&&
   /为了救(?:乡亲们?|村民们?|大家).*自己变成(?:了)?石头|愿意牺牲自己(?:来)?(?:帮助别人|救乡亲们?|救村民们?)/.test(t))return true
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
  const e=focus[n%focus.length],x=e.item
  return {...x,key:e.key,prompt:'《'+x.title+'》'+x.q}
 }
 const rows=items.filter(e=>e.mode==='recall').map(e=>({...e.get(0),key:e.key})).filter(x=>en?x.zh&&/^[a-zA-Z ’'.!?-]+$/.test(x.t):x.k==='t'&&x.spoken)
 if(!rows.length)throw Error('本单元缺少口述材料')
 const x=rows[n%rows.length]
 return {en,key:x.key,answer:x.t,prompt:en?'用英语说出「'+x.zh+'」'+(x.t.split(' ').length>1?'（课本短语或句子）':'（课本单词）'):('请补出教材中对应的下句或出处「'+x.spoken+'」')}
}
// Fixed, transparent rewards: longer rounds buy better supplies rather than random loot.
export const SUPPLY_PLANS=[
 {id:'basic',total:5,title:'综合补给',detail:'补满生命、弹药与绝招',ammo:280,shield:0},
 {id:'defense',total:8,title:'防护补给',detail:'综合补给 + 3 次护盾抵挡（最多9次）',ammo:280,shield:3},
 {id:'arsenal',total:10,title:'进阶军火库',detail:'更多弹药 + 未解锁的原版兵器（已有则加强护盾）',ammo:420,shield:1,gear:true}
]
const choicesNeeded=(sub,total)=>total-(sub==='math'?0:1)
const clearQuestion=x=>!!x&&!x.c?.length&&!x.tts&&(!x.rd||x.ps)
const pickValid=x=>clearQuestion(x)&&x.ch?.w==='pick'&&x.ch.L.filter(o=>o.ok).length===1
const extraValid=(x,sub)=>clearQuestion(x)&&(
 x.ch?.w==='multi'&&x.ch.L.some(o=>o.ok)&&x.ch.L.some(o=>!o.ok)||
 sub==='math'&&x.ch?.w==='num'&&Number.isFinite(x.ans)||
 sub!=='math'&&x.ch?.w==='tile'&&!!x.t&&x.ch.T?.length>=x.ch.n
)
function pools(items,sub,seed){
 const primary=[],extra=[]
 for(const e of items.filter(e=>e.mode==='bank')){
  const a=e.get(seed%6),b=e.get(0),x=pickValid(a)?a:pickValid(b)?b:null
  if(x){
   primary.push({...x,supplyKey:e.key})
   // A short math unit can still offer a longer round by changing the
   // original lesson's numbers/conditions, not recycling identical prompts.
   if(sub==='math'&&x.kind==='math'){
    const variants=[b,...[1,2,3,4,5,6].map(n=>e.get((seed+n)%6))]
    const usable=variants.filter(y=>y&&y.id!==x.id&&(pickValid(y)||extraValid(y,sub))&&(y.q!==x.q||y.ans!==x.ans||y.pic!==x.pic))
    const v=usable.find(y=>y.ch.w==='num')||usable[0]
    if(v)extra.push({...v,supplyKey:e.key})
   }
   continue
  }
  const y=extraValid(a,sub)?a:extraValid(b,sub)?b:null
  if(y)extra.push({...y,supplyKey:e.key})
 }
 return {primary,extra}
}
export function plansFor(items,sub,seed){
 const {primary,extra}=pools(items,sub,seed)
 return SUPPLY_PLANS.filter(p=>choicesNeeded(sub,p.total)<=primary.length+(p.total===5?0:extra.length))
}
const rotate=(pool,k)=>pool.length?Array.from({length:pool.length},(_,i)=>pool[(k+i)%pool.length]):[]
export function batch(items,sub,seed,total=5){
 const {primary,extra}=pools(items,sub,seed),count=choicesNeeded(sub,total)
 const choices=rotate(primary,seed*count)
 if(total===5){if(choices.length<count)throw Error('可用单选题不足');return choices.slice(0,count)}
 // Use one number-keypad problem for math advanced supplies when available;
 // extra bank choices/sequencing fill short units without crossing grades.
 const others=rotate(extra,seed*count)
 const number=sub==='math'?others.find(q=>q.ch.w==='num'):null
 if(number)choices.splice(Math.min(count-1,choices.length),0,number)
 choices.push(...others.filter(q=>q!==number))
 if(choices.length<count)throw Error('本单元可用客观题不足')
 return choices.slice(0,count)
}
export function chooseSupplyPlan(box,plans,sub,signal,leave){
 return untilAbort(signal,go=>{
  box.innerHTML='<div class="tt"><b>补给站 · 选择物资</b></div><p class="nt">完成本组全部题目后回到当前战场。'+(sub==='math'?'基础档是选择题，进阶档可含数字键盘。':'最后一道须亲口回答。')+'</p>'+plans.map(p=>'<button class="gold supply-plan" data-supply-plan="'+p.id+'"><b>'+p.title+' · '+p.total+' 题</b><small>'+p.detail+'</small></button>').join('')+'<button class="dim" id="supplyPlanLeave">暂回现场 · 不领取</button>'
  box.querySelectorAll('[data-supply-plan]').forEach(b=>b.onclick=()=>go(plans.find(p=>p.id===b.dataset.supplyPlan)))
  box.querySelector('#supplyPlanLeave').onclick=leave
 })
}
// Detach the cancellation listener on every path, including an already-aborted signal.
export function untilAbort(signal,setup){
 return new Promise(resolve=>{
  let done=false
  function finish(value){if(done)return;done=true;signal?.removeEventListener('abort',cancel);resolve(value)}
  const cancel=()=>finish(null)
  if(signal?.aborted)return cancel()
  signal?.addEventListener('abort',cancel,{once:true})
  setup(finish)
 })
}
export function listenOnce(lang,signal,report=()=>{}){
 return new Promise(resolve=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!SR||signal.aborted){report(!SR?'unsupported':'cancelled');return resolve('')}
  let sr,timer,done=false
  const finish=(s='',status='no-speech')=>{
   if(done)return
   done=true;clearTimeout(timer);signal.removeEventListener('abort',cancel)
   try{sr?.abort()}catch{}
   report(status);resolve(s)
  }
  const cancel=()=>finish('','cancelled')
  try{
   sr=new SR();sr.lang=lang;sr.interimResults=false;sr.continuous=false
   sr.onresult=e=>{const r=e.results[e.resultIndex||0];if(r?.isFinal){const value=r[0]?.transcript?.trim()||'';finish(value,value?'final':'no-speech')}}
   sr.onend=()=>finish();sr.onerror=e=>finish('',e?.error||'error');signal.addEventListener('abort',cancel)
   timer=setTimeout(()=>finish('','timeout'),15000);sr.start()
  }catch(e){finish('',e?.name==='NotAllowedError'?'not-allowed':'error')}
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
export function voicePanel(box,task,resting,onAttempt=()=>{},total=5){
 return new Promise(resolve=>{
  const controller=new AbortController(),signal=controller.signal
  let step=0,split=false,misses=0,url='',audio,busy=false,heard=false,utterance,finishTimer
  box.innerHTML='<div class="tt"><b>补给站 · 口述</b><span>'+total+' / '+total+'</span></div><div class="card q tx"><p></p></div><p class="nt" aria-live="polite"></p><button class="gold">按下后说话</button><button class="dim" hidden>听示范</button><button class="dim" hidden>请家长复核 · 另录 8 秒</button><div></div><button class="dim">暂回现场 · 不领取</button>'
  const [mic,demo,parent,leave]=box.querySelectorAll('button'),msg=box.querySelector('.nt'),review=parent.nextElementSibling
  box.querySelector('p').textContent=task.prompt
  msg.textContent=window.SpeechRecognition||window.webkitSpeechRecognition?'请亲口回答。识别可能使用设备的在线语音服务。':'此浏览器不支持语音识别；请使用支持语音的 Safari 或 Chrome。暂回现场不会领取补给。'
  const lang=task.en?'en-US':'zh-CN'
  function clear(){audio?.pause();if(url)URL.revokeObjectURL(url);url='';review.replaceChildren()}
  function exit(ok){if(signal.aborted)return;clearInterval(watch);clearTimeout(finishTimer);document.removeEventListener?.('visibilitychange',visibility);controller.abort();clear();if(utterance)window.speechSynthesis?.cancel();if(ok)onAttempt({ok:true,assisted:misses>0});resolve(ok)}
  const visibility=()=>{if(document.hidden)exit(false)}
  document.addEventListener?.('visibilitychange',visibility)
  const watch=setInterval(()=>{if(resting()||document.hidden)exit(false)},400)
  leave.onclick=()=>exit(false)
  function lock(b){busy=b;mic.disabled=demo.disabled=parent.disabled=b}
  mic.onclick=async()=>{
   if(busy||resting())return
   clear();lock(true);msg.textContent='正在听，请说完整。'
   let reason;const value=await listenOnce(lang,signal,status=>reason=status)
   if(signal.aborted||resting())return exit(false)
   lock(false)
   if(matches(task,value)){msg.textContent='听到了「'+value+'」 · 已通过';lock(true);return finishTimer=setTimeout(()=>exit(!resting()&&!document.hidden),650)}
   if(value&&split&&matches({parts:[task.parts[step]]},value)){
    step++
    if(step===task.parts.length){lock(true);msg.textContent='各个要点都说到了！';return finishTimer=setTimeout(()=>exit(!resting()&&!document.hidden),650)}
    msg.textContent='这一点说对了！请说第 '+(step+1)+' 个要点。'
    mic.textContent='说下一点';return
   }
   const recognized=!!clean(value,task.en)
   if(recognized){misses++;heard=true;onAttempt({ok:false,assisted:false})}
   msg.textContent=recognized?'听到了「'+value+'」。请补全关键内容，再说一次。'+(misses>=3?'参考答案：'+task.answer:misses===2&&task.parts?.length>1?'提示：先说清第一个要点，再补下一点。':''):({
    'not-allowed':'未听清，不计错。麦克风权限被拒绝，请在浏览器设置中允许本网站使用麦克风。',
    'service-not-allowed':'未听清，不计错。语音服务不可用，请检查浏览器语音识别权限。',
    'audio-capture':'未听清，不计错。没有可用的麦克风，请检查设备。',
    network:'未听清，不计错。语音服务网络出错，请联网后重试。',
    unsupported:'未听清，不计错。此浏览器不支持语音识别，暂回现场不会领取补给。'
   }[reason]||'未听清，不计错。请靠近麦克风，或检查麦克风权限后重试。')
   if(recognized&&misses>=2&&task.parts?.length>1){
    split=true
    msg.textContent+=' 可以分开说，现在说第 '+(step+1)+' 个要点。'
   }
   mic.textContent='重新回答'
   demo.hidden=misses<2||!window.speechSynthesis
   parent.hidden=misses<3||!heard||!window.MediaRecorder
  }
  demo.onclick=()=>{
   if(busy)return
   utterance=new SpeechSynthesisUtterance(task.answer);utterance.lang=lang;utterance.rate=.8
   lock(true);utterance.onend=utterance.onerror=()=>lock(false);try{window.speechSynthesis.speak(utterance)}catch{lock(false)}
  }
  parent.onclick=async()=>{
   if(busy||!heard||misses<3||resting())return
   clear();lock(true);msg.textContent='请再回答一次。录音仅供家长本次回听，离开即清除。'
   const blob=await sample(signal)
   if(signal.aborted||resting())return exit(false)
   lock(false)
   let audible=false
   if(blob){
    let ctx
    try{
     const AC=window.AudioContext||window.webkitAudioContext;ctx=new AC()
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
    play.onpointerup=()=>{if(start&&Date.now()-start>=2000&&!resting()&&!document.hidden&&review.contains(play))exit(true);start=null}
   }
   review.append(play)
  }
 })
}
