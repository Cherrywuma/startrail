// 题库接口：支持按年级切换存档与题库。五年级使用听写默写+五上题库，二年级使用人教语文+译林英语+苏教数学
import {GRADE,isG2} from './grades.js'
import {G2_PACKS} from './cq.js'
import {bankC,itemC} from './cq.js'
export {bankC,itemC}
const load=(k,d)=>{try{return JSON.parse(localStorage[k])||d}catch{return d}},store=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}}
export {load,store}
const D='../dictation/',AU=k=>{const f=window.AUDIO?.[k];return f?(f.startsWith('../')?f:D+f):null}
export const SAVE=GRADE.saveKey
export const save=load(SAVE,{});save.ok??={};save.best??={};save.wrong??={};save.own??=['gun','blade'];export const keep=()=>store(SAVE,save)
const clean=s=>s.replace(/[，。]/g,''),mixUp=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
// 一条内容变成一道题。kind：box=田字格 line=横线 en=四线格 math=演算
function make(pid,sec,l,i){const f=l.split('|').map(x=>x.trim()),k=sec.k,b={id:pid+sec.id+':'+i,pid,sid:sec.id,i,k}
 if(k==='w'){const a=AU('听写 '+f[0])||AU(f[0]);return{...b,kind:'box',t:f[0],c:a?[a]:[],spoken:f[0],tts:a?null:f[0],ttsLang:'zh-CN',tip:'听词语，写下来'}}
 if(k==='t'){const n=clean(f[1]),a=AU(f[0]);return{...b,kind:n.length>8?'line':'box',t:n.length>8?f[1]:n,full:f[0]+'，'+f[1],from:f[2],c:a?[a]:[],spoken:f[0],tts:a?null:f[0],ttsLang:'zh-CN',tip:'听上句，写下句'}}
 if(k==='q'){const en=/^en/.test(pid)&&/^[\x20-\x7e’‘]+$/.test(f[1]),a=AU(f[0]);return{...b,kind:en?'en':'line',t:f[1],q:f[0],spoken:f[0],ttsLang:/[一-龥]/.test(f[0])?'zh-CN':'en-US',c:a?[a]:[],tip:'写出答案',free:!en&&f[1].length>5}}
 const en=AU(f[0]),zh=AU('中 '+f[1]);return{...b,kind:'en',t:f[0],zh:f[1],spoken:f[0],en,zc:zh,c:f[2]==='2'?[en,zh]:Math.random()<.5&&zh?[zh]:[en||zh],tip:'听一听，写英文',tts:!en&&!zh?f[0]:null}}
const CAT={w:'字词',w1:'字词',w2:'字词',t:'古诗文',m:'重点句子',k:'手法和中心思想',know:'说明方法',c:'内容和习作',pk:'手法和感情',g:'语法句子',r:'语法规则',g1:'语法规则',s1:'课文扩展',s2:'课文扩展',wr:'写作句子',ct:'课文扩展',c1:'课文扩展',mine:'课本原文'}
const cache={};export function pack(pid){if(cache[pid])return cache[pid];const src=isG2?G2_PACKS:(window.PACKS||[]),p=src.find(x=>x.id===pid);if(!p)return cache[pid]=[];const orig=!isG2?load('dictation.v1',{}).orig?.[pid]:null,S=[...p.secs];if(orig?.trim())S.unshift({id:'mine',k:'e',list:orig})
 const L=S.filter(s=>s.id!=='sq').flatMap(s=>s.list.split('\n').filter(x=>x.trim()).map((l,i)=>({...make(pid,s,l,i),cat:s.k==='w'?'字词':s.k==='t'?'古诗文':CAT[s.id]||s.n})));return cache[pid]=L.filter(x=>x.t)}
