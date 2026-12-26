// Every Chinese question is built many times: answers, options, clues, pinyin and explanations must hold together.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),test=require('node:test')
const w={COURSES:[],QuestData:{}};w.window=w;const ctx=vm.createContext(Object.assign(w,{console}))
for(const f of ['math-kit','chinese-kit','chinese-1','chinese-2','chinese-3','chinese-4','chinese-5','chinese-6','grade2-chinese'])if(fs.existsSync(__dirname+`/../content/${f}.js`))vm.runInContext(fs.readFileSync(__dirname+`/../content/${f}.js`,'utf8'),ctx,{filename:f})
const K=w.ChineseKit
for(const u of w.COURSES.filter(u=>!process.env.ONLY||u.term===process.env.ONLY))test(`${u.grade}年级${u.term}${u.unit} ${u.title}`,()=>{
  let long=0,all=0
  for(const s of w.MathData[u.id]){
    const at=`${u.unit} ${s.title}`
    if(s.pools){
      const {a,b,c}=s.pools
      assert.ok(a.length>=4&&b.length>=3&&c.length>=3,at+' pool')
      for(const [set,min] of [[a,3],[b,3],[c,3]])for(const x of set){
        const o=[x.ans,...x.bad],on=at+' '+x.q
        assert.equal(new Set(o).size,4,on);assert.ok(x.q&&x.ans&&x.why,on)
        assert.ok(x.clue.includes('*')&&(x.clue.match(/\*/g).length%2===0),on+' clue mark')
        for(const t of [x.stuff,x.q,x.why])assert.ok((t.match(/\*/g)||[]).length%2===0,on+' star')
        all++;if(x.bad.every(v=>v.length<x.ans.length))long++
      }
      for(const r of (s.py||'').split('|').filter(Boolean)){const [q,c,p]=r.split(':');assert.ok(q.includes(c)&&p,at+r);const [b,t]=K.split(p);assert.equal(K.join(b,t),p,at+r);const n=K.near(p);assert.ok(n.length===3&&!n.includes(p),at+r+n)}
      for(const r of (s.xz||'').split('|').filter(Boolean)){const f=r.split(':');assert.equal(f.length,4,at+r);assert.ok(f[0].includes(f[1])&&![...f[2]].includes(f[1])&&f[2].length>=2,at+r)}
      for(const r of s.poem||[]){const f=r.split(':');assert.ok(f.length>=3&&f[2].length>=2&&![...(f[3]||'')].some(c=>f[2].includes(c)),at+r)}
      assert.ok(s.learn().steps.length>=2,at)
    }
    for(let k=0;k<4;k++){const seen=new Set();for(let n=0;n<300;n++){
      const q=s.make(k),t=JSON.stringify(q);seen.add(q.q+q.pic+q.ans)
      assert.equal(q.steps.length,3,at);assert.ok(!/undefined|NaN|\*/.test(t),at+t.slice(0,200))
      if(q.type==='order'){const left=q.options.slice();for(const c of q.ans.split('|')){const i=left.indexOf(c);assert.ok(i>=0,at+q.ans);left.splice(i,1)}}
      else assert.ok(q.options.includes(q.ans)&&new Set(q.options).size===q.options.length&&q.options.length>=3,at+q.options)
    }assert.ok(seen.size>=3,`${at} k${k} only ${seen.size}`)}
  }
  if(process.env.LONG)for(const s of w.MathData[u.id])if(s.pools)for(const k of 'abc')s.pools[k].forEach((x,i)=>{const m=Math.max(...x.bad.map(v=>v.length));if(x.ans.length>m)console.log(`${u.unit}#${s.title}#${k}${i}#${x.q.replace(/\*/g,'').slice(-26)}#${x.ans}#${x.bad.join('/')}`)})
  // Picking the longest option must not be a way to win.
  if(all)assert.ok(long/all<.4,`longest ${long}/${all}`)
})
