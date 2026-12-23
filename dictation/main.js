{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],app=$('#app')
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,wait=ms=>new Promise(r=>setTimeout(r,ms))
const load=(k,d)=>{try{return JSON.parse(localStorage[k])||d}catch{return d}},store=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage[k]=JSON.stringify(v)}catch{}}
// 存档：best=每组最好成绩 wrong=每组错题 score=总分 paper=在纸上写；写到一半的存在 dictation.now
const K='dictation.v1',KN='dictation.now';let S={best:{},wrong:{},score:0,paper:false,orig:{},...load(K,{})};if(S.mine){S.orig.en8??=S.mine;delete S.mine}for(const o of[S.best,S.wrong])for(const k of['p1','p2','pk'])if('zh5'+k in o){o['zh9'+k]??=o['zh5'+k];delete o['zh5'+k]}const save=()=>store(K,S)
// 人物和战斗里选的是同一个
const who=load('arena.v1',{}).hero==='fire'?'fire':'moon',hero=()=>`<img class="hero" src="../battle/art/${who}.webp" alt="">`
const strip=s=>s.replace(/[，。]/g,'')
function items(sec){if(sec.k==='mix'){let i=0;return[...(S.orig[sec.p]?.trim()?[mineSec(sec.p)]:[]),...PACKS.find(x=>x.id===sec.p).secs].flatMap(s=>items(s).map(x=>({...x,j:x.i,sec:s.id,show:s.show||s.id==='r',i:i++})))}return sec.list.split('\n').map(l=>l.trim()).filter(Boolean).map((l,i)=>{const f=l.split('|').map(x=>x.trim()),k=sec.k
  if(k==='w')return{i,k,ans:f[0],py:f[1],line:f[2],box:1,snd:f[0]}
  if(k==='t')return{i,k,ans:f[1],q:f[0],from:f[2],box:1,snd:f[0]}
  if(k==='q')return{i,k,q:f[0],ans:f[1],en:sec.en}
  return{i,k,ans:f[0],q:f[1]||'听声音，写英语',en:1,snd:f[0],zh:f[1],both:f[2]==='2'}})}
const isEar=(p,s)=>s==='mix'||s!=='r'&&!PACKS.find(x=>x.id===p)?.secs.find(x=>x.id===s)?.show&&!!PACKS.find(x=>x.id===p)?.ear
// 课本原文由家长自己加，按单元存在本机
const mineSec=p=>({id:'mine',n:'必默：课本原文重点句',k:'e',own:1,list:S.orig[p]||''})
// 整单元综合默写：每次从各组里抽 10 题，错题记回原来那一组
const mixSec=p=>{const k=PACKS.find(x=>x.id===p);return{id:'mix',n:'整单元综合默写',k:'mix',p}}
const mixPick=p=>{const L=items(mixSec(p)).filter(x=>!x.show&&!/^(ct|c1|s\d|wr|sq)$/.test(x.sec)),r=a=>a.map(x=>[Math.random()-(((S.wrong[p+x.sec]||[]).includes(x.j))?1:0),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);const w=r(L.filter(x=>x.k==='w'||x.k==='e'&&!/[.?!]$/.test(x.ans))),t=r(L.filter(x=>x.k==='t')),e=r(L.filter(x=>x.k==='e'&&/[.?!]$/.test(x.ans))),q=r(L.filter(x=>x.k==='q'));const own=r(L.filter(x=>x.sec==='mine')).slice(0,4),o=[...own,...t.slice(0,2),...e.filter(x=>x.sec!=='mine').slice(0,4-own.length),...q.slice(0,3)];return[...w.slice(0,10-Math.min(5,o.length)),...o.slice(0,5)].map(x=>x.i)}
const find=(p,s)=>s==='mix'?mixSec(p):s==='mine'?mineSec(p):PACKS.find(x=>x.id===p)?.secs.find(x=>x.id===s)

// 声音
const au=new Audio();let tk=0
function say(it,slow){tk++;au.pause();try{speechSynthesis.cancel()}catch{}
 const f=AUDIO[it.snd];if(f){au.src=f;au.playbackRate=slow?.75:1;au.play().catch(()=>{});return}
 try{const u=new SpeechSynthesisUtterance(it.snd);u.lang='en-US';u.rate=slow?.6:.85;speechSynthesis.speak(u)}catch{}}
// 只报声音的单元：语文报词、报上句、读题目；英语有时说英文，有时说中文，容易混的两种都说
function clips(it,J){const k=it.k;if(k==='w')return[AUDIO['听写 '+it.ans]||AUDIO[it.ans]];if(k!=='e')return[AUDIO[it.snd||it.q]];const e=AUDIO[it.ans],z=AUDIO['中 '+it.zh];return(it.both?[e,z]:(it.i+(J.turn||0))%2?[z]:[e]).filter(Boolean)}
async function play(list,slow){const t=++tk;for(const f of list){if(t!==tk)return;await new Promise(go=>{au.onended=au.onerror=au.onpause=go;au.src=f;au.playbackRate=slow?.75:1;au.play().catch(go)});au.onended=au.onerror=au.onpause=null;await wait(150)}return t===tk}
let ac;function tone(f,d=.15,type='triangle',v=.13,at=0,to){try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}}