// 数学：每课一种题，k=0 母题，1–3 变式
const FIN={zh:GRADE.units.zh,en:GRADE.units.en},ALL=GRADE.units.math
const MID=u=>GRADE.mathPrefix+u
const dec=v=>(String(v).split('.')[1]||'').length,fix=(v,d)=>+(+v).toFixed(Math.max(d,0))
function options(q){const A=+q.ans,d=dec(A),o=new Map,put=(v,w)=>{v=+(+v).toFixed(4);if(v>0&&Math.abs(v-A)>1e-9&&!o.has(v)&&o.size<3&&dec(v)<=Math.max(d,1)+1&&v<A*60+60)o.set(v,w||'')};for(const [v,w]of window.MathKit.mix(q.traps||[]))put(v,w)
 const mid=[];for(const st of q.steps||[])for(const m of String(st[0]).replace(/<[^>]+>/g,'').matchAll(/= ?(\d+(?:\.\d+)?)/g))mid.push(+m[1]);for(const v of window.MathKit.mix(mid))put(v);const int=Number.isInteger(A);for(const v of window.MathKit.mix(int?A<13?[A+1,A-1,A+2,A*2]:[A*2,A/2,A+10,A-10,A+1]:[A*10,A/10,fix(A+10**-d,d),fix(A+1,d),fix(A-10**-d,d)]))if(!int||Number.isInteger(v))put(v);for(let n=2;o.size<3&&n<9;n++)put(A+n);return[[A,''],...o]}
export function mathItem(u,li,k,seed,force){const s=seed??Math.floor(Math.random()*4294967296);window.MathKit.seed(s);const list=window.MathData?.[MID(u)];if(!list||!list[li])return null;const les=list[li],q=les.make(k);if(!q||!['num','pick','multi','tap'].includes(q.type))return null
 const U=q.unit?' '+q.unit:'',simple=q.type==='num'&&k<2&&Number.isInteger(+q.ans)&&q.ans<1000,w=force||(q.type==='num'?simple&&s%10<5?'num':'pick':q.type);let ch
 if(q.type==='num')ch=w==='num'?{w,unit:q.unit||'',traps:q.traps}:{w:'pick',L:window.MathKit.mix(options(q)).map(([v,t])=>({h:v+U,ok:v===+q.ans,why:t}))}
 else if(q.type==='pick')ch={w,L:window.MathKit.mix(q.options).map(o=>({h:o,ok:o===q.ans,why:''}))};else if(q.type==='multi')ch={w,L:q.options.map(o=>({h:o,ok:q.ans.split(',').includes(o)}))};else ch={w}
 ch.pic=q.pics||ch.L?.some(o=>/<svg/.test(o.h));const t=q.type==='num'?q.ans+U:q.type==='multi'?q.ans.replaceAll(',','、'):q.type==='tap'?'图上标出的点':q.ans
 return{id:`m${u}:${li}:${k?'v':0}`,kind:'math',fc:force,k:'m',auto:1,u,li,mk:k,seed:s,w:ch.w,t,ans:q.ans,ch,q:q.type==='tap'?q.q.replace(/<b>点一点<\/b>/,'<b>在图上点一点</b>'):q.q,pic:q.pic,steps:q.steps,cat:les.title,les:les.title,nt:q.type==='num'}}
