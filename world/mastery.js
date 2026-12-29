import {solution} from './solutions.js'
import {cards,check,numeric} from '../focus/rules.js?v=soul2'
import {models} from '../focus/math.js'

const mathSets=Array.from({length:6},(_,n)=>models(n))
const zh=cards.map((c,i)=>({...c,key:'zh-'+i,math:false}))
const math=mathSets[0].map((c,i)=>({key:'math-'+i,math:true,index:i,unit:Math.floor(i/4)+1,title:c.name,q:c.name}))
export function pool(l,grade){
  if(grade!=='5a'||l.ex||l.day||l.dr||l.fin)return []
  const bank=l.sub==='math'?math:l.sub==='zh'?zh:[]
  const prefix=l.sub==='math'?'m':'zh'
  return bank.filter(q=>l.id===prefix+q.unit)
}
export function plan(list,progress,first){
  // Tackle outstanding errors first, then the least practised items.
  const weight=q=>q.key===first?-2:progress[q.key]?.retry?-1:progress[q.key]?.wins||0
  const batch=list.slice().sort((a,b)=>weight(a)-weight(b)).slice(0,4)
  const seed=Math.floor(Math.random()*6)
  return batch.map((item,i)=>({item,seed:(seed+i)%6}))
}
export function review(batch){
  return batch.find(x=>x.missed)||batch[0]
}
export function question(task,round){
  const {item,seed}=task
  return item.math?mathSets[(seed+round)%6][item.index]:item
}
export function validate(task,variant,values){
  const q=question(task,variant)
  if(task.item.math){
    if(values.length!==2)return '请填写两个步骤。'
    const index=q.answers.findIndex((a,i)=>!numeric(values[i],a))
    return index<0?'':'第 '+(index+1)+' 步需要订正。'
  }
  return check(q,values[0])?'':'请核对'+(q.ordered?'顺序、':'')+'遗漏和错字。请用复习资料中的短语，答全 '+q.parts.length+' 个要点。'
}
export function brief(list,progress){
  if(!list.length)return ''
  const done=list.filter(q=>progress[q.key]?.wins&&!progress[q.key].retry).length
  return `<div class="master-brief"><b>${list[0].math?'母题目录':'重点考点目录'} · 旧自由作答记录 ${done} / ${list.length}</b>
    <p>先自由战斗，沿途选择题；末段集中少量默写，首领理解题可选择关键词口述。新的修炼记录见家长知识档案。</p>
    <label>第一波练什么？<select id="master-first"><option value="">自动安排</option>${list.map(q=>`<option value="${q.key}">${progress[q.key]?.retry?'待练 · ':progress[q.key]?.wins?'★ ':''}${q.title}${q.math?'':' · '+q.q}</option>`).join('')}</select></label></div>`
}
// Uses the normal battle panel. Only a successful final submission resolves.
export function challenge({pan,task,boss,progress,keep,sound,leave}){
  const {item}=task,box=pan.querySelector('.in')
  const get=id=>box.querySelector('#'+id)
  const state=progress[item.key]??={wins:0}
  let speech,timer,complete=false
  function cancel(){
    clearTimeout(timer)
    const prev=speech;speech=null
    if(prev)prev.abort()
  }
  function render(label,html){
    cancel()
    box.innerHTML=`<div class="tt"><b>${boss?'首领抽查':'战前充能'} · ${label}</b><button class="dim" id="master-exit">退出本关</button></div>
      <div class="master-title">${item.title}</div>${html}`
    pan.scrollTop=0
    get('master-exit').onclick=()=>{cancel();leave()}
  }
  function listen(){
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition
    const msg=get('master-msg')
    if(!SR){msg.textContent='可用手机键盘的语音输入，或请家长照实记录背诵。';return}
    if(speech){try{speech.stop()}catch{speech.onend()}return}
    let r
    try{r=speech=new SR()}catch{msg.textContent='请改用键盘听写。';return}
    r.lang='zh-CN'
    r.onresult=e=>{if(speech===r)get('master-text').value+=e.results[0][0].transcript}
    r.onerror=()=>{if(speech===r)msg.textContent='没听清，可重试、用键盘听写或请家长代录。'}
    r.onend=()=>{
      if(speech!==r)return
      clearTimeout(timer);speech=null
      get('master-mic').textContent='继续背诵';get('master-send').disabled=false
    }
    get('master-send').disabled=true;get('master-mic').textContent='结束本段'
    timer=setTimeout(()=>{if(speech===r){r.onend();r.abort()}},30000)
    try{r.start()}catch{r.onerror();r.onend()}
  }
  return new Promise(resolve=>{
    function ask(round,offset=0){
      const variant=round+offset
      const q=question(task,variant),oral=!item.math&&round===1
      const label=item.math?(boss?'换数复查':round===1?'独立解题 1/2':'举一反三 2/2'):oral?'背诵 1/2':boss?'默写复查':'默写 2/2'
      render(label,`<div class="card">${q.q}</div>
      ${item.math?q.labels.map((s,i)=>`<label>${i+1}. ${s}<input id="master-${i}" inputmode="decimal" autocomplete="off"></label>`).join(''):
       `<p>${q.parts.length} 个要点 · ${q.ordered?'按顺序':'顺序不限'} · ${oral?'可分段背诵，核对识别文字':'请用手写键盘默写'}</p>
        ${oral?'<button class="dim" id="master-mic">开口背诵</button><small>识别可能联网。也可请家长代录。</small>':''}
        <textarea id="master-text" aria-label="我的答案" rows="3" spellcheck="false" autocomplete="off"></textarea>`}
      <div role="status" id="master-msg"></div>
      <button class="gold" id="master-send">提交答案</button>`)
      if(oral)get('master-mic').onclick=listen
      const button=get('master-send')
      button.onclick=()=>{
        if(complete||speech||!button.isConnected)return
        const values=item.math?[get('master-0').value,get('master-1').value]:[get('master-text').value]
        if(values.some(v=>!v.trim())){get('master-msg').textContent='还没填完整，请再检查一下。';return}
        const error=validate(task,variant,values)
        if(error){
          task.missed=true;state.retry=true;keep();sound.bad()
          if(!item.math){
            render('订正',`<div class="card">${q.q}</div>
              <b id="master-msg">${error}</b>
              <div class="master-note">正确答案<br>${q.answer}</div>
              <button class="gold" id="master-next">记住了，重新${oral?'背诵':'默写'}</button>`)
            get('master-next').onclick=()=>ask(round)
            return
          }
          render('错题图解',`<div class="card">${q.q}</div>
            <b id="master-msg">${error}</b>
            <div class="master-note">正确答案 · ① ${q.answers[0]}　② ${q.answers[1]}</div>
            ${solution(item.index,(task.seed+variant)%6,q)}
            <button class="gold" id="master-next">看懂了，换数再试</button>`)
          get('master-next').onclick=()=>ask(round,offset===0?3:0)
          return
        }
        sound.get()
        // Do not reveal the answer between oral and written recall.
        if(oral){ask(2);return}
        const last=round!==1
        const answer=item.math?q.labels.map((label,i)=>label+' → '+q.answers[i]).join('<br>'):q.answer
        render('回答正确',`<div class="card">${q.q}</div>
          <div class="master-note">参考答案<br>${answer}</div>
          <button class="gold" id="master-next">${last?'继续战斗':'下一道变式'}</button>`)
        const next=get('master-next')
        next.onclick=()=>{
          if(complete||!next.isConnected)return
          if(!last){ask(2);return}
          complete=true;cancel()
          if(!boss)state.wins++
          state.retry=false;keep();box.innerHTML='';resolve()
        }
      }
    }
    ask(boss?3:1)
  })
}