// 特效
const fx=$('#fx'),cx=fx.getContext('2d');let bits=[],on=false
const size=()=>{const d=Math.min(2,devicePixelRatio||1);fx.width=innerWidth*d;fx.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)};size();addEventListener('resize',size)
function burst(x,y,n,pow=6){if(still)return;const c=['#ffcf4a','#fff1b8','#ff8fc4','#fff'];for(let i=0;i<n;i++){const a=Math.random()*6.28,v=pow*(.3+Math.random());bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,r:4+Math.random()*6,a,l:1,c:c[i%4],d:.012+Math.random()*.012})}go()}
const ring=(x,y,c)=>{if(!still){bits.push({ring:1,x,y,r:10,l:1,c,d:.022});go()}}
function go(){if(!on){on=true;requestAnimationFrame(tick)}}
function tick(){cx.clearRect(0,0,innerWidth,innerHeight);bits=bits.filter(b=>(b.l-=b.d)>0);for(const b of bits){cx.globalAlpha=Math.min(1,b.l*1.6);if(b.ring){b.r+=16;cx.lineWidth=14*b.l;cx.strokeStyle=b.c;cx.beginPath();cx.arc(b.x,b.y,b.r,0,7);cx.stroke();continue}
 b.x+=b.vx;b.y+=b.vy;b.vy+=.13;b.a+=.1;cx.save();cx.translate(b.x,b.y);cx.rotate(b.a);if(b.t){cx.font=`700 ${b.r}px KaiTi,STKaiti,serif`;cx.fillStyle='#4a2a10';cx.fillText(b.t,0,0)}else{cx.fillStyle=b.c;for(let i=0;i<4;i++){cx.rotate(1.5708);cx.beginPath();cx.ellipse(0,-b.r*.7,b.r*.42,b.r*.75,0,0,7);cx.fill()}}cx.restore()}
 cx.globalAlpha=1;if(bits.length)requestAnimationFrame(tick);else{on=false;cx.clearRect(0,0,innerWidth,innerHeight)}}

// 书写面：box=田字格每字一格，否则是横线本。坐标统一成宽 1000，换屏幕也不变形
const cols=n=>n<=2?2:n===4?2:n<=6?3:4
function rule(g,w,h,en,box){g.clearRect(0,0,w,h);g.lineWidth=2;if(box){g.strokeStyle='#efbdb5';g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();return}
 const R=200*w/1000;for(let y=0;y<h-2;y+=R)for(const [f,c]of en?[[.12,'#d7dcea'],[.4,'#a9b6d6'],[.68,'#e58a80'],[.96,'#d7dcea']]:[[.96,'#e7a9a0']]){g.strokeStyle=c;g.beginPath();g.moveTo(0,y+R*f);g.lineTo(w,y+R*f);g.stroke()}}
function draw(c,ss,en,box){const g=c.getContext('2d'),w=c.width,z=w/1000;rule(g,w,c.height,en,box);g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle='#2a1f3d';g.lineWidth=(box?42:15)*z
 for(const s of ss){const p=i=>[s[i]*z,s[i+1]*z];g.beginPath();g.moveTo(...p(0));if(s.length<4){g.arc(...p(0),g.lineWidth/2,0,7);g.fill();continue}for(let i=2;i<s.length-2;i+=2){const a=p(i),b=p(i+2);g.quadraticCurveTo(...a,(a[0]+b[0])/2,(a[1]+b[1])/2)}g.lineTo(...p(s.length-2));g.stroke()}}
