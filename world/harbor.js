import {dock} from './harbor-view.js?v=learn4'
import {protagonist,mentor} from './learning-character.js?v=learn4'
import {story,harborBeats} from './learning-story.js?v=learn4'
import {missions,task,project,silhouette,count,equal,judge} from './harbor-rules.js?v=port1'
const key='startrail.harbor.5a.1'
const btn=(op,s,on=false)=>`<button data-act="${op}" class="${on?'lit':''}">${s}</button>`
const row=s=>'<div class="hr">'+s+'</div>'
function pixels(v,w,edit=false){
 return `<div class="pixels ${edit?'edit':''}" style="grid-template-columns:repeat(${w},1fr)">${v.map((x,i)=>edit?btn('ink'+i,x?'■':'·',!!x):`<i class="${x?'lit':''}"></i>`).join('')}</div>`
}
export function harbor(sheet,exit){
 let book={done:[],practice:[],variant:0,records:{}},warning=''
 try{const data=JSON.parse(localStorage.getItem(key));if(data?.records&&Array.isArray(data.done)&&Array.isArray(data.practice))book=data}catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify(book))}catch{warning='本机无法保存，请先在本页练习。'}}
 sheet('<div id="harbor"><header></header><div class="harbor-story"></div><div class="water"><canvas aria-label="拖动转向，轻点移动或装箱"></canvas><div id="sign"></div></div><section></section></div>','port')
 const root=document.getElementById('harbor'),$=s=>root.querySelector(s),body=$('section'),sign=$('#sign')
 let t,b,ink,values,field=0,add=1,split=false,finished=false,help=false,attempted=false,free=true,coins=0,review=false
 const arc=story('5a','math',8),player=protagonist(),npc=mentor(arc,player)
 function sceneStory(line,chapter='故事序章'){const e=$('.harbor-story');e.innerHTML='<div class="harbor-cast"><img src="'+player.front+'" alt="'+player.name+'"><img src="'+npc.front+'" alt="'+npc.name+'"></div><div><small>'+chapter+' · '+arc.title+'</small><b>'+npc.name+'：</b><p>'+line+'</p></div>'}
 const game=dock($('canvas'),pick,n=>{coins=n;sign.textContent=['','找到航海图！从上面数占地，每摞只算一格。','找到望远镜！从前面看，前后重叠只看最高的一摞。','物资收齐！右面图左边是前排，右边是后排。'][n]})
 function header(label){
  $('header').innerHTML=btn('exit','‹ 地图')+'<b>'+label+'</b>'+btn('free','逛码头')
 }
 function roam(){
  root.parentNode.parentNode.scrollTop=0;free=true;root.className='roam';header('失落的机械港');sceneStory(arc.incident+' '+harborBeats[0])
  const suggested=missions.findIndex((_,i)=>!book.done.includes(i))
  game.look('自由');game.paint([1,2,1,1,1,0])
  sign.textContent='点空地开叉车 · 拖动转向 · 物资 '+coins+'/3'
  body.innerHTML=`<small>五上数学 · 观察物体　完成 ${book.done.length} / 12</small>
  ${btn('m'+(suggested<0?(book.practice[0]??11):suggested),suggested<0?(book.practice.length?'再练 · '+missions[book.practice[0]][0]:'换一张调度单 →'):(book.practice.includes(suggested)?'再试一次 · ':'接任务 · ')+missions[suggested][0],true)}
  <details><summary>航程与复习记录 ▾</summary>${missions.map(([name],i)=>btn('m'+i,(i+1)+' · '+name+'　'+(book.practice.includes(i)?'再练':book.done.includes(i)?'✓ 完成':'待探索'))).join('')}<p>完成代表任务通过。看过演示或需要重试的任务会安排再练。第 12 关单独记录无模型首答。</p><p>独立调度首答正确 ${book.records[11]?.first||0} / ${book.records[11]?.tries||0}</p></details>${warning}`
 }
 function start(i){
  root.parentNode.parentNode.scrollTop=0
  t=task(i,book.variant);free=false;finished=help=attempted=review=split=false;add=1;field=0
  b=t.start.slice();ink=silhouette(t.a,t.dirs[0]).map(()=>0);values=['','']
  root.className=t.type==='exam'?'exam':'job';header((i+1)+' · '+t.name);sceneStory(harborBeats[i],'第 '+(i+1)+' 幕')
  game.look('立体');game.paint(b);sign.textContent=t.title
  draw();root.parentNode.parentNode.scrollTop=0
 }
 function pick(i){
  if(free||finished||!['build','min','max','other','add','remove'].includes(t.type))return
  if(t.dirs.includes('上')&&!t.a[i]){sign.textContent='上面图这里是空位，换个格子试试。';return}
  if(b[i]+add<0||b[i]+add>3){sign.textContent='每格能堆 0 到 3 箱。用加减键切换。';return}
  b[i]+=add;game.paint(b,split,i);sign.textContent=t.title;draw()
 }
 function plans(){
  return row([...t.dirs].map(k=>{
   const w=k==='上'?t.a.length/2:project(t.a,k).length
   const ok=equal(project(t.a,k),project(b,k))
   return `<div>${k}面${pixels(silhouette(t.a,k),w)}${['exam','count'].includes(t.type)?'':ok?'✓ 相符':'待调整'}</div>`
  }).join(''))
 }
 function numeric(){
  const exam=t.type==='exam'
  return row((exam?['最少','最多']:['一共']).map((v,i)=>btn('field'+i,v+' '+(values[i]||'＿')+' 箱',i===field)).join(''))+
   '<div class="digits">'+[1,2,3,4,5,6,7,8,9,0].map(n=>btn('num'+n,n)).join('')+btn('erase','删除')+btn('check','提交',true)+'</div>'
 }
 function draw(message=''){
  const {type,a,dirs}=t,w=a.length/2,exam=type==='exam',num=exam||type==='count'
  const views=row(['立体','前','上','右','左'].map(k=>btn('cam'+k,k)).join('')+btn('split',split?'合拢':'分层'))
  let content=''
  if(exam)content='<p>'+t.title+'</p>'
  if(!exam||review)content+=views
  if(type!=='draw')content+=plans()
  if(!finished){
   if(type==='draw'){
    const width=dirs==='上'?w:project(a,dirs).length
    content+='<small>点格子画'+dirs+'面图，重复点可擦掉。'+(dirs==='右'?'左边对应前排。':'')+'</small>'+pixels(ink,width,true)
   }else if(num)content+=numeric()
   else content+=`<div class="hr"><div><small>后排</small><div class="pad" style="grid-template-columns:repeat(${w},1fr)">${b.map((n,i)=>btn('put'+i,dirs.includes('上')&&!a[i]?'×':n||'·',n>0)).join('')}</div><small>前排 ↑</small></div><div><b>已装 ${count(b)} 箱</b>${row(btn('plus','＋',add===1)+btn('minus','－',add===-1))}${btn('reset','还原')}</div></div>`
   if(!exam)content+=row(btn('hint','听提示')+(num?'':btn('check','核对货单',true)))
  }
  if(message)content+='<div class="cargoMsg" role="status">'+message+'</div>'
  if(finished){
   if(exam)content+=row(btn('low','看最少搭法')+btn('high','看最多搭法'))
   content+=row(btn('again',exam?'换图再测':'独立重做')+btn(t.i===11?'free':'m'+(t.i+1),t.i===11?'回码头':'下一任务 →',true))
  }
  body.innerHTML=content+warning
 }
 function check(){
  if(finished)return
  const {i,a,type,dirs,lo,hi}=t,exam=type==='exam'
  if((exam&&values.includes(''))||(type==='count'&&!values[0])){
   field=values.indexOf('');draw('先填完数量，再提交。');return
  }
  const error=judge(t,b,type==='draw'?ink:values)
  const record=book.records[i]??={first:0,tries:0}
  if(!attempted){record.tries++;if(!error&&!help)record.first++}
  if(error||help||attempted)book.practice=[...new Set([...book.practice,i])]
  else book.practice=book.practice.filter(x=>x!==i)
  if(!error)book.done=[...new Set([...book.done,i])]
  attempted=true
  if(exam)book.variant=(book.variant+1)%4
  save()
  if(exam){
   finished=true;if(!error)sceneStory(arc.end,'最终救援完成');else sceneStory('还差最后一次独立调度，先看清两种装法，稍后再试。','终幕复盘')
   const base=a.filter(Boolean).length
   draw((error||'首答正确，货轮可以出发了！')+`<br>底层 ${base} 箱。每列只加高一摞，最少 ${base}＋${count(lo)-base}＝${count(lo)} 箱。每个位置都加到本列上限，最多 ${base}＋${count(hi)-base}＝${count(hi)} 箱。`)
  }else if(error){
   const correction=type==='count'?' 共 '+count(a)+' 箱。':type==='draw'?' 正确轮廓'+pixels(silhouette(a,dirs),dirs==='上'?a.length/2:project(a,dirs).length):''
   sign.textContent=error;draw(error+correction+' '+t.hint)
  }else{
   finished=true;sign.textContent='✓ 货单已验收';sceneStory(i===11?arc.end:'本幕已经完成。'+harborBeats[Math.min(11,i+1)],'故事推进')
   draw('完成！'+t.hint+(book.practice.includes(i)?' 这次有帮助，稍后再独立试一次。':''))
  }
  body.querySelector('.cargoMsg')?.scrollIntoView({block:'nearest'})
 }
 root.onclick=e=>{
  const k=e.target.closest('[data-act]')?.dataset.act
  if(!k)return
  if(k==='exit'){game.close();exit();return}
  if(k==='free')return roam()
  if(/^m\d+$/.test(k))return start(+k.slice(1))
  if(free)return
  if(k==='again')return start(t.i)
  if(k==='check')return check()
  if(k.startsWith('put'))return pick(+k.slice(3))
  if(k.startsWith('cam')){split=false;game.paint(b);game.look(k.slice(3));return draw()}
  if(k==='split'){split=!split;game.look('立体');game.paint(b,split);return draw()}
  if(k==='hint'){help=true;sign.textContent=t.hint;return draw(t.hint)}
  if(k==='low'||k==='high'){
   review=true;root.className='job';b=t[k==='low'?'lo':'hi'].slice()
   sign.textContent=(k==='low'?'最少':'最多')+' '+count(b)+' 箱'
   game.paint(b,split);game.look('立体');root.parentNode.parentNode.scrollTop=0
  }
  if(k==='reset'){b=t.start.slice();game.paint(b,split);sign.textContent=t.title}
  if(k==='plus'||k==='minus')add=k==='plus'?1:-1
  if(k.startsWith('ink'))ink[+k.slice(3)]^=1
  if(k.startsWith('field'))field=+k.slice(5)
  if(k.startsWith('num'))values[field]=(values[field].length>=2?'':values[field])+k.slice(3)
  if(k==='erase')values[field]=values[field].slice(0,-1)
  draw()
 }
 roam()
}
