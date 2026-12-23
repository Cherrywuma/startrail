// Lists every English text the game can speak. {a:[main voice], b:[partner voice], talk:{key:[turns]}}
const fs=require('fs'),path=require('path')
global.window=global
for(const f of ['catalog','unit6','unit7','unit2','festivals','rush-lessons','reader','unit6-study','lane','unit7-study','market','unit2-study','relay','quest'])
  (0,eval)(fs.readFileSync(path.join(__dirname,'../content',f+'.js'),'utf8'))
const a=new Set(),b=new Set(),talk={}
const add=(t,to=a)=>{
  if(Array.isArray(t)){talk[t.join(' ').trim()]=t;return}
  if(typeof t==='string'&&/[A-Za-z]/.test(t)&&!/[一-龥]/.test(t))to.add(t.trim())
}
for(const u of COURSES){
  const d=QuestData[u.id]
  for(const s of d.stages)s.lines.forEach((l,i)=>{add(l.en);if(i<s.lines.length-1)add(l.en,b)})
  for(const w in d.bank){add(w);for(const k of ['phrase','model','swap','more'])add(d.bank[w][k].en);add(d.bank[w].model.en,b)}
  for(const v of u.vocab)add(v[0])
  for(const s of u.stages){
    for(const q of [...s.questions,...s.variants||[]])if(q.type==='choice')add(q.audio)
    for(const c of s.lesson?.cards||[])add(c.audio)
  }
  for(const n of Object.values(RushLessons[u.id]||{}))add(n.phrase)
  for(const r of window.LaneData?.[u.id]?.rounds||[]){add(r.target);add(r.reply)}
  add(window.LaneData?.[u.id]?.instructions)
  for(const r of window.MarketData?.[u.id]?.rounds||[])for(const k of ['order','target','quote','negotiate','offer'])add(r[k])
  for(const s of window.RelayData?.[u.id]?.stages||[])for(const r of s.rounds||[s]){add(r.audio);add(r.target);add(r.line?r.line.replace('___',r.word):r.word)}
}
JSON.stringify(window.FestivalData||window.Festivals||{},(k,v)=>{if(k==='audio'||k==='question')add(v);return v})
for(const k in window)if(/festival/i.test(k))JSON.stringify(window[k],(n,v)=>{if(n==='audio'||n==='question')add(v);return v})
process.stdout.write(JSON.stringify({a:[...a],b:[...b],talk}))
