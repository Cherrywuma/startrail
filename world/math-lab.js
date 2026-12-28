// 五上数学实验室。每行从左到右，第一行在后，底面每格记录柱高。
export const topics=['数积木','从正面看','从上面看','从左面看','照图搭建','比较两个方向','最少几块','平移','条形统计图','三角形','平行四边形','梯形','小数乘法','可能性','因数','用字母表示数量关系']
const sum=a=>a.reduce((s,x)=>s+x,0),cells=f=>Array.from({length:9},(_,i)=>f(i))
export function views(a){
 const high=k=>cells(i=>+(Math.max(...a.filter((_,j)=>k(j)===i%3))>=3-Math.floor(i/3)))
 return [high(j=>j%3),a.map(x=>+!!x),high(j=>Math.floor(j/3))]
}
const names=['正面','上面','左面']
const svg=(w,h,v)=>`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${v}</svg>`
function prints(a){
 return '<div class="mlviews">'+views(a).map((v,i)=>`<div>${names[i]}${svg(60,60,v.map((x,j)=>`<rect x="${j%3*20}" y="${Math.floor(j/3)*20}" width="19" height="19" rx="2" fill="${x?'#54e3cf':'#283d62'}"/>`).join(''))}</div>`).join('')+'</div>'
}
export function question(t,seed){
 let s=Math.imul(seed,2654435761)
 const rnd=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s/4294967296*n)}
 const a=cells(()=>0)
 let pos=4
 for(let j=0;j<5+rnd(4);j++){
  a[pos]=1+rnd(3)
  const adjacent=[pos-3,pos+3,pos%3?pos-1:-1,pos%3<2?pos+1:-1].filter(i=>i>=0&&i<9);pos=adjacent[rnd(adjacent.length)]
 }
 a[4]=2+rnd(2)
 const v=views(a),[f,u,l]=v.map(sum),levels=[1,2,3].map(z=>a.filter(x=>x>=z).length)
 const q=(title,answer,steps,art='')=>({title,answer,steps,art,a})
 if(t===0)return q('搭这个物体一共用了几块小正方体？',sum(a),['从底向上，一层一层数。看不见的底层也要算。','各层块数相加，'+levels.join(' ＋ ')+' ＝ '+sum(a)+'（块）。'])
 if(t>0&&t<4){
  const h=[0,1,2].map(i=>[Math.max(...a.filter((_,j)=>j%3===i)),u,Math.max(...a.slice(i*3,i*3+3))][t-1])
  return q('从'+names[t-1]+'看，看到的平面图形有几个小正方形？',sum(v[t-1]),t===2?['俯视时，同一柱的积木只露出一个顶面。','数底板上放了积木的格子，共 '+u+' 格。']:['视线重叠时，只取最高的一柱。', (t===1?'按左、中、右':'按后、中、前')+'数高度，'+h.join(' ＋ ')+' ＝ '+sum(h)+'（格）。'])
 }
 if(t===4)return q('按三张目标图搭积木。三面都对就算成功。',null,['先照上面图，每个亮格放一块。','再看正面每列和左面每行的最高处，逐格补高。答案可能不止一种。'],prints(a))
 if(t===5)return q('正面图和左面图的格数相差多少？',Math.abs(f-l),['从两面分别看，重叠部分只数一次。','正面 '+f+' 格，左面 '+l+' 格，大数减小数得 '+Math.abs(f-l)+' 格。'])
 if(t===6){
  const b=a.map(x=>+!!x)
  for(let j=0;j<3;j++)b[b.findIndex((x,i)=>x&&i%3===j)]=Math.max(...a.filter((_,i)=>i%3===j))
  return {...q('保持正面图和上面图不变，最少需要几块？',sum(b),['先铺满上面图的 '+u+' 个亮格。','每列只加高一柱到正面图要求的高度，再添 '+(sum(b)-u)+' 块。合计 '+sum(b)+' 块。']),solution:b}
 }
 const x=3+rnd(6),y=2+rnd(5),z=x+2+rnd(4)
 const draw=g=>svg(300,120,'<g fill="#68decf" stroke="#cffbf9" stroke-width="1.4">'+g+'</g>')
 const label=(x,y,str)=>`<text x="${x}" y="${y}" fill="white" stroke="none" text-anchor="middle" font-size="14">${str}</text>`
 if(t===7)return q('小旗向右平移了几格？每条竖线相隔一格。',x,['找两面旗的同一个点，例如旗杆底端。','从起点数到终点，数间隔，共 '+x+' 格。'],draw(cells(i=>`<path opacity=".4" d="M${22+i*30} 12v94"/>`).join('')+`<path opacity=".45" d="M22 96V26l26 14-26 14"/><path d="M22 96V26l26 14-26 14"><animateTransform attributeName="transform" type="translate" values="0 0;${x*30} 0" dur="1.6s" fill="freeze"/></path>`))
 if(t===8)return q('两个小组一共读了多少本书？',x+y,['读柱顶的数字，单位都是本。',x+' ＋ '+y+' ＝ '+(x+y)+'（本）。'],draw([x,y].map((n,i)=>`<rect x="${78+i*100}" y="${96-n*9}" width="42" height="${n*9}"/>`+label(99+i*100,90-n*9,n)+label(99+i*100,114,(i+1)+'组')).join('')))
 if(t<12){
 const w=t===9?0:t===10?x:z,h=y*11,b=x*14,d=w*14,p=130-b/2
 const answer=(x+w)*y/2
 const shape=`M0 0H${b}L${24+d} -${h}H24Z`
 const art=draw(`<g transform="translate(${p} 94)"><path d="${shape}" fill-opacity=".45"/><path d="M24 0V-${h}" stroke-dasharray="4 3" stroke="#ffc451"/>${label(b/2,18,x)}${label(10,4-h/2,y)}${w?label(24+d/2,-h-5,w):''}</g>`)
 const copy=svg(480,140,`<g transform="translate(25 115)"><path d="${shape}" fill="#50d5c5"/><g transform="translate(${24+b+d} -${h}) rotate(180)"><path d="${shape}" fill="#ffbf5a"><animateTransform attributeName="transform" type="translate" from="-70 0" to="0 0" dur="1.3s" fill="freeze"/></path></g></g>`)
 return {...q(topics[t]+'的底和高如图（虚线是高，单位厘米），面积是多少平方厘米？',answer,[t===10?'底乘对应的垂直高度，斜边不能当高。':'把两个一样的图形拼成平行四边形，再取一半。', (t===11?'（'+z+' ＋ '+x+'）':x)+' × '+y+(t===10?'':' ÷ 2')+' ＝ '+answer+'（平方厘米）。'],art),demo:t===10?'':copy}
 }
 if(t===12)return q('每支笔 '+x/10+' 元，买 '+y+' 支需要多少元？',x*y/10,['先把元换成角，每支 '+x+' 角。',x+' × '+y+' ＝ '+x*y+' 角，除以 10 得 '+x*y/10+' 元。'],draw(Array.from({length:y},(_,i)=>`<rect x="${40+i*40}" y="20" width="12" height="75" rx="5"/>`).join('')))
 if(t===13)return q('袋中只有同样大小的红、蓝球。再放几个蓝球，摸到两种颜色的可能性相等？',z-y,['两种球的数量要相同。','红球 '+z+' 个，蓝球 '+y+' 个，相差 '+(z-y)+' 个。'],draw([z,y].map((n,i)=>label(18,42+45*i,i?'蓝':'红')+Array.from({length:n},(_,j)=>`<circle cx="${40+j*20}" cy="${38+i*45}" r="8" fill="${i?'#41adff':'#ff786b'}"/>`).join('')).join('')))
 if(t===14){
 const n=x*y,r=Array.from({length:n},(_,i)=>i+1).filter(i=>n%i===0)
 return q(n+' 有几个不同的正因数？',r.length,['从 1 开始找能整除它的数，一对一对找，重复的只算一次。',r.join('、')+'，一共 '+r.length+' 个。'],draw(Array.from({length:n},(_,i)=>`<circle cx="${55+i%x*23}" cy="${15+Math.floor(i/x)*17}" r="6"/>`).join('')))
 }
 return q('正方形边长为 a 厘米，当 a ＝ '+x+' 时，周长是多少厘米？',4*x,['四条边一样长，周长是 4a。','代入 a ＝ '+x+'，4 × '+x+' ＝ '+4*x+'（厘米）。'],draw('<rect x="110" y="22" width="80" height="80" fill-opacity=".25"/>'+label(150,16,'a')))
}

