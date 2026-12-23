// 题库接口：语文、英语用“听写默写”的内容和配音，数学用出题器现出新数字
const load=(k,d)=>{try{return JSON.parse(localStorage[k])||d}catch{return d}},store=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}}
export {load,store}
const D='../dictation/',AU=k=>{const f=window.AUDIO?.[k];return f?(f.startsWith('../')?f:D+f):null}
export const SAVE='world.v1'
export const save=load(SAVE,{});save.ok??={};save.best??={};save.wrong??={};save.own??=['gun','blade'];export const keep=()=>store(SAVE,save)
const clean=s=>s.replace(/[，。]/g,''),mixUp=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
// 一条内容变成一道题。kind：box=田字格 line=横线 en=四线格 math=演算
function make(pid,sec,l,i){const f=l.split('|').map(x=>x.trim()),k=sec.k,b={id:pid+sec.id+':'+i,pid,sid:sec.id,i,k}
 if(k==='w')return{...b,kind:'box',t:f[0],c:[AU('听写 '+f[0])||AU(f[0])],tip:'听词语，写下来'}
 if(k==='t'){const n=clean(f[1]);return{...b,kind:n.length>8?'line':'box',t:n.length>8?f[1]:n,full:f[0]+'，'+f[1],from:f[2],c:[AU(f[0])],tip:'听上句，写下句'}}
 if(k==='q'){const en=/^en/.test(pid)&&/^[\x20-\x7e’‘]+$/.test(f[1]);return{...b,kind:en?'en':'line',t:f[1],q:f[0],c:[AU(f[0])],tip:'写出答案',free:!en&&f[1].length>5}}
 const en=AU(f[0]),zh=AU('中 '+f[1]);return{...b,kind:'en',t:f[0],zh:f[1],en,zc:zh,c:f[2]==='2'?[en,zh]:Math.random()<.5&&zh?[zh]:[en||zh],tip:'听一听，写英文',tts:!en&&!zh?f[0]:null}}
const CAT={w:'字词',w1:'字词',w2:'字词',t:'古诗文',m:'重点句子',k:'手法和中心思想',know:'说明方法',c:'内容和习作',pk:'手法和感情',g:'语法句子',r:'语法规则',g1:'语法规则',s1:'课文扩展',s2:'课文扩展',wr:'写作句子',ct:'课文扩展',c1:'课文扩展',mine:'课本原文'}
const cache={};export function pack(pid){if(cache[pid])return cache[pid];const p=window.PACKS.find(x=>x.id===pid),orig=load('dictation.v1',{}).orig?.[pid],S=[...p.secs];if(orig?.trim())S.unshift({id:'mine',k:'e',list:orig})
 const L=S.filter(s=>s.id!=='sq').flatMap(s=>s.list.split('\n').filter(x=>x.trim()).map((l,i)=>({...make(pid,s,l,i),cat:s.k==='w'?'字词':s.k==='t'?'古诗文':CAT[s.id]||s.n})));return cache[pid]=L.filter(x=>x.t)}
// 数学：每课一种题，k=0 母题，1–3 变式
const MID=u=>'sj-2026-5a-m'+u
// 数学都由程序判对错。ch.w：pick 选一个  multi 选几个  tap 在图上点  num 按数字
const dec=v=>(String(v).split('.')[1]||'').length,fix=(v,d)=>+(+v).toFixed(Math.max(d,0))
function options(q){const A=+q.ans,d=dec(A),o=new Map,put=(v,w)=>{v=+(+v).toFixed(4);if(v>0&&Math.abs(v-A)>1e-9&&!o.has(v)&&o.size<3&&dec(v)<=Math.max(d,1)+1&&v<A*60+60)o.set(v,w||'')};for(const [v,w]of mixUp(q.traps||[]))put(v,w)
 const mid=[];for(const st of q.steps||[])for(const m of String(st[0]).replace(/<[^>]+>/g,'').matchAll(/= ?(\d+(?:\.\d+)?)/g))mid.push(+m[1]);for(const v of mixUp(mid))put(v);const int=Number.isInteger(A);for(const v of mixUp(int?A<13?[A+1,A-1,A+2,A*2]:[A*2,A/2,A+10,A-10,A+1]:[A*10,A/10,fix(A+10**-d,d),fix(A+1,d),fix(A-10**-d,d)]))if(!int||Number.isInteger(v))put(v);for(let n=2;o.size<3&&n<9;n++)put(A+n);return[[A,''],...o]}