let pen=false
function surface(host,it,ans,onChange){const n=it.box?[...strip(it.ans)].length:1,en=it.en;host.innerHTML='';host.className='pad';host.style.gridTemplateColumns=`repeat(${it.box?cols(n):1},minmax(0,1fr))`;host.style.maxWidth=it.box?(n<=2?'420px':n===4?'330px':n<=6?'380px':'440px'):'none'
 const cs=Array.from({length:n},(_,i)=>{const c=document.createElement('canvas');c.setAttribute('aria-label',it.box?`第${i+1}个字`:'书写区');host.append(c);return c})
 const fit=()=>cs.forEach((c,i)=>{const w=it.box?420:1000;c.width=w;c.height=it.box?w:ans.rows*200;draw(c,ans.s.filter(x=>x.c===i).map(x=>x.p),en,it.box)})
 cs.forEach((c,i)=>{let s=null,id;const at=e=>{const b=c.getBoundingClientRect(),z=1000/(b.width-6);return[Math.round((e.clientX-b.left-3)*z),Math.round((e.clientY-b.top-3)*z)]},re=()=>draw(c,ans.s.filter(x=>x.c===i).map(x=>x.p),en,it.box)
  c.onpointerdown=e=>{if(e.pointerType==='pen')pen=true;if(pen&&e.pointerType==='touch'||s)return;e.preventDefault();c.setPointerCapture(e.pointerId);id=e.pointerId;s=at(e);ans.s.push({c:i,p:s});re()}
  c.onpointermove=e=>{if(!s||e.pointerId!==id)return;for(const v of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const p=at(v);if(Math.hypot(p[0]-s[s.length-2],p[1]-s[s.length-1])>4)s.push(...p)}re()}
  c.onpointerup=c.onpointercancel=e=>{if(e.pointerId!==id)return;s=null;onChange()}
  c.addEventListener('touchstart',e=>e.preventDefault(),{passive:false})})
 fit();return fit}

// 首页
let run=0,openPack=S.open||''
const quiet=()=>{run++;tk++;au.pause();try{speechSynthesis.cancel()}catch{}window.scrollTo(0,0);app.className=''}
function home(){quiet();bits=[];const now=load(KN,null),nowSec=now&&find(now.p,now.s)
 const en=p=>p.id.startsWith('en'),orig=p=>en(p)?(S.orig[p.id]?.trim()?row(p.id,mineSec(p.id)):'')+`<button data-add="${p.id}" style="background:#d9f0e4">${S.orig[p.id]?.trim()?'修改课本原文':'必默：加入课本原文重点句'}<span>＋</span></button>`:''
 const row=(p,s)=>{const n=items(s).length,b=S.best[p+s.id],w=(S.wrong[p+s.id]||[]).length;return`<button data-p="${p}" data-s="${s.id}">${esc(s.n)}<span>${b===100?'★ 全对':w?`错 ${w} 题`:n+' 题'}</span></button>`}
 app.innerHTML=`<div class="top"><button id="game">‹ 星痕远征</button><b></b><b style="text-align:right">${S.score} 分</b></div><div class="hd"><div><h1>听写<br>默写大会</h1><p>先写，最后一起批改<br>全对就金桂大爆发</p></div>${hero('ink')}</div>
 <div class="card"><div class="sw"><button data-w="0" aria-pressed="${!S.paper}">在屏幕上写</button><button data-w="1" aria-pressed="${!!S.paper}">在纸上写</button></div><small>${S.paper?'屏幕只报题，答案写在本子上，最后对照答案批改。':'用手指或手写笔写。长句子多，也可以改成在纸上写。'}</small></div>
 ${nowSec?`<div class="card"><b>上次写到一半：${esc(nowSec.n)}（第 ${Math.min(now.n+1,now.ids.length)} / ${now.ids.length} 题）</b><div class="sw" style="margin-top:8px"><button class="go" id="res">接着写</button><button id="drop">不要了</button></div></div>`:''}
 ${[['zh','语文 五年级上册','听写词语、古诗文、重点句子、手法和中心思想、课文主要内容、习作'],['en','英语 五年级上册','有时说英文、有时说中文，都写英文。单词、语法、原文、扩展']].map(([g,n,t])=>`<section class="card"><h2>${n}</h2><small>只报声音，屏幕上不出文字。${t}。</small>${PACKS.filter(p=>p.id.startsWith(g)).sort((a,b)=>a.id<b.id?-1:1).map(p=>`<details data-d="${p.id}" ${openPack===p.id?'open':''}><summary><span><b>${esc(p.name)}</b>${S.best[p.id+'mix']===100?' <small>★ 已觉醒</small>':''}<br><small>${esc(p.sub)}</small></span></summary><div class="li" style="margin:0 0 10px"><button class="go" data-p="${p.id}" data-s="mix" style="background:var(--hot)">整单元综合默写<span>随机 10 题</span></button>${orig(p)}${p.secs.map(s=>row(p.id,s)).join('')}</div></details>`).join('')}</section>`).join('')}`
 $$('[data-d]').forEach(d=>d.ontoggle=()=>{if(d.open)openPack=d.dataset.d;else if(openPack===d.dataset.d)openPack='';S.open=openPack;save()})
 $('#game').onclick=()=>location.href='../'
 $$('[data-w]').forEach(b=>b.onclick=()=>{S.paper=b.dataset.w==='1';save();const y=scrollY;home();window.scrollTo(0,y)})
 $$('[data-s]').forEach(b=>b.onclick=()=>menu(b.dataset.p,b.dataset.s))
 $$('[data-add]').forEach(b=>b.onclick=()=>edit(b.dataset.add));if(nowSec){$('#res').onclick=()=>write(now);$('#drop').onclick=()=>{store(KN,null);home()}}}