export const again=x=>{const y=x.kind==='math'?mathItem(x.u,x.li,x.mk):x.kind==='cq'?itemC(x.id):null;return y?{...y,re:1}:x}
export const toPick=x=>x?.ch?.w==='num'?mathItem(x.u,x.li,x.mk,x.seed,'pick')||x:x
export const lessons=u=>window.MathData?.[MID(u)]||[]
// 掌握情况
export function points(lv){const m={},add=(c,id)=>{(m[c]??=[]).push(id)};if(lv.sub==='math'){for(const u of lv.fin?ALL:[lv.tier])lessons(u).forEach((l,li)=>{if(!canMath(u,li))return;add(lv.fin?'第'+'一二三四五六七八'[u-1]+'单元':l.title,`m${u}:${li}:0`);add(lv.fin?'第'+'一二三四五六七八'[u-1]+'单元':l.title,`m${u}:${li}:v`)});for(const u of lv.fin?ALL:[lv.tier])for(const x of bankC('m'+u))add(x.cat,x.id)}else for(const p of unitsOf(lv)){for(const x of pack(p))add(x.cat,x.id);for(const x of bankC(p))add(x.cat,x.id)}return m}
const mc={};export function canMath(u,li){const k=u+':'+li;return mc[k]??=!!mathItem(u,li,0)}
export const unitsOf=lv=>lv.fin?(FIN[lv.sub]||ALL).map(n=>lv.sub+n):[lv.id]
export const isOk=id=>!!save.ok[id]
export const isHalf=id=>!save.ok[id]&&!!save.half?.[id]
export function mastery(lv){const L=Object.values(points(lv)).flat();return[L.filter(isOk).length,L.length]}
const wrongDict=()=>isG2?{}:(load('dictation.v1',{}).wrong||{})
const own=x=>isG2||/^[mcfs]$/.test(x.k)
export const isWrong=x=>own(x)?!!save.wrong[x.id]:(wrongDict()[x.pid+x.sid]||[]).includes(x.i)
export function mark(x,ok){save.half??={};const lit=!!save.ok[x.id];if(ok){if(x.auto&&!save.half[x.id]&&!lit)save.half[x.id]=1;else save.ok[x.id]=1}else{delete save.ok[x.id];delete save.half[x.id]}if(own(x)){if(ok)delete save.wrong[x.id];else save.wrong[x.id]={k:x.mk,s:x.seed}}else{const d=load('dictation.v1',{});d.wrong??={};const k=x.pid+x.sid,s=new Set(d.wrong[k]||[]);ok?s.delete(x.i):s.add(x.i);d.wrong[k]=[...s].sort((a,b)=>a-b);if(!ok&&d.best?.[k]===100)d.best[k]=99;store('dictation.v1',d)}keep()}
const kindOf=x=>x.k==='w'||x.k==='e'&&/^w\d?$/.test(x.sid)?'W':x.k==='t'?'T':x.k==='q'?'Q':x.sid==='mine'?'O':x.sid==='g'?'G':'S'
const saySort=L=>L.map(e=>[(save.wrong[e.id]?0:isOk(e.id)?2:1)+Math.random()*.9,e]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
export function dealer(lv,D={}){const used=new Set,said=n=>saySort((lv.sub==='math'?(lv.fin?ALL:[lv.tier]).map(u=>'m'+u):unitsOf(lv)).flatMap(bankC).filter(e=>e.k==='s'&&!used.has(e.id))).slice(0,n).map(e=>(used.add(e.id),itemC(e.id))),rank=x=>(isWrong(x)?0:isOk(x.id)?2:1)+Math.random()*.9
 const take1=(L,n)=>{const a=L.filter(x=>!used.has(x.id)).map(x=>[rank(x),x]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]);a.forEach(x=>used.add(x.id));return a}
 if(lv.sub==='math'){const ownU=lv.fin?ALL:[lv.tier],mk=U=>{const all=[];for(const u of U)lessons(u).forEach((_,li)=>canMath(u,li)&&all.push([u,li]));return{all,q:[]}},A=mk(ownU),B=D.mixed&&!lv.fin?mk(ALL.filter(u=>u!==lv.tier)):null;let turn=0
  const next=(v,cc)=>{const K=B&&++turn%2===0?B:A;if(!K.q.length)K.q=K.all.map(([u,li])=>{const w=save.wrong[`m${u}:${li}:0`]||save.wrong[`m${u}:${li}:v`],o=isOk(`m${u}:${li}:0`)+isOk(`m${u}:${li}:v`);return[(w?0:1+o*.5)+Math.random()*.8,u,li]}).sort((a,b)=>a[0]-b[0]);const at=cc?K.q.findIndex(q=>lessons(q[1])[q[2]].cc):0,[,u,li]=K.q.splice(Math.max(0,at),1)[0],miss=!isOk(`m${u}:${li}:0`);return mathItem(u,li,D.lvl?1+Math.floor(Math.random()*3):v===0||miss&&v<3&&Math.random()<.5?0:1+Math.floor(Math.random()*3))||next(v,cc)}
  const encLen=i=>isG2?(3+(D.lvl?1:0)):((i%2?4:5)+(D.lvl?1:0))
  return{enc:i=>Array.from({length:encLen(i)},(_,j)=>next(j?i:0,j%3===1)),one:()=>next(1),duel:n=>Array.from({length:n},(_,j)=>toPick(next(j%2?2:0,j%2===0))),say:()=>said(1),skill:(k,n)=>{if(k==='s')return said(n);if(k==='c')return Array.from({length:n},(_,j)=>toPick(next(j%3,j%2===0)));const o=[];if(k==='f')for(let t=0;t<200&&o.length<n;t++){const x=next(t%3);if(x.nt)o.push(mathItem(x.u,x.li,x.mk,x.seed,'num'))}return o},boss:()=>Array.from({length:3},()=>Array.from({length:isG2?2:(D.lvl===2?3:2)},()=>next(3)))}}
 const mine=unitsOf(lv),L=mine.flatMap(pack),Lo=D.mixed&&!lv.fin?FIN[lv.sub].filter(n=>lv.id!==lv.sub+n).flatMap(n=>pack(lv.sub+n)):[],g=(...c)=>{const a=L.filter(x=>c.includes(kindOf(x)));a.o=Lo.filter(x=>c.includes(kindOf(x)));return a},take=(L,n)=>{if(L.o?.length&&n>1){const k=Math.floor(n/2);return mixUp([...take1(L,n-k),...take1(L.o,k)])}return take1(L,n)}
 const W1=g('W'),T1=g('T'),Q=g('Q'),O=g('O'),Gm=g('G'),S=g('S')
 const zh=lv.sub==='zh',orig=n=>{const a=take(O,n);return a.length<n?[...a,...take(S.length?S:Gm,n-a.length)]:a}
 const cf=e=>e.k!=='s',C0=mine.flatMap(bankC).filter(cf),Co=D.mixed&&!lv.fin?FIN[lv.sub].filter(n=>lv.id!==lv.sub+n).flatMap(n=>bankC(lv.sub+n)).filter(cf):[]
 const rk=e=>(save.wrong[e.id]?0:isOk(e.id)?e.gen?1.5:2.2:1)+(e.old?D.lvl?1.6:.85:0)+Math.random()*.9
 const pickC=(L,n)=>{const R=L.filter(e=>!used.has(e.id)).map(e=>[rk(e),e]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),out=[],c={};for(let lim=1;out.length<n&&lim<9;lim+=lim>1?6:1)for(const e of R){if(out.length>=n)break;if(used.has(e.id)||(c[e.cat]||0)>=lim)continue;c[e.cat]=(c[e.cat]||0)+1;used.add(e.id);out.push(e)}return out}
 const real=L=>L.map(e=>itemC(e.id)||itemC(e.id)).filter(Boolean)
 const takeC=(n,ks='cf',silent=false)=>{const ok=L=>L.filter(e=>!e.rd&&ks.includes(e.k)&&(!silent||e.cat!=='选择·听力')),k=Co.length&&n>1?Math.floor(n/2):0;let a=[...pickC(ok(C0),n-k),...pickC(ok(Co),k)];for(const g of[1,0])if(a.length<n){for(const e of C0)if(!e.rd&&ks.includes(e.k)&&(!g||e.gen))used.delete(e.id);a=[...a,...pickC(ok(C0).filter(e=>!a.includes(e)),n-a.length)]}return real(a)}
 const readC=()=>{const G={};for(const e of C0)if(e.rd&&!used.has(e.id))(G[e.rd]??=[]).push(e);const L=Object.values(G).filter(a=>a.length>1).map(a=>[a.reduce((n,e)=>n+rk(e),0)/a.length,a]).sort((a,b)=>a[0]-b[0]);if(!L.length)return[];L[0][1].forEach(e=>used.add(e.id));return real(L[0][1])}
 const withRead=n=>{const a=readC();return[...takeC(Math.max(0,n-a.length)),...a]}
 const wr=a=>a.length?a:W1.length?take(W1,isG2?1:2):take(T1,isG2?1:2)
 const H=isG2
  ?(zh?[()=>take(W1,1),()=>T1.length?take(T1,1):take(W1,1),()=>take(W1,1),()=>T1.length?take(T1,1):take(W1,1)]:[()=>take(W1,1),()=>take(S.length?S:W1,1),()=>take(W1,1),()=>take(W1,1)])
  :(zh?(W1.length?[()=>take(W1,2),()=>T1.length?[...take(W1,1),...take(T1,1)]:take(W1,2),()=>take(T1.length?T1:Q,1),()=>[...take(W1,1),...take(Q,1)]]:[()=>take(T1,2),()=>take(T1,2),()=>take(T1,1),()=>take(T1,2)]):[()=>take(W1,2),()=>[...take(W1,1),...take(Gm.length?Gm:S,1)],()=>orig(1),()=>[...take(W1,1),...take(S.length?S:Gm,1)]])
 const nc=isG2?(2+(lv.fin||D.lvl?1:0)):(3+(lv.fin||D.lvl?1:0))
 const hard=a=>!isG2&&D.lvl?a.map(x=>x.zc?{...x,c:[x.zc]}:x):a,wone=()=>hard([take1(W1.length?W1:T1,1)[0]||(used.clear(),take1(W1.length?W1:T1,1)[0])])[0]
 return{enc:i=>[...(i%4===2?withRead(nc+(isG2?0:1)):takeC(nc)),...hard([...wr(H[i%4]()),...(!isG2&&D.lvl?take(W1.length?W1:T1,1):[])])],one:()=>Math.random()<.75?takeC(1)[0]||wone():wone(),duel:n=>takeC(n,'c'),say:()=>said(1),skill:(k,n)=>{if(k==='s')return said(n);if(k==='f'){const a=takeC(Math.min(n,C0.filter(e=>e.k==='f').length),'f'),g=C0.filter(e=>e.k==='f'&&e.gen);for(let t=0;a.length<n&&g.length&&t<60;t++){const x=itemC(g[t%g.length].id);if(!a.some(y=>y.q===x.q))a.push(x)}return a}if(k==='c'){const a=readC();return[...takeC(n-a.length,'c'),...a]}if(k==='w')return take1(W1,n);const a=[...take1(T1,zh?Math.ceil(n*.6):0),...take1(Gm,2),...take1(S,zh?0:n-2)].slice(0,n);return[...a,...take1(Q,n-a.length)]},boss:()=>{const a=zh?take(Q.length?Q:T1.length?T1:W1,3):[...take(W1,1),...orig(1),...take(S.length?S:W1,1)],b=a.length<3?[...a,...take(L,3-a.length)]:a;return b.map(x=>[...takeC(isG2?2:(D.lvl===2?3:2),'c'),...hard([x,...(!isG2&&D.lvl?take(zh&&T1.length?T1:zh?Q:S,1):[])])])}}}