export function mathItem(u,li,k,seed,force){const s=seed??Math.floor(Math.random()*4294967296);window.MathKit.seed(s);const les=window.MathData[MID(u)][li],q=les.make(k);if(!q||!['num','pick','multi','tap'].includes(q.type))return null
 const U=q.unit?' '+q.unit:'',simple=q.type==='num'&&k<2&&Number.isInteger(+q.ans)&&q.ans<1000,w=force||(q.type==='num'?simple&&s%10<5?'num':'pick':q.type);let ch
 if(q.type==='num')ch=w==='num'?{w,unit:q.unit||'',traps:q.traps}:{w:'pick',L:mixUp(options(q)).map(([v,t])=>({h:v+U,ok:v===+q.ans,why:t}))}
 else if(q.type==='pick')ch={w,L:mixUp(q.options).map(o=>({h:o,ok:o===q.ans,why:''}))};else if(q.type==='multi')ch={w,L:q.options.map(o=>({h:o,ok:q.ans.split(',').includes(o)}))};else ch={w}
 ch.pic=q.pics||ch.L?.some(o=>/<svg/.test(o.h));const t=q.type==='num'?q.ans+U:q.type==='multi'?q.ans.replaceAll(',','、'):q.type==='tap'?'图上标出的点':q.ans
 return{id:`m${u}:${li}:${k?'v':0}`,kind:'math',k:'m',auto:1,u,li,mk:k,seed:s,w:ch.w,t,ans:q.ans,ch,q:q.type==='tap'?q.q.replace(/<b>点一点<\/b>/,'<b>在图上点一点</b>'):q.q,pic:q.pic,steps:q.steps,cat:les.title,les:les.title}}
