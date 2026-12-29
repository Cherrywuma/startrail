import {question,validate} from './mastery.js'
import {solution} from './solutions.js'
import {say,hush} from './listen.js'
import {isResting} from './rest.js'
import {recallAnswer,audioFor} from './learning-bank.js?v=learn4'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const plain=s=>String(s??'').replace(/<[^>]+>/g,' ').trim()
const portrait=p=>'<img src="'+esc(p.front)+'" alt="">'
const heading=(p,title)=>'<div class="soul-dialogue">'+portrait(p)+'<div><b>'+esc(p.name)+'</b><small>'+esc(title)+'</small></div></div>'
function voice(s){return say({tts:plain(s),ttsLang:'zh-CN'})}
export function chooseGuide({pan,profiles,prompt,cancel=true}){
 const box=pan.querySelector('.in')
 box.innerHTML='<div class="soul-question"><h2>召唤仙师</h2><p>'+esc(plain(prompt))+'</p><small>选择不同的助手。看过提示后需要自己完成修炼；不消耗以前的灵力。</small></div><div class="soul-cast">'+profiles.map((p,i)=>'<button data-soul-guide="'+i+'">'+portrait(p)+'<b>'+esc(p.name)+'</b><small>'+esc(p.role)+'</small></button>').join('')+'</div>'+(cancel?'<button class="dim" id="soul-cancel">不召唤，回战场</button>':'')
 pan.scrollTop=0
 return new Promise(resolve=>{
  box.querySelectorAll('[data-soul-guide]').forEach(b=>b.onclick=()=>{if(!isResting())resolve(profiles[+b.dataset.soulGuide])})
  if(cancel)box.querySelector('#soul-cancel').onclick=()=>{if(!isResting())resolve(null)}
 })
}
export function guidePreview({pan,profile,prompt,answer,explanation}){
 const box=pan.querySelector('.in')
 box.innerHTML=heading(profile,'仙师讲堂 · 学会才能借力')+'<div class="soul-question"><b>'+esc(plain(prompt))+'</b><p>先理解：'+esc(plain(explanation||answer))+'</p>'+(answer?'<small>关键答案：'+esc(plain(answer))+'</small>':'')+'</div><button class="dim" id="soul-voice">🔊 再听讲解</button><button class="gold" id="soul-practice">我理解了，开始修炼</button><button class="dim" id="soul-back">先回原战场</button>'
 pan.scrollTop=0
 const $=s=>box.querySelector(s)
 voice(profile.name+'说：'+plain(explanation||answer||prompt))
 $('#soul-voice').onclick=()=>voice(plain(explanation||answer||prompt))
 return new Promise(resolve=>{$('#soul-practice').onclick=()=>{if(!isResting()){hush();resolve(true)}};$('#soul-back').onclick=()=>{if(!isResting()){hush();resolve(false)}}})
}
// Uses the source-grounded focus cards and two-step math mother problems.
// No correct answer appears before the learner answers or requests a helper.
// Speech-to-text is optional; speaking volume alone never passes a knowledge shield.
export function focusTrial({pan,task,profile,profiles,guided=false,onGuide=()=>{},sound}){
 const box=pan.querySelector('.in'),item=task.item
 let assisted=guided,round=0,speech=null,timer=null,completed=false,submitted=false,lastError=false
 const $=s=>box.querySelector(s)
 function closeSpeech(){clearTimeout(timer);const r=speech;speech=null;if(r)try{r.abort()}catch{}}
 function listen(){
  if(isResting())return
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition,msg=$('#soul-message')
  if(!SR){msg.textContent='此浏览器没有语音识别；可用手机键盘语音输入或家长代录。';return}
  if(speech){try{speech.stop()}catch{};return}
  try{
   const r=speech=new SR();r.lang='zh-CN';r.interimResults=false
   r.onresult=e=>{if(speech===r)$('#soul-text').value+=Array.from(e.results).map(x=>x[0].transcript).join('，')}
   r.onerror=()=>{if(speech===r)$('#soul-message').textContent='没识别清楚，请重试或编辑识别出的文字。'}
   r.onend=()=>{if(speech!==r)return;clearTimeout(timer);speech=null;$('#soul-submit').disabled=false;$('#soul-mic').textContent='🎙 继续口述'}
   $('#soul-submit').disabled=true;$('#soul-mic').textContent='结束口述';timer=setTimeout(()=>{if(speech===r){try{r.stop()}catch{closeSpeech();$('#soul-submit').disabled=false}}},30000);r.start()
  }catch{closeSpeech();$('#soul-submit').disabled=false;msg.textContent='语音输入无法启动，请使用键盘。'}
 }
 return new Promise(resolve=>{
  function done(ok){if(completed)return;completed=true;hush();closeSpeech();resolve({ok,assisted,submitted})}
  function explanation(q){return item.math?solution(item.index,(task.seed+round)%6,q):'<p><b>参考要点：</b>'+esc(q.answer)+'</p>'}
  async function tutor(){
   closeSpeech();hush();const p=await chooseGuide({pan,profiles,prompt:item.q});if(!p){ask(false);return}
   assisted=true;profile=p;onGuide(p);const q=question(task,round)
   const method=p.id==='moon'||p.id==='fire'?'memory':p.id==='wind'||p.id==='zhaoyun'?'observe':'reason'
   const lead=method==='observe'?(item.math?'先看已知条件，再找两个待求量。':'先找题干要求：一共 '+q.parts.length+' 个要点，'+(q.ordered?'要按先后顺序。':'顺序不限。')):method==='memory'?(item.math?'先记住做这两步的数量关系，下一题会换数字。':'逐个记住关键词，再遮住讲解复述。'):'先说出条件和理由，分步推导，不只记结论。'
   const detail=item.math?explanation(q):method==='memory'?'<ol>'+q.parts.map(g=>'<li>'+esc(g[0])+'</li>').join('')+'</ol>':explanation(q)
   box.innerHTML=heading(p,'辅助修炼 · '+p.role)+'<div class="soul-question"><b>'+esc(q.q)+'</b><p>'+esc(lead)+'</p>'+(method==='observe'?'<details><summary>展开完整讲解</summary>'+detail+'</details>':detail)+'</div><button class="dim" id="soul-voice">🔊 听仙师讲解</button><button class="gold" id="soul-next">开始自己修炼</button><button class="dim" id="soul-back">回原战场</button>'
   const guideText=method==='observe'?lead:item.math?'按图解，逐步求出两个结果。':lead+q.answer
   voice(p.name+'说：'+guideText)
   $('#soul-voice').onclick=()=>voice(guideText)
   $('#soul-next').onclick=()=>{if(!isResting()){round+=item.math?1:0;ask(true)}}
   $('#soul-back').onclick=()=>{if(!isResting())done(false)}
  }
  function ask(read=true){
   closeSpeech();hush();const q=question(task,round),label=item.math?'机关推演 · 两步都要对':q.parts.length+' 个要点'+(q.ordered?' · 按顺序':' · 顺序不限')
   box.innerHTML=heading(profile,'知识护盾 · '+item.title)+'<div class="soul-question"><p>'+esc(q.q)+'</p><small>'+esc(label)+'</small></div>'+
    (item.math?q.labels.map((s,i)=>'<label class="soul-number">'+esc(s)+'<input id="soul-n'+i+'" inputmode="decimal" autocomplete="off" placeholder="填写结果"></label>').join(''):'<textarea id="soul-text" rows="3" spellcheck="false" autocomplete="off" placeholder="口述或输入完整答案，不显示提示"></textarea><button class="dim" id="soul-mic">🎙 开口回答</button><small>语音识别可能联网；可核对文字或用键盘。仅听到声音不算答对。</small>')+
    '<div class="soul-question-actions"><button class="dim" id="soul-read">🔊 听口令</button><button class="dim" id="soul-help">召唤仙师</button></div><div id="soul-message" role="status"></div><button class="gold" id="soul-submit">验证知识口令</button><button class="dim" id="soul-back">回原战场（护盾保留）</button>'
   pan.scrollTop=0
   if(read)voice(profile.name+'说：'+q.q)
   $('#soul-read').onclick=()=>voice(q.q)
   if($('#soul-mic'))$('#soul-mic').onclick=()=>{hush();listen()}
   $('#soul-help').onclick=()=>{if(!isResting())tutor()}
   $('#soul-back').onclick=()=>{if(!isResting())done(false)}
   $('#soul-submit').onclick=()=>{
    if(isResting()||speech||completed)return
    const values=item.math?['#soul-n0','#soul-n1'].map(s=>$(s).value):[$('#soul-text').value]
    if(values.some(v=>!v.trim())){$('#soul-message').textContent='先独立写出完整答案。';return}
    submitted=true;const normalized=item.math?values:values.map(v=>v.replace(/^(太阳的三个特点(?:分别)?是|太阳有三个特点(?:分别)?是|答案是)[：:，、 ]*/,'')).map(v=>v.trim());const error=validate(task,round,normalized)
    if(!error){sound.get();done(true);return}
    assisted=true;lastError=true;sound.bad();hush()
    box.innerHTML=heading(profile,'护盾仍在 · 不扣灵力')+'<div class="soul-question"><b>'+esc(error)+'</b><p>你可以自己继续挑战，或者请一位仙师讲解。</p></div><button class="gold" id="soul-retry">再独立试一次</button><button class="dim" id="soul-help">召唤仙师</button><button class="dim" id="soul-back">回原战场</button>'
    $('#soul-retry').onclick=()=>{if(!isResting()){round+=item.math?1:0;ask(false)}};$('#soul-help').onclick=()=>{if(!isResting())tutor()};$('#soul-back').onclick=()=>{if(!isResting())done(false)}
   }
  }
  guided?tutor():ask()
 })
}