export function mixDealer(D={}){const d={};for(const s of['zh','en','math'])d[s]=dealer({sub:s,fin:1,tier:9,id:s+'X'},D);const m={sub:'zh',enc:i=>d[m.sub].enc(i),one:()=>d[m.sub].one(),duel:n=>d[m.sub].duel(n),
 wrong:n=>{const a=[...FIN.zh.map(n=>'zh'+n),...FIN.en.map(n=>'en'+n)].flatMap(pack).filter(isWrong),b=Object.entries(save.wrong).map(([id,w])=>{if(id.includes('#'))return id.includes('#!')?null:itemC(id);const [u,li]=id.slice(1).split(':').map(Number);return lessons(u)?.[li]?mathItem(u,li,w.k||0):null}).filter(Boolean);const L=mixUp([...a,...b]).slice(0,n);for(let t=0;L.length<n&&t<40;t++){const x=d[['zh','en','math'][t%3]].one();if(x&&!L.some(y=>y.id===x.id))L.push(x)}return L},
 boss:()=>[d.math.duel(isG2?2:3),[...d.zh.duel(2),d.zh.enc(3).at(-1)],[...d.en.duel(2),d.en.enc(3).at(-1)]].map(L=>L.filter(Boolean))};return m}
const some=(a,n)=>mixUp(a).slice(0,n)
function paperC(sub,n,nf){const U=some(FIN[sub],FIN[sub].length),by={},out=[],seen=new Set;for(const u of U)by[u]=mixUp(bankC(sub+u).filter(e=>e.k==='c'&&!e.old&&!e.rd));const rd=some(U.flatMap(u=>{const G={};for(const e of bankC(sub+u))if(e.rd&&!e.old)(G[e.rd]??=[]).push(e);return Object.values(G).filter(a=>a.length>2)}),1)[0]?.slice(0,3)||[]
 if(sub==='en')for(const u of U.slice(0,5)){const i=by[u].findIndex(e=>e.cat==='选择·听力');if(i>=0)out.push(by[u].splice(i,1)[0])}
 const cnt={};for(let i=0;out.length<n-rd.length&&i<900;i++){const a=by[U[i%U.length]],lim=1+Math.floor(i/90)+Math.ceil(n/7),k=a.findIndex(e=>(cnt[e.cat]||0)<lim&&!(sub==='en'&&e.cat==='选择·听力'));if(k<0)continue;const e=a.splice(k,1)[0];if(e.gen&&seen.has(e.gen+e.pid))continue;cnt[e.cat]=(cnt[e.cat]||0)+1;out.push(e)}
 const mk=e=>itemC(e.id)||itemC(e.id);const F=[];for(let i=0;F.length<nf&&i<60;i++){const e=some(bankC(sub+U[i%U.length]).filter(e=>e.k==='f'&&!F.includes(e)&&(!e.gen||!seen.has(e.id))),1)[0];if(e){seen.add(e.id);F.push(e)}}return{L:[...out,...F].map(mk).filter(Boolean),R:rd.map(mk).filter(Boolean)}}
