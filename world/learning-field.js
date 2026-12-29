// Field operation uses the SAME task state and checker as the review workbench.
// No new renderer, save key, or answer gate: the models live in the original world.
import {initial,check,shuffle} from './learning-rules.js?v=learn4'
import {makeProp} from './learning-props.js?v=learn4'
import {isResting} from './rest.js'
import {say,hush} from './listen.js'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const colors=[0x54d9c6,0x6ca8ff,0xffbd63,0xe478a9,0xb6ed75,0xae9bfb]
import {fieldLabels,fieldChange,fieldPair} from './learning-field-rules.js?v=learn4'
export function field(W,root,t,arc,index,variant,arrived,commit,complete,total){
 const T=W.THREE,labels=fieldLabels(t),ids=t.kind==='dial'?labels.map((_,i)=>i):shuffle(labels.length,1793+index*47+variant*211), pages=Math.ceil(ids.length/6)
 const shell=document.createElement('section');shell.className='sx-field';root.append(shell)
 const markers=document.createElement('div');markers.className='sx-markers';root.append(markers)
 const group=new T.Group();W.scene.add(group)
 const formation=[...arc.id].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,index)%3
 const geometries={box:new T.BoxGeometry(),gem:new T.OctahedronGeometry(.5),sphere:new T.SphereGeometry(.5,12,8),cone:new T.ConeGeometry(.5,1,8),cyl:new T.CylinderGeometry(.5,.5,1,16),torus:new T.TorusGeometry(.5,.1,8,18)},mats=new Map()
 const proj=new T.Vector3(),ray=new T.Raycaster(),hits=[],models=[]
 let x=initial(t),page=0,sel=-1,assisted=false,finished=false,closed=false,working=false,mode=1,note='',audioToken=0
 function part(p,k,c,a,b,z,w,h,d){
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.67}))
  const o=new T.Mesh(geometries[k]||geometries.box,mats.get(c));o.position.set(a,b,z);o.scale.set(w,h,d);p.add(o);return o
 }
 function clear(){group.clear();hits.length=models.length=0;markers.innerHTML=''}
 function title(i){
  if(t.kind==='dial')return labels[i]+' · '+x[i]
  if(t.kind==='pair')return labels[i]+(x[i]>=0?' ✓ '+t.pairs[x[i]][1]:'')
  return (x.includes(i)?(t.kind==='sequence'?(x.indexOf(i)+1)+' · ':'✓ '):'')+labels[i]
 }
 function build(){
  clear()
  for(const [k,i] of ids.slice(page*6,page*6+6).entries()){
   const z=formation===0?-15-Math.floor(k/2)*3.2:formation===1?-14-k*1.7:-15-Math.floor(k/2)*3.0-(k%2?.6:0),side=(k%2?1:-1)*(formation===2&&Math.floor(k/2)%2?-1:1),pos=new T.Vector3(W.pathX(z)+side*Math.min(W.wide()*(formation===1?.3:.48),1.7),0,z);pos.y=W.height(pos.x,z)
   const g=new T.Group();g.position.copy(pos);group.add(g);const c=colors[i%colors.length],selected=t.kind==='pair'?x[i]>=0:x.includes(i)&&t.kind!=='dial'
   const tile=part(g,'box',selected?0xffde86:0x30586c,0,.12,0,1.48,.24,1.48)
   const prop=new T.Group();prop.position.y=.25;prop.scale.setScalar(1.65);g.add(prop)
   makeProp(prop,t.kind==='dial'?(t.icons?.[i]||labels[i]):labels[i],arc,part,c)
   if(t.kind==='dial'){
    // Scale a physical stack by the current quantity. Tens are bigger bundles.
    const bundles=Math.floor(x[i]/10),ones=x[i]%10
    for(let j=0;j<Math.min(bundles,12);j++)part(g,'box',c,(j%4-1.5)*.31,.36+Math.floor(j/4)*.27,.52,.28,.24,.48)
    for(let j=0;j<ones;j++)part(g,'sphere',0xffda81,(j%3-1)*.30,.38+Math.floor(j/3)*.26,-.48,.24,.24,.24)
   }
   if(selected){const r=part(g,'torus',0xffd366,0,.13,0,1.7,1.7,1);r.rotation.x=-Math.PI/2}
   g.traverse(o=>{if(o.isMesh){o.userData.field=i;hits.push(o)}})
   const b=document.createElement('button');b.dataset.field=i;b.textContent=title(i);b.className=selected?'sx-selected':'';markers.append(b)
   b.onclick=()=>visit(i);models.push({i,g,b,pos})
  }
 }
 function draw(rebuild=true){
  if(rebuild)build()
  const progress=t.kind==='dial'?labels.map((_,i)=>title(i)).join(' / '):t.kind==='pair'?x.filter(n=>n>=0).length+' / '+x.length+' 处送达':x.length+' 件'+(t.kind==='sequence'?' · '+x.map(i=>labels[i]).join(' → '):'')
  const bt=(a,s,disabled=false)=>'<button data-fieldact="'+a+'" '+(disabled?'disabled':'')+'>'+esc(s)+'</button>'
  const items=ids.slice(page*6,page*6+6).map(i=>bt('item:'+i,title(i),working||finished))
  const pair=t.kind==='pair'&&sel>=0&&!finished?'<div class="sx-field-labels"><b>'+esc(labels[sel])+' · 选择交付物</b>'+shuffle(t.pairs.length,851+index*13).map(j=>bt('label:'+j,t.pairs[j][1],working)).join('')+'</div>':''
  shell.innerHTML='<div class="sx-field-title"><b>'+esc(t.goal)+'</b><span>'+esc(progress)+'</span></div>'+(t.stock!==undefined?'<small>剩余物资 '+(t.stock-x.reduce((a,b)=>a+b,0))+'</small>':'')+'<div class="sx-field-items">'+items.join('')+'</div>'+pair+'<div class="sx-field-buttons">'+(pages>1?bt('prev','‹',page===0||working)+esc((page+1)+'/'+pages)+bt('next','›',page===pages-1||working):'')+(t.kind==='dial'&&!finished?bt('mode',mode>0?'装入 ＋':'取回 −',working)+bt('ten','整十 '+(mode>0?'＋':'−'),working||sel<0):'')+(!finished?bt('hint','向导提示',working)+bt('reset','重整',working)+bt('listen','🔊 听指令',working)+bt('submit','交付',working):bt('complete',index+1===total?'返回故事地图':'继续下一幕'))+'</div><small role="status">'+esc(note||'点击现场模型，名将会走过去执行。')+'</small>'
 }
 function visit(i,delta=mode){
  if(working||finished||closed||isResting())return
  const model=models.find(m=>m.i===i);if(!model)return
  working=true;sel=i;note='正在前往 '+labels[i];draw(false)
  arrived(model.pos,()=>{if(closed)return;working=false
   if(t.kind!=='pair'){const nx=fieldChange(t,x,i,delta);note=nx===x&&t.kind==='dial'?'物资不足或已到容量限制。':'已处理：'+labels[i];x=nx}
   else note='为 '+labels[i]+' 选择正确的交付物。'
   draw()
  })
 }
 const click=e=>{
  const op=e.target.closest('[data-fieldact]')?.dataset.fieldact;if(!op||closed||isResting())return
  if(op==='complete'&&finished)return complete()
  if(finished||working)return
  if(op.startsWith('item:'))return visit(+op.slice(5))
  if(op.startsWith('label:')&&sel>=0){x=fieldPair(t,x,sel,+op.slice(6));note='已送达 '+labels[sel];sel=-1;return draw()}
  if(op==='mode'){mode=-mode;return draw(false)}
  if(op==='ten'&&sel>=0)return visit(sel,mode*10)
  if(op==='prev'||op==='next'){page=Math.min(pages-1,Math.max(0,page+(op==='next'?1:-1)));sel=-1;return draw()}
  if(op==='reset'){x=initial(t);sel=-1;note='重新整理物品，不扣分。';return draw()}
  if(op==='hint'){assisted=true;commit(null,x,true);note=t.why;return draw(false)}
  if(op==='listen'){const token=++audioToken;say({tts:t.goal,ttsLang:/^[a-z]/i.test(t.goal)?'en-US':'zh-CN'}).then(ok=>{if(!closed&&token===audioToken&&!isResting()){note=ok?'朗读结束。':'播放失败，仍可继续探索。';draw(false)}});return}
  if(op==='submit'){const ok=check(t,x);commit(ok,x,assisted);if(ok){finished=true;note='委托完成！ '+t.why+(index+1===total?' '+arc.end:'')}else{assisted=true;note='还需要调整。 '+t.why+' 不扣分，可以再试。'}draw()}
 }
 shell.addEventListener('click',click)
 const canvas=W.renderer.domElement
 function hit(e){if(working||closed||finished||isResting())return;const r=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},W.camera);const h=ray.intersectObjects(hits,false)[0];if(h)visit(h.object.userData.field)}
 canvas.addEventListener('click',hit);draw()
 return {active:true,tick(){
  const w=innerWidth,h=innerHeight
  for(const {g,b} of models){proj.copy(g.position);proj.y+=1.9;proj.project(W.camera);b.hidden=proj.z>1||Math.abs(proj.x)>.94||Math.abs(proj.y)>.88;if(!b.hidden){b.style.left=(proj.x*.5+.5)*w+'px';b.style.top=(-proj.y*.5+.5)*h+'px'}}
 },close(){closed=true;hush();canvas.removeEventListener('click',hit);shell.remove();markers.remove();group.removeFromParent();Object.values(geometries).forEach(g=>g.dispose());mats.forEach(m=>m.dispose())}}
}
