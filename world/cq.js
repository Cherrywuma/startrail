// 选择题、填空题：都由程序判对错；表达题：讲完对照要点打勾。支持按年级自动切换五年级/二年级题库
import {isSpring,isG2} from './grades.js'
import {ZH} from './q/zh.js'
import {ZH2} from './q/zh2.js'
import {EN} from './q/en.js'
import {EN2} from './q/en2.js'
import {OLD,XZ} from './q/old.js'
import {FILL} from './q/fill.js'
import {SAY} from './q/say.js'
import * as autumn from './q/g2.js'
import * as spring from './q/spring.js'
export const {G2_PACKS,G2_ZH,G2_EN,G2_XZ,G2_FILL,G2_SAY,G2_MATH_C}=isSpring?spring:autumn
import './q/math.js'
const CODE={词语成语:'c',句子修辞:'j',课文理解:'k',习作常识:'x',古诗文:'p',语法:'g',词汇:'v',句型:'t',情景:'s',语音:'y',阅读:'r',概念辨析:'m'}
const lines=s=>(s||'').split('\n').filter(l=>l.trim())
const AU=k=>{const f=window.AUDIO?.[k];return f?(f.startsWith('../')?f:'../dictation/'+f):null}
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const mix=(a,r)=>a.map(x=>[r(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
export const newSeed=()=>Math.floor(Math.random()*4294967296)
const packOf=id=>(isG2?G2_PACKS:(window.PACKS||[])).find(p=>p.id===id),secs=(id,f)=>(packOf(id)?.secs||[]).filter(f).flatMap(s=>lines(s.list).map(l=>l.split('|').map(x=>x.trim())))
const ZH_A=isG2?G2_ZH:ZH,ZH_B=isG2?{}:ZH2,EN_A=isG2?G2_EN:EN,EN_B=isG2?{}:EN2,OLD_A=isG2?{}:OLD,XZ_A=isG2?G2_XZ:XZ,FILL_A=isG2?G2_FILL:FILL,SAY_A=isG2?G2_SAY:SAY
// ───── 现出的题 ─────
const PY=id=>lines(ZH_A[id]?.py).map(l=>l.split('|')),XL=id=>lines(XZ_A[id]).map(l=>{const [w,c,b,why]=l.split(':');return[w,c,[...b],why]}).filter(x=>x[0].includes(x[1])&&x[2].length)
const dot=(w,c)=>w.replace(c,`<em class="dt">${c}</em>`)
function sets(L,r,one,good,bad,tell){const n=4,k=L.length>=12?3:2,P=mix(L,r).slice(0,n*k),odd=Math.floor(r()*n),out=[],all=[];for(let i=0;i<n;i++){const g=P.slice(i*k,i*k+k),err=one?i!==odd:i===odd,b=err?Math.floor(r()*k):-1;if(err)all.push(tell(g[b]));out.push({h:g.map((x,j)=>j===b?bad(x,r):good(x)).join('　'),ok:i===odd,why:one||err?'':'这一项没有错。'})}return{L:out,why:all.join(one?'；':'')+'。'}}
const EW=id=>secs(id,s=>s.k==='e'&&/^w\d?$/.test(s.id)).filter(f=>isG2||AU(f[0])),ES=id=>secs(id,s=>s.k==='e'&&!/^w\d?$/.test(s.id)&&s.id!=='mine').filter(f=>(isG2||AU(f[0]))&&f[0].length>8)
const parts=s=>s.replace(/（.*?）|\(.*?\)|…/g,'').split(/[；，、;,\/]/).map(x=>x.trim()).filter(Boolean),clash=(a,b)=>parts(a).some(x=>parts(b).some(y=>x===y||x.length>1&&y.includes(x)||y.length>1&&x.includes(y)))
const near=(a,L,key,n,r)=>{const cs=new Set(key(a).toLowerCase().split(/\W+/).length>2?key(a).toLowerCase().split(/\W+/):[...key(a)]),out=[];for(const x of L.map(x=>[[...cs].filter(c=>c&&key(x).toLowerCase().includes(c)).length/Math.sqrt(key(x).length+1)+r()*.5,x]).sort((p,q)=>q[0]-p[0]).map(x=>x[1]))if(out.length<n&&x!==a&&x[0]!==a[0]&&!clash(x[1],a[1])&&!out.some(y=>y[0]===x[0]||clash(y[1],x[1])))out.push(x);return out}
const word=x=>!/ /.test(x[0]),kin=(L,a)=>{const s=L.filter(x=>word(x)===word(a));return s.length>5?s:L}
const POET={咏柳:'贺知章',村居:'高鼎',绝句:'杜甫',晓出净慈寺送林子方:'杨万里',示儿:'陆游',题临安邸:'林升',己亥杂诗:'龚自珍',游子吟:'孟郊',山居秋暝:'王维',枫桥夜泊:'张继',早春呈水部张十八员外:'韩愈',渔歌子:'张志和',观书有感:'朱熹',少年中国说:'梁启超',梅花:'王安石',小儿垂钓:'胡令能',登鹳雀楼:'王之涣',望庐山瀑布:'李白',江雪:'柳宗元',夜宿山寺:'李白'},DYN={贺知章:'唐代',高鼎:'清代',杜甫:'唐代',杨万里:'宋代',陆游:'宋代',林升:'宋代',朱熹:'宋代',王安石:'宋代',龚自珍:'清代',梁启超:'清代末年',孟郊:'唐代',王维:'唐代',张继:'唐代',韩愈:'唐代',张志和:'唐代',胡令能:'唐代',王之涣:'唐代',李白:'唐代',柳宗元:'唐代'},ttl=f=>f[2].replace(/[《》]/g,'')
const PL=()=>PL.c??=(isG2?['zh1','zh3','zh4','zh5','zh7','zh9']:['zh4','zh6','zh7','zh8','zh9']).flatMap(id=>secs(id,s=>s.k==='t')).filter((f,i,a)=>a.findIndex(g=>g[0]===f[0])===i),bare=s=>s.replace(/[，。？！]/g,'')
const enAudio=w=>{const a=AU(w);return a?{c:[a],spoken:w}:{tts:w}}
const GEN={
y0:{cat:'字音',on:id=>PY(id).length>7,mk(id,r){const o=sets(PY(id),r,1,x=>`${dot(x[0],x[1])}（${x[2]}）`,x=>`${dot(x[0],x[1])}（${x[3]}）`,x=>`“${x[0]}”的“${x[1]}”读 ${x[2]}`);return{q:'加点字的读音，全部正确的一项是',...o}}},
y1:{cat:'字音',on:id=>PY(id).length>7,mk(id,r){const o=sets(PY(id),r,0,x=>`${dot(x[0],x[1])}（${x[2]}）`,x=>`${dot(x[0],x[1])}（${x[3]}）`,x=>`“${x[0]}”的“${x[1]}”应该读 ${x[2]}，不读 ${x[3]}`);return{q:'加点字的读音，<b>有错误</b>的一项是',...o}}},
z0:{cat:'字形',on:id=>XL(id).length>7,mk(id,r){const o=sets(XL(id),r,1,x=>x[0],(x,r)=>x[0].replace(x[1],x[2][Math.floor(r()*x[2].length)]),x=>`“${x[0]}”的“${x[1]}”写错了`);return{q:'下列词语中，没有错别字的一项是',...o}}},
z1:{cat:'字形',on:id=>XL(id).length>7,mk(id,r){let e;const o=sets(XL(id),r,0,x=>x[0],(x,r)=>(e=x,x[0].replace(x[1],x[2][Math.floor(r()*x[2].length)])),x=>`应该是“${x[0]}”。${x[3].replace(/。$/,'')}`);return{q:'下列词语中，<b>有错别字</b>的一项是',...o,e}}},
z2:{cat:'字形',on:id=>XL(id).some(x=>x[2].length>1),mk(id,r){const x=mix(XL(id).filter(x=>x[2].length>1),r)[0],h=c=>x[0].replace(x[1],c),a=AU('听写 '+x[0])||AU(x[0]);return{q:'哪一个写对了？',c:a?[a]:[],spoken:x[0],tts:a?null:x[0],ttsLang:'zh-CN',L:[{h:x[0],ok:true},...x[2].map(c=>({h:h(c),ok:false}))],why:x[3]}}},
s0:{cat:'古诗文',on:id=>secs(id,s=>s.k==='t').length>(isG2?1:2),mk(id,r){const a=mix(secs(id,s=>s.k==='t'),r)[0],n=bare(a[1]).length,d=f=>Math.abs(bare(f[1]).length-n)*2+(f[2]===a[2]?0:1),o=mix(PL().filter(f=>f[1]!==a[1]),r).sort((x,y)=>d(x)-d(y)).slice(0,3);return{q:`“${a[0]}”的下一句是`,L:[{h:a[1],ok:true},...o.map(f=>({h:f[1],ok:false,why:`这一句的上句是“${f[0]}”。`}))],why:`${a[0]}，${a[1]}。出自${a[2]}`}}},
s1:{cat:'古诗文',on:id=>new Set(secs(id,s=>s.k==='t').map(f=>f[2])).size>1,mk(id,r){const a=mix(secs(id,s=>s.k==='t'),r)[0],o=mix([...new Set(PL().map(f=>f[2]))].filter(t=>t!==a[2]),r).slice(0,3);return{q:`“${a[0]}，${a[1].replace(/。$/,'')}”出自`,L:[{h:a[2],ok:true},...o.map(t=>({h:t,ok:false}))],why:`这两句出自${a[2]}`}}},
s2:{cat:'古诗文',on:id=>secs(id,s=>s.k==='t').length>(isG2?1:2),mk(id,r){const a=mix(secs(id,s=>s.k==='t'),r)[0],n=bare(a[0]).length,d=f=>Math.abs(bare(f[0]).length-n)*2+(f[2]===a[2]?0:1),o=mix(PL().filter(f=>f[0]!==a[0]),r).sort((x,y)=>d(x)-d(y)).slice(0,3);return{q:`“${a[1].replace(/。$/,'')}”的上一句是`,L:[{h:a[0],ok:true},...o.map(f=>({h:f[0],ok:false,why:`这一句的下句是“${bare(f[1])}”。`}))],why:`${a[0]}，${a[1]}。出自${a[2]}`}}},
s3:{cat:'古诗文',on:id=>secs(id,s=>s.k==='t').some(f=>POET[ttl(f)]),mk(id,r){const a=mix(secs(id,s=>s.k==='t').filter(f=>POET[ttl(f)]),r)[0],p=POET[ttl(a)],o=mix(Object.keys(DYN).filter(x=>x!==p),r).slice(0,3);return{q:`“${a[0]}，${bare(a[1])}”的作者是`,L:[p,...o].map(x=>({h:`${DYN[x]} ${x}`,ok:x===p})),why:`这两句出自${a[2]}，作者是${DYN[p]}的${p}`}}},
l0:{cat:'听力',on:id=>EW(id).length>(isG2?3:5),mk(id,r){const L=EW(id),a=mix(L,r)[0],o=near(a,kin(L,a),x=>x[0],3,r);return{q:'听一听，它是什么意思？',...enAudio(a[0]),L:[a,...o].map(x=>({h:x[1],ok:x===a,why:x===a?'':`“${x[1]}”是 ${x[0]}。`})),why:`听到的是 ${a[0]}，${a[1]}`}}},
l1:{cat:'听力',on:id=>EW(id).length>(isG2?3:5),mk(id,r){const L=EW(id),a=mix(L,r)[0],o=near(a,kin(L,a),x=>x[0],3,r);return{q:'听一听，你听到的是哪一个？',...enAudio(a[0]),L:[a,...o].map(x=>({h:x[0],ok:x===a,why:x===a?'':`${x[0]} 是“${x[1]}”。`})),why:`听到的是 ${a[0]}，${a[1]}`}}},
l2:{cat:'听力',on:id=>ES(id).length>(isG2?2:5),mk(id,r){const L=ES(id),a=mix(L,r)[0],o=near(a,L,x=>x[1],2,r);return{q:'听句子，选出它的意思',...enAudio(a[0]),L:[a,...o].map(x=>({h:x[1],ok:x===a})),why:`听到的是：${a[0]}`}}},
l3:{cat:'听力',on:id=>ES(id).length>(isG2?2:5),mk(id,r){const L=ES(id),a=mix(L,r)[0],o=near(a,L,x=>x[0],2,r);return{q:'听一听，你听到的是哪一句？',...enAudio(a[0]),L:[a,...o].map(x=>({h:x[0],ok:x===a,why:x===a?'':`这一句的意思是“${x[1].replace(/。$/,'')}”。`})),why:a[1]}}},
m0:{cat:'词义',on:id=>EW(id).length>(isG2?3:5),mk(id,r){const L=EW(id),a=mix(L,r)[0],o=near(a,kin(L,a),x=>x[0],3,r);return{q:`“${a[1]}”用英语说是`,L:[a,...o].map(x=>({h:x[0],ok:x===a,why:x===a?'':`${x[0]} 是“${x[1]}”。`})),why:`${a[1]} ${a[0]}`}}},
m1:{cat:'词义',on:id=>ES(id).length>(isG2?2:5),mk(id,r){const L=ES(id),a=mix(L,r)[0],o=near(a,L,x=>x[0],2,r);return{q:`“${a[1]}”用英语说是`,L:[a,...o].map(x=>({h:x[0],ok:x===a,why:x===a?'':`这一句的意思是“${x[1].replace(/。$/,'')}”。`})),why:a[0]}}}}
// ───── 填空：点字块、字母块或者单词块 ─────
const tiles=(ans,extra,r)=>mix([...ans,...extra],r),COMMON=[...'aeiostrnlhdy']
const letters=(w,r)=>tiles([...w],mix(COMMON.filter(c=>!w.includes(c)),r).slice(0,w.length>7?2:3),r)
const hole=(s,a,b)=>[...s].map((c,i)=>i>=a&&i<b?'＿':c).join('')
const W4=id=>[...new Set(secs(id,s=>s.k==='w').map(f=>f[0]))].filter(w=>[...w].length===4&&!/[，。、]/.test(w))
const ORD=id=>ES(id).filter(f=>{const n=f[0].split(' ').length;return n>2&&n<9&&!/[.?!,].+/.test(f[0].slice(0,-1))&&!/ (and|or) |sometimes|usually|too[.?]/i.test(f[0])})
const FG={
f0:{cat:'古诗文',on:id=>secs(id,s=>s.k==='t').length>(isG2?1:2),mk(id,r){const a=mix(secs(id,s=>s.k==='t'),r)[0],up=r()<.4,s=a[up?0:1],c=[...s].filter(x=>!/[，。？！]/.test(x)),n=c.length>4?2+Math.floor(r()*2):2,k=Math.floor(r()*(c.length-n+1)),ans=c.slice(k,k+n),h=hole(c.join(''),k,k+n);const o=mix([...new Set(PL().flatMap(f=>[...bare(f[0]+f[1])]))].filter(x=>!bare(a[0]+a[1]).includes(x)),r).slice(0,5);return{q:`把诗句补完整：${up?h+'，'+a[1]:a[0]+'，'+h+'。'}`,ans,T:tiles(ans,o,r),why:`${a[0]}，${a[1]}。出自${a[2]}`}}},
f1:{cat:'词语',on:id=>W4(id).length>2,mk(id,r){const L=W4(id),w=mix(L,r)[0],k=r()<.5?0:2,ans=[...w].slice(k,k+2),near=XL(id).filter(x=>ans.includes(x[1])).flatMap(x=>x[2]),o=[...new Set([...near,...mix(L.filter(x=>x!==w).flatMap(x=>[...x]),r)])].filter(c=>!w.includes(c)).slice(0,6);return{q:`把词语补完整：${hole(w,k,k+2)}`,c:[AU('听写 '+w)||AU(w)].filter(Boolean),ans,T:tiles(ans,o,r),why:w}}},
f2:{cat:'看拼音写字',on:id=>PY(id).length>7,mk(id,r){const P=mix(PY(id),r),g=[P[0],P.find(x=>x[1]!==P[0][1]&&x[2]!==P[0][2])],ans=g.map(x=>x[1]),o=[...new Set([...P.slice(2).map(x=>x[1]),...mix(XL(id),r).flatMap(x=>x[2])])].filter(c=>!g.some(x=>x[0].includes(c))),py=new Set(g.map(x=>x[2]));return{q:'看拼音，把字填进去：'+g.map(x=>x[0].replace(x[1],`（${x[2]}）`)).join('　'),ans,T:tiles(ans,o.filter(c=>!P.some(x=>x[1]===c&&py.has(x[2]))).slice(0,6),r),why:g.map(x=>x[0]).join('，')}}},
g0:{cat:'拼单词',on:id=>EW(id).filter(f=>/^[a-z]{3,10}$/.test(f[0])).length>3,mk(id,r){const a=mix(EW(id).filter(f=>/^[a-z]{3,10}$/.test(f[0])),r)[0];return{q:`“${a[1]}”用英语怎么写？`,ans:[...a[0]],T:letters(a[0],r),why:`${a[1]} ${a[0]}`,en:1,au:AU(a[0]),tts:AU(a[0])?null:a[0]}}},
g1:{cat:'连词成句',on:id=>ORD(id).length>2,mk(id,r){const a=mix(ORD(id),r)[0],ans=a[0].split(' ');let T=mix(ans,r);if(T.join(' ')===a[0])T=[...ans].reverse();return{q:`连词成句：${a[1]}`,ans,T,sep:' ',why:a[0],en:1,au:AU(a[0]),tts:AU(a[0])?null:a[0]}}}}
// ───── 一个单元有哪些题 ─────
const cache={};export function bankC(pid){if(cache[pid])return cache[pid];const o=[],put=(c,i,x)=>o.push({id:pid+'#'+c+i,pid,k:'c',c,...x});const src=[ZH_A[pid],ZH_B[pid],EN_A[pid],EN_B[pid],isG2?G2_MATH_C[pid]:null].filter(Boolean),n={};
 for(const S of src)for(const [k,v]of Object.entries(S)){if(k==='py')continue;const rows=k==='读'?v.flatMap(([p,q])=>lines(q).map(l=>[p,l])):lines(v).map(l=>k==='阅读'?[l.slice(0,l.indexOf('@')),l.slice(l.indexOf('@')+1)]:[null,l]),c=k==='读'?'r':CODE[k]||'c';for(const [ps,l]of rows){const i=n[c]=(n[c]??-1)+1;put(c,i,{cat:'选择·'+(k==='读'?'阅读':k),ps,rd:ps?pid+ps.slice(0,24):null,raw:l})}}
 for(const [g,G]of Object.entries(GEN))if((/^[yzs]/.test(g)?/^zh/:/^en/).test(pid)&&G.on(pid))put('@',g,{cat:'选择·'+G.cat,gen:g})
 lines(OLD_A[pid]).forEach((l,i)=>{const [les,sp,...f]=l.split('|');let ps=null;if(sp==='1'){const k=f[0].indexOf('@');ps=f[0].slice(0,k);f[0]=f[0].slice(k+1)}put('o',i,{cat:'选择·课文基础',old:1,les:ps||les==='古诗三首'?null:les,ps,raw:f.join('|')})})
 for(const [g,G]of Object.entries(FG))if((g[0]==='f'?/^zh/:/^en/).test(pid)&&G.on(pid))o.push({id:pid+'#@'+g,pid,k:'f',c:'@',cat:'填空·'+G.cat,gen:g})
 lines(FILL_A[pid]).forEach((l,i)=>o.push({id:pid+'#f'+i,pid,k:'f',c:'f',cat:'填空·'+(pid[0]==='z'?'课文要点':'词形变化'),raw:l}))
 lines(SAY_A[pid]).forEach((l,i)=>o.push({id:pid+'#!'+i,pid,k:'s',c:'!',cat:'思维表达',raw:l}))
 return cache[pid]=o}
const find=id=>bankC(id.slice(0,id.indexOf('#'))).find(e=>e.id===id)
export function itemC(id,seed){const e=find(id);if(!e)return null;const s=seed??newSeed(),r=rng(s);if(e.k==='s')return sayC(e);if(e.k==='f')return fillC(e,s,r);let q,L,why='',c,spoken,tts,ttsLang;if(e.gen){const o=GEN[e.gen].mk(e.pid,r);({q,L,why,c,spoken,tts,ttsLang}=o)}else{const f=e.raw.split('|');q=(e.les?`<small class="ls">《${e.les}》</small>`:'')+f[0];why=f.at(-1);L=f.slice(1,-1).map((h,i)=>({h,ok:!i,why:''}))}
 L=mix(L,r);if(L.filter(x=>x.ok).length!==1||L.length<3)return null
 return{id,kind:'cq',k:'c',auto:1,pid:e.pid,sid:'#'+e.c,seed:s,gen:e.gen,rd:e.rd,cat:e.cat,w:'pick',q,ps:e.ps,why:why.replace(/([^。！？.!?”])$/,'$1。'),t:L.find(x=>x.ok).h,ch:{w:'pick',L},c,spoken,tts,ttsLang}}
function fillC(e,s,r){let o;if(e.gen)o=FG[e.gen].mk(e.pid,r);else{const f=e.raw.split('|');if(e.pid[0]==='z')o={q:f[0],ans:[...f[1]],T:tiles([...f[1]],[...f[2]],r),why:f[3]};else o={q:f[0],ans:[...f[1]],T:letters(f[1],r),why:f[2],en:1}}
 const sep=o.sep||'';return{id:e.id,kind:'cq',k:'f',auto:1,pid:e.pid,sid:'#f',seed:s,gen:e.gen,cat:e.cat,w:'tile',q:o.q.replace(/＿+/g,m=>`<span class="nw">${m}</span>`),t:o.ans.join(sep),why:o.why.replace(/([^。！？.!?”])$/,'$1。'),ch:{w:'tile',T:o.T,n:o.ans.length,sep,en:o.en},c:o.c,au:o.au,afterSpeech:o.tts}}
function sayC(e){const [q,a,b,c,p,t]=e.raw.split('|');return{id:e.id,kind:'say',k:'s',pid:e.pid,sid:'#!',seed:0,cat:e.cat,q,plan:[a,b,c],pts:p.split('；'),t,en:e.pid[0]==='e'}}