function deal8(L,R=[]){const P=Array.from({length:8},()=>[]);P[4].push(...R);for(const x of L){const m=Math.min(...P.map(p=>p.length));P[P.findIndex(p=>p.length===m)].push(x)}return P.map(p=>[...p.filter(x=>x.auto),...p.filter(x=>!x.auto)])}
export function paper(sub){const o=[];if(sub==='math'){const tot=isG2?20:25,pt=isG2?5:4;for(let n=0;n<tot;n++){const cc=n<Math.ceil(tot/2),u=ALL[n%ALL.length];const L=mixUp(lessons(u).map((l,li)=>[l,li]).filter(([l,li])=>(isG2||!!l.cc===cc)&&canMath(u,li)&&!o.some(x=>x.u===u&&x.li===li)));for(const [,li]of L){const x=mathItem(u,li,Math.floor(Math.random()*4));if(x){o.push({...x,pt});break}}}for(let t=0;o.length<tot&&t<200;t++){const u=ALL[t%ALL.length],li=Math.floor(Math.random()*lessons(u).length),x=canMath(u,li)&&!o.some(x=>x.u===u&&x.li===li)&&mathItem(u,li,1);if(x)o.push({...x,pt})}return deal8(mixUp(o))}
 const spec=isG2?(sub==='zh'?[['W',8,2],['T',4,4]]:[['W',8,2],['S',4,4]]):(sub==='zh'?[['W',10,2],['T',5,4],['Q',3,5]]:[['W',10,2],['GOS',5,4]]),seen=new Set;for(const [k,n,pt]of spec){const by=mixUp(FIN[sub]).map(u=>mixUp(pack(sub+u).filter(x=>k.includes(kindOf(x))&&(x.k!=='q'||x.t.length<70)))).filter(a=>a.length);for(let i=0,c=0;c<n&&i<400;i++){const a=by[i%by.length],x=a.shift();if(x&&!seen.has(x.t)){seen.add(x.t);o.push({...x,pt});c++}}}
 const {L,R}=isG2?paperC(sub,13,4):(sub==='zh'?paperC(sub,12,3):paperC(sub,16,4));if(!isG2){const pc=x=>({...x,pt:3});return deal8([...o,...L.map(pc)],R.map(pc))}const allC=[...L,...R],rem=Math.max(0,100-o.reduce((s,q)=>s+q.pt,0)),cnt=Math.max(1,allC.length),base=Math.floor(rem/cnt),ex=rem-base*cnt;const L2=L.map((x,i)=>({...x,pt:base+(i<ex?1:0)})),R2=R.map((x,i)=>({...x,pt:base+(L.length+i<ex?1:0)}));return deal8([...o,...L2],R2)}
export const unitOf=x=>x.kind==='math'?x.u:+x.pid.replace(/\D/g,'')
export const refOf=x=>x.kind==='math'?[x.u,x.li,x.mk,x.seed,...x.fc?[x.fc]:[]]:x.kind==='cq'||x.kind==='say'?[x.id,x.seed]:0
export const fromRef=r=>r.length===2?itemC(...r):lessons(r[0])?.[r[1]]?mathItem(...r):null
export const refs=p=>p.map(a=>a.map(x=>[refOf(x)||x.id,x.pt]))
export const unref=p=>p.map(a=>a.map(([r,pt])=>{const x=Array.isArray(r)?fromRef(r):pack(r.match(/^(zh|en)\d/)[0]).find(x=>x.id===r);return x&&{...x,pt}}).filter(Boolean))
export const theRun=()=>{const r=load(GRADE.runKey,null);return r&&r.pp&&r.v!==2?null:r}
