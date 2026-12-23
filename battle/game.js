(()=>{
'use strict'
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],ui=$('#ui'),top=$('#top'),G=$('#g')
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const wait=ms=>new Promise(r=>setTimeout(r,ms)),KEY='arena.v1'
let S={hero:'moon',tab:'zh',unit:'zh1',best:{},awake:{}};try{S={...S,...JSON.parse(localStorage[KEY])}}catch{}
const save=()=>{try{const o=JSON.parse(localStorage[KEY]||'{}');S.awake={...o.awake,...S.awake};localStorage[KEY]=JSON.stringify(S)}catch{}}
let run=0,B=null,mic=false // B=这一场战斗；run 变了，旧的循环全部停下
const alive=r=>r===run
const theme=(u,h)=>{const s=G.style;s.setProperty('--p',u.p);s.setProperty('--z',u.z);s.setProperty('--h',u.h+'deg');s.setProperty('--fh',u.fh+'deg');s.setProperty('--c1',h.c1);s.setProperty('--c2',h.c2)}
const key=t=>t.trim().toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/g,' ')
function play(t,file){if(file)(window.VoiceFiles??={})[key(t)]='../../dictation/'+file;return Sound.say(t)}
const mute=e=>B.d.mute?.find(x=>x[0]===e)?.[1]||''
const pinned=t=>t.length

