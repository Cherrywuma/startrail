const test=require('node:test'),assert=require('node:assert/strict')
const {cards,check,numeric,advance}=require('../focus/rules.js')
const {models}=require('../focus/math.js')
test('逐题验收：全答通过，少一项、错一个字或追加反话均不通过',()=>{
  assert.equal(cards.length,180)
  for(const c of cards){
    const p=c.parts.map(a=>a[0])
    assert.ok(check(c,c.answer),c.q)
    assert.ok(check(c,p.join('。 ')),c.q)
    assert.ok(check(c,c.parts.map(a=>a.at(-1)).join('、')),c.q)
    assert.ok(!check(c,'不'+c.answer),c.q)
    assert.ok(!check(c,c.answer+'并不正确'),c.q)
    for(let i=0;i<p.length;i++){
      assert.ok(!check(c,p.filter((_,j)=>i!==j).join('')),c.q)
      assert.ok(!check(c,p.map((v,j)=>i===j?'错'+v.slice(1):v).join('')),c.q)
    }
    if(p.length>1)assert.equal(check(c,p.reverse().join('、')),!c.ordered,c.q)
  }
})
test('不允许重复凑数，诗句错字、缺句、只发声都不通过',()=>{
 const get=s=>cards.find(c=>c.q.includes(s))
 assert.ok(!check(get('蔺相如的三个'),'机智勇敢，机智勇敢，顾全大局'))
 assert.ok(check(get('蔺相如的三个'),'顾全大局、不畏强权和机智勇敢'))
 assert.ok(!check(get('背默《游子吟》'),'慈母手中线和游子身上衣临行密密缝意恐迟迟归谁言寸草心报得三春晖'))
 assert.ok(!check(get('背默《游子吟》'),'谁言寸草心报得三春晖'))
 assert.ok(!check(get('背默《乞巧》'),'七夕今宵看碧霄牵牛织女渡河桥家家乞巧望秋月穿尽红丝几万朵'))
 assert.ok(!check(get('背默《乞巧》'),'啊啊啊'))
 assert.deepEqual([advance(0,false),advance(0,true),advance(1,false),advance(1,true)],[0,1,1,2])
})
test('八个单元、32 类母题、192 题，核算两步结果和输入格式',()=>{
 const unique=new Set()
 for(let k=0;k<6;k++){
  const n=k+3,a=n+3,b=n+1,H=n*2,qs=models(k),v=[12,16,20,24,28,36][k]
  assert.equal(qs.length,32)
  const factors=Array.from({length:v},(_,i)=>i+1).filter(i=>v%i===0).length
  const count=(25+k*7),gap=a-Math.floor(n/2)
  const expected=[[gap,gap+b],[n*30,90],[4,8],[b,a+b],[2*n+a,6*a-2*n-a],[4*a,4*a-(n+b+a)],[H+b,a+H-n-b],[b,3*b],
    [n+a,2*n],[b*H,b*H/2],[n*b/2,a*H-n*b/2],[a*n,6*n*a],[count,count*n/100],[a*(k+11),k+11],[2.96,148*(20+n)/1000],[a,a+1],
    [a,a+1],[H-b,2*H],[n+b,a],[2*n,2*n-2*Math.floor(n/2)],[a,5+2*k],[2*n*(3+2*k),3+2*k],[factors,factors-2],[30,30*(n+1)],
    [a-2,50-a-2*(a-2)],[2*n+5,3*(2*n+3)],[3*a-3,3*a+1],[5*(a+b),1000-20*(a+b)],[5,n+b+2],[n+b,n+b+4],[n+a+3,n+1],[n+b+2,2*(n+b)]]
  qs.forEach((m,i)=>{
    unique.add(m.q);assert.deepEqual(m.answers,expected[i],m.name)
    for(const v of m.answers){assert.ok(numeric(String(v),v));assert.ok(!numeric(String(v+1),v))}
  })
 }
 assert.equal(unique.size,192)
 for(const x of ['',' ','2+3','5米','0x5','5e0','5.1'])assert.ok(!numeric(x,5))
})
test('模拟闯关：背诵通过后不能跳过默写，错字留在本题，订正才得星',async()=>{
 const vm=require('node:vm'),fs=require('node:fs')
 const src=fs.readFileSync(__dirname+'/../focus/game.js','utf8').replace(/^import .*$/gm,'')
 function play(search){
   const db={},nodes={}
   const game={querySelectorAll:()=>[],set innerHTML(html){
     for(const k of Object.keys(nodes))delete nodes[k]
     for(const m of html.matchAll(/id="(\w+)"/g))nodes[m[1]]={value:''}
   }}
   const ctx={window:{scrollTo(){}},document:{getElementById:id=>id==='game'?game:(nodes[id]||null)},
     URLSearchParams,location:{search},localStorage:{getItem:k=>db[k]??null,setItem:(k,v)=>db[k]=v},
     ...require('../focus/rules.js'),...require('../focus/math.js')}
   nodes.who={}
   vm.runInNewContext(src+'\nthis.result=()=>data;this.current=()=>models((seed+step+1)%6)[queue[num].id].answers',ctx)
   nodes.start.onclick();nodes.hide.onclick()
   return {nodes,ctx}
 }
 const {nodes:n,ctx:c}=play('?s=zh')
 n.text.value='琦君';n.send.onclick();assert.ok(!c.result().done[0]);n.next.onclick()
 assert.equal(n.text.value,'');assert.ok(!n.mic)
 n.text.value='琪君';n.send.onclick()
 assert.ok(!n.next);assert.ok(c.result().miss[0])
 n.text.value='琦君';n.send.onclick();assert.ok(c.result().done[0]);assert.ok(!c.result().miss[0])
 const {nodes:m,ctx:d}=play('?s=math')
 for(let step=0;step<2;step++){
   const [x,y]=d.current()
   m.a0.value='999';m.a1.value=String(y);m.send.onclick();assert.ok(!m.next)
   m.a0.value=String(x);m.send.onclick()
   if(!step)m.next.onclick()
 }
 assert.ok(d.result().done[0])
})