// Objective spelling and poetry recall on the last guardian. A failed audio
// playback never marks a child wrong. After seeing a clue, mastery is deferred.
export function recallTrial({pan,x,profile,profiles,guided=false,onGuide=()=>{},sound}){
 const box=pan.querySelector('.in');let assisted=guided,submitted=false,heard=false,closed=false
 const $=s=>box.querySelector(s)
 const cue=x.k==='t'?'补写下句：'+(x.spoken||x.full?.split('，')[0]):x.zh?'写出英文：'+x.zh:x.q?plain(x.q):'听写词语，听完后输入答案'
 const audioOnly=!x.q&&!x.zh&&x.k!=='t'
 return new Promise(resolve=>{
  function done(ok){if(closed)return;closed=true;hush();resolve({ok,submitted,assisted})}
  function ask(){
   hush();box.innerHTML=heading(profile,'终极记忆封印 · 独立写出答案')+'<div class="soul-question">'+esc(cue)+'</div><textarea id="soul-text" rows="2" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="独立填写，不显示答案"></textarea><button class="dim" id="soul-read">🔊 听一听</button><button class="dim" id="soul-help">召唤仙师</button><div id="soul-message" role="status"></div><button class="gold" id="soul-submit">验证记忆口令</button><button class="dim" id="soul-back">回原战场（护盾保留）</button>'
   pan.scrollTop=0
   $('#soul-read').onclick=async()=>{const b=$('#soul-read');b.disabled=true;const ok=await say(audioFor(x));if(!b.isConnected)return;b.disabled=false;heard=heard||ok;$('#soul-message').textContent=ok?'朗读结束，可再听。':'声音未播放成功，可重听或返回，不会判错。'}
   if(audioOnly&&!heard)$('#soul-read').onclick();else if(!audioOnly)voice(cue)
   $('#soul-help').onclick=tutor
   $('#soul-back').onclick=()=>{if(!isResting())done(false)}
   $('#soul-submit').onclick=()=>{
    if(isResting())return;const value=$('#soul-text').value.trim()
    if(!value){$('#soul-message').textContent='先填写完整答案。';return}
    if(audioOnly&&!heard&&!assisted){$('#soul-message').textContent='请先听题。声音失败不会记错。';return}
    submitted=true
    if(recallAnswer(x,value)){sound.get();done(true);return}
    assisted=true;sound.bad();box.innerHTML=heading(profile,'护盾保留 · 不扣灵力')+'<div class="soul-question">还需要核对拼写、顺序或错别字。</div><button class="gold" id="soul-retry">重新尝试</button><button class="dim" id="soul-help">请仙师讲解</button><button class="dim" id="soul-back">回原战场</button>'
    $('#soul-retry').onclick=ask;$('#soul-help').onclick=tutor;$('#soul-back').onclick=()=>{if(!isResting())done(false)}
   }
  }
  async function tutor(){
   if(isResting())return;hush();const p=await chooseGuide({pan,profiles,prompt:cue});if(!p){ask();return}
   assisted=true;profile=p;onGuide(p);const go=await guidePreview({pan,profile:p,prompt:cue,answer:x.t,explanation:'先观察拼写、错别字和顺序，再遮住参考自己回忆。'})
   if(go)ask();else done(false)
  }
  guided?tutor():ask()
 })
}