// ───── 选人 ─────
function home(){run++;B=null;Sound.stopVoice();Sound.battle(false);Sound.closeMic();FX.clear();top.innerHTML='';G.className='';const u=UNITS[S.unit],h=HEROES[S.hero],n=Object.keys(S.awake).length;theme(u,h)
 ui.innerHTML=`<div class="home"><div class="nav"><button id="bk">‹ 星痕远征</button><span>已觉醒 <b style="color:var(--gold)">${n}</b> / 16</span></div>
 <div class="plate s">${h.n}<small>${h.t}</small></div><div class="stat">${h.st.map(([a,b])=>`<span>${a}<i><b style="width:${b}%"></b></i></span>`).join('')}</div>
 <div class="big in"><img src="art/${S.hero}.webp" alt="${h.n}"></div><button class="arrow" id="l" style="left:0" aria-label="上一个人物">‹</button><button class="arrow" id="r" style="right:0" aria-label="下一个人物">›</button>
 <div class="sheet"><div class="tabs"><button data-t="zh" aria-pressed="${S.tab==='zh'}">语文</button><button data-t="en" aria-pressed="${S.tab==='en'}">英语</button></div>
 <div class="units">${[1,2,3,4,5,6,7,8].map(i=>{const k=S.tab+i;return`<button data-u="${k}" aria-pressed="${k===S.unit}">${S.awake[k]?'<em>觉醒</em>':S.best[k]?`<em>${S.best[k]}</em>`:''}<b>${S.tab==='zh'?'第'+'一二三四五六七八'[i-1]+'单元':'Unit '+i}</b><small>${UNITS[k].n}</small></button>`}).join('')}</div>
 <div class="boss"><span>对手：${u.boss}</span><span>防御：${u.def}</span></div><button class="gold" id="go">出战</button><button class="line" id="dic">不打了，直接默写这个单元</button></div></div>`
 $('#bk').onclick=()=>location.href='../';const sw=()=>{S.hero=S.hero==='moon'?'fire':'moon';save();Sound.unlock();Sound.fx('click');home();const c=HEROES[S.hero];FX.ring(G.clientWidth/2,G.clientHeight*.32,c.c1,220);FX.burst(G.clientWidth/2,G.clientHeight*.34,26,[c.c1,c.c2],1.3)};$('#l').onclick=$('#r').onclick=sw
 let x0;const b=$('.big');b.onpointerdown=e=>x0=e.clientX;b.onpointerup=e=>{if(Math.abs(e.clientX-x0)>36)sw()}
 $$('[data-t]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.t;S.unit=S.tab+S.unit.slice(2);save();home()});$$('[data-u]').forEach(b=>b.onclick=()=>{S.unit=b.dataset.u;save();home()})
 $('#dic').onclick=()=>dict(S.unit);$('#go').onclick=()=>start(S.unit)}
const dict=k=>location.href='../dictation/#'+k

// ───── 战场 ─────
async function start(k){Sound.unlock();Sound.fx('click');const btn=$('#go')||$('#ag');if(btn)btn.disabled=true
 mic=false;try{if(Sound.canListen()&&S.mic!==0)mic=await Sound.openMic()}catch{mic=false}
 const r=++run,u=UNITS[k],h=HEROES[S.hero],d=BATTLE[k],N={speed:8,cut:8,shoot:6,runner:5,chain:4,chant:3};B={k,u,h,d,zh:k[0]==='z',hp:1,sh:5,combo:0,max:0,en:0,miss:0,done:0,lost:[],part:1/(u.m.reduce((n,[m])=>n+N[m],0)+3)}
 theme(u,h);save();FX.clear();const aw=!!S.awake[k]||Object.keys(S.awake).length>3
 ui.innerHTML=`<div class="bar"><button id="ps" aria-label="暂停" class="line" style="padding:0">Ⅱ</button><div><div class="nm"><span>${u.boss}</span><span id="ph"></span></div><div class="hp"><u></u><i></i></div></div></div>
 <div class="sh" id="sh"></div><div class="foe" id="foe">${Fighters.draw(u.f)}</div><div class="hero ${aw?'awake':''}" id="hero"><img src="art/${S.hero}.webp" alt=""></div><div class="en"><i></i></div><div class="combo" id="cb"></div><div class="mode" id="mode"></div>`
 $('#ps').onclick=pause;hud();Sound.battle(true)
 await wait(250)
 for(let i=0;i<u.m.length;i++){const [m,name]=u.m[i];if(!alive(r))return;$('#ph').textContent=`${i+1} / ${u.m.length}`;await banner(name,HINT[m][B.zh?0:1]);if(!alive(r))return;$('#mode').innerHTML='';await MODES[m](r);if(!alive(r))return;$('#mode').innerHTML=''}
 await finale(r)}
const HINT={speed:['字一出来就大声读','看英文大声读，看中文说英文'],cut:['划屏幕，只斩写错的字','划屏幕，只斩拼错的单词'],shoot:['听一听，射中写对的那个','听一听，射中正确的意思'],runner:['左右躲闪，冲进正确的门','左右躲闪，冲进正确的门'],chain:['手指按住，按顺序连成一句','手指按住，按顺序连成句子'],chant:['从头到尾大声读，蓄满大招','从头到尾大声读，蓄满大招']}
async function banner(t,s){top.innerHTML=`<div class="banner"><b class="s">${t}</b><small>${s}</small></div>`;Sound.fx('level');await wait(880);top.innerHTML=''}
function hud(){$('#sh').innerHTML=[0,1,2,3,4].map(i=>`<i class="${i<B.sh?'':'no'}"></i>`).join('')+B.u.def;$('.en i').style.width=Math.min(100,100*B.en/B.h.need)+'%';for(const e of $$('.hp i,.hp u'))e.style.transform=`scaleX(${Math.max(0,B.hp)})`;const c=$('#cb');c.innerHTML=B.combo>1?`<b>${B.combo}</b> 连击`:''}
const pt=(sel,fx,fy)=>{const a=G.getBoundingClientRect(),b=$(sel).getBoundingClientRect();return[b.left-a.left+b.width*fx,b.top-a.top+b.height*fy]}
function dmg(crit){const [x,y]=pt('#foe',.3+Math.random()*.3,.3),e=document.createElement('div');e.className='dmg'+(crit?' crit':'');e.textContent=(crit?'暴击 ':'')+Math.round((crit?900:320)*(1+Math.random()*.5)*(1+B.combo*.05));e.style.left=Math.min(x,G.clientWidth-190)+'px';e.style.top=y+'px';top.append(e);setTimeout(()=>e.remove(),800)}
const LUNGE=[[{transform:'none'},{transform:'translate(34%,-16%) rotate(7deg) scale(1.08)',offset:.4},{transform:'none'}],[{transform:'none'},{transform:'translate(-7%,2%) rotate(-7deg)',offset:.25},{transform:'translate(26%,-8%) rotate(5deg) scale(1.05)',offset:.55},{transform:'none'}],[{transform:'none'},{transform:'translate(6%,-22%) scale(1.1)',offset:.45},{transform:'none'}]]
function hit(power=1){B.combo++;B.max=Math.max(B.max,B.combo);B.en++;B.done++;B.hp-=B.part*(power>1?1.15:1);const crit=Math.random()<B.h.crit||power>1,s=pt('#hero',.72,.42),e=pt('#foe',.45,.5),n=Math.min(4,1+(B.combo>2)+(B.combo>5)+(power>1)),c=[B.h.c1,B.h.c2]
 $('#hero').animate(LUNGE[B.done%3],{duration:360,easing:'ease-out'});FX.attack(B.u.a,s,e,n,c);Sound.fx(crit?'crit':'attack')
 setTimeout(()=>{const f=$('#foe');if(!f||!B)return;f.animate([{translate:'0 0'},{translate:'14px -8px',filter:'brightness(3)'},{translate:'-8px 4px'},{translate:'0 0'}],{duration:240});FX.burst(...e,crit?26:12,c,crit?1.4:1);if(crit)FX.ring(...e,B.h.c2,150);dmg(crit)},150)
 hud();$('#cb').classList.remove('pop');void $('#cb').offsetWidth;$('#cb').classList.add('pop');if(B.en>=B.h.need){B.en=0;setTimeout(()=>B&&ult(),240);return 700}return 0}
let ui2=0
function ult(){const h=B.h,t=h.ult[ui2++%3],e=pt('#foe',.45,.5),c=[h.c1,h.c2];const d=document.createElement('div');d.className='cut';d.innerHTML=`<img src="art/${S.hero}.webp" alt=""><b class="s">${t}</b>`;top.append(d);setTimeout(()=>d.remove(),800);Sound.fx('level')
 setTimeout(()=>{if(!B)return;const s=pt('#hero',.72,.42);FX.flash(h.c1,.5);const pair=S.hero==='moon'?['swords','cross']:['dragon','meteor'];FX.attack(pair[0],s,e,4,c);setTimeout(()=>{FX.attack(pair[1],s,e,4,c);FX.ring(...e,'#fff',210,.6);dmg(true)},160);Sound.fx('crit');B.hp-=B.part*.5;hud();$('#foe')?.animate([{scale:1},{scale:.88,filter:'brightness(3)'},{scale:1}],{duration:380})},430)}
function hurt(item){B.combo=0;B.miss++;B.sh--;if(item&&!B.lost.includes(item))B.lost.push(item);const s=pt('#foe',.35,.5),e=pt('#hero',.5,.45);FX.shot(s,e,'#ff3d6e');Sound.fx('hurt');setTimeout(()=>{if(!B)return;FX.burst(...e,14,['#ff3d6e',B.h.c1]);G.classList.remove('hurt','red');void G.offsetWidth;G.classList.add('hurt','red');setTimeout(()=>G.classList.remove('hurt','red'),500)},220);hud()}
function note(t,bad){const e=document.createElement('div');e.className='note'+(bad?' bad':'');e.innerHTML=t;$$('.note').forEach(x=>x.remove());top.append(e);setTimeout(()=>e.remove(),1500)}
// 护盾用光：大声读一句就能复活
async function guard(r){if(B.sh>0)return;const m=$('#mode'),keep=[...m.childNodes];const box=document.createElement('div');box.className='box';const t=lines(1)[0];box.innerHTML=`<div><b class="s" style="font-size:26px;color:var(--gold)">${B.u.def}破了</b><span>大声读出来，重新凝聚护盾</span><div class="chant lg" ${B.zh?'':'lang="en"'}></div><div id="lv"></div></div>`;top.append(box);await speak($('.chant',box),t.t,$('#lv',box),r,12);box.remove();if(alive(r)&&B){B.sh=5;hud();FX.ring(...pt('#hero',.5,.5),B.h.c1,190,.6)}}
function pause(){const b=document.createElement('div');b.className='box';b.innerHTML=`<div><b class="s" style="font-size:26px">暂停</b><button class="gold" data-a="re">重新打这一场</button><button class="line" data-a="mic">${mic?'改成按住按钮读':'改用麦克风'}</button><button class="line" data-a="home">换人物、换单元</button></div>`;const k=B.k;run++;Sound.stopVoice();top.innerHTML='';top.append(b);b.onclick=e=>{const a=e.target.dataset.a;if(!a)return;top.innerHTML='';if(a==='mic'){S.mic=mic?0:1;save();start(k)}else a==='re'?start(k):home()}}

// ───── 大声读 ─────
const count=t=>B.zh?t.replace(/[^\u4e00-\u9fff]/g,'').length:t.trim().split(/\s+/).length
// 麦克风只判断有没有在大声读，不判断读得准不准；不能用时改成按住按钮读
async function voice(need,ms,lv,r){const secs=ms/1000
 if(mic){lv.innerHTML='<div class="mic"><span></span><em style="font-style:normal">大声读</em></div>';const dot=$('.mic span',lv);try{const v=await Sound.hearVoice({need,wait:secs,onLevel({level,left,share}){dot.style.setProperty('--l',level);lv.dispatchEvent(new CustomEvent('go',{detail:{left,share}}))}});return alive(r)&&v?!!v.ok:null}catch(e){if(!alive(r))return null;if(e?.name==='AbortError')return null;mic=false}}
 return new Promise(done=>{lv.innerHTML='<button class="hold">按住，大声读</button>';const b=$('.hold',lv),t0=performance.now();let dn=0,got=0,end=v=>{clearInterval(h);end=()=>{};done(v)}
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);dn=performance.now();b.classList.add('dn')};b.onpointerup=b.onpointercancel=()=>{if(dn)got+=(performance.now()-dn)/1000;dn=0;b.classList.remove('dn');if(got>=need*.9)end(true)}
  const h=setInterval(()=>{if(!alive(r))return end(null);const n=performance.now(),all=got+(dn?(n-dn)/1000:0),left=1-(n-t0)/ms;lv.dispatchEvent(new CustomEvent('go',{detail:{left:Math.max(0,left),share:Math.min(1,all/need)}}));if(all>need*1.6+.5)end(true);else if(left<=0&&!dn&&all<.1)end(false);else if(left<-2&&!dn)end(got>=need*.6)},40)})}