function edit(p){quiet();app.innerHTML=`<div class="top"><button id="b">‹ 返回</button><b>${esc(PACKS.find(x=>x.id===p).name)} 课本原文</b></div><div class="card"><p>一行一句。想看中文写英文，就在英文后面加一条竖线，再写中文，例如：</p><p style="margin:8px 0;color:#7a4a10">I like it very much.|我非常喜欢它。</p><textarea id="t" aria-label="课文"></textarea><p style="margin:6px 0 10px"><small>只存在这台手机里。这里的句子由手机自带的声音朗读。</small></p><button class="go" id="ok" style="width:100%">保存</button></div>`
 $('#t').value=S.orig[p]||'';$('#b').onclick=home;$('#ok').onclick=()=>{const v=$('#t').value;if(v!==(S.orig[p]||'')){S.orig[p]=v;delete S.wrong[p+'mine'];delete S.best[p+'mine'];const n=load(KN,null);if(n?.s==='mine'&&n.p===p)store(KN,null);save()}home()}}
function menu(p,s){const sec=find(p,s),all=items(sec).map(x=>x.i),mix=s==='mix',w=mix?[]:(S.wrong[p+s]||[]).filter(i=>i<all.length)
 const ear=isEar(p,s)
 const start=ids=>write({p,s,ids,n:0,paper:S.paper,turn:Math.random()*2|0,auto:ear&&S.paper?S.auto??1:0,a:ids.map(()=>({s:[],rows:2}))})
 quiet();app.innerHTML=`<div class="top"><button id="b">‹ 返回</button><b></b></div><div class="card" style="text-align:center;display:grid;gap:10px;justify-items:center">${hero(PACKS.find(x=>x.id===p).who).replace('class="hero','style="height:170px" class="hero')}<h2>${esc(sec.n)}</h2><p>${{w:'听老师报词，写汉字。',t:'听上一句，默写下一句。',q:'看题目，把答案写出来。意思对、要点全就算对。',mix:'词语、句子、知识点混在一起考。上次写错的会先考。',e:'看中文，写英语。想不起来可以点“听一遍”。'}[sec.k]}</p>${ear?`<p><b>屏幕上不出文字，仔细听。</b>${p.startsWith('en')?'说中文或英文，都写英文。':''}</p>`:''}${ear&&S.paper?`<div style="width:100%"><small>自动报听写，时间到就报下一个</small><div class="sw" style="grid-template-columns:repeat(4,1fr);margin-top:4px">${[['0','手动'],['1.5','慢'],['1','中'],['.65','快']].map(([v,t])=>`<button data-au="${v}" style="padding:4px" aria-pressed="${(S.auto??1)===+v}">${t}</button>`).join('')}</div></div>`:''}<div class="li" style="width:100%;margin:0">${w.length?`<button class="go" id="w" style="justify-content:center">只写上次错的 ${w.length} 题</button>`:''}<button class="${w.length?'':'go'}" id="all" style="justify-content:center">${mix?'开始 10 题':`全部 ${all.length} 题，按顺序`}</button>${mix?'':'<button id="mix" style="justify-content:center">全部打乱</button>'}</div></div>`
 $$('[data-au]').forEach(b=>b.onclick=()=>{S.auto=+b.dataset.au;save();menu(p,s)})
 $('#b').onclick=home;$('#all').onclick=()=>start(mix?mixPick(p):all);if(!mix)$('#mix').onclick=()=>start(all.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]));if(w.length)$('#w').onclick=()=>start(w)}

