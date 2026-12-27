import {cards,check,numeric,advance} from './rules.js'
import {models,topics} from './math.js'
const $=id=>document.getElementById(id),root=$('game')
const math=new URLSearchParams(location.search).get('s')==='math'
const bank=math?models(0).map((m,id)=>({id,unit:1+Math.floor(id/4),title:topics[Math.floor(id/4)],q:m.name})):cards.map((q,id)=>({...q,id}))
let player=0
try{player=JSON.parse(localStorage.getItem('startrail.v1'))?.active===1?1:0}catch{}
const key='startrail.focus.v1.'+player+(math?'.math':'.zh')
$('who').textContent='五上 · 玩家'+(player+1)
let data={done:{},miss:{},unit:1},rec,queue=[],step=0,num=0,wrongOnly=false,seed=0,busy=false
function warning(){$('warning').textContent='本机存储不可用，本次练习可能无法保留。'}
try{const old=JSON.parse(localStorage.getItem(key));if(old?.done&&old.miss)data=old}catch{warning()}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{warning()}}
function stop(){if(rec){const old=rec;rec=null;old.abort()}}
function page(html){stop();busy=false;root.innerHTML=html;window.scrollTo(0,0)}
const stars=id=>data.miss[id]?'待练':data.done[id]?'★':'›'
const meter=(n,total)=>`<progress value="${n}" max="${total}"></progress>`
function menu(){
  const list=bank.filter(c=>wrongOnly?data.miss[c.id]:data.unit===c.unit)
  const win=bank.filter(c=>data.done[c.id]&&!data.miss[c.id]).length
  page(`<h1>${math?'数学 · 母题星塔':'语文 · 背写星塔'}</h1>
  <p class="note">${math?'看懂例题，独立完成两道变式。每一步都要算对。':'先记要点，合上答案背一遍，再默写一遍。两次都对才点亮星星。'}</p>
  <div class="line"><b>★ ${win} / ${bank.length}</b><button id="wrong">${wrongOnly?'回单元':'错题再练 · '+Object.keys(data.miss).length}</button></div>
  ${meter(win,bank.length)}
  <nav>${Array.from({length:math?8:7},(_,i)=>`<button data-u="${i+1}" class="${!wrongOnly&&data.unit===i+1?'active':''}">${'一二三四五六七八'[i]}单元</button>`).join('')}</nav>
  ${list.length?'<button class="go" id="start">挑战一组 · 最多 5 题</button>':'<p>暂时没有待练题，回单元选一题吧！</p>'}
  ${[...new Set(list.map(c=>c.title))].map(t=>`<article><h2>${t}</h2>${list.filter(c=>c.title===t).map(c=>`<button data-id="${c.id}"><span>${c.q}</span><b>${stars(c.id)}</b></button>`).join('')}</article>`).join('')}`)
  $('wrong').onclick=()=>{wrongOnly=!wrongOnly;menu()}
  root.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{wrongOnly=false;data.unit=+b.dataset.u;save();menu()})
  root.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>start([bank[+b.dataset.id]]))
  if(list.length)$('start').onclick=()=>start(list.sort((a,b)=>rank(a)-rank(b)).slice(0,5))
}
function rank(c){return data.miss[c.id]?0:data.done[c.id]?2:1}
function start(list){queue=list;num=0;learn()}
function learn(){
  step=0;seed=Math.floor(Math.random()*6)
  const c=queue[num],m=math?models(seed)[c.id]:null
  page(`<button id="back">‹ 选题</button><div class="card"><b>${c.title} · ${num+1} / ${queue.length}</b>
    <h2>${c.q}</h2>${math?`<p>${m.q}</p><p>${m.hint}</p><div class="answer">${m.labels.map((l,i)=>l+' → '+m.answers[i]).join('<br>')}</div>`:
    `<p>共 ${c.parts.length} 个要点 · ${c.ordered?'按顺序背写':'要点可交换顺序'}</p><div class="answer">${c.answer}</div><p class="note">按卡片上的短语练习。长句可分段背，标点和空格不计。重点看看容易写错的字。</p>`}
    <button class="go" id="hide">${math?'换一道，自己算':'盖住答案，开始背诵'}</button></div>`)
  $('back').onclick=menu;$('hide').onclick=ask
}
function listen(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!SR){$('msg').textContent='这里不支持语音识别。可用键盘听写，或请家长照实记录背诵内容。';return}
  if(rec){try{rec.stop()}catch{stop();$("send").disabled=false;$("mic").textContent="重新背诵"}return}
  const r=rec=new SR()
  r.lang='zh-CN'
  r.onresult=e=>{if(rec===r)$('text').value+=e.results[0][0].transcript}
  r.onerror=()=>{if(rec===r)$('msg').textContent='没有识别成功，可分段重试或请家长代录。'}
  r.onend=()=>{if(rec===r){rec=null;$('mic').textContent='继续背诵';$('send').disabled=false}}
  try{r.start();$('mic').textContent='结束本段';$('send').disabled=true}catch{r.onerror();r.onend()}
}
function ask(){
  const c=queue[num],m=math?models((seed+step+1)%6)[c.id]:null
  const phase=math?['独立解题','举一反三']:['背诵','默写']
  page(`<button id="back">‹ 选题</button><div class="card"><b>${c.title} · ${phase[step]} ${step+1}/2</b>
    ${meter(step,2)}<h2>${c.q}</h2>
    ${math?`<p>${m.q}</p>${m.labels.map((l,i)=>`<label>${i+1}. ${l}<input id="a${i}" autocomplete="off" inputmode="decimal"></label>`).join('')}`:
    `<p class="note">${c.parts.length} 个要点，${c.ordered?'顺序要正确':'顺序不限'}。只答卡片里的短语或原句。</p>
    ${step?'<p>先在纸上默写，再用手写键盘照原样录入。</p>':'<button id="mic">开口背诵</button><p class="note">可分段录入。语音由浏览器识别，可能联网。请核对转写，也可请家长代录。</p>'}
    <textarea rows="4" id="text" aria-label="${phase[step]}答案" autocomplete="off" spellcheck="false"></textarea>`}
    <p role="status" id="msg"></p><button class="go" id="send">提交${phase[step]}</button>
    <button id="again" style="margin-top:12px">重新学习，从第一步开始</button></div>`)
  $('back').onclick=menu;$('again').onclick=learn
  if($('mic'))$('mic').onclick=listen
  $('send').onclick=()=>{
    if(busy||rec)return
    const values=math?[$('a0').value,$('a1').value]:[$('text').value]
    if(values.some(v=>!v.trim())){$('msg').textContent='先把答案补完整。';return}
    const i=math?values.findIndex((v,i)=>!numeric(v,m.answers[i])):-1
    const ok=math?i<0:check(c,values[0])
    step=advance(step,ok)
    if(!ok){
      data.miss[c.id]=true;save()
      $('msg').textContent=math?'第 '+(i+1)+' 步再想想。'+m.hint:'还没答全或字词不符。检查'+(c.ordered?'顺序、':'')+'漏字、错字和多余的话。想不起来可重新学习。'
      return
    }
    busy=true
    if(step===2){data.done[c.id]=true;delete data.miss[c.id];save()}
    const last=step===2&&num===queue.length-1
    page(`<div class="card"><b>${step===2?'★ 星星点亮':'第一步完成'}</b><h2>${step===2?(last?'这一组完成了！':'这道题过关了！'):(math?'再试一道变式':'背对了，再默写一次')}</h2>${meter(num+step/2,queue.length)}
      <button class="go" id="next">${last?'回到选题':step===1?phase[1]:'下一题'}</button></div>`)
    $('next').onclick=()=>{if(last)return menu();if(step===1)return ask();num++;learn()}
  }
}
menu()
