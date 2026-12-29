import {voyage} from './isles-view.js?v=sea1'
import {islands,routes,subjects,job,money} from './isles-rules.js?v=sea1'
import {isResting} from './rest.js'
const button=(op,label,cl='')=>`<button class="${cl}" data-do="${op}">${label}</button>`
const key='startrail.isles.5a.1'
export function isles(sheet,exit,start=0){
 let log={},warn='',u=0,t,x,help,done,review,attempt,trial,draws,token=0
 try{log=JSON.parse(localStorage.getItem(key))||{};if(typeof log!=='object'||Array.isArray(log))log={}}catch{}
 const record=(n,i)=>log[n+'-'+i]||{}
 const passed=(n,i)=>!!record(n,i).wins
 function save(){try{localStorage.setItem(key,JSON.stringify(log))}catch{warn='存储不可用，进度仅本次有效。'}}
 sheet('<div id="isles"><header></header><div class="brief"></div><canvas aria-label="点海面航行，点岛靠岸。任务中可拖动视角"></canvas><div class="legend"></div><section></section><div role="status"></div><footer></footer></div>','port')
 const root=document.getElementById('isles'),$=s=>root.querySelector(s),body=$('section'),msg=$('[role=status]')
 const game=voyage($('canvas'),touch)
 function layout(title,brief){
  $('header').innerHTML=button('exit','‹ 地图')+'<strong>'+title+'</strong>'+button('home','航海图')
  $('.brief').textContent=brief
  root.parentNode.parentNode.scrollTop=0
  $('footer').innerHTML='';msg.textContent=warn
 }
 function home(n=0){
  token++;t=null;u=n
  layout(n?islands[n-1]:'七岛航线',n?`第${n}单元 · ${subjects[n-1]}　选一项委托，随时可以换岛。`:'轻点海面开船，点岛靠岸。也可以直接选下面的航线。')
  game.map(passed)
  $('.legend').textContent='从上到下、从左到右为第 1～7 岛。每颗金灯代表完成一项委托。'
  body.innerHTML='<div class="choices">'+(n?routes[n-1].map((name,i)=>{
   const r=record(n,i)
   return button('go'+i,name+'<small>'+(r.solo?'✓ 独立完成过':r.wins?'已练习 · 再独立试试':'第 '+(i+1)+' 项')+'</small>')
  }):islands.map((name,i)=>button('isle'+(i+1),(i+1)+' · '+name+'<small>'+subjects[i]+'　'+routes[i].filter((_,j)=>passed(i+1,j)).length+'/4</small>'))).join('')+'</div>'
  if(n)$('footer').innerHTML=button('home','返回全部航线')
 }
 function load(i,v=record(u,i).next||0){
  token++;t=job(u,i,v);x=t.controls.map(c=>c.start)
  done=review=attempt=false;help=!!record(u,i).assisted;draws=[0,0,0];trial=''
  layout(routes[u-1][i],t.goal)
  paint()
 }
 function touch(a,b){
  if(!t)return home(a)
  if(done)return
  const i=t.i
  if(u===1&&(i===0||i===2)){
   x=[Math.round(a/1.48)+(i?0:3),(i?3:2)+Math.round((i?-b:b)/1.48)]
   x=x.map((n,j)=>Math.max(t.controls[j].min,Math.min(t.controls[j].max,n)))
  }else if(u===1){
   x[0]=((Math.round(Math.atan2(a,b)*t.dir*6/Math.PI)+12)%12)*30
  }else if(u===2&&i!==3){
   if((i===2||i===1)&&a<0)return
   x[i===2?0:a<0?0:1]=Math.max(0,Math.min(8,Math.round(b+4)))
  }else if(u===3){
   const k=Math.round(a/.8+7.5),j=Math.round((-b-3.28)/.66)
   if(k<0||k>15||j<0||j>2)return
   x[0]=j*16+k+1
  }else if(u===6&&(i===1||i===3)){
   const col=Math.round(a/(i===1?1.12:3)+(i===1?5.5:1.5)),row=Math.round(i===1?(3.14-b)/3.24:1.5-b/2.3)
   if(col<0||col>=(i===1?12:4)||row<0||row>=(i===1?3:4))return
   x[0]=i===1?1+row*12+col:t.a+row*4+col
  }else return
  changed()
 }
 function legend(){
  const {a,b,i,total}=t,[n,m,g]=x
  if(u===1)return ['点格子移动，绿色是泊位。','点表盘转向，金色是起点。','从上往下数行，点右侧放标。','点钟面拨针，每大格 30°。'][i]
  if(u===2)return ['点左右两列调柱高。','蓝柱固定，右边橙柱可以点。','每组左蓝右橙。点右组调蓝柱。','左塔 '+(a-2+n)+' 格，右塔 '+(a+2-n)+' 格。'][i]
  if(u===3)return (review?['金色三角左右移动，底和高不变。','补上金色部分，面积翻倍。','金色是倒放的副本，拼好后面积翻倍。','红色是要扣除的缺口。'][t.i]:'绿色是原地块，虚线是垂直高。')+'点下方三排格子备料。'
  if(u===4)return '绿条为目标，金条为当前'+['付款','分装总量','装桶总量','总运力'][i]+' '+money([n,n*b,n*a,n*a][i])+[' 元',' 升',' 升',' 吨'][i]
  if(u===5)return '已放 '+(n+m+g)+' / '+a+'　'+(trial||'调整配比后可放回试抽。')
  if(u===6){
   if(i===1)return '每行 12 秒，蓝灯在上，红灯在下。点灯选时刻。'
   if(i===3)return '左上从 '+a+' 开始，每行 4 辆。点车选编号。'
   return (i===0?'每条金线切一刀。':'每组给每辆车各分一块。')+'上排余 '+a%n+'，下排余 '+b%n+'。'
  }
  return '绿为目标，金为机器输出，负数显红。'+n+'x'+(m?'＋'+m:'')+' → '+[1,2,3].map(k=>n*k+m).join('、')
 }
 function paint(){
  game.draw(t,x,review)
  $('.legend').textContent=legend()
  body.innerHTML=t.controls.map((c,k)=>{
   const label=c.name+' '+(c.cents?money(x[k]):x[k])+c.unit
   const step=c.cents?[100,10,1]:[c.step]
   const adjust=(d)=>button('add:'+k+':'+d,(d>0?'＋':'−')+(c.cents?money(Math.abs(d)):Math.abs(d)))
   return '<div class="dial">'+(c.cents?'<strong>'+label+'</strong>':'')+'<div class="line">'+step.map(d=>adjust(-d)).join('')+(c.cents?'':'<strong>'+label+'</strong>')+step.slice().reverse().map(adjust).join('')+'</div></div>'
  }).join('')
  if(done)body.innerHTML='<strong>✓ 委托完成 · '+(help||attempt?'练习通过':'首次独立通过')+'</strong>'
  else body.innerHTML+='<div class="line">'+(u===5?button('draw','试抽十次'):u===6&&t.i===1?button('play','逐秒亮灯'):'')+button('hint','看提示')+button('submit','交付','launch')+'</div>'
  $('footer').innerHTML='<div class="line">'+button('jobs','‹ 选任务')+button('resetCam','正视')+(done?button('more','换组数据','launch'):button('redo','重来'))+'</div>'
 }
 function changed(){
  token++;trial='';draws=[0,0,0];review=false;msg.textContent=warn;paint()
 }
 function submit(){
  token++
  const r=record(u,t.i)
  if(!t.check(x)){
   attempt=help=review=true
   if(!r.misses)r.misses=0
   r.assisted=true;r.misses++;log[u+'-'+t.i]=r;save()
   msg.textContent=t.hint+' '+t.why+' 可行方案：'+t.answer.map((v,k)=>t.controls[k].name+' '+(t.controls[k].cents?money(v):v)+t.controls[k].unit).join('、')+'。照着调整后再交付。'
  }else{
   done=review=true
   r.assisted=false;r.wins=(r.wins||0)+1;r.next=(t.v+1)%4
   if(!attempt&&!help)r.solo=(r.solo||0)+1
   log[u+'-'+t.i]=r;save()
   msg.textContent=t.why+' '+(help?'换组数据再独立试试。':'')+warn
  }
  paint()
 }
 root.onclick=e=>{
  const op=e.target.closest('button')?.dataset.do
  if(!op||isResting())return
  if(op==='exit'){token++;game.close();return exit()}
  if(op==='home')return home()
  if(op==='jobs')return home(u)
  if(op.startsWith('isle'))return home(+op.slice(4))
  if(op.startsWith('go'))return load(+op.slice(2))
  if(!t)return
  if(op==='resetCam')return game.reset()
  if(op==='more')return load(t.i,(t.v+1)%4)
  if(done)return
  if(op==='redo'){x=t.controls.map(c=>c.start);return changed()}
  if(op==='hint'){
   help=true;log[u+'-'+t.i]={...record(u,t.i),assisted:true};save()
   if(u===3){review=true;paint()}
   msg.textContent=t.hint;return
  }
  if(op==='submit')return submit()
  if(op==='draw'){
   if(x[0]+x[1]+x[2]!==t.a){msg.textContent='先把空位都装满，再试抽。';return}
   for(let k=0;k<10;k++){const n=Math.random()*t.a;draws[n<x[0]?0:n<x[0]+x[1]?1:2]++}
   trial='累计 红 '+draws[0]+' 蓝 '+draws[1]+' 金 '+draws[2];return paint()
  }
  if(op==='play'){
   help=true;log[u+'-'+t.i]={...record(u,t.i),assisted:true};save()
   const stamp=++token
   let j=1
   const tick=()=>{
    if(stamp!==token||!root.isConnected||isResting())return
    x[0]=j;paint();msg.textContent='第 '+j+' 秒 · '+(j%t.a?'':'蓝亮 ')+(j%t.b?'':'红亮')
    if(++j<=36)setTimeout(tick,520)
   }
   tick();return
  }
  if(op.startsWith('add:')){
   const [,k,d]=op.split(':'),c=t.controls[k],v=x[k]+Number(d)
   if(v<c.min||v>c.max){msg.textContent='已到调节边界，试试另一方向或更小的步长。';return}
   if(u===5&&x.reduce((p,q)=>p+q)+Number(d)>t.a){msg.textContent='没有空位了，先取出一颗再换颜色。';return}
   x[k]=v;changed()
  }
 }
 home(start)
}
