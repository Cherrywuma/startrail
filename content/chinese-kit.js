// Registry and picture cards for Chinese. A stage is one lesson:
//   {page,title,tip,sum,how,map,seq,py,xz,poem,a,b,c}
//   map  '🌼 短句|...'  the road map of the text; it also gives a "put in order" question unless seq is 0
//   py   '词:字:pinyin|...'      xz '词:字:错字错字:怎么记|...'      poem ['诗题:上句:下句:干扰字',...]
//   a (方法母题), b (读懂课文), c (换一段新文字): one question per line, 材料@问题|对|错|错|错|线索|道理. *词* marks what to look at.
// Everything here is written for this game; modern texts are only retold.
(() => {
'use strict'
const {P,R,mix}=window.MathKit
const hot=s=>s.replace(/\*([^*]+)\*/g,'<mark>$1</mark>'),bold=s=>s.replace(/\*([^*]+)\*/g,'<b>$1</b>'),bare=s=>s.replace(/\*/g,'')
const card=(body,cl='')=>`<div class="zh-card ${cl}">${body}</div>`
const nodes=s=>s.map.split('|').map(x=>{const n=x.indexOf(' ');return [x.slice(0,n),x.slice(n+1)]})
const road=(list,on=-1)=>card(list.map(([e,t],i)=>`<span class="${on===i?'on':''}"><i>${e}</i>${t}</span>`).join('<em>➜</em>'),'zh-road')
const flat=list=>card(list.map(([e,t])=>`<span><i>${e}</i>${t}</span>`).join(''),'zh-road')
const tian=(ch,py='',cl='')=>`<span class="zh-tian ${cl}"><small>${py}</small><svg viewBox="0 0 60 60" aria-hidden="true"><rect x="1" y="1" width="58" height="58"/><path d="M30 1V59M1 30H59"/><text x="30" y="46">${ch}</text></svg></span>`
const verdict=(ans,bad)=>card(`<p class="yes">✔ ${ans}</p>`+bad.map(b=>`<p class="no">✘ ${b}</p>`).join(''),'zh-pick')

// Pinyin: take the tone off, put another on, and swap the sounds children mix up.
const tones={a:'āáǎà',o:'ōóǒò',e:'ēéěè',i:'īíǐì',u:'ūúǔù',v:'ǖǘǚǜ'}
function split(py){for(const [v,row] of Object.entries(tones))for(let i=0;i<4;i++)if(py.includes(row[i]))return [py.replace(row[i],v),i+1];return [py,0]}
function join(base,t){
  if(!t)return base.replace('v','ü')
  const at=base.includes('a')?base.indexOf('a'):base.includes('e')?base.indexOf('e'):base.includes('ou')?base.indexOf('o'):Math.max(...[...'iouv'].map(c=>base.lastIndexOf(c)))
  return (base.slice(0,at)+tones[base[at]][t-1]+base.slice(at+1)).replace('v','ü')
}
function near(py){
  const [b,t]=split(py),swap=[]
  if(/^[zcs]h/.test(b))swap.push(b[0]+b.slice(2));else if(/^[zcs]/.test(b))swap.push(b[0]+'h'+b.slice(1))
  if(/^n/.test(b))swap.push('l'+b.slice(1));else if(/^l/.test(b))swap.push('n'+b.slice(1))
  if(/(in|en|an)$/.test(b))swap.push(b+'g');else if(/(ing|eng|ang)$/.test(b))swap.push(b.slice(0,-1))
  const other=mix([1,2,3,4].filter(n=>n!==t)).map(n=>join(b,n)),like=mix(swap).map(x=>join(x,t))
  return [...new Set([...like.slice(0,2),...other])].filter(x=>x!==py).slice(0,3)
}
function hint(py){
  const [b,t]=split(py),out=[]
  if(/^[zcs]h|^r/.test(b))out.push('翘舌音');else if(/^[zcs]/.test(b))out.push('平舌音')
  if(/^n/.test(b))out.push('鼻音 n');else if(/^l/.test(b))out.push('边音 l')
  if(/ng$/.test(b))out.push('后鼻音');else if(/n$/.test(b))out.push('前鼻音')
  return [...out,t?'第'+'一二三四'[t-1]+'声':'轻声'].join('，')
}
const pick=(ans,bad)=>({type:'pick',ans,options:mix([ans,...bad])})

function sound(s,row){
  const [w,c,py]=row.split(':'),show=w.replace(c,`<b>${c}</b>`),bad=near(py)
  return {q:`“${show}”里的“${c}”读什么？`,pic:card(w.replace(c,`<mark>${c}</mark>`),'zh-word'),...pick(py,bad),
    steps:[['先把整个词连起来读一读，读音要放在词里认。',card(w.replace(c,`<mark>${c}</mark>`),'zh-word')],[`这个字的特点：<b>${hint(py)}</b>。`,card(tian(c,py),'zh-chars')],[`所以读 <b>${py}</b>。跟着念三遍：${w}，${w}，${w}。`,verdict(py,bad)]]}
}
function shape(s,row){
  const [w,c,bad,why]=row.split(':'),blank=card(w.replace(c,'<u>？</u>'),'zh-word')
  return {q:`看词语，问号处该填哪个字？`,pic:blank,...pick(c,[...bad]),
    steps:[['长得像的字，先看<b>哪里不一样</b>。',card([c,...bad].map(x=>tian(x)).join(''),'zh-chars')],[why+'。',card(tian(c,'','ok'),'zh-chars')],[`所以是“<b>${w}</b>”。用手指在桌上写一遍。`,card(w.replace(c,`<mark>${c}</mark>`),'zh-word')]]}
}
function recite(s,row){
  const [name,up,down,extra=''] = row.split(':')
  const show=x=>card(`<small>${name}</small><p>${up}</p><p>${x}</p>`,'zh-poem')
  return {q:'按顺序点字，把下一句默写出来。',pic:show('<u>？</u>'),type:'order',poem:true,ans:[...down].join('|'),options:mix([...down,...extra]),
    steps:[['先念上一句，想一想后面接什么。',show('<u>？</u>')],['看清楚这一句，每个字都要对。',show(`<mark>${down}</mark>`)],[extra?`小心这几个字容易混：${[...extra].join('、')}。这句里没有它们。连起来念三遍。`:'连起来念三遍，再合上眼睛背一遍。',show(down)]]}
}
function line(text){
  const at=text.indexOf('@'),stuff=at<0?'':text.slice(0,at).replaceAll('//','<br>'),f=text.slice(at+1).split('|')
  if(f.length!==7)throw Error('语文题格式不对：'+text)
  return {stuff,q:f[0],ans:f[1],bad:f.slice(2,5),clue:f[5],why:f[6]}
}
const lines=s=>(s||'').trim().split('\n').map(x=>x.trim()).filter(Boolean).map(line)
function read(s,x){
  const paper=x.stuff&&card(`<p>${bare(x.stuff)}</p>`,'zh-text')
  return {q:bold(x.q),pic:paper,...pick(bare(x.ans),x.bad.map(bare)),
    steps:[[`先想方法：<b>${s.tip}</b>。`,x.stuff?card(`<p>${hot(x.stuff)}</p>`,'zh-text'):road(nodes(s))],['再找线索，看黄色的词。',card(`<p>${hot(x.clue)}</p>`,'zh-text clue')],[bold(x.why),verdict(bare(x.ans),x.bad.map(bare))]]}
}
function order(s){
  const list=nodes(s),names=list.map(x=>x[1])
  return {q:s.ask||'按课文的先后顺序，把它们一个一个点出来。',pic:'',type:'order',ans:names.join('|'),options:mix(names),
    steps:[['先找<b>最早</b>发生（或最先写到）的。',road(list,0)],['再想：接下来是什么？一步一步往后接。',road(list,1)],['整条路连起来，就是这一课的脉络。照着它，能把课文讲给别人听。',road(list)]]}
}
function make(s){
  const a=lines(s.a),b=lines(s.b),c=lines(s.c),words=[...(s.py||'').split('|').filter(Boolean).map(r=>[sound,r]),...(s.xz||'').split('|').filter(Boolean).map(r=>[shape,r])],poems=(s.poem||[]).map(r=>[recite,r])
  const word=()=>{const [f,r]=P(poems.length&&R(0,1)?poems:words);return f(s,r)}
  const q=k=>k===0?read(s,P(a)):k===1?word():k===3?read(s,P(c)):s.seq===0||R(0,b.length)?read(s,P(b)):order(s)
  q.pools={a,b,c,words,poems}
  return q
}
function learn(s){
  const chars=(s.py||'').split('|').filter(Boolean).slice(0,4).map(r=>r.split(':'))
  return {q:'',pic:'',steps:[[s.sum,(s.seq===0?flat:road)(nodes(s))],[`<b>这一关的方法</b><br>${bold(s.how)}`,card(`<p class="zh-tip">${s.tip}</p>`)],
    ...(s.poem?[['把诗大声读两遍。后面要按顺序点字默写。',card([...new Set(s.poem.map(r=>r.split(':')[0]))].map(n=>`<div><small>${n}</small>${s.poem.filter(r=>r.startsWith(n+':')).flatMap(r=>r.split(':').slice(1,3)).filter((x,i,l)=>l.indexOf(x)===i).map(x=>`<p>${x}</p>`).join('')}</div>`).join(''),'zh-poem all')]]:[]),
    ...(chars.length?[['这几个字容易读错，跟着念：'+chars.map(c=>c[0]).join('、')+'。',card(chars.map(([,c,p])=>tian(c,p)).join(''),'zh-chars')]]:[])]}
}
const review=(from,kinds)=>({make:k=>{const s=P(from());return {...s.make(kinds[k]),from:{...s.at,k:kinds[k]}}}})
// Review pools of one volume. Every question remembers its lesson.
const volume=start=>{
  const all=()=>Object.keys(window.MathData).filter(id=>id.startsWith(start)&&!id.endsWith('c9')).flatMap(id=>window.MathData[id].map((s,m)=>({...s,at:{u:id,m}})))
  const words=()=>all().filter(s=>s.py&&s.xz),poems=()=>all().filter(s=>s.poem)
  const deck=(from,key)=>()=>{const s=P(from()),x=P(s.pools[key]);return {...x[0](s,x[1]),from:{...s.at,k:key==='words'||key==='poems'?1:0}}}
  return {all,words,poems,deck}
}
window.ChineseKit=Object.freeze({road,nodes,near,split,join,review,volume,lines})
window.addChinese=({unit,title,realm,theme,tint,guide,list,old,grade=5,edition})=>{
  const id=(grade===2?'tb-new-2a-c':old?'tb-old-5b-c':'tb-2026-5a-c')+unit
  const stage=['drake','mage','golem','griffin','boss'].map((kind,i)=>({id:(grade===2?'g2c':old?'bc':'c')+unit+'s'+(i+1),name:realm,kind,enemy:'',rule:'',loot:['blade','cloak','ring','scarlet','violet'][i],questions:[]}))
  window.COURSES.push({id,theme,tint,grade,term:old?'下册':'上册',subject:'语文',unit,title,edition:edition||(old?'统编版 · 旧版':'统编版 · 2026 秋'),realm,requires:[],guide,skills:['会'],stages:stage})
  window.MathData[id]=list.map(s=>{if(s.make)return s;const f=make(s);return {...s,make:f,pools:f.pools,learn:()=>learn(s)}})
  window.QuestData[id]={stages:list.map(s=>({page:s.page,title:s.title,tip:s.tip,words:[],lines:[]})),bank:{},meaning:{}}
}
})()