// 长句：读到哪里亮到哪里
async function speak(el,t,lv,r,more=6){const parts=B.zh?[...t]:t.split(/(?<=\s)/);el.innerHTML=parts.map(p=>`<span>${esc(p)}</span>`).join('');const sp=[...el.children],need=Math.max(.5,count(t)*(B.zh?.1:.17)),f=e=>{const n=Math.round(e.detail.share*sp.length);sp.forEach((s,i)=>s.style.cssText=i<n?'color:#fff;text-shadow:0 0 14px var(--c1)':'')};lv.addEventListener('go',f);const ok=await voice(need,more*1000,lv,r);lv.removeEventListener('go',f);if(ok)f({detail:{share:1}});return ok}

const bag={};const pick=(name,list,n)=>{const id=B.k+name;if(!bag[id]||bag[id].length<n)bag[id]=[...(bag[id]||[]),...mix(list)];return bag[id].splice(0,Math.min(n,list.length))}
const lines=n=>B.zh?pick('say',[...B.d.say.map(([q,t])=>({q,t})),...B.d.poem.map(([a,b,f])=>({q:f,t:a+'，'+b+'。'}))],n):pick('say',B.d.l.filter(([e])=>e.split(' ').length>4).map(([e,z])=>({q:z,t:e})),n)
const MODES={
// 限时抢读：越连越快
async speed(r){const m=$('#mode');m.innerHTML='<div class="pan"><div class="word k" id="w"></div><div class="sub" id="sb"></div><div class="ring"><i></i></div><div id="lv"></div></div>';const lv=$('#lv');lv.addEventListener('go',e=>{const i=$('.ring i');if(i)i.style.width=(e.detail.share>.1?100:e.detail.left*100)+'%'})
 const list=pick('w',B.d.w,8);let i=0
 for(const x of list){const w=$('#w'),say=!B.zh&&i++%2===1;$('#sb').className='sub';$('#sb').textContent=B.zh?'':say?'用英语说':'';w.className='word '+(B.zh?'k':say?'':'en2');w.textContent=say?x[1]:x[0];w.style.animation='none';void w.offsetWidth;w.style.animation='';if(!B.zh&&!say)$('#sb').textContent=x[1]
  let ok
  for(let t=0;t<2;t++){ok=await voice(B.zh?Math.min(.32,.09*x[0].length):.13,Math.max(2200,3600-B.combo*130)+(say?1200:0)+t*900,lv,r);if(!alive(r)||ok===null)return;if(ok)break;if(!t){hurt(x[0]);note('大声一点，再来',1);if(say){w.textContent=x[0];w.className='word en2'}await play(B.zh?'听写 '+x[0]:x[0],B.zh?x[1]:mute(x[0]));if(!alive(r))return;await guard(r);if(!alive(r))return}}
  if(say){w.textContent=x[0];w.className='word en2';$('#sb').className='sub ok';$('#sb').textContent=x[1]}
  if(ok){const d=hit();await wait((say?560:300)+d)}if(!alive(r))return}},
// 划屏斩错字
cut(r){return new Promise(done=>{const m=$('#mode');m.style.touchAction='none';const W=G.clientWidth,H=G.clientHeight,need=8;let bad=mix(B.d.x),live=[],got=0,pts=[],lp=[0,0],dn=false,last=performance.now(),gap=.1
 const trail=document.createElement('canvas');trail.width=W;trail.height=H;trail.style.cssText='position:absolute;inset:0;z-index:13;pointer-events:none';m.append(trail);const t=trail.getContext('2d'),fin=()=>{m.onpointerdown=m.onpointermove=m.onpointerup=m.onpointercancel=null;m.style.touchAction='';done()}
 const wave=()=>{const n=got<3?2:3,b=[bad.shift()];if(got>3&&Math.random()<.4)b.push(bad.shift());if(bad.length<4)bad.push(...mix(B.d.x));const no=new Set(b.map(x=>x[0])),ok=mix(B.d.x.filter(x=>!no.has(x[0]))).slice(0,Math.max(1,n-b.length))
  mix([...b.map(x=>({t:x[1][Math.random()*x[1].length|0],fix:x[0]})),...ok.map(x=>({t:x[0]}))]).forEach((o,i,a)=>{const e=document.createElement('div');e.className='fly '+(B.zh?'k':'');e.textContent=o.t;m.append(e);const w=e.offsetWidth,h=e.offsetHeight,up=H*(.5+Math.random()*.16);Object.assign(o,{e,w,h,x:Math.max(4,Math.min(W-w-4,W*(i+.5)/a.length-w/2)),y:H+10+i*50,vx:(Math.random()-.5)*30,vy:-Math.sqrt(2*230*(up+i*50))});live.push(o)})}
 const kill=o=>{live=live.filter(x=>x!==o);o.e.remove()}
 function cut(o){kill(o);for(const s of[0,1]){const h=o.e.cloneNode(true);h.classList.add('half');h.style.cssText=`transform:translate(${o.x}px,${o.y}px);clip-path:inset(${s?'50% 0 0 0':'0 0 50% 0'});--dx:${s?40:-40}px;--r:${s?16:-16}deg`;m.append(h);setTimeout(()=>h.remove(),700)}FX.slash(o.x+o.w/2,o.y+o.h/2,(Math.random()-.5),110,B.h.c1);if(o.fix){got++;hit();note(`✓ <span class="${B.zh?'k':''}" style="font-size:26px">${esc(o.fix)}</span>`)}else{hurt();note(`“${esc(o.t)}”是对的，别斩`,1)}}
 const at=e=>{const b=G.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]}
 m.onpointerdown=e=>{m.setPointerCapture(e.pointerId);dn=true;lp=at(e);pts=[lp]};m.onpointermove=e=>{if(!dn)return;const p=at(e),q=lp;if(Math.hypot(p[0]-q[0],p[1]-q[1])<5)return;lp=p;for(const o of[...live])for(let i=0;i<=6;i++){const x=q[0]+(p[0]-q[0])*i/6,y=q[1]+(p[1]-q[1])*i/6;if(x>o.x&&x<o.x+o.w&&y>o.y&&y<o.y+o.h){cut(o);break}}pts.push(p);if(pts.length>10)pts.shift()};m.onpointerup=m.onpointercancel=()=>{dn=false}
 let stop=false
 async function loop(n){if(!alive(r))return fin();const d=Math.min(.04,(n-last)/1000);last=n;if(B.sh<1&&!stop){stop=true;live.forEach(o=>o.e.remove());live=[];await guard(r);if(!alive(r))return fin();stop=false;last=performance.now()}
  if(!live.length){if(got>=need){setTimeout(fin,650);return}gap-=d;if(gap<0){gap=.22;wave()}}
  for(const o of[...live]){o.vy+=230*d;o.y+=o.vy*d;o.x+=o.vx*d;o.e.style.transform=`translate(${o.x}px,${o.y}px)`;if(o.y>H+20&&o.vy>0){kill(o);if(o.fix){B.combo=0;B.miss++;hud();if(!B.lost.includes(o.fix))B.lost.push(o.fix);note(`漏掉了：${esc(o.t)} → ${esc(o.fix)}`,1)}}}
  t.clearRect(0,0,W,H);t.lineCap='round';t.shadowColor=B.h.c1;t.shadowBlur=16;for(let i=1;i<pts.length;i++){t.lineWidth=i*1.5;t.strokeStyle='#fff';t.beginPath();t.moveTo(...pts[i-1]);t.lineTo(...pts[i]);t.stroke()}if(pts.length)pts.shift();requestAnimationFrame(loop)}
 requestAnimationFrame(loop)})},