// 写
function write(J){const sec=find(J.p,J.s),list=items(sec);J.ids=J.ids.filter(i=>list[i]);if(!J.ids.length)return home();const keep=()=>store(KN,J)
 function ask(){quiet();if(J.n>=J.ids.length)return judge(J);keep();const it=list[J.ids[J.n]],a=J.a[J.n],k=it.k,last=J.n===J.ids.length-1,ear=isEar(J.p,J.s)&&!it.show,mine=run
  let left=0,all=1,hold=false,talk=false
  async function hear(slow){talk=true;$('#ear')?.classList.add('on');const c=clips(it,J);if(!c.length)await new Promise(go=>{say(it,slow);try{const h=setInterval(()=>{if(!speechSynthesis.speaking||run!==mine){clearInterval(h);go()}},300)}catch{go()}});else await play(J.auto&&!slow&&k!=='q'?[...c,...c]:c,slow);if(run===mine){talk=false;$('#ear')?.classList.remove('on')}}
  // 自动报：按要写的字数留时间，时间到就报下一个
  if(ear&&J.auto){left=all=J.auto*(k==='e'?4+it.ans.length*.75:k==='q'?10+it.ans.length*1.4:3+[...it.ans].length*2.6);const h=setInterval(()=>{if(run!==mine)return clearInterval(h);if(talk||hold||document.hidden)return;left-=.1;const b=$('.tm i');if(b)b.style.width=Math.max(0,100*left/all)+'%';if(left<=0){clearInterval(h);next()}},100)}
  if(!it.box&&!a.s.length)a.rows=Math.max(a.rows,2)
  app.innerHTML=`<div class="top"><button id="b">‹ 退出</button><b>${esc(sec.n)}</b><span>${J.n+1} / ${J.ids.length}</span></div><div class="card"><div class="ask">${ear?`<div class="ear" id="ear"><button id="s">再听</button><p>${k==='w'?'听一听，写下来':k==='t'?'听上句，写下句':k==='q'?'听题目，写答案':'写英文'}</p></div>`:k==='w'?'<p class="q">听一听，写下来</p><p class="big" id="hint"></p>':k==='t'?`<small>${esc(it.from)}</small><p class="big k">${esc(it.q)}，</p><p>下一句是？</p>`:`<p class="${k==='q'?'q':'big'}">${esc(it.q)}</p>`}</div>
  ${ear?'<div class="tools"><button id="sl">慢一点</button>'+(J.auto?'<button id="pz">暂停</button>':'')+'</div>'+(J.auto?'<div class="tm"><i></i></div>':''):it.snd?`<div class="tools"><button id="s">${k==='e'?'听一遍':'再听一遍'}</button><button id="sl">慢一点</button>${k==='w'?'<button id="h">看拼音</button>':''}</div>`:''}
  ${J.paper?'<p style="text-align:center;padding:26px 0;font-size:20px">写在本子上，写完点“下一题”</p>':'<div id="pad"></div>'}
  <div class="act" ${J.paper?'style="grid-template-columns:1fr 2fr"':''}>${J.paper?'':`<button id="u">退一笔</button><button id="c">重写</button>${it.box?'<button id="no">不会</button>':'<button id="r">加两行</button>'}`}${J.paper?'<button id="p">上一题</button>':''}<button class="go" id="ok">${last?'写完了':'下一题'}</button></div>${J.paper?'':'<div class="sw" style="margin-top:8px"><button id="p">上一题</button><span></span></div>'}<p id="m" style="text-align:center;min-height:26px;color:var(--red)"></p></div>`
  if(ear)hear();else if(it.snd&&k!=='e'||it.snd&&it.q==='听声音，写英语')say(it)
  let fit;if(!J.paper){fit=surface($('#pad'),it,a,keep);$('#u').onclick=()=>{a.s.pop();fit();keep()};$('#c').onclick=()=>{a.s=[];fit();keep()};if($('#r'))$('#r').onclick=()=>{a.rows+=2;fit();keep()};if($('#no'))$('#no').onclick=()=>{a.s=[];a.no=1;next()}}
  const next=()=>{tone(700,.1);J.n++;ask()}
  $('#b').onclick=()=>{keep();home()};$('#p').onclick=()=>{if(J.n){J.n--;ask()}};if($('#s')){$('#s').onclick=()=>ear?hear():say(it);$('#sl').onclick=()=>ear?hear(1):say(it,1)}if($('#pz'))$('#pz').onclick=()=>{hold=!hold;$('#pz').textContent=hold?'继续':'暂停'};if($('#h'))$('#h').onclick=()=>$('#hint').textContent=it.py
  let sure=false;$('#ok').onclick=()=>{if(!J.paper&&!a.s.length&&!sure){sure=true;$('#m').textContent='还没写。真不会，就再点一次跳过。';return}if(a.s.length)delete a.no;next()}}
 ask()}

