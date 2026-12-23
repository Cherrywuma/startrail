// Every textbook line and every word must reach the battle, with a complete translation puzzle.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path')
global.window=global
const page=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')
for(const [,f] of page.matchAll(/src="(content\/[^"?]+)/g))
  (0,eval)(fs.readFileSync(path.join(__dirname,'..',f),'utf8'))
for(const u of COURSES.filter(u=>u.subject==='英语'&&!QuestData[u.id].review)){
  const d=QuestData[u.id]
  test(u.term+' unit '+u.unit+' uses every page, line and word',()=>{
    const pages=ReaderData[u.id].pages
    assert.equal(d.stages.length,pages.length)
    pages.forEach((p,i)=>{
      assert.equal(d.stages[i].lines.length,p.lines.length,'P'+p.page)
      for(const l of d.stages[i].lines){
        assert.ok(l.en&&!/[[\]]/.test(l.en)&&l.key)
        assert.ok(l.chunks.length>=2&&l.chunks.every(c=>c.trim()),'P'+p.page+' '+l.zh)
        assert.equal(new Set(l.chunks).size,l.chunks.length,l.zh)
      }
    })
    const used=d.stages.flatMap(s=>s.words)
    assert.deepEqual([...used].sort(),u.vocab.map(v=>v[0]).sort())
    assert.ok(d.stages.every(s=>s.words.length>=1&&s.words.length<=3),d.stages.map(s=>s.words.length).join())
    for(const [w] of u.vocab){
      const b=d.bank[w];assert.ok(b,w)
      for(const k of ['phrase','model','swap','more'])assert.ok(b[k]?.en&&/[一-龥]/.test(b[k].zh),w+' '+k)
      assert.notEqual(b.model.en,b.swap.en,w)
    }
  })
}