// 听音射靶
async shoot(r){const m=$('#mode');for(const x of pick('x',B.zh?B.d.x.filter(x=>x[2]):B.d.w,6)){m.innerHTML='<div class="pan" style="justify-content:flex-end"><div class="sub" id="sb"></div><div class="ring"><i></i></div><button class="line" id="re">再听一遍</button></div>'
  const ans=B.zh?x[0]:x[1],opt=mix(B.zh?[x[0],...x[1].slice(0,2),mix(B.d.x.filter(y=>y[0]!==x[0]&&y[0].length===x[0].length))[0]?.[0]].filter(Boolean):[x[1],...mix([...new Set(B.d.w.map(y=>y[1]))].filter(z=>z!==x[1])).slice(0,3)]),H=G.clientHeight,W=G.clientWidth
  const hear=()=>play(B.zh?'听写 '+x[0]:x[0],B.zh?x[2]:mute(x[0]));$('#re').onclick=hear;hear()
  const T=opt.map((o,i)=>{const e=document.createElement('button');e.className='tar '+(B.zh?'k':'');e.textContent=o;m.append(e);const w=e.offsetWidth;return{o,e,w,y:H*(.42+i*.105),x:i%2?W-w-10:10,v:(i%2?-1:1)*(34+Math.random()*34),p:Math.random()*6}})
  const v=await new Promise(done=>{let t0=performance.now(),l=t0,out=false;const lim=7500;T.forEach(a=>a.e.onpointerdown=()=>{if(!out){out=true;done(a)}});(function f(n){if(out)return;if(!alive(r)){out=true;return done(null)}const d=Math.min(.04,(n-l)/1000);l=n;for(const a of T){a.x+=a.v*d;if(a.x<4||a.x>W-a.w-4){a.v*=-1;a.x=Math.max(4,Math.min(W-a.w-4,a.x))}a.e.style.left=a.x+'px';a.e.style.top=a.y+Math.sin(n/420+a.p)*9+'px'}const k=1-(n-t0)/lim,b=$('.ring i');if(b)b.style.width=Math.max(0,k*100)+'%';if(k<=0){out=true;return done(0)}requestAnimationFrame(f)})(t0)})
  if(!alive(r)||v===null)return;Sound.stopVoice();const ok=v&&v.o===ans;T.forEach(a=>{if(a.o===ans)a.e.classList.add('ok');else if(a===v)a.e.classList.add('no');else a.e.style.opacity=.3});$('#sb').className='sub ok';$('#sb').textContent=B.zh?'':x[0]+'　'+x[1]
  if(v){const a=v.e.getBoundingClientRect(),g=G.getBoundingClientRect();FX.shot(pt('#hero',.7,.4),[a.left-g.left+a.width/2,a.top-g.top+a.height/2],B.h.c1,.16)}
  await wait(130);if(!alive(r))return;let d=0;if(ok)d=hit();else{hurt(x[0]);note(v?'射偏了':'太慢了',1)}await wait((ok?420:1000)+d);if(!alive(r))return;await guard(r);if(!alive(r))return}},