// 同一课换一组新数字，免得背答案
export const again=x=>x.kind==='math'?mathItem(x.u,x.li,x.mk)||x:x
export const lessons=u=>window.MathData[MID(u)]
// 掌握情况
export function points(lv){const m={},add=(c,id)=>{(m[c]??=[]).push(id)};if(lv.sub==='math'){for(const u of lv.fin?[1,2,3,4,5,6,7,8]:[lv.tier])lessons(u).forEach((l,li)=>{if(!canMath(u,li))return;add(lv.fin?'第'+'一二三四五六七八'[u-1]+'单元':l.title,`m${u}:${li}:0`);add(lv.fin?'第'+'一二三四五六七八'[u-1]+'单元':l.title,`m${u}:${li}:v`)})}else for(const p of unitsOf(lv))for(const x of pack(p))add(x.cat,x.id);return m}
const mc={};export function canMath(u,li){const k=u+':'+li;return mc[k]??=!!mathItem(u,li,0)}
export const unitsOf=lv=>lv.fin?(lv.sub==='zh'?[1,2,3,4,5,6,7,8,9]:[1,2,3,4,5,6,7,8]).map(n=>lv.sub+n):[lv.id]
export const isOk=id=>!!save.ok[id]
export const isHalf=id=>!save.ok[id]&&!!save.half?.[id]
export function mastery(lv){const L=Object.values(points(lv)).flat();return[L.filter(isOk).length,L.length]}
const wrongDict=()=>load('dictation.v1',{}).wrong||{}
export const isWrong=x=>x.kind==='math'?!!save.wrong[x.id]:(wrongDict()[x.pid+x.sid]||[]).includes(x.i)
export function mark(x,ok){save.half??={};const lit=!!save.ok[x.id];if(ok){if(x.auto&&!save.half[x.id]&&!lit)save.half[x.id]=1;else save.ok[x.id]=1}else{delete save.ok[x.id];delete save.half[x.id]}if(x.kind==='math'){if(ok)delete save.wrong[x.id];else save.wrong[x.id]={k:x.mk,s:x.seed}}else{const d=load('dictation.v1',{});d.wrong??={};const k=x.pid+x.sid,s=new Set(d.wrong[k]||[]);ok?s.delete(x.i):s.add(x.i);d.wrong[k]=[...s].sort((a,b)=>a-b);if(!ok&&d.best?.[k]===100)d.best[k]=99;store('dictation.v1',d)}keep()}
// 抽题：错过的最先，没写对过的其次，写对过的最后；同一关里不重复。D 是难度：lvl 1 困难 2 噩梦，mixed 混进别的单元
const kindOf=x=>x.k==='w'||x.k==='e'&&/^w\d?$/.test(x.sid)?'W':x.k==='t'?'T':x.k==='q'?'Q':x.sid==='mine'?'O':x.sid==='g'?'G':'S'
const FIN={zh:[1,2,3,4,5,6,7,8,9],en:[1,2,3,4,5,6,7,8]},ALL=[1,2,3,4,5,6,7,8]
export function dealer(lv,D={}){const used=new Set,rank=x=>(isWrong(x)?0:isOk(x.id)?2:1)+Math.random()*.9
 const take1=(L,n)=>{const a=L.filter(x=>!used.has(x.id)).map(x=>[rank(x),x]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]);a.forEach(x=>used.add(x.id));return a}
 if(lv.sub==='math'){const own=lv.fin?ALL:[lv.tier],mk=U=>{const all=[];for(const u of U)lessons(u).forEach((_,li)=>canMath(u,li)&&all.push([u,li]));return{all,q:[]}},A=mk(own),B=D.mixed&&!lv.fin?mk(ALL.filter(u=>u!==lv.tier)):null;let turn=0
  const next=v=>{const K=B&&++turn%2===0?B:A;if(!K.q.length)K.q=K.all.map(([u,li])=>{const w=save.wrong[`m${u}:${li}:0`]||save.wrong[`m${u}:${li}:v`],o=isOk(`m${u}:${li}:0`)+isOk(`m${u}:${li}:v`);return[(w?0:1+o*.5)+Math.random()*.8,u,li]}).sort((a,b)=>a[0]-b[0]);const [,u,li]=K.q.shift(),miss=!isOk(`m${u}:${li}:0`);return mathItem(u,li,D.lvl?1+Math.floor(Math.random()*3):v===0||miss&&v<3&&Math.random()<.5?0:1+Math.floor(Math.random()*3))||next(v)}
  return{enc:i=>Array.from({length:(i%2?3:4)+(lv.fin||D.lvl?1:0)},(_,j)=>next(j?i:0)),one:()=>next(1),boss:()=>Array.from({length:3},()=>Array.from({length:D.lvl===2?3:2},()=>next(3)))}}
 const mine=unitsOf(lv),L=mine.flatMap(pack),Lo=D.mixed&&!lv.fin?FIN[lv.sub].filter(n=>lv.id!==lv.sub+n).flatMap(n=>pack(lv.sub+n)):[],g=(...c)=>{const a=L.filter(x=>c.includes(kindOf(x)));a.o=Lo.filter(x=>c.includes(kindOf(x)));return a},take=(L,n)=>{if(L.o?.length&&n>1){const k=Math.floor(n/2);return mixUp([...take1(L,n-k),...take1(L.o,k)])}return take1(L,n)}
 const W1=g('W'),T1=g('T'),Q=g('Q'),O=g('O'),Gm=g('G'),S=g('S')
 const zh=lv.sub==='zh',up=(lv.fin||lv.tier>4)&&!D.lvl?1:0,fill=(a,n)=>a.length<n?[...a,...take(W1.length?W1:T1,n-a.length)]:a,orig=n=>{const a=take(O,n);return a.length<n?[...a,...take(S.length?S:Gm,n-a.length)]:a}
 const P=zh?(W1.length?[()=>take(W1,4+up),()=>[...take(W1,3),...(T1.length?take(T1,1):take(Q,1))],()=>[...take(W1,2+up),...(T1.length?take(T1,2):take(Q,1))],()=>[...take(W1,2),...(T1.length?take(T1,1):[]),...take(Q,1)]]:[()=>take(T1,3),()=>take(T1,3),()=>take(T1,4),()=>take(T1,3)]):[()=>take(W1,4+up),()=>[...take(W1,3),...take(Gm.length?Gm:S,1)],()=>[...orig(2),...take(W1,1+up)],()=>[...take(W1,2),...take(Gm.length?Gm:S,1),...take(S,up)]]
 // 困难以上：英语只报中文；考点题多一道
 const hard=a=>D.lvl?a.map(x=>x.zc?{...x,c:[x.zc]}:x):a
 return{enc:i=>hard([...fill(P[i%4](),2),...(D.lvl?take(Q,1):[])]),one:()=>hard([take1(W1.length?W1:T1,1)[0]||(used.clear(),take1(W1.length?W1:T1,1)[0])])[0],boss:()=>{const a=zh?take(Q,3):[...take(Q,1),...orig(1),...take(Q.length>3?Q:S,1)],b=a.length<3?[...a,...take(L,3-a.length)]:a;return D.lvl?b.map(x=>[...hard([x]),...take(zh&&T1.length?T1:zh?Q:S,1)]):b}}}
