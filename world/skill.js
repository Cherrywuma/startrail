// 能力档案：五种本领各对应一件神器；每天做了多少、哪种题错得多、每道错题错过几次，都记在这里
import {save,keep,load,store,pack,refOf} from './bank.js'
export const SK={
c:{n:'选择',w:'eye',wn:'星瞳长枪',d:'一枪贯穿一整排敌人',tip:'看清题目，排除错的'},
f:{n:'填空',w:'xbow',wn:'补天玲珑弩',d:'三支水晶箭，自己找敌人',tip:'把空的地方补完整'},
w:{n:'听写',w:'qin',wn:'流音凤首琴',d:'琴声像波浪，扫过一片',tip:'听声音，手写下来'},
r:{n:'背诵',w:'book',wn:'万卷星辰书',d:'飞出发光的书页，绕着敌人打',tip:'背古诗、背句子'},
s:{n:'表达',w:'fan',wn:'朱雀离火扇',d:'扇出一只火凤凰，一路烧过去',tip:'先想好，再开口讲'}}
export const SID=Object.keys(SK),ofW=id=>SID.find(k=>SK[k].w===id)
export const TIER=[{n:'普通',c:'#cfd8ea',x:0xcfd8ea,k:1},{n:'精良',c:'#58e29a',x:0x58e29a,k:1.3},{n:'稀有',c:'#4ab4ff',x:0x4ab4ff,k:1.7},{n:'史诗',c:'#c98cff',x:0xc98cff,k:2.2},{n:'传说',c:'#ffb84a',x:0xffb84a,k:2.8}]
// 升级要两样：练够题数，最近二十次的正确率够高
const NEED={c:[20,60,140,260],f:[12,36,84,160],w:[15,45,100,180],r:[8,24,56,110],s:[2,6,14,26]},ACC=[.6,.7,.8,.9],WIN=20
save.sk??={};save.days??={};save.cat??={}
const S=k=>save.sk[k]??={n:0,r:'',t:0}
export const tier=k=>S(k).t,tierW=id=>{const k=ofW(id);return k?tier(k):0}
export const acc=k=>{const r=S(k).r;return r?[...r].filter(c=>c==='1').length/r.length:0}
export function state(k){const s=S(k),t=s.t,a=acc(k);if(t>3)return{t,a,n:s.n,left:0};const need=NEED[k][t],w=k==='s'?6:Math.min(10,need);return{t,a,n:s.n,left:Math.max(0,need-s.n),need,want:ACC[t],from:t?NEED[k][t-1]:0,few:s.r.length<w}}
// 这一档还差什么，用大白话说
export function hint(k){const s=state(k);if(s.t>3)return'已经是最高一档';const p=Math.round(s.want*100),o=TIER[s.t+1].n;return(s.left?`再练 ${s.left} ${k==='s'?'次':'题'}`:'题数够了')+(s.n&&s.a>=s.want?`，保持正确率 ${p}% 以上，就升${o}`:`，最近正确率到 ${p}%，就升${o}`)}
const up=[];export const upgrades=()=>up.splice(0)
function check(k){const s=S(k);for(let q=state(k);s.t<4&&!q.left&&!q.few&&q.a>=q.want;q=state(k)){s.t++;up.push([k,s.t])}}
export const skOf=x=>x.k==='s'?'s':x.k==='f'||x.ch?.w==='num'?'f':x.auto?'c':x.k==='w'||x.k==='e'&&/^w\d?$/.test(x.sid)?'w':'r'
export const subOf=x=>x.kind==='math'||/^m\d/.test(x.pid)?'math':x.pid.slice(0,2)
export const unitKey=x=>x.kind==='math'?'m'+x.u:x.pid
const day=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
const add=(o,k,ok,d=1)=>{const a=o[k]??=[0,0];a[0]+=d;a[1]+=ok}
// ───── 错题 ─────
// save.err[编号]={n 错过几次, r 后来连着对几次, d 最近一次错, ref 还原题目用, a 孩子的答案, m 表达缺了什么, k 本领, h 家长讲过的日期}
export const bare=x=>x.kind==='say'||x.auto?refOf(x):0
if(!save.err){save.err={};for(const [id,w]of Object.entries(save.wrong||{})){const m=id.match(/^m(\d):(\d+):/);save.err[id]={n:1,r:0,d:'',ref:m?[+m[1],+m[2],w.k||0,w.s]:[id,w.s],k:'c'}}sync('')}
// 在“听写默写”那一页写错的，也收进来
export function sync(d=day()){let c=0;for(const [k,L]of Object.entries(load('dictation.v1',{}).wrong||{})){const p=window.PACKS.find(p=>k.startsWith(p.id));if(!p)continue;for(const i of L){const x=pack(p.id).find(x=>x.pid+x.sid===k&&x.i===i),e=x&&save.err[x.id];if(!x)continue;if(!e)save.err[x.id]={n:1,r:0,d,ref:0,k:skOf(x)};else if(e.r>0)Object.assign(e,{n:e.n+1,r:0,d,h:0});else continue;c++}}if(c||!d)keep()}
// 写错的字留个底（最近四十个），家长能看到错在哪一笔
const INK='world.ink';export const inkOf=id=>load(INK,{})[id]
function putInk(id,ink){const o=load(INK,{});delete o[id];o[id]=ink.map(q=>[q.c,...q.p.map(v=>Math.round(v))]);const k=Object.keys(o);for(const i of k.slice(0,Math.max(0,k.length-40)))delete o[i];store(INK,o)}
// 每道题这一局第一次作答时记一笔；重做不重复记
export function rec(x,ok,o={}){const k=skOf(x),s=S(k),D=save.days[day()]??={n:0,ok:0,s:{},b:{}},v=ok?1:0;s.n++;s.r=(s.r+(o.marks?o.marks.map(m=>m?'1':'0').join(''):v)).slice(-WIN);D.n++;D.ok+=v;add(D.s,k,v);add(D.b,subOf(x),v);add(save.cat,unitKey(x)+'|'+x.cat.replace(/^选择·/,''),v);const ks=Object.keys(save.days).sort();for(const d of ks.slice(0,Math.max(0,ks.length-90)))delete save.days[d]
 if(o.marks)['wz','sx','ly'].forEach((q,i)=>add(save.sayc??={},q,o.marks[i]?1:0));miss(x,ok,o);check(k);keep()}