// 三道飞驰：躲开攻击，冲进正确的门
async runner(r){const m=$('#mode');for(const c of pick('q',B.d.q,5)){const [q,ans,bad,why,audio,pas]=c;m.innerHTML=`<div class="ask">${pas?`<small lang="en">${esc(pas)}</small>`:''}${esc(q)}</div><div class="lanes"><img class="run" src="art/${S.hero}.webp" alt=""></div>`
  const L=$('.lanes'),me=$('.run'),op=mix([ans,...bad]);let lane=1;const mv=n=>{lane=Math.max(0,Math.min(2,n));me.style.transform=`translateX(${(lane+.5)*L.clientWidth/3-me.offsetWidth/2}px)`};if(!me.complete)await new Promise(g=>{me.onload=me.onerror=g});mv(1);requestAnimationFrame(()=>mv(lane))
  const go=e=>{const b=L.getBoundingClientRect();mv((e.clientX-b.left)/b.width*3|0)};L.onpointerdown=e=>{L.setPointerCapture(e.pointerId);go(e)};L.onpointermove=e=>{if(e.buttons)go(e)};const kd=e=>{if(!alive(r)||!L.isConnected)return removeEventListener('keydown',kd);if(e.key==='ArrowLeft')mv(lane-1);if(e.key==='ArrowRight')mv(lane+1)};addEventListener('keydown',kd)
  if(audio)play(audio)
  const v=await new Promise(done=>{const H=L.clientHeight,read=Math.max(2.4,(q.length+(pas||'').length*.5+op.join('').length)*.085);let th=[],l=performance.now(),T=0,w=0,sent=false,out=false,safe=-1;const drop=(ln,html,o)=>{const e=document.createElement('div');e.className='dr';e.innerHTML=html;L.append(e);th.push({ln,e,y:-90,...o})}
   ;(function f(n){if(out)return;if(!alive(r)){out=true;return done(null)}const d=Math.min(.04,(n-l)/1000);l=n;T+=d
    if(w<2&&T>.35+w*1.05){w++;let s;do s=Math.random()*3|0;while(s===safe);safe=s;for(const ln of[0,1,2])if(ln!==s&&(ln===lane||Math.random()<.6))drop(ln,'<svg viewBox="0 0 60 80" width="52"><path d="M36 2 L8 44 H28 L20 78 L54 30 H33Z" fill="#ff4a72" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>',{v:H/1.5})}
    if(!sent&&T>1.1){sent=true;op.forEach((o,ln)=>drop(ln,`<b>${esc(o)}</b>`,{o,v:H*.72/Math.max(3,read)}))}
    for(const a of[...th]){a.y+=a.v*d;a.e.style.transform=`translate(${a.ln*100}%,${a.y}px)`;if(a.o){if(a.y>H*.6){out=true;return done(th.find(b=>b.o&&b.ln===lane))}}else{if(!a.h&&a.y>H*.62&&a.y<H*.84&&a.ln===lane){a.h=1;hurt();a.e.remove();th=th.filter(b=>b!==a)}else if(a.y>H){a.e.remove();th=th.filter(b=>b!==a)}}}
    requestAnimationFrame(f)})(l)})
  if(!alive(r)||!v)return;Sound.stopVoice();const ok=v.o===ans;$$('.dr b').forEach(b=>{if(b.textContent===ans)b.style.cssText='background:#1c8a5a;border-color:#8affc8';else b.style.opacity=.35});let d=0;if(ok)d=hit(2);else{hurt(q+'　'+ans);if(why)$('.ask').innerHTML=`<b style="color:var(--gold)">${esc(ans)}</b><small>${esc(why)}</small>`}await wait((ok?520:2300)+d);if(!alive(r))return;await guard(r);if(!alive(r))return}},
