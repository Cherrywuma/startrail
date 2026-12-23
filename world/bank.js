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
 const en=AU(f[0]),zh=AU('中 '+f[1]);return{...b,kind:'en',t:f[0],zh:f[1],en,c:f[2]==='2'?[en,zh]:Math.random()<.5&&zh?[zh]:[en||zh],tip:'听一听，写英文',tts:!en&&!zh?f[0]:null}}
const CAT={w:'字词',w1:'字词',w2:'字词',t:'古诗文',m:'重点句子',k:'手法和中心思想',know:'说明方法',c:'内容和习作',pk:'手法和感情',g:'语法句子',r:'语法规则',g1:'语法规则',s1:'课文扩展',s2:'课文扩展',wr:'写作句子',ct:'课文扩展',c1:'课文扩展',mine:'课本原文'}
const cache={};export function pack(pid){if(cache[pid])return cache[pid];const p=window.PACKS.find(x=>x.id===pid),orig=load('dictation.v1',{}).orig?.[pid],S=[...p.secs];if(orig?.trim())S.unshift({id:'mine',k:'e',list:orig})
 const L=S.filter(s=>s.id!=='sq').flatMap(s=>s.list.split('\n').filter(x=>x.trim()).map((l,i)=>({...make(pid,s,l,i),cat:s.k==='w'?'字词':s.k==='t'?'古诗文':CAT[s.id]||s.n})));return cache[pid]=L.filter(x=>x.t)}
// 数学：每课一种题，k=0 母题，1–3 变式
const MID=u=>'sj-2026-5a-m'+u
export function mathItem(u,li,k,seed){for(let n=0;n<14;n++){const s=seed??Math.floor(Math.random()*4294967296);window.MathKit.seed(s);const les=window.MathData[MID(u)][li],q=les.make(k),op=q.options||[];if(!q||!['num','pick','multi'].includes(q.type)||op.some(o=>/<svg/.test(o))||/点亮|点一点|涂色|圈出/.test(q.q)&&q.type!=='multi'){if(seed!=null)return null;k=n%4;continue}
  const t=q.type==='num'?q.ans+(q.unit?' '+q.unit:''):q.type==='multi'?q.ans.replaceAll(',','、'):q.ans;return{id:`m${u}:${li}:${k?'v':0}`,kind:'math',k:'m',u,li,mk:k,seed:s,t,q:q.q.replace(/<b>全部<\/b>点亮|全部点亮/,'全部写出来'),op:op.length?mixUp(op):null,pic:q.pic,steps:q.steps,cat:les.title,les:les.title,tip:'算一算，写出过程和答案'}}return null}
