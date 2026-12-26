// Thousands of random questions per key problem: answers, options, hints and explanations must hold together.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),test=require('node:test')
const w={COURSES:[],QuestData:{}};w.window=w;const ctx=vm.createContext(Object.assign(w,{console}))
for(const f of ['kit','1','2','3','4','5'])vm.runInContext(fs.readFileSync(__dirname+`/../content/math-${f}.js`,'utf8'),ctx,{filename:f})
vm.runInContext(fs.readFileSync(__dirname+'/../content/grade2-math.js','utf8'),ctx,{filename:'grade2-math'})
const N=x=>+Number(x).toFixed(6),plain=s=>String(s).replace(/<[^>]+>/g,'')
// ONLY=下册4 runs one unit, so that units can be checked side by side.
for(const u of w.COURSES.filter(u=>!process.env.ONLY||(u.term+u.unit).startsWith(process.env.ONLY)))test(`${u.grade}年级${u.term}${u.unit} ${u.title}`,()=>{
  w.MathData[u.id].forEach((s,i)=>{for(let k=0;k<4;k++){const seen=new Set();for(let n=0;n<400;n++){
    const q=s.make(k),at=`${u.unit}-${i+1} ${s.title} k${k} ${plain(q.q)}`
    seen.add(q.q+q.pic+q.ans+(q.options||''))
    assert.ok(q.q&&q.steps.length>=3,at)
    const all=JSON.stringify(q);if(/NaN|undefined|Infinity/.test(all.replace(/"undefined"/g,'')))assert.fail(at+' '+(all.match(/.{40}(NaN|undefined|Infinity).{20}/)||[])[0])
    assert.ok(!/\d\.\d{5,}/.test(plain(q.q)+q.steps.map(t=>plain(t[0])).join()),at+q.steps.map(t=>t[0]))
    if(q.type==='num'){
      assert.ok(Number.isFinite(q.ans)&&q.ans>=0&&String(q.ans).length<=8,at+' '+q.ans)
      for(const [v,t] of q.traps)assert.ok(v!==q.ans&&t,at)
      assert.ok(q.steps.some(t=>plain(t[0]).includes(String(q.ans))),at+' answer missing in steps '+q.ans)
    }else if(q.type==='frac'){
      const [a,b]=q.ans.split('/').map(Number);assert.ok(a>0&&b>0&&q.ans.length<=9,at+q.ans)
      for(const [x,y,t] of q.traps)assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>0&&x*b!==a*y&&t,at+[x,y])
      assert.ok(q.steps.some(t=>plain(t[0]).includes(b===1?String(a):q.ans)),at+' answer missing '+q.ans)
    }else if(q.type==='tap'){const [x,y]=q.ans.split(',').map(Number);assert.ok(x>=0&&x<=12&&y>=0&&y<=7,at+q.ans)}
    else{assert.equal(new Set(q.options).size,q.options.length,at+q.options);assert.ok(q.options.length>=2,at)
      if(q.type==='pick')assert.ok(q.options.includes(q.ans),at)
      else assert.ok(q.ans.split(q.type==='order'?'|':',').every(v=>q.options.includes(v)),at)}
    // Every bold sum shown to the child is worked out again here.
    for(const [t] of q.steps)for(const m of plain(t).matchAll(/(?<![\d.）)a-zA-Z] ?[-+×÷] )(?<![\d.\/])((?:\d+(?:\.\d+)?|（\d+(?:\.\d+)? [-+] \d+(?:\.\d+)?）)(?: [-+×÷] (?:\d+(?:\.\d+)?))+) = (\d+(?:\.\d+)?)(?! [-+×÷=]| 余|\d|\/)/g)){
      const v=eval(m[1].replace(/×/g,'*').replace(/÷/g,'/').replace(/（/g,'(').replace(/）/g,')'));assert.ok(Math.abs(v-Number(m[2]))<1e-6,at+' | '+m[0])}
    // The same for sums of fractions, which plain() writes as 3/5.
    for(const [t] of q.steps)for(const m of plain(t).matchAll(/(?<![\d.\/）)a-zA-Z] ?[-+×÷] )(?<![\d.\/])((?:\d+\/)?\d+(?: [-+×] (?:\d+\/)?\d+)*) = ((?:\d+\/)?\d+)(?![\d.\/]| [-+×÷])/g)){
      if(!m[0].includes('/'))continue
      assert.ok(Math.abs(eval(m[1].replace(/×/g,'*'))-eval(m[2]))<1e-9,at+' | '+m[0]);w.sums=(w.sums||0)+1}
  }
  assert.ok(seen.size>=(s.make===w.never?0:2),`${u.unit} ${s.title} k${k} only ${seen.size}`)
  if(process.env.SHOW)console.log(u.unit,i+1,s.title,'k'+k,seen.size)}})
})
test('units',()=>{assert.deepEqual(w.COURSES.map(u=>u.unit).join(),'1,2,3,4,5,6,7,8,9,1,2,4,5,6,7,9,1,2,3,4,5,6,9');process.env.ONLY||assert.ok(w.sums>5000,'fraction sums '+w.sums);for(const u of w.COURSES)assert.equal(u.stages.length,5)})