// 每日秘境：三科轮着来，sub 决定现在出哪一科；wrong 房专挑错题
export function mixDealer(D={}){const d={};for(const s of['zh','en','math'])d[s]=dealer({sub:s,fin:1,tier:9,id:s+'X'},D);const m={sub:'zh',enc:i=>d[m.sub].enc(i),one:()=>d[m.sub].one(),
 wrong:n=>{const a=[...FIN.zh.map(n=>'zh'+n),...FIN.en.map(n=>'en'+n)].flatMap(pack).filter(isWrong),b=Object.entries(save.wrong).map(([id,w])=>{const [u,li]=id.slice(1).split(':').map(Number);return mathItem(u,li,w.k||0)}).filter(Boolean);const L=mixUp([...a,...b]).slice(0,n);for(let t=0;L.length<n&&t<40;t++){const x=d[['zh','en','math'][t%3]].one();if(x&&!L.some(y=>y.id===x.id))L.push(x)}return L},
 boss:()=>[[d.math.one(),d.math.one()],[d.zh.enc(3).at(-1),d.zh.one()],[d.en.enc(3).at(-1),d.en.one()]].map(L=>L.filter(Boolean))};return m}
// 期末模拟卷：一百分，每个单元都考到，分成八份
export function paper(sub){const o=[];if(sub==='math'){const U=[...ALL,...ALL,...ALL,[3,4,6][Math.floor(Math.random()*3)]],pool={};for(const u of U){const P=pool[u]?.length?pool[u]:pool[u]=mixUp(lessons(u).map((_,li)=>li).filter(li=>canMath(u,li)));const li=P.shift();let x=null;for(let t=0;t<9&&!x;t++)x=mathItem(u,li,Math.floor(Math.random()*4));if(x)o.push({...x,pt:4})}const M=mixUp(o);return Array.from({length:8},(_,i)=>M.filter((_,j)=>j%8===i))}
 const spec=sub==='zh'?[['W',12,2],['T',7,4],['Q',8,6]]:[['W',12,2],['G',5,4],['Q',6,4],['OS',8,4]],seen=new Set;for(const [k,n,pt]of spec){const by=mixUp(FIN[sub]).map(u=>mixUp(pack(sub+u).filter(x=>k.includes(kindOf(x))&&(x.k!=='q'||x.t.length<70)))).filter(a=>a.length);for(let i=0,c=0;c<n&&i<400;i++){const a=by[i%by.length],x=a.shift();if(x&&!seen.has(x.t)){seen.add(x.t);o.push({...x,pt});c++}}}
 return Array.from({length:8},(_,i)=>o.filter((_,j)=>j%8===i))}
const PT={zh:{W:2,T:4,Q:6},en:{W:2,G:4,Q:4,O:4,S:4}}
export const unitOf=x=>x.kind==='math'?x.u:+x.pid.replace(/\D/g,'')
export const refs=p=>p.map(a=>a.map(x=>x.kind==='math'?[x.u,x.li,x.mk,x.seed]:x.id))
export const unref=p=>p.map(a=>a.map(r=>{if(Array.isArray(r)){const x=mathItem(...r);return x&&{...x,pt:4}}const x=pack(r.match(/^(zh|en)\d/)[0]).find(x=>x.id===r);return x&&{...x,pt:PT[x.pid.slice(0,2)][kindOf(x)]}}).filter(Boolean))