// 正交投影。可见面按中心深度从远到近绘制，透明底板单独处理。
export function scene(a,yaw,pitch,layers,gap){
 const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(pitch),v=Math.sin(pitch)
 const project=([x,y,z])=>[164+35*(x*c-y*s),110+35*((x*s+y*c)*v-(z-1.5)*u),(x*s+y*c)*u+z*v]
 const faces=[]
 function face(points,color,base=false){
  const p=points.map(project)
  faces.push([base?-100:sum(p.map(q=>q[2]))/4,`<polygon points="${p.map(q=>q.slice(0,2).join(',')).join(' ')}" fill="${color}" stroke="#142641" stroke-width="1.3"/>`])
 }
 a.forEach((h,i)=>{
  const x=i%3-1.5,y=Math.floor(i/3)-1.5
  const square=z=>[[x,y,z],[x+1,y,z],[x+1,y+1,z],[x,y+1,z]]
  face(square(0),'#36496b',true)
  for(let k=0;k<Math.min(h,layers);k++){
   const z=k*(1+gap),X=x+(s>0?1:0),Y=y+(c>0?1:0)
   if(v>.001)face(square(z+1),['#8ff3e1','#ffda85','#bbadff'][k])
   if(Math.abs(s*u)>.001)face([[X,y,z],[X,y+1,z],[X,y+1,z+1],[X,y,z+1]],['#177c99','#b8642d','#6650b8'][k])
   if(Math.abs(c*u)>.001)face([[x,Y,z],[x+1,Y,z],[x+1,Y,z+1],[x,Y,z+1]],['#37bcb9','#f6a542','#9373df'][k])
  }
 })
 return svg(328,220,faces.sort((a,b)=>a[0]-b[0]).map(f=>f[1]).join(''))
}
const key='startrail:5a:math:lab:1'
const btn=(id,label)=>`<button type="button" data-op="${id}">${label}</button>`
export function openLab(page,back,more){
 page('train','<section id="ml"></section>')
 const el=document.getElementById('ml')
 let mistakes=[],warning=''
 try{mistakes=JSON.parse(localStorage.getItem(key)||'[]').filter(([t,n])=>topics[t]&&Number.isInteger(n))}catch{mistakes=[]}
 function persist(){try{localStorage.setItem(key,JSON.stringify(mistakes))}catch{warning='本机暂时无法保存错题，请先在本页重练。'}}
 function show(html,act){
  el.innerHTML=html
  el.onclick=e=>{const b=e.target.closest('[data-op]');if(b)act(b.dataset.op)}
  document.getElementById('menu').scrollTop=0
 }
 const group=(start,end)=>'<div class="mlgrid">'+topics.slice(start,end).map((name,i)=>btn(start+i,(start===7?'一二三三三四五六七'[i]+' · ':'')+name)).join('')+'</div>'
 function home(){
 show(`<div class="mlrow">${btn('back','‹ 数学地图')}<b>五上 · 专项训练</b></div>
 <div class="mlhero"><div><small>第八单元 · 观察物体</small><h2>积木实验室</h2>${btn(0,'开始数积木 →')}</div>${scene([0,2,1,0,3,0,1,1,0],-.55,.54,3,0)}</div>
 ${btn('wrong','我的专项错题 · '+mistakes.length+' 题')}
 <h3>换个方向看</h3>${group(1,7)}
 <h3>第一至七单元 · 图解母题</h3>${group(7,topics.length)}
 ${btn('more','进入原有专项题库 →')}`,op=>op==='back'?back():op==='more'?more():op==='wrong'?wrong():play(+op))
 }
 function wrong(){
 show(btn('home','‹ 专项目录')+'<h2>专项错题 · 本机</h2><p>重新独立答对后移出。'+warning+'</p>'+(mistakes.map(([t,n],i)=>btn(i,topics[t]+' · '+question(t,n).title)).join('')||'暂时没有错题。'),k=>k==='home'?home():play(...mistakes[+k]))
 }
 function play(t,n=Math.floor(Math.random()*2147483647)){
 const q=question(t,n),build=t===4,block=t<7
 let a=build?cells(()=>0):q.a.slice(),yaw=-.58,pitch=.51,layers=3,gap=0,inc=1,done=false,anim=0
 show(`<div class="mlrow">${btn('home','‹ 专项目录')}<b>${topics[t]}</b>${btn('wrong','错题 '+mistakes.length)}</div>
 <strong>${q.title}</strong>${q.art}
 ${block?`<div id="mlstage" aria-label="拖动旋转积木"></div>
 <div class="mlrow">${['立体','正面','上面','左面','还原'].map((x,i)=>btn('v'+i,x)).join('')}</div>
 <div class="mlrow">${btn('layers','逐层看')+btn('explode','拆开')+btn('run','▶ 演示')}<small id="layer"></small></div>
 <details ${build?'open':''} id="mltools"><summary>动手搭一搭 · 拖动画面可旋转</summary>
 <div class="mlrow"><div><small>后排</small><div id="mlpad"></div><small>前排 ↑ 正面看</small></div>
 <div>${btn('plus','＋ 加一块')+btn('minus','－ 减一块')+btn('clear','清空')}<small>点左边格子，数字是高度，最多 3 块</small></div></div></details>`:''}
 <form>${build?'':'<input aria-label="答案" inputmode="decimal" placeholder="填数字" autocomplete="off">'}<button type="submit">${build?'核对三面':'提交答案'}</button></form>
 <div id="mlresult" aria-live="polite"></div>
 <small>${build?'只比较三个方向的图形。':block?'可随便拆搭，提交时按原题判分。':'先独立作答，提交后看图解。'}</small>`,action)
 const $=s=>el.querySelector(s),stage=$('#mlstage'),res=$('#mlresult')
 let submitted
 function render(){
  stage.innerHTML=scene(a,yaw,pitch,layers,gap)
  $('#layer').textContent=layers===3?'全部层':'下 '+layers+' 层'
  $('#mlpad').innerHTML=a.map((x,i)=>btn('p'+i,x||'·')).join('')
  for(const k of ['plus','minus'])$('[data-op='+k+']').setAttribute('aria-pressed',String((k==='plus')===(inc===1)))
 }
 function reset(){yaw=-.58;pitch=.51;layers=3;gap=0}
 function action(k){
  clearTimeout(anim)
  if(k==='home')return home()
  if(k==='wrong')return wrong()
  if(k==='retry')return play(t,n)
  if(k==='next'){
   let seed=n
   for(let i=0;i<50;i++){seed++;const b=question(t,seed);if(block?String(b.a)!==String(q.a):b.title+b.art!==q.title+q.art)break}
   return play(t,seed)
  }
  if(k==='mine'){a=submitted.slice();reset();stage.scrollIntoView({block:'center'})}
  if(k==='solution'){a=(q.solution||q.a).slice();reset();stage.scrollIntoView({block:'center'})}
  if(k[0]==='v'){
   reset()
   if(k==='v4')a=build?(done?q.solution.slice():cells(()=>0)):q.a.slice()
   if(k==='v1'||k==='v2'||k==='v3'){
    yaw=k==='v3'?-Math.PI/2:0;pitch=k==='v2'?Math.PI/2:0
   }
  }
  if(k==='plus'||k==='minus')inc=k==='plus'?1:-1
  if(k==='clear'){reset();a.fill(0);inc=1}
  if(/^p\d$/.test(k)){const i=+k[1];a[i]=Math.max(0,Math.min(3,a[i]+inc));layers=3}
  if(k==='layers'){layers=layers%3+1;gap=0;pitch=.55}
  if(k==='explode'){gap=gap?0:.36;layers=3;pitch=.43}
  if(k==='run'){
   reset();layers=0
   const step=()=>{if(!stage.isConnected)return;layers++;render();if(layers<3)anim=setTimeout(step,950)}
   return step()
  }
  render()
 }
 if(block){
  render()
  let start
  stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,yaw,pitch]}
  stage.onpointermove=e=>{if(start&&stage.hasPointerCapture(e.pointerId)){
   yaw=start[2]+(e.clientX-start[0])*.014;pitch=Math.max(0,Math.min(Math.PI/2,start[3]+(e.clientY-start[1])*.012))
   stage.innerHTML=scene(a,yaw,pitch,layers,gap)
  }}
  stage.onlostpointercapture=()=>start=null
 }
 $('form').onsubmit=e=>{
  e.preventDefault();if(done)return
  const val=$('input')?.value.trim().normalize('NFKC').replace('。','.')
  if(!build&&!/^(?:\d+\.?\d*|\.\d+)$/.test(val)){res.textContent='先填一个数字哦。';return}
  const diff=build?views(a).map((r,i)=>String(r)===String(views(q.a)[i])?'':names[i]).filter(Boolean):[]
  const ok=build?!diff.length:Number(val)===q.answer
  submitted=a.slice();done=true;clearTimeout(anim)
  mistakes=mistakes.filter(([i,j])=>i!==t||j!==n)
  if(!ok)mistakes.unshift([t,n])
  persist()
  $('[data-op=wrong]').textContent='错题 '+mistakes.length
  $('form').hidden=true
  const example=build&&ok?a.slice():q.solution||q.a
  res.innerHTML=`<h3>${ok?'答对了！':'再看一下 · '}${build?(ok?'三面都吻合':diff.join('、')+'还不符'):'正确答案 '+q.answer}</h3>
  ${build?'<b>一种正确搭法（从后排到前排）</b>'+[0,3,6].map(i=>'<div>'+example.slice(i,i+3).join('　')+'</div>').join(''):''}
  ${q.steps.map((x,i)=>'<p>'+(i+1)+'. '+x+'</p>').join('')}${q.demo||''}
  ${block?prints(example)+btn('solution','回到模型，动手拆解示例')+(String(submitted)!==String(example)?btn('mine','看看我刚才搭的'):''):''}
  ${warning}<div class="mlrow">${btn('retry','重做原题')+btn('next','再练同类 →')}</div>`
  if(block){q.solution=example.slice();a=example.slice();reset();render()}
  res.scrollIntoView({block:'center'})
 }
 }
 home()
}