// 批改：人来判
const glyph=c=>window.STROKES?.[c]?`<svg viewBox="0 0 1024 1024" role="img" aria-label="${c}"><g transform="translate(0 900) scale(1 -1)" fill="currentColor">${STROKES[c].map(d=>`<path d="${d}"/>`).join('')}</g></svg>`:`<svg viewBox="0 0 100 100"><text x="50" y="80" font-size="84" text-anchor="middle" fill="currentColor">${esc(c)}</text></svg>`
function judge(J){const sec=find(J.p,J.s),list=items(sec),D=J.ids.map((id,i)=>({it:list[id],a:J.a[i]}));J.ok??=D.map(d=>!J.paper&&!d.a.s.length?false:null);store(KN,J);quiet()
 app.innerHTML=`<div class="top"><button id="b">‹ 回去改</button><b>批改</b></div><div class="hd" style="grid-template-columns:1fr 84px"><div><h2 style="font-size:32px">对照批改</h2><p>${J.paper?'拿出本子，和红色的标准答案对照。':'上面是自己写的，红色是标准答案。'}最好请家长来判。</p></div>${hero('ink').replace('class="hero','style="height:100px;width:84px" class="hero')}</div>
 ${D.map((d,i)=>{const {it}=d,cs=[...strip(it.ans)],col=Math.min(cs.length,it.box&&cs.length>4?4:cs.length);return`<section class="card r" data-i="${i}"><small>${i+1}. ${esc(it.k==='w'?it.py||'':it.k==='t'?it.from+' '+it.q:it.q)}</small><div class="ro">${J.paper?'':d.a.s.length?'<div class="g me"></div>':'<p>（没有写）</p>'}${it.box?`<div class="g" style="grid-template-columns:repeat(${col},minmax(0,1fr));max-width:${col*92}px">${cs.map(glyph).join('')}</div>`:`<p class="std">${esc(it.ans)}</p>`}</div><div class="yn"><button class="t">✓ 对</button><button class="f">✗ 错</button></div></section>`}).join('')}<div class="bar"><button class="go" id="fin"></button></div>`
 const left=()=>J.ok.filter(x=>x==null).length,upd=()=>{$('#fin').textContent=left()?`还有 ${left()} 题没判`:'揭晓成绩'}
 $$('.r').forEach((e,i)=>{const {it,a}=D[i],me=$('.me',e)
  if(me){const n=it.box?[...strip(it.ans)].length:1,col=it.box?Math.min(n,4):1;me.style.cssText=`grid-template-columns:repeat(${col},minmax(0,1fr));max-width:${it.box?col*92+'px':'none'}`;let rows=1;if(!it.box)for(const s of a.s)for(let j=1;j<s.p.length;j+=2)rows=Math.max(rows,Math.min(a.rows,Math.ceil(s.p[j]/200)))
   for(let c=0;c<n;c++){const v=document.createElement('canvas');v.width=it.box?200:800;v.height=it.box?200:rows*160;me.append(v);draw(v,a.s.filter(x=>x.c===c).map(x=>x.p),it.en,it.box)}}
  const show=()=>{const v=J.ok[i];e.className='card r '+(v==null?'':v?'y':'n');$('.t',e).setAttribute('aria-pressed',v===true);$('.f',e).setAttribute('aria-pressed',v===false)}
  const set=v=>{J.ok[i]=v;show();upd();store(KN,J);v?tone(880,.12):tone(240,.25,'triangle',.14,0,120)};$('.t',e).onclick=()=>set(true);$('.f',e).onclick=()=>set(false);show()})
 upd();$('#b').onclick=()=>{delete J.ok;J.n=J.ids.length-1;write(J)};$('#fin').onclick=()=>{const k=J.ok.findIndex(x=>x==null);k>=0?$$('.r')[k].scrollIntoView({block:'center',behavior:still?'auto':'smooth'}):result(J,sec,D)}}
