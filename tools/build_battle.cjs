// 从 content/ 和 dictation/ 生成 battle/data.js。用法：node tools/build_battle.cjs [英语词表.json]
// 词表只用来确认"故意拼错的词"不会碰巧是另一个真单词。
const fs=require('fs'),path=require('path'),vm=require('vm'),root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8')
global.window=globalThis
for(const m of read('index.html').matchAll(/src="(content\/[^?"]+)/g))vm.runInThisContext(read(m[1]))
for(const f of ['assets/voice/index.js','dictation/data.js','dictation/audio.js','dictation/more.js'])vm.runInThisContext(read(f))
const flat=t=>Array.isArray(t)?t.join(' '):t||''
const REAL=new Set(process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2])):[]),key=t=>t.toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim(),bare=s=>s.replace(/\*/g,'')
const lines=s=>s.list.split('\n').map(l=>l.split('|')),pack=id=>PACKS.find(p=>p.id===id),out={}
// 语文
const xz={},quiz={};let cur,name
for(const f of [1,2,3])for(const m of read(`content/chinese-${f}.js`).matchAll(/add\(\{unit:(\d),|\{page:[^,]*,title:'([^']*)'|\n xz:'([^']*)'|\n ([ab]):`([^`]*)`/g)){
  if(m[1]){cur=m[1];xz[cur]=[];quiz[cur]=[]}
  else if(m[2])name=m[2]
  else if(m[3])for(const row of m[3].split('|')){const [w,c,bad]=row.split(':');xz[cur].push([w,[...bad].map(b=>w.replace(c,b))])}
  else for(const row of m[5].split('\n')){const at=row.indexOf('@'),f=row.slice(at+1).split('|');if(at>=0||f.length!==7)continue
    const [q,ok,b1,b2,b3,,why]=f.map(bare);if(q.length>52||[ok,b1,b2].some(x=>x.length>14)||/下面|这几|哪一句|哪句/.test(q))continue
    quiz[cur].push([q,ok,[b1,b2,b3].filter(x=>x.length<15).slice(0,2),why,'',/园地|习作/.test(name)?'':'《'+name+'》'])}}
for(let u=1;u<9;u++){const p=pack('zh'+u),w=[...new Set(p.secs.filter(s=>s.k==='w'&&s.id!=='sq').flatMap(s=>lines(s).map(l=>l[0])))]
  const say=p.secs.filter(s=>['m','k','know','c'].includes(s.id)).flatMap(lines).filter(l=>l[1].length>9&&l[1].length<48).map(l=>[l[0],l[1].replace(/（[^）]*）/g,'')])
  const poem=p.secs.filter(s=>s.k==='t').flatMap(lines).map(l=>[l[0],l[1],l[2]])
  out['zh'+u]={w:w.map(x=>[x,AUDIO['听写 '+x]||AUDIO[x]||'']),x:xz[u].filter(([w,b])=>w.length<5&&b.length>1).map(([w,b])=>[w,b,AUDIO['听写 '+w]||AUDIO[w]||'']),q:quiz[u],say,poem,four:w.filter(x=>x.length===4)}}
// 英语
const wrong=w=>{const t=[],v='aeiou';for(let i=1;i<w.length;i++){if(w[i]===w[i-1])t.push(w.slice(0,i)+w.slice(i+1));if(v.includes(w[i])&&!v.includes(w[i-1]))for(const c of 'eaiou')if(c!==w[i])t.push(w.slice(0,i)+c+w.slice(i+1));if(v.includes(w[i])&&v.includes(w[i-1])&&w[i]!==w[i-1])t.unshift(w.slice(0,i-1)+w[i]+w[i-1]+w.slice(i+1));if(!v.includes(w[i])&&i<w.length-1&&w[i]!==w[i+1])t.push(w.slice(0,i)+w[i]+w.slice(i))}
  return [...new Set(t)].filter(x=>!REAL.has(x)&&x!==w)}
for(let u=1;u<9;u++){const p=pack('en'+u),c=COURSES.find(c=>c.id==='yl-2026-5a-'+u),W=p.secs.filter(s=>/^w\d?$/.test(s.id)).flatMap(lines).map(([e,z])=>[e,z.split(/[；;，,]/)[0].replace(/（[^）]*）/g,'')||z])
  const L=p.secs.filter(s=>['g','s1','s2','wr','ct','c1'].includes(s.id)).flatMap(lines).filter(([e])=>e.split(' ').length<13)
  const bad=W.filter(([e])=>/^[a-z]{4,}$/.test(e)).map(([e,z])=>{const t=wrong(e);return t.length>1?[e,[t[0],t[Math.floor(t.length/2)]],z]:null}).filter(Boolean)
  const q=c.stages.flatMap(s=>s.questions).filter(q=>q.type==='choice'&&!q.picture&&q.choices.every(x=>x.length<20)&&q.prompt.length<40&&flat(q.passage).length<90&&(q.audio?VoiceFiles[key(flat(q.audio))]:q.passage)).map(q=>[q.prompt,q.answer,q.choices.filter(x=>x!==q.answer).slice(0,2),q.note||'',flat(q.audio),q.passage||''])
  out['en'+u]={w:W,x:bad,q,l:L.map(([e,z])=>[e,z]),mute:[...W,...L].map(x=>x[0]).filter(e=>!VoiceFiles[key(e)]).map(e=>[e,AUDIO[e]||''])}}
fs.writeFileSync(path.join(root,'battle/data.js'),'// 由 tools/build_battle.cjs 生成，不要手改\nwindow.BATTLE={\n'+Object.entries(out).map(([k,v])=>k+':{\n'+Object.entries(v).map(([n,l])=>n+':[\n'+l.map(x=>JSON.stringify(x)).join(',\n')+']').join(',\n')+'}').join(',\n')+'\n}\n')
for(const k in out)console.log(k,Object.entries(out[k]).map(([n,l])=>n+l.length).join(' '))