// 星阵连句
async chain(r){const m=$('#mode'),D=B.d,poem=B.zh&&D.poem.length>3;let L
 if(!B.zh)L=pick('chain',D.l.filter(([e])=>{const n=e.split(' ').length;return n>3&&n<8}),4).map(([e,z])=>({a:e.split(' '),q:z,ex:[],t:e}))
 else if(poem)L=pick('chain',D.poem.filter(p=>p[1].replace(/[，。]/g,'').length<9),4).map(([a,b,f])=>({a:[...b.replace(/[，。]/g,'')],q:a+'，下一句？',f,ex:mix([...D.poem.map(p=>p[1]).join('')].filter(c=>!b.includes(c)&&!/[，。]/.test(c))).slice(0,2),t:b}))
 else L=pick('chain',[...D.four,...D.w.map(w=>w[0]).filter(w=>w.length===3)],4).map(w=>({a:[...w],q:'听一听，连出这个词',ex:mix([...D.w.map(x=>x[0]).join('')].filter(c=>!w.includes(c))).slice(0,3),t:w,snd:D.w.find(x=>x[0]===w)[1]}))
 for(const x of L){m.innerHTML=`<div class="ask">${x.f?`<small>${esc(x.f)}</small>`:''}<span class="${B.zh&&x.f?'k':''}">${esc(x.q)}</span>${x.snd?' <button class="line" id="re" style="min-height:36px;padding:2px 10px">再听</button>':''}</div><div class="star ${B.zh?'k':'e'}"><svg><polyline/></svg></div>`
  const box=$('.star'),W=box.clientWidth,H=box.clientHeight,all=mix([...x.a.map((c,i)=>({c,i})),...x.ex.map(c=>({c,i:-1}))]),n=all.length;if(x.snd){const s=()=>play('听写 '+x.t,x.snd);$('#re').onclick=s;s()}
  // 摆成两到三排，互不重叠
  const per=B.zh?(n>6?4:3):(Math.max(...x.a.map(w=>w.length))>8?2:3),rows=Math.ceil(n/per);all.forEach((o,i)=>{const e=document.createElement('span');e.textContent=o.c;const row=i/per|0,inRow=Math.min(per,n-row*per);o.x=W*((i%per)+.5)/inRow+(B.zh?(Math.random()-.5)*W*.05:0);o.y=H*(.12+.76*(row+.5)/rows)+(Math.random()-.5)*14+(i%2?12:-12);e.style.left=o.x+'px';e.style.top=o.y+'px';o.e=e;box.append(e);const w=e.offsetWidth/2+4;o.x=Math.max(w,Math.min(W-w,o.x));e.style.left=o.x+'px'})
  let path=[],tries=0;const line=$('polyline',box),show=()=>{all.forEach(o=>o.e.classList.toggle('on',path.includes(o)));line.setAttribute('points',path.map(o=>o.x+','+o.y).join(' '))}
  for(;;){const v=await new Promise(done=>{let dn=false,h=setInterval(()=>{if(!alive(r)){clearInterval(h);done(null)}},200);const at=e=>{const b=box.getBoundingClientRect(),px=e.clientX-b.left,py=e.clientY-b.top;for(const o of all)if(Math.abs(px-o.x)<o.e.offsetWidth/2-2&&Math.abs(py-o.y)<o.e.offsetHeight/2-2){if(path[path.length-2]===o)path.pop();else if(!path.includes(o)){path.push(o);Sound.fx('click')}show()}}
   box.onpointerdown=e=>{box.setPointerCapture(e.pointerId);dn=true;path=[];at(e)};box.onpointermove=e=>{if(dn)at(e)};box.onpointerup=box.onpointercancel=()=>{if(!dn)return;dn=false;if(path.length<2){path=[];show();return}clearInterval(h);done(path.map(o=>o.c))}})
   if(!v||!alive(r))return;if(v.join('|')===x.a.join('|')){Sound.stopVoice();FX.ring(W/2,G.clientHeight*.7,B.h.c1,220);const d=hit(2);note(`<span class="${B.zh?'k':''}">${esc(x.t)}</span>`);await wait(620+d);break}
   tries++;const k=x.a.findIndex((c,i)=>v[i]!==c);hurt(x.t);note(tries>2?esc(x.t):k===v.length?'前面都对，还没连完':`第 ${k+1} 个不对`,1);await wait(500);if(!alive(r))return;await guard(r);if(!alive(r))return;path=[];show();if(tries>1)all.find(o=>o.c===x.a[0]).e.classList.add('tip')}
  if(!alive(r))return}},