export const lessons=u=>window.MathData[MID(u)]
// 掌握情况
export function points(lv){const m={},add=(c,id)=>{(m[c]??=[]).push(id)};if(lv.sub==='math'){for(const u of lv.fin?[1,2,3,4,5,6,7,8]:[lv.tier])lessons(u).forEach((l,li)=>{if(!canMath(u,li))return;add(lv.fin?'第'+'一二三四五六七八'[u-1]+'单元':l.title,`m${u}:${li}:0`);add(lv.fin?'第'+'一二三四五六七八'[u-1]+'单元':l.title,`m${u}:${li}:v`)})}else for(const p of unitsOf(lv))for(const x of pack(p))add(x.cat,x.id);return m}
const mc={};export function canMath(u,li){const k=u+':'+li;return mc[k]??=!!mathItem(u,li,0)}
export const unitsOf=lv=>lv.fin?(lv.sub==='zh'?[1,2,3,4,5,6,7,8,9]:[1,2,3,4,5,6,7,8]).map(n=>lv.sub+n):[lv.id]
export const isOk=id=>!!save.ok[id]
export function mastery(lv){const L=Object.values(points(lv)).flat();return[L.filter(isOk).length,L.length]}
const wrongDict=()=>load('dictation.v1',{}).wrong||{}
export const isWrong=x=>x.kind==='math'?!!save.wrong[x.id]:(wrongDict()[x.pid+x.sid]||[]).includes(x.i)
export function mark(x,ok){if(ok)save.ok[x.id]=1;else delete save.ok[x.id];if(x.kind==='math'){if(ok)delete save.wrong[x.id];else save.wrong[x.id]={k:x.mk,s:x.seed}}else{const d=load('dictation.v1',{});d.wrong??={};const k=x.pid+x.sid,s=new Set(d.wrong[k]||[]);ok?s.delete(x.i):s.add(x.i);d.wrong[k]=[...s].sort((a,b)=>a-b);if(!ok&&d.best?.[k]===100)d.best[k]=99;store('dictation.v1',d)}keep()}
// 抽题：错过的最先，没写对过的其次，写对过的最后；同一关里不重复
export function dealer(lv){const used=new Set,W=wrongDict(),rank=x=>(isWrong(x)?0:isOk(x.id)?2:1)+Math.random()*.9
 const take=(L,n)=>{const a=L.filter(x=>!used.has(x.id)).map(x=>[rank(x),x]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]);a.forEach(x=>used.add(x.id));return a}
 if(lv.sub==='math'){const all=[];for(const u of lv.fin?[1,2,3,4,5,6,7,8]:[lv.tier])lessons(u).forEach((_,li)=>canMath(u,li)&&all.push([u,li]));let q=[];const next=v=>{if(!q.length)q=all.map(([u,li])=>{const w=save.wrong[`m${u}:${li}:0`]||save.wrong[`m${u}:${li}:v`],o=isOk(`m${u}:${li}:0`)+isOk(`m${u}:${li}:v`);return[(w?0:1+o*.5)+Math.random()*.8,u,li]}).sort((a,b)=>a[0]-b[0]);const [,u,li]=q.shift(),miss=!isOk(`m${u}:${li}:0`);return mathItem(u,li,v===0||miss&&v<3&&Math.random()<.5?0:1+Math.floor(Math.random()*3))||next(v)};const n=lv.fin?2:1;return{enc:i=>Array.from({length:i%2?2:n+(i===2?1:0)},()=>next(i)),one:()=>next(1),boss:()=>[next(3),next(3),next(3)]}}
 const L=unitsOf(lv).flatMap(pack),g=(...c)=>L.filter(x=>c.includes(x.k==='w'||x.k==='e'&&/^w\d?$/.test(x.sid)?'W':x.k==='t'?'T':x.k==='q'?'Q':x.sid==='mine'?'O':x.sid==='g'?'G':'S')),W1=g('W'),T1=g('T'),Q=g('Q'),O=g('O'),Gm=g('G'),S=g('S')
 const zh=lv.sub==='zh',up=lv.fin||lv.tier>4?1:0,fill=(a,n)=>a.length<n?[...a,...take(W1.length?W1:T1,n-a.length)]:a,orig=n=>{const a=take(O,n);return a.length<n?[...a,...take(S.length?S:Gm,n-a.length)]:a}
 const P=zh?(W1.length?[()=>take(W1,4+up),()=>[...take(W1,3),...(T1.length?take(T1,1):take(Q,1))],()=>[...take(W1,2+up),...(T1.length?take(T1,2):take(Q,1))],()=>[...take(W1,2),...(T1.length?take(T1,1):[]),...take(Q,1)]]:[()=>take(T1,3),()=>take(T1,3),()=>take(T1,4),()=>take(T1,3)]):[()=>take(W1,4+up),()=>[...take(W1,3),...take(Gm.length?Gm:S,1)],()=>[...orig(2),...take(W1,1+up)],()=>[...take(W1,2),...take(Gm.length?Gm:S,1),...take(S,up)]]
 return{enc:i=>fill(P[i%4](),2),one:()=>take(W1.length?W1:T1,1)[0]||(used.clear(),take(W1.length?W1:T1,1)[0]),boss:()=>{const a=zh?take(Q,3):[...take(Q,1),...orig(1),...take(Q.length>3?Q:S,1)];return a.length<3?[...a,...take(L,3-a.length)]:a}}}
