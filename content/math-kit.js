// Drawing tools and the registry for mathematics.
// addMath({unit,title,realm,...,list:[{page,title,tip,make}]}). make(k) returns a fresh question:
//   k=0 the key problem, 1 a changed look, 2 the reverse question, 3 real life.
//   {q, pic, type:'num'|'pick'|'tap'|'multi', ans, unit, options, traps:[[value,why]], steps:[[text,picture]]}
// Every number is random, and pictures are drawn from the same numbers, so an explanation always fits its question.
(() => {
'use strict'
let state=Date.now()>>>0
const rnd=()=>{state=state+0x6D2B79F5|0;let t=Math.imul(state^state>>>15,1|state);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
const seed=n=>{state=n>>>0}
const R=(a,b)=>a+Math.floor(rnd()*(b-a+1)),P=a=>a[R(0,a.length-1)]
const N=x=>+Number(x).toFixed(6)
const mix=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=R(0,i);[b[i],b[j]]=[b[j],b[i]]}return b}
const ink='#17325c',blue='#1b74d1',red='#e0353f',green='#12936a',gold='#e59a00'
const pic=(body,h=190)=>`<svg class="mq-pic" viewBox="0 0 320 ${h}" role="img" aria-label="题目图"><rect width="320" height="${h}" rx="9" fill="#f8fcff"/>${body}</svg>`
const T=(x,y,s,size=14,c=ink,a='middle')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="${a}" font-weight="700">${s}</text>`
const L=(x1,y1,x2,y2,c=ink,w=2,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''}/>`
const G=(pts,fill='#bfe0ff',c=blue,extra='')=>`<polygon points="${pts.map(p=>p.join()).join(' ')}" fill="${fill}" stroke="${c}" stroke-width="2.2" stroke-linejoin="round" ${extra}/>`
const C=(x,y,r=4,f=red,c='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="1.5"/>`
const B=(x,y,w,h,f='#bfe0ff',c=blue)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${c}" stroke-width="1.6"/>`
const arrow=(x1,y1,x2,y2,c=red,w=2.6)=>{
  const d=Math.hypot(x2-x1,y2-y1)||1,u=(x2-x1)/d,v=(y2-y1)/d,bx=x2-u*9,by=y2-v*9
  return L(x1,y1,bx,by,c,w)+`<polygon points="${x2},${y2} ${bx-v*5},${by+u*5} ${bx+v*5},${by-u*5}" fill="${c}"/>`
}
// A piece that slides or turns on the page.
const slide=(dx,dy,body)=>`<g class="mq-move" style="--dx:${dx}px;--dy:${dy}px">${body}</g>`
const spin=(x,y,deg,body)=>`<g class="mq-spin" style="--a:${deg}deg;transform-origin:${x}px ${y}px">${body}</g>`
// Squared paper, 12 by 7 cells of 25.
const g=25,X=x=>10+x*g,Y=y=>8+y*g,at=(pts,dx=0,dy=0)=>pts.map(([x,y])=>[X(x+dx),Y(y+dy)])
const paper=(()=>{let s='';for(let i=0;i<=12;i++)s+=L(X(i),Y(0),X(i),Y(7),'#c5dcf2',1);for(let i=0;i<=7;i++)s+=L(X(0),Y(i),X(12),Y(i),'#c5dcf2',1);return s})()
const grid=body=>pic(paper+body,191)
const pt=(x,y,name,c=red,dx=0,dy=-8)=>C(X(x),Y(y),4.5,c)+T(X(x)+dx,Y(y)+dy,name,15,c)
// Lines of working, one above the other.
const board=(rows,h)=>pic(rows.map((r,i)=>{const [t,c=ink,s=20]=Array.isArray(r)?r:[r];return T(160,34+i*34,t,s,c)}).join(''),h||Math.max(70,rows.length*34+24))
const opts=(ans,...bad)=>mix([...new Set([ans,...bad.map(String)])].slice(0,4))
const pick=(ans,...bad)=>({type:'pick',ans:String(ans),options:opts(String(ans),...bad)})
const num=(ans,unit='',traps=[])=>({type:'num',ans:N(ans),unit,traps:traps.map(([v,w])=>[N(v),w]).filter(([v])=>v!==N(ans))})
const table=(head,rows,mark=[])=>{
  const cw=304/head.length,h=30,all=[head,...rows]
  return pic(all.map((r,i)=>r.map((c,j)=>{const hot=mark.some(([a,b])=>a===i&&b===j);return `<rect x="${8+j*cw}" y="${8+i*h}" width="${cw}" height="${h}" fill="${hot?'#ffe9a8':i&&j?'#fff':'#d5ebff'}" stroke="#6ea9de"/>`+T(8+j*cw+cw/2,28+i*h,c,14,c==='？'?red:ink)}).join('')).join(''),all.length*h+16)
}
window.MathKit=Object.freeze({rnd,seed,R,P,N,mix,ink,blue,red,green,gold,pic,T,L,G,C,B,arrow,slide,spin,g,X,Y,at,grid,pt,board,opts,pick,num,table})

window.MathData={}
window.addMath=({unit,title,realm,theme,tint,guide,list})=>{
  const id='sj-2026-5a-m'+unit
  const stage=['drake','mage','golem','griffin','boss'].map((kind,i)=>({id:'m'+unit+'s'+(i+1),name:realm,kind,enemy:'',rule:'',loot:['blade','cloak','ring','scarlet','violet'][i],questions:[]}))
  window.COURSES.push({id,theme,tint,grade:5,term:'上册',subject:'数学',unit,title,edition:'苏教版 · 2026 秋',realm,requires:[],guide,skills:['会'],stages:stage})
  window.MathData[id]=list
  window.QuestData[id]={stages:list.map(s=>({page:s.page,title:s.title,tip:s.tip,words:[],lines:[]})),bank:{},meaning:{}}
}
})()