async function result(J,sec,D){quiet();const r=run;store(KN,null);const mix=J.s==='mix';if(mix)D.forEach((d,i)=>{const k=J.p+d.it.sec,w=new Set(S.wrong[k]||[]);J.ok[i]?w.delete(d.it.j):w.add(d.it.j);S.wrong[k]=[...w].sort((a,b)=>a-b);if(!w.size)return;if(S.best[k]===100)S.best[k]=99});const key=J.p+J.s,bad=J.ids.filter((_,i)=>!J.ok[i]),good=J.ids.length-bad.length,all=!bad.length,total=items(sec).length
 S.wrong[key]=[...new Set([...(S.wrong[key]||[]).filter(i=>!J.ids.includes(i)),...bad])].sort((a,b)=>a-b);if(!S.wrong[key].length&&(all&&J.ids.length===total||S.best[key]!=null))S.best[key]=100;else if(S.best[key]!==100||bad.length)S.best[key]=Math.min(99,Math.round(good/J.ids.length*100))
 if(all&&mix)try{const g=JSON.parse(localStorage['arena.v1']||'{}');(g.awake??={})[J.p]=1;localStorage['arena.v1']=JSON.stringify(g)}catch{}
 const pts=all?1000+good*100:good*30;S.score+=pts;save()
 app.className=all?'quake':'';app.innerHTML=`<div class="end">${hero(PACKS.find(x=>x.id===J.p).who)}<h2 class="pop">${all?'金桂大爆发':`写对 ${good} / ${J.ids.length}`}</h2><div class="num" id="n">+${pts}</div>${all?`<p>${good} 题全部写对</p>`:`<div class="card" style="width:100%"><b>这些还要再练</b>${D.filter((_,i)=>!J.ok[i]).map(d=>`<p class="std" style="font-size:18px">${esc(d.it.ans)}</p>`).join('')}</div><button class="go" id="fix">只重写错的</button>`}${mix?`<button id="bt" class="${all?'go':''}">${all?'英雄觉醒！回战场':'回战场'}</button>`:''}<button id="hm">默写首页</button></div>`
 if(mix)$('#bt').onclick=()=>location.href='../battle/#'+J.p
 $('#hm').onclick=home;if(!all)$('#fix').onclick=()=>write({p:J.p,s:J.s,ids:bad,n:0,paper:J.paper,turn:(J.turn||0)+1,auto:J.auto,a:bad.map(()=>({s:[],rows:2}))})
 if(!all)return tone(660,.4)
 au.src='a/all.mp3';au.playbackRate=1;au.play().catch(()=>{});[523,659,784,1047,1319].forEach((f,i)=>tone(f,.7,'triangle',.13,.15+i*.1))
 const t0=performance.now();(function up(n){if(r!==run)return;const k=still?1:Math.max(0,Math.min(1,(n-t0)/1500));$('#n').textContent='+'+Math.round(pts*k);if(k<1)requestAnimationFrame(up)})(t0)
 const ch=D.flatMap(d=>d.it.k==='e'||d.it.en?d.it.ans.split(' '):[...strip(d.it.ans)]).slice(0,36)
 for(let i=0;i<9&&r===run;i++){const x=innerWidth*(.15+Math.random()*.7),y=innerHeight*(.15+Math.random()*.5);ring(x,y,i%2?'#ffcf4a':'#fff');burst(x,y,50,13);if(!still)ch.slice(i*4,i*4+4).forEach(t=>bits.push({t,x:innerWidth/2,y:innerHeight*.45,vx:(Math.random()-.5)*15,vy:-6-Math.random()*8,r:44,a:0,l:1.3,d:.01}));tone(90,.5,'sawtooth',.14,0,30);await wait(300)}}
// 从战场过来：地址带 #单元
const jump=()=>{const p=location.hash.slice(1);if(PACKS.some(x=>x.id===p)){openPack=p;history.replaceState(null,'',location.pathname);menu(p,'mix')}else home()}
addEventListener('hashchange',()=>{if(location.hash)jump()});jump()
}