function miss(x,ok,o){const e=save.err[x.id];if(ok){if(e)e.r++}else{save.err[x.id]={...e,n:(e?.n||0)+1,r:0,d:day(),ref:bare(x),a:o.sel||'',k:skOf(x),m:o.marks?o.marks.map(m=>m?1:0):undefined,h:0};if(o.ink?.length&&x.kind==='box')putInk(x.id,o.ink)}}
// 家长在结算页改了对错：把刚才那一笔改过来
export function flip(x,ok,o={}){const k=skOf(x),s=S(k),D=save.days[day()],v=ok?1:-1,i=s.r.lastIndexOf(ok?'0':'1');if(i>=0)s.r=s.r.slice(0,i)+(ok?'1':'0')+s.r.slice(i+1);if(D){D.ok=Math.max(0,D.ok+v);for(const [a,b]of[[D.s,k],[D.b,subOf(x)]])if(a[b])a[b][1]=Math.max(0,a[b][1]+v)}const c=save.cat[unitKey(x)+'|'+x.cat.replace(/^选择·/,'')];if(c)c[1]=Math.max(0,c[1]+v);if(ok){const e=save.err[x.id];if(e){e.n--;if(e.n<1)delete save.err[x.id]}}else miss(x,false,o);check(k);keep()}
// 连着做对两次，才算真的改好了
export const fixed=e=>e.r>1
export const errs=()=>Object.entries(save.err).map(([id,e])=>({id,...e}))
export const setTaught=(id,on)=>{if(save.err[id]){save.err[id].h=on?day():0;keep()}}
// 弱项：做过四次以上，按正确率从低到高
export const weak=(sub,n=6)=>Object.entries(save.cat).map(([k,[a,b]])=>{const [u,c]=k.split('|');return{u,c,n:a,ok:b,r:b/a}}).filter(x=>x.n>3&&x.r<.85&&(!sub||(x.u[0]==='m'?'math':x.u.slice(0,2))===sub)).sort((a,b)=>a.r-b.r||b.n-a.n).slice(0,n)
