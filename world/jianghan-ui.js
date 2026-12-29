import {leaders,allies,restore,slot} from './jianghan-rules.js?v=jh1'
import {orders,names} from './jianghan-orders.js?v=jh1'
import {cast,story} from './learning-story.js?v=learn4'
import {isResting} from './rest.js'
const esc=s=>String(s??'').replace(/[&<>"]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[k]))
const $=s=>document.querySelector(s)
export function lobby({sheet,grade,levels,sub,start,back,id}){
 const list=levels.filter(l=>l.sub===sub&&!l.fin&&orders(grade,sub,l.tier).length)
 if(!list.length)return back()
 let l=list.find(x=>x.id===id)||list[0],s
 function select(level){
  l=level
  try{s=restore(JSON.parse(localStorage.getItem(slot(grade,l.id))))}catch{s=restore()}
  render()
 }
 function render(){
  const arc=story(grade,sub,l.tier)
  const cards=(type)=>Object.keys(leaders).map(k=>`<button data-${type}="${k}" aria-pressed="${s[type]===k}" ${type==='ally'&&k===s.leader?'disabled':''}><img src="${cast(k).front}" alt=""><b>${cast(k).name}</b><small>${type==='ally'?allies[k]:leaders[k][0]}</small></button>`).join('')
  sheet(`<div class="jh-lobby"><button class="dim" id="jhBack">‹ 原版地图</button>
   <div class="jh-cover" style="background-image:linear-gradient(#07132335,#071323f5),url('m/${l.id}.webp')"><small>江汉行 · ${l.n} · ${l.t}</small><h1>${arc.title}</h1><p>${arc.incident}</p></div>
   <select id="jhUnit" aria-label="战役单元">${list.map(a=>`<option value="${a.id}" ${l===a?'selected':''}>${a.n} · ${a.t}</option>`).join('')}</select>
   <div class="jh-track">${orders(grade,sub,l.tier).map((o,i)=>'<span>'+(s.complete||i<s.stage?'✓ ':'')+names[o.kind]+' · '+l.zn[i]+'</span>').join('')}</div>
   <b>主将 · ${leaders[s.leader][1]}</b><div class="jh-team">${cards('leader')}</div>
   <b>副将 · ${allies[s.ally]}</b><div class="jh-team">${cards('ally')}</div>
   <button class="gold" id="jhStart">${s.complete?'再战一回':s.stage||s.leg||s.order?'继续第 '+(s.stage+1)+' 幕':'出征'} · ${cast(s.leader).name}与${cast(s.ally).name}</button>
   <small>军令开近路，金旗旁可绕行。完成任务后回营复核。战役单独保存。</small></div>`)
  $('#jhBack').onclick=back
  $('#jhUnit').onchange=e=>select(list.find(a=>a.id===e.target.value))
  document.querySelectorAll('[data-leader],[data-ally]').forEach(b=>b.onclick=()=>{
   if(b.dataset.leader){if(s.ally===b.dataset.leader)s.ally=s.leader;s.leader=b.dataset.leader}
   else s.ally=b.dataset.ally
   const y=$('#menu').scrollTop;render();$('#menu').scrollTop=y
  })
  $('#jhStart').onclick=()=>{if(!isResting()){ $('#jhStart').disabled=true;start(l,s.complete?restore({leader:s.leader,ally:s.ally,wins:s.wins}):s)}}
 }
 select(l)
}
export function fieldPanel(arc,save){
 const pan=$('#pan'),box=pan.querySelector('.in')
 const display=html=>{box.innerHTML='<section class="soul-question jh-note">'+html+'</section>';pan.scrollTop=0}
 function brief(goal,s,o,perm){
  return new Promise(resolve=>{
   display(`<b>江汉军报 · ${names[o.kind]}</b><p>${arc.beats[s.stage]}</p><p>${goal}${o.kind==='机'?' · '+perm.map(i=>i+1).join(' → '):''}</p>
   <p>中路有木障，可凭军令打开。右边金旗处是山道，走山道要提防伏兵。两处倒木能跳过或绕过。回营前仍要掌握军令。</p>
   <p>${cast(s.leader).name} · ${leaders[s.leader][1]}。副将${cast(s.ally).name} · ${allies[s.ally]}。</p><button class="gold" id="jhReturn">返回战场</button>`)
   $('#jhReturn').onclick=()=>resolve()
  })
 }
 function decision(o,s){
  return new Promise(resolve=>{
   function ask(){
    const options=Math.random()<.5?[o.yes,o.no]:[o.no,o.yes]
    display(`<b>中路军令 · ${names[o.kind]}</b><p>${esc(o.ask)}</p>${options.map((v,i)=>'<button class="soul-option" data-jh="'+i+'">'+esc(v)+'</button>').join('')}<button id="jhCoach" class="dim">请教军师</button><button id="jhRidge" class="dim">先走山道</button><p id="jhTip"></p>`)
    $('#jhCoach').onclick=()=>{
     s.assisted=true;save()
     $('#jhTip').innerHTML='<button id="jhLogic">诸葛亮 · 推理</button><button id="jhLook">赵云 · 观察</button>'
     $('#jhLogic').onclick=()=>$('#jhTip').textContent='先说出要解决的困难，再排除不符合条件的做法。'+arc.goal
     $('#jhLook').onclick=()=>$('#jhTip').textContent='先找关键词，再逐一核对两道军令。'+arc.beats[s.stage]
    }
    $('#jhRidge').onclick=()=>resolve(false)
    box.querySelectorAll('[data-jh]').forEach(b=>b.onclick=()=>{
     if(isResting())return
     if(options[+b.dataset.jh]===o.yes)return resolve(true)
     s.assisted=true;s.mistakes++;save()
     display('<b>军师回报</b><p>'+esc(o.ask)+' → '+esc(o.yes)+'</p><p>'+esc(arc.beats[s.stage])+'</p><button id="jhAgain" class="gold">重新下令</button><button id="jhLater" class="dim">返回战场</button>')
     $('#jhAgain').onclick=ask;$('#jhLater').onclick=()=>resolve(false)
    })
   }
   ask()
  })
 }
 return {brief,decision}
}