// 吟唱大招
async chant(r){const m=$('#mode');for(const x of lines(3)){m.innerHTML=`<div class="ask"><small>${esc(x.q)}</small></div><div class="pan"><div class="chant ${x.t.length>(B.zh?34:60)?'lg':''}" ${B.zh?'':'lang="en"'}></div><div id="lv"></div></div>`
  let ok=false;for(let t=0;t<2&&!ok;t++){ok=await speak($('.chant'),x.t,$('#lv'),r,t?9:6);if(!alive(r)||ok===null)return;if(!ok){hurt(x.t);note('大声读出来，大招才放得出',1);await wait(500);if(!alive(r))return;await guard(r);if(!alive(r))return}}
  if(ok){B.en=B.h.need-1;const d=hit(2);await wait(500+d)}if(!alive(r))return}}
}
async function finale(r){B.hp=Math.max(.04,B.hp);hud();await banner('破！',B.h.ult[2]);if(!alive(r))return;ui2=2;ult();await wait(900);if(!alive(r))return;B.hp=0;hud();const e=pt('#foe',.45,.5);FX.flash('#ffffff',.8);for(let i=0;i<4;i++)setTimeout(()=>{FX.ring(...e,i%2?'#fff':B.h.c1,240,.6);FX.burst(...e,34,[B.h.c1,B.h.c2,'#ffd98a'],2)},i*130);$('#foe').animate([{opacity:1,scale:1},{opacity:0,scale:1.5,filter:'brightness(4)'}],{duration:700,fill:'forwards'});Sound.battle(false);Sound.fx('win');await wait(950);if(!alive(r))return
 const k=B.k,g=B.miss===0?'SS':B.miss<3?'S':B.miss<7?'A':'B',ord='B A S SS'.split(' ');if(!S.best[k]||ord.indexOf(g)>ord.indexOf(S.best[k]))S.best[k]=g;save();Sound.closeMic();$('#mode').innerHTML='';for(const q of['.bar','.sh','.en','.combo'])$(q)?.remove()
 $('#hero').style.cssText='left:50%;translate:-50% 0;bottom:34%;height:56%';const end=document.createElement('div');end.className='end';end.innerHTML=`<div class="rank s">${g}</div><b>${B.u.boss}被打败了</b><span>最高 ${B.max} 连击　失误 ${B.miss} 次</span>${B.lost.length?`<div class="mis">要多练：${B.lost.slice(0,8).map(esc).join('、')}</div>`:''}<button class="gold" id="dc">默写 10 题，让英雄觉醒</button><button class="line" id="ag">再战一场</button><button class="line" id="hm">换人物、换单元</button>`;ui.append(end);$('#dc').onclick=()=>dict(k);$('#ag').onclick=()=>start(k);$('#hm').onclick=home}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&B&&$('#ps')&&!$('.box'))pause()})
const h0=location.hash.slice(1);if(UNITS[h0]){S.unit=h0;S.tab=h0.slice(0,2);history.replaceState(null,'',location.pathname)}
home()
window.__a={S,B:()=>B,MODES,mic:v=>{mic=v}} // 测试用
})()
