import {question} from './mastery.js'
import {solution} from './solutions.js'
import {say,hush} from './listen.js'
import {isResting} from './rest.js'
import {recallAnswer,audioFor} from './learning-bank.js?v=learn4'
import {focusChoices,checkChoices,numericChoices,keywordCheck} from './soul-choice.js?v=soul2'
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
// The main combat path is now selection-based. Source keypoints still decide
// the result: multi requires EVERY correct point and NO false point; ordering
// must be exact. No speech-recognition result can block battle progression.
export function focusTrial({pan,task,profile,profiles,local=[],guided=false,allowOral=false,onGuide=()=>{},sound}){
 const box=pan.querySelector('.in'),item=task.item
 let assisted=guided,round=0,completed=false,submitted=false,method='choice',speech=null,timer=0
 const $=s=>box.querySelector(s)
 return new Promise(resolve=>{
  function stopMic(){clearTimeout(timer);const r=speech;speech=null;if(r)try{r.abort()}catch{}}
  function done(ok){if(completed)return;completed=true;stopMic();hush();resolve({ok,assisted,submitted,method})}
  function explanation(q){return item.math?solution(item.index,(task.seed+round)%6,q):'<p><b>正确要点：</b>'+esc(q.answer)+'</p>'}
  async function tutor(){
   hush();const p=await chooseGuide({pan,profiles,prompt:item.q});if(!p){ask(false);return}
   assisted=true;profile=p;onGuide(p);const q=question(task,round)
   const method=p.id==='moon'||p.id==='fire'?'memory':p.id==='wind'||p.id==='zhaoyun'?'observe':'reason'
   const lead=method==='observe'?(item.math?'先看已知条件，再找两个待求量。':'先找题干要求：一共 '+q.parts.length+' 个要点，'+(q.ordered?'要按先后顺序。':'顺序不限。')):method==='memory'?(item.math?'先记住做这两步的数量关系，下一题会换数字。':'逐个记住关键词，再遮住讲解。'):'先说出条件和理由，分步推导，不只记结论。'
   const detail=item.math?explanation(q):method==='memory'?'<ol>'+q.parts.map(g=>'<li>'+esc(g[0])+'</li>').join('')+'</ol>':explanation(q)
   box.innerHTML=heading(p,'辅助修炼 · '+p.role)+'<div class="soul-question"><b>'+esc(q.q)+'</b><p>'+esc(lead)+'</p>'+(method==='observe'?'<details><summary>展开完整讲解</summary>'+detail+'</details>':detail)+'</div><button class="dim" id="soul-voice">🔊 听仙师讲解</button><button class="gold" id="soul-next">开始自己修炼</button><button class="dim" id="soul-back">回原战场</button>'
   const guideText=method==='observe'?lead:item.math?'按图解，逐步求出两个结果。':lead+q.answer
   voice(p.name+'说：'+guideText)
   $('#soul-voice').onclick=()=>voice(guideText)
   $('#soul-next').onclick=()=>{if(!isResting()){round++;ask(true)}}
   $('#soul-back').onclick=()=>{if(!isResting())done(false)}
  }
  function ask(read=true){
   stopMic();hush();method='choice';const q=question(task,round),sp=item.math?null:focusChoices(q,task.seed*101+round*271+17,local)
   const ns=item.math?numericChoices(q.answers,task.seed+round+1):null
   let chosen=[],numbers=[null,null]
   const label=item.math?'两步推演 · 两项都要选对':sp.kind==='single'?'单选 · 只选最准确的一项':sp.kind==='sequence'?'按正确顺序点选 '+sp.required+' 项':'多选 · 必须选全 '+sp.required+' 项，不多不少'
   const opts=(items,prefix)=>items.map((v,i)=>'<button class="soul-option" data-'+prefix+'="'+i+'" aria-pressed="false">'+esc(v)+'</button>').join('')
   box.innerHTML=heading(profile,'知识护盾 · '+item.title)+'<div class="soul-question"><p>'+esc(q.q)+'</p><small>'+esc(label)+'</small></div>'+
    (item.math?q.labels.map((s,i)=>'<div class="soul-mathchoice"><b>'+esc(s)+'</b><div class="soul-options">'+opts(ns[i],'num'+i)+'</div></div>').join(''):'<div id="soul-selection" aria-live="polite"></div><div class="soul-options">'+opts(sp.options,'pick')+'</div>')+
    '<div class="soul-question-actions"><button class="dim" id="soul-read">🔊 听口令</button><button class="dim" id="soul-help">召唤仙师</button></div><div id="soul-message" role="status"></div><button class="gold" id="soul-submit" disabled>验证选择</button>'+(allowOral&&!item.math&&!/背默|默写|全诗/.test(q.q)?'<button class="dim" id="soul-oral">可选口述（关键词判分）</button>':'')+'<button class="dim" id="soul-back">回原战场（护盾保留）</button>'
   pan.scrollTop=0
   if(read)voice(profile.name+'说：'+q.q)
   const redraw=()=>{
    if(item.math){for(let j=0;j<2;j++)box.querySelectorAll('[data-num'+j+']').forEach((b,i)=>b.setAttribute('aria-pressed',String(numbers[j]===i)));$('#soul-submit').disabled=numbers.some(n=>n===null)}
    else{
     box.querySelectorAll('[data-pick]').forEach((b,i)=>{b.setAttribute('aria-pressed',String(chosen.includes(i)));b.dataset.order=sp.kind==='sequence'&&chosen.includes(i)?String(chosen.indexOf(i)+1):''})
     $('#soul-selection').textContent=sp.kind==='sequence'?'已选顺序：'+chosen.map(i=>sp.options[i]).join(' → '):'已选 '+chosen.length+' / '+sp.required+' 项'
     $('#soul-submit').disabled=chosen.length!==sp.required
    }
   }
   if(item.math){for(let j=0;j<2;j++)box.querySelectorAll('[data-num'+j+']').forEach((b,i)=>b.onclick=()=>{if(!isResting()){numbers[j]=i;redraw();sound.ui?.()}})}
   else box.querySelectorAll('[data-pick]').forEach((b,i)=>b.onclick=()=>{if(isResting())return;if(sp.kind==='single')chosen=[i];else if(chosen.includes(i))chosen=chosen.filter(v=>v!==i);else if(chosen.length<sp.required)chosen.push(i);redraw();sound.ui?.()})
   $('#soul-read').onclick=()=>voice(q.q)
   if($('#soul-oral'))$('#soul-oral').onclick=()=>oral(q)
   $('#soul-help').onclick=()=>{if(!isResting())tutor()}
   $('#soul-back').onclick=()=>{if(!isResting())done(false)}
   $('#soul-submit').onclick=()=>{
    if(isResting()||completed||$('#soul-submit').disabled)return
    submitted=true;const ok=item.math?numbers.every((n,i)=>ns[i][n]===q.answers[i]):checkChoices(sp,chosen)
    if(ok){sound.get();done(true);return}
    assisted=true;sound.bad();hush()
    const shown=item.math?'请核对两步计算。':'必须选全正确要点'+(sp.kind==='sequence'?'，还要检查顺序。':'，且不能包含错误选项。')
    box.innerHTML=heading(profile,'护盾仍在 · 不扣灵力')+'<div class="soul-question"><b>'+esc(shown)+'</b>'+explanation(q)+'<p>看清楚后选择继续挑战，不会重启游戏。</p></div><button class="gold" id="soul-retry">换个顺序重新选择</button><button class="dim" id="soul-help">召唤仙师</button><button class="dim" id="soul-back">回原战场</button>'
    $('#soul-retry').onclick=()=>{if(!isResting()){round++;ask(false)}};$('#soul-help').onclick=()=>{if(!isResting())tutor()};$('#soul-back').onclick=()=>{if(!isResting())done(false)}
   }
  }
  function oral(q){
   if(isResting())return;stopMic();hush();method='oral-keywords'
   box.innerHTML=heading(profile,'首领复测 · 可选口述')+'<div class="soul-question"><p>'+esc(q.q)+'</p><small>说出 '+q.parts.length+' 个关键要点，近义说法、完整句子都可以。识别结果可修改。</small></div><textarea id="soul-transcript" rows="3" spellcheck="false" placeholder="可口述、使用键盘语音输入，或请家长代录。"></textarea><button class="dim" id="soul-mic">🎙 开始口述</button><small>浏览器语音识别可能联网；听不清可改文字，不影响游戏。</small><div id="soul-message" role="status"></div><button class="gold" id="soul-oral-submit">核对关键词</button><button class="dim" id="soul-choice-back">切回选择题</button>'
   $('#soul-choice-back').onclick=()=>ask(false)
   $('#soul-mic').onclick=()=>{
    if(isResting())return
    if(speech){try{speech.stop()}catch{};return}
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition
    if(!SR){$('#soul-message').textContent='本机不可直接识别，请用键盘语音输入，或切回选择。';return}
    const r=speech=new SR();r.lang='zh-CN';r.interimResults=false
    r.onresult=e=>{if(speech===r)$('#soul-transcript').value+=Array.from(e.results).map(v=>v[0].transcript).join('，')}
    r.onerror=()=>{if(speech===r)$('#soul-message').textContent='未识别清楚，请修改文字或切回选择。'}
    r.onend=()=>{if(speech===r){clearTimeout(timer);speech=null;$('#soul-mic').textContent='🎙 继续口述';$('#soul-oral-submit').disabled=false}}
    $('#soul-mic').textContent='结束口述';$('#soul-oral-submit').disabled=true
    timer=setTimeout(()=>{if(speech===r)try{r.stop()}catch{}},30000)
    try{r.start()}catch{stopMic();$('#soul-oral-submit').disabled=false;$('#soul-message').textContent='语音无法启动，可用键盘或切回选择。'}
   }
   $('#soul-oral-submit').onclick=()=>{if(isResting()||speech)return;const value=$('#soul-transcript').value.trim();if(!value){$('#soul-message').textContent='先说出或填入关键词。';return}submitted=true;const r=keywordCheck(q,value);if(r.ok){sound.get();done(true)}else{assisted=true;$('#soul-message').textContent='还需补足 '+r.missing+' 个关键要点；请修改识别文字或切回选择题。'}}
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
